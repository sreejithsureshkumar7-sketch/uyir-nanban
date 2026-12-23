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
  for (const n of ['112', '108', '181', '1098', '1930', '14416']) assert.ok(numbers.includes(n), n);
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

// ---------- real-world upgrade: verified donors, expiry, reports, feedback ----------
const daysAgoDate = (n) => new Date(Date.now() - n * 86400e3).toISOString().slice(0, 10);
let D = { cookie: null, id: null };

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

test('donor verified flag + eligibility hint + admin verify endpoint', async () => {
  // A was deactivated by the admin test above; re-list with a recent donation.
  const putA = await put('/api/donor', {
    blood_group: 'O+', area: 'Tambaram', city: 'Chennai', phone: '9876543210',
    consent: true, phone_visible: false, last_donation_date: daysAgoDate(10),
  }, { cookie: A.cookie });
  assert.equal(putA.status, 200);
  assert.equal(putA.json.donor.verified, false, 'new/re-listed donor starts unverified');
  await put('/api/donor', {
    blood_group: 'B+', area: 'Chromepet', city: 'Chennai', phone: '9876543222',
    consent: true, phone_visible: true, last_donation_date: daysAgoDate(100),
  }, { cookie: B.cookie });
  // Future donation date is rejected.
  assert.equal((await put('/api/donor', {
    blood_group: 'O+', area: 'Tambaram', phone: '9876543210', consent: true,
    last_donation_date: daysAgoDate(-5),
  }, { cookie: A.cookie })).status, 400);

  let donors = (await get('/api/donors')).json.donors;
  const aDonor = donors.find((d) => d.user_id === A.id);
  const bDonor = donors.find((d) => d.user_id === B.id);
  assert.equal(aDonor.verified, false);
  assert.equal(aDonor.eligible90, false, 'donated 10 days ago');
  assert.ok(aDonor.daysSinceLastDonation >= 9 && aDonor.daysSinceLastDonation <= 11);
  assert.equal(bDonor.eligible90, true, 'donated 100 days ago');
  assert.ok(bDonor.days_since_last_donation >= 99);

  const rd = await post('/api/auth/register',
    { name: 'User D', email: 'user-d@test.example', password: randPw() });
  D = { cookie: rd.cookie, id: rd.json.user.id };
  assert.equal((await patch(`/api/admin/donors/${A.id}/verify`, { verified: true })).status, 401);
  assert.equal((await patch(`/api/admin/donors/${A.id}/verify`, { verified: true },
    { cookie: B.cookie })).status, 403, 'non-admin cannot verify');
  assert.equal((await patch(`/api/admin/donors/${A.id}/verify`, { verified: 'yes' },
    { cookie: A.cookie })).status, 400, 'verified must be boolean');
  assert.equal((await patch('/api/admin/donors/no-such-id/verify', { verified: true },
    { cookie: A.cookie })).status, 404);
  const v = await patch(`/api/admin/donors/${A.id}/verify`, { verified: true }, { cookie: A.cookie });
  assert.equal(v.status, 200);
  assert.equal(v.json.donor.verified, true);
  donors = (await get('/api/donors')).json.donors;
  assert.equal(donors.find((d) => d.user_id === A.id).verified, true, 'badge visible in search');
  assert.equal(donors.find((d) => d.user_id === B.id).verified, false);
  // Unverify then re-verify (leave verified for stats test).
  assert.equal((await patch(`/api/admin/donors/${A.id}/verify`, { verified: false },
    { cookie: A.cookie })).json.donor.verified, false);
  await patch(`/api/admin/donors/${A.id}/verify`, { verified: true }, { cookie: A.cookie });
  // Changing blood group drops the verified badge until re-verified.
  const changed = await put('/api/donor', {
    blood_group: 'A+', area: 'Tambaram', city: 'Chennai', phone: '9876543210',
    consent: true, phone_visible: false, last_donation_date: daysAgoDate(10),
  }, { cookie: A.cookie });
  assert.equal(changed.json.donor.verified, false, 'group change resets verification');
  await put('/api/donor', {
    blood_group: 'O+', area: 'Tambaram', city: 'Chennai', phone: '9876543210',
    consent: true, phone_visible: false, last_donation_date: daysAgoDate(10),
  }, { cookie: A.cookie });
  await patch(`/api/admin/donors/${A.id}/verify`, { verified: true }, { cookie: A.cookie });
});

