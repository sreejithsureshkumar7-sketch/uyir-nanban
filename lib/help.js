'use strict';
// Core help content + blood-group information (official Blood Help only:
// no donor list, no blood request board). Emergency numbers are public India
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
  { number: '112', label_ta: 'காவல் / தீயணைப்பு / ஆம்புலன்ஸ் — அனைத்திற்கும் ஒரே எண்', label_en: 'Police / Fire / Ambulance — one number for all', kind: 'emergency' },
  { number: '1091', label_ta: 'சிங்கப்பெண் படை — பெண்கள் பாதுகாப்பு (தமிழ்நாடு)', label_en: 'Singappen Force — women safety (Tamil Nadu)', kind: 'women' },
  { number: '181', label_ta: 'பெண்கள் உதவி எண் — ஆபத்து அல்லது துன்புறுத்தல்', label_en: 'Women Helpline — danger or harassment', kind: 'women' },
  { number: '108', label_ta: 'ஆம்புலன்ஸ் (விபத்து / உயிர் ஆபத்து)', label_en: 'Ambulance (accident / life threat)', kind: 'ambulance' },
  { number: '104', label_ta: 'தமிழ்நாடு சுகாதார உதவி எண்', label_en: 'TN Health Helpline', kind: 'health' },
  { number: '1098', label_ta: 'குழந்தைகள் உதவி எண் — குழந்தை ஆபத்தில்', label_en: 'Child Helpline — child in danger', kind: 'child' },
  { number: '1930', label_ta: 'இணைய மோசடி — ஆன்லைனில் பணம் போனால் உடனே', label_en: 'Cyber fraud — money lost online, call at once', kind: 'fraud' },
  { number: '14416', label_ta: 'Tele-MANAS — மனக் கஷ்டம், மன அழுத்தம், தனிமை', label_en: 'Tele-MANAS — mental distress, stress, loneliness', kind: 'mind' },
];

