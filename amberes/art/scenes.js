const L = require('./lib');
const { W, H, wrap, lin, rad, rect, circ, ell, path, line, text, ANTON, MONT, full, skyNight, moon,  skyline, fog, vignette, person, dummyHead, bars, srand, R, uid, SKIN, SKIN_S } = L;

const lay = (name, inner, anim = {}) => ({ name, svg: wrap(inner), anim });
const G = (tr, inner) => `<g transform="${tr}">${inner}</g>`;
const VIG = (o = 0.5) => lay('vig', vignette(o), { fixed: true });
const grad = (stops, x2 = 0, y2 = 1) => { const g = uid('gr'); return [`<defs>${lin(g, stops, 0, 0, x2, y2)}</defs>`, `url(#${g})`]; };
const bg = (top, bottom) => { const [d, u] = grad([[0, top], [1, bottom]]); return d + full(u); };
const glow = (x, y, rx, ry, c = '#f6d79b', o = 0.3) => `<g filter="url(#blur60)">${ell(x, y, rx, ry, c, `opacity="${o}"`)}</g>`;
const YEL = '#f2d14a', INK = '#111a26';

function badge(x, y, txt, size = 60, bgc = YEL, fg = '#111') {
  const w = txt.length * size * 0.5 + 60;
  return rect(x - w / 2, y - size * 0.95, w, size * 1.45, bgc, 'rx="14"') + text(x, y + size * 0.22, txt, size, fg, ANTON + ' letter-spacing="1"');
}
const B = (txt, y = 330, fade = [0.03, 0.12], size = 62, bgc = INK, fg = YEL) => lay('badge', badge(621, y, txt, size, bgc, fg), { fixed: true, fade: [fade[0], fade[1], 0, 1], move: [0, 30, 0, 0], moveT: fade, ease: 'out' });
const popIn = (t0, cx = 621, cy = 1104, s0 = 0.6) => ({ fade: [t0, t0 + 0.06, 0, 1], scale: [cx, cy, s0, 1, t0, t0 + 0.1], ease: 'out' });

// ---------- outfits / cast ----------
const SUIT = { shirt: '#3a3f4e', shirtS: '#2c303c', pants: '#2a2e3a', suit: true, tie: '#8c2f2f' };
const BLACK = { shirt: '#2c2f37', shirtS: '#212329', pants: '#1c1e24', plain: true };
const GUARDO = { shirt: '#4a5a72', shirtS: '#3c4a60', pants: '#2a3242', plain: true };
const NOTAR = { hair: 'grey', hairColor: '#8f8a84', mustache: '#6f6a64', expr: 'smile' };
const GENIUS = { hair: 'dark', glasses: '#111', expr: 'focus' };
const MONSTER = { hair: 'bald', beard: '#3a2a20', wide: 1.3, expr: 'focus' };
const KING = { hair: 'grey', hairColor: '#e2ded6', hat: '#3a3530', mustache: '#e2ded6', expr: 'neutral' };
const SPEEDY = { hair: 'blond2', hairColor: '#4a3020', expr: 'shock' };
const P = (x, y, k, who, outfit, extra = {}) => person(x, y, { ...who, k, outfit, ...extra });

