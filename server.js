'use strict';
// Backend — Uyir Nanban by CodeQor. Guest emergency help needs NO login.
// DATABASE_URL set -> cloud Postgres (Neon); unset -> local SQLite.
// Admin: first registered user becomes admin; or register with the email
// set in ADMIN_EMAIL env to become admin. No default password anywhere.
// Blood Help is official-only: no donor list, no blood request board
// (those routes answer 410 Gone; legacy rows are purged at startup).
// Live SOS (v1.2, guest, no login): POST /api/live-sos creates a 2-hour
// live-location session {sessionId, ownerToken, viewerToken, expiresAt};
// owner posts the latest point with header x-live-owner, anyone with the
// viewer link /live/<viewerToken> watches it. Only token hashes and the
// latest point are stored; stop/expiry purges the location at once.
// Nothing publishes/deploys without Sreejith's approval.

const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { createDb, LIVE_SOS_TOMBSTONE_GRACE_MS } = require('./lib/db');
const auth = require('./lib/auth');
const help = require('./lib/help');
const { AsyncLocalStorage } = require('node:async_hooks');

// Language: English | Tamil (தமிழ்) only. Per-request from ?lang=ta|en,
// X-Language header (sent by the frontend), or Accept-Language; default English.
const langStore = new AsyncLocalStorage();
function requestLang(req, url) {
  const q = url && url.searchParams.get('lang');
  if (q === 'ta' || q === 'en') return q;
  const h = String(req.headers['x-language'] || '').toLowerCase();
  if (h === 'ta' || h === 'en') return h;
  return String(req.headers['accept-language'] || '').toLowerCase().startsWith('ta') ? 'ta' : 'en';
}
function msg(en, ta) { return langStore.getStore() === 'ta' ? ta : en; }
const LABEL_TA = { Name: 'பெயர்', Email: 'மின்னஞ்சல்', Area: 'பகுதி', Relation: 'உறவு',
  'Blood group': 'இரத்த வகை', 'Phone number': 'தொலைபேசி எண்', City: 'நகரம்',
  Note: 'குறிப்பு', From: 'இருந்து', To: 'செல்லும் இடம்', 'Vehicle number': 'வாகன எண்',
  Details: 'விவரங்கள்', Message: 'செய்தி', Contact: 'தொடர்பு', 'Check-in': 'சரிபார்ப்பு' };
function labelText(label) { return langStore.getStore() === 'ta' ? (LABEL_TA[label] || label) : label; }

const PUBLIC_DIR = path.join(__dirname, 'public');
const STATIC_FILES = {
  '/': { file: 'index.html', type: 'text/html; charset=utf-8' },
  '/index.html': { file: 'index.html', type: 'text/html; charset=utf-8' },
  '/app.js': { file: 'app.js', type: 'text/javascript; charset=utf-8' },
  '/styles.css': { file: 'styles.css', type: 'text/css; charset=utf-8' },
  '/manifest.webmanifest': { file: 'manifest.webmanifest', type: 'application/manifest+json; charset=utf-8' },
  '/sw.js': { file: 'sw.js', type: 'text/javascript; charset=utf-8' },
  '/icon.svg': { file: 'icon.svg', type: 'image/svg+xml' },
  // Clean public legal routes (Play privacy + account-deletion URLs).
  '/privacy': { file: 'privacy.html', type: 'text/html; charset=utf-8' },
  '/privacy.html': { file: 'privacy.html', type: 'text/html; charset=utf-8' },
  '/delete-account': { file: 'delete-account.html', type: 'text/html; charset=utf-8' },
  '/delete-account.html': { file: 'delete-account.html', type: 'text/html; charset=utf-8' },
  '/delete-account.js': { file: 'delete-account.js', type: 'text/javascript; charset=utf-8' },
  '/legal.css': { file: 'legal.css', type: 'text/css; charset=utf-8' },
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
function setSecurityHeaders(res, { liveViewer = false } = {}) {
  // Maps links are plain <a> navigation (not fetch/frame), so they need no
  // CSP allowance; everything loadable stays same-origin. The one exception
  // is the Live SOS viewer page (/live/<token>): it is a single self-
  // contained live.html with inline CSS/JS (so a shared link works with no
  // other asset) and a Google Maps embed iframe, so ONLY that route
  // allows inline script/style and framing maps.google.com.
  res.setHeader('Content-Security-Policy', liveViewer
    ? "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; " +
      "img-src 'self' data:; font-src 'self'; connect-src 'self'; " +
      "frame-src https://maps.google.com https://www.google.com; " +
      "object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'"
    : "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; " +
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
      if (tooLarge) return reject(httpError(413, msg('Request is too large.', 'கோரிக்கை மிகவும் பெரியது.')));
      const text = Buffer.concat(chunks).toString('utf8').trim();
      if (!text) return resolve({});
      try {
        const parsed = JSON.parse(text);
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return reject(httpError(400, msg('Request must be a JSON object.', 'கோரிக்கை JSON பொருளாக இருக்க வேண்டும்.')));
        resolve(parsed);
      } catch { reject(httpError(400, msg('Invalid JSON. Please try again.', 'JSON சரியில்லை. மீண்டும் முயற்சிக்கவும்.'))); }
    });
    req.on('error', reject);
  });
}

