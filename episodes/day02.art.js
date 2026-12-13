// Day 2, "The Forehead": one drawing function per scene id of day02.script.js. Every frame is a pure function of the scene context c.
// Story source: series bible, section 7. Otis's look comes from cast.js (O1 = mop until `reveal`, O2 = short hair from then on).
(() => {
  const A = ACT, PI = Math.PI, sin = Math.sin, cos = Math.cos, abs = Math.abs, max = Math.max, min = Math.min;
  const sal = RIG.actor(SAL), zoe = RIG.actor(ZOE);
  const sm = (t, a, b) => { const x = clamp((t - a) / (b - a)); return x * x * (3 - 2 * x); };      // 0..1 eased between a and b
  const bump = (t, a, b) => t <= a || t >= b ? 0 : sin(PI * (t - a) / (b - a));                    // 0 -> 1 -> 0
  const ring2 = (d, w = 24, z = 8) => d <= 0 ? 0 : Math.exp(-d * z) * sin(d * w);                  // decaying wobble after an impact
  const sub = (c, t0) => ({ ...c, t: c.t - t0 });                                                // scene context of a shot that starts at t0
  const f = v => (+v).toFixed(1);
  const INK = S, CAPE = '#f4f6fb', STRIPE = '#9fc5f0';

  // ---------- Sal's barber cape (bible: on Otis from `combs` to the end of the episode) ----------
  // worn in front at the barber's: spread it into the character parameters. up 0..1 pulls the collar over the nose (his new way of hiding)
  const capeFold = up => up <= .01 ? '' : G(0, (1 - up) * 190, 1, 0, P('M-186,-650 Q-150,-690 -96,-664 Q0,-636 96,-664 Q150,-690 186,-650 Q214,-560 232,-470 Q0,-430 -232,-470 Q-214,-560 -186,-650Z', CAPE, 7) + L('M-110,-660 Q-126,-560 -140,-462 M-36,-650 Q-40,-550 -46,-452 M36,-650 Q40,-550 46,-452 M110,-660 Q126,-560 140,-462', STRIPE, 9) + L('M-150,-610 q20,14 44,6 M120,-600 q20,10 36,-4', 'rgba(0,0,0,.12)', 7));
  const capeFront = (up = 0, w = 1.22) => ({
    bodyExtra: P(`M-88,-532 Q0,-496 88,-532 Q${166 * w},-500 ${186 * w},-176 Q0,-128 ${-186 * w},-176 Q${-166 * w},-500 -88,-532Z`, CAPE, 7)
      + L(`M-44,-508 Q-66,-380 ${-96 * w},-166 M0,-500 V-150 M44,-508 Q66,-380 ${96 * w},-166`, STRIPE, 9) + P('M-88,-532 Q0,-496 88,-532 Q0,-462 -88,-532Z', '#dfe6f2', 6),
    capeUp: up });
  // worn behind, like a cloak (street, call, bathroom): the hoodie and its stain stay visible. fly: -1 | 1 = it streams to that side (he runs the other way)
  const capeBack = (t, fly = 0, up = 0) => { const w = sin(t * 17) * 16 * abs(fly), w2 = sin(t * 17 + 1.4) * 22 * abs(fly), d = fly;
    return { backExtra: d ? P(`M-60,-528 Q${f(d * 150)},${f(-560 + w)} ${f(d * 330)},${f(-520 + w2)} L${f(d * 372)},${f(-360 - w)} Q${f(d * 220)},${f(-330 + w2)} ${f(d * 120)},${f(-300 + w)} Q0,-420 60,-528Z`, CAPE, 7) + L(`M${f(d * 80)},-470 Q${f(d * 200)},${f(-470 + w)} ${f(d * 350)},${f(-440 + w2)}`, STRIPE, 9)
        : P(`M-112,-524 Q-196,-400 -214,-214 Q0,-180 214,-214 Q196,-400 112,-524Z`, CAPE, 7) + L('M-170,-300 V-204 M170,-300 V-204', STRIPE, 9),
      bodyExtra: P('M-74,-534 Q0,-500 74,-534 Q0,-474 -74,-534Z', '#dfe6f2', 6) + P('M-8,-506 l-30,22 l10,-30Z M8,-506 l30,22 l-10,-30Z', CAPE, 5) + C(0, -508, 9, CAPE, 5), capeUp: up }; };
  // apply cape parameters: the fold over the face lives in the head (headExtra), so it follows every head move
  const worn = (o, cape) => { const { capeUp, ...rest } = cape; return { ...o, ...rest, headExtra: (o.headExtra || '') + capeFold(capeUp || 0) }; };

  // ---------- the fly's front door in the mop (head coordinates). open 0..1; mailbox: 0 once it has fallen off ----------
  const DOOR = [168, -912];
  const flyDoor = (open = 0, o = {}) => G(DOOR[0], DOOR[1], 1, 10, R(-24, -34, 48, 68, 6, '#2a1a12', 5) + G(-22, 0, [max(.12, cos(clamp(open) * 1.45)), 1], 0, R(0, -31, 44, 62, 4, '#c0392b', 4) + C(35, 3, 4.5, '#ffd23f', 0))
    + R(-30, 34, 60, 11, 4, '#8a6a4a', 3) + (o.mailbox === 0 ? '' : G(46, 4, 1, o.mailRot || 0, L('M0,30 V4', INK, 6) + R(-15, -16, 30, 20, 5, '#7fd8ff', 3.5) + L('M15,-12 v-10 h8', '#e0352f', 4))));
  // the fly as an actor: suitcase, lease, coin, heart eyes
  const flyGal = (x, y, s, t, o = {}) => G(x, y, s, o.rot || 0, (o.lease ? G(-18, 14, 1, -30, R(-5, -16, 10, 32, 4, '#fff8e8', 2.5) + L('M-5,-2 h10', '#e0352f', 2.5)) : '') + fly(0, 0, 1, o.still ? 0 : t)
    + (o.case ? G(15, 17, 1, sin(t * 7) * 8, R(-10, 0, 22, 16, 3, '#b3312e', 2.5) + L('M-4,0 q5,-7 10,0', INK, 2.5)) : '') + (o.coin ? C(-16, 12, 8, '#ffd23f', 2.5) : '')
    + (o.leg ? L('M-10,8 l-22,10', INK, 3.5) : '') + (o.hearts ? heart(-5, -3, .09, '#ff4d7e') + heart(5, -3, .09, '#ff4d7e') : ''));
  const trail = (pts, k = 1) => { let d = ''; const n = Math.floor((pts.length - 1) * clamp(k)); for (let i = 0; i <= n; i++) d += (i ? 'L' : 'M') + f(pts[i][0]) + ',' + f(pts[i][1]) + ' '; return n > 0 ? L(d, '#fff', 5, 'stroke-dasharray="4 16" opacity=".85"') : ''; };

  // ---------- Big Rosa and Sal's small props ----------
  const rosa = (t, on = 1, s = 1.7) => G(0, 0, s, 0, trimmer(0, 0, 1, 0, on ? t : 0) + T('BIG ROSA', 26, 36, 30, '#8a2a12', { font: 'fun', sw: 0 }) + L('M-56,-28 h60', 'rgba(255,255,255,.55)', 7) + C(96, -44, 10, '#2c2a3a', 4));
  const espresso = (r = 0) => G(0, 0, 1, r, P('M-20,-34 h40 q0,34 -20,34 q-20,0 -20,-34Z', '#fff', 5) + L('M20,-26 q16,2 2,18', INK, 5) + E(0, -34, 20, 5, '#5a3a24', 4) + E(0, 6, 30, 7, '#fff', 4));
  const radio = (x, y, t, on = 1) => G(x, y, 1, 0, L('M30,-84 l34,-66', INK, 6) + R(-70, -86, 140, 86, 12, '#8a5e3c', 7) + C(-30, -44, 26, '#2c2a3a', 5) + C(-30, -44, 10 + (on ? sin(t * 22) * 3 : 0), '#6a6f8a', 0) + R(14, -66, 42, 14, 4, '#ffe27a', 4) + C(24, -30, 7, '#cfd3e6', 4) + C(46, -30, 7, '#cfd3e6', 4))
    + (on ? [0, 1, 2].map(i => { const k = (t * .55 + i / 3) % 1; return G(x - 20 + sin(t * 2 + i * 2) * 26 + k * 70, y - 110 - k * 220, .9 + k * .4, sin(t * 3 + i) * 14, E(0, 0, 13, 10, INK, 0) + L('M12,0 V-44 q14,2 18,16', INK, 6), sin(k * PI)); }).join('') : '');
  const photo = (x, y, r, col, sig, hair) => G(x, y, 1, r, R(-74, -92, 148, 184, 6, '#fff8e8', 7) + R(-58, -76, 116, 116, 4, col, 5) + C(0, -8, 34, '#e9b98f', 5) + hair + L(`M-40,62 q14,-18 26,0 t26,0 t26,-6`, sig, 5));
  const photoWall = x0 => [['#bfe3ff', '#3a2a22', P('M-36,-20 q36,-50 72,0 q-10,-22 -36,-22 q-26,0 -36,22Z', '#3a2a22', 5)], ['#ffd9e2', '#b3312e', P('M-34,-14 q8,-44 34,-34 q26,-10 34,34 q-34,-22 -68,0Z', '#e8c14a', 5)], ['#d8f5c8', '#3d4f7c', P('M-30,-26 l12,-22 l12,16 l12,-20 l12,20 l12,-16 v24Z', '#2a2638', 5)],
      ['#ffe9b0', '#3a2a22', P('M-36,-12 q0,-40 36,-40 q36,0 36,40 q-36,-16 -72,0Z', '#8a5e3c', 5)], ['#e2d9ff', '#b3312e', P('M-34,-18 q34,-40 68,0 l-8,-14 q-26,-20 -52,0Z', '#c98d62', 5)], ['#c9f0ee', '#3d4f7c', P('M-36,-16 q10,-36 36,-36 q26,0 36,36 q-18,-14 -36,-14 q-18,0 -36,14Z', '#f6d55c', 5)]]
    .map((p, i) => photo(x0 + (i % 3) * 200, 420 + Math.floor(i / 3) * 230 + (i % 2) * 18, (i % 2 ? 3 : -3) + (i === 4 ? 2 : 0), p[0], p[1], p[2])).join('');
  // the pine-tree air freshener: curl 0 = fresh, 1 = it has smelled the hoodie
  const freshener = (x, y, t, curl = 0) => { const sw = sin(t * 1.7) * 5 * (1 - curl) + ring2(curl > 0 && curl < 1 ? curl : 0, 20, 3) * 8; return G(x, y, 1, sw, L('M0,0 V120', INK, 4) + G(0, 120, [1 - .45 * curl, 1 - .3 * curl], curl * 38, P('M0,0 l-34,46 h16 l-28,40 h18 l-30,44 h116 l-30,-44 h18 l-28,-40 h16Z', curl > .5 ? '#7c8f4a' : '#3d9a5a', 5) + R(-9, 130, 18, 20, 3, '#8a5e3c', 4)) + (curl > .3 ? G(46, 150, clamp(curl * 1.4), 0, L('M0,0 q10,-12 0,-24 q-10,-12 0,-24', '#a6e05a', 6)) : '')); };
  const violinCase = (x, y, open = 0, dust = 1) => G(x, y, 1, 0, P('M-190,0 q-30,-60 20,-84 q60,-24 120,-6 q50,-40 130,-20 q60,20 40,80 q-10,30 -40,30Z', '#3a2a22', 7) + L('M-150,-6 q150,-30 330,-10', '#5a4232', 6) + R(-40, -22, 26, 22, 4, '#ffd23f', 4) + R(110, -30, 26, 22, 4, '#ffd23f', 4)
    + (dust ? [[-120, -70], [-20, -96], [90, -104], [200, -88]].map((p, i) => E(p[0], p[1], 26, 7, '#cfc6b4', 0, 'opacity=".55"')).join('') : ''));
  // window blind (entrance angle window is x 90-650, y 330-820). k 0 = up, .5 = half down, 1 = down
  const blind = k => { const h = 60 + 430 * clamp(k); let s = R(84, 322, 572, h, 6, '#e8d9b0', 7); for (let y = 352; y < 322 + h - 10; y += 34) s += L(`M92,${y} H648`, '#c9b480', 5); return s + L(`M600,${322 + h} v60`, INK, 4) + C(600, 322 + h + 66, 9, '#c0392b', 4); };

  // ---------- small graphic helpers ----------
  const stamp = (c, text, t0, hold, y = 1180, col = COL.red) => { const d = c.t - t0; if (d < 0 || d > hold) return ''; const k = eo(d / .18), out = 1 - sm(d, hold - .15, hold);
    return G(540, y, 1 + (1 - k) * .5, -4, tag(text, 0, 0, 68, col, '#fff', 0, 1), k * out); };
  const docLabel = (text, x, y, k = 1, size = 40) => k <= 0 ? '' : qc('text', G(x, y, 1, 0, T(text, 0, 0, size, '#fff', { font: 'label', sw: size * .2 }) + qcBox(-textW(text, size, 'label') / 2 - 6, -size * .82, textW(text, size, 'label') + 12, size * 1.06), clamp(k)), text);
  const dots = (x0, y0, x1, y1, k = 1) => k <= 0 ? '' : L(`M${f(x0)},${f(y0)} L${f(lerp(x0, x1, clamp(k)))},${f(lerp(y0, y1, clamp(k)))}`, '#fff', 7, 'stroke-dasharray="2 18"');
  const vhs = (t, k = 1) => { let s = `<rect width="${W}" height="${H}" fill="#2b2f73" opacity="${(.18 * k).toFixed(2)}"/>`; for (let i = 0; i < 5; i++) { const y = ((t * (900 + i * 260) + i * 400) % 2100) - 90; s += `<rect y="${f(y)}" width="${W}" height="${14 + i * 9}" fill="#fff" opacity="${(.32 * k).toFixed(2)}"/><rect y="${f(y + 26)}" width="${W}" height="6" fill="#15131f" opacity="${(.4 * k).toFixed(2)}"/>`; } return s; };
  const hairBits = (t, n, col = '#e8742a', seed = 0, spd = 1) => { let s = ''; for (let i = 0; i < n; i++) { const k = ((t * spd * (.9 + rnd(i + seed) * .9) + rnd(i * 3 + seed)) % 1), a = rnd(i * 7 + seed) * 6.28, r = 100 + k * 1300, sc = .8 + k * 3.2;
      s += `<path d="M0,0 l18,-26 l10,28Z" fill="${col}" stroke="${INK}" stroke-width="3" stroke-linejoin="round" transform="translate(${f(540 + cos(a) * r)} ${f(800 + sin(a) * r * 1.2)}) rotate(${f(t * 300 + i * 50)}) scale(${sc.toFixed(2)})" opacity="${(sin(k * PI)).toFixed(2)}"/>`; } return s; };

  // =====================================================================================================
  // THE HOOK FRAME (used by `hook`, rewound in `voted`, repeated in `rosa`: the repeated frame means "we are back")
  // =====================================================================================================
  const SALP = [560, 1720, 1.18];
  // shot A: low angle on Sal from the chair. He yanks the cord (0 - .34), Big Rosa roars.
  const hookA = (c, o = {}) => { const L0 = SET.barbershop(c.T, { angle: 'bench', time: 'dusk', fg: 0, clockWall: 0 }), t0 = .2;
    L0.add(blind(o.blind == null ? .5 : o.blind), 'bg');
    L0.add(G(SALP[0], SALP[1], [SALP[2], SALP[2] * 1.06], 0, sal(q => { const on = q > t0 + .3, aL = AK(q, [[0, [70, -410, -176, -452]], [t0, [70, -410, -176, -452]], [t0 + .2, [236, -560, 236, -676]], [t0 + .5, [226, -520, 214, -600]], [t0 + .9, [216, -400, 60, -330]]]), hw = [-aL[2], aL[3]], rv = on ? sin(q * 61) : 0;
      return { goggles: 1, ...act(q, [[0, 'determined'], [t0 + .36, 'grin']]), armR: [214 + rv * 3, -372, 150 + rv * 4, -378 + rv * 3], handR: 'fist', armL: aL, handL: 'fist',
        itemR: G(0, 0, 1, -8 + rv * 1.2, rosa(c.T, on)), itemL: q < t0 + .62 ? L(`M0,0 L${f(338 - hw[0])},${f(-470 - hw[1])}`, INK, 5) + R(-14, -8, 28, 16, 6, '#2c2a3a', 4) : '',
        lean: K(q, [[0, 3], [t0, 5], [t0 + .2, -6], [t0 + .5, -2]]) + rv * .5, crouch: 12 * bump(q, 0, t0 + .12), chest: on ? .6 : 0, shiver: on ? .7 : 0, stache: on ? sin(q * 47) * .9 : 0, stacheUp: on ? .5 : 0, shrug: on ? 8 : 0,
        ...A.gaze(q, [[0, [200, -460]], [t0 + .42, 'cam']]), life: .6 }; }, c)));
    return shot(c, [[0, ...CAM.med(SALP, .96), 'eo', 5], [t0 + .34, ...CAM.med(SALP, 1.06), 'eio', 4], [2.2, ...CAM.med(SALP, 1.14), 'eio', 3]], L0, { shake: [t0 + .32, 2.6, 13], vig: .35, dof: 2 }); };
  // shot B: high angle on Otis in the chair. He sinks into the cape; the fly looks out of her door, sees the blade and slams it (t = seconds in the shot)
  const OCH = [540, 1600, 1, 1];
  const hookB = (c, o = {}) => { const L0 = SET.barbershop(c.T, { angle: 'chair', time: 'dusk', clockWall: 0 }), t = c.t, out = bump(t, .28, .86), slam = t > .84 ? 0 : sm(t, .16, .3);
    const who = O1(q => worn({ sit: 1, ...act(q, [[0, 'worried'], [.12, 'scared']]), armL: 'grip', armR: 'grip', zL: 1, zR: 1, crouch: 40 * sm(q, .1, .7), headY: 30 * sm(q, .1, .7), shrug: 20 * sm(q, .05, .4), shiver: .5,
      ...A.gaze(q, [[0, [260, -900]]]), flies: 0, blink: false,
      headExtra: flyDoor(slam, {}) + G(DOOR[0] + 6 + 34 * out, DOOR[1] - 4 - 10 * out, 1, 0, slam > .2 ? flyGal(0, 0, 1.5, c.T, { case: 1 }) : '') }, capeFront(sm(q, .15, .7))), c);
    L0.add(SET.barberChair(OCH[0], 1660, 1, { who }));
    return shot(c, [[0, ...CAM.cu(OCH, .8), 'eio', -4], [.5, ...CAM.frame(OCH[0] + 60, 1660 - 60 - 596, 1.75, 800), 'eio', -5], [1.2, ...CAM.frame(OCH[0] + 90, 1660 - 60 - 640, 1.95, 800), 'eio', -3]], L0, { shake: [0, 2.5, 9], vig: .3 })
      + ''; };
  const burstStar = r => `<path d="${Array.from({ length: 12 }, (_, i) => { const a = i * PI / 6, q = i % 2 ? r * .45 : r; return (i ? 'L' : 'M') + f(cos(a) * q) + ',' + f(sin(a) * q); }).join(' ')}Z" fill="#fff" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>`;

  const todo = c => `<rect width="${W}" height="${H}" fill="#3d4f7c"/>` + G(540, 1500, 1, 0, O2({ expr: 'neutral' }, c)) + T(c.id, 540, 700, 80, '#fff');
  const ART = {};

  // ---------- hook (cold open, no interface) ----------
  ART.hook = c => { const cutB = c.w('hedge') - .06; return c.t < cutB ? hookA(c) : hookB(sub(c, cutB)); };


  // ---------- voted: the receipt. Rewind, the door frame, the first steps outside ----------
  const fingersCU = (c, pops) => { const t = c.t, n = pops.filter(p => t >= p).length, last = n ? t - pops[n - 1] : 9, slip = n >= 3 ? sm(t, pops[2] + .12, pops[2] + .32) : 0;
    let s = `<rect width="${W}" height="${H}" fill="#1b2440"/>` + G(0, 0, 1, 0, `<rect x="0" y="0" width="560" height="${H}" fill="#24345c"/>` + glow(200, 900, 700, 'glowC', .25)) + speedLinesIn(c.T);
    s += R(560, -40, 230, 2000, 0, '#8a5e3c', 9) + L('M620,0 V1920 M730,0 V1920', '#74492c', 7) + R(790, -40, 330, 2000, 0, '#7fb8ad', 9) + R(790, 1180, 330, 800, 0, '#5d9a8e', 9);
    // the hand: sleeve from the left, four fingers hooked over the jamb
    const hx = 330 + slip * -420 + sin(c.T * 38) * 4 * (1 - slip), hy = 820 + slip * 120;
    s += G(hx, hy, 1, -4 - slip * 20, L('M-520,60 L-60,30', INK, 150) + L('M-520,60 L-60,30', '#7fae5a', 134) + R(-90, -70, 210, 210, 60, '#f3c7a1', 8)
      + [0, 1, 2, 3].map(i => { const off = i < n ? 1 : 0, d = i === n - 1 ? last : 9, k = off ? 1 + ring2(d, 26, 7) * .4 : 0; return G(110, -48 + i * 52, 1, -k * 62, R(0, -22, 250 - i * 12 - (i === 0 ? 20 : 0), 44, 22, '#f3c7a1', 8) + (off ? '' : L('M150,-22 v44', 'rgba(0,0,0,.12)', 6))); }).join('') + G(60, 150, 1, 30, R(0, -24, 130, 48, 24, '#f3c7a1', 8)));
    // Biscuit's paw: comes up from below, hooks one finger at a time
    const reachK = pops.map(p => bump(t, p - .2, p + .16)).reduce((a, b) => max(a, b), 0), cur = min(2, pops.filter(p => t >= p - .2).length - 1);
    const py = 820 - 48 + max(0, cur) * 52 + 60, px = 520;
    s += G(px - 40 + reachK * 30, lerp(1500, py, clamp(.35 + reachK * .65)) + (t < pops[0] - .25 ? (pops[0] - .25 - t) * 1600 : 0) + slip * 700, 1, -18 + reachK * 14, L('M-40,640 Q-20,300 0,40', INK, 150) + L('M-40,640 Q-20,300 0,40', '#f6dcae', 134) + E(0, 0, 86, 74, '#f6dcae', 8) + L('M-30,-56 v34 M4,-66 v36 M38,-54 v32', INK, 6) + E(-6, 14, 30, 24, '#ffb3c1', 5) + C(-46, -22, 12, '#ffb3c1', 4) + C(-10, -34, 12, '#ffb3c1', 4) + C(28, -24, 12, '#ffb3c1', 4));
    if (n && last < .22) s += G(600, 772 + (n - 1) * 52, pop(last, 0, .14), 0, burstStar(54), 1 - sm(last, .12, .22));
    return s; };
  const speedLinesIn = t => { let s = ''; for (let i = 0; i < 14; i++) { const y = 120 + i * 128 + sin(i * 9) * 40, k = (t * 2.2 + rnd(i)) % 1; s += L(`M${f(520 - k * 520)},${f(y)} h${-(60 + rnd(i + 3) * 90)}`, '#9fc5f0', 8, `opacity="${(.5 * sin(k * PI)).toFixed(2)}"`); } return s; };
  const invite = (r = 0) => G(0, 0, 1, r, R(-70, -96, 140, 110, 8, '#fff8e8', 6) + L('M-70,-96 L0,-40 L70,-96', INK, 5) + heart(0, -28, .32));
  ART.voted = c => { const t = c.t, tD = 1.0, tC = c.w('So') - .1, pops = [c.w('Otis'), c.w('goes') + .05, c.w('outside') + .1], tW = pops[2] + .3, tS = c.w('After') - .12;
    const chip = recapChip(c, { day: 2, word: 'HAIR', t0: c.w('You') - .05, hold: 2.7 });
    if (t < tD) {                                              // the hook, played backwards
      const k = t / tD, pic = k < .4 ? hookB({ ...c, t: 1.0 * (1 - k / .4) }) : hookA({ ...c, t: 1.7 * (1 - (k - .4) / .6) });
      return pic + vhs(c.T, 1) + G(170, 420, 1, 0, P('M0,0 l60,-40 v80Z M70,0 l60,-40 v80Z', '#fff', 6)) + stamp(c, 'ONE HOUR EARLIER', .22, 9) ; }
    if (t < tS) {                                              // the landing: the apartment will not let him go
      if (t >= tC && t < tW) return fingersCU(c, pops) + chip;
      const out = t >= tW, q0 = t - tW, L0 = SET.doorway(c.T, { angle: 'out', time: 'noon', open: out ? 1 - sm(t, tS - .16, tS - .04) : 1, mail: 2 });
      const fl = sm(q0, 0, .42), ox = out ? lerp(660, 700, fl) : 388 + sin(c.T * 31) * 5, oy = out ? 760 + 880 * fl * fl : 770 + sin(c.T * 23) * 4;
      L0.add(out ? '' : `<g opacity=".8">${G(0, 0, 1, 0, [0, 1, 2, 3, 4, 5].map(i => { const k = (c.T * 2.4 + i / 6) % 1; return L(`M${f(760 - k * 430)},${f(420 + i * 130)} h-90`, '#9fc5f0', 9, `opacity="${(.7 * sin(k * PI)).toFixed(2)}"`); }).join(''))}</g>`);
      L0.add(G(ox, oy, out ? lerp(.62, 1, fl) : .62, out ? 90 + 270 * eo(q0 / .5) + ring2(q0 - .5, 18, 6) * 10 : 86 + sin(c.T * 9) * 5, O1(q => out ? { ...act(q, [[0, 'panicked'], [tW + .5, 'dizzy']]), armL: 'startle', armR: 'startle', handL: 'open', handR: 'open', sq: 1 - .12 * bump(q, tW + .42, tW + .62), flies: 0 }
        : { expr: 'panicked', armL: [150, -600, 96, -760], armR: [150, -600, 150, -760], handL: 'fist', handR: 'fist', run: q * 17, wk: .8, lift: .7, shiver: .6, flies: 0, blink: false, look: [0, -8] }, c)));
      return shot(c, [[tD, 540, 900, 1.12, 'eio'], [tC, 600, 800, 1.32, 'cut'], [tW, 540, 1000, 1.05]], L0, { shake: [tW + .44, .4, 14], handheld: .5 }) + chip + stamp(c, 'ONE HOUR EARLIER', .22, 1.9 - .22); }
    // outside: daylight after forty-two days
    const q0 = t - tS, tStep = c.w('days') - tS, L0 = SET.street(c.T, { angle: 'walk', time: 'noon', people: 0, traffic: 0 }), x0 = -640, x1 = 160;
    L0.add(O1(q => { const u = q - tS, go = u > tStep; return { y: 1660, ...act(q, [[0, 'pain'], [tS + tStep - .15, 'worried'], [tS + tStep + .5, 'determined']]), steam: u < tStep + .3 ? 1 : 0, flies: 0,
      ...(go ? { ...A.walkTo(q, tS + tStep, tS + tStep + 1.9, x0, x1, { step: 150 }), stride: 1.25, lift: 1.7, armL: [150, -420, 172, -300], armR: [178, -430, 196, -330], shrug: 16, tip: .4 } : { x: x0, shrug: 22 * sm(u, 0, .2), crouch: 18 * bump(u, 0, .5), lean: -5 * sm(u, 0, .3), shiver: u < .7 ? .6 : 0 }),
      ...(go && u > tStep + .5 ? {} : { armR: AK(u, [[0, 'down'], [.22, [200, -560, 40, -800]], [tStep, [200, -560, 40, -800]], [tStep + .5, 'hold']]), itemR: invite(-12), handR: 'fist' }) }; }, c));
    return shot(c, [[tS, x0 + 40, 1000, 1.25, 'eio'], [tS + tStep, x0 + 60, 1000, 1.18, 'eio'], [c.d, x0 + 330, 1010, 1.12]], L0, { free: 1 })
      + `<rect width="${W}" height="${H}" fill="#fff8d6" opacity="${(.85 * (1 - sm(q0, 0, .55))).toFixed(2)}"/>` + glow(860, 330, 620, 'glowW', .55 * (1 - sm(q0, .2, 1.4))) + chip; };

  // ---------- sal: alone with his radio, thirty years of perfect haircuts on the wall ----------
  const salShop = (c, o = {}) => { const L0 = SET.barbershop(c.T, { angle: 'chair', time: 'noon', clock: o.clock || '16:45', ...o.set });
    L0.add(photoWall(1180) + G(1380, 280, 1, 0, tag('30 YEARS · 0 COMPLAINTS', 0, 0, 34, '#2c2a3a', '#ffd23f', 0, 1, 'fun', { set: 1 })), 'bg').add(radio(120, 900, c.T, o.radio == null ? 1 : o.radio), 'bg');
    L0.add(violinCase(300, 1290, 0, o.dust == null ? 1 : o.dust), 'mid'); return L0; };
  ART.sal = c => { const L0 = salShop(c), P0 = [900, 1700], tB = c.w('He'), tE = c.w('everything');
    L0.add(SET.barberChair(540, 1660, 1, {}));
    L0.add(G(P0[0], P0[1], 1, 0, sal(q => { const beat = q * 5.6, cond = 1 - sm(q, tB - .15, tB + .1), sn1 = bump(q, c.w('cut') - .12, c.w('cut') + .1), sn2 = bump(q, c.w('hair') - .08, c.w('hair') + .14), sip = sm(q, tE - .1, tE + .25);
      const aR = AK(q, [[0, [236, -560, 250 + sin(beat) * 46, -720 + cos(beat) * 30]], [tB - .1, [236, -560, 250 + sin(beat) * 46, -720 + cos(beat) * 30]], [tB + .2, [200, -470, 60, -596]], [tB + .5, [200, -470, 60, -596]], [tB + .85, [190, -340, 128, -296]]]);
      const aL = AK(q, [[0, [226, -520, 280 - sin(beat) * 40, -640 + cos(beat * .5) * 36]], [tE - .15, [226, -520, 280 - sin(beat) * 40, -640]], [tE + .2, [206, -470, 50, -598]]]);
      return { ...act(q, [[0, 'calm'], [tB, 'smug'], [tE - .1, 'proud']]), stacheUp: .4 + .6 * sm(q, tB, tB + .3), armR: aR, armL: aL, handR: 'fist', handL: sip > .5 ? 'pinch' : 'fist',
        itemR: q < tB + .8 ? scissors(0, -10, .62, q < tB ? -20 + sin(beat) * 16 : 360 * 2 * sm(q, tB + .22, tB + .62), 8 + 26 * (sn1 + sn2) + (q < tB ? 6 * max(0, sin(beat * 2)) : 0)) : '',
        itemL: sip > .05 ? G(-8, -6, .9, 0, espresso(-sip * 22)) + L('M16,6 l22,-14', '#e2a97c', 9) : comb(0, -6, .5, 70 + sin(beat) * 12, '#2c2a3a'),
        tilt: sin(beat * .5) * 5 * cond - 4 * sip, hipX: sin(beat * .5) * 12 * cond, chest: .4 + .4 * sm(q, tB, tE), nod: -6 * cond - 8 * sip, tip: .3 * max(0, sin(beat)) * cond, turn: -.5 * sm(q, tB + .4, tE + .2), puff: bump(q, tB + .1, tB + .5),
        ...A.stacheTwitch(q, tB + .2) }; }, c)));
    return shot(c, [[0, 1500, 880, 1.08, 'eio', 0], [1.9, 980, 900, 1.0, 'eio', 0], [tB + .1, ...CAM.med([P0[0], P0[1], 1], .92), 'eio', -3], [c.d, ...CAM.med([P0[0], P0[1], 1], 1.02), 'eio', -4]], L0, { free: 1 })
      + (c.t > tE + .28 ? sparkles(c.T, 640, 560, 150, 5) : ''); };

  // ---------- seen: the hair comes through the door before Otis does ----------
  const shards = (x, y, k) => k <= 0 ? '' : [[-70, -4, 20], [-26, 8, -30], [24, 2, 50], [66, 10, -10], [0, -14, 80]].map((p, i) => G(x + p[0] * (.4 + .6 * eo(k)), y + p[1] - 60 * bump(k, 0, 1) * (i % 2 ? 1 : .6), 1, p[2] + k * 200, P('M-14,8 L0,-14 L16,6Z', '#fff', 4))).join('') + E(x, y + 14, 60 * eo(k), 12 * eo(k), '#5a3a24', 0, 'opacity=".7"');
  ART.seen = c => { const t = c.t, tB = c.w('this') + .26, tC = c.say('sal').t >= 0 ? t - c.say('sal').t + .62 : 9, D = [740, 330, 250, 916], tCup = c.end + .2;
    if (t < tB || t >= tC) { const wide = t >= tC, L0 = SET.barbershop(c.T, { angle: 'entrance', time: 'noon', door: wide ? 1 : sm(t, .02, .3), bell: t, clock: '16:46', people: 1, traffic: 0 }), enter = sm(t, .55, tB + .1);
      const curl = wide ? sm(t, tC + .42, tC + .7) : 0; L0.add(freshener(742, 262, c.T, curl), 'mid');
      if (!wide) { L0.add(`<clipPath id="dclip"><rect x="${D[0]}" y="${D[1]}" width="${D[2]}" height="${D[3] + 400}"/></clipPath><g clip-path="url(#dclip)">${G(lerp(1180, 880, eo(enter)), 1650, [.9, .9], -9 + sin(c.T * 30) * 1.5 * (enter < 1 ? 1 : 0), O1(q => ({ expr: 'awkward', lean: -6, armL: 'hold', armR: 'hold', flies: 0, headExtra: flyDoor(0) }), c))}</g>`);
        const near = CAM.near(sal(q => ({ back: 1, armR: AK(q, [[0, 'down'], [.5, 'present'], [c.w('this') + .05, 'present'], [c.w('this') + .3, 'limp']]), handR: 'open', armL: [200, -420, 150, -470], itemL: espresso(0), lean: K(q, [[0, 0], [.45, 5], [c.w('this') + .1, 5], [c.w('this') + .3, -3]]), nod: -6 * bump(q, .2, .7) }), c), -1, 1.5, 1250);
        return shot(c, [[0, 700, 860, 1.12, 'eio'], [c.w('this') - .1, 760, 800, 1.3, 'eo'], [tB, 800, 760, 1.5]], L0, { near, shake: [c.w('this') + .05, .3, 8] }); }
      const SP = [300, 1690], OP = [800, 1660], u = t - tC;
      L0.add(shards(430, 1700, 1), 'mid');
      L0.add(G(SP[0], SP[1], 1, 0, sal(q => ({ expr: 'shocked', talk: c.say('sal'), armL: 'chest', armR: 'chest', handL: 'open', handR: 'open', stacheUp: -.2, stache: sin(q * 40) * .3, lean: -5, turn: .5, lookAt: [500, -900], shiver: .3, blink: false }), c)));
      L0.add(G(OP[0], OP[1], .96, 0, O1(q => { const v = q - tC; return { ...act(q, [[0, 'awkward'], [tC + .55, 'shy']]), turn: -.4, ...A.wave(q, tC + .02, { dur: .6, side: -1 }), ...(v > .55 ? { armR: AK(v, [[.55, 'down'], [.75, [236, -640, 150, -900]]]), handR: 'point', armL: AK(v, [[.6, 'down'], [.8, [200, -470, 130, -560]]]), handL: v % .24 < .12 ? 'pinch' : 'point' } : {}), shrug: 14, flies: 0, headExtra: flyDoor(0), lookAt: [-500, -700] }; }, c)));
      return shot(c, [[tC, ...CAM.two(SP, OP, .92), 'eio'], [c.d, ...CAM.two(SP, OP, .98)]], L0); }
    // snap zoom: Sal's close-up. The moustache droops, then springs out straight; the espresso goes
    const L0 = SET.barbershop(c.T, { angle: 'chair', time: 'noon', clockWall: 0, fg: 0 }), SP = [620, 1700, 1], u = t - tB, drop = t - tCup;
    L0.add(G(SP[0], SP[1], 1, 0, sal(q => { const v = q - tB, sp = spring01(v - .34); return { ...act(q, [[0, 'surprised'], [tB + .08, 'shocked']]), talk: c.say('sal'), stacheUp: -1.1 * sm(v, .02, .2) * (1 - sp) + .15 * sp, stache: ring2(v - .34, 34, 5) * 1.6,
      armR: AK(v, [[0, [200, -420, 150, -470]], [.45, [200, -420, 150, -470]], [.7, 'chest']]), armL: AK(v, [[0, 'down'], [.5, 'down'], [.76, 'chest']]), handR: 'open', handL: 'open', itemR: drop < 0 ? espresso(sm(v, .1, .4) * -40) : '',
      ...A.leanBack(q, tB + .34, { amt: .8 }), shiver: v > .34 ? .4 : 0, blink: false, look: [0, 2] }; }, c)));
    if (drop >= 0 && drop < .4) L0.add(G(SP[0] + 150, SP[1] - 470 + drop * drop * 5200, 1, drop * 500, espresso(0)));
    return shot(c, [[tB, ...CAM.med(SP, 1.25), 'eo'], [tB + .16, ...CAM.cu(SP, .9), 'eio'], [tC, ...CAM.cu(SP, .98)]], L0, { shake: [tCup + .22, .3, 12], vig: .3 }); };
  const spring01 = d => d <= 0 ? 0 : 1 - Math.exp(-d * 9) * cos(d * 20);
  window.ART = new Proxy(ART, { get: (o, k) => o[k] || todo });
})();
