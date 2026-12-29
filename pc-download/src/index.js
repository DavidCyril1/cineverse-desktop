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
<meta name="description" content="Download Cinverse for Windows PC. Windows 10/11 64-bit and 32-bit, plus Windows 7 edition.">
<link rel="icon" href="https://cinverse.com.ng/cinverse-logo.png">
<style>
*{box-sizing:border-box}body{margin:0;font-family:system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;background:#0b0e14;color:#e8ecf3;line-height:1.6}
a{color:#2dd4bf}.wrap{max-width:860px;margin:0 auto;padding:0 20px}
header{border-bottom:1px solid #1c2333}nav{display:flex;justify-content:space-between;align-items:center;padding:16px 0}
.logo{font-weight:800;font-size:20px;color:#fff;text-decoration:none;letter-spacing:.4px}
nav a.site{color:#9aa7bf;text-decoration:none;font-size:15px}
main{padding:48px 0 24px}h1{font-size:36px;line-height:1.15;margin:0 0 12px}
.sub{color:#9aa7bf;font-size:17px;margin:0 0 8px;max-width:640px}
h2{font-size:22px;margin:40px 0 16px}
.cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:16px}
.card{border:1px solid #1c2333;border-radius:10px;padding:20px;background:#10141f}
.card h3{margin:0 0 6px;font-size:17px}.card p{margin:0 0 16px;color:#9aa7bf;font-size:14px}
.btn{display:block;text-align:center;background:#0d9488;color:#fff;text-decoration:none;font-weight:700;padding:12px;border-radius:8px}
.btn:hover{background:#0f766e}.btn.alt{background:#1c2333;color:#e8ecf3}.btn.alt:hover{background:#242e44}
.portable{margin-top:12px;font-size:14px;color:#9aa7bf}
.note{color:#9aa7bf;font-size:14px;margin-top:20px}
ul{color:#9aa7bf;padding-left:20px;margin:8px 0}
.req{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:16px}
footer{border-top:1px solid #1c2333;margin-top:48px;padding:20px 0;color:#7d8aa3;font-size:14px;display:flex;justify-content:space-between;flex-wrap:wrap;gap:10px}
footer a{color:#7d8aa3}
</style></head><body>
<header><div class="wrap"><nav><a class="logo" href="/">CINVERSE</a><a class="site" href="https://cinverse.com.ng">cinverse.com.ng</a></nav></div></header>
<main class="wrap">
<h1>Cinverse for Windows PC</h1>
<p class="sub">Movies, series, live football and downloads in a desktop app. Free. Sign in with your Cinverse account — VIP and watchlist carry over.</p>
<h2>Download</h2>
<div class="cards">
<div class="card"><h3>Windows 10 / 11 — 64-bit</h3><p>Recommended for most PCs.<br>Setup EXE · v1.1.1 · 79 MB · Auto-update</p><a class="btn" href="${DL.x64}">Download Setup</a><p class="portable">No install: <a href="${DL.px64}">Portable 64-bit (79 MB)</a></p></div>
<div class="card"><h3>Windows 10 / 11 — 32-bit</h3><p>For older 32-bit Windows 10/11 PCs.<br>Setup EXE · v1.1.1 · 73 MB · Auto-update</p><a class="btn alt" href="${DL.ia32}">Download Setup</a><p class="portable">No install: <a href="${DL.pia32}">Portable 32-bit (73 MB)</a></p></div>
<div class="card"><h3>Windows 7 — 32-bit</h3><p>Legacy edition for Windows 7 / 8 / 8.1.<br>Setup EXE · Win7 Edition · 62 MB</p><a class="btn alt" href="${DL.win7}">Download Win7 Setup</a></div>
</div>
<p class="note">Not sure which one? Most modern PCs are 64-bit. Windows may show a SmartScreen “unknown publisher” warning on first install — choose <b>More info → Run anyway</b>. Cinverse is not code-signed yet.</p>
<h2>System requirements</h2>
<div class="req">
<div><b>Modern build</b><ul><li>Windows 10 / 11 (64-bit or 32-bit)</li><li>4 GB RAM recommended</li><li>300 MB free disk space</li><li>Internet connection for streaming</li></ul></div>
<div><b>Windows 7 build</b><ul><li>Windows 7 / 8 / 8.1 (32-bit)</li><li>2 GB RAM minimum</li><li>250 MB free disk space</li><li>Internet connection for streaming</li></ul></div>
</div>
</main>
<footer class="wrap"><span>© Cinverse</span><span><a href="https://cinverse.com.ng">Watch online</a></span></footer>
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
