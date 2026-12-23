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
  return { status: res.status, json, text, cookie: setCookie ? setCookie.split(';')[0] : null };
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

test('postgres full flow: register, contact, donor consent, request, mood', async () => {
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

  await req('PUT', '/api/donor', { cookie: A.cookie, body: {
    blood_group: 'O-', area: 'Tambaram', city: 'Chennai', phone: '9876543210',
    consent: true, phone_visible: false,
  } });
  const donors = await req('GET', '/api/donors?group=AB%2B&area=tambaram');
  assert.equal(donors.json.donors.length, 1, 'O- universal donor, ILIKE area match');
  assert.ok(!('phone' in donors.json.donors[0]));

  const request = await req('POST', '/api/blood-requests', { cookie: B.cookie, body: {
    blood_group: 'AB+', units: 1, hospital: 'PG Hospital', area: 'Tambaram',
    contact_phone: '9876543222', urgency: 'urgent',
  } });
  assert.equal(request.status, 201);
  const fulfil = await req('PATCH', `/api/blood-requests/${request.json.request.id}/fulfil`,
    { cookie: B.cookie, body: {} });
  assert.equal(fulfil.json.request.status, 'fulfilled');

  const mood = await req('POST', '/api/mood',
    { cookie: B.cookie, body: { mood_score: 2, note: 'PG test', sleep_hours: 5.5 } });
  assert.equal(mood.status, 201);
  assert.equal(mood.json.support.helpline, '14416');
  const hist = await req('GET', '/api/mood', { cookie: B.cookie });
  assert.equal(hist.json.entries[0].sleep_hours, 5.5);
});

test('postgres restart keeps data (idempotent migration)', async () => {
  await stop(server);
  ({ srv: server, url: base } = await startOnPool());
  const login = await req('POST', '/api/auth/login', { body: { email: A.email, password: A.password } });
  assert.equal(login.status, 200);
  const contacts = await req('GET', '/api/contacts', { cookie: login.cookie });
  assert.equal(contacts.json.contacts.length, 1);
  const stats = await req('GET', '/api/admin/stats', { cookie: login.cookie });
  assert.equal(stats.json.stats.users, 2);
});

// ---------- real-world upgrade on Postgres ----------
test('postgres upgrade flow: verify, eligibility, expiry+renew, report, feedback, stats, nearby', async () => {
  const loginA = await req('POST', '/api/auth/login', { body: { email: A.email, password: A.password } });
  const loginB = await req('POST', '/api/auth/login', { body: { email: B.email, password: B.password } });
  assert.equal(loginA.status, 200);
  A.cookie = loginA.cookie; B.cookie = loginB.cookie;

  let donors = (await req('GET', '/api/donors?group=AB%2B')).json.donors;
  assert.equal(donors.length, 1);
  assert.equal(donors[0].verified, false);
  assert.equal(donors[0].daysSinceLastDonation, null, 'no last donation date recorded');
  assert.equal(donors[0].eligible90, true);
  assert.equal((await req('PATCH', `/api/admin/donors/${A.id}/verify`,
    { cookie: B.cookie, body: { verified: true } })).status, 403);
  const v = await req('PATCH', `/api/admin/donors/${A.id}/verify`,
    { cookie: A.cookie, body: { verified: true } });
  assert.equal(v.json.donor.verified, true);
  donors = (await req('GET', '/api/donors?group=AB%2B')).json.donors;
  assert.equal(donors[0].verified, true, 'verified badge in pg donor search');
  assert.ok(!('phone' in donors[0]), 'phone still hidden without consent');

  const before = Date.now();
  const br = await req('POST', '/api/blood-requests', { cookie: B.cookie, body: {
    blood_group: 'AB+', units: 1, hospital: 'PG Expiry Hospital', area: 'Tambaram',
    contact_phone: '9876543222', urgency: 'critical',
  } });
  assert.equal(br.status, 201);
  const ttlDays = (Date.parse(br.json.request.expiresAt) - before) / 86400e3;
  assert.ok(ttlDays > 6.9 && ttlDays < 7.1, `pg default TTL ~7d, got ${ttlDays}`);
  const renewed = await req('POST', `/api/blood/requests/${br.json.request.id}/renew`,
    { cookie: B.cookie, body: {} });
  assert.equal(renewed.status, 200);
  assert.ok(Date.parse(renewed.json.request.expiresAt) > Date.parse(br.json.request.expiresAt));

  // Guest report -> admin queue -> remove_target.
  assert.equal((await req('POST', '/api/reports', { body: {
    target_type: 'blood_request', target_id: br.json.request.id, reason: 'bogus',
  } })).status, 400);
  assert.equal((await req('POST', '/api/reports', { body: {
    target_type: 'blood_request', target_id: br.json.request.id, reason: 'fake_request',
    details: 'aadhaar 1234 5678 9012',
  } })).status, 400, 'Aadhaar rejected on pg path too');
  const report = await req('POST', '/api/reports', { body: {
    target_type: 'blood_request', target_id: br.json.request.id, reason: 'fake_request',
  } });
  assert.equal(report.status, 201);
  assert.equal(report.json.report.reporter_user_id, null);
  assert.equal((await req('POST', '/api/reports', { body: {
    target_type: 'blood_request', target_id: br.json.request.id, reason: 'fake_request',
  } })).status, 409, 'duplicate guard on pg');
  const queue = await req('GET', '/api/admin/reports', { cookie: A.cookie });
  assert.equal(queue.json.reports.length, 1);
  assert.equal(queue.json.reports[0].target.hospital, 'PG Expiry Hospital');
  const acted = await req('PATCH', `/api/admin/reports/${report.json.report.id}`,
    { cookie: A.cookie, body: { action: 'remove_target' } });
  assert.equal(acted.json.report.status, 'removed');
  assert.ok(!(await req('GET', '/api/blood-requests?status=all')).json.requests
    .some((x) => x.id === br.json.request.id));

  // Guest feedback -> admin.
  const fb = await req('POST', '/api/feedback',
    { body: { category: 'idea', message: 'pg feedback message' } });
  assert.equal(fb.status, 201);
  const fbList = await req('GET', '/api/admin/feedback', { cookie: A.cookie });
  assert.equal(fbList.json.feedback.length, 1);
  const fbPatch = await req('PATCH', `/api/admin/feedback/${fb.json.feedback.id}`,
    { cookie: A.cookie, body: { status: 'resolved' } });
  assert.equal(fbPatch.json.feedback.status, 'resolved');

  const nearby = await req('GET', '/api/nearby/categories');
  assert.deepEqual(nearby.json.categories.map((c) => c.id),
    ['hospital', 'police', 'blood_bank', 'pharmacy']);
  const stats = (await req('GET', '/api/admin/stats', { cookie: A.cookie })).json.stats;
  assert.equal(stats.users, 2);
  assert.equal(stats.donors, 1);
  assert.equal(stats.verifiedDonors, 1);
  assert.equal(stats.openReports, 0);
  assert.equal(stats.feedbackCount, 1);
  assert.equal(typeof stats.openRequests, 'number');
});

