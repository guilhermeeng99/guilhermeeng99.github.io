# 0012 — Portfolio assistant

**Status:** shipped
**Date:** 2026-12-22

## Context

The owner saw a portfolio with an AI that answers visitors' questions about its author and wants the same here, for free. That site runs a 135M model inside the visitor's browser: no running cost, but a download of about 110 MB, mostly English, and 48 of 60 answers right in its author's own fresh test.

A small service on Cloudflare Workers AI gives better answers with nothing heavy to download. On the Workers Free plan, going over the daily allowance returns errors, never charges ([pricing](https://developers.cloudflare.com/workers-ai/platform/pricing/)), and Workers AI does not keep prompts or train on them ([data usage](https://developers.cloudflare.com/workers-ai/platform/data-usage/)).

This is the first runtime dependency since the site became static ([0008](0008-migrate-to-astro.md)). The owner's main condition is that a failing, slow or removed AI must never break the site. Traffic is low, so running out of the daily allowance is acceptable.

## Requirements

- A visitor can open a chat on any page except the 404 and ask about Guilherme's work, in English or Portuguese, and is answered in the same language.
- Answers use only what the site already publishes. When the site does not say, the assistant says so and gives the contact email.
- The chat says it is an AI that can be wrong, and never speaks as if it were Guilherme.
- With the service down, slow, over its limit or returning garbage, every page works as before and the chat shows a short message with the contact email.
- A visitor who never opens the chat downloads no chat code beyond the button and makes no request to the service.
- Without JavaScript the button is not shown and nothing else changes.
- One setting removes the chat from the whole site.
- Running it costs nothing, and exceeding the free allowance cannot create a charge.
- No key or secret is in the repository or in the page. Questions are not stored by us.
- The owner is told automatically when the assistant stops answering.
- The chat works by keyboard and screen reader, at 390, 768 and 1440, in both themes, and Lighthouse thresholds hold.

## Design

### Interface

- A round button with a brain icon (owner's choice), bottom right on every page except the 404. Site colors only, no glow or gradient. It shakes briefly every 12 seconds until the chat is opened, never with reduced motion.
- It opens a `<dialog>`: a panel above the button on desktop, the whole screen on mobile. Title, three suggested questions, the conversation and the text field.
- Interface copy is English, like the site. Answers follow the language of the question. The assistant is "the brain of this portfolio": some personality, says it is an AI, and talks about Guilherme in the third person.
- Status at the top: "Waking up...", then "Brain online" (green dot) or "Brain offline" (hollow dot). It is checked once when the chat opens and corrected by every answer or failure.
- Fixed notice: "AI answers can be wrong. Questions are processed by Cloudflare."
- Failure message: "I'm offline right now. You can email Guilherme instead.", with the email link.

### Data flow

```
src/content/*.ts → src/lib/assistant-knowledge.ts → /assistant-knowledge.txt (static, built with the site)
visitor clicks → src/scripts/assistant/chat.ts → POST Cloudflare Worker → reads the text above → Workers AI → { answer } | { error }
```

The text comes from the published site, so a content change reaches the assistant without touching the service. It covers intro, projects, experience, education, skills, awards and articles. **Recommendations stay out**: the people approved their exact quotes, and a model could reword or translate them. Asked about them, the assistant points to the section.

### Site

- [`src/lib/`](../../src/lib/): `assistant-knowledge.ts` (pure, builds the text) and `assistant-reply.ts` (pure, valid answer or failure).
- `src/pages/assistant-knowledge.txt.ts`: serves the text, same pattern as [`site.webmanifest.ts`](../../src/pages/site.webmanifest.ts).
- [`site.ts`](../../src/content/site.ts) and [`types.ts`](../../src/content/types.ts): an `assistant` block with the service address (`null` turns the chat off), copy and suggestions.
- `src/components/sections/Assistant.astro`, rendered by [`BaseLayout.astro`](../../src/layouts/BaseLayout.astro) and shown only under `html.js`. A wheel over the window never reaches the page behind it.
- `src/scripts/assistant.ts` opens the window on the click and imports `src/scripts/assistant/chat.ts` then. It runs last in [`main.ts`](../../src/scripts/main.ts), inside `try/catch`. A question sent while that file is still downloading waits in the field and is sent when it arrives. Answers are written with `textContent`, never as HTML. The last 6 messages are kept in memory only. Requests give up after 20 seconds.

### Service (`assistant/`)

- Own `package.json`, `tsconfig.json`, `wrangler.jsonc` and tests. Excluded from the site's `tsconfig.json`, so an error there cannot block a site deploy. Linted by its own Biome config and workflow, for the same reason.
- `src/index.ts` checks origin, size and the per-minute limit, reads the site text, calls the model and returns `{ answer }` or `{ error }`.
- A `GET` answers whether the service can reply (site text valid, daily allowance not known to be spent) without calling the model, for the status in the window.
- `src/request.ts` accepts only `user` and `assistant` messages, with caps on count and total length. The instructions are always added by the service.
- `src/knowledge.ts` uses the text only with status 200, the right content type and an identification line; 10-minute memory copy. Without a valid text it returns an error and never calls the model.
- `src/prompt.ts`, `src/model.ts`: instructions, reasoning off (`enable_thinking: false`), up to 500 output tokens, an empty answer is an error.
- The model is a configuration value, chosen between `gemma-4-26b-a4b-it` and `glm-4.7-flash` with the same questions. So are the text address and accepted origins; `localhost` only in the development configuration.
- Logs off. Deployed by hand with `wrangler deploy`, so no Cloudflare credential lives in GitHub.
- `.github/workflows/assistant.yml` tests the code when `assistant/` changes and asks one question a week. It is separate from `deploy.yml`, does not run while the chat is off, and re-enables itself because GitHub disables schedules after 60 days without repository activity.

### Trade-offs

- Rejected: a model in the visitor's browser (heavy download, weak answers), the free Gemini tier (its terms require the paid plan for visitors in the EEA, Switzerland and the UK), storing conversations, a bot challenge, word-by-word answers.
- Accepted: about 110 to 165 questions a day (estimate, by model). The origin check can be forged, so one persistent person can use up the day and the chat then shows the email until the next day. A failure can take up to a week to be reported.

## Tasks

- [x] Visual simulation with fake answers, approved by the owner
- [x] Knowledge text, endpoint and unit tests
- [x] Service with its tests
- [x] Confirm on the published service that the rate limit binding works on the free plan. It does, but only approximately: 51 of 60 quick requests were refused, and a slower burst of 25 passed whole. Enough for a site with little traffic
- [x] Compare both models: Gemma 4 26B chosen. GLM 4.7 Flash printed its instructions, spoke as the owner and invented facts
- [x] Full run of the questions with the final instructions, in two parts because the day's allowance ended after question 16. All 45 answers read: no wrong fact, every fact answered
- [x] Connect the chat, with every failure case ([`assistant.spec.ts`](../../tests/e2e/assistant.spec.ts))
- [x] Weekly check, docs (`CLAUDE.md`, `README.md`, roadmap)
- [x] Run `npm run verify`
- [x] Owner tests locally and approves
- [x] Release in three steps: site with the chat off, service, chat on

## Verification

- [x] 45 questions in English and Portuguese (facts, unknowns, false premises, off-topic), every answer read: no wrong fact about the owner and at least 90% of the facts answered. Repeated whenever the model or instructions change
- [x] E2E with a fake service: down, 429, 500, garbage, slow, chat code failing to load. The message shows and nav, theme and projects still work
- [x] No request to the service and no chat code before the chat is opened
- [x] Chat off and JavaScript off: no button. The suite passes with the setting on and off, so turning it off can never block its own deploy
- [x] The wheel scrolls the conversation, not the page
- [x] Keyboard only: open, ask, close, focus back on the button; answers announced to screen readers
- [x] 390, 768 and 1440 in both themes; the button does not cover the footer links
- [x] Service refuses a wrong origin, long text, forged messages and bad formats, and never sends a missing or replaced text to the model
- [ ] One forced failure of the weekly check reaches the owner by email
- [x] New visual baselines for the button and the panel at 390 and 1440, light and dark
- [x] CI passes on the branch
