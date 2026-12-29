// Branded download URLs: pc.cinverse.com.ng/releases/download/<tag>/<file>
// The Worker validates against this allowlist, then 302-redirects to the
// matching GitHub Release asset (which also powers auto-update).
const GH_RELEASES = "https://github.com/DavidCyril1/cineverse-desktop/releases/download";
const RELEASE_FILES = {
  "v1.1.1": new Set([
    "Cinverse-Setup-1.1.1-x64.exe",
    "Cinverse-Setup-1.1.1-ia32.exe",
    "Cinverse-Portable-1.1.1-x64.exe",
    "Cinverse-Portable-1.1.1-ia32.exe",
  ]),
  "win7-v1.1.1": new Set(["Cinverse-Setup-Win7-32bit.exe"]),
};
const DL = {
  x64: "/releases/download/v1.1.1/Cinverse-Setup-1.1.1-x64.exe",
  ia32: "/releases/download/v1.1.1/Cinverse-Setup-1.1.1-ia32.exe",
  px64: "/releases/download/v1.1.1/Cinverse-Portable-1.1.1-x64.exe",
  pia32: "/releases/download/v1.1.1/Cinverse-Portable-1.1.1-ia32.exe",
};
const LOGO = `<svg viewBox="0 0 120 120" role="img" aria-label="Cinverse logo"><rect x="6" y="6" width="108" height="108" rx="26" fill="#f4b63f"/><path d="M48 36 L88 60 L48 84 Z" fill="#111318"/></svg>`;
const HTML = `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Download Cinverse for Windows PC</title>
<meta name="description" content="Download Cinverse for Windows PC. Movies, series, live football and downloads in a desktop app for Windows 10/11, 64-bit and 32-bit.">
<link rel="icon" href="https://cinverse.com.ng/cinverse-logo.png">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500;12..96,700;12..96,800&family=Instrument+Sans:wght@400;500;600;700&display=swap" rel="stylesheet">
<style>
:root{--bg:#111318;--panel:#171a21;--panel2:#1c2029;--line:#262b36;--text:#f2f3f5;--muted:#a7adb9;--amber:#f4b63f;--amber2:#ffc95e;--ink:#111318}
*{box-sizing:border-box}html{scroll-behavior:smooth}body{margin:0;background:var(--bg);color:var(--text);font-family:"Instrument Sans",system-ui,-apple-system,"Segoe UI",sans-serif;line-height:1.6;-webkit-font-smoothing:antialiased}
a{color:inherit}.wrap{max-width:1120px;margin:0 auto;padding:0 24px}
h1,h2,h3,.brand{font-family:"Bricolage Grotesque","Instrument Sans",sans-serif;line-height:1.08;letter-spacing:-.01em}
header{border-bottom:1px solid var(--line)}
nav{display:flex;align-items:center;justify-content:space-between;padding:18px 0}
.brand{display:flex;align-items:center;gap:11px;font-weight:800;font-size:21px;text-decoration:none}
.brand svg{width:32px;height:32px;display:block}
.navlinks{display:flex;gap:26px;align-items:center;font-size:15px}
.navlinks a{color:var(--muted);text-decoration:none}.navlinks a:hover{color:var(--text)}
.navdl{background:var(--amber);color:var(--ink)!important;font-weight:700;padding:9px 18px;border-radius:999px}
.navdl:hover{background:var(--amber2)}
.hero{text-align:center;padding:84px 0 56px}
.eyebrow{display:inline-block;border:1px solid var(--line);background:var(--panel);color:var(--muted);border-radius:999px;padding:6px 14px;font-size:13px;font-weight:600;letter-spacing:.06em;text-transform:uppercase}
.eyebrow b{color:var(--amber);font-weight:700}
h1{font-size:clamp(40px,6.4vw,68px);font-weight:800;margin:26px auto 18px;max-width:820px}
h1 .amber{color:var(--amber)}
.lede{color:var(--muted);font-size:19px;max-width:640px;margin:0 auto 34px}
.bigbtn{display:inline-flex;align-items:center;gap:10px;background:var(--amber);color:var(--ink);text-decoration:none;font-weight:700;font-size:18px;padding:17px 38px;border-radius:14px}
.bigbtn:hover{background:var(--amber2)}
.bigbtn svg{width:20px;height:20px}
.hero-meta{color:var(--muted);font-size:14px;margin-top:16px}
.stage{background:#000;border:1px solid var(--line);border-radius:24px;padding:72px 24px 60px;text-align:center;margin:24px 0 0}
.stage svg{width:148px;height:148px}
.stage .word{font-family:"Bricolage Grotesque",sans-serif;font-weight:800;font-size:34px;letter-spacing:.14em;margin-top:26px}
.stage .tag{color:var(--muted);font-size:16px;margin-top:8px}
section{padding:72px 0 8px}
h2{font-size:clamp(28px,4vw,38px);font-weight:800;margin:0 0 12px}
.sect-sub{color:var(--muted);font-size:17px;margin:0 0 36px;max-width:620px}
.features{display:grid;grid-template-columns:repeat(3,1fr);gap:18px}
.feature{background:var(--panel);border:1px solid var(--line);border-radius:18px;padding:28px}
.feature .num{font-family:"Bricolage Grotesque",sans-serif;color:var(--amber);font-weight:800;font-size:15px;letter-spacing:.08em}
.feature h3{font-size:21px;margin:14px 0 8px}
.feature p{color:var(--muted);margin:0;font-size:15.5px}
.rows{border:1px solid var(--line);border-radius:18px;overflow:hidden}
.row{display:flex;align-items:center;justify-content:space-between;gap:20px;padding:24px 28px;background:var(--panel)}
.row+.row{border-top:1px solid var(--line)}
.row h3{font-size:19px;margin:0 0 3px}
.row p{color:var(--muted);margin:0;font-size:14.5px}
.row .actions{display:flex;gap:10px;align-items:center;flex-shrink:0}
.btn{display:inline-block;background:var(--amber);color:var(--ink);text-decoration:none;font-weight:700;padding:12px 24px;border-radius:11px;font-size:15.5px}
.btn:hover{background:var(--amber2)}
.btn.ghost{background:transparent;color:var(--text);border:1px solid var(--line)}
.btn.ghost:hover{border-color:#3a4152;background:var(--panel2)}
.badge{display:inline-block;background:rgba(244,182,63,.14);color:var(--amber);border-radius:999px;padding:2px 10px;font-size:12px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;vertical-align:2px;margin-left:8px}
.two{display:grid;grid-template-columns:1fr 1fr;gap:18px}
.panel{background:var(--panel);border:1px solid var(--line);border-radius:18px;padding:28px}
.panel h3{font-size:20px;margin:0 0 14px}
.panel ul{margin:0;padding-left:19px;color:var(--muted)}
.panel li{margin:6px 0}
.panel p{color:var(--muted);margin:0}
.panel b{color:var(--text)}
.closing{text-align:center;padding:84px 0 76px}
.closing h2{margin-bottom:14px}
.closing p{color:var(--muted);font-size:17px;margin:0 auto 30px;max-width:540px}
footer{border-top:1px solid var(--line);padding:26px 0 34px;color:var(--muted);font-size:14.5px}
.foot{display:flex;justify-content:space-between;flex-wrap:wrap;gap:12px}
footer a{color:var(--muted);text-decoration:none}footer a:hover{color:var(--text)}
@media(max-width:820px){.features{grid-template-columns:1fr}.two{grid-template-columns:1fr}.row{flex-direction:column;align-items:flex-start}.row .actions{flex-wrap:wrap}.hero{padding:56px 0 44px}.stage{padding:52px 20px 44px}.navlinks a.site{display:none}}
</style></head><body>
<header><div class="wrap"><nav>
<a class="brand" href="/">${LOGO}Cinverse</a>
<div class="navlinks"><a class="site" href="https://cinverse.com.ng">Watch online</a><a href="#versions">Versions</a><a class="navdl" href="${DL.x64}">Download</a></div>
</nav></div></header>
<main class="wrap">
<div class="hero">
<span class="eyebrow"><b>New</b> &nbsp;Cinverse for Windows</span>
<h1>Download Cinverse for <span class="amber">Windows PC</span></h1>
<p class="lede">Movies, series, live football and downloads in one desktop app. Sign in with your Cinverse account — your VIP and watchlist come with you.</p>
<a class="bigbtn" href="${DL.x64}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12"/><path d="m6 11 6 6 6-6"/><path d="M4 21h16"/></svg>Download for Windows</a>
<p class="hero-meta">Free · v1.1.1 · Windows 10/11 64-bit · 79 MB · Auto-updates</p>
</div>
<div class="stage">${LOGO}<div class="word">CINVERSE</div><p class="tag">Your cinema, now on your PC.</p></div>
<section>
<h2>Made for the big screen</h2>
<p class="sect-sub">Everything you watch on Cinverse, in an app that lives on your taskbar instead of a browser tab.</p>
<div class="features">
<div class="feature"><span class="num">01</span><h3>Stream movies &amp; series</h3><p>Pick your quality, turn on subtitles and go truly fullscreen — no browser chrome in the way.</p></div>
<div class="feature"><span class="num">02</span><h3>Live football</h3><p>Follow live matches and streams from the same app, without hunting through tabs on match day.</p></div>
<div class="feature"><span class="num">03</span><h3>Real downloads</h3><p>Downloads save straight to your Downloads/Cinverse folder, with progress in the taskbar and a notification when they finish.</p></div>
<div class="feature"><span class="num">04</span><h3>Your account, everywhere</h3><p>Sign in once. VIP plans, watchlist and history carry over from mobile and web.</p></div>
<div class="feature"><span class="num">05</span><h3>Auto-update</h3><p>The app updates itself in the background, so you always run the latest Cinverse.</p></div>
<div class="feature"><span class="num">06</span><h3>Light on your PC</h3><p>One window, remembered size and position, and keyboard shortcuts for back, forward and home.</p></div>
</div>
</section>
<section id="versions">
<h2>Pick your version</h2>
<p class="sect-sub">Not sure which one? Most modern PCs are 64-bit. Portable builds run without installing.</p>
<div class="rows">
<div class="row"><div><h3>Windows 10 / 11 — 64-bit<span class="badge">Recommended</span></h3><p>Setup EXE · v1.1.1 · 79 MB · Auto-update</p></div><div class="actions"><a class="btn" href="${DL.x64}">Download Setup</a><a class="btn ghost" href="${DL.px64}">Portable · 79 MB</a></div></div>
<div class="row"><div><h3>Windows 10 / 11 — 32-bit</h3><p>Setup EXE · v1.1.1 · 73 MB · Auto-update</p></div><div class="actions"><a class="btn" href="${DL.ia32}">Download Setup</a><a class="btn ghost" href="${DL.pia32}">Portable · 73 MB</a></div></div>
</div>
</section>
<section>
<div class="two">
<div class="panel"><h3>System requirements</h3><ul><li>Windows 10 or 11 (64-bit or 32-bit)</li><li>4 GB RAM recommended</li><li>300 MB free disk space</li><li>Internet connection for streaming</li></ul></div>
<div class="panel"><h3>First install note</h3><p>Windows may show a SmartScreen “unknown publisher” warning the first time you run the installer, because Cinverse is not code-signed yet. Choose <b>More info → Run anyway</b> to continue.</p></div>
</div>
</section>
<div class="closing">
<h2>Ready when you are</h2>
<p>Install Cinverse on your PC and pick up right where you left off.</p>
<a class="bigbtn" href="${DL.x64}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12"/><path d="m6 11 6 6 6-6"/><path d="M4 21h16"/></svg>Download Cinverse</a>
<p class="hero-meta">Free · Windows 10/11 · v1.1.1</p>
</div>
</main>
<footer><div class="wrap foot"><span>© Cinverse</span><span><a href="https://cinverse.com.ng">cinverse.com.ng</a> · <a href="#versions">All versions</a></span></div></footer>
</body></html>`;
export default {
  async fetch(request) {
    const url = new URL(request.url);
    if (url.pathname === "/health") return new Response("ok", { headers: { "content-type": "text/plain" } });
    if (url.pathname === "/download") return Response.redirect(new URL(DL.x64, url).toString(), 302);
    if (url.pathname.startsWith("/releases/download/")) {
      const parts = url.pathname.split("/").filter(Boolean);
      let tag = "", file = "";
      try {
        if (parts.length === 4) { tag = decodeURIComponent(parts[2]); file = decodeURIComponent(parts[3]); }
      } catch { /* malformed encoding -> 404 below */ }
      if (RELEASE_FILES[tag]?.has(file)) {
        return Response.redirect(`${GH_RELEASES}/${tag}/${file}`, 302);
      }
      return new Response("Not found", { status: 404, headers: { "content-type": "text/plain" } });
    }
    return new Response(HTML, { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "public, max-age=300" } });
  },
};
