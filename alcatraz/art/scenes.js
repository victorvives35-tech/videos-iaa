const L = require('./lib');
const { W, H, wrap, lin, rad, rect, circ, ell, path, line, text, ANTON, MONT, full, skyNight, moon, skyline, sea, moonReflection, island, beam, goldenGate, fog, gull, vignette, person, dummyHead, bars, cellInterior, ventGrill, sink, toilet, bed, cellblockFront, UNI, GUARD, SKIN, SKIN_S, srand, R, uid } = L;

const lay = (name, inner, anim = {}, defs = '') => ({ name, svg: wrap(inner, defs), anim });
const NIGHT_TINT = (op = 0.35) => full(`#0b1a33" opacity="${op}`);

// ---------- reusable compositions ----------
function islandNightLayers(o = {}) {
  const ly = [];
  ly.push(lay('sky', skyNight(true) + moon(900, 420, 70) + `<g filter="url(#blur6)">${skyline(1150, '#18253a', '#e8b860', 3, 0.8)}</g>` + goldenGate(180, 1150, 0.55, '#6b3a3a', 0.8), { z: 0.3 }));
  ly.push(lay('sea', sea(1140, '#1a3150', '#081322', '#3b6590') + moonReflection(900, 1160, 500), { z: 0.6, shimmer: [10, 6] }));
  ly.push(lay('beam', `<g transform="translate(${o.bx},${o.by})">${beam(1300, 170)}</g>`, { z: 0.9, rotOsc: [o.bx || 440, o.by || 600, 28, 9, -10] }));
  ly.push(lay('island', island(621, 1500, 0.95), { z: 0.9 }));
  ly.push(lay('fg_sea', sea(1500, '#14294a', '#06101c', '#2f5a86', 8) , { z: 1.1, shimmer: [14, 5] }));
  ly.push(lay('fog', fog(1250, 300, '#9fb3cc', 0.22), { z: 1.0, move: [-120, 0, 120, 0] }));
  ly.push(lay('vig', vignette(0.6), { z: 0, fixed: true }));
  return ly;
}
// beam pivot location: lighthouse at island(621,1500,0.95): lighthouse lamp at x=-190*0.95+621, y=-675*0.95+1500
const LH = [621 - 190 * 0.95, 1500 - 675 * 0.95];

function mapLayer(o = {}) {
  // stylized top-down map of the bay
  const land = '#d9cfb4', land2 = '#c9bd9c', water = '#3e6f99';
  let s = full(water);
  srand(4);
  for (let i = 0; i < 60; i++) s += rect(R(0, W), R(0, H), R(30, 120), 4, '#5b8bb5', 'rx="2" opacity="0.5"');
  // San Francisco (bottom)
  s += path('M0,1500 C200,1460 420,1480 600,1540 C760,1590 900,1560 1050,1500 C1150,1460 1242,1470 1242,1470 L1242,2208 L0,2208 Z', land);
  // grid streets
  for (let x = 40; x < W; x += 70) s += rect(x, 1600, 4, 700, land2);
  for (let y = 1640; y < H; y += 70) s += rect(0, y, W, 4, land2);
  // Marin (top-left)
  s += path('M0,0 L760,0 C720,140 600,220 520,300 C420,400 300,420 220,560 C160,660 80,700 0,720 Z', land);
  // Angel Island
  s += path('M780,430 C860,360 980,370 1030,440 C1080,520 1040,620 960,650 C880,680 790,640 770,560 C760,510 760,470 780,430 Z', '#b9c79a');
  // Golden Gate strait gap indication (left middle)
  s += path('M0,1180 C60,1190 110,1240 120,1320 C130,1400 60,1460 0,1470 Z', land);
  s += goldenGateTop();
  // Alcatraz
  s += ell(720, 1050, 46, 30, '#8f8a7a') + rect(700, 1036, 40, 16, '#f2eee2');
  // labels
  s += text(330, 260, 'MARIN', 54, '#7d7154', ANTON + ' letter-spacing="6"');
  s += text(905, 530, 'ISLA DE ÁNGEL', 38, '#5f6e45', ANTON + ' letter-spacing="2"');
  s += text(720, 990, 'ALCATRAZ', 42, '#fff', ANTON + ' letter-spacing="3"');
  s += text(760, 1800, 'SAN FRANCISCO', 64, '#7d7154', ANTON + ' letter-spacing="6"');
  s += text(180, 1130, 'GOLDEN GATE', 30, '#fff', ANTON + ' text-anchor="start" opacity="0.85"');
  return s;
}
function goldenGateTop() {
  return line(60, 1180, 60, 1470, '#c4553a', 16) ;
}

function cellScene(o = {}) {
  // cell interior viewed from corridor
  let s = cellInterior(o);
  s += ventGrill(o.ventX || 560, o.ventY || 1300, 150, 100, { hole: o.ventHole });
  s += sink(635, 1180);
  s += rect(330, 560, 580, 26, '#8b7a5c') + rect(360, 500, 90, 60, '#b04a3a') + rect(460, 515, 70, 45, '#3e6a8a') + rect(545, 505, 40, 55, '#d8c79a');
  s += toilet(890, 1600);
  return s;
}

function prisonWall(o = {}) {
  // exterior wall for portraits with height lines
  let s = full(o.bg || '#cfc8b4');
  for (let y = 420; y < 1700; y += 60) s += rect(0, y, W, 3, '#a9a28d');
  for (let y = 420; y < 1700; y += 120) s += text(130, y + 12, `${(7 - (y - 420) / 120 * 0.5).toFixed(1).replace('.', ',')}`, 32, '#8e8772', MONT);
  s += rect(0, 1700, W, 600, '#8a8473');
  return s;
}
function nameTag(y, title, sub, color = '#f2d14a') {
  return rect(170, y, 900, 170, '#111a26', 'rx="18" opacity="0.92"') + text(621, y + 85, title, 76, '#fff', ANTON + ' letter-spacing="2"') + text(621, y + 140, sub, 34, color, MONT);
}
function badge(x, y, txt, size = 60, bg = '#f2d14a', fg = '#111') {
  const w = txt.length * size * 0.52 + 60;
  return rect(x - w / 2, y - size * 0.95, w, size * 1.45, bg, 'rx="14"') + text(x, y + size * 0.22, txt, size, fg, ANTON + ' letter-spacing="1"');
}
function paper(x, y, w, h, rot = 0, color = '#f3ecda') {
  return `<g transform="translate(${x},${y}) rotate(${rot})">` + rect(-w / 2 + 10, -h / 2 + 16, w, h, '#000', 'opacity="0.25" filter="url(#blur14)"') + rect(-w / 2, -h / 2, w, h, color, 'rx="6"') + `</g>`;
}
function photoCard(x, y, w, h, rot, inner, cap = '') {
  // inner drawn in local coords centered, area (-w/2+30 .. ) ; uses clip
  const id = uid('clip');
  return `<g transform="translate(${x},${y}) rotate(${rot})"><defs><clipPath id="${id}"><rect x="${-w / 2 + 30}" y="${-h / 2 + 30}" width="${w - 60}" height="${h - 160}"/></clipPath></defs>` +
    rect(-w / 2 + 14, -h / 2 + 22, w, h, '#000', 'opacity="0.3" filter="url(#blur14)"') + rect(-w / 2, -h / 2, w, h, '#f7f3ea', 'rx="4"') +
    `<g clip-path="url(#${id})">${inner}</g>` + (cap ? text(0, h / 2 - 50, cap, 44, '#3a3a3a', `font-family="Montserrat" font-weight="600" font-style="italic"`) : '') + `</g>`;
}
function raft(x, y, k = 1, people = 0) {
  let s = `<g transform="translate(${x},${y}) scale(${k})">`;
  s += ell(0, 40, 330, 40, '#000', 'opacity="0.35" filter="url(#blur6)"');
  s += rect(-320, -40, 640, 90, '#2f3a33', 'rx="45"') + rect(-300, -30, 600, 60, '#3b4840', 'rx="30"');
  for (let i = -260; i < 300; i += 80) s += line(i, -38, i + 10, 48, '#55665a', 4, 'opacity="0.6"');
  s += `</g>`;
  return s;
}
function personSit(x, y, o = {}) {
  // seated-ish: legs bent forward
  return person(x, y, { ...o, ll: [-60, 80], rl: [60, -80] });
}
function water(y, top, bottom, wave, seed) { return sea(y, top, bottom, wave, seed); }

// ---------- scenes ----------
const S = {};

S.island_night = () => ({
  camera: { z0: 1.0, z1: 1.1, x0: 0, y0: 30, x1: 0, y1: -20 },
  layers: islandNightLayers({ bx: LH[0], by: LH[1] }),
});

S.guard_cell = () => ({
  camera: { z0: 1.0, z1: 1.08, x0: -30, y0: 0, x1: 30, y1: 0 },
  layers: [
    lay('cell', cellScene({}) + bed(270, 1460, 640, { blanketC: '#5a6e88' }) + dummyHead(380, 1385, 0.85, -80, '#b88a4a', 'blond', true) + full('#ffe9c4" opacity="0.08'), { z: 0.7 }),
    lay('bars', bars(-20, 1262, 0, 2208, 9, '#30353d', 30), { z: 1.2 }),
    lay('guard', person(170, 2150, { outfit: GUARD, hair: 'cap', k: 1.45, ra: [140, -10], la: [-10, -4], expr: 'focus' }), { z: 1.3, move: [-90, 0, 40, 0], moveT: [0.15, 0.7] }),
    lay('vig', vignette(0.5), { fixed: true }),
  ],
});

S.head_floor = () => ({
  camera: { z0: 1.12, z1: 1.0, x0: 0, y0: 0, x1: 0, y1: 0 },
  layers: [
    lay('floor', full('#6e6b63') + rect(0, 0, W, 900, '#a29d8f') + rect(0, 860, W, 60, '#5d5a52') + `<g filter="url(#blur14)">${bed(120, 760, 900, { blanketC: '#5a6e88' })}</g>` + (() => { srand(5); let s = ''; for (let i = 0; i < 80; i++) s += rect(R(0, W), R(950, H), R(10, 60), 4, '#5f5c55', 'opacity="0.6"'); return s; })(), { z: 0.6 }),
    lay('head', `<g filter="url(#shadow)">${dummyHead(621, 1350, 2.4, 0, '#b88a4a', 'blond', true)}</g>`, { z: 1.0, rot: [621, 1350, -200, -15], move: [-420, -300, 0, 0], moveT: [0, 0.35], ease: 'out' }),
    lay('dust', (() => { srand(9); let s = ''; for (let i = 0; i < 40; i++) s += circ(R(100, 1140), R(300, 1900), R(2, 6), '#fff', `opacity="${R(0.1, 0.4).toFixed(2)}"`); return s; })(), { z: 1.4, move: [0, 0, 30, -80] }),
    lay('light', full('#09162b" opacity="0.25') + vignette(0.7), { fixed: true }),
  ],
});

