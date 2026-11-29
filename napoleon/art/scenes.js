const L = require('./lib');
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
    lay('bg', warmBg(age), { z: 0.5 }), EMB(age),
    lay('napo', nap(stage, 1550, 1150, 1.25, { expr: expr || 'focus' }), { z: 1.0, ...pop(0.0, 1550, 900, 0.85) }),
    lay('banner', parchment(760, 560, 1000, 520, -3) + G('rotate(-3 760 560)', text(760, 560, `EDAD ${age}`, 210, INK, ANTON + ' letter-spacing="6"') + text(760, 700, chapter, 54, '#7a4a2a', SERIF)), { fixed: true, ...pop(0.02, 760, 560, 1.3) }),
    VIG(0.6)] };
}
function todo(title, items, cfg = {}) {
  // items: [{icon, txt, sub}] ; cfg.strikes: [[idx, t0]], cfg.checks: [[idx,t0]], cfg.appear: [t0 per item]
  const x = 1104, y0 = 330, gap = Math.min(220, 800 / items.length);
  const L1 = [lay('bg', warmBg(7), { z: 0.5 }), EMB(7)];
  L1.push(lay('paper', parchment(x, 640, 1100, 1120) + text(x, 160, 'NAPOLEÓN', 40, '#7a4a2a', SERIF) + text(x, 250, title, 96, INK, SERIF), { z: 1.0 }));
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

const S = {};
// ===== hook =====
S.hook_emperor = () => ({ camera: { z0: 1.0, z1: 1.1, x0: 0, y0: 30, x1: 0, y1: -20 }, layers: [
  lay('sky', bg('#3a2030', '#e08a4a') + glow(1104, 900, 900, 300, '#f6c66b', 0.5), { z: 0.3 }),
  lay('field', hills(950, '#5a3a2a', '#3a261c') + army(100, 900, 1080, BLUE_SOLDIER, 0.3, 14, false, 4) + army(1350, 2150, 1080, BLUE_SOLDIER, 0.3, 14, true, 5), { z: 0.7 }),
  lay('napo', nap('gen', 1104, 1180, 1.45, { expr: 'smile', ra: [150, 30] }) + flagFR(1250, 1180, 1.3), { z: 1.0 }),
  lay('lbl', label(560, 420, 'NAPOLEÓN', '(ese eres tú)', -6, 140), { fixed: true, ...pop(0.1, 560, 420, 0.4) }), EMB(2), VIG(0.5)] });

S.hook_list = () => todo('LISTA DE VIDA', [{ icon: IC.crown, txt: 'Coronarte', sub: '(tú mismo)' }, { icon: IC.sword, txt: 'Ganar batallas', sub: '(muchas)' }, { icon: IC.island, txt: 'Morir solo', sub: '(en una isla)' }], { appear: [0.05, 0.3, 0.6], checks: [[0, 0.2], [1, 0.5]], stamp: ['FINAL TRÁGICO', 0.82] });

S.title = () => ({ camera: { z0: 1.0, z1: 1.06, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('bg', warmBg(3), { z: 0.5 }), EMB(3),
  lay('t', text(1104, 520, '¿Y SI NACIERAS', 150, '#fff', ANTON + ' letter-spacing="6"') + text(1104, 760, 'COMO NAPOLEÓN?', 210, YEL, ANTON + ' letter-spacing="6" stroke="#1a0f0a" stroke-width="10" paint-order="stroke"'), { fixed: true, ...pop(0.02, 1104, 640, 0.7) }),
  lay('sub', text(1104, 880, 'UNA HISTORIA REAL · 1769 – 1821', 46, '#e8d6ae', MONT + ' letter-spacing="6"'), { fixed: true, ...fadeIn(0.3) }), VIG(0.6)] });

// ===== age 0 =====
S.ch_age0 = () => ageCard(0, 'Prólogo: el niño de Córcega', 'baby', 'shock');
S.birth = () => ({ camera: { z0: 1.0, z1: 1.1, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('room', room('#8a6a4a', '#5a4030'), { z: 0.6 }),
  lay('crib', G('translate(1104,1000)', rect(-320, -40, 640, 60, '#6b4a30', 'rx="10"') + [...Array(11)].map((_, i) => rect(-310 + i * 62, -260, 12, 240, '#6b4a30')).join('') + rect(-330, -270, 660, 24, '#6b4a30', 'rx="10"')), { z: 0.9 }),
  lay('baby', nap('baby', 1104, 990, 1.3, { expr: 'focus' }), { z: 0.88, bob: [0, 4, 1.2, 2, 1104, 900] }),
  lay('cribfront', G('translate(1104,1000)', [...Array(11)].map((_, i) => rect(-310 + i * 62, -200, 12, 180, '#7a5638')).join('')), { z: 0.9 }),
  lay('date', sticker(560, 260, '15 · AGOSTO · 1769', 70, CREAM, INK, -4), { fixed: true, ...pop(0.1, 560, 260) }),
  lay('place', sticker(1650, 260, 'AJACCIO, CÓRCEGA', 64, YEL, INK, 4), { fixed: true, ...pop(0.55, 1650, 260) }), VIG(0.5)] });
S.corsica_map = () => ({ camera: { z0: 1.0, z1: 1.18, x0: 0, y0: 0, x1: 80, y1: 120 }, layers: [
  lay('map', mapBase() + G('translate(0,0)', corsica(1240, 980, 1.1, '#e3d3a8')), { z: 1 }),
  lay('fr', path('M600,560 C700,500 900,520 1000,560 L1080,700 C1060,820 1000,880 940,900 C860,920 760,900 700,860 C620,800 580,700 600,560 Z', '#2a4a9a', 'opacity="0.45"') + text(830, 730, 'FRANCIA', 64, '#1a2a5a', ANTON), { z: 1, ...fadeIn(0.2) }),
  lay('arrow', path('M1000,820 Q1200,820 1230,920', 'none', `stroke="${RED}" stroke-width="14" stroke-linecap="round"`) + path('M1205,905 L1235,945 L1255,895 Z', RED), { z: 1, reveal: [990, 1260, 0.3, 0.45] }),
  lay('lbl', sticker(1500, 980, 'CÓRCEGA', 60, YEL, INK), { z: 1, ...pop(0.05, 1500, 980) }), VIG(0.4)] });
S.family = () => ({ camera: { z0: 1.0, z1: 1.08, x0: -40, y0: 0, x1: 40, y1: 0 }, layers: [
  lay('room', room('#8a6a4a', '#5a4030'), { z: 0.6 }),
  lay('parents', person(620, 1180, { k: 1.2, wig: true, hair: '', expr: 'neutral', outfit: { shirt: '#5a3a5a', shirtS: '#4a2e4a', pants: '#3a2a3a', suit: true, tie: '#efeadc' } }) + woman(1000, 1180, 1.15, '#2a1a10', '#2a2a3a', { expr: 'focus' }), { z: 0.9 }),
  lay('kids', [...Array(7)].map((_, i) => nap('kid', 1250 + i * 120, 1190, 0.7 + (i % 3) * 0.08, { hairColor: ['#3a2a1e', '#5a3a2a', '#2a1a10'][i % 3], expr: ['smile', 'neutral', 'focus'][i % 3] })).join(''), { z: 1.0 }),
  lay('l1', sticker(620, 260, 'PAPÁ: ABOGADO', 56, CREAM, INK, -3), { fixed: true, ...pop(0.25, 620, 260) }),
  lay('l2', sticker(1100, 380, 'MAMÁ: LETIZIA', 56, CREAM, INK, 3), { fixed: true, ...pop(0.4, 1100, 380) }),
  lay('l3', sticker(1650, 260, '8 HERMANOS', 64, YEL, INK, -2), { fixed: true, ...pop(0.75, 1650, 260) }), VIG(0.5)] });
S.baby_angry = () => ({ camera: { z0: 1.0, z1: 1.12, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('bg', warmBg(9), { z: 0.5 }),
  lay('kid', nap('kid', 1104, 1220, 1.6, { expr: 'focus', la: [-60, -100], ra: [60, 100] }), { z: 1.0, bob: [6, 0, 0.3, 1.5, 1104, 900] }),
  lay('anger', G('translate(1400,330)', [0, 90, 180, 270].map(a => G(`rotate(${a})`, path('M10,10 Q30,10 30,40 M10,10 Q10,30 40,30', 'none', `stroke="${RED}" stroke-width="12" stroke-linecap="round"`))).join('')), { fixed: true, pulse: [0.6, 0.5, 1] }),
  lay('tags', sticker(500, 400, 'MANDÓN', 70, YEL, INK, -6) + sticker(520, 620, 'PELEÓN', 70, YEL, INK, 4) + sticker(1750, 700, 'CABEZOTA', 70, YEL, INK, -3), { fixed: true, ...pop(0.1, 1104, 600, 0.6) }), EMB(9), VIG(0.6)] });

// ===== age 9 =====
S.ch_age9 = () => ageCard(9, 'Capítulo 1: el extranjero', 'kid', 'sad');
S.ship_france = () => ({ camera: { z0: 1.0, z1: 1.08, x0: 40, y0: 0, x1: -40, y1: 0 }, layers: [
  lay('sky', bg('#7aa6c2', '#f2d9b0'), { z: 0.3 }),
  lay('sea', waves(800, '#3a6a8a', 4), { z: 0.6, shimmer: [12, 5] }),
  lay('ship', ship(1104, 860, 1.3), { z: 0.9, bob: [0, 10, 3, 2, 1104, 860], move: [200, 0, -200, 0] }),
  lay('kid', nap('kid', 900, 860, 0.55, { expr: 'sad' }), { z: 0.9, bob: [0, 10, 3, 2, 1104, 860], move: [200, 0, -200, 0] }),
  lay('lbl', sticker(1104, 230, 'RUMBO A FRANCIA · SOLO', 66, CREAM, INK), { fixed: true, ...pop(0.4, 1104, 230) }), VIG(0.45)] });
function classroom() { return full('#7a6a52') + rect(500, 120, 1200, 500, '#2a3a2a') + rect(480, 100, 1240, 540, 'none', 'stroke="#5a3a20" stroke-width="30"') + text(1100, 300, 'a² + b² = c²', 80, '#e8e8e0', `font-family="DejaVu Sans"`) + text(1100, 450, 'Brienne · 1779', 60, '#e8e8e0', SERIF) + rect(0, 950, W, 400, '#5a4030'); }
S.school_bullies = () => ({ camera: { z0: 1.0, z1: 1.08, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('room', classroom(), { z: 0.6 }),
  lay('bullies', [0, 1, 2].map(i => person(380 + i * 220, 1180, { k: 0.85, headK: 1.3, wig: i !== 1, hair: i === 1 ? 'blond' : '', expr: 'smile', outfit: { shirt: ['#7a2a4a', '#2a5a5a', '#5a2a7a'][i], shirtS: '#3a2a3a', pants: '#efeadc', plain: true }, la: [-150, -20] })).join('') + [0, 1, 2].map(i => person(1500 + i * 230, 1180, { k: 0.85, headK: 1.3, wig: true, hair: '', expr: 'smile', flip: true, outfit: { shirt: ['#2a5a3a', '#7a5a2a', '#3a3a7a'][i], shirtS: '#2a2a2a', pants: '#efeadc', plain: true }, ra: [150, 20] })).join(''), { z: 0.9, bob: [0, 6, 0.4, 0] }),
  lay('napo', nap('kid', 1104, 1200, 1.1, { expr: 'sad' }), { z: 1.0 }),
  lay('ha', text(380, 520, 'JA JA', 90, YEL, ANTON + ' transform="rotate(-10 380 520)"') + text(1850, 520, 'JA JA', 90, YEL, ANTON + ' transform="rotate(10 1850 520)"'), { fixed: true, pulse: [0.5, 0.4, 1] }), VIG(0.5)] });
S.school_alone = () => ({ camera: { z0: 1.0, z1: 1.12, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('bg', warmBg(11) + glow(1104, 700, 500, 400, '#f6d79b', 0.35), { z: 0.5 }),
  lay('napo', nap('kid', 1104, 1220, 1.4, { expr: 'focus', la: [40, 90], ra: [-40, -90] }), { z: 1.0 }),
  lay('books', book(420, 600, 0.9, ['ALEJANDRO', 'MAGNO'], '#7a2a2a', -8) + book(1800, 600, 0.9, ['JULIO', 'CÉSAR'], '#2a4a7a', 8), { z: 1.1, ...pop(0.2, 1104, 600, 0.6) }),
  lay('math', text(1104, 260, '∑ π √ ∞ ÷', 120, YEL, 'font-family="DejaVu Sans"'), { fixed: true, ...fadeIn(0.65) }), VIG(0.6)] });
S.snowball = () => ({ camera: { z0: 1.0, z1: 1.08, x0: -40, y0: 0, x1: 40, y1: 0 }, layers: [
  lay('snow', snowGround() + G('translate(500,860)', rect(-220, -80, 440, 100, '#e8eef2', 'rx="30"')) + G('translate(1700,860)', rect(-220, -80, 440, 100, '#e8eef2', 'rx="30"')), { z: 0.6 }),
  lay('kids', [0, 1, 2].map(i => nap('kid', 350 + i * 170, 960, 0.75, { hairColor: '#4a3a2a', expr: 'smile', ra: [150, 20] })).join('') + nap('kid', 900, 1000, 0.95, { expr: 'smile', ra: [170, 0] }) + [0, 1, 2].map(i => person(1550 + i * 170, 960, { k: 0.55, headK: 1.4, wig: true, hair: '', expr: 'shock', flip: true, outfit: { shirt: '#7a2a4a', shirtS: '#5a1a3a', pants: '#efeadc', plain: true } })).join(''), { z: 0.9 }),
  lay('balls', [...Array(8)].map((_, i) => circ(700 + i * 90, 500 + Math.sin(i) * 60, 20, '#fff')).join(''), { z: 1.0, move: [-300, 100, 500, -50], ease: 'lin' }),
  lay('leg', sticker(1104, 200, 'SEGÚN LA LEYENDA…', 60, CREAM, INK), { fixed: true, ...pop(0.02, 1104, 200) }),
  lay('win', stamp(1700, 420, 'VICTORIA', -10, '#2e8b3e', 90), { fixed: true, ...pop(0.8, 1700, 420, 1.8) }), lay('fall', snowfall(4), { z: 1.2, move: [0, -200, 60, 200], ease: 'lin' }), VIG(0.4)] });

// ===== age 16 =====
S.ch_age16 = () => ageCard(16, 'Capítulo 2: el oficial', 'teen');
S.graduate = () => ({ camera: { z0: 1.0, z1: 1.08, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('bg', warmBg(13), { z: 0.5 }),
  lay('napo', nap('teen', 700, 1200, 1.45, { expr: 'smile' }), { z: 1.0 }),
  lay('diploma', parchment(1500, 600, 760, 640, 4) + G('rotate(4 1500 600)', text(1500, 420, 'ESCUELA MILITAR', 56, INK, SERIF) + text(1500, 480, 'DE PARÍS · 1785', 44, '#7a4a2a', SERIF) + text(1500, 620, 'Subteniente de', 50, INK, SERIF) + text(1500, 690, 'ARTILLERÍA', 70, RED, SERIF)), { z: 1.05, ...pop(0.05, 1500, 600, 0.6) }),
  lay('time', stamp(1500, 900, '1 AÑO (NO 3)', -8, '#2e8b3e', 70), { z: 1.05, ...pop(0.4, 1500, 900, 1.8) }), VIG(0.55)] });
S.father_dies = () => ({ camera: { z0: 1.08, z1: 1.0, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('bg', bg('#1a1a22', '#2a2a32') + `<g filter="url(#blur6)">${[...Array(60)].map((_, i) => line(i * 40, 0, i * 40 - 120, H, '#4a5a6a', 2, 'opacity="0.5"')).join('')}</g>` + rect(0, 1000, W, 300, '#2a2a2a'), { z: 0.5 }),
  lay('grave', G('translate(1500,1000)', path('M-160,0 L-160,-300 C-160,-420 160,-420 160,-300 L160,0 Z', '#7a7a80') + rect(-20, -330, 40, 160, '#5a5a60') + rect(-80, -280, 160, 40, '#5a5a60') + text(0, -80, 'CARLO', 46, '#3a3a40', SERIF) + text(0, -30, '† 1785', 40, '#3a3a40', SERIF)), { z: 0.9 }),
  lay('family', nap('teen', 800, 1180, 1.1, { expr: 'sad' }) + woman(560, 1180, 1.05, '#2a1a10', '#1a1a1a', { expr: 'sad' }) + [0, 1, 2, 3].map(i => nap('kid', 1000 + i * 100, 1190, 0.55, { expr: 'sad', hairColor: '#3a2a1e' })).join(''), { z: 1.0 }),
  lay('resp', sticker(760, 260, 'CABEZA DE FAMILIA · 16 AÑOS', 58, CREAM, INK), { fixed: true, ...pop(0.55, 760, 260) }), VIG(0.6)] });

// ===== age 19-20 revolution =====
S.ch_age19 = () => ageCard(19, 'Capítulo 3: la revolución', 'teen');
function parisStreet(night = false) { srand(3); let s = bg(night ? '#1a1a2a' : '#c98a5a', night ? '#3a2a3a' : '#e8c08a'); for (let i = 0; i < 9; i++) { const x = i * 250 - 20, h = R(500, 750); s += rect(x, 1000 - h, 240, h + 300, ['#b8a88a', '#a89878', '#c8b898'][i % 3]) + path(`M${x - 10},${1000 - h} L${x + 120},${1000 - h - 80} L${x + 250},${1000 - h} Z`, '#5a6a7a'); for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) s += rect(x + 30 + c * 70, 1000 - h + 60 + r * 130, 40, 80, night ? '#f6c66b' : '#3a4a5a'); } return s + rect(0, 1000, W, 300, '#6a5a4a'); }
S.revolution = () => ({ camera: { z0: 1.0, z1: 1.08, x0: -60, y0: 0, x1: 60, y1: 0 }, layers: [
  lay('street', parisStreet(), { z: 0.6 }),
  lay('bastille', G('translate(1650,1000)', rect(-300, -600, 600, 600, '#6a6a6a') + [-300, -100, 100, 300].map(x => rect(x - 60, -720, 120, 720, '#7a7a7a')).join('') + rect(-60, -200, 120, 200, '#2a2a2a')), { z: 0.7 }),
  lay('crowd', [...Array(14)].map((_, i) => person(80 + i * 110, 1200 + (i % 2) * 30, { k: 0.75, hair: ['dark', 'blond', 'grey', 'long'][i % 4], expr: 'shock', outfit: { shirt: ['#7a5a3a', '#5a6a4a', '#8a3a2a', '#4a4a6a'][i % 4], shirtS: '#3a2a1a', pants: '#5a4a3a', plain: true }, ra: [150 + (i % 3) * 10, 10] })).join('') + flagFR(500, 950, 1) + flagFR(1100, 960, 0.9), { z: 1.0, bob: [0, 10, 0.5, 0] }),
  lay('year', sticker(560, 230, '1789', 110, RED, '#fff', -4), { fixed: true, ...pop(0.02, 560, 230) }),
  lay('guill', G('translate(1700,330)', rect(-120, -100, 20, 300, '#5a3a20') + rect(100, -100, 20, 300, '#5a3a20') + rect(-120, -110, 240, 20, '#5a3a20') + path('M-100,-60 L100,-90 L100,-30 L-100,-30 Z', '#9aa0a8')), { fixed: true, ...pop(0.7, 1700, 330) }), VIG(0.5)] });
