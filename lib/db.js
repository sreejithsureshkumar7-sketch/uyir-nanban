'use strict';
// Database layer — one async interface, two adapters (SevaiReady pattern):
//   DATABASE_URL set   -> cloud Postgres (Neon; data survives free-host sleep)
//   DATABASE_URL unset -> local SQLite file via node:sqlite (dev/tests)
// Blood Help is official-only: there is no donor list and no blood request
// board. The legacy donors / blood_requests tables are kept in the schema
// for safe migration/rollback, but their rows (and legacy donor/request
// reports) are purged on every startup — see purgeLegacyBloodData.
// Live SOS (v1.2): guest live-location sessions. Only SHA-256 hashes of the
// owner/viewer tokens are stored, only the latest point is kept (no trail),
// and location fields are purged the moment a session stops or expires.
// A location-free tombstone row is kept for 24h after stop/expiry so the
// API can answer 410 Gone (known session, ended) instead of 404; after
// that grace the row is deleted (cleanup on create + on startup + on
// access past grace) and the tokens answer 404 like any unknown token.

const crypto = require('node:crypto');

const SCHEMA_VERSION = 4;
// How long a stopped/expired Live SOS tombstone (hashes only, no location)
// is kept so clients see 410 rather than 404.
const LIVE_SOS_TOMBSTONE_GRACE_MS = 24 * 60 * 60 * 1000;
const DAY_MS = 86400e3;
let lastTimestampMs = 0;
function now() {
  const ms = Math.max(Date.now(), lastTimestampMs + 1);
  lastTimestampMs = ms;
  return new Date(ms).toISOString();
}
function buildDb({ mode, q, tx, close }) {
  const count = async (sql, params = []) => Number((await q(sql, params)).rows[0].c);
  // Serialize transactions: SQLite has one connection, and account deletion /
  // the startup purge must not interleave with each other.
  let txChain = Promise.resolve();
  function runTx(fn) {
    const run = () => tx(fn);
    const pending = txChain.then(run, run);
    txChain = pending.catch(() => {});
    return pending;
  }
  // Privacy purge (official-only Blood Help decision): donor/request rows
  // hold personal phone numbers, so they are deleted on startup if the
  // legacy tables exist. Tables stay in the schema (empty) so migration and
  // rollback stay safe; the deleted rows do not come back on rollback.
  // Legacy reports about donors/requests go too — they can carry the same
  // personal details in free text and their targets no longer exist.
  async function purgeLegacyBloodData() {
    return runTx(async (tq) => {
      const reports = await tq(
        "DELETE FROM reports WHERE target_type IN ('donor','blood_request')");
      const requests = await tq('DELETE FROM blood_requests');
      const donors = await tq('DELETE FROM donors');
      return { reports: reports.rowCount, bloodRequests: requests.rowCount, donors: donors.rowCount };
    });
  }

  function publicUser(row) {
    if (!row) return null;
    return {
      id: row.id, name: row.name, email: row.email, role: row.role,
      blood_group: row.blood_group || '', area: row.area || '',
      created_at: row.created_at,
    };
  }

  async function countUsers() { return count('SELECT COUNT(*) AS c FROM users'); }

  async function createUser({ name, email, passwordHash, role = 'user', bloodGroup = '', area = '' }) {
    const id = crypto.randomUUID();
    await q(`INSERT INTO users (id, name, email, password_hash, role, blood_group, area, created_at)
             VALUES ($1,$2,$3,$4,$5,$6,$7,$8)`,
      [id, name, String(email).trim().toLowerCase(), passwordHash, role, bloodGroup || '', area || '', now()]);
    return getUserById(id);
  }
  async function getUserByEmail(email) {
    const { rows } = await q('SELECT * FROM users WHERE email = $1', [String(email).trim().toLowerCase()]);
    return rows[0] || null;
  }
  async function getUserById(id) {
    const { rows } = await q('SELECT * FROM users WHERE id = $1', [id]);
    return rows[0] ? publicUser(rows[0]) : null;
  }
  async function updateProfile(userId, { name, bloodGroup, area }) {
    const cur = await getUserById(userId);
    if (!cur) return null;
    await q('UPDATE users SET name=$1, blood_group=$2, area=$3 WHERE id=$4', [
      name != null ? name : cur.name,
      bloodGroup != null ? bloodGroup : cur.blood_group,
      area != null ? area : cur.area, userId]);
    return getUserById(userId);
  }
  async function setRole(userId, role) {
    await q('UPDATE users SET role=$1 WHERE id=$2', [role, userId]);
    return getUserById(userId);
  }

  async function createSession(userId, tokenHash, expiresAt) {
    const id = crypto.randomUUID();
    await q('INSERT INTO sessions (id,user_id,token_hash,created_at,expires_at) VALUES ($1,$2,$3,$4,$5)',
      [id, userId, tokenHash, now(), expiresAt]);
    return id;
  }
  async function getSessionUser(tokenHash) {
    const { rows } = await q(`SELECT u.*, s.id AS session_id, s.expires_at
      FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token_hash=$1`, [tokenHash]);
    const row = rows[0];
    if (!row) return null;
    if (new Date(row.expires_at).getTime() < Date.now()) {
      await q('DELETE FROM sessions WHERE id=$1', [row.session_id]);
      return null;
    }
    return { ...publicUser(row), sessionId: row.session_id };
  }
  async function deleteSession(tokenHash) { await q('DELETE FROM sessions WHERE token_hash=$1', [tokenHash]); }

  // ---------- emergency contacts ----------
  const contactRow = (r) => ({ id: r.id, name: r.name, relation: r.relation, phone: r.phone, created_at: r.created_at });
  async function listContacts(userId) {
    const { rows } = await q('SELECT * FROM emergency_contacts WHERE user_id=$1 ORDER BY created_at ASC', [userId]);
    return rows.map(contactRow);
  }
  async function createContact(userId, { name, relation, phone }) {
    const id = crypto.randomUUID();
    await q('INSERT INTO emergency_contacts (id,user_id,name,relation,phone,created_at) VALUES ($1,$2,$3,$4,$5,$6)',
      [id, userId, name, relation || '', phone, now()]);
    const { rows } = await q('SELECT * FROM emergency_contacts WHERE id=$1', [id]);
    return contactRow(rows[0]);
  }
  async function updateContact(userId, id, { name, relation, phone }) {
    const { rows } = await q('SELECT * FROM emergency_contacts WHERE id=$1 AND user_id=$2', [id, userId]);
    if (!rows[0]) return null;
    await q('UPDATE emergency_contacts SET name=$1, relation=$2, phone=$3 WHERE id=$4 AND user_id=$5',
      [name != null ? name : rows[0].name, relation != null ? relation : rows[0].relation,
       phone != null ? phone : rows[0].phone, id, userId]);
    const after = await q('SELECT * FROM emergency_contacts WHERE id=$1', [id]);
    return contactRow(after.rows[0]);
  }
  async function deleteContact(userId, id) {
    const res = await q('DELETE FROM emergency_contacts WHERE id=$1 AND user_id=$2', [id, userId]);
    return res.rowCount > 0;
  }

  // ---------- mood check-ins ----------
  const moodRow = (r) => ({
    id: r.id, mood_score: Number(r.mood_score), note: r.note,
    sleep_hours: r.sleep_hours == null ? null : Number(r.sleep_hours),
    checkin_date: r.checkin_date, created_at: r.created_at,
  });
  async function upsertMood(userId, { moodScore, note, sleepHours, checkinDate }) {
    const { rows } = await q('SELECT id FROM mood_checkins WHERE user_id=$1 AND checkin_date=$2', [userId, checkinDate]);
    if (rows[0]) {
      await q('UPDATE mood_checkins SET mood_score=$1, note=$2, sleep_hours=$3 WHERE id=$4',
        [moodScore, note || '', sleepHours, rows[0].id]);
    } else {
      await q(`INSERT INTO mood_checkins (id,user_id,mood_score,note,sleep_hours,checkin_date,created_at)
               VALUES ($1,$2,$3,$4,$5,$6,$7)`,
        [crypto.randomUUID(), userId, moodScore, note || '', sleepHours, checkinDate, now()]);
    }
    const after = await q('SELECT * FROM mood_checkins WHERE user_id=$1 AND checkin_date=$2', [userId, checkinDate]);
    return moodRow(after.rows[0]);
  }
  async function listMood(userId, limit = 60) {
    const { rows } = await q(`SELECT * FROM mood_checkins WHERE user_id=$1
      ORDER BY checkin_date DESC LIMIT ${Math.min(365, Math.max(1, Number(limit) || 60))}`, [userId]);
    return rows.map(moodRow);
  }

  // ---------- safe trips (account-saved) ----------
  const tripRow = (r) => ({
    id: r.id, from_place: r.from_place, to_place: r.to_place,
    vehicle_number: r.vehicle_number, note: r.note, created_at: r.created_at,
  });
  async function createTrip(userId, { fromPlace, toPlace, vehicleNumber, note }) {
    const id = crypto.randomUUID();
    await q('INSERT INTO trips (id,user_id,from_place,to_place,vehicle_number,note,created_at) VALUES ($1,$2,$3,$4,$5,$6,$7)',
      [id, userId, fromPlace, toPlace, vehicleNumber || '', note || '', now()]);
    const { rows } = await q('SELECT * FROM trips WHERE id=$1', [id]);
    return tripRow(rows[0]);
  }
  async function listTrips(userId) {
    const { rows } = await q('SELECT * FROM trips WHERE user_id=$1 ORDER BY created_at DESC LIMIT 50', [userId]);
    return rows.map(tripRow);
  }
  async function deleteTrip(userId, id) {
    const res = await q('DELETE FROM trips WHERE id=$1 AND user_id=$2', [id, userId]);
    return res.rowCount > 0;
  }


  // ---------- Live SOS (guest, latest point only, no trail) ----------
  // Rows hold token HASHES only. lat/lng/accuracy/battery are the single
  // latest point; every update overwrites them. Stop/expiry nulls them.
  async function createLiveSos({ id, ownerHash, viewerHash, expiresAt }) {
    await q(`INSERT INTO live_sos
               (id, owner_hash, viewer_hash, lat, lng, accuracy, battery,
                created_at, updated_at, expires_at, stopped_at)
             VALUES ($1,$2,$3,NULL,NULL,NULL,NULL,$4,NULL,$5,NULL)`,
      [id, ownerHash, viewerHash, now(), expiresAt]);
    return getLiveSosById(id);
  }
  async function getLiveSosById(id) {
    const { rows } = await q('SELECT * FROM live_sos WHERE id=$1', [id]);
    return rows[0] || null;
  }
  async function getLiveSosByViewerHash(viewerHash) {
    const { rows } = await q('SELECT * FROM live_sos WHERE viewer_hash=$1', [viewerHash]);
    return rows[0] || null;
  }
  // Conditional update: never writes a point into a stopped/expired row,
  // even if stop/expiry raced the request. Returns true when written.
  async function updateLiveSosPoint(id, { lat, lng, accuracy, battery, updatedAt }) {
    // $7 duplicates updatedAt: the SQLite adapter maps $n to positional ?
    // in order of appearance, so a reused placeholder would misalign.
    const res = await q(`UPDATE live_sos SET lat=$1, lng=$2, accuracy=$3,
        battery=$4, updated_at=$5
      WHERE id=$6 AND stopped_at IS NULL AND expires_at > $7`,
      [lat, lng, accuracy, battery, updatedAt, id, updatedAt]);
    return res.rowCount > 0;
  }
  // Stop = purge location immediately, keep the tombstone for 410s.
  async function stopLiveSos(id, stoppedAt) {
    const res = await q(`UPDATE live_sos SET stopped_at=$1, lat=NULL, lng=NULL,
        accuracy=NULL, battery=NULL WHERE id=$2 AND stopped_at IS NULL`,
      [stoppedAt, id]);
    return res.rowCount > 0;
  }
  async function purgeLiveSosLocation(id) {
    await q(`UPDATE live_sos SET lat=NULL, lng=NULL, accuracy=NULL, battery=NULL
             WHERE id=$1`, [id]);
  }
  async function deleteLiveSos(id) {
    const res = await q('DELETE FROM live_sos WHERE id=$1', [id]);
    return res.rowCount > 0;
  }
  // Opportunistic cleanup (on create + startup): purge location from every
  // stopped/expired row that still has one (e.g. expired while nobody was
  // watching), and delete tombstones past the 24h grace.
  async function cleanupLiveSos() {
    const nowIso = now();
    const graceCutoff = new Date(Date.now() - LIVE_SOS_TOMBSTONE_GRACE_MS).toISOString();
    await q(`UPDATE live_sos SET lat=NULL, lng=NULL, accuracy=NULL, battery=NULL
             WHERE (stopped_at IS NOT NULL OR expires_at <= $1)
               AND (lat IS NOT NULL OR lng IS NOT NULL
                    OR accuracy IS NOT NULL OR battery IS NOT NULL)`, [nowIso]);
    const res = await q(`DELETE FROM live_sos
             WHERE expires_at <= $1 OR (stopped_at IS NOT NULL AND stopped_at <= $2)`,
      [graceCutoff, graceCutoff]);
    return res.rowCount;
  }

  // ---------- reports (legacy admin queue only) ----------
  // New donor/blood_request reports are refused with 410 in server.js and
  // legacy rows are purged at startup, so this queue is normally empty.
  // It stays readable/actionable for any row that somehow remains.
  const reportRow = (r) => ({
    id: r.id, target_type: r.target_type, target_id: r.target_id,
    reason: r.reason, details: r.details || '',
    reporter_user_id: r.reporter_user_id || null,
    status: r.status, created_at: r.created_at, updated_at: r.updated_at,
  });
  async function getReport(id) {
    const { rows } = await q('SELECT * FROM reports WHERE id=$1', [id]);
    if (!rows[0]) return null;
    return { ...reportRow(rows[0]), target: null };
  }
  async function listReports({ status = 'open' } = {}) {
    const params = [];
    let where = '';
    if (status && status !== 'all') { where = 'WHERE status=$1'; params.push(status); }
    const { rows } = await q(`SELECT * FROM reports ${where} ORDER BY created_at DESC LIMIT 200`, params);
    return rows.map((r) => ({ ...reportRow(r), target: null }));
  }
  // action: resolve | dismiss | remove_target. Returns report, null (missing),
  // or 'already_handled'. The target itself was purged with the donor list /
  // request board, so remove_target only closes the report as 'removed'.
  async function actOnReport(id, action) {
    const { rows } = await q('SELECT * FROM reports WHERE id=$1', [id]);
    if (!rows[0]) return null;
    if (rows[0].status !== 'open') return 'already_handled';
    const status = action === 'resolve' ? 'resolved'
      : action === 'dismiss' ? 'dismissed' : 'removed';
    await q('UPDATE reports SET status=$1, updated_at=$2 WHERE id=$3', [status, now(), id]);
    return getReport(id);
  }

  // ---------- feedback (guest allowed, admin reads) ----------
  const feedbackRow = (r) => ({
    id: r.id, category: r.category, name: r.name || '', contact: r.contact || '',
    message: r.message, status: r.status,
    created_at: r.created_at, updated_at: r.updated_at,
  });
  async function findRecentDuplicateFeedback({ category, message, contact }) {
    const cutoff = new Date(Date.now() - 10 * 60e3).toISOString();
    const { rows } = await q(`SELECT id FROM feedback WHERE category=$1 AND message=$2
      AND contact=$3 AND created_at > $4 LIMIT 1`, [category, message, contact || '', cutoff]);
    return rows.length > 0;
  }
  async function createFeedback({ category, name, contact, message }) {
    const id = crypto.randomUUID();
    const ts = now();
    await q(`INSERT INTO feedback (id,category,name,contact,message,status,created_at,updated_at)
             VALUES ($1,$2,$3,$4,$5,'new',$6,$7)`,
      [id, category, name || '', contact || '', message, ts, ts]);
    const { rows } = await q('SELECT * FROM feedback WHERE id=$1', [id]);
    return feedbackRow(rows[0]);
  }
  async function listFeedback({ status = 'all' } = {}) {
    const params = [];
    let where = '';
    if (status && status !== 'all') { where = 'WHERE status=$1'; params.push(status); }
    const { rows } = await q(`SELECT * FROM feedback ${where} ORDER BY created_at DESC LIMIT 200`, params);
    return rows.map(feedbackRow);
  }
  async function updateFeedbackStatus(id, status) {
    const res = await q('UPDATE feedback SET status=$1, updated_at=$2 WHERE id=$3', [status, now(), id]);
    if (res.rowCount === 0) return null;
    const { rows } = await q('SELECT * FROM feedback WHERE id=$1', [id]);
    return feedbackRow(rows[0]);
  }

  async function adminStats() {
    const openReports = await count("SELECT COUNT(*) AS c FROM reports WHERE status='open'");
    const feedbackCount = await count('SELECT COUNT(*) AS c FROM feedback');
    return {
      users: await count('SELECT COUNT(*) AS c FROM users'),
      openReports,
      reports_open: openReports,
      feedback: feedbackCount,
      feedbackCount,
      feedback_new: await count("SELECT COUNT(*) AS c FROM feedback WHERE status='new'"),
      mood_checkins: await count('SELECT COUNT(*) AS c FROM mood_checkins'),
      trips: await count('SELECT COUNT(*) AS c FROM trips'),
      contacts: await count('SELECT COUNT(*) AS c FROM emergency_contacts'),
    };
  }

  // ---------- account self-serve: data export + deletion ----------
  async function getUserAuth(userId) {
    const { rows } = await q('SELECT id, password_hash FROM users WHERE id=$1', [userId]);
    return rows[0] || null;
  }
  // Everything the account holds, for the owner only. Never includes the
  // password hash or session tokens. Feedback has no account link, so it
  // cannot be attributed to an account and is not part of the export.
  async function exportUserData(userId) {
    const user = await getUserById(userId);
    if (!user) return null;
    const contacts = await listContacts(userId);
    const moodRows = (await q(
      'SELECT * FROM mood_checkins WHERE user_id=$1 ORDER BY checkin_date DESC', [userId])).rows;
    const tripRows = (await q(
      'SELECT * FROM trips WHERE user_id=$1 ORDER BY created_at DESC', [userId])).rows;
    return {
      exported_at: now(),
      user,
      contacts,
      mood: moodRows.map(moodRow),
      trips: tripRows.map(tripRow),
    };
  }
  // Deletes the account and everything linked to it, in one transaction.
  // Reports the user filed are deleted with the account (their free text can
  // identify the reporter). Feedback has no account link and is left as-is.
  // Any legacy donor/request rows for the user go too (normally already
  // purged at startup). Returns false when the user no longer exists.
  async function deleteUserAccount(userId) {
    return runTx(async (tq) => {
      await tq('DELETE FROM sessions WHERE user_id=$1', [userId]);
      await tq('DELETE FROM emergency_contacts WHERE user_id=$1', [userId]);
      await tq('DELETE FROM mood_checkins WHERE user_id=$1', [userId]);
      await tq('DELETE FROM trips WHERE user_id=$1', [userId]);
      await tq('DELETE FROM reports WHERE reporter_user_id=$1', [userId]);
      await tq('DELETE FROM blood_requests WHERE user_id=$1', [userId]);
      await tq('DELETE FROM donors WHERE user_id=$1', [userId]);
      const res = await tq('DELETE FROM users WHERE id=$1', [userId]);
      return res.rowCount > 0;
    });
  }

  return {
    mode, close, publicUser, countUsers, createUser, getUserByEmail, getUserById,
    updateProfile, setRole, createSession, getSessionUser, deleteSession,
    listContacts, createContact, updateContact, deleteContact,
    getReport, listReports, actOnReport,
    findRecentDuplicateFeedback, createFeedback, listFeedback, updateFeedbackStatus,
    upsertMood, listMood, createTrip, listTrips, deleteTrip, adminStats,
    purgeLegacyBloodData, getUserAuth, exportUserData, deleteUserAccount,
    createLiveSos, getLiveSosById, getLiveSosByViewerHash, updateLiveSosPoint,
    stopLiveSos, purgeLiveSosLocation, deleteLiveSos, cleanupLiveSos,
  };
}

