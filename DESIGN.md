# Uyir Nanban by CodeQor — DESIGN.md

> **Language amendment (2026-12-23, owner correction — supersedes any
> language wording below): English | தமிழ் only.** Every displayed string
> is full English or full proper Tamil script; romanised Tamil must never
> display. Switch shows only **English | தமிழ்** (header toggle + Account
> settings), persisted in `localStorage` (`uyir_lang` = `en`/`ta`, legacy
> saved value migrates to Tamil); default Tamil for a Tamil browser
> language, otherwise English. Static no-JS emergency content is English
> with Tamil alongside; 112 is instant in both. The feature formerly
> displayed with a romanised name is **Student Mind / மாணவர் மனம்**
> (route `#/manasu` and CSS identifiers unchanged). API labels are
> `*_en`/`*_ta`; messages follow `?lang=`, `X-Language`, or
> `Accept-Language`. Quoted copy examples below are in English; the Tamil
> equivalents live in `public/app.js` / `lib/help.js`.

**Real-world upgrade design system + screen-by-screen specification**
Owner: Sreejith · Department: UI/UX Designer · Status: ready for Frontend implementation
Scope of this document: design only. No publish / deploy / spend / login-setting change is authorised by this file.

> **One-line promise:** In danger, first **112**. Uyir Nanban helps a person call, tell someone, and take the next safe step — without login, without waiting, without pretending to do things it cannot do.

---

## 0. Non-negotiable product rules (Frontend must not break these)

1. **112 is the main emergency route, always.** Every emergency surface leads with 112. Other numbers (108, 181, 1098, 1930, 14416) are secondary and labelled by use.
2. **Emergency is never blocked.** No login wall, no splash delay, no loading spinner, no permission prompt, no update prompt, no install prompt may sit between opening the app and tapping 112. The 112 control is static HTML (`<a href="tel:112">`) rendered before any JS/API work, and must work with JS disabled, offline, and on a cold PWA start.
3. **Guest-first, said out loud.** Home states plainly: “No login needed. Emergency help is for everyone, always.” / “உள்நுழைவு தேவையில்லை. அவசர உதவி எல்லோருக்கும், எப்போதும்.” Login is asked only at the moment a feature truly needs an account (contacts, donor listing, blood request, mood history, saved trips), with the reason in one line and a “continue as guest” path back.
4. **Tap-to-send, never auto-send.** The app never claims to send SMS/WhatsApp automatically. Every share is a user-tapped link that opens WhatsApp/SMS with prefilled text the user reviews and sends. Wording: “The message goes only when you tap Send.”
5. **No live-tracking claim.** Location is a one-time point the user attaches by tapping. Never write “live location”, “tracking”, or show a moving-map promise. Wording: “Indha min location mattum.”
6. **Honest identity.** Not a government app, not medical/legal advice, not a hospital/blood bank. Disclaimers sit where the decision is made (see §11), not only in the footer.
7. **No emoji as icons.** All UI icons are inline SVG stroke icons (§5). Emoji may appear only inside user-generated/share message text, never as navigation, button, status, or decorative UI iconography.
8. **Panic usability beats beauty.** If a choice trades speed/clarity in an emergency against visual flair, speed wins. One primary action per screen section; destructive/irreversible actions are never the biggest target.

---

## 1. What changed vs. the previous design (summary for reviewers)

| Area | Before | Now |
|---|---|---|
| Identity | Teal `#0F766E` + red on pale mint `#F7FAF9`, emoji icons (🚨🚑🛡️🩸💙👤) | “Uyir Night & Dawn”: deep indigo-navy + dawn amber accent + crimson reserved for SOS; inline SVG line icons only |
| Theme | Light only | Light + dark (system default, manual toggle, persisted), both AA-checked |
| Navigation | 6-item bottom nav incl. Account, emoji + label | 5-item bottom nav (Home, Nearby, Blood, Student Mind, Account) + persistent SOS pill; Accident & Women Safe as first-class home action tiles; full labelled top nav on desktop |
| Home | SOS hero + number grid + situation chips | Emergency-first stack: static 112 hero → situation picker → 4 action tiles → other numbers → trust strip. Guest note above the fold |
| Screens | 6 views | 12 surfaces: Home, Situation result, Accident/CPR, Women Safe Trip (+check-in/overdue/fake call/silent SOS), SOS Builder, Nearby Help, Blood, Student Mind, Account/Contacts, Admin, Trust (Privacy/Terms/About/Feedback), PWA install guidance |
| Trust & safety | Footer disclaimer, blood/Student Mind warnings | Donor badges (self-declared vs admin-verified), request expiry, report-fake flow, admin reports queue, per-screen disclaimers, honest capability copy |
| States | “Loading…” text, toast | Specified loading / empty / error / offline state for every screen (§10) |
| Tokens | 11 ad-hoc variables | Full token set (§3) Frontend must use verbatim; no hard-coded colours in components |

---

## 2. Design principles

1. **One tap to a human.** The fastest path to 112 / a trusted contact is always visible, thumb-reachable, and ≥52px.
2. **Calm, not alarming.** Only SOS is red. Everything else is deep indigo, warm neutrals, and amber highlights, so red keeps its meaning under stress.
3. **English | தமிழ், dignity always.** Short, plain sentences in full English or proper Tamil script; the toggle mirrors every string. No blame, no fear copy, no “you are in danger!!!” theatrics.
4. **Show the next step, not a wall of text.** Numbered steps, one decision at a time, progress where a flow has stages.
5. **Works on a ₹8,000 phone at 2% battery in sunlight.** System fonts, no webfont download, no heavy imagery, high contrast, large targets, offline shell.
6. **Private by default.** Location, phone visibility, reminders, and notifications are opt-in per action, revocable, and explained before the permission prompt.

---

## 3. Design tokens (CSS variables — use these names exactly)

Frontend: define all tokens on `:root`, override under `[data-theme="dark"]`, and reference tokens everywhere. **No raw hex values in component CSS** except inside the token definitions and the fake-call overlay (which mimics a phone call screen).

### 3.1 Colour — light theme (default)

