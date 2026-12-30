# 0010 — Recognition page

**Status:** shipped
**Date:** 2026-12-22

## Context

[Spec 0009](0009-social-proof.md) added a Recognition section and moved the platform verifications into it. After seeing it live, the owner wants the verifications back in About, an image beside each award so the section draws attention, and a page of its own where each recognition is told in detail.

## Requirements

- About shows the five platform verifications again.
- Recognition on the home page shows only the three awards, each with a small image beside its text, and a button to the full page.
- `/recognition/` tells each award in detail (what the program is, what was won, the owner's part, link to the official announcement) and lists the five verifications.
- An award on the home page opens its own entry on that page.
- The nav works from the new page: every link leads to its section on the home page, and the logo leads home.
- Every program fact matches the official announcement. The owner's part only repeats what the project entry already says.
- The new page works without JavaScript, passes the Lighthouse thresholds and is in the sitemap.

## Design

- **Content.** `Award` gains `image`, `imageAlt`, `details` and `contribution`; [`projects.ts`](../../src/content/projects.ts) stays the single source for awards. The verifications become `site.credentials`, read by About, the new page and the JSON-LD.
- **Images.** The art from each official Google announcement, stored in `src/assets/images/awards/` (the 2024 one is the first frame of an animation).
- **Components.** `CredentialList.astro` (ui) lays out the badges for both places. `AwardImage.astro` (ui) is the framed image for both places; on 2026-12-30 it became [`FramedImage.astro`](../../src/components/ui/FramedImage.astro), which the article covers use too. `AwardDetail.astro` (sections) is one entry of the page.
- **Page.** [`recognition.astro`](../../src/pages/recognition.astro), without motion: like the 404, it has no hero, so the motion layer is never loaded. `BaseLayout` takes an `animated` flag so the hidden pre-states never apply there.
- **Nav.** Outside the home page, links are `/#section`. The click handler in `nav.ts` only takes over when the target is on the current page.

## Tasks

- [x] Content, images and types
- [x] About and Recognition on the home page
- [x] Recognition page and nav
- [x] Tests and docs
- [x] Linux visual baselines, including the new page

## Verification

- [x] Unit: every award has details, a contribution and image alt text
- [x] E2E: verifications in About, three awards with images, button and cards open the page, nav leads back to the sections, everything visible without JavaScript
- [x] Manual: 390 / 768 / 1440 in light and dark, no sideways scroll
- [x] Lighthouse thresholds pass on both pages
- [x] Linux visual baselines refreshed
