# Uyir Nanban Deploy Guide (Tanglish) — Neon + Render free route

OfferCheck / SevaiReady maariye dhaan. Mudhal deploy steps keela iruku;
already deploy pannirundha, **“Upgrade deploy (2026-12-23)”** section
mattum paarunga. Sreejith approval apram, avare sondha system/browser-la
deploy pannanum. Secrets (DATABASE_URL) Render dashboard-la mattum paste
pannanum — **chat-la, GitHub-la poda koodadhu.**

## Step 1: Neon-la pudhu project

1. neon.tech login pannunga.
2. **New Project** -> peru `uyirnanban`, region **Singapore**, "Just Postgres".
   (OfferCheck/SevaiReady database reuse pannadhinga — pudhu project dhaan.)
3. Connection string copy pannunga — **pooled** string venum
   (host name-la `-pooler` irukanum).
4. Andha string-a safe-a veinga; chat-la anuppadhinga.

## Step 2: GitHub repo (approval apram mattum)

1. Public repo create pannunga: `uyir-nanban`.
2. Indha project files push pannunga.
3. `.env`, `data/`, `*.db`, `node_modules/` push aaga koodadhu
   (`.gitignore` already block pannum — push munnadi check pannunga).

## Step 3: Render Blueprint

1. render.com login -> **New -> Blueprint** -> `uyir-nanban` repo select.
2. `render.yaml` automatic-a service create pannum: **uyirnanban-codeqor**.
3. Environment variables kekkum bodhu:
   - `DATABASE_URL` = Neon pooled connection string (dashboard-la mattum).
   - `ADMIN_EMAIL` = unga email (andha email-la register panna admin aagiduvinga;
     illa first register pandravangale admin).
4. Deploy click pannunga. First build konjam time aagum.

## Step 4: Verify

1. `https://uyirnanban-codeqor.onrender.com/api/health` open pannunga ->
   `{"ok":true,...,"dbMode":"postgres"}` varanum.
2. Homepage open panni 112 button, situation picker check pannunga.
3. Register panni (first user = admin), contact add, donor, blood request,
   mood check-in test pannunga.
4. Phone-la open panni home screen-la "Add to Home Screen" pannunga (PWA).

## Upgrade deploy (2026-12-23 real-world upgrade)

Pudhu UI/UX (Uyir Night & Dawn, dark/light, bottom nav, SVG icons),
SOS builder, check-in timer, Nearby Help, donor verified badge,
request expiry/renew, reports, feedback, trust pages, PWA install —
indha upgrade deploy panna:

1. **Approval apram mattum push pannunga.** Push pannadhum Render-la
   **Auto-Deploy on-la irundha** pudhu deploy automatic-a start aagum.
   Auto-Deploy off-na Render dashboard -> service -> **Manual Deploy ->
   Deploy latest commit** click pannunga.
2. **DB migration automatic, additive mattum.** Pudhu code first start-la
   Neon Postgres-la thevaiyaana pudhu columns/tables create pannum:
   donors-la `verified`, blood_requests-la `expires_at`, pudhu
   `reports` + `feedback` tables. Pazhaya data delete aagadhu, manual SQL
   edhuvum run panna thevai illa. Migration marupadiyum run aanaalum
   problem illa (idempotent).
3. **Pazhaya blood requests:** 7 naal-ku mela pazhasaana open requests
   pudhu board-la theriyaadhu (expiry mudinjudhu-nu). Request owner
   login panni **Renew** panna marupadiyum board-ku varum. Idhu expected
   behaviour dhaan — data loss illa.
4. **Verify (deploy mudinjudhum):**
   - `https://uyirnanban-codeqor.onrender.com/api/health` ->
     `{"ok":true,...,"dbMode":"postgres"}` varanum. `dbMode` sqlite-nu
     vandha `DATABASE_URL` Render-la set aagalannu artham — check pannunga.
   - Homepage: 112 hero, dark/light toggle, bottom nav check pannunga.
   - **Admin check:** `ADMIN_EMAIL`-la set panna email-oda login pannunga
     (andha email innum register pannala-na, andha email-laye register
     pannunga — admin aagiduvinga). Account page-la Admin card theriyanum;
     Admin page-la Reports / Donors / Blood requests / Feedback tabs
     open aaganum. Note: already vera user first-register panni admin
     aayirundha, pudhu register admin aagaadhu — `ADMIN_EMAIL` dhaan vazhi.
   - Oru test: donor search, blood request expiry badge, report button,
     feedback submit, Nearby Help maps link, phone-la PWA install.
5. **Render free sleep:** ~15 nimisham idle-na sleep aagum; first open
   ~1 nimisham aagalam. Idhu free plan limit dhaan. Paid always-on plan
   future-la oru choice dhaan — **ippo vaanga thevai illa, vaangadhinga**
   (owner mudivu pannina mattum). Data Neon-la irukum, sleep/restart-la
   pogadhu.

## Rollback (pudhu deploy problem-na)

1. Render dashboard -> service -> **Deploys** -> pazhaya nalla deploy-la
   **Rollback** (illa GitHub-la pazhaya commit revert panni push).
2. DB-la pudhu columns/tables appadiye irukum — additive dhaan, pazhaya
   code adha ignore pannum. **Neon data-va delete pannadhinga, table
   drop pannadhinga.**
3. Rollback apram marupadiyum `/api/health` (`dbMode":"postgres"`) +
   homepage 112 button check pannunga.

## Notes

- Emergency numbers offline-layum PWA cache-la open aagum.
- Problem-na Render logs paarunga; DATABASE_URL thappu-na app start aagadhu,
  error-la connection string print aagadhu (safe).
- Secrets eppovum Render dashboard-la mattum. Chat/GitHub-la poda koodadhu.
