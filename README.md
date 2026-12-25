# Uyir Nanban by CodeQor

One app for life help: **women safety, road accident first help, emergency
call, blood help, nearby help, and student stress / loneliness support.**
**Language: English | தமிழ் only.** Mobile-first PWA — emergency numbers
and accident steps open offline too.

**In danger, call 112 first.** 112 is the main emergency number (Police /
Fire / Ambulance). Others are secondary by use case, in this order: 1091
Singappen Force (சிங்கப்பெண் படை, Tamil Nadu women safety), 181 Women
Helpline, 108 Ambulance, 104 TN Health Helpline (தமிழ்நாடு சுகாதார உதவி
எண்), 1098 Child Helpline, 1930 Cyber fraud, 14416 Tele-MANAS.

**Emergency help never needs login.** Login is only for account features:
emergency contacts, mood history, saved trips, data export and account
deletion. Guests can use emergency help, situation help, accident steps,
the SOS builder, nearby help and feedback. **Blood Help is official-only**
(licensed blood bank / hospital, 104, 112): there is no donor list and no
blood request board — those routes answer `410 Gone`, and any legacy
donor/request/report rows are purged from the database at startup.

## Language (English | தமிழ்)

- Every displayed string is English or proper Tamil script (தமிழ்): all
  screens/navigation, emergency situations + what-to-say scripts,
  accident/CPR guide, SOS templates + share messages, safe trip / fake
  call, nearby categories, official Blood Help, Student Mind
  (மாணவர் மனம்) mood/breathing/trusted-person message, account/contacts,
  admin, Privacy/Terms/About, feedback, empty/loading/error/offline
  states, PWA manifest and notifications. No other language is shown.
- Switch: header button (தமிழ் / English) or Account → Settings →
  Language (English | தமிழ்). Choice saved in `localStorage`
  (`uyir_lang`: `en`/`ta`; a legacy saved value migrates to Tamil). No
  saved choice: Tamil browser language starts in Tamil, otherwise
  English. The static no-JS emergency screen shows English with Tamil
  alongside; 112 works instantly in both.
- API labels return both languages (`label_en`/`label_ta`,
  `title_en`/`title_ta`, `note_en`/`note_ta`, `message_en`/`message_ta`;
  daily tasks / exam tips as `{en, ta}`). Error/validation messages
  follow `?lang=ta|en`, the `X-Language` header (sent by the frontend),
  or `Accept-Language`; default English.

## UI/UX — "Uyir Night & Dawn" (2026-12-23 upgrade)

- Deep indigo-navy + dawn amber identity; crimson only for SOS/call-now.
- **Dark / light theme** — system default, manual toggle in header /
  Account, choice saved on the phone.
- **5-item bottom nav** (mobile): Home · Nearby · Blood · Student Mind ·
  Account; persistent **"112 Call" SOS pill** except on Home; desktop
  labelled top nav + "112 — Call now".
- **Inline SVG line icons** throughout — no emoji UI icons.
- Home is emergency-first: static 112 hero (tappable without waiting for
  JS/API), guest strip, situation picker, Accident / Women Safe / Nearby /
  SOS Builder tiles, other helplines, trust strip.
- Loading skeleton, empty, error and offline states; the offline banner
  never hides the 112 hero. Large tap targets, focus ring, reduced-motion
  support. Design spec: `DESIGN.md`.

## Features

1. **Guest Emergency** — one-tap 112 (main), 1091 Singappen Force, 181, 108, 104 TN Health Helpline, 1098, 1930, 14416.
   Situation picker (accident / women in danger / fire / child / fraud /
   feeling very low) → correct number + "what to say on the phone" script
   (copyable) + first-steps checklist.
2. **Road Accident Help** — first-10-minutes guide, CPR timer/metronome
   (110/min, 30-count cycles, vibration toggle), Do / Do not, Good
   Samaritan rights (Section 134A) + cashless treatment note. General
   information only, not medical/legal advice, 112 first. Works offline.
3. **Women Safe Trip + Check-in** — trip details (from/to, vehicle, note,
   expected reach time), optional one-time location (permission only on
   tap), WhatsApp share, trip save (guest: phone; logged in: account),
   fake-call safety screen, silent SOS. **Check-in timer** 15/30/45/60
   minutes, running across screens and restarts (saved on phone); "I am
   safe — reached", +10 minutes, cancel; overdue screen offers I am safe /
   SOS builder / call 112. Local notification only with permission —
   **never alerts a trusted person automatically**; you send the message.
4. **SOS Message Builder** (`#/sos-builder`) — templates (I need help / I
   am in danger / vehicle problem / accident / not reached), name, what
   happened, place/landmark, vehicle, optional one-time location, live
   preview + character count + copy; per-contact WhatsApp/SMS/Call when
   logged in, generic share as guest; draft autosaves on phone + Clear.
   **Tap-to-send only** — the app never sends SMS/WhatsApp automatically.
5. **Nearby Help** (`#/nearby`) — Hospital, Police station, Blood bank,
   Pharmacy. Location only on tap, or type area/city; 2/5/10 km radius.
   **Not an in-app list or booking** — Google Maps / OpenStreetMap links;
   call and confirm before going; list not guaranteed complete. Location
   never reaches the server. Offline, maps need internet; 112/108 remain.