// ---------- validation ----------
function stringField(body, key, { required = false, min = 0, max = 500, label = key } = {}) {
  const value = body[key];
  if (value === undefined || value === null || (typeof value === 'string' && value.trim() === '')) {
    if (required) bad(msg(`${label} is required.`, `${labelText(label)} கண்டிப்பாகத் தேவை.`));
    return value === undefined ? undefined : null;
  }
  if (typeof value !== 'string') bad(msg(`${label} must be text.`, `${labelText(label)} உரையாக இருக்க வேண்டும்.`));
  const trimmed = value.trim();
  if (trimmed.length < min) bad(msg(`${label} is too short.`, `${labelText(label)} மிகவும் சிறியது.`));
  if (trimmed.length > max) bad(msg(`${label} is too long (max ${max} characters).`, `${labelText(label)} மிகவும் பெரியது (அதிகபட்சம் ${max} எழுத்துகள்).`));
  return trimmed;
}
function phoneField(body, key, { required = false, label = 'Phone number' } = {}) {
  const value = stringField(body, key, { required, max: 20, label });
  if (value === undefined || value === null) return value;
  const digits = value.replace(/\D/g, '');
  if (!PHONE_RE.test(value) || digits.length < 10 || digits.length > 15) bad(msg(`${label} is not valid. Enter a 10-digit number.`, `${labelText(label)} சரியில்லை. 10 இலக்க எண்ணை உள்ளிடவும்.`));
  return value;
}
function bloodGroupField(body, key, { required = false } = {}) {
  const value = stringField(body, key, { required, max: 4, label: 'Blood group' });
  if (value === undefined || value === null) return value;
  const g = value.toUpperCase();
  if (!help.isBloodGroup(g)) bad(msg('Blood group is not valid. Select one like O+, A-, AB+.', 'இரத்த வகை சரியில்லை. O+, A-, AB+ போன்ற ஒன்றைத் தேர்ந்தெடுக்கவும்.'));
  return g;
}
function dateField(body, key, label) {
  const value = body[key];
  if (value === undefined) return undefined;
  if (value === null || value === '') return null;
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value.trim())) bad(msg(`${label} date is not valid (YYYY-MM-DD).`, `${labelText(label)} தேதி சரியில்லை (YYYY-MM-DD).`));
  const [y, m, d] = value.trim().split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== m - 1 || dt.getUTCDate() !== d) bad(msg(`${label} date is not valid.`, `${labelText(label)} தேதி சரியில்லை.`));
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

// Feedback categories: problem / idea / other. The legacy 'blood_report'
// category (from the removed donor/request board) maps to 'other' so old
// clients still succeed instead of erroring.
const FEEDBACK_CATEGORIES = {
  problem: 'problem', bug: 'problem', idea: 'idea', suggestion: 'idea',
  blood_report: 'other', other: 'other',
};
function enumKey(value) {
  return typeof value === 'string' ? value.trim().toLowerCase().replace(/[\s-]+/g, '_') : '';
}