// ---------- props ----------
function diamond(x, y, s = 1, c = '#bfe9ff', rot = 0) {
  return G(`translate(${x},${y}) rotate(${rot}) scale(${s})`,
    path('M-40,-14 L-24,-34 L24,-34 L40,-14 L0,40 Z', c) + path('M-40,-14 L40,-14 L0,40 Z', '#8fd0f0', 'opacity="0.7"') +
    path('M-24,-34 L-10,-14 L0,-34 L10,-14 L24,-34', 'none', 'stroke="#fff" stroke-width="2.5" opacity="0.8"') + path('M-10,-14 L0,40 L10,-14', 'none', 'stroke="#fff" stroke-width="2" opacity="0.6"') +
    path('M-20,-30 L-8,-30 L-14,-20 Z', '#fff', 'opacity="0.9"'));
}
function goldBar(x, y, s = 1, rot = 0) { return G(`translate(${x},${y}) rotate(${rot}) scale(${s})`, path('M-70,20 L70,20 L52,-20 L-52,-20 Z', '#d9a72e') + path('M-52,-20 L52,-20 L44,-30 L-44,-30 Z', '#f2cb5a') + rect(-30, -8, 60, 12, '#c48f1e', 'rx="3"')); }
function necklace(x, y, s = 1) { let o = ''; for (let i = 0; i < 22; i++) { const a = Math.PI * i / 21; o += circ(Math.cos(a) * 90, Math.sin(a) * 70, 9, i % 4 ? '#f2cb5a' : '#e5533d'); } return G(`translate(${x},${y}) scale(${s})`, o); }
function watch(x, y, s = 1) { return G(`translate(${x},${y}) scale(${s})`, rect(-18, -70, 36, 140, '#6b5a44', 'rx="8"') + circ(0, 0, 38, '#d9a72e') + circ(0, 0, 30, '#f7f3ea') + line(0, 0, 0, -20, '#111', 4) + line(0, 0, 14, 6, '#111', 4)); }
function scatter(n, x0, x1, y0, y1, seed = 3, big = 1) {
  srand(seed); let s = '';
  for (let i = 0; i < n; i++) {
    const r = R(0, 1), x = R(x0, x1), y = R(y0, y1);
    if (r < 0.55) s += diamond(x, y, R(0.25, 0.6) * big, ['#bfe9ff', '#e6f6ff', '#ffd6f0', '#d6fff0'][i % 4], R(-40, 40));
    else if (r < 0.7) s += goldBar(x, y, R(0.3, 0.55) * big, R(-30, 30));
    else if (r < 0.8) s += necklace(x, y, R(0.3, 0.5) * big);
    else if (r < 0.88) s += watch(x, y, R(0.3, 0.5) * big);
    else s += rect(x - 50 * big, y - 30 * big, 100 * big, 60 * big, '#e9e2cf', `transform="rotate(${R(-40, 40)} ${x} ${y})"`);
  }
  return s;
}
function flemishRow(y, o = {}) {
  srand(o.seed || 5); let s = '', x = -60;
  const cols = o.night ? ['#3a3340', '#2f3442', '#40383a', '#353a3f', '#2d2f3a'] : ['#c98a5a', '#d9b98a', '#a85a4a', '#c9c0a8', '#8a6a5a'];
  while (x < W + 60) {
    const w = R(150, 230), h = R(500, 800), c = cols[Math.floor(R(0, 5))];
    let g = `M${x},${y} L${x},${y - h}`; const steps = 4, sw = w / (steps * 2);
    for (let i = 0; i < steps; i++) g += ` L${x + sw * i},${y - h - 40 * i} L${x + sw * (i + 1)},${y - h - 40 * i}`;
    g += ` L${x + w / 2},${y - h - 40 * steps - 30}`;
    for (let i = steps - 1; i >= 0; i--) g += ` L${x + w - sw * (i + 1)},${y - h - 40 * i} L${x + w - sw * i},${y - h - 40 * i}`;
    g += ` L${x + w},${y} Z`;
    s += path(g, c);
    for (let wy = y - h + 60; wy < y - 120; wy += 130) for (let wx = x + 25; wx < x + w - 50; wx += 60) {
      const lit = o.night ? rnd2() < 0.4 : false;
      s += rect(wx, wy, 34, 70, lit ? '#f6c66b' : (o.night ? '#1a1d26' : '#4a5a6a'), 'rx="4"');
    }
    s += rect(x + w / 2 - 30, y - 120, 60, 120, o.night ? '#15171d' : '#5a3a2a', 'rx="6"');
    x += w + 4;
  }
  return s;
}
function rnd2() { return R(0, 1); }
function streetLamp(x, y, k = 1, on = true) { return G(`translate(${x},${y}) scale(${k})`, rect(-8, -500, 16, 500, '#2a2d33') + path('M-8,-500 q40,-60 90,-40', 'none', 'stroke="#2a2d33" stroke-width="14"') + path('M60,-548 L110,-548 L100,-520 L70,-520 Z', '#2a2d33') + (on ? `<g filter="url(#blur30)">${ell(85, -500, 120, 90, '#f6d79b', 'opacity="0.5"')}</g>` + ell(85, -518, 18, 8, '#fff2c0') : '')); }
function cctv(x, y, s = 1, rot = 0, red = true) { return G(`translate(${x},${y}) rotate(${rot}) scale(${s})`, rect(-10, -60, 20, 60, '#555b63') + rect(-60, -10, 140, 60, '#e6e3dc', 'rx="10"') + rect(70, 0, 30, 40, '#2a2d33', 'rx="6"') + circ(85, 20, 12, '#4aa3e8') + (red ? circ(-40, 6, 7, '#e5533d') : '')); }
function vaultDoor(x, y, r = 360, o = {}) {
  let s = `<g transform="translate(${x},${y})">`;
  s += circ(0, 0, r + 60, '#5a5f67') + circ(0, 0, r + 40, '#3a3e45');
  if (o.open) {
    s += circ(0, 0, r + 30, '#0a0b0d') + glow(0, 0, r, r, '#f6d79b', 0.35) + scatter(14, -r * 0.7, r * 0.7, -r * 0.2, r * 0.7, 9, 0.8);
  } else {
    s += circ(0, 0, r, '#9aa0a8') + circ(0, 0, r - 30, '#b4bac2') + circ(0, 0, r * 0.55, '#8a9098');
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; s += circ(Math.cos(a) * (r - 15), Math.sin(a) * (r - 15), 16, '#6b7078'); }
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; s += line(0, 0, Math.cos(a) * r * 0.5, Math.sin(a) * r * 0.5, '#cfd4da', 22); s += circ(Math.cos(a) * r * 0.5, Math.sin(a) * r * 0.5, 22, '#cfd4da'); }
    s += circ(0, 0, 70, '#5a5f67') + circ(0, 0, 54, '#2a2d33');
    if (!o.noDial) s += G(`translate(${-r * 0.35},${-r * 0.62})`, circ(0, 0, 62, '#2a2d33') + circ(0, 0, 48, '#d9dde2') + [...Array(20)].map((_, i) => { const a = i / 20 * Math.PI * 2; return line(Math.cos(a) * 38, Math.sin(a) * 38, Math.cos(a) * 46, Math.sin(a) * 46, '#333', 3); }).join('') + circ(0, 0, 16, '#555'));
    s += G(`translate(${r * 0.35},${-r * 0.62})`, rect(-30, -40, 60, 80, '#2a2d33', 'rx="10"') + rect(-6, -24, 12, 40, '#0a0a0a', 'rx="3"'));
  }
  return s + '</g>';
}
function dial(x, y, k = 1) {
  let s = circ(0, 0, 300, '#2a2d33') + circ(0, 0, 250, '#e6e8eb') + circ(0, 0, 250, 'none', 'stroke="#9aa0a8" stroke-width="10"');
  for (let i = 0; i < 100; i++) { const a = i / 100 * Math.PI * 2 - Math.PI / 2; const l = i % 10 ? 18 : 40; s += line(Math.cos(a) * (240 - l), Math.sin(a) * (240 - l), Math.cos(a) * 240, Math.sin(a) * 240, '#222', i % 10 ? 3 : 6); if (i % 10 === 0) s += text(Math.cos(a) * 170, Math.sin(a) * 170 + 16, String(i), 44, '#222', ANTON); }
  s += circ(0, 0, 90, '#9aa0a8') + circ(0, 0, 60, '#6b7078');
  return G(`translate(${x},${y}) scale(${k})`, s);
}
function bigKey(x, y, k = 1, rot = 0) { return G(`translate(${x},${y}) rotate(${rot}) scale(${k})`, circ(0, 0, 90, '#c9a23a') + circ(0, 0, 45, 'none', 'stroke="#8a6a1a" stroke-width="16"') + rect(80, -18, 520, 36, '#c9a23a', 'rx="10"') + rect(520, 18, 30, 70, '#c9a23a') + rect(460, 18, 26, 50, '#c9a23a') + rect(400, 18, 30, 80, '#c9a23a')); }
function boxWall(o = {}) {
  const cols = o.cols || 8, rows = o.rows || 14, x0 = o.x0 || 40, y0 = o.y0 || 120, bw = o.bw || 145, bh = o.bh || 110;
  srand(o.seed || 2); let s = rect(x0 - 20, y0 - 20, cols * bw + 40, rows * bh + 40, '#5a5f67');
  let n = 1;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const x = x0 + c * bw, y = y0 + r * bh, open = o.open && R(0, 1) < (o.openP || 0.75);
    if (open) {
      s += rect(x + 4, y + 4, bw - 8, bh - 8, '#0e0f12');
      s += path(`M${x + 4},${y + 4} L${x - 30},${y + 20} L${x - 30},${y + bh - 20} L${x + 4},${y + bh - 4} Z`, '#a3a9b1');
    } else {
      s += rect(x + 4, y + 4, bw - 8, bh - 8, o.lit ? '#c3c8cf' : '#9aa0a8', 'rx="4"') + rect(x + 4, y + 4, bw - 8, 10, '#d9dde2', 'opacity="0.6"');
      s += circ(x + bw - 30, y + bh / 2, 9, '#4a4e54') + rect(x + 16, y + 16, 46, 22, '#e9e2cf', 'rx="3"') + text(x + 39, y + 34, String(n), 16, '#333', MONT);
    }
    n++;
  }
  return s;
}
function basement(o = {}) {
  let s = full(o.dark ? '#0c0e12' : '#4a4f57');
  s += path(`M0,0 L330,500 L330,1700 L0,2208 Z`, o.dark ? '#111419' : '#3c4048');
  s += path(`M${W},0 L${W - 330},500 L${W - 330},1700 L${W},2208 Z`, o.dark ? '#111419' : '#3c4048');
  s += path(`M0,2208 L330,1700 L${W - 330},1700 L${W},2208 Z`, o.dark ? '#090a0d' : '#2f3238');
  s += path(`M0,0 L330,500 L${W - 330},500 L${W},0 Z`, o.dark ? '#0e1014' : '#555a62');
  if (!o.dark) s += rect(560, 520, 120, 14, '#fff6d6') + glow(621, 560, 300, 120, '#fff6d6', 0.25);
  return s;
}
function corkboard(items) { return rect(80, 260, 1080, 1500, '#a07a4e', 'rx="10"') + rect(110, 290, 1020, 1440, '#c4996a') + items; }
function note(x, y, txt, rot = 0, c = '#f7f3ea') { return G(`translate(${x},${y}) rotate(${rot})`, rect(-150, -90, 300, 180, c, 'filter="url(#shadow)"') + circ(0, -70, 12, '#e5533d') + text(0, 20, txt, 40, '#222', ANTON)); }
function car(x, y, k = 1, c = '#3a4a5e', lights = true) { return G(`translate(${x},${y}) scale(${k})`, path('M-260,0 L-250,-70 L-150,-80 L-90,-150 L110,-150 L170,-80 L260,-60 L270,0 Z', c) + path('M-80,-140 L-20,-140 L-20,-84 L-130,-84 Z', '#9fc3dc', 'opacity="0.7"') + path('M0,-140 L100,-140 L150,-84 L0,-84 Z', '#9fc3dc', 'opacity="0.7"') + circ(-150, 0, 50, '#1a1a1a') + circ(150, 0, 50, '#1a1a1a') + circ(-150, 0, 22, '#888') + circ(150, 0, 22, '#888') + (lights ? rect(240, -50, 30, 20, '#fff2b0') + `<g filter="url(#blur14)">${path('M270,-40 L700,-140 L700,60 Z', '#fff2b0', 'opacity="0.35"')}</g>` : '')); }
function policeCar(x, y, k = 1) { return G(`translate(${x},${y}) scale(${k})`, car(0, 0, 1, '#f2f2f2', false) + rect(-260, -50, 530, 26, '#2a5bd7') + rect(-40, -180, 80, 30, '#2a5bd7', 'rx="8"') + rect(-40, -180, 40, 30, '#e5533d', 'rx="8"') + text(0, -2, 'POLITIE', 30, '#fff', ANTON)); }
function bagTrash(x, y, k = 1) { return G(`translate(${x},${y}) scale(${k})`, path('M-130,100 C-160,0 -120,-90 -40,-110 L-20,-150 L20,-150 L40,-110 C120,-90 160,0 130,100 Z', '#1d2025') + path('M-60,-60 C-40,-20 -50,40 -30,80', 'none', 'stroke="#3a3e45" stroke-width="8"') + path('M-20,-150 L-40,-190 M20,-150 L40,-190', 'none', 'stroke="#1d2025" stroke-width="14" stroke-linecap="round"')); }
function sandwichArt(x, y, k = 1) {
  const mid = uid('bite');
  return `<defs><mask id="${mid}"><rect x="-400" y="-300" width="800" height="500" fill="#fff"/><circle cx="300" cy="-30" r="90" fill="#000"/><circle cx="250" cy="40" r="50" fill="#000"/></mask></defs>` + G(`translate(${x},${y}) scale(${k})`, `<g mask="url(#${mid})">` +
    path('M-300,40 C-300,-20 300,-20 300,40 Z', '#d9a45e') + rect(-310, 30, 620, 30, '#e6dcc8', 'rx="12"') +
    [...Array(6)].map((_, i) => ell(-230 + i * 90, 20, 60, 22, '#c0392b')).join('') + rect(-300, -10, 600, 22, '#7ab04a', 'rx="10"') +
    path('M-300,-10 C-300,-130 300,-130 300,-10 Z', '#e0ac64') + path('M-260,-60 q60,-50 120,-10', 'none', 'stroke="#f2cf8e" stroke-width="10" stroke-linecap="round"') +
    '</g>');
}
function newspaper(x, y, rot, head, sub, k = 1) { return G(`translate(${x},${y}) rotate(${rot}) scale(${k})`, rect(-330, -430, 660, 860, '#000', 'opacity="0.3" filter="url(#blur14)"') + rect(-340, -440, 660, 860, '#efeadc') + rect(-300, -400, 580, 6, '#222') + text(-10, -340, 'DIARIO', 54, '#222', `font-family="Liberation Serif" font-weight="700"`) + rect(-300, -310, 580, 4, '#222') + text(-10, -210, head, 74, '#111', ANTON) + text(-10, -140, sub, 34, '#444', MONT) + rect(-300, -100, 280, 220, '#9aa0a8') + diamond(-160, 10, 1.4) + [...Array(12)].map((_, i) => rect(0, -100 + i * 26, 270, 10, '#999', 'rx="5"')).join('') + [...Array(8)].map((_, i) => rect(-300, 150 + i * 26, 580, 10, '#999', 'rx="5"')).join('')); }
function photoCard(x, y, w, h, rot, inner, cap = '') {
  const id = uid('clip');
  return `<g transform="translate(${x},${y}) rotate(${rot})"><defs><clipPath id="${id}"><rect x="${-w / 2 + 24}" y="${-h / 2 + 24}" width="${w - 48}" height="${h - 120}"/></clipPath></defs>` +
    rect(-w / 2 + 14, -h / 2 + 22, w, h, '#000', 'opacity="0.3" filter="url(#blur14)"') + rect(-w / 2, -h / 2, w, h, '#f7f3ea', 'rx="4"') +
    `<g clip-path="url(#${id})">${inner}</g>` + (cap ? text(0, h / 2 - 34, cap, 40, '#222', ANTON) : '') + `</g>`;
}
function mug(x, y, rot, who, outfit, cap) { return photoCard(x, y, 300, 380, rot, full('#c9c4b4') + [...Array(6)].map((_, i) => rect(-150, -170 + i * 40, 300, 2, '#9a9584')).join('') + P(0, 230, 0.46, who, outfit, { expr: 'neutral' }), cap); }
function cardsPair() { }
function deskScene(o = {}) { return full(o.wall || '#cfc6b2') + rect(0, 1350, W, 900, '#5a4232') + rect(0, 1350, W, 30, '#6b5040'); }
function windowCity(x, y, w, h, night) { return rect(x - 16, y - 16, w + 32, h + 32, '#e9e4d6') + G('', `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="0 0 ${W} 1400" preserveAspectRatio="xMidYMid slice">${night ? bg('#0a1424', '#24406a') : bg('#8fb4d4', '#e6d9bf')}${flemishRow(1400, { night, seed: 8 })}</svg>`) + rect(x + w / 2 - 6, y, 12, h, '#e9e4d6') + rect(x, y + h / 2 - 6, w, 12, '#e9e4d6'); }
function sensorBox(x, y, k, kind) {
  let s = rect(-80, -60, 160, 120, '#e9e6de', 'rx="16"');
  if (kind === 'heat') s += ell(0, 10, 50, 40, '#cfd6dc') + ell(-12, 0, 14, 10, '#fff', 'opacity="0.8"') + circ(56, -40, 8, '#e5533d');
  if (kind === 'light') s += circ(0, 0, 36, '#2a2d33') + circ(0, 0, 18, '#4aa3e8') + circ(56, -40, 8, '#e5533d');
  if (kind === 'seismic') s += path('M-60,0 l20,0 l10,-30 l15,60 l15,-60 l15,40 l10,-10 l35,0', 'none', 'stroke="#2a2d33" stroke-width="7" stroke-linejoin="round"') + circ(56, -40, 8, '#e5533d');
  if (kind === 'magnet') s = rect(-110, -40, 100, 80, '#e9e6de', 'rx="10"') + rect(10, -40, 100, 80, '#e9e6de', 'rx="10"') + rect(-80, -20, 40, 40, '#c0392b') + rect(40, -20, 40, 40, '#2a5bd7') + circ(-60, -30, 6, '#5ad06a');
  return G(`translate(${x},${y}) scale(${k})`, s);
}
function alarmWaves(x, y, c = '#e5533d') { return [1, 2, 3].map(i => circ(x, y, 60 * i, 'none', `stroke="${c}" stroke-width="10" opacity="${1 - i * 0.25}"`)).join(''); }
function forest(night = true) { srand(14); let s = night ? bg('#0a1220', '#1d2c40') : bg('#8fa8b8', '#c9d3cf'); for (let i = 0; i < 26; i++) { const x = R(-80, W + 80), y = R(1300, 1700), h = R(700, 1200), c = night ? ['#0f1a1c', '#142226', '#0c1416'][i % 3] : ['#2f4a34', '#3a5a3e', '#263e2c'][i % 3]; s += rect(x - 12, y - h * 0.3, 24, h * 0.3 + 300, night ? '#0a0f10' : '#4a3a2a') + path(`M${x - 140},${y - h * 0.25} L${x},${y - h} L${x + 140},${y - h * 0.25} Z`, c); } s += rect(0, 1600, W, H, night ? '#0b1210' : '#4a5a3a'); return s; }
function highwayScene(o = {}) { let s = bg('#060a14', '#1b2742') + `<g filter="url(#blur6)">${skyline(1150, '#141c2c', '#e8b860', 4, 0.5)}</g>` + path('M-200,2208 L560,1150 L680,1150 L1450,2208 Z', '#24272e') + [...Array(10)].map((_, i) => { const t = i / 10, y = 1150 + Math.pow(t, 1.6) * 1060, w = 6 + t * 30, h = 20 + t * 110; return rect(621 - w / 2, y, w, h, '#f2d14a', 'opacity="0.8"'); }).join(''); return s; }
function cityNightBase() { return bg('#0a1424', '#2a3f66') + moon(950, 360, 55) + `<g filter="url(#blur6)" opacity="0.8">${flemishRow(1300, { night: true, seed: 3 })}</g>`; }

const S = {};
// ===== intro =====
S.city_night = () => ({ camera: { z0: 1.0, z1: 1.1, x0: 0, y0: 30, x1: 0, y1: -20 }, layers: [
  lay('sky', cityNightBase(), { z: 0.4 }),
  lay('cathedral', G('translate(330,1300)', rect(-70, -900, 140, 900, '#1a1d28') + path('M-70,-900 L0,-1150 L70,-900 Z', '#1a1d28') + rect(-30, -760, 60, 100, '#f6c66b', 'opacity="0.7"') + circ(0, -620, 40, '#f2e6c0', 'opacity="0.8"')), { z: 0.5 }),
  lay('row', flemishRow(1950, { night: true, seed: 11 }) + rect(0, 1950, W, 300, '#1a1c22'), { z: 0.9 }),
  lay('lamps', streetLamp(200, 1980, 1.1) + streetLamp(950, 1980, 1.1), { z: 1.0 }),
  lay('hearts', [0, 1, 2].map(i => G(`translate(${300 + i * 300},${700 + i * 80}) scale(${0.6 + i * 0.2})`, path('M0,30 C-60,-20 -40,-80 0,-50 C40,-80 60,-20 0,30 Z', '#e5533d', 'opacity="0.8"'))).join(''), { z: 1.1, move: [0, 40, 0, -80], fade: [0.3, 0.5, 0, 1] }),
  B('AMBERES · FEBRERO 2003', 330, [0.03, 0.12]), VIG(0.55)] });

