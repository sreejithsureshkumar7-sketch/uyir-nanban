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
    { number: '112', ta: 'காவல் / தீயணைப்பு / ஆம்புலன்ஸ் — அனைத்திற்கும் ஒரே எண்', en: 'Police / Fire / Ambulance — one number for all' },
    { number: '108', ta: 'ஆம்புலன்ஸ் (விபத்து / உயிர் ஆபத்து)', en: 'Ambulance (accident / life threat)' },
    { number: '181', ta: 'பெண்கள் உதவி எண் — ஆபத்து அல்லது துன்புறுத்தல்', en: 'Women Helpline — danger or harassment' },
    { number: '1098', ta: 'குழந்தைகள் உதவி எண் — குழந்தை ஆபத்தில்', en: 'Child Helpline — child in danger' },
    { number: '1930', ta: 'இணைய மோசடி — ஆன்லைனில் பணம் போனால் உடனே', en: 'Cyber fraud — money lost online, call at once' },
    { number: '14416', ta: 'Tele-MANAS — மனக் கஷ்டம், மன அழுத்தம், தனிமை', en: 'Tele-MANAS — mental distress, stress, loneliness' },
  ],
  situations: [
    { id: 'accident', icon: 'carCrash', short_ta: 'சாலை விபத்து', short_en: 'Road accident',
      title_ta: 'சாலை விபத்து / யாராவது காயமடைந்துள்ளார்', title_en: 'Road accident / someone is injured',
      number: '112', also: '108',
      say_ta: '"சாலை விபத்து நடந்துவிட்டது. நான் [இடம் / அடையாளம்] அருகில் இருக்கிறேன். [எத்தனை பேர்] காயமடைந்துள்ளனர். உடனே ஆம்புலன்ஸ் அனுப்பவும்."',
      say_en: '"There has been a road accident. I am near [place / landmark]. [Number] people are injured. Please send an ambulance at once."',
      steps_ta: ['முதலில் 112-ஐ அழைக்கவும். இடம் / அடையாளத்தைத் தெளிவாகச் சொல்லவும்.', 'சாலைப் பாதுகாப்பைச் சரிபார்க்கவும் — வாகனங்களைக் கவனிக்கவும், எச்சரிக்கை விளக்கு / எச்சரிக்கையைப் பயன்படுத்தவும்.', 'அதிக இரத்தம் வந்தால் சுத்தமான துணியால் உறுதியாக அழுத்தவும்.', 'கழுத்து/முதுகுக் காயம் எனச் சந்தேகம் இருந்தால் அந்த நபரை நகர்த்தாதீர்கள், ஆபத்தில் இருந்தால் தவிர.', 'மூச்சு வரவில்லை என்றால் CPR தொடங்கவும் (விபத்துப் பக்கத்தில் நேரக்கருவி உள்ளது).', 'ஆம்புலன்ஸ் வரும் வரை அருகில் இருக்கவும்.'],
      steps_en: ['Call 112 first. Say the place / landmark clearly.', 'Check road safety — watch for vehicles, use hazard lights / warning.', 'Heavy bleeding: press firmly with a clean cloth.', 'Suspected neck/back injury: do not move the person unless in danger.', 'No breathing: start CPR (timer on the Accident page).', 'Stay nearby until the ambulance arrives.'] },
    { id: 'women_danger', icon: 'shield', short_ta: 'பெண்கள் ஆபத்தில்', short_en: 'Women in danger',
      title_ta: 'பெண் ஆபத்தில் / பின்தொடரப்படுகிறார்', title_en: 'Woman in danger / being followed',
      number: '112', also: '181',
      say_ta: '"நான் ஆபத்தில் இருக்கிறேன். நான் [இடம்] அருகில் இருக்கிறேன். ஒரு நபர் என்னைப் பின்தொடர்கிறார் / துன்புறுத்துகிறார். உடனே காவலர்களை அனுப்பவும்."',
      say_en: '"I am in danger. I am near [place]. A man is following / harassing me. Please send police at once."',
      steps_ta: ['ஆபத்து இப்போது இருந்தால் 112-ஐ அழைக்கவும். பேச முடியாவிட்டால் அழைப்பைத் திறந்தே வைக்கவும்.', 'மக்கள் / கடை / பேருந்து நிறுத்தம் நோக்கி நகரவும்.', 'உங்கள் இருப்பிடம் + வாகன எண்ணை நம்பிக்கையான நபருக்கு WhatsApp செய்யவும் (பெண்கள் பாதுகாப்புப் பக்கம்).', 'பிறகு புகார் / ஆதரவிற்கு 181 பெண்கள் உதவி எண்ணை அழைக்கவும்.'],
      steps_en: ['If danger is now, call 112. If you cannot speak, keep the call open.', 'Move towards people / a shop / bus stop.', 'WhatsApp your location + vehicle number to a trusted person (Women Safe page).', 'Then call 181 Women Helpline for complaint / support.'] },
    { id: 'fire', icon: 'flame', short_ta: 'தீ / எரிவாயுக் கசிவு', short_en: 'Fire / gas leak',
      title_ta: 'தீ / எரிவாயுக் கசிவு', title_en: 'Fire / gas leak', number: '112', also: null,
      say_ta: '"[இடம்]-இல் தீ / எரிவாயுக் கசிவு உள்ளது. மக்கள் உள்ளே இருக்கிறார்கள் / வெளியே வந்துவிட்டார்கள். உடனே தீயணைப்புப் படையை அனுப்பவும்."',
      say_en: '"There is a fire / gas leak at [place]. People are inside / have come out. Please send the fire service at once."',
      steps_ta: ['எல்லோரும் வெளியே செல்லவும். மின்தூக்கியைப் பயன்படுத்தாதீர்கள்.', 'எரிவாயு வாசனை வந்தால் சுவிட்சுகளைத் தொடாதீர்கள்; வெளியே சென்று 112-ஐ அழைக்கவும்.', 'பொருட்களுக்காக மீண்டும் உள்ளே செல்லாதீர்கள்.'],
      steps_en: ['Everyone get out. Do not use the lift.', 'Gas smell: do not touch switches; go outside and call 112.', 'Do not go back inside for belongings.'] },
    { id: 'child', icon: 'child', short_ta: 'குழந்தை ஆபத்தில்', short_en: 'Child in danger',
      title_ta: 'குழந்தை ஆபத்தில் / காணவில்லை', title_en: 'Child in danger / missing',
      number: '1098', also: '112',
      say_ta: '"ஒரு குழந்தை ஆபத்தில் உள்ளது / காணவில்லை. நான் [இடம்] அருகில் இருக்கிறேன். குழந்தையின் வயது [வயது], [ஆடை நிறம்] அணிந்துள்ளது."',
      say_en: '"A child is in danger / missing. I am near [place]. The child is [age], wearing [dress colour]."',
      steps_ta: ['குழந்தையுடன் பாதுகாப்பாக இருக்கவும்; தனியாக விடாதீர்கள்.', '1098-ஐ அழைக்கவும்; உடனடி ஆபத்து என்றால் 112.', 'குழந்தையின் புகைப்படம் / ஆடை விவரங்களைத் தயாராக வைக்கவும்.'],
      steps_en: ['Stay with the child safely; do not leave them alone.', 'Call 1098; if immediate danger, 112.', 'Keep the child photo / dress details ready.'] },
    { id: 'fraud', icon: 'fraud', short_ta: 'இணைய மோசடி', short_en: 'Cyber fraud',
      title_ta: 'ஆன்லைன் மோசடி — பணம் போனது', title_en: 'Online fraud — money lost',
      number: '1930', also: null,
      say_ta: '"ஆன்லைன் மோசடியில் என் பணம் போனது. [தொகை] ரூபாய், [நேரம்]-இல். பரிவர்த்தனையை முடக்க உதவவும்."',
      say_en: '"I lost money in online fraud. [Amount] rupees at [time]. Please help freeze the transaction."',
      steps_ta: ['உடனே 1930-ஐ அழைக்கவும் — விரைவாகப் புகாரளித்தால் முடக்கும் வாய்ப்பு அதிகம்.', 'உங்கள் வங்கியை அழைத்துக் கணக்கு / UPI-ஐத் தடுக்கச் சொல்லவும்.', 'OTP / PIN-ஐ ஒருபோதும் பகிராதீர்கள். திரைப் படச் சான்றை வைக்கவும்.', 'cybercrime.gov.in-இல் புகார் அளிக்கவும்.'],
      steps_en: ['Call 1930 at once — faster report, better freeze chance.', 'Call your bank and ask to block account / UPI.', 'Never share OTP / PIN. Keep screenshot proof.', 'File a complaint at cybercrime.gov.in.'] },
    { id: 'feeling_low', icon: 'heartPulse', short_ta: 'மிகவும் மனக் கஷ்டம்', short_en: 'Feeling very low',
      title_ta: 'மிகவும் மனக் கஷ்டம் / தனிமை', title_en: 'Feeling very low / lonely',
      number: '14416', also: '112',
      say_ta: '"வணக்கம், நான் மிகவும் மனக் கஷ்டமாக உணர்கிறேன். சிறிது நேரம் பேச முடியுமா? நான் தனியாக உணர்கிறேன்."',
      say_en: '"Hello, I am feeling very low. Can I talk for a while? I feel alone."',
      steps_ta: ['நீங்கள் தனியாக இல்லை. 14416 Tele-MANAS இலவசம், 24 மணி நேரமும்.', 'நம்பிக்கையான நண்பர் / குடும்பம் / ஆசிரியருக்குச் செய்தி அனுப்பவும் (மாணவர் மனம் பக்கத்தில் தயார் உரை உள்ளது).', 'உங்களுக்கே தீங்கு செய்யத் தோன்றினால் உடனே 112-ஐ அழைத்து, அருகிலுள்ளவரிடம் சொல்லவும்.', 'தண்ணீர் குடிக்கவும், சிறிது நடக்கவும், இன்று ஒரு சிறிய பணியை மட்டும் எடுக்கவும்.'],
      steps_en: ['You are not alone. 14416 Tele-MANAS is free, 24 hours.', 'Message a trusted friend / family / teacher (ready text on Student Mind page).', 'If you feel you may harm yourself, call 112 at once and tell someone nearby.', 'Drink water, walk a little, take just one small task today.'] },
  ],
  accidentSteps: [
    { ta: '112-ஐ அழைக்கவும்', en: 'Call 112', bta: 'இடம்/அடையாளம், எத்தனை பேர் காயம், என்ன நடந்தது எனச் சொல்லவும். உதவும்போது தொலைபேசியை ஒலிபெருக்கியில் வைக்கவும்.', ben: 'Say place/landmark, how many injured, what happened. Keep phone on speaker while helping.' },
    { ta: 'இடத்தைப் பாதுகாப்பாக்கவும்', en: 'Make the scene safe', bta: 'போக்குவரத்தைக் கவனிக்கவும். எச்சரிக்கை விளக்குகள் / எச்சரிக்கை. சாலையின் நடுவில் நிற்காதீர்கள்.', ben: 'Watch traffic. Hazard lights / warning. Do not stand in the middle of the road.' },
    { ta: 'பதிலைச் சரிபார்க்கவும்', en: 'Check response', bta: 'தோள்களைத் தட்டி அழைக்கவும். பதில் இல்லை என்றால்: 10 வினாடிகள் மூச்சைச் சரிபார்க்கவும்.', ben: 'Tap shoulders and call out. No response: check breathing for 10 seconds.' },
    { ta: 'இரத்தத்தை நிறுத்தவும்', en: 'Stop bleeding', bta: 'சுத்தமான துணி/கையால் காயத்தின் மீது உறுதியாக அழுத்தவும். நனைந்தால் மேலே இன்னொரு துணியை வைக்கவும்; அகற்றாதீர்கள்.', ben: 'Press firmly on the wound with clean cloth/hand. If soaked, add another cloth on top; do not remove.' },
    { ta: 'நகர்த்தாதீர்கள் (எச்சரிக்கை)', en: 'Do not move (caution)', bta: 'கழுத்து/முதுகுக் காயம் எனச் சந்தேகம் இருந்தால் நகர்த்தாதீர்கள். தீ/போக்குவரத்து ஆபத்து இருந்தால் மட்டுமே நகர்த்தவும்.', ben: 'Suspected neck/back injury: do not move. Move only if fire/traffic danger.' },
    { ta: 'CPR — மூச்சு வரவில்லை என்றால்', en: 'CPR — if not breathing', bta: 'நெஞ்சின் நடுவில், இரு கைகளால், நிமிடத்திற்கு 100-120 முறை, 5-6 செ.மீ. ஆழம் அழுத்தவும். கீழுள்ள நேரக்கருவியைப் பயன்படுத்தவும். ஆம்புலன்ஸ் வரும் வரை தொடரவும்.', ben: 'Centre of chest, both hands, 100-120 per minute, 5-6 cm deep. Use the timer below. Continue until ambulance arrives.' },
    { ta: 'மீட்பு நிலை', en: 'Recovery position', bta: 'மூச்சு வருகிறது ஆனால் மயக்கம் என்றால்: பக்கவாட்டில் படுக்க வைக்கவும் (முதுகுக் காயம் சந்தேகம் இல்லை என்றால்). மூச்சுப் பாதையைத் தெளிவாக வைக்கவும்.', ben: 'Breathing but unconscious: lay on side (if no spine injury suspected). Keep airway clear.' },
    { ta: 'மருத்துவமனை / குடும்பம்', en: 'Hospital / family', bta: 'அருகிலுள்ள மருத்துவமனைக்கு ஆம்புலன்ஸில் அனுப்பவும். தெரிந்தால் குடும்பத்தை அழைக்கவும். வாகன எண்ணைப் புகைப்படம் எடுக்கவும்.', ben: 'Send by ambulance to nearest hospital. Call family if known. Photograph vehicle number.' },
  ],
  rights: [
    { ta: 'நல்ல சமாரியன் சட்டம் (மோட்டார் வாகனச் சட்டம் பிரிவு 134A): விபத்தில் உதவினால் உங்கள் மீது உரிமை/குற்ற வழக்கு வராது.', en: 'Good Samaritan law (Motor Vehicles Act Section 134A): helping at an accident cannot bring a civil/criminal case on you.' },
    { ta: 'பெயர், தொலைபேசி அல்லது முகவரியைக் கொடுக்க வேண்டியதில்லை. உதவிய பிறகு நீங்கள் செல்லலாம்.', en: 'You need not give name, phone or address. You may leave after helping.' },
    { ta: 'மருத்துவமனை உங்களைத் தடுக்கவோ பணம் கட்டச் சொல்லவோ முடியாது.', en: 'Hospital cannot detain you or make you pay.' },
    { ta: 'பணமில்லா சிகிச்சைத் திட்டம்: சாலை விபத்தில் பாதிக்கப்பட்டவர்களுக்கு முதல் 7 நாட்களில் ₹1.5 லட்சம் வரை பணமில்லா சிகிச்சை (24 மணி நேரத்திற்குள் காவல்துறைக்குத் தெரிவிக்க வேண்டும்) — மருத்துவமனையில் கேட்கவும்.', en: 'Cashless treatment scheme: up to ₹1.5 lakh cashless treatment in first 7 days for road accident victims (police informed within 24 hours) — ask at hospital.' },
  ],
  dailyTasks: [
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
  ],
  examTips: [
    { ta: 'பாடத்திட்டத்தைச் சிறிய தலைப்புகளாகப் பிரித்து, ஒரு நாளைக்கு 3 தலைப்புகளை மட்டும் திட்டமிடவும்.', en: 'Split the syllabus into small topics; plan only 3 topics a day.' },
    { ta: '25 நிமிடங்கள் படிப்பு + 5 நிமிடங்கள் இடைவேளை. இடைவேளையில் நடக்கவும் — தொலைபேசியைப் பார்க்காதீர்கள்.', en: '25 minutes study + 5 minutes break. In the break, walk — do not scroll.' },
    { ta: 'தூங்காமல் படிக்காதீர்கள் — 6-8 மணி நேரத் தூக்கம் நினைவிற்கு முக்கியம்.', en: 'Do not study without sleep — 6-8 hours matters for memory.' },
    { ta: 'புரியவில்லை என்றால் ஆசிரியர்/நண்பரிடம் கேட்கவும். கேட்பது பலவீனம் அல்ல.', en: 'If you do not understand, ask a teacher/friend. Asking is not weakness.' },
    { ta: 'மதிப்பெண்கள் உங்கள் மதிப்பு அல்ல. கஷ்டமாக இருந்தால் நம்பிக்கையான நபரிடம் சொல்லவும்.', en: 'Marks are not your value. If it feels hard, tell a trusted person.' },
    { ta: 'தேர்விற்கு முந்தைய நாள்: புதிய தலைப்புகள் வேண்டாம், திருப்புதல் + ஓய்வு.', en: 'Day before exam: no new topics, revision + rest.' },
  ],
};
const BLOOD_GROUPS = ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'];

