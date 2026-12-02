/* Executive Club of Martin County preview: small progressive enhancements.
   Every page works without this file; it adds the menu toggle, directory filter,
   member spotlight, seat checker, share button, and the "This is a preview" form behavior. */
(function () {
  'use strict';
  var doc = document;
  doc.documentElement.classList.remove('no-js');

  function qsa(sel, root) { return Array.prototype.slice.call((root || doc).querySelectorAll(sel)); }
  function norm(s) { return String(s || '').toLowerCase().replace(/[^a-z0-9/ ]+/g, ' ').replace(/\s+/g, ' ').trim(); }

  /* 1. Opened straight from disk (file://)? Point folder links at their index.html. */
  if (location.protocol === 'file:') {
    qsa('a[href]').forEach(function (a) {
      var href = a.getAttribute('href');
      if (/^([a-z]+:|#|\/\/)/i.test(href)) return;
      var m = href.match(/^([^?#]*)([?#].*)?$/);
      var path = m[1], rest = m[2] || '';
      if (path === '' || /\/$/.test(path)) a.setAttribute('href', (path || './') + 'index.html' + rest);
    });
  }

  /* 2. Mobile menu. */
  var toggle = doc.querySelector('.nav-toggle');
  var nav = doc.getElementById('site-nav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = toggle.getAttribute('aria-expanded') === 'true';
      toggle.setAttribute('aria-expanded', String(!open));
      nav.classList.toggle('is-open', !open);
      toggle.querySelector('.label').textContent = open ? 'Menu' : 'Close';
    });
    doc.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') { toggle.click(); toggle.focus(); }
    });
  }

  /* 2b. Guest visit form: offer the next six Wednesdays (the club meets every Wednesday). */
  qsa('select[data-wednesdays]').forEach(function (select) {
    var d = new Date();
    d.setHours(12, 0, 0, 0);
    d.setDate(d.getDate() + ((3 - d.getDay() + 7) % 7 || 7)); // the next Wednesday after today
    var flexible = select.querySelector('option[value="flexible"]');
    for (var n = 0; n < 6; n++) {
      var opt = doc.createElement('option');
      opt.value = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
      opt.textContent = d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
      select.insertBefore(opt, flexible);
      d.setDate(d.getDate() + 7);
    }
  });

  /* 2c. Map on request: Google Maps (and its cookies) load only when someone asks for the map. */
  qsa('[data-map-load]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var box = btn.closest('[data-map]');
      var frame = doc.createElement('iframe');
      frame.src = box.getAttribute('data-map');
      frame.title = box.getAttribute('data-map-title');
      frame.setAttribute('referrerpolicy', 'no-referrer-when-downgrade');
      box.innerHTML = '';
      box.classList.add('is-loaded');
      box.appendChild(frame);
      frame.focus();
    });
  });

  /* 2d. Home: draw the pen stroke through "fines and penalties" when the menu scrolls into view. */
  qsa('[data-inview]').forEach(function (el) {
    if (!('IntersectionObserver' in window)) return;
    el.classList.add('js-strike');
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { el.classList.add('is-inview'); io.disconnect(); }
      });
    }, { threshold: 0.6 });
    io.observe(el);
  });

  /* 3. Mocked forms: nothing is sent anywhere. */
  qsa('form[data-preview-form]').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var status = form.querySelector('.form-status');
      status.classList.add('is-visible');
      status.focus();
      form.reset();
    });
  });

  /* 4. Member directory filter and search. */
  var directory = doc.querySelector('[data-directory]');
  if (directory) {
    var cards = qsa('[data-member-card]', directory);
    var radios = qsa('input[name="group"]');
    var search = doc.getElementById('member-search');
    var count = doc.getElementById('results-count');
    var empty = doc.getElementById('no-results');
    var params = new URLSearchParams(location.search);
    var initial = params.get('group');
    if (initial) radios.forEach(function (r) { r.checked = r.value === initial; });
    if (params.get('q') && search) search.value = params.get('q');

    var apply = function () {
      var checked = radios.filter(function (r) { return r.checked; })[0];
      var group = checked ? checked.value : 'all';
      var label = checked ? checked.getAttribute('data-label') : 'All';
      var raw = search ? search.value.trim() : '';
      var q = norm(raw);
      var people = 0;
      cards.forEach(function (card) {
        var isSlot = card.getAttribute('data-group') === 'available';
        var show = isSlot
          ? group === 'all' && !q
          : (group === 'all' || card.getAttribute('data-group') === group) &&
            (!q || norm(card.getAttribute('data-search')).indexOf(q) !== -1);
        card.hidden = !show;
        if (show && !isSlot) people++;
      });
      count.textContent = 'Showing ' + people + (people === 1 ? ' member' : ' members') +
        (group === 'all' ? '' : ' in ' + label) + (q ? ' matching \u201c' + raw + '\u201d' : '') + '.';
      empty.hidden = people !== 0;
      var next = new URLSearchParams();
      if (group !== 'all') next.set('group', group);
      if (q) next.set('q', raw);
      var qs = next.toString();
      if (history.replaceState && location.protocol !== 'file:') history.replaceState(null, '', location.pathname + (qs ? '?' + qs : ''));
    };
    radios.forEach(function (r) { r.addEventListener('change', apply); });
    if (search) search.addEventListener('input', apply);
    var resetBtn = doc.getElementById('reset-filters');
    if (resetBtn) resetBtn.addEventListener('click', function () {
      radios.forEach(function (r) { r.checked = r.value === 'all'; });
      if (search) search.value = '';
      apply();
      search && search.focus();
    });
    apply();
  }

  /* 5. Member spotlight: rotates every 7 seconds, pauses on hover, focus, or the pause button,
        and never auto-rotates for people who prefer reduced motion. */
  var spot = doc.querySelector('[data-spotlight]');
  if (spot) {
    var slides = qsa('.spot-slide', spot);
    var counter = spot.querySelector('.spot-count');
    var pauseBtn = spot.querySelector('[data-spot-pause]');
    var live = spot.querySelector('.spot-slides');
    var i = 0, hovering = false;
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var paused = !!reduce;
    var show = function (n) {
      slides[i].classList.remove('is-active');
      i = (n + slides.length) % slides.length;
      slides[i].classList.add('is-active');
      counter.textContent = (i + 1) + ' of ' + slides.length;
    };
    var setPauseLabel = function () {
      pauseBtn.setAttribute('aria-pressed', String(paused));
      pauseBtn.querySelector('.label').textContent = paused ? 'Play' : 'Pause';
      live.setAttribute('aria-live', paused ? 'polite' : 'off');
    };
    show(Math.floor(Math.random() * slides.length));
    spot.querySelector('[data-spot-prev]').addEventListener('click', function () { show(i - 1); });
    spot.querySelector('[data-spot-next]').addEventListener('click', function () { show(i + 1); });
    pauseBtn.addEventListener('click', function () { paused = !paused; setPauseLabel(); });
    spot.addEventListener('mouseenter', function () { hovering = true; });
    spot.addEventListener('mouseleave', function () { hovering = false; });
    spot.addEventListener('focusin', function () { hovering = true; });
    spot.addEventListener('focusout', function () { hovering = false; });
    setPauseLabel();
    setInterval(function () { if (!paused && !hovering) show(i + 1); }, 7000);
  }

  /* 6. "Is my seat open?" checker. */
  qsa('[data-checker]').forEach(function (box) {
    var dataEl = doc.getElementById('seat-data');
    if (!dataEl) return;
    var data = JSON.parse(dataEl.textContent);
    var input = box.querySelector('input');
    var out = box.querySelector('.checker-result');
    var form = box.querySelector('form');
    var check = function () {
      var q = norm(input.value);
      if (q.length < 2) { out.innerHTML = ''; return; }
      var taken = data.taken.filter(function (t) { return norm(t.terms).indexOf(q) !== -1; });
      var open = data.open.filter(function (o) { return norm(o.name).indexOf(q) !== -1; });
      var html = '';
      if (taken.length === 1) {
        var t = taken[0];
        html = '<div class="res res-taken"><strong>' + esc(t.category) + ' is taken.</strong>' +
          '<a href="' + t.page + '">' + esc(t.name) + '</a> of ' + esc(t.business) + ' holds this seat. ' +
          'Need one? <a href="' + t.href + '">Send ' + esc(t.call) + ' an inquiry</a>.</div>';
      } else if (taken.length > 1) {
        html = '<div class="res res-taken"><strong>' + taken.length + ' matching seats are taken.</strong><ul class="mb-0">' +
          taken.map(function (t) { return '<li><a href="' + t.page + '">' + esc(t.name) + '</a>: ' + esc(t.category.toLowerCase()) + '</li>'; }).join('') +
          '</ul></div>';
      } else if (open.length) {
        html = '<div class="res res-open"><strong>' + esc(open[0].name) + ' looks open.</strong>' +
          'It’s on the open-professions list (to be confirmed by the club). ' +
          '<a href="' + data.guestHref + '">Request a guest visit</a> to start.</div>';
      } else {
        html = '<div class="res res-unknown"><strong>Not on our list yet.</strong>' +
          'That doesn’t mean no. <a href="' + data.contactHref + '">Ask us about membership</a> and the club will check.</div>';
      }
      out.innerHTML = html;
    };
    form.addEventListener('submit', function (e) { e.preventDefault(); check(); });
    input.addEventListener('input', check);
  });

  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  /* 7. Share a member page (members asked for something they're proud to share). */
  qsa('[data-share]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var url = location.href, title = doc.title;
      var note = btn.parentNode.querySelector('.share-note');
      if (navigator.share) { navigator.share({ title: title, url: url }).catch(function () {}); return; }
      if (navigator.clipboard) {
        navigator.clipboard.writeText(url).then(function () { if (note) note.textContent = 'Link copied.'; });
      }
    });
  });
})();
