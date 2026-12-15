#!/usr/bin/env node
// Builds the static preview into ../site from the data in ./data and ./content.
// Zero dependencies: run `node src/build.mjs` from the build folder (Node 18+).
// After building it checks the output: every page has noindex and the Preview marker,
// every internal link and #anchor resolves, images are stored locally, and no dollar amounts,
// emails, or phone numbers slipped in.

import { readFileSync, writeFileSync, mkdirSync, rmSync, readdirSync, existsSync, copyFileSync, statSync } from 'node:fs';
import { dirname, join, resolve, relative, posix } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseFrontMatter, renderMarkdown, wordCount } from './lib/markdown.mjs';
import { describeEvent, formatIsoDate } from './lib/events.mjs';
import { layout } from './templates/layout.mjs';
import * as P from './templates/pages.mjs';

const SRC = dirname(fileURLToPath(import.meta.url));
const OUT = resolve(SRC, '..', 'site');
const readJSON = (p) => JSON.parse(readFileSync(join(SRC, p), 'utf8'));

/* ---------- Load data ---------- */
const club = readJSON('data/club.json');
const categories = readJSON('data/categories.json');
const membersFile = readJSON('data/members.json');
const members = membersFile.members;
const open = readJSON('data/open-professions.json');
const presenters = readJSON('data/presenters.json');
const whatsNewData = readJSON('data/whats-new.json');
const eventsFile = readJSON('data/events.json');
const events = eventsFile.events;
const panelsFile = readJSON('data/panels.json');
const panels = panelsFile.panels;

const categoriesBySlug = Object.fromEntries(categories.map((c) => [c.slug, c]));
const membersBySlug = Object.fromEntries(members.map((m) => [m.slug, m]));
const groupOf = (m) => categoriesBySlug[m.group];

const memberContent = {};
for (const file of readdirSync(join(SRC, 'content/members')).filter((f) => f.endsWith('.md'))) {
  const slug = file.replace(/\.md$/, '');
  const { data, body } = parseFrontMatter(readFileSync(join(SRC, 'content/members', file), 'utf8'));
  memberContent[slug] = { data, md: body };
}

const posts = readdirSync(join(SRC, 'content/posts'))
  .filter((f) => f.endsWith('.md'))
  .map((file) => {
    const { data, body } = parseFrontMatter(readFileSync(join(SRC, 'content/posts', file), 'utf8'));
    return { ...data, slug: data.slug || file.replace(/\.md$/, ''), md: body, minutes: Math.max(1, Math.round(wordCount(body) / 220)) };
  })
  .sort((a, b) => (a.order ?? 99) - (b.order ?? 99));
const postsBySlug = Object.fromEntries(posts.map((p) => [p.slug, p]));
const postsByAuthor = {};
for (const p of posts) (postsByAuthor[p.author] ||= []).push(p);

