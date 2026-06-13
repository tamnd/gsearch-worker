# gsearch-worker

A Cloudflare Worker that puts [gsearch](https://github.com/tamnd/gsearch) on the
edge: a [Hono](https://hono.dev) JSON API plus a Google-lookalike web UI, backed
by [Cloudflare Browser Rendering](https://developers.cloudflare.com/browser-rendering/).
The Worker drives a headless Chromium against `google.com`, reads the rendered
DOM with an in-page extractor, and returns the rich blocks (knowledge panel,
weather, calculator, dictionary, featured snippet, People Also Ask) alongside the
organic results, the same shape the Python `gsearch` produces locally.

Live: **https://gsearch-worker.liteio.workers.dev**

```sh
curl 'https://gsearch-worker.liteio.workers.dev/api/search?q=real+madrid'
```

## What it is

- **Hono on the latest Workers runtime**, one Worker, no build step beyond the
  bundler wrangler runs.
- **Browser Rendering** as the backend. A Worker cannot drive a real local Chrome
  the way the Python tool does, so it uses Cloudflare's edge Chromium binding to
  render the page and `page.evaluate` an extractor over the live DOM.
- **A UI that mirrors Google.** The homepage and the results page are styled to
  match google.com: the centered logo and rounded search bar, the results header
  with the tab strip (All / Images / Videos / News / Shopping / Books), favicon +
  site + breadcrumb result rows, the knowledge panel on the right rail, People
  Also Ask, and related-search pills.

## API

| Route | Returns |
| --- | --- |
| `GET /` | The Google-lookalike homepage |
| `GET /search?q=…` | The Google-lookalike results page (server-rendered) |
| `GET /api/search?q=…` | The structured result as JSON |
| `GET /api/verticals` | The list of supported verticals |
| `GET /api/health` | Liveness and backend info |

`/search` and `/api/search` accept:

| Param | Default | Meaning |
| --- | --- | --- |
| `q` | (required) | The query |
| `vertical` | `web` | `web`, `images`, `videos`, `news`, `shopping`, `books` (also accepts Google `tbm` codes) |
| `hl` / `lang` | `en` | Search language |
| `gl` / `country` | `US` | Search country |

The JSON object carries `query`, `vertical`, `detected_features`, a `features`
map (one entry per rich block), `organic_results`, `people_also_ask`,
`related_searches`, `top_stories`, `vertical_results` (for non-web verticals),
`response_ms`, and `fetched_at`. Successful results are cached for an hour in the
Worker Cache API so repeated queries do not relaunch a browser.

## The CAPTCHA reality

This is the honest limitation. Google challenges automated traffic from
datacenter IP ranges, and **Browser Rendering egresses from Cloudflare IPs**, so
live search requests are frequently redirected to Google's `/sorry/index`
verification page ("Our systems have detected unusual traffic from your computer
network"). When that happens the API returns a well-formed result with
`"blocked": true`, and the UI shows a styled notice rather than fake data.

The local Python `gsearch` gets around this with a persistent browser profile:
you solve one CAPTCHA by hand and the session is remembered. An edge Worker has
no interactive human to solve a challenge, so the same trick is not available.

To get reliable live results from the edge you would route Browser Rendering
through a residential/unblocked proxy, or switch the backend to Google's official
[Custom Search JSON API](https://developers.google.com/custom-search/v1/overview)
(real results, ToS-clean, but without the rich SERP blocks). Both are
deliberately left out of the default so the Worker stays free to deploy and does
not pretend a block is a success. For real rich-block extraction today, run the
[local CLI](https://github.com/tamnd/gsearch).

## Develop

```sh
npm install
npm run dev          # wrangler dev (needs Browser Rendering for live search)
npm run typecheck    # tsc --noEmit
npm run deploy       # wrangler deploy
```

`wrangler.jsonc` declares the `BROWSER` binding and `nodejs_compat`. Deploying
requires a Cloudflare account with Browser Rendering enabled and a token with
Workers Scripts edit permission.

## Layout

- `src/index.ts` — the Hono app: UI routes, the JSON API, caching, retry.
- `src/render.ts` — Browser Rendering: session reuse, navigation, the consent
  cookie, and `page.evaluate` of the extractor.
- `src/extract.ts` — the in-page DOM extractor (runs inside the rendered page).
- `src/ui.ts` — the Google-lookalike HTML and CSS.
- `src/types.ts` — shared types.

## License

Apache 2.0.

This project is an independent client and is not affiliated with, endorsed by,
or sponsored by Google. "Google" is a trademark of Google LLC.