const SITUATIONS = [
  {
    id: 'accident', icon: '🚑',
    title_ta: 'சாலை விபத்து / யாராவது காயமடைந்துள்ளார்',
    title_en: 'Road accident / someone is injured',
    number: '112', also: '108',
    say_ta: '"சாலை விபத்து நடந்துவிட்டது. நான் [இடம் / அடையாளம்] அருகில் இருக்கிறேன். [எத்தனை பேர்] காயமடைந்துள்ளனர். உடனே ஆம்புலன்ஸ் அனுப்பவும்."',
    say_en: '"There has been a road accident. I am near [place / landmark]. [Number] people are injured. Please send an ambulance at once."',
    steps_ta: [
      'முதலில் 112-ஐ அழைக்கவும். இடம் / அடையாளத்தைத் தெளிவாகச் சொல்லவும்.',
      'சாலைப் பாதுகாப்பைச் சரிபார்க்கவும் — வாகனங்களைக் கவனிக்கவும், எச்சரிக்கை விளக்கு / எச்சரிக்கையைப் பயன்படுத்தவும்.',
      'அதிக இரத்தம் வந்தால் சுத்தமான துணியால் உறுதியாக அழுத்தவும்.',
      'கழுத்து/முதுகுக் காயம் எனச் சந்தேகம் இருந்தால் அந்த நபரை நகர்த்தாதீர்கள், ஆபத்தில் இருந்தால் தவிர.',
      'மூச்சு வரவில்லை என்றால் CPR தொடங்கவும் (விபத்துப் பக்கத்தில் நேரக்கருவி உள்ளது).',
      'ஆம்புலன்ஸ் வரும் வரை அருகில் இருக்கவும்.',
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
    title_ta: 'பெண் ஆபத்தில் / பின்தொடரப்படுகிறார்',
    title_en: 'Woman in danger / being followed',
    number: '112', also: '181',
    say_ta: '"நான் ஆபத்தில் இருக்கிறேன். நான் [இடம்] அருகில் இருக்கிறேன். ஒரு நபர் என்னைப் பின்தொடர்கிறார் / துன்புறுத்துகிறார். உடனே காவலர்களை அனுப்பவும்."',
    say_en: '"I am in danger. I am near [place]. A man is following / harassing me. Please send police at once."',
    steps_ta: [
      'ஆபத்து இப்போது இருந்தால் 112-ஐ அழைக்கவும். பேச முடியாவிட்டால் அழைப்பைத் திறந்தே வைக்கவும்.',
      'மக்கள் / கடை / பேருந்து நிறுத்தம் நோக்கி நகரவும்.',
      'உங்கள் இருப்பிடம் + வாகன எண்ணை நம்பிக்கையான நபருக்கு WhatsApp செய்யவும் (பெண்கள் பாதுகாப்புப் பக்கம்).',
      'பிறகு புகார் / ஆதரவிற்கு 181 பெண்கள் உதவி எண்ணை அழைக்கவும்.',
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
    title_ta: 'தீ / எரிவாயுக் கசிவு',
    title_en: 'Fire / gas leak',
    number: '112', also: null,
    say_ta: '"[இடம்]-இல் தீ / எரிவாயுக் கசிவு உள்ளது. மக்கள் உள்ளே இருக்கிறார்கள் / வெளியே வந்துவிட்டார்கள். உடனே தீயணைப்புப் படையை அனுப்பவும்."',
    say_en: '"There is a fire / gas leak at [place]. People are inside / have come out. Please send the fire service at once."',
    steps_ta: [
      'எல்லோரும் வெளியே செல்லவும். மின்தூக்கியைப் பயன்படுத்தாதீர்கள்.',
      'எரிவாயு வாசனை வந்தால் சுவிட்சுகளைத் தொடாதீர்கள்; வெளியே சென்று 112-ஐ அழைக்கவும்.',
      'பொருட்களுக்காக மீண்டும் உள்ளே செல்லாதீர்கள்.',
    ],
    steps_en: [
      'Everyone get out. Do not use the lift.',
      'Gas smell: do not touch switches; go outside and call 112.',
      'Do not go back inside for belongings.',
    ],
  },
  {
    id: 'child', icon: '🧒',
    title_ta: 'குழந்தை ஆபத்தில் / காணவில்லை',
    title_en: 'Child in danger / missing',
    number: '1098', also: '112',
    say_ta: '"ஒரு குழந்தை ஆபத்தில் உள்ளது / காணவில்லை. நான் [இடம்] அருகில் இருக்கிறேன். குழந்தையின் வயது [வயது], [ஆடை நிறம்] அணிந்துள்ளது."',
    say_en: '"A child is in danger / missing. I am near [place]. The child is [age], wearing [dress colour]."',
    steps_ta: [
      'குழந்தையுடன் பாதுகாப்பாக இருக்கவும்; தனியாக விடாதீர்கள்.',
      '1098-ஐ அழைக்கவும்; உடனடி ஆபத்து என்றால் 112.',
      'குழந்தையின் புகைப்படம் / ஆடை விவரங்களைத் தயாராக வைக்கவும்.',
    ],
    steps_en: [
      'Stay with the child safely; do not leave them alone.',
      'Call 1098; if immediate danger, 112.',
      'Keep the child photo / dress details ready.',
    ],
  },
  {
    id: 'fraud', icon: '💸',
    title_ta: 'ஆன்லைன் மோசடி — பணம் போனது',
    title_en: 'Online fraud — money lost',
    number: '1930', also: null,
    say_ta: '"ஆன்லைன் மோசடியில் என் பணம் போனது. [தொகை] ரூபாய், [நேரம்]-இல். பரிவர்த்தனையை முடக்க உதவவும்."',
    say_en: '"I lost money in online fraud. [Amount] rupees at [time]. Please help freeze the transaction."',
    steps_ta: [
      'உடனே 1930-ஐ அழைக்கவும் — விரைவாகப் புகாரளித்தால் முடக்கும் வாய்ப்பு அதிகம்.',
      'உங்கள் வங்கியை அழைத்துக் கணக்கு / UPI-ஐத் தடுக்கச் சொல்லவும்.',
      'OTP / PIN-ஐ ஒருபோதும் பகிராதீர்கள். திரைப் படச் சான்றை வைக்கவும்.',
      'cybercrime.gov.in-இல் புகார் அளிக்கவும்.',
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
    title_ta: 'மிகவும் மனக் கஷ்டம் / தனிமை',
    title_en: 'Feeling very low / lonely',
    number: '14416', also: '112',
    say_ta: '"வணக்கம், நான் மிகவும் மனக் கஷ்டமாக உணர்கிறேன். சிறிது நேரம் பேச முடியுமா? நான் தனியாக உணர்கிறேன்."',
    say_en: '"Hello, I am feeling very low. Can I talk for a while? I feel alone."',
    steps_ta: [
      'நீங்கள் தனியாக இல்லை. 14416 Tele-MANAS இலவசம், 24 மணி நேரமும்.',
      'நம்பிக்கையான நண்பர் / குடும்பம் / ஆசிரியருக்குச் செய்தி அனுப்பவும் (மாணவர் மனம் பக்கத்தில் தயார் உரை உள்ளது).',
      'உங்களுக்கே தீங்கு செய்யத் தோன்றினால் உடனே 112-ஐ அழைத்து, அருகிலுள்ளவரிடம் சொல்லவும்.',
      'தண்ணீர் குடிக்கவும், சிறிது நடக்கவும், இன்று ஒரு சிறிய பணியை மட்டும் எடுக்கவும்.',
    ],
    steps_en: [
      'You are not alone. 14416 Tele-MANAS is free, 24 hours.',
      'Message a trusted friend / family / teacher (ready text on Student Mind page).',
      'If you feel you may harm yourself, call 112 at once and tell someone nearby.',
      'Drink water, walk a little, take just one small task today.',
    ],
  },
];

const ACCIDENT_GUIDE = {
  disclaimer_ta: 'பொதுவான தகவல் மட்டுமே. முதலில் 112-ஐ அழைக்கவும். இது மருத்துவ ஆலோசனை அல்ல.',
  disclaimer_en: 'General information only. Call 112 first. This is not medical advice.',
  steps: [
    { title_ta: '1. 112-ஐ அழைக்கவும்', title_en: '1. Call 112', body_ta: 'இடம்/அடையாளம், எத்தனை பேர் காயம், என்ன நடந்தது எனச் சொல்லவும். உதவும்போது தொலைபேசியை ஒலிபெருக்கியில் வைக்கவும்.', body_en: 'Say place/landmark, how many injured, what happened. Keep phone on speaker while helping.' },
    { title_ta: '2. இடத்தைப் பாதுகாப்பாக்கவும்', title_en: '2. Make the scene safe', body_ta: 'போக்குவரத்தைக் கவனிக்கவும். எச்சரிக்கை விளக்குகள் / எச்சரிக்கை. சாலையின் நடுவில் நிற்காதீர்கள்.', body_en: 'Watch traffic. Hazard lights / warning. Do not stand in the middle of the road.' },
    { title_ta: '3. பதிலைச் சரிபார்க்கவும்', title_en: '3. Check response', body_ta: 'தோள்களைத் தட்டி அழைக்கவும். பதில் இல்லை என்றால்: 10 வினாடிகள் மூச்சைச் சரிபார்க்கவும்.', body_en: 'Tap shoulders and call out. No response: check breathing for 10 seconds.' },
    { title_ta: '4. இரத்தத்தை நிறுத்தவும்', title_en: '4. Stop bleeding', body_ta: 'சுத்தமான துணி/கையால் காயத்தின் மீது உறுதியாக அழுத்தவும். நனைந்தால் மேலே இன்னொரு துணியை வைக்கவும்; அகற்றாதீர்கள்.', body_en: 'Press firmly on the wound with clean cloth/hand. If soaked, add another cloth on top; do not remove.' },
    { title_ta: '5. நகர்த்தாதீர்கள் (எச்சரிக்கை)', title_en: '5. Do not move (caution)', body_ta: 'கழுத்து/முதுகுக் காயம் எனச் சந்தேகம் இருந்தால் நகர்த்தாதீர்கள். தீ/போக்குவரத்து ஆபத்து இருந்தால் மட்டுமே நகர்த்தவும்.', body_en: 'Suspected neck/back injury: do not move. Move only if fire/traffic danger.' },
    { title_ta: '6. CPR — மூச்சு வரவில்லை என்றால்', title_en: '6. CPR — if not breathing', body_ta: 'நெஞ்சின் நடுவில், இரு கைகளால், நிமிடத்திற்கு 100-120 முறை, 5-6 செ.மீ. ஆழம் அழுத்தவும். 30 அழுத்தங்களுக்குப் பிறகு மூச்சைச் சரிபார்க்கவும். கீழுள்ள நேரக்கருவியைப் பயன்படுத்தவும். ஆம்புலன்ஸ் வரும் வரை தொடரவும்.', body_en: 'Centre of chest, both hands, 100-120 per minute, 5-6 cm deep. Use the timer below. Continue until ambulance arrives.' },
    { title_ta: '7. மீட்பு நிலை', title_en: '7. Recovery position', body_ta: 'மூச்சு வருகிறது ஆனால் மயக்கம் என்றால்: பக்கவாட்டில் படுக்க வைக்கவும் (முதுகுக் காயம் சந்தேகம் இல்லை என்றால்). மூச்சுப் பாதையைத் தெளிவாக வைக்கவும்.', body_en: 'Breathing but unconscious: lay on side (if no spine injury suspected). Keep airway clear.' },
    { title_ta: '8. மருத்துவமனை / குடும்பம்', title_en: '8. Hospital / family', body_ta: 'அருகிலுள்ள மருத்துவமனைக்கு ஆம்புலன்ஸில் அனுப்பவும். தெரிந்தால் குடும்பத்தை அழைக்கவும். வாகன எண்ணைப் புகைப்படம் எடுக்கவும்.', body_en: 'Send by ambulance to nearest hospital. Call family if known. Photograph vehicle number.' },
  ],
  rights_ta: [
    'நல்ல சமாரியன் சட்டம் (மோட்டார் வாகனச் சட்டம் பிரிவு 134A): விபத்தில் உதவினால் உங்கள் மீது உரிமை/குற்ற வழக்கு வராது.',
    'பெயர், தொலைபேசி அல்லது முகவரியைக் கொடுக்க வேண்டியதில்லை. உதவிய பிறகு நீங்கள் செல்லலாம்.',
    'மருத்துவமனை உங்களைத் தடுக்கவோ பணம் கட்டச் சொல்லவோ முடியாது.',
    'பணமில்லா சிகிச்சைத் திட்டம்: சாலை விபத்தில் பாதிக்கப்பட்டவர்களுக்கு முதல் 7 நாட்களில் ₹1.5 லட்சம் வரை பணமில்லா சிகிச்சை (24 மணி நேரத்திற்குள் காவல்துறைக்குத் தெரிவிக்க வேண்டும்) — மருத்துவமனையில் கேட்கவும்.',
  ],
  rights_en: [
    'Good Samaritan law (Motor Vehicles Act Section 134A): helping at an accident cannot bring a civil/criminal case on you.',
    'You need not give name, phone or address. You may leave after helping.',
    'Hospital cannot detain you or make you pay.',
    'Cashless treatment scheme: up to ₹1.5 lakh cashless treatment in first 7 days for road accident victims (police informed within 24 hours) — ask at hospital.',
  ],
};

const DAILY_TASKS = [
  { ta: '10 நிமிடங்கள் வெளியே நடக்கவும்', en: 'Walk outside for 10 minutes' },
  { ta: 'ஒரு நண்பருக்கு "எப்படி இருக்கிறீர்கள்?" எனச் செய்தி அனுப்பவும்', en: 'Message a friend: "how are you?"' },
  { ta: 'உங்கள் அறை / மேசையைச் சிறிது சுத்தம் செய்யவும்', en: 'Clean your room / desk a little' },
  { ta: 'ஒரு முழுப் பாடலைக் கேட்கவும், தொலைபேசியை ஒதுக்கி வைக்கவும்', en: 'Listen to one full song, phone kept aside' },
  { ta: 'தண்ணீர் நன்றாகக் குடிக்கவும், ஒரு பழம் சாப்பிடவும்', en: 'Drink water well, eat a fruit' },
  { ta: 'இன்று நடந்த ஒரு நல்ல விஷயத்தைக் குறிக்கவும்', en: 'Note one good thing that happened today' },
  { ta: '5 நிமிடங்கள் மூச்சுப் பயிற்சி செய்யவும்', en: 'Do the breathing exercise for 5 minutes' },
  { ta: 'குடும்ப உறுப்பினர் ஒருவரை அழைக்கவும்', en: 'Call a family member' },
  { ta: 'படிப்பு: 25 நிமிடங்கள் ஒரு தலைப்பு மட்டும், பிறகு இடைவேளை', en: 'Study: one topic for 25 minutes, then a break' },
  { ta: 'சீக்கிரம் தூங்க முயற்சிக்கவும் — 30 நிமிடங்களுக்கு முன் தொலைபேசியை அணைக்கவும்', en: 'Try to sleep early — phone off 30 minutes before' },
];

const EXAM_TIPS = [
  { ta: 'பாடத்திட்டத்தைச் சிறிய தலைப்புகளாகப் பிரித்து, ஒரு நாளைக்கு 3 தலைப்புகளை மட்டும் திட்டமிடவும்.', en: 'Split the syllabus into small topics; plan only 3 topics a day.' },
  { ta: '25 நிமிடங்கள் படிப்பு + 5 நிமிடங்கள் இடைவேளை. இடைவேளையில் நடக்கவும் — தொலைபேசியைப் பார்க்காதீர்கள்.', en: '25 minutes study + 5 minutes break. In the break, walk — do not scroll.' },
  { ta: 'தூங்காமல் படிக்காதீர்கள் — 6-8 மணி நேரத் தூக்கம் நினைவிற்கு முக்கியம்.', en: 'Do not study without sleep — 6-8 hours matters for memory.' },
  { ta: 'புரியவில்லை என்றால் ஆசிரியர்/நண்பரிடம் கேட்கவும். கேட்பது பலவீனம் அல்ல.', en: 'If you do not understand, ask a teacher/friend. Asking is not weakness.' },
  { ta: 'மதிப்பெண்கள் உங்கள் மதிப்பு அல்ல. கஷ்டமாக இருந்தால் நம்பிக்கையான நபரிடம் சொல்லவும்.', en: 'Marks are not your value. If it feels hard, tell a trusted person.' },
  { ta: 'தேர்விற்கு முந்தைய நாள்: புதிய தலைப்புகள் வேண்டாம், திருப்புதல் + ஓய்வு.', en: 'Day before exam: no new topics, revision + rest.' },
];


// Nearby Help categories — static templates only. No paid API key, and the
// server never receives or stores the user's location: the frontend fills
// {lat}/{lng} (tap-only geolocation) or {area} (typed) into these links and
// the user navigates to the maps site themselves.
const NEARBY_CATEGORIES = [
  { id: 'hospital', icon: 'hospital', label_ta: 'மருத்துவமனை', label_en: 'Hospital',
    search_query: 'hospital', emergency_number: '108' },
  { id: 'police', icon: 'police', label_ta: 'காவல் நிலையம்', label_en: 'Police station',
    search_query: 'police station', emergency_number: '112' },
  { id: 'blood_bank', icon: 'droplet', label_ta: 'இரத்த வங்கி', label_en: 'Blood bank',
    search_query: 'blood bank', emergency_number: null },
  { id: 'pharmacy', icon: 'pharmacy', label_ta: 'மருந்தகம்', label_en: 'Pharmacy',
    search_query: 'pharmacy', emergency_number: null },
].map((c) => ({
  ...c,
  map_query_template: `${c.search_query} near {lat},{lng}`,
  map_url_template: `https://www.google.com/maps/search/${encodeURIComponent(c.search_query)}%20near%20{lat}%2C{lng}`,
  map_area_url_template: `https://www.google.com/maps/search/${encodeURIComponent(c.search_query)}%20near%20{area}`,
}));

module.exports = {

  BLOOD_GROUPS, DONOR_TO_RECIPIENTS, isBloodGroup, compatibleDonorGroups,
  canDonateTo, EMERGENCY_NUMBERS, NEARBY_CATEGORIES, SITUATIONS, ACCIDENT_GUIDE, DAILY_TASKS, EXAM_TIPS,
};
