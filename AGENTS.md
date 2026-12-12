# Executive Club of Martin County website: instructions for AI assistants

**Version:** 1.1
**Last updated:** 2026-12-12

This repository is the club's website. This file is the one set of instructions for every AI tool that edits it: Codex reads it directly, and Claude Code reads it through `CLAUDE.md`. Don't copy these rules anywhere else; point to this file.

## Before any edit

1. Open `.agents/skills/site-maintenance/SKILL.md` and follow it. Open it by that path even if your tool didn't list it as a skill.
2. Work on a new branch. Never commit to `main`.

## How the site works

- Every fact lives in a data file: `src/data/*.json` for club facts, members, categories, open professions, presenters and events, and `src/content/` for member page copy and resource center posts (markdown).
- `node src/build.mjs` turns those files into the finished site in `site/`. It needs Node 18 or newer and nothing else.
- The look lives in `src/templates/` (page layouts) and `src/assets/css/site.css` (styles). Most requests are data changes; don't touch templates or styles unless asked.
- There is no server, database or login. Forms are mocked until the club connects real email delivery.

## Rules

1. **Facts come from the club or the member.** Never invent quotes, testimonials, results, dates, awards, rankings or bios. If something is missing, use a placeholder in square brackets, for example `[Member tagline — to be supplied]`.
2. **No prices or dollar amounts anywhere.** Questions about cost get "Ask us about membership."
3. **Public business facts only.** No personal phone numbers, emails or home addresses on pages. People reach members through the inquiry forms.
4. **No secrets in the repository.** No passwords, API keys or tokens, not even in comments. The form-delivery key lives in Cloudflare's settings.
5. **Sample text stays labeled** (`sample: true`) until the member supplies or approves the real copy.
6. **Keep the club's marlin logo as it is.** Don't redraw, recolor or crop into the mark.
7. **Leave `noindex` on.** Removing it is the launch decision, made by the club's leadership, not a routine edit.
8. **Don't publish.** A change goes live only when a club admin approves the pull request and merges it.

## Finish every change

1. Run `node src/build.mjs`. It must end with "Checks passed". Fix what it reports; never weaken a check to get a pass.
2. Commit with a plain-English message, push the branch and open a pull request that says what changed and why in a sentence or two.
3. Tell the volunteer the change is ready for review, give them the Cloudflare preview link from the pull request, and say that a club admin approves it before it goes live.

---

| Version | Date | Type | Change |
|---|---|---|---|
| 1.0 | 2026-12-01 | Major | Created for the AI-maintained setup: one instruction file for Codex and Claude Code, pointing to the site-maintenance skill. |
| 1.1 | 2026-12-12 | Minor | Noted that events live in the data files, with the other club facts. |
