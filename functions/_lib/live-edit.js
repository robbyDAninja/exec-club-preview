// Homepage pink switch. Chief turns it on or off with curl. It stays that way
// until the other call. There is no timer and no expiry.
//
// The flag is one object in the R2 bucket exec-club-media (Pages binding
// EXEC_CLUB_MEDIA): live-edit/homepage-pink.json, shaped {"pink": true|false}.
// Preview and production share that bucket, so either URL changes both sites.
// A leftover {"until": ...} object from the old 30-second demo is ignored.
//
// Set the Pages env var LIVE_EDIT_TOKEN to replace the baked token. When it is
// set, the hash below is ignored. The token itself is not in this repository.

export const BAKED_TOKEN_SHA256 = '46ad68c507c42a3a7059cfe7d5528a5972b8e9be97429e9910fad66cf8f21ea8';

const R2_KEY = 'live-edit/homepage-pink.json';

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

function isR2Bucket(value) {
  return !!value
    && typeof value.get === 'function'
    && typeof value.put === 'function'
    && typeof value.head === 'function'
    && typeof value.createMultipartUpload === 'function';
}

export function hasR2(env) {
  return isR2Bucket(env && env.EXEC_CLUB_MEDIA);
}

export function openStore(env) {
  if (!hasR2(env)) return null;
  const bucket = env.EXEC_CLUB_MEDIA;
  return {
    kind: 'r2',
    async read() {
      const obj = await bucket.get(R2_KEY);
      if (!obj) return false;
      const data = await obj.json();
      return !!(data && data.pink === true);
    },
    async write(pink) {
      await bucket.put(R2_KEY, JSON.stringify({ pink: pink === true }), {
        httpMetadata: { contentType: 'application/json' },
      });
    },
  };
}

export async function readPink(store) {
  try {
    return (await store.read()) === true;
  } catch {
    return false;
  }
}

export async function setPink(store, pink) {
  const want = pink === true;
  await store.write(want);
  const got = await readPink(store);
  if (got !== want) throw new Error('The pink flag did not stick');
  return got;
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

export function tokenFrom(params) {
  const raw = params && params.token;
  if (Array.isArray(raw)) return raw.join('');
  return typeof raw === 'string' ? raw : '';
}

// status reads. on and off write. A wrong token never opens the store.
// GET and POST do the same thing, so plain curl works. Calling on twice,
// or off twice, leaves the same flag.
export async function control(action, method, token, env, open) {
  if (!(await tokenMatches(token, env || {}))) return { type: 'missing' };
  if (method !== 'GET' && method !== 'POST') return { type: 'method' };
  if (!hasR2(env)) {
    if (action === 'status') return { type: 'status', pink: false, store: null };
    return { type: 'unavailable' };
  }
  const store = await open();
  if (action === 'status') return { type: 'status', pink: await readPink(store), store: 'r2' };
  try {
    const pink = await setPink(store, action === 'on');
    return { type: 'set', pink, store: 'r2' };
  } catch {
    return { type: 'failed', store: 'r2' };
  }
}

function jsonResponse(body, status, extra) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...NO_STORE_HEADERS, 'content-type': 'application/json; charset=utf-8', ...extra },
  });
}

function wantsHtml(request) {
  const accept = (request.headers.get('accept') || '').toLowerCase();
  const html = accept.indexOf('text/html');
  if (html === -1) return false;
  const json = accept.indexOf('application/json');
  return json === -1 || html < json;
}

function statusPage(pink) {
  const word = pink ? 'on' : 'off';
  const bg = pink ? '#ff69b4' : '#f7f5ef';
  const page = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<meta name="referrer" content="no-referrer">
<meta http-equiv="Cache-Control" content="no-store">
<title>Pink is ${word}</title>
</head>
<body style="margin:0;min-height:100vh;display:grid;place-items:center;background:${bg};color:#102536;font-family:system-ui,sans-serif">
<main style="width:min(28rem,calc(100% - 2.4rem));padding:2.5rem 0">
<span style="display:inline-block;background:#c5aa73;color:#142538;font-weight:700;font-size:0.75rem;letter-spacing:0.08em;text-transform:uppercase;padding:0.2rem 0.45rem;border-radius:3px">Preview</span>
<h1 style="font-family:Georgia,serif;font-weight:500;font-size:2.4rem;margin:0.8rem 0">Pink is ${word}</h1>
<p style="font-size:1.2rem;line-height:1.45">Opening this page does not change the homepage.</p>
<p><a href="/" rel="noreferrer" style="color:#102536;font-weight:700">Look at the homepage</a></p>
</main>
</body>
</html>`;
  return new Response(page, {
    status: 200,
    headers: { ...NO_STORE_HEADERS, 'content-type': 'text/html; charset=utf-8' },
  });
}

export async function serveControl(action, context) {
  const decision = await control(
    action,
    context.request.method,
    tokenFrom(context.params),
    context.env,
    () => openStore(context.env),
  );
  if (decision.type === 'missing') return jsonResponse({ ok: false }, 404);
  if (decision.type === 'method') {
    return new Response(JSON.stringify({ ok: false }), {
      status: 405,
      headers: { ...NO_STORE_HEADERS, 'content-type': 'application/json; charset=utf-8', allow: 'GET, POST' },
    });
  }
  if (decision.type === 'unavailable') return jsonResponse({ ok: false, pink: false }, 503);
  if (decision.type === 'failed') return jsonResponse({ ok: false, pink: false }, 500);
  if (decision.type === 'status') {
    if (wantsHtml(context.request)) return statusPage(decision.pink);
    return jsonResponse({ pink: decision.pink });
  }
  return jsonResponse({ ok: true, pink: decision.pink }, 200, { 'x-live-edit-store': decision.store });
}
