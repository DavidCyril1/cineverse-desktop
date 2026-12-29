# Cinverse PC Download Page

Cloudflare Worker serving the Cinverse for Windows download landing page at
https://pc.cinverse.com.ng

## Deploy

```sh
npx wrangler login   # once, David's Cloudflare account
npx wrangler deploy
```

`wrangler.toml` declares the `pc.cinverse.com.ng` custom domain, so deploy
creates the DNS record + certificate in the cinverse.com.ng zone automatically.

Downloads link to GitHub Release assets of DavidCyril1/cineverse-desktop
(v1.1.1 modern x64/ia32 + portable, win7-v1.1.1 Windows 7 32-bit).
