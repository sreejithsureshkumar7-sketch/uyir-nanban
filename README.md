# Uyir Nanban by CodeQor

Orey app, uyir help ellame: **women safety, road accident first help,
emergency call, blood help, nearby help, student stress / depression
support / loneliness.** Tanglish primary, English toggle. Mobile-first PWA
(emergency numbers + accident steps offline-layum open aagum).

**Aabathu-na mudhal-la 112.** 112 dhaan main emergency number
(Police / Fire / Ambulance). Matha numbers use-case padi secondary dhaan:
108 Ambulance, 181 Women, 1098 Child, 1930 Cyber fraud,
14416 Tele-MANAS.

**Emergency help-ku login eppovum thevai illa.** Account features-ku mattum
login: emergency contacts, donor list, blood request create/manage,
mood history, saved trips. Guest-aave emergency, situation help, accident
steps, SOS builder, nearby help, donor search, blood request board,
report, feedback ellame use pannalam.

## UI/UX — “Uyir Night & Dawn” (2026-12-23 upgrade)

- Deep indigo-navy + dawn amber identity; crimson red SOS/call-now-ku mattum.
- **Dark / light theme** — phone system setting default, header / Account-la
  manual toggle, choice phone-laye save aagum.
- **5-item bottom nav** (mobile): Home · Nearby · Blood · Manasu · Account.
  Home thavira matha screens-la persistent **“112 Call” SOS pill**.
  Desktop-la labelled top nav + “112 — Call now” button.
- **Inline SVG line icons** ellame — emoji UI icons kedayaadhu.
- Home emergency-first: static 112 hero (JS/API wait pannaama tap pannalam),
  guest strip, situation picker, Accident / Women Safe / Nearby / SOS
  Builder action tiles, other helplines, trust strip.
- Loading skeleton, empty, error, offline states; offline banner varum,
  aana 112 hero-a maraikaadhu. Large tap targets, focus ring, reduced-motion
  support.
- Design spec: `DESIGN.md` paarunga.

## Features

1. **Guest Emergency** — one-tap call: 112 (main), 108, 181, 1098, 1930,
   14416. Situation picker (accident / women danger / fire / child / fraud /
   feeling very low) -> correct number + “phone-la enna pesanum” script
   (copy pannalam) + first steps checklist.
2. **Road Accident Help** — first-10-minutes guide, CPR timer/metronome
   (110/min, 30-count cycles, vibration toggle), Do / Don’t, Good Samaritan
   rights (Section 134A) + cashless treatment note. General information
   mattum, medical/legal advice illa, 112 first. Offline-layum work aagum.
3. **Women Safe Trip + Check-in** — trip details (from/to, vehicle number,
   note, expected reach time), optional one-time location attach
   (tap panna mattum permission), WhatsApp share message, trip save
   (guest-na phone-la, login-na account-la), fake-call safety screen,
   silent SOS (SOS builder-ku pogum).
   **Check-in timer:** 15 / 30 / 45 / 60 nimisham; vera page ponaalum,
   app close panni open pannaalum timer continue aagum (phone-la save).
   “Naan safe — reach aaiten”, +10 nimisham extend, cancel iruku.
   Time mudinjudhuna overdue screen: “Naan safe” / SOS builder / 112 call.
   Notification permission kuduthirundha phone-la local reminder varalam —
   **trusted person-ku automatic-a alert pogadhu**, neenga dhaan message
   anuppanum.
4. **SOS Message Builder** (`#/sos-builder`) — template chips
   (help venum / aabathula iruken / vehicle prachanai / accident /
   reach aagala), peru, enna aachu, place/landmark, vehicle number,
   optional one-time location, live preview + character count + copy.
   Login contacts-ku per-contact WhatsApp / SMS / Call; guest-ku generic
   WhatsApp / SMS share. Draft phone-laye autosave aagum, Clear-um iruku.
   **Tap-to-send dhaan: neenga WhatsApp/SMS-la Send tap panna dhaan message
   pogum. App automatic-a SMS/WhatsApp anuppadhu.**
