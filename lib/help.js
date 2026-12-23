'use strict';
// Core help content + blood logic. Emergency numbers are public India
// helplines. This is general information only — in danger call 112 first.

const BLOOD_GROUPS = ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'];

// Donor group -> recipient groups it can give red cells to (standard matrix).
const DONOR_TO_RECIPIENTS = {
  'O-': ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'],
  'O+': ['O+', 'A+', 'B+', 'AB+'],
  'A-': ['A-', 'A+', 'AB-', 'AB+'],
  'A+': ['A+', 'AB+'],
  'B-': ['B-', 'B+', 'AB-', 'AB+'],
  'B+': ['B+', 'AB+'],
  'AB-': ['AB-', 'AB+'],
  'AB+': ['AB+'],
};

function isBloodGroup(g) { return BLOOD_GROUPS.includes(g); }

// Donor groups compatible for a recipient, exact group first.
function compatibleDonorGroups(recipientGroup) {
  if (!isBloodGroup(recipientGroup)) return [];
  const donors = BLOOD_GROUPS.filter((d) => DONOR_TO_RECIPIENTS[d].includes(recipientGroup));
  return [recipientGroup, ...donors.filter((d) => d !== recipientGroup)];
}

function canDonateTo(donorGroup, recipientGroup) {
  return isBloodGroup(donorGroup) && isBloodGroup(recipientGroup)
    && DONOR_TO_RECIPIENTS[donorGroup].includes(recipientGroup);
}

const EMERGENCY_NUMBERS = [
  { number: '112', label_tanglish: 'Police / Fire / Ambulance — ellame orey number', label_en: 'Police / Fire / Ambulance — one number for all', kind: 'emergency' },
  { number: '108', label_tanglish: 'Ambulance (accident / uyir aabathu)', label_en: 'Ambulance (accident / life threat)', kind: 'ambulance' },
  { number: '181', label_tanglish: 'Women Helpline — pengaluku aabathu / thunpuruthal', label_en: 'Women Helpline — danger or harassment', kind: 'women' },
  { number: '1098', label_tanglish: 'Child Helpline — kuzhandhaiku aabathu', label_en: 'Child Helpline — child in danger', kind: 'child' },
  { number: '1930', label_tanglish: 'Cyber fraud — online-la panam poachuna udane', label_en: 'Cyber fraud — money lost online, call at once', kind: 'fraud' },
  { number: '14416', label_tanglish: 'Tele-MANAS — manasu kashtam, stress, thanimai', label_en: 'Tele-MANAS — mental distress, stress, loneliness', kind: 'mind' },
];

