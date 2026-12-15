import { serveControl } from '../../_lib/live-edit.js';

export function onRequest(context) {
  return serveControl('off', context);
}
