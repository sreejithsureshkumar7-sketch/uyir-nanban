'use strict';
/* Uyir Nanban by CodeQor — guest emergency help needs no login.
   Emergency numbers + accident steps embedded for offline use. */

const FALLBACK = {
  numbers: [
    { number: '112', label_tanglish: 'Police / Fire / Ambulance — ellame orey number', label_en: 'Police / Fire / Ambulance — one number for all' },
    { number: '108', label_tanglish: 'Ambulance (accident / uyir aabathu)', label_en: 'Ambulance (accident / life threat)' },
    { number: '181', label_tanglish: 'Women Helpline — pengaluku aabathu', label_en: 'Women Helpline — danger or harassment' },
    { number: '1098', label_tanglish: 'Child Helpline — kuzhandhaiku aabathu', label_en: 'Child Helpline — child in danger' },
    { number: '1930', label_tanglish: 'Cyber fraud — panam poachuna udane', label_en: 'Cyber fraud — call at once' },
    { number: '14416', label_tanglish: 'Tele-MANAS — manasu kashtam, thanimai', label_en: 'Tele-MANAS — distress, loneliness' },
  ],
  situations: [],
  accident: {
    disclaimer_tanglish: 'Idhu general information mattum. Mudhal-la 112 call pannunga. Idhu medical advice illa.',
    disclaimer_en: 'General information only. Call 112 first. This is not medical advice.',
    steps: [
      { title_tanglish: '1. 112 call pannunga', title_en: '1. Call 112', body_tanglish: 'Place / landmark, evlo per adi nu sollunga.', body_en: 'Say place/landmark and how many are injured.' },
      { title_tanglish: '2. Scene safe aakkunga', title_en: '2. Make scene safe', body_tanglish: 'Vehicle varudha paarunga, hazard light veinga.', body_en: 'Watch traffic, hazard lights on.' },
      { title_tanglish: '3. Ratham stop pannunga', title_en: '3. Stop bleeding', body_tanglish: 'Clean thuni vachu azhuthi pidikkavum.', body_en: 'Press firmly with clean cloth.' },
      { title_tanglish: '4. Nagathadhinga', title_en: '4. Do not move', body_tanglish: 'Kazhuthu/mudhugu adi sandhegam-na nagathadhinga.', body_en: 'Suspected neck/back injury: do not move.' },
      { title_tanglish: '5. CPR', title_en: '5. CPR', body_tanglish: 'Moochu varala-na nenju naduvula nimishathuku 100-120 thadava azhuthunga. Timer use pannunga.', body_en: 'No breathing: press centre of chest 100-120/min. Use timer.' },
      { title_tanglish: '6. Recovery position', title_en: '6. Recovery position', body_tanglish: 'Moochu varudhu, mayakkam-na pakkavaatula padukka veinga.', body_en: 'Breathing but unconscious: lay on side.' },
    ],
    rights_tanglish: ['Good Samaritan sattam (Section 134A): help pannina case varadhu, peru solla kattayam illa, hospital panam kekka mudiyaadhu.'],
    rights_en: ['Good Samaritan law (Section 134A): helping cannot bring a case on you; no need to give your name; hospital cannot make you pay.'],
  },
  bloodGroups: ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'],
  dailyTasks: ['10 nimisham veliya nadanga', 'Oru friend-ku message pannunga', '5 nimisham breathing exercise pannunga'],
  examTips: ['25 nimisham padippu + 5 nimisham break.', 'Thoongama padikkadhinga — sleep mukkiyam.'],
};

