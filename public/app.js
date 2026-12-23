'use strict';
/* Uyir Nanban by CodeQor — Frontend (DESIGN.md "Uyir Night & Dawn").
   Guest emergency help needs NO login. 112 is static HTML first; this file
   enhances. Emergency data is embedded so it works offline / API-down.
   CSP: script-src/style-src 'self' — no inline handlers, no inline styles.
   Honest rules: tap-to-send only, one-time location only, no live tracking. */

/* ---------------- icons (inline SVG line icons, no emoji) ---------------- */
const ICON_PATHS = {
  shieldHeart: '<path d="M12 3l7 2.5V11c0 4.6-3 8.4-7 10-4-1.6-7-5.4-7-10V5.5L12 3z"/><path d="M12 17s-3.4-2.2-3.4-4.4c0-1.2.9-2.1 2-2.1.6 0 1.1.3 1.4.8.3-.5.8-.8 1.4-.8 1.1 0 2 .9 2 2.1C15.4 14.8 12 17 12 17z"/>',
  checkShield: '<path d="M12 3l7 2.5V11c0 4.6-3 8.4-7 10-4-1.6-7-5.4-7-10V5.5L12 3z"/><path d="M9 11.5l2 2 4-4.5"/>',
  shield: '<path d="M12 3l7 2.5V11c0 4.6-3 8.4-7 10-4-1.6-7-5.4-7-10V5.5L12 3z"/>',
  phone: '<path d="M5 4h4l1.5 4.5L8 10a12 12 0 0 0 6 6l1.5-2.5L20 15v4a2 2 0 0 1-2.2 2A17 17 0 0 1 3 6.2 2 2 0 0 1 5 4z"/>',
  siren: '<path d="M6 16v-4a6 6 0 0 1 12 0v4"/><path d="M4 16h16v3H4z"/><path d="M12 3v2M4.9 5.9l1.4 1.4M19.1 5.9l-1.4 1.4"/>',
  ambulance: '<path d="M3 7h11v9H3z"/><path d="M14 10h4l3 3v3h-7z"/><circle cx="7" cy="18" r="1.8"/><circle cx="17" cy="18" r="1.8"/><path d="M8.5 9.5v4M6.5 11.5h4"/>',
  carCrash: '<path d="M4 16l1.6-6A2 2 0 0 1 7.5 8.5h6A2 2 0 0 1 15.4 10L17 16"/><path d="M3 16h18v3h-2.5M3 19h2.5"/><circle cx="7.5" cy="19" r="1.7"/><circle cx="16.5" cy="19" r="1.7"/><path d="M18.5 4l1 2.2L21.7 7l-2.2.8-1 2.2-1-2.2L15.3 7l2.2-.8L18.5 4z"/>',
  flame: '<path d="M12 3s5.5 4.8 5.5 10a5.5 5.5 0 0 1-11 0c0-2 1-3.8 2.3-5.3.3 1.2 1 2.1 2 2.7C10.5 7.6 11 5 12 3z"/>',
  child: '<circle cx="12" cy="7" r="3.2"/><path d="M6 21c.8-3.6 3-5.4 6-5.4s5.2 1.8 6 5.4"/><path d="M9.5 7h.01M14.5 7h.01"/>',
  fraud: '<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10h18M7 15h4"/><path d="M16.5 15.5l3 3M19.5 15.5l-3 3"/>',
  heartPulse: '<path d="M12 20.5S4 15.5 4 9.8C4 7 6 5 8.4 5c1.5 0 2.9.8 3.6 2 .7-1.2 2.1-2 3.6-2C18 5 20 7 20 9.8c0 5.7-8 10.7-8 10.7z"/><path d="M6.5 12h3l1.3-2.6 2 4.4 1.3-1.8h3.4"/>',
  mapPin: '<path d="M12 21s-6.5-5.3-6.5-10.3A6.5 6.5 0 0 1 12 4a6.5 6.5 0 0 1 6.5 6.7C18.5 15.7 12 21 12 21z"/><circle cx="12" cy="10.5" r="2.3"/>',
  navigation: '<path d="M20 4L11 13"/><path d="M20 4l-6.5 16-2.5-7L4 10.5 20 4z"/>',
  hospital: '<path d="M5 21V5a1 1 0 0 1 1-1h8a1 1 0 0 1 1 1v16"/><path d="M15 10h3a1 1 0 0 1 1 1v10"/><path d="M3 21h18"/><path d="M10 7.5v5M7.5 10h5"/>',
  police: '<path d="M12 3l7 2.5V11c0 4.6-3 8.4-7 10-4-1.6-7-5.4-7-10V5.5L12 3z"/><path d="M12 8l1.1 2.3 2.5.3-1.8 1.7.5 2.5L12 13.6l-2.3 1.2.5-2.5-1.8-1.7 2.5-.3L12 8z"/>',
  droplet: '<path d="M12 3.5s6 6.6 6 11a6 6 0 0 1-12 0c0-4.4 6-11 6-11z"/>',
  pharmacy: '<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8v8M8 12h8"/>',
  moon: '<path d="M20 13.5A8.5 8.5 0 1 1 10.5 4a7 7 0 0 0 9.5 9.5z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M18.4 5.6L17 7M7 17l-1.4 1.4"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.7 3.8 9S14.5 18.4 12 21c-2.5-2.6-3.8-5.7-3.8-9S9.5 5.6 12 3z"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4.5 20.5c1.4-3.4 4.2-5 7.5-5s6.1 1.6 7.5 5"/>',
  users: '<circle cx="9" cy="8.5" r="3.5"/><path d="M2.5 20c1-3.2 3.4-4.8 6.5-4.8s5.5 1.6 6.5 4.8"/><path d="M16 5.6a3.5 3.5 0 0 1 0 5.9M18.6 15.6c1.5.7 2.5 2 3 4.4"/>',
  message: '<path d="M21 12a8 8 0 0 1-8 8c-1.4 0-2.8-.3-4-1L4 20l1.1-4.4A8 8 0 1 1 21 12z"/><path d="M8.5 11h7M8.5 14h4"/>',
  share: '<circle cx="6" cy="12" r="2.5"/><circle cx="17.5" cy="5.5" r="2.5"/><circle cx="17.5" cy="18.5" r="2.5"/><path d="M8.3 10.8l7-4M8.3 13.2l7 4"/>',
  copy: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15H4a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h9a1 1 0 0 1 1 1v1"/>',
  check: '<path d="M4.5 12.5l5 5L19.5 7"/>',
  alert: '<path d="M12 4L2.8 20h18.4L12 4z"/><path d="M12 10v4.5M12 17.4h.01"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.8h.01"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
  timer: '<circle cx="12" cy="13.5" r="7.5"/><path d="M12 9.5v4l2.8 1.8M9.5 3h5"/>',
  bell: '<path d="M6 16v-5a6 6 0 0 1 12 0v5l1.5 3h-15L6 16z"/><path d="M10 21a2.2 2.2 0 0 0 4 0"/>',
  bellOff: '<path d="M6 16v-5a6 6 0 0 1 10.5-4M18 11v5l1.5 3h-13"/><path d="M10 21a2.2 2.2 0 0 0 4 0"/><path d="M4 4l16 16"/>',
  wifiOff: '<path d="M3 3l18 18"/><path d="M8.5 16.5a5 5 0 0 1 7 0M5.5 13a10 10 0 0 1 3.2-2.2M12 20h.01M15.5 10.8A10 10 0 0 1 18.5 13"/>',
  download: '<path d="M12 4v11M7 11l5 5 5-5"/><path d="M4 20h16"/>',
  flag: '<path d="M5 21V4"/><path d="M5 4h12l-2.5 4L17 12H5"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M20.5 20.5L16 16"/>',
  x: '<path d="M5 5l14 14M19 5L5 19"/>',
  chevR: '<path d="M9 5l7 7-7 7"/>',
  arrowLeft: '<path d="M20 12H5M11 6l-6 6 6 6"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  trash: '<path d="M4 7h16M9 7V4h6v3M6.5 7l1 13h9l1-13"/><path d="M10 11v6M14 11v6"/>',
  edit: '<path d="M4 20h4L19.5 8.5a2.1 2.1 0 0 0-3-3L5 17v3z"/><path d="M14.5 6.5l3 3"/>',
  lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
  eyeOff: '<path d="M4 4l16 16"/><path d="M9.9 6.2A9.5 9.5 0 0 1 12 6c6 0 9.5 6 9.5 6a17 17 0 0 1-3 3.7M6 8.5A16.6 16.6 0 0 0 2.5 12S6 18 12 18c1.5 0 2.9-.4 4.1-1"/>',
  wind: '<path d="M3 8h9.5a2.5 2.5 0 1 0-2.4-3.2M3 12.5h14.5a2.5 2.5 0 1 1-2.4 3.2M3 17h7"/>',
  calendar: '<rect x="3.5" y="5" width="17" height="16" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  settings: '<path d="M5 7h9M18 7h1M5 17h3M12 17h7"/><circle cx="16" cy="7" r="2.2"/><circle cx="10" cy="17" r="2.2"/>',
  logout: '<path d="M14 4h5a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-5"/><path d="M4 12h11M11 7l5 5-5 5"/>',
  fileText: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 16h6"/>',
  thumbsUp: '<path d="M7 11v9H4v-9h3z"/><path d="M7 11l4.5-7c1.8 0 3 1.3 2.8 3.1L13.8 10H20a1.5 1.5 0 0 1 1.5 1.9l-1.2 6.4A2 2 0 0 1 18.3 20H7"/>',
  home: '<path d="M4 11l8-7 8 7"/><path d="M6 9.5V20h12V9.5"/><path d="M10 20v-5h4v5"/>',
  refresh: '<path d="M20 12a8 8 0 1 1-2.3-5.7"/><path d="M20 3v5h-5"/>',
};
const icon = (name) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON_PATHS[name] || ICON_PATHS.info}</svg>`;
/* Mood faces: simple line faces, mouth arc varies (never emoji). */
const MOOD_FACES = [
  '<circle cx="12" cy="12" r="9"/><path d="M8.5 16.5c1-1.4 2.2-2 3.5-2s2.5.6 3.5 2"/><path d="M8.5 9.5h.01M15.5 9.5h.01"/><path d="M7 7l2.5 1.2M17 7l-2.5 1.2"/>',
  '<circle cx="12" cy="12" r="9"/><path d="M8.8 16c1-.9 2-1.3 3.2-1.3s2.2.4 3.2 1.3"/><path d="M8.5 9.5h.01M15.5 9.5h.01"/>',
  '<circle cx="12" cy="12" r="9"/><path d="M8.8 15.2h6.4"/><path d="M8.5 9.5h.01M15.5 9.5h.01"/>',
  '<circle cx="12" cy="12" r="9"/><path d="M8.8 14.2c1 1.1 2 1.6 3.2 1.6s2.2-.5 3.2-1.6"/><path d="M8.5 9.5h.01M15.5 9.5h.01"/>',
  '<circle cx="12" cy="12" r="9"/><path d="M8 13.8c1.2 1.8 2.5 2.6 4 2.6s2.8-.8 4-2.6"/><path d="M7.8 9.8c.5-.6 1.3-.6 1.8 0M14.4 9.8c.5-.6 1.3-.6 1.8 0"/>',
];
const moodFace = (i) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${MOOD_FACES[i]}</svg>`;

/* ---------------- embedded emergency data (offline-safe) ---------------- */
const EMBEDDED = {
  numbers: [
    { number: '112', tanglish: 'Police / Fire / Ambulance — ellame orey number', en: 'Police / Fire / Ambulance — one number for all' },
    { number: '108', tanglish: 'Ambulance (accident / uyir aabathu)', en: 'Ambulance (accident / life threat)' },
    { number: '181', tanglish: 'Women Helpline — pengaluku aabathu / thunpuruthal', en: 'Women Helpline — danger or harassment' },
    { number: '1098', tanglish: 'Child Helpline — kuzhandhaiku aabathu', en: 'Child Helpline — child in danger' },
    { number: '1930', tanglish: 'Cyber fraud — online-la panam poachuna udane', en: 'Cyber fraud — money lost online, call at once' },
    { number: '14416', tanglish: 'Tele-MANAS — manasu kashtam, stress, thanimai', en: 'Tele-MANAS — mental distress, stress, loneliness' },
  ],
  situations: [
    { id: 'accident', icon: 'carCrash', short_t: 'Road accident', short_e: 'Road accident',
      title_t: 'Road accident / yaaravadhu adi pattutaanga', title_e: 'Road accident / someone is injured',
      number: '112', also: '108',
      say_t: '"Sir/Madam, road accident aayiduchu. Naan [place / landmark] kitta iruken. [Evlo per] adi pattirukaanga. Ambulance udane anuppunga."',
      say_e: '"There has been a road accident. I am near [place / landmark]. [Number] people are injured. Please send an ambulance at once."',
      steps_t: ['Mudhal-la 112 call pannunga. Place / landmark clear-a sollunga.', 'Road safe-a nu paarunga — vehicle varudha nu check panni, hazard light / warning vaikka sollunga.', 'Ratham adhigam varudhu-na clean thuni vachu azhuthi pidikkavum (pressure).', 'Kazhuthu / mudhugu adi sandhegam-na aala nagathadhinga (aabathu idathula irundha mattum nagathunga).', 'Moochu varala-na CPR start pannunga (Accident page-la timer iruku).', 'Ambulance varum varai pakkathula irunga.'],
      steps_e: ['Call 112 first. Say the place / landmark clearly.', 'Check road safety — watch for vehicles, use hazard lights / warning.', 'Heavy bleeding: press firmly with a clean cloth.', 'Suspected neck/back injury: do not move the person unless in danger.', 'No breathing: start CPR (timer on the Accident page).', 'Stay nearby until the ambulance arrives.'] },
    { id: 'women_danger', icon: 'shield', short_t: 'Women danger', short_e: 'Women in danger',
      title_t: 'Pengaluku aabathu / yaaravadhu follow pandraanga', title_e: 'Woman in danger / being followed',
      number: '112', also: '181',
      say_t: '"Sir/Madam, enakku aabathu. Naan [place] kitta iruken. Oru aalu enna follow pandraan / thunpuruthuraan. Police udane anuppunga."',
      say_e: '"I am in danger. I am near [place]. A man is following / harassing me. Please send police at once."',
      steps_t: ['Aabathu ippo irundha 112 call pannunga. Pesamudiyala-na call open-la veinga.', 'Makkal irukura idam / kadai / bus stop pakkam ponga.', 'Trusted person-ku location + vehicle number WhatsApp pannunga (Women Safe page).', 'Apram 181 Women Helpline-la complaint / help kelunga.'],
      steps_e: ['If danger is now, call 112. If you cannot speak, keep the call open.', 'Move towards people / a shop / bus stop.', 'WhatsApp your location + vehicle number to a trusted person (Women Safe page).', 'Then call 181 Women Helpline for complaint / support.'] },
    { id: 'fire', icon: 'flame', short_t: 'Fire / gas leak', short_e: 'Fire / gas leak',
      title_t: 'Fire / gas leak', title_e: 'Fire / gas leak', number: '112', also: null,
      say_t: '"Sir/Madam, [place]-la fire / gas leak. Makkal ulla irukaanga / veliya vandhutaanga. Fire service udane anuppunga."',
      say_e: '"There is a fire / gas leak at [place]. People are inside / have come out. Please send the fire service at once."',
      steps_t: ['Ellarum veliya ponga. Lift use pannadhinga.', 'Gas smell vandha switch on/off pannadhinga, veliya poi 112 call pannunga.', 'Porul edukka thirumba ulla pogadhinga.'],
      steps_e: ['Everyone get out. Do not use the lift.', 'Gas smell: do not touch switches; go outside and call 112.', 'Do not go back inside for belongings.'] },
    { id: 'child', icon: 'child', short_t: 'Child in danger', short_e: 'Child in danger',
      title_t: 'Kuzhandhaiku aabathu / kaanom', title_e: 'Child in danger / missing',
      number: '1098', also: '112',
      say_t: '"Sir/Madam, oru kuzhandhaiku aabathu / kuzhandhai kaanom. Naan [place] kitta iruken. Kuzhandhai vayasu [x], [dress colour] potiruku."',
      say_e: '"A child is in danger / missing. I am near [place]. The child is [age], wearing [dress colour]."',
      steps_t: ['Kuzhandhai pakkathula safe-a irunga, thaniya vidathinga.', '1098 call pannunga; udane aabathu-na 112.', 'Kuzhandhai photo / dress details ready-a veinga.'],
      steps_e: ['Stay with the child safely; do not leave them alone.', 'Call 1098; if immediate danger, 112.', 'Keep the child photo / dress details ready.'] },
    { id: 'fraud', icon: 'fraud', short_t: 'Cyber fraud', short_e: 'Cyber fraud',
      title_t: 'Online fraud — panam poachu', title_e: 'Online fraud — money lost',
      number: '1930', also: null,
      say_t: '"Sir/Madam, online fraud-la en panam poachu. [Evlo] rupees, [time]-ku. Transaction freeze panna help pannunga."',
      say_e: '"I lost money in online fraud. [Amount] rupees at [time]. Please help freeze the transaction."',
      steps_t: ['Udane 1930 call pannunga — seekiram sonna freeze chance adhigam.', 'Bank-ku call panni account / UPI block sollunga.', 'OTP / PIN yaarkittayum solladhinga. Screenshot proof veinga.', 'cybercrime.gov.in-la complaint podunga.'],
      steps_e: ['Call 1930 at once — faster report, better freeze chance.', 'Call your bank and ask to block account / UPI.', 'Never share OTP / PIN. Keep screenshot proof.', 'File a complaint at cybercrime.gov.in.'] },
    { id: 'feeling_low', icon: 'heartPulse', short_t: 'Manasu kashtam', short_e: 'Feeling very low',
      title_t: 'Manasu romba kashtam / thaniya feel aagudhu', title_e: 'Feeling very low / lonely',
      number: '14416', also: '112',
      say_t: '"Hello, enakku manasu romba kashtama iruku. Konjam pesa mudiyuma? Naan thaniya feel pandren."',
      say_e: '"Hello, I am feeling very low. Can I talk for a while? I feel alone."',
      steps_t: ['Neenga thaniya illa. 14416 Tele-MANAS free, 24 hours, Tamil pesuvaanga.', 'Trusted friend / family / teacher orutharuku message pannunga (Manasu page-la ready text iruku).', 'Ungaluke aabathu seiya thonina udane 112 call pannunga, pakkathula irukavanga kitta sollunga.', 'Thanni kudinga, konjam veliya nadanga, inniki oru chinna task mattum paarunga.'],
      steps_e: ['You are not alone. 14416 Tele-MANAS is free, 24 hours.', 'Message a trusted friend / family / teacher (ready text on Manasu page).', 'If you feel you may harm yourself, call 112 at once and tell someone nearby.', 'Drink water, walk a little, take just one small task today.'] },
  ],
  accidentSteps: [
    { t: '112 call pannunga', e: 'Call 112', bt: 'Place / landmark, evlo per adi, enna aachu nu clear-a sollunga. Phone speaker-la vechu help pannunga.', be: 'Say place/landmark, how many injured, what happened. Keep phone on speaker while helping.' },
    { t: 'Scene safe aakkunga', e: 'Make the scene safe', bt: 'Vehicle varudha paarunga. Hazard light, warning triangle / thuni veinga. Neenga road naduvula nikkaadhinga.', be: 'Watch traffic. Hazard lights / warning. Do not stand in the middle of the road.' },
    { t: 'Response check', e: 'Check response', bt: 'Thol-la thatti koopidunga: "Hello, kekudha?" Response illa-na moochu varudha 10 seconds paarunga.', be: 'Tap shoulders and call out. No response: check breathing for 10 seconds.' },
    { t: 'Ratham stop pannunga', e: 'Stop bleeding', bt: 'Clean thuni / kai vachu kaayam mela azhuthi pidikkavum. Thuni full aana mela innoru thuni, keezha edukkathinga.', be: 'Press firmly on the wound with clean cloth/hand. If soaked, add another cloth on top; do not remove.' },
    { t: 'Nagathadhinga (caution)', e: 'Do not move (caution)', bt: 'Kazhuthu / mudhugu adi sandhegam-na aala nagathadhinga. Fire / vehicle aabathu irundha mattum safe idathuku nagathunga.', be: 'Suspected neck/back injury: do not move. Move only if fire/traffic danger.' },
    { t: 'CPR — moochu varala-na', e: 'CPR — if not breathing', bt: 'Nenju naduvula rendu kai vechu, nimishathuku 100-120 thadava, 5-6 cm azhuthunga. Keela timer use pannunga. Ambulance varum varai niruthadhinga.', be: 'Centre of chest, both hands, 100-120 per minute, 5-6 cm deep. Use the timer below. Continue until ambulance arrives.' },
    { t: 'Recovery position', e: 'Recovery position', bt: 'Moochu varudhu aana mayakkam-na, pakkavaatula padukka veinga (mudhugu adi sandhegam illana). Vaai clear-a veinga.', be: 'Breathing but unconscious: lay on side (if no spine injury suspected). Keep airway clear.' },
    { t: 'Hospital / family', e: 'Hospital / family', bt: 'Pakkathula hospital-ku ambulance-la anuppunga. Family number therindha call pannunga. Vehicle number photo edunga.', be: 'Send by ambulance to nearest hospital. Call family if known. Photograph vehicle number.' },
  ],
  rights: [
    { t: 'Good Samaritan sattam (Motor Vehicles Act Section 134A): accident-la help pannina ungaluku civil/criminal case varadhu.', e: 'Good Samaritan law (Motor Vehicles Act Section 134A): helping at an accident cannot bring a civil/criminal case on you.' },
    { t: 'Peru, phone number, address solla kattayam illa. Help pannitu neenga kelambalam.', e: 'You need not give name, phone or address. You may leave after helping.' },
    { t: 'Hospital ungalai niruthavo, panam kattavo solla mudiyaadhu.', e: 'Hospital cannot detain you or make you pay.' },
    { t: 'Cashless treatment scheme: road accident victims-ku first 7 days-la ₹1.5 lakh varai cashless treatment (police-ku 24 hours-la inform pannanum) — hospital-la kelunga.', e: 'Cashless treatment scheme: up to ₹1.5 lakh cashless treatment in first 7 days for road accident victims (police informed within 24 hours) — ask at hospital.' },
  ],
  dailyTasks: [
    { t: '10 nimisham veliya nadanga', e: 'Walk outside for 10 minutes' },
    { t: 'Oru friend-ku "eppadi iruka?" message pannunga', e: 'Message a friend: "how are you?"' },
    { t: 'Room / desk konjam clean pannunga', e: 'Clean your room / desk a little' },
    { t: 'Oru paatu full-a kelunga, phone pakkathula veinga', e: 'Listen to one full song, phone kept aside' },
    { t: 'Thanni nalla kudinga, oru pazham saapdunga', e: 'Drink water well, eat a fruit' },
    { t: 'Inniki nadandha oru nalla vishayam note pannunga', e: 'Note one good thing that happened today' },
    { t: '5 nimisham breathing exercise pannunga', e: 'Do the breathing exercise for 5 minutes' },
    { t: 'Amma/Appa/akka/anna orutharuku call pannunga', e: 'Call a family member' },
    { t: 'Padippu: 25 nimisham oru topic mattum, apram break', e: 'Study: one topic for 25 minutes, then a break' },
    { t: 'Seekiram thoonga try pannunga — phone 30 nimisham munnadi off', e: 'Try to sleep early — phone off 30 minutes before' },
  ],
  examTips: [
    { t: 'Periya syllabus-a chinna chinna topic-a pirichu, oru naal-ku 3 topic mattum plan pannunga.', e: 'Split the syllabus into small topics; plan only 3 topics a day.' },
    { t: '25 nimisham padippu + 5 nimisham break (Pomodoro). Break-la phone scroll pannadhinga, ezhundhu nadanga.', e: '25 minutes study + 5 minutes break. In the break, walk — do not scroll.' },
    { t: 'Thoongama padikkadhinga — 6-8 hours sleep memory-ku mukkiyam.', e: 'Do not study without sleep — 6-8 hours matters for memory.' },
    { t: 'Puriyala-na teacher / friend kitta kelunga. Kelvi kekuradhu weakness illa.', e: 'If you do not understand, ask a teacher/friend. Asking is not weakness.' },
    { t: 'Mark mattum unga value illa. Kashtama irundha trusted person kitta sollunga.', e: 'Marks are not your value. If it feels hard, tell a trusted person.' },
    { t: 'Exam munnadi naal pudhu topic start pannadhinga, revision + rest.', e: 'Day before exam: no new topics, revision + rest.' },
  ],
};
const BLOOD_GROUPS = ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'];

