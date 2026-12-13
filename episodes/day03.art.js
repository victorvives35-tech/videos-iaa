// Day 3 "The Smile": drawings. One function per scene id of day03.script.js; frame(t) is a pure function of time.
(() => {
  const A = ACT, PI = Math.PI, sin = Math.sin, cos = Math.cos, abs = Math.abs, max = Math.max, min = Math.min;
  const seg = (t, a, b) => clamp((t - a) / (b - a)), sm = (t, a, b) => eio(seg(t, a, b)), bmp = (t, a, b) => t <= a || t >= b ? 0 : sin(PI * (t - a) / (b - a));
  const ring2 = (d, w = 24, z = 8) => d <= 0 ? 0 : Math.exp(-d * z) * sin(d * w);                  // decaying wobble after an impact
  const spring = (d, w = 20, z = 9) => d <= 0 ? 0 : 1 - Math.exp(-d * z) * cos(d * w);             // step with overshoot and settle
  const sub = (c, t0) => ({ ...c, t: c.t - t0 });                                                // scene context of a shot that starts at t0
  const f = v => (+v).toFixed(1);
  const full = (svg, col) => `<rect width="${W}" height="${H}" fill="${col}"/>` + svg;
  // Over-the-shoulder and insert shots crop a secondary face on purpose. A scene names those characters in `_ots` ('o' Otis, 'z' Zoe, 'c' Chad) for the
  // frames where it happens; their head then carries no data-qc="face" tag, so lint keeps checking only the faces the shot is about.
  let _ots = '';
  const offQC = (s, k) => _ots.includes(k) ? s.replace(/data-qc="face"/g, 'data-ots="1"') : s;
  const pearl = RIG.actor(PEARL), zoe0 = RIG.actor(ZOE), chad0 = RIG.actor(CHAD), zoe = (fn, c) => offQC(zoe0(fn, c), 'z'), chad = (fn, c) => offQC(chad0(fn, c), 'c');
  const OY = (fn, c) => O2(RIG.merge({ stink: 0 }, fn), c);          // Otis until the wash: short hair, yellow teeth
  const OW = (fn, c) => offQC(O3(RIG.merge({ stink: 0 }, fn), c), 'o');          // Otis from `white` on: white teeth, forever (stink lines are drawn where the story needs them)

  // ---------------- props ----------------
  const YEL = '#e3c84a';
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
  // ---------------- wall dressing (bible: diplomas hung with a spirit level, the kitten poster, the jar shelf) ----------------
  const jar = (x, y, label, fill = '', s = 1) => G(x, y, s, 0, R(-44, -112, 88, 112, 14, 'rgba(223,244,255,.9)', 6) + fill + R(-36, -128, 72, 22, 6, '#cfd3e6', 5) + R(-36, -70, 72, 36, 4, '#fff', 4) + T(label, 0, -44, 19, S, { sw: 0, maxW: 64 }) + L('M-30,-100 v20', 'rgba(255,255,255,.9)', 6));
  const wallStuff = (x, t, summer = 0) => G(x, 0, 1, 0,
    [0, 1, 2].map(i => G(i * 210, 420, 1, 0, R(-84, -64, 168, 128, 6, '#8a5e3c', 7) + R(-70, -50, 140, 100, 3, '#fff8e8', 4) + L('M-46,-24 h92 M-46,0 h92 M-46,24 h50', '#b9a36a', 5) + C(44, 26, 13, '#e0352f', 3))).join('')
    + G(210, 338, 1, 0, R(-60, -12, 120, 20, 6, '#ffd23f', 5) + R(-16, -8, 32, 12, 4, '#dff4ff', 3) + C(sin(t * 1.3) * 2, -2, 4, '#9be564', 2))
    + G(100, 760, 1, -1.5, R(-130, -170, 260, 340, 8, '#fff', 7) + R(-112, -152, 224, 230, 4, '#ffd9e8', 0) + G(0, 60, .62, 0, cat({ expr: 'happy', life: 0 }, 0)) + T('FLOSS', 0, 140, 58, '#3d8c86', { font: 'fun', sw: 0 }))
    + G(470, 800, 1, 0, R(-190, 0, 380, 22, 6, '#8a5e3c', 7) + L('M-150,22 l-20,60 M150,22 l20,60', S, 8) + jar(-130, 0, '2019', C(0, -26, 16, '#8a6a4a', 4)) + jar(-36, 0, 'GUM', E(0, -22, 26, 14, '#ff8fc7', 4)) + jar(58, 0, '???', P('M-16,-12 l14,-22 l16,20Z', '#9be564', 4)) + (summer ? jar(150, 0, 'SUMMER', popcorn(0, -22, .42)) : '')));
  const gunHeld = (q, on = 0) => G(-60, 10, .62, -8 + (on ? sin(q * 70) * 1.5 : 0), gun);
  const jet = (x0, y0, x1, y1, t) => { let s = ''; for (let i = 0; i < 5; i++) { const o2 = (i - 2) * 14, w = sin(t * 60 + i * 2) * 8; s += L(`M${x0},${y0 + o2 * .3} Q${(x0 + x1) / 2},${f((y0 + y1) / 2 + o2 + w)} ${x1},${f(y1 + o2 * 1.6)}`, i % 2 ? '#fff' : '#bfe9ff', 26 - abs(i - 2) * 6, 'opacity=".9"'); }
    for (let i = 0; i < 14; i++) { const k = (t * 3 + rnd(i)) % 1, a = -2.4 + rnd(i + 5) * 4.8; s += C(x1 + cos(a) * k * 300 * (cos(a) > 0 ? .5 : 1), y1 + sin(a) * k * 260, 16 - k * 10, i % 3 ? '#fff' : '#bfe9ff', 0, `opacity="${f(1 - k)}"`); } return s; };
  const flakes = (x, y, t, n = 12) => Array.from({ length: n }, (_, i) => { const k = (t * 1.7 + rnd(i + 20)) % 1, a = -2.6 + rnd(i) * 2.2; return `<rect x="${f(x + cos(a) * k * 520)}" y="${f(y + sin(a) * k * 330 + k * k * 260)}" width="26" height="18" rx="5" fill="${YEL}" stroke="${S}" stroke-width="5" transform="rotate(${f(k * 500 + i * 50)} ${f(x + cos(a) * k * 520)} ${f(y + sin(a) * k * 330 + k * k * 260)})" opacity="${f(1 - k * k)}"/>`; }).join('');
  const mist = (t, x, y, o = .5) => [0, 1, 2, 3, 4, 5].map(i => E(x + (i - 2.5) * 170 + sin(t * .8 + i) * 40, y + cos(t * .6 + i * 2) * 40 + (i % 2) * 80, 230, 120, '#fff', 0, `opacity="${f(o * (.35 + .2 * sin(t * 1.3 + i)))}"`)).join('');
  const handMirror = (r = 0, beam = 0) => G(0, 0, 1, r, L('M0,20 V200', S, 34) + L('M0,20 V200', '#ff8fc7', 20) + C(0, -90, 124, '#ff8fc7', 9) + C(0, -90, 100, '#dff4ff', 7) + L('M-56,-130 q24,-36 60,-44', '#fff', 12) + (beam ? C(0, -90, 100, '#fff', 0, `opacity="${f(beam)}"`) : ''));
  const drips = (t, xs, y0, y1) => xs.map((x, i) => { const k = (t * (.5 + rnd(i) * .4) + rnd(i + 7)) % 1; return E(x, lerp(y0, y1, k * k), 7, 11, '#bfe9ff', 4, `opacity="${f(1 - k)}"`); }).join('');

  // =====================================================================================================
  // HOOK (cold open, no narrator for 1.4 s): the jet and the cheeks -> the calm of Doctor Pearl -> "You voted TEETH."
  const cheeks = (c, k = 1) => { const t = c.t, fl = sin(t * 46), o = OY(q => ({ expr: 'scream', life: 0, bodyExtra: bib(), blush: 1, look: [sin(q * 31) * 5, cos(q * 27) * 4], sq: 1 + sin(q * 50) * .02, shiver: 2, tears: 1,
      headExtra: [-1, 1].map(m => E(m * (176 + fl * m * 14 + 20), -640 + cos(q * 46 + m) * 12, 74 + fl * m * 16, 96 - fl * m * 14, '#f3c7a1', 7) + E(m * (190 + fl * m * 14), -630, 40, 30, '#ff9d9d', 0, 'opacity=".6"')).join('')
        + E(0, -560, 80 + sin(q * 40) * 6, 60, '#bfe9ff', 6) + E(0, -560, 44, 34, '#fff', 0) }), c);
    return full(mist(c.T, 540, 400, .8) + G(540 + sin(t * 80) * 10, 2800 * k + cos(t * 66) * 8 - (k - 1) * 900, 2.6 * k, sin(t * 50) * 2, o) + G(0, 0, 1, 0, jet(540, 2100, 540, 1340, c.T).replace(/opacity=".9"/g, 'opacity=".55"')) + flakes(540, 1200, c.T, 18) + mist(c.T, 540, 1400, .6), '#bfe6dc') + speedLines(c.T, '#fff', 18); };
  const hook = c => { const t = c.t, wY = c.w('You'), wT = c.w('TEETH'), E0 = c.end, tB = .74, tC = wY - .12, say = c.say('yell');
    if (t < tB) return cheeks(c, 1 + .06 * eo(t / tB));                    // frame 1: the cheeks
    if (t < tC) {                                                           // profile: she could be watering a plant
      const Ls = SET.dentist(c.T, { angle: 'side', time: 'morning', clock: '10:10', recline: .45, tray: 0, fg: 0,
        who: OY(q => ({ sit: 1, bodyExtra: bib(), expr: 'scream', talk: say, shiver: 2.2, armL: [240, -500 + sin(q * 40) * 40, 320, -600 + sin(q * 44) * 70], armR: [240, -500 + cos(q * 40) * 40, 320, -600 + cos(q * 47) * 70], handL: 'open', handR: 'open', footL: [0, -70 * abs(sin(q * 20))], footR: [0, -70 * abs(cos(q * 20))], sq: 1 + sin(q * 50) * .03 }), c) });
      const hx = Ls.at.head[0] + 40, hy = Ls.at.head[1] + 80;
      Ls.add(wallStuff(1180, c.T), 'bg');
      Ls.add(G(930, 1700, 1, 0, PL({ rain: 1, hood: 1, hairs: 0, visor: 1, spots: Math.floor((t - tB) * 9) }, q => ({ expr: 'neutral', turn: -.7, look: [-12, 2], lean: 3 + sin(q * 2.2) * 1.2, armL: [200, -440, 150, -500], itemL: G(0, 0, 1, 0, G(30, 10, .62, 4 + sin(q * 70) * 1.5, gunL)), handL: 'fist',
        armR: AK(q, [[tB, [200, -430, 60, -440]], [tB + .3, 'hip']]), footL: [-30, 0], footR: [20, 0], sq: 1 + sin(q * 60) * .006, nod: 3 * bmp(q, tB + .35, tB + .6) }), c)));
      Ls.add(jet(930 - 250, 1700 - 500, hx, hy, c.T) + flakes(hx, hy - 40, c.T, 12) + G(700, 760, 1, 0, ['#ff5d5d', '#ffd23f', '#9be564', '#7fd8ff'].map((col, i) => `<path d="M-260,0 A260,260 0 0 1 260,0" fill="none" stroke="${col}" stroke-width="16" opacity="${f(.5 * seg(t, tB + .1, tB + .5))}" transform="scale(${f(1 - i * .07)})"/>`).join('')), 'front');
      Ls.add(mist(c.T, 600, 900, .7), 'light');
      return shot(c, [[tB, 700, 1010, 1.2, 'eo'], [tC, 680, 990, 1.1]], Ls, { shake: [tB, 3, 9], free: 1 }); }
    // low-angle hero, from the chair: the face that never changes. One hair leaves the bun.
    const Ls = SET.dentist(c.T, { angle: 'pov', time: 'morning' }), tH = E0 + .1, fk = t - tC;
    Ls.add(G(600, 2250, 1.55, 3, PL({ rain: 1, hood: 1, hairs: t > tH - .02 ? 1 : 0, tS: tH, visor: 1, spots: 9 }, q => ({ expr: 'neutral', look: [-3, 9], lean: -3 + sin(q * 2) * .8, blink: bmp(q, wT + .2, wT + .5),
      armR: [200, -430, 96, -470], itemR: gunHeld(q, 1), handR: 'fist', armL: [190, -400, 40, -400], sq: 1 + sin(q * 60) * .005, 'brow+p': -7 * sm(q, wT, wT + .2) }), c)));
    Ls.add(L(`M-200,${f(2050 + sin(t * 4) * 6)} Q200,2300 430,2060`, S, 44) + L(`M-200,${f(2050 + sin(t * 4) * 6)} Q200,2300 430,2060`, '#3d8c86', 28), 'mid');
    // the jet leaves toward the lens; flakes come back at her visor
    const pic = shot(c, [[tC, 560, 1420, 1.0, 'eo'], [tC + .35, 575, 1290, 1.32], [c.d, 585, 1262, 1.42]], Ls, { rot: -5, free: 1, shake: [tC, 3, 5], dof: 0 });
    const spat = Array.from({ length: 7 }, (_, i) => { const t0 = .1 + i * .19, d = fk - t0; if (d < 0) return ''; const x = 300 + rnd(i + 4) * 520, y = 520 + rnd(i + 11) * 560; return G(x, y + d * d * 60, min(1, d / .06) * (1.1 + rnd(i) * .6), rnd(i) * 90, P('M-30,-10 q10,-30 30,-16 q26,-18 30,12 q22,16 0,32 q-6,28 -30,14 q-28,14 -32,-14 q-20,-14 2,-28Z', YEL, 7) + E(-6, -4, 9, 6, 'rgba(255,255,255,.5)', 0)); }).join('');
    return pic + G(0, 0, 1, 0, jet(700, 1500, 380, 2100, c.T)) + spat + mist(c.T, 540, 1700, .7); };

  // =====================================================================================================
  // TV: next door, the same second. Mister Biscuit, the remote from March, the fishing channel at full volume
  const tvS = c => { const t = c.t, wT = c.w('turns'), E0 = c.end, p2 = E0 + .06, tP = E0 + .5, vol = seg(t, p2, p2 + .4), fish = t > wT + .04;
    const Ls = SET.waitingRoom(c.T, { angle: 'seats', time: 'morning', clock: '10:10', serving: 0, drill: 1, fg: 0 }), FL = 1340, fd = t - tP, land = .3;
    const TV = [300, 520, 300, 200], scr = `<clipPath id="wtv"><rect x="${TV[0] + 14}" y="${TV[1] + 14}" width="${TV[2] - 28}" height="${TV[3] - 28}" rx="8"/></clipPath><g clip-path="url(#wtv)">`
      + (fish ? R(TV[0], TV[1], TV[2], TV[3], 0, '#2f8fb8', 0) + [0, 1, 2].map(i => { const k = ((c.T * (.16 + i * .05) + i * .37) % 1), fx = TV[0] - 40 + k * (TV[2] + 80), fy = TV[1] + 50 + i * 46 + sin(c.T * 2 + i) * 8; return G(fx, fy, .45 + i * .1, 0, E(0, 0, 44, 24, ['#ffb347', '#ffd23f', '#ff8fc7'][i], 5) + P('M-40,0 l-34,-24 v48Z', ['#ffb347', '#ffd23f', '#ff8fc7'][i], 5) + C(22, -6, 5, S, 0)); }).join('') + L(`M${TV[0] + 230},${TV[1]} q-30,80 10,${f(120 + sin(c.T * 3) * 10)}`, '#fff', 4) + (t < wT + .3 ? `<rect x="${TV[0]}" y="${TV[1]}" width="${TV[2]}" height="${TV[3]}" fill="#fff" opacity="${f(1 - seg(t, wT + .04, wT + .3))}"/>` : '')
        : R(TV[0], TV[1], TV[2], TV[3], 0, '#3a4a6a', 0) + R(TV[0] + 30, TV[1] + 40, 110, 90, 8, '#8fa3c9', 0) + L(`M${TV[0] + 160},${TV[1] + 60} h100 M${TV[0] + 160},${TV[1] + 90} h80 M${TV[0] + 160},${TV[1] + 120} h90`, '#cfd3e6', 10) + R(TV[0], TV[1] + 150, TV[2], 40, 0, '#e0352f', 0))
      + (vol > 0 ? R(TV[0] + 30, TV[1] + 132, 240, 40, 8, 'rgba(21,19,31,.85)', 0) + Array.from({ length: 10 }, (_, i) => R(TV[0] + 42 + i * 22, TV[1] + 142, 16, 20, 3, i < Math.round(vol * 10) ? (i > 7 ? '#ff5d5d' : '#9be564') : '#47435f', 0)).join('') : '') + '</g>';
    Ls.add(R(TV[0], TV[1], TV[2], TV[3], 16, '#2c2a3a', 8) + scr + (vol > 0 ? [0, 1, 2].map(i => L(`M${TV[0] - 20 - i * 26},${TV[1] + 50} q-${14 + i * 6},50 0,100`, S, 6, `opacity="${f(vol * abs(sin(t * 18 + i)))}"`) + L(`M${TV[0] + TV[2] + 20 + i * 26},${TV[1] + 50} q${14 + i * 6},50 0,100`, S, 6, `opacity="${f(vol * abs(sin(t * 18 + i)))}"`)).join('') : ''), 'bg');
    const py = fd < 0 ? 600 : min(FL - 190, 600 + fd * fd * 7400), pr = fd < 0 ? -2 + sin(t * 40) * (.6 + vol) * 1.5 : fd < land ? -2 - fd * 60 : -22;
    Ls.add(G(130, py + (fd > land ? 30 : 0), .8, pr, R(-136, -176, 272, 352, 8, '#fff', 7) + tooth(0, -10, 1.1) + T('SMILE!', 0, 136, 56, '#3d8c86', { font: 'fun', sw: 0 })), fd > 0 ? 'front' : 'bg');
    Ls.add(`<rect x="818" y="430" width="164" height="330" rx="8" fill="#fff" opacity="${f(.35 + .5 * abs(sin(t * 23)) * (sin(t * 7) > -.3 ? 1 : .2))}"/>` + flakes(900, 600, c.T, 3).replace(/width="26" height="18"/g, 'width="14" height="10"') + E(880, FL + 14, 60 + t * 60, 10 + t * 6, '#bfe9ff', 5, 'opacity=".85"') + E(860 + t * 10, FL + 12, 20 + t * 10, 4, '#fff', 0, 'opacity=".7"'), 'mid');
    const press = bmp(t, wT - .06, wT + .12) + (t > p2 - .06 ? eo(seg(t, p2 - .06, p2 + .04)) : 0), lk = t > tP + land + .05;
    Ls.add(G(600, 1160, .78, 0, cat(q => ({ expr: lk ? 'judge' : q < .5 ? 'shock' : 'side', look: lk ? [0, 2] : q < wT - .2 ? [9, -2] : [-7, -8], paw: 'up', tilt: -3 - press * 6 + 5 * bmp(q, .05, .4), hop: -16 * bmp(q, .04, .3),
      item: G(0, 0, 1, 52 - press * 12, remote(0, 30, .7, 0) + L('M-10,-40 l-8,-14 M4,-50 l2,-16 M14,-36 l10,-10', '#e8742a', 4)), ...A.earTwitch(q, .1, { side: 1 }), ...A.earTwitch(q, tP + land, { side: -1 }), ...A.tailFlick(q, wT + .1), ...A.tailFlick(q, E0 + .2), ...A.slowBlink(q, tP + land + .1) }), c)));
    return shot(c, [[0, 620, 1000, 2.0, 'eo'], [.5, 600, 990, 1.85], [wT - .15, 590, 980, 1.8, 'eio'], [wT + .25, 530, 950, 1.5], [p2, 520, 945, 1.54, 'eo'], [tP, 510, 940, 1.6], [tP + .1, 480, 960, 1.45, 'eo'], [c.d, 480, 965, 1.42]], Ls, { shake: [0, 4, 3], dof: 0, free: 1 }); };

  // =====================================================================================================
  // WHITE: the jet stops. The payoff of the vote, and the first mirror that survives him. 8 -> 19 %
  const white = c => { const t = c.t, wThe = c.w('the'), wSm = c.w('smile'), wWh = c.w('white'), wDoc = c.w('Doctor'), wSun = c.w('sunglasses'), E0 = c.end, tB = wThe - .1, tC = wDoc - .12, tD = E0 + .08;
    const Ls = surgery(c, { clock: '10:11' }), OX = 330, PX = 800;
    Ls.add(drips(c.T, [90, 240, 420, 610, 760, 940, 1180, 1400], 300, 1330), 'mid'); Ls.add(wallStuff(1110, c.T, 0), 'bg');
    Ls.add(E(520, 1720, 300, 30, '#bfe9ff', 5, 'opacity=".7"') + E(900, 1760, 200, 22, '#bfe9ff', 5, 'opacity=".7"'), 'mid');
    const Pp = (fn, st = {}) => PL({ rain: 1, hood: 1, dand: 1, spots: 9, ...st }, fn, c);
    const wet = q => drips(c.T, [-120, -40, 60, 130], -860, -500);
    if (t < tB) {                                              // the silence after: drips, mist, the gun comes down, the bun is a dandelion
      Ls.add(SET.dentChair(OX, 1700, 1, { who: OY(q => ({ sit: 1, bodyExtra: bib(), ...act(q, [[0, 'dizzy'], [.8, 'awkward']]), mouth: 'shut', armL: 'limp', armR: 'limp', tilt: 9 * sin(q * 3.2) * (1 - seg(q, 0, 1.2)) + 5, headY: 10, shrug: -6, headExtra: wet(q), ...A.gaze(q, [[0, [0, -700]], [.8, [420, -700]]]) }), c) }));
      Ls.add(G(PX, 1700, 1, 0, PL({ rain: 1, hood: 1, hairs: 1, dand: t > .16 ? 1 : 0, spots: 9, visor: t < .5 ? 1 : 0 }, q => ({ expr: 'neutral', turn: -.5, look: [-12, 3], sq: 1 - .05 * ring2(q - .16, 24, 7),
        armL: AK(q, [[0, [200, -440, 150, -500]], [.25, [200, -440, 150, -500]], [.6, 'down']]), itemL: G(0, 0, 1, 0, G(30, 10, .62, 4, gunL)), handL: 'fist', armR: AK(q, [[0, 'hip'], [.42, 'hip'], [.56, 'specs'], [.75, 'hip']]), nod: 5 * bmp(q, .5, .8) }), c)));
      Ls.add(mist(c.T, 540, 1000, .9 * (1 - seg(t, 0, 1.3))), 'light');
      return shot(c, [[0, 570, 1062, 1.18], [tB, 575, 1042, 1.27]], Ls, { dof: 0 }); }
    if (t < tC) {                                              // CU: the mouth opens and white light pours out
      const open = sm(t, wWh - .34, wWh - .06), fl = bmp(t, wWh - .15, wWh + .5);
      Ls.add(SET.dentChair(OX, 1700, 1, { who: (open > .5 ? OW : OY)(q => ({ sit: 1, bodyExtra: bib(), ...act(q, [[tB, 'shut'], [wSm, 'nervous'], [wWh - .34, 'grin', .2]]), mouth: q < wWh - .34 ? 'shut' : undefined, sweat: q < wWh, armL: 'grip', armR: 'grip', shrug: 12 - 10 * open, headExtra: wet(q), ...A.gaze(q, [[tB, [420, -700]], [wSm, [300, -520]], [wWh - .3, [330, -600]]]) }), c) }));
      Ls.add(G(OX + 330, 1700 - 560 + sin(t * 3) * 4 + 300 * (1 - eo(seg(t, tB, tB + .3))), 1, 0, L('M40,60 L800,200', S, 120) + L('M40,60 L800,200', RAIN, 104) + E(30, 60, 60, 54, '#b97a56', 9) + G(0, -20, .95, -8, handMirror(0, open * .8))), 'front');
      if (open > 0) Ls.add(G(OX, 1700 - 60 - 610, 1, 0, `<circle r="${f(200 + open * 500 + fl * 300)}" fill="url(#glowW)" opacity="${f(open * .9)}"/>` + Array.from({ length: 10 }, (_, i) => G(0, 0, 1, i * 36 + c.T * 30, L(`M0,-90 V${f(-260 - open * 260 - rnd(i) * 120)}`, '#fff', 14, `opacity="${f(.75 * open)}"`))).join('')), 'light');
      return shot(c, [[tB, OX + 70, 1034, 1.7], [wWh - .25, OX + 70, 1024, 1.86], [wWh, OX + 74, 1019, 2.05, 'eo'], [tC, OX + 80, 1019, 2.1]], Ls, { dof: 0 }) + `<rect width="${W}" height="${H}" fill="#fff" opacity="${f(fl * .8)}"/>`; }
    if (t < tD) {                                              // reverse: sunglasses over the goggles; the mirror throws the beam on the kitten
      const on = t > wSun - .05, ba = K(t, [[tC, -30], [wSun, -8], [tD, 18]]);
      Ls.add(G(PX + 300, 1700, 1, 0, Pp(q => ({ expr: 'neutral', turn: .25, look: [10, -2], shades: on ? 1 : 0, tilt: 3, lean: -4 * sm(q, tC, tC + .3),
        armR: AK(q, [[tC, [215, -470, 128, -640]], [wSun - .42, [215, -470, 128, -640]], [wSun - .3, 'pocket'], [wSun - .08, 'specs'], [wSun + .25, 'specs'], [wSun + .5, 'hip']]), itemR: q > wSun - .3 && !on ? sunglasses(0, 0, .8, 20) : '', handR: q < wSun - .42 ? 'flat' : 'fist',
        armL: [236, -500, 330, -560], itemL: handMirror(160 + ba * .4, .7), handL: 'fist', sq: 1 - .02 * ring2(q - wSun, 26, 9) }), {})));
      const mx = PX + 300 - 330 - 40, my = 1700 - 560 - 50, kx = 1210, ky = 780;
      Ls.add(`<path d="M${mx - 40},${my - 60} L${f(kx - 190 + ba * 6)},${ky - 220} L${f(kx + 190 + ba * 6)},${ky + 200} L${mx + 40},${my + 40}Z" fill="#fff" opacity=".42"/>`, 'light');
      Ls.add(`<path d="M${mx - 60},${my - 40} L-200,${f(700 + ba * 4)} L-200,${f(1100 + ba * 4)} L${mx - 60},${my + 60}Z" fill="#fff" opacity=".6"/>`, 'light');
      Ls.add(sparkles(c.T, kx + ba * 6, ky, 170, 5, '#fff'), 'light');
      return shot(c, [[tC, PX + 250, 1050, 1.42], [wSun, PX + 290, 1030, 1.55, 'eo'], [tD, PX + 300, 1025, 1.62]], Ls, { free: 1, dof: 0, shake: [wSun - .05, .2, 5] }) + (on && t < wSun + .25 ? `<rect width="${W}" height="${H}" fill="#fff" opacity="${f(.25 * (1 - seg(t, wSun - .05, wSun + .25)))}"/>` : ''); }
    // he sees it: dazzled, then happy tears, then the grin grows into the white of the next scene
    const gk = eio(seg(t, c.d - .55, c.d));
    Ls.add(SET.dentChair(OX, 1700, 1, { who: OW(q => ({ sit: 1, bodyExtra: bib(), ...act(q, [[tD, 'dazzled'], [tD + .5, 'crying'], [tD + 1.0, 'ecstatic']]), mouth: q > tD + .5 ? 'grin' : undefined, look: q < tD + .95 ? [9, 2] : [0, 0], headExtra: wet(q),
      armL: AK(q, [[tD, 'grip'], [tD + .45, 'cheek'], [tD + .95, 'pump']]), armR: AK(q, [[tD, 'grip'], [tD + .5, 'cheek'], [tD + 1.0, 'pump']]), tip: 1, hop: -16 * abs(sin(q * 9)) * seg(q, tD + .45, tD + .7), turn: -.4 * (1 - sm(q, tD + .9, tD + 1.1)) }), c) }));
    Ls.add(G(OX + 320, 1700 - 540 + sin(t * 3) * 4, 1, 0, L('M40,60 L800,200', S, 120) + L('M40,60 L800,200', RAIN, 104) + E(30, 60, 60, 54, '#b97a56', 9) + G(0, -20, .95, -8, handMirror(0, .5)) + star4(-60, -170, .9 * bmp(t, tD + .2, tD + .7), '#fff', t * 160)), 'front');
    Ls.add(sparkles(c.T, OX, 1700 - 60 - 610, 150, 4, '#fff') + G(OX, 1700 - 60 - 560, 1, 0, `<circle r="${f(60 + gk * 1700)}" fill="#fff" opacity="${f(gk)}"/>`), 'light');
    return shot(c, [[tD, OX + 90, 1010, 1.5], [tD + .9, OX + 70, 1005, 1.7], [c.d, OX + 10, 1040, 2.3, 'ei']], Ls, { dof: 0 }); };


  // =====================================================================================================
  // THE TERRACE: shared staging of the date. Otis left, Zoe right, the daisy between them, Mister Biscuit at a safe distance.
  const OP = [330, 1640, 1, 1], ZP = [770, 1640, 1, 1], DX = 462, CP = [1010, 1700, 1.12, 0], BP = [1420, 1640];
  const SKIN = '#f3c7a1';
  // the table daisy. st: { look: -1..1 (the head turns), cough: seconds since the cough, brow: 0..1 (leaf to the brow), faint: 0..1 }
  const daisy = (t, st = {}) => { const fa = clamp(st.faint || 0), lk = st.look || 0, cg = st.cough == null ? -1 : st.cough, br = clamp(st.brow || 0), sw = sin(t * 1.7) * 3 * (1 - fa);
    const bend = lk * 14 + (st.lean || 0) + sw + fa * 118 + (cg > 0 ? ring2(cg, 30, 7) * 16 : 0), dead = fa > .6;
    const head = G(0, -168, 1 - fa * .12, lk * 16, [0, 60, 120, 180, 240, 300].map((q, i) => i === 5 && cg > 0 ? '' : G(0, 0, 1, q + (dead ? 0 : sin(t * 2 + i) * 3), E(0, -36, 19, 30, dead ? '#e9dcc0' : '#fff', 5))).join('') + C(0, 0, 20, dead ? '#c9a03a' : '#ffd23f', 5)
      + (fa > .5 ? L('M-9,-5 l8,8 m0,-8 l-8,8 M3,-5 l8,8 m0,-8 l-8,8', S, 3) : C(-7 + lk * 4, -2, 3.2, S, 0) + C(7 + lk * 4, -2, 3.2, S, 0)) + (cg > 0 && cg < .5 ? E(lk * 6, 9, 6, 7, S, 0) : fa > .5 ? L('M-6,11 q6,-5 12,0', S, 3) : L('M-6,8 q6,5 12,0', S, 3)));
    const leaf = (m, up) => G(0, -80, 1, m * (58 - up * 96), P('M0,0 Q34,-18 62,-4 Q34,14 0,0Z', '#63b56c', 5));
    return G(0, 0, 1, 0, R(-36, -104, 72, 104, 14, '#7fd8ff', 7) + L('M-20,-86 v50', 'rgba(255,255,255,.7)', 8) + G(0, -100, 1, bend, L('M0,0 Q-8,-80 0,-168', S, 15) + L('M0,0 Q-8,-80 0,-168', '#4f9d5a', 8) + leaf(-1, 0) + leaf(1, br) + head)
      + (cg > 0 && cg < 1.2 ? G(-40 - cg * 150, -230 + cg * cg * 330, 1, cg * 400, E(0, 0, 19, 30, '#fff', 5)) : '')); };
  // Zoe's dance notebook. open 0..1
  const notebook = (open = 1, s = 1) => G(0, 0, s, 0, P('M-150,0 L-120,-70 H120 L150,0Z', '#fffdf6', 6) + L('M0,0 V-70', '#c9c2b0', 5) + L('M-104,-52 h74 M-112,-36 h80 M-120,-20 h92', '#ff8fc7', 5) + L('M36,-52 h60 M32,-36 h72', '#27408b', 4) + C(84, -18, 9, 'none', 4) + L('M84,-9 v0') + (open < 1 ? P(`M0,0 L${f(30 - 150 * open)},${f(-70 - 60 * (1 - open) * open * 2)} L${f(120 * open + 30 * (1 - open) + 30)},-70 L150,0Z`, '#ff8fc7', 6) : ''));
  // one cup with coffee that ripples (rip 0..1)
  const cupRip = (x, rip, t) => rip > 0 ? [0, 1].map(i => E(x, 1364, 12 + ((t * 5 + i * .5) % 1) * 26, 3 + ((t * 5 + i * .5) % 1) * 5, 'none', 3, `stroke="#fff" opacity="${f(rip * (1 - (t * 5 + i * .5) % 1))}"`)).join('') : '';
  // the pigeon that shields its eyes
  const pigeonW = (x, y, k, t) => G(x, y, 1.25, 0, E(0, 6, 46, 8, 'rgba(0,0,0,.2)', 0) + L('M-6,-6 v12 M8,-6 v12', '#e0705a', 5) + E(0, -32, 42, 28, '#9aa0b8', 6) + P('M-36,-34 l-32,12 l32,6Z', '#7d8298', 5) + G(-26, -52 - k * 4, 1, k * -8, C(0, -10, 19, '#8a92a8', 6) + P('M-16,-10 l-18,5 l18,6Z', '#f2a33a', 4) + (k > .5 ? L('M-12,-15 l10,4', S, 4) : C(-6, -14, 3.5, S, 0)))
    + G(4, -36, 1, -150 * k, P('M0,0 Q40,-26 62,-4 Q34,18 0,0Z', '#7d8298', 5)));
  // THE TURTLE: the hood pulled shut round his nose. k 0..1
  const turtle = k => k <= .02 ? '' : `<path d="M-200,-548 Q-246,-900 0,-906 Q246,-900 200,-548 Q0,-508 -200,-548Z M0,${f(lerp(-850, -720, k))} C${f(lerp(-158, -44, k))},${f(lerp(-850, -720, k))} ${f(lerp(-158, -44, k))},${f(lerp(-540, -640, k))} 0,${f(lerp(-540, -640, k))} C${f(lerp(158, 44, k))},${f(lerp(-540, -640, k))} ${f(lerp(158, 44, k))},${f(lerp(-850, -720, k))} 0,${f(lerp(-850, -720, k))}Z" fill="#7fae5a" stroke="${S}" stroke-width="7" fill-rule="evenodd" stroke-linejoin="round" opacity="${f(clamp(k * 16))}"/>`
    + (k > .5 ? [0, 1, 2, 3, 4, 5, 6, 7].map(i => G(0, -680, 1, i * 45 + 22, L(`M0,${f(-56 - 4 * k)} v${f(-40 * k)}`, '#5f8a43', 7))).join('') : '') + L('M-190,-600 Q-216,-770 -124,-860', '#6a9a48', 9, `opacity="${f(clamp(k * 16))}"`);
  // the fly's flag
  const homeFlag = (k = 1) => k <= 0 ? '' : G(0, 0, k, 0, L('M0,0 V-64', S, 7) + L('M0,0 V-64', '#fff', 3) + P('M2,-64 h64 l-12,15 l12,15 h-64Z', '#e0352f', 4) + T('HOME', 30, -40, 19, '#fff', { sw: 0 }));
  // the terrace with the table dressed. o: { angle, daisy: state, nb: notebook open 0..1 | null, rip: cup ripple, cups, biscuit: fn | 0, shade: 0..1 }
  const flagL = G(-150, -500, 1, -20, L("M0,0 V-170", S, 7) + L("M0,0 V-170", "#fff", 3) + P("M-2,-170 h-64 l12,15 l-12,15 h64Z", "#e0352f", 4) + T("HOME", -32, -146, 19, "#fff", { sw: 0 }));
  const terrace = (c, o = {}) => { const Ls = SET.cafe(c.T, { angle: o.angle || 'table', time: 'noon', pigeons: 0, clock: '12:00', ...(o.set || {}) });
    Ls.add(SET.cafeChair(OP[0], 1) + SET.cafeChair(ZP[0], 1, '#c9623f'), 'mid');
    Ls.add(SET.cafeTable(c.T, { flower: 0, x: 545 }) + cupRip(305, o.rip || 0, c.T) + cupRip(785, o.rip || 0, c.T + .2) + G(DX, 1408, 1, 0, daisy(c.T, o.daisy || {})) + (o.nb == null ? '' : G(660, 1440, .8, -4, notebook(o.nb))) + (o.onTable || ''), 'front');
    if (o.biscuit !== 0) { const bx = o.bx == null ? BP[0] : o.bx; Ls.add(SET.parasolTable(c.T, bx + 190, 1470, 1, '#ffd23f') + SET.cafeChair(bx, .9, '#3d8c86') + G(bx, 1420, .62, 0, cat(o.biscuit || (q => ({ expr: 'judge', look: [-8, 0], loaf: 1 })), c)), 'mid'); }
    return Ls; };
  const stinkAt = (t, x, y, n = 3, s = 1) => G(x, y, s, 0, stink(t, 0, 0, n, '#a6e05a', 56));

  // =====================================================================================================
  // CAFE: the white of his smile was the sun. Zoe waves; Otis struts in a new man; the camera finds the hoodie.
  const cafe = c => { const t = c.t, wCo = c.w('Coffee'), wZ = c.w('Zoe'), wO = c.w('Otis'), wNew = c.w('new'), wMan = c.w('man'), wIn = c.w('In'), wH = c.w('hoodie'), E0 = c.end, tB = wCo - .12, tC = wO - .2, tD = wIn - .14;
    if (t < tB) {                                              // the sun, then down to the terrace
      const Ls = terrace(c, { angle: 'wide', nb: 1, bx: 1330 });
      Ls.add(G(ZP[0], ZP[1], 1, 0, zoe(q => ({ sit: 1, expr: 'calm', turn: -.3, look: [-4, 8], armR: [190, -420, 60, -400], handR: 'fist' }), c)), 'act');
      return shot(c, [[0, 230, 330, 2.3, 'ei'], [tB * .5, 290, 990, 1.62, 'eo'], [tB, 700, 1020, 1.3]], Ls, { free: 1, dof: 0 }) + `<rect width="${W}" height="${H}" fill="#fff8d8" opacity="${f(.5 * (1 - seg(t, 0, .5)))}"/>`; }
    if (t < tC) {                                              // Zoe: she looks up from her doodle, and waves with her whole arm
      const Ls = terrace(c, { nb: 1, biscuit: 0 }), tw = wZ - .28;
      Ls.add(G(ZP[0], ZP[1], 1, 0, zoe(q => ({ sit: 1, ...act(q, [[tB, 'calm'], [tw, 'surprised', .18], [tw + .3, 'happy'], [wZ + .5, 'grin']]), turn: -.3 - .3 * sm(q, tw, tw + .2), ...A.gaze(q, [[tB, [-60, -380]], [tw, [-700, -620]]]),
        armR: q < tw ? [190 + sin(q * 18) * 6, -420, 60 + sin(q * 18) * 10, -400] : 'down', handR: 'fist', itemR: q < tw + .1 ? pen() : '', ...A.wave(q, tw + .15, { dur: 1.5, big: 1 }), ...A.bounce(q, tw + .2), lean: -4 * sm(q, tw, tw + .4), ...A.hairFlip(q, wZ + .55) }), c)), 'act');
      return shot(c, [[tB, ...CAM.med(ZP, 1.02)], [tw, ...CAM.med(ZP, 1.06), 'eo'], [tw + .25, ...CAM.med(ZP, 1.2)], [tC, ...CAM.med(ZP, 1.26)]], Ls, { handheld: .25 }); }
    if (t < tD) {                                              // Otis: the strut. He flashes the new smile at a pigeon, who was not ready
      const Ls = terrace(c, { angle: 'wide', biscuit: 0, set: { fg: 0 } }), x0 = -560, x1 = -40, pk = sm(t, wNew + .08, wNew + .28) * (1 - sm(t, tD - .1, tD + .2));
      Ls.add(pigeonW(-250, 1730, pk, c.T), 'front');
      Ls.add(G(0, 1660, 1.12, 0, OW(q => ({ ...A.walkTo(q, tC - .5, wMan + .1, x0 / 1.12, x1 / 1.12), ...act(q, [[tC, 'proud'], [wNew - .05, 'grin', .16], [wMan + .25, 'smug']]), chest: 1, shrug: -8, armL: AK(q, [[tC, 'hip'], [wNew - .2, 'hip'], [wNew, 'present'], [wMan + .2, 'hip']]),
        ...A.gaze(q, [[tC, [600, -700]], [wNew - .15, [-200, 40]], [wMan + .2, [600, -700]]]), hop: -10 * abs(sin((q - tC) * 9)) }), c)), 'act');
      const ox = lerp(x0, x1, seg(t, tC - .5, wMan + .1));
      if (t > wNew && t < wNew + .5) Ls.add(star4(ox - 30, 1660 - 640 * 1.12, 1.6 * bmp(t, wNew, wNew + .5), '#fff', t * 200) + `<circle cx="${f(ox)}" cy="${f(1660 - 640 * 1.12)}" r="${f(260 * bmp(t, wNew, wNew + .5))}" fill="url(#glowW)" opacity=".8"/>`, 'light');
      return shot(c, [[tC, ox + 110, 1190, 1.28, 'lin'], [wMan + .1, x1 + 60, 1180, 1.36, 'eo'], [tD, x1 + 50, 1175, 1.4]], Ls, { free: 1, rot: -3, dof: 0 }); }
    // the same old hoodie: the camera drops to the stain. It was power-washed with him; it steams in the noon sun
    _ots = t > tD + .12 ? 'o' : '';
    const Ls = terrace(c, { angle: 'wide', biscuit: 0, set: { fg: 0 } }), x1 = -40, lean = sm(t, tD + .15, wH + .2);
    Ls.add(G(-330, 1640, 1.25, -16 * lean + sin(c.T * 3) * 1.5 * lean, plant(0, 0, 1, c.T)), 'mid');
    Ls.add(G(x1, 1660, 1.12, 0, OW(q => ({ expr: 'smug', chest: 1 - sm(q, wH, wH + .3), armL: 'hip', armR: 'hip', look: [8, -2], life: 1 }), c)), 'act');
    const sx = x1 + 56 * 1.12, sy = 1660 - 386 * 1.12, bub = i => { const k = ((c.T * (.8 + i * .23) + i * .37) % 1); return C(sx - 20 + i * 22, sy - k * 30, 5 + k * 9, 'none', 4, `stroke="#f3d36b" opacity="${f(1 - k)}"`); };
    Ls.add(stinkAt(c.T, sx - 6, sy - 10, 3, .62) + [0, 1, 2].map(bub).join('') + SET.kit.steamUp(c.T, sx - 150, sy + 60, 3, 90, '#fff', 150, .55) + SET.kit.steamUp(c.T + 1, sx + 100, sy - 40, 2, 60, '#fff', 130, .5), 'front');
    const bt = wH + .22, bk = seg(t, wH - .35, bt);                // one bubble grows on the stain and pops on "hoodie"
    Ls.add(t < bt ? (bk > 0 ? C(sx + 6, sy - 6 - bk * 10, 6 + 30 * eo(bk), 'rgba(243,211,107,.35)', 4, 'stroke="#f3d36b"') + C(sx - 4 - bk * 8, sy - 16 - bk * 18, 4 + 5 * bk, '#fff', 0, 'opacity=".8"') : '')
      : t < bt + .25 ? [0, 1, 2, 3, 4, 5, 6, 7].map(i => G(sx + 6, sy - 16, 1, i * 45, L(`M0,${f(-30 - (t - bt) * 220)} v-16`, '#f3d36b', 6, `opacity="${f(1 - (t - bt) / .25)}"`))).join('') : '', 'front');
    return shot(c, [[tD, x1 + 50, 1175, 1.4, 'eo'], [tD + .3, sx - 10, sy - 30, 3.1], [bt, sx - 14, sy - 34, 3.3], [bt + .12, sx - 14, sy - 34, 3.55, 'eo'], [c.d, sx - 16, sy - 36, 3.6]], Ls, { free: 1, dof: 2, shake: [bt, .2, 6] }); };

  // =====================================================================================================
  // WORKS: he sits, he smiles, she needs a hand over her eyes. "Wow, your smile!"
  const two = (k = 1) => CAM.frame(550, 1044, 1.26 * k, 860);
  const works = c => { const t = c.t, wS = c.w('smiles'), say = c.say('wow'), tB = say.t < 0 ? 9 : 0, t1 = c.t - say.t, tZ = t1 - .08, tO = t1 + 1.5, cut = t >= tZ ? (t >= tO ? 2 : 1) : 0;
    _ots = cut === 1 ? 'o' : cut === 2 ? 'z' : '';
    const Ls = terrace(c, { nb: 1, biscuit: 0, daisy: { lean: 26 * sm(t, wS + .1, wS + .5), look: .4 * sm(t, wS + .1, wS + .5) } });
    const gl = bmp(t, wS, wS + .7);
    Ls.add(G(OP[0], OP[1], 1, 0, OW(q => ({ ...A.sitDown(q, -.25), sit: q > .3 ? 1 : undefined, ...act(q, [[0, 'shy'], [wS - .05, 'grin', .16], [tZ + .2, 'shy'], [tO, 'love', .2]]), turn: .35, ...A.gaze(q, [[0, [200, -400]], [wS - .1, [520, -610]]]),
      armL: 'hold', armR: AK(q, [[0, 'hold'], [tO, 'hold'], [tO + .25, 'cheek']]), blush: q > tZ ? 1 : 0, hop: -22 * bmp(q, tO + .05, tO + .5), tip: seg(q, tO, tO + .2), shrug: 8 * sm(q, tO, tO + .3) }), c)), 'act');
    Ls.add(G(ZP[0], ZP[1], 1, 0, zoe(q => ({ sit: 1, ...act(q, [[0, 'happy'], [wS + .1, 'dazzled', .15], [wS + .55, 'laugh'], [tZ, 'wow', .2], [tZ + 1.7, 'grin']]), turn: -.45, talk: say, gesture: 1, ...A.gaze(q, [[0, [-500, -610]]]),
      armL: AK(q, [[0, 'down'], [wS + .05, 'down'], [wS + .22, 'eyes'], [tZ - .1, 'eyes'], [tZ + .15, 'point'], [tZ + 1.6, 'hold']]), handL: q > tZ ? 'point' : 'flat', armR: 'hold', ...A.leanIn(q, tZ, { dir: -1, hold: 2 }), ...A.laugh(q, wS + .5, { dur: .5 }) }), c)), 'act');
    Ls.add(`<circle cx="${OP[0]}" cy="${OP[1] - 560}" r="${f(120 + 520 * gl)}" fill="url(#glowW)" opacity="${f(gl)}"/>` + (t > wS ? sparkles(c.T, OP[0] + 20, OP[1] - 556, 60, 3, '#fff') : ''), 'light');
    const keys = cut === 0 ? [[0, ...two(1.04)], [tZ, ...two(1.12)]] : cut === 1 ? [[tZ, ...CAM.cu(ZP, .78)], [tO, ...CAM.cu(ZP, .86)]] : [[tO, ...CAM.cu(OP, .8)], [c.d, ...CAM.cu(OP, .9)]];
    return shot(c, keys, Ls, { handheld: .2, dof: cut ? 2 : 0 }) + (cut === 0 ? `<rect width="${W}" height="${H}" fill="#fff" opacity="${f(.45 * bmp(t, wS, wS + .3))}"/>` : ''); };

  // =====================================================================================================
  // FOUR: her habit is the problem. She leans in. One foot. And sniffs.
  const four = c => { const t = c.t, wW = c.w('works'), wF = c.w('For'), w4 = c.w('four'), E0 = c.end, tB = E0 - .04, s1 = E0 + .12, s2 = E0 + .58, ln = sm(t, wW + .1, wF + .3);
    _ots = t >= tB ? 'o' : t > wF + .5 ? 'oz' : '';
    const Ls = terrace(c, { nb: 1, biscuit: 0, daisy: { lean: 26 * (1 - sm(t, wF, w4)), look: .4 - .9 * sm(t, wF, E0) } });
    const tw = q => bmp(q, s1, s1 + .22) + bmp(q, s2, s2 + .22);
    Ls.add(G(OP[0] - 30 * ln, OP[1], 1, 0, OW(q => ({ sit: 1, ...act(q, [[0, 'love'], [wW + .3, 'happy'], [wF, 'nervous', .2], [w4 + .2, 'worried']]), turn: .35, lean: -9 * ln, blush: 1, sweat: q > w4, ...A.gaze(q, [[0, [520, -610]], [wF + .1, [60, -380]], [wF + .5, [400, -600]], [w4 + .25, [60, -380]], [E0, [380, -600]]]),
      armL: 'hold', armR: AK(q, [[0, 'cheek'], [wW, 'hold'], [wF + .1, 'hold'], [wF + .35, [230, -480, 250, -600]]]), itemR: q > wF + .2 ? G(0, 0, 1, sin(q * 22) * 24, R(-40, -120, 80, 120, 8, '#2c2a3a', 5) + T('MENU', 0, -52, 22, '#ffd23f', { sw: 0 })) : '', shrug: 10 * ln }), c)), 'act');
    Ls.add(G(ZP[0] - 70 * ln, ZP[1], 1, 0, zoe(q => ({ sit: 1, ...act(q, [[0, 'grin'], [wW, 'happy'], [s1 - .05, 'surprised', .15], [s1 + .3, 'think'], [s2 + .2, 'confused']]), turn: -.45, lean: -11 * ln, ...A.gaze(q, [[0, [-500, -610]], [wF, [-200, -330]], [w4 + .3, [-420, -600]], [s1, [-420, -500]]]),
      armL: AK(q, [[0, 'hold'], [wW + .1, 'hold'], [wF + .2, RIG.reach(-150, -330, -1)]]), handL: 'point', armR: 'hold', 'nose+s': 0, headY: -7 * tw(q), tilt: -5 * tw(q), ...A.hairFlip(q, wW + .15) }), c)), 'act');
    // sniff marks at her nose
    const zx = ZP[0] - 70 - 110, zy = ZP[1] - 560;
    Ls.add([s1, s2].map(s => t > s && t < s + .3 ? [0, 1, 2].map(i => L(`M${f(zx - 40 - i * 16 - (t - s) * 60)},${f(zy - 14 + i * 14)} h-22`, S, 6, `opacity="${f(1 - (t - s) / .3)}"`)).join('') : '').join(''), 'front');
    if (t < tB) return shot(c, [[0, ...two(1.1)], [wF, ...two(1.16)], [tB, 530, two()[1] + 10, 1.55]], Ls, { handheld: .25, dof: 0 });
    return shot(c, [[tB, zx + 50, zy + 14, 2.3], [c.d, zx + 40, zy + 26, 2.7]], Ls, { handheld: .3, vig: .35 }); };

  // =====================================================================================================
  // FAINT: the smallest witness gets the close-up. Then Zoe's question.
  const faint = c => { const t = c.t, wT = c.w('table'), wFl = c.w('flower'), wFa = c.w('faints'), say = c.say('pizza'), t1 = t - say.t, tB = t1 - .14, wP = t1 + 1.68;
    const dz = { look: -sm(t, .12, .4), cough: t - (wT - .08), brow: sm(t, wFl, wFl + .22) * (1 - sm(t, wFa, wFa + .15)), faint: eo(seg(t, wFa, wFa + .3)) + ring2(t - wFa - .3, 20, 7) * .06 };
    _ots = t < tB ? 'oz' : 'o';
    const Ls = terrace(c, { nb: 1, biscuit: 0, daisy: dz });
    Ls.add(G(OP[0] - 30, OP[1], 1, 0, OW(q => ({ sit: 1, ...act(q, [[0, 'worried'], [wFa + .3, 'shocked', .15], [tB, 'awkward']]), turn: .35, lean: -9, sweat: 1, ...A.gaze(q, [[0, [380, -600]], [wT, [140, -330]], [tB + .3, [420, -600]]]), armL: 'hold', armR: [230, -480, 250, -600], itemR: G(0, 0, 1, sin(q * 22) * 24 * (1 - sm(q, wFa, wFa + .3)), R(-40, -120, 80, 120, 8, '#2c2a3a', 5) + T('MENU', 0, -52, 22, '#ffd23f', { sw: 0 })), shrug: 12 }), c)), 'act');
    Ls.add(G(ZP[0] - 70 * (1 - sm(t, tB, tB + .5)), ZP[1], 1, 0, zoe(q => ({ sit: 1, ...act(q, [[0, 'confused'], [wFa + .35, 'surprised', .15], [tB + .1, 'think'], [t1 + .55, 'suspicious'], [wP + .1, 'disgusted', .2]]), turn: -.45 + .3 * sm(q, wP - .1, wP + .2), lean: -11 * (1 - sm(q, tB, tB + .5)) + 7 * sm(q, wP - .1, wP + .2), talk: say,
      ...A.gaze(q, [[0, [-420, -500]], [wT + .1, [-300, -330]], [tB + .35, [-300, -330]], [t1 + .5, [-480, -600]]]), 'brow+p': -10 * sm(q, t1 + .5, t1 + .75), tilt: -7 * sm(q, t1 + .5, t1 + .8),
      armL: AK(q, [[0, RIG.reach(-150, -330, -1)], [wFa + .3, 'hold'], [wP - .15, 'hold'], [wP + .08, [215, -470, 150, -600]]]), handL: q > wP - .1 ? 'flat' : 'point', 'armL+w': 0, armR: 'hold' }), c)), 'act');
    // the smell, on its way to the flower
    Ls.add([0, 1, 2].map(i => { const k = ((c.T * .6 + i / 3) % 1); return G(lerp(OP[0] + 60, DX - 30, k), 1250 - sin(k * PI) * 60 - i * 30, .5 + k * .3, 0, `<path d="M0,0 q22,-22 0,-44 q-22,-22 0,-44" fill="none" stroke="#a6e05a" stroke-width="12" stroke-linecap="round" opacity="${f(sin(k * PI) * .9)}"/>`); }).join(''), 'front');
    if (t < tB) return shot(c, [[0, DX + 30, 1230, 1.9, 'eo'], [wT, DX + 10, 1210, 2.5], [wFa, DX + 20, 1215, 2.62, 'eo'], [wFa + .3, DX + 50, 1250, 2.5], [tB, DX + 50, 1255, 2.45]], Ls, { dof: 2, shake: [wFa + .28, .25, 5] });
    return shot(c, [[tB, ...CAM.cu(ZP, .8)], [t1 + .6, ...CAM.cu(ZP, .86)], [wP, ...CAM.cu(ZP, .9), 'eo'], [wP + .25, ...CAM.cu([ZP[0] + 20, ZP[1], 1, 1], 1.02)]], Ls, { handheld: .25, dof: 2 }); };

  // =====================================================================================================
  // STAIN: the narrator answers her question. Otis blames the flower, then invents THE TURTLE.
  const stainS = c => { const t = c.t, wD = c.w('does'), wIt = c.w('It'), wY = c.w('2021'), E0 = c.end, tB = wIt - .1, tC = E0 + .06, tPt = E0 + .2, tTu = E0 + .95;
    const tk = sm(t, tTu, tTu + .22) + ring2(t - tTu - .22, 26, 8) * .05;
    _ots = t >= tB - .1 && t < tC ? 'oz' : '';
    const Ls = terrace(c, { nb: 1, daisy: { faint: 1 }, bx: 1210, biscuit: q => ({ expr: q > tC + .3 ? 'shock' : 'judge', look: [-8, 0], paw: q > tC + .5 ? 'eyes' : undefined, ...A.earTwitch(q, tC + .2, { side: 1 }), ...A.tailFlick(q, tTu) }) });
    Ls.add(G(OP[0] - 30, OP[1], 1, 0, OW(q => ({ sit: 1, ...act(q, [[0, 'awkward'], [wD + .1, 'shut', .15], [tB, 'worried'], [tC, 'think', .15], [tPt, 'suspicious', .12], [tTu - .25, 'panicked', .15]]), turn: .35 - .35 * sm(q, 0, .3) + .35 * sm(q, tC, tC + .2), sweat: 1, lean: -9 * (1 - sm(q, tC, tC + .3)),
      ...A.gaze(q, [[0, [420, -600]], [.3, [-300, -600]], [.55, [420, -620]], [.8, [0, -300]], [tC, [200, -900]], [tPt, [150, -330]], [tPt + .45, [440, -600]], [tTu - .2, [0, -600]]]), headY: 12 * bmp(q, wD + .12, wD + .4) - 14 * bmp(q, tC, tPt), shrug: 12 + 10 * tk,
      armL: AK(q, [[0, 'hold'], [tTu - .15, 'hold'], [tTu + .1, 'tug']]), armR: AK(q, [[0, 'hold'], [tB - .3, 'hold'], [tB - .08, RIG.reach(250, -250, 1), eo], [tC + .05, RIG.reach(250, -250, 1)], [tPt + .08, RIG.reach(118, -330, 1)], [tTu - .2, RIG.reach(118, -330, 1)], [tTu + .1, 'tug']]), handR: q > tPt - .05 && q < tTu - .1 ? 'point' : 'fist', handL: 'fist', headExtra: turtle(tk), sq: 1 - .05 * tk }), c)), 'act');
    Ls.add(G(ZP[0], ZP[1], 1, 0, zoe(q => ({ sit: 1, ...act(q, [[0, 'suspicious'], [tPt + .3, 'confused', .2], [tTu + .2, 'surprised', .15]]), turn: -.45, lean: 5, ...A.gaze(q, [[0, [-480, -600]], [tPt + .2, [-320, -330]], [tPt + .6, [-480, -600]]]), 'brow+p': -8, armL: 'cross', armR: 'cross', tilt: -6 + 10 * sm(q, tTu, tTu + .3) }), c)), 'act');
    const sx = OP[0] - 30 + 56, sy = OP[1] - 96 - 386;
    if (t >= tB && t < tC) {                                   // the exhibit
      const bub = i => { const k = ((c.T * (.9 + i * .23) + i * .37) % 1); return C(sx - 22 + i * 22, sy - k * 34, 5 + k * 10, 'none', 4, `stroke="#f3d36b" opacity="${f(1 - k)}"`); }, fd = t - wY - .12;
      Ls.add(stinkAt(c.T, sx - 4, sy - 14, 3, .6) + [0, 1, 2].map(bub).join('') + (fd > 0 ? G(sx + 14, sy + 6 + min(fd * fd * 900, 150), 1, fd * 300, C(0, 0, 13, '#a8321f', 4) + C(-3, -3, 3, '#f3d36b', 0)) + (fd > .4 ? E(sx + 14, sy + 162, 26 * min(1, (fd - .4) * 8), 8, '#a8321f', 4) : '') : ''), 'front'); }
    const keys = t < tB ? [[0, ...CAM.cu([OP[0] - 30, OP[1], 1, 1], .82)], [tB - .12, ...CAM.cu([OP[0] - 30, OP[1], 1, 1], .9), 'ei'], [tB, sx, sy - 100, 1.9]] : t < tC ? [[tB, sx, sy - 100, 1.9, 'eo'], [tB + .22, sx + 4, sy + 150, 3.0], [tC, sx + 2, sy + 160, 3.3]] : [[tC, ...CAM.frame(600, 1044, 1.16, 860)], [tTu, ...CAM.frame(590, 1044, 1.2, 860), 'eo'], [tTu + .3, ...CAM.frame(520, 1044, 1.34, 860)], [c.d, ...CAM.frame(510, 1044, 1.38, 860)]];
    return shot(c, keys, Ls, { handheld: .2, dof: t >= tB && t < tC ? 2 : 0 }); };

  // =====================================================================================================
  // FLY: the smell brings back an old tenant. Suitcase, flag, rent. The coin lands in front of Zoe.
  const coin = (r = 0, sq = 1) => G(0, 0, [sq, 1], r, C(0, 0, 13, '#ffd23f', 4) + C(0, 0, 7, 'none', 3, 'stroke="#c9960c"'));
  const flyS = c => { const t = c.t, wSm = c.w('smell'), wBr = c.w('brings'), wT = c.w('tenant'), E0 = c.end, tL = wBr + .1, tFl = wT + .2, tCo = E0 - .1, b1 = E0 + .1, b2 = E0 + .34, b3 = E0 + .56, tSl = E0 + .78, tSt = E0 + 1.12;
    const OX = OP[0] - 30, hx = OX + 40, hy = OP[1] - 96 - 650, out = sm(t, tSl - .04, tSl + .12);
    _ots = t < tL - .1 ? 'z' : t < tSl + .15 ? 'oz' : '';
    const Ls = terrace(c, { nb: 1, biscuit: 0, daisy: { faint: 1 }, rip: bmp(t, tSt, tSt + .6) });
    // the tenant: in along the dotted trail, three loops of inspection, landing on the hood
    const path = q => { const k = eio(seg(q, .05, tL)); return q < tL ? [lerp(1250, hx, k) + sin(k * 9) * 90 * (1 - k), lerp(380, hy - 14, k) + cos(k * 11) * 70 * (1 - k)] : [hx + (q > tCo ? 0 : 0), hy - 14 - abs(ring2(q - tL, 22, 7)) * 16]; };
    const cP = q => { const u = q - tCo; if (u < 0) return null; const pts = [[hx + 10, hy - 30], [OX + 150, 1150], [470 + 150, 1372], [560 + 90, 1372], [640 + 40, 1372]], ts = [0, b1 - tCo, b2 - tCo, b3 - tCo, tSl - tCo + .3];
      for (let i = 0; i < 4; i++) if (u < ts[i + 1]) { const k = (u - ts[i]) / (ts[i + 1] - ts[i]); return [lerp(pts[i][0], pts[i + 1][0], k), lerp(pts[i][1], pts[i + 1][1], k) - sin(k * PI) * [130, 120, 60, 26][i], u * 900]; } return [pts[4][0], pts[4][1], 0]; };
    const cp = cP(t), slapped = t > tSl;
    Ls.add(G(OX, OP[1], 1, 0, OW(q => ({ sit: 1, ...act(q, [[0, 'worried'], [tSl, 'grin', .14], [tSt + .05, 'scared', .16]]), turn: .35 * out, sweat: 1, shrug: 22 * (1 - out) + 4, headExtra: turtle(1 - out) + G(40, -884, 1, 0, homeFlag(q > tFl ? pop(q, tFl, .25) * (1 - out) : 0)) + (q > tSl + .15 && q < tSt ? star4(34, -628, 1.1 * bmp(q, tSl + .15, tSt), '#fff', q * 200) : ''), sq: 1 - .05 * (1 - out) - .04 * bmp(q, tL, tL + .2), headY: 10 * bmp(q, tL, tL + .25),
      ...A.gaze(q, [[0, [0, -600]], [tSl, [300, -300]], [tSl + .3, [440, -610]], [tSt, [700, -1000]]]), armL: AK(q, [[0, 'tug'], [tSl - .1, 'tug'], [tSl + .1, 'hold']]), armR: AK(q, [[0, 'tug'], [tSl - .2, 'tug'], [tSl, RIG.reach(330, -252, 1), eo], [tSt, RIG.reach(330, -252, 1)]]), handR: slapped ? 'flat' : 'fist', handL: 'fist',
      bodyExtra: out > .5 ? flagL : '' }), c)), 'act');
    Ls.add(G(ZP[0], ZP[1], 1, 0, zoe(q => ({ sit: 1, ...act(q, [[0, 'surprised'], [.6, 'confused'], [b2, 'surprised', .14], [tSl + .2, 'suspicious'], [tSt + .05, 'awkward', .18]]), turn: -.45, lean: 5 - 8 * sm(q, b2, tSl), ...A.gaze(q, [[0, [-460, -640]], [b1, [-300, -500]], [b3, [-130, -260]], [tSl + .25, [-460, -600]], [tSt + .1, [300, -1000]]]), 'brow+p': -8 * sm(q, tSl, tSl + .3), armL: 'cross', armR: 'cross', tilt: 6 * sm(q, tSl, tSl + .3) }), c)), 'act');
    Ls.add((t < tSl - .02 ? tenant(path, t, 2.1, { case: t < tL + .3 }) : '') + (t > tL + .3 && t < tSl ? G(hx - 46, hy + 2, 1, 0, R(-13, -18, 28, 20, 4, '#b3312e', 3) + L('M-5,-18 q6,-9 12,0', S, 3)) : '')
      + (cp && !slapped ? G(cp[0], cp[1], 1.5, 0, coin(cp[2], abs(cos(t * 30)))) : '') + [b1, b2, b3].map((b, i) => t > b && t < b + .2 ? star4([OX + 150, 620, 650][i], [1150, 1372, 1372][i], .7 * bmp(t, b, b + .2), '#ffd23f', t * 300) : '').join('')
      + (t > tSl && t < tSl + .25 ? [0, 1, 2, 3, 4].map(i => G(680, 1370, 1, -150 + i * 30, L(`M0,${f(-60 - (t - tSl) * 200)} v-34`, S, 7))).join('') : '')
      , 'front');
    const keys = t < tCo ? [[0, hx + 150, hy + 175, 1.35, 'eo'], [wSm, hx + 60, hy + 165, 1.55], [tL - .12, hx + 30, hy + 150, 1.7, 'eo'], [tL + .22, hx + 4, hy + 14, 3.05], [tCo, hx, hy + 8, 3.3]]
      : [[tCo, hx, hy + 8, 3.3, 'eio'], [b2, 560, 1290, 2.0], [tSl, 600, 1300, 2.1, 'eo'], [tSl + .3, ...two(1.06)], [c.d, ...two(1.1)]];
    return shot(c, keys, Ls, { handheld: .2, dof: 0, shake: [tSt, .4, 10] }); };

  // =====================================================================================================
  // SHADOW: problem three arrives as a ripple in the coffee, then as a shadow, then as a man.
  const CH = [545, 1600, 1.25, 1], TOOTH = [34, -628];
  const shade = x => G(x, 0, 1, 0, `<path d="M-3400,2800 V1330 Q-900,1210 -350,1150 Q-262,1080 -262,860 V440 L-250,400 H262 V860 Q262,1080 350,1150 Q900,1210 3400,1330 V2800Z" fill="#1a1430" opacity=".44" stroke-linejoin="round"/>`);
  const shadowS = c => { const t = c.t, wS = c.w('shadow'), tB = .98, sx = K(t, [[0, 2100], [.95, 1000, eo], [1.75, 560, eo]]), up = K(t, [[tB, 0], [wS, .35, eo], [wS + .3, .7, eo], [wS + .62, 1, eo]]);
    _ots = t < tB ? 'oz' : '';
    const Ls = terrace(c, { nb: 1, biscuit: 0, daisy: { faint: 1 }, rip: min(1, .35 + bmp(t, .2, .75) + bmp(t, wS + .25, wS + .8)) });
    Ls.add(G(OP[0] - 30, OP[1], 1, 0, OW(q => ({ sit: 1, ...act(q, [[0, 'awkward'], [tB + .1, 'worried', .15], [wS + .3, 'scared', .15]]), turn: .3, sweat: 1, shrug: 16 * up, sq: 1 - .05 * up, ...A.gaze(q, [[0, [440, -600]], [tB + .1, [560, -760]], [wS, [420, -1000]], [wS + .3, [330, -1250]], [wS + .62, [280, -1500]]]), armL: 'hold', armR: 'hold', bodyExtra: flagL }), c)), 'act');
    Ls.add(G(ZP[0], ZP[1], 1, 0, zoe(q => ({ sit: 1, ...act(q, [[0, 'awkward'], [tB + .2, 'surprised', .15], [wS + .5, 'happy', .2]]), turn: -.3 + .1 * up, ...A.gaze(q, [[0, [-460, -600]], [tB + .2, [200, -760]], [wS + .1, [-100, -1050]], [wS + .4, [-200, -1400]]]), armL: 'hold', armR: 'hold' }), c)), 'act');
    Ls.add(shade(sx), 'front');
    const keys = t < tB ? [[0, 300, 1390, 2.5], [tB, 322, 1380, 2.95]] : [[tB, ...two(1)], [c.d - .3, ...two(1.07), 'ei'], [c.d, 550, 560, 1.2]];
    return shot(c, keys, Ls, { free: 1, handheld: .2, dof: t < tB ? 2 : 0, shake: t < tB ? [.25, .3, 7] : [wS + .3, .3, 8] }); };

  // =====================================================================================================
  // CHAD. Hero from the sneakers up; the wall behind the table; the sparkle falls off the new tooth; the scruff.
  const hangAt = (H, sitK = 0) => [CH[0] + H[0] * CH[2] - 130, CH[1] + H[1] * CH[2] + 820 + 96 * sitK];
  const fist = (x, y, s = 1) => G(x, y, s, 0, P('M-70,34 Q-96,-8 -58,-40 L-20,-8 Q-40,24 -70,34Z', '#7fae5a', 6) + C(0, 0, 50, CHAD.skin, 7) + L('M-30,-18 q8,18 0,36 M-8,-26 q10,26 0,52 M14,-22 q8,22 0,44', '#dc9d6f', 6));
  const chadS = c => { const t = c.t, wZ = c.w("Zoe's"), wD = c.w('date'), wW = c.w('wedding'), E0 = c.end, say = c.say('sup'), tB = wZ - .14, tC = wD - .5, tD = E0 + .3, tG = E0 + .62, tUp = E0 + 1.0, OX = OP[0] - 30;
    if (t < tB) { const Ls = SET.cafe(c.T, { angle: 'toStreet', time: 'noon', pigeons: 0 });
      Ls.add(G(540, 1830, 1.55, 0, chad(q => ({ expr: 'smug', ...A.flex(q, .28, { hold: 1.6 }), chest: sin(q * 16) * .7 * sm(q, .15, .4), look: [0, 10] }), c)), 'act');
      Ls.add(sparkles(c.T, 540, 620, 430, 7), 'front');
      return shot(c, [[0, 540, 1620, 1.25, 'eo'], [.6, 540, 800, 1.18], [tB, 540, 740, 1.28]], Ls, { free: 1, rot: -3 }); }
    const hk = eo(seg(t, tUp, tUp + .3)) + ring2(t - tUp - .3, 20, 7) * .08, H = [lerp(-92, -96, hk), lerp(-701, -894, hk)], grab = t > tG, gk = seg(t, tG, tUp + .3), hw = hangAt(H, 1 - sm(t, tUp, tUp + .25));
    _ots = t >= tC && t < tD ? 'cz' : '';
    const Ls = terrace(c, { nb: 1, biscuit: 0, daisy: { faint: 1 } });
    Ls.add(G(CH[0], CH[1], CH[2], 0, chad(q => { const o = { ...act(q, [[0, 'smug'], [tB + .5, 'happy', .15], [tC, 'smug'], [tD, 'grin', .15]]), ...A.gaze(q, [[0, [300, -500]], [tC, [300, -500]], [tD - .1, [-260, -480]]]), talk: say, chest: sin(q * 16) * .4 * bmp(q, tB + .1, tB + .7), tilt: -8 * sm(q, tD, tG) };
      if (q < tC + .2) { o.armR = AK(q, [[tB, 'hip'], [tB + .25, 'point'], [tC, 'point']]); o.armL = AK(q, [[tB, 'hip'], [tB + .3, 'point'], [tC, 'point']]); o.handR = 'point'; o.handL = 'point'; }
      else { o.armR = 'hip'; o.armL = AK(q, [[tD - .1, 'hip'], [tG, RIG.reach(-92, -701, -1), eo], [tUp, RIG.reach(-92, -701, -1)], [tUp + .3, RIG.reach(-96, -894, -1), eo]]); o.handL = 'fist'; }
      return o; }, c)), 'mid');
    Ls.add(G(grab ? hw[0] + (OX - hw[0]) * (1 - gk) : OX, grab ? hw[1] : OP[1], 1, grab ? sin((t - tUp) * 9) * 5 * hk : 0, OW(q => ({ sit: 1 - sm(q, tUp, tUp + .25), ...act(q, [[0, 'worried'], [tB + .3, 'awkward', .15], [tC, 'grin', .12], [wW + .12, 'devastated', .2], [tD, 'nervous'], [tG, 'pain', 'snap'], [tUp + .3, 'deadpan', .2]]), turn: .3 * (1 - sm(q, tD, tG)), sweat: 1, shrug: q > tG ? 26 : 8, sq: 1 - .04 * sm(q, tB, tB + .3),
      ...A.gaze(q, [[0, [280, -1100]], [tB + .9, [460, -620]], [tC + .2, [280, -1100]], [wW, [100, -300]], [tD, [260, -1050]], [tUp + .3, 'cam']]), armL: q > tG ? 'limp' : 'hold', armR: q > tG ? 'limp' : 'hold', bodyExtra: flagL, headExtra: q >= tC && q < tD ? (q < wW + .05 ? star4(TOOTH[0], TOOTH[1], .5 + .12 * sin(q * 20), '#fff', q * 200) : G(TOOTH[0] + (q - wW - .05) * 40, TOOTH[1] + min((q - wW - .05) ** 2 * 1500, 420), 1, (q - wW) * 500, star4(0, 0, .5, q - wW > .55 ? '#cfd3e6' : '#fff', 0))) : '' }), c)), 'act');
    Ls.add(G(ZP[0], ZP[1], 1, 0, zoe(q => ({ sit: 1, ...act(q, [[0, 'happy'], [tD, 'surprised', .15], [tUp, 'awkward', .2]]), turn: .25 - .55 * sm(q, tD, tD + .3), ...A.wave(q, tB + .15, { dur: 1 }), ...A.gaze(q, [[0, [-240, -1100]], [tD + .1, [-470, -700]], [tUp + .2, [-420, -900]]]), armL: 'hold' }), c)), 'act');
    if (grab) Ls.add(fist(CH[0] + H[0] * CH[2], CH[1] + H[1] * CH[2], 1.2), 'act');
    if (t > tG && t < tG + .22) Ls.add([0, 1, 2, 3, 4, 5].map(i => G(OX, OP[1] - 96 - 600, 1, i * 60 + 20, L(`M0,${f(-150 - (t - tG) * 300)} v-46`, S, 8))).join(''), 'front');
    const three = [690, 980, .98, 900];
    const keys = t < tC ? [[tB, ...CAM.frame(...three), 'eo'], [tC, ...CAM.frame(690, 980, 1.03, 900)]] : t < tD ? [[tC, ...CAM.cu([OX, OP[1], 1, 1], .86)], [wW, ...CAM.cu([OX, OP[1], 1, 1], .96)], [tD, ...CAM.cu([OX + 10, OP[1] + 40, 1, 1], 1.0)]]
      : [[tD, ...CAM.frame(450, 930, 1.1, 880)], [tG, ...CAM.frame(440, 930, 1.14, 880), 'eo'], [tUp + .3, ...CAM.frame(400, 800, 1.08, 800), 'eo'], [c.d, ...CAM.frame(400, 800, 1.1, 800)]];
    return shot(c, keys, Ls, { free: 1, handheld: .2, dof: t >= tC && t < tD ? 2 : 0, shake: [tG, .25, 9] }); };

  // THE LIFT (new angle, from below): Chad curls Otis by the hood like a dumbbell. Otis has made his peace with it.
  const tent = P('M-176,-520 Q-150,-800 0,-968 Q150,-800 176,-520Z', '#7fae5a', 7) + L('M-60,-800 Q-20,-880 0,-940 M70,-790 Q30,-880 6,-940', '#5f8a43', 7);
  const liftShot = (c, tB, wH) => { const t = c.t, CX = 700, CY = 1800, CS = 1.4, W0 = 9.4, rp = q => .5 - .5 * cos(max(0, q - .12) * W0), HY = q => lerp(-640, -822, rp(q));
    const Ls = SET.cafe(c.T, { angle: 'toStreet', time: 'noon', pigeons: 0 }), hx = CX - 300 * CS, hy = CY + HY(t) * CS, sw = sin(max(0, t - .2) * W0 - .9) * 8, tF = wH + .34;
    Ls.add(G(CX, CY, CS, 0, chad(q => ({ ...act(q, [[0, 'grin'], [.9, 'smug', .2]]), armL: RIG.reach(-300, HY(q), -1), handL: 'fist', armR: AK(q, [[0, 'hip'], [.35, 'hip'], [.6, 'flex']]), handR: 'fist', chest: .3 + .5 * rp(q), turn: -.18, lean: -2 + 3 * rp(q), tilt: -4 * rp(q),
      ...A.gaze(q, [[0, [-300, -700]], [.8, 'cam']]), sq: 1 - .02 * rp(q) }), c)), 'act');
    Ls.add(G(hx, hy, 1, sw, G(0, 864, .9, 0, OW(q => ({ expr: 'deadpan', ...A.gaze(q, [[0, 'cam']]), armL: [150 + sin(q * W0 - 1.5) * 22, -380, 150 + sin(q * W0 - 1.9) * 40, -236], armR: [150 - sin(q * W0 - 1.5) * 22, -380, 150 - sin(q * W0 - 1.9) * 40, -236], shrug: 28, headY: 12,
      footL: [sin(q * W0 - 1.6) * 46, -26 - 20 * rp(q)], footR: [sin(q * W0 - 2.2) * 46, -12 - 26 * rp(q)], backExtra: tent, bodyExtra: flagL, blink: bmp(q, 1.1, 1.3) }), c))), 'act');
    Ls.add(fist(hx, hy, 1.35) + [0, 1, 2].map(i => L(`M${f(hx - 96 - i * 26)},${f(hy - 20 + i * 40)} v${f(-70 * (rp(t) - rp(t - .07)) * 6)}`, '#fff', 8, 'opacity=".8"')).join(''), 'act');
    // effort is for other people: one small sparkle on the biceps at the top of every rep
    Ls.add(star4(CX + 330, CY - 820, 1.1 * max(0, rp(t) - .7) / .3, '#fff', t * 200), 'front');
    const fp = q => { const a = [hx - 150, CY + HY(q) * CS + 250], k = eio(seg(q, tF, tB + .1)); return q < tF ? [a[0] + sin(q * 7) * 8, a[1] - 26 * pop(q, wH, .25)] : [lerp(a[0], CX - 40, k) + sin(k * PI * 2) * 60, lerp(a[1], CY - 700 * CS, k) - sin(k * PI) * 170]; };
    if (t > wH - .05) Ls.add(tenant(fp, t, 2.3, {}), 'front');
    return shot(c, [[0, 500, 1190, 1.12, 'eo'], [.5, 500, 1160, 1.2], [tB, 510, 1150, 1.26]], Ls, { free: 1, rot: -3, dof: 0, handheld: .25 }); };

  // =====================================================================================================
  // SQUEAL: four hundred pounds, one fly. The drop, the chair, the snort, the look.
  const squealS = c => { const t = c.t, wH = c.w('hundred'), wHe = c.w('He'), wOne = c.w('one'), E0 = c.end, say = c.say('bug'), sn = c.say('snort'), OX = OP[0] - 30, sayT = t - say.t, snT = t - sn.t;
    const tB = wHe - .12, tC = E0 + .14, tDr = E0 + .26, tTh = E0 + .42, tJ = E0 + .74, tCr = E0 + 1.1, tZ = E0 + 1.95, tO = E0 + 2.7, tDing = E0 + 2.98;
    const rep = q => 0, H = q => [-96, -894];
    if (t < tB) { _ots = ''; return liftShot(c, tB, wH); }
    const dk = seg(t, tDr, tTh), held = t < tDr, hw = hangAt(H(t)), ox = held ? hw[0] : lerp(hw[0], OX, eo(dk)), oy = held ? hw[1] : lerp(hw[1], OP[1], dk * dk) - (t > tTh ? abs(ring2(t - tTh, 18, 7)) * 26 : 0);
    const jk = seg(t, tJ, tCr), onCh = t >= tCr, wob = onCh ? ring2(t - tCr, 13, 1.1) * 7 + sin(t * 31) * 1.2 : 0, cx = lerp(CH[0], 1030, eio(jk)), cy = lerp(CH[1], 1452, jk) - sin(jk * PI) * 330;
    const nose = [CH[0] + 2, CH[1] - 668 * CH[2]];
    const ecu = t >= tB && t < tC; _ots = t >= tO ? 'cz' : t >= tZ ? 'co' : '';
    const Ls = terrace(c, { nb: 1, biscuit: 0, daisy: { faint: 1 }, rip: bmp(t, tTh, tTh + .5) + bmp(t, tCr, tCr + .5) });
    Ls.add(`<g transform="rotate(${f(wob)} 1030 1640)">` + SET.cafeChair(1030, 1, '#3d8c86') + '</g>', 'mid');
    Ls.add(`<g transform="rotate(${f(wob)} 1030 1640)">` + G(cx, cy, CH[2], 0, chad(q => { const o = { ...act(q, [[0, 'grin'], [wH, 'smug'], [tB + .15, 'confused', .15], [wOne + .1, 'scared', .2], [tC, 'scream', 'snap'], [sayT + 2.4, 'scared', .2]]), talk: say, shiver: q > wOne + .2 ? 1 : 0, sweat: q > wOne ? 1 : 0, chest: q < tB ? rep(q) * .5 : 0,
        ...A.gaze(q, [[0, [-240, -640]], [.9, 'cam'], [tB, [0, -640]], [tC, [-300, -400]], [tCr, [-500, -300]]]), crouch: onCh ? .45 : .5 * bmp(q, tJ - .12, tJ + .1), tip: onCh ? 1 : 0, turn: -.25 * sm(q, tC, tJ) };
      if (q < tDr) { o.armL = RIG.reach(H(q)[0], H(q)[1], -1); o.handL = 'fist'; o.armR = q < tB ? AK(q, [[0, 'hip'], [wH - .3, 'hip'], [wH, 'flex']]) : 'hip'; }
      else { o.armL = AK(q, [[tDr, 'up'], [tJ, 'startle'], [tCr, 'guard']]); o.armR = AK(q, [[tDr, 'up'], [tJ, 'startle'], [tCr, 'guard']]); o.handL = 'open'; o.handR = 'open'; }
      return o; }, c)) + '</g>', 'mid');
    if (!ecu && held) Ls.add(fist(CH[0] + H(t)[0] * CH[2], CH[1] + H(t)[1] * CH[2], 1.2), 'front');
    if (!ecu) Ls.add(G(ox, oy, 1, held ? sin(t * 8.6) * 6 : 0, OW(q => ({ sit: q < tDr ? 0 : sm(q, tDr, tTh), ...act(q, [[0, 'deadpan'], [tB, 'worried'], [tDr, 'shocked', 'snap'], [tTh + .1, 'dizzy', .15], [tCr + .2, 'confused', .2], [tZ + .5, 'surprised', .2], [tO + .15, 'shy', .25]]), shrug: q < tDr ? 26 : 6, turn: q > tCr ? .3 : 0,
      ...A.gaze(q, [[0, 'cam'], [tB, [300, -700]], [tTh + .2, [0, -600]], [tCr + .1, [700, -900]], [tZ + .4, [460, -620]]]), armL: q < tDr ? 'limp' : 'hold', armR: q < tDr ? 'limp' : 'hold', bodyExtra: flagL, blush: q > tO + .2 ? 1 : 0, headExtra: q > tDing && q < tDing + .5 ? star4(TOOTH[0], TOOTH[1], .42 * bmp(q, tDing, tDing + .5), '#fff', q * 200) : '' }), c)), 'act');
    if (!ecu) Ls.add(G(ZP[0], ZP[1], 1, 0, zoe(q => ({ sit: 1, ...act(q, [[0, 'awkward'], [1.2, 'frustrated', .2], [tB, 'confused'], [tC + .1, 'shocked', .12], [tCr + .3, 'shut', .2], [snT, 'laugh', .12], [tO + .2, 'happy', .25]]), talk: sn, turn: -.3 + .6 * sm(q, tJ, tCr) - .6 * sm(q, tO - .3, tO), ...A.laugh(q, snT, { dur: 1.1 }), ...A.gaze(q, [[0, [-420, -900]], [tC, [-240, -900]], [tCr, [300, -860]], [tO - .2, [-460, -600]]]),
      ...(q < tB ? A.facepalm(q, 1.0) : {}), armL: q < tB + .2 ? undefined : AK(q, [[tB + .2, 'hold'], [tCr + .3, 'hold'], [tCr + .55, 'cheek'], [tO, 'cheek'], [tO + .3, 'hold']]), armR: 'hold' }), c)), 'act');
    // the tenant: out of the hood, across to the nose, round and round the trainer, home
    const fp = q => { const a = [ox - 215, oy - 700], k1 = eio(seg(q, wH + .5, wOne - .05)); if (q < wH + .5) return [a[0], a[1] - 30 * pop(q, wH, .25)]; if (q < tC) return [lerp(a[0], nose[0], k1) + sin(k1 * PI * 3) * 70 * (1 - k1), lerp(a[1], nose[1] - 8, k1) - sin(k1 * PI) * 150];
      const k2 = sm(q, tO - .5, tO + .2), r = 190; return [lerp(cx + cos(q * 13) * r, OX - 215, k2), lerp(cy - 640 + sin(q * 17) * 130, OP[1] - 700, k2)]; };
    if (t > wH - .05) Ls.add(tenant(fp, t, t >= tB && t < tC ? 1.25 : 1.7, {}), 'front');
    if (t > tTh && t < tTh + .3) Ls.add([-1, 1].map(m => E(OX + m * (90 + (t - tTh) * 400), 1650, 40, 22, '#e9dcc0', 0, `opacity="${f(1 - (t - tTh) / .3)}"`)).join(''), 'front');
    let keys;
    if (t < tB) keys = [[0, ...CAM.frame(400, 800, 1.1, 800)], [tB, ...CAM.frame(400, 800, 1.14, 800)]];
    else if (t < tC) keys = [[tB, ...CAM.cu(CH, 1.0)], [wOne - .1, ...CAM.cu(CH, 1.1), 'eio'], [wOne + .25, nose[0], nose[1] + 90, 2.15], [tC, nose[0], nose[1] + 90, 2.25]];
    else if (t < tZ) keys = [[tC, ...CAM.frame(600, 960, .92, 900)], [tJ, ...CAM.frame(620, 960, .92, 900), 'eio'], [tCr, ...CAM.frame(730, 930, .96, 900)], [tZ, ...CAM.frame(740, 930, 1.0, 900)]];
    else if (t < tO) keys = [[tZ, ...CAM.cu(ZP, .86)], [tO, ...CAM.cu(ZP, .96)]];
    else keys = [[tO, ...CAM.cu([OX, OP[1], 1, 1], .86)], [c.d, ...CAM.cu([OX, OP[1], 1, 1], .98)]];
    return shot(c, keys, Ls, { free: 1, handheld: .2, dof: t >= tB && t < tC ? 2 : 0, shake: t < tB ? 0 : [tTh, .3, 12] }); };

  // =====================================================================================================
  // THE VOTE: one hoodie, one smell, one weakness.
  // Day 3 does not use the card screen of Day 1 and 2: a three-shot recap on the three phrases, then the frame itself splits into the two tomorrows.
  const V = { next: 'DAY 4', a: { word: 'HOODIE', col: '#7fd8ff' }, b: { word: 'FLY', col: '#9be564' } };
  const sceneT = id => TIMING.scenes.find(x => x.id === id), wAbs = (id, word) => { const sc = sceneT(id), w = sc.words.find(x => String(x.w).toUpperCase().replace(/[^A-Z0-9']/g, '') === word); return w ? w.s : sc.start; };
  const choice = c => { const t = c.t, a = c.w('One', 2) - .08, b = c.w('And') - .08, OX = OP[0] - 30, sx = OX + 56, sy = OP[1] - 96 - 386, fx = OX - 215, fy = OP[1] - 700;
    _ots = 'oz';
    const Ls = terrace(c, { nb: 1, biscuit: 0, daisy: { faint: 1 } });
    Ls.add(`<g transform="rotate(${f(sin(t * 31) * 1.4)} 1030 1640)">` + SET.cafeChair(1030, 1, '#3d8c86') + G(1030, 1452, CH[2], 0, chad(q => ({ expr: 'scared', shiver: 1.4, sweat: 1, crouch: .45, tip: 1, armL: 'guard', armR: 'guard', handL: 'open', handR: 'open', lookAt: [cos(q * 9) * 230, -640 + sin(q * 13) * 120], blink: 0 }), c)) + '</g>', 'mid');
    Ls.add(G(OX, OP[1], 1, 0, OW(q => ({ sit: 1, ...act(q, [[0, 'shy'], [a, 'surprised', .15], [a + .4, 'happy', .2]]), turn: .1, blush: 1, armL: 'hold', armR: 'hold', bodyExtra: flagL, ...A.gaze(q, [[0, [200, -400]], [a - .1, [-215, -700]]]) }), c)), 'act');
    Ls.add(G(ZP[0], ZP[1], 1, 0, zoe(q => ({ sit: 1, expr: 'happy', turn: .3, lookAt: [300, -860], armL: 'hold', armR: 'cheek' }), c)), 'act');
    if (t < a) { const bub = i => { const k = ((c.T * (.9 + i * .23) + i * .37) % 1); return C(sx - 22 + i * 22, sy - k * 34, 5 + k * 10, 'none', 4, `stroke="#f3d36b" opacity="${f(1 - k)}"`); };
      Ls.add(stinkAt(c.T, sx - 4, sy - 14, 3, .6) + [0, 1, 2].map(bub).join('') + SET.kit.steamUp(c.T, sx - 150, sy + 60, 3, 90, '#fff', 150, .55), 'front');
      return shot(c, [[0, sx + 40, sy - 40, 1.9, 'eo'], [.35, sx, sy + 150, 2.7], [a, sx - 4, sy + 156, 2.95]], Ls, { dof: 2, handheld: .2 }); }
    if (t < b) { const u = t - a;                                // the smell has a fan: she breathes it in like sea air
      Ls.add([0, 1, 2].map(i => { const k = ((c.T * .9 + i / 3) % 1); return G(lerp(sx - 40, fx + 20, k), lerp(sy - 60, fy + 30, k) - sin(k * PI) * 40, .5 + k * .2, -30, `<path d="M0,0 q22,-22 0,-44 q-22,-22 0,-44" fill="none" stroke="#a6e05a" stroke-width="12" stroke-linecap="round" opacity="${f(sin(k * PI) * .9)}"/>`); }).join('')
        + tenant(q => [fx + sin(q * 5) * 14, fy + cos(q * 7) * 10 - 16 * abs(sin((q - a) * 7))], t, 2.6, {}) + G(fx + 46, fy - 52, 1, 0, P('M0,0 q-10,-18 0,-30 q10,12 0,30Z', '#ff8fc7', 4, `opacity="${f(bmp(u, .15, .9))}" transform="translate(0 ${f(-u * 50)}) scale(${f(.8 + u * .5)})"`)), 'front');
      return shot(c, [[a, fx + 120, fy + 120, 2.1, 'eo'], [a + .3, fx + 40, fy + 40, 2.9], [b, fx + 30, fy + 30, 3.15]], Ls, { dof: 2, handheld: .2 }); }
    Ls.add(tenant(q => [1030 + cos(q * 9) * 230, 1452 - 640 * CH[2] + 200 + sin(q * 13) * 120], t, 2.2, {}), 'front');
    return shot(c, [[b, 1000, 900, 1.2, 'eo'], [b + .3, 1010, 850, 1.42], [c.d, 1015, 840, 1.5]], Ls, { free: 1, rot: 4, handheld: .3, dof: 0, shake: [b, .25, 8] }); };

  // the split: left the washed tomorrow, right the armed one. One composition for optA, optB and outro; everything runs on the global clock.
  const voteSplit = (c, stage) => { _ots = 'c'; const T0 = sceneT('optA').start, g = c.T, vt = g - T0, S0 = c.T - c.t, tB = sceneT('optB').start, tO = sceneT('outro').start;
    const wMoves = wAbs('optA', 'MOVES'), wWash = wAbs('optA', 'WASH'), wStink = wAbs('optB', 'STINK'), wBody = wAbs('optB', 'BODYGUARD'), wWord = wAbs('outro', 'WORD'), wFor = wAbs('outro', 'FOREVER');
    const actA = g < tB ? 1 - 0 * vt : g < tO ? 1 - sm(g, tB, tB + .25) : sm(g, tO, tO + .25), actB = g < tB ? sm(g, tB - .01, tB) : 1, kIn = eo(vt / .1);
    const rays = (x, col) => Array.from({ length: 9 }, (_, i) => G(x, 1000, 1, i * 40 + g * 9, P('M0,0 L-110,-1700 L110,-1700Z', col, 0, 'opacity=".22"'))).join('');
    const panel = (side, bg, ray, act, inner) => { const x0 = side ? 540 : 0, pulse = 1 + .035 * act + .012 * sin(g * 5) * act;
      return `<clipPath id="vsp${side}"><rect x="${x0}" y="0" width="540" height="${H}"/></clipPath><g transform="translate(${f((side ? 1 : -1) * (1 - kIn) * 160)} 0)"><g clip-path="url(#vsp${side})"><rect x="${x0}" y="0" width="540" height="${H}" fill="${bg}"/>${rays(x0 + 270, ray)}`
        + `<ellipse cx="${x0 + 270}" cy="1690" rx="230" ry="34" fill="#0b0a1a" opacity=".35"/><g transform="translate(${x0 + 270} 1650) scale(${f(pulse)}) translate(${-(x0 + 270)} -1650)">${inner}</g><rect x="${x0}" y="0" width="540" height="${H}" fill="#0b0a1a" opacity="${f(.5 * (1 - act))}"/></g></g>`; };
    // LEFT: washed. He hugs the clean hoodie; the tenant packs and leaves in tears on "moves out"
    const lf = q => { const u = q - wMoves, a = [270 - 222, 1650 - 548]; return u < 0 ? [a[0] + sin(q * 4) * 5, a[1] + cos(q * 5) * 4] : [a[0] - u * 150 - sin(u * 9) * 30, a[1] - u * u * 1500 - u * 200]; };
    const lp = lf(g), gone = g - wMoves > .9;
    const left = [0, 1, 2, 3, 4, 5].map(i => { const k = ((g * (.22 + i * .04) + i * .31) % 1); return C(60 + i * 84 + sin(g * 2 + i) * 20, 1700 - k * 1300, 12 + (i % 3) * 9, 'none', 5, `stroke="#fff" opacity="${f(.5 * sin(k * PI))}"`); }).join('')
      + G(270, 1650, 1.25, 0, OW(q => { const G_ = q + S0; return { ...act(G_, [[T0, 'happy'], [wWash, 'ecstatic', .15], [wMoves + .3, 'relieved', .2], [tO, 'happy', .2], [wWord, 'grin', .15]]), armR: 'hug', armL: 'hug', handR: 'open', handL: 'open', tilt: 5 * sin(G_ * 2.2), hop: -18 * abs(sin(G_ * 4.4)) * (G_ < tB || G_ > tO ? 1 : 0), ...A.gaze(G_, [[T0, 'cam'], [wMoves, [-300, -1100]], [wMoves + .8, 'cam']]), tip: G_ < tB ? .6 : 0 }; }, c))
      + sparkles(g, 270, 1650 - 430, 250, 6, '#fff')
      + (gone ? '' : tenant(lf, g, 3.1, { case: 1 }) + [0, 1].map(i => { const k = ((g * 1.6 + i * .5) % 1); return P('M0,0 q-9,16 0,22 q9,-6 0,-22Z', '#7fd8ff', 3, `transform="translate(${f(lp[0] + 30 - i * 60)} ${f(lp[1] + 20 + k * 90)})" opacity="${f(1 - k)}"`); }).join(''));
    // RIGHT: armed. The stink stays, the tenant is promoted, and Chad keeps finding out
    const peek = q => { const k = ((q - T0) * .62) % 1; return k < .45 ? eo(k / .25) : 1 - eo((k - .45) / .12); }, dart = q => q > tB ? bmp(((q - T0) * .62) % 1, .38, .62) : 0;
    const rf = q => { const a = [810 - 222, 1650 - 548], d = dart(q); return [a[0] + sin(q * 5) * 6 + d * 250, a[1] + cos(q * 6) * 5 - d * 60]; };
    const right = G(1040 + 300 * (1 - peek(g)), 1640, .8, 0, chad(q => { const G_ = q + S0; return { expr: dart(G_) > .2 ? 'scream' : 'scared', shiver: 1.2, sweat: 1, armL: 'guard', armR: 'guard', handL: 'open', handR: 'open', lookAt: [-420, -760], turn: -.3 }; }, c))
      + G(810, 1650, 1.25, 0, OW(q => { const G_ = q + S0; return { ...act(G_, [[T0, 'calm'], [tB, 'smug', .15], [wBody, 'evil', .2], [wBody + .9, 'smug', .2], [wWord, 'grin', .15]]), armR: 'cross', armL: 'cross', chest: .6 * sm(G_, tB, tB + .3), tilt: -3 + 2 * sin(G_ * 1.8), ...A.gaze(G_, [[T0, 'cam'], [wBody, [300, -600]], [wBody + .7, 'cam']]), hop: -14 * bmp(G_, wStink, wStink + .3) }; }, c))
      + stinkAt(g, 810 - 215, 1650 - 330, 2, 1.1) + stinkAt(g + .4, 810 + 215, 1650 - 300, 2, 1.1) + tenant(rf, g, 3.1, { hat: 1 });
    const plate = (word, x, col, k, act) => k <= 0 ? '' : G(x, 322, k * (1 + .06 * act), -2 + 4 * (x > 540), R(-textW(word, 124, 'cap', 3) / 2 - 44, -112, textW(word, 124, 'cap', 3) + 88, 168, 26, S, 0, 'transform="translate(0 10)"') + R(-textW(word, 124, 'cap', 3) / 2 - 44, -112, textW(word, 124, 'cap', 3) + 88, 168, 26, col, 8) + T(word, 0, 22, 124, S, { font: 'cap', sw: 0, ls: 3 }), .45 + .55 * act);
    const mid = `<path d="M540,-20 L556,470 L524,560 L540,${H + 20}" fill="none" stroke="${S}" stroke-width="26" stroke-linejoin="round"/><path d="M540,-20 L556,470 L524,560 L540,${H + 20}" fill="none" stroke="#fff" stroke-width="10" stroke-linejoin="round"/>`;
    const orK = pop(vt, .3, .3) * (g < tO ? 1 : 1 - seg(g, tO, tO + .12)), cta = g > tO + .1 ? tag('COMMENT ONE WORD', 540, 505, 62, COL.yellow, S, -2, pop(g, tO + .1, .3) * (1 + .03 * sin(g * 8)), 'cap') : '';
    return full(panel(0, '#1d4f6e', '#7fd8ff', actA, left) + panel(1, '#2f4a1f', '#9be564', actB, right), '#17142b') + (kIn > .9 ? mid : '')
      + qc('text', qcBox(40, 215, 1000, 200) + plate('HOODIE', 270, V.a.col, pop(vt, .1, .3), actA) + plate('FLY', 810, V.b.col, pop(vt, .2, .3), actB), 'HOODIE | FLY')
      + G(540, 515, orK, 0, C(0, 0, 58, S, 0) + C(0, 0, 50, '#17142b', 0) + C(0, 0, 50, 'none', 6, 'stroke="#ffd23f"') + T('OR', 0, 20, 52, '#fff', { font: 'cap', sw: 0 })) + cta
      + (g > wFor && g < wFor + .35 ? `<rect width="${W}" height="${H}" fill="#fff" opacity="${f(.3 * (1 - (g - wFor) / .35))}"/>` : ''); };
  const optA = c => voteSplit(c, 1), optB = c => voteSplit(c, 2), outro = c => voteSplit(c, 3);

  // =====================================================================================================
  // TEASE: tomorrow in one picture. Zoe already dances; Otis is pulled up; the chair gives its opinion of Chad.
  const tease = c => { const t = c.t, wO = c.w('Otis'), wD = c.w('dance'), wC = c.w('Chad'), wCo = c.w('coming'), E0 = c.end, tB = wC - .14, tCk = wCo + .12, t0 = E0 + .45, OX = OP[0] - 30;
    const up = sm(t, wO - .1, wO + .3), fall = max(0, t - tCk - .08), wob = t < tCk ? sin(t * 26) * 1.6 + 5 * bmp(t, wC, wC + .5) : 0;
    _ots = t < tB || t > tCk + .1 ? 'c' : 'oz';
    const Ls = terrace(c, { nb: 1, biscuit: 0, daisy: { faint: 1 }, rip: bmp(t, tCk + .3, tCk + .8) });
    Ls.add(`<g transform="rotate(${f(wob + min(fall * 160, 62))} 1080 1640)">` + SET.cafeChair(1030, 1, '#3d8c86') + '</g>', 'mid');
    Ls.add(G(1030 + fall * 60, 1452 + min(fall * fall * 2600, 520), CH[2], wob + min(fall * 110, 40), chad(q => ({ ...act(q, [[0, 'scared'], [tB + .15, 'grin', .15], [tCk, 'shocked', 'snap']]), shiver: q < tB ? 1 : .3, sweat: 1, crouch: .45, tip: 1, ...A.gaze(q, [[0, [-500, -300]], [tB + .1, 'cam']]),
      armL: AK(q, [[0, 'guard'], [tB, 'guard'], [tB + .25, 'hip'], [tCk, 'hip'], [tCk + .12, 'up']]), armR: AK(q, [[0, 'guard'], [tB, 'guard'], [tB + .25, 'thumb'], [tCk, 'thumb'], [tCk + .12, 'up']]), handR: q > tB + .1 && q < tCk ? 'thumb' : 'open' }), c)), 'mid');
    const dz = q => sin(q * 9.5);
    Ls.add(G(ZP[0] - 40 * up, ZP[1], 1, 0, zoe(q => ({ sit: 1 - sm(q, .1, .4), expr: q > tCk + .1 ? 'surprised' : 'ecstatic', ...A.bounce(q, .3), hipX: 26 * dz(q) * sm(q, .4, .7), tilt: 7 * dz(q), turn: -.25 + (q > tCk + .1 ? .5 : 0), hop: 14 * abs(dz(q)) * sm(q, .4, .7),
      armR: AK(q, [[0, 'hold'], [.35, 'up'], [.8, 'wave'], [1.25, 'up'], [1.7, 'wave'], [2.2, 'up']]), armL: AK(q, [[0, 'hold'], [wO - .1, 'hold'], [wO + .15, RIG.reach(-240, -520, -1), eo]]), handL: 'fist', ...A.gaze(q, [[0, [-460, -620]], [tCk + .12, [300, -500]]]) }), c)), 'act');
    Ls.add(G(OX + 60 * up, OP[1], 1, -7 * up + 3 * dz(t) * up, OW(q => ({ sit: 1 - sm(q, wO - .05, wO + .3), ...act(q, [[0, 'shy'], [wO - .1, 'shocked', .12], [wD, 'panicked', .15], [tCk + .1, 'surprised', .15]]), sweat: 1, turn: .3, shrug: 14 * up,
      armR: AK(q, [[0, 'hold'], [wO - .1, 'hold'], [wO + .15, RIG.reach(250, -560, 1), eo]]), armL: AK(q, [[0, 'hold'], [wO + .1, 'out'], [wD, 'startle']]), handR: 'fist', bodyExtra: flagL, ...A.gaze(q, [[0, [460, -620]], [wD, 'cam'], [tCk + .1, [700, -500]]]) }), c)), 'act');
    Ls.add(tenant(q => [OX + 60 * up - 215 + sin(q * 6) * 10, OP[1] - 700 - 96 * up + cos(q * 8) * 8], t, 1.7, {}), 'front');
    if (fall > .28 && fall < .6) Ls.add([-1, 1].map(m => E(1100 + m * (90 + (fall - .28) * 500), 1650, 60, 30, '#e9dcc0', 0, `opacity="${f(1 - (fall - .28) / .32)}"`)).join(''), 'front');
    const keys = t < tB ? [[0, ...two(1.02)], [wO, ...two(1.0), 'eio'], [wO + .35, ...CAM.frame(560, 960, 1.12, 860)], [tB, ...CAM.frame(565, 950, 1.16, 860)]] : [[tB, ...CAM.frame(930, 880, 1.2, 800)], [tCk, ...CAM.frame(940, 880, 1.27, 800), 'ei'], [tCk + .35, ...CAM.frame(760, 1040, .95, 900), 'eo'], [c.d, ...CAM.frame(750, 1040, .98, 900)]];
    const art = shot(c, keys, Ls, { free: 1, handheld: .2, shake: [tCk + .36, .35, 14] });
    return t < t0 ? art : (t < t0 + .25 ? art : '') + endCard(c, { next: 'DAY 4', a: V.a, b: V.b, t0 }); };
  const ALL = { hook, tv: tvS, white, cafe, works, four, faint, stain: stainS, fly: flyS, shadow: shadowS, chad: chadS, squeal: squealS, choice, optA, optB, outro, tease };
  window.ART = {}; for (const k in ALL) window.ART[k] = c => { _ots = ''; return ALL[k](c); };
})();