| Token | Value | Use |
|---|---|---|
| `--color-bg` | `#F6F5FB` | Page background (soft lavender-grey, not mint) |
| `--color-surface` | `#FFFFFF` | Cards, sheets, nav |
| `--color-surface-2` | `#EEECF7` | Inset panels, chip fill, skeleton base |
| `--color-ink` | `#14122B` | Primary text |
| `--color-ink-2` | `#45415F` | Secondary text |
| `--color-ink-3` | `#6B6785` | Tertiary/meta text (large or bold only) |
| `--color-border` | `#D9D5EA` | Card/input borders |
| `--color-border-strong` | `#8B86AD` | Input borders, dividers needing visibility |
| `--color-primary` | `#3730A3` | Primary buttons, links, active nav (deep indigo) |
| `--color-primary-hover` | `#2E2787` | Primary hover/active |
| `--color-primary-soft` | `#E4E1FA` | Selected chip/tile fill, info panels |
| `--color-on-primary` | `#FFFFFF` | Text/icons on primary |
| `--color-accent` | `#B45309` | Dawn amber for highlights, streaks, “new” markers (text-safe) |
| `--color-accent-soft` | `#FEF3C7` | Warning/accent panel fill |
| `--color-sos` | `#B42318` | **SOS / call-now only** |
| `--color-sos-hover` | `#912018` | SOS pressed |
| `--color-on-sos` | `#FFFFFF` | Text/icons on SOS |
| `--color-sos-soft` | `#FEF0EF` | SOS-adjacent soft panel (never a button fill) |
| `--color-success` | `#067647` | Success text/icons, verified badge |
| `--color-success-soft` | `#E6F4EA` | Success/verified panel fill |
| `--color-warning-ink` | `#93370D` | Warning text on `--color-accent-soft` |
| `--color-danger-ink` | `#912018` | Error text, destructive labels |
| `--color-focus` | `#F59E0B` | Focus ring (amber, visible on indigo, white, and crimson) |
| `--color-blood` | `#9F1239` | Blood group badge text/border (headings/badges only) |
| `--color-manasu` | `#6D28D9` | Student Mind accents (headings/icons only, body stays ink) |
| `--color-women` | `#0E7490` | Women Safe accents (headings/icons only) |
| `--color-nearby` | `#065F46` | Nearby Help accents (headings/icons only) |

### 3.2 Colour — dark theme (`[data-theme="dark"]`, also `prefers-color-scheme: dark` when user has not chosen)

| Token | Value | Notes |
|---|---|---|
| `--color-bg` | `#0D0B1E` | Deep indigo-night, not pure black (less glare, OLED-friendly) |
| `--color-surface` | `#1A1733` | Cards |
| `--color-surface-2` | `#262142` | Insets/chips |
| `--color-ink` | `#F4F2FF` | Primary text |
| `--color-ink-2` | `#C9C4E6` | Secondary text |
| `--color-ink-3` | `#A49EC4` | Meta text |
| `--color-border` | `#37315E` | Borders |
| `--color-border-strong` | `#6B64A3` | Strong borders |
| `--color-primary` | `#A5B4FC` | Primary becomes light indigo; pair with dark text |
| `--color-primary-hover` | `#C7D2FE` | |
| `--color-primary-soft` | `#2A2660` | Selected fill |
| `--color-on-primary` | `#171233` | Text on primary in dark |
| `--color-accent` | `#FBBF24` | Dawn amber, brighter at night |
| `--color-accent-soft` | `#3A2E10` | |
| `--color-sos` | `#D92D20` | Slightly brighter crimson for dark surfaces |
| `--color-sos-hover` | `#B42318` | |
| `--color-on-sos` | `#FFFFFF` | |
| `--color-sos-soft` | `#3D1712` | |
| `--color-success` | `#32D583` | |
| `--color-success-soft` | `#0E2E1F` | |
| `--color-warning-ink` | `#FCD34D` | |
| `--color-danger-ink` | `#FDA29B` | |
| `--color-focus` | `#FBBF24` | |
| `--color-blood` | `#FDA4AF` | |
| `--color-manasu` | `#C4B5FD` | |
| `--color-women` | `#67E8F9` | |
| `--color-nearby` | `#6EE7B7` | |

Theme behaviour: default follows OS; toggle in header (sun/moon line icon + text label “Dark”/“Light”) and in Account → Settings; choice persists in `localStorage` (`uyir_theme`); `<meta name="theme-color">` updates per theme (`#F6F5FB` / `#0D0B1E`). Never flash the wrong theme: inline a tiny pre-paint script that sets `data-theme` before CSS paints (this script must not delay the static 112 link).

### 3.3 Contrast (WCAG 2.2 AA — verify in implementation, do not regress)

| Pair | Ratio (approx.) | Verdict |
|---|---|---|
| `--color-ink` on `--color-bg` (light) | ~15.5:1 | AAA |
| `--color-ink-2` on `--color-surface` (light) | ~8.9:1 | AAA |
| `--color-ink-3` on `--color-surface` (light) | ~5.4:1 | AA (normal text OK, prefer ≥14px semibold) |
| White on `--color-primary` `#3730A3` | ~9.3:1 | AAA |
| White on `--color-sos` `#B42318` | ~6.6:1 | AA+ (large bold SOS text is AAA) |
| `--color-warning-ink` on `--color-accent-soft` | ~7.0:1 | AAA |
| `--color-success` on `--color-success-soft` | ~5.6:1 | AA |
| `--color-ink` on `--color-bg` (dark) | ~15.8:1 | AAA |
| `--color-ink-2` on `--color-surface` (dark) | ~9.6:1 | AAA |
| `--color-on-primary` on `--color-primary` (dark) | ~8.7:1 | AAA |
| White on `--color-sos` (dark) `#D92D20` | ~5.0:1 | AA |
| `--color-focus` ring vs. adjacent surfaces | ≥3:1 | AA non-text; ring is 3px + 2px offset so it reads on every fill |

Rules: body text is always `--color-ink`/`--color-ink-2`; section accent colours (`blood`, `Student Mind`, `women`, `nearby`) are for headings, icons, and badges only. Colour is never the only signal — pair with icon + text label (e.g. urgency badge shows icon + word, verified badge shows shield-check + “Verified”).

### 3.4 Typography

System stack only (fast, Tamil-capable, zero download):
`--font-sans: system-ui, "Segoe UI", Roboto, "Noto Sans Tamil", "Noto Sans", sans-serif;`
Numeric/timer: `--font-num: ui-monospace, "SF Mono", "Roboto Mono", monospace;` with `font-variant-numeric: tabular-nums` so timers do not jitter.

| Token | Size / line-height / weight | Use |
|---|---|---|
| `--text-display` | 56px / 1.0 / 900 | “112” in SOS hero (64px ≥480px wide) |
| `--text-h1` | 28px / 1.2 / 800 | Screen title (one per screen) |
| `--text-h2` | 21px / 1.3 / 800 | Section title |
| `--text-h3` | 18px / 1.35 / 700 | Card title |
| `--text-body` | 17px / 1.55 / 400 | Body (never below 16px for primary copy) |
| `--text-body-strong` | 17px / 1.55 / 700 | Emphasis, button labels |
| `--text-small` | 15px / 1.5 / 400–600 | Secondary copy, helper text |
| `--text-caption` | 13px / 1.45 / 600 | Meta, timestamps, badges (min size anywhere) |
| `--text-number` | 34px / 1.1 / 900 | Helpline numbers on call cards |
| `--text-timer` | 64px / 1.0 / 900, tabular | CPR / check-in / breathing countdowns |