/* ---------------- state + storage ---------------- */
const store = {
  get(k, fallback) { try { const v = localStorage.getItem(k); return v == null ? fallback : JSON.parse(v); } catch { return fallback; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } },
  del(k) { try { localStorage.removeItem(k); } catch { /* ignore */ } },
};
const state = {
  lang: store.get('uyir_lang', 'tanglish') === 'en' ? 'en' : 'tanglish',
  user: null,
  route: 'home',
  routeParam: '',
  contacts: null,
  installPrompt: null,
  tripLocation: null,   // {lat,lng} one-time, only after user tap
  sosLocation: null,
  nearby: { category: 'hospital', coords: null, area: '', radiusKm: 5, status: 'idle' },
  moodScore: 0,
  bloodTab: 'board',
  adminTab: 'reports',
  feedbackCategory: 'problem',
};
const settings = Object.assign(
  { reduceMotion: false, cprVibrate: true },
  store.get('uyir_settings', {}),
);
const L = (tanglish, en) => (state.lang === 'en' ? en : tanglish);
const esc = (v) => String(v == null ? '' : v)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
const $ = (sel, root) => (root || document).querySelector(sel);
const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
const digits = (v) => String(v || '').replace(/\D/g, '');
const waLink = (text, phone) => `https://wa.me/${phone ? digits(phone) : ''}?text=${encodeURIComponent(text)}`;
const smsLink = (text, phone) => `sms:${phone ? digits(phone) : ''}?&body=${encodeURIComponent(text)}`;
const mapsPointLink = (lat, lng) => `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;

let toastTimer = null;
function toast(msg) {
  const el = $('#toast');
  el.textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.add('hidden'), 4500);
}

async function api(path, options = {}) {
  const res = await fetch(path, {
    method: options.method || 'GET',
    headers: options.body !== undefined ? { 'Content-Type': 'application/json' } : undefined,
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    credentials: 'same-origin',
  });
  let data = {};
  try { data = await res.json(); } catch { data = {}; }
  if (!res.ok) {
    const err = new Error(data.error || L('Problem aayiduchu. Thirumba try pannunga. Emergency-na 112 call pannunga.',
      'Something went wrong. Try again. In an emergency, call 112.'));
    err.status = res.status;
    throw err;
  }
  return data;
}
function formData(form) {
  const out = {};
  for (const [k, v] of new FormData(form).entries()) out[k] = typeof v === 'string' ? v.trim() : v;
  return out;
}
function setBusy(btn, busy, busyLabel) {
  if (!btn) return;
  if (busy) { btn.dataset.label = btn.innerHTML; btn.disabled = true; btn.textContent = busyLabel; }
  else { btn.disabled = false; if (btn.dataset.label) btn.innerHTML = btn.dataset.label; }
}
async function copyText(text, okMsg) {
  try { await navigator.clipboard.writeText(text); toast(okMsg || L('Copy panniten.', 'Copied.')); }
  catch { toast(L('Copy panna mudiyala. Text-a select panni copy pannunga.', 'Copy failed. Select the text and copy it.')); }
}
const groupOptions = (selected = '', anyLabel = '') =>
  `${anyLabel ? `<option value="">${esc(anyLabel)}</option>` : ''}` +
  BLOOD_GROUPS.map((g) => `<option value="${g}"${g === selected ? ' selected' : ''}>${g}</option>`).join('');
const fmtDateTime = (iso) => {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return String(iso);
  return d.toLocaleString(state.lang === 'en' ? 'en-IN' : 'ta-IN',
    { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
};
const fmtDate = (iso) => {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return String(iso);
  return d.toLocaleDateString(state.lang === 'en' ? 'en-IN' : 'ta-IN',
    { day: 'numeric', month: 'short', year: 'numeric' });
};
function skeletonCards(n = 3) {
  return `<div aria-busy="true" aria-label="${esc(L('Load aagudhu…', 'Loading…'))}">${
    Array.from({ length: n }, () => '<div class="skeleton"></div>').join('')}</div>`;
}
function emptyState(iconName, title, body, actionHtml = '') {
  return `<div class="empty-state">${icon(iconName)}<strong>${esc(title)}</strong><p>${esc(body)}</p>${actionHtml}</div>`;
}
function errorState(msg, retryId) {
  return `<div class="error-state">${icon('alert')}<strong>${esc(L('Load panna mudiyala', 'Could not load'))}</strong>
    <p>${esc(msg || L('Problem aayiduchu. Thirumba try pannunga.', 'Something went wrong. Try again.'))}</p>
    <p>${L('Emergency-na', 'In an emergency')} <a href="tel:112"><strong>112 ${L('call pannunga', 'call now')}</strong></a></p>
    ${retryId ? `<button type="button" class="btn ghost" id="${retryId}">${icon('refresh')} ${L('Thirumba try pannunga', 'Try again')}</button>` : ''}</div>`;
}
function loginPrompt(reason_t, reason_e) {
  return `<div class="card"><h3>${L('Indha feature-ku login venum', 'Login needed for this feature')}</h3>
    <p class="muted">${esc(L(reason_t, reason_e))}</p>
    <p class="small">${L('Emergency help-ku eppovum login thevai illa.', 'Emergency help never needs login.')}</p>
    <div class="btn-row"><a class="btn" href="#/account">${L('Login / Register', 'Login / Register')}</a>
    <a class="btn ghost" href="#/home">${L('Guest-a continue pannunga', 'Continue as guest')}</a></div></div>`;
}

/* Sheet / confirm dialog (focus trap-lite, Esc + backdrop close, focus return) */
let sheetReturnFocus = null;
function openSheet(html, label) {
  sheetReturnFocus = document.activeElement;
  const root = $('#sheetRoot');
  root.innerHTML = `<div class="sheet-backdrop" data-sheet-backdrop>
    <div class="sheet" role="dialog" aria-modal="true" aria-label="${esc(label || '')}">
      <div class="sheet-handle" aria-hidden="true"></div>${html}</div></div>`;
  const first = $('.sheet button, .sheet input, .sheet select, .sheet textarea, .sheet a', root);
  if (first) first.focus();
}
function closeSheet() {
  $('#sheetRoot').innerHTML = '';
  if (sheetReturnFocus && sheetReturnFocus.focus) sheetReturnFocus.focus();
  sheetReturnFocus = null;
}
function confirmSheet({ title, body, confirmLabel, danger = true }) {
  return new Promise((resolve) => {
    openSheet(`<h2>${esc(title)}</h2><p class="muted">${esc(body)}</p>
      <div class="btn-row">
        <button type="button" class="btn ghost" data-confirm="no">${L('Vendam, cancel', 'No, cancel')}</button>
        <button type="button" class="btn ${danger ? 'sos' : ''}" data-confirm="yes">${esc(confirmLabel)}</button>
      </div>`, title);
    const root = $('#sheetRoot');
    const done = (v) => { root.removeEventListener('click', onClick); closeSheet(); resolve(v); };
    const onClick = (ev) => {
      const b = ev.target.closest('[data-confirm]');
      if (b) done(b.dataset.confirm === 'yes');
      else if (ev.target.closest('[data-sheet-backdrop]') === ev.target) done(false);
    };
    root.addEventListener('click', onClick);
    const cancel = $('[data-confirm="no"]', root);
    if (cancel) cancel.focus(); // cancel is default focus (DESIGN §7)
  });
}

/* One-time location — ONLY called from a user tap. Never stored server-side. */
function getLocationOnce(onOk, onFail) {
  if (!navigator.geolocation) { onFail('unsupported'); return; }
  navigator.geolocation.getCurrentPosition(
    (pos) => onOk({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
    (err) => onFail(err && err.code === 1 ? 'denied' : 'unavailable'),
    { enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 },
  );
}
function locationStatusHtml(loc, idPrefix) {
  if (loc) {
    return `${icon('mapPin')} ${L('Location attach aayiduchu', 'Location attached')}:
      <a href="${mapsPointLink(loc.lat, loc.lng)}" target="_blank" rel="noopener">${loc.lat.toFixed(5)}, ${loc.lng.toFixed(5)}</a>
      <button type="button" class="btn ghost small" id="${idPrefix}LocRemove">${L('Remove', 'Remove')}</button>
      <br><small>${L('Indha nimisham location mattum. Live tracking illa.', 'One-time location only. No live tracking.')}</small>`;
  }
  return `${L('Location innum attach pannala.', 'Location not attached yet.')}
    <small>${L('Tap panna mattum ketkum. Indha nimisham location mattum, live tracking illa.',
      'Asked only when you tap. One-time location only, no live tracking.')}</small>`;
}

/* ---------------- theme / language / chrome ---------------- */
function currentTheme() {
  const saved = store.get('uyir_theme', null);
  if (saved === 'dark' || saved === 'light') return saved;
  return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}
function applyTheme(theme, persist) {
  document.documentElement.setAttribute('data-theme', theme);
  if (persist) store.set('uyir_theme', theme);
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', theme === 'dark' ? '#0D0B1E' : '#F6F5FB');
  $('#themeIcon').innerHTML = icon(theme === 'dark' ? 'sun' : 'moon');
  $('#themeLabel').textContent = theme === 'dark' ? 'Light' : 'Dark';
  $('#themeToggle').setAttribute('aria-label', theme === 'dark' ? 'Light mode' : 'Dark mode');
}
function applyMotionSetting() {
  if (settings.reduceMotion) document.documentElement.setAttribute('data-motion', 'reduce');
  else document.documentElement.removeAttribute('data-motion');
}
const reducedMotion = () => settings.reduceMotion ||
  (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
const NAV_LABELS = {
  home: ['Home', 'Home'], nearby: ['Nearby', 'Nearby'], blood: ['Blood', 'Blood'],
  manasu: ['Manasu', 'Manasu'], account: ['Account', 'Account'],
};
function applyChrome() {
  document.documentElement.lang = state.lang === 'en' ? 'en' : 'ta';
  $('#langLabel').textContent = state.lang === 'en' ? 'Tanglish' : 'English';
  $('#accountLabel').textContent = state.user ? state.user.name.split(' ')[0] : 'Login';
  $$('[data-nav-label]').forEach((el) => {
    const pair = NAV_LABELS[el.dataset.navLabel];
    if (pair) el.textContent = L(pair[0], pair[1]);
  });
  $('#offlineText').textContent = L('Offline irukinga. Emergency numbers & accident steps work aagum.',
    'You are offline. Emergency numbers and accident steps still work.');
  $('#footerDisclaimer').innerHTML =
    `${L('Uyir Nanban by CodeQor — help tool. Government app illa. Aabathu-na mudhal-la',
      'Uyir Nanban by CodeQor — a help tool. Not a government app. In danger, first')}
     <a href="tel:112">112</a> ${L('call pannunga. Idhu medical / legal advice illa.',
      'call. This is not medical / legal advice.')}`;
  updateNavActive();
}
function updateNavActive() {
  const map = { home: 'home', situation: 'home', accident: 'home', women: 'home', 'sos-builder': 'home',
    nearby: 'nearby', blood: 'blood', manasu: 'manasu', account: 'account', admin: 'account' };
  const active = map[state.route] || '';
  $$('.bottomnav [data-route], .desktopnav [data-route]').forEach((a) => {
    const on = a.dataset.route === state.route ||
      (a.closest('.bottomnav') && a.dataset.route === active);
    a.classList.toggle('active', !!on);
    if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  });
  // SOS pill everywhere except Home (hero is the SOS there)
  $('#sosPill').classList.toggle('hidden', state.route === 'home');
}
function updateOfflineBanner() {
  $('#offlineBanner').classList.toggle('hidden', navigator.onLine || state.offlineDismissed);
}

/* ---------------- Home ---------------- */
function sosHeroHtml() {
  return `<p class="guest-strip">${icon('checkShield')}<span>${
    L('Login thevai illa. Emergency help ellarukum, eppovum.',
      'No login needed. Emergency help is for everyone, always.')}</span></p>
  <a class="sos-hero" href="tel:112" aria-label="${esc(L('112 call pannunga — Police, Fire, Ambulance', 'Call 112 — Police, Fire, Ambulance'))}">
    <span class="sos-hero-main">
      <span class="sos-eyebrow">${L('AABATHU-NA', 'IN DANGER')}</span>
      <span class="sos-number">112</span>
      <span class="sos-label">${L('Police / Fire / Ambulance — tap panni call pannunga',
        'Police / Fire / Ambulance — tap to call')}</span>
    </span>
    <span class="sos-phone" aria-hidden="true">${icon('phone')}</span>
  </a>
  <p class="sos-micro">${L('112 dhaan mudhal number. Call free, 24 hours.',
    '112 is the first number. Free, 24 hours.')}</p>`;
}
function callCardsHtml(exclude112 = true) {
  const nums = EMBEDDED.numbers.filter((n) => !exclude112 || n.number !== '112');
  return `<div class="call-grid">${nums.map((n) => `
    <a class="call-card" href="tel:${n.number}" aria-label="${n.number} — ${esc(L(n.tanglish, n.en))}">
      <span class="call-num">${n.number}</span>
      <span class="call-label">${esc(L(n.tanglish, n.en))}</span>
    </a>`).join('')}</div>`;
}
function installCardHtml() {
  const dismissed = store.get('uyir_install_dismissed', 0);
  const installed = window.matchMedia && window.matchMedia('(display-mode: standalone)').matches;
  if (installed || (dismissed && Date.now() - dismissed < 30 * 24 * 3600 * 1000)) return '';
  return `<div class="card" id="installCard">
    <h3>${icon('download')} ${L('Phone-la install pannunga', 'Install on your phone')}</h3>
    <p class="muted">${L('Install panna home screen-la irundhu seekiram open aagum, offline-layum emergency numbers work aagum.',
      'Installed, it opens fast from your home screen and emergency numbers work offline.')}</p>
    <div class="btn-row"><a class="btn" href="#/install">${L('Install pannunga', 'Install')}</a>
    <button type="button" class="btn ghost" id="installDismiss">${L('Apram paakalaam', 'Later')}</button></div></div>`;
}
function viewHome() {
  return `<h1 class="visually-hidden" tabindex="-1">${L('Emergency help', 'Emergency help')}</h1>
  ${sosHeroHtml()}
  <h2>${L('Enna problem? Select pannunga', 'What is the problem? Select')}</h2>
  <div class="situation-grid">${EMBEDDED.situations.map((s) => `
    <a class="situation-tile" href="#/situation/${s.id}">${icon(s.icon)}
      <strong>${esc(L(s.short_t, s.short_e))}</strong>
      <small>${s.number}${s.also ? ` / ${s.also}` : ''}</small></a>`).join('')}
  </div>
  <h2>${L('Seekiram help', 'Quick help')}</h2>
  <div class="action-grid">
    <a class="action-tile" href="#/accident"><span class="tile-icon">${icon('ambulance')}</span>
      <span><strong>${L('Accident First Help', 'Accident First Help')}</strong>
      <small>${L('First 10 nimisham steps + CPR timer', 'First 10 minutes steps + CPR timer')}</small></span>
      <span class="chev">${icon('chevR')}</span></a>
    <a class="action-tile" href="#/women"><span class="tile-icon women">${icon('shield')}</span>
      <span><strong>${L('Women Safe Trip', 'Women Safe Trip')}</strong>
      <small>${L('Trip share, check-in timer, fake call', 'Trip share, check-in timer, fake call')}</small></span>
      <span class="chev">${icon('chevR')}</span></a>
    <a class="action-tile" href="#/nearby"><span class="tile-icon nearby">${icon('mapPin')}</span>
      <span><strong>${L('Nearby Help', 'Nearby Help')}</strong>
      <small>${L('Hospital, police, blood bank, pharmacy', 'Hospital, police, blood bank, pharmacy')}</small></span>
      <span class="chev">${icon('chevR')}</span></a>
    <a class="action-tile" href="#/sos-builder"><span class="tile-icon blood">${icon('siren')}</span>
      <span><strong>${L('SOS Message Builder', 'SOS Message Builder')}</strong>
      <small>${L('Help message ready panni WhatsApp / SMS', 'Build a help message for WhatsApp / SMS')}</small></span>
      <span class="chev">${icon('chevR')}</span></a>
  </div>
  <h2>${L('Mela numbers', 'More helplines')}</h2>
  ${callCardsHtml(true)}
  <div class="trust-strip">
    <p>${icon('info')} ${L('Government app illa, CodeQor oda help tool', 'Not a government app — a CodeQor help tool')}</p>
    <p>${icon('mapPin')} ${L('Location neenga tap panna mattum', 'Location only when you tap')}</p>
    <p>${icon('message')} ${L('Message neenga anuppina dhaan pogum', 'Messages go only when you send them')}</p>
  </div>
  <div class="btn-row">
    <a class="btn ghost small" href="#/privacy">Privacy</a>
    <a class="btn ghost small" href="#/about">${L('About CodeQor', 'About CodeQor')}</a>
    <a class="btn ghost small" href="#/feedback">Feedback</a>
  </div>
  ${installCardHtml()}`;
}
function bindHome() {
  const dismiss = $('#installDismiss');
  if (dismiss) dismiss.addEventListener('click', () => {
    store.set('uyir_install_dismissed', Date.now());
    const card = $('#installCard'); if (card) card.remove();
    toast(L('Sari, apram paakalaam. Footer-la Install link iruku.', 'Okay, later. The Install link stays in the footer.'));
  });
}

/* ---------------- Situation result ---------------- */
function viewSituation(id) {
  const s = EMBEDDED.situations.find((x) => x.id === id);
  if (!s) {
    return `<h1 tabindex="-1">${L('Page kedakala', 'Page not found')}</h1>
      ${emptyState('search', L('Indha situation illa', 'That situation does not exist'),
        L('Bayapadadhinga. Aabathu-na mudhal-la 112 call pannunga.', 'Do not worry. In danger, call 112 first.'),
        `<div class="btn-row"><a class="btn sos" href="tel:112">${icon('phone')} 112 ${L('call pannunga', 'call now')}</a>
         <a class="btn ghost" href="#/home">Home</a></div>`)}`;
  }
  const steps = L(s.steps_t, s.steps_e);
  const next = {
    accident: `<a class="btn" href="#/accident">${icon('heartPulse')} ${L('Accident steps + CPR timer', 'Accident steps + CPR timer')}</a>
               <a class="btn ghost" href="#/nearby">${L('Pakathula hospital', 'Hospital nearby')}</a>`,
    women_danger: `<a class="btn" href="#/women">${icon('shield')} Women Safe Trip</a>
               <a class="btn ghost" href="#/sos-builder">${L('SOS message ready pannunga', 'Build an SOS message')}</a>`,
    fire: `<a class="btn ghost" href="#/sos-builder">${L('SOS message ready pannunga', 'Build an SOS message')}</a>`,
    child: `<a class="btn ghost" href="#/nearby">${L('Pakathula police station', 'Police station nearby')}</a>`,
    fraud: `<div class="panel warn">${icon('alert')}<p>${L('1930-la udane call pannunga, bank-ku-um sollunga. OTP / PIN yaarkittayum solladhinga — bank-um kekkadhu.',
      'Call 1930 at once and tell your bank. Never share OTP / PIN — the bank will not ask.')}</p></div>`,
    feeling_low: `<a class="btn" href="#/manasu">${icon('wind')} ${L('Manasu — breathing + support', 'Manasu — breathing + support')}</a>`,
  }[s.id] || '';
  return `<p><a href="#/home">${icon('arrowLeft')} Home</a></p>
  <h1 tabindex="-1">${esc(L(s.title_t, s.title_e))}</h1>
  <p class="muted">${L('Bayapadadhinga. Mudhal-la call pannunga.', 'Do not panic. Call first.')}</p>
  <div class="btn-row">
    <a class="btn sos" href="tel:${s.number}">${icon('phone')} ${s.number} — ${L('Call pannunga', 'Call now')}</a>
    ${s.also ? `<a class="btn ghost" href="tel:${s.also}">${icon('phone')} ${s.also} ${L('call', 'call')}</a>` : ''}
  </div>
  <h2>${L('Phone-la enna pesanum', 'What to say on the phone')}</h2>
  <div class="script-card"><p id="sayScript">${esc(L(s.say_t, s.say_e))}</p>
    <button type="button" class="btn ghost small" id="copyScript">${icon('copy')} Copy</button></div>
  <h2>${L('First steps', 'First steps')}</h2>
  <p class="caption" id="stepProgress">0/${steps.length} ${L('mudinjudhu', 'done')}</p>
  <div class="progress" aria-hidden="true"><i id="stepBar"></i></div>
  <div class="step-list">${steps.map((step, i) => `
    <button type="button" class="step-row" data-step="${i}" aria-pressed="false">
      <span class="step-box">${icon('check')}</span><span><strong>${i + 1}.</strong> ${esc(step)}</span>
    </button>`).join('')}</div>
  <div class="btn-row">${next}</div>
  <p class="small muted">${L('Idhu general information mattum. Aabathu perusu-na 112 dhaan mudhal number.',
    'This is general information only. In serious danger, 112 is the first number.')}</p>`;
}
function bindStepChecklist(total) {
  const done = new Set();
  $$('[data-step]').forEach((row) => row.addEventListener('click', () => {
    const i = row.dataset.step;
    if (done.has(i)) done.delete(i); else done.add(i);
    row.classList.toggle('done', done.has(i));
    row.setAttribute('aria-pressed', String(done.has(i)));
    const bar = $('#stepBar'); const label = $('#stepProgress');
    if (bar) bar.style.width = `${total ? (done.size / total) * 100 : 0}%`;
    if (label) label.textContent = `${done.size}/${total} ${L('mudinjudhu', 'done')}`;
  }));
}
function bindSituation(id) {
  const s = EMBEDDED.situations.find((x) => x.id === id);
  if (!s) return;
  bindStepChecklist(L(s.steps_t, s.steps_e).length);
  const copy = $('#copyScript');
  if (copy) copy.addEventListener('click', () => copyText(L(s.say_t, s.say_e)));
}

/* ---------------- Accident + CPR ---------------- */
let cpr = { timer: null, startedAt: 0, beats: 0 };
function stopCpr(announce) {
  if (cpr.timer) { clearInterval(cpr.timer); cpr.timer = null; }
  const btn = $('#cprToggle');
  if (btn) { btn.textContent = L('CPR Start pannunga', 'Start CPR'); btn.classList.add('sos'); }
  if (announce) toast(L('CPR timer niruthitten.', 'CPR timer stopped.'));
}
function viewAccident() {
  const steps = EMBEDDED.accidentSteps;
  return `<h1 tabindex="-1">${L('Accident — First 10 Nimisham', 'Accident — First 10 Minutes')}</h1>
  <div class="panel warn">${icon('alert')}<p>${L('Idhu general information mattum. Mudhal-la 112 call pannunga. Idhu medical advice illa.',
    'This is general information only. Call 112 first. This is not medical advice.')}</p></div>
  <div class="btn-row">
    <a class="btn sos" href="tel:112">${icon('phone')} 112 — ${L('Call pannunga', 'Call now')}</a>
    <a class="btn ghost" href="tel:108">${icon('ambulance')} 108 Ambulance</a>
  </div>
  <h2>${L('Enna pannanum — order-la', 'What to do — in order')}</h2>
  <p class="caption" id="stepProgress">0/${steps.length} ${L('mudinjudhu', 'done')}</p>
  <div class="progress" aria-hidden="true"><i id="stepBar"></i></div>
  <div class="step-list">${steps.map((s, i) => `
    <button type="button" class="step-row" data-step="${i}" aria-pressed="false">
      <span class="step-box">${icon('check')}</span>
      <span><strong>${i + 1}. ${esc(L(s.t, s.e))}</strong><br><span class="muted">${esc(L(s.bt, s.be))}</span></span>
    </button>`).join('')}</div>

  <div class="card" id="cprCard">
    <h2>${icon('heartPulse')} ${L('CPR Timer — nimishathuku 110 beat', 'CPR Timer — 110 beats a minute')}</h2>
    <p class="muted">${L('Moochu varala-na mattum. Nenju naduvula azhuthunga, beat-ku oru compression. 30 mudinjudhuna moochu check / aal maathunga.',
      'Only if not breathing. Press centre of chest, one compression per beat. At 30, check breathing / swap person.')}</p>
    <div class="beat-circle" id="cprBeat" aria-hidden="true"><span>${icon('heartPulse')}<br>
      <span class="beat-count" id="cprCount">0</span></span></div>
    <p class="timer-display" id="cprTime" aria-hidden="true">0:00</p>
    <p class="center muted" id="cprCycles">${L('Cycles (30 compression): 0', 'Cycles (30 compressions): 0')}</p>
    <p class="center" id="cprCue" role="status"></p>
    <button type="button" class="btn sos block" id="cprToggle">${L('CPR Start pannunga', 'Start CPR')}</button>
    <div class="switch-row"><span class="switch-text"><strong>${L('Vibrate', 'Vibrate')}</strong>
      <small>${L('Ovvoru beat-kum phone vibrate aagum', 'Phone vibrates on every beat')}</small></span>
      <button type="button" class="switch" id="cprVibrateSwitch" role="switch"
        aria-checked="${settings.cprVibrate}" aria-label="${esc(L('CPR vibration', 'CPR vibration'))}"></button></div>
  </div>

  <div class="card"><h2>${L('Pannunga / Pannadhinga', 'Do / Do not')}</h2>
    <div class="do-dont">
      <div class="do"><h3>${L('Pannunga', 'Do')}</h3><ul>
        <li>${icon('check')}<span>${L('Ratham varudhu-na azhuthi pidikkavum', 'Press firmly on bleeding')}</span></li>
        <li>${icon('check')}<span>${L('Aala warm-a veinga (blanket / thuni)', 'Keep the person warm')}</span></li>
        <li>${icon('check')}<span>${L('Vehicle number note / photo edunga', 'Note / photograph the vehicle number')}</span></li>
      </ul></div>
      <div class="dont"><h3>${L('Pannadhinga', 'Do not')}</h3><ul>
        <li>${icon('x')}<span>${L('Thanni / saapadu kudukaadhinga', 'Do not give water / food')}</span></li>
        <li>${icon('x')}<span>${L('Helmet force panni edukkaadhinga', 'Do not force-remove a helmet')}</span></li>
        <li>${icon('x')}<span>${L('Crowd video edukkaadhinga — help pannunga', 'Do not film — help instead')}</span></li>
      </ul></div>
    </div></div>

  <div class="card"><h2>${icon('checkShield')} ${L('Help pannina ungaluku prachanai varadhu', 'Helping will not get you in trouble')}</h2>
    <ul>${EMBEDDED.rights.map((r) => `<li>${esc(L(r.t, r.e))}</li>`).join('')}</ul>
    <p class="small muted">${L('Idhu general information, legal advice illa.', 'General information, not legal advice.')}</p></div>
  <div class="btn-row"><a class="btn ghost" href="#/nearby">${icon('hospital')} ${L('Pakathula hospital', 'Hospital nearby')}</a>
  <a class="btn ghost" href="#/sos-builder">${L('SOS message', 'SOS message')}</a></div>`;
}
function bindAccident() {
  bindStepChecklist(EMBEDDED.accidentSteps.length);
  const sw = $('#cprVibrateSwitch');
  if (sw) sw.addEventListener('click', () => {
    settings.cprVibrate = !settings.cprVibrate;
    store.set('uyir_settings', settings);
    sw.setAttribute('aria-checked', String(settings.cprVibrate));
  });
  const btn = $('#cprToggle');
  if (!btn) return;
  btn.addEventListener('click', () => {
    if (cpr.timer) { stopCpr(true); return; }
    cpr = { timer: null, startedAt: Date.now(), beats: 0 };
    btn.textContent = L('Niruthunga', 'Stop');
    btn.classList.remove('sos');
    const beatMs = Math.round(60000 / 110);
    const tick = () => {
      cpr.beats += 1;
      const beat = $('#cprBeat'); const count = $('#cprCount');
      const cycles = $('#cprCycles'); const time = $('#cprTime'); const cue = $('#cprCue');
      if (!beat) { stopCpr(false); return; }
      beat.classList.add('beat');
      setTimeout(() => beat.classList.remove('beat'), 150);
      if (settings.cprVibrate && navigator.vibrate) navigator.vibrate(30);
      if (count) count.textContent = String(cpr.beats % 30 === 0 ? 30 : cpr.beats % 30);
      const secs = Math.floor((Date.now() - cpr.startedAt) / 1000);
      if (time) time.textContent = `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`;
      if (cycles) cycles.textContent = `${L('Cycles (30 compression)', 'Cycles (30 compressions)')}: ${Math.floor(cpr.beats / 30)}`;
      if (cue && cpr.beats % 30 === 0) {
        cue.textContent = L('30 mudinjudhu — moochu check pannunga / person maathunga. Apram continue pannunga.',
          '30 done — check breathing / swap person. Then continue.');
      }
    };
    tick();
    cpr.timer = setInterval(tick, beatMs);
    toast(L('CPR start aayiduchu. Beat-ku azhuthunga.', 'CPR started. Press on every beat.'));
  });
}

/* ---------------- check-in timer (persisted, honest tap-to-send) ---------------- */
let checkinTick = null;
const checkinState = () => store.get('uyir_checkin', null); // {endAt, startedAt, label}
function fmtCountdown(ms) {
  const s = Math.max(0, Math.ceil(ms / 1000));
  const h = Math.floor(s / 3600); const m = Math.floor((s % 3600) / 60); const sec = s % 60;
  return h > 0 ? `${h}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`
    : `${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
}
function notifyLocal(title, body, url) {
  try {
    if (!('Notification' in window) || Notification.permission !== 'granted') return;
    if (navigator.serviceWorker && navigator.serviceWorker.ready) {
      navigator.serviceWorker.ready.then((reg) => reg.showNotification(title,
        { body, icon: '/icon.svg', badge: '/icon.svg', data: { url: url || '/#/home' } })).catch(() => {});
    } else {
      new Notification(title, { body, icon: '/icon.svg' });
    }
  } catch { /* notifications are best-effort, never block */ }
}
function updateCheckinPill() {
  const pill = $('#checkinPill');
  const c = checkinState();
  if (!c || state.route === 'women') { pill.classList.add('hidden'); return; }
  const left = c.endAt - Date.now();
  pill.classList.remove('hidden');
  pill.classList.toggle('overdue', left <= 0);
  pill.innerHTML = `${icon('clock')} <span>${left <= 0
    ? L('Check-in time mudinjudhu', 'Check-in overdue')
    : `${L('Check-in', 'Check-in')} ${fmtCountdown(left)}`}</span>`;
}
function startCheckinTicker() {
  if (checkinTick) return;
  checkinTick = setInterval(() => {
    updateCheckinPill();
    const c = checkinState();
    if (c && !c.notified && Date.now() >= c.endAt) {
      c.notified = true; store.set('uyir_checkin', c);
      notifyLocal(L('Check-in time mudinjudhu. Neenga safe-a?', 'Check-in time is over. Are you safe?'),
        L('Ungaluku mattum reminder. Trusted person-ku neenga dhaan message anuppanum.',
          'Reminder for you only. You must message your trusted person yourself.'), '/#/women');
      if (state.route === 'women') render(false);
    }
    const el = $('#checkinCountdown');
    if (el && c) el.textContent = fmtCountdown(c.endAt - Date.now());
    const bar = $('#checkinBar');
    if (bar && c && c.endAt > c.startedAt) {
      const pct = Math.min(100, Math.max(0, ((Date.now() - c.startedAt) / (c.endAt - c.startedAt)) * 100));
      bar.style.width = `${pct}%`;
    }
  }, 1000);
}

