import { NO_STORE_HEADERS, hasR2, openStore, readPink } from '../_lib/live-edit.js';

function json(body) {
  return new Response(JSON.stringify(body), {
    status: 200,
    headers: { ...NO_STORE_HEADERS, 'content-type': 'application/json; charset=utf-8' },
  });
}

export async function onRequestGet(context) {
  try {
    if (!hasR2(context.env)) return json({ pink: false });
    const pink = await readPink(openStore(context.env));
    return json({ pink });
  } catch {
    return json({ pink: false });
  }
}