S.title = () => ({
  camera: { z0: 1.0, z1: 1.06, x0: 0, y0: 0, x1: 0, y1: 0 },
  layers: [
    lay('bg', skyNight(true, '#05090f', '#16263c') + `<g opacity="0.9">${island(621, 1650, 0.95, { rock: '#0d141c', rock2: '#0a1016', wall: '#141c26', wallS: '#141c26', roof: '#0d141c', win: '#e8b860', winOff: '#0f161f', wall2: '#141c26', tower: '#141c26', light: '#141c26', green: '#0d141c' })}</g>` + sea(1650, '#0b1626', '#03070c', '#1e3654'), { z: 0.5 }),
    lay('t1', text(621, 820, 'LA FUGA DE', 120, '#fff', ANTON + ' letter-spacing="10"'), { z: 0, fixed: true, fade: [0.05, 0.3, 0, 1], move: [0, 30, 0, 0], moveT: [0.05, 0.4], ease: 'out' }),
    lay('t2', text(621, 1050, 'ALCATRAZ', 230, '#f2d14a', ANTON + ' letter-spacing="8"'), { z: 0, fixed: true, fade: [0.2, 0.45, 0, 1], scale: [621, 970, 1.15, 1, 0.2, 0.6] }),
    lay('t3', text(621, 1160, '11 DE JUNIO DE 1962 · HISTORIA REAL', 40, '#cfd8e3', MONT + ' letter-spacing="4"'), { z: 0, fixed: true, fade: [0.45, 0.7, 0, 1] }),
    lay('vig', vignette(0.6), { fixed: true }),
  ],
});

S.island_day = () => ({
  camera: { z0: 1.0, z1: 1.1, x0: 40, y0: 0, x1: -40, y1: 0 },
  layers: [
    lay('sky', (() => { const g = uid('d'); return `<defs>${lin(g, [[0, '#7fa6c9'], [0.6, '#e9c9a0'], [1, '#f1b47c']])}</defs>` + full(`url(#${g})`); })() + circ(320, 900, 120, '#fff1cc', 'opacity="0.9"') + `<g opacity="0.55" filter="url(#blur6)">${skyline(1150, '#8a8fa6', '#fff2c0', 3, 0.8)}</g>`, { z: 0.3 }),
    lay('sea', sea(1140, '#4f7fa8', '#2a4d70', '#9cc0dd'), { z: 0.6, shimmer: [10, 6] }),
    lay('island', island(621, 1500, 0.95, { lit: false, win: '#3a3f45', winOff: '#5a5f66', wall: '#e3dccb', wallS: '#bcb5a2', rock: '#5a5a52', rock2: '#48483f', green: '#5e7a4a' }), { z: 0.9 }),
    lay('boat', `<g transform="translate(980,1640)">${path('M-140,0 L140,0 L110,50 L-110,50 Z', '#e9e6dc')}${rect(-60, -50, 90, 50, '#d7d2c4')}${rect(-50, -40, 20, 16, '#4a5a6a')}${rect(-10, -40, 20, 16, '#4a5a6a')}${rect(30, -90, 10, 40, '#555')}</g>`, { z: 1.0, move: [60, 0, -160, 0], bob: [0, 6, 3, 1.5, 980, 1660] }),
    lay('fg_sea', sea(1560, '#3c6d97', '#1d3b5a', '#8fb6d6', 12), { z: 1.1, shimmer: [14, 5] }),
    lay('gulls', gull(200, 600, 1) + gull(300, 660, 0.8) + gull(420, 560, 0.7) + gull(860, 700, 0.9), { z: 1.2, move: [-80, 20, 220, -60], bob: [0, 10, 2, 0] }),
    lay('badge', badge(621, 420, '1934 – 1963', 80, '#111a26', '#f2d14a'), { fixed: true, fade: [0.05, 0.15, 0, 1] }),
    lay('capone', `<g transform="translate(940,760)">${photoCard(0, 0, 300, 380, 6, full('#9aa1a8') + person(0, 250, { k: 0.5, hair: 'dark', expr: 'neutral', outfit: { shirt: '#3c3f44', shirtS: '#2c2f33', pants: '#222' } }), 'Al Capone')}</g>`, { fixed: true, fade: [0.72, 0.8, 0, 1], scale: [940, 760, 0.8, 1, 0.72, 0.82] }),
    lay('vig', vignette(0.45), { fixed: true }),
  ],
});

S.bay_map = () => ({
  camera: { z0: 1.0, z1: 1.12, x0: 0, y0: 60, x1: 40, y1: 0 },
  layers: [
    lay('map', mapLayer(), { z: 1 }),
    lay('currents', (() => { let s = ''; srand(3); for (let i = 0; i < 18; i++) { const x = R(150, 1100), y = R(700, 1400); s += path(`M${x},${y} q60,-20 120,0`, 'none', `stroke="#d6ecff" stroke-width="7" stroke-linecap="round" opacity="0.55"`) + path(`M${x + 110},${y - 12} l18,12 l-20,10`, 'none', 'stroke="#d6ecff" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" opacity="0.55"'); } return s; })(), { z: 1, move: [60, 0, -260, 30] }),
    lay('dist', path('M720,1080 L760,1520', 'none', 'stroke="#f2d14a" stroke-width="10" stroke-dasharray="26 18" stroke-linecap="round"') + badge(900, 1320, '≈ 2 KM', 64), { z: 1, fade: [0.05, 0.18, 0, 1] }),
    lay('temp', `<g transform="translate(300,860)">${rect(-26, -170, 52, 260, '#f7f7f7', 'rx="26"')}${circ(0, 110, 50, '#f7f7f7')}${circ(0, 110, 38, '#4aa3e8')}${rect(-12, -40, 24, 150, '#4aa3e8', 'rx="12"')}</g>` + badge(300, 1110, '12 °C', 64, '#4aa3e8', '#fff'), { z: 1, fade: [0.3, 0.42, 0, 1] }),
    lay('vig', vignette(0.45), { fixed: true }),
  ],
});

S.stats = () => {
  const card = (y, n, lbl, col) => rect(170, y, 900, 300, '#111a26', 'rx="24" opacity="0.92"') + text(400, y + 220, n, 190, col, ANTON) + text(780, y + 175, lbl, 74, '#fff', ANTON + ' letter-spacing="4"');
  return {
    camera: { z0: 1.0, z1: 1.05, x0: 0, y0: 0, x1: 0, y1: 0 },
    layers: [
      lay('bg', cellblockFront({ night: true, lit: (t, c) => (t + c) % 3 === 0 }) + full('#050a12" opacity="0.55') , { z: 0.6, }),
      lay('c1', card(380, '36', 'PRESOS', '#f2d14a'), { fixed: true, fade: [0.12, 0.2, 0, 1], move: [0, 40, 0, 0], moveT: [0.12, 0.22], ease: 'out' }),
      lay('c2', card(740, '14', 'INTENTOS', '#f2d14a'), { fixed: true, fade: [0.2, 0.28, 0, 1], move: [0, 40, 0, 0], moveT: [0.2, 0.3], ease: 'out' }),
      lay('c3', card(1100, '0', 'FUGAS', '#e5533d'), { fixed: true, fade: [0.68, 0.76, 0, 1], scale: [621, 1250, 1.2, 1, 0.68, 0.78] }),
      lay('vig', vignette(0.5), { fixed: true }),
    ],
  };
};

function portraitScene(people, tagTitle, tagSub, extra = [], cam) {
  return {
    camera: cam || { z0: 1.0, z1: 1.09, x0: 0, y0: 20, x1: 0, y1: -20 },
    layers: [
      lay('wall', prisonWall(), { z: 0.6 }),
      lay('people', people, { z: 1.0 }),
      lay('light', `<g filter="url(#blur60)">${ell(621, 900, 600, 700, '#fff6dc', 'opacity="0.25"')}</g>`, { z: 1 }),
      lay('tag', nameTag(1640, tagTitle, tagSub), { fixed: true, fade: [0.03, 0.1, 0, 1], move: [0, 60, 0, 0], moveT: [0.03, 0.12], ease: 'out' }),
      ...extra,
      lay('vig', vignette(0.45), { fixed: true }),
    ],
  };
}
S.morris = () => portraitScene(person(621, 1880, { k: 2.2, hair: 'dark', expr: 'focus', number: '1441', la: [-8, -4], ra: [8, 4] }), 'FRANK LEE MORRIS', 'PRESO AZ-1441 · LLEGA EN ENERO DE 1960', [
  lay('iq', badge(940, 520, 'CI: TOP 2 %', 70), { fixed: true, fade: [0.55, 0.62, 0, 1], scale: [940, 500, 1.3, 1, 0.55, 0.64] }),
]);
S.anglins = () => portraitScene(person(400, 1880, { k: 1.85, hair: 'blond', expr: 'neutral', number: '1476' }) + person(850, 1880, { k: 1.95, hair: 'blond2', expr: 'smile', number: '1485' }), 'JOHN Y CLARENCE ANGLIN', 'HERMANOS · ATRACADORES DE BANCOS');
S.west = () => ({
  camera: { z0: 1.0, z1: 1.1, x0: 0, y0: 0, x1: 0, y1: 40 },
  layers: [
    lay('block', cellblockFront({ night: false, lit: (t, c) => t === 0 && c >= 1 && c <= 4 }), { z: 0.6 }),
    lay('glow', (() => { let s = ''; for (let c = 1; c <= 4; c++) s += rect(10 + c * 205 - 6, 334, 197, 442, 'none', 'stroke="#f2d14a" stroke-width="10" rx="8"'); return s; })(), { z: 0.6, pulse: [1.6, 0.4, 1], fade: [0.45, 0.55, 0, 1] }),
    lay('blk', badge(621, 250, 'BLOQUE B', 70, '#111a26', '#f2d14a'), { fixed: true, fade: [0.45, 0.55, 0, 1] }),
    lay('west', person(621, 2150, { k: 1.9, hair: 'bald', expr: 'neutral', number: '1335' }), { z: 1.1, move: [0, 0, 0, 200], moveT: [0.5, 0.75] }),
    lay('tag', nameTag(1700, 'ALLEN WEST', 'LADRÓN DE COCHES · EL CUARTO HOMBRE'), { fixed: true, fade: [0.03, 0.1, 0, 1], move: [0, 0, 0, 0] }),
    lay('tagout', '', {}),
    lay('vig', vignette(0.45), { fixed: true }),
  ],
});

