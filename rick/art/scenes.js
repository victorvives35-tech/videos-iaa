const L = require('./lib'); const C = require('./chars');
const { W, H, wrap, lin, rad, rect, circ, ell, path, line, text, ANTON, MONT, full, skyNight, moon, fog, vignette, person, srand, R, uid, SKIN, SKIN_S } = L;

const lay = (name, inner, anim = {}) => ({ name, svg: wrap(inner), anim });
const G = (tr, inner) => `<g transform="${tr}">${inner}</g>`;
const VIG = (o = 0.55) => lay('vig', vignette(o), { fixed: true });
const bg = (top, bottom) => { const g = uid('gr'); return `<defs>${lin(g, [[0, top], [1, bottom]])}</defs>` + full(`url(#${g})`); };
const rbg = (inner, outer) => { const g = uid('rg'); return `<defs>${rad(g, [[0, inner], [1, outer]], 0.5, 0.45, 0.75)}</defs>` + full(`url(#${g})`); };
const glow = (x, y, rx, ry, c = '#f6a04b', o = 0.3) => `<g filter="url(#blur60)">${ell(x, y, rx, ry, c, `opacity="${o}"`)}</g>`;
const YEL = '#f2d14a', CREAM = '#f3e3bf', INK = '#2a1a10', RED = '#c0392b';
const SERIF = `font-family="Liberation Serif" font-weight="700"`;
const pop = (t0, cx, cy, s0 = 0.5) => ({ fade: [t0, t0 + 0.04, 0, 1], scale: [cx, cy, s0, 1, t0, t0 + 0.08], ease: 'out' });
const fadeIn = (t0, d = 0.06) => ({ fade: [t0, t0 + d, 0, 1] });

// ---------- characters ----------
const BLUE = { shirt: '#2a3f7a', shirtS: '#22335f', pants: '#efeadc', epaulettes: true, lapel: '#f4f1e8' };
const BLUE_SOLDIER = { shirt: '#2a3f7a', shirtS: '#22335f', pants: '#efeadc', lapel: '#f4f1e8' };
const RED_SOLDIER = { shirt: '#b0302a', shirtS: '#8e2620', pants: '#efeadc', lapel: '#f4f1e8' };
const GREEN_SOLDIER = { shirt: '#3a5a3a', shirtS: '#2e4a2e', pants: '#dcd6c4', plain: true };
const NAPH = { hair: 'dark', hairColor: '#3a2a1e' };
const nap = (stage, x, y, k = 1, extra = {}) => {
  const base = { ...NAPH, expr: 'focus', ...extra };
  if (stage === 'baby') return person(x, y, { ...base, k: k * 0.5, headK: 1.8, outfit: { shirt: '#f4f1e8', shirtS: '#e2dccd', pants: '#f4f1e8', plain: true, dress: '#f4f1e8' }, expr: extra.expr || 'focus' });
  if (stage === 'kid') return person(x, y, { ...base, k: k * 0.72, headK: 1.4, outfit: { shirt: '#3a4a7a', shirtS: '#2e3c66', pants: '#5a5a62', plain: true } });
  if (stage === 'teen') return person(x, y, { ...base, k: k * 0.95, headK: 1.1, outfit: BLUE_SOLDIER });
  if (stage === 'gen') return person(x, y, { ...base, k, bicorne: true, outfit: BLUE });
  if (stage === 'emp') return person(x, y, { ...base, k, laurel: true, outfit: { shirt: '#f4f1e8', shirtS: '#e2dccd', pants: '#f4f1e8', plain: true, robe: '#8a1f2a' } });
  if (stage === 'old') return person(x, y, { ...base, k, wide: 1.15, bicorne: true, outfit: { shirt: '#3a3f4e', shirtS: '#2c303c', pants: '#efeadc', plain: true } });
};
const woman = (x, y, k, hairColor, dress, extra = {}) => person(x, y, { k, hair: 'long', hairColor, outfit: { shirt: dress, shirtS: dress, pants: dress, plain: true, dress }, expr: 'smile', ...extra });

// ---------- props ----------
function embers(seed = 1, n = 50) { srand(seed); let s = ''; for (let i = 0; i < n; i++) s += circ(R(0, W), R(0, H), R(2, 5), ['#f6a04b', '#f2d14a', '#e5533d'][i % 3], `opacity="${R(0.3, 0.9).toFixed(2)}"`); return s; }
const EMB = (seed = 1) => lay('embers', embers(seed), { z: 1.3, move: [0, 150, 40, -250], ease: 'lin' });
function brazier(x, y, k = 1) { return G(`translate(${x},${y}) scale(${k})`, path('M-70,0 L70,0 L50,60 L-50,60 Z', '#3a2a20') + rect(-8, 60, 16, 140, '#3a2a20') + path('M-60,0 C-60,-80 -20,-60 -10,-130 C10,-70 40,-90 30,-160 C70,-90 70,-40 60,0 Z', '#f6a04b') + path('M-30,0 C-30,-50 0,-40 0,-90 C20,-50 40,-50 30,0 Z', '#f2d14a') + glow(0, -60, 160, 140, '#f6a04b', 0.35)); }
function warmBg(seed = 1) { return rbg('#4a2a1c', '#0d0705') + `<g opacity="0.5">${brazier(250, 900, 1.2)}${brazier(1960, 900, 1.2)}</g>`; }
function parchment(x, y, w, h, rot = 0) {
  return G(`translate(${x},${y}) rotate(${rot})`, rect(-w / 2 + 12, -h / 2 + 18, w, h, '#000', 'opacity="0.35" filter="url(#blur14)"') + rect(-w / 2, -h / 2, w, h, '#d9c49a', 'rx="28"') + rect(-w / 2 + 14, -h / 2 + 14, w - 28, h - 28, '#e8d6ae', 'rx="22"') + rect(-w / 2 + 14, -h / 2 + 14, w - 28, h - 28, 'none', 'rx="22" stroke="#b89a6a" stroke-width="4"'));
}
function label(x, y, name, sub, rot = -6, size = 110) {
  return G(`translate(${x},${y}) rotate(${rot})`, text(0, 0, name, size, '#fff', ANTON + ' letter-spacing="2" stroke="#1a0f0a" stroke-width="10" paint-order="stroke"') + (sub ? text(0, size * 0.55, sub, size * 0.36, '#fff', `font-family="Montserrat" font-weight="700" stroke="#1a0f0a" stroke-width="6" paint-order="stroke"`) : ''));
}
function iconCircle(x, y, inner, ring = '#3a2a20') { return G(`translate(${x},${y})`, circ(0, 0, 62, ring) + circ(0, 0, 52, '#c9a86a') + `<g>${inner}</g>`); }
function check(x, y, k = 1) { return G(`translate(${x},${y}) scale(${k})`, path('M-30,0 L-8,24 L36,-28', 'none', 'stroke="#2e8b3e" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"')); }
function stamp(x, y, txt, rot = -12, c = RED, size = 80) { const w = txt.length * size * 0.52 + 70; return G(`translate(${x},${y}) rotate(${rot})`, rect(-w / 2, -size * 0.85, w, size * 1.4, 'none', `stroke="${c}" stroke-width="12" rx="14"`) + text(0, size * 0.33, txt, size, c, ANTON + ' letter-spacing="3"')); }
function sticker(x, y, txt, size = 64, bgc = YEL, fg = '#1a0f0a', rot = 0) { const w = txt.length * size * 0.52 + 60; return G(`translate(${x},${y}) rotate(${rot})`, rect(-w / 2 + 6, -size * 0.95 + 8, w, size * 1.45, '#000', 'rx="14" opacity="0.35"') + rect(-w / 2, -size * 0.95, w, size * 1.45, bgc, 'rx="14"') + text(0, size * 0.22, txt, size, fg, ANTON + ' letter-spacing="1"')); }
function cannon(x, y, k = 1, flip = false) { return G(`translate(${x},${y}) scale(${flip ? -k : k},${k})`, rect(-40, -60, 260, 70, '#2a2a2e', 'rx="30" transform="rotate(-10)"') + circ(-30, 0, 60, '#6b4a30') + circ(-30, 0, 46, 'none', 'stroke="#4a3220" stroke-width="10"') + circ(-30, 0, 10, '#4a3220')); }
function smoke(x, y, k = 1, c = '#d9d4ca') { srand(Math.floor(x + y)); let s = `<g filter="url(#blur6)" opacity="0.85">`; for (let i = 0; i < 9; i++) s += circ(x + R(-120, 120) * k, y + R(-60, 60) * k, R(40, 90) * k, c); return s + '</g>'; }
function flagFR(x, y, k = 1) { return G(`translate(${x},${y}) scale(${k})`, rect(-4, -300, 8, 300, '#5a3a20') + rect(4, -300, 60, 120, '#2a4a9a') + rect(64, -300, 60, 120, '#f4f1e8') + rect(124, -300, 60, 120, RED)); }
function hills(y, c1, c2) { return path(`M0,${y} C400,${y - 120} 700,${y - 40} 1100,${y - 100} C1500,${y - 160} 1800,${y - 40} 2208,${y - 90} L2208,1242 L0,1242 Z`, c1) + path(`M0,${y + 120} C500,${y + 40} 900,${y + 140} 1300,${y + 80} C1700,${y + 20} 2000,${y + 120} 2208,${y + 90} L2208,1242 L0,1242 Z`, c2); }
function army(x0, x1, y, outfit, k = 0.35, n = 12, flip = false, seed = 3) { srand(seed); let s = ''; for (let i = 0; i < n; i++) s += person(x0 + (x1 - x0) * i / n + R(-20, 20), y + R(-15, 15), { k: k * R(0.9, 1.1), outfit, hair: 'cap', hairColor: outfit.shirt === '#b0302a' ? '#1a1a1a' : '#1a1a2a', flip, la: [-30, -60], ra: [40, 90] }); return s; }
function ship(x, y, k = 1, sails = '#efe6d0') { return G(`translate(${x},${y}) scale(${k})`, path('M-260,0 L260,0 L210,90 L-220,90 Z', '#5a3a24') + rect(-250, 20, 490, 14, '#3a2414') + [-120, 30, 160].map((mx, i) => rect(mx - 6, -340 + i * 30, 12, 340 - i * 30, '#3a2414') + path(`M${mx - 90},${-300 + i * 30} Q${mx},${-250 + i * 30} ${mx + 90},${-300 + i * 30} L${mx + 80},${-140} Q${mx},${-100} ${mx - 80},${-140} Z`, sails)).join('')); }
function waves(y, c = '#1d3b5a', seed = 2) { srand(seed); let s = rect(0, y, W, H, c); for (let i = 0; i < 40; i++) s += rect(R(0, W), R(y + 20, H), R(60, 200), 6, '#5a8ab5', 'rx="3" opacity="0.5"'); return s; }
function mapBase(sea = '#7aa6c2', land = '#e3d3a8') {
  let s = full(sea); srand(5); for (let i = 0; i < 40; i++) s += rect(R(0, W), R(0, H), R(40, 120), 4, '#9ac0d8', 'rx="2" opacity="0.6"');
  // stylised Europe
  s += path('M600,200 C800,120 1100,140 1300,180 C1500,140 1800,160 2000,220 L2208,240 L2208,1000 C1900,950 1700,1050 1500,1000 C1400,1100 1250,1150 1150,1050 C1080,1150 1000,1150 960,1060 C860,1120 700,1100 600,1000 C500,960 420,900 450,800 C380,700 420,600 520,560 C460,460 520,300 600,200 Z', land);
  s += path('M300,180 C380,120 470,160 450,260 C430,340 380,400 330,380 C270,350 250,260 300,180 Z', land); // UK
  return s;
}
function corsica(x, y, k = 1, c = '#c9b07a') { return G(`translate(${x},${y}) scale(${k})`, path('M0,-120 C30,-130 50,-90 45,-40 C60,0 55,60 30,120 C10,150 -20,140 -30,100 C-50,50 -55,-20 -35,-70 C-30,-100 -20,-118 0,-120 Z', c)); }
function room(wall = '#6b4a34', floor = '#3a2a20') { return full(wall) + rect(0, 0, W, 60, '#4a3224') + rect(0, 950, W, 400, floor) + rect(0, 940, W, 20, '#2a1a10') + G('translate(1500,200)', rect(0, 0, 360, 440, '#3a2a20') + rect(20, 20, 320, 400, '#9fc3dc') + rect(175, 20, 10, 400, '#3a2a20') + rect(20, 215, 320, 10, '#3a2a20')); }
function book(x, y, k, title, c = '#7a2a2a', rot = 0) { return G(`translate(${x},${y}) rotate(${rot}) scale(${k})`, rect(-160, -220, 320, 440, '#000', 'opacity="0.3" filter="url(#blur14)"') + rect(-170, -230, 340, 440, c, 'rx="14"') + rect(-150, -210, 300, 400, 'none', 'stroke="#d9a72e" stroke-width="6" rx="8"') + text(0, -40, title[0], 54, '#d9a72e', SERIF) + text(0, 30, title[1] || '', 54, '#d9a72e', SERIF)); }
function crown(x, y, k = 1) { return G(`translate(${x},${y}) scale(${k})`, path('M-120,60 L-120,-60 L-60,0 L0,-90 L60,0 L120,-60 L120,60 Z', '#e0b030') + rect(-120, 40, 240, 40, '#c99a20') + circ(0, -10, 18, RED) + circ(-70, 20, 12, '#2a5bd7') + circ(70, 20, 12, '#2e8b3e')); }
function snowGround() { return bg('#9aa6b2', '#dfe5ea') + path(`M0,800 C500,760 900,820 1400,780 C1800,750 2000,790 2208,770 L2208,1242 L0,1242 Z`, '#f4f6f8'); }
function snowfall(seed = 3, n = 160) { srand(seed); let s = ''; for (let i = 0; i < n; i++) s += circ(R(0, W), R(-200, H), R(3, 9), '#fff', `opacity="${R(0.5, 1).toFixed(2)}"`); return s; }
function island(x, y, k, c = '#3a3a2a') { return G(`translate(${x},${y}) scale(${k})`, path('M-400,0 C-350,-120 -250,-220 -100,-260 C0,-300 120,-260 220,-180 C320,-120 380,-60 420,0 Z', c) + path('M-120,-230 C-60,-300 40,-290 80,-240 Z', '#4a5a3a')); }

