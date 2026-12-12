// Locations. Each is a 1080x1920 "world" with the floor line near y=1300; the camera moves over it.
const shadeTop = (h = 700, o = .35) => `<rect width="${W}" height="${h}" fill="url(#shadeT)" opacity="${o}"/>`;
const shadeBot = (y = 1500, o = .3) => `<rect y="${y}" width="${W}" height="${H - y + 900}" fill="url(#shadeB)" opacity="${o}"/>`;
const glow = (x, y, r, id = 'glowW', o = .5) => `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#${id})" opacity="${o}"/>`;
const dust = (t, n = 22, o = .5) => { let s = ''; for (let i = 0; i < n; i++) { const x = (rnd(i) * 1080 + Math.sin(t * .4 + i) * 40), y = (rnd(i + 30) * 1500 - t * (8 + rnd(i + 7) * 14)) % 1500; s += `<circle cx="${x.toFixed(1)}" cy="${(y < 0 ? y + 1500 : y).toFixed(1)}" r="${3 + rnd(i + 60) * 4}" fill="#fff" opacity="${(o * (.3 + .7 * Math.abs(Math.sin(t * .8 + i)))).toFixed(2)}"/>`; } return s; };
const plant = (x, y, s = 1, t = 0) => G(x, y, s, 0, P('M-60,0 h120 l-16,-110 h-88Z', '#c9623f', 7) + [-50, -20, 12, 44].map((a, i) => G(0, -110, 1, a + Math.sin(t * 1.4 + i) * 4, P('M0,0 Q-46,-120 0,-250 Q46,-120 0,0Z', i % 2 ? '#4f9d5a' : '#63b56c', 7) + L('M0,-10 V-220', '#3d7d48', 5))).join(''));
const lamp = (x, y, t = 0, on = 1) => G(x, y, 1, 0, (on ? `<path d="M-70,-330 L-260,60 H260 L70,-330Z" fill="#ffe9a0" opacity=".16"/>` : '') + R(-12, -330, 24, 330, 6, '#8a6a4a', 6) + E(0, 0, 70, 16, '#8a6a4a', 6) + P('M-90,-330 h180 l-40,-120 h-100Z', on ? '#ffd76a' : '#b9a36a', 7));

