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
  // Escape <, >, & as unicode so a JSON payload can never break out if it is
  // ever embedded in HTML; JSON parsers decode the exact same strings.
  const body = JSON.stringify(obj)
    .replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026');
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
    'Cache-Control': 'no-store', ...extraHeaders,
  });
  res.end(body);
}
function setSecurityHeaders(res) {
  // Maps links are plain <a> navigation (not fetch/frame), so they need no
  // CSP allowance; everything loadable stays same-origin.
  res.setHeader('Content-Security-Policy',
    "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; " +
    "font-src 'self'; connect-src 'self'; worker-src 'self'; manifest-src 'self'; " +
    "object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'");
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
  res.setHeader('Cross-Origin-Resource-Policy', 'same-origin');
  res.setHeader('Permissions-Policy', 'geolocation=(self), camera=(), microphone=(), payment=()');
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

const REPORT_REASONS = new Set([
  'fake', 'fake_request', 'money_asked', 'payment_asked', 'asking_money',
  'panam_ketkaanga', 'panam_ketkuraanga', 'wrong_number', 'already_fulfilled',
  'fulfilled', 'spam', 'harassment', 'other', 'vera',
]);
const FEEDBACK_CATEGORIES = {
  problem: 'problem', bug: 'problem', idea: 'idea', suggestion: 'idea',
  blood_report: 'blood_report', other: 'other', vera: 'other',
};
function enumKey(value) {
  return typeof value === 'string' ? value.trim().toLowerCase().replace(/[\s-]+/g, '_') : '';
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
  const limits = { auth: 30, write: 60, report: 20, feedback: 20, ...(options.rateLimits || {}) };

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
      // Never store Aadhaar/PAN-like secrets in free-text fields (any depth).
      const secretExempt = new Set(['password', 'email', 'phone', 'contact_phone']);
      const scanSecrets = (value, key) => {
        if (typeof value === 'string') {
          // UUIDs can accidentally look like a PAN; strip them before scanning.
          const scanned = value.replace(
            /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi, '');
          if (!secretExempt.has(key) && key !== 'id' && !key.endsWith('_id')
            && (/\b\d{4}[\s-]\d{4}[\s-]\d{4}\b/.test(scanned)
              || /\b\d{12}\b/.test(scanned)
              || /\b[A-Za-z]{5}\d{4}[A-Za-z]\b/.test(scanned))) {
            bad('Aadhaar / PAN number inga type pannadhinga. Andha number-a remove pannunga.');
          }
        } else if (value && typeof value === 'object') {
          for (const [k, v] of Object.entries(value)) scanSecrets(v, k);
        }
      };
      scanSecrets(body, '');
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

      if (method === 'GET' && pathname === '/api/nearby/categories') {
        // Static templates only: no paid key, no location reaches the server.
        return sendJson(res, 200, {
          categories: help.NEARBY_CATEGORIES,
          note_tanglish: 'Location unga phone-laye irukum, server-ku varadhu. Pogum munna call panni confirm pannunga. Aabathu-na 112.',
          note_en: 'Your location stays on your phone and never reaches the server. Call to confirm before going. In danger call 112.',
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
        const lastDonation = dateField(body, 'last_donation_date', 'Last donation');
        if (lastDonation && lastDonation > todayIST()) bad('Last donation date future-la irukka mudiyaadhu.');
        const donor = await db.upsertDonor(user.id, {
          bloodGroup: bloodGroupField(body, 'blood_group', { required: true }),
          area: stringField(body, 'area', { required: true, max: 80, label: 'Area' }),
          city: stringField(body, 'city', { max: 80, label: 'City' }) || '',
          phone: phoneField(body, 'phone', { required: true }),
          phoneVisible: body.phone_visible === true,
          lastDonationDate: lastDonation,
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
        if (!['open', 'fulfilled', 'expired', 'all'].includes(status)) bad('Status sari illa.');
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
        // Default expiry is 7 days; a shorter/longer window may be asked for.
        let expiryDays;
        const rawExpiry = body.expiry_days !== undefined ? body.expiry_days : body.expires_in_days;
        if (rawExpiry !== undefined && rawExpiry !== null && rawExpiry !== '') {
          expiryDays = Number(rawExpiry);
          if (!Number.isInteger(expiryDays) || expiryDays < 1 || expiryDays > 30) {
            bad('Expiry 1-30 days irukkanum.');
          }
        }
        const request = await db.createBloodRequest(user.id, {
          bloodGroup: bloodGroupField(body, 'blood_group', { required: true }),
          units,
          hospital: stringField(body, 'hospital', { required: true, max: 120, label: 'Hospital' }),
          area: stringField(body, 'area', { required: true, max: 80, label: 'Area' }),
          contactPhone: phoneField(body, 'contact_phone', { required: true, label: 'Contact phone' }),
          urgency, expiryDays,
          note: stringField(body, 'note', { max: 300, label: 'Note' }) || '',
        });
        return sendJson(res, 201, { request });
      }
      const renewId = (seg[1] === 'blood-requests' && seg[2] && seg[3] === 'renew') ? seg[2]
        : (seg[1] === 'blood' && seg[2] === 'requests' && seg[3] && seg[4] === 'renew') ? seg[3] : null;
      if (renewId && method === 'POST') {
        requireUser(user);
        if (rateLimited(req, 'write', limits.write)) throw httpError(429, 'Konjam wait pannunga.');
        const out = await db.renewBloodRequest(renewId, user.id, user.role === 'admin');
        if (out === null) throw httpError(404, 'Request kedakala.');
        if (out === 'forbidden') throw httpError(403, 'Indha request unga-dhu illa.');
        if (out === 'not_open') throw httpError(400, 'Fulfilled request-a renew panna mudiyaadhu. Pudhu request podunga.');
        return sendJson(res, 200, { request: out });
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


      // ----- reports (guest allowed) -----
      if (method === 'POST' && pathname === '/api/reports') {
        if (rateLimited(req, 'report', limits.report)) {
          throw httpError(429, 'Romba reports anuppitinga. 1 nimisham wait pannunga.');
        }
        if (typeof body.website === 'string' && body.website.trim() !== '') bad('Request sari illa.');
        const rawType = enumKey(body.target_type);
        const targetType = rawType === 'donor' ? 'donor'
          : (['blood_request', 'request', 'bloodrequest'].includes(rawType) ? 'blood_request' : null);
        if (!targetType) bad('Report target sari illa (donor / blood_request).');
        const targetId = stringField(body, 'target_id', { required: true, max: 80, label: 'Target' });
        const reason = enumKey(body.reason);
        if (!REPORT_REASONS.has(reason)) bad('Report reason select pannunga.');
        const details = stringField(
          { details: body.details !== undefined ? body.details : (body.note !== undefined ? body.note : body.message) },
          'details', { max: 500, label: 'Details' }) || '';
        if (!(await db.reportTargetExists(targetType, targetId))) {
          throw httpError(404, 'Report panna item kedakala. Page refresh pannunga.');
        }
        if (await db.findRecentDuplicateReport({ targetType, targetId, reason })) {
          throw httpError(409, 'Indha report already admin kitta iruku. Check pannuvaanga, nandri.');
        }
        const report = await db.createReport({
          targetType, targetId, reason, details,
          reporterUserId: user ? user.id : null,
        });
        return sendJson(res, 201, { report, message: 'Report anuppiten. Admin check pannuvaanga. Nandri.' });
      }

      // ----- feedback (guest allowed) -----
      if (method === 'POST' && pathname === '/api/feedback') {
        if (rateLimited(req, 'feedback', limits.feedback)) {
          throw httpError(429, 'Romba feedback anuppitinga. 1 nimisham wait pannunga.');
        }
        if (typeof body.website === 'string' && body.website.trim() !== '') bad('Request sari illa.');
        const category = FEEDBACK_CATEGORIES[enumKey(body.category)];
        if (!category) bad('Feedback category select pannunga (problem / idea / blood_report / other).');
        const message = stringField(body, 'message', { required: true, min: 3, max: 1000, label: 'Message' });
        const name = stringField(body, 'name', { max: 80, label: 'Peru' }) || '';
        const contactRaw = body.contact !== undefined ? body.contact
          : (body.email !== undefined ? body.email : body.phone);
        const contact = stringField({ contact: contactRaw }, 'contact', { max: 120, label: 'Contact' }) || '';
        if (await db.findRecentDuplicateFeedback({ category, message, contact })) {
          throw httpError(409, 'Indha feedback already vandhuruku. Nandri.');
        }
        const feedback = await db.createFeedback({ category, name, contact, message });
        return sendJson(res, 201, { feedback, message: 'Feedback vandhuruchu. Nandri.' });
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


      if (seg[1] === 'admin' && seg[2] === 'donors' && seg[3] && seg[4] === 'verify' && method === 'PATCH') {
        requireAdmin(user);
        if (typeof body.verified !== 'boolean') bad('verified true / false anuppunga.');
        const donor = await db.setDonorVerified(seg[3], body.verified);
        if (!donor) throw httpError(404, 'Donor kedakala.');
        return sendJson(res, 200, { ok: true, donor });
      }
      if (method === 'GET' && pathname === '/api/admin/blood-requests') {
        requireAdmin(user);
        const status = url.searchParams.get('status') || 'all';
        if (!['open', 'fulfilled', 'expired', 'all'].includes(status)) bad('Status sari illa.');
        return sendJson(res, 200, { requests: await db.listBloodRequests({ status }) });
      }
      if (method === 'GET' && pathname === '/api/admin/reports') {
        requireAdmin(user);
        const status = url.searchParams.get('status') || 'open';
        if (!['open', 'resolved', 'dismissed', 'removed', 'all'].includes(status)) bad('Status sari illa.');
        return sendJson(res, 200, { reports: await db.listReports({ status }) });
      }
      if (seg[1] === 'admin' && seg[2] === 'reports' && seg[3] && !seg[4] && method === 'PATCH') {
        requireAdmin(user);
        const action = enumKey(body.action);
        if (!['resolve', 'dismiss', 'remove_target'].includes(action)) {
          bad('Action sari illa (resolve / dismiss / remove_target).');
        }
        const out = await db.actOnReport(seg[3], action);
        if (out === null) throw httpError(404, 'Report kedakala.');
        if (out === 'already_handled') throw httpError(409, 'Indha report already handle panniyaachu.');
        return sendJson(res, 200, { ok: true, report: out });
      }
      if (method === 'GET' && pathname === '/api/admin/feedback') {
        requireAdmin(user);
        const status = url.searchParams.get('status') || 'all';
        if (!['new', 'read', 'resolved', 'dismissed', 'all'].includes(status)) bad('Status sari illa.');
        return sendJson(res, 200, { feedback: await db.listFeedback({ status }) });
      }
      if (seg[1] === 'admin' && seg[2] === 'feedback' && seg[3] && !seg[4] && method === 'PATCH') {
        requireAdmin(user);
        const raw = enumKey(body.status !== undefined ? body.status : body.action);
        const status = { new: 'new', reopen: 'new', read: 'read', seen: 'read',
          resolved: 'resolved', resolve: 'resolved', dismissed: 'dismissed', dismiss: 'dismissed' }[raw];
        if (!status) bad('Status sari illa (new / read / resolved / dismissed).');
        const feedback = await db.updateFeedbackStatus(seg[3], status);
        if (!feedback) throw httpError(404, 'Feedback kedakala.');
        return sendJson(res, 200, { ok: true, feedback });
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
