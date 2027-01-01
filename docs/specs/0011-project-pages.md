# 0011 — Project pages

**Status:** shipped
**Date:** 2026-12-22

## Context

Each project card carries a description, buttons and a "What I did in this project" panel, so the Projects section is long and dense. After seeing the [Recognition page](0010-recognition-page.md), the owner wants the same for projects: a quick card on the home page and a page of its own with the full story and every link.

## Requirements

- Clicking anywhere on a project card opens that project's page.
- Every card shows that it can be opened, with or without a mouse (added by the owner on 2026-12-30).
- The cards have no buttons and no "What I did" panel. They keep the image, company, name, badges, a short description and the technologies.
- Every project has a page at `/projects/<name>/` with the image, the full description, what the owner did, the technologies and the links that exist: Google Play, App Store, website, source code, and the LinkedIn article.
- An awarded project also shows its award, linked to its entry on `/recognition/`.
- Every store link opens a live listing of that same app.
- From any project page a visitor can step to the previous or next project, and pick any other one, without going back to the home page.
- The pages work without JavaScript, pass the Lighthouse thresholds and are in the sitemap.

## Design

- **Content.** `Project.downloadLink` becomes `links`, a list of `{ kind, url }`; the label comes from `site.projects.links[kind]`. `details` becomes a list of points: the same sentences as before, one per item.
- **URLs.** `projectPath` in [`src/lib/project-path.ts`](../../src/lib/project-path.ts) turns an id into its path (`magic_sort` → `/projects/magic-sort/`). Nothing is created at the reserved top-level paths.
- **Page.** [`src/pages/projects/[slug].astro`](../../src/pages/projects/[slug].astro) builds one page per entry of `projects`, without the motion layer. `ProjectDetail.astro` is the content; `ProjectProof.astro` is the award and the article.
- **Moving between projects.** `ProjectPager.astro` at the top has the back link and the previous / next project; `MoreProjects.astro` at the end is a horizontal strip with all the others. Both follow the home page order and wrap around, through `othersAfter`. The strip is a native scroller; `strip.ts` only adds the arrows for mouse users. A side menu and a full grid were rejected: one takes space all the time, the other doubles the page.
- **Coming back.** Whether "Other Projects" is open is kept in `sessionStorage`, so returning from a project lands on the same card. The grid is now one flat list: the two independent columns read in a different order from the one seen on phones.
- **Card.** The title is the only link, stretched over the card like the award cards. The company tag and the award badge become plain labels, since links inside a clickable card would steal clicks. The foot of the card reads "View project" with an arrow and never changes, so it says the same on a phone. With a mouse, a "View project" label also follows the pointer over the card. The owner picked the two together on 2026-12-30, over an arrow beside the name, a text link and a round button on the image. Both are hidden from screen readers, who hear the project's name as the link.
- **Label that follows the mouse.** [`cursor-label.ts`](../../src/scripts/motion/cursor-label.ts) moves a single label for all the cards; inside a card it would be clipped at the edges and tilted. [`labelSpot`](../../src/lib/label-spot.ts) keeps it inside the window. It glides from one card to the next, and waits for cards that have not appeared yet. It belongs to the motion layer, so touch, reduced motion and no JavaScript get only the foot.
- **Removed.** `Expander.astro` and its script and styles: nothing else used them.
- **Links left out.** Farm vs Aliens is no longer on Google Play (404). The Capy now in the stores is a different app (Capy: Earn Your Screen Time), so it is not linked until the owner confirms. AppMagic stays as the source for download numbers.

## Tasks

- [x] Content, types and path helper
- [x] Cards on the home page
- [x] Project pages
- [x] Tests and docs
- [x] Previous / next and the "More projects" strip
- [x] Linux visual baselines, including the new page

## Verification

- [x] Unit: paths are unique, every project has points, stores link to the right hosts
- [x] E2E: the whole card opens the page, all 18 pages exist, links, no JavaScript
- [x] Manual: 390 / 768 / 1440 in light and dark, no sideways scroll
- [x] Lighthouse thresholds pass on a project page
- [x] Linux visual baselines refreshed

Card foot (2026-12-30):

- [x] Unit: the label stays inside the window
- [x] E2E: on all 18 cards, and it opens the page; the label follows the mouse, leaves with it and never shows on touch, with reduced motion or without JavaScript
- [x] Manual: 390 / 768 / 1440 in light and dark, feet aligned across each row
- [x] Linux visual baselines refreshed