S.cell_vent = () => ({
  camera: { z0: 1.0, z1: 1.14, x0: 0, y0: 0, x1: 10, y1: 110 },
  layers: [
    lay('cell', cellScene({}) + bed(240, 1500, 380, { blanket: true, blanketC: '#5a6e88' }), { z: 0.8 }),
    lay('hl', rect(540, 1280, 190, 140, 'none', 'stroke="#f2d14a" stroke-width="10" rx="10"') + path('M635,1260 L635,1180', 'none', '') + badge(635, 1500, 'REJILLA', 52), { z: 0.8, fade: [0.4, 0.5, 0, 1], pulse: [1.4, 0.6, 1] }),
    lay('bars', bars(-20, 1262, 0, 2208, 8, '#30353d', 30), { z: 1.3, move: [0, 0, 0, 0] }),
    lay('dims', badge(621, 380, '1,5 m × 2,7 m', 70, '#111a26', '#fff'), { fixed: true, fade: [0.03, 0.12, 0, 1] }),
    lay('vig', vignette(0.5), { fixed: true }),
  ],
});

function wallCU(o = {}) {
  // close-up wall with grill
  let s = full('#9fae9f');
  srand(31);
  for (let i = 0; i < 120; i++) s += circ(R(0, W), R(0, H), R(2, 8), '#8a988a', 'opacity="0.6"');
  s += rect(0, 0, W, 200, '#b9b4a6');
  const gx = 321, gy = 800, gw = 600, gh = 400;
  // cracks
  s += path(`M${gx - 20},${gy - 30} l-80,-60 l-30,-90 M${gx + gw + 20},${gy + gh + 20} l90,70 l20,100 M${gx + gw / 2},${gy - 30} l20,-120 l-40,-80`, 'none', 'stroke="#5c675c" stroke-width="6" stroke-linecap="round"');
  if (o.hole) {
    s += rect(gx - 40, gy - 40, gw + 80, gh + 80, '#6f7b6f', 'rx="20"') + rect(gx - 20, gy - 20, gw + 40, gh + 40, '#0b0b0c', 'rx="30"');
  } else {
    s += rect(gx - 30, gy - 30, gw + 60, gh + 60, '#6e6a60', 'rx="8"') + rect(gx, gy, gw, gh, '#202022');
    for (let i = 1; i < 12; i++) s += rect(gx + i * gw / 12 - 10, gy, 20, gh, '#8a867c');
  }
  return s;
}
function hand(x, y, rot, k = 1, sleeve = UNI.shirtS) {
  return `<g transform="translate(${x},${y}) rotate(${rot}) scale(${k})">` + rect(-70, 0, 140, 600, sleeve, 'rx="40"') + rect(-75, -10, 150, 50, '#6f90ae', 'rx="16"') + ell(0, -60, 72, 86, SKIN) + ell(-58, -80, 24, 50, SKIN_S, 'transform="rotate(-20 -58 -80)"') + `</g>`;
}
function spoonProp(x, y, rot, k = 1) {
  return `<g transform="translate(${x},${y}) rotate(${rot}) scale(${k})">` + rect(-14, 0, 28, 330, '#c9ced4', 'rx="14"') + ell(0, -50, 50, 72, '#dfe3e8') + ell(-10, -60, 22, 40, '#f5f7fa', 'opacity="0.7"') + `</g>`;
}

S.spoon = () => ({
  camera: { z0: 1.0, z1: 1.1, x0: 0, y0: 0, x1: 0, y1: 0 },
  layers: [
    lay('wall', wallCU(), { z: 0.8 }),
    lay('salt', (() => { srand(12); let s = ''; for (let i = 0; i < 60; i++) s += circ(R(0, W), R(200, 1900), R(3, 9), '#e9f2ea', 'opacity="0.5"'); return s; })(), { z: 0.8, fade: [0.05, 0.3, 0, 1] }),
    lay('spoon', spoonProp(830, 1250, 35, 1.3) + hand(930, 1480, 35, 1.2), { z: 1.1, bob: [40, 22, 0.55, 3, 900, 1400], fade: [0.45, 0.52, 0, 1], move: [200, 200, 0, 0], moveT: [0.45, 0.55], ease: 'out' }),
    lay('dust', (() => { srand(2); let s = ''; for (let i = 0; i < 70; i++) s += circ(R(650, 950), R(1150, 1500), R(3, 8), '#d9d6cc', `opacity="${R(0.4, 0.9).toFixed(2)}"`); return s; })(), { z: 1.1, fade: [0.55, 0.62, 0, 1], move: [0, -20, 0, 260] }),
    lay('vig', vignette(0.55), { fixed: true }),
  ],
});

function accordion(x, y, k = 1, ext = 1) {
  let s = `<g transform="translate(${x},${y}) scale(${k})">`;
  s += rect(-190, -120, 90, 240, '#9e2b2b', 'rx="10"') + rect(100, -120, 90, 240, '#9e2b2b', 'rx="10"');
  for (let i = 0; i < 7; i++) s += path(`M${-100 + i * 29},-120 l14,0 l15,240 l-14,0 Z`, i % 2 ? '#e6dcc8' : '#2b2b2b');
  for (let i = 0; i < 6; i++) s += circ(-145, -80 + i * 32, 9, '#f2eee2') + circ(145, -80 + i * 32, 9, '#f2eee2');
  return s + `</g>`;
}
function drill(x, y, rot = 0, k = 1) {
  return `<g transform="translate(${x},${y}) rotate(${rot}) scale(${k})">` + rect(-80, -50, 160, 100, '#6a6f76', 'rx="24"') + rect(80, -12, 120, 24, '#b9bec4') + rect(-60, 50, 50, 120, '#4a4e54', 'rx="10"') + line(-80, 0, -200, 60, '#222', 8) + `</g>`;
}
S.music_hour = () => ({
  camera: { z0: 1.0, z1: 1.08, x0: -30, y0: 0, x1: 30, y1: 0 },
  layers: [
    lay('cell', cellScene({ ventHole: false }) + bed(240, 1500, 380, { blanketC: '#5a6e88' }), { z: 0.7 }),
    lay('drill', person(820, 1700, { k: 1.25, hair: 'blond', back: true, la: [120, 40], ra: [70, 30], ll: [-30, 110], rl: [30, 110] }) + drill(700, 1270, 180, 0.8), { z: 0.9, bob: [3, 2, 0.08, 0] }),
    lay('morris', person(380, 1950, { k: 1.4, hair: 'dark', expr: 'smile', la: [60, 70], ra: [-60, -70], ll: [-70, 100], rl: [70, -100], prop: accordion(0, -380, 0.8) }), { z: 1.1, bob: [0, 6, 0.8, 1.5, 380, 1800] }),
    lay('notes', (() => { let s = ''; srand(4); for (let i = 0; i < 9; i++) { const x = R(250, 650), y = R(400, 1300); s += `<g transform="translate(${x},${y}) scale(${R(0.8, 1.6).toFixed(2)})">${ell(0, 0, 18, 13, '#f2d14a')}${rect(14, -70, 6, 70, '#f2d14a')}${path('M20,-70 q30,10 28,40', 'none', 'stroke="#f2d14a" stroke-width="6"')}</g>`; } return s; })(), { z: 1.2, move: [0, 120, 40, -160], fade: [0.0, 0.2, 0, 1] }),
    lay('bars', bars(-20, 1262, 0, 2208, 8, '#30353d', 30), { z: 1.3 }),
    lay('vig', vignette(0.5), { fixed: true }),
  ],
});

S.fake_grill = () => ({
  camera: { z0: 1.05, z1: 1.0, x0: 0, y0: 0, x1: 0, y1: 0 },
  layers: [
    lay('wall', wallCU({ hole: true }), { z: 0.8 }),
    lay('cardboard', (() => { const gx = 321, gy = 800, gw = 600, gh = 400; let s = rect(gx - 30, gy - 30, gw + 60, gh + 60, '#75705f', 'rx="8"') + rect(gx, gy, gw, gh, '#252527'); for (let i = 1; i < 12; i++) s += rect(gx + i * gw / 12 - 10, gy, 20, gh, '#8c8676'); s += path(`M${gx - 30},${gy + gh + 30} l40,-20 l30,18`, 'none', 'stroke="#5a5446" stroke-width="3"'); return s; })(), { z: 0.8, move: [0, 700, 0, 0], moveT: [0.08, 0.35], ease: 'out' }),
    lay('card_lbl', badge(621, 560, 'CARTÓN PINTADO', 60), { fixed: true, fade: [0.3, 0.38, 0, 1] }),
    lay('guard', `<g opacity="0.92">${person(0, 2400, { k: 2.2, outfit: GUARD, hair: 'cap', expr: 'neutral', la: [-10, -4], ra: [40, 30] })}</g>`, { z: 1.4, move: [-300, 0, 1600, 0], moveT: [0.55, 0.95], ease: 'lin' }),
    lay('vig', vignette(0.55), { fixed: true }),
  ],
});

function pipes(seed = 1, dark = true) {
  srand(seed);
  let s = full(dark ? '#141a20' : '#4a4f55');
  for (let i = 0; i < 14; i++) { const x = R(-40, W), w = R(30, 90); s += rect(x, 0, w, H, ['#3a4048', '#4a5058', '#5a4a3a', '#2c3238'][i % 4]) + rect(x + w * 0.2, 0, w * 0.15, H, '#fff', 'opacity="0.07"'); for (let y = R(0, 300); y < H; y += R(300, 600)) s += rect(x - 8, y, w + 16, 30, '#22272c'); }
  for (let i = 0; i < 6; i++) { const y = R(200, H - 200), h = R(25, 60); s += rect(0, y, W, h, '#3d434a') + rect(0, y + h * 0.2, W, h * 0.2, '#fff', 'opacity="0.06"'); }
  return s;
}
S.utility = () => ({
  camera: { z0: 1.0, z1: 1.1, x0: 0, y0: 120, x1: 0, y1: -140 },
  layers: [
    lay('pipes', pipes(3), { z: 0.7 }),
    lay('light', `<g filter="url(#blur30)">${ell(621, 300, 300, 200, '#f6c66b', 'opacity="0.35"')}</g>` + rect(470, 0, 300, 60, '#f6c66b', 'opacity="0.5"'), { z: 0.7 }),
    lay('climber', person(621, 1900, { k: 1.6, hair: 'dark', back: true, la: [-160, -10], ra: [165, 15], ll: [-20, 60], rl: [25, 0] }), { z: 1.0, move: [0, 300, 0, -350], bob: [10, 0, 1.2, 2, 621, 1300] }),
    lay('fg', `<g filter="url(#blur14)">${rect(0, 0, 140, H, '#0b0f13')}${rect(W - 170, 0, 170, H, '#0b0f13')}</g>`, { z: 1.5 }),
    lay('vig', vignette(0.6), { fixed: true }),
  ],
});