S.chaos_opportunity = () => ({ camera: { z0: 1.0, z1: 1.1, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('bg', `<defs><clipPath id="lft"><rect width="1104" height="1242"/></clipPath><clipPath id="rgt"><rect x="1104" width="1104" height="1242"/></clipPath></defs><g clip-path="url(#lft)">${bg('#3a1a1a', '#1a0a0a')}${smoke(500, 500, 2.5, '#4a3a3a')}</g><g clip-path="url(#rgt)">${rbg('#f6c66b', '#c98a3a')}</g>` + rect(1096, 0, 16, H, YEL), { z: 0.5 }),
  lay('napo', nap('teen', 1104, 1200, 1.5, { expr: 'smile' }), { z: 1.0 }),
  lay('lbl', text(550, 250, 'CAOS', 120, '#e5533d', ANTON) + text(1660, 250, 'OPORTUNIDAD', 110, '#2a1a10', ANTON), { fixed: true, ...fadeIn(0.05) }),
  lay('merit', sticker(1660, 900, 'TALENTO > APELLIDO', 56, '#fff', INK, 3), { fixed: true, ...pop(0.55, 1660, 900) }), VIG(0.5)] });

// ===== age 24 Toulon =====
S.ch_age24 = () => ageCard(24, 'Capítulo 4: Tolón', 'gen');
function toulonMap() { let s = full('#4a7aa0'); s += path('M0,0 L2208,0 L2208,500 C1800,520 1600,420 1400,460 C1200,500 1000,700 800,680 C600,660 400,520 0,560 Z', '#d9c69a') + path('M0,900 C400,860 700,980 1000,960 C1300,940 1700,1000 2208,940 L2208,1242 L0,1242 Z', '#d9c69a'); s += [...Array(3)].map((_, i) => ship(900 + i * 300, 780, 0.35, '#e8d0d0')).join(''); return s + text(1300, 300, 'TOLÓN', 90, '#5a4a2a', ANTON); }
S.toulon = () => ({ camera: { z0: 1.0, z1: 1.12, x0: 0, y0: 0, x1: -80, y1: -40 }, layers: [
  lay('map', toulonMap(), { z: 1 }),
  lay('uk', sticker(1200, 640, 'BRITÁNICOS', 50, RED, '#fff'), { z: 1, ...fadeIn(0.05) }),
  lay('hill', path('M300,560 C380,420 520,420 600,560 Z', '#8a7a4a') + cannon(450, 480, 0.4) + circ(450, 470, 110, 'none', `stroke="${YEL}" stroke-width="10" stroke-dasharray="20 14"`), { z: 1, ...pop(0.45, 450, 480, 0.5) }),
  lay('arrows', [0, 1, 2].map(i => path(`M520,480 Q${800 + i * 100},${400 + i * 40} ${930 + i * 300},740`, 'none', `stroke="${RED}" stroke-width="10" stroke-dasharray="24 14"`)).join(''), { z: 1, reveal: [500, 1600, 0.6, 0.8] }),
  lay('cap', sticker(1700, 1100, 'PLAN DEL CAPITÁN BONAPARTE', 50, CREAM, INK), { fixed: true, ...pop(0.4, 1700, 1100) }), VIG(0.45)] });
