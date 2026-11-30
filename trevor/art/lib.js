// Flat-vector SVG helpers. Art canvas: 1242x2208 (frame 1080x1920 + overscan), frame center (621,1104).
const W = 2208, H = 1242, CX = 1104, CY = 621;

let _id = 0;
const uid = (p = 'g') => `${p}${++_id}`;

function wrap(inner, defs = '') {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<defs>
<filter id="blur2" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="2"/></filter>
<filter id="blur6" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="6"/></filter>
<filter id="blur14" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="14"/></filter>
<filter id="blur30" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="30"/></filter>
<filter id="blur60" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="60"/></filter>
<filter id="shadow" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="14" stdDeviation="16" flood-color="#000" flood-opacity="0.35"/></filter>
${defs}
</defs>
${inner}
</svg>`;
}

function lin(id, stops, x1 = 0, y1 = 0, x2 = 0, y2 = 1) {
  return `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</linearGradient>`;
}
function rad(id, stops, cx = 0.5, cy = 0.5, r = 0.5) {
  return `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</radialGradient>`;
}

// deterministic random
let _seed = 1;
function srand(s) { _seed = s; }
function rnd() { _seed = (_seed * 16807) % 2147483647; return (_seed - 1) / 2147483646; }
const R = (a, b) => a + (b - a) * rnd();

function rect(x, y, w, h, fill, extra = '') { return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" ${extra}/>`; }
function circ(x, y, r, fill, extra = '') { return `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${extra}/>`; }
function ell(x, y, rx, ry, fill, extra = '') { return `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" ${extra}/>`; }
function path(d, fill, extra = '') { return `<path d="${d}" fill="${fill}" ${extra}/>`; }
function line(x1, y1, x2, y2, stroke, w, extra = '') { return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" ${extra}/>`; }
function text(x, y, s, size, fill, extra = '') {
  return `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" text-anchor="middle" ${extra}>${s}</text>`;
}
const ANTON = `font-family="Anton"`;
const MONT = `font-family="Montserrat" font-weight="800"`;

function full(fill) { return rect(0, 0, W, H, fill); }

// ---------- sky / environment ----------
function skyNight(withStars = true, top = '#0a1424', bottom = '#24406a') {
  const g = uid('sky');
  let s = `<defs>${lin(g, [[0, top], [1, bottom]])}</defs>` + full(`url(#${g})`);
  if (withStars) {
    srand(7);
    for (let i = 0; i < 140; i++) s += circ(R(0, W), R(0, H * 0.55), R(0.8, 2.6), '#fff', `opacity="${R(0.25, 0.9).toFixed(2)}"`);
  }
  return s;
}
function moon(x, y, r) {
  const g = uid('mg');
  return `<defs>${rad(g, [[0, '#fff7d6', 0.55], [1, '#fff7d6', 0]])}</defs>` + circ(x, y, r * 3.2, `url(#${g})`) + circ(x, y, r, '#fdf3cf') + circ(x - r * 0.3, y - r * 0.2, r * 0.18, '#ecdcae') + circ(x + r * 0.35, y + r * 0.3, r * 0.12, '#ecdcae');
}
function skyline(y, color, lit = '#f6c66b', seed = 3, density = 1) {
  srand(seed);
  let s = '', x = -20;
  while (x < W + 20) {
    const w = R(40, 110), h = R(60, 260) * density;
    s += rect(x, y - h, w, h + 400, color);
    for (let wy = y - h + 14; wy < y - 8; wy += 22) for (let wx = x + 8; wx < x + w - 10; wx += 18) if (rnd() < 0.33) s += rect(wx, wy, 7, 9, lit, `opacity="${R(0.5, 1).toFixed(2)}"`);
    x += w + R(0, 12);
  }
  return s;
}
function sea(y, top = '#1c3657', bottom = '#0c1a2c', waveColor = '#3d6a96', seed = 5) {
  const g = uid('sea');
  let s = `<defs>${lin(g, [[0, top], [1, bottom]])}</defs>` + rect(0, y, W, H - y + 400, `url(#${g})`);
  srand(seed);
  for (let i = 0; i < 70; i++) {
    const yy = y + Math.pow(rnd(), 1.4) * (H - y), ww = R(30, 160) * (0.4 + (yy - y) / (H - y)), xx = R(-50, W);
    s += rect(xx, yy, ww, R(3, 6), waveColor, `rx="3" opacity="${R(0.25, 0.6).toFixed(2)}"`);
  }
  return s;
}
function moonReflection(x, y, h) {
  let s = '';
  srand(11);
  for (let i = 0; i < 26; i++) { const yy = y + i * h / 26, w = R(40, 160) * (1 - i / 40); s += rect(x - w / 2 + R(-30, 30), yy, w, 5, '#fdf3cf', `rx="3" opacity="${R(0.25, 0.7).toFixed(2)}"`); }
  return s;
}

// Alcatraz island (silhouette with cellhouse) centered at x, waterline y, scale k
function island(x, y, k = 1, o = {}) {
  const rock = o.rock || '#33404c', rock2 = o.rock2 || '#283340', wall = o.wall || '#c9c2b0', wallS = o.wallS || '#9d9786', roof = o.roof || '#5d5f63', win = o.win || '#f6c66b', winOff = o.winOff || '#3a3f45';
  const lit = o.lit !== false;
  srand(21);
  let s = `<g transform="translate(${x},${y}) scale(${k})">`;
  // rock
  s += path('M-560,0 C-520,-90 -470,-150 -380,-170 C-300,-260 -200,-300 -60,-310 C60,-330 200,-300 300,-250 C380,-200 450,-160 520,-80 C550,-40 570,-10 590,0 Z', rock);
  s += path('M-560,0 C-500,-60 -420,-90 -330,-100 C-200,-130 -60,-120 60,-140 C200,-150 330,-120 420,-70 C500,-40 560,-10 590,0 Z', rock2);
  // greenery
  s += path('M-380,-170 C-330,-200 -290,-205 -250,-200 C-200,-240 -150,-250 -90,-240 L-120,-200 C-200,-190 -300,-170 -380,-160 Z', o.green || '#3c5040');
  // cellhouse (main long building)
  s += rect(-260, -470, 520, 170, wall);
  s += rect(-260, -470, 520, 22, wallS);
  s += path('M-275,-470 L-240,-505 L240,-505 L275,-470 Z', roof);
  for (let r = 0; r < 3; r++) for (let c = 0; c < 17; c++) {
    const on = lit && rnd() < 0.5;
    s += rect(-240 + c * 29, -435 + r * 40, 16, 26, on ? win : winOff, on ? '' : 'opacity="0.9"');
  }
  // side wing
  s += rect(150, -360, 210, 70, o.wall2 || '#b8b19f');
  for (let c = 0; c < 6; c++) s += rect(165 + c * 32, -345, 14, 20, lit && rnd() < 0.5 ? win : winOff);
  // lower buildings
  s += rect(-470, -230, 200, 80, o.wall2 || '#b8b19f');
  s += path('M-480,-230 L-460,-250 L-280,-250 L-260,-230 Z', roof);
  for (let c = 0; c < 5; c++) s += rect(-455 + c * 36, -210, 16, 22, lit && rnd() < 0.6 ? win : winOff);
  s += rect(260, -220, 180, 70, o.wall2 || '#b8b19f');
  // water tower
  s += rect(330, -440, 8, 120, '#4a4e54') + rect(400, -440, 8, 120, '#4a4e54') + rect(320, -500, 100, 70, o.tower || '#8a8f96') + path('M315,-500 L370,-530 L425,-500 Z', roof);
  // lighthouse
  s += path('M-215,-470 L-205,-640 L-175,-640 L-165,-470 Z', o.light || '#e9e4d6');
  s += rect(-215, -660, 50, 22, '#4a4e54');
  s += rect(-206, -690, 32, 30, lit ? '#fff2b0' : '#9aa0a6');
  s += path('M-212,-690 L-190,-712 L-168,-690 Z', '#4a4e54');
  s += `</g>`;
  return s;
}
// searchlight beam (pivot at origin, pointing right), place with transform
function beam(len = 1100, spread = 140, color = '#fff6c8', op = 0.35) {
  const g = uid('bm');
  return `<defs>${lin(g, [[0, color, op], [1, color, 0]], 0, 0, 1, 0)}</defs>` + path(`M0,0 L${len},${-spread} L${len},${spread} Z`, `url(#${g})`, 'filter="url(#blur14)"');
}
function goldenGate(x, y, k = 1, color = '#c4553a', op = 1) {
  let s = `<g transform="translate(${x},${y}) scale(${k})" opacity="${op}">`;
  const tw = (tx) => rect(tx - 14, -420, 10, 420, color) + rect(tx + 4, -420, 10, 420, color) + rect(tx - 16, -300, 32, 10, color) + rect(tx - 16, -200, 32, 10, color) + rect(tx - 16, -110, 32, 10, color);
  s += tw(-300) + tw(300);
  s += path('M-700,-60 Q-500,-40 -300,-410 Q0,-60 300,-410 Q500,-40 700,-60', 'none', `stroke="${color}" stroke-width="6"`);
  for (let i = -280; i < 300; i += 24) { const t = (i + 300) / 600; const yy = -410 + (1 - Math.pow(2 * t - 1, 2)) * 350; s += line(i, yy, i, -60, color, 1.5, 'opacity="0.7"'); }
  s += rect(-760, -66, 1520, 14, color);
  s += `</g>`;
  return s;
}
function fog(y, h, color = '#b8c7d8', op = 0.25, seed = 9) {
  srand(seed);
  let s = `<g filter="url(#blur30)" opacity="${op}">`;
  for (let i = 0; i < 14; i++) s += ell(R(-100, W + 100), y + R(0, h), R(150, 380), R(30, 70), color);
  return s + '</g>';
}
function gull(x, y, k = 1, c = '#e8eef2') {
  return `<path transform="translate(${x},${y}) scale(${k})" d="M-40,0 Q-20,-22 0,0 Q20,-22 40,0" fill="none" stroke="${c}" stroke-width="6" stroke-linecap="round"/>`;
}
function vignette(op = 0.55) {
  const g = uid('vg');
  return `<defs>${rad(g, [[0.55, '#000', 0], [1, '#000', op]], 0.5, 0.5, 0.75)}</defs>` + full(`url(#${g})`);
}

// ---------- people ----------
const SKIN = '#e9b893', SKIN_S = '#d49e78';
const UNI = { shirt: '#8fb1cf', shirtS: '#7397b8', pants: '#5d6c7d' };
const GUARD = { shirt: '#24324a', shirtS: '#1b263a', pants: '#1f2a3d' };

function limb(x, y, a1, a2, l1, l2, w, color, end = null, endColor = SKIN) {
  // angles in degrees, 0 = straight down, positive = counter-clockwise toward +x
  const r1 = a1 * Math.PI / 180, r2 = (a1 + a2) * Math.PI / 180;
  const ex = x + Math.sin(r1) * l1, ey = y + Math.cos(r1) * l1;
  const hx = ex + Math.sin(r2) * l2, hy = ey + Math.cos(r2) * l2;
  let s = `<polyline points="${x},${y} ${ex},${ey} ${hx},${hy}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  if (end === 'hand') s += circ(hx, hy, w * 0.55, endColor);
  if (end === 'shoe') s += ell(hx + (a1 + a2 >= 0 ? 6 : -6), hy + 4, w * 0.75, w * 0.42, '#2a2a2e');
  return { s, hx, hy, ex, ey };
}
function hair(type, color) {
  switch (type) {
    case 'dark': return path('M-58,-8 C-64,-60 -30,-78 4,-76 C44,-76 64,-50 58,-6 C52,-30 40,-44 10,-48 C-16,-40 -40,-36 -58,-8 Z', color || '#2b2420');
    case 'blond': return path('M-60,-4 C-66,-62 -26,-82 8,-78 C46,-76 68,-46 60,-2 C54,-30 42,-38 30,-44 C10,-30 -30,-46 -60,-4 Z', color || '#b88a4a');
    case 'blond2': return path('M-60,-4 C-62,-66 -10,-84 20,-74 C52,-66 66,-40 60,-4 C50,-40 20,-52 -10,-50 C-30,-46 -50,-30 -60,-4 Z', color || '#c79a58');
    case 'bald': return path('M-60,6 C-62,-20 -56,-34 -50,-30 L-48,6 Z M60,6 C62,-20 56,-34 50,-30 L48,6 Z', color || '#4a3a30');
    case 'grey': return path('M-58,-8 C-64,-60 -30,-78 4,-76 C44,-76 64,-50 58,-6 C52,-30 40,-44 10,-48 C-16,-40 -40,-36 -58,-8 Z', color || '#9a9590');
    case 'cap': return path('M-62,-14 C-62,-70 62,-70 62,-14 Z', color || '#1b263a') + rect(-70, -20, 140, 14, color || '#1b263a', 'rx="6"') + rect(-18, -54, 36, 14, '#d4b04a', 'rx="3"');
    case 'long': return path('M-62,0 C-70,-70 70,-70 62,0 L66,70 L40,60 L44,-10 C20,-40 -20,-40 -44,-10 L-40,60 L-66,70 Z', color || '#5a3a2a');
    default: return '';
  }
}
function face(expr = 'neutral', back = false) {
  if (back) return '';
  let s = ell(-20, 4, 6, 8, '#2a2220') + ell(20, 4, 6, 8, '#2a2220');
  if (expr === 'shock') {
    s = circ(-20, 4, 9, '#fff') + circ(20, 4, 9, '#fff') + circ(-20, 5, 4.5, '#2a2220') + circ(20, 5, 4.5, '#2a2220');
    s += ell(0, 40, 9, 12, '#7a3b33');
    s += line(-32, -16, -10, -22, '#3a2a22', 4) + line(32, -16, 10, -22, '#3a2a22', 4);
  } else if (expr === 'sad') {
    s += path('M-14,42 Q0,32 14,42', 'none', 'stroke="#7a3b33" stroke-width="4" stroke-linecap="round"');
    s += line(-30, -12, -10, -8, '#3a2a22', 4) + line(30, -12, 10, -8, '#3a2a22', 4);
  } else if (expr === 'focus') {
    s += line(-14, 40, 14, 40, '#7a3b33', 4);
    s += line(-32, -10, -10, -6, '#3a2a22', 5) + line(32, -10, 10, -6, '#3a2a22', 5);
  } else if (expr === 'smile') {
    s += path('M-16,34 Q0,48 16,34', 'none', 'stroke="#7a3b33" stroke-width="4" stroke-linecap="round"');
    s += line(-30, -14, -10, -16, '#3a2a22', 4) + line(30, -14, 10, -16, '#3a2a22', 4);
  } else {
    s += path('M-12,38 Q0,42 12,38', 'none', 'stroke="#7a3b33" stroke-width="4" stroke-linecap="round"');
    s += line(-30, -14, -10, -14, '#3a2a22', 4) + line(30, -14, 10, -14, '#3a2a22', 4);
  }
  s += path('M0,8 L-6,26 L4,26', 'none', `stroke="${SKIN_S}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"`);
  return s;
}
// Person standing; (x,y) = feet. o: {k, hair, hairColor, outfit, la:[a1,a2], ra:[a1,a2], ll:[a1,a2], rl:[a1,a2], expr, back, number, prop}
function person(x, y, o = {}) {
  const k = o.k || 1, out = o.outfit || UNI; const SK = o.skin || SKIN, SKS = o.skinS || SKIN_S;
  const la = o.la || [-12, -4], ra = o.ra || [12, 4], ll = o.ll || [-4, 0], rl = o.rl || [4, 0];
  let s = `<g transform="translate(${x},${y}) scale(${(o.flip ? -k : k) * (o.wide || 1)},${k})">`;
  // legs (from hips at y=-270)
  const L1 = limb(-30, -275, ll[0], ll[1], 140, 130, 52, out.pants, 'shoe');
  const L2 = limb(30, -275, rl[0], rl[1], 140, 130, 52, out.pants, 'shoe');
  // arms (shoulders at y=-470)
  const A1 = limb(-72, -460, la[0], la[1], 110, 110, 40, out.shirtS, 'hand', SK);
  const A2 = limb(72, -460, ra[0], ra[1], 110, 110, 40, out.shirtS, 'hand', SK);
  const backArm = o.backArm === 'right' ? A2 : A1, frontArm = o.backArm === 'right' ? A1 : A2;
  s += (o.armsBehind ? A1.s + A2.s : '');
  s += L1.s + L2.s;
  s += rect(-70, -300, 140, 40, out.pants, 'rx="16"');
  // torso
  s += path('M-80,-470 Q-86,-490 -60,-498 L60,-498 Q86,-490 80,-470 L74,-290 Q74,-276 60,-276 L-60,-276 Q-74,-276 -74,-290 Z', out.shirt);
  if (out === GUARD) s += rect(-74, -310, 148, 18, '#121a28') + rect(-12, -312, 24, 22, '#d4b04a', 'rx="3"') + path('M-30,-498 L0,-460 L30,-498 Z', '#e8e8e8') + path('M-8,-470 L8,-470 L4,-410 L-4,-410 Z', '#121a28') + circ(-44, -440, 10, '#d4b04a');
  else if (out.suit) s += path('M-34,-498 L0,-440 L34,-498 Z', '#f2efe8') + path('M-7,-470 L7,-470 L5,-380 L0,-370 L-5,-380 Z', out.tie || '#8c2f2f') + path('M-34,-498 L0,-430 L-20,-300 L-70,-470 Z', out.shirtS) + path('M34,-498 L0,-430 L20,-300 L70,-470 Z', out.shirtS);
  else if (out.plain) s += path('M-30,-498 Q0,-470 30,-498 Z', out.shirtS);
  else s += path('M-34,-498 L0,-466 L34,-498 Z', out.shirtS) + circ(0, -430, 4, '#5d7a96') + circ(0, -390, 4, '#5d7a96') + circ(0, -350, 4, '#5d7a96');
  if (out.epaulettes) s += ell(-74, -488, 30, 14, '#d9a72e') + ell(74, -488, 30, 14, '#d9a72e') + rect(-74, -330, 148, 22, out.sash || '#efeadc');
  if (out.lapel) s += path('M-34,-498 L-10,-300 L-50,-300 Z', out.lapel) + path('M34,-498 L10,-300 L50,-300 Z', out.lapel) + [0,1,2,3].map(i => circ(-20, -460 + i * 40, 6, '#d9a72e') + circ(20, -460 + i * 40, 6, '#d9a72e')).join('');
  if (out.robe) s = s + path('M-90,-490 L-150,0 L150,0 L90,-490 Z', out.robe, 'opacity="0.97"') + path('M-90,-490 L-160,0 L-120,0 L-60,-480 Z', '#f4f1e8') + path('M90,-490 L160,0 L120,0 L60,-480 Z', '#f4f1e8');
  if (out.dress) s += path('M-74,-300 L-140,-10 L140,-10 L74,-300 Z', out.dress) + rect(-74, -330, 148, 30, out.dress);
  if (o.number) s += rect(22, -450, 42, 18, '#eef2f5', 'rx="2"') + text(43, -436, o.number, 13, '#333', MONT);
  if (!o.armsBehind) s += backArm.s;
  // neck + head
  s += rect(-18, -520, 36, 34, SKS, 'rx="8"');
  s += `<g transform="translate(0,-580) scale(${o.headK || 1}) translate(0,${o.headK ? 30 * (o.headK - 1) : 0})">`;
  s += ell(-58, 6, 10, 16, SKS) + ell(58, 6, 10, 16, SKS);
  s += ell(0, 0, 58, 66, SK);
  s += face(o.expr, o.back);
  s += hair(o.hair || 'dark', o.hairColor);
  if (!o.back) {
    if (o.mustache) s += path('M-26,30 Q0,18 26,30 Q14,36 0,30 Q-14,36 -26,30 Z', o.mustache);
    if (o.beard) s += path('M-56,10 C-56,60 -30,80 0,80 C30,80 56,60 56,10 C46,40 30,52 0,52 C-30,52 -46,40 -56,10 Z', o.beard);
    if (o.glasses) s += circ(-21, 4, 19, 'none', `stroke="${o.glasses}" stroke-width="5"`) + circ(21, 4, 19, 'none', `stroke="${o.glasses}" stroke-width="5"`) + line(-2, 2, 2, 2, o.glasses, 5);
  }
  if (o.bicorne) s += path('M-120,-30 Q-60,-120 0,-110 Q60,-120 120,-30 Q60,-60 0,-58 Q-60,-60 -120,-30 Z', '#16161a') + path('M-110,-34 Q0,-70 110,-34', 'none', 'stroke="#c9a23a" stroke-width="6"') + circ(-40, -70, 14, '#2a4a9a') + circ(-40, -70, 8, '#fff') + circ(-40, -70, 4, '#c0392b');
  if (o.laurel) s += [...Array(7)].map((_, i) => { const a = Math.PI * (0.95 + i * 0.18); return ell(Math.cos(a) * 62, Math.sin(a) * 50 - 30, 16, 8, '#d9a72e', `transform="rotate(${a * 180 / Math.PI + 90} ${Math.cos(a) * 62} ${Math.sin(a) * 50 - 30})"`) + ell(-Math.cos(a) * 62, Math.sin(a) * 50 - 30, 16, 8, '#d9a72e', `transform="rotate(${-a * 180 / Math.PI - 90} ${-Math.cos(a) * 62} ${Math.sin(a) * 50 - 30})"`); }).join('');
  if (o.wig) s += path('M-62,-10 C-66,-80 66,-80 62,-10 L66,40 C70,60 50,70 46,50 L44,-10 C20,-40 -20,-40 -44,-10 L-46,50 C-50,70 -70,60 -66,40 Z', '#e6e2da');
  if (o.mitre) s += path('M-50,-40 L-40,-150 L0,-190 L40,-150 L50,-40 Z', '#f4f1e8') + rect(-6, -180, 12, 130, '#d9a72e');
  if (o.crown) s += path('M-60,-50 L-60,-110 L-30,-80 L0,-130 L30,-80 L60,-110 L60,-50 Z', '#e0b030') + circ(0, -80, 10, '#c0392b');
  if (o.hat) s += ell(0, -40, 92, 16, o.hat) + path('M-54,-40 C-54,-100 54,-100 54,-40 Z', o.hat) + rect(-54, -56, 108, 12, '#111');
  if (o.beanie) s += path('M-62,-6 C-66,-86 66,-86 62,-6 Z', o.beanie) + rect(-64, -22, 128, 22, o.beanie, 'rx="8"');
  if (o.back) { const hc = o.hairColor || { dark: '#2b2420', blond: '#b88a4a', blond2: '#c79a58', grey: '#9a9590', long: '#5a3a2a', cap: '#1b263a' }[o.hair || 'dark']; s += (o.hair === 'bald') ? path('M-58,10 C-56,50 -30,66 0,66 C30,66 56,50 58,10 C40,30 -40,30 -58,10 Z', '#4a3a30') : ell(0, -2, 60, 68, hc); }
  s += `</g>`;
  if (!o.armsBehind) s += frontArm.s;
  if (o.prop) s += o.prop;
  s += `</g>`;
  return s;
}
// head-only (dummy) at center x,y scale k. tilt deg
function dummyHead(x, y, k = 1, tilt = 0, hairColor = '#b88a4a', type = 'blond', painted = true, eyesClosed = true) {
  let s = `<g transform="translate(${x},${y}) rotate(${tilt}) scale(${k})">`;
  s += ell(0, 0, 58, 66, painted ? '#e3b48f' : '#ece6da');
  if (painted) {
    if (eyesClosed) s += path('M-30,6 Q-20,12 -10,6', 'none', 'stroke="#5a4038" stroke-width="4" stroke-linecap="round"') + path('M10,6 Q20,12 30,6', 'none', 'stroke="#5a4038" stroke-width="4" stroke-linecap="round"');
    s += path('M0,10 L-6,26 L4,26', 'none', 'stroke="#c48e6b" stroke-width="3.5" stroke-linecap="round"') + path('M-10,40 Q0,43 10,40', 'none', 'stroke="#9a5a4a" stroke-width="4" stroke-linecap="round"');
    s += ell(-30, 24, 9, 5, '#e79a86', 'opacity="0.5"') + ell(30, 24, 9, 5, '#e79a86', 'opacity="0.5"');
  }
  if (hairColor) s += hair(type, hairColor);
  s += `</g>`;
  return s;
}

// ---------- prison pieces ----------
function bars(x0, x1, y0, y1, n, color = '#3b4048', w = 16, cross = true) {
  let s = '';
  for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n; s += rect(x - w / 2, y0, w, y1 - y0, color) + rect(x - w / 2 + 3, y0, 4, y1 - y0, '#6b727c', 'opacity="0.6"'); }
  if (cross) { s += rect(x0 - 10, y0, x1 - x0 + 20, 26, color) + rect(x0 - 10, y0 + (y1 - y0) * 0.55, x1 - x0 + 20, 20, color) + rect(x0 - 10, y1 - 26, x1 - x0 + 20, 26, color); }
  return s;
}
// back wall of a cell interior, frontal. lightColor tints
function cellInterior(o = {}) {
  const wall = o.wall || '#b9b4a6', wallD = o.wallD || '#a29d8f', floor = o.floor || '#7d7a72';
  let s = '';
  s += rect(0, 0, W, H, wall);
  // side walls (perspective)
  s += path(`M0,0 L230,300 L230,1640 L0,2208 Z`, wallD);
  s += path(`M${W},0 L${W - 230},300 L${W - 230},1640 L${W},2208 Z`, wallD);
  s += path(`M0,2208 L230,1640 L${W - 230},1640 L${W},2208 Z`, floor);
  s += rect(230, 300, W - 460, 1340, wall);
  // ceiling
  s += path(`M0,0 L230,300 L${W - 230},300 L${W},0 Z`, o.ceil || '#8e8a7e');
  // paint line
  s += rect(230, 1180, W - 460, 460, o.lower || '#8f9c8f');
  s += path(`M0,1450 L230,1180 L230,1640 L0,2208 Z`, o.lowerD || '#7c887c');
  s += path(`M${W},1450 L${W - 230},1180 L${W - 230},1640 L${W},2208 Z`, o.lowerD || '#7c887c');
  return s;
}
function ventGrill(x, y, w = 150, h = 100, o = {}) {
  let s = rect(x - 8, y - 8, w + 16, h + 16, o.frame || '#6e6a60', 'rx="4"');
  s += rect(x, y, w, h, o.hole ? '#0c0c0e' : '#2a2a2c');
  if (!o.hole) for (let i = 1; i < 10; i++) s += rect(x + i * w / 10 - 3, y, 6, h, o.slat || '#8a867c');
  return s;
}
function sink(x, y) {
  return path(`M${x - 90},${y} L${x + 90},${y} L${x + 70},${y + 70} L${x - 70},${y + 70} Z`, '#e6e3dc') + rect(x - 95, y - 14, 190, 18, '#f2efe8', 'rx="6"') + rect(x - 8, y - 60, 16, 50, '#9aa0a6') + rect(x - 30, y - 60, 40, 12, '#9aa0a6', 'rx="4"');
}
function toilet(x, y) {
  return rect(x - 60, y - 160, 120, 100, '#e6e3dc', 'rx="12"') + ell(x, y - 60, 80, 34, '#f2efe8') + path(`M${x - 50},${y - 50} L${x + 50},${y - 50} L${x + 34},${y} L${x - 34},${y} Z`, '#dcd8cf');
}
function bed(x, y, w = 520, o = {}) {
  // side-on bed frame along left wall: frontal stylized
  let s = rect(x, y, w, 40, '#4b5058', 'rx="6"');
  s += rect(x + 10, y + 40, 16, 180, '#4b5058') + rect(x + w - 26, y + 40, 16, 180, '#4b5058');
  s += rect(x, y - 50, w, 60, o.mattress || '#d9d4c5', 'rx="14"');
  if (o.blanket !== false) s += path(`M${x + (o.blanketX || 150)},${y - 70} Q${x + (o.blanketX || 150) + 30},${y - 100} ${x + w},${y - 70} L${x + w + 6},${y + 30} L${x + (o.blanketX || 150) - 10},${y + 30} Z`, o.blanketC || '#5a6e88');
  if (o.pillow !== false) s += ell(x + 80, y - 60, 75, 30, '#f2efe8');
  return s;
}
function cellblockFront(o = {}) {
  // frontal view of 3 tiers of cells along a corridor
  const night = o.night;
  let s = rect(0, 0, W, H, night ? '#121b28' : '#8c8778');
  const tiers = 3, th = 430, top = 340;
  for (let t = 0; t < tiers; t++) {
    const y = top + t * (th + 60);
    s += rect(0, y - 40, W, 40, night ? '#1d2735' : '#6e6a5e');
    for (let c = 0; c < 6; c++) {
      const x = 10 + c * 205;
      const on = o.lit ? o.lit(t, c) : false;
      s += rect(x, y, 185, th, on ? (night ? '#3d4a5e' : '#d6cdb5') : (night ? '#0c121b' : '#544f45'));
      if (on && night) s += rect(x + 20, y + 60, 145, th - 60, '#26324a');
      s += bars(x + 6, x + 179, y, y + th, 7, night ? '#2a3240' : '#3b4048', 9, false);
      s += rect(x - 10, y - 10, 205, 14, night ? '#2a3240' : '#5d5a52');
    }
    // railing
    s += rect(0, y + th + 10, W, 10, night ? '#2a3240' : '#4a4740');
    for (let i = 0; i < 40; i++) s += rect(i * 32, y + th + 10, 6, 50, night ? '#2a3240' : '#4a4740');
    s += rect(0, y + th + 56, W, 8, night ? '#2a3240' : '#4a4740');
  }
  s += rect(0, top + 3 * (th + 60) - 40, W, H, night ? '#1a222e' : '#9d9888');
  return s;
}

module.exports = { lib_person_ok: true, W, H, CX, CY, uid, wrap, lin, rad, srand, rnd, R, rect, circ, ell, path, line, text, ANTON, MONT, full, skyNight, moon, skyline, sea, moonReflection, island, beam, goldenGate, fog, gull, vignette, SKIN, SKIN_S, UNI, GUARD, limb, hair, face, person, dummyHead, bars, cellInterior, ventGrill, sink, toilet, bed, cellblockFront };
