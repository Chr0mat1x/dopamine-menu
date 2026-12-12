# Menu — project notes

A dopamine-menu PWA. Static files, no build step, no dependencies. Everything is
local-first: state lives in `localStorage` under `menu.app.v1`.

## Layout

- `index.html` — single entry, mounts `#app`, `#overlay-root`, `#toast-root`.
- `assets/app.js` — all logic and views (`render()` switches on `parseRoute()`), ~1.7k lines.
- `assets/styles.css` — design system: tokens in `:root` / `[data-theme='dark']`, then components, then breakpoints.
- `sw.js` — precache + cache-first for same-origin GETs, network-first for navigations.
- `manifest.webmanifest`, `icons/` — install assets (192, 512, maskable, apple-touch).

## Conventions

- ES modules, no framework. Views return HTML strings; state mutations call `save()` then `render()`.
- Sheets go through `openSheet()` / `closeSheet()`; `closeSheet(true)` is instant, otherwise it animates for 220 ms.
  A generation counter in `overlay.dataset.gen` keeps a late close timeout from wiping a freshly opened sheet.
- Undo is snapshot-based: stringify state before mutating, restore via `normalize()` in the toast action.
- All user text goes through `esc()` before interpolation.
- Strict monochrome: every colour comes from `--ink` / `--paper` / `--card` / `--muted` / `--line`
  or a literal grey. `--accent` deliberately equals `--ink`, so accent marks read as ink marks.
  Do not introduce a hue; express hierarchy with weight, rules, and inverted fills instead.
- Destructive entry points are quiet underlined text buttons; only the confirm button in
  `confirmSheet()` is inverted (`.btn.danger[data-confirm]`).
- Type: heavy grotesk for display, instrument serif italic for accents, mono for meta labels.
  Keep hairline rules (1px `--line`) and tight letter-spacing; avoid generic rounded-card + shadow aesthetics.
- Copy is Russian only (`<html lang="ru">`, `manifest.lang`). There is no i18n layer — strings are
  written inline. Counts go through `countLabel(n, unit)` / `ruPlural(n, one, few, many)`; add new
  nouns to `UNITS` instead of concatenating words. Dates use `ru-RU` in `relativeTime()`.
- Russian labels run ~30% longer than English, so `.row` wraps (`flex-wrap` + `flex-basis: 100%` for
  `.dur-row`), `.seg` fills its container, and `.chip` labels are centred. Check every layout at 390 px.
- After changing any cached asset, bump `CACHE` in `sw.js` (`menu-cache-vN`).
- Fonts are Cyrillic-capable by necessity: Inter Tight (400–900), Playfair Display Italic (500)
  and JetBrains Mono (400–600), each shipped as `cyrillic` + `latin` woff2. A latin-only face
  silently falls back to a system font for every Russian glyph — check `assets/fonts/` before
  swapping families.

## Android shell

`mobile/` is a Capacitor wrapper; web sources stay at the root and `mobile/scripts/sync-web.sh`
copies them into `mobile/www`. See `mobile/README.md` for toolchain paths, build, and signing.
The APK is published as `dist/menu-1.1.0.apk` (gitignored, served by the local web server).

`assets/app.js` detects the native shell through `window.Capacitor.isNativePlatform()`: it skips
the service worker, reports itself as installed, and mirrors the theme onto the system bars via
the `ThemeBars` plugin.

## Checks

```sh
node --check assets/app.js && node --check sw.js
python3 -m http.server 12000        # then open http://localhost:12000/
```

Playwright is available (`pip install playwright`, use `executable_path="/usr/bin/chromium"`,
`args=["--no-sandbox"]`) for screenshots, console-error checks, offline reload, and
service-worker assertions. `python3 -m http.server` sets no cache headers, so a reload
picks up changes immediately.

## Publishing

Repo: https://github.com/Chr0mat1x/dopamine-menu (public, branch `main`, Pages from root).
App: https://chr0mat1x.github.io/dopamine-menu/ · landing: `/site/` · releases: `/releases`.

- Push with `git push https://x-access-token:$GITHUB_TOKEN@github.com/Chr0mat1x/dopamine-menu.git master:main`
  (the local branch is `master`). The token is a GitHub App installation token: it can push and
  create releases, but **cannot create repositories or enable Pages** (`403 Resource not accessible
  by integration`). Those need a human click or a PAT with `repo` scope.
- `.nojekyll` at the root keeps the branch deployment byte-identical; Pages is enabled manually
  under Settings → Pages → Deploy from a branch → `main` / `(root)`.
- Release flow: bump `APP_VERSION` in `assets/app.js`, bump `versionCode`/`versionName` in
  `mobile/android/app/build.gradle`, rebuild and sign, then
  `git tag -f v<version> && gh release create v<version> dist/menu-<version>.apk`.
  Bump `CACHE` in `sw.js` whenever cached assets change, otherwise installed PWAs keep the old files.
- `site/` is hand-written HTML that reuses `../assets/fonts`; screenshots live in `site/img/*.jpg`
  (720 px wide, quality 84 — PNG was 6× heavier because of the paper grain).