function raincoatPile(x, y, k = 1) {
  srand(41);
  let s = `<g transform="translate(${x},${y}) scale(${k})">`;
  for (let i = 0; i < 16; i++) s += path(`M${R(-260, 200)},${R(-140, 0)} l${R(80, 160)},${R(-30, 30)} l${R(-20, 30)},${R(60, 110)} l${R(-160, -80)},${R(-10, 20)} Z`, ['#d9b23a', '#c49a2a', '#e8c450', '#a8862a'][i % 4]);
  return s + '</g>';
}
S.raincoats = () => ({
  camera: { z0: 1.0, z1: 1.08, x0: -40, y0: 0, x1: 40, y1: 0 },
  layers: [
    lay('bg', full('#1d2229') + (() => { let s = ''; for (let i = 0; i < 5; i++) s += path(`M${i * 270 - 40},150 q135,60 270,0 L${i * 270 + 230},1250 q-135,40 -270,0 Z`, ['#4a3b5a', '#3c4a5e', '#5a4a3a', '#3a4a3a', '#4a3b5a'][i]); return s; })() + rect(0, 1250, W, H, '#2a2f36') + rect(0, 300, W, 50, '#6b6f75') + `<g filter="url(#blur30)">${ell(621, 500, 400, 200, '#f6c66b', 'opacity="0.25"')}</g>`, { z: 0.6 }),
    lay('steam', (() => { let s = `<g filter="url(#blur14)" opacity="0.5">`; srand(5); for (let i = 0; i < 12; i++) s += circ(R(100, 1100), R(340, 700), R(30, 70), '#e6eef5'); return s + '</g>'; })(), { z: 0.7, move: [0, 40, 60, -120] }),
    lay('raft', raft(621, 1530, 1.2) + raincoatPile(330, 1780, 1.1) + raincoatPile(950, 1810, 0.9), { z: 1.0 }),
    lay('men', person(300, 1760, { k: 1.2, hair: 'blond', expr: 'focus', la: [-20, 50], ra: [40, 60], ll: [-80, 120], rl: [60, -100] }) + person(930, 1760, { k: 1.2, hair: 'blond2', expr: 'focus', la: [-40, -60], ra: [20, -50], ll: [-60, 100], rl: [80, -120] }), { z: 1.05, bob: [0, 4, 1.1, 0] }),
    lay('count', badge(621, 420, '+50 IMPERMEABLES', 70), { fixed: true, fade: [0.15, 0.24, 0, 1] }),
    lay('vig', vignette(0.55), { fixed: true }),
  ],
});

S.bellows = () => ({
  camera: { z0: 1.0, z1: 1.08, x0: 0, y0: 0, x1: 0, y1: 0 },
  layers: [
    lay('bg', full('#1d2229') + rect(0, 1250, W, H, '#2a2f36') + `<g filter="url(#blur30)">${ell(621, 700, 500, 300, '#f6c66b', 'opacity="0.2"')}</g>`, { z: 0.6 }),
    lay('raft', raft(621, 1550, 1.3), { z: 1.0, scale: [621, 1600, 0.8, 1.0, 0.0, 0.6] }),
    lay('acc', accordion(621, 1000, 1.4) + line(621, 1170, 621, 1480, '#222', 18), { z: 1.05, scale: [621, 1000, 1, 0.85, 0, 1], bob: [0, 0, 0.9, 0], rotOsc: [621, 1000, 0, 1, 0] }),
    lay('acc_squeeze', '', {}),
    lay('paddles', `<g transform="translate(260,1880) rotate(-20)">${rect(-14, -260, 28, 300, '#a8814e', 'rx="10"')}${rect(-60, 30, 120, 180, '#b88f58', 'rx="30"')}</g><g transform="translate(990,1880) rotate(18)">${rect(-14, -260, 28, 300, '#a8814e', 'rx="10"')}${rect(-60, 30, 120, 180, '#b88f58', 'rx="30"')}</g>`, { z: 1.2, fade: [0.55, 0.65, 0, 1], move: [0, 120, 0, 0], moveT: [0.55, 0.7], ease: 'out' }),
    lay('vig', vignette(0.55), { fixed: true }),
  ],
});

S.heads_make = () => ({
  camera: { z0: 1.0, z1: 1.1, x0: -60, y0: 0, x1: 60, y1: 0 },
  layers: [
    lay('bg', full('#2b2f35') + `<g filter="url(#blur30)">${ell(621, 600, 520, 300, '#f6c66b', 'opacity="0.28"')}</g>` + rect(0, 1350, W, H, '#6b5a44') + rect(0, 1350, W, 30, '#7c6a52'), { z: 0.6 }),
    lay('heads', dummyHead(300, 1180, 1.6, 0, null, '', false, false) + rect(220, 1280, 160, 70, '#dcd6c8') + dummyHead(621, 1180, 1.6, 0, null, '', true) + rect(540, 1280, 160, 70, '#dcd6c8') + dummyHead(940, 1180, 1.6, 0, '#b88a4a', 'blond', true) + rect(860, 1280, 160, 70, '#dcd6c8'), { z: 0.95 }),
    lay('lbl', text(300, 1480, 'JABÓN + PAPEL', 40, '#fff', ANTON) + text(621, 1480, 'PINTURA', 40, '#fff', ANTON) + text(940, 1480, 'PELO REAL', 40, '#f2d14a', ANTON), { z: 0.95, fade: [0.45, 0.55, 0, 1] }),
    lay('props', `<g transform="translate(200,1700)">${rect(-60, -40, 120, 80, '#f2efe6', 'rx="30"')}${ell(0, -40, 60, 18, '#ddd8cc')}${ell(0, -40, 20, 8, '#bdb6a6')}</g>` + rect(420, 1660, 120, 60, '#e9d7c0', 'rx="10"') + rect(560, 1670, 110, 50, '#e1cfb6', 'rx="10"') + `<g transform="translate(900,1700) rotate(-30)">${rect(-10, -150, 20, 200, '#a8814e')}${rect(-16, 40, 32, 60, '#d4b04a')}</g>` + rect(700, 1660, 130, 90, '#c98d6a', 'rx="8"'), { z: 1.15 }),
    lay('hairs', (() => { srand(8); let s = ''; for (let i = 0; i < 40; i++) { const x = R(700, 1150), y = R(1860, 2050); s += path(`M${x},${y} q${R(-20, 20)},${R(-30, -10)} ${R(20, 50)},${R(-5, 5)}`, 'none', 'stroke="#8a6a3a" stroke-width="3"'); } return s; })(), { z: 1.2 }),
    lay('vig', vignette(0.55), { fixed: true }),
  ],
});

S.bed_head = () => ({
  camera: { z0: 1.0, z1: 1.12, x0: 0, y0: 0, x1: -40, y1: 60 },
  layers: [
    lay('cell', cellScene({ wall: '#4d5868', wallD: '#3f4958', floor: '#30363f', lower: '#3f4c58', lowerD: '#36414c', ceil: '#2b313a' }) + bed(220, 1500, 760, { blanketC: '#3d4b62', mattress: '#8f96a0' }) + dummyHead(330, 1425, 0.95, -82, '#2b2420', 'dark', true) + full('#08142a" opacity="0.35'), { z: 0.7 }),
    lay('flash', `<g filter="url(#blur30)">${ell(0, 0, 260, 200, '#fff2c0', 'opacity="0.35"')}</g>`, { z: 0.7, move: [900, 1200, 300, 1380], moveT: [0.3, 0.9] }),
    lay('bars', bars(-20, 1262, 0, 2208, 8, '#1c2028', 30), { z: 1.3 }),
    lay('vig', vignette(0.65), { fixed: true }),
  ],
});

S.vent_roof = () => ({
  camera: { z0: 1.0, z1: 1.12, x0: 0, y0: 160, x1: 0, y1: -60 },
  layers: [
    lay('shaft', full('#15191e') + path('M200,2208 L420,600 L822,600 L1042,2208 Z', '#262c33') + path('M200,2208 L420,600 L440,600 L240,2208 Z', '#30373f') + (() => { let s = ''; for (let y = 700; y < 2208; y += 180) s += rect(0, y, W, 10, '#1d2228'); return s; })(), { z: 0.6 }),
    lay('cap', skyNightClip() + ell(621, 560, 230, 70, '#5a6068') + ell(621, 540, 210, 56, '#6f767e') + (() => { let s = ''; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; s += circ(621 + Math.cos(a) * 190, 545 + Math.sin(a) * 48, 9, '#c9ced4'); } return s; })(), { z: 0.65 }),
    lay('rivhl', (() => { let s = ''; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; s += circ(621 + Math.cos(a) * 190, 545 + Math.sin(a) * 48, 20, 'none', 'stroke="#f2d14a" stroke-width="5"'); } return s; })(), { z: 0.65, fade: [0.55, 0.62, 0, 1], pulse: [1.2, 0.5, 1] }),
    lay('soap', badge(621, 300, 'REMACHES DE JABÓN', 60), { fixed: true, fade: [0.7, 0.78, 0, 1] }),
    lay('climber', person(621, 2300, { k: 1.7, hair: 'dark', back: true, la: [-170, -10], ra: [170, 10], ll: [-10, 30], rl: [10, 0] }), { z: 1.0, move: [0, 200, 0, 0], bob: [0, 10, 0.6, 1.5, 621, 1700] }),
    lay('vig', vignette(0.65), { fixed: true }),
  ],
});
function skyNightClip() { return ell(621, 560, 200, 50, '#1a2c48'); }

S.night_cells = () => ({
  camera: { z0: 1.0, z1: 1.1, x0: 0, y0: 0, x1: 0, y1: 80 },
  layers: [
    lay('cell', cellScene({ wall: '#4d5868', wallD: '#3f4958', floor: '#30363f', lower: '#3f4c58', lowerD: '#36414c', ceil: '#2b313a', ventHole: true, ventX: 520, ventY: 1260 }) + bed(220, 1520, 300, { blanketC: '#3d4b62', mattress: '#8f96a0' }) + dummyHead(300, 1445, 0.8, -82, '#2b2420', 'dark', true), { z: 0.7 }),
    // legs going into the hole
    lay('legs', `<g>` + rect(560, 1300, 80, 330, UNI.pants, 'rx="36"') + rect(640, 1310, 70, 300, UNI.pants, 'rx="34"') + ell(600, 1640, 50, 26, '#2a2a2e') + ell(676, 1620, 46, 24, '#2a2a2e') + `</g>`, { z: 0.72, move: [0, 0, 0, -380], moveT: [0.35, 0.85], scale: [635, 1300, 1, 0.3, 0.55, 0.9], fade: [0.75, 0.9, 1, 0] }),
    lay('cover', rect(450, 1100, 340, 150, '#4d5868') + sink(635, 1180), { z: 0.7 }),
    lay('bars', bars(-20, 1262, 0, 2208, 8, '#1c2028', 30), { z: 1.3 }),
    lay('tint', full('#08142a" opacity="0.3') + vignette(0.6), { fixed: true }),
  ],
});

