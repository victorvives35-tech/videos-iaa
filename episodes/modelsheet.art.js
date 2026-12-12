// Model sheet drawings: every scene is a test card for engine/rig.js. One function per scene id in modelsheet.script.js.
(() => {
  const A = ACT;
  const bg = (c, col = '#5d6db0') => `<rect width="${W}" height="${H}" fill="${col}"/>` + R(0, 1560, W, 360, 0, '#4a5896', 0) + `<g data-qc="text">${T('RIG MODEL SHEET · ' + c.id.toUpperCase(), 540, 235, 34, '#fff', { sw: 8 })}</g>`;
  const lab = (x, y, s, size = 30) => `<g data-qc="text">${T(s, x, y, size, '#ffe27a', { sw: 7 })}</g>`;
  const floor = (y, x0 = 40, x1 = 1040) => R(x0, y - 4, x1 - x0, 8, 4, '#3f4c86', 0);
  const o2 = (o, t) => otis(RIG.merge({ hair: 'cut', flies: 0, stink: 0 }, o), t);
  const sal = RIG.actor(SAL), pearl = RIG.actor(PEARL), zoe = RIG.actor(ZOE), chad = RIG.actor(CHAD);
  // c.say() arrives with the lip-sync stage; until then read TIMING.vox directly
  const say = (c, k) => { if (c.say) return c.say(k); const v = typeof TIMING !== 'undefined' && TIMING.vox && TIMING.vox[k]; if (!v || c.T < v.start || c.T > v.end) return { on: false, open: 0, t: -1, k: 0 };
    const f = (c.T - v.start) * 30, i = Math.floor(f), e = v.env || []; return { on: true, open: lerp(e[i] || 0, e[i + 1] || 0, f - i), t: c.T - v.start, k: (c.T - v.start) / (v.end - v.start) }; };

  // ---- expression grid: 16 busts a page, every name in EXPR that is not an alias ----
  const NAMES = Object.keys(EXPR).filter(n => typeof EXPR[n] !== 'string');
  const faces = page => c => { let s = bg(c);
    NAMES.slice(page * 16, page * 16 + 16).forEach((n, i) => { const x = 150 + (i % 4) * 260, y = 262 + Math.floor(i / 4) * 250, id = 'ms' + page + '_' + i;
      s += `<clipPath id="${id}"><rect x="${x - 122}" y="${y}" width="244" height="238" rx="18"/></clipPath>` + R(x - 122, y, 244, 238, 18, i % 2 ? '#7d8bd0' : '#8796dc', 5)
        + `<g clip-path="url(#${id})">${G(x, y + 545, .6, 0, o2({ expr: n, seed: i }, c.T))}</g>` + lab(x, y + 226, n, 28); });
    return s; };

  // ---- acting cards: four performers on two floors, every helper loops inside the shot ----
  const SPOTS = [[290, 730], [790, 730], [290, 1240], [790, 1240]];
  const card = list => c => bg(c) + floor(730) + floor(1240) + list.map((e, i) => { const [x, y] = SPOTS[i], who = e[2] || o2;
    return G(x, y, .58, 0, who(q => e[1](q, c), c)) + lab(x, y + 44, e[0]); }).join('');
  const twice = (fn, a, b, o1, o2b) => q => ({ ...fn(q, a, o1), ...fn(q, b, o2b || o1) });

  window.ART = {
    faces1: faces(0), faces2: faces(1), faces3: faces(2),
    // one face walking through emotions: every change anticipates, overshoots and settles; "snap" pops in two frames
    morph: c => { const keys = [[0, 'neutral'], [.7, 'happy'], [1.5, 'shocked'], [2.3, 'suspicious'], [3.1, 'laugh'], [3.9, 'devastated'], [4.7, 'furious', 'snap'], [5.5, 'love'], [6.3, 'queasy'], [7.1, 'smug'], [7.9, 'scream', 'snap'], [8.5, 'relieved']];
      let i = 0; keys.forEach((k, j) => { if (c.t >= k[0]) i = j; });
      return bg(c) + floor(1250) + G(540, 1250, 1.12, 0, o2(q => act(q, keys), c)) + lab(540, 330, keys[i][1] + (keys[i][2] ? ' (snap)' : ''), 44); },
    acts1: card([['take', q => A.take(q, .5, { face: 'shocked' })], ['doubleTake', q => twice(A.doubleTake, .4, 2.1, { dir: 1, face: 'surprised' }, { dir: -1, face: 'surprised' })(q)],
      ['flinch', q => twice(A.flinch, .5, 2.2, { dir: 1, face: 'scared' }, { dir: -1, face: 'scared' })(q)], ['cringe', q => A.cringe(q, .5, { face: 'awkward' })]]),
    acts2: card([['slump', q => A.slump(q, .4, { face: 'sad', hold: 1.2 })], ['laugh', q => A.laugh(q, .5, { dur: 2.4 })], ['shiver', q => A.shiver(q, .5, { dur: 2.4, face: 'scared' })], ['facepalm', q => A.facepalm(q, .5, { hold: 1.4, face: 'frustrated' })]]),
    acts3: card([['nod', q => ({ expr: 'happy', ...twice(A.nod, .4, 2)(q) })], ['headShake', q => ({ expr: 'deadpan', ...A.headShake(q, .5, { n: 3 }) })], ['shrug', q => A.shrug(q, .5, { hold: 1.2, face: 'confused' })],
      ['point', q => ({ ...A.point(q, .4, { side: 1, face: 'determined' }), ...A.point(q, 2, { at: [-260, -900], face: 'wow' }) })]]),
    acts4: card([['wave', q => ({ expr: 'happy', ...A.wave(q, .4, { dur: 2.4 }) })], ['fistPump', q => twice(A.fistPump, .4, 2, { face: 'ecstatic' })(q)], ['clap', q => ({ expr: 'grin', ...A.clap(q, .4, { n: 8 }) })], ['wring', q => ({ expr: 'nervous', ...A.wring(q, .3, { dur: 2.8 }) })]]),
    acts5: card([['tugString', q => ({ expr: 'shy', ...A.tugString(q, .3, { dur: 2.9 }) })], ['scratchNeck', q => ({ expr: 'awkward', ...A.scratchNeck(q, .3, { dur: 2.9 }) })], ['tapFoot', q => ({ expr: 'suspicious', armL: 'cross', armR: 'cross', ...A.tapFoot(q, .3, { dur: 2.9 }) })],
      ['leanIn / leanBack', q => ({ ...A.leanIn(q, .3, { hold: .9, face: 'suspicious' }), ...A.leanBack(q, 2, { hold: .8, face: 'disgusted' }) })]]),
    acts6: card([['startle', q => twice(A.startle, .5, 2.1, { face: 'gasp' })(q)], ['faint', q => A.faint(q, .5)], ['puff', q => A.puff(q, .5, { hold: 1.6, face: 'proud' })], ['sitDown / standUp', q => ({ ...A.sitDown(q, .5), ...A.standUp(q, 2.2) })]]),
    acts7: card([['gaze (eyes lead)', q => A.gaze(q, [[.4, [400, -900]], [1.4, [-400, -500]], [2.4, [0, -1500]], [3.3, 'cam']])], ['chained: take > point > slump', q => ({ ...A.take(q, .3, { face: 'shocked', hold: .2 }), ...A.point(q, 1.3, { hold: .5, face: 'angry' }), ...A.slump(q, 2.4, { face: 'devastated' }) })],
      ['laugh + clap', q => ({ ...A.laugh(q, .4, { dur: 3, belly: 0 }), ...A.clap(q, .6, { n: 9 }) })], ['life: 0 (frozen)', q => ({ life: 0 })]]),
    hands: c => bg(c) + floor(730) + floor(1240) + ['open', 'fist', 'point', 'thumb', 'pinch', 'wave'].map((h, i) => { const x = 200 + (i % 3) * 340, y = i < 3 ? 730 : 1240;
      return G(x, y, .52, 0, o2({ armR: h === 'point' ? 'point' : h === 'wave' ? 'wave' : h === 'thumb' ? 'thumb' : 'present', handR: h, expr: h === 'thumb' ? 'grin' : 'happy', seed: i }, c)) + lab(x, y + 44, h); }).join(''),
    turn: c => bg(c) + floor(640) + floor(1240)
      + [0, 1, 2, 3, 4].map(i => G(140 + i * 200, 640, .44, 0, o2({ turn: (i - 2) * .5, life: 0, seed: i }, c)) + lab(140 + i * 200, 680, 'turn ' + ((i - 2) * .5), 24)).join('')
      + G(200, 1240, .64, 0, sal(q => ({ turn: Math.sin(q * 1.6) }), c)) + lab(200, 1290, 'turn: -1..1')
      + G(540, 1240, .64, 0, o2(q => ({ ...A.turnAround(q, .8), ...(q > 2.6 ? A.turnAround(q, 2.6, { to: 'front', dir: -1 }) : {}) }), c)) + lab(540, 1290, 'turnAround')
      + G(880, 1240, .64, 0, zoe(q => ({ ...A.turnAround(q, 1.2, { dir: -1 }), ...(q > 3.2 ? A.turnAround(q, 3.2, { to: 'front' }) : {}) }), c)) + lab(880, 1290, 'back view'),
    walk: c => bg(c) + floor(640) + floor(960) + floor(1260)
      + G(0, 640, .5, 0, o2(q => ({ expr: 'happy', ...A.walkTo(q, .3, 2.8, 300, 1800), ...(q > 3 ? A.walkTo(q, 3.2, 5.6, 1800, 300) : {}) }), c)) + lab(160, 684, 'walkTo')
      + G(0, 960, .5, 0, o2(q => ({ expr: 'panicked', ...A.runTo(q, .3, 1.7, 300, 1850), ...(q > 2.2 ? A.runTo(q, 2.5, 4, 1850, 300) : {}) }), c)) + lab(160, 1004, 'runTo')
      + G(140, 1260, .5, 0, o2(q => ({ expr: 'suspicious', ...A.sneak(q, .3, { move: 1, dur: 5.4 }) }), c)) + lab(160, 1304, 'sneak'),
    manner: c => bg(c) + floor(730) + floor(1240)
      + G(230, 730, .5, 0, sal(q => ({ expr: 'proud', ...A.flourish(q, .5), ...A.stacheTwitch(q, 3.4) }), c)) + lab(230, 774, 'Sal: flourish')
      + G(540, 730, .5, 0, pearl(q => A.adjustGlasses(q, .6), c)) + lab(540, 774, 'Pearl: adjustGlasses')
      + G(860, 730, .5, 0, pearl(q => A.manic(q, 1, { dur: 3 }), c)) + lab(860, 774, 'Pearl: manic')
      + G(230, 1240, .5, 0, zoe(q => ({ expr: 'happy', ...A.hairFlip(q, .5), ...A.bounce(q, 2, { dur: 2.4 }) }), c)) + lab(230, 1284, 'Zoe: hairFlip, bounce')
      + G(540, 1240, .5, 0, chad(q => ({ expr: 'smug', ...A.flex(q, .5, { hold: 1.6 }) }), c)) + lab(540, 1284, 'Chad: flex')
      + G(860, 1240, .5, 0, chad(q => ({ expr: 'smug', ...A.sup(q, .6), ...A.sup(q, 2.6) }), c)) + lab(860, 1284, 'Chad: sup'),
    cat: c => bg(c) + floor(730) + floor(1240)
      + G(230, 730, 1, 0, cat(q => ({ expr: 'judge', ...A.slowBlink(q, .8), ...A.slowBlink(q, 3) }), c)) + lab(230, 774, 'slowBlink')
      + G(540, 730, 1, 0, cat(q => ({ expr: 'side', ...A.tailFlick(q, .6), ...A.tailFlick(q, 2.4), ...A.earTwitch(q, 1.5), ...A.earTwitch(q, 3.6, { side: -1 }) }), c)) + lab(540, 774, 'tailFlick, earTwitch')
      + G(860, 730, 1, 0, cat(q => ({ expr: 'smug', ...A.loaf(q, .8), ...(q > 3.4 ? A.loaf(q, 3.4, { up: 1 }) : {}) }), c)) + lab(860, 774, 'loaf')
      + G(0, 1240, 1, 0, cat(q => ({ expr: 'happy', x: 150 + q * 100, walk: q * 100 / 26 }), c)) + lab(160, 1284, 'walk')
      + G(900, 1240, .9, 0, cat(q => act(q, [[0, 'sleep'], [1.2, 'shock'], [2.4, 'hiss'], [3.6, 'roll']]), c)),
    // lip-sync driven by the vox envelopes in audio/modelsheet.timing.json
    talk: c => bg(c) + floor(1240)
      + G(270, 1240, .8, 0, o2(q => ({ ...act(q, [[0, 'happy'], [3.5, 'surprised'], [5.8, 'ecstatic']]), talk: say(c, 'ms_a').on ? say(c, 'ms_a') : say(c, 'ms_c'), gesture: 1, turn: .35, look: [8, 0] }), c)) + lab(270, 1290, 'talk + gesture')
      + G(810, 1240, .8, 0, zoe(q => ({ ...act(q, [[0, 'happy'], [3.4, 'wow'], [5.6, 'laugh']]), talk: say(c, 'ms_b'), turn: -.35, look: [-8, 0], ...A.nod(q, 1.6), ...A.leanIn(q, 3.5, { dir: -1, hold: 1.6 }) }), c)) + lab(810, 1290, 'talk over emotion'),
  };
})();