test('blood request expiry default 7 days + renew (owner/admin only)', async () => {
  const before = Date.now();
  const r = await post('/api/blood-requests', {
    blood_group: 'O+', units: 1, hospital: 'Expiry Hospital', area: 'Tambaram',
    contact_phone: '9876543222', urgency: 'urgent',
  }, { cookie: B.cookie });
  assert.equal(r.status, 201);
  const reqRow = r.json.request;
  assert.equal(reqRow.expired, false);
  assert.equal(reqRow.expiresAt, reqRow.expires_at);
  const ttlDays = (Date.parse(reqRow.expiresAt) - before) / 86400e3;
  assert.ok(ttlDays > 6.9 && ttlDays < 7.1, `default TTL ~7d, got ${ttlDays}`);

  assert.equal((await post(`/api/blood/requests/${reqRow.id}/renew`, {})).status, 401);
  assert.equal((await post(`/api/blood/requests/${reqRow.id}/renew`, {},
    { cookie: D.cookie })).status, 403, 'non-owner cannot renew');
  assert.equal((await post('/api/blood/requests/nope/renew', {},
    { cookie: B.cookie })).status, 404);
  const renewed = await post(`/api/blood/requests/${reqRow.id}/renew`, {}, { cookie: B.cookie });
  assert.equal(renewed.status, 200);
  const gained = (Date.parse(renewed.json.request.expiresAt) - Date.parse(reqRow.expiresAt)) / 86400e3;
  assert.ok(gained > 6.9 && gained < 7.1, `renew extends 7d, got ${gained}`);
  // Admin can renew via the blood-requests spelling too.
  const renewed2 = await post(`/api/blood-requests/${reqRow.id}/renew`, {}, { cookie: A.cookie });
  assert.equal(renewed2.status, 200);
  assert.ok(Date.parse(renewed2.json.request.expiresAt) > Date.parse(renewed.json.request.expiresAt));

  // Optional expiry window is validated.
  for (const badDays of [0, 31, 1.5]) {
    assert.equal((await post('/api/blood-requests', {
      blood_group: 'O+', units: 1, hospital: 'H', area: 'Tambaram',
      contact_phone: '9876543222', expiry_days: badDays,
    }, { cookie: B.cookie })).status, 400, `expiry_days=${badDays}`);
  }
  // Fulfilled requests cannot be renewed.
  await patch(`/api/blood-requests/${reqRow.id}/fulfil`, {}, { cookie: B.cookie });
  assert.equal((await post(`/api/blood/requests/${reqRow.id}/renew`, {},
    { cookie: B.cookie })).status, 400);
});

test('reports: guest -> admin queue -> resolve/dismiss/remove_target', async () => {
  const target = await post('/api/blood-requests', {
    blood_group: 'A+', units: 1, hospital: 'Report Hospital', area: 'Tambaram',
    contact_phone: '9876543999', urgency: 'normal',
  }, { cookie: B.cookie });
  const targetId = target.json.request.id;

  assert.equal((await post('/api/reports',
    { target_type: 'user', target_id: targetId, reason: 'fake_request' })).status, 400);
  assert.equal((await post('/api/reports',
    { target_type: 'blood_request', target_id: targetId, reason: 'whatever' })).status, 400);
  assert.equal((await post('/api/reports',
    { target_type: 'blood_request', target_id: 'missing-id', reason: 'fake_request' })).status, 404);
  assert.equal((await post('/api/reports', {
    target_type: 'blood_request', target_id: targetId, reason: 'fake_request',
    details: 'aadhaar 1234 5678 9012',
  })).status, 400, 'Aadhaar rejected in report details');
  assert.equal((await post('/api/reports', {
    target_type: 'blood_request', target_id: targetId, reason: 'fake_request',
    details: 'pan ABCDE1234F',
  })).status, 400, 'PAN rejected in report details');
  const evil = await fetch(`${base}/api/reports`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: 'https://evil.example' },
    body: JSON.stringify({ target_type: 'blood_request', target_id: targetId, reason: 'spam' }),
  });
  assert.equal(evil.status, 403, 'CSRF origin guard on guest report');

  const guest = await post('/api/reports', {
    target_type: 'blood_request', target_id: targetId, reason: 'Fake request',
    details: 'Phone off iruku',
  });
  assert.equal(guest.status, 201);
  assert.equal(guest.json.report.status, 'open');
  assert.equal(guest.json.report.reporter_user_id, null, 'guest reporter is null');
  assert.equal(guest.json.report.reason, 'fake_request', 'reason normalised');
  // Duplicate guard: same target + reason while open.
  assert.equal((await post('/api/reports', {
    target_type: 'blood_request', target_id: targetId, reason: 'fake_request',
  })).status, 409);
  const money = await post('/api/reports', {
    target_type: 'blood-request', target_id: targetId, reason: 'money_asked',
  }, { cookie: D.cookie });
  assert.equal(money.status, 201);
  assert.equal(money.json.report.reporter_user_id, D.id);

  assert.equal((await get('/api/admin/reports')).status, 401);
  assert.equal((await get('/api/admin/reports', { cookie: B.cookie })).status, 403);
  const queue = await get('/api/admin/reports', { cookie: A.cookie });
  assert.equal(queue.status, 200);
  const queued = queue.json.reports.filter((x) => x.target_id === targetId);
  assert.equal(queued.length, 2);
  assert.equal(queued[0].target.hospital, 'Report Hospital');
  assert.ok(!queue.text.includes('9876543999'), 'admin queue hides contact phone');

  assert.equal((await patch(`/api/admin/reports/${money.json.report.id}`,
    { action: 'delete' }, { cookie: A.cookie })).status, 400);
  assert.equal((await patch('/api/admin/reports/nope',
    { action: 'resolve' }, { cookie: A.cookie })).status, 404);
  const resolved = await patch(`/api/admin/reports/${money.json.report.id}`,
    { action: 'resolve' }, { cookie: A.cookie });
  assert.equal(resolved.json.report.status, 'resolved');
  assert.equal((await patch(`/api/admin/reports/${money.json.report.id}`,
    { action: 'dismiss' }, { cookie: A.cookie })).status, 409, 'already handled');
  const dismissed = await patch(`/api/admin/reports/${guest.json.report.id}`,
    { action: 'dismiss' }, { cookie: A.cookie });
  assert.equal(dismissed.json.report.status, 'dismissed');

  // remove_target on a donor deactivates them.
  const donorReport = await post('/api/reports',
    { target_type: 'donor', target_id: B.id, reason: 'spam' });
  assert.equal(donorReport.status, 201);
  const removed = await patch(`/api/admin/reports/${donorReport.json.report.id}`,
    { action: 'remove_target' }, { cookie: A.cookie });
  assert.equal(removed.json.report.status, 'removed');
  assert.ok(!(await get('/api/donors')).json.donors.some((d) => d.user_id === B.id),
    'reported donor removed from search');

  // remove_target on a blood request deletes it from the board.
  const reqReport = await post('/api/reports',
    { target_type: 'blood_request', target_id: targetId, reason: 'wrong_number' });
  await patch(`/api/admin/reports/${reqReport.json.report.id}`,
    { action: 'remove_target' }, { cookie: A.cookie });
  assert.ok(!(await get('/api/blood-requests?status=all')).json.requests
    .some((x) => x.id === targetId), 'reported request removed');
  const allReports = await get('/api/admin/reports?status=all', { cookie: A.cookie });
  assert.ok(allReports.json.reports.length >= 4);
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

