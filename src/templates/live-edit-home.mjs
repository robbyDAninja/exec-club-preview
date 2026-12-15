// Homepage-only hook for the pink switch.
// The rules are inline, not in site.css: /assets/* is cached for an hour, and a
// refresh has to pick up the pink rules even when that stylesheet is still cached.
// Pink stays after a refresh. This script never turns it off on its own.
// .hero-marlin and the logo image are intentionally left alone.

export const homeLiveEditHead = `
<style>
  html[data-live-edit="pink"] body,
  html[data-live-edit="pink"] .preview-bar,
  html[data-live-edit="pink"] .site-header,
  html[data-live-edit="pink"] .site-nav.is-open,
  html[data-live-edit="pink"] .hero,
  html[data-live-edit="pink"] .hero-sky,
  html[data-live-edit="pink"] .hero-water,
  html[data-live-edit="pink"] .section,
  html[data-live-edit="pink"] .section-navy,
  html[data-live-edit="pink"] .section-white,
  html[data-live-edit="pink"] .section-sand,
  html[data-live-edit="pink"] .closing,
  html[data-live-edit="pink"] .site-footer {
    background: #ff69b4;
    background-image: none;
  }
  html[data-live-edit="pink"] .preview-bar,
  html[data-live-edit="pink"] .preview-bar a,
  html[data-live-edit="pink"] .on-dark,
  html[data-live-edit="pink"] .on-dark h1,
  html[data-live-edit="pink"] .on-dark h2,
  html[data-live-edit="pink"] .on-dark h3,
  html[data-live-edit="pink"] .on-dark .lede,
  html[data-live-edit="pink"] .on-dark a:not(.btn),
  html[data-live-edit="pink"] .hero .credit,
  html[data-live-edit="pink"] .hero .credit-main,
  html[data-live-edit="pink"] .hero .credit-label,
  html[data-live-edit="pink"] .section-navy,
  html[data-live-edit="pink"] .section-navy h2,
  html[data-live-edit="pink"] .section-navy h3,
  html[data-live-edit="pink"] .section-navy .section-head p,
  html[data-live-edit="pink"] .section-navy a:not(.btn),
  html[data-live-edit="pink"] .site-footer,
  html[data-live-edit="pink"] .site-footer a,
  html[data-live-edit="pink"] .site-footer h2,
  html[data-live-edit="pink"] .footer-mark .a,
  html[data-live-edit="pink"] .footer-mark .b,
  html[data-live-edit="pink"] .btn-ghost-light {
    color: #102536;
  }
  html[data-live-edit="pink"] .btn-ghost-light { border-color: #102536; }
</style>
<script>
(function () {
  if (location.protocol === 'file:') return;
  var root = document.documentElement;
  var theme = document.querySelector('meta[name="theme-color"]');
  var themeWas = theme ? theme.getAttribute('content') : '#102536';
  function apply(pink) {
    if (pink === true) {
      root.setAttribute('data-live-edit', 'pink');
      if (theme) theme.setAttribute('content', '#ff69b4');
      return;
    }
    root.removeAttribute('data-live-edit');
    if (theme) theme.setAttribute('content', themeWas);
  }
  function pull() {
    fetch('/live-edit/state', { cache: 'no-store', credentials: 'omit' })
      .then(function (r) { return r && r.ok ? r.json() : null; })
      .then(function (s) { apply(!!(s && s.pink === true)); })
      .catch(function () {});
  }
  pull();
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'visible') pull();
  });
})();
</script>`;
