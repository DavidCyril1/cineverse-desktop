# Cinverse Desktop (Windows)

Official Cinverse Windows app — **https://cinverse.com.ng** in a native
Electron window, with the Cinverse icon, desktop/Start-menu shortcuts and
auto-update from GitHub Releases.

## Features

- Movies, series, live football, VIP (Flutterwave checkout opens in-app)
- Downloads save to `Downloads/Cinverse` with taskbar progress + notification
- Offline page with automatic retry when connection returns
- Single instance, remembers window size/position/maximized state
- External links open in the default browser; Google sign-in stays in-app
- Secure defaults: `contextIsolation`, `sandbox`, no Node integration
- Auto-update via GitHub Releases (`electron-updater`)

## Download

Grab the latest from [Releases](https://github.com/DavidCyril1/cineverse-desktop/releases):

- `Cinverse-Setup-<version>-x64.exe` — 64-bit installer (recommended for most PCs)
- `Cinverse-Setup-<version>-ia32.exe` — 32-bit installer (older PCs)
- `Cinverse-Portable-<version>-x64.exe` — 64-bit no-install portable
- `Cinverse-Portable-<version>-ia32.exe` — 32-bit no-install portable

> The app is not code-signed yet, so Windows SmartScreen may warn on first
> run: click **More info → Run anyway**.

### Windows 7/8/8.1 (legacy)

Modern Electron no longer runs on Windows 7/8/8.1, so there is a separate
legacy build pinned to Electron 22 (the last Windows 7-compatible line):

- `Cinverse-Setup-Win7-32bit.exe` — 32-bit installer for Windows 7/8/8.1,
  from the [`win7-v1.1.1` release](https://github.com/DavidCyril1/cineverse-desktop/releases/tag/win7-v1.1.1)

Auto-update is disabled in the legacy build so it can never update itself
into a Windows 10+-only version. Windows 10/11 users should use the regular
release above.

## Dev

```bash
npm install
npm start
```

## Build Windows .exe

```bash
npm install
npm run dist
```

Outputs in `dist/`. CI (`.github/workflows/build-windows.yml`) builds the
installer + portable on every push to `main` and publishes a GitHub Release
when a `v*` tag is pushed.

## Config

Optional env:

- `CINEVERSE_URL` — default `https://cinverse.com.ng`
