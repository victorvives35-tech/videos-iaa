// Day 4 "The Lease": drawings. One function per scene id of day04.script.js; frame(t) is a pure function of time.
(() => {
  const A = ACT, PI = Math.PI, sin = Math.sin, cos = Math.cos, abs = Math.abs, max = Math.max, min = Math.min;
  const seg = (t, a, b) => clamp((t - a) / (b - a)), sm = (t, a, b) => eio(seg(t, a, b)), bmp = (t, a, b) => t <= a || t >= b ? 0 : sin(PI * (t - a) / (b - a));
  const ring2 = (d, w = 24, z = 8) => d <= 0 ? 0 : Math.exp(-d * z) * sin(d * w);                  // decaying wobble after an impact
  const spring = (d, w = 20, z = 9) => d <= 0 ? 0 : 1 - Math.exp(-d * z) * cos(d * w);             // step with overshoot and settle
  const f = v => (+v).toFixed(1);
  const full = (svg, col) => `<rect width="${W}" height="${H}" fill="${col}"/>` + svg;
  // Over-the-shoulder and insert shots crop a secondary face on purpose: a scene names those characters in `_ots` ('o' Otis, 'z' Zoe, 'c' Chad)
  // for the frames where it happens; their head then carries no data-qc="face" tag, so lint keeps checking the faces the shot is about.
  let _ots = '';
  const offQC = (s, k) => _ots.includes(k) ? s.replace(/data-qc="face"/g, 'data-ots="1"') : s;
  const zoe0 = RIG.actor(ZOE), chad0 = RIG.actor(CHAD), zoe = (fn, c) => offQC(zoe0(fn, c), 'z'), chad = (fn, c) => offQC(chad0(fn, c), 'c');
  const OT = (fn, c) => offQC(O4(RIG.merge({ stink: 0 }, fn), c), 'o');          // Otis on Day 4: short hair, white teeth, the hoodie (stink lines are drawn where the story needs them)
  const at = (p, svg, r = 0) => G(p[0], p[1], p[2] || 1, r, svg);
  const sceneT = id => TIMING.scenes.find(x => x.id === id), wAbs = (id, word, n = 1) => { const sc = sceneT(id), ws = sc.words.filter(x => String(x.w).toUpperCase().replace(/[^A-Z0-9']/g, '') === word); return ws[n - 1] ? ws[n - 1].s : sc.start; };

  // ---------------- props ----------------
  // the tenant with her dotted trail. fn(t) -> [x, y]
  const tenant = (fn, t, s = 1.8, o = {}) => { let tr = ''; if (!o.stand) for (let i = 1; i < 9; i++) { const p = fn(t - i * .045); tr += C(p[0], p[1], (5 - i * .35) * s / 1.6, '#fff', 0, `opacity="${(.7 - i * .07).toFixed(2)}"`); } const p = fn(t); return tr + tenantFly(p[0], p[1], s, t, o); };
  const stinkAt = (t, x, y, n = 3, s = 1) => G(x, y, s, 0, stink(t, 0, 0, n, '#a6e05a', 56));
  // documentary label: dotted white line + small capitals
  const docLine = (d, k) => k <= 0 ? '' : `<path d="${d}" fill="none" stroke="${S}" stroke-width="12" stroke-linecap="round" pathLength="100" stroke-dasharray="${(100 * k).toFixed(1)} 100"/><path d="${d}" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" pathLength="100" stroke-dasharray="1.2 2.2" style="clip-path:inset(0 ${(100 - 100 * k).toFixed(1)}% 0 0)"/>`;
  const docTag = (s, x, y, k, o) => k <= 0 ? '' : tag(s, x, y, TYPE.size.xs, COL.panel, '#fff', 0, .9 + .1 * eo(k), 'cap', o);
  const coin = (r = 0, sq = 1) => G(0, 0, [sq, 1], r, C(0, 0, 13, '#ffd23f', 4) + C(0, 0, 7, 'none', 3, 'stroke="#c9960c"'));
  const flagL = G(-150, -500, 1, -20, L('M0,0 V-170', S, 7) + L('M0,0 V-170', '#fff', 3) + P('M-2,-170 h-64 l12,15 l-12,15 h64Z', '#e0352f', 4) + T('HOME', -32, -146, 19, '#fff', { sw: 0 }));
  // THE TURTLE: the hood pulled shut round his nose. k 0..1
  const turtle = k => k <= .02 ? '' : `<path d="M-200,-548 Q-246,-900 0,-906 Q246,-900 200,-548 Q0,-508 -200,-548Z M0,${f(lerp(-850, -720, k))} C${f(lerp(-158, -44, k))},${f(lerp(-850, -720, k))} ${f(lerp(-158, -44, k))},${f(lerp(-540, -640, k))} 0,${f(lerp(-540, -640, k))} C${f(lerp(158, 44, k))},${f(lerp(-540, -640, k))} ${f(lerp(158, 44, k))},${f(lerp(-850, -720, k))} 0,${f(lerp(-850, -720, k))}Z" fill="#7fae5a" stroke="${S}" stroke-width="7" fill-rule="evenodd" stroke-linejoin="round" opacity="${f(clamp(k * 16))}"/>`
    + (k > .5 ? [0, 1, 2, 3, 4, 5, 6, 7].map(i => G(0, -680, 1, i * 45 + 22, L(`M0,${f(-56 - 4 * k)} v${f(-40 * k)}`, '#5f8a43', 7))).join('') : '') + L('M-190,-600 Q-216,-770 -124,-860', '#6a9a48', 9, `opacity="${f(clamp(k * 16))}"`);

  // ---------------- the split screen (the recap of yesterday and today's vote share it) ----------------
  const rays = (x, col, g) => Array.from({ length: 9 }, (_, i) => G(x, 1000, 1, i * 40 + g * 9, P('M0,0 L-110,-1700 L110,-1700Z', col, 0, 'opacity=".22"'))).join('');
  // one panel between x0 and x1: background, turning rays, the acted picture (drawn around cx), dimmed when it is not the one being explained
  const panel = (id, x0, x1, bg, ray, lit, inner, cx, g, tf = '') => x1 - x0 < 2 ? '' : `<clipPath id="vp${id}"><rect x="${f(x0)}" y="0" width="${f(x1 - x0)}" height="${H}"/></clipPath><g ${tf}><g clip-path="url(#vp${id})"><rect x="${f(x0)}" y="0" width="${f(x1 - x0)}" height="${H}" fill="${bg}"/>${rays(cx, ray, g)}`
    + `<ellipse cx="${f(cx)}" cy="1690" rx="230" ry="34" fill="#0b0a1a" opacity=".35"/>${inner}<rect x="${f(x0)}" y="0" width="${f(x1 - x0)}" height="${H}" fill="#0b0a1a" opacity="${f(.55 * (1 - lit))}"/></g></g>`;
  const zig = x => `<path d="M${f(x)},-20 L${f(x + 16)},470 L${f(x - 16)},560 L${f(x)},${H + 20}" fill="none" stroke="${S}" stroke-width="26" stroke-linejoin="round"/><path d="M${f(x)},-20 L${f(x + 16)},470 L${f(x - 16)},560 L${f(x)},${H + 20}" fill="none" stroke="#fff" stroke-width="10" stroke-linejoin="round"/>`;
  const plate = (word, x, y, col, k, lit, size = 124, rot = 0) => k <= 0 ? '' : G(x, y, k * (1 + .06 * lit), rot, R(-textW(word, size, 'cap', 3) / 2 - 44, -size * .9, textW(word, size, 'cap', 3) + 88, size * 1.36, 26, S, 0, 'transform="translate(0 10)"') + R(-textW(word, size, 'cap', 3) / 2 - 44, -size * .9, textW(word, size, 'cap', 3) + 88, size * 1.36, 26, col, 8) + T(word, 0, size * .18, size, S, { font: 'cap', sw: 0, ls: 3 }), .45 + .55 * lit);
  const orBadge = (x, y, k) => G(x, y, k, 0, C(0, 0, 58, S, 0) + C(0, 0, 50, '#17142b', 0) + C(0, 0, 50, 'none', 6, 'stroke="#ffd23f"') + T('OR', 0, 20, 52, '#fff', { font: 'cap', sw: 0 }));

  // =====================================================================================================
  // HOOK: "This is Otis." The tenant dives out of the lens, lands on his nose in sunglasses and serves him a contract.
  const BO = [500, 1640, 1], NOSE = [BO[0], BO[1] - 640];
  const bedroomL = (c, o = {}) => { const Ls = SET.bedroom(c.T, { angle: 'bed', time: 'morning', mess: 3, remote: 'bed', clock: '9:04', fg: 0, ...o });
    if (o.cat !== 0) Ls.add(G(215, 1108, .52, 0, cat(o.cat || (q => ({ expr: 'judge', loaf: 1, look: [8, -2] })), c)), 'mid'); return Ls; };
  const noseCam = k => CAM.frame(NOSE[0], NOSE[1], 2.75 * k, 880), FLYN = [NOSE[0], NOSE[1] - 44], FS = 2.9;
  // Otis with the tenant on his nose. st: { scroll: unrolled length, land: seconds since the landing }
  const nosed = (c, fn) => OT(q => ({ cross: 15, look: [0, 7], ...fn(q) }), c);
  const hook = c => { const t = c.t, tL = .3, tS = c.end - .14, k = eio(seg(t, 0, tL));
    const Ls = bedroomL(c, { cat: q => ({ expr: q > tL ? 'shock' : 'side', loaf: 1, look: [8, -4], ...A.earTwitch(q, tL, { side: 1 }) }) });
    Ls.add(at(BO, nosed(c, q => ({ ...act(q, [[0, 'surprised'], [tL, 'shocked', 'snap'], [.8, 'worried', .2]]), cross: 15 * sm(q, .05, tL), look: [10 * (1 - sm(q, 0, tL)), lerp(12, 7, sm(q, 0, tL))], headY: 14 * ring2(q - tL, 22, 7), tilt: 4 * ring2(q - tL, 18, 6), sq: 1 - .05 * bmp(q, tL, tL + .16),
      armL: AK(q, [[0, 'down'], [tL - .05, 'down'], [tL + .12, 'startle'], [.8, 'guardLow']]), armR: AK(q, [[0, 'down'], [tL - .02, 'down'], [tL + .14, 'startle'], [.85, 'guardLow']]), handL: 'open', handR: 'open', shrug: 14 * sm(q, tL, tL + .2), sweat: q > .5 ? 1 : 0, blink: 0 }))));
    // the dive: she comes from the lens, huge, and shrinks onto the nose
    const fp = q => { const u = eio(seg(q, 0, tL)); return [lerp(NOSE[0] + 150, FLYN[0], u) + sin(u * 7) * 50 * (1 - u), lerp(NOSE[1] + 190, FLYN[1], u) - sin(u * PI) * 90]; };
    const fs = lerp(8, FS, k), land = t - tL, roll = t > tS ? eo(seg(t, tS, tS + .22)) : 0;
    Ls.add((t < tL ? tenant(fp, t, fs, { shades: 1 }) : tenantFly(FLYN[0], FLYN[1] - 26 * bmp(land, .0, .18), FS, t, { stand: 1, shades: 1, arms: land > .55 ? 'out' : 'hips', sq: bmp(land, 0, .12) - .5 * bmp(land, .12, .24) }))
      + (land > 0 && land < .25 ? [0, 1, 2, 3, 4, 5].map(i => G(NOSE[0], NOSE[1] - 10, 1, -150 + i * 60, L(`M0,${f(-50 - land * 260)} v-26`, '#fff', 7, `opacity="${f(1 - land / .25)}"`))).join('') : '')
      + (land > .32 && land < .7 ? star4(FLYN[0] - 22, FLYN[1] - 12, .8 * bmp(land, .32, .7), '#fff', t * 240) : '')
      + (land > .5 ? G(FLYN[0] + 96, FLYN[1] + 8, .9, 4 * sin(t * 9), leaseScroll(170 * roll, { wave: t })) : ''), 'front');
    return shot(c, [[0, ...noseCam(.86), 'eo'], [tL, ...noseCam(1)], [tL + .12, ...noseCam(1.07), 'eo'], [c.d, ...noseCam(1.02)]], Ls, { dof: 4, shake: [tL, .3, 10], free: 1 }) + (t < tL ? speedLines(c.T, '#fff', 14).replace(/<path /g, `<path opacity="${f(.7 * (1 - k))}" `) : ''); };

  // =====================================================================================================
  // RECAP: yesterday's split screen is back for five seconds. "Day four of thirty" (the strip of thirty days), "hoodie, or fly" (each side
  // lights up on its word), "You voted fly" (HOODIE falls off the frame, FLY takes all of it and is stamped; the hat becomes sunglasses).
  const VY = { a: { word: 'HOODIE', col: '#7fd8ff' }, b: { word: 'FLY', col: '#9be564' } };
  const dayStrip = (c, k, day = 4) => k <= 0 ? '' : qc('text', G(540, 258 - (1 - eo(k)) * 40, 1, 0, qcBox(-500, -62, 1000, 124) + R(-500, -62, 1000, 124, 26, S, 0, 'transform="translate(0 8)"') + R(-500, -62, 1000, 124, 26, COL.panel, 6)
    + R(-478, -42, 236, 84, 16, COL.yellow, 5) + T('DAY ' + day, -360, 26, 66, S, { sw: 0, ls: 2 }) + T('OF 30', -222, 22, 46, '#fff', { sw: 0, anchor: 'start', ls: 2 })
    + Array.from({ length: 30 }, (_, i) => { const x = -66 + (i % 15) * 37, y = -20 + Math.floor(i / 15) * 40, on = i < day - 1, now = i === day - 1, kk = clamp((c.t - .16 - i * .018) / .12); return kk <= 0 ? '' : now ? C(x, y, 15 + 2.5 * sin(c.T * 9), COL.yellow, 4) : C(x, y, 12 * kk, on ? '#9be564' : '#47435f', on ? 3 : 0) + (on ? L(`M${x - 6},${y} l4,5 l8,-10`, S, 4) : ''); }).join(''), eo(k)), 'DAY ' + day + ' OF 30');
  const stampVoted = (x, y, k, col = '#9be564') => k <= 0 ? '' : qc('text', G(x, y, 1 + .7 * (1 - eo(k)), -7, qcBox(-380, -80, 760, 160) + R(-395, -80, 790, 160, 22, S, 0, 'transform="translate(0 10)"') + R(-395, -80, 790, 160, 22, col, 9) + R(-377, -62, 754, 124, 12, 'none', 5) + T('YOU VOTED FLY', -52, 36, 100, S, { sw: 0, ls: 3 }) + G(318, 0, 1, 0, C(0, 0, 44, S, 0) + L('M-20,0 l14,16 l28,-34', col, 13)), min(1, k * 3)), 'YOU VOTED FLY');
  const recap = c => { const t = c.t, g = c.T, wDay = c.w('Day'), wYes = c.w("Yesterday's"), wH = c.w('hoodie'), wF = c.w('fly'), wYou = c.w('You'), wV = c.w('voted'), wF2 = c.w('fly', 2), kIn = eo(t / .28);
    const litA = t < wH - .06 ? .8 : t < wF - .06 ? 1 : t < wV ? .2 : .2, litB = t < wH - .06 ? .8 : t < wF - .06 ? .2 : 1;
    const fall = max(0, t - wV), dv = lerp(540, 0, eo(seg(t, wV + .05, wV + .4))), cxB = lerp(810, 540, eo(seg(t, wV + .05, wV + .45))), st = t - wF2, won = st > 0;
    // LEFT (yesterday's promise): washed, hugging the clean hoodie. It does not happen.
    const left = G(270, 1650, 1.2, 0, O3(q => ({ stink: 0, ...act(q, [[0, 'happy'], [wH - .1, 'ecstatic', .15], [wF, 'happy', .2], [wYou + .05, 'worried', .15], [wV, 'shocked', 'snap']]), armR: q > wV ? 'startle' : 'hug', armL: q > wV ? 'startle' : 'hug', handR: 'open', handL: 'open', tilt: 5 * sin(g * 2.2), hop: -16 * abs(sin(g * 4.4)) * (q < wF ? 1 : 0),
        ...A.gaze(q, [[0, 'cam'], [wYou, [300, -700]], [wV, [0, -1300]]]) }), c)) + sparkles(g, 270, 1650 - 430, 250, 6, '#fff');
    // RIGHT: armed. The stink stays, the tenant is promoted on the stamp
    const fa = [cxB - 224, 1650 - 540], fq = q => [fa[0] + sin(q * 5) * 6, fa[1] + cos(q * 6) * 5 - 60 * bmp(q, wF2 - .02, wF2 + .3)];
    const right = G(cxB, 1650, 1.2, 0, O3(q => ({ stink: 0, ...act(q, [[0, 'calm'], [wF - .1, 'smug', .15], [wV + .1, 'surprised', .15], [wF2 + .05, 'proud', .16], [wF2 + .5, 'nervous', .2]]), armR: 'cross', armL: 'cross', chest: .6 * sm(q, wF - .1, wF + .2), tilt: -3 + 2 * sin(g * 1.8), hop: -18 * bmp(q, wF2, wF2 + .28),
        ...A.gaze(q, [[0, 'cam'], [wV, [-500, -500]], [wF2 - .1, 'cam'], [wF2 + .45, [-232, -560]]]), sweat: q > wF2 + .5 ? 1 : 0 }), c))
      + stinkAt(g, cxB - 215, 1650 - 330, 2, 1.1) + stinkAt(g + .4, cxB + 215, 1650 - 300, 2, 1.1)
      + (won ? tenant(fq, t, 3.4, { shades: 1, arms: st > .2 ? 'cross' : undefined }) + (st < .4 ? star4(fa[0], fa[1] - 10, 1.4 * bmp(st, 0, .4), '#fff', t * 300) + G(fa[0], fa[1] - 60 - st * 500, 1, st * 900, P('M-36,-42 h72 l-12,-27 h-48Z', '#2c2a3a', 6)) : '') : G(...fq(t), 3.4, 0, bigFly(0, 0, 1, t, { hat: 1 })));
    const dropTf = fall > 0 ? `transform="translate(${f(-fall * 260)} ${f(fall * fall * 5200)}) rotate(${f(-fall * 46)} 270 1500)"` : '';
    const card = panel('rb', dv, W, '#2f4a1f', '#9be564', litB, right, cxB, g) + (fall < .7 ? panel('ra', 0, 540, '#1d4f6e', '#7fd8ff', litA, left, 270, g, dropTf) : '') + (fall <= 0 ? zig(540) : '');
    const px = lerp(810, 540, eo(seg(t, wV + .05, wV + .45))), pulseB = 1 + .12 * bmp(t, wF - .05, wF + .3) + .16 * bmp(st, 0, .35);
    const plates = qc('hud', qcBox(40, 338, 1000, 250) + (fall < .7 ? `<g ${dropTf}>` + plate('HOODIE', 270, 520, VY.a.col, pop(t, .12, .28) * (1 + .12 * bmp(t, wH - .05, wH + .3)), litA, 104, -2) + '</g>' : '')
      + plate('FLY', px, 520, VY.b.col, pop(t, .2, .28) * pulseB, litB, 104, 2) + (t > wYes - .05 && fall <= 0 ? G(540, 372, pop(t, wYes - .05, .25), -1.5, R(-250, -34, 500, 66, 33, S, 0, 'transform="translate(0 6)"') + R(-250, -34, 500, 66, 33, '#fff', 6) + T("YESTERDAY'S VOTE", 0, 15, 44, S, { sw: 0, ls: 2 })) + orBadge(540, 640, pop(t, wF - .5, .25) * .8) : ''), "YESTERDAY'S VOTE: HOODIE OR FLY");
    const drop = `<g transform="translate(0 ${f(-(1 - kIn) * 500)}) rotate(${f((1 - kIn) * -5)} 540 960)">` + full(card, '#17142b') + plates + '</g>';
    return drop + dayStrip(c, seg(t, wDay - .05, wDay + .25)) + stampVoted(540, 1150, seg(st, -.02, .14)) + (won && st < .3 ? `<rect width="${W}" height="${H}" fill="#fff" opacity="${f(.5 * (1 - st / .3))}"/>` : ''); };


  // =====================================================================================================
  // LEASE: the consequence. She stays (on his nose), the contract runs out across the floor to the witness, clause one is stamped,
  // clause two takes her post on his shoulder. Then Zoe's note on the wall: NOON.
  const noteZ = G(800, 810, 1, 5, R(-92, -84, 184, 168, 6, '#fff3a6', 6) + T('DANCE', 0, -22, 44, '#e0357a', { font: 'fun', sw: 0 }) + T('NOON!', 0, 28, 44, '#27408b', { font: 'fun', sw: 0 }) + heart(52, 58, .26, '#e0357a') + L('M-70,50 q20,-14 40,0 t40,0', '#27408b', 4) + C(0, -84, 12, '#e0352f', 4));
  const pawArm = (x, y, r = 0, s = 1) => G(x, y, s, r, L('M-700,0 H-40', S, 150) + L('M-700,0 H-40', '#f6dcae', 134) + L('M-420,-66 v132 M-300,-66 v132', '#e59b4c', 30) + E(0, 0, 96, 82, '#f6dcae', 8) + [[-34, -40], [16, -52], [56, -22]].map(q => E(q[0] + 30, q[1], 22, 26, '#f6dcae', 6)).join(''));
  const penHand = (x, y, r = 0) => G(x, y, 1, r, L('M40,40 L620,330', S, 170) + L('M40,40 L620,330', '#7fae5a', 154) + C(20, 30, 86, '#f3c7a1', 8) + L('M-26,-10 q20,26 14,60 M10,-28 q22,26 16,62', '#dba77f', 7) + G(-40, 44, 1, 28, R(-12, -210, 24, 210, 10, '#3d8bf0', 6) + P('M-12,0 h24 l-12,34Z', '#2c2a3a', 5)));
  const leaseS = c => { const t = c.t, wSt = c.w('stays'), wWith = c.w('With'), wCl = c.w('Clause'), wNev = c.w('never'), wWa = c.w('washed'), wCl2 = c.w('Clause', 2), wShe = c.w('she'), wBo = c.w('bodyguard'), E0 = c.end;
    const tB = wWith - .1, tC = wCl - .14, tD = wCl2 - .14;
    if (t < tB) {                                              // still on his nose: she taps her foot until he nods
      const Ls = bedroomL(c);
      Ls.add(at(BO, nosed(c, q => ({ ...act(q, [[0, 'worried'], [wSt - .2, 'deadpan', .2], [wSt + .25, 'awkward', .2]]), armL: 'guardLow', armR: 'guardLow', handL: 'open', handR: 'open', shrug: 14 - 8 * sm(q, wSt - .2, wSt + .2), sweat: 1, ...A.nod(q, wSt - .12, { n: 2 }), look: [0, 7] }))));
      Ls.add(tenantFly(FLYN[0], FLYN[1] - 5 * abs(sin(t * 14)), FS, t, { stand: 1, shades: 1, arms: t > wSt ? 'cross' : 'out' }) + G(FLYN[0] + 96, FLYN[1] + 8, .9, 3 * sin(t * 5), leaseScroll(170, { wave: t * .3 })), 'front');
      return shot(c, [[0, ...noseCam(1.02)], [tB, ...noseCam(1.1)]], Ls, { dof: 4, free: 1 }) + recapChip(c, { day: 4, word: 'FLY', col: '#9be564', t0: .05, hold: 3.2 }); }
    if (t < tC) {                                              // "With a lease": it runs down him, across the floor, and stops under one paw
      const u = t - tB, down = eo(seg(u, 0, .28)), run = eo(seg(u, .22, .68)), rx = lerp(560, 250, run), stop = u - .68;
      const Ls = bedroomL(c, { cat: 0 });
      Ls.add(at(BO, OT(q => ({ ...act(q, [[tB, 'awkward'], [tB + .25, 'shocked', .15], [tB + .7, 'worried', .2]]), cross: 15 * (1 - sm(q, tB, tB + .2)), armL: 'guardLow', armR: 'guardLow', handL: 'open', handR: 'open', shrug: 8, ...A.gaze(q, [[tB, [0, -640]], [tB + .15, [60, -200]], [tB + .4, [-200, 40]]]), headY: 10 * sm(q, tB + .1, tB + .4) }), c)));
      Ls.add(G(120, 1720, .7, 0, cat(q => ({ expr: q > tB + .72 ? 'judge' : 'side', look: q > tB + .72 ? [0, 4] : [9, 2], paw: q > tB + .6 ? 'up' : undefined, tilt: -4 * bmp(q, tB + .6, tB + .9), ...A.earTwitch(q, tB + .3, { side: 1 }), ...A.tailFlick(q, tB + .75) }), c)), 'front');
      Ls.add((run > 0 ? P(`M${f(rx)},1668 L560,1672 L600,1720 L${f(rx - 26)},1712Z`, '#fffdf2', 6) + L(`M${f(rx + 40)},1692 H560`, '#9a94b3', 5, 'stroke-dasharray="46 22"') + G(rx - 12, 1690, 1, 0, E(0, 0, 26, 30, '#efe6c8', 6) + L(`M0,0 l${f(cos(u * 30) * 20)},${f(sin(u * 30) * 22)}`, '#c98b4a', 5)) : '')
        + G(FLYN[0] + 96, FLYN[1] + 8, .9, 0, leaseScroll(40 + 660 * down, { wave: t })) + tenantFly(FLYN[0], FLYN[1], FS, t, { stand: 1, shades: 1, arms: 'hips' })
        + (stop > 0 && stop < .2 ? star4(250, 1650, 1.2 * bmp(stop, 0, .2), '#fff', t * 300) : ''), 'front');
      return shot(c, [[tB, ...noseCam(.8), 'eo'], [tB + .3, 500, 1250, 1.25, 'eio'], [tB + .7, 400, 1330, 1.22], [tC, 395, 1335, 1.26]], Ls, { free: 1, dof: 0, shake: [tB + .68, .2, 5] }); }
    if (t < tD) {                                              // clause one, signed and witnessed
      const u = t - tC, xk = seg(t, wNev - .06, wNev + .06), sg = seg(t, wWa + .1, wWa + .42), pw = t - (wWa + .42), z = 1 + .05 * u / (tD - tC);
      const hx = lerp(700, 505, sg) + (sg >= 1 ? 500 * eo(seg(t, wWa + .46, wWa + .7)) : 0) + 500 * (1 - eo(seg(t, wWa - .2, wWa + .08))), pawIn = eo(seg(pw, -.16, 0)) * (1 - eo(seg(pw, .14, .4)));
      const paper = R(110, 150, 860, 1900, 10, '#fffdf2', 9) + L('M110,150 h860', '#efe6c8', 30) + T('CLAUSE 1', 540, 420, 96, S, { font: 'fun', sw: 0 }) + L('M250,470 H830', '#9a94b3', 8)
        + [0, 1, 2, 3, 4].map(i => { const k = ((c.T * (.5 + i * .13) + i * .37) % 1); return C(330 + i * 105, 560 - k * 90, 10 + k * 16, 'none', 5, `stroke="#7fd8ff" opacity="${f(1 - k)}"`); }).join('') + G(540 + sin(c.T * 31) * 4, 990, 1.55, 0, washer(0, 0, 1, c.T) + G(0, -150, .34, 0, P('M-128,-498 Q-158,-350 -140,-218 Q0,-182 140,-218 Q158,-350 128,-498 Q0,-548 -128,-498Z', '#7fae5a', 16) + C(52, -384, 34, '#d9632b', 10)))
        + (xk > 0 ? G(540, 780, 1 + .5 * (1 - eo(xk)), 0, L('M-250,-250 L250,250 M250,-250 L-250,250', S, 74) + L('M-250,-250 L250,250 M250,-250 L-250,250', '#e0352f', 50), xk) : '')
        + L('M200,1210 H560 M640,1210 H880', S, 7) + T('X', 214, 1196, 50, '#9a94b3', { sw: 0 })
        + (sg > 0 ? `<path d="M270,1190 q30,-80 60,-10 q30,60 60,-30 q24,-50 50,20 q20,40 60,-20" fill="none" stroke="#27408b" stroke-width="12" stroke-linecap="round" pathLength="100" stroke-dasharray="${f(sg * 100)} 100"/>` : '')
        + (pw > 0 ? G(760, 1140, 1 + .25 * (1 - eo(seg(pw, 0, .1))), -14, [[-52, -58], [0, -84], [52, -58]].map(q => E(q[0], q[1], 22, 28, '#7e4a9e', 0)).join('') + E(0, 0, 58, 46, '#7e4a9e', 0), .92) : '');
      const fy = 250 - 60 * bmp(t, wNev - .25, wNev + .1) - 9 * abs(sin(t * 13)) * (u < .9 ? 1 : 0), fxx = lerp(330, 790, eo(seg(u, 0, .9))), scr = 700 * (1 - eo(seg(u, 0, .45)));
      return full(G(540, 960 + scr, z, -2.5 + u * .6, G(-540, -960, 1, 0, [-2, -1, 0, 1, 2, 3, 4].map(i => R(-200, i * 420 - 60, 1500, 420, 0, i % 2 ? '#74492c' : '#8a5e3c', 8)).join('') + paper
          + tenantFly(fxx + 14 * sin(t * 3), fy, 5.2, t, { stand: 1, shades: 1, arms: t > wNev - .2 && t < wNev + .5 ? 'salute' : t > wWa ? 'cross' : 'out' }) + E(fxx, 322, 70, 12, 'rgba(0,0,0,.18)', 0)
          + (pawIn > 0 ? pawArm(lerp(120, 742, pawIn), 1130, 4, 1.2) : '') + (t > wWa - .25 && t < wWa + .75 ? penHand(hx, 1150 - 30 * sin(sg * PI * 3), 0) : ''))), '#74492c')
        + (xk > 0 && xk < 1 ? `<rect width="${W}" height="${H}" fill="#fff" opacity=".25"/>` : ''); }
    // clause two: her post is his shoulder. Earpiece, salute. Then the note on the wall.
    const SH = [BO[0] + 150, BO[1] - 540], fl = q => { const u = eio(seg(q, tD, tD + .4)); return [lerp(BO[0] - 80, SH[0], u) + sin(u * PI) * 60, lerp(BO[1] - 150, SH[1], u) - sin(u * PI) * 120]; }, landed = t > tD + .4, tN = E0 + .12;
    const Ls = bedroomL(c, { cat: 0 }); Ls.add(noteZ, 'bg');
    Ls.add(G(120, 1720, .7, 0, cat(q => ({ expr: q > wBo + .5 ? 'side' : 'judge', look: [9, -5], paw: q > wBo + .45 ? 'eyes' : undefined, ...A.tailFlick(q, wBo + .4) }), c).replace(/data-qc="face"/g, 'data-ots="1"')), 'front');
    Ls.add(at(BO, OT(q => ({ ...act(q, [[tD, 'worried'], [tD + .45, 'surprised', .15], [wShe, 'nervous', .2], [wBo + .1, 'proud', .2], [tN, 'shocked', .14], [tN + .3, 'panicked', .2]]), ...A.gaze(q, [[tD, [0, -300]], [tD + .3, [150, -540]], [wBo + .1, 'cam'], [tN, [330, -820]]]), turn: .25 * sm(q, tN, tN + .2),
      armR: AK(q, [[tD, 'guardLow'], [wBo - .1, 'down'], [wBo + .15, 'thumb'], [tN, 'thumb'], [tN + .2, 'startle']]), handR: q > wBo && q < tN ? 'thumb' : 'open', armL: AK(q, [[tD, 'guardLow'], [tD + .4, 'down'], [tN, 'down'], [tN + .2, 'startle']]), chest: .5 * sm(q, wBo, wBo + .3) * (1 - sm(q, tN, tN + .2)), sweat: q > tN ? 1 : 0, shrug: 12 * sm(q, tN, tN + .25),
      hop: -14 * bmp(q, tN + .02, tN + .3) }), c)));
    Ls.add((landed ? tenantFly(SH[0], SH[1] - 14 * bmp(t, wBo, wBo + .25), 2.6, t, { stand: 1, shades: 1, ear: t > wCl2 + .12, arms: t > wBo - .1 && t < wBo + .6 ? 'salute' : 'cross', sq: bmp(t, tD + .4, tD + .55) }) : tenant(fl, t, 2.6, { shades: 1 }))
      + (t > wCl2 + .12 && t < wCl2 + .4 ? star4(SH[0] + 40, SH[1] - 10, .7 * bmp(t, wCl2 + .12, wCl2 + .4), '#fff', t * 300) : '') + (t > wBo + .25 ? stinkAt(c.T, BO[0] - 70, BO[1] - 400, 2, .8) : ''), 'front');
    return shot(c, [[tD, ...CAM.med(BO, 1.16)], [wBo, ...CAM.med(BO, 1.3), 'eio'], [tN, ...CAM.med(BO, 1.33), 'eo'], [tN + .3, 640, 1010, 1.45], [c.d, 650, 1005, 1.5]], Ls, { handheld: .2, dof: 0, free: 1 }); };


  // =====================================================================================================
  // THE STUDIO: shared staging. Otis keeps to his spot, the tenant on his right shoulder; Zoe works the middle; Chad owns the piano corner.
  const OS = [700, 1660, 1], ZS = [1010, 1660, 1], CS = [330, 1660, 1.2], CF = [-200, 1660, 1.2], BEN = [1400, 1172];
  const shoulder = (p, dx = 0, dy = 0) => [p[0] + (150 + dx) * (p[2] || 1), p[1] - (548 - dy) * (p[2] || 1)];
  const guardFly = (c, p, o = {}) => { const s = shoulder(p, o.dx, o.dy); return tenantFly(s[0], s[1], o.s || 2.4, c.t, { stand: 1, shades: 1, ear: 1, arms: 'cross', ...o }); };
  const stud = (c, o = {}) => { const Ls = SET.studio(c.T, { angle: 'mirror', time: 'noon', clock: '12:00', ...o });
    if (o.biscuit !== 0) Ls.add(G(BEN[0], BEN[1], .5, 0, cat(o.biscuit || (q => ({ expr: 'judge', look: [-9, 0], loaf: 1 })), c)), 'mid'); return Ls; };
  const pen = () => G(0, 0, 1, 0, R(-7, -78, 14, 92, 6, '#ff5d9e', 5) + L('M0,14 v12', S, 5));
  const notebookH = G(0, 0, 1, 0, R(-70, -96, 140, 110, 8, '#ff8fc7', 6) + R(-58, -86, 116, 90, 4, '#fffdf6', 4) + L('M-40,-62 h80 M-40,-40 h60', '#27408b', 5));
  const studioS = c => { const t = c.t, wW = c.w('With'), wZ = c.w('Zoe'), wCr = c.w('crush'), wA = c.w('And'), wC = c.w('Chad'), wD = c.w('date'), tB = wW - .12, tR = wCr - .2, tC = wA - .12;
    if (t < tB) {                                              // the door: one stiff step inside, the fern leans away
      const x = lerp(1900, 1640, eo(seg(t, -.3, tB - .2))), P0 = [x, 1670, 1];
      const Ls = stud(c, { angle: 'door', door: .9, lean: -22 * sm(t, .25, .8), fg: 0 });
      Ls.add(at([0, 1670, 1], OT(q => ({ ...A.walkTo(q, -.3, tB - .2, 1900, 1640, { step: 130 }), ...act(q, [[0, 'nervous'], [.6, 'worried', .2], [tB - .1, 'awkward', .2]]), shrug: 16, armL: 'clasp', armR: 'clasp', ...A.gaze(q, [[0, [-500, -700]], [.5, [-300, -200]], [.9, [-700, -660]]]), sweat: 1 }), c)));
      Ls.add(guardFly(c, P0, { dx: -300, arms: 'hips' }) + stinkAt(c.T, x + 60, 1670 - 420, 2, .8), 'front');
      return shot(c, [[0, 1500, 1000, 1.02, 'eo'], [tB, 1560, 990, 1.2]], Ls, { free: 1, dof: 0 }); }
    if (t < tR) {                                              // Zoe: a turn alone in front of the mirrors, then the whole arm waves
      const tw = wZ - .25, Z0 = [540, 1660, 1], Ls = stud(c, { biscuit: 0 });
      Ls.add(at(Z0, zoe(q => ({ ...act(q, [[tB, 'calm'], [tw, 'surprised', .15], [tw + .25, 'grin', .2]]), turn: q < tw ? sin((q - tB) * 6) * .9 : .5 * sm(q, tw, tw + .2), hipX: q < tw ? 22 * sin((q - tB) * 6) : 0, tip: q < tw ? .7 : 0, hop: -12 * abs(sin((q - tB) * 6)) * (q < tw ? 1 : 0),
        armL: q < tw ? 'grand' : 'hold', itemL: q > tw ? notebookH : '', armR: q < tw ? AK(q, [[tB, 'up'], [tw, 'grand']]) : undefined, ...A.wave(q, tw + .1, { dur: 1.4, big: 1 }), ...A.bounce(q, tw + .15), ...A.gaze(q, [[tB, [0, -300]], [tw, [700, -640]]]), ...A.hairFlip(q, tw + .05) }), c)));
      return shot(c, [[tB, ...CAM.med(Z0, .95)], [tw, ...CAM.med(Z0, 1.0), 'eo'], [tw + .25, ...CAM.med(Z0, 1.14)], [tR, ...CAM.med(Z0, 1.18)]], Ls, { handheld: .2, dof: 0 }); }
    if (t < tC) {                                              // "his crush": what it does to him
      const P0 = [1560, 1670, 1], Ls = stud(c, { angle: 'door', door: .9, lean: -22, fg: 0 });
      Ls.add(at(P0, OT(q => ({ ...act(q, [[tR, 'awkward'], [tR + .12, 'love', .2]]), blush: 1, shrug: 12, tip: sm(q, tR + .1, tR + .3), hop: -14 * bmp(q, tR + .1, tR + .4), armL: 'clasp', armR: AK(q, [[tR, 'clasp'], [tR + .2, [215, -470, 190, -560]]]), handR: 'open', 'armR+w': 0, tilt: 5 * sin((q - tR) * 16) * sm(q, tR + .2, tR + .3), ...A.gaze(q, [[tR, [-700, -640]]]) }), c)));
      Ls.add(guardFly(c, P0, { arms: 'hips' }) + heart(P0[0] - 150, P0[1] - 900 - (t - tR) * 160, .5 * bmp(t, tR + .1, tC + .2), '#ff8fc7', -10), 'front');
      return shot(c, [[tR, ...CAM.cu(P0, .8)], [tC, ...CAM.cu(P0, .9)]], Ls, { handheld: .2, free: 1 }); }
    // Chad, in the window light: one kiss for the bicep, then he notices who walked in
    const P0 = [-140, 1670, 1.25], tT = wD + .15, Ls = stud(c, { angle: 'piano', biscuit: 0, fg: 0 });
    Ls.add(at(P0, chad(q => ({ ...act(q, [[tC, 'proud'], [wC + .2, 'smug', .2], [tT, 'suspicious', .18], [tT + .3, 'evil', .2]]), ...A.flex(q, tC, { hold: wD - tC }), chest: sin(q * 16) * .7, turn: lerp(-.6, .5, sm(q, tT, tT + .22)), ...A.gaze(q, [[tC, [-260, -700]], [tT, [800, -560]]]), headX: -14 * bmp(q, wC + .1, wC + .5), tilt: -10 * bmp(q, wC + .1, wC + .5) }), c)));
    Ls.add(sparkles(c.T, P0[0] - 250, P0[1] - 640, 120, 4) + (t > wC + .25 && t < wC + .6 ? heart(P0[0] - 240, P0[1] - 700 - (t - wC) * 120, .32, '#ff5d5d') : ''), 'front');
    return shot(c, [[tC, -130, 760, 1.05, 'eo'], [tC + .3, -140, 790, 1.42], [tT, -135, 785, 1.5, 'eo'], [tT + .25, -90, 780, 1.62], [c.d, -80, 780, 1.66]], Ls, { rot: -4, free: 1, dof: 0 }); };

  // =====================================================================================================
  // TEN: Chad comes for him. The tenant slides her sunglasses down. "It has sunglasses!" Ten steps, backwards, counted on the floor.
  const stepDots = (n, k = 1) => Array.from({ length: n }, (_, i) => { const x = CS[0] - 20 - i * 53; return E(x, 1700, 19, 8, i === n - 1 && k < 1 ? COL.yellow : '#fff', 4); }).join('');
  const wideCam = (k = 1) => CAM.frame(250, 1660, .84 * k, 1400);
  const bigCat = c => G(1010, 2010, 1.15, 0, cat(q => ({ expr: 'side', look: [-10, -4], life: 1, ...A.tailFlick(q, .5) }), c)).replace(/data-qc="face"/g, 'data-ots="1"');
  const tenS = c => { const t = c.t, wTen = c.w('ten'), E0 = c.end, say = c.say('shades'), t1 = c.t - say.t, tB = wTen - .06, tC = t1 - .12, tD = t1 + 1.12, tR1 = tD + .9, sd = t - (E0 + .1);
    if (t < tB) {                                              // the approach: two stomps and a knuckle crack
      const Ls = stud(c, {}), cx = lerp(-260, CS[0], seg(t, -.45, tB - .1));
      Ls.add(at([0, CS[1], CS[2]], chad(q => ({ ...A.walkTo(q, -.45, tB - .1, -260 / 1.2, CS[0] / 1.2, { step: 150 }), expr: 'evil', chest: 1, armL: 'clap', armR: 'clap', handL: 'fist', handR: 'fist', ...A.gaze(q, [[0, [600, -500]]]) }), c)), 'mid');
      Ls.add(at(OS, OT(q => ({ ...act(q, [[0, 'worried'], [.35, 'scared', .2]]), shrug: 10 + 16 * sm(q, .2, .7), sq: 1 - .05 * sm(q, .2, .7), turn: -.3, ...A.gaze(q, [[0, [-500, -700]], [.5, [-360, -900]]]), armL: 'clasp', armR: 'clasp', sweat: 1, lean: 5 * sm(q, .3, .7), headExtra: turtle(.45 * sm(q, .4, .8)) }), c)));
      Ls.add(guardFly(c, OS, { arms: 'hips' }), 'front');
      return shot(c, [[0, ...CAM.two([CS[0] - 150, CS[1], 1.1], OS, .92)], [tB, ...CAM.two(CS, OS, 1.04)]], Ls, { handheld: .3, dof: 0, shake: [c.w('within') + .05, .25, 7] }); }
    if (t < tC) {                                              // the shoulder: one leg, and the sunglasses come down
      _ots = 'oc'; const Ls = stud(c, { biscuit: 0 }), sh = shoulder(OS, 70, -40), k = 1 - .5 * eo(seg(sd, 0, .14));
      Ls.add(at(CS, chad(q => ({ expr: 'evil', chest: 1, armL: 'clap', armR: 'clap', handL: 'fist', handR: 'fist' }), c)), 'mid');
      Ls.add(at(OS, OT(q => ({ expr: 'scared', shrug: 26, turn: -.3, armL: 'clasp', armR: 'clasp', sweat: 1, lookAt: [200, -560] }), c)));
      Ls.add(tenantFly(sh[0] - 30 * eo(seg(t, tB, tB + .25)), sh[1] - 12 * bmp(t, tB, tB + .25), 2.4, t, { stand: 1, shades: k, ear: 1, arms: sd > -.25 ? 'salute' : 'hips' }) + (sd > 0 && sd < .5 ? star4(sh[0] - 48, sh[1] - 12, .5 * bmp(sd, 0, .5), '#ff5d5d', t * 300) : ''), 'front');
      return shot(c, [[tB, sh[0] - 20, sh[1] + 30, 3.4, 'eo'], [E0, sh[0] - 30, sh[1] + 6, 4.6], [E0 + .1, sh[0] - 30, sh[1] + 2, 4.7, 'eo'], [E0 + .22, sh[0] - 30, sh[1] + 2, 5.3], [tC, sh[0] - 30, sh[1] + 2, 5.4]], Ls, { dof: 4, free: 1 }); }
    if (t < tD) {                                              // Chad, baritone to soprano
      _ots = 'o'; const Ls = stud(c, { biscuit: 0 });
      Ls.add(at(CS, chad(q => ({ ...act(q, [[tC, 'shocked'], [t1, 'scream', 'snap']]), talk: say, shiver: 1.6, sweat: 1, tears: q > t1 + .5 ? 1 : 0, armL: AK(q, [[tC, 'clap'], [tC + .14, 'startle'], [t1 + .3, 'guard']]), armR: AK(q, [[tC, 'clap'], [tC + .12, 'startle'], [t1 + .35, 'guard']]), handL: 'open', handR: 'open', lean: -6 * sm(q, tC, t1 + .3), hop: -30 * bmp(q, tC, tC + .3), tip: 1, ...A.gaze(q, [[tC, [560, -420]]]), blink: 0 }), c)), 'mid');
      return shot(c, [[tC, ...CAM.cu(CS, .8), 'eo'], [tC + .2, ...CAM.cu(CS, .98)], [tD, ...CAM.cu([CS[0] - 20, CS[1], CS[2]], 1.06)]], Ls, { handheld: .5, dof: 2, shake: [t1, .5, 9], rot: 3 }); }
    // ten steps backwards, into the piano corner
    const u = seg(t, tD, tR1), n = Math.floor(u * 10.01), hit = t - tR1, Ls = stud(c, { fg: 0 });
    Ls.add(stepDots(n), 'mid');
    Ls.add(at([0, CS[1], CS[2]], chad(q => ({ ...A.runTo(q, tD, tR1, CS[0] / 1.2, CF[0] / 1.2, { turn: -.35, face: 0, step: 53 / 1.2 * 2 }), expr: q > tR1 ? 'scared' : 'scream', shiver: 1.2, sweat: 1, armL: 'guard', armR: 'guard', handL: 'open', handR: 'open', ...A.gaze(q, [[tD, [900, -400]]]), crouch: .25 * sm(q, tR1, tR1 + .2), sq: 1 - .08 * bmp(q, tR1, tR1 + .16) }), c)), 'mid');
    Ls.add(at(OS, OT(q => ({ ...act(q, [[tD, 'scared'], [tD + .3, 'surprised', .2], [tR1, 'confused', .2]]), shrug: 26 - 20 * sm(q, tD + .1, tD + .6), turn: -.3, armL: 'clasp', armR: 'clasp', headExtra: turtle(.45 * (1 - sm(q, tD + .1, tD + .5))), ...A.gaze(q, [[tD, [-500, -700]], [tR1, [-900, -600]]]) }), c)));
    Ls.add(guardFly(c, OS, { shades: .5, arms: 'hips', dx: -30 }) + (hit > 0 && hit < .3 ? [-1, 1].map(m => E(CF[0] - 60 + m * (80 + hit * 400), 1660, 40, 22, '#e9dcc0', 0, `opacity="${f(1 - hit / .3)}"`)).join('') : ''), 'front');
    return shot(c, [[tD, ...CAM.two(CS, OS, 1.0), 'eio'], [tR1, ...wideCam()], [c.d, ...wideCam(1.03)]], Ls, { free: 1, dof: 0, shake: [tR1, .35, 12], near: bigCat(c) }); };

  // WORKS: the measurement, then the smallest fist pump in the world
  const worksS = c => { const t = c.t, wW = c.w('works'), tB = wW + .06;
    if (t < tB) { const Ls = stud(c, { fg: 0 }), k = seg(t, .05, .4);
      Ls.add(stepDots(10), 'mid');
      Ls.add(at(CF, chad(q => ({ expr: 'scared', shiver: 1.2, sweat: 1, armL: 'guard', armR: 'guard', handL: 'open', handR: 'open', crouch: .25, turn: .35, lookAt: [900, -400] }), c)), 'mid');
      Ls.add(at(OS, OT(q => ({ ...act(q, [[0, 'confused'], [.3, 'surprised', .2]]), turn: -.3, armL: 'clasp', armR: 'clasp', shrug: 6, ...A.gaze(q, [[0, [-900, -600]], [.35, [150, -548]]]) }), c)));
      Ls.add(guardFly(c, OS, { shades: 1 - .5 * (1 - sm(t, .1, .3)), arms: 'cross', dx: -30 }) + docLine(`M${CF[0] + 150},1330 H${OS[0] - 130}`, k), 'front');
      return shot(c, [[0, ...wideCam(1.03)], [tB, ...wideCam(1.07)]], Ls, { free: 1, dof: 0, near: bigCat(c) }) + docTag('SAFE DISTANCE: 10 STEPS', 540, 1040, seg(t, .15, .4)); }
    const Ls = stud(c, { biscuit: 0 });
    Ls.add(at(OS, OT(q => ({ ...act(q, [[tB, 'wow'], [tB + .35, 'proud', .2]]), turn: .2, ...A.gaze(q, [[tB, [150, -548]], [tB + .5, 'cam']]), armL: AK(q, [[tB, 'clasp'], [tB + .14, 'fist'], [tB + .28, 'fistLow'], [tB + .42, 'fist'], [tB + .6, 'fistLow']]), armR: AK(q, [[tB, 'clasp'], [tB + .16, 'fist'], [tB + .3, 'fistLow'], [tB + .44, 'fist'], [tB + .62, 'fistLow']]), handL: 'fist', handR: 'fist', tip: 1, hop: -16 * abs(sin((q - tB) * 11)) * (1 - sm(q, tB + .5, tB + .7)), chest: .6 }), c)));
    Ls.add(guardFly(c, OS, { arms: t > tB + .3 ? 'salute' : 'cross', s: 2.6 }) + (t > tB + .3 && t < tB + .7 ? star4(shoulder(OS)[0] - 20, shoulder(OS)[1] - 14, .6 * bmp(t, tB + .3, tB + .7), '#fff', t * 300) : ''), 'front');
    return shot(c, [[tB, ...CAM.cu([OS[0] + 40, OS[1], 1], .72)], [c.d, ...CAM.cu([OS[0] + 40, OS[1], 1], .8)]], Ls, { handheld: .2 }); };


  // =====================================================================================================
  // BITE: the bodyguard works on everyone. Zoe steps in for the first hold, breathes in, and is polite about it.
  const sniffs = (x, y, d) => d > 0 && d < .3 ? [0, 1, 2].map(i => L(`M${f(x - 40 - i * 16 - d * 60)},${f(y - 14 + i * 14)} h-22`, S, 6, `opacity="${f(1 - d / .3)}"`)).join('') : '';
  const biteS = c => { const t = c.t, wL = c.w('little'), wW = c.w('well'), wN = c.w('Nobody'), wH = c.w('hoodie'), E0 = c.end, say = c.say('planb'), t1 = c.t - say.t, tB = wN - .12, tC = E0 + .12, tS = wL + .1, tF = tS + .22;
    if (t < tB) { const Ls = stud(c, {}), zx = q => q < tF + .2 ? lerp(1400, 1000, eo(seg(q, -.2, .42))) : lerp(1000, 1130, sm(q, tF + .2, tB));
      Ls.add(at(OS, OT(q => ({ ...act(q, [[0, 'proud'], [.2, 'love', .2], [tF, 'worried', .15], [tF + .3, 'devastated', .2]]), turn: .3, blush: q < tF ? 1 : 0, ...A.gaze(q, [[0, 'cam'], [.15, [330, -640]], [tF + .25, [60, -380]]]), armL: 'clasp', armR: AK(q, [[0, 'fistLow'], [.3, 'present'], [tF + .1, 'clasp']]), handR: 'open', chest: .5 * (1 - sm(q, tF, tF + .2)), shrug: 16 * sm(q, tF, tF + .3), tip: (1 - sm(q, tF, tF + .2)) * .5 }), c)));
      Ls.add(G(zx(t), ZS[1], 1, 0, zoe(q => ({ walk: q < .42 ? (q + .2) * 10 : q > tF + .2 && q < tB ? (q - tF) * 9 : undefined, wk: q < .42 ? 1 - sm(q, .3, .42) : .7, ...act(q, [[0, 'grin'], [tS, 'think', .12], [tF, 'disgusted', .1], [tF + .26, 'awkward', .16]]), turn: -.4, ...A.gaze(q, [[0, [-330, -640]], [tF, [-200, -420]], [tF + .3, [-330, -640]]]),
        armL: AK(q, [[0, 'up'], [.4, 'grand'], [tF, 'grand'], [tF + .12, 'guard'], [tF + .4, 'hold']]), armR: AK(q, [[0, 'out'], [.4, 'present'], [tF, 'present'], [tF + .14, 'stop'], [tF + .5, 'hold']]), handL: 'open', handR: 'open', lean: -6 * sm(q, .3, tS) + 12 * sm(q, tF, tF + .15), headY: -8 * bmp(q, tS, tS + .2), ...A.hairFlip(q, .3) }), c)));
      Ls.add(guardFly(c, OS, { arms: t > tF ? 'hips' : 'salute' }) + sniffs(zx(t) - 120, ZS[1] - 640, t - tS) + (t > tS - .2 ? stinkAt(c.T, OS[0] + 130, OS[1] - 560, 2, .9) : ''), 'front');
      return shot(c, [[0, ...CAM.two(OS, [1030, 1660, 1], 1.02)], [tS, ...CAM.two(OS, [960, 1660, 1], 1.14), 'eo'], [tB, ...CAM.two(OS, [1100, 1660, 1], 1.02)]], Ls, { handheld: .25, dof: 0, free: 1 }); }
    if (t < tC) {                                              // the bill. Mister Biscuit takes precautions, the fern does not make it
      const Ls = stud(c, { angle: 'door', biscuit: 0, wilt: sm(t, tB, wH), lean: 18, plantX: 1570, fg: 0 });
      Ls.add(G(BEN[0], BEN[1], .62, 0, cat(q => ({ expr: q > wN + .12 ? 'judge' : 'side', look: q > wN + .12 ? [0, 3] : [-10, 0], pin: q > wN + .02, tilt: 5 * bmp(q, wN, wN + .25), hop: -8 * bmp(q, wN, wN + .2), ...A.earTwitch(q, tB + .05, { side: -1 }), ...A.slowBlink(q, wH + .1), ...A.tailFlick(q, E0 - .05) }), c)), 'mid');
      Ls.add([0, 1, 2].map(i => { const k = ((c.T * .7 + i / 3) % 1); return G(lerp(1040, 1330, k), 1010 - sin(k * PI) * 50 - i * 34, .5 + k * .3, 0, `<path d="M0,0 q22,-22 0,-44 q-22,-22 0,-44" fill="none" stroke="#a6e05a" stroke-width="12" stroke-linecap="round" opacity="${f(sin(k * PI) * .9)}"/>`); }).join(''), 'front');
      const pk = spring(t - (wN - .04), 18, 7) * (t > wN - .04 ? 1 : 0), xk = seg(t, wH + .02, wH + .14), xd = t - (wH + .02);      // yesterday's losing plate comes back to be struck out
      return shot(c, [[tB, 1400, 1000, 1.7, 'eo'], [wN + .15, 1410, 985, 2.05], [tC, 1420, 980, 2.2]], Ls, { free: 1, dof: 2, handheld: .15, shake: [wH + .1, .2, 6] })
        + (pk > 0 ? qc('text', G(540, 470 - (1 - min(1, pk)) * 600, 1, -5 + 3 * ring2(xd, 24, 7), qcBox(-330, -120, 660, 220) + plate('HOODIE', 0, 0, VY.a.col, 1, 1, 150, 0)
          + (xk > 0 ? G(0, -20, 1 + .6 * (1 - eo(xk)), 0, L('M-330,-70 L330,70', S, 44) + L('M-330,-70 L330,70', '#e0352f', 26), min(1, xk * 2)) : '')), 'HOODIE') : ''); }
    // Zoe thinks. Zoe has it.
    const Z1 = [1130, 1660, 1], go = c.d - .36, Ls = stud(c, { biscuit: 0 });
    Ls.add(G(lerp(Z1[0], 1900, eio(seg(t, go, go + .45))), Z1[1], 1, 0, zoe(q => ({ run: q > go ? (q - go) * 22 : undefined, wk: q > go ? 1 : 0, ...act(q, [[tC, 'think'], [t1 - .08, 'wow', .15], [t1 + .7, 'determined', .2]]), talk: say, turn: lerp(-.3, .8, sm(q, go - .1, go + .1)), tilt: 6 * (1 - sm(q, t1 - .1, t1)), ...A.gaze(q, [[tC, [-200, -1000]], [t1 - .1, [-430, -640]], [go, [600, -600]]]),
      armL: AK(q, [[tC, 'chin'], [t1 - .1, 'chin'], [t1 + .08, 'up']]), handL: q > t1 - .05 ? 'point' : 'fist', armR: 'hip', hop: -26 * bmp(q, t1 - .05, t1 + .25), tip: bmp(q, t1 - .05, t1 + .3), ...A.hairFlip(q, go - .1) }), c)));
    Ls.add((t > t1 - .05 && t < t1 + .5 ? star4(Z1[0] + 40, Z1[1] - 1010, 1.2 * bmp(t, t1 - .05, t1 + .5), COL.yellow, t * 200) : ''), 'front');
    return shot(c, [[tC, ...CAM.med(Z1, 1.0)], [t1, ...CAM.med(Z1, 1.08), 'eo'], [go, ...CAM.med(Z1, 1.14)], [c.d, ...CAM.med([Z1[0] + 60, Z1[1], 1], 1.14)]], Ls, { handheld: .2, dof: 0 }); };

  // =====================================================================================================
  // THE DANCE FLOOR: Otis left, Zoe right, one broom between them. Everything that holds the broom is computed from the same numbers.
  const OD = [250, 1660, .92], ZD = [850, 1660, .92], W0 = () => sceneT('freeze').start - .15, BP = 60 / 168;       // the tape starts 0.15 s before `freeze`; 168 bpm, bar = 3 beats
  const beat = g => (g - W0()) / BP, bar = g => beat(g) / 3;
  const rise = g => { const b = ((beat(g) % 3) + 3) % 3; return b < 1 ? sin(b * PI) * -1 : sin((b - 1) / 2 * PI) * .8; };   // down on one, up on two-three
  // the broom from his hands (a) to her hand (b); the brush is at her end
  const broomAB = (a, b) => { const an = Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / PI, d = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return G(a[0], a[1], 1, an, L(`M-40,0 H${f(d + 20)}`, S, 26) + L(`M-40,0 H${f(d + 20)}`, '#c98b4a', 14) + G(d - 110, 0, 1, 0, R(-74, -4, 148, 34, 8, '#e0352f', 7) + P('M-74,30 h148 l18,104 h-184Z', '#ffd23f', 7) + L('M-40,44 v84 M0,44 v84 M40,44 v84', '#c9952a', 5))); };
  const handO = (dx = 0, dy = 0) => [OD[0] + 168 * OD[2] + dx, OD[1] - 425 * OD[2] + dy], handZ = (dx = 0, dy = 0) => [ZD[0] - 172 * ZD[2] + dx, ZD[1] - 430 * ZD[2] + dy];
  const holdO = { armR: RIG.reach(168, -425, 1), armL: RIG.reach(120, -405, -1), handR: 'fist', handL: 'fist' }, holdZ = { armL: RIG.reach(-172, -430, -1), handL: 'fist' };
  const twoD = (k = 1) => CAM.frame(550, 1150, 1.14 * k, 960);
  const playBox = (c, on) => G(1190, 1122, 1, 0, SET.boombox(c.T, on));

  // BROOM: plan B arrives like a lance. One broom of distance; Mister Biscuit starts the tape.
  const broomS = c => { const t = c.t, wR = c.w('rehearse'), wBr = c.w('broom'), E0 = c.end, tC = E0 + .06, tP = E0 + .28;
    if (t < tC) { const zin = eo(seg(t, -.1, wR)), zx = lerp(700, 0, zin), take = sm(t, wR - .08, wR + .12), a = take > .5 ? handO() : [handZ(zx)[0] - 420, handZ()[1] + 10], b = handZ(zx), Ls = stud(c, { boombox: 0 });
      Ls.add(playBox(c, 0), 'mid');
      Ls.add(at(OD, OT(q => ({ ...act(q, [[0, 'devastated'], [.25, 'surprised', .15], [wR + .15, 'confused', .2], [wBr, 'awkward', .2]]), turn: .3, ...A.gaze(q, [[0, [60, -380]], [.2, [600, -500]], [wR + .2, [300, -430]], [wBr, [600, -640]]]), ...(take > .5 ? holdO : { armR: AK(q, [[0, 'clasp'], [wR - .15, 'reach']]), armL: 'clasp', handR: 'open' }), shrug: 10, ...A.flinch(q, .28, { dir: 1 }) }), c)));
      Ls.add(G(ZD[0] + zx, ZD[1], ZD[2], 0, zoe(q => ({ walk: q < wR ? q * 11 : undefined, wk: 1 - sm(q, wR - .15, wR), ...act(q, [[0, 'determined'], [wR + .1, 'grin', .2]]), turn: -.4, ...holdZ, armR: AK(q, [[0, 'hip'], [wBr - .1, 'hip'], [wBr + .1, 'present']]), handR: 'open', ...A.gaze(q, [[0, [-560, -640]]]), ...A.bounce(q, wR + .15), ...A.nod(q, wBr + .1, { n: 1 }) }), c)));
      Ls.add(broomAB(a, b) + guardFly(c, OD, { s: 2.2, arms: 'hips' }) + docLine(`M${f(handO()[0])},1010 H${f(handZ()[0])}`, seg(t, wBr - .15, wBr + .15)), 'front');
      return shot(c, [[0, ...twoD(.96), 'eo'], [wR, ...twoD(1.0)], [tC, ...twoD(1.05)]], Ls, { dof: 0, handheld: .2 }) + docTag('SAFE DISTANCE: 1 BROOM', 540, 386, seg(t, wBr - .05, wBr + .2)); }
    // THE PAW: play
    const Ls = stud(c, { angle: 'door', boombox: 0, biscuit: 0, music: t > tP ? 1 : 0, wilt: 1, lean: 18, plantX: 1570, fg: 0 }), pr = eo(seg(t, tC, tP)) * (1 - .5 * sm(t, tP + .05, tP + .25));
    Ls.add(playBox(c, t > tP ? 1 : 0), 'mid');
    Ls.add(`<g transform="translate(1385 1172) scale(-.62 .62)">` + cat(q => ({ expr: q > tP + .1 ? 'smug' : 'side', look: [8, 8], paw: 'up', pin: 1, tilt: -4 - 14 * pr, hop: 10 * pr, ...A.earTwitch(q, tP + .05, { side: 1 }), ...A.tailFlick(q, tP + .1) }), c) + '</g>', 'front');
    Ls.add(t > tP && t < tP + .25 ? [0, 1, 2, 3, 4].map(i => G(1215, 1000, 1, -100 + i * 50, L(`M0,${f(-30 - (t - tP) * 200)} v-22`, S, 6))).join('') : '', 'front');
    return shot(c, [[tC, 1250, 1040, 2.0, 'eo'], [tP, 1240, 1040, 2.3], [tP + .08, 1240, 1046, 2.42, 'eo'], [c.d, 1240, 1040, 2.35]], Ls, { free: 1, dof: 2, shake: [tP, .2, 5] }); };

  // =====================================================================================================
  // FREEZE: the tape plays. She sways on the beat; he is a statue with knees. "Rob says you lead!" He leads: two hops.
  const kneesO = (q, k = 1) => ({ 'footL+k': [-6 * sin(q * 38) * k, 0], 'footR+k': [-6 * sin(q * 38 + 1) * k, 0], hipX: 4 * sin(q * 38) * k, shiver: 1.2 * k });
  const swayZ = (g, k = 1) => ({ hipX: 20 * sin(bar(g) * PI) * k, tilt: 5 * sin(bar(g) * PI) * k, hop: 9 * rise(g) * k, armR: [215 + 14 * sin(beat(g) * PI), -500, 250, -640 + 26 * abs(sin(beat(g) * PI))], handR: 'point' });
  const freezeS = c => { const t = c.t, g = c.T, S0 = c.T - c.t, wP = c.w('problem'), wZ = c.w('Zoe'), wO = c.w('Otis'), wD = c.w('dance'), E0 = c.end, say = c.say('lead'), t1 = c.t - say.t, tB = wZ - .1, tC = t1 - .12, tD = t1 + 1.45, h1 = tD + .12, h2 = tD + .38;
    const hop = q => 60 * (bmp(q, h1, h1 + .22) + bmp(q, h2, h2 + .22)), ox = q => 34 * (sm(q, h1, h1 + .22) + sm(q, h2, h2 + .22));
    _ots = t >= tB && t < tC ? 'z' : t >= tC && t < tD ? 'o' : t >= tD ? 'z' : '';
    const Ls = stud(c, { music: 1, boombox: 1, fog: .5 * sm(t, 0, 3), fogX: 300 });
    Ls.add(G(OD[0] + ox(t), OD[1], OD[2], 0, OT(q => ({ ...act(q, [[0, 'awkward'], [wP - .1, 'scared', .2], [wO, 'panicked', .2], [tC, 'worried', .2], [tD, 'determined', .15], [h2 + .25, 'awkward', .2]]), turn: .3, ...holdO, sweat: 1, shrug: 18, blink: 0, ...kneesO(q, q < tD ? 1 : 0), hop: -hop(q), tip: hop(q) > 5 ? 1 : 0, sq: 1 - .06 * (bmp(q, h1 - .1, h1) + bmp(q, h1 + .22, h1 + .32) + bmp(q, h2 + .22, h2 + .32)),
      ...A.gaze(q, [[0, [600, -640]], [wP, [-300, -500]], [wP + .35, [700, -300]], [wZ, [600, -640]], [wO + .1, 'cam'], [tC, [600, -640]], [tD, [0, 0]]]) }), c)));
    Ls.add(at(ZD, zoe(q => ({ ...act(q, [[0, 'happy'], [wO, 'grin', .2], [tC, 'smug', .15], [t1 + .9, 'laugh', .2], [tD, 'surprised', .18]]), talk: say, turn: -.4, ...holdZ, ...swayZ(q + S0, q < tC ? 1 : .4), ...(q > tC ? { armR: AK(q, [[tC, [215, -500, 250, -640]], [t1 + .5, RIG.reach(-150, -560, 1)], [tD, 'hip']]) } : {}), ...A.gaze(q, [[0, [-560, -640]]]), ...A.hairFlip(q, t1 + .1), ...A.leanIn(q, t1 + .3, { dir: -1, hold: .8 }) }), c)));
    Ls.add(broomAB(handO(ox(t), -hop(t) * OD[2]), handZ(swayZ(g, t < tC ? 1 : .4).hipX * .5, 0)) + tenantFly(shoulder(OD)[0] + ox(t), shoulder(OD)[1] - hop(t), 2.2, t, { stand: 1, shades: 1, ear: 1, arms: t > wO && t < tC ? 'hips' : 'cross' })
      + (hop(t) > 0 ? '' : '') + [h1 + .22, h2 + .22].map(h => t > h && t < h + .2 ? [-1, 1].map(m => E(OD[0] + ox(t) + m * (70 + (t - h) * 300), 1662, 30, 14, '#e9dcc0', 0, `opacity="${f(1 - (t - h) / .2)}"`)).join('') : '').join(''), 'front');
    const keys = t < tB ? [[0, ...twoD(1.0)], [tB, ...twoD(1.05)]] : t < tC ? [[tB, ...CAM.cu(OD, .7), 'eo'], [wO, ...CAM.cu(OD, .82)], [wD, ...CAM.cu(OD, .98), 'eo'], [tC, ...CAM.cu(OD, 1.04)]] : t < tD ? [[tC, ...CAM.cu(ZD, .78)], [tD, ...CAM.cu(ZD, .9)]] : [[tD, ...CAM.full([OD[0] + 110, OD[1], OD[2]], 1.02)], [c.d, ...CAM.full([OD[0] + 130, OD[1], OD[2]], 1.06)]];
    return shot(c, keys, Ls, { handheld: t >= tB && t < tC ? .5 : .2, dof: t >= tB && t < tD ? 2 : 0, shake: t >= tD ? [h1 + .22, .15, 5] : 0 }); };

  // =====================================================================================================
  // EXTRA: he asks the tenant. She checks the lease. Security, yes. Dancing: one leg out. Yesterday's coin changes hands.
  const extraS = c => { const t = c.t, wS = c.w('security'), wD = c.w('Dancing'), wE = c.w('extra'), E0 = c.end, tP = E0 + .05, tK = E0 + .5, tU = E0 + .8, sh = shoulder(OD, 60, -30), up = eo(seg(t, tU, tU + .3));
    const Ls = stud(c, { music: 1, biscuit: 0, fog: .5, fogX: 300 });
    Ls.add(at(OD, OT(q => ({ ...act(q, [[0, 'pleading'], [wS, 'worried', .2], [wD + .2, 'deadpan', .2], [tK - .1, 'awkward', .2], [tU + .1, 'surprised', .15]]), turn: .45, sweat: q < wD ? 1 : 0, talk: q < wS - .2 ? .5 + .5 * sin(q * 26) : 0, ...A.gaze(q, [[0, [220, -560]], [tU, [220, -560]], [tU + .15, [120, -1100]]]),
      armL: AK(q, [[0, 'pray'], [wD, 'pray'], [wD + .3, 'down']]), armR: AK(q, [[0, 'pray'], [wD + .1, 'pray'], [tP, 'pocket'], [tP + .3, 'pocket'], [tK - .05, RIG.reach(190, -590, 1)], [tK + .25, RIG.reach(190, -590, 1)], [tU + .2, 'down']]), handR: q > tP + .25 && q < tK + .1 ? 'pinch' : 'open', shrug: 10, headY: 6 * bmp(q, tP, tP + .3) }), c)));
    const cy = t < tK ? OD[1] - 590 * OD[2] - 16 : sh[1] - 20, cxx = t < tK ? OD[0] + 190 * OD[2] : sh[0] + 34;
    Ls.add(tenantFly(sh[0], sh[1] - 240 * up - 7 * abs(sin(t * 12)) * (t > wD && t < tK ? 1 : 0), 2.5, t, { stand: up < .1, shades: 1, ear: 1, arms: t < wS - .15 ? 'hips' : t < wS + .5 ? 'salute' : t < tK ? 'out' : up > .1 ? 'reins' : 'cross' })
      + (t < wD + .1 ? G(sh[0] - 58, sh[1] - 30, .5, -6 + 3 * sin(t * 8), leaseScroll(120 * eo(seg(t, .1, .35)) * (1 - seg(t, wD - .15, wD + .1)), { wave: t })) : '')
      + (t > tP + .28 && t < tU ? G(cxx, cy - 30 * bmp(t, tK - .05, tK + .2), 1.25, 0, coin(0, t < tK ? abs(cos(t * 16)) : 1)) : '') + (t > tK && t < tK + .3 ? star4(cxx, cy, 1 * bmp(t, tK, tK + .3), COL.yellow, t * 300) : ''), 'front');
    const tI = wD - .14, tJ = tP - .08, wCo = c.w('costs');
    if (t >= tI && t < tJ) {                                   // INSERT: the small print. Security: included. Dancing: one coin.
      const u = t - tI, hopT = wD - .02, hk = eio(seg(t, hopT, hopT + .3)), fx = lerp(860, 545, hk), fy = lerp(236, 1085, hk) - 170 * sin(hk * PI), ck = spring(t - wE, 20, 7) * (t > wE ? 1 : 0), ak = seg(t, wCo, wCo + .18);
      const shield = G(330, 760, 1, 0, P('M0,-120 L100,-84 V10 Q100,96 0,134 Q-100,96 -100,10 V-84Z', '#9be564', 10) + P('M0,-84 L66,-60 V8 Q66,70 0,98Z', '#7fc54a', 0));
      const tick = G(720, 770, pop(t, tI + .12, .25), 0, C(0, 0, 84, '#9be564', 9) + L('M-38,0 l26,30 l54,-64', S, 20));
      const note = G(330, 1120, pop(t, wD + .1, .25), 6 * sin(c.T * 7), E(-46, 60, 44, 34, '#ff5d9e', 9) + E(74, 36, 44, 34, '#ff5d9e', 9) + L('M-6,58 V-96 L114,-122 V34', S, 26) + L('M-6,58 V-96 L114,-122 V34', '#ff5d9e', 10));
      const arrow = ak > 0 ? G(0, 0, 1, 0, L(`M452,1120 H${f(452 + 150 * ak)}`, S, 18) + (ak >= 1 ? P('M598,1086 l44,34 l-44,34Z', S, 0) : '')) : '';
      const bigCoin = ck > 0 ? G(760, 1120, min(1.25, ck), 0, C(0, 0, 100, S, 0, 'transform="translate(0 10)"') + C(0, 0, 100, '#ffd23f', 10) + C(0, 0, 70, 'none', 8, 'stroke="#c9960c"') + T('1', 0, 40, 110, '#c9960c', { font: 'fun', sw: 0 })) + star4(850, 1030, 1.1 * bmp(t, wE, wE + .4), '#fff', t * 300) : '';
      const paper = R(110, 150, 860, 1900, 10, '#fffdf2', 9) + L('M110,150 h860', '#efe6c8', 30) + T('CLAUSE 2', 540, 420, 96, S, { font: 'fun', sw: 0 }) + L('M250,470 H830', '#9a94b3', 8) + shield + L('M470,770 H600', '#9a94b3', 10, 'stroke-dasharray="20 16"') + tick + L('M200,950 H880', '#e3dcc4', 6) + note + arrow + bigCoin;
      return full(G(540, 960, 1.02 + .04 * u, 2 - u * .7, G(-540, -960, 1, 0, [-2, -1, 0, 1, 2, 3, 4].map(i => R(-200, i * 420 - 60, 1500, 420, 0, i % 2 ? '#e6b98a' : '#dba970', 8)).join('') + paper
        + E(fx, fy + 72, 70 * (1 - .5 * sin(hk * PI)), 12, 'rgba(0,0,0,.18)', 0) + tenantFly(fx, fy - 9 * abs(sin(t * 13)) * (hk >= 1 && ck < .5 ? 1 : 0), 5.2, t, { stand: 1, shades: 1, ear: 1, arms: hk <= 0 ? 'salute' : hk < 1 ? 'hips' : 'out', sq: .4 * bmp(t, hopT + .3, hopT + .45) }))), '#dba970')
        + (ck > 0 && t < wE + .12 ? `<rect width="${W}" height="${H}" fill="#fff" opacity=".22"/>` : ''); }
    const FC = [OD[0] + 95, OD[1] - 610 * OD[2]];                 // both faces in frame: his, and hers on his shoulder
    return shot(c, t < tI ? [[0, FC[0], FC[1], 1.8, 'eo'], [tI, FC[0] + 10, FC[1], 2.0]] : [[tJ, FC[0] + 10, FC[1] - 10, 1.95], [tK, FC[0] + 20, FC[1] - 20, 2.1, 'eo'], [tU + .3, sh[0] - 90, sh[1] - 190, 1.9], [c.d, sh[0] - 90, sh[1] - 200, 1.86]], Ls, { handheld: .25, dof: 2, free: 1 }); };


  // =====================================================================================================
  // DANCE: one coin later. She hovers over his head, drops four strings and leads; his body waltzes, his face does not know how.
  const strings = (F, pts, k = 1) => pts.map(q => L(`M${f(F[0])},${f(F[1])} L${f(lerp(F[0], q[0], k))},${f(lerp(F[1], q[1], k))}`, S, 5) + L(`M${f(F[0])},${f(F[1])} L${f(lerp(F[0], q[0], k))},${f(lerp(F[1], q[1], k))}`, '#fff', 2.5)).join('');
  const notes = (g, x, y, n = 3) => Array.from({ length: n }, (_, i) => { const k = ((g * .5 + i / n) % 1); return G(x + i * 90 + sin(g * 3 + i) * 20, y - k * 240, .9 + .3 * (i % 2), 10 * sin(g * 4 + i), E(0, 0, 13, 10, S, 0) + L('M11,0 V-44 l18,8', S, 6), sin(k * PI)); }).join('');
  const rotP = (p, o, deg, sc = 1) => { const a = deg * PI / 180; return [o[0] + (p[0] * cos(a) - p[1] * sin(a)) * sc, o[1] + (p[0] * sin(a) + p[1] * cos(a)) * sc]; };
  const danceS = c => { const t = c.t, g = c.T, S0 = c.T - c.t, wC = c.w('coin'), wTe = c.w('tenant'), wLe = c.w('leads'), say = c.say('right'), t1 = c.t - say.t, tW = wLe + .22, tF = tW + .72, tF2 = tF + .5, tZ = t1 - .1, tD = t1 + 1.12, tTw = tF2 + .08;
    const wz = q => q >= tW && q < tZ, wk = q => sm(q, tW, tW + .3), ph = q => beat(q + S0) * PI;                 // one step a beat, feet alternate
    const dxq = q => wz(q) || q >= tZ ? 170 * sin(bar(q + S0) * PI) * wk(q) * (1 - sm(q, tZ - .25, tZ)) : 0, dx = dxq(t), dip = eo(seg(t, tD, tD + .26)), dipB = dip + .06 * ring2(t - tD - .26, 18, 6);
    const fxL = q => wz(q) ? 64 * sin(ph(q)) * wk(q) : 0, fyL = q => wz(q) ? -52 * max(0, cos(ph(q))) * wk(q) : 0, fxR = q => wz(q) ? -64 * sin(ph(q)) * wk(q) : 0, fyR = q => wz(q) ? -52 * max(0, -cos(ph(q))) * wk(q) : 0;
    const hpq = q => wz(q) ? (-30 + 13 * rise(q + S0)) * wk(q) : 0, hp = hpq(t);                                    // he hangs from the strings: toes down, never quite on the floor
    const pull = spring(t - wLe, 22, 8) * (t > wLe ? 1 : 0), drop = eo(seg(t, wTe - .05, wTe + .25));
    const Oo = [OD[0] + dx + 70 * dip, OD[1]], oR = 12 * dipB, Zo = [ZD[0] + dx - 235 * dip, ZD[1]], zR = 40 * dipB, tw = q => bmp(q, tTw, tTw + .55);
    const F = [lerp(shoulder(OD)[0], Oo[0] + 20, eo(seg(t, .15, .6))) + 8 * sin(g * 5), lerp(shoulder(OD)[1], 610, eo(seg(t, .15, .6))) + 6 * cos(g * 7) + hp * .6 + 40 * dip - 26 * bmp(t, tD - .12, tD + .1)];
    const hO = rotP([168, -425 + hp / OD[2] * .3], Oo, oR, OD[2]), hZ = rotP([-172, -430], Zo, zR, ZD[2]);
    _ots = t < tW ? 'z' : t >= tF && t < tF2 ? 'oz' : t >= tZ && t < tD ? 'o' : '';
    const Ls = stud(c, { music: 1, fog: .5, fogX: 300, biscuit: q => ({ expr: q > tD ? 'shock' : 'smug', look: [-9, 0], loaf: 1, tilt: 6 * sin(bar(q + S0) * PI) }) });
    Ls.add(notes(g, 1140, 1010, 3), 'mid');
    Ls.add(G(Oo[0], Oo[1], OD[2], oR, OT(q => { const G_ = q + S0, w = wz(q), d = eo(seg(q, tD, tD + .26)); return { ...act(q, [[0, 'awkward'], [wTe, 'worried', .15], [wLe, 'shocked', 'snap'], [tW + .3, 'panicked', .2], [tF2, 'dizzy', .15], [tF2 + .5, 'wow', .2], [tZ, 'surprised', .2], [tD - .1, 'panicked', .1], [tD + .4, 'proud', .25]]), turn: .3, blink: 0, sweat: 1,
      ...(q > wLe ? { ...holdO, armL: q > tD ? AK(q, [[tD, RIG.reach(120, -405, -1)], [tD + .22, 'grand']]) : holdO.armL, handL: q > tD + .1 ? 'open' : 'fist' } : { armR: AK(q, [[0, 'down'], [wTe, 'down'], [wTe + .2, 'startle']]), armL: 'down', handR: 'open' }), chest: .7 * (q > wLe ? 1 : 0), shrug: q > wLe ? 0 : 16,
      hop: w ? hpq(q) : -30 * bmp(q, wLe, wLe + .25), tip: w ? 1 : max(bmp(q, wLe, wLe + .25), d), 'footL+d': [-fxL(q) + 150 * d, fyL(q) - 120 * d], 'footR+d': [fxR(q) + 40 * d, fyR(q)], hipX: w ? 22 * sin(bar(G_) * PI) : 0, tilt: w ? -11 * sin(bar(G_) * PI - .7) * wk(q) : 0, headX: w ? -12 * sin(bar(G_) * PI - .5) : 0, lean: 6 * d,
      ...A.gaze(q, [[0, [220, -560]], [.3, [20, -1000]], [wLe + .1, 'cam'], [tF2, [-60, 200]], [tF2 + .4, [600, -640]], [tD, [560, -420]], [tD + .45, 'cam']]) }; }, c)));
    Ls.add(G(Zo[0], Zo[1], ZD[2], zR, zoe(q => { const G_ = q + S0, w = wz(q), d = eo(seg(q, tD, tD + .26)), k = tw(q); return { ...act(q, [[0, 'happy'], [wLe, 'surprised', .15], [tW + .2, 'ecstatic', .2], [tZ, 'wow', .15], [t1 + .75, 'love', .2], [tD, 'surprised', .1], [tD + .3, 'laugh', .2]]), talk: say, turn: lerp(-.4, .95, k), ...holdZ, hop: w ? -8 + 14 * rise(G_ + BP) - 46 * k : 0, tip: w ? .7 : 0, hipX: w ? -20 * sin(bar(G_) * PI) : 0, tilt: w ? 7 * sin(bar(G_) * PI) : -8 * d,
      armR: AK(q, [[0, 'hip'], [tW, 'hip'], [tW + .25, 'grand'], [tTw, 'grand'], [tTw + .2, 'up'], [tZ - .1, 'grand'], [tZ + .2, 'chest'], [tD, 'chest'], [tD + .2, [250, -560, 330, -760]]]), handR: 'open', 'footL+d': [fxL(q) * .8 - 120 * d, fyR(q) * .7 - 150 * d], 'footR+d': [-fxR(q) * .8, fyL(q) * .7], ...A.gaze(q, [[0, [-560, -640]], [tD + .3, 'cam']]), ...A.hairFlip(q, tW + .3), ...A.hairFlip(q, tTw + .1), ...A.hairFlip(q, tD) }; }, c)));
    const sL = rotP([-52 + fxL(t), -28 + fyL(t) + hp / OD[2] - 120 * dip], Oo, oR, OD[2]), sR = rotP([60 + fxR(t), -28 + fyR(t) + hp / OD[2]], Oo, oR, OD[2]), sLd = rotP([-52 - 150 * dip, -28 - 120 * dip], Oo, oR, OD[2]);
    Ls.add(broomAB(hO, hZ) + (t > wTe - .05 ? strings(F, [hO, dip > 0 ? sLd : sL, sR, rotP([0, -900], Oo, oR, OD[2])], drop) : '')
      + tenantFly(F[0], F[1], 2.5, t, { still: 1, shades: 1, ear: 1, arms: t > wTe ? 'reins' : 'cross', rot: wz(t) ? 14 * sin(bar(g) * PI) : -12 * dip, sq: .35 * bmp(t, tD - .1, tD + .2) })
      + (t > wLe && t < wLe + .3 ? star4(F[0], F[1] - 10, 1.2 * bmp(t, wLe, wLe + .3), COL.yellow, t * 300) : '')
      + (wz(t) ? [0, 1, 2, 3].map(i => { const b = Math.floor(beat(g)) - i, tb = W0() + b * BP, d = g - tb, x = OD[0] + dxq(tb - S0) + (b % 2 ? 62 : -50); return d > 0 && d < .5 && tb - S0 > tW ? E(x, 1668, 34 + d * 60, 9 + d * 12, 'none', 5, `stroke="#fff" opacity="${f(.8 * (1 - d / .5))}"`) : ''; }).join('') : '')
      + (dip > 0 ? sparkles(g, 520, 960, 420, 8, '#fff') + [0, 1, 2, 3, 4, 5].map(i => G(Zo[0] + 250, 1250, 1, -60 + i * 24, L(`M0,${f(-250 - (t - tD) * 300)} v-50`, '#fff', 8, `opacity="${f(max(0, 1 - (t - tD) / .4))}"`))).join('') : ''), 'front');
    const mid = OD[0] + 300 + dx;
    const keys = t < tW ? [[0, ...CAM.frame(OD[0] + 70, 1090, 1.42, 980)], [wTe, ...CAM.frame(OD[0] + 60, 1040, 1.3, 980), 'eio'], [wLe + .06, ...CAM.frame(OD[0] + 60, 1040, 1.4, 980), 'eo'], [tW, ...CAM.frame(OD[0] + 60, 1040, 1.36, 980)]]
      : t < tF ? [[t, twoD(1)[0] + dx * .8 - 20, twoD(1)[1], twoD(lerp(.84, .92, seg(t, tW, tF)))[2]]]
      : t < tF2 ? [[t, OD[0] + dx + 70, 1505, lerp(2.5, 2.65, seg(t, tF, tF2))]]                                  // the feet: his do not reach the floor
      : t < tZ ? [[t, twoD(1)[0] + dx * .8 - 20, twoD(1)[1], twoD(lerp(.9, 1.0, seg(t, tF2, tZ)))[2]]]
      : t < tD ? [[tZ, ...CAM.cu(ZD, .74)], [tD, ...CAM.cu(ZD, .86)]] : [[tD, 600, 1120, .92, 'eo'], [tD + .28, 650, 1130, .98], [c.d, 655, 1135, 1.02]];
    return shot(c, keys, Ls, { handheld: .25, dof: t >= tZ && t < tD ? 2 : 0, rot: t >= tD ? -3 * dip : 0, shake: t >= tD ? [tD + .24, .2, 7] : 0, free: 1 }); };

  // =====================================================================================================
  // LIFT: Zoe's choreography sheet ends in a lift. Otis tries it on the broom first.
  const LO = [420, 1660, .92], ZL = [1000, 1660, .92];
  const stick = (x, y, s, up, col = '#27408b') => G(x, y, s, 0, C(0, -150, 26, 'none', 8, `stroke="${col}"`) + L(`M0,-124 V-40 M0,-40 l-30,40 M0,-40 l30,40 M0,-100 l${up ? '-34,-70' : '-40,30'} M0,-100 l${up ? '34,-70' : '40,30'}`, col, 8));
  const sheet = (k, tap, circ) => full(G(540, 960, 1, -2, R(-430, -700, 860, 1340, 18, S, 0, 'transform="translate(10 14)" opacity=".35"') + R(-430, -700, 860, 1340, 18, '#fffdf2', 9) + [0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => L(`M-380,${-520 + i * 140} h760`, '#cfd8f0', 4)).join('') + L('M-330,-700 v1340', '#ffb3b3', 4)
    + T("ZOE'S DANCE", 30, -590, 76, '#e0357a', { font: 'fun', sw: 0 }) + T('1', -270, -420, 70, '#27408b', { font: 'fun', sw: 0 }) + stick(-170, -370, .8, 0) + stick(-60, -370, .8, 0, '#e0357a') + L('M-146,-456 h62', '#c98b4a', 8)
    + T('2', 90, -420, 70, '#27408b', { font: 'fun', sw: 0 }) + stick(190, -370, .8, 0) + stick(310, -380, .8, 0, '#e0357a') + `<path d="M340,-520 q60,26 16,80" fill="none" stroke="#e0357a" stroke-width="7" stroke-linecap="round"/>`
    + (k > 0 ? G(0, 0, 1, 0, T('3', -270, -200, 80, '#27408b', { font: 'fun', sw: 0 }) + T('THE LIFT!', 60, -200, 92, '#e0352f', { font: 'fun', sw: 0 }) + stick(0, 250, 1.5, 1) + G(0, -150, 1.2, 90, stick(0, 0, 1, 0, '#e0357a')) + heart(280, 60, .5, '#e0357a'), k) : '')
    + (circ > 0 ? `<ellipse cx="10" cy="20" rx="380" ry="330" fill="none" stroke="#e0352f" stroke-width="12" stroke-linecap="round" pathLength="100" stroke-dasharray="${f(100 * circ)} 100" transform="rotate(-6 10 20)"/>` : ''))
    + G(960 - 60 * tap, 1640 - 70 * tap, 1, -30, L('M0,0 L420,330', S, 120) + L('M0,0 L420,330', '#ffd23f', 104) + L('M-150,-110 L0,0', S, 70) + L('M-150,-110 L0,0', '#c98a5e', 56) + E(-150, -110, 26, 22, '#ffd9e8', 4)), '#f3c98a');
  const liftS = c => { const t = c.t, wL = c.w('needs') + .32, wO = c.w('Otis'), wCa = c.w('cannot'), wBr = c.w('broom'), E0 = c.end, tB = wO - .12, tU = wCa, tFa = wBr + .28, tTh = tFa + .26;
    if (t < tB) return `<rect width="${W}" height="${H}" fill="#f3c98a"/><g transform="translate(0 ${f((1 - eo(seg(t, 0, .22))) * 900)}) rotate(${f(1.5 * sin(t * 3))} 540 960)">` + sheet(eo(seg(t, wL - .45, wL - .2)), bmp(t, wL - .05, wL + .2) + bmp(t, wL + .25, wL + .45), seg(t, wL, wL + .3)) + '</g>';
    const fall = seg(t, tFa, tTh) ** 2, land = t - tTh, up = sm(t, tU - .1, tU + .35) * (1 - .25 * bmp(t, tU + .4, tFa)), by = lerp(-330, -700, up), shk = t > tU && t < tFa ? 7 * sin(t * 50) * seg(t, tU, tFa) : 0;
    _ots = t > tFa && t < tTh + .1 ? 'oz' : t > tFa ? 'z' : '';          // the face in mid-fall is a smear, not a face
    const Ls = stud(c, { boombox: 1, music: t < tFa ? 1 : 0 }), fy = q => q < tFa ? shoulder(LO) : [shoulder(LO)[0] + 60 + sin(q * 5) * 12, shoulder(LO)[1] - 250 * eo(seg(q, tFa, tFa + .25)) + cos(q * 7) * 8];
    Ls.add(at(LO, OT(q => ({ ...act(q, [[tB, 'determined'], [tU, 'frustrated', .15], [tFa - .1, 'panicked', .12], [tTh, 'dizzy', .1]]), turn: .25, sweat: 1, shiver: q > tU && q < tFa ? 1.4 : 0, armR: RIG.reach(150, by + shk, 1), armL: RIG.reach(-150, by - shk, -1), handR: 'fist', handL: 'fist', crouch: .3 * bmp(q, tU - .2, tU + .1), lean: -10 * seg(q, tU + .3, tFa),
        ...kneesO(q, q > tU && q < tFa ? 1.3 : 0), ...A.gaze(q, [[tB, [500, -640]], [tU, [0, -1100]], [tFa, 'cam']]) }), c) + (t < tFa ? G(0, by, 1 / LO[2], -4 * seg(t, tU, tFa) + shk * .3, broomAB([-330, 0], [330, 0])) : ''), -86 * fall + (land > 0 ? 3 * ring2(land, 26, 9) : 0)));
    Ls.add(at(ZL, zoe(q => ({ ...act(q, [[tB, 'grin'], [tU + .2, 'worried', .2], [tFa, 'shocked', 'snap'], [tTh + .3, 'awkward', .2]]), turn: -.4, armL: AK(q, [[tB, 'thumb'], [tU + .2, 'hold'], [tFa, 'startle'], [tTh + .3, 'chin']]), armR: AK(q, [[tB, 'hip'], [tFa, 'startle'], [tTh + .3, 'hip']]), handL: q < tU + .2 ? 'thumb' : 'open', handR: 'open', ...A.gaze(q, [[tB, [-560, -640]], [tU, [-560, -1000]], [tTh, [-900, -60]]]), ...A.flinch(q, tTh, { dir: 1 }) }), c)));
    const fp = fy(t);
    Ls.add((t >= tFa ? broomAB([LO[0] + 60, lerp(LO[1] + by * LO[2], 1668, fall)], [LO[0] + 440, lerp(LO[1] + by * LO[2] - 40, 1668, min(1, fall * 1.3))]) : '') + tenantFly(fp[0], fp[1], 2.4, t, { stand: t < tFa, shades: 1, ear: 1, arms: t < tFa ? 'cross' : 'hips' }) + (land > 0 && land < .35 ? [-1, 1].map(m => E(LO[0] - 300 + m * (150 + land * 500), 1650, 70, 32, '#e9dcc0', 0, `opacity="${f(1 - land / .35)}"`)).join('') + star4(LO[0] - 560, 1560, 1.3 * bmp(land, 0, .3), '#fff', t * 300) : ''), 'front');
    return shot(c, [[tB, ...CAM.frame(640, 1150, 1.0, 960)], [tU + .3, ...CAM.frame(600, 1100, 1.1, 960), 'eio'], [tFa, ...CAM.frame(600, 1100, 1.12, 960)], [tTh, ...CAM.frame(110, 1470, 1.12, 890), 'ei'], [c.d, ...CAM.frame(100, 1470, 1.18, 890)]], Ls, { free: 1, handheld: .2, shake: [tTh, .35, 16] }); };

  // PIANO: Chad's answer. One hand. Mister Biscuit goes up with it.
  const CP = [-560, 1660, 1];
  const otisDown = (c, fn) => at(LO, OT(q => ({ expr: 'dizzy', turn: .25, armR: 'out', armL: 'out', handR: 'open', handL: 'open', ...(fn ? fn(q) : {}) }), c), -86) + broomAB([LO[0] + 60, 1668], [LO[0] + 440, 1668]);
  const pianoS = c => { const t = c.t, wCan = c.w('can'), wL = c.w('lift'), wP = c.w('piano'), say = c.say('got'), t1 = c.t - say.t, tC = t1 + 1.5, up = spring(t - wL + .1, 14, 6) * (t > wL - .1 ? 1 : 0), py = 1340 - 640 * up, wob = 2.5 * sin(t * 4) * min(1, up);
    const Ls = stud(c, { angle: 'piano', piano: 0, biscuit: 0, boombox: 1, fg: 0 });
    if (t < tC) { _ots = 'o';
      Ls.add(G(CP[0] + 10, py, 1, wob, SET.studioPiano(c.T, { trophy: 0, shadow: .22 * (1 - min(1, up)) }) + G(60, -432, .5, 0, cat(q => ({ expr: q > wL ? 'shock' : 'judge', loaf: 1, look: [6, 6], ...A.earTwitch(q, wL, { side: 1 }) }), c).replace(/data-qc="face"/g, 'data-ots="1"'))), 'act');
      Ls.add(at(CP, chad(q => ({ ...act(q, [[0, 'smug'], [wL - .1, 'frustrated', .1], [wL + .3, 'grin', .2], [t1, 'smug', .15]]), talk: say, turn: .3, crouch: .5 * bmp(q, wL - .3, wL + .05), chest: .8, armL: AK(q, [[0, 'hip'], [wL - .25, RIG.reach(-60, -330, -1)], [wL + .12, RIG.reach(-190, -800, -1)]]), handL: 'open',
        armR: AK(q, [[0, 'hip'], [wL - .25, RIG.reach(120, -330, 1)], [wL + .1, RIG.reach(190, -800, 1)], [wP, RIG.reach(190, -800, 1)], [wP + .25, 'hip'], [t1, 'hip'], [t1 + .2, 'thumb']]), handR: q > t1 + .1 ? 'thumb' : 'open', ...A.gaze(q, [[0, [600, -400]], [wL, [0, -1100]], [wP, 'cam'], [t1, [700, -500]]]), tilt: 4 * bmp(q, t1, t1 + .5) }), c)), 'act');
      Ls.add(G(70, 215, 1, 0, otisDown(c) + tenantFly(LO[0] - 330, 1560, 2.4, t, { stand: 1, shades: 1, arms: 'hips' })) + (up > .3 && t < wL + .5 ? [-1, 1].map(m => G(CP[0] + m * 260, py - 200, 1, 0, L('M0,0 v60 M-24,10 v44 M24,10 v44', '#fff', 8, `opacity="${f(1 - seg(t, wL, wL + .5))}"`))).join('') : ''), 'front');
      return shot(c, [[0, ...CAM.frame(-300, 1150, 1.04, 1020)], [wL - .1, ...CAM.frame(-340, 1100, 1.0, 1020), 'eio'], [wL + .15, ...CAM.frame(-360, 1000, 1.0, 960), 'eo'], [tC, ...CAM.frame(-370, 990, 1.05, 960)]], Ls, { free: 1, handheld: .2, shake: [wL, .3, 8] }); }
    // the floor, where the scoreboard is
    Ls.add(otisDown(c, q => ({ ...act(q, [[tC, 'dizzy'], [tC + .25, 'devastated', .2]]), ...A.gaze(q, [[tC, 'cam']]), blink: 0 })) + tenantFly(LO[0] - 500 + 6 * sin(t * 6), 1490, 2.6, t, { stand: 1, shades: 1, arms: 'cross' }), 'front');
    return shot(c, [[tC, LO[0] - 540, 1540, 1.5], [c.d, LO[0] - 560, 1560, 1.75]], Ls, { free: 1, dof: 2 }); };

  // =====================================================================================================
  // ZERO: the count nobody was showing. Four days, four silences; then she asks, and what comes out is not a word.
  const cell = (i, x0, y0, bg, k, oFn, zExpr, g, c) => k <= 0 ? '' : `<clipPath id="zc${i}"><rect x="${x0 + 14}" y="${y0 + 14}" width="512" height="532" rx="22"/></clipPath>` + G(x0 + 270, y0 + 280, .6 + .4 * k, (1 - k) * (i % 2 ? 8 : -8), G(-(x0 + 270), -(y0 + 280), 1, 0, R(x0 + 14, y0 + 24, 512, 532, 22, S, 0, 'opacity=".4"') + `<g clip-path="url(#zc${i})">` + R(x0, y0, 540, 560, 0, bg, 0) + rays(x0 + 270, '#fff', g * .4).replace(/opacity=".22"/g, 'opacity=".08"')
      + G(x0 + 400, y0 + 640, .58, 0, zoe(q => ({ expr: zExpr, turn: -.3, armL: 'hip', armR: i % 2 ? 'wave' : 'hold', lookAt: [-300, -640], tilt: 3 * sin(g * 2 + i) }), c)) + G(x0 + 150, y0 + 650, .62, 0, oFn)
      + G(x0 + 290, y0 + 110, .8, 0, E(0, 0, 92, 58, '#fff', 6) + P('M-50,40 l-34,44 l52,-26Z', '#fff', 6) + L('M-48,42 l34,-4', '#fff', 10) + [-1, 0, 1].map(m => C(m * 34, 0, 9 + 3 * max(0, sin(g * 6 - (m + 1) * 1.2)), S, 0)).join('')) + '</g>' + R(x0 + 14, y0 + 14, 512, 532, 22, 'none', 9)
      + G(x0 + 110, y0 + 62, 1, -3, R(-76, -30, 152, 60, 14, COL.yellow, 6) + T('DAY ' + (i + 1), 0, 14, 40, S, { sw: 0, ls: 2 }))), min(1, k * 2));
  const counter = (k, zero, g) => k <= 0 ? '' : G(540, 1690 + (1 - eo(k)) * 300, 1, 0, R(-480, -130, 960, 260, 30, S, 0, 'transform="translate(0 12)"') + R(-480, -130, 960, 260, 30, COL.panel, 8) + T('WORDS', -180, -18, 84, '#fff', { sw: 0, ls: 3 }) + T('SAID TO ZOE', -180, 70, 58, '#ff8fc7', { sw: 0, ls: 3 })
    + G(280, 0, 1 + .25 * bmp(zero, 0, .3), 4 * ring2(zero, 26, 8), R(-110, -100, 220, 200, 22, '#0b0a1a', 7) + L('M-110,0 h220', '#2a2740', 5) + T(zero > 0 ? '0' : '?', 0, 62, 180, zero > 0 ? '#ff5d5d' : '#6d688a', { sw: 0 })));
  const zeroS = c => { const t = c.t, g = c.T, w4 = c.w('four'), wO = c.w('Otis'), wZ = c.w('zero'), wZo = c.w('Zoe'), E0 = c.end, say = c.say('say'), t1 = c.t - say.t, eep = c.say('eep'), t2 = c.t - eep.t, tB = E0 + .12, tC = t1 + 1.45, tk = i => pop(t, -.12 + i * .22, .3);
    if (t < tB) { const sil = (O, i, ex) => O(q => ({ stink: 0, expr: ex, turn: .3, sweat: 1, blink: i === 3 ? 0 : undefined, armL: 'clasp', armR: i === 1 ? 'wave' : 'clasp', lookAt: [330, -600], shiver: .6, talk: .15 + .15 * sin(g * 9 + i) }), c);
      return full(cell(0, 0, 200, '#3a4a8c', tk(0), sil(O1, 0, 'shy'), 'happy', g, c) + cell(1, 540, 200, '#7a3d6e', tk(1), sil(O2, 1, 'awkward'), 'confused', g, c) + cell(2, 0, 760, '#2f6e5a', tk(2), sil(O3, 2, 'nervous'), 'grin', g, c) + cell(3, 540, 760, '#8a5a1f', tk(3), sil(O4, 3, 'panicked'), 'awkward', g, c), '#17142b')
        + counter(seg(t, wO - .1, wO + .2), t - wZ, g) + (t > wZ && t < wZ + .3 ? `<rect width="${W}" height="${H}" fill="#ff5d5d" opacity="${f(.25 * (1 - (t - wZ) / .3))}"/>` : ''); }
    const Ls = stud(c, { boombox: 1 }), cu = t >= tC; _ots = cu ? 'z' : '';
    Ls.add(at(LO, OT(q => ({ ...act(q, [[tB, 'awkward'], [t1 + .2, 'shy', .2], [tC, 'nervous', .2], [tC + .5, 'determined', .2], [t2 - .25, 'panicked', .15], [t2 + .25, 'devastated', .2]]), turn: .3, sweat: 1, blush: 1, armL: 'clasp', armR: AK(q, [[tB, 'clasp'], [tC + .5, 'fistLow'], [t2 - .2, 'clasp']]), shrug: 12 + 10 * sm(q, t2 - .3, t2), shiver: q > t2 - .5 ? 1 : .3,
      talk: q > t2 ? eep : (q > tC + .55 && q < t2 - .3 ? .6 + .3 * sin(q * 5) : 0), chest: .6 * bmp(q, tC + .4, t2 - .1), ...A.gaze(q, [[tB, [200, -200]], [t1 + .3, [560, -640]], [t2 - .3, 'cam'], [t2 + .3, [200, -200]]]), ...A.flinch(q, t2, { dir: -1 }) }), c)));
    Ls.add(at(ZL, zoe(q => ({ ...act(q, [[tB, 'worried'], [t1, 'happy', .2], [t1 + 1.6, 'grin', .2], [t2, 'surprised', .12]]), talk: say, turn: -.4, armL: AK(q, [[tB, 'hip'], [t1 + 1.5, 'present']]), armR: 'hip', handL: 'open', lean: -8 * sm(q, t1, t1 + .5), tilt: -6 * sm(q, t1, t1 + .4), ...A.gaze(q, [[tB, [-560, -640]]]), ...A.nod(q, t1 + 1.8, { n: 2 }) }), c)));
    Ls.add(guardFly(c, LO, { arms: t > t2 ? 'hips' : t > tC ? 'out' : 'cross' }) + broomAB([LO[0] + 200, 1668], [LO[0] + 560, 1668]), 'front');
    const keys = !cu ? [[tB, ...CAM.frame(710, 1150, 1.08, 960), 'eo'], [t1, ...CAM.frame(710, 1150, 1.14, 960)], [tC, ...CAM.frame(730, 1140, 1.2, 960)]] : [[tC, ...CAM.cu(LO, .7)], [t2 - .3, ...CAM.cu(LO, .92), 'eio'], [t2, ...CAM.cu(LO, 1.08), 'eo'], [c.d, ...CAM.cu(LO, 1.02)]];
    return shot(c, keys, Ls, { handheld: cu ? .5 : .2, dof: cu ? 2 : 0, shake: cu ? [t2, .25, 8] : 0 }); };

  // =====================================================================================================
  // THE VOTE: TALK or GYM. The dividing line travels: each option takes the frame while it is explained, then both wait.
  const V = { a: { word: 'TALK', col: '#ff8fc7' }, b: { word: 'GYM', col: '#ffd23f' } };
  const bubbleHi = (x, y, k, txt) => k <= 0 ? '' : G(x, y, k, -4, E(0, 0, 150, 96, '#fff', 8) + P('M-70,70 l-50,70 l84,-44Z', '#fff', 8) + L('M-66,72 l52,-8', '#fff', 14) + T(txt, 0, 34, 96, '#e0357a', { font: 'fun', sw: 0 }));
  const dumbbell = (x, y, s = 1, r = 0) => G(x, y, s, r, L('M-70,0 H70', S, 18) + L('M-70,0 H70', '#9a94b3', 8) + R(-104, -34, 34, 68, 8, '#2c2a3a', 6) + R(70, -34, 34, 68, 8, '#2c2a3a', 6));
  const voteSplit = c => { const g = c.T, S0 = c.T - c.t, tCh = sceneT('choice').start, tA = sceneT('optA').start, tB = sceneT('optB').start, tO = sceneT('outro').start;
    const wOne = wAbs('choice', 'ONE'), wFirst = wAbs('optA', 'FIRST'), wEver = wAbs('optA', 'EVER'), wNo = wAbs('optB', 'NO'), wMu = wAbs('optB', 'MUSCLES'), wTr = wAbs('optB', 'TRAINER'), wCh = wAbs('optB', 'CHAD'), wFor = wAbs('outro', 'FOREVER'), wWord = wAbs('outro', 'WORD');
    const dv = g < tA ? 540 : g < tB ? lerp(540, 770, spring(g - tA, 14, 7)) : g < tO ? lerp(770, 310, spring(g - tB, 14, 7)) : lerp(310, 540, spring(g - tO, 14, 7));
    const litA = g < tA ? .55 : g < tB ? 1 : g < tO ? .15 : 1, litB = g < tA ? .55 : g < tB ? .15 : 1, cxA = dv / 2, cxB = (dv + W) / 2, kIn = eo(seg(g, tCh, tCh + .3));
    // LEFT: TALK. One word comes out. It is "H". Then "HI". She hears it.
    const hi = g < wFirst ? '' : g < wFirst + .35 ? 'H' : g < wEver ? 'HI' : 'HI!';
    const left = G(cxA - 40, 1650, 1.2, 0, OT(q => { const G_ = q + S0; return { ...act(G_, [[tCh, 'shy'], [tA, 'determined', .15], [wFirst, 'panicked', .12], [wEver, 'love', .2], [tB, 'shy', .2], [tO, 'grin', .2]]), turn: .3, blush: 1, sweat: G_ < wEver ? 1 : 0, talk: G_ > wFirst && G_ < wEver ? .7 : 0, armL: 'clasp', armR: AK(G_, [[tCh, 'neck'], [tA, 'neck'], [tA + .15, 'fistLow'], [wEver, 'wave']]), hop: -18 * bmp(G_, wFirst, wFirst + .25) - 10 * abs(sin(G_ * 4)) * (G_ > wEver && G_ < tB ? 1 : 0), ...A.gaze(G_, [[tCh, 'cam'], [tA + .2, [500, -640]], [tO, 'cam']]) }; }, c))
      + bubbleHi(cxA + 150, 1650 - 1010, pop(g, wFirst, .25) * (g < tB ? 1 : .8), hi)
      + G(dv + 120 - 210 * eo(seg(g, wEver - .25, wEver + .05)) * (g < tB ? 1 : 0) , 1650, .95, 0, zoe(q => { const G_ = q + S0; return { expr: G_ > wEver ? 'love' : 'surprised', turn: -.4, armL: 'chest', armR: 'hip', lookAt: [-500, -640], lean: -8 }; }, c).replace(/data-qc="face"/g, 'data-ots="1"'))
      + (g > wEver && g < tB ? [0, 1, 2].map(i => { const k = ((g * .9 + i / 3) % 1); return G(0, 0, 1, 0, heart(cxA + 80 + i * 90, 1100 - k * 420, .5 + .3 * (i % 2), '#ff5d9e'), sin(k * PI)); }).join('') : '');
    // RIGHT: GYM. Mouth zipped, one very small weight, and a trainer.
    const peek = eo(seg(g, wTr - .05, wTr + .25)), lift = g > wMu ? .5 + .5 * sin((g - wMu) * 7) : 0;
    const right = G(cxB - 90, 1650, 1.2, 0, OT(q => { const G_ = q + S0, lf = G_ > wMu ? .5 + .5 * sin((G_ - wMu) * 7) : 0; return { ...act(G_, [[tCh, 'determined'], [tB - .3, 'determined'], [tB, 'deadpan', .15], [wMu, 'frustrated', .15], [wCh, 'panicked', .15], [tO, 'frustrated', .2]]), turn: -.2, sweat: 1, shiver: G_ > wMu ? 1.2 : 0, armR: G_ > wMu - .2 ? RIG.reach(170, -420 - 150 * lf, 1) : G_ < tB ? 'flex' : 'down', handR: 'fist', handL: 'fist', armL: G_ > wMu ? 'fistLow' : G_ < tB ? 'flex' : 'down', crouch: .2 * lf, ...A.gaze(G_, [[tCh, 'cam'], [wMu, [170, -500]], [wCh, [500, -700]], [tO, 'cam']]),
        headExtra: G_ > wNo && G_ < tO ? G(0, -574, 1, 0, L('M-52,0 H52', S, 16) + L('M-52,0 H52', '#c9c4dd', 8) + [-40, -20, 0, 20, 40].map(x => L(`M${x},-9 v18`, S, 4)).join('') + R(lerp(-60, 44, eo(seg(G_, wNo, wNo + .25))), -14, 18, 28, 5, '#ffd23f', 4)) : '' }; }, c))
      + (g > wMu - .2 ? dumbbell(cxB - 90 + 170 * 1.2, 1650 - (420 + 150 * lift) * 1.2 - 10, .8, 6 * sin(g * 9)) : '')
      + G(W + 260 - (g < tO ? 330 : 250) * peek, 1660, 1.0, 0, chad(q => { const G_ = q + S0; return { expr: G_ > wCh ? 'grin' : 'smug', talk: G_ > wCh && G_ < tO ? .5 + .5 * sin(G_ * 18) : 0, turn: -.4, chest: 1, armL: AK(G_, [[tB, 'hip'], [wCh, RIG.reach(-260, -560, -1)]]), handL: 'point', armR: 'hip', lookAt: [-400, -500], ...A.flex(G_, tO + .2) }; }, c).replace(/data-qc="face"/g, 'data-ots="1"'))
      + (peek > 0 ? G(W + 120 - (g < tO ? 330 : 250) * peek, 1660 - 590, 1, 0, L('M0,0 l-26,22', S, 6) + R(-70, 12, 48, 28, 8, '#e0352f', 5)) : '');
    const card = panel('va', 0, dv, '#6e1d4a', '#ff8fc7', litA, left, cxA, g) + panel('vb', dv, W, '#5a4310', '#ffd23f', litB, right, cxB, g);
    const szA = lerp(84, 124, litA < .5 ? 0 : (litA - .5) * 2 * (g < tA || g >= tO ? .55 : 1)), szB = lerp(84, 124, litB < .5 ? 0 : (litB - .5) * 2 * (g < tA || g >= tO ? .55 : 1));
    const orK = pop(g, wOne + .1, .3), cta = g > tO + .1 ? tag('COMMENT ONE WORD', 540, 520, 62, COL.yellow, S, -2, pop(g, tO + .1, .3) * (1 + .03 * sin(g * 8)), 'cap') : '';
    return `<g transform="translate(0 ${f(-(1 - kIn) * 300)})" opacity="${f(min(1, kIn * 2))}">` + full(card, '#17142b') + zig(dv)
      + qc('text', qcBox(40, 215, 1000, 200) + plate('TALK', max(cxA, 150), 322, V.a.col, pop(g, wOne - .1, .3) * (1 + .1 * bmp(g, tA, tA + .3)), max(litA, .5), szA, -2) + plate('GYM', min(cxB, 940), 322, V.b.col, pop(g, wOne + .25, .3) * (1 + .1 * bmp(g, tB, tB + .3)), max(litB, .5), szB, 2), 'TALK | GYM') + '</g>'
      + (g < tO ? orBadge(dv, 520, orK) : '') + cta
      + [tA, tB, wFor].map(x => g > x && g < x + .3 ? `<rect width="${W}" height="${H}" fill="#fff" opacity="${f(.28 * (1 - (g - x) / .3))}"/>` : '').join(''); };

  // =====================================================================================================
  // TEASE: tomorrow in one picture. Zoe shows the lift. At the door, Chad has brought something for the bodyguard.
  const swatter = (x, y, s = 1, r = 0) => G(x, y, s, r, L('M0,0 V-250', S, 20) + L('M0,0 V-250', '#3d8bf0', 10) + R(-80, -440, 160, 196, 22, '#ff5d5d', 8) + [-48, -16, 16, 48].map(q => L(`M${q},-428 v172`, '#b3312e', 5)).join('') + [-400, -360, -320, -280].map(q => L(`M-70,${q} h140`, '#b3312e', 5)).join(''));
  const teaseS = c => { const t = c.t, g = c.T, wL = c.w('lift'), wAnd = c.w('And'), wCh = c.w('Chad'), wBr = c.w('bringing'), wBa = c.w('backup'), E0 = c.end, tB = wAnd - .12, tC = wBa + .5, t0 = E0 + .55, DP = [1850, 1660, 1.15], rev = spring(t - wBr, 16, 7) * (t > wBr ? 1 : 0);
    let art;
    if (t < tB) { const Ls = stud(c, { boombox: 1, music: 1 });
      Ls.add(at(LO, OT(q => ({ ...act(q, [[0, 'awkward'], [wL - .1, 'panicked', .15]]), turn: .3, sweat: 1, armL: 'clasp', armR: 'clasp', shrug: 16, shiver: q > wL ? 1 : 0, ...A.gaze(q, [[0, [560, -640]], [wL, [560, -1050]]]) }), c)));
      Ls.add(at(ZL, zoe(q => ({ expr: 'ecstatic', turn: -.3, armL: AK(q, [[0, 'hold'], [wL - .2, 'hold'], [wL, 'up']]), armR: AK(q, [[0, 'hold'], [wL - .15, 'hold'], [wL + .05, 'up']]), handL: 'open', handR: 'open', hop: -40 * bmp(q, wL - .1, wL + .3), tip: bmp(q, wL - .1, wL + .3), ...A.gaze(q, [[0, [-560, -640]]]), ...A.hairFlip(q, wL) }), c)));
      Ls.add(guardFly(c, LO, { arms: 'cross' }) + (t > wL && t < wL + .5 ? sparkles(g, ZL[0], 600, 160, 5, '#fff') : ''), 'front');
      art = shot(c, [[0, ...CAM.frame(710, 1150, 1.05, 960), 'eo'], [tB, ...CAM.frame(710, 1120, 1.14, 960)]], Ls, { handheld: .2 }); }
    else if (t < tC) { const Ls = stud(c, { angle: 'door', door: .9, biscuit: 0, wilt: 1, lean: 18, fg: 0 });
      Ls.add(at(DP, chad(q => ({ ...act(q, [[tB, 'smug'], [wBr, 'evil', .15]]), turn: -.4, chest: .8, armR: 'hip', armL: AK(q, [[tB, 'hip'], [wBr - .05, 'hip'], [wBr + .14, RIG.reach(-170, -700, -1)]]), handL: 'fist', ...A.gaze(q, [[tB, [-900, -500]], [wBa, 'cam']]), tilt: -5 * sm(q, wBr, wBa), lean: -4 }), c)));
      Ls.add((rev > 0 ? swatter(DP[0] - 170 * DP[2], DP[1] - 700 * DP[2] + 20, .95 * min(1, rev * 1.2), -18 + 10 * (rev - 1) * 6) + star4(DP[0] - 190, DP[1] - 1220, 1.5 * bmp(t, wBr + .1, wBr + .6), '#fff', t * 240) : ''), 'front');
      art = shot(c, [[tB, ...CAM.frame(1800, 1120, 1.1, 960), 'eo'], [wBr, ...CAM.frame(1790, 1080, 1.2, 960)], [wBr + .14, ...CAM.frame(1770, 1020, 1.3, 960), 'eo'], [tC, ...CAM.frame(1765, 1010, 1.36, 960)]], Ls, { free: 1, handheld: .3, dof: 2 }); }
    else { _ots = 'o'; const Ls = stud(c, { biscuit: 0 }), sh = shoulder(LO, 70, -40), k = sm(t, tC + .1, tC + .4);
      Ls.add(at(LO, OT(q => ({ expr: 'scared', shrug: 26, turn: .3, armL: 'clasp', armR: 'clasp', sweat: 1, lookAt: [900, -560] }), c)));
      Ls.add(tenantFly(sh[0], sh[1], 2.6, t, { stand: 1, shades: 1 - .55 * k, ear: 1, arms: k > .5 ? 'out' : 'cross', sq: .4 * bmp(t, tC + .35, tC + .6) }) + (k > .9 ? G(sh[0] + 26, sh[1] - 30, 1, 0, P('M0,0 q-7,12 0,17 q7,-5 0,-17Z', '#7fd8ff', 2.5)) : ''), 'front');
      art = shot(c, [[tC, sh[0] - 40, sh[1] - 20, 3.4], [c.d, sh[0] - 30, sh[1] - 24, 4.0]], Ls, { free: 1, dof: 3, handheld: .3 }); }
    if (t < t0) return art;
    // END CARD: the lower half is theirs. The swatter keeps looking for her; she keeps not being there.
    const u = t - t0, k = eo(seg(u, .12, .5)), sw = sin(u * 5.2), fx = 540 + 250 * cos(u * 5.2 + 1.2), fyy = 1360 + 60 * sin(u * 9);
    const low = `<g opacity="${f(min(1, u / .3))}">` + G(540, 2400 + (1 - k) * 500, 1.15, 0, OT(q => ({ expr: sw > .5 ? 'panicked' : 'worried', sweat: 1, shrug: 20, armL: 'clasp', armR: 'clasp', lookAt: [300 * cos(u * 5.2 + 1.2), -1000], blink: 0, tilt: 4 * sw }), c).replace(/data-qc="face"/g, 'data-ots="1"'))
      + G(150, 1990 + (1 - k) * 400, .95, 0, cat(q => ({ expr: 'judge', look: [8 * cos(u * 5.2 + 1.2), -6], life: 1, ...A.tailFlick(q, t0 + 1) }), c).replace(/data-qc="face"/g, 'data-ots="1"'))
      + swatter(1010 + (1 - k) * 400, 2010, 1.25, -34 - 24 * sw) + tenant(q => { const uu = q - t0; return [540 + 250 * cos(uu * 5.2 + 1.2), 1440 + 50 * sin(uu * 9)]; }, t, 2.6, { shades: 1 }) + '</g>';
    return (u < .25 ? art : '') + endCard(c, { next: 'DAY 5', a: V.a, b: V.b, t0 }) + low; };

  const todo = c => full(T(c.id, 540, 900, 120, '#fff'), '#5d6db0');
  const ALL = { hook, recap, lease: leaseS, studio: studioS, ten: tenS, works: worksS, bite: biteS, broom: broomS, freeze: freezeS, extra: extraS, dance: danceS, lift: liftS, piano: pianoS, zero: zeroS, choice: voteSplit, optA: voteSplit, optB: voteSplit, outro: voteSplit, tease: teaseS };
  window.ART = {}; for (const s of EP.scenes) { const k = s.id; window.ART[k] = c => { _ots = ''; return (ALL[k] || todo)(c); }; }
})();
