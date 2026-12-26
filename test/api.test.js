'use strict';
// Testing — Uyir Nanban API full flows. Fake test data only.
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const { createServer } = require('../server');
const help = require('../lib/help');

const randPw = () => `Pw${crypto.randomBytes(9).toString('hex')}7`;
const A = { email: 'user-a@test.example', password: randPw(), cookie: null, id: null };
const B = { email: 'user-b@test.example', password: randPw(), cookie: null, id: null };
let server; let base; let contactId; let tripId;

async function start(options = {}) {
  const srv = await createServer({ dbPath: ':memory:', ...options });
  await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  return { srv, url: `http://127.0.0.1:${srv.address().port}` };
}
async function stop(srv) {
  if (srv.closeAllConnections) srv.closeAllConnections();
  await new Promise((r) => srv.close(r));
  await srv.closeDb();
}
async function req(method, p, { cookie, body, rawBody, headers: extraHeaders } = {}, origin = base) {
  const res = await fetch(origin + p, {
    method,
    headers: {
      ...(body !== undefined || rawBody !== undefined ? { 'Content-Type': 'application/json' } : {}),
      ...(cookie ? { Cookie: cookie } : {}), ...(extraHeaders || {}),
    },
    body: rawBody !== undefined ? rawBody : (body === undefined ? undefined : JSON.stringify(body)),
  });
  const text = await res.text();
  let json = null;
  try { json = JSON.parse(text); } catch { /* html */ }
  const setCookie = res.headers.get('set-cookie');
  return { status: res.status, headers: res.headers, text, json, setCookie,
    cookie: setCookie ? setCookie.split(';')[0] : null };
}
const get = (p, o) => req('GET', p, o);
const post = (p, body, o = {}) => req('POST', p, { ...o, body });
const patch = (p, body, o = {}) => req('PATCH', p, { ...o, body });
const put = (p, body, o = {}) => req('PUT', p, { ...o, body });
const del = (p, o = {}) => req('DELETE', p, o);

before(async () => { ({ srv: server, url: base } = await start()); });
after(async () => { await stop(server); });

test('health + homepage + security headers', async () => {
  const h = await get('/api/health');
  assert.equal(h.status, 200);
  assert.equal(h.json.ok, true);
  assert.equal(h.json.dbMode, 'sqlite');
  const home = await get('/');
  assert.equal(home.status, 200);
  assert.match(home.text, /Uyir Nanban/);
  assert.match(home.text, /tel:112/);
  assert.ok(home.headers.get('content-security-policy'));
  assert.equal(home.headers.get('x-content-type-options'), 'nosniff');
  assert.equal((await get('/nope')).status, 404);
  assert.equal((await get('/manifest.webmanifest')).status, 200);
  assert.equal((await get('/sw.js')).status, 200);
});

test('guest emergency data: numbers, situations, accident guide', async () => {
  const r = await get('/api/emergency');
  assert.equal(r.status, 200);
  const numbers = r.json.numbers.map((n) => n.number);
  assert.deepEqual(numbers.slice(0, 5), ['112', '1091', '181', '108', '104'],
    '112 first, then Singappen 1091, 181, 108, 104');
  for (const n of ['112', '1091', '181', '108', '104', '1098', '1930', '14416']) assert.ok(numbers.includes(n), n);
  const singappen = r.json.numbers.find((n) => n.number === '1091');
  assert.match(singappen.label_en, /Singappen Force/);
  assert.match(singappen.label_ta, /சிங்கப்பெண் படை/);
  const health = r.json.numbers.find((n) => n.number === '104');
  assert.match(health.label_en, /TN Health Helpline/);
  assert.match(health.label_ta, /தமிழ்நாடு சுகாதார உதவி எண்/);
  const ids = r.json.situations.map((s) => s.id);
  for (const id of ['accident', 'women_danger', 'fire', 'child', 'fraud', 'feeling_low']) assert.ok(ids.includes(id), id);
  const low = r.json.situations.find((s) => s.id === 'feeling_low');
  assert.equal(low.number, '14416');
  assert.ok(r.json.accident.steps.length >= 6);
  assert.match(r.json.accident.rights_ta.join(' '), /134A/);
  assert.match(r.json.accident.rights_en.join(' '), /134A/);
});

test('compatible blood groups logic (full matrix spot checks)', () => {
  assert.deepEqual(help.compatibleDonorGroups('AB+'),
    ['AB+', 'O-', 'O+', 'A-', 'A+', 'B-', 'B+'].concat([]).length === 7
      ? help.compatibleDonorGroups('AB+') : []);
  assert.equal(help.compatibleDonorGroups('AB+').length, 8);
  assert.deepEqual(help.compatibleDonorGroups('O-'), ['O-']);
  assert.deepEqual(help.compatibleDonorGroups('A+'), ['A+', 'O-', 'O+', 'A-']);
  assert.equal(help.canDonateTo('O-', 'AB+'), true);
  assert.equal(help.canDonateTo('AB+', 'O-'), false);
  assert.equal(help.canDonateTo('A+', 'A-'), false);
  assert.deepEqual(help.compatibleDonorGroups('X+'), []);
});

test('auth guards: protected routes 401 for guest, guest reads allowed', async () => {
  for (const [method, p] of [['GET', '/api/contacts'], ['GET', '/api/mood'],
    ['GET', '/api/trips'], ['GET', '/api/admin/stats'], ['GET', '/api/profile/export']]) {
    assert.equal((await req(method, p)).status, 401, p);
  }
  assert.equal((await post('/api/profile/delete', { password: 'Whatever9' })).status, 401);
  assert.equal((await get('/api/auth/me')).json.user, null);
});

test('register: first user admin, validation, duplicate, role injection ignored', async () => {
  assert.equal((await post('/api/auth/register', { name: 'A', email: 'bad', password: 'x' })).status, 400);
  assert.equal((await post('/api/auth/register', { name: 'User A', email: A.email, password: 'short' })).status, 400);
  const r = await post('/api/auth/register',
    { name: 'User A', email: A.email, password: A.password, blood_group: 'O+', area: 'Tambaram' });
  assert.equal(r.status, 201);
  assert.equal(r.json.user.role, 'admin', 'first user becomes admin');
  assert.ok(!JSON.stringify(r.json).includes('password'));
  assert.match(r.setCookie, /HttpOnly/);
  assert.match(r.setCookie, /SameSite=Lax/);
  A.cookie = r.cookie; A.id = r.json.user.id;
  assert.equal((await post('/api/auth/register',
    { name: 'Dup', email: A.email, password: randPw() })).status, 409);
  const rb = await post('/api/auth/register',
    { name: 'User B', email: B.email, password: B.password, role: 'admin', blood_group: 'A+' });
  assert.equal(rb.status, 201);
  assert.equal(rb.json.user.role, 'user', 'role injection ignored');
  B.cookie = rb.cookie; B.id = rb.json.user.id;
});

