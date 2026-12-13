// Reusable pieces. Each takes plain data plus the page's URL helper `u`.
import { esc, ph, initials, callName } from '../lib/html.mjs';
import { icon } from './icons.mjs';

// Shows the member's photo when members.json has a "photo" (a path under src/assets, e.g. img/members/<slug>.jpg); otherwise their initials.
export const porthole = (member, group, size = '', u = null) =>
  member.photo && u
    ? `<span class="porthole has-photo ${size} c-${group?.color || 'navy'}"><img src="${u('/assets/' + member.photo)}" width="400" height="400" alt="${esc(member.name)}" loading="lazy" decoding="async"></span>`
    : `<span class="porthole ${size} c-${group?.color || 'navy'}" aria-hidden="true">${esc(initials(member.name))}</span>`;

export function pageHero({ eyebrow, title, lede, crumbs = [], u, extra = '' }) {
  const crumbHtml = crumbs.length
    ? `<nav class="crumbs" aria-label="Breadcrumb"><ol>${crumbs
        .map((c, i) =>
          i === crumbs.length - 1 ? `<li><span aria-current="page">${esc(c.label)}</span></li>` : `<li><a href="${u(c.href)}">${esc(c.label)}</a></li>`
        )
        .join('')}</ol></nav>`
    : '';
  return `<section class="page-hero on-dark">
  <div class="wrap">
    ${crumbHtml}
    ${eyebrow ? `<p class="eyebrow">${esc(eyebrow)}</p>` : ''}
    <h1>${title}</h1>
    ${lede ? `<p class="lede">${lede}</p>` : ''}
    ${extra}
  </div>
</section>`;
}

export function memberCard(member, group, u) {
  const facts = [member.category, member.town].filter(Boolean).map((f) => `<li>${esc(f)}</li>`).join('');
  const search = [member.name, member.business, member.category, member.town, group.name, ...(member.keywords || [])].join(' ');
  const site = member.website
    ? `<a class="btn btn-secondary btn-small" href="${esc(member.website)}" rel="noopener">Visit website<span class="sr-only"> of ${esc(member.business)}</span></a>`
    : `<span class="muted" style="align-self:center;font-size:.92rem">${ph('Website link — to confirm')}</span>`;
  return `<li class="card member-card" data-member-card data-group="${esc(group.slug)}" data-search="${esc(search)}">
  <div class="member-top">
    ${porthole(member, group, '', u)}
    <div>
      <h3><a href="${u(`/members/${member.slug}/`)}" style="text-decoration:none;color:inherit">${esc(member.name)}</a></h3>
      <p class="member-biz">${esc(member.business)}</p>
    </div>
  </div>
  <ul class="member-facts">${facts}${member.title ? `<li>${esc(member.title)}</li>` : ''}</ul>
  <div class="member-actions">
    <a class="btn btn-primary btn-small" href="${u(`/members/${member.slug}/`)}">View page<span class="sr-only"> for ${esc(member.name)}</span></a>
    ${site}
  </div>
</li>`;
}

export function availableCard(u, n) {
  return `<li class="card member-card is-available" data-member-card data-group="available" data-search="available open seat">
  <div class="member-top">
    <span class="porthole c-coral" aria-hidden="true">?</span>
    <div>
      <h3>Available</h3>
      <p class="member-biz">This seat is open${n ? ` (${n})` : ''}</p>
    </div>
  </div>
  <p class="mb-0 muted">${ph('Profession for this open seat — to confirm')}</p>
  <div class="member-actions">
    <a class="btn btn-sun btn-small" href="${u('/membership/#open-professions')}">See open professions</a>
  </div>
</li>`;
}

/** Resource center content types. A post sets `type: spotlight`; `recap: true` makes it a presentation recap. */
export const POST_TYPES = {
  article: 'Article',
  recap: 'Presentation recap',
  spotlight: 'Member spotlight',
};
export const postType = (post) => (post.type === 'spotlight' ? 'spotlight' : post.recap ? 'recap' : 'article');

export function postCard(post, ctx) {
  const { u, membersBySlug, categoriesBySlug } = ctx;
  const author = membersBySlug[post.author];
  const cat = categoriesBySlug[post.category];
  return `<article class="card post-card">
  <p class="post-type">${POST_TYPES[postType(post)]}</p>
  <div class="post-tags">${post.sample !== false ? '<span class="tag tag-sample">Sample post</span>' : ''}<a class="tag" href="${u(`/blog/category/${cat.slug}/`)}">${esc(cat.name)}</a></div>
  <h3><a href="${u(`/blog/${post.slug}/`)}">${esc(post.title)}</a></h3>
  <p>${esc(post.excerpt)}</p>
  <p class="post-byline">${porthole(author, ctx.groupOf(author), 'porthole-sm', u)}<span><strong>${esc(author.name)}</strong><br>${esc(author.business)}</span></p>
</article>`;
}

const previewNote = `<p class="form-preview-note">${icon.info}<span><strong>This is a preview.</strong> This form doesn't send anything yet.</span></p>`;

const status = (detail) =>
  `<div class="form-status" role="status" tabindex="-1">This is a preview. Nothing was sent.<span>${detail}</span></div>`;