// ---------- Live SOS validation ----------
// Numbers must arrive as JSON numbers (geolocation APIs give numbers);
// strings/booleans/null coordinates are rejected, never coerced.
function liveCoordinate(body, key, min, max, labelEn, labelTa) {
  const value = body[key];
  if (typeof value !== 'number' || !Number.isFinite(value) || value < min || value > max) {
    bad(msg(`${labelEn} is not valid (${min} to ${max}).`, `${labelTa} சரியில்லை (${min} முதல் ${max} வரை).`));
  }
  return value;
}
function liveOptionalNumber(body, key, min, max, { integer = false, labelEn, labelTa }) {
  const value = body[key];
  if (value === undefined || value === null) return null;
  if (typeof value !== 'number' || !Number.isFinite(value)
    || value < min || value > max || (integer && !Number.isInteger(value))) {
    bad(msg(`${labelEn} is not valid (${min} to ${max}).`, `${labelTa} சரியில்லை (${min} முதல் ${max} வரை).`));
  }
  return value;
}
function parseLivePoint(body) {
  return {
    lat: liveCoordinate(body, 'lat', -90, 90, 'Latitude', 'அட்சரேகை'),
    lng: liveCoordinate(body, 'lng', -180, 180, 'Longitude', 'தீர்க்கரேகை'),
    accuracy: liveOptionalNumber(body, 'accuracy', 0, 100000,
      { labelEn: 'Accuracy', labelTa: 'துல்லியம்' }),
    battery: liveOptionalNumber(body, 'battery', 0, 100,
      { integer: true, labelEn: 'Battery', labelTa: 'பேட்டரி' }),
  };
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
  // Per-IP per-minute caps. Live SOS: create is rare (10), point updates
  // arrive every few seconds from one phone (120), viewer polls every
  // 10s and several family members may share one NAT address (120).
  const limits = { auth: 30, write: 60, report: 20, feedback: 20,
    liveSos: 10, liveSosPoint: 120, liveSosView: 120, ...(options.rateLimits || {}) };
  // Live SOS session lifetime: 2 hours. options.liveSosTtlMs exists so
  // tests can exercise expiry without waiting (not an env knob).
  const liveSosTtlMs = Number.isFinite(Number(options.liveSosTtlMs)) && Number(options.liveSosTtlMs) > 0
    ? Number(options.liveSosTtlMs) : 2 * 60 * 60 * 1000;

  const buckets = new Map();
  function bucketHit(key, limit) {
    const nowMs = Date.now();
    let arr = (buckets.get(key) || []).filter((ts) => nowMs - ts < 60_000);
    if (arr.length >= limit) { buckets.set(key, arr); return true; }
    arr.push(nowMs); buckets.set(key, arr);
    if (buckets.size > 5000) buckets.clear();
    return false;
  }
  // Rate limits are per user / session / device first, NOT per IP: a
  // whole hostel or college shares one WiFi IP, and one person's limit
  // must not block everyone else's Live SOS or login. The IP bucket is
  // only a much higher backstop against abuse from one address.
  // identity: stable per-person key (user id, account email, Live SOS
  // session id, viewer token hash, or the app's device id). Without an
  // identity (guest feedback/report) the IP bucket is the limit.
  function rateLimited(req, kind, limit, identity) {
    const ip = req.socket.remoteAddress || 'unknown';
    if (identity) {
      if (bucketHit(`${kind}:id:${identity}`, limit)) return true;
      return bucketHit(`${kind}:ip:${ip}`, Math.max(limit * 10, limit + 60));
    }
    return bucketHit(`${kind}:ip:${ip}`, limit);
  }
  function deviceIdentity(req) {
    const id = String(req.headers['x-device-id'] || '');
    return /^[A-Za-z0-9-]{8,64}$/.test(id) ? `device:${id}` : null;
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
  function requireUser(user) { if (!user) throw httpError(401, msg('Please log in. Emergency help never needs login.', 'உள்நுழையவும். அவசர உதவிக்கு உள்நுழைவு தேவையில்லை.')); }
  function requireAdmin(user) { requireUser(user); if (user.role !== 'admin') throw httpError(403, msg('Only admin can view this page.', 'நிர்வாகி மட்டுமே இந்தப் பக்கத்தைப் பார்க்க முடியும்.')); }

  // ----- Live SOS helpers -----
  // Session state from a row: 'active' | 'stopped' | 'expired' | 'gone'.
  // 'gone' = tombstone past the 24h grace: delete the row, answer 404.
  // Stopped/expired with location still present (expired unwatched):
  // purge the location fields before answering 410.
  async function liveSosState(row) {
    if (!row) return 'gone';
    const nowMs = Date.now();
    const stoppedMs = row.stopped_at ? new Date(row.stopped_at).getTime() : null;
    const expiresMs = new Date(row.expires_at).getTime();
    if ((stoppedMs !== null && nowMs - stoppedMs > LIVE_SOS_TOMBSTONE_GRACE_MS)
      || nowMs - expiresMs > LIVE_SOS_TOMBSTONE_GRACE_MS) {
      await db.deleteLiveSos(row.id);
      return 'gone';
    }
    if (stoppedMs !== null) return 'stopped';
    if (expiresMs <= nowMs) {
      if (row.lat !== null || row.lng !== null) await db.purgeLiveSosLocation(row.id);
      return 'expired';
    }
    return 'active';
  }
  function liveGoneError(state) {
    return httpError(410, state === 'stopped'
      ? msg('Live location sharing has stopped.', 'நேரடி இருப்பிடப் பகிர்வு நிறுத்தப்பட்டுவிட்டது.')
      : msg('This live location link has expired.', 'இந்த நேரடி இருப்பிட இணைப்பு காலாவதியாகிவிட்டது.'));
  }
  // Owner check: header x-live-owner must hash to the stored owner_hash.
  // The viewer token deliberately does NOT pass this (viewer isolation).
  function requireLiveOwner(req, row) {
    const token = String(req.headers['x-live-owner'] || '');
    if (!token || auth.hashToken(token) !== row.owner_hash) {
      throw httpError(401, msg('Live SOS owner token is missing or not correct.',
        'நேரடி SOS உரிமையாளர் டோக்கன் இல்லை அல்லது சரியில்லை.'));
    }
  }

  const server = http.createServer((req, res) => {
    let reqUrl = null;
    try { reqUrl = new URL(req.url, 'http://localhost'); } catch { /* handled below */ }
    return langStore.run(requestLang(req, reqUrl), () => handleRequest(req, res));
  });
  async function handleRequest(req, res) {
    let pathname = '';
    try { pathname = new URL(req.url, 'http://localhost').pathname; } catch { /* 404 below */ }
    const isLiveViewer = req.method === 'GET' && /^\/live\/[^/]+$/.test(pathname);
    setSecurityHeaders(res, { liveViewer: isLiveViewer });
    try {
      const url = new URL(req.url, 'http://localhost');
      pathname = url.pathname;
      const method = req.method;

      // Live SOS viewer page: served for any token shape; the page itself
      // asks the view API and shows live / stopped / expired / not-found.
      // no-store + no-referrer: the URL carries the viewer token.
      if (isLiveViewer) {
        const body = fs.readFileSync(path.join(PUBLIC_DIR, 'live.html'));
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8',
          'Content-Length': body.length, 'Cache-Control': 'no-store' });
        return res.end(body);
      }
      if (method === 'GET' && STATIC_FILES[pathname]) {
        const { file, type } = STATIC_FILES[pathname];
        const body = fs.readFileSync(path.join(PUBLIC_DIR, file));
        res.writeHead(200, { 'Content-Type': type, 'Content-Length': body.length,
          'Cache-Control': pathname === '/sw.js' ? 'no-cache' : 'public, max-age=300' });
        return res.end(body);
      }
      if (!pathname.startsWith('/api/')) return sendJson(res, 404, { error: msg('Page not found.', 'பக்கம் கிடைக்கவில்லை.') });

      // CSRF guard: mutating request with an Origin must match Host.
      if (['POST', 'PATCH', 'PUT', 'DELETE'].includes(method) && req.headers.origin) {
        let originHost = '';
        try { originHost = new URL(req.headers.origin).host; } catch { /* invalid origin */ }
        if (originHost !== req.headers.host) throw httpError(403, msg('Invalid request.', 'கோரிக்கை சரியில்லை.'));
      }
      if (['POST', 'PATCH', 'PUT'].includes(method)
        && Number(req.headers['content-length'] || 0) > 0
        && !String(req.headers['content-type'] || '').includes('application/json')) {
        throw httpError(415, msg('Send the request as JSON.', 'கோரிக்கையை JSON ஆக அனுப்பவும்.'));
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
            bad(msg('Do not type an Aadhaar / PAN number here. Remove that number.', 'Aadhaar / PAN எண்ணை இங்கே எழுதாதீர்கள். அந்த எண்ணை நீக்கவும்.'));
          }
        } else if (value && typeof value === 'object') {
          for (const [k, v] of Object.entries(value)) scanSecrets(v, k);
        }
      };
      scanSecrets(body, '');
      const seg = pathname.split('/').filter(Boolean); // ['api', ...]

      // ----- removed: donor list + blood request board (official-only) -----
      // Every spelling, every method, guest or logged in: 410 Gone. Blood
      // help is now official routes only (licensed blood bank / hospital,
      // 104 TN Health Helpline, 112 in an emergency).
      const removedBloodRoute = seg[1] === 'donors' || seg[1] === 'donor'
        || seg[1] === 'blood-requests'
        || (seg[1] === 'blood' && seg[2] === 'requests')
        || (seg[1] === 'admin' && (seg[2] === 'donors' || seg[2] === 'blood-requests'));
      if (removedBloodRoute) {
        return sendJson(res, 410, { error: msg(
          'The donor list and blood request board have been removed. For blood help, contact a licensed blood bank or hospital, or call 104. In an emergency call 112.',
          'தானம் செய்பவர் பட்டியலும் இரத்தக் கோரிக்கைப் பலகையும் நீக்கப்பட்டுவிட்டன. இரத்த உதவிக்கு உரிமம் பெற்ற இரத்த வங்கி அல்லது மருத்துவமனையைத் தொடர்பு கொள்ளவும், அல்லது 104-ஐ அழைக்கவும். அவசரம் என்றால் 112-ஐ அழைக்கவும்.') });
      }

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
          note_ta: 'உங்கள் இருப்பிடம் உங்கள் தொலைபேசியிலேயே இருக்கும், சேவையகத்தை ஒருபோதும் அடையாது. செல்வதற்கு முன் அழைத்து உறுதி செய்யவும். ஆபத்தில் 112-ஐ அழைக்கவும்.',
          note_en: 'Your location stays on your phone and never reaches the server. Call to confirm before going. In danger call 112.',
        });
      }

      // ----- Live SOS (guest, no login) -----
      // Contract for native/web siblings:
      //   POST /api/live-sos {} -> 201 {sessionId, ownerToken, viewerToken, expiresAt}
      //   POST /api/live-sos/:sessionId/point  header x-live-owner: <ownerToken>
      //        body {lat, lng, accuracy?, battery?} -> 200 {ok, active, updatedAt, expiresAt}
      //   GET  /api/live-sos/view/:viewerToken -> 200 {active, lat, lng, accuracy,
      //        battery, updatedAt, expiresAt} (lat/lng null until first point)
      //   POST /api/live-sos/:sessionId/stop   header x-live-owner -> 200 {ok, active:false}
      // Viewer link to share: /live/<viewerToken>. Errors: 400 bad point,
      // 401 missing/wrong owner token, 404 unknown session/viewer token,
      // 410 stopped/expired, 429 rate limited. Tokens are shown once here;
      // only their SHA-256 hashes are stored.
      if (method === 'POST' && pathname === '/api/live-sos') {
        if (rateLimited(req, 'live-sos-create', limits.liveSos, deviceIdentity(req))) {
          throw httpError(429, msg('Too many live SOS sessions. Wait 1 minute.', 'அதிக நேரடி SOS அமர்வுகள். 1 நிமிடம் காத்திருக்கவும்.'));
        }
        await db.cleanupLiveSos();
        const sessionId = crypto.randomUUID();
        const ownerToken = crypto.randomBytes(32).toString('base64url');
        const viewerToken = crypto.randomBytes(32).toString('base64url');
        const expiresAt = new Date(Date.now() + liveSosTtlMs).toISOString();
        await db.createLiveSos({
          id: sessionId,
          ownerHash: auth.hashToken(ownerToken),
          viewerHash: auth.hashToken(viewerToken),
          expiresAt,
        });
        return sendJson(res, 201, { sessionId, ownerToken, viewerToken, expiresAt });
      }
      if (method === 'GET' && seg[1] === 'live-sos' && seg[2] === 'view' && seg[3] && !seg[4]) {
        if (rateLimited(req, 'live-sos-view', limits.liveSosView,
          `viewer:${auth.hashToken(seg[3]).slice(0, 24)}`)) {
          throw httpError(429, msg('Please wait a while.', 'சிறிது நேரம் காத்திருக்கவும்.'));
        }
        let viewerToken = seg[3];
        try { viewerToken = decodeURIComponent(seg[3]); } catch { /* hash as-is -> 404 */ }
        const row = await db.getLiveSosByViewerHash(auth.hashToken(viewerToken));
        const state = await liveSosState(row);
        if (state === 'gone') {
          throw httpError(404, msg('This live location link was not found.', 'இந்த நேரடி இருப்பிட இணைப்பு கிடைக்கவில்லை.'));
        }
        if (state !== 'active') {
          const err = liveGoneError(state);
          return sendJson(res, 410, { active: false, error: err.message, expiresAt: row.expires_at });
        }
        // Never leak sessionId or owner data to viewers.
        return sendJson(res, 200, {
          active: true,
          lat: row.lat === null ? null : Number(row.lat),
          lng: row.lng === null ? null : Number(row.lng),
          accuracy: row.accuracy === null ? null : Number(row.accuracy),
          battery: row.battery === null ? null : Number(row.battery),
          updatedAt: row.updated_at || null,
          expiresAt: row.expires_at,
        });
      }
      if (method === 'POST' && seg[1] === 'live-sos' && seg[2] && seg[3] === 'point' && !seg[4]) {
        if (rateLimited(req, 'live-sos-point', limits.liveSosPoint, `session:${seg[2]}`)) {
          throw httpError(429, msg('Please wait a while.', 'சிறிது நேரம் காத்திருக்கவும்.'));
        }
        const row = await db.getLiveSosById(seg[2]);
        if (!row) throw httpError(404, msg('Live SOS session not found.', 'நேரடி SOS அமர்வு கிடைக்கவில்லை.'));
        requireLiveOwner(req, row);
        const state = await liveSosState(row);
        if (state === 'gone') throw httpError(404, msg('Live SOS session not found.', 'நேரடி SOS அமர்வு கிடைக்கவில்லை.'));
        if (state !== 'active') throw liveGoneError(state);
        const point = parseLivePoint(body);
        const updatedAt = new Date().toISOString();
        const written = await db.updateLiveSosPoint(row.id, { ...point, updatedAt });
        if (!written) throw liveGoneError('expired'); // stopped/expired mid-request
        return sendJson(res, 200, { ok: true, active: true, updatedAt, expiresAt: row.expires_at });
      }
      if (method === 'POST' && seg[1] === 'live-sos' && seg[2] && seg[3] === 'stop' && !seg[4]) {
        if (rateLimited(req, 'live-sos-point', limits.liveSosPoint, `session:${seg[2]}`)) {
          throw httpError(429, msg('Please wait a while.', 'சிறிது நேரம் காத்திருக்கவும்.'));
        }
        const row = await db.getLiveSosById(seg[2]);
        if (!row) throw httpError(404, msg('Live SOS session not found.', 'நேரடி SOS அமர்வு கிடைக்கவில்லை.'));
        requireLiveOwner(req, row);
        const state = await liveSosState(row);
        if (state === 'gone') throw httpError(404, msg('Live SOS session not found.', 'நேரடி SOS அமர்வு கிடைக்கவில்லை.'));
        if (state === 'expired') throw liveGoneError(state);
        // Idempotent: stopping an already-stopped session still succeeds,
        // so a phone retrying after a network drop is not told it failed.
        if (state === 'active') await db.stopLiveSos(row.id, new Date().toISOString());
        return sendJson(res, 200, { ok: true, active: false });
      }

      // ----- auth -----
      if (method === 'POST' && pathname === '/api/auth/register') {
        if (rateLimited(req, 'auth', limits.auth, `email:${String(body.email || '').trim().toLowerCase()}`)) throw httpError(429, msg('Too many attempts. Wait 1 minute.', 'அதிக முயற்சிகள். 1 நிமிடம் காத்திருக்கவும்.'));
        const name = stringField(body, 'name', { required: true, min: 2, max: 80, label: 'Name' });
        const email = stringField(body, 'email', { required: true, max: 160, label: 'Email' }).toLowerCase();
        if (!EMAIL_RE.test(email)) bad(msg('Email is not valid.', 'மின்னஞ்சல் சரியில்லை.'));
        if (!validPassword(body.password)) bad(msg('Password needs at least 8 characters + one number.', 'கடவுச்சொல்லுக்குக் குறைந்தது 8 எழுத்துகள் + ஒரு எண் தேவை.'));
        const bloodGroup = bloodGroupField(body, 'blood_group') || '';
        const area = stringField(body, 'area', { max: 80, label: 'Area' }) || '';
        if (await db.getUserByEmail(email)) throw httpError(409, msg('This email already exists. Please log in.', 'இந்த மின்னஞ்சல் ஏற்கனவே உள்ளது. உள்நுழையவும்.'));
        const isFirst = (await db.countUsers()) === 0;
        const role = (isFirst || (adminEmail && email === adminEmail)) ? 'admin' : 'user';
        const created = await db.createUser({
          name, email, passwordHash: auth.hashPassword(body.password), role, bloodGroup, area,
        });
        return sendJson(res, 201, { user: created }, await startSession(created.id));
      }
      if (method === 'POST' && pathname === '/api/auth/login') {
        if (rateLimited(req, 'auth', limits.auth, `email:${String(body.email || '').trim().toLowerCase()}`)) throw httpError(429, msg('Too many attempts. Wait 1 minute.', 'அதிக முயற்சிகள். 1 நிமிடம் காத்திருக்கவும்.'));
        const email = stringField(body, 'email', { required: true, max: 160, label: 'Email' }).toLowerCase();
        if (typeof body.password !== 'string' || !body.password) bad(msg('Password is required.', 'கடவுச்சொல் தேவை.'));
        const row = await db.getUserByEmail(email);
        if (!row || !auth.verifyPassword(body.password, row.password_hash)) {
          throw httpError(401, msg('Email or password is not correct.', 'மின்னஞ்சல் அல்லது கடவுச்சொல் சரியில்லை.'));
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
          name: stringField(body, 'name', { min: 2, max: 80, label: 'Name' }),
          bloodGroup: bloodGroupField(body, 'blood_group'),
          area: stringField(body, 'area', { max: 80, label: 'Area' }),
        });
        return sendJson(res, 200, { user: updated });
      }
      if (method === 'GET' && pathname === '/api/profile/export') {
        requireUser(user);
        if (rateLimited(req, 'write', limits.write, user ? `user:${user.id}` : null)) throw httpError(429, msg('Please wait a while.', 'சிறிது நேரம் காத்திருக்கவும்.'));
        const data = await db.exportUserData(user.id);
        if (!data) throw httpError(404, msg('Account not found.', 'கணக்கு கிடைக்கவில்லை.'));
        return sendJson(res, 200, data,
          { 'Content-Disposition': 'attachment; filename="uyir-nanban-my-data.json"' });
      }
      if (method === 'POST' && pathname === '/api/profile/delete') {
        requireUser(user);
        if (rateLimited(req, 'auth', limits.auth, `user:${user.id}`)) throw httpError(429, msg('Too many attempts. Wait 1 minute.', 'அதிக முயற்சிகள். 1 நிமிடம் காத்திருக்கவும்.'));
        if (typeof body.password !== 'string' || !body.password) {
          bad(msg('Enter your password to delete your account.', 'கணக்கை நீக்க உங்கள் கடவுச்சொல்லை உள்ளிடவும்.'));
        }
        const authRow = await db.getUserAuth(user.id);
        if (!authRow || !auth.verifyPassword(body.password, authRow.password_hash)) {
          throw httpError(401, msg('Password is not correct. Your account was not deleted.', 'கடவுச்சொல் சரியில்லை. உங்கள் கணக்கு நீக்கப்படவில்லை.'));
        }
        if (!(await db.deleteUserAccount(user.id))) {
          throw httpError(404, msg('Account not found.', 'கணக்கு கிடைக்கவில்லை.'));
        }
        return sendJson(res, 200, {
          ok: true,
          message: msg('Your account and its data have been deleted.', 'உங்கள் கணக்கும் அதன் தரவும் நீக்கப்பட்டுவிட்டன.'),
        }, { 'Set-Cookie': auth.clearSessionCookie(cookieSecure) });
      }

      // ----- emergency contacts -----
      if (pathname === '/api/contacts' && method === 'GET') {
        requireUser(user);
        return sendJson(res, 200, { contacts: await db.listContacts(user.id) });
      }
      if (pathname === '/api/contacts' && method === 'POST') {
        requireUser(user);
        if (rateLimited(req, 'write', limits.write, user ? `user:${user.id}` : null)) throw httpError(429, msg('Please wait a while.', 'சிறிது நேரம் காத்திருக்கவும்.'));
        if ((await db.listContacts(user.id)).length >= 20) bad(msg('You can keep at most 20 contacts.', 'அதிகபட்சம் 20 தொடர்புகளை மட்டுமே வைக்க முடியும்.'));
        const contact = await db.createContact(user.id, {
          name: stringField(body, 'name', { required: true, max: 80, label: 'Name' }),
          relation: stringField(body, 'relation', { max: 40, label: 'Relation' }) || '',
          phone: phoneField(body, 'phone', { required: true }),
        });
        return sendJson(res, 201, { contact });
      }
      if (seg[1] === 'contacts' && seg[2] && method === 'PATCH') {
        requireUser(user);
        const contact = await db.updateContact(user.id, seg[2], {
          name: stringField(body, 'name', { max: 80, label: 'Name' }),
          relation: stringField(body, 'relation', { max: 40, label: 'Relation' }),
          phone: phoneField(body, 'phone'),
        });
        if (!contact) throw httpError(404, msg('Contact not found.', 'தொடர்பு கிடைக்கவில்லை.'));
        return sendJson(res, 200, { contact });
      }
      if (seg[1] === 'contacts' && seg[2] && method === 'DELETE') {
        requireUser(user);
        if (!(await db.deleteContact(user.id, seg[2]))) throw httpError(404, msg('Contact not found.', 'தொடர்பு கிடைக்கவில்லை.'));
        return sendJson(res, 200, { ok: true });
      }

      // ----- mood -----
      if (method === 'POST' && pathname === '/api/mood') {
        requireUser(user);
        if (rateLimited(req, 'write', limits.write, user ? `user:${user.id}` : null)) throw httpError(429, msg('Please wait a while.', 'சிறிது நேரம் காத்திருக்கவும்.'));
        const score = Number(body.mood_score);
        if (!Number.isInteger(score) || score < 1 || score > 5) bad(msg('Mood score must be 1-5.', 'மனநிலை மதிப்பெண் 1-5 ஆக இருக்க வேண்டும்.'));
        let sleep = null;
        if (body.sleep_hours !== undefined && body.sleep_hours !== null && body.sleep_hours !== '') {
          sleep = Number(body.sleep_hours);
          if (!Number.isFinite(sleep) || sleep < 0 || sleep > 24) bad(msg('Sleep hours must be 0-24.', 'தூக்க நேரம் 0-24 ஆக இருக்க வேண்டும்.'));
        }
        const entry = await db.upsertMood(user.id, {
          moodScore: score,
          note: stringField(body, 'note', { max: 500, label: 'Note' }) || '',
          sleepHours: sleep,
          checkinDate: dateField(body, 'checkin_date', 'Check-in') || todayIST(),
        });
        const support = score <= 2 ? {
          message_ta: 'இன்று கஷ்டமாக இருப்பதாகத் தெரிகிறது. நீங்கள் தனியாக இல்லை. Tele-MANAS 14416-இல் இலவசமாகப் பேசலாம். உங்களுக்கே தீங்கு செய்யத் தோன்றினால் 112-ஐ அழைக்கவும்.',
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
        if (rateLimited(req, 'write', limits.write, user ? `user:${user.id}` : null)) throw httpError(429, msg('Please wait a while.', 'சிறிது நேரம் காத்திருக்கவும்.'));
        const trip = await db.createTrip(user.id, {
          fromPlace: stringField(body, 'from_place', { required: true, max: 120, label: 'From' }),
          toPlace: stringField(body, 'to_place', { required: true, max: 120, label: 'To' }),
          vehicleNumber: stringField(body, 'vehicle_number', { max: 30, label: 'Vehicle number' }) || '',
          note: stringField(body, 'note', { max: 300, label: 'Note' }) || '',
        });
        return sendJson(res, 201, { trip });
      }
      if (seg[1] === 'trips' && seg[2] && method === 'DELETE') {
        requireUser(user);
        if (!(await db.deleteTrip(user.id, seg[2]))) throw httpError(404, msg('Trip not found.', 'பயணம் கிடைக்கவில்லை.'));
        return sendJson(res, 200, { ok: true });
      }


      // ----- reports (removed with the donor/request board) -----
      if (method === 'POST' && pathname === '/api/reports') {
        if (rateLimited(req, 'report', limits.report)) {
          throw httpError(429, msg('Too many reports. Wait 1 minute.', 'அதிகப் புகார்கள். 1 நிமிடம் காத்திருக்கவும்.'));
        }
        if (typeof body.website === 'string' && body.website.trim() !== '') bad(msg('Invalid request.', 'கோரிக்கை சரியில்லை.'));
        const rawType = enumKey(body.target_type);
        if (['donor', 'blood_request', 'request', 'bloodrequest'].includes(rawType)) {
          return sendJson(res, 410, { error: msg(
            'The donor list and blood request board have been removed, so this report is no longer needed. For blood help, contact a licensed blood bank or hospital, or call 104. In an emergency call 112.',
            'தானம் செய்பவர் பட்டியலும் இரத்தக் கோரிக்கைப் பலகையும் நீக்கப்பட்டுவிட்டன, எனவே இந்தப் புகார் இனி தேவையில்லை. இரத்த உதவிக்கு உரிமம் பெற்ற இரத்த வங்கி அல்லது மருத்துவமனையைத் தொடர்பு கொள்ளவும், அல்லது 104-ஐ அழைக்கவும். அவசரம் என்றால் 112-ஐ அழைக்கவும்.') });
        }
        bad(msg('Report target is not valid.', 'புகார் இலக்கு சரியில்லை.'));
      }

      // ----- feedback (guest allowed) -----
      if (method === 'POST' && pathname === '/api/feedback') {
        if (rateLimited(req, 'feedback', limits.feedback)) {
          throw httpError(429, msg('Too much feedback. Wait 1 minute.', 'அதிகக் கருத்து. 1 நிமிடம் காத்திருக்கவும்.'));
        }
        if (typeof body.website === 'string' && body.website.trim() !== '') bad(msg('Invalid request.', 'கோரிக்கை சரியில்லை.'));
        const category = FEEDBACK_CATEGORIES[enumKey(body.category)];
        if (!category) bad(msg('Select a feedback category (problem / idea / other).', 'கருத்து வகையைத் தேர்ந்தெடுக்கவும் (problem / idea / other).'));
        const message = stringField(body, 'message', { required: true, min: 3, max: 1000, label: 'Message' });
        const name = stringField(body, 'name', { max: 80, label: 'Name' }) || '';
        const contactRaw = body.contact !== undefined ? body.contact
          : (body.email !== undefined ? body.email : body.phone);
        const contact = stringField({ contact: contactRaw }, 'contact', { max: 120, label: 'Contact' }) || '';
        if (await db.findRecentDuplicateFeedback({ category, message, contact })) {
          throw httpError(409, msg('This feedback was already received. Thank you.', 'இந்தக் கருத்து ஏற்கனவே வந்துவிட்டது. நன்றி.'));
        }
        const feedback = await db.createFeedback({ category, name, contact, message });
        return sendJson(res, 201, { feedback, message: msg('Feedback received. Thank you.', 'கருத்து வந்தது. நன்றி.') });
      }

      // ----- admin -----
      if (method === 'GET' && pathname === '/api/admin/stats') {
        requireAdmin(user);
        return sendJson(res, 200, { stats: await db.adminStats() });
      }
      if (method === 'GET' && pathname === '/api/admin/reports') {
        requireAdmin(user);
        const status = url.searchParams.get('status') || 'open';
        if (!['open', 'resolved', 'dismissed', 'removed', 'all'].includes(status)) bad(msg('Status is not valid.', 'நிலை சரியில்லை.'));
        return sendJson(res, 200, { reports: await db.listReports({ status }) });
      }
      if (seg[1] === 'admin' && seg[2] === 'reports' && seg[3] && !seg[4] && method === 'PATCH') {
        requireAdmin(user);
        const action = enumKey(body.action);
        if (!['resolve', 'dismiss', 'remove_target'].includes(action)) {
          bad(msg('Action is not valid (resolve / dismiss / remove_target).', 'செயல் சரியில்லை (resolve / dismiss / remove_target).'));
        }
        const out = await db.actOnReport(seg[3], action);
        if (out === null) throw httpError(404, msg('Report not found.', 'புகார் கிடைக்கவில்லை.'));
        if (out === 'already_handled') throw httpError(409, msg('This report was already handled.', 'இந்தப் புகார் ஏற்கனவே கையாளப்பட்டது.'));
        return sendJson(res, 200, { ok: true, report: out });
      }
      if (method === 'GET' && pathname === '/api/admin/feedback') {
        requireAdmin(user);
        const status = url.searchParams.get('status') || 'all';
        if (!['new', 'read', 'resolved', 'dismissed', 'all'].includes(status)) bad(msg('Status is not valid.', 'நிலை சரியில்லை.'));
        return sendJson(res, 200, { feedback: await db.listFeedback({ status }) });
      }
      if (seg[1] === 'admin' && seg[2] === 'feedback' && seg[3] && !seg[4] && method === 'PATCH') {
        requireAdmin(user);
        const raw = enumKey(body.status !== undefined ? body.status : body.action);
        const status = { new: 'new', reopen: 'new', read: 'read', seen: 'read',
          resolved: 'resolved', resolve: 'resolved', dismissed: 'dismissed', dismiss: 'dismissed' }[raw];
        if (!status) bad(msg('Status is not valid (new / read / resolved / dismissed).', 'நிலை சரியில்லை (new / read / resolved / dismissed).'));
        const feedback = await db.updateFeedbackStatus(seg[3], status);
        if (!feedback) throw httpError(404, msg('Feedback not found.', 'கருத்து கிடைக்கவில்லை.'));
        return sendJson(res, 200, { ok: true, feedback });
      }

      return sendJson(res, 404, { error: msg('API route not found.', 'API வழி கிடைக்கவில்லை.') });
    } catch (err) {
      const status = err && err.status ? err.status : 500;
      if (status >= 500) console.error('Server error:', err && err.message);
      return sendJson(res, status, { error: status >= 500 ? msg('Server problem. Try again. In an emergency, call 112.', 'சேவையகப் பிரச்சினை. மீண்டும் முயற்சிக்கவும். அவசரம் என்றால் 112-ஐ அழைக்கவும்.') : err.message });
    }
  }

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