5. **Nearby Help** (`#/nearby`) — Hospital, Police station, Blood bank,
   Pharmacy categories. Tap panna mattum location permission, illa area/city
   peru type pannalam; 2 / 5 / 10 km radius choice location irundha.
   **Idhu in-app hospital list / booking illa** — Google Maps /
   OpenStreetMap search links open aagum, details anga irundhu dhaan varum.
   Pogum munna call panni confirm pannunga; list complete-nu guarantee
   illa. Location server-ku pogadhu, save-um aagadhu. Offline-la maps
   open aaga internet venum, aana 112/108 call links irukum.
6. **Blood Help**
   - Donor search: compatible groups-um varum, exact group mudhal-la;
     area filter; last-donation date + 90-naal eligibility hint
     (blood bank-la confirm pannanum — idhu medical judgement illa).
   - **Trust badges:** “Admin verified” = admin identity/group check
     pannirukaanga. **Idhu medical verification illa** — blood test,
     health, donate panna mudiyum-nu guarantee kedayaadhu.
     “Self-declared” = donor sonnadhu, innum check pannala.
     Eppovum neengale verify pannunga.
   - Donor opt-in consent-oda mattum; phone separate consent kudutha
     mattum search-la theriyum, illana API-laye varadhu.
   - Request board: group/area filter, urgency (Normal/Urgent/Critical),
     units, hospital, contact, WhatsApp share card. **Expiry:** create
     pandrappo 1 / 3 / 7 naal select pannalam (default 3 naal; API-la
     expiry sollala-na 7 naal). Time mudinjudhuna request open board-la
     irundhu poyidum; owner **Renew** panna open time extend aagum.
     Fulfilled request renew panna mudiyaadhu — pudhu request podanum.
   - **Report fake:** request / donor rendu-me report pannalam (fake,
     panam ketkaanga, wrong number, already fulfilled, vera) — guest-um
     report pannalam, reporter peru owner-ku theriyaadhu, admin queue-la
     check pannuvaanga.
   - Verify request, blood-ku panam kudukkadhinga, licensed blood bank /
     hospital-la mattum donate pannunga.
7. **Student Manasu** — daily mood check-in (score/note/sleep), 30-day
   history chart + streak, breathing timer (4-4-4-4), daily task,
   trusted-person message, exam tips, opt-in daily reminder (off default;
   permission ketkum munnadi explain pannum). **Diagnosis illa**; mood
   romba low-na Tele-MANAS 14416 / 112 guidance perusa varum.
8. **Trust pages + Feedback** — Privacy (`#/privacy`), Terms (`#/terms`),
   About (`#/about`, “enna pannum / enna pannaadhu” table-oda),
   Feedback (`#/feedback`: problem / idea / blood report / vera;
   guest-um anuppalam). Data delete route Privacy page-la iruku
   (Feedback-la “Data delete” + account email).
9. **Account** — register/login/logout, scrypt password hash, HttpOnly
   session cookie (Secure in production), profile, emergency contacts CRUD
   (max 20) with one-tap call + WhatsApp SOS, settings (language, theme,
   reduce motion, vibration, reminder).
10. **Admin** — first registered user admin; illa `ADMIN_EMAIL` env-la set
    panna andha email admin. Stats, **reports queue** (resolve / dismiss /
    remove target), donor verify/unverify + deactivate, blood requests
    (open/fulfilled/expired filter), feedback list + status. No default
    password anywhere.
11. **PWA install / offline** — manifest + service worker; install guidance
    page (`#/install`): Android Chrome install prompt / menu steps,
    iOS Safari “Add to Home Screen” steps, already-installed state.
    Home install card dismiss panna 30 naal varadhu, emergency-a eppovum
    block pannaadhu. Offline shell cache-la emergency numbers, accident
    steps, SOS builder, trust pages open aagum; **API data cache aagadhu**
    (donor/request/mood-ku internet venum).

## API

Guest routes login thevai illa. Account routes-ku session cookie venum;
admin routes-ku admin role venum.