/* ---------- Validate data (fail loudly, with a useful message) ---------- */
const problems = [];
const slugOk = (s) => /^[a-z0-9]+(-[a-z0-9]+)*$/.test(s);
const seen = new Set();
for (const m of members) {
  for (const f of ['slug', 'name', 'business', 'category', 'group', 'town']) if (!m[f]) problems.push(`members.json: ${m.name || m.slug} is missing "${f}"`);
  if (!slugOk(m.slug)) problems.push(`members.json: slug "${m.slug}" should be lowercase-with-dashes`);
  if (seen.has(m.slug)) problems.push(`members.json: duplicate slug "${m.slug}"`);
  seen.add(m.slug);
  if (!categoriesBySlug[m.group] || categoriesBySlug[m.group].blogOnly) problems.push(`members.json: ${m.name} has unknown group "${m.group}"`);
}
for (const slug of Object.keys(memberContent)) if (!membersBySlug[slug]) problems.push(`content/members/${slug}.md has no matching member in members.json`);
for (const p of posts) {
  for (const f of ['title', 'category', 'author', 'excerpt']) if (!p[f]) problems.push(`post ${p.slug}: missing "${f}"`);
  if (!categoriesBySlug[p.category]) problems.push(`post ${p.slug}: unknown category "${p.category}"`);
  if (!membersBySlug[p.author]) problems.push(`post ${p.slug}: author "${p.author}" is not in members.json`);
  if (p.type && p.type !== 'spotlight') problems.push(`post ${p.slug}: "type" can only be "spotlight" (recaps use "recap: true"; leave it out for an article)`);
}
for (const [slug, c] of Object.entries(memberContent)) {
  if (c.data.faq && !Array.isArray(c.data.faq)) problems.push(`content/members/${slug}.md: "faq" must be a list of "Question? | Answer" lines`);
  for (const item of c.data.faq || []) if (!String(item).includes('|')) problems.push(`content/members/${slug}.md: FAQ "${item}" needs a "|" between the question and the answer`);
}
for (const row of [...presenters.upcoming, ...presenters.past]) {
  if (row.member && !membersBySlug[row.member]) problems.push(`presenters.json: unknown member "${row.member}"`);
  if (row.recap && !postsBySlug[row.recap]) problems.push(`presenters.json: unknown recap post "${row.recap}"`);
}
if (!Array.isArray(events)) {
  problems.push('events.json: "events" must be a list');
} else {
  events.forEach((event, i) => {
    if (!describeEvent(event)) {
      const name = event && event.title ? `"${event.title}"` : `item ${i + 1}`;
      problems.push(`events.json: ${name} needs a title, a time, and either "weekly" (a day name, such as "Wednesday") or "date" (YYYY-MM-DD), but not both. "place", if you set it, is a place name.`);
    }
  });
}
if (!Array.isArray(panels)) {
  problems.push('panels.json: "panels" must be a list');
} else {
  const panelSlugs = new Set();
  panels.forEach((panel, i) => {
    const name = panel && panel.slug ? `"${panel.slug}"` : `item ${i + 1}`;
    if (!panel || !slugOk(panel.slug)) problems.push(`panels.json: ${name} needs a lowercase-with-dashes slug`);
    else if (panelSlugs.has(panel.slug)) problems.push(`panels.json: duplicate slug "${panel.slug}"`);
    else panelSlugs.add(panel.slug);
    const post = panel && postsBySlug[panel.post];
    if (!post) problems.push(`panels.json: ${name} points at an unknown post "${panel && panel.post}"`);
    else if (!formatIsoDate(post.date)) problems.push(`panels.json: ${name} uses post "${post.slug}", which needs a real date (YYYY-MM-DD)`);
    else if (!/<video[\s>][\s\S]*<\/video>/.test(post.md)) problems.push(`panels.json: ${name} uses post "${post.slug}", which has no video`);
  });
}
if (problems.length) {
  console.error('Data problems:\n  ' + problems.join('\n  '));
  process.exit(1);
}

