/**
 * Cloudflare Pages advanced mode worker.
 * - /api/generate : proxy to Groq using the GROQ_API_KEY secret (key never reaches the browser)
 * - everything else: static assets
 */
export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === '/api/health') {
      return json({ ok: true, model: env.GROQ_MODEL || 'llama-3.3-70b-versatile' }, 200);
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

      const upstream = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${env.GROQ_API_KEY}`,
        },
        body: JSON.stringify({
          model: env.GROQ_MODEL || 'llama-3.3-70b-versatile',
          messages,
          temperature: typeof body.temperature === 'number' ? body.temperature : 0.6,
          max_tokens: 900,
          response_format: { type: 'json_object' },
        }),
      });

      return new Response(await upstream.text(), {
        status: upstream.status,
        headers: { ...corsHeaders(), 'Content-Type': 'application/json' },
      });
    }

    return env.ASSETS.fetch(request);
  },
};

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