S.district = () => ({ camera: { z0: 1.05, z1: 1.15, x0: -60, y0: 0, x1: 60, y1: 0 }, layers: [
  lay('sky', bg('#8fb4d4', '#e6d9bf'), { z: 0.3 }),
  lay('row', flemishRow(1700, { seed: 21 }) + rect(0, 1700, W, 600, '#8a8478') + [...Array(12)].map((_, i) => rect(i * 110, 1760, 80, 30, '#9a9488')).join(''), { z: 0.8 }),
  lay('signs', [['DIAMONDS', 220, 1300], ['GEMS', 600, 1250], ['DIAMANT', 980, 1320]].map(([t, x, y]) => rect(x - 120, y - 50, 240, 70, INK, 'rx="8"') + text(x, y, t, 40, YEL, ANTON)).join(''), { z: 0.8 }),
  lay('people', P(260, 2150, 0.9, { hair: 'dark', hat: '#1a1a1a', beard: '#2a2420' }, SUIT) + P(620, 2120, 0.85, { hair: 'grey', expr: 'smile' }, SUIT) + P(980, 2160, 0.9, { hair: 'dark', glasses: '#222' }, { ...SUIT, shirt: '#5a4a3a', shirtS: '#4a3a2a', tie: '#2a5bd7' }), { z: 1.15, move: [-60, 0, 60, 0] }),
  lay('stat', badge(621, 420, '≈ 80 % DE LOS DIAMANTES EN BRUTO', 54, INK, YEL), { fixed: true, fade: [0.25, 0.35, 0, 1] }), VIG(0.4)] });

S.briefcase = () => ({ camera: { z0: 1.0, z1: 1.12, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('bg', bg('#2a2f38', '#14171c') + glow(621, 900, 500, 500, '#f6d79b', 0.3), { z: 0.5 }),
  lay('case', G('translate(621,1250)', rect(-420, -260, 840, 520, '#5a3a24', 'rx="30"') + rect(-400, -240, 800, 40, '#6b4a30', 'rx="20"') + rect(-100, -320, 200, 70, 'none', 'stroke="#3a2414" stroke-width="26" rx="20"') + rect(-300, -270, 50, 40, '#d9a72e') + rect(250, -270, 50, 40, '#d9a72e')), { z: 1.0 }),
  lay('gems', scatter(18, 250, 1000, 600, 1000, 5, 1.2), { z: 1.1, fade: [0.25, 0.4, 0, 1], move: [0, 300, 0, 0], moveT: [0.25, 0.55], ease: 'out' }),
  B('MILES DE MILLONES $ AL AÑO', 360, [0.05, 0.14]), VIG(0.5)] });

function dcFacade(night = true) {
  let s = rect(170, 500, 900, 1500, night ? '#4a4f58' : '#a9a69c');
  for (let r = 0; r < 9; r++) for (let c = 0; c < 6; c++) s += rect(220 + c * 140, 560 + r * 150, 100, 110, night ? (rnd2() < 0.2 ? '#f6c66b' : '#1d222a') : '#5a6a7a');
  s += rect(170, 1850, 900, 150, night ? '#2a2d33' : '#6b6a64') + rect(470, 1840, 300, 160, '#0e1014');
  s += rect(270, 1760, 700, 70, INK) + text(621, 1810, 'ANTWERP DIAMOND CENTRE', 44, YEL, ANTON + ' letter-spacing="2"');
  return s;
}
S.dc_building = () => ({ camera: { z0: 1.0, z1: 1.1, x0: 0, y0: 60, x1: 0, y1: -40 }, layers: [
  lay('sky', bg('#0a1424', '#2a3f66'), { z: 0.3 }),
  lay('side', `<g opacity="0.85">${flemishRow(2000, { night: true, seed: 31 })}</g>`, { z: 0.5 }),
  lay('dc', (srand(4), dcFacade(true)) + rect(0, 2000, W, 300, '#1a1c22'), { z: 0.8 }),
  lay('cams', cctv(240, 1720, 0.8, 0) + cctv(1000, 1720, 0.8, 0, true).replace('', ''), { z: 0.8, pulse: [1.5, 0.7, 1] }),
  lay('hl', badge(621, 380, 'CENTRO DEL DIAMANTE', 66, INK, YEL), { fixed: true, fade: [0.15, 0.25, 0, 1] }), VIG(0.55)] });

S.stairs_down = () => ({ camera: { z0: 1.0, z1: 1.15, x0: 0, y0: -100, x1: 0, y1: 150 }, layers: [
  lay('section', bg('#0a1424', '#24406a') + rect(0, 700, W, H, '#3a3020') + rect(150, 200, 940, 520, '#4a4f58') + [...Array(3)].map((_, i) => rect(150, 720 + i * 400, 940, 380, i < 2 ? '#2a2620' : '#1a1814')).join('') + text(1020, 1000, '-1', 80, '#6b6050', ANTON) + text(1020, 1400, '-2', 80, YEL, ANTON) + vaultDoor(621, 1350, 150), { z: 0.9 }),
  lay('arrow', path('M621,620 L621,1100', 'none', `stroke="${YEL}" stroke-width="16" stroke-dasharray="30 20"`) + path('M581,1080 L621,1140 L661,1080 Z', YEL), { z: 0.9, fade: [0.2, 0.35, 0, 1] }),
  B('2 PISOS BAJO TIERRA', 330, [0.1, 0.2]), VIG(0.5)] });

S.vault_door_closed = () => ({ camera: { z0: 1.0, z1: 1.12, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('room', basement({}) , { z: 0.6 }),
  lay('door', vaultDoor(621, 1150, 380), { z: 0.9, rotOsc: [621, 1150, 0, 1, 0] }),
  lay('guard', P(1000, 2250, 1.3, { hair: 'dark', expr: 'neutral', back: true }, GUARDO, { ra: [120, 20] }), { z: 1.2, move: [80, 0, 0, 0] }),
  VIG(0.55)] });

S.floor_diamonds = () => ({ camera: { z0: 1.15, z1: 1.0, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('wall', boxWall({ open: true, seed: 3 }), { z: 0.6 }),
  lay('floor', rect(0, 1500, W, 800, '#6b6a64') + scatter(70, 0, W, 1550, 2150, 7, 1.0), { z: 0.9 }),
  lay('sparkle', (() => { srand(8); let s = ''; for (let i = 0; i < 30; i++) { const x = R(0, W), y = R(1500, 2150); s += path(`M${x},${y - 20} L${x + 5},${y} L${x},${y + 20} L${x - 5},${y} Z M${x - 20},${y} L${x},${y - 5} L${x + 20},${y} L${x},${y + 5} Z`, '#fff'); } return s; })(), { z: 0.9, pulse: [0.7, 0.2, 1] }), VIG(0.5)] });

S.loot_number = () => ({ camera: { z0: 1.0, z1: 1.06, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('bg', bg('#0b0f16', '#1d2635') + scatter(40, 0, W, 1500, 2200, 4, 1.3), { z: 0.6 }),
  lay('num', text(621, 1050, '+100.000.000 $', 170, YEL, ANTON), { fixed: true, ...popIn(0.03, 621, 1000, 0.5) }),
  lay('no1', badge(621, 1350, '0 DISPAROS', 70, '#fff', '#111'), { fixed: true, fade: [0.42, 0.48, 0, 1] }),
  lay('no2', badge(621, 1550, '0 ALARMAS', 70, '#e5533d', '#fff'), { fixed: true, fade: [0.7, 0.76, 0, 1] }), VIG(0.55)] });

S.title = () => ({ camera: { z0: 1.0, z1: 1.06, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('bg', bg('#05070c', '#141b28') + scatter(30, 0, W, 1400, 2200, 11, 1.2) + `<g opacity="0.25">${vaultDoor(621, 1600, 520)}</g>`, { z: 0.5 }),
  lay('t1', text(621, 800, 'EL ROBO', 150, '#fff', ANTON + ' letter-spacing="10"'), { fixed: true, fade: [0.05, 0.25, 0, 1] }),
  lay('t2', text(621, 1040, 'DEL SIGLO', 210, YEL, ANTON + ' letter-spacing="6"'), { fixed: true, fade: [0.2, 0.4, 0, 1], scale: [621, 960, 1.15, 1, 0.2, 0.55] }),
  lay('t3', text(621, 1150, 'AMBERES · 2003 · HISTORIA REAL', 42, '#cfd8e3', MONT + ' letter-spacing="4"'), { fixed: true, fade: [0.45, 0.65, 0, 1] }), VIG(0.6)] });

S.sandwich_tease = () => ({ camera: { z0: 1.0, z1: 1.1, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('bg', bg('#1d1a16', '#0c0b09') + glow(621, 1100, 500, 400, '#f6d79b', 0.3), { z: 0.5 }),
  lay('sand', sandwichArt(621, 1150, 1.4).replace(/fill="BITE"/g, 'fill="#14120f"'), { z: 1.0, rotOsc: [621, 1150, 2, 4, 0] }),
  lay('q', text(621, 640, '?', 260, YEL, ANTON), { fixed: true, fade: [0.5, 0.6, 0, 1] }), VIG(0.6)] });

// ===== infiltration =====
S.office_rent = () => ({ camera: { z0: 1.0, z1: 1.1, x0: 40, y0: 0, x1: -40, y1: 0 }, layers: [
  lay('room', deskScene() + (srand(3), windowCity(700, 380, 420, 600, false)), { z: 0.6 }),
  lay('notar', P(380, 1900, 1.4, NOTAR, SUIT, { ra: [60, 40] }), { z: 0.9 }),
  lay('desk', rect(150, 1500, 940, 60, '#7a5a40') + rect(180, 1560, 40, 500, '#6b4a34') + rect(1020, 1560, 40, 500, '#6b4a34') + rect(700, 1420, 220, 80, '#2a2d33', 'rx="6"') + rect(300, 1460, 200, 40, '#e9e2cf'), { z: 1.0 }),
  lay('keyfob', bigKey(640, 1260, 0.25, -20), { z: 1.0, fade: [0.4, 0.5, 0, 1] }),
  B('2,5 AÑOS ANTES', 330, [0.05, 0.14]), VIG(0.45)] });

S.notarbartolo = () => ({ camera: { z0: 1.0, z1: 1.1, x0: 0, y0: 20, x1: 0, y1: -20 }, layers: [
  lay('bg', bg('#3a4252', '#1b2029') + glow(621, 900, 600, 700, '#f6d79b', 0.25), { z: 0.5 }),
  lay('p', P(621, 1950, 2.2, NOTAR, SUIT), { z: 1.0 }),
  lay('tag', rect(170, 1640, 900, 170, INK, 'rx="18" opacity="0.92"') + text(621, 1725, 'LEONARDO NOTARBARTOLO', 64, '#fff', ANTON) + text(621, 1780, '"COMERCIANTE DE DIAMANTES"', 34, YEL, MONT), { fixed: true, fade: [0.03, 0.1, 0, 1] }), VIG(0.45)] });

S.id_card = () => ({ camera: { z0: 1.0, z1: 1.12, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('bg', deskScene({ wall: '#2b2f35' }) + glow(621, 1000, 500, 500, '#f6d79b', 0.25), { z: 0.5 }),
  lay('card', G('translate(621,1000) rotate(-6)', rect(-380, -240, 760, 480, '#f2f4f7', 'rx="30" filter="url(#shadow)"') + rect(-380, -240, 760, 110, '#2a5bd7', 'rx="30"') + rect(-380, -160, 760, 30, '#2a5bd7') + text(0, -165, 'ACCESO 24 H', 56, '#fff', ANTON) + rect(-330, -90, 220, 280, '#c9c4b4') + P(-220, 190, 0.36, NOTAR, SUIT) + [...Array(5)].map((_, i) => rect(-70, -60 + i * 50, 330 - i * 30, 18, '#9aa0a8', 'rx="9"')).join('') + rect(170, 100, 150, 100, '#d9a72e', 'rx="10"')), { z: 1.0, move: [0, 250, 0, 0], moveT: [0, 0.3], ease: 'out' }),
  lay('box', G('translate(621,1650)', rect(-200, -110, 400, 220, '#9aa0a8', 'rx="10"') + circ(140, 0, 20, '#4a4e54') + text(-40, 20, 'CAJA Nº', 50, '#333', ANTON)), { z: 1.05, fade: [0.6, 0.7, 0, 1], move: [0, 120, 0, 0], moveT: [0.6, 0.75], ease: 'out' }), VIG(0.5)] });

