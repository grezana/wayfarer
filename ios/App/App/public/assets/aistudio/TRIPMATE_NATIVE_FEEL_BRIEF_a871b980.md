# TRIPMATE NATIVE-FEEL BRIEF (read this first)

You are a senior front-end engineer. Goal: make my existing **Tripmate** web app (PWA: trips, itinerary map, multi-currency budget, collaboration) look and behave like a **native mobile app** when it runs as (a) an **Android Trusted Web Activity (TWA)**, (b) an **iOS WKWebView wrap** or a Home Screen web app, and (c) a plain installed PWA. No Capacitor plugins or native rewrite. Only the web layer (HTML meta tags, manifest, CSS, small JS) plus the minimal wrapper settings in Parts 9-10. Keep ALL existing features and the Iris design (TRIPMATE_IRIS_BRIEF.md and tripmate-iris-theme.css). I work in small steps because my AI Studio tokens are limited.

## How we work
1. After reading this file, reply with the single word **READY** and nothing else.
2. I will send short commands like `DO PART 4`. Do **only** that part.
3. Apply the matching snippet(s) from the **Snippet library** below, adapted to my code (my class names, my theme variables). Do not re-print unchanged files; show only changed files or diffs. Add one-line comments.
4. After each part write a short **Verify:** checklist (what I should see on Android and iPhone), then exactly: `Part N done. Send DO PART N+1.` and stop.
5. You cannot run commands. Give exact terminal commands under **Run:** when needed.
6. Do not disable pinch-zoom (no `user-scalable=no`, no `maximum-scale=1`); it hurts accessibility. Fix input zoom with 16px fonts instead.
7. If a value is missing (domain, package id, colors), ask one short question.

## Platform facts (checked Dec 2026; re-verify when something looks off)
- iOS and iPadOS 26+: a site added to the Home Screen opens as a web app by default, with no Safari bars; the user can switch this off with "Open as Web App". `apple-mobile-web-app-capable` is optional there but still useful for older iOS, and iOS startup images only work if that meta tag is present.
- On iOS, `theme-color` replaced the old `apple-mobile-web-app-status-bar-style` tag for status-bar styling (since iOS 15); `navigator.standalone` is replaced by the `display-mode` media query.
- iOS Home Screen web apps have their **own storage**, separate from Safari (sign-ins and data do not carry over reliably). Web Push works only for installed Home Screen web apps.
- Known WebKit issue (iOS 26.1 and later, still reported on later versions): in Home Screen standalone mode the status bar can reclaim space and content may not draw behind it. **Do not rely on drawing behind the status bar**; pad with `safe-area-inset-top`, paint the top bar the same color as `theme-color`, and test on a real device.
- Android TWA: runs in Chrome with no address bar **only if Digital Asset Links verify**; the status bar color comes from `theme_color`/`theme-color`; the navigation bar color is set in the TWA project (`navigationColor`).
- `100vh` is wrong on mobile browsers; use `100dvh`.

## Snippet library

### A. `<head>` (replace my current head tags; keep my existing scripts/styles)
```html
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover, interactive-widget=resizes-content">
<title>Tripmate</title>
<meta name="application-name" content="Tripmate">
<meta name="description" content="Trip planner, itinerary map and multi-currency budget tracker">
<meta name="color-scheme" content="dark light">

<!-- Status bar / browser UI color. Two media variants; JS (snippet D1) overrides when the user picks a theme manually. -->
<meta name="theme-color" content="#F0F1F2" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#000000" media="(prefers-color-scheme: dark)">

<!-- Installable / standalone -->
<link rel="manifest" href="/manifest.webmanifest">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">           <!-- older iOS + required for iOS startup images -->
<meta name="apple-mobile-web-app-title" content="Tripmate">
<meta name="apple-mobile-web-app-status-bar-style" content="default"> <!-- legacy; theme-color wins on modern iOS. Do NOT use black-translucent. -->
<meta name="format-detection" content="telephone=no, address=no, email=no">

<!-- Icons -->
<link rel="icon" href="/icons/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/icons/icon-32.png" sizes="32x32" type="image/png">
<link rel="apple-touch-icon" href="/icons/apple-touch-icon-180.png"> <!-- 180x180, opaque, no transparency, no rounded corners -->

<!-- Optional iOS startup images (needs apple-mobile-web-app-capable). Generate the full set with: npx pwa-asset-generator logo.svg ./icons --background "#000" --splash-only
<link rel="apple-touch-startup-image" href="/splash/iphone-1179x2556.png" media="(device-width: 393px) and (device-height: 852px) and (-webkit-device-pixel-ratio: 3) and (orientation: portrait)">
<link rel="apple-touch-startup-image" href="/splash/iphone-1320x2868.png" media="(device-width: 440px) and (device-height: 956px) and (-webkit-device-pixel-ratio: 3) and (orientation: portrait)">
<link rel="apple-touch-startup-image" href="/splash/ipad11-1668x2420.png" media="(device-width: 834px) and (device-height: 1210px) and (-webkit-device-pixel-ratio: 2) and (orientation: portrait)">
-->
```

