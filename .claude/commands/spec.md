---
description: Scaffold a new ADR-style spec at docs/specs/NNNN-<slug>.md and offer plan mode to design it
argument-hint: <slug or a few words>
---

Scaffold a new spec, then offer plan mode to design it.

## Arguments

The user has invoked `/spec` with these arguments: **$ARGUMENTS**

Treat `$ARGUMENTS` as the subject of the new spec: a ready slug (e.g. `blog-section`, `language-toggle`, `remote-config-migration`) or a few words of prose. If `$ARGUMENTS` is empty, ask the user for a slug before proceeding.

## Steps

1. **Settle the slug.** It is a short kebab-case slug taken from the subject, without verbs or articles: `/spec add a blog section` gives `blog-section`. Lowercase, hyphen-separated, no leading digits, no file extension. If `$ARGUMENTS` isn't already in that form, derive the slug without asking, and tell the user which one you're using. Any leftover prose is a hint for the title.

2. **Determine the next number.** List the existing specs that match `docs/specs/[0-9][0-9][0-9][0-9]-*.md`. Parse the leading `NNNN` from each filename, take the max, add 1. If no specs exist, start at `0001`. Zero-pad to four digits.

3. **Read the template.** Read [`docs/specs/README.md`](../../docs/specs/README.md) and extract the markdown template block (fenced under a ` ```markdown ` fence). That block is the canonical template — do not improvise your own.

4. **Write the new file** at `docs/specs/NNNN-<slug>.md` using Write, substituting:
   - `NNNN — <Title>` → `NNNN — <Title From Slug>` (slug → Title Case, hyphens → spaces; leave `<Title>` if the slug is too cryptic and ask the user for a title).
   - `**Date:** YYYY-MM-DD` → today's date in `YYYY-MM-DD` (use the `currentDate` system context if available, otherwise ask).
   - `**Status:** draft | in-progress | shipped | superseded-by-NNNN` → `**Status:** draft`.
   - Leave all other template sections as-is (with their placeholder prose and empty bullet lists) at this step.

5. **Add the spec to the index.** Append one line at the end of `## Index` in [`docs/specs/README.md`](../../docs/specs/README.md), in the same format as the others: `* [NNNN — <Title>](NNNN-<slug>.md)`.

6. **Report** the new file path to the user and offer, once, to continue now. If they accept, first fill `## Context` and `## Requirements` in the spec with them. Then enter plan mode to design the change and, once the plan is approved, write it into `## Design` before any code.

## Rules

- Do not create any other files. In [`docs/specs/README.md`](../../docs/specs/README.md), the index line from step 5 is the only change allowed.
- Do not commit the new spec — leave that to the user.
- Do not pre-fill `## Tasks` or `## Verification` with guesses; those emerge from `## Design`.
- If the slug collides with an existing spec slug, append `-v2` (or `-v3`, etc.) and warn the user.
