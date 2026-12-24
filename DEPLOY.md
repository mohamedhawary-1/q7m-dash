# طريق المليون — داشبورد (The Million Road dashboard)

Live: https://mohamedhawary-1.github.io/q7m-dash/
Repo: https://github.com/mohamedhawary-1/q7m-dash (branch `main`, GitHub Pages from `main` / root)
Android app (WebView APK): package `io.github.mohamedhawary_1.twa`, loads the same URL.
Old dashboard (untouched, embedded in the «فريق العمل» tab): https://mohamedhawary-1.github.io/q7m-mr-8x2/

## Files in this folder (repo root)
- `App.tsx` — the whole app. ALL numbers live in the arrays at the top (`stats`, `offers`, `content`, `results`, `reportRows`, `notes`). Unknown value = «—», never invent a number.
- `style.css` — styles + @font-face for the three woff2 fonts.
- `static-main.tsx` — entry, renders `<App />`.
- `build.mjs` — bundles everything into ONE `index.html` (css, fonts as data URLs, js inlined).
- `Regular.woff2`, `SemiBold.woff2`, `Bold.woff2` — Noto Sans Arabic (subset, Arabic + Latin).
- `index.html` — the built page that Pages serves. Never hand-edit; rebuild it.
- `manifest.json`, `sw.js`, `icon-192.png`, `icon-512.png`, `icon-maskable-512.png`, `apple-touch-icon.png` — PWA.

## Build
```
npm i react react-dom esbuild
node build.mjs        # writes ./index.html (~525 KB)
```

## Publish (GitHub web UI — the usual path)
1. Bump the cache name in `sw.js` (`q7m-dash-v4` -> `v5`, ...) so installed apps/PWA pick up the new build.
2. Delete the old file first: open `index.html` -> More file actions -> Delete file -> commit. **Wait until it is gone from the tree.**
   GitHub's upload page renames a file that still exists (`index (2).html`) and keeps a per-session counter even after a delete — that breaks the live URL.
3. `/upload/main` -> upload `index.html` -> commit. If it landed as `index (N).html`, open `/edit/main/index%20(N).html`, set File name back to `index.html`, commit.
4. Same delete-then-upload dance for `sw.js` when it changes (or edit it directly on the edit page — it is small).
5. Wait ~45 s, then open `https://mohamedhawary-1.github.io/q7m-dash/?v=<n>` and check the numbers and the «آخر تحديث» line.

## Live YouTube numbers
`index.html` fetches on load:
```
https://www.googleapis.com/youtube/v3/channels?part=statistics&id=UCtU-DBKiOX_fkkKyOARpILw&id=UCcTiB2hA-bYkG8uUuW-3sXQ&key=<KEY>
```
- Channels: Arabic `@ellyfat_mamatsh` (UCtU-DBKiOX_fkkKyOARpILw), English `@thepastisntdead` (UCcTiB2hA-bYkG8uUuW-3sXQ).
- Key: Google Cloud project `tm-dashboard` (`tm-dashboard-518716`), restricted to YouTube Data API v3 + HTTP referrers `https://mohamedhawary-1.github.io/*`. A request without that referrer gets 403.
- The baked numbers in `App.tsx` are the fallback if the fetch fails. Keep them fresh-ish; also update `UPDATED`.

## Manual numbers (no API)
TikTok `@ellyfatmamatsh`, Kafiil, Nafezly, Mostaql — read by hand, each row keeps its source + read time in `reportRows`. TikTok was 27 followers / 4,818 views on 24 Dec 2026.

## Android
- APK built with a WebView wrapper, signed with the original PWABuilder keystore (must stay the same key to upgrade). Details: /workspace/q7m-dash-android/BUILD.md (local only).
- Digital Asset Links: repo `mohamedhawary-1/mohamedhawary-1.github.io`, file `.well-known/assetlinks.json` (+ `.nojekyll` so Pages does not drop the dot-folder). Only needs touching if the signing certificate changes.
