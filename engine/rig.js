// Character rig: keyframe helpers, people and Mister Biscuit. Everything returns SVG strings.
// Origin of a character is the floor between the feet; y goes up as negative numbers.

// ---------- keyframes ----------
const mixv = (a, b, k) => Array.isArray(a) ? a.map((v, i) => lerp(v, b[i], k)) : lerp(a, b, k);
// K(t, [[time, value], ...]) -> value at t, eased between keys. Values are numbers or arrays.
const K = (t, keys, ease = eio) => {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) { const a = keys[i], b = keys[i + 1]; if (t < b[0]) return mixv(a[1], b[1], (a[2] || ease)((t - a[0]) / (b[0] - a[0]))); }
  return keys[keys.length - 1][1];
};
const ARMS = {
  down: [178, -380, 168, -262], up: [215, -570, 240, -735], cheek: [215, -440, 128, -610], out: [240, -440, 325, -480], hip: [225, -395, 150, -318],
  point: [225, -480, 335, -540], hold: [200, -385, 110, -410], head: [236, -640, 110, -880], wave: [220, -560, 300, -700], flex: [250, -500, 200, -640],
  chest: [205, -400, 60, -430], chin: [200, -430, 40, -560], fist: [215, -520, 190, -660], reach: [220, -470, 300, -420], shrug: [240, -500, 290, -560],
  eyes: [210, -470, 62, -700], back: [150, -400, 90, -300], grip: [215, -360, 205, -300], nose: [190, -450, 20, -650], forward: [170, -450, 150, -480],
};
const armP = p => Array.isArray(p) ? p : ARMS[p] || ARMS.down;
const AK = (t, keys, ease) => K(t, keys.map(k => [k[0], armP(k[1]), k[2]]), ease); // arm keyframes by pose name
// act(t, [[time, 'expr'], ...]) -> { expr, hs }: switches expression and gives the head a little squash on each change
const act = (t, keys) => { let e = keys[0][1], t0 = -9; for (const k of keys) if (t >= k[0]) { e = k[1]; t0 = k[0]; } const d = t - t0; return { expr: e, hs: d < .3 && t0 > -9 && t0 > keys[0][0] - 1e-6 && keys.length > 1 && t0 !== keys[0][0] ? Math.sin(d / .3 * Math.PI) * (1 - d / .3) * 1.6 : 0 }; };

