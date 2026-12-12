// Day 1 drawings: one function per scene id in day01.script.js
(() => {
  const V = {
    a: { word: 'HAIR', col: '#ffd23f', bg: '#5b2a86', sub: 'he finally faces a barber', draw: c => O1({ expr: 'worry', stink: 0, look: [0, -14] }, c.T), icon: c => scissors(0, 14, .52, 0, 16 + Math.sin(c.T * 8) * 12) },
    b: { word: 'ROOM', col: '#7fd8ff', bg: '#0f7f8c', sub: 'he cleans up this biohazard', draw: c => O1({ expr: 'disgust', stink: 0, seed: 1, look: [10, 6] }, c.T), icon: c => broom(0, 56, .5, 14 + Math.sin(c.T * 6) * 10) },
    next: 'DAY 2',
  };
  // the tenant: a fly that lives on top of Otis's head from the first shot on (world coordinates)
  const tenant = (c, rent = 1) => bigFly(628, 652 + Math.sin(c.T * 2.4 + .6) * 5, 2.3, c.T, { case: 1, still: 0 }) + G(470, 660 + Math.sin(c.T * 2.4 + .6) * 5, rent, -10, L('M0,0 V70', S, 12) + L('M0,0 V70', '#c98b4a', 6) + R(-92, -74, 184, 80, 10, '#fff', 6) + T('RENT PAID', 0, -20, 34, '#1f9d6b', { font: 'fun', sw: 0 }));
  // the wedding card held in two hands (front, back, or mid-flip)
  const card = (c, flip, front, back) => { const sx = Math.abs(Math.cos(flip * Math.PI)), isBack = flip > .5, wob = Math.sin(c.T * 2.1) * 1.2;
    return `<g filter="url(#soft)">${doorway(0)}</g><rect width="${W}" height="${H}" fill="#15131f" opacity=".45"/>` + G(540, 820 + Math.sin(c.T * 1.7) * 6, 1, wob, G(0, 0, [Math.max(.03, sx) * .88, .88], 0, R(-390, -500, 780, 1000, 30, '#fffdf6', 10) + (isBack ? back : front))
      + L('M-520,1200 Q-470,700 -330,470', S, 150) + L('M-520,1200 Q-470,700 -330,470', '#7fae5a', 134) + L('M520,1200 Q470,700 330,470', S, 150) + L('M520,1200 Q470,700 330,470', '#7fae5a', 134) + E(-318, 440, 70, 96, '#f3c7a1', 8, 'transform="rotate(24 -318 440)"') + E(318, 440, 70, 96, '#f3c7a1', 8, 'transform="rotate(-24 318 440)"')); };
  const front = c => R(-354, -464, 708, 928, 18, 'none', 5, 'stroke="#d4a72c"') + T('ROB & JENNA', 0, -270, 104, S, { font: 'fun', sw: 0 }) + T('are getting married!', 0, -170, 62, '#b3312e', { font: 'body', sw: 0 }) + C(-46, -20, 76, 'none', 22, 'stroke="#d4a72c"') + C(46, -20, 76, 'none', 22, 'stroke="#d4a72c"') + star4(92, -110, .7 + Math.sin(c.T * 6) * .15, '#7fd8ff', c.T * 50) + T('BEST MAN: OTIS', 0, 200, 70, S, { sw: 0 }) + T('(please shower)', 0, 276, 50, '#777', { font: 'body', sw: 0 });
  window.ART = {
    // ---- cold open: the camera starts on top of his head ----
    hook: c => { const p = K(c.t, [[0, [1090, 300]], [.45, [760, 470]], [.74, [628, 652]], [.84, [628, 628]], [.96, [628, 652]]]), landed = c.t > .96, up = c.t > c.w('hair.') - .15;
      const world = bedroom(c.T) + G(540, 1600, 1, 0, O1({ flies: 0, stink: 0, ...act(c.t, [[0, 'sleepy'], [.8, 'confused'], [c.w('hair.') - .15, 'suspicious']]), look: up ? [8, -18] : c.t > .8 ? [4, -10] : undefined, armL: 'hold', armR: 'hold', itemL: controller, hs: c.t > .74 && c.t < 1 ? 1 : 0 }, c.T)) + (landed ? tenant(c, pop(c.t, c.w('rent.') + .1, .3)) : bigFly(p[0], p[1] + Math.sin(c.t * 30) * 6, 2.3, c.T, { case: 1 }));
      return shot(c, [[0, 640, 720, 2.1], [1.2, 590, 770, 2.0], [c.d, 560, 790, 1.9]], world); },
    otis: c => { const tw = c.w('Otis.'), wave = c.t > tw - .1 && c.t < tw + 1.2, n = Math.round(41 * eio((c.t - c.w('forty-one') + .35) / .7));
      const aR = AK(c.t, [[0, 'hold'], [tw - .15, 'hold'], [tw + .15, 'wave'], [tw + 1.0, 'wave'], [tw + 1.3, 'hold']]); if (wave) aR[2] += Math.sin(c.t * 16) * 26;
      const world = bedroom(c.T) + G(430, 520, pop(c.t, c.w('forty-one') - .35) * .6, 5, R(-170, -150, 340, 300, 24, '#fff', 9) + R(-170, -150, 340, 84, 24, '#e0352f', 9) + T('DAYS INSIDE', 0, -92, 46, '#fff', { sw: 0 }) + T(String(n), 0, 110, 190, S, { sw: 0 }))
        + G(540, 1600, 1, 0, O1({ flies: 0, stink: 0, ...act(c.t, [[0, 'suspicious'], [tw - .15, 'calm'], [c.w('forty-one'), 'awkward']]), armL: 'hold', armR: aR, itemL: controller, tilt: wave ? Math.sin(c.t * 8) * 3 : 0 }, c.T)) + tenant(c);
      return shot(c, [[0, 560, 790, 1.9], [1.1, 540, 1010, 1.02, eo], [c.d, 540, 1000, 1.06]], world); },
    stain: c => { const tO = c.w('older'), tE = c.end + .2, picked = c.t > tO + .32, eaten = c.t > tE + .12;
      const aR = AK(c.t, [[0, 'down'], [tO - .1, 'down'], [tO + .3, [205, -400, 66, -388]], [tE - .35, [215, -420, 80, -420]], [tE + .1, [190, -470, 26, -590]], [tE + .5, [190, -470, 26, -590]], [tE + .8, 'down']]);
      const world = bedroom(c.T) + G(540, 1600, 1, 0, O1({ flies: 0, stink: 0, stain: picked ? 2 : 1, ...act(c.t, [[0, 'neutral'], [tO + .32, 'think'], [tE + .12, 'happy']]), look: eaten ? undefined : [4, 16], nod: eaten ? Math.abs(Math.sin(c.t * 14)) * 8 : K(c.t, [[0, 0], [.5, 12]]), armL: 'down', armR: aR, itemR: picked && !eaten ? C(0, -34, 15, '#a8321f', 5) : '' }, c.T)) + tenant(c);
      return shot(c, [[0, 540, 1000, 1.06], [.8, 585, 1180, 2.0], [tE - .3, 585, 1180, 2.0], [tE + .2, 560, 1010, 1.75]], world)
        + tag('EST. 2021', 770, 620, 70, '#ff9f1c', S, -6, pop(c.t, tO - .05) * (1 - prog(c.t, tE - .3, .2))) + G(830, 560, pop(c.t, tE + .3), 6, bubble('still\ncrunchy.', 0, 0, 56)); },
    // ---- the cat ----
    cat: c => { const x = K(c.t, [[0, 470], [1.5, 880]]), moving = c.t < 1.5, k = eo((c.t - 1.55) / .5);
      const world = bedroom(c.T) + G(300, 1600, .9, 0, O1({ flies: 0, ...act(c.t, [[0, 'calm'], [.7, 'sad']]), turn: K(c.t, [[0, 0], [.6, .9]]), look: [14, 8], armR: AK(c.t, [[0, 'down'], [.5, 'reach'], [1.5, 'reach'], [2.0, 'down']]), armL: 'down' }, c.T)) + bigFly(385, 760, 2, c.T, { case: 1 })
        + (k > 0 ? `<path d="M420,1500 H${lerp(420, 750, k)}" stroke="#fff" stroke-width="12" stroke-dasharray="26 22" stroke-linecap="round"/>` + tag('SAFE DISTANCE', 585, 1440, 44, '#ffd23f', S, -2, k, 'cap') : '')
        + G(x, 1700, 1.25, 0, cat({ expr: moving ? 'side' : 'judge', pin: 1, look: moving ? [10, 0] : [-10, 0], walk: moving ? c.t * 16 : null, tail: moving ? 6 : 2.2, tilt: moving ? 0 : -4 }, c.T));
      return shot(c, [[0, 470, 1200, 1.18], [1.7, 600, 1250, 1.18]], world) + tag('MR. BISCUIT', 770, 660, 60, '#ff9f1c', S, 4, pop(c.t, c.w('Mister') - .1) * (1 - prog(c.t, c.d - .25, .2))); },
    // ---- the envelope ----
    door: c => { const tS = c.w('slides') - .25, k = eo((c.t - tS) / .8), arrived = c.t > tS + .5, ox = K(c.t, [[tS + .7, -260], [tS + 2.0, 250]], eo), walking = c.t > tS + .7 && c.t < tS + 2.0;
      const sh = K(c.t, [[0, 900], [tS - .1, 540], [tS + .5, 540], [tS + 1.1, 120]]);
      const world = doorway(c.T) + `<rect x="270" y="1240" width="540" height="14" fill="#fff3c4"/><rect x="${sh - 90}" y="1240" width="70" height="14" fill="#2c2a3a"/><rect x="${sh + 20}" y="1240" width="70" height="14" fill="#2c2a3a"/>`
        + G(730, 1740, 1.1, 0, cat({ ...(arrived ? { expr: c.t < tS + 1.0 ? 'hiss' : 'side', look: [-12, 6] } : { expr: 'sleep' }), hop: arrived ? -Math.max(0, Math.sin((c.t - tS - .5) / .4 * Math.PI)) * 90 * (c.t < tS + .9 ? 1 : 0) : 0 }, c.T))
        + (k > 0 ? envelope(540 + Math.sin(c.t * 3) * 5, lerp(1262, 1560, k), lerp(.3, 1.05, k), lerp(-40, 6, k)) + (k > .95 ? sparkles(c.T, 540, 1540, 250, 5) : '') : '')
        + G(ox, 1640, .95, 0, O1({ flies: 1, expr: 'confused', qmark: pop(c.t, tS + 1.6), look: [14, 14], walk: walking ? c.t * 11 : null, turn: .7 }, c.T));
      return shot(c, [[0, 540, 1130, 1.4], [tS + .2, 540, 1220, 1.4], [c.d, 500, 1260, 1.14]], world); },
    invite: c => { const k = eo(c.t / .4), tB = c.w('best'), dash = prog(c.t, tB - .1, .5) * 1500;
      return G(0, (1 - k) * 1400, 1, 0, card(c, 0, front(c) + `<ellipse cx="0" cy="182" rx="320" ry="64" fill="none" stroke="#e0352f" stroke-width="12" stroke-dasharray="${dash} 2000" transform="rotate(-3)"/>`)) + G(540, 1195, pop(c.t, c.w('thirty') - .05, .28) * .7, -7, R(-330, -90, 660, 180, 20, '#fffdf6', 0, 'opacity=".9"') + R(-330, -90, 660, 180, 20, 'none', 16, 'stroke="#e0352f"') + T('IN 30 DAYS', 0, 46, 130, '#e0352f', { sw: 0 })); },
    note: c => { const f = eio((c.t - c.w('back.') + .3) / .5), tZ = c.w('Zoe.');
      return card(c, f, front(c), G(0, -60, 1, -5, R(-310, -260, 620, 520, 6, '#fff3a6', 8) + T('Save me', 0, -100, 112, '#3d4f7c', { font: 'comic', sw: 0 }) + T('a dance?', 0, 22, 112, '#3d4f7c', { font: 'comic', sw: 0 }) + T('— Zoe', 110, 172, 124, '#e0357a', { font: 'comic', sw: 0 }) + heart(-190, 150, 1.1 * pop(c.t, tZ) * (1 + Math.sin(c.T * 8) * .06), '#ff4d7e', -14)) + R(-60, -350, 120, 50, 6, '#ff8fc7', 6, 'opacity=".9"'))
        + (c.t > tZ ? sparkles(c.T, 540, 820, 500, 7, '#fff') + [0, 1, 2, 3, 4].map(i => { const q = ((c.t - tZ) * .5 + i / 5) % 1; return heart(200 + rnd(i) * 680, 1500 - q * 1300, .5 + rnd(i + 4) * .6, i % 2 ? '#ff4d7e' : '#ff8fb0', Math.sin(c.T * 2 + i) * 20); }).join('') : ''); },
    // ---- Zoe ----
    zoe: c => { const t2 = c.w('never') - .1, dream = c.t < t2, pk = dream ? pop(c.t, .1, .4) : Math.max(0, 1 - (c.t - t2) / .12);
      let h = ''; if (dream) for (let i = 0; i < 6; i++) { const q = (c.T * .3 + i / 6) % 1; h += heart(140 + rnd(i) * 800, 1500 - q * 1000, .5 + rnd(i + 5) * .7, i % 2 ? '#ff4d7e' : '#ff8fb0', Math.sin(c.T * 2 + i) * 20); }
      const cloud = G(590, 330, pk, 0, [[-190, 20, 120], [-70, -70, 150], [90, -60, 160], [200, 30, 120], [0, 60, 170], [120, 80, 130], [-120, 80, 130]].map(p => C(p[0], p[1], p[2], '#fff', 9)).join('') + [[-190, 20, 116], [-70, -70, 146], [90, -60, 156], [200, 30, 116], [0, 60, 166], [120, 80, 126], [-120, 80, 126]].map(p => C(p[0], p[1], p[2], '#fff', 0)).join('')
        + `<clipPath id="th"><circle cx="0" cy="10" r="190"/></clipPath><g clip-path="url(#th)"><rect x="-200" y="-200" width="400" height="420" fill="#ffd6e6"/>${G(0, 560, .82, 0, person({ ...ZOE, expr: 'happy', armR: 'wave', tilt: Math.sin(c.T * 3) * 3 }, c.T))}</g>` + star4(-170, -110, .6, '#ffd23f', c.T * 60) + star4(190, -90, .5, '#ffd23f', -c.T * 60));
      const world = bedroom(c.T) + (pk > 0 ? C(690, 590, 34 * pk, '#fff', 8) + C(650, 660, 20 * pk, '#fff', 7) + cloud : '') + h
        + G(540, 1600, 1, 0, O1({ flies: 0, stink: 0, ...act(c.t, [[0, 'love'], [t2, 'shut'], [t2 + .9, 'sad']]), blush: dream ? 2 : 0, sweat: !dream, armL: AK(c.t, [[0, 'down'], [.4, 'cheek'], [t2, 'cheek'], [t2 + .3, 'down']]), armR: AK(c.t, [[0, 'down'], [.4, 'cheek'], [t2, 'cheek'], [t2 + .3, 'down']]), tilt: dream ? Math.sin(c.T * 2) * 5 : 0, sq: dream ? 1 : K(c.t, [[t2, 1], [t2 + .15, .93], [t2 + .4, 1]]) }, c.T)) + bigFly(628, 652, 2.3, c.T, { case: 1 });
      return shot(c, [[0, 560, 800, 1.2], [t2 - .2, 560, 780, 1.26], [t2 + .4, 540, 900, 1.55]], world) + tag('WORDS SPOKEN TO ZOE: 0', 540, 420, 52, '#fff', '#e0352f', -2, pop(c.t, c.w('spoken') - .1), 'cap'); },
    // ---- the mirror ----
    mirror: c => { const x = K(c.t, [[0, 1050], [1.1, 540]], eo), walking = c.t < 1.1, tT = c.w('tries') - .1, tS = c.w('smile.') - .2;
      const world = bathroom(c.T) + mirrorFrame(G(x, 1700, 1.12, 0, O1({ stink: 0, flies: 1, ...act(c.t, [[0, 'neutral'], [tT, 'determined'], [tS, 'grin']]), walk: walking ? c.t * 11 : null, armR: AK(c.t, [[0, 'down'], [tT, 'down'], [tT + .25, 'head'], [tS - .1, 'head'], [tS + .2, 'down']]), sq: K(c.t, [[tS - .3, 1], [tS - .1, .95], [tS + .1, 1.03], [tS + .3, 1]]), tilt: c.t > tS ? Math.sin(c.t * 3) * 2 : 0 }, c.T)) + (c.t > tS + .15 ? star4(600, 1050, pop(c.t, tS + .15, .25) * (1 + Math.sin(c.T * 10) * .2), '#fff7b0', c.T * 90) : '')) + sink(c.T);
      return shot(c, [[0, 540, 900, 1.0], [tS, 540, 860, 1.08], [c.d, 540, 830, 1.2]], world); },
    crack: c => { const t0 = c.w('quits.') - .05, sh = shake(c.t, t0, .5, 22), cy = K(c.t, [[t0 + .75, 2500], [t0 + 1.05, 1960]], back);
      const world = G(sh[0], sh[1], 1, 0, bathroom(c.T) + mirrorFrame(G(540, 1700, 1.12, 0, O1({ stink: 0, flies: 1, ...act(c.t, [[0, 'grin'], [t0 + .15, 'shock'], [t0 + 1.0, 'cry']]), armL: AK(c.t, [[t0 + .1, 'down'], [t0 + .3, 'cheek']]), armR: AK(c.t, [[t0 + .1, 'down'], [t0 + .3, 'cheek']]) }, c.T)), prog(c.t, t0, .3)) + sink(c.T));
      return shot(c, [[0, 540, 830, 1.2], [t0, 540, 830, 1.2], [t0 + .15, 540, 840, 1.32, eo], [c.d, 540, 860, 1.22]], world) + G(800, 460, pop(c.t, t0) * (1 - prog(c.t, t0 + .9, .2)), 12, T('CRACK!', 0, 0, 140, '#ff5d5d', { font: 'comic', sw: 26, stroke: '#fff' })) + G(250, cy, 1.7, 6, cat({ paw: 'eyes', expr: 'judge' }, c.T)); },
    mission: c => { const tB = c.w('brand') - .2, tY = c.w('you') - .1;
      const aR = AK(c.t, [[0, 'down'], [tB, 'down'], [tB + .22, 'fist'], [tY - .1, 'fist'], [tY + .15, 'point']]);
      const world = bathroom(c.T) + G(40, 300, .5, -3, mirrorFrame('', 1)) + G(900, 1760, 1.2, 0, cat({ expr: c.t > tB ? 'roll' : 'judge', look: c.t > tB ? [0, -12] : [-12, 0] }, c.T))
        + G(580, 1650, 1, 0, O1({ flies: 1, stink: 0, ...act(c.t, [[0, 'sad'], [tB, 'determined'], [tY, 'grin']]), armR: aR, armL: c.t > tY ? 'hip' : 'down', hop: -Math.max(0, Math.sin((c.t - tB) / .35 * Math.PI)) * 50 * (c.t > tB && c.t < tB + .35 ? 1 : 0), itemR: c.t > tY + .1 ? G(22, -26, 1.2, 0, R(-13, -64, 26, 70, 13, '#f3c7a1', 7)) : '' }, c.T));
      return shot(c, [[0, 580, 1020, 1.12], [tB, 580, 1010, 1.18], [tY, 580, 990, 1.18], [tY + .3, 580, 960, 1.36, eo]], world) + G(540, 560, pop(c.t, tY, .28) * (1 + Math.sin(c.T * 9) * .03), -5, T('YOU', 0, 0, 220, '#ffd23f', { sw: 44 })); },
    // ---- the cliffhanger ----
    buzz: c => { const t1 = c.w("It's") - .15, up = eo((c.t - t1) / .45), tv = c.w('then...') + .1, vib = c.t > tv && c.t < t1 ? Math.sin(c.t * 80) * 5 : 0, typing = c.t > c.end + .05 && c.t < c.end + .6;
      const m = [{ text: 'OTIS!! Best man?!', k: prog(c.t, t1 + .35, .25) }, { text: 'Video call tomorrow\nat 6?', k: prog(c.t, c.w('Video'), .25) }, { text: 'We need to plan the\nwedding dance!', k: prog(c.t, c.w('plan'), .25) }, { me: 1, text: 'sure!!', k: prog(c.t, c.end + .6, .2) }];
      const scr = chatScreen(c.T, 'Zoe', m, (c.t > t1 + .7 && c.t < c.w('Video')) || (c.t > c.w('Video') + .5 && c.t < c.w('plan')));
      const world = bathroom(c.T) + G(40, 300, .5, -3, mirrorFrame('', 1)) + sink(c.T);
      return shot(c, [[0, 620, 1150, 1.7], [t1, 620, 1180, 2.0]], world) + `<rect width="${W}" height="${H}" fill="#15131f" opacity="${.6 * up}"/>`
        + phone(lerp(660, 540, up) + vib, lerp(1130, 900, up), lerp(.36, 1.32, up), lerp(78, -2, up) + vib * .4, up > .5 ? scr : `<rect x="-226" y="-496" width="452" height="992" fill="${c.t > tv ? '#fff' : '#22202e'}"/>` + (c.t > tv ? T('ZOE', 0, 30, 150, '#e0357a', { sw: 0 }) : ''))
        + (c.t > tv && c.t < t1 ? [-1, 1].map(s => L(`M${660 + s * 230},1010 q${s * 40},60 0,120 M${660 + s * 290},980 q${s * 60},90 0,180`, '#fff', 10)).join('') : '') + (typing ? tag('typing...', 760, 1560, 40, '#fff', S, 0, 1, 'body') : ''); },
    see: c => { const tH = c.w('him.'), tR = c.w('behind');
      const inner = bedroom(c.T) + G(480, 1640, 1, 0, O1({ stink: 0, flies: 2, ...act(c.t, [[0, 'worry'], [tH, 'fear']]), armL: AK(c.t, [[tH, 'down'], [tH + .25, 'cheek']]), armR: AK(c.t, [[tR, 'down'], [tR + .25, 'cheek']]), look: c.t > tR ? [14, 0] : [0, 0] }, c.T));
      return `<g filter="url(#soft)">${bedroom(0)}</g><rect width="${W}" height="${H}" fill="#15131f" opacity=".6"/>` + G(540, 860, pop(c.t, 0, .35), -1.5, `<clipPath id="pv"><rect x="-400" y="-520" width="800" height="1040" rx="50"/></clipPath><g clip-path="url(#pv)">${G(-400 - 0, -520 - 300, .74, 0, inner)}</g>` + R(-400, -520, 800, 1040, 50, 'none', 14, 'stroke="#fff"') + R(-400, -520, 800, 1040, 50, 'none', 5)
        + G(-250, -450, 1, 0, R(-110, -34, 240, 68, 34, '#15131f', 0, 'opacity=".75"') + C(-76, 0, 14, '#ff3b3b', 0, `opacity="${Math.sin(c.T * 6) > 0 ? 1 : .3}"`) + T('PREVIEW', 20, 13, 36, '#fff', { sw: 0, ls: 2 }))
        + ring(-45, -330, 205, '#ffd23f', pop(c.t, tH - .05, .3)) + ring(255, 140, 150, '#7fd8ff', pop(c.t, tR - .05, .3)))
        + tag('HAIR', 250, 400, 84, '#ffd23f', S, -6, pop(c.t, tH + .05), 'cap') + tag('ROOM', 850, 1190, 84, '#7fd8ff', S, 5, pop(c.t, tR + .05), 'cap'); },
    choice: c => vote(c, V, 0), optA: c => vote(c, V, 1), optB: c => vote(c, V, 2), outro: c => vote(c, V, 3),
  };
})();