const I18N = {
  tanglish: {
    nav_emergency: 'Emergency', nav_accident: 'Accident', nav_women: 'Women Safe',
    nav_blood: 'Blood', nav_manasu: 'Manasu', nav_account: 'Account',
    hero_title: 'Aabathu-na mudhal-la call pannunga',
    hero_sub: 'Login thevai illa. Orey tap-la call aagum.',
    situation_title: 'Enna problem? Select pannunga',
    say_title: 'Phone-la enna pesanum',
    steps_title: 'Mudhal steps',
    call_now: 'Call pannunga',
    accident_title: 'Road Accident — Mudhal 10 Nimisham',
    cpr_title: 'CPR Timer (nimishathuku 110 beat)',
    start: 'Start', stop: 'Stop', compressions: 'Compressions', cycles: '30-count cycles',
    rights_title: 'Help pannina unga urimai (Good Samaritan)',
    women_title: 'Women Safe Trip',
    women_sub: 'Trip details trusted person-ku WhatsApp pannunga. Live tracking illa — neenga anuppura message mattum.',
    from: 'Enga irundhu', to: 'Enga poringa', vehicle: 'Vehicle number (auto/cab/bus)',
    note: 'Note (driver peru / colour / edhavadhu)',
    share_whatsapp: 'WhatsApp-la share pannunga',
    add_location: 'En location attach pannunga (tap panna mattum)',
    save_trip: 'Trip save pannunga',
    fake_call: 'Fake Call (safety tool)',
    fake_call_note: 'Yaavadhu thollai panna, fake call vandha maari kaattum. Idhu safety tool mattum.',
    sos_title: 'SOS — Trusted person-ku message',
    blood_title: 'Blood Help',
    blood_warn: 'Request verify pannunga. Blood-ku yaarkum panam kudukkadhinga. Licensed blood bank / hospital-la mattum donate pannunga.',
    donor_search: 'Donor thedunga', donor_join: 'Naan donor-a seruren',
    request_board: 'Blood request board', request_new: 'Pudhu blood request',
    search: 'Thedunga', area: 'Area', city: 'City', group: 'Blood group',
    manasu_title: 'Manasu — Stress, Thanimai Support',
    manasu_warn: 'Idhu diagnosis illa, medical advice-um illa. Manasu romba kashtam-na Tele-MANAS 14416 free-a pesalam. Ungaluke aabathu thonina 112 call pannunga.',
    mood_title: 'Inniki eppadi feel pandringa?',
    mood_note: 'Note (optional)', sleep: 'Nethu evlo hours thoongininga?',
    save_checkin: 'Check-in save pannunga',
    history: 'Ungal history', streak: 'naal streak',
    breathing: 'Breathing Exercise (4-4-4-4)',
    trusted_title: 'Trusted person-ku message',
    daily_task: 'Inniki chinna task', exam_tips: 'Exam stress tips',
    account_title: 'Account', login: 'Login', register: 'Register', logout: 'Logout',
    name: 'Peru', email: 'Email', password: 'Password (min 8 letters + number)',
    contacts: 'Emergency Contacts', add_contact: 'Contact add pannunga',
    relation: 'Relation (Amma / Anna / Friend)', phone: 'Phone number',
    profile: 'Profile', save: 'Save pannunga', admin: 'Admin',
    login_needed: 'Indha feature-ku login venum. Emergency help-ku login thevaiye illa.',
    fulfilled: 'Blood kedachiduchu (fulfilled)', remove: 'Remove',
    phone_hidden: 'Phone maraichiruku (donor consent illa)',
    last_donation: 'Last donation date',
    consent: 'En peru, blood group, area donor list-la kaattalam nu consent kudukuren',
    phone_visible: 'En phone number-um donor list-la kaattalam',
    hospital: 'Hospital peru', units: 'Evlo units', urgency: 'Urgency',
    contact_phone: 'Contact phone', create_request: 'Request create pannunga',
    share_card: 'WhatsApp share card',
  },
  en: {
    nav_emergency: 'Emergency', nav_accident: 'Accident', nav_women: 'Women Safe',
    nav_blood: 'Blood', nav_manasu: 'Mind', nav_account: 'Account',
    hero_title: 'In danger, call first',
    hero_sub: 'No login needed. One tap to call.',
    situation_title: 'What is the problem? Select',
    say_title: 'What to say on the call',
    steps_title: 'First steps',
    call_now: 'Call now',
    accident_title: 'Road Accident — First 10 Minutes',
    cpr_title: 'CPR Timer (110 beats/min)',
    start: 'Start', stop: 'Stop', compressions: 'Compressions', cycles: '30-count cycles',
    rights_title: 'Your rights when you help (Good Samaritan)',
    women_title: 'Women Safe Trip',
    women_sub: 'WhatsApp trip details to a trusted person. No live tracking — only the message you send.',
    from: 'From', to: 'To', vehicle: 'Vehicle number (auto/cab/bus)',
    note: 'Note (driver name / colour / anything)',
    share_whatsapp: 'Share on WhatsApp',
    add_location: 'Attach my location (only when tapped)',
    save_trip: 'Save trip',
    fake_call: 'Fake Call (safety tool)',
    fake_call_note: 'If someone troubles you, shows a fake incoming call. Safety tool only.',
    sos_title: 'SOS — message a trusted person',
    blood_title: 'Blood Help',
    blood_warn: 'Verify the request. Never pay anyone for blood. Donate only at a licensed blood bank / hospital.',
    donor_search: 'Find donors', donor_join: 'Join as donor',
    request_board: 'Blood request board', request_new: 'New blood request',
    search: 'Search', area: 'Area', city: 'City', group: 'Blood group',
    manasu_title: 'Mind — Stress & Loneliness Support',
    manasu_warn: 'This is not a diagnosis or medical advice. If you feel very low, Tele-MANAS 14416 is free. If you may harm yourself, call 112.',
    mood_title: 'How do you feel today?',
    mood_note: 'Note (optional)', sleep: 'How many hours did you sleep?',
    save_checkin: 'Save check-in',
    history: 'Your history', streak: 'day streak',
    breathing: 'Breathing Exercise (4-4-4-4)',
    trusted_title: 'Message a trusted person',
    daily_task: "Today's small task", exam_tips: 'Exam stress tips',
    account_title: 'Account', login: 'Login', register: 'Register', logout: 'Logout',
    name: 'Name', email: 'Email', password: 'Password (min 8 chars + number)',
    contacts: 'Emergency Contacts', add_contact: 'Add contact',
    relation: 'Relation (Mother / Brother / Friend)', phone: 'Phone number',
    profile: 'Profile', save: 'Save', admin: 'Admin',
    login_needed: 'Login needed for this feature. Emergency help never needs login.',
    fulfilled: 'Got blood (fulfilled)', remove: 'Remove',
    phone_hidden: 'Phone hidden (no donor consent)',
    last_donation: 'Last donation date',
    consent: 'I consent to show my name, blood group and area in the donor list',
    phone_visible: 'Show my phone number in the donor list too',
    hospital: 'Hospital name', units: 'Units needed', urgency: 'Urgency',
    contact_phone: 'Contact phone', create_request: 'Create request',
    share_card: 'WhatsApp share card',
  },
};

const state = {
  lang: localStorage.getItem('uyir_lang') || 'tanglish',
  user: null, view: 'emergency', data: FALLBACK, situation: null,
  moodScore: 0, locationLink: '', cpr: null, breathing: null, fakeTimer: null,
};
const t = (key) => (I18N[state.lang] && I18N[state.lang][key]) || I18N.tanglish[key] || key;
const esc = (v) => String(v == null ? '' : v)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
const $ = (sel) => document.querySelector(sel);
const waLink = (text, phone) => `https://wa.me/${phone ? String(phone).replace(/\D/g, '') : ''}?text=${encodeURIComponent(text)}`;

function toast(msg) {
  const el = $('#toast');
  el.textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => el.classList.add('hidden'), 4200);
}

async function api(path, options = {}) {
  const res = await fetch(path, {
    method: options.method || 'GET',
    headers: options.body ? { 'Content-Type': 'application/json' } : {},
    body: options.body ? JSON.stringify(options.body) : undefined,
  });
  let data = {};
  try { data = await res.json(); } catch { /* non-JSON */ }
  if (!res.ok) throw new Error(data.error || 'Problem. Thirumba try pannunga. Emergency-na 112.');
  return data;
}
function formData(form) {
  const out = {};
  for (const [k, v] of new FormData(form).entries()) out[k] = typeof v === 'string' ? v.trim() : v;
  return out;
}
function groupOptions(selected = '') {
  return `<option value="">${esc(t('group'))}…</option>` + state.data.bloodGroups
    .map((g) => `<option value="${g}" ${g === selected ? 'selected' : ''}>${g}</option>`).join('');
}

