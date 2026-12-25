/* Serveur de lecture photo (Cloudflare Workers).
   Il garde la clé API d'Anthropic hors du téléphone et n'enregistre aucune photo.
   Secrets : ANTHROPIC_API_KEY et CODE_ACCES. Variables : MODELE et ORIGINES, dans wrangler.toml. */
const MAX_IMAGES = 4, MAX_BASE64 = 6_000_000;

const same = async (a, b) => {
  const h = async x => new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(x)));
  const [x, y] = await Promise.all([h(a), h(b)]);
  return x.reduce((d, v, i) => d | (v ^ y[i]), 0) === 0;
};
const decode = x => { try { return decodeURIComponent(x); } catch { return ''; } };

export default {
  async fetch(req, env) {
    const origin = req.headers.get('origin') || '', ok = (env.ORIGINES || '').split(',').map(x => x.trim()).includes(origin);
    const cors = { 'access-control-allow-origin': ok ? origin : 'null', 'access-control-allow-headers': 'content-type,x-code', 'access-control-allow-methods': 'POST', vary: 'origin' };
    const send = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...cors, 'content-type': 'application/json', 'cache-control': 'no-store' } });
    if (req.method === 'OPTIONS') return new Response(null, { status: ok ? 204 : 403, headers: cors });
    if (req.method !== 'POST') return send({ erreur: 'methode' }, 405);
    if (!env.CODE_ACCES || !env.ANTHROPIC_API_KEY) return send({ erreur: 'configuration' }, 500);
    if (!await same(decode(req.headers.get('x-code') || ''), env.CODE_ACCES)) return send({ erreur: 'code' }, 401);

    let data; try { data = await req.json(); } catch { return send({ erreur: 'format' }, 400); }
    const { prompt, images } = data || {};
    if (typeof prompt !== 'string' || prompt.length > 8000 || !Array.isArray(images) || !images.length || images.length > MAX_IMAGES
      || images.some(x => typeof x !== 'string' || x.length > MAX_BASE64)) return send({ erreur: 'format' }, 400);

    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'x-api-key': env.ANTHROPIC_API_KEY, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
      body: JSON.stringify({
        model: env.MODELE || 'claude-opus-5-6', max_tokens: 4096,
        messages: [{ role: 'user', content: [...images.map(d => ({ type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data: d } })), { type: 'text', text: prompt }] }]
      })
    });
    if (r.status === 429) return send({ erreur: 'limite' }, 429);
    if (!r.ok) { console.log('API', r.status, (await r.text()).slice(0, 300)); return send({ erreur: 'api' }, 502); }
    const text = ((await r.json()).content || []).filter(c => c.type === 'text').map(c => c.text).join('');
    try {
      const out = JSON.parse(text.slice(text.indexOf('{'), text.lastIndexOf('}') + 1));
      return send({ cartes: Array.isArray(out.cartes) ? out.cartes : [] });
    } catch { return send({ erreur: 'reponse' }, 502); }
  }
};