S.coffee = () => ({ camera: { z0: 1.0, z1: 1.08, x0: -40, y0: 0, x1: 40, y1: 0 }, layers: [
  lay('bg', full('#c9bfa8') + rect(0, 1500, W, 800, '#8a7a64') + (srand(5), windowCity(150, 380, 940, 520, false)), { z: 0.5 }),
  lay('people', P(300, 2000, 1.15, { hair: 'dark', hat: '#1a1a1a', beard: '#2a2420', expr: 'smile' }, SUIT, { ra: [100, 60] }) + P(621, 2000, 1.2, NOTAR, SUIT, { la: [-100, -60] }) + P(950, 2020, 1.1, { hair: 'dark', expr: 'smile' }, GUARDO, { ra: [150, 10] }), { z: 1.0 }),
  lay('cups', G('translate(470,1380)', rect(-30, -40, 60, 70, '#f2efe8', 'rx="8"')) + G('translate(510,1370)', path('M-10,-50 q10,-30 0,-60 q-10,-30 0,-60', 'none', 'stroke="#fff" stroke-width="6" opacity="0.5"')), { z: 1.0 }), VIG(0.45)] });

S.double_life = () => ({ camera: { z0: 1.0, z1: 1.08, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('bg', `<defs><clipPath id="lh"><rect width="621" height="2208"/></clipPath><clipPath id="rh"><rect x="621" width="621" height="2208"/></clipPath></defs>` + `<g clip-path="url(#lh)">${bg('#e6d9bf', '#c9b896')}</g><g clip-path="url(#rh)">${bg('#0a0e16', '#1b2232')}</g>`, { z: 0.5 }),
  lay('p', `<g clip-path="url(#lh)">${P(621, 1950, 2.0, NOTAR, SUIT)}</g><g clip-path="url(#rh)">${P(621, 1950, 2.0, { ...NOTAR, expr: 'focus' }, BLACK)}</g>` + rect(612, 0, 18, H, YEL), { z: 1.0 }),
  lay('lbl', text(330, 420, 'DE DÍA', 80, '#3a3020', ANTON) + text(910, 420, 'EN REALIDAD', 80, YEL, ANTON), { fixed: true, fade: [0.05, 0.15, 0, 1] }), VIG(0.4)] });

S.gang = () => ({ camera: { z0: 1.0, z1: 1.08, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('bg', bg('#1b2232', '#0a0d14') + glow(621, 900, 600, 500, '#f6d79b', 0.2), { z: 0.5 }),
  lay('crew', P(170, 1900, 0.95, KING, { shirt: '#5a4a3a', shirtS: '#4a3a2a', pants: '#3a3028', plain: true }) + P(420, 1920, 1.0, GENIUS, BLACK) + P(680, 1960, 1.05, MONSTER, BLACK) + P(940, 1900, 0.95, SPEEDY, BLACK) + P(621, 2250, 1.25, { ...NOTAR, expr: 'focus' }, SUIT), { z: 1.0 }),
  B('LA ESCUELA DE TURÍN', 360, [0.15, 0.25], 70), VIG(0.5)] });

function crewCard(who, outfit, name, sub, extra = []) {
  return { camera: { z0: 1.0, z1: 1.12, x0: 0, y0: 30, x1: 0, y1: -30 }, layers: [
    lay('bg', bg('#1b2232', '#0a0d14') + glow(621, 900, 600, 700, '#f6d79b', 0.25) + [...Array(12)].map((_, i) => rect(0, 300 + i * 110, W, 3, '#2a3448')).join(''), { z: 0.5 }),
    lay('p', P(621, 1950, 2.1, who, outfit), { z: 1.0, ...popIn(0.0, 621, 1500, 0.92) }),
    lay('tag', rect(170, 1640, 900, 170, INK, 'rx="18" opacity="0.92"') + text(621, 1725, name, 76, YEL, ANTON) + text(621, 1780, sub, 34, '#fff', MONT), { fixed: true, fade: [0.04, 0.12, 0, 1], move: [0, 60, 0, 0], moveT: [0.04, 0.14], ease: 'out' }), ...extra, VIG(0.45)] };
}
S.genius = () => crewCard(GENIUS, BLACK, 'EL GENIO', 'EXPERTO EN ALARMAS', [lay('ic', alarmWaves(950, 520, '#4aa3e8') + sensorBox(950, 520, 0.9, 'heat'), { fixed: true, fade: [0.3, 0.4, 0, 1] })]);
S.monster = () => crewCard(MONSTER, BLACK, 'EL MONSTRUO', 'CERRAJERO · MECÁNICO · CONDUCTOR', [lay('ic', car(950, 560, 0.6, '#5a6a7a', false), { fixed: true, fade: [0.3, 0.4, 0, 1] })]);
S.king = () => crewCard(KING, { shirt: '#5a4a3a', shirtS: '#4a3a2a', pants: '#3a3028', plain: true }, 'EL REY DE LAS LLAVES', 'FALSIFICADOR · NUNCA IDENTIFICADO', [lay('ic', bigKey(820, 520, 0.5, -15), { fixed: true, fade: [0.3, 0.4, 0, 1] })]);
S.speedy = () => crewCard(SPEEDY, BLACK, 'SPEEDY', 'EL MEJOR AMIGO · NERVIOSO', [lay('sweat', [0, 1, 2].map(i => path(`M${780 + i * 40},${700 + i * 30} q12,24 0,34 q-12,-10 0,-34 Z`, '#7fd1ff')).join(''), { fixed: true, fade: [0.5, 0.6, 0, 1], bob: [0, 10, 0.6, 0] })]);

// ===== the 10 layers =====
function layerShot(n, label, inner, extra = [], cam) {
  return { camera: cam || { z0: 1.0, z1: 1.1, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
    lay('room', basement({}) + full('#0a0d14" opacity="0.35'), { z: 0.5 }),
    lay('thing', inner, { z: 1.0, ...popIn(0.02, 621, 1150, 0.85) }),
    ...extra,
    lay('num', rect(110, 230, 200, 200, YEL, 'rx="100"') + text(210, 360, String(n), 110, '#111', ANTON), { fixed: true, ...popIn(0.03, 210, 330, 0.4) }),
    lay('lbl', badge(621, 560, label, 60, INK, '#fff'), { fixed: true, fade: [0.06, 0.14, 0, 1] }), VIG(0.55)] };
}
S.ten_layers = () => ({ camera: { z0: 1.0, z1: 1.1, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('bg', bg('#0b0f16', '#1d2635'), { z: 0.5 }),
  lay('door', vaultDoor(621, 1150, 330), { z: 1.0 }),
  ...[...Array(10)].map((_, i) => lay('r' + i, circ(621, 1150, 410 + i * 26, 'none', `stroke="${i % 2 ? '#4aa3e8' : YEL}" stroke-width="10" opacity="0.8"`), { z: 1.0, fade: [0.15 + i * 0.05, 0.2 + i * 0.05, 0, 1] })),
  lay('t', text(621, 400, '10 CAPAS DE SEGURIDAD', 92, '#fff', ANTON), { fixed: true, fade: [0.1, 0.2, 0, 1] }), VIG(0.5)] });
S.l_cameras = () => layerShot('1-3', 'CÁMARAS', cctv(330, 900, 1.6, 10) + cctv(900, 1200, 1.3, -10) + cctv(450, 1500, 1.1, 5), [lay('rec', circ(1000, 620, 26, '#e5533d') + text(1080, 640, 'REC', 60, '#e5533d', ANTON), { fixed: true, pulse: [1, 0, 1] })]);
S.l_gate = () => layerShot(4, 'REJA DE ACERO', bars(200, 1042, 600, 1800, 9, '#3b4048', 26) + rect(560, 1150, 120, 160, '#2a2d33', 'rx="14"') + circ(620, 1210, 20, '#0a0a0a'));
S.l_dial = () => layerShot(5, '100 MILLONES DE COMBINACIONES', '', [lay('dial', dial(621, 1150, 1.4), { z: 1.0, rot: [621, 1150, 0, 220] })]);
S.l_key = () => layerShot(6, 'LLAVE DE 30 CM', bigKey(250, 1150, 1.15, 0) + G('translate(621,1450)', rect(-330, -6, 660, 12, '#fff') + text(0, 70, '≈ 30 cm', 60, '#fff', ANTON)));
S.l_magnetic = () => layerShot(7, 'SENSOR MAGNÉTICO', sensorBox(621, 1150, 2.6, 'magnet') + `<g opacity="0.6">${[1, 2, 3].map(i => path(`M${621 - 40 * i},${1150 - 30 * i} Q621,${1150 - 80 * i} ${621 + 40 * i},${1150 - 30 * i}`, 'none', 'stroke="#7fd1ff" stroke-width="6"')).join('')}</g>`);
S.l_seismic = () => layerShot(8, 'SENSOR SÍSMICO', sensorBox(621, 1150, 3, 'seismic'), [lay('shake', alarmWaves(621, 1150, '#4aa3e8'), { z: 1.0, pulse: [0.8, 0.2, 1] })]);
S.l_heat = () => layerShot(9, 'CALOR · MOVIMIENTO · LUZ', sensorBox(380, 1000, 1.8, 'heat') + sensorBox(860, 1000, 1.8, 'light') + `<g opacity="0.35">${path('M380,1080 L150,1800 L610,1800 Z', '#e5533d')}${path('M860,1080 L630,1800 L1090,1800 Z', '#4aa3e8')}</g>`);
S.l_police = () => layerShot(10, 'POLICÍA A MINUTOS', policeCar(621, 1350, 1.4), [lay('siren', full('#2a5bd7" opacity="0.3'), { fixed: true, pulse: [0.7, 0, 1] })]);

// ===== preparation =====
S.pen_cam = () => ({ camera: { z0: 1.0, z1: 1.15, x0: 0, y0: 0, x1: 60, y1: -100 }, layers: [
  lay('room', basement({}), { z: 0.5 }),
  lay('door', vaultDoor(621, 1050, 320), { z: 0.7 }),
  lay('notar', P(800, 2300, 1.5, NOTAR, SUIT, { back: true, ra: [-150, -30] }), { z: 1.1 }),
  lay('pen', G('translate(560,1300) rotate(-60)', rect(-14, -180, 28, 280, '#2a2d33', 'rx="14"') + circ(0, -160, 9, '#4aa3e8') + rect(-16, 40, 32, 30, '#d9a72e')), { z: 1.15 }),
  lay('rec', rect(120, 200, 1000, 120, '#000', 'opacity="0.6" rx="10"') + circ(200, 260, 22, '#e5533d') + text(640, 285, 'GRABANDO…', 64, '#fff', ANTON), { fixed: true, fade: [0.4, 0.45, 0, 1], pulse: [1.2, 0.6, 1] }), VIG(0.6)] });

S.watch_guard = () => ({ camera: { z0: 1.0, z1: 1.1, x0: -60, y0: 0, x1: 60, y1: 0 }, layers: [
  lay('room', basement({}) + G('translate(0,0)', rect(860, 800, 200, 600, '#3a3e45') + rect(880, 820, 160, 560, '#2a2d33')), { z: 0.5 }),
  lay('guard', P(700, 2000, 1.4, { hair: 'dark', expr: 'neutral' }, GUARDO, { ra: [40, 20] }), { z: 0.9, move: [-260, 0, 300, 0], ease: 'lin' }),
  lay('notar', P(250, 2250, 1.7, { ...NOTAR, expr: 'focus' }, SUIT, { la: [-20, -150] }), { z: 1.2 }),
  lay('eye', G('translate(950,520)', ell(0, 0, 90, 50, '#fff') + circ(0, 0, 36, '#2a2d33') + circ(10, -10, 10, '#fff')), { fixed: true, fade: [0.6, 0.7, 0, 1] }), VIG(0.55)] });

