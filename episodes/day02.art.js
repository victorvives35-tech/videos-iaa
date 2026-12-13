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
  const blind = (k, cy = 322 + 60 + 430 * clamp(k) + 60) => { const h = 60 + 430 * clamp(k); let s = R(84, 322, 572, h, 6, '#e8d9b0', 7); for (let y = 352; y < 322 + h - 10; y += 34) s += L(`M92,${y} H648`, '#c9b480', 5); return s + L(`M600,${322 + h} V${cy}`, INK, 4) + C(600, cy + 6, 9, '#c0392b', 4); };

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
  ART.voted = c => { const t = c.t, tD = .72, tC = c.w('So') - .1, pops = [c.w('Otis'), c.w('goes') + .05, c.w('outside') + .1], tW = pops[2] + .3, tS = c.w('After') - .12;
    const chip = recapChip(c, { day: 2, word: 'HAIR', t0: c.w('You') - .05, hold: 2.7 });
    if (t < tD) {                                              // the hook, played backwards
      const k = t / tD, pic = k < .4 ? hookB({ ...c, t: 1.0 * (1 - k / .4) }) : hookA({ ...c, t: 1.7 * (1 - (k - .4) / .6) });
      return pic + vhs(c.T, 1) + G(170, 420, 1, 0, P('M0,0 l60,-40 v80Z M70,0 l60,-40 v80Z', '#fff', 6)) + stamp(c, 'ONE HOUR EARLIER', .1, 9, 290) ; }
    if (t < tS) {                                              // the landing: the apartment will not let him go
      if (t >= tC && t < tW) return fingersCU(c, pops) + chip;
      const out = t >= tW, q0 = t - tW, L0 = SET.doorway(c.T, { angle: 'out', time: 'noon', open: out ? 1 - sm(t, tS - .16, tS - .04) : 1, mail: 2 });
      const fl = sm(q0, 0, .42), ox = out ? lerp(660, 700, fl) : 388 + sin(c.T * 31) * 5, oy = out ? 760 + 880 * fl * fl : 770 + sin(c.T * 23) * 4;
      L0.add(out ? '' : `<g opacity=".8">${G(0, 0, 1, 0, [0, 1, 2, 3, 4, 5].map(i => { const k = (c.T * 2.4 + i / 6) % 1; return L(`M${f(760 - k * 430)},${f(420 + i * 130)} h-90`, '#9fc5f0', 9, `opacity="${(.7 * sin(k * PI)).toFixed(2)}"`); }).join(''))}</g>`);
      L0.add(G(ox, oy, out ? lerp(.62, 1, fl) : .62, out ? 90 + 270 * eo(q0 / .5) + ring2(q0 - .5, 18, 6) * 10 : 86 + sin(c.T * 9) * 5, O1(q => out ? { ...act(q, [[0, 'panicked'], [tW + .5, 'dizzy']]), armL: 'startle', armR: 'startle', handL: 'open', handR: 'open', sq: 1 - .12 * bump(q, tW + .42, tW + .62), flies: 0 }
        : { expr: 'panicked', armL: [150, -600, 96, -760], armR: [150, -600, 150, -760], handL: 'fist', handR: 'fist', run: q * 17, wk: .8, lift: .7, shiver: .6, flies: 0, blink: false, look: [0, -8] }, c)));
      return shot(c, [[tD, 540, 900, 1.12, 'eio'], [tC, 600, 800, 1.32, 'cut'], [tW, 540, 1000, 1.05]], L0, { shake: [tW + .44, .4, 14], handheld: .5 }) + chip + stamp(c, 'ONE HOUR EARLIER', .1, 1.5, 290); }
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
    const tW = c.w('thirty') - .12; return shot(c, [[0, 940, 930, 1.36, 'eio', 2], [tW, 960, 920, 1.28, 'eo', 1], [tW + .3, 1290, 880, 1.02, 'eio', 0], [tB - .12, 1310, 880, 1.05, 'eo', 0], [tB + .1, ...CAM.med([P0[0], P0[1], 1], .92), 'eio', -3], [c.d, ...CAM.med([P0[0], P0[1], 1], 1.02), 'eio', -4]], L0, { free: 1 })
      + (c.t > tE + .28 ? sparkles(c.T, 640, 560, 150, 5) : ''); };

  // ---------- seen: the hair comes through the door before Otis does ----------
  const shards = (x, y, k) => k <= 0 ? '' : [[-70, -4, 20], [-26, 8, -30], [24, 2, 50], [66, 10, -10], [0, -14, 80]].map((p, i) => G(x + p[0] * (.4 + .6 * eo(k)), y + p[1] - 60 * bump(k, 0, 1) * (i % 2 ? 1 : .6), 1, p[2] + k * 200, P('M-14,8 L0,-14 L16,6Z', '#fff', 4))).join('') + E(x, y + 14, 60 * eo(k), 12 * eo(k), '#5a3a24', 0, 'opacity=".7"');
  ART.seen = c => { const t = c.t, tB = c.w('this') + .26, tC = c.say('sal').t >= 0 ? t - c.say('sal').t + .62 : 9, D = [740, 330, 250, 916], tCup = c.end + .2;
    if (t < tB || t >= tC) { const wide = t >= tC, L0 = SET.barbershop(c.T, { angle: 'entrance', time: 'noon', door: wide ? 1 : sm(t, .02, .3), bell: t, clock: '16:46', people: 1, traffic: 0 }), enter = sm(t, .55, tB + .1);
      const curl = wide ? sm(t, tC + .42, tC + .7) : 0; L0.add(freshener(742, 262, c.T, curl), 'mid');
      if (!wide) { L0.add(`<clipPath id="dclip"><rect x="${D[0]}" y="${D[1]}" width="${D[2]}" height="${D[3] + 400}"/></clipPath><g clip-path="url(#dclip)">${G(lerp(1180, 880, eo(enter)), 1650, [.9, .9], -9 + sin(c.T * 30) * 1.5 * (enter < 1 ? 1 : 0), O1(q => ({ expr: 'awkward', lean: -6, armL: 'hold', armR: 'hold', flies: 0, headExtra: flyDoor(0) }), c))}</g>`);
        const near = CAM.near(sal(q => ({ back: 1, armR: AK(q, [[0, 'down'], [.5, 'present'], [c.w('this') + .05, 'present'], [c.w('this') + .3, 'limp']]), handR: 'open', armL: [200, -420, 150, -470], itemL: espresso(0), lean: K(q, [[0, 0], [.45, 5], [c.w('this') + .1, 5], [c.w('this') + .3, -3]]), nod: -6 * bump(q, .2, .7) }), c), -1, 1.5, 1250);
        return shot(c, [[0, 700, 960, 1.12, 'eio'], [c.w('this') - .1, 760, 975, 1.3, 'eo'], [tB, 800, 990, 1.5]], L0, { near, shake: [c.w('this') + .05, .3, 8] }); }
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

  // ---------- combs: the first snaps, the second never comes back ----------
  const SALB = [812, 1694], CHP = [540, 1660];            // Sal behind the chair, the chair
  const halfComb = (r = 0) => G(0, 0, .5, r, R(-110, -40, 110, 34, 10, '#2c2a3a', 7) + Array.from({ length: 6 }, (_, i) => R(-102 + i * 17.6, -10, 9, 50, 3, '#2c2a3a', 5)).join('') + P('M0,-40 l-12,14 l10,8 l-8,12Z', '#2c2a3a', 4));
  ART.combs = c => { const t = c.t, tSn = c.w('snaps') + .08, tB = c.w('second') - .12, tIn = c.w('never'), tOut = c.w('comes') + .1, tBurp = c.end + .22, L0 = salShop(c, { clock: '16:50', radio: 0 });
    L0.add(G(SALB[0], SALB[1], 1, 0, sal(q => { const v = q - tB, strokes = sin(q * 20) * (q > .42 && q < tSn ? 1 : 0), cnt = q > tOut + .3 ? Math.floor((q - tOut - .3) / .16) % 2 : 0;
      const aL = q < tB ? AK(q, [[0, 'clasp'], [.3, 'clasp'], [.5, [250, -620, 262 + strokes * 18, -730 + strokes * 34]], [tSn, [250, -620, 262, -716]], [tSn + .2, [226, -470, 150, -560]]])
        : AK(v, [[0, [226, -470, 150, -560]], [.1, [226, -470, 150, -560]], [.34, [258, -600, 196, -712]], [tIn - tB, [258, -600, 196, -712]], [tIn - tB + .16, [300, -640, 372, -766]], [tOut - tB, [300, -640, 372, -766]], [tOut - tB + .22, [226, -500, 130, -600]]]);
      return { ...act(q, [[0, 'determined'], [tSn, 'surprised'], [tSn + .25, 'frustrated'], [tB + .1, 'determined'], [tIn + .12, 'suspicious'], [tOut + .16, 'confused']]),
        armL: aL, armR: q < tB ? AK(q, [[0, 'clasp'], [.3, 'clasp'], [.5, 'hip']]) : AK(v, [[0, 'hip'], [.5, 'hip'], [tOut - tB + .1, 'hip'], [tOut - tB + .4, [212, -470, 96, -590]]]), handR: q > tOut + .3 ? 'point' : 'fist',
        handL: q > tOut ? 'open' : 'fist', itemL: q < tSn ? comb(0, -8, .5, 60, '#2c2a3a') : q < tB + .05 ? halfComb(60) : q < tIn + .12 ? comb(0, -8, .5, 70, '#e0352f') : '',
        shrug: 16 * bump(q, 0, .3) + 10 * bump(q, tB, tB + .3), lean: K(q, [[0, 0], [.5, -4], [tSn, -4], [tSn + .2, 2], [tB + .3, -3], [tIn + .16, -9], [tOut, -9], [tOut + .25, 1]]), stacheUp: q > tSn && q < tB ? -.6 : q > tOut ? -.3 : .2, ...A.stacheTwitch(q, tSn + .02),
        ...A.gaze(q, [[0, [-260, -800]], [tSn + .12, [-150, -560]], [tB + .2, [-260, -800]], [tOut + .2, [-130, -600]]]), nod: 6 * (cnt ? 1 : 0), life: .8 }; }, c)));
    const who = O1(q => worn({ sit: 1, ...act(q, [[0, 'nervous'], [tSn, 'scared'], [tSn + .5, 'worried'], [tIn + .12, 'shocked'], [tOut + .25, 'awkward']]), zL: 1, zR: 1, armL: 'grip', armR: 'grip', flies: 0, headExtra: flyDoor(0),
      ...A.flinch(q, tSn, { dir: 1, hold: .2, amp: .6 }), hs: -1.6 * bump(q, tIn + .1, tIn + .34) + 1.8 * bump(q, tBurp, tBurp + .2), shrug: 12 + 8 * sm(q, tOut, tOut + .3), ...A.gaze(q, [[0, [200, -1000]], [tOut + .4, 'cam']]),
      talk: q > tBurp + .12 ? bump(q, tBurp + .12, tBurp + .34) * .5 : 0 }, capeFront()), c);
    L0.add(SET.barberChair(CHP[0], CHP[1], 1, { who }));
    if (t > tSn && t < tSn + .5) { const u = (t - tSn) / .5; L0.add(G(lerp(660, 300, u), 940 - 520 * u + 300 * u * u, 1, u * 900, halfComb(0)) + (u > .52 && u < .8 ? G(330, 520, 1, 0, burstStar(34)) : '')); }
    if (t > tBurp && t < tBurp + .55) { const u = (t - tBurp) / .55; L0.add(G(600 + u * 60, 720 - u * 120, .6 + u, 0, E(0, 0, 60, 44, '#c8f08a', 6, `opacity="${(1 - u).toFixed(2)}"`) + E(50, -20, 34, 26, '#c8f08a', 5, `opacity="${(1 - u).toFixed(2)}"`))); }
    const OH = [540, 1600, 1, 1];
    return shot(c, [[0, ...CAM.two(OH, [SALB[0], SALB[1], 1], .9), 'eio'], [tB - .02, ...CAM.two(OH, [SALB[0], SALB[1], 1], .98), 'cut'], [tB, 640, 970, 1.5, 'eio', 2], [c.d, 630, 975, 1.62, 'eio', 3]], L0, { shake: [tSn, .2, 7], handheld: .3 }); };

  // ---------- rosa: the forbidden case. We are back in the hook frame: NOW ----------
  ART.rosa = c => { const t = c.t, tCase = c.w('unlocks') - .04, tA = c.w('Big') - .28, tBk = c.end - .06;
    if (t < tCase) { const L0 = SET.barbershop(c.T, { angle: 'entrance', time: 'dusk', clock: '17:30', people: 1 }), k = .5 + .5 * sm(t, .03, .13) + ring2(t - .13, 30, 9) * .04, SP = [470, 1690];
      L0.add(blind(k, 322 + 60 + 430 * k + 190), 'bg').add(freshener(742, 262, c.T, 1), 'mid');
      L0.add(G(SP[0], SP[1], 1, 0, sal(q => ({ expr: 'determined', turn: .3, armR: AK(q, [[0, [236, -640, 150, -900]], [.03, [236, -640, 150, -900]], [.14, [216, -470, 150, -560]], [.3, 'hip']]), handR: 'fist', armL: 'hip', lean: K(q, [[0, 4], [.14, -3], [.4, 0]]), crouch: 30 * bump(q, .05, .3) + 40 * sm(q, .34, .6), nod: 14 * sm(q, .34, .6), stacheUp: .3, ...A.gaze(q, [[0, [150, -900]], [.3, [-300, -100]]]) }), c)));
      return shot(c, [[0, 500, 920, 1.12, 'eo'], [tCase, 430, 1040, 1.3]], L0, { shake: [.12, .25, 9] }); }
    if (t < tA) { const u = t - tCase, c1 = sm(u, .04, .1), c2 = sm(u, .24, .3), open = eo((u - .36) / .5) * (u > .36 ? 1 : 0), top = lerp(1500, 250, open) + ring2(u - .86, 20, 6) * 16;   // from inside the case
      let s = `<rect width="${W}" height="${H}" fill="#120c10"/>`;
      if (open > 0) { s += `<clipPath id="caseO"><path d="M40,${f(top)} H1040 L1080,1580 H0Z"/></clipPath><g clip-path="url(#caseO)"><rect width="${W}" height="${H}" fill="#e9c98f"/>` + L('M0,380 H1080 M200,0 V380 M620,0 V380 M960,0 V380', '#d4ad6a', 10) + G(420, 420, 1, 0, R(-90, -60, 180, 60, 18, '#fff3c4', 7))
          + G(540, 1730, 1.5, 0, sal(q => { const v = q - tCase; return { ...act(q, [[0, 'surprised'], [tCase + .7, 'wow'], [tCase + 1.15, 'love']]), tears: v > 1.05 ? 1 : 0, armL: [250, -420, 290, -380], armR: [250, -420, 290, -380], handL: 'open', handR: 'open', nod: 12, headY: 14, crouch: 40 - 20 * sm(v, .5, 1), stacheUp: .9 * sm(v, .7, 1), ...A.stacheTwitch(q, tCase + .9), look: [0, 8], chest: .5 * sm(v, .6, 1) }; }, c))
          + `<rect width="${W}" height="${H}" fill="#ffc93f" opacity=".28" style="mix-blend-mode:screen"/>` + glow(540, 1500, 900, 'glowW', .8) + sparkles(c.T, 540, 1150, 420, 7, '#fff3a6') + '</g>' + L(`M40,${f(top)} H1040`, '#5a3a24', 26) + L(`M40,${f(top)} H1040`, '#ffd23f', 8); }
      s += P(`M0,1580 H1080 V1920 H0Z`, '#5a1d2a', 0) + L('M0,1580 H1080', '#3a0f1a', 16) + P(`M0,${f(top)} L40,${f(top)} L0,1580Z M1080,${f(top)} L1040,${f(top)} L1080,1580Z`, '#3a0f1a', 0);
      s += [[300, c1], [780, c2]].map(([x, k]) => G(x, 1640, 1, -k * 70, R(-34, -70, 68, 90, 10, '#ffd23f', 7) + C(0, -30, 10, INK, 0)) + (k > 0 && k < 1 ? G(x, 1560, 1, 0, burstStar(40)) : '')).join('');
      return s; }
    const stampNow = stamp(c, 'NOW', tA + .1, 1.4, 290, COL.yellow);
    if (t < tBk) return hookA({ ...c, t: t - tA + .12 }, { blind: 1 }) + stampNow;
    return hookB({ ...c, t: (t - tBk) * 1.45 }) + stampNow; };

  // ---------- fly: the tenant moves out (macro: the door bangs open, she marches off with her suitcase; then the slam, the mailbox, the zigzag to the street) ----------
  const hairWall = t => { let s = `<rect width="${W}" height="${H}" fill="#d9631c"/>`; for (let i = 0; i < 9; i++) { const x = -80 + i * 150, w = sin(t * 1.6 + i) * 18; s += P(`M${x},1920 Q${x - 60 + w},1200 ${x + 40},700 Q${x + 90 + w},300 ${x + 30},-40 H${x + 170} Q${x + 240 + w},400 ${x + 180},800 Q${x + 110},1300 ${x + 190},1920Z`, i % 2 ? '#e8742a' : '#f08a3c', 9); } return s; };
  ART.fly = c => { const t = c.t, tB = c.w('moves') + .16, tSlam = tB + .2, tPop = tSlam + .32;
    if (t < tB) { const bang = sm(t, .06, .16), march = sm(t, .18, tB + .1), fx = lerp(720, 250, march), fy = 1030 + abs(sin(march * 26)) * -26, rv = sin(c.T * 61);
      return `<g filter="url(#soft)">${G(240 + rv * 3, 1500, .62, 0, sal(q => ({ goggles: 1, expr: 'grin', armL: [200, -470, 80, -590], look: [-8, -6], ...A.tapFoot(q, 0), itemR: G(0, 30, 1, 20 + rv, rosa(c.T, 1, 1)), handR: 'fist', shiver: .5 }), c))}</g>` + `<rect width="${W}" height="${H}" fill="#e8742a" opacity=".25"/>`
        + G(sin(c.T * 61) * 4, cos(c.T * 53) * 3, 1, 0, P('M-40,1140 Q300,1060 600,1110 Q900,1150 1120,1080 V1960 H-40Z', '#e8742a', 10) + P('M-40,700 Q160,300 0,-40 H-40Z M1120,-40 Q860,300 980,700 Q1040,900 1120,820Z', '#f08a3c', 10) + L('M120,1200 q200,-40 380,10 M560,1300 q220,-50 420,-10', '#c9571a', 9)
        + G(820, 1100, 5.2, 0, G(-DOOR[0], -DOOR[1] - 34, 1, 0, flyDoor(bang + ring2(t - .16, 30, 6) * .1)))
        + (t > .12 ? G(fx, fy, 1, 0, flyGal(0, 0, 7.5, c.T, { case: 1, lease: 1, rot: -8 + sin(march * 26) * 7 })) + G(fx + 120, fy - 120, 1, 0, L('M0,0 l34,-30 M30,10 l44,-10 M-6,-30 l14,-40', '#fff', 8, `opacity="${(.5 + .5 * sin(c.T * 30)).toFixed(2)}"`)) : '')
        + (t > .06 && t < .3 ? G(700, 860, pop(t, .06, .12), 0, burstStar(90)) : '')); }
    const L0 = salShop(c, { clock: '17:31', radio: 0, dust: 0 }), HX = CHP[0], HY = CHP[1] - 60 - 596;
    const dW = [HX + DOOR[0], CHP[1] - 60 + 96 + DOOR[1]];                                   // the door in world coordinates (sitting lowers the body by 96)
    const pk = [SALB[0] + 70, SALB[1] - 392];                                                // Sal's breast pocket
    const zig = [[dW[0] + 30, dW[1] - 10], [760, 600], [880, 740], [960, 580], [1060, 700], [1200, 540]], kz = sm(t, tSlam + .04, tSlam + .5);
    const fp = t < tSlam + .04 ? [dW[0] + 30 + sin(c.T * 40) * 5, dW[1] - 10 + cos(c.T * 37) * 5] : (() => { const u = kz * (zig.length - 1), i = min(zig.length - 2, Math.floor(u)); return [lerp(zig[i][0], zig[i + 1][0], u - i), lerp(zig[i][1], zig[i + 1][1], u - i)]; })();
    const who = O1(q => worn({ sit: 1, ...act(q, [[0, 'worried'], [tSlam, 'surprised', .12], [tSlam + .35, 'awkward', .2]]), flies: 0, zL: 1, zR: 1, armL: 'grip', armR: 'grip',
      lookAt: q < tSlam + .1 ? [200, -1000] : [330 + 200 * sm(q, tSlam + .1, tSlam + .5), -900], headExtra: flyDoor(ring2(q - tSlam, 40, 9) * .1, { mailbox: q > tSlam ? 0 : 1 }), ...A.flinch(q, tSlam, { dir: 1, hold: .1, amp: .6 }), shrug: 14 }, capeFront()), c);
    L0.add(G(SALB[0], SALB[1], 1, 0, sal(q => ({ goggles: 1, ...act(q, [[0, 'grin'], [tPop, 'surprised', .12], [tPop + .28, 'confused', .2]]), armR: [200, -360, 130, -300], handR: 'fist', itemR: G(-30, 10, 1, 6 + sin(q * 50) * .8, rosa(c.T, 1, 1.05)), armL: [200, -470, 80, -590],
      ...(q < tPop ? { ...A.tapFoot(q, 0), ...A.gaze(q, [[tB, [-260, -800]], [tSlam + .1, [-100, -900]]]) } : A.gaze(q, [[tPop, [70, -392]], [tPop + .3, 'cam']])), stacheUp: q > tPop ? -.5 : .4, shiver: .4, logo: q > tPop ? G(46, -398, 1, 0, L('M0,14 V-4', INK, 6) + R(-15, -24, 30, 20, 5, '#7fd8ff', 3.5)) : '' }), c)));
    L0.add(SET.barberChair(CHP[0], CHP[1], 1, { who }));
    if (t > tSlam && t < tPop) { const u = (t - tSlam) / (tPop - tSlam); L0.add(G(lerp(dW[0] + 46, pk[0], u), lerp(dW[1], pk[1], u) - 170 * sin(u * PI), 1, u * 540, R(-15, -10, 30, 20, 5, '#7fd8ff', 3.5))); }
    L0.add((t > tSlam + .04 ? trail(zig, kz) : '') + (fp[0] < 1150 ? flyGal(fp[0], fp[1], 2.5, c.T, { case: 1, lease: 1, rot: t > tSlam ? 20 : 0 }) : '') + (t > tSlam - .02 && t < tSlam + .2 ? G(dW[0], dW[1], pop(t, tSlam - .02, .1), 0, burstStar(60)) : ''), 'light');
    const OH = [540, 1600, 1, 1];
    return shot(c, [[tB, ...CAM.cu(OH, .8), 'eo'], [tSlam, ...CAM.cu(OH, .86), 'eio'], [tPop + .1, ...CAM.two(OH, [SALB[0], SALB[1], 1], .98), 'eio'], [c.d, ...CAM.two(OH, [SALB[0], SALB[1], 1], 1.02)]], L0, { shake: [tSlam, .25, 9], handheld: .3 }); };

  // ---------- loot: a sock, two fries and the TV remote, lost since March ----------
  const bigHand = (item, k, x, y) => k <= 0 ? '' : G(lerp(1300, x, k), y + 60 * (1 - k), 1, -10 + 10 * k, L('M560,150 Q300,130 110,90', INK, 190) + L('M560,150 Q300,130 110,90', '#f6f6f2', 172) + L('M170,40 q-14,50 -4,110', 'rgba(0,0,0,.12)', 9)
    + C(40, 80, 96, '#e2a97c', 8) + G(-20, 20, 2.3, 0, item) + R(-76, 30, 150, 64, 32, '#e2a97c', 8, 'transform="rotate(-24 0 60)"') + R(-60, 96, 130, 58, 29, '#e2a97c', 8, 'transform="rotate(-12 0 120)"'));
  ART.loot = c => { const t = c.t, t1 = c.w('sock') - .1, t2 = c.w('fries') - .12, t3 = c.w('remote') - .22, tSlap = c.w('fries') + .45, tGrab = t3 + .55, say = c.say('remote'), tSay = say.t >= 0 ? t - say.t : c.end + .2, L0 = salShop(c, { clock: '17:40', radio: 0, dust: 0, set: { clippings: .5 + .5 * c.p } });
    const show = (a, d = .46) => eo((t - a) / .14) * (t >= a ? 1 : 0) * (1 - sm(t, a + d - .12, a + d)), k1 = show(t1), k2 = show(t2), k3 = t >= t3 && t < tGrab ? eo((t - t3) / .14) : 0, busy = !(k1 || k2 || k3) && t < tGrab;
    L0.add(G(SALB[0], SALB[1], 1, 0, sal(q => { const fight = (q < t1 || (q > t1 + .6 && q < t2) || (q > t2 + .7 && q < t3)) ? 1 : 0, w = q * 26;
      return { goggles: 1, ...act(q, [[0, 'determined'], [t1, 'disgusted'], [t1 + .6, 'determined'], [t2, 'suspicious'], [tSlap, 'angry'], [tSlap + .3, 'determined'], [t3, 'surprised'], [tGrab + .2, 'confused'], [tSay, 'deadpan']]),
        armL: fight ? [250, -600, 250 + sin(w) * 60, -720 + cos(w) * 50] : q > tSlap - .12 && q < tSlap + .2 ? AK(q, [[tSlap - .12, [250, -600, 250, -720]], [tSlap, [280, -420, 330, -330]], [tSlap + .2, [250, -520, 250, -600]]]) : [236, -560, 240, -700],
        armR: fight ? [226, -420, 150 + sin(w + 1) * 20, -380] : [226, -420, 150, -380], handR: 'fist', handL: fight ? 'fist' : 'open', itemR: G(-10, 0, 1, fight ? sin(w) * 14 : 8, rosa(c.T, fight, 1.1)),
        lean: fight ? -6 + sin(w * .5) * 3 : -1, shiver: fight ? .5 : 0, stache: fight ? sin(q * 47) * .6 : 0, ...A.shrug(q, tSay + .1, { hold: .7 }), ...A.gaze(q, [[0, [-260, -800]], [tGrab + .3, [-260, -700]], [tSay + .1, 'cam']]) }; }, c)));
    const who = O1(q => { const hug = sm(q, tGrab, tGrab + .22), reach2 = bump(q, t2 + .2, tSlap + .12);
      return worn({ sit: 1, ...act(q, [[0, 'scared'], [t1 + .1, 'awkward'], [t1 + .75, 'worried'], [t2 + .12, 'pleading'], [tSlap, 'pain'], [tSlap + .4, 'sad'], [t3 + .1, 'wow'], [tGrab + .15, 'love']]), tears: q > tGrab + .4 ? 1 : 0, talk: say, flies: 0, headExtra: flyDoor(0, { mailbox: 0 }),
        zL: 1, zR: reach2 > .05 || hug > 0 ? 0 : 1, armL: 'grip', armR: hug > 0 ? AK(q, [[tGrab - .2, [220, -470, 300, -520]], [tGrab, [250, -520, 330, -640]], [tGrab + .22, [214, -470, 150, -640]]]) : reach2 > .05 ? [220, -470, 240 + 60 * reach2, -420 - 120 * reach2] : 'grip', handR: hug > 0 ? 'fist' : 'open',
        itemR: q > tGrab ? remote(0, 30, .62, -16) : '', tilt: 9 * hug, ...A.flinch(q, tSlap, { dir: 1, hold: .15, amp: .6 }), shiver: q < t1 ? .5 : 0, ...A.gaze(q, [[0, [200, -1000]], [t1, [330, -760]], [t1 + .7, [200, -1000]], [t2, [330, -760]], [tSlap + .3, [200, -1000]], [t3, [330, -760]], [tGrab + .3, 'cam']]),
        hop: -14 * bump(q, tGrab, tGrab + .3) }, capeFront(sm(t, t1 + .2, t1 + .4) * (1 - sm(t, t1 + .72, t1 + .9)))); }, c);
    L0.add(SET.barberChair(CHP[0], CHP[1], 1, { who }));
    const OH = [540, 1600, 1, 1], two = CAM.two(OH, [SALB[0], SALB[1], 1], .9), cu = CAM.cu(OH, .78);
    const pic = shot(c, [[0, ...two, 'eio'], [t1 + .4, ...two, 'eo'], [t1 + .52, ...cu, 'eio'], [t1 + .8, ...cu, 'eo'], [t1 + .95, ...two, 'eio'], [tGrab, ...two, 'eo'], [tGrab + .2, ...cu, 'eio'], [tSay - .25, ...CAM.cu(OH, .84), 'eo'], [tSay, ...two, 'eio'], [c.d, ...CAM.push(two, 1.05)]], L0, { handheld: .5, shake: [tSlap, .2, 8] });
    return pic + hairBits(c.T, busy ? 16 : 5, '#e8742a', 3, busy ? 1.5 : .7)
      + bigHand(sock(0, 30, 1, 10, '#fff'), k1, 760, 640) + bigHand(G(-14, 0, 1, 0, R(-9, -130, 18, 120, 5, '#ffd23f', 5, 'transform="rotate(-8)"') + R(14, -120, 18, 110, 5, '#ffd23f', 5, 'transform="rotate(9)"')), k2, 760, 640) + bigHand(remote(0, 40, .9, 6), k3, 760, 640)
      + (k3 > .9 ? sparkles(c.T, 740, 560, 260, 5) : ''); };

  // ---------- reveal: Otis has a forehead. Glow-up: eight percent ----------
  const crackedMirror = (x, y, s) => G(x, y, s, 0, R(-70, -90, 140, 180, 14, '#c98b4a', 7) + R(-56, -76, 112, 152, 8, '#cfeef5', 5) + L('M-10,-76 L6,-20 L-30,30 L-6,76 M6,-20 L48,-40 M-30,30 L-56,44', INK, 5));
  const camera = (r = 0) => G(0, 0, 1, r, R(-64, -50, 128, 96, 14, '#f4f1e8', 7) + R(-64, -50, 128, 30, 10, '#2c2a3a', 6) + C(-6, 8, 30, '#2c2a3a', 6) + C(-6, 8, 14, '#7fd8ff', 4) + R(30, -42, 24, 14, 4, '#ffd23f', 3) + R(-40, 46, 80, 12, 3, '#2c2a3a', 4));
  ART.reveal = c => { const t = c.t, tSp = .2, tStop = c.w('Otis') - .1, tF = c.w('forehead'), tRem = tF + .82, tGl = c.w('eight'), tKiss = c.end + .22, tPh = c.end + .52;
    const L0 = salShop(c, { clock: '17:55', radio: 0, dust: 0, set: { clippings: 1 } }), spin = 4 * PI * eo((t - tSp) / (tStop - tSp)) * (t > tSp ? 1 : 0), cut = spin > PI * 1.0, OO = cut ? O2 : O1;
    L0.add(G(SALB[0] + 40 + (t > tF - .045 && t < tRem - .1 ? 220 : 0), SALB[1], 1, 0, sal(q => ({ ...act(q, [[0, 'determined'], [tStop, 'proud'], [tKiss - .2, 'love'], [tPh - .25, 'happy']]), stacheUp: sm(q, tStop, tStop + .4), tears: q > tKiss && q < tPh ? 1 : 0,
      armL: AK(q, [[0, [250, -600, 330, -700]], [.14, [200, -420, -40, -360]], [tSp, [220, -440, 250, -420]], [tSp + .2, [200, -430, 60, -400]], [tStop, 'hip'], [tPh - .4, 'hip'], [tPh - .12, [214, -520, 100, -690]]]), handL: 'fist', itemL: q < tSp + .05 ? P('M-20,0 q-40,90 -10,200 q40,20 90,0 q20,-110 -20,-200Z', '#fff', 7) + L('M-6,40 q30,10 60,0', STRIPE, 8) : q > tPh - .4 ? camera(-6) : '',
      armR: AK(q, [[0, 'hip'], [tKiss - .3, 'hip'], [tKiss - .06, [200, -470, 50, -590]], [tKiss + .08, [200, -470, 50, -590]], [tKiss + .3, [262, -540, 340, -660]], [tPh - .3, [262, -540, 340, -660]], [tPh - .1, [214, -520, 150, -660]]]), handR: q > tKiss - .1 && q < tKiss + .1 ? 'pinch' : 'open',
      ...A.leanIn(q, tSp, { dir: -1, hold: .1, amt: .8 }), chest: .6 * sm(q, tStop, tStop + .4), ...A.stacheTwitch(q, tKiss + .1), ...A.gaze(q, [[0, [-260, -700]], [tPh - .3, [-200, -660]]]), tip: .5 * bump(q, tKiss, tKiss + .5) }), c)));
    const who = OO(q => { const v = q - tF, touch = sm(v, .08, .3) * (1 - sm(q, tRem, tRem + .2)), pump = q > tGl + .12 ? max(0, sin((q - tGl - .12) * 20)) * (1 - sm(q, tGl + .12 + .63, tGl + .85)) : 0;
      return worn({ sit: 1, ...act(q, [[0, 'scared'], [tSp, 'pain'], [tStop + .12, 'wink'], [tF - .06, 'wow'], [tRem - .3, 'grin'], [tRem, 'worried'], [tRem + .34, 'smug'], [tGl + .1, 'proud']]), flies: 0, headExtra: cut ? '' : flyDoor(0, { mailbox: 0 }),
        zL: touch > .05 || pump > 0 || q > tGl ? 0 : 1, zR: touch > .05 || q > tRem + .3 ? 0 : 1,
        armL: q > tGl + .1 ? ['fistLow'][0] : touch > .05 ? [286, -570, 78, -800] : 'grip', armR: q > tGl + .1 ? 'fistLow' : q > tRem + .3 ? AK(q, [[tRem + .3, 'grip'], [tRem + .52, 'thumb']]) : touch > .05 ? [286, -570, 78, -800] : 'grip',
        handR: q > tRem + .3 && q < tGl + .1 ? 'thumb' : q > tGl + .1 ? 'fist' : 'open', handL: q > tGl + .1 ? 'fist' : 'open', armLd: [0, 0, 0, -30 * pump], armRd: [0, 0, 0, -30 * pump], tip: pump, hop: -10 * pump,
        ...A.take(q, tF - .04, { arms: 0, amp: .5, hold: .1 }), look: q > tF && q < tRem ? [0, -9] : q > tRem && q < tRem + .34 ? [9, -8] : [0, 0] }, capeFront()); }, c);
    L0.add(SET.barberChair(CHP[0], CHP[1], 1, { who, spin }));
    if (t > tSp && t < tStop + .5) L0.add(Array.from({ length: 16 }, (_, i) => { const a = spin * 1.2 + i * .4, r = 260 + (i % 4) * 70, k = 1 - sm(t, tStop, tStop + .5); return G(540 + cos(a) * r, 1380 + sin(a) * r * .28 - (i % 5) * 90, 1, a * 60, P('M0,0 l18,-26 l10,28Z', '#e8742a', 3), k); }).join(''), 'light');
    const OH = [540, 1600, 1, 1], two = CAM.two(OH, [SALB[0] + 40, SALB[1], 1], .9), cuF = CAM.frame(540, CHP[1] - 60 - 596 - 60, 2.25, 700), ms = CAM.med(OH, 1.02);
    const pic = shot(c, [[0, ...two, 'eio', 0], [tSp, ...two, 'eio', -3], [tStop, ...CAM.push(two, 1.12), 'eio', 2], [tF - .05, ...CAM.push(two, 1.18), 'cut'], [tF - .04, ...cuF, 'eio'], [tRem - .1, ...CAM.push(cuF, 1.06), 'eo'], [tRem + .1, ms[0] + 110, ms[1], ms[2], 'eio'], [tGl - .1, ms[0] + 110, ms[1], ms[2], 'eo'], [tGl + .16, ...two, 'eio'], [c.d, ...CAM.push(two, 1.04)]], L0, { shake: [tStop, .2, 6] });
    const tw = t < .3 ? (() => { const u = t / .3, x = lerp(-900, 1300, u); return G(x, 0, 1, 8, P('M0,-200 Q260,300 180,1100 Q200,1700 60,2200 H820 Q960,1500 900,900 Q980,300 760,-200Z', '#fff', 10) + L('M330,-100 Q480,700 380,2100 M560,-100 Q720,700 620,2100', STRIPE, 26)); })() : '';
    const bub = t > tRem - .05 && t < tGl - .05 ? (() => { const k = pop(t, tRem - .05, .2) * (1 - sm(t, tGl - .25, tGl - .05)); return C(640, 640, 14 * k, '#fff', 6) + C(700, 560, 24 * k, '#fff', 6) + G(830, 420, k, 0, E(0, 0, 170, 150, '#fff', 8) + crackedMirror(0, 4, .86)); })() : '';
    return pic + (t > tF - .02 && t < tRem ? sparkles(c.T, 540, 500, 250, 7) + glow(540, 520, 420, 'glowW', .5 * (1 - sm(t, tF + .3, tRem))) : '') + bub + tw
      + (t > tF - .05 && t < tF + .25 ? `<rect width="${W}" height="${H}" fill="#fff" opacity="${(.8 * (1 - sm(t, tF - .05, tF + .25))).toFixed(2)}"/>` : '') + (t > tPh && t < tPh + .3 ? `<rect width="${W}" height="${H}" fill="#fff" opacity="${(.9 * (1 - sm(t, tPh, tPh + .3))).toFixed(2)}"/>` : ''); };

  // ---------- run: his crush calls at six, in two minutes ----------
  const sticker = (t, x, y, s) => G(x, y, s, sin(t * 9) * 6, R(-70, -80, 140, 160, 26, '#fff', 6) + G(0, 62 + abs(sin(t * 9)) * -8, .16, 0, zoe({ expr: 'ecstatic', armL: 'up', armR: 'up', life: 0 }, t)) + star4(-48, -56, .3, '#ffd23f', t * 90) + star4(50, 44, .26, '#ff8fc7', -t * 90));
  const billP = (r = 0) => G(0, 0, 1, r, R(-34, -92, 68, 100, 4, '#fff8e8', 5) + L('M-20,-74 h40 M-20,-56 h40 M-20,-38 h26', '#8a92a8', 4) + T('$', 14, -8, 26, '#e0352f', { sw: 0 }));
  const windmill = (a, r = 1) => [122 + cos(a) * 130 * r, -478 + sin(a) * 130, 122 + cos(a - .5) * 270 * r, -478 + sin(a - .5) * 270];
  ART.run = c => { const t = c.t, tS = c.w('six') + .26, tBolt = c.w('minutes') + .1, tSt = c.end + .12, tSkid = c.end + .58;
    if (t < tS) { const bg = SET.barbershop(c.T, { angle: 'bench', time: 'dusk', clock: '17:58', fg: 0 }).flat(), buzz = sin(c.T * 70) * 6 * (1 - sm(t, .5, .8));
      return SET.phoneView(SET.chatScreen(c.T, 'Zoe', [{ text: 'YAY!! See you at 6!' }, { text: '2 minutes!!', k: clamp((t - .1) / .2) }]), { bg, x: 400 + buzz, y: 1060, s: 1.12, tilt: -5 + buzz * .2, dim: .5 })
        + (t > .34 ? sticker(c.T, 330, 1030, 1.5 * pop(t, .34, .22)) : '') + G(830, 470, 1 + .04 * sin(c.T * 12), 4, C(0, 0, 196, '#e0352f', 9) + SET.kit.clock(0, 0, 170, '17:58', c.T)) + G(830, 470, 1, 0, [0, 1, 2].map(i => { const k = (c.T * 1.4 + i / 3) % 1; return `<circle r="${f(200 + k * 90)}" fill="none" stroke="#ff5d5d" stroke-width="10" opacity="${(.7 * (1 - k)).toFixed(2)}"/>`; }).join('')); }
    if (t < tSt) { const L0 = SET.barbershop(c.T, { angle: 'entrance', time: 'dusk', clock: '17:58', door: sm(t, tBolt + .1, tBolt + .3), bell: t - tBolt - .18, clippings: .6, people: 1 }), OP = [470, 1670], SP = [190, 1700];
      L0.add(freshener(742, 262, c.T, 1), 'mid');
      L0.add(G(SP[0], SP[1], 1, 0, sal(q => ({ ...act(q, [[0, 'love'], [tBolt + .1, 'surprised'], [tBolt + .4, 'frustrated']]), turn: .4, armR: AK(q, [[0, [262, -540, 340, -660]], [tBolt + .1, [262, -540, 340, -660]], [tBolt + .36, [250, -500, 330, -560]]]), handR: 'open', armL: [200, -400, 130, -400], handL: 'fist', itemL: billP(-8),
        stacheUp: q < tBolt + .2 ? 1 : -.2, stache: q > tBolt + .3 ? sin(q * 40) * .4 : 0, ...A.gaze(q, [[0, [200, -700]], [tBolt + .2, [800, -700]]]), tip: .4 * (q < tBolt ? 1 : 0) }), c)));
      L0.add(O2(q => { const go = q > tBolt; return worn({ y: OP[1], ...act(q, [[0, 'happy'], [tS + .06, 'shocked'], [tBolt - .1, 'panicked']]), ...A.take(q, tS + .04, { hold: .12 }),
        ...(go ? A.runTo(q, tBolt, tSt + .1, OP[0], 1320) : { x: OP[0] }), armR: go ? windmill(q * 22) : AK(q, [[0, 'down'], [tS + .5, 'down'], [tS + .66, [250, -640, 64, -872]]]), armRd: go ? null : [0, 0, 0, 24 * max(0, sin((q - tS - .66) * 30)) * (q > tS + .66 ? 1 : 0)], handR: 'open',
        armL: go ? [200, -470, 300, -560] : [190, -390, 150, -330], itemL: remote(0, 20, .62, go ? 60 : 10), handL: 'fist' }, capeFront()); }, c));
      return shot(c, [[tS, ...CAM.two(SP, OP, .86), 'eio'], [tBolt, ...CAM.two(SP, OP, .92), 'eio'], [tSt, 640, 900, 1.05]], L0, { shake: [tS + .3, .2, 7] }); }
    const L0 = SET.street(c.T, { angle: 'walk', time: 'dusk', people: 0, traffic: 0 }), x0 = 560, x1 = -470, tE = tSkid, skid = sm(t, tE, tE + .5), ox = t < tE ? null : x1 - 150 * eo((t - tE) / .5);
    L0.add(G(700, 1330, .5, 0, sal(q => ({ expr: 'frustrated', armR: [236, -600, 250 + sin(q * 14) * 50, -760], itemR: billP(sin(q * 14) * 14), handR: 'fist', armL: 'hip', stacheUp: -.2, stache: sin(q * 40) * .4, tip: .5, hop: -10 * abs(sin(q * 7)), lookAt: [-900, -500] }), c)), 'mid');
    L0.add(O2(q => { const sk = sm(q, tE, tE + .3); return worn({ y: 1660, ...act(q, [[0, 'panicked'], [tE, 'scared']]), ...A.runTo(q, tSt - .2, tE, x0, x1, { face: 0 }), turn: -.8, lean: -12, ...(q >= tE ? { x: x1 - 150 * eo((q - tE) / .5), run: (q - tE) * 30, wk: .9, lean: -12 + 28 * sk, turn: -.75, footR: [0, -40 * sk] } : {}),
      armL: [200, -430, 250 + sin(q * 24) * 70, -500 + cos(q * 24) * 60], armR: [226, -470, 320, -500], itemR: remote(0, 10, .62, 80), handR: 'fist', handL: 'open', sweat: 1 }, capeBack(c.T, 1)); }, c));
    if (t > tE) L0.add([0, 1, 2].map(i => { const k = clamp((t - tE - i * .08) / .4); return k > 0 && k < 1 ? E(x1 - 150 * eo((t - tE) / .5) + 90 + i * 60, 1660 - k * 40, 30 + k * 40, 22 + k * 26, '#fff', 0, `opacity="${(.7 * (1 - k)).toFixed(2)}"`) : ''; }).join(''));
    const cx = q => q < tE ? lerp(x0, x1, sm(q, tSt - .2, tE)) : x1 - 150 * eo((q - tE) / .5);
    return shot(c, [[tSt, x0 - 120, 1000, 1.12, 'lin'], [tSt + .2, cx(tSt + .2) - 130, 1000, 1.12, 'lin'], [(tSt + tE) / 2, cx((tSt + tE) / 2) - 110, 1000, 1.12, 'lin'], [tE, x1 - 80, 1000, 1.14, 'eo', 0], [c.d, x1 - 150, 1040, 1.3, 'eo', -5]], L0, { free: 1, handheld: .5 })
      + G(0, 0, 1, 0, [0, 1, 2, 3, 4].map(i => { const k = (c.T * 3 + i / 5) % 1; return L(`M${f(1080 - k * 300 + 200)},${300 + i * 260} h170`, '#fff', 9, `opacity="${(.5 * sin(k * PI) * (1 - skid)).toFixed(2)}"`); }).join('')); };

  // ---------- the room nobody voted for ----------
  // tower of n boxes at the origin (base centre). lean in degrees, lap: index of the laptop filed in it (null once it is out), glowK: it rings
  const tower = (t, n, lean, o = {}) => { let s = E(4, 8, 150, 22, 'rgba(0,0,0,.25)', 0); const sc = o.s || 1; for (let i = 0; i < n; i++) { const jx = (rnd(i * 1.618 + 2.5) - .5) * 22, r = (rnd(i * 1.618 + 4.5) - .5) * 9, bend = lean * Math.pow(i / n, 1.6), y = -i * 33, x = jx + sin(bend * PI / 180) * i * 33 * 1.0;
      if (o.lap === i) s += G(x + (o.pull || 0), y, 1, bend, R(-116, -30, 232, 28, 6, '#b9bfd0', 7) + L('M-116,-16 h232', '#8a92a8', 4) + C(0, -16, 6, '#35c46a', 0) + (o.glowK ? R(-116, -30, 232, 28, 6, '#bfe9ff', 0, `opacity="${(.5 + .5 * sin(t * 26)) * o.glowK}"`) + L('M130,-34 l30,-16 M136,-16 h36 M130,2 l30,16', '#7fd8ff', 7, `opacity="${.5 + .5 * sin(t * 26)}"`) : ''));
      else if (o.gapAt === i) s += ''; else s += G(x, y, 1, bend + r * .5, pizzaBox(0, 0, 1, 0, i === n - 1 ? 1 : 0)); } return G(0, 0, sc, 0, s); };
  const slice = (r = 0, s = 1) => G(0, 0, s, r, P('M0,70 L-64,-50 Q0,-80 64,-50Z', '#f2c14e', 6) + P('M-64,-50 Q0,-80 64,-50 L56,-36 Q0,-62 -56,-36Z', '#c98b4a', 5) + C(-14, -18, 13, '#d1432f', 4) + C(18, -26, 11, '#d1432f', 4) + C(2, 22, 11, '#d1432f', 4));
  const laptopP = (o = {}) => G(0, 0, 1, 0, R(-150, -20, 300, 22, 6, '#b9bfd0', 7) + (o.open ? P('M-140,-20 L-124,-210 H124 L140,-20Z', '#8a92a8', 7) + P('M-126,-30 L-112,-196 H112 L126,-30Z', '#bfe9ff', 5) : G(0, -22, 1, 0, R(-146, -18, 292, 20, 6, '#cfd3e6', 7) + (o.slice ? G(40, -22, 1, 0, slice(160, .5)) : ''))));
  const stickyNote = (x, y) => G(x, y, 1, -5, R(-88, -70, 176, 140, 4, '#fff3a6', 6) + T('LAPTOP:', 0, -28, 32, '#3d4f7c', { font: 'label', sw: 0 }) + T('PUT SOMEWHERE', 0, 8, 20, '#3d4f7c', { font: 'label', sw: 0 }) + T('SAFE', 0, 46, 34, '#e0352f', { font: 'label', sw: 0 }));
  const wallCal = (x, y) => G(x, y, 1, 2, R(-110, -120, 220, 250, 10, '#fff', 8) + R(-110, -120, 220, 60, 10, '#e0352f', 8) + Array.from({ length: 20 }, (_, i) => R(-92 + (i % 5) * 38, -46 + Math.floor(i / 5) * 40, 30, 30, 4, '#eef1f8', 3)).join('') + L('M-90,-44 l26,26 M-64,-44 l-26,26', '#e0352f', 8) + `<circle cx="${-92 + 3 * 38 + 15}" cy="${-46 + 3 * 40 + 15}" r="24" fill="none" stroke="#e0352f" stroke-width="6"/>`);
  const fishTv = (t, x, y, w, h) => `<clipPath id="ftv"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10"/></clipPath><g clip-path="url(#ftv)"><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#2a7fb8"/>` + [0, 1, 2].map(i => { const k = ((t * (.12 + i * .05) + i * .37) % 1), fx = x - 60 + k * (w + 120), fy = y + 50 + i * 55 + sin(t * 2 + i) * 12; return G(fx, fy, .8 + i * .2, 0, E(0, 0, 34, 18, ['#ffb86b', '#ffd23f', '#ff8fc7'][i], 4) + P('M-30,0 l-26,-18 v36Z', ['#ffb86b', '#ffd23f', '#ff8fc7'][i], 4) + C(16, -4, 4, INK, 0)); }).join('') + L(`M${x + w * .7},${y} v${h * .5} q0,14 -12,10`, '#fff', 4) + '</g>';
  const colander = (r = 0) => G(0, 0, 1, r, P('M-70,0 q0,70 70,70 q70,0 70,-70Z', '#cfd3e6', 7) + L('M-84,0 h168', INK, 14) + L('M-84,0 h168', '#e6e9f2', 7) + [[-30, 26], [0, 40], [30, 26], [-10, 14], [14, 16]].map(p => C(p[0], p[1], 5, INK, 0)).join(''));
  const trophyP = (r = 0) => G(0, 0, 1, r, P('M-40,-90 h80 q0,70 -40,80 q-40,-10 -40,-80Z', '#ffd23f', 7) + L('M-40,-70 q-30,0 -20,34 M40,-70 q30,0 20,34', INK, 7) + R(-12, -12, 24, 34, 4, '#ffd23f', 6) + R(-62, 22, 124, 40, 6, '#8a5e3c', 7) + T('PARTICIPANT', 0, 50, 17, '#fff', { sw: 0 }));
  const spatula = (r = 0) => G(0, 0, 1, r, L('M0,0 V-130', INK, 18) + L('M0,0 V-130', '#8a5e3c', 9) + R(-34, -220, 68, 96, 10, '#cfd3e6', 7) + L('M-14,-204 v60 M14,-204 v60', INK, 5));
  const flung = (t, t0, item, x0, y0, dx, dy) => { const u = (t - t0) / .42; return u <= 0 || u >= 1 ? '' : G(x0 + dx * u, y0 + dy * u - 200 * sin(u * PI), .7 + u * u * 4.2, 0, item(u * 500)); };
  ART.dig = c => { const t = c.t, tLob = c.w('is') - .1, tLand = c.w('ringing') + .25, tB = c.w('ringing') + .5, tT = tB + .55, tPull = tT + .1, tOut = c.w('Nobody') - .12, tC = c.w('ROOM') + .12, tMeow = c.end + .25;
    if (t < tB || t >= tC) { const look = t >= tC, L0 = SET.bedroom(c.T, { angle: 'bed', time: 'dusk', mess: 3, pizza: 0, calendar: 42, clock: '17:59', curtains: .7 }), CP = [300, 1128];
      L0.add(G(880, 1330, 1, 0, tower(c.T, 42, look ? 8 + sin(c.T * 1.1) * .6 : 3 + sin(c.T * 1.3) * .5, { lap: look ? null : 20, gapAt: look ? 20 : -1, glowK: 1, s: 1.1 })), 'mid').add(wallCal(700, 520), 'bg');
      const landed = t >= tLand;
      L0.add((landed ? remote(CP[0] + 150, CP[1] + 6, .6, 76) : '') + G(CP[0], CP[1], 1.05, 0, cat(q => ({ ...(look ? act(q, [[tC, 'side'], [tC + .22, 'judge']]) : { expr: 'side' }), loaf: 1, look: look && q > tC + .2 ? [0, 0] : [9, -2], ...A.earTwitch(q, tLand - .12, { side: 1 }), ...A.tailFlick(q, look ? tMeow : tLand + .2), ...A.slowBlink(q, tC + .5), tilt: look ? -5 * sm(q, tC + .16, tC + .4) : 0 }), c))
        + (landed ? G(CP[0] + 108 - 20 * (1 - sm(t, tLand, tLand + .16)), CP[1] - 2, 1, 0, E(0, 0, 50, 26, '#f6dcae', 6) + L('M22,-12 v14 M34,-6 v12', INK, 4)) : ''), 'mid');
      if (look) { const m = bump(t, tMeow, tMeow + .5); return shot(c, [[tC, ...CAM.insert(CP[0] + 40, CP[1] - 150, 620, 800), 'eio'], [c.d, ...CAM.insert(CP[0] + 30, CP[1] - 160, 520, 800)]], L0, { vig: .3 }); }
      L0.add(O2(q => worn({ y: 1650, ...act(q, [[0, 'panicked'], [tLand, 'worried']]), ...A.runTo(q, 0, .5, 1330, 700), ...(q > .5 ? { x: 700 } : {}), armR: AK(q, [[0, [226, -470, 320, -500]], [tLob, [226, -470, 320, -500]], [tLob + .16, [250, -640, 300, -800]], [tLob + .4, 'head']]), armL: AK(q, [[0, 'down'], [tLob + .3, 'down'], [tLob + .5, 'head']]), handR: 'open',
        itemR: q < tLob + .12 ? remote(0, 10, .62, 60) : '', ...A.doubleTake(q, tLand + .05, { dir: -1 }), sweat: 1 }, capeBack(c.T, q < .5 ? 1 : 0)), c));
      if (t > tLob + .12 && t < tLand) { const u = (t - tLob - .12) / (tLand - tLob - .12); L0.add(G(lerp(930, CP[0] + 150, u), lerp(860, CP[1], u) - 330 * sin(u * PI), 1, u * 800, remote(0, 50, .62, 0))); }
      L0.add([0, 1].map(i => { const k = (c.T * 1.2 + i * .5) % 1; return G(960 + i * 50 + k * 30, 620 - k * 130, .8 + k * .4, sin(c.T * 3 + i) * 14, E(0, 0, 13, 10, '#7fd8ff', 4) + L('M12,0 V-44 q14,2 18,16', '#7fd8ff', 7), sin(k * PI)); }).join(''), 'light');
      return shot(c, [[0, 600, 960, 1.0, 'eio'], [tB, 560, 940, 1.08]], L0, { shake: [.04, .25, 8], handheld: .3 }); }
    // the desk wall: rummage, then the tower gives up the laptop
    const lean = t < tPull ? 3 + sin(c.T * 1.3) * .5 : 3 + 5 * sm(t, tPull + .1, tOut) + ring2(t - tPull - .25, 9, 2.2) * 5, pull = sm(t, tPull, tOut - .12) * 190, got = t >= tOut - .1;
    const L0 = SET.bedroom(c.T, { angle: 'desk', time: 'dusk', mess: 3, pizza: 0, clock: '17:59', chair: 0, show: 'news', curtains: .7 }), TP = [430, 1320], lapY = TP[1] - 20 * 33 * .95 - 14;
    L0.add(G(TP[0], TP[1], 1, 0, tower(c.T, 42, lean, { lap: got ? null : 20, gapAt: got ? 20 : -1, glowK: 1, pull, s: .95 })) + fishTv(c.T, 680, 778, 320, 200) + stickyNote(760, 975) + (got && t > tOut + .22 ? G(880, 1040, 1.25, 0, laptopP({ slice: 1 })) + [0, 1, 2].map(i => { const k = (c.T * 1.6 + i / 3) % 1; return `<path d="M${1040 + k * 40},${f(990 - k * 60)} q16,-10 0,-28" fill="none" stroke="#7fd8ff" stroke-width="7" opacity="${(1 - k).toFixed(2)}"/>`; }).join('') : ''), 'mid');
    const OPx = q => q < tT ? 760 : q < tOut ? lerp(760, 640, sm(q, tT, tT + .22)) : lerp(640, 560, sm(q, tOut - .1, tOut + .2));
    L0.add(O2(q => { const rum = q < tT, hx = TP[0] + 116 + sm(q, tPull, tOut - .12) * 190 - OPx(q), carry = q >= tOut - .1 && q < tOut + .22;
      return worn({ x: OPx(q), y: 1650, ...act(q, [[0, 'panicked'], [tT, 'surprised'], [tPull, 'worried'], [tOut + .3, 'awkward']]), back: rum ? 1 : 0, turn: rum ? 0 : q < tOut ? -.6 : .5,
        armL: rum ? [236, -520, 250 + sin(q * 21) * 70, -520 + cos(q * 21) * 110] : q < tOut - .1 ? [150 - hx * .5, -560, -hx, lapY - 1650 + 0] : carry ? [200, -430, 110, -430] : 'down', armR: rum ? [236, -520, 250 - sin(q * 21) * 70, -520 - cos(q * 21) * 110] : q < tOut - .1 ? 'chest' : carry ? [200, -430, 110, -430] : [220, -470, 300, -560],
        handL: 'fist', handR: 'open', itemR: carry ? G(-110, 0, 1, 0, laptopP({ slice: 1 })) : '', crouch: rum ? 30 + sin(q * 21) * 8 : 0, lean: rum ? sin(q * 10.5) * 4 : q < tOut ? -4 : 0, mouth: q > tPull && q < tOut ? 'talk' : null, talk: q > tPull && q < tOut ? .12 : 0, sweat: 1,
        ...A.gaze(q, [[tT, [-330, -660]], [tOut + .2, [200, -560]]]) }, capeBack(c.T, 0)); }, c));
    const flying = flung(t, tB + .02, r => sock(0, 0, 1, r, '#ff8fc7'), 760, 1000, -500, 300) + flung(t, tB + .2, colander, 760, 1000, 420, -200) + flung(t, tB + .36, spatula, 760, 1000, -380, -380) + flung(t, tB + .5, trophyP, 760, 1000, 300, 420);
    return shot(c, [[tB, 760, 1000, 1.25, 'eio', 2], [tT - .05, 760, 1000, 1.3, 'eo', -2], [tT + .2, 500, 900, 1.12, 'eio', 0], [tOut - .1, 520, 880, 1.18, 'eio', 0], [tOut + .3, 770, 1000, 1.55, 'eio']], L0, { handheld: 1, shake: [tPull + .3, .5, 6] }) + flying; };

  // ---------- the call ----------
  const ei = x => { x = clamp(x); return x * x; };
  const zoeRoomOld = t => R(50, 300, 980, 1000, 0, '#ffd6e6', 0) + R(50, 300, 980, 1000, 0, 'rgba(255,255,255,.18)', 0, 'clip-path="inset(0 50% 0 0)"') + R(640, 420, 300, 330, 12, '#bfe9ff', 8) + L('M790,420 v330 M640,585 h300', INK, 7)
    + R(110, 660, 330, 22, 6, '#c98b4a', 6) + [0, 1, 2].map(i => G(160 + i * 110, 660, 1, 0, P('M-30,0 l6,-56 h48 l6,56Z', ['#ff8a7a', '#7fd8ff', '#ffd23f'][i], 6) + P(`M0,-56 q${-30 + sin(t * 1.4 + i) * 4},-60 -44,-84 M0,-56 q${6 + sin(t * 1.2 + i) * 4},-70 4,-110 M0,-56 q${30 + sin(t * 1.6 + i) * 4},-56 46,-78`, 'none', 9, 'stroke="#35c46a"'))).join('')
    + `<path d="M50,360 Q300,460 540,370 T1030,360" fill="none" stroke="${INK}" stroke-width="5"/>` + Array.from({ length: 9 }, (_, i) => { const x = 100 + i * 110, y = 392 + sin(i * 1.3) * 22; return C(x, y, 15, ['#ffd23f', '#ff8fc7', '#7fd8ff'][i % 3], 4, `opacity="${.6 + .4 * sin(t * 3 + i * 2)}"`); }).join('');
  const otisRoomPip = () => R(-170, -220, 340, 440, 0, '#2f3d63', 0) + G(96, 220, .42, 0, tower(0, 16, 3)) ;
  // Zoe's side of the call: her big, Otis in the corner. zf, of: rig performances; o.z: zoom of Zoe; o.pipDark
  // FULL FRAME (redo): her room fills the 9:16 frame, her face is the picture; Otis's window sits on her shoulder, clear of her face and of the subtitle.
  const zoeRoomFull = t => `<rect width="${W}" height="${H}" fill="#ffd6e6"/>` + Array.from({ length: 5 }, (_, i) => R(i * 240 - 40, 0, 120, H, 0, 'rgba(255,255,255,.2)', 0)).join('')
    + G(700, 330, 1, 0, R(0, 0, 330, 400, 14, '#bfe9ff', 9) + L('M165,0 v400 M0,200 h330', INK, 8) + E(90 + sin(t * .3) * 30, 90, 60, 26, '#fff', 0, 'opacity=".8"') + R(-22, 400, 374, 26, 8, '#fff', 7))
    + R(40, 600, 300, 24, 6, '#c98b4a', 7) + [0, 1, 2].map(i => G(90 + i * 100, 600, 1.1, 0, P('M-30,0 l6,-56 h48 l6,56Z', ['#ff8a7a', '#7fd8ff', '#ffd23f'][i], 6) + P(`M0,-56 q${-30 + sin(t * 1.4 + i) * 4},-60 -44,-84 M0,-56 q${6 + sin(t * 1.2 + i) * 4},-70 4,-110 M0,-56 q${30 + sin(t * 1.6 + i) * 4},-56 46,-78`, 'none', 9, 'stroke="#35c46a"'))).join('')
    + `<path d="M-20,232 Q270,330 540,244 T1100,236" fill="none" stroke="${INK}" stroke-width="5"/>` + Array.from({ length: 10 }, (_, i) => { const x = 50 + i * 110, y = 262 + sin(i * 1.3) * 22; return C(x, y, 17, ['#ffd23f', '#ff8fc7', '#7fd8ff'][i % 3], 4, `opacity="${(.6 + .4 * sin(t * 3 + i * 2)).toFixed(2)}"`); }).join('')
    + G(880, 1010, 1, 4, R(-90, -120, 180, 240, 8, '#fff', 7) + heart(0, -10, .5, '#ff8fc7') + L('M-50,70 h100', '#cfd3e6', 8));
  const zoeDesk = t => R(-20, 1570, 1120, 400, 0, '#c98b4a', 9) + L('M-20,1600 H1100', '#a8703a', 8) + G(170, 1580, 1.3, 0, P('M-34,-70 h68 l-8,74 h-52Z', '#fff', 6) + P('M34,-52 q30,4 22,30 q-6,14 -24,12', 'none', 7) + [0, 1].map(i => { const k = (t * .5 + i * .5) % 1; return `<path d="M${-10 + i * 20},${f(-80 - k * 50)} q10,-12 0,-24" fill="none" stroke="#fff" stroke-width="5" opacity="${(.7 * (1 - k)).toFixed(2)}"/>`; }).join(''));
  const callKeys = (y = 1730, s = .78) => G(540, y, s, 0, C(-170, 0, 62, '#3a3550', 7) + R(-190, -30, 26, 60, 13, '#fff', 0, 'transform="translate(8 0)"') + C(0, 0, 74, '#e0352f', 7) + R(-36, -12, 72, 24, 12, '#fff', 0, 'transform="rotate(135)"') + C(170, 0, 62, '#3a3550', 7) + R(144, -20, 36, 40, 8, '#fff', 0) + P('M184,-6 l18,-12 v36 l-18,-12Z', '#fff', 0));
  const namePill = (c, name, col) => G(60, 236, 1, 0, R(0, 0, 150 + name.length * 22, 66, 33, '#15131f', 0, 'opacity=".7"') + C(36, 33, 12, col, 0, `opacity="${(.5 + .5 * sin(c.T * 6)).toFixed(2)}"`) + T(name, 62, 48, 40, '#fff', { anchor: 'start', sw: 0, font: 'body' }));
  const PIP = [868, 1080, 320, 400];
  const zoeFeed = (c, zf, of, o = {}) => { const z = o.z || 1, S1 = 1.62 * z, zx = 390 + (o.dx || 0), hy = 760, px = PIP[0], py = PIP[1], pw = PIP[2], ph = PIP[3];
    const pip = `<clipPath id="vcp2"><rect x="${-pw / 2}" y="${-ph / 2}" width="${pw}" height="${ph}" rx="36"/></clipPath><g clip-path="url(#vcp2)">` + (o.pipDark ? R(-pw / 2, -ph / 2, pw, ph, 0, '#0c0b12', 0) + (o.pipArt || '') : otisRoomPip() + G(0, 740, 1.2, 0, O2(of, c))) + '</g>' + R(-pw / 2, -ph / 2, pw, ph, 36, 'none', 12, 'stroke="#fff"') + R(-pw / 2, -ph / 2, pw, ph, 36, 'none', 4);
    return G(540, hy, 1 + (z - 1) * .5, 0, G(-540, -hy, 1, 0, zoeRoomFull(c.T))) + G(zx, hy + 692 * S1, S1, 0, zoe(zf, c)) + zoeDesk(c.T) + G(px, py, 1, 0, pip) + namePill(c, 'Zoe', '#35c46a') + callKeys(); };
  // Otis's side: his room for real (laptop camera), the 42-box tower behind him; Zoe in a small window
  const feedUI = (c, zp, o = {}) => { const x = 730, y = 266, w = 290, h = 360; return (zp ? G(x, y, 1, 0, `<clipPath id="zpp"><rect width="${w}" height="${h}" rx="30"/></clipPath><g clip-path="url(#zpp)"><rect width="${w}" height="${h}" fill="#ffd6e6"/>${G(w / 2, h + 460, 1.05, 0, zoe(zp, c))}</g>` + R(0, 0, w, h, 30, 'none', 12, 'stroke="#fff"') + R(0, 0, w, h, 30, 'none', 4)) : '')
    + G(60, 236, 1, 0, R(0, 0, 210, 66, 33, '#15131f', 0, 'opacity=".7"') + C(36, 33, 12, '#e0352f', 0, `opacity="${.5 + .5 * sin(c.T * 6)}"`) + T('Otis', 62, 48, 40, '#fff', { anchor: 'start', sw: 0, font: 'body' })); };
  const otisFeed = (c, of, cam, o = {}) => { const L0 = SET.bedroom(c.T, { angle: 'bed', time: 'dusk', mess: 3, pizza: 0, calendar: 42, clock: '18:00', curtains: .7 });
    if (o.lean != null) L0.add(G(790, 1330, 1, 0, tower(c.T, 41, o.lean, { s: 1.12 })), 'mid');
    L0.add(O2(q => worn({ x: 470, y: 1700, ...of(q) }, o.cape === 0 ? {} : capeBack(c.T, 0)), c));
    return shot(c, cam, L0, { vig: .25, handheld: .25, ...(o.shot || {}) }); };
  const OF_MED = [500, 1110, 1.9], OF_CU = [440, 1078, 2.0];
  ART.call = c => { const t = c.t, tPeel = .16, tZ = c.w('Zoe') - .1, v = t - c.say('nice').t, tV = v, tLean = c.w('appears') + .1;
    if (t < tZ) { const pk = sm(t, tPeel, tPeel + .2);
      return otisFeed(c, q => ({ ...act(q, [[0, 'panicked'], [tPeel + .25, 'nervous']]), armR: AK(q, [[0, [150, -600, 30, -760]], [tPeel, [150, -600, 30, -760]], [tPeel + .3, [250, -640, 90, -850]]]), armRd: [0, 0, 0, q > tPeel + .3 ? sin(q * 26) * 20 : 0], handR: 'open', armL: 'down', breathe: 3, sweat: 1, bob: sin(q * 9) * 8 }), [[0, ...OF_MED], [tZ, OF_MED[0], OF_MED[1], 1.58]], { lean: 3 + sin(c.T * 1.3) * .5 })
        + (pk < 1 ? G(540 + pk * 900, 900 + pk * 500, 1, pk * 50, R(-1200, -1500, 2400, 3000, 0, '#d1432f', 0) + C(-200, -300, 300, '#a8301f', 0) + C(320, 340, 340, '#b8382a', 0) + C(260, -520, 200, '#e25a3f', 0)) : '') + feedUI(c, null); }
    return zoeFeed(c, q => ({ ...act(q, [[tZ, 'happy'], [tLean, 'curious'], [tV - .1, 'surprised'], [tV + .5, 'ecstatic']]), talk: c.say('nice'), ...A.wave(q, tZ + .05, { dur: .6 }), ...(q > tV + .9 ? A.clap(q, tV + .9, { n: 5 }) : {}), lean: 8 * bump(q, tLean, tV), headS: 1 + .06 * bump(q, tLean, tV), ...A.take(q, tV - .06, { hold: .1 }), hop: -16 * bump(q, tV + .1, tV + .5) }),
      q => ({ ...act(q, [[tZ, 'nervous'], [tV + .5, 'love'], [tV + 1.7, 'proud']]), armR: AK(q, [[tV + 1.2, 'down'], [tV + 1.5, [250, -640, 90, -850]]]), handR: 'open' }), { z: 1 + .12 * sm(t, tLean, tV), status: t < tZ + .12 ? 'ringing' : 'live' })
      + (t - v > .1 && t - v < 1.6 ? [0, 1, 2, 3].map(i => star4(150 + i * 250 + sin(i * 9) * 60, 520 + (i % 2) * 520, .5 * bump(t - v, .1 + i * .08, 1.2 + i * .08), '#ffd23f', c.T * 120)).join('') : ''); };

  ART.butter = c => { const t = c.t, tG = c.w('smiles') - .18, tIn = c.w('In') - .1, tY = c.w('yellow') + .1, tZ = c.end + .1, MP = [470, 1700 - 640];
    if (t < tZ) { const sp = sm(t, tY, tY + .14);
      return otisFeed(c, q => ({ ...act(q, [[0, 'shy'], [tG, 'happy'], [tG + .3, 'grin']]), armR: AK(q, [[0, [250, -640, 90, -850]], [.5, 'down']]), handR: 'open', lookAt: [0, -700], blink: q < tG, headS: 1 + .04 * sm(q, tG, tG + .3) }),
        [[0, ...OF_MED], [tG, OF_MED[0], OF_MED[1], 1.62, 'eio'], [tIn, 480, 1090, 2.4, 'eio'], [tIn + .25, 470, 1150, 3.5, 'eo'], [tZ, 470, 1150, 3.7]], { lean: 3 + sin(c.T * 1.3) * .5, shot: { handheld: 0 } })
        + (t > tIn + .2 ? G(640, 930, 1, 0, sp < .5 ? star4(0, 0, 1.3 * pop(t, tIn + .2, .18) * (1 - sp), '#fff', c.T * 200) : G(0, 0, sp * 1.3, 0, P('M-90,-20 q-30,-70 40,-70 q30,-50 80,-10 q70,-10 50,60 q40,60 -40,70 q-10,60 -60,30 q-70,30 -70,-30 q-50,-20 0,-50Z', '#e9c531', 8) + P(`M-40,60 v${f(60 + 90 * sm(t, tY + .1, tY + .9))} q14,22 28,0 v${f(-60 - 90 * sm(t, tY + .1, tY + .9))}`, '#e9c531', 8) + P(`M40,70 v${f(30 + 50 * sm(t, tY + .2, tY + .9))} q10,16 20,0 v${f(-30 - 50 * sm(t, tY + .2, tY + .9))}`, '#e9c531', 8))) : '') + (t < tIn ? feedUI(c, q => ({ expr: 'happy' })) : ''); }
    return zoeFeed(c, q => ({ ...act(q, [[tZ, 'shocked'], [tZ + .45, 'awkward']]), ...A.flinch(q, tZ + .02), armR: AK(q, [[tZ + .4, 'down'], [tZ + .62, 'thumb']]), handR: 'thumb', lookAt: [q > tZ + .5 ? 260 : 0, -700] }),
      q => ({ ...act(q, [[tZ, 'grin'], [tZ + .3, 'scared']]), armR: AK(q, [[tZ + .2, 'down'], [tZ + .36, 'cover']]), armL: AK(q, [[tZ + .25, 'down'], [tZ + .42, 'cover']]), handR: 'open', handL: 'open' }), { z: 1.05 }); };

  const fallBoxes = (t, t0, n = 16) => Array.from({ length: n }, (_, i) => { const d = t - t0 - i * .028; if (d < 0) return ''; const x = 80 + rnd(i * 3.1) * 920, y = -260 + d * d * 4200 + d * 600; return y > 2200 ? '' : G(x, y, 1.7 + rnd(i) * 1.4, d * (rnd(i + 7) - .5) * 900, pizzaBox(0, 0, 1, 0, i % 3 === 0 ? 1 : 0)); }).join('');
  ART.tower = c => { const t = c.t, tB = c.w('Behind'), t42 = c.w('forty-two'), tP = c.w('pick') - .05, tX = c.w('exact'), tF = c.end + .02, tBlack = tF + .42, v = t - c.say('place').t, tV = v, tOk = tV + 1.0, tBack = tV + .95;
    const lean = 3 + 5 * sm(t, tB, t42) + 5 * sm(t, t42 + .3, tP) + 5 * sm(t, tX, tF) + sin(c.T * 5) * (.5 + 2 * sm(t, tP, tF)) + 60 * ei(clamp((t - tF) / .4));
    const zCover = q => ({ ...act(q, [[0, 'awkward'], [tP, 'surprised'], [tX, 'scared'], [tF, 'shocked']]), armR: AK(q, [[tP - .1, 'down'], [tP + .12, [240, -560, 330, -690]]]), armRd: [0, 0, sin(q * 30) * 8, 0], handR: 'point', lookAt: [300, -800] });
    if (t < tBlack) { const k = ei(clamp((t - tF - .1) / .32)), inner = otisFeed(c, q => ({ ...act(q, [[0, 'scared'], [tP, 'nervous'], [tX, 'awkward'], [tF, 'shocked']]), armR: q < tP + .2 ? 'cover' : AK(q, [[tP + .2, 'cover'], [tP + .4, 'stop']]), armL: q < tP + .2 ? 'cover' : 'down', handR: 'open', handL: 'open', ...A.gaze(q, [[0, [0, -700]], [tB + .15, [300, -760]], [tB + .5, [0, -700]], [tP + .3, [0, -700]]]), ...(q > tX - .1 && q < tF ? A.headShake(q, tX - .1, { n: 3 }) : {}), ...A.take(q, tF, { hold: .05 }) }),
        [[0, 520, 1080, 1.7, 'eio'], [tP, 560, 1000, 1.4, 'eio'], [tF, 560, 1000, 1.4]], { lean, shot: { shake: [tF + .05, .4, 16] } });
      return R(0, 0, 1080, 1920, 0, '#0c0b12', 0) + `<g transform="rotate(${f(k * 84)} 540 1500) translate(0 ${f(k * 500)})">${inner}</g>` + fallBoxes(t, tF + .04) + feedUI(c, zCover); }
    if (t < tBack) { const sil = t < v + .05; return sil ? R(0, 0, 1080, 1920, 0, '#0c0b12', 0) + G(540, 900, 1, 0, pizzaBox(0, 0, 4.2, 8, 0), .35) + feedUI(c, q => ({ expr: 'shocked', armR: 'cheek', armL: 'cheek', handR: 'open', handL: 'open', blink: false, shiver: .3 })) + G(2000, 0, 1, 0, '')
      : zoeFeed(c, q => ({ expr: 'laugh', talk: c.say('place'), ...A.laugh(q, v, { dur: 1.2 }), armR: 'cover', handR: 'open' }), null, { pipDark: 1, pipArt: G(0, 20, 1.3, 12, pizzaBox(0, 0, 1, 0, 0)), z: 1.08 }); }
    // the box slides off the lens: Otis on his side under the avalanche, one box as a hat
    const sl = sm(t, tBack, tBack + .3), flo = R(0, 0, 1080, 1920, 0, '#2f3d63', 0) + R(0, 1180, 1080, 740, 0, '#8a5e3c', 0) + L('M0,1180 H1080', INK, 8) + [0, 1, 2, 3, 4, 5, 6].map(i => G(60 + i * 170, 1260 + (i % 3) * 120 + (i % 2) * 60, 1.7, (rnd(i) - .5) * 70, pizzaBox(0, 0, 1, 0, i % 2))).join('');
    const ot = `<g transform="translate(250 1080) rotate(-78)">${O2(q => ({ x: 0, y: 700 * 1.25, s: 1.25, ...act(q, [[tBack, 'dizzy'], [tOk + .3, 'awkward'], [tV + 2.1, 'shy']]), armR: AK(q, [[tBack, 'down'], [tOk + .4, 'down'], [tOk + .6, [230, -520, 320, -640]]]), handR: 'open', armRd: [0, 0, 0, q > tOk + .6 ? sin(q * 12) * 16 : 0], armL: 'down', headExtra: G(0, -880, 1.25, -14, pizzaBox(0, 0, 1, 0, 0)) }), c)}</g>`;
    return flo + ot + G(300, 1640, 2.2, 14, pizzaBox(0, 0, 1, 0, 1)) + G(900, 1600, 2.6, -20, pizzaBox(0, 0, 1, 0, 0)) + (sl < 1 ? G(540 - sl * 1500, 960 + sl * 300, 9, -sl * 30, pizzaBox(0, 0, 1, 0, 0)) : '')
      + feedUI(c, q => ({ ...act(q, [[tBack, 'laugh'], [tV + 2.1, 'happy'], [tV + 2.4, 'smug']]), talk: c.say('place'), ...(q < tV + 2 ? A.laugh(q, tBack, { dur: 1 }) : {}), ...A.headShake(q, tV + 2.2, { n: 2 }) })); };

  ART.coffee = c => { const t = c.t, tS = c.w('scariest'), v = t - c.say('coffee').t, tV = v, tIn = tV + 1.36, tDrop = tIn + .5, tN = tIn + .72;
    if (t < tIn) return zoeFeed(c, q => ({ ...act(q, [[0, 'happy'], [tS, 'smug'], [tV - .15, 'happy'], [tV + .4, 'ecstatic']]), talk: c.say('coffee'), lean: 6 * sm(q, tS, tV), tilt: 5 * sin(q * 1.6), armR: AK(q, [[tV - .1, 'down'], [tV + .1, [220, -470, 150, -560]]]), itemR: q > tV ? G(0, -10, 1, 0, P('M-34,-50 h68 l-8,74 h-52Z', '#fff', 6) + P('M34,-36 q30,4 22,30 q-6,14 -24,12', 'none', 7) + R(-38, -62, 76, 16, 6, '#c98b4a', 5)) : '', handR: 'fist', ...A.nod(q, tV + .5, { n: 1 }) }),
      q => ({ ...act(q, [[0, 'awkward'], [.5, 'relieved'], [tS + .4, 'happy'], [tV + .3, 'love']]), armR: AK(q, [[.4, 'down'], [.7, [240, -640, 120, -800]], [1.3, [240, -640, 60, -800]], [1.7, 'down']]), handR: 'open', headExtra: G(10, -874, 1, -12, pizzaBox(0, 0, 1, 0, 0)), breathe: 2 }), { z: 1 + .1 * sm(t, tS, tV) + .22 * sm(t, tV - .12, tV + .1) });
    const d = t - tIn, slide = ei(clamp((t - tDrop) / .4));
    return otisFeed(c, q => ({ ...act(q, [[tIn, 'love'], [tIn + .1, 'shocked']]), blink: false, ...A.take(q, tIn + .04, { hold: .2 }), pupil: .55, browTwitch: 1, eyeTwitch: sin(q * 50) > .2 ? 1 : 0, shiver: .5, sweat: q > tIn + .3 ? 1 : 0, armR: 'down', armL: 'down',
      headExtra: G(10 + slide * 260, -874 + slide * 700, 1, -12 + slide * 120, pizzaBox(0, 0, 1, 0, 0)) }), [[tIn, ...OF_MED], [tIn + .12, ...OF_CU, 'eo'], [c.d, OF_CU[0], OF_CU[1], 2.12]], { shot: { shake: [tIn + .1, .3, 10], handheld: .4 } })
      + feedUI(c, q => ({ expr: 'ecstatic', ...A.wave(q, tIn + .5, { dur: 1 }) }))
      + (t > tN ? G(230, 400, .8 * pop(t, tN, .2), -6 + ring2(t - tN, 20, 5) * 6, qc('text', R(-170, -80, 340, 160, 24, '#ffd23f', 10) + T('NOON!', 0, 34, 96, INK, { sw: 0 }) + qcBox(-170, -80, 340, 160), 'NOON!')) : ''); };

  // ---------- noon tomorrow ----------
  const plaster = (x, y, r) => G(x, y, 1, r, R(-60, -20, 120, 40, 18, '#f0c9a0', 6) + R(-20, -20, 40, 40, 4, '#f7dfc0', 4) + C(-40, 0, 3, INK, 0) + C(40, 0, 3, INK, 0));
  const thought = (x, y, k, inner) => k <= 0 ? '' : G(x, y, k, 0, C(-150, 190, 16, '#fff', 6) + C(-110, 140, 26, '#fff', 6) + P('M-170,0 q-60,-80 30,-120 q30,-90 130,-50 q90,-50 140,30 q90,10 60,100 q40,90 -70,90 q-60,60 -140,10 q-110,30 -130,-50 q-50,-20 -20,-10Z', '#fff', 8) + inner);
  ART.close = c => { const t = c.t, tB = 0, tT = c.w('teeth') + .06, tC = c.w('And') - .12, tSn = c.w('smell'), tH = c.w('hoodie') + .35, tFly = c.end + .25;
    if (t < tB) { const L0 = SET.bathroom(c.T, { angle: 'side', time: 'dusk', clock: '18:07' }), px = q => 300 + 330 * (.5 - .5 * cos(q * 4.2));
      L0.add(G(850, 1640, .9, 0, cat(q => ({ expr: 'judge', look: [(px(q) - 850) / 60, -3], tilt: 4, ...A.tailFlick(q, .5) }), c)));
      L0.add(O2(q => ({ x: px(q), y: 1640, expr: 'panicked', walk: q * 4.2 * 1.6, turn: sin(q * 4.2) > 0 ? .7 : -.7, armR: [150, -420, 40, -400 + sin(q * 18) * 14], armL: [150, -420, 40, -430 - sin(q * 18) * 14], handR: 'fist', handL: 'fist', itemR: G(0, 0, 1, sin(q * 18) * 20, P('M-50,-30 q50,-30 100,0 l-10,60 q-40,20 -80,0Z', '#f6f6f2', 6) + L('M-20,-20 v50 M20,-24 v54', '#cfd3e6', 4)), sweat: 1, lean: 5 }), c));
      return shot(c, [[0, 540, 1180, 1.02, 'eio'], [tB, 560, 1190, 1.1]], L0, { handheld: .4 })
        + thought(690, 440, pop(t, .2, .25), G(10, -20, 1, 0, G(-80, 70, .2, 0, zoe({ expr: 'happy', life: 0 }, c.T)) + G(80, 70, .2, 0, O2({ expr: 'scared', life: 0 }, c.T)) + L('M-50,-50 H50 M-50,-62 v24 M50,-62 v24', '#e0352f', 7) + T('1 FOOT', 0, -76, 34, '#e0352f', { sw: 0 }))); }
    if (t < tC) { const k = clamp((t - tT) / .22), L0 = SET.bathroom(c.T, { angle: 'mirror', time: 'dusk', crack: k * .7, fg: 0,
        mirror: O2(q => ({ x: 540, y: 1790, s: 1.32, ...act(q, [[tB, 'worried'], [tB + .5, 'grin'], [tT + .06, 'shocked'], [tT + .6, 'devastated']]), ...A.take(q, tT + .04, { hold: .1 }), lean: 3 * sm(q, tB + .3, tB + .6), lookAt: [0, -640], life: 1 }), c) + plaster(360, 500, -30) + L('M330,450 l40,60 l-26,50', INK, 5) });
      return shot(c, [[tB, 540, 900, 1.12, 'eio'], [tT, 540, 880, 1.32, 'eio'], [tT + .1, 540, 880, 1.4, 'eo'], [tC, 540, 880, 1.42]], L0, { shake: [tT, .22, 9] }); }
    const L0 = SET.bathroom(c.T, { angle: 'side', time: 'dusk', clock: '18:08' }), OP = [430, 1640], sn = bump(t, tSn, tSn + .5), hit = t > tSn + .5;
    L0.add(flyGal(790, 470, 1.5 * pop(t, tFly, .2), c.T, { case: 1, hearts: 1 }), 'mid');
    L0.add(G(880, 1640, .9, 0, cat(q => ({ ...act(q, [[tC, 'judge'], [tSn + .5, 'shock'], [tSn + .8, 'side']]), pin: q > tH ? 1 : 0, paw: q > tSn + .6 && q < tH ? 'eyes' : null, look: [-5, -3], ...A.earTwitch(q, tFly, { side: 1 }) }), c)));
    L0.add(O2(q => ({ x: OP[0], y: OP[1], ...act(q, [[tC, 'worried'], [tSn, 'suspicious'], [tSn + .5, 'queasy'], [tH, 'devastated']]), armR: AK(q, [[tC, 'down'], [tSn - .15, 'down'], [tSn + .1, [200, -470, 90, -560]]]), handR: 'fist', armL: 'down', nod: 14 * bump(q, tSn, tSn + .6), lean: 4 * bump(q, tSn, tSn + .6), stink: q > tSn + .3 ? 1 : 0, ...(q > tSn + .5 ? A.flinch(q, tSn + .5) : {}), shiver: q > tSn + .5 ? .3 : 0 }), c));
    return shot(c, [[tC, 400, 1050, 1.7, 'eio'], [tSn + .5, 390, 1060, 1.9, 'eio'], [tH, 560, 1210, 1.12, 'eio'], [c.d, 600, 1200, 1.2]], L0, { handheld: .3 })
      + stamp(c, 'EST. 2021', tH + .05, 1.2, 1040, COL.blue); };

  // ---------- the decision ----------
  const washer = t => G(0, 0, 1, 0, R(-130, -330, 260, 330, 20, '#f4f6fb', 8) + R(-130, -330, 260, 60, 20, '#cfd3e6', 8) + C(-90, -300, 12, '#e0352f', 4) + C(0, -140, 92, '#3d4f7c', 8) + C(0, -140, 70, '#7fd8ff', 6) + G(0, -140, 1, t * 260, P('M-50,0 q25,-30 50,0 q25,30 50,0', 'none', 9, 'stroke="#fff"')));
  const lamp = t => G(0, 0, 1, 0, L('M200,-1250 L60,-1090', INK, 20) + L('M200,-1250 L60,-1090', '#cfd3e6', 10) + P('M-60,-1100 q60,-60 180,-10 l-30,70 q-70,-30 -140,0Z', '#e9eef5', 8) + P('M-40,-1040 L-150,-700 H250 L110,-1040Z', '#fff8c8', 0, 'opacity=".45"'));
  // THE DECISION (redo, to the Day 3 standard: no card screen).
  // choice: what he is afraid of, in one picture: tomorrow's table. She leans in, the ruler says one foot, and both problems arrive at once.
  const dream = t => [[0, 0], [1080, 0], [0, 1920], [1080, 1920]].map((p, i) => [0, 1, 2].map(j => E(p[0] + (p[0] ? -1 : 1) * (60 + j * 150) + sin(t * 1.3 + i + j) * 14, p[1] + (p[1] ? -1 : 1) * (40 + (2 - j) * 120) + cos(t * 1.1 + i * 2 + j) * 12, 170 - j * 20, 130 - j * 16, '#fff', 0, 'opacity=".9"')).join('')).join('');
  ART.choice = c => { const t = c.t, wOnly = c.w('only'), wOne = c.w('one'), wBef = c.w('before'), OP = [330, 1640, 1, 1], ZP = [770, 1640, 1, 1];
    const Ls = SET.cafe(c.T, { angle: 'table', time: 'noon', pigeons: 0, clock: '12:00', people: 0, traffic: 0 });
    Ls.add(SET.cafeChair(OP[0], 1) + SET.cafeChair(ZP[0], 1, '#c9623f'), 'mid'); Ls.add(SET.cafeTable(c.T, { flower: 1, x: 545 }), 'front');
    const lean = sm(t, .1, wOnly + .1), back = sm(t, wBef, wBef + .16);
    Ls.add(G(ZP[0] - 60 * lean + 70 * back, ZP[1], 1, 0, zoe(q => ({ sit: 1, ...act(q, [[0, 'happy'], [wOne + .12, 'suspicious', .15], [wBef + .05, 'disgusted', .12]]), turn: -.4, lean: -9 * lean + 13 * back, lookAt: [-420, -700], armL: 'hold', armR: AK(q, [[0, 'hold'], [wBef, 'hold'], [wBef + .18, 'nose']]), handR: 'open', nod: 4 * bump(q, wOne + .1, wOne + .4) }), c)));
    Ls.add(G(OP[0], OP[1], 1, 0, O2(q => ({ sit: 1, ...act(q, [[0, 'nervous'], [wOne - .1, 'grin', .15], [wBef + .1, 'panicked', .15]]), turn: .35, shrug: 16, sweat: 1, lookAt: [420, -700], armL: 'hold', armR: 'hold', stink: q > wOne ? 1 : 0, lean: -4 * lean, shiver: q > wBef ? .5 : 0 }), c)));
    const y0 = 1640 - 96 - 596 - 250, x0 = OP[0] + 150, x1 = ZP[0] - 150 - 60 * lean + 70 * back, kR = sm(t, .25, .6);
    Ls.add(L(`M${f(x0)},${y0} H${f(lerp(x0, x1, kR))}`, INK, 14) + L(`M${f(x0)},${y0} H${f(lerp(x0, x1, kR))}`, '#fff', 7, 'stroke-dasharray="3 16"') + L(`M${f(x0)},${y0 - 26} v52`, '#fff', 8) + (kR > .95 ? L(`M${f(x1)},${y0 - 26} v52`, '#fff', 8) : '')
      + (t > wOne ? [0, 1, 2].map(i => { const k = ((c.T * 1.1 + i / 3) % 1); return G(lerp(OP[0] + 120, ZP[0] - 190, k), 1640 - 96 - 520 - sin(k * PI) * 50, .55 + k * .25, -30, `<path d="M0,0 q22,-22 0,-44 q-22,-22 0,-44" fill="none" stroke="#a6e05a" stroke-width="12" stroke-linecap="round" opacity="${(sin(k * PI) * .9).toFixed(2)}"/>`); }).join('') : ''), 'light');
    return shot(c, [[0, 550, 1044, 1.2, 'eio'], [wOne, 550, 1034, 1.3, 'eo'], [wOne + .2, 560, 1010, 1.42, 'eio'], [c.d, 565, 1005, 1.5]], Ls, { free: 1, handheld: .2, shake: [wBef + .05, .2, 6] })
      + dream(c.T) + (kR > .7 ? docLabel('1 FOOT', 540, 640, pop(t, .5, .2), 56) : '') + (t > wOne - .05 && t < wOne + .3 ? G(318, 838, 1, 0, G(0, 0, pop(t, wOne - .05, .14) * (1 - sm(t, wOne + .16, wOne + .3)), 0, P('M-40,-10 q-14,-32 18,-32 q14,-22 36,-4 q32,-4 22,28 q18,28 -18,32 q-4,28 -28,14 q-32,14 -32,-14 q-22,-10 2,-24Z', '#e9c531', 6))) : ''); };

  // the split: left tomorrow with new teeth, right tomorrow with a clean hoodie. One composition for optA, optB and outro, on the global clock.
  const VA = { word: 'TEETH', col: '#ffd23f' }, VB = { word: 'HOODIE', col: '#7fd8ff' };
  const sceneT = id => TIMING.scenes.find(x => x.id === id), wAbs = (id, word) => { const sc = sceneT(id), w = sc.words.find(x => String(x.w).toUpperCase().replace(/[^A-Z0-9']/g, '') === word); return w ? w.s : sc.start; };
  const clothespin = G(0, 0, 1, 0, R(-9, -40, 18, 60, 5, '#e9c98f', 4) + L('M0,-40 V20', INK, 3) + R(-12, -18, 24, 9, 3, '#cfd3e6', 3));
  const voteSplit = c => { const T0 = sceneT('optA').start, g = c.T, vt = g - T0, S0 = c.T - c.t, tB = sceneT('optB').start, tO = sceneT('outro').start, EO = sceneT('outro').words.slice(-1)[0].e;
    const wEm = wAbs('optA', 'EMERGENCY'), wDe = wAbs('optA', 'DENTIST'), wHo = wAbs('optB', 'HOODIE'), wFi = wAbs('optB', 'FINALLY'), wWa = wAbs('optB', 'WASHES'), wTh = wAbs('optB', 'THING'), wCo = wAbs('outro', 'COMMENT'), wFor = wAbs('outro', 'FOREVER'), wSome = wAbs('outro', 'SOMEONE'), wWat = wAbs('outro', 'WATCHING');
    const actA = g < tB ? 1 : g < tO ? 1 - sm(g, tB, tB + .25) : sm(g, tO, tO + .25), actB = g < tB ? 0 : 1, kIn = eo(vt / .12);
    const rays = (x, col) => Array.from({ length: 9 }, (_, i) => G(x, 1000, 1, i * 40 + g * 9, P('M0,0 L-110,-1700 L110,-1700Z', col, 0, 'opacity=".2"'))).join('');
    const panel = (side, bg, ray, on, inner) => { const x0 = side ? 540 : 0, pulse = 1 + .035 * on + .012 * sin(g * 5) * on;
      return `<clipPath id="vsp${side}"><rect x="${x0}" y="0" width="540" height="${H}"/></clipPath><g transform="translate(${f((side ? 1 : -1) * (1 - kIn) * 160)} 0)"><g clip-path="url(#vsp${side})"><rect x="${x0}" y="0" width="540" height="${H}" fill="${bg}"/>${rays(x0 + 270, ray)}`
        + `<ellipse cx="${x0 + 270}" cy="1690" rx="230" ry="34" fill="#0b0a1a" opacity=".35"/><g transform="translate(${x0 + 270} 1650) scale(${f(pulse)}) translate(${-(x0 + 270)} -1650)">${inner}</g><rect x="${x0}" y="0" width="540" height="${H}" fill="#0b0a1a" opacity="${f(.5 * (1 - on))}"/></g></g>`; };
    // LEFT: the dentist's lamp snaps on, the drill comes down on "emergency", he gulps on "dentist"
    const dr = sm(g, wEm - .1, wEm + .25), lampOn = g > T0 + .12;
    const left = G(270, 1650, 1.25, 0, (lampOn ? lamp(g) : '') + O2(q => { const G_ = q + S0; return { ...act(G_, [[T0, 'nervous'], [wEm, 'scared', .15], [wDe + .1, 'panicked', .15], [tB + .1, 'worried', .2], [tO, 'pleading', .2], [wFor, 'shocked', .12], [wFor + .5, 'pleading', .2]]),
        armR: G_ > tO ? AK(G_, [[tO, 'cheek'], [tO + .25, 'pray']]) : 'cheek', armL: G_ > tO ? AK(G_, [[tO, 'cheek'], [tO + .3, 'pray']]) : 'cheek', handR: 'open', handL: 'open', shiver: G_ < tB ? .5 + .6 * dr : .2, sweat: 1, nod: 8 * bump(G_, wDe + .15, wDe + .5),
        ...A.gaze(G_, [[T0, [60, -1100]], [wEm, [210, -760]], [wDe + .3, 'cam']]), hop: -12 * bump(G_, wCo, wCo + .3), bodyExtra: P('M-88,-532 Q0,-496 88,-532 Q150,-420 140,-300 Q0,-270 -140,-300 Q-150,-420 -88,-532Z', '#bfe9ff', 7) }; }, c)
      + G(210, lerp(-1250, -720, dr), 1, 18 + sin(g * 60) * 2.5 * dr, L('M0,0 V-520', INK, 22) + L('M0,0 V-520', '#cfd3e6', 12) + P('M-16,0 h32 l-8,60 h-16Z', '#8a92a8', 6) + L('M0,60 v34', INK, 6))
      + star4(-150, -900, .5 + .15 * sin(g * 5), '#fff', g * 60) + (g > wDe ? star4(40, -610, .55 * bump(g, wDe, wDe + .6), '#fff', g * 200) : ''));
    // RIGHT: the washing machine opens like a mouth on "washes"; he will not let go of the hoodie; Mister Biscuit came prepared
    const mouth = sm(g, wWa - .08, wWa + .14) * (1 - .5 * sm(g, wTh + .3, wTh + .6)) + ring2(g - wWa - .14, 22, 6) * .2, hugK = sm(g, wFi, wWa);
    const wash = G(985, 1650, 2.2, -3 + ring2(g - wWa, 26, 6) * 3, R(-130, -330, 260, 330, 20, '#f4f6fb', 8) + R(-130, -330, 260, 60, 20, '#cfd3e6', 8) + C(-90, -300, 12, '#e0352f', 4) + C(0, -140, 92, '#1b2440', 8) + (mouth < .2 ? G(0, -140, 1, g * 260, P('M-50,0 q25,-30 50,0 q25,30 50,0', 'none', 9, 'stroke="#7fd8ff"')) : [0, 1, 2].map(i => { const k = (g * 1.4 + i / 3) % 1; return C(-20 + i * 20, -140 - k * 80, 8 + k * 10, 'none', 4, `stroke="#fff" opacity="${(1 - k).toFixed(2)}"`); }).join(''))
      + G(-92, -140, [max(.1, cos(mouth * 1.4)), 1], 0, C(92, 0, 92, 'rgba(127,216,255,.55)', 8) + C(92, 0, 70, 'none', 6, 'stroke="#fff" opacity=".6"')));
    const right = wash + G(715, 1650, 1.25, 0, O2(q => { const G_ = q + S0; return { ...act(G_, [[T0, 'worried'], [tB, 'pleading', .15], [wWa, 'scared', .12], [wTh + .2, 'pout', .2], [tO, 'pleading', .2], [wFor, 'shocked', .12], [wFor + .5, 'pleading', .2], [wWat + .25, 'nervous', .15]]),
        armR: G_ > tO && G_ < wSome ? AK(G_, [[tO, 'hug'], [tO + .3, 'pray']]) : 'hug', armL: G_ > tO && G_ < wSome ? AK(G_, [[tO, 'hug'], [tO + .25, 'pray']]) : 'hug', handR: 'open', handL: 'open', tilt: 6 * sin(G_ * 2) * (1 - hugK) - 5 * hugK, turn: -.35 * hugK * (G_ < tO ? 1 : 0), stink: 1,
        ...(G_ > wWa && G_ < tO ? A.headShake(G_, wWa + .05, { n: 3 }) : {}), ...(G_ > wWat + .2 ? A.shiver(G_, wWat + .2, { dur: 1.2 }) : {}), ...A.gaze(G_, [[T0, 'cam'], [tB, [330, -500]], [wTh + .3, 'cam'], [wWat + .3, [-300, -900]], [wWat + .8, [300, -900]]]), shrug: 10 + 10 * hugK }; }, c))
      + G(975, 1650 - 330 * 2.2 + 8, .62, 0, cat(q => { const G_ = q + S0; return { expr: 'judge', pin: 1, look: G_ > wWat ? [0, 0] : [6, -6], ...A.tailFlick(G_, wWa + .1), ...A.earTwitch(G_, wWat, { side: -1 }), ...A.slowBlink(G_, wWat + .5) }; }, c));
    const plate = (word, x, col, k, on) => k <= 0 ? '' : G(x, 322, k * (1 + .06 * on) * (word.length > 5 ? .86 : 1), -2 + 4 * (x > 540), R(-textW(word, 124, 'cap', 3) / 2 - 44, -112, textW(word, 124, 'cap', 3) + 88, 168, 26, S, 0, 'transform="translate(0 10)"') + R(-textW(word, 124, 'cap', 3) / 2 - 44, -112, textW(word, 124, 'cap', 3) + 88, 168, 26, col, 8) + T(word, 0, 22, 124, S, { font: 'cap', sw: 0, ls: 3 }), .45 + .55 * on);
    // the crack of his bathroom mirror is the line between the two tomorrows
    const crack = 'M540,-20 L552,300 L520,470 L562,640 L528,900 L556,1180 L530,1500 L544,1940', mid = `<path d="${crack}" fill="none" stroke="${S}" stroke-width="26" stroke-linejoin="round"/><path d="${crack}" fill="none" stroke="#fff" stroke-width="10" stroke-linejoin="round"/>` + L('M520,470 l-70,-30 M562,640 l80,26 M528,900 l-60,40', '#fff', 6);
    const orK = pop(vt, .3, .3) * (g < tO ? 1 : 1 - clamp((g - tO) / .12)), cta = g > tO + .1 ? tag('COMMENT ONE WORD', 540, 505, 62, COL.yellow, S, -2, pop(g, tO + .1, .3) * (1 + .03 * sin(g * 8)), 'cap') : '';
    // the tenant has found the window: she watches the hoodie from the crack
    const fk = pop(g, wWat - .08, .25), spy = fk > 0 ? flyGal(870 + sin(g * 3) * 10, 500 + cos(g * 4) * 10, 3.2 * fk, g, { hearts: 1, case: 1 }) : '';
    return `<rect width="${W}" height="${H}" fill="#17142b"/>` + panel(0, '#5c4a12', '#ffd23f', actA, left) + panel(1, '#1d4f6e', '#7fd8ff', actB, right) + (kIn > .9 ? mid : '')
      + qc('text', qcBox(40, 215, 1000, 200) + plate('TEETH', 270, VA.col, vt < .08 ? 0 : .7 + .3 * pop(vt, .08, .3), actA) + plate('HOODIE', 810, VB.col, vt < .18 ? 0 : .7 + .3 * pop(vt, .18, .3), actB), 'TEETH | HOODIE')
      + G(540, 515, orK, 0, C(0, 0, 58, S, 0) + C(0, 0, 50, '#17142b', 0) + C(0, 0, 50, 'none', 6, 'stroke="#ffd23f"') + T('OR', 0, 20, 52, '#fff', { font: 'cap', sw: 0 })) + cta + spy
      + (g > wFor && g < wFor + .35 ? `<rect width="${W}" height="${H}" fill="#fff" opacity="${f(.3 * (1 - (g - wFor) / .35))}"/>` : ''); };
  ART.optA = voteSplit; ART.optB = voteSplit;
  ART.outro = c => { const t0 = c.end + .45, art = voteSplit(c); return c.t < t0 ? art : (c.t < t0 + .25 ? art : '') + endCard(c, { next: 'DAY 3', a: VA, b: VB, t0 }); };
  window.ART = new Proxy(ART, { get: (o, k) => o[k] || todo });
})();