function bedroom(t, o = {}) {
  const mess = o.mess !== 0, cs = Math.sin(t * 1.1) * 14;
  let s = `<rect width="${W}" height="1300" fill="#3d4f7c"/>` + Array.from({ length: 9 }, (_, i) => `<rect x="${i * 128}" y="0" width="64" height="1300" fill="#384873"/>`).join('') + shadeTop(600, .45);
  s += `<rect y="1240" width="${W}" height="1580" fill="#8a5e3c"/>` + Array.from({ length: 14 }, (_, i) => `<path d="M0,${1300 + i * 110} h${W}" stroke="#74492c" stroke-width="6"/>`).join('') + `<rect y="1210" width="${W}" height="36" fill="#2c3558"/><path d="M0,1246 h${W}" stroke="${S}" stroke-width="8"/>`;
  // window at night
  s += R(640, 300, 330, 380, 14, '#1c2347', 9) + C(880, 400, 46, '#fff3c4', 0) + C(862, 390, 40, '#1c2347', 0) + L('M805,300 v380 M640,490 h330', S, 9) + [[700, 360], [760, 560], [900, 600], [690, 620], [930, 340]].map(p => star4(p[0], p[1], .22 + Math.sin(t * 3 + p[0]) * .08, '#fff')).join('');
  s += `<path d="M640,690 L420,1300 H1060 L970,690Z" fill="#9db4ff" opacity=".1"/>` + L('M620,290 h370', '#c98b4a', 22) + P(`M630,300 q${30 + cs},200 ${-20 + cs * .6},420 h70 q20,-220 0,-420Z`, '#b3312e', 7) + P(`M980,300 q${-30 + cs},200 ${20 + cs * .6},420 h-70 q-20,-220 0,-420Z`, '#b3312e', 7);
  // poster, shelf with trophy and a tired cactus
  s += G(190, 470, 1, -4, R(-120, -160, 240, 320, 6, '#ffd23f', 7) + T('PIZZA', 0, -70, 64, '#e0352f', { font: 'fun', sw: 8 }) + C(0, 40, 62, '#f2a33a', 7) + C(-20, 24, 12, '#e0352f', 0) + C(22, 50, 12, '#e0352f', 0) + T('IS LIFE', 0, 140, 44, S, { font: 'fun', sw: 0 }));
  s += R(360, 760, 240, 26, 6, '#c98b4a', 7) + G(420, 760, .5, 0, P('M-50,-140 h100 q0,90 -50,100 q-50,-10 -50,-100Z', '#ffd23f', 7) + R(-14, -44, 28, 44, 4, '#ffd23f', 6) + R(-44, -8, 88, 20, 4, '#c98b4a', 6)) + G(540, 760, .55, 0, R(-36, -60, 72, 60, 8, '#c9623f', 7) + E(0, -110, 34, 60, '#6aa06a', 7) + L('M-10,-140 l-12,-10 M12,-120 l14,-8 M-8,-90 l-14,-4', S, 4));
  // bed
  s += R(-40, 1010, 520, 300, 30, '#5b3a2a', 8) + R(-40, 1090, 560, 230, 30, '#7e6bd6', 8) + P('M-40,1090 q200,-50 400,10 q120,30 160,-10 v60 h-560Z', '#9a8bea', 7) + E(90, 1080, 110, 46, '#fff', 7) + E(240, 1326, 330, 30, 'rgba(0,0,0,.25)', 0);
  s += E(600, 1640, 380, 110, '#5a6fb0', 8) + E(600, 1640, 300, 80, '#6a80c4', 0);
  if (mess) {
    s += E(884, 1340, 190, 26, 'rgba(0,0,0,.25)', 0) + pizzaBox(880, 1330, 1.1, -3) + pizzaBox(872, 1294, 1.1, 4) + pizzaBox(884, 1258, 1.1, -2, 1) + sock(560, 1560, .9, -70) + sock(250, 1700, .8, 40, '#ffd23f') + can(700, 1640, 1, 80) + can(160, 1420, 1, -10, '#7fd8ff') + can(960, 1560, 1, 6, '#9be564');
    s += E(420, 1680, 120, 40, '#6b4a2e', 0, 'opacity=".5"') + stink(t, 880, 1180, 2, '#a6e05a', 80) + stink(t + .4, 300, 1640, 2, '#a6e05a', 60) + flies(t, 860, 1120, 2, 120, 60, 1.1);
  }
  return s + shadeBot(1560, .35) + dust(t, 14, .35);
}
// the apartment's front door, seen from inside. open = 0..1
function doorway(t, open = 0) {
  let s = `<rect width="${W}" height="1300" fill="#46597f"/>` + Array.from({ length: 9 }, (_, i) => `<rect x="${i * 128}" y="0" width="64" height="1300" fill="#40527a"/>`).join('') + shadeTop(600, .45) + `<rect y="1240" width="${W}" height="1580" fill="#8a5e3c"/>` + Array.from({ length: 14 }, (_, i) => `<path d="M0,${1300 + i * 110} h${W}" stroke="#74492c" stroke-width="6"/>`).join('') + `<rect y="1210" width="${W}" height="36" fill="#2c3558"/><path d="M0,1246 h${W}" stroke="${S}" stroke-width="8"/>`;
  s += R(250, 250, 580, 1010, 10, '#5b3a2a', 9);
  if (open > 0) s += `<rect x="270" y="270" width="540" height="980" fill="#bfe9ff"/>` + C(660, 470, 90, '#fff3a6', 0) + glow(660, 470, 380, 'glowW', .9) + `<path d="M270,1250 L60,1920 H1020 L810,1250Z" fill="#fff6c9" opacity="${.4 * open}"/>`;
  const dw = 540 * (1 - open * .82);
  s += G(270, 0, 1, 0, R(0, 270, dw, 980, 4, '#8a5a36', 8) + R(dw * .1, 340, dw * .8, 380, 8, '#9a6a44', 6) + R(dw * .1, 790, dw * .8, 380, 8, '#9a6a44', 6) + C(dw * .9, 770, 24, '#ffd23f', 7) + R(dw * .3, 742, dw * .4, 28, 6, '#2c2a3a', 5));
  s += E(540, 1300, 280, 44, '#b3312e', 8) + T('GO AWAY', 540, 1316, 44, '#fff', { sw: 0 });
  s += R(880, 520, 160, 22, 6, '#c98b4a', 7) + L('M910,542 v40 M960,542 v40 M1010,542 v40', S, 8) + P('M930,580 q-50,160 -30,330 h110 q20,-170 -30,-330Z', '#6a9a48', 7);
  s += G(110, 1300, 1, 0, R(-80, -360, 160, 360, 10, '#c98b4a', 8) + L('M-80,-240 h160 M-80,-120 h160', S, 6) + E(-20, -250, 46, 16, '#fff', 6) + E(20, -130, 46, 16, '#ffd23f', 6));
  return s + shadeBot(1560, .35) + dust(t, 10, .3);
}
function bathroom(t) {
  let s = `<rect width="${W}" height="${H}" fill="#bfe6de"/>`;
  for (let y = 0; y < 13; y++) for (let x = 0; x < 9; x++) s += `<rect x="${x * 140 + (y % 2) * 70 - 70}" y="${y * 110}" width="134" height="104" rx="8" fill="${(x + y) % 3 ? '#d3f1ea' : '#c6ebe3'}"/>`;
  s += shadeTop(500, .25) + `<rect y="1500" width="${W}" height="1320" fill="#7fb8ad"/><path d="M0,1500 h${W}" stroke="${S}" stroke-width="8"/>`;
  s += G(540, 250, 1, 0, R(-120, -40, 240, 50, 20, '#fff3c4', 7) + glow(0, 0, 420, 'glowW', .55));
  s += G(960, 700, 1, 0, L('M-60,-120 h120', S, 14) + P(`M-50,-120 q${Math.sin(t * 1.3) * 6},160 0,330 h100 q0,-170 0,-330Z`, '#ff8fc7', 7) + L('M-50,100 h100', '#fff', 10));
  return s;
}
const sink = t => R(90, 1260, 900, 70, 20, '#fff', 8) + R(140, 1330, 800, 1400, 20, '#e9eef5', 8) + L('M540,1330 v1400', '#cfd3e6', 6) + C(480, 1540, 14, S, 0) + C(600, 1540, 14, S, 0) + G(250, 1260, 1, 0, R(-34, -90, 68, 90, 10, '#7fd8ff', 7) + L('M-6,-90 L-20,-190', S, 12) + L('M-6,-90 L-20,-190', '#ff8fc7', 6) + L('M-34,-90 q40,-60 100,-30', '#ccc', 4)) + G(800, 1260, 1, 0, L('M0,0 V-90 q0,-40 -70,-40', S, 26) + L('M0,0 V-90 q0,-40 -70,-40', '#cfd3e6', 14));
function mirrorFrame(inner, crack = 0) {
  let s = R(190, 330, 700, 900, 60, '#c98b4a', 10) + `<clipPath id="mir"><rect x="225" y="365" width="630" height="830" rx="36"/></clipPath>` + R(225, 365, 630, 830, 36, '#cfeef5', 7) + `<g clip-path="url(#mir)">${inner}<path d="M260,560 l160,-160 M300,700 l260,-260" stroke="rgba(255,255,255,.7)" stroke-width="22" stroke-linecap="round"/>`;
  if (crack > 0) { const k = eo(crack), c = [[-250, -330], [290, -250], [200, 400], [-280, 300], [40, -400]]; const d = c.map(p => `M540,760 L${540 + p[0] * k},${760 + p[1] * k}`).join(' '); s += L(d + ` M${540 - 120 * k},${760 - 160 * k} L${540 - 240 * k},${760 - 80 * k} M${540 + 140 * k},${760 - 120 * k} L${540 + 180 * k},${760 - 300 * k} M${540 + 100 * k},${760 + 200 * k} L${540 + 280 * k},${760 + 220 * k}`, S, 9) + L(d, '#fff', 4); }
  return s + '</g>';
}
function street(t, o = {}) {
  const dusk = o.dusk || 0;
  let s = `<rect width="${W}" height="1300" fill="${dusk ? '#f7a877' : '#8fd6ff'}"/><rect width="${W}" height="1300" fill="url(#shadeB)" opacity="${dusk ? .0 : 0}"/>` + C(dusk ? 300 : 860, dusk ? 760 : 260, 90, dusk ? '#ffd76a' : '#fff3a6', 0) + glow(dusk ? 300 : 860, dusk ? 760 : 260, 330, 'glowW', .7);
  for (let i = 0; i < 3; i++) { const x = ((i * 480 + t * (14 + i * 5)) % 1500) - 200, y = 240 + i * 130; s += E(x, y, 130, 44, '#fff', 0, 'opacity=".9"') + E(x + 80, y - 26, 90, 50, '#fff', 0, 'opacity=".9"'); }
  for (let i = 0; i < 3; i++) { const x = (1200 - (t * 90 + i * 300) % 1500), y = 420 + i * 40 + Math.sin(t * 3 + i) * 20, f = Math.sin(t * 14 + i) * 14; s += L(`M${x - 22},${y - f} L${x},${y} L${x + 22},${y - f}`, S, 6); }
  const cols = ['#f29c6b', '#b08be0', '#f2d06b', '#7fc9a0'];
  [[-40, 520, 300], [270, 380, 260], [540, 600, 280], [830, 440, 300]].forEach((b, i) => { s += R(b[0], b[1], b[2], 1300 - b[1], 0, cols[i], 8) + R(b[0] - 10, b[1] - 24, b[2] + 20, 34, 6, '#fff', 7, 'opacity=".9"'); for (let y = b[1] + 70; y < 1080; y += 150) for (let x = b[0] + 40; x < b[0] + b[2] - 60; x += 110) s += R(x, y, 62, 84, 6, dusk ? '#ffe680' : '#dff4ff', 6) + L(`M${x},${y + 42} h62`, S, 4); });
  if (o.shop) { s += R(250, 800, 580, 500, 0, '#f6e3b8', 9) + R(300, 900, 300, 300, 8, '#cfeef5', 8) + L('M340,1000 l90,-90 M380,1100 l150,-150', 'rgba(255,255,255,.8)', 14) + R(650, 880, 150, 420, 6, '#8a5a36', 8) + C(680, 1100, 12, '#ffd23f', 5) + P('M240,800 h600 l30,90 h-660Z', '#e0352f', 8) + [0, 1, 2, 3, 4, 5].map(i => `<path d="M${270 + i * 100},800 h50 l5,90 h-58Z" fill="#fff"/>`).join('') + R(330, 690, 420, 100, 14, '#2c2a3a', 8) + T("BIG SAL'S", 540, 764, 78, '#ffd23f', { font: 'fun', sw: 0 }) + barberPole(860, 1290, 1.3, t); }
  s += `<rect y="1300" width="${W}" height="250" fill="#d9d4c7"/><path d="M0,1300 h${W}" stroke="${S}" stroke-width="8"/>` + Array.from({ length: 5 }, (_, i) => `<path d="M${i * 270},1300 l-40,250" stroke="#bdb7a6" stroke-width="5"/>`).join('') + `<rect y="1550" width="${W}" height="1270" fill="#565a6e"/><path d="M0,1550 h${W}" stroke="${S}" stroke-width="8"/>` + Array.from({ length: 5 }, (_, i) => `<rect x="${i * 260 + 40}" y="1720" width="140" height="22" fill="#f4f1e8"/>`).join('');
  s += G(80, 1300, 1, 0, R(-14, -560, 28, 560, 6, '#3a3550', 7) + P('M-60,-640 h120 l-20,90 h-80Z', dusk ? '#ffe680' : '#cfd3e6', 7) + (dusk ? glow(0, -590, 240, 'glowW', .7) : ''));
  if (dusk) s += `<rect width="${W}" height="${H}" fill="#ff8a4a" opacity=".16"/>`;
  return s + shadeBot(1650, .3);
}
function barbershop(t) {
  let s = `<rect width="${W}" height="1300" fill="#f6e3b8"/><rect y="820" width="${W}" height="480" fill="#c94f4a"/><path d="M0,820 h${W}" stroke="${S}" stroke-width="8"/>` + Array.from({ length: 12 }, (_, i) => `<rect x="${i * 96}" y="826" width="48" height="474" fill="#bd4541"/>`).join('') + shadeTop(500, .22);
  for (let y = 0; y < 11; y++) for (let x = 0; x < 9; x++) s += `<rect x="${x * 135 - 30}" y="${1300 + y * 135}" width="135" height="135" fill="${(x + y) % 2 ? '#f4f1e8' : '#2c2a3a'}"/>`;
  s += `<path d="M0,1300 h${W}" stroke="${S}" stroke-width="8"/>` + R(120, 250, 520, 520, 26, '#c98b4a', 9) + R(150, 280, 460, 460, 12, '#cfeef5', 7) + L('M200,420 l110,-110 M250,520 l170,-170', 'rgba(255,255,255,.8)', 16) + Array.from({ length: 6 }, (_, i) => C(170 + i * 84, 268, 13, Math.sin(t * 4 + i) > 0 ? '#fff3a6' : '#ffd23f', 5)).join('');
  s += barberPole(900, 760, 1.5, t) + R(690, 300, 150, 60, 12, '#2c2a3a', 7) + T('OPEN', 765, 346, 46, '#9be564', { font: 'fun', sw: 0 });
  s += G(770, 530, 1, 3, R(-70, -90, 140, 180, 6, '#fff', 7) + C(0, -20, 34, '#e2a97c', 5) + P('M-22,-12 q22,14 44,0', '#3a2a22', 0) + T('#1', 0, 66, 44, '#d4a72c', { font: 'fun', sw: 0 }));
  s += R(60, 900, 620, 40, 8, '#8a5e3c', 7) + can(180, 900, .9, 0, '#7fd8ff') + can(260, 900, .9, 0, '#ffd23f') + can(340, 900, .9, 0, '#ff8fc7') + G(560, 900, .7, 0, R(-40, -110, 80, 110, 12, '#9be564', 7) + R(-16, -150, 32, 44, 6, '#2c2a3a', 6));
  s += plant(990, 1320, 1.1, t) + `<path d="M150,740 L60,1300 H720 L610,740Z" fill="#fff" opacity=".07"/>`;
  return s + shadeBot(1600, .3) + dust(t, 10, .3);
}
function dentist(t) {
  let s = `<rect width="${W}" height="1340" fill="#cdeee6"/><rect y="760" width="${W}" height="580" fill="#a9ddd2"/><path d="M0,760 h${W}" stroke="${S}" stroke-width="8"/>` + shadeTop(500, .2) + `<rect y="1340" width="${W}" height="1480" fill="#e9eef5"/><path d="M0,1340 h${W}" stroke="${S}" stroke-width="8"/>` + Array.from({ length: 5 }, (_, i) => `<path d="M${i * 270 - 40},1340 l-150,1480" stroke="#d3dae6" stroke-width="6"/>`).join('');
  s += G(200, 440, 1, -3, R(-130, -170, 260, 340, 8, '#fff', 7) + tooth(0, 10, 1.1) + T('SMILE!', 0, 140, 52, '#3d8c86', { font: 'fun', sw: 0 }));
  s += G(460, 400, 1, 2, R(-90, -70, 180, 140, 6, '#fff8e8', 7) + L('M-60,-30 h120 M-60,0 h120 M-60,30 h70', '#b9a36a', 6) + C(50, 34, 16, '#e0352f', 4));
  const sw = Math.sin(t * .9) * 12;
  s += L(`M860,0 V240 L${700 + sw},420`, S, 26) + L(`M860,0 V240 L${700 + sw},420`, '#cfd3e6', 14) + G(700 + sw, 420, 1, sw * .3, P('M-80,-20 l120,-40 l40,110 l-150,40Z', '#fff3c4', 7)) + `<path d="M${640 + sw},520 L420,1300 L900,1300 L${770 + sw},480Z" fill="#fff9d6" opacity=".3"/>`;
  s += R(820, 900, 200, 440, 14, '#fff', 7) + L('M820,1040 h200 M820,1180 h200', S, 6) + C(920, 970, 10, S, 0) + C(920, 1110, 10, S, 0) + G(920, 900, 1, 0, R(-70, -18, 140, 18, 4, '#cfd3e6', 6) + L('M-40,-18 v-60 M-10,-18 v-80 M20,-18 v-50', S, 8) + C(50, -40, 20, '#9be564', 5));
  return s + shadeBot(1620, .25);
}
const dentChair = (x, y, s = 1) => G(x, y, s, 0, R(-40, -160, 80, 160, 8, '#cfd3e6', 7) + E(0, -6, 170, 28, '#9aa0b8', 7) + R(-200, -330, 400, 180, 40, '#5fc2b5', 7) + R(-170, -800, 340, 500, 60, '#5fc2b5', 7) + R(-120, -880, 240, 110, 40, '#7fd6ca', 7) + L('M-110,-740 v330 M110,-740 v330', 'rgba(0,0,0,.14)', 10));
function waitingRoom(t) {
  let s = `<rect width="${W}" height="1340" fill="#f1d9b5"/>` + Array.from({ length: 9 }, (_, i) => `<rect x="${i * 128}" y="0" width="64" height="1340" fill="#ecd2aa"/>`).join('') + shadeTop(500, .22) + `<rect y="1340" width="${W}" height="1480" fill="#8fb7c9"/><path d="M0,1340 h${W}" stroke="${S}" stroke-width="8"/>`;
  s += tag('WAITING ROOM', 540, 330, 54, '#3d8c86', '#fff', 0, 1, 'cap');
  // fish tank
  s += R(60, 1010, 330, 240, 16, '#7fd8ff', 8) + [0, 1, 2].map(i => { const x = 110 + ((t * (40 + i * 16) + i * 110) % 230), y = 1080 + i * 50 + Math.sin(t * 2 + i) * 10; return P(`M${x},${y} q24,-18 48,0 q-24,18 -48,0Z M${x},${y} l-18,-14 v28Z`, ['#ff9f1c', '#ff5d5d', '#ffd23f'][i], 4); }).join('') + [0, 1, 2, 3].map(i => C(330, 1230 - ((t * 60 + i * 50) % 200), 8, 'none', 4)).join('') + R(40, 1250, 370, 90, 8, '#8a5e3c', 8);
  s += plant(1000, 1340, 1.2, t);
  return s + shadeBot(1620, .25);
}
// café terrace: back layer, then the table (drawn in front of whoever sits at it)
function cafe(t) {
  let s = `<rect width="${W}" height="1300" fill="#8fd6ff"/>` + C(170, 330, 80, '#fff3a6', 0) + glow(170, 330, 300, 'glowW', .7);
  for (let i = 0; i < 2; i++) { const x = ((i * 600 + t * 16) % 1400) - 150; s += E(x, 430 + i * 90, 130, 44, '#fff', 0) + E(x + 80, 404 + i * 90, 90, 50, '#fff', 0); }
  s += R(-10, 620, 1100, 700, 0, '#f3d9b0', 9) + R(90, 760, 420, 430, 10, '#cfeef5', 8) + L('M150,880 l110,-110 M200,1000 l190,-190', 'rgba(255,255,255,.8)', 16) + T('CAFÉ', 300, 1000, 110, '#b3312e', { font: 'fun', sw: 0, extra: 'opacity=".85"' }) + R(640, 760, 300, 560, 8, '#7a4a2a', 8) + R(680, 800, 220, 240, 6, '#cfeef5', 6) + C(680, 1100, 14, '#ffd23f', 5);
  s += P('M-20,520 h1120 l20,150 h-1160Z', '#3d8c86', 9) + [0, 1, 2, 3, 4, 5, 6].map(i => `<path d="M${20 + i * 160},520 h80 l4,150 h-88Z" fill="#fff"/>`).join('') + Array.from({ length: 12 }, (_, i) => `<path d="M${-20 + i * 97},670 q48,60 97,0" fill="${i % 2 ? '#fff' : '#3d8c86'}" stroke="${S}" stroke-width="7"/>`).join('');
  s += L('M0,560 Q540,640 1080,560', S, 5) + Array.from({ length: 9 }, (_, i) => C(60 + i * 120, 580 + Math.sin(i / 8 * 3.14) * 34, 14, Math.sin(t * 3 + i * 1.7) > 0 ? '#fff3a6' : '#ffb52e', 4)).join('');
  s += `<rect y="1300" width="${W}" height="1520" fill="#d9c7a6"/><path d="M0,1300 h${W}" stroke="${S}" stroke-width="8"/>` + Array.from({ length: 14 }, (_, i) => `<path d="M0,${1400 + i * 100} h${W}" stroke="#c9b48e" stroke-width="5"/>`).join('') + plant(60, 1330, 1.1, t) + plant(1030, 1330, 1.1, t + 1);
  return s;
}
const cafeTable = (t, o = {}) => { const wilt = o.wilt || 0, st = k => { const q = (t * .5 + k) % 1; return `<path d="M0,${-q * 110} q14,-14 0,-28 q-14,-14 0,-28" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity="${(Math.sin(q * 3.14) * .8).toFixed(2)}"/>`; };
  const cup = (x, k) => G(x, 1420, 1, 0, E(0, 8, 76, 16, '#fff', 6) + P('M-46,-56 h92 q0,60 -46,62 q-46,-2 -46,-62Z', '#fff', 7) + P('M46,-44 q36,0 30,22 q-6,20 -32,16', 'none', 7) + E(0, -56, 42, 10, '#7a4a2a', 5) + G(0, -70, 1, 0, st(k)));
  return E(540, 1470, 470, 80, 'rgba(0,0,0,.2)', 0) + R(510, 1440, 60, 480, 10, '#8a6a4a', 8) + E(540, 1440, 440, 74, '#fff8e8', 9) + E(540, 1432, 400, 56, '#fffdf6', 0)
    + G(540, 1400, 1, 0, R(-34, -100, 68, 100, 14, '#7fd8ff', 7) + G(0, -100, 1, wilt * 62, L('M0,0 Q-10,-70 0,-150', S, 14) + L('M0,0 Q-10,-70 0,-150', '#4f9d5a', 8) + G(0, -150, 1 - wilt * .15, 0, [0, 72, 144, 216, 288].map(a => G(0, 0, 1, a + t * 6 * (1 - wilt), E(0, -34, 20, 30, wilt > .5 ? '#c9a46a' : '#ff8fc7', 5))).join('') + C(0, 0, 18, '#ffd23f', 5))))
    + cup(300, 0) + cup(780, .5); };