S.key_closet = () => ({ camera: { z0: 1.0, z1: 1.18, x0: 0, y0: 0, x1: 150, y1: 0 }, layers: [
  lay('room', basement({}) + vaultDoor(500, 1100, 230) + rect(880, 800, 220, 620, '#6b5a44') + rect(900, 820, 180, 580, '#5a4a38') + circ(1060, 1110, 12, '#d9a72e'), { z: 0.6 }),
  lay('key', G('translate(990,1100)', bigKey(-60, 0, 0.18, 90)), { z: 0.6, fade: [0.35, 0.45, 0, 1] }),
  lay('hl', circ(990, 1120, 100, 'none', `stroke="${YEL}" stroke-width="10"`), { z: 0.6, fade: [0.35, 0.45, 0, 1], pulse: [1, 0.5, 1] }),
  lay('lbl', badge(621, 360, 'LA LLAVE, AL LADO', 64, INK, YEL), { fixed: true, fade: [0.4, 0.5, 0, 1] }), VIG(0.6)] });

function warehouse() { return full('#2a2c30') + [...Array(8)].map((_, i) => rect(i * 170 - 20, 0, 12, 1300, '#3a3d42')).join('') + path('M0,0 L1242,0 L1242,300 L0,300 Z', '#33363b') + rect(0, 1500, W, 800, '#3a3c40') + [...Array(4)].map((_, i) => rect(150 + i * 260, 120, 160, 30, '#fff6d6')).join('') + glow(621, 400, 600, 200, '#fff6d6', 0.25); }
S.replica = () => ({ camera: { z0: 1.0, z1: 1.1, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('wh', warehouse(), { z: 0.5 }),
  lay('rep', rect(200, 700, 840, 900, '#7a7e86') + rect(230, 730, 780, 840, '#5a5e66') + vaultDoor(621, 1150, 300) + [...Array(6)].map((_, i) => rect(200 + i * 140, 690, 10, 920, '#a8814e')).join(''), { z: 0.9 }),
  lay('crew', P(220, 2100, 1.0, GENIUS, BLACK, { ra: [130, 20] }) + P(1030, 2100, 1.1, MONSTER, BLACK, { la: [-100, -40] }), { z: 1.1 }),
  B('RÉPLICA A TAMAÑO REAL', 360, [0.1, 0.2]), VIG(0.5)] });
S.practice = () => ({ camera: { z0: 1.0, z1: 1.1, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('wh', warehouse() + full('#000" opacity="0.55') + vaultDoor(621, 1100, 300) + full('#000" opacity="0.4'), { z: 0.6 }),
  lay('crew', P(400, 2100, 1.1, GENIUS, BLACK, { ra: [80, 40] }) + P(800, 2120, 1.15, SPEEDY, BLACK), { z: 1.0, move: [-100, 0, 100, 0], ease: 'lin' }),
  lay('torch', `<g filter="url(#blur14)">${path('M520,1300 L300,800 L700,800 Z', '#fff6d6', 'opacity="0.25"')}</g>`, { z: 1.0, rotOsc: [520, 1300, 15, 3, 0] }),
  lay('timer', rect(780, 250, 360, 140, '#000', 'rx="16" opacity="0.8"') + text(960, 350, '00:47', 90, '#e5533d', ANTON), { fixed: true }), VIG(0.55)] });

S.plan_board = () => ({ camera: { z0: 1.0, z1: 1.12, x0: 0, y0: 40, x1: 0, y1: -40 }, layers: [
  lay('board', full('#2a2c30') + corkboard(note(330, 520, 'CÁMARAS', -4) + note(890, 520, 'SENSORES', 5) + note(330, 900, 'CALOR', 3) + note(890, 900, 'LLAVE', -6) + note(330, 1280, 'IMANES', -3) + note(890, 1280, 'COMBINACIÓN', 4) + note(621, 1600, 'BOTÍN', -2, YEL)), { z: 0.9 }),
  lay('strings', [[330, 450, 621, 1530], [890, 450, 621, 1530], [330, 830, 621, 1530], [890, 830, 621, 1530], [330, 1210, 621, 1530], [890, 1210, 621, 1530]].map(([a, b, c, d]) => line(a, b, c, d, '#e5533d', 5)).join(''), { z: 0.9, fade: [0.3, 0.6, 0, 1] }), VIG(0.55)] });

S.calendar = () => ({ camera: { z0: 1.0, z1: 1.12, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('bg', full('#cfc6b2'), { z: 0.5 }),
  lay('cal', G('translate(621,1100)', rect(-420, -560, 840, 1120, '#f7f3ea', 'filter="url(#shadow)"') + rect(-420, -560, 840, 200, '#c0392b') + text(0, -420, 'FEBRERO 2003', 80, '#fff', ANTON) + [...Array(28)].map((_, i) => { const c = (i + 5) % 7, r = Math.floor((i + 5) / 7); return text(-330 + c * 110, -260 + r * 160, String(i + 1), 56, c >= 5 ? '#c0392b' : '#333', ANTON); }).join('')), { z: 1.0 }),
  lay('circle', G('translate(621,1100)', ell(-330 + 5 * 110, -260 + 2 * 160 - 20, 70, 60, 'none', `stroke="${'#e5533d'}" stroke-width="10"`)), { z: 1.0, fade: [0.25, 0.32, 0, 1], scale: [621 - 330 + 550, 1100 - 260 + 300, 1.6, 1, 0.25, 0.33] }),
  lay('heart', G(`translate(${621 - 330 + 6 * 110},${1100 - 260 + 2 * 160 - 30}) scale(0.9)`, path('M0,30 C-60,-20 -40,-80 0,-50 C40,-80 60,-20 0,30 Z', '#e5533d')), { z: 1.0, fade: [0.6, 0.66, 0, 1] }), VIG(0.4)] });

// ===== the heist night =====
S.garden = () => ({ camera: { z0: 1.0, z1: 1.1, x0: -40, y0: 0, x1: 40, y1: 0 }, layers: [
  lay('sky', bg('#050a14', '#16233a') + moon(950, 380, 50), { z: 0.3 }),
  lay('backs', rect(0, 600, W, 1600, '#20242c') + [...Array(5)].map((_, r) => [...Array(6)].map((_, c) => rect(80 + c * 190, 700 + r * 220, 90, 130, rnd2() < 0.1 ? '#f6c66b' : '#141820')).join('')).join(''), { z: 0.6 }),
  lay('wall', rect(0, 1650, W, 600, '#2b3328') + rect(0, 1600, W, 60, '#3a3a40') + [...Array(8)].map((_, i) => G(`translate(${i * 170},1700)`, circ(0, 0, 90, '#1f2a1e'))).join(''), { z: 0.9 }),
  lay('crew', [0, 1, 2, 3].map(i => P(200 + i * 160, 1700, 0.55, [GENIUS, MONSTER, NOTAR, SPEEDY][i], BLACK, { la: [-40, -40], ra: [40, 40], ll: [-25, 20], rl: [25, -10] })).join(''), { z: 0.95, move: [-300, 0, 300, 0], ease: 'lin' }),
  lay('streetcam', cctv(1100, 450, 0.8, 20), { z: 0.6 }),
  lay('x', text(1100, 600, '✕', 120, '#e5533d', 'font-family="DejaVu Sans"'), { z: 0.6, fade: [0.2, 0.3, 0, 1] }), VIG(0.6)] });

S.balcony = () => ({ camera: { z0: 1.0, z1: 1.1, x0: 0, y0: 100, x1: 0, y1: -80 }, layers: [
  lay('wall', bg('#050a14', '#16233a') + rect(100, 0, 1042, H, '#2a2f38') + rect(300, 600, 640, 60, '#3a3f48') + [...Array(12)].map((_, i) => rect(310 + i * 54, 480, 10, 120, '#4a4f58')).join('') + rect(300, 470, 640, 14, '#4a4f58') + rect(450, 150, 300, 320, '#141820'), { z: 0.7 }),
  lay('climber', P(621, 1300, 1.1, GENIUS, BLACK, { back: true, la: [-170, -10], ra: [165, 10], ll: [-20, 50], rl: [20, 0] }), { z: 0.9, move: [0, 300, 0, -200], ease: 'out' }), VIG(0.6)] });

S.hairspray = () => ({ camera: { z0: 1.0, z1: 1.12, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('bg', basement({}) + full('#0a0d14" opacity="0.4'), { z: 0.5 }),
  lay('sensor', sensorBox(800, 700, 2.2, 'heat'), { z: 0.9 }),
  lay('film', G('translate(800,700)', ell(0, 10, 120, 90, '#f2d14a', 'opacity="0.35" filter="url(#blur6)"')), { z: 0.9, fade: [0.35, 0.6, 0, 1] }),
  lay('can', G('translate(330,1350) rotate(25)', rect(-70, -260, 140, 380, '#d94a8a', 'rx="20"') + rect(-40, -310, 80, 60, '#eee', 'rx="10"') + text(0, -60, 'LACA', 50, '#fff', ANTON) + rect(-70, 60, 140, 60, '#b03a70')) + `<g filter="url(#blur14)" opacity="0.5">${path('M420,1040 L760,700 L800,820 Z', '#fff')}</g>`, { z: 1.1, bob: [0, 8, 0.4, 0] }),
  lay('blind', G('translate(800,500)', ell(0, 0, 80, 44, '#fff') + line(-80, 40, 80, -40, '#e5533d', 14)), { fixed: true, fade: [0.65, 0.72, 0, 1] }), VIG(0.55)] });

S.shield = () => ({ camera: { z0: 1.0, z1: 1.1, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('bg', basement({ dark: true }) + sensorBox(880, 600, 1.3, 'heat') + sensorBox(360, 620, 1.1, 'light'), { z: 0.5 }),
  lay('genius', P(621, 2000, 1.3, GENIUS, BLACK, { ra: [100, 0], la: [-100, 0] }) + rect(330, 900, 580, 1000, '#e6e2d6', 'rx="20" opacity="0.95"') + text(621, 1350, 'ESCUDO', 70, '#999', ANTON), { z: 1.0, move: [0, 80, 0, -40] }),
  lay('tape', G('translate(360,620) scale(1.1)', rect(-90, -30, 180, 60, '#8a8a80', 'transform="rotate(-10)"')), { z: 0.5, fade: [0.65, 0.72, 0, 1] }), VIG(0.6)] });

S.dark_stairs = () => ({ camera: { z0: 1.0, z1: 1.1, x0: 0, y0: -100, x1: 0, y1: 100 }, layers: [
  lay('stairs', full('#07080b') + [...Array(12)].map((_, i) => rect(100 + i * 50, 400 + i * 130, 1042 - i * 100, 40, '#15181d')).join(''), { z: 0.6 }),
  lay('crew', [0, 1, 2].map(i => P(400 + i * 220, 1300 + i * 260, 0.9, [MONSTER, GENIUS, SPEEDY][i], BLACK, { back: true })).join(''), { z: 0.9, move: [0, -150, 0, 150], ease: 'lin' }),
  lay('torch', `<g filter="url(#blur30)">${path('M621,1600 L300,2208 L942,2208 Z', '#fff6d6', 'opacity="0.18"')}</g>`, { z: 1.0, rotOsc: [621, 1600, 6, 2.5, 0] }), VIG(0.7)] });

S.magnet = () => ({ camera: { z0: 1.0, z1: 1.15, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('door', full('#2a2d33') + `<g transform="translate(-300,0)">${vaultDoor(621, 1100, 600, { noDial: true })}</g>` + full('#000" opacity="0.4'), { z: 0.5 }),
  lay('sensor', sensorBox(900, 1100, 2.4, 'magnet'), { z: 0.9 }),
  lay('plate', rect(620, 960, 560, 280, '#c9ced4', 'rx="10" opacity="0.95"') + rect(640, 980, 520, 20, '#e9ecef'), { z: 0.95, move: [0, -500, 0, 0], moveT: [0.15, 0.4], ease: 'out' }),
  lay('tape', rect(600, 1060, 600, 70, '#d9cfa8', 'opacity="0.9"'), { z: 0.96, fade: [0.45, 0.55, 0, 1] }),
  lay('ok', circ(1100, 700, 70, '#5ad06a') + path('M1065,700 l25,25 l45,-50', 'none', 'stroke="#fff" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"'), { fixed: true, ...popIn(0.75, 1100, 700, 0.3) }), VIG(0.6)] });

S.key_found = () => ({ camera: { z0: 1.0, z1: 1.15, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('closet', full('#1a1612') + rect(200, 300, 840, 1600, '#2a241c') + [...Array(4)].map((_, i) => rect(240, 500 + i * 380, 760, 24, '#4a3a2a')).join('') + rect(300, 400, 160, 100, '#3a5a7a') + rect(700, 1180, 200, 100, '#5a4a3a'), { z: 0.6 }),
  lay('key', bigKey(380, 1100, 0.9, 0), { z: 1.0, fade: [0.3, 0.4, 0, 1] }),
  lay('beam', `<g filter="url(#blur30)">${path('M621,-100 L300,1300 L942,1300 Z', '#fff6d6', 'opacity="0.25"')}</g>`, { z: 1.0, fade: [0.25, 0.35, 0, 1] }),
  lay('shine', path('M640,1000 l20,60 l60,20 l-60,20 l-20,60 l-20,-60 l-60,-20 l60,-20 Z', '#fff'), { z: 1.0, fade: [0.4, 0.45, 0, 1], pulse: [0.8, 0.3, 1] }), VIG(0.6)] });

