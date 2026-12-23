'use strict';
// Backend — Uyir Nanban by CodeQor. Guest emergency help needs NO login.
// DATABASE_URL set -> cloud Postgres (Neon); unset -> local SQLite.
// Admin: first registered user becomes admin; or register with the email
// set in ADMIN_EMAIL env to become admin. No default password anywhere.
// Nothing publishes/deploys without Sreejith's approval.

const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { createDb } = require('./lib/db');
const auth = require('./lib/auth');
const help = require('./lib/help');

const PUBLIC_DIR = path.join(__dirname, 'public');
const STATIC_FILES = {
  '/': { file: 'index.html', type: 'text/html; charset=utf-8' },
  '/index.html': { file: 'index.html', type: 'text/html; charset=utf-8' },
  '/app.js': { file: 'app.js', type: 'text/javascript; charset=utf-8' },
  '/styles.css': { file: 'styles.css', type: 'text/css; charset=utf-8' },
  '/manifest.webmanifest': { file: 'manifest.webmanifest', type: 'application/manifest+json; charset=utf-8' },
  '/sw.js': { file: 'sw.js', type: 'text/javascript; charset=utf-8' },
  '/icon.svg': { file: 'icon.svg', type: 'image/svg+xml' },
};
const MAX_BODY = 32 * 1024;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_RE = /^\+?[0-9][0-9\s-]{6,17}$/;

function httpError(status, message) { return Object.assign(new Error(message), { status }); }
function bad(message) { throw httpError(400, message); }

function sendJson(res, status, obj, extraHeaders = {}) {
  const body = JSON.stringify(obj);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
    'Cache-Control': 'no-store', ...extraHeaders,
  });
  res.end(body);
}
function setSecurityHeaders(res) {
  res.setHeader('Content-Security-Policy',
    "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; " +
    "connect-src 'self'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'");
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'no-referrer');
}
function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = []; let size = 0; let tooLarge = false;
    req.on('data', (chunk) => { size += chunk.length; if (size > MAX_BODY) { tooLarge = true; return; } chunks.push(chunk); });
    req.on('end', () => {
      if (tooLarge) return reject(httpError(413, 'Request romba perusu.'));
      const text = Buffer.concat(chunks).toString('utf8').trim();
      if (!text) return resolve({});
      try {
        const parsed = JSON.parse(text);
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return reject(httpError(400, 'Request JSON object-a irukkanum.'));
        resolve(parsed);
      } catch { reject(httpError(400, 'JSON sari illa. Thirumba try pannunga.')); }
    });
    req.on('error', reject);
  });
}

// ---------- validation ----------
function stringField(body, key, { required = false, min = 0, max = 500, label = key } = {}) {
  const value = body[key];
  if (value === undefined || value === null || (typeof value === 'string' && value.trim() === '')) {
    if (required) bad(`${label} kandippa venum.`);
    return value === undefined ? undefined : null;
  }
  if (typeof value !== 'string') bad(`${label} text-a irukkanum.`);
  const trimmed = value.trim();
  if (trimmed.length < min) bad(`${label} romba chinnadhu.`);
  if (trimmed.length > max) bad(`${label} romba perusu (max ${max} letters).`);
  return trimmed;
}
function phoneField(body, key, { required = false, label = 'Phone number' } = {}) {
  const value = stringField(body, key, { required, max: 20, label });
  if (value === undefined || value === null) return value;
  const digits = value.replace(/\D/g, '');
  if (!PHONE_RE.test(value) || digits.length < 10 || digits.length > 15) bad(`${label} sari illa. 10-digit number podunga.`);
  return value;
}
function bloodGroupField(body, key, { required = false } = {}) {
  const value = stringField(body, key, { required, max: 4, label: 'Blood group' });
  if (value === undefined || value === null) return value;
  const g = value.toUpperCase();
  if (!help.isBloodGroup(g)) bad('Blood group sari illa. O+, A-, AB+ maari select pannunga.');
  return g;
}
function dateField(body, key, label) {
  const value = body[key];
  if (value === undefined) return undefined;
  if (value === null || value === '') return null;
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value.trim())) bad(`${label} date sari illa (YYYY-MM-DD).`);
  const [y, m, d] = value.trim().split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== m - 1 || dt.getUTCDate() !== d) bad(`${label} date sari illa.`);
  return value.trim();
}
function validPassword(p) { return typeof p === 'string' && p.length >= 8 && p.length <= 128 && /\d/.test(p); }
function todayIST() {
  return new Date(Date.now() + 5.5 * 60 * 60 * 1000).toISOString().slice(0, 10);
}
function moodStreak(entries) {
  const dates = new Set(entries.map((e) => e.checkin_date));
  let streak = 0;
  const cursor = new Date(`${todayIST()}T00:00:00Z`);
  if (!dates.has(cursor.toISOString().slice(0, 10))) cursor.setUTCDate(cursor.getUTCDate() - 1);
  while (dates.has(cursor.toISOString().slice(0, 10))) {
    streak += 1;
    cursor.setUTCDate(cursor.getUTCDate() - 1);
  }
  return streak;
}

