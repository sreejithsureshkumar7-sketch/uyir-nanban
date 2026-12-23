# Uyir Nanban by CodeQor — DESIGN.md

UI/UX Designer + Project Manager spec, written before frontend code.
Owner: Sreejith. Nothing publishes/deploys without his approval.

## 1. Product promise

Orey app, uyir help ellame: women safety, road accident first help,
emergency call, blood help, student stress / depression support /
loneliness. Guest-first: emergency help-ku login eppovum thevai illa.
Account features (contacts, donor, mood, trips) mattum login kekkum.

## 2. Scope & priorities

P0 (life safety, guest, offline): emergency numbers one-tap call,
situation picker, accident first-10-minutes guide + CPR timer.
P1 (safety): women safe trip share, fake call, SOS, emergency contacts.
P2 (community): blood donor search (consent phone), request board.
P3 (wellbeing): mood check-in, breathing, trusted-person message.
Admin: stats, remove blood requests, deactivate donors.

## 3. User flows

- Panic flow (<=2 taps): open app -> periya red 112 button -> call.
  Illa situation select -> correct number + "enna pesanum" + first steps.
- Accident flow: Accident tab -> steps checklist -> CPR timer start.
- Women trip flow: form (from/to/vehicle) -> WhatsApp share link ->
  optional location attach (tap panna mattum permission) -> fake call
  thevai na orey tap.
- Blood flow: group+area search -> compatible donors (phone consent
  irundha mattum) -> request create -> WhatsApp share card.
- Manasu flow: mood score tap -> note/sleep -> history chart ->
  breathing timer / trusted person message. Mood romba low na
  Tele-MANAS 14416 + 112 guidance perusa kaattum.

## 4. Screens (single-page, bottom nav mobile / top nav desktop)

1. Emergency (home): SOS 112 hero, number grid, situation picker.
2. Accident: steps, CPR timer/metronome, Good Samaritan rights.
3. Women Safe: trip form, share, fake-call overlay, SOS.
4. Blood: donor search, donor opt-in, request board, create request.
5. Manasu: mood check-in, chart, streak, breathing, message generator,
   exam tips.
6. Account: login/register, profile, emergency contacts CRUD.
7. Admin (admin mattum): stats, requests remove, donors deactivate.

## 5. Colours (accessible contrast, WCAG AA text)

- Emergency red #B91C1C (white text) — SOS/call buttons mattum.
- Primary teal #0F766E (white text) — main actions.
- Ink #17202A on background #F7FAF9; card white #FFFFFF, border #D7E3E0.
- Amber #92400E on #FEF3C7 — warnings/disclaimers.
- Blood accent #9F1239; Manasu accent #5B21B6 (headings/icons mattum,
  body text ink dhaan).
Red overuse panna koodadhu: panic time-la red = call nu puriyanum.

## 6. Typography & layout

System font stack (low-end phone fast): system-ui, "Segoe UI", Roboto,
"Noto Sans Tamil", sans-serif. Base 17px, headings 22-30px, emergency
number 28px+ bold. Tap target min 52px height, buttons full-width
mobile. Max content width 880px, cards 14px radius, 16px padding.
No horizontal scroll at 360px.

## 7. Language

Tanglish primary (Sreejith oda makkal pesura maari simple words).
English toggle main labels/headings/buttons-ku; choice localStorage-la
save. Emergency "enna pesanum" script rendu language-layum.

## 8. Components

- Call card: periya number + label + tel: link, whole card tappable.
- Situation chip grid -> result card (number, script, steps).
- Step checklist: numbered, tick panna progress.
- CPR timer: periya count, 110/min beat flash + vibrate (optional),
  30-compression cycle counter, start/stop periya button.
- Fake call overlay: full-screen incoming call UI, accept -> timer,
  end -> close. "Idhu safety tool" nu settings-la clear note.
- Mood chart: CSS bars (no library), score 1-5, streak flame text.
- Breathing: circle scale animation, 4-4-4-4 phase text + countdown.
- Toast for success/error; form errors field keezha Tanglish-la.

## 9. Offline / PWA

Manifest + service worker: app shell (HTML/CSS/JS/icon) cache.
Emergency numbers + accident steps JS-la embedded, so offline-layum
open aagum. API data offline-la "internet venum" message kaattum,
emergency call buttons eppovum work aagum (tel: link).

## 10. Accessibility & safety rules

- Labels ella form field-kum; focus visible; colour mattum signal illa
  (icon + text).
- Disclaimer placement: accident guide top ("112 first, medical advice
  illa"), blood board top (verify pannunga, blood-ku panam kudukkadhinga,
  licensed blood bank mattum), manasu top (diagnosis illa, help numbers).
- Phone numbers: donor consent illama API-laye varadhu.
- Location: user tap panna mattum, permission ketkum; live tracking
  claim panna koodadhu.
- No OTP/PIN/password kekka koodadhu emergency flow-la. Ever.
