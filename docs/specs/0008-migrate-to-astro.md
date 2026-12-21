# 0008 — Migrate To Astro

**Status:** shipped
**Date:** 2026-12-21

## Context

The portfolio is a Flutter Web app. [0007](0007-faster-web-load.md) squeezed the cold load as far as Flutter allows (wasm build, subset fonts, HTML splash), and it still ships **1.27MB** before showing anything, with a **2.25s first frame** at 12 Mbps. Worse for a portfolio, the content is painted on a canvas: crawlers and link previews only see the `<title>` and meta description in [`web/index.html`](https://github.com/guilhermeeng99/guilhermeeng99.github.io/blob/v1.7.0/web/index.html), and there are no Open Graph tags, sitemap, `robots.txt` or `lang` attribute. A static site would load in a fraction of the time and expose every word to search engines.

The visual identity also needs a change. The current `midnightOcean` / `arcticLight` presets ([0003](0003-theme-system.md)) lean on navy, purple/cyan gradients, glows and glass cards, which the owner feels reads as "AI-generated". After exploring five new directions (all rejected), the owner chose to **keep the current section structure** and re-skin it: an off-white "Gelo" background (`#EFF1EE`) with a warm near-black "Preto quente" ink (`#161412`), no gradients, plus the richer motion explored along the way (masked title reveals, count-up stats, mono text decode, image curtains with parallax, letter-roll hovers, magnetic CTAs, card tilt, scroll-drawn timeline, hide-on-scroll nav, smooth scroll). The approved reference is the mockup `concepts/offwhite/index.html` (untracked, with real copy in `concepts/offwhite/content.js`).

This spec migrates the site to **Astro** (static output, plain CSS custom properties, a small amount of TypeScript, GSAP for motion) and applies the new design in the same change. The deliverable is the same single page at the same URL, with the same copy, links, résumé PDF and release flow, built on a stack that fits a content site.

It supersedes the Flutter-specific specs [0003](0003-theme-system.md) (theme system), [0004](0004-loading-bootstrap.md) (loading page), [0005](0005-test-harness.md) (test harness) and [0007](0007-faster-web-load.md) (Flutter cold load), and re-implements the section structure from [0001](0001-portfolio-sections.md).

Owner decisions taken while drafting (2026-12-21): the site **always opens in the light theme** (dark stays available through the toggle and is remembered); deploy moves to the **official GitHub Actions Pages flow** (the owner switches Settings > Pages > Source to "GitHub Actions" at cutover); testing is **essential + visual** (type check, lint, unit tests on content, browser smoke tests and screenshot baselines); the **Flutter code is removed in the same delivery** (tag `v1.7.0` remains the rollback point).

## Requirements

**Parity with today's site**

- The home page at `https://guilhermeeng99.github.io/` shows, in order: nav, Hero, About, Projects, Resume, Skills, Contact (with footer), with the same composition per section as the current site (hero text left and photo right; bio left and stat cards right with Toptal/Arc credentials below; 2-column project cards with an "Other Projects" toggle revealing the remaining 11; experience and education timelines with a résumé download; 3 skill cards; 3 contact cards).
- All user-facing copy matches [`lib/app/assets/i18n/en.i18n.json`](https://github.com/guilhermeeng99/guilhermeeng99.github.io/blob/v1.7.0/lib/app/assets/i18n/en.i18n.json) at the time of migration, with three intentional edits: the slang links are resolved (`12M+`), the footer reads `© 2026 Guilherme Passos` (no "Built with Flutter"), and "What i did in this project" becomes "What I did in this project".
- All 17 projects keep their current order (6 featured, then 11 others), images, metrics, award badges and outbound links; each project's "What I did in this project" details can be expanded.
- `/resume.pdf` keeps serving the same PDF. Nav links scroll to their sections; the nav hides on scroll down and reappears on scroll up.
- The hidden Toptal verification anchor stays in the static HTML source.

**Design**

- Light theme uses Gelo `#EFF1EE` as background and Preto quente `#161412` as ink, with neutrals derived from those two; the page contains no gradients, glows, blurred glass or purple/cyan. Color comes only from project images.
- First visit always renders the light theme. The toggle switches to an inverted dark theme; the choice persists across visits; no theme flash on load.
- Fonts stay Space Grotesk (display), Inter (body) and JetBrains Mono (labels), self-hosted.
- Every motion behavior listed in the Context is present on desktop. Touch devices get the reveals and counters but not tilt, magnetic pull, letter roll or smooth scroll.
- With `prefers-reduced-motion: reduce`, or if the motion script fails to load, all content is visible and static. No content ever stays hidden.
- Layout works with no horizontal overflow at 390px, 768px and 1440px. Body text meets WCAG AA contrast in both themes.

**Performance and SEO**

- All copy is present in the HTML at build time (readable with JavaScript disabled); the project details and "Other Projects" remain reachable without JavaScript.
- Lighthouse (mobile) on the built site scores Performance ≥ 95, Accessibility 100, Best Practices ≥ 95, SEO 100, with LCP ≤ 2.0s, CLS ≤ 0.05 and TBT ≤ 150ms, enforced in CI.
- Initial transfer (before lazy images) is ≤ 400KB, down from 1.27MB.
- The page has `lang`, viewport, title, description, canonical, Open Graph and Twitter card tags (with a 1200×630 image), JSON-LD `Person`, `sitemap-index.xml`, `robots.txt`, favicon set and per-theme `theme-color`.
- Old links keep working: `/#/home` and `/#/` land on the home page without errors, `/home` redirects to `/`, unknown paths show a styled 404, and a `flutter_service_worker.js` kill-switch releases visitors who still hold the old Flutter service worker.
- The separate project sites (`/harvest/`, `/mia/`, `/parrot/`, `/Toolzy/`, `/Investanco/`) keep resolving.

**Tooling and process**

- CI on pull requests runs lint, type check, unit tests, build, browser smoke tests, screenshot comparisons and Lighthouse assertions; any failure blocks.
- A push to `master` deploys through GitHub Actions Pages and keeps the release flow: version bump from the commit message (now in `package.json`), release commit `chore(release): vX.Y.Z [skip ci]`, tag and GitHub Release. The migration itself ships as `v2.0.0`.
- No Flutter/Dart code, config or CI steps remain in the repo. [`CLAUDE.md`](../../CLAUDE.md), [`README.md`](../../README.md), [`docs/roadmap.md`](../roadmap.md) and the spec template in [`docs/specs/README.md`](README.md) describe the Astro stack, and specs 0003, 0004, 0005 and 0007 are marked superseded by 0008.

## Design

### Stack (versions checked on npm, 2026-12-21)
- `astro@^7.5` (static output, Node ≥22.23; `.nvmrc` = `24`), `gsap@^3.15` (SplitText and ScrollTrigger are free, from npm, nothing vendored), `lenis@^1.3`, `@astrojs/sitemap`.
- Dev tools: `@astrojs/check`, `typescript@^6` (pinned, because `astro check` does not accept TS 7 yet), `@biomejs/biome@^2`, `vitest`, `@playwright/test`, `@lhci/cli`. Package manager: npm with a committed `package-lock.json`.
- Astro 7 gotchas to handle: the Rust compiler rejects unclosed tags, and `compressHTML: 'jsx'` strips whitespace between inline elements. Use `{' '}` where words meet across tags.

### Repository layout
```
astro.config.mjs        site 'https://guilhermeeng99.github.io', fonts (local provider), sitemap, redirects {'/home': '/'}
src/
  pages/index.astro, 404.astro
  layouts/BaseLayout.astro     head, SEO, <Font>, inline scripts, Toptal anchor, one <script> → scripts/main.ts
  content/                     typed data, `as const satisfies` types in content/types.ts
    site.ts (nav, hero, about, labels, contact, seo), projects.ts, experience.ts, education.ts, skills.ts
  components/
    ui/        Button (letter-roll markup built at build time), IconButton, Icon, BrandIcon, Logo (inline SVG from mockup), SectionTitle, Chip, StatCard, CredentialBadge, Expander
    sections/  Nav (+MobileMenu, ThemeToggle), Hero, About, Projects (+ProjectCard), Resume (+TimelineItem), Skills (+SkillCard), Contact (+ContactCard, Footer)
  styles/tokens.css, global.css
  scripts/main.ts, theme.ts, nav.ts, expanders.ts
  scripts/motion/index.ts, lenis.ts, hero.ts, reveals.ts, scramble.ts, counters.ts, projects.ts, timeline.ts, pointer.ts (tilt + magnetic)
  lib/          pure, unit-tested: count.ts (parse "12M+"), theme.ts (resolve stored theme), content-rules.ts
  assets/images/projects/*.webp, profile.webp, fonts/*.woff2
public/  resume.pdf, favicon.svg, favicon.ico, apple-touch-icon.png, icon-192.png, icon-512.png, site.webmanifest, robots.txt, og.png, flutter_service_worker.js
tests/   unit/*.test.ts, e2e/smoke.spec.ts, e2e/visual.spec.ts (+ snapshots)
```
The section structure mirrors today's `HomePage` ([`lib/features/portfolio/presentation/pages/home_page.dart`](https://github.com/guilhermeeng99/guilhermeeng99.github.io/blob/v1.7.0/lib/features/portfolio/presentation/pages/home_page.dart)). Each component replaces its Flutter counterpart: `SectionTitle`, `TechChip`, `CredentialBadge`, `SocialButton`, `NavBar`, and the `ResponsiveLayout` breakpoints <600 / 600–1023 / ≥1024 (plus the mockup's 767 nav switch). `GlassCard` and `ScrollFadeIn` go away, replaced by flat cards and motion reveals.

### Content (replaces slang, `AppConstants`, `ProjectsSectionData`, `ResumeSectionData`, `SkillsSectionCategory`)
- Typed TS modules port the copy from [`lib/app/assets/i18n/en.i18n.json`](https://github.com/guilhermeeng99/guilhermeeng99.github.io/blob/v1.7.0/lib/app/assets/i18n/en.i18n.json) and the URLs from [`lib/core/constants/app_constants.dart`](https://github.com/guilhermeeng99/guilhermeeng99.github.io/blob/v1.7.0/lib/core/constants/app_constants.dart). Project order and fields come from [`project_data.dart`](https://github.com/guilhermeeng99/guilhermeeng99.github.io/blob/v1.7.0/lib/features/portfolio/domain/entities/project_data.dart) (6 `projects()` + 11 `otherProjects()`), skills from [`skill_category.dart`](https://github.com/guilhermeeng99/guilhermeeng99.github.io/blob/v1.7.0/lib/features/portfolio/domain/entities/skill_category.dart), and roles from `resume_data.dart`. The already-flattened `concepts/offwhite/content.js` is the cross-check.
- Each project imports its image (checked at build time) and has optional `focus` (object-position) and `fit: 'contain'` (Movement Challenge).
- Three copy edits are intentional: `12M+` is resolved, the footer becomes `© 2026 Guilherme Passos`, and the details label becomes "What I did in this project". UI strings the mockup hard-coded (contact labels, aria-labels, "NN / Label" eyebrows) move into `site.ts`. No component contains literal copy.

### Styling
- `tokens.css` ports mockup lines 57–112 verbatim with `--paper:#EFF1EE` and `--ink:#161412` set directly. The `--opt-*` palette, `[data-bg]`/`[data-ink]` and the picker are removed. Light and dark blocks and the `color-mix(in oklab)` neutrals stay (muted 66% in light for AA), along with type scale, radii, spacing and easing.
- Components use scoped `<style>` and only `var(--…)`. Raw hex appears only in `tokens.css`, which replaces the old "no raw `Color(0x…)`" rule.
- `color-mix` needs Safari 16.2+, Chrome 111+ and Firefox 113+. This is accepted, no fallbacks.

### Head inline scripts (`is:inline`, before paint, in BaseLayout)
1. **Theme**: `data-theme="light"` is rendered server-side. The script applies `localStorage.theme` if set and never reads `prefers-color-scheme` (owner decision), then syncs `meta[name=theme-color]`.
2. **Capabilities**: adds `html.js`, and adds `html.motion` unless reduced motion is on. Starts a 3s failsafe that removes `.motion` if `window.__motionReady` is still unset.
3. **Legacy hash**: if `location.hash` starts with `#/`, calls `history.replaceState(null,'',location.pathname)` so old `/#/home` links don't break anchor code.

### Behavior (`scripts/main.ts`, bundled, deferred)
- Always loaded: `theme.ts` (toggle, persist, 450ms color cross-fade), `nav.ts` (scrolled/hidden states, active link via IntersectionObserver, mobile menu with Escape and focus return, anchor `goTo` with nav offset through Lenis or native scroll), `expanders.ts` (aria-expanded + inert; calls a motion hook for the height tween).
- **No-JS baseline**: details panels and the 11 other projects render expanded in HTML. CSS collapses them only under `html.js`, so they stay reachable without JS and are in the crawled HTML.
- Motion: `if (html.classList.contains('motion')) await import('./motion/index.ts')`. Reduced-motion users never download GSAP or Lenis. `motion/index.ts` registers plugins, sets `lagSmoothing(0)`, waits for `fonts.ready` or 1.2s, runs the modules in try/catch, sets `__motionReady`, and on error clears props and removes `.motion`.
- Reveal pre-states (`[data-rise]`, chips, timeline items and dots, project media, hero) are CSS rules under `html.motion`, not `gsap.set`, so nothing flashes. The failsafe clears them.
- The motion modules port the mockup inventory: hero timeline, masked SplitText titles (reverted after), scramble, counters, project curtain and parallax plus the others-open stagger, scrubbed timeline fill, chips. Tilt, magnetic, letter roll and Lenis are gated on `(hover:hover) and (pointer:fine)`. After Lenis init, image loads and expander changes, the code calls `ScrollTrigger.refresh()`.

### Images and fonts
- Projects use `<Picture formats={['avif','webp']} widths={[480,800,1200]} sizes="(min-width:1024px) 548px, 100vw">` in the approved uniform 2283/1353 frame. Intrinsic sizes come from the source files, which fixes the mockup's hard-coded 2283×1353. The first two cards are eager, the rest lazy.
- The hero photo is `widths={[380,512]}`, eager, `fetchpriority="high"`.
- Fonts: convert the subset TTFs to woff2 once (`fonttools ttLib.woff2 compress`) and commit them. Register them through the Astro Fonts API `fontProviders.local()` (Inter 100–900, Space Grotesk 300–700, JetBrains Mono 400), which also generates metric-matched fallbacks. Preload Space Grotesk and Inter only.

### SEO and public files
- BaseLayout includes `lang="en"`, viewport, `color-scheme`, title and description from `site.seo` (current [`web/index.html`](https://github.com/guilhermeeng99/guilhermeeng99.github.io/blob/v1.7.0/web/index.html) text), canonical, Open Graph and Twitter `summary_large_image` with `/og.png` (1200×630 in the new palette, rendered once from an HTML template with headless Chrome and committed), JSON-LD `Person` with `sameAs` GitHub, LinkedIn, Toptal and Arc, and the hidden Toptal verification anchor copied from [`web/index.html`](https://github.com/guilhermeeng99/guilhermeeng99.github.io/blob/v1.7.0/web/index.html).
- `@astrojs/sitemap`, `robots.txt` pointing to `sitemap-index.xml`, a minimal `site.webmanifest` (no standalone; bg `#EFF1EE`, theme `#161412`), and a favicon set generated from the Logo SVG.
- `404.astro` is styled with the tokens. `/home` uses an Astro redirect. `public/flutter_service_worker.js` is a self-unregistering kill-switch (copy of the stub currently on `gh-pages`), kept until the end of 2027.
- Never create top-level output folders named `harvest`, `mia`, `parrot`, `Toolzy` or `Investanco`, because the project-repo Pages sites live at those paths.

### Tests (replace `test/` and the harness)
- **Unit (Vitest, `tests/unit`)**: `count.ts`, `theme.ts`, and content rules (no `—` in any string; links are `https:`, `mailto:` or `/`; 17 unique project ids in the exact 6+11 order; every featured project has an image and alt; stats keep their suffixes).
- **E2E smoke (Playwright against `astro preview`, chromium desktop 1440 and mobile 390)**:
  - No console errors.
  - One h1, all six section ids, nav clicks scroll to sections.
  - `/resume.pdf` returns 200.
  - "Other Projects" reveals 11 cards, and each "What I did" expander opens.
  - First visit is light even under emulated dark `colorScheme`; the toggle persists across reload.
  - Reduced motion leaves no element under `main` with opacity < 1.
  - JavaScript disabled shows all copy, details and other projects.
  - `/#/home` loads without errors, `/home` redirects, an unknown path renders the 404.
- **Visual (Playwright `toHaveScreenshot`, reduced motion)**: full page at 390, 768 and 1440 in light, plus 1440 in dark. Baselines are Linux-rendered so they match CI. `npm run test:visual:update` runs the update inside the `mcr.microsoft.com/playwright:v1.66.1-noble` image, with a `workflow_dispatch` input as fallback that uploads regenerated snapshots as an artifact.
- **Lighthouse CI** (`lighthouserc.json`, `staticDistDir: ./dist`, mobile, 3 runs), asserting the Requirements thresholds: perf ≥ .95, a11y 1, best-practices ≥ .95, seo 1, LCP ≤ 2000, CLS ≤ .05, TBT ≤ 150, scripts ≤ 120KB, fonts ≤ 200KB.

### CI/CD (rewrite [`.github/workflows/deploy.yml`](../../.github/workflows/deploy.yml))
- `check` (PR, push, dispatch): checkout → setup-node (`.nvmrc`, npm cache) → `npm ci` → `biome ci .` → `astro check` → `vitest run` → `astro build` → Playwright (chromium) smoke + visual → `lhci autorun`. Upload the Playwright report on failure.
- `build` (push to master, needs `check`, contents: read): checkout with `fetch-depth: 0` → **bump** (same commit-message regex as today: major for `BREAKING CHANGE`/`!:`, minor for `feat:`, else patch; `npm version <kind> --no-git-tag-version`; outputs `version`/`tag`) → `withastro/action@v6` (builds and uploads the Pages artifact, so the built site shows the new version).
- `deploy` (needs `build`, `environment: github-pages`, pages: write, id-token: write): `actions/deploy-pages@v5`.
- `release` (needs `deploy`, contents: write): checkout → re-apply `npm version $version --no-git-tag-version` → commit `package.json` and `package-lock.json` as `chore(release): vX.Y.Z [skip ci]` by github-actions[bot] → tag → push → `softprops/action-gh-release@v2` with generated notes. Tagging only happens after a successful deploy.
- Concurrency group `pages`, `cancel-in-progress: false`. `package.json` version is seeded at `1.7.0`; the cutover squash commit is `feat!: migrate to Astro with the off-white redesign`, which produces `v2.0.0`.
- **Owner actions at cutover**: (1) Settings > Pages > Source = GitHub Actions. (2) The `github-pages` environment branch policy must allow `master` (today only `gh-pages`). Both are done right before merging. Delete the stale `gh-pages` branch a few weeks later.

### Removal and docs
- Delete `lib/`, `test/`, `web/` (files move to `public/` and `src/assets/` first), `pubspec.yaml`, `pubspec.lock` (including the melos block), `analysis_options.yaml`, `slang.yaml`, `.metadata`, and the empty `tool/`. Rewrite `.gitignore` for `node_modules/`, `dist/` and `.astro/`.
- Rewrite [`CLAUDE.md`](../../CLAUDE.md) for Astro. Architecture, commands, the post-change checklist (`biome ci`, `astro check`, `vitest`, build, e2e, Lighthouse), testing rules, conventions (copy only in `src/content`, tokens only in `tokens.css`, no em-dashes enforced by a test) and the motion safety rules all change. The project docs, docs links, comments, naming, user-facing copy, spec-driven development and plan mode sections stay as they are.
- Rewrite [`README.md`](../../README.md). Update [`docs/roadmap.md`](../roadmap.md): the migration goes into Now, and the Flutter `/ship-check` item becomes `npm run verify`. Make the [`docs/specs/README.md`](README.md) template stack-neutral and add 0008 to its index. Mark 0003, 0004, 0005 and 0007 as `superseded-by-0008`. Delete `test/harness/README.md`.
- Locally: delete `concepts/` after parity (it is never committed). Replace the `.claude/launch.json` entries with one `astro-dev` (`npm run dev`, port 4321).

### Trade-offs (rejected)
- Content collections with JSON + zod → typed TS modules are simpler for a single locale, and image imports get type-checked.
- Keeping the `gh-pages` branch with peaceiris → the owner chose the official Actions flow.
- Following `prefers-color-scheme` → the owner chose always-light; the off-white is the identity.
- Vendored GSAP min files → npm pins versions and lets reduced-motion users skip the chunk.
- ESLint + Prettier → Biome is one fast tool; it formats `.astro` markup only partially, which is acceptable.
- View transitions / `<ClientRouter />` → this is a one-page site, and it would complicate the Lenis and ScrollTrigger lifecycle.
- Per-image aspect ratios → the approved mockup uses a uniform frame with per-project focus.
- Generated OG images (satori) → one static designed PNG is enough.

## Tasks

One commit each, on branch `feat/astro-migration`, squash-merged as `feat!:`.

- [x] Toolchain: `package.json` (version 1.7.0, scripts `dev/build/preview/check/lint/test/e2e/test:visual:update/lhci/verify`), `.nvmrc`, `astro.config.mjs`, `tsconfig.json` (strictest, `~/*` alias), `biome.json`, `.gitignore`.
- [x] Tokens, global CSS, woff2 fonts and Fonts API, BaseLayout with the inline theme, capability and legacy-hash scripts.
- [x] Content modules ported from i18n and Dart, with assets moved to `src/assets/`, plus Vitest content and lib tests.
- [x] Static components and sections at layout parity with no JS (both themes, three breakpoints).
- [x] Behavior: theme toggle, nav, expanders, no-JS baseline.
- [x] Motion: modules ported from the mockup with the gate, failsafe and CSS pre-states.
- [x] SEO and public files: meta, OG image, JSON-LD, sitemap, robots, icons, manifest, 404, `/home` redirect, SW kill-switch, Toptal anchor, `resume.pdf`.
- [x] Playwright smoke and visual baselines (Linux), `lighthouserc.json`.
- [x] CI/CD rewrite (check, build, deploy, release).
- [x] Delete Flutter files and configs.
- [x] Docs: CLAUDE.md, README, roadmap, spec template and index, supersede 0003/0004/0005/0007, spec 0008 → shipped.
- [x] Owner cutover actions, then merge with `feat!:` (PR #2, released as `v2.0.0` on 2026-12-21).

## Verification
- [x] `npm run verify` (biome ci, astro check, vitest, build, Playwright smoke and visual, lhci) is green locally and in PR CI.
- [ ] Manual: Chrome at 390, 768 and 1440 in light and dark. Hover motion on desktop and touch behavior in mobile emulation look like the approved mockup. (Breakpoints and themes checked through the visual baselines; the hover and touch feel still needs a human pass.)
- [x] Manual: reduced motion and JS disabled both show all content (asserted by the Playwright smoke suite).
- [ ] Manual: every outbound link (stores, award articles, GitHub, LinkedIn, Toptal, Arc, mailto, `/resume.pdf`) opens correctly. (2026-12-21: all respond except the Farm vs Aliens Play Store listing, which returns 404 and was already broken on the Flutter site; Toptal answers 403 to scripts only, behind Cloudflare.)
- [x] After deploy: the live URL passes Lighthouse thresholds; initial transfer ≤ 400KB vs the 1.27MB baseline from 0007. (Mobile, 3 runs: 100/100/100/100, LCP ~1.1s, CLS 0, 294KB.)
- [x] After deploy: `/#/home`, `/home`, `/resume.pdf`, `/harvest/`, `/mia/`, `/parrot/`, `/Toolzy/` and `/Investanco/` resolve; `view-source:` shows all copy and the Toptal anchor.
- [x] After deploy: the release produced the `v2.0.0` tag, a GitHub Release and the bumped `package.json` on master.
- [ ] After deploy: Google Rich Results test validates the Person JSON-LD; an OG preview (LinkedIn Post Inspector) shows the image.