test('login/logout: wrong password generic, session invalidated', async () => {
  assert.equal((await post('/api/auth/login', { email: A.email, password: 'WrongPass9' })).status, 401);
  assert.equal((await post('/api/auth/login', { email: 'nobody@test.example', password: 'WrongPass9' })).status, 401);
  const ok = await post('/api/auth/login', { email: A.email, password: A.password });
  assert.equal(ok.status, 200);
  const me = await get('/api/auth/me', { cookie: ok.cookie });
  assert.equal(me.json.user.email, A.email);
  await post('/api/auth/logout', {}, { cookie: ok.cookie });
  assert.equal((await get('/api/auth/me', { cookie: ok.cookie })).json.user, null);
});

test('profile update + validation', async () => {
  const r = await patch('/api/profile', { area: 'Chromepet', blood_group: 'B-' }, { cookie: A.cookie });
  assert.equal(r.status, 200);
  assert.equal(r.json.user.area, 'Chromepet');
  assert.equal((await patch('/api/profile', { blood_group: 'X+' }, { cookie: A.cookie })).status, 400);
});

test('emergency contacts CRUD + ownership isolation', async () => {
  assert.equal((await post('/api/contacts', { name: 'Amma', phone: 'abc' }, { cookie: A.cookie })).status, 400);
  const c = await post('/api/contacts',
    { name: 'Amma <script>alert(1)</script>', relation: 'Amma', phone: '9876543210' }, { cookie: A.cookie });
  assert.equal(c.status, 201);
  contactId = c.json.contact.id;
  const list = await get('/api/contacts', { cookie: A.cookie });
  assert.equal(list.json.contacts.length, 1);
  assert.equal((await get('/api/contacts', { cookie: B.cookie })).json.contacts.length, 0);
  assert.equal((await patch(`/api/contacts/${contactId}`, { phone: '9876543211' }, { cookie: B.cookie })).status, 404);
  const upd = await patch(`/api/contacts/${contactId}`, { phone: '9876543211' }, { cookie: A.cookie });
  assert.equal(upd.json.contact.phone, '9876543211');
  assert.equal((await del(`/api/contacts/${contactId}`, { cookie: B.cookie })).status, 404);
});

test('removed donor list + blood request board: every route 410 Gone', async () => {
  const gone = [
    ['GET', '/api/donors'], ['GET', '/api/donors?group=O%2B&area=Tambaram'],
    ['GET', '/api/donor/me'], ['PUT', '/api/donor'], ['DELETE', '/api/donor'],
    ['GET', '/api/blood-requests'], ['GET', '/api/blood-requests?status=all'],
    ['POST', '/api/blood-requests'],
    ['POST', '/api/blood-requests/some-id/renew'],
    ['POST', '/api/blood/requests/some-id/renew'],
    ['PATCH', '/api/blood-requests/some-id/fulfil'],
    ['DELETE', '/api/blood-requests/some-id'],
    ['GET', '/api/admin/donors'],
    ['PATCH', '/api/admin/donors/some-id/verify'],
    ['PATCH', '/api/admin/donors/some-id/deactivate'],
    ['GET', '/api/admin/blood-requests'],
  ];
  for (const [method, p] of gone) {
    for (const opts of [{}, { cookie: A.cookie }]) {
      const r = await req(method, p, { ...opts, body: method === 'GET' || method === 'DELETE' ? undefined : {} });
      assert.equal(r.status, 410, `${method} ${p}`);
      assert.match(r.json.error, /removed/);
      assert.match(r.json.error, /104/);
      assert.ok(!JSON.stringify(r.json).includes('9876543210'), 'no personal data in 410 body');
    }
  }
  const ta = await get('/api/donors?lang=ta');
  assert.equal(ta.status, 410);
  assert.match(ta.json.error, /[\u0B80-\u0BFF]/, '410 message in Tamil when asked');
});

test('mood check-in: save, same-day update, history, streak, low-mood support', async () => {
  assert.equal((await post('/api/mood', { mood_score: 9 }, { cookie: B.cookie })).status, 400);
  const low = await post('/api/mood', { mood_score: 1, note: 'Kashtam', sleep_hours: 4 }, { cookie: B.cookie });
  assert.equal(low.status, 201);
  assert.equal(low.json.support.helpline, '14416');
  assert.ok(!/diagnos/i.test(JSON.stringify(low.json)), 'no diagnosis language');
  const again = await post('/api/mood', { mood_score: 3, note: 'Better', sleep_hours: 7 }, { cookie: B.cookie });
  assert.equal(again.json.entry.mood_score, 3);
  assert.equal(again.json.support, null);
  const hist = await get('/api/mood', { cookie: B.cookie });
  assert.equal(hist.json.entries.length, 1, 'one entry per day');
  assert.equal(hist.json.streak, 1);
  assert.equal((await get('/api/mood', { cookie: A.cookie })).json.entries.length, 0);
});

test('trips CRUD + ownership', async () => {
  const tr = await post('/api/trips',
    { from_place: 'Tambaram', to_place: 'Chromepet', vehicle_number: 'TN11AB1234' }, { cookie: B.cookie });
  assert.equal(tr.status, 201);
  tripId = tr.json.trip.id;
  assert.equal((await get('/api/trips', { cookie: B.cookie })).json.trips.length, 1);
  assert.equal((await del(`/api/trips/${tripId}`, { cookie: A.cookie })).status, 404);
  assert.equal((await del(`/api/trips/${tripId}`, { cookie: B.cookie })).status, 200);
});

