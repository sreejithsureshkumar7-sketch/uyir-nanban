# Changelog — Uyir Nanban by CodeQor

## 2026-12-23 — Real-world upgrade (Uyir Night & Dawn)

Design: `DESIGN.md`. Deploy steps: `DEPLOY.md` (additive DB migration
automatic-a run aagum; pazhaya 7-naal-ku mela requests board-la irundhu
poyidum, owner Renew panna varum).

### UI/UX

- Pudhu identity “Uyir Night & Dawn”: deep indigo-navy + dawn amber,
  crimson red SOS/call-now-ku mattum.
- Dark / light theme: system default, manual toggle, phone-la save.
- 5-item bottom nav (Home · Nearby · Blood · Manasu · Account),
  Home thavira persistent “112 Call” SOS pill; desktop top nav.
- Inline SVG line icons ellame — emoji UI icons remove panniyaachu.
- Home emergency-first: static 112 hero (JS wait illa), guest strip,
  situation picker, Accident / Women Safe / Nearby / SOS Builder tiles,
  other helplines, trust strip.
- Loading skeleton / empty / error / offline states, offline banner,
  large tap targets, focus ring, reduced-motion support.
- PWA install guidance (`#/install`): Android prompt/steps, iOS Safari
  steps, already-installed state; home install card 30-naal dismiss.
  Offline shell cache pudhusu; API data cache aagadhu.

### Emergency / SOS

- 112 main number-nu ella emergency surface-layum mudhal-la; 108 / 181 /
  1098 / 1930 / 14416 secondary, use-case label-oda.
- **SOS Message Builder** (`#/sos-builder`): 5 templates, peru / enna
  aachu / place / vehicle, optional one-time location, live preview +
  copy, per-contact WhatsApp/SMS/Call (login) illa generic share (guest),
  draft phone-la autosave + Clear.
- **Women Safe check-in timer:** 15/30/45/60 nimisham, page maarinaalum /
  app reopen pannaalum continue, “Naan safe”, +10 extend, cancel,
  overdue screen (safe / SOS builder / 112), local notification
  permission irundha mattum.
- Silent SOS Women Safe-la irundhu builder-ku pogum; fake call, trip
  share, situation “enna pesanum” scripts continue aagum.
- Honest copy ellame: tap-to-send dhaan (auto SMS/WhatsApp illa),
  one-time location dhaan (live tracking illa), check-in yaarkum
  automatic alert anuppadhu.

### Nearby

- **Nearby Help** (`#/nearby`): Hospital, Police station, Blood bank,
  Pharmacy. Tap-only location illa area/city search, 2/5/10 km radius.
- Google Maps / OpenStreetMap search links dhaan — in-app verified list /
  booking illa-nu clear-a sollum; location server-ku pogadhu.
- `GET /api/nearby/categories` (static templates, guest).

### Blood

- **Donor trust badges:** “Admin verified” (admin identity/group check —
  medical verification illa) vs “Self-declared”. Last-donation 90-naal
  eligibility hint, blood bank confirm note-oda.
- **Request expiry/renew:** create-la 1/3/7 naal (default 3; API default
  7), expiry badge board-la, expired requests open board-la irundhu
  poyidum, owner/admin **Renew** (+7 naal). Fulfilled renew aagadhu.
- **Report fake:** donor / blood request report (guest-um), reasons +
  details, reporter peru owner-ku theriyaadhu.
- Donor phone consent rule continue: consent illana API-laye varadhu.

### Trust

- Privacy, Terms, About, Feedback pages (`#/privacy`, `#/terms`,
  `#/about`, `#/feedback`) — Tanglish summary + full text, data-delete
  route, “enna pannum / enna pannaadhu” table.
- **Feedback** submit (guest allowed): problem / idea / blood report /
  vera, optional contact. Emergency-na 112-nu page-laye sollum.
- Per-screen disclaimers: government app illa, medical/legal advice
  illa, blood-ku panam illa, Manasu diagnosis illa.

### Admin

- Reports queue mudhal-la: resolve / dismiss / remove target
  (request remove / donor deactivate).
- Donor verify / unverify + deactivate, badge state-oda.
- Blood requests status filter (open/fulfilled/expired), feedback list +
  status (new/read/resolved/dismissed).
- Stats extend: reports pending, feedback, verified donors, mood
  check-ins, trips.

### Security / Tests

- Pudhu endpoints: `GET /api/nearby/categories`,
  `POST /api/blood-requests/:id/renew`, `POST /api/reports`,
  `POST /api/feedback`, `PATCH /api/admin/donors/:id/verify`,
  `GET /api/admin/reports`, `PATCH /api/admin/reports/:id`,
  `GET /api/admin/feedback`, `PATCH /api/admin/feedback/:id`
  (full list `README.md` API section-la).
- Reports/feedback: rate limit, duplicate check, honeypot field,
  Aadhaar/PAN-like numbers free-text-la reject. CSRF origin guard,
  security headers, scrypt + HttpOnly session continue aagum.
- Additive DB migration (SQLite + Postgres): `donors.verified`,
  `blood_requests.expires_at` (pazhaya requests-ku created+7-naal
  backfill), `reports` + `feedback` tables; restart-la data safe.
- Tests extend: nearby, verified/eligibility, expiry+renew, reports
  queue, feedback, admin stats, rate limits, legacy migration —
  API suite + pg-mem Postgres suite (`npm test`).