Headings use `letter-spacing: -0.01em`; the SOS number uses `letter-spacing: 0.04em`. No justified text; left-aligned always (English/தமிழ்). Respect user font scaling: layout must survive 200% text zoom without horizontal scroll or clipped buttons (buttons wrap to two lines rather than truncate).

### 3.5 Spacing, radius, shadow, layout

- Spacing scale (4px base): `--space-1:4px; --space-2:8px; --space-3:12px; --space-4:16px; --space-5:20px; --space-6:24px; --space-8:32px; --space-10:40px; --space-12:48px;`
- Radius: `--radius-sm:10px` (inputs, chips), `--radius-md:16px` (cards, buttons), `--radius-lg:22px` (SOS hero, sheets), `--radius-full:999px` (pills, badges, nav indicator).
- Shadows (light): `--shadow-card: 0 1px 2px rgba(20,18,43,.06), 0 4px 16px rgba(20,18,43,.05);` `--shadow-raised: 0 8px 28px rgba(20,18,43,.16);` `--shadow-sos: 0 10px 28px rgba(180,35,24,.32);`
  Dark: shadows deepen to `rgba(0,0,0,.45)` equivalents; cards rely more on `--color-border` (1px) for separation.
- Content width: `--content-max: 920px` centred; page padding 16px mobile / 24px ≥720px. Reading columns (Trust pages) max 680px.
- Breakpoints: `≤559px` single column; `560–899px` two-column grids; `≥900px` desktop nav + two/three-column grids. No horizontal scroll at 320px.
- Safe areas: bottom nav and SOS pill respect `env(safe-area-inset-bottom)`; content bottom padding = nav height + inset + 24px.

### 3.6 Motion

- `--motion-fast: 120ms; --motion-base: 220ms; --motion-slow: 420ms; --ease-out: cubic-bezier(.2,.8,.25,1);`
- Allowed: button press (scale .99 / darken), card entrance (fade+4px rise, staggered ≤60ms), sheet slide-up, CPR beat pulse, breathing circle scale, skeleton shimmer.
- **`prefers-reduced-motion: reduce`:** disable entrance, shimmer, smooth-scroll, and breathing scale animation (show phase text + countdown numbers instead); CPR beat becomes a colour/opacity flash without scale, and vibration stays opt-in. Also honour an in-app “Reduce motion” toggle in Account → Settings that mirrors the media query.
- Nothing auto-plays sound. Vibration only on CPR beat (toggleable, default on during CPR only) and fake-call ring (user-initiated).

---

## 4. Navigation & chrome

### 4.1 Header (all screens, sticky)
Left: brand mark — inline SVG shield-heart line icon in a `--radius-md` indigo tile + “Uyir Nanban” (800) / “by CodeQor” (caption, `--color-ink-2`). Tapping brand → Home.
Right, in order: language toggle (pill, globe icon + “English”/“தமிழ்”), theme toggle (icon + sr-only label), account chip (person icon + “Login” or first name). All ≥44px tall, 52px preferred; on ≤380px the account chip shows icon only with `aria-label`.
Offline banner (when offline): slim bar under header, wifi-off icon + “You are offline. Emergency numbers and accident steps still work.” Amber-soft fill; never covers the SOS hero; dismissible, reappears on next offline transition.

### 4.2 Bottom nav (mobile <900px) — 5 items, fixed
**Home · Nearby · Blood · Student Mind · Account.** Each item: SVG line icon (24px) + label (12px, 700), min height 64px, full-width tap cell. Active item: `--color-primary`, filled-soft pill behind icon, label underlined offset 3px (not colour-only). Inactive: `--color-ink-2`.
Accident and Women Safe are **not** buried: they are the first two action tiles on Home (§6.1) and also reachable from the SOS Builder / situation results. Rationale to keep: 5 items max for thumb accuracy; emergency actions live on Home where panic users land.
**Persistent SOS pill:** above the bottom nav, right-aligned floating pill “112 Call” (phone icon + text, `--color-sos`, 56px tall) on every screen **except** Home (where the hero is the SOS), fake-call overlay, and when the keyboard is open. It must never overlap a primary submit button: add bottom padding to scroll content and lift the pill above sticky action bars.

### 4.3 Desktop nav (≥900px)
Top bar under header (or merged into header if space allows): Home, Accident, Women Safe, Nearby Help, Blood, Student Mind, Account — text links with icons, active = primary + 3px bottom indicator. Bottom nav and SOS pill hidden; instead a compact red “112 — Call now” button sits at the right end of the desktop nav, always visible. Content grids widen per §3.5; cards do not stretch beyond readable measure.

### 4.4 Routing & back behaviour
Hash routes (shareable, back-button friendly): `#/home #/situation/:id #/accident #/women #/sos-builder #/nearby #/blood #/manasu #/account #/admin #/privacy #/terms #/about #/feedback #/install`.
Route change: move focus to the screen `<h1>` (`tabindex="-1"`), update `document.title` (“Women Safe — Uyir Nanban”), restore scroll for back navigation, reset to top for new navigation. Timers (CPR, check-in, breathing, fake call) keep running only where specified; leaving Accident stops CPR with a toast (“CPR timer niruthitten”); check-in timer persists across screens (§6.4).

---

## 5. Icon system (inline SVG line icons — NO emoji icons)

- Style: 24×24 viewBox, `fill:none; stroke:currentColor; stroke-width:1.8; stroke-linecap:round; stroke-linejoin:round`. Sizes: 20px inline, 24px nav/buttons, 28px tiles, 40px empty states. Decorative icons `aria-hidden="true"`; icon-only buttons get `aria-label` + visible tooltip on desktop hover/focus.
- Implement as a single `<symbol>` sprite or a JS icon map returning inline SVG strings. No icon font, no external request (offline-safe).
- Required icon set (name → use): `shield-heart` (brand), `phone`, `phone-call`, `siren` (SOS), `car-crash`/`ambulance` (accident), `shield` (women safe), `map-pin`, `navigation`, `hospital` (building+cross), `police` (badge/shield-star), `droplet` (blood), `pill`/`pharmacy` (cross in rounded square), `heart-pulse` (CPR/Student Mind), `moon`/`sun` (theme), `globe` (language), `user`, `users` (contacts), `message` (WhatsApp/SMS share — generic chat bubble, no brand glyph redraw), `share`, `copy`, `check`, `check-shield` (verified), `alert-triangle`, `info`, `clock`, `timer`, `bell`, `bell-off`, `wifi-off`, `download`/`install` (arrow into tray), `flag` (report), `search`, `filter`, `x`, `chevron-right`, `chevron-down`, `arrow-left`, `plus`, `trash`, `edit`, `lock`, `eye`, `eye-off`, `wind` (breathing), `calendar`, `flame` (streak — line flame, not emoji), `star` (mood history marker if needed), `settings` (sliders), `log-out`, `file-text` (trust pages), `thumbs-up` (feedback).
- Mood faces: draw five simple line faces (mouth arc varies) as SVG — **not** emoji. Each mood button also has a text label, so the face is never the only signal.
- Fake-call accept/decline: phone icons rotated appropriately (decline = phone rotated 135°), inside 76px circles.