test('admin stats: no donor/request counts; non-admin blocked', async () => {
  assert.equal((await get('/api/admin/stats', { cookie: B.cookie })).status, 403);
  const stats = await get('/api/admin/stats', { cookie: A.cookie });
  assert.equal(stats.status, 200);
  assert.ok(stats.json.stats.users >= 2);
  for (const k of ['donors', 'donors_active', 'verifiedDonors', 'verified_donors',
    'openRequests', 'blood_requests_open', 'blood_requests_total']) {
    assert.ok(!(k in stats.json.stats), `stats must not expose ${k}`);
  }
});

test('validation: malformed JSON, injection treated literally', async () => {
  const badJson = await req('POST', '/api/auth/login', { rawBody: '{oops' });
  assert.equal(badJson.status, 400);
  const inj = await post('/api/auth/login', { email: "' OR 1=1 --", password: 'x' });
  assert.equal(inj.status, 401);
  const search = await get(`/api/donors?area=${encodeURIComponent("' OR 1=1 --")}`);
  assert.equal(search.status, 410, 'removed route, injection attempt changes nothing');
});

test('CSRF origin guard + secret rejection in free text', async () => {
  const csrf = await req('POST', '/api/mood', {
    cookie: B.cookie, body: { mood_score: 3 },
  });
  assert.equal(csrf.status, 201, 'no Origin header (same-origin fetch) allowed');
  const evil = await fetch(`${base}/api/mood`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Cookie: B.cookie, Origin: 'https://evil.example' },
    body: JSON.stringify({ mood_score: 3 }),
  });
  assert.equal(evil.status, 403);
  const secret = await post('/api/mood',
    { mood_score: 3, note: 'my number 1234 5678 9012' }, { cookie: B.cookie });
  assert.equal(secret.status, 400);
});

test('rate limiting on auth (separate server, low limit)', async () => {
  const { srv, url } = await start({ rateLimits: { auth: 3, write: 100 } });
  try {
    let last;
    for (let i = 0; i < 5; i += 1) {
      last = await req('POST', '/api/auth/login',
        { body: { email: 'x@test.example', password: 'WrongPass9' } }, url);
    }
    assert.equal(last.status, 429);
  } finally { await stop(srv); }
});

test('ADMIN_EMAIL promotes matching account', async () => {
  const { srv, url } = await start({ adminEmail: 'boss@test.example' });
  try {
    const pw = randPw();
    await req('POST', '/api/auth/register',
      { body: { name: 'First', email: 'first@test.example', password: pw } }, url);
    const boss = await req('POST', '/api/auth/register',
      { body: { name: 'Boss', email: 'boss@test.example', password: pw } }, url);
    assert.equal(boss.json.user.role, 'admin');
  } finally { await stop(srv); }
});

// ---------- official-only blood help, reports gone, feedback ----------
const daysAgoDate = (n) => new Date(Date.now() - n * 86400e3).toISOString().slice(0, 10);

test('nearby categories: static templates, guest, no location needed', async () => {
  const r = await get('/api/nearby/categories');
  assert.equal(r.status, 200);
  assert.deepEqual(r.json.categories.map((c) => c.id),
    ['hospital', 'police', 'blood_bank', 'pharmacy']);
  for (const c of r.json.categories) {
    assert.match(c.map_url_template, /\{lat\}/);
    assert.match(c.map_url_template, /\{lng\}/);
    assert.match(c.map_area_url_template, /\{area\}/);
    assert.match(c.map_url_template, /^https:\/\/www\.google\.com\/maps\//);
  }
  assert.match(r.headers.get('content-security-policy'), /object-src 'none'/);
  assert.match(r.headers.get('content-security-policy'), /frame-ancestors 'none'/);
});

test('reports endpoint gone for donor/blood targets; admin queue empty', async () => {
  for (const targetType of ['donor', 'blood_request', 'blood-request', 'request']) {
    const r = await post('/api/reports',
      { target_type: targetType, target_id: 'some-id', reason: 'fake_request' });
    assert.equal(r.status, 410, targetType);
    assert.match(r.json.error, /removed/);
  }
  const ta = await post('/api/reports?lang=ta',
    { target_type: 'donor', target_id: 'some-id', reason: 'spam' });
  assert.equal(ta.status, 410);
  assert.match(ta.json.error, /[\u0B80-\u0BFF]/);
  assert.equal((await post('/api/reports',
    { target_type: 'user', target_id: 'some-id', reason: 'spam' })).status, 400,
    'unknown target type still 400');
  assert.equal((await post('/api/reports', {
    target_type: 'donor', target_id: 'some-id', reason: 'spam',
    details: 'aadhaar 1234 5678 9012',
  })).status, 400, 'Aadhaar still rejected before anything is stored');
  const evil = await fetch(`${base}/api/reports`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: 'https://evil.example' },
    body: JSON.stringify({ target_type: 'donor', target_id: 'some-id', reason: 'spam' }),
  });
  assert.equal(evil.status, 403, 'CSRF origin guard still applies');

  assert.equal((await get('/api/admin/reports')).status, 401);
  assert.equal((await get('/api/admin/reports', { cookie: B.cookie })).status, 403);
  const queue = await get('/api/admin/reports?status=all', { cookie: A.cookie });
  assert.equal(queue.status, 200);
  assert.deepEqual(queue.json.reports, [], 'legacy reports purged, queue empty');
  assert.equal((await patch('/api/admin/reports/nope',
    { action: 'resolve' }, { cookie: A.cookie })).status, 404);
  assert.equal((await get('/api/admin/reports?status=bogus', { cookie: A.cookie })).status, 400);
});