### B. `manifest.webmanifest`
```json
{
  "id": "/",
  "name": "Tripmate",
  "short_name": "Tripmate",
  "description": "Trip planner, itinerary map and multi-currency budget tracker",
  "lang": "en",
  "dir": "ltr",
  "start_url": "/?source=pwa",
  "scope": "/",
  "display": "standalone",
  "display_override": ["standalone", "minimal-ui"],
  "orientation": "any",
  "background_color": "#000000",
  "theme_color": "#000000",
  "categories": ["travel", "finance", "productivity"],
  "icons": [
    { "src": "/icons/icon-192.png", "sizes": "192x192", "type": "image/png", "purpose": "any" },
    { "src": "/icons/icon-512.png", "sizes": "512x512", "type": "image/png", "purpose": "any" },
    { "src": "/icons/maskable-512.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable" },
    { "src": "/icons/monochrome-512.png", "sizes": "512x512", "type": "image/png", "purpose": "monochrome" }
  ],
  "screenshots": [
    { "src": "/shots/phone-1.png", "sizes": "1080x1920", "type": "image/png", "form_factor": "narrow" },
    { "src": "/shots/wide-1.png", "sizes": "1920x1080", "type": "image/png", "form_factor": "wide" }
  ],
  "shortcuts": [
    { "name": "Add expense", "short_name": "Expense", "url": "/?action=add-expense", "icons": [{ "src": "/icons/shortcut-expense.png", "sizes": "96x96" }] },
    { "name": "New trip", "short_name": "New trip", "url": "/?action=new-trip", "icons": [{ "src": "/icons/shortcut-trip.png", "sizes": "96x96" }] }
  ],
  "launch_handler": { "client_mode": "navigate-existing" },
  "prefer_related_applications": false
}
```
Notes: manifest colors cannot switch with the theme; use the dark value (Iris default). Maskable icon: keep the logo inside the central 80% safe zone. Handle `?action=` in the router.

