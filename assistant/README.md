# Portfolio assistant

The service behind the portfolio's chat ("the brain"): a Cloudflare Worker that reads the site's text and asks a model on Workers AI. Design and decisions: [spec 0012](../docs/specs/0012-portfolio-assistant.md).

It is a project of its own, apart from the site: nothing here can block a site deploy, and the site works the same without it.

## Commands

Run them in this folder.

```bash
npm ci
npm run lint     # Biome
npm run check    # Types
npm test         # Unit tests, no account needed
npm run dev      # Local service at http://localhost:8787, reading the local site (needs `npm run dev` there too)
npm run deploy   # Checks, tests and publishes to Cloudflare
```

`npm run dev` calls the real model, so it needs `npx wrangler login` and uses the free daily allowance (10,000 neurons, see [Known limits](#known-limits) for when it comes back). Going over it returns errors, never a charge, while the account stays on the free plan.

To see the chat on the local site, put `PUBLIC_ASSISTANT_URL=http://localhost:8787` in `.env.development.local` at the repository root.

## Known limits

- The per-minute limit is approximate and separate for each Cloudflare location.
- Cloudflare documents that the allowance comes back at midnight UTC, but on 2026-12-23 it was still refused at 05:40 UTC (error 4006), as [others report](https://github.com/cloudflare/cloudflare-docs/issues/34137). It may come back about 24 hours after it was used.
- A spent allowance is remembered for 10 minutes by each running copy of the service, so the window may still say "online" until the first question. That question then gets the email.

## Weekly check

[`health.mjs`](health.mjs) runs every Monday in [`assistant.yml`](../.github/workflows/assistant.yml): it reads the service address from the published site and asks one question. A failure reaches the owner by GitHub email. It does nothing while the chat is off, and a spent daily allowance does not count as a failure.

## Changing things

- **What it knows**: nothing to do here. The site publishes `/assistant-knowledge.txt` with every deploy, and the service reads it again every 10 minutes.
- **How it behaves**: [`src/prompt.ts`](src/prompt.ts). **Which model**: `MODEL` in [`wrangler.jsonc`](wrangler.jsonc), in both places. After changing either, run [`eval/run.mjs`](eval/run.mjs) and read every answer.
- **Turning it off**: set `site.assistant.endpoint` to `null` in [`src/content/site.ts`](../src/content/site.ts). To stop it at once, disable the Worker in the Cloudflare dashboard: the chat then shows the email.