/* ---------------- Women Safe Trip ---------------- */
function tripMessageFromForm() {
  const f = $('#tripForm');
  const d = f ? formData(f) : {};
  const lines = [
    L('En trip details (Uyir Nanban):', 'My trip details (Uyir Nanban):'),
    `${L('Enga irundhu', 'From')}: ${d.from_place || '-'}`,
    `${L('Enga poren', 'To')}: ${d.to_place || '-'}`,
  ];
  if (d.vehicle_number) lines.push(`${L('Vehicle number', 'Vehicle number')}: ${d.vehicle_number.toUpperCase()}`);
  if (d.note) lines.push(`${L('Note', 'Note')}: ${d.note}`);
  if (d.expected_time) lines.push(`${L('Reach aagura time', 'Expected reach time')}: ${d.expected_time}`);
  if (state.tripLocation) {
    lines.push(`${L('En location (indha nimisham mattum)', 'My location (one-time only)')}: ${mapsPointLink(state.tripLocation.lat, state.tripLocation.lng)}`);
  }
  lines.push(L('Reach aana apram message pandren. Reply varala-na call pannunga. Aabathu-na 112.',
    'I will message when I reach. If no reply, please call me. Emergency: 112.'));
  return lines.join('\n');
}
function checkinCardHtml() {
  const c = checkinState();
  if (c && Date.now() >= c.endAt) {
    return `<div class="checkin-overdue" role="alert">
      <h2>${icon('alert')} ${L('Check-in time mudinjudhu. Neenga safe-a?', 'Check-in time is over. Are you safe?')}</h2>
      <p>${L('Ungaluku mattum reminder. Trusted person-ku app automatic-a alert anuppadhu — neenga dhaan message anuppanum.',
        'This reminder is for you only. The app does not alert contacts automatically — you must send the message.')}</p>
      <div class="btn-row">
        <button type="button" class="btn success" id="checkinSafe">${icon('check')} ${L('Naan safe', 'I am safe')}</button>
        <a class="btn sos" href="#/sos-builder">${L('Help venum — SOS anuppunga', 'I need help — send SOS')}</a>
        <a class="btn ghost" href="tel:112">112 ${L('call', 'call')}</a>
      </div></div>`;
  }
  if (c) {
    return `<div class="card"><h2>${icon('timer')} ${L('Check-in timer odudhu', 'Check-in timer running')}</h2>
      <p class="timer-display" id="checkinCountdown">${fmtCountdown(c.endAt - Date.now())}</p>
      <div class="progress" aria-hidden="true"><i id="checkinBar"></i></div>
      <p class="muted">${L('Reach aana apram check-in pannunga. Timer vera page ponaalum, app close panni open pannaalum continue aagum.',
        'Check in when you reach. The timer keeps running across screens and app restarts.')}</p>
      <div class="btn-row">
        <button type="button" class="btn success" id="checkinSafe">${icon('check')} ${L('Naan safe — reach aaiten', 'I am safe — reached')}</button>
        <button type="button" class="btn ghost" id="checkinExtend">+10 ${L('nimisham', 'min')}</button>
        <button type="button" class="btn danger-ghost" id="checkinCancel">${L('Timer cancel', 'Cancel timer')}</button>
      </div>
      <div id="safeShareBox"></div></div>`;
  }
  return `<div class="card"><h2>${icon('timer')} ${L('Check-in timer', 'Check-in timer')}</h2>
    <p class="muted">${L('Reach aagura time-ku timer veinga. Time mudinjudhuna ungaluku mattum reminder varum — trusted person-ku neenga dhaan message anuppanum. App automatic-a yaarkum alert anuppadhu.',
      'Set a timer for when you should reach. When it ends, only you get a reminder — you must message your trusted person. The app never alerts anyone automatically.')}</p>
    <div class="chip-row" role="group" aria-label="${esc(L('Duration', 'Duration'))}">
      ${[15, 30, 45, 60].map((m) => `<button type="button" class="chip" data-checkin-min="${m}" aria-pressed="${m === 30}">${m} ${L('nimisham', 'min')}</button>`).join('')}
    </div>
    <button type="button" class="btn block" id="checkinStart">${L('Timer start pannunga', 'Start timer')}</button></div>`;
}
function viewWomen() {
  const saved = store.get('uyir_trip', {});
  return `<h1 tabindex="-1">${L('Women Safe Trip', 'Women Safe Trip')}</h1>
  <p class="muted">${L('Trip details trusted person-ku share pannunga, check-in timer veinga. Login thevai illa.',
    'Share trip details with a trusted person and set a check-in timer. No login needed.')}</p>
  <div class="btn-row">
    <a class="btn sos" href="tel:112">${icon('phone')} 112 — ${L('Call pannunga', 'Call now')}</a>
    <a class="btn ghost" href="tel:181">${icon('phone')} 181 ${L('Women Helpline', 'Women Helpline')}</a>
  </div>

  <form class="card" id="tripForm">
    <h2>${icon('navigation')} ${L('Trip details', 'Trip details')}</h2>
    <label class="field">${L('Enga irundhu', 'From')}
      <input name="from_place" required maxlength="120" autocomplete="off"
        placeholder="${esc(L('e.g. Guindy bus stop', 'e.g. Guindy bus stop'))}" value="${esc(saved.from_place || '')}"></label>
    <label class="field">${L('Enga poringa', 'To')}
      <input name="to_place" required maxlength="120" autocomplete="off"
        placeholder="${esc(L('e.g. Veedu, Velachery', 'e.g. Home, Velachery'))}" value="${esc(saved.to_place || '')}"></label>
    <label class="field">${L('Vehicle number (optional)', 'Vehicle number (optional)')}
      <input name="vehicle_number" class="upper" maxlength="30" autocomplete="off"
        placeholder="TN 11 AB 1234" value="${esc(saved.vehicle_number || '')}"></label>
    <label class="field">${L('Note — driver / colour (optional)', 'Note — driver / colour (optional)')}
      <input name="note" maxlength="300" autocomplete="off" value="${esc(saved.note || '')}"></label>
    <label class="field">${L('Reach aagura time (optional)', 'Expected reach time (optional)')}
      <span class="helper">${L('Indha time check-in timer-kum use pannalam', 'This time can also set the check-in timer')}</span>
      <input name="expected_time" type="time" value="${esc(saved.expected_time || '')}"></label>
    <button type="button" class="btn ghost block" id="tripLocBtn">${icon('mapPin')}
      ${L('Location attach pannunga (tap panna mattum)', 'Attach location (only on tap)')}</button>
    <p class="small" id="tripLocStatus">${locationStatusHtml(state.tripLocation, 'trip')}</p>
    <div class="btn-row">
      <a class="btn" id="tripShare" target="_blank" rel="noopener" href="${waLink('')}">${icon('message')}
        ${L('WhatsApp-la share pannunga', 'Share on WhatsApp')}</a>
      <button type="submit" class="btn ghost">${icon('check')} ${L('Trip save pannunga', 'Save trip')}</button>
    </div>
    <p class="small muted">${L('Neenga WhatsApp-la Send tap panna dhaan message pogum. Live tracking illa. Indha nimisham location mattum.',
      'The message goes only when you tap Send in WhatsApp. No live tracking. One-time location only.')}
      ${state.user ? '' : L('Save panna trip indha phone-la mattum irukum.', 'A saved trip stays on this phone only.')}</p>
  </form>

  <div id="checkinBox">${checkinCardHtml()}</div>

  <div class="card"><h2>${icon('phone')} ${L('Fake call (safety tool)', 'Fake call (safety tool)')}</h2>
    <p class="muted">${L('Yaavadhu thollai panna, call vandha maari kaattum. Idhu safety tool mattum, real call illa.',
      'If someone is troubling you, this looks like an incoming call. Safety tool only, not a real call.')}</p>
    <label class="field">${L('Caller peru', 'Caller name')}
      <input id="fakeName" maxlength="40" value="Amma" autocomplete="off"></label>
    <div class="chip-row" role="group" aria-label="${esc(L('Delay', 'Delay'))}">
      <button type="button" class="chip" data-fake-delay="0" aria-pressed="true">${L('Udane', 'Now')}</button>
      <button type="button" class="chip" data-fake-delay="10" aria-pressed="false">10 sec</button>
      <button type="button" class="chip" data-fake-delay="30" aria-pressed="false">30 sec</button>
    </div>
    <button type="button" class="btn block" id="fakeCallStart">${L('Fake call start pannunga', 'Start fake call')}</button>
  </div>

  <div class="card"><h2>${icon('siren')} ${L('Silent SOS', 'Silent SOS')}</h2>
    <p class="muted">${L('Pesamudiyaadha situation-na, sound illama SOS message ready pannunga. Neenga WhatsApp / SMS-la Send tap panna dhaan pogum.',
      'If you cannot speak, prepare a silent SOS message. It goes only when you tap Send in WhatsApp / SMS.')}</p>
    <button type="button" class="btn sos block" id="silentSosBtn">${L('Silent SOS message ready pannunga', 'Prepare silent SOS message')}</button>
  </div>

  <h2>${icon('users')} ${L('SOS contacts', 'SOS contacts')}</h2>
  <div id="sosContacts">${state.user ? skeletonCards(1)
    : loginPrompt('Contacts save panna login venum, appo orey tap-la SOS anuppalam. Trip share, fake call, 112/181 ellame guest-a work aagum.',
        'Login to save contacts for one-tap SOS. Trip share, fake call and 112/181 all work as guest.')}</div>
  <h2>${L('Save panna trips', 'Saved trips')}</h2>
  <div id="tripList">${state.user ? skeletonCards(1)
    : `<p class="muted">${L('Guest trips indha phone-la mattum save aagum (mela form). Account trips-ku login pannunga.',
        'Guest trips save on this phone only (form above). Login for account trips.')}</p>`}</div>`;
}
function refreshTripShare() {
  const a = $('#tripShare');
  if (a) a.href = waLink(tripMessageFromForm());
}
async function loadWomenExtras() {
  if (!state.user) return;
  try {
    const [{ trips }, { contacts }] = await Promise.all([api('/api/trips'), api('/api/contacts')]);
    state.contacts = contacts;
    const sos = $('#sosContacts'); const list = $('#tripList');
    if (sos) {
      sos.innerHTML = contacts.length ? contacts.map((c) => `
        <div class="card list-card"><div class="row-top"><strong>${esc(c.name)}</strong>
          ${c.relation ? `<span class="badge">${esc(c.relation)}</span>` : ''}</div>
          <span class="muted">${esc(c.phone)}</span>
          <div class="actions">
            <a class="btn small sos" href="tel:${esc(digits(c.phone))}">${icon('phone')} Call</a>
            <a class="btn small" target="_blank" rel="noopener" href="${waLink(sosPresetText('danger'), c.phone)}">${icon('message')} WhatsApp SOS</a>
          </div></div>`).join('')
        : emptyState('users', L('Contacts innum illa', 'No contacts yet'),
          L('Trusted person add panna, orey tap-la SOS anuppalam.', 'Add a trusted person for one-tap SOS.'),
          `<a class="btn" href="#/account">${L('Contact add pannunga', 'Add a contact')}</a>`);
    }
    if (list) {
      list.innerHTML = trips.length ? trips.map((t) => `
        <div class="card list-card"><strong>${esc(t.from_place)} → ${esc(t.to_place)}</strong>
          <span class="muted small">${t.vehicle_number ? `${esc(t.vehicle_number)} · ` : ''}${esc(fmtDate(t.created_at))}</span>
          <div class="actions">
            <a class="btn small ghost" target="_blank" rel="noopener"
              href="${waLink(`${L('En trip', 'My trip')}: ${t.from_place} → ${t.to_place}${t.vehicle_number ? `, ${L('vehicle', 'vehicle')} ${t.vehicle_number}` : ''}. ${L('Aabathu-na 112.', 'Emergency: 112.')}`)}">
              ${icon('share')} ${L('Share again', 'Share again')}</a>
            <button type="button" class="btn small danger-ghost" data-del-trip="${esc(t.id)}">${icon('trash')} ${L('Delete', 'Delete')}</button>
          </div></div>`).join('')
        : emptyState('navigation', L('Save panna trip illa', 'No saved trips'),
          L('Mela form-la trip save pannunga.', 'Save a trip using the form above.'));
      $$('[data-del-trip]', list).forEach((b) => b.addEventListener('click', async () => {
        const ok = await confirmSheet({ title: L('Trip delete pannalama?', 'Delete this trip?'),
          body: L('Indha saved trip remove aayidum.', 'This saved trip will be removed.'),
          confirmLabel: L('Delete pannunga', 'Delete') });
        if (!ok) return;
        try { await api(`/api/trips/${encodeURIComponent(b.dataset.delTrip)}`, { method: 'DELETE' }); loadWomenExtras(); }
        catch (err) { toast(err.message); }
      }));
    }
  } catch (err) {
    const sos = $('#sosContacts');
    if (sos) sos.innerHTML = errorState(err.message, 'womenRetry');
    const retry = $('#womenRetry');
    if (retry) retry.addEventListener('click', loadWomenExtras);
  }
}
let selectedCheckinMin = 30;
let selectedFakeDelay = 0;
function bindWomen() {
  const form = $('#tripForm');
  if (form) {
    form.addEventListener('input', refreshTripShare);
    refreshTripShare();
    form.addEventListener('submit', async (ev) => {
      ev.preventDefault();
      const data = formData(form);
      store.set('uyir_trip', data);
      if (state.user) {
        try {
          await api('/api/trips', { method: 'POST', body: {
            from_place: data.from_place, to_place: data.to_place,
            vehicle_number: data.vehicle_number || '', note: data.note || '' } });
          toast(L('Trip account-la save panniten.', 'Trip saved to your account.'));
          loadWomenExtras();
        } catch (err) {
          toast(`${err.message} ${L('Phone-la save panniten.', 'Saved on this phone.')}`);
        }
      } else {
        toast(L('Trip indha phone-la save panniten.', 'Trip saved on this phone.'));
      }
    });
  }
  const locBtn = $('#tripLocBtn');
  if (locBtn) locBtn.addEventListener('click', () => {
    const status = $('#tripLocStatus');
    status.textContent = L('Location edukuren…', 'Getting location…');
    getLocationOnce((loc) => {
      state.tripLocation = loc;
      status.innerHTML = locationStatusHtml(loc, 'trip');
      bindLocRemove('trip', () => { state.tripLocation = null; refreshTripShare(); });
      refreshTripShare();
    }, (why) => {
      status.innerHTML = why === 'denied'
        ? L('Location permission varala. Paravala — location illamaalum trip share pannalam.',
            'Location permission denied. No problem — you can still share the trip without it.')
        : L('Location kedakala. Paravala — place peru type panni share pannunga.',
            'Location unavailable. No problem — type the place name and share.');
    });
  });
  if (state.tripLocation) bindLocRemove('trip', () => { state.tripLocation = null; refreshTripShare(); });

  $$('[data-checkin-min]').forEach((chip) => chip.addEventListener('click', () => {
    selectedCheckinMin = Number(chip.dataset.checkinMin);
    $$('[data-checkin-min]').forEach((c) => c.setAttribute('aria-pressed', String(c === chip)));
  }));
  const start = $('#checkinStart');
  if (start) start.addEventListener('click', () => {
    const now = Date.now();
    store.set('uyir_checkin', { startedAt: now, endAt: now + selectedCheckinMin * 60000, notified: false });
    toast(L(`Check-in timer start: ${selectedCheckinMin} nimisham. Reach aana apram "Naan safe" tap pannunga.`,
      `Check-in timer started: ${selectedCheckinMin} minutes. Tap "I am safe" when you reach.`));
    render(false);
  });
  const safe = $('#checkinSafe');
  if (safe) safe.addEventListener('click', () => {
    store.del('uyir_checkin');
    toast(L('Nalla vishayam — safe-a reach aaitinga.', 'Good — you reached safely.'));
    render(false);
    const box = $('#checkinBox');
    if (box) box.insertAdjacentHTML('beforeend',
      `<div class="card"><p>${L('Trusted person-ku "reach aaiten" sollalama?', 'Tell your trusted person you reached?')}</p>
       <a class="btn" target="_blank" rel="noopener" href="${waLink(L('Naan safe-a reach aaiten. Nandri!', 'I reached safely. Thank you!'))}">
       ${icon('message')} WhatsApp</a></div>`);
  });
  const extend = $('#checkinExtend');
  if (extend) extend.addEventListener('click', () => {
    const c = checkinState(); if (!c) return;
    c.endAt += 10 * 60000; c.notified = false; store.set('uyir_checkin', c);
    toast(L('+10 nimisham add panniten.', 'Added 10 minutes.'));
    render(false);
  });
  const cancel = $('#checkinCancel');
  if (cancel) cancel.addEventListener('click', async () => {
    const ok = await confirmSheet({ title: L('Timer cancel pannalama?', 'Cancel the timer?'),
      body: L('Check-in reminder varadhu.', 'No check-in reminder will come.'),
      confirmLabel: L('Cancel pannunga', 'Cancel timer') });
    if (ok) { store.del('uyir_checkin'); render(false); }
  });

  $$('[data-fake-delay]').forEach((chip) => chip.addEventListener('click', () => {
    selectedFakeDelay = Number(chip.dataset.fakeDelay);
    $$('[data-fake-delay]').forEach((c) => c.setAttribute('aria-pressed', String(c === chip)));
  }));
  const fakeBtn = $('#fakeCallStart');
  if (fakeBtn) fakeBtn.addEventListener('click', () => {
    if (selectedFakeDelay > 0) {
      toast(L(`${selectedFakeDelay} seconds-la fake call varum.`, `Fake call in ${selectedFakeDelay} seconds.`));
      setTimeout(showFakeCall, selectedFakeDelay * 1000);
    } else showFakeCall();
  });
  const silent = $('#silentSosBtn');
  if (silent) silent.addEventListener('click', () => {
    store.set('uyir_sos_draft', Object.assign(store.get('uyir_sos_draft', {}), { template: 'danger' }));
    location.hash = '#/sos-builder';
  });
  loadWomenExtras();
}
function bindLocRemove(prefix, onRemove) {
  const btn = $(`#${prefix}LocRemove`);
  if (btn) btn.addEventListener('click', () => {
    onRemove();
    const status = $(`#${prefix}LocStatus`);
    if (status) status.innerHTML = locationStatusHtml(null, prefix);
  });
}