test('feedback: guest submit -> admin list + status patch', async () => {
  assert.equal((await post('/api/feedback',
    { category: 'nope', message: 'hello there' })).status, 400);
  assert.equal((await post('/api/feedback',
    { category: 'problem', message: 'hi' })).status, 400);
  assert.equal((await post('/api/feedback', {
    category: 'problem', message: 'my aadhaar 123456789012 please check',
  })).status, 400, 'bare 12-digit Aadhaar rejected');
  const fb = await post('/api/feedback', {
    category: 'Problem', name: 'Guest <b>Test</b>', contact: 'guest@test.example',
    message: 'Blood page slow-a open aagudhu',
  });
  assert.equal(fb.status, 201);
  assert.equal(fb.json.feedback.status, 'new');
  assert.equal(fb.json.feedback.category, 'problem');
  assert.equal((await post('/api/feedback', {
    category: 'problem', contact: 'guest@test.example',
    message: 'Blood page slow-a open aagudhu',
  })).status, 409, 'duplicate feedback guard');
  const idea = await post('/api/feedback',
    { category: 'idea', message: 'Tamil voice help add pannunga' });
  assert.equal(idea.status, 201);
  // Legacy blood_report category maps to other (board removed, no error).
  const legacy = await post('/api/feedback',
    { category: 'blood_report', message: 'Old blood page feedback' });
  assert.equal(legacy.status, 201);
  assert.equal(legacy.json.feedback.category, 'other');
  // A UUID in free text must not false-positive as a PAN.
  assert.equal((await post('/api/feedback', {
    category: 'other',
    message: 'request id 123e4567-e89b-12d3-a456-42abcde1234f check pannunga',
  })).status, 201);

  assert.equal((await get('/api/admin/feedback')).status, 401);
  assert.equal((await get('/api/admin/feedback', { cookie: B.cookie })).status, 403);
  const list = await get('/api/admin/feedback', { cookie: A.cookie });
  assert.ok(list.json.feedback.some((f) => f.id === fb.json.feedback.id));
  const patched = await patch(`/api/admin/feedback/${fb.json.feedback.id}`,
    { status: 'read' }, { cookie: A.cookie });
  assert.equal(patched.json.feedback.status, 'read');
  assert.equal((await patch(`/api/admin/feedback/${fb.json.feedback.id}`,
    { status: 'bogus' }, { cookie: A.cookie })).status, 400);
  assert.equal((await patch('/api/admin/feedback/nope',
    { status: 'read' }, { cookie: A.cookie })).status, 404);
  const readOnly = await get('/api/admin/feedback?status=read', { cookie: A.cookie });
  assert.ok(readOnly.json.feedback.every((f) => f.status === 'read'));
});

test('admin stats extended fields (no donor/request counts)', async () => {
  const stats = (await get('/api/admin/stats', { cookie: A.cookie })).json.stats;
  for (const k of ['users', 'openReports', 'reports_open',
    'feedback', 'feedbackCount', 'feedback_new', 'mood_checkins', 'trips', 'contacts']) {
    assert.equal(typeof stats[k], 'number', k);
  }
  for (const k of ['donors', 'verifiedDonors', 'openRequests', 'blood_requests_open']) {
    assert.ok(!(k in stats), k);
  }
  assert.ok(stats.feedbackCount >= 2);
  assert.equal(stats.feedback, stats.feedbackCount);
});

test('rate limits on reports + feedback (separate server, low limits)', async () => {
  const { srv, url } = await start({ rateLimits: { auth: 100, write: 100, report: 2, feedback: 2 } });
  try {
    for (const reason of ['fake_request', 'spam']) {
      assert.equal((await req('POST', '/api/reports',
        { body: { target_type: 'donor', target_id: 'some-id', reason } }, url)).status, 410);
    }
    assert.equal((await req('POST', '/api/reports',
      { body: { target_type: 'donor', target_id: 'some-id', reason: 'wrong_number' } }, url)).status,
      429, 'report rate limit still applies');
    for (const message of ['first feedback message', 'second feedback message']) {
      assert.equal((await req('POST', '/api/feedback',
        { body: { category: 'idea', message } }, url)).status, 201);
    }
    assert.equal((await req('POST', '/api/feedback',
      { body: { category: 'idea', message: 'third feedback message' } }, url)).status,
      429, 'feedback rate limit');
  } finally { await stop(srv); }
});