/* ---------------- state + storage ---------------- */
const store = {
  get(k, fallback) { try { const v = localStorage.getItem(k); return v == null ? fallback : JSON.parse(v); } catch { return fallback; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } },
  del(k) { try { localStorage.removeItem(k); } catch { /* ignore */ } },
};
function initialLang() {
  const saved = store.get('uyir_lang', null);
  if (saved === 'en' || saved === 'ta') return saved;
  if (saved === 'tanglish') { store.set('uyir_lang', 'ta'); return 'ta'; } // legacy value -> Tamil
  const browser = String((typeof navigator !== 'undefined' && navigator.language) || '').toLowerCase();
  return browser.startsWith('ta') ? 'ta' : 'en';
}
const state = {
  lang: initialLang(),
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
const L = (ta, en) => (state.lang === 'en' ? en : ta); // Tamil (தமிழ்) | English only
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
    headers: { 'X-Language': state.lang,
      ...(options.body !== undefined ? { 'Content-Type': 'application/json' } : {}) },
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    credentials: 'same-origin',
  });
  let data = {};
  try { data = await res.json(); } catch { data = {}; }
  if (!res.ok) {
    const err = new Error(data.error || L('ஏதோ தவறு நடந்துவிட்டது. மீண்டும் முயற்சிக்கவும். அவசரம் என்றால் 112-ஐ அழைக்கவும்.',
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
  try { await navigator.clipboard.writeText(text); toast(okMsg || L('நகலெடுக்கப்பட்டது.', 'Copied.')); }
  catch { toast(L('நகலெடுக்க முடியவில்லை. உரையைத் தேர்ந்தெடுத்து நகலெடுக்கவும்.', 'Copy failed. Select the text and copy it.')); }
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
  return `<div aria-busy="true" aria-label="${esc(L('ஏற்றுகிறது…', 'Loading…'))}">${
    Array.from({ length: n }, () => '<div class="skeleton"></div>').join('')}</div>`;
}
function emptyState(iconName, title, body, actionHtml = '') {
  return `<div class="empty-state">${icon(iconName)}<strong>${esc(title)}</strong><p>${esc(body)}</p>${actionHtml}</div>`;
}
function errorState(msg, retryId) {
  return `<div class="error-state">${icon('alert')}<strong>${esc(L('ஏற்ற முடியவில்லை', 'Could not load'))}</strong>
    <p>${esc(msg || L('ஏதோ தவறு நடந்துவிட்டது. மீண்டும் முயற்சிக்கவும்.', 'Something went wrong. Try again.'))}</p>
    <p>${L('அவசரம் என்றால்', 'In an emergency')} <a href="tel:112"><strong>112 ${L('இப்போது அழைக்கவும்', 'call now')}</strong></a></p>
    ${retryId ? `<button type="button" class="btn ghost" id="${retryId}">${icon('refresh')} ${L('மீண்டும் முயற்சிக்கவும்', 'Try again')}</button>` : ''}</div>`;
}
function loginPrompt(reason_ta, reason_en) {
  return `<div class="card"><h3>${L('இந்த வசதிக்கு உள்நுழைவு தேவை', 'Login needed for this feature')}</h3>
    <p class="muted">${esc(L(reason_ta, reason_en))}</p>
    <p class="small">${L('அவசர உதவிக்கு எப்போதும் உள்நுழைவு தேவையில்லை.', 'Emergency help never needs login.')}</p>
    <div class="btn-row"><a class="btn" href="#/account">${L('உள்நுழைவு / பதிவு', 'Login / Register')}</a>
    <a class="btn ghost" href="#/home">${L('விருந்தினராகத் தொடரவும்', 'Continue as guest')}</a></div></div>`;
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
        <button type="button" class="btn ghost" data-confirm="no">${L('வேண்டாம், ரத்து செய்', 'No, cancel')}</button>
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
    return `${icon('mapPin')} ${L('இருப்பிடம் இணைக்கப்பட்டது', 'Location attached')}:
      <a href="${mapsPointLink(loc.lat, loc.lng)}" target="_blank" rel="noopener">${loc.lat.toFixed(5)}, ${loc.lng.toFixed(5)}</a>
      <button type="button" class="btn ghost small" id="${idPrefix}LocRemove">${L('நீக்கவும்', 'Remove')}</button>
      <br><small>${L('இந்த நேரத்தின் இருப்பிடம் மட்டும். நேரடி கண்காணிப்பு இல்லை.', 'One-time location only. No live tracking.')}</small>`;
  }
  return `${L('இருப்பிடம் இன்னும் இணைக்கப்படவில்லை.', 'Location not attached yet.')}
    <small>${L('நீங்கள் தட்டும்போது மட்டுமே கேட்கும். இந்த நேரத்தின் இருப்பிடம் மட்டும், நேரடி கண்காணிப்பு இல்லை.',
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
  $('#themeLabel').textContent = theme === 'dark' ? L('ஒளி', 'Light') : L('இருள்', 'Dark');
  $('#themeToggle').setAttribute('aria-label', theme === 'dark' ? L('ஒளி நிலை', 'Light mode') : L('இருண்ட நிலை', 'Dark mode'));
}
function applyMotionSetting() {
  if (settings.reduceMotion) document.documentElement.setAttribute('data-motion', 'reduce');
  else document.documentElement.removeAttribute('data-motion');
}
const reducedMotion = () => settings.reduceMotion ||
  (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
const NAV_LABELS = {
  home: ['முகப்பு', 'Home'], nearby: ['அருகில்', 'Nearby'], blood: ['இரத்தம்', 'Blood'],
  manasu: ['மாணவர் மனம்', 'Student Mind'], account: ['கணக்கு', 'Account'],
  accident: ['விபத்து', 'Accident'], women: ['பெண்கள் பாதுகாப்பு', 'Women Safe'],
};
function applyChrome() {
  document.documentElement.lang = state.lang === 'en' ? 'en' : 'ta';
  $('#langLabel').textContent = state.lang === 'en' ? 'தமிழ்' : 'English';
  $('#langToggle').setAttribute('aria-label', L('மொழி: English', 'Language: தமிழ்'));
  $('#accountLabel').textContent = state.user ? state.user.name.split(' ')[0] : L('உள்நுழைவு', 'Login');
  $$('.desktopnav [data-route]').forEach((a) => {
    const pair = NAV_LABELS[a.dataset.route];
    if (pair) a.textContent = a.dataset.route === 'nearby' ? L('அருகிலுள்ள உதவி', 'Nearby Help') : L(pair[0], pair[1]);
  });
  const footerLabels = { '#/privacy': L('தனியுரிமை', 'Privacy'), '#/terms': L('விதிமுறைகள்', 'Terms'),
    '#/about': L('CodeQor பற்றி', 'About CodeQor'), '#/feedback': L('கருத்து', 'Feedback'),
    '#/install': L('செயலியை நிறுவவும்', 'Install app') };
  $$('.footer-links a').forEach((a) => { const t = footerLabels[a.getAttribute('href')]; if (t) a.textContent = t; });
  const skip = $('#skipLink'); if (skip) skip.textContent = L('112-க்குச் செல்லவும் — அவசர அழைப்பு', 'Skip to emergency call — 112');
  const sosPillLabel = $('#sosPill span'); if (sosPillLabel) sosPillLabel.textContent = L('112 அழைக்கவும்', '112 Call');
  const sosPill = $('#sosPill'); if (sosPill) sosPill.setAttribute('aria-label', L('112-ஐ அழைக்கவும்', 'Call 112'));
  const offlineDismiss = $('#offlineDismiss'); if (offlineDismiss) offlineDismiss.setAttribute('aria-label', L('மூடவும்', 'Close'));
  applyTheme(currentTheme(), false);
  $$('[data-nav-label]').forEach((el) => {
    const pair = NAV_LABELS[el.dataset.navLabel];
    if (pair) el.textContent = L(pair[0], pair[1]);
  });
  $('#offlineText').textContent = L('நீங்கள் ஆஃப்லைனில் இருக்கிறீர்கள். அவசர எண்களும் விபத்து வழிமுறைகளும் தொடர்ந்து வேலை செய்யும்.',
    'You are offline. Emergency numbers and accident steps still work.');
  $('#footerDisclaimer').innerHTML =
    `${L('Uyir Nanban by CodeQor — ஒரு உதவிக் கருவி. அரசு செயலி அல்ல. ஆபத்தில் முதலில்',
      'Uyir Nanban by CodeQor — a help tool. Not a government app. In danger, first')}
     <a href="tel:112">112</a> ${L('அழைக்கவும். இது மருத்துவ / சட்ட ஆலோசனை அல்ல.',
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
    L('உள்நுழைவு தேவையில்லை. அவசர உதவி எல்லோருக்கும், எப்போதும்.',
      'No login needed. Emergency help is for everyone, always.')}</span></p>
  <a class="sos-hero" href="tel:112" aria-label="${esc(L('112-ஐ அழைக்கவும் — காவல், தீயணைப்பு, ஆம்புலன்ஸ்', 'Call 112 — Police, Fire, Ambulance'))}">
    <span class="sos-hero-main">
      <span class="sos-eyebrow">${L('ஆபத்தில் இருந்தால்', 'IN DANGER')}</span>
      <span class="sos-number">112</span>
      <span class="sos-label">${L('காவல் / தீயணைப்பு / ஆம்புலன்ஸ் — அழைக்கத் தட்டவும்',
        'Police / Fire / Ambulance — tap to call')}</span>
    </span>
    <span class="sos-phone" aria-hidden="true">${icon('phone')}</span>
  </a>
  <p class="sos-micro">${L('112 தான் முதல் எண். இலவசம், 24 மணி நேரமும்.',
    '112 is the first number. Free, 24 hours.')}</p>`;
}
function callCardsHtml(exclude112 = true) {
  const nums = EMBEDDED.numbers.filter((n) => !exclude112 || n.number !== '112');
  return `<div class="call-grid">${nums.map((n) => `
    <a class="call-card" href="tel:${n.number}" aria-label="${n.number} — ${esc(L(n.ta, n.en))}">
      <span class="call-num">${n.number}</span>
      <span class="call-label">${esc(L(n.ta, n.en))}</span>
    </a>`).join('')}</div>`;
}
function installCardHtml() {
  const dismissed = store.get('uyir_install_dismissed', 0);
  const installed = window.matchMedia && window.matchMedia('(display-mode: standalone)').matches;
  if (installed || (dismissed && Date.now() - dismissed < 30 * 24 * 3600 * 1000)) return '';
  return `<div class="card" id="installCard">
    <h3>${icon('download')} ${L('உங்கள் தொலைபேசியில் நிறுவவும்', 'Install on your phone')}</h3>
    <p class="muted">${L('நிறுவினால் முகப்புத் திரையிலிருந்து விரைவாகத் திறக்கும், ஆஃப்லைனிலும் அவசர எண்கள் வேலை செய்யும்.',
      'Installed, it opens fast from your home screen and emergency numbers work offline.')}</p>
    <div class="btn-row"><a class="btn" href="#/install">${L('நிறுவவும்', 'Install')}</a>
    <button type="button" class="btn ghost" id="installDismiss">${L('பிறகு பார்க்கலாம்', 'Later')}</button></div></div>`;
}
function viewHome() {
  return `<h1 class="visually-hidden" tabindex="-1">${L('அவசர உதவி', 'Emergency help')}</h1>
  ${sosHeroHtml()}
  <h2>${L('என்ன பிரச்சினை? தேர்ந்தெடுக்கவும்', 'What is the problem? Select')}</h2>
  <div class="situation-grid">${EMBEDDED.situations.map((s) => `
    <a class="situation-tile" href="#/situation/${s.id}">${icon(s.icon)}
      <strong>${esc(L(s.short_ta, s.short_en))}</strong>
      <small>${s.number}${s.also ? ` / ${s.also}` : ''}</small></a>`).join('')}
  </div>
  <h2>${L('விரைவு உதவி', 'Quick help')}</h2>
  <div class="action-grid">
    <a class="action-tile" href="#/accident"><span class="tile-icon">${icon('ambulance')}</span>
      <span><strong>${L('விபத்து முதல் உதவி', 'Accident First Help')}</strong>
      <small>${L('முதல் 10 நிமிட வழிமுறைகள் + CPR நேரக்கருவி', 'First 10 minutes steps + CPR timer')}</small></span>
      <span class="chev">${icon('chevR')}</span></a>
    <a class="action-tile" href="#/women"><span class="tile-icon women">${icon('shield')}</span>
      <span><strong>${L('பெண்கள் பாதுகாப்புப் பயணம்', 'Women Safe Trip')}</strong>
      <small>${L('பயணப் பகிர்வு, சரிபார்ப்பு நேரக்கருவி, போலி அழைப்பு', 'Trip share, check-in timer, fake call')}</small></span>
      <span class="chev">${icon('chevR')}</span></a>
    <a class="action-tile" href="#/nearby"><span class="tile-icon nearby">${icon('mapPin')}</span>
      <span><strong>${L('அருகிலுள்ள உதவி', 'Nearby Help')}</strong>
      <small>${L('மருத்துவமனை, காவல் நிலையம், இரத்த வங்கி, மருந்தகம்', 'Hospital, police, blood bank, pharmacy')}</small></span>
      <span class="chev">${icon('chevR')}</span></a>
    <a class="action-tile" href="#/sos-builder"><span class="tile-icon blood">${icon('siren')}</span>
      <span><strong>${L('SOS செய்தி உருவாக்கி', 'SOS Message Builder')}</strong>
      <small>${L('WhatsApp / SMS-க்கு உதவிச் செய்தியை உருவாக்கவும்', 'Build a help message for WhatsApp / SMS')}</small></span>
      <span class="chev">${icon('chevR')}</span></a>
  </div>
  <h2>${L('மேலும் உதவி எண்கள்', 'More helplines')}</h2>
  ${callCardsHtml(true)}
  <div class="trust-strip">
    <p>${icon('info')} ${L('அரசு செயலி அல்ல — CodeQor-இன் உதவிக் கருவி', 'Not a government app — a CodeQor help tool')}</p>
    <p>${icon('mapPin')} ${L('நீங்கள் தட்டும்போது மட்டுமே இருப்பிடம்', 'Location only when you tap')}</p>
    <p>${icon('message')} ${L('நீங்கள் அனுப்பும்போது மட்டுமே செய்திகள் செல்லும்', 'Messages go only when you send them')}</p>
  </div>
  <div class="btn-row">
    <a class="btn ghost small" href="#/privacy">${L('தனியுரிமை', 'Privacy')}</a>
    <a class="btn ghost small" href="#/about">${L('CodeQor பற்றி', 'About CodeQor')}</a>
    <a class="btn ghost small" href="#/feedback">${L('கருத்து', 'Feedback')}</a>
  </div>
  ${installCardHtml()}`;
}
function bindHome() {
  const dismiss = $('#installDismiss');
  if (dismiss) dismiss.addEventListener('click', () => {
    store.set('uyir_install_dismissed', Date.now());
    const card = $('#installCard'); if (card) card.remove();
    toast(L('சரி, பிறகு பார்க்கலாம். நிறுவும் இணைப்பு கீழே உள்ளது.', 'Okay, later. The Install link stays in the footer.'));
  });
}

/* ---------------- Situation result ---------------- */
function viewSituation(id) {
  const s = EMBEDDED.situations.find((x) => x.id === id);
  if (!s) {
    return `<h1 tabindex="-1">${L('பக்கம் கிடைக்கவில்லை', 'Page not found')}</h1>
      ${emptyState('search', L('அந்த நிலைமை இல்லை', 'That situation does not exist'),
        L('கவலைப்படாதீர்கள். ஆபத்தில் முதலில் 112-ஐ அழைக்கவும்.', 'Do not worry. In danger, call 112 first.'),
        `<div class="btn-row"><a class="btn sos" href="tel:112">${icon('phone')} 112 ${L('இப்போது அழைக்கவும்', 'call now')}</a>
         <a class="btn ghost" href="#/home">${L('முகப்பு', 'Home')}</a></div>`)}`;
  }
  const steps = L(s.steps_ta, s.steps_en);
  const next = {
    accident: `<a class="btn" href="#/accident">${icon('heartPulse')} ${L('விபத்து வழிமுறைகள் + CPR நேரக்கருவி', 'Accident steps + CPR timer')}</a>
               <a class="btn ghost" href="#/nearby">${L('அருகிலுள்ள மருத்துவமனை', 'Hospital nearby')}</a>`,
    women_danger: `<a class="btn" href="#/women">${icon('shield')} Women Safe Trip</a>
               <a class="btn ghost" href="#/sos-builder">${L('SOS செய்தியை உருவாக்கவும்', 'Build an SOS message')}</a>`,
    fire: `<a class="btn ghost" href="#/sos-builder">${L('SOS செய்தியை உருவாக்கவும்', 'Build an SOS message')}</a>`,
    child: `<a class="btn ghost" href="#/nearby">${L('அருகிலுள்ள காவல் நிலையம்', 'Police station nearby')}</a>`,
    fraud: `<div class="panel warn">${icon('alert')}<p>${L('உடனே 1930-ஐ அழைத்து, உங்கள் வங்கிக்கும் தெரிவிக்கவும். OTP / PIN-ஐ யாரிடமும் சொல்லாதீர்கள் — வங்கியும் கேட்காது.',
      'Call 1930 at once and tell your bank. Never share OTP / PIN — the bank will not ask.')}</p></div>`,
    feeling_low: `<a class="btn" href="#/manasu">${icon('wind')} ${L('மாணவர் மனம் — மூச்சுப் பயிற்சி + ஆதரவு', 'Student Mind — breathing + support')}</a>`,
  }[s.id] || '';
  return `<p><a href="#/home">${icon('arrowLeft')} ${L('முகப்பு', 'Home')}</a></p>
  <h1 tabindex="-1">${esc(L(s.title_ta, s.title_en))}</h1>
  <p class="muted">${L('பதறாதீர்கள். முதலில் அழைக்கவும்.', 'Do not panic. Call first.')}</p>
  <div class="btn-row">
    <a class="btn sos" href="tel:${s.number}">${icon('phone')} ${s.number} — ${L('இப்போது அழைக்கவும்', 'Call now')}</a>
    ${s.also ? `<a class="btn ghost" href="tel:${s.also}">${icon('phone')} ${s.also} ${L('அழைக்கவும்', 'call')}</a>` : ''}
  </div>
  <h2>${L('தொலைபேசியில் என்ன சொல்ல வேண்டும்', 'What to say on the phone')}</h2>
  <div class="script-card"><p id="sayScript">${esc(L(s.say_ta, s.say_en))}</p>
    <button type="button" class="btn ghost small" id="copyScript">${icon('copy')} ${L('நகலெடுக்கவும்', 'Copy')}</button></div>
  <h2>${L('முதல் வழிமுறைகள்', 'First steps')}</h2>
  <p class="caption" id="stepProgress">0/${steps.length} ${L('முடிந்தது', 'done')}</p>
  <div class="progress" aria-hidden="true"><i id="stepBar"></i></div>
  <div class="step-list">${steps.map((step, i) => `
    <button type="button" class="step-row" data-step="${i}" aria-pressed="false">
      <span class="step-box">${icon('check')}</span><span><strong>${i + 1}.</strong> ${esc(step)}</span>
    </button>`).join('')}</div>
  <div class="btn-row">${next}</div>
  <p class="small muted">${L('இது பொதுவான தகவல் மட்டுமே. பெரிய ஆபத்தில் 112 தான் முதல் எண்.',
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
    if (label) label.textContent = `${done.size}/${total} ${L('முடிந்தது', 'done')}`;
  }));
}
function bindSituation(id) {
  const s = EMBEDDED.situations.find((x) => x.id === id);
  if (!s) return;
  bindStepChecklist(L(s.steps_ta, s.steps_en).length);
  const copy = $('#copyScript');
  if (copy) copy.addEventListener('click', () => copyText(L(s.say_ta, s.say_en)));
}

/* ---------------- Accident + CPR ---------------- */
let cpr = { timer: null, startedAt: 0, beats: 0 };
function stopCpr(announce) {
  if (cpr.timer) { clearInterval(cpr.timer); cpr.timer = null; }
  const btn = $('#cprToggle');
  if (btn) { btn.textContent = L('CPR தொடங்கவும்', 'Start CPR'); btn.classList.add('sos'); }
  if (announce) toast(L('CPR நேரக்கருவி நிறுத்தப்பட்டது.', 'CPR timer stopped.'));
}
function viewAccident() {
  const steps = EMBEDDED.accidentSteps;
  return `<h1 tabindex="-1">${L('விபத்து — முதல் 10 நிமிடங்கள்', 'Accident — First 10 Minutes')}</h1>
  <div class="panel warn">${icon('alert')}<p>${L('இது பொதுவான தகவல் மட்டுமே. முதலில் 112-ஐ அழைக்கவும். இது மருத்துவ ஆலோசனை அல்ல.',
    'This is general information only. Call 112 first. This is not medical advice.')}</p></div>
  <div class="btn-row">
    <a class="btn sos" href="tel:112">${icon('phone')} 112 — ${L('இப்போது அழைக்கவும்', 'Call now')}</a>
    <a class="btn ghost" href="tel:108">${icon('ambulance')} 108 ${L('ஆம்புலன்ஸ்', 'Ambulance')}</a>
  </div>
  <h2>${L('என்ன செய்ய வேண்டும் — வரிசையாக', 'What to do — in order')}</h2>
  <p class="caption" id="stepProgress">0/${steps.length} ${L('முடிந்தது', 'done')}</p>
  <div class="progress" aria-hidden="true"><i id="stepBar"></i></div>
  <div class="step-list">${steps.map((s, i) => `
    <button type="button" class="step-row" data-step="${i}" aria-pressed="false">
      <span class="step-box">${icon('check')}</span>
      <span><strong>${i + 1}. ${esc(L(s.ta, s.en))}</strong><br><span class="muted">${esc(L(s.bta, s.ben))}</span></span>
    </button>`).join('')}</div>

  <div class="card" id="cprCard">
    <h2>${icon('heartPulse')} ${L('CPR நேரக்கருவி — நிமிடத்திற்கு 110 துடிப்புகள்', 'CPR Timer — 110 beats a minute')}</h2>
    <p class="muted">${L('மூச்சு வரவில்லை என்றால் மட்டும். நெஞ்சின் நடுவில் அழுத்தவும், ஒவ்வொரு துடிப்பிற்கும் ஒரு அழுத்தம். 30-இல் மூச்சைச் சரிபார்க்கவும் / ஆளை மாற்றவும்.',
      'Only if not breathing. Press centre of chest, one compression per beat. At 30, check breathing / swap person.')}</p>
    <div class="beat-circle" id="cprBeat" aria-hidden="true"><span>${icon('heartPulse')}<br>
      <span class="beat-count" id="cprCount">0</span></span></div>
    <p class="timer-display" id="cprTime" aria-hidden="true">0:00</p>
    <p class="center muted" id="cprCycles">${L('சுழற்சிகள் (30 அழுத்தங்கள்): 0', 'Cycles (30 compressions): 0')}</p>
    <p class="center" id="cprCue" role="status"></p>
    <button type="button" class="btn sos block" id="cprToggle">${L('CPR தொடங்கவும்', 'Start CPR')}</button>
    <div class="switch-row"><span class="switch-text"><strong>${L('அதிர்வு', 'Vibrate')}</strong>
      <small>${L('ஒவ்வொரு துடிப்பிலும் தொலைபேசி அதிரும்', 'Phone vibrates on every beat')}</small></span>
      <button type="button" class="switch" id="cprVibrateSwitch" role="switch"
        aria-checked="${settings.cprVibrate}" aria-label="${esc(L('CPR அதிர்வு', 'CPR vibration'))}"></button></div>
  </div>

  <div class="card"><h2>${L('செய்ய வேண்டியவை / செய்யக் கூடாதவை', 'Do / Do not')}</h2>
    <div class="do-dont">
      <div class="do"><h3>${L('செய்ய வேண்டும்', 'Do')}</h3><ul>
        <li>${icon('check')}<span>${L('இரத்தம் வரும் இடத்தை உறுதியாக அழுத்தவும்', 'Press firmly on bleeding')}</span></li>
        <li>${icon('check')}<span>${L('அந்த நபரை சூடாக வைக்கவும்', 'Keep the person warm')}</span></li>
        <li>${icon('check')}<span>${L('வாகன எண்ணைக் குறிக்கவும் / புகைப்படம் எடுக்கவும்', 'Note / photograph the vehicle number')}</span></li>
      </ul></div>
      <div class="dont"><h3>${L('செய்யக் கூடாது', 'Do not')}</h3><ul>
        <li>${icon('x')}<span>${L('தண்ணீர் / உணவு கொடுக்காதீர்கள்', 'Do not give water / food')}</span></li>
        <li>${icon('x')}<span>${L('தலைக்கவசத்தை வலுக்கட்டாயமாகக் கழற்றாதீர்கள்', 'Do not force-remove a helmet')}</span></li>
        <li>${icon('x')}<span>${L('காணொளி எடுக்காதீர்கள் — அதற்குப் பதிலாக உதவவும்', 'Do not film — help instead')}</span></li>
      </ul></div>
    </div></div>

  <div class="card"><h2>${icon('checkShield')} ${L('உதவி செய்தால் உங்களுக்குப் பிரச்சினை வராது', 'Helping will not get you in trouble')}</h2>
    <ul>${EMBEDDED.rights.map((r) => `<li>${esc(L(r.ta, r.en))}</li>`).join('')}</ul>
    <p class="small muted">${L('பொதுவான தகவல், சட்ட ஆலோசனை அல்ல.', 'General information, not legal advice.')}</p></div>
  <div class="btn-row"><a class="btn ghost" href="#/nearby">${icon('hospital')} ${L('அருகிலுள்ள மருத்துவமனை', 'Hospital nearby')}</a>
  <a class="btn ghost" href="#/sos-builder">${L('SOS செய்தி', 'SOS message')}</a></div>`;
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
    btn.textContent = L('நிறுத்தவும்', 'Stop');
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
      if (cycles) cycles.textContent = `${L('சுழற்சிகள் (30 அழுத்தங்கள்)', 'Cycles (30 compressions)')}: ${Math.floor(cpr.beats / 30)}`;
      if (cue && cpr.beats % 30 === 0) {
        cue.textContent = L('30 முடிந்தது — மூச்சைச் சரிபார்க்கவும் / ஆளை மாற்றவும். பிறகு தொடரவும்.',
          '30 done — check breathing / swap person. Then continue.');
      }
    };
    tick();
    cpr.timer = setInterval(tick, beatMs);
    toast(L('CPR தொடங்கியது. ஒவ்வொரு துடிப்பிலும் அழுத்தவும்.', 'CPR started. Press on every beat.'));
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
    ? L('சரிபார்ப்பு நேரம் முடிந்தது', 'Check-in overdue')
    : `${L('சரிபார்ப்பு', 'Check-in')} ${fmtCountdown(left)}`}</span>`;
}
function startCheckinTicker() {
  if (checkinTick) return;
  checkinTick = setInterval(() => {
    updateCheckinPill();
    const c = checkinState();
    if (c && !c.notified && Date.now() >= c.endAt) {
      c.notified = true; store.set('uyir_checkin', c);
      notifyLocal(L('சரிபார்ப்பு நேரம் முடிந்தது. நீங்கள் பாதுகாப்பாக இருக்கிறீர்களா?', 'Check-in time is over. Are you safe?'),
        L('உங்களுக்கு மட்டுமே நினைவூட்டல். நம்பிக்கையான நபருக்கு நீங்களே செய்தி அனுப்ப வேண்டும்.',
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
    L('என் பயண விவரங்கள் (Uyir Nanban):', 'My trip details (Uyir Nanban):'),
    `${L('இருந்து', 'From')}: ${d.from_place || '-'}`,
    `${L('செல்லும் இடம்', 'To')}: ${d.to_place || '-'}`,
  ];
  if (d.vehicle_number) lines.push(`${L('வாகன எண்', 'Vehicle number')}: ${d.vehicle_number.toUpperCase()}`);
  if (d.note) lines.push(`${L('குறிப்பு', 'Note')}: ${d.note}`);
  if (d.expected_time) lines.push(`${L('சென்றடையும் எதிர்பார்ப்பு நேரம்', 'Expected reach time')}: ${d.expected_time}`);
  if (state.tripLocation) {
    lines.push(`${L('என் இருப்பிடம் (இந்த நேரத்திற்கு மட்டும்)', 'My location (one-time only)')}: ${mapsPointLink(state.tripLocation.lat, state.tripLocation.lng)}`);
  }
  lines.push(L('சென்றடைந்ததும் செய்தி அனுப்புவேன். பதில் வரவில்லை என்றால் அழைக்கவும். அவசரம்: 112.',
    'I will message when I reach. If no reply, please call me. Emergency: 112.'));
  return lines.join('\n');
}
function checkinCardHtml() {
  const c = checkinState();
  if (c && Date.now() >= c.endAt) {
    return `<div class="checkin-overdue" role="alert">
      <h2>${icon('alert')} ${L('சரிபார்ப்பு நேரம் முடிந்தது. நீங்கள் பாதுகாப்பாக இருக்கிறீர்களா?', 'Check-in time is over. Are you safe?')}</h2>
      <p>${L('இது உங்களுக்கு மட்டுமே நினைவூட்டல். செயலி தானாகத் தொடர்புகளுக்கு எச்சரிக்கை அனுப்பாது — நீங்களே செய்தி அனுப்ப வேண்டும்.',
        'This reminder is for you only. The app does not alert contacts automatically — you must send the message.')}</p>
      <div class="btn-row">
        <button type="button" class="btn success" id="checkinSafe">${icon('check')} ${L('நான் பாதுகாப்பாக இருக்கிறேன்', 'I am safe')}</button>
        <a class="btn sos" href="#/sos-builder">${L('எனக்கு உதவி தேவை — SOS அனுப்பவும்', 'I need help — send SOS')}</a>
        <a class="btn ghost" href="tel:112">112 ${L('அழைக்கவும்', 'call')}</a>
      </div></div>`;
  }
  if (c) {
    return `<div class="card"><h2>${icon('timer')} ${L('சரிபார்ப்பு நேரக்கருவி ஓடுகிறது', 'Check-in timer running')}</h2>
      <p class="timer-display" id="checkinCountdown">${fmtCountdown(c.endAt - Date.now())}</p>
      <div class="progress" aria-hidden="true"><i id="checkinBar"></i></div>
      <p class="muted">${L('சென்றடைந்ததும் சரிபார்க்கவும். திரைகள் மாறினாலும், செயலியை மீண்டும் திறந்தாலும் நேரக்கருவி தொடரும்.',
        'Check in when you reach. The timer keeps running across screens and app restarts.')}</p>
      <div class="btn-row">
        <button type="button" class="btn success" id="checkinSafe">${icon('check')} ${L('நான் பாதுகாப்பாகச் சென்றடைந்தேன்', 'I am safe — reached')}</button>
        <button type="button" class="btn ghost" id="checkinExtend">+10 ${L('நிமிடம்', 'min')}</button>
        <button type="button" class="btn danger-ghost" id="checkinCancel">${L('நேரக்கருவியை ரத்து செய்', 'Cancel timer')}</button>
      </div>
      <div id="safeShareBox"></div></div>`;
  }
  return `<div class="card"><h2>${icon('timer')} ${L('சரிபார்ப்பு நேரக்கருவி', 'Check-in timer')}</h2>
    <p class="muted">${L('நீங்கள் சென்றடைய வேண்டிய நேரத்திற்கு நேரக்கருவியை அமைக்கவும். முடிந்ததும் உங்களுக்கு மட்டுமே நினைவூட்டல் வரும் — நம்பிக்கையான நபருக்கு நீங்களே செய்தி அனுப்ப வேண்டும். செயலி யாருக்கும் தானாக எச்சரிக்கை அனுப்பாது.',
      'Set a timer for when you should reach. When it ends, only you get a reminder — you must message your trusted person. The app never alerts anyone automatically.')}</p>
    <div class="chip-row" role="group" aria-label="${esc(L('கால அளவு', 'Duration'))}">
      ${[15, 30, 45, 60].map((m) => `<button type="button" class="chip" data-checkin-min="${m}" aria-pressed="${m === 30}">${m} ${L('நிமிடம்', 'min')}</button>`).join('')}
    </div>
    <button type="button" class="btn block" id="checkinStart">${L('நேரக்கருவியைத் தொடங்கவும்', 'Start timer')}</button></div>`;
}
function viewWomen() {
  const saved = store.get('uyir_trip', {});
  return `<h1 tabindex="-1">${L('பெண்கள் பாதுகாப்புப் பயணம்', 'Women Safe Trip')}</h1>
  <p class="muted">${L('பயண விவரங்களை நம்பிக்கையான நபருடன் பகிர்ந்து, சரிபார்ப்பு நேரக்கருவியை அமைக்கவும். உள்நுழைவு தேவையில்லை.',
    'Share trip details with a trusted person and set a check-in timer. No login needed.')}</p>
  <div class="btn-row">
    <a class="btn sos" href="tel:112">${icon('phone')} 112 — ${L('இப்போது அழைக்கவும்', 'Call now')}</a>
    <a class="btn ghost" href="tel:181">${icon('phone')} 181 ${L('பெண்கள் உதவி எண்', 'Women Helpline')}</a>
  </div>

  <form class="card" id="tripForm">
    <h2>${icon('navigation')} ${L('பயண விவரங்கள்', 'Trip details')}</h2>
    <label class="field">${L('இருந்து', 'From')}
      <input name="from_place" required maxlength="120" autocomplete="off"
        placeholder="${esc(L('எ.கா. கிண்டி பேருந்து நிறுத்தம்', 'e.g. Guindy bus stop'))}" value="${esc(saved.from_place || '')}"></label>
    <label class="field">${L('செல்லும் இடம்', 'To')}
      <input name="to_place" required maxlength="120" autocomplete="off"
        placeholder="${esc(L('எ.கா. வீடு, வேளச்சேரி', 'e.g. Home, Velachery'))}" value="${esc(saved.to_place || '')}"></label>
    <label class="field">${L('வாகன எண் (விருப்பம்)', 'Vehicle number (optional)')}
      <input name="vehicle_number" class="upper" maxlength="30" autocomplete="off"
        placeholder="TN 11 AB 1234" value="${esc(saved.vehicle_number || '')}"></label>
    <label class="field">${L('குறிப்பு — ஓட்டுநர் / நிறம் (விருப்பம்)', 'Note — driver / colour (optional)')}
      <input name="note" maxlength="300" autocomplete="off" value="${esc(saved.note || '')}"></label>
    <label class="field">${L('சென்றடையும் எதிர்பார்ப்பு நேரம் (விருப்பம்)', 'Expected reach time (optional)')}
      <span class="helper">${L('இந்த நேரத்தைச் சரிபார்ப்பு நேரக்கருவிக்கும் பயன்படுத்தலாம்', 'This time can also set the check-in timer')}</span>
      <input name="expected_time" type="time" value="${esc(saved.expected_time || '')}"></label>
    <button type="button" class="btn ghost block" id="tripLocBtn">${icon('mapPin')}
      ${L('இருப்பிடத்தை இணைக்கவும் (தட்டும்போது மட்டும்)', 'Attach location (only on tap)')}</button>
    <p class="small" id="tripLocStatus">${locationStatusHtml(state.tripLocation, 'trip')}</p>
    <div class="btn-row">
      <a class="btn" id="tripShare" target="_blank" rel="noopener" href="${waLink('')}">${icon('message')}
        ${L('WhatsApp-இல் பகிரவும்', 'Share on WhatsApp')}</a>
      <button type="submit" class="btn ghost">${icon('check')} ${L('பயணத்தைச் சேமிக்கவும்', 'Save trip')}</button>
    </div>
    <p class="small muted">${L('WhatsApp-இல் நீங்கள் அனுப்பு எனத் தட்டும்போது மட்டுமே செய்தி செல்லும். நேரடி கண்காணிப்பு இல்லை. இந்த நேரத்தின் இருப்பிடம் மட்டும்.',
      'The message goes only when you tap Send in WhatsApp. No live tracking. One-time location only.')}
      ${state.user ? '' : L('சேமித்த பயணம் இந்தத் தொலைபேசியில் மட்டுமே இருக்கும்.', 'A saved trip stays on this phone only.')}</p>
  </form>

  <div id="checkinBox">${checkinCardHtml()}</div>

  <div class="card"><h2>${icon('phone')} ${L('போலி அழைப்பு (பாதுகாப்புக் கருவி)', 'Fake call (safety tool)')}</h2>
    <p class="muted">${L('யாராவது தொந்தரவு செய்தால், இது வரும் அழைப்பு போலக் காட்டும். பாதுகாப்புக் கருவி மட்டும், உண்மையான அழைப்பு அல்ல.',
      'If someone is troubling you, this looks like an incoming call. Safety tool only, not a real call.')}</p>
    <label class="field">${L('அழைப்பவர் பெயர்', 'Caller name')}
      <input id="fakeName" maxlength="40" value="${esc(L('அம்மா', 'Mother'))}" autocomplete="off"></label>
    <div class="chip-row" role="group" aria-label="${esc(L('தாமதம்', 'Delay'))}">
      <button type="button" class="chip" data-fake-delay="0" aria-pressed="true">${L('இப்போது', 'Now')}</button>
      <button type="button" class="chip" data-fake-delay="10" aria-pressed="false">${L('10 வினாடிகள்', '10 sec')}</button>
      <button type="button" class="chip" data-fake-delay="30" aria-pressed="false">${L('30 வினாடிகள்', '30 sec')}</button>
    </div>
    <button type="button" class="btn block" id="fakeCallStart">${L('போலி அழைப்பைத் தொடங்கவும்', 'Start fake call')}</button>
  </div>

  <div class="card"><h2>${icon('siren')} ${L('அமைதியான SOS', 'Silent SOS')}</h2>
    <p class="muted">${L('பேச முடியாவிட்டால், அமைதியான SOS செய்தியைத் தயாரிக்கவும். WhatsApp / SMS-இல் நீங்கள் அனுப்பு எனத் தட்டும்போது மட்டுமே செல்லும்.',
      'If you cannot speak, prepare a silent SOS message. It goes only when you tap Send in WhatsApp / SMS.')}</p>
    <button type="button" class="btn sos block" id="silentSosBtn">${L('அமைதியான SOS செய்தியைத் தயாரிக்கவும்', 'Prepare silent SOS message')}</button>
  </div>

  <h2>${icon('users')} ${L('SOS தொடர்புகள்', 'SOS contacts')}</h2>
  <div id="sosContacts">${state.user ? skeletonCards(1)
    : loginPrompt('தொடர்புகளைச் சேமிக்க உள்நுழையவும், அப்போது ஒரு தட்டில் SOS அனுப்பலாம். பயணப் பகிர்வு, போலி அழைப்பு, 112/181 எல்லாம் விருந்தினராகவே வேலை செய்யும்.',
        'Login to save contacts for one-tap SOS. Trip share, fake call and 112/181 all work as guest.')}</div>
  <h2>${L('சேமித்த பயணங்கள்', 'Saved trips')}</h2>
  <div id="tripList">${state.user ? skeletonCards(1)
    : `<p class="muted">${L('விருந்தினர் பயணங்கள் இந்தத் தொலைபேசியில் மட்டுமே சேமிக்கப்படும் (மேலுள்ள படிவம்). கணக்குப் பயணங்களுக்கு உள்நுழையவும்.',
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
            <a class="btn small sos" href="tel:${esc(digits(c.phone))}">${icon('phone')} ${L('அழைக்கவும்', 'Call')}</a>
            <a class="btn small" target="_blank" rel="noopener" href="${waLink(sosPresetText('danger'), c.phone)}">${icon('message')} WhatsApp SOS</a>
          </div></div>`).join('')
        : emptyState('users', L('இன்னும் தொடர்புகள் இல்லை', 'No contacts yet'),
          L('ஒரு தட்டில் SOS அனுப்ப நம்பிக்கையான நபரைச் சேர்க்கவும்.', 'Add a trusted person for one-tap SOS.'),
          `<a class="btn" href="#/account">${L('தொடர்பைச் சேர்க்கவும்', 'Add a contact')}</a>`);
    }
    if (list) {
      list.innerHTML = trips.length ? trips.map((t) => `
        <div class="card list-card"><strong>${esc(t.from_place)} → ${esc(t.to_place)}</strong>
          <span class="muted small">${t.vehicle_number ? `${esc(t.vehicle_number)} · ` : ''}${esc(fmtDate(t.created_at))}</span>
          <div class="actions">
            <a class="btn small ghost" target="_blank" rel="noopener"
              href="${waLink(`${L('என் பயணம்', 'My trip')}: ${t.from_place} → ${t.to_place}${t.vehicle_number ? `, ${L('வாகனம்', 'vehicle')} ${t.vehicle_number}` : ''}. ${L('அவசரம்: 112.', 'Emergency: 112.')}`)}">
              ${icon('share')} ${L('மீண்டும் பகிரவும்', 'Share again')}</a>
            <button type="button" class="btn small danger-ghost" data-del-trip="${esc(t.id)}">${icon('trash')} ${L('நீக்கவும்', 'Delete')}</button>
          </div></div>`).join('')
        : emptyState('navigation', L('சேமித்த பயணங்கள் இல்லை', 'No saved trips'),
          L('மேலுள்ள படிவத்தில் பயணத்தைச் சேமிக்கவும்.', 'Save a trip using the form above.'));
      $$('[data-del-trip]', list).forEach((b) => b.addEventListener('click', async () => {
        const ok = await confirmSheet({ title: L('இந்தப் பயணத்தை நீக்கவா?', 'Delete this trip?'),
          body: L('இந்தச் சேமித்த பயணம் நீக்கப்படும்.', 'This saved trip will be removed.'),
          confirmLabel: L('நீக்கவும்', 'Delete') });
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
          toast(L('பயணம் உங்கள் கணக்கில் சேமிக்கப்பட்டது.', 'Trip saved to your account.'));
          loadWomenExtras();
        } catch (err) {
          toast(`${err.message} ${L('இந்தத் தொலைபேசியில் சேமிக்கப்பட்டது.', 'Saved on this phone.')}`);
        }
      } else {
        toast(L('பயணம் இந்தத் தொலைபேசியில் சேமிக்கப்பட்டது.', 'Trip saved on this phone.'));
      }
    });
  }
  const locBtn = $('#tripLocBtn');
  if (locBtn) locBtn.addEventListener('click', () => {
    const status = $('#tripLocStatus');
    status.textContent = L('இருப்பிடத்தைப் பெறுகிறது…', 'Getting location…');
    getLocationOnce((loc) => {
      state.tripLocation = loc;
      status.innerHTML = locationStatusHtml(loc, 'trip');
      bindLocRemove('trip', () => { state.tripLocation = null; refreshTripShare(); });
      refreshTripShare();
    }, (why) => {
      status.innerHTML = why === 'denied'
        ? L('இருப்பிட அனுமதி மறுக்கப்பட்டது. பரவாயில்லை — இருப்பிடம் இல்லாமலும் பயணத்தைப் பகிரலாம்.',
            'Location permission denied. No problem — you can still share the trip without it.')
        : L('இருப்பிடம் கிடைக்கவில்லை. பரவாயில்லை — இடத்தின் பெயரை எழுதிப் பகிரவும்.',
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
    toast(L(`சரிபார்ப்பு நேரக்கருவி தொடங்கியது: ${selectedCheckinMin} நிமிடங்கள். சென்றடைந்ததும் "நான் பாதுகாப்பாக இருக்கிறேன்" எனத் தட்டவும்.`,
      `Check-in timer started: ${selectedCheckinMin} minutes. Tap "I am safe" when you reach.`));
    render(false);
  });
  const safe = $('#checkinSafe');
  if (safe) safe.addEventListener('click', () => {
    store.del('uyir_checkin');
    toast(L('நல்லது — நீங்கள் பாதுகாப்பாகச் சென்றடைந்தீர்கள்.', 'Good — you reached safely.'));
    render(false);
    const box = $('#checkinBox');
    if (box) box.insertAdjacentHTML('beforeend',
      `<div class="card"><p>${L('நீங்கள் சென்றடைந்ததை நம்பிக்கையான நபருக்குச் சொல்லவா?', 'Tell your trusted person you reached?')}</p>
       <a class="btn" target="_blank" rel="noopener" href="${waLink(L('நான் பாதுகாப்பாகச் சென்றடைந்தேன். நன்றி!', 'I reached safely. Thank you!'))}">
       ${icon('message')} WhatsApp</a></div>`);
  });
  const extend = $('#checkinExtend');
  if (extend) extend.addEventListener('click', () => {
    const c = checkinState(); if (!c) return;
    c.endAt += 10 * 60000; c.notified = false; store.set('uyir_checkin', c);
    toast(L('10 நிமிடங்கள் சேர்க்கப்பட்டது.', 'Added 10 minutes.'));
    render(false);
  });
  const cancel = $('#checkinCancel');
  if (cancel) cancel.addEventListener('click', async () => {
    const ok = await confirmSheet({ title: L('நேரக்கருவியை ரத்து செய்யவா?', 'Cancel the timer?'),
      body: L('சரிபார்ப்பு நினைவூட்டல் வராது.', 'No check-in reminder will come.'),
      confirmLabel: L('நேரக்கருவியை ரத்து செய்', 'Cancel timer') });
    if (ok) { store.del('uyir_checkin'); render(false); }
  });

  $$('[data-fake-delay]').forEach((chip) => chip.addEventListener('click', () => {
    selectedFakeDelay = Number(chip.dataset.fakeDelay);
    $$('[data-fake-delay]').forEach((c) => c.setAttribute('aria-pressed', String(c === chip)));
  }));
  const fakeBtn = $('#fakeCallStart');
  if (fakeBtn) fakeBtn.addEventListener('click', () => {
    if (selectedFakeDelay > 0) {
      toast(L(`${selectedFakeDelay} வினாடிகளில் போலி அழைப்பு வரும்.`, `Fake call in ${selectedFakeDelay} seconds.`));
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
  const name = ($('#fakeName') && $('#fakeName').value.trim()) || L('அம்மா', 'Mother');
  const box = $('#fakeCall');
  fakeCallState.returnFocus = document.activeElement;
  box.innerHTML = `<div>
      <div class="fc-avatar">${icon('user')}</div>
      <div class="fc-name">${esc(name)}</div>
      <div class="fc-status" id="fcStatus">${L('அழைப்பு வருகிறது…', 'Incoming call…')}</div>
    </div>
    <div>
      <div class="fc-actions">
        <button type="button" class="fc-btn fc-decline" id="fcDecline" aria-label="${esc(L('அழைப்பை மறுக்கவும்', 'Decline call'))}">${icon('phone')}</button>
        <button type="button" class="fc-btn fc-accept" id="fcAccept" aria-label="${esc(L('அழைப்பை ஏற்கவும்', 'Accept call'))}">${icon('phone')}</button>
      </div>
      <p class="fc-note">${L('பாதுகாப்புக் கருவி — உண்மையான அழைப்பு அல்ல', 'Safety tool — not a real call')}</p>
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
  { id: 'help', ta: 'எனக்கு உதவி தேவை', en: 'I need help' },
  { id: 'danger', ta: 'நான் ஆபத்தில் இருக்கிறேன்', en: 'I am in danger' },
  { id: 'vehicle', ta: 'வாகனத்தில் பிரச்சினை', en: 'Problem in the vehicle' },
  { id: 'accident', ta: 'விபத்து நடந்தது', en: 'An accident happened' },
  { id: 'noreach', ta: 'நான் சென்றடையவில்லை, தயவுசெய்து அழைக்கவும்', en: 'I have not reached, please call' },
];
function sosPresetText(templateId) {
  const tpl = SOS_TEMPLATES.find((x) => x.id === templateId) || SOS_TEMPLATES[0];
  return `${L(tpl.ta, tpl.en)}. ${L('அவசரம்: 112-ஐ அழைக்கவும்.', 'Emergency: call 112.')}`;
}
function sosMessageFromForm() {
  const draft = store.get('uyir_sos_draft', {});
  const tpl = SOS_TEMPLATES.find((x) => x.id === draft.template) || SOS_TEMPLATES[0];
  const lines = [`${L('SOS — Uyir Nanban', 'SOS — Uyir Nanban')}: ${L(tpl.ta, tpl.en)}.`];
  if (draft.name) lines.push(`${L('பெயர்', 'Name')}: ${draft.name}`);
  if (draft.what) lines.push(`${L('என்ன நடந்தது', 'What happened')}: ${draft.what}`);
  if (draft.place) lines.push(`${L('இடம் / அடையாளம்', 'Place / landmark')}: ${draft.place}`);
  if (draft.vehicle) lines.push(`${L('வாகன எண்', 'Vehicle number')}: ${draft.vehicle.toUpperCase()}`);
  if (state.sosLocation) {
    lines.push(`${L('என் இருப்பிடம் (இந்த நேரத்திற்கு மட்டும்)', 'My location (one-time only)')}: ${mapsPointLink(state.sosLocation.lat, state.sosLocation.lng)}`);
  }
  lines.push(L('உடனே என்னை அழைக்கவும். தீவிரம் என்றால் 112-ஐ அழைக்கவும்.',
    'Please call me at once. If serious, call 112.'));
  return lines.join('\n');
}
function viewSosBuilder() {
  const draft = store.get('uyir_sos_draft', {});
  if (!draft.template) draft.template = 'help';
  if (!draft.name && state.user) draft.name = state.user.name;
  return `<h1 tabindex="-1">${L('SOS செய்தி உருவாக்கி', 'SOS Message Builder')}</h1>
  <p class="muted">${L('20 வினாடிகளில் தெளிவான உதவிச் செய்தியை உருவாக்கவும். செயலி தானாக அனுப்பாது — நீங்கள் அனுப்பு எனத் தட்டும்போது மட்டுமே செல்லும்.',
    'Build a clear help message in 20 seconds. The app never sends automatically — it goes only when you tap Send.')}</p>
  <div class="card">
    <h2>${L('என்ன நிலைமை?', 'What is the situation?')}</h2>
    <div class="chip-row" role="group" aria-label="${esc(L('வார்ப்புரு', 'Template'))}">
      ${SOS_TEMPLATES.map((tpl) => `<button type="button" class="chip" data-sos-template="${tpl.id}"
        aria-pressed="${draft.template === tpl.id}">${esc(L(tpl.ta, tpl.en))}</button>`).join('')}
    </div>
    <form id="sosForm">
      <label class="field">${L('உங்கள் பெயர்', 'Your name')}
        <input name="name" maxlength="80" autocomplete="name" value="${esc(draft.name || '')}"></label>
      <label class="field">${L('என்ன நடந்தது (சுருக்கமாக)', 'What happened (short)')}
        <input name="what" maxlength="200" autocomplete="off" value="${esc(draft.what || '')}"
          placeholder="${esc(L('எ.கா. ஒரு நபர் என்னைப் பின்தொடர்கிறார்', 'e.g. A man is following me'))}"></label>
      <label class="field">${L('இடம் / அடையாளம்', 'Place / landmark')}
        <input name="place" maxlength="120" autocomplete="off" value="${esc(draft.place || '')}"></label>
      <label class="field">${L('வாகன எண் (இருந்தால்)', 'Vehicle number (if any)')}
        <input name="vehicle" class="upper" maxlength="30" autocomplete="off" value="${esc(draft.vehicle || '')}"></label>
    </form>
    <button type="button" class="btn ghost block" id="sosLocBtn">${icon('mapPin')}
      ${L('இருப்பிடத்தை இணைக்கவும் (தட்டும்போது மட்டும்)', 'Attach location (only on tap)')}</button>
    <p class="small" id="sosLocStatus">${locationStatusHtml(state.sosLocation, 'sos')}</p>
    <h2>${L('செய்தி முன்னோட்டம்', 'Message preview')}</h2>
    <div class="preview-box" id="sosPreview" aria-live="polite"></div>
    <p class="caption"><span id="sosCharCount">0</span> ${L('எழுத்துகள்', 'characters')}</p>
    <div class="btn-row">
      <button type="button" class="btn ghost" id="sosCopy">${icon('copy')} ${L('நகலெடுக்கவும்', 'Copy')}</button>
      <button type="button" class="btn danger-ghost" id="sosClear">${L('அழிக்கவும்', 'Clear')}</button>
    </div>
  </div>
  <h2>${L('யாருக்கு அனுப்பலாம்?', 'Who to send to?')}</h2>
  <div id="sosRecipients">${state.user ? skeletonCards(1) : `
    <div class="card"><div class="btn-row">
      <a class="btn" id="sosWaGeneric" target="_blank" rel="noopener" href="${waLink('')}">${icon('message')}
        ${L('WhatsApp-இல் யாருக்காவது அனுப்பவும்', 'Send to someone on WhatsApp')}</a>
      <a class="btn ghost" id="sosSmsGeneric" href="${smsLink('')}">${icon('message')} SMS</a>
    </div>
    <p class="small muted">${L('ஒரு தட்டில் அனுப்பத் தொடர்புகளைச் சேமிக்க உள்நுழையவும். அவசர உதவிக்கு எப்போதும் உள்நுழைவு தேவையில்லை.',
      'Login to save contacts for one-tap sending. Emergency help never needs login.')}
      <a href="#/account">${L('உள்நுழைவு', 'Login')}</a></p></div>`}</div>
  <div class="sticky-actions">
    <a class="btn sos" href="tel:112">${icon('phone')} 112</a>
    <a class="btn" id="sosWaSticky" target="_blank" rel="noopener" href="${waLink('')}">${icon('message')} WhatsApp SOS</a>
  </div>
  <p class="small muted">${L('செயலி தானாக அனுப்பாது. நீங்கள் அனுப்பு எனத் தட்டும்போது மட்டுமே செல்லும். தீவிரம் என்றால் 112-ஐ அழைக்கவும்.',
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
          <a class="btn small sos" href="tel:${esc(digits(c.phone))}">${icon('phone')} ${L('அழைக்கவும்', 'Call')}</a>
        </div></div>`).join('')
      : emptyState('users', L('இன்னும் தொடர்புகள் இல்லை', 'No contacts yet'),
        L('நம்பிக்கையான நபரைச் சேர்க்கவும், அல்லது கீழே பொதுப் பகிர்வைப் பயன்படுத்தவும்.', 'Add a trusted person, or use generic share below.'),
        `<div class="btn-row"><a class="btn" href="#/account">${L('தொடர்பைச் சேர்க்கவும்', 'Add a contact')}</a>
         <a class="btn ghost" target="_blank" rel="noopener" href="${waLink(sosMessageFromForm())}">${L('WhatsApp-இல் பகிரவும்', 'WhatsApp share')}</a></div>`);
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
    status.textContent = L('இருப்பிடத்தைப் பெறுகிறது…', 'Getting location…');
    getLocationOnce((loc) => {
      state.sosLocation = loc;
      status.innerHTML = locationStatusHtml(loc, 'sos');
      bindLocRemove('sos', () => { state.sosLocation = null; refreshSosPreview(); });
      refreshSosPreview();
    }, (why) => {
      status.innerHTML = why === 'denied'
        ? L('இருப்பிட அனுமதி மறுக்கப்பட்டது. பரவாயில்லை — இடத்தின் பெயரை எழுதி அனுப்பவும்.',
            'Location permission denied. No problem — type the place name and send.')
        : L('இருப்பிடம் கிடைக்கவில்லை. பரவாயில்லை — இடத்தின் பெயரை எழுதவும்.',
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
    toast(L('SOS வரைவு அழிக்கப்பட்டது.', 'SOS draft cleared.'));
  });
  refreshSosPreview();
  loadSosRecipients();
}

/* ---------------- Nearby Help (free maps links, no paid key) ---------------- */
const NEARBY_CATS = [
  { id: 'hospital', icon: 'hospital', ta: 'மருத்துவமனை', en: 'Hospital', q: 'hospital' },
  { id: 'police', icon: 'police', ta: 'காவல் நிலையம்', en: 'Police station', q: 'police station' },
  { id: 'bloodbank', icon: 'droplet', ta: 'இரத்த வங்கி', en: 'Blood bank', q: 'blood bank' },
  { id: 'pharmacy', icon: 'pharmacy', ta: 'மருந்தகம்', en: 'Pharmacy', q: 'pharmacy medical shop' },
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
        <strong>${esc(L(cat.ta, cat.en))}</strong>
        ${cat.id === n.category ? `<span class="badge open">${L('தேர்ந்தெடுக்கப்பட்டது', 'Selected')}</span>` : ''}</div>
      <p class="muted small">${ready
        ? (n.coords
          ? L(`உங்கள் இருப்பிடத்திற்கு அருகில் (${n.radiusKm} கி.மீ. பகுதி) ${L(cat.ta, cat.en)} தேட வரைபடம் திறக்கும்.`,
              `Opens maps to find ${cat.en} near your location (${n.radiusKm} km area).`)
          : L(`"${n.area}" அருகில் ${L(cat.ta, cat.en)} தேட வரைபடம் திறக்கும்.`,
              `Opens maps to find ${cat.en} near "${n.area}".`))
        : L('இருப்பிடம் அல்லது பகுதியைக் கொடுத்தால், அருகிலுள்ள இடங்களை வரைபடம் காட்டும்.',
            'Give location or an area and maps will show places nearby.')}</p>
      <div class="actions">
        <a class="btn small ${ready ? '' : 'ghost'}" target="_blank" rel="noopener" href="${links.google}">
          ${icon('navigation')} ${L('Google Maps-இல் பார்க்கவும்', 'See on Google Maps')}</a>
        <a class="btn small ghost" target="_blank" rel="noopener" href="${links.osm}">
          ${icon('mapPin')} OpenStreetMap</a>
      </div></div>`;
  }).join('')}</div>
  <p class="small muted">${L('விவரங்கள் Google Maps / OpenStreetMap-இலிருந்து வருகின்றன. செல்வதற்கு முன் அழைத்து உறுதி செய்யவும். பட்டியல் முழுமையானது என உறுதி இல்லை — ஆபத்தில் 112-ஐ அழைக்கவும், அவர்கள் மருத்துவமனைக்கு வழிகாட்டுவார்கள்.',
    'Details come from Google Maps / OpenStreetMap. Call and confirm before going. The list is not guaranteed complete — in danger call 112 and they will guide you to a hospital.')}</p>`;
}
function viewNearby() {
  const n = state.nearby;
  let statusBox = '';
  if (n.status === 'denied') {
    statusBox = `<div class="panel warn">${icon('alert')}<p>${L('இருப்பிட அனுமதி மறுக்கப்பட்டது. பரவாயில்லை — பகுதிப் பெயரால் தேடவும், அல்லது 112/108-ஐ அழைக்கவும்.',
      'Location permission denied. No problem — search by area name, or call 112/108.')}</p></div>`;
  } else if (n.status === 'unavailable' || n.status === 'unsupported') {
    statusBox = `<div class="panel warn">${icon('alert')}<p>${L('இந்தத் தொலைபேசியில் இருப்பிடம் கிடைக்கவில்லை. பகுதிப் பெயரால் தேடவும்.',
      'Location is unavailable on this phone. Search by area name.')}</p></div>`;
  } else if (!navigator.onLine) {
    statusBox = `<div class="panel warn">${icon('wifiOff')}<p>${L('நீங்கள் ஆஃப்லைனில் இருக்கிறீர்கள் — வரைபடத்திற்கு இணையம் தேவை. கீழுள்ள அவசர எண்கள் அழைப்பில் தொடர்ந்து வேலை செய்யும்.',
      'You are offline — maps need internet. Emergency numbers below still work by call.')}</p></div>`;
  }
  return `<h1 tabindex="-1">${L('அருகிலுள்ள உதவி', 'Nearby Help')}</h1>
  <p class="muted">${L('அருகிலுள்ள மருத்துவமனை, காவல் நிலையம், இரத்த வங்கி அல்லது மருந்தகத்தைக் கண்டறியவும் — இலவச வரைபடத் தேடல்.',
    'Find a hospital, police station, blood bank or pharmacy nearby — free maps search.')}</p>
  <div class="btn-row">
    <a class="btn sos" href="tel:112">${icon('phone')} 112</a>
    <a class="btn ghost" href="tel:108">${icon('ambulance')} 108 ${L('ஆம்புலன்ஸ்', 'Ambulance')}</a>
  </div>
  ${statusBox}
  <div class="chip-row" role="group" aria-label="${esc(L('வகை', 'Category'))}">
    ${NEARBY_CATS.map((c) => `<button type="button" class="chip" data-nearby-cat="${c.id}"
      aria-pressed="${n.category === c.id}">${icon(c.icon)} ${esc(L(c.ta, c.en))}</button>`).join('')}
  </div>
  <div class="card">
    <h2>${icon('mapPin')} ${L('எங்கே தேட வேண்டும்?', 'Where to search?')}</h2>
    <p class="muted">${L('அருகிலுள்ள உதவியைக் காட்ட இருப்பிடம் உதவும். நீங்கள் தட்டும்போது மட்டுமே கேட்கும், ஒருபோதும் சேமிக்காது. இந்த நேரத்தின் இருப்பிடம் மட்டும், நேரடி கண்காணிப்பு இல்லை.',
      'Location helps show nearby help. Asked only when you tap, never saved. One-time location only, no live tracking.')}</p>
    <button type="button" class="btn block" id="nearbyLocBtn">${icon('navigation')}
      ${L('என் இருப்பிடத்தைப் பயன்படுத்தவும்', 'Use my location')}</button>
    <p class="small" id="nearbyLocStatus">${n.coords
      ? `${icon('check')} ${L('இருப்பிடம் கிடைத்தது', 'Location found')}: <a href="${mapsPointLink(n.coords.lat, n.coords.lng)}" target="_blank" rel="noopener">${n.coords.lat.toFixed(5)}, ${n.coords.lng.toFixed(5)}</a>`
      : L('இருப்பிடம் இன்னும் எடுக்கப்படவில்லை.', 'Location not taken yet.')}</p>
    ${n.coords ? `<div class="chip-row" role="group" aria-label="${esc(L('சுற்றளவு', 'Radius'))}">
      ${[2, 5, 10].map((km) => `<button type="button" class="chip" data-nearby-radius="${km}"
        aria-pressed="${n.radiusKm === km}">${km} ${L('கி.மீ.', 'km')}</button>`).join('')}</div>` : ''}
    <form id="nearbyAreaForm">
      <label class="field">${L('அல்லது பகுதி / நகரப் பெயரை எழுதவும்', 'Or type an area / city name')}
        <input name="area" maxlength="80" autocomplete="off" value="${esc(n.area)}"
          placeholder="${esc(L('எ.கா. வேளச்சேரி, சென்னை', 'e.g. Velachery, Chennai'))}"></label>
      <button type="submit" class="btn ghost block" ${navigator.onLine ? '' : 'disabled'}>
        ${icon('search')} ${L('இந்தப் பகுதியில் தேடவும்', 'Search in this area')}</button>
      ${navigator.onLine ? '' : `<p class="small muted">${L('ஆஃப்லைனில் பகுதித் தேடல் வேலை செய்யாது. மீண்டும் ஆன்லைன் வந்ததும் முயற்சிக்கவும்.',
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
    if (status) status.textContent = L('இருப்பிடத்தைப் பெறுகிறது…', 'Getting location…');
    getLocationOnce((loc) => {
      state.nearby.coords = loc;
      state.nearby.status = 'granted';
      toast(L('இருப்பிடம் கிடைத்தது. கீழே வரைபடத்தில் பார்க்கவும்.', 'Location found. See maps below.'));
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
    ? `<span class="badge verified">${icon('checkShield')} ${L('நிர்வாகி சரிபார்த்தார்', 'Admin verified')}</span>`
    : `<span class="badge">${icon('user')} ${L('தானே அறிவித்தது', 'Self-declared')}</span>`;
}
function eligibilityHtml(lastDate) {
  if (!lastDate) return `<span class="muted small">${L('கடைசி இரத்த தானத் தேதி கொடுக்கப்படவில்லை', 'Last donation date not given')}</span>`;
  const days = Math.floor((Date.now() - new Date(lastDate).getTime()) / 86400000);
  if (Number.isNaN(days)) return '';
  if (days < 90) {
    return `<span class="badge urgent">${icon('clock')} ${L(
      `கடைசி தானம் ${fmtDate(lastDate)} — 90 நாட்களுக்குள் (${days} நாட்கள்), தானம் செய்ய முடியாமல் இருக்கலாம். இரத்த வங்கியில் உறுதி செய்யவும்.`,
      `Last donation ${fmtDate(lastDate)} — under 90 days (${days} days), may not be able to donate. Confirm at the blood bank.`)}</span>`;
  }
  return `<span class="muted small">${L('கடைசி தானம்', 'Last donation')}: ${esc(fmtDate(lastDate))} (${days} ${L('நாட்களுக்கு முன்', 'days ago')})</span>`;
}
function expiryHtml(r) {
  const exp = r.expiresAt || r.expires_at;
  if (!exp) return '';
  const leftMs = new Date(exp).getTime() - Date.now();
  if (Number.isNaN(leftMs)) return '';
  if (leftMs <= 0) return `<span class="badge closed">${icon('clock')} ${L('காலாவதியானது', 'Expired')}</span>`;
  const hours = Math.floor(leftMs / 3600000);
  const mins = Math.floor((leftMs % 3600000) / 60000);
  const left = hours >= 24 ? `${Math.floor(hours / 24)} ${L('நாட்கள்', 'days')}`
    : hours >= 1 ? `${hours} ${L('மணி நேரம்', 'hours')}` : `${mins} ${L('நிமிடம்', 'minutes')}`;
  return `<span class="badge urgent">${icon('clock')} ${L(`மேலும் ${left} திறந்திருக்கும்`, `Open for ${left} more`)} · ${esc(fmtDateTime(exp))} ${L('வரை', '')}</span>`;
}
function urgencyBadge(u) {
  const map = { critical: ['critical', 'alert', 'மிகவும் அவசரம்', 'Critical'],
    urgent: ['urgent', 'clock', 'அவசரம்', 'Urgent'], normal: ['', 'info', 'சாதாரணம்', 'Normal'] };
  const m = map[u] || map.normal;
  return `<span class="badge ${m[0]}">${icon(m[1])} ${L(m[2], m[3])}</span>`;
}
function statusLabel(status) {
  const map = { open: ['திறந்தது', 'Open'], fulfilled: ['நிறைவேற்றப்பட்டது', 'Fulfilled'],
    expired: ['காலாவதியானது', 'Expired'], resolved: ['தீர்க்கப்பட்டது', 'Resolved'],
    dismissed: ['நிராகரிக்கப்பட்டது', 'Dismissed'], removed: ['நீக்கப்பட்டது', 'Removed'],
    new: ['புதியது', 'New'], read: ['படிக்கப்பட்டது', 'Read'] };
  const pair = map[status];
  return pair ? L(pair[0], pair[1]) : String(status || '');
}
function categoryLabel(category) {
  const map = { problem: ['பிரச்சினை', 'Problem'], idea: ['யோசனை', 'Idea'],
    blood_report: ['இரத்தப் புகார்', 'Blood report'], other: ['வேறு', 'Other'],
    feedback: ['கருத்து', 'Feedback'] };
  const pair = map[category];
  return pair ? L(pair[0], pair[1]) : String(category || '');
}
function requestShareText(r) {
  return [
    `${L('இரத்தம் தேவை', 'Blood needed')}: ${r.blood_group} — ${r.units} ${L('அலகுகள்', 'units')}`,
    `${L('மருத்துவமனை', 'Hospital')}: ${r.hospital}, ${r.area}`,
    r.note ? `${L('குறிப்பு', 'Note')}: ${r.note}` : '',
    `${L('தொடர்பு', 'Contact')}: ${r.contact_phone}`,
    L('இரத்தத்திற்கு ஒருபோதும் பணம் கொடுக்காதீர்கள். உரிமம் பெற்ற இரத்த வங்கி / மருத்துவமனையில் மட்டுமே தானம் செய்யவும். (Uyir Nanban by CodeQor)',
      'Never pay for blood. Donate only at a licensed blood bank / hospital. (Uyir Nanban by CodeQor)'),
  ].filter(Boolean).join('\n');
}
function reportSheet(targetType, targetId, label) {
  const reasons = [
    ['fake', L('போலி கோரிக்கை / தானம் செய்பவர்', 'Fake request / donor')],
    ['money_asked', L('பணம் கேட்கிறார்கள்', 'Asking for money')],
    ['wrong_number', L('தவறான எண்', 'Wrong number')],
    ['already_fulfilled', L('ஏற்கனவே நிறைவேற்றப்பட்டது', 'Already fulfilled')],
    ['other', L('வேறு பிரச்சினை', 'Other problem')],
  ];
  let selected = 'fake';
  openSheet(`<h2>${icon('flag')} ${L('போலி எனப் புகாரளிக்கவும்', 'Report as fake')}</h2>
    <p class="muted">${esc(label)}</p>
    <div class="chip-row" role="group" aria-label="${esc(L('காரணம்', 'Reason'))}">
      ${reasons.map(([id, text]) => `<button type="button" class="chip" data-report-reason="${id}"
        aria-pressed="${id === selected}">${esc(text)}</button>`).join('')}
    </div>
    <label class="field">${L('விவரங்கள் (விருப்பம்)', 'Details (optional)')}
      <textarea id="reportDetails" maxlength="500" placeholder="${esc(L('என்ன தவறு எனச் சுருக்கமாகச் சொல்லவும்', 'Briefly say what is wrong'))}"></textarea></label>
    <p class="small muted">${L('உங்கள் பெயர் கோரிக்கையின் உரிமையாளருக்குக் காட்டப்படாது. நிர்வாகி சரிபார்ப்பார்.',
      'Your name is not shown to the request owner. Admin will check.')}</p>
    <div class="btn-row">
      <button type="button" class="btn ghost" id="reportCancel">${L('ரத்து செய்', 'Cancel')}</button>
      <button type="button" class="btn sos" id="reportSubmit">${L('புகாரை அனுப்பவும்', 'Send report')}</button>
    </div>`, L('புகார்', 'Report'));
  $$('[data-report-reason]').forEach((chip) => chip.addEventListener('click', () => {
    selected = chip.dataset.reportReason;
    $$('[data-report-reason]').forEach((c) => c.setAttribute('aria-pressed', String(c === chip)));
  }));
  $('#reportCancel').addEventListener('click', closeSheet);
  $('#reportSubmit').addEventListener('click', async (ev) => {
    const btn = ev.currentTarget;
    setBusy(btn, true, L('அனுப்புகிறது…', 'Sending…'));
    try {
      await api('/api/reports', { method: 'POST', body: {
        targetType, targetId: String(targetId),
        target_type: targetType, target_id: String(targetId), reason: selected,
        details: ($('#reportDetails') && $('#reportDetails').value.trim()) || '' } });
      closeSheet();
      toast(L('புகார் அனுப்பப்பட்டது. நிர்வாகி சரிபார்ப்பார். நன்றி.',
        'Report sent. Admin will check. Thank you.'));
    } catch (err) {
      setBusy(btn, false);
      toast(err.status === 429
        ? L('அதிகப் புகார்கள். சிறிது நேரம் காத்திருக்கவும்.', 'Too many reports. Please wait a while.')
        : err.message);
    }
  });
}
function viewBlood() {
  return `<h1 tabindex="-1">${L('இரத்த உதவி', 'Blood Help')}</h1>
  <div class="panel warn">${icon('alert')}<p>${L('கோரிக்கையைச் சரிபார்க்கவும். இரத்தத்திற்கு யாருக்கும் ஒருபோதும் பணம் கொடுக்காதீர்கள். உரிமம் பெற்ற இரத்த வங்கி / மருத்துவமனையில் மட்டுமே தானம் செய்யவும்.',
    'Verify the request. Never pay anyone for blood. Donate only at a licensed blood bank / hospital.')}</p></div>

  <h2>${icon('search')} ${L('தானம் செய்பவரைக் கண்டறியவும்', 'Find a donor')}</h2>
  <form class="card" id="donorSearchForm">
    <label class="field">${L('இரத்த வகை (நோயாளியின் வகை)', 'Blood group (patient group)')}
      <span class="helper">${L('பொருந்தும் தானம் செய்பவர்களும் காட்டப்படுவார்கள், சரியான வகை முதலில்', 'Compatible donors shown too, exact group first')}</span>
      <select name="group">${groupOptions('', L('எல்லா வகைகளும்', 'All groups'))}</select></label>
    <label class="field">${L('பகுதி / நகரம்', 'Area / city')}
      <input name="area" maxlength="80" autocomplete="off" placeholder="${esc(L('எ.கா. வேளச்சேரி', 'e.g. Velachery'))}"></label>
    <button type="submit" class="btn block">${icon('search')} ${L('தானம் செய்பவர்களைத் தேடவும்', 'Search donors')}</button>
    <p class="small muted">${icon('checkShield')} <strong>${L('நிர்வாகி சரிபார்த்தார்', 'Admin verified')}</strong> =
      ${L('நிர்வாகி அடையாளம்/வகையைச் சரிபார்த்தார்.', 'admin checked identity/group.')}
      ${icon('user')} <strong>${L('தானே அறிவித்தது', 'Self-declared')}</strong> =
      ${L('தானம் செய்பவர் சொன்னது, இன்னும் சரிபார்க்கப்படவில்லை. எப்போதும் சரிபார்க்கவும்.',
        'donor said so, not yet checked. Always verify.')}</p>
  </form>
  <div id="donorResults"><p class="muted">${L('வகை / பகுதியைத் தேர்ந்தெடுத்துத் தேடவும்.', 'Select a group / area and search.')}</p></div>

  <h2>${icon('droplet')} ${L('இரத்தக் கோரிக்கைகள் (திறந்தவை)', 'Blood requests (open)')}</h2>
  <form class="card" id="requestFilterForm">
    <label class="field">${L('இரத்த வகை வடிகட்டி', 'Blood group filter')}
      <select name="group">${groupOptions('', L('எல்லா வகைகளும்', 'All groups'))}</select></label>
    <label class="field">${L('பகுதி வடிகட்டி', 'Area filter')}
      <input name="area" maxlength="80" autocomplete="off"></label>
    <button type="submit" class="btn ghost block">${L('வடிகட்டியைப் பயன்படுத்தவும்', 'Apply filter')}</button>
  </form>
  <div id="requestList">${skeletonCards(2)}</div>

  <h2>${L('இரத்தக் கோரிக்கையை உருவாக்கவும்', 'Create a blood request')}</h2>
  <div id="createRequestBox">${state.user ? `
  <form class="card" id="bloodRequestForm">
    <label class="field">${L('இரத்த வகை', 'Blood group')}
      <select name="blood_group" required>${groupOptions(state.user.blood_group || '')}</select></label>
    <label class="field">${L('அலகுகள் (1-20)', 'Units (1-20)')}
      <input name="units" type="number" min="1" max="20" value="1" required inputmode="numeric"></label>
    <label class="field">${L('மருத்துவமனைப் பெயர்', 'Hospital name')}
      <input name="hospital" required maxlength="120" autocomplete="off"></label>
    <label class="field">${L('பகுதி', 'Area')}
      <input name="area" required maxlength="80" autocomplete="off" value="${esc(state.user.area || '')}"></label>
    <label class="field">${L('தொடர்புத் தொலைபேசி', 'Contact phone')}
      <input name="contact_phone" required maxlength="20" autocomplete="tel" inputmode="tel"
        placeholder="${esc(L('10 இலக்க எண்', '10-digit number'))}"></label>
    <span class="field"><strong>${L('அவசர நிலை', 'Urgency')}</strong>
      <span class="chip-row" role="group" aria-label="${esc(L('அவசர நிலை', 'Urgency'))}">
        <button type="button" class="chip" data-urgency="normal" aria-pressed="false">${L('சாதாரணம்', 'Normal')}</button>
        <button type="button" class="chip" data-urgency="urgent" aria-pressed="true">${L('அவசரம்', 'Urgent')}</button>
        <button type="button" class="chip" data-urgency="critical" aria-pressed="false">${L('மிகவும் அவசரம்', 'Critical')}</button>
      </span></span>
    <label class="field">${L('கோரிக்கை எவ்வளவு நேரம் திறந்திருக்க வேண்டும்?', 'How long should the request stay open?')}
      <span class="helper">${L('நேரம் முடிந்ததும் கோரிக்கை தானாக மூடப்படும். தேவைப்பட்டால் புதுப்பிக்கலாம்.',
        'When time ends the request closes automatically. You can renew if needed.')}</span>
      <select name="expiry_days">
        <option value="1">1 ${L('நாட்கள்', 'day')}</option>
        <option value="3" selected>3 ${L('நாட்கள்', 'days')}</option>
        <option value="7">7 ${L('நாட்கள்', 'days')}</option>
      </select></label>
    <label class="field">${L('குறிப்பு (விருப்பம்)', 'Note (optional)')}
      <textarea name="note" maxlength="300" placeholder="${esc(L('நோயாளி விவரங்களைப் பகிராதீர்கள் — மருத்துவமனை + வகை போதும்',
        'Do not share patient details — hospital + group is enough'))}"></textarea></label>
    <button type="submit" class="btn block">${L('கோரிக்கையை வெளியிடவும்', 'Publish request')}</button>
    <p class="small muted">${L('போலிக் கோரிக்கைகளை இடாதீர்கள் — புகாரளிக்கப்பட்டவற்றை நிர்வாகி நீக்குவார். இரத்தத்திற்கு ஒருபோதும் பணம் கேட்கவோ கொடுக்கவோ செய்யாதீர்கள்.',
      'Do not post fake requests — admin removes reported ones. Never ask or pay money for blood.')}</p>
  </form>` : loginPrompt('கோரிக்கையை உருவாக்க உள்நுழையவும், அப்போது உங்கள் கோரிக்கையை நிர்வகிக்க / புதுப்பிக்கலாம். தானம் செய்பவர் தேடல் + கோரிக்கைப் பலகையை விருந்தினராகப் பார்க்கலாம்.',
      'Login to create a request so you can manage / renew it. Donor search and the request board work as guest.')}</div>
  <div id="requestSuccess"></div>

  <h2>${L('தானம் செய்பவராகப் பதிவு செய்யவும்', 'Register as a donor')}</h2>
  <div id="donorBox">${state.user ? skeletonCards(1)
    : loginPrompt('தானம் செய்பவர் பட்டியலில் வர உள்நுழையவும். உங்கள் தொலைபேசியைக் காட்ட வேண்டுமா என நீங்களே முடிவு செய்வீர்கள்.',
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
      list.innerHTML = emptyState('droplet', L('திறந்த கோரிக்கைகள் இல்லை', 'No open requests'),
        L('இந்த வடிகட்டிக்குக் கோரிக்கைகள் இல்லை. தேவைப்பட்டால் ஒன்றை உருவாக்கவும், அல்லது அருகிலுள்ள இரத்த வங்கியைப் பார்க்கவும்.',
          'No requests for this filter. Create one if needed, or check a blood bank nearby.'),
        `<a class="btn ghost" href="#/nearby">${L('அருகிலுள்ள இரத்த வங்கி', 'Blood bank nearby')}</a>`);
      return;
    }
    list.innerHTML = sorted.map((r) => {
      const mine = state.user && (r.user_id === state.user.id || r.ownerId === state.user.id);
      return `<div class="card list-card">
        <div class="row-top"><span class="badge group">${icon('droplet')} ${esc(r.blood_group)}</span>
          ${urgencyBadge(r.urgency)} <strong>${esc(String(r.units))} ${L('அலகுகள்', 'units')}</strong>
          ${expiryHtml(r)}</div>
        <span><strong>${esc(r.hospital)}</strong> · ${esc(r.area)}</span>
        ${r.requester_name ? `<span class="muted small">${L('கோரியவர்', 'Requested by')}: ${esc(r.requester_name)}</span>` : ''}
        ${r.note ? `<span class="muted">${esc(r.note)}</span>` : ''}
        <span class="caption">${L('இடப்பட்டது', 'Posted')}: ${esc(fmtDateTime(r.created_at || r.createdAt))}</span>
        <div class="actions">
          <a class="btn small sos" href="tel:${esc(digits(r.contact_phone))}">${icon('phone')} ${L('இப்போது அழைக்கவும்', 'Call')}</a>
          <a class="btn small" target="_blank" rel="noopener" href="${waLink(requestShareText(r))}">${icon('share')} ${L('WhatsApp-இல் பகிரவும்', 'WhatsApp share')}</a>
          ${mine ? `<button type="button" class="btn small ghost" data-renew-request="${esc(r.id)}">${icon('refresh')} ${L('புதுப்பிக்கவும்', 'Renew')}</button>
                    <button type="button" class="btn small ghost" data-fulfil="${esc(r.id)}">${icon('check')} ${L('நிறைவேற்றப்பட்டது', 'Fulfilled')}</button>
                    <button type="button" class="btn small danger-ghost" data-del-request="${esc(r.id)}">${icon('trash')} ${L('நீக்கவும்', 'Remove')}</button>`
                 : `<button type="button" class="btn small danger-ghost" data-report-request="${esc(r.id)}"
                      data-report-label="${esc(`${r.blood_group} · ${r.hospital}, ${r.area}`)}">${icon('flag')} ${L('போலி எனப் புகாரளிக்கவும்', 'Report fake')}</button>`}
        </div></div>`;
    }).join('');
    bindRequestActions(list, () => loadRequests(group, area));
  } catch (err) {
    list.innerHTML = navigator.onLine ? errorState(err.message, 'requestRetry')
      : errorState(L('ஆஃப்லைன் — பலகையைக் காட்ட முடியவில்லை. ஆன்லைன் வந்ததும் ஏற்றும். அவசரம்: 112.',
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
      toast(L('கோரிக்கை புதுப்பிக்கப்பட்டது — திறந்திருக்கும் நேரம் நீட்டிக்கப்பட்டது.', 'Request renewed — open time extended.'));
      reload();
    } catch (err) { toast(err.message); }
  }));
  $$('[data-fulfil]', root).forEach((b) => b.addEventListener('click', async () => {
    try {
      await api(`/api/blood-requests/${encodeURIComponent(b.dataset.fulfil)}/fulfil`, { method: 'PATCH', body: {} });
      toast(L('நிறைவேற்றப்பட்டதாகக் குறிக்கப்பட்டது. நன்றி!', 'Marked fulfilled. Thank you!'));
      reload();
    } catch (err) { toast(err.message); }
  }));
  $$('[data-del-request]', root).forEach((b) => b.addEventListener('click', async () => {
    const ok = await confirmSheet({ title: L('இந்தக் கோரிக்கையை நீக்கவா?', 'Remove this request?'),
      body: L('இந்தக் கோரிக்கை பலகையிலிருந்து நீங்கும்.', 'This request will leave the board.'),
      confirmLabel: L('நீக்கவும்', 'Remove') });
    if (!ok) return;
    try {
      await api(`/api/blood-requests/${encodeURIComponent(b.dataset.delRequest)}`, { method: 'DELETE' });
      toast(L('கோரிக்கை நீக்கப்பட்டது.', 'Request removed.'));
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
      ${L('நீங்கள் தானம் செய்பவர் பட்டியலில் இருக்கிறீர்கள்.', 'You are on the donor list.')} ${donorBadgeHtml(donor)}<br>
      <small>${donor.verified
        ? L('நிர்வாகி உங்கள் விவரங்களைச் சரிபார்த்துள்ளார்.', 'Admin has verified your details.')
        : L('தானே அறிவித்தது — நிர்வாகி சரிபார்க்கும்போது அடையாளம் மாறும்.', 'Self-declared — the badge changes when admin verifies.')}</small></p></div>` : ''}
    <form class="card" id="donorForm">
      <label class="field">${L('இரத்த வகை', 'Blood group')}
        <select name="blood_group" required>${groupOptions((donor && donor.blood_group) || state.user.blood_group || '')}</select></label>
      <label class="field">${L('பகுதி', 'Area')}
        <input name="area" required maxlength="80" autocomplete="off" value="${esc((donor && donor.area) || state.user.area || '')}"></label>
      <label class="field">${L('நகரம்', 'City')}
        <input name="city" maxlength="80" autocomplete="off" value="${esc((donor && donor.city) || '')}"></label>
      <label class="field">${L('தொலைபேசி எண்', 'Phone number')}
        <input name="phone" required maxlength="20" autocomplete="tel" inputmode="tel" value="${esc((donor && donor.phone) || '')}"></label>
      <label class="field">${L('கடைசி இரத்த தானத் தேதி (தெரிந்தால்)', 'Last donation date (if known)')}
        <span class="helper">${L('மீண்டும் தானம் செய்வதற்கு முன் இரத்த வங்கிகளுக்குப் பொதுவாக 90 நாள் இடைவெளி தேவை.',
          'Blood banks usually need a 90-day gap before donating again.')}</span>
        <input name="last_donation_date" type="date" value="${esc((donor && donor.last_donation_date) || '')}"></label>
      <label class="check-row"><input type="checkbox" name="consent" ${donor ? 'checked' : ''}>
        <span>${L('என் பெயர், இரத்த வகை மற்றும் பகுதியைத் தானம் செய்பவர் பட்டியலில் காட்டவும். (ஒப்புதல்)', 'Show my name, blood group and area in the donor list. (Consent)')}</span></label>
      <label class="check-row"><input type="checkbox" name="phone_visible" ${donor && donor.phone_visible ? 'checked' : ''}>
        <span>${L('என் தொலைபேசி எண்ணையும் காட்டவும். (தனி ஒப்புதல் — வேண்டாம் என்றால் தேர்வு செய்யாதீர்கள்)',
          'Also show my phone number. (Separate consent — leave unticked if not)')}</span></label>
      <button type="submit" class="btn block">${donor ? L('தானம் செய்பவர் விவரங்களைப் புதுப்பிக்கவும்', 'Update donor details') : L('தானம் செய்பவராகப் பதிவு செய்யவும்', 'Register as donor')}</button>
      ${donor && donor.is_active ? `<button type="button" class="btn danger-ghost block" id="donorRemove">
        ${icon('trash')} ${L('தானம் செய்பவர் பட்டியலிலிருந்து என்னை நீக்கவும்', 'Remove me from donor list')}</button>` : ''}
    </form>`;
  const form = $('#donorForm');
  form.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const data = formData(form);
    const btn = $('button[type="submit"]', form);
    setBusy(btn, true, L('சேமிக்கிறது…', 'Saving…'));
    try {
      await api('/api/donor', { method: 'PUT', body: {
        blood_group: data.blood_group, area: data.area, city: data.city || '',
        phone: data.phone, phone_visible: !!data.phone_visible, consent: !!data.consent,
        last_donation_date: data.last_donation_date || null } });
      toast(L('தானம் செய்பவர் விவரங்கள் சேமிக்கப்பட்டது. அடையாளம்: தானே அறிவித்தது — நிர்வாகி சரிபார்க்கும்போது மாறும்.',
        'Donor details saved. Badge: Self-declared — changes when admin verifies.'));
      loadDonorBox();
    } catch (err) { setBusy(btn, false); toast(err.message); }
  });
  const remove = $('#donorRemove');
  if (remove) remove.addEventListener('click', async () => {
    const ok = await confirmSheet({ title: L('தானம் செய்பவர் பட்டியலிலிருந்து நீக்கவா?', 'Remove from donor list?'),
      body: L('உங்கள் தானம் செய்பவர் அட்டை தேடலிலிருந்து நீங்கும். பிறகு மீண்டும் பதிவு செய்யலாம்.',
        'Your donor card will leave search. You can register again later.'),
      confirmLabel: L('நீக்கவும்', 'Remove') });
    if (!ok) return;
    try { await api('/api/donor', { method: 'DELETE' }); toast(L('தானம் செய்பவர் பட்டியலிலிருந்து நீக்கப்பட்டது.', 'Removed from donor list.')); loadDonorBox(); }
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
        box.innerHTML = emptyState('droplet', L('தானம் செய்பவர்கள் கிடைக்கவில்லை', 'No donors found'),
          L('இந்த வகை/பகுதிக்குத் தானம் செய்பவர் இல்லை. அருகிலுள்ள இரத்த வங்கியைப் பார்க்கவும், அல்லது கோரிக்கையை உருவாக்கவும்.',
            'No donor for this group/area. Check a blood bank nearby, or create a request.'),
          `<a class="btn ghost" href="#/nearby">${L('அருகிலுள்ள இரத்த வங்கி', 'Blood bank nearby')}</a>`);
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
              ? `<a class="btn small" href="tel:${esc(digits(d.phone))}">${icon('phone')} ${L('இப்போது அழைக்கவும்', 'Call')}</a>
                 <a class="btn small ghost" target="_blank" rel="noopener"
                   href="${waLink(L(`வணக்கம், Uyir Nanban-இல் உங்கள் தானம் செய்பவர் விவரங்களைப் பார்த்தேன். எங்களுக்கு ${d.blood_group} இரத்தம் தேவை. நீங்கள் தானம் செய்ய முடியுமா? உரிமம் பெற்ற இரத்த வங்கியில் மட்டுமே.`,
                     `Hello, I saw your donor details on Uyir Nanban. We need ${d.blood_group} blood. Can you donate? At a licensed blood bank only.`), d.phone)}">
                   ${icon('message')} WhatsApp</a>`
              : `<span class="badge">${icon('lock')} ${L('தொலைபேசி மறைக்கப்பட்டது (தானம் செய்பவர் ஒப்புதல் இல்லை)', 'Phone hidden (no donor consent)')}</span>`}
            <button type="button" class="btn small danger-ghost" data-report-donor="${esc(d.user_id || d.id || '')}"
              data-report-label="${esc(`${d.name} · ${d.blood_group} · ${d.area}`)}">${icon('flag')} ${L('புகார்', 'Report')}</button>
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
    setBusy(btn, true, L('வெளியிடுகிறது…', 'Publishing…'));
    try {
      const { request } = await api('/api/blood-requests', { method: 'POST', body: {
        blood_group: data.blood_group, units: Number(data.units), hospital: data.hospital,
        area: data.area, contact_phone: data.contact_phone, urgency: selectedUrgency,
        note: data.note || '', expiry_days: Number(data.expiry_days) || 3 } });
      const box = $('#requestSuccess');
      if (box) box.innerHTML = `<div class="panel good">${icon('check')}<div>
        <p><strong>${L('கோரிக்கை வெளியிடப்பட்டது.', 'Request published.')}</strong>
        ${expiryHtml(request)}</p>
        <div class="preview-box">${esc(requestShareText(request))}</div>
        <div class="btn-row">
          <a class="btn" target="_blank" rel="noopener" href="${waLink(requestShareText(request))}">${icon('share')} ${L('WhatsApp-இல் பகிரவும்', 'WhatsApp share')}</a>
          <button type="button" class="btn ghost" id="copyRequestShare">${icon('copy')} ${L('நகலெடுக்கவும்', 'Copy')}</button>
        </div></div></div>`;
      const copyBtn = $('#copyRequestShare');
      if (copyBtn) copyBtn.addEventListener('click', () => copyText(requestShareText(request)));
      toast(L('இரத்தக் கோரிக்கை வெளியிடப்பட்டது.', 'Blood request published.'));
      loadRequests();
      if (box) box.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth' });
    } catch (err) { toast(err.message); }
    setBusy(btn, false);
  });
}

/* ---------------- Student Mind (route: #/manasu) ---------------- */
const MOOD_LABELS = [
  ['மிகவும் கஷ்டம்', 'Very low'], ['கஷ்டம்', 'Low'], ['பரவாயில்லை', 'Okay'],
  ['நன்றாக', 'Good'], ['மிகவும் நன்றாக', 'Very good'],
];
function trustedMessage() {
  const name = state.user ? state.user.name : '';
  return L(`வணக்கம், நான் ${name || '…'}. சில நாட்களாக மனம் மிகவும் கஷ்டமாகவும் தனிமையாகவும் உணர்கிறேன். சிறிது நேரம் பேச முடியுமா? நீங்கள் கேட்பதே எனக்குப் பெரிய உதவியாக இருக்கும்.`,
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
  return `<h1 tabindex="-1">${L('மாணவர் மனம்', 'Student Mind')}</h1>
  <div class="panel info">${icon('heartPulse')}<p>${L('இது நோயறிதலோ மருத்துவ ஆலோசனையோ அல்ல. மனம் மிகவும் கஷ்டமாக இருந்தால், Tele-MANAS 14416-ஐ இலவசமாக அழைக்கலாம். உங்களுக்கே தீங்கு செய்யத் தோன்றினால் 112-ஐ அழைக்கவும்.',
    'This is not a diagnosis or medical advice. If you feel very low, Tele-MANAS 14416 is free to call. If you may harm yourself, call 112.')}</p></div>
  <div class="btn-row">
    <a class="btn" href="tel:14416">${icon('phone')} 14416 Tele-MANAS</a>
    <a class="btn sos" href="tel:112">${icon('phone')} 112</a>
  </div>
  <div id="lowMoodSupport"></div>

  <div class="card"><h2>${L('இன்று நீங்கள் எப்படி உணர்கிறீர்கள்?', 'How do you feel today?')}</h2>
  ${state.user ? `
    <div class="mood-row" role="group" aria-label="${esc(L('மனநிலை', 'Mood'))}">
      ${MOOD_LABELS.map(([t, e], i) => `<button type="button" class="mood-btn" data-mood="${i + 1}"
        aria-pressed="false">${moodFace(i)}<span>${esc(L(t, e))}</span></button>`).join('')}
    </div>
    <form id="moodForm">
      <label class="field">${L('குறிப்பு (விருப்பம்)', 'Note (optional)')}
        <textarea name="note" maxlength="500" placeholder="${esc(L('இன்று என்ன நடந்தது, சுருக்கமாக…', 'What happened today, briefly…'))}"></textarea></label>
      <label class="field">${L('நேற்று இரவு தூக்க நேரம் (விருப்பம்)', 'Sleep hours last night (optional)')}
        <input name="sleep_hours" type="number" min="0" max="24" step="0.5" inputmode="decimal"></label>
      <button type="submit" class="btn block">${L('சரிபார்ப்பைச் சேமிக்கவும்', 'Save check-in')}</button>
    </form>
    <div id="moodHistory">${skeletonCards(1)}</div>`
  : `<p class="muted">${L('மனநிலை வரலாற்றைச் சேமிக்க உள்நுழையவும். மூச்சுப் பயிற்சி, தினசரி பணி மற்றும் நம்பிக்கையான நபருக்கான செய்தி எல்லாம் விருந்தினராகவே வேலை செய்யும்.',
      'Login to save mood history. Breathing, daily task and the trusted message all work as guest.')}</p>
     <div class="mood-row" aria-hidden="true">
       ${MOOD_LABELS.map(([t, e], i) => `<span class="mood-btn">${moodFace(i)}<span>${esc(L(t, e))}</span></span>`).join('')}
     </div>
     <div class="btn-row"><a class="btn" href="#/account">${L('உள்நுழைவு / பதிவு', 'Login / Register')}</a></div>`}
  </div>

  <div class="card"><h2>${icon('wind')} ${L('மூச்சுப் பயிற்சி 4-4-4-4', 'Breathing 4-4-4-4')}</h2>
    <p class="muted">${L('மூச்சை உள்ளிழுக்கவும் (4) — நிறுத்தவும் (4) — வெளியிடவும் (4) — நிறுத்தவும் (4). சிரமமாக இருந்தால் நிறுத்தவும்.',
      'Breathe in (4) — hold (4) — out (4) — hold (4). Stop if uncomfortable.')}</p>
    <div class="breath-circle" id="breathCircle"><span>
      <span class="breath-phase" id="breathPhase">${L('தயாரா?', 'Ready?')}</span><br>
      <span class="breath-count" id="breathCount"></span></span></div>
    <p class="center muted" id="breathCycles"></p>
    <button type="button" class="btn block" id="breathToggle">${L('மூச்சுப் பயிற்சியைத் தொடங்கவும்', 'Start breathing')}</button>
  </div>

  <div class="card"><h2>${icon('calendar')} ${L('இன்றைய சிறிய பணி', 'Today\'s small task')}</h2>
    <p><strong>${esc(L(task.ta, task.en))}</strong></p>
    <h3>${L('தேர்வுக் குறிப்பு', 'Exam tip')}</h3><p class="muted">${esc(L(tip.ta, tip.en))}</p></div>

  <div class="card"><h2>${icon('message')} ${L('நம்பிக்கையான நபருக்குச் செய்தி அனுப்பவும்', 'Message a trusted person')}</h2>
    <label class="field">${L('செய்தி (நீங்கள் திருத்தலாம்)', 'Message (you can edit)')}
      <textarea id="trustedMsg" maxlength="600">${esc(trustedMessage())}</textarea></label>
    <div class="btn-row">
      <a class="btn" id="trustedWa" target="_blank" rel="noopener" href="${waLink(trustedMessage())}">${icon('message')} WhatsApp</a>
      <button type="button" class="btn ghost" id="trustedCopy">${icon('copy')} ${L('நகலெடுக்கவும்', 'Copy')}</button>
    </div>
    <p class="small muted">${L('நீங்கள் அனுப்பு எனத் தட்டும்போது மட்டுமே செய்தி செல்லும்.', 'The message goes only when you tap Send.')}</p></div>

  <div class="card"><h2>${icon('bell')} ${L('தினசரி சரிபார்ப்பு நினைவூட்டல்', 'Daily check-in reminder')}</h2>
    ${notifSupported ? `
    <div class="switch-row"><span class="switch-text">
      <strong>${L('நினைவூட்டல் வேண்டுமா?', 'Want a reminder?')}</strong>
      <small>${L('தொலைபேசி அறிவிப்பு வரும். எப்போது வேண்டுமானாலும் அணைக்கலாம். 3 நாட்கள் புறக்கணித்தால், நீங்கள் மீண்டும் இயக்கும் வரை நிற்கும்.',
        'A phone notification will come. Turn it off anytime. If ignored 3 days it stops until you turn it on again.')}</small></span>
      <button type="button" class="switch" id="reminderSwitch" role="switch"
        aria-checked="${reminder.on}" aria-label="${esc(L('தினசரி நினைவூட்டல்', 'Daily reminder'))}"></button></div>
    <label class="field">${L('நினைவூட்டல் நேரம்', 'Reminder time')}
      <input type="time" id="reminderTime" value="${esc(reminder.time)}"></label>
    <p class="small muted" id="reminderStatus">${reminder.on
      ? L(`நினைவூட்டல் இயக்கத்தில் — தினமும் ${reminder.time} மணிக்கு (அறிவிப்பு அனுமதியுடன்).`,
          `Reminder on — daily at ${reminder.time} (with notification permission).`)
      : L('நினைவூட்டல் அணைக்கப்பட்டுள்ளது. நீங்கள் இயக்கும்போது மட்டுமே அனுமதி கேட்கும்.',
          'Reminder is off. Permission is asked only when you turn it on.')}</p>
    <p class="small muted">${L('நேர்மையான வரம்பு: தொலைபேசி/உலாவி செயலியை மூடினால், நினைவூட்டல் தாமதமாகலாம் அல்லது வராமல் போகலாம். இது மருத்துவ நினைவூட்டல் அல்ல.',
      'Honest limit: if the phone/browser closes the app, the reminder may be late or missed. This is not a medical reminder.')}</p>`
    : `<p class="muted">${icon('bellOff')} ${L('இந்த உலாவி அறிவிப்புகளை ஆதரிக்காது. உங்கள் தினசரி சரிபார்ப்பிற்குத் தொலைபேசி அலாரத்தைப் பயன்படுத்தவும்.',
        'This browser does not support notifications. Use a phone alarm for your daily check-in.')}</p>`}
  </div>`;
}
let breathing = { timer: null };
function stopBreathing() {
  if (breathing.timer) clearInterval(breathing.timer);
  breathing.timer = null;
  const btn = $('#breathToggle');
  if (btn) btn.textContent = L('மூச்சுப் பயிற்சியைத் தொடங்கவும்', 'Start breathing');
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
    if (!state.moodScore) { toast(L('முதலில் உங்கள் மனநிலையைத் தேர்ந்தெடுக்கவும்.', 'Select your mood first.')); return; }
    const data = formData(form);
    const btn = $('button[type="submit"]', form);
    setBusy(btn, true, L('சேமிக்கிறது…', 'Saving…'));
    try {
      const { support } = await api('/api/mood', { method: 'POST', body: {
        mood_score: state.moodScore, note: data.note || '',
        sleep_hours: data.sleep_hours === '' ? null : Number(data.sleep_hours) } });
      toast(L('சரிபார்ப்பு சேமிக்கப்பட்டது. நன்றி.', 'Check-in saved. Thank you.'));
      if (state.moodScore <= 2 || support) {
        const box = $('#lowMoodSupport');
        if (box) box.innerHTML = `<div class="panel info">${icon('heartPulse')}<div>
          <p><strong>${esc(support ? L(support.message_ta, support.message_en)
            : L('இன்று கஷ்டமாக இருப்பதாகத் தெரிகிறது. நீங்கள் தனியாக இல்லை.',
                'Today sounds hard. You are not alone.'))}</strong></p>
          <div class="btn-row">
            <a class="btn" href="tel:14416">${icon('phone')} 14416 Tele-MANAS</a>
            <a class="btn sos" href="tel:112">112</a>
            <a class="btn ghost" href="#/sos-builder">${L('நம்பிக்கையான நபருக்குச் செய்தி அனுப்பவும்', 'Message a trusted person')}</a>
          </div></div></div>`;
        if (box) box.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth' });
      }
      loadMood();
    } catch (err) {
      toast(navigator.onLine ? err.message
        : L('ஆஃப்லைன் — சரிபார்ப்பு சேமிக்கப்படவில்லை. உங்கள் குறிப்பு இங்கேயே உள்ளது; ஆன்லைன் வந்ததும் மீண்டும் சேமிக்கவும்.',
            'Offline — check-in not saved. Your note stays here; save again when online.'));
    }
    setBusy(btn, false);
  });
  loadMood();

  const breathBtn = $('#breathToggle');
  if (breathBtn) breathBtn.addEventListener('click', () => {
    if (breathing.timer) { stopBreathing(); return; }
    const phases = [
      [L('மூச்சை உள்ளிழுக்கவும்', 'Breathe in'), true], [L('நிறுத்தவும்', 'Hold'), true],
      [L('மூச்சை வெளியிடவும்', 'Breathe out'), false], [L('நிறுத்தவும்', 'Hold'), false],
    ];
    let phaseIdx = 0; let count = 4; let cycles = 0;
    breathBtn.textContent = L('நிறுத்தவும்', 'Stop');
    const renderPhase = () => {
      const phaseEl = $('#breathPhase'); const countEl = $('#breathCount');
      const circle = $('#breathCircle'); const cyclesEl = $('#breathCycles');
      if (!phaseEl) { stopBreathing(); return; }
      phaseEl.textContent = phases[phaseIdx][0];
      countEl.textContent = String(count);
      if (circle) circle.classList.toggle('grow', phases[phaseIdx][1] && !reducedMotion());
      if (cyclesEl) cyclesEl.textContent = cycles
        ? `${cycles} ${L('சுழற்சிகள் முடிந்தது. நன்றாகச் செய்தீர்கள்.', 'cycles done. Well done.')}` : '';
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
      $('#reminderStatus').textContent = L('நினைவூட்டல் அணைக்கப்பட்டது.', 'Reminder turned off.');
      toast(L('நினைவூட்டல் அணைக்கப்பட்டது.', 'Reminder off.'));
      return;
    }
    // Explain first, then ask permission (DESIGN §6.8).
    let permission = Notification.permission;
    if (permission === 'default') {
      try { permission = await Notification.requestPermission(); } catch { permission = 'denied'; }
    }
    if (permission !== 'granted') {
      reminderSwitch.setAttribute('aria-checked', 'false');
      $('#reminderStatus').textContent = L('அறிவிப்பு அனுமதி வழங்கப்படவில்லை. பரவாயில்லை — நினைவூட்டல் அணைக்கப்பட்டே இருக்கும். பிறகு தொலைபேசி அமைப்புகளில் இயக்கலாம்.',
        'Notification permission not granted. No problem — reminder stays off. You can enable it later in phone settings.');
      return;
    }
    r.on = true; r.ignoredDays = 0;
    r.time = ($('#reminderTime') && $('#reminderTime').value) || '20:00';
    saveReminder(r);
    reminderSwitch.setAttribute('aria-checked', 'true');
    $('#reminderStatus').textContent = L(`நினைவூட்டல் இயக்கத்தில் — தினமும் ${r.time} மணிக்கு: "மனச் சரிபார்ப்பு செய்யலாமா?"`,
      `Reminder on — daily at ${r.time}: "Shall we do a mind check-in?"`);
    toast(L('நினைவூட்டல் இயக்கப்பட்டது.', 'Reminder turned on.'));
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
      box.innerHTML = emptyState('heartPulse', L('இன்னும் சரிபார்ப்புகள் இல்லை', 'No check-ins yet'),
        L('இன்று தொடங்கவும் — 10 வினாடிகள் தான்.', 'Start today — it takes 10 seconds.'));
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
      <p><span class="badge">${icon('flame')} ${streak} ${L('நாள் தொடர்', 'day streak')}</span></p>
      <div class="mood-chart" role="img" aria-label="${esc(L('கடந்த 30 நாட்கள் மனநிலை வரைபடம்', 'Last 30 days mood chart'))}">
        ${days.map(({ entry }) => entry
          ? `<span class="mood-bar${entry.mood_score <= 2 ? ' low' : ''}" data-bar-h="${entry.mood_score * 20}"
               title="${esc(entry.checkin_date)}: ${entry.mood_score}/5"></span>`
          : '<span class="mood-bar empty" data-bar-h="6"></span>').join('')}
      </div>
      <p class="caption">${L('புள்ளி உள்ள நாள் = மிகவும் கஷ்டமான நாள் (மதிப்பெண் 1-2).', 'Dotted day = very low day (score 1-2).')}</p>
      <table class="visually-hidden"><caption>${L('மனநிலை வரலாறு', 'Mood history')}</caption>
        ${entries.slice(0, 10).map((e) => `<tr><td>${esc(e.checkin_date)}</td><td>${e.mood_score}/5</td></tr>`).join('')}
      </table>
      <h3>${L('சமீபத்திய சரிபார்ப்புகள்', 'Recent check-ins')}</h3>
      ${entries.slice(0, 5).map((e) => `<p class="small"><strong>${esc(fmtDate(e.checkin_date))}</strong> —
        ${esc(L(MOOD_LABELS[e.mood_score - 1][0], MOOD_LABELS[e.mood_score - 1][1]))} (${e.mood_score}/5)
        ${e.sleep_hours != null ? `· ${L('தூக்கம்', 'sleep')} ${esc(String(e.sleep_hours))}h` : ''}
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
      notifyLocal(L('மனச் சரிபார்ப்பு செய்யலாமா?', 'Shall we do a mind check-in?'),
        L('10 வினாடிகள் தான். இன்று நீங்கள் எப்படி உணர்கிறீர்கள்?', 'Just 10 seconds. How do you feel today?'),
        '/#/manasu');
    }
    scheduleReminderCheck();
  }, Math.min(target - now, 2147483000));
}

/* ---------------- Account & Contacts ---------------- */
function viewAccount() {
  if (!state.user) {
    return `<h1 tabindex="-1">${L('கணக்கு', 'Account')}</h1>
    <p class="muted">${L('தொடர்புகள், தானம் செய்பவர் பட்டியல், மனநிலை வரலாறு மற்றும் சேமித்த பயணங்களுக்கு மட்டுமே உள்நுழைவு. அவசர உதவிக்கு ஒருபோதும் தேவையில்லை.',
      'Login only for contacts, donor list, mood history and saved trips. Emergency help never needs it.')}</p>
    ${navigator.onLine ? '' : `<div class="panel warn">${icon('wifiOff')}<p>${L('ஆஃப்லைனில் உள்நுழைவு கிடைக்காது. அவசர உதவி விருந்தினராகத் தொடர்ந்து வேலை செய்யும்.',
      'Login is unavailable offline. Emergency help still works as guest.')}</p></div>`}
    <form class="card" id="loginForm"><h2>${L('உள்நுழையவும்', 'Login')}</h2>
      <label class="field">${L('மின்னஞ்சல்', 'Email')}<input name="email" type="email" required autocomplete="email" maxlength="160"></label>
      <label class="field">${L('கடவுச்சொல்', 'Password')}
        <input name="password" type="password" required autocomplete="current-password"></label>
      <button type="button" class="btn ghost small" data-toggle-password="loginForm">${icon('eye')} ${L('கடவுச்சொல்லைக் காட்டவும்', 'Show password')}</button>
      <p class="field-error hidden" id="loginError" role="alert"></p>
      <button type="submit" class="btn block">${L('உள்நுழைவு', 'Login')}</button></form>
    <form class="card" id="registerForm"><h2>${L('புதிய கணக்கு', 'New account')}</h2>
      <label class="field">${L('பெயர்', 'Name')}<input name="name" required minlength="2" maxlength="80" autocomplete="name"></label>
      <label class="field">${L('மின்னஞ்சல்', 'Email')}<input name="email" type="email" required autocomplete="email" maxlength="160"></label>
      <label class="field">${L('கடவுச்சொல்', 'Password')}
        <span class="helper">${L('குறைந்தது 8 எழுத்துகள் + ஒரு எண்', 'Min 8 characters + one number')}</span>
        <input name="password" type="password" required autocomplete="new-password" minlength="8"></label>
      <button type="button" class="btn ghost small" data-toggle-password="registerForm">${icon('eye')} ${L('கடவுச்சொல்லைக் காட்டவும்', 'Show password')}</button>
      <label class="field">${L('இரத்த வகை (விருப்பம்)', 'Blood group (optional)')}
        <select name="blood_group">${groupOptions('', L('தேர்ந்தெடுக்கவும் (விருப்பம்)', 'Select (optional)'))}</select></label>
      <label class="field">${L('பகுதி (விருப்பம்)', 'Area (optional)')}
        <input name="area" maxlength="80" autocomplete="off"></label>
      <p class="field-error hidden" id="registerError" role="alert"></p>
      <button type="submit" class="btn block">${L('கணக்கை உருவாக்கவும்', 'Create account')}</button>
      <p class="small muted">${L('OTP / PIN இல்லை. உங்கள் கடவுச்சொல்லை யாரிடமும் சொல்லாதீர்கள்.', 'No OTP / PIN. Never share your password.')}</p></form>
    <p><a href="#/home">${L('விருந்தினராகத் தொடரவும்', 'Continue as guest')}</a></p>
    ${settingsCardHtml()}`;
  }
  const u = state.user;
  return `<h1 tabindex="-1">${L('கணக்கு', 'Account')}</h1>
  <form class="card" id="profileForm"><h2>${icon('user')} ${esc(u.name)}</h2>
    <p class="muted">${esc(u.email)}${u.role === 'admin' ? ` · <span class="badge verified">${icon('checkShield')} ${L('நிர்வாகி', 'Admin')}</span>` : ''}</p>
    <label class="field">${L('பெயர்', 'Name')}<input name="name" required minlength="2" maxlength="80" value="${esc(u.name)}"></label>
    <label class="field">${L('இரத்த வகை', 'Blood group')}
      <select name="blood_group">${groupOptions(u.blood_group || '', L('தேர்ந்தெடுக்கவும் (விருப்பம்)', 'Select (optional)'))}</select></label>
    <label class="field">${L('பகுதி', 'Area')}<input name="area" maxlength="80" value="${esc(u.area || '')}"></label>
    <button type="submit" class="btn">${L('சேமிக்கவும்', 'Save')}</button></form>

  ${u.role === 'admin' ? `<a class="action-tile" href="#/admin"><span class="tile-icon">${icon('settings')}</span>
    <span><strong>${L('நிர்வாகி', 'Admin')}</strong><small>${L('புகார்கள், தானம் செய்பவர்கள், கோரிக்கைகளை நிர்வகிக்கவும்', 'Manage reports, donors, requests')}</small></span>
    <span class="chev">${icon('chevR')}</span></a>` : ''}

  <h2>${icon('users')} ${L('அவசரத் தொடர்புகள்', 'Emergency contacts')}</h2>
  <p class="muted small">${L('அதிகபட்சம் 20 தொடர்புகள். SOS மற்றும் பயணப் பகிர்விற்குப் பயன்படும்.',
    'Max 20 contacts. Used for SOS and trip sharing.')}</p>
  <div id="contactList">${skeletonCards(1)}</div>
  <form class="card" id="contactForm"><h3>${L('தொடர்பைச் சேர்க்கவும்', 'Add a contact')}</h3>
    <label class="field">${L('பெயர்', 'Name')}<input name="name" required maxlength="80" autocomplete="off"></label>
    <label class="field">${L('உறவு (அம்மா, நண்பர்…)', 'Relation (mother, friend…)')}
      <input name="relation" maxlength="40" autocomplete="off"></label>
    <label class="field">${L('தொலைபேசி எண்', 'Phone number')}
      <span class="helper">${L('10 இலக்க எண்ணை உள்ளிடவும்', 'Enter a 10-digit number')}</span>
      <input name="phone" required maxlength="20" autocomplete="tel" inputmode="tel"></label>
    <button type="submit" class="btn block">${icon('plus')} ${L('சேர்க்கவும்', 'Add')}</button></form>

  <h2>${L('என் செயல்பாடு', 'My activity')}</h2>
  <div class="action-grid">
    <a class="action-tile" href="#/blood"><span class="tile-icon blood">${icon('droplet')}</span>
      <span><strong>${L('இரத்தக் கோரிக்கைகள் + தானம் செய்பவர்', 'Blood requests + donor')}</strong>
      <small>${L('புதுப்பிப்பு / நிறைவேற்றப்பட்டது / தானம் செய்பவர் நிலை', 'Renew / fulfilled / donor status')}</small></span>
      <span class="chev">${icon('chevR')}</span></a>
    <a class="action-tile" href="#/women"><span class="tile-icon women">${icon('shield')}</span>
      <span><strong>${L('சேமித்த பயணங்கள்', 'Saved trips')}</strong>
      <small>${L('பயணப் பகிர்வு + சரிபார்ப்பு', 'Trip share + check-in')}</small></span>
      <span class="chev">${icon('chevR')}</span></a>
    <a class="action-tile" href="#/manasu"><span class="tile-icon manasu">${icon('heartPulse')}</span>
      <span><strong>${L('மனநிலை வரலாறு', 'Mood history')}</strong>
      <small>${L('தொடர் + கடந்த 30 நாட்கள்', 'Streak + last 30 days')}</small></span>
      <span class="chev">${icon('chevR')}</span></a>
  </div>
  ${settingsCardHtml()}
  <div class="card"><h2>${L('கணக்குச் செயல்கள்', 'Account actions')}</h2>
    <div class="btn-row"><button type="button" class="btn ghost" id="logoutBtn">${icon('logout')} ${L('வெளியேறு', 'Logout')}</button></div>
    <p class="small muted">${L('உங்கள் கணக்கு / தரவை நீக்க, கருத்துப் பக்கத்தில் "தரவை நீக்கவும்" எனச் சொல்லவும் — நிர்வாகி உறுதி செய்து நீக்குவார். விவரங்கள் தனியுரிமைப் பக்கத்தில் உள்ளன.',
      'To delete your account / data, use the Feedback page and say "Data delete" — admin will confirm and delete. Details are on the Privacy page.')}
      <a href="#/feedback">${L('கருத்து', 'Feedback')}</a> · <a href="#/privacy">${L('தனியுரிமை', 'Privacy')}</a></p></div>`;
}
function settingsCardHtml() {
  const reminder = reminderState();
  return `<div class="card"><h2>${icon('settings')} ${L('அமைப்புகள்', 'Settings')}</h2>
    <div class="switch-row"><span class="switch-text"><strong>${L('இருண்ட நிலை', 'Dark mode')}</strong>
      <small>${L('இரவில் கண்களுக்கு எளிது', 'Easier on eyes at night')}</small></span>
      <button type="button" class="switch" id="settingTheme" role="switch"
        aria-checked="${currentTheme() === 'dark'}" aria-label="${esc(L('இருண்ட நிலை', 'Dark mode'))}"></button></div>
    <div class="switch-row"><span class="switch-text"><strong>${L('மொழி', 'Language')}</strong>
      <small>English | தமிழ்</small></span>
      <span class="chip-row" role="group" aria-label="${esc(L('மொழி', 'Language'))}">
        <button type="button" class="chip" data-set-lang="en" aria-pressed="${state.lang === 'en'}">English</button>
        <button type="button" class="chip" data-set-lang="ta" aria-pressed="${state.lang === 'ta'}">தமிழ்</button>
      </span></div>
    <div class="switch-row"><span class="switch-text"><strong>${L('இயக்கத்தைக் குறைக்கவும்', 'Reduce motion')}</strong>
      <small>${L('அசைவூட்டத்தைக் குறைக்கும்', 'Reduces animation')}</small></span>
      <button type="button" class="switch" id="settingMotion" role="switch"
        aria-checked="${settings.reduceMotion}" aria-label="${esc(L('இயக்கத்தைக் குறைக்கவும்', 'Reduce motion'))}"></button></div>
    <div class="switch-row"><span class="switch-text"><strong>${L('CPR அதிர்வு', 'CPR vibration')}</strong>
      <small>${L('CPR துடிப்பில் அதிரவும்', 'Vibrate on CPR beat')}</small></span>
      <button type="button" class="switch" id="settingVibrate" role="switch"
        aria-checked="${settings.cprVibrate}" aria-label="${esc(L('CPR அதிர்வு', 'CPR vibration'))}"></button></div>
    <p class="small muted">${icon('bell')} ${L('மன நினைவூட்டல்', 'Mind reminder')}:
      ${reminder.on ? `${L('இயக்கம்', 'On')} (${esc(reminder.time)})` : L('அணைப்பு', 'Off')} —
      <a href="#/manasu">${L('மாணவர் மனம் பக்கத்தில் மாற்றவும்', 'change on Student Mind page')}</a></p>
  </div>`;
}
function bindSettings() {
  const theme = $('#settingTheme');
  if (theme) theme.addEventListener('click', () => {
    const next = currentTheme() === 'dark' ? 'light' : 'dark';
    applyTheme(next, true);
    theme.setAttribute('aria-checked', String(next === 'dark'));
  });
  $$('[data-set-lang]').forEach((btn) => btn.addEventListener('click', () => {
    state.lang = btn.dataset.setLang === 'ta' ? 'ta' : 'en';
    store.set('uyir_lang', state.lang);
    applyChrome();
    render(false);
  }));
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
          <a class="btn small sos" href="tel:${esc(digits(c.phone))}">${icon('phone')} ${L('அழைக்கவும்', 'Call')}</a>
          <a class="btn small" target="_blank" rel="noopener" href="${waLink(sosPresetText('help'), c.phone)}">${icon('message')} WhatsApp SOS</a>
          <button type="button" class="btn small ghost" data-edit-contact="${esc(c.id)}">${icon('edit')} ${L('திருத்தவும்', 'Edit')}</button>
          <button type="button" class="btn small danger-ghost" data-del-contact="${esc(c.id)}"
            data-contact-name="${esc(c.name)}">${icon('trash')} ${L('நீக்கவும்', 'Delete')}</button>
        </div></div>`).join('')
      : emptyState('users', L('இன்னும் தொடர்புகள் இல்லை', 'No contacts yet'),
        L('ஒரு தட்டில் SOS அனுப்ப நம்பிக்கையான நபரைச் சேர்க்கவும்.', 'Add a trusted person for one-tap SOS.'));
    $$('[data-del-contact]', box).forEach((b) => b.addEventListener('click', async () => {
      const ok = await confirmSheet({ title: L('தொடர்பை நீக்கவா?', 'Delete contact?'),
        body: L(`"${b.dataset.contactName}" நீக்கப்படும்.`, `"${b.dataset.contactName}" will be removed.`),
        confirmLabel: L('நீக்கவும்', 'Delete') });
      if (!ok) return;
      try { await api(`/api/contacts/${encodeURIComponent(b.dataset.delContact)}`, { method: 'DELETE' }); loadContacts(); }
      catch (err) { toast(err.message); }
    }));
    $$('[data-edit-contact]', box).forEach((b) => b.addEventListener('click', () => {
      const c = contacts.find((x) => String(x.id) === b.dataset.editContact);
      if (!c) return;
      openSheet(`<h2>${L('தொடர்பைத் திருத்தவும்', 'Edit contact')}</h2>
        <form id="editContactForm">
          <label class="field">${L('பெயர்', 'Name')}<input name="name" required maxlength="80" value="${esc(c.name)}"></label>
          <label class="field">${L('உறவு', 'Relation')}<input name="relation" maxlength="40" value="${esc(c.relation || '')}"></label>
          <label class="field">${L('தொலைபேசி எண்', 'Phone number')}<input name="phone" required maxlength="20" inputmode="tel" value="${esc(c.phone)}"></label>
          <div class="btn-row"><button type="button" class="btn ghost" id="editContactCancel">${L('ரத்து செய்', 'Cancel')}</button>
          <button type="submit" class="btn">${L('சேமிக்கவும்', 'Save')}</button></div>
        </form>`, L('தொடர்பைத் திருத்தவும்', 'Edit contact'));
      $('#editContactCancel').addEventListener('click', closeSheet);
      $('#editContactForm').addEventListener('submit', async (ev) => {
        ev.preventDefault();
        try {
          await api(`/api/contacts/${encodeURIComponent(c.id)}`, { method: 'PATCH', body: formData(ev.target) });
          closeSheet(); toast(L('தொடர்பு புதுப்பிக்கப்பட்டது.', 'Contact updated.')); loadContacts();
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
    btn.innerHTML = `${icon(show ? 'eyeOff' : 'eye')} ${show ? L('கடவுச்சொல்லை மறைக்கவும்', 'Hide password') : L('கடவுச்சொல்லைக் காட்டவும்', 'Show password')}`;
  }));
  const loginForm = $('#loginForm');
  if (loginForm) loginForm.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const btn = $('button[type="submit"]', loginForm);
    setBusy(btn, true, L('உள்நுழைகிறது…', 'Logging in…'));
    try {
      const { user } = await api('/api/auth/login', { method: 'POST', body: formData(loginForm) });
      state.user = user;
      applyChrome();
      toast(L(`வணக்கம், ${user.name.split(' ')[0]}!`, `Welcome, ${user.name.split(' ')[0]}!`));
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
    setBusy(btn, true, L('கணக்கை உருவாக்குகிறது…', 'Creating account…'));
    try {
      const { user } = await api('/api/auth/register', { method: 'POST', body: formData(registerForm) });
      state.user = user;
      applyChrome();
      toast(L(`கணக்கு தயார், ${user.name.split(' ')[0]}!`, `Account ready, ${user.name.split(' ')[0]}!`));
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
      toast(L('சுயவிவரம் சேமிக்கப்பட்டது.', 'Profile saved.'));
    } catch (err) { toast(err.message); }
  });
  const contactForm = $('#contactForm');
  if (contactForm) contactForm.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    try {
      await api('/api/contacts', { method: 'POST', body: formData(contactForm) });
      contactForm.reset();
      toast(L('தொடர்பு சேர்க்கப்பட்டது.', 'Contact added.'));
      loadContacts();
    } catch (err) { toast(err.message); }
  });
  const logout = $('#logoutBtn');
  if (logout) logout.addEventListener('click', async () => {
    const c = checkinState();
    if (c) {
      const ok = await confirmSheet({ title: L('வெளியேறவா?', 'Logout?'),
        body: L('சரிபார்ப்பு நேரக்கருவி இந்தத் தொலைபேசியில் தொடரும்.', 'The check-in timer will continue on this phone.'),
        confirmLabel: L('வெளியேறு', 'Logout'), danger: false });
      if (!ok) return;
    }
    try { await api('/api/auth/logout', { method: 'POST', body: {} }); } catch { /* clear locally anyway */ }
    state.user = null; state.contacts = null;
    applyChrome();
    toast(L('வெளியேறினீர்கள். அவசர உதவி எப்போதும் வேலை செய்யும்.', 'Logged out. Emergency help always works.'));
    render(false);
  });
  loadContacts();
}

/* ---------------- Admin ---------------- */
function viewAdmin() {
  if (!state.user || state.user.role !== 'admin') {
    return `<h1 tabindex="-1">${L('நிர்வாகி', 'Admin')}</h1>
      ${emptyState('lock', L('இந்தப் பக்கம் நிர்வாகிக்கு மட்டும்', 'This page is for admin only'),
        L('இந்தப் பக்கத்தைத் திறக்க நிர்வாகிக் கணக்கில் உள்நுழையவும்.', 'Login with the admin account to open this page.'),
        `<a class="btn" href="#/home">${L('முகப்பு', 'Home')}</a>`)}`;
  }
  if (!navigator.onLine) {
    return `<h1 tabindex="-1">${L('நிர்வாகி', 'Admin')}</h1>
      ${errorState(L('நிர்வாகிக்கு இணையம் தேவை.', 'Admin needs internet.'), '')}
      <p class="center"><a class="btn ghost" href="#/home">${L('முகப்பு', 'Home')}</a></p>`;
  }
  return `<h1 tabindex="-1">${L('நிர்வாகி', 'Admin')} — Uyir Nanban</h1>
  <div id="adminStats">${skeletonCards(1)}</div>
  <div class="chip-row" role="group" aria-label="${esc(L('நிர்வாகிப் பிரிவுகள்', 'Admin sections'))}">
    ${[['reports', L('புகார்கள் வரிசை', 'Reports queue')], ['donors', L('தானம் செய்பவர்கள்', 'Donors')],
       ['requests', L('இரத்தக் கோரிக்கைகள்', 'Blood requests')], ['feedback', 'Feedback']]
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
      ['users', stats.users, L('பயனர்கள்', 'Users')],
      ['droplet', stats.donors_active, L('செயலில் உள்ள தானம் செய்பவர்கள்', 'Active donors')],
      ['droplet', stats.blood_requests_open, L('திறந்த கோரிக்கைகள்', 'Open requests')],
      ['flag', stats.reports_pending ?? stats.reports_open ?? '—', L('நிலுவையில் உள்ள புகார்கள்', 'Reports pending')],
      ['message', stats.feedback_total ?? stats.feedback ?? '—', 'Feedback'],
      ['navigation', stats.trips, L('பயணங்கள்', 'Trips')],
      ['users', stats.contacts, L('தொடர்புகள்', 'Contacts')],
      ['heartPulse', stats.mood_checkins, L('மனநிலைச் சரிபார்ப்புகள்', 'Mood check-ins')],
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
        box.innerHTML = emptyState('checkShield', L('புகார்கள் இல்லை. எல்லாம் நன்றாக உள்ளது.', 'No reports. All good.'),
          L('போலிப் புகார்கள் இங்கே தோன்றும்.', 'Fake reports will appear here.'));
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
            ${(r.reporterCount || r.reporter_count) ? `· ${esc(String(r.reporterCount || r.reporter_count))} ${L('புகார்கள்', 'reports')}` : ''}
            ${r.status ? `· ${esc(statusLabel(r.status))}` : ''}</span>
          <div class="actions">
            <button type="button" class="btn small sos" data-report-action="remove_target" data-report-id="${esc(r.id)}">
              ${icon('trash')} ${L('இலக்கை நீக்கவும்', 'Remove target')}</button>
            <button type="button" class="btn small" data-report-action="resolve" data-report-id="${esc(r.id)}">
              ${icon('check')} ${L('தீர்க்கவும்', 'Resolve')}</button>
            <button type="button" class="btn small ghost" data-report-action="dismiss" data-report-id="${esc(r.id)}">
              ${L('நிராகரிக்கவும் — பிரச்சினை இல்லை', 'Dismiss — no problem')}</button>
          </div></div>`).join('');
      $$('[data-report-action]', box).forEach((b) => b.addEventListener('click', async () => {
        const action = b.dataset.reportAction;
        if (action === 'remove_target') {
          const ok = await confirmSheet({ title: L('புகாரளிக்கப்பட்ட இலக்கை நீக்கவா?', 'Remove the reported target?'),
            body: L('புகாரளிக்கப்பட்ட கோரிக்கை/தானம் செய்பவர் நீக்கப்படுவார்/செயலிழக்கச் செய்யப்படுவார்.', 'The reported request/donor will be removed/deactivated.'),
            confirmLabel: L('நீக்கவும்', 'Remove') });
          if (!ok) return;
        }
        try {
          await api(`/api/admin/reports/${encodeURIComponent(b.dataset.reportId)}`,
            { method: 'PATCH', body: { action } });
          toast(L('புகார் புதுப்பிக்கப்பட்டது.', 'Report updated.'));
          loadAdminTab(); loadAdminStats();
        } catch (err) { toast(err.message); }
      }));
    } else if (state.adminTab === 'donors') {
      const { donors } = await api('/api/admin/donors');
      if (!donors.length) {
        box.innerHTML = emptyState('droplet', L('தானம் செய்பவர்கள் இல்லை', 'No donors'), L('பதிவு செய்த தானம் செய்பவர்கள் இங்கே தோன்றுவார்கள்.', 'Registered donors appear here.'));
        return;
      }
      box.innerHTML = donors.map((d) => {
        const id = d.user_id || d.id;
        return `<div class="card list-card">
          <div class="row-top"><span class="badge group">${icon('droplet')} ${esc(d.blood_group)}</span>
            <strong>${esc(d.name)}</strong> ${donorBadgeHtml(d)}
            ${d.is_active ? '' : `<span class="badge closed">${L('செயலில் இல்லை', 'Inactive')}</span>`}</div>
          <span class="muted">${esc(d.area)}${d.city ? `, ${esc(d.city)}` : ''} · ${esc(d.email || '')}</span>
          ${d.phone ? `<span class="small">${icon('lock')} ${L('தொலைபேசி (நிர்வாகிக்கு மட்டும்)', 'Phone (admin only)')}: ${esc(d.phone)}</span>` : ''}
          ${eligibilityHtml(d.last_donation_date)}
          <div class="actions">
            ${d.verified
              ? `<button type="button" class="btn small ghost" data-verify-donor="${esc(id)}" data-verified="0">
                   ${L('சரிபார்ப்பை நீக்கவும்', 'Remove verification')}</button>`
              : `<button type="button" class="btn small" data-verify-donor="${esc(id)}" data-verified="1">
                   ${icon('checkShield')} ${L('சரிபார்க்கவும்', 'Verify')}</button>`}
            ${d.is_active ? `<button type="button" class="btn small danger-ghost" data-deactivate-donor="${esc(id)}">
              ${L('செயலிழக்கச் செய்யவும்', 'Deactivate')}</button>` : ''}
          </div></div>`;
      }).join('');
      $$('[data-verify-donor]', box).forEach((b) => b.addEventListener('click', async () => {
        const verified = b.dataset.verified === '1';
        const ok = await confirmSheet({
          title: verified ? L('இந்தத் தானம் செய்பவரைச் சரிபார்க்கவா?', 'Verify this donor?') : L('சரிபார்ப்பை நீக்கவா?', 'Remove verification?'),
          body: verified
            ? L('அடையாளம்/வகையைச் சரிபார்த்திருந்தால் மட்டுமே சரிபார்க்கவும். அடையாளம் "நிர்வாகி சரிபார்த்தார்" என மாறும்.',
                'Verify only if you checked identity/group. Badge becomes "Admin verified".')
            : L('அடையாளம் "தானே அறிவித்தது" எனத் திரும்பும்.', 'Badge returns to "Self-declared".'),
          confirmLabel: verified ? L('சரிபார்க்கவும்', 'Verify') : L('நீக்கவும்', 'Remove'),
          danger: !verified });
        if (!ok) return;
        try {
          await api(`/api/admin/donors/${encodeURIComponent(b.dataset.verifyDonor)}/verify`,
            { method: 'PATCH', body: { verified } });
          toast(verified ? L('தானம் செய்பவர் சரிபார்க்கப்பட்டார்.', 'Donor verified.') : L('சரிபார்ப்பு நீக்கப்பட்டது.', 'Verification removed.'));
          loadAdminTab();
        } catch (err) { toast(err.message); }
      }));
      $$('[data-deactivate-donor]', box).forEach((b) => b.addEventListener('click', async () => {
        const ok = await confirmSheet({ title: L('தானம் செய்பவரைச் செயலிழக்கச் செய்யவா?', 'Deactivate donor?'),
          body: L('தானம் செய்பவர் தேடல் முடிவுகளில் வரமாட்டார்.', 'Donor will leave search results.'),
          confirmLabel: L('செயலிழக்கச் செய்யவும்', 'Deactivate') });
        if (!ok) return;
        try {
          await api(`/api/admin/donors/${encodeURIComponent(b.dataset.deactivateDonor)}/deactivate`,
            { method: 'PATCH', body: {} });
          toast(L('தானம் செய்பவர் செயலிழக்கச் செய்யப்பட்டார்.', 'Donor deactivated.'));
          loadAdminTab(); loadAdminStats();
        } catch (err) { toast(err.message); }
      }));
    } else if (state.adminTab === 'requests') {
      const { requests } = await api('/api/blood-requests?status=all');
      if (!requests.length) {
        box.innerHTML = emptyState('droplet', L('கோரிக்கைகள் இல்லை', 'No requests'), L('இரத்தக் கோரிக்கைகள் இங்கே தோன்றும்.', 'Blood requests appear here.'));
        return;
      }
      box.innerHTML = requests.map((r) => `
        <div class="card list-card">
          <div class="row-top"><span class="badge group">${icon('droplet')} ${esc(r.blood_group)}</span>
            ${urgencyBadge(r.urgency)}
            <span class="badge ${r.status === 'open' ? 'open' : 'closed'}">${esc(statusLabel(r.status))}</span>
            ${expiryHtml(r)}</div>
          <span><strong>${esc(r.hospital)}</strong> · ${esc(r.area)} · ${esc(String(r.units))} ${L('அலகுகள்', 'units')}</span>
          <span class="muted small">${esc(r.requester_name || '')} · ${esc(r.contact_phone)} · ${esc(fmtDateTime(r.created_at || r.createdAt))}</span>
          ${r.note ? `<span class="muted">${esc(r.note)}</span>` : ''}
          <div class="actions">
            <a class="btn small ghost" href="tel:${esc(digits(r.contact_phone))}">${icon('phone')} ${L('அழைக்கவும்', 'Call')}</a>
            <button type="button" class="btn small danger-ghost" data-del-request="${esc(r.id)}">${icon('trash')} ${L('நீக்கவும்', 'Remove')}</button>
          </div></div>`).join('');
      bindRequestActions(box, loadAdminTab);
    } else if (state.adminTab === 'feedback') {
      const data = await api('/api/admin/feedback');
      const items = data.feedback || [];
      if (!items.length) {
        box.innerHTML = emptyState('message', L('கருத்து இல்லை', 'No feedback'), L('கருத்து இங்கே தோன்றும்.', 'Feedback will appear here.'));
        return;
      }
      box.innerHTML = items.map((f) => `
        <div class="card list-card">
          <div class="row-top"><span class="badge">${esc(categoryLabel(f.category || 'feedback'))}</span>
            <strong>${esc(f.name || L('விருந்தினர்', 'Guest'))}</strong>
            <span class="caption">${esc(fmtDateTime(f.createdAt || f.created_at))}</span></div>
          <span>${esc(f.message || '')}</span>
          ${f.contact ? `<span class="muted small">${L('தொடர்பு', 'Contact')}: ${esc(f.contact)}</span>` : ''}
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
function trustShell(title, summary_ta, summary_en, bodyHtml) {
  return `<div class="reading"><p><a href="#/home">${icon('arrowLeft')} ${L('முகப்பு', 'Home')}</a></p>
  <h1 tabindex="-1">${esc(title)}</h1>
  <p class="caption">${L('கடைசியாகப் புதுப்பிக்கப்பட்டது', 'Last updated')}: ${TRUST_UPDATED}</p>
  <div class="panel info">${icon('info')}<p><strong>${L('சுருக்கமாக:', 'In short:')}</strong>
    ${esc(L(summary_ta, summary_en))}</p></div>
  ${bodyHtml}
  <div class="btn-row">
    <a class="btn ghost small" href="#/privacy">${L('தனியுரிமை', 'Privacy')}</a>
    <a class="btn ghost small" href="#/terms">${L('விதிமுறைகள்', 'Terms')}</a>
    <a class="btn ghost small" href="#/about">${L('CodeQor பற்றி', 'About CodeQor')}</a>
    <a class="btn ghost small" href="#/feedback">${L('கருத்து', 'Feedback')}</a>
  </div></div>`;
}
const h2p = (ta, en, bta, ben) => `<h2>${esc(L(ta, en))}</h2><p>${esc(L(bta, ben))}</p>`;
function viewPrivacy() {
  return trustShell(L('தனியுரிமை', 'Privacy'),
    'அவசர உதவிக்கு உள்நுழைவு இல்லை. நீங்கள் தட்டும்போது மட்டுமே இருப்பிடம், நேரடி கண்காணிப்பு இல்லை. நாங்கள் ஒருபோதும் தரவை விற்க மாட்டோம், விளம்பரங்கள் இல்லை.',
    'No login for emergency help. Location only when you tap, no live tracking. We never sell data, no ads.',
    h2p('நாங்கள் என்ன தரவைச் சேகரிக்கிறோம்?', 'What data do we collect?',
      'நீங்கள் கணக்கை உருவாக்கினால்: பெயர், மின்னஞ்சல், கடவுச்சொல் (பாதுகாப்பாக மறைக்கப்பட்டது), இரத்த வகை, பகுதி. நீங்கள் சேர்ப்பது: அவசரத் தொடர்புகள், தானம் செய்பவர் விவரங்கள், இரத்தக் கோரிக்கைகள், மனநிலைச் சரிபார்ப்புகள், சேமித்த பயணங்கள். நீங்கள் அனுப்பும் கருத்து/புகார் உரை. அவ்வளவு தான்.',
      'If you create an account: name, email, password (securely hashed), blood group, area. What you add: emergency contacts, donor details, blood requests, mood check-ins, saved trips. Feedback/report text you send. That is all.')
    + h2p('இருப்பிடம்', 'இருப்பிடம்',
      'நீங்கள் பொத்தானைத் தட்டும்போது மட்டுமே, அந்த நேரத்திற்கு மட்டுமே இருப்பிடம் எடுக்கப்படும். நேரடி கண்காணிப்பு இல்லை. இருப்பிடம் சேவையகத்தில் சேமிக்கப்படாது — WhatsApp/SMS வழியாக நீங்கள் அனுப்பும் செய்தியில் மட்டுமே செல்லும். அருகிலுள்ள உதவியில் வரைபட இணைப்பை உருவாக்க மட்டுமே பயன்படும்.',
      'Location is taken only when you tap the button, for that moment only. No live tracking. Location is not saved on the server — it only goes in a message you send via WhatsApp/SMS. In Nearby Help it is only used to build a maps link.')
    + h2p('உங்கள் தொலைபேசி எண் எப்போது தெரியும்?', 'When is your phone number visible?',
      'தானம் செய்பவர் தொலைபேசி: தனி ஒப்புதலைத் தேர்வு செய்தால் மட்டுமே தேடலில் காட்டப்படும். இரத்தக் கோரிக்கைத் தொடர்புத் தொலைபேசி: தானம் செய்பவர்கள் அழைக்கப் பலகையில் காட்டப்படும். தொடர்புகள் உங்கள் கணக்கில் மட்டுமே இருக்கும். சரிபார்ப்பு/புகார் சோதனைகளுக்கு நிர்வாகி தானம் செய்பவர் தொலைபேசியைப் பார்க்கலாம்.',
      'Donor phone: shown in search only if you tick the separate consent. Blood request contact phone: shown on the board so donors can call. Contacts stay in your account. Admin can see donor phone for verification/report checks.')
    + h2p('உங்கள் தொலைபேசியில் சேமிக்கப்படுவது (localStorage)', 'Saved on your phone (localStorage)',
      'மொழி (uyir_lang), தோற்றம் (uyir_theme), அமைப்புகள் (uyir_settings), பயண வரைவு (uyir_trip), SOS வரைவு (uyir_sos_draft), சரிபார்ப்பு நேரக்கருவி (uyir_checkin), நினைவூட்டல் (uyir_reminder), நிறுவல் நிராகரிப்பு (uyir_install_dismissed). எல்லாம் உங்கள் தொலைபேசியில் மட்டுமே இருக்கும்.',
      'Language (uyir_lang), theme (uyir_theme), settings (uyir_settings), trip draft (uyir_trip), SOS draft (uyir_sos_draft), check-in timer (uyir_checkin), reminder (uyir_reminder), install dismiss (uyir_install_dismissed). All stay on your phone only.')
    + h2p('தரவு விற்பனை / விளம்பரங்கள்', 'Data selling / ads',
      'நாங்கள் ஒருபோதும் தரவை விற்க மாட்டோம். விளம்பரங்கள் இல்லை. Aadhaar / PAN / OTP / வங்கி விவரங்களை ஒருபோதும் கேட்க மாட்டோம் — யாராவது கேட்டால் அது மோசடி; 1930-ஐ அழைக்கவும்.',
      'We never sell data. No ads. We never ask for Aadhaar / PAN / OTP / bank details — if anyone asks, it is fraud; call 1930.')
    + h2p('உங்கள் தரவை நீக்குவது', 'Deleting your data',
      'தானம் செய்பவர் பட்டியலிலிருந்து நீங்களே நீக்கலாம் (இரத்தப் பக்கம்), தொடர்புகள் / பயணங்கள் / கோரிக்கைகளையும் நீங்களே நீக்கலாம். முழுக் கணக்கு + தரவு நீக்கத்திற்கு, கருத்துப் பக்கம் வழியாக உங்கள் கணக்கு மின்னஞ்சலுடன் "தரவை நீக்கவும்" என அனுப்பவும் — நிர்வாகி உறுதி செய்து நீக்குவார்.',
      'You can remove yourself from the donor list (Blood page), and delete contacts / trips / requests yourself. For full account + data deletion, send "Data delete" with your account email via the Feedback page — admin will confirm and delete.')
    + h2p('தொடர்பு', 'தொடர்பு',
      'தனியுரிமைக் கேள்விகளுக்குக் கருத்துப் பக்கத்தைப் பயன்படுத்தவும். அவசரத்தில் கருத்திற்காகக் காத்திருக்காதீர்கள் — 112-ஐ அழைக்கவும்.',
      'For privacy questions use the Feedback page. In an emergency do not wait for feedback — call 112.'));
}
function viewTerms() {
  return trustShell(L('விதிமுறைகள்', 'Terms'),
    'இது ஒரு உதவிக் கருவி. ஆபத்தில், முதலில் 112. அரசு செயலி அல்ல, மருத்துவ/சட்ட ஆலோசனை அல்ல.',
    'This is a help tool. In danger, 112 first. Not a government app, not medical/legal advice.',
    h2p('112 தான் முதல் எண்', '112 is the first number',
      'Uyir Nanban அழைப்பு இணைப்புகள், தயார் செய்திகள் மற்றும் வழிமுறைகளை மட்டுமே தரும். ஆம்புலன்ஸ்/காவலை முன்பதிவு செய்யவோ, தானாகச் செய்திகள் அனுப்பவோ, நேரடியாகக் கண்காணிக்கவோ முடியாது. ஆபத்தில் 112-ஐ அழைக்கவும்.',
      'Uyir Nanban only gives call links, ready messages and steps. It cannot book an ambulance/police, send messages automatically, or live-track. In danger call 112.')
    + h2p('அரசு / மருத்துவம் / சட்டம் அல்ல', 'Not government / medical / legal',
      'இது CodeQor உதவிக் கருவி, அரசு செயலி அல்ல. விபத்து வழிமுறைகள், CPR மற்றும் மனக் குறிப்புகள் பொதுவான தகவல் — மருத்துவ ஆலோசனை அல்ல. நல்ல சமாரியன் உரிமைகள் பொதுவான தகவல் — சட்ட ஆலோசனை அல்ல.',
      'This is a CodeQor help tool, not a government app. Accident steps, CPR and mind tips are general information — not medical advice. Good Samaritan rights are general information — not legal advice.')
    + h2p('இரத்த விதிகள்', 'இரத்த விதிகள்',
      'இரத்தத்திற்கு ஒருபோதும் பணம் கேட்கவோ கொடுக்கவோ செய்யாதீர்கள். உரிமம் பெற்ற இரத்த வங்கி / மருத்துவமனையில் மட்டுமே தானம் செய்யவும். கோரிக்கை/தானம் செய்பவர் விவரங்களைச் சரிபார்க்கவும். போலிக் கோரிக்கைகள், பணம் கேட்பது, தவறான விவரங்கள் — புகாரில் நிர்வாகி அவற்றை நீக்குவார், கணக்கும் தடுக்கப்படலாம்.',
      'Never ask or pay money for blood. Donate only at a licensed blood bank / hospital. Verify request/donor details. Fake requests, asking money, wrong details — admin removes them on report and the account may be blocked.')
    + h2p('போலி அழைப்பு + SOS', 'போலி அழைப்பு + SOS',
      'போலி அழைப்பு தொந்தரவிலிருந்து தப்பிக்கும் பாதுகாப்புக் கருவி. யாரையும் ஏமாற்றவோ துன்புறுத்தவோ பயன்படுத்தாதீர்கள். நீங்கள் அனுப்பு எனத் தட்டும்போது மட்டுமே SOS செய்திகள் செல்லும்; சரிபார்ப்பு நேரக்கருவி யாருக்கும் தானாக எச்சரிக்கை அனுப்பாது.',
      'Fake call is a safety tool to escape trouble. Do not use it to cheat or harass anyone. SOS messages go only when you tap Send; the check-in timer never alerts anyone automatically.')
    + h2p('கிடைக்கும் தன்மை', 'கிடைக்கும் தன்மை',
      'செயலி "உள்ளபடியே" வழங்கப்படுகிறது — இணையம், தொலைபேசி அல்லது வரைபடப் பிரச்சினைகள் சில வசதிகளைப் பாதிக்கலாம். அவசர எண்கள் ஆஃப்லைனிலும் கிடைக்கும். உதவி எண்கள் இந்தியாவின் பொது எண்கள்; மாறினால் புதுப்பிப்போம்.',
      'The app is provided "as-is" — internet, phone or maps problems may affect some features. Emergency numbers stay available offline. Helplines are public India numbers; we update them if they change.'));
}
function viewAbout() {
  return trustShell(L('பற்றி — Uyir Nanban by CodeQor', 'About — Uyir Nanban by CodeQor'),
    'மாணவர்களுக்கும் எல்லோருக்கும் ஒரே செயலியில் அவசரம், பெண்கள் பாதுகாப்பு, இரத்தம் மற்றும் மன உதவி. உள்நுழைவு இல்லாமல் அவசர உதவி.',
    'Emergency, women safety, blood and mind help in one app for students and everyone. Emergency help without login.',
    `<h2>${L('ஏன் இந்தச் செயலி?', 'Why this app?')}</h2>
     <p>${L('அவசர நேரத்தில் எந்த எண், என்ன சொல்ல வேண்டும், யாருக்குச் செய்தி அனுப்ப வேண்டும் எனத் தெரியாவிட்டால் பதற்றம் வரும். Uyir Nanban அந்த நேரத்திற்குத் தெளிவான அடுத்த படியைத் தரும்: முதலில் 112, பிறகு நம்பிக்கையான நபர், பிறகு பாதுகாப்பான படி. மாணவர்களுக்கும் எல்லோருக்கும் CodeQor (Sreejith) உருவாக்கியது.',
       'In an emergency, not knowing which number, what to say, or whom to message creates panic. Uyir Nanban gives a clear next step for that moment: 112 first, then a trusted person, then the safe step. Created by CodeQor (Sreejith) for students and everyone.')}</p>
     <h2>${L('என்ன செய்யும் / என்ன செய்யாது', 'What it does / does not do')}</h2>
     <table class="cap-table"><thead><tr><th>${L('செய்யும்', 'Does')}</th><th>${L('செய்யாது', 'Does not')}</th></tr></thead>
     <tbody>
       <tr><td>${L('112 / 108 / 181 / 1098 / 1930 / 14416 அழைப்பு இணைப்புகள்', 'Call links for 112 / 108 / 181 / 1098 / 1930 / 14416')}</td>
           <td>${L('SMS / WhatsApp தானாக அனுப்புவது', 'Send SMS / WhatsApp automatically')}</td></tr>
       <tr><td>${L('SOS / பயணச் செய்திகளைத் தயாரிப்பது', 'Prepare SOS / trip messages')}</td>
           <td>${L('நேரடி இருப்பிடக் கண்காணிப்பு', 'Live location tracking')}</td></tr>
       <tr><td>${L('விபத்து வழிமுறைகள் + CPR நேரக்கருவி (ஆஃப்லைன்)', 'Accident steps + CPR timer (offline)')}</td>
           <td>${L('ஆம்புலன்ஸ் / காவல் முன்பதிவு', 'Book ambulance / police')}</td></tr>
       <tr><td>${L('தானம் செய்பவர் தேடல் + இரத்தக் கோரிக்கைப் பலகை', 'Donor search + blood request board')}</td>
           <td>${L('இரத்த உறுதி / பணப் பரிவர்த்தனை', 'Guarantee blood / handle money')}</td></tr>
       <tr><td>${L('மனநிலைச் சரிபார்ப்பு + மூச்சுப் பயிற்சி + நினைவூட்டல்', 'Mood check-in + breathing + reminder')}</td>
           <td>${L('நோயறிதல் / மருத்துவ ஆலோசனை', 'Diagnosis / medical advice')}</td></tr>
     </tbody></table>
     <p class="small muted">${L('பதிப்பு: Night & Dawn மேம்படுத்தல் (டிசம்பர் 2026). கருத்துப் பக்கத்தில் கருத்தைப் பகிரவும்.',
       'Version: Night & Dawn upgrade (Dec 2026). Share feedback on the Feedback page.')}</p>`);
}
function viewFeedback() {
  const cats = [['problem', L('பிரச்சினை', 'Problem')], ['idea', L('யோசனை', 'Idea')],
    ['blood_report', L('இரத்தப் புகார்', 'Blood report')], ['other', L('வேறு', 'Other')]];
  return `<div class="reading"><p><a href="#/home">${icon('arrowLeft')} ${L('முகப்பு', 'Home')}</a></p>
  <h1 tabindex="-1">${L('கருத்து', 'Feedback')}</h1>
  <div class="panel warn">${icon('alert')}<p>${L('அவசரத்தில் கருத்திற்காகக் காத்திருக்காதீர்கள் — 112-ஐ அழைக்கவும்.',
    'In an emergency do not wait for feedback — call 112.')}</p></div>
  <div id="feedbackBox">
  <form class="card" id="feedbackForm">
    <span class="field"><strong>${L('வகை', 'Category')}</strong>
      <span class="chip-row" role="group" aria-label="${esc(L('வகை', 'Category'))}">
        ${cats.map(([id, label]) => `<button type="button" class="chip" data-feedback-cat="${id}"
          aria-pressed="${state.feedbackCategory === id}">${esc(label)}</button>`).join('')}
      </span></span>
    <label class="field">${L('உங்கள் பெயர் (விருப்பம்)', 'Your name (optional)')}
      <input name="name" maxlength="80" autocomplete="name" value="${esc(state.user ? state.user.name : '')}"></label>
    <label class="field">${L('தொடர்பு — மின்னஞ்சல் / தொலைபேசி (விருப்பம்)', 'Contact — email / phone (optional)')}
      <span class="helper">${L('பதில் வேண்டும் என்றால் மட்டும்', 'Only if you want a reply')}</span>
      <input name="contact" maxlength="120" autocomplete="email" value="${esc(state.user ? state.user.email : '')}"></label>
    <label class="field">${L('செய்தி', 'Message')}
      <textarea name="message" required maxlength="1000"
        placeholder="${esc(L('பிரச்சினை / யோசனையைச் சொல்லவும். Aadhaar / OTP / கடவுச்சொல்லை எழுதாதீர்கள்.',
          'Tell us the problem / idea. Do not type Aadhaar / OTP / password.'))}"></textarea></label>
    <button type="submit" class="btn block">${icon('thumbsUp')} ${L('கருத்தை அனுப்பவும்', 'Send feedback')}</button>
    ${navigator.onLine ? '' : `<p class="small muted">${L('கருத்தை ஆஃப்லைனில் அனுப்ப முடியாது. உங்கள் உரை இங்கேயே உள்ளது; ஆன்லைன் வந்ததும் அனுப்பவும்.',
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
    setBusy(btn, true, L('அனுப்புகிறது…', 'Sending…'));
    try {
      await api('/api/feedback', { method: 'POST', body: {
        category: state.feedbackCategory, name: data.name || '',
        contact: data.contact || '', message: data.message } });
      $('#feedbackBox').innerHTML = `<div class="panel good">${icon('check')}<div>
        <p><strong>${L('கருத்து அனுப்பப்பட்டது. நன்றி!', 'Feedback sent. Thank you!')}</strong></p>
        <p>${L('நிர்வாகி பார்த்து, தேவைப்பட்டால் உங்கள் தொடர்பிற்குப் பதில் அனுப்புவார். அவசரம்: 112.',
          'Admin will review and reply to your contact if needed. Emergency: 112.')}</p>
        <a class="btn ghost" href="#/home">${L('முகப்பு', 'Home')}</a></div></div>`;
    } catch (err) {
      setBusy(btn, false);
      toast(navigator.onLine ? err.message
        : L('ஆஃப்லைன் — கருத்து அனுப்பப்படவில்லை. உங்கள் உரை இங்கேயே உள்ளது.', 'Offline — feedback not sent. Your text stays here.'));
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
    return `<h1 tabindex="-1">${L('செயலியை நிறுவவும்', 'Install app')}</h1>
      ${emptyState('checkShield', L('ஏற்கனவே நிறுவப்பட்டது', 'Already installed'),
        L('முகப்புத் திரையிலிருந்து Uyir Nanban-ஐத் திறக்கலாம். அவசர எண்கள் ஆஃப்லைனிலும் வேலை செய்யும்.',
          'Open Uyir Nanban from your home screen. Emergency numbers work offline too.'),
        `<a class="btn sos" href="tel:112">${icon('phone')} 112</a>`)}`;
  }
  const isIos = /iphone|ipad|ipod/i.test(navigator.userAgent);
  return `<h1 tabindex="-1">${L('செயலியை நிறுவவும்', 'Install app')}</h1>
  <p class="muted">${L('நிறுவினால் முகப்புத் திரையிலிருந்து விரைவாகத் திறக்கும், ஆஃப்லைனிலும் அவசர எண்கள் வேலை செய்யும்.',
    'Installed, it opens fast from your home screen and emergency numbers work offline.')}</p>
  <div class="card"><h2>${icon('download')} ${L('நிறுவவும்', 'Install')}</h2>
    <div id="installAction">${state.installPrompt
      ? `<button type="button" class="btn block" id="installNowBtn">${L('நிறுவவும்', 'Install now')}</button>`
      : `<p class="muted">${L('இந்த உலாவியில் நேரடி நிறுவும் பொத்தான் இல்லை. கீழுள்ள வழிமுறைகளைப் பின்பற்றவும்.',
          'No direct install button in this browser. Follow the steps below.')}</p>`}</div>
    <button type="button" class="btn ghost block" id="installLaterBtn">${L('பிறகு பார்க்கலாம்', 'Later')}</button>
  </div>
  <div class="card"><h2>${isIos ? 'iPhone / iPad (Safari)' : 'Android (Chrome)'}</h2>
    <ol>${isIos
      ? `<li>${L('இந்தப் பக்கத்தை Safari-இல் திறக்கவும்', 'Open this page in Safari')}</li>
         <li>${L('பகிர் பொத்தானைத் தட்டவும்', 'Tap the Share button')}</li>
         <li>${L('"Add to Home Screen" என்பதைத் தேர்ந்தெடுக்கவும்', 'Select "Add to Home Screen"')}</li>
         <li>${L('"Add" என்பதைத் தட்டவும்', 'Tap "Add"')}</li>`
      : `<li>${L('Chrome மெனுவை (3 புள்ளிகள்) தட்டவும்', 'Tap the Chrome menu (3 dots)')}</li>
         <li>${L('"Install app" அல்லது "Add to Home screen" என்பதைத் தேர்ந்தெடுக்கவும்', 'Select "Install app" or "Add to Home screen"')}</li>
         <li>${L('"Install" என்பதைத் தட்டவும்', 'Tap "Install"')}</li>`}</ol>
    ${isIos ? `<p class="small muted">${L('iOS அறிவிப்புகளைக் கட்டுப்படுத்துகிறது — நினைவூட்டல்கள் சில நேரம் வராமல் போகலாம்.',
      'iOS limits notifications — reminders may sometimes not arrive.')}</p>` : ''}
  </div>
  <div class="card"><h2>${isIos ? 'Android (Chrome)' : 'iPhone / iPad (Safari)'}</h2>
    <ol>${isIos
      ? `<li>${L('Chrome மெனு (3 புள்ளிகள்) → "Install app" → Install', 'Chrome menu (3 dots) → "Install app" → Install')}</li>`
      : `<li>${L('Safari பகிர் → "Add to Home Screen" → Add', 'Safari Share → "Add to Home Screen" → Add')}</li>`}</ol></div>`;
}
function bindInstall() {
  const now = $('#installNowBtn');
  if (now) now.addEventListener('click', async () => {
    if (!state.installPrompt) return;
    state.installPrompt.prompt();
    try {
      const choice = await state.installPrompt.userChoice;
      toast(choice && choice.outcome === 'accepted'
        ? L('நிறுவுகிறது. நன்றி!', 'Installing. Thank you!')
        : L('பரவாயில்லை, பிறகு நிறுவலாம்.', 'No problem, install later.'));
    } catch { /* prompt dismissed */ }
    state.installPrompt = null;
    render(false);
  });
  const later = $('#installLaterBtn');
  if (later) later.addEventListener('click', () => {
    store.set('uyir_install_dismissed', Date.now());
    toast(L('சரி, பிறகு பார்க்கலாம்.', 'Okay, later.'));
    location.hash = '#/home';
  });
}

/* ---------------- router ---------------- */
const ROUTES = {
  home: { view: viewHome, bind: bindHome, title: ['முகப்பு', 'Home'] },
  situation: { view: () => viewSituation(state.routeParam), bind: () => bindSituation(state.routeParam),
    title: ['நிலைமை உதவி', 'Situation help'] },
  accident: { view: viewAccident, bind: bindAccident, title: ['விபத்து முதல் உதவி', 'Accident First Help'] },
  women: { view: viewWomen, bind: bindWomen, title: ['பெண்கள் பாதுகாப்புப் பயணம்', 'Women Safe Trip'] },
  'sos-builder': { view: viewSosBuilder, bind: bindSosBuilder, title: ['SOS செய்தி உருவாக்கி', 'SOS Message Builder'] },
  nearby: { view: viewNearby, bind: bindNearby, title: ['அருகிலுள்ள உதவி', 'Nearby Help'] },
  blood: { view: viewBlood, bind: bindBlood, title: ['இரத்த உதவி', 'Blood Help'] },
  manasu: { view: viewManasu, bind: bindManasu, title: ['மாணவர் மனம்', 'Student Mind'] },
  account: { view: viewAccount, bind: bindAccount, title: ['கணக்கு', 'Account'] },
  admin: { view: viewAdmin, bind: bindAdmin, title: ['நிர்வாகி', 'Admin'] },
  privacy: { view: viewPrivacy, bind: null, title: ['தனியுரிமை', 'Privacy'] },
  terms: { view: viewTerms, bind: null, title: ['விதிமுறைகள்', 'Terms'] },
  about: { view: viewAbout, bind: null, title: ['CodeQor பற்றி', 'About CodeQor'] },
  feedback: { view: viewFeedback, bind: bindFeedback, title: ['கருத்து', 'Feedback'] },
  install: { view: viewInstall, bind: bindInstall, title: ['செயலியை நிறுவவும்', 'Install app'] },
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
    state.lang = state.lang === 'en' ? 'ta' : 'en';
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
  window.addEventListener('online', () => { state.offlineDismissed = false; updateOfflineBanner(); toast(L('மீண்டும் ஆன்லைன் வந்தது.', 'Back online.')); });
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
    toast(L('Uyir Nanban நிறுவப்பட்டது. உங்கள் முகப்புத் திரையில் பார்க்கவும்.', 'Uyir Nanban installed. Check your home screen.'));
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
