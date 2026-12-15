import { NO_STORE_HEADERS, decide, openStore } from '../_lib/live-edit.js';

function html(body, status) {
  return new Response(body, {
    status,
    headers: { ...NO_STORE_HEADERS, 'content-type': 'text/html; charset=utf-8' },
  });
}

function json(body, status, store) {
  const headers = { ...NO_STORE_HEADERS, 'content-type': 'application/json; charset=utf-8' };
  if (store) headers['x-live-edit-store'] = store;
  return new Response(JSON.stringify(body), { status, headers });
}

function notFound() {
  return html('<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="robots" content="noindex, nofollow"><title>Not found</title></head><body><p>Not found.</p></body></html>', 404);
}

function triggerPage() {
  const page = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<meta name="referrer" content="no-referrer">
<meta http-equiv="Cache-Control" content="no-store">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="Go pink">
<meta name="theme-color" content="#f7f5ef">
<title>Go pink</title>
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/assets/img/club-logo-160.png">
<style>
  body { margin: 0; min-height: 100vh; display: grid; place-items: center; background: #f7f5ef; color: #102536;
    font-family: "Atkinson Hyperlegible Next", "Atkinson Hyperlegible", system-ui, sans-serif; }
  main { width: min(28rem, calc(100% - 2.4rem)); padding: 2.5rem 0 3rem; }
  .badge { display: inline-block; background: #c5aa73; color: #142538; font-weight: 700; font-size: 0.75rem;
    letter-spacing: 0.08em; text-transform: uppercase; padding: 0.2rem 0.45rem; border-radius: 3px; }
  h1 { font-family: Georgia, "Iowan Old Style", serif; font-weight: 500; font-size: 2.4rem; line-height: 1.05; margin: 0.8rem 0 0.6rem; }
  p { font-size: 1.2rem; line-height: 1.45; margin: 0 0 1rem; }
  a { color: #102536; font-weight: 700; }
  body.is-pink { background: #ff69b4; }
  button { font: inherit; font-weight: 700; background: #102536; color: #fff; border: 0; border-radius: 4px; padding: 0.8rem 1.1rem; min-height: 48px; }
  .hidden { display: none; }
</style>
</head>
<body>
<main>
  <span class="badge">Preview</span>
  <h1 id="title">Go pink</h1>
  <p id="status">One moment.</p>
  <p><button id="again" class="hidden" type="button">Try the tap again</button></p>
  <p><a href="/" rel="noreferrer">Look at the homepage</a></p>
</main>
<script>
(function () {
  var status = document.getElementById('status');
  var again = document.getElementById('again');
  var title = document.getElementById('title');
  var theme = document.querySelector('meta[name="theme-color"]');
  var busy = false;
  function fail() {
    document.body.classList.remove('is-pink');
    if (theme) theme.setAttribute('content', '#f7f5ef');
    title.textContent = 'Not this time';
    status.textContent = 'The homepage did not change. Tap this icon once more.';
    again.classList.remove('hidden');
  }
  function succeed(data) {
    var secs = Math.max(1, Math.round((data.remaining || 30000) / 1000));
    document.body.classList.add('is-pink');
    if (theme) theme.setAttribute('content', '#ff69b4');
    title.textContent = 'Homepage is pink';
    status.textContent = 'Hot pink for about ' + secs + ' seconds. It turns back on its own, even if this phone locks. Ask the room to refresh.';
    again.classList.add('hidden');
  }
  function arm() {
    if (busy) return;
    busy = true;
    fetch(location.pathname, { method: 'POST', cache: 'no-store', credentials: 'same-origin' })
      .then(function (r) { return r.json().then(function (data) { return { ok: r.ok, data: data }; }); })
      .then(function (res) {
        if (!res.ok || !res.data || res.data.ok !== true || res.data.pink !== true) fail();
        else succeed(res.data);
      })
      .catch(fail)
      .then(function () { busy = false; });
  }
  again.addEventListener('click', arm);
  window.addEventListener('pageshow', function (e) { if (e.persisted) arm(); });
  arm();
})();
</script>
</body>
</html>`;
  return html(page, 200);
}

function tokenFrom(params) {
  const raw = params && params.token;
  if (Array.isArray(raw)) return raw.join('');
  return typeof raw === 'string' ? raw : '';
}

export async function onRequest(context) {
  const decision = await decide(
    context.request.method,
    tokenFrom(context.params),
    context.env,
    () => openStore(context.env, context.request),
  );
  if (decision.type === 'missing') return notFound();
  if (decision.type === 'page') return triggerPage();
  if (decision.type === 'method') {
    return new Response('Method not allowed', {
      status: 405,
      headers: { ...NO_STORE_HEADERS, allow: 'GET, POST' },
    });
  }
  if (decision.type === 'armed') {
    const { state, store } = decision;
    return json({ ok: true, pink: true, until: state.until, remaining: state.remaining }, 200, store);
  }
  return json({ ok: false, pink: false, until: null, remaining: 0 }, 500, decision.store);
}