const EXPR = {
  neutral: { brow: [0, 0], eye: 'half', mouth: 'flat' }, sad: { brow: [-16, -4], eye: 'open', mouth: 'frown', look: [0, 10] },
  shock: { brow: [-6, -26], eye: 'wide', mouth: 'o' }, happy: { brow: [-4, -12], eye: 'happy', mouth: 'smile' },
  grin: { brow: [-4, -14], eye: 'open', mouth: 'grin' }, scream: { brow: [-20, -20], eye: 'squeeze', mouth: 'scream' },
  love: { brow: [-6, -16], eye: 'heart', mouth: 'smileo' }, smug: { brow: [10, -4], eye: 'half', mouth: 'smirk' },
  worry: { brow: [-18, -12], eye: 'wide', mouth: 'wavy' }, angry: { brow: [20, 8], eye: 'open', mouth: 'frown' },
  wow: { brow: [-6, -24], eye: 'wide', mouth: 'smileo' }, sleepy: { brow: [0, 4], eye: 'closed', mouth: 'flat' },
  proud: { brow: [-4, -10], eye: 'closed', mouth: 'grin' }, think: { brow: [12, -8], browR: [-8, -18], eye: 'open', mouth: 'smirk', look: [10, -10] },
  fear: { brow: [-22, -20], eye: 'wide', mouth: 'chatter', sweat: 1, shiver: 1 }, confused: { brow: [14, 2], browR: [-10, -22], eye: 'open', mouth: 'skew' },
  frustrated: { brow: [22, 12], eye: 'squint', mouth: 'grit' }, relief: { brow: [-10, -6], eye: 'closed', mouth: 'smile' },
  cry: { brow: [-22, -6], eye: 'closed', mouth: 'frowno', tears: 1 }, determined: { brow: [18, 8], eye: 'open', mouth: 'smirk' },
  disgust: { brow: [14, 6], browR: [-10, -8], eye: 'squint', mouth: 'wavy' }, dizzy: { brow: [-8, -10], eye: 'spiral', mouth: 'wavy' },
  awkward: { brow: [-14, -14], eye: 'open', mouth: 'grin', sweat: 1 }, dazzled: { brow: [-6, -22], eye: 'star', mouth: 'smileo' },
  suspicious: { brow: [14, 8], browR: [-6, -10], eye: 'half', mouth: 'flat' }, calm: { brow: [0, -4], eye: 'open', mouth: 'smile' },
  talk: { brow: [-4, -10], eye: 'open', mouth: 'talk' }, gasp: { brow: [-10, -28], eye: 'wide', mouth: 'smileo' }, shut: { brow: [-16, -14], eye: 'wide', mouth: 'flat' },
};
function arm(side, a, sleeve, skin, item = '') {
  const m = side, sx = 122 * m, sy = -478, d = `M${sx},${sy} Q${a[0] * m},${a[1]} ${a[2] * m},${a[3]}`;
  return `${L(d, S, 76)}${L(d, sleeve, 62)}${C(a[2] * m, a[3], 37, skin, 7)}${item ? G(a[2] * m, a[3], 1, 0, item) : ''}`;
}
function mopHair(col, t, top = 1) {
  const cx = 0, cy = -735, n = 15; let d = '';
  for (let i = 0; i <= n; i++) { const a = (200 - i * 220 / n) * Math.PI / 180, r = (i % 2 ? 300 : 222) + rnd(i + 3) * 46 + Math.sin(t * 2.2 + i) * 6, x = cx + Math.cos(a) * r * 1.02, y = cy - Math.sin(a) * r * .86; d += (i ? 'L' : 'M') + x.toFixed(1) + ',' + y.toFixed(1); }
  if (!top) return P(d + 'L175,-600 Q0,-560 -175,-600Z', col, 7);
  let f = 'M-168,-756'; [[-150, -752], [-128, -800], [-98, -750], [-66, -802], [-34, -754], [0, -806], [34, -752], [66, -800], [100, -754], [130, -800], [168, -756]].forEach(p => f += `L${p[0]},${p[1]}`);
  return P(f + 'L190,-820 Q0,-960 -190,-820Z', col, 7) + L('M-90,-860 q30,-30 70,-20 M30,-880 q40,-10 70,20 M-20,-820 q20,-14 44,-4', 'rgba(255,255,255,.45)', 9) + L('M-150,-905 q-40,-30 -30,-70 M120,-925 q50,-20 50,-60', col, 12);
}
function hairBack(o, t) {
  const c = o.hairColor;
  if (o.hair === 'mop') return mopHair(c, t, 0);
  if (o.hair === 'long') { const sw = Math.sin(t * 1.8 + (o.seed || 0)) * 8; return P(`M-190,-760 Q-210,-930 0,-915 Q210,-930 190,-760 Q${230 + sw},-560 ${185 + sw},-430 Q120,-470 110,-560 L-110,-560 Q-120,-470 ${-185 + sw},-430 Q${-230 + sw},-560 -190,-760Z`, c, 7); }
  if (o.hair === 'bun') return C(0, -905, 62, c, 7);
  return '';
}
function hairFront(o, t) {
  const c = o.hairColor;
  switch (o.hair) {
    case 'mop': return mopHair(c, t, 1);
    case 'cut': return P('M-160,-730 Q-178,-850 -90,-885 Q-30,-930 60,-900 Q150,-895 164,-800 Q172,-760 158,-726 Q146,-790 96,-808 Q20,-790 -60,-812 Q-120,-800 -160,-730Z', c, 7) + L('M-60,-860 q50,-26 110,-6', 'rgba(255,255,255,.4)', 9);
    case 'long': return P('M-164,-720 Q-180,-880 0,-880 Q180,-880 164,-720 Q140,-800 40,-820 Q-60,-800 -164,-720Z', c, 7) + L('M-70,-850 q40,-16 90,-6', 'rgba(255,255,255,.25)', 9);
    case 'bun': return P('M-162,-730 Q-176,-870 0,-872 Q176,-870 162,-730 Q120,-816 0,-820 Q-120,-816 -162,-730Z', c, 7);
    case 'flat': return P('M-160,-750 L-170,-890 L170,-890 L160,-750 Q0,-800 -160,-750Z', c, 7);
    case 'bald': return L('M-70,-830 q30,-18 60,-14', 'rgba(255,255,255,.55)', 12);
  }
  return '';
}
function face(o, t) {
  const ex = { ...(EXPR[o.expr] || EXPR.neutral) }, skin = o.skin, teeth = o.teeth || '#fff';
  const look = o.look || ex.look || [0, 0]; let eye = o.eye || ex.eye;
  if ((eye === 'open' || eye === 'half' || eye === 'wide') && ((t + (o.seed || 0) * 1.7) % 3.3) < .11) eye = 'closed';
  let s = '';
  if (o.bags) s += L('M-96,-664 q36,22 72,0 M24,-664 q36,22 72,0', '#b98fb0', 8);
  for (const m of [-1, 1]) {
    const x = 60 * m, y = -705;
    if (eye === 'open' || eye === 'half' || eye === 'wide' || eye === 'squint') {
      const ry = eye === 'wide' ? 52 : eye === 'squint' ? 24 : 46;
      s += E(x, y, 40, ry, '#fff', 7) + C(x + look[0], y + (eye === 'squint' ? 0 : look[1]) + (eye === 'half' ? 12 : 0), eye === 'wide' ? 10 : 17, S, 0) + (eye !== 'wide' ? C(x + look[0] + 6, y + (eye === 'half' ? 6 : -6) + (eye === 'squint' ? 4 : look[1]), 5, '#fff', 0) : '');
      if (eye === 'half') s += P(`M${x - 42},${y - 2} A42,48 0 0 1 ${x + 42},${y - 2}Z`, o.lid || skin, 7);
    } else if (eye === 'happy') s += L(`M${x - 36},${y + 8} Q${x},${y - 42} ${x + 36},${y + 8}`, S, 10);
    else if (eye === 'closed') s += L(`M${x - 36},${y} Q${x},${y + 26} ${x + 36},${y}`, S, 10);
    else if (eye === 'squeeze') s += L(`M${x - 34 * m},${y - 26} L${x + 26 * m},${y} L${x - 34 * m},${y + 26}`, S, 11);
    else if (eye === 'heart') s += heart(x, y + 4, .78 + Math.sin(t * 9) * .08);
    else if (eye === 'star') s += star4(x, y, 1.15 + Math.sin(t * 9 + m) * .12, '#ffd23f', t * 60);
    else if (eye === 'spiral') s += E(x, y, 40, 46, '#fff', 7) + G(x, y, 1, t * 300 * m, L('M0,0 q10,-12 18,0 q6,18 -14,20 q-26,-2 -24,-26 q4,-26 34,-24', S, 6));
    const b = (m === 1 && ex.browR) ? ex.browR : ex.brow, by = -772 + b[1];
    s += `<path d="M${x - 44},${by} L${x + 44},${by}" stroke="${o.browColor || S}" stroke-width="${o.browW || 15}" stroke-linecap="round" transform="rotate(${-b[0] * m} ${x} ${by})"/>`;
  }
  if (o.unibrow) s += L(`M-22,${-760 + (ex.brow[1] + (ex.browR || ex.brow)[1]) / 2 + 12} h44`, o.browColor || S, 12);
  if (o.glasses) s += `${C(-60, -705, 56, 'rgba(180,230,255,.25)', 9)}${C(60, -705, 56, 'rgba(180,230,255,.25)', 9)}${L('M-6,-710 L6,-710 M-116,-712 L-150,-722 M116,-712 L150,-722', S, 9)}`;
  if (o.shades) s += `${P('M-128,-740 L-6,-740 L-14,-676 Q-66,-650 -120,-680Z', '#15131f', 7)}${P('M128,-740 L6,-740 L14,-676 Q66,-650 120,-680Z', '#15131f', 7)}${L('M-6,-730 L6,-730 M-128,-734 L-156,-728 M128,-734 L156,-728', S, 9)}${L('M-104,-724 l22,22 M30,-724 l22,22', 'rgba(255,255,255,.7)', 8)}`;
  if (o.goggles) s += `${R(-140, -762, 280, 110, 46, 'rgba(160,240,255,.45)', 9)}${L('M-140,-706 L-160,-706 M140,-706 L160,-706', '#f2a33a', 16)}${L('M-100,-740 l30,30 M20,-740 l30,30', 'rgba(255,255,255,.8)', 9)}`;
  if (o.blush) s += E(-108, -640, 30, 16, '#ff9aa8', 0, `opacity="${o.blush === 2 ? .95 : .7}"`) + E(108, -640, 30, 16, '#ff9aa8', 0, `opacity="${o.blush === 2 ? .95 : .7}"`);
  if (o.stubble) { for (let i = 0; i < 26; i++) { const a = 3.5 + rnd(i) * 2.4, r = 70 + rnd(i + 40) * 62; s += C(Math.cos(a) * r * 1.05, -640 - Math.sin(a) * r * .95, 3.2, '#7a5a48', 0); } }
  s += E(0, -652, 30, 23, o.nose || '#e9a67c', 7);
  const my = -592; let mouth = o.mouth || ex.mouth;
  if (mouth === 'talk') mouth = Math.sin(t * 17) > .1 ? 'smileo' : Math.sin(t * 17) > -.5 ? 'o' : 'smile';
  switch (mouth) {
    case 'flat': s += L(`M-34,${my} L34,${my}`, S, 9); break;
    case 'smile': s += L(`M-48,${my - 12} Q0,${my + 34} 48,${my - 12}`, S, 9); break;
    case 'frown': s += L(`M-42,${my + 10} Q0,${my - 26} 42,${my + 10}`, S, 9); break;
    case 'smirk': s += L(`M-30,${my} Q14,${my + 16} 50,${my - 18}`, S, 9); break;
    case 'skew': s += L(`M-30,${my + 10} Q0,${my - 8} 36,${my - 12}`, S, 9); break;
    case 'wavy': s += L(`M-46,${my} q12,-18 24,0 t24,0 t24,0 t22,0`, S, 9); break;
    case 'o': s += E(0, my + 4, 24, 32, '#5b1d2a', 7); break;
    case 'frowno': s += P(`M-44,${my + 30} Q0,${my - 40} 44,${my + 30} Q0,${my + 14} -44,${my + 30}Z`, '#5b1d2a', 7); break;
    case 'smileo': s += P(`M-52,${my - 16} Q0,${my - 6} 52,${my - 16} Q46,${my + 48} 0,${my + 50} Q-46,${my + 48} -52,${my - 16}Z`, '#5b1d2a', 7) + E(0, my + 32, 26, 14, '#ff7a8a', 0); break;
    case 'grin': s += P(`M-78,${my - 26} Q0,${my - 8} 78,${my - 26} Q70,${my + 46} 0,${my + 50} Q-70,${my + 46} -78,${my - 26}Z`, teeth, 7) + L(`M-40,${my - 18} v54 M0,${my - 14} v60 M40,${my - 18} v54 M-74,${my + 10} Q0,${my + 22} 74,${my + 10}`, S, 4); break;
    case 'grit': s += R(-62, my - 24, 124, 56, 16, teeth, 7) + L(`M-31,${my - 24} v56 M0,${my - 24} v56 M31,${my - 24} v56 M-62,${my + 4} h124`, S, 4); break;
    case 'chatter': { const j = Math.sin(t * 50) * 5; s += R(-58, my - 26 + j, 116, 60, 16, teeth, 7) + L(`M-29,${my - 26 + j} v60 M0,${my - 26 + j} v60 M29,${my - 26 + j} v60 M-58,${my + 4 + j} q14,-10 29,0 t29,0 t29,0 t29,0`, S, 4); break; }
    case 'scream': s += E(0, my + 16, 62, 80, '#5b1d2a', 7) + P(`M-48,${my - 34} Q0,${my - 62} 48,${my - 34} L44,${my - 14} Q0,${my - 30} -44,${my - 14}Z`, teeth, 5) + E(0, my + 62, 34, 22, '#ff7a8a', 0); break;
  }
  if (o.mustache) s += G(0, Math.sin(t * 3 + 1) * 2, 1, Math.sin(t * 2.2) * 2.5, P('M0,-628 Q-40,-650 -96,-610 Q-60,-580 0,-604 Q60,-580 96,-610 Q40,-650 0,-628Z', o.mustache, 7));
  if (ex.tears || o.tears) for (const m of [-1, 1]) s += `<path d="M${60 * m},-690 q${m * 6},60 ${m * 10},${110 + Math.sin(t * 12) * 16}" stroke="#7fd8ff" stroke-width="16" stroke-linecap="round" fill="none"/>` + C(60 * m + m * 10, -560 + (t * 240 % 60), 10, '#7fd8ff', 4);
  return s;
}
function person(o, t = 0) {
  o = { skin: '#f3c7a1', top: '#6aa84f', pants: '#4a5a8c', shoes: '#f4f1e8', hair: 'cut', hairColor: '#e8742a', expr: 'neutral', armL: 'down', armR: 'down', bw: 1, ...o };
  const ex = EXPR[o.expr] || EXPR.neutral, sd = o.seed || 0, br = Math.sin(t * 2.4 + sd) * 4;
  const sleeve = o.tank ? o.skin : (o.sleeve || o.top), walking = o.walk != null, ph = o.walk || 0;
  const bodyY = (walking ? -Math.abs(Math.cos(ph)) * 16 : 0) + (o.sit ? 96 : 0), shiv = (o.shiver || ex.shiver) ? Math.sin(t * 62) * 4 : 0;
  let aL = armP(o.armL).slice(), aR = armP(o.armR).slice();
  if (walking) { const sw = Math.sin(ph) * 34; if (o.armL === 'down') { aL[2] += 6; aL[3] += -sw * .5; aL[0] += 0; aL[1] -= sw * .4; } if (o.armR === 'down') { aR[3] += sw * .5; aR[1] += sw * .4; } }
  let s = E(0, -6, 190 * o.bw, 26, 'rgba(0,0,0,.22)', 0);
  // legs: thick strokes from hip to foot so they can step, sit or dangle
  for (const m of [-1, 1]) {
    const lift = walking ? Math.max(0, Math.sin(ph + (m > 0 ? Math.PI : 0))) * 54 : 0, fx = o.sit ? 84 * m : 66 * m, fy = o.sit ? -96 : -34 - lift, hx = 62 * m, hy = -262 + bodyY;
    const d = o.sit ? `M${hx},${hy} Q${hx + 26 * m},${hy + 40} ${fx},${fy}` : `M${hx},${hy} L${fx},${fy}`;
    s += L(d, S, 98) + L(d, o.pants, 84) + (o.plaid && !o.sit ? L(`M${fx - 40},${fy - 70} h80 M${fx - 40},${fy - 130} h80`, 'rgba(255,255,255,.28)', 6) : '') + E(fx + 4 * m, fy + 12, 76, 32, o.shoes, 7);
  }
  // torso + arms
  let torso = '';
  if (o.hood) torso += E(0, -520, 120, 52, o.hood, 7);
  torso += P('M-128,-498 Q-158,-350 -140,-218 Q0,-182 140,-218 Q158,-350 128,-498 Q0,-548 -128,-498Z', o.top, 7);
  if (o.pocket) torso += P('M-78,-318 Q0,-336 78,-318 L92,-236 Q0,-216 -92,-236Z', o.pocket, 6) + L('M-30,-498 v64 M30,-498 v64', '#fff', 7);
  if (o.coat) torso += L('M-20,-520 L-62,-420 L-10,-380 M20,-520 L62,-420 L10,-380 M0,-380 V-206', S, 6) + C(22, -330, 7, S, 0) + C(22, -270, 7, S, 0);
  if (o.stain) torso += P('M30,-420 q26,-20 46,2 q30,6 18,36 q8,30 -24,30 q-22,22 -42,0 q-30,-6 -18,-34 q-8,-24 20,-34Z', '#d9632b', 5) + (o.stain === 2 ? '' : C(52, -384, 12, '#a8321f', 0)) + C(72, -360, 6, '#f3d36b', 0) + C(36, -366, 5, '#f3d36b', 0) + L('M-70,-300 q10,14 4,30 M-86,-440 q14,6 14,22', 'rgba(0,0,0,.22)', 9);
  if (o.logo) torso += o.logo;
  const overHead = a => a[3] < -545 && Math.abs(a[2]) < 215;
  const armLs = arm(-1, aL, sleeve, o.skin, o.itemL), armRs = arm(1, aR, sleeve, o.skin, o.itemR);
  let up = (o.armsBack ? armLs + armRs : '') + G(0, -210, [o.bw, 1 + br * .004], 0, G(0, 210, 1, 0, torso));
  if (!o.armsBack) { if (!overHead(aL)) up += armLs; if (!overHead(aR)) up += armRs; }
  // head
  const turn = o.turn || 0, hs = o.hs || 0, bob = Math.sin(t * 2.4 + sd + .6) * 5 + (o.nod || 0);
  let h = hairBack(o, t) + R(-36, -565, 72, 70, 20, o.skin, 7);
  h += C(-158 - turn * 14, -672, 34, o.skin, 7) + C(158 - turn * 14, -672, 34, o.skin, 7) + E(0, -692, 160, 172, o.skin, 7);
  h += hairFront(o, t) + G(turn * 26, 0, 1, 0, face(o, t));
  if (o.headExtra) h += o.headExtra;
  up += G(turn * 8, bob, 1, o.tilt || 0, G(0, -560, [1 + hs * .05, 1 - hs * .07], 0, G(0, 560, 1, 0, h)));
  if (!o.armsBack) { if (overHead(aL)) up += armLs; if (overHead(aR)) up += armRs; }
  if (ex.sweat || o.sweat) for (let i = 0; i < 4; i++) { const k = (t * 1.4 + i / 4) % 1, m = i % 2 ? 1 : -1; up += G(m * (178 + (i > 1 ? 30 : 0)), -800 + k * 150 + (i > 1 ? 40 : 0), 1, 0, P('M0,-18 q14,18 0,26 q-14,-8 0,-26Z', '#9bdcff', 4), Math.sin(k * 3.14)); }
  if (o.steam) for (const m of [-1, 1]) { const k = (t * 1.3 + (m > 0 ? .5 : 0)) % 1; up += G(m * (150 + k * 60), -900 - k * 90, .6 + k * .7, 0, C(0, 0, 30, '#fff', 6) + C(26, -10, 22, '#fff', 6), 1 - k); }
  if (o.qmark) up += G(150, -940 + Math.sin(t * 5) * 10, o.qmark, 12, T('?', 0, 0, 190, '#ffd23f', { font: 'fun', sw: 26 }));
  if (o.bang) up += G(-170, -930, o.bang, -12, T('!', 0, 0, 210, '#ff5d5d', { font: 'fun', sw: 28, stroke: '#fff' }));
  s += G(shiv, bodyY, 1, o.lean || 0, up);
  if (o.flies) s += G(0, bodyY, 1, 0, flies(t, 0, -900, o.flies, 200, 90, 1.5));
  if (o.stink) s += G(0, bodyY, 1, 0, stink(t, 0, -960, 3));
  const sq = o.sq == null ? 1 : o.sq;
  return G(0, o.hop || 0, [1 + (1 - sq) * .6, sq], 0, s);
}
const OTIS = { skin: '#f3c7a1', top: '#7fae5a', hood: '#6a9a48', pocket: '#6a9a48', pants: '#4a5a8c', plaid: 1, shoes: '#e8c9a0', hair: 'mop', hairColor: '#e8742a', teeth: '#e3c84a', stubble: 1, bags: 1, unibrow: 1, stain: 1, stink: 1, flies: 3 };
const otis = (o, t) => person({ ...OTIS, ...o }, t);
const SAL = { skin: '#e2a97c', top: '#f6f6f2', coat: 1, pants: '#3a3550', shoes: '#2a2638', hair: 'bald', mustache: '#3a2a22', browW: 20, bw: 1.22, nose: '#d18f62', seed: 2 };
const PEARL = { skin: '#b97a56', top: '#f6f6f2', coat: 1, pants: '#3d8c86', shoes: '#fff', hair: 'bun', hairColor: '#2a1d1a', nose: '#a4643f', glasses: 1, seed: 4, bw: .92 };
const ZOE = { skin: '#c98d62', top: '#ffcf3f', pants: '#3b4f8a', shoes: '#fff', hair: 'long', hairColor: '#2c1b2e', nose: '#b57848', blush: 1, seed: 5, bw: .9 };
const CHAD = { skin: '#f0b98d', top: '#e9423f', tank: 1, pants: '#22202e', shoes: '#fff', hair: 'flat', hairColor: '#f6d55c', nose: '#dc9d6f', bw: 1.42, seed: 7, browW: 18 };

