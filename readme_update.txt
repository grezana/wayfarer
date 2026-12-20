TRIPMATE ANDROID TWA - WHEN & HOW TO UPDATE THE APK
===================================================

Your Android app is a Trusted Web Activity (TWA) wrapping:
  https://wayfarer-jh7ubg.fly.dev
  Package ID: app.tripmate.twa
  TWA project folder: tripmate-twa/
SHA1: 5D:FE:10:23:82:54:4F:40:4A:AC:51:55:07:51:1D:2F:92:EB:1C:ED
SHA256: 21:33:60:3E:1E:8D:4B:B6:A3:2B:72:66:4D:46:A4:F3:A0:92:F4:3A:C7:5A:22:72:2A:22:2D:A2:B5:6F:32:35


1. WHEN YOU DO NOT NEED A NEW APK (most updates)
------------------------------------------------
Because the TWA loads your live web app, users get these updates
automatically without reinstalling or uploading a new APK/AAB:
- UI, layout, CSS, shadow, animation, or typography fixes
- New pages, features, bug fixes, or copy changes
- Changes to Firebase/Firestore logic or offline caching (sw.js)
- Theme updates inside the app (Light / Dark / AMOLED)

What to do:
  1. Run `npm run build`
  2. Deploy the updated web app to https://wayfarer-jh7ubg.fly.dev
  3. Users see the "New version of Tripmate is ready" toast on next check/open.


2. WHEN YOU DO NEED A NEW APK / AAB
-----------------------------------
Rebuild and release a new APK/AAB only when changing native/Android wrapper
settings:
- App icon, maskable icon, or monochrome notification icon
- Launcher name (`name` / `launcherName`) or `startUrl`
- Android bar/splash colors in `twa-manifest.json` (`themeColor`,
  `navigationColor`, `backgroundColor`, `splashScreenFadeOutDuration`)
- App shortcuts (`Add expense`, `New trip`) in the launcher long-press menu
- Enabling/disabling notifications delegation or other Android permissions
- Changing the hosted domain (`host`) or `packageId`
- Google Play requires a higher Android target SDK or updated TWA library


3. IMPORTANT: NEVER LOSE YOUR SIGNING KEY
-----------------------------------------
Always keep a safe backup of:
  - tripmate-twa/android.keystore
  - Keystore password and key password

Android and Google Play will ONLY accept an update signed with the exact
same keystore (SHA-256 fingerprint). If lost, you cannot update existing
installs directly.


4. STEP-BY-STEP PROCEDURE TO UPDATE THE APK
-------------------------------------------
Step 1: Update web manifest/assets first (if needed)
  - Make icon, shortcut, or manifest changes in the web project.
  - Build and deploy the web app to https://wayfarer-jh7ubg.fly.dev so
    Bubblewrap pulls the latest `manifest.webmanifest` and icons.

Step 2: Open PowerShell inside the TWA folder
  cd tripmate-twa

Step 3: Sync changes from your live web manifest
  bubblewrap update

  Notes:
  - Accept the version increment prompt (or edit `appVersionCode` and
    `appVersionName` manually in `tripmate-twa/twa-manifest.json` so
    `appVersionCode` is strictly higher than the previous release,
    e.g., 1 -> 2, and `appVersionName` e.g. "1.0.0" -> "1.1.0").
  - Also confirm `host` is the bare hostname ("wayfarer-jh7ubg.fly.dev",
    no "https://" and no trailing "/").

Step 4: Re-check gradle.properties (Windows low-RAM fix)
  `bubblewrap update` may reset `tripmate-twa/gradle.properties` back to
  `-Xmx1536m`. If needed, keep these lines in `gradle.properties`:
    org.gradle.jvmargs=-Xmx768m -Dfile.encoding=UTF-8
    org.gradle.daemon=false

Step 5: Stop any lingering Gradle daemon and rebuild
  .\gradlew.bat --stop
  bubblewrap build

  Enter your existing `android.keystore` passwords when prompted.
  Outputs:
    - tripmate-twa/app-release-signed.apk   (direct phone install / testing)
    - tripmate-twa/app-release-bundle.aab   (Google Play Console upload)

Step 6: Verify Digital Asset Links (only if key/package/domain changed)
  You do NOT need to update `assetlinks.json` for normal updates signed
  with the same keystore. If you ever rotate keys, add Play App Signing,
  or change packageId/domain:

  Read local SHA-256 fingerprint:
    & "C:\Users\cloud\.bubblewrap\jdk\jdk-17.0.11+9\bin\keytool.exe" -list -v -keystore android.keystore -alias android

  (Optional) Manage fingerprints via Bubblewrap:
    bubblewrap fingerprint list
    bubblewrap fingerprint add "<YOUR_SHA256>"
    bubblewrap fingerprint generateAssetLinks

  Update `public/.well-known/assetlinks.json` (plus `.well-known/assetlinks.json`
  and `assetlinks.json`), rebuild, and redeploy your web app.

Step 7: Ship the update
  - For direct sideloading / testers:
      adb install -r app-release-signed.apk
    (or share `app-release-signed.apk`; users tap it to update over the old app).
  - For Google Play:
      Upload `app-release-bundle.aab` in Play Console -> Production (or Testing)
      -> Create new release.
  - Check app links on a connected device if the address bar ever appears:
      adb shell pm get-app-links app.tripmate.twa


5. QUICK TROUBLESHOOTING
------------------------
- "Could not reserve enough space for 1572864KB object heap":
    Set `-Xmx768m` (or `-Xmx512m`) and `org.gradle.daemon=false` in
    `tripmate-twa/gradle.properties`, then run `.\gradlew.bat --stop`.
- "keytool is not recognized":
    Use the full path:
    & "C:\Users\cloud\.bubblewrap\jdk\jdk-17.0.11+9\bin\keytool.exe" ...
- "bubblewrap fingerprint" says "Expected 2 arguments":
    Always pass a subcommand: `list`, `add "<SHA256>"`, `remove "<SHA256>"`,
    or `generateAssetLinks`.
- Address bar appears inside the TWA:
    Verify https://wayfarer-jh7ubg.fly.dev/.well-known/assetlinks.json returns
    HTTP 200 (no redirect), `Content-Type: application/json`, exact
    `package_name`, and matching SHA-256 (include both local upload key and
    Play App Signing key if published via Play).