// donors / blood_requests / reports stay in the schema for safe migration
// and rollback, but donor/request rows are purged at startup (see
// purgeLegacyBloodData) and no route reads or writes them any more.
const SCHEMA_STATEMENTS = [
  `CREATE TABLE IF NOT EXISTS schema_migrations (
     version INTEGER PRIMARY KEY, applied_at TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS users (
     id TEXT PRIMARY KEY, name TEXT NOT NULL, email TEXT NOT NULL UNIQUE,
     password_hash TEXT NOT NULL, role TEXT NOT NULL DEFAULT 'user'
       CHECK (role IN ('user','admin')),
     blood_group TEXT NOT NULL DEFAULT '', area TEXT NOT NULL DEFAULT '',
     created_at TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS sessions (
     id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id),
     token_hash TEXT NOT NULL UNIQUE, created_at TEXT NOT NULL, expires_at TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS emergency_contacts (
     id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id),
     name TEXT NOT NULL, relation TEXT NOT NULL DEFAULT '', phone TEXT NOT NULL,
     created_at TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS donors (
     user_id TEXT PRIMARY KEY REFERENCES users(id),
     blood_group TEXT NOT NULL, area TEXT NOT NULL, city TEXT NOT NULL DEFAULT '',
     phone TEXT NOT NULL, phone_visible INTEGER NOT NULL DEFAULT 0 CHECK (phone_visible IN (0,1)),
     last_donation_date TEXT, is_active INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0,1)),
     verified INTEGER NOT NULL DEFAULT 0 CHECK (verified IN (0,1)),
     created_at TEXT NOT NULL, updated_at TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS blood_requests (
     id TEXT PRIMARY KEY, user_id TEXT REFERENCES users(id),
     blood_group TEXT NOT NULL, units INTEGER NOT NULL DEFAULT 1,
     hospital TEXT NOT NULL, area TEXT NOT NULL, contact_phone TEXT NOT NULL,
     urgency TEXT NOT NULL DEFAULT 'urgent' CHECK (urgency IN ('normal','urgent','critical')),
     note TEXT NOT NULL DEFAULT '',
     status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open','fulfilled')),
     created_at TEXT NOT NULL, updated_at TEXT NOT NULL, expires_at TEXT)`,
  `CREATE TABLE IF NOT EXISTS mood_checkins (
     id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id),
     mood_score INTEGER NOT NULL CHECK (mood_score BETWEEN 1 AND 5),
     note TEXT NOT NULL DEFAULT '', sleep_hours REAL,
     checkin_date TEXT NOT NULL, created_at TEXT NOT NULL,
     UNIQUE (user_id, checkin_date))`,
  `CREATE TABLE IF NOT EXISTS trips (
     id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id),
     from_place TEXT NOT NULL, to_place TEXT NOT NULL,
     vehicle_number TEXT NOT NULL DEFAULT '', note TEXT NOT NULL DEFAULT '',
     created_at TEXT NOT NULL)`,
  'CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id)',
  'CREATE INDEX IF NOT EXISTS idx_contacts_user ON emergency_contacts(user_id)',
  'CREATE INDEX IF NOT EXISTS idx_donors_group ON donors(blood_group, is_active)',
  'CREATE INDEX IF NOT EXISTS idx_blood_status ON blood_requests(status, created_at)',
  'CREATE INDEX IF NOT EXISTS idx_mood_user ON mood_checkins(user_id, checkin_date)',
  `CREATE TABLE IF NOT EXISTS reports (
     id TEXT PRIMARY KEY,
     target_type TEXT NOT NULL CHECK (target_type IN ('donor','blood_request')),
     target_id TEXT NOT NULL, reason TEXT NOT NULL,
     details TEXT NOT NULL DEFAULT '',
     reporter_user_id TEXT REFERENCES users(id),
     status TEXT NOT NULL DEFAULT 'open'
       CHECK (status IN ('open','resolved','dismissed','removed')),
     created_at TEXT NOT NULL, updated_at TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS feedback (
     id TEXT PRIMARY KEY,
     category TEXT NOT NULL CHECK (category IN ('problem','idea','blood_report','other')),
     name TEXT NOT NULL DEFAULT '', contact TEXT NOT NULL DEFAULT '',
     message TEXT NOT NULL,
     status TEXT NOT NULL DEFAULT 'new'
       CHECK (status IN ('new','read','resolved','dismissed')),
     created_at TEXT NOT NULL, updated_at TEXT NOT NULL)`,
  'CREATE INDEX IF NOT EXISTS idx_trips_user ON trips(user_id, created_at)',
  'CREATE INDEX IF NOT EXISTS idx_reports_status ON reports(status, created_at)',
  'CREATE INDEX IF NOT EXISTS idx_reports_target ON reports(target_type, target_id, reason)',
  'CREATE INDEX IF NOT EXISTS idx_feedback_status ON feedback(status, created_at)',
  // Live SOS (v1.2): hashes only, latest point only. REAL/INTEGER/TEXT are
  // valid in both SQLite and Postgres, so one statement serves both.
  `CREATE TABLE IF NOT EXISTS live_sos (
     id TEXT PRIMARY KEY,
     owner_hash TEXT NOT NULL UNIQUE, viewer_hash TEXT NOT NULL UNIQUE,
     lat REAL, lng REAL, accuracy REAL, battery INTEGER,
     created_at TEXT NOT NULL, updated_at TEXT,
     expires_at TEXT NOT NULL, stopped_at TEXT)`,
  'CREATE INDEX IF NOT EXISTS idx_live_sos_expires ON live_sos(expires_at)',
];

