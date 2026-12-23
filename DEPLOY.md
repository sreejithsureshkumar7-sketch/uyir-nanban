# Uyir Nanban Deploy Guide — Neon + Render free route

Same route as OfferCheck / SevaiReady. First-deploy steps are below; if
already deployed, see **"Upgrade deploy"** sections. Deploy only after
Sreejith's approval, from his own system/browser. Paste secrets
(`DATABASE_URL`) only in the Render dashboard — **never in chat or
GitHub.**

## Step 1: New Neon project

1. Log in at neon.tech.
2. **New Project** → name `uyirnanban`, region **Singapore**, "Just
   Postgres". (Do not reuse the OfferCheck/SevaiReady database — a new
   project.)
3. Copy the connection string — the **pooled** string (host name contains
   `-pooler`).
4. Keep it safe; do not send it in chat.

## Step 2: GitHub repo (only after approval)

1. Create the public repo: `uyir-nanban`.
2. Push these project files.
3. `.env`, `data/`, `*.db`, `node_modules/` must not be pushed
   (`.gitignore` blocks them — check before pushing).

## Step 3: Render Blueprint

1. Log in at render.com → **New → Blueprint** → select the `uyir-nanban`
   repo.
2. `render.yaml` creates the service automatically: **uyirnanban-codeqor**.
3. When asked for environment variables:
   - `DATABASE_URL` = the Neon pooled connection string (dashboard only).
   - `ADMIN_EMAIL` = your email (registering with it makes you admin;
     otherwise the first registered user is admin).
4. Click Deploy. The first build takes a little time.

## Step 4: Verify

1. Open `https://uyirnanban-codeqor.onrender.com/api/health` →
   `{"ok":true,...,"dbMode":"postgres"}`.
2. Open the homepage and check the 112 button and situation picker.
3. Register (first user = admin), test contact add, donor, blood
   request, mood check-in.
4. Open on the phone and "Add to Home Screen" (PWA).

## Upgrade deploy (2026-12-23 real-world upgrade)

New UI/UX (Uyir Night & Dawn, dark/light, bottom nav, SVG icons), SOS
builder, check-in timer, Nearby Help, donor verified badge, request
expiry/renew, reports, feedback, trust pages, PWA install:

1. **Push only after approval.** With Render **Auto-Deploy on**, the new
   deploy starts automatically after push. If off: Render dashboard →
   service → **Manual Deploy → Deploy latest commit**.
2. **DB migration is automatic and additive only.** On first start the
   new code creates what it needs in Neon Postgres: `donors.verified`,
   `blood_requests.expires_at`, new `reports` + `feedback` tables. Old
   data is not deleted; no manual SQL. Re-running is safe (idempotent).
3. **Old blood requests:** open requests older than 7 days leave the new
   board (expired). The owner logs in and taps **Renew** to bring one
   back. Expected behaviour — not data loss.
4. **Verify after deploy:**
   - `/api/health` → `{"ok":true,...,"dbMode":"postgres"}`. If
     `dbMode` is `sqlite`, `DATABASE_URL` is not set on Render — check it.
   - Homepage: 112 hero, dark/light toggle, bottom nav.
   - **Admin check:** log in with the `ADMIN_EMAIL` address (register
     with it first if needed — that makes you admin). The Account page
     shows the Admin card; Admin page tabs Reports / Donors / Blood
     requests / Feedback open. Note: if another user already registered
     first and is admin, a new registration is not admin —
     `ADMIN_EMAIL` is the route.
   - One test pass: donor search, request expiry badge, report button,
     feedback submit, Nearby Help maps link, PWA install on phone.
5. **Render free sleep:** sleeps after ~15 minutes idle; first open can
   take ~1 minute. Free-plan limit. A paid always-on plan is a future
   choice only — **no need to buy now** (owner decision only). Data stays
   in Neon across sleep/restart.

## Upgrade deploy (2026-12-23 language: English | தமிழ் only)

Language-only change: full English + full Tamil script everywhere, no
other language displayed; no feature/design change beyond language, and
**no database change** (nothing to migrate; live Neon data untouched).

1. **Push only after approval** (Auto-Deploy or Manual Deploy as above).
2. **Verify after deploy:** homepage language toggle switches
   English ↔ தமிழ் and survives reload; 112 hero works in both;
   `GET /api/emergency` returns `label_en`/`label_ta` (no other language
   fields); `GET /api/nearby/categories` returns `label_en`/`label_ta`
   and `note_en`/`note_ta`; an error with `?lang=ta` answers in Tamil.
   Installed PWA users get the new shell via the bumped service-worker
   cache (`uyir-nanban-v3-en-ta`).

## Rollback (if a new deploy has problems)

1. Render dashboard → service → **Deploys** → **Rollback** on the last
   good deploy (or revert the commit on GitHub and push).
2. New DB columns/tables stay — additive only; old code ignores them.
   **Do not delete Neon data or drop tables.**
3. After rollback, re-check `/api/health` (`dbMode":"postgres"`) and the
   homepage 112 button.

## Notes

- Emergency numbers open offline from the PWA cache.
- If something fails, check Render logs; a wrong `DATABASE_URL` stops the
  app starting, and the connection string is never printed in errors.
- Secrets only in the Render dashboard. Never in chat/GitHub.
