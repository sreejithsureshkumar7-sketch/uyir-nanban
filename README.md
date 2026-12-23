# Uyir Nanban by CodeQor

Orey app, uyir help ellame: **women safety, road accident first help,
emergency call, blood help, student stress / depression support /
loneliness.** Tanglish primary, English toggle. Mobile-first, PWA
(emergency numbers + accident steps offline-layum open aagum).

**Emergency help-ku login eppovum thevai illa.** Account features-ku mattum
login: emergency contacts, donor list, blood request, mood history, trips.

## Features

1. **Guest Emergency** — one-tap call: 112, 108, 181, 1098, 1930, 14416.
   Situation picker (accident / women danger / fire / child / fraud /
   feeling very low) -> correct number + enna pesanum + first steps.
2. **Road Accident Help** — first-10-minutes guide, CPR timer/metronome
   (110/min, 30-count cycles), Good Samaritan rights (Section 134A),
   cashless treatment note. Disclaimer: general info, 112 first.
3. **Women Safe Trip** — trip save (account / phone), WhatsApp share
   message, optional location attach (tap panna mattum permission),
   fake-call safety screen, SOS to emergency contacts. **Live tracking
   illa** — neenga anuppura message mattum.
4. **Blood Help** — donor opt-in (consent), phone shown only if donor
   consents, compatible-group search (exact first), request board
   (create/list/filter/fulfil/admin remove), WhatsApp share card.
   Verify request, blood-ku panam kudukkadhinga, licensed bank mattum.
5. **Student Manasu** — daily mood check-in (score/note/sleep), history
   chart + streak, breathing timer (4-4-4-4), daily task, trusted-person
   message generator, exam tips. **Diagnosis illa**; mood romba low-na
   Tele-MANAS 14416 / 112 guidance perusa varum.
6. **Account** — register/login/logout, scrypt password, HttpOnly session
   cookie (Secure in production), profile, emergency contacts CRUD with
   one-tap call + WhatsApp SOS.
7. **Admin** — first registered user admin; illa `ADMIN_EMAIL` env-la set
   panna andha email admin. Stats, blood request remove, donor deactivate.
   No default password anywhere.
8. **PWA + deploy-ready** — manifest + service worker, `render.yaml`
   (uyirnanban-codeqor), Dockerfile, Neon Postgres when `DATABASE_URL`
   set, SQLite local illana. `GET /api/health` -> `{ok, dbMode}`.

## Run local

```bash
npm install
npm start          # http://127.0.0.1:4175
npm test           # node --test: API suite + pg-mem Postgres suite
```

Node >= 22 thevai (`node:sqlite` use pandrom). Local data `data/app.db`.
Cloud deploy steps: `DEPLOY.md` paarunga (Neon + Render, Tanglish guide).
Secrets eppovum dashboard-la mattum — chat/GitHub-la poda koodadhu.

## Safety / limits

- Idhu medical/legal advice illa, government app-um illa. Aabathu-na 112.
- WhatsApp share link-based dhaan; app automatic-a yaarkum message anuppadhu.
- Location user tap panna mattum; live tracking kedayaadhu.
- Donor phone consent illama API-laye varadhu.
- Mood feature support mattum — diagnosis/treatment kedayaadhu.