S.toulon_win = () => ({ camera: { z0: 1.0, z1: 1.08, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('sky', bg('#4a3a4a', '#d98a5a'), { z: 0.3 }),
  lay('field', hills(900, '#6a4a3a', '#4a3226') + cannon(400, 950, 0.9) + smoke(700, 700, 1.5), { z: 0.7 }),
  lay('napo', nap('gen', 1300, 1200, 1.4, { expr: 'focus', bicorne: false }), { z: 1.0 }),
  lay('band', G('translate(1240,1000)', rect(-60, -40, 120, 60, '#f4f1e8') + rect(-60, -20, 120, 16, RED, 'opacity="0.8"')), { z: 1.0, ...fadeIn(0.3) }),
  lay('gen', stamp(1650, 420, 'GENERAL · 24 AÑOS', -8, YEL, 80), { fixed: true, ...pop(0.62, 1650, 420, 1.8) }), VIG(0.5)] });
S.todo1 = () => todo('LISTA DE TAREAS', [{ icon: IC.island, txt: 'Salir de Córcega' }, { icon: IC.star, txt: 'Ser oficial' }, { icon: IC.hat, txt: 'Ser general' }], { appear: [0.1, 0.35, 0.62], checks: [[0, 0.25], [1, 0.5], [2, 0.8]] });

// ===== age 26 =====
S.ch_age26 = () => ageCard(26, 'Capítulo 5: el general', 'gen');
S.vendemiaire = () => ({ camera: { z0: 1.0, z1: 1.08, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('street', parisStreet(), { z: 0.6 }),
  lay('crowd', [...Array(9)].map((_, i) => person(1250 + i * 110, 1160, { k: 0.6, hair: ['dark', 'blond', 'grey'][i % 3], expr: 'shock', flip: true, outfit: { shirt: '#7a5a3a', shirtS: '#5a3a2a', pants: '#5a4a3a', plain: true }, ra: [150, 10] })).join(''), { z: 0.9, move: [0, 0, 300, 0], moveT: [0.55, 0.9], ease: 'in' }),
  lay('cannons', cannon(500, 1120, 1.0) + cannon(300, 1160, 0.8), { z: 1.0 }),
  lay('napo', nap('gen', 760, 1200, 1.1, { expr: 'focus', ra: [100, 0] }), { z: 1.0 }),
  lay('blast', smoke(950, 1000, 1.4, '#efe8dc'), { z: 1.05, fade: [0.5, 0.55, 0, 1] }),
VIG(0.5)] });
S.josephine = () => ({ camera: { z0: 1.0, z1: 1.1, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('bg', rbg('#8a4a5a', '#2a1218') + glow(1104, 600, 700, 400, '#f6a0b0', 0.25), { z: 0.5 }),
  lay('cpl', nap('gen', 850, 1200, 1.35, { expr: 'smile', bicorne: false, ra: [60, 30] }) + woman(1350, 1200, 1.3, '#4a2a1a', '#e8d6e0', { la: [-60, -30] }), { z: 1.0 }),
  lay('hearts', [...Array(6)].map((_, i) => G(`translate(${800 + i * 110},${300 + (i % 2) * 80}) scale(${0.6 + (i % 3) * 0.2})`, path('M0,30 C-60,-20 -40,-80 0,-50 C40,-80 60,-20 0,30 Z', '#e5533d'))).join(''), { z: 1.1, move: [0, 60, 0, -60], ...fadeIn(0.35) }),
  lay('lbl', label(1350, 240, 'JOSEFINA', '(6 años mayor)', 4, 100), { fixed: true, ...pop(0.12, 1350, 240) }),
  lay('date', sticker(600, 1100, 'BODA · MARZO 1796', 56, CREAM, INK, -4), { fixed: true, ...pop(0.78, 600, 1100) }), VIG(0.55)] });