/* Fake call overlay */
let fakeCallState = { timer: null, startedAt: 0, returnFocus: null };
function showFakeCall() {
  const name = ($('#fakeName') && $('#fakeName').value.trim()) || 'Amma';
  const box = $('#fakeCall');
  fakeCallState.returnFocus = document.activeElement;
  box.innerHTML = `<div>
      <div class="fc-avatar">${icon('user')}</div>
      <div class="fc-name">${esc(name)}</div>
      <div class="fc-status" id="fcStatus">${L('Call varudhu…', 'Incoming call…')}</div>
    </div>
    <div>
      <div class="fc-actions">
        <button type="button" class="fc-btn fc-decline" id="fcDecline" aria-label="${esc(L('Call cut pannunga', 'Decline call'))}">${icon('phone')}</button>
        <button type="button" class="fc-btn fc-accept" id="fcAccept" aria-label="${esc(L('Call edunga', 'Accept call'))}">${icon('phone')}</button>
      </div>
      <p class="fc-note">${L('Safety tool — real call illa', 'Safety tool — not a real call')}</p>
    </div>`;
  box.classList.remove('hidden');
  $('#sosPill').classList.add('hidden');
  if (navigator.vibrate) navigator.vibrate([400, 200, 400, 200, 400]);
  const decline = $('#fcDecline');
  if (decline) decline.focus();
  $('#fcAccept').addEventListener('click', () => {
    fakeCallState.startedAt = Date.now();
    $('#fcAccept').classList.add('hidden');
    const status = $('#fcStatus');
    fakeCallState.timer = setInterval(() => {
      const s = Math.floor((Date.now() - fakeCallState.startedAt) / 1000);
      if (status) status.textContent = `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
    }, 500);
    if (status) status.textContent = '00:00';
  });
  decline.addEventListener('click', hideFakeCall);
}
function hideFakeCall() {
  if (fakeCallState.timer) clearInterval(fakeCallState.timer);
  fakeCallState.timer = null;
  const box = $('#fakeCall');
  box.classList.add('hidden');
  box.innerHTML = '';
  if (navigator.vibrate) navigator.vibrate(0);
  updateNavActive();
  if (fakeCallState.returnFocus && fakeCallState.returnFocus.focus) fakeCallState.returnFocus.focus();
}

/* ---------------- SOS builder ---------------- */
const SOS_TEMPLATES = [
  { id: 'help', t: 'Enakku help venum', e: 'I need help' },
  { id: 'danger', t: 'Naan aabathula iruken', e: 'I am in danger' },
  { id: 'vehicle', t: 'Vehicle-la prachanai', e: 'Problem in the vehicle' },
  { id: 'accident', t: 'Accident aayiduchu', e: 'An accident happened' },
  { id: 'noreach', t: 'Reach aagala, call pannunga', e: 'I have not reached, please call' },
];
function sosPresetText(templateId) {
  const tpl = SOS_TEMPLATES.find((x) => x.id === templateId) || SOS_TEMPLATES[0];
  return `${L(tpl.t, tpl.e)}. ${L('Aabathu-na 112 call pannunga.', 'Emergency: call 112.')}`;
}
function sosMessageFromForm() {
  const draft = store.get('uyir_sos_draft', {});
  const tpl = SOS_TEMPLATES.find((x) => x.id === draft.template) || SOS_TEMPLATES[0];
  const lines = [`${L('SOS — Uyir Nanban', 'SOS — Uyir Nanban')}: ${L(tpl.t, tpl.e)}.`];
  if (draft.name) lines.push(`${L('Peru', 'Name')}: ${draft.name}`);
  if (draft.what) lines.push(`${L('Enna aachu', 'What happened')}: ${draft.what}`);
  if (draft.place) lines.push(`${L('Place / landmark', 'Place / landmark')}: ${draft.place}`);
  if (draft.vehicle) lines.push(`${L('Vehicle number', 'Vehicle number')}: ${draft.vehicle.toUpperCase()}`);
  if (state.sosLocation) {
    lines.push(`${L('En location (indha nimisham mattum)', 'My location (one-time only)')}: ${mapsPointLink(state.sosLocation.lat, state.sosLocation.lng)}`);
  }
  lines.push(L('Udane call pannunga. Aabathu perusu-na 112 call pannunga.',
    'Please call me at once. If serious, call 112.'));
  return lines.join('\n');
}
function viewSosBuilder() {
  const draft = store.get('uyir_sos_draft', {});
  if (!draft.template) draft.template = 'help';
  if (!draft.name && state.user) draft.name = state.user.name;
  return `<h1 tabindex="-1">${L('SOS Message Builder', 'SOS Message Builder')}</h1>
  <p class="muted">${L('20 seconds-la clear help message ready pannunga. App automatic-a message anuppadhu — neenga Send tap panna dhaan pogum.',
    'Build a clear help message in 20 seconds. The app never sends automatically — it goes only when you tap Send.')}</p>
  <div class="card">
    <h2>${L('Enna situation?', 'What is the situation?')}</h2>
    <div class="chip-row" role="group" aria-label="${esc(L('Template', 'Template'))}">
      ${SOS_TEMPLATES.map((tpl) => `<button type="button" class="chip" data-sos-template="${tpl.id}"
        aria-pressed="${draft.template === tpl.id}">${esc(L(tpl.t, tpl.e))}</button>`).join('')}
    </div>
    <form id="sosForm">
      <label class="field">${L('Unga peru', 'Your name')}
        <input name="name" maxlength="80" autocomplete="name" value="${esc(draft.name || '')}"></label>
      <label class="field">${L('Enna aachu (short-a)', 'What happened (short)')}
        <input name="what" maxlength="200" autocomplete="off" value="${esc(draft.what || '')}"
          placeholder="${esc(L('e.g. Oru aalu follow pandraan', 'e.g. A man is following me'))}"></label>
      <label class="field">${L('Place / landmark', 'Place / landmark')}
        <input name="place" maxlength="120" autocomplete="off" value="${esc(draft.place || '')}"></label>
      <label class="field">${L('Vehicle number (irundha)', 'Vehicle number (if any)')}
        <input name="vehicle" class="upper" maxlength="30" autocomplete="off" value="${esc(draft.vehicle || '')}"></label>
    </form>
    <button type="button" class="btn ghost block" id="sosLocBtn">${icon('mapPin')}
      ${L('Location attach pannunga (tap panna mattum)', 'Attach location (only on tap)')}</button>
    <p class="small" id="sosLocStatus">${locationStatusHtml(state.sosLocation, 'sos')}</p>
    <h2>${L('Message preview', 'Message preview')}</h2>
    <div class="preview-box" id="sosPreview" aria-live="polite"></div>
    <p class="caption"><span id="sosCharCount">0</span> ${L('letters', 'characters')}</p>
    <div class="btn-row">
      <button type="button" class="btn ghost" id="sosCopy">${icon('copy')} Copy</button>
      <button type="button" class="btn danger-ghost" id="sosClear">${L('Clear pannunga', 'Clear')}</button>
    </div>
  </div>
  <h2>${L('Yaarku anuppalam?', 'Who to send to?')}</h2>
  <div id="sosRecipients">${state.user ? skeletonCards(1) : `
    <div class="card"><div class="btn-row">
      <a class="btn" id="sosWaGeneric" target="_blank" rel="noopener" href="${waLink('')}">${icon('message')}
        ${L('WhatsApp-la yaarkavadhu anuppunga', 'Send to someone on WhatsApp')}</a>
      <a class="btn ghost" id="sosSmsGeneric" href="${smsLink('')}">${icon('message')} SMS</a>
    </div>
    <p class="small muted">${L('Contacts save panna login pannunga — appo orey tap-la anuppalam. Emergency help-ku login thevai illa.',
      'Login to save contacts for one-tap sending. Emergency help never needs login.')}
      <a href="#/account">Login</a></p></div>`}</div>
  <div class="sticky-actions">
    <a class="btn sos" href="tel:112">${icon('phone')} 112</a>
    <a class="btn" id="sosWaSticky" target="_blank" rel="noopener" href="${waLink('')}">${icon('message')} WhatsApp SOS</a>
  </div>
  <p class="small muted">${L('App automatic-a message anuppadhu. Neenga Send tap panna dhaan pogum. Aabathu perusu-na 112 call pannunga.',
    'The app never sends automatically. It goes only when you tap Send. If serious, call 112.')}</p>`;
}
function refreshSosPreview() {
  const msg = sosMessageFromForm();
  const preview = $('#sosPreview');
  if (preview) preview.textContent = msg;
  const count = $('#sosCharCount');
  if (count) count.textContent = String(msg.length);
  const wa = $('#sosWaGeneric'); if (wa) wa.href = waLink(msg);
  const sms = $('#sosSmsGeneric'); if (sms) sms.href = smsLink(msg);
  const sticky = $('#sosWaSticky'); if (sticky) sticky.href = waLink(msg);
  $$('[data-sos-wa]').forEach((a) => { a.href = waLink(msg, a.dataset.sosWa); });
  $$('[data-sos-sms]').forEach((a) => { a.href = smsLink(msg, a.dataset.sosSms); });
}
async function loadSosRecipients() {
  if (!state.user) return;
  const box = $('#sosRecipients');
  try {
    const { contacts } = await api('/api/contacts');
    state.contacts = contacts;
    if (!box) return;
    box.innerHTML = contacts.length ? contacts.map((c) => `
      <div class="card list-card"><div class="row-top"><strong>${esc(c.name)}</strong>
        ${c.relation ? `<span class="badge">${esc(c.relation)}</span>` : ''}</div>
        <span class="muted">${esc(c.phone)}</span>
        <div class="actions">
          <a class="btn small" target="_blank" rel="noopener" data-sos-wa="${esc(c.phone)}" href="${waLink(sosMessageFromForm(), c.phone)}">${icon('message')} WhatsApp</a>
          <a class="btn small ghost" data-sos-sms="${esc(c.phone)}" href="${smsLink(sosMessageFromForm(), c.phone)}">SMS</a>
          <a class="btn small sos" href="tel:${esc(digits(c.phone))}">${icon('phone')} Call</a>
        </div></div>`).join('')
      : emptyState('users', L('Contacts innum illa', 'No contacts yet'),
        L('Trusted person add pannunga, illa keela generic share use pannunga.', 'Add a trusted person, or use generic share below.'),
        `<div class="btn-row"><a class="btn" href="#/account">${L('Contact add pannunga', 'Add a contact')}</a>
         <a class="btn ghost" target="_blank" rel="noopener" href="${waLink(sosMessageFromForm())}">WhatsApp share</a></div>`);
    refreshSosPreview();
  } catch (err) {
    if (box) box.innerHTML = errorState(err.message, 'sosRetry');
    const retry = $('#sosRetry');
    if (retry) retry.addEventListener('click', loadSosRecipients);
  }
}
function bindSosBuilder() {
  const saveDraft = () => {
    const form = $('#sosForm');
    const data = form ? formData(form) : {};
    const prev = store.get('uyir_sos_draft', {});
    store.set('uyir_sos_draft', Object.assign(prev, data));
    refreshSosPreview();
  };
  $$('[data-sos-template]').forEach((chip) => chip.addEventListener('click', () => {
    const prev = store.get('uyir_sos_draft', {});
    prev.template = chip.dataset.sosTemplate;
    store.set('uyir_sos_draft', prev);
    $$('[data-sos-template]').forEach((c) => c.setAttribute('aria-pressed', String(c === chip)));
    refreshSosPreview();
  }));
  const form = $('#sosForm');
  if (form) form.addEventListener('input', saveDraft);
  const locBtn = $('#sosLocBtn');
  if (locBtn) locBtn.addEventListener('click', () => {
    const status = $('#sosLocStatus');
    status.textContent = L('Location edukuren…', 'Getting location…');
    getLocationOnce((loc) => {
      state.sosLocation = loc;
      status.innerHTML = locationStatusHtml(loc, 'sos');
      bindLocRemove('sos', () => { state.sosLocation = null; refreshSosPreview(); });
      refreshSosPreview();
    }, (why) => {
      status.innerHTML = why === 'denied'
        ? L('Location permission varala. Paravala — place peru type panni message anuppalam.',
            'Location permission denied. No problem — type the place name and send.')
        : L('Location kedakala. Paravala — place peru type pannunga.',
            'Location unavailable. No problem — type the place name.');
    });
  });
  if (state.sosLocation) bindLocRemove('sos', () => { state.sosLocation = null; refreshSosPreview(); });
  const copy = $('#sosCopy');
  if (copy) copy.addEventListener('click', () => copyText(sosMessageFromForm()));
  const clear = $('#sosClear');
  if (clear) clear.addEventListener('click', () => {
    store.del('uyir_sos_draft');
    state.sosLocation = null;
    render(false);
    toast(L('SOS draft clear panniten.', 'SOS draft cleared.'));
  });
  refreshSosPreview();
  loadSosRecipients();
}

/* ---------------- Nearby Help (free maps links, no paid key) ---------------- */
const NEARBY_CATS = [
  { id: 'hospital', icon: 'hospital', t: 'Hospital', e: 'Hospital', q: 'hospital' },
  { id: 'police', icon: 'police', t: 'Police station', e: 'Police station', q: 'police station' },
  { id: 'bloodbank', icon: 'droplet', t: 'Blood bank', e: 'Blood bank', q: 'blood bank' },
  { id: 'pharmacy', icon: 'pharmacy', t: 'Pharmacy / medical shop', e: 'Pharmacy', q: 'pharmacy medical shop' },
];
function nearbyLinks(cat) {
  const n = state.nearby;
  const where = n.coords ? `${n.coords.lat},${n.coords.lng}` : (n.area || '');
  const query = `${cat.q} near ${where}`.trim();
  return {
    google: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`,
    osm: `https://www.openstreetmap.org/search?query=${encodeURIComponent(query)}`,
  };
}
function nearbyCardsHtml() {
  const n = state.nearby;
  const ready = !!(n.coords || n.area);
  const cats = NEARBY_CATS.filter((c) => c.id === n.category)
    .concat(NEARBY_CATS.filter((c) => c.id !== n.category));
  return `<div class="nearby-grid">${cats.map((cat) => {
    const links = nearbyLinks(cat);
    return `<div class="card list-card nearby-card">
      <div class="row-top"><span class="tile-icon">${icon(cat.icon)}</span>
        <strong>${esc(L(cat.t, cat.e))}</strong>
        ${cat.id === n.category ? `<span class="badge open">${L('Select pannirukinga', 'Selected')}</span>` : ''}</div>
      <p class="muted small">${ready
        ? (n.coords
          ? L(`Unga location pakkathula (${n.radiusKm} km area) ${L(cat.t, cat.e)} theda maps open aagum.`,
              `Opens maps to find ${cat.e} near your location (${n.radiusKm} km area).`)
          : L(`"${n.area}" pakkathula ${L(cat.t, cat.e)} theda maps open aagum.`,
              `Opens maps to find ${cat.e} near "${n.area}".`))
        : L('Location illa area kudutha, pakathula irukura idam maps-la kaattum.',
            'Give location or an area and maps will show places nearby.')}</p>
      <div class="actions">
        <a class="btn small ${ready ? '' : 'ghost'}" target="_blank" rel="noopener" href="${links.google}">
          ${icon('navigation')} ${L('Google Maps-la paarunga', 'See on Google Maps')}</a>
        <a class="btn small ghost" target="_blank" rel="noopener" href="${links.osm}">
          ${icon('mapPin')} OpenStreetMap</a>
      </div></div>`;
  }).join('')}</div>
  <p class="small muted">${L('Details Google Maps / OpenStreetMap-la irundhu varum. Pogum munna call panni confirm pannunga. List complete-nu guarantee illa — aabathu-na 112 call pannunga, avanga pakathula hospital solluvaanga.',
    'Details come from Google Maps / OpenStreetMap. Call and confirm before going. The list is not guaranteed complete — in danger call 112 and they will guide you to a hospital.')}</p>`;
}
function viewNearby() {
  const n = state.nearby;
  let statusBox = '';
  if (n.status === 'denied') {
    statusBox = `<div class="panel warn">${icon('alert')}<p>${L('Location permission varala. Paravala — area peru type panni thedunga, illa 112/108 call pannunga.',
      'Location permission denied. No problem — search by area name, or call 112/108.')}</p></div>`;
  } else if (n.status === 'unavailable' || n.status === 'unsupported') {
    statusBox = `<div class="panel warn">${icon('alert')}<p>${L('Indha phone-la location kedakala. Area peru type panni thedunga.',
      'Location is unavailable on this phone. Search by area name.')}</p></div>`;
  } else if (!navigator.onLine) {
    statusBox = `<div class="panel warn">${icon('wifiOff')}<p>${L('Offline irukinga — maps open aaga internet venum. Emergency numbers keela iruku, call pannalam.',
      'You are offline — maps need internet. Emergency numbers below still work by call.')}</p></div>`;
  }
  return `<h1 tabindex="-1">${L('Nearby Help', 'Nearby Help')}</h1>
  <p class="muted">${L('Pakathula hospital, police station, blood bank, pharmacy — free maps-la thedunga.',
    'Find a hospital, police station, blood bank or pharmacy nearby — free maps search.')}</p>
  <div class="btn-row">
    <a class="btn sos" href="tel:112">${icon('phone')} 112</a>
    <a class="btn ghost" href="tel:108">${icon('ambulance')} 108 Ambulance</a>
  </div>
  ${statusBox}
  <div class="chip-row" role="group" aria-label="${esc(L('Category', 'Category'))}">
    ${NEARBY_CATS.map((c) => `<button type="button" class="chip" data-nearby-cat="${c.id}"
      aria-pressed="${n.category === c.id}">${icon(c.icon)} ${esc(L(c.t, c.e))}</button>`).join('')}
  </div>
  <div class="card">
    <h2>${icon('mapPin')} ${L('Enga thedanum?', 'Where to search?')}</h2>
    <p class="muted">${L('Pakathula irukura help kaatta location venum. Tap panna mattum ketkum, save panna maatom. Indha nimisham location mattum, live tracking illa.',
      'Location helps show nearby help. Asked only when you tap, never saved. One-time location only, no live tracking.')}</p>
    <button type="button" class="btn block" id="nearbyLocBtn">${icon('navigation')}
      ${L('En location use pannunga', 'Use my location')}</button>
    <p class="small" id="nearbyLocStatus">${n.coords
      ? `${icon('check')} ${L('Location kedachiduchu', 'Location found')}: <a href="${mapsPointLink(n.coords.lat, n.coords.lng)}" target="_blank" rel="noopener">${n.coords.lat.toFixed(5)}, ${n.coords.lng.toFixed(5)}</a>`
      : L('Location innum edukala.', 'Location not taken yet.')}</p>
    ${n.coords ? `<div class="chip-row" role="group" aria-label="${esc(L('Radius', 'Radius'))}">
      ${[2, 5, 10].map((km) => `<button type="button" class="chip" data-nearby-radius="${km}"
        aria-pressed="${n.radiusKm === km}">${km} km</button>`).join('')}</div>` : ''}
    <form id="nearbyAreaForm">
      <label class="field">${L('Illa area / city peru type pannunga', 'Or type an area / city name')}
        <input name="area" maxlength="80" autocomplete="off" value="${esc(n.area)}"
          placeholder="${esc(L('e.g. Velachery, Chennai', 'e.g. Velachery, Chennai'))}"></label>
      <button type="submit" class="btn ghost block" ${navigator.onLine ? '' : 'disabled'}>
        ${icon('search')} ${L('Indha area-la thedunga', 'Search in this area')}</button>
      ${navigator.onLine ? '' : `<p class="small muted">${L('Offline-la area search work aagadhu. Online vandha try pannunga.',
        'Area search does not work offline. Try when back online.')}</p>`}
    </form>
  </div>
  <div id="nearbyResults">${nearbyCardsHtml()}</div>`;
}
function bindNearby() {
  $$('[data-nearby-cat]').forEach((chip) => chip.addEventListener('click', () => {
    state.nearby.category = chip.dataset.nearbyCat;
    render(false);
  }));
  $$('[data-nearby-radius]').forEach((chip) => chip.addEventListener('click', () => {
    state.nearby.radiusKm = Number(chip.dataset.nearbyRadius);
    render(false);
  }));
  const locBtn = $('#nearbyLocBtn');
  if (locBtn) locBtn.addEventListener('click', () => {
    const status = $('#nearbyLocStatus');
    if (status) status.textContent = L('Location edukuren…', 'Getting location…');
    getLocationOnce((loc) => {
      state.nearby.coords = loc;
      state.nearby.status = 'granted';
      toast(L('Location kedachiduchu. Keela maps-la paarunga.', 'Location found. See maps below.'));
      render(false);
    }, (why) => {
      state.nearby.status = why;
      render(false);
    });
  });
  const form = $('#nearbyAreaForm');
  if (form) form.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const data = formData(form);
    state.nearby.area = data.area || '';
    state.nearby.coords = null;
    state.nearby.status = 'manual';
    render(false);
    const results = $('#nearbyResults');
    if (results) results.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth' });
  });
}

/* ---------------- Blood ---------------- */
function donorBadgeHtml(donor) {
  return donor && donor.verified
    ? `<span class="badge verified">${icon('checkShield')} ${L('Admin verified', 'Admin verified')}</span>`
    : `<span class="badge">${icon('user')} ${L('Self-declared', 'Self-declared')}</span>`;
}
function eligibilityHtml(lastDate) {
  if (!lastDate) return `<span class="muted small">${L('Last donation date sollala', 'Last donation date not given')}</span>`;
  const days = Math.floor((Date.now() - new Date(lastDate).getTime()) / 86400000);
  if (Number.isNaN(days)) return '';
  if (days < 90) {
    return `<span class="badge urgent">${icon('clock')} ${L(
      `Last donation ${fmtDate(lastDate)} — 90 naal aagala (${days} naal), donate panna mudiyaama irukalam. Blood bank-la confirm pannunga.`,
      `Last donation ${fmtDate(lastDate)} — under 90 days (${days} days), may not be able to donate. Confirm at the blood bank.`)}</span>`;
  }
  return `<span class="muted small">${L('Last donation', 'Last donation')}: ${esc(fmtDate(lastDate))} (${days} ${L('naal munnadi', 'days ago')})</span>`;
}
function expiryHtml(r) {
  const exp = r.expiresAt || r.expires_at;
  if (!exp) return '';
  const leftMs = new Date(exp).getTime() - Date.now();
  if (Number.isNaN(leftMs)) return '';
  if (leftMs <= 0) return `<span class="badge closed">${icon('clock')} ${L('Time mudinjudhu (expired)', 'Expired')}</span>`;
  const hours = Math.floor(leftMs / 3600000);
  const mins = Math.floor((leftMs % 3600000) / 60000);
  const left = hours >= 24 ? `${Math.floor(hours / 24)} ${L('naal', 'days')}`
    : hours >= 1 ? `${hours} ${L('hours', 'hours')}` : `${mins} ${L('nimisham', 'minutes')}`;
  return `<span class="badge urgent">${icon('clock')} ${L(`Innum ${left} open`, `Open for ${left} more`)} · ${esc(fmtDateTime(exp))} ${L('varai', '')}</span>`;
}
function urgencyBadge(u) {
  const map = { critical: ['critical', 'alert', 'Critical — romba urgent', 'Critical'],
    urgent: ['urgent', 'clock', 'Urgent', 'Urgent'], normal: ['', 'info', 'Normal', 'Normal'] };
  const m = map[u] || map.normal;
  return `<span class="badge ${m[0]}">${icon(m[1])} ${L(m[2], m[3])}</span>`;
}
function requestShareText(r) {
  return [
    `${L('Blood thevai', 'Blood needed')}: ${r.blood_group} — ${r.units} ${L('units', 'units')}`,
    `${L('Hospital', 'Hospital')}: ${r.hospital}, ${r.area}`,
    r.note ? `${L('Note', 'Note')}: ${r.note}` : '',
    `${L('Contact', 'Contact')}: ${r.contact_phone}`,
    L('Blood-ku panam kudukkadhinga. Licensed blood bank / hospital-la mattum donate pannunga. (Uyir Nanban by CodeQor)',
      'Never pay for blood. Donate only at a licensed blood bank / hospital. (Uyir Nanban by CodeQor)'),
  ].filter(Boolean).join('\n');
}
function reportSheet(targetType, targetId, label) {
  const reasons = [
    ['fake', L('Fake request / donor', 'Fake request / donor')],
    ['money_asked', L('Panam ketkaanga', 'Asking for money')],
    ['wrong_number', L('Wrong number', 'Wrong number')],
    ['already_fulfilled', L('Already fulfilled / mudinjudhu', 'Already fulfilled')],
    ['other', L('Vera problem', 'Other problem')],
  ];
  let selected = 'fake';
  openSheet(`<h2>${icon('flag')} ${L('Fake-nu report pannunga', 'Report as fake')}</h2>
    <p class="muted">${esc(label)}</p>
    <div class="chip-row" role="group" aria-label="${esc(L('Reason', 'Reason'))}">
      ${reasons.map(([id, text]) => `<button type="button" class="chip" data-report-reason="${id}"
        aria-pressed="${id === selected}">${esc(text)}</button>`).join('')}
    </div>
    <label class="field">${L('Details (optional)', 'Details (optional)')}
      <textarea id="reportDetails" maxlength="500" placeholder="${esc(L('Enna problem nu short-a sollunga', 'Briefly say what is wrong'))}"></textarea></label>
    <p class="small muted">${L('Unga peru request owner-ku theriyaadhu. Admin check pannuvaanga.',
      'Your name is not shown to the request owner. Admin will check.')}</p>
    <div class="btn-row">
      <button type="button" class="btn ghost" id="reportCancel">${L('Cancel', 'Cancel')}</button>
      <button type="button" class="btn sos" id="reportSubmit">${L('Report anuppunga', 'Send report')}</button>
    </div>`, L('Report', 'Report'));
  $$('[data-report-reason]').forEach((chip) => chip.addEventListener('click', () => {
    selected = chip.dataset.reportReason;
    $$('[data-report-reason]').forEach((c) => c.setAttribute('aria-pressed', String(c === chip)));
  }));
  $('#reportCancel').addEventListener('click', closeSheet);
  $('#reportSubmit').addEventListener('click', async (ev) => {
    const btn = ev.currentTarget;
    setBusy(btn, true, L('Anuppuren…', 'Sending…'));
    try {
      await api('/api/reports', { method: 'POST', body: {
        targetType, targetId: String(targetId),
        target_type: targetType, target_id: String(targetId), reason: selected,
        details: ($('#reportDetails') && $('#reportDetails').value.trim()) || '' } });
      closeSheet();
      toast(L('Report anuppiten. Admin check pannuvaanga. Nandri.',
        'Report sent. Admin will check. Thank you.'));
    } catch (err) {
      setBusy(btn, false);
      toast(err.status === 429
        ? L('Romba report pannitinga. Konjam wait pannunga.', 'Too many reports. Please wait a while.')
        : err.message);
    }
  });
}
function viewBlood() {
  return `<h1 tabindex="-1">${L('Blood Help', 'Blood Help')}</h1>
  <div class="panel warn">${icon('alert')}<p>${L('Request verify pannunga. Blood-ku yaarkum panam kudukkadhinga. Licensed blood bank / hospital-la mattum donate pannunga.',
    'Verify the request. Never pay anyone for blood. Donate only at a licensed blood bank / hospital.')}</p></div>

  <h2>${icon('search')} ${L('Donor thedunga', 'Find a donor')}</h2>
  <form class="card" id="donorSearchForm">
    <label class="field">${L('Blood group (patient-oda group)', 'Blood group (patient group)')}
      <span class="helper">${L('Compatible donors-um kaattum, exact group mudhal-la', 'Compatible donors shown too, exact group first')}</span>
      <select name="group">${groupOptions('', L('Ellaa group-um', 'All groups'))}</select></label>
    <label class="field">${L('Area / city', 'Area / city')}
      <input name="area" maxlength="80" autocomplete="off" placeholder="${esc(L('e.g. Velachery', 'e.g. Velachery'))}"></label>
    <button type="submit" class="btn block">${icon('search')} ${L('Donors thedunga', 'Search donors')}</button>
    <p class="small muted">${icon('checkShield')} <strong>${L('Admin verified', 'Admin verified')}</strong> =
      ${L('admin identity/group check pannirukaanga.', 'admin checked identity/group.')}
      ${icon('user')} <strong>${L('Self-declared', 'Self-declared')}</strong> =
      ${L('donor sonnadhu, innum check pannala. Eppovum verify pannunga.',
        'donor said so, not yet checked. Always verify.')}</p>
  </form>
  <div id="donorResults"><p class="muted">${L('Group / area select panni search pannunga.', 'Select a group / area and search.')}</p></div>

  <h2>${icon('droplet')} ${L('Blood requests (open)', 'Blood requests (open)')}</h2>
  <form class="card" id="requestFilterForm">
    <label class="field">${L('Blood group filter', 'Blood group filter')}
      <select name="group">${groupOptions('', L('Ellaa group-um', 'All groups'))}</select></label>
    <label class="field">${L('Area filter', 'Area filter')}
      <input name="area" maxlength="80" autocomplete="off"></label>
    <button type="submit" class="btn ghost block">${L('Filter pannunga', 'Apply filter')}</button>
  </form>
  <div id="requestList">${skeletonCards(2)}</div>

  <h2>${L('Blood request create pannunga', 'Create a blood request')}</h2>
  <div id="createRequestBox">${state.user ? `
  <form class="card" id="bloodRequestForm">
    <label class="field">${L('Blood group', 'Blood group')}
      <select name="blood_group" required>${groupOptions(state.user.blood_group || '')}</select></label>
    <label class="field">${L('Units (1-20)', 'Units (1-20)')}
      <input name="units" type="number" min="1" max="20" value="1" required inputmode="numeric"></label>
    <label class="field">${L('Hospital peru', 'Hospital name')}
      <input name="hospital" required maxlength="120" autocomplete="off"></label>
    <label class="field">${L('Area', 'Area')}
      <input name="area" required maxlength="80" autocomplete="off" value="${esc(state.user.area || '')}"></label>
    <label class="field">${L('Contact phone', 'Contact phone')}
      <input name="contact_phone" required maxlength="20" autocomplete="tel" inputmode="tel"
        placeholder="${esc(L('10-digit number', '10-digit number'))}"></label>
    <span class="field"><strong>${L('Urgency', 'Urgency')}</strong>
      <span class="chip-row" role="group" aria-label="Urgency">
        <button type="button" class="chip" data-urgency="normal" aria-pressed="false">Normal</button>
        <button type="button" class="chip" data-urgency="urgent" aria-pressed="true">Urgent</button>
        <button type="button" class="chip" data-urgency="critical" aria-pressed="false">Critical</button>
      </span></span>
    <label class="field">${L('Request evlo neram open irukkanum?', 'How long should the request stay open?')}
      <span class="helper">${L('Time mudinjudhuna request automatic-a close aagum. Thevai-na renew pannalam.',
        'When time ends the request closes automatically. You can renew if needed.')}</span>
      <select name="expiry_days">
        <option value="1">1 ${L('naal', 'day')}</option>
        <option value="3" selected>3 ${L('naal', 'days')}</option>
        <option value="7">7 ${L('naal', 'days')}</option>
      </select></label>
    <label class="field">${L('Note (optional)', 'Note (optional)')}
      <textarea name="note" maxlength="300" placeholder="${esc(L('Patient details share pannadhinga — hospital + group mattum podhum',
        'Do not share patient details — hospital + group is enough'))}"></textarea></label>
    <button type="submit" class="btn block">${L('Request publish pannunga', 'Publish request')}</button>
    <p class="small muted">${L('Fake request podadhinga — report vandha admin remove pannuvaanga. Blood-ku panam kekkadhinga, kudukkadhinga.',
      'Do not post fake requests — admin removes reported ones. Never ask or pay money for blood.')}</p>
  </form>` : loginPrompt('Request create panna login venum, appo unga request-a neenga manage / renew pannalam. Donor search + request board guest-a paakalam.',
      'Login to create a request so you can manage / renew it. Donor search and the request board work as guest.')}</div>
  <div id="requestSuccess"></div>

  <h2>${L('Donor-a register pannunga', 'Register as a donor')}</h2>
  <div id="donorBox">${state.user ? skeletonCards(1)
    : loginPrompt('Donor list-la vara login venum. Unga phone kaatanuma nu neenga dhaan decide pannuvinga.',
        'Login to join the donor list. You decide whether your phone is shown.')}</div>`;
}
let selectedUrgency = 'urgent';
async function loadRequests(group = '', area = '') {
  const list = $('#requestList');
  if (!list) return;
  list.innerHTML = skeletonCards(2);
  try {
    const qs = new URLSearchParams({ status: 'open' });
    if (group) qs.set('group', group);
    if (area) qs.set('area', area);
    const { requests } = await api(`/api/blood-requests?${qs}`);
    const sorted = [...requests].sort((a, b) => {
      const rank = { critical: 0, urgent: 1, normal: 2 };
      const byUrgency = (rank[a.urgency] ?? 1) - (rank[b.urgency] ?? 1);
      if (byUrgency) return byUrgency;
      const ea = new Date(a.expiresAt || a.expires_at || '2999-01-01').getTime();
      const eb = new Date(b.expiresAt || b.expires_at || '2999-01-01').getTime();
      return ea - eb;
    });
    if (!sorted.length) {
      list.innerHTML = emptyState('droplet', L('Open request illa', 'No open requests'),
        L('Indha filter-la request illa. Thevai-na neenga request create pannunga, illa pakathula blood bank paarunga.',
          'No requests for this filter. Create one if needed, or check a blood bank nearby.'),
        `<a class="btn ghost" href="#/nearby">${L('Blood bank nearby', 'Blood bank nearby')}</a>`);
      return;
    }
    list.innerHTML = sorted.map((r) => {
      const mine = state.user && (r.user_id === state.user.id || r.ownerId === state.user.id);
      return `<div class="card list-card">
        <div class="row-top"><span class="badge group">${icon('droplet')} ${esc(r.blood_group)}</span>
          ${urgencyBadge(r.urgency)} <strong>${esc(String(r.units))} ${L('units', 'units')}</strong>
          ${expiryHtml(r)}</div>
        <span><strong>${esc(r.hospital)}</strong> · ${esc(r.area)}</span>
        ${r.requester_name ? `<span class="muted small">${L('Request panna var', 'Requested by')}: ${esc(r.requester_name)}</span>` : ''}
        ${r.note ? `<span class="muted">${esc(r.note)}</span>` : ''}
        <span class="caption">${L('Posted', 'Posted')}: ${esc(fmtDateTime(r.created_at || r.createdAt))}</span>
        <div class="actions">
          <a class="btn small sos" href="tel:${esc(digits(r.contact_phone))}">${icon('phone')} ${L('Call pannunga', 'Call')}</a>
          <a class="btn small" target="_blank" rel="noopener" href="${waLink(requestShareText(r))}">${icon('share')} WhatsApp share</a>
          ${mine ? `<button type="button" class="btn small ghost" data-renew-request="${esc(r.id)}">${icon('refresh')} ${L('Renew pannunga', 'Renew')}</button>
                    <button type="button" class="btn small ghost" data-fulfil="${esc(r.id)}">${icon('check')} ${L('Fulfilled', 'Fulfilled')}</button>
                    <button type="button" class="btn small danger-ghost" data-del-request="${esc(r.id)}">${icon('trash')} ${L('Remove', 'Remove')}</button>`
                 : `<button type="button" class="btn small danger-ghost" data-report-request="${esc(r.id)}"
                      data-report-label="${esc(`${r.blood_group} · ${r.hospital}, ${r.area}`)}">${icon('flag')} ${L('Fake-nu report', 'Report fake')}</button>`}
        </div></div>`;
    }).join('');
    bindRequestActions(list, () => loadRequests(group, area));
  } catch (err) {
    list.innerHTML = navigator.onLine ? errorState(err.message, 'requestRetry')
      : errorState(L('Offline — pazhaya list kaatta mudiyala. Online vandha board load aagum. Emergency-na 112.',
          'Offline — cannot show the board. It will load when online. Emergency: 112.'), 'requestRetry');
    const retry = $('#requestRetry');
    if (retry) retry.addEventListener('click', () => loadRequests(group, area));
  }
}
function bindRequestActions(root, reload) {
  $$('[data-report-request]', root).forEach((b) => b.addEventListener('click', () =>
    reportSheet('blood_request', b.dataset.reportRequest, b.dataset.reportLabel)));
  $$('[data-renew-request]', root).forEach((b) => b.addEventListener('click', async () => {
    try {
      await api(`/api/blood-requests/${encodeURIComponent(b.dataset.renewRequest)}/renew`,
        { method: 'POST', body: {} });
      toast(L('Request renew panniten — open time extend aayiduchu.', 'Request renewed — open time extended.'));
      reload();
    } catch (err) { toast(err.message); }
  }));
  $$('[data-fulfil]', root).forEach((b) => b.addEventListener('click', async () => {
    try {
      await api(`/api/blood-requests/${encodeURIComponent(b.dataset.fulfil)}/fulfil`, { method: 'PATCH', body: {} });
      toast(L('Fulfilled nu mark panniten. Nandri!', 'Marked fulfilled. Thank you!'));
      reload();
    } catch (err) { toast(err.message); }
  }));
  $$('[data-del-request]', root).forEach((b) => b.addEventListener('click', async () => {
    const ok = await confirmSheet({ title: L('Request remove pannalama?', 'Remove this request?'),
      body: L('Board-la irundhu indha request poyidum.', 'This request will leave the board.'),
      confirmLabel: L('Remove pannunga', 'Remove') });
    if (!ok) return;
    try {
      await api(`/api/blood-requests/${encodeURIComponent(b.dataset.delRequest)}`, { method: 'DELETE' });
      toast(L('Request remove panniten.', 'Request removed.'));
      reload();
    } catch (err) { toast(err.message); }
  }));
}
async function loadDonorBox() {
  const box = $('#donorBox');
  if (!box || !state.user) return;
  let donor = null;
  try { donor = (await api('/api/donor/me')).donor; } catch { donor = null; }
  box.innerHTML = `
    ${donor && donor.is_active ? `<div class="panel good">${icon('checkShield')}<p>
      ${L('Neenga donor list-la irukinga.', 'You are on the donor list.')} ${donorBadgeHtml(donor)}<br>
      <small>${donor.verified
        ? L('Admin unga details verify pannirukaanga.', 'Admin has verified your details.')
        : L('Self-declared — admin verify panna badge maarum.', 'Self-declared — the badge changes when admin verifies.')}</small></p></div>` : ''}
    <form class="card" id="donorForm">
      <label class="field">${L('Blood group', 'Blood group')}
        <select name="blood_group" required>${groupOptions((donor && donor.blood_group) || state.user.blood_group || '')}</select></label>
      <label class="field">${L('Area', 'Area')}
        <input name="area" required maxlength="80" autocomplete="off" value="${esc((donor && donor.area) || state.user.area || '')}"></label>
      <label class="field">${L('City', 'City')}
        <input name="city" maxlength="80" autocomplete="off" value="${esc((donor && donor.city) || '')}"></label>
      <label class="field">${L('Phone number', 'Phone number')}
        <input name="phone" required maxlength="20" autocomplete="tel" inputmode="tel" value="${esc((donor && donor.phone) || '')}"></label>
      <label class="field">${L('Last donation date (therindha)', 'Last donation date (if known)')}
        <span class="helper">${L('90 naal gap irundha dhaan marupadiyum donate panna mudiyum nu blood bank solluvaanga.',
          'Blood banks usually need a 90-day gap before donating again.')}</span>
        <input name="last_donation_date" type="date" value="${esc((donor && donor.last_donation_date) || '')}"></label>
      <label class="check-row"><input type="checkbox" name="consent" ${donor ? 'checked' : ''}>
        <span>${L('En peru, blood group, area donor list-la kaattalam. (Consent)', 'Show my name, blood group and area in the donor list. (Consent)')}</span></label>
      <label class="check-row"><input type="checkbox" name="phone_visible" ${donor && donor.phone_visible ? 'checked' : ''}>
        <span>${L('En phone number-um kaattalam. (Separate consent — vendam-na tick pannadhinga)',
          'Also show my phone number. (Separate consent — leave unticked if not)')}</span></label>
      <button type="submit" class="btn block">${donor ? L('Donor details update pannunga', 'Update donor details') : L('Donor-a register pannunga', 'Register as donor')}</button>
      ${donor && donor.is_active ? `<button type="button" class="btn danger-ghost block" id="donorRemove">
        ${icon('trash')} ${L('Donor list-la irundhu remove pannunga', 'Remove me from donor list')}</button>` : ''}
    </form>`;
  const form = $('#donorForm');
  form.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const data = formData(form);
    const btn = $('button[type="submit"]', form);
    setBusy(btn, true, L('Save pandren…', 'Saving…'));
    try {
      await api('/api/donor', { method: 'PUT', body: {
        blood_group: data.blood_group, area: data.area, city: data.city || '',
        phone: data.phone, phone_visible: !!data.phone_visible, consent: !!data.consent,
        last_donation_date: data.last_donation_date || null } });
      toast(L('Donor details save panniten. Badge: Self-declared — admin verify panna maarum.',
        'Donor details saved. Badge: Self-declared — changes when admin verifies.'));
      loadDonorBox();
    } catch (err) { setBusy(btn, false); toast(err.message); }
  });
  const remove = $('#donorRemove');
  if (remove) remove.addEventListener('click', async () => {
    const ok = await confirmSheet({ title: L('Donor list-la irundhu remove pannalama?', 'Remove from donor list?'),
      body: L('Unga donor card search-la varadhu. Apram venum-na marupadiyum register pannalam.',
        'Your donor card will leave search. You can register again later.'),
      confirmLabel: L('Remove pannunga', 'Remove') });
    if (!ok) return;
    try { await api('/api/donor', { method: 'DELETE' }); toast(L('Donor list-la irundhu remove panniten.', 'Removed from donor list.')); loadDonorBox(); }
    catch (err) { toast(err.message); }
  });
}
function bindBlood() {
  loadRequests();
  loadDonorBox();
  const searchForm = $('#donorSearchForm');
  if (searchForm) searchForm.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const data = formData(searchForm);
    const box = $('#donorResults');
    box.innerHTML = skeletonCards(2);
    try {
      const qs = new URLSearchParams();
      if (data.group) qs.set('group', data.group);
      if (data.area) qs.set('area', data.area);
      const { donors } = await api(`/api/donors?${qs}`);
      if (!donors.length) {
        box.innerHTML = emptyState('droplet', L('Donor kedakala', 'No donors found'),
          L('Indha group/area-la donor illa. Pakathula blood bank paarunga, illa request create pannunga.',
            'No donor for this group/area. Check a blood bank nearby, or create a request.'),
          `<a class="btn ghost" href="#/nearby">${L('Blood bank nearby', 'Blood bank nearby')}</a>`);
        return;
      }
      box.innerHTML = donors.map((d) => `
        <div class="card list-card">
          <div class="row-top"><span class="badge group">${icon('droplet')} ${esc(d.blood_group)}</span>
            <strong>${esc(d.name)}</strong> ${donorBadgeHtml(d)}</div>
          <span class="muted">${esc(d.area)}${d.city ? `, ${esc(d.city)}` : ''}</span>
          ${eligibilityHtml(d.last_donation_date)}
          <div class="actions">
            ${d.phone
              ? `<a class="btn small" href="tel:${esc(digits(d.phone))}">${icon('phone')} ${L('Call pannunga', 'Call')}</a>
                 <a class="btn small ghost" target="_blank" rel="noopener"
                   href="${waLink(L(`Vanakkam, Uyir Nanban-la unga donor details paathen. ${d.blood_group} blood thevai. Donate panna mudiyuma? Licensed blood bank-la dhaan.`,
                     `Hello, I saw your donor details on Uyir Nanban. We need ${d.blood_group} blood. Can you donate? At a licensed blood bank only.`), d.phone)}">
                   ${icon('message')} WhatsApp</a>`
              : `<span class="badge">${icon('lock')} ${L('Phone maraichiruku (donor consent illa)', 'Phone hidden (no donor consent)')}</span>`}
            <button type="button" class="btn small danger-ghost" data-report-donor="${esc(d.user_id || d.id || '')}"
              data-report-label="${esc(`${d.name} · ${d.blood_group} · ${d.area}`)}">${icon('flag')} ${L('Report', 'Report')}</button>
          </div></div>`).join('');
      $$('[data-report-donor]', box).forEach((b) => b.addEventListener('click', () =>
        reportSheet('donor', b.dataset.reportDonor, b.dataset.reportLabel)));
    } catch (err) {
      box.innerHTML = errorState(err.message, 'donorRetry');
      const retry = $('#donorRetry');
      if (retry) retry.addEventListener('click', () => searchForm.requestSubmit());
    }
  });
  const filterForm = $('#requestFilterForm');
  if (filterForm) filterForm.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const data = formData(filterForm);
    loadRequests(data.group || '', data.area || '');
  });
  $$('[data-urgency]').forEach((chip) => chip.addEventListener('click', () => {
    selectedUrgency = chip.dataset.urgency;
    $$('[data-urgency]').forEach((c) => c.setAttribute('aria-pressed', String(c === chip)));
  }));
  const reqForm = $('#bloodRequestForm');
  if (reqForm) reqForm.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const data = formData(reqForm);
    const btn = $('button[type="submit"]', reqForm);
    setBusy(btn, true, L('Publish pandren…', 'Publishing…'));
    try {
      const { request } = await api('/api/blood-requests', { method: 'POST', body: {
        blood_group: data.blood_group, units: Number(data.units), hospital: data.hospital,
        area: data.area, contact_phone: data.contact_phone, urgency: selectedUrgency,
        note: data.note || '', expiry_days: Number(data.expiry_days) || 3 } });
      const box = $('#requestSuccess');
      if (box) box.innerHTML = `<div class="panel good">${icon('check')}<div>
        <p><strong>${L('Request publish aayiduchu.', 'Request published.')}</strong>
        ${expiryHtml(request)}</p>
        <div class="preview-box">${esc(requestShareText(request))}</div>
        <div class="btn-row">
          <a class="btn" target="_blank" rel="noopener" href="${waLink(requestShareText(request))}">${icon('share')} WhatsApp share</a>
          <button type="button" class="btn ghost" id="copyRequestShare">${icon('copy')} Copy</button>
        </div></div></div>`;
      const copyBtn = $('#copyRequestShare');
      if (copyBtn) copyBtn.addEventListener('click', () => copyText(requestShareText(request)));
      toast(L('Blood request publish panniten.', 'Blood request published.'));
      loadRequests();
      if (box) box.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth' });
    } catch (err) { toast(err.message); }
    setBusy(btn, false);
  });
}

