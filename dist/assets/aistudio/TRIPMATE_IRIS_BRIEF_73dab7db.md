# TRIPMATE UI OVERHAUL BRIEF (read this first)

You are a senior front-end engineer. We are overhauling the UI of my existing **Tripmate** PWA (trip planner, itinerary map, multi-currency budget tracker; IndexedDB; Google Maps; FX rates; JSON backup/restore; CSV export; optional Google sign-in) to an **Iris / ColorOS 17** look. I work in small steps because my AI Studio tokens are limited.

## How we work
1. After reading this file, reply with the single word **READY** and nothing else.
2. I will then send short commands like `DO PART 4`. Do **only** that part.
3. At the end of each part: list changed files in one line each, state any schema additions, then write exactly: `Part N done. Send DO PART N+1.` and stop.
4. Keep ALL existing logic, data, routing and features. Change UI only, unless a part says "new feature". Do not rename or remove anything.
5. Be concise. No long explanations, no re-printing unchanged files. Show only changed files or diffs.
6. If a detail is missing, use `tripmate-iris-theme.css` (attached). If it is still missing, ask me one short question.

## Source of truth
- `tripmate-iris-theme.css` (attached): all colors, radii, sizes, glass materials, motion. Import it globally. Do not invent values.
- Values were read from the Iris UI Catalog (ColorOS look). A few light-mode colors and easing curves are approximate; follow the CSS file.

## Look in one paragraph
Pure black dark theme (`#000`) and soft grey light theme (`#F0F1F2`); blue accent (`#1A8CFF` dark, `#0080FF` light); text at 90 / 54 / 30 percent alpha; flat 20px squircle cards with soft shadow; grouped lists with 36px colored icon tiles; **glass only on floating layers** (nav pill, top-bar buttons, dialogs, sheets, menus, chips) using blur 25-40px, a 1px rim and a layered tint; pill buttons with an accent glow; springy press (scale .96); Lucide icons, 2px stroke; font Plus Jakarta Sans.

## Tokens (also in the CSS file)
| Token | Dark | Light |
|---|---|---|
| background | #000000 | #F0F1F2 |
| elevated card | #2B2B2B | #FFFFFF |
| field | #1F1F1F | #E8E8EC |
| content / secondary / tertiary | white 90 / 54 / 30% | black 90 / 54 / 26% |
| divider | white 20% | black 12% |
| accent | #1A8CFF | #0080FF |
| destructive | #FF6C61 | #DB382C |
| scrim | black 60% | black 40% |
Fixed: warning #F2A33A, presence green #3DDC84, categories Flights #2E86C1, Lodging #8E6BD0, Transit #14A39A, Food #F08A24, trip themes #00796B #C62828 #1565C0 #2E7D32 #EF6C00 #6A1B9A.
Radii: small 10, field 16, card 20, popup 28, sheet 36, pill 999.
Sizes: icon button 40, FAB 56, button 44, text field 52, search 40, message input 44, chip 32, list row 54, icon tile 36, top bar 52, nav pill 56, toolbar 72, switch 44x24, checkbox 20.
Type: display 40/47 w800, large title 32/38 w800, title 30/42 w600, label 18/24 w700, body 14/19 w400.
Motion: press spring (scale .96), indicator spring, page ~320 ms, fade 180 ms, decelerate `cubic-bezier(.36,0,.22,1)`. Respect `prefers-reduced-motion`.

## Component map (Iris name -> Tripmate use)
- Bottom nav pill (glass, 56) -> phone tabs: Trips, Map, Budget, Settings (active = accent pill with label).
- Side rail 88 (tablet) / sidebar 240 (desktop) in glass, "New trip" primary button at the bottom.
- Top bar 52 + glass 40px icon buttons + collapsing large title.
- Segmented tabs (40) and chips (32) -> filters, Itinerary/Packing/Notes, day tabs, role pickers.
- Card (20) -> trip cards, stat cards, totals. Grouped list (row 54, icon tile 36, chevron, inset divider) -> settings, itinerary items, expenses, members.
- Buttons: primary pill with glow, secondary glass, icon 40, round plus / FAB 56, destructive.
- Inputs: field 52, search 40, message input 44, switch, checkbox, slider, progress (bar 8, ring 48).
- Popups: glass dialog (82% wide, max 420, radius 28, buttons 44), glass bottom sheet (radius 36, handle), glass popup menu, toast (glass pill). All with blurred background (14px) + scrim, never larger than the viewport. Desktop/tablet dialogs are centered, 440-520 wide.
- Badge 16, red dot 8, soft shadow `0 6px 20px rgba(0,0,0,.22)`, accent glow under primary buttons and FAB.

