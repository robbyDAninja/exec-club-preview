import { serveControl } from '../_lib/live-edit.js';

// The bare token URL only reports the flag. It never writes, so a saved
// home-screen link, a chat preview, or the old page's automatic POST cannot flip it.
export function onRequest(context) {
  return serveControl('status', context);
}
