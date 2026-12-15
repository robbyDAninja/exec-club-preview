import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  PINK_MS,
  MAX_WINDOW_MS,
  evaluate,
  armPink,
  readState,
  memoryStore,
  tokenMatches,
  storeKind,
  sha256Hex,
  decide,
  NO_STORE_HEADERS,
} from '../functions/_lib/live-edit.js';

const here = dirname(fileURLToPath(import.meta.url));
const secret = 'unit-test-token';
const env = { LIVE_EDIT_TOKEN: secret };

test('sha256 matches the known digest for abc', async () => {
  assert.equal(await sha256Hex('abc'), 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
});

test('a timestamp in the 30 second window is pink, and anything else is not', () => {
  const now = 1_700_000_000_000;
  assert.deepEqual(evaluate(now + PINK_MS, now), { pink: true, until: now + PINK_MS });
  assert.equal(evaluate(now, now).pink, false);
  assert.equal(evaluate(now - 1, now).pink, false);
  assert.equal(evaluate(now + MAX_WINDOW_MS, now).pink, true);
  assert.equal(evaluate(now + MAX_WINDOW_MS + 1, now).pink, false);
  assert.equal(evaluate('nope', now).pink, false);
  assert.equal(evaluate(null, now).pink, false);
  assert.equal(evaluate(Number.POSITIVE_INFINITY, now).pink, false);
});

test('arming sticks for 30 seconds, a second tap restarts the window, then it expires', async () => {
  const store = memoryStore();
  let now = 1_700_000_000_000;
  const first = await armPink(store, now);
  assert.equal(first.pink, true);
  assert.equal(first.until, now + PINK_MS);
  assert.equal(first.remaining, PINK_MS);

  now += 10_000;
  const second = await armPink(store, now);
  assert.equal(second.until, now + PINK_MS);
  assert.ok(second.until > first.until);

  const during = await readState(store, second.until - 1);
  assert.equal(during.pink, true);
  const after = await readState(store, second.until);
  assert.equal(after.pink, false);
  assert.equal(after.remaining, 0);
});

test('a store that forgets the write does not report success', async () => {
  const store = {
    kind: 'memory',
    async read() { return null; },
    async write() {},
  };
  await assert.rejects(() => armPink(store, Date.now()), /did not stick/);
});

test('a broken read leaves the homepage normal', async () => {
  const state = await readState({
    kind: 'memory',
    async read() { throw new Error('down'); },
  });
  assert.equal(state.pink, false);
  assert.equal(state.remaining, 0);
});

test('env token is the only token when it is set, and an empty one falls back', async () => {
  assert.equal(await tokenMatches(secret, env), true);
  assert.equal(await tokenMatches('nope', env), false);
  assert.equal(await tokenMatches('', env), false);
  assert.equal(await tokenMatches('x'.repeat(201), env), false);
  assert.equal(await tokenMatches(secret, { LIVE_EDIT_TOKEN: '' }), false);
  assert.equal(await tokenMatches(secret, {}), false);
});

test('R2 wins over KV, and neither binding means the colo cache', () => {
  const r2 = { get() {}, put() {}, head() {}, createMultipartUpload() {} };
  const kv = { get() {}, put() {}, list() {} };
  assert.equal(storeKind({}), 'cache');
  assert.equal(storeKind({ LIVE_EDIT: kv }), 'kv');
  assert.equal(storeKind({ EXEC_CLUB_MEDIA: r2 }), 'r2');
  assert.equal(storeKind({ EXEC_CLUB_MEDIA: r2, LIVE_EDIT: kv }), 'r2');
  assert.equal(storeKind({ EXEC_CLUB_MEDIA: kv, LIVE_EDIT: r2 }), 'cache');
});

test('GET does not arm, POST does, and a wrong token never opens the store', async () => {
  let opened = 0;
  const open = () => {
    opened += 1;
    return memoryStore();
  };
  assert.equal((await decide('GET', secret, env, open)).type, 'page');
  assert.equal((await decide('POST', 'nope', env, open)).type, 'missing');
  assert.equal((await decide('PUT', secret, env, open)).type, 'method');
  assert.equal(opened, 0);

  const store = memoryStore();
  const armed = await decide('POST', secret, env, () => store);
  assert.equal(armed.type, 'armed');
  assert.equal(armed.state.pink, true);
  assert.equal((await readState(store, armed.state.until - 1)).pink, true);

  const failed = await decide('POST', secret, env, () => ({
    kind: 'memory',
    async read() { return null; },
    async write() {},
  }));
  assert.equal(failed.type, 'failed');
});

test('public responses are uncacheable and noindex', () => {
  assert.match(NO_STORE_HEADERS['cache-control'], /no-store/);
  assert.match(NO_STORE_HEADERS['cdn-cache-control'], /no-store/);
  assert.match(NO_STORE_HEADERS['x-robots-tag'], /noindex/);
});

test('the homepage hook fetches uncached state and does not restyle the marlin', () => {
  const hook = readFileSync(join(here, 'templates/live-edit-home.mjs'), 'utf8');
  const style = hook.slice(hook.indexOf('<style>'), hook.indexOf('</style>'));
  assert.match(hook, /fetch\('\/live-edit\/state', \{ cache: 'no-store'/);
  assert.match(style, /#ff69b4/);
  assert.doesNotMatch(style, /hero-marlin|club-logo/);
  assert.doesNotMatch(hook, /LIVE_EDIT_TOKEN/);
  assert.doesNotMatch(hook, /46ad68c507c42a3a7059cfe7d5528a5972b8e9be97429e9910fad66cf8f21ea8/);
});

test('routing stays on the live-edit path only', () => {
  const routes = JSON.parse(readFileSync(join(here, 'static/_routes.json'), 'utf8'));
  assert.deepEqual(routes, { version: 1, include: ['/live-edit/*'], exclude: [] });
});