## Responsive
Phone <700px: floating nav pill, 16px page padding. Tablet 700-1100: 88px glass rail, 1-2 columns, detail pages = main + 300px side pane. Desktop >1100: 240px glass sidebar, 3-column grids, detail pages = main + 380px side pane, content padding 28. Settings = menu on the left, page on the right on large screens.

## Settings: Material You
A switch in Settings > Appearance, default OFF. OFF = Tripmate blue. ON = override only `--accent`, `--on-accent` from the system palette; backgrounds stay plain. Theme: Auto / Light / Dark, plus AMOLED black option.

## Parts
- **PART 1 Theme and components:** import the CSS, build shared components (Button, Chip, Field, Segmented, Card, GroupedList, Switch, Checkbox, Progress, Badge, IconTile, Toast).
- **PART 2 App shell:** nav pill (phone), rail (tablet), sidebar (desktop), top bar, large title.
- **PART 3 Glass overlays:** GlassDialog, GlassSheet, GlassMenu with blurred background, scrim, spring pop, close via X / scrim / swipe down.
- **PART 4 Trips:** large title, filter chips, trip cards (theme tint, days-left chip, budget chip), FAB; tablet/desktop add 3 stat cards and a "Plan a new trip" tile.
- **PART 5 Trip Detail + Packing + Notes & Docs:** top bar, stat cards, segmented tabs, grouped itinerary list; packing checklist; bookings with reference chip and copy; trip notes. Large screens: main + side pane.
- **PART 6 Map:** rounded map card (keep Google Maps, dark/light map styles), floating day tabs and buttons, glass route sheet.
- **PART 7 Budget:** total card (display numeral, progress), category grouped list, donut/bars, expenses list (table on large screens), FX button.
- **PART 8 Settings + Appearance + Backup & Restore + About:** account card, grouped nav rows, theme segment, switches, backup and CSV cards, about and update.
- **PART 9 Existing pop-ups:** Quick Add Expense, Plan a New Trip, Add Place, Flight details, using the glass dialog.
- **PART 10 Onboarding + first run (new):** 4 steps (Welcome, Build your itinerary, Track spending in any currency, Yours offline-first), skip, dots, Continue / Get started; show once (persist a flag), re-open from About; empty Trips state "No trips yet / Plan a trip / restore from JSON backup". Large screens: split layout.
- **PART 11 Reminders (new):** Allow reminders, check-in, packing, budget 80% alert (toast on large screens), backup reminder; local notifications where allowed; toggles in Settings.
- **PART 12 Budget pace + FX lock (new):** daily pace ring ("SGD 168/day, 4 days left, On track"); bar turns amber at 80%, red over budget; per-trip locked FX rate with "rates as of" and offline cache.
- **PART 13 Quick Add upgrades + split (new):** last-used currency/category, Cash/Card, Paid by chips, receipt photo thumbnail in IndexedDB, who-owes-who summary, swipe (phone) / hover (desktop) Edit/Delete.
- **PART 14 Itinerary features (new):** weather chip per day (optional network), travel-time connectors between stops, destination time zone labels.
- **PART 15 Trip Wallet + Recap (new):** offline large-text PNR / booking view with optional biometric lock; trip recap card with Share and Save as image.
- **PART 16 Collaboration backend (new):** Firebase (Google sign-in, Firestore offline persistence), model `trips/{tripId}` with members and roles owner/editor/viewer, subcollections stops, expenses, packing, notes, comments, activity, invites; each doc has updatedAt, updatedBy, deleted; local IndexedDB cache; upload local trip on Share; Firestore security rules.
- **PART 17 Sharing + roles + members (new):** Share dialog (Editor/Viewer, link, QR, expiry switch, revoke), Join screen, Shared chip and avatar stack, Members page (roles, remove, transfer owner, leave, hide budget from viewers), viewers are read-only.
- **PART 18 Live sync (new):** realtime listeners, offline queue, sync chip (Synced / Syncing / Offline N queued), presence dot, "edited by", activity feed, comments, split and settle (balances, mark settled), conflict toast and Undo.
- **PART 19 More settings (new):** home currency, date/time format, budget alert threshold, app lock (biometric/PIN) and privacy mode, default invite role and expiry, auto-backup, glass intensity (blur strength), text size, reduce motion.
- **PART 20 Final QA:** check every original feature, light/dark/AMOLED, Material You switch, three breakpoints, dialogs stay in the viewport, accessibility (contrast, focus rings, 44px targets), Firestore rules vs roles. List remaining issues.

