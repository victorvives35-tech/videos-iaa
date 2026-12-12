// Day 2 (HAIR won) drawings: one function per scene id in day02.script.js
(() => {
  const V = {
    a: { word: 'TEETH', col: '#ffd23f', bg: '#8a2f5b', sub: 'an emergency dentist', draw: c => O2({ expr: 'awkward', stink: 0 }, c.T), icon: c => tooth(0, 26, .6, '#e3c84a') },
    b: { word: 'HOODIE', col: '#7fd8ff', bg: '#1f5fa8', sub: 'he finally washes that thing', draw: c => O2({ expr: 'disgust', seed: 1 }, c.T), icon: c => washer(0, 78, .5, c.T) },
    next: 'DAY 3',
  };
  const sal = (o, t) => person({ ...SAL, ...o }, t);
  const CH = [540, 1660];                    // the barber chair
  const seat = (o, c, look = O1) => chair(CH[0], CH[1], 1.05) + G(CH[0], 1600, 1, 0, look({ sit: 1, stink: 0, flies: 0, armL: 'grip', armR: 'grip', ...o }, c.T));
  const trimItem = c => trimmer(-30, -30, 1.15, 24 + Math.sin(c.T * 50) * 2, c.T);
  // the frame the episode opens on (and later comes back to)
  const hookWorld = (c, t) => barbershop(c.T) + seat({ ...act(t, [[0, 'worry'], [.5, 'fear']]), look: [14, -14], turn: .5, flies: 1 }, c)
    + G(960 + Math.sin(c.T * 55) * 3, 1680, 1, 0, sal({ expr: 'determined', mouth: 'grit', goggles: 1, armR: [170, -760, -30, -960], armL: 'hip', itemR: G(0, 0, 1, -18, trimItem(c)), lean: -5 }, c.T));
  // video-call screen: Zoe big, Otis in the corner holding the phone far too close
  const callUI = (c, zoe, me, o = {}) => `<rect width="${W}" height="${H}" fill="#15131f"/>` + `<clipPath id="zv"><rect x="50" y="300" width="980" height="1000" rx="50"/></clipPath><g clip-path="url(#zv)"><rect x="50" y="300" width="980" height="1000" fill="#ffd6e6"/>${Array.from({ length: 8 }, (_, i) => `<rect x="${50 + i * 130}" y="300" width="65" height="1000" fill="#ffcadd"/>`).join('')}${plant(190, 1300, 1.3, c.T)}${G(840, 560, 1, 4, R(-100, -120, 200, 240, 8, '#fff', 7) + heart(0, 20, 1.1))}${G(400, 1790, 1.25, 0, person({ ...ZOE, ...zoe }, c.T))}</g>` + R(50, 300, 980, 1000, 50, 'none', 9)
    + G(70, 322, 1, 0, R(0, 0, 250, 70, 35, '#15131f', 0, 'opacity=".7"') + C(40, 35, 13, '#35c46a', 0) + T('Zoe', 70, 50, 42, '#fff', { anchor: 'start', sw: 0, font: 'body' }))
    + G(lerp(840, 540, ((o.big || 1) - 1) * 2), lerp(1060, 1000, ((o.big || 1) - 1) * 2), o.big || 1, 0, `<clipPath id="mv"><rect x="-170" y="-220" width="340" height="440" rx="36"/></clipPath><g clip-path="url(#mv)"><rect x="-170" y="-220" width="340" height="440" fill="#3d4f7c"/>${G(0, 760, 1.25, 0, O2({ stink: 0, ...me }, c.T))}</g>` + R(-170, -220, 340, 440, 36, 'none', 12, 'stroke="#fff"') + R(-170, -220, 340, 440, 36, 'none', 5))
    + G(540, 1640, 1, 0, C(-170, 0, 62, '#3a3550', 7) + C(0, 0, 74, '#e0352f', 7) + R(-36, -12, 72, 24, 12, '#fff', 0, 'transform="rotate(135)"') + C(170, 0, 62, '#3a3550', 7));
  window.ART = {
    // ---- cold open, then rewind ----
    hook: c => shot(c, [[0, 640, 920, 1.2], [c.d, 590, 880, 1.5]], hookWorld(c, c.t)) + G(300, 520, pop(c.t, c.w('hedge') - .1, .25) * (1 + Math.sin(c.T * 40) * .03), -10, T('VRRRR', 0, 0, 150, '#ffd23f', { font: 'comic', sw: 26 })),
    rewind: c => { const j = Math.sin(c.T * 90) * 14, back = c.t > c.w('go') - .2; let bars = ''; for (let i = 0; i < 7; i++) bars += `<rect y="${((i * 300 + c.T * (back ? 2600 : 300)) % 2100) - 100}" width="${W}" height="${30 + i * 8}" fill="#fff" opacity=".22"/>`;
      return G(back ? j : 0, 0, 1, 0, shot(c, [[0, 590, 880, 1.5]], hookWorld({ ...c, T: back ? 30 - c.t * 9 : 0 }, 2))) + `<rect width="${W}" height="${H}" fill="#3d6fe0" opacity=".22"/>` + bars
        + G(540, 520, pop(c.t, .05, .25), 0, R(-300, -80, 600, 150, 24, '#15131f', 8) + P(back ? 'M-170,-36 l-60,36 l60,36Z M-100,-36 l-60,36 l60,36Z' : 'M-210,-36 h24 v72 h-24Z M-166,-36 h24 v72 h-24Z', '#fff', 0) + T(back ? 'REWIND' : 'PAUSE', 60, 28, 84, '#fff', { sw: 0, ls: 4 }))
        + tag('1 HOUR EARLIER', 540, 1180, 70, '#ffd23f', S, -3, pop(c.t, c.w('one') - .1), 'cap'); },
    // ---- leaving the apartment ----
    leave: c => { const tD = c.w('leaves') - .3, open = K(c.t, [[tD, 0], [tD + .5, 1], [c.end + .55, 1], [c.end + .7, 0]]), tH = c.w('first'), push = c.end + .2;
      const ox = K(c.t, [[0, 330], [push, 330], [push + .3, 560]], eo), os = K(c.t, [[push, 1], [push + .35, .55]]), gone = c.t > push + .35;
      const cx = K(c.t, [[tH + .4, 1250], [push - .1, 780], [push + .15, 560], [push + .5, 700]], eo);
      const world = doorway(c.T, open) + (gone ? '' : G(ox, 1640 - (1 - os) * 300, os, 0, O1({ flies: 1, ...act(c.t, [[0, 'worry'], [tD + .3, 'scream'], [tH + .6, 'fear']]), armL: AK(c.t, [[tD + .2, 'down'], [tD + .45, 'eyes']]), armR: AK(c.t, [[tD + .2, 'down'], [tD + .45, 'eyes']]), lean: K(c.t, [[tD + .3, 0], [tD + .6, -8]]), turn: .6, steam: c.t > tD + .5 && c.t < push }, c.T)))
        + G(cx, 1740, 1.2, 0, cat({ expr: c.t > push + .4 ? 'smug' : 'judge', look: [-12, 0], walk: c.t > tH + .4 && c.t < push + .15 ? c.t * 20 : null, paw: c.t > push - .1 && c.t < push + .3 ? 'up' : null }, c.T));
      return shot(c, [[0, 500, 1080, 1.25], [tD, 500, 1080, 1.25], [tD + .6, 540, 1100, 1.12], [c.d, 560, 1130, 1.2]], world) + dayBadge(c, 2, 'HAIR', '#ffd23f', .1, 2.6) + (c.t > tD + .5 && c.t < push ? G(300, 520, pop(c.t, tD + .5), -8, bubble('THE SUN?!', 0, 0, 64, 1, -1)) : ''); },
    // ---- the barbershop ----
    sal: c => { const tE = c.w('everything.');
      const world = barbershop(c.T) + chair(260, 1660, 1.0) + G(620, 1680, 1, 0, sal({ ...act(c.t, [[0, 'calm'], [c.w('thirty') - .1, 'proud'], [tE, 'smug']]), armR: AK(c.t, [[0, 'hip'], [.3, 'chin'], [tE - .2, 'chin'], [tE + .15, 'point']]), armL: 'hip', itemR: c.t < tE ? comb(0, -20, .32, 80 + Math.sin(c.t * 9) * 14, '#2c2a3a') : '', tilt: Math.sin(c.t * 2.5) * 3, eye: c.t > tE + .15 && c.t < tE + .7 ? 'closed' : null }, c.T))
        + (c.t > tE + .15 ? star4(700, 950, pop(c.t, tE + .15, .25), '#fff7b0', c.T * 80) : '');
      return shot(c, [[0, 560, 1040, 1.1], [c.d, 620, 980, 1.45]], world) + tag('BIG SAL', 800, 480, 80, '#ffd23f', S, 6, pop(c.t, c.w('Sal') - .1) * (1 - prog(c.t, c.d - .3, .2))); },
    seen: c => { const tT = c.w('this.') - .1, ox = K(c.t, [[0, -220], [1.0, 250]], eo), cy = K(c.t, [[tT + .1, 0], [tT + .5, 620]], t => t * t), talk = c.t > c.end + .35 && c.t < c.end + 1.75;
      const world = barbershop(c.T) + chair(CH[0], CH[1], 1.05)
        + G(ox, 1650, .95, 0, O1({ flies: 1, stink: 0, ...act(c.t, [[0, 'worry'], [tT + .4, 'awkward']]), walk: c.t < 1.0 ? c.t * 11 : null, armR: AK(c.t, [[tT + .5, 'down'], [tT + .8, 'wave']]), turn: .6, look: [14, 0] }, c.T))
        + G(820, 1680, 1, 0, sal({ ...act(c.t, [[0, 'calm'], [tT, 'shock'], [c.end + .35, 'fear']]), mouth: talk ? 'talk' : null, armL: AK(c.t, [[0, 'hold'], [tT, 'hold'], [tT + .2, 'cheek']]), armR: AK(c.t, [[tT, 'hip'], [tT + .2, 'cheek']]), turn: -.7, look: [-14, 0], itemL: c.t < tT + .1 ? G(0, -30, 1, 0, P('M-34,-50 h68 l-8,80 h-52Z', '#fff', 7) + E(0, -50, 34, 9, '#7a4a2a', 5)) : '', bang: pop(c.t, tT) * (1 - prog(c.t, tT + .9, .2)) }, c.T))
        + (c.t > tT + .1 ? G(700, 1250 + cy, 1, cy * .6, P('M-34,-50 h68 l-8,80 h-52Z', '#fff', 7)) + (cy >= 600 ? E(700, 1890, 120, 26, '#7a4a2a', 6) : '') : '');
      return shot(c, [[0, 520, 1010, 1.12], [tT, 560, 1000, 1.12], [tT + .2, 740, 960, 1.6, eo], [c.end + .3, 740, 960, 1.6], [c.d, 600, 1000, 1.2]], world) + (talk ? G(360, 600, pop(c.t, c.end + .35), -4, bubble('Mamma mia.', 0, 0, 66)) : ''); },
    combs: c => { const t1 = c.w('snaps'), t2 = c.w('second') - .2, t3 = c.w('never'), b = prog(c.t, t1, .55), two = c.t > t2;
      const cy = two ? K(c.t, [[t2, 560], [t2 + .5, 700], [t3, 720], [t3 + .25, 860]]) : K(c.t, [[0, 520], [t1 - .1, 700]]);
      const world = barbershop(c.T) + seat({ ...act(c.t, [[0, 'worry'], [t1, 'shock'], [t2, 'worry'], [t3, 'fear']]), look: [0, -18], flies: 1, sq: two && c.t > t3 ? K(c.t, [[t3, 1], [t3 + .15, .94], [t3 + .4, 1.02], [t3 + .6, 1]]) : 1 }, c)
        + (!two && b <= 0 ? comb(600, cy, 1.5, -70) : '') + (!two && b > 0 ? [-1, 1].map(m => G(600 + m * b * 260, 700 - Math.sin(b * 3.14) * 230 + b * 300, 1.5, -70 + m * b * 260, `<clipPath id="c${m}"><rect x="${m < 0 ? -120 : 0}" y="-60" width="120" height="140"/></clipPath><g clip-path="url(#c${m})">${comb(0, 0, 1, 0)}</g>`)).join('') : '')
        + (two && c.t < t3 + .25 ? G(600, cy, 1.5 * (c.t > t3 ? 1 - prog(c.t, t3, .25) * .7 : 1), -70, comb(0, 0, 1, 0, '#7fd8ff')) : '')
        + G(960, 1680, 1, 0, sal({ ...act(c.t, [[0, 'determined'], [t1 + .1, 'confused'], [t2, 'determined'], [t3 + .2, 'fear']]), goggles: 1, armR: two ? AK(c.t, [[t2, 'out'], [t2 + .5, [60, -640, -210, -800]], [t3 + .3, [60, -640, -210, -800]], [t3 + .6, 'cheek']]) : AK(c.t, [[0, [100, -600, -150, -760]], [t1, [60, -640, -210, -800]], [t1 + .3, 'hold']]), armL: 'hip', turn: -.6, look: [-12, -8], qmark: !two && c.t > t1 + .2 ? pop(c.t, t1 + .2) : 0 }, c.T))
        + (b > 0 && !two ? G(330, 620, pop(c.t, t1) * (1 - prog(c.t, t1 + .8, .2)), -10, T('SNAP!', 0, 0, 170, '#ff5d5d', { font: 'comic', sw: 28, stroke: '#fff' })) : '') + (c.t > t3 + .2 ? G(330, 620, pop(c.t, t3 + .2), 8, T('GULP', 0, 0, 160, '#9be564', { font: 'comic', sw: 28 })) : '');
      return shot(c, [[0, 640, 920, 1.25], [t2, 640, 900, 1.25], [t3, 620, 880, 1.4]], world); },
    fly: c => { const k = eo((c.t - .5) / 2.2), x = lerp(628, 1000, k), y = lerp(690, 420, k) + Math.sin(c.t * 7) * 14, tD = c.w('deposit') - .1;
      const world = barbershop(c.T) + seat({ expr: 'confused', look: [14, -16], turn: .4 }, c) + G(470, 700, 1, -10 + (c.t > .5 ? 8 : 0), L('M0,0 V70', S, 12) + L('M0,0 V70', '#c98b4a', 6) + R(-100, -74, 200, 80, 10, '#fff', 6) + T(c.t > .5 ? 'MOVED OUT' : 'RENT PAID', 0, -20, 34, c.t > .5 ? '#e0352f' : '#1f9d6b', { font: 'fun', sw: 0 })) + bigFly(x, y, 2.6, c.T, { case: 1, hat: 1 });
      return shot(c, [[0, 600, 800, 1.9], [c.d, 680, 760, 1.75]], world) + G(330, 560, pop(c.t, tD), -6, bubble('I want my\ndeposit back.', 0, 0, 56, 1, -1)); },
    tools: c => { const tG = c.w('goes') - .1, tC = c.w('comes') - .2, tB = c.w('big') - .1, sx = K(c.t, [[tG, 960], [tG + .9, 1450], [tC, 1450], [tC + .9, 960]]), walking = (c.t > tG && c.t < tG + .9) || (c.t > tC && c.t < tC + .9), has = c.t > tC;
      const world = barbershop(c.T) + seat({ ...act(c.t, [[0, 'confused'], [tC + .5, 'worry'], [tB, 'fear']]), look: [16, 0], turn: .7, flies: 0 }, c)
        + G(sx, 1680, 1, 0, sal({ ...act(c.t, [[0, 'think'], [tC, 'determined']]), mouth: has ? 'grit' : null, goggles: 1, walk: walking ? c.t * 12 : null, armR: has ? AK(c.t, [[tC, 'hold'], [tB, 'hold'], [tB + .3, [170, -760, -30, -960]]]) : 'chin', armL: 'hip', turn: c.t > tG && c.t < tG + .9 ? .8 : -.6, itemR: has ? G(0, 0, 1, K(c.t, [[tB, 60], [tB + .3, -18]]), trimItem(c)) : '' }, c.T));
      return shot(c, [[0, 640, 960, 1.15], [tB, 640, 960, 1.15], [tB + .35, 590, 880, 1.5, eo]], world) + (c.t > tB ? G(300, 520, pop(c.t, tB, .25) * (1 + Math.sin(c.T * 40) * .03), -10, T('VRRRR', 0, 0, 150, '#ffd23f', { font: 'comic', sw: 26 })) : ''); },
    cut: c => { const fl = (t0, x1, y1, item) => { const q = prog(c.t, t0 - .1, .7); return q <= 0 ? '' : G(lerp(540, x1, eo(q)), lerp(760, y1, q) - Math.sin(q * 3.14) * 340, pop(c.t, t0 - .1, .2), q * 420, item); };
      let puffs = ''; for (let i = 0; i < 11; i++) { const a = i * .571 + c.T * 2.2, r = 150 + Math.sin(c.T * 6 + i) * 34; puffs += C(540 + Math.cos(a) * r, 760 + Math.sin(a) * r * .7, 95 + Math.sin(c.T * 9 + i * 2) * 16, i % 3 ? '#f6e3c8' : '#f2a766', 7); }
      let bits = ''; for (let i = 0; i < 16; i++) { const q = (c.T * 1.3 + rnd(i)) % 1, a = rnd(i + 20) * 6.28; bits += P(`M0,0 l22,-34 l10,36Z`, '#e8742a', 4, `transform="translate(${540 + Math.cos(a) * q * 520} ${760 + Math.sin(a) * q * 380 + q * q * 260}) rotate(${q * 500 + i * 40})" opacity="${1 - q}"`); }
      const world = barbershop(c.T) + seat({ ...act(c.t, [[0, 'scream'], [c.w('remote') + .5, 'wow']]), hair: 'cut', armL: 'up', armR: AK(c.t, [[0, 'up'], [c.w('remote') + .5, 'reach']]), shiver: 1 }, c) + puffs + C(540, 760, 150, '#f6e3c8', 0) + bits
        + G(960 + Math.sin(c.T * 50) * 4, 1680, 1, 0, sal({ expr: 'determined', mouth: 'grit', goggles: 1, armR: [80, -680, -230 + Math.sin(c.T * 9) * 60, -900 + Math.cos(c.T * 7) * 40], armL: 'hip', turn: -.6, itemR: G(0, 0, .7, -30, trimItem(c)), lean: -6 }, c.T))
        + fl(c.w('sock.'), 180, 1150, sock(0, 40, 1.5, 0, '#fff')) + fl(c.w('fries.') - .25, 250, 620, fries(0, 60, 1.2)) + fl(c.w('fries.'), 880, 1000, fries(0, 60, 1.2)) + fl(c.w('remote'), 760, 1210, remote(0, 60, 1.6));
      return shot(c, [[0, 600, 900, 1.25], [c.d, 600, 920, 1.15]], world) + tag('LOST IN MARCH', 760, 560, 52, '#ff5d5d', '#fff', 6, pop(c.t, c.w('March.') - .15), 'cap'); },
    spin: c => { const t0 = c.w('spins'), sp = c.t > t0, a = sp ? (c.t - t0) * (14 - (c.t - t0) * 4) : 0, sx = Math.cos(a);
      const world = barbershop(c.T) + G(CH[0], CH[1], [Math.max(.1, Math.abs(sx)), 1], 0, chair(0, 0, 1.25) + L('M-150,-880 q150,-60 300,0', '#e8742a', 26)) + (sp ? speedLines(c.T, '#fff', 14) : '')
        + G(860, 1680, 1, 0, sal({ ...act(c.t, [[0, 'proud'], [t0, 'determined']]), armR: AK(c.t, [[0, 'hip'], [t0 - .2, [140, -480, -40, -520]], [t0 + .2, 'out']]), armL: 'hip', turn: -.6 }, c.T));
      return shot(c, [[0, 600, 950, 1.15], [c.d, 560, 900, 1.4]], world) + (sp ? '' : tag('. . .', 300, 600, 110, '#fff', S, 0, 1 + Math.sin(c.T * 8) * .05)); },
    reveal: c => { const k = pop(c.t, 0, .45);
      const world = barbershop(c.T) + `<rect width="${W}" height="${H}" fill="#fff6c9" opacity=".18"/>` + chair(CH[0], CH[1], 1.05) + G(CH[0], 1600, 1, 0, O2({ sit: 1, stink: 0, ...act(c.t, [[0, 'shock'], [.7, 'wow'], [c.end + .2, 'dazzled']]), armR: AK(c.t, [[.5, 'grip'], [.9, [250, -640, 170, -850]]]), armL: 'grip', sq: K(c.t, [[0, .9], [.2, 1.05], [.4, 1]]) }, c.T)) + sparkles(c.T, 540, 760, 400, 10, '#fff')
        + G(990, 1680, .95, 0, sal({ expr: 'proud', armR: 'flex', armL: 'hip', turn: -.5 }, c.T));
      return shot(c, [[0, 540, 860, 1.9], [.6, 540, 880, 1.55, eo], [c.d, 560, 900, 1.4]], world) + arrow(840, 640, pop(c.t, c.w('forehead!') - .1), 180, '#ff5d5d') + tag('NEW!', 860, 520, 70, '#fff', '#e0352f', 8, pop(c.t, c.w('forehead!') - .1), 'cap'); },
    glow: c => { const world = barbershop(c.T) + chair(CH[0], CH[1], 1.05) + G(CH[0], 1600, 1, 0, O2({ sit: 1, stink: 0, expr: 'grin', armR: 'fist', armL: 'grip', hop: -Math.abs(Math.sin(c.t * 7)) * 14 }, c.T))
        + G(980, 1680, .95, 0, sal({ expr: 'cry', armR: AK(c.t, [[0, 'flex'], [.4, 'eyes']]), armL: 'chest', turn: -.4, itemR: c.t > .4 ? R(-50, -30, 100, 70, 10, '#fff', 6) : '' }, c.T)) + sparkles(c.T, 540, 900, 460, 7);
      return shot(c, [[0, 560, 900, 1.4], [c.d, 600, 940, 1.2]], world) + G(250, 720, pop(c.t, .3) * (1 + Math.sin(c.T * 8) * .04), -8, T('+8%', 0, 0, 190, '#9be564', { sw: 36 })); },
    // ---- racing home, then the call ----
    run: c => { const x = K(c.t, [[0, -150], [c.d, 1250]], t => t), k = pop(c.t, 0, .3); let lines = ''; for (let i = 0; i < 8; i++) lines += L(`M${x - 220 - rnd(i) * 300},${1000 + i * 70} h${-120 - rnd(i + 4) * 160}`, '#fff', 10);
      const world = street(c.T, { dusk: 1, shop: 1 }) + lines + G(x, 1660 - Math.abs(Math.sin(c.t * 22)) * 26, 1, 0, O2({ stink: 0, expr: 'worry', mouth: 'grit', walk: c.t * 22, lean: 14, armL: [200, -470, 260, -400], armR: [200, -420, 90, -330], sweat: 1, turn: .8 }, c.T));
      return shot(c, [[0, 500, 1020, 1.1], [c.d, 600, 1020, 1.1]], world) + G(540, 540, k, -3, R(-250, -110, 500, 220, 30, '#15131f', 10) + T('5:58', 0, 66, 190, Math.sin(c.T * 12) > 0 ? '#ff5d5d' : '#ff9a9a', { sw: 0, ls: 6 })); },
    call: c => { const said = c.t > c.end + .3, talk = said && c.t < c.end + 2.5;
      return callUI(c, { ...act(c.t, [[0, 'calm'], [c.w('Zoe') + .1, 'happy'], [c.end + .3, 'wow']]), mouth: talk ? 'talk' : null, armR: AK(c.t, [[c.w('Zoe'), 'down'], [c.w('Zoe') + .3, 'wave'], [c.end + .2, 'wave'], [c.end + .5, 'cheek']]), tilt: Math.sin(c.T * 2) * 3 }, { ...act(c.t, [[0, 'fear'], [c.end + .9, 'proud']]), blush: said ? 2 : 0, look: [-8, -6] })
        + (said ? G(700, 500, pop(c.t, c.end + .3), 3, bubble('Whoa! Nice\nhaircut!', 0, 0, 60, 1, 1)) : '') + G(540, 200, pop(c.t, 0, .3), 0, R(-170, -60, 340, 110, 26, '#15131f', 8) + T('6:00', 0, 30, 84, '#9be564', { sw: 0, ls: 4 })); },
    smile: c => { const tS = c.w('smiles.') - .1, fr = c.t > c.end + .25, big = K(c.t, [[tS, 1], [tS + .3, 1.5], [c.end + .15, 1.5], [c.end + .4, 1]]);
      return callUI(c, { ...act(c.t, [[0, 'happy'], [c.end + .25, 'shut']]), armR: 'cheek', sweat: fr, tilt: fr ? -4 : Math.sin(c.T * 2) * 3 }, { ...act(c.t, [[0, 'proud'], [tS, 'grin']]), mouth: 'grin', blush: 2, look: [-8, -6] }, { big })
        + (c.t > tS + .25 && c.t < c.end + .15 ? ring(540, 1130, 150, '#ffd23f', pop(c.t, tS + .25, .25)) : '') + (fr ? G(720, 500, pop(c.t, c.end + .4), 3, bubble('. . .', 0, 0, 70, 1, 1)) : ''); },
    butter: c => { const tB = c.w('butter.');
      const world = `<g filter="url(#soft)">${bedroom(0)}</g><rect width="${W}" height="${H}" fill="#15131f" opacity=".3"/>` + G(480, 2260, 2.1, 0, O2({ stink: 0, ...act(c.t, [[0, 'awkward'], [tB + .5, 'shut']]), sweat: 1 }, c.T));
      return world + G(820, 1150, pop(c.t, tB - .4), 0, T('=', -190, 30, 180, '#fff', { sw: 30 }) + butter(40, 0, 1.25, -6)) + tag('100% MATCH', 780, 1260, 56, '#ffd23f', S, -3, pop(c.t, tB), 'cap'); },
    coffee: c => { const said = c.t > c.end + .3, talk = said && c.t < c.end + 2.5;
      return callUI(c, { ...act(c.t, [[0, 'think'], [c.end + .3, 'happy']]), mouth: talk ? 'talk' : null, armR: AK(c.t, [[c.end + .2, 'cheek'], [c.end + .5, 'point']]), tilt: Math.sin(c.T * 2) * 3 }, { ...act(c.t, [[0, 'shut'], [c.end + 1.4, 'fear']]), look: [-8, -6] })
        + (said ? G(660, 500, pop(c.t, c.end + .3), 3, bubble('Coffee tomorrow?\nIn person!', 0, 0, 58, 1, 1)) : ''); },
    close: c => { const tF = c.w('foot') - .1, tT = c.w('teeth.') - .1, tH = c.w('hoodie.') - .1, zk = eo((c.t - c.w('she') + .1) / .5);
      const world = bedroom(c.T) + `<rect width="${W}" height="${H}" fill="#15131f" opacity=".35"/>` + G(760 + (1 - zk) * 500, 1640, .95, 0, person({ ...ZOE, ...act(c.t, [[0, 'happy'], [tT, 'shut'], [tH - .4, 'disgust']]), armL: AK(c.t, [[tH - .5, 'down'], [tH - .2, 'nose']]), turn: -.6, lean: K(c.t, [[tH - .5, 0], [tH - .1, 7]]) }, c.T), .8)
        + G(330, 1640, .95, 0, O2({ flies: 0, ...act(c.t, [[0, 'awkward'], [tT, 'shut'], [tH, 'fear']]), turn: .6, look: [14, 0] }, c.T)) + stink(c.T, 330, 1250, c.t > tH - .5 ? 4 : 0, '#a6e05a', 90)
        + (c.t > tF ? G(545, 870, pop(c.t, tF), 0, L('M-110,0 H110', S, 22) + L('M-110,0 H110', '#ffd23f', 12) + L('M-110,-30 v60 M110,-30 v60', S, 12) + tag('1 FOOT', 0, -70, 50, '#ffd23f', S, 0, 1, 'cap')) : '') + ring(330, 1080, 120, '#ffd23f', pop(c.t, tT, .25)) + ring(330, 1290, 140, '#7fd8ff', pop(c.t, tH, .25));
      return shot(c, [[0, 500, 1060, 1.15], [tT, 540, 1080, 1.25], [c.d, 540, 1100, 1.25]], world) + tag('TOMORROW · 12:00', 540, 420, 62, '#15131f', '#ffd23f', -2, pop(c.t, .1), 'cap'); },
    choice: c => vote(c, V, 0), optA: c => vote(c, V, 1), optB: c => vote(c, V, 2), outro: c => vote(c, V, 3),
  };
})();