S.dial_turn = () => ({ camera: { z0: 1.0, z1: 1.12, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('bg', full('#2a2d33'), { z: 0.5 }),
  lay('dial', dial(621, 1100, 1.6), { z: 1.0, rot: [621, 1100, 0, -260] }),
  lay('mark', path('M600,560 L642,560 L621,610 Z', '#e5533d'), { z: 1.0 }),
  lay('hand', G('translate(1000,1300) rotate(-30)', rect(-70, 0, 140, 600, '#2c2f37', 'rx="40"') + ell(0, -60, 72, 86, '#1a1a1e')), { z: 1.2 }),
  lay('c1', text(300, 500, 'CLIC', 90, YEL, ANTON), { fixed: true, fade: [0.45, 0.5, 0, 1] }), lay('c2', text(940, 800, 'CLIC', 90, YEL, ANTON), { fixed: true, fade: [0.6, 0.65, 0, 1] }), lay('c3', text(400, 1800, 'CLIC', 90, YEL, ANTON), { fixed: true, fade: [0.75, 0.8, 0, 1] }), VIG(0.6)] });

S.door_open = () => ({ camera: { z0: 1.0, z1: 1.2, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('room', basement({ dark: true }), { z: 0.5 }),
  lay('inside', vaultDoor(621, 1100, 380, { open: true }), { z: 0.8 }),
  lay('door', vaultDoor(621, 1100, 380), { z: 0.8, move: [0, 0, 760, 0], moveT: [0.15, 0.8], scale: [1001, 1100, 1, 0.35, 0.15, 0.8] }),
  lay('crew', P(330, 2250, 1.3, MONSTER, BLACK, { back: true }) + P(930, 2250, 1.25, { ...NOTAR }, BLACK, { back: true }), { z: 1.2 }), VIG(0.6)] });

S.vault_inside = () => ({ camera: { z0: 1.0, z1: 1.1, x0: -60, y0: 0, x1: 60, y1: 0 }, layers: [
  lay('wall', boxWall({ seed: 4, lit: true }) + glow(621, 900, 600, 600, '#fff6d6', 0.15), { z: 0.7 }),
  lay('crew', P(300, 2200, 1.2, GENIUS, BLACK, { back: true }) + P(900, 2220, 1.2, SPEEDY, BLACK, { back: true }), { z: 1.1 }),
  B('160 CAJAS', 330, [0.1, 0.2], 80), VIG(0.55)] });

S.drilling = () => ({ camera: { z0: 1.0, z1: 1.12, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('wall', G('translate(-600,-300) scale(2)', boxWall({ seed: 5, lit: true })), { z: 0.7 }),
  lay('tool', G('translate(600,1150)', rect(0, -60, 320, 120, '#e5a020', 'rx="30"') + rect(-140, -16, 160, 32, '#b9bec4') + rect(180, 60, 80, 200, '#2a2d33', 'rx="16"')), { z: 1.0, bob: [5, 3, 0.07, 0] }),
  lay('sparks', (() => { srand(3); let s = ''; for (let i = 0; i < 30; i++) { const a = R(-Math.PI, Math.PI), r = R(30, 160); s += line(460, 1150, 460 + Math.cos(a) * r, 1150 + Math.sin(a) * r, YEL, 4); } return s; })(), { z: 1.0, pulse: [0.15, 0.2, 1] }), VIG(0.6)] });

S.counter = () => ({ camera: { z0: 1.0, z1: 1.08, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('wall', boxWall({ open: true, seed: 6, openP: 0.77 }) + full('#000" opacity="0.5'), { z: 0.6 }),
  lay('n', text(621, 1150, '123', 380, YEL, ANTON) + text(621, 1330, 'DE 160 CAJAS ABIERTAS', 70, '#fff', ANTON), { fixed: true, ...popIn(0.45, 621, 1050, 0.6) }),
  lay('clock', G('translate(621,560)', circ(0, 0, 130, '#f2eee2') + circ(0, 0, 130, 'none', 'stroke="#111" stroke-width="12"')), { fixed: true }),
  lay('hand', line(621, 560, 621, 460, '#111', 10), { fixed: true, rot: [621, 560, 0, 720], ease: 'lin' }), VIG(0.5)] });

S.loot_types = () => ({ camera: { z0: 1.0, z1: 1.1, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('bg', bg('#14171c', '#0a0b0d') + glow(621, 1100, 600, 600, '#f6d79b', 0.25), { z: 0.5 }),
  lay('d', diamond(330, 800, 3.2), { z: 1.0, ...popIn(0.0, 330, 800, 0.2) }),
  lay('g', goldBar(880, 820, 2.6, -10), { z: 1.0, ...popIn(0.18, 880, 820, 0.2) }),
  lay('n', necklace(330, 1300, 1.8), { z: 1.0, ...popIn(0.36, 330, 1350, 0.2) }),
  lay('w', watch(880, 1400, 2.4), { z: 1.0, ...popIn(0.55, 880, 1400, 0.2) }),
  lay('m', [0, 1, 2].map(i => rect(430 + i * 30, 1750 + i * 20, 380, 180, ['#6a9a5a', '#5a7aa8', '#c9a86a'][i], 'rx="10" transform="rotate(' + (i * 6 - 6) + ' 621 1840)"')).join(''), { z: 1.0, ...popIn(0.72, 621, 1840, 0.2) }), VIG(0.5)] });

S.bags = () => ({ camera: { z0: 1.0, z1: 1.1, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('wall', boxWall({ open: true, seed: 7 }), { z: 0.6 }),
  lay('floor', rect(0, 1600, W, 700, '#55545a') + scatter(40, 0, W, 1650, 2150, 12, 1.0), { z: 0.8 }),
  lay('bag', G('translate(621,1650)', path('M-200,250 C-260,50 -180,-120 -60,-150 L60,-150 C180,-120 260,50 200,250 Z', '#3a3a30') + scatter(10, -150, 150, -220, -120, 2, 0.8)), { z: 1.0 }),
  lay('papers', (() => { srand(2); let s = ''; for (let i = 0; i < 8; i++) s += rect(R(100, 1100), R(200, 900), 120, 80, '#e9e2cf', `transform="rotate(${R(-40, 40)})" opacity="0.9"`); return s; })(), { z: 1.2, move: [0, -200, 40, 900], ease: 'in' }), VIG(0.55)] });

S.tapes = () => ({ camera: { z0: 1.0, z1: 1.1, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('room', full('#14171c') + [...Array(3)].map((_, r) => [...Array(3)].map((_, c) => rect(170 + c * 310, 300 + r * 260, 280, 220, '#0a1a10') + rect(185 + c * 310, 315 + r * 260, 250, 190, '#1f3a2a') + text(310 + c * 310, 420 + r * 260, 'CAM ' + (r * 3 + c + 1), 34, '#5ad06a', MONT)).join('')).join('') + rect(100, 1150, 1040, 300, '#2a2d33') + [...Array(4)].map((_, i) => rect(180 + i * 230, 1220, 180, 60, '#0a0a0a')).join(''), { z: 0.7 }),
  lay('vhs', [...Array(4)].map((_, i) => G(`translate(${270 + i * 230},1250)`, rect(-90, -50, 180, 100, '#1a1a1a', 'rx="6"') + circ(-40, 0, 22, '#555') + circ(40, 0, 22, '#555'))).join(''), { z: 0.8, move: [0, 0, 0, 900], moveT: [0.3, 0.8], ease: 'in' }),
  lay('hand', G('translate(621,1700)', rect(-70, 0, 140, 600, '#2c2f37', 'rx="40"') + ell(0, -60, 72, 86, '#1a1a1e')), { z: 1.1, move: [0, 300, 0, -150], moveT: [0.1, 0.35], ease: 'out' }),
  lay('static', [...Array(3)].map((_, r) => [...Array(3)].map((_, c) => rect(185 + c * 310, 315 + r * 260, 250, 190, '#000')).join('')).join(''), { z: 0.7, fade: [0.75, 0.8, 0, 1] }), VIG(0.55)] });

S.exit = () => ({ camera: { z0: 1.0, z1: 1.08, x0: 40, y0: 0, x1: -40, y1: 0 }, layers: [
  lay('sky', bg('#1a2440', '#5a6a8a'), { z: 0.3 }),
  lay('backs', rect(0, 700, W, 1600, '#20242c'), { z: 0.6 }),
  lay('wall', rect(0, 1650, W, 600, '#2b3328') + rect(0, 1600, W, 60, '#3a3a40'), { z: 0.9 }),
  lay('crew', [0, 1, 2, 3].map(i => P(200 + i * 160, 1700, 0.55, [GENIUS, MONSTER, NOTAR, SPEEDY][i], BLACK, { la: [-40, -40], ra: [40, 40], ll: [-25, 20], rl: [25, -10] }) + G(`translate(${260 + i * 160},1500)`, path('M-40,60 C-50,0 -30,-30 0,-34 C30,-30 50,0 40,60 Z', '#3a3a30'))).join(''), { z: 0.95, move: [300, 0, -700, 0], ease: 'lin' }),
  lay('dawn', glow(621, 700, 700, 300, '#f0a066', 0.4), { z: 0.3, fade: [0.3, 1, 0, 1] }), VIG(0.5)] });

// ===== discovery =====
S.sunday = () => ({ camera: { z0: 1.0, z1: 1.08, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('sky', bg('#8fb4d4', '#e6d9bf'), { z: 0.3 }),
  lay('dc', (srand(4), dcFacade(false)) + rect(0, 2000, W, 300, '#8a8478'), { z: 0.8 }),
  lay('cal', G('translate(950,500)', rect(-160, -180, 320, 360, '#f7f3ea', 'filter="url(#shadow)"') + rect(-160, -180, 320, 90, '#c0392b') + text(0, -115, 'LUNES', 50, '#fff', ANTON) + text(0, 110, '17', 170, '#333', ANTON)), { fixed: true, ...popIn(0.55, 950, 500, 0.4) }), VIG(0.4)] });

S.discovery = () => ({ camera: { z0: 1.0, z1: 1.15, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('wall', boxWall({ open: true, seed: 3 }) + rect(0, 1600, W, 700, '#55545a') + scatter(60, 0, W, 1650, 2150, 21, 1.0), { z: 0.6 }),
  lay('guard', P(621, 2150, 1.6, { hair: 'dark', expr: 'shock' }, GUARDO, { la: [-150, -20], ra: [150, 20] }), { z: 1.1, ...popIn(0.05, 621, 1800, 0.95) }),
  lay('flash', full('#fff'), { fixed: true, fade: [0, 0.08, 0.6, 0] }), VIG(0.55)] });

S.police = () => ({ camera: { z0: 1.0, z1: 1.08, x0: -40, y0: 0, x1: 40, y1: 0 }, layers: [
  lay('sky', bg('#8a99a8', '#c9cfd4'), { z: 0.3 }),
  lay('dc', (srand(4), dcFacade(false)) + rect(0, 2000, W, 300, '#8a8478'), { z: 0.6 }),
  lay('cars', policeCar(300, 2080, 0.9) + policeCar(950, 2120, 0.95), { z: 1.0 }),
  lay('tape', path('M-50,1850 L1300,1800', 'none', `stroke="${YEL}" stroke-width="40"`) + [...Array(8)].map((_, i) => text(80 + i * 170, 1840 - i * 4, 'POLITIE', 24, '#111', ANTON)).join(''), { z: 1.2 }),
  lay('siren', full('#2a5bd7" opacity="0.25'), { fixed: true, pulse: [0.6, 0, 1] }),
  lay('nolbl', badge(621, 400, '0 ALARMAS REGISTRADAS', 60, INK, YEL), { fixed: true, fade: [0.5, 0.6, 0, 1] }), VIG(0.45)] });

