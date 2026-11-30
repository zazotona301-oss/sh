/**
 * Cloudflare Pages advanced mode worker.
 * - /api/generate : proxy to Groq using the GROQ_API_KEY secret (key never reaches the browser)
 * - /api/health   : which models the proxy will try
 * - everything else: static assets
 *
 * الجداول: بنستخدم Structured Outputs (JSON Schema) عشان الموديل يرجّع جدول صالح
 * دايماً (title + subtitle + rows). لو الموديل رفض الـ schema، بنرجع لـ json_object
 * وبنفس الوقت بنجرب الموديلات التانية المتاحة على نفس المفتاح.
 */
const MODEL_CHAIN = ['openai/gpt-oss-120b', 'qwen/qwen3.8-27b', 'openai/gpt-oss-20b'];

const TABLE_SCHEMA = {
  type: 'json_schema',
  json_schema: {
    name: 'paper_table',
    strict: true,
    schema: {
      type: 'object',
      properties: {
        title: { type: 'string', description: 'عنوان قصير للورقة' },
        subtitle: { type: 'string', description: 'وصف قصير سطر واحد' },
        rows: {
          type: 'array',
          description: 'صفوف الجدول، كل صف مصفوفة نصوص بنفس عدد الأعمدة',
          items: { type: 'array', items: { type: 'string' } },
        },
      },
      required: ['title', 'subtitle', 'rows'],
      additionalProperties: false,
    },
  },
};

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === '/api/health') {
      return json({ ok: true, models: modelChain(env), structured: true }, 200);
    }

    if (url.pathname === '/api/generate') {
      if (request.method === 'OPTIONS') {
        return new Response(null, { status: 204, headers: corsHeaders() });
      }
      if (request.method !== 'POST') {
        return json({ error: 'method_not_allowed' }, 405);
      }
      if (!env.GROQ_API_KEY) {
        return json({ error: 'missing_server_key' }, 500);
      }

      let body;
      try {
        body = await request.json();
      } catch {
        return json({ error: 'bad_json' }, 400);
      }

      const messages = Array.isArray(body?.messages) ? body.messages.slice(-20) : null;
      if (!messages || !messages.length) {
        return json({ error: 'missing_messages' }, 400);
      }

      const temperature = typeof body.temperature === 'number' ? body.temperature : 0.4;
      // لو العميل بعت مخطط JSON خاص (قوالب طبية)، نستخدمه؛ غير كده مخطط الجدول الافتراضي.
      const clientSchema =
        body?.json_schema && body.json_schema.schema
          ? { type: 'json_schema', json_schema: { name: String(body.json_schema.name || 'paper_output'), strict: true, schema: body.json_schema.schema } }
          : null;
      const formats = clientSchema ? [clientSchema, { type: 'json_object' }] : [TABLE_SCHEMA, { type: 'json_object' }];
      let lastStatus = 502;
      let lastText = '';

      for (const model of modelChain(env)) {
        for (const format of formats) {
          const upstream = await fetch('https://api.groq.com/openai/v1/chat/completions', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${env.GROQ_API_KEY}`,
            },
            body: JSON.stringify({
              model,
              messages,
              temperature,
              max_tokens: 2000,
              response_format: format,
            }),
          });

          lastText = await upstream.text();
          lastStatus = upstream.status;

          if (upstream.ok) {
            return new Response(lastText, {
              status: 200,
              headers: {
                ...corsHeaders(),
                'Content-Type': 'application/json',
                'X-Model': model,
                'X-Format': format.type === 'json_schema' ? 'schema' : 'json',
              },
            });
          }

          // 429 / موديل مش متاح / خطأ سيرفر: جرب اللي بعده
          if (upstream.status === 429 || upstream.status === 400 || upstream.status >= 500) {
            continue;
          }
          break;
        }
      }

      return new Response(lastText || JSON.stringify({ error: 'upstream_failed' }), {
        status: lastStatus,
        headers: { ...corsHeaders(), 'Content-Type': 'application/json' },
      });
    }

    if (url.pathname === '/api/patients') {
      return handlePatients(request, env, url);
    }

    return env.ASSETS.fetch(request);
  },
};

// بيانات المرضى بقت محلية على جهاز كل مستخدم (قرار المستخدم: التطبيق عام).
// المسار ده مقفول عن قصد ومش بيخزّن أي بيانات على السيرفر.
async function handlePatients() {
  return json(
    {
      error: 'patients_local_only',
      message: 'بيانات المرضى محفوظة على جهازك داخل التطبيق. مفيش تخزين على السيرفر.',
    },
    410
  );
}

function modelChain(env) {
  const preferred = env.GROQ_MODEL ? [env.GROQ_MODEL] : [];
  return [...new Set([...preferred, ...MODEL_CHAIN])];
}

function corsHeaders() {
  return {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, X-Clinic-Pin',
    'Access-Control-Max-Age': '86400',
  };
}

function json(obj, status) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: { ...corsHeaders(), 'Content-Type': 'application/json' },
  });
}