S.italy = () => ({ camera: { z0: 1.0, z1: 1.08, x0: 60, y0: 0, x1: -60, y1: 0 }, layers: [
  lay('sky', bg('#7aa6c2', '#f2d9b0'), { z: 0.3 }),
  lay('alps', path('M0,800 L300,400 L500,650 L800,300 L1100,700 L1400,350 L1700,650 L2000,400 L2208,600 L2208,1242 L0,1242 Z', '#8a9aa8') + path('M250,470 L300,400 L350,470 Z M750,370 L800,300 L850,370 Z M1350,420 L1400,350 L1450,420 Z', '#fff') + hills(1000, '#7a8a4a', '#5a6a3a'), { z: 0.6 }),
  lay('army', army(200, 2000, 1150, { shirt: '#4a5a7a', shirtS: '#3a4a6a', pants: '#8a7a6a', plain: true }, 0.4, 16, false, 9), { z: 0.9, ...fadeIn(0) }),
  lay('army2', army(200, 2000, 1150, BLUE_SOLDIER, 0.4, 16, false, 9), { z: 0.9, ...fadeIn(0.6, 0.15) }),
  lay('l1', sticker(800, 250, 'HAMBRIENTOS · SIN BOTAS', 56, CREAM, INK, -3), { fixed: true, ...pop(0.2, 800, 250) }),
  lay('l2', sticker(1500, 400, 'MÁQUINA DE GANAR', 70, YEL, INK, 3), { fixed: true, ...pop(0.75, 1500, 400) }), VIG(0.45)] });
S.italy_wins = () => todo('ITALIA', [{ icon: IC.sword, txt: 'Lodi' }, { icon: IC.sword, txt: 'Arcole' }, { icon: IC.sword, txt: 'Rívoli' }], { appear: [0.05, 0.15, 0.25], checks: [[0, 0.1], [1, 0.2], [2, 0.3]], stamp: ['"EL PEQUEÑO CABO"', 0.6, '#2a4a9a'] });
S.height_myth = () => ({ camera: { z0: 1.0, z1: 1.06, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('bg', warmBg(21), { z: 0.5 }),
  lay('ruler', [...Array(10)].map((_, i) => rect(300, 1150 - i * 100, 1600, 3, '#8a6a4a', 'opacity="0.6"') + text(250, 1160 - i * 100, (i * 0.2).toFixed(1), 34, '#c9a86a', MONT)).join(''), { z: 0.9 }),
  lay('people', nap('gen', 800, 1150, 1.16, { expr: 'smile', bicorne: false }) + person(1300, 1150, { k: 1.14, hair: 'blond', expr: 'neutral', outfit: { shirt: '#7a6a5a', shirtS: '#5a4a3a', pants: '#4a4a4a', plain: true } }), { z: 0.9 }),
  lay('m', sticker(800, 260, 'NAPOLEÓN ≈ 1,69 m', 60, YEL, INK) + sticker(1350, 380, 'MEDIA DE SU ÉPOCA ≈ 1,65 m', 50, CREAM, INK), { fixed: true, ...pop(0.1, 1104, 300, 0.7) }),
  lay('cartoon', G('translate(1750,700) rotate(6)', rect(-200, -260, 400, 520, '#f3e3bf', 'filter="url(#shadow)"') + nap('gen', 0, 220, 0.42, { expr: 'shock', headK: 2.1 }) + text(0, 230, 'PROPAGANDA', 40, RED, ANTON)), { fixed: true, ...pop(0.6, 1750, 700) }),
  lay('myth', stamp(800, 700, 'MITO', -12, RED, 120), { fixed: true, ...pop(0.35, 800, 700, 1.8) }), VIG(0.5)] });

// ===== age 28 Egypt =====
S.ch_age28 = () => ageCard(28, 'Capítulo 6: Egipto', 'gen');
function desert() { return bg('#f2c47a', '#f6e2b0') + circ(1700, 300, 120, '#fff4d0') + G('translate(1300,850)', path('M-400,0 L0,-500 L400,0 Z', '#d9a85a') + path('M0,-500 L400,0 L120,0 Z', '#b88a4a')) + G('translate(1850,880)', path('M-220,0 L0,-280 L220,0 Z', '#d9a85a') + path('M0,-280 L220,0 L60,0 Z', '#b88a4a')) + path('M0,850 C500,800 1100,880 1600,840 C1900,820 2100,860 2208,850 L2208,1242 L0,1242 Z', '#e8c27a'); }
S.egypt = () => ({ camera: { z0: 1.0, z1: 1.08, x0: -60, y0: 0, x1: 60, y1: 0 }, layers: [
  lay('d', desert(), { z: 0.6 }),
  lay('army', army(100, 900, 1050, BLUE_SOLDIER, 0.35, 10, false, 12), { z: 0.9 }),
  lay('sci', [0, 1, 2, 3].map(i => person(1000 + i * 150, 1150, { k: 0.5, wig: true, hair: '', glasses: i % 2 ? '#222' : '', expr: 'smile', outfit: { shirt: '#3a3a3a', shirtS: '#2a2a2a', pants: '#3a3a3a', suit: true, tie: '#efeadc' }, ra: [60, 60] })).join('') + book(1050, 900, 0.18, ['', ''], '#5a3a20', -20) + book(1500, 900, 0.18, ['', ''], '#2a4a5a', 15), { z: 1.0, ...fadeIn(0.45) }),
  lay('n', sticker(1300, 250, '+100 CIENTÍFICOS', 70, YEL, INK), { fixed: true, ...pop(0.5, 1300, 250) }), VIG(0.45)] });
S.rosetta = () => ({ camera: { z0: 1.0, z1: 1.12, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('bg', warmBg(31), { z: 0.5 }),
  lay('stone', G('translate(1104,640)', path('M-330,-430 L250,-470 L340,-200 L320,450 L-320,460 L-350,-100 Z', '#3a3a40') + [...Array(18)].map((_, i) => { const y = -380 + i * 46; const c = i < 6 ? '#c9b88a' : i < 12 ? '#a9b8c8' : '#c8a8a8'; return rect(-280, y, 540 - (i % 4) * 30, 12, c, 'rx="6" opacity="0.8"'); }).join('')), { z: 1.0, ...pop(0.02, 1104, 640, 0.8) }),
  lay('tags', sticker(500, 360, 'JEROGLÍFICOS', 46, CREAM, INK) + sticker(480, 640, 'DEMÓTICO', 46, CREAM, INK) + sticker(500, 920, 'GRIEGO', 46, CREAM, INK), { fixed: true, ...pop(0.3, 500, 640, 0.7) }),
  lay('lbl', label(1700, 300, 'PIEDRA DE', 'ROSETTA', 4, 90), { fixed: true, ...pop(0.15, 1700, 300) }), VIG(0.55)] });
S.nile_fleet = () => ({ camera: { z0: 1.0, z1: 1.08, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('sky', bg('#1a1a2a', '#6a3a2a'), { z: 0.3 }),
  lay('sea', waves(800, '#1d2f45', 6), { z: 0.6, shimmer: [12, 5] }),
  lay('fr', ship(700, 850, 0.8, '#e8d8c0') + ship(1200, 880, 0.7, '#e8d8c0'), { z: 0.8, move: [0, 0, 0, 120], moveT: [0.4, 1], rot: [900, 850, 0, 8] }),
  lay('fire', `<g filter="url(#blur6)">${[...Array(10)].map((_, i) => path(`M${600 + i * 70},850 C${590 + i * 70},780 ${640 + i * 70},760 ${620 + i * 70},${650 + (i % 3) * 40} C${680 + i * 70},740 ${690 + i * 70},790 ${670 + i * 70},850 Z`, i % 2 ? '#f6a04b' : '#e5533d')).join('')}</g>` + smoke(900, 500, 2, '#3a3030'), { z: 0.85, ...fadeIn(0.35, 0.15), pulse: [0.5, 0.7, 1] }),
  lay('uk', ship(1800, 820, 0.6, '#f0f0f0'), { z: 0.75, bob: [0, 8, 3, 2, 1800, 820] }),
  lay('lbl', sticker(1800, 260, 'NELSON', 70, RED, '#fff'), { fixed: true, ...pop(0.1, 1800, 260) }), lay('trap', stamp(800, 300, 'ATRAPADO', -8, YEL, 100), { fixed: true, ...pop(0.75, 800, 300, 1.8) }), VIG(0.55)] });
S.escape_egypt = () => ({ camera: { z0: 1.0, z1: 1.08, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('sky', bg('#0a1424', '#24406a') + moon(1800, 250, 60), { z: 0.3 }),
  lay('sea', waves(820, '#14263a', 8), { z: 0.6, shimmer: [12, 5] }),
  lay('army', army(100, 800, 900, BLUE_SOLDIER, 0.3, 10, false, 14) + path('M0,900 L900,880 L900,1242 L0,1242 Z', '#c9a86a', 'opacity="0.0"'), { z: 0.8 }),
  lay('ship', ship(1500, 880, 0.7) + nap('gen', 1400, 880, 0.3, { expr: 'focus' }), { z: 0.9, move: [0, 0, 500, -30], ease: 'in', bob: [0, 8, 3, 2, 1500, 880] }),
  lay('q', text(450, 600, '?', 140, YEL, ANTON) + text(650, 560, '?', 100, YEL, ANTON), { z: 0.8, ...fadeIn(0.5) }),
  lay('lbl', sticker(1104, 200, 'EN SECRETO', 70, CREAM, INK), { fixed: true, ...pop(0.2, 1104, 200) }), VIG(0.6)] });