const SITUATIONS = [
  {
    id: 'accident', icon: '🚑',
    title_tanglish: 'Road accident / yaaravadhu adi pattutaanga',
    title_en: 'Road accident / someone is injured',
    number: '112', also: '108',
    say_tanglish: '"Sir/Madam, road accident aayiduchu. Naan [place / landmark] kitta iruken. [Evlo per] adi pattirukaanga. Ambulance udane anuppunga."',
    say_en: '"There has been a road accident. I am near [place / landmark]. [Number] people are injured. Please send an ambulance at once."',
    steps_tanglish: [
      'Mudhal-la 112 call pannunga. Place / landmark clear-a sollunga.',
      'Road safe-a nu paarunga — vehicle varudha nu check panni, hazard light / warning vaikka sollunga.',
      'Ratham adhigam varudhu-na clean thuni vachu azhuthi pidikkavum (pressure).',
      'Kazhuthu / mudhugu adi sandhegam-na aala nagathadhinga (aabathu idathula irundha mattum nagathunga).',
      'Moochu varala-na CPR start pannunga (Accident tab-la timer iruku).',
      'Ambulance varum varai pakkathula irunga.',
    ],
    steps_en: [
      'Call 112 first. Say the place / landmark clearly.',
      'Check road safety — watch for vehicles, use hazard lights / warning.',
      'Heavy bleeding: press firmly with a clean cloth.',
      'Suspected neck/back injury: do not move the person unless in danger.',
      'No breathing: start CPR (timer in the Accident tab).',
      'Stay nearby until the ambulance arrives.',
    ],
  },
  {
    id: 'women_danger', icon: '🛡️',
    title_tanglish: 'Pengaluku aabathu / yaaravadhu follow pandraanga',
    title_en: 'Woman in danger / being followed',
    number: '112', also: '181',
    say_tanglish: '"Sir/Madam, enakku aabathu. Naan [place] kitta iruken. Oru aalu enna follow pandraan / thunpuruthuraan. Police udane anuppunga."',
    say_en: '"I am in danger. I am near [place]. A man is following / harassing me. Please send police at once."',
    steps_tanglish: [
      'Aabathu ippo irundha 112 call pannunga. Pesamudiyala-na call open-la veinga.',
      'Makkal irukura idam / kadai / bus stop pakkam ponga.',
      'Trusted person-ku location + vehicle number WhatsApp pannunga (Women Safe tab).',
      'Apram 181 Women Helpline-la complaint / help kelunga.',
    ],
    steps_en: [
      'If danger is now, call 112. If you cannot speak, keep the call open.',
      'Move towards people / a shop / bus stop.',
      'WhatsApp your location + vehicle number to a trusted person (Women Safe tab).',
      'Then call 181 Women Helpline for complaint / support.',
    ],
  },
  {
    id: 'fire', icon: '🔥',
    title_tanglish: 'Fire / gas leak',
    title_en: 'Fire / gas leak',
    number: '112', also: null,
    say_tanglish: '"Sir/Madam, [place]-la fire / gas leak. Makkal ulla irukaanga / veliya vandhutaanga. Fire service udane anuppunga."',
    say_en: '"There is a fire / gas leak at [place]. People are inside / have come out. Please send the fire service at once."',
    steps_tanglish: [
      'Ellarum veliya ponga. Lift use pannadhinga.',
      'Gas smell vandha switch on/off pannadhinga, veliya poi 112 call pannunga.',
      'Porul edukka thirumba ulla pogadhinga.',
    ],
    steps_en: [
      'Everyone get out. Do not use the lift.',
      'Gas smell: do not touch switches; go outside and call 112.',
      'Do not go back inside for belongings.',
    ],
  },
  {
    id: 'child', icon: '🧒',
    title_tanglish: 'Kuzhandhaiku aabathu / kaanom',
    title_en: 'Child in danger / missing',
    number: '1098', also: '112',
    say_tanglish: '"Sir/Madam, oru kuzhandhaiku aabathu / kuzhandhai kaanom. Naan [place] kitta iruken. Kuzhandhai vayasu [x], [dress colour] potiruku."',
    say_en: '"A child is in danger / missing. I am near [place]. The child is [age], wearing [dress colour]."',
    steps_tanglish: [
      'Kuzhandhai pakkathula safe-a irunga, thaniya vidathinga.',
      '1098 call pannunga; udane aabathu-na 112.',
      'Kuzhandhai photo / dress details ready-a veinga.',
    ],
    steps_en: [
      'Stay with the child safely; do not leave them alone.',
      'Call 1098; if immediate danger, 112.',
      'Keep the child photo / dress details ready.',
    ],
  },
  {
    id: 'fraud', icon: '💸',
    title_tanglish: 'Online fraud — panam poachu',
    title_en: 'Online fraud — money lost',
    number: '1930', also: null,
    say_tanglish: '"Sir/Madam, online fraud-la en panam poachu. [Evlo] rupees, [time]-ku. Transaction freeze panna help pannunga."',
    say_en: '"I lost money in online fraud. [Amount] rupees at [time]. Please help freeze the transaction."',
    steps_tanglish: [
      'Udane 1930 call pannunga — seekiram sonna freeze chance adhigam.',
      'Bank-ku call panni account / UPI block sollunga.',
      'OTP / PIN yaarkittayum solladhinga. Screenshot proof veinga.',
      'cybercrime.gov.in-la complaint podunga.',
    ],
    steps_en: [
      'Call 1930 at once — faster report, better freeze chance.',
      'Call your bank and ask to block account / UPI.',
      'Never share OTP / PIN. Keep screenshot proof.',
      'File a complaint at cybercrime.gov.in.',
    ],
  },
  {
    id: 'feeling_low', icon: '💙',
    title_tanglish: 'Manasu romba kashtam / thaniya feel aagudhu',
    title_en: 'Feeling very low / lonely',
    number: '14416', also: '112',
    say_tanglish: '"Hello, enakku manasu romba kashtama iruku. Konjam pesa mudiyuma? Naan thaniya feel pandren."',
    say_en: '"Hello, I am feeling very low. Can I talk for a while? I feel alone."',
    steps_tanglish: [
      'Neenga thaniya illa. 14416 Tele-MANAS free, 24 hours, Tamil pesuvaanga.',
      'Trusted friend / family / teacher orutharuku message pannunga (Manasu tab-la ready text iruku).',
      'Ungaluke aabathu seiya thonina udane 112 call pannunga, pakkathula irukavanga kitta sollunga.',
      'Thanni kudinga, konjam veliya nadanga, inniki oru chinna task mattum paarunga.',
    ],
    steps_en: [
      'You are not alone. 14416 Tele-MANAS is free, 24 hours.',
      'Message a trusted friend / family / teacher (ready text in Manasu tab).',
      'If you feel you may harm yourself, call 112 at once and tell someone nearby.',
      'Drink water, walk a little, take just one small task today.',
    ],
  },
];

