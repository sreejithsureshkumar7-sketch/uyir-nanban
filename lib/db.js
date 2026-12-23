'use strict';
// Database layer — one async interface, two adapters (SevaiReady pattern):
//   DATABASE_URL set   -> cloud Postgres (Neon; data survives free-host sleep)
//   DATABASE_URL unset -> local SQLite file via node:sqlite (dev/tests)
// Donor phone is only ever returned when phone_visible consent is on.

const crypto = require('node:crypto');
const { compatibleDonorGroups } = require('./help');

const SCHEMA_VERSION = 1;
let lastTimestampMs = 0;
function now() {
  const ms = Math.max(Date.now(), lastTimestampMs + 1);
  lastTimestampMs = ms;
  return new Date(ms).toISOString();
}
function escapeLike(v) { return String(v).replace(/[%_\\]/g, '\\$&'); }

function buildDb({ mode, q, tx, close }) {
  const like = mode === 'postgres' ? 'ILIKE' : 'LIKE';
  const escapeClause = mode === 'postgres' ? '' : " ESCAPE '\\'";
  const count = async (sql, params = []) => Number((await q(sql, params)).rows[0].c);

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

  // ---------- donors ----------
  function donorRow(r, { includePhone = false } = {}) {
    const out = {
      user_id: r.user_id, name: r.name, blood_group: r.blood_group,
      area: r.area, city: r.city, last_donation_date: r.last_donation_date,
      phone_visible: Number(r.phone_visible) === 1,
      is_active: Number(r.is_active) === 1, updated_at: r.updated_at,
    };
    // Phone leaves the server only with explicit donor consent.
    if (includePhone && out.phone_visible && out.is_active) out.phone = r.phone;
    return out;
  }
  async function upsertDonor(userId, { bloodGroup, area, city, phone, phoneVisible, lastDonationDate }) {
    const ts = now();
    const { rows } = await q('SELECT user_id FROM donors WHERE user_id=$1', [userId]);
    if (rows[0]) {
      await q(`UPDATE donors SET blood_group=$1, area=$2, city=$3, phone=$4, phone_visible=$5,
               last_donation_date=$6, is_active=1, updated_at=$7 WHERE user_id=$8`,
        [bloodGroup, area, city || '', phone, phoneVisible ? 1 : 0, lastDonationDate || null, ts, userId]);
    } else {
      await q(`INSERT INTO donors (user_id,blood_group,area,city,phone,phone_visible,last_donation_date,is_active,created_at,updated_at)
               VALUES ($1,$2,$3,$4,$5,$6,$7,1,$8,$9)`,
        [userId, bloodGroup, area, city || '', phone, phoneVisible ? 1 : 0, lastDonationDate || null, ts, ts]);
    }
    return getOwnDonor(userId);
  }
  async function getOwnDonor(userId) {
    const { rows } = await q(`SELECT d.*, u.name FROM donors d JOIN users u ON u.id=d.user_id WHERE d.user_id=$1`, [userId]);
    if (!rows[0]) return null;
    const out = donorRow(rows[0]);
    out.phone = rows[0].phone; // own phone, shown only to self
    return out;
  }
  async function deactivateDonor(userId) {
    const res = await q('UPDATE donors SET is_active=0, updated_at=$1 WHERE user_id=$2', [now(), userId]);
    return res.rowCount > 0;
  }
  async function searchDonors({ group = '', area = '' } = {}) {
    const where = ['d.is_active=1'];
    const params = [];
    const ph = () => `$${params.length + 1}`;
    let orderGroups = [];
    if (group) {
      orderGroups = compatibleDonorGroups(group);
      const placeholders = orderGroups.map((g) => { const p = ph(); params.push(g); return p; });
      where.push(`d.blood_group IN (${placeholders.join(',')})`);
    }
    if (area) {
      const p1 = ph(); params.push(`%${escapeLike(area)}%`);
      const p2 = ph(); params.push(`%${escapeLike(area)}%`);
      where.push(`(d.area ${like} ${p1}${escapeClause} OR d.city ${like} ${p2}${escapeClause})`);
    }
    const { rows } = await q(`SELECT d.*, u.name FROM donors d JOIN users u ON u.id=d.user_id
      WHERE ${where.join(' AND ')} ORDER BY d.updated_at DESC LIMIT 100`, params);
    const donors = rows.map((r) => donorRow(r, { includePhone: true }));
    if (orderGroups.length) {
      donors.sort((a, b) => orderGroups.indexOf(a.blood_group) - orderGroups.indexOf(b.blood_group));
    }
    return donors;
  }
  async function listDonorsAdmin() {
    const { rows } = await q(`SELECT d.*, u.name, u.email FROM donors d JOIN users u ON u.id=d.user_id
      ORDER BY d.updated_at DESC LIMIT 200`);
    return rows.map((r) => ({ ...donorRow(r), email: r.email }));
  }

  // ---------- blood requests ----------
  const requestRow = (r) => ({
    id: r.id, user_id: r.user_id, requester_name: r.requester_name || '',
    blood_group: r.blood_group, units: Number(r.units), hospital: r.hospital,
    area: r.area, contact_phone: r.contact_phone, urgency: r.urgency,
    note: r.note, status: r.status, created_at: r.created_at, updated_at: r.updated_at,
  });
  async function createBloodRequest(userId, data) {
    const id = crypto.randomUUID();
    const ts = now();
    await q(`INSERT INTO blood_requests (id,user_id,blood_group,units,hospital,area,contact_phone,urgency,note,status,created_at,updated_at)
             VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,'open',$10,$11)`,
      [id, userId, data.bloodGroup, data.units, data.hospital, data.area,
       data.contactPhone, data.urgency, data.note || '', ts, ts]);
    return getBloodRequest(id);
  }
  async function getBloodRequest(id) {
    const { rows } = await q(`SELECT b.*, u.name AS requester_name FROM blood_requests b
      LEFT JOIN users u ON u.id=b.user_id WHERE b.id=$1`, [id]);
    return rows[0] ? requestRow(rows[0]) : null;
  }
  async function listBloodRequests({ group = '', area = '', status = 'open' } = {}) {
    const where = [];
    const params = [];
    const ph = () => `$${params.length + 1}`;
    if (status && status !== 'all') { where.push(`b.status=${ph()}`); params.push(status); }
    if (group) { where.push(`b.blood_group=${ph()}`); params.push(group); }
    if (area) { where.push(`b.area ${like} ${ph()}${escapeClause}`); params.push(`%${escapeLike(area)}%`); }
    const { rows } = await q(`SELECT b.*, u.name AS requester_name FROM blood_requests b
      LEFT JOIN users u ON u.id=b.user_id
      ${where.length ? `WHERE ${where.join(' AND ')}` : ''}
      ORDER BY CASE b.urgency WHEN 'critical' THEN 0 WHEN 'urgent' THEN 1 ELSE 2 END, b.created_at DESC
      LIMIT 100`, params);
    return rows.map(requestRow);
  }
  async function fulfilBloodRequest(id, userId, isAdmin) {
    const req = await getBloodRequest(id);
    if (!req) return null;
    if (req.user_id !== userId && !isAdmin) return 'forbidden';
    await q("UPDATE blood_requests SET status='fulfilled', updated_at=$1 WHERE id=$2", [now(), id]);
    return getBloodRequest(id);
  }
  async function deleteBloodRequest(id, userId, isAdmin) {
    const req = await getBloodRequest(id);
    if (!req) return null;
    if (req.user_id !== userId && !isAdmin) return 'forbidden';
    await q('DELETE FROM blood_requests WHERE id=$1', [id]);
    return true;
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

  async function adminStats() {
    return {
      users: await count('SELECT COUNT(*) AS c FROM users'),
      donors_active: await count('SELECT COUNT(*) AS c FROM donors WHERE is_active=1'),
      blood_requests_open: await count("SELECT COUNT(*) AS c FROM blood_requests WHERE status='open'"),
      blood_requests_total: await count('SELECT COUNT(*) AS c FROM blood_requests'),
      mood_checkins: await count('SELECT COUNT(*) AS c FROM mood_checkins'),
      trips: await count('SELECT COUNT(*) AS c FROM trips'),
      contacts: await count('SELECT COUNT(*) AS c FROM emergency_contacts'),
    };
  }

  return {
    mode, close, publicUser, countUsers, createUser, getUserByEmail, getUserById,
    updateProfile, setRole, createSession, getSessionUser, deleteSession,
    listContacts, createContact, updateContact, deleteContact,
    upsertDonor, getOwnDonor, deactivateDonor, searchDonors, listDonorsAdmin,
    createBloodRequest, getBloodRequest, listBloodRequests, fulfilBloodRequest, deleteBloodRequest,
    upsertMood, listMood, createTrip, listTrips, deleteTrip, adminStats,
  };
}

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
     created_at TEXT NOT NULL, updated_at TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS blood_requests (
     id TEXT PRIMARY KEY, user_id TEXT REFERENCES users(id),
     blood_group TEXT NOT NULL, units INTEGER NOT NULL DEFAULT 1,
     hospital TEXT NOT NULL, area TEXT NOT NULL, contact_phone TEXT NOT NULL,
     urgency TEXT NOT NULL DEFAULT 'urgent' CHECK (urgency IN ('normal','urgent','critical')),
     note TEXT NOT NULL DEFAULT '',
     status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open','fulfilled')),
     created_at TEXT NOT NULL, updated_at TEXT NOT NULL)`,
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
  'CREATE INDEX IF NOT EXISTS idx_trips_user ON trips(user_id, created_at)',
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
  db.ready = recordMigration(q);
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
    catch { throw new Error('DATABASE_URL format wrong. Neon pooled connection string-a appadiye paste pannunga.'); }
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
    await recordMigration(q);
  } catch (err) {
    if (ownPool) { try { await pool.end(); } catch { /* ignore */ } }
    throw err;
  }
  const db = buildDb({ mode: 'postgres', q, tx, close: async () => { await pool.end(); } });
  db.ready = Promise.resolve();
  return db;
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

module.exports = { openDb, openPostgresDb, createDb, SCHEMA_VERSION };
