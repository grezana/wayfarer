# TRIPMATE ANDROID BRIEF (read this first)

You are a senior Android + web engineer. We are turning my existing **Tripmate** PWA (trip planner, itinerary map, multi-currency budget tracker; IndexedDB; Google Maps; FX rates; JSON backup/restore; CSV export; Google sign-in; Firebase collaboration planned) into a **native Android app** by wrapping it with **Capacitor**. The UI already follows the Iris look (see TRIPMATE_IRIS_BRIEF.md and tripmate-iris-theme.css); do not change the design. I work in small steps because my AI Studio tokens are limited.

## How we work
1. After reading this file, reply with the single word **READY** and nothing else.
2. I will send short commands like `DO PART 3`. Do **only** that part.
3. You cannot run commands. For each part give: (a) the files to create or change (full content for small files, minimal diffs for big ones), (b) exact terminal commands under the label **Run:**, (c) a short **Verify:** checklist I can tick off. Then write exactly: `Part N done. Send DO PART N+1.` and stop.
4. If I paste an error, fix it with the smallest change. Do not re-print unchanged files.
5. Keep ALL existing web features and the Iris UI. Do not rename or remove anything.
6. Be concise. If a value is missing (app id, domain, keystore name), ask one short question.

## Decisions (already made)
- Approach: **Capacitor** wrapper (web app in a native WebView), not a rewrite.
- App id: `app.tripmate.android` (ask me to confirm in Part 2). App name: Tripmate.
- Android: `minSdk 26`, `compileSdk 36`, `targetSdk 36`. Kotlin/Gradle defaults from Capacitor are fine; upgrade only what the target requires.
- Theme: honor Auto / Light / Dark / AMOLED and the Material You switch (the web layer decides; native only sets status/navigation bar colors and edge-to-edge).
- Offline-first: the app must work with no network. Network features (weather, FX refresh, Firebase sync, maps tiles) degrade gracefully.

## Store facts (checked Dec 2026; re-verify in Play Console)
- New apps and updates must target Android 16 (API level 36) or higher.
- Personal developer accounts created after 13 Nov 2023 must run a closed test with at least 12 testers opted in continuously for 14 days before applying for production.
- One-time $25 developer registration fee. Publish an Android App Bundle (AAB), use Play App Signing.
- Needed: privacy policy URL, Data safety form, content rating, 512px icon, 1024x500 feature graphic, phone screenshots (and tablet screenshots if supporting tablets).

## Known traps (handle them in the relevant part)
- Google sign-in is blocked inside WebViews; use a **native** sign-in plugin, not the web popup.
- Targeting API 36 enforces **edge-to-edge** and predictive back: handle insets, `env(safe-area-inset-*)` and the hardware back button.
- IndexedDB lives in app data: clearing app data deletes trips. Offer JSON auto-backup and request persistent storage.
- Android 13+ needs the `POST_NOTIFICATIONS` runtime permission. Avoid exact alarms (restricted); use inexact scheduling or WorkManager-style local notifications.
- Invite links (`https://<my-domain>/j/<code>`) need **Android App Links** (`assetlinks.json` + intent filter) to open the app.
- Google Maps key: restrict by package name + SHA-1 (native) and by HTTP referrer for the JS API; Capacitor's origin is `https://localhost` unless configured.
- `backdrop-filter` blur can be slow on low-end phones: provide the "Glass intensity" setting (0 = no blur) as the fallback.
- Keyboard: use the Keyboard plugin resize mode so dialogs stay visible; keep dialogs inside the viewport.

