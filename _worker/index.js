// Tiny counter for the blog's games. GET /?k=throw/2015/05/10/slug returns {count}; POST adds 1,
// or ?n=<1..50> to add a batch (the punchable face sends punches in batches).
// Storage: one Workers KV namespace bound as COUNTS. KV is not atomic, which is fine for a fun counter.
const ALLOWED = ['https://rodolfocaldeira.com', 'http://localhost:4000', 'http://127.0.0.1:4000'];

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin') || '';
    const cors = {
      'Access-Control-Allow-Origin': ALLOWED.includes(origin) ? origin : ALLOWED[0],
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Vary': 'Origin',
    };
    const json = (body, status = 200) =>
      new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });

    if (request.method === 'OPTIONS') return new Response(null, { headers: cors });
    if (!ALLOWED.includes(origin) && request.method === 'POST') return json({ error: 'forbidden' }, 403);

    const key = new URL(request.url).searchParams.get('k') || '';
    if (!/^[a-z0-9/_.-]{1,100}$/i.test(key)) return json({ error: 'bad key' }, 400);

    const kvKey = 'c:' + key;
    let count = parseInt((await env.COUNTS.get(kvKey)) || '0', 10) || 0;
    if (request.method === 'POST') {
      const n = Math.min(50, Math.max(1, parseInt(new URL(request.url).searchParams.get('n') || '1', 10) || 1));
      count += n;
      await env.COUNTS.put(kvKey, String(count));
    } else if (request.method !== 'GET') {
      return json({ error: 'method' }, 405);
    }
    return json({ count });
  },
};