// ---------- Emergency view ----------
function viewEmergency() {
  const nums = state.data.numbers;
  const sits = state.data.situations || [];
  const sel = sits.find((s) => s.id === state.situation);
  return `
  <h1>${esc(t('hero_title'))}</h1>
  <p class="muted">${esc(t('hero_sub'))}</p>
  <a class="sos" href="tel:112"><span class="num">112</span><br>
    <span class="lbl">${state.lang === 'en' ? 'Police / Fire / Ambulance — tap to call' : 'Police / Fire / Ambulance — tap panni call pannunga'}</span></a>
  <div class="grid">
    ${nums.filter((n) => n.number !== '112').map((n) => `
      <a class="call-card" href="tel:${esc(n.number)}">
        <span class="num">${esc(n.number)}</span>
        <span class="lbl">${esc(state.lang === 'en' ? n.label_en : n.label_tanglish)}</span>
      </a>`).join('')}
  </div>
  ${sits.length ? `
  <h2>${esc(t('situation_title'))}</h2>
  <div class="chips">
    ${sits.map((s) => `<button type="button" class="chip ${state.situation === s.id ? 'active' : ''}" data-situation="${esc(s.id)}">
      ${esc(s.icon || '')} ${esc(state.lang === 'en' ? s.title_en : s.title_tanglish)}</button>`).join('')}
  </div>
  ${sel ? `
  <section class="card" aria-live="polite">
    <a class="btn red block" href="tel:${esc(sel.number)}">📞 ${esc(sel.number)} — ${esc(t('call_now'))}</a>
    ${sel.also ? `<a class="btn ghost block" href="tel:${esc(sel.also)}">📞 ${esc(sel.also)}</a>` : ''}
    <h3>${esc(t('say_title'))}</h3>
    <p class="script">${esc(state.lang === 'en' ? sel.say_en : sel.say_tanglish)}</p>
    <h3>${esc(t('steps_title'))}</h3>
    <ol class="steps">${(state.lang === 'en' ? sel.steps_en : sel.steps_tanglish).map((s) => `<li>${esc(s)}</li>`).join('')}</ol>
  </section>` : ''}` : ''}
  <section class="card">
    <h2>💙 ${state.lang === 'en' ? 'One app, all help' : 'Orey app, ella help-um'}</h2>
    <p>${state.lang === 'en'
      ? 'Accident first help, women safe trip, blood donors, student stress support — use the bottom menu.'
      : 'Accident first help, women safe trip, blood donor, student stress support — keezha menu use pannunga.'}</p>
  </section>`;
}

// ---------- Accident view ----------
function viewAccident() {
  const g = state.data.accident;
  const en = state.lang === 'en';
  return `
  <h1>🚑 ${esc(t('accident_title'))}</h1>
  <div class="warn">⚠️ ${esc(en ? g.disclaimer_en : g.disclaimer_tanglish)}</div>
  <a class="sos" href="tel:112"><span class="num">112</span><br><span class="lbl">${esc(t('call_now'))}</span></a>
  <section class="card">
    <ol class="steps">
      ${g.steps.map((s) => `<li><strong>${esc(en ? s.title_en : s.title_tanglish)}</strong><br>${esc(en ? s.body_en : s.body_tanglish)}</li>`).join('')}
    </ol>
  </section>
  <section class="card">
    <h2>${esc(t('cpr_title'))}</h2>
    <div class="beat" id="cprBeat">♥</div>
    <div class="timer-big" id="cprTime">0:00</div>
    <p class="center"><strong id="cprCount">0</strong> ${esc(t('compressions'))} ·
      <strong id="cprCycles">0</strong> ${esc(t('cycles'))}</p>
    <button type="button" class="btn red block" id="cprToggle">${esc(t('start'))} CPR</button>
    <p class="muted center">${en ? 'Press centre of chest on every beat. Do not stop until ambulance arrives or person breathes.' : 'Ovvoru beat-kum nenju naduvula azhuthunga. Ambulance varum varai / moochu varum varai niruthadhinga.'}</p>
  </section>
  <section class="card">
    <h2>${esc(t('rights_title'))}</h2>
    <ul>${(en ? g.rights_en : g.rights_tanglish).map((r) => `<li>${esc(r)}</li>`).join('')}</ul>
  </section>`;
}
function stopCpr() {
  if (state.cpr) { clearInterval(state.cpr.timer); state.cpr = null; }
}
function toggleCpr() {
  const btn = $('#cprToggle');
  if (state.cpr) { stopCpr(); if (btn) btn.textContent = `${t('start')} CPR`; return; }
  const started = Date.now();
  let count = 0;
  const beatMs = Math.round(60000 / 110);
  state.cpr = { timer: null };
  const tick = () => {
    count += 1;
    const beat = $('#cprBeat'); const countEl = $('#cprCount');
    const cyclesEl = $('#cprCycles'); const timeEl = $('#cprTime');
    if (!beat) { stopCpr(); return; }
    beat.classList.add('pulse');
    setTimeout(() => beat.classList.remove('pulse'), 120);
    if (navigator.vibrate) navigator.vibrate(30);
    countEl.textContent = String(count);
    cyclesEl.textContent = String(Math.floor(count / 30));
    const secs = Math.floor((Date.now() - started) / 1000);
    timeEl.textContent = `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`;
  };
  tick();
  state.cpr.timer = setInterval(tick, beatMs);
  if (btn) btn.textContent = `${t('stop')} CPR`;
}

