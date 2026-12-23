# Uyir Nanban Deploy Guide (Tanglish) — Neon + Render free route

OfferCheck / SevaiReady maariye dhaan. **Innum deploy pannala.**
Sreejith approval apram, avare sondha system/browser-la deploy pannanum.
Secrets (DATABASE_URL) Render dashboard-la mattum paste pannanum —
**chat-la, GitHub-la poda koodadhu.**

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

## Notes

- Render free ~15 nimisham idle-na sleep aagum; first open ~1 nimisham aagalam.
  Data Neon-la irukum, sleep/restart-la pogadhu.
- Emergency numbers offline-layum PWA cache-la open aagum.
- Problem-na Render logs paarunga; DATABASE_URL thappu-na app start aagadhu,
  error-la connection string print aagadhu (safe).
