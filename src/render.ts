import puppeteer from "@cloudflare/puppeteer";
import type { BrowserWorker } from "@cloudflare/puppeteer";
import { extractSerp } from "./extract";
import type { SearchOpts, SerpResult } from "./types";

const USER_AGENT =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36";

const TBM: Record<string, string> = {
  images: "isch",
  videos: "vid",
  news: "nws",
  shopping: "shop",
  books: "bks",
};

export function buildSearchUrl(opts: SearchOpts): string {
  const p = new URLSearchParams({
    q: opts.q,
    hl: opts.lang,
    gl: opts.country,
    pws: "0",
  });
  const tbm = TBM[opts.vertical];
  if (tbm) p.set("tbm", tbm);
  if (opts.vertical === "web") p.set("num", "10");
  return "https://www.google.com/search?" + p.toString();
}

// A persisted-consent cookie value that skips the EU "before you continue"
// interstitial for a fresh session, the same trick the persistent profile gives
// the local gsearch after one manual accept.
const CONSENT_COOKIES = [
  { name: "CONSENT", value: "YES+cb", domain: ".google.com", path: "/" },
  { name: "SOCS", value: "CAESEwgDEgk0ODE3Nzk3MjQaAmVuIAEaBgiA_LyaBg", domain: ".google.com", path: "/" },
];

// Reuse an idle Browser Rendering session when one is free, so bursts of
// requests do not trip the "new browser per minute" limit. Falls back to a
// fresh launch when nothing is reusable.
async function acquireBrowser(binding: BrowserWorker) {
  try {
    const sessions = await puppeteer.sessions(binding);
    const free = sessions.find((s) => !s.connectionId);
    if (free) {
      try {
        return await puppeteer.connect(binding, free.sessionId);
      } catch {
        // fall through to a fresh launch
      }
    }
  } catch {
    // sessions() may be unavailable; just launch
  }
  return puppeteer.launch(binding);
}

export async function runSearch(binding: BrowserWorker, opts: SearchOpts): Promise<SerpResult> {
  const t0 = Date.now();
  const url = buildSearchUrl(opts);
  const browser = await acquireBrowser(binding);
  let page: any;
  try {
    page = await browser.newPage();
    await page.setUserAgent(USER_AGENT);
    await page.setViewport({ width: 1280, height: 1400, deviceScaleFactor: 1 });
    await page.setCookie(...CONSENT_COOKIES);
    await page.goto(url, { waitUntil: "domcontentloaded", timeout: 30000 });
    await page
      .waitForSelector('#search, #rso, #center_col, #main, form[action*="consent"], #captcha-form', {
        timeout: 8000,
      })
      .catch(() => {});
    const data = (await page.evaluate(extractSerp, opts.vertical)) as SerpResult;
    data.query = opts.q;
    data.vertical = opts.vertical;
    data.lang = opts.lang;
    data.country = opts.country;
    data.url = url;
    data.response_ms = Date.now() - t0;
    data.fetched_at = new Date().toISOString();
    return data;
  } finally {
    // Close the page but keep the browser alive (disconnect, not close) so the
    // next request can reconnect to this session.
    if (page) await page.close().catch(() => {});
    await browser.disconnect().catch(() => {});
  }
}
