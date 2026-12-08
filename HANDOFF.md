# MINDOX , Developer Handoff

Super-tools Android app (offline-first WebView app + PWA). Owner: Abderrahmane Sabhi (Arabic-first; app is ar/en bilingual, Arabic default).
This branch (`mindox-dev`) holds the full source. Releases (APK + source zip) are published on this repo's Releases page as tags; latest shipped: **app v1.7.0 = tag v2.0.0** (all 191 tools), versionCode 8.

## Layout

- `mindox/` , the web app (the product). No build step; plain HTML/CSS/JS.
 - `index.html`, `css/`, `js/` (core: data.js tool registry + IMPLEMENTED list, app.js, kit.js, avkit.js, videokit.js, seckit.js, geokit.js, pdfkit.js, pdfcrypto.js, navigation.js, pages.js, language.js, storage.js, search.js, js/lib/* vendored libs incl. gif.js)
 - `tools/<section>/<tool-id>.js` , one file per tool, lazy-loaded by id (`tools/${section}/${id}.js`). Each file does `ToolRegistry.register('<id>', { render(c) {...} })`.
 - `tools/video/video-clip.js` and `tools/video/video-extract-audio.js` are delegating aliases (load the real file, then render) , follow that pattern for aliases.
 - `tests/` , puppeteer-core e2e suites (see Test commands).
- `mindox-apk/` , the Android wrapper (no Gradle): `AndroidManifest.xml`, `build.sh`, `src/com/mcsabhi/mindox/MainActivity.java`, `res/`. WebView serves assets via WebViewAssetLoader at origin `https://appassets.androidplatform.net` (so Workers, SW, same-origin fetches all work offline).

## Build the APK

Prereqs on a Linux box:
1. JDK 17 at `~/jdk17` (or edit PATH line in build.sh).
2. Android SDK bits: `~/android-sdk/build-tools/33.0.2` (aapt2, d8, zipalign, apksigner) and `~/android-sdk/platform-33/android.jar`. NOTE: this layout is `platform-33`, NOT the standard `platforms/android-33` , if you install via sdkmanager, adjust the `AJ=` path in build.sh.
3. The signing keystore at `~/keystore-mc.jks` (see Signing).

Then:
```bash
export MC_KEYSTORE_PASS='<keystore password>'  # see Signing , never commit it
bash ~/mindox-apk/build.sh            # syncs ~/mindox -> assets/www, builds, signs
```
Output: `~/mindox-apk/MINDOX.apk`. `build.sh` rsyncs `~/mindox/` into `mindox-apk/assets/www/` (excluding tests) , so edit in `mindox/`, never in `assets/www/` directly.

## Signing / keystore handling

- Keystore file: `keystore-mc.jks`, alias `saqr`. The file is NOT in this repo (public repo + weak password = brute-forceable). It is held privately by the main agent / user , request it through them, along with the password. The password must NEVER be committed, printed in logs, or posted anywhere public (including issues, releases, or this file).
- Every release MUST use this same keystore: APKs install in place over the user's installed versions only if the signature matches and `versionCode` increments. A new keystore means users must uninstall first , avoid.
- `build.sh` reads the password from env var `MC_KEYSTORE_PASS`.

## Version bumps (required for every release, all three together)

1. `mindox/js/app.js` → `version: 'X.Y.Z'`
2. `mindox/service-worker.js` → `const CACHE = 'mindox-vX.Y.Z'` (cache-busts the PWA)
3. `mindox-apk/AndroidManifest.xml` → increment `versionCode` (int) and set `versionName="X.Y.Z"`

GitHub tags run AHEAD of app versions (app v1.3.0 = tag v1.6.0, v1.4.0 = v1.7.0, v1.5.0 = v1.8.0). Check existing tags, use the next one. Next planned: app v1.7.0 / versionCode 8 = tag v2.0.0.

## Release flow (established, follow it)

1. Build APK; verify `unzip -p MINDOX.apk assets/www/js/app.js | grep version` shows the new version.
2. `cd ~/mindox && zip -qr ~/mindox-source.zip . -x 'tests/*'`
3. Record sha256 of both files.
4. Publish a GitHub release (new tag) with assets named exactly `MINDOX.apk` and `mindox-source.zip`. Publishing is done via the signed-in cloud browser (config-h) on https://github.com/swisritomaro-star/mc-sabhi/releases/new , gotchas: the tag dialog has a "Create" confirmation step; uploaded assets may get "N-" name prefixes (rename via each asset's name field); screenshot-verify the form before Publish.
5. Verify anonymous byte-identical downloads:
  `curl -sL -o /tmp/dl.apk https://github.com/swisritomaro-star/mc-sabhi/releases/download/<TAG>/MINDOX.apk && sha256sum /tmp/dl.apk` (compare with step 3, same for the zip).
6. Report the links + sha256 to the main agent. PWA hosting is NOT approved , the web app ships only as the release source zip; never deploy it publicly.

## Test commands

```bash
cd ~/mindox && python3 -m http.server 8611 >/tmp/http.log 2>&1 &
SRV=$!; sleep 1
cd ~/pptr && NODE_PATH=/home/sandbox/pptr/node_modules node ~/mindox/tests/e2e.js    # main suite: single-view sweep over ALL IMPLEMENTED tools, nav race, QR debounce, resize
cd ~/pptr && NODE_PATH=/home/sandbox/pptr/node_modules node ~/mindox/tests/e2e-av.js   # audio tools (synthesized WAV)
cd ~/pptr && NODE_PATH=/home/sandbox/pptr/node_modules node ~/mindox/tests/e2e-video.js # video re-encode tools (MediaRecorder webm)
cd ~/pptr && NODE_PATH=/home/sandbox/pptr/node_modules node ~/mindox/tests/e2e-sec.js  # security batch 1
cd ~/pptr && NODE_PATH=/home/sandbox/pptr/node_modules node ~/mindox/tests/e2e-sec2.js  # security batch 2 + device
kill $SRV
```
puppeteer-core + Chrome live in `~/pptr` (chrome at /usr/bin/google-chrome). The http server must be backgrounded in the SAME bash call as the test run. EVERY tool must be functionally exercised in a browser test before release , no fake buttons; the user reviews on his phone via the APK.

## Architecture invariants (learned from the v1.2.0 view-leak bug class , keep them)

- Async continuations must capture `const gen = Kit.navGen` and bail if it changed or `!ctl.isConnected` before touching the DOM.
- Never use shared element ids across tools; query via the tool's own container (`ctl.querySelector`), not global getElementById in async code.
- Register cleanup (camera, timers, observers, AudioContext, MediaRecorder, object URLs) with `Kit.onTeardown(fn)`.
- New shared helpers go in `js/*kit.js` files loaded from `index.html` + added to `service-worker.js` ASSETS (tools/ files are lazy-loaded; helper files are NOT reachable from tools/ at runtime unless loaded via index.html).

## Status (as of this push)

Implemented & tested: **141 tools** wired in `js/data.js` IMPLEMENTED.
- images 13/15, pdf 14/15, video 15/15, files 15/15, qr 12/12, calc 15/15, text 15/15, security 12/12, device 10/10, geo 8/8, education 12/12.
- geo + education now fully wired and tested: `js/geokit.js` is loaded from index.html + service-worker.js ASSETS; functional tests in `tests/e2e-geo-edu.js` (16 checks, all green); full `tests/e2e.js` sweep green over all 141 implemented tools (single-view, unique ids, no pageerrors).
- REMAINING (not started): network (12: net-speed net-ping net-conn-info net-dns net-subnet net-site-check net-direct-link net-wa-link net-user-agent net-http-headers net-ip-tools net-conn-settings , several are inherently online; label them "needs internet" like sec-link-check), dev (15), business (12), ai phase 5 (8: ai-bg-remove ai-ocr ai-classify ai-speech2text ai-text-process ai-creator-tools ai-summarize ai-model-manager) + img-bg-remove img-enhance pdf-ocr (phase 5 leftovers in images/pdf).
- Total remaining: 50 tool ids (network 12, dev 15, business 12, ai 8, img-bg-remove, img-enhance, pdf-ocr). TOOLS table has 191 ids, 141 wired in IMPLEMENTED.

## Release cadence expected by main

Finish ALL phases (the user asked for completion overnight). Each shipped version = its own GitHub tag + verified links report to the main agent, with a one-line summary of total implemented tools by section. Phase 4 (network/security/dev/education/business/geo/device) ships as one version when all its 81 tools are done and tested; phase 5 (AI) as another.


## Phase 5 (shipped: app v1.7.0, versionCode 8, tag v2.0.0) - 191/191 tools
- `js/aikit.js` (AiKit): bundled offline OCR (tesseract.js 5.1.1 + core in `js/lib/tcore`, `ara`/`eng` fast traineddata in `js/lib/tessdata`, gz), algorithmic bg removal (flood fill from edges), canvas enhance, extractive summarizer (ar+en), text ops, creator templates, optional models via transformers.js 2.17.2 (`js/lib/transformers.min.js`, models fetched from HuggingFace only after user consent, cached by SW).
- Models (real sizes checked): vit-base ~88MB (ai-classify), whisper-tiny ~41MB (ai-speech2text file mode). DistilBART was dropped: ~280MB, too big.
- Honest limits: bg removal is NOT a neural matting model, works best on solid backgrounds; OCR drops characters on tiny/low-quality text; Web Speech live mode needs internet; models need internet once.
- Tests: `tests/e2e-ai.js` (real model downloads, ~6 min; run in background with setsid + log, NODE_PATH=~/pptr/node_modules).
