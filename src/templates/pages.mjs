// One function per page type. Each returns { path, nav, title, description, body }.
// `ctx` carries the data (club, members, posts, ...) and `ctx.u`, the URL helper for that page.
import { esc, val, ph, callName } from '../lib/html.mjs';
import { icon, penArrow, sunrise } from './icons.mjs';
import { logoImg } from './layout.mjs';
import {
  porthole, pageHero, memberCard, availableCard, postCard, postType, POST_TYPES,
  inquiryForm, guestForm, contactForm, seatChecker, seatData,
} from './components.mjs';

const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const memberLink = (m, u) => `<a href="${u(`/members/${m.slug}/`)}">${esc(m.name)}</a>`;

function ticket(club, u) {
  const m = club.meeting;
  return `<section class="ticket" aria-labelledby="next-title">
  <div class="ticket-stub" aria-hidden="true"><span class="day">Wed</span><span class="time">7:45</span><span class="ampm">AM</span></div>
  <div class="ticket-body">
    <h2 id="next-title">Next breakfast</h2>
    <p class="ticket-when">This ${esc(m.day)}, ${esc(m.time)}</p>
    <p class="ticket-where"><strong>${esc(m.venue)}</strong>${esc(m.street)}, ${esc(m.city)}, ${esc(m.state)} ${esc(m.zip)}</p>
    <div class="actions">
      <a class="btn btn-primary btn-small" href="${esc(m.mapsUrl)}" rel="noopener">${icon.pin}Get directions</a>
      <a class="btn btn-secondary btn-small" href="${u('/events/#guest')}">Request a guest visit</a>
    </div>
    <p class="ticket-fine">Guests can attend up to three breakfasts before committing.</p>
  </div>
</section>`;
}

