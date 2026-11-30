/**
 * Cloudflare Pages advanced mode worker.
 * - /api/generate : proxy to Groq using the GROQ_API_KEY secret (key never reaches the browser)
 * - everything else: static assets
 *
 * Fallback: لو الموديل الأساسي رفض الطلب (موديل غير متاح / حدود / خطأ مؤقت)
 * بنجرب الموديلات التانية المتاحة على نفس المفتاح بالترتيب.
 */
const MODEL_CHAIN = ['openai/gpt-oss-120b', 'qwen/qwen3.8-27b', 'openai/gpt-oss-20b'];

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === '/api/health') {
      return json({ ok: true, models: modelChain(env) }, 200);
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

      const temperature = typeof body.temperature === 'number' ? body.temperature : 0.5;
      let lastStatus = 502;
      let lastText = '';

      for (const model of modelChain(env)) {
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
            max_tokens: 1200,
            response_format: { type: 'json_object' },
          }),
        });

        lastText = await upstream.text();
        lastStatus = upstream.status;

        if (upstream.ok) {
          return new Response(lastText, {
            status: 200,
            headers: { ...corsHeaders(), 'Content-Type': 'application/json', 'X-Model': model },
          });
        }

        // 429 أو موديل غير متاح أو خطأ سيرفر: جرب اللي بعده
        if (upstream.status === 429 || upstream.status === 400 || upstream.status >= 500) {
          continue;
        }
        break;
      }

      return new Response(lastText || JSON.stringify({ error: 'upstream_failed' }), {
        status: lastStatus,
        headers: { ...corsHeaders(), 'Content-Type': 'application/json' },
      });
    }

    return env.ASSETS.fetch(request);
  },
};

function modelChain(env) {
  const preferred = env.GROQ_MODEL ? [env.GROQ_MODEL] : [];
  return [...new Set([...preferred, ...MODEL_CHAIN])];
}

function corsHeaders() {
  return {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Max-Age': '86400',
  };
}

function json(obj, status) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: { ...corsHeaders(), 'Content-Type': 'application/json' },
  });
}
