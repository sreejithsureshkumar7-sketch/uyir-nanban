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
