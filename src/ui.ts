import type { SerpResult, Vertical } from "./types";

function esc(s: unknown): string {
  return String(s == null ? "" : s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function attrEsc(s: unknown): string {
  return esc(s);
}

const LOGO_LARGE = "https://www.google.com/images/branding/googlelogo/2x/googlelogo_color_272x92dp.png";
const LOGO_SMALL = "https://www.google.com/images/branding/googlelogo/1x/googlelogo_color_92x30dp.png";

const ICON_SEARCH = `<svg focusable="false" viewBox="0 0 24 24" width="20" height="20"><path fill="#9aa0a6" d="M15.5 14h-.79l-.28-.27a6.5 6.5 0 0 0 1.48-5.34c-.47-2.78-2.79-5-5.59-5.34a6.505 6.505 0 0 0-7.27 7.27c.34 2.8 2.56 5.12 5.34 5.59a6.5 6.5 0 0 0 5.34-1.48l.27.28v.79l4.25 4.25c.41.41 1.08.41 1.49 0 .41-.41.41-1.08 0-1.49L15.5 14zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/></svg>`;
const ICON_MIC = `<svg viewBox="0 0 24 24" width="24" height="24"><path fill="#4285f4" d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3z"/><path fill="#34a853" d="M11 18.08h2V21h-2z"/><path fill="#fbbc05" d="M7.05 16.87C5.78 15.59 5 13.83 5 12H3c0 2.42 1.03 4.59 2.67 6.12L7.05 16.87z"/><path fill="#ea4335" d="M12 16.91c-2.76 0-5.13-1.65-6.2-4.02l-.01.01.01-.01H3c1.07 2.92 3.66 5.07 6.79 5.49V21h2v-2.62c3.13-.42 5.72-2.57 6.79-5.49h-2.59C16.13 15.26 14.76 16.91 12 16.91z"/></svg>`;
const ICON_LENS = `<svg viewBox="0 0 192 192" width="24" height="24"><circle cx="96" cy="96" r="20" fill="#4285f4"/><path fill="#34a853" d="M96 36a60 60 0 0 1 60 60h-24a36 36 0 0 0-36-36z"/><path fill="#ea4335" d="M36 96a60 60 0 0 1 60-60v24a36 36 0 0 0-36 36z"/><path fill="#fbbc05" d="M96 156a60 60 0 0 1-60-60h24a36 36 0 0 0 36 36z"/><path fill="#4285f4" d="M96 156v-24a36 36 0 0 0 36-36h24a60 60 0 0 1-60 60z"/></svg>`;
const ICON_APPS = `<svg focusable="false" viewBox="0 0 24 24" width="24" height="24"><path fill="#5f6368" d="M6 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm6-8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm6-8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z"/></svg>`;

const TABS: { label: string; vertical: Vertical | "all" }[] = [
  { label: "All", vertical: "all" },
  { label: "Images", vertical: "images" },
  { label: "Videos", vertical: "videos" },
  { label: "News", vertical: "news" },
  { label: "Shopping", vertical: "shopping" },
  { label: "Books", vertical: "books" },
];

const BASE_CSS = `
*{box-sizing:border-box}
html,body{margin:0;padding:0}
body{font-family:arial,sans-serif;color:#202124;-webkit-font-smoothing:antialiased}
a{text-decoration:none;color:inherit}
a:hover{text-decoration:underline}
.hidden{display:none}
`;

// ---------------------------------------------------------------- home page
const HOME_CSS = `
body.home{display:flex;flex-direction:column;min-height:100vh}
.home-top{display:flex;justify-content:flex-end;align-items:center;height:60px;padding:0 15px;font-size:13px}
.home-top a{color:#000;padding:0 8px;line-height:24px}
.home-top .ht-right{display:flex;align-items:center;gap:10px}
.home-top .apps-btn{width:40px;height:40px;border-radius:50%;display:flex;align-items:center;justify-content:center}
.home-top .apps-btn:hover{background:#f1f3f4}
.home-top .signin{background:#1a73e8;color:#fff;font-weight:500;padding:9px 23px;border-radius:4px}
.home-top .signin:hover{background:#1b66c9;text-decoration:none;box-shadow:0 1px 2px rgba(0,0,0,.3)}
.home-main{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;padding-top:max(20vh,150px)}
.home-logo{width:272px;max-width:90vw;height:auto;margin-bottom:25px}
.searchbox{width:100%;max-width:584px;padding:0 20px}
.sb-wrap{display:flex;align-items:center;height:44px;border:1px solid #dfe1e5;border-radius:24px;padding:0 14px;box-shadow:none}
.sb-wrap:hover,.sb-wrap:focus-within{box-shadow:0 1px 6px rgba(32,33,36,.28);border-color:rgba(223,225,229,0)}
.sb-wrap .sb-search{display:flex;margin-right:13px}
.sb-wrap input{flex:1;border:none;outline:none;font-size:16px;height:34px;background:transparent}
.sb-icons{display:flex;align-items:center;gap:18px;margin-left:10px;cursor:pointer}
.sb-buttons{display:flex;justify-content:center;gap:11px;margin-top:29px}
.sb-buttons button{background:#f8f9fa;border:1px solid #f8f9fa;border-radius:4px;color:#3c4043;font-size:14px;height:36px;padding:0 16px;cursor:pointer}
.sb-buttons button:hover{box-shadow:0 1px 1px rgba(0,0,0,.1);border-color:#dadce0}
.home-lang{margin-top:30px;font-size:13px;color:#4d5156;text-align:center}
.home-lang a{color:#1a0dab}
.home-footer{background:#f2f2f2;color:#70757a;font-size:14px}
.home-footer .hf-country{padding:15px 30px;border-bottom:1px solid #dadce0}
.home-footer .hf-row{display:flex;justify-content:space-between;flex-wrap:wrap;padding:0 15px}
.home-footer .hf-row a{padding:15px 12px;display:inline-block;color:#70757a}
`;

// ---------------------------------------------------------------- serp page
const SERP_CSS = `
body.serp{font-size:14px}
.serp-header{position:sticky;top:0;background:#fff;z-index:10;border-bottom:1px solid #ebebeb}
.serp-head-inner{display:flex;align-items:center;padding:26px 0 0 0;gap:0}
.serp-logo{margin:0 28px 0 28px;display:flex;align-items:center;padding-bottom:6px}
.serp-logo img{width:92px;height:30px}
.serp-form{flex:0 1 692px;max-width:692px}
.ss-wrap{display:flex;align-items:center;height:44px;border:1px solid #dfe1e5;border-radius:24px;padding:0 8px 0 16px}
.ss-wrap:hover,.ss-wrap:focus-within{box-shadow:0 1px 6px rgba(32,33,36,.28);border-color:rgba(223,225,229,0)}
.ss-wrap input{flex:1;border:none;outline:none;font-size:16px;height:34px;background:transparent}
.ss-icons{display:flex;align-items:center;gap:14px;padding-left:8px}
.ss-icons .div{width:1px;height:24px;background:#dadce0;margin:0 4px}
.ss-search-btn{background:none;border:none;cursor:pointer;display:flex;padding:8px}
.serp-head-right{margin-left:auto;display:flex;align-items:center;gap:10px;padding:0 28px}
.serp-head-right .apps-btn{width:40px;height:40px;border-radius:50%;display:flex;align-items:center;justify-content:center}
.serp-head-right .apps-btn:hover{background:#f1f3f4}
.serp-head-right .avatar{width:32px;height:32px;border-radius:50%;background:#1a73e8;color:#fff;display:flex;align-items:center;justify-content:center;font-weight:500}
.serp-tabs{display:flex;align-items:center;gap:0;padding:0 0 0 150px;margin-top:13px;font-size:13px;color:#5f6368}
.serp-tabs a{display:flex;align-items:center;gap:6px;padding:0 12px 12px;color:#5f6368;border-bottom:3px solid transparent;margin-bottom:-1px}
.serp-tabs a:hover{text-decoration:none;color:#202124}
.serp-tabs a.active{color:#1a73e8;border-bottom-color:#1a73e8}
.serp-body{display:flex;gap:40px;padding:20px 0 0 150px;max-width:1200px}
.serp-main{max-width:652px;flex:1}
.serp-side{width:372px;flex-shrink:0}
.result-stats{color:#70757a;font-size:13px;margin-bottom:18px}
.result{margin-bottom:26px;max-width:600px}
.result .r-head{display:flex;align-items:center;gap:12px;margin-bottom:3px}
.result .r-fav{width:26px;height:26px;border:1px solid #ecedef;border-radius:50%;display:flex;align-items:center;justify-content:center;overflow:hidden;background:#fff;flex-shrink:0}
.result .r-fav img{width:18px;height:18px}
.result .r-site{display:flex;flex-direction:column;line-height:18px;overflow:hidden}
.result .r-site .r-name{font-size:14px;color:#202124}
.result .r-site .r-url{font-size:12px;color:#4d5156;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.result h3{font-size:20px;line-height:1.3;font-weight:400;margin:0;color:#1a0dab}
.result a:hover h3{text-decoration:underline}
.result .r-snippet{color:#4d5156;font-size:14px;line-height:1.58;margin-top:3px}
.paa{border:1px solid #dadce0;border-radius:8px;margin-bottom:26px;max-width:600px;overflow:hidden}
.paa-title{font-size:20px;font-weight:400;padding:14px 16px 6px}
.paa-item{border-top:1px solid #ebebeb;padding:14px 16px;display:flex;justify-content:space-between;align-items:center;color:#202124;cursor:pointer}
.paa-item:first-of-type{border-top:none}
.paa-item:hover{background:#f8f9fa}
.related{margin:30px 0;max-width:600px}
.related-title{font-size:20px;font-weight:400;margin-bottom:14px}
.related-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.related-pill{display:flex;align-items:center;gap:12px;background:#f1f3f4;border-radius:999px;padding:10px 16px;color:#202124}
.related-pill:hover{background:#e8eaed;text-decoration:none}
.kp{border:1px solid #dadce0;border-radius:12px;padding:20px;margin-bottom:16px}
.kp .kp-title{font-size:24px;font-weight:400}
.kp .kp-sub{color:#70757a;font-size:14px;margin-bottom:8px}
.kp .kp-desc{font-size:14px;line-height:1.6;color:#202124;margin:8px 0}
.kp .kp-attr{display:flex;gap:6px;font-size:14px;padding:4px 0;line-height:1.5}
.kp .kp-attr .k{color:#202124;font-weight:700}
.weather-card{border:1px solid #dadce0;border-radius:12px;padding:18px;margin-bottom:16px}
.weather-card .w-loc{font-size:22px}
.weather-card .w-temp{font-size:44px;font-weight:400}
.weather-card .w-cond{color:#70757a}
.feature-card{border:1px solid #dadce0;border-radius:12px;padding:18px 20px;margin-bottom:24px;max-width:600px}
.feature-card .fc-label{color:#70757a;font-size:12px;text-transform:uppercase;letter-spacing:.5px;margin-bottom:6px}
.feature-card .fc-main{font-size:24px;font-weight:400}
.calc{font-size:34px;font-weight:400}
.calc .expr{font-size:16px;color:#70757a}
.images-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:14px;max-width:1000px}
.images-grid .img-card{display:block}
.images-grid .img-card .thumb{width:100%;height:140px;object-fit:cover;border-radius:8px;background:#f1f3f4}
.images-grid .img-card .cap{font-size:12px;color:#202124;margin-top:6px;line-height:1.4;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}
.images-grid .img-card .src{font-size:12px;color:#70757a}
.vlist{max-width:652px}
.vlist .vitem{display:flex;gap:16px;margin-bottom:22px}
.vlist .vitem .vthumb{width:160px;height:90px;border-radius:8px;object-fit:cover;background:#f1f3f4;flex-shrink:0}
.vlist .vitem h3{font-size:18px;font-weight:400;color:#1a0dab;margin:0 0 4px}
.vlist .vitem .vmeta{color:#70757a;font-size:13px}
.products-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:16px;max-width:1000px}
.product{border:1px solid #eb;border:1px solid #ebebeb;border-radius:8px;padding:14px}
.product .p-title{font-size:14px;line-height:1.4;color:#202124;margin-bottom:8px;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}
.product .p-price{font-size:18px;color:#202124}
.product .p-store{font-size:12px;color:#70757a;margin-top:4px}
.notice{border:1px solid #fde293;background:#fef7e0;color:#5f4b00;border-radius:8px;padding:18px 20px;max-width:600px;line-height:1.6}
.notice code{background:#fff5d6;padding:1px 5px;border-radius:4px;font-size:13px}
.serp-footer{background:#f2f2f2;color:#70757a;font-size:14px;margin-top:40px}
.serp-footer .sf-row{padding:0 24px;display:flex;flex-wrap:wrap;border-top:1px solid #dadce0}
.serp-footer .sf-row a{padding:14px 12px;color:#70757a}
@media(max-width:900px){
  .serp-tabs,.serp-body{padding-left:20px}
  .serp-side{display:none}
  .serp-logo{margin-left:14px}
}
`;

function layout(title: string, bodyClass: string, css: string, body: string): string {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<link rel="icon" href="https://www.google.com/favicon.ico">
<style>${BASE_CSS}${css}</style>
</head>
<body class="${bodyClass}">
${body}
</body>
</html>`;
}

export function homePage(): string {
  const body = `
<header class="home-top">
  <a href="https://about.google">About</a>
  <a href="https://store.google.com">Store</a>
  <div class="ht-right">
    <a href="/search?q=gmail">Gmail</a>
    <a href="/search?q=images&vertical=images">Images</a>
    <span class="apps-btn" title="Google apps">${ICON_APPS}</span>
    <a class="signin" href="/">Sign in</a>
  </div>
</header>
<main class="home-main">
  <img class="home-logo" src="${LOGO_LARGE}" alt="Google">
  <form class="searchbox" action="/search" method="get" role="search">
    <div class="sb-wrap">
      <span class="sb-search">${ICON_SEARCH}</span>
      <input type="text" name="q" autocomplete="off" autofocus aria-label="Search" autocapitalize="off" spellcheck="false">
      <div class="sb-icons">${ICON_MIC}${ICON_LENS}</div>
    </div>
    <div class="sb-buttons">
      <button type="submit">Google Search</button>
      <button type="submit" name="lucky" value="1">I'm Feeling Lucky</button>
    </div>
  </form>
  <div class="home-lang">Google offered in: <a href="/">Tiếng Việt</a></div>
</main>
<footer class="home-footer">
  <div class="hf-country">Vietnam</div>
  <div class="hf-row">
    <div>
      <a href="https://ads.google.com">Advertising</a>
      <a href="https://business.google.com">Business</a>
      <a href="/search?q=how+search+works">How Search works</a>
    </div>
    <div>
      <a href="https://policies.google.com/privacy">Privacy</a>
      <a href="https://policies.google.com/terms">Terms</a>
      <a href="/">Settings</a>
    </div>
  </div>
</footer>`;
  return layout("Google", "home", HOME_CSS, body);
}

function favicon(url: string): string {
  try {
    const host = new URL(url).hostname;
    return `https://www.google.com/s2/favicons?domain=${encodeURIComponent(host)}&sz=64`;
  } catch {
    return "https://www.google.com/favicon.ico";
  }
}

function prettyUrl(displayed: string, url: string): string {
  if (displayed) return displayed;
  try {
    const u = new URL(url);
    const parts = u.pathname.split("/").filter(Boolean);
    const crumb = parts.length ? " › " + parts.slice(0, 3).join(" › ") : "";
    return u.hostname.replace(/^www\./, "") + crumb;
  } catch {
    return url;
  }
}

function siteName(url: string): string {
  try {
    const host = new URL(url).hostname.replace(/^www\./, "");
    const base = host.split(".")[0];
    return base.charAt(0).toUpperCase() + base.slice(1);
  } catch {
    return url;
  }
}

function organicHtml(r: SerpResult): string {
  return r.organic_results
    .map(
      (o) => `
<div class="result">
  <div class="r-head">
    <span class="r-fav"><img src="${attrEsc(favicon(o.url))}" alt="" loading="lazy"></span>
    <div class="r-site">
      <span class="r-name">${esc(siteName(o.url))}</span>
      <span class="r-url">${esc(prettyUrl(o.displayed_url, o.url))}</span>
    </div>
  </div>
  <a href="${attrEsc(o.url)}"><h3>${esc(o.title)}</h3></a>
  <div class="r-snippet">${esc(o.snippet)}</div>
</div>`,
    )
    .join("");
}

function featuresHtml(r: SerpResult): string {
  let html = "";
  const f = r.features as any;
  if (f.weather) {
    html += `<div class="weather-card">
      <div class="w-loc">${esc(f.weather.location)}</div>
      <div class="w-temp">${esc(f.weather.temperature_c)}&deg;C</div>
      <div class="w-cond">${esc(f.weather.condition)}</div>
    </div>`;
  }
  if (f.calculator) {
    html += `<div class="feature-card"><div class="fc-label">Calculator</div>
      <div class="calc"><div class="expr">${esc(f.calculator.expression)}</div>${esc(f.calculator.result)}</div></div>`;
  }
  if (f.dictionary) {
    html += `<div class="feature-card"><div class="fc-label">Dictionary</div>
      <div class="fc-main">${esc(f.dictionary.word)}</div>
      <div class="r-snippet">${esc(f.dictionary.definition)}</div></div>`;
  }
  if (f.featured_snippet) {
    html += `<div class="feature-card"><div class="fc-label">Featured snippet</div>
      <div class="r-snippet" style="font-size:15px">${esc(f.featured_snippet.text)}</div></div>`;
  }
  return html;
}

function paaHtml(r: SerpResult): string {
  if (!r.people_also_ask.length) return "";
  const items = r.people_also_ask
    .map(
      (p) => `<div class="paa-item"><span>${esc(p.question)}</span><span style="color:#5f6368">&#9662;</span></div>`,
    )
    .join("");
  return `<div class="paa"><div class="paa-title">People also ask</div>${items}</div>`;
}

function relatedHtml(r: SerpResult): string {
  if (!r.related_searches.length) return "";
  const pills = r.related_searches
    .map(
      (t) =>
        `<a class="related-pill" href="/search?q=${encodeURIComponent(t)}"><span>${ICON_SEARCH}</span><b style="font-weight:500">${esc(t)}</b></a>`,
    )
    .join("");
  return `<div class="related"><div class="related-title">Related searches</div><div class="related-grid">${pills}</div></div>`;
}

function knowledgePanelHtml(r: SerpResult): string {
  const kp = (r.features as any).knowledge_panel;
  if (!kp) return "";
  const attrs = (kp.attributes || [])
    .map((a: any) => `<div class="kp-attr"><span class="k">${esc(a.label)}:</span><span>${esc(a.value)}</span></div>`)
    .join("");
  return `<div class="kp">
    <div class="kp-title">${esc(kp.title)}</div>
    ${kp.subtitle ? `<div class="kp-sub">${esc(kp.subtitle)}</div>` : ""}
    ${kp.description ? `<div class="kp-desc">${esc(kp.description)}</div>` : ""}
    ${attrs}
  </div>`;
}

function verticalHtml(r: SerpResult): string {
  const vr = r.vertical_results as any;
  if (!vr) return `<div class="notice">No results for this vertical.</div>`;
  if (r.vertical === "images" && vr.images) {
    return `<div class="images-grid">${vr.images
      .map(
        (im: any) => `<a class="img-card" href="${attrEsc(im.source || "#")}">
        <img class="thumb" src="${attrEsc(im.thumbnail)}" alt="" loading="lazy">
        <div class="cap">${esc(im.title)}</div>
      </a>`,
      )
      .join("")}</div>`;
  }
  if (r.vertical === "news" && vr.articles) {
    return `<div class="vlist">${vr.articles
      .map(
        (a: any) => `<div class="result"><div class="r-head"><span class="r-fav"><img src="${attrEsc(favicon(a.url))}" alt=""></span><div class="r-site"><span class="r-name">${esc(a.source)}</span></div></div>
        <a href="${attrEsc(a.url)}"><h3>${esc(a.title)}</h3></a>
        <div class="r-snippet">${esc(a.snippet)} ${a.date ? `<span style="color:#70757a"> &middot; ${esc(a.date)}</span>` : ""}</div></div>`,
      )
      .join("")}</div>`;
  }
  if (r.vertical === "shopping" && vr.products) {
    return `<div class="products-grid">${vr.products
      .map(
        (p: any) => `<a class="product" href="${attrEsc(p.url || "#")}">
        <div class="p-title">${esc(p.title)}</div>
        <div class="p-price">${esc(p.price)}</div>
        <div class="p-store">${esc(p.store)}</div>
      </a>`,
      )
      .join("")}</div>`;
  }
  const items = vr.videos || vr.books || vr.items || [];
  if (items.length) {
    return `<div class="vlist">${items
      .map(
        (it: any) => `<div class="result"><a href="${attrEsc(it.url)}"><h3>${esc(it.title)}</h3></a>
        <div class="r-url" style="color:#4d5156">${esc(prettyUrl(it.displayed_url, it.url))}</div>
        <div class="r-snippet">${esc(it.snippet)}</div></div>`,
      )
      .join("")}</div>`;
  }
  return `<div class="notice">No results for this vertical.</div>`;
}

export function serpPage(r: SerpResult): string {
  const q = r.query;
  const activeVertical = r.vertical;
  const tabs = TABS.map((t) => {
    const isActive = t.vertical === "all" ? activeVertical === "web" : activeVertical === t.vertical;
    const href =
      t.vertical === "all"
        ? `/search?q=${encodeURIComponent(q)}`
        : `/search?q=${encodeURIComponent(q)}&vertical=${t.vertical}`;
    return `<a class="${isActive ? "active" : ""}" href="${href}">${esc(t.label)}</a>`;
  }).join("");

  let main = "";
  if (r.error) {
    main = `<div class="notice"><b>The search backend hit an error.</b><br>${esc(r.error)}<br><br>
      This worker renders google.com through Cloudflare Browser Rendering. If the binding is not enabled on the account, or Google served a verification page, the render fails here.</div>`;
  } else if (r.blocked) {
    main = `<div class="notice"><b>Google returned a consent or verification page.</b><br>
      Automated requests from datacenter IP ranges are often challenged. The Python <code>gsearch</code> solves this with a persistent profile after one manual CAPTCHA solve; an edge worker cannot do that interactively. Try again shortly, or run the local CLI for this query.</div>`;
  } else if (activeVertical !== "web") {
    main = verticalHtml(r);
  } else {
    main =
      `<div class="result-stats">${esc(r.result_stats || `About ${r.organic_results.length} results`)} (${(r.response_ms / 1000).toFixed(2)} seconds)</div>` +
      featuresHtml(r) +
      organicHtml(r) +
      paaHtml(r) +
      relatedHtml(r);
    if (!r.organic_results.length && !Object.keys(r.features).length) {
      main += `<div class="notice">No structured results were extracted from the page. Google may have served a layout the extractor did not recognise.</div>`;
    }
  }

  const side = activeVertical === "web" ? knowledgePanelHtml(r) : "";

  const body = `
<header class="serp-header">
  <div class="serp-head-inner">
    <a class="serp-logo" href="/"><img src="${LOGO_SMALL}" alt="Google"></a>
    <form class="serp-form" action="/search" method="get" role="search">
      <div class="ss-wrap">
        <input type="text" name="q" value="${attrEsc(q)}" autocomplete="off" aria-label="Search">
        ${r.vertical !== "web" ? `<input type="hidden" name="vertical" value="${attrEsc(r.vertical)}">` : ""}
        <div class="ss-icons">
          <span style="cursor:pointer">${ICON_MIC}</span>
          <span style="cursor:pointer">${ICON_LENS}</span>
          <span class="div"></span>
          <button class="ss-search-btn" type="submit" aria-label="Search">${ICON_SEARCH}</button>
        </div>
      </div>
    </form>
    <div class="serp-head-right">
      <span class="apps-btn">${ICON_APPS}</span>
      <span class="avatar">G</span>
    </div>
  </div>
  <nav class="serp-tabs">${tabs}</nav>
</header>
<div class="serp-body">
  <div class="serp-main">${main}</div>
  ${side ? `<aside class="serp-side">${side}</aside>` : ""}
</div>
<footer class="serp-footer">
  <div class="sf-row">
    <a href="/">Help</a><a href="/">Send feedback</a><a href="https://policies.google.com/privacy">Privacy</a><a href="https://policies.google.com/terms">Terms</a>
  </div>
</footer>`;
  return layout(`${q} - Google Search`, "serp", SERP_CSS, body);
}