/* ---------------- Student Manasu ---------------- */
const MOOD_LABELS = [
  ['Romba kashtam', 'Very low'], ['Kashtam', 'Low'], ['Paravala', 'Okay'],
  ['Nalla', 'Good'], ['Romba nalla', 'Very good'],
];
function trustedMessage() {
  const name = state.user ? state.user.name : '';
  return L(`Vanakkam, naan ${name || '…'} pesuren. Konja naala manasu romba kashtama iruku, thaniya feel pandren. Konjam pesa mudiyuma? Neenga kekuradhu enakku periya help.`,
    `Hello, this is ${name || '…'}. I have been feeling very low and lonely for a few days. Can we talk for a while? Just listening would help me a lot.`);
}
function reminderState() {
  return Object.assign({ on: false, time: '20:00', ignoredDays: 0, lastFired: '' },
    store.get('uyir_reminder', {}));
}
function saveReminder(r) { store.set('uyir_reminder', r); }
function viewManasu() {
  const task = EMBEDDED.dailyTasks[new Date().getDate() % EMBEDDED.dailyTasks.length];
  const tip = EMBEDDED.examTips[new Date().getDate() % EMBEDDED.examTips.length];
  const reminder = reminderState();
  const notifSupported = 'Notification' in window;
  return `<h1 tabindex="-1">${L('Student Manasu', 'Student Manasu')}</h1>
  <div class="panel info">${icon('heartPulse')}<p>${L('Idhu diagnosis illa, medical advice-um illa. Manasu romba kashtam-na Tele-MANAS 14416 free-a pesalam (Tamil-um iruku). Ungaluke aabathu thonina 112.',
    'This is not a diagnosis or medical advice. If you feel very low, Tele-MANAS 14416 is free to call. If you may harm yourself, call 112.')}</p></div>
  <div class="btn-row">
    <a class="btn" href="tel:14416">${icon('phone')} 14416 Tele-MANAS</a>
    <a class="btn sos" href="tel:112">${icon('phone')} 112</a>
  </div>
  <div id="lowMoodSupport"></div>

  <div class="card"><h2>${L('Inniki eppadi feel pandringa?', 'How do you feel today?')}</h2>
  ${state.user ? `
    <div class="mood-row" role="group" aria-label="${esc(L('Mood', 'Mood'))}">
      ${MOOD_LABELS.map(([t, e], i) => `<button type="button" class="mood-btn" data-mood="${i + 1}"
        aria-pressed="false">${moodFace(i)}<span>${esc(L(t, e))}</span></button>`).join('')}
    </div>
    <form id="moodForm">
      <label class="field">${L('Note (optional)', 'Note (optional)')}
        <textarea name="note" maxlength="500" placeholder="${esc(L('Inniki enna aachu nu short-a…', 'What happened today, briefly…'))}"></textarea></label>
      <label class="field">${L('Nethu sleep hours (optional)', 'Sleep hours last night (optional)')}
        <input name="sleep_hours" type="number" min="0" max="24" step="0.5" inputmode="decimal"></label>
      <button type="submit" class="btn block">${L('Check-in save pannunga', 'Save check-in')}</button>
    </form>
    <div id="moodHistory">${skeletonCards(1)}</div>`
  : `<p class="muted">${L('Mood history save panna login venum. Breathing, daily task, trusted message ellame guest-a work aagum.',
      'Login to save mood history. Breathing, daily task and the trusted message all work as guest.')}</p>
     <div class="mood-row" aria-hidden="true">
       ${MOOD_LABELS.map(([t, e], i) => `<span class="mood-btn">${moodFace(i)}<span>${esc(L(t, e))}</span></span>`).join('')}
     </div>
     <div class="btn-row"><a class="btn" href="#/account">Login / Register</a></div>`}
  </div>

  <div class="card"><h2>${icon('wind')} ${L('Breathing 4-4-4-4', 'Breathing 4-4-4-4')}</h2>
    <p class="muted">${L('Moochu ulla (4) — hold (4) — veliya (4) — hold (4). Kashtama irundha niruthunga.',
      'Breathe in (4) — hold (4) — out (4) — hold (4). Stop if uncomfortable.')}</p>
    <div class="breath-circle" id="breathCircle"><span>
      <span class="breath-phase" id="breathPhase">${L('Ready-a?', 'Ready?')}</span><br>
      <span class="breath-count" id="breathCount"></span></span></div>
    <p class="center muted" id="breathCycles"></p>
    <button type="button" class="btn block" id="breathToggle">${L('Breathing start pannunga', 'Start breathing')}</button>
  </div>

  <div class="card"><h2>${icon('calendar')} ${L('Inniki chinna task', 'Today\'s small task')}</h2>
    <p><strong>${esc(L(task.t, task.e))}</strong></p>
    <h3>${L('Exam tip', 'Exam tip')}</h3><p class="muted">${esc(L(tip.t, tip.e))}</p></div>

  <div class="card"><h2>${icon('message')} ${L('Trusted person-ku message', 'Message a trusted person')}</h2>
    <label class="field">${L('Message (edit pannalam)', 'Message (you can edit)')}
      <textarea id="trustedMsg" maxlength="600">${esc(trustedMessage())}</textarea></label>
    <div class="btn-row">
      <a class="btn" id="trustedWa" target="_blank" rel="noopener" href="${waLink(trustedMessage())}">${icon('message')} WhatsApp</a>
      <button type="button" class="btn ghost" id="trustedCopy">${icon('copy')} Copy</button>
    </div>
    <p class="small muted">${L('Neenga Send tap panna dhaan message pogum.', 'The message goes only when you tap Send.')}</p></div>

  <div class="card"><h2>${icon('bell')} ${L('Daily check-in reminder', 'Daily check-in reminder')}</h2>
    ${notifSupported ? `
    <div class="switch-row"><span class="switch-text">
      <strong>${L('Reminder venuma?', 'Want a reminder?')}</strong>
      <small>${L('Phone notification varum. Eppo venum-naalum off pannalam. 3 naal ignore panna, reminder ninnudum — marupadiyum neenga on panna dhaan varum.',
        'A phone notification will come. Turn it off anytime. If ignored 3 days it stops until you turn it on again.')}</small></span>
      <button type="button" class="switch" id="reminderSwitch" role="switch"
        aria-checked="${reminder.on}" aria-label="${esc(L('Daily reminder', 'Daily reminder'))}"></button></div>
    <label class="field">${L('Reminder time', 'Reminder time')}
      <input type="time" id="reminderTime" value="${esc(reminder.time)}"></label>
    <p class="small muted" id="reminderStatus">${reminder.on
      ? L(`Reminder on — daily ${reminder.time} ku varum (app / phone notification permission irundha).`,
          `Reminder on — daily at ${reminder.time} (with notification permission).`)
      : L('Reminder off-la iruku. On panna mattum notification permission ketkum.',
          'Reminder is off. Permission is asked only when you turn it on.')}</p>
    <p class="small muted">${L('Honest limit: phone / browser app-a close pannita, reminder late aagalam illa varama pogalam. Idhu medical reminder illa.',
      'Honest limit: if the phone/browser closes the app, the reminder may be late or missed. This is not a medical reminder.')}</p>`
    : `<p class="muted">${icon('bellOff')} ${L('Indha browser-la notification support illa. Phone alarm vechu daily check-in pannunga.',
        'This browser does not support notifications. Use a phone alarm for your daily check-in.')}</p>`}
  </div>`;
}
let breathing = { timer: null };
function stopBreathing() {
  if (breathing.timer) clearInterval(breathing.timer);
  breathing.timer = null;
  const btn = $('#breathToggle');
  if (btn) btn.textContent = L('Breathing start pannunga', 'Start breathing');
  const circle = $('#breathCircle');
  if (circle) circle.classList.remove('grow');
}
function bindManasu() {
  state.moodScore = 0;
  $$('[data-mood]').forEach((btn) => btn.addEventListener('click', () => {
    state.moodScore = Number(btn.dataset.mood);
    $$('[data-mood]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
  }));
  const form = $('#moodForm');
  if (form) form.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    if (!state.moodScore) { toast(L('Mudhal-la mood select pannunga.', 'Select your mood first.')); return; }
    const data = formData(form);
    const btn = $('button[type="submit"]', form);
    setBusy(btn, true, L('Save pandren…', 'Saving…'));
    try {
      const { support } = await api('/api/mood', { method: 'POST', body: {
        mood_score: state.moodScore, note: data.note || '',
        sleep_hours: data.sleep_hours === '' ? null : Number(data.sleep_hours) } });
      toast(L('Check-in save panniten. Nandri.', 'Check-in saved. Thank you.'));
      if (state.moodScore <= 2 || support) {
        const box = $('#lowMoodSupport');
        if (box) box.innerHTML = `<div class="panel info">${icon('heartPulse')}<div>
          <p><strong>${esc(support ? L(support.message_tanglish, support.message_en)
            : L('Inniki kashtama iruku nu puriyudhu. Neenga thaniya illa.',
                'Today sounds hard. You are not alone.'))}</strong></p>
          <div class="btn-row">
            <a class="btn" href="tel:14416">${icon('phone')} 14416 Tele-MANAS</a>
            <a class="btn sos" href="tel:112">112</a>
            <a class="btn ghost" href="#/sos-builder">${L('Trusted person-ku message', 'Message a trusted person')}</a>
          </div></div></div>`;
        if (box) box.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth' });
      }
      loadMood();
    } catch (err) {
      toast(navigator.onLine ? err.message
        : L('Offline — check-in save aagala. Note inga dhaan iruku, online vandha marupadiyum save pannunga.',
            'Offline — check-in not saved. Your note stays here; save again when online.'));
    }
    setBusy(btn, false);
  });
  loadMood();

  const breathBtn = $('#breathToggle');
  if (breathBtn) breathBtn.addEventListener('click', () => {
    if (breathing.timer) { stopBreathing(); return; }
    const phases = [
      [L('Moochu ulla', 'Breathe in'), true], [L('Hold pannunga', 'Hold'), true],
      [L('Moochu veliya', 'Breathe out'), false], [L('Hold pannunga', 'Hold'), false],
    ];
    let phaseIdx = 0; let count = 4; let cycles = 0;
    breathBtn.textContent = L('Niruthunga', 'Stop');
    const renderPhase = () => {
      const phaseEl = $('#breathPhase'); const countEl = $('#breathCount');
      const circle = $('#breathCircle'); const cyclesEl = $('#breathCycles');
      if (!phaseEl) { stopBreathing(); return; }
      phaseEl.textContent = phases[phaseIdx][0];
      countEl.textContent = String(count);
      if (circle) circle.classList.toggle('grow', phases[phaseIdx][1] && !reducedMotion());
      if (cyclesEl) cyclesEl.textContent = cycles
        ? `${cycles} ${L('cycles mudinjudhu. Nalla pandringa.', 'cycles done. Well done.')}` : '';
    };
    renderPhase();
    breathing.timer = setInterval(() => {
      count -= 1;
      if (count <= 0) {
        phaseIdx = (phaseIdx + 1) % 4;
        if (phaseIdx === 0) cycles += 1;
        count = 4;
      }
      renderPhase();
    }, 1000);
  });

  const trusted = $('#trustedMsg');
  if (trusted) trusted.addEventListener('input', () => {
    const wa = $('#trustedWa'); if (wa) wa.href = waLink(trusted.value);
  });
  const trustedCopy = $('#trustedCopy');
  if (trustedCopy) trustedCopy.addEventListener('click', () =>
    copyText(($('#trustedMsg') || {}).value || trustedMessage()));

  const reminderSwitch = $('#reminderSwitch');
  if (reminderSwitch) reminderSwitch.addEventListener('click', async () => {
    const r = reminderState();
    if (r.on) {
      r.on = false; saveReminder(r);
      reminderSwitch.setAttribute('aria-checked', 'false');
      $('#reminderStatus').textContent = L('Reminder off panniten.', 'Reminder turned off.');
      toast(L('Reminder off.', 'Reminder off.'));
      return;
    }
    // Explain first, then ask permission (DESIGN §6.8).
    let permission = Notification.permission;
    if (permission === 'default') {
      try { permission = await Notification.requestPermission(); } catch { permission = 'denied'; }
    }
    if (permission !== 'granted') {
      reminderSwitch.setAttribute('aria-checked', 'false');
      $('#reminderStatus').textContent = L('Notification permission varala. Paravala — reminder off-laye irukum. Phone settings-la apram on pannalam.',
        'Notification permission not granted. No problem — reminder stays off. You can enable it later in phone settings.');
      return;
    }
    r.on = true; r.ignoredDays = 0;
    r.time = ($('#reminderTime') && $('#reminderTime').value) || '20:00';
    saveReminder(r);
    reminderSwitch.setAttribute('aria-checked', 'true');
    $('#reminderStatus').textContent = L(`Reminder on — daily ${r.time} ku "Manasu check-in pannalama?" nu varum.`,
      `Reminder on — daily at ${r.time}: "Shall we do a Manasu check-in?"`);
    toast(L('Reminder on panniten.', 'Reminder turned on.'));
    scheduleReminderCheck();
  });
  const reminderTime = $('#reminderTime');
  if (reminderTime) reminderTime.addEventListener('change', () => {
    const r = reminderState();
    r.time = reminderTime.value || '20:00';
    saveReminder(r);
    scheduleReminderCheck();
  });
}
async function loadMood() {
  const box = $('#moodHistory');
  if (!box || !state.user) return;
  try {
    const { entries, streak } = await api('/api/mood?limit=30');
    if (!entries.length) {
      box.innerHTML = emptyState('heartPulse', L('Innum check-in illa', 'No check-ins yet'),
        L('Inniki start pannunga — 10 second dhaan.', 'Start today — it takes 10 seconds.'));
      return;
    }
    const byDate = new Map(entries.map((e) => [e.checkin_date, e]));
    const days = [];
    for (let i = 29; i >= 0; i -= 1) {
      const d = new Date(); d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      days.push({ key, entry: byDate.get(key) || null });
    }
    box.innerHTML = `
      <p><span class="badge">${icon('flame')} ${streak} ${L('naal streak', 'day streak')}</span></p>
      <div class="mood-chart" role="img" aria-label="${esc(L('Last 30 days mood chart', 'Last 30 days mood chart'))}">
        ${days.map(({ entry }) => entry
          ? `<span class="mood-bar${entry.mood_score <= 2 ? ' low' : ''}" data-bar-h="${entry.mood_score * 20}"
               title="${esc(entry.checkin_date)}: ${entry.mood_score}/5"></span>`
          : '<span class="mood-bar empty" data-bar-h="6"></span>').join('')}
      </div>
      <p class="caption">${L('Dot irukura naal = romba kashtamana naal (score 1-2).', 'Dotted day = very low day (score 1-2).')}</p>
      <table class="visually-hidden"><caption>${L('Mood history', 'Mood history')}</caption>
        ${entries.slice(0, 10).map((e) => `<tr><td>${esc(e.checkin_date)}</td><td>${e.mood_score}/5</td></tr>`).join('')}
      </table>
      <h3>${L('Recent check-ins', 'Recent check-ins')}</h3>
      ${entries.slice(0, 5).map((e) => `<p class="small"><strong>${esc(fmtDate(e.checkin_date))}</strong> —
        ${esc(L(MOOD_LABELS[e.mood_score - 1][0], MOOD_LABELS[e.mood_score - 1][1]))} (${e.mood_score}/5)
        ${e.sleep_hours != null ? `· ${L('sleep', 'sleep')} ${esc(String(e.sleep_hours))}h` : ''}
        ${e.note ? `<br><span class="muted">${esc(e.note)}</span>` : ''}</p>`).join('')}`;
    $$('[data-bar-h]', box).forEach((bar) => { bar.style.height = `${bar.dataset.barH}%`; });
  } catch (err) {
    box.innerHTML = errorState(err.message, 'moodRetry');
    const retry = $('#moodRetry');
    if (retry) retry.addEventListener('click', loadMood);
  }
}
/* Reminder engine: fires while app is open / on next open after the time.
   Honest limits are stated in the UI; stops after 3 ignored days. */