---

## 6. Screens & flows

Conventions for every screen: H1 + one-line purpose → primary action → content → disclaimer/trust note → footer links. Sticky bottom action bar on long forms (primary button full-width, 56px) above the bottom nav. All forms: label above field, helper text below label, error below field in `--color-danger-ink` with alert icon, `aria-describedby` wired, first error focused on submit.

### 6.1 Home / Emergency (`#/home`) — the panic screen
Order top→bottom, above-the-fold priority strict:
1. **Guest strip** (small, calm): check-shield icon + “No login needed. Emergency help is for everyone, always.” (EN: “No login needed. Emergency help is for everyone, always.”)
2. **SOS hero** (static HTML, works pre-JS): full-width `--color-sos` card, `--radius-lg`, `--shadow-sos`, min-height 148px. Contents: siren icon + “IN DANGER” eyebrow, `--text-display` “112”, label “Police / Fire / Ambulance — tap to call”, phone icon in a white-soft circle at right. Whole card is one `<a href="tel:112">`. Pressed state darkens; focus ring amber 3px. Directly under: microcopy “112 is the first number. Free, 24 hours.”
3. **Situation picker** (§6.2): heading “What is the problem? Select” + 6 tiles (2-col mobile, 3-col ≥560px): Road accident, Women danger/harassment, Fire, Child in danger, Cyber fraud (money lost), Feeling very low. Tile: icon 28px + label 17px/700 + sublabel (number it leads to), min-height 84px, `--color-surface`, 2px border; selected/hover border `--color-primary`, fill `--color-primary-soft`.
4. **Action tiles** (2×2 grid, then list on desktop): Accident First Help (→`#/accident`), Women Safe Trip (→`#/women`), Nearby Help (→`#/nearby`), SOS Message Builder (→`#/sos-builder`). Each tile: section-accent icon in soft tile, title, one-line description, chevron. Min-height 96px.
5. **Other helplines** grid (2-col): call cards for 108 Ambulance, 181 Women, 1098 Child, 1930 Cyber fraud, 14416 Tele-MANAS, + “Ellaa numbers-um” link if list grows. Call card: number `--text-number` in `--color-sos` (dark: `--color-danger-ink` for contrast), label, phone icon; whole card tappable, min-height 104px.
6. **Trust strip:** three short lines with icons — “Not a government app — a CodeQor help tool”, “Location only when you tap”, “Messages go only when you send them” + links Privacy / About / Feedback.
7. **Install card** (only if not installed and not dismissed in last 30 days): §6.12 summary + “Install” → `#/install`. Never above the SOS hero, never a modal on first visit.

States: Home has **no loading state** (static + embedded data). If API data refreshes numbers/situations, swap silently without layout shift (reserve heights). Offline: identical screen + offline banner; tel: links unaffected.

### 6.2 Situation picker → result (`#/situation/:id`)
Tapping a tile opens the result as its own screen (deep-linkable, back returns to Home with tile highlighted):
- H1 = situation name; one-line reassurance (“Do not panic. Call first.”).
- **Call card(s):** primary number as SOS-style red button (56px+, number + “Call now”), secondary number as ghost button if applicable (e.g. women danger: 112 primary, 181 secondary; accident: 112 + 108).
- **“What to say on the phone”** script card: `--color-primary-soft` fill, left 5px primary bar, 18px/600 text, copy button (copy icon + “Copy”) with toast confirmation. Script includes blanks in brackets: “[Place/landmark], [what happened], [how many people]”.
- **First steps:** numbered checklist (tap to tick, progress “2/5 done”), each step ≤2 lines, plain words.
- **Next actions row:** context links (accident → CPR timer; women → Safe Trip + SOS builder; fraud → “Call 1930 at once and tell your bank” + do-not-share-OTP warning; Student Mind → Tele-MANAS + breathing).
- Disclaimer line specific to the situation (§11).
Unknown situation id → friendly not-found state with 112 button + Home link (never a blank screen).

### 6.3 Accident — first 10 minutes + CPR timer (`#/accident`)
- Top: warning panel (amber-soft, alert icon): “This is general information only. Call 112 first. This is not medical advice.”
- SOS 112 button (red, full-width) + 108 ghost button side by side on ≥560px.
- **First-10-minutes checklist:** 6 numbered steps (call 112 → scene safe → bleeding pressure → do not move neck/back → CPR if no breathing → recovery position), each a tappable check row (min 56px, checkbox 26px), progress bar + count. Ticking is optional guidance, never gating the CPR timer.
- **CPR timer card:** H2 “CPR Timer — 110 beats a minute”. Beat circle 120px (`--color-sos`, heart-pulse icon + count), `--text-timer` elapsed, counters: compressions + 30-count cycles. Start/Stop is one full-width 60px button (red to start “Start CPR”, ink to stop “Stop”). Beat: pulse scale 1.15 for 120ms each 545ms (110/min); vibration 30ms/beat with a visible toggle (“Vibrate” switch, default on, remembered). Every 30 compressions: brief “30 done — check breathing / swap person” cue text. Reduced-motion: opacity flash, no scale. Screen-reader: `aria-live="off"` during CPR (do not announce every beat); announce start/stop and each 30-cycle politely.
- **Do / Don’t two-column card:** Do (pressure on bleeding, keep warm, note vehicle number) vs Don’t (water/food kudukaadhinga, helmet force panni edukkaadhinga, crowd video edukkaadhinga) with check/x icons.
- **Good Samaritan rights card:** Section 134A in plain language — helping cannot bring a case on you, name need not be given, hospital cannot make you pay, cashless treatment note — with “General information, not legal advice” footnote.
- Fully offline-capable (embedded content). No login anywhere on this screen.

