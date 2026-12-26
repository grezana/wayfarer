# TRIPMATE EXPO BRIEF (read this first)

You are a senior React Native engineer. We are building **Tripmate** as a real **iOS + Android app from one TypeScript codebase** with **Expo (React Native)**. It replaces my web app. The web app code I attach is the **specification**: reuse its logic (budget, FX, split, pace calculations, data models, export formats) and rebuild the screens as native components. I work in small steps because my AI Studio tokens are limited.

## How we work
1. After reading this file, reply with the single word **READY** and nothing else.
2. I will send `DO PART N`. Do **only** that part.
3. You cannot run commands. Give exact terminal commands under **Run:**, the full content of new files (small files) or minimal diffs, then a short **Verify:** checklist for my phone. Then write exactly: `Part N done. Send DO PART N+1.` and stop.
4. If I paste an error, fix it with the smallest change. Do not re-print unchanged files. Be concise.
5. If a value is missing (app id, Google client IDs, API keys), ask one short question.
6. I develop on **Windows**. iOS builds must use **EAS Build** (cloud). Use the latest stable Expo SDK and TypeScript strict mode.

## What the app must do
- Works **fully offline** with a local database. Sign-in is optional and only used for **backup and sync**.
- **Sign in with Google** (native). On iOS also offer **Sign in with Apple** (App Store expects an equivalent option; re-check the current guideline).
- **Backup and restore** to the user's own **Google Drive app-data folder** (hidden app folder, scope `drive.appdata`), plus manual JSON/CSV export through the share sheet and import from Files.
- Same features as the web app: trips, itinerary (flights, lodging, transit, places), map with route, budget with multi-currency and FX, packing, notes and documents, quick add expense, reminders, onboarding.
- UI identical on iOS and Android: the **Iris** look below.
- Later (not now): collaboration via Firestore. Keep the data layer ready for it (UUID ids, `updatedAt`, `deleted`).

## Stack (decided)
- Expo + `expo-router` (file-based navigation), TypeScript.
- Local DB: `expo-sqlite` (single source of truth), small repository layer, no ORM unless needed (Drizzle is acceptable).
- State: Zustand (UI) + repository queries; no global copy of the whole DB.
- UI: plain React Native components + `react-native-reanimated` + `react-native-gesture-handler` + `react-native-safe-area-context` + `expo-blur` (glass) + `expo-haptics` + `react-native-svg` (donut, ring, bars) + `lucide-react-native` (icons).
- Maps: `react-native-maps` with the Google provider; offline fallback = route list without tiles.
- Auth/Drive: `@react-native-google-signin/google-signin` (needs a **development build**, not Expo Go), `expo-apple-authentication` (iOS), Drive REST calls with `fetch`.
- Other: `expo-notifications`, `expo-local-authentication`, `expo-file-system`, `expo-sharing`, `expo-document-picker`, `expo-image-picker`, `expo-secure-store`, `expo-font` with Plus Jakarta Sans, `expo-linking`.
- Build/test: **EAS** development build on my phone (`npx expo start --dev-client`), EAS Build for releases.

## Folder structure
```
app/                 expo-router routes: (tabs)/trips, map, budget, settings; trip/[id]; modals
src/theme/           tokens.ts, ThemeProvider.tsx, glass.ts
src/ui/              Button, Chip, Card, GroupedList, Segmented, Switch, Field, GlassView, Dialog, Sheet, NavPill, TopBar, Toast
src/db/              schema.ts, migrations.ts, repos/ (trips, stops, expenses, packing, docs, fx, settings), outbox.ts
src/domain/          pure logic ported from the web app: budget.ts, fx.ts, split.ts, pace.ts, export.ts (no React, unit tested)
src/sync/            google.ts, drive.ts, backup.ts, restore.ts, conflicts.ts
src/features/        trips, detail, map, budget, settings, onboarding
```