S.west_stuck = () => ({
  camera: { z0: 1.0, z1: 1.1, x0: 0, y0: 0, x1: 0, y1: 60 },
  layers: [
    lay('cell', cellScene({ wall: '#4d5868', wallD: '#3f4958', floor: '#30363f', lower: '#3f4c58', lowerD: '#36414c', ceil: '#2b313a', ventX: 520, ventY: 1260 }), { z: 0.7 }),
    lay('cement', rect(500, 1240, 190, 140, 'none', 'stroke="#9a9a92" stroke-width="16"') + badge(621, 1080, 'CEMENTO', 52, '#9a9a92', '#111'), { z: 0.7, fade: [0.15, 0.25, 0, 1] }),
    lay('west', person(640, 2000, { k: 1.35, hair: 'bald', back: true, la: [130, 40], ra: [-130, -40], ll: [-30, 100], rl: [30, 100] }), { z: 1.0, bob: [8, 0, 0.25, 1.2, 640, 1500] }),
    lay('clock', `<g transform="translate(940,520)">${circ(0, 0, 120, '#f2eee2')}${circ(0, 0, 120, 'none', 'stroke="#111" stroke-width="12"')}</g>`, { fixed: true, fade: [0.62, 0.7, 0, 1] }),
    lay('hand_m', line(940, 520, 940, 430, '#111', 10), { fixed: true, fade: [0.62, 0.7, 0, 1], rot: [940, 520, 0, 300] }),
    lay('hand_h', line(940, 520, 1000, 520, '#111', 14), { fixed: true, fade: [0.62, 0.7, 0, 1], rot: [940, 520, 0, 25] }),
    lay('bars', bars(-20, 1262, 0, 2208, 8, '#1c2028', 30), { z: 1.3 }),
    lay('tint', full('#08142a" opacity="0.3') + vignette(0.6), { fixed: true }),
  ],
});

function roofSet(o = {}) {
  let s = skyNight(true, '#07101e', '#1d3557') + moon(900, 430, 80);
  s += `<g filter="url(#blur6)">${skyline(1250, '#16233a', '#e8b860', 6, 0.9)}</g>`;
  return s;
}
S.roof_moon = () => ({
  camera: { z0: 1.0, z1: 1.08, x0: 40, y0: 0, x1: -40, y1: 0 },
  layers: [
    lay('sky', roofSet(), { z: 0.3 }),
    lay('roof', path('M-50,1300 L1300,1150 L1300,2300 L-50,2300 Z', '#2a2f37') + path('M-50,1300 L1300,1150 L1300,1180 L-50,1330 Z', '#3d444e') + `<g transform="translate(300,1330)">${rect(-70, -120, 140, 120, '#454c56')}${path('M-90,-120 L90,-120 L60,-180 L-60,-180 Z', '#5a616b')}</g>` + `<g transform="translate(1000,1250)">${rect(-50, -90, 100, 90, '#454c56')}</g>`, { z: 0.9 }),
    lay('men', [0, 1, 2].map(i => person(560 + i * 170, 1560 - i * 25, { k: 0.75, hair: i ? 'blond' : 'dark', back: false, expr: 'focus', outfit: { shirt: '#4a5c70', shirtS: '#3c4c5e', pants: '#2f3a48' }, la: [-50, -40], ra: [50, 40], ll: [-30, 40], rl: [40, -20] })).join(''), { z: 0.95, move: [-500, 40, 120, -10], ease: 'lin' }),
    lay('clank', text(320, 1050, '¡CLANK!', 120, '#f2d14a', ANTON + ' transform="rotate(-8 320 1050)"'), { fixed: true, fade: [0.4, 0.43, 0, 1], scale: [320, 1010, 1.6, 1, 0.4, 0.46] }),
    lay('tint', vignette(0.6), { fixed: true }),
  ],
});

S.pipe_slide = () => ({
  camera: { z0: 1.0, z1: 1.06, x0: 0, y0: -160, x1: 0, y1: 160 },
  layers: [
    lay('wall', skyNight(true, '#07101e', '#1d3557') + rect(0, 0, 820, H, '#3a3f47') + (() => { let s = ''; for (let y = 60; y < H; y += 260) for (let x = 60; x < 760; x += 200) s += rect(x, y, 110, 170, '#1d222a'); return s; })() + rect(800, 0, 26, H, '#2b3037') + rect(0, 1900, W, 400, '#2a2f28'), { z: 0.7 }),
    lay('pipe', rect(870, 0, 44, H, '#7a8088') + rect(878, 0, 10, H, '#a9afb6') + (() => { let s = ''; for (let y = 100; y < H; y += 400) s += rect(860, y, 64, 24, '#555b62'); return s; })(), { z: 0.75 }),
    lay('slider', person(892, 900, { k: 0.95, hair: 'dark', back: true, la: [170, 0], ra: [-170, 0], ll: [-15, 20], rl: [10, 20] }), { z: 0.75, move: [0, -700, 0, 900], ease: 'in' }),
    lay('fence', (() => { let s = ''; for (let x = -40; x < W + 60; x += 60) s += line(x, 1750, x + 60, 2208, '#9aa3ad', 3, 'opacity="0.8"') + line(x + 60, 1750, x, 2208, '#9aa3ad', 3, 'opacity="0.8"'); for (let x = 0; x < W; x += 300) s += rect(x, 1700, 16, 600, '#6b737c'); s += rect(0, 1700, W, 12, '#6b737c'); for (let x = 0; x < W; x += 30) s += path(`M${x},1680 l10,-20 l10,20`, 'none', 'stroke="#9aa3ad" stroke-width="3"'); return s; })(), { z: 1.2 }),
    lay('badge', badge(400, 500, '≈ 15 METROS', 64), { fixed: true, fade: [0.1, 0.2, 0, 1] }),
    lay('tint', vignette(0.6), { fixed: true }),
  ],
});

S.shore = () => ({
  camera: { z0: 1.0, z1: 1.1, x0: 0, y0: 0, x1: 0, y1: 40 },
  layers: [
    lay('sky', skyNight(true, '#050b16', '#16294a') + `<g filter="url(#blur6)">${skyline(1050, '#101b2e', '#d9a850', 8, 0.6)}</g>`, { z: 0.3 }),
    lay('beam', `<g transform="translate(80,700)">${beam(1400, 150, '#fff6c8', 0.25)}</g>`, { z: 0.4, rotOsc: [80, 700, 12, 8, -8] }),
    lay('sea', sea(1040, '#132643', '#050c18', '#2c4f78'), { z: 0.6, shimmer: [12, 5] }),
    lay('rocks', path('M-50,1650 C150,1560 300,1600 420,1540 C560,1480 700,1560 820,1620 C950,1680 1100,1640 1300,1700 L1300,2300 L-50,2300 Z', '#1c232b') + path('M-50,1800 C200,1740 500,1780 700,1760 C900,1740 1100,1800 1300,1780 L1300,2300 L-50,2300 Z', '#141a20'), { z: 1.0 }),
    lay('raft', raft(700, 1580, 0.9), { z: 1.0, move: [0, 0, -120, -80], moveT: [0.5, 1] }),
    lay('men', person(520, 1720, { k: 0.85, hair: 'dark', back: true, la: [100, 0], ra: [100, 0], ll: [-30, 20], rl: [30, -10], outfit: { shirt: '#e0b93e', shirtS: '#c9a232', pants: '#2f3a48' } }) + person(880, 1740, { k: 0.85, hair: 'blond', back: true, la: [-100, 0], ra: [-100, 0], ll: [-30, 20], rl: [30, -10], outfit: { shirt: '#e0b93e', shirtS: '#c9a232', pants: '#2f3a48' } }) + person(700, 1800, { k: 0.85, hair: 'blond2', back: true, la: [170, 0], ra: [-170, 0], outfit: { shirt: '#e0b93e', shirtS: '#c9a232', pants: '#2f3a48' } }), { z: 1.05, move: [0, 0, -100, -60], moveT: [0.5, 1] }),
    lay('tint', full('#061026" opacity="0.25') + vignette(0.65), { fixed: true }),
  ],
});

function raftCrew(x, y, k = 1) {
  const out = { shirt: '#e0b93e', shirtS: '#c9a232', pants: '#2f3a48' };
  return `<g transform="translate(${x},${y}) scale(${k})">` + raft(0, 0, 1) +
    person(-180, 10, { k: 0.5, hair: 'dark', expr: 'focus', outfit: out, la: [-60, -60], ra: [60, 70], ll: [-80, 100], rl: [80, -100] }) +
    person(0, 10, { k: 0.5, hair: 'blond', expr: 'focus', outfit: out, la: [-60, -70], ra: [60, 60], ll: [-80, 100], rl: [80, -100] }) +
    person(180, 10, { k: 0.5, hair: 'blond2', expr: 'focus', outfit: out, la: [-60, -60], ra: [60, 70], ll: [-80, 100], rl: [80, -100] }) +
    `<g transform="translate(-260,-70) rotate(30)">${rect(-8, -160, 16, 220, '#a8814e')}${rect(-30, 40, 60, 90, '#b88f58', 'rx="20"')}</g>` +
    `<g transform="translate(260,-70) rotate(-30)">${rect(-8, -160, 16, 220, '#a8814e')}${rect(-30, 40, 60, 90, '#b88f58', 'rx="20"')}</g>` +
    `</g>`;
}
S.raft_water = () => ({
  camera: { z0: 1.0, z1: 1.1, x0: -40, y0: 0, x1: 40, y1: -30 },
  layers: [
    lay('sky', skyNight(true, '#050b16', '#1a2f52') + moon(300, 400, 60) + `<g opacity="0.95">${path('M500,1000 C620,900 820,880 960,930 C1080,970 1180,1000 1300,1010 L1300,1060 L500,1060 Z', '#0f1a29')}</g>` + goldenGate(0, 1060, 0.5, '#3a2a35', 0.8) + text(880, 860, 'ISLA DE ÁNGEL', 40, '#9fb3cc', ANTON + ' letter-spacing="3" opacity="0.8"'), { z: 0.3 }),
    lay('sea', sea(1050, '#132643', '#050c18', '#2c4f78', 14) + moonReflection(300, 1060, 400), { z: 0.6, shimmer: [12, 5] }),
    lay('raft', raftCrew(621, 1600, 1.15), { z: 1.0, bob: [6, 14, 2.6, 2.5, 621, 1600], move: [-60, 0, 60, -40] }),
    lay('fgsea', sea(1680, '#0f2140', '#030810', '#2c4f78', 22), { z: 1.2, shimmer: [18, 4] }),
    lay('fog', fog(1000, 500, '#9fb3cc', 0.25, 3), { z: 0.8, move: [-150, 0, 150, 0] }),
    lay('tint', vignette(0.6), { fixed: true }),
  ],
});