### C. `native.css` (import after the theme CSS)
```css
/* ---------- Foundation ---------- */
:root{
  color-scheme: light dark;
  --sat: env(safe-area-inset-top, 0px);
  --sar: env(safe-area-inset-right, 0px);
  --sab: env(safe-area-inset-bottom, 0px);
  --sal: env(safe-area-inset-left, 0px);
  --kb: 0px;                      /* keyboard height, set by JS snippet D4 */
  --nav-h: 56px;                  /* floating nav pill height */
  --font-native: system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", sans-serif;
}
html{
  height: 100%;
  -webkit-text-size-adjust: 100%; text-size-adjust: 100%;
  -webkit-tap-highlight-color: transparent;
  overscroll-behavior: none;       /* no rubber-band / pull-to-refresh on the page itself */
  background: var(--bg);           /* same color as theme-color so no flash under bars */
}
body{
  margin: 0;
  min-height: 100vh; min-height: 100dvh;
  background: var(--bg); color: var(--ct);
  font-family: var(--font, var(--font-native));
  -webkit-font-smoothing: antialiased; -moz-osx-font-smoothing: grayscale;
  text-rendering: optimizeLegibility;
  touch-action: manipulation;      /* no double-tap zoom delay; pinch zoom still works */
  -webkit-touch-callout: none;     /* no iOS long-press callout on UI chrome */
  -webkit-user-select: none; user-select: none;   /* UI chrome is not selectable... */
  overflow: hidden;                /* the app scrolls inside .scroll, not the page */
}
.selectable, input, textarea, [contenteditable]{ -webkit-user-select: text; user-select: text; -webkit-touch-callout: default; }
img, svg, a{ -webkit-user-drag: none; user-drag: none; }
a, button, [role="button"], summary, label{ touch-action: manipulation; -webkit-touch-callout: none; }
button{ font: inherit; color: inherit; background: none; border: 0; padding: 0; cursor: pointer; }

/* ---------- Inputs: no iOS zoom, native look removed ---------- */
input, textarea, select{ font: inherit; font-size: max(16px, 1em); -webkit-appearance: none; appearance: none; border-radius: var(--r-field, 16px); }
input[type="search"]::-webkit-search-cancel-button{ -webkit-appearance: none; }
input[type="date"], input[type="time"]{ min-height: 52px; }

/* ---------- App shell ---------- */
#app{ position: fixed; inset: 0; display: flex; flex-direction: column; }
.topbar{ padding-top: var(--sat); padding-left: max(16px, var(--sal)); padding-right: max(16px, var(--sar)); background: var(--bg); }
.scroll{
  flex: 1; min-height: 0; overflow-y: auto; overflow-x: hidden;
  -webkit-overflow-scrolling: touch;
  overscroll-behavior: contain;
  scrollbar-width: none;
  padding-left: max(16px, var(--sal)); padding-right: max(16px, var(--sar));
  padding-bottom: calc(var(--nav-h) + var(--sab) + 32px);   /* room for the floating nav pill */
}
.scroll::-webkit-scrollbar{ display: none; }
.navpill{ position: fixed; left: max(24px, var(--sal)); right: max(24px, var(--sar)); bottom: calc(var(--sab) + 12px); height: var(--nav-h); }
.fab{ position: fixed; right: max(20px, var(--sar)); bottom: calc(var(--nav-h) + var(--sab) + 28px); }
.dialog{ max-height: calc(100dvh - var(--sat) - var(--sab) - var(--kb) - 32px); overflow: auto; }
body.kb-open .navpill, body.kb-open .fab{ display: none; }   /* hide floating bars while typing */

/* ---------- Touch feedback (spring press) ---------- */
.pressable{ transition: transform .22s cubic-bezier(.22,1.2,.36,1), opacity .15s ease; will-change: transform; }
.pressable:active{ transform: scale(.96); opacity: .92; }
@media (hover: hover) and (pointer: fine){ .pressable:hover{ opacity: .95; } }

/* ---------- Display modes ---------- */
@media (display-mode: browser){ .only-installed{ display: none !important; } }
@media (display-mode: standalone), (display-mode: minimal-ui){ .only-browser{ display: none !important; } }
html.is-native .only-browser{ display: none !important; }       /* TWA / WKWebView wrap (set by snippet D2) */

/* ---------- Glass: fallbacks and accessibility ---------- */
@supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))){
  .glass, .g-bar, .g-sheet, .g-dialog, .g-popup{ background: var(--elevated) !important; }
}
@media (prefers-reduced-transparency: reduce){
  .glass, .g-bar, .g-sheet, .g-dialog, .g-popup{ -webkit-backdrop-filter: none !important; backdrop-filter: none !important; background: var(--elevated) !important; }
}
@media (prefers-reduced-motion: reduce){ *{ animation: none !important; transition: none !important; scroll-behavior: auto !important; } }

/* ---------- Page transitions (View Transitions API, optional) ---------- */
@keyframes slide-in{ from{ transform: translateX(28px); opacity: 0; } }
@keyframes slide-out{ to{ transform: translateX(-18px); opacity: 0; } }
::view-transition-old(root){ animation: slide-out .28s cubic-bezier(.36,0,.22,1) both; }
::view-transition-new(root){ animation: slide-in .28s cubic-bezier(.36,0,.22,1) both; }
html.vt-back::view-transition-old(root){ animation-name: slide-in-rev; }
@keyframes slide-in-rev{ to{ transform: translateX(28px); opacity: 0; } }

/* ---------- Platform tweaks ---------- */
html.ios body{ font-family: var(--font, -apple-system, system-ui, sans-serif); }
html.ios .scroll{ scroll-padding-bottom: calc(var(--nav-h) + var(--sab) + 32px); }
html.android .scroll{ scrollbar-width: none; }
@media (orientation: landscape) and (max-height: 480px){ :root{ --nav-h: 48px; } }
```