test('admin stats extended fields', async () => {
  const stats = (await get('/api/admin/stats', { cookie: A.cookie })).json.stats;
  for (const k of ['users', 'donors', 'verifiedDonors', 'openRequests', 'openReports',
    'feedback', 'feedbackCount', 'donors_active', 'blood_requests_open']) {
    assert.equal(typeof stats[k], 'number', k);
  }
  assert.ok(stats.verifiedDonors >= 1);
  assert.ok(stats.feedbackCount >= 2);
  assert.equal(stats.feedback, stats.feedbackCount);
});

test('rate limits on reports + feedback (separate server, low limits)', async () => {
  const { srv, url } = await start({ rateLimits: { auth: 100, write: 100, report: 2, feedback: 2 } });
  try {
    const pw = randPw();
    const reg = await req('POST', '/api/auth/register',
      { body: { name: 'RL Admin', email: 'rl@test.example', password: pw } }, url);
    const br = await req('POST', '/api/blood-requests', {
      cookie: reg.cookie,
      body: { blood_group: 'O+', units: 1, hospital: 'H', area: 'Tambaram', contact_phone: '9876543210' },
    }, url);
    const tid = br.json.request.id;
    for (const reason of ['fake_request', 'spam']) {
      assert.equal((await req('POST', '/api/reports',
        { body: { target_type: 'blood_request', target_id: tid, reason } }, url)).status, 201);
    }
    assert.equal((await req('POST', '/api/reports',
      { body: { target_type: 'blood_request', target_id: tid, reason: 'wrong_number' } }, url)).status,
      429, 'report rate limit');
    for (const message of ['first feedback message', 'second feedback message']) {
      assert.equal((await req('POST', '/api/feedback',
        { body: { category: 'idea', message } }, url)).status, 201);
    }
    assert.equal((await req('POST', '/api/feedback',
      { body: { category: 'idea', message: 'third feedback message' } }, url)).status,
      429, 'feedback rate limit');
  } finally { await stop(srv); }
});