// Additive-only column migrations for databases created before v2 (live Neon
// included): add a column only when it is missing, never drop/rename/retype.
const ADDITIVE_COLUMNS = [
  { table: 'donors', column: 'verified',
    ddl: 'ALTER TABLE donors ADD COLUMN verified INTEGER NOT NULL DEFAULT 0 CHECK (verified IN (0,1))' },
  { table: 'blood_requests', column: 'expires_at',
    ddl: 'ALTER TABLE blood_requests ADD COLUMN expires_at TEXT' },
];
async function recordMigration(q) {
  await q('INSERT INTO schema_migrations (version, applied_at) VALUES ($1,$2) ON CONFLICT (version) DO NOTHING',
    [SCHEMA_VERSION, now()]);
}

function openDb(dbPath) {
  const { DatabaseSync } = require('node:sqlite');
  const raw = new DatabaseSync(dbPath);
  if (dbPath !== ':memory:') raw.exec('PRAGMA journal_mode = WAL;');
  raw.exec('PRAGMA busy_timeout = 5000;');
  raw.exec('PRAGMA foreign_keys = ON;');
  for (const stmt of SCHEMA_STATEMENTS) raw.exec(stmt);
  // Additive columns for pre-v2 files (SQLite has no ADD COLUMN IF NOT EXISTS).
  for (const { table, column, ddl } of ADDITIVE_COLUMNS) {
    const cols = raw.prepare(`PRAGMA table_info(${table})`).all().map((r) => r.name);
    if (!cols.includes(column)) raw.exec(ddl);
  }
  const toSqlite = (sql) => sql.replace(/\$\d+/g, '?');
  const q = async (sql, params = []) => {
    const stmt = raw.prepare(toSqlite(sql));
    if (/^\s*(SELECT|WITH)/i.test(sql)) {
      const rows = stmt.all(...params);
      return { rows, rowCount: rows.length };
    }
    const info = stmt.run(...params);
    return { rows: [], rowCount: Number(info.changes) };
  };
  const tx = async (fn) => {
    raw.exec('BEGIN');
    try { const out = await fn(q); raw.exec('COMMIT'); return out; }
    catch (err) { raw.exec('ROLLBACK'); throw err; }
  };
  const db = buildDb({ mode: 'sqlite', q, tx, close: async () => raw.close() });
  // Purge before the server accepts requests: createDb awaits db.ready.
  db.ready = (async () => {
    await db.purgeLegacyBloodData();
    await db.cleanupLiveSos();
    await recordMigration(q);
  })();
  return db;
}

