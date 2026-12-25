'use strict';
// Postgres path via pg-mem (Neon dialect proof without a real cloud account).
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const { newDb } = require('pg-mem');
const { createServer } = require('../server');

const randPw = () => `Pw${crypto.randomBytes(9).toString('hex')}7`;
let pool; let server; let base;
const A = { email: 'pg-a@test.example', password: randPw(), cookie: null, id: null };
const B = { email: 'pg-b@test.example', password: randPw(), cookie: null, id: null };

async function startOnPool() {
  const srv = await createServer({ dbPool: pool });
  await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  return { srv, url: `http://127.0.0.1:${srv.address().port}` };
}
async function stop(srv) {
  if (srv.closeAllConnections) srv.closeAllConnections();
  await new Promise((r) => srv.close(r));
}
async function req(method, p, { cookie, body } = {}, origin = base) {
  const res = await fetch(origin + p, {
    method,
    headers: {
      ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      ...(cookie ? { Cookie: cookie } : {}),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await res.text();
  let json = null;
  try { json = JSON.parse(text); } catch { /* html */ }
  const setCookie = res.headers.get('set-cookie');
  return { status: res.status, json, text, headers: res.headers, setCookie,
    cookie: setCookie ? setCookie.split(';')[0] : null };
}

before(async () => {
  const mem = newDb();
  const pg = mem.adapters.createPg();
  pool = new pg.Pool();
  ({ srv: server, url: base } = await startOnPool());
});
after(async () => { await stop(server); await pool.end(); });

test('postgres health reports dbMode postgres', async () => {
  const h = await req('GET', '/api/health');
  assert.equal(h.json.dbMode, 'postgres');
});

test('postgres full flow: register, contact, mood, removed routes 410', async () => {
  const ra = await req('POST', '/api/auth/register',
    { body: { name: 'PG A', email: A.email, password: A.password, blood_group: 'O-' } });
  assert.equal(ra.status, 201);
  assert.equal(ra.json.user.role, 'admin');
  A.cookie = ra.cookie; A.id = ra.json.user.id;
  const rb = await req('POST', '/api/auth/register',
    { body: { name: 'PG B', email: B.email, password: B.password } });
  B.cookie = rb.cookie; B.id = rb.json.user.id;

  const contact = await req('POST', '/api/contacts',
    { cookie: A.cookie, body: { name: 'Anna', relation: 'Anna', phone: '9876543210' } });
  assert.equal(contact.status, 201);

  for (const [method, p] of [['GET', '/api/donors'], ['PUT', '/api/donor'],
    ['GET', '/api/blood-requests'], ['POST', '/api/blood-requests'],
    ['GET', '/api/admin/donors'], ['GET', '/api/admin/blood-requests']]) {
    const r = await req(method, p,
      { cookie: A.cookie, body: method === 'GET' ? undefined : {} });
    assert.equal(r.status, 410, `${method} ${p} on postgres`);
  }
  assert.equal((await req('POST', '/api/reports', { body: {
    target_type: 'blood_request', target_id: 'some-id', reason: 'fake_request',
  } })).status, 410);

  const mood = await req('POST', '/api/mood',
    { cookie: B.cookie, body: { mood_score: 2, note: 'PG test', sleep_hours: 5.5 } });
  assert.equal(mood.status, 201);
  assert.equal(mood.json.support.helpline, '14416');
  const hist = await req('GET', '/api/mood', { cookie: B.cookie });
  assert.equal(hist.json.entries[0].sleep_hours, 5.5);
});

test('postgres account export + self-serve deletion', async () => {
  await req('POST', '/api/trips', { cookie: B.cookie,
    body: { from_place: 'Tambaram', to_place: 'Chromepet', vehicle_number: 'TN11AB1234' } });
  const exp = await req('GET', '/api/profile/export', { cookie: B.cookie });
  assert.equal(exp.status, 200);
  assert.equal(exp.json.user.email, B.email);
  assert.equal(exp.json.mood.length, 1);
  assert.equal(exp.json.trips.length, 1);
  assert.ok(!/password|scrypt|token/i.test(exp.text), 'no hash/session in pg export');
  assert.equal((await req('GET', '/api/profile/export')).status, 401);

  assert.equal((await req('POST', '/api/profile/delete',
    { cookie: B.cookie, body: { password: 'WrongPass9' } })).status, 401);
  assert.equal((await req('GET', '/api/auth/me', { cookie: B.cookie })).json.user.email, B.email,
    'wrong password deletes nothing on postgres');
  const delRes = await req('POST', '/api/profile/delete',
    { cookie: B.cookie, body: { password: B.password } });
  assert.equal(delRes.status, 200);
  assert.match(delRes.setCookie, /Max-Age=0/);
  assert.equal((await req('GET', '/api/auth/me', { cookie: B.cookie })).json.user, null);
  assert.equal((await req('POST', '/api/auth/login',
    { body: { email: B.email, password: B.password } })).status, 401);
});

test('postgres restart keeps data (idempotent migration)', async () => {
  await stop(server);
  ({ srv: server, url: base } = await startOnPool());
  const login = await req('POST', '/api/auth/login', { body: { email: A.email, password: A.password } });
  assert.equal(login.status, 200);
  const contacts = await req('GET', '/api/contacts', { cookie: login.cookie });
  assert.equal(contacts.json.contacts.length, 1);
  const stats = await req('GET', '/api/admin/stats', { cookie: login.cookie });
  assert.equal(stats.json.stats.users, 1, 'deleted account stays deleted after restart');
});

// ---------- official-only blood help on Postgres ----------
test('postgres: 1091/104 numbers, reports gone, feedback, stats, nearby', async () => {
  const loginA = await req('POST', '/api/auth/login', { body: { email: A.email, password: A.password } });
  assert.equal(loginA.status, 200);
  A.cookie = loginA.cookie;

  const emergency = await req('GET', '/api/emergency');
  assert.deepEqual(emergency.json.numbers.slice(0, 5).map((n) => n.number),
    ['112', '1091', '181', '108', '104']);
  assert.match(emergency.json.numbers[1].label_en, /Singappen Force/);
  assert.match(emergency.json.numbers[4].label_en, /TN Health Helpline/);

  assert.equal((await req('POST', '/api/reports', { body: {
    target_type: 'donor', target_id: A.id, reason: 'spam',
  } })).status, 410);
  assert.equal((await req('POST', '/api/reports', { body: {
    target_type: 'blood_request', target_id: 'some-id', reason: 'fake_request',
    details: 'aadhaar 1234 5678 9012',
  } })).status, 400, 'Aadhaar rejected on pg path too');
  const queue = await req('GET', '/api/admin/reports?status=all', { cookie: A.cookie });
  assert.deepEqual(queue.json.reports, []);

  const fb = await req('POST', '/api/feedback',
    { body: { category: 'blood_report', message: 'pg feedback message' } });
  assert.equal(fb.status, 201);
  assert.equal(fb.json.feedback.category, 'other', 'legacy blood_report maps to other on pg');
  const fbList = await req('GET', '/api/admin/feedback', { cookie: A.cookie });
  assert.equal(fbList.json.feedback.length, 1);
  const fbPatch = await req('PATCH', `/api/admin/feedback/${fb.json.feedback.id}`,
    { cookie: A.cookie, body: { status: 'resolved' } });
  assert.equal(fbPatch.json.feedback.status, 'resolved');

  const nearby = await req('GET', '/api/nearby/categories');
  assert.deepEqual(nearby.json.categories.map((c) => c.id),
    ['hospital', 'police', 'blood_bank', 'pharmacy']);
  const stats = (await req('GET', '/api/admin/stats', { cookie: A.cookie })).json.stats;
  assert.equal(stats.users, 1);
  for (const k of ['donors', 'verifiedDonors', 'openRequests', 'blood_requests_open']) {
    assert.ok(!(k in stats), `pg stats must not expose ${k}`);
  }
  assert.equal(stats.openReports, 0);
  assert.equal(stats.feedbackCount, 1);
});

test('postgres restart keeps feedback; removed routes stay 410', async () => {
  await stop(server);
  ({ srv: server, url: base } = await startOnPool());
  const login = await req('POST', '/api/auth/login', { body: { email: A.email, password: A.password } });
  assert.equal(login.status, 200);
  assert.equal((await req('GET', '/api/donors')).status, 410);
  const fb = await req('GET', '/api/admin/feedback', { cookie: login.cookie });
  assert.equal(fb.json.feedback.length, 1);
  assert.equal(fb.json.feedback[0].status, 'resolved');
  const stats = await req('GET', '/api/admin/stats', { cookie: login.cookie });
  assert.ok(!('donors' in stats.json.stats) && !('verifiedDonors' in stats.json.stats));
});

test('postgres legacy schema: startup purge deletes donor/request/report rows', async () => {
  const mem = newDb();
  const pg = mem.adapters.createPg();
  const legacyPool = new pg.Pool();
  const oldCreated = new Date(Date.now() - 10 * 86400e3).toISOString();
  const freshCreated = new Date().toISOString();
  await legacyPool.query(`CREATE TABLE users (id TEXT PRIMARY KEY, name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE, password_hash TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user','admin')),
    blood_group TEXT NOT NULL DEFAULT '', area TEXT NOT NULL DEFAULT '', created_at TEXT NOT NULL)`);
  await legacyPool.query(`CREATE TABLE donors (user_id TEXT PRIMARY KEY REFERENCES users(id),
    blood_group TEXT NOT NULL, area TEXT NOT NULL, city TEXT NOT NULL DEFAULT '',
    phone TEXT NOT NULL, phone_visible INTEGER NOT NULL DEFAULT 0 CHECK (phone_visible IN (0,1)),
    last_donation_date TEXT, is_active INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0,1)),
    created_at TEXT NOT NULL, updated_at TEXT NOT NULL)`);
  await legacyPool.query(`CREATE TABLE blood_requests (id TEXT PRIMARY KEY,
    user_id TEXT REFERENCES users(id), blood_group TEXT NOT NULL,
    units INTEGER NOT NULL DEFAULT 1, hospital TEXT NOT NULL, area TEXT NOT NULL,
    contact_phone TEXT NOT NULL,
    urgency TEXT NOT NULL DEFAULT 'urgent' CHECK (urgency IN ('normal','urgent','critical')),
    note TEXT NOT NULL DEFAULT '', status TEXT NOT NULL DEFAULT 'open'
    CHECK (status IN ('open','fulfilled')), created_at TEXT NOT NULL, updated_at TEXT NOT NULL)`);
  await legacyPool.query('INSERT INTO users VALUES ($1,$2,$3,$4,$5,$6,$7,$8)',
    ['pg-legacy-admin', 'PG Legacy', 'pg-legacy@test.example', 'unused-hash',
      'admin', 'O+', 'Tambaram', oldCreated]);
  await legacyPool.query('INSERT INTO donors VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)',
    ['pg-legacy-admin', 'O+', 'Tambaram', 'Chennai', '9876543210', 0, null, 1, oldCreated, oldCreated]);
  const ins = 'INSERT INTO blood_requests VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)';
  await legacyPool.query(ins, ['pg-old-req', 'pg-legacy-admin', 'O+', 1, 'Old PG Hospital',
    'Tambaram', '9876543210', 'urgent', '', 'open', oldCreated, oldCreated]);
  await legacyPool.query(ins, ['pg-fresh-req', 'pg-legacy-admin', 'O+', 1, 'Fresh PG Hospital',
    'Tambaram', '9876543210', 'urgent', '', 'open', freshCreated, freshCreated]);
  await legacyPool.query(`CREATE TABLE reports (id TEXT PRIMARY KEY,
    target_type TEXT NOT NULL CHECK (target_type IN ('donor','blood_request')),
    target_id TEXT NOT NULL, reason TEXT NOT NULL, details TEXT NOT NULL DEFAULT '',
    reporter_user_id TEXT REFERENCES users(id),
    status TEXT NOT NULL DEFAULT 'open'
      CHECK (status IN ('open','resolved','dismissed','removed')),
    created_at TEXT NOT NULL, updated_at TEXT NOT NULL)`);
  await legacyPool.query('INSERT INTO reports VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)',
    ['pg-legacy-report', 'donor', 'pg-legacy-admin', 'spam', 'call 9876543210',
     null, 'open', oldCreated, oldCreated]);

  const srv = await createServer({ dbPool: legacyPool });
  await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  const url = `http://127.0.0.1:${srv.address().port}`;
  try {
    assert.equal((await req('GET', '/api/donors', {}, url)).status, 410);
    assert.equal((await req('GET', '/api/blood-requests?status=all', {}, url)).status, 410);
    for (const table of ['donors', 'blood_requests', 'reports']) {
      const { rows } = await legacyPool.query(`SELECT COUNT(*) AS c FROM ${table}`);
      assert.equal(Number(rows[0].c), 0, `${table} purged on pg startup`);
    }
    const users = await legacyPool.query('SELECT COUNT(*) AS c FROM users');
    assert.equal(Number(users.rows[0].c), 1, 'account survives pg purge');
    const fb = await req('POST', '/api/feedback',
      { body: { category: 'problem', message: 'legacy pg feedback' } }, url);
    assert.equal(fb.status, 201, 'feedback table created on legacy pg db');
    const report = await req('POST', '/api/reports', { body: {
      target_type: 'donor', target_id: 'pg-legacy-admin', reason: 'spam',
    } }, url);
    assert.equal(report.status, 410, 'donor reports gone on legacy pg db');
  } finally {
    if (srv.closeAllConnections) srv.closeAllConnections();
    await new Promise((r) => srv.close(r));
    await srv.closeDb(); // ends legacyPool
  }
});

test('postgres live sos: create, point, view, stop, 410', async () => {
  const created = await req('POST', '/api/live-sos', { body: {} });
  assert.equal(created.status, 201);
  const s = created.json;
  assert.match(s.ownerToken, /^[A-Za-z0-9_-]{43}$/);
  assert.match(s.viewerToken, /^[A-Za-z0-9_-]{43}$/);
  const before = await req('GET', `/api/live-sos/view/${s.viewerToken}`);
  assert.equal(before.status, 200);
  assert.equal(before.json.active, true);
  assert.equal(before.json.lat, null);

  const headers = { 'x-live-owner': s.ownerToken };
  const point = await fetch(`${base}/api/live-sos/${s.sessionId}/point`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...headers },
    body: JSON.stringify({ lat: 13.0827, lng: 80.2707, accuracy: 15, battery: 70 }),
  });
  assert.equal(point.status, 200);
  const view = await req('GET', `/api/live-sos/view/${s.viewerToken}`);
  assert.equal(view.json.lat, 13.0827);
  assert.equal(view.json.lng, 80.2707);
  assert.equal(view.json.battery, 70);
  assert.ok(!view.text.includes(s.ownerToken));

  // Viewer token cannot stop on Postgres either.
  const badStop = await fetch(`${base}/api/live-sos/${s.sessionId}/stop`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-live-owner': s.viewerToken },
    body: '{}',
  });
  assert.equal(badStop.status, 401);

  const stopRes = await fetch(`${base}/api/live-sos/${s.sessionId}/stop`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...headers },
    body: '{}',
  });
  assert.equal(stopRes.status, 200);
  const gone = await req('GET', `/api/live-sos/view/${s.viewerToken}`);
  assert.equal(gone.status, 410);
  assert.equal(gone.json.active, false);
  assert.ok(!gone.text.includes('13.0827'), 'location purged on postgres stop');
  const { rows } = await pool.query('SELECT lat, lng, stopped_at FROM live_sos WHERE id=$1', [s.sessionId]);
  assert.equal(rows[0].lat, null);
  assert.ok(rows[0].stopped_at);
});