| Method + path | Use |
|---|---|
| `GET /api/health` | `{ok, app, dbMode}` — `postgres` illa `sqlite` |
| `GET /api/emergency` | Numbers, situations, accident guide, blood groups, tasks/tips |
| `GET /api/nearby/categories` | Nearby category templates (location server-ku varadhu) |
| `POST /api/auth/register` · `POST /api/auth/login` · `POST /api/auth/logout` · `GET /api/auth/me` | Auth |
| `PATCH /api/profile` | Profile update |
| `GET/POST /api/contacts` · `PATCH/DELETE /api/contacts/:id` | Emergency contacts |
| `GET /api/donors?group=&area=` | Donor search (verified badge + eligibility hint) |
| `GET /api/donor/me` · `PUT /api/donor` · `DELETE /api/donor` | Own donor listing |
| `GET /api/blood-requests?group=&area=&status=` | Request board (`open` default; `fulfilled`/`expired`/`all`) |
| `POST /api/blood-requests` | Create (`expiry_days` 1–30, sollala-na 7 naal) |
| `POST /api/blood-requests/:id/renew` | Renew — owner/admin mattum, +7 naal extend |
| `PATCH /api/blood-requests/:id/fulfil` · `DELETE /api/blood-requests/:id` | Fulfil / remove |
| `POST /api/mood` · `GET /api/mood` | Mood check-in + history/streak |
| `GET/POST /api/trips` · `DELETE /api/trips/:id` | Saved trips |
| `POST /api/reports` | Report donor/blood request (guest allowed, rate-limited) |
| `POST /api/feedback` | Feedback (guest allowed, rate-limited) |
| `GET /api/admin/stats` | Admin stats |
| `GET /api/admin/donors` · `PATCH /api/admin/donors/:id/verify` · `PATCH /api/admin/donors/:id/deactivate` | Donor verify/deactivate |
| `GET /api/admin/blood-requests?status=` | All requests |
| `GET /api/admin/reports?status=` · `PATCH /api/admin/reports/:id` | Reports queue (`resolve`/`dismiss`/`remove_target`) |
| `GET /api/admin/feedback?status=` · `PATCH /api/admin/feedback/:id` | Feedback queue/status |

## Run local

```bash
npm install
npm start          # http://127.0.0.1:4175
npm test           # node --test: API suite + pg-mem Postgres suite
```

Node >= 22 thevai (`node:sqlite` use pandrom). Local data `data/app.db`;
`DATABASE_URL` set panna Neon/Postgres use aagum. Cloud deploy steps:
`DEPLOY.md` paarunga (Neon + Render, Tanglish guide).
Secrets eppovum dashboard-la mattum — chat/GitHub-la poda koodadhu.
Upgrade history: `CHANGELOG.md`.

## Safety / honest limits

- **112 dhaan main emergency route.** Idhu government app illa,
  medical/legal advice-um illa, hospital/blood bank-um illa.
  Ambulance/police booking panna mudiyaadhu.
- **Tap-to-send mattum:** app automatic-a SMS/WhatsApp anuppadhu.
  Neenga Send tap panna dhaan message pogum.
- **Live tracking kedayaadhu.** Location neenga tap panna andha nimisham
  mattum attach aagum; server-la save aagadhu.
- **Nearby Help = map links dhaan.** In-app verified hospital list illa;
  Google Maps / OpenStreetMap details-a call panni confirm pannunga.
- **Notifications-ku push server illa.** Check-in / Manasu reminder
  phone-local notification dhaan (permission irundha); app/phone
  restrictions-la sila time varama pogalam, iOS-la limit adhigam.
  Yaarkum automatic alert pogadhu.
- Donor “Admin verified” badge medical verification illa (mela paarunga).
  Donor phone consent illama API-laye varadhu. Blood-ku panam
  kudukkadhinga; licensed bank/hospital-la mattum donate pannunga.
- Mood feature support mattum — diagnosis/treatment kedayaadhu.
- **Render free sleep:** ~15 nimisham idle-na service sleep aagum, first
  open slow-a irukalam (~1 nimisham varai). Install panna PWA-la emergency
  numbers offline shell-la udane open aagum; live data-ku server ezhundhu
  varanum.