### 6.4 Women Safe Trip (`#/women`)
Header actions first: 112 red button + 181 ghost button (always, before any form).
Sections in order:
1. **Trip form card:** From, To, Vehicle number (optional, uppercase transform, placeholder “TN 11 AB 1234”), Note (driver/colour), Expected reach time (time input, optional — powers check-in). Buttons: “Attach location (only on tap)” ghost with map-pin; status line shows attached coordinates link or “Location not attached yet”. Primary: “Share on WhatsApp” (opens wa.me with prefilled trip text). Secondary: “Save trip” (guest → phone localStorage + note “Saved on this phone only”; logged-in → account). Honest subcopy under share: “The message goes only when you tap Send in WhatsApp. No live tracking.”
2. **Check-in timer card:** “Check in when you reach.” Duration picker chips (15 / 30 / 45 / 60 min + custom from expected reach time). Start → countdown `--text-timer`, progress ring or bar, buttons: “I am safe — reached” (success, ends timer, optional “I reached safely” WhatsApp share), “+10 min” extend, “Cancel timer”. Timer persists across screens (mini-pill above bottom nav: clock icon + remaining; tap returns here) and survives reload via localStorage end-time. **Overdue state:** at zero, card turns amber-soft with alert icon: “Check-in time is over. Are you safe?” + big buttons “I am safe” / “I need help — send SOS” (→ SOS builder prefilled) / “112 call”. If notification permission was granted, fire a local notification; never claim contacts were alerted automatically — copy: “Reminder for you only. You must message your trusted person yourself.”
3. **Fake call card:** explanation (“If someone is troubling you, this looks like an incoming call. Safety tool only, not a real call.”), caller-name input (default “Mother” / “அம்மா”), delay chips (Now / 10 sec / 30 sec), primary button “Start fake call”. Overlay: full-screen call UI (dark `#101820` regardless of theme, avatar circle with user icon, caller name 32px, “Incoming call…”, decline/accept 76px circles, small print “Safety tool — not a real call”). Accept → timer counts up, decline button becomes end-call; end/decline closes and returns focus to the start button. Vibration pattern on ring (user-initiated only). Esc closes on desktop.
4. **Silent SOS card:** “Pesamudiyaadha situation-na” — one big button “Prepare silent SOS message” → SOS builder (§6.5) with women-danger template + location attach prompt. Explain: no sound plays, nothing sends until user taps send in WhatsApp/SMS.
5. **SOS contacts card:** logged-in → contact list with Call + WhatsApp SOS buttons; guest → login prompt card with reason + “Continue as guest” (112/181/trip share still work). Empty contacts → empty state (§10) with “Add a contact” → Account.
Saved trips list (below form): route, vehicle, date, share-again + delete (confirm dialog). Location permission denied → inline calm message + trip share still works without location.

### 6.5 SOS message builder (`#/sos-builder`)
Purpose: build a clear help message in <20 seconds, then tap-to-send.
- **Template chips** (single-select): “I need help”, “I am in danger”, “Problem in the vehicle”, “An accident happened”, “I have not reached, please call”. Selecting fills the message.
- **Fields (all optional except template):** Name (prefill from profile), What happened (short text), Place/landmark, Vehicle number. Location attach button (tap-only) + status.
- **Live preview card:** message exactly as it will send, monospace-ish readable block, character count, Copy button.
- **Recipient picker:** emergency contacts (logged-in) as selectable rows with WhatsApp + SMS buttons each; guest → “Send to someone on WhatsApp” (generic share) + SMS share (`sms:?&body=`) + login nudge for saved contacts.
- Honest footer: “The app never sends automatically. It goes only when you tap Send. If serious, call 112.” + 112 red button pinned in sticky action bar alongside primary share.
- Draft autosaves to localStorage so an interrupted SOS is not lost; “Clear” button wipes it.

### 6.6 Nearby Help (`#/nearby`)
- Category tabs/chips (scrollable row, 52px): Hospital, Police station, Blood bank, Pharmacy. Icons: hospital, police, droplet, pharmacy.
- **Location states (design all four):**
  a. *Not asked:* explainer card — “Location helps show nearby help. Asked only when you tap, never saved.” + primary “Use my location” + secondary “Or type an area / city name” (manual area/city input + search).
  b. *Granted:* results list sorted by distance; each result card: name (H3), category badge, distance (“1.2 km”), address (2 lines max), Open now / Closed badge if data exists (icon + text), buttons: Call (if phone known), “Directions” (opens maps link), Share. Data-source line: “Details come from OpenStreetMap. Call and confirm before going.” (or actual source Frontend/Backend uses — must be named honestly).
  c. *Denied/unavailable:* calm fallback card — “Location permission denied. No problem.” + manual area search prominent + 112/108 buttons + retry-location ghost button. Never a dead end, never repeated nagging.
  d. *Offline / fetch error:* error state (§10) + manual search disabled note + emergency numbers still shown.
- Radius selector (2 / 5 / 10 km chips) when location granted. Results count + “last updated” time.
- No map embed required; list-first (fast, accessible). If a map is added later it must not replace the list and must have a text alternative.
- Disclaimer: “The list is not guaranteed complete — in danger call 112 and they will guide you to a hospital.”

### 6.7 Blood (`#/blood`)
Top warning panel (always): “Verify the request. Never pay anyone for blood. Donate only at a licensed blood bank / hospital.”
Tabs or stacked sections (stacked on mobile, in this order):
1. **Donor search:** blood group select (8 groups), area input, Search button. Results: donor cards — group badge (`--color-blood`), name, area/city, last-donation date + eligibility hint (see below), **trust badge**, Call/WhatsApp buttons only if phone consented; else lock icon + “Phone hidden (no donor consent)”.
   - **Trust badges (exact wording):** `check-shield` + “Admin verified” (success-soft) = admin checked identity/group; `user` + “Self-declared” (surface-2) = donor said so, not checked. Tooltip/expandable line explains the difference. Never show a verified badge the backend did not grant.
   - **Eligibility hint:** if last donation <90 days ago: amber line “Last donation [date] — under 90 days, may not be able to donate. Confirm at the blood bank.” If ≥90 days: neutral “Last donation [date]”. No medical judgement beyond this.
2. **Request board:** filter by group/area; request cards — group badge, urgency badge (Normal/Urgent/Critical with icon+word), units, hospital + area, note, **expiry** (“Open until [date/time]” / “Open for X more hours”), Call + WhatsApp share-card buttons, **Report** button (flag icon + “Report as fake”). Expired/fulfilled requests leave the open board; owner sees status in Account. Sort: critical first, then soonest expiry.
   - **Report fake flow:** tap Report → sheet with reason chips (Fake request / Asking for money / Wrong number / Already fulfilled / Vera) + optional note + Submit. Confirmation toast: “Report anuppiten. Admin check pannuvaanga.” Reporter identity not shown to request owner. Rate-limit copy if repeated.
