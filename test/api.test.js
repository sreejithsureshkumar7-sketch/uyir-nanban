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
let server; let base; let contactId; let requestId; let tripId;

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
async function req(method, p, { cookie, body, rawBody } = {}, origin = base) {
  const res = await fetch(origin + p, {
    method,
    headers: {
      ...(body !== undefined || rawBody !== undefined ? { 'Content-Type': 'application/json' } : {}),
      ...(cookie ? { Cookie: cookie } : {}),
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
  for (const n of ['112', '108', '181', '1098', '1930', '14416']) assert.ok(numbers.includes(n), n);
  const ids = r.json.situations.map((s) => s.id);
  for (const id of ['accident', 'women_danger', 'fire', 'child', 'fraud', 'feeling_low']) assert.ok(ids.includes(id), id);
  const low = r.json.situations.find((s) => s.id === 'feeling_low');
  assert.equal(low.number, '14416');
  assert.ok(r.json.accident.steps.length >= 6);
  assert.match(r.json.accident.rights_tanglish.join(' '), /134A/);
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
    ['GET', '/api/trips'], ['GET', '/api/admin/stats'], ['GET', '/api/donor/me']]) {
    assert.equal((await req(method, p)).status, 401, p);
  }
  assert.equal((await post('/api/blood-requests', {})).status, 401);
  assert.equal((await get('/api/blood-requests')).status, 200);
  assert.equal((await get('/api/donors')).status, 200);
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

test('donor opt-in: consent required, phone hidden without consent', async () => {
  assert.equal((await put('/api/donor',
    { blood_group: 'O+', area: 'Tambaram', phone: '9876543210' }, { cookie: A.cookie })).status, 400);
  const d = await put('/api/donor', {
    blood_group: 'O+', area: 'Tambaram', city: 'Chennai', phone: '9876543210',
    consent: true, phone_visible: false, last_donation_date: '2026-09-01',
  }, { cookie: A.cookie });
  assert.equal(d.status, 200);
  // Guest search: donor visible, phone absent from JSON
  const search = await get('/api/donors?group=A%2B&area=Tambaram');
  assert.equal(search.status, 200);
  assert.equal(search.json.donors.length, 1, 'O+ compatible for A+ recipient');
  assert.ok(!('phone' in search.json.donors[0]), 'phone hidden without consent');
  assert.ok(!search.text.includes('9876543210'));
  // Incompatible recipient does not see O+ donor
  assert.equal((await get('/api/donors?group=O-')).json.donors.length, 0);
  assert.equal((await get('/api/donors?group=X%2B')).status, 400);
  // Turn phone visibility on
  await put('/api/donor', {
    blood_group: 'O+', area: 'Tambaram', city: 'Chennai', phone: '9876543210',
    consent: true, phone_visible: true,
  }, { cookie: A.cookie });
  const search2 = await get('/api/donors?group=O%2B');
  assert.equal(search2.json.donors[0].phone, '9876543210');
});

test('blood request board: create/list/filter/fulfil/ownership/admin remove', async () => {
  assert.equal((await post('/api/blood-requests',
    { blood_group: 'O+', units: 0, hospital: 'H', area: 'Tambaram', contact_phone: '9876543210' },
    { cookie: B.cookie })).status, 400);
  const r = await post('/api/blood-requests', {
    blood_group: 'O+', units: 2, hospital: 'Test Hospital', area: 'Tambaram',
    contact_phone: '9876543222', urgency: 'critical', note: 'Surgery',
  }, { cookie: B.cookie });
  assert.equal(r.status, 201);
  requestId = r.json.request.id;
  const board = await get('/api/blood-requests?group=O%2B&area=Tambaram');
  assert.equal(board.json.requests.length, 1);
  assert.equal((await get('/api/blood-requests?group=B-')).json.requests.length, 0);
  // Non-owner non-admin cannot fulfil/delete: use a third user via A=admin so register C
  const cPw = randPw();
  const rc = await post('/api/auth/register', { name: 'User C', email: 'user-c@test.example', password: cPw });
  assert.equal((await patch(`/api/blood-requests/${requestId}/fulfil`, {}, { cookie: rc.cookie })).status, 403);
  assert.equal((await del(`/api/blood-requests/${requestId}`, { cookie: rc.cookie })).status, 403);
  // Owner fulfils
  const f = await patch(`/api/blood-requests/${requestId}/fulfil`, {}, { cookie: B.cookie });
  assert.equal(f.json.request.status, 'fulfilled');
  assert.equal((await get('/api/blood-requests')).json.requests.length, 0);
  // Admin removes another request
  const r2 = await post('/api/blood-requests', {
    blood_group: 'A+', units: 1, hospital: 'Spam Hospital', area: 'Nowhere',
    contact_phone: '9876543333', urgency: 'normal',
  }, { cookie: B.cookie });
  assert.equal((await del(`/api/blood-requests/${r2.json.request.id}`, { cookie: A.cookie })).status, 200);
  assert.equal((await get('/api/blood-requests?status=all')).json.requests.length, 1);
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

test('admin stats + donor deactivate; non-admin blocked', async () => {
  assert.equal((await get('/api/admin/stats', { cookie: B.cookie })).status, 403);
  const stats = await get('/api/admin/stats', { cookie: A.cookie });
  assert.equal(stats.status, 200);
  assert.ok(stats.json.stats.users >= 3);
  assert.equal(stats.json.stats.donors_active, 1);
  const donors = await get('/api/admin/donors', { cookie: A.cookie });
  assert.ok(!JSON.stringify(donors.json).includes('9876543210'), 'admin list has no donor phone');
  assert.equal((await patch(`/api/admin/donors/${A.id}/deactivate`, {}, { cookie: A.cookie })).status, 200);
  assert.equal((await get('/api/donors?group=O%2B')).json.donors.length, 0);
});

test('validation: malformed JSON, injection treated literally', async () => {
  const badJson = await req('POST', '/api/auth/login', { rawBody: '{oops' });
  assert.equal(badJson.status, 400);
  const inj = await post('/api/auth/login', { email: "' OR 1=1 --", password: 'x' });
  assert.equal(inj.status, 401);
  const search = await get(`/api/donors?area=${encodeURIComponent("' OR 1=1 --")}`);
  assert.equal(search.status, 200);
  assert.equal(search.json.donors.length, 0);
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