// ===== age 30 =====
S.ch_age30 = () => ageCard(30, 'Capítulo 7: el jefe', 'gen');
S.brumaire = () => ({ camera: { z0: 1.0, z1: 1.1, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('hall', full('#6a2a2a') + [...Array(8)].map((_, i) => rect(100 + i * 280, 0, 60, 1000, '#d9c49a')).join('') + rect(0, 1000, W, 300, '#4a2020'), { z: 0.6 }),
  lay('pol', [...Array(8)].map((_, i) => person(200 + i * 250, 1150 + (i % 2) * 30, { k: 0.75, wig: true, hair: '', expr: 'shock', outfit: { shirt: '#8a1f2a', shirtS: '#6a1520', pants: '#efeadc', plain: true }, la: [-150, 0] })).join(''), { z: 0.85, move: [0, 0, 0, 60], moveT: [0.3, 0.6] }),
  lay('soldiers', army(150, 2050, 1250, BLUE_SOLDIER, 0.5, 9, false, 18), { z: 1.1, move: [0, 300, 0, 0], moveT: [0.05, 0.3], ease: 'out' }),
  lay('napo', nap('gen', 1104, 1200, 1.3, { expr: 'smile' }), { z: 1.0 }),
  lay('t', stamp(1104, 260, 'PRIMER CÓNSUL', -6, YEL, 100), { fixed: true, ...pop(0.55, 1104, 260, 1.8) }), VIG(0.55)] });
S.alps = () => ({ camera: { z0: 1.0, z1: 1.08, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('bg', `<defs><clipPath id="al"><rect width="1104" height="1242"/></clipPath><clipPath id="ar"><rect x="1104" width="1104" height="1242"/></clipPath></defs><g clip-path="url(#al)">${bg('#4a5a7a', '#c9d3dc')}${path('M0,900 L400,300 L800,900 Z', '#e8eef2')}</g><g clip-path="url(#ar)">${bg('#9aa6b2', '#dfe5ea')}${path('M1104,900 L1500,500 L2000,900 Z', '#c8d0d8')}${rect(1104, 900, 1104, 400, '#e8eef2')}</g>` + rect(1096, 0, 16, H, YEL), { z: 0.5 }),
  lay('horse', G('translate(560,820) rotate(-18)', ell(0, 0, 230, 110, '#f2efe6') + path('M150,-40 L280,-220 L340,-180 L230,20 Z', '#f2efe6') + rect(-180, 60, 36, 260, '#f2efe6') + rect(120, 60, 36, 260, '#f2efe6') + path('M300,-230 C330,-300 260,-300 240,-240', '#3a2a1a') + path('M-220,-20 C-320,-60 -330,40 -260,60', 'none', 'stroke="#c9b89a" stroke-width="40"')) + nap('gen', 560, 830, 0.75, { expr: 'focus', ra: [160, 0], ll: [-60, 60], rl: [60, -60] }) + path('M380,500 Q600,380 800,560', 'none', 'stroke="#c0392b" stroke-width="40" opacity="0.9"'), { z: 1.0 }),
  lay('mule', G('translate(1650,1000)', ell(0, -150, 200, 90, '#7a6a5a') + path('M150,-180 L260,-280 L300,-250 L210,-130 Z', '#7a6a5a') + path('M245,-300 L255,-380 L275,-300 Z M275,-300 L295,-375 L300,-290 Z', '#7a6a5a') + rect(-160, -100, 30, 100, '#7a6a5a') + rect(120, -100, 30, 100, '#7a6a5a')) + nap('gen', 1650, 860, 0.55, { expr: 'neutral', ll: [-60, 60], rl: [60, -60] }), { z: 1.0, ...fadeIn(0.45) }),
  lay('t', text(552, 140, 'EL CUADRO', 80, '#fff', ANTON + ' stroke="#1a0f0a" stroke-width="8" paint-order="stroke"') + text(1656, 140, 'LA REALIDAD', 80, YEL, ANTON + ' stroke="#1a0f0a" stroke-width="8" paint-order="stroke"'), { fixed: true, ...fadeIn(0.02) }), VIG(0.4)] });
S.code = () => ({ camera: { z0: 1.0, z1: 1.1, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('bg', warmBg(41) + glow(1104, 600, 600, 400, '#f6d79b', 0.3), { z: 0.5 }),
  lay('book', book(1104, 600, 1.5, ['CÓDIGO', 'CIVIL'], '#2a3f7a'), { z: 1.0, ...pop(0.02, 1104, 600, 0.6) }),
  lay('year', sticker(1104, 1080, '1804', 70, YEL, INK), { fixed: true, ...pop(0.2, 1104, 1080) }),
  lay('es', sticker(1750, 400, 'INFLUYÓ HASTA EN ESPAÑA', 50, CREAM, INK, 5), { fixed: true, ...pop(0.7, 1750, 400) }),
  lay('eq', sticker(450, 400, 'MISMAS LEYES PARA TODOS', 50, CREAM, INK, -5), { fixed: true, ...pop(0.35, 450, 400) }), VIG(0.55)] });

// ===== age 35 =====
S.ch_age35 = () => ageCard(35, 'Capítulo 8: el emperador', 'emp', 'smile');
function cathedral() { let s = bg('#3a2a3a', '#1a1018'); for (let i = 0; i < 6; i++) s += path(`M${120 + i * 380},1242 L${120 + i * 380},300 Q${310 + i * 380},50 ${500 + i * 380},300 L${500 + i * 380},1242 Z`, '#4a3a4a') + path(`M${200 + i * 380},900 L${200 + i * 380},380 Q${310 + i * 380},220 ${420 + i * 380},380 L${420 + i * 380},900 Z`, ['#6a4a8a', '#8a3a4a', '#3a5a8a'][i % 3], 'opacity="0.8"'); return s + rect(0, 1000, W, 300, '#5a2a2a') + glow(1104, 400, 700, 300, '#f6d79b', 0.3); }
S.coronation = () => ({ camera: { z0: 1.0, z1: 1.12, x0: 0, y0: 0, x1: 0, y1: -40 }, layers: [
  lay('cath', cathedral(), { z: 0.6 }),
  lay('pope', person(1550, 1200, { k: 1.15, mitre: true, hair: 'grey', expr: 'shock', outfit: { shirt: '#f4f1e8', shirtS: '#e2dccd', pants: '#f4f1e8', plain: true, robe: '#f4f1e8' } }), { z: 0.9 }),
  lay('napo', nap('emp', 950, 1200, 1.3, { expr: 'focus', laurel: false, la: [-175, 0], ra: [175, 0] }), { z: 1.0 }),
  lay('crown', crown(950, 320, 0.7), { z: 1.0, move: [600, 120, 0, 0], moveT: [0.55, 0.8] }),
  lay('date', sticker(560, 200, '2 · DIC · 1804', 60, CREAM, INK, -4), { fixed: true, ...pop(0.04, 560, 200) }),
  lay('notre', sticker(1650, 200, 'NOTRE DAME', 60, YEL, INK, 4), { fixed: true, ...pop(0.15, 1650, 200) }), VIG(0.55)] });
S.emperor = () => ({ camera: { z0: 1.0, z1: 1.08, x0: 0, y0: 30, x1: 0, y1: -30 }, layers: [
  lay('bg', rbg('#8a1f2a', '#1a0508') + [...Array(20)].map((_, i) => G(`translate(${(i % 5) * 480 + 100},${Math.floor(i / 5) * 330 + 100}) scale(0.5)`, path('M0,-60 C30,-40 40,0 0,60 C-40,0 -30,-40 0,-60 Z', '#d9a72e', 'opacity="0.25"'))).join(''), { z: 0.5 }),
  lay('throne', G('translate(1104,1150)', rect(-260, -800, 520, 800, '#d9a72e', 'rx="40"') + rect(-220, -760, 440, 600, '#2a3f9a', 'rx="30"')), { z: 0.8 }),
  lay('napo', nap('emp', 1104, 1180, 1.4, { expr: 'smile' }), { z: 1.0 }),
  lay('t', label(1104, 230, 'NAPOLEÓN I', 'emperador de los franceses', 0, 120), { fixed: true, ...pop(0.15, 1104, 230) }), EMB(5), VIG(0.55)] });
S.todo2 = () => todo('LISTA DE TAREAS', [{ icon: IC.hat, txt: 'General' }, { icon: IC.star, txt: 'Jefe de Francia' }, { icon: IC.crown, txt: 'Emperador' }, { icon: IC.globe, txt: 'Europa', sub: '(siguiente…)' }], { appear: [0.05, 0.2, 0.36, 0.6], checks: [[0, 0.12], [1, 0.3], [2, 0.5]] });
S.austerlitz = () => ({ camera: { z0: 1.0, z1: 1.08, x0: -40, y0: 0, x1: 40, y1: 0 }, layers: [
  lay('sky', bg('#c9b89a', '#f6e2b0') + circ(1700, 300, 130, '#fff4d0'), { z: 0.3 }),
  lay('fog', hills(800, '#8a8a6a', '#6a6a4a') + fog(700, 300, '#fff', 0.5, 4), { z: 0.6 }),
  lay('enemy', army(1250, 2100, 980, { shirt: '#f4f1e8', shirtS: '#dcd6c8', pants: '#f4f1e8', plain: true }, 0.4, 10, true, 21) + army(1300, 2150, 1100, GREEN_SOLDIER, 0.45, 10, true, 22), { z: 0.9, move: [0, 0, -300, 0], moveT: [0.2, 0.55] }),
  lay('fr', army(100, 900, 1080, BLUE_SOLDIER, 0.45, 10, false, 23), { z: 0.95, move: [0, 0, 450, 0], moveT: [0.55, 0.85], ease: 'in' }),
  lay('sun', sticker(1104, 200, 'AUSTERLITZ · 1805', 70, YEL, INK), { fixed: true, ...pop(0.02, 1104, 200) }),
  lay('mw', stamp(1104, 600, 'OBRA MAESTRA', -8, '#2e8b3e', 110), { fixed: true, ...pop(0.85, 1104, 600, 1.8) }), VIG(0.45)] });