/* ---------------- Home ---------------- */
export function home(ctx) {
  const { club, u, members, posts, open, categories, groupOf } = ctx;
  const groups = categories.filter((c) => !c.blogOnly);
  const teaserOpen = ['Architect', 'Dentist', 'Florist', 'Photographer', 'Handyman', 'Physical therapy'];
  // On phones the chart shows the first PHONE_SEATS members plus two summary seats (CSS hides .seat-extra).
  const PHONE_SEATS = 6;
  const seats = [
    ...members.map(
      (m, i) => `<li${i >= PHONE_SEATS ? ' class="seat-extra"' : ''}><a class="seat" href="${u(`/members/${m.slug}/`)}"><span class="seat-what">${esc(cap(m.category))}</span><span class="seat-who">${esc(m.name)}</span></a></li>`
    ),
    `<li class="seat-phone-only"><a class="seat" href="${u('/members/')}"><span class="seat-what">And ${members.length - PHONE_SEATS} more</span><span class="seat-who">See every member</span></a></li>`,
    ...teaserOpen.map(
      (p) => `<li class="seat-extra"><a class="seat seat-open" href="${u('/membership/#open-professions')}"><span class="seat-what">Open seat</span><span class="seat-who">${esc(p)}</span></a></li>`
    ),
    `<li><a class="seat seat-open" href="${u('/membership/#open-professions')}"><span class="seat-what">And more</span><span class="seat-who"><span class="seat-extra-inline">+${open.professions.length - teaserOpen.length}</span><span class="seat-phone-inline">${open.professions.length}</span> open professions</span></a></li>`,
  ].join('');

  const slides = members
    .map((m, i) => {
      const g = groupOf(m);
      return `<div class="spot-slide spot-card${i === 0 ? ' is-active' : ''}" role="group" aria-roledescription="slide" aria-label="${i + 1} of ${members.length}: ${esc(m.name)}">
  <div>${porthole(m, g, 'porthole-lg')}</div>
  <div>
    <span class="tag">${esc(cap(m.category))}</span>
    <h3>${esc(m.name)}</h3>
    <p class="spot-meta">${esc(m.business)} &middot; ${esc(m.town)}</p>
    <div class="spot-slots">
      <p class="slot mb-0"><span class="slot-label">Tagline</span>${ph('Member tagline — to be supplied')}</p>
      <p class="slot mb-0"><span class="slot-label">Current promotion</span>${ph('Current promotion — to be supplied')}</p>
    </div>
    <div class="actions">
      <a class="btn btn-primary btn-small" href="${u(`/members/${m.slug}/`)}">View page<span class="sr-only"> for ${esc(m.name)}</span></a>
      <a class="btn btn-secondary btn-small" href="${u(`/members/${m.slug}/#inquiry`)}">Send ${esc(callName(m.name))} an inquiry</a>
    </div>
  </div>
</div>`;
    })
    .join('');

  const latest = [...posts].sort((a, b) => a.order - b.order).slice(0, 3);

  const body = `
<section class="hero on-dark">
  <div class="wrap hero-grid">
    <div>
      <p class="eyebrow">Business referrals &middot; Stuart, Florida</p>
      <h1>Stuart's Wednesday <span class="pen-underline">breakfast</span> for business referrals.</h1>
      <p class="lede">The Executive Club of Martin County is a group of local owners and pros who market and promote one another's businesses. One member per profession, every Wednesday morning.</p>
      <div class="actions">
        <a class="btn btn-gold" href="${u('/members/')}">Explore our network ${icon.arrow}</a>
        <a class="btn btn-ghost-light" href="${u('/events/')}">Visit a meeting</a>
      </div>
      <ul class="hero-proof" aria-label="At a glance">
        <li>One member per profession</li>
        <li>Wednesdays at 7:45 AM</li>
        <li>No fines or penalties</li>
      </ul>
    </div>
    <div class="hero-art">
      ${sunrise}
      <p class="hero-note hand" aria-hidden="true">good for your wealth!${penArrow}</p>
      ${ticket(club, u)}
    </div>
  </div>
</section>

<section class="section section-white find-band" aria-labelledby="find-title">
  <div class="wrap">
    <p class="eyebrow">The Executive Network</p>
    <h2 id="find-title">Discover our professionals.</h2>
    <div class="chips">
      ${groups
        .map((g) => {
          const n = members.filter((m) => m.group === g.slug).length;
          return `<a class="chip-link" href="${u(`/members/?group=${g.slug}`)}">${esc(g.name)} <span class="n">(${n})</span></a>`;
        })
        .join('')}
      <a class="chip-link" href="${u('/members/')}">All members <span class="n">(${members.length})</span></a>
    </div>
  </div>
</section>

<section class="section section-navy on-dark" aria-labelledby="menu-title">
  <div class="wrap menu-grid">
    <div class="section-head">
      <p class="eyebrow">How a Wednesday works</p>
      <h2 id="menu-title">On the menu every Wednesday.</h2>
      <p>Breakfast at ${esc(club.meeting.venue)}, a room full of people who want to send you business, and a format that keeps things moving. We focus on promoting one another's businesses, not on a rulebook.</p>
      <a class="link-arrow" href="${u('/how-referrals-work/')}">How referrals work ${icon.arrow}</a>
    </div>
    <div class="menu-board">
      <p class="menu-title" aria-hidden="true">The Wednesday menu</p>
      <ul class="menu-list" aria-label="What happens at a meeting">
        ${club.menu
          .map(
            (row, i) =>
              `<li${i === club.menu.length - 1 ? ' class="is-strike"' : ''}><span class="menu-item">${esc(row.item)}</span><span class="menu-leader" aria-hidden="true"></span><span class="menu-detail">${esc(row.detail)}</span></li>`
          )
          .join('')}
      </ul>
    </div>
  </div>
</section>

<section class="section section-sand" aria-labelledby="table-title">
  <div class="wrap table-grid">
    <div class="section-head">
      <p class="eyebrow">Who's at the table</p>
      <h2 id="table-title">One seat per profession.</h2>
      <p>We admit <span class="pen-circle">only one member</span> per industry or profession. When you're at the table, your profession is yours, and the whole room knows who to send that business to.</p>
      <div class="actions">
        <a class="btn btn-primary" href="${u('/members/')}">Explore our network</a>
        <a class="btn btn-secondary" href="${u('/membership/#check')}">Is my seat open?</a>
      </div>
    </div>
    <div>
      <div class="tabletop">
        <ul class="seats" aria-label="Seats at the table">${seats}</ul>
        <p class="table-legend"><span><i class="swatch" aria-hidden="true"></i> Taken</span><span><i class="swatch swatch-open" aria-hidden="true"></i> Open, as listed on today's site (to be confirmed)</span></p>
      </div>
    </div>
  </div>
</section>

<section class="section section-white" aria-labelledby="spot-title">
  <div class="wrap">
    <div class="section-head">
      <p class="eyebrow">Member spotlight</p>
      <h2 id="spot-title">Every member gets a banner.</h2>
      <p>A tagline and a current promotion for each member, rotating here on the home page. Members supply their own; until then you'll see the slots.</p>
    </div>
    <div class="spotlight" data-spotlight role="region" aria-roledescription="carousel" aria-labelledby="spot-title">
      <div class="spot-slides" aria-live="off">${slides}</div>
      <div class="spot-controls">
        <button class="icon-btn" type="button" data-spot-prev>${icon.prev}<span class="sr-only">Previous member</span></button>
        <button class="icon-btn" type="button" data-spot-pause aria-pressed="false">${icon.pause}<span class="label">Pause</span></button>
        <button class="icon-btn" type="button" data-spot-next>${icon.next}<span class="sr-only">Next member</span></button>
        <span class="spot-count" aria-hidden="true">1 of ${members.length}</span>
      </div>
    </div>
  </div>
</section>

<section class="section" aria-labelledby="blog-title">
  <div class="wrap">
    <div class="section-head">
      <p class="eyebrow">From the resource center</p>
      <h2 id="blog-title">Presentations, turned into posts.</h2>
      <p>Most Wednesdays a member spends ten minutes on their business. Those talks become short posts, sorted by industry. Entertaining, useful, and local; never a sales pitch.</p>
    </div>
    <div class="grid grid-3 home-posts">${latest.map((p) => postCard(p, ctx)).join('')}</div>
    <p class="mt-2"><a class="link-arrow" href="${u('/blog/')}">Visit the resource center ${icon.arrow}</a></p>
  </div>
</section>

<section class="section section-sand" aria-labelledby="chair-title">
  <div class="wrap">
    <div class="cta-band on-dark">
      <div>
        <h2 id="chair-title">Pull up a chair.</h2>
        <p>Visit as a guest for up to three breakfasts before you decide. If your profession is open, the seat could be yours.</p>
        <div class="actions">
          <a class="btn btn-gold" href="${u('/events/#guest')}">Request a guest visit</a>
          <a class="btn btn-ghost-light" href="${u('/membership/#open-professions')}">See open professions</a>
        </div>
      </div>
      <div>
        <h3 class="open-title">Open professions <span>(sample, to be confirmed)</span></h3>
        <ul class="open-chips">
          ${open.professions.slice(0, 12).map((p, i) => `<li${i >= 6 ? ' class="chip-extra"' : ''}>${esc(p.name)}</li>`).join('')}
          <li class="more"><span class="seat-extra-inline">+${open.professions.length - 12}</span><span class="seat-phone-inline">+${open.professions.length - 6}</span> more</li>
        </ul>
      </div>
    </div>
  </div>
</section>`;

  const ld = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: club.name,
    description: 'A business-referral breakfast club in Stuart, Florida, with one member per profession.',
    address: { '@type': 'PostalAddress', postOfficeBoxNumber: '2315', addressLocality: 'Stuart', addressRegion: 'FL', postalCode: '34995', addressCountry: 'US' },
    location: {
      '@type': 'Place',
      name: club.meeting.venue,
      address: { '@type': 'PostalAddress', streetAddress: club.meeting.street, addressLocality: club.meeting.city, addressRegion: club.meeting.state, postalCode: club.meeting.zip, addressCountry: 'US' },
    },
    sameAs: club.social.map((s) => s.url),
  };

  return {
    path: 'index.html',
    nav: 'home',
    title: '',
    description: "Stuart's weekly business-referral breakfast club. One member per profession, every Wednesday at 7:45 AM at Berry Fresh Café. Find a trusted local pro or visit as a guest.",
    body,
    head: `<script type="application/ld+json">${JSON.stringify(ld)}</script>`,
  };
}

/* ---------------- About ---------------- */
export function about(ctx) {
  const { club, u } = ctx;
  const L = club.leadership;
  const body = `
${pageHero({
  u,
  eyebrow: 'About and leadership',
  title: 'Camaraderie first. Referrals follow.',
  lede: `${esc(club.positioning[0])} Local owners and pros who meet every Wednesday to market and promote one another's businesses.`,
})}
<section class="section" aria-labelledby="mission-title">
  <div class="wrap split">
    <div class="prose">
      <h2 id="mission-title">Our mission</h2>
      <p style="font-size:1.2rem">${esc(club.mission)}</p>
      <p class="hand" style="font-size:1.6rem">${esc(club.missionInvite)}</p>
    </div>
    <div class="card center logo-card">
      ${logoImg(u, 'large', '', club.logo.alt)}
      <p class="muted mb-0" style="font-size:.9rem">The club's logo, as used today.</p>
    </div>
  </div>
</section>
<section class="section section-white" id="how-it-works" aria-labelledby="how-title">
  <div class="wrap split">
    <div class="section-head">
      <p class="eyebrow">How it works</p>
      <h2 id="how-title">Short, regular, and useful.</h2>
      <p>The format is simple on purpose. Members show up every week, hear from one another, and send business where it belongs.</p>
      <a class="link-arrow" href="${u('/events/')}">Meeting time and place ${icon.arrow}</a>
    </div>
    <ul class="feature-list">
      ${club.howItWorks.map((h, i) => `<li><span class="dot" aria-hidden="true">${i + 1}</span><div><h3>${esc(h.title)}</h3><p>${esc(h.text)}</p></div></li>`).join('')}
    </ul>
  </div>
</section>
<section class="section section-sand" aria-labelledby="adv-title">
  <div class="wrap">
    <div class="section-head">
      <p class="eyebrow">Membership advantages</p>
      <h2 id="adv-title">Why members stay.</h2>
    </div>
    <div class="grid grid-3">
      ${club.advantages.map((a) => `<div class="card"><h3>${esc(a.title)}</h3><p>${esc(a.text)}</p></div>`).join('')}
    </div>
  </div>
</section>
<section class="section" id="leadership" aria-labelledby="lead-title">
  <div class="wrap">
    <div class="section-head">
      <p class="eyebrow">Leadership</p>
      <h2 id="lead-title">Run by its most active members.</h2>
      <p>${esc(L.intro)}</p>
    </div>
    <ul class="roles">
      ${L.roles.map((r) => `<li><span class="role">${esc(r.role)}</span>${val(r.name)}</li>`).join('')}
    </ul>
    <p class="mt-2 prose">${esc(L.terms)} ${esc(L.qualityReview)}</p>
  </div>
</section>
<section class="section section-white" aria-labelledby="conduct-title">
  <div class="wrap split">
    <div class="prose">
      <p class="eyebrow">Code of conduct</p>
      <h2 id="conduct-title">The short version.</h2>
      <ul>
        <li>One member per profession.</li>
        <li>Everyone gets a 30-second commercial every week.</li>
        <li>One member presents for 10 minutes most weeks; the first week belongs to a local nonprofit.</li>
        <li>Guests can visit up to three breakfasts before committing.</li>
        <li>There are no fines or penalties.</li>
      </ul>
      <a class="btn btn-secondary" href="${u('/code-of-conduct/')}">Read the full rules</a>
    </div>
    <div class="callout">
      <h3>New here?</h3>
      <p>The best way to understand the club is to come to breakfast.</p>
      <a class="btn btn-primary" href="${u('/events/#guest')}">Request a guest visit</a>
      <p class="mt-1 mb-0"><a href="${u('/contact/')}">Contact the club</a></p>
    </div>
  </div>
</section>`;
  return {
    path: 'about/index.html',
    nav: 'about',
    title: 'About and leadership',
    description: "The Executive Club of Martin County's mission, how meetings work, leadership, and the code of conduct.",
    body,
  };
}

/* ---------------- Code of conduct ---------------- */
export function conduct(ctx) {
  const { club, u } = ctx;
  const body = `
${pageHero({
  u,
  crumbs: [{ label: 'About', href: '/about/' }, { label: 'Code of conduct' }],
  eyebrow: 'Code of conduct',
  title: 'The rules, in plain English.',
  lede: 'We focus on promoting one another\'s businesses rather than adhering to a highly structured and punitive set of rules. Here is what the rules do cover.',
})}
<section class="section">
  <div class="wrap split">
    <div class="prose">
      ${club.conduct.map((s) => `<h2>${esc(s.heading)}</h2><ul>${s.items.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>`).join('')}
    </div>
    <div class="callout sticky-aside">
      <h3>About this page</h3>
      <p>This summarizes the rules published on today's site.</p>
      <p class="mb-0">${ph('Full code of conduct text — to be carried over and confirmed by the board')}</p>
    </div>
  </div>
</section>`;
  return {
    path: 'code-of-conduct/index.html',
    nav: 'about',
    title: 'Code of conduct',
    description: 'How meetings, membership, leadership, and social events work at the Executive Club of Martin County. No fines or penalties.',
    body,
  };
}

/* ---------------- Membership ---------------- */
export function membership(ctx) {
  const { club, u, open } = ctx;
  const body = `
${pageHero({
  u,
  eyebrow: 'Membership',
  title: 'Your profession. Your seat.',
  lede: 'We admit one member per industry or profession. Come to breakfast as a guest, see how it works, and if your seat is open, it could be yours.',
  extra: `<div class="actions mt-1"><a class="btn btn-gold" href="${u('/events/#guest')}">Request a guest visit</a><a class="btn btn-ghost-light" href="#open-professions">See open professions</a></div>`,
})}
<section class="section" aria-labelledby="why-title">
  <div class="wrap">
    <div class="section-head">
      <p class="eyebrow">Why join</p>
      <h2 id="why-title">Four reasons owners pull up a chair.</h2>
    </div>
    <div class="grid grid-2">
      ${club.whyJoin.map((w) => `<div class="card"><h3>${esc(w.title)}</h3><p>${esc(w.text)}</p></div>`).join('')}
    </div>
  </div>
</section>
<section class="section section-white" id="open-professions" aria-labelledby="open-title">
  <div class="wrap split">
    <div>
      <p class="eyebrow">Open professions</p>
      <h2 id="open-title">Seats still open.</h2>
      <p><strong>${esc(open.status)}.</strong> As listed on today's site. The club will confirm the current list.</p>
      <ul class="list-cols">
        ${open.professions.map((p) => `<li>${esc(p.name)}${p.flag ? `<span class="flag">${esc(p.flag)}</span>` : ''}</li>`).join('')}
      </ul>
    </div>
    <div class="sticky-aside" id="check">
      ${seatChecker('seat-check')}
    </div>
  </div>
</section>
<section class="section" id="apply" aria-labelledby="apply-title">
  <div class="wrap">
    <div class="section-head">
      <p class="eyebrow">How to join</p>
      <h2 id="apply-title">Four steps from guest to member.</h2>
      <p>${esc(club.guestVisits)}</p>
    </div>
    <ol class="steps">
      ${club.applicationSteps.map((s) => `<li><h3>${esc(s.title)}</h3><p>${esc(s.text)}</p></li>`).join('')}
    </ol>
    <div class="grid grid-2 mt-2">
      <div class="callout">
        <h3>What does membership cost?</h3>
        <p class="mb-0">Ask us about membership. We're happy to walk you through it over breakfast. <a href="${u('/contact/')}">Contact the club</a></p>
      </div>
      <div class="callout callout-gold">
        <h3>Start with breakfast</h3>
        <p>Every step starts with a guest visit. Pick a Wednesday and the club will save you a seat.</p>
        <a class="btn btn-primary" href="${u('/events/#guest')}">Request a guest visit</a>
      </div>
    </div>
  </div>
</section>`;
  return {
    path: 'membership/index.html',
    nav: 'membership',
    title: 'Membership and guest visits',
    description: 'One member per profession. See open professions, check whether your seat is open, visit as a guest, and learn the four steps to join.',
    body,
    head: seatData(ctx),
  };
}

/* ---------------- Events ---------------- */
export function events(ctx) {
  const { club, u, presenters, membersBySlug } = ctx;
  const m = club.meeting;
  const weeks = [
    ['1st Wednesday', 'Nonprofit spotlight', 'A local nonprofit shares its work.'],
    ['2nd Wednesday', 'Member presentation', 'Ten minutes from one member.'],
    ['3rd Wednesday', 'Member presentation', 'Ten minutes from one member.'],
    ['4th Wednesday', 'Member presentation', 'Ten minutes from one member.'],
    ['5th Wednesday', 'Member presentation', 'In months that have one.'],
  ];
  const rows = presenters.upcoming.slice(0, 4).map((p) => scheduleRow(p, ctx)).join('');
  const body = `
${pageHero({
  u,
  eyebrow: 'Visit a meeting',
  title: `Every ${esc(m.day)}, ${esc(m.time)}.`,
  lede: `Breakfast at ${esc(m.venue)} in ${esc(m.city)}. Guests are welcome for up to three breakfasts before deciding anything.`,
  extra: `<div class="actions mt-1"><a class="btn btn-gold" href="#guest">Request a guest visit</a><a class="btn btn-ghost-light" href="${esc(m.mapsUrl)}" rel="noopener">${icon.pin}Get directions</a></div>`,
})}
<section class="section" id="guest" aria-labelledby="guest-title">
  <div class="wrap split">
    <div class="form-card">${guestForm()}</div>
    <div class="stack">
      <div class="prose">
        <p class="eyebrow">What to expect</p>
        <h2 id="expect-title">Come have breakfast with us.</h2>
        <ul>
          <li>Every member gives a 30-second commercial, so you'll hear who's in the room and what they do.</li>
          <li>Most weeks, one member gives a 10-minute presentation. The first Wednesday of the month belongs to a local nonprofit.</li>
          <li>Guests can attend up to three breakfasts before committing, and a guest visit opens that profession's slot for consideration.</li>
        </ul>
        <p class="hand">bring business cards &amp; an appetite</p>
      </div>
      <ul class="quick-facts">
        <li><span class="k">When</span><span>Every ${esc(m.day)} at ${esc(m.time)}</span></li>
        <li><span class="k">Where</span><span>${esc(m.venue)}</span></li>
        <li><span class="k">Address</span><span>${esc(m.street)}, ${esc(m.city)}, ${esc(m.state)} ${esc(m.zip)}</span></li>
        <li><span class="k">Guests</span><span>Welcome for up to three breakfasts</span></li>
      </ul>
    </div>
  </div>
</section>
<section class="section section-white" aria-labelledby="map-title">
  <div class="wrap split split-even">
    <div>
      <p class="eyebrow">Where to find us</p>
      <h2 id="map-title">${esc(m.venue)}, ${esc(m.city)}.</h2>
      <p>${esc(m.street)}, ${esc(m.city)}, ${esc(m.state)} ${esc(m.zip)}</p>
      <div class="actions mt-1">
        <a class="btn btn-primary" href="${esc(m.mapsUrl)}" rel="noopener">${icon.pin}Get directions</a>
      </div>
    </div>
    <div class="map-card">
      <div class="map-frame" data-map="${esc(m.embedUrl)}" data-map-title="Map: ${esc(m.venue)}, ${esc(m.street)}, ${esc(m.city)}">
        <button class="btn btn-secondary" type="button" data-map-load>${icon.pin}Show the map</button>
        <p class="muted mb-0">Loads Google Maps, which may set cookies.</p>
      </div>
      <p class="map-meta mb-0 muted">Map by Google, loaded only if you ask for it. Directions work without it.</p>
    </div>
  </div>
</section>
<section class="section" aria-labelledby="rotation-title">
  <div class="wrap">
    <div class="section-head">
      <p class="eyebrow">The rotation</p>
      <h2 id="rotation-title">How a month runs.</h2>
      <p>Every member gives a 30-second commercial every week. The longer slot rotates.</p>
    </div>
    <ol class="steps" style="counter-reset:none">
      ${weeks.map((w) => `<li style="counter-increment:none"><h3>${w[0]}</h3><p><strong>${w[1]}.</strong> ${w[2]}</p></li>`).join('')}
    </ol>
  </div>
</section>
<section class="section section-white" aria-labelledby="upcoming-title">
  <div class="wrap">
    <div class="section-head">
      <p class="eyebrow">Upcoming presenters</p>
      <h2 id="upcoming-title">Who's presenting.</h2>
      <p>Names and dates are placeholders until the club confirms the schedule.</p>
    </div>
    ${scheduleTable(rows)}
    <p class="mt-1"><a class="link-arrow" href="${u('/presenters/')}">All presentations and recaps ${icon.arrow}</a></p>
  </div>
</section>
<section class="section section-sand" aria-labelledby="social-title">
  <div class="wrap">
    <div class="section-head">
      <p class="eyebrow">Beyond breakfast</p>
      <h2 id="social-title">Socials, alerts, and the December vote.</h2>
    </div>
    <div class="grid grid-3">
      <div class="card"><h3>Social events</h3><p>Mixers, holiday gatherings, and other organizations' mixers and fundraisers.</p><p class="mb-0">Next social: ${ph('Date TBD')}</p></div>
      <div class="card"><h3>Member alerts</h3><p class="mb-0">Members hear about Chamber, Downtown Business Association, and other local events.</p></div>
      <div class="card"><h3>Officer elections</h3><p class="mb-0">Nominations happen at the first December meeting and elections at the second. Officers serve January through December.</p></div>
    </div>
  </div>
</section>`;
  return {
    path: 'events/index.html',
    nav: 'events',
    title: 'Visit a meeting',
    description: 'Visit the Executive Club of Martin County as a guest: every Wednesday at 7:45 AM at Berry Fresh Café, 1429 SE Federal Hwy, Stuart. Request a guest visit, see the rotation and upcoming presenters.',
    body,
  };
}

function scheduleRow(p, ctx) {
  const { u, membersBySlug, postsBySlug } = ctx;
  const mem = p.member ? membersBySlug[p.member] : null;
  const who = mem ? `${memberLink(mem, u)}<br><span class="muted">${esc(mem.business)}</span>` : val(p.who);
  const kind = p.type === 'nonprofit' ? '<span class="tag tag-sea">Nonprofit</span>' : '<span class="tag">Member</span>';
  const recap = p.recap && postsBySlug[p.recap]
    ? `<a href="${u(`/blog/${p.recap}/`)}">Read the recap</a>${postsBySlug[p.recap].sample !== false ? ' <span class="tag tag-sample">Sample</span>' : ''}`
    : '<span class="muted">After the talk</span>';
  return `<tr><td data-label="When">${val(p.when)}</td><td data-label="Type">${kind}</td><td data-label="Presenter">${who}</td><td data-label="Topic">${val(p.topic)}</td><td data-label="Recap">${recap}</td></tr>`;
}

const scheduleTable = (rows, caption = 'Presentation schedule') =>
  `<table class="schedule"><caption class="sr-only">${caption}</caption><thead><tr><th scope="col">When</th><th scope="col">Type</th><th scope="col">Presenter</th><th scope="col">Topic</th><th scope="col">Recap</th></tr></thead><tbody>${rows}</tbody></table>`;

/* ---------------- Presenters ---------------- */
export function presentersPage(ctx) {
  const { u, presenters } = ctx;
  const upcoming = presenters.upcoming.map((p) => scheduleRow(p, ctx)).join('');
  const past = presenters.past.map((p) => scheduleRow(p, ctx)).join('');
  const body = `
${pageHero({
  u,
  crumbs: [{ label: 'Resource center', href: '/blog/' }, { label: 'Presentations' }],
  eyebrow: 'Presentations',
  title: 'Ten minutes at breakfast. A post that keeps working.',
  lede: 'Every week except the first of the month, one member presents. On this site, each presentation becomes a resource center post linked to that member\'s page.',
})}
<section class="section" aria-labelledby="up-title">
  <div class="wrap">
    <div class="section-head">
      <h2 id="up-title">Upcoming</h2>
      <p>Placeholders until the club confirms the schedule.</p>
    </div>
    ${scheduleTable(upcoming, 'Upcoming presentations')}
  </div>
</section>
<section class="section section-white" aria-labelledby="flow-title">
  <div class="wrap">
    <div class="section-head">
      <p class="eyebrow">From talk to post</p>
      <h2 id="flow-title">How a presentation becomes content.</h2>
    </div>
    <ol class="steps">
      <li><h3>Present</h3><p>Ten minutes at Wednesday breakfast: your business and the referrals you want.</p></li>
      <li><h3>Share your notes</h3><p>Send the club your slides, notes, or a quick recording.</p></li>
      <li><h3>It becomes a post</h3><p>A short, friendly recap goes up in the resource center, in your industry category.</p></li>
      <li><h3>It works for you</h3><p>The post links to your page and inquiry form, long after the plates are cleared.</p></li>
    </ol>
  </div>
</section>
<section class="section" aria-labelledby="past-title">
  <div class="wrap">
    <div class="section-head">
      <h2 id="past-title">Recaps <span class="tag tag-sample" style="vertical-align:middle">Samples</span></h2>
      <p>These sample rows show how a past presentation links to its post. They are not real past presentations.</p>
    </div>
    ${scheduleTable(past, 'Sample presentation recaps')}
  </div>
</section>
<section class="section section-sand" aria-labelledby="np-title">
  <div class="wrap split">
    <div class="prose">
      <p class="eyebrow">Nonprofit spotlights</p>
      <h2 id="np-title">The first Wednesday belongs to a local nonprofit.</h2>
      <p>The first week of each month is reserved for a local nonprofit to share its work.</p>
      <p>Next nonprofit: ${ph('Local nonprofit — TBD')}</p>
    </div>
    <div class="callout">
      <h3>Run a local nonprofit?</h3>
      <p>Tell the club about your work and ask about a first-Wednesday spot.</p>
      <a class="btn btn-primary" href="${u('/contact/')}">Contact the club</a>
    </div>
  </div>
</section>`;
  return {
    path: 'presenters/index.html',
    nav: 'resources',
    title: 'Presentations',
    description: 'Member presentation schedule, nonprofit spotlights, and how each 10-minute presentation becomes a resource center post linked to the member\'s page.',
    body,
  };
}

/* ---------------- Member directory ---------------- */
export function directory(ctx) {
  const { u, members, categories, groupOf, membersMeta } = ctx;
  const groups = categories.filter((c) => !c.blogOnly);
  const sorted = [...members].sort((a, b) => groups.findIndex((g) => g.slug === a.group) - groups.findIndex((g) => g.slug === b.group) || a.name.localeCompare(b.name));
  const radios = [{ slug: 'all', name: 'All' }, ...groups]
    .map((g) => {
      const n = g.slug === 'all' ? members.length : members.filter((m) => m.group === g.slug).length;
      return `<span class="chip"><input type="radio" name="group" id="g-${g.slug}" value="${g.slug}" data-label="${esc(g.name)}"${g.slug === 'all' ? ' checked' : ''}><label for="g-${g.slug}">${esc(g.name)} <span class="n">(${n})</span></label></span>`;
    })
    .join('');
  const cards = [
    ...sorted.map((m) => memberCard(m, groupOf(m), u)),
    ...Array.from({ length: membersMeta.availableSlots }, (_, i) => availableCard(u, '')),
  ].join('');
  const body = `
${pageHero({
  u,
  eyebrow: 'Discover our professionals',
  title: 'The Executive Network',
  lede: `${members.length} member businesses, one per profession, who meet every Wednesday and refer one another. Filter by category or search by name, business, or what you need.`,
})}
<section class="section" style="padding-top:2rem">
  <div class="wrap" data-directory>
    <div class="filters">
      <div class="field-row">
        <div>
          <label for="member-search" style="font-weight:700;display:block;margin-bottom:.4rem">Search members</label>
          <input class="search-input" id="member-search" type="search" placeholder="Try &quot;accounting&quot;, &quot;roof&quot;, or &quot;Stuart&quot;" autocomplete="off">
        </div>
        <fieldset>
          <legend>Category</legend>
          <div class="chips">${radios}</div>
        </fieldset>
      </div>
    </div>
    <p class="results-line" id="results-count" role="status" aria-live="polite">Showing ${members.length} members.</p>
    <h2 class="sr-only">Members</h2>
    <ul class="grid grid-3" style="list-style:none;padding:0;margin:0" aria-label="Members">${cards}</ul>
    <div class="empty-state mt-1" id="no-results" hidden>
      <p><strong>No members match that yet.</strong> The profession may be open.</p>
      <div class="actions" style="justify-content:center">
        <button class="btn btn-secondary btn-small" type="button" id="reset-filters">Clear filters</button>
        <a class="btn btn-primary btn-small" href="${u('/membership/#check')}">Is that seat open?</a>
      </div>
    </div>
    <p class="muted mt-2" style="font-size:.95rem">Roster from the club's public directory as of November 30, 2026, to be confirmed by the club. Contact details stay off this preview; use each member's inquiry form.</p>
  </div>
</section>`;
  return {
    path: 'members/index.html',
    nav: 'network',
    title: 'The Executive Network: member directory',
    description: 'Discover trusted local professionals in Martin County: payroll, accounting, legal, home services, real estate, insurance, health, and more. One member per profession.',
    body,
  };
}

/* ---------------- Member landing page (template) ---------------- */
export function memberPage(member, ctx) {
  const { u, groupOf, postsByAuthor, memberContent, members, presenters } = ctx;
  const g = groupOf(member);
  const content = memberContent[member.slug];
  const who = callName(member.name);
  const posts = postsByAuthor[member.slug] || [];
  const talks = presenters.upcoming.filter((p) => p.member === member.slug);
  const peers = members.filter((m) => m.group === member.group && m.slug !== member.slug).slice(0, 3);
  const site = member.website
    ? `<a class="btn btn-ghost-light" href="${esc(member.website)}" rel="noopener">${icon.external}Visit website</a>`
    : '';

  const isSample = content && content.data.sample !== false;
  const aboutBlock = content
    ? `${isSample ? `<div class="sample-note"><span><strong>Sample text.</strong> Written to show the layout, not by ${esc(member.name)}. ${esc(who)} supplies the real copy.</span></div>` : ''}${content.html}`
    : `<p>${ph(`About ${member.business}: 2–3 short paragraphs — to be supplied by ${member.name}`)}</p>`;

  const services = content?.data.services
    ? `${isSample ? `<p class="muted"><span class="tag tag-sample">Sample</span> To be confirmed by ${esc(who)}.</p>` : ''}<ul class="services">${content.data.services.map((s) => `<li>${esc(s)}</li>`).join('')}</ul>`
    : `<p>${ph('Services list — to be supplied')}</p>`;

  const tagline = content?.data.tagline ? esc(content.data.tagline) : ph('Member tagline — to be supplied');
  const promo = content?.data.promotion ? esc(content.data.promotion) : ph('Current promotion — to be supplied');

  // Bio: one short paragraph in the member's own words (front matter `bio:`).
  const bio = content?.data.bio ? `<p>${esc(content.data.bio)}</p>` : `<p>${ph(`A short bio from ${member.name}, in their own words — to be supplied`)}</p>`;
  // FAQs: front matter `faq:` list, each item "Question? | Answer". Placeholders until the member supplies them.
  const faqs = Array.isArray(content?.data.faq) && content.data.faq.length
    ? content.data.faq.map((item) => {
        const [q, ...a] = String(item).split('|');
        return { q: esc(q.trim()), a: esc(a.join('|').trim()) };
      })
    : [1, 2, 3].map((n) => ({ q: ph(`Question clients often ask, ${n} — to be supplied by ${who}`), a: ph('Answer in the member\'s words — to be supplied') }));
  const faqHtml = `<div class="faq">${faqs.map((f) => `<details><summary>${f.q}</summary><p class="mb-0">${f.a}</p></details>`).join('')}</div>`;

  const postList = [
    ...talks.map((t) => `<li>Presenting at the club: ${val(t.when)}. Topic: ${val(t.topic)}</li>`),
    ...posts.map((p) => `<li><a href="${u(`/blog/${p.slug}/`)}">${esc(p.title)}</a>${p.sample !== false ? ' <span class="tag tag-sample">Sample post</span>' : ''}</li>`),
  ];

  const body = `
<section class="member-hero on-dark">
  <div class="wrap">
    <nav class="crumbs" aria-label="Breadcrumb"><ol><li><a href="${u('/members/')}">The Executive Network</a></li><li><a href="${u(`/members/?group=${g.slug}`)}">${esc(g.name)}</a></li><li><span aria-current="page">${esc(member.name)}</span></li></ol></nav>
    <div class="member-head">
      <div>${porthole(member, g, 'porthole-lg')}<span class="photo-note">Photo or illustration to come</span></div>
      <div>
        <span class="tag">${esc(cap(member.category))}</span>
        <h1>${esc(member.name)}</h1>
        <p class="biz">${esc(member.business)}${member.title ? ` <span class="muted" style="font-weight:400">&middot; ${esc(member.title)}</span>` : ''}</p>
        <p class="mb-0 muted">Based in ${esc(member.town)}, FL &middot; Service area: ${ph('to be supplied')}</p>
        <p class="tagline-slot">${tagline}</p>
        <div class="actions mt-1">
          <a class="btn btn-gold" href="#inquiry">Send ${esc(who)} an inquiry</a>
          ${site}
          <button class="btn btn-ghost-light" type="button" data-share>${icon.share}Share this page</button>
          <span class="share-note muted" role="status"></span>
        </div>
      </div>
    </div>
  </div>
</section>
<section class="section">
  <div class="wrap split">
    <div class="member-body">
      ${content ? '' : `<div class="sample-note"><span><strong>Template page.</strong> ${esc(member.name)}'s details are still to be supplied. This page fills in from the member's data file, with no design work needed.</span></div>`}
      <div class="promo"><span>${icon.info}</span><div><span class="promo-label">Current promotion</span>${promo}</div></div>
      <h2>About ${esc(member.business)}</h2>
      ${aboutBlock}
      <h2>Meet ${esc(who)}</h2>
      <div class="bio">
        ${porthole(member, g, 'porthole-sm')}
        <div>${bio}</div>
      </div>
      <h2>Services</h2>
      ${services}
      <h2>Frequently asked questions</h2>
      ${faqHtml}
      <h2>Why members refer ${esc(who)}</h2>
      <div class="endorse"><p class="mb-0">${ph('Member endorsements — to be collected from club members. None are shown until they are real.')}</p></div>
      <h2>Presentations &amp; posts</h2>
      ${postList.length ? `<ul>${postList.join('')}</ul>` : `<p>No posts yet. When ${esc(who)} presents at the club, the recap will show up here.</p>`}
      <h2>Quick facts</h2>
      <ul class="quick-facts">
        <li><span class="k">Business</span><span>${esc(member.business)}</span></li>
        <li><span class="k">Category</span><span>${esc(cap(member.category))}</span></li>
        ${member.title ? `<li><span class="k">Title</span><span>${esc(member.title)}</span></li>` : ''}
        <li><span class="k">Based in</span><span>${esc(member.town)}, FL</span></li>
        <li><span class="k">Website</span><span>${member.website ? `<a href="${esc(member.website)}" rel="noopener">${esc(member.websiteLabel)}</a>` : esc(member.websiteLabel)}${member.websiteNote ? `<br>${member.website ? `<span class="muted" style="font-size:.9rem">${esc(member.websiteNote)}</span>` : val(member.websiteNote)}` : ''}</span></li>
        <li><span class="k">Contact</span><span>Use the inquiry form on this page.</span></li>
      </ul>
    </div>
    <aside id="inquiry" aria-label="Inquiry form">
      <div class="form-card">${inquiryForm(member)}</div>
    </aside>
  </div>
</section>
${peers.length ? `<section class="section section-sand" aria-labelledby="peers-title">
  <div class="wrap">
    <h2 id="peers-title">More ${esc(g.name.toLowerCase())} pros at the table</h2>
    <ul class="grid grid-3" style="list-style:none;padding:0;margin:0">${peers.map((p) => memberCard(p, groupOf(p), u)).join('')}</ul>
  </div>
</section>` : ''}`;

  return {
    path: `members/${member.slug}/index.html`,
    nav: 'network',
    title: `${member.name}, ${member.business}`,
    description: `${member.name} of ${member.business}: ${member.category} in ${member.town}, FL. A member of the Executive Club of Martin County. Send ${who} an inquiry.`,
    body,
  };
}

/* ---------------- Blog ---------------- */
function categoryChips(ctx, current) {
  const { u, categories, posts } = ctx;
  return `<nav aria-label="Resource center categories"><div class="chips">
    <a class="chip-link" href="${u('/blog/')}"${!current ? ' aria-current="page"' : ''}>All posts <span class="n">(${posts.length})</span></a>
    ${categories
      .map((c) => {
        const n = posts.filter((p) => p.category === c.slug).length;
        return `<a class="chip-link" href="${u(`/blog/category/${c.slug}/`)}"${current === c.slug ? ' aria-current="page"' : ''}>${esc(c.name)} <span class="n">(${n})</span></a>`;
      })
      .join('')}
  </div></nav>`;
}

export function blogIndex(ctx) {
  const { u, posts } = ctx;
  const count = (t) => posts.filter((p) => postType(p) === t).length;
  const spotlights = posts.filter((p) => postType(p) === 'spotlight');
  const kinds = [
    { t: 'article', text: 'Practical, local how-tos written by members, sorted by industry.', link: '' },
    { t: 'recap', text: 'Each 10-minute member presentation, turned into a short post that links to the member\'s page.', link: `<a class="link-arrow" href="${u('/presenters/')}">Presentation schedule ${icon.arrow}</a>` },
    { t: 'spotlight', text: 'A short feature on one member, written with that member: who they serve and what a good referral looks like.', link: '<a class="link-arrow" href="#spotlights">How spotlights work ' + icon.arrow + '</a>' },
  ];
  const body = `
${pageHero({
  u,
  eyebrow: 'Resource center',
  title: 'Local know-how from the breakfast table.',
  lede: 'Articles, presentation recaps, and member spotlights from the people in the room, sorted by industry. Entertaining, useful, and local. Never a sales pitch.',
})}
<section class="section" style="padding-top:2rem">
  <div class="wrap">
    <ul class="kinds" aria-label="What's in the resource center">
      ${kinds.map((k) => `<li><p class="kind-name">${POST_TYPES[k.t]}s <span class="n">(${count(k.t)})</span></p><p>${k.text}</p>${k.link}</li>`).join('')}
    </ul>
    ${categoryChips(ctx, null)}
    <h2 class="sr-only">Posts</h2>
    <div class="grid grid-3 mt-2">${[...posts].sort((a, b) => a.order - b.order).map((p) => postCard(p, ctx)).join('')}</div>
    ${posts.some((p) => p.sample !== false) ? '<p class="muted mt-1"><strong>Posts marked "Sample" were written to show the format.</strong> Real posts start with real presentations.</p>' : ''}
  </div>
</section>
<section class="section section-white" id="spotlights" aria-labelledby="spot-title">
  <div class="wrap split">
    <div class="prose">
      <p class="eyebrow">Member spotlights</p>
      <h2 id="spot-title">One member, in their own words.</h2>
      <p>A spotlight is a short feature written with a member: what they do, who they serve, and what a good referral looks like for them. Each one links to the member's page and inquiry form.</p>
      ${spotlights.length ? '' : `<p>${ph('First member spotlight — to be written with a member')}</p>`}
    </div>
    <div class="callout">
      <h3>Want to be featured?</h3>
      <p>Members can ask for a spotlight, or turn their next presentation into a recap.</p>
      <a class="btn btn-primary" href="${u('/contact/')}">Contact the club</a>
    </div>
  </div>
</section>`;
  return {
    path: 'blog/index.html',
    nav: 'resources',
    title: 'Resource center',
    description: 'Local business know-how from Executive Club of Martin County members: articles, presentation recaps, and member spotlights, sorted by industry.',
    body,
  };
}

export function blogCategory(cat, ctx) {
  const { u, posts, members } = ctx;
  const list = posts.filter((p) => p.category === cat.slug);
  const groupMembers = members.filter((m) => m.group === cat.slug);
  const empty = `<div class="empty-state mt-2">
    <p><strong>No posts here yet.</strong> ${groupMembers.length ? 'When these members present, their recaps land here:' : 'Recaps land here after the next presentation.'}</p>
    ${groupMembers.length ? `<p>${groupMembers.map((m) => memberLink(m, u)).join(' &middot; ')}</p>` : ''}
  </div>`;
  const body = `
${pageHero({
  u,
  crumbs: [{ label: 'Resource center', href: '/blog/' }, { label: cat.name }],
  eyebrow: 'Resource center',
  title: esc(cat.name),
  lede: esc(cat.blurb),
})}
<section class="section" style="padding-top:2rem">
  <div class="wrap">
    ${categoryChips(ctx, cat.slug)}
    <h2 class="sr-only">Posts in ${esc(cat.name)}</h2>
    ${list.length ? `<div class="grid grid-3 mt-2">${list.map((p) => postCard(p, ctx)).join('')}</div>` : empty}
    ${cat.blogOnly ? '' : `<p class="mt-2"><a class="link-arrow" href="${u(`/members/?group=${cat.slug}`)}">Find a ${esc(cat.name.toLowerCase())} pro in the Executive Network ${icon.arrow}</a></p>`}
  </div>
</section>`;
  return {
    path: `blog/category/${cat.slug}/index.html`,
    nav: 'resources',
    title: `${cat.name}: resource center`,
    description: `${cat.name}: posts from Executive Club of Martin County members. ${cat.blurb}`,
    body,
  };
}

export function postPage(post, ctx) {
  const { u, membersBySlug, categoriesBySlug, groupOf, posts } = ctx;
  const author = membersBySlug[post.author];
  const cat = categoriesBySlug[post.category];
  const who = callName(author.name);
  const more = posts.filter((p) => p.slug !== post.slug).slice(0, 2);
  const body = `
<article>
  ${pageHero({
    u,
    crumbs: [{ label: 'Resource center', href: '/blog/' }, { label: cat.name, href: `/blog/category/${cat.slug}/` }, { label: post.title }],
    eyebrow: POST_TYPES[postType(post)],
    title: esc(post.title),
    lede: esc(post.excerpt),
    extra: `<div class="post-meta mt-1">
      ${post.sample !== false ? '<span class="tag tag-sample">Sample post</span>' : ''}
      <a class="tag" href="${u(`/blog/category/${cat.slug}/`)}">${esc(cat.name)}</a>
      <span>By ${memberLink(author, u)}, ${esc(author.business)}</span>
      <span>${val(post.date)}</span>
      <span>${post.minutes} min read</span>
      ${post.recap ? `<span>Presented at the club: ${ph('Date TBD')}</span>` : ''}
    </div>`,
  })}
  <div class="section">
    <div class="wrap">
      <div class="prose post-body">
        ${post.sample !== false ? `<div class="sample-note"><span><strong>Sample post.</strong> Written to show the format and voice. Not written or reviewed by ${esc(author.name)}.</span></div>` : ''}
        ${post.html}
        <aside class="author-card" aria-label="About the author">
          ${porthole(author, groupOf(author))}
          <div>
            <p><strong>${esc(author.name)}</strong>, ${esc(author.business)}</p>
            <p class="muted">${esc(cap(author.category))} &middot; ${esc(author.town)}</p>
            <p class="mt-1"><a href="${u(`/members/${author.slug}/`)}">View ${esc(who)}'s page</a> &middot; <a href="${u(`/members/${author.slug}/#inquiry`)}">Send ${esc(who)} an inquiry</a></p>
          </div>
        </aside>
      </div>
    </div>
  </div>
</article>
<section class="section section-sand" aria-labelledby="more-title">
  <div class="wrap">
    <h2 id="more-title">More from the breakfast table</h2>
    <div class="grid grid-2">${more.map((p) => postCard(p, ctx)).join('')}</div>
  </div>
</section>`;
  return {
    path: `blog/${post.slug}/index.html`,
    nav: 'resources',
    title: post.title,
    description: post.excerpt,
    body,
  };
}

/* ---------------- How referrals work ---------------- */
export function referrals(ctx) {
  const { u } = ctx;
  // Every statement here comes from club.json / content/CURRENT-SITE.md, or describes how this site works.
  const room = [
    ['One seat per profession', 'We admit only one member per industry or profession. When the room hears "payroll" or "roofing," everyone knows exactly who to send it to.'],
    ['A 30-second commercial, every week', 'Each member gets a 30-second commercial every week, so the whole table stays current on what everyone does.'],
    ['Ten minutes to go deeper', 'Every week except the first of the month, one member gives a 10-minute presentation about their business and the referrals they want.'],
    ['Referrals, every week', 'Members market and promote one another\'s businesses and exchange quality referrals every week.'],
  ];
  const online = [
    ['Found', 'Every member page and resource center post is written for local searches like "payroll services Stuart FL," and members can share their own page.'],
    ['Chosen', 'Visitors browse the Executive Network by category, open a member\'s page, and see what that member does and their current promotion.'],
    ['Introduced', 'They send an inquiry from the member\'s page, and it goes straight to that member. In this preview, the forms don\'t send.'],
    ['Credited', `The form asks whether a club member made the referral. ${ph('How the club tracks inquiries — to be decided by leadership')}`],
  ];
  const steps = (rows) => rows.map(([h, p]) => `<li><h3>${esc(h)}</h3><p>${h === 'Credited' ? p : esc(p)}</p></li>`).join('');
  const body = `
${pageHero({
  u,
  eyebrow: 'How referrals work',
  title: 'Business finds the right seat.',
  lede: 'Members market and promote one another\'s businesses. Here\'s how referrals happen at Wednesday breakfast, and how this site keeps them coming between Wednesdays.',
})}
<section class="section" aria-labelledby="room-title">
  <div class="wrap">
    <div class="section-head">
      <p class="eyebrow">At the breakfast table</p>
      <h2 id="room-title">The room does the referring.</h2>
    </div>
    <ol class="steps">${steps(room)}</ol>
  </div>
</section>
<section class="section section-white" aria-labelledby="online-title">
  <div class="wrap">
    <div class="section-head">
      <p class="eyebrow">Between Wednesdays</p>
      <h2 id="online-title">The site keeps working.</h2>
      <p>A directory lists members. This one sends people to them.</p>
    </div>
    <ol class="steps flow">${steps(online)}</ol>
  </div>
</section>
<section class="section section-sand" aria-labelledby="rules-title">
  <div class="wrap split">
    <div class="prose">
      <p class="eyebrow">The ground rules</p>
      <h2 id="rules-title">Simple on purpose.</h2>
      <ul>
        <li>One member per profession.</li>
        <li>Guests can attend up to three breakfasts before committing. A guest visit opens that profession's slot for consideration.</li>
        <li>A Quality Review Committee (the board) handles any concerns about referral quality.</li>
        <li>There are no fines or penalties.</li>
      </ul>
      <a class="btn btn-secondary" href="${u('/code-of-conduct/')}">Read the code of conduct</a>
    </div>
    <div class="stack">
      <div class="callout">
        <h3>Need a pro?</h3>
        <p>Find the member for the job and send them an inquiry.</p>
        <a class="btn btn-primary" href="${u('/members/')}">Explore our network</a>
      </div>
      <div class="callout callout-gold">
        <h3>Want referrals?</h3>
        <p>Come to breakfast as a guest and see if your seat is open.</p>
        <a class="btn btn-primary" href="${u('/events/#guest')}">Visit a meeting</a>
      </div>
    </div>
  </div>
</section>`;
  return {
    path: 'how-referrals-work/index.html',
    nav: 'referrals',
    title: 'How referrals work',
    description: 'How referrals work at the Executive Club of Martin County: one member per profession, weekly 30-second commercials, member presentations, and member pages with inquiry forms.',
    body,
  };
}

/* ---------------- Contact ---------------- */
export function contact(ctx) {
  const { club, u } = ctx;
  const m = club.meeting;
  const body = `
${pageHero({
  u,
  eyebrow: 'Contact',
  title: 'Contact the club.',
  lede: 'Questions about membership, guest visits, or presenting as a nonprofit? Send the club a note.',
})}
<section class="section">
  <div class="wrap split">
    <div class="form-card">${contactForm()}</div>
    <div class="stack">
      <div class="card"><h3>Email</h3><p class="mb-0">${val(club.contactEmail)}</p></div>
      <div class="card"><h3>Mailing address</h3><address style="font-style:normal">${esc(club.mailing.line1)}<br>${esc(club.mailing.line2)}<br>${esc(club.mailing.line3)}</address></div>
      <div class="card"><h3>Meet us</h3><p>Every ${esc(m.day)}, ${esc(m.time)}<br>${esc(m.venue)}, ${esc(m.street)}, ${esc(m.city)}</p><a class="link-arrow" href="${esc(m.mapsUrl)}" rel="noopener">${icon.pin} Get directions</a></div>
      <div class="card"><h3>Follow the club</h3><p class="mb-0">${club.social.map((s) => `<a href="${esc(s.url)}" rel="noopener">${esc(s.label)}</a>`).join(' &middot; ')}</p></div>
      <div class="callout"><h3>Looking for a specific pro?</h3><p>Every member has a page with their own inquiry form.</p><a class="btn btn-primary" href="${u('/members/')}">Explore our network</a></div>
    </div>
  </div>
</section>`;
  return {
    path: 'contact/index.html',
    nav: '',
    title: 'Contact the club',
    description: 'Contact the Executive Club of Martin County about membership, guest visits, or nonprofit presentations. P.O. Box 2315, Stuart, FL 34995.',
    body,
  };
}

/* ---------------- What's new ---------------- */
export function whatsNew(ctx) {
  const { u, whatsNewData } = ctx;
  const confirm = [
    'The member roster is current, and each member\'s category and website link',
    'The open-professions list',
    'Officer names for the leadership section',
    'The club contact email for the contact page',
    'Each member\'s tagline, current promotion, photo, and page copy',
    'The presenter schedule, including Sergio Nativi\'s December date',
    'Whether members want a landing page and inquiry form (consent)',
    'Whether "The Executive Network" names the member directory or the whole site, and whether leadership has approved it',
    'The navy and gold colors. They follow Sergio\'s proposed direction; the club\'s marlin logo is unchanged',
  ];
  const body = `
${pageHero({
  u,
  eyebrow: 'For club leadership',
  title: "Today's site vs. this preview.",
  lede: 'Same club, same members. A site that keeps working for them between Wednesdays.',
})}
<section class="section">
  <div class="wrap">
    <ul class="ba">
      ${whatsNewData.items.map((i) => `<li><div class="today"><span class="label">Today</span>${esc(i.today)}</div><div class="new"><span class="label">In this preview</span>${esc(i.preview)}</div></li>`).join('')}
    </ul>
  </div>
</section>
<section class="section section-white">
  <div class="wrap split split-even">
    <div>
      <h2>Not in this preview yet</h2>
      <p class="muted">Possible next steps, only if leadership is interested.</p>
      <ul>${whatsNewData.later.map((l) => `<li>${esc(l)}</li>`).join('')}</ul>
    </div>
    <div>
      <h2>To confirm before anything goes live</h2>
      <ul>${confirm.map((c) => `<li>${esc(c)}</li>`).join('')}</ul>
    </div>
  </div>
</section>`;
  return {
    path: 'whats-new/index.html',
    nav: '',
    title: "What's new vs. today's site",
    description: 'A side-by-side of the current Executive Club of Martin County website and this preview, for club leadership.',
    body,
  };
}

/* ---------------- 404 ---------------- */
export function notFound(ctx) {
  const { u } = ctx;
  const body = `
${pageHero({
  u,
  eyebrow: 'Page not found',
  title: 'This one swam off.',
  lede: 'The page you were looking for isn\'t here. Try the Executive Network or head back to the home page.',
  extra: `<div class="actions mt-1"><a class="btn btn-gold" href="${u('/members/')}">Explore our network</a><a class="btn btn-ghost-light" href="${u('/')}">Home</a></div>`,
})}`;
  // Cloudflare Pages serves 404.html from the site root for any missing path,
  // so its links are root-absolute instead of relative.
  return { path: '404.html', nav: '', title: 'Page not found', description: 'Page not found.', body, absolute: true };
}
