# Android shell

Capacitor wrapper that packs the PWA into an installable APK. The web sources stay at the
repo root; `scripts/sync-web.sh` copies `index.html`, `manifest.webmanifest`, `assets/` and
`icons/` into `www/`, which Capacitor then bundles into `android/app/src/main/assets/public`.

## Requirements

- JDK 21 (`JAVA_HOME`)
- Android SDK with `platforms;android-35` and `build-tools;35.0.0` (`ANDROID_HOME`)
- Node 20+

This machine keeps the toolchain outside the repo:

```sh
export JAVA_HOME=/workspace/toolchain/jdk-21.0.13.1+2
export ANDROID_HOME=/workspace/toolchain/sdk
export PATH="$JAVA_HOME/bin:$ANDROID_HOME/build-tools/35.0.0:$PATH"
```

## Build

```sh
cd mobile
npm run build                        # sync web assets, cap sync, assembleDebug
./android/gradlew -p android assembleRelease
```

## Sign

```sh
zipalign -f -p 4 android/app/build/outputs/apk/release/app-release-unsigned.apk /tmp/menu.apk
apksigner sign --ks keystore/menu-release.jks --ks-key-alias menu \
  --ks-pass pass:menu-release --key-pass pass:menu-release \
  --out ../dist/menu-1.0.0.apk /tmp/menu.apk
```

`keystore/menu-release.jks` is ignored by git — back it up, or future builds will not install
over an existing install.

## Native bits

- `ThemeBarsPlugin` mirrors the in-app light/dark theme onto the status and navigation bars;
  `assets/app.js` calls it through `window.Capacitor.registerPlugin('ThemeBars')`.
- `adjustMarginsForEdgeToEdge: auto` keeps the WebView clear of the system bars on Android 15.
- The service worker is skipped inside the app (assets come from the APK).
- Icons: `mipmap-*` legacy, round, and adaptive foreground are generated from `icons/icon-512.png`.