let reminderTimer = null;
function scheduleReminderCheck() {
  if (reminderTimer) clearTimeout(reminderTimer);
  const r = reminderState();
  if (!r.on) return;
  const [hh, mm] = (r.time || '20:00').split(':').map(Number);
  const now = new Date();
  const target = new Date(now); target.setHours(hh || 20, mm || 0, 0, 0);
  if (target <= now) target.setDate(target.getDate() + 1);
  reminderTimer = setTimeout(() => {
    const cur = reminderState();
    if (!cur.on) return;
    const today = new Date().toISOString().slice(0, 10);
    if (cur.lastFired !== today) {
      cur.lastFired = today;
      cur.ignoredDays = (cur.ignoredDays || 0) + 1;
      if (cur.ignoredDays >= 3) cur.on = false;
      saveReminder(cur);
      notifyLocal(L('Manasu check-in pannalama?', 'Shall we do a Manasu check-in?'),
        L('10 second dhaan. Inniki eppadi feel pandringa?', 'Just 10 seconds. How do you feel today?'),
        '/#/manasu');
    }
    scheduleReminderCheck();
  }, Math.min(target - now, 2147483000));
}

/* ---------------- Account & Contacts ---------------- */
function viewAccount() {
  if (!state.user) {
    return `<h1 tabindex="-1">${L('Account', 'Account')}</h1>
    <p class="muted">${L('Contacts, donor list, mood history, saved trips-ku mattum login. Emergency help-ku eppovum thevai illa.',
      'Login only for contacts, donor list, mood history and saved trips. Emergency help never needs it.')}</p>
    ${navigator.onLine ? '' : `<div class="panel warn">${icon('wifiOff')}<p>${L('Offline-la login panna mudiyaadhu. Emergency help guest-a work aagum.',
      'Login is unavailable offline. Emergency help still works as guest.')}</p></div>`}
    <form class="card" id="loginForm"><h2>${L('Login pannunga', 'Login')}</h2>
      <label class="field">Email<input name="email" type="email" required autocomplete="email" maxlength="160"></label>
      <label class="field">${L('Password', 'Password')}
        <input name="password" type="password" required autocomplete="current-password"></label>
      <button type="button" class="btn ghost small" data-toggle-password="loginForm">${icon('eye')} ${L('Password kaattunga', 'Show password')}</button>
      <p class="field-error hidden" id="loginError" role="alert"></p>
      <button type="submit" class="btn block">${L('Login', 'Login')}</button></form>
    <form class="card" id="registerForm"><h2>${L('Pudhu account', 'New account')}</h2>
      <label class="field">${L('Peru', 'Name')}<input name="name" required minlength="2" maxlength="80" autocomplete="name"></label>
      <label class="field">Email<input name="email" type="email" required autocomplete="email" maxlength="160"></label>
      <label class="field">${L('Password', 'Password')}
        <span class="helper">${L('Min 8 letters + oru number', 'Min 8 characters + one number')}</span>
        <input name="password" type="password" required autocomplete="new-password" minlength="8"></label>
      <button type="button" class="btn ghost small" data-toggle-password="registerForm">${icon('eye')} ${L('Password kaattunga', 'Show password')}</button>
      <label class="field">${L('Blood group (optional)', 'Blood group (optional)')}
        <select name="blood_group">${groupOptions('', L('Select pannunga (optional)', 'Select (optional)'))}</select></label>
      <label class="field">${L('Area (optional)', 'Area (optional)')}
        <input name="area" maxlength="80" autocomplete="off"></label>
      <p class="field-error hidden" id="registerError" role="alert"></p>
      <button type="submit" class="btn block">${L('Account create pannunga', 'Create account')}</button>
      <p class="small muted">${L('OTP / PIN illa. Password yaarkittayum solladhinga.', 'No OTP / PIN. Never share your password.')}</p></form>
    <p><a href="#/home">${L('Guest-a continue pannunga', 'Continue as guest')}</a></p>
    ${settingsCardHtml()}`;
  }
  const u = state.user;
  return `<h1 tabindex="-1">${L('Account', 'Account')}</h1>
  <form class="card" id="profileForm"><h2>${icon('user')} ${esc(u.name)}</h2>
    <p class="muted">${esc(u.email)}${u.role === 'admin' ? ` · <span class="badge verified">${icon('checkShield')} Admin</span>` : ''}</p>
    <label class="field">${L('Peru', 'Name')}<input name="name" required minlength="2" maxlength="80" value="${esc(u.name)}"></label>
    <label class="field">${L('Blood group', 'Blood group')}
      <select name="blood_group">${groupOptions(u.blood_group || '', L('Select pannunga (optional)', 'Select (optional)'))}</select></label>
    <label class="field">${L('Area', 'Area')}<input name="area" maxlength="80" value="${esc(u.area || '')}"></label>
    <button type="submit" class="btn">${L('Save pannunga', 'Save')}</button></form>

  ${u.role === 'admin' ? `<a class="action-tile" href="#/admin"><span class="tile-icon">${icon('settings')}</span>
    <span><strong>Admin</strong><small>${L('Reports, donors, requests manage pannunga', 'Manage reports, donors, requests')}</small></span>
    <span class="chev">${icon('chevR')}</span></a>` : ''}

  <h2>${icon('users')} ${L('Emergency contacts', 'Emergency contacts')}</h2>
  <p class="muted small">${L('Max 20 contacts. SOS / trip share-la indha contacts use aagum.',
    'Max 20 contacts. Used for SOS and trip sharing.')}</p>
  <div id="contactList">${skeletonCards(1)}</div>
  <form class="card" id="contactForm"><h3>${L('Contact add pannunga', 'Add a contact')}</h3>
    <label class="field">${L('Peru', 'Name')}<input name="name" required maxlength="80" autocomplete="off"></label>
    <label class="field">${L('Relation (Amma, friend…)', 'Relation (mother, friend…)')}
      <input name="relation" maxlength="40" autocomplete="off"></label>
    <label class="field">${L('Phone number', 'Phone number')}
      <span class="helper">${L('10-digit number podunga', 'Enter a 10-digit number')}</span>
      <input name="phone" required maxlength="20" autocomplete="tel" inputmode="tel"></label>
    <button type="submit" class="btn block">${icon('plus')} ${L('Add pannunga', 'Add')}</button></form>

  <h2>${L('En activity', 'My activity')}</h2>
  <div class="action-grid">
    <a class="action-tile" href="#/blood"><span class="tile-icon blood">${icon('droplet')}</span>
      <span><strong>${L('Blood requests + donor', 'Blood requests + donor')}</strong>
      <small>${L('Renew / fulfilled / donor status', 'Renew / fulfilled / donor status')}</small></span>
      <span class="chev">${icon('chevR')}</span></a>
    <a class="action-tile" href="#/women"><span class="tile-icon women">${icon('shield')}</span>
      <span><strong>${L('Saved trips', 'Saved trips')}</strong>
      <small>${L('Trip share + check-in', 'Trip share + check-in')}</small></span>
      <span class="chev">${icon('chevR')}</span></a>
    <a class="action-tile" href="#/manasu"><span class="tile-icon manasu">${icon('heartPulse')}</span>
      <span><strong>${L('Mood history', 'Mood history')}</strong>
      <small>${L('Streak + last 30 days', 'Streak + last 30 days')}</small></span>
      <span class="chev">${icon('chevR')}</span></a>
  </div>
  ${settingsCardHtml()}
  <div class="card"><h2>${L('Account actions', 'Account actions')}</h2>
    <div class="btn-row"><button type="button" class="btn ghost" id="logoutBtn">${icon('logout')} ${L('Logout', 'Logout')}</button></div>
    <p class="small muted">${L('Account / data delete panna, Feedback page-la "Data delete" nu sollunga — admin confirm panni delete pannuvaanga. Details Privacy page-la iruku.',
      'To delete your account / data, use the Feedback page and say "Data delete" — admin will confirm and delete. Details are on the Privacy page.')}
      <a href="#/feedback">Feedback</a> · <a href="#/privacy">Privacy</a></p></div>`;
}
function settingsCardHtml() {
  const reminder = reminderState();
  return `<div class="card"><h2>${icon('settings')} ${L('Settings', 'Settings')}</h2>
    <div class="switch-row"><span class="switch-text"><strong>${L('Dark mode', 'Dark mode')}</strong>
      <small>${L('Night-la kannuku easy', 'Easier on eyes at night')}</small></span>
      <button type="button" class="switch" id="settingTheme" role="switch"
        aria-checked="${currentTheme() === 'dark'}" aria-label="${esc(L('Dark mode', 'Dark mode'))}"></button></div>
    <div class="switch-row"><span class="switch-text"><strong>English</strong>
      <small>${L('Off-na Tanglish', 'Off means Tanglish')}</small></span>
      <button type="button" class="switch" id="settingLang" role="switch"
        aria-checked="${state.lang === 'en'}" aria-label="English"></button></div>
    <div class="switch-row"><span class="switch-text"><strong>${L('Reduce motion', 'Reduce motion')}</strong>
      <small>${L('Animation kammi pannum', 'Reduces animation')}</small></span>
      <button type="button" class="switch" id="settingMotion" role="switch"
        aria-checked="${settings.reduceMotion}" aria-label="${esc(L('Reduce motion', 'Reduce motion'))}"></button></div>
    <div class="switch-row"><span class="switch-text"><strong>${L('CPR vibration', 'CPR vibration')}</strong>
      <small>${L('CPR beat-ku vibrate', 'Vibrate on CPR beat')}</small></span>
      <button type="button" class="switch" id="settingVibrate" role="switch"
        aria-checked="${settings.cprVibrate}" aria-label="${esc(L('CPR vibration', 'CPR vibration'))}"></button></div>
    <p class="small muted">${icon('bell')} ${L('Manasu reminder', 'Manasu reminder')}:
      ${reminder.on ? `${L('On', 'On')} (${esc(reminder.time)})` : L('Off', 'Off')} —
      <a href="#/manasu">${L('Manasu page-la maathunga', 'change on Manasu page')}</a></p>
  </div>`;
}
function bindSettings() {
  const theme = $('#settingTheme');
  if (theme) theme.addEventListener('click', () => {
    const next = currentTheme() === 'dark' ? 'light' : 'dark';
    applyTheme(next, true);
    theme.setAttribute('aria-checked', String(next === 'dark'));
  });
  const lang = $('#settingLang');
  if (lang) lang.addEventListener('click', () => {
    state.lang = state.lang === 'en' ? 'tanglish' : 'en';
    store.set('uyir_lang', state.lang);
    applyChrome();
    render(false);
  });
  const motion = $('#settingMotion');
  if (motion) motion.addEventListener('click', () => {
    settings.reduceMotion = !settings.reduceMotion;
    store.set('uyir_settings', settings);
    applyMotionSetting();
    motion.setAttribute('aria-checked', String(settings.reduceMotion));
  });
  const vibrate = $('#settingVibrate');
  if (vibrate) vibrate.addEventListener('click', () => {
    settings.cprVibrate = !settings.cprVibrate;
    store.set('uyir_settings', settings);
    vibrate.setAttribute('aria-checked', String(settings.cprVibrate));
  });
}
async function loadContacts() {
  const box = $('#contactList');
  if (!box || !state.user) return;
  try {
    const { contacts } = await api('/api/contacts');
    state.contacts = contacts;
    box.innerHTML = contacts.length ? contacts.map((c) => `
      <div class="card list-card"><div class="row-top"><strong>${esc(c.name)}</strong>
        ${c.relation ? `<span class="badge">${esc(c.relation)}</span>` : ''}</div>
        <span class="muted">${esc(c.phone)}</span>
        <div class="actions">
          <a class="btn small sos" href="tel:${esc(digits(c.phone))}">${icon('phone')} Call</a>
          <a class="btn small" target="_blank" rel="noopener" href="${waLink(sosPresetText('help'), c.phone)}">${icon('message')} WhatsApp SOS</a>
          <button type="button" class="btn small ghost" data-edit-contact="${esc(c.id)}">${icon('edit')} ${L('Edit', 'Edit')}</button>
          <button type="button" class="btn small danger-ghost" data-del-contact="${esc(c.id)}"
            data-contact-name="${esc(c.name)}">${icon('trash')} ${L('Delete', 'Delete')}</button>
        </div></div>`).join('')
      : emptyState('users', L('Contacts innum illa', 'No contacts yet'),
        L('Trusted person add panna, SOS orey tap-la anuppalam.', 'Add a trusted person for one-tap SOS.'));
    $$('[data-del-contact]', box).forEach((b) => b.addEventListener('click', async () => {
      const ok = await confirmSheet({ title: L('Contact delete pannalama?', 'Delete contact?'),
        body: L(`"${b.dataset.contactName}" contact remove aayidum.`, `"${b.dataset.contactName}" will be removed.`),
        confirmLabel: L('Delete pannunga', 'Delete') });
      if (!ok) return;
      try { await api(`/api/contacts/${encodeURIComponent(b.dataset.delContact)}`, { method: 'DELETE' }); loadContacts(); }
      catch (err) { toast(err.message); }
    }));
    $$('[data-edit-contact]', box).forEach((b) => b.addEventListener('click', () => {
      const c = contacts.find((x) => String(x.id) === b.dataset.editContact);
      if (!c) return;
      openSheet(`<h2>${L('Contact edit pannunga', 'Edit contact')}</h2>
        <form id="editContactForm">
          <label class="field">${L('Peru', 'Name')}<input name="name" required maxlength="80" value="${esc(c.name)}"></label>
          <label class="field">${L('Relation', 'Relation')}<input name="relation" maxlength="40" value="${esc(c.relation || '')}"></label>
          <label class="field">${L('Phone number', 'Phone number')}<input name="phone" required maxlength="20" inputmode="tel" value="${esc(c.phone)}"></label>
          <div class="btn-row"><button type="button" class="btn ghost" id="editContactCancel">${L('Cancel', 'Cancel')}</button>
          <button type="submit" class="btn">${L('Save pannunga', 'Save')}</button></div>
        </form>`, L('Edit contact', 'Edit contact'));
      $('#editContactCancel').addEventListener('click', closeSheet);
      $('#editContactForm').addEventListener('submit', async (ev) => {
        ev.preventDefault();
        try {
          await api(`/api/contacts/${encodeURIComponent(c.id)}`, { method: 'PATCH', body: formData(ev.target) });
          closeSheet(); toast(L('Contact update panniten.', 'Contact updated.')); loadContacts();
        } catch (err) { toast(err.message); }
      });
    }));
  } catch (err) {
    box.innerHTML = errorState(err.message, 'contactsRetry');
    const retry = $('#contactsRetry');
    if (retry) retry.addEventListener('click', loadContacts);
  }
}
function bindAccount() {
  bindSettings();
  $$('[data-toggle-password]').forEach((btn) => btn.addEventListener('click', () => {
    const form = document.getElementById(btn.dataset.togglePassword);
    const input = form && $('input[name="password"]', form);
    if (!input) return;
    const show = input.type === 'password';
    input.type = show ? 'text' : 'password';
    btn.innerHTML = `${icon(show ? 'eyeOff' : 'eye')} ${show ? L('Password marainga', 'Hide password') : L('Password kaattunga', 'Show password')}`;
  }));
  const loginForm = $('#loginForm');
  if (loginForm) loginForm.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const btn = $('button[type="submit"]', loginForm);
    setBusy(btn, true, L('Login pandren…', 'Logging in…'));
    try {
      const { user } = await api('/api/auth/login', { method: 'POST', body: formData(loginForm) });
      state.user = user;
      applyChrome();
      toast(L(`Vanakkam, ${user.name.split(' ')[0]}!`, `Welcome, ${user.name.split(' ')[0]}!`));
      render(false);
    } catch (err) {
      const box = $('#loginError');
      if (box) { box.textContent = err.message; box.classList.remove('hidden'); }
      setBusy(btn, false);
    }
  });
  const registerForm = $('#registerForm');
  if (registerForm) registerForm.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const btn = $('button[type="submit"]', registerForm);
    setBusy(btn, true, L('Account create pandren…', 'Creating account…'));
    try {
      const { user } = await api('/api/auth/register', { method: 'POST', body: formData(registerForm) });
      state.user = user;
      applyChrome();
      toast(L(`Account ready, ${user.name.split(' ')[0]}!`, `Account ready, ${user.name.split(' ')[0]}!`));
      render(false);
    } catch (err) {
      const box = $('#registerError');
      if (box) { box.textContent = err.message; box.classList.remove('hidden'); }
      setBusy(btn, false);
    }
  });
  const profileForm = $('#profileForm');
  if (profileForm) profileForm.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    try {
      const { user } = await api('/api/profile', { method: 'PATCH', body: formData(profileForm) });
      state.user = user; applyChrome();
      toast(L('Profile save panniten.', 'Profile saved.'));
    } catch (err) { toast(err.message); }
  });
  const contactForm = $('#contactForm');
  if (contactForm) contactForm.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    try {
      await api('/api/contacts', { method: 'POST', body: formData(contactForm) });
      contactForm.reset();
      toast(L('Contact add panniten.', 'Contact added.'));
      loadContacts();
    } catch (err) { toast(err.message); }
  });
  const logout = $('#logoutBtn');
  if (logout) logout.addEventListener('click', async () => {
    const c = checkinState();
    if (c) {
      const ok = await confirmSheet({ title: L('Logout pannalama?', 'Logout?'),
        body: L('Check-in timer phone-la continue aagum.', 'The check-in timer will continue on this phone.'),
        confirmLabel: L('Logout', 'Logout'), danger: false });
      if (!ok) return;
    }
    try { await api('/api/auth/logout', { method: 'POST', body: {} }); } catch { /* clear locally anyway */ }
    state.user = null; state.contacts = null;
    applyChrome();
    toast(L('Logout panniten. Emergency help eppovum work aagum.', 'Logged out. Emergency help always works.'));
    render(false);
  });
  loadContacts();
}

