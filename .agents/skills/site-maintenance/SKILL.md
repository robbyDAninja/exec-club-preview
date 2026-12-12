---
name: site-maintenance
description: Make routine edits to the Executive Club of Martin County website (add or update a member, a member page, a resource center post, the presenter schedule, meeting facts, open professions, or events), check the build, and open a pull request for an admin to approve. Use for any change a club volunteer asks for.
---

**Version:** 1.1
**Last updated:** 2026-12-12

# Site maintenance

The rules in `AGENTS.md` apply to every step. This file says where each kind of change goes. Change the data file, run the build and open a pull request. The templates do the rest.

## 1. Understand the request

Restate the change in one sentence. If a fact is missing (a website link, a date, a tagline), ask the volunteer once. If they don't have it, use a placeholder like `[Website link — to confirm]` rather than guessing.

Ask a club admin instead of doing it yourself when the request is: a new page or section, a design or color change, removing `noindex`, anything about money, removing a member, or anything that names a person who isn't a member.

## 2. Make the change

### Add a member

In `src/data/members.json`, copy an existing member object and edit it:

| Field | What it is |
|---|---|
| `slug` | lowercase-with-dashes; becomes `/members/<slug>/` |
| `name`, `business`, `town` | as the member gives them |
| `category` | their profession in sentence case, e.g. `payroll services` |
| `group` | a non-blog `slug` from `src/data/categories.json` |
| `title` | job title, or `null` |
| `website`, `websiteLabel` | full URL and a short label, or `null` and a placeholder label |
| `websiteNote` | optional note shown under the link |
| `keywords` | optional search words, never shown, e.g. `["cpa", "taxes"]` |

The member automatically gets a directory card, a landing page with an inquiry form, a home-page seat and spotlight, and an entry in the "Is my seat open?" checker. If their profession is on `src/data/open-professions.json`, remove it from that list.

### Fill in or update a member's page

Create or edit `src/content/members/<slug>.md`:

```markdown
---
sample: false
tagline: The member's one-line tagline, in their words
promotion: The member's current offer, in their words
bio: One short paragraph about the person, in their words
services:
- First service
- Second service
faq:
- A question clients often ask? | The member's answer
---
Two or three short paragraphs about the business, in the member's words.
```

Leave a field empty to keep its placeholder. Set `sample: false` only when the copy came from the member. Each FAQ line needs a `|` between the question and the answer.

### Add a resource center post

Create `src/content/posts/<slug>.md`:

```markdown
---
title: Post title in sentence case
slug: post-title-in-sentence-case
category: home-services
author: member-slug
date: 2027-01-13
order: 4
sample: false
recap: true
excerpt: One or two sentences for cards and search results.
---
Body in markdown: ## headings, paragraphs, - lists, 1. lists, **bold**, *italic*, [links](/members/), > quotes.
```

- `recap: true` makes it a presentation recap. `type: spotlight` makes it a member spotlight. Leave both out for an article.
- `category` is a slug from `categories.json`; `author` is a member slug. Lower `order` numbers list first.
- Links starting with `/` are site links and are made relative automatically.
- A recap tells what the member presented, in a friendly, local, non-salesy voice. Use only what the member said or supplied.

### Presenter schedule

Edit `src/data/presenters.json`. Each row has `when`, `type` (`member` or `nonprofit`), `member` (a member slug or `null`), `who` (used when `member` is `null`), `topic` and `recap` (a post slug or `null`). Set `recap` once the recap post exists.

### Meeting facts, leadership, open professions

- Meeting day, time, venue, mailing address, mission, leadership names and the code of conduct are in `src/data/club.json`.
- Open professions are in `src/data/open-professions.json`.

### Events

Edit `src/data/events.json`. The Events page (`/calendar/`) lists the objects in `events`, top to bottom. Copy an object to add a gathering.

| Field | What it is |
|---|---|
| `title` | The event name, as the club gives it. Two names for one gathering go in this one field. |
| `time` | The time range, as the club gives it, such as `7:45 to 8:45 AM`. |
| `weekly` | A day name, such as `Wednesday`, for a standing weekly event. The page shows "Every Wednesday" and an "Every week" label. |
| `date` | `YYYY-MM-DD` for a one-day event. The page writes the weekday and the full date. Use this or `weekly`, not both. |
| `place` | Optional place name, such as `Culture Shift`. Leave it out if you don't have it. |

Do not guess a date, and do not add a price, a speaker, a street address, or any other detail the club has not supplied. Leave an event out until you have its day. The page does not have a form.

## 3. Check

Run `node src/build.mjs`. It stops with a clear message if a page loses `noindex` or the Preview marker, a link or `#anchor` breaks, an image is loaded from another site, or a dollar amount, email address or phone number appears in page text. It also catches a post or schedule row that points to a member or post that doesn't exist, and an event that is missing its day or time.

If you can, open `site/index.html` and the changed page to look at the result.

## 4. Hand it to an admin

Commit, push the branch and open a pull request. In the description, write one or two sentences on what changed and for whom, and list any placeholders you used. Cloudflare Pages adds a preview link to the pull request. Give that link to the volunteer and tell them a club admin approves it before it goes live.

---

| Version | Date | Type | Change |
|---|---|---|---|
| 1.0 | 2026-12-01 | Major | Created: routine-edit recipes, the build check and the pull-request handoff. |
| 1.1 | 2026-12-12 | Minor | Added the events recipe: edit `src/data/events.json`, then build. |