// ---------- Women Safe view ----------
function tripMessage() {
  const f = $('#tripForm');
  const d = f ? formData(f) : {};
  const lines = [
    '🛡️ En Safe Trip details (Uyir Nanban):',
    `Enga irundhu: ${d.from_place || '-'}`,
    `Enga poren: ${d.to_place || '-'}`,
    d.vehicle_number ? `Vehicle number: ${d.vehicle_number}` : '',
    d.note ? `Note: ${d.note}` : '',
    state.locationLink ? `En location: ${state.locationLink}` : '',
    'Naan reach aana apram message pandren. Reply varala-na call pannunga. Aabathu-na 112.',
  ].filter(Boolean);
  return lines.join('\n');
}
function viewWomen() {
  const saved = JSON.parse(localStorage.getItem('uyir_trip') || '{}');
  return `
  <h1>🛡️ ${esc(t('women_title'))}</h1>
  <p class="muted">${esc(t('women_sub'))}</p>
  <a class="btn red block" href="tel:112">🚨 112 — ${esc(t('call_now'))}</a>
  <a class="btn ghost block" href="tel:181">📞 181 Women Helpline</a>
  <section class="card">
    <form id="tripForm">
      <label for="from_place">${esc(t('from'))}</label>
      <input id="from_place" name="from_place" required maxlength="120" value="${esc(saved.from_place || '')}" placeholder="e.g. Tambaram bus stand">
      <label for="to_place">${esc(t('to'))}</label>
      <input id="to_place" name="to_place" required maxlength="120" value="${esc(saved.to_place || '')}" placeholder="e.g. Veedu, Chromepet">
      <label for="vehicle_number">${esc(t('vehicle'))}</label>
      <input id="vehicle_number" name="vehicle_number" maxlength="30" value="${esc(saved.vehicle_number || '')}" placeholder="TN 11 AB 1234">
      <label for="trip_note">${esc(t('note'))}</label>
      <input id="trip_note" name="note" maxlength="300" value="${esc(saved.note || '')}">
      <button type="button" class="btn ghost block" id="locBtn">📍 ${esc(t('add_location'))}</button>
      <p class="muted" id="locStatus">${state.locationLink ? esc(state.locationLink) : ''}</p>
      <a class="btn block" id="tripShare" target="_blank" rel="noopener" href="#">💬 ${esc(t('share_whatsapp'))}</a>
      <button type="submit" class="btn ghost block">${esc(t('save_trip'))}${state.user ? '' : ' (phone-la)'}</button>
    </form>
    <div id="tripList"></div>
  </section>
  <section class="card">
    <h2>📱 ${esc(t('fake_call'))}</h2>
    <p class="muted">${esc(t('fake_call_note'))}</p>
    <label for="fakeName">${state.lang === 'en' ? 'Caller name to show' : 'Kaattura caller peru'}</label>
    <input id="fakeName" maxlength="40" value="Amma">
    <button type="button" class="btn block" id="fakeCallBtn">${esc(t('fake_call'))}</button>
  </section>
  <section class="card">
    <h2>🆘 ${esc(t('sos_title'))}</h2>
    <div id="sosContacts"><p class="muted">${state.user ? 'Loading…' : esc(t('login_needed'))}</p></div>
  </section>`;
}
function refreshTripShare() {
  const a = $('#tripShare');
  if (a) a.href = waLink(tripMessage());
}
async function loadTripsAndSos() {
  if (!state.user) return;
  try {
    const [{ trips }, { contacts }] = await Promise.all([api('/api/trips'), api('/api/contacts')]);
    const list = $('#tripList');
    if (list) {
      list.innerHTML = trips.length ? `<h3>${state.lang === 'en' ? 'Saved trips' : 'Save panna trips'}</h3>` +
        trips.map((tr) => `<div class="list-item"><strong>${esc(tr.from_place)} → ${esc(tr.to_place)}</strong>
          ${tr.vehicle_number ? `<br>${esc(tr.vehicle_number)}` : ''}
          <div class="row"><button type="button" class="btn small ghost" data-del-trip="${esc(tr.id)}">${esc(t('remove'))}</button></div></div>`).join('') : '';
    }
    const sos = $('#sosContacts');
    if (sos) {
      sos.innerHTML = contacts.length ? contacts.map((c) => `
        <div class="list-item"><strong>${esc(c.name)}</strong> ${c.relation ? `(${esc(c.relation)})` : ''}<br>
        <div class="row">
          <a class="btn small red" href="tel:${esc(c.phone)}">📞 ${esc(c.phone)}</a>
          <a class="btn small" target="_blank" rel="noopener" href="${esc(waLink(`🆘 Enakku help venum. Naan aabathula iruken.${state.locationLink ? ` En location: ${state.locationLink}` : ''} Udane call pannunga.`, c.phone))}">WhatsApp SOS</a>
        </div></div>`).join('')
        : `<p class="muted">${state.lang === 'en' ? 'Add emergency contacts in Account tab.' : 'Account tab-la emergency contacts add pannunga.'}</p>`;
    }
  } catch (err) { toast(err.message); }
}
function showFakeCall() {
  const name = ($('#fakeName') && $('#fakeName').value.trim()) || 'Amma';
  const box = $('#fakeCall');
  box.innerHTML = `
    <div class="avatar">👤</div>
    <div class="caller">${esc(name)}</div>
    <div id="fakeStatus">${state.lang === 'en' ? 'Incoming call…' : 'Call varudhu…'}</div>
    <div class="call-actions">
      <button type="button" class="call-round decline" id="fakeDecline" aria-label="Decline">📵</button>
      <button type="button" class="call-round accept" id="fakeAccept" aria-label="Accept">📞</button>
    </div>
    <small>${state.lang === 'en' ? 'Safety tool — not a real call' : 'Safety tool — real call illa'}</small>`;
  box.classList.remove('hidden');
  if (navigator.vibrate) navigator.vibrate([300, 200, 300, 200, 300]);
  $('#fakeDecline').onclick = hideFakeCall;
  $('#fakeAccept').onclick = () => {
    let secs = 0;
    $('#fakeStatus').textContent = '0:00';
    $('#fakeAccept').style.display = 'none';
    clearInterval(state.fakeTimer);
    state.fakeTimer = setInterval(() => {
      secs += 1;
      const el = $('#fakeStatus');
      if (!el) { clearInterval(state.fakeTimer); return; }
      el.textContent = `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`;
    }, 1000);
  };
}
function hideFakeCall() {
  clearInterval(state.fakeTimer);
  $('#fakeCall').classList.add('hidden');
  $('#fakeCall').innerHTML = '';
}