function postgresSsl(connectionString) {
  try {
    const host = new URL(connectionString).hostname;
    if (host === 'localhost' || host === '127.0.0.1') return false;
    return { rejectUnauthorized: true };
  } catch { return { rejectUnauthorized: true }; }
}

async function openPostgresDb({ connectionString, pool: injectedPool } = {}) {
  let pool = injectedPool;
  let ownPool = false;
  if (!pool) {
    if (!connectionString) throw new Error('DATABASE_URL is not set.');
    let parsed;
    try { parsed = new URL(connectionString); }
    catch { throw new Error('DATABASE_URL format is wrong. Paste the Neon pooled connection string exactly.'); }
    if (!/^postgres(ql)?:$/.test(parsed.protocol)) {
      throw new Error('DATABASE_URL must start with postgresql:// (Neon pooled string).');
    }
    parsed.searchParams.delete('sslmode');
    const { Pool } = require('pg');
    pool = new Pool({
      connectionString: parsed.toString(), ssl: postgresSsl(connectionString),
      max: 5, idleTimeoutMillis: 30000, connectionTimeoutMillis: 10000,
    });
    ownPool = true;
    pool.on('error', (err) => console.error('Database pool error:', err.code || 'unknown'));
  }
  const q = async (sql, params = []) => {
    const res = await pool.query(sql, params);
    return { rows: res.rows, rowCount: res.rowCount == null ? res.rows.length : res.rowCount };
  };
  const tx = async (fn) => {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      const tq = async (sql, params = []) => {
        const res = await client.query(sql, params);
        return { rows: res.rows, rowCount: res.rowCount == null ? res.rows.length : res.rowCount };
      };
      const out = await fn(tq);
      await client.query('COMMIT');
      return out;
    } catch (err) {
      try { await client.query('ROLLBACK'); } catch { /* already rolled back */ }
      throw err;
    } finally { client.release(); }
  };
  try {
    const existing = new Set((await pool.query(
      "SELECT table_name FROM information_schema.tables WHERE table_schema='public'")).rows.map((r) => r.table_name));
    for (const stmt of SCHEMA_STATEMENTS) {
      const m = stmt.match(/CREATE TABLE IF NOT EXISTS (\w+)/);
      if (m && existing.has(m[1])) continue;
      await pool.query(stmt);
    }
    // Additive columns for pre-v2 databases (live Neon): only when missing.
    const colRows = (await pool.query(
      "SELECT table_name, column_name FROM information_schema.columns WHERE table_schema='public'")).rows;
    const haveColumn = new Set(colRows.map((r) => `${r.table_name}.${r.column_name}`));
    for (const { table, column, ddl } of ADDITIVE_COLUMNS) {
      if (!haveColumn.has(`${table}.${column}`)) await pool.query(ddl);
    }
    const db = buildDb({ mode: 'postgres', q, tx, close: async () => { await pool.end(); } });
    await db.purgeLegacyBloodData();
    await db.cleanupLiveSos();
    await recordMigration(q);
    db.ready = Promise.resolve();
    return db;
  } catch (err) {
    if (ownPool) { try { await pool.end(); } catch { /* ignore */ } }
    throw err;
  }
}

async function createDb(options = {}) {
  const connectionString = options.databaseUrl || process.env.DATABASE_URL || '';
  if (options.dbPool || connectionString) {
    return openPostgresDb({ connectionString, pool: options.dbPool });
  }
  const db = openDb(options.dbPath || ':memory:');
  await db.ready;
  return db;
}

module.exports = { openDb, openPostgresDb, createDb, SCHEMA_VERSION, LIVE_SOS_TOMBSTONE_GRACE_MS };
