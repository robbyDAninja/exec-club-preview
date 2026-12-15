// One-tap live-edit demo. A phone hits a private URL, the homepage background
// goes hot pink for 30 seconds, then the timestamp expires and the color is gone.
// Nothing is stored in git, and a dead phone cannot leave the site pink: every
// read compares "until" to the clock and ignores anything further out than 45 seconds.
//
// Where the timestamp lives, first match wins:
//   1. R2 binding EXEC_CLUB_MEDIA (bucket exec-club-media) — same answer everywhere
//   2. KV binding LIVE_EDIT — fast; the same Cloudflare location sees it immediately
//   3. The colo cache — no binding required; the room has to share a Cloudflare location
//
// Set the Pages env var LIVE_EDIT_TOKEN to replace the baked token. When it is set,
// the hash below is ignored. The token itself is not in this repository.

export const PINK_MS = 30_000;
export const MAX_WINDOW_MS = 45_000;
export const BAKED_TOKEN_SHA256 = '46ad68c507c42a3a7059cfe7d5528a5972b8e9be97429e9910fad66cf8f21ea8';

const R2_KEY = 'live-edit/homepage-pink.json';
const KV_KEY = 'homepage-pink';

export const NO_STORE_HEADERS = {
  'cache-control': 'no-store, max-age=0',
  'cdn-cache-control': 'no-store',
  'cloudflare-cdn-cache-control': 'no-store',
  pragma: 'no-cache',
  expires: '0',
  'x-robots-tag': 'noindex, nofollow',
  'x-content-type-options': 'nosniff',
  'referrer-policy': 'no-referrer',
};

export function evaluate(until, now = Date.now()) {
  const n = typeof until === 'number' ? until : Number(until);
  if (!Number.isFinite(n)) return { pink: false, until: null };
  const remaining = n - now;
  if (remaining <= 0 || remaining > MAX_WINDOW_MS) return { pink: false, until: null };
  return { pink: true, until: n };
}

export function memoryStore() {
  let until = null;
  return {
    kind: 'memory',
    async read() {
      return until;
    },
    async write(next) {
      until = next;
    },
  };
}

function isR2Bucket(value) {
  return !!value
    && typeof value.get === 'function'
    && typeof value.put === 'function'
    && typeof value.head === 'function'
    && typeof value.createMultipartUpload === 'function';
}

function isKvNamespace(value) {
  return !!value
    && typeof value.get === 'function'
    && typeof value.put === 'function'
    && typeof value.list === 'function'
    && typeof value.createMultipartUpload !== 'function'
    && typeof value.head !== 'function';
}

export function storeKind(env) {
  if (env && isR2Bucket(env.EXEC_CLUB_MEDIA)) return 'r2';
  if (env && isKvNamespace(env.LIVE_EDIT)) return 'kv';
  return 'cache';
}

function r2Store(bucket) {
  return {
    kind: 'r2',
    async read() {
      const obj = await bucket.get(R2_KEY);
      if (!obj) return null;
      const data = await obj.json();
      return data && data.until;
    },
    async write(until) {
      await bucket.put(R2_KEY, JSON.stringify({ until }), {
        httpMetadata: { contentType: 'application/json' },
      });
    },
  };
}

function kvStore(kv) {
  return {
    kind: 'kv',
    async read() {
      const raw = await kv.get(KV_KEY);
      if (!raw) return null;
      try {
        const data = JSON.parse(raw);
        return data && data.until;
      } catch {
        return null;
      }
    },
    async write(until) {
      // The key disappears on its own. The timestamp is what ends the pink at 30 seconds.
      await kv.put(KV_KEY, JSON.stringify({ until }), { expirationTtl: 120 });
    },
  };
}

function cacheKey(request) {
  const url = new URL(request.url);
  url.pathname = '/__live-edit-store';
  url.search = '';
  url.hash = '';
  return new Request(url.toString(), { method: 'GET' });
}

function cacheStore(request) {
  const key = cacheKey(request);
  return {
    kind: 'cache',
    async read() {
      const hit = await caches.default.match(key);
      if (!hit) return null;
      const data = await hit.json();
      return data && data.until;
    },
    async write(until) {
      const body = JSON.stringify({ until });
      await caches.default.put(key, new Response(body, {
        status: 200,
        headers: {
          'content-type': 'application/json',
          'cache-control': 'public, max-age=60',
        },
      }));
    },
  };
}

export function openStore(env, request) {
  const kind = storeKind(env);
  if (kind === 'r2') return r2Store(env.EXEC_CLUB_MEDIA);
  if (kind === 'kv') return kvStore(env.LIVE_EDIT);
  return cacheStore(request);
}

export async function readState(store, now = Date.now()) {
  let until = null;
  try {
    until = await store.read();
  } catch {
    until = null;
  }
  const state = evaluate(until, now);
  return {
    pink: state.pink,
    until: state.until,
    remaining: state.pink ? state.until - now : 0,
    store: store.kind,
  };
}

export async function armPink(store, now = Date.now()) {
  const until = now + PINK_MS;
  await store.write(until);
  const state = await readState(store, now);
  if (!state.pink || state.until !== until) {
    const err = new Error('The pink window did not stick');
    err.code = 'STORE';
    throw err;
  }
  return state;
}

function timingSafeEqual(a, b) {
  const len = Math.max(a.length, b.length);
  let out = a.length ^ b.length;
  for (let i = 0; i < len; i++) out |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  return out === 0;
}

export async function sha256Hex(value) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

function configuredToken(env) {
  return env && typeof env.LIVE_EDIT_TOKEN === 'string' && env.LIVE_EDIT_TOKEN.length > 0;
}

export async function tokenMatches(provided, env) {
  if (typeof provided !== 'string' || provided.length === 0 || provided.length > 200) return false;
  const given = await sha256Hex(provided);
  const expected = configuredToken(env) ? await sha256Hex(env.LIVE_EDIT_TOKEN) : BAKED_TOKEN_SHA256;
  return timingSafeEqual(given, expected);
}

// GET shows the phone page and does not write. POST is the only way to arm.
// `open` runs only for POST, so a preview fetch of the URL cannot start the clock.
export async function decide(method, token, env, open) {
  if (!(await tokenMatches(token, env || {}))) return { type: 'missing' };
  if (method === 'GET') return { type: 'page' };
  if (method !== 'POST') return { type: 'method' };
  const store = await open();
  try {
    const state = await armPink(store);
    return { type: 'armed', state, store: store.kind };
  } catch {
    return { type: 'failed', store: store.kind };
  }
}