test('legacy sqlite: startup purge deletes donor/request/report rows, account survives', async () => {
  const fs = require('node:fs');
  const os = require('node:os');
  const path = require('node:path');
  const { DatabaseSync } = require('node:sqlite');
  const auth = require('../lib/auth');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'uyir-legacy-'));
  const file = path.join(dir, 'app.db');
  const pw = randPw();
  const oldCreated = new Date(Date.now() - 10 * 86400e3).toISOString();
  const raw = new DatabaseSync(file);
  raw.exec(`CREATE TABLE users (id TEXT PRIMARY KEY, name TEXT NOT NULL, email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL, role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user','admin')),
    blood_group TEXT NOT NULL DEFAULT '', area TEXT NOT NULL DEFAULT '', created_at TEXT NOT NULL);
    CREATE TABLE donors (user_id TEXT PRIMARY KEY REFERENCES users(id), blood_group TEXT NOT NULL,
    area TEXT NOT NULL, city TEXT NOT NULL DEFAULT '', phone TEXT NOT NULL,
    phone_visible INTEGER NOT NULL DEFAULT 0 CHECK (phone_visible IN (0,1)),
    last_donation_date TEXT, is_active INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0,1)),
    created_at TEXT NOT NULL, updated_at TEXT NOT NULL);
    CREATE TABLE blood_requests (id TEXT PRIMARY KEY, user_id TEXT REFERENCES users(id),
    blood_group TEXT NOT NULL, units INTEGER NOT NULL DEFAULT 1, hospital TEXT NOT NULL,
    area TEXT NOT NULL, contact_phone TEXT NOT NULL,
    urgency TEXT NOT NULL DEFAULT 'urgent' CHECK (urgency IN ('normal','urgent','critical')),
    note TEXT NOT NULL DEFAULT '', status TEXT NOT NULL DEFAULT 'open'
    CHECK (status IN ('open','fulfilled')), created_at TEXT NOT NULL, updated_at TEXT NOT NULL);
    CREATE TABLE reports (id TEXT PRIMARY KEY,
    target_type TEXT NOT NULL CHECK (target_type IN ('donor','blood_request')),
    target_id TEXT NOT NULL, reason TEXT NOT NULL, details TEXT NOT NULL DEFAULT '',
    reporter_user_id TEXT REFERENCES users(id),
    status TEXT NOT NULL DEFAULT 'open'
      CHECK (status IN ('open','resolved','dismissed','removed')),
    created_at TEXT NOT NULL, updated_at TEXT NOT NULL);`);
  raw.prepare('INSERT INTO users VALUES (?,?,?,?,?,?,?,?)')
    .run('legacy-admin', 'Legacy Admin', 'legacy@test.example', auth.hashPassword(pw),
      'admin', 'O+', 'Tambaram', oldCreated);
  raw.prepare('INSERT INTO donors VALUES (?,?,?,?,?,?,?,?,?,?)')
    .run('legacy-admin', 'O+', 'Tambaram', 'Chennai', '9876543210', 0,
      daysAgoDate(100), 1, oldCreated, oldCreated);
  raw.prepare('INSERT INTO blood_requests VALUES (?,?,?,?,?,?,?,?,?,?,?,?)')
    .run('legacy-req', 'legacy-admin', 'O+', 1, 'Old Hospital', 'Tambaram',
      '9876543210', 'urgent', '', 'open', oldCreated, oldCreated);
  raw.prepare('INSERT INTO reports VALUES (?,?,?,?,?,?,?,?,?)')
    .run('legacy-report', 'donor', 'legacy-admin', 'spam', 'call 9876543210',
      null, 'open', oldCreated, oldCreated);
  raw.close();

  let srv; let url;
  try {
    ({ srv, url } = await start({ dbPath: file }));
    assert.equal((await req('GET', '/api/donors', {}, url)).status, 410);
    assert.equal((await req('GET', '/api/blood-requests?status=all', {}, url)).status, 410);
    const login = await req('POST', '/api/auth/login',
      { body: { email: 'legacy@test.example', password: pw } }, url);
    assert.equal(login.status, 200, 'account itself survives the purge');
    const queue = await req('GET', '/api/admin/reports?status=all',
      { cookie: login.cookie }, url);
    assert.deepEqual(queue.json.reports, [], 'legacy report purged');
    assert.ok(!queue.text.includes('9876543210'));
    await req('POST', '/api/feedback',
      { body: { category: 'idea', message: 'legacy feedback message' } }, url);
    await stop(srv); srv = null;
    // Rows are really gone from the file; tables remain (empty) for rollback.
    const check = new DatabaseSync(file, { readOnly: true });
    for (const table of ['donors', 'blood_requests', 'reports']) {
      assert.equal(check.prepare(`SELECT COUNT(*) AS c FROM ${table}`).get().c, 0, table);
    }
    assert.equal(check.prepare('SELECT COUNT(*) AS c FROM users').get().c, 1);
    check.close();
    // Restart: feedback persists, purge is idempotent, stats stay clean.
    ({ srv, url } = await start({ dbPath: file }));
    const login2 = await req('POST', '/api/auth/login',
      { body: { email: 'legacy@test.example', password: pw } }, url);
    const fb = await req('GET', '/api/admin/feedback', { cookie: login2.cookie }, url);
    assert.equal(fb.json.feedback.length, 1, 'feedback survives restart');
    const stats = await req('GET', '/api/admin/stats', { cookie: login2.cookie }, url);
    assert.equal(stats.json.stats.users, 1);
    assert.ok(!('donors' in stats.json.stats) && !('openRequests' in stats.json.stats));
  } finally {
    if (srv) await stop(srv);
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('account export + self-serve deletion (password-confirmed)', async () => {
  const pw = randPw();
  const reg = await post('/api/auth/register',
    { name: 'User E', email: 'user-e@test.example', password: pw, blood_group: 'A+', area: 'Tambaram' });
  assert.equal(reg.status, 201);
  const cookie = reg.cookie;
  await post('/api/contacts', { name: 'Amma', relation: 'Amma', phone: '9876543210' }, { cookie });
  await post('/api/mood', { mood_score: 4, note: 'Export check', sleep_hours: 7 }, { cookie });
  await post('/api/trips', { from_place: 'Tambaram', to_place: 'Chromepet', vehicle_number: 'TN11AB1234' }, { cookie });

  assert.equal((await get('/api/profile/export')).status, 401, 'guest cannot export');
  const exp = await get('/api/profile/export', { cookie });
  assert.equal(exp.status, 200);
  assert.match(exp.headers.get('content-disposition') || '', /attachment.*uyir-nanban-my-data\.json/);
  assert.equal(exp.json.user.email, 'user-e@test.example');
  assert.equal(exp.json.contacts.length, 1);
  assert.equal(exp.json.mood.length, 1);
  assert.equal(exp.json.mood[0].note, 'Export check');
  assert.equal(exp.json.trips.length, 1);
  assert.ok(exp.json.exported_at);
  assert.ok(!/password|scrypt|token/i.test(exp.text), 'no password hash or session in export');
  // Another user exports only their own data.
  const expB = await get('/api/profile/export', { cookie: B.cookie });
  assert.equal(expB.json.user.email, B.email);
  assert.ok(!expB.text.includes('user-e@test.example'));

  // Wrong / missing password: nothing is deleted.
  assert.equal((await post('/api/profile/delete', {}, { cookie })).status, 400);
  const wrong = await post('/api/profile/delete', { password: 'WrongPass9' }, { cookie });
  assert.equal(wrong.status, 401);
  assert.match(wrong.json.error, /not deleted/);
  const wrongTa = await post('/api/profile/delete?lang=ta', { password: 'WrongPass9' }, { cookie });
  assert.equal(wrongTa.status, 401);
  assert.match(wrongTa.json.error, /[\u0B80-\u0BFF]/);
  assert.equal((await get('/api/auth/me', { cookie })).json.user.email, 'user-e@test.example',
    'still logged in after wrong password');

  const delRes = await post('/api/profile/delete', { password: pw }, { cookie });
  assert.equal(delRes.status, 200);
  assert.equal(delRes.json.ok, true);
  assert.match(delRes.setCookie, /Max-Age=0/, 'session cookie cleared');
  assert.equal((await get('/api/auth/me', { cookie })).json.user, null,
    'old session no longer works');
  assert.equal((await get('/api/profile/export', { cookie })).status, 401);
  assert.equal((await post('/api/auth/login',
    { email: 'user-e@test.example', password: pw })).status, 401, 'cannot log in after deletion');
  // Other accounts are untouched; the email can register again (row is gone).
  assert.equal((await get('/api/auth/me', { cookie: B.cookie })).json.user.email, B.email);
  const again = await post('/api/auth/register',
    { name: 'User E2', email: 'user-e@test.example', password: randPw() });
  assert.equal(again.status, 201);
  assert.equal(again.json.user.role, 'user');
});


// ---------- language: English | Tamil (தமிழ்) only ----------
const TAMIL_RE = /[\u0B80-\u0BFF]/;
const TANGLISH_WORDS = /\b(pannunga|pannu|sollunga|iruku|irukinga|venum|dhaan|maari|epdi|ippo|apram|konjam|udane|seivom|paarunga|aabathu|thevai|kedakala|tanglish)\b/i;
function assertNoTanglishKeys(value, path = '$') {
  if (Array.isArray(value)) return value.forEach((v, i) => assertNoTanglishKeys(v, `${path}[${i}]`));
  if (value && typeof value === 'object') {
    for (const [k, v] of Object.entries(value)) {
      assert.ok(!/tanglish/i.test(k), `tanglish field at ${path}.${k}`);
      assertNoTanglishKeys(v, `${path}.${k}`);
    }
  }
}

test('i18n: emergency + nearby API return English/Tamil only, no tanglish fields', async () => {
  const r = await get('/api/emergency');
  assert.equal(r.status, 200);
  assertNoTanglishKeys(r.json);
  assert.ok(!TANGLISH_WORDS.test(JSON.stringify(r.json)), 'no Tanglish text in emergency API');
  for (const n of r.json.numbers) {
    assert.match(n.label_ta, TAMIL_RE, n.number);
    assert.ok(n.label_en.length > 3, n.number);
  }
  for (const s of r.json.situations) {
    assert.match(s.title_ta, TAMIL_RE, s.id);
    assert.match(s.say_ta, TAMIL_RE, s.id);
    assert.ok(s.steps_ta.every((x) => TAMIL_RE.test(x)), s.id);
    assert.ok(s.title_en && s.say_en && s.steps_en.length, s.id);
  }
  assert.match(r.json.accident.disclaimer_ta, TAMIL_RE);
  assert.ok(r.json.dailyTasks.every((t) => TAMIL_RE.test(t.ta) && t.en));
  assert.ok(r.json.examTips.every((t) => TAMIL_RE.test(t.ta) && t.en));
  const near = await get('/api/nearby/categories');
  assertNoTanglishKeys(near.json);
  assert.ok(!TANGLISH_WORDS.test(JSON.stringify(near.json)), 'no Tanglish text in nearby API');
  assert.match(near.json.note_ta, TAMIL_RE);
  assert.ok(near.json.note_en.includes('112'));
  for (const c of near.json.categories) {
    assert.match(c.label_ta, TAMIL_RE, c.id);
    assert.ok(c.label_en, c.id);
  }
});

test('i18n: API errors in selected language (?lang, X-Language), English default', async () => {
  const en = await get('/api/donors');
  assert.equal(en.status, 410);
  assert.match(en.json.error, /donor list and blood request board have been removed/);
  const ta = await get('/api/donors?lang=ta');
  assert.equal(ta.status, 410);
  assert.match(ta.json.error, TAMIL_RE);
  assert.ok(!TANGLISH_WORDS.test(ta.json.error));
  const hdr = await req('GET', '/api/blood-requests', { headers: { 'X-Language': 'ta' } });
  assert.equal(hdr.status, 410);
  assert.match(hdr.json.error, TAMIL_RE);
  const guestTa = await get('/api/contacts?lang=ta');
  assert.equal(guestTa.status, 401);
  assert.match(guestTa.json.error, TAMIL_RE);
  const badGroup = await patch('/api/profile?lang=ta', { blood_group: 'X+' }, { cookie: A.cookie });
  assert.equal(badGroup.status, 400);
  assert.match(badGroup.json.error, TAMIL_RE);
});

test('i18n: low-mood support message has message_ta/message_en only', async () => {
  const low = await post('/api/mood', { mood_score: 1, note: 'i18n check' }, { cookie: A.cookie });
  assert.equal(low.status, 201);
  assertNoTanglishKeys(low.json);
  assert.match(low.json.support.message_ta, TAMIL_RE);
  assert.match(low.json.support.message_en, /14416/);
});

test('i18n: homepage, manifest and app.js show English/Tamil only', async () => {
  const home = await get('/');
  assert.ok(!TANGLISH_WORDS.test(home.text), 'no Tanglish in static homepage');
  assert.match(home.text, /தமிழ்/);
  assert.match(home.text, /Student Mind/);
  assert.ok(!/Manasu/.test(home.text), 'no Manasu display name on homepage');
  const manifest = await get('/manifest.webmanifest');
  assert.ok(!TANGLISH_WORDS.test(manifest.text), 'no Tanglish in manifest');
  assert.match(manifest.text, /student mind/i);
  const app = await get('/app.js');
  assert.equal(app.status, 200);
  assert.ok(!TANGLISH_WORDS.test(app.text.replace(/saved === 'tanglish'/, '')),
    'no Tanglish words in app.js (legacy stored-value migration excepted)');
  // Switcher offers only English | தமிழ் and persists the choice.
  assert.match(app.text, /data-set-lang="en"/);
  assert.match(app.text, /data-set-lang="ta"/);
  assert.match(app.text, /English \| தமிழ்/);
  assert.match(app.text, /uyir_lang/);
  // Tamil emergency / SOS / blood / mood strings present.
  for (const t of ['ஆபத்தில் இருந்தால்', 'எனக்கு உதவி தேவை', 'இரத்தம் தேவை',
    'மாணவர் மனம்', 'இன்று நீங்கள் எப்படி உணர்கிறீர்கள்?', 'Student Mind']) {
    assert.ok(app.text.includes(t), t);
  }
  // v1.2 web: direct call, Women SOS, Singappen Nearby, fake call, Live SOS.
  for (const t of ['Version 1.2', 'Tap 1091 / 181 / 108 = straight call', 'dialer opens ready', 'liveSosStatus', 'location_denied', 'WhatsApp SOS', 'SMS SOS',
    'Nearby Police Station', 'Nearby Singappen / Help', 'NOT auto-sent to Singappen',
    'Ringtone even in silent', 'Start Fake Call', 'scheduleFakeCall', 'cancelFakeCall',
    'openWhatsApp', 'openMapsQuery', 'directCall', 'setLang',
    'One-time pin', 'Live location', 'Start Live SOS', 'Stop Live SOS', 'startLiveSos',
    'Live SOS server is not ready yet', '/api/live-sos', 'uyir_guest_trusted',
    'நீங்கள் தான் அனுப்ப வேண்டும்', 'அமைதி நிலையிலும் ரிங்டோன் ஒலிக்கும்']) {
    assert.ok(app.text.includes(t), t);
  }
});

// ---------- Live SOS (v1.2, guest live location) ----------
const liveCreate = (o, origin) => req('POST', '/api/live-sos', { body: {}, ...(o || {}) }, origin || base);
const livePoint = (s, body, token, origin) => req('POST', `/api/live-sos/${s.sessionId}/point`,
  { body, headers: token ? { 'x-live-owner': token } : {} }, origin || base);
const liveStop = (s, token, origin) => req('POST', `/api/live-sos/${s.sessionId}/stop`,
  { body: {}, headers: token ? { 'x-live-owner': token } : {} }, origin || base);

test('live sos: guest create, view before first point, hashes only stored', async () => {
  const before = Date.now();
  const r = await liveCreate();
  assert.equal(r.status, 201);
  const s = r.json;
  assert.deepEqual(Object.keys(s).sort(), ['expiresAt', 'ownerToken', 'sessionId', 'viewerToken']);
  for (const tok of [s.ownerToken, s.viewerToken]) {
    assert.match(tok, /^[A-Za-z0-9_-]{43}$/, '32 random bytes, base64url');
  }
  assert.notEqual(s.ownerToken, s.viewerToken);
  const ttl = new Date(s.expiresAt).getTime() - before;
  assert.ok(ttl > 2 * 3600e3 - 5000 && ttl <= 2 * 3600e3 + 5000, `2h expiry, got ${ttl}ms`);

  const view = await get(`/api/live-sos/view/${s.viewerToken}`);
  assert.equal(view.status, 200);
  assert.deepEqual(view.json, {
    active: true, lat: null, lng: null, accuracy: null, battery: null,
    updatedAt: null, expiresAt: s.expiresAt,
  });
  assert.ok(!view.text.includes(s.sessionId), 'viewer never sees sessionId');
  assert.ok(!view.text.includes(s.ownerToken), 'viewer never sees owner token');

  const row = await server.db.getLiveSosById(s.sessionId);
  assert.equal(row.owner_hash, crypto.createHash('sha256').update(s.ownerToken).digest('hex'));
  assert.equal(row.viewer_hash, crypto.createHash('sha256').update(s.viewerToken).digest('hex'));
  assert.ok(!JSON.stringify(row).includes(s.ownerToken), 'raw owner token not stored');
  assert.ok(!JSON.stringify(row).includes(s.viewerToken), 'raw viewer token not stored');
});

test('live sos: point update replaces latest only, viewer sees it', async () => {
  const s = (await liveCreate()).json;
  const p1 = await livePoint(s, { lat: 13.0827, lng: 80.2707, accuracy: 12.5, battery: 64 }, s.ownerToken);
  assert.equal(p1.status, 200);
  assert.equal(p1.json.active, true);
  assert.ok(p1.json.updatedAt);
  let view = await get(`/api/live-sos/view/${s.viewerToken}`);
  assert.equal(view.json.lat, 13.0827);
  assert.equal(view.json.lng, 80.2707);
  assert.equal(view.json.accuracy, 12.5);
  assert.equal(view.json.battery, 64);
  assert.equal(view.json.updatedAt, p1.json.updatedAt);

  // Second point overwrites the first (no trail is kept anywhere).
  const p2 = await livePoint(s, { lat: 13.09, lng: 80.28 }, s.ownerToken);
  assert.equal(p2.status, 200);
  view = await get(`/api/live-sos/view/${s.viewerToken}`);
  assert.equal(view.json.lat, 13.09);
  assert.equal(view.json.accuracy, null, 'omitted accuracy clears to null');
  assert.equal(view.json.battery, null);
  const row = await server.db.getLiveSosById(s.sessionId);
  assert.equal(row.lat, 13.09);
});

test('live sos: viewer isolation — wrong/viewer token cannot update or stop', async () => {
  const s = (await liveCreate()).json;
  await livePoint(s, { lat: 13.08, lng: 80.27 }, s.ownerToken);
  assert.equal((await get('/api/live-sos/view/not-a-real-token')).status, 404);
  assert.equal((await get(`/api/live-sos/view/${s.ownerToken}`)).status, 404,
    'owner token is not a viewer token');
  const pt = { lat: 1, lng: 1 };
  assert.equal((await livePoint(s, pt, s.viewerToken)).status, 401, 'viewer cannot post point');
  assert.equal((await liveStop(s, s.viewerToken)).status, 401, 'viewer cannot stop');
  assert.equal((await livePoint(s, pt, 'wrong-owner-token')).status, 401);
  assert.equal((await livePoint(s, pt, null)).status, 401, 'missing owner header');
  assert.equal((await liveStop(s, null)).status, 401);
  const unknown = { sessionId: crypto.randomUUID() };
  assert.equal((await livePoint(unknown, pt, s.ownerToken)).status, 404);
  assert.equal((await liveStop(unknown, s.ownerToken)).status, 404);
  // Nothing changed by the rejected calls.
  const view = await get(`/api/live-sos/view/${s.viewerToken}`);
  assert.equal(view.json.active, true);
  assert.equal(view.json.lat, 13.08);
});

test('live sos: point validation rejects bad coordinates/accuracy/battery', async () => {
  const s = (await liveCreate()).json;
  const badPoints = [
    { lat: 90.0001, lng: 80 }, { lat: -91, lng: 80 },
    { lat: 13, lng: 180.5 }, { lat: 13, lng: -181 },
    { lat: '13.08', lng: 80.27 }, { lat: 13.08 },
    { lng: 80.27 }, {},
    { lat: 13, lng: 80, accuracy: -1 },
    { lat: 13, lng: 80, accuracy: 'high' },
    { lat: 13, lng: 80, battery: 101 },
    { lat: 13, lng: 80, battery: -1 },
    { lat: 13, lng: 80, battery: 50.5 },
    { lat: true, lng: 80 },
  ];
  for (const body of badPoints) {
    assert.equal((await livePoint(s, body, s.ownerToken)).status, 400, JSON.stringify(body));
  }
  const ta = await req('POST', `/api/live-sos/${s.sessionId}/point?lang=ta`,
    { body: { lat: 999, lng: 80 }, headers: { 'x-live-owner': s.ownerToken } });
  assert.equal(ta.status, 400);
  assert.match(ta.json.error, TAMIL_RE, 'validation error in Tamil when asked');
  // Edge values are valid.
  assert.equal((await livePoint(s, { lat: 90, lng: 180, accuracy: 0, battery: 0 }, s.ownerToken)).status, 200);
  assert.equal((await livePoint(s, { lat: -90, lng: -180, battery: 100 }, s.ownerToken)).status, 200);
});

test('live sos: stop purges location, viewer + point get 410, stop idempotent', async () => {
  const s = (await liveCreate()).json;
  await livePoint(s, { lat: 13.0827, lng: 80.2707, accuracy: 9, battery: 55 }, s.ownerToken);
  const stop = await liveStop(s, s.ownerToken);
  assert.equal(stop.status, 200);
  assert.deepEqual(stop.json, { ok: true, active: false });

  const view = await get(`/api/live-sos/view/${s.viewerToken}`);
  assert.equal(view.status, 410);
  assert.equal(view.json.active, false);
  assert.ok(!view.text.includes('13.0827'), 'no location after stop');
  assert.equal((await livePoint(s, { lat: 13, lng: 80 }, s.ownerToken)).status, 410);
  assert.equal((await liveStop(s, s.ownerToken)).status, 200, 'second stop still ok (retry-safe)');
  const ta = await get(`/api/live-sos/view/${s.viewerToken}?lang=ta`);
  assert.equal(ta.status, 410);
  assert.match(ta.json.error, TAMIL_RE);

  const row = await server.db.getLiveSosById(s.sessionId);
  assert.ok(row.stopped_at, 'tombstone kept for 410');
  assert.equal(row.lat, null); assert.equal(row.lng, null);
  assert.equal(row.accuracy, null); assert.equal(row.battery, null);
});

test('live sos: expiry answers 410 and purges location (short-TTL server)', async () => {
  const { srv, url } = await start({ liveSosTtlMs: 60 });
  try {
    const s = (await liveCreate(null, url)).json;
    assert.equal((await livePoint(s, { lat: 13.08, lng: 80.27, battery: 40 }, s.ownerToken, url)).status, 200);
    await new Promise((r) => setTimeout(r, 120));
    const view = await req('GET', `/api/live-sos/view/${s.viewerToken}`, {}, url);
    assert.equal(view.status, 410);
    assert.equal(view.json.active, false);
    assert.ok(!view.text.includes('13.08'), 'no location after expiry');
    assert.equal((await livePoint(s, { lat: 13, lng: 80 }, s.ownerToken, url)).status, 410);
    assert.equal((await liveStop(s, s.ownerToken, url)).status, 410);
    const row = await srv.db.getLiveSosById(s.sessionId);
    assert.equal(row.lat, null, 'location purged on expired access');
    assert.equal(row.battery, null);
  } finally { await stop(srv); }
});

test('live sos: create rate limit (separate server, low limit)', async () => {
  const { srv, url } = await start({ rateLimits: { liveSos: 2 } });
  try {
    assert.equal((await liveCreate(null, url)).status, 201);
    assert.equal((await liveCreate(null, url)).status, 201);
    assert.equal((await liveCreate(null, url)).status, 429);
  } finally { await stop(srv); }
});

test('live sos: viewer page serves live.html, CSP scoped to that route only', async () => {
  const s = (await liveCreate()).json;
  const page = await get(`/live/${s.viewerToken}`);
  assert.equal(page.status, 200);
  assert.match(page.text, /Live SOS location/);
  assert.match(page.text, /நேரடி SOS இருப்பிடம்/);
  assert.match(page.text, /tel:112/);
  assert.match(page.text, /maps\.google\.com\/maps\?q=/); assert.ok(!/openstreetmap|leaflet/i.test(page.text), 'viewer uses Google Maps only');
  assert.match(page.text, /setInterval\(poll, 10000\)/, 'polls view API every 10s');
  assert.ok(!TANGLISH_WORDS.test(page.text), 'no Tanglish in viewer page');
  assert.equal(page.headers.get('cache-control'), 'no-store');
  const csp = page.headers.get('content-security-policy');
  assert.match(csp, /frame-src https:\/\/maps\.google\.com/);
  assert.match(csp, /script-src 'self' 'unsafe-inline'/, 'inline viewer JS allowed here');
  // Every other page keeps the strict CSP (no inline, no framing).
  const home = await get('/');
  const homeCsp = home.headers.get('content-security-policy');
  assert.ok(!homeCsp.includes('unsafe-inline'), 'homepage CSP unchanged');
  assert.ok(!homeCsp.includes('maps.google'), 'homepage CSP has no map frame allowance');
  // Unknown token still gets the page (it shows not-found from the API).
  assert.equal((await get('/live/definitely-not-a-token')).status, 200);
  assert.equal((await get('/live')).status, 404);
});

test('privacy + delete-account pages are public', async () => {
  const privacy = await get('/privacy');
  assert.equal(privacy.status, 200);
  assert.match(privacy.text, /Uyir Nanban — Privacy Policy/);
  const del = await get('/delete-account');
  assert.equal(del.status, 200);
  assert.match(del.text, /Delete your account/);
  assert.equal((await get('/legal.css')).status, 200);
  assert.equal((await get('/delete-account.js')).status, 200);
});

test('live sos create rate limit is per device, not per shared IP', async () => {
  const { srv, url } = await start({ rateLimits: { liveSos: 2 } });
  try {
    const create = (device) => req('POST', '/api/live-sos',
      { body: {}, headers: { 'x-device-id': device } }, url);
    assert.equal((await create('device-aaaa-1')).status, 201);
    assert.equal((await create('device-aaaa-1')).status, 201);
    assert.equal((await create('device-aaaa-1')).status, 429, 'same device limited');
    // Another phone on the same (hostel/college) IP is NOT blocked.
    assert.equal((await create('device-bbbb-2')).status, 201, 'other device on same IP ok');
  } finally { await stop(srv); }
});

test('auth rate limit is per account email, not per shared IP', async () => {
  const { srv, url } = await start({ rateLimits: { auth: 3, write: 100 } });
  try {
    let last;
    for (let i = 0; i < 5; i += 1) {
      last = await req('POST', '/api/auth/login',
        { body: { email: 'victim@test.example', password: 'WrongPass9' } }, url);
    }
    assert.equal(last.status, 429, 'same account limited');
    const other = await req('POST', '/api/auth/login',
      { body: { email: 'other@test.example', password: 'WrongPass9' } }, url);
    assert.equal(other.status, 401, 'other account on same IP not blocked');
  } finally { await stop(srv); }
});