S.ghost = () => ({ camera: { z0: 1.0, z1: 1.1, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('bg', basement({ dark: true }) + vaultDoor(621, 1050, 300, { open: true }), { z: 0.6 }),
  lay('ghost', G('translate(621,1300)', path('M-160,200 L-160,-60 C-160,-200 160,-200 160,-60 L160,200 L110,160 L55,200 L0,160 L-55,200 L-110,160 Z', '#e9eef5', 'opacity="0.85"') + ell(-55, -50, 22, 30, '#1a2030') + ell(55, -50, 22, 30, '#1a2030')), { z: 1.0, bob: [20, 30, 3, 3, 621, 1300], fade: [0.4, 0.55, 0, 0.85] }),
  lay('q', text(621, 420, '¿CÓMO?', 140, YEL, ANTON), { fixed: true, fade: [0.05, 0.12, 0, 1] }), VIG(0.6)] });

S.newspapers = () => ({ camera: { z0: 1.0, z1: 1.1, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('bg', full('#3b2c22'), { z: 0.5 }),
  lay('n1', newspaper(450, 900, -8, 'EL ROBO DEL SIGLO', '100 millones en diamantes', 0.9), { z: 1.0, ...popIn(0.0, 450, 900, 1.4) }),
  lay('n2', newspaper(800, 1300, 7, 'GOLPE EN AMBERES', 'Burlan 10 capas de seguridad', 0.9), { z: 1.0, ...popIn(0.3, 800, 1300, 1.4) }), VIG(0.55)] });

// ===== the mistake =====
S.highway = () => ({ camera: { z0: 1.0, z1: 1.08, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('road', highwayScene(), { z: 0.6 }),
  lay('car', G('translate(621,1750)', path('M-280,0 L-270,-90 L-200,-110 L-150,-220 L150,-220 L200,-110 L270,-90 L280,0 Z', '#3a4a5e') + rect(-260, -70, 60, 30, '#e5533d') + rect(200, -70, 60, 30, '#e5533d') + path('M-130,-210 L130,-210 L170,-120 L-170,-120 Z', '#1d2a3a') + rect(-290, -10, 120, 70, '#1a1a1a', 'rx="10"') + rect(170, -10, 120, 70, '#1a1a1a', 'rx="10"')), { z: 1.0, bob: [3, 4, 0.5, 0] }),
  lay('sign', G('translate(980,900)', rect(-150, -60, 300, 120, '#1f6b3a', 'rx="10"') + text(0, 20, 'BRUXELLES', 44, '#fff', ANTON) + rect(-6, 60, 12, 300, '#555')), { z: 0.8, move: [0, 0, 200, 300], scale: [980, 900, 0.6, 1.4, 0, 1], ease: 'in' }), VIG(0.6)] });

S.car_inside = () => ({ camera: { z0: 1.0, z1: 1.08, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('out', highwayScene() + full('#000" opacity="0.3'), { z: 0.4 }),
  lay('interior', path('M0,0 L1242,0 L1242,500 C900,420 340,420 0,500 Z', '#111316') + rect(0, 1500, W, 800, '#15171b') + rect(0, 0, 60, H, '#111316') + rect(1182, 0, 60, H, '#111316'), { z: 0.9 }),
  lay('men', P(330, 2200, 1.3, { ...SPEEDY }, BLACK, { la: [-120, -40], ra: [120, 40] }) + P(900, 2200, 1.3, { ...NOTAR, expr: 'focus' }, BLACK), { z: 1.0, bob: [2, 4, 0.5, 0] }),
  lay('bag', bagTrash(621, 1900, 1.1), { z: 1.05 }), VIG(0.6)] });

S.forest_stop = () => ({ camera: { z0: 1.0, z1: 1.1, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('forest', forest(true), { z: 0.6 }),
  lay('road', rect(0, 1850, W, 400, '#24272e') + rect(0, 1840, W, 14, '#9aa0a8'), { z: 0.9 }),
  lay('car', car(621, 2000, 1.0, '#3a4a5e', true), { z: 1.0, move: [-900, 0, 0, 0], moveT: [0, 0.45], ease: 'out' }),
  lay('map', G('translate(621,500)', rect(-420, -220, 840, 440, '#f2eee2', 'rx="20"') + circ(-280, -120, 20, '#e5533d') + text(-280, -160, 'AMBERES', 34, '#333', ANTON) + circ(-180, 0, 20, '#2a5bd7') + text(-150, 60, 'BRUSELAS', 34, '#333', ANTON) + path('M-180,0 Q100,80 300,150', 'none', 'stroke="#999" stroke-width="10" stroke-dasharray="20 14"') + text(300, 120, 'FRANCIA ✕', 34, '#e5533d', ANTON)), { fixed: true, fade: [0.08, 0.16, 0, 1] }), VIG(0.6)] });

S.dump = () => ({ camera: { z0: 1.0, z1: 1.12, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('forest', forest(true), { z: 0.6 }),
  lay('speedy', P(900, 1950, 1.2, SPEEDY, BLACK, { ra: [150, 20] }), { z: 0.9 }),
  lay('bag', bagTrash(0, 0, 0.8), { z: 1.0, move: [850, 1100, 400, 1800], rot: [0, 0, 0, 0], ease: 'in', moveT: [0.15, 0.55] }), VIG(0.6)] });

S.owner = () => ({ camera: { z0: 1.0, z1: 1.1, x0: -40, y0: 0, x1: 40, y1: 0 }, layers: [
  lay('forest', forest(false), { z: 0.6 }),
  lay('junk', bagTrash(400, 1800, 0.7) + rect(800, 1820, 120, 80, '#9a7a4a') + rect(950, 1850, 100, 50, '#6a8a9a'), { z: 0.9 }),
  lay('man', P(780, 2150, 1.3, { hair: 'grey', hairColor: '#cfcac2', expr: 'sad', beanie: '#4a6a3a' }, { shirt: '#5a6a3a', shirtS: '#4a5a2a', pants: '#3a3a30', plain: true }, { ra: [100, 60] }), { z: 1.1 }),
  lay('phone', G('translate(1020,1450)', rect(-30, -60, 60, 120, '#222', 'rx="10"')), { z: 1.1, fade: [0.65, 0.72, 0, 1] }),
  lay('angry', text(780, 600, '#@!%', 110, '#e5533d', ANTON), { fixed: true, fade: [0.3, 0.38, 0, 1] }), VIG(0.45)] });

S.contents = () => ({ camera: { z0: 1.0, z1: 1.1, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('table', full('#5a6a72') + glow(621, 1000, 600, 600, '#fff6d6', 0.25), { z: 0.5 }),
  lay('env', G('translate(400,700) rotate(-8)', rect(-220, -140, 440, 280, '#e8dcc0', 'filter="url(#shadow)"') + text(0, 10, 'DIAMOND CENTRE', 36, '#7a2a2a', ANTON)), { z: 1.0, ...popIn(0.0, 400, 700, 0.5) }),
  lay('vhs', G('translate(850,1050) rotate(6)', rect(-200, -110, 400, 220, '#1a1a1a', 'rx="10" filter="url(#shadow)"') + circ(-80, 0, 45, '#555') + circ(80, 0, 45, '#555') + rect(-140, -90, 280, 50, '#e9e2cf')), { z: 1.0, ...popIn(0.3, 850, 1050, 0.5) }),
  lay('doc', G('translate(450,1450) rotate(4)', rect(-260, -200, 520, 400, '#f7f3ea', 'filter="url(#shadow)"') + [...Array(6)].map((_, i) => rect(-210, -150 + i * 50, 380, 14, '#999', 'rx="7"')).join('') + rect(-220, 120, 440, 60, YEL, 'opacity="0.6"') + text(0, 165, 'NOTARBARTOLO', 40, '#111', ANTON)), { z: 1.0, ...popIn(0.6, 450, 1450, 0.5) }), VIG(0.5)] });

S.sandwich = () => ({ camera: { z0: 1.0, z1: 1.2, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('table', full('#5a6a72') + glow(621, 1100, 600, 500, '#fff6d6', 0.3), { z: 0.5 }),
  lay('sand', sandwichArt(621, 1150, 1.5).replace(/fill="BITE"/g, 'fill="#5a6a72"'), { z: 1.0, ...popIn(0.05, 621, 1150, 0.6) }),
  lay('lbl', badge(621, 1550, 'SALAMI · A MEDIO COMER', 60, INK, YEL), { fixed: true, fade: [0.4, 0.5, 0, 1] }), VIG(0.5)] });

S.dna = () => ({ camera: { z0: 1.0, z1: 1.1, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('bg', bg('#0e1a2a', '#05080f') + [...Array(30)].map((_, i) => rect(0, i * 80, W, 2, '#14243a')).join(''), { z: 0.5 }),
  lay('helix', (() => { let s = ''; for (let i = 0; i < 30; i++) { const y = 300 + i * 55, x1 = 621 + Math.sin(i * 0.5) * 220, x2 = 621 - Math.sin(i * 0.5) * 220; s += line(x1, y, x2, y, '#2a4a6a', 6) + circ(x1, y, 16, '#4aa3e8') + circ(x2, y, 16, YEL); } return s; })(), { z: 1.0, shimmer: [12, 3] }),
  lay('match', mug(621, 1300, 0, MONSTER, BLACK, 'EL MONSTRUO'), { fixed: true, ...popIn(0.55, 621, 1300, 0.4) }),
  lay('ok', badge(621, 1650, 'COINCIDENCIA', 70, '#5ad06a', '#111'), { fixed: true, fade: [0.65, 0.72, 0, 1] }), VIG(0.5)] });

S.search = () => ({ camera: { z0: 1.0, z1: 1.1, x0: 40, y0: 0, x1: -40, y1: 0 }, layers: [
  lay('room', deskScene() + (srand(3), windowCity(700, 380, 420, 600, false)) + rect(150, 1500, 940, 60, '#7a5a40'), { z: 0.6 }),
  lay('cops', P(330, 2100, 1.2, { hair: 'dark', expr: 'focus' }, { shirt: '#2a3a5a', shirtS: '#1f2c45', pants: '#1f2a3d', plain: true }, { ra: [120, 30] }) + P(900, 2120, 1.2, { hair: 'blond', expr: 'focus', glasses: '#222' }, { shirt: '#2a3a5a', shirtS: '#1f2c45', pants: '#1f2a3d', plain: true }, { la: [-120, -30] }), { z: 1.0 }),
  lay('papers', (() => { srand(5); let s = ''; for (let i = 0; i < 10; i++) s += rect(R(150, 1050), R(1300, 1700), 140, 100, '#f7f3ea', `transform="rotate(${R(-30, 30)} 600 1500)"`); return s; })(), { z: 1.1, move: [0, -400, 0, 100], ease: 'out' }), VIG(0.45)] });

S.arrest = () => ({ camera: { z0: 1.0, z1: 1.1, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('bg', bg('#8a99a8', '#c9cfd4') + `<g opacity="0.9">${(srand(4), dcFacade(false))}</g>` + rect(0, 2000, W, 300, '#8a8478'), { z: 0.5 }),
  lay('notar', P(621, 2050, 1.5, { ...NOTAR, expr: 'shock' }, SUIT, { la: [-30, 30], ra: [30, -30] }), { z: 1.0 }),
  lay('cops', P(220, 2100, 1.45, { hair: 'dark', expr: 'focus' }, { shirt: '#2a3a5a', shirtS: '#1f2c45', pants: '#1f2a3d', plain: true }, { ra: [80, 20] }) + P(1020, 2100, 1.45, { hair: 'blond', expr: 'focus' }, { shirt: '#2a3a5a', shirtS: '#1f2c45', pants: '#1f2a3d', plain: true }, { la: [-80, -20] }), { z: 1.1, move: [0, 0, 0, 0] }),
  lay('cuffs', G('translate(621,1540)', circ(-30, 0, 30, 'none', 'stroke="#c9ced4" stroke-width="12"') + circ(30, 0, 30, 'none', 'stroke="#c9ced4" stroke-width="12"')), { z: 1.0, fade: [0.6, 0.65, 0, 1] }),
  lay('siren', full('#2a5bd7" opacity="0.2'), { fixed: true, pulse: [0.7, 0, 1] }), VIG(0.45)] });

S.mugshots = () => ({ camera: { z0: 1.0, z1: 1.08, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('bg', full('#2b3138'), { z: 0.5 }),
  lay('m1', mug(340, 750, -4, GENIUS, BLACK, 'EL GENIO'), { z: 1.0, ...popIn(0.15, 340, 750, 1.4) }),
  lay('m2', mug(900, 1050, 4, MONSTER, BLACK, 'EL MONSTRUO'), { z: 1.0, ...popIn(0.35, 900, 1050, 1.4) }),
  lay('m3', mug(400, 1450, -2, SPEEDY, BLACK, 'SPEEDY'), { z: 1.0, ...popIn(0.6, 400, 1450, 1.4) }), VIG(0.5)] });