async function createServer(options = {}) {
  const databaseUrl = options.databaseUrl || process.env.DATABASE_URL || '';
  let dbPath = options.dbPath || process.env.DB_PATH || path.join(__dirname, 'data', 'app.db');
  if (dbPath !== ':memory:' && !path.isAbsolute(dbPath)) dbPath = path.join(__dirname, dbPath);
  if (!databaseUrl && !options.dbPool && dbPath !== ':memory:') fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  const db = await createDb({ dbPath, databaseUrl, dbPool: options.dbPool });

  const rawDays = Number(options.sessionDays || process.env.SESSION_DAYS);
  const sessionDays = Number.isFinite(rawDays) && rawDays >= 1 ? Math.min(365, Math.floor(rawDays)) : 30;
  const cookieSecure = options.cookieSecure != null ? !!options.cookieSecure
    : (process.env.COOKIE_SECURE === 'true' || process.env.NODE_ENV === 'production');
  const adminEmail = String(options.adminEmail || process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  const limits = { auth: 30, write: 60, ...(options.rateLimits || {}) };

  const buckets = new Map();
  function rateLimited(req, kind, limit) {
    const key = `${kind}:${req.socket.remoteAddress || 'unknown'}`;
    const nowMs = Date.now();
    let arr = (buckets.get(key) || []).filter((t) => nowMs - t < 60_000);
    if (arr.length >= limit) { buckets.set(key, arr); return true; }
    arr.push(nowMs); buckets.set(key, arr);
    if (buckets.size > 5000) buckets.clear();
    return false;
  }
  async function currentUser(req) {
    const token = auth.parseCookies(req)[auth.COOKIE_NAME];
    if (!token) return null;
    return db.getSessionUser(auth.hashToken(token));
  }
  async function startSession(userId) {
    const token = auth.newSessionToken();
    const expiresAt = new Date(Date.now() + sessionDays * 86400e3).toISOString();
    await db.createSession(userId, auth.hashToken(token), expiresAt);
    return { 'Set-Cookie': auth.sessionCookie(token, sessionDays * 86400, cookieSecure) };
  }
  function requireUser(user) { if (!user) throw httpError(401, 'Login pannunga. Emergency help-ku login thevai illa.'); }
  function requireAdmin(user) { requireUser(user); if (user.role !== 'admin') throw httpError(403, 'Admin mattum indha page paakka mudiyum.'); }

  const server = http.createServer(async (req, res) => {
    setSecurityHeaders(res);
    try {
      const url = new URL(req.url, 'http://localhost');
      const pathname = url.pathname;
      const method = req.method;

      if (method === 'GET' && STATIC_FILES[pathname]) {
        const { file, type } = STATIC_FILES[pathname];
        const body = fs.readFileSync(path.join(PUBLIC_DIR, file));
        res.writeHead(200, { 'Content-Type': type, 'Content-Length': body.length,
          'Cache-Control': pathname === '/sw.js' ? 'no-cache' : 'public, max-age=300' });
        return res.end(body);
      }
      if (!pathname.startsWith('/api/')) return sendJson(res, 404, { error: 'Page kedakala.' });

      // CSRF guard: mutating request with an Origin must match Host.
      if (['POST', 'PATCH', 'PUT', 'DELETE'].includes(method) && req.headers.origin) {
        let originHost = '';
        try { originHost = new URL(req.headers.origin).host; } catch { /* invalid origin */ }
        if (originHost !== req.headers.host) throw httpError(403, 'Request sari illa.');
      }
      if (['POST', 'PATCH', 'PUT'].includes(method)
        && Number(req.headers['content-length'] || 0) > 0
        && !String(req.headers['content-type'] || '').includes('application/json')) {
        throw httpError(415, 'Request JSON-a anuppunga.');
      }
      const user = await currentUser(req);
      const body = (method === 'POST' || method === 'PATCH' || method === 'PUT') ? await readJsonBody(req) : {};
      // Never store Aadhaar/PAN-like secrets in free-text fields.
      for (const [key, value] of Object.entries(body)) {
        if (typeof value === 'string' && !['password', 'email', 'phone', 'contact_phone'].includes(key)
          && (/\b\d{4}[\s-]\d{4}[\s-]\d{4}\b/.test(value) || /\b[A-Za-z]{5}\d{4}[A-Za-z]\b/.test(value))) {
          bad('Aadhaar / PAN number inga type pannadhinga. Andha number-a remove pannunga.');
        }
      }
      const seg = pathname.split('/').filter(Boolean); // ['api', ...]

      // ----- guest -----
      if (method === 'GET' && pathname === '/api/health') {
        return sendJson(res, 200, { ok: true, app: 'Uyir Nanban by CodeQor', dbMode: db.mode });
      }
      if (method === 'GET' && pathname === '/api/emergency') {
        return sendJson(res, 200, {
          numbers: help.EMERGENCY_NUMBERS, situations: help.SITUATIONS,
          accident: help.ACCIDENT_GUIDE, bloodGroups: help.BLOOD_GROUPS,
          dailyTasks: help.DAILY_TASKS, examTips: help.EXAM_TIPS,
        });
      }

      // ----- auth -----
      if (method === 'POST' && pathname === '/api/auth/register') {
        if (rateLimited(req, 'auth', limits.auth)) throw httpError(429, 'Romba try pannitinga. 1 nimisham wait pannunga.');
        const name = stringField(body, 'name', { required: true, min: 2, max: 80, label: 'Peru' });
        const email = stringField(body, 'email', { required: true, max: 160, label: 'Email' }).toLowerCase();
        if (!EMAIL_RE.test(email)) bad('Email sari illa.');
        if (!validPassword(body.password)) bad('Password min 8 letters + oru number venum.');
        const bloodGroup = bloodGroupField(body, 'blood_group') || '';
        const area = stringField(body, 'area', { max: 80, label: 'Area' }) || '';
        if (await db.getUserByEmail(email)) throw httpError(409, 'Indha email already iruku. Login pannunga.');
        const isFirst = (await db.countUsers()) === 0;
        const role = (isFirst || (adminEmail && email === adminEmail)) ? 'admin' : 'user';
        const created = await db.createUser({
          name, email, passwordHash: auth.hashPassword(body.password), role, bloodGroup, area,
        });
        return sendJson(res, 201, { user: created }, await startSession(created.id));
      }
      if (method === 'POST' && pathname === '/api/auth/login') {
        if (rateLimited(req, 'auth', limits.auth)) throw httpError(429, 'Romba try pannitinga. 1 nimisham wait pannunga.');
        const email = stringField(body, 'email', { required: true, max: 160, label: 'Email' }).toLowerCase();
        if (typeof body.password !== 'string' || !body.password) bad('Password venum.');
        const row = await db.getUserByEmail(email);
        if (!row || !auth.verifyPassword(body.password, row.password_hash)) {
          throw httpError(401, 'Email illa password sari illa.');
        }
        let loggedIn = db.publicUser(row);
        if (adminEmail && email === adminEmail && loggedIn.role !== 'admin') {
          loggedIn = await db.setRole(loggedIn.id, 'admin');
        }
        return sendJson(res, 200, { user: loggedIn }, await startSession(loggedIn.id));
      }
      if (method === 'POST' && pathname === '/api/auth/logout') {
        const token = auth.parseCookies(req)[auth.COOKIE_NAME];
        if (token) await db.deleteSession(auth.hashToken(token));
        return sendJson(res, 200, { ok: true }, { 'Set-Cookie': auth.clearSessionCookie(cookieSecure) });
      }
      if (method === 'GET' && pathname === '/api/auth/me') {
        return sendJson(res, 200, { user: user ? db.publicUser(user) : null });
      }
      if (method === 'PATCH' && pathname === '/api/profile') {
        requireUser(user);
        const updated = await db.updateProfile(user.id, {
          name: stringField(body, 'name', { min: 2, max: 80, label: 'Peru' }),
          bloodGroup: bloodGroupField(body, 'blood_group'),
          area: stringField(body, 'area', { max: 80, label: 'Area' }),
        });
        return sendJson(res, 200, { user: updated });
      }

      // ----- emergency contacts -----
      if (pathname === '/api/contacts' && method === 'GET') {
        requireUser(user);
        return sendJson(res, 200, { contacts: await db.listContacts(user.id) });
      }
      if (pathname === '/api/contacts' && method === 'POST') {
        requireUser(user);
        if (rateLimited(req, 'write', limits.write)) throw httpError(429, 'Konjam wait pannunga.');
        if ((await db.listContacts(user.id)).length >= 20) bad('Max 20 contacts dhaan vaikka mudiyum.');
        const contact = await db.createContact(user.id, {
          name: stringField(body, 'name', { required: true, max: 80, label: 'Peru' }),
          relation: stringField(body, 'relation', { max: 40, label: 'Relation' }) || '',
          phone: phoneField(body, 'phone', { required: true }),
        });
        return sendJson(res, 201, { contact });
      }
      if (seg[1] === 'contacts' && seg[2] && method === 'PATCH') {
        requireUser(user);
        const contact = await db.updateContact(user.id, seg[2], {
          name: stringField(body, 'name', { max: 80, label: 'Peru' }),
          relation: stringField(body, 'relation', { max: 40, label: 'Relation' }),
          phone: phoneField(body, 'phone'),
        });
        if (!contact) throw httpError(404, 'Contact kedakala.');
        return sendJson(res, 200, { contact });
      }
      if (seg[1] === 'contacts' && seg[2] && method === 'DELETE') {
        requireUser(user);
        if (!(await db.deleteContact(user.id, seg[2]))) throw httpError(404, 'Contact kedakala.');
        return sendJson(res, 200, { ok: true });
      }

      // ----- donors -----
      if (method === 'GET' && pathname === '/api/donors') {
        const group = url.searchParams.get('group') || '';
        if (group && !help.isBloodGroup(group.toUpperCase())) bad('Blood group sari illa.');
        const donors = await db.searchDonors({
          group: group ? group.toUpperCase() : '',
          area: (url.searchParams.get('area') || '').slice(0, 80),
        });
        return sendJson(res, 200, { donors });
      }
      if (method === 'GET' && pathname === '/api/donor/me') {
        requireUser(user);
        return sendJson(res, 200, { donor: await db.getOwnDonor(user.id) });
      }
      if (method === 'PUT' && pathname === '/api/donor') {
        requireUser(user);
        if (rateLimited(req, 'write', limits.write)) throw httpError(429, 'Konjam wait pannunga.');
        if (body.consent !== true) bad('Donor list-la varanum-na consent tick pannunga.');
        const donor = await db.upsertDonor(user.id, {
          bloodGroup: bloodGroupField(body, 'blood_group', { required: true }),
          area: stringField(body, 'area', { required: true, max: 80, label: 'Area' }),
          city: stringField(body, 'city', { max: 80, label: 'City' }) || '',
          phone: phoneField(body, 'phone', { required: true }),
          phoneVisible: body.phone_visible === true,
          lastDonationDate: dateField(body, 'last_donation_date', 'Last donation'),
        });
        return sendJson(res, 200, { donor });
      }
      if (method === 'DELETE' && pathname === '/api/donor') {
        requireUser(user);
        await db.deactivateDonor(user.id);
        return sendJson(res, 200, { ok: true });
      }

      // ----- blood requests -----
      if (method === 'GET' && pathname === '/api/blood-requests') {
        const group = url.searchParams.get('group') || '';
        if (group && !help.isBloodGroup(group.toUpperCase())) bad('Blood group sari illa.');
        const status = url.searchParams.get('status') || 'open';
        if (!['open', 'fulfilled', 'all'].includes(status)) bad('Status sari illa.');
        return sendJson(res, 200, { requests: await db.listBloodRequests({
          group: group ? group.toUpperCase() : '',
          area: (url.searchParams.get('area') || '').slice(0, 80), status,
        }) });
      }
      if (method === 'POST' && pathname === '/api/blood-requests') {
        requireUser(user);
        if (rateLimited(req, 'write', limits.write)) throw httpError(429, 'Konjam wait pannunga.');
        const units = Number(body.units);
        if (!Number.isInteger(units) || units < 1 || units > 20) bad('Units 1-20 irukkanum.');
        const urgency = stringField(body, 'urgency', { max: 10, label: 'Urgency' }) || 'urgent';
        if (!['normal', 'urgent', 'critical'].includes(urgency)) bad('Urgency sari illa.');
        const request = await db.createBloodRequest(user.id, {
          bloodGroup: bloodGroupField(body, 'blood_group', { required: true }),
          units,
          hospital: stringField(body, 'hospital', { required: true, max: 120, label: 'Hospital' }),
          area: stringField(body, 'area', { required: true, max: 80, label: 'Area' }),
          contactPhone: phoneField(body, 'contact_phone', { required: true, label: 'Contact phone' }),
          urgency,
          note: stringField(body, 'note', { max: 300, label: 'Note' }) || '',
        });
        return sendJson(res, 201, { request });
      }
      if (seg[1] === 'blood-requests' && seg[2] && seg[3] === 'fulfil' && method === 'PATCH') {
        requireUser(user);
        const out = await db.fulfilBloodRequest(seg[2], user.id, user.role === 'admin');
        if (out === null) throw httpError(404, 'Request kedakala.');
        if (out === 'forbidden') throw httpError(403, 'Indha request unga-dhu illa.');
        return sendJson(res, 200, { request: out });
      }
      if (seg[1] === 'blood-requests' && seg[2] && method === 'DELETE') {
        requireUser(user);
        const out = await db.deleteBloodRequest(seg[2], user.id, user.role === 'admin');
        if (out === null) throw httpError(404, 'Request kedakala.');
        if (out === 'forbidden') throw httpError(403, 'Indha request unga-dhu illa.');
        return sendJson(res, 200, { ok: true });
      }

      // ----- mood -----
      if (method === 'POST' && pathname === '/api/mood') {
        requireUser(user);
        if (rateLimited(req, 'write', limits.write)) throw httpError(429, 'Konjam wait pannunga.');
        const score = Number(body.mood_score);
        if (!Number.isInteger(score) || score < 1 || score > 5) bad('Mood score 1-5 irukkanum.');
        let sleep = null;
        if (body.sleep_hours !== undefined && body.sleep_hours !== null && body.sleep_hours !== '') {
          sleep = Number(body.sleep_hours);
          if (!Number.isFinite(sleep) || sleep < 0 || sleep > 24) bad('Sleep hours 0-24 irukkanum.');
        }
        const entry = await db.upsertMood(user.id, {
          moodScore: score,
          note: stringField(body, 'note', { max: 500, label: 'Note' }) || '',
          sleepHours: sleep,
          checkinDate: dateField(body, 'checkin_date', 'Check-in') || todayIST(),
        });
        const support = score <= 2 ? {
          message_tanglish: 'Inniki kashtama iruku nu puriyudhu. Neenga thaniya illa. Tele-MANAS 14416 free-a pesalam. Ungaluke aabathu thonina 112 call pannunga.',
          message_en: 'Today sounds hard. You are not alone. Tele-MANAS 14416 is free to talk. If you may harm yourself, call 112.',
          helpline: '14416', emergency: '112',
        } : null;
        return sendJson(res, 201, { entry, support });
      }
      if (method === 'GET' && pathname === '/api/mood') {
        requireUser(user);
        const entries = await db.listMood(user.id, Number(url.searchParams.get('limit')) || 60);
        return sendJson(res, 200, { entries, streak: moodStreak(entries) });
      }

      // ----- trips -----
      if (method === 'GET' && pathname === '/api/trips') {
        requireUser(user);
        return sendJson(res, 200, { trips: await db.listTrips(user.id) });
      }
      if (method === 'POST' && pathname === '/api/trips') {
        requireUser(user);
        if (rateLimited(req, 'write', limits.write)) throw httpError(429, 'Konjam wait pannunga.');
        const trip = await db.createTrip(user.id, {
          fromPlace: stringField(body, 'from_place', { required: true, max: 120, label: 'Enga irundhu' }),
          toPlace: stringField(body, 'to_place', { required: true, max: 120, label: 'Enga poringa' }),
          vehicleNumber: stringField(body, 'vehicle_number', { max: 30, label: 'Vehicle number' }) || '',
          note: stringField(body, 'note', { max: 300, label: 'Note' }) || '',
        });
        return sendJson(res, 201, { trip });
      }
      if (seg[1] === 'trips' && seg[2] && method === 'DELETE') {
        requireUser(user);
        if (!(await db.deleteTrip(user.id, seg[2]))) throw httpError(404, 'Trip kedakala.');
        return sendJson(res, 200, { ok: true });
      }

      // ----- admin -----
      if (method === 'GET' && pathname === '/api/admin/stats') {
        requireAdmin(user);
        return sendJson(res, 200, { stats: await db.adminStats() });
      }
      if (method === 'GET' && pathname === '/api/admin/donors') {
        requireAdmin(user);
        return sendJson(res, 200, { donors: await db.listDonorsAdmin() });
      }
      if (seg[1] === 'admin' && seg[2] === 'donors' && seg[3] && seg[4] === 'deactivate' && method === 'PATCH') {
        requireAdmin(user);
        if (!(await db.deactivateDonor(seg[3]))) throw httpError(404, 'Donor kedakala.');
        return sendJson(res, 200, { ok: true });
      }

      return sendJson(res, 404, { error: 'API route kedakala.' });
    } catch (err) {
      const status = err && err.status ? err.status : 500;
      if (status >= 500) console.error('Server error:', err && err.message);
      return sendJson(res, status, { error: status >= 500 ? 'Server problem. Thirumba try pannunga. Emergency-na 112 call pannunga.' : err.message });
    }
  });

  server.db = db;
  server.closeDb = async () => { await db.close(); };
  return server;
}

if (require.main === module) {
  const port = Number(process.env.PORT) || 4175;
  const host = process.env.HOST || '127.0.0.1';
  createServer().then((server) => {
    server.listen(port, host, () => {
      console.log(`Uyir Nanban by CodeQor: http://${host}:${port} (db: ${server.db.mode})`);
    });
  }).catch((err) => { console.error('Start problem:', err.message); process.exit(1); });
}

module.exports = { createServer, todayIST, moodStreak };