test('postgres restart keeps upgrade data (verified, feedback, reports)', async () => {
  await stop(server);
  ({ srv: server, url: base } = await startOnPool());
  const login = await req('POST', '/api/auth/login', { body: { email: A.email, password: A.password } });
  assert.equal(login.status, 200);
  const donors = (await req('GET', '/api/donors?group=AB%2B')).json.donors;
  assert.equal(donors[0].verified, true, 'verified persists across pg restart');
  const fb = await req('GET', '/api/admin/feedback', { cookie: login.cookie });
  assert.equal(fb.json.feedback.length, 1);
  assert.equal(fb.json.feedback[0].status, 'resolved');
  const removed = await req('GET', '/api/admin/reports?status=removed', { cookie: login.cookie });
  assert.equal(removed.json.reports.length, 1);
  const stats = (await req('GET', '/api/admin/stats', { cookie: login.cookie })).json.stats;
  assert.equal(stats.verifiedDonors, 1);
});

test('postgres legacy schema migration: additive columns + expiry backfill', async () => {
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

  const srv = await createServer({ dbPool: legacyPool });
  await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  const url = `http://127.0.0.1:${srv.address().port}`;
  try {
    const donors = (await req('GET', '/api/donors', {}, url)).json.donors;
    assert.equal(donors.length, 1);
    assert.equal(donors[0].verified, false, 'legacy pg donor defaults unverified');
    const board = (await req('GET', '/api/blood-requests', {}, url)).json.requests;
    assert.deepEqual(board.map((x) => x.id), ['pg-fresh-req'],
      'expired legacy pg request excluded from board');
    const expired = (await req('GET', '/api/blood-requests?status=expired', {}, url)).json.requests;
    assert.deepEqual(expired.map((x) => x.id), ['pg-old-req']);
    assert.equal(Date.parse(expired[0].expiresAt) - Date.parse(oldCreated), 7 * 86400e3);
    const fb = await req('POST', '/api/feedback',
      { body: { category: 'problem', message: 'legacy pg feedback' } }, url);
    assert.equal(fb.status, 201, 'feedback table created on legacy pg db');
    const report = await req('POST', '/api/reports', { body: {
      target_type: 'donor', target_id: 'pg-legacy-admin', reason: 'spam',
    } }, url);
    assert.equal(report.status, 201, 'reports table created on legacy pg db');
  } finally {
    if (srv.closeAllConnections) srv.closeAllConnections();
    await new Promise((r) => srv.close(r));
    await srv.closeDb(); // ends legacyPool
  }
});
