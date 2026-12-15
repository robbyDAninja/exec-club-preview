import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  sha256Hex,
  tokenMatches,
  hasR2,
  openStore,
  readPink,
  setPink,
  control,
  serveControl,
  NO_STORE_HEADERS,
} from '../functions/_lib/live-edit.js';

const here = dirname(fileURLToPath(import.meta.url));
const secret = 'unit-test-token';

function mockBucket(initial) {
  const objects = new Map(initial ? Object.entries(initial) : []);
  return {
    objects,
    async get(key) {
      if (!objects.has(key)) return null;
      const raw = objects.get(key);
      return { async json() { return JSON.parse(raw); }, async text() { return raw; } };
    },
    async put(key, value) {
      objects.set(key, String(value));
    },
    async head() { return null; },
    async createMultipartUpload() { return {}; },
  };
}

function envWith(bucket, token = secret) {
  return { LIVE_EDIT_TOKEN: token, EXEC_CLUB_MEDIA: bucket };
}

test('sha256 matches the known digest for abc', async () => {
  assert.equal(await sha256Hex('abc'), 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
});

test('env token is the only token when it is set', async () => {
  const env = { LIVE_EDIT_TOKEN: secret };
  assert.equal(await tokenMatches(secret, env), true);
  assert.equal(await tokenMatches('nope', env), false);
  assert.equal(await tokenMatches('', env), false);
  assert.equal(await tokenMatches('x'.repeat(201), env), false);
  assert.equal(await tokenMatches(secret, {}), false);
  assert.equal(await tokenMatches(secret, { LIVE_EDIT_TOKEN: '' }), false);
});

test('only a real R2 binding counts', () => {
  const bucket = mockBucket();
  assert.equal(hasR2({ EXEC_CLUB_MEDIA: bucket }), true);
  assert.equal(hasR2({}), false);
  assert.equal(hasR2({ EXEC_CLUB_MEDIA: { get() {}, put() {} } }), false);
  assert.equal(hasR2({ LIVE_EDIT: { get() {}, put() {}, list() {} } }), false);
});

test('pink stays on with no clock, and an old until value is not pink', async () => {
  const bucket = mockBucket();
  const store = openStore(envWith(bucket));
  assert.equal(await readPink(store), false);
  assert.equal(await setPink(store, true), true);
  assert.equal(await readPink(store), true);
  assert.equal(await setPink(store, true), true);
  const saved = JSON.parse(bucket.objects.get('live-edit/homepage-pink.json'));
  assert.deepEqual(saved, { pink: true });
  assert.equal('until' in saved, false);

  bucket.objects.set('live-edit/homepage-pink.json', JSON.stringify({ until: Date.now() + 120_000 }));
  assert.equal(await readPink(store), false);
  await setPink(store, false);
  assert.equal(await readPink(store), false);
  assert.deepEqual(JSON.parse(bucket.objects.get('live-edit/homepage-pink.json')), { pink: false });
});

test('on and off are idempotent, and the bare URL never writes', async () => {
  const bucket = mockBucket();
  const env = envWith(bucket);
  let opened = 0;
  const open = () => { opened += 1; return openStore(env); };

  assert.equal((await control('on', 'GET', 'nope', env, open)).type, 'missing');
  assert.equal((await control('on', 'PUT', secret, env, open)).type, 'method');
  assert.equal(opened, 0);

  const on = await control('on', 'GET', secret, env, open);
  assert.equal(on.type, 'set');
  assert.equal(on.pink, true);
  const onAgain = await control('on', 'POST', secret, env, open);
  assert.equal(onAgain.pink, true);
  assert.deepEqual(JSON.parse(bucket.objects.get('live-edit/homepage-pink.json')), { pink: true });

  const looked = await control('status', 'POST', secret, env, open);
  assert.equal(looked.type, 'status');
  assert.equal(looked.pink, true);
  const lookedGet = await control('status', 'GET', secret, env, open);
  assert.equal(lookedGet.pink, true);

  const off = await control('off', 'GET', secret, env, open);
  assert.equal(off.pink, false);
  const offAgain = await control('off', 'POST', secret, env, open);
  assert.equal(offAgain.pink, false);
  assert.equal((await control('status', 'POST', secret, env, open)).pink, false);
});

test('without the R2 binding, on and off do nothing and status stays off', async () => {
  const env = { LIVE_EDIT_TOKEN: secret };
  let opened = 0;
  const open = () => { opened += 1; throw new Error('should not open'); };
  assert.equal((await control('on', 'POST', secret, env, open)).type, 'unavailable');
  assert.equal((await control('off', 'GET', secret, env, open)).type, 'unavailable');
  assert.deepEqual(await control('status', 'GET', secret, env, open), { type: 'status', pink: false, store: null });
  assert.equal(opened, 0);
});

test('curl gets JSON, a browser status page does not flip anything, and a failed write is not success', async () => {
  const bucket = mockBucket();
  const env = envWith(bucket);
  const call = (action, method, accept) => serveControl(action, {
    request: new Request('https://example.test/live-edit/token', { method, headers: accept ? { accept } : {} }),
    env,
    params: { token: secret },
  });

  const on = await call('on', 'GET');
  assert.equal(on.status, 200);
  assert.equal(on.headers.get('cache-control'), NO_STORE_HEADERS['cache-control']);
  assert.equal(on.headers.get('x-live-edit-store'), 'r2');
  assert.deepEqual(await on.json(), { ok: true, pink: true });

  const onAgain = await call('on', 'POST');
  assert.deepEqual(await onAgain.json(), { ok: true, pink: true });

  const status = await call('status', 'GET', '*/*');
  assert.deepEqual(await status.json(), { pink: true });
  const posted = await call('status', 'POST', '*/*');
  assert.deepEqual(await posted.json(), { pink: true });

  const page = await call('status', 'GET', 'text/html,application/xhtml+xml');
  const html = await page.text();
  assert.equal(page.headers.get('content-type').startsWith('text/html'), true);
  assert.match(html, /Pink is on/);
  assert.match(html, /noindex/);
  assert.doesNotMatch(html, /<script|fetch\(|\/on|\/off/);

  const off = await call('off', 'POST');
  assert.deepEqual(await off.json(), { ok: true, pink: false });
  const offAgain = await call('off', 'GET');
  assert.deepEqual(await offAgain.json(), { ok: true, pink: false });

  const after = await call('status', 'GET', 'text/html');
  assert.match(await after.text(), /Pink is off/);
  assert.equal(await readPink(openStore(env)), false);

  const broken = mockBucket();
  broken.put = async () => { throw new Error('down'); };
  const failed = await serveControl('on', {
    request: new Request('https://example.test/on'),
    env: envWith(broken),
    params: { token: secret },
  });
  assert.equal(failed.status, 500);
  assert.deepEqual(await failed.json(), { ok: false, pink: false });

  const missing = await serveControl('on', {
    request: new Request('https://example.test/on'),
    env,
    params: { token: 'wrong' },
  });
  assert.equal(missing.status, 404);
});

test('the homepage hook has no timer and the worker source has no expiry', () => {
  const hook = readFileSync(join(here, 'templates/live-edit-home.mjs'), 'utf8');
  const worker = readFileSync(join(here, '../functions/_lib/live-edit.js'), 'utf8');
  assert.match(hook, /fetch\('\/live-edit\/state', \{ cache: 'no-store'/);
  assert.match(hook, /#ff69b4/);
  assert.match(hook, /s\.pink === true/);
  assert.doesNotMatch(hook, /setTimeout|remaining|until|45000/);
  assert.doesNotMatch(hook.slice(hook.indexOf('<style>'), hook.indexOf('</style>')), /hero-marlin|club-logo/);
  assert.doesNotMatch(worker, /PINK_MS|expirationTtl|setTimeout|MAX_WINDOW|remaining/);
  assert.match(NO_STORE_HEADERS['cache-control'], /no-store/);
  assert.match(NO_STORE_HEADERS['x-robots-tag'], /noindex/);
});

test('routing stays on the live-edit path only', () => {
  const routes = JSON.parse(readFileSync(join(here, 'static/_routes.json'), 'utf8'));
  assert.deepEqual(routes, { version: 1, include: ['/live-edit/*'], exclude: [] });
});