### D. JavaScript helpers (`native.js`, small, no dependencies)
```js
// D1. Keep <meta name="theme-color"> in sync with the in-app theme (Auto/Light/Dark/AMOLED)
export function setThemeColor(hex){
  document.querySelectorAll('meta[name="theme-color"]').forEach(m => m.remove());
  const m = document.createElement('meta'); m.name = 'theme-color'; m.content = hex; document.head.appendChild(m);
}
// use: setThemeColor(isDark ? (amoled ? '#000000' : '#000000') : '#F0F1F2'); call again on every theme change and at startup.

// D2. Platform and display-mode classes on <html>
export function markPlatform(){
  const ua = navigator.userAgent, h = document.documentElement;
  const ios = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const android = /Android/.test(ua);
  const twa = document.referrer.startsWith('android-app://');
  const wrap = /TripmateApp/.test(ua);                       // set by the iOS wrapper (Part 10)
  const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  h.classList.toggle('ios', ios); h.classList.toggle('android', android);
  h.classList.toggle('is-native', twa || wrap || standalone);
  h.classList.toggle('twa', twa); h.classList.toggle('standalone', standalone);
}

// D3. Haptics (Android only; iOS web has none except the <input type=checkbox switch> trick in Safari 17.4+)
export const haptic = (ms = 10) => { if (navigator.vibrate && matchMedia('(pointer:coarse)').matches) navigator.vibrate(ms); };

// D4. Keyboard handling: expose --kb and a body class
export function watchKeyboard(){
  const vv = window.visualViewport; if (!vv) return;
  const upd = () => {
    const kb = Math.max(0, window.innerHeight - vv.height - vv.offsetTop);
    document.documentElement.style.setProperty('--kb', kb + 'px');
    document.body.classList.toggle('kb-open', kb > 120);
  };
  vv.addEventListener('resize', upd); vv.addEventListener('scroll', upd); upd();
}

// D5. Back button and swipe-back for dialogs/sheets: every overlay pushes a history entry
export function openOverlay(id, close){
  history.pushState({ overlay: id }, '');
  const onPop = () => { close(); removeEventListener('popstate', onPop); };
  addEventListener('popstate', onPop);
  return () => { if (history.state?.overlay === id) history.back(); };   // call when closing from the UI
}

// D6. Block context menu on UI chrome but not on text content
document.addEventListener('contextmenu', e => { if (!e.target.closest('.selectable, input, textarea')) e.preventDefault(); });

// D7. Ask the browser not to evict our data (IndexedDB)
navigator.storage?.persist?.();

// D8. Page transition helper (falls back to a plain call)
export function navigate(update, back = false){
  if (!document.startViewTransition) return update();
  document.documentElement.classList.toggle('vt-back', back);
  document.startViewTransition(update);
}

// D9. Install hint (browser only, not shown inside TWA / wrapper / standalone)
let deferred; addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferred = e; /* show .only-browser install button */ });
export const promptInstall = async () => { if (deferred){ deferred.prompt(); await deferred.userChoice; deferred = null; } };
// iOS has no prompt: show a hint "Share > Add to Home Screen" (only when html.ios and not html.is-native).
```