S.trafalgar = () => ({ camera: { z0: 1.0, z1: 1.08, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('sky', bg('#4a5a6a', '#9aa6b2'), { z: 0.3 }),
  lay('sea', waves(800, '#2a4a6a', 10), { z: 0.6, shimmer: [12, 5] }),
  lay('ships', ship(600, 860, 0.6, '#e8d8c0') + ship(1000, 900, 0.55, '#e8d8c0') + ship(1600, 840, 0.65, '#f4f4f4') + smoke(800, 650, 1.5, '#d0c8c0') + smoke(1300, 650, 1.5, '#d0c8c0'), { z: 0.8, bob: [0, 6, 3, 1.5, 1104, 860] }),
  lay('l', sticker(1104, 200, 'TRAFALGAR · 1805', 70, RED, '#fff'), { fixed: true, ...pop(0.1, 1104, 200) }),
  lay('n', stamp(1104, 520, 'PESADILLA: GRAN BRETAÑA', -6, RED, 70), { fixed: true, ...pop(0.7, 1104, 520, 1.6) }), VIG(0.5)] });
S.europe_map = () => ({ camera: { z0: 1.0, z1: 1.1, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('map', mapBase(), { z: 1 }),
  lay('emp', path('M600,560 C700,450 1000,380 1300,360 C1500,340 1650,420 1700,560 C1700,700 1550,850 1400,900 C1250,960 1100,1000 960,1000 C820,1000 700,960 620,900 C560,820 560,680 600,560 Z', '#2a4a9a', 'opacity="0.55"'), { z: 1, scale: [900, 700, 0.3, 1, 0.05, 0.5] }),
  lay('emplbl', sticker(1150, 300, 'IMPERIO FRANCÉS', 64, '#2a4a9a', '#fff'), { fixed: true, ...pop(0.35, 1150, 300) }),
  lay('spain', path('M380,800 C460,760 600,760 640,820 C660,900 600,1000 500,1010 C420,1010 360,940 380,800 Z', '#e3d3a8') + text(510, 900, 'ESPAÑA', 44, '#5a4a2a', ANTON), { z: 1 }),
  lay('jose', G('translate(510,880)', crown(0, -110, 0.35)) + sticker(560, 1120, 'JOSÉ I (TU HERMANO)', 50, CREAM, INK), { z: 1, ...pop(0.7, 510, 860) }), VIG(0.4)] });
S.spain = () => ({ camera: { z0: 1.0, z1: 1.08, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('bg', bg('#c97a3a', '#f2c47a') + path('M0,800 C400,600 700,700 1000,550 C1300,450 1600,650 2208,600 L2208,1242 L0,1242 Z', '#a86a3a') + path('M0,1000 C600,900 1200,1000 2208,950 L2208,1242 L0,1242 Z', '#8a5a30'), { z: 0.5 }),
  lay('guer', [...Array(6)].map((_, i) => person(200 + i * 180, 1150, { k: 0.6, hair: 'dark', beard: '#2a1a10', hat: '#2a1a10', expr: 'focus', outfit: { shirt: '#6a3a2a', shirtS: '#4a2a1a', pants: '#3a2a1a', plain: true }, ra: [130, 20] })).join(''), { z: 0.9, move: [-200, 0, 100, 0] }),
  lay('fr', army(1350, 2150, 1150, BLUE_SOLDIER, 0.42, 7, true, 31), { z: 0.9 }),
  lay('err', stamp(1104, 300, 'ERROR', -10, RED, 140), { fixed: true, ...pop(0.02, 1104, 300, 1.8) }),
  lay('g', sticker(1104, 560, 'GUERRA DE GUERRILLAS', 64, CREAM, INK), { fixed: true, ...pop(0.4, 1104, 560) }), VIG(0.5)] });

// ===== age 40 =====
S.ch_age40 = () => ageCard(40, 'Capítulo 9: el heredero', 'emp');
S.divorce = () => ({ camera: { z0: 1.0, z1: 1.08, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('bg', rbg('#5a3a4a', '#1a0e14'), { z: 0.5 }),
  lay('n', nap('emp', 700, 1200, 1.3, { expr: 'sad', laurel: false }), { z: 1.0, move: [0, 0, -120, 0], moveT: [0.3, 0.9] }),
  lay('j', woman(1500, 1200, 1.25, '#4a2a1a', '#e8d6e0', { expr: 'sad' }), { z: 1.0, move: [0, 0, 120, 0], moveT: [0.3, 0.9] }),
  lay('heart', G('translate(1104,500) scale(3)', path('M0,30 C-60,-20 -40,-80 0,-50 C40,-80 60,-20 0,30 Z', '#e5533d') + path('M0,-50 L-10,-20 L8,0 L-6,30', 'none', 'stroke="#1a0e14" stroke-width="6"')), { fixed: true, ...pop(0.25, 1104, 500, 0.5) }),
  lay('div', stamp(1104, 900, 'DIVORCIO · 1809', -8, RED, 80), { fixed: true, ...pop(0.5, 1104, 900, 1.8) }), VIG(0.6)] });
S.marie_louise = () => ({ camera: { z0: 1.0, z1: 1.08, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('bg', rbg('#6a5a7a', '#1a1424') + glow(1104, 500, 600, 400, '#f6d79b', 0.25), { z: 0.5 }),
  lay('c', nap('emp', 800, 1200, 1.3, { expr: 'smile' }) + woman(1300, 1200, 1.25, '#c9a060', '#f4f1e8', { crown: true }), { z: 1.0 }),
  lay('baby', G('translate(1700,700)', circ(0, 0, 160, '#f3e3bf') + circ(0, 0, 160, 'none', 'stroke="#d9a72e" stroke-width="12"')) + nap('baby', 1700, 840, 0.8, { expr: 'smile' }) + crown(1700, 520, 0.4), { fixed: true, ...pop(0.6, 1700, 700) }),
  lay('l', label(1300, 230, 'MARÍA LUISA', '(de Austria)', 3, 90), { fixed: true, ...pop(0.1, 1300, 230) }),
  lay('rr', sticker(1700, 1000, 'REY DE ROMA · 1811', 46, YEL, INK), { fixed: true, ...pop(0.75, 1700, 1000) }), VIG(0.55)] });

// ===== age 42 Russia =====
S.ch_age42 = () => ageCard(42, 'Capítulo 10: Rusia', 'gen');
S.russia_invade = () => ({ camera: { z0: 1.0, z1: 1.1, x0: 60, y0: 0, x1: -60, y1: 0 }, layers: [
  lay('sky', bg('#8a9aa8', '#d9d4c8'), { z: 0.3 }),
  lay('land', hills(850, '#8a8a6a', '#6a6a4a'), { z: 0.6 }),
  lay('a1', army(0, 2208, 900, BLUE_SOLDIER, 0.25, 30, false, 41) + army(0, 2208, 1000, BLUE_SOLDIER, 0.32, 26, false, 42) + army(0, 2208, 1130, BLUE_SOLDIER, 0.42, 20, false, 43), { z: 0.9, move: [-200, 0, 200, 0], ease: 'lin' }),
  lay('n', text(1104, 380, '+600.000', 200, '#fff', ANTON + ' stroke="#1a0f0a" stroke-width="12" paint-order="stroke"') + text(1104, 480, 'SOLDADOS', 70, YEL, ANTON + ' stroke="#1a0f0a" stroke-width="8" paint-order="stroke"'), { fixed: true, ...pop(0.4, 1104, 380, 0.6) }),
  lay('err', stamp(1750, 220, 'TU MAYOR ERROR', 8, RED, 60), { fixed: true, ...pop(0.1, 1750, 220, 1.8) }), VIG(0.45)] });