3. **Create request** (login required, reason stated): group, units (1–20 stepper), hospital, area, contact phone, urgency segmented control, note, **expiry selector** (6 hours / 24 hours / 3 days, default 24h) with helper “When time ends the request closes automatically. You can renew if needed.” Submit → success state with WhatsApp share card preview + Share/Copy; request appears on board.
4. **Become a donor** (login required): group, area, city, phone, last donation date, two separate consent checkboxes (list my name/group/area; also show my phone) — unchecked by default, plain-language. Save → donor card preview showing exactly what others see + badge “Self-declared — the badge changes when admin verifies”. “Remove me from donor list” destructive ghost with confirm.
Guest view: search + board fully usable; create/donor sections show login prompt cards (not hidden — discoverability), emergency note retained.

### 6.8 Student Mind (`#/manasu`)
Tone: warm, zero judgement, no diagnosis language anywhere.
- Top support panel (primary-soft, heart-pulse icon): “This is not a diagnosis or medical advice. If you feel very low, Tele-MANAS 14416 is free to call. If you may harm yourself, call 112.” + call cards 14416 / 112.
- **Mood check-in** (login; guest sees breathing + trusted message + tips, with login prompt for history): 5 mood buttons (SVG line faces + labels Very low → Very good), min 72px tall, selected = Student Mind border + soft fill + check mark. Note (optional, 500 chars), sleep hours (optional). Save → toast + if score ≤2, support card expands immediately (14416 + 112 big buttons + trusted-person message shortcut) — supportive, not alarming, dismissible.
- **History:** 30-day bar chart (CSS bars, Student Mind fill, low days marked with dot + label not colour-only), streak (“X day streak”, flame line icon), last 5 entries list. Empty state: “No check-ins yet. Start today — it takes 10 seconds.”
- **Breathing 4-4-4-4:** circle 160px, phase text + countdown inside (“Breathe in · 3”), Start/Stop 56px. Reduced-motion: no scaling, text/countdown only. Cycles counter; gentle end state “Done. How do you feel?” + mood shortcut.
- **Daily task + exam tips** cards (rotating, embedded offline content).
- **Trusted-person message:** preview + edit-in-place + WhatsApp share (tap-to-send copy as §6.5).
- **Reminder opt-in card:** “Want a daily check-in reminder?” Toggle off by default. Turning on explains first (“A phone notification will come. Turn it off anytime.”) *then* requests notification permission; denied → calm inline note, toggle returns off, no re-nag. Time picker (default 8 PM). Reminder copy is gentle (“Shall we do a mind check-in?”), never guilt-based, and stops after 3 ignored days until user re-enables (state this).

### 6.9 Account & Contacts (`#/account`)
Guest: H1 “Account”, reason line (“Login only for contacts, donor list, mood history and saved trips. Emergency help never needs it.”), Login card + Register card (name, email, password with show/hide eye toggle + strength hint “min 8 letters + number”, optional blood group/area). Inline validation, autocomplete attributes, password managers supported. No OTP/PIN anywhere. “Guest-a continue” link back to Home.
Logged-in:
- Profile card: name, email, blood group, area; Edit inline; Save.
- **Emergency contacts:** list (name, relation, phone; Call + WhatsApp SOS + Edit + Delete per contact), Add form (name, relation, phone with format helper). Max contacts stated if backend caps it. Empty state with why-it-helps copy. Delete = confirm dialog naming the contact.
- **My activity:** my blood requests (status, expiry, renew/fulfil/remove), donor status card (badge, visibility toggles, remove), saved trips, mood streak summary — each linking to its screen.
- **Settings:** language, theme, reduce motion, CPR vibration, reminder toggle/time, notification status. Each setting: label + one-line explanation + switch (52px row).
- Logout (ghost, confirm if check-in timer running: “The check-in timer will continue on this phone”), Delete account (danger zone, typed confirmation, explains data removal) if backend supports it — otherwise the honest “use Feedback to ask for account deletion” route.
- Admin link card only for admin role (→ `#/admin`).

### 6.10 Admin (`#/admin`, admin role only)
Non-admin/Guest hitting route → “This page is for admin only” + Home button (no data leak).
- **Stats row:** cards — users, active donors, open requests, reports pending, trips (counts only, no personal data). Each: big number + label + icon.
- **Reports queue (first, it is the urgent work):** report cards — type (blood request/donor), reason, note, reported item summary, reporter count, time. Actions: “Remove request”, “Deactivate donor”, “Dismiss — no problem”. Each destructive action confirms + toasts + removes from queue. Empty state: “No reports. All good.”
- **Donor verification:** donor list with badge state; “Verify” (grants Admin-verified badge) / “Remove verification” / Deactivate, with confirm and audit note field optional. Show last donation + area to help judgement; phone visible to admin only, labelled as such.
- **Blood requests (all):** status filter chips (Open/Fulfilled/Expired/Removed), remove action, expiry shown.
- Admin UI uses same tokens/components; density may be higher (rows 52px) but tap targets stay ≥44px. No admin action is one-tap destructive without confirm.

### 6.11 Trust pages (`#/privacy`, `#/terms`, `#/about`, `#/feedback`)
Shared layout: back link, H1, “Last updated [date]”, 680px reading column, H2 sections, plain summary box at top (“In short:”) + full text below, language toggle applies.
- **Privacy:** what is collected (account, contacts, donor, mood, trips), what is *not* (no live tracking, location only when tapped and not stored unless in a saved trip/message the user sends, no selling data, no ads), phone-visibility consent, localStorage items listed (language, theme, trip draft, SOS draft, check-in end-time), deletion route, contact.
- **Terms:** help-tool nature, 112 first, not government/medical/legal, blood rules (no payment, licensed banks, verify), fake-request/report consequences, fake-call is a safety tool not for harassment, availability “as-is” without scary legalese.
- **About:** Uyir Nanban by CodeQor, why it exists, who made it, what it can/cannot do (capability table: “Does / Does not” — e.g. Does: call links, prepare messages; Does not: automatic SMS, live tracking, ambulance booking), version.
- **Feedback:** form (category chips: Problem / Idea / Blood report / Vera; message; optional contact), submit → thank-you state with reference note; guest allowed. “In an emergency feedback wait pannaadhinga — 112 call now” line on top.
Footer on all screens: Privacy · Terms · About · Feedback · Install + one-line disclaimer + “Uyir Nanban by CodeQor”.

