import { status } from './status.js';
import { svg } from './svg.js';

const SCHEMA = 1;
const MAX_AGE = 300; // seconds a badge may be cached
const REFRESH = 3600; // seconds before the sessions file is fetched again
const RETRY = 60;

// Badge name -> [exchange id, label]. Names are in people's READMEs: add to this, never rename.
export const BADGES = {
  nyse: ['XNYS', 'NYSE'],
  nasdaq: ['XNYS', 'Nasdaq'],
  lse: ['XLON', 'LSE'],
  xetra: ['XETR', 'Xetra'],
  tse: ['XTKS', 'TSE'],
  hkex: ['XHKG', 'HKEX'],
  sgx: ['XSES', 'SGX'],
};

let cached = { url: null, data: null, refreshAt: 0 };

async function sessions(url, now) {
  if (cached.url !== url) cached = { url, data: null, refreshAt: 0 };
  if (now < cached.refreshAt) return cached.data;
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(5000) });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    if (data.schema !== SCHEMA) throw new Error(`schema ${data.schema}`);
    cached = { url, data, refreshAt: now + REFRESH };
  } catch (error) {
    // Keep the last good copy. It knows when it runs out, and the badge then says "unknown".
    console.error(`sessions file: ${error.message}`);
    cached.refreshAt = now + RETRY;
  }
  return cached.data;
}

function image(body, maxAge, code = 200) {
  return new Response(body, {
    status: code,
    headers: {
      'Content-Type': 'image/svg+xml; charset=utf-8',
      'Cache-Control': `public, max-age=${maxAge}`,
      'Access-Control-Allow-Origin': '*',
      'X-Content-Type-Options': 'nosniff',
      'Content-Security-Policy': "default-src 'none'",
    },
  });
}

export async function handle(request, env, now = Math.floor(Date.now() / 1000)) {
  if (!['GET', 'HEAD'].includes(request.method)) return new Response('Method not allowed', { status: 405, headers: { Allow: 'GET, HEAD' } });
  const url = new URL(request.url);
  const name = url.pathname.match(/^\/badge\/([a-z]+)\.svg$/i)?.[1].toLowerCase();
  if (!name) return new Response('Not found', { status: 404 });
  if (!Object.hasOwn(BADGES, name)) return image(svg('exchange', { state: 'unknown', detail: '' }), MAX_AGE, 404);

  const [id, label] = BADGES[name];
  const data = await sessions(env.DATA_URL, now);
  const exchange = data?.exchanges.find((e) => e.id === id);
  const current = exchange ? status(exchange, now, data.valid_from) : { state: 'unknown', detail: '', until: null };
  // Expire at the next open or close, so a cached badge is not wrong for long after the bell.
  const maxAge = current.until ? Math.max(1, Math.min(MAX_AGE, current.until - now)) : RETRY;
  return image(svg(label, current, url.searchParams.get('times') !== 'off'), maxAge);
}

export default { fetch: (request, env) => handle(request, env) };
