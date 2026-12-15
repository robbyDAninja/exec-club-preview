import { NO_STORE_HEADERS, openStore, readState } from '../_lib/live-edit.js';

function json(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...NO_STORE_HEADERS, 'content-type': 'application/json; charset=utf-8' },
  });
}

export async function onRequestGet(context) {
  try {
    const state = await readState(openStore(context.env, context.request));
    return json({ pink: state.pink, until: state.until, remaining: state.remaining });
  } catch {
    return json({ pink: false, until: null, remaining: 0 });
  }
}
