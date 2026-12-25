# Changelog — Uyir Nanban by CodeQor

## 2026-12-25 — Official-only Blood Help, 1091/104, export + account deletion

Backend change (owner decision: personal-data risk of a public donor list /
request board outweighs its value; official routes only).

- **Removed:** donor list + blood request board server-side. Every
  `/api/donors`, `/api/donor*`, `/api/blood-requests*`,
  `/api/blood/requests/:id/renew`, `/api/admin/donors*` and
  `/api/admin/blood-requests` route answers `410 Gone` (English/Tamil);
  `POST /api/reports` with a donor/blood_request target also answers 410.
  Admin stats no longer expose donor/request counts. Legacy feedback
  category `blood_report` maps to `other`.
- **Startup privacy purge:** rows in the legacy `donors` /
  `blood_requests` tables and legacy donor/request `reports` are deleted
  on startup (SQLite + Postgres, transactional, idempotent). Tables stay
  in the schema (empty) for safe migration/rollback; deleted rows do not
  return on rollback. Accounts/contacts/mood/trips/feedback untouched.
- **Emergency numbers:** 1091 Singappen Force (சிங்கப்பெண் படை) and 104
  TN Health Helpline (தமிழ்நாடு சுகாதார உதவி எண்) added; order is now
  112, 1091, 181, 108, 104, 1098, 1930, 14416.
- **Account self-serve:** `GET /api/profile/export` (JSON download of
  profile/contacts/mood/trips, never password hash/session) and
  `POST /api/profile/delete` (password-confirmed, auth rate limit;
  deletes sessions/contacts/mood/trips/reports filed/account in one
  transaction, clears cookie). Feedback has no account link and is
  neither exported nor deleted with the account.
- Language stays English | தமிழ் only in server strings.
- Tests updated/added (410 matrix, purge on legacy SQLite + pg-mem
  Postgres, export/deletion, 1091/104 order) — see README API table.

## 2026-12-23 — Language: English | தமிழ் only

Owner correction: the app must be in Tamil and English only, no other
language (same correction as OfferCheck, SevaiReady, Padippu Nanban).
Language-only change — no feature/design change beyond what language
needs, no database change.

- Full English + full proper Tamil script (தமிழ்) on every screen:
  navigation, emergency situations + what-to-say scripts + first steps,
  accident/CPR guide, SOS templates + share messages, safe trip / fake
  call, nearby categories, blood donor/request/report flows, Student
  Mind (மாணவர் மனம், formerly displayed with a romanised name) mood /
  breathing / trusted-person message, account/contacts, admin,
  Privacy/Terms/About, feedback, empty/loading/error/offline states,
  PWA manifest, notifications. Romanised Tamil removed from all
  displayed content; brand/proper names (Uyir Nanban, CodeQor, WhatsApp,
  Tele-MANAS) unchanged.
- Language switch shows only **English | தமிழ்** (header toggle +
  Account → Settings), persisted in `localStorage` (`uyir_lang` =
  `en`/`ta`; legacy saved value migrates to Tamil). Default: Tamil
  browser language → Tamil, otherwise English. Static no-JS emergency
  screen is English with Tamil alongside; 112 instant in both.
- API: `*_tanglish` fields replaced by `*_ta` alongside `*_en`
  (emergency numbers/situations/accident guide, nearby categories +
  note, mood support message, donor eligibility note); daily tasks /
  exam tips return `{en, ta}`. Error/validation messages follow
  `?lang=ta|en`, `X-Language`, or `Accept-Language` (default English).
  No romanised Tamil text in any response. (Legacy report/feedback enum
  aliases are still accepted as input for backward compatibility; they
  are never displayed or returned.)
- Service-worker cache bumped (`uyir-nanban-v3-en-ta`) so installed PWAs
  drop the old shell. Docs (README/DEPLOY/DESIGN/CHANGELOG) in English.
- Tests: i18n suite added (en/ta fields, no romanised-Tamil fields or
  text in API/homepage/manifest/app.js, switcher options, Tamil
  emergency/SOS/blood/mood strings, error language) — full suite
  including pg-mem Postgres passes.

## 2026-12-23 — Real-world upgrade (Uyir Night & Dawn)

Design: `DESIGN.md`. Deploy steps: `DEPLOY.md` (additive DB migration
runs automatically; requests older than 7 days leave the board, owner
Renew brings them back).

### UI/UX

- New identity "Uyir Night & Dawn": deep indigo-navy + dawn amber,
  crimson red only for SOS/call-now.