const ACCIDENT_GUIDE = {
  disclaimer_tanglish: 'Idhu general information mattum. Mudhal-la 112 call pannunga. Idhu medical advice illa.',
  disclaimer_en: 'General information only. Call 112 first. This is not medical advice.',
  steps: [
    { title_tanglish: '1. 112 call pannunga', title_en: '1. Call 112', body_tanglish: 'Place / landmark, evlo per adi, enna aachu nu clear-a sollunga. Phone speaker-la vechu help pannunga.', body_en: 'Say place/landmark, how many injured, what happened. Keep phone on speaker while helping.' },
    { title_tanglish: '2. Scene safe aakkunga', title_en: '2. Make the scene safe', body_tanglish: 'Vehicle varudha paarunga. Hazard light, warning triangle / thuni veinga. Neenga road naduvula nikkaadhinga.', body_en: 'Watch traffic. Hazard lights / warning. Do not stand in the middle of the road.' },
    { title_tanglish: '3. Response check', title_en: '3. Check response', body_tanglish: 'Thol-la thatti koopidunga: "Hello, kekudha?" Response illa-na moochu varudha 10 seconds paarunga.', body_en: 'Tap shoulders and call out. No response: check breathing for 10 seconds.' },
    { title_tanglish: '4. Ratham stop pannunga', title_en: '4. Stop bleeding', body_tanglish: 'Clean thuni / kai vachu kaayam mela azhuthi pidikkavum. Thuni full aana mela innoru thuni, keezha edukkathinga.', body_en: 'Press firmly on the wound with clean cloth/hand. If soaked, add another cloth on top; do not remove.' },
    { title_tanglish: '5. Nagathadhinga (caution)', title_en: '5. Do not move (caution)', body_tanglish: 'Kazhuthu / mudhugu adi sandhegam-na aala nagathadhinga. Fire / vehicle aabathu irundha mattum safe idathuku nagathunga.', body_en: 'Suspected neck/back injury: do not move. Move only if fire/traffic danger.' },
    { title_tanglish: '6. CPR — moochu varala-na', title_en: '6. CPR — if not breathing', body_tanglish: 'Nenju naduvula rendu kai vechu, nimishathuku 100-120 thadava, 5-6 cm azhuthunga. 30 compression apram moochu check. Keela timer use pannunga. Ambulance varum varai niruthadhinga.', body_en: 'Centre of chest, both hands, 100-120 per minute, 5-6 cm deep. Use the timer below. Continue until ambulance arrives.' },
    { title_tanglish: '7. Recovery position', title_en: '7. Recovery position', body_tanglish: 'Moochu varudhu aana mayakkam-na, pakkavaatula padukka veinga (mudhugu adi sandhegam illana). Vaai clear-a veinga.', body_en: 'Breathing but unconscious: lay on side (if no spine injury suspected). Keep airway clear.' },
    { title_tanglish: '8. Hospital / family', title_en: '8. Hospital / family', body_tanglish: 'Pakkathula hospital-ku ambulance-la anuppunga. Family number therindha call pannunga. Vehicle number photo edunga.', body_en: 'Send by ambulance to nearest hospital. Call family if known. Photograph vehicle number.' },
  ],
  rights_tanglish: [
    'Good Samaritan sattam (Motor Vehicles Act Section 134A): accident-la help pannina ungaluku civil/criminal case varadhu.',
    'Peru, phone number, address solla kattayam illa. Help pannitu neenga kelambalam.',
    'Hospital ungalai niruthavo, panam kattavo solla mudiyaadhu.',
    'Cashless treatment scheme: road accident victims-ku first 7 days-la ₹1.5 lakh varai cashless treatment (police-ku 24 hours-la inform pannanum) — hospital-la kelunga.',
  ],
  rights_en: [
    'Good Samaritan law (Motor Vehicles Act Section 134A): helping at an accident cannot bring a civil/criminal case on you.',
    'You need not give name, phone or address. You may leave after helping.',
    'Hospital cannot detain you or make you pay.',
    'Cashless treatment scheme: up to ₹1.5 lakh cashless treatment in first 7 days for road accident victims (police informed within 24 hours) — ask at hospital.',
  ],
};