## Design tokens (Iris look; also in tripmate-iris-theme.css if attached)
```ts
export const dark = { bg:'#000000', elevated:'#2B2B2B', field:'#1F1F1F', ct:'rgba(255,255,255,.90)', ct2:'rgba(255,255,255,.54)', ct3:'rgba(255,255,255,.30)', divider:'rgba(255,255,255,.20)', accent:'#1A8CFF', onAccent:'#FFFFFF', danger:'#FF6C61', rim:'rgba(255,255,255,.20)', scrim:'rgba(0,0,0,.60)' };
export const light = { bg:'#F0F1F2', elevated:'#FFFFFF', field:'#E8E8EC', ct:'rgba(0,0,0,.90)', ct2:'rgba(0,0,0,.54)', ct3:'rgba(0,0,0,.26)', divider:'rgba(0,0,0,.12)', accent:'#0080FF', onAccent:'#FFFFFF', danger:'#DB382C', rim:'rgba(255,255,255,.80)', scrim:'rgba(0,0,0,.40)' };
export const fixed = { warn:'#F2A33A', presence:'#3DDC84', flights:'#2E86C1', lodging:'#8E6BD0', transit:'#14A39A', food:'#F08A24', themes:['#00796B','#C62828','#1565C0','#2E7D32','#EF6C00','#6A1B9A'] };
export const radius = { small:10, field:16, card:20, popup:28, sheet:36, pill:999 };
export const size = { iconBtn:40, fab:56, button:44, field:52, search:40, input:44, chip:32, row:54, tile:36, topbar:52, navPill:56, toolbar:72, switchW:44, switchH:24 };
export const type = { display:{fontSize:40,lineHeight:47,fontWeight:'800'}, largeTitle:{fontSize:32,lineHeight:38,fontWeight:'800'}, title:{fontSize:30,lineHeight:42,fontWeight:'600'}, label:{fontSize:18,lineHeight:24,fontWeight:'700'}, body:{fontSize:14,lineHeight:19,fontWeight:'400'} };
export const motion = { pressScale:0.96, spring:{ damping:14, stiffness:260, mass:0.8 }, pageMs:320, fadeMs:180 };
```
Themes: Auto / Light / Dark / AMOLED (`bg:'#000'`). Accent stays Tripmate blue; an optional Android dynamic-color switch is a later extra.

**Look:** flat 20px cards with soft shadow, grouped lists with 36px colored icon tiles, **glass only on floating layers** (nav pill, top-bar buttons, dialogs, sheets, menus, chips), pill buttons with an accent glow, spring press (scale .96), Lucide icons.
**Glass in React Native:** `GlassView` = `expo-blur` `BlurView` (intensity from the "Glass intensity" setting, tint by theme) + a translucent color overlay + 1px rim border + soft shadow. Android blur can look different or cost performance, so: `intensity 0` or very old device -> solid translucent color without blur. Respect reduce-transparency and reduce-motion.
**Layout:** phone = floating glass nav pill (Trips, Map, Budget, Settings); tablet/iPad = side rail 88, large screens = sidebar 240 with main + side panes. Dialogs: glass card inset 14 from the sides, radius 28, blurred and dimmed background, never taller than the safe area.

## Data model (SQLite; every table has `id` UUID, `updatedAt` ms, `deleted` 0/1)
`trips(name,destination,start,end,currency,budget,theme)`, `stops(tripId,day,category,title,time,status,cost,currency,notes,lat,lng,placeId,sort)`, `flights/lodging/transit` as `stops.category` with a JSON `detail` column, `expenses(tripId,stopId?,category,amount,currency,date,note,paidBy,split,receiptUri)`, `packing(tripId,text,done)`, `docs(tripId,kind,title,ref,notes)`, `fx_rates(base,quote,rate,asOf,lockedTripId?)`, `settings(key,value)`, `outbox(entity,entityId,op,at)`.
Rules: soft delete only; money stored as integer minor units plus currency; times stored with an IANA time zone; migrations versioned (`PRAGMA user_version`).

