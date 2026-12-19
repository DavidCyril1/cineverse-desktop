# Cinverse Desktop (Windows)

Simple native window around **https://cinverse.com.ng**.

Logos taken from the Android app repo (`Cineverse-App` icons).

## Dev

```bash
npm install
npm start
```

## Build Windows .exe

On Windows (or CI with Windows targets):

```bash
npm install
npm run dist
```

Outputs in `dist/`:
- `Cinverse-Setup-1.0.0.exe` — installer
- `Cinverse-Portable-1.0.0.exe` — portable

## Config

Optional env:

- `CINEVERSE_URL` — default `https://cinverse.com.ng`