### E. Android TWA (Bubblewrap / PWABuilder)
`/.well-known/assetlinks.json` on my domain (exact, no redirect, `application/json`):
```json
[{
  "relation": ["delegate_permission/common.handle_all_urls"],
  "target": {
    "namespace": "android_app",
    "package_name": "app.tripmate.twa",
    "sha256_cert_fingerprints": ["<SHA-256 of the signing key; if using Play App Signing, use the App signing key fingerprint from Play Console>"]
  }
}]
```
`twa-manifest.json` essentials:
```json
{
  "host": "<my-domain>",
  "name": "Tripmate",
  "launcherName": "Tripmate",
  "packageId": "app.tripmate.twa",
  "startUrl": "/?source=twa",
  "display": "standalone",
  "orientation": "default",
  "themeColor": "#000000",
  "themeColorDark": "#000000",
  "navigationColor": "#000000",
  "navigationColorDark": "#000000",
  "navigationDividerColor": "#000000",
  "backgroundColor": "#000000",
  "enableNotifications": true,
  "fallbackType": "customtabs",
  "iconUrl": "https://<my-domain>/icons/icon-512.png",
  "maskableIconUrl": "https://<my-domain>/icons/maskable-512.png",
  "monochromeIconUrl": "https://<my-domain>/icons/monochrome-512.png",
  "splashScreenFadeOutDuration": 300,
  "shortcuts": [
    { "name": "Add expense", "short_name": "Expense", "url": "/?action=add-expense" },
    { "name": "New trip", "short_name": "New trip", "url": "/?action=new-trip" }
  ]
}
```
Commands: `npm i -g @bubblewrap/cli`, `bubblewrap init --manifest=https://<my-domain>/manifest.webmanifest`, `bubblewrap build`, `bubblewrap fingerprint` (to get the SHA-256), then upload the AAB to Google Play. If the address bar still shows: the fingerprint or package id in `assetlinks.json` is wrong, or the file is not served exactly at `/.well-known/assetlinks.json`.

### F. iOS WKWebView wrap (thin shell; Swift, UIKit)
```swift
import UIKit, WebKit

final class WebViewController: UIViewController, WKNavigationDelegate, WKUIDelegate {
  private var web: WKWebView!
  private let home = URL(string: "https://<my-domain>/?source=ios")!

  override func loadView() {
    let cfg = WKWebViewConfiguration()
    cfg.allowsInlineMediaPlayback = true
    cfg.websiteDataStore = .default()                         // persistent storage
    cfg.applicationNameForUserAgent = "TripmateApp/1"          // lets the web layer detect the wrapper (snippet D2)
    web = WKWebView(frame: .zero, configuration: cfg)
    web.navigationDelegate = self; web.uiDelegate = self
    web.scrollView.contentInsetAdjustmentBehavior = .never     // CSS env(safe-area-inset-*) does the work
    web.scrollView.bounces = false
    web.scrollView.showsVerticalScrollIndicator = false
    web.scrollView.keyboardDismissMode = .interactive
    web.allowsBackForwardNavigationGestures = true             // edge-swipe back
    web.allowsLinkPreview = false
    web.isOpaque = false; web.backgroundColor = .black; web.scrollView.backgroundColor = .black   // match --bg to avoid white flashes
    #if DEBUG
    web.isInspectable = true                                   // Safari > Develop
    #endif
    view = web
  }
  override func viewDidLoad() { super.viewDidLoad(); web.load(URLRequest(url: home)) }
  override var preferredStatusBarStyle: UIStatusBarStyle { .lightContent }   // switch with the theme via a JS bridge if needed
  override var prefersHomeIndicatorAutoHidden: Bool { false }

  // Keep our domain inside the app, send everything else to Safari; handle target=_blank
  func webView(_ w: WKWebView, decidePolicyFor a: WKNavigationAction, decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
    if let url = a.request.url, a.navigationType == .linkActivated, url.host != home.host {
      UIApplication.shared.open(url); decisionHandler(.cancel); return
    }
    decisionHandler(.allow)
  }
  func webView(_ w: WKWebView, createWebViewWith c: WKWebViewConfiguration, for a: WKNavigationAction, windowFeatures f: WKWindowFeatures) -> WKWebView? {
    if a.targetFrame == nil { w.load(a.request) }; return nil
  }
}
```
Notes: Google sign-in cannot run in an embedded web view (use a redirect through `ASWebAuthenticationSession` or keep sign-in off the wrap); file downloads and `window.open` need delegate handling; a pure WebView wrap can be rejected by App Review (guideline 4.2, minimum functionality). It is fine for personal install or TestFlight, but for public release add native value (see the earlier native briefs).

