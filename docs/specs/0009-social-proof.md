# 0009 — Recognition, Recommendations and Articles

**Status:** shipped
**Date:** 2026-12-22

## Context

Everything on the site today is the owner describing his own work. His LinkedIn profile holds proof that comes from others, or that shows how he thinks, and none of it has a place here: three Google Play recognitions, 11 written recommendations and five long-form articles.

The awards do appear, but only as a small badge on each project card, and one of the three sits inside the collapsed "Other Projects". Meanwhile the same gold award badge is used on Financo, Capy and Harvest to link to the owner's own articles. Three real awards and three articles look identical, which weakens the awards.

LinkedIn posts and its Featured section were considered too. Posts age quickly, and Featured repeats the awards, the articles and the résumé, so neither gets a section.

The main risk is length: the page already has six sections, so the new ones must stay compact.

## Requirements

- A **Recognition** section right after Projects shows the three Google Play recognitions (Indie Games Accelerator 2024, Indie Games Fund 2023, Best of 2021), newest first, each naming its project and linking to Google's own page.
- The five platform verifications (Toptal, Arc, Remotely, Andela, BairesDev) sit under the awards and no longer appear in About.
- Award copy matches what Google published and credits the studio: the 2023 fund selected 10 studios in **Latin America**, not worldwide.
- A **Recommendations** section right after Resume shows four short quotes, each with the person's name, role and working relationship, plus one link to the full list on LinkedIn.
- Every quote is an exact, continuous excerpt of the published recommendation: nothing reworded, joined or translated.
- An **Articles** section right before Contact lists the five articles with a cover, title, one-line summary, month and reading time, each opening on LinkedIn. The cover leads and the text supports it (added by the owner on 2026-12-30).
- The gold award badge appears only on the three awarded projects. Projects with an article show a plain article link instead, and Rabit shows both.
- Each award and each article URL is written once in `src/content/`.
- The top nav keeps its five links and stays on one line at 768px.
- All new content is visible without JavaScript and with reduced motion, in both themes, at 390, 768 and 1440.
- Lighthouse thresholds and the script and font budgets still hold.
- The site is not published with the quotes until the owner confirms the four people are fine with it.

## Design

Page order: Hero, About, Projects, **Recognition**, Resume, **Recommendations**, Skills, **Articles**, Contact. The nav keeps its five links (eight do not fit at 768px); each new section lights up the link of the section before it.

**Content**

- [`src/content/types.ts`](../../src/content/types.ts): `NavSectionId` (the five nav targets) is split from `SectionId` (all eight). `Award` gains `title`, `year` and `summary`. New `Article` and `Recommendation` types.
- [`src/content/projects.ts`](../../src/content/projects.ts): `award` stays only on Magic Sort, Farm vs Aliens and Rabit. `awardedProjects` (newest first) feeds Recognition, so each award is written once.
- [`src/content/articles.ts`](../../src/content/articles.ts) (new): five articles, the Flutter performance one first, then newest first. An optional `projectId` lets `ProjectCard` find its article, so each link is written once.
- [`src/content/recommendations.ts`](../../src/content/recommendations.ts) (new): four exact excerpts.
- [`src/content/site.ts`](../../src/content/site.ts): titles, subtitles and labels.

**Components**

- [`Recognition.astro`](../../src/components/sections/Recognition.astro): three cards with a gold star, year, award, one sentence, the project and its studio. The `CredentialBadge` cards moved here from About (owner's call after seeing the first version).
- [`Recommendations.astro`](../../src/components/sections/Recommendations.astro): 2x2 grid of `figure` / `blockquote` / `figcaption`, plus a link to the full list.
- [`Articles.astro`](../../src/components/sections/Articles.astro): one [`MediaCard`](../../src/components/ui/MediaCard.astro) per article, the same card as Recognition with a wider image (43% of the card, never under the 260px of the awards). It started as a text list. The cards of both sections come from that component, so they cannot drift apart, and [`FramedImage`](../../src/components/ui/FramedImage.astro) gives every cover the same 16:9 shape.
- [`ProjectCard.astro`](../../src/components/sections/ProjectCard.astro): the actions row holds the store and article buttons and wraps on phones.
- Award and article cards make only the title a link, stretched over the whole card, so screen readers hear a short name.

**Behavior**: [`src/scripts/nav.ts`](../../src/scripts/nav.ts) observes the new sections and maps each to its nav link. Reveals reuse `data-rise`, `data-split` and `data-tilt`: no new motion, image or font.

**Trade-offs**

- Article covers were rejected: four repeat the project images already on the page, and the fifth shows someone else's book cover. Reversed by the owner on 2026-12-30, who wants the section to lead with images like Recognition: the four use the project images, which three of them already use as their LinkedIn cover, and the fifth uses the cover the owner published on LinkedIn, book included (his call).
- No photos of the people quoted: heavier, and one more thing to ask permission for. Reversed by the owner on 2026-12-22: each quote now has a small photo and the name links to the person's LinkedIn.
- The Accelerator page names only the studio, so that card's sentence credits Blu Studios and shows Magic Sort as the related project.
- Content is static. Reading LinkedIn at build time needs a login and would break.

## Tasks

- [x] Types and content, with unit tests
- [x] Recognition, and the badge swap on the project cards
- [x] Recommendations
- [x] Articles
- [x] Nav highlight, e2e tests and docs
- [x] Run `npm run verify`: lint, type check, unit, build, e2e, Lighthouse all green
- [x] Verify all items in `## Verification`

## Verification

- [x] Unit: only the three awarded projects have `award`; five articles; no award or article link repeated; every `projectId` exists; every recommendation has name, role and relationship
- [x] E2E: section order, three gold badges, article links on the four expected cards, Rabit with both, nav highlight when scrolling up
- [x] E2E: everything visible without JavaScript and with reduced motion
- [x] Manual: 390 / 768 / 1440 in light and dark, no sideways scroll, nav on one line
- [x] Manual: quotes re-read against LinkedIn, every new link opens
- [x] Lighthouse thresholds still pass (`npm run lhci`)
- [x] Linux visual baselines refreshed
- [x] Owner confirmed that Giovani, Guilherme Gurgel, Adam and Alika are fine with being quoted (2026-12-22)
- [x] Daniel Jorge, who replaced Guilherme Gurgel at the owner's request, is fine with being quoted (2026-12-22)
- [x] CI: `.github/workflows/deploy.yml` passes on the branch

Article covers (2026-12-30):

- [x] Unit: every article has its own cover
- [x] E2E: five covers, all the same shape, whole card clickable
- [x] Manual: 390 / 620 / 768 / 1440 in light and dark; Recognition compared with the live site
- [ ] Linux visual baselines refreshed