function moscow(burning) { let s = bg(burning ? '#3a1a10' : '#9aa6b2', burning ? '#c9622a' : '#dfe5ea'); for (let i = 0; i < 7; i++) { const x = 150 + i * 300; s += rect(x, 600, 200, 500, '#d9c49a') + rect(x + 70, 450, 60, 150, '#d9c49a') + path(`M${x + 40},460 C${x + 40},330 ${x + 160},330 ${x + 160},460 Z`, ['#2e8b3e', '#d9a72e', '#2a5bd7', RED][i % 4]) + rect(x + 96, 280, 8, 60, '#d9a72e'); } return s + rect(0, 1050, W, 300, burning ? '#3a2a20' : '#efe8dc'); }
S.russia_retreat = () => ({ camera: { z0: 1.0, z1: 1.08, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('city', moscow(true), { z: 0.6 }),
  lay('fire', `<g filter="url(#blur6)">${[...Array(16)].map((_, i) => path(`M${80 + i * 140},1050 C${60 + i * 140},850 ${140 + i * 140},800 ${110 + i * 140},${560 + (i % 3) * 80} C${200 + i * 140},780 ${210 + i * 140},900 ${190 + i * 140},1050 Z`, i % 2 ? '#f6a04b' : '#e5533d')).join('')}</g>` + smoke(1104, 250, 4, '#2a1a1a'), { z: 0.7, pulse: [0.4, 0.75, 1], ...fadeIn(0.2, 0.3) }),
  lay('napo', nap('gen', 1104, 1220, 1.15, { expr: 'shock' }), { z: 1.0 }),
  lay('l', sticker(1104, 160, 'MOSCÚ: VACÍA… Y EN LLAMAS', 60, CREAM, INK), { fixed: true, ...pop(0.55, 1104, 160) }), VIG(0.55)] });
S.winter = () => ({ camera: { z0: 1.0, z1: 1.08, x0: -40, y0: 0, x1: 40, y1: 0 }, layers: [
  lay('snow', snowGround(), { z: 0.6 }),
  lay('army', army(200, 2000, 1000, { shirt: '#4a5a7a', shirtS: '#3a4a6a', pants: '#8a8a8a', plain: true }, 0.38, 14, true, 51), { z: 0.9, move: [100, 0, -150, 0], ease: 'lin' }),
  lay('napo', nap('gen', 1104, 1220, 1.0, { expr: 'sad' }), { z: 1.0 }),
  lay('fall', snowfall(9, 260), { z: 1.3, move: [200, -300, -100, 300], ease: 'lin' }),
  lay('tags', sticker(400, 250, 'HAMBRE', 60, CREAM, INK, -5) + sticker(1104, 200, 'FRÍO', 60, CREAM, INK, 3) + sticker(1800, 250, '-30 °C', 60, '#4aa3e8', '#fff', -3), { fixed: true, ...pop(0.2, 1104, 220, 0.6) }), VIG(0.45)] });
S.russia_stats = () => ({ camera: { z0: 1.0, z1: 1.05, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('bg', warmBg(61), { z: 0.5 }),
  lay('bar1', rect(400, 300, 1400, 200, '#2a4a9a', 'rx="20"') + text(1100, 430, 'IDA: +600.000', 90, '#fff', ANTON), { fixed: true, reveal: [400, 1800, 0.05, 0.25] }),
  lay('bar2', rect(400, 650, 220, 200, RED, 'rx="20"') + text(900, 780, 'VUELTA: UNA PEQUEÑA PARTE', 70, '#fff', ANTON), { fixed: true, ...fadeIn(0.45) }),
  lay('skull', text(1104, 1080, 'CIENTOS DE MILES SE QUEDAN EN EL CAMINO', 54, '#e8d6ae', ANTON), { fixed: true, ...fadeIn(0.7) }), VIG(0.55)] });

// ===== age 44 =====
S.ch_age44 = () => ageCard(44, 'Capítulo 11: la caída', 'gen', 'sad');
S.leipzig = () => ({ camera: { z0: 1.0, z1: 1.08, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('map', mapBase(), { z: 1 }),
  lay('fr', path('M600,560 C700,500 900,520 1000,560 L1080,700 C1060,820 1000,880 940,900 C860,920 760,900 700,860 C620,800 580,700 600,560 Z', '#2a4a9a', 'opacity="0.6"'), { z: 1 }),
  lay('arrows', [[1800, 400], [1900, 800], [350, 300], [1500, 1100], [1700, 200]].map(([x, y]) => path(`M${x},${y} Q${(x + 840) / 2},${(y + 700) / 2 - 80} 880,700`, 'none', `stroke="${RED}" stroke-width="22" stroke-linecap="round"`)).join(''), { z: 1, reveal: [300, 2000, 0.05, 0.35] }),
  lay('l', sticker(1104, 160, 'TODA EUROPA CONTRA TI', 66, RED, '#fff'), { fixed: true, ...pop(0.05, 1104, 160) }),
  lay('ab', stamp(860, 700, 'ABDICA · 1814', -10, '#1a0f0a', 90), { fixed: true, ...pop(0.8, 860, 700, 1.8) }), VIG(0.4)] });
S.elba = () => ({ camera: { z0: 1.0, z1: 1.1, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('sky', bg('#7aa6c2', '#f2d9b0'), { z: 0.3 }),
  lay('sea', waves(800, '#3a7aa0', 12), { z: 0.6, shimmer: [12, 5] }),
  lay('isl', island(1104, 860, 0.9, '#8a7a4a'), { z: 0.8 }),
  lay('napo', nap('gen', 1104, 700, 0.5, { expr: 'sad' }) + crown(1104, 330, 0.25), { z: 0.8 }),
  lay('l', sticker(1104, 160, 'ISLA DE ELBA', 70, YEL, INK), { fixed: true, ...pop(0.1, 1104, 160) }),
  lay('emp', sticker(1700, 450, 'EMPERADOR… DE ESTO', 50, CREAM, INK, 5), { fixed: true, ...pop(0.6, 1700, 450) }), VIG(0.4)] });
S.elba_escape = () => ({ camera: { z0: 1.0, z1: 1.08, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('sky', bg('#0a1424', '#24406a') + moon(400, 250, 60), { z: 0.3 }),
  lay('sea', waves(820, '#14263a', 13), { z: 0.6, shimmer: [12, 5] }),
  lay('isl', island(300, 850, 0.5, '#1a2a2a'), { z: 0.7 }),
  lay('ship', ship(900, 880, 0.6) + nap('gen', 800, 880, 0.25, { expr: 'smile' }), { z: 0.9, move: [-200, 0, 700, 0], bob: [0, 8, 3, 2, 900, 880] }),
  lay('cal', sticker(1650, 250, '10 MESES', 70, YEL, INK), { fixed: true, ...pop(0.05, 1650, 250) }), VIG(0.55)] });
S.laffrey = () => ({ camera: { z0: 1.0, z1: 1.12, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('bg', bg('#8a9aa8', '#dcd6c8') + hills(900, '#7a8a6a', '#5a6a4a'), { z: 0.5 }),
  lay('reg', army(1250, 2150, 1150, BLUE_SOLDIER, 0.55, 8, true, 71), { z: 0.9 }),
  lay('napo', nap('gen', 700, 1200, 1.3, { expr: 'focus', la: [-80, -20], ra: [80, 20] }), { z: 1.0 }),
  lay('q', parchment(700, 260, 1100, 280, -2) + G('rotate(-2 700 260)', text(700, 240, '"Si alguno quiere matar', 54, INK, SERIF) + text(700, 310, 'a su emperador, aquí estoy"', 54, INK, SERIF)), { fixed: true, ...pop(0.4, 700, 260, 0.7) }), VIG(0.5)] });
S.laffrey_join = () => ({ camera: { z0: 1.0, z1: 1.08, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('bg', bg('#c9a87a', '#f6e2b0') + hills(900, '#8a8a5a', '#6a6a3a'), { z: 0.5 }),
  lay('army', [...Array(9)].map((_, i) => person(200 + i * 210, 1180, { k: 0.6, hair: 'cap', hairColor: '#1a1a2a', expr: 'smile', outfit: BLUE_SOLDIER, ra: [165, 0], la: [-165, 0] })).join(''), { z: 0.9, bob: [0, 12, 0.5, 0] }),
  lay('napo', nap('gen', 1104, 1220, 1.1, { expr: 'smile', ra: [150, 20] }), { z: 1.0 }),
  lay('v', text(1104, 260, '¡VIVA EL EMPERADOR!', 130, YEL, ANTON + ' stroke="#1a0f0a" stroke-width="10" paint-order="stroke"'), { fixed: true, ...pop(0.2, 1104, 260, 0.6) }), VIG(0.45)] });

// ===== age 45 Waterloo =====
S.ch_age45 = () => ageCard(45, 'Capítulo 12: Waterloo', 'gen');
S.waterloo = () => ({ camera: { z0: 1.0, z1: 1.08, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('sky', bg('#5a5a6a', '#b9b0a0'), { z: 0.3 }),
  lay('field', hills(900, '#6a7a4a', '#4a5a3a'), { z: 0.6 }),
  lay('fr', army(100, 900, 1150, BLUE_SOLDIER, 0.45, 9, false, 81), { z: 0.9 }),
  lay('uk', army(1300, 2150, 1150, RED_SOLDIER, 0.45, 9, true, 82), { z: 0.9 }),
  lay('w', label(1700, 330, 'WELLINGTON', '', 4, 80) + label(1750, 500, 'BLÜCHER', '(prusianos)', -3, 70), { fixed: true, ...pop(0.55, 1750, 420) }),
  lay('d', sticker(560, 250, '18 · JUNIO · 1815', 64, CREAM, INK, -4), { fixed: true, ...pop(0.05, 560, 250) }), VIG(0.45)] });
