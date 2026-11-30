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

