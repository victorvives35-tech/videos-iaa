// Drawing library: every helper returns an SVG string. Canvas is 1080x1920.
const W = 1080, H = 1920, S = '#1b1630';
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const eo = t => 1 - Math.pow(1 - clamp(t), 3);
const eio = t => { t = clamp(t); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
const back = t => { t = clamp(t); const c = 2.4; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
const pop = (t, t0 = 0, d = .34) => t < t0 ? 0 : back((t - t0) / d);
const prog = (t, t0, d) => clamp((t - t0) / d);
const rnd = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const shake = (t, t0, d = .4, a = 18) => { const k = t < t0 ? 0 : Math.max(0, 1 - (t - t0) / d); return [Math.sin(t * 90) * a * k, Math.cos(t * 70) * a * k]; };
const G = (x, y, s, r, inner, o = 1) => s === 0 || o <= 0 ? '' : `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(r || 0).toFixed(2)}) scale(${Array.isArray(s) ? s.map(v => v.toFixed(3)).join(' ') : s.toFixed(3)})"${o < 1 ? ` opacity="${o.toFixed(2)}"` : ''}>${inner}</g>`;
const P = (d, fill, sw = 7, extra = '') => `<path d="${d}" fill="${fill}" stroke="${S}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round" ${extra}/>`;
const L = (d, col = S, sw = 7, extra = '') => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round" ${extra}/>`;
const R = (x, y, w, h, rx, fill, sw = 7, extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" stroke="${S}" stroke-width="${sw}" ${extra}/>`;
const C = (x, y, r, fill, sw = 7, extra = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${S}" stroke-width="${sw}" ${extra}/>`;
const E = (x, y, rx, ry, fill, sw = 7, extra = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${S}" stroke-width="${sw}" ${extra}/>`;
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const FONT = { cap: 'Anton', fun: 'Luckiest Guy', body: "'Baloo 2'", comic: 'Bangers' };
const T = (s, x, y, size, fill = '#fff', o = {}) => `<text x="${x}" y="${y}" font-family="${FONT[o.font || 'cap']}" font-size="${size}" fill="${fill}" text-anchor="${o.anchor || 'middle'}" ${o.sw === 0 ? '' : `stroke="${o.stroke || S}" stroke-width="${o.sw || size * .16}" paint-order="stroke" stroke-linejoin="round"`} ${o.ls ? `letter-spacing="${o.ls}"` : ''} ${o.extra || ''}>${esc(s)}</text>`;

// ---------- small props ----------
const star4 = (x, y, s, col = '#fff', rot = 0) => G(x, y, s, rot, `<path d="M0,-40 Q6,-6 40,0 Q6,6 0,40 Q-6,6 -40,0 Q-6,-6 0,-40Z" fill="${col}" stroke="${S}" stroke-width="5" stroke-linejoin="round"/>`);
const sparkles = (t, cx, cy, rad, n = 7, col = '#fff7b0') => { let s = ''; for (let i = 0; i < n; i++) { const a = rnd(i) * 6.28, r = rad * (.55 + rnd(i + 9) * .6), k = .5 + .5 * Math.sin(t * 6 + i * 2.1); s += star4(cx + Math.cos(a) * r, cy + Math.sin(a) * r, .35 + k * .75, col, t * 40 + i * 30); } return s; };
const heart = (x, y, s, col = '#ff4d7e', r = 0) => G(x, y, s, r, P('M0,30 C-70,-20 -40,-75 0,-40 C40,-75 70,-20 0,30Z', col, 6));
const fly = (x, y, s, t, i = 0) => G(x, y, s, Math.sin(t * 9 + i) * 20, `${E(-10, -10, 13, 8, '#dff4ff', 3, `transform="rotate(${-30 + Math.sin(t * 60 + i) * 25} -10 -10)"`)}${E(10, -10, 13, 8, '#dff4ff', 3, `transform="rotate(${30 - Math.sin(t * 60 + i) * 25} 10 -10)"`)}${E(0, 0, 13, 10, '#2b2b3a', 4)}${C(-5, -2, 2.6, '#ff5d5d', 0)}${C(5, -2, 2.6, '#ff5d5d', 0)}`);
const flies = (t, cx, cy, n = 3, rx = 170, ry = 90, s = 1.2) => { let o = ''; for (let i = 0; i < n; i++) { const a = t * (2.2 + i * .5) + i * 2.1; o += fly(cx + Math.cos(a) * rx * (.7 + .3 * Math.sin(t * 1.3 + i)), cy + Math.sin(a * 1.3) * ry, s, t, i); } return o; };
const stink = (t, cx, cy, n = 3, col = '#a6e05a', sp = 70) => { let o = ''; for (let i = 0; i < n; i++) { const k = (t * .55 + i / n) % 1, x = cx + (i - (n - 1) / 2) * sp, y = cy - k * 150; o += `<path d="M${x},${y} q22,-22 0,-44 q-22,-22 0,-44 q22,-22 0,-44" fill="none" stroke="${col}" stroke-width="12" stroke-linecap="round" opacity="${(Math.sin(k * 3.14) * .9).toFixed(2)}"/>`; } return o; };
const burst = (cx, cy, c1, c2, t = 0, n = 18) => { let o = `<rect width="${W}" height="${H}" fill="${c1}"/>`; const a0 = t * .12; for (let i = 0; i < n; i++) { const a = a0 + i * 6.2832 / n, b = a + 3.1416 / n, r = 2600; o += `<path d="M${cx},${cy} L${cx + Math.cos(a) * r},${cy + Math.sin(a) * r} L${cx + Math.cos(b) * r},${cy + Math.sin(b) * r}Z" fill="${c2}"/>`; } return o + `<rect width="${W}" height="${H}" fill="url(#vig)"/>`; };
const speedLines = (t, col = '#fff', n = 26) => { let o = ''; for (let i = 0; i < n; i++) { const a = rnd(i) * 6.28, r0 = 520 + rnd(i + 5) * 260 + ((t * 600 + i * 90) % 200), r1 = r0 + 260; o += `<path d="M${540 + Math.cos(a) * r0},${900 + Math.sin(a) * r0 * 1.5} L${540 + Math.cos(a) * r1},${900 + Math.sin(a) * r1 * 1.5}" stroke="${col}" stroke-width="${8 + rnd(i + 3) * 10}" stroke-linecap="round" opacity=".55"/>`; } return o; };
const tag = (s, x, y, size, bg, fg = '#fff', rot = 0, sc = 1, font = 'fun') => { const w = s.length * size * .62 + size * .9; return G(x, y, sc, rot, `${R(-w / 2, -size * .78, w, size * 1.4, size * .3, S, 0, 'transform="translate(8 10)" opacity=".55"')}${R(-w / 2, -size * .78, w, size * 1.4, size * .3, bg, 8)}${T(s, 0, size * .28, size, fg, { font, sw: 0 })}`); };
const bubble = (s, x, y, size = 54, sc = 1, tail = 1) => { const lines = s.split('\n'), w = Math.max(...lines.map(l => l.length)) * size * .56 + 70, h = lines.length * size * 1.15 + 50; return G(x, y, sc, 0, `${P(`M${-w / 2},${-h} h${w} a30,30 0 0 1 30,30 v${h - 60} a30,30 0 0 1 -30,30 h${-w * .45} l${-40 * tail},50 l${-10 * tail},-50 h${-(w * .55 - 50 * tail) + 0} a30,30 0 0 1 -30,-30 v${-(h - 60)} a30,30 0 0 1 30,-30Z`, '#fff', 7)}${lines.map((l, i) => T(l, 15, -h + 62 + i * size * 1.15 + 10, size, S, { font: 'body', sw: 0 })).join('')}`); };

// ---------- the people rig ----------
const ARMS = { down: [178, -380, 168, -262], up: [215, -570, 240, -735], cheek: [215, -440, 128, -610], out: [240, -440, 325, -480], hip: [225, -395, 150, -318], point: [225, -480, 335, -540], hold: [200, -385, 110, -410], head: [230, -600, 120, -850], wave: [220, -560, 300, -700], flex: [250, -500, 200, -640] };
const EXPR = {
  neutral: { brow: [0, 0], eye: 'half', mouth: 'flat' }, sad: { brow: [-16, -4], eye: 'open', mouth: 'frown', look: [0, 10] },
  shock: { brow: [-6, -26], eye: 'wide', mouth: 'o' }, happy: { brow: [-4, -12], eye: 'happy', mouth: 'smile' },
  grin: { brow: [-4, -14], eye: 'open', mouth: 'grin' }, scream: { brow: [-20, -20], eye: 'squeeze', mouth: 'scream' },
  love: { brow: [-6, -16], eye: 'heart', mouth: 'smileo' }, smug: { brow: [10, -4], eye: 'half', mouth: 'smirk' },
  worry: { brow: [-18, -12], eye: 'wide', mouth: 'wavy' }, angry: { brow: [20, 8], eye: 'open', mouth: 'frown' },
  wow: { brow: [-6, -24], eye: 'wide', mouth: 'smileo' }, sleepy: { brow: [0, 4], eye: 'closed', mouth: 'flat' },
  proud: { brow: [-4, -10], eye: 'closed', mouth: 'grin' }, think: { brow: [12, -8], eye: 'open', mouth: 'smirk', look: [10, -10] },
};
function arm(side, pose, sleeve, skin, item = '') {
  const a = Array.isArray(pose) ? pose : ARMS[pose] || ARMS.down, m = side, sx = 122 * m, sy = -478;
  const d = `M${sx},${sy} Q${a[0] * m},${a[1]} ${a[2] * m},${a[3]}`;
  return `${L(d, S, 76)}${L(d, sleeve, 62)}${C(a[2] * m, a[3], 37, skin, 7)}${item ? G(a[2] * m, a[3], 1, 0, item) : ''}`;
}
function mopHair(col, t, top = 1) {
  const cx = 0, cy = -735, n = 15; let d = '';
  for (let i = 0; i <= n; i++) { const a = (200 - i * 220 / n) * Math.PI / 180, r = (i % 2 ? 300 : 222) + rnd(i + 3) * 46 + Math.sin(t * 2.2 + i) * 6, x = cx + Math.cos(a) * r * 1.02, y = cy - Math.sin(a) * r * .86; d += (i ? 'L' : 'M') + x.toFixed(1) + ',' + y.toFixed(1); }
  const backD = d + 'L175,-600 Q0,-560 -175,-600Z';
  if (!top) return P(backD, col, 7);
  // jagged fringe over the forehead
  let f = 'M-168,-756'; const pts = [[-150, -752], [-128, -800], [-98, -750], [-66, -802], [-34, -754], [0, -806], [34, -752], [66, -800], [100, -754], [130, -800], [168, -756]];
  pts.forEach(p => f += `L${p[0]},${p[1]}`); f += 'L190,-820 Q0,-960 -190,-820Z';
  return P(f, col, 7) + L('M-90,-860 q30,-30 70,-20 M30,-880 q40,-10 70,20 M-20,-820 q20,-14 44,-4', 'rgba(255,255,255,.45)', 9) + L('M-150,-905 q-40,-30 -30,-70 M120,-925 q50,-20 50,-60', col, 12) + L('M-150,-905 q-40,-30 -30,-70 M120,-925 q50,-20 50,-60', S, 0);
}
function hairBack(o, t) {
  const c = o.hairColor;
  if (o.hair === 'mop') return mopHair(c, t, 0);
  if (o.hair === 'long') return P('M-190,-760 Q-210,-930 0,-915 Q210,-930 190,-760 Q230,-560 185,-430 Q120,-470 110,-560 L-110,-560 Q-120,-470 -185,-430 Q-230,-560 -190,-760Z', c, 7);
  if (o.hair === 'bun') return C(0, -905, 62, c, 7);
  return '';
}
function hairFront(o, t) {
  const c = o.hairColor;
  switch (o.hair) {
    case 'mop': return mopHair(c, t, 1);
    case 'cut': return P('M-160,-730 Q-178,-850 -90,-885 Q-30,-930 60,-900 Q150,-895 164,-800 Q172,-760 158,-726 Q146,-790 96,-808 Q20,-790 -60,-812 Q-120,-800 -160,-730Z', c, 7) + L('M-60,-860 q50,-26 110,-6', 'rgba(255,255,255,.4)', 9);
    case 'long': return P('M-164,-720 Q-180,-880 0,-880 Q180,-880 164,-720 Q140,-800 40,-820 Q-60,-800 -164,-720Z', c, 7);
    case 'bun': return P('M-162,-730 Q-176,-870 0,-872 Q176,-870 162,-730 Q120,-816 0,-820 Q-120,-816 -162,-730Z', c, 7);
    case 'flat': return P('M-160,-750 L-170,-890 L170,-890 L160,-750 Q0,-800 -160,-750Z', c, 7);
    case 'bald': return L('M-70,-830 q30,-18 60,-14', 'rgba(255,255,255,.55)', 12);
    case 'curly': { let s = ''; for (let i = 0; i < 9; i++) s += C(-150 + i * 37.5, -800 - Math.sin(i / 8 * 3.14) * 70, 46, c, 7); return s + P('M-160,-760 Q0,-850 160,-760 Q0,-800 -160,-760Z', c, 0); }
  }
  return '';
}
function face(o, t) {
  const ex = { ...(EXPR[o.expr] || EXPR.neutral) }, skin = o.skin, teeth = o.teeth || '#fff';
  const look = o.look || ex.look || [0, 0]; let eye = ex.eye;
  if ((eye === 'open' || eye === 'half' || eye === 'wide') && ((t + (o.seed || 0)) % 3.3) < .11) eye = 'closed';
  let s = '';
  if (o.bags) s += L('M-96,-664 q36,22 72,0 M24,-664 q36,22 72,0', '#b98fb0', 8);
  for (const m of [-1, 1]) {
    const x = 60 * m, y = -705;
    if (eye === 'open' || eye === 'half' || eye === 'wide') {
      s += E(x, y, 40, eye === 'wide' ? 52 : 46, '#fff', 7) + C(x + look[0], y + look[1] + (eye === 'half' ? 12 : 0), eye === 'wide' ? 10 : 17, S, 0) + (eye !== 'wide' ? C(x + look[0] + 6, y + look[1] + (eye === 'half' ? 6 : -6), 5, '#fff', 0) : '');
      if (eye === 'half') s += P(`M${x - 42},${y - 2} A42,48 0 0 1 ${x + 42},${y - 2}Z`, o.lid || skin, 7);
    } else if (eye === 'happy') s += L(`M${x - 36},${y + 8} Q${x},${y - 42} ${x + 36},${y + 8}`, S, 10);
    else if (eye === 'closed') s += L(`M${x - 36},${y} Q${x},${y + 26} ${x + 36},${y}`, S, 10);
    else if (eye === 'squeeze') s += L(`M${x - 34 * m},${y - 26} L${x + 26 * m},${y} L${x - 34 * m},${y + 26}`, S, 11);
    else if (eye === 'heart') s += heart(x, y + 4, .78 + Math.sin(t * 9) * .08);
    const b = ex.brow, by = -772 + b[1] - (o.hair === 'mop' ? -18 : 0);
    s += `<path d="M${x - 44},${by} L${x + 44},${by}" stroke="${o.browColor || S}" stroke-width="${o.browW || 15}" stroke-linecap="round" transform="rotate(${b[0] * m} ${x} ${by})"/>`;
  }
  if (o.unibrow) s += L('M-22,-760 L22,-760', o.browColor || S, 12);
  if (o.glasses) s += `${C(-60, -705, 56, 'rgba(180,230,255,.25)', 9)}${C(60, -705, 56, 'rgba(180,230,255,.25)', 9)}${L('M-6,-710 L6,-710 M-116,-712 L-150,-722 M116,-712 L150,-722', S, 9)}`;
  if (o.shades) s += `${P('M-128,-740 L-6,-740 L-14,-676 Q-66,-650 -120,-680Z', '#15131f', 7)}${P('M128,-740 L6,-740 L14,-676 Q66,-650 120,-680Z', '#15131f', 7)}${L('M-6,-730 L6,-730 M-128,-734 L-156,-728 M128,-734 L156,-728', S, 9)}${L('M-104,-724 l22,22 M30,-724 l22,22', 'rgba(255,255,255,.7)', 8)}`;
  if (o.goggles) s += `${R(-140, -762, 280, 110, 46, 'rgba(160,240,255,.45)', 9)}${L('M-140,-706 L-160,-706 M140,-706 L160,-706', '#f2a33a', 16)}${L('M-100,-740 l30,30 M20,-740 l30,30', 'rgba(255,255,255,.8)', 9)}`;
  if (o.blush) s += E(-108, -640, 30, 16, '#ff9aa8', 0, 'opacity=".7"') + E(108, -640, 30, 16, '#ff9aa8', 0, 'opacity=".7"');
  if (o.stubble) { for (let i = 0; i < 26; i++) { const a = 3.5 + rnd(i) * 2.4, r = 70 + rnd(i + 40) * 62; s += C(Math.cos(a) * r * 1.05, -640 - Math.sin(a) * r * .95, 3.2, '#7a5a48', 0); } }
  s += E(0, -652, 30, 23, o.nose || '#e9a67c', 7);
  const my = -592;
  switch (o.mouth || ex.mouth) {
    case 'flat': s += L(`M-34,${my} L34,${my}`, S, 9); break;
    case 'smile': s += L(`M-48,${my - 12} Q0,${my + 34} 48,${my - 12}`, S, 9); break;
    case 'frown': s += L(`M-42,${my + 10} Q0,${my - 26} 42,${my + 10}`, S, 9); break;
    case 'smirk': s += L(`M-30,${my} Q14,${my + 16} 50,${my - 18}`, S, 9); break;
    case 'wavy': s += L(`M-46,${my} q12,-18 24,0 t24,0 t24,0 t22,0`, S, 9); break;
    case 'o': s += E(0, my + 4, 24, 32, '#5b1d2a', 7); break;
    case 'smileo': s += P(`M-52,${my - 16} Q0,${my - 6} 52,${my - 16} Q46,${my + 48} 0,${my + 50} Q-46,${my + 48} -52,${my - 16}Z`, '#5b1d2a', 7) + E(0, my + 32, 26, 14, '#ff7a8a', 0); break;
    case 'grin': s += P(`M-78,${my - 26} Q0,${my - 8} 78,${my - 26} Q70,${my + 46} 0,${my + 50} Q-70,${my + 46} -78,${my - 26}Z`, teeth, 7) + L(`M-40,${my - 18} v54 M0,${my - 14} v60 M40,${my - 18} v54 M-74,${my + 10} Q0,${my + 22} 74,${my + 10}`, S, 4); break;
    case 'scream': s += E(0, my + 16, 62, 80, '#5b1d2a', 7) + P(`M-48,${my - 34} Q0,${my - 62} 48,${my - 34} L44,${my - 14} Q0,${my - 30} -44,${my - 14}Z`, teeth, 5) + E(0, my + 62, 34, 22, '#ff7a8a', 0); break;
  }
  if (o.mustache) s += P('M0,-628 Q-40,-650 -96,-610 Q-60,-580 0,-604 Q60,-580 96,-610 Q40,-650 0,-628Z', o.mustache, 7);
  if (o.mask) s += P('M-120,-650 Q0,-690 120,-650 L112,-560 Q0,-520 -112,-560Z', '#9fe0d8', 7) + L('M-120,-640 L-156,-668 M120,-640 L156,-668 M-80,-610 Q0,-630 80,-610', S, 6);
  return s;
}
function person(o, t = 0) {
  o = { skin: '#f3c7a1', top: '#6aa84f', pants: '#4a5a8c', shoes: '#f4f1e8', hair: 'cut', hairColor: '#e8742a', expr: 'neutral', armL: 'down', armR: 'down', bw: 1, ...o };
  const br = Math.sin(t * 2.4 + (o.seed || 0)) * 4, bob = Math.sin(t * 2.4 + (o.seed || 0) + .6) * 5 + (o.bob || 0);
  const sleeve = o.tank ? o.skin : (o.sleeve || o.top);
  let s = E(0, -6, 190 * o.bw, 26, 'rgba(0,0,0,.22)', 0);
  // legs & shoes
  s += R(-108, -240, 92, 205, 34, o.pants, 7) + R(16, -240, 92, 205, 34, o.pants, 7);
  if (o.plaid) s += L('M-108,-170 h92 M-108,-110 h92 M16,-170 h92 M16,-110 h92 M-62,-236 v196 M62,-236 v196', 'rgba(255,255,255,.28)', 6);
  s += E(-70, -24, 76, 32, o.shoes, 7) + E(70, -24, 76, 32, o.shoes, 7);
  let body = '';
  body += arm(-1, o.armL, sleeve, o.skin, o.itemL);
  if (o.hood) body += E(0, -520, 120, 52, o.hood, 7);
  body += P(`M-128,-498 Q-158,-350 -140,-218 Q0,-182 140,-218 Q158,-350 128,-498 Q0,-548 -128,-498Z`, o.top, 7);
  if (o.pocket) body += P('M-78,-318 Q0,-336 78,-318 L92,-236 Q0,-216 -92,-236Z', o.pocket, 6) + L('M-30,-498 v64 M30,-498 v64', '#fff', 7);
  if (o.coat) body += L('M-20,-520 L-62,-420 L-10,-380 M20,-520 L62,-420 L10,-380 M0,-380 V-206', S, 6) + C(22, -330, 7, S, 0) + C(22, -270, 7, S, 0);
  if (o.stain) body += P('M30,-420 q26,-20 46,2 q30,6 18,36 q8,30 -24,30 q-22,22 -42,0 q-30,-6 -18,-34 q-8,-24 20,-34Z', '#d9632b', 5) + C(52, -384, 12, '#a8321f', 0) + C(72, -360, 6, '#f3d36b', 0) + C(36, -366, 5, '#f3d36b', 0) + L('M-70,-300 q10,14 4,30 M-86,-440 q14,6 14,22', 'rgba(0,0,0,.22)', 9);
  if (o.logo) body += o.logo;
  body += arm(1, o.armR, sleeve, o.skin, o.itemR);
  s += G(0, -210, [o.bw, 1 + br * .004], 0, G(0, 210, 1, 0, body));
  // head
  let h = hairBack(o, t) + R(-36, -565, 72, 70, 20, o.skin, 7);
  h += C(-158, -672, 34, o.skin, 7) + C(158, -672, 34, o.skin, 7) + E(0, -692, 160, 172, o.skin, 7);
  h += hairFront(o, t) + face(o, t);
  if (o.headExtra) h += o.headExtra;
  s += G(0, bob, 1, o.tilt || 0, h);
  if (o.flies) s += flies(t, 0, -900, o.flies, 200, 90, 1.5);
  if (o.stink) s += stink(t, 0, -960, 3);
  return s;
}
const OTIS = { skin: '#f3c7a1', top: '#7fae5a', hood: '#6a9a48', pocket: '#6a9a48', pants: '#4a5a8c', plaid: 1, shoes: '#e8c9a0', hair: 'mop', hairColor: '#e8742a', teeth: '#e3c84a', stubble: 1, bags: 1, unibrow: 1, stain: 1, stink: 1, flies: 3 };
const otis = (o, t) => person({ ...OTIS, ...o }, t);
const SAL = { skin: '#e2a97c', top: '#f6f6f2', coat: 1, pants: '#3a3550', shoes: '#2a2638', hair: 'bald', mustache: '#3a2a22', browW: 20, bw: 1.22, nose: '#d18f62', seed: 2 };
const PEARL = { skin: '#b97a56', top: '#f6f6f2', coat: 1, pants: '#3d8c86', shoes: '#fff', hair: 'bun', hairColor: '#2a1d1a', nose: '#a4643f', glasses: 1, seed: 4, bw: .92 };
const ZOE = { skin: '#c98d62', top: '#ffcf3f', pants: '#3b4f8a', shoes: '#fff', hair: 'long', hairColor: '#2c1b2e', nose: '#b57848', blush: 1, seed: 5, bw: .9 };
const CHAD = { skin: '#f0b98d', top: '#e9423f', tank: 1, pants: '#22202e', shoes: '#fff', hair: 'flat', hairColor: '#f6d55c', nose: '#dc9d6f', bw: 1.38, seed: 7 };

// ---------- Mister Biscuit ----------
function cat(o = {}, t = 0) {
  const e = o.expr || 'judge', fur = '#f6dcae', pat = '#e59b4c', tw = Math.sin(t * 2.2) * 14;
  let s = E(0, -4, 130, 20, 'rgba(0,0,0,.22)', 0);
  s += L(`M95,-40 q90,-10 ${80 + tw},-110 q10,-40 -20,-60`, S, 44) + L(`M95,-40 q90,-10 ${80 + tw},-110 q10,-40 -20,-60`, pat, 30);
  s += E(0, -100, 112, 104, fur, 7) + P('M-60,-190 q60,-30 120,0 q-10,50 -60,50 q-50,0 -60,-50Z', pat, 0) + E(-46, -14, 36, 18, '#fff', 7) + E(46, -14, 36, 18, '#fff', 7);
  let h = P('M-96,-268 L-112,-372 L-28,-322Z', pat, 7) + P('M96,-268 L112,-372 L28,-322Z', pat, 7) + E(0, -246, 112, 90, fur, 7) + P('M-50,-330 q50,-22 100,0 q-10,44 -50,44 q-40,0 -50,-44Z', pat, 0);
  const look = o.look || [0, 0];
  for (const m of [-1, 1]) {
    const x = 46 * m, y = -252;
    if (e === 'sleep') h += L(`M${x - 26},${y} q26,18 52,0`, S, 8);
    else { h += E(x, y, 30, e === 'shock' ? 36 : 30, e === 'shock' ? '#fff' : '#cfe86a', 6) + E(x + look[0], y + look[1] + (e === 'judge' ? 6 : 0), e === 'shock' ? 7 : 9, e === 'shock' ? 9 : 20, S, 0); if (e === 'judge' || e === 'side') h += P(`M${x - 32},${y - 2} A32,32 0 0 1 ${x + 32},${y - 2}Z`, fur, 6) + L(`M${x - 34},${y - 6 - 8 * m * (e === 'side' ? 0 : 0)} L${x + 34},${y - 6}`, S, 8); }
  }
  h += P('M-12,-222 h24 l-12,14Z', '#ff8fa0', 5) + L('M0,-208 q-14,18 -28,6 M0,-208 q14,18 28,6', S, 6) + L('M-60,-218 l-70,-12 M-60,-204 l-72,10 M60,-218 l70,-12 M60,-204 l72,10', S, 4);
  if (o.pin) h += G(0, -222, 1, 0, R(-13, -30, 26, 62, 8, '#c98b4a', 6) + L('M-13,0 h26', S, 5));
  s += G(0, Math.sin(t * 2 + 1) * 3, 1, o.tilt || 0, h);
  if (e === 'sleep') s += T('z', 120, -330 - (t * 40 % 60), 70, '#fff', { font: 'fun' }) + T('Z', 170, -400 - (t * 40 % 60), 96, '#fff', { font: 'fun' });
  return s;
}

// ---------- furniture & things ----------
const pizzaBox = (x, y, s = 1, r = 0, open = 0) => G(x, y, s, r, R(-120, -34, 240, 34, 6, '#d9b98a', 7) + L('M-120,-17 h240', '#b89360', 5) + (open ? P('M-120,-34 L-100,-150 L140,-150 L120,-34Z', '#e6caa0', 7) + C(20, -92, 34, '#e0452f', 6) : C(0, -17, 9, '#e0452f', 0)));
const sock = (x, y, s = 1, r = 0, col = '#fff') => G(x, y, s, r, P('M-30,-90 h60 v80 q60,10 70,50 q0,30 -50,30 h-50 q-30,0 -30,-30Z', col, 7) + L('M-30,-66 h60', '#ff5d5d', 9));
const can = (x, y, s = 1, r = 0, col = '#ff5d5d') => G(x, y, s, r, R(-26, -90, 52, 90, 10, col, 6) + E(0, -90, 26, 8, '#ddd', 5) + L('M-26,-50 h52', '#fff', 8));
const fries = (x, y, s = 1, r = 0) => G(x, y, s, r, [-30, -12, 8, 28].map((v, i) => R(v - 9, -150 + i % 2 * 18, 18, 110, 5, '#ffd23f', 5, `transform="rotate(${(i - 1.5) * 7} ${v} -60)"`)).join('') + P('M-56,-80 h112 l-14,90 h-84Z', '#e0352f', 7) + E(0, -36, 20, 14, '#ffd23f', 0));
const remote = (x, y, s = 1, r = 0) => G(x, y, s, r, R(-34, -130, 68, 150, 16, '#2c2a3a', 7) + C(0, -100, 10, '#ff5d5d', 0) + [0, 1, 2].map(i => [-1, 0, 1].map(j => C(j * 18, -66 + i * 22, 6, '#cfd3e6', 0)).join('')).join(''));
const comb = (x, y, s = 1, r = 0, col = '#ff5d9e') => G(x, y, s, r, R(-110, -40, 220, 34, 10, col, 7) + Array.from({ length: 12 }, (_, i) => R(-102 + i * 17.6, -10, 9, 50, 3, col, 5)).join(''));
const scissors = (x, y, s = 1, r = 0, open = 20) => G(x, y, s, r, L(`M0,0 L${-Math.sin(open / 57) * 150},-150`, S, 22) + L(`M0,0 L${-Math.sin(open / 57) * 150},-150`, '#dfe6ee', 12) + L(`M0,0 L${Math.sin(open / 57) * 150},-150`, S, 22) + L(`M0,0 L${Math.sin(open / 57) * 150},-150`, '#dfe6ee', 12) + C(-36, 52, 30, 'none', 14, 'stroke="#e0352f"') + C(36, 52, 30, 'none', 14, 'stroke="#e0352f"') + C(0, 0, 9, S, 0));
const trimmer = (x, y, s = 1, r = 0, t = 0) => G(x, y, s, r, R(-70, -40, 190, 100, 26, '#f2a33a', 7) + R(40, -22, 60, 64, 14, '#2c2a3a', 6) + R(-360, -20, 300, 44, 6, '#cfd3e6', 7) + Array.from({ length: 10 }, (_, i) => P(`M${-350 + i * 29 + (t * 400 % 14)},-20 l10,-24 l10,24Z`, '#cfd3e6', 5) + P(`M${-350 + i * 29 - (t * 400 % 14)},24 l10,24 l10,-24Z`, '#cfd3e6', 5)).join('') + L('M-40,-8 h80', '#fff', 8));
const broom = (x, y, s = 1, r = 0) => G(x, y, s, r, L('M0,-260 L0,0', S, 26) + L('M0,-260 L0,0', '#c98b4a', 14) + P('M-70,0 h140 l26,110 h-192Z', '#ffd23f', 7) + L('M-40,20 v86 M0,20 v86 M40,20 v86', '#c9952a', 5));
const tooth = (x, y, s = 1, col = '#fff', r = 0) => G(x, y, s, r, P('M-70,-60 Q-80,-120 -30,-116 Q0,-104 30,-116 Q80,-120 70,-60 Q64,-10 44,50 Q30,80 20,30 Q10,-6 0,-6 Q-10,-6 -20,30 Q-30,80 -44,50 Q-64,-10 -70,-60Z', col, 7) + L('M-44,-86 q16,-12 30,-6', 'rgba(255,255,255,.7)', 8));
const butter = (x, y, s = 1, r = 0) => G(x, y, s, r, P('M-120,-20 l40,-50 h200 l-40,50Z', '#ffe680', 7) + R(-120, -20, 200, 70, 6, '#ffd23f', 7) + P('M80,-20 l40,-50 v70 l-40,50Z', '#e8b820', 7));
const popcorn = (x, y, s = 1, r = 0) => G(x, y, s, r, C(-26, -10, 34, '#fff3c4', 7) + C(26, -14, 36, '#fff3c4', 7) + C(0, -44, 34, '#fff8dc', 7) + C(4, 12, 30, '#ffe9a0', 7) + L('M-10,-40 q10,10 22,2', '#e0b040', 5));
const dumbbell = (x, y, s = 1, r = 0) => G(x, y, s, r, R(-90, -14, 180, 28, 8, '#cfd3e6', 7) + R(-150, -62, 60, 124, 14, '#3a3550', 7) + R(90, -62, 60, 124, 14, '#3a3550', 7));
const washer = (x, y, s = 1, t = 0) => G(x, y, s, 0, R(-130, -300, 260, 300, 22, '#f2f4fa', 7) + R(-130, -300, 260, 70, 22, '#cfd3e6', 7) + C(-80, -265, 14, '#ff5d5d', 5) + C(-36, -265, 14, '#7fd8ff', 5) + C(0, -120, 92, '#9bdcff', 9) + G(0, -120, 1, t * 300, P('M-60,0 q30,-40 60,0 q30,40 60,0', 'none', 9)));
const sunglasses = (x, y, s = 1, r = 0) => G(x, y + 705 * s, s, r, face({ shades: 1, skin: 'none', mouth: 'none', expr: 'none', nose: 'none' }, 9).replace(/<ellipse[^>]*rx="30" ry="23"[^>]*>/, ''));
const phone = (x, y, s, r, screen) => G(x, y, s, r, R(-250, -520, 500, 1040, 60, '#15131f', 8) + `<clipPath id="ph"><rect x="-226" y="-496" width="452" height="992" rx="40"/></clipPath><g clip-path="url(#ph)">${screen}</g>` + R(-70, -506, 140, 30, 15, '#15131f', 0));
const envelope = (x, y, s = 1, r = 0) => G(x, y, s, r, R(-170, -110, 340, 220, 12, '#fff8e8', 7) + L('M-170,-110 L0,20 L170,-110', S, 7) + heart(0, 26, .5));
const barberPole = (x, y, s = 1, t = 0) => G(x, y, s, 0, `<clipPath id="bp"><rect x="-32" y="-260" width="64" height="260" rx="10"/></clipPath>${R(-32, -260, 64, 260, 10, '#fff', 0)}<g clip-path="url(#bp)">${Array.from({ length: 10 }, (_, i) => `<path d="M-60,${-320 + i * 60 + (t * 60 % 60)} l120,-50 v24 l-120,50Z" fill="${i % 2 ? '#e0352f' : '#3d6fe0'}"/>`).join('')}</g>${R(-32, -260, 64, 260, 10, 'none', 7)}${R(-44, -290, 88, 34, 10, '#cfd3e6', 7)}${R(-44, -4, 88, 34, 10, '#cfd3e6', 7)}${C(0, -306, 22, '#fff', 7)}`);
const chair = (x, y, s = 1, col = '#b3312e') => G(x, y, s, 0, R(-30, -150, 60, 150, 8, '#cfd3e6', 7) + E(0, -6, 150, 26, '#9aa0b8', 7) + R(-190, -330, 380, 190, 40, col, 7) + R(-170, -760, 340, 460, 60, col, 7) + R(-230, -420, 70, 40, 16, '#cfd3e6', 7) + R(160, -420, 70, 40, 16, '#cfd3e6', 7) + L('M-110,-700 v330 M110,-700 v330', 'rgba(0,0,0,.18)', 10));
const tv = (x, y, s = 1, t = 0, on = 1) => G(x, y, s, 0, R(-190, -260, 380, 240, 22, '#2c2a3a', 7) + R(-168, -240, 336, 200, 12, on ? '#7fd8ff' : '#111', 5) + (on ? L(`M-150,${-200 + (t * 120 % 120)} h300`, 'rgba(255,255,255,.6)', 10) + T('MEOW NEWS', 0, -130, 44, '#fff', { font: 'fun', sw: 8 }) : '') + R(-30, -22, 60, 30, 4, '#2c2a3a', 6));
const dog = (x, y, s = 1, t = 0, salute = 0) => G(x, y, s, 0, E(0, -4, 110, 18, 'rgba(0,0,0,.22)', 0) + E(0, -80, 100, 76, '#c98b4a', 7) + R(-70, -40, 34, 50, 12, '#c98b4a', 7) + R(36, -40, 34, 50, 12, '#c98b4a', 7) + L(`M90,-110 q50,-30 ${40 + Math.sin(t * 16) * 16},-80`, S, 30) + L(`M90,-110 q50,-30 ${40 + Math.sin(t * 16) * 16},-80`, '#c98b4a', 18) + E(-20, -190, 80, 70, '#d9a05e', 7) + E(-92, -200, 26, 52, '#8a5a2c', 7) + E(52, -200, 26, 52, '#8a5a2c', 7) + C(-46, -200, 9, S, 0) + C(6, -200, 9, S, 0) + E(-20, -168, 18, 12, S, 0) + L('M-20,-158 q-14,16 -30,6 M-20,-158 q14,16 30,6', S, 5) + (salute ? L('M40,-110 Q110,-150 44,-236', S, 34) + L('M40,-110 Q110,-150 44,-236', '#c98b4a', 22) : ''));
const baby = (x, y, s = 1, t = 0, cry = 1) => G(x, y, s, 0, R(-110, -130, 220, 130, 30, '#7fd8ff', 7) + C(-70, 0, 34, '#2c2a3a', 7) + C(70, 0, 34, '#2c2a3a', 7) + L('M110,-110 L160,-220', S, 12) + C(0, -190, 70, '#f6cfae', 7) + (cry ? L('M-40,-204 l24,10 l-24,10 M40,-204 l-24,10 l24,10', S, 7) + E(0, -160, 22, 26, '#5b1d2a', 6) + [-1, 1].map(m => `<path d="M${m * 44},-190 q${m * 60},${-30 - (t * 200 % 40)} ${m * 90},${40}" stroke="#7fd8ff" stroke-width="12" fill="none" stroke-linecap="round"/>`).join('') : C(-26, -196, 7, S, 0) + C(26, -196, 7, S, 0) + L('M-16,-166 q16,12 32,0', S, 6)) + L('M-10,-258 q10,-20 24,-6', S, 7));

// ---------- rooms ----------
function bedroom(t, o = {}) {
  const mess = o.mess !== 0;
  let s = `<rect width="${W}" height="1300" fill="#3d4f7c"/>` + Array.from({ length: 9 }, (_, i) => `<rect x="${i * 128}" y="0" width="64" height="1300" fill="#384873"/>`).join('');
  s += `<rect y="1240" width="${W}" height="680" fill="#8a5e3c"/>` + Array.from({ length: 6 }, (_, i) => `<path d="M0,${1300 + i * 110} h${W}" stroke="#74492c" stroke-width="6"/>`).join('') + `<path d="M0,1240 h${W}" stroke="${S}" stroke-width="8"/>`;
  // window, night
  s += R(640, 300, 330, 380, 14, '#1c2347', 9) + C(880, 400, 46, '#fff3c4', 0) + C(862, 390, 40, '#1c2347', 0) + L('M805,300 v380 M640,490 h330', S, 9) + [[700, 360], [760, 560], [900, 600], [690, 620]].map(p => star4(p[0], p[1], .22 + Math.sin(t * 3 + p[0]) * .06, '#fff')).join('');
  s += L('M620,290 h370', '#c98b4a', 22) + P('M630,300 q30,200 -20,420 h70 q20,-220 0,-420Z', '#b3312e', 7) + P('M980,300 q-30,200 20,420 h-70 q-20,-220 0,-420Z', '#b3312e', 7);
  // poster + shelf
  s += G(190, 470, 1, -4, R(-120, -160, 240, 320, 6, '#ffd23f', 7) + T('PIZZA', 0, -70, 64, '#e0352f', { font: 'fun', sw: 8 }) + C(0, 40, 62, '#f2a33a', 7) + C(-20, 24, 12, '#e0352f', 0) + C(22, 50, 12, '#e0352f', 0) + T('IS LIFE', 0, 140, 44, S, { font: 'fun', sw: 0 }));
  // bed
  s += R(-40, 1010, 520, 300, 30, '#5b3a2a', 8) + R(-40, 1090, 560, 230, 30, '#7e6bd6', 8) + P('M-40,1090 q200,-50 400,10 q120,30 160,-10 v60 h-560Z', '#9a8bea', 7) + E(90, 1080, 110, 46, '#fff', 7);
  if (mess) {
    s += pizzaBox(880, 1330, 1.1, -3) + pizzaBox(872, 1294, 1.1, 4) + pizzaBox(884, 1258, 1.1, -2, 1) + sock(560, 1560, .9, -70) + sock(250, 1700, .8, 40, '#ffd23f') + can(700, 1640, 1, 80) + can(160, 1420, 1, -10, '#7fd8ff') + can(960, 1560, 1, 6, '#9be564');
    s += E(420, 1640, 120, 40, '#6b4a2e', 0, 'opacity=".5"') + stink(t, 880, 1180, 2, '#a6e05a', 80) + stink(t + .4, 300, 1640, 2, '#a6e05a', 60) + flies(t, 860, 1120, 2, 120, 60, 1.1);
  } else s += R(820, 1140, 200, 190, 12, '#c98b4a', 7) + C(920, 1100, 44, '#9be564', 7) + sparkles(t, 540, 1300, 420, 6);
  return s;
}
function bathroom(t) {
  let s = `<rect width="${W}" height="${H}" fill="#bfe6de"/>`;
  for (let y = 0; y < 13; y++) for (let x = 0; x < 8; x++) s += `<rect x="${x * 140 + (y % 2) * 70 - 70}" y="${y * 110}" width="134" height="104" rx="8" fill="${(x + y) % 3 ? '#d3f1ea' : '#c6ebe3'}"/>`;
  return s + `<rect y="1500" width="${W}" height="420" fill="#7fb8ad"/><path d="M0,1500 h${W}" stroke="${S}" stroke-width="8"/>`;
}
function barbershop(t) {
  let s = `<rect width="${W}" height="1300" fill="#f6e3b8"/><rect y="820" width="${W}" height="480" fill="#c94f4a"/><path d="M0,820 h${W}" stroke="${S}" stroke-width="8"/>`;
  for (let y = 0; y < 5; y++) for (let x = 0; x < 9; x++) s += `<rect x="${x * 135 - 30}" y="${1300 + y * 135}" width="135" height="135" fill="${(x + y) % 2 ? '#f4f1e8' : '#2c2a3a'}"/>`;
  s += `<path d="M0,1300 h${W}" stroke="${S}" stroke-width="8"/>` + R(120, 250, 520, 520, 26, '#c98b4a', 9) + R(150, 280, 460, 460, 12, '#cfeef5', 7) + L('M200,420 l110,-110 M250,520 l170,-170', 'rgba(255,255,255,.8)', 16);
  s += barberPole(900, 760, 1.5, t) + R(690, 300, 150, 60, 12, '#2c2a3a', 7) + T('OPEN', 765, 346, 46, '#9be564', { font: 'fun', sw: 0 });
  s += R(60, 900, 620, 40, 8, '#8a5e3c', 7) + can(180, 900, .9, 0, '#7fd8ff') + can(260, 900, .9, 0, '#ffd23f') + can(340, 900, .9, 0, '#ff8fc7');
  return s;
}
function dentist(t) {
  let s = `<rect width="${W}" height="1340" fill="#cdeee6"/><rect y="760" width="${W}" height="580" fill="#a9ddd2"/><path d="M0,760 h${W}" stroke="${S}" stroke-width="8"/><rect y="1340" width="${W}" height="580" fill="#e9eef5"/><path d="M0,1340 h${W}" stroke="${S}" stroke-width="8"/>`;
  s += G(220, 440, 1, -3, R(-130, -170, 260, 340, 8, '#fff', 7) + tooth(0, 10, 1.1) + T('SMILE!', 0, 140, 52, '#3d8c86', { font: 'fun', sw: 0 }));
  s += L('M860,0 V260 L700,420', S, 26) + L('M860,0 V260 L700,420', '#cfd3e6', 14) + P('M620,400 l120,-40 l40,110 l-150,40Z', '#fff3c4', 7) + `<path d="M640,520 L420,1300 L900,1300 L770,480Z" fill="#fff9d6" opacity=".35"/>`;
  s += R(820, 900, 200, 440, 14, '#fff', 7) + L('M820,1040 h200 M820,1180 h200', S, 6) + C(920, 970, 10, S, 0) + C(920, 1110, 10, S, 0);
  return s;
}
function street(t, night = 0) {
  let s = `<rect width="${W}" height="1300" fill="${night ? '#2a2f5e' : '#8fd6ff'}"/>`;
  s += night ? '' : E(200, 300, 150, 50, '#fff', 0) + E(290, 270, 110, 60, '#fff', 0) + E(800, 420, 160, 50, '#fff', 0);
  const cols = ['#f29c6b', '#b08be0', '#f2d06b', '#7fc9a0'];
  [[-40, 520, 300], [270, 380, 260], [540, 600, 280], [830, 440, 300]].forEach((b, i) => { s += R(b[0], b[1], b[2], 1300 - b[1], 0, cols[i], 8); for (let y = b[1] + 60; y < 1180; y += 150) for (let x = b[0] + 40; x < b[0] + b[2] - 60; x += 110) s += R(x, y, 62, 84, 6, night ? '#ffe680' : '#dff4ff', 6); });
  s += `<rect y="1300" width="${W}" height="250" fill="#d9d4c7"/><path d="M0,1300 h${W}" stroke="${S}" stroke-width="8"/><rect y="1550" width="${W}" height="370" fill="#565a6e"/><path d="M0,1550 h${W}" stroke="${S}" stroke-width="8"/>` + Array.from({ length: 5 }, (_, i) => `<rect x="${i * 260 - ((t * 0) % 260)}" y="1720" width="140" height="22" fill="#f4f1e8"/>`).join('');
  return s;
}
function mirrorFrame(inner, crack = 0, t = 0) {
  let s = R(190, 330, 700, 900, 60, '#c98b4a', 10) + `<clipPath id="mir"><rect x="225" y="365" width="630" height="830" rx="36"/></clipPath>` + R(225, 365, 630, 830, 36, '#cfeef5', 7) + `<g clip-path="url(#mir)">${inner}<path d="M260,560 l160,-160 M300,700 l260,-260" stroke="rgba(255,255,255,.7)" stroke-width="22" stroke-linecap="round"/>`;
  if (crack > 0) { const k = eo(crack); s += L(`M540,760 L${540 - 250 * k},${760 - 330 * k} M540,760 L${540 + 290 * k},${760 - 250 * k} M540,760 L${540 + 200 * k},${760 + 400 * k} M540,760 L${540 - 280 * k},${760 + 300 * k} M540,760 L${540 + 40 * k},${760 - 400 * k} M${540 - 120 * k},${760 - 160 * k} L${540 - 240 * k},${760 - 80 * k} M${540 + 140 * k},${760 - 120 * k} L${540 + 180 * k},${760 - 300 * k} M${540 + 100 * k},${760 + 200 * k} L${540 + 280 * k},${760 + 220 * k}`, S, 9) + L(`M540,760 L${540 - 250 * k},${760 - 330 * k} M540,760 L${540 + 290 * k},${760 - 250 * k} M540,760 L${540 + 200 * k},${760 + 400 * k} M540,760 L${540 - 280 * k},${760 + 300 * k}`, '#fff', 4); }
  return s + '</g>';
}

// ---------- overlays ----------
function hud(days, glow, pulse = 0) {
  const y = 150, pw = 372, k = clamp(glow / 100);
  let s = R(54, y, 400, 118, 30, '#15131f', 8) + T('DAYS LEFT', 84, y + 76, 50, '#fff', { anchor: 'start', sw: 0, ls: 2 }) + G(376, y + 59, 1 + pulse * .25, 0, R(-56, -44, 112, 88, 18, '#ffd23f', 6) + T(String(days), 0, 27, 72, S, { sw: 0 }));
  s += R(486, y, 540, 118, 30, '#15131f', 8) + T('GLOW-UP', 514, y + 54, 40, '#fff', { anchor: 'start', sw: 0, ls: 2 }) + T(Math.round(glow) + '%', 998, y + 56, 46, '#9be564', { anchor: 'end', sw: 0 });
  s += R(514, y + 70, pw + 112, 30, 15, '#3a3550', 0) + `<rect x="514" y="${y + 70}" width="${Math.max(k * (pw + 112), glow > 0 ? 30 : 0)}" height="30" rx="15" fill="#9be564"/>` + (pulse > 0 ? `<rect x="486" y="${y}" width="540" height="118" rx="30" fill="none" stroke="#9be564" stroke-width="${10 * pulse}" opacity="${pulse}"/>` : '');
  return s;
}
function captions(words, hi, T0) {
  // words: [{w,s,e}] for the current scene -> 1-2 word chunks
  const chunks = []; let cur = [];
  const flush = () => { if (cur.length) { chunks.push(cur); cur = []; } };
  for (const w of words) { const len = cur.reduce((a, c) => a + c.w.length, 0); if (cur.length >= 2 || len + w.w.length > 13) flush(); cur.push(w); if (/[.,!?:]$/.test(w.w) || /\.\.\.$/.test(w.w)) flush(); }
  flush();
  let ci = -1; for (let i = 0; i < chunks.length; i++) if (T0 >= chunks[i][0].s - .03) ci = i;
  if (ci < 0) return ''; const ch = chunks[ci], end = ch[ch.length - 1].e;
  if (T0 > end + .7) return '';
  const k = pop(T0, ch[0].s - .03, .16), disp = ch.map(w => ({ raw: w.w.toUpperCase(), txt: w.w.toUpperCase().replace(/\.\.\.|[.,:]/g, ''), w }));
  const size = disp.reduce((a, d) => a + d.txt.length, 0) > 11 ? 112 : 136;
  const spans = disp.map((d, i) => { const col = hi[d.raw] || hi[d.txt] || '#fff'; const said = T0 >= d.w.s - .03; return `<tspan fill="${col}" ${said ? '' : 'opacity=".55"'}>${esc(d.txt)}${i < disp.length - 1 ? ' ' : ''}</tspan>`; }).join('');
  const base = `x="0" y="0" font-family="Anton" font-size="${size}" text-anchor="middle" letter-spacing="3" xml:space="preserve"`;
  return G(540, 1420, .55 + .45 * k, ci % 2 ? 1.6 : -1.6, `<text ${base} fill="${S}" stroke="${S}" stroke-width="30" stroke-linejoin="round" transform="translate(0 12)" opacity=".5">${disp.map(d => esc(d.txt)).join(' ')}</text><text ${base} stroke="${S}" stroke-width="26" stroke-linejoin="round" paint-order="stroke">${spans}</text>`);
}
// The vote screen shared by every episode. stage: 0 intro, 1 option A, 2 option B, 3 "you decide"
function vote(c, o, stage) {
  const t = c.t, A = o.a, B = o.b, inK = stage === 0 ? eo(t / .5) : 1;
  let s = `<rect width="${W}" height="${H}" fill="${A.bg}"/><path d="M${640},0 L${W},0 L${W},${H} L${440},${H}Z" fill="${B.bg}"/>`;
  for (let i = 0; i < 60; i++) { const x = rnd(i) * W, y = rnd(i + 70) * H; s += `<circle cx="${x}" cy="${(y + c.T * 30) % H}" r="${5 + rnd(i + 20) * 9}" fill="#fff" opacity=".1"/>`; }
  s += `<path d="M640,0 L440,${H}" stroke="${S}" stroke-width="14"/><path d="M640,0 L440,${H}" stroke="#fff" stroke-width="5"/>`;
  s += tag('COMMENT ONE WORD', 540, 370 - (1 - inK) * 500, 70, '#ffd23f', S, -2, 1 + Math.sin(c.T * 5) * .02);
  const side = (O, x, on, dim, m, k) => {
    const sc = (on ? 1.12 + Math.sin(c.T * 8) * .02 : 1) * k, op = dim ? .45 : 1;
    return G(x, 0, 1, 0, G(0, 560, sc, m * -3, R(-185, -92, 370, 170, 30, S, 0, 'transform="translate(10 12)" opacity=".5"') + R(-185, -92, 370, 170, 30, O.col, 9) + T(O.word, 0, 52, O.word.length > 5 ? 96 : O.word.length > 4 ? 116 : 136, S, { sw: 0, ls: 2 })) + G(0, 1310, .52 * (on ? 1.08 : 1) * k, 0, O.draw(c)) + (O.icon ? G(m * 172, 1010, k * (on ? 1.15 : 1), Math.sin(c.T * 3 + m) * 6, C(0, 0, 86, '#fff', 8) + O.icon(c)) : ''), op);
  };
  const kA = stage === 0 ? pop(t, .25) : 1, kB = stage === 0 ? pop(t, .5) : 1;
  s += side(A, 245, stage === 1, stage === 2, -1, kA) + side(B, 835, stage === 2, stage === 1, 1, kB);
  s += G(540, 590, (stage === 0 ? pop(t, .7) : 1) * (1 + Math.sin(c.T * 6) * .04), -8, C(0, 0, 74, '#fff', 9) + T('OR', 0, 28, 76, S, { font: 'fun', sw: 0 }));
  if (stage === 1) s += tag(A.sub, 540, 1590, 50, '#fff', S, -1.5, pop(t, .1), 'body');
  if (stage === 2) s += tag(B.sub, 540, 1590, 50, '#fff', S, 1.5, pop(t, .1), 'body');
  if (stage === 3) {
    s += tag(o.next + '  →', 540, 1590, 76, '#ff5d5d', '#fff', -2, pop(t, .2) * (1 + Math.sin(c.T * 7) * .04));
    s += tag('MOST VOTES WINS', 540, 1715, 44, '#15131f', '#ffd23f', 1, pop(t, .5), 'cap');
    for (let i = 0; i < 7; i++) { const k = ((c.T * .35 + i / 7) % 1), x = 110 + rnd(i) * 860; s += G(x, 1500 - k * 1100, .8 + rnd(i + 3) * .5, Math.sin(c.T * 2 + i) * 10, P('M-50,-36 h100 a16,16 0 0 1 16,16 v36 a16,16 0 0 1 -16,16 h-60 l-24,24 v-24 h-16 a16,16 0 0 1 -16,-16 v-36 a16,16 0 0 1 16,-16Z', '#fff', 6) + T(i % 2 ? B.word : A.word, 0, 10, 30, S, { sw: 0 }), Math.sin(k * 3.14) * .9); }
  }
  return s;
}
const dayCard = (c, day, c1, c2, who) => burst(540, 900, c1, c2, c.T) + speedLines(c.T) + G(540, 620, pop(c.t, 0, .4), -4, T('DAY ' + day, 0, 0, 300, '#ffd23f', { sw: 44 }) + T('OF 30', 0, 190, 150, '#fff', { sw: 30 })) + G(540, 1800, .8 * pop(c.t, .15, .4), 0, who);
const laterCard = (c, txt) => `<rect width="${W}" height="${H}" fill="#15131f"/>` + G(540, 820, pop(c.t, 0, .35), 0, C(0, 0, 230, '#fff', 12) + Array.from({ length: 12 }, (_, i) => L(`M${Math.sin(i * .5236) * 196},${-Math.cos(i * .5236) * 196} L${Math.sin(i * .5236) * 172},${-Math.cos(i * .5236) * 172}`, S, 10)).join('') + G(0, 0, 1, c.t * 900, L('M0,0 V-160', '#e0352f', 14)) + G(0, 0, 1, c.t * 75, L('M0,0 V-104', S, 20)) + C(0, 0, 18, S, 0)) + T(txt, 540, 1220, 110, '#ffd23f', { font: 'fun', sw: 20 });

if (typeof module !== 'undefined') module.exports = {};
