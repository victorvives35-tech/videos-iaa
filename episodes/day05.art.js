// Day 5 "Leg Day" (GYM won), ARCADE FORMAT: drawings. One function per scene id of day05.script.js; frame(t) is a pure function of time.
// Picture grammar of the format: the main character big, centred and frontal; one idea per shot; labels pinned on things with a ring;
// colour-burst backgrounds for explanations and results; the scoreboard and the pop captions are drawn by the stage on top.
// Screen zones kept free: scoreboard y 150-266 (gag bars to y 412), pop captions y 1150-1392 (mid) or 1392-1566 (low).
(() => {
  const A = ACT, PI = Math.PI, sin = Math.sin, cos = Math.cos, abs = Math.abs, max = Math.max, min = Math.min;
  const seg = (t, a, b) => clamp((t - a) / (b - a)), sm = (t, a, b) => eio(seg(t, a, b)), bmp = (t, a, b) => t <= a || t >= b ? 0 : sin(PI * (t - a) / (b - a));
  const ring2 = (d, w = 24, z = 8) => d <= 0 ? 0 : Math.exp(-d * z) * sin(d * w);                  // decaying wobble after an impact
  const f = v => (+v).toFixed(1);
  const zoe = RIG.actor(ZOE), chad = RIG.actor(CHAD5);
  const noFace = s => s.replace(/data-qc="face"/g, 'data-ots="1"');                             // a face that is cropped on purpose is not checked by lint
  const OX = 540, OY = 1660;
  // the tenant on his shoulder (character coordinates), sunglasses on
  const shFly = (t, o = {}) => tenantFly(168, -566, 2.7, t, { stand: 1, shades: 1, arms: 'cross', ...o });
  const trail = (fn, t, s, o = {}) => { let tr = ''; for (let i = 1; i < 8; i++) { const p = fn(t - i * .04); tr += C(p[0], p[1], (5 - i * .4) * s / 1.8, '#fff', 0, `opacity="${(.7 - i * .08).toFixed(2)}"`); } const p = fn(t); return tr + tenantFly(p[0], p[1], s, t, { shades: 1, ...o }); };
  const impact = (x, y, k, s = 1, col = '#fff') => k <= 0 || k >= 1 ? '' : G(x, y, s * (.5 + k), k * 40, Array.from({ length: 8 }, (_, i) => G(0, 0, 1, i * 45, P('M-16,-60 L0,-150 L16,-60Z', col, 6))).join(''), 1 - k * k);
  const dustPuff = (x, y, k, s = 1) => k <= 0 || k >= 1 ? '' : [-1, 0, 1].map(i => C(x + i * 90 * s * (.6 + k), y - k * 40 * s - abs(i) * -10, (46 - abs(i) * 10) * s * (.5 + k * .8), '#e9e4f2', 5, `opacity="${f(1 - k)}"`)).join('');
  const sweatDrops = (t, x, y, n = 5, sp = 300) => Array.from({ length: n }, (_, i) => { const k = (t * 1.4 + i / n) % 1, a = -PI / 2 + (i - (n - 1) / 2) * .5; return P('M0,-16 Q13,2 9,10 Q0,20 -9,10 Q-13,2 0,-16Z', '#8fdcff', 4, `transform="translate(${f(x + cos(a) * sp * k * .5)} ${f(y + sin(a) * 120 * k + 320 * k * k)})" opacity="${f(1 - k)}"`); }).join('');
  const plateTag = (s, x, y, size, bg, fg, k, rot = -3) => k <= 0 ? '' : tag(s, x, y, size, bg, fg, rot, k >= 1 ? 1 : back(k), 'cap');
  const stampBox = (s, x, y, k, col = '#ff5d5d', size = 92, rot = -8) => k <= 0 ? '' : qc('text', G(x, y, 1 + 1.1 * (1 - eo(k)), rot, (() => { const w = textW(s, size, 'cap', 4) + 80, h = size * 1.5; return qcBox(-w / 2, -h / 2, w, h) + R(-w / 2, -h / 2, w, h, 14, 'rgba(255,255,255,.9)', 10, `stroke="${col}"`) + R(-w / 2 + 14, -h / 2 + 14, w - 28, h - 28, 6, 'none', 4, `stroke="${col}"`) + T(s, 0, capH('cap') * size / 2, size, col, { sw: 0, ls: 4 }); })(), min(1, k * 3)), s);

  // ---------------- the press: Otis under the bar ----------------
  // up 0 = the bar sits behind his neck, 1 = locked out overhead; sh = shake amplitude (px); drop = px the right hand sinks (the bar tips)
  const pressPose = (q, up, sh, drop = 0) => { const hy = lerp(-726, -936, up), ey = lerp(-566, -706, up), ex = lerp(266, 232, up), j = sin(q * 47) * sh, j2 = sin(q * 53 + 1) * sh;
    return { armR: [ex, ey + j + drop * .6, 232, hy + j + drop], armL: [ex, ey + j2, 232, hy + j2], handR: 'fist', handL: 'fist', yR: hy + j + drop, yL: hy + j2 }; };
  // Otis with the bar (drawn behind him so the fists close over it). o: { up, sh, drop, plates, bar: 0 = no bar, fly }
  const presser = (c, fn, o) => { const q = c.t, st = typeof o === 'function' ? o(q) : o, pp = pressPose(q, st.up, st.sh, st.drop || 0), ang = Math.atan2(pp.yR - pp.yL, 464) * 180 / PI;
    return (st.bar === 0 ? '' : G(0, (pp.yR + pp.yL) / 2, 1, ang, barbell(840, st.plates || [], 0))) + O5(t => { const s2 = typeof o === 'function' ? o(t) : o, p2 = pressPose(t, s2.up, s2.sh, s2.drop || 0); return { ...fn(t), armR: p2.armR, armL: p2.armL, handR: 'fist', handL: 'fist' }; }, c) + (st.fly === 0 ? '' : shFly(c.T, st.flyO)); };
  const gymL = (c, o = {}) => SET.gym(c.T, { ...o });

  // =====================================================================================================
  // HOOK "This is Otis.": purple in the face under a bar with nothing on it. Punch-in on the first frame.
  const strainFace = (q, hard = 1) => ({ expr: 'pain', 'red+s': .75 * hard, 'sweat+s': 1, 'trem+s': .6 * hard, crouch: 26 + sin(q * 31) * 5 * hard, 'vein+s': hard });
  const hook = c => { const t = c.t, Ls = gymL(c);
    Ls.add(G(OX, OY, 1, 0, presser(c, q => ({ ...strainFace(q), ...act(q, [[0, 'pain'], [.72, 'frustrated', .15]]), look: [0, -9] }), q => ({ up: .16 + .06 * sin(q * 5), sh: 7 })) + sweatDrops(c.T, 0, -880, 5)));
    return shot(c, [[0, 540, 1180, 1.02, 'eo'], [.3, 540, 1060, 1.3], [c.d, 540, 1050, 1.36]], Ls, { shake: [0, .25, 8], free: 1 }); };

  // =====================================================================================================
  // CHOSE: the burst card. The two options of yesterday spin like a slot machine until the word is stamped.
  const talkIcon = G(0, 0, 1, 0, P('M-150,-120 h300 a40,40 0 0 1 40,40 v120 a40,40 0 0 1 -40,40 h-160 l-70,70 v-70 h-70 a40,40 0 0 1 -40,-40 v-120 a40,40 0 0 1 40,-40Z', '#fff', 10) + C(-70, -20, 18, S, 0) + C(0, -20, 18, S, 0) + C(70, -20, 18, S, 0));
  const gymIcon = G(0, 0, 1.9, 0, R(-90, -14, 180, 28, 8, '#eef2fa', 7) + R(-150, -62, 60, 124, 14, '#ffd23f', 7) + R(90, -62, 60, 124, 14, '#ffd23f', 7) + L('M-136,-44 v88 M104,-44 v88', 'rgba(255,255,255,.6)', 8));
  const chose = c => { const wG = c.w('gym!'), i = Math.floor(c.t / .11), k = (c.t / .11) % 1;
    const pre = G(0, (k - .5) * 90, 1 - .25 * abs(k - .5), 0, i % 2 ? talkIcon : gymIcon, 1 - abs(k - .5) * 1.2);
    return choseCard(c, { word: 'GYM', icon: gymIcon, pre, wordAt: wG, spin: ['TALK', 'GYM'] }); };

  // =====================================================================================================
  // DAY: straight into the consequence. The day plate, and he pushes the bar all the way up.
  const day = c => { const t = c.t, wD = c.w('Day'), wA = c.w('And'), wL = c.w('lifting!'), Ls = gymL(c), up = q => lerp(.16, 1, sm(q, wL - .25, wL + .2)) - .08 * bmp(q, wL + .2, wL + .5);
    Ls.add(G(OX, OY, 1, 0, presser(c, q => ({ ...strainFace(q, q > wL ? 1 : .7), ...act(q, [[0, 'frustrated'], [wL - .3, 'pain', .15], [wL + .25, 'manic', .2]]), look: [0, -9], tip: .5 * sm(q, wL - .2, wL + .2) }), q => ({ up: up(q), sh: q > wL ? 11 : 6 })) + sweatDrops(c.T, 0, -880, 5)));
    return shot(c, [[0, 540, 960, 1, 'eo'], [wL - .2, 540, 960, 1, 'eo'], [wL + .15, 540, 930, 1.08]], Ls, { free: 1 })
      + plateTag('DAY 5 OF 30', 540, 452, 84, COL.yellow, S, t < wA - .1 ? seg(t, wD - .05, wD + .12) : 1 - seg(t, wA - .1, wA + .05)); };

  // =====================================================================================================
  // EMPTY: the labels say what the bar weighs. Then the tenant lands on one end, and that is too much.
  const empty = c => { const t = c.t, wE = c.w('empty.'), wO = c.w('Oh.'), wF = c.w('fly'), tL = wF + .08, e = c.end, tH = e + .62, Ls = gymL(c);
    const drop = q => 150 * sm(q, tL + .05, e + .1), gone = seg(t, e + .05, e + .45), kF = seg(t, e + .22, tH), k2 = kF * kF, slide = max(0, t - tH - .16);
    const st = q => ({ up: 1 - .1 * sm(q, tL, e), sh: q > tL ? 14 : 9, drop: drop(q), bar: 0, fly: 0 });
    const pp = pressPose(t, st(t).up, st(t).sh, st(t).drop), ang = Math.atan2(pp.yR - pp.yL, 464) * 180 / PI, by = (pp.yR + pp.yL) / 2;
    // the bar: in his hands, then it slides off to the right
    const bar = G(OX + gone * 900, OY + by + gone * gone * 900, 1, ang + gone * 70, barbell(840, [], 0));
    const sc = lerp(1, 3.1, k2), fy = lerp(OY, 930 + 692 * sc, k2) + slide * slide * 2600, splat = bmp(t, tH, tH + .16);
    const body = O5(q => { const s2 = st(q), p2 = pressPose(q, s2.up, s2.sh, s2.drop), fall = q > e + .05;
      return { ...strainFace(q, fall ? 0 : 1), ...act(q, [[0, 'manic'], [wE - .1, 'pain', .15], [wO - .05, 'surprised', .15], [tL + .1, 'scared', .15], [e + .08, 'panicked', 'snap'], [tH, 'dizzy', 'snap']]),
        armR: fall ? AK(q, [[e + .05, p2.armR], [e + .3, 'startle'], [tH, 'stop']]) : p2.armR, armL: fall ? AK(q, [[e + .05, p2.armL], [e + .28, 'startle'], [tH, 'stop']]) : p2.armL, handR: fall ? 'open' : 'fist', handL: fall ? 'open' : 'fist',
        look: q < wO ? [0, -9] : q < e ? [13, -8] : [0, 0], tip: q < e ? .5 : 0, sq: 1 - .16 * bmp(q, tH, tH + .2), lean: 8 * sm(q, tL + .1, e + .1) }; }, c);
    const who = G(OX, fy, [sc * (1 + .1 * splat), sc * (1 - .12 * splat)], 0, t > e + .3 ? noFace(body) : body);
    // the tenant: in from the top right, lands on the right end, goes down with it, then hovers where it was
    const endX = OX + 404 * cos(ang * PI / 180), endY = OY + by + 404 * sin(ang * PI / 180) - 44;
    const fp = q => { const u = eio(seg(q, wO - .1, tL)); return [lerp(1180, OX + 404, u) + sin(u * 9) * 60 * (1 - u), lerp(430, OY - 936 - 44, u) - sin(u * PI) * 110]; };
    const flyS = t < wO - .1 ? '' : t < tL ? trail(fp, t, 3) : t < e + .05 ? tenantFly(endX, endY - 20 * bmp(t, tL, tL + .16), 3, t, { stand: 1, shades: 1, arms: t > tL + .3 ? 'hips' : undefined, sq: bmp(t, tL, tL + .12) }) : tenantFly(endX, endY - 40 * sm(t, e + .05, e + .4), 3, t, { shades: 1, arms: 'cross' });
    Ls.add(bar + (kF < .05 ? who : '') + flyS).add(kF >= .05 ? who : '', 'front');
    const y0 = OY - 936, kT = t < wO - .12 ? seg(t, wE - .02, wE + .14) : 1 - seg(t, wO - .12, wO);
    return shot(c, [[0, 540, 930, 1.08], [wE, 540, 960, 1, 'eo']], Ls, { free: 1, shake: [tH, .35, 22] })
      + ringTag('0 LB', 206, y0 - 190, { ring: [136, y0, 58], k: kT, t: c.T, size: 60 }) + ringTag('ALSO 0 LB', 800, y0 - 190, { ring: [944, y0, 58], k: seg(t, wE + .12, wE + .28) * (t < wO - .12 ? 1 : kT), t: c.T, size: 60, rot: 3 })
      + (t > tL + .12 && t < e + .1 ? ringTag('FLY: 0.0004 OZ', 760, endY - 190, { ring: [endX, endY, 64], k: seg(t, tL + .12, tL + .28), t: c.T, size: 54, col: '#9be564', rot: 2 }) : '')
      + (t > tH ? impact(540, 900, seg(t, tH, tH + .3), 3.2) : ''); };

  // =====================================================================================================
  // WHY: the plan, on a burst. In twenty-six days he has to hold Zoe over his head. Then the plan meets gravity.
  const why = c => { const t = c.t, g = c.T, wI = c.w('In'), wLi = c.w('lift'), wZ = c.w('Zoe.'), wO = c.w('Over'), wH = c.w('head.'), e = c.end, FY = 1700, kZ = seg(t, wZ - .12, wZ + .1), fall = seg(t, e + .08, e + .3);
    const up = q => sm(q, wLi - .1, wLi + .2) * (1 - .55 * sm(q, e + .05, e + .28)), sh = q => q > wZ ? 6 + 10 * sm(q, wO, e) : 0;
    const o5 = presser(c, q => ({ ...act(q, [[0, 'think'], [wLi - .1, 'determined', .15], [wZ + .05, 'proud', .15], [wO + .1, 'nervous', .15], [wH, 'pain', .15], [e + .1, 'dizzy', 'snap']]), 'sweat+s': q > wO ? 1 : 0, 'red+s': .6 * sm(q, wO, e), crouch: 60 * sm(q, wH, e + .25) + (q > wO ? sin(q * 31) * 5 : 0), look: q < wLi ? [0, -3] : [0, -9], sq: 1 - .12 * sm(q, e + .1, e + .3) }),
      q => ({ up: up(q), sh: sh(q), bar: 0, fly: 0 }));
    const hy = FY + lerp(-726, -936, up(t)) + 60 * sm(t, wH, e + .25), zy = lerp(-200, hy - 64, eo(kZ)) + sin(t * 47) * sh(t) * .5;
    const zo = kZ <= 0 ? '' : G(540 - 330, zy, .8, 90 + 4 * sin(g * 3) + 10 * fall, zoe(q => ({ ...act(q, [[0, 'happy'], [wO + .15, 'surprised', .15], [wH + .1, 'worried', .15]]), armR: 'up', armL: 'out', handR: 'open', handL: 'open', look: [-8, 0] }), c));
    return burst(540, 900, '#b8327a', '#cf4a93', g * 1.2) + sparkles(g, 540, 760, 420, 7, '#ffe3f1') + [0, 1, 2, 3].map(i => heart(170 + i * 250, 1000 - ((g * 90 + i * 260) % 700), .5 + .2 * (i % 2), '#ff9cc8', sin(g * 2 + i) * 14)).join('')
      + `<ellipse cx="540" cy="${FY + 8}" rx="260" ry="34" fill="#0b0a1a" opacity=".35"/>` + G(540, FY, 1, 0, o5) + zo
      + plateTag('THE PLAN', 300, 440, 84, '#fff', '#b8327a', t < e ? seg(t, wI - .1, wI + .08) : 1) + (t > e + .1 ? stampBox('HMM', 800, 620, seg(t, e + .1, e + .24), '#ff5d5d', 84, 9) : ''); };

  // =====================================================================================================
  // TRAINER: the audience bought him one. Chad fills the frame, whistle first.
  const CP = [600, 1730, 1.14], OS = [160, 1500, .6];
  const chadHero = (c, fn, o = {}) => chad(q => { const r = fn(q); return { ...r, headExtra: r.blow ? whistleMouth : undefined }; }, c);
  const trainer = c => { const t = c.t, wT = c.w('trainer!'), wC = c.w('Chad.'), wZ = c.w("Zoe's"), wG = c.w('Great'), tIn = wT + .22, tB = wC - .42, Ls = gymL(c, { angle: 'floor' });
    const cx = lerp(1500, CP[0], eo(seg(t, tIn, tIn + .3)));
    Ls.add(G(OS[0], OS[1], OS[2], 0, O5(q => ({ ...act(q, [[0, 'happy'], [tIn + .15, 'surprised', .12], [tB, 'scared', 'snap'], [wZ, 'worried', .2], [wG + .15, 'deadpan', .2]]), ...A.gaze(q, [[0, 'cam'], [tIn + .1, [500, -1000]], [wG + .2, 'cam']]), ...A.flinch(q, tB, { dir: 1 }), armL: 'down', armR: q > tB && q < wZ ? 'guard' : 'down', turn: q > wG + .2 ? 0 : .35 * sm(q, tIn, tIn + .2) }), c) + shFly(c.T, { arms: t > tIn ? 'hips' : 'cross' })));
    Ls.add(G(cx, CP[1], CP[2], 0, chadHero(c, q => ({ ...act(q, [[0, 'smug'], [tB - .08, 'determined', 'snap'], [wC + .1, 'smug', .15], [wZ + .1, 'proud', .15]]), blow: q > tB - .06 && q < wC + .02, 'cheeks+b': q > tB - .06 && q < wC ? 1 : 0, armR: AK(q, [[0, 'hip'], [tB - .15, 'hip'], [tB, 'cheek'], [wC + .05, 'cheek'], [wC + .25, 'hip']]), armL: 'hip', chest: .8, ...A.flex(q, wZ + .05), look: q > wG ? [-12, 6] : [0, 0], sq: 1 + .04 * bmp(q, tIn + .28, tIn + .5) }), c)
      + (t > tB && t < wC + .05 ? [0, 1, 2].map(i => G(0, -640, 1, -60 + i * 60, L(`M0,${f(-150 - bmp(t, tB, wC + .05) * 60)} v-50`, '#fff', 12))).join('') : '')));
    return shot(c, [[0, OS[0] + 180, 1080, 1.5, 'eo'], [tIn, OS[0] + 180, 1080, 1.5, 'eo'], [tIn + .3, 540, 960, 1]], Ls, { shake: [tIn + .28, .3, 14], free: 1 })
      + (t > wC - .03 && t < wZ - .05 ? ringTag('LVL 99', 842, 470, { ring: [CP[0], CP[1] - 692 * CP[2], 236], k: seg(t, wC - .03, wC + .13), t: c.T, size: 64, col: '#ff5d5d', rot: 4 }) : '')
      + (t > wZ ? stampBox('RIVAL', 800, 520, seg(t, wZ + .25, wZ + .38) * (1 - seg(t, c.d - .12, c.d)), '#ff5d5d', 84, 8) : ''); };

  // =====================================================================================================
  // FEE: the hand comes out. The scoreboard does the rest.
  const fee = c => { const t = c.t, wS = c.w('sixty'), Ls = gymL(c);
    Ls.add(G(CP[0] - 60, CP[1] + 60, 1.22, 0, chad(q => ({ ...act(q, [[0, 'smug'], [wS, 'grin', .15]]), armR: 'hip', armL: AK(q, [[0, 'hip'], [.1, 'hip'], [.34, [250, -430, 322, -404]]]), handL: 'open', chest: .6, 'armLd+r': q > .4 ? [0, 0, sin(q * 26) * 5, cos(q * 26) * 4] : [0, 0, 0, 0], look: [-10, 2] }), c)));
    return shot(c, [[0, 540, 1010, 1.12, 'eo'], [.3, 540, 990, 1.18]], Ls, { free: 1 })
      + (t > wS - .05 ? ringTag('PER HOUR', 200, 590, { ring: [174, 1200, 96], k: seg(t, wS - .05, wS + .1), t: c.T, size: 56, rot: -4 }) : ''); };

  // =====================================================================================================
  // BACKUP: Chad remembers her. The label is on the fly; then the weapon comes out from behind his back.
  const OB = [300, 1700, .95], CB = [800, 1720, 1];
  const backup = c => { const t = c.t, wR = c.w('remembers'), wF = c.w('fly.'), wS = c.w('So'), wB = c.w('brought'), wW = c.w('weapon.'), Ls = gymL(c);
    const fx = OB[0] + 168 * OB[2], fyy = OB[1] - 566 * OB[2];
    Ls.add(G(OB[0], OB[1], OB[2], 0, O5(q => ({ ...act(q, [[0, 'worried'], [wF, 'awkward', .2], [wW, 'scared', .15]]), ...A.gaze(q, [[0, [500, -700]], [wF - .1, [170, -560]], [wS, [500, -700]]]), armL: 'down', armR: 'down', ...A.leanBack(q, wW) }), c) + shFly(c.T, { arms: t > wW ? 'hips' : 'cross', shades: t > wW ? .5 : 1 })));
    const sw = seg(t, wB - .05, wB + .22);
    Ls.add(G(CB[0], CB[1], CB[2], 0, chad(q => ({ ...act(q, [[0, 'suspicious'], [wF - .1, 'scared', .15], [wS, 'determined', .2], [wB + .15, 'evil', .15]]), ...A.gaze(q, [[0, [-330, -560]], [wB + .2, 'cam'], [wW + .3, [-330, -560]]]), ...A.flinch(q, wF - .12, { dir: -1 }), armR: 'hip', armL: AK(q, [[0, 'hip'], [wS, 'hip'], [wB - .05, 'back'], [wB + .22, [236, -560, 250, -720]]]), zL: q > wS + .1 && q < wB + .02 ? 1 : 0, handL: 'fist',
      itemL: q > wB - .02 ? G(0, 0, 1, lerp(-50, 8, eo(seg(q, wB - .02, wB + .25))) + 6 * ring2(q - wB - .25, 20, 6), swatter('#ff5d5d', 0)) : '', chest: .5 * sm(q, wB, wB + .3), turn: -.3 }), c)));
    const hx = CB[0] - 250, hy = CB[1] - 720 - 330;
    return shot(c, [[0, 540, 960, 1.04], [wB, 540, 960, 1.04, 'eo'], [wB + .25, 560, 930, 1.1]], Ls, { free: 1 })
      + (t > wR && t < wS ? ringTag('BODYGUARD', 540, 790, { ring: [fx * 1.04 - 22, (fyy - 960) * 1.04 + 960, 66], k: seg(t, wR + .1, wR + .26), t: c.T, size: 54, col: '#9be564', rot: 3 }) : '')
      + (t > wW - .05 ? star4(hx + 60, hy + 60, 1.6 * bmp(t, wW - .05, wW + .45), '#fff', t * 200) + plateTag('ANTI-FLY 3000', 470, 500, 60, '#15131f', '#ff5d5d', seg(t, wW + .05, wW + .2), -4) : ''); };

  // =====================================================================================================
  // SWAT: Otis big and centred; the swatter comes in from the right edge on Chad's arm. The fly is somewhere else by then.
  const OM = [500, 1880, 1.42];                                    // Otis waist-up: head centre y 1027
  const chadArm = (gx, gy, ang, bend, col = '#ff5d5d') => L(`M1300,${f(gy + 260)} Q1120,${f(gy + 200)} ${f(gx)},${f(gy)}`, S, 132) + L(`M1300,${f(gy + 260)} Q1120,${f(gy + 200)} ${f(gx)},${f(gy)}`, '#f0b98d', 116) + G(gx, gy, 1.7, ang, swatter(col, bend)) + C(gx, gy, 62, '#f0b98d', 8) + L(`M${f(gx - 30)},${f(gy - 24)} q30,-14 56,0 M${f(gx - 34)},${f(gy + 4)} q32,-12 62,0`, '#dc9d6f', 7);
  const swat = c => { const t = c.t, wF = c.w('First'), wS = c.w('swing!'), wM = c.w('misses'), wO = c.w('Otis.'), tA = wS + .05, tHit = wO - .1, Ls = gymL(c);
    const hd = [OM[0], OM[1] - 692 * OM[2]];
    // swing one: wind up, a wide arc over his shoulder (the fly leaves first); swing two lands on his face
    const GY = -130, ang = K(t, [[0, 30], [wF, 44], [tA, 60], [tA + .12, -78, eo], [tA + .5, -70], [wM + .5, 40], [tHit - .2, 58], [tHit, -82, t2 => t2 * t2], [tHit + .5, -82], [tHit + .75, 20]]);
    const gx = K(t, [[0, 1160], [wF + .1, 1040], [tA, 1060], [tA + .12, 1250], [tA + .5, 1260], [wM + .5, 1060], [tHit, 962], [tHit + .5, 962], [tHit + .8, 1200]]), gy = GY + K(t, [[0, 1100], [tA, 980], [tA + .12, 1310], [tA + .5, 1300], [wM + .5, 1000], [tHit, 1090], [tHit + .5, 1090], [tHit + .8, 1100]]);
    const bend = K(t, [[tA, 0], [tA + .08, .9], [tA + .25, -.4], [tA + .5, 0], [tHit - .1, 0], [tHit - .03, 1], [tHit + .06, -.5], [tHit + .3, 0]]);
    const hit = t - tHit, flyP = q => q < tA - .06 ? [OM[0] + 168 * OM[2], OM[1] - 566 * OM[2]] : (u => [lerp(OM[0] + 168 * OM[2], 250, u) + sin(u * 8) * 40, lerp(OM[1] - 566 * OM[2], 520, u) - sin(u * PI) * 120])(eo(seg(q, tA - .06, tA + .3)));
    Ls.add(G(OM[0], OM[1], OM[2], 0, O5(q => ({ ...act(q, [[0, 'worried'], [wS - .1, 'scared', .12], [tA + .15, 'relieved', .2], [wM + .5, 'happy', .2], [tHit - .16, 'surprised', 'snap'], [tHit, 'pain', 'snap'], [tHit + .5, 'dizzy', .15]]), ...A.gaze(q, [[0, [600, -900]], [tA + .2, [-300, -1000]], [wM + .55, 'cam'], [tHit - .15, [500, -800]]]),
        armL: 'down', armR: q > tA - .1 && q < tA + .4 ? 'guard' : 'down', ...A.flinch(q, tA - .05, { dir: 1 }), headX: -22 * bmp(q, tHit, tHit + .2) - 10 * ring2(q - tHit, 20, 5), tilt: -9 * bmp(q, tHit, tHit + .25) + 5 * ring2(q - tHit - .1, 14, 4), 'red+h': q > tHit + .45 ? .5 : 0, sq: 1 - .05 * bmp(q, tHit, tHit + .15) }), c)));
    // the print the swatter leaves
    if (hit > .5) Ls.add(G(hd[0] + 6, hd[1] + 20, 1.7, -8, R(-62, -78, 124, 156, 22, 'none', 6, 'stroke="#e0352f" opacity=".75"') + L('M-36,-72 V72 M-12,-72 V72 M12,-72 V72 M36,-72 V72 M-56,-40 H56 M-56,-4 H56 M-56,32 H56', '#e0352f', 5, 'opacity=".6"')));
    Ls.add(t < tA - .06 ? tenantFly(...flyP(t), 2.7 * OM[2], c.T, { stand: 1, shades: 1, arms: 'cross' }) : trail(flyP, t, 2.7 * OM[2], { arms: t > tA + .35 ? 'cross' : undefined }), 'front');
    Ls.add(chadArm(gx, gy, ang, bend) + impact(hd[0] + 20, hd[1], seg(hit, 0, .28), 2.4, '#ffd23f'), 'front');
    return shot(c, [[0, 540, 960, 1]], Ls, { free: 1, shake: [tHit, .4, 26] })
      + (t > tA + .14 && t < wM + .5 ? G(0, 0, 1, 0, ono('MISS', 250, 600, 120, '#9be564', { rot: -8, sc: pop(t, tA + .14, .2) })) : '')
      + (hit > 0 && hit < .12 ? `<rect width="${W}" height="${H}" fill="#fff" opacity="${f(.6 * (1 - hit / .12))}"/>` : ''); };

  // =====================================================================================================
  // MIRROR: swing two. The fly is in front of the glass; then she is not. The bill finds its man.
  const mirror = c => { const t = c.t, wS2 = c.w('Second'), wSw = c.w('swing!'), wMi = c.w('mirror.'), wT = c.w('Three'), wG = c.w('Guess'), wP = c.w('pays?'), wTh = c.w('The', 2), wGuy = c.w('guy'), wFl = c.w('fly.'), tHit = wSw + .32, broken = t >= tHit, Ls = gymL(c, { broken });
    const CR = Ls.at.crack, hit = t - tHit, OP2 = [330, 1680, .92];
    const flyP = q => q < tHit - .12 ? [CR[0] + sin(q * 6) * 14, CR[1] + cos(q * 5) * 10] : q < wTh ? (u => [lerp(CR[0], 880, u), lerp(CR[1], 560, u) - sin(u * PI) * 60])(eo(seg(q, tHit - .12, tHit + .1)))
      : (u => [lerp(880, OP2[0] + 168 * OP2[2], u), lerp(560, OP2[1] - 566 * OP2[2], u) - sin(u * PI) * 90])(eio(seg(q, wTh, wFl - .05)));
    const landed = t > wFl - .05;
    Ls.add(G(OP2[0], OP2[1], OP2[2], 0, O5(q => ({ ...act(q, [[0, 'dizzy'], [wS2, 'worried', .15], [tHit, 'shocked', 'snap'], [wMi + .2, 'awkward', .2], [wT, 'worried', .2], [wG, 'nervous', .15], [wGuy, 'devastated', .2]]), ...A.gaze(q, [[0, [500, -900]], [tHit, [320, -900]], [wT - .05, [0, -1500]], [wG, [-400, -700]], [wP, [500, -700]], [wGuy, 'cam']]), ...A.take(q, tHit, {}), armL: q > wGuy ? 'limp' : 'down', armR: q > wGuy ? 'limp' : 'down', turn: q > tHit && q < wT ? .5 : 0, ...A.slump(q, wGuy + .1), 'red+h': .35 }), c)
      + (landed ? shFly(c.T, { arms: 'hips', sq: bmp(t, wFl - .05, wFl + .1) }) : '')));
    if (!landed) Ls.add(trail(flyP, t, 3, { arms: t > tHit + .2 ? 'cross' : undefined }), 'front');
    // the swatter leaves Chad's hand (off screen right) and spins into the glass
    const fl = seg(t, wSw - .02, tHit), sx = lerp(1250, CR[0], fl), sy = lerp(900, CR[1], fl) - sin(fl * PI) * 160;
    Ls.add(t > wS2 - .1 && t < wSw - .02 ? chadArm(lerp(1300, 1060, eo(seg(t, wS2 - .1, wS2 + .1))), 1000, lerp(20, 64, sm(t, wS2, wSw - .02)), 0) : '', 'front');
    Ls.add(t >= wSw - .02 && !broken ? G(sx, sy, 1.5, -70 - fl * 540, G(0, 170, 1, 0, swatter('#ff5d5d', 0))) : '', 'front');
    if (broken && hit < .7) Ls.add(Array.from({ length: 14 }, (_, i) => { const a = -PI + rnd(i + 3) * PI * 2, v = 500 + rnd(i + 9) * 900, x = CR[0] + cos(a) * v * hit, y = CR[1] + sin(a) * v * hit + 1500 * hit * hit; return P('M0,-26 L22,10 L-18,22Z', '#e6f6fb', 5, `transform="translate(${f(x)} ${f(y)}) rotate(${f(hit * 700 + i * 50)})" opacity="${f(1 - hit / .7)}"`); }).join('') + impact(CR[0], CR[1], seg(hit, 0, .3), 3), 'front');
    if (broken) Ls.add(G(CR[0] + 20, CR[1] + 40 + min(1, hit * 3) * 0, 1.2, 28, swatter('#ff5d5d', 0)), 'mid');
    return shot(c, [[0, 540, 960, 1]], Ls, { free: 1, shake: [tHit, .45, 24] })
      + (hit > 0 && hit < .12 ? `<rect width="${W}" height="${H}" fill="#fff" opacity="${f(.7 * (1 - hit / .12))}"/>` : '')
      + (t > wT - .05 && t < wG - .05 ? ringTag('MIRROR: $300', 330, 520, { ring: [CR[0], CR[1], 150], k: seg(t, wT - .05, wT + .12), t: c.T, size: 60, col: '#ff5d5d', rot: -4 }) : '')
      + (t > wGuy - .05 ? G(0, 0, 1, 0, arrow(700, 1000 + sin(c.T * 9) * 8, 1.15 * pop(t, wGuy - .05, .2), 180, '#ffd23f')) + plateTag('THIS GUY', 800, 860, 72, COL.yellow, S, seg(t, wGuy, wGuy + .14), 4) : ''); };

  // =====================================================================================================
  // FLYLIFT: the bodyguard disarms the trainer and presses the weapon overhead, on a burst. Then Chad sees it.
  const flylift = c => { const t = c.t, g = c.T, wTk = c.w('takes'), wSw = c.w('swatter.'), wL = c.w('lifts'), wM = c.w('More'), e = c.end, tV = e + .15, tRun = e + 1.0;
    if (t < e + .05) {
      const up = sm(t, wL - .08, wL + .16), rep = t > wL + .3 ? .12 * (1 - abs(sin((t - wL - .3) * 5))) : 0, fs = lerp(6, 11.5, sm(t, wTk, wSw)), fy = 1010 + sin(g * 5) * 8, ly = lerp(-6, -26, up - rep) * fs;
      const grab = seg(t, wTk - .05, wTk + .18), sxw = lerp(980, 540, eo(grab)), swy = fy + ly;
      const sw = G(sxw, swy, fs / 7.5, 90 * eo(grab) + (grab < 1 ? 0 : 3 * sin(g * 9)), G(0, 190, 1, 0, swatter('#ff5d5d', 0)));
      const bug = tenantFly(540, fy, fs, t, { shades: 1, arms: t > wTk ? 'reins' : 'out', still: 1, rot: 3 * sin(g * 4) });
      const tiny = t > wM - .1 ? G(150, 1885, .5 * eo(seg(t, wM - .1, wM + .1)), 0, O5(q => ({ expr: 'deadpan', ...A.gaze(q, [[0, [500, -1300]], [wM + .9, 'cam']]), armL: 'limp', armR: 'limp', 'red+h': .35 }), c)) : '';
      return burst(540, 1000, '#256b2c', '#34913d', g * 1.3) + (t > wL ? speedLines(g, '#eaffd0', 16) : '') + `<ellipse cx="540" cy="${f(fy + fs * 20)}" rx="${f(fs * 14)}" ry="26" fill="#0b0a1a" opacity=".3"/>`
        + (grab < 1 && t < wTk + .2 ? chadArm(1040 + grab * 200, 1060, -90, 0).replace(/<g[^>]*>.*?<\/g>/, '') : '') + bug + sw + tiny + (t > wL + .12 ? sparkles(g, 540, 720, 330, 6, '#f2ffd9') : '');
    }
    // back in the gym: Chad, centre frame, sees who has the swatter
    const Ls = gymL(c, { broken: 1, angle: 'floor' }), q0 = t - e, CX = 560, fp = q => { const run = seg(q, tRun, tRun + .5); return [lerp(300, 1300, run * run) + sin(q * 7) * 20, 640 + cos(q * 6) * 18]; }, p = fp(t);
    Ls.add(G(0, 1720, 1.1, 0, chad(q => ({ ...act(q, [[0, 'surprised'], [tV - .05, 'scream', 'snap']]), talk: c.say('armed'), armL: q < tRun ? 'cheek' : 'up', armR: q < tRun ? 'cheek' : 'up', handL: 'open', handR: 'open', ...A.gaze(q, [[0, [-300, -1100]]]), 'trem+f': 1, 'sweat+f': 1, hop: -30 * bmp(q, tV - .05, tV + .25), ...(q < tRun ? { x: CX / 1.1 } : A.runTo(q, tRun, tRun + .55, CX / 1.1, 1500 / 1.1, { face: 0 })) }), c)));
    Ls.add(G(p[0], p[1], 1, 0, G(46, -10, .9, -30 + 50 * sin(t * 11), G(0, 0, 1, 0, swatter('#ff5d5d', .3 * sin(t * 11)))) + tenantFly(0, 0, 4.2, t, { shades: 1, arms: 'reins' })), 'front');
    return shot(c, [[e, 540, 960, 1]], Ls, { free: 1, shake: [tV, .3, 10] }); };

  // =====================================================================================================
  // ZOE: the door, the entrance, the label. Then the question.
  const ZD = [1380, 1680, 1], OZ = [300, 1690, .95];
  const zoeIn = c => { const t = c.t, wZ = c.w('Zoe'), wW = c.w('walks'), e = c.end, tV = e + .2, Ls = gymL(c, { broken: 1, angle: 'door', door: sm(t, wZ - .3, wZ) * (1 - sm(t, e + .2, e + .6)) });
    const zx = q => lerp(1850, 1420, sm(q, wZ - .1, e + .15));
    Ls.add(G(0, ZD[1], 1, 0, zoe(q => ({ ...act(q, [[0, 'happy'], [e + .05, 'surprised', .15], [tV, 'wow', .15]]), talk: c.say('youlift'), gesture: -1, ...A.walkTo(q, wZ - .1, e + .15, 1850, 1420), ...A.gaze(q, [[0, 'cam'], [e - .1, [-700, -700]]]), armR: 'down', armL: q > tV ? 'point' : 'down', ...A.hairFlip(q, wW + .2), ...A.bounce(q, tV + .1) }), c)));
    const kx = eio(seg(t, e - .15, e + .35)), camX = lerp(1500, 1260, kx);
    Ls.add(sparkles(c.T, zx(t), 1000, 260, 6, '#fff3a6'));
    return shot(c, [[0, 1500, 960, 1.05, 'eo'], [e - .15, 1500, 960, 1.05], [e + .35, 1430, 960, 1]], Ls, { free: 1 })
      + (t > wW && t < e + .1 ? ringTag('HIS CRUSH', 250, 560, { ring: [540 + (zx(t) - CAM.at(t, [[0, 1500, 960, 1.05], [e - .15, 1500, 960, 1.05], [e + .35, 1430, 960, 1]])[0]) * 1.05, 960 + (ZD[1] - 692 - 960) * 1.05, 210], k: seg(t, wW, wW + .16), t: c.T, size: 60, col: '#ff8fc7', rot: -4 }) : ''); };

  // SAY: the narrator begs. Otis, centre frame, opens his mouth. A squeak comes out.
  const say = c => { const t = c.t, e = c.end, tE = e + .55, Ls = gymL(c, { broken: 1 });
    Ls.add(G(OM[0] + 40, OM[1] - 20, OM[2], 0, O5(q => ({ ...act(q, [[0, 'nervous'], [e - .05, 'gasp', .15], [tE - .1, 'shocked', .1], [tE + .3, 'shut', .12]]), talk: c.say('eep'), ...A.gaze(q, [[0, [600, -700]], [e, 'cam'], [e + .3, [600, -700]]]), 'sweat+s': 1, 'blush+s': 1, 'trem+s': q > e ? 1 : .3, armL: AK(q, [[0, 'down'], [e, 'down'], [e + .2, 'clasp']]), armR: AK(q, [[0, 'down'], [e + .05, 'down'], [e + .25, 'clasp']]), shrug: 12 * sm(q, e, e + .3), 'red+h': .35 }), c) + shFly(c.T, { arms: t > tE ? 'hips' : 'cross', shades: t > tE + .2 ? .5 : 1 })));
    return shot(c, [[0, 540, 960, 1, 'lin'], [c.d, 540, 950, 1.06]], Ls, { free: 1 })
      + (t > tE - .02 && t < tE + .5 ? G(0, 0, 1, 0, ono('eep', 880, 690, 84, '#fff', { rot: 10, sc: pop(t, tE - .02, .18) })) : ''); };
  // NOBODY: the bill for yesterday, on a red burst. TALK, not chosen.
  const nobody = c => { const t = c.t, g = c.T, wN = c.w('Nobody'), wT = c.w('talk.');
    return burst(540, 900, '#8f1f2c', '#b02a39', g * 1.2)
      + G(540, 520, .8 * pop(t, 0, .22) * (1 - .06 * bmp(t, wT, wT + .2)), -4, talkIcon, .95) + plateTag('TALK', 540, 530, 120, '#fff', '#8f1f2c', seg(t, .05, .2), -4) + stampBox('0 WORDS TO ZOE', 540, 742, seg(t, wT - .02, wT + .12), '#ffd23f', 60, 4).replace('rgba(255,255,255,.9)', '#15131f')
      + G(540, 1930, 1.12, 0, O5(q => ({ ...act(q, [[0, 'shut'], [wN, 'awkward', .2], [wT + .1, 'sad', .2]]), ...A.gaze(q, [[0, 'cam'], [wT, [0, -1500]], [wT + .5, 'cam']]), armL: 'limp', armR: 'limp', ...A.slump(q, wT), 'red+h': .35 }), c) + shFly(g, { arms: 'hips' })); };

  // =====================================================================================================
  // JUMP: he nods (it is all he has). Zoe takes a run-up.
  const OJ = [470, 1690, 1];
  const zoeArc = (q, t0, t1, x0) => { const u = seg(q, t0, t1); return [lerp(x0, OJ[0] - 300, u), 1690 - sin(u * PI * .62) * 760 - u * 470, 90 * eio(u)]; };
  const jump = c => { const t = c.t, wN = c.w('nods.'), wZ = c.w('Zoe...'), wJ = c.w('jumps!'), e = c.end, tC = e + .62, t0 = wJ + .02, Ls = gymL(c, { broken: 1 }), air = t >= t0;
    Ls.add(G(OJ[0], OJ[1], OJ[2], 0, presser(c, q => ({ ...act(q, [[0, 'shut'], [wN - .2, 'awkward', .15], [wZ, 'worried', .15], [wJ, 'panicked', 'snap'], [tC - .12, 'determined', .1], [tC, 'pain', 'snap']]), ...A.nod(q, wN - .28, { n: 4, per: .2, amp: 1.5 }), ...A.gaze(q, [[0, [600, -700]], [wJ + .1, [500, -1300]], [tC - .1, [0, -1500]]]), 'sweat+s': 1, 'red+h': .35, crouch: 46 * bmp(q, tC, tC + .3) + 20 * sm(q, tC + .3, tC + .5), sq: 1 - .08 * bmp(q, tC, tC + .2) }),
      q => ({ up: q < wJ ? -1.9 : lerp(-1.9, 1, sm(q, wJ, wJ + .3)) - .12 * bmp(q, tC, tC + .25), sh: q > tC ? 9 : 0, bar: 0, flyO: { arms: q > wJ ? 'salute' : 'hips' } }))));
    const zp = zoeArc(t, t0, tC, 900);
    Ls.add(air ? G(zp[0], zp[1], .86, zp[2], zoe(q => ({ ...act(q, [[0, 'ecstatic']]), armR: 'up', armL: 'out', handR: 'open', handL: 'open', look: [-8, 0] }), c))
      : G(0, 1690, .92, 0, zoe(q => ({ ...act(q, [[0, 'happy'], [wN, 'ecstatic', .2], [wZ, 'determined', .15]]), ...A.bounce(q, wN), ...(q < wZ + .05 ? { x: lerp(980, 1330, sm(q, wN + .1, wZ)) / .92 } : A.runTo(q, wZ + .05, t0 + .1, 1330 / .92, 900 / .92, { face: 0 })), turn: q < wZ ? -.4 * sm(q, 0, .2) + 1.2 * sm(q, wN + .1, wN + .3) - 1.2 * sm(q, wZ - .15, wZ) : undefined, walk: q > wN + .1 && q < wZ ? q * 12 : undefined, armL: 'down', armR: 'down' }), c)), 'front');
    Ls.add(dustPuff(OJ[0], OJ[1] + 10, seg(t, tC, tC + .4)), 'front');
    return shot(c, [[0, 600, 980, 1.06, 'eo'], [wZ, 600, 980, 1.06, 'eo'], [wJ, 560, 940, .94], [tC, 540, 900, .94]], Ls, { free: 1, shake: [tC, .3, 14], bounds: [-900, -400, 2150, 2400] }); };
  // LIFT: the result, on a gold burst. He has her. The stopwatch says for how long.
  const lift = c => { const t = c.t, g = c.T, wS = c.w('second!'), e = c.end, FY = 1700, sh = 6 + 9 * sm(t, .4, e), buck = sm(t, e + .1, e + .45);
    const o5 = presser(c, q => ({ ...act(q, [[0, 'pain'], [.25, 'manic', .15], [c.w('For'), 'proud', .2], [wS, 'ecstatic', .15], [e + .05, 'shocked', 'snap']]), 'sweat+s': 1, 'red+s': .5 + .3 * sm(q, 1, e), 'trem+s': 1, crouch: 14 + sin(q * 31) * 5, look: [0, -9], tip: .3 }), q => ({ up: 1 - .05 * bmp(q % .6, 0, .6), sh: 6 + 9 * sm(q, .4, e), bar: 0, flyO: { arms: 'salute' } }));
    const hy = FY - 936 - 18 + sin(t * 47) * sh * .5;
    return burst(540, 880, '#c98a12', '#e8a81f', g * 1.4) + speedLines(g, '#fff6c9', 14) + sparkles(g, 540, 800, 470, 8, '#fff')
      + `<ellipse cx="540" cy="${FY + 8}" rx="260" ry="34" fill="#0b0a1a" opacity=".35"/>` + G(540, FY, 1, 0, o5)
      + G(540 - 344, hy - 64, .86, 90 + 3 * sin(g * 4), zoe(q => ({ ...act(q, [[0, 'ecstatic'], [e + .05, 'surprised', .15]]), armR: 'up', armL: 'out', handR: 'open', handL: 'open', look: [-8, 0] }), c))
      + confettiBurst(t - wS - .25, 540, 700, 60, 5); };

  // STUCK: Zoe is down, the arms are not. They do not come down for anybody.
  const stuck = c => { const t = c.t, wL = c.w('lock.'), wA = c.w('Arms'), wS = c.w('Stuck.'), e = c.end, tV = e + .2, tHi = e + 1.25, Ls = gymL(c, { broken: 1 }), OSt = [440, 1690, 1];
    const pull = q => .22 * bmp(q, wA - .05, wA + .3) + .3 * bmp(q, wS - .28, wS - .02);
    Ls.add(G(OSt[0], OSt[1], OSt[2], 0, presser(c, q => ({ ...act(q, [[0, 'relieved'], [wL - .1, 'surprised', .12], [wA - .05, 'frustrated', .15], [wS, 'devastated', .15], [tV, 'awkward', .2], [tHi, 'pain', 'snap'], [tHi + .25, 'awkward', .2]]), ...A.gaze(q, [[0, 'cam'], [wL, [200, -1400]], [wA + .2, [-200, -1400]], [wS, 'cam'], [tV, [500, -700]]]), 'sweat+s': q > wA ? 1 : 0, 'red+h': .35 + .3 * pull(q), crouch: 40 * pull(q), tilt: 6 * ring2(q - tHi, 16, 5), headX: -10 * bmp(q, tHi, tHi + .2) }),
      q => ({ up: 1 - pull(q) + .1 * ring2(q - wA - .3, 26, 7) + .12 * ring2(q - wS + .02, 26, 7), sh: pull(q) > .02 ? 8 : 0, bar: 0, flyO: { arms: q > wS ? 'hips' : 'cross', shades: q > wS ? .5 : 1 } }))));
    // Zoe hops down on the right, calls it a date, high-fives the hand that cannot leave
    const zx = 930;
    Ls.add(G(0, 1690, .95, 0, zoe(q => ({ ...act(q, [[0, 'happy'], [wA, 'think', .2], [wS, 'happy', .2], [tV, 'ecstatic', .15]]), talk: c.say('tomorrow'), ...A.gaze(q, [[0, [-400, -900]], [tHi + .3, 'cam']]), ...(q < tHi + .3 ? { x: lerp(zx, zx - 60, sm(q, tHi - .35, tHi)) / .95 } : A.walkTo(q, tHi + .3, tHi + 1.1, (zx - 60) / .95, 1500 / .95, { face: 0 })),
      armR: 'down', armL: AK(q, [[0, 'down'], [tHi - .35, 'down'], [tHi - .16, [250, -420, 280, -440]], [tHi, [236, -690, 204, -900], eo], [tHi + .08, [236, -690, 204, -900]], [tHi + .34, 'down']]), handL: 'open', hop: -70 * bmp(q, 0, .3) - 80 * bmp(q, tHi - .2, tHi + .2), sq: 1 - .08 * bmp(q, .3, .5) - .08 * bmp(q, tHi - .36, tHi - .2), tip: .8 * bmp(q, tHi - .15, tHi + .2) }), c)));
    Ls.add(impact(OSt[0] + 232, OSt[1] - 936, seg(t, tHi, tHi + .25), 1.5, '#ffd23f'), 'front');
    return shot(c, [[0, 560, 940, 1]], Ls, { free: 1, shake: [wL - .03, .25, 10] })
      + (t > wL - .03 && t < wA - .1 ? G(0, 0, 1, 0, ono('CLICK', 440, 500, 110, '#ffd23f', { rot: -6, sc: pop(t, wL - .03, .2) })) : '')
      + (t > wS - .02 && t < tV + .1 ? ringTag('LOCKED', 164, 1130, { ring: [OSt[0] + 20, OSt[1] - 478 - 20, 190], k: seg(t, wS - .02, wS + .14), t: c.T, size: 64, col: '#ff5d5d', rot: 4 }) : ''); };

  // =====================================================================================================
  // THE VOTE: split screen, each side acts its option with the arms still up.
  const bigHand = (x, y, m) => G(x, y, [m, 1], 0, L('M170,-40 Q90,-60 10,-20', S, 118) + L('M170,-40 Q90,-60 10,-20', '#f0b98d', 102) + L('M176,-96 v112', '#e0352f', 26) + R(-66, -50, 132, 104, 44, '#f0b98d', 8) + L('M-40,-10 v44 M-10,-4 v44 M20,-10 v44', '#dc9d6f', 7));
  const stuckPose = (q, sh = 0) => { const p = pressPose(q, 1, sh); return { armR: p.armR, armL: p.armL, handR: 'open', handL: 'open' }; };
  const vA = lit => c => { const g = c.T, tw = lit ? sin(g * 8) : 0;
    return O5(q => ({ expr: lit ? 'panicked' : 'scared', ...stuckPose(q, lit ? 6 : 0), 'sweat+s': 1, 'trem+s': lit ? 1 : .3, look: [0, -10], tilt: 3 * tw, 'red+h': .3 }), c) + bigHand(-232, -1010 + 8 * tw, -1) + bigHand(232, -1010 - 8 * tw, 1)
      + (lit ? [-1, 1].map(m => G(m * 150, -520, 1, 0, L('M-30,-30 l18,22 l-22,10 l26,24', '#ffd23f', 10))).join('') : ''); };
  const vB = lit => c => { const g = c.T;
    return R(-230, -6, 460, 34, 16, '#b07be0', 7) + O5(q => ({ expr: lit ? 'dreamy' : 'calm', ...stuckPose(q), 'footL+y': [0, -150], 'footL+x': [70, 0], 'sweat+s': 1, 'blush+s': 1, lean: lit ? 3 * sin(q * 3) : 0, 'red+h': .2 }), c) + stink(g, 0, -540, 3, '#a6e05a', 150) + G(-250, -820, 1, 0, steamLines(g)) + G(250, -820, 1, 0, steamLines(g + .4)); };
  const steamLines = g => [0, 1].map(i => { const k = (g * .6 + i * .5) % 1; return `<path d="M${i * 44 - 22},${f(-k * 120)} q20,-20 0,-44 q-20,-22 0,-44" fill="none" stroke="#fff" stroke-width="11" stroke-linecap="round" opacity="${f(sin(k * PI) * .7)}"/>`; }).join('');
  const VS = .8, VF = 1620;                                                                       // the figures: scale and floor line (the captions run over their legs, as in the format)
  const VOTE = lit => ({ a: { word: 'CRACK', sub: 'CHAD POPS THEM BACK', draw: vA(lit === 1), s: VS }, b: { word: 'YOGA', sub: "ZOE'S CLASS. SAME HOODIE.", draw: vB(lit === 2), s: VS }, lit, footY: VF, subSize: 46, orY: 1290 });
  const choice = c => voteSplit(c, { ...VOTE(0), k: c.t / .45 }) + (c.t < .12 ? `<rect width="${W}" height="${H}" fill="#fff" opacity="${f(1 - c.t / .12)}"/>` : '');
  const optA = c => voteSplit(c, VOTE(1));
  const optB = c => voteSplit(c, VOTE(2));
  // OUTRO: both futures wait. The tenant lands on one nose with the swatter. Guess what happens to an itch.
  const outro = c => { const t = c.t, g = c.T, wNo = c.w('nose'), wI = c.w('itches.'), e = c.end, tUp = e + .5, V = VOTE(0), nx = 270, ny = VF - 640 * VS, FS = 2.3 * VS, SW = .78 * VS;
    const itch = lit => cc => O5(q => ({ ...act(q, [[0, 'worried'], [wNo, 'nervous', .15], [wI, 'frustrated', .15], [tUp, 'scared', .12]]), ...stuckPose(q, q > wI ? 5 : 0), cross: lit ? 15 * sm(q, wI - .1, wI + .1) : 0, look: lit && q > wNo ? [0, 6] : [0, -6], 'sweat+s': 1, 'red+h': .3, 'trem+s': q > wI ? .8 : 0 }), cc);
    const fp = q => { const u = eio(seg(q, wNo - .1, wI + .1)); return [lerp(-80, nx, u) + sin(u * 10) * 40 * (1 - u), lerp(700, ny - 30, u) - sin(u * PI) * 120]; }, landed = t > wI + .1, wind = eo(seg(t, tUp, tUp + .3)), smack = 0;
    const flyS = t < wNo - .1 ? '' : !landed ? trail(fp, t, FS, { arms: 'reins' }) + G(...fp(t), SW, 20, G(40, 60, 1, 0, swatter('#ff5d5d', 0))) : G(nx + 34 * VS / .6, ny - 40 * VS / .6, SW, lerp(20, -52, wind) + (wind >= 1 ? sin(g * 30) * 3 : 0), G(0, 60, 1, 0, swatter('#ff5d5d', -.3 * wind))) + tenantFly(nx, ny - 30, FS, t, { stand: 1, shades: 1, arms: 'reins', sq: bmp(t, wI + .1, wI + .22) });
    return voteSplit(c, { ...V, a: { ...V.a, draw: itch(1) }, b: { ...V.b, draw: cc => R(-230, -6, 460, 34, 16, '#b07be0', 7) + itch(0)(cc) } }) + flyS
      + (t > tUp + .3 ? G(nx + 190, ny - 330, 1.3, 0, star4(0, 0, 1.2 + .3 * sin(g * 12), '#fff', g * 200)) : '')
      + (t > e + .9 ? G(540, 1470, .62 * eo(seg(t, e + .9, e + 1.1)), 0, wordmark(0, 0, 1, { k: seg(t, e + .9, e + 1.3), t: g })) : ''); };

  // temporary stat bars under the scoreboard (ui.js hudArcade reads this)
  const bars = c => { const t = c.t;
    if (c.id === 'hook' || c.id === 'day') return [{ label: 'SWEAT / MIN', icon: 'drop', k: .78 + .16 * sin(c.T * 7), text: Math.round(180 + 19 * sin(c.T * 7)), col: '#6fd3ff', kIn: c.id === 'hook' ? seg(t, .35, .55) : 1 }];
    if (c.id === 'empty') return [{ label: 'SWEAT / MIN', icon: 'drop', k: .9 + .1 * sin(c.T * 7), text: Math.round(190 + 19 * sin(c.T * 7)), col: '#6fd3ff', kIn: 1 - seg(t, c.w('empty.') - .3, c.w('empty.') - .1) }];
    if (c.id === 'flylift' && t > c.w('lifts') && t < c.end + .05) return [{ label: 'FLY', icon: 'fly', k: eo(seg(t, c.w('lifts'), c.w('lifts') + .4)), text: 'LVL 99', col: '#9be564', kIn: seg(t, c.w('lifts'), c.w('lifts') + .15) }, { label: 'OTIS', icon: 'arm', k: .03, text: 'LVL 1', col: '#ff5d5d', kIn: seg(t, c.w('More') - .05, c.w('More') + .1) }];
    if (c.id === 'say') return [{ label: 'WORDS TO ZOE', icon: 'heart', k: 0, text: '0', col: '#ff8fc7', kIn: seg(t, .15, .3) }];
    if (c.id === 'lift') { const hold = clamp((t - .1) / (c.w('second!') + .3 - .1)); return [{ label: 'HOLD', icon: 'bolt', k: hold, text: hold.toFixed(1) + ' S', col: '#ffd23f', kIn: seg(t, .05, .2) }]; }
    return []; };

  window.ART = { hook, chose, day, empty, why, trainer, fee, backup, swat, mirror, flylift, zoe: zoeIn, say, nobody, jump, lift, stuck, choice, optA, optB, outro, $bars: bars };
})();