// ---------- Blood view ----------
function requestShareText(r) {
  return [
    '🩸 BLOOD THEVAI (Uyir Nanban)',
    `Blood group: ${r.blood_group} — ${r.units} unit(s)`,
    `Hospital: ${r.hospital}, ${r.area}`,
    `Urgency: ${r.urgency}`,
    `Contact: ${r.contact_phone}`,
    r.note ? `Note: ${r.note}` : '',
    'Verify panni, licensed blood bank / hospital-la mattum donate pannunga. Blood-ku panam kudukkadhinga.',
  ].filter(Boolean).join('\n');
}
function viewBlood() {
  return `
  <h1>🩸 ${esc(t('blood_title'))}</h1>
  <div class="warn">⚠️ ${esc(t('blood_warn'))}</div>
  <section class="card">
    <h2>${esc(t('donor_search'))}</h2>
    <form id="donorSearchForm">
      <div class="row">
        <div><label for="search_group">${esc(t('group'))}</label>
        <select id="search_group" name="group">${groupOptions()}</select></div>
        <div><label for="search_area">${esc(t('area'))}</label>
        <input id="search_area" name="area" maxlength="80" placeholder="e.g. Tambaram"></div>
      </div>
      <button class="btn block" type="submit">🔍 ${esc(t('search'))}</button>
    </form>
    <div id="donorResults"><p class="muted">${state.lang === 'en' ? 'Compatible donors will show here (exact group first).' : 'Compatible donors inga varuvaanga (exact group mudhal-la).'}</p></div>
  </section>
  <section class="card">
    <h2>${esc(t('request_board'))}</h2>
    <form id="requestFilterForm"><div class="row">
      <div><label for="filter_group">${esc(t('group'))}</label>
      <select id="filter_group" name="group">${groupOptions()}</select></div>
      <div><label for="filter_area">${esc(t('area'))}</label>
      <input id="filter_area" name="area" maxlength="80"></div>
    </div><button class="btn ghost block" type="submit">${esc(t('search'))}</button></form>
    <div id="requestList"><p class="muted">Loading…</p></div>
  </section>
  ${state.user ? `
  <section class="card">
    <h2>${esc(t('request_new'))}</h2>
    <form id="requestForm">
      <div class="row">
        <div><label for="req_group">${esc(t('group'))}</label>
        <select id="req_group" name="blood_group" required>${groupOptions()}</select></div>
        <div><label for="req_units">${esc(t('units'))}</label>
        <input id="req_units" name="units" type="number" min="1" max="20" value="1" required></div>
      </div>
      <label for="req_hospital">${esc(t('hospital'))}</label>
      <input id="req_hospital" name="hospital" required maxlength="120">
      <label for="req_area">${esc(t('area'))}</label>
      <input id="req_area" name="area" required maxlength="80">
      <label for="req_phone">${esc(t('contact_phone'))}</label>
      <input id="req_phone" name="contact_phone" required maxlength="20" inputmode="tel">
      <label for="req_urgency">${esc(t('urgency'))}</label>
      <select id="req_urgency" name="urgency">
        <option value="normal">Normal</option><option value="urgent" selected>Urgent</option>
        <option value="critical">Critical</option></select>
      <label for="req_note">${esc(t('note'))}</label>
      <input id="req_note" name="note" maxlength="300">
      <button class="btn block" type="submit">${esc(t('create_request'))}</button>
    </form>
  </section>
  <section class="card">
    <h2>${esc(t('donor_join'))}</h2>
    <form id="donorForm">
      <div class="row">
        <div><label for="donor_group">${esc(t('group'))}</label>
        <select id="donor_group" name="blood_group" required>${groupOptions(state.user.blood_group || '')}</select></div>
        <div><label for="donor_area">${esc(t('area'))}</label>
        <input id="donor_area" name="area" required maxlength="80" value="${esc(state.user.area || '')}"></div>
      </div>
      <label for="donor_city">${esc(t('city'))}</label>
      <input id="donor_city" name="city" maxlength="80" placeholder="Chennai">
      <label for="donor_phone">${esc(t('phone'))}</label>
      <input id="donor_phone" name="phone" required maxlength="20" inputmode="tel">
      <label for="donor_last">${esc(t('last_donation'))}</label>
      <input id="donor_last" name="last_donation_date" type="date">
      <label class="check"><input type="checkbox" name="consent" required> ${esc(t('consent'))}</label>
      <label class="check"><input type="checkbox" name="phone_visible"> ${esc(t('phone_visible'))}</label>
      <button class="btn block" type="submit">${esc(t('save'))}</button>
      <button class="btn ghost block" type="button" id="donorOff">${state.lang === 'en' ? 'Remove me from donor list' : 'Enna donor list-la irundhu remove pannunga'}</button>
    </form>
  </section>` : `<section class="card"><p>${esc(t('login_needed'))}</p>
    <button type="button" class="btn block" data-goto="account">${esc(t('login'))} / ${esc(t('register'))}</button></section>`}`;
}
async function loadRequests(group = '', area = '') {
  const list = $('#requestList');
  if (!list) return;
  try {
    const qs = new URLSearchParams({ status: 'open' });
    if (group) qs.set('group', group);
    if (area) qs.set('area', area);
    const { requests } = await api(`/api/blood-requests?${qs}`);
    list.innerHTML = requests.length ? requests.map((r) => `
      <div class="list-item">
        <span class="badge blood">${esc(r.blood_group)}</span>
        <span class="badge ${esc(r.urgency)}">${esc(r.urgency)}</span>
        <strong>${esc(r.units)} unit(s)</strong><br>
        🏥 ${esc(r.hospital)}, ${esc(r.area)}<br>
        ${r.note ? `${esc(r.note)}<br>` : ''}
        <div class="row">
          <a class="btn small red" href="tel:${esc(r.contact_phone)}">📞 ${esc(r.contact_phone)}</a>
          <a class="btn small ghost" target="_blank" rel="noopener" href="${esc(waLink(requestShareText(r)))}">💬 ${esc(t('share_card'))}</a>
        </div>
        ${state.user && (state.user.id === r.user_id || state.user.role === 'admin') ? `
        <div class="row">
          <button type="button" class="btn small" data-fulfil="${esc(r.id)}">✅ ${esc(t('fulfilled'))}</button>
          <button type="button" class="btn small ghost" data-del-request="${esc(r.id)}">${esc(t('remove'))}</button>
        </div>` : ''}
      </div>`).join('')
      : `<p class="muted">${state.lang === 'en' ? 'No open requests now.' : 'Ippo open request illa.'}</p>`;
  } catch (err) { list.innerHTML = `<p class="error">${esc(err.message)}</p>`; }
}