/* ---------------- Admin ---------------- */
function viewAdmin() {
  if (!state.user || state.user.role !== 'admin') {
    return `<h1 tabindex="-1">Admin</h1>
      ${emptyState('lock', L('Indha page admin-ku mattum', 'This page is for admin only'),
        L('Admin account-la login panna dhaan indha page open aagum.', 'Login with the admin account to open this page.'),
        `<a class="btn" href="#/home">Home</a>`)}`;
  }
  if (!navigator.onLine) {
    return `<h1 tabindex="-1">Admin</h1>
      ${errorState(L('Admin-ku internet venum.', 'Admin needs internet.'), '')}
      <p class="center"><a class="btn ghost" href="#/home">Home</a></p>`;
  }
  return `<h1 tabindex="-1">Admin — Uyir Nanban</h1>
  <div id="adminStats">${skeletonCards(1)}</div>
  <div class="chip-row" role="group" aria-label="Admin sections">
    ${[['reports', L('Reports queue', 'Reports queue')], ['donors', L('Donors', 'Donors')],
       ['requests', L('Blood requests', 'Blood requests')], ['feedback', 'Feedback']]
      .map(([id, label]) => `<button type="button" class="chip" data-admin-tab="${id}"
        aria-pressed="${state.adminTab === id}">${esc(label)}</button>`).join('')}
  </div>
  <div id="adminBox">${skeletonCards(2)}</div>`;
}
async function loadAdminStats() {
  const box = $('#adminStats');
  if (!box) return;
  try {
    const { stats } = await api('/api/admin/stats');
    const cards = [
      ['users', stats.users, L('Users', 'Users')],
      ['droplet', stats.donors_active, L('Active donors', 'Active donors')],
      ['droplet', stats.blood_requests_open, L('Open requests', 'Open requests')],
      ['flag', stats.reports_pending ?? stats.reports_open ?? '—', L('Reports pending', 'Reports pending')],
      ['message', stats.feedback_total ?? stats.feedback ?? '—', 'Feedback'],
      ['navigation', stats.trips, L('Trips', 'Trips')],
      ['users', stats.contacts, L('Contacts', 'Contacts')],
      ['heartPulse', stats.mood_checkins, L('Mood check-ins', 'Mood check-ins')],
    ];
    box.innerHTML = `<div class="stat-grid">${cards.map(([ic, num, label]) => `
      <div class="stat-card"><div class="stat-num">${esc(String(num ?? '—'))}</div>
      <div class="stat-label">${icon(ic)} ${esc(label)}</div></div>`).join('')}</div>`;
  } catch (err) {
    box.innerHTML = errorState(err.message, 'adminStatsRetry');
    const retry = $('#adminStatsRetry');
    if (retry) retry.addEventListener('click', loadAdminStats);
  }
}
async function loadAdminTab() {
  const box = $('#adminBox');
  if (!box) return;
  box.innerHTML = skeletonCards(2);
  try {
    if (state.adminTab === 'reports') {
      const data = await api('/api/admin/reports');
      const reports = data.reports || [];
      if (!reports.length) {
        box.innerHTML = emptyState('checkShield', L('Reports illa. Ellame nalla iruku.', 'No reports. All good.'),
          L('Fake report vandha inga varum.', 'Fake reports will appear here.'));
        return;
      }
      box.innerHTML = reports.map((r) => `
        <div class="card list-card">
          <div class="row-top"><span class="badge urgent">${icon('flag')} ${esc(r.targetType || r.target_type || '')}</span>
            <strong>${esc(r.reason || '')}</strong>
            <span class="caption">${esc(fmtDateTime(r.createdAt || r.created_at))}</span></div>
          ${r.target ? `<span>${esc(r.target.blood_group || '')} · ${esc(r.target.hospital || r.target.name || '')}${r.target.area ? `, ${esc(r.target.area)}` : ''}${r.target.status ? ` · ${esc(r.target.status)}` : ''}</span>` : ''}
          ${r.details ? `<span class="muted">${esc(r.details)}</span>` : ''}
          <span class="caption">ID: ${esc(String(r.targetId || r.target_id || ''))}
            ${(r.reporterCount || r.reporter_count) ? `· ${esc(String(r.reporterCount || r.reporter_count))} ${L('reports', 'reports')}` : ''}
            ${r.status ? `· ${esc(r.status)}` : ''}</span>
          <div class="actions">
            <button type="button" class="btn small sos" data-report-action="remove_target" data-report-id="${esc(r.id)}">
              ${icon('trash')} ${L('Target remove pannunga', 'Remove target')}</button>
            <button type="button" class="btn small" data-report-action="resolve" data-report-id="${esc(r.id)}">
              ${icon('check')} ${L('Resolve', 'Resolve')}</button>
            <button type="button" class="btn small ghost" data-report-action="dismiss" data-report-id="${esc(r.id)}">
              ${L('Dismiss — problem illa', 'Dismiss — no problem')}</button>
          </div></div>`).join('');
      $$('[data-report-action]', box).forEach((b) => b.addEventListener('click', async () => {
        const action = b.dataset.reportAction;
        if (action === 'remove_target') {
          const ok = await confirmSheet({ title: L('Target remove pannalama?', 'Remove the reported target?'),
            body: L('Report panna request/donor remove / deactivate aayidum.', 'The reported request/donor will be removed/deactivated.'),
            confirmLabel: L('Remove pannunga', 'Remove') });
          if (!ok) return;
        }
        try {
          await api(`/api/admin/reports/${encodeURIComponent(b.dataset.reportId)}`,
            { method: 'PATCH', body: { action } });
          toast(L('Report update panniten.', 'Report updated.'));
          loadAdminTab(); loadAdminStats();
        } catch (err) { toast(err.message); }
      }));
    } else if (state.adminTab === 'donors') {
      const { donors } = await api('/api/admin/donors');
      if (!donors.length) {
        box.innerHTML = emptyState('droplet', L('Donors illa', 'No donors'), L('Donor register aana inga varum.', 'Registered donors appear here.'));
        return;
      }
      box.innerHTML = donors.map((d) => {
        const id = d.user_id || d.id;
        return `<div class="card list-card">
          <div class="row-top"><span class="badge group">${icon('droplet')} ${esc(d.blood_group)}</span>
            <strong>${esc(d.name)}</strong> ${donorBadgeHtml(d)}
            ${d.is_active ? '' : `<span class="badge closed">${L('Inactive', 'Inactive')}</span>`}</div>
          <span class="muted">${esc(d.area)}${d.city ? `, ${esc(d.city)}` : ''} · ${esc(d.email || '')}</span>
          ${d.phone ? `<span class="small">${icon('lock')} ${L('Phone (admin-ku mattum)', 'Phone (admin only)')}: ${esc(d.phone)}</span>` : ''}
          ${eligibilityHtml(d.last_donation_date)}
          <div class="actions">
            ${d.verified
              ? `<button type="button" class="btn small ghost" data-verify-donor="${esc(id)}" data-verified="0">
                   ${L('Verification remove', 'Remove verification')}</button>`
              : `<button type="button" class="btn small" data-verify-donor="${esc(id)}" data-verified="1">
                   ${icon('checkShield')} ${L('Verify pannunga', 'Verify')}</button>`}
            ${d.is_active ? `<button type="button" class="btn small danger-ghost" data-deactivate-donor="${esc(id)}">
              ${L('Deactivate', 'Deactivate')}</button>` : ''}
          </div></div>`;
      }).join('');
      $$('[data-verify-donor]', box).forEach((b) => b.addEventListener('click', async () => {
        const verified = b.dataset.verified === '1';
        const ok = await confirmSheet({
          title: verified ? L('Donor verify pannalama?', 'Verify this donor?') : L('Verification remove pannalama?', 'Remove verification?'),
          body: verified
            ? L('Identity/group check pannitinga-na mattum verify pannunga. Badge "Admin verified" aagum.',
                'Verify only if you checked identity/group. Badge becomes "Admin verified".')
            : L('Badge "Self-declared" aayidum.', 'Badge returns to "Self-declared".'),
          confirmLabel: verified ? L('Verify pannunga', 'Verify') : L('Remove pannunga', 'Remove'),
          danger: !verified });
        if (!ok) return;
        try {
          await api(`/api/admin/donors/${encodeURIComponent(b.dataset.verifyDonor)}/verify`,
            { method: 'PATCH', body: { verified } });
          toast(verified ? L('Donor verified.', 'Donor verified.') : L('Verification remove panniten.', 'Verification removed.'));
          loadAdminTab();
        } catch (err) { toast(err.message); }
      }));
      $$('[data-deactivate-donor]', box).forEach((b) => b.addEventListener('click', async () => {
        const ok = await confirmSheet({ title: L('Donor deactivate pannalama?', 'Deactivate donor?'),
          body: L('Donor search-la varamaatanga.', 'Donor will leave search results.'),
          confirmLabel: L('Deactivate pannunga', 'Deactivate') });
        if (!ok) return;
        try {
          await api(`/api/admin/donors/${encodeURIComponent(b.dataset.deactivateDonor)}/deactivate`,
            { method: 'PATCH', body: {} });
          toast(L('Donor deactivate panniten.', 'Donor deactivated.'));
          loadAdminTab(); loadAdminStats();
        } catch (err) { toast(err.message); }
      }));
    } else if (state.adminTab === 'requests') {
      const { requests } = await api('/api/blood-requests?status=all');
      if (!requests.length) {
        box.innerHTML = emptyState('droplet', L('Requests illa', 'No requests'), L('Blood request vandha inga varum.', 'Blood requests appear here.'));
        return;
      }
      box.innerHTML = requests.map((r) => `
        <div class="card list-card">
          <div class="row-top"><span class="badge group">${icon('droplet')} ${esc(r.blood_group)}</span>
            ${urgencyBadge(r.urgency)}
            <span class="badge ${r.status === 'open' ? 'open' : 'closed'}">${esc(r.status)}</span>
            ${expiryHtml(r)}</div>
          <span><strong>${esc(r.hospital)}</strong> · ${esc(r.area)} · ${esc(String(r.units))} units</span>
          <span class="muted small">${esc(r.requester_name || '')} · ${esc(r.contact_phone)} · ${esc(fmtDateTime(r.created_at || r.createdAt))}</span>
          ${r.note ? `<span class="muted">${esc(r.note)}</span>` : ''}
          <div class="actions">
            <a class="btn small ghost" href="tel:${esc(digits(r.contact_phone))}">${icon('phone')} Call</a>
            <button type="button" class="btn small danger-ghost" data-del-request="${esc(r.id)}">${icon('trash')} ${L('Remove', 'Remove')}</button>
          </div></div>`).join('');
      bindRequestActions(box, loadAdminTab);
    } else if (state.adminTab === 'feedback') {
      const data = await api('/api/admin/feedback');
      const items = data.feedback || [];
      if (!items.length) {
        box.innerHTML = emptyState('message', L('Feedback illa', 'No feedback'), L('Feedback vandha inga varum.', 'Feedback will appear here.'));
        return;
      }
      box.innerHTML = items.map((f) => `
        <div class="card list-card">
          <div class="row-top"><span class="badge">${esc(f.category || 'feedback')}</span>
            <strong>${esc(f.name || L('Guest', 'Guest'))}</strong>
            <span class="caption">${esc(fmtDateTime(f.createdAt || f.created_at))}</span></div>
          <span>${esc(f.message || '')}</span>
          ${f.contact ? `<span class="muted small">${L('Contact', 'Contact')}: ${esc(f.contact)}</span>` : ''}
        </div>`).join('');
    }
  } catch (err) {
    box.innerHTML = errorState(err.message, 'adminRetry');
    const retry = $('#adminRetry');
    if (retry) retry.addEventListener('click', loadAdminTab);
  }
}
function bindAdmin() {
  if (!state.user || state.user.role !== 'admin') return;
  $$('[data-admin-tab]').forEach((chip) => chip.addEventListener('click', () => {
    state.adminTab = chip.dataset.adminTab;
    $$('[data-admin-tab]').forEach((c) => c.setAttribute('aria-pressed', String(c === chip)));
    loadAdminTab();
  }));
  loadAdminStats();
  loadAdminTab();
}

