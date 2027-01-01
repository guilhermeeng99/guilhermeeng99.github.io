# guilhermeeng99.github.io — Project Conventions

Guilherme Passos' personal portfolio — a static site (one main page plus `/recognition/` and a page per project under `/projects/`) built with **Astro**, deployed to **GitHub Pages** at `guilhermeeng99.github.io`. Showcases projects, experience, skills, and contact in an off-white, typographic layout with GSAP motion. Migrated from Flutter Web in [docs/specs/0008-migrate-to-astro.md](docs/specs/0008-migrate-to-astro.md) (tag `v1.7.0` is the last Flutter release).

## Project docs

* [README.md](README.md) — public-facing project overview, what it does, tech stack, running locally, deploy.
* [docs/roadmap.md](docs/roadmap.md) — active and planned work (Now / Next / Ideas / Done).
* [docs/specs/](docs/specs/) — ADR-style design specs (`NNNN-<slug>.md`). Template at [docs/specs/README.md](docs/specs/README.md).

---

## Architecture

Static output, no runtime data sources. The only backend is the optional chat service in [`assistant/`](assistant/README.md), called only after a visitor opens the chat, so the site never depends on it. Every word is in the HTML at build time; JavaScript only adds behavior and motion on top.

```
src/
├── pages/          # index.astro (the home page), recognition.astro, projects/[slug].astro, 404.astro, site.webmanifest.ts
├── layouts/        # BaseLayout.astro: head, SEO, JSON-LD, inline theme/capability scripts, Toptal anchor
├── content/        # Typed copy and data: site.ts, projects.ts, experience.ts, education.ts, skills.ts, articles.ts, recommendations.ts, types.ts
├── components/
│   ├── ui/         # Button, RollText, IconButton, Icon, BrandIcon, Logo, SectionTitle, Chip, StatCard, CredentialBadge, CredentialList, FramedImage, MediaCard
│   └── sections/   # Nav (+MobileMenu, ThemeToggle), Hero, About, Projects (+ProjectGrid, ProjectCard), ProjectDetail (+ProjectPager, ProjectProof, MoreProjects), Recognition, AwardDetail, Resume (+Timeline, TimelineItem), Recommendations, Skills (+SkillCard), Articles, Contact (+ContactCard, Footer)
├── styles/         # tokens.css (only place for raw colors), global.css (base, utilities, motion pre-states)
├── scripts/        # main.ts entry: theme.ts, nav.ts, expanders.ts, strip.ts, dom.ts, assistant.ts
│   ├── assistant/  # Lazy chunk: the chat, loaded on its first open (docs/specs/0012)
│   └── motion/     # Lazy chunk: index.ts + shared.ts (default ease, `required()` lookup), hero, reveals, scramble, counters, projects, timeline, pointer, cursor-label
├── lib/            # Pure, unit-tested helpers: count.ts, theme.ts, experience.ts, columns.ts, project-path.ts, others-after.ts, label-spot.ts, content-rules.ts
└── assets/         # images/ (profile, projects/, awards/, articles/, people/), fonts/*.woff2, icons/*.svg
public/             # resume.pdf, favicons, robots.txt, og.png, flutter_service_worker.js (kill-switch)
assistant/          # The chat's service, a separate Cloudflare Worker project with its own package.json, checks and README
tests/
├── unit/           # Vitest: lib helpers + content rules
└── e2e/            # Playwright: smoke + visual (Linux baselines)
```

Data flow:

```
src/content/*.ts (typed, `as const satisfies`) → section components → ui components → static HTML
src/scripts/main.ts (deferred) → theme / nav / expanders / strip → motion/index.ts (only when html.motion)
```

Config lives at the root: [`astro.config.mjs`](astro.config.mjs) (site URL, Fonts API, sitemap, `/home` redirect), [`tsconfig.json`](tsconfig.json) (strictest, `~/*` → `src/*`), [`biome.json`](biome.json), [`vitest.config.ts`](vitest.config.ts), [`lighthouserc.json`](lighthouserc.json), [`.nvmrc`](.nvmrc).