const cafeChair = (x, s = 1) => G(x, 1640, s, 0, R(-130, -520, 260, 300, 40, '#b3312e', 8) + L('M-60,-470 v200 M0,-470 v200 M60,-470 v200', 'rgba(0,0,0,.2)', 9) + R(-150, -240, 300, 50, 16, '#c94f4a', 8));
// phone chat screen (drawn inside phone()): msgs = [{ me, text, k }] where k = 0..1 appear amount
function chatScreen(t, name, msgs, typing = 0) {
  let s = `<rect x="-226" y="-496" width="452" height="992" fill="#f4f6fb"/><rect x="-226" y="-496" width="452" height="150" fill="#fff"/><path d="M-226,-346 h452" stroke="#d9dde8" stroke-width="4"/>` + C(-160, -410, 40, '#ffcf3f', 5) + C(-160, -420, 16, '#c98d62', 0) + T(name, -100, -396, 46, S, { anchor: 'start', sw: 0, font: 'body' }) + C(-100 + name.length * 27 + 14, -412, 9, '#35c46a', 0);
  let y = -290;
  for (const m of msgs) { const lines = m.text.split('\n'), w = Math.max(...lines.map(l => l.length)) * 21 + 50, h = lines.length * 46 + 34, k = m.k == null ? 1 : m.k; if (k > 0) s += G(m.me ? 200 - w / 2 : -200 + w / 2, y + h / 2, back(k), 0, R(-w / 2, -h / 2, w, h, 26, m.me ? '#3d8bf0' : '#fff', 4) + lines.map((l, i) => T(l, -w / 2 + 25, -h / 2 + 48 + i * 46, 36, m.me ? '#fff' : S, { anchor: 'start', sw: 0, font: 'body' })).join('')); y += h + 22; }
  if (typing) s += G(-150, y + 34, 1, 0, R(-50, -32, 110, 64, 28, '#fff', 4) + [0, 1, 2].map(i => C(-22 + i * 26, Math.sin(t * 9 - i) * 6, 8, '#9aa0b8', 0)).join(''));
  return s;
}