// ---------- Mister Biscuit ----------
function cat(o = {}, t = 0) {
  const e = o.expr || 'judge', fur = '#f6dcae', pat = '#e59b4c', tw = Math.sin(t * (o.tail || 2.2)) * 14, sq = o.sq == null ? 1 : o.sq;
  let s = E(0, -4, 130, 20, 'rgba(0,0,0,.22)', 0);
  s += L(`M95,-40 q90,-10 ${80 + tw},-110 q10,-40 -20,-60`, S, 44) + L(`M95,-40 q90,-10 ${80 + tw},-110 q10,-40 -20,-60`, pat, 30);
  s += E(0, -100, 112, 104, fur, 7) + P('M-60,-190 q60,-30 120,0 q-10,50 -60,50 q-50,0 -60,-50Z', pat, 0);
  const step = o.walk != null ? Math.sin(o.walk) * 14 : 0;
  s += E(-46, -14 - Math.max(0, step), 36, 18, '#fff', 7) + E(46, -14 - Math.max(0, -step), 36, 18, '#fff', 7);
  let h = P('M-96,-268 L-112,-372 L-28,-322Z', pat, 7) + P('M96,-268 L112,-372 L28,-322Z', pat, 7) + E(0, -246, 112, 90, fur, 7) + P('M-50,-330 q50,-22 100,0 q-10,44 -50,44 q-40,0 -50,-44Z', pat, 0);
  const look = o.look || [0, 0];
  for (const m of [-1, 1]) {
    const x = 46 * m, y = -252;
    if (e === 'sleep' || e === 'smug') h += L(e === 'smug' ? `M${x - 26},${y + 6} q26,-22 52,0` : `M${x - 26},${y} q26,18 52,0`, S, 8);
    else { const wide = e === 'shock' || e === 'hiss'; h += E(x, y, 30, wide ? 36 : 30, wide ? '#fff' : '#cfe86a', 6) + E(x + look[0], y + look[1] + (e === 'judge' ? 6 : 0), wide ? 7 : 9, wide ? 9 : 20, S, 0); if (e === 'judge' || e === 'side' || e === 'roll') h += P(`M${x - 32},${y - 2} A32,32 0 0 1 ${x + 32},${y - 2}Z`, fur, 6) + L(`M${x - 34},${y - 6} L${x + 34},${y - 6}`, S, 8); }
  }
  h += P('M-12,-222 h24 l-12,14Z', '#ff8fa0', 5) + (e === 'hiss' ? E(0, -192, 22, 18, '#5b1d2a', 5) + L('M-12,-204 l4,12 M12,-204 l-4,12', '#fff', 5) : L('M0,-208 q-14,18 -28,6 M0,-208 q14,18 28,6', S, 6)) + L('M-60,-218 l-70,-12 M-60,-204 l-72,10 M60,-218 l70,-12 M60,-204 l72,10', S, 4);
  if (o.pin) h += G(0, -222, 1, 0, R(-13, -30, 26, 62, 8, '#c98b4a', 6) + L('M-13,0 h26', S, 5));
  if (o.paw === 'eyes') h += E(-48, -250, 50, 40, fur, 7) + E(48, -250, 50, 40, fur, 7) + L('M-66,-276 v16 M-48,-282 v16 M-30,-276 v16 M30,-276 v16 M48,-282 v16 M66,-276 v16', S, 5);
  s += G(0, Math.sin(t * 2 + 1) * 3, 1, o.tilt || 0, h);
  if (o.paw === 'up') s += L('M70,-120 Q150,-170 130,-250', S, 46) + L('M70,-120 Q150,-170 130,-250', fur, 32) + (o.item ? G(130, -250, 1, 0, o.item) : '');
  if (e === 'sleep') s += T('z', 120, -330 - (t * 40 % 60), 70, '#fff', { font: 'fun' }) + T('Z', 170, -400 - (t * 40 % 60), 96, '#fff', { font: 'fun' });
  return G(0, o.hop || 0, [1 + (1 - sq) * .6, sq], 0, s);
}
