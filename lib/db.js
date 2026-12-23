'use strict';
// Database layer — one async interface, two adapters (SevaiReady pattern):
//   DATABASE_URL set   -> cloud Postgres (Neon; data survives free-host sleep)
//   DATABASE_URL unset -> local SQLite file via node:sqlite (dev/tests)
// Donor phone is only ever returned when phone_visible consent is on.

const crypto = require('node:crypto');
const { compatibleDonorGroups } = require('./help');

const SCHEMA_VERSION = 2;
const DAY_MS = 86400e3;
const BLOOD_REQUEST_TTL_DAYS = 7;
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
  // General-information hint only (90-day gap is the common whole-blood
  // guidance); the blood bank decides eligibility, not this app.
  function eligibility(lastDonationDate) {
    let days = null;
    if (lastDonationDate && /^\d{4}-\d{2}-\d{2}$/.test(String(lastDonationDate))) {
      const then = Date.parse(`${lastDonationDate}T00:00:00Z`);
      const today = Date.parse(`${new Date().toISOString().slice(0, 10)}T00:00:00Z`);
      if (Number.isFinite(then)) days = Math.floor((today - then) / DAY_MS);
    }
    return {
      daysSinceLastDonation: days,
      eligible90: days === null ? true : days >= 90,
      note: days === null
        ? 'Last donation date not given. Confirm at the blood bank.'
        : (days >= 90
          ? '90 days completed. Confirm at the blood bank.'
          : 'Under 90 days; may not be able to donate. Confirm at the blood bank.'),
      note_en: days === null
        ? 'Last donation date not given. Confirm at the blood bank.'
        : (days >= 90
          ? '90 days completed. Confirm at the blood bank.'
          : 'Under 90 days; may not be able to donate. Confirm at the blood bank.'),
      note_ta: days === null
        ? 'கடைசி இரத்த தானத் தேதி கொடுக்கப்படவில்லை. இரத்த வங்கியில் உறுதி செய்யவும்.'
        : (days >= 90
          ? '90 நாட்கள் முடிந்தது. இரத்த வங்கியில் உறுதி செய்யவும்.'
          : '90 நாட்கள் ஆகவில்லை, தானம் செய்ய முடியாமல் இருக்கலாம். இரத்த வங்கியில் உறுதி செய்யவும்.'),
    };
  }
  function donorRow(r, { includePhone = false } = {}) {
    const elig = eligibility(r.last_donation_date);
    const out = {
      user_id: r.user_id, name: r.name, blood_group: r.blood_group,
      area: r.area, city: r.city, last_donation_date: r.last_donation_date,
      phone_visible: Number(r.phone_visible) === 1,
      is_active: Number(r.is_active) === 1, updated_at: r.updated_at,
      verified: Number(r.verified) === 1,
      daysSinceLastDonation: elig.daysSinceLastDonation,
      days_since_last_donation: elig.daysSinceLastDonation,
      eligible90: elig.eligible90,
      eligible_90: elig.eligible90,
      eligibility: elig,
    };
    // Phone leaves the server only with explicit donor consent.
    if (includePhone && out.phone_visible && out.is_active) out.phone = r.phone;
    return out;
  }
  async function upsertDonor(userId, { bloodGroup, area, city, phone, phoneVisible, lastDonationDate }) {
    const ts = now();
    const { rows } = await q('SELECT user_id, blood_group, verified FROM donors WHERE user_id=$1', [userId]);
    if (rows[0]) {
      // Admin verification covers the blood group checked; changing group
      // drops the badge until an admin verifies again.
      const keepVerified = rows[0].blood_group === bloodGroup ? Number(rows[0].verified) || 0 : 0;
      await q(`UPDATE donors SET blood_group=$1, area=$2, city=$3, phone=$4, phone_visible=$5,
               last_donation_date=$6, is_active=1, verified=$7, updated_at=$8 WHERE user_id=$9`,
        [bloodGroup, area, city || '', phone, phoneVisible ? 1 : 0, lastDonationDate || null,
         keepVerified, ts, userId]);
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
  async function getDonorAdmin(userId) {
    const { rows } = await q(`SELECT d.*, u.name, u.email FROM donors d JOIN users u ON u.id=d.user_id
      WHERE d.user_id=$1`, [userId]);
    return rows[0] ? { ...donorRow(rows[0]), email: rows[0].email } : null;
  }
  async function setDonorVerified(userId, verified) {
    const res = await q('UPDATE donors SET verified=$1, updated_at=$2 WHERE user_id=$3',
      [verified ? 1 : 0, now(), userId]);
    if (res.rowCount === 0) return null;
    return getDonorAdmin(userId);
  }

  // ---------- blood requests ----------
  const requestRow = (r) => {
    // Legacy rows (pre-expiry) are backfilled at startup; this fallback keeps
    // the answer correct even if a row slipped through.
    const expiresAt = r.expires_at
      || (r.created_at ? new Date(Date.parse(r.created_at) + BLOOD_REQUEST_TTL_DAYS * DAY_MS).toISOString() : null);
    const expired = r.status === 'open' && !!expiresAt && Date.parse(expiresAt) <= Date.now();
    return {
      id: r.id, user_id: r.user_id, requester_name: r.requester_name || '',
      blood_group: r.blood_group, units: Number(r.units), hospital: r.hospital,
      area: r.area, contact_phone: r.contact_phone, urgency: r.urgency,
      note: r.note, status: r.status, created_at: r.created_at, updated_at: r.updated_at,
      expires_at: expiresAt, expiresAt, expired, is_expired: expired,
    };
  };
  async function createBloodRequest(userId, data) {
    const id = crypto.randomUUID();
    const ts = now();
    const ttlDays = Number.isInteger(data.expiryDays) && data.expiryDays >= 1 && data.expiryDays <= 30
      ? data.expiryDays : BLOOD_REQUEST_TTL_DAYS;
    const expiresAt = new Date(Date.parse(ts) + ttlDays * DAY_MS).toISOString();
    await q(`INSERT INTO blood_requests (id,user_id,blood_group,units,hospital,area,contact_phone,urgency,note,status,created_at,updated_at,expires_at)
             VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,'open',$10,$11,$12)`,
      [id, userId, data.bloodGroup, data.units, data.hospital, data.area,
       data.contactPhone, data.urgency, data.note || '', ts, ts, expiresAt]);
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
    if (status === 'open' || status === 'expired') {
      // Expired open requests leave the public board; legacy NULL expires_at
      // counts from created_at + TTL (same rule as requestRow).
      const nowIso = new Date().toISOString();
      const cutoffIso = new Date(Date.now() - BLOOD_REQUEST_TTL_DAYS * DAY_MS).toISOString();
      const pNow = ph(); params.push(nowIso);
      const pCut = ph(); params.push(cutoffIso);
      where.push("b.status='open'");
      where.push(status === 'open'
        ? `(b.expires_at > ${pNow} OR (b.expires_at IS NULL AND b.created_at > ${pCut}))`
        : `(b.expires_at <= ${pNow} OR (b.expires_at IS NULL AND b.created_at <= ${pCut}))`);
    } else if (status && status !== 'all') { where.push(`b.status=${ph()}`); params.push(status); }
    if (group) { where.push(`b.blood_group=${ph()}`); params.push(group); }
    if (area) { where.push(`b.area ${like} ${ph()}${escapeClause}`); params.push(`%${escapeLike(area)}%`); }
    const { rows } = await q(`SELECT b.*, u.name AS requester_name FROM blood_requests b
      LEFT JOIN users u ON u.id=b.user_id
      ${where.length ? `WHERE ${where.join(' AND ')}` : ''}
      ORDER BY CASE b.urgency WHEN 'critical' THEN 0 WHEN 'urgent' THEN 1 ELSE 2 END,
        COALESCE(b.expires_at, b.created_at) ASC, b.created_at DESC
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
  // Renew extends by 7 days from the later of now / current expiry, so an
  // expired request revives for a full week and a live one gains a week.
  async function renewBloodRequest(id, userId, isAdmin) {
    const req = await getBloodRequest(id);
    if (!req) return null;
    if (req.user_id !== userId && !isAdmin) return 'forbidden';
    if (req.status !== 'open') return 'not_open';
    const base = Math.max(Date.now(), Date.parse(req.expiresAt) || 0);
    const expiresAt = new Date(base + BLOOD_REQUEST_TTL_DAYS * DAY_MS).toISOString();
    await q('UPDATE blood_requests SET expires_at=$1, updated_at=$2 WHERE id=$3', [expiresAt, now(), id]);
    return getBloodRequest(id);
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


  // ---------- reports (guest fake/safety reports, admin queue) ----------
  const reportRow = (r) => ({
    id: r.id, target_type: r.target_type, target_id: r.target_id,
    reason: r.reason, details: r.details || '',
    reporter_user_id: r.reporter_user_id || null,
    status: r.status, created_at: r.created_at, updated_at: r.updated_at,
  });
  async function reportTargetExists(targetType, targetId) {
    const sql = targetType === 'donor'
      ? 'SELECT user_id AS id FROM donors WHERE user_id=$1'
      : 'SELECT id FROM blood_requests WHERE id=$1';
    return (await q(sql, [targetId])).rows.length > 0;
  }
  async function findRecentDuplicateReport({ targetType, targetId, reason }) {
    const cutoff = new Date(Date.now() - DAY_MS).toISOString();
    const { rows } = await q(`SELECT * FROM reports WHERE target_type=$1 AND target_id=$2
      AND reason=$3 AND status='open' AND created_at > $4 ORDER BY created_at DESC LIMIT 1`,
      [targetType, targetId, reason, cutoff]);
    return rows[0] ? reportRow(rows[0]) : null;
  }
  async function createReport({ targetType, targetId, reason, details, reporterUserId }) {
    const id = crypto.randomUUID();
    const ts = now();
    await q(`INSERT INTO reports (id,target_type,target_id,reason,details,reporter_user_id,status,created_at,updated_at)
             VALUES ($1,$2,$3,$4,$5,$6,'open',$7,$8)`,
      [id, targetType, targetId, reason, details || '', reporterUserId || null, ts, ts]);
    return getReport(id);
  }
  async function reportTargetSummary(row) {
    if (row.target_type === 'blood_request') {
      const req = await getBloodRequest(row.target_id);
      return req ? {
        id: req.id, blood_group: req.blood_group, units: req.units,
        hospital: req.hospital, area: req.area, urgency: req.urgency,
        status: req.status, expiresAt: req.expiresAt, expired: req.expired,
        requester_name: req.requester_name,
      } : null;
    }
    const { rows } = await q(`SELECT d.*, u.name FROM donors d JOIN users u ON u.id=d.user_id
      WHERE d.user_id=$1`, [row.target_id]);
    if (!rows[0]) return null;
    const d = donorRow(rows[0]); // no phone, even for admin
    return {
      user_id: d.user_id, name: d.name, blood_group: d.blood_group, area: d.area,
      city: d.city, verified: d.verified, is_active: d.is_active,
      last_donation_date: d.last_donation_date,
    };
  }
  async function getReport(id) {
    const { rows } = await q('SELECT * FROM reports WHERE id=$1', [id]);
    if (!rows[0]) return null;
    const out = reportRow(rows[0]);
    out.target = await reportTargetSummary(out);
    return out;
  }
  async function listReports({ status = 'open' } = {}) {
    const params = [];
    let where = '';
    if (status && status !== 'all') { where = 'WHERE status=$1'; params.push(status); }
    const { rows } = await q(`SELECT * FROM reports ${where} ORDER BY created_at DESC LIMIT 200`, params);
    const out = [];
    for (const r of rows) {
      const row = reportRow(r);
      row.target = await reportTargetSummary(row);
      out.push(row);
    }
    return out;
  }
  // action: resolve | dismiss | remove_target. Returns report, null (missing),
  // or 'already_handled'. remove_target deactivates a donor / deletes a request.
  async function actOnReport(id, action) {
    const { rows } = await q('SELECT * FROM reports WHERE id=$1', [id]);
    if (!rows[0]) return null;
    if (rows[0].status !== 'open') return 'already_handled';
    const status = action === 'resolve' ? 'resolved'
      : action === 'dismiss' ? 'dismissed' : 'removed';
    if (action === 'remove_target') {
      if (rows[0].target_type === 'donor') {
        await q('UPDATE donors SET is_active=0, updated_at=$1 WHERE user_id=$2', [now(), rows[0].target_id]);
      } else {
        await q('DELETE FROM blood_requests WHERE id=$1', [rows[0].target_id]);
      }
    }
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
    const nowIso = new Date().toISOString();
    const cutoffIso = new Date(Date.now() - BLOOD_REQUEST_TTL_DAYS * DAY_MS).toISOString();
    const openRequests = await count(`SELECT COUNT(*) AS c FROM blood_requests
      WHERE status='open' AND (expires_at > $1 OR (expires_at IS NULL AND created_at > $2))`,
      [nowIso, cutoffIso]);
    const donorsActive = await count('SELECT COUNT(*) AS c FROM donors WHERE is_active=1');
    const verifiedDonors = await count('SELECT COUNT(*) AS c FROM donors WHERE is_active=1 AND verified=1');
    const openReports = await count("SELECT COUNT(*) AS c FROM reports WHERE status='open'");
    const feedbackCount = await count('SELECT COUNT(*) AS c FROM feedback');
    return {
      users: await count('SELECT COUNT(*) AS c FROM users'),
      donors: donorsActive,
      donors_active: donorsActive,
      verifiedDonors,
      verified_donors: verifiedDonors,
      openRequests,
      blood_requests_open: openRequests,
      blood_requests_total: await count('SELECT COUNT(*) AS c FROM blood_requests'),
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

  return {
    mode, close, publicUser, countUsers, createUser, getUserByEmail, getUserById,
    updateProfile, setRole, createSession, getSessionUser, deleteSession,
    listContacts, createContact, updateContact, deleteContact,
    upsertDonor, getOwnDonor, deactivateDonor, searchDonors, listDonorsAdmin,
    getDonorAdmin, setDonorVerified,
    createBloodRequest, getBloodRequest, listBloodRequests, fulfilBloodRequest, deleteBloodRequest,
    renewBloodRequest,
    reportTargetExists, findRecentDuplicateReport, createReport, getReport, listReports, actOnReport,
    findRecentDuplicateFeedback, createFeedback, listFeedback, updateFeedbackStatus,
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
];

// Additive-only column migrations for databases created before v2 (live Neon
// included): add a column only when it is missing, never drop/rename/retype.
const ADDITIVE_COLUMNS = [
  { table: 'donors', column: 'verified',
    ddl: 'ALTER TABLE donors ADD COLUMN verified INTEGER NOT NULL DEFAULT 0 CHECK (verified IN (0,1))' },
  { table: 'blood_requests', column: 'expires_at',
    ddl: 'ALTER TABLE blood_requests ADD COLUMN expires_at TEXT' },
];
function backfillExpiryValue(createdAt) {
  const t = Date.parse(createdAt);
  return Number.isFinite(t) ? new Date(t + BLOOD_REQUEST_TTL_DAYS * DAY_MS).toISOString() : null;
}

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
  // Backfill expiry for legacy requests: created_at + 7 days.
  const legacy = raw.prepare(
    'SELECT id, created_at FROM blood_requests WHERE expires_at IS NULL').all();
  const setExpiry = raw.prepare('UPDATE blood_requests SET expires_at=? WHERE id=?');
  for (const row of legacy) {
    const v = backfillExpiryValue(row.created_at);
    if (v) setExpiry.run(v, row.id);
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
    const legacy = (await pool.query(
      'SELECT id, created_at FROM blood_requests WHERE expires_at IS NULL')).rows;
    for (const row of legacy) {
      const v = backfillExpiryValue(row.created_at);
      if (v) await pool.query('UPDATE blood_requests SET expires_at=$1 WHERE id=$2', [v, row.id]);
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

module.exports = { openDb, openPostgresDb, createDb, SCHEMA_VERSION, BLOOD_REQUEST_TTL_DAYS };