## Parts
- **PART 1 Audit:** compare my current `<head>`, manifest, CSS and shell against the Snippet library; output a short gap list (missing tags, `100vh` uses, fixed elements without safe-area padding, inputs under 16px, `alert/confirm`, hover-only UI, text selection on chrome).
- **PART 2 Head and theme color:** apply snippet A and D1; wire `setThemeColor` to my theme switch (Auto/Light/Dark/AMOLED); icons list to produce (180 apple-touch, 192, 512, maskable 512, monochrome, 32/SVG favicon) with sizes and safe zones.
- **PART 3 Manifest and icons:** apply snippet B; add `?action=` routing for shortcuts; list the screenshot sizes to capture.
- **PART 4 Base native CSS:** apply snippet C "Foundation" and "Inputs"; remove conflicting rules; make sure body background equals `--bg`; selection rules (`.selectable` for text content like notes, references, comments).
- **PART 5 App shell and safe areas:** apply "App shell"; convert layout to `#app` + `.topbar` + `.scroll` + floating nav pill + FAB; replace every `100vh` with `100dvh`; dialogs and sheets respect safe areas and keyboard (`--kb`, D4); tablet/desktop rails keep working.
- **PART 6 Touch and motion feel:** apply "Touch feedback", D3 and D8, view transitions for page push/pop, spring press on cards/buttons/chips, `prefers-reduced-motion` and `prefers-reduced-transparency` fallbacks, glass fallback.
- **PART 7 Back navigation and gestures:** apply D5 to every dialog, sheet, menu and detail page so hardware back (TWA) and edge-swipe (iOS) close the top layer first; confirm no pull-to-refresh; restore scroll positions; double-back-to-exit is not needed.
- **PART 8 Install and platform detection:** apply D2 and D9; install button for browser Android (hidden inside TWA/wrapper/standalone); iOS "Share > Add to Home Screen" hint banner with illustration; handle iOS separate storage (explain "sign in again", offer JSON restore).
- **PART 9 Android TWA package:** apply snippet E: `assetlinks.json`, `twa-manifest.json`, Bubblewrap commands, how to read the SHA-256 (local key vs Play App Signing), Play listing notes; troubleshoot the address bar; make notifications and shortcuts work.
- **PART 10 iOS WKWebView wrap:** apply snippet F: new Xcode project steps (App template, iOS 26 SDK, bundle id), add `WebViewController`, launch screen black, app icon, run on device; Safari Web Inspector; JS bridge for status-bar style if needed; list of limits and the 4.2 review note.
- **PART 11 Offline and storage:** service worker app shell (cache-first for assets, network-first for API), offline page, D7 persistent storage, update flow ("New version ready" toast), JSON backup reminder.
- **PART 12 QA and performance:** Lighthouse installability, 60 fps scroll and blur check on a low-end Android and an older iPhone, glass intensity fallback, text zoom 130%, TalkBack/VoiceOver basics, test matrix (Android Chrome browser, TWA, iPhone Safari, iPhone Home Screen, WKWebView wrap, iPad, desktop PWA), final checklist.

## Final checklist (run when I say `DO FINAL CHECK`)
No address bar in the TWA; status bar and nav bar colors match the theme in light, dark and AMOLED; no white flash at launch; content never hides under the notch, Dynamic Island, home indicator or gesture bar; inputs do not zoom on focus; keyboard never covers a field or dialog; back button/swipe closes dialogs first; no rubber-band or pull-to-refresh; UI text is not selectable but notes and references are; press states feel instant; reduced-motion and reduced-transparency respected; works offline after the first load; install prompt only where relevant.

## Start
Reply **READY** now.