/** Inquiry form on a member's landing page: "sends a lead to [Name]". */
export function inquiryForm(member) {
  const who = callName(member.name);
  const id = `inq-${member.slug}`;
  return `<form class="form" data-preview-form action="#" method="post" aria-labelledby="${id}-title">
  <h2 id="${id}-title">Send ${esc(who)} an inquiry</h2>
  <p class="mb-0">Your message goes straight to ${esc(member.name)} at ${esc(member.business)}.</p>
  ${previewNote}
  <div><label for="${id}-name">Your name</label><input id="${id}-name" name="name" autocomplete="name" required></div>
  <div><label for="${id}-email">Email</label><input id="${id}-email" name="email" type="email" autocomplete="email" required></div>
  <div><label for="${id}-phone">Phone <span class="hint">(optional)</span></label><input id="${id}-phone" name="phone" type="tel" autocomplete="tel"></div>
  <div><label for="${id}-msg">How can ${esc(who)} help?</label><textarea id="${id}-msg" name="message" required></textarea></div>
  <div><label for="${id}-ref">Referred by a club member? <span class="hint">(optional)</span></label><input id="${id}-ref" name="referred_by"></div>
  <button class="btn btn-primary" type="submit">Send to ${esc(who)}</button>
  ${status(`On the live site, this would go straight to ${esc(member.name)} and be counted as a club referral.`)}
</form>`;
}

/**
 * Guest visit request. The preferred-date list is filled in by site.js with the next six Wednesdays;
 * without JavaScript it still offers "first available" and "flexible".
 */
export function guestForm() {
  return `<form class="form" data-preview-form action="#" method="post" aria-labelledby="guest-title">
  <h2 id="guest-title">Request a guest visit</h2>
  <p class="mb-0">Tell us a little about you and pick a Wednesday. The club confirms your seat at breakfast.</p>
  ${previewNote}
  <div class="two-col">
    <div><label for="g-name">Your name</label><input id="g-name" name="name" autocomplete="name" required></div>
    <div><label for="g-email">Email</label><input id="g-email" name="email" type="email" autocomplete="email" required></div>
  </div>
  <div class="two-col">
    <div><label for="g-biz">Business</label><input id="g-biz" name="business" autocomplete="organization" required></div>
    <div><label for="g-prof">Profession</label><input id="g-prof" name="profession" required></div>
  </div>
  <div><label for="g-when">Preferred Wednesday</label>
    <select id="g-when" name="preferred_wednesday" data-wednesdays>
      <option value="first-available">The first available Wednesday</option>
      <option value="flexible">I'm flexible</option>
    </select>
  </div>
  <div><label for="g-ref">Who invited you? <span class="hint">(optional)</span></label><input id="g-ref" name="invited_by" placeholder="A member's name, if someone invited you"></div>
  <div><label for="g-msg">Anything we should know? <span class="hint">(optional)</span></label><textarea id="g-msg" name="message"></textarea></div>
  <button class="btn btn-primary" type="submit">Request my guest visit</button>
  ${status('On the live site, the club would reply to confirm your Wednesday.')}
</form>`;
}

export function contactForm() {
  return `<form class="form" data-preview-form action="#" method="post" aria-labelledby="contact-title">
  <h2 id="contact-title">Contact the club</h2>
  ${previewNote}
  <div class="two-col">
    <div><label for="c-name">Your name</label><input id="c-name" name="name" autocomplete="name" required></div>
    <div><label for="c-email">Email</label><input id="c-email" name="email" type="email" autocomplete="email" required></div>
  </div>
  <div><label for="c-topic">What's this about?</label>
    <select id="c-topic" name="topic">
      <option>Membership and guest visits</option>
      <option>Presenting as a nonprofit</option>
      <option>Finding a member for a referral</option>
      <option>Something else</option>
    </select>
  </div>
  <div><label for="c-msg">Message</label><textarea id="c-msg" name="message" required></textarea></div>
  <button class="btn btn-primary" type="submit">Send message</button>
  ${status('On the live site, this would go to the club, not to any one member.')}
</form>`;
}

export function seatChecker(id = 'seat-check') {
  return `<div class="checker" data-checker>
  <h3 id="${id}-title">Is my seat open?</h3>
  <p class="muted">One member per profession. Type yours to check.</p>
  <form role="search" aria-labelledby="${id}-title">
    <label class="sr-only" for="${id}">Your profession</label>
    <div style="display:flex;gap:.5rem;flex-wrap:wrap">
      <input class="search-input" id="${id}" type="search" placeholder="e.g. florist, dentist, payroll" autocomplete="off" style="flex:1 1 14rem">
      <button class="btn btn-primary" type="submit">Check</button>
    </div>
  </form>
  <div class="checker-result" aria-live="polite"></div>
</div>`;
}

/** JSON the seat checker reads. Built from members.json and open-professions.json. */
export function seatData(ctx) {
  const { members, open, u } = ctx;
  const data = {
    taken: members.map((m) => ({
      name: m.name,
      call: callName(m.name),
      business: m.business,
      category: m.category.charAt(0).toUpperCase() + m.category.slice(1),
      terms: [m.category, ...(m.keywords || [])].join(' '),
      page: u(`/members/${m.slug}/`),
      href: u(`/members/${m.slug}/`) + '#inquiry',
    })),
    open: open.professions.map((p) => ({ name: p.name })),
    guestHref: u('/events/#guest'),
    contactHref: u('/contact/'),
  };
  return `<script type="application/json" id="seat-data">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`;
}