## Backup and sync design
1. **Manual and auto backup:** export the whole DB as one JSON (same format as the web app's JSON backup so old data can be imported) to Drive `appDataFolder` as `tripmate-backup.json` (keep the last 5 versions as `tripmate-backup-<iso>.json`). Auto-backup weekly and after big changes when online and signed in.
2. **Restore:** list backups, show date/device/counts, restore replaces or merges (user chooses).
3. **Merge rule:** per record, newest `updatedAt` wins; deletes win only if newer; show an Undo toast after a merge.
4. **Account:** works signed out; signing out keeps local data; "Delete account data" removes the Drive backups and signs out (required by the stores for apps with accounts).
5. Receipts (photos) stay local unless "Include receipts" is on (then upload as files in the same folder).

## Parts
- **PART 1 Foundation:** create the Expo project (TypeScript, expo-router), folder structure, install the stack, `tokens.ts`, ThemeProvider (Auto/Light/Dark/AMOLED, persisted), Plus Jakarta Sans, `GlassView`, and the shared UI kit (Button, Chip, Card, GroupedList, Segmented, Switch, Field, Dialog, Sheet, Toast, NavPill tab bar, TopBar with large title). Add a temporary "UI gallery" screen to check dark/light on my phone.
- **PART 2 Data and logic:** SQLite schema + migrations, repositories, port the web app's domain logic into `src/domain` with unit tests (budget totals, FX conversion and lock, split and settle, daily pace, CSV/JSON export), importer for my existing web JSON backup, seed data (Tokyo & Kyoto, Penang & KL).
- **PART 3 Trips and Trip Detail:** Trips screen (chips, trip cards, FAB, empty state), New Trip dialog, Trip Detail (stat cards, segmented Itinerary/Packing/Notes & Docs, day chips, grouped itinerary list), Add Place and Flight dialogs, packing checklist, bookings with copy-to-clipboard reference chips, swipe actions.
- **PART 4 Map and Budget:** Map screen (react-native-maps, Google provider, dark/light styles, numbered pins, dotted route, floating day tabs, route sheet, offline fallback), Budget screen (total with display numeral, pace ring, category list/donut, daily bars, expenses with swipe edit/delete), Quick Add Expense dialog (last-used defaults, Cash/Card, Paid by, receipt photo), FX rates screen with cache and per-trip lock.
- **PART 5 Settings, reminders, onboarding:** Settings screens (Account & Sync placeholder, Appearance with glass intensity, Backup & Restore with manual JSON/CSV share and Files import, About), local notifications (check-in, packing, budget 80%, backup) with permission dialog, biometric lock (Trip Wallet and optional app lock), 4-step onboarding + first-run empty state, haptics, reduce-motion/transparency, tablet/iPad layouts (rail/sidebar, two-pane detail).
- **PART 6 Google sign-in, Drive backup and sync:** Google Cloud + Firebase setup steps (OAuth client IDs for Android and iOS, SHA-1, bundle id, `drive.appdata` scope, consent screen), `google-signin` config plugin and development build, Sign in with Apple on iOS, `drive.ts` (find/create/update/list/download in appDataFolder), backup/restore/merge per the design above, auto-backup scheduling, account deletion, error states (offline, token expired, quota).
- **PART 7 Build, test and release:** EAS setup (`eas.json`: development, preview, production), development build for iPhone and Android, how to test offline (airplane mode), app icons/splash/adaptive icon, permissions strings (`app.json`), privacy policy outline and Data safety / App Privacy answers, store listing text, final QA checklist, release steps for Google Play (closed-test rules for new personal accounts) and App Store (TestFlight).

## Final checklist (when I say `DO FINAL CHECK`)
App works in airplane mode after install; data survives app restart and update; backup creates a file in Drive and restore brings back the exact data; sign-out keeps local data; Google and Apple sign-in work on release builds; account data deletion works; dark/light/AMOLED look right; glass is smooth on an older Android; notifications arrive; Face ID/fingerprint lock works; no secrets committed.

## Start
Reply **READY** now.