S.morning_count = () => ({
  camera: { z0: 1.0, z1: 1.1, x0: 0, y0: 0, x1: 0, y1: 0 },
  layers: [
    lay('cell', cellScene({}) + bed(240, 1460, 640, { blanketC: '#5a6e88' }) + full('#ffe9c4" opacity="0.1'), { z: 0.7 }),
    lay('head', `<g filter="url(#shadow)">${dummyHead(621, 1800, 1.1, 0, '#b88a4a', 'blond', true)}</g>`, { z: 0.8, move: [-300, -420, 0, 0], moveT: [0.35, 0.65], rot: [621, 1800, -180, -20], ease: 'in' }),
    lay('bars', bars(-20, 1262, 0, 2208, 9, '#30353d', 30), { z: 1.2 }),
    lay('guard', person(1060, 2180, { k: 1.5, outfit: GUARD, hair: 'cap', expr: 'shock', la: [-150, -30], ra: [30, 20] }), { z: 1.3, move: [0, 0, 0, -20], bob: [0, 0, 1, 0] }),
    lay('time', badge(621, 360, '7:15 AM', 80, '#111a26', '#f2d14a'), { fixed: true, fade: [0.02, 0.1, 0, 1] }),
    lay('vig', vignette(0.5), { fixed: true }),
  ],
});

function boat(x, y, k = 1, light = true) {
  return `<g transform="translate(${x},${y}) scale(${k})">` + path('M-160,0 L160,0 L120,60 L-130,60 Z', '#e9e6dc') + rect(-160, 30, 320, 10, '#c4553a') + rect(-70, -60, 120, 60, '#d7d2c4') + rect(-55, -48, 30, 20, '#3a4a5a') + rect(-10, -48, 30, 20, '#3a4a5a') + rect(20, -110, 10, 50, '#555') + (light ? circ(25, -115, 12, '#e5533d') : '') + `</g>`;
}
function heli(x, y, k = 1) {
  return `<g transform="translate(${x},${y}) scale(${k})">` + ell(0, 0, 110, 60, '#3a4a3a') + rect(80, -18, 200, 24, '#3a4a3a') + rect(260, -50, 20, 60, '#3a4a3a') + ell(-30, -10, 50, 40, '#9fd3f0', 'opacity="0.8"') + rect(-10, -80, 20, 30, '#2a2a2a') + rect(-260, -88, 520, 10, '#2a2a2a', 'rx="5"') + line(-60, 60, 80, 60, '#2a2a2a', 8) + `</g>`;
}
S.manhunt = () => ({
  camera: { z0: 1.0, z1: 1.08, x0: 40, y0: 0, x1: -40, y1: 0 },
  layers: [
    lay('sky', (() => { const g = uid('m'); return `<defs>${lin(g, [[0, '#8a99a8'], [1, '#c9cfd4']])}</defs>` + full(`url(#${g})`); })() + `<g opacity="0.5">${island(621, 1150, 0.6, { lit: false, rock: '#5d6770', rock2: '#525b64', wall: '#a9adb0', wallS: '#8a8f94', roof: '#6b7076', green: '#5d6770', wall2: '#9aa0a6', tower: '#8a8f94', light: '#a9adb0', win: '#6b7076', winOff: '#6b7076' })}</g>`, { z: 0.3 }),
    lay('sea', sea(1140, '#5b7488', '#2d4152', '#a9bccb'), { z: 0.6, shimmer: [10, 6] }),
    lay('boats', boat(250, 1400, 0.8) + boat(950, 1300, 0.6) + boat(700, 1700, 1.1), { z: 0.9, move: [-60, 0, 100, 0], bob: [0, 8, 2.2, 1.5, 621, 1500] }),
    lay('heli', heli(800, 560, 1), { z: 1.1, move: [300, 50, -500, -40], bob: [0, 12, 1.6, 2, 800, 560] }),
    lay('siren', full('#e5533d" opacity="0.25'), { fixed: true, pulse: [0.9, 0, 1] }),
    lay('vig', vignette(0.5), { fixed: true }),
  ],
});

function beachBase() {
  const g = uid('b');
  return `<defs>${lin(g, [[0, '#b3c3cc'], [1, '#dfe2dc']])}</defs>` + full(`url(#${g})`) + goldenGate(621, 860, 0.9, '#c4553a', 0.6) + sea(850, '#6b8ea6', '#5a7d96', '#cde0ea') + path('M-50,1250 C300,1200 700,1260 1300,1200 L1300,2300 L-50,2300 Z', '#d8c39a') + (() => { srand(6); let s = ''; for (let i = 0; i < 90; i++) s += circ(R(0, W), R(1300, H), R(2, 5), '#b8a27a'); return s; })();
}
S.paddle_beach = () => ({
  camera: { z0: 1.0, z1: 1.1, x0: 0, y0: 0, x1: 0, y1: 60 },
  layers: [
    lay('beach', beachBase(), { z: 0.7 }),
    lay('foam', path('M-50,1260 C200,1300 400,1240 650,1290 C900,1340 1100,1260 1300,1290 L1300,1240 L-50,1220 Z', '#f4f7f8', 'opacity="0.85"'), { z: 0.7, move: [0, -20, 0, 30], bob: [0, 14, 4, 0] }),
    lay('paddle', `<g transform="translate(560,1600) rotate(-25)" filter="url(#shadow)">${rect(-16, -360, 32, 420, '#a8814e', 'rx="10"')}${rect(-70, 50, 140, 240, '#b88f58', 'rx="40"')}</g>`, { z: 1.0, fade: [0.08, 0.18, 0, 1] }),
    lay('coat', path('M800,1820 l180,-40 l40,110 l-120,60 l-130,-30 Z', '#d9b23a', 'filter="url(#shadow)"') + path('M250,1950 l120,-20 l30,70 l-130,20 Z', '#c49a2a'), { z: 1.05, fade: [0.4, 0.5, 0, 1] }),
    lay('vig', vignette(0.45), { fixed: true }),
  ],
});

function miniPhoto(x, y, rot, people) {
  return photoCard(x, y, 300, 360, rot, full('#c7b894') + people, '');
}
S.packet = () => ({
  camera: { z0: 1.0, z1: 1.12, x0: 0, y0: 0, x1: 0, y1: 0 },
  layers: [
    lay('sand', full('#d8c39a') + (() => { srand(16); let s = ''; for (let i = 0; i < 200; i++) s += circ(R(0, W), R(0, H), R(2, 6), '#b8a27a'); return s; })() + `<g opacity="0.25">${path('M0,0 L1242,0 L1242,300 C900,360 300,260 0,340 Z', '#6b8ea6')}</g>`, { z: 0.6 }),
    lay('packet', `<g filter="url(#shadow)">${rect(270, 760, 700, 520, '#9fb4bf', 'rx="40" opacity="0.6"')}${rect(300, 790, 640, 460, '#e6eef2', 'rx="30" opacity="0.35"')}</g>` + miniPhoto(520, 1010, -8, person(0, 250, { k: 0.45, hair: 'blond' })) + miniPhoto(740, 1030, 7, person(-60, 250, { k: 0.42, hair: 'blond2' }) + person(70, 260, { k: 0.38, hair: 'long', expr: 'smile' })) + path('M300,820 C500,760 800,860 950,800', 'none', 'stroke="#fff" stroke-width="10" opacity="0.4"'), { z: 1.0 }),
    lay('addr', paper(640, 1520, 600, 300, -4, '#f3ecda') + `<g transform="translate(640,1520) rotate(-4)">${[0, 1, 2, 3].map(i => rect(-240, -90 + i * 55, 380 + (i % 2) * 80, 14, '#5a6a8a', 'rx="7" opacity="0.6"')).join('')}</g>`, { z: 1.05, fade: [0.35, 0.45, 0, 1], move: [0, 120, 0, 0], moveT: [0.35, 0.5], ease: 'out' }),
    lay('q', text(621, 520, '?', 300, '#f2d14a', ANTON), { fixed: true, fade: [0.7, 0.78, 0, 1], scale: [621, 420, 1.4, 1, 0.7, 0.8] }),
    lay('vig', vignette(0.5), { fixed: true }),
  ],
});

S.freighter = () => ({
  camera: { z0: 1.0, z1: 1.1, x0: 0, y0: 0, x1: 0, y1: 0 },
  layers: [
    lay('sky', (() => { const g = uid('f'); return `<defs>${lin(g, [[0, '#7d8f9e'], [1, '#c3ccd2']])}</defs>` + full(`url(#${g})`); })(), { z: 0.3 }),
    lay('sea', sea(1080, '#4d6578', '#22323f', '#94a9b8'), { z: 0.6, shimmer: [10, 6] }),
    lay('ship', `<g transform="translate(860,1080)">${path('M-380,0 L360,0 L320,90 L-340,90 Z', '#2c3440')}${rect(-380, -10, 740, 20, '#8c2f2f')}${rect(120, -170, 200, 170, '#e6e3dc')}${rect(140, -150, 40, 30, '#3a4a5a')}${rect(200, -150, 40, 30, '#3a4a5a')}${rect(260, -150, 40, 30, '#3a4a5a')}${rect(200, -260, 50, 90, '#2c3440')}${[0, 1, 2, 3].map(i => rect(-340 + i * 110, -90, 100, 90, ['#b04a3a', '#3e6a8a', '#c99a3a', '#4a7a5a'][i])).join('')}</g>`, { z: 0.65, move: [80, 0, -60, 0] }),
    lay('body', ell(380, 1500, 50, 14, '#1d2630') + ell(420, 1496, 24, 10, '#1d2630'), { z: 0.9, bob: [0, 6, 3, 2, 400, 1500] }),
    lay('fog', fog(900, 700, '#dfe5ea', 0.45, 7), { z: 0.8, move: [-100, 0, 100, 0] }),
    lay('scope', (() => { const id = uid('sc'); return `<defs><mask id="${id}"><rect width="${W}" height="${H}" fill="#fff"/><circle cx="430" cy="1480" r="300" fill="#000"/><circle cx="830" cy="1480" r="300" fill="#000"/></mask></defs>` + rect(0, 0, W, H, '#05070a', `mask="url(#${id})"`); })(), { fixed: true, fade: [0.45, 0.55, 0, 1] }),
    lay('vig', vignette(0.4), { fixed: true }),
  ],
});