const DAILY_TASKS = [
  '10 nimisham veliya nadanga',
  'Oru friend-ku "eppadi iruka?" message pannunga',
  'Room / desk konjam clean pannunga',
  'Oru paatu full-a kelunga, phone pakkathula veinga',
  'Thanni nalla kudinga, oru pazham saapdunga',
  'Inniki nadandha oru nalla vishayam note pannunga',
  '5 nimisham breathing exercise pannunga',
  'Amma/Appa/akka/anna orutharuku call pannunga',
  'Padippu: 25 nimisham oru topic mattum, apram break',
  'Seekiram thoonga try pannunga — phone 30 nimisham munnadi off',
];

const EXAM_TIPS = [
  'Periya syllabus-a chinna chinna topic-a pirichu, oru naal-ku 3 topic mattum plan pannunga.',
  '25 nimisham padippu + 5 nimisham break (Pomodoro). Break-la phone scroll pannadhinga, ezhundhu nadanga.',
  'Thoongama padikkadhinga — 6-8 hours sleep memory-ku mukkiyam.',
  'Puriyala-na teacher / friend kitta kelunga. Kelvi kekuradhu weakness illa.',
  'Mark mattum unga value illa. Kashtama irundha trusted person kitta sollunga.',
  'Exam munnadi naal pudhu topic start pannadhinga, revision + rest.',
];


// Nearby Help categories — static templates only. No paid API key, and the
// server never receives or stores the user's location: the frontend fills
// {lat}/{lng} (tap-only geolocation) or {area} (typed) into these links and
// the user navigates to the maps site themselves.
const NEARBY_CATEGORIES = [
  { id: 'hospital', icon: 'hospital', label_tanglish: 'Hospital', label_en: 'Hospital',
    search_query: 'hospital', emergency_number: '108' },
  { id: 'police', icon: 'police', label_tanglish: 'Police station', label_en: 'Police station',
    search_query: 'police station', emergency_number: '112' },
  { id: 'blood_bank', icon: 'droplet', label_tanglish: 'Blood bank', label_en: 'Blood bank',
    search_query: 'blood bank', emergency_number: null },
  { id: 'pharmacy', icon: 'pharmacy', label_tanglish: 'Pharmacy / medical shop', label_en: 'Pharmacy',
    search_query: 'pharmacy', emergency_number: null },
].map((c) => ({
  ...c,
  map_query_template: `${c.search_query} near {lat},{lng}`,
  map_url_template: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(c.search_query)}%20near%20{lat}%2C{lng}`,
  map_area_url_template: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(c.search_query)}%20near%20{area}`,
  osm_url_template: `https://www.openstreetmap.org/search?query=${encodeURIComponent(c.search_query)}%20near%20{area}`,
}));

module.exports = {

  BLOOD_GROUPS, DONOR_TO_RECIPIENTS, isBloodGroup, compatibleDonorGroups,
  canDonateTo, EMERGENCY_NUMBERS, NEARBY_CATEGORIES, SITUATIONS, ACCIDENT_GUIDE, DAILY_TASKS, EXAM_TIPS,
};