/* ---------------- Trust pages ---------------- */
const TRUST_UPDATED = '23 Dec 2026';
function trustShell(title, summary_t, summary_e, bodyHtml) {
  return `<div class="reading"><p><a href="#/home">${icon('arrowLeft')} Home</a></p>
  <h1 tabindex="-1">${esc(title)}</h1>
  <p class="caption">${L('Last updated', 'Last updated')}: ${TRUST_UPDATED}</p>
  <div class="panel info">${icon('info')}<p><strong>${L('Short-a sollanum-na:', 'In short:')}</strong>
    ${esc(L(summary_t, summary_e))}</p></div>
  ${bodyHtml}
  <div class="btn-row">
    <a class="btn ghost small" href="#/privacy">Privacy</a>
    <a class="btn ghost small" href="#/terms">Terms</a>
    <a class="btn ghost small" href="#/about">About CodeQor</a>
    <a class="btn ghost small" href="#/feedback">Feedback</a>
  </div></div>`;
}
const h2p = (t, e, bt, be) => `<h2>${esc(L(t, e))}</h2><p>${esc(L(bt, be))}</p>`;
function viewPrivacy() {
  return trustShell('Privacy',
    'Emergency help-ku login illa. Location neenga tap panna mattum, live tracking illa. Data sell panna maatom, ads illa.',
    'No login for emergency help. Location only when you tap, no live tracking. We never sell data, no ads.',
    h2p('Enna data collect pandrom?', 'What data do we collect?',
      'Account create panna: peru, email, password (secure-a hash panni), blood group, area. Neenga add panna: emergency contacts, donor details, blood requests, mood check-ins, saved trips. Feedback / report anuppina andha text. Ivlo dhaan.',
      'If you create an account: name, email, password (securely hashed), blood group, area. What you add: emergency contacts, donor details, blood requests, mood check-ins, saved trips. Feedback/report text you send. That is all.')
    + h2p('Location', 'Location',
      'Location neenga button tap panna mattum, andha nimisham mattum edukkurom. Live tracking illa. Location server-la save aagadhu — neenga WhatsApp/SMS-la anuppina message-la mattum pogum. Nearby Help-la location maps link-ku mattum use aagum.',
      'Location is taken only when you tap the button, for that moment only. No live tracking. Location is not saved on the server — it only goes in a message you send via WhatsApp/SMS. In Nearby Help it is only used to build a maps link.')
    + h2p('Phone number eppo theriyum?', 'When is your phone number visible?',
      'Donor phone: neenga separate consent tick panna mattum search-la theriyum. Blood request contact phone: request board-la theriyum (donors call panna). Contacts unga account-la mattum. Admin-ku donor phone theriyum (verify/report check-ku).',
      'Donor phone: shown in search only if you tick the separate consent. Blood request contact phone: shown on the board so donors can call. Contacts stay in your account. Admin can see donor phone for verification/report checks.')
    + h2p('Phone-la save aaguradhu (localStorage)', 'Saved on your phone (localStorage)',
      'Language (uyir_lang), theme (uyir_theme), settings (uyir_settings), trip draft (uyir_trip), SOS draft (uyir_sos_draft), check-in timer (uyir_checkin), reminder (uyir_reminder), install dismiss (uyir_install_dismissed). Idhu ellame unga phone-la mattum, server-ku pogadhu.',
      'Language (uyir_lang), theme (uyir_theme), settings (uyir_settings), trip draft (uyir_trip), SOS draft (uyir_sos_draft), check-in timer (uyir_checkin), reminder (uyir_reminder), install dismiss (uyir_install_dismissed). All stay on your phone only.')
    + h2p('Data sell / ads', 'Data selling / ads',
      'Data sell panna maatom. Ads illa. Aadhaar / PAN / OTP / bank details inga kekka maatom — yaaravadhu ketta fraud, 1930 call pannunga.',
      'We never sell data. No ads. We never ask for Aadhaar / PAN / OTP / bank details — if anyone asks, it is fraud; call 1930.')
    + h2p('Data delete pannanum-na', 'Deleting your data',
      'Donor list-la irundhu neengale remove pannalam (Blood page). Contacts / trips / requests neengale delete pannalam. Full account + data delete panna Feedback page-la "Data delete" nu unga account email-oda anuppunga — admin confirm panni delete pannuvaanga.',
      'You can remove yourself from the donor list (Blood page), and delete contacts / trips / requests yourself. For full account + data deletion, send "Data delete" with your account email via the Feedback page — admin will confirm and delete.')
    + h2p('Contact', 'Contact',
      'Privacy kelvi-na Feedback page use pannunga. Emergency-na feedback wait pannaadhinga — 112 call pannunga.',
      'For privacy questions use the Feedback page. In an emergency do not wait for feedback — call 112.'));
}
function viewTerms() {
  return trustShell('Terms',
    'Idhu oru help tool. Aabathu-na mudhal-la 112. Government app illa, medical/legal advice illa.',
    'This is a help tool. In danger, 112 first. Not a government app, not medical/legal advice.',
    h2p('112 dhaan mudhal number', '112 is the first number',
      'Uyir Nanban call links, message ready panna, steps solla mattum dhaan. Ambulance / police book panna mudiyaadhu, automatic-a message anuppa mudiyaadhu, live tracking illa. Aabathu-na 112 call pannunga.',
      'Uyir Nanban only gives call links, ready messages and steps. It cannot book an ambulance/police, send messages automatically, or live-track. In danger call 112.')
    + h2p('Government / medical / legal illa', 'Not government / medical / legal',
      'Idhu CodeQor oda help tool, government app illa. Accident steps, CPR, manasu tips general information mattum — medical advice illa. Good Samaritan rights general information — legal advice illa.',
      'This is a CodeQor help tool, not a government app. Accident steps, CPR and Manasu tips are general information — not medical advice. Good Samaritan rights are general information — not legal advice.')
    + h2p('Blood rules', 'Blood rules',
      'Blood-ku panam kekkadhinga, kudukkadhinga. Licensed blood bank / hospital-la mattum donate pannunga. Request / donor details verify pannunga. Fake request, panam kekuradhu, wrong details — report vandha admin remove pannuvaanga, account-um block aagalam.',
      'Never ask or pay money for blood. Donate only at a licensed blood bank / hospital. Verify request/donor details. Fake requests, asking money, wrong details — admin removes them on report and the account may be blocked.')
    + h2p('Fake call + SOS', 'Fake call + SOS',
      'Fake call oru safety tool — thollai-la irundhu escape panna mattum. Yaaraiyum yematha / harassment panna use pannadhinga. SOS message neenga Send tap panna dhaan pogum; check-in timer yaarkum automatic-a alert anuppadhu.',
      'Fake call is a safety tool to escape trouble. Do not use it to cheat or harass anyone. SOS messages go only when you tap Send; the check-in timer never alerts anyone automatically.')
    + h2p('Availability', 'Availability',
      'App "as-is" dhaan — internet, phone, maps service problem-na sila features work aagama pogalam. Emergency numbers offline-layum irukum. Helpline numbers India public numbers; maarina update pannuvom.',
      'The app is provided "as-is" — internet, phone or maps problems may affect some features. Emergency numbers stay available offline. Helplines are public India numbers; we update them if they change.'));
}
function viewAbout() {
  return trustShell(L('About — Uyir Nanban by CodeQor', 'About — Uyir Nanban by CodeQor'),
    'Students + makkaluku orey app-la emergency, women safety, blood, manasu help. Login illama emergency help.',
    'Emergency, women safety, blood and manasu help in one app for students and everyone. Emergency help without login.',
    `<h2>${L('Yen indha app?', 'Why this app?')}</h2>
     <p>${L('Aabathu time-la enna number, enna pesanum, yaarku message pannanum nu theriyama bayam varum. Uyir Nanban andha nimisham clear next step sollum: mudhal-la 112, apram trusted person, apram safe step. CodeQor (Sreejith) students + makkalukaga create panninadhu.',
       'In an emergency, not knowing which number, what to say, or whom to message creates panic. Uyir Nanban gives a clear next step for that moment: 112 first, then a trusted person, then the safe step. Created by CodeQor (Sreejith) for students and everyone.')}</p>
     <h2>${L('Enna pannum / enna pannaadhu', 'What it does / does not do')}</h2>
     <table class="cap-table"><thead><tr><th>${L('Pannum', 'Does')}</th><th>${L('Pannaadhu', 'Does not')}</th></tr></thead>
     <tbody>
       <tr><td>${L('112 / 108 / 181 / 1098 / 1930 / 14416 call links', 'Call links for 112 / 108 / 181 / 1098 / 1930 / 14416')}</td>
           <td>${L('Automatic SMS / WhatsApp anuppadhu', 'Send SMS / WhatsApp automatically')}</td></tr>
       <tr><td>${L('SOS / trip message ready panna', 'Prepare SOS / trip messages')}</td>
           <td>${L('Live location tracking', 'Live location tracking')}</td></tr>
       <tr><td>${L('Accident steps + CPR timer (offline)', 'Accident steps + CPR timer (offline)')}</td>
           <td>${L('Ambulance / police booking', 'Book ambulance / police')}</td></tr>
       <tr><td>${L('Donor search + blood request board', 'Donor search + blood request board')}</td>
           <td>${L('Blood guarantee / panam transaction', 'Guarantee blood / handle money')}</td></tr>
       <tr><td>${L('Mood check-in + breathing + reminder', 'Mood check-in + breathing + reminder')}</td>
           <td>${L('Diagnosis / medical advice', 'Diagnosis / medical advice')}</td></tr>
     </tbody></table>
     <p class="small muted">${L('Version: Night & Dawn upgrade (Dec 2026). Feedback irundha Feedback page-la sollunga.',
       'Version: Night & Dawn upgrade (Dec 2026). Share feedback on the Feedback page.')}</p>`);
}
function viewFeedback() {
  const cats = [['problem', L('Problem', 'Problem')], ['idea', L('Idea', 'Idea')],
    ['blood_report', L('Blood report', 'Blood report')], ['other', L('Vera', 'Other')]];
  return `<div class="reading"><p><a href="#/home">${icon('arrowLeft')} Home</a></p>
  <h1 tabindex="-1">Feedback</h1>
  <div class="panel warn">${icon('alert')}<p>${L('Emergency-na feedback wait pannaadhinga — 112 call pannunga.',
    'In an emergency do not wait for feedback — call 112.')}</p></div>
  <div id="feedbackBox">
  <form class="card" id="feedbackForm">
    <span class="field"><strong>${L('Category', 'Category')}</strong>
      <span class="chip-row" role="group" aria-label="Category">
        ${cats.map(([id, label]) => `<button type="button" class="chip" data-feedback-cat="${id}"
          aria-pressed="${state.feedbackCategory === id}">${esc(label)}</button>`).join('')}
      </span></span>
    <label class="field">${L('Unga peru (optional)', 'Your name (optional)')}
      <input name="name" maxlength="80" autocomplete="name" value="${esc(state.user ? state.user.name : '')}"></label>
    <label class="field">${L('Contact — email / phone (optional)', 'Contact — email / phone (optional)')}
      <span class="helper">${L('Reply venum-na mattum podunga', 'Only if you want a reply')}</span>
      <input name="contact" maxlength="120" autocomplete="email" value="${esc(state.user ? state.user.email : '')}"></label>
    <label class="field">${L('Message', 'Message')}
      <textarea name="message" required maxlength="1000"
        placeholder="${esc(L('Enna problem / idea nu sollunga. Aadhaar / OTP / password type pannadhinga.',
          'Tell us the problem / idea. Do not type Aadhaar / OTP / password.'))}"></textarea></label>
    <button type="submit" class="btn block">${icon('thumbsUp')} ${L('Feedback anuppunga', 'Send feedback')}</button>
    ${navigator.onLine ? '' : `<p class="small muted">${L('Offline-la feedback anuppa mudiyaadhu. Text inga dhaan irukum, online vandha anuppunga.',
      'Feedback cannot send offline. Your text stays here; send when online.')}</p>`}
  </form></div></div>`;
}
function bindFeedback() {
  $$('[data-feedback-cat]').forEach((chip) => chip.addEventListener('click', () => {
    state.feedbackCategory = chip.dataset.feedbackCat;
    $$('[data-feedback-cat]').forEach((c) => c.setAttribute('aria-pressed', String(c === chip)));
  }));
  const form = $('#feedbackForm');
  if (form) form.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const data = formData(form);
    const btn = $('button[type="submit"]', form);
    setBusy(btn, true, L('Anuppuren…', 'Sending…'));
    try {
      await api('/api/feedback', { method: 'POST', body: {
        category: state.feedbackCategory, name: data.name || '',
        contact: data.contact || '', message: data.message } });
      $('#feedbackBox').innerHTML = `<div class="panel good">${icon('check')}<div>
        <p><strong>${L('Feedback anuppiten. Nandri!', 'Feedback sent. Thank you!')}</strong></p>
        <p>${L('Admin paathu, thevai-na unga contact-ku reply pannuvaanga. Emergency-na 112.',
          'Admin will review and reply to your contact if needed. Emergency: 112.')}</p>
        <a class="btn ghost" href="#/home">Home</a></div></div>`;
    } catch (err) {
      setBusy(btn, false);
      toast(navigator.onLine ? err.message
        : L('Offline — feedback anuppa mudiyala. Text inga dhaan iruku.', 'Offline — feedback not sent. Your text stays here.'));
    }
  });
}

/* ---------------- PWA install ---------------- */
function isInstalled() {
  return (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) ||
    window.navigator.standalone === true;
}
function viewInstall() {
  if (isInstalled()) {
    return `<h1 tabindex="-1">${L('Install app', 'Install app')}</h1>
      ${emptyState('checkShield', L('Already install pannirukinga', 'Already installed'),
        L('Home screen-la irundhu Uyir Nanban open pannalam. Offline-layum emergency numbers work aagum.',
          'Open Uyir Nanban from your home screen. Emergency numbers work offline too.'),
        `<a class="btn sos" href="tel:112">${icon('phone')} 112</a>`)}`;
  }
  const isIos = /iphone|ipad|ipod/i.test(navigator.userAgent);
  return `<h1 tabindex="-1">${L('Install app', 'Install app')}</h1>
  <p class="muted">${L('Install panna home screen-la irundhu seekiram open aagum, offline-layum emergency numbers work aagum.',
    'Installed, it opens fast from your home screen and emergency numbers work offline.')}</p>
  <div class="card"><h2>${icon('download')} ${L('Install pannunga', 'Install')}</h2>
    <div id="installAction">${state.installPrompt
      ? `<button type="button" class="btn block" id="installNowBtn">${L('Install pannunga', 'Install now')}</button>`
      : `<p class="muted">${L('Indha browser-la direct install button illa. Keela steps follow pannunga.',
          'No direct install button in this browser. Follow the steps below.')}</p>`}</div>
    <button type="button" class="btn ghost block" id="installLaterBtn">${L('Apram paakalaam', 'Later')}</button>
  </div>
  <div class="card"><h2>${isIos ? 'iPhone / iPad (Safari)' : 'Android (Chrome)'}</h2>
    <ol>${isIos
      ? `<li>${L('Safari-la indha page open pannunga', 'Open this page in Safari')}</li>
         <li>${L('Share button tap pannunga', 'Tap the Share button')}</li>
         <li>${L('"Add to Home Screen" select pannunga', 'Select "Add to Home Screen"')}</li>
         <li>${L('"Add" tap pannunga', 'Tap "Add"')}</li>`
      : `<li>${L('Chrome menu (3 dots) tap pannunga', 'Tap the Chrome menu (3 dots)')}</li>
         <li>${L('"Install app" illa "Add to Home screen" select pannunga', 'Select "Install app" or "Add to Home screen"')}</li>
         <li>${L('"Install" tap pannunga', 'Tap "Install"')}</li>`}</ol>
    ${isIos ? `<p class="small muted">${L('iOS-la notification limit iruku — reminder sila time varama pogalam.',
      'iOS limits notifications — reminders may sometimes not arrive.')}</p>` : ''}
  </div>
  <div class="card"><h2>${isIos ? 'Android (Chrome)' : 'iPhone / iPad (Safari)'}</h2>
    <ol>${isIos
      ? `<li>${L('Chrome menu (3 dots) → "Install app" → Install', 'Chrome menu (3 dots) → "Install app" → Install')}</li>`
      : `<li>${L('Safari Share → "Add to Home Screen" → Add', 'Safari Share → "Add to Home Screen" → Add')}</li>`}</ol></div>`;
}
function bindInstall() {
  const now = $('#installNowBtn');
  if (now) now.addEventListener('click', async () => {
    if (!state.installPrompt) return;
    state.installPrompt.prompt();
    try {
      const choice = await state.installPrompt.userChoice;
      toast(choice && choice.outcome === 'accepted'
        ? L('Install aagudhu. Nandri!', 'Installing. Thank you!')
        : L('Paravala, apram install pannalam.', 'No problem, install later.'));
    } catch { /* prompt dismissed */ }
    state.installPrompt = null;
    render(false);
  });
  const later = $('#installLaterBtn');
  if (later) later.addEventListener('click', () => {
    store.set('uyir_install_dismissed', Date.now());
    toast(L('Sari, apram paakalaam.', 'Okay, later.'));
    location.hash = '#/home';
  });
}

/* ---------------- router ---------------- */
const ROUTES = {
  home: { view: viewHome, bind: bindHome, title: ['Home', 'Home'] },
  situation: { view: () => viewSituation(state.routeParam), bind: () => bindSituation(state.routeParam),
    title: ['Situation help', 'Situation help'] },
  accident: { view: viewAccident, bind: bindAccident, title: ['Accident First Help', 'Accident First Help'] },
  women: { view: viewWomen, bind: bindWomen, title: ['Women Safe Trip', 'Women Safe Trip'] },
  'sos-builder': { view: viewSosBuilder, bind: bindSosBuilder, title: ['SOS Message Builder', 'SOS Message Builder'] },
  nearby: { view: viewNearby, bind: bindNearby, title: ['Nearby Help', 'Nearby Help'] },
  blood: { view: viewBlood, bind: bindBlood, title: ['Blood Help', 'Blood Help'] },
  manasu: { view: viewManasu, bind: bindManasu, title: ['Student Manasu', 'Student Manasu'] },
  account: { view: viewAccount, bind: bindAccount, title: ['Account', 'Account'] },
  admin: { view: viewAdmin, bind: bindAdmin, title: ['Admin', 'Admin'] },
  privacy: { view: viewPrivacy, bind: null, title: ['Privacy', 'Privacy'] },
  terms: { view: viewTerms, bind: null, title: ['Terms', 'Terms'] },
  about: { view: viewAbout, bind: null, title: ['About CodeQor', 'About CodeQor'] },
  feedback: { view: viewFeedback, bind: bindFeedback, title: ['Feedback', 'Feedback'] },
  install: { view: viewInstall, bind: bindInstall, title: ['Install app', 'Install app'] },
};
function parseHash() {
  const raw = (location.hash || '#/home').replace(/^#\/?/, '');
  const [route, param] = raw.split('/');
  return { route: ROUTES[route] ? route : 'home', param: param || '' };
}
let lastRoute = '';
function render(scrollTop = true) {
  const { route, param } = parseHash();
  const changed = route !== lastRoute || param !== state.routeParam;
  if (lastRoute === 'accident' && route !== 'accident' && cpr.timer) stopCpr(true);
  if (lastRoute === 'manasu' && route !== 'manasu') stopBreathing();
  state.route = route;
  state.routeParam = param;
  lastRoute = route;
  // Static pre-JS home is replaced by the enhanced JS home (same 112 hero).
  const staticHome = $('#staticHome');
  if (staticHome) staticHome.classList.add('hidden');
  const def = ROUTES[route];
  const view = $('#view');
  view.innerHTML = def.view();
  view.classList.remove('view-enter');
  void view.offsetWidth;
  if (!reducedMotion()) view.classList.add('view-enter');
  document.title = `${L(def.title[0], def.title[1])} — Uyir Nanban by CodeQor`;
  updateNavActive();
  updateCheckinPill();
  if (def.bind) def.bind();
  if (scrollTop && changed) {
    window.scrollTo(0, 0);
    const h1 = $('h1', view);
    if (h1) { h1.setAttribute('tabindex', '-1'); h1.focus({ preventScroll: true }); }
  }
}

/* ---------------- init ---------------- */
function init() {
  applyTheme(currentTheme(), false);
  applyMotionSetting();
  applyChrome();
  updateOfflineBanner();
  render(true);
  startCheckinTicker();
  updateCheckinPill();
  scheduleReminderCheck();

  $('#langToggle').addEventListener('click', () => {
    state.lang = state.lang === 'en' ? 'tanglish' : 'en';
    store.set('uyir_lang', state.lang);
    applyChrome();
    render(false);
  });
  $('#themeToggle').addEventListener('click', () => {
    applyTheme(currentTheme() === 'dark' ? 'light' : 'dark', true);
  });
  $('#offlineDismiss').addEventListener('click', () => {
    state.offlineDismissed = true;
    updateOfflineBanner();
  });
  window.addEventListener('online', () => { state.offlineDismissed = false; updateOfflineBanner(); toast(L('Online vandhuduchu.', 'Back online.')); });
  window.addEventListener('offline', () => { state.offlineDismissed = false; updateOfflineBanner(); });
  window.addEventListener('hashchange', () => render(true));
  document.addEventListener('keydown', (ev) => {
    if (ev.key === 'Escape') {
      if (!$('#fakeCall').classList.contains('hidden')) hideFakeCall();
      else if ($('#sheetRoot').innerHTML) closeSheet();
    }
  });
  $('#sheetRoot').addEventListener('click', (ev) => {
    if (ev.target.classList && ev.target.classList.contains('sheet-backdrop')) closeSheet();
  });
  window.addEventListener('beforeinstallprompt', (ev) => {
    ev.preventDefault();
    state.installPrompt = ev;
    if (state.route === 'install' || state.route === 'home') render(false);
  });
  window.addEventListener('appinstalled', () => {
    state.installPrompt = null;
    toast(L('Uyir Nanban install aayiduchu. Home screen-la paarunga.', 'Uyir Nanban installed. Check your home screen.'));
    if (state.route === 'install' || state.route === 'home') render(false);
  });
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('/sw.js').catch(() => { /* offline shell is best-effort */ });
  }
  // Refresh session silently — emergency UI never waits for this.
  api('/api/auth/me').then(({ user }) => {
    if (user) {
      state.user = user;
      applyChrome();
      if (['account', 'women', 'blood', 'manasu', 'sos-builder', 'admin'].includes(state.route)) render(false);
    }
  }).catch(() => { /* guest / offline: embedded emergency data already shown */ });
}
document.addEventListener('DOMContentLoaded', init);