// ---------- Manasu view ----------
const MOODS = [
  { score: 1, icon: '😢', tanglish: 'Romba kashtam', en: 'Very low' },
  { score: 2, icon: '😟', tanglish: 'Kashtam', en: 'Low' },
  { score: 3, icon: '😐', tanglish: 'Paravala', en: 'Okay' },
  { score: 4, icon: '🙂', tanglish: 'Nalla', en: 'Good' },
  { score: 5, icon: '😊', tanglish: 'Romba nalla', en: 'Great' },
];
function trustedMessage() {
  const name = state.user ? state.user.name : '';
  return state.lang === 'en'
    ? `Hi, this is ${name}. I have been feeling stressed / lonely and finding it hard to handle alone. Can we talk for a while today? Your support will help me.`
    : `Hi, naan ${name}. Enakku konjam stress / thaniya feel aagudhu, thaniya handle panna kashtama iruku. Inniki konjam pesa mudiyuma? Unga support enakku help aagum.`;
}
function viewManasu() {
  const tasks = state.data.dailyTasks || FALLBACK.dailyTasks;
  const task = tasks[new Date().getDate() % tasks.length];
  return `
  <h1>💙 ${esc(t('manasu_title'))}</h1>
  <div class="warn">⚠️ ${esc(t('manasu_warn'))}</div>
  <div class="grid">
    <a class="call-card" href="tel:14416"><span class="num">14416</span>
      <span class="lbl">Tele-MANAS — ${state.lang === 'en' ? 'free, 24 hours' : 'free, 24 hours, Tamil pesuvaanga'}</span></a>
    <a class="call-card" href="tel:112"><span class="num">112</span>
      <span class="lbl">${state.lang === 'en' ? 'If you may harm yourself' : 'Ungaluke aabathu thonina'}</span></a>
  </div>
  ${state.user ? `
  <section class="card">
    <h2>${esc(t('mood_title'))}</h2>
    <div class="mood-row">
      ${MOODS.map((m) => `<button type="button" class="mood-btn ${state.moodScore === m.score ? 'active' : ''}" data-mood="${m.score}">${m.icon}<small>${esc(state.lang === 'en' ? m.en : m.tanglish)}</small></button>`).join('')}
    </div>
    <form id="moodForm">
      <label for="mood_note">${esc(t('mood_note'))}</label>
      <textarea id="mood_note" name="note" maxlength="500"></textarea>
      <label for="sleep_hours">${esc(t('sleep'))}</label>
      <input id="sleep_hours" name="sleep_hours" type="number" min="0" max="24" step="0.5">
      <button class="btn block" type="submit">${esc(t('save_checkin'))}</button>
    </form>
    <div id="moodSupport"></div>
    <h3>${esc(t('history'))} · <span id="moodStreak">–</span> ${esc(t('streak'))} 🔥</h3>
    <div id="moodChart"><p class="muted">Loading…</p></div>
  </section>` : `<section class="card"><p>${esc(t('login_needed'))}</p>
    <button type="button" class="btn block" data-goto="account">${esc(t('login'))} / ${esc(t('register'))}</button></section>`}
  <section class="card">
    <h2>🌬️ ${esc(t('breathing'))}</h2>
    <div class="breath" id="breathCircle">${state.lang === 'en' ? 'Ready?' : 'Ready-a?'}</div>
    <button type="button" class="btn block" id="breathToggle">${esc(t('start'))}</button>
  </section>
  <section class="card">
    <h2>💬 ${esc(t('trusted_title'))}</h2>
    <p class="script">${esc(trustedMessage())}</p>
    <a class="btn block" target="_blank" rel="noopener" href="${esc(waLink(trustedMessage()))}">WhatsApp</a>
  </section>
  <section class="card">
    <h2>🌱 ${esc(t('daily_task'))}</h2><p><strong>${esc(task)}</strong></p>
    <h2>📚 ${esc(t('exam_tips'))}</h2>
    <ul>${(state.data.examTips || FALLBACK.examTips).map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
  </section>`;
}
async function loadMood() {
  const chart = $('#moodChart');
  if (!chart || !state.user) return;
  try {
    const { entries, streak } = await api('/api/mood?limit=30');
    $('#moodStreak').textContent = String(streak);
    const ordered = [...entries].reverse();
    chart.innerHTML = ordered.length ? `<div class="chart">${ordered.map((e) => `
      <div class="bar-wrap" title="${esc(e.checkin_date)}: ${e.mood_score}/5${e.note ? ` — ${esc(e.note)}` : ''}">
        <div class="bar ${e.mood_score <= 2 ? 'low' : ''}" style="height:${e.mood_score * 22}px"></div>
        <small>${esc(e.checkin_date.slice(5))}</small></div>`).join('')}</div>
      ${entries.slice(0, 5).map((e) => `<div class="list-item">${esc(e.checkin_date)} — ${'⭐'.repeat(e.mood_score)}
        ${e.sleep_hours != null ? `· 😴 ${esc(e.sleep_hours)}h` : ''}${e.note ? `<br>${esc(e.note)}` : ''}</div>`).join('')}`
      : `<p class="muted">${state.lang === 'en' ? 'No check-ins yet. Start today.' : 'Innum check-in illa. Inniki start pannunga.'}</p>`;
  } catch (err) { chart.innerHTML = `<p class="error">${esc(err.message)}</p>`; }
}
function stopBreathing() {
  if (state.breathing) { clearInterval(state.breathing); state.breathing = null; }
}
function toggleBreathing() {
  const btn = $('#breathToggle'); const circle = $('#breathCircle');
  if (state.breathing) {
    stopBreathing(); circle.classList.remove('grow');
    circle.textContent = state.lang === 'en' ? 'Ready?' : 'Ready-a?';
    btn.textContent = t('start'); return;
  }
  const phases = state.lang === 'en'
    ? [['Breathe in', true], ['Hold', true], ['Breathe out', false], ['Hold', false]]
    : [['Moochu ulla', true], ['Pidichu veinga', true], ['Moochu veliya', false], ['Pidichu veinga', false]];
  let phase = 0; let count = 4;
  const render = () => {
    circle.textContent = `${phases[phase][0]} · ${count}`;
    circle.classList.toggle('grow', phases[phase][1]);
  };
  render();
  state.breathing = setInterval(() => {
    count -= 1;
    if (count === 0) { phase = (phase + 1) % 4; count = 4; }
    if (!$('#breathCircle')) { stopBreathing(); return; }
    render();
  }, 1000);
  btn.textContent = t('stop');
}