## Layout reference (design boards)
The design lives in the "Iris Catalog" artifact. If I attach a screenshot of a board with a part, match its layout, spacing and hierarchy; otherwise follow the text above. Attach only the boards for the current part.

| Part | Board | Screen IDs |
|---|---|---|
| 1 Theme, components | Tokens, Components 1-3 | all tokens, nav, buttons, inputs, content, popups |
| 2-4 Shell, Trips | Tripmate in Iris style; Desktop; Tablet | SCR-01; WEB-01 |
| 5 Trip Detail, Packing, Notes | Tripmate in Iris style; Mobile remaining | SCR-02, SCR-02B, SCR-02C; WEB-02 |
| 6 Map | Tripmate in Iris style; Desktop 2; Tablet 2 | SCR-03; WEB-03 |
| 7 Budget | Tripmate in Iris style; Desktop; Tablet 2 | SCR-04; WEB-04 |
| 8 Settings, Backup, About | Tripmate in Iris style; Mobile remaining; Desktop 2 | SCR-05, SCR-07, SCR-08; WEB-05 |
| 9 Pop-ups | Tripmate in Iris style; Mobile remaining | SHT-01, SHT-02, SHT-03, MOD-01 |
| 10 Onboarding | Mobile remaining; Mobile 3; Desktop 2; Tablet 3 | ONB-01 to ONB-05; WEB-06 |
| 11 Reminders | Mobile remaining; Mobile 3; Desktop 2 | RMD-01 to RMD-05; WEB-08 |
| 12-13 Pace, Quick Add v2 | Mobile 3; Desktop 3 | IDE-01, SHT-01 v2; WEB-07 |
| 14-15 Itinerary, Wallet, Recap | Collaboration + ideas | IDE-03, IDE-04, IDE-05 |
| 16-18 Collaboration | Collaboration + ideas; Desktop 3; Tablet 3 | COL-01, 02, 04, 05, 06, 07, 08; WEB-10 |

## Large-screen layout notes (desktop and tablet)
- Shell: glass sidebar 240 (rail 88 on tablet), page title 32/38 at the top left, search pill 280 (170 on tablet), bell and profile buttons at the top right.
- Trips: 3 stat cards, filter chips, card grid (3 columns, 2 on tablet) ending with a dashed "Plan a new trip" tile.
- Trip Detail: main = hero card (title, dates, avatar stack, primary Share button), grouped itinerary list with "edited by" captions; side pane = segmented Activity / Members / Comments, activity card, members card.
- Map: map card fills the main pane with floating day tabs (top left) and zoom / locate buttons (top right); side pane = active trip card + numbered route list with travel-time connectors.
- Budget: row of total, daily pace and FX cards (FX hidden on tablet), then a grouped category list.
- Settings: 300px menu card on the left (selected row highlighted), content on the right: theme segment, Material You and AMOLED switches, glass intensity slider, accessibility switches.
- Onboarding: split layout, large glass hero with a 200px accent circle and four floating glass chips on the left; step label, 46px title, description, 3 feature rows, dots and Back / Continue on the right.
- Members: member list with role pickers, hide-budget switch, Transfer ownership / Leave trip; right column = role-permission grid (View, Edit, Budget, Invite) and invite-link card.
- Split and settle: owed total, per-person balance cards with "Mark settled"; right column = paid-by bars, simplified payments, settlement history.
- Dialogs (Quick Add, Share, Comments, Reminder): centered glass dialog 440-520 wide over the blurred, dimmed screen; the reminder also shows a 340px glass toast at the top right.
- Join invite: centered invite card (460 wide) on the plain background.

## Start
Reply **READY** now.