// ---------- templates ----------
function ageCard(age, chapter, stage, expr) {
  return { camera: { z0: 1.0, z1: 1.06, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
    lay('bg', warmBg(7), { z: 0.5 }), EMB(typeof age === 'number' ? age + 1 : 13),
    lay('napo', (typeof stage === 'string' && !stage.startsWith('<') ? C.trevor(1560, 1180, { k: stage === 'baby' ? 1.15 : stage === 'kid' ? 1.15 : 1.0, age: stage, expr: expr || 'angry', clean: stage === 'kid' || stage === 'baby', shirt: stage === 'kid' ? '#5a7aa8' : stage === 'baby' ? '#f4f1e8' : undefined, shirtS: stage === 'kid' ? '#4a6a98' : stage === 'baby' ? '#e2dccd' : undefined }) : stage), { z: 1.0, ...pop(0.0, 1550, 900, 0.85) }),
    lay('banner', parchment(760, 560, 1000, 520, -3) + G('rotate(-3 760 560)', text(760, 560, typeof age === 'number' ? `EDAD ${age}` : age, typeof age === 'number' ? 210 : 170, INK, ANTON + ' letter-spacing="6"') + text(760, 700, chapter, 54, '#7a4a2a', SERIF)), { fixed: true, ...pop(0.02, 760, 560, 1.3) }),
    VIG(0.6)] };
}
function todo(title, items, cfg = {}) {
  // items: [{icon, txt, sub}] ; cfg.strikes: [[idx, t0]], cfg.checks: [[idx,t0]], cfg.appear: [t0 per item]
  const x = 1104, y0 = 330, gap = Math.min(220, 800 / items.length);
  const L1 = [lay('bg', warmBg(7), { z: 0.5 }), EMB(7)];
  L1.push(lay('paper', parchment(x, 640, 1100, 1120) + text(x, 160, 'RICK SANCHEZ', 40, '#7a4a2a', SERIF) + text(x, 250, title, 96, INK, SERIF), { z: 1.0 }));
  items.forEach((it, i) => {
    const y = y0 + 80 + i * gap;
    L1.push(lay('it' + i, iconCircle(x - 400, y, it.icon) + `<text x="${x - 310}" y="${y + 22}" font-size="72" fill="${INK}" ${SERIF}>${it.txt}</text>` + (it.sub ? `<text x="${x - 300}" y="${y + 70}" font-size="34" fill="#7a5a3a" font-family="Liberation Serif" font-style="italic">${it.sub}</text>` : ''), { z: 1.0, ...pop((cfg.appear || [])[i] ?? 0.02 + i * 0.05, x - 400, y, 0.6) }));
  });
  (cfg.strikes || []).forEach(([i, t0]) => { const y = y0 + 80 + i * gap; L1.push(lay('st' + i, path(`M${x - 330},${y} Q${x},${y - 14} ${x + 470},${y + 4}`, 'none', `stroke="${RED}" stroke-width="16" stroke-linecap="round"`), { z: 1.0, reveal: [x - 340, x + 480, t0, t0 + 0.06] })); });
  (cfg.checks || []).forEach(([i, t0]) => { const y = y0 + 80 + i * gap; L1.push(lay('ck' + i, check(x + 430, y, 1.6), { z: 1.0, ...pop(t0, x + 430, y, 0.3) })); });
  if (cfg.stamp) L1.push(lay('stamp', stamp(x + 120, 1000, cfg.stamp[0], -10, cfg.stamp[2] || RED, 90), { z: 1.0, ...pop(cfg.stamp[1], x + 120, 1000, 1.8) }));
  L1.push(VIG(0.55));
  return { camera: { z0: 1.0, z1: 1.06, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: L1 };
}
const IC = {
  island: G('scale(0.5)', corsica(0, 0, 0.8, '#5a7a4a')),
  star: path('M0,-36 L10,-10 L38,-10 L16,8 L24,36 L0,18 L-24,36 L-16,8 L-38,-10 L-10,-10 Z', '#3a2a20'),
  sword: G('rotate(45)', rect(-6, -46, 12, 70, '#9aa0a8') + rect(-22, 20, 44, 10, '#6b4a30') + rect(-5, 30, 10, 20, '#6b4a30')),
  hat: path('M-44,10 Q-22,-30 0,-26 Q22,-30 44,10 Q0,-6 -44,10 Z', '#16161a'),
  crown: G('scale(0.32)', crown(0, 0, 1)),
  globe: circ(0, 0, 34, '#4a7aa8') + path('M-20,-20 C0,-30 20,-10 10,10 C0,30 -20,20 -20,-20 Z', '#7aa65a'),
  snow: G('', [0, 60, 120].map(a => line(-30 * Math.cos(a * Math.PI / 180), -30 * Math.sin(a * Math.PI / 180), 30 * Math.cos(a * Math.PI / 180), 30 * Math.sin(a * Math.PI / 180), '#fff', 7)).join('')),
};


// ================= RICK =================
const R_ = (x, y, k = 1, e = {}) => C.rick(x, y, { k, ...e });
const RY = (x, y, k = 1, e = {}) => C.rick(x, y, { k, young: true, sweater: '#5a6a8a', sweaterS: '#4a5a7a', coat: '#2a2a2e', coatS: '#1e1e22', pants: '#3a3a44', ...e });
const RP = (x, y, k = 1, e = {}) => C.rick(x, y, { k, evil: true, expr: 'smug', coat: '#3a3a42', coatS: '#2a2a30', sweater: '#6a8a9a', sweaterS: '#5a7a8a', ...e });
const GUN = (x, y, k = 0.6, r = 0) => C.portalGun(x, y, k, r);
const GREEN = '#7ad84a';

// ---- environments ----
function space(seed = 3, planets = true) {
  let s = bg('#05060f', '#141a3a'); srand(seed);
  for (let i = 0; i < 220; i++) s += circ(R(0, W), R(0, H), R(0.8, 3), '#fff', `opacity="${R(0.3, 1).toFixed(2)}"`);
  if (planets) s += circ(1800, 260, 140, '#c96a8a') + ell(1800, 260, 230, 30, 'none', 'stroke="#e8a0c0" stroke-width="10" opacity="0.7"') + circ(300, 950, 260, '#3a6aa8') + circ(260, 900, 80, '#5a8ac8', 'opacity="0.6"') + circ(1100, 180, 40, '#e8d06a');
  return s;
}
function garage(dark = false) {
  let s = full(dark ? '#2a2c30' : '#7a7c80') + rect(0, 0, W, 90, dark ? '#1a1c20' : '#5a5c60');
  s += G('translate(300,0)', [...Array(3)].map((_, i) => rect(0, 220 + i * 170, 700, 16, '#5a4a3a') + [...Array(6)].map((_, j) => rect(30 + j * 110, 150 + i * 170, 70, 70, ['#9aa0a8', GREEN, '#c0392b', '#e0b030', '#6ab0e8', '#8a6a4a'][(i + j) % 6], 'rx="8"')).join('')).join(''));
  s += G('translate(1500,200)', rect(0, 0, 520, 380, '#3a3a40', 'rx="10"') + rect(20, 20, 480, 340, '#1a3a2a') + [...Array(6)].map((_, i) => rect(40, 50 + i * 50, 200 + (i % 3) * 80, 10, GREEN, 'opacity="0.7"')).join(''));
  s += rect(0, 880, W, 400, dark ? '#1e2024' : '#5a5c60') + rect(200, 760, 1100, 40, '#6a5a4a') + rect(240, 800, 30, 120, '#5a4a3a') + rect(1230, 800, 30, 120, '#5a4a3a');
  s += circ(1104, 60, 30, '#fff6c8') + `<g filter="url(#blur60)">${ell(1104, 200, 600, 300, '#fff6c8', `opacity="${dark ? 0.12 : 0.25}"`)}</g>`;
  return s;
}
function alienPlanet(seed = 5) {
  let s = bg('#3a1a5a', '#e07ab0') + circ(1700, 260, 110, '#f6e08a') + circ(1900, 380, 60, '#a8e0f0');
  s += path('M0,800 C400,700 800,820 1200,740 C1600,660 1900,780 2208,720 L2208,1242 L0,1242 Z', '#4ab08a') + path('M0,950 C600,880 1400,980 2208,920 L2208,1242 L0,1242 Z', '#2a8a6a');
  srand(seed); for (let i = 0; i < 9; i++) { const x = R(0, W), h = R(200, 420); s += rect(x - 10, 900 - h, 20, h, '#6a3a8a') + circ(x, 900 - h, R(50, 90), ['#f2d14a', '#e5533d', '#6ae8d8'][i % 3]); }
  return s;
}
function livingRoom() { return full('#d8c8a0') + rect(0, 860, W, 400, '#8a6a4a') + G('translate(1104,860)', rect(-500, -240, 1000, 240, '#6a8a5a', 'rx="40"') + rect(-520, -300, 1040, 110, '#5a7a4a', 'rx="40"')) + G('translate(300,400)', rect(0, 0, 300, 220, '#9fc3dc')) + G('translate(1700,380)', rect(0, 0, 300, 240, '#e8d6ae') + rect(20, 20, 260, 200, '#c97a3a', 'opacity="0.4"')); }
function citadel() { let s = space(9, false); s += G('translate(1104,700)', ell(0, 0, 700, 140, '#8a9aa8') + [...Array(14)].map((_, i) => { const x = -600 + i * 92, h = 200 + (i % 4) * 120; return rect(x, -h, 60, h, '#b8c8d8') + rect(x + 10, -h + 20, 40, 10, GREEN); }).join('') + rect(-60, -700, 120, 700, '#d8e4ec') + circ(0, -720, 80, '#d8e4ec') + ell(0, 120, 300, 260, '#6a7a88')); return s; }
function sciPrison() { let s = full('#1a2230') + rect(0, 900, W, 400, '#121820'); for (let i = 0; i < 6; i++) s += G(`translate(${120 + i * 340},150)`, rect(0, 0, 280, 700, '#2a3a50') + rect(20, 20, 240, 660, '#0e141c') + [...Array(6)].map((_, j) => rect(30 + j * 40, 20, 8, 660, '#6ab0e8', 'opacity="0.6"')).join('')); return s; }
function sewer() { return full('#2a2a1e') + path('M0,0 L2208,0 L2208,300 C1600,200 600,200 0,300 Z', '#3a3a2a') + rect(0, 900, W, 400, '#3a5a2a') + rect(0, 1000, W, 60, '#4a7a3a', 'opacity="0.6"') + [...Array(8)].map((_, i) => rect(i * 300, 300, 40, 600, '#4a4a3a')).join(''); }
function office() { return full('#c8b898') + rect(0, 900, W, 400, '#7a6a5a') + G('translate(400,300)', rect(0, 0, 300, 400, '#6a4a3a') + [...Array(4)].map((_, i) => rect(20, 30 + i * 90, 260, 60, ['#c0392b', '#2a5bd7', '#2e8b3e', '#d9a72e'][i])).join('')) + G('translate(1600,280)', rect(0, 0, 340, 260, '#e8e2d4') + circ(170, 130, 80, '#9ac0a8')); }
function ruins() { return bg('#2a1a14', '#6a3a2a') + path('M0,900 L300,500 L500,700 L700,420 L900,640 L1200,380 L1400,600 L1700,450 L2000,700 L2208,600 L2208,1242 L0,1242 Z', '#2a2420') + smoke(600, 400, 3, '#3a3030') + smoke(1600, 350, 3, '#3a3030') + rect(0, 950, W, 300, '#1a1410'); }
function stage() { return full('#120a1a') + [...Array(5)].map((_, i) => `<g filter="url(#blur14)">${path(`M${300 + i * 400},0 L${200 + i * 400},1000 L${500 + i * 400},1000 Z`, ['#e5533d', GREEN, '#6ab0e8', '#f2d14a', '#d84ad8'][i], 'opacity="0.35"')}</g>`).join('') + rect(0, 950, W, 300, '#2a1a2a'); }
function faceCard(drawHead, c1, c2, seed = 1, sc = 3.2, y = 640) { return { camera: { z0: 1.0, z1: 1.12, x0: 0, y0: 0, x1: 0, y1: -30 }, layers: [lay('bg', rbg(c1, c2) + embers(seed, 30), { z: 0.5 }), lay('face', G(`translate(1104,${y}) scale(${sc})`, drawHead), { z: 1.0 }), VIG(0.55)] }; }
function guitar(x, y, k, rot = 0, c = '#c0392b') { return G(`translate(${x},${y}) rotate(${rot}) scale(${k})`, ell(0, 60, 90, 110, c) + ell(0, -30, 70, 80, c) + circ(0, 20, 24, '#1a1a1a') + rect(-12, -330, 24, 280, '#5a3a20') + rect(-24, -380, 48, 60, '#3a2a1a')); }
function bombArt(x, y, k = 1) { return G(`translate(${x},${y}) scale(${k})`, circ(0, 0, 90, '#2a2a2e') + rect(-26, -120, 52, 40, '#4a4a50') + path('M0,-120 Q30,-170 60,-160', 'none', 'stroke="#8a6a4a" stroke-width="8"') + circ(64, -162, 14, '#f6a04b') + circ(-30, -30, 20, '#5a5a60', 'opacity="0.6"')); }
function laserBeam(x1, y1, x2, y2, c = GREEN) { return `<g filter="url(#blur6)">${line(x1, y1, x2, y2, c, 30, 'opacity="0.6"')}</g>` + line(x1, y1, x2, y2, '#efffe0', 8); }
function wantedRick(x, y, k = 1) { return G(`translate(${x},${y}) scale(${k})`, rect(-260, -340, 520, 680, '#efe4c6', 'filter="url(#shadow)"') + text(0, -260, 'SE BUSCA', 80, '#2a2a2a', ANTON) + rect(-200, -210, 400, 360, '#1a1a1a') + G('translate(0,-20) scale(1.1)', C.rickHead({ evil: true, expr: 'smug' })) + text(0, 240, 'RICK PRIME', 64, RED, ANTON)); }

const S = {};
// ===== hook =====
S.hook = () => ({ camera: { z0: 1.0, z1: 1.08, x0: 0, y0: 20, x1: 0, y1: -10 }, layers: [
  lay('bg', garage(), { z: 0.5 }),
  lay('portal', C.portal(1750, 600, 260), { z: 0.8, rotOsc: [1750, 600, 4, 3, 0], pulse: [1.2, 0.85, 1] }),
  lay('rick', R_(1000, 1230, 1.2, { expr: 'smug', ra: [80, 60], prop: GUN(130, -330, 0.75, -10) }), { z: 1.0 }),
  lay('lbl', label(480, 360, 'RICK', '(ese eres tú)', -6, 170), { fixed: true, ...pop(0.15, 480, 360, 0.4) }), VIG(0.45)] });
S.face_smug = () => faceCard(C.rickHead({ expr: 'smug' }), '#3aa86a', '#0a1a10', 2);
S.face_angry = () => faceCard(C.rickHead({ expr: 'angry' }), '#a83a2a', '#1a0805', 3);
S.face_sad = () => faceCard(C.rickHead({ expr: 'sad' }), '#3a4a6a', '#05080f', 4);
S.face_shock = () => faceCard(C.rickHead({ expr: 'shock' }), '#e0a03a', '#2a1404', 5);
S.face_drunk = () => faceCard(C.rickHead({ expr: 'drunk' }) + G('translate(110,60) rotate(20) scale(0.7)', C.flask(0, 0, 1)), '#6a5a3a', '#0f0a05', 6);
S.face_evil = () => faceCard(C.rickHead({ expr: 'smug', evil: true }), '#5a0a1a', '#050002', 7);
S.face_young = () => faceCard(C.rickHead({ expr: 'neutral', young: true }), '#5a6a9a', '#0a0c1a', 8);
S.face_side = () => faceCard(C.rickHead({ expr: 'side' }), '#4a6a5a', '#05100a', 9);
S.hook_list = () => todo('LISTA DE VIDA', [{ icon: IC.globe, txt: 'Viajar entre dimensiones' }, { icon: IC.star, txt: 'Ser un pepinillo' }, { icon: IC.sword, txt: 'Ser feliz' }], { appear: [0.05, 0.3, 0.6], checks: [[0, 0.2], [1, 0.45]], strikes: [[2, 0.85]] });
S.pickle_tease = () => ({ camera: { z0: 1.0, z1: 1.15, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [lay('bg', rbg('#8ac85a', '#1a3a0a'), { z: 0.5 }), lay('p', C.pickleRick(1104, 640, 1.4, -8), { z: 1.0, bob: [0, 10, 1.2, 3, 1104, 640] }), VIG(0.5)] });
S.title = () => ({ camera: { z0: 1.0, z1: 1.06, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('bg', space(3), { z: 0.4 }),
  lay('portal', C.portal(1104, 640, 420), { z: 0.7, rotOsc: [1104, 640, 6, 3, 0] }),
  lay('t', text(1104, 520, '¿Y SI NACIERAS', 140, '#fff', ANTON + ' letter-spacing="6" stroke="#05060f" stroke-width="12" paint-order="stroke"') + text(1104, 760, 'COMO RICK?', 240, YEL, ANTON + ' letter-spacing="6" stroke="#05060f" stroke-width="14" paint-order="stroke"'), { fixed: true, ...pop(0.05, 1104, 640, 0.6) }), VIG(0.55)] });

// ===== youth =====
S.ch_youth = () => ageCard('JUVENTUD', 'Capítulo 1: el genio', RY(1560, 1180, 0.95, { expr: 'smug' }));
S.genius_kid = () => ({ camera: { z0: 1.0, z1: 1.08, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('bg', garage(), { z: 0.5 }),
  lay('kids', [0, 1, 2].map(i => L.person(1300 + i * 220, 1200, { k: 0.8, hair: ['blond', 'dark', 'long'][i], expr: 'shock', outfit: { shirt: ['#c0392b', '#2e8b3e', '#d9a72e'][i], shirtS: '#3a2a2a', pants: '#3a3a4a', plain: true } })).join(''), { z: 0.9 }),
  lay('rick', RY(700, 1230, 1.1, { expr: 'smug', ra: [120, 30] }) + G('translate(860,620)', circ(0, 0, 60, '#6ab0e8') + [0, 60, 120].map(a => ell(0, 0, 120, 30, 'none', `stroke="${GREEN}" stroke-width="6" transform="rotate(${a})"`)).join('')), { z: 1.0 }),
  lay('q', text(1500, 450, '???', 120, YEL, ANTON), { fixed: true, ...pop(0.4, 1500, 450) }), VIG(0.45)] });
S.inventions = () => ({ camera: { z0: 1.0, z1: 1.1, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('bg', rbg('#2a4a5a', '#05080f'), { z: 0.5 }),
  lay('inv', G('translate(500,600)', circ(0, 0, 160, '#6ab0e8') + [0, 60, 120].map(a => ell(0, 0, 260, 60, 'none', `stroke="${GREEN}" stroke-width="10" transform="rotate(${a})"`)).join('')) + G('translate(1104,620)', rect(-150, -200, 300, 400, '#9aa0a8', 'rx="30"') + circ(0, -60, 60, '#e5533d') + rect(-100, 60, 200, 40, '#2a2a2e')) + G('translate(1700,600) rotate(-20)', C.portalGun(0, 0, 2)), { z: 1.0, ...pop(0.05, 1104, 620, 0.7) }),
  lay('bored', stamp(1104, 1050, 'ABURRIDO', -6, YEL, 100), { fixed: true, ...pop(0.6, 1104, 1050, 1.8) }), VIG(0.5)] });
S.flesh_curtains = () => ({ camera: { z0: 1.0, z1: 1.08, x0: -40, y0: 0, x1: 40, y1: 0 }, layers: [
  lay('bg', stage(), { z: 0.5 }),
  lay('band', C.squanchy(500, 1200, 1.0) + guitar(560, 900, 0.8, 30, '#2a5bd7') + RY(1104, 1230, 1.1, { expr: 'crazy', ra: [60, 80], la: [-40, -100] }) + guitar(1104, 880, 1.0, -30) + C.birdperson(1700, 1230, 1.0) + G('translate(1700,980)', rect(-120, -20, 240, 120, '#3a3a40') + circ(-60, 40, 30, '#9aa0a8') + circ(60, 40, 30, '#9aa0a8')), { z: 1.0, bob: [0, 10, 0.5, 0] }),
  lay('banner', G('translate(1104,180) rotate(-2)', rect(-560, -80, 1120, 160, '#1a1a1a') + text(0, 40, 'THE FLESH CURTAINS', 100, '#e5533d', ANTON)), { fixed: true, ...pop(0.2, 1104, 180) }), VIG(0.5)] });
S.guitar_cu = () => ({ camera: { z0: 1.0, z1: 1.15, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('bg', stage(), { z: 0.5 }),
  lay('g', guitar(1104, 760, 2.2, -35), { z: 1.0, bob: [6, 6, 0.3, 2, 1104, 760] }),
  lay('notes', text(600, 400, '♪', 160, YEL, 'font-family="DejaVu Sans"') + text(1600, 300, '♫', 160, '#e5533d', 'font-family="DejaVu Sans"'), { z: 1.1, move: [0, 60, 0, -80] }), VIG(0.55)] });
S.rebellion = () => ({ camera: { z0: 1.0, z1: 1.08, x0: 40, y0: 0, x1: -40, y1: 0 }, layers: [
  lay('bg', alienPlanet(5), { z: 0.5 }),
  lay('fed', [0, 1, 2, 3].map(i => L.person(1350 + i * 200, 1180, { k: 0.75, hair: 'cap', hairColor: '#e8e8e8', expr: 'focus', flip: true, outfit: { shirt: '#e8e8f0', shirtS: '#c8c8d8', pants: '#2a2a3a', plain: true }, ra: [90, 0] })).join(''), { z: 0.9 }),
  lay('reb', RY(500, 1230, 1.0, { expr: 'crazy', ra: [90, 0] }) + C.birdperson(850, 1230, 1.0, { ra: [90, 0] }), { z: 1.0 }),
  lay('lasers', laserBeam(620, 790, 1300, 820) + laserBeam(980, 780, 1500, 800, '#e5533d'), { z: 1.0, pulse: [0.3, 0, 1] }),
  lay('l', sticker(1700, 250, 'FEDERACIÓN GALÁCTICA', 56, '#e8e8f0', INK, 3), { fixed: true, ...pop(0.2, 1700, 250) }), VIG(0.45)] });
S.space_battle = () => ({ camera: { z0: 1.0, z1: 1.1, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('bg', space(11), { z: 0.4 }),
  lay('ships', [0, 1, 2].map(i => G(`translate(${400 + i * 300},${700 - i * 120}) rotate(-15)`, ell(0, 0, 140, 40, '#c8d0d8') + ell(30, -10, 50, 20, GREEN))).join(''), { z: 0.9, move: [-200, 100, 600, -150], ease: 'lin' }),
  lay('boom', smoke(1600, 500, 2, '#f6a04b') + smoke(1700, 560, 1.4, '#f2d14a'), { z: 0.8, ...fadeIn(0.4, 0.1), pulse: [0.4, 0.7, 1] }), VIG(0.5)] });
S.birdperson = () => ({ camera: { z0: 1.0, z1: 1.1, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('bg', rbg('#8a6a4a', '#140c05') + embers(8, 30), { z: 0.5 }),
  lay('pair', RY(800, 1230, 1.1, { expr: 'smug', la: [-40, -20] }) + C.birdperson(1400, 1230, 1.15), { z: 1.0 }),
  lay('l', label(1400, 220, 'BIRDPERSON', '(tu mejor amigo)', 4, 110), { fixed: true, ...pop(0.1, 1400, 220) }), VIG(0.55)] });
S.brothers_photo = () => ({ camera: { z0: 1.0, z1: 1.12, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('bg', warmBg(12), { z: 0.5 }),
  lay('photo', G('translate(1104,600) rotate(-3)', rect(-440, -400, 880, 800, '#000', 'opacity="0.35" filter="url(#blur14)"') + rect(-450, -410, 900, 820, '#f7f3ea') + rect(-410, -370, 820, 660, '#c9a86a') + G('translate(-220,250) scale(0.55)', C.rick(0, 0, { young: true, expr: 'smug', sweater: '#5a6a8a', coat: '#2a2a2e', coatS: '#1e1e22', pants: '#3a3a44' })) + G('translate(200,250) scale(0.55)', C.birdperson(0, 0, 1)) + text(0, 370, 'HERMANOS', 50, INK, ANTON)), { z: 1.0, ...pop(0.02, 1104, 600, 0.8) }), VIG(0.6)] });

// ===== family =====
S.ch_family = () => ageCard('LA FAMILIA', 'Capítulo 2: Diane y Beth', R_(1560, 1180, 0.95, { expr: 'neutral', young: true }));
S.diane = () => ({ camera: { z0: 1.0, z1: 1.1, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('bg', rbg('#c97a8a', '#2a0e14') + glow(1104, 600, 700, 400, '#f6a0b0', 0.25), { z: 0.5 }),
  lay('pair', R_(850, 1230, 1.15, { expr: 'smug', young: true, ra: [40, 20] }) + C.DIANE(1350, 1200, 1.2), { z: 1.0 }),
  lay('h', [...Array(5)].map((_, i) => G(`translate(${900 + i * 100},${300 + (i % 2) * 60}) scale(${0.6 + (i % 3) * 0.2})`, path('M0,30 C-60,-20 -40,-80 0,-50 C40,-80 60,-20 0,30 Z', '#e5533d'))).join(''), { z: 1.1, move: [0, 60, 0, -60], ...fadeIn(0.2) }),
  lay('l', label(1350, 220, 'DIANE', '', 4, 110), { fixed: true, ...pop(0.1, 1350, 220) }), VIG(0.55)] });
S.baby_beth = () => ({ camera: { z0: 1.0, z1: 1.12, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('bg', rbg('#e8c890', '#4a2a10'), { z: 0.5 }),
  lay('fam', R_(700, 1230, 1.1, { expr: 'smug', young: true }) + C.DIANE(1500, 1200, 1.1) + C.BETH_KID(1104, 1210, 1.2), { z: 1.0 }),
  lay('l', label(1104, 230, 'BETH', '(tu hija)', -3, 110), { fixed: true, ...pop(0.3, 1104, 230) }), VIG(0.5)] });
S.normal_life = () => ({ camera: { z0: 1.0, z1: 1.08, x0: -40, y0: 0, x1: 40, y1: 0 }, layers: [
  lay('bg', garage(), { z: 0.5 }),
  lay('fam', R_(800, 1230, 1.1, { expr: 'smug', young: true, ra: [80, 70] }) + C.BETH_KID(1250, 1210, 1.1, { la: [-150, 0] }), { z: 1.0 }),
  lay('st', stamp(1650, 300, 'FELIZ', -6, '#2e8b3e', 110), { fixed: true, ...pop(0.6, 1650, 300, 1.8) }), VIG(0.45)] });
S.garage_happy = () => ({ camera: { z0: 1.0, z1: 1.12, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('bg', rbg('#f6d79b', '#6a4a20'), { z: 0.5 }),
  lay('photo', G('translate(1104,600) rotate(2)', rect(-460, -380, 920, 760, '#f7f3ea', 'filter="url(#shadow)"') + rect(-420, -340, 840, 620, '#a8d0e8') + G('translate(-160,240) scale(0.5)', C.rick(0, 0, { young: true, expr: 'smug' })) + G('translate(60,240) scale(0.5)', C.DIANE(0, 0, 1)) + G('translate(240,240) scale(0.5)', C.BETH_KID(0, 0, 1))), { z: 1.0 }), VIG(0.6)] });
S.portal_offer = () => ({ camera: { z0: 1.0, z1: 1.12, x0: 0, y0: 0, x1: 60, y1: 0 }, layers: [
  lay('bg', garage(true), { z: 0.5 }),
  lay('portal', C.portal(1600, 640, 300), { z: 0.8, rotOsc: [1600, 640, 6, 2, 0], scale: [1600, 640, 0.1, 1, 0.0, 0.25], ease: 'out' }),
  lay('prime', RP(1600, 1230, 1.1, { expr: 'smug' }), { z: 0.85, ...fadeIn(0.35, 0.15) }),
  lay('rick', R_(600, 1230, 1.1, { expr: 'shock', young: true }), { z: 1.0 }), VIG(0.6)] });
S.prime_reveal = () => faceCard(C.rickHead({ evil: true, expr: 'smug' }), '#3aa83a', '#020802', 13);
S.refuse = () => ({ camera: { z0: 1.0, z1: 1.08, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('bg', garage(true) + C.portal(1700, 640, 280), { z: 0.5 }),
  lay('pair', R_(650, 1230, 1.15, { expr: 'angry', young: true, ra: [100, 0] }) + RP(1550, 1230, 1.1, { expr: 'smug', la: [-60, -40], prop: GUN(-120, -320, 0.7, 180) }), { z: 1.0 }),
  lay('bub', G('translate(650,280)', ell(0, 0, 360, 110, '#f4f1e8') + path('M-40,100 L0,170 L40,100 Z', '#f4f1e8') + text(0, 20, '"TENGO UNA FAMILIA"', 50, INK, ANTON)), { fixed: true, ...pop(0.55, 650, 280) }), VIG(0.6)] });
S.bomb = () => ({ camera: { z0: 1.0, z1: 1.1, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('bg', garage(true), { z: 0.5 }),
  lay('portal', C.portal(1104, 160, 220, 1).replace('scale(1)', 'scale(1,0.4)'), { z: 0.8 }),
  lay('bomb', bombArt(1104, 0, 1.4), { z: 0.9, move: [0, 200, 0, 800], ease: 'in' }), VIG(0.6)] });
S.explosion = () => ({ camera: { z0: 1.1, z1: 1.0, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('bg', full('#1a0a05'), { z: 0.5 }),
  lay('boom', `<g filter="url(#blur14)">${circ(1104, 640, 700, '#f6a04b')}${circ(1104, 640, 450, '#f2d14a')}${circ(1104, 640, 200, '#fff6d0')}</g>`, { z: 1.0, scale: [1104, 640, 0.2, 1.2, 0, 0.5], ease: 'out' }),
  lay('flash', full('#fff'), { fixed: true, fade: [0, 0.1, 0.9, 0] }), VIG(0.4)] });
S.loss = () => ({ camera: { z0: 1.0, z1: 1.1, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('bg', ruins(), { z: 0.5 }),
  lay('rick', R_(1104, 1230, 1.15, { expr: 'sad', young: true, la: [-20, -130], ra: [20, 130] }), { z: 1.0 }),
  lay('rain', (() => { srand(4); let s = ''; for (let i = 0; i < 80; i++) s += circ(R(0, W), R(0, H), R(2, 5), '#8a7a6a', 'opacity="0.6"'); return s; })(), { z: 1.2, move: [0, -100, 30, 100], ease: 'lin' }), VIG(0.7)] });
S.loss_cu = () => ({ camera: { z0: 1.0, z1: 1.15, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('bg', ruins() + full('#000" opacity="0.5'), { z: 0.5 }),
  lay('photo', G('translate(1104,640) rotate(-6)', rect(-300, -220, 600, 440, '#e8e2d4') + rect(-270, -190, 540, 330, '#8a7a6a') + G('translate(-60,130) scale(0.32)', C.DIANE(0, 0, 1)) + G('translate(90,130) scale(0.32)', C.BETH_KID(0, 0, 1)) + path('M-300,-220 L-100,0 L-300,220 Z', '#1a1410', 'opacity="0.7"')), { z: 1.0 }), VIG(0.7)] });

// ===== revenge =====
S.ch_revenge = () => ageCard('LA VENGANZA', 'Capítulo 3: Rick Prime', R_(1560, 1180, 0.95, { expr: 'angry', prop: GUN(130, -330, 0.7, -10) }));
S.squalor = () => ({ camera: { z0: 1.0, z1: 1.1, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('bg', ruins(), { z: 0.5 }),
  lay('bottles', [...Array(12)].map((_, i) => G(`translate(${200 + i * 160},${1150 - (i % 3) * 20}) rotate(${(i * 37) % 90 - 45})`, rect(-20, -70, 40, 110, '#5a8a4a', 'rx="10" opacity="0.85"') + rect(-8, -100, 16, 34, '#5a8a4a'))).join(''), { z: 1.1 }),
  lay('rick', R_(1104, 1230, 1.1, { expr: 'drunk', young: true, prop: C.flask(130, -300, 0.7, 20) }), { z: 1.0, bob: [6, 0, 2, 2, 1104, 900] }), VIG(0.7)] });
S.build_gun = () => ({ camera: { z0: 1.0, z1: 1.1, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('bg', garage(true), { z: 0.5 }),
  lay('rick', R_(700, 1230, 1.15, { expr: 'angry', ra: [70, 60], la: [-40, -70] }), { z: 1.0 }),
  lay('gun', GUN(1200, 760, 1.6, -10), { z: 1.0, ...pop(0.3, 1200, 760, 0.3) }),
  lay('sparks', gunFlashes(10, 1100, 1350, 650, 850, 3), { z: 1.0, pulse: [0.2, 0, 1] }), VIG(0.6)] });
S.gun_click = () => ({ camera: { z0: 1.0, z1: 1.2, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('bg', rbg('#2a5a2a', '#020802'), { z: 0.5 }),
  lay('gun', GUN(1104, 640, 4.2, -8), { z: 1.0 }),
  lay('glow', `<g filter="url(#blur30)">${circ(980, 500, 160, GREEN)}</g>`, { z: 1.0, pulse: [0.6, 0.3, 1] }),
  lay('click', text(1600, 360, '¡CLIC!', 110, YEL, ANTON + ' stroke="#05060f" stroke-width="10" paint-order="stroke"'), { fixed: true, ...pop(0.4, 1600, 360, 0.4) }), VIG(0.6)] });
S.prime_wanted = () => ({ camera: { z0: 1.0, z1: 1.12, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('bg', garage(true), { z: 0.5 }), lay('w', wantedRick(1104, 640, 1.4), { z: 1.0, ...pop(0.02, 1104, 640, 0.7) }), VIG(0.6)] });
S.hunting = () => ({ camera: { z0: 1.0, z1: 1.08, x0: 60, y0: 0, x1: -60, y1: 0 }, layers: [
  lay('bg', alienPlanet(17), { z: 0.5 }),
  lay('portal', C.portal(300, 700, 220), { z: 0.8, rotOsc: [300, 700, 6, 2, 0] }),
  lay('rick', R_(1104, 1230, 1.1, { expr: 'angry', ra: [90, 0], prop: GUN(150, -330, 0.7, 0) }), { z: 1.0, move: [-500, 0, 100, 0], moveT: [0, 0.4], ease: 'out' }),
  lay('other', R_(1800, 1230, 1.0, { expr: 'shock', flip: true, coat: '#e8d8a8' }), { z: 0.95 }),
  lay('laser', laserBeam(1300, 800, 1750, 820), { z: 1.0, fade: [0.6, 0.63, 0, 1] }), VIG(0.45)] });
S.many_dead = () => ({ camera: { z0: 1.0, z1: 1.08, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('bg', warmBg(19), { z: 0.5 }),
  lay('tally', [...Array(6)].map((_, r) => [...Array(10)].map((_, c) => G(`translate(${300 + c * 165},${180 + r * 160}) scale(0.45)`, C.rickHead({ expr: 'shock', hairC: ['#aad4e0', '#e0c0a0', '#c0e0a0', '#e0a0c0'][(r + c) % 4] }) + line(-70, -70, 70, 70, RED, 14) + line(70, -70, -70, 70, RED, 14))).join('')).join(''), { z: 1.0, reveal: [0, W, 0.05, 0.8] }), VIG(0.55)] });
S.portal_jump = () => ({ camera: { z0: 1.0, z1: 1.4, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('bg', space(21, false), { z: 0.4 }),
  lay('p', C.portal(1104, 640, 420), { z: 1.0, rotOsc: [1104, 640, 12, 1.5, 0] }),
  lay('rick', R_(1104, 900, 0.5, { expr: 'smug', la: [-150, 0], ra: [150, 0] }), { z: 1.0, scale: [1104, 700, 1, 0.1, 0.3, 0.9], ease: 'in' }), VIG(0.5)] });
S.many_ricks = () => ({ camera: { z0: 1.0, z1: 1.08, x0: -60, y0: 0, x1: 60, y1: 0 }, layers: [
  lay('bg', citadel(), { z: 0.4 }),
  lay('ricks', [...Array(10)].map((_, i) => R_(150 + i * 210, 1230 - (i % 2) * 30, 0.7, { expr: ['smug', 'angry', 'shock', 'drunk'][i % 4], coat: ['#f4f6f6', '#e8d8a8', '#d8e8f8', '#f4f6f6', '#c8c8c8'][i % 5], sweater: ['#9fd0e4', '#e8a0a0', '#a0e8a0', '#9fd0e4', '#d0a0e8'][i % 5] })).join(''), { z: 1.0 }),
  lay('n', sticker(1104, 200, '∞ RICKS', 90, YEL, INK), { fixed: true, ...pop(0.1, 1104, 200) }), VIG(0.45)] });
S.citadel = () => ({ camera: { z0: 1.0, z1: 1.12, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('bg', citadel(), { z: 0.6 }),
  lay('l', label(1104, 220, 'LA CIUDADELA', '(una ciudad de Ricks)', -3, 120), { fixed: true, ...pop(0.1, 1104, 220) }),
  lay('you', R_(1800, 1230, 0.8, { expr: 'sad', back: false }), { z: 1.0, ...fadeIn(0.5) }), VIG(0.5)] });
S.todo1 = () => todo('LISTA DE TAREAS', [{ icon: IC.sword, txt: 'Encontrar a Rick Prime', sub: '(pendiente)' }, { icon: IC.star, txt: 'Recuperar a tu familia' }, { icon: IC.globe, txt: 'Ser feliz' }], { appear: [0.02, 0.3, 0.6], strikes: [[1, 0.45], [2, 0.8]] });
S.give_up = () => ({ camera: { z0: 1.0, z1: 1.1, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('bg', space(23), { z: 0.4 }),
  lay('rick', R_(1104, 1230, 1.15, { expr: 'sad', la: [-20, -10], ra: [20, 10] }), { z: 1.0 }),
  lay('gun', GUN(1350, 1180, 0.8, 80), { z: 1.0, move: [-150, -400, 0, 0], moveT: [0.1, 0.4], ease: 'in' }),
  lay('st', stamp(1104, 250, 'TE RINDES', -6, '#9aa0a8', 100), { fixed: true, ...pop(0.5, 1104, 250, 1.8) }), VIG(0.6)] });
S.dimension_search = () => ({ camera: { z0: 1.0, z1: 1.08, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('bg', space(25, false), { z: 0.4 }),
  lay('portals', [...Array(8)].map((_, i) => G(`translate(${250 + (i % 4) * 560},${350 + Math.floor(i / 4) * 520})`, C.portal(0, 0, 150) + G('translate(0,90) scale(0.32)', C.BETH(0, 0, 1, { hairColor: ['#e0b070', '#2a1a10', '#d8642a', '#e0b070'][i % 4] })))).join(''), { z: 1.0, rotOsc: [1104, 640, 2, 4, 0] }),
  lay('one', circ(1370, 870, 200, 'none', `stroke="${YEL}" stroke-width="14"`), { z: 1.0, ...pop(0.65, 1370, 870, 1.4) }), VIG(0.5)] });
S.beth_window = () => ({ camera: { z0: 1.0, z1: 1.12, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('bg', livingRoom(), { z: 0.5 }),
  lay('b', C.BETH(1104, 1220, 1.2, { expr: 'sad', la: [-30, -110] }), { z: 1.0 }),
  lay('l', sticker(1104, 200, '20 AÑOS SIN SU PADRE', 64, CREAM, INK), { fixed: true, ...pop(0.2, 1104, 200) }), VIG(0.5)] });

// ===== age 70 =====
S.ch_age70 = () => ageCard(70, 'Capítulo 4: los Smith', R_(1560, 1180, 0.95, { expr: 'smug', prop: C.flask(130, -330, 0.6, 15) }));
S.knock_door = () => ({ camera: { z0: 1.0, z1: 1.1, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('bg', bg('#7ab0d8', '#d8e8c0') + G('translate(1104,900)', rect(-600, -500, 1200, 500, '#e8d8b8') + path('M-660,-500 L0,-760 L660,-500 Z', '#8a5a4a') + rect(-90, -260, 180, 260, '#6a3a2a') + rect(-480, -400, 220, 160, '#9fc3dc') + rect(260, -400, 220, 160, '#9fc3dc')) + rect(0, 900, W, 400, '#7aa65a'), { z: 0.5 }),
  lay('rick', R_(1104, 1230, 0.95, { expr: 'smug', back: true, ra: [150, 20] }), { z: 1.0 }),
  lay('k', text(1350, 650, 'TOC TOC', 90, YEL, ANTON + ' stroke="#05060f" stroke-width="8" paint-order="stroke"'), { fixed: true, ...pop(0.2, 1350, 650) }), VIG(0.4)] });
S.beth_shock = () => ({ camera: { z0: 1.0, z1: 1.12, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('bg', rbg('#d8c8a0', '#3a2a14'), { z: 0.5 }),
  lay('b', C.BETH(800, 1220, 1.3, { expr: 'shock', la: [-150, -20], ra: [150, 20] }) + R_(1500, 1230, 1.2, { expr: 'smug', la: [-60, -40] }), { z: 1.0 }),
  lay('l', label(800, 230, '¿¿PAPÁ??', '', -4, 130), { fixed: true, ...pop(0.2, 800, 230) }), VIG(0.5)] });
S.garage_move = () => ({ camera: { z0: 1.0, z1: 1.08, x0: -40, y0: 0, x1: 40, y1: 0 }, layers: [
  lay('bg', garage(), { z: 0.5 }),
  lay('boxes', [...Array(5)].map((_, i) => rect(300 + i * 180, 1000 - (i % 2) * 80, 160, 140, '#a87a4a', 'rx="6"')).join(''), { z: 0.9, ...pop(0.1, 700, 1000, 0.5) }),
  lay('rick', R_(1600, 1230, 1.1, { expr: 'smug', ra: [150, 30] }), { z: 1.0 }),
  lay('l', sticker(1104, 200, 'TU NUEVO HOGAR: EL GARAJE', 60, CREAM, INK), { fixed: true, ...pop(0.3, 1104, 200) }), VIG(0.45)] });
S.family_smith = () => ({ camera: { z0: 1.0, z1: 1.06, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('bg', livingRoom(), { z: 0.5 }),
  lay('fam', C.BETH(450, 1220, 1.1) + C.JERRY(850, 1220, 1.1) + C.SUMMER(1250, 1220, 1.05) + C.MORTY(1600, 1220, 1.15) + R_(1950, 1230, 1.0, { expr: 'smug' }), { z: 1.0 }),
  lay('l1', sticker(450, 200, 'BETH: CIRUJANA DE CABALLOS', 40, CREAM, INK, -3), { fixed: true, ...pop(0.1, 450, 200) }),
  lay('l2', sticker(900, 330, 'JERRY: INÚTIL', 46, RED, '#fff', 3), { fixed: true, ...pop(0.35, 900, 330) }),
  lay('l3', sticker(1300, 200, 'SUMMER', 46, CREAM, INK, -2), { fixed: true, ...pop(0.6, 1300, 200) }),
  lay('l4', sticker(1650, 330, 'MORTY', 56, YEL, INK, 3), { fixed: true, ...pop(0.8, 1650, 330) }), VIG(0.4)] });
S.jerry_cu = () => faceCard(G('translate(0,580) scale(1)', L.person(0, 0, { k: 1, hair: 'dark', hairColor: '#7a5a3a', expr: 'shock', outfit: { shirt: '#a8c890', shirtS: '#98b880', pants: '#5a5a6a', plain: true } })), '#a8c890', '#1a2a10', 31, 1.4, 600);
S.morty = () => ({ camera: { z0: 1.0, z1: 1.1, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('bg', garage(), { z: 0.5 }),
  lay('m', C.MORTY(800, 1230, 1.4, { expr: 'shock' }), { z: 1.0, bob: [4, 0, 0.25, 1.5, 800, 900] }),
  lay('r', R_(1500, 1230, 1.1, { expr: 'smug', la: [-110, -30] }), { z: 1.0 }),
  lay('l', label(800, 250, 'MORTY', '(14 años)', -4, 130), { fixed: true, ...pop(0.1, 800, 250) }),
  lay('st', stamp(1500, 300, 'COMPAÑERO PERFECTO', 6, '#2e8b3e', 60), { fixed: true, ...pop(0.7, 1500, 300, 1.8) }), VIG(0.45)] });
S.morty_face = () => faceCard(G('translate(0,560) scale(1)', C.MORTY(0, 0, 1.3, { expr: 'shock' })), '#f2d14a', '#2a2004', 33, 1.3, 560);
S.adventures = () => ({ camera: { z0: 1.0, z1: 1.08, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('bg', alienPlanet(35), { z: 0.5 }),
  lay('portal', C.portal(300, 700, 240), { z: 0.8, rotOsc: [300, 700, 6, 2, 0] }),
  lay('pair', R_(1000, 1230, 1.1, { expr: 'smug', ra: [120, 20], prop: GUN(150, -360, 0.7, -20) }) + C.MORTY(1400, 1230, 1.1, { expr: 'shock' }), { z: 1.0, move: [-400, 0, 0, 0], moveT: [0, 0.35], ease: 'out' }),
  lay('alien', G('translate(1900,1100)', ell(0, -150, 120, 160, '#6ae8a8') + circ(-40, -220, 26, '#fff') + circ(40, -220, 26, '#fff') + circ(-40, -220, 10, '#111') + circ(40, -220, 10, '#111') + path('M-20,-340 L-60,-440 M20,-340 L60,-440', 'none', 'stroke="#6ae8a8" stroke-width="12"')), { z: 0.95, bob: [0, 10, 1.4, 0] }), VIG(0.4)] });
S.ride = () => ({ camera: { z0: 1.0, z1: 1.08, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('bg', space(37), { z: 0.3, shimmer: [60, 6] }),
  lay('ship', G('translate(1104,700)', ell(0, 60, 420, 110, '#b8c0c8') + ell(0, -10, 260, 120, '#9fd0e4', 'opacity="0.6"') + rect(-380, 90, 120, 40, '#e5533d') + rect(260, 90, 120, 40, '#e5533d')) + G('translate(1000,690) scale(0.4)', C.rickHead({ expr: 'smug' })) + G('translate(1210,720) scale(0.32)', L.person(0, 460, { k: 0.78, headK: 1.3, hair: 'dark', hairColor: '#6a4a2a', expr: 'shock', outfit: { shirt: '#f2d14a', shirtS: '#d8b83a', pants: '#3a5a9a', plain: true } })), { z: 1.0, bob: [0, 16, 1.6, 2, 1104, 700] }), VIG(0.5)] });
S.flask = () => ({ camera: { z0: 1.0, z1: 1.1, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('bg', garage(), { z: 0.5 }),
  lay('rick', R_(1104, 1230, 1.2, { expr: 'drunk', ra: [160, 60], prop: C.flask(120, -720, 0.7, 150) }), { z: 1.0 }),
  lay('tags', sticker(450, 300, 'BEBE', 60, CREAM, INK, -5) + sticker(1750, 300, 'INSULTA', 60, CREAM, INK, 4) + sticker(1750, 600, 'PASA DE TODO', 50, CREAM, INK, -3), { fixed: true, ...pop(0.2, 1104, 400, 0.7) }), VIG(0.45)] });
S.burp = () => ({ camera: { z0: 1.0, z1: 1.2, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('bg', rbg('#5aa84a', '#0a1a05'), { z: 0.5 }),
  lay('face', G('translate(900,640) scale(3)', C.rickHead({ expr: 'drunk' })), { z: 1.0, bob: [0, 10, 0.3, 2, 900, 640] }),
  lay('b', text(1650, 640, 'BUUURP', 170, YEL, ANTON + ' stroke="#05060f" stroke-width="14" paint-order="stroke" transform="rotate(-10 1650 640)"'), { fixed: true, ...pop(0.2, 1650, 640, 0.3) }), VIG(0.55)] });
S.meeseeks = () => ({ camera: { z0: 1.0, z1: 1.08, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('bg', livingRoom(), { z: 0.5 }),
  lay('box', G('translate(500,1100)', rect(-160, -200, 320, 200, '#4a90d8', 'rx="20"') + circ(0, -100, 40, '#e8e8f0')), { z: 0.9 }),
  lay('m', C.meeseeks(1000, 1230, 1.3) + C.meeseeks(1400, 1230, 1.2) + C.meeseeks(1800, 1230, 1.25), { z: 1.0, ...pop(0.15, 1400, 900, 0.5), bob: [0, 10, 0.8, 0] }),
  lay('l', sticker(1400, 200, '¡HOLA! ¡SOY MR. MEESEEKS!', 56, '#6ab0e8', '#fff'), { fixed: true, ...pop(0.3, 1400, 200) }), VIG(0.4)] });
S.dream = () => ({ camera: { z0: 1.0, z1: 1.15, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('bg', rbg('#8a6ad8', '#0a0520') + [...Array(6)].map((_, i) => circ(1104, 640, 150 + i * 120, 'none', 'stroke="#c8b0f8" stroke-width="6" opacity="0.4"')).join(''), { z: 0.5, rotOsc: [1104, 640, 6, 6, 0] }),
  lay('head', G('translate(1104,640) scale(2.2)', C.rickHead({ expr: 'side' })), { z: 1.0 }),
  lay('l', sticker(1104, 1100, 'METERSE EN LOS SUEÑOS', 60, CREAM, INK), { fixed: true, ...pop(0.3, 1104, 1100) }), VIG(0.55)] });
S.cronenberg_potion = () => ({ camera: { z0: 1.0, z1: 1.1, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('bg', garage(), { z: 0.5 }),
  lay('vial', G('translate(1104,600)', path('M-60,-200 L60,-200 L60,-60 L160,180 L-160,180 L-60,-60 Z', '#e8f0f0', 'opacity="0.7"') + path('M-120,80 L120,80 L160,180 L-160,180 Z', '#e85aa8') + text(0, 150, '♥', 60, '#fff', 'font-family="DejaVu Sans"')), { z: 1.0, ...pop(0.05, 1104, 600, 0.5), bob: [0, 10, 1, 3, 1104, 600] }),
  lay('l', sticker(1104, 200, 'POCIÓN DE AMOR', 70, '#e85aa8', '#fff'), { fixed: true, ...pop(0.2, 1104, 200) }), VIG(0.5)] });
function cronen(x, y, k = 1, seed = 1) { srand(seed); let s = ''; for (let i = 0; i < 7; i++) s += ell(R(-120, 120), R(-400, -40), R(50, 110), R(40, 90), ['#e8b898', '#d89a80', '#c88a70'][i % 3]); for (let i = 0; i < 5; i++) s += circ(R(-100, 100), R(-420, -100), R(8, 18), '#fff') ; return G(`translate(${x},${y}) scale(${k})`, s + rect(-40, -60, 30, 60, '#c88a70') + rect(10, -60, 30, 60, '#c88a70')); }
S.cronenberg_world = () => ({ camera: { z0: 1.0, z1: 1.08, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('bg', bg('#6a3a3a', '#d89a7a') + path('M0,900 C600,860 1400,920 2208,880 L2208,1242 L0,1242 Z', '#6a4a3a'), { z: 0.5 }),
  lay('crowd', [...Array(8)].map((_, i) => cronen(150 + i * 270, 1180, 1 + (i % 3) * 0.2, i + 3)).join(''), { z: 1.0, bob: [6, 8, 0.7, 2, 1104, 1000] }),
  lay('st', stamp(1104, 250, 'UPS', -8, RED, 160), { fixed: true, ...pop(0.6, 1104, 250, 1.8) }), VIG(0.5)] });
S.bury = () => ({ camera: { z0: 1.0, z1: 1.08, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('bg', bg('#f2a06a', '#f6e0b0') + rect(0, 860, W, 400, '#6a9a4a') + path('M700,1000 L1500,1000 L1450,1150 L750,1150 Z', '#5a3a24'), { z: 0.5 }),
  lay('bodies', G('translate(900,1080) rotate(-90) scale(0.4)', C.rick(0, 0, { expr: 'shock' })) + G('translate(1250,1090) rotate(-90) scale(0.35)', C.MORTY(0, 0, 1.2, { expr: 'shock' })), { z: 0.9 }),
  lay('pair', R_(400, 1230, 1.0, { expr: 'smug', ra: [150, 30] }) + C.MORTY(1800, 1230, 1.1, { expr: 'shock' }), { z: 1.0 }),
  lay('shov', G('translate(560,700) rotate(30)', rect(-8, -250, 16, 400, '#8a6a4a') + path('M-40,150 L40,150 L30,260 L-30,260 Z', '#9aa0a8')), { z: 1.0, rot: [560, 900, 0, 30], ease: 'io' }), VIG(0.45)] });
S.bury_cu = () => ({ camera: { z0: 1.0, z1: 1.2, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('bg', rbg('#6a9a4a', '#0a1405'), { z: 0.5 }),
  lay('hand', G('translate(1104,700)', rect(-80, -40, 160, 400, '#3a5a9a') + ell(0, -60, 80, 60, '#f2d0b0')) + rect(0, 900, W, 400, '#5a3a24'), { z: 1.0 }),
  lay('dirt', (() => { srand(4); let s = ''; for (let i = 0; i < 40; i++) s += circ(R(700, 1500), R(200, 700), R(8, 20), '#6a4a2a'); return s; })(), { z: 1.1, move: [0, -300, 0, 600], ease: 'in' }), VIG(0.6)] });
S.morty_trauma = () => ({ camera: { z0: 1.0, z1: 1.12, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('bg', livingRoom() + full('#0a0a1a" opacity="0.4'), { z: 0.5 }),
  lay('m', C.MORTY(800, 1230, 1.4, { expr: 'shock', la: [-30, -110], ra: [30, 110] }), { z: 1.0, bob: [4, 0, 0.15, 0] }),
  lay('r', R_(1550, 1230, 1.1, { expr: 'side', la: [-120, 40], ra: [120, -40] }), { z: 1.0 }),
  lay('shrug', sticker(1550, 250, '¯\\_(ツ)_/¯', 70, CREAM, INK), { fixed: true, ...pop(0.6, 1550, 250) }), VIG(0.55)] });
S.wubba = () => ({ camera: { z0: 1.0, z1: 1.1, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('bg', stage(), { z: 0.5 }),
  lay('t', text(1104, 520, 'WUBBA LUBBA', 200, YEL, ANTON + ' stroke="#05060f" stroke-width="14" paint-order="stroke"') + text(1104, 760, 'DUB DUB!', 220, GREEN, ANTON + ' stroke="#05060f" stroke-width="14" paint-order="stroke"'), { fixed: true, ...pop(0.02, 1104, 640, 0.5), bob: [0, 8, 0.6, 2, 1104, 640] }), VIG(0.5)] });
S.wubba_meaning = () => ({ camera: { z0: 1.0, z1: 1.08, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('bg', rbg('#3a4a6a', '#05080f'), { z: 0.5 }),
  lay('bp', C.birdperson(450, 1230, 1.2), { z: 1.0 }),
  lay('card', parchment(1300, 620, 1300, 600, -2) + G('rotate(-2 1300 620)', text(1300, 480, 'TRADUCCIÓN:', 60, '#7a4a2a', SERIF) + text(1300, 640, '"Estoy sufriendo mucho,', 70, INK, `font-family="Liberation Serif" font-style="italic"`) + text(1300, 740, 'por favor, ayúdame"', 70, INK, `font-family="Liberation Serif" font-style="italic"`)), { fixed: true, ...pop(0.3, 1300, 620, 0.7) }), VIG(0.6)] });

// ===== pickle =====
S.ch_pickle = () => ageCard('PICKLE RICK', 'Capítulo 5: el pepinillo', C.pickleRick(1560, 820, 0.9));
S.pickle = () => ({ camera: { z0: 1.0, z1: 1.08, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('bg', garage(), { z: 0.5 }),
  lay('p', C.pickleRick(1104, 760, 1.1, 0), { z: 1.0, ...pop(0.3, 1104, 760, 0.1) }),
  lay('l', label(1104, 200, '¡PICKLE RICK!', '', -4, 150), { fixed: true, ...pop(0.6, 1104, 200) }), VIG(0.45)] });
S.pickle_cu = () => faceCard(C.pickleRick(0, 120, 0.8), '#8ac85a', '#0a1a05', 41, 1.6, 600);
S.pickle_rat = () => ({ camera: { z0: 1.0, z1: 1.1, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('bg', sewer(), { z: 0.5 }),
  lay('rats', [...Array(6)].map((_, i) => G(`translate(${200 + i * 320},${1150 - (i % 2) * 30}) scale(${0.8 + (i % 3) * 0.2})`, ell(0, -40, 90, 50, '#6a6a6a') + circ(80, -60, 30, '#6a6a6a') + circ(90, -70, 6, '#e5533d') + path('M-90,-40 Q-160,-60 -200,-20', 'none', 'stroke="#c89a9a" stroke-width="6"'))).join(''), { z: 0.9, move: [100, 0, -100, 0] }),
  lay('p', C.pickleRick(1104, 700, 0.9) + [...Array(4)].map((_, i) => line(1104 + (i < 2 ? -80 : 80), 750 + (i % 2) * 120, 1104 + (i < 2 ? -260 : 260), 950 + (i % 2) * 150, '#8a6a6a', 26)).join(''), { z: 1.0, bob: [6, 6, 0.4, 2, 1104, 800] }), VIG(0.6)] });
S.embassy = () => ({ camera: { z0: 1.0, z1: 1.08, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('bg', full('#5a5a6a') + rect(0, 900, W, 400, '#3a3a44') + [...Array(6)].map((_, i) => rect(100 + i * 350, 100, 200, 700, '#6a6a7a')).join(''), { z: 0.5 }),
  lay('guards', [0, 1, 2].map(i => L.person(1400 + i * 230, 1200, { k: 0.85, hair: 'cap', hairColor: '#2a2a2a', expr: 'shock', flip: true, outfit: { shirt: '#3a3a3a', shirtS: '#2a2a2a', pants: '#2a2a2a', plain: true } })).join(''), { z: 0.9, move: [0, 0, 400, 0], moveT: [0.4, 0.8], ease: 'in' }),
  lay('p', C.pickleRick(600, 700, 0.85), { z: 1.0 }),
  lay('fx', laserBeam(700, 700, 1400, 720) + text(1104, 300, '¡PEW PEW!', 120, YEL, ANTON + ' stroke="#05060f" stroke-width="10" paint-order="stroke"'), { fixed: true, pulse: [0.3, 0.3, 1] }), VIG(0.5)] });
S.therapy = () => ({ camera: { z0: 1.0, z1: 1.08, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('bg', office(), { z: 0.5 }),
  lay('doc', L.person(1600, 1220, { k: 1.1, hair: 'long', hairColor: '#1a1a1a', glasses: '#333', expr: 'neutral', outfit: { shirt: '#3a3a44', shirtS: '#2a2a34', pants: '#3a3a44', suit: true, tie: '#e8e8e8' } }), { z: 0.9 }),
  lay('fam', C.BETH(500, 1220, 0.95) + C.SUMMER(750, 1220, 0.9) + C.MORTY(950, 1220, 1.0) + C.pickleRick(1200, 900, 0.5), { z: 1.0 }), VIG(0.45)] });
S.therapist_quote = () => ({ camera: { z0: 1.0, z1: 1.1, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('bg', office() + full('#000" opacity="0.5'), { z: 0.5 }),
  lay('card', parchment(1104, 620, 1600, 640, 2) + G('rotate(2 1104 620)', text(1104, 520, '"Eres tan listo que usas', 80, INK, `font-family="Liberation Serif" font-style="italic"`) + text(1104, 640, 'tu inteligencia para', 80, INK, `font-family="Liberation Serif" font-style="italic"`) + text(1104, 760, 'no tener que cambiar"', 80, INK, `font-family="Liberation Serif" font-style="italic"`)), { fixed: true, ...pop(0.05, 1104, 620, 0.8) }), VIG(0.6)] });

// ===== losses =====
S.ch_betrayal = () => ageCard('LAS PÉRDIDAS', 'Capítulo 6: la trampa', R_(1560, 1180, 0.95, { expr: 'sad' }));
S.wedding = () => ({ camera: { z0: 1.0, z1: 1.08, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('bg', alienPlanet(51) + G('translate(1104,900)', path('M-300,0 L-300,-500 Q0,-700 300,-500 L300,0', 'none', 'stroke="#f4f1e8" stroke-width="30"') + [...Array(10)].map((_, i) => circ(-300 + i * 66, -520 - Math.sin(i / 9 * Math.PI) * 160, 26, ['#e85aa8', '#f2d14a', '#fff'][i % 3])).join('')), { z: 0.5 }),
  lay('couple', C.birdperson(950, 1230, 1.1) + L.person(1250, 1220, { k: 1.05, hair: 'long', hairColor: '#e0c080', expr: 'smile', outfit: { shirt: '#f4f1e8', shirtS: '#e2dccd', pants: '#f4f1e8', plain: true, dress: '#f4f1e8' } }), { z: 1.0 }),
  lay('guests', R_(400, 1230, 0.9, { expr: 'smug' }) + C.MORTY(650, 1230, 0.9) + C.SUMMER(1800, 1220, 0.85), { z: 1.0 }), VIG(0.45)] });
S.tammy = () => ({ camera: { z0: 1.0, z1: 1.15, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('bg', rbg('#5a0a1a', '#050002'), { z: 0.5 }),
  lay('t', L.person(1104, 1250, { k: 1.6, hair: 'long', hairColor: '#e0c080', expr: 'focus', outfit: { shirt: '#f4f1e8', shirtS: '#e2dccd', pants: '#f4f1e8', plain: true, dress: '#f4f1e8' }, ra: [90, 0] }), { z: 1.0 }),
  lay('badge', G('translate(1104,300)', path('M0,-90 L80,-50 L80,40 L0,90 L-80,40 L-80,-50 Z', '#e8e8f0') + text(0, 20, 'FED', 50, INK, ANTON)), { fixed: true, ...pop(0.4, 1104, 300, 0.3) }),
  lay('st', stamp(1650, 600, 'TRAMPA', -10, RED, 120), { fixed: true, ...pop(0.65, 1650, 600, 1.8) }), VIG(0.6)] });
S.birdperson_falls = () => ({ camera: { z0: 1.0, z1: 1.1, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('bg', alienPlanet(51) + full('#1a0005" opacity="0.5'), { z: 0.5 }),
  lay('bp', G('translate(1104,1150) rotate(-80) scale(1.0)', C.birdperson(0, 0, 1)), { z: 1.0, rot: [1104, 1150, 80, 0], moveT: [0, 0.4], ease: 'in' }),
  lay('feathers', (() => { srand(5); let s = ''; for (let i = 0; i < 20; i++) s += ell(R(700, 1500), R(200, 900), 30, 10, '#b88a5a', `transform="rotate(${R(0, 180)} ${R(700, 1500)} ${R(200, 900)})"`); return s; })(), { z: 1.2, move: [0, -200, 50, 300], ease: 'lin' }), VIG(0.7)] });
S.prison_surrender = () => ({ camera: { z0: 1.0, z1: 1.08, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('bg', alienPlanet(55), { z: 0.5 }),
  lay('guards', [0, 1, 2].map(i => L.person(1350 + i * 230, 1200, { k: 0.85, hair: 'cap', hairColor: '#e8e8e8', expr: 'focus', flip: true, outfit: { shirt: '#e8e8f0', shirtS: '#c8c8d8', pants: '#2a2a3a', plain: true }, ra: [90, 0] })).join(''), { z: 0.9 }),
  lay('rick', R_(700, 1230, 1.15, { expr: 'sad', la: [-170, 0], ra: [170, 0] }), { z: 1.0 }), VIG(0.5)] });
S.prison = () => ({ camera: { z0: 1.0, z1: 1.1, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('bg', sciPrison(), { z: 0.5 }),
  lay('rick', R_(1104, 1100, 0.9, { expr: 'smug', la: [-20, -100], ra: [20, 100] }), { z: 0.8 }),
  lay('bars', [...Array(10)].map((_, i) => rect(700 + i * 90, 100, 12, 1100, '#6ab0e8', 'opacity="0.8"')).join(''), { z: 1.0, pulse: [1.2, 0.6, 1] }), VIG(0.6)] });
S.fed_crash = () => ({ camera: { z0: 1.0, z1: 1.1, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('bg', full('#0a1a2a') + [...Array(20)].map((_, i) => rect(0, i * 70, W, 2, '#1a3a5a')).join(''), { z: 0.5 }),
  lay('chart', path('M200,300 L600,350 L900,320 L1200,500 L1500,800 L1800,1050 L2000,1150', 'none', `stroke="#e5533d" stroke-width="16" stroke-linejoin="round"`), { z: 1.0, reveal: [200, 2010, 0.05, 0.6] }),
  lay('n', text(1104, 640, 'VALOR: 0', 200, '#e5533d', ANTON), { fixed: true, ...pop(0.6, 1104, 640, 0.6) }), VIG(0.5)] });
S.citadel_fall = () => ({ camera: { z0: 1.0, z1: 1.08, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('bg', citadel(), { z: 0.6 }),
  lay('boom', smoke(1104, 500, 3, '#f6a04b') + smoke(1000, 600, 2, '#e5533d'), { z: 0.8, ...fadeIn(0.3, 0.2), pulse: [0.5, 0.7, 1] }),
  lay('st', stamp(1104, 1000, 'CONSEJO: FUERA', -6, RED, 90), { fixed: true, ...pop(0.6, 1104, 1000, 1.8) }), VIG(0.5)] });
S.evil_morty = () => ({ camera: { z0: 1.0, z1: 1.12, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('bg', rbg('#3a3a5a', '#05050f'), { z: 0.5 }),
  lay('m', C.MORTY(1104, 1230, 1.5, { expr: 'focus' }) + ell(1134, 572, 26, 22, '#1a1a1a') + line(1040, 540, 1190, 556, '#1a1a1a', 6), { z: 1.0 }),
  lay('l', label(1104, 220, 'EVIL MORTY', '', -3, 140), { fixed: true, ...pop(0.3, 1104, 220) }), VIG(0.65)] });

// ===== Prime =====
S.ch_prime = () => ageCard('RICK PRIME', 'Capítulo 7: el final', RP(1560, 1180, 0.95, { expr: 'smug' }));
S.prime_found = () => ({ camera: { z0: 1.0, z1: 1.1, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('bg', space(61) + full('#2a0005" opacity="0.4'), { z: 0.4 }),
  lay('pair', R_(650, 1230, 1.2, { expr: 'angry', ra: [90, 0], prop: GUN(150, -330, 0.7, 0) }) + RP(1550, 1230, 1.2, { expr: 'smug', la: [-90, 0], prop: GUN(-150, -330, 0.7, 180) }), { z: 1.0 }),
  lay('vs', text(1104, 600, 'VS', 200, YEL, ANTON + ' stroke="#05060f" stroke-width="12" paint-order="stroke"'), { fixed: true, ...pop(0.4, 1104, 600, 0.3) }), VIG(0.6)] });
S.final_fight = () => ({ camera: { z0: 1.0, z1: 1.1, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('bg', space(63), { z: 0.4 }),
  lay('pair', R_(600, 1230, 1.1, { expr: 'angry', ra: [90, 0], prop: GUN(150, -330, 0.7, 0) }) + RP(1600, 1230, 1.1, { expr: 'angry', la: [-90, 0], prop: GUN(-150, -330, 0.7, 180) }), { z: 1.0, bob: [8, 0, 0.3, 1, 1104, 900] }),
  lay('beams', laserBeam(780, 830, 1104, 820) + laserBeam(1420, 830, 1104, 820, '#e5533d') + circ(1104, 820, 60, '#fff6d0'), { z: 1.0, pulse: [0.2, 0.5, 1] }), VIG(0.6)] });
S.victory = () => ({ camera: { z0: 1.0, z1: 1.1, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('bg', space(65), { z: 0.4 }),
  lay('boom', `<g filter="url(#blur14)">${circ(1500, 640, 400, '#f6a04b')}${circ(1500, 640, 220, '#fff6d0')}</g>`, { z: 0.9, scale: [1500, 640, 0.2, 1.1, 0, 0.4], ease: 'out' }),
  lay('rick', R_(600, 1230, 1.2, { expr: 'angry', ra: [90, 0], prop: GUN(150, -330, 0.7, 0) }), { z: 1.0 }),
  lay('st', stamp(1500, 300, 'RICK PRIME: MUERTO', -6, YEL, 80), { fixed: true, ...pop(0.6, 1500, 300, 1.8) }), VIG(0.55)] });
S.empty = () => ({ camera: { z0: 1.1, z1: 1.0, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('bg', full('#05060f') + space(67, false), { z: 0.4 }),
  lay('rick', R_(1104, 1100, 0.7, { expr: 'sad' }), { z: 1.0 }),
  lay('t', text(1104, 300, 'VACÍO', 160, '#5a6a8a', ANTON + ' letter-spacing="30"'), { fixed: true, ...fadeIn(0.4, 0.2) }), VIG(0.8)] });
S.todo2 = () => todo('LISTA FINAL', [{ icon: IC.sword, txt: 'Venganza' }, { icon: IC.star, txt: 'Familia', sub: '(perdida)' }, { icon: IC.globe, txt: 'Paz', sub: '(pendiente)' }], { appear: [0.02, 0.3, 0.6], checks: [[0, 0.15]], strikes: [[1, 0.45]] });

// ===== now =====
S.ch_now = () => ageCard('AHORA', 'Epílogo', R_(1560, 1180, 0.95, { expr: 'neutral' }));
S.garage_now = () => ({ camera: { z0: 1.0, z1: 1.1, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('bg', garage(true), { z: 0.5 }),
  lay('rick', R_(1104, 1230, 1.15, { expr: 'sad', la: [-10, -4], ra: [10, 4] }), { z: 1.0 }), VIG(0.7)] });
S.flask_still = () => ({ camera: { z0: 1.0, z1: 1.2, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('bg', garage(true) + full('#000" opacity="0.4'), { z: 0.5 }),
  lay('f', C.flask(1104, 700, 3.2, 0) + GUN(1500, 860, 1.4, 0), { z: 1.0 }), VIG(0.7)] });
S.morty_hug = () => ({ camera: { z0: 1.0, z1: 1.1, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('bg', garage() + glow(1104, 600, 600, 400, '#f6d79b', 0.3), { z: 0.5 }),
  lay('pair', R_(1300, 1230, 1.2, { expr: 'smug', la: [-100, -60] }) + C.MORTY(950, 1230, 1.2, { expr: 'smile', ra: [100, 40] }), { z: 1.0, move: [0, 0, -40, 0] }), VIG(0.5)] });
S.hug_cu = () => faceCard(C.rickHead({ expr: 'neutral' }) + G('translate(-160,120) scale(0.7)', ''), '#f6d79b', '#3a2408', 71);
S.maybe = () => ({ camera: { z0: 1.0, z1: 1.12, x0: 0, y0: 0, x1: 0, y1: -40 }, layers: [
  lay('bg', space(73), { z: 0.4 }),
  lay('roof', path('M0,1050 L2208,1000 L2208,1242 L0,1242 Z', '#2a2430'), { z: 0.8 }),
  lay('pair', R_(900, 1100, 0.7, { back: true }) + C.MORTY(1150, 1100, 0.75, { back: true }), { z: 0.85 }), VIG(0.6)] });
S.stars = () => ({ camera: { z0: 1.0, z1: 1.2, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [lay('bg', space(75), { z: 1.0 }), lay('p', C.portal(1104, 640, 120), { z: 1.0, ...fadeIn(0.3, 0.3) }), VIG(0.6)] });
S.ending = () => ({ camera: { z0: 1.0, z1: 1.08, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('bg', garage(), { z: 0.5 }),
  lay('portal', C.portal(1750, 600, 260), { z: 0.8, rotOsc: [1750, 600, 4, 3, 0] }),
  lay('rick', R_(1450, 1230, 1.15, { expr: 'smug', ra: [100, 50], prop: GUN(150, -380, 0.7, -20) }) + C.MORTY(1100, 1230, 1.0, { expr: 'smile' }), { z: 1.0 }),
  lay('t', label(550, 400, '¿Y TÚ?', '¿habrías hecho algo diferente?', -5, 160), { fixed: true, ...pop(0.2, 550, 400) }),
  lay('c', sticker(550, 780, 'TE LEO EN LOS COMENTARIOS', 50, YEL, INK), { fixed: true, ...pop(0.5, 550, 780) }), VIG(0.5)] });


function gunFlashes(n, x0, x1, y0, y1, seed = 3) { srand(seed); let s = ''; for (let i = 0; i < n; i++) { const x = R(x0, x1), y = R(y0, y1); s += G(`translate(${x},${y})`, path('M0,-24 L8,-6 L28,0 L8,6 L0,24 L-8,6 L-28,0 L-8,-6 Z', '#ffe08a')); } return s; }
module.exports = S;
