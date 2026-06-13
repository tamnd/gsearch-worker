import { Hono } from "hono";
import { runSearch } from "./render";
import { homePage, serpPage } from "./ui";
import { VERTICALS, type Env, type SearchOpts, type SerpResult, type Vertical } from "./types";

const app = new Hono<{ Bindings: Env }>();

const TBM_TO_VERTICAL: Record<string, Vertical> = {
  isch: "images",
  vid: "videos",
  nws: "news",
  shop: "shopping",
  bks: "books",
};

function normalizeVertical(raw: string | undefined): Vertical {
  if (!raw) return "web";
  const v = raw.toLowerCase();
  if ((VERTICALS as readonly string[]).includes(v)) return v as Vertical;
  if (TBM_TO_VERTICAL[v]) return TBM_TO_VERTICAL[v];
  if (v === "all") return "web";
  return "web";
}

function readOpts(c: any): SearchOpts {
  return {
    q: (c.req.query("q") || "").trim(),
    vertical: normalizeVertical(c.req.query("vertical") || c.req.query("tbm")),
    lang: c.req.query("hl") || c.req.query("lang") || "en",
    country: (c.req.query("gl") || c.req.query("country") || "US").toUpperCase(),
  };
}

// Cache rendered results so repeated queries do not relaunch a browser. Keyed
// by the normalized query so the UI and the JSON API share one cache entry.
async function cachedSearch(c: any, opts: SearchOpts): Promise<SerpResult> {
  const keyUrl = `https://gsearch-worker.cache/${opts.vertical}/${opts.lang}/${opts.country}/${encodeURIComponent(opts.q)}`;
  const key = new Request(keyUrl);
  const cache = (caches as any).default;
  const hit = await cache.match(key);
  if (hit) return (await hit.json()) as SerpResult;

  // Browser Rendering caps new-browser launches per minute; a single retry with
  // a short backoff smooths bursts so the API returns a well-formed result
  // instead of a raw upstream error.
  let data: SerpResult;
  try {
    data = await runSearch(c.env.BROWSER, opts);
  } catch (first) {
    await new Promise((r) => setTimeout(r, 1500));
    data = await runSearch(c.env.BROWSER, opts);
  }
  if (!data.blocked && !data.error) {
    const resp = new Response(JSON.stringify(data), {
      headers: { "content-type": "application/json", "cache-control": "public, max-age=3600" },
    });
    c.executionCtx.waitUntil(cache.put(key, resp));
  }
  return data;
}

// ---- UI ----
app.get("/", (c) => c.html(homePage()));

app.get("/search", async (c) => {
  const opts = readOpts(c);
  if (!opts.q) return c.redirect("/");
  try {
    const data = await cachedSearch(c, opts);
    return c.html(serpPage(data));
  } catch (err) {
    const fallback = {
      query: opts.q,
      vertical: opts.vertical,
      url: "",
      lang: opts.lang,
      country: opts.country,
      detected_features: [],
      features: {},
      organic_results: [],
      people_also_ask: [],
      related_searches: [],
      top_stories: [],
      vertical_results: null,
      result_stats: "",
      response_ms: 0,
      fetched_at: new Date().toISOString(),
      blocked: false,
      error: err instanceof Error ? err.message : String(err),
    } as SerpResult;
    return c.html(serpPage(fallback), 502);
  }
});

// ---- JSON API ----
app.get("/api/health", (c) =>
  c.json({ ok: true, service: "gsearch-worker", verticals: VERTICALS, backend: "cloudflare-browser-rendering" }),
);

app.get("/api/verticals", (c) => c.json({ verticals: VERTICALS }));

app.get("/api/search", async (c) => {
  const opts = readOpts(c);
  if (!opts.q) return c.json({ error: "missing required query parameter: q" }, 400);
  if (!(VERTICALS as readonly string[]).includes(opts.vertical)) {
    return c.json({ error: `unknown vertical: ${opts.vertical}`, verticals: VERTICALS }, 400);
  }
  try {
    const data = await cachedSearch(c, opts);
    const status = data.error ? 502 : 200;
    return c.json(data, status);
  } catch (err) {
    return c.json(
      { error: err instanceof Error ? err.message : String(err), query: opts.q, vertical: opts.vertical },
      502,
    );
  }
});

app.get("/favicon.ico", (c) => c.redirect("https://www.google.com/favicon.ico"));

app.get("/robots.txt", (c) => c.text("User-agent: *\nDisallow: /\n"));

export default app;