// ---------- Account view ----------
function viewAccount() {
  if (!state.user) {
    return `
    <h1>👤 ${esc(t('account_title'))}</h1>
    <p class="muted">${esc(t('login_needed'))}</p>
    <section class="card"><h2>${esc(t('login'))}</h2>
      <form id="loginForm">
        <label for="login_email">${esc(t('email'))}</label>
        <input id="login_email" name="email" type="email" required maxlength="160" autocomplete="email">
        <label for="login_password">${esc(t('password'))}</label>
        <input id="login_password" name="password" type="password" required maxlength="128" autocomplete="current-password">
        <button class="btn block" type="submit">${esc(t('login'))}</button>
      </form></section>
    <section class="card"><h2>${esc(t('register'))}</h2>
      <form id="registerForm">
        <label for="reg_name">${esc(t('name'))}</label>
        <input id="reg_name" name="name" required maxlength="80" autocomplete="name">
        <label for="reg_email">${esc(t('email'))}</label>
        <input id="reg_email" name="email" type="email" required maxlength="160" autocomplete="email">
        <label for="reg_password">${esc(t('password'))}</label>
        <input id="reg_password" name="password" type="password" required maxlength="128" autocomplete="new-password">
        <div class="row">
          <div><label for="reg_group">${esc(t('group'))}</label>
          <select id="reg_group" name="blood_group">${groupOptions()}</select></div>
          <div><label for="reg_area">${esc(t('area'))}</label>
          <input id="reg_area" name="area" maxlength="80"></div>
        </div>
        <button class="btn block" type="submit">${esc(t('register'))}</button>
      </form></section>`;
  }
  const u = state.user;
  return `
  <h1>👤 ${esc(u.name)} ${u.role === 'admin' ? `<span class="badge">${esc(t('admin'))}</span>` : ''}</h1>
  <p class="muted">${esc(u.email)}</p>
  <section class="card"><h2>${esc(t('profile'))}</h2>
    <form id="profileForm">
      <label for="prof_name">${esc(t('name'))}</label>
      <input id="prof_name" name="name" required maxlength="80" value="${esc(u.name)}">
      <div class="row">
        <div><label for="prof_group">${esc(t('group'))}</label>
        <select id="prof_group" name="blood_group">${groupOptions(u.blood_group || '')}</select></div>
        <div><label for="prof_area">${esc(t('area'))}</label>
        <input id="prof_area" name="area" maxlength="80" value="${esc(u.area || '')}"></div>
      </div>
      <button class="btn block" type="submit">${esc(t('save'))}</button>
    </form>
    <button type="button" class="btn ghost block" id="logoutBtn">${esc(t('logout'))}</button>
  </section>
  <section class="card"><h2>🆘 ${esc(t('contacts'))}</h2>
    <div id="contactList"><p class="muted">Loading…</p></div>
    <form id="contactForm">
      <label for="contact_name">${esc(t('name'))}</label>
      <input id="contact_name" name="name" required maxlength="80">
      <label for="contact_relation">${esc(t('relation'))}</label>
      <input id="contact_relation" name="relation" maxlength="40">
      <label for="contact_phone">${esc(t('phone'))}</label>
      <input id="contact_phone" name="phone" required maxlength="20" inputmode="tel">
      <button class="btn block" type="submit">${esc(t('add_contact'))}</button>
    </form>
  </section>
  ${u.role === 'admin' ? `<section class="card"><h2>🛠️ ${esc(t('admin'))}</h2>
    <div id="adminBox"><p class="muted">Loading…</p></div></section>` : ''}`;
}
async function loadContacts() {
  const box = $('#contactList');
  if (!box || !state.user) return;
  try {
    const { contacts } = await api('/api/contacts');
    box.innerHTML = contacts.length ? contacts.map((c) => `
      <div class="list-item"><strong>${esc(c.name)}</strong> ${c.relation ? `(${esc(c.relation)})` : ''}<br>
      <div class="row">
        <a class="btn small red" href="tel:${esc(c.phone)}">📞 ${esc(c.phone)}</a>
        <a class="btn small" target="_blank" rel="noopener" href="${esc(waLink(`🆘 Enakku help venum. Naan aabathula iruken.${state.locationLink ? ` En location: ${state.locationLink}` : ''} Udane call pannunga.`, c.phone))}">WhatsApp SOS</a>
        <button type="button" class="btn small ghost" data-del-contact="${esc(c.id)}">${esc(t('remove'))}</button>
      </div></div>`).join('')
      : `<p class="muted">${state.lang === 'en' ? 'No contacts yet.' : 'Innum contacts illa.'}</p>`;
  } catch (err) { box.innerHTML = `<p class="error">${esc(err.message)}</p>`; }
}
async function loadAdmin() {
  const box = $('#adminBox');
  if (!box) return;
  try {
    const [{ stats }, { donors }, { requests }] = await Promise.all([
      api('/api/admin/stats'), api('/api/admin/donors'), api('/api/blood-requests?status=all'),
    ]);
    box.innerHTML = `
      <p>${Object.entries(stats).map(([k, v]) => `<span class="badge">${esc(k)}: ${esc(v)}</span>`).join(' ')}</p>
      <h3>Blood requests</h3>
      ${requests.length ? requests.map((r) => `<div class="list-item">
        <span class="badge blood">${esc(r.blood_group)}</span> ${esc(r.hospital)}, ${esc(r.area)} — ${esc(r.status)}
        <button type="button" class="btn small ghost" data-del-request="${esc(r.id)}">${esc(t('remove'))}</button></div>`).join('')
        : '<p class="muted">Illa.</p>'}
      <h3>Donors</h3>
      ${donors.length ? donors.map((d) => `<div class="list-item">
        <strong>${esc(d.name)}</strong> ${esc(d.blood_group)} · ${esc(d.area)} · ${d.is_active ? 'active' : 'inactive'}
        ${d.is_active ? `<button type="button" class="btn small ghost" data-deactivate-donor="${esc(d.user_id)}">Deactivate</button>` : ''}
        </div>`).join('') : '<p class="muted">Illa.</p>'}`;
  } catch (err) { box.innerHTML = `<p class="error">${esc(err.message)}</p>`; }
}

// ---------- render / routing ----------
const VIEWS = {
  emergency: viewEmergency, accident: viewAccident, women: viewWomen,
  blood: viewBlood, manasu: viewManasu, account: viewAccount,
};
function render() {
  stopCpr(); stopBreathing();
  document.querySelectorAll('[data-nav]').forEach((b) =>
    b.classList.toggle('active', b.dataset.nav === state.view));
  document.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
  $('#langToggle').textContent = state.lang === 'en' ? 'Tanglish' : 'English';
  $('#accountBtn').textContent = state.user ? state.user.name.split(' ')[0] : t('login');
  $('#view').innerHTML = VIEWS[state.view]();
  window.scrollTo(0, 0);
  if (state.view === 'women') { refreshTripShare(); loadTripsAndSos(); }
  if (state.view === 'blood') loadRequests();
  if (state.view === 'manasu') loadMood();
  if (state.view === 'account') { loadContacts(); loadAdmin(); }
}
function go(view) { state.view = view; render(); }