### 6.12 PWA install guidance (`#/install` + home card)
- Benefit line honest: “Installed, it opens fast from your home screen and emergency numbers work offline.”
- If `beforeinstallprompt` available: primary “Install” button triggers it; outcome toast either way.
- Android Chrome manual steps (numbered, with menu icon): ⋮ menu → “Install app / Add to Home screen” → Install.
- iOS Safari steps: Share icon → “Add to Home Screen” → Add. Note iOS limits honestly (notifications limited).
- Already installed (standalone display-mode): success state “Already installed” + open-app note; hide home install card.
- Dismissal: “Later” hides home card 30 days; never block content, never re-prompt in the same session.

---

## 7. Component inventory (build once, reuse everywhere)

| Component | Spec |
|---|---|
| `SosHero` | §6.1; static HTML; variants: hero (home), bar (sticky action / desktop nav pill) |
| `CallCard` | Number + label + phone icon; whole-card link; min-h 104px; pressed darken |
| `ActionTile` | Icon tile + title + desc + chevron; min-h 96px |
| `SituationTile` | Icon + label + number sublabel; selected state primary border/soft fill |
| `Button` | Primary (indigo), SOS (red), Ghost (2px primary border), Danger-ghost, Success; sizes: default 56px, small 48px (never <44px); full-width mobile in forms; icon+label gap 8px; disabled = 55% opacity + `aria-disabled` handling; loading = spinner + label stays (“Saving…”), width locked |
| `Chip` / `ChipGroup` | 52px pill, single/multi select, selected = primary fill + check icon |
| `SegmentedControl` | Urgency, duration, radius; 52px segments, thumb-friendly |
| `Card` | Surface, 1px border, `--radius-md`, 16–20px padding, `--shadow-card` |
| `WarningPanel` / `InfoPanel` / `SupportPanel` | Amber-soft / primary-soft / success-soft; icon + text; never dismissible if safety-critical (blood, accident, Student Mind tops) |
| `Badge` | Group, urgency, verified, self-declared, open/closed, status; icon + text, caption size, pill |
| `TextField` / `Select` / `Textarea` / `CheckboxRow` / `Switch` | 56px fields, 2px border, `--radius-sm`+2, label/helper/error pattern §6; checkbox 26px in 52px row; switch 52×32 with label row |
| `StepChecklist` | Numbered check rows + progress bar/count |
| `TimerDisplay` | Tabular `--text-timer`, label, counters; CPR/check-in/breathing variants |
| `BeatCircle` / `BreathCircle` | §6.3 / §6.8; reduced-motion variants |
| `MoodPicker` | 5 SVG-face buttons + labels |
| `MoodChart` | CSS bars + text table alternative (`<table>` visually hidden or details) |
| `DonorCard` / `RequestCard` / `ContactRow` / `ResultCard` (nearby) / `ReportCard` (admin) | §6.6–6.10; actions row wraps, primary action first |
| `Sheet` (bottom sheet mobile / dialog desktop) | Report, confirm, share preview; focus trap, Esc/backdrop close, drag handle visual only |
| `ConfirmDialog` | Names the item, destructive button danger-styled, cancel is default focus |
| `Toast` | Bottom above nav/SOS pill, ink surface, icon + text, 4.5s, `role="status"`, action button optional (“Undo” where safe); errors persist until dismissed if action needed |
| `Skeleton` | Surface-2 blocks matching final layout, shimmer unless reduced-motion; never on Home SOS area |
| `EmptyState` | Line icon 40px, one-line title, one-line guidance, one action button |
| `ErrorState` | Alert icon, plain reason, Retry button, emergency fallback line (“In an emergency 112”) |
| `OfflineBanner` | §4.1 |
| `FakeCallOverlay` | §6.4; focus trap, returns focus on close |
| `CheckInMiniPill` | §6.4 persistent timer pill |
| `Footer` | Trust links + disclaimer |

---

## 8. Language & wording guidance

- **English | தமிழ் only** (header pill + settings; persist `uyir_lang` as `en`/`ta`; `<html lang>` switches `en`/`ta` for screen readers). Default: Tamil browser language → Tamil, otherwise English. Toggle label shows the *other* language name (“English” in Tamil mode, “தமிழ்” in English mode).
- Tamil style: proper Tamil script, short simple respectful sentences; common loanwords people actually use (WhatsApp, SOS, CPR) may stay. English mirrors it exactly. Numbers/helpline names stay as-is.
- Every string exists in both languages before ship — no mixed-language screens. Share-message templates also localise, but keep them understandable to any receiver (include 112 line in both).
- Key copy (use verbatim or keep meaning identical):

| Context | தமிழ் | English |
|---|---|---|
| Guest strip | No login needed. Emergency help is for everyone, always. | No login needed. Emergency help is for everyone, always. |
| SOS label | Police / Fire / Ambulance — tap to call | Police / Fire / Ambulance — tap to call |
| SOS microcopy | 112 is the first number. Free, 24 hours. | 112 is the first number. Free, 24 hours. |
| Tap-to-send | The message goes only when you tap Send. App automatic-a anuppadhu. | The message goes only when you tap Send. The app never sends automatically. |
| Location | One-time location only. No live tracking. | One-time location only. No live tracking. |
| Login needed | இந்த வசதிக்கு உள்நுழைவு தேவை. அவசர உதவிக்கு எப்போதும் உள்நுழைவு தேவையில்லை. | Login is needed for this feature. Emergency help never needs it. |
| Offline | You are offline. Emergency numbers and accident steps still work. | You are offline. Emergency numbers and accident steps still work. |
| Error generic | Something went wrong. Try again. In an emergency, call 112. | Something went wrong. Try again. In an emergency, call 112. |
| Blood warning | கோரிக்கையைச் சரிபார்க்கவும். இரத்தத்திற்கு ஒருபோதும் பணம் கொடுக்காதீர்கள். உரிமம் பெற்ற இரத்த வங்கி / மருத்துவமனையில் மட்டுமே தானம் செய்யவும். | Verify the request. Never pay for blood. Donate only at a licensed blood bank / hospital. |
| Student Mind support | இது நோயறிதல் அல்ல. மனம் மிகவும் கஷ்டமாக இருந்தால் Tele-MANAS 14416-ஐ இலவசமாக அழைக்கலாம். | This is not a diagnosis. If you feel very low, Tele-MANAS 14416 is free to call. |
| Overdue check-in | Check-in time is over. Are you safe? | Check-in time is over. Are you safe? |
| Report thanks | Report sent. Admin will check. Thank you. | Report sent. Admin will check. Thank you. |

- Error messages blame the system, never the user (“Check the phone number” not “Invalid input”). Success messages confirm what happened + next step.

---

## 9. Accessibility checklist (Frontend sign-off)