- Dark / light theme: system default, manual toggle, saved on phone.
- 5-item bottom nav (Home · Nearby · Blood · Student Mind · Account),
  persistent "112 Call" SOS pill except on Home; desktop top nav.
- Inline SVG line icons throughout — emoji UI icons removed.
- Home emergency-first: static 112 hero (no JS wait), guest strip,
  situation picker, Accident / Women Safe / Nearby / SOS Builder tiles,
  other helplines, trust strip.
- Loading skeleton / empty / error / offline states, offline banner,
  large tap targets, focus ring, reduced-motion support.
- PWA install guidance (`#/install`): Android prompt/steps, iOS Safari
  steps, already-installed state; home install card 30-day dismiss.
  New offline shell cache; API data never cached.

### Emergency / SOS

- 112 first on every emergency surface; 108 / 181 / 1098 / 1930 / 14416
  secondary, labelled by use case.
- **SOS Message Builder** (`#/sos-builder`): 5 templates, name / what
  happened / place / vehicle, optional one-time location, live preview +
  copy, per-contact WhatsApp/SMS/Call (login) or generic share (guest),
  draft autosave on phone + Clear.
- **Women Safe check-in timer:** 15/30/45/60 minutes, continues across
  pages and app reopen, "I am safe", +10 extend, cancel, overdue screen
  (safe / SOS builder / 112), local notification only with permission.
- Silent SOS from Women Safe goes to the builder; fake call, trip share,
  situation "what to say" scripts continue.
- Honest copy throughout: tap-to-send only (no auto SMS/WhatsApp),
  one-time location only (no live tracking), check-in never alerts
  anyone automatically.

### Nearby

- **Nearby Help** (`#/nearby`): Hospital, Police station, Blood bank,
  Pharmacy. Tap-only location or area/city search, 2/5/10 km radius.
- Google Maps / OpenStreetMap search links only — clearly not an in-app
  verified list or booking; location never reaches the server.
- `GET /api/nearby/categories` (static templates, guest).

### Blood

- **Donor trust badges:** "Admin verified" (admin identity/group check —
  not medical verification) vs "Self-declared". Last-donation 90-day
  eligibility hint with blood-bank confirm note.
- **Request expiry/renew:** 1/3/7 days at create (default 3; API default
  7), expiry badge on board, expired requests leave the open board,
  owner/admin **Renew** (+7 days). Fulfilled cannot renew.
- **Report fake:** donor / blood request report (guests too), reasons +
  details, reporter name hidden from owner.
- Donor phone consent rule continues: without consent it is absent from
  the API.

### Trust

- Privacy, Terms, About, Feedback pages (`#/privacy`, `#/terms`,
  `#/about`, `#/feedback`) — summary + full text, data-delete route,
  "what it does / does not do" table.
- **Feedback** submit (guest allowed): problem / idea / blood report /
  other, optional contact. Page itself says call 112 in an emergency.
- Per-screen disclaimers: not a government app, not medical/legal
  advice, no money for blood, Student Mind is not a diagnosis.

### Admin

- Reports queue first: resolve / dismiss / remove target (request
  remove / donor deactivate).
- Donor verify / unverify + deactivate, with badge state.
- Blood requests status filter (open/fulfilled/expired), feedback list +
  status (new/read/resolved/dismissed).
- Stats extended: reports pending, feedback, verified donors, mood
  check-ins, trips.

### Security / Tests

- New endpoints: `GET /api/nearby/categories`,
  `POST /api/blood-requests/:id/renew`, `POST /api/reports`,
  `POST /api/feedback`, `PATCH /api/admin/donors/:id/verify`,
  `GET /api/admin/reports`, `PATCH /api/admin/reports/:id`,
  `GET /api/admin/feedback`, `PATCH /api/admin/feedback/:id`
  (full list in the `README.md` API section).
- Reports/feedback: rate limit, duplicate check, honeypot field,
  Aadhaar/PAN-like numbers rejected in free text. CSRF origin guard,
  security headers, scrypt + HttpOnly session continue.
- Additive DB migration (SQLite + Postgres): `donors.verified`,
  `blood_requests.expires_at` (old requests backfilled created+7 days),
  `reports` + `feedback` tables; data safe across restart.
- Tests extended: nearby, verified/eligibility, expiry+renew, reports
  queue, feedback, admin stats, rate limits, legacy migration — API
  suite + pg-mem Postgres suite (`npm test`).