document.addEventListener('click', async (event) => {
  const nav = event.target.closest('[data-nav]');
  if (nav) return go(nav.dataset.nav);
  const gotoBtn = event.target.closest('[data-goto]');
  if (gotoBtn) return go(gotoBtn.dataset.goto);
  const sit = event.target.closest('[data-situation]');
  if (sit) { state.situation = sit.dataset.situation; return render(); }
  const mood = event.target.closest('[data-mood]');
  if (mood) {
    state.moodScore = Number(mood.dataset.mood);
    document.querySelectorAll('[data-mood]').forEach((b) =>
      b.classList.toggle('active', Number(b.dataset.mood) === state.moodScore));
    return;
  }
  if (event.target.id === 'langToggle') {
    state.lang = state.lang === 'en' ? 'tanglish' : 'en';
    localStorage.setItem('uyir_lang', state.lang);
    return render();
  }
  if (event.target.id === 'accountBtn') return go('account');
  if (event.target.id === 'cprToggle') return toggleCpr();
  if (event.target.id === 'breathToggle') return toggleBreathing();
  if (event.target.id === 'fakeCallBtn') return showFakeCall();
  if (event.target.id === 'locBtn') {
    const status = $('#locStatus');
    if (!navigator.geolocation) { status.textContent = 'Location indha phone-la illa.'; return; }
    status.textContent = 'Location edukuren… permission kudunga.';
    navigator.geolocation.getCurrentPosition((pos) => {
      state.locationLink = `https://maps.google.com/?q=${pos.coords.latitude},${pos.coords.longitude}`;
      status.textContent = state.locationLink;
      refreshTripShare(); loadTripsAndSos();
    }, () => { status.textContent = 'Location permission varala. Paravala, trip details share pannunga.'; },
    { timeout: 10000 });
    return;
  }
  if (event.target.id === 'logoutBtn') {
    try { await api('/api/auth/logout', { method: 'POST', body: {} }); } catch { /* still clear locally */ }
    state.user = null; toast('Logout aayiduchu.'); return render();
  }
  if (event.target.id === 'donorOff') {
    try { await api('/api/donor', { method: 'DELETE' }); toast('Donor list-la irundhu remove panniten.'); }
    catch (err) { toast(err.message); }
    return;
  }
  const delTrip = event.target.closest('[data-del-trip]');
  if (delTrip) {
    try { await api(`/api/trips/${delTrip.dataset.delTrip}`, { method: 'DELETE' }); loadTripsAndSos(); }
    catch (err) { toast(err.message); }
    return;
  }
  const delContact = event.target.closest('[data-del-contact]');
  if (delContact) {
    try { await api(`/api/contacts/${delContact.dataset.delContact}`, { method: 'DELETE' }); loadContacts(); }
    catch (err) { toast(err.message); }
    return;
  }
  const fulfil = event.target.closest('[data-fulfil]');
  if (fulfil) {
    try { await api(`/api/blood-requests/${fulfil.dataset.fulfil}/fulfil`, { method: 'PATCH', body: {} }); toast('✅ Fulfilled nu mark panniten.'); loadRequests(); }
    catch (err) { toast(err.message); }
    return;
  }
  const delReq = event.target.closest('[data-del-request]');
  if (delReq) {
    try { await api(`/api/blood-requests/${delReq.dataset.delRequest}`, { method: 'DELETE' }); toast('Request remove panniten.'); render(); }
    catch (err) { toast(err.message); }
    return;
  }
  const deact = event.target.closest('[data-deactivate-donor]');
  if (deact) {
    try { await api(`/api/admin/donors/${deact.dataset.deactivateDonor}/deactivate`, { method: 'PATCH', body: {} }); toast('Donor deactivate panniten.'); loadAdmin(); }
    catch (err) { toast(err.message); }
  }
});

document.addEventListener('input', (event) => {
  if (event.target.closest('#tripForm')) refreshTripShare();
});

document.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.target;
  const data = formData(form);
  try {
    if (form.id === 'loginForm') {
      const { user } = await api('/api/auth/login', { method: 'POST', body: data });
      state.user = user; toast(`Vanakkam ${user.name}!`); return render();
    }
    if (form.id === 'registerForm') {
      const { user } = await api('/api/auth/register', { method: 'POST', body: data });
      state.user = user; toast(`Vanakkam ${user.name}! Account ready.`); return render();
    }
    if (form.id === 'profileForm') {
      const { user } = await api('/api/profile', { method: 'PATCH', body: data });
      state.user = user; toast('Profile save aayiduchu.'); return render();
    }
    if (form.id === 'contactForm') {
      await api('/api/contacts', { method: 'POST', body: data });
      form.reset(); toast('Contact add panniten.'); return loadContacts();
    }
    if (form.id === 'tripForm') {
      localStorage.setItem('uyir_trip', JSON.stringify(data));
      if (state.user) {
        await api('/api/trips', { method: 'POST', body: data });
        toast('Trip save aayiduchu. WhatsApp share pannunga.');
        loadTripsAndSos();
      } else toast('Trip phone-la save aayiduchu. WhatsApp share pannunga.');
      return refreshTripShare();
    }
    if (form.id === 'donorSearchForm') {
      const qs = new URLSearchParams();
      if (data.group) qs.set('group', data.group);
      if (data.area) qs.set('area', data.area);
      const { donors } = await api(`/api/donors?${qs}`);
      $('#donorResults').innerHTML = donors.length ? donors.map((d) => `
        <div class="list-item"><span class="badge blood">${esc(d.blood_group)}</span>
        <strong>${esc(d.name)}</strong> · ${esc(d.area)}${d.city ? `, ${esc(d.city)}` : ''}
        ${d.last_donation_date ? `<br>${esc(t('last_donation'))}: ${esc(d.last_donation_date)}` : ''}
        <br>${d.phone
          ? `<a class="btn small red" href="tel:${esc(d.phone)}">📞 ${esc(d.phone)}</a>
             <a class="btn small" target="_blank" rel="noopener" href="${esc(waLink('🩸 Vanakkam, enakku blood thevai. Neenga donor list-la irukinga. Pesalama?', d.phone))}">WhatsApp</a>`
          : `<span class="muted">🔒 ${esc(t('phone_hidden'))}</span>`}
        </div>`).join('')
        : `<p class="muted">${state.lang === 'en' ? 'No donors found. Try another area or post a request.' : 'Donor kedakala. Vera area try pannunga, illa request podunga.'}</p>`;
      return;
    }
    if (form.id === 'requestFilterForm') return loadRequests(data.group, data.area);
    if (form.id === 'requestForm') {
      data.units = Number(data.units);
      const { request } = await api('/api/blood-requests', { method: 'POST', body: data });
      form.reset(); toast('Blood request create aayiduchu.');
      loadRequests();
      window.open(waLink(requestShareText(request)), '_blank', 'noopener');
      return;
    }
    if (form.id === 'donorForm') {
      data.consent = form.querySelector('[name=consent]').checked;
      data.phone_visible = form.querySelector('[name=phone_visible]').checked;
      await api('/api/donor', { method: 'PUT', body: data });
      toast('Donor list-la add panniten. Nandri! 🩸');
      return;
    }
    if (form.id === 'moodForm') {
      if (!state.moodScore) { toast('Mudhal-la mood select pannunga.'); return; }
      const { support } = await api('/api/mood', {
        method: 'POST',
        body: { mood_score: state.moodScore, note: data.note, sleep_hours: data.sleep_hours },
      });
      form.reset();
      toast('Check-in save aayiduchu 💙');
      if (support) {
        $('#moodSupport').innerHTML = `<div class="warn">💙 ${esc(state.lang === 'en' ? support.message_en : support.message_tanglish)}<br>
          <a class="btn red block" href="tel:14416">📞 14416 Tele-MANAS</a>
          <a class="btn ghost block" href="tel:112">📞 112</a></div>`;
      }
      return loadMood();
    }
  } catch (err) { toast(err.message); }
});

(async function init() {
  render();
  try {
    const [data, me] = await Promise.all([api('/api/emergency'), api('/api/auth/me')]);
    state.data = data;
    state.user = me.user;
  } catch { /* offline: embedded fallback stays */ }
  render();
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('/sw.js').catch(() => { /* PWA optional */ });
  }
})();
