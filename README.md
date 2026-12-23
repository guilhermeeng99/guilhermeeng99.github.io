# Guilherme Passos - Portfolio

Personal portfolio built with [Astro](https://astro.build). Live at [guilhermeeng99.github.io](https://guilhermeeng99.github.io).

Showcases my work as a Senior Software Engineer building Flutter, mobile, and full-stack products. I have 8+ years of software engineering experience, and products I've built and maintained have reached **12M+ downloads worldwide**.

## What it is

A static site (one main page plus `/recognition/` and a page per project), fully rendered at build time, so every word is in the HTML (readable by search engines, link previews, and visitors with JavaScript off).

* **Hero**: name, role, description, and CTAs that scroll to Projects or Contact.
* **About**: bio, animated stat cards, and Toptal / Arc / Remotely / Andela / BairesDev verifications.
* **Projects**: 6 featured projects plus 12 more behind "Other Projects", each opening a page of its own with the full description, what I did, store and source links, awards and articles.
* **Recognition**: three Google Play awards and programs, with a page of their own at `/recognition/`.
* **Resume**: experience and education timelines, plus a résumé download at [`/resume.pdf`](public/resume.pdf).
* **Recommendations**: short quotes from people I worked with.
* **Skills**: eight skill categories as chips.
* **Articles**: what I have written about performance, AI and engineering practice.
* **Contact**: email, GitHub, LinkedIn.
* **Ask the brain**: an AI chat that answers questions about my work, in the visitor's language, from the same content as the site. It runs on Cloudflare Workers AI ([`assistant/`](assistant/README.md)), and the site works the same without it.

## Tech stack

| Concern         | Tool                                                                 |
|-----------------|----------------------------------------------------------------------|
| Framework       | Astro 7, static output                                               |
| Language        | TypeScript (strictest)                                               |
| Styling         | Plain CSS custom properties, scoped component styles                 |
| Motion          | GSAP (ScrollTrigger, SplitText), loaded on demand                    |
| Content         | Typed TypeScript modules in [`src/content/`](src/content/)           |
| Images & fonts  | `astro:assets` (AVIF + WebP), self-hosted woff2 via the Astro Fonts API |
| SEO             | Open Graph, Twitter card, JSON-LD `Person`, sitemap, `robots.txt`    |
| Quality         | Biome, `astro check`, Vitest, Playwright, Lighthouse CI              |
| Hosting         | GitHub Pages via GitHub Actions                                      |

## Running locally

Prerequisites: Node 24 (see [`.nvmrc`](.nvmrc); Node 22.23+ works) and npm.

```bash
npm ci          # install exact dependencies
npm run dev     # http://localhost:4321
```

## Scripts

| Script                       | What it does                                                    |
|------------------------------|-----------------------------------------------------------------|
| `npm run dev`                | Dev server with hot reload                                      |
| `npm run build`              | Static build into `dist/`                                       |
| `npm run preview`            | Serve the built `dist/`                                         |
| `npm run lint`               | Biome lint and format check                                     |
| `npm run format`             | Apply Biome fixes                                               |
| `npm run check`              | Astro and TypeScript diagnostics                                |
| `npm run test`               | Vitest unit tests                                               |
| `npm run e2e`                | Playwright smoke and visual tests                               |
| `npm run test:visual:update` | Regenerate visual baselines inside the Playwright Linux image (Docker) |
| `npm run lhci`               | Lighthouse CI against `dist/`                                   |
| `npm run verify`             | Every gate above, in order                                      |

## Project structure

```
src/
├── pages/        # index.astro, recognition.astro, projects/[slug].astro, 404.astro, site.webmanifest.ts (generated manifest)
├── layouts/      # BaseLayout.astro (head, SEO, pre-paint scripts)
├── content/      # all copy and data, typed
├── components/   # ui/ building blocks and sections/
├── styles/       # tokens.css (colors, type, spacing) and global.css
├── scripts/      # theme, nav, expanders, strip; motion/ is a lazy chunk
├── lib/          # pure helpers covered by unit tests
└── assets/       # images and fonts
public/           # résumé, icons, robots.txt, OG image
tests/            # unit/ (Vitest) and e2e/ (Playwright)
docs/             # roadmap and design specs
```

## Quality gates

`npm run verify` runs, in order: Biome, `astro check` (zero errors, warnings and hints), Vitest, the build, Playwright, and Lighthouse CI. The same checks run in CI on every pull request and block on failure.

* **Unit tests** cover the pure helpers and content rules: no em-dashes in copy, only `https:`, `mailto:` or same-site links, and the exact project order.
* **Smoke tests** run at desktop and mobile widths: sections and nav, résumé download, expanders, theme persistence, reduced motion, JavaScript disabled, legacy `/#/home` links, the `/home` redirect, and the 404 page.
* **Visual tests** compare full-page screenshots at 390, 768 and 1440 px. Baselines are rendered on Linux so they match CI.
* **Lighthouse** (mobile) must score Performance ≥ 95, Accessibility 100, Best Practices ≥ 95 and SEO 100, with LCP ≤ 2.0 s, CLS ≤ 0.05 and TBT ≤ 150 ms.

## Deploy and release

[`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) runs on every push to `master`, every pull request to it, and once a month on a schedule:

1. **check**: lint, type check, unit tests, build, Playwright, and Lighthouse.
2. **build** (push to `master`, or the monthly scheduled run): on a push, bumps the version in [`package.json`](package.json) from the last commit message (patch by default, minor for `feat:`, major for `BREAKING CHANGE` or `!:`), then builds the Pages artifact. The monthly run only rebuilds and redeploys, with no version bump or release, so the years of experience stay current.
3. **deploy**: publishes the artifact to GitHub Pages.
4. **release**: after a successful deploy, commits `chore(release): vX.Y.Z [skip ci]`, tags `vX.Y.Z`, and creates a GitHub Release with generated notes.

A manual run with `update_snapshots=true` regenerates the Linux visual baselines and commits them to the branch.

## Design notes

* **Palette**: two colors drive everything, Gelo `#EFF1EE` (off-white) and Preto quente `#161412` (warm near-black). Neutrals are mixed from that pair. There are no gradients. Color comes from the project images plus one accent, champagne gold, reserved for awards. The site always opens in the light theme; dark is the inverted pair, one toggle away, and remembered.
* **Type**: Space Grotesk for display, Inter for body, JetBrains Mono for labels.
* **Motion**: masked title reveals, count-up stats, decoding mono labels, image curtains with parallax, a scroll-drawn timeline, letter-roll hovers, magnetic buttons, and card tilt. Scrolling is always the browser's own. Pointer effects only run on devices with a fine pointer.
* **Accessibility**: with reduced motion turned on, nothing animates and the motion code is never downloaded. If the motion layer fails or is slow, a failsafe shows everything within 3 seconds. "Other Projects" stays reachable without JavaScript, contrast meets WCAG AA in both themes, and the menu supports keyboard and Escape.

## Conventions and specs

* Project conventions: [CLAUDE.md](CLAUDE.md).
* Design specs: [docs/specs/](docs/specs/), including the Flutter to Astro migration in [0008](docs/specs/0008-migrate-to-astro.md). Template in [docs/specs/README.md](docs/specs/README.md).
* Active and planned work: [docs/roadmap.md](docs/roadmap.md).

## Links

* [LinkedIn](https://linkedin.com/in/guigapassos/)
* [GitHub](https://github.com/guilhermeeng99)
* [Email](mailto:guilhermeeng99@gmail.com)
