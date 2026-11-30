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

async function handlePatients(request, env, url) {
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: corsHeaders() });

  if (!env.CLINIC_PIN) return json({ error: 'clinic_pin_not_set' }, 503);
  const pin = request.headers.get('X-Clinic-Pin') || '';
  if (!timingSafeEqual(pin, env.CLINIC_PIN)) return json({ error: 'unauthorized' }, 401);

  const kv = env.PATIENTS;
  if (!kv) return json({ error: 'db_not_connected' }, 503);

  if (request.method === 'GET') {
    const q = (url.searchParams.get('q') || '').trim().toLowerCase();
    const listed = await kv.list({ prefix: 'p:', limit: 300 });
    const keys = listed.keys.map((k) => k.name).reverse();
    const rows = (await Promise.all(keys.map((k) => kv.get(k, 'json')))).filter(Boolean);
    const patients = q
      ? rows.filter((r) =>
          [r.full_name, r.phone, r.code].some((f) => String(f || '').toLowerCase().includes(q))
        )
      : rows;
    return json({ patients: patients.slice(0, 100) }, 200);
  }

  if (request.method === 'POST') {
    let body;
    try {
      body = await request.json();
    } catch {
      return json({ error: 'bad_json' }, 400);
    }
    const str = (v, max) => String(v ?? '').trim().slice(0, max);
    const full_name = str(body.full_name, 120);
    if (!full_name) return json({ error: 'full_name_required' }, 400);

    const created_at = new Date().toISOString();
    const id = crypto.randomUUID();
    const code = 'P-' + Date.now().toString(36).toUpperCase().slice(-6);
    const patient = {
      id,
      code,
      full_name,
      phone: str(body.phone, 30),
      age: str(body.age, 6),
      sex: str(body.sex, 10),
      complaint: str(body.complaint, 800),
      notes: str(body.notes, 800),
      created_at,
    };

    await kv.put(`p:${created_at}:${id}`, JSON.stringify(patient));
    return json({ patient }, 201);
  }

  return json({ error: 'method_not_allowed' }, 405);
}

function timingSafeEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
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