---

## Code Style

* Functions: up to ~25 lines. Split if longer.
* Files: keep components and scripts under ~200 lines; extract a sub-component when markup is reused or a section grows past ~150 lines.
* One responsibility per function/component (SRP). One motion behavior per module in `scripts/motion/`.
* Prefer small, composable components with typed `Props` over large ones.

### Naming

* `PascalCase.astro` components, `kebab-case.ts` / `camelCase.ts` modules (follow the folder's existing style), `camelCase` members, `PascalCase` types.
* Keep module exports minimal; expose only what's needed.
* Avoid generic names like `data`, `manager`, `handler`.

### Control Flow

* Prefer early returns over nested conditionals.
* Avoid deep nesting.

---

## Docs links

- **Cite files with links**: when a doc mentions a file in this repo, use a relative markdown link from the citing file, like [`docs/roadmap.md`](docs/roadmap.md), not just a backtick path. Templates and globs stay in backticks. Links work on GitHub and in editors, and the Jarvis monitor (`Sistema/status.sh`) flags broken ones.

## Comments

* Write **WHY**, not WHAT.
* Preserve important context and decisions; do not strip meaningful comments during refactors.
* Public helpers in `src/lib/` document intent, parameters and a usage example (`@example`). Exported functions in `src/scripts/` document intent.

---

## Key Technologies

| Aspect             | Detail                                                                              |
| ------------------ | ----------------------------------------------------------------------------------- |
| **Framework**      | Astro 7 (static output), Node ≥22.23 ([`.nvmrc`](.nvmrc) = 24), npm with committed lockfile |
| **Language**       | TypeScript 6 (strictest; pinned because `astro check` does not accept TS 7 yet)     |
| **Styling**        | Plain CSS custom properties, scoped `<style>` per component, `color-mix(in oklab)` neutrals |
| **Motion**         | GSAP 3 (ScrollTrigger, SplitText from npm), lazy-loaded; scrolling stays native     |
| **Content**        | Typed TS modules in [`src/content/`](src/content/). No CMS, no i18n library (English only) |
| **Images**         | `astro:assets` `<Picture>` (avif + webp, responsive widths)                         |
| **Fonts**          | Self-hosted Latin-subset woff2 via the Astro Fonts API local provider (metric-matched fallbacks): Space Grotesk (display), Inter (body), JetBrains Mono (labels) |
| **SEO**            | Canonical, Open Graph, Twitter card, JSON-LD `Person`, `@astrojs/sitemap`, `robots.txt` |
| **Lint/format**    | Biome 2 (`biome ci .`)                                                              |
| **Tests**          | Vitest (unit), Playwright (smoke + visual), Lighthouse CI                           |

---

## Commands

```bash
npm ci                       # Install dependencies (lockfile exact)
npm run dev                  # Dev server at http://localhost:4321
npm run build                # Static build → dist/
npm run preview              # Serve dist/
npm run lint                 # biome ci . (lint + format check)
npm run format               # biome check --write . (apply fixes)
npm run check                # astro check (types, 0 errors/warnings/hints)
npm run test                 # vitest run (unit)
npm run e2e                  # playwright test (smoke + visual)
npm run test:visual:update   # Regenerate visual baselines inside the Playwright Linux image (Docker)
npm run lhci                 # Lighthouse CI against dist/
npm run verify               # All of the above gates, in order: lint, check, test, build, e2e, lhci
```

## Deploy

Fully automated via [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) on the official GitHub Actions Pages flow:

1. **`check`** (every PR, push and dispatch): `npm ci` → `biome ci .` → `astro check` → `vitest run` → `astro build` → Playwright smoke → visual tests (only once `*-linux.png` baselines exist) → `lhci autorun`. Uploads the Playwright and Lighthouse reports on failure.
2. **`build`** (push to `master`, needs `check`): bumps [`package.json`](package.json) with `npm version` from the last commit message, then builds and uploads the Pages artifact with `withastro/action`:
   * Default → patch bump (`1.7.0` → `1.7.1`)
   * `feat(scope):` → minor bump (`1.7.0` → `1.8.0`)
   * `BREAKING CHANGE` or `feat!:` / `fix!:` → major bump (`1.7.0` → `2.0.0`)
3. **`deploy`** (needs `build`): `actions/deploy-pages` to the `github-pages` environment.
4. **`release`** (only after a successful deploy): commits `chore(release): vX.Y.Z [skip ci]`, pushes an annotated tag `vX.Y.Z`, creates a GitHub Release with generated notes.
5. **`update-snapshots`** (manual `workflow_dispatch` with `update_snapshots=true`): regenerates the Linux visual baselines and commits them back to the branch.
6. **Monthly schedule** (1st of each month, 06:17 UTC): reruns `check`, `build` and `deploy` on `master` **without** a version bump or release, so build-time values (the years of experience and the footer year) stay current.

The bot-pushed release commit does **not** retrigger the workflow. Owner-only settings: Settings > Pages > Source must be "GitHub Actions", and the `github-pages` environment's branch policy must allow `master`.

---

## Post-Change Checklist

After every code change (features, fixes, refactors), run the full list below. A docs-only change (Markdown files) needs just two checks: every relative link resolves, and the formatting (tables, lists, code fences) is intact.

1. `npm run lint` → Biome clean (run `npm run format` to fix formatting).
2. `npm run check` → **zero** errors, warnings, **and** hints.
3. `npm run test` → all unit tests pass.
4. `npm run build` → builds cleanly.
5. `npm run e2e` → smoke and visual pass. Visual baselines are **Linux-only** (they must match CI): never commit macOS renders; regenerate with `npm run test:visual:update` (Docker) or the `update_snapshots` workflow dispatch.
6. `npm run lhci` → Lighthouse thresholds hold (perf ≥ 0.95, a11y 1, best practices ≥ 0.95, SEO 1, LCP ≤ 2.0s, CLS ≤ 0.05, TBT ≤ 150ms).
7. For UI changes, render in Chrome at 390, 768 and 1440 in both themes, plus reduced motion and JS disabled.
8. Never add a `biome-ignore` or `@ts-expect-error` without a justification naming the rule and the reason.

`npm run verify` runs steps 1–6 in one go. Its visual step compares against renders from the same OS, so on macOS a green `verify` does not cover the Linux baselines: a visible change can still fail CI until they are refreshed (step 5).

---

## Spec-Driven Development

Non-trivial changes start as a spec at `docs/specs/NNNN-<slug>.md` **before code is written**.

### When to write a spec

* New portfolio sections.
* New cross-cutting infrastructure (a runtime data source, analytics, theme or token overhaul, a new motion system, CI/deploy changes).
* Refactors that touch more than ~3 files or cross the content / components / scripts boundaries.
* Anything you'd want to explain twice.

Skip for: typo fixes, dependency bumps, one-line bug fixes, adding a project entry through the existing [`src/content/projects.ts`](src/content/projects.ts) flow.

### Workflow

1. Scaffold a new spec with `/spec <slug>` (or copy the template from [`docs/specs/README.md`](docs/specs/README.md)).
2. Fill `## Context` and `## Requirements` (observable, testable statements).
3. Enter **plan mode** to design the change. Once the plan is approved, write it into the spec's `## Design` before any code.
4. Derive `## Tasks` from `## Design`; work through them one commit at a time.
5. Tick `## Verification` before marking the spec `shipped`.
6. If the approach materially changes during implementation, update the spec rather than letting it drift.

### Spec structure (fixed)

* `## Context` — why this change, what's missing or wrong.
* `## Requirements` — observable, testable statements. No implementation details.
* `## Design` — files touched, components reused, data flow, tokens/content touched, trade-offs.
* `## Tasks` — ordered checklist, each item a coherent commit.
* `## Verification` — manual + CI checks that prove it works end-to-end.

See [`docs/specs/README.md`](docs/specs/README.md) for the canonical template and naming rules.

---

## Testing Rules

* Every bug fix must include a regression test (unit if the logic can live in `src/lib/`, otherwise an e2e assertion).
* Every new helper in `src/lib/` has unit tests. Keep DOM-free logic there so it stays testable.

### Test layers

* **Unit** ([`tests/unit/`](tests/unit/), Vitest) → `src/lib` helpers and content rules ([`tests/unit/content.test.ts`](tests/unit/content.test.ts)): no `—` in any string, links are `https:`, `mailto:` or `/`, 19 unique project ids in the exact 6 + 13 order, featured projects have image + alt, stats keep their suffixes.
* **E2E smoke** (`tests/e2e/`, Playwright against `astro preview`, desktop 1440 + mobile 390) → no console errors, sections and nav, `/resume.pdf`, "Other Projects" (also reopened on return), recognition page, project pages (whole card is the link, arrows, strip), light-first theme + persistence, reduced motion leaves nothing hidden, JS disabled shows all copy, legacy `/#/home`, `/home` redirect, 404.
* **Visual** (Playwright `toHaveScreenshot`, reduced motion) → full home page at 390 / 768 / 1440 light and 1440 dark, plus `/recognition/` and `/projects/rabit/` at 390 and 1440 light, and the open chat at 390 and 1440 in both themes. Linux baselines only.
* **Label that follows the mouse** ([`cursor-label.spec.ts`](tests/e2e/cursor-label.spec.ts)) → follows and glides between cards, the foot of the card never changes, and touch, reduced motion and no JavaScript get only the foot.
* **Chat** ([`assistant.spec.ts`](tests/e2e/assistant.spec.ts), always with a fake service) → every way the service can fail leaves the rest of the site working. Follows the published setting, so turning the chat off never blocks a deploy.
* **Lighthouse CI** ([`lighthouserc.json`](lighthouserc.json)) → mobile, 3 runs, thresholds above plus script ≤ 120KB and fonts ≤ 200KB.

---

## Conventions

* **GitHub account.** Commit and push always as `guilhermeeng99`, never a work account. The local clone is already set up that way (`git config --local`); never run `gh auth switch`.
* **Copy only in [`src/content/`](src/content/).** Components never contain literal user-facing text (labels and aria-labels included); add a field to `site.ts` or the relevant module and type it in `types.ts`.
* **Raw colors only in [`src/styles/tokens.css`](src/styles/tokens.css).** Components use `var(--…)` tokens. The static favicon in `public/` is the only accepted exception (the manifest reads its colors from the tokens).
* **Scoped styles.** Each component owns a scoped `<style>`; `global.css` holds base rules, shared utilities and motion pre-states.
* **Images via `astro:assets`.** Import images in content modules (type-checked at build) and render with `<Picture>`/`<Image>`; never reference `src/assets` by string path.
* **Small client scripts.** Behavior lives in `src/scripts/*.ts`, bundled through `main.ts`. Inline scripts are reserved for the pre-paint head scripts in `BaseLayout`.
* **Astro 7 compiler**: close every tag; `compressHTML` strips whitespace between inline elements, so use `{' '}` where words meet across tags.
* Imports use the `~/` alias for anything under `src/`.
* Comment exports with intent; keep the head scripts commented (they run before paint and are easy to break).

### Motion safety rules

* **Gate**: motion runs only under `html.motion`, set by the head script when JS runs and `prefers-reduced-motion` is not `reduce`. Reduced-motion visitors never download GSAP.
* **Failsafe**: the head script removes `.motion` after 3s unless `window.__motionReady` is set; `motion/index.ts` clears every prop and removes `.motion` on any error.
* **Native scroll everywhere** (owner decision): no library may take over the wheel or trackpad. Animations may follow the scroll position, never change it.
* **CSS pre-states**: hidden/offset start states are CSS rules under `html.motion` in `global.css`, not `gsap.set`, so nothing flashes. New animated selectors must be added to the `ANIMATED` list in [`src/scripts/motion/index.ts`](src/scripts/motion/index.ts).
* **Coarse pointers**: tilt, magnetic pull, letter roll and the label that follows the mouse only run under `(hover: hover) and (pointer: fine)`. Touch gets reveals and counters.
* **Never hide content without a fallback**: no-JS and reduced motion must show everything. "Other Projects" renders open in HTML and collapses only under `html.js`.
* Call `ScrollTrigger.refresh()` after anything that changes layout (image load, expander toggle).

### User-Facing Copy

* **Never use em-dashes (`—`) in user-facing text** (content modules, descriptions, marketing copy, README portfolio content). They read as AI-generated. Use a period, comma, colon, or parentheses instead, picking the punctuation that best fits the sentence structure. Enforced for `src/content` by [`tests/unit/content.test.ts`](tests/unit/content.test.ts).
  * Appositive / continuation: prefer `.` or `,` ("reached 1M+ downloads. Powered by..." or "reached 1M+ downloads, powered by...").
  * Parenthetical aside: prefer `(...)` ("retention features (cohort analysis, behavioral nudges) lifted D1...").
  * Introducing a list or definition: prefer `:` ("financial data: revenue, expenses, and project results").
* This rule applies only to **user-facing copy**. Em-dashes remain acceptable inside this `CLAUDE.md` and other internal docs.

---

## Theme

Two inputs drive every color: **Gelo** `#EFF1EE` (`--paper`) and **Preto quente** `#161412` (`--ink`). No gradients, glows or blurred glass. Color comes from the project images plus **one accent: champagne gold** (`--gold` fill, `--gold-deep` / `--gold-bright` text, `--gold-star` for the filled award star), reserved for real awards (the badge on project cards and the star beside each award in Recognition and on its page) so recognition stands out. An article about a project is a plain link, never a gold badge. Don't use gold anywhere else. Two exceptions to the palette (owner decisions): the platforms' own brand colors (`--brand-*`), used only for the logo discs in `CredentialBadge`, and the green dot beside "Brain online" in the chat (`--online`).

* **Light is the default** and is rendered server-side (`data-theme="light"`). First visit is always light; `prefers-color-scheme` is deliberately ignored (owner decision).
* **Dark** is the inverted pair (paper on ink), available through `ThemeToggle`, persisted in `localStorage` and applied by the head script before paint (no flash). `meta[name=theme-color]` follows the theme.
* **Neutrals** (`--text-2`, `--muted`, `--line`, `--surface`, `--sunk`…) are `color-mix(in oklab)` steps between `--fg` and `--bg`. Muted is 66% in light to keep WCAG AA on the sunk band. Requires Safari 16.2+, Chrome 111+, Firefox 113+ (accepted, no fallbacks).

### Typography

| Role               | Font            | Token            | Notes                                    |
| ------------------ | --------------- | ---------------- | ---------------------------------------- |
| Display / headings | Space Grotesk   | `--font-display` | Variable 300–700, tight letter-spacing   |
| Body / UI          | Inter           | `--font-body`    | Variable 100–900                         |
| Labels             | JetBrains Mono  | `--font-mono`    | 400; tags, badges, dates, counts         |

Space Grotesk and Inter are preloaded; JetBrains Mono is not.

### Ornaments

**No decorative "AI-look" ornaments**: no numbered section eyebrows ("01 / About"), decorative hairline dashes before labels, gradients, glows or glass. They read as AI-generated. Hierarchy comes from type, spacing and real content; don't add ornamental labels or rules of any kind. The design stays calm and typographic, and motion carries the expression.

---

## Page structure

[`src/pages/index.astro`](src/pages/index.astro) renders, inside `BaseLayout`: skip link → `Nav` → `<main>` with the nine sections in order (Hero included). Recognition, Recommendations and Articles have no nav link; `ACTIVE_LINK` in `nav.ts` lights up the link of the section before them. Nav links are in-page anchors (`#about`, `#projects`, …) scrolled with the browser's own smooth scroll and a small fixed gap (`SECTION_GAP` in `nav.ts`, not the nav height; none for Contact); the nav stays pinned at the top (solid once the page scrolls).

| Section   | Component                         | Notes                                                       |
| --------- | --------------------------------- | ----------------------------------------------------------- |
| Hero      | `Hero.astro`                      | Text left, photo right (`fetchpriority="high"`), CTAs to Projects and Contact. The role shows once, in bold, opening the description |
| About     | `About.astro`                     | Bio + `StatCard` counters, `CredentialList` (Toptal, Arc, Remotely, Andela, BairesDev) |
| Projects  | `Projects`, `ProjectGrid`, `ProjectCard` | 6 featured, "Other Projects" toggle with 13 more. The whole card is one link to the project's page; its "View project" foot is only a label, and with a mouse the same words follow the pointer |
| Recognition | `Recognition.astro`             | 3 Google Play awards from `awardedProjects`, image beside the text, each opening its entry on `/recognition/` |
| Resume    | `Resume`, `Timeline`, `TimelineItem` | Experience + education timelines, résumé download (icon beside the title and button at the end)         |
| Recommendations | `Recommendations.astro`     | 4 verbatim LinkedIn excerpts with photo, name linked to the person's profile, link to the full list |
| Skills    | `Skills`, `SkillCard`             | 8 cards of `Chip`s in two balanced columns (`splitColumns`)  |
| Articles  | `Articles.astro`                  | 5 LinkedIn articles, the same `MediaCard` as Recognition with a wider image |
| Contact   | `Contact`, `ContactCard`, `Footer`| Email, GitHub, LinkedIn                                     |

[`src/pages/recognition.astro`](src/pages/recognition.astro) (`/recognition/`) tells each award in detail (`AwardDetail`) and repeats the `CredentialList`. It has no motion layer: only pages that pass `animated` to `BaseLayout` get the hidden pre-states. Outside the home page the nav links are `/#section`.

[`src/pages/projects/[slug].astro`](src/pages/projects/[slug].astro) builds one page per project at `/projects/<id with hyphens>/` ([`projectPath`](src/lib/project-path.ts)), also without motion: `ProjectDetail` has the description, links, whole image, what the owner did and the technologies; `ProjectProof` adds the award and the article. `ProjectPager` (previous / next) and the `MoreProjects` strip move between projects in the home page order, wrapping around. The card on the home page must stay a single link, so never put another link or button inside it.

Shared UI: `SectionTitle` (title + subtitle, optional `action` slot beside the title), `Button`/`RollText` (letter-roll markup built at build time), `Chip`, `Icon`/`BrandIcon`, `Logo`.

---

## Content and URLs

* [`site.ts`](src/content/site.ts): nav, hero, about, section labels, contact, a11y strings, SEO (title, description, OG image, JSON-LD inputs).
* **Years of experience are computed, never typed.** `careerStart` in `site.ts` (Feb 2018, the first software job) feeds [`yearsOfExperience`](src/lib/experience.ts) at build time, and every "N+ years" (hero, About, stat card, SEO description, manifest) uses that value. The footer year is computed the same way. The monthly scheduled rebuild keeps both current.
* `/site.webmanifest` is generated by [`src/pages/site.webmanifest.ts`](src/pages/site.webmanifest.ts) from the same content and tokens, so it never drifts.
* [`projects.ts`](src/content/projects.ts): 19 projects with image imports, metrics, awards, company, `details` (one point per item) and `links` (`{ kind, url }`, labels in `site.projects.links`); `featuredProjects` and `otherProjects` order is asserted by tests.
* [`experience.ts`](src/content/experience.ts), [`education.ts`](src/content/education.ts), [`skills.ts`](src/content/skills.ts); shapes in [`types.ts`](src/content/types.ts).
* [`articles.ts`](src/content/articles.ts): LinkedIn articles, each with a cover shown at 16:9 (the project's image, or the LinkedIn cover in `src/assets/images/articles/`). `projectId` also shows the article on that project's page, so the link is written once.
* [`recommendations.ts`](src/content/recommendations.ts): quotes are exact, continuous excerpts of the published text. Never reword them, and only publish a person's quote once the owner confirms they agreed.
* The résumé is served from [`public/resume.pdf`](public/resume.pdf) at `/resume.pdf`; replace the file to update it, keep the path. It is a copy of the owner's current CV, whose original is kept outside this repo.
* **Career facts are kept in step with the owner's own records**, which live outside this repo and win when they disagree. When a role, date, metric, award or the résumé changes here, tell the owner so the records are updated too. This repo is public: never add private data or name a client who has not agreed to it.
* **Never create top-level pages or folders named `harvest`, `mia`, `parrot`, `breathbar`, `timebuddy`, `Toolzy` or `Investanco`**: separate project repos publish their own Pages sites at those paths.
* `public/flutter_service_worker.js` is a kill-switch for visitors still holding the old Flutter service worker. Keep it until the end of 2027.

---

* **The assistant** answers from `/assistant-knowledge.txt`, generated by [`src/pages/assistant-knowledge.txt.ts`](src/pages/assistant-knowledge.txt.ts) from the content modules. Recommendations stay out of it (their authors approved exact quotes only). `endpoint: null,` in `site.assistant` removes the chat from the site. After changing the instructions, the model or `site.assistant.notes`, run the questions in [`assistant/eval/`](assistant/eval/run.mjs) and read every answer: no wrong fact about the owner is acceptable.

## Checklists

### Adding a new section

1. Write a spec (new sections always get one).
2. Add its copy and data to `src/content/` (new module or `site.ts` field), typed in `types.ts`.
3. Create `src/components/sections/<Name>.astro` using `SectionTitle` and existing `ui/` components; scoped styles with tokens only.
4. Register it in [`src/pages/index.astro`](src/pages/index.astro) with an `id`, and add the nav entry in `site.ts` (desktop nav and `MobileMenu` both read it).
5. Add motion only through the safety rules (CSS pre-state under `html.motion`, `ANIMATED` list, fine-pointer gate).
6. Extend the e2e smoke (section id, nav click) and refresh visual baselines on Linux.
7. Run `npm run verify`.

### Adding a new project

1. Drop the preview image in `src/assets/images/projects/` (webp, uniform 2283/1353 frame) and import it in [`src/content/projects.ts`](src/content/projects.ts).
2. Add the project object (`as const satisfies Project`) with `details`, `links` (open each store link first: listings disappear), metric, award, `focus`/`fit` if the crop needs it.
3. Insert it into `featuredProjects` or `otherProjects` in the intended order.
4. Update the expected ids and counts in [`tests/unit/content.test.ts`](tests/unit/content.test.ts) (and the "Other Projects" count in the e2e smoke).
5. Run `npm run verify`; refresh visual baselines via the `update_snapshots` dispatch.

---

## Plan Mode

For any feature with a spec, design it **in plan mode** before writing code. Plan mode keeps its draft in its own plan file, so once the plan is approved, the first edit is to write that design into the spec's `## Design` section. That keeps the design thinking with the feature instead of losing it between sessions.

---

## Quality Gate

Before claiming a code change complete, the **Post-Change Checklist** above must pass; a docs-only change needs only its link and formatting checks. `npm run verify` codifies steps 1–6, with the macOS limit on visual tests noted there.