/* ---------- Render ---------- */
const relRoot = (path) => {
  const depth = path.split('/').length - 1;
  return depth ? '../'.repeat(depth) : './';
};
const makeU = (path, absolute = false) => (target) => {
  if (/^([a-z]+:|#)/i.test(target)) return target;
  return absolute ? target : relRoot(path) + target.replace(/^\//, '');
};

const base = { club, categories, categoriesBySlug, members, membersBySlug, membersMeta: membersFile, groupOf, open, presenters, posts, postsBySlug, postsByAuthor, memberContent, whatsNewData, events, panels, year: new Date().getFullYear() };

// Each entry: the output path (needed first, so links can be made relative) and how to render it.
const jobs = [
  ['index.html', (c) => P.home(c)],
  ['about/index.html', (c) => P.about(c)],
  ['code-of-conduct/index.html', (c) => P.conduct(c)],
  ['membership/index.html', (c) => P.membership(c)],
  ['events/index.html', (c) => P.events(c)],
  ['calendar/index.html', (c) => P.calendarPage(c)],
  ...(Array.isArray(panels) ? panels : []).map((panel) => [`panels/${panel.slug}/index.html`, (c) => P.panelPage(panel, c)]),
  ['how-referrals-work/index.html', (c) => P.referrals(c)],
  ['presenters/index.html', (c) => P.presentersPage(c)],
  ['members/index.html', (c) => P.directory(c)],
  ...members.map((m) => [`members/${m.slug}/index.html`, (c) => P.memberPage(m, c)]),
  ['blog/index.html', (c) => P.blogIndex(c)],
  ...categories.map((cat) => [`blog/category/${cat.slug}/index.html`, (c) => P.blogCategory(cat, c)]),
  ...posts.map((p) => [`blog/${p.slug}/index.html`, (c) => P.postPage(p, c)]),
  ['contact/index.html', (c) => P.contact(c)],
  ['whats-new/index.html', (c) => P.whatsNew(c)],
  ['404.html', (c) => P.notFound(c), true],
];

rmSync(OUT, { recursive: true, force: true });
const written = [];
for (const [path, render, absolute] of jobs) {
  const u = makeU(path, absolute);
  const link = (href) => (href.startsWith('/') ? u(href) : href);
  // Markdown is rendered per page so its site links come out relative to that page.
  for (const p of posts) p.html = renderMarkdown(p.md, link);
  for (const c of Object.values(memberContent)) c.html = renderMarkdown(c.md, link);
  const page = render({ ...base, u });
  if (page.path !== path) throw new Error(`Page path mismatch: ${page.path} vs ${path}`);
  const html = layout(page, { club, u, year: base.year });
  const file = join(OUT, path);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, html);
  written.push(path);
}

/* ---------- Static extras ---------- */
const copyDir = (from, to) => {
  mkdirSync(to, { recursive: true });
  for (const name of readdirSync(from)) {
    if (name.startsWith('.')) continue;
    const a = join(from, name), b = join(to, name);
    statSync(a).isDirectory() ? copyDir(a, b) : copyFileSync(a, b);
  }
};
copyDir(join(SRC, 'assets'), join(OUT, 'assets'));
copyFileSync(join(SRC, 'static/favicon.svg'), join(OUT, 'favicon.svg'));
copyFileSync(join(SRC, 'static/_headers'), join(OUT, '_headers'));
copyFileSync(join(SRC, 'static/_redirects'), join(OUT, '_redirects'));
copyFileSync(join(SRC, 'static/_routes.json'), join(OUT, '_routes.json'));

/* ---------- Checks ---------- */
const errors = [];
const text = (html) => html.replace(/<script[\s\S]*?<\/script>/g, ' ').replace(/<style[\s\S]*?<\/style>/g, ' ').replace(/<[^>]+>/g, ' ');
const idsOf = {};
const pageHtml = {};
for (const path of written) {
  const html = readFileSync(join(OUT, path), 'utf8');
  pageHtml[path] = html;
  idsOf[path] = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
  if (!html.includes('<meta name="robots" content="noindex">')) errors.push(`${path}: missing noindex`);
  if (!html.includes('class="badge-preview">Preview<')) errors.push(`${path}: missing Preview marker`);
  const t = text(html);
  if (/\$\s?\d|\b\d+\s?(dollars|usd)\b/i.test(t) || /\$/.test(t)) errors.push(`${path}: looks like a dollar amount`);
  if (/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i.test(t)) errors.push(`${path}: contains an email address`);
  if (/\(?\b\d{3}\)?[\s.-]\d{3}[\s.-]\d{4}\b/.test(t)) errors.push(`${path}: contains a phone number`);
  if (/<img[^>]+src="(https?:)?\/\//i.test(html)) errors.push(`${path}: an image is loaded from another site; store it in src/assets/img instead`);
  if (html.includes('Exec-Club-Year-End-Panel-Notes-2026-12-09.pdf')) errors.push(`${path}: links to the year-end panel notes PDF`);
}
for (const path of written) {
  if (path === '404.html') continue; // root-absolute links, checked by the server
  for (const [, attr, raw] of pageHtml[path].matchAll(/\s(href|src)="([^"]+)"/g)) {
    if (/^([a-z]+:|\/\/)/i.test(raw)) continue;
    const [beforeHash, hash] = raw.split('#');
    const target = beforeHash.split('?')[0];
    let resolved = target === '' ? path : posix.normalize(posix.join(posix.dirname(path), target));
    if (target === '' || target.endsWith('/') || target === '.' || target === './') resolved = target === '' ? path : posix.join(resolved, 'index.html');
    if (!existsSync(join(OUT, resolved))) { errors.push(`${path}: broken ${attr} "${raw}"`); continue; }
    if (hash && resolved.endsWith('.html') && idsOf[resolved] && !idsOf[resolved].has(hash)) errors.push(`${path}: missing anchor "${raw}"`);
  }
}

try {
  const routes = JSON.parse(readFileSync(join(OUT, '_routes.json'), 'utf8'));
  const include = Array.isArray(routes.include) ? routes.include : [];
  const exclude = Array.isArray(routes.exclude) ? routes.exclude : [];
  if (routes.version !== 1 || include.length !== 1 || include[0] !== '/live-edit/*' || exclude.length !== 0) {
    errors.push('_routes.json must invoke Pages Functions only on /live-edit/* so the rest of the site stays static');
  }
} catch {
  errors.push('_routes.json is missing or is not valid JSON');
}

console.log(`Built ${written.length} pages into ${relative(process.cwd(), OUT) || OUT}`);
console.log(`  ${members.length} members (${Object.keys(memberContent).length} with page copy), ${posts.length} posts, ${categories.length} resource center categories, ${Array.isArray(events) ? events.length : 0} events, ${Array.isArray(panels) ? panels.length : 0} panels`);
if (errors.length) {
  console.error(`\n${errors.length} check(s) failed:\n  ` + errors.join('\n  '));
  process.exit(1);
}
console.log('  Checks passed: noindex + Preview marker on every page, links and anchors resolve, images are local, no dollar amounts, emails, or phone numbers.');