S.waterloo_lost = () => ({ camera: { z0: 1.0, z1: 1.12, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('sky', bg('#3a2a2a', '#8a6a5a'), { z: 0.3 }),
  lay('field', hills(900, '#4a4a3a', '#3a3a2a') + smoke(500, 600, 2.5, '#5a5050') + smoke(1700, 600, 2.5, '#5a5050'), { z: 0.6 }),
  lay('pr', army(1400, 2200, 1100, { shirt: '#1a2a4a', shirtS: '#121e36', pants: '#3a3a3a', plain: true }, 0.4, 8, true, 91), { z: 0.9, move: [500, 0, 0, 0], moveT: [0.15, 0.45] }),
  lay('napo', nap('gen', 900, 1220, 1.25, { expr: 'sad' }), { z: 1.0 }),
  lay('end', stamp(1104, 300, 'DERROTA FINAL', -8, RED, 110), { fixed: true, ...pop(0.6, 1104, 300, 1.8) }), VIG(0.6)] });
S.todo3 = () => todo('LISTA DE TAREAS', [{ icon: IC.crown, txt: 'Emperador' }, { icon: IC.globe, txt: 'Europa' }, { icon: IC.snow, txt: 'Rusia' }], { appear: [0.02, 0.04, 0.06], checks: [[0, 0.05], [1, 0.07], [2, 0.09]], strikes: [[0, 0.3], [1, 0.52], [2, 0.75]], stamp: ['GAME OVER', 0.9] });

// ===== St Helena =====
S.ch_age46 = () => ageCard(46, 'Capítulo 13: Santa Elena', 'old', 'sad');
S.st_helena = () => ({ camera: { z0: 1.0, z1: 1.15, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('globe', full('#0a1424') + circ(1104, 640, 520, '#2a5a8a') + path('M1000,250 C1200,200 1350,300 1300,450 C1250,600 1100,700 1150,900 C1100,1000 950,900 920,700 C880,500 880,320 1000,250 Z', '#c9b07a') + path('M1350,350 C1500,300 1600,450 1550,650 C1500,850 1400,1000 1350,900 C1300,800 1400,600 1350,350 Z', '#c9b07a', 'opacity="0.6"') + circ(1220, 820, 14, RED), { z: 1 }),
  lay('ring', circ(1220, 820, 60, 'none', `stroke="${YEL}" stroke-width="10"`), { z: 1, pulse: [1, 0.4, 1] }),
  lay('l', sticker(1700, 820, 'SANTA ELENA', 64, YEL, INK), { z: 1, ...pop(0.1, 1700, 820) }),
  lay('km', sticker(600, 250, '≈ 2.000 KM DE LA COSTA', 56, CREAM, INK, -3), { fixed: true, ...pop(0.6, 600, 250) }), VIG(0.5)] });
S.longwood = () => ({ camera: { z0: 1.0, z1: 1.08, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('bg', bg('#6a7a7a', '#a9b0a8') + `<g filter="url(#blur6)">${[...Array(40)].map((_, i) => line(i * 60, 0, i * 60 - 100, H, '#cfd6d8', 2, 'opacity="0.4"')).join('')}</g>` + G('translate(1104,950)', rect(-500, -400, 1000, 400, '#c9c0a8') + path('M-540,-400 L0,-600 L540,-400 Z', '#6a5a4a') + rect(-60, -200, 120, 200, '#3a2a20') + [-350, -200, 200, 350].map(x => rect(x - 50, -320, 100, 110, '#3a4a5a')).join('')) + rect(0, 950, W, 300, '#5a6a4a'), { z: 0.6 }),
  lay('guards', person(300, 1180, { k: 0.85, hair: 'cap', hairColor: '#1a1a1a', expr: 'neutral', outfit: RED_SOLDIER }) + person(1900, 1180, { k: 0.85, hair: 'cap', hairColor: '#1a1a1a', expr: 'neutral', outfit: RED_SOLDIER, flip: true }), { z: 0.9 }),
  lay('napo', nap('old', 1104, 1220, 0.95, { expr: 'sad', armsBehind: true }), { z: 1.0, move: [-150, 0, 150, 0], ease: 'lin' }),
  lay('l', sticker(1104, 160, 'LONGWOOD HOUSE', 60, CREAM, INK), { fixed: true, ...pop(0.05, 1104, 160) }), VIG(0.55)] });

S.ch_age51 = () => ageCard(51, 'Epílogo', 'old', 'sad');
S.death = () => ({ camera: { z0: 1.0, z1: 1.1, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('room', full('#2a2420') + glow(1500, 400, 300, 300, '#f6d79b', 0.35) + G('translate(1500,420)', rect(-6, 0, 12, 60, '#e8e0d0') + path('M0,-30 C10,-10 8,0 0,0 C-8,0 -10,-10 0,-30 Z', '#f6c66b')) + rect(0, 950, W, 300, '#1a1410'), { z: 0.6 }),
  lay('bed', rect(500, 760, 1200, 180, '#e8e0d0', 'rx="30"') + rect(480, 900, 1240, 60, '#5a3a24') + ell(650, 760, 120, 50, '#f4f1e8') + person(1000, 880, { k: 0.6, hair: 'dark', expr: 'sad', outfit: { shirt: '#f4f1e8', shirtS: '#e2dccd', pants: '#f4f1e8', plain: true } }).replace('<g transform="translate(1000,880)', '<g transform="translate(700,770) rotate(-90)') + path('M780,700 L1650,700 L1660,880 L780,880 Z', '#8a9aa8'), { z: 0.9 }),
  lay('date', sticker(1104, 160, '5 · MAYO · 1821', 70, CREAM, INK), { fixed: true, ...pop(0.05, 1104, 160) }),
  lay('words', parchment(1104, 1080, 1300, 220, 0) + text(1104, 1100, '"Francia… el ejército… Josefina"', 60, INK, `font-family="Liberation Serif" font-style="italic"`), { fixed: true, ...pop(0.7, 1104, 1080, 0.8) }), VIG(0.65)] });
S.return_paris = () => ({ camera: { z0: 1.0, z1: 1.12, x0: 0, y0: 40, x1: 0, y1: -40 }, layers: [
  lay('dome', bg('#2a3a5a', '#c9a87a') + G('translate(1104,1000)', rect(-600, -300, 1200, 300, '#d9cfb4') + [...Array(10)].map((_, i) => rect(-560 + i * 120, -280, 40, 260, '#c9bd9c')).join('') + rect(-300, -500, 600, 200, '#d9cfb4') + path('M-280,-500 C-280,-800 280,-800 280,-500 Z', '#d9a72e') + rect(-20, -900, 40, 140, '#d9a72e')), { z: 0.6 }),
  lay('sarc', G('translate(1104,1150)', rect(-380, -160, 760, 160, '#7a2a2a', 'rx="40"') + rect(-420, -30, 840, 40, '#5a1a1a', 'rx="10"')), { z: 1.0 }),
  lay('l', sticker(1104, 160, 'LOS INVÁLIDOS · PARÍS', 64, YEL, INK), { fixed: true, ...pop(0.4, 1104, 160) }),
  lay('y', sticker(500, 400, '1840', 70, CREAM, INK, -4), { fixed: true, ...pop(0.05, 500, 400) }), VIG(0.5)] });
S.legacy = () => ({ camera: { z0: 1.0, z1: 1.06, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('bg', warmBg(91), { z: 0.5 }),
  lay('a', nap('kid', 400, 1150, 1.0, { expr: 'sad' }), { z: 1.0, ...fadeIn(0.02) }),
  lay('b', nap('emp', 1104, 1150, 1.15, { expr: 'smile' }), { z: 1.0, ...fadeIn(0.3) }),
  lay('c', nap('old', 1800, 1150, 1.0, { expr: 'sad' }), { z: 1.0, ...fadeIn(0.72) }),
  lay('arrows', path('M600,700 L850,700', 'none', 'stroke="#e8d6ae" stroke-width="14"') + path('M840,680 L880,700 L840,720 Z', '#e8d6ae') + path('M1350,700 L1600,700', 'none', 'stroke="#e8d6ae" stroke-width="14"') + path('M1590,680 L1630,700 L1590,720 Z', '#e8d6ae'), { z: 1.0, reveal: [600, 1640, 0.2, 0.75] }), EMB(91), VIG(0.55)] });
S.ending = () => ({ camera: { z0: 1.0, z1: 1.08, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('bg', warmBg(99), { z: 0.5 }),
  lay('napo', nap('gen', 1500, 1200, 1.35, { expr: 'smile', ra: [100, 50] }), { z: 1.0 }),
  lay('t', label(700, 420, '¿Y TÚ?', '¿habrías hecho algo diferente?', -5, 160), { fixed: true, ...pop(0.3, 700, 420) }),
  lay('c', sticker(700, 800, 'TE LEO EN LOS COMENTARIOS', 50, YEL, INK), { fixed: true, ...pop(0.65, 700, 800) }), EMB(99), VIG(0.55)] });

module.exports = S;
