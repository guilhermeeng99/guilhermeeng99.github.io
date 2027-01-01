# Roadmap

Living document for active and planned work on the portfolio. Updated as scope shifts.

> Format conventions:
> * Each item is one line, optionally followed by a short note.
> * Items move down the list as they progress: **Now → Next → Ideas → Done**.
> * Items that ship get a date stamp and a link to their spec or commit when relevant.
> * If an item outgrows a line, promote it to a spec at `docs/specs/NNNN-<slug>.md` and link the spec from here.

---

## Now (in flight)

* Nothing right now.

---

## Next (planned, not started)

* **`npm run verify` as a slash command**: wrap `npm run verify` (Biome, `astro check`, Vitest, build, Playwright, Lighthouse) in a `/ship-check` command so the Post-Change Checklist in [CLAUDE.md](../CLAUDE.md) is one step. Replaces the old Flutter `/ship-check` plan.
* **Portfolio content review**: validate descriptions, tech stack chips, and metrics for every entry in [`src/content/projects.ts`](../src/content/projects.ts). Closed-source items rely on copy alone; cross-check claims against actual delivery.
* **Add `my_pet` / `foca` as projects**: public/private repos exist; needs preview images in `src/assets/images/projects/` and entries in [`src/content/projects.ts`](../src/content/projects.ts) (see the CLAUDE.md "Adding a new project" checklist).
* **Decide on analytics**: Firebase Analytics was removed (it was wired but never attached, see [spec 0006](specs/0006-remove-firebase-remote-config.md)). If page-view / CTA tracking is wanted, add a lightweight, cookie-free script deliberately and keep it inside the Lighthouse script budget.

---

## Ideas (parking lot, not committed)

* **Localization beyond English**: consider PT-BR once English copy stabilizes. Would mean per-locale content modules and Astro i18n routing.
* **CMS-driven projects**: drive the project list from a CMS or content collection so adding a project does not touch TypeScript. Trade-off: more moving parts for a list that changes a few times a year; the typed modules were chosen deliberately in [spec 0008](specs/0008-migrate-to-astro.md).

---

## Done (recent, newest first)

* **2027-01-01**: TimeBuddy added to "Other Projects", which now ends in MIA, Breathbar, TimeBuddy, Toolzy and Parrot.
* **2026-12-30**: Project cards say they open: a "View project" foot on each one, and the same label following the mouse. See [spec 0011](specs/0011-project-pages.md).
* **2026-12-30**: Article covers. The Articles section leads with images, on the same card as Recognition. See [spec 0009](specs/0009-social-proof.md).
* **2026-12-23**: Portfolio assistant. A chat that answers visitors' questions about the portfolio, on Cloudflare's free plan. See [spec 0012](specs/0012-portfolio-assistant.md).
* **2026-12-22**: Native scroll on the home page. Lenis removed, so every page scrolls the way the visitor's device does.
* **2026-12-22**: Project pages. The home cards became a quick showcase and each project got its own page, with previous / next and a "More projects" strip. New device banners for ten projects. See [spec 0011](specs/0011-project-pages.md).
* **2026-12-22**: Recognition page. Awards told in detail at `/recognition/`, images in the section, verifications back in About, photos in Recommendations. See [spec 0010](specs/0010-recognition-page.md).
* **2026-12-22**: Recognition (Google Play awards and platform verifications), Recommendations and Articles sections, Skills regrouped, Breathbar added. See [spec 0009](specs/0009-social-proof.md).
* **2026-12-21**: Migrated to Astro with the off-white redesign, released as `v2.0.0`. Flutter Web replaced by a static Astro site with the Gelo / Preto quente palette, GSAP motion, full SEO head, Actions-based Pages deploy and a test suite (Vitest, Playwright, Lighthouse CI). Live Lighthouse (mobile): 100 in every category, LCP ~1.1s, 294KB initial load vs 1.27MB. See [spec 0008](specs/0008-migrate-to-astro.md).
* **2026-06-04**: Faster web cold load. Instant HTML splash in `web/index.html`, since removed by 0008 (no blank white frame), self-hosted + Latin-subset fonts (dropped `google_fonts`, killed the runtime `fonts.gstatic.com` fetch + FOUT), dropped `font_awesome_flutter` (only GitHub/LinkedIn marks used, now vendored SVGs via `flutter_svg`), and `--wasm` production build (skwasm with CanvasKit JS fallback). Net: cold-load transfer 2.57MB to 1.27MB, broadband first frame ~3.0s to ~2.25s. See [spec 0007](specs/0007-faster-web-load.md).
* **2026-06-04**: Removed Firebase + Remote Config; faster load. Deleted `firebase_core` / `firebase_analytics` / `firebase_remote_config`, the `lib/core/remote_config/` module, `AppDependencies`, and `firebase_options.dart`. Outbound URLs are now `AppConstants` constants. Loading splash floor dropped from 1800ms to 700ms and no longer blocks on a network fetch. See [spec 0006](specs/0006-remove-firebase-remote-config.md).
* **2026-05-19**: Fully automated release pipeline. Workflow now auto-bumps the `pubspec.yaml` version (since replaced by `package.json` in 0008) (patch / minor / major based on Conventional-Commits prefix in last commit), tags `vX.Y.Z`, creates a GitHub Release with generated notes, and deploys to `gh-pages`. Concurrency control added so consecutive pushes queue instead of racing.
* **2026-05-19**: Featured + Other Projects copy refresh. All 13 entries got rewritten descriptions, more specific tech-chip arrays, and the Financo entry was corrected (was claiming Windows desktop / Melos / flutter_modular; actual stack is mobile+web BLoC / go_router / Vertex AI Gemini via Cloud Functions). README and `User-Facing Copy` rule (no em-dashes) added to CLAUDE.md.
* **2026-05-06**: Spec workflow shipped. Five specs land covering portfolio sections, Remote Config, theme system, loading bootstrap, and the test harness. See [docs/specs/](specs/).
* **Test harness** (Flutter): Stages 1 and 2 shipped (`test/harness/` with `mocks.dart`, `helpers.dart`, `factories/`). Superseded by the Astro test suite in [spec 0008](specs/0008-migrate-to-astro.md).

---

## How to use this file

* Before starting non-trivial work, move the item from **Next** to **Now**. If no entry exists, add one.
* When work ships, move it to **Done** with a date stamp.
* Periodically prune **Ideas**. The list is a parking lot, not a backlog. If something has not moved up in two months, ask whether it should still be here.
* For anything that fits in one PR with no design risk, you may skip the roadmap and go straight to a commit; the roadmap is for work whose shape benefits from being visible.