6. **Blood Help (official-only)** — blood-group compatibility information
   and official routes only: licensed blood bank / hospital (Nearby Help),
   104 TN Health Helpline, 112 in an emergency. **No donor list, no blood
   request board, no personal phone numbers** — the old donor/request/
   report routes answer `410 Gone` (English/Tamil), legacy rows are purged
   at startup, and admin stats carry no donor/request counts. Never pay
   for blood; licensed bank/hospital only.
7. **Student Mind** (மாணவர் மனம்) — daily mood check-in
   (score/note/sleep), 30-day chart + streak, breathing 4-4-4-4, daily
   task, trusted-person message, exam tips, opt-in daily reminder (off by
   default; explains before permission). **Not a diagnosis**; very low
   mood shows Tele-MANAS 14416 / 112 prominently.
8. **Trust + Feedback** — Privacy, Terms, About ("what it does / does not
   do" table), Feedback (problem / idea / other; guest allowed; the legacy
   `blood_report` category maps to `other`). Account data is self-serve:
   export (`GET /api/profile/export`) and password-confirmed deletion
   (`POST /api/profile/delete`) — no need to email anyone.
9. **Account** — register/login/logout, scrypt hash, HttpOnly session
   cookie (Secure in production), profile, contacts CRUD (max 20) with
   one-tap call + WhatsApp SOS, settings (language, theme, reduce motion,
   vibration, reminder), **data export** (JSON download: profile, contacts,
   mood, trips — never the password hash or session) and **account
   deletion** (password-confirmed, rate-limited; deletes sessions,
   contacts, mood, trips, reports filed and the account itself, clears the
   cookie). Feedback has no account link, so it is not in the export and
   is not deleted with the account.
10. **Admin** — first registered user, or `ADMIN_EMAIL` account. Stats
    (users, feedback, mood, trips, contacts — no donor/request counts),
    legacy reports queue (normally empty after the startup purge),
    feedback list + status. No default password anywhere.
11. **PWA install / offline** — manifest + service worker, install page
    (Android prompt/menu steps, iOS Safari steps, already-installed
    state); home install card dismiss hides it 30 days, never blocks
    emergency help. Offline shell opens emergency numbers, accident
    steps, SOS builder, trust pages; **API data is never cached**.

## API

Guest routes need no login; account routes need the session cookie; admin
routes need the admin role. Message language: `?lang=ta|en`,
`X-Language`, or `Accept-Language` (default English); labels return
`*_en` and `*_ta`.

| Method + path | Use |
|---|---|
| `GET /api/health` | `{ok, app, dbMode}` — `postgres` or `sqlite` |
| `GET /api/emergency` | Numbers, situations, accident guide, blood groups, tasks/tips (en/ta) |
| `GET /api/nearby/categories` | Nearby templates (location never reaches server) |
| `POST /api/auth/register` · `POST /api/auth/login` · `POST /api/auth/logout` · `GET /api/auth/me` | Auth |
| `PATCH /api/profile` | Profile update |
| `GET/POST /api/contacts` · `PATCH/DELETE /api/contacts/:id` | Emergency contacts |
| `GET /api/profile/export` | Own data as JSON download (profile, contacts, mood, trips) |
| `POST /api/profile/delete` | Delete own account + linked data (`{password}` confirm) |
| `GET/PUT/DELETE /api/donor*` · `/api/donors` · `/api/blood-requests*` · `/api/admin/donors*` · `/api/admin/blood-requests` | **Removed — `410 Gone`** (official-only Blood Help) |
| `POST /api/mood` · `GET /api/mood` | Check-in + history/streak (support `message_en`/`message_ta`) |
| `GET/POST /api/trips` · `DELETE /api/trips/:id` | Saved trips |
| `POST /api/reports` | **Removed for donor/blood_request targets — `410 Gone`** |
| `POST /api/feedback` | Feedback (guest, rate-limited; legacy `blood_report` → `other`) |
| `GET /api/admin/stats` | Admin stats |
| `GET /api/admin/reports?status=` · `PATCH /api/admin/reports/:id` | Reports queue |
| `GET /api/admin/feedback?status=` · `PATCH /api/admin/feedback/:id` | Feedback queue/status |

## Run locally

```bash
npm install
npm start          # http://127.0.0.1:4175
npm test           # node --test: API suite + pg-mem Postgres suite
```

Node >= 22 (`node:sqlite`). Local data `data/app.db`; set `DATABASE_URL`
for Neon/Postgres. Deploy steps: `DEPLOY.md`. Secrets only in the
dashboard — never chat/GitHub. History: `CHANGELOG.md`.

## Safety / honest limits

- **112 is the main emergency route.** Not a government app, not
  medical/legal advice, not a hospital/blood bank; cannot book ambulance
  or police.
- **Tap-to-send only**; **no live tracking** (one-time location on tap,
  never saved server-side).
- **Nearby Help is map links only** — call to confirm map details.
- **No push server**: reminders are phone-local (permission required),
  may be delayed/dropped by phone restrictions (iOS stricter); nobody is
  alerted automatically.
- Blood Help is official-only: no donor list or request board, no
  personal phone numbers stored for it (legacy rows purged at startup);
  never pay for blood — licensed bank/hospital, 104, or 112.
- Mood feature is support only — not diagnosis/treatment.
- **Render free sleep** (~15 min idle; first open ~1 min): installed PWA
  emergency numbers open from the offline shell; live data waits for wake.