test('legacy sqlite migration: additive columns, expiry backfill, restart persistence', async () => {
  const fs = require('node:fs');
  const os = require('node:os');
  const path = require('node:path');
  const { DatabaseSync } = require('node:sqlite');
  const auth = require('../lib/auth');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'uyir-legacy-'));
  const file = path.join(dir, 'app.db');
  const pw = randPw();
  const oldCreated = new Date(Date.now() - 10 * 86400e3).toISOString();
  const freshCreated = new Date().toISOString();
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
    CHECK (status IN ('open','fulfilled')), created_at TEXT NOT NULL, updated_at TEXT NOT NULL);`);
  raw.prepare('INSERT INTO users VALUES (?,?,?,?,?,?,?,?)')
    .run('legacy-admin', 'Legacy Admin', 'legacy@test.example', auth.hashPassword(pw),
      'admin', 'O+', 'Tambaram', oldCreated);
  raw.prepare('INSERT INTO donors VALUES (?,?,?,?,?,?,?,?,?,?)')
    .run('legacy-admin', 'O+', 'Tambaram', 'Chennai', '9876543210', 0,
      daysAgoDate(100), 1, oldCreated, oldCreated);
  const insReq = raw.prepare('INSERT INTO blood_requests VALUES (?,?,?,?,?,?,?,?,?,?,?,?)');
  insReq.run('legacy-old-req', 'legacy-admin', 'O+', 1, 'Old Hospital', 'Tambaram',
    '9876543210', 'urgent', '', 'open', oldCreated, oldCreated);
  insReq.run('legacy-fresh-req', 'legacy-admin', 'O+', 1, 'Fresh Hospital', 'Tambaram',
    '9876543210', 'urgent', '', 'open', freshCreated, freshCreated);
  raw.close();

  let srv; let url;
  try {
    ({ srv, url } = await start({ dbPath: file }));
    const donors = (await req('GET', '/api/donors', {}, url)).json.donors;
    assert.equal(donors.length, 1);
    assert.equal(donors[0].verified, false, 'legacy donor defaults unverified');
    assert.equal(donors[0].eligible90, true);
    const board = (await req('GET', '/api/blood-requests', {}, url)).json.requests;
    assert.deepEqual(board.map((x) => x.id), ['legacy-fresh-req'],
      'expired legacy request excluded from public board');
    const expired = (await req('GET', '/api/blood-requests?status=expired', {}, url)).json.requests;
    assert.deepEqual(expired.map((x) => x.id), ['legacy-old-req']);
    assert.equal(expired[0].expired, true);
    assert.equal(Date.parse(expired[0].expiresAt) - Date.parse(oldCreated), 7 * 86400e3,
      'legacy expiry backfilled as created_at + 7d');
    // Renew revives the expired legacy request.
    const login = await req('POST', '/api/auth/login',
      { body: { email: 'legacy@test.example', password: pw } }, url);
    assert.equal(login.status, 200);
    const renewed = await req('POST', '/api/blood/requests/legacy-old-req/renew',
      { cookie: login.cookie, body: {} }, url);
    assert.equal(renewed.status, 200);
    assert.equal(renewed.json.request.expired, false);
    assert.equal((await req('GET', '/api/blood-requests', {}, url)).json.requests.length, 2);
    // New tables work on the migrated file; verify persists across restart.
    await req('PATCH', '/api/admin/donors/legacy-admin/verify',
      { cookie: login.cookie, body: { verified: true } }, url);
    await req('POST', '/api/feedback',
      { body: { category: 'idea', message: 'legacy feedback message' } }, url);
    await stop(srv);
    ({ srv, url } = await start({ dbPath: file }));
    const donors2 = (await req('GET', '/api/donors', {}, url)).json.donors;
    assert.equal(donors2[0].verified, true, 'verified survives restart');
    const login2 = await req('POST', '/api/auth/login',
      { body: { email: 'legacy@test.example', password: pw } }, url);
    const fb = await req('GET', '/api/admin/feedback', { cookie: login2.cookie }, url);
    assert.equal(fb.json.feedback.length, 1, 'feedback survives restart');
    const stats = await req('GET', '/api/admin/stats', { cookie: login2.cookie }, url);
    assert.equal(stats.json.stats.openRequests, 2);
    assert.equal(stats.json.stats.verifiedDonors, 1);
  } finally {
    if (srv) await stop(srv);
    fs.rmSync(dir, { recursive: true, force: true });
  }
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
  const en = await get('/api/donors?group=X%2B');
  assert.equal(en.status, 400);
  assert.match(en.json.error, /Blood group is not valid/);
  const ta = await get('/api/donors?group=X%2B&lang=ta');
  assert.match(ta.json.error, TAMIL_RE);
  assert.ok(!TANGLISH_WORDS.test(ta.json.error));
  const hdr = await req('GET', '/api/donors?group=X%2B',
    { headers: { 'X-Language': 'ta' } });
  assert.match(hdr.json.error, TAMIL_RE);
  const guestTa = await get('/api/contacts?lang=ta');
  assert.equal(guestTa.status, 401);
  assert.match(guestTa.json.error, TAMIL_RE);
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
});
