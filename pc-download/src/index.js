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
  win7: "/releases/download/win7-v1.1.1/Cinverse-Setup-Win7-32bit.exe",
  px64: "/releases/download/v1.1.1/Cinverse-Portable-1.1.1-x64.exe",
  pia32: "/releases/download/v1.1.1/Cinverse-Portable-1.1.1-ia32.exe",
};
const HTML = `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Cinverse for PC — Download for Windows</title>
<meta name="description" content="Download Cinverse for Windows PC. Movies, series, live football and downloads in a fast desktop app. Windows 10/11 and Windows 7 versions.">
<link rel="icon" href="https://cinverse.com.ng/cinverse-logo.png">
<style>
*{box-sizing:border-box;margin:0}body{font-family:Inter,system-ui,Segoe UI,Roboto,Arial,sans-serif;background:#07090f;color:#f4f6fb;overflow-x:hidden}
a{color:inherit;text-decoration:none}.wrap{max-width:1180px;margin:auto;padding:0 24px}
nav{display:flex;justify-content:space-between;align-items:center;padding:20px 0}
.logo{display:flex;gap:12px;align-items:center;font-weight:900;font-size:24px;letter-spacing:.5px}
.logo img{width:44px;height:44px;border-radius:12px}.navlinks{display:flex;gap:28px;color:#c7cede;font-weight:600}
.hero{position:relative;padding:56px 0 70px;background:radial-gradient(900px 500px at 80% 0%,rgba(20,184,166,.28),transparent 60%),radial-gradient(700px 420px at 0% 30%,rgba(59,130,246,.22),transparent 60%)}
.grid{display:grid;grid-template-columns:1.02fr 1.25fr;gap:44px;align-items:center}
.badge{display:inline-block;padding:7px 14px;border:1px solid rgba(45,212,191,.5);color:#5eead4;border-radius:999px;font-weight:700;font-size:13px;margin-bottom:20px}
h1{font-size:clamp(42px,6vw,72px);line-height:1.02;letter-spacing:-1.5px}h1 span{background:linear-gradient(90deg,#2dd4bf,#38bdf8);-webkit-background-clip:text;background-clip:text;color:transparent}
.sub{color:#aeb8cc;font-size:19px;line-height:1.65;margin:22px 0 30px;max-width:560px}
.cta{display:inline-flex;gap:10px;align-items:center;background:linear-gradient(90deg,#0d9488,#0284c7);padding:17px 30px;border-radius:14px;font-weight:900;font-size:18px;box-shadow:0 16px 40px rgba(13,148,136,.35)}
.cta:hover{filter:brightness(1.12)}.meta{color:#8b96ad;margin-top:14px;font-size:14px}
.mock{background:#0d1220;border:1px solid #22304d;border-radius:18px;box-shadow:0 40px 90px rgba(0,0,0,.55);overflow:hidden;transform:perspective(1200px) rotateY(-4deg)}
.bar{display:flex;gap:8px;align-items:center;background:#111a2e;padding:12px 16px;color:#93a3bd;font-size:13px}
.dot{width:11px;height:11px;border-radius:50%}.screen{padding:22px;background:linear-gradient(160deg,#0b1020,#101a30)}
.screen h3{font-size:26px;margin-bottom:6px}.screen p{color:#93a3bd;margin-bottom:18px}
.posters{display:grid;grid-template-columns:repeat(4,1fr);gap:12px}.poster{aspect-ratio:2/3;border-radius:12px;display:flex;align-items:flex-end;padding:12px;font-weight:800;font-size:14px}
.p1{background:linear-gradient(160deg,#134e4a,#0ea5e9)}.p2{background:linear-gradient(160deg,#312e81,#db2777)}.p3{background:linear-gradient(160deg,#7c2d12,#f59e0b)}.p4{background:linear-gradient(160deg,#14532d,#22c55e)}
section{padding:70px 0}h2{font-size:clamp(30px,4vw,44px);text-align:center;letter-spacing:-.8px}.lead{text-align:center;color:#9aa7bf;margin:14px auto 40px;max-width:680px;line-height:1.65}
.cards{display:grid;grid-template-columns:repeat(3,1fr);gap:20px}.card{background:#0d1322;border:1px solid #1e2a44;border-radius:18px;padding:28px}
.card .ic{font-size:34px;margin-bottom:14px}.card h3{margin-bottom:9px}.card p{color:#9aa7bf;line-height:1.6}
.dl{display:grid;grid-template-columns:repeat(3,1fr);gap:20px}.dl .card{text-align:left}.dl .ver{color:#5eead4;font-weight:800;font-size:13px;letter-spacing:1px}
.dl .size{color:#8b96ad;margin:8px 0 20px}.btn{display:block;text-align:center;background:#13203a;border:1px solid #2b3f63;padding:14px;border-radius:12px;font-weight:800}
.btn.main{background:linear-gradient(90deg,#0d9488,#0284c7);border:0}.btn:hover{filter:brightness(1.15)}
.premier{background:linear-gradient(135deg,#0b2b33,#0d1b3d);border:1px solid #1d4b57;border-radius:24px;padding:46px;display:grid;grid-template-columns:1.2fr .8fr;gap:34px;align-items:center}
.premier h2{text-align:left}.premier p{color:#b7c4da;line-height:1.7;margin-top:14px}
.req{display:grid;grid-template-columns:1fr 1fr;gap:20px}.req ul{list-style:none;color:#aeb8cc;line-height:2}
footer{border-top:1px solid #18233c;padding:34px 0;color:#7d8aa3;display:flex;justify-content:space-between;flex-wrap:wrap;gap:14px}
@media(max-width:860px){.grid,.cards,.dl,.premier,.req{grid-template-columns:1fr}.navlinks{display:none}.mock{transform:none}}
</style></head><body>
<header class="wrap"><nav><a class="logo" href="/"><img src="https://cinverse.com.ng/cinverse-logo.png" alt="Cinverse">CINVERSE</a>
<div class="navlinks"><a href="#features">Features</a><a href="#download">Download</a><a href="#requirements">Requirements</a><a href="https://cinverse.com.ng">Watch Online</a></div></nav></header>
<div class="hero"><div class="wrap grid"><div>
<span class="badge">● NEW · CINVERSE FOR WINDOWS PC</span>
<h1>Your cinema,<br>now on <span>your PC.</span></h1>
<p class="sub">Movies, series, live football and downloads in one fast desktop app. Install Cinverse on Windows and pick up right where you left off — big screen, zero browser tabs.</p>
<a class="cta" href="${DL.x64}">⬇ Download for Windows</a>
<p class="meta">Free · v1.1.1 · Windows 10/11 64-bit · 79 MB EXE · Auto-updates</p>
</div><div class="mock"><div class="bar"><span class="dot" style="background:#f87171"></span><span class="dot" style="background:#fbbf24"></span><span class="dot" style="background:#34d399"></span>&nbsp;Cinverse — Desktop</div>
<div class="screen"><h3>Good evening 🍿</h3><p>Trending movies, series and live football — ready when you are.</p>
<div class="posters"><div class="poster p1">Movies</div><div class="poster p2">Series</div><div class="poster p3">Live Football</div><div class="poster p4">Downloads</div></div></div></div>
</div></div>
<section id="features"><div class="wrap"><h2>Built for the big screen</h2><p class="lead">Everything you love on Cinverse, tuned for desktop — keyboard friendly, fullscreen ready, and always one click from your taskbar.</p>
<div class="cards">
<div class="card"><div class="ic">🎬</div><h3>Stream in HD</h3><p>Movies and series with quality selection, subtitles and a player that goes truly fullscreen.</p></div>
<div class="card"><div class="ic">⚽</div><h3>Live Football</h3><p>Follow live matches and streams without hunting through browser tabs.</p></div>
<div class="card"><div class="ic">⬇️</div><h3>Real Downloads</h3><p>Downloads save straight to your <b>Downloads/Cinverse</b> folder with progress and completion alerts.</p></div>
<div class="card"><div class="ic">👑</div><h3>VIP Ready</h3><p>Sign in with your Cinverse account — VIP plans and watchlist carry over from mobile and web.</p></div>
<div class="card"><div class="ic">🔄</div><h3>Auto-Update</h3><p>The modern build updates itself, so you always run the latest Cinverse.</p></div>
<div class="card"><div class="ic">🪟</div><h3>Old PC Friendly</h3><p>32-bit and dedicated Windows 7 builds keep older computers in the game.</p></div>
</div></div></section>
<section id="download" style="background:#090d17"><div class="wrap"><h2>Download Cinverse</h2><p class="lead">Pick the version for your Windows. Not sure? Most modern PCs are 64-bit.</p>
<div class="dl">
<div class="card"><div class="ver">RECOMMENDED</div><h3>Windows 10 / 11 · 64-bit</h3><p class="size">Setup EXE · v1.1.1 · 79 MB · Auto-update</p><a class="btn main" href="${DL.x64}">⬇ Download Setup</a><p class="size" style="margin-top:14px">No install? <a href="${DL.px64}" style="color:#5eead4;font-weight:700">Portable 64-bit (79 MB)</a></p></div>
<div class="card"><div class="ver">32-BIT</div><h3>Windows 10 / 11 · 32-bit</h3><p class="size">Setup EXE · v1.1.1 · 73 MB · Auto-update</p><a class="btn" href="${DL.ia32}">⬇ Download Setup</a><p class="size" style="margin-top:14px">No install? <a href="${DL.pia32}" style="color:#5eead4;font-weight:700">Portable 32-bit (73 MB)</a></p></div>
<div class="card"><div class="ver">LEGACY</div><h3>Windows 7 · 32-bit</h3><p class="size">Setup EXE · Win7 Edition · 62 MB</p><a class="btn" href="${DL.win7}">⬇ Download Win7 Setup</a><p class="size" style="margin-top:14px">Made for older PCs that can't run the modern build.</p></div>
</div>
<p class="lead" style="margin-top:28px;font-size:14px">Downloads are direct Setup EXE files from pc.cinverse.com.ng. Windows may show a SmartScreen “unknown publisher” note on first install — choose <b>More info → Run anyway</b>. Cinverse is not code-signed yet.</p>
</div></section>
<section><div class="wrap"><div class="premier"><div><h2>Premier service, everywhere</h2>
<p>One Cinverse account across phone, web and PC. Your VIP, watchlist and downloads stay in sync with the service you already use — the desktop app is simply the most comfortable seat in the house.</p></div>
<div><a class="cta" href="https://cinverse.com.ng">Open Cinverse Web →</a><p class="meta">cinverse.com.ng · Android app also available</p></div></div></div></section>
<section id="requirements" style="padding-top:10px"><div class="wrap"><h2>System requirements</h2><p class="lead"></p>
<div class="req"><div class="card"><h3>Modern build</h3><ul><li>✓ Windows 10 / 11 (64-bit or 32-bit)</li><li>✓ 4 GB RAM recommended</li><li>✓ 300 MB free disk space</li><li>✓ Internet connection for streaming</li></ul></div>
<div class="card"><h3>Windows 7 build</h3><ul><li>✓ Windows 7 / 8 / 8.1 (32-bit)</li><li>✓ 2 GB RAM minimum</li><li>✓ 250 MB free disk space</li><li>✓ Internet connection for streaming</li></ul></div></div>
</div></section>
<footer class="wrap"><span>© Cinverse — Movies, series & live football.</span><span><a href="https://cinverse.com.ng">cinverse.com.ng</a> · <a href="#download">All downloads</a></span></footer>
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
