// This module is serialized and executed INSIDE the rendered Google page by
// Browser Rendering (page.evaluate). It must be a single self-contained
// function: no imports, no closures over module scope. The `document` and
// `window` globals below are the real DOM at run time; they are declared as
// `any` only so this file type-checks under the Workers lib (which has no DOM).

declare const document: any;
declare const window: any;

export function extractSerp(vertical: string): any {
  const text = (el: any): string => (el && el.textContent ? el.textContent.trim() : "");
  const attr = (el: any, name: string): string => (el ? el.getAttribute(name) || "" : "");
  const qs = (sel: string, root?: any): any => (root || document).querySelector(sel);
  const qsa = (sel: string, root?: any): any[] =>
    Array.prototype.slice.call((root || document).querySelectorAll(sel));

  const out: any = {
    query: "",
    vertical: vertical || "web",
    detected_features: [],
    features: {},
    organic_results: [],
    people_also_ask: [],
    related_searches: [],
    top_stories: [],
    vertical_results: null,
    result_stats: "",
    blocked: false,
  };

  // Consent / "unusual traffic" interstitial detection.
  const bodyText = document.body ? document.body.innerText : "";
  const pageText = ((document.title || "") + " " + bodyText.slice(0, 400)).toLowerCase();
  out.debug = {
    title: document.title || "",
    url: (window.location && window.location.href) || "",
    sample: bodyText.slice(0, 240),
    has_search: !!qs("#search, #rso, #center_col"),
  };
  if (
    qs('form[action*="consent"]') ||
    qs("#captcha-form") ||
    qs('iframe[src*="recaptcha"]') ||
    /before you continue|unusual traffic|not a robot|verify it.?s you|our systems have detected/.test(pageText)
  ) {
    out.blocked = true;
    return out;
  }

  out.result_stats = text(qs("#result-stats"));

  if (vertical && vertical !== "web") {
    out.vertical_results = extractVertical(vertical);
    out.detected_features.push(vertical + "_results");
    return out;

    function extractVertical(v: string): any {
      // Images: grab thumbnail cards.
      if (v === "images") {
        const images: any[] = [];
        const imgs = qsa("#search img, #islrg img, .islrc img, div[data-id] img");
        for (const img of imgs) {
          const src = img.src || attr(img, "data-src");
          if (!src) continue;
          const a = img.closest ? img.closest("a") : null;
          images.push({
            position: images.length + 1,
            title: attr(img, "alt"),
            thumbnail: src,
            width: img.naturalWidth || Number(attr(img, "width")) || null,
            height: img.naturalHeight || Number(attr(img, "height")) || null,
            source: a ? a.href : "",
          });
          if (images.length >= 60) break;
        }
        return { images, count: images.length };
      }
      // News: article cards.
      if (v === "news") {
        const articles: any[] = [];
        const cards = qsa("a.WlydOe, div.SoaBEf a, g-card a, div.MgUUmf");
        const seen: any = {};
        for (const a of cards) {
          const href = a.href || (a.closest && a.closest("a") ? a.closest("a").href : "");
          if (!href || seen[href]) continue;
          const root = a.closest ? a.closest("div.SoaBEf, div.MkXWrd, g-card, div") : a;
          const title = text(qs('div[role="heading"], .n0jPhd, .mCBkyc, .JheGif', root)) || text(a);
          if (!title) continue;
          seen[href] = 1;
          articles.push({
            position: articles.length + 1,
            title,
            url: href,
            source: text(qs(".MgUUmf, .NUnG9d, .CEMjEf", root)),
            date: text(qs(".OSrXXb, .rbYSKb, time", root)),
            snippet: text(qs(".GI74Re, .Y3v8qd", root)),
          });
          if (articles.length >= 30) break;
        }
        return { articles, count: articles.length };
      }
      // Shopping: product cards.
      if (v === "shopping") {
        const products: any[] = [];
        const cards = qsa(".sh-dgr__content, .i0X6df, .KZmu8e, .xcR77");
        for (const root of cards) {
          const title = text(qs(".tAxDx, .Xjkr3b, .EI11Pd, h3, h4", root));
          if (!title) continue;
          const a = qs("a", root);
          products.push({
            position: products.length + 1,
            title,
            url: a ? a.href : "",
            price: text(qs(".a8Pemb, .kHxwFf, .QIrs8", root)),
            store: text(qs(".aULzUe, .IuHnof, .mFXw5c", root)),
            rating: text(qs(".Rsc7Yb, .QIrs8 span", root)),
          });
          if (products.length >= 40) break;
        }
        return { products, count: products.length };
      }
      // Videos and books fall back to the generic title/url/snippet shape.
      const items = extractGenericResults();
      const key = v === "videos" ? "videos" : v === "books" ? "books" : "items";
      const wrap: any = { count: items.length };
      wrap[key] = items;
      return wrap;
    }
  }

  // ---- web vertical ----
  out.organic_results = extractGenericResults();

  // Knowledge panel (right rail or inline).
  const kpRoot = qs(".kp-wholepage, .kp-blk, .knowledge-panel, .I6TXqe, div[role='complementary']");
  if (kpRoot) {
    const title = text(qs('[data-attrid="title"], .qrShPb, .SPZz6b h2, h2', kpRoot));
    const subtitle = text(qs('[data-attrid="subtitle"], .wwUB2c, .yxAsKe', kpRoot));
    const description = text(qs(".kno-rdesc span, .PZPZlf, .yxAsKe span", kpRoot));
    const attrs: any[] = [];
    const rows = qsa('.rVusze, .wDYxhc[data-attrid], .w8qArf', kpRoot);
    for (const r of rows) {
      const label = text(qs(".w8qArf, .fl", r));
      const value = text(qs(".LrzXr, .kno-fv", r)) || text(r);
      if (label && value && label !== value) attrs.push({ label: label.replace(/:$/, ""), value });
      if (attrs.length >= 12) break;
    }
    if (title || description) {
      out.features.knowledge_panel = { title, subtitle, description, attributes: attrs };
    }
  }

  // Weather card.
  const wob = qs("#wob_wc");
  if (wob) {
    out.features.weather = {
      location: text(qs("#wob_loc")),
      temperature_c: text(qs("#wob_tm")),
      condition: text(qs("#wob_dc")),
      precipitation: text(qs("#wob_pp")),
      humidity: text(qs("#wob_hm")),
      wind: text(qs("#wob_ws")),
    };
  }

  // Featured snippet / answer box.
  const fs = qs(".xpdopen .hgKElc, .ifM9O .hgKElc, .LGOjhe, .wDYxhc .IZ6rdc");
  if (fs && text(fs).length > 20) {
    out.features.featured_snippet = { text: text(fs) };
  }

  // Calculator.
  const calc = qs("#cwos, .vk_gy.vk_sh, .qv3Wpe");
  if (calc) {
    const expr = text(qs("#cwles, .vUGUtc"));
    const value = text(qs("#cwos, .qv3Wpe"));
    if (value) out.features.calculator = { expression: expr, result: value };
  }

  // Dictionary.
  const dict = qs(".lr_dct_ent, [data-dobid='dfn']");
  if (dict) {
    out.features.dictionary = {
      word: text(qs(".DgZBFd, .Vebd5d, h3", dict.closest ? dict.closest(".lr_dct_ent") || dict : dict)),
      definition: text(qs("[data-dobid='dfn'], .LTKOO")),
    };
  }

  // People Also Ask.
  const paaSeen: any = {};
  const paaNodes = qsa(
    ".related-question-pair, div[jsname='Cpkphb'], div[data-q], .cbphWd, .iDjcJe",
  );
  for (const node of paaNodes) {
    let q = attr(node, "data-q");
    if (!q) q = text(qs("[role='heading'], .CSkcDe, .iDjcJe", node)) || text(node);
    q = (q || "").trim();
    if (q && q.length > 4 && q.length < 200 && !paaSeen[q]) {
      paaSeen[q] = 1;
      out.people_also_ask.push({ question: q });
    }
    if (out.people_also_ask.length >= 10) break;
  }

  // Related searches.
  const relSeen: any = {};
  const relNodes = qsa("#bres a, .k8XOCe, .s75CSd, a.ngTNl, .EASEnb a, .AuVD a");
  for (const a of relNodes) {
    const t = text(a);
    if (t && t.length > 1 && t.length < 80 && !relSeen[t]) {
      relSeen[t] = 1;
      out.related_searches.push(t);
    }
    if (out.related_searches.length >= 12) break;
  }

  // Top stories.
  const tsNodes = qsa("g-section-with-header a, .JJZKK a, div.IJl0Z a");
  const tsSeen: any = {};
  for (const a of tsNodes) {
    const href = a.href;
    if (!href || tsSeen[href]) continue;
    const root = a.closest ? a.closest("div") : a;
    const title = text(qs('[role="heading"], .mCBkyc, .nDgy9d', root));
    if (!title) continue;
    tsSeen[href] = 1;
    out.top_stories.push({
      title,
      source: text(qs(".CEMjEf, .MgUUmf", root)),
      url: href,
    });
    if (out.top_stories.length >= 6) break;
  }

  out.detected_features = Object.keys(out.features);
  if (out.organic_results.length) out.detected_features.push("organic_results");
  if (out.people_also_ask.length) out.detected_features.push("people_also_ask");
  if (out.top_stories.length) out.detected_features.push("top_stories");

  return out;

  // ---- helpers (hoisted) ----
  function extractGenericResults(): any[] {
    const results: any[] = [];
    const seen: any = {};
    const heads = qsa("#search a h3, #rso a h3, .tF2Cxc a h3, #main a h3");
    for (const h3 of heads) {
      const a = h3.closest ? h3.closest("a") : null;
      if (!a) continue;
      const href = a.href;
      if (!href || seen[href]) continue;
      if (/(google|gstatic|youtube\.com\/redirect)\.com\/(search|preferences|setprefs|imgres|url|aclk)/.test(href)) continue;
      if (href.indexOf("https://www.google.com/search") === 0) continue;
      const container =
        (a.closest && a.closest("div.g, div.MjjYud, div.tF2Cxc, div.N54PNb")) || a.parentElement;
      let snippet = "";
      if (container) {
        const sn = qs(".VwiC3b, .yXK7lf, .lEBKkf, div[data-sncf], .Uroaid, .s3v9rd", container);
        snippet = text(sn);
      }
      const cite = container ? qs("cite", container) : null;
      seen[href] = 1;
      results.push({
        position: results.length + 1,
        title: text(h3),
        url: href,
        displayed_url: text(cite),
        snippet,
      });
      if (results.length >= 30) break;
    }
    return results;
  }
}