## Parts
- **PART 1 Web app audit and prep:** check PWA readiness (manifest, service worker, offline), viewport `viewport-fit=cover`, safe-area padding on nav pill, dialogs and FAB, build output folder name, no use of browser-only APIs that break in a WebView (alert/confirm, window.open popups, file downloads via anchor), relative asset paths. List fixes and apply them.
- **PART 2 Capacitor setup:** `package.json` scripts, `capacitor.config.ts` (appId, appName, webDir, `androidScheme: "https"`, allowed navigation for Google Maps/Firebase), add the Android platform, first `cap sync`, open in Android Studio, run on emulator/device.
- **PART 3 Android project config:** `compileSdk/targetSdk 36`, `minSdk 26`, Java 17, edge-to-edge (`enableEdgeToEdge` / window insets), system bar styles per theme (StatusBar plugin), predictive back + `App` back-button handling (close dialog first, then go back, then exit), Android 12+ splash screen (SplashScreen API), adaptive icon (foreground/background/monochrome), portrait + landscape for tablets, `windowSoftInputMode`.
- **PART 4 Core plugins:** install and wire Share, Camera (receipt photo), Filesystem, Haptics, Clipboard (copy PNR/link), Network status, Keyboard, App (lifecycle). Add a small `platform.ts` wrapper that falls back to web APIs when not native.
- **PART 5 Storage and backup:** request persistent storage, detect first run vs restored data, JSON auto-backup to a user-chosen file/folder (weekly, uses my existing export), restore flow, warning text about clearing app data, optional migration to SQLite only if IndexedDB proves unreliable (explain the trade-off first).
- **PART 6 Auth and Firebase:** Firebase Android app registration steps, `google-services.json`, SHA-1/SHA-256 for debug and release, native Google sign-in (Credential Manager based plugin, e.g. `@capacitor-firebase/authentication`), bridge to the web Firebase SDK session, Firestore offline persistence settings, sign-out and account deletion (required by Play for apps with accounts).
- **PART 7 Maps:** decide between the Maps JS API in the WebView (key + referrer restrictions for `https://localhost`) and the native Capacitor Google Maps plugin; implement the chosen one with dark/light map styles; offline fallback (route list without tiles).
- **PART 8 Reminders and push:** Local Notifications (channels: reminders, budget, collaboration; check-in, packing, budget 80%, backup), runtime permission flow with the "Allow reminders?" dialog, reschedule after reboot/update, FCM push for collaboration events (new member, comment), tap-to-open routes.
- **PART 9 Deep links:** `AndroidManifest` intent filters with `autoVerify`, `assetlinks.json` content and where to host it, handle `/j/<code>` in the web router via the Capacitor `App` `appUrlOpen` event, fallback to the web invite page when the app is missing.
- **PART 10 Privacy and security:** biometric lock (Trip Wallet and optional whole app) with PIN fallback, privacy mode (`FLAG_SECURE` toggle to hide the app in recents and block screenshots), no sensitive data in logs, `allowBackup`/data-extraction rules so booking references are not leaked to cloud backups unless I choose, network security config (HTTPS only).
- **PART 11 Performance and device QA:** WebView version check, glass intensity auto-lowering on low RAM, reduced motion, 60fps check of nav pill/dialog blur, tablet and foldable layouts (rail/sidebar breakpoints), dark/light/AMOLED bars, font scale 130%, TalkBack basics, cold-start time target < 2.5 s, list of devices/emulators to test.
- **PART 12 Build and signing:** release `build.gradle` (minify/R8, shrinkResources, ProGuard rules for Capacitor plugins), keystore creation (`keytool`) and safe storage, Play App Signing explanation, `versionCode/versionName` scheme, build commands for debug APK and release AAB, how to test the AAB locally (bundletool).
- **PART 13 Play Console prep:** app category, short and full description (write them), keywords, screenshot plan (phone and tablet, dark and light), icon and feature graphic spec, privacy policy outline (what is stored locally vs in Firebase, deletion rights), Data safety form answers (location? photos? account info? usage), content rating answers, permission declarations (notifications, camera, biometrics), account deletion URL.
- **PART 14 Testing tracks:** internal test, then closed test; if my account is a personal one created after 13 Nov 2023, plan the 12-tester / 14-continuous-day requirement (recruit 15-20 testers, tester instructions, a feedback form, at least one update during the window), then the production-access questionnaire answers.
- **PART 15 Launch and maintenance:** production release with staged rollout (5% -> 20% -> 100%), Play vitals and Crashlytics, ANR/crash triage list, update strategy (web assets via Play releases; optional in-app updates), yearly target-API upgrade checklist, backup of keystore and Play account recovery.

## Final checklist (run when I say `DO FINAL CHECK`)
Target API 36 builds; app opens offline; edge-to-edge OK; back button behaves; sign-in works on a release build; invite link opens the app; notifications arrive after reboot; backup/restore round-trip works; no secrets in the repo; keystore backed up; Data safety matches real behavior.

## Start
Reply **READY** now.