function desk() { return full('#3b2c22') + (() => { let s = ''; srand(2); for (let i = 0; i < 30; i++) s += rect(0, R(0, H), W, R(2, 6), '#4a382b', 'opacity="0.6"'); return s; })() + `<g filter="url(#blur60)">${ell(621, 900, 600, 600, '#f6d79b', 'opacity="0.25"')}</g>`; }
function mugshot(x, y, rot, hairT, num) {
  return photoCard(x, y, 280, 340, rot, full('#c9c4b4') + person(0, 240, { k: 0.48, hair: hairT, expr: 'neutral' }), num);
}
S.fbi_file = () => ({
  camera: { z0: 1.0, z1: 1.08, x0: 0, y0: 0, x1: 0, y1: 0 },
  layers: [
    lay('desk', desk(), { z: 0.6 }),
    lay('folder', `<g transform="rotate(-3 621 1100)" filter="url(#shadow)">${rect(170, 520, 900, 1200, '#c9a86a', 'rx="12"')}${rect(170, 470, 300, 80, '#c9a86a', 'rx="12"')}${rect(220, 600, 800, 1060, '#f3ecda')}${text(621, 720, 'FEDERAL BUREAU OF INVESTIGATION', 38, '#333', MONT)}${text(621, 790, 'FUGA DE ALCATRAZ · 1962', 44, '#333', ANTON)}</g>` + mugshot(370, 1100, -4, 'dark', 'MORRIS') + mugshot(630, 1110, 3, 'blond', 'J. ANGLIN') + mugshot(890, 1100, -2, 'blond2', 'C. ANGLIN') + `<g transform="rotate(-3 621 1100)">${[0, 1, 2, 3, 4].map(i => rect(280, 1350 + i * 50, 600 - (i % 3) * 80, 16, '#777', 'rx="8" opacity="0.5"')).join('')}</g>`, { z: 1.0 }),
    lay('yrs', badge(621, 330, '17 AÑOS DE INVESTIGACIÓN', 60, '#111a26', '#fff'), { fixed: true, fade: [0.03, 0.12, 0, 1] }),
    lay('stamp', `<g transform="rotate(-14 621 1500)" opacity="0.88">${rect(250, 1380, 740, 230, 'none', 'stroke="#c0392b" stroke-width="16" rx="14"')}${text(621, 1475, 'CASO CERRADO', 96, '#c0392b', ANTON)}${text(621, 1575, '1979', 70, '#c0392b', ANTON)}</g>`, { z: 1.0, fade: [0.3, 0.33, 0, 1], scale: [621, 1500, 1.8, 1, 0.3, 0.36] }),
    lay('vig', vignette(0.55), { fixed: true }),
  ],
});

S.closing = () => ({
  camera: { z0: 1.0, z1: 1.1, x0: 0, y0: 0, x1: 0, y1: 0 },
  layers: [
    lay('sky', (() => { const g = uid('c'); return `<defs>${lin(g, [[0, '#2a2f5a'], [0.55, '#b4607a'], [1, '#f0a066']])}</defs>` + full(`url(#${g})`); })() + circ(621, 1120, 160, '#ffd39a', 'opacity="0.9"'), { z: 0.3 }),
    lay('sea', sea(1140, '#5a4a6a', '#2a2440', '#f0a066'), { z: 0.6, shimmer: [10, 6] }),
    lay('island', island(621, 1500, 0.95, { lit: false, rock: '#2a2436', rock2: '#221d2c', wall: '#4a4058', wallS: '#3a3248', roof: '#2a2436', green: '#2a2436', wall2: '#40384e', tower: '#40384e', light: '#4a4058', win: '#2a2436', winOff: '#2a2436' }), { z: 0.9 }),
    lay('fg', sea(1560, '#3a3050', '#1a1428', '#f0a066', 33), { z: 1.1, shimmer: [14, 5] }),
    lay('badge', badge(621, 420, 'CERRADA · MARZO 1963', 70, '#111a26', '#f2d14a'), { fixed: true, fade: [0.04, 0.12, 0, 1] }),
    lay('crack', `<g transform="translate(621,1850)">${rect(-330, -150, 660, 300, '#a9a596', 'rx="10"')}${path('M-300,-100 l120,60 l40,-40 l100,90 l60,-50 l140,70 l90,-30', 'none', 'stroke="#3a3730" stroke-width="10" stroke-linejoin="round"')}${path('M-120,150 l40,-90 l-20,-60', 'none', 'stroke="#3a3730" stroke-width="8"')}</g>`, { fixed: true, fade: [0.55, 0.65, 0, 1], move: [0, 80, 0, 0], moveT: [0.55, 0.68], ease: 'out' }),
    lay('vig', vignette(0.5), { fixed: true }),
  ],
});

S.wanted = () => ({
  camera: { z0: 1.0, z1: 1.1, x0: 0, y0: 0, x1: 0, y1: 0 },
  layers: [
    lay('wall', full('#2b3138') + (() => { let s = ''; for (let y = 0; y < H; y += 90) for (let x = (y / 90 % 2) * 90; x < W; x += 180) s += rect(x, y, 170, 80, '#323941'); return s; })(), { z: 0.6 }),
    lay('poster', `<g filter="url(#shadow)" transform="rotate(2 621 1100)">${rect(140, 330, 960, 1540, '#efe4c6')}${text(621, 520, 'SE BUSCA', 160, '#2a2a2a', ANTON + ' letter-spacing="10"')}${text(621, 600, 'U.S. MARSHALS SERVICE', 44, '#7a2a2a', MONT)}</g>` + mugshot(330, 900, -3, 'dark', 'MORRIS') + mugshot(621, 910, 2, 'blond', 'J. ANGLIN') + mugshot(912, 900, -2, 'blond2', 'C. ANGLIN') + `<g transform="rotate(2 621 1100)">${text(621, 1260, 'FUGA DE ALCATRAZ · 11/06/1962', 48, '#2a2a2a', ANTON)}${[0, 1, 2, 3, 4, 5].map(i => rect(230, 1330 + i * 60, 780 - (i % 3) * 120, 18, '#777', 'rx="9" opacity="0.5"')).join('')}</g>`, { z: 1.0 }),
    lay('open', badge(621, 1780, 'CASO ABIERTO', 80, '#c0392b', '#fff'), { fixed: true, fade: [0.25, 0.32, 0, 1], scale: [621, 1760, 1.3, 1, 0.25, 0.34] }),
    lay('vig', vignette(0.55), { fixed: true }),
  ],
});

function flowerBunch(x, y, k = 1) {
  srand(77);
  let s = `<g transform="translate(${x},${y}) scale(${k})">`;
  for (let i = 0; i < 9; i++) s += line(0, 300, R(-120, 120), R(-60, 40), '#4f7a3e', 10);
  for (let i = 0; i < 9; i++) { const fx = R(-150, 150), fy = R(-130, 40); const c = ['#d6455a', '#e8687a', '#f2f0ea', '#c13a4e'][i % 4]; for (let p = 0; p < 6; p++) { const a = p / 6 * Math.PI * 2; s += circ(fx + Math.cos(a) * 26, fy + Math.sin(a) * 26, 24, c); } s += circ(fx, fy, 18, '#f2d14a'); }
  s += path('M-150,120 L150,120 L60,420 L-60,420 Z', '#e9dcc0') + path('M-150,120 L0,180 L150,120', 'none', 'stroke="#cdbf9f" stroke-width="6"');
  return s + '</g>';
}
S.flowers = () => ({
  camera: { z0: 1.0, z1: 1.1, x0: 0, y0: 0, x1: 0, y1: 60 },
  layers: [
    lay('porch', full('#7d9cb3') + rect(260, 200, 720, 1500, '#6b4a34') + rect(300, 240, 640, 1460, '#7d5a40') + rect(360, 320, 230, 500, '#6b4a34') + rect(650, 320, 230, 500, '#6b4a34') + circ(880, 1050, 20, '#d4b04a') + rect(0, 1700, W, H, '#a89a86') + rect(0, 1700, W, 30, '#8a7c68'), { z: 0.7 }),
    lay('flowers', flowerBunch(621, 1640, 1.3), { z: 1.0, fade: [0.03, 0.12, 0, 1] }),
    lay('nocard', badge(621, 1180, 'SIN TARJETA', 64), { z: 1.0, fade: [0.2, 0.3, 0, 1] }),
    lay('women', `<g opacity="0.95">${person(380, 2300, { k: 1.4, hair: 'long', hairColor: '#3a2a20', back: false, expr: 'neutral', outfit: { shirt: '#2a2a2e', shirtS: '#1e1e22', pants: '#2a2a2e' } })}${person(860, 2300, { k: 1.45, hair: 'long', hairColor: '#6a4a2a', expr: 'neutral', outfit: { shirt: '#2a2a2e', shirtS: '#1e1e22', pants: '#2a2a2e' } })}</g>` + full('#0d1520" opacity="0.0'), { z: 1.2, fade: [0.55, 0.68, 0, 1], move: [0, 200, 0, 0], moveT: [0.55, 0.75], ease: 'out' }),
    lay('veil', full('#0d1520" opacity="0.45'), { fixed: true, fade: [0.55, 0.68, 0, 1] }),
    lay('vig', vignette(0.5), { fixed: true }),
  ],
});
// reorder so veil is beneath women: handled by order below
(() => { const f = S.flowers; S.flowers = () => { const s = f(); const v = s.layers.splice(4, 1)[0]; s.layers.splice(3, 0, v); return s; }; })();

S.brazil_photo = () => {
  const scene = (() => { const g = uid('br'); return `<defs>${lin(g, [[0, '#9cc7d8'], [1, '#f0d9a0']])}</defs>` + full(`url(#${g})`) + rect(-400, 50, 800, 400, '#7a9a4a') + path('M-70,60 C-60,-80 -30,-160 0,-180 C30,-160 60,-80 70,60 Z', '#b07a4a') + `<g transform="translate(-280,-40)">${rect(-8, 0, 16, 150, '#6a4a2a')}${path('M0,0 q-80,-10 -120,40 M0,0 q80,-10 120,40 M0,0 q-30,-60 -90,-70 M0,0 q30,-60 90,-70', 'none', 'stroke="#3e6a2a" stroke-width="16" stroke-linecap="round"')}</g>` + person(-140, 300, { k: 0.42, hair: 'blond', expr: 'neutral', outfit: { shirt: '#e8e0cc', shirtS: '#d4cbb4', pants: '#6a5a4a' } }) + person(140, 300, { k: 0.44, hair: 'blond2', expr: 'neutral', outfit: { shirt: '#c8d4dc', shirtS: '#b4c0c8', pants: '#5a5a5a' } }) + full('#d9b47a" opacity="0.25'); })();
  return {
    camera: { z0: 1.0, z1: 1.12, x0: 0, y0: 0, x1: 0, y1: -40 },
    layers: [
      lay('table', full('#2b2f35') + `<g filter="url(#blur60)">${ell(621, 1000, 600, 600, '#f6d79b', 'opacity="0.2"')}</g>`, { z: 0.6 }),
      lay('photo', photoCard(621, 1050, 880, 1000, -3, scene, 'Brasil, ¿1975?'), { z: 1.0, scale: [621, 1050, 0.9, 1.0, 0, 0.3], ease: 'out' }),
      lay('lens', `<g transform="translate(780,980)">${circ(0, 0, 170, '#cde6f5', 'opacity="0.18"')}${circ(0, 0, 170, 'none', 'stroke="#2a2a2a" stroke-width="22"')}${rect(110, 110, 50, 220, '#2a2a2a', 'rx="20" transform="rotate(-45 110 110)"')}</g>`, { z: 1.2, fade: [0.55, 0.65, 0, 1], move: [200, 300, 0, 0], moveT: [0.55, 0.75], ease: 'out' }),
      lay('vig', vignette(0.5), { fixed: true }),
    ],
  };
};

