// Page shell: head, preview marker, header, footer. Every page goes through here,
// so noindex and the Preview marker can't be forgotten.
import { esc } from '../lib/html.mjs';
import { icon } from './icons.mjs';

// Two families: Newsreader (headlines, with its optical sizes and italics) and Atkinson Hyperlegible Next (everything else).
const FONTS =
  'https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible+Next:ital,wght@0,400..700;1,400&family=Newsreader:ital,opsz,wght@0,6..72,400..600;1,6..72,400..500&display=swap';

// Main navigation. Home is the logo link.
// "Visit a meeting" is the last item and is styled as the header's call to action.
export const NAV = [
  { key: 'network', label: 'The network', href: '/members/' },
  { key: 'membership', label: 'Membership', href: '/membership/' },
  { key: 'referrals', label: 'How referrals work', href: '/how-referrals-work/' },
  { key: 'resources', label: 'Resource center', href: '/blog/' },
  { key: 'about', label: 'About', href: '/about/' },
  { key: 'calendar', label: 'Events', href: '/calendar/' },
  { key: 'events', label: 'Visit a meeting', href: '/events/', cta: true },
];

/**
 * The club's logo, stored locally (src/assets/img). The empty margin around the mark
 * was trimmed from the original 2048 px file; the mark itself is unchanged.
 * size 'header' = 160 px tall file, 'large' = 480 px wide file. Aspect ratio 1456:1120.
 */
export function logoImg(u, size = 'header', cls = '', alt = '') {
  const file = size === 'large' ? 'club-logo-480.png' : 'club-logo-160.png';
  const [w, h] = size === 'large' ? [240, 185] : [73, 56];
  return `<img class="${cls}" src="${u(`/assets/img/${file}`)}" width="${w}" height="${h}" alt="${esc(alt)}" decoding="async">`;
}

export function layout(page, ctx) {
  const { club, u } = ctx;
  const title = page.title ? `${page.title} | ${club.name}` : `${club.name} | Business referrals in Stuart, FL`;
  const navItems = NAV.map((n) => {
    const current = page.nav === n.key ? ' aria-current="page"' : '';
    return n.cta
      ? `<li class="nav-cta"><a class="btn btn-gold btn-small" href="${u(n.href)}"${current}>${n.label}</a></li>`
      : `<li><a href="${u(n.href)}"${current}>${n.label}</a></li>`;
  }).join('');
  const m = club.meeting;

  return `<!doctype html>
<html lang="en" class="no-js">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>${esc(title)}</title>
<meta name="description" content="${esc(page.description)}">
<meta name="theme-color" content="#102536">
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(page.title || club.name)}">
<meta property="og:description" content="${esc(page.description)}">
<meta property="og:image" content="${esc(club.shareImage)}">
<link rel="icon" href="${u('/favicon.svg')}" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="${FONTS}" media="print" onload="this.media='all'">
<noscript><link rel="stylesheet" href="${FONTS}"></noscript>
<link rel="stylesheet" href="${u('/assets/css/site.css')}">
<script>document.documentElement.classList.remove('no-js')</script>
<script src="${u('/assets/js/site.js')}" defer></script>
${page.head || ''}
</head>
<body>
<a class="skip-link" href="#main">Skip to content</a>
<aside class="preview-bar" aria-label="Preview notice">
  <div class="wrap">
    <span class="badge-preview">Preview</span>
    <span>Concept site, not the live site.<span class="long"> Placeholders look <span class="ph">[like this]</span> and sample text is labeled.</span></span>
    <a href="${u('/whats-new/')}">What's new</a>
  </div>
</aside>
<header class="site-header">
  <div class="wrap header-inner">
    <a class="brand" href="${u('/')}">
      ${logoImg(u, 'header')}
      <span class="brand-text"><span class="brand-name">Executive Club</span><span class="brand-sub">of Martin County</span></span>
      <span class="sr-only">, home</span>
    </a>
    <button class="nav-toggle" type="button" aria-expanded="false" aria-controls="site-nav">${icon.menu}<span class="label">Menu</span></button>
    <nav id="site-nav" class="site-nav" aria-label="Main">
      <ul>${navItems}</ul>
    </nav>
  </div>
</header>
<main id="main" tabindex="-1">
${page.body}
</main>
<footer class="site-footer">
  <div class="wrap">
    <div class="footer-grid">
      <div>
        <p class="footer-mark"><span class="a">Executive Club</span><span class="b">of Martin County</span></p>
        <p>A business-referral breakfast club in Stuart, Florida. One member per profession.</p>
        <div class="social">
          ${club.social.map((s) => `<a href="${esc(s.url)}" rel="noopener">${icon[s.label.toLowerCase()]}<span class="sr-only">${esc(s.label)}</span></a>`).join('')}
        </div>
      </div>
      <div>
        <h2>Visit a meeting</h2>
        <p>Every ${esc(m.day)}, ${esc(m.time)}<br>${esc(m.venue)}<br>${esc(m.street)}<br>${esc(m.city)}, ${esc(m.state)} ${esc(m.zip)}</p>
        <a href="${esc(m.mapsUrl)}" rel="noopener">Get directions</a>
      </div>
      <div>
        <h2>Mailing address</h2>
        <address>${esc(club.mailing.line1)}<br>${esc(club.mailing.line2)}<br>${esc(club.mailing.line3)}</address>
      </div>
      <div>
        <h2>Explore</h2>
        <ul>
          <li><a href="${u('/members/')}">The Executive Network</a></li>
          <li><a href="${u('/calendar/')}">Events</a></li>
          <li><a href="${u('/membership/')}">Membership</a></li>
          <li><a href="${u('/how-referrals-work/')}">How referrals work</a></li>
          <li><a href="${u('/blog/')}">Resource center</a></li>
          <li><a href="${u('/presenters/')}">Presentations</a></li>
          <li><a href="${u('/code-of-conduct/')}">Code of conduct</a></li>
          <li><a href="${u('/contact/')}">Contact the club</a></li>
        </ul>
      </div>
    </div>
    <div class="footer-bottom">
      <span>&copy; ${ctx.year} ${esc(club.name)}</span>
      <span><span class="badge-preview">Preview</span> Concept only. <a href="${u('/whats-new/')}">What's new vs. today's site</a></span>
    </div>
  </div>
</footer>
</body>
</html>
`;
}
