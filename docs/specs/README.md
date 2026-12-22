# Specs

Single-file, ADR-style specs for non-trivial changes in this repo. Each spec captures the **why**, **what**, and **how** of one coherent change so future readers (including future-you) can reconstruct the decision without digging through commit history.

## When to write a spec

Write a spec for:

* New portfolio sections (Hero / About / Projects / Resume / Skills / Contact-level features).
* New cross-cutting infrastructure (a runtime data source, analytics, theme or token overhauls, motion system changes, CI/deploy, test conventions).
* Refactors that touch more than ~3 files or cross the content / components / scripts boundaries.
* Anything you'd want to explain twice.

Skip for:

* Typo fixes, dependency bumps, one-line bug fixes.
* Isolated cosmetic tweaks (padding, copy changes).
* Adding a project entry through the existing [`src/content/projects.ts`](../../src/content/projects.ts) flow (the checklist in [`CLAUDE.md`](../../CLAUDE.md) is sufficient).

## File naming

```
docs/specs/NNNN-<slug>.md
```

* `NNNN` — zero-padded, four-digit, **monotonic** (never reused, never reordered). Next spec = highest existing + 1.
* `<slug>` — short and kebab-case, taken from the subject of the change, without verbs, articles or status. Examples: `portfolio-sections`, `theme-system`, `test-harness`, `language-toggle`.
* One spec per change. If a change outgrows a single file (~400 lines), split it by introducing follow-up specs that reference the original.

## Status values

`draft` → `in-progress` → `shipped` → (optionally) `superseded-by-NNNN`

Mark `shipped` only after the `## Verification` checklist passes end-to-end.

## Template

Copy the block below into a new `docs/specs/NNNN-<slug>.md` file. The `/spec` slash command ([`.claude/commands/spec.md`](../../.claude/commands/spec.md)) scaffolds this automatically — pass it a slug or a few words about the subject.

```markdown
# NNNN — <Title>

**Status:** draft | in-progress | shipped | superseded-by-NNNN
**Date:** YYYY-MM-DD

## Context

Why this change? What problem, opportunity, or constraint prompted it? What's the current state and what's missing or wrong? 2–5 short paragraphs.

## Requirements

What must be true when this is done. Bullet list of observable, testable statements — not implementation details.

- ...
- ...

## Design

How the change is structured. Call out:

- Files to be created, modified, or deleted (with paths).
- Existing components, scripts and helpers being reused (`SectionTitle`, `Button`, `Chip`, motion modules, `src/lib` helpers, etc.).
- Data flow (content module → section component → ui component; client script → motion module).
- Design tokens, content fields and public files touched; motion gates (reduced motion, fine pointer, no-JS fallback).
- Trade-offs considered and rejected (one line each).

For specs written before implementation, design **in plan mode** and write the approved plan here before any code, so design thinking is preserved with the feature.

## Tasks

Ordered, checkable implementation steps. Granular enough that each one is a coherent commit.

- [ ] ...
- [ ] ...
- [ ] Run `npm run verify` — lint, type check, unit, build, e2e, Lighthouse all green
- [ ] Verify all items in `## Verification`

## Verification

How to confirm the change works end-to-end. Mix of automated and manual checks.

- [ ] Unit tests (`tests/unit/`) or e2e assertions (`tests/e2e/`) cover the new behavior
- [ ] Manual: render at 390 / 768 / 1440 in light and dark
- [ ] Manual: reduced motion and JavaScript disabled still show all content
- [ ] Manual: every new or changed link opens correctly
- [ ] Lighthouse thresholds still pass (`npm run lhci`)
- [ ] CI: `.github/workflows/deploy.yml` passes on the branch
```

## Workflow

1. Create `docs/specs/NNNN-<slug>.md` from the template (`/spec <slug>` is the easiest path).
2. Fill `## Context` and `## Requirements`.
3. Enter plan mode to design the change. Once the plan is approved, write it into `## Design` in this file.
4. Derive `## Tasks` from `## Design`; work through them one commit at a time.
5. Tick `## Verification` before marking the spec `shipped`.
6. If the approach materially changes during implementation, **update the spec** rather than letting it drift. If it becomes obsolete, set status `superseded-by-NNNN` and point to the replacement.

## Tests live alongside specs

Every requirement in `## Requirements` should be backed by either a test (preferred) or a manual verification step in `## Verification`. The Financo-derived rule applies: if a behavior matters enough to spec, it matters enough to test.

Unit tests live in [`tests/unit/`](../../tests/unit/) and cover pure helpers in `src/lib/` (e.g. `src/lib/count.ts` → `tests/unit/count.test.ts`) plus the content rules. Browser behavior is covered by Playwright specs in `tests/e2e/`, and performance budgets by Lighthouse CI. See [`CLAUDE.md`](../../CLAUDE.md) §Testing Rules.

## Current specs

The files in this folder are the source of truth. `/spec` adds each new spec to the index below; if you create one by hand, add its line too. List with:

```bash
ls docs/specs/
```

## Index

* [0001 — Portfolio Sections System](0001-portfolio-sections.md)
* [0002 — Remote Config Module](0002-remote-config.md)
* [0003 — Theme System (Light + Dark)](0003-theme-system.md)
* [0004 — Loading + Bootstrap Flow](0004-loading-bootstrap.md)
* [0005 — Test Harness](0005-test-harness.md)
* [0006 — Remove Firebase + Remote Config, Speed Up Loading](0006-remove-firebase-remote-config.md)
* [0007 — Faster Web Cold Load](0007-faster-web-load.md)
* [0008 — Migrate To Astro](0008-migrate-to-astro.md)
* [0009 — Recognition, Recommendations and Articles](0009-social-proof.md)
* [0010 — Recognition page](0010-recognition-page.md)
* [0011 — Project pages](0011-project-pages.md)
* [0012 — Portfolio assistant](0012-portfolio-assistant.md)