function letterPaper(lines) {
  let s = paper(621, 1100, 900, 1300, -2, '#f6f1e2');
  s += `<g transform="rotate(-2 621 1100)">`;
  for (let i = 0; i < 20; i++) s += rect(200, 520 + i * 60, 840, 2, '#a9c3d9', 'opacity="0.7"');
  lines.forEach((l, i) => { s += `<text x="230" y="${510 + i * 60}" font-size="40" fill="#1d2a5a" font-family="Montserrat" font-weight="500" font-style="italic">${l}</text>`; });
  return s + '</g>';
}
const LETTER = ['My name is John Anglin.', 'I escape from Alcatraz in', 'June 1962 with my brother', 'Clarence and Frank Morris.', "I'm 83 years old and in bad", 'shape. I have cancer.', '', 'Yes we all made it that night', 'but barely!'];
S.letter = () => ({
  camera: { z0: 1.0, z1: 1.1, x0: 0, y0: 80, x1: 0, y1: -60 },
  layers: [
    lay('desk', desk(), { z: 0.6 }),
    lay('env', `<g transform="translate(300,1850) rotate(10)" filter="url(#shadow)">${rect(-220, -130, 440, 260, '#e8dcc0')}${path('M-220,-130 L0,20 L220,-130', 'none', 'stroke="#c9bb9a" stroke-width="6"')}${rect(120, -110, 70, 80, '#c0392b')}</g>`, { z: 0.8 }),
    lay('paper', letterPaper(LETTER), { z: 1.0 }),
    lay('year', badge(621, 300, 'SAN FRANCISCO · 2013', 60, '#111a26', '#fff'), { fixed: true, fade: [0.02, 0.1, 0, 1] }),
    lay('hl', `<g transform="rotate(-2 621 1100)">${rect(215, 960, 760, 60, '#f2d14a', 'opacity="0.45" rx="8"')}${rect(215, 1020, 280, 60, '#f2d14a', 'opacity="0.45" rx="8"')}</g>`, { z: 1.0, fade: [0.8, 0.86, 0, 1] }),
    lay('vig', vignette(0.55), { fixed: true }),
  ],
});
// highlight should be under the paper text: reorder
(() => { const f = S.letter; S.letter = () => { const s = f(); const h = s.layers.splice(4, 1)[0]; s.layers.splice(3, 0, h); return s; }; })();

S.letter_lab = () => ({
  camera: { z0: 1.0, z1: 1.08, x0: 0, y0: 0, x1: 0, y1: 0 },
  layers: [
    lay('bg', full('#1b2430') + (() => { let s = ''; for (let x = 0; x < W; x += 80) s += rect(x, 0, 2, H, '#243142'); for (let y = 0; y < H; y += 80) s += rect(0, y, W, 2, '#243142'); return s; })(), { z: 0.6 }),
    lay('paper', `<g opacity="0.9">${letterPaper(LETTER)}</g>`, { z: 0.8 }),
    lay('icons', `<g transform="translate(300,1700)">${circ(0, 0, 120, '#111a26')}${[0, 1, 2, 3, 4].map(i => path(`M${-60 + i * 6},${40 - i * 4} q${60 - i * 6},${-110 + i * 14} ${120 - i * 12},0`, 'none', 'stroke="#7fd1ff" stroke-width="7" stroke-linecap="round"')).join('')}</g><g transform="translate(621,1700)">${circ(0, 0, 120, '#111a26')}${path('M-30,-80 C40,-40 -40,40 30,80 M30,-80 C-40,-40 40,40 -30,80', 'none', 'stroke="#7fd1ff" stroke-width="8"')}${[0, 1, 2, 3].map(i => line(-20, -50 + i * 34, 20, -50 + i * 34, '#7fd1ff', 5)).join('')}</g><g transform="translate(940,1700)">${circ(0, 0, 120, '#111a26')}${rect(-50, -60, 100, 120, '#7fd1ff', 'rx="6" opacity="0.9"')}${[0, 1, 2].map(i => rect(-34, -36 + i * 30, 68, 8, '#111a26')).join('')}</g>`, { z: 1.0, fade: [0.55, 0.65, 0, 1] }),
    lay('stamp', `<g transform="rotate(-10 621 1050)">${rect(230, 930, 780, 220, '#111a26', 'opacity="0.85" rx="14"')}${rect(230, 930, 780, 220, 'none', 'stroke="#f2d14a" stroke-width="12" rx="14"')}${text(621, 1080, 'INCONCLUSO', 120, '#f2d14a', ANTON + ' letter-spacing="6"')}</g>`, { fixed: true, fade: [0.86, 0.89, 0, 1], scale: [621, 1040, 1.6, 1, 0.86, 0.91] }),
    lay('dead', badge(621, 330, 'MORRIS † 2008 · CLARENCE † 2011', 52, '#111a26', '#fff'), { fixed: true, fade: [0.05, 0.12, 0, 1] }),
    lay('vig', vignette(0.55), { fixed: true }),
  ],
});

S.simulation = () => ({
  camera: { z0: 1.0, z1: 1.1, x0: 0, y0: 0, x1: -40, y1: -40 },
  layers: [
    lay('map', mapLayer() + full('#0b1a33" opacity="0.25'), { z: 1 }),
    lay('dots', (() => { let s = ''; srand(19); for (let i = 0; i < 80; i++) { const x = 720 + R(-40, 40), y = 1050 + R(-30, 30); s += circ(x, y, 9, ['#f2d14a', '#ff8a5a', '#7fd1ff'][i % 3], 'opacity="0.9"'); } return s; })(), { z: 1, fade: [0.05, 0.12, 1, 0.0], scale: [720, 1050, 1, 1, 0, 1] }),
    lay('trails', (() => { let s = ''; srand(23); for (let i = 0; i < 24; i++) { const ex = R(80, 420), ey = R(820, 1180), c = ['#f2d14a', '#ff8a5a', '#7fd1ff'][i % 3]; s += path(`M720,1050 Q${R(450, 650)},${R(950, 1150)} ${ex},${ey}`, 'none', `stroke="${c}" stroke-width="6" stroke-dasharray="4 16" stroke-linecap="round" opacity="0.85"`) + circ(ex, ey, 12, c); } return s; })(), { z: 1, fade: [0.12, 0.4, 0, 1] }),
    lay('angel', path('M720,1050 Q800,800 880,600', 'none', 'stroke="#ffffff" stroke-width="8" stroke-dasharray="14 14" stroke-linecap="round"') + circ(880, 600, 16, '#fff'), { z: 1, fade: [0.75, 0.85, 0, 1] }),
    lay('label', badge(621, 300, 'SALIDA: 23:00 – 00:00', 64, '#111a26', '#f2d14a') + badge(621, 2000, 'UNIVERSIDAD DE DELFT · 2014', 44, '#111a26', '#fff'), { fixed: true, fade: [0.04, 0.12, 0, 1] }),
    lay('vig', vignette(0.45), { fixed: true }),
  ],
});

S.west_after = () => ({
  camera: { z0: 1.0, z1: 1.12, x0: 0, y0: 0, x1: 0, y1: 40 },
  layers: [
    lay('cell', cellScene({ wall: '#8c8a80', wallD: '#77756c', floor: '#55534d', lower: '#6c7a6c', lowerD: '#5d6a5d' }), { z: 0.7 }),
    lay('light', path('M900,300 L1000,300 L600,2208 L250,2208 Z', '#fff3d0', 'opacity="0.18" filter="url(#blur14)"'), { z: 0.75 }),
    lay('west', bed(250, 1560, 740, { blanket: false, pillow: false }) + person(621, 1900, { k: 1.3, hair: 'bald', hairColor: '#7a6a5a', expr: 'sad', la: [30, 80], ra: [-30, -80], ll: [-75, 100], rl: [75, -100] }), { z: 0.9 }),
    lay('bars', bars(-20, 1262, 0, 2208, 8, '#30353d', 30), { z: 1.3 }),
    lay('year', badge(621, 360, 'ALLEN WEST · † 1978', 60, '#111a26', '#fff'), { fixed: true, fade: [0.6, 0.7, 0, 1] }),
    lay('vig', vignette(0.6), { fixed: true }),
  ],
});

S.museum = () => ({
  camera: { z0: 1.0, z1: 1.1, x0: -50, y0: 0, x1: 50, y1: 0 },
  layers: [
    lay('block', cellblockFront({ night: false, lit: () => true }), { z: 0.6 }),
    lay('replica', dummyHead(10 + 3 * 205 + 92, 1190, 0.6, -80, '#b88a4a', 'blond', true) + rect(10 + 3 * 205 + 20, 1220, 150, 40, '#d9d4c5', 'rx="10"'), { z: 0.6 }),
    lay('tourists', [['#e5533d', 'long', 200], ['#3e8ed0', 'dark', 450], ['#f2d14a', 'blond', 720], ['#5aa469', 'grey', 980], ['#a05ad0', 'long', 1150]].map(([c, h, x], i) => person(x, 2150 + (i % 2) * 40, { k: 1.0 + (i % 2) * 0.1, hair: h, back: true, outfit: { shirt: c, shirtS: c, pants: '#3a4050' }, la: i === 2 ? [-160, -10] : [-10, -4] })).join(''), { z: 1.1, move: [-80, 0, 80, 0] }),
    lay('vig', vignette(0.45), { fixed: true }),
  ],
});

S.ending = () => ({
  camera: { z0: 1.12, z1: 1.0, x0: 0, y0: -40, x1: 0, y1: 20 },
  layers: [
    ...islandNightLayers({ bx: LH[0], by: LH[1] }).slice(0, 4),
    lay('fg_sea', sea(1500, '#14294a', '#06101c', '#2f5a86', 8), { z: 1.1, shimmer: [14, 5] }),
    lay('raft', raftCrew(1000, 1820, 0.35), { z: 1.1, bob: [0, 6, 2.6, 2, 1000, 1820], move: [0, 0, 160, 40] }),
    lay('fog', fog(1550, 450, '#9fb3cc', 0.35), { z: 1.0, move: [-150, 0, 150, 0] }),
    lay('q', text(621, 560, '¿LO CONSIGUIERON?', 120, '#f2d14a', ANTON + ' letter-spacing="4"'), { fixed: true, fade: [0.72, 0.85, 0, 1], scale: [621, 520, 1.1, 1, 0.72, 0.9] }),
    lay('vig', vignette(0.6), { fixed: true }),
  ],
});
// fix raft layer order: raft should be in front of fg_sea partially; keep as is (fg sea low alpha waves)

module.exports = S;
