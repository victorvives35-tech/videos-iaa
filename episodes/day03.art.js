// Day 3 "The Smile": drawings. One function per scene id of day03.script.js; frame(t) is a pure function of time.
(() => {
  const A = ACT, PI = Math.PI, sin = Math.sin, cos = Math.cos, abs = Math.abs, max = Math.max, min = Math.min;
  const seg = (t, a, b) => clamp((t - a) / (b - a)), sm = (t, a, b) => eio(seg(t, a, b)), bmp = (t, a, b) => t <= a || t >= b ? 0 : sin(PI * (t - a) / (b - a));
  const ring2 = (d, w = 24, z = 8) => d <= 0 ? 0 : Math.exp(-d * z) * sin(d * w);                  // decaying wobble after an impact
  const spring = (d, w = 20, z = 9) => d <= 0 ? 0 : 1 - Math.exp(-d * z) * cos(d * w);             // step with overshoot and settle
  const sub = (c, t0) => ({ ...c, t: c.t - t0 });                                                // scene context of a shot that starts at t0
  const f = v => (+v).toFixed(1);
  const full = (svg, col) => `<rect width="${W}" height="${H}" fill="${col}"/>` + svg;
  const pearl = RIG.actor(PEARL), zoe = RIG.actor(ZOE), chad = RIG.actor(CHAD);
  const OY = (fn, c) => O2(RIG.merge({ stink: 0 }, fn), c);          // Otis until the wash: short hair, yellow teeth
  const OW = (fn, c) => O3(RIG.merge({ stink: 0 }, fn), c);          // Otis from `white` on: white teeth, forever (stink lines are drawn where the story needs them)

  // ---------------- props ----------------
  const CAPE = '#f4f6fb', STRIPE = '#9fc5f0', RAIN = '#ffd23f', RAIN2 = '#e9b320', HAIRC = '#2a1d1a';
  // Sal's barber cape from Day 2, worn as a bib (same drawing as day02.art.js capeFront)
  const bib = (w = 1.22) => P(`M-88,-532 Q0,-496 88,-532 Q${166 * w},-500 ${186 * w},-176 Q0,-128 ${-186 * w},-176 Q${-166 * w},-500 -88,-532Z`, CAPE, 7)
    + L(`M-44,-508 Q-66,-380 ${-96 * w},-166 M0,-500 V-150 M44,-508 Q66,-380 ${96 * w},-166`, STRIPE, 9) + P('M-88,-532 Q0,-496 88,-532 Q0,-462 -88,-532Z', '#dfe6f2', 6);
  // Pearl's bun: n hairs have sprung loose (the last one at scene time tS: it springs), dand: the full dandelion
  const HAIRA = [-34, 30, -6];
  const bunHairs = (q, n, tS = -9, dand = 0, y = -960) => { let s = '';
    if (dand) { for (let i = 0; i < 15; i++) { const a = -105 + i * 15, len = 62 + rnd(i + 3) * 44; s += G(0, y + 50, 1, a + sin(q * 2.2 + i) * 3, L(`M0,-44 q${rnd(i) > .5 ? 14 : -14},${f(-len * .5)} 0,${f(-len)}`, HAIRC, 6)); } return s; }
    for (let i = 0; i < n; i++) { const k = i === n - 1 ? spring(q - tS, 26, 6) : 1; if (k <= 0) continue; s += G(HAIRA[i] * .9, y + 8, [1, k], HAIRA[i] + (i === n - 1 ? ring2(q - tS, 26, 5) * 22 : 0) + sin(q * 2 + i) * 2, L('M0,0 q18,-26 -2,-50 q-16,-20 6,-40 q10,-8 4,-18', HAIRC, 6)); }
    return s; };
  // the raincoat over her white coat. zip 0..1 (the slider climbs to her chin), hood 0..1 (flipped up), spots: yellow flakes on it
  const rainBody = (zip, spots = 0) => { const ys = lerp(-222, -514, clamp(zip)); let s = '';
    if (zip < .98) s += P(`M0,${f(ys)} L-34,-526 L34,-526Z`, '#f6f6f2', 5) + L(`M0,${f(ys)} V-520`, S, 4);
    s += L(`M0,-204 V${f(ys)}`, S, 12) + L(`M0,-204 V${f(ys)}`, '#cfd3e6', 6, 'stroke-dasharray="5 6"') + R(-12, ys - 16, 24, 30, 6, '#cfd3e6', 5) + L(`M0,${f(ys + 14)} v16`, S, 6) + C(0, ys + 34, 7, '#cfd3e6', 4)
      + R(-104, -318, 62, 56, 8, RAIN2, 5) + R(42, -318, 62, 56, 8, RAIN2, 5) + L('M-104,-300 h62 M42,-300 h62', S, 5);
    for (let i = 0; i < spots; i++) s += E(-90 + rnd(i + 2) * 180, -470 + rnd(i + 9) * 230, 9 + rnd(i) * 9, 7 + rnd(i + 5) * 6, '#e3c84a', 3);
    return s; };
  const rainHood = (k, visor = 0) => k <= .01 ? '' : G(0, -548, [1, clamp(k, 0, 1.15)], 0, G(0, 548, 1, 0, `<path d="M-206,-548 Q-252,-908 0,-914 Q252,-908 206,-548 Q0,-506 -206,-548Z M0,-842 C-152,-842 -150,-544 0,-534 C150,-544 152,-842 0,-842Z" fill="${RAIN}" stroke="${S}" stroke-width="7" fill-rule="evenodd" stroke-linejoin="round"/>` + L('M-190,-600 Q-222,-780 -120,-872', RAIN2, 8) + C(0, -915, 58, HAIRC, 7)))
    + (visor > 0 ? G(0, -800, 1, 0, P(`M-176,0 Q0,-40 176,0 L${f(170 - 6 * visor)},${f(150 * visor)} Q0,${f(190 * visor)} ${f(-170 + 6 * visor)},${f(150 * visor)}Z`, 'rgba(190,240,255,.55)', 7) + L(`M-120,${f(30 * visor)} l40,${f(60 * visor)}`, 'rgba(255,255,255,.8)', 9) + L('M-176,0 Q0,-40 176,0', '#f2a33a', 14)) : '');
  // Pearl in her working states. st: { rain, zip, hood, hairs, tS, dand, visor, shades, spots }
  const PL = (st, fn, c) => pearl(q => { const o = fn(q), hx = (st.hood ? rainHood(typeof st.hood === 'function' ? st.hood(q) : st.hood, typeof st.visor === 'function' ? st.visor(q) : st.visor || 0) : '') + bunHairs(q, st.hairs || 0, st.tS, st.dand, st.hood ? -970 : -960);
    return { glasses: 0, goggles: 1, ...(st.rain ? { top: RAIN, coat: 0, bodyExtra: rainBody(typeof st.zip === 'function' ? st.zip(q) : st.zip == null ? 1 : st.zip, st.spots || 0) } : {}), ...o, headExtra: (o.headExtra || '') + hx }; }, c);
  const pen = (click = 0) => G(0, 0, 1, 0, R(-7, -78, 14, 92, 6, '#3d8bf0', 5) + R(-5, -96 + click * 8, 10, 22, 4, '#cfd3e6', 4) + L('M0,14 v12', S, 5));
  // documentary label: dotted white line + small capitals
  const docLine = (d, k) => k <= 0 ? '' : `<path d="${d}" fill="none" stroke="${S}" stroke-width="12" stroke-linecap="round" pathLength="100" stroke-dasharray="${(100 * k).toFixed(1)} 100"/><path d="${d}" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" pathLength="100" stroke-dasharray="1.2 2.2" style="clip-path:inset(0 ${(100 - 100 * k).toFixed(1)}% 0 0)"/>`;
  const docTag = (s, x, y, k, o) => k <= 0 ? '' : tag(s, x, y, TYPE.size.xs, COL.panel, '#fff', 0, .9 + .1 * eo(k), 'cap', o);
  // the tenant: a fly with a dotted trail. fn(t) -> [x, y]
  const tenant = (fn, t, s = 1.6, o = {}) => { let tr = ''; for (let i = 1; i < 9; i++) { const p = fn(t - i * .045); tr += C(p[0], p[1], (5 - i * .35) * s / 1.6, '#fff', 0, `opacity="${(.7 - i * .07).toFixed(2)}"`); } const p = fn(t); return tr + bigFly(p[0], p[1], s, t, o); };

  // ---------------- the surgery ----------------
  const HK = [968, 968];                                                // the hook marked EMERGENCIES
  const rainHang = (k = 1) => G(0, 0, 1, 0, P('M-70,0 Q-96,150 -84,330 Q0,356 84,330 Q96,150 70,0 Q0,-26 -70,0Z', RAIN, 7) + L('M0,-8 V340', S, 5) + P('M-70,0 Q0,60 70,0 Q0,-30 -70,0Z', RAIN2, 6) + L('M-40,120 v150 M44,110 v170', RAIN2, 8));
  const surgery = (c, o = {}) => { const Ls = SET.dentist(c.T, { angle: 'chair', time: 'morning', clock: '10:02', xray: 0, ...o });
    Ls.add(G(HK[0], HK[1] - 150, 1, 0, R(-118, -34, 236, 62, 10, '#fff', 6) + T('EMERGENCIES', 0, 12, 34, '#e0352f', { sw: 0 })) + L(`M${HK[0]},${HK[1] - 118} v60 q0,34 -30,34`, S, 12) + L(`M${HK[0]},${HK[1] - 118} v60 q0,34 -30,34`, '#cfd3e6', 6), 'mid');
    return Ls; };

  // =====================================================================================================
  // HOOK: the grin in her goggles, the pull back, the raincoat, the zip, the hood. One continuous shot.
  const hook = c => { const t = c.t, wD = c.w('dentist'), wJ = c.w('just'), wOn = c.w('on') + .1, wR = c.w('raincoat'), E0 = c.end, tHd = E0 + .2, tH1 = E0 + .38, tCk = E0 + .55;
    const PX = 800, OX = 330, Ls = surgery(c);
    const zipK = q => sm(q, wR + .04, E0 - .04), on = t >= wOn;
    // Otis in the chair, Sal's cape as a bib: the grin collapses, the eyes climb with the zip, one finger asks a question
    const o = OY(q => ({ sit: 1, bodyExtra: bib(), ...act(q, [[0, 'grin'], [wD + .2, 'nervous'], [wOn + .05, 'worried'], [tHd, 'scared']]), sweat: q > wOn,
      ...A.gaze(q, [[0, [400, -700]], [wJ, [520, -640]], [wOn, [400, -420]], [wR, [400, -430]], [E0, [400, -700]], [tHd, [400, -900]]]),
      armR: 'grip', armL: AK(q, [[0, 'grip'], [tHd + .05, 'grip'], [tHd + .26, [226, -520, 262, -716]], [tCk + .02, [226, -520, 262, -716]], [tCk + .12, [215, -470, 240, -600]]]), handL: q > tHd ? 'point' : 'fist', handR: 'fist',
      shrug: 10 + 8 * sm(q, wOn, E0) }), c);
    Ls.add(SET.dentChair(OX, 1700, 1, { who: o }));
    // the raincoat: on its hook, then swept over her shoulders
    const gk = seg(t, wJ + .12, wOn), cx = lerp(HK[0], PX, eo(gk)), cy = lerp(HK[1] - 30, 1700 - 520, gk) - sin(PI * gk) * 250;
    if (!on) Ls.add(G(cx, cy, [1 + .5 * sin(PI * gk), 1 - .25 * sin(PI * gk)], -70 * sin(PI * gk), rainHang()), gk > 0 ? 'front' : 'mid');
    // Doctor Pearl: the face never changes
    const refl = t < 1 ? [-70, 70].map((lx, i) => `<clipPath id="gr${i}"><rect x="${lx - 60}" y="-754" width="120" height="94" rx="36"/></clipPath><g clip-path="url(#gr${i})" opacity="${f(1 - seg(t, .5, .95))}">` + R(lx - 60, -754, 120, 94, 36, '#bfeef5', 0)
      + G(lx + (i ? -6 : 6), -706 + 150, .215, 0, O2({ expr: 'grin', life: 0, stink: 0, sweat: 1, look: [i ? -6 : 6, -4], bodyExtra: bib() }, 0)) + (t < .3 ? star4(lx + 16, -688, .5 * bmp(t, 0, .32), '#fff', t * 200) : G(lx + 16, -688, pop(t, .3, .14) * .34, 0, P('M-30,-10 q10,-30 30,-16 q26,-18 30,12 q22,16 0,32 q-6,28 -30,14 q-28,14 -32,-14 q-20,-14 2,-28Z', '#e3c84a', 6))) + '</g>').join('') : '';
    Ls.add(G(PX, 1700, 1, 0, PL({ rain: on, zip: zipK, hood: q => spring(q - tHd, 22, 8), hairs: 1, tS: tH1 }, q => ({ expr: 'neutral', turn: -.5 + .2 * sm(q, wOn, wOn + .3), look: [-12, 4], headExtra: refl, blink: q < 1 ? 0 : undefined,
      armL: AK(q, [[0, 'hold'], [wOn - .2, 'hold'], [wOn - .02, 'chest'], [wOn + .2, 'hold'], [tHd - .12, 'hold'], [tHd + .02, 'head'], [tHd + .2, 'hold'], [tCk - .16, 'hold'], [tCk - .03, [205, -430, 150, -540]]]), itemL: pen(bmp(q, .3, .42) + bmp(q, tCk, tCk + .12)), handL: 'fist',
      armR: AK(q, [[0, 'down'], [wJ - .08, 'down'], [wJ + .14, RIG.reach(190, -700, 1)], [wOn - .1, 'grand'], [wOn + .12, 'down'], [wR, 'down'], [wR + .06, RIG.reach(-8, -250, 1)], [E0 - .04, RIG.reach(-8, -540, 1), t => t], [tHd - .1, RIG.reach(-8, -540, 1)], [tHd + .02, 'head'], [tHd + .2, 'down']]), handR: 'fist',
      sq: 1 - .04 * ring2(q - wOn, 22, 7), tip: bmp(q, wJ, wOn) * .8, nod: 6 * bmp(q, tHd - .1, tHd + .15) }), c)));
    const GY = 1700 - 706;
    return shot(c, [[0, PX - 4, GY, 4.3], [wD - .16, PX - 4, GY - 4, 4.1, 'eo'], [wD + .26, 570, 1060, 1.12], [wR, 575, 1060, 1.15], [E0, 585, 1010, 1.24], [c.d, 588, 1000, 1.27]], Ls, { dof: 0, handheld: .25 }); };

  // ---------------- wall dressing (bible: diplomas hung with a spirit level, the kitten poster, the jar shelf) ----------------
  const jar = (x, y, label, fill = '', s = 1) => G(x, y, s, 0, R(-44, -112, 88, 112, 14, 'rgba(223,244,255,.9)', 6) + fill + R(-36, -128, 72, 22, 6, '#cfd3e6', 5) + R(-36, -70, 72, 36, 4, '#fff', 4) + T(label, 0, -44, 19, S, { sw: 0, maxW: 64 }) + L('M-30,-100 v20', 'rgba(255,255,255,.9)', 6));
  const wallStuff = (x, t, summer = 0) => G(x, 0, 1, 0,
    [0, 1, 2].map(i => G(i * 210, 420, 1, 0, R(-84, -64, 168, 128, 6, '#8a5e3c', 7) + R(-70, -50, 140, 100, 3, '#fff8e8', 4) + L('M-46,-24 h92 M-46,0 h92 M-46,24 h50', '#b9a36a', 5) + C(44, 26, 13, '#e0352f', 3))).join('')
    + G(210, 338, 1, 0, R(-60, -12, 120, 20, 6, '#ffd23f', 5) + R(-16, -8, 32, 12, 4, '#dff4ff', 3) + C(sin(t * 1.3) * 2, -2, 4, '#9be564', 2))
    + G(100, 760, 1, -1.5, R(-130, -170, 260, 340, 8, '#fff', 7) + R(-112, -152, 224, 230, 4, '#ffd9e8', 0) + G(0, 60, .62, 0, cat({ expr: 'happy', life: 0 }, 0)) + T('FLOSS', 0, 140, 58, '#3d8c86', { font: 'fun', sw: 0 }))
    + G(470, 800, 1, 0, R(-190, 0, 380, 22, 6, '#8a5e3c', 7) + L('M-150,22 l-20,60 M150,22 l20,60', S, 8) + jar(-130, 0, '2019', C(0, -26, 16, '#8a6a4a', 4)) + jar(-36, 0, 'GUM', E(0, -22, 26, 14, '#ff8fc7', 4)) + jar(58, 0, '???', P('M-16,-12 l14,-22 l16,20Z', '#9be564', 4)) + (summer ? jar(150, 0, 'SUMMER', popcorn(0, -22, .42)) : '')));

  // ---------------- inside the mouth ----------------
  const TX = i => 150 + i * 200, TY = i => 500 - sin((i + .5) / 5 * PI) * 70, YEL = '#e3c84a';
  // o: jig [i, seconds since the tap], pc: 1 the popcorn is in place, fl: tongue flinch 0..1, glare: white flare 0..1
  const mouthIn = (c, o = {}) => { const jg = o.jig || [-1, 0], t = c.T; let s = R(-600, -600, 2300, 3200, 0, '#6b2233', 0) + E(540, 900, 360, 330, '#3a0f1c', 0) + L('M540,380 V690', '#c9566b', 54) + C(540, 716, 40, '#e0607a', 7);
    s += E(540, 1640 + (o.fl || 0) * 90 + sin(t * 3) * 6, 470 - (o.fl || 0) * 30, 380, '#ff7a8a', 9) + L(`M540,${f(1330 + (o.fl || 0) * 90)} V1900`, '#e05a70', 10) + E(400, 1480 + (o.fl || 0) * 90, 60, 26, 'rgba(255,255,255,.25)', 0);
    s += P('M-300,-200 H1380 V470 Q540,300 -300,470Z', '#ff8fa0', 9) + L('M-300,420 Q540,250 1380,420', 'rgba(255,255,255,.25)', 14);
    for (let i = 0; i < 5; i++) { const r = (i - 2) * -2.5 + (jg[0] === i ? ring2(jg[1], 40, 9) * 5 : 0), dy = jg[0] === i ? ring2(jg[1], 30, 8) * -10 : 0;
      if (i === 2) { if (o.pc !== 0) s += G(TX(i), TY(i) + 120 + dy, [2.3 * (1 + (jg[0] === 2 ? ring2(jg[1], 26, 7) * .12 : 0)), 2.3 * (1 - (jg[0] === 2 ? ring2(jg[1], 26, 7) * .16 : 0))], r, o.pc === 2 ? popcorn(0, 0, 1, 0).replace(/#fff3c4|#fff8dc|#ffe9a0/g, YEL) : popcorn(0, 0, 1, 0)); continue; }
      s += G(TX(i), TY(i) + dy, 1, r, R(-90, 0, 180, 258, 44, YEL, 9) + L('M-52,44 v96', 'rgba(255,255,255,.4)', 13) + C(30 + rnd(i) * 20, 170 - rnd(i + 3) * 60, 10, '#c9a83a', 0) + C(-20, 210, 7, '#c9a83a', 0)); }
    return s + (o.glare ? `<rect x="-600" y="-600" width="2300" height="3200" fill="#fff" opacity="${f(o.glare)}"/>` : ''); };
  const probe = (x, y) => L(`M1500,${f(y - 700)} L${f(x + 110)},${f(y - 150)}`, S, 40) + L(`M1500,${f(y - 700)} L${f(x + 110)},${f(y - 150)}`, '#cfd3e6', 26) + L(`M${f(x + 110)},${f(y - 150)} Q${f(x + 60)},${f(y - 40)} ${f(x)},${f(y)}`, S, 20) + L(`M${f(x + 110)},${f(y - 150)} Q${f(x + 60)},${f(y - 40)} ${f(x)},${f(y)}`, '#cfd3e6', 10);
  const numTag = (txt, x, y, t, t0, col = COL.yellow) => t < t0 ? '' : tag(txt, x, y, TYPE.size.l, col, S, -6, pop(t, t0, .22), 'fun');

  // =====================================================================================================
  // VOTED: the receipt. His hand ("ZOE. NOON."), the chair drops flat, the wall of precision, her tools in one line
  const voted = c => { const t = c.t, wV = c.w('voted'), wTe = c.w('TEETH'), wDr = c.w('Doctor'), wFx = c.w('fixed'), wFor = c.w('for'), wY = c.w('years'), tB = wV - .1, tC = wDr - .05, tD = wFx - .12;
    const chip = recapChip(c, { day: 3, word: 'TEETH', col: '#ffd23f', t0: .1, hold: 2.3 });
    if (t < tB) {                                              // insert: the hand on the armrest
      const dr = i => max(0, sin(t * 16 - i * 1.1)) * 14, sq = 1 + sin(t * 30) * .004;
      return full(R(-100, 1050, 1300, 420, 120, '#5fc2b5', 12) + L('M-100,1130 H1200', 'rgba(255,255,255,.3)', 16) + L('M-100,1400 H1200', 'rgba(0,0,0,.15)', 16)
        + G(-60, 760, 1, 8, R(-400, -90, 700, 300, 120, '#7fae5a', 12) + R(250, -70, 90, 260, 30, '#6a9a48', 10))
        + G(560, 900, sq, -6, [0, 1, 2, 3].map(i => G(150 + i * 14, -120 + i * 82, 1, 8 - i * 5, R(0, -36 - dr(i) * .3, 250 - i * 12 - (i === 3 ? 40 : 0), 74, 37, '#f3c7a1', 10) + L(`M${120 - i * 6},-28 v52`, 'rgba(0,0,0,.14)', 7))).join('')
          + P('M-240,-150 Q-40,-210 170,-150 Q250,-20 180,150 Q-30,220 -240,150Z', '#f3c7a1', 10) + G(40, -190, 1, -30, R(-40, -150, 84, 200, 42, '#f3c7a1', 10))
          + G(-36, 10, 1, -4, T('ZOE.', 0, -14, 92, '#27408b', { font: 'ui', sw: 0 }) + T('NOON.', 6, 76, 92, '#27408b', { font: 'ui', sw: 0 }) + L('M-110,96 q110,16 230,-4', '#27408b', 6)))
        + E(900, 620, 26, 34, '#bfe6ff', 6, `opacity="${f(bmp(t, .2, .9))}" transform="translate(0 ${f(seg(t, .2, .9) * 260)})"`), '#cdeee6') + `<rect width="${W}" height="${H}" fill="url(#vig)" opacity=".5"/>` + chip; }
    if (t < tD) {                                              // the high wide: pedal, the chair drops flat, then the pan along her wall
      const rk = clamp(eo(seg(t, wV + .06, wV + .34)) + ring2(t - wV - .34, 22, 7) * .06), lampK = sm(t, wTe, wTe + .4);
      const o = OY(q => ({ sit: 1, bodyExtra: bib(), ...act(q, [[0, 'worried'], [wV + .08, 'shocked', 'snap'], [wTe + .3, 'pain'], [wDr, 'worried']]), armL: q > wV + .06 && q < wTe + .2 ? 'startle' : 'grip', armR: q > wV + .06 && q < wTe + .2 ? 'startle' : 'grip',
        footL: [0, -70 * bmp(q, wV + .1, wTe + .3)], footR: [0, -90 * bmp(q, wV + .14, wTe + .36)], ...A.gaze(q, [[0, [300, -700]], [wTe + .3, [200, -1200]], [wDr, [600, -1300]]]) }), c);
      const Ls = SET.dentist(c.T, { angle: 'side', time: 'morning', clock: '10:03', recline: rk, who: o, tray: 0, fg: 0 });
      Ls.add(wallStuff(1420, c.T), 'bg');
      Ls.add(G(1010, 1700, 1, 0, PL({ rain: 1, hood: 1, hairs: 1 }, q => ({ expr: 'neutral', turn: -.6, look: [-12, 6], footL: [0, -26 * bmp(q, wV - .12, wV + .1)], crouch: 8 * bmp(q, wV - .05, wV + .25),
        armL: AK(q, [[0, 'hip'], [wTe - .1, 'hip'], [wTe + .2, [240, -560, 330, -690]], [wDr - .1, [240, -560, 300, -700]], [wDr + .2, 'hip']]), armR: 'hold', itemR: pen() }), c)));
      Ls.add(R(1118, 1668, 130, 30, 10, '#9aa0b8', 7) + R(1128, 1650 + 14 * bmp(t, wV - .12, wV + .2), 110, 22, 8, '#e0352f', 6), 'mid');
      return shot(c, [[tB, 620, 900, .92], [wTe, 620, 930, .98], [tC, 640, 930, 1.0, 'eio'], [tD, 1840, 720, 1.5]], Ls, { free: 1, rot: -2 }) + chip; }
    // insert: the tray. Three taps, four tools, one perfect line
    const taps = [wFx, wFor, wY + .02], R0 = [10, -13, 8, 0], XS = [250, 420, 590, 760];
    const tool = i => [L('M0,-230 V250', S, 26) + L('M0,-230 V250', '#cfd3e6', 14) + C(0, -280, 54, '#dff4ff', 9) + L('M-20,-296 l24,-20', '#fff', 9),
      L('M0,-140 V250', S, 26) + L('M0,-140 V250', '#cfd3e6', 14) + L('M0,-140 q0,-120 64,-130', S, 14) + L('M0,-140 q0,-120 64,-130', '#cfd3e6', 6),
      L('M0,-110 V250', S, 26) + L('M0,-110 V250', '#cfd3e6', 14) + P('M-13,-110 l13,-200 l13,200Z', '#cfd3e6', 7),
      L('M-12,250 L-4,-300 M12,250 L4,-300', S, 20) + L('M-12,250 L-4,-300 M12,250 L4,-300', '#cfd3e6', 9)][i];
    let s = R(70, 420, 940, 900, 70, '#9aa0b8', 12) + R(104, 454, 872, 832, 50, '#eaf6ff', 8) + L('M150,520 h780', 'rgba(255,255,255,.9)', 14);
    XS.forEach((x, i) => { const d = i < 3 ? t - taps[i] : -1, r = R0[i] * (1 - eo(seg(d, 0, .09))) + ring2(d - .09, 40, 12) * 1.5; s += `<g transform="translate(12 16)" opacity=".16">${G(x, 880, 1, r, tool(i).replace(/#cfd3e6|#dff4ff|#fff/g, '#0b0a1a'))}</g>` + G(x, 880 - abs(ring2(d, 30, 14)) * 10, 1, r, tool(i)); });
    const hp = K(t, [[tD, [760, 1640]], [taps[0] - .02, [250 + 60, 1150], eo], [taps[0] + .12, [300, 1210]], [taps[1] - .02, [420 - 70, 1150], eo], [taps[1] + .12, [400, 1220]], [taps[2] - .02, [590 + 50, 1150], eo], [taps[2] + .14, [700, 1300]], [c.d, [820, 1420]]]);
    s += G(hp[0], hp[1], 1, 0, L('M40,60 L420,560', S, 190) + L('M40,60 L420,560', RAIN, 170) + P('M-70,10 Q-50,-70 30,-60 Q130,-40 150,60 Q130,150 30,140 Q-60,120 -70,10Z', '#b97a56', 10) + G(-20, -40, 1, -8, R(-34, -150, 68, 180, 34, '#b97a56', 10) + R(-22, -142, 44, 40, 14, '#e6b99a', 0)));
    s += [0, 1, 2].map(i => t > taps[i] && t < taps[i] + .3 ? star4(XS[i] + 40, 1090, bmp(t, taps[i], taps[i] + .3) * 1.1, '#fff', t * 200) : '').join('');
    return full(G(540 - 540 * 1.04, 900 - 900 * 1.04 - seg(t, tD, c.d) * 20, 1.04, -3, s), '#a9ddd2') + `<rect width="${W}" height="${H}" fill="url(#vig)" opacity=".45"/>`; };

  // =====================================================================================================
  // YELLOW: inside the mouth. Tap, tap, and the dental mirror quits. Outside: the bare handle, hair number two
  const yellow = c => { const t = c.t, w1 = c.w('one') + .05, w2 = c.w('two') + .05, wH = c.w('Her'), wM = c.w('mirror'), wQ = c.w('quits') + .02, E0 = c.end, tOut = E0 + .1, tS = E0 + .5;
    if (t < tOut) { const z = 1.3, fx = 330, fy = 760, sx = x => 540 + (x - fx) * z, sy = y => 900 + (y - fy) * z;
      const tip = K(t, [[0, [760, 1000]], [w1 - .16, [TX(0) + 60, 800]], [w1, [TX(0) + 20, 690], eo], [w1 + .2, [TX(0) + 90, 860]], [w2 - .18, [TX(1) + 70, 820]], [w2, [TX(1) + 20, 690], eo], [w2 + .22, [TX(1) + 110, 880]], [wH, [900, 1000]], [wH + .3, [1500, 700]]]);
      const jig = t > w2 ? [1, t - w2] : t > w1 ? [0, t - w1] : [-1, 0], fl = bmp(t, w2 - .05, w2 + .5) * .8 + bmp(t, w1, w1 + .3) * .3;
      // the mirror: slides in, fogs, catches the teeth, and its glass drops clean off the handle
      const mk = eo(seg(t, wH, wH + .32)), mx = lerp(1500, 420, mk), my = lerp(1500, 1020, mk) + sin(t * 5) * 6, fog = sm(t, wH + .3, wM + .2), cr = t > wQ, fd = t - wQ - .12;
      const glass = G(0, 0, 1, 0, C(0, 0, 150, '#dff4ff', 10) + `<clipPath id="dmg"><circle r="142"/></clipPath><g clip-path="url(#dmg)">` + [0, 1, 2].map(i => R(-150 + i * 105, -150, 96, 150 + (i === 1 ? 20 : 0), 26, YEL, 6)).join('') + L('M-150,-150 h300', '#ff8fa0', 60) + `<circle r="150" fill="#fff" opacity="${f(fog * .55)}"/>`
        + (cr ? L('M-150,-40 L-30,-10 L10,-70 L60,10 L150,-30 M-30,-10 L-60,90 M60,10 L90,120', S, 9) + L('M-150,-40 L-30,-10 L10,-70 L60,10 L150,-30', '#fff', 3) : '') + '</g>' + L('M-90,-100 q30,-34 70,-40', 'rgba(255,255,255,.8)', 10));
      const mir = L(`M${f(mx + 100)},${f(my + 110)} L1500,1900`, S, 40) + L(`M${f(mx + 100)},${f(my + 110)} L1500,1900`, '#cfd3e6', 26) + (fd > 0 ? G(mx - fd * 60, my + fd * fd * 2600, 1, fd * 260, glass) : G(mx + (cr ? sin(t * 70) * 6 : 0), my, 1 + (cr ? .04 : 0), cr ? ring2(t - wQ, 50, 10) * 8 : 0, glass));
      const pic = G(540 - fx * z - sin(t * .9) * 8, 900 - fy * z + cos(t * .7) * 6, z, 0, mouthIn(c, { jig, fl, pc: 2, glare: 1 - seg(t, 0, .25) }) + probe(tip[0], tip[1]) + (t > wH ? mir : ''));
      return full(pic, '#6b2233') + `<rect width="${W}" height="${H}" fill="url(#vig)" opacity=".6"/>`
        + (t < wH + .1 ? numTag('1', sx(TX(0)), sy(900), t, w1 + .04) : '') + (t < wH + .1 ? numTag('2', sx(TX(1)), sy(900), t, w2 + .04) : '') + (cr && fd < .5 ? ono('CRACK', 700, 560, 120, COL.red, { rot: -8, sc: pop(t, wQ, .16) }) : ''); }
    const Ls = surgery(c, { clock: '10:05' }), PX = 760, OX = 330, q0 = t - tOut;
    Ls.add(SET.dentChair(OX, 1700, 1, { recline: 1, who: OY(q => ({ sit: 1, bodyExtra: bib(), expr: 'awkward', mouth: 'agape', look: [12, -3], armL: 'grip', armR: 'grip', shrug: 14 + 6 * bmp(q, tS, tS + .4), sweat: 1, 'brow+s': -7 * bmp(q, tS, c.d + .2) }), c) }));
    Ls.add(G(PX, 1700, 1, 0, PL({ rain: 1, hood: 1, hairs: 2, tS }, q => ({ expr: 'neutral', turn: -.35, look: [-9, -2], armL: [215, -470, 168, -610], itemL: G(0, 0, 1, 14, L('M0,30 V-150', S, 18) + L('M0,30 V-150', '#cfd3e6', 9) + C(0, -152, 7, '#cfd3e6', 4)), handL: 'fist',
      armR: AK(q, [[0, 'down'], [tS + .1, 'down'], [tS + .3, 'hold']]), itemR: pen(bmp(q, E0 + .6, E0 + .72)), tilt: -4 * sm(q, tOut, tOut + .4) }), c)));
    return shot(c, [[tOut, 560, 1190, 1.36], [c.d, 580, 1180, 1.44]], Ls, { handheld: .2, dof: 0 }); };

  // =====================================================================================================
  // POPCORN: tooth three squeaks. Tweezers, last summer, the jar. "Interesting."
  const popcornS = c => { const t = c.t, w3 = c.w('three') + .05, wP = c.w('popcorn'), wF = c.w('From'), E0 = c.end, tB = wP + .42, tC = E0 + .02, say = c.say('interesting'), tS = E0 + 1.25;
    if (t < tB) { const z = 1.25, fx = 560, fy = 780, lift = eio(seg(t, wP + .12, tB)), tip = K(t, [[0, [900, 1000]], [w3 - .14, [TX(2) + 80, 860]], [w3, [TX(2) + 20, 760], eo], [w3 + .2, [TX(2) + 120, 900]], [wP - .1, [1100, 900]], [wP + .1, [1700, 600]]]);
      const px = TX(2), py = TY(2) + 120 - lift * 900, tw = eo(seg(t, wP - .2, wP + .1));
      const twz = tw > 0 ? [-1, 1].map(m => L(`M${f(px + m * (54 - 30 * tw))},${f(py + 30 + (1 - tw) * -300)} L${f(px + m * 30 + 700)},${f(py - 1300)}`, S, 30) + L(`M${f(px + m * (54 - 30 * tw))},${f(py + 30 + (1 - tw) * -300)} L${f(px + m * 30 + 700)},${f(py - 1300)}`, '#cfd3e6', 16)).join('') : '';
      const pic = G(540 - fx * z + sin(t * .9) * 8, 900 - fy * z, z, 0, mouthIn(c, { jig: t > w3 ? [2, t - w3] : [-1, 0], pc: lift > 0 ? 0 : 1, fl: bmp(t, w3, w3 + .4) * .5 }) + (lift > 0 ? G(px, py, 2.3, lift * 20, popcorn(0, 0, 1, 0)) : '') + twz + (t < wP ? probe(tip[0], tip[1]) : ''));
      return full(pic, '#6b2233') + `<rect width="${W}" height="${H}" fill="url(#vig)" opacity=".6"/>` + (t < wP + .2 ? numTag('3?', 540 + (TX(2) - fx) * z + 150, 900 + (930 - fy) * z, t, w3 + .04, COL.white) : ''); }
    const Ls = surgery(c, { clock: '10:06' }), OX = 330;
    Ls.add(wallStuff(1110, c.T, t > tC + .75), 'bg');
    if (t < tC) {                                              // the popcorn against the lamp; his thought: last summer
      const bk = pop(t, wF - .05, .3), bx = 760, by = 800;
      Ls.add(SET.dentChair(OX, 1700, 1, { recline: 1, who: OY(q => ({ sit: 1, bodyExtra: bib(), ...act(q, [[0, 'confused'], [wF, 'proud']]), mouth: q < wF ? 'agape' : undefined, ...A.gaze(q, [[0, [200, -1000]], [wF + .1, [300, -1100]]]), armL: 'grip', armR: 'grip', tilt: 6 * sm(q, wF, wF + .4) }), c) }));
      Ls.add(G(520, 900 + sin(t * 3) * 5, 1, 0, L('M40,-20 L700,-330', S, 120) + L('M40,-20 L700,-330', RAIN, 104) + E(30, -10, 62, 54, '#b97a56', 9) + L('M-10,20 L-150,130 M10,40 L-128,152', S, 16) + L('M-10,20 L-150,130 M10,40 L-128,152', '#cfd3e6', 8) + G(-150, 150, 1 + sin(t * 9) * .02, -12, popcorn(0, 0, .9)) + sparkles(c.T, -150, 140, 110, 4, '#fff')), 'front');
      Ls.add(G(bx, by, bk, 0, C(-190, 230, 20, '#fff', 6) + C(-240, 290, 12, '#fff', 5) + P('M-230,0 q-10,-120 110,-130 q60,-90 170,-30 q120,-20 130,90 q70,70 0,150 q-20,90 -140,70 q-90,60 -170,-10 q-120,0 -100,-140Z', '#fff', 8)
        + `<clipPath id="tb"><rect x="-200" y="-130" width="400" height="290" rx="40"/></clipPath><g clip-path="url(#tb)">` + R(-200, -130, 400, 290, 0, '#ffe3b8', 0) + R(-200, 90, 400, 80, 0, '#c9a878', 0)
        + G(110, -30, 1, 0, R(-70, -60, 140, 100, 10, '#2c2a3a', 6) + R(-58, -50, 116, 80, 6, '#2f8fb8', 0) + G(-20 + ((c.T * 40) % 60), -8, .5, 0, E(0, 0, 44, 24, '#ffb347', 5) + P('M-40,0 l-34,-24 v48Z', '#ffb347', 5)))
        + R(-190, 20, 230, 110, 30, '#b3312e', 7) + G(-80, 170, .3, 0, O2({ expr: 'happy', life: 0, stink: 0, sit: 1, armL: 'hold', armR: 'hold', hair: 'mop' }, 0)) + G(-80, 76, .5, 0, P('M-50,-70 h100 l-14,90 h-72Z', '#e0352f', 6) + L('M-30,-70 l6,90 M0,-70 v90 M30,-70 l-6,90', '#fff', 7) + popcorn(0, -84, .5) + popcorn(-26, -70, .4) + popcorn(26, -72, .4)) + '</g>'), 'front');
      return shot(c, [[tB, 480, 1130, 1.22], [tC, 500, 1110, 1.3]], Ls, { dof: 0, handheld: .2 }); }
    // the specimen jar goes on the shelf. One eyebrow, one millimetre. Hair number three
    const PX = 1420, drop = seg(t, tC + .05, tC + .2), put = sm(t, tC + .42, tC + .75);
    Ls.add(G(PX, 1700, 1, 0, PL({ rain: 1, hood: 1, hairs: t > tS - .02 ? 3 : 2, tS: t > tS - .02 ? tS : -9 }, q => ({ expr: 'neutral', talk: say, turn: K(q, [[tC, .5], [tC + .8, .5], [tC + 1.05, 0]]), ...A.gaze(q, [[tC, [200, -420]], [tC + .45, [280, -800]], [tC + .95, 'cam']]), 'brow+p': -9 * sm(q, tC + 1.0, tC + 1.2),
      armR: AK(q, [[tC, [214, -420, 150, -470]], [tC + .42, [214, -420, 150, -470]], [tC + .72, RIG.reach(190, -790, 1)], [tC + .9, 'down']]), itemR: put < .9 ? jar(0, 40, 'SUMMER', drop >= 1 ? popcorn(0, -22, .42) : '', .9) : '',
      armL: AK(q, [[tC, [215, -520, 150, -640]], [tC + .3, 'hip']]), itemL: drop < 1 ? G(0, 0, 1, 180, L('M-10,0 L-4,-120 M10,0 L4,-120', S, 14) + L('M-10,0 L-4,-120 M10,0 L4,-120', '#cfd3e6', 7)) : '', handL: 'fist', handR: 'fist', nod: 5 * bmp(q, tC + .18, tC + .4) }), c)));
    if (drop > 0 && drop < 1) Ls.add(G(PX + 150, 1700 - 600 + drop * 150, .42, drop * 90, popcorn(0, 0)), 'front');
    return shot(c, [[tC, 1420, 1060, 1.36], [tC + .9, 1420, 1050, 1.44], [c.d, 1400, 1030, 1.6]], Ls, { free: 1, dof: 0 }); };

  // =====================================================================================================
  // WASHER: she walks out, she comes back armed. "Is that legal?!" The visor is her answer
  const gunHeld = (q, on = 0) => G(-60, 10, .62, -8 + (on ? sin(q * 70) * 1.5 : 0), gun);
  const washerS = c => { const t = c.t, wF = c.w('fetches'), wPw = c.w('power'), wW = c.w('washer'), E0 = c.end, say = c.say('legal'), tB = wPw - .08, tC = E0 + .1, tD = E0 + 1.14, tV = E0 + 1.24;
    if (t < tB) { const Ls = surgery(c, { clock: '10:08' }), OX = 330;         // she exits left; he cranes his neck after her
      Ls.add(SET.dentChair(OX, 1700, 1, { recline: .3, who: OY(q => ({ sit: 1, bodyExtra: bib(), ...act(q, [[0, 'confused'], [wF, 'worried']]), turn: -.7 * sm(q, .1, .5), headX: -30 * sm(q, .15, .6), lean: -7 * sm(q, .15, .6), ...A.gaze(q, [[0, [300, -700]], [.12, [-700, -600]]]), armL: 'grip', armR: 'grip', sweat: 1 }), c) }));
      Ls.add(G(0, 1700, 1, 0, PL({ rain: 1, hood: 1, hairs: 3 }, q => ({ expr: 'neutral', ...A.walkTo(q, 0, tB, 800, -260), armR: 'hold', itemR: pen() }), c)), t < .35 ? 'act' : 'front');
      return shot(c, [[0, 520, 1010, 1.0], [tB, 440, 1020, 1.08]], Ls, {}); }
    if (t < tC || t >= tD) {                                   // low-angle hero: Pearl and the gun marked MAX, from the chair
      const Ls = SET.dentist(c.T, { angle: 'pov', time: 'morning' }), up = eo(seg(t, tB, tB + .3)), vz = spring(t - tV, 26, 9);
      Ls.add(G(600, 2330 - up * 80, 1.55, 3, PL({ rain: 1, hood: 1, hairs: 3, visor: t >= tD ? clamp(vz, 0, 1.12) : 0 }, q => ({ expr: 'neutral', look: [-3, 9], lean: -3, armR: AK(q, [[tB, 'down'], [tB + .1, 'down'], [wW + .05, [200, -430, 96, -470]]]), itemR: gunHeld(q, q > wW + .15), handR: 'fist',
        armL: AK(q, [[tB, 'down'], [wW, 'down'], [wW + .2, [190, -400, 40, -400]], [tD - .1, [190, -400, 40, -400]], [tV - .06, 'specs'], [tV + .1, [190, -400, 40, -400]]]), sq: 1 - .03 * ring2(q - wW - .15, 30, 8), nod: 7 * bmp(q, tV - .08, tV + .14) }), c)));
      Ls.add(L(`M-200,${f(2050 + sin(t * 4) * 6)} Q200,2300 430,2060`, S, 44) + L(`M-200,${f(2050 + sin(t * 4) * 6)} Q200,2300 430,2060`, '#3d8c86', 28), 'mid');
      return shot(c, t < tC ? [[tB, 560, 1500, 1.0], [tB + .3, 560, 1330, 1.12, 'eo'], [tC, 560, 1300, 1.22]] : [[tD, 590, 1130, 1.7], [c.d, 590, 1125, 1.76]], Ls, { rot: -5, free: 1, shake: [wW + .15, .5, 7], dof: 0 }); }
    const Ls = surgery(c, { clock: '10:08' }), OX = 520, climb = sm(t, tC, tC + .5);     // he tries to climb backward out of the chair
    Ls.add(SET.dentChair(OX, 1700, 1, { recline: .3, who: OY(q => ({ sit: 1 - .35 * climb, bodyExtra: bib(), ...act(q, [[tC, 'scared'], [tC + .15, 'panicked']]), talk: say, shiver: 1, sweat: 1, hop: -70 * climb, lean: 5 * sin(q * 9) * climb, look: [0, 4],
      armL: AK(q, [[tC, 'grip'], [tC + .3, 'guard']]), armR: AK(q, [[tC, 'grip'], [tC + .22, 'stop']]), handR: 'open', footL: [10, -60 * climb * abs(sin(q * 11))], footR: [10, -60 * climb * abs(cos(q * 11))], shrug: 16 }), c) }));
    return shot(c, [[tC, 520, 1010, 1.05], [tC + .4, 520, 960, 1.42, 'eo'], [tD, 520, 940, 1.62]], Ls, { handheld: .7, rot: 4, vig: .4, dof: 0 }); };

  // =====================================================================================================
  // SCREAM: the jet, the cheeks, the calm
  const jet = (x0, y0, x1, y1, t) => { let s = ''; for (let i = 0; i < 5; i++) { const o2 = (i - 2) * 14, w = sin(t * 60 + i * 2) * 8; s += L(`M${x0},${y0 + o2 * .3} Q${(x0 + x1) / 2},${f((y0 + y1) / 2 + o2 + w)} ${x1},${f(y1 + o2 * 1.6)}`, i % 2 ? '#fff' : '#bfe9ff', 26 - abs(i - 2) * 6, 'opacity=".9"'); }
    for (let i = 0; i < 14; i++) { const k = (t * 3 + rnd(i)) % 1, a = -2.4 + rnd(i + 5) * 4.8; s += C(x1 + cos(a) * k * 300 * (cos(a) > 0 ? .5 : 1), y1 + sin(a) * k * 260, 16 - k * 10, i % 3 ? '#fff' : '#bfe9ff', 0, `opacity="${f(1 - k)}"`); } return s; };
  const flakes = (x, y, t, n = 12) => Array.from({ length: n }, (_, i) => { const k = (t * 1.7 + rnd(i + 20)) % 1, a = -2.6 + rnd(i) * 2.2; return `<rect x="${f(x + cos(a) * k * 520)}" y="${f(y + sin(a) * k * 330 + k * k * 260)}" width="26" height="18" rx="5" fill="${YEL}" stroke="${S}" stroke-width="5" transform="rotate(${f(k * 500 + i * 50)} ${f(x + cos(a) * k * 520)} ${f(y + sin(a) * k * 330 + k * k * 260)})" opacity="${f(1 - k * k)}"/>`; }).join('');
  const mist = (t, x, y, o = .5) => [0, 1, 2, 3, 4, 5].map(i => E(x + (i - 2.5) * 170 + sin(t * .8 + i) * 40, y + cos(t * .6 + i * 2) * 40 + (i % 2) * 80, 230, 120, '#fff', 0, `opacity="${f(o * (.35 + .2 * sin(t * 1.3 + i)))}"`)).join('');
  const scream = c => { const t = c.t, wS = c.w('screams'), E0 = c.end, tB = wS + .08, tC = E0 + .12, say = c.say('yell');
    if (t >= tB && t < tC) {                                   // ECU: the cheeks
      const fl = sin(t * 46), o = OY(q => ({ expr: 'scream', life: 0, bodyExtra: bib(), blush: 1, look: [0, 0], sq: 1 + sin(q * 50) * .02, shiver: 2, headExtra: [-1, 1].map(m => E(m * (176 + fl * m * 14 + 20), -640 + cos(q * 46 + m) * 12, 74 + fl * m * 16, 96 - fl * m * 14, '#f3c7a1', 7) + E(m * (190 + fl * m * 14), -630, 40, 30, '#ff9d9d', 0, 'opacity=".6"')).join('')
        + E(0, -560, 80 + sin(q * 40) * 6, 60, '#bfe9ff', 6) + E(0, -560, 44, 34, '#fff', 0) }), c);
      return full(mist(c.T, 540, 500, .8) + G(540 + sin(t * 80) * 10, 2760 + cos(t * 66) * 8, 2.6, sin(t * 50) * 2, o) + G(0, 0, 1, 0, jet(540, 2100, 540, 1320, c.T).replace(/opacity=".9"/g, 'opacity=".55"')) + flakes(540, 1200, c.T, 16) + mist(c.T, 540, 1300, .6), '#bfe6dc') + speedLines(c.T, '#fff', 18); }
    const late = t >= tC, Ls = SET.dentist(c.T, { angle: 'side', time: 'morning', clock: '10:10', recline: .45, tray: 0, fg: 0,
      who: OY(q => ({ sit: 1, bodyExtra: bib(), expr: 'scream', talk: say, shiver: 2.2, armL: [240, -500 + sin(q * 40) * 40, 320, -600 + sin(q * 44) * 70], armR: [240, -500 + cos(q * 40) * 40, 320, -600 + cos(q * 47) * 70], handL: 'open', handR: 'open', footL: [0, -70 * abs(sin(q * 20))], footR: [0, -70 * abs(cos(q * 20))], sq: 1 + sin(q * 50) * .03 }), c) });
    const hx = Ls.at.head[0] + 40, hy = Ls.at.head[1] + 80;
    Ls.add(G(930, 1700, 1, 0, PL({ rain: 1, hood: 1, hairs: 3, visor: 1, spots: late ? 9 : Math.floor(t * 5) }, q => ({ expr: 'neutral', turn: -.7, look: [-12, 2], lean: 3, mirror: 0, armL: [200, -440, 150, -500], itemL: G(0, 0, 1, 0, G(30, 10, .62, 4 + sin(q * 70) * 1.5, gunL)), handL: 'fist', armR: late ? 'hip' : [200, -430, 60, -440], footL: [-30, 0], footR: [20, 0], sq: 1 + sin(q * 60) * .006 }), c)));
    Ls.add(jet(930 - 250, 1700 - 500, hx, hy, c.T) + flakes(hx, hy - 40, c.T, late ? 12 : 8) + (late ? G(700, 760, 1, 0, ['#ff5d5d', '#ffd23f', '#9be564', '#7fd8ff'].map((col, i) => `<path d="M-260,0 A260,260 0 0 1 260,0" fill="none" stroke="${col}" stroke-width="16" opacity="${f(.55 * seg(t, tC, tC + .4))}" transform="scale(${f(1 - i * .07)})"/>`).join('')) : ''), 'front');
    Ls.add(mist(c.T, 600, 900, late ? .9 : .5), 'light');
    return shot(c, late ? [[tC, 600, 960, 1.0], [c.d, 610, 950, 1.06]] : [[0, 590, 980, 1.08], [tB, 580, 990, 1.14]], Ls, { shake: [0, 3, late ? 6 : 14], grade: late ? 0 : '#9fb6c9', free: 1 }); };

  // =====================================================================================================
  // TV: next door. Mister Biscuit, the remote from March, the fishing channel at full volume
  const tvS = c => { const t = c.t, wT = c.w('turns'), E0 = c.end, p2 = E0 + .12, tP = E0 + .46, vol = seg(t, p2, p2 + .5), fish = t > wT + .04;
    const Ls = SET.waitingRoom(c.T, { angle: 'seats', time: 'morning', clock: '10:10', serving: 0, drill: 1, fg: 0 }), FL = 1340, fd = t - tP, land = .34;
    // the TV on the wall
    const TV = [440, 560, 300, 200], scr = `<clipPath id="wtv"><rect x="${TV[0] + 14}" y="${TV[1] + 14}" width="${TV[2] - 28}" height="${TV[3] - 28}" rx="8"/></clipPath><g clip-path="url(#wtv)">`
      + (fish ? R(TV[0], TV[1], TV[2], TV[3], 0, '#2f8fb8', 0) + [0, 1, 2].map(i => { const k = ((c.T * (.16 + i * .05) + i * .37) % 1), fx = TV[0] - 40 + k * (TV[2] + 80), fy = TV[1] + 50 + i * 46 + sin(c.T * 2 + i) * 8; return G(fx, fy, .45 + i * .1, 0, E(0, 0, 44, 24, ['#ffb347', '#ffd23f', '#ff8fc7'][i], 5) + P('M-40,0 l-34,-24 v48Z', ['#ffb347', '#ffd23f', '#ff8fc7'][i], 5) + C(22, -6, 5, S, 0)); }).join('') + L(`M${TV[0] + 230},${TV[1]} q-30,80 10,${f(120 + sin(c.T * 3) * 10)}`, '#fff', 4) + (t < wT + .3 ? `<rect x="${TV[0]}" y="${TV[1]}" width="${TV[2]}" height="${TV[3]}" fill="#fff" opacity="${f(1 - seg(t, wT + .04, wT + .3))}"/>` : '')
        : R(TV[0], TV[1], TV[2], TV[3], 0, '#3a4a6a', 0) + R(TV[0] + 30, TV[1] + 40, 110, 90, 8, '#8fa3c9', 0) + L(`M${TV[0] + 160},${TV[1] + 60} h100 M${TV[0] + 160},${TV[1] + 90} h80 M${TV[0] + 160},${TV[1] + 120} h90`, '#cfd3e6', 10) + R(TV[0], TV[1] + 150, TV[2], 40, 0, '#e0352f', 0))
      + (vol > 0 ? R(TV[0] + 30, TV[1] + 132, 240, 40, 8, 'rgba(21,19,31,.85)', 0) + Array.from({ length: 10 }, (_, i) => R(TV[0] + 42 + i * 22, TV[1] + 142, 16, 20, 3, i < Math.round(vol * 10) ? (i > 7 ? '#ff5d5d' : '#9be564') : '#47435f', 0)).join('') : '') + '</g>';
    Ls.add(R(TV[0], TV[1], TV[2], TV[3], 16, '#2c2a3a', 8) + scr + (vol > 0 ? [0, 1, 2].map(i => L(`M${TV[0] - 20 - i * 26},${TV[1] + 50} q-${14 + i * 6},50 0,100`, S, 6, `opacity="${f(vol * abs(sin(t * 18 + i)))}"`) + L(`M${TV[0] + TV[2] + 20 + i * 26},${TV[1] + 50} q${14 + i * 6},50 0,100`, S, 6, `opacity="${f(vol * abs(sin(t * 18 + i)))}"`)).join('') : ''), 'bg');
    // the SMILE! poster drops off the wall (and shows what it was hiding)
    const py = fd < 0 ? 500 : min(FL - 150, 500 + fd * fd * 7400), pr = fd < 0 ? -2 + sin(t * 40) * vol * 1.5 : fd < land ? -2 - fd * 60 : -22;
    Ls.add(G(250, py + (fd > land ? 60 : 0), 1, pr, R(-136, -176, 272, 352, 8, '#fff', 7) + tooth(0, -10, 1.1) + T('SMILE!', 0, 136, 56, '#3d8c86', { font: 'fun', sw: 0 })), fd > 0 ? 'front' : 'bg');
    // the door to the surgery: flashes, shakes, leaks
    Ls.add(`<rect x="818" y="430" width="164" height="330" rx="8" fill="#fff" opacity="${f(.35 + .5 * abs(sin(t * 23)) * (sin(t * 7) > -.3 ? 1 : .2))}"/>` + flakes(900, 600, c.T, 3).replace(/width="26" height="18"/g, 'width="14" height="10"') + E(880, FL + 14, 60 + t * 44, 10 + t * 5, '#bfe9ff', 5, 'opacity=".85"') + E(860 + t * 10, FL + 12, 20 + t * 10, 4, '#fff', 0, 'opacity=".7"'), 'mid');
    // Mister Biscuit, like any other patient
    const press = bmp(t, wT - .06, wT + .12) + (t > p2 - .06 ? eo(seg(t, p2 - .06, p2 + .04)) : 0);
    Ls.add(G(600, 1160, .78, 0, cat(q => ({ expr: q > E0 + .78 && q < E0 + .95 ? 'judge' : 'side', look: q > E0 + .78 && q < E0 + .95 ? [0, 2] : [7, -7], paw: 'up', tilt: -3 - press * 5, item: G(0, 0, 1, 52 - press * 10, remote(0, 30, .7, 0) + L('M-10,-40 l-8,-14 M4,-50 l2,-16 M14,-36 l10,-10', '#e8742a', 4)), ...A.earTwitch(q, .3, { side: 1 }), ...A.earTwitch(q, tP + land, { side: -1 }), ...A.tailFlick(q, wT + .1), ...A.tailFlick(q, E0 + .8) }), c)));
    return shot(c, [[0, 540, 960, 1.0], [wT, 530, 930, 1.12], [c.d, 520, 900, 1.28]], Ls, { shake: [0, 4, 3] }); };

  // =====================================================================================================
  // WHITE: one hour later. The first mirror to survive him. 8 -> 19 %
  const handMirror = (r = 0, beam = 0) => G(0, 0, 1, r, L('M0,20 V200', S, 34) + L('M0,20 V200', '#ff8fc7', 20) + C(0, -90, 124, '#ff8fc7', 9) + C(0, -90, 100, '#dff4ff', 7) + L('M-56,-130 q24,-36 60,-44', '#fff', 12) + (beam ? C(0, -90, 100, '#fff', 0, `opacity="${f(beam)}"`) : ''));
  const drips = (t, xs, y0, y1) => xs.map((x, i) => { const k = (t * (.5 + rnd(i) * .4) + rnd(i + 7)) % 1; return E(x, lerp(y0, y1, k * k), 7, 11, '#bfe9ff', 4, `opacity="${f(1 - k)}"`); }).join('');
  const white = c => { const t = c.t, wSm = c.w('smile'), wWh = c.w('white'), wDoc = c.w('Doctor'), wSun = c.w('sunglasses'), wGl = c.w('Glow-up'), wN = c.w('nineteen'), wPc = c.w('percent'), E0 = c.end, tB = wSm - .22, tC = wDoc - .1, tD = wGl - .1, tE = wPc - .05;
    if (t < tB) { const k = eio(seg(t, .08, .78));                // the clock wipe: 10:10 -> 11:10
      const ticks = Array.from({ length: 12 }, (_, i) => G(540, 860, 1, i * 30, L('M0,-330 V' + (i % 3 ? -296 : -270), S, i % 3 ? 12 : 20))).join('');
      return full(`<rect y="1300" width="${W}" height="700" fill="#a9ddd2"/>` + L('M0,1300 H1080', S, 10) + drips(c.T, [120, 260, 830, 960, 420], 200, 1300) + G(0, 0, 1, 0, C(540, 884, 380, 'rgba(0,0,0,.18)', 0) + C(540, 860, 380, '#fff', 16) + ticks + G(540, 860, 1, 60 + k * 360, L('M0,40 V-290', '#e0352f', 18)) + G(540, 860, 1, 305 + k * 30, L('M0,0 V-190', S, 28)) + C(540, 860, 24, S, 0))
        + drips(c.T + 3, [300, 540, 760], 1250, 1900), '#cdeee6') + `<rect width="${W}" height="${H}" fill="#fff" opacity="${f(1 - seg(t, 0, .2))}"/>`; }
    const Ls = surgery(c, { clock: '11:10' }), OX = 330, PX = 800;
    Ls.add(drips(c.T, [90, 240, 420, 610, 760, 940, 1180, 1400], 300, 1330), 'mid'); Ls.add(wallStuff(1110, c.T, 1), 'bg');
    Ls.add(E(520, 1720, 300, 30, '#bfe9ff', 5, 'opacity=".7"') + E(900, 1760, 200, 22, '#bfe9ff', 5, 'opacity=".7"'), 'mid');
    const P = (fn, st = {}) => PL({ rain: 1, hood: 1, dand: 1, spots: 9, ...st }, fn, c);
    if (t < tC) {                                              // CU: the mouth opens and white light pours out
      const open = sm(t, wWh - .3, wWh - .05), fl = bmp(t, wWh - .15, wWh + .5);
      Ls.add(SET.dentChair(OX, 1700, 1, { who: (open > .5 ? OW : OY)(q => ({ sit: 1, bodyExtra: bib(), ...act(q, [[tB, 'shut'], [wWh - .3, 'grin', .2]]), sweat: 1, look: [10, 0], armL: 'grip', armR: 'grip', shrug: 12, headExtra: drips(c.T, [-120, -40, 60, 130], -860, -500) }), c) }));
      Ls.add(G(OX + 330, 1700 - 560 + sin(t * 3) * 4, 1, 0, L('M40,60 L800,200', S, 120) + L('M40,60 L800,200', RAIN, 104) + E(30, 60, 60, 54, '#b97a56', 9) + G(0, -20, .95, -8, handMirror(0, open * .8))), 'front');
      if (open > 0) Ls.add(G(OX, 1700 - 60 - 610, 1, 0, `<circle r="${f(200 + open * 500 + fl * 300)}" fill="url(#glowW)" opacity="${f(open * .9)}"/>` + Array.from({ length: 10 }, (_, i) => G(0, 0, 1, i * 36 + c.T * 30, L(`M0,-90 V${f(-260 - open * 260 - rnd(i) * 120)}`, '#fff', 14, `opacity="${f(.75 * open)}"`))).join('')), 'light');
      return shot(c, [[tB, OX + 60, 1010, 1.75], [wWh - .2, OX + 70, 1010, 1.9], [tC, OX + 80, 1005, 1.98]], Ls, { dof: 0 }) + `<rect width="${W}" height="${H}" fill="#fff" opacity="${f(fl * .8)}"/>`; }
    if (t < tD) {                                              // reverse: sunglasses over the goggles; the mirror throws the beam on the kitten
      const sg = spring(t - wSun + .05, 24, 9), on = t > wSun - .05, ba = K(t, [[tC, -30], [wSun, -8], [tD, 18]]);
      Ls.add(G(PX + 300, 1700, 1, 0, P(q => ({ expr: 'neutral', turn: .25, look: [10, -2], shades: on ? 1 : 0, tilt: 3,
        armR: AK(q, [[tC, 'down'], [wSun - .4, 'down'], [wSun - .08, 'specs'], [wSun + .25, 'specs'], [wSun + .5, 'hip']]), itemR: q > wSun - .42 && !on ? sunglasses(0, 0, .8, 20) : '', handR: 'fist',
        armL: [236, -500, 330, -560], itemL: handMirror(160 + ba * .4, .7), handL: 'fist', sq: 1 - .02 * ring2(q - wSun, 26, 9) }), {})));
      const mx = PX + 300 - 330 - 40, my = 1700 - 560 - 50, kx = 1210, ky = 780;
      Ls.add(`<path d="M${mx - 40},${my - 60} L${f(kx - 190 + ba * 6)},${ky - 220} L${f(kx + 190 + ba * 6)},${ky + 200} L${mx + 40},${my + 40}Z" fill="#fff" opacity=".42"/>`, 'light');
      Ls.add(`<path d="M${mx - 60},${my - 40} L-200,${f(700 + ba * 4)} L-200,${f(1100 + ba * 4)} L${mx - 60},${my + 60}Z" fill="#fff" opacity=".6"/>`, 'light');
      Ls.add(sparkles(c.T, kx + ba * 6, ky, 170, 5, '#fff'), 'light');
      return shot(c, [[tC, PX + 260, 1040, 1.3], [tD, PX + 300, 1030, 1.42]], Ls, { free: 1, dof: 0, shake: [wSun - .05, .2, 5] }) + (on && sg < 3 && t < wSun + .25 ? `<rect width="${W}" height="${H}" fill="#fff" opacity="${f(.25 * (1 - seg(t, wSun - .05, wSun + .25)))}"/>` : ''); }
    if (t < tE) {                                              // he sees it: dazzled, then happy tears
      Ls.add(SET.dentChair(OX, 1700, 1, { who: OW(q => ({ sit: 1, bodyExtra: bib(), ...act(q, [[tD, 'dazzled'], [wN + .1, 'crying']]), mouth: q > wN + .1 ? 'grin' : undefined, look: [9, 2], headExtra: drips(c.T, [-120, 60], -860, -500),
        armL: AK(q, [[tD, 'grip'], [wN, 'cheek']]), armR: AK(q, [[tD, 'grip'], [wN + .08, 'cheek']]), tip: 1, hop: -14 * abs(sin(q * 9)) * seg(q, wN, wN + .3) }), c) }));
      Ls.add(G(OX + 320, 1700 - 540 + sin(t * 3) * 4, 1, 0, L('M40,60 L800,200', S, 120) + L('M40,60 L800,200', RAIN, 104) + E(30, 60, 60, 54, '#b97a56', 9) + G(0, -20, .95, -8, handMirror(0, .5))), 'front');
      Ls.add(sparkles(c.T, OX, 1700 - 60 - 610, 150, 4, '#fff'), 'light');
      return shot(c, [[tD, OX + 70, 1000, 1.6], [tE, OX + 60, 1000, 1.72]], Ls, { dof: 0 }); }
    // the hug, two pats (exactly two), and he runs out without the cape. In the doorway, Mister Biscuit covers his eyes
    const tH = tE + .1, p1 = E0 + .3, p2 = E0 + .58, tR = E0 + .72, HX = PX - 196, run = t > tR;
    Ls.add(R(-330, 420, 330, 920, 0, '#f1d9b5', 8) + L('M-330,420 H0 V1340', S, 26) + L('M-330,420 H0 V1340', '#8a5e3c', 14), 'bg');
    Ls.add(G(-150, 1420, .62, 0, cat(q => ({ expr: 'side', paw: q > tH + .2 ? 'eyes' : undefined, ...A.earTwitch(q, tH + .1, { side: 1 }), ...A.tailFlick(q, p2) }), c)), 'mid');
    Ls.add(SET.dentChair(OX - 60, 1700, 1, {}) + G(OX - 60, 1700 - 300, 1, 4, G(0, 430, [1, .9], 0, bib(1.05))) + drips(c.T, [OX - 180, OX - 40, OX + 70], 1480, 1700));
    const ox = run ? lerp(HX, -420, eo(seg(t, tR, tR + .5)) * 0 + seg(t, tR, tR + .42)) : lerp(OX + 80, HX, eo(seg(t, tH, tH + .28)));
    Ls.add(G(ox, 1700, 1, 0, OW(q => run ? ({ expr: 'ecstatic', run: (q - tR) * 22, wk: 1, turn: -1, lean: -8, armL: 'pump', armR: 'pump' }) : ({ expr: 'crying', mouth: 'grin', turn: .7, lean: 9 * sm(q, tH + .1, tH + .3), run: q < tH + .28 ? (q - tH) * 20 : undefined, wk: q < tH + .28 ? 1 : 0,
      armL: 'hug', armR: AK(q, [[tH, 'out'], [tH + .3, 'hug']]), tilt: 12 * sm(q, tH + .2, tH + .35), sq: 1 - .05 * (bmp(q, p1, p1 + .14) + bmp(q, p2, p2 + .14)), headY: 8 * (bmp(q, p1, p1 + .14) + bmp(q, p2, p2 + .14)) }), c)), run ? 'front' : 'act');
    Ls.add(G(PX, 1700, 1, 0, P(q => ({ expr: 'neutral', shades: 1, look: [0, 0], lean: -3 * sm(q, tH + .2, tH + .4) * (run ? 0 : 1), sq: 1 - .03 * ring2(q - tH - .28, 22, 8),
      armL: AK(q, [[tH, 'down'], [p1 - .16, [240, -560, 300, -760]], [p1, [236, -540, 196, -690], eo], [p1 + .12, [240, -560, 300, -760]], [p2, [236, -540, 196, -690], eo], [p2 + .12, [240, -560, 300, -760]], [tR + .1, 'down']]), handL: 'flat', armR: 'down', itemR: handMirror(180) }), {})), 'front');
    return shot(c, [[tE, 500, 1010, 1.08], [tR, 500, 1000, 1.12], [c.d, 330, 1010, 1.0]], Ls, { free: 1, dof: 0 }); };

  const stub = c => SET.dentist(c.T, { angle: 'chair' }).flat();
  window.ART = { hook, voted, yellow, popcorn: popcornS, washer: washerS, scream, tv: tvS, white, cafe: stub, works: stub, lean: stub, faint: stub, fly: stub, shadow: stub, chad: stub, squeal: stub,
    choice: stub, optA: stub, optB: stub, outro: stub };
})();