S.trial = () => ({ camera: { z0: 1.0, z1: 1.1, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('court', full('#5a3a28') + [...Array(8)].map((_, i) => rect(i * 160, 0, 10, 1400, '#4a2e20')).join('') + rect(200, 700, 840, 500, '#6b4530') + rect(200, 700, 840, 40, '#7a5038') + circ(621, 230, 110, '#d9a72e') + circ(621, 230, 85, '#5a3a28'), { z: 0.5 }),
  lay('judge', P(621, 1000, 0.8, { hair: 'grey', glasses: '#222', expr: 'neutral' }, { shirt: '#111', shirtS: '#0a0a0a', pants: '#111', plain: true }), { z: 0.6 }),
  lay('bench', rect(150, 950, 940, 300, '#6b4530'), { z: 0.6 }),
  lay('gavel', G('translate(900,1050) rotate(-30)', rect(-20, 0, 40, 200, '#3a2414') + rect(-80, -60, 160, 70, '#4a2e20', 'rx="14"')), { z: 0.7, rot: [900, 1250, 0, 25], moveT: [0.08, 0.14], ease: 'in' }),
  lay('years', badge(621, 1650, '10 AÑOS', 120, INK, YEL), { fixed: true, ...popIn(0.25, 621, 1600, 0.5) }),
  lay('years2', badge(621, 1880, 'EL RESTO: 5 AÑOS', 60, '#fff', '#111'), { fixed: true, fade: [0.7, 0.76, 0, 1] }), VIG(0.5)] });

S.king_free = () => ({ camera: { z0: 1.0, z1: 1.1, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('bg', full('#2b3138') + bg('#1b2029', '#0a0d12'), { z: 0.5 }),
  lay('poster', G('translate(621,1100) rotate(2)', rect(-380, -560, 760, 1120, '#efe4c6', 'filter="url(#shadow)"') + text(0, -400, 'SE BUSCA', 120, '#2a2a2a', ANTON) + rect(-260, -320, 520, 600, '#1a1a1a') + text(0, 50, '?', 400, '#efe4c6', ANTON) + text(0, 400, 'EL REY DE LAS LLAVES', 56, '#2a2a2a', ANTON)), { z: 1.0 }),
  lay('stamp', badge(621, 1750, 'NUNCA IDENTIFICADO', 70, '#c0392b', '#fff'), { fixed: true, ...popIn(0.45, 621, 1700, 1.5) }), VIG(0.55)] });

S.loot_missing = () => ({ camera: { z0: 1.0, z1: 1.1, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('bg', bg('#0b0f16', '#1d2635'), { z: 0.5 }),
  lay('gems', scatter(30, 100, 1140, 600, 1700, 31, 1.6), { z: 1.0, fade: [0.2, 0.7, 1, 0], scale: [621, 1150, 1, 0.6, 0.2, 0.8] }),
  lay('q', text(621, 1250, '?', 600, YEL, ANTON), { fixed: true, fade: [0.6, 0.75, 0, 1] }), VIG(0.6)] });

S.theories = () => ({ camera: { z0: 1.0, z1: 1.08, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('map', full('#3e6f99') + path('M300,300 C600,250 900,350 1000,600 C1100,900 900,1200 1000,1500 C1100,1800 800,2000 700,2208 L0,2208 L0,300 Z', '#d9cfb4') + path('M700,1300 C760,1450 820,1600 900,1800 L960,1900 L880,1950 L800,1700 C760,1600 700,1500 660,1400 Z', '#c9bd9c') + circ(480, 520, 22, '#e5533d') + text(480, 470, 'AMBERES', 44, '#333', ANTON) + circ(640, 1250, 22, '#e5533d') + text(640, 1200, 'TURÍN', 44, '#333', ANTON), { z: 1.0 }),
  lay('route', path('M480,520 Q700,900 640,1250', 'none', 'stroke="#111" stroke-width="10" stroke-dasharray="24 16"'), { z: 1.0, fade: [0.1, 0.3, 0, 1] }),
  lay('black', badge(621, 1800, 'MERCADO NEGRO', 70, '#111', '#fff'), { fixed: true, fade: [0.45, 0.55, 0, 1] }),
  lay('q', badge(621, 330, '¿DÓNDE ESTÁN?', 70, INK, YEL), { fixed: true, fade: [0.03, 0.1, 0, 1] }), VIG(0.45)] });

// ===== his version / ending =====
S.interview = () => ({ camera: { z0: 1.0, z1: 1.1, x0: -40, y0: 0, x1: 40, y1: 0 }, layers: [
  lay('room', full('#4a4f57') + bars(0, W, 0, 1400, 12, '#3a3e45', 14, false) + rect(0, 1400, W, 900, '#3a3c40'), { z: 0.5 }),
  lay('table', rect(150, 1500, 940, 50, '#8a8478'), { z: 0.9 }),
  lay('men', P(300, 1950, 1.15, { ...NOTAR, hairColor: '#cfcac2', expr: 'smile' }, { shirt: '#c97a3a', shirtS: '#b0682e', pants: '#4a4a4a', plain: true }, { ra: [90, 50] }) + P(940, 1950, 1.15, { hair: 'dark', glasses: '#222', expr: 'focus' }, { shirt: '#5a7aa8', shirtS: '#4a6a98', pants: '#2a2e3a', plain: true }, { la: [-80, -60] }), { z: 1.0 }),
  lay('rec', G('translate(700,1450)', rect(-50, -30, 100, 60, '#222', 'rx="8"') + circ(30, -10, 8, '#e5533d')), { z: 1.0 }),
  lay('lbl', badge(621, 360, 'SU VERSIÓN', 70, INK, YEL), { fixed: true, fade: [0.05, 0.14, 0, 1] }), VIG(0.5)] });

S.his_version = () => ({ camera: { z0: 1.0, z1: 1.1, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('bg', bg('#2b2420', '#120f0c') + glow(621, 900, 500, 500, '#f6d79b', 0.2), { z: 0.5 }),
  lay('merchant', `<g opacity="0.95">${P(380, 1950, 1.5, { hair: 'dark', hat: '#111', expr: 'neutral' }, SUIT)}</g>`, { z: 1.0 }),
  lay('envelope', G('translate(800,1300) rotate(-10)', rect(-180, -110, 360, 220, '#e8dcc0', 'filter="url(#shadow)"') + text(0, 20, '$$$', 70, '#5a8a4a', ANTON)), { z: 1.1, move: [-200, 0, 0, 0], moveT: [0.1, 0.35], ease: 'out' }),
  lay('box', G('translate(800,700)', rect(-220, -150, 440, 300, '#0e0f12') + rect(-220, -150, 440, 300, 'none', 'stroke="#9aa0a8" stroke-width="16"') + diamond(0, 30, 0.6)), { z: 1.0, fade: [0.6, 0.7, 0, 1] }), VIG(0.55)] });

S.insurance = () => ({ camera: { z0: 1.0, z1: 1.06, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('bg', bg('#0b0f16', '#1d2635'), { z: 0.5 }),
  lay('a', text(621, 700, '100 M $', 170, '#fff', ANTON), { fixed: true, fade: [0.0, 0.08, 0, 1] }),
  lay('strike', line(330, 650, 910, 640, '#e5533d', 18), { fixed: true, fade: [0.28, 0.32, 0, 1] }),
  lay('b', text(621, 1050, '20 M $', 200, YEL, ANTON), { fixed: true, ...popIn(0.3, 621, 990, 0.5) }),
  lay('c', G('translate(621,1550)', rect(-300, -170, 600, 340, '#f7f3ea', 'filter="url(#shadow)"') + text(0, -80, 'SEGURO', 70, '#2a5bd7', ANTON) + [...Array(3)].map((_, i) => rect(-230, -20 + i * 50, 460, 14, '#999', 'rx="7"')).join('') + text(150, 160, 'FRAUDE?', 60, '#e5533d', ANTON + ' transform="rotate(-12 150 140)"')), { fixed: true, ...popIn(0.6, 621, 1550, 0.6) }), VIG(0.55)] });

S.truth = () => ({ camera: { z0: 1.0, z1: 1.15, x0: 0, y0: 0, x1: 0, y1: -60 }, layers: [
  lay('bg', bg('#1b2232', '#0a0d14') + glow(621, 800, 500, 500, '#f6d79b', 0.2), { z: 0.5 }),
  lay('p', P(621, 2000, 2.3, { ...NOTAR, hairColor: '#cfcac2', expr: 'smile' }, SUIT), { z: 1.0 }),
  lay('shh', G('translate(621,700)', rect(-14, -60, 28, 120, SKIN, 'rx="14"')), { z: 1.0, fade: [0.5, 0.6, 0, 1] }), VIG(0.6)] });

S.parole = () => ({ camera: { z0: 1.0, z1: 1.1, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('bg', bg('#9fc3dc', '#e6d9bf') + rect(0, 0, 500, H, '#5a5f67') + rect(500, 1600, W, 700, '#8a8478'), { z: 0.5 }),
  lay('door', rect(150, 900, 300, 700, '#2a2d33') + bars(170, 430, 920, 1580, 5, '#555b63', 14, false), { z: 0.6 }),
  lay('p', P(700, 1900, 1.3, { ...NOTAR, hairColor: '#cfcac2' }, SUIT), { z: 1.0, move: [-250, 0, 150, 0], ease: 'lin' }),
  B('LIBERTAD CONDICIONAL · 2009', 360, [0.05, 0.14], 60), VIG(0.4)] });

S.today = () => ({ camera: { z0: 1.0, z1: 1.1, x0: 0, y0: 40, x1: 0, y1: -40 }, layers: [
  lay('sky', bg('#8fb4d4', '#e6d9bf'), { z: 0.3 }),
  lay('dc', (srand(4), dcFacade(false)) + rect(0, 2000, W, 300, '#8a8478'), { z: 0.8 }),
  lay('cams', cctv(240, 1720, 0.8) + cctv(1000, 1720, 0.8) + cctv(240, 900, 0.7) + cctv(1000, 900, 0.7) + cctv(621, 600, 0.7), { z: 0.8, ...popIn(0.4, 621, 1200, 0.9) }),
  lay('lock', G('translate(621,1300)', rect(-120, -40, 240, 200, YEL, 'rx="20"') + path('M-70,-40 L-70,-120 C-70,-200 70,-200 70,-120 L70,-40', 'none', `stroke="${YEL}" stroke-width="34"`) + circ(0, 50, 26, '#111')), { z: 0.9, ...popIn(0.6, 621, 1300, 0.3) }), VIG(0.4)] });

S.recap = () => ({ camera: { z0: 1.0, z1: 1.06, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('bg', bg('#0b0f16', '#1d2635'), { z: 0.5 }),
  lay('r1', badge(621, 560, '10 CAPAS DE SEGURIDAD', 70, INK, '#fff'), { fixed: true, fade: [0.0, 0.08, 0, 1] }),
  lay('r2', badge(621, 820, '2,5 AÑOS DE PLAN', 70, INK, '#fff'), { fixed: true, fade: [0.28, 0.36, 0, 1] }),
  lay('r3', badge(621, 1080, '+100 MILLONES', 70, INK, YEL), { fixed: true, fade: [0.5, 0.58, 0, 1] }),
  lay('sand', sandwichArt(621, 1600, 1.0).replace(/fill="BITE"/g, 'fill="#17202c"'), { fixed: true, ...popIn(0.72, 621, 1600, 0.3) }), VIG(0.5)] });

S.final = () => ({ camera: { z0: 1.12, z1: 1.0, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('sky', cityNightBase(), { z: 0.4 }),
  lay('row', flemishRow(1950, { night: true, seed: 11 }) + rect(0, 1950, W, 300, '#1a1c22'), { z: 0.9 }),
  lay('gems', scatter(16, 100, 1140, 700, 1400, 41, 1.0), { z: 1.1, bob: [0, 20, 3, 0], pulse: [1.5, 0.5, 1] }),
  lay('q', text(621, 520, '¿DÓNDE ESTÁN', 110, YEL, ANTON) + text(621, 660, 'LOS DIAMANTES?', 110, YEL, ANTON), { fixed: true, fade: [0.25, 0.4, 0, 1] }), VIG(0.6)] });

module.exports = S;