- [ ] 112 reachable by keyboard/screen reader as first meaningful link on Home; skip-link “112-ku po” / “Skip to emergency call” first in DOM.
- [ ] All interactive targets ≥52px tall (nav cells, chips, mood, tiles ≥64px); spacing ≥8px between adjacent targets; no hover-only actions.
- [ ] Focus visible everywhere: 3px `--color-focus` outline, 2px offset, never removed; focus order matches visual order; route change focuses H1; sheets/dialogs trap + return focus.
- [ ] Contrast per §3.3 in both themes; text survives 200% zoom and 320px width; no information by colour alone.
- [ ] Every form field labelled; errors linked via `aria-describedby`, announced (`role="alert"` on submit summary), not colour-only.
- [ ] Icons decorative-hidden or labelled; mood faces + text labels; chart has text alternative; timers do not spam live regions (§6.3).
- [ ] `prefers-reduced-motion` + in-app toggle honoured (§3.6); no flashing >3/sec (CPR beat is 110/min pulse — keep opacity change gentle, no strobe; provide vibration/colour alternative).
- [ ] Language attribute switches with toggle; Tamil strings use simple words screen readers can pronounce.
- [ ] Touch + keyboard + switch access: checklists, chips, segmented controls are real buttons/inputs with pressed/selected states (`aria-pressed`/`aria-checked`).
- [ ] Fake-call overlay and sheets are proper dialogs (`role="dialog"`, `aria-modal`, labelled).
- [ ] Images (if any) have alt text; brand mark is decorative beside text name.

---

## 10. Loading / empty / error / offline — per screen

| Screen | Loading | Empty | Error | Offline |
|---|---|---|---|---|
| Home | None (static) | N/A | API fail → embedded numbers/situations silently | Full function + banner |
| Situation | None (embedded) | Unknown id → not-found + 112 | Embedded fallback | Full function |
| Accident/CPR | None | N/A | N/A (embedded) | Full function incl. timer |
| Women Trip | Skeleton on saved trips/contacts only; form instant | No trips/contacts → empty states + add actions | Save fail → toast + local save fallback note | Form/share/fake call/check-in work; account save queued message “Save again when online” |
| SOS Builder | Instant (local) | No contacts → generic share path | Location fail → inline note, message still sendable | Fully works (draft local) |
| Nearby | Skeleton result cards + “Pakathula theduren…” | No results → widen radius / manual area / 112 line | Fetch fail → ErrorState + retry + manual search | ErrorState + emergency numbers; manual search disabled with reason |
| Blood search/board | Skeleton donor/request cards | No donors/requests → guidance + create-request CTA | ErrorState + retry; warning panel stays | Cached board if available labelled “Offline — pazhaya list”; else ErrorState; call links still work |
| Student Mind | Skeleton chart only; breathing/tips instant | No check-ins → start-today empty state | Save fail → keep entry on screen, retry button (never lose typed note) | Breathing/tips/message work; check-in save shows offline note |
| Account | Skeleton contacts/activity | No contacts/activity → empty states | Login fail → inline error, password kept, no lockout scare copy | Login unavailable note; guest emergency unaffected |
| Admin | Skeleton stats/queue | No reports → positive empty state | ErrorState + retry; no partial destructive actions | “Admin needs internet” + Home link |
| Trust/Feedback | Instant (static) | N/A | Feedback submit fail → keep text, retry | Trust pages cached; feedback shows offline note |
| Install | Instant | Already installed → success state | Prompt unavailable → manual steps | Steps still readable |

Global rules: skeletons match final layout (no jump); spinners only inside buttons; every error state keeps a path to 112; retry never loses user-typed input; toasts confirm success, inline messages carry errors.

---

## 11. Honest disclaimers — exact placement

- **Home trust strip + footer (all screens):** “Uyir Nanban by CodeQor — a help tool. Not a government app. In danger, first 112.”
- **Accident top:** general information, 112 first, not medical advice. **Rights card foot:** not legal advice.
- **Women/SOS share areas:** tap-to-send + no live tracking (§8) directly under the share button, not in small print elsewhere.
- **Nearby results:** data source named + “call and confirm before going” + list-completeness line.
- **Blood top:** verify / no payment / licensed bank only. **Donor card:** badge meaning. **Request card:** expiry visible.
- **Student Mind top:** not diagnosis/medical advice + 14416 + 112. Low-mood support card repeats numbers.
- **Fake call:** “Safety tool — not a real call” in card copy and overlay small print.
- **Check-in overdue:** contacts are *not* auto-alerted; user must send SOS.
- Never use: “guaranteed”, “instant ambulance”, “live tracking”, “automatic SOS sent”, “verified hospital”, or government emblems/names implying official status.

---

## 12. Frontend implementation notes & acceptance criteria

1. Use token names from §3 verbatim; add `[data-theme="dark"]` overrides; pre-paint theme script; update `theme-color` meta per theme (light `#F6F5FB`, dark `#0D0B1E` — replaces old `#0f766e`).
2. Static-first Home: SOS hero + guest strip + helpline links in initial HTML; JS enhances (situations, tiles) without moving the hero. Test: JS off, offline, cold cache — 112 tappable immediately.
3. Replace every emoji icon with the §5 SVG set (nav, brand, buttons, badges, mood faces, fake call). Grep acceptance: no emoji in UI strings except inside share-message templates.
4. Bottom nav 5 items + SOS pill (§4.2); desktop nav ≥900px (§4.3); hash routes (§4.4) with focus/title management.
5. Persist keys: `uyir_lang`, `uyir_theme`, `uyir_trip`, `uyir_sos_draft`, `uyir_checkin_end`, `uyir_install_dismissed`, settings (motion/vibration/reminder). Document any new key in Privacy page.
6. New surfaces needing backend support (flag to Backend/PM, design assumes): nearby search endpoint or client-side OSM query, donor `verified` flag, blood request `expires_at` + renew, report endpoint + admin queue, admin verify/deactivate, feedback endpoint. Until an endpoint exists, UI must show the honest state (e.g. self-declared badge only) — never fake verified/expiry data.
7. Performance budget: no webfonts, no icon fonts, no hero images; CSS+JS remain single-file friendly; first paint is text + SOS. Test on 360px Android Chrome + iOS Safari, light/dark, English/தமிழ், 200% zoom, reduced motion, offline PWA relaunch.
8. Acceptance walkthroughs: (a) cold open → 112 in 1 tap; (b) guest completes trip share + fake call + SOS builder without login prompt; (c) check-in starts, app closed/reopened, overdue state correct; (d) location denied → nearby manual search still useful; (e) blood report → appears in admin queue; (f) mood score 1 → support card with 14416/112; (g) keyboard-only completion of login, contact add, blood request.

---

*Design by UI/UX Designer department, Uyir Nanban by CodeQor. Owner Sreejith approves before publish/deploy. In an emergency design paakaadhinga — 112 call now.*
