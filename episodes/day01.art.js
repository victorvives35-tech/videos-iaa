// Day 1 "The Envelope": drawings. One function per scene id of day01.script.js; frame(t) is a pure function of time.
(() => {
  const A = ACT, PI = Math.PI, sin = Math.sin, cos = Math.cos, abs = Math.abs, max = Math.max, min = Math.min, f1 = v => (+v).toFixed(1);
  const seg = (t, a, b) => clamp((t - a) / (b - a)), sm = (t, a, b) => eio(seg(t, a, b)), bmp = (t, a, b) => t <= a || t >= b ? 0 : sin(PI * (t - a) / (b - a));
  const ring2 = (d, w = 24, z = 8) => d <= 0 ? 0 : Math.exp(-d * z) * sin(d * w);
  const OT = (fn, c) => O1(RIG.merge({ flies: 0 }, fn), c);          // Day 1 Otis; the one fly that matters is drawn by the scenes
  const noQC = s => s.replace(/data-qc="face"/g, 'data-ots="1"');   // a face that is hidden or lying on the floor on purpose is not checked by lint
  const full = (svg, col) => `<rect width="${W}" height="${H}" fill="${col}"/>` + svg;

  // ---------------- props ----------------
  const env = (x, y, s = 1, r = 0, front = 0) => G(x, y, s, r, R(-170, -110, 340, 220, 12, '#fff8e8', 7)
    + (front ? T('OTIS.', -20, -34, 60, S, { font: 'fun', sw: 0 }) + T('OPEN IT. I MEAN IT.', 0, 22, 31, '#e0352f', { font: 'fun', sw: 0 }) + T('ROB', 96, 82, 36, S, { font: 'fun', sw: 0 }) + L('M40,92 h110', S, 4)
      : L('M-170,-110 L0,20 L170,-110', S, 7)));
  const nbox = (x, y, s, r, n, open = 0) => pizzaBox(x, y, s, r, open) + G(x, y, s, r, T(String(n), 84, -6, 24, '#7a5326', { sw: 0 }));
  const colander = (x, y, s = 1, r = 0) => G(x, y, s, r, P('M-150,0 q-52,-10 -60,14', 'none', 9) + P('M150,0 q52,-10 60,14', 'none', 9) + P('M-138,0 q4,-132 138,-132 q134,0 138,132Z', '#cfd3e6', 7) + R(-156, -8, 312, 28, 12, '#aab0c4', 7)
    + [[-80, -40], [-40, -74], [0, -40], [40, -74], [80, -40], [0, -100], [-40, -22], [40, -22]].map(p => C(p[0], p[1], 8, '#6e7590', 0)).join('') + L('M-96,-80 q30,-34 70,-40', 'rgba(255,255,255,.7)', 8));
  const spatula = (r = 0) => G(0, 0, 1, r, L('M0,30 V-170', S, 20) + L('M0,30 V-170', '#c98b4a', 10) + R(-40, -300, 80, 134, 12, '#cfd3e6', 7) + L('M-16,-276 v84 M0,-276 v84 M16,-276 v84', '#8d94ab', 7));
  const tongs = (open, held = '') => G(0, 0, 1.7, 0, L(`M0,0 L210,${-22 - open * 26}`, S, 18) + L(`M0,0 L210,${-22 - open * 26}`, '#cfd3e6', 9) + L(`M0,0 L210,${22 + open * 26}`, S, 18) + L(`M0,0 L210,${22 + open * 26}`, '#cfd3e6', 9) + C(0, 0, 13, '#e0352f', 5) + held);
  const cactus = (x, y, s, lean, t) => G(x, y, s, 0, G(0, -84, 1, lean + sin(t * 1.3) * 1.2, P('M-34,0 v-150 h-40 v-90 q0,-30 -30,-30 q-30,0 -30,30 v120 q0,30 30,30 h70', '#4d9a58', 7) + P('M34,-40 v-70 h46 v-110 q0,-28 28,-28 q28,0 28,28 v140 q0,30 -30,30 h-72', '#4d9a58', 7)
      + R(-50, -400, 100, 410, 50, '#5fb06a', 7) + L('M-18,-360 v330 M18,-360 v330', '#4d9a58', 7) + [[-50, -300], [50, -250], [-50, -180], [50, -120], [-126, -250], [140, -230]].map(p => L(`M${p[0]},${p[1]} l${p[0] < 0 ? -18 : 18},-8`, S, 4)).join('') + C(8, -404, 20, '#ff8fc7', 6))
    + P('M-72,-90 h144 l-18,90 h-108Z', '#c9683f', 7) + R(-84, -110, 168, 30, 8, '#e07b4d', 7));
  const mug = (x, y, col) => G(x, y, 1, 0, R(-24, -54, 48, 54, 8, col, 6) + L('M24,-42 q24,4 0,28', S, 6));
  const nightstand = (x, y, t, lean = 0, s = 1) => G(x, y, s, 0, E(0, 4, 150, 16, 'rgba(0,0,0,.25)', 0) + R(-120, -330, 240, 330, 10, '#8a5e3c', 7) + R(-100, -300, 200, 110, 8, '#a2703f', 6) + C(0, -245, 12, '#ffd23f', 5) + R(-100, -160, 200, 130, 8, '#a2703f', 6) + C(0, -95, 12, '#ffd23f', 5)
    + mug(-84, -330, '#7fd8ff') + mug(-34, -330, '#ff8fc7') + mug(96, -330, '#ffd23f') + cactus(30, -330, .62, lean, t));
  const paper = (w, h, inner, col = '#fffdf6') => R(-w / 2, -h / 2, w, h, 10, col, 7) + R(-w / 2 + 18, -h / 2 + 18, w - 36, h - 36, 6, 'none', 4, 'stroke="#d4a72c"') + inner;
  const doodleFace = (x, y, col) => G(x, y, 1, 0, C(0, 0, 46, col, 6) + C(-16, -8, 6, S, 0) + C(16, -8, 6, S, 0) + L('M-22,10 q22,26 44,0', S, 6));
  const stick = (x, y, s, a) => G(x, y, s, a, C(0, -74, 14, 'none', 5) + L('M0,-60 V-10 M0,-10 l-18,34 M0,-10 l18,34 M0,-46 l-26,-14 M0,-46 l26,-10', '#3d4f7c', 5));
  // the invitation. side 'front' | 'date' | 'flap' | 'back'; k = 0..1 progress of the thing that moves on that side
  const card = (side, k = 1, t = 0) => {
    if (side === 'back') return paper(640, 460, T('Save me a dance?', 0, -40, 66, '#3d4f7c', { font: 'ui', sw: 0 }) + T('- Zoe', 150, 60, 72, '#e0357a', { font: 'ui', sw: 0 }) + heart(250, 34, .22, '#e0357a') + stick(-170, 130, 1.1, -8 + sin(t * 6) * 4) + stick(-110, 130, 1.1, 8 - sin(t * 6) * 4), '#fff8ef');
    let s = T('ROB + JENNA', 0, -110, 84, '#b3312e', { font: 'fun', sw: 0 }) + doodleFace(-110, -10, '#ffd9a8') + doodleFace(110, -10, '#ffc7d9') + heart(0, -10, .3) + T('ARE GETTING MARRIED!', 0, 104, 40, S, { font: 'ui', sw: 0 });
    if (side === 'date') s += T('IN EXACTLY 30 DAYS', 0, 172, 44, S, { font: 'ui', sw: 0 }) + `<ellipse cx="0" cy="156" rx="${250 * k}" ry="44" fill="none" stroke="#e0352f" stroke-width="9" stroke-dasharray="${1400 * k} 1400" transform="rotate(-3 0 156)"/>`;
    let out = paper(640, 460, s);
    if (side === 'flap') out += G(0, 230, [1, clamp(k)], 0, R(-320, 0, 640, 250, 10, '#fff4d6', 7) + T('BEST MAN:', 0, 92, 56, S, { font: 'ui', sw: 0 }) + T('OTIS', -70, 186, 96, '#e0352f', { font: 'fun', sw: 0 }) + T('(YES, YOU)', 190, 180, 36, S, { font: 'ui', sw: 0 }));
    return out; };
  const confettiPuff = (x, y, d, n = 16) => d < 0 || d > 1 ? '' : Array.from({ length: n }, (_, i) => { const a = rnd(i) * 6.28, r = eo(d) * (160 + rnd(i + 5) * 220); return `<rect x="${x + cos(a) * r - 10}" y="${y + sin(a) * r + d * d * 260 - 14}" width="20" height="28" rx="4" fill="${['#ffd23f', '#ff5d5d', '#7fd8ff', '#9be564', '#ff8fc7'][i % 5]}" stroke="${S}" stroke-width="4" opacity="${1 - d * d}" transform="rotate(${d * 500 + i * 40} ${x + cos(a) * r} ${y + sin(a) * r + d * d * 260})"/>`; }).join('');
  // the tenant: a fly with a dotted trail. f(t) -> [x, y]
  const tenant = (f, t, s = 1.6, o = {}) => { let tr = ''; for (let i = 1; i < 9; i++) { const p = f(t - i * .045); tr += C(p[0], p[1], 5 - i * .35, '#fff', 0, `opacity="${(.7 - i * .07).toFixed(2)}"`); } const p = f(t); return tr + bigFly(p[0], p[1], s, t, o); };
  // documentary label: dotted white line + small capitals
  const docLine = (d, k) => k <= 0 ? '' : `<path d="${d}" fill="none" stroke="${S}" stroke-width="12" stroke-linecap="round" pathLength="100" stroke-dasharray="${(100 * k).toFixed(1)} 100"/><path d="${d}" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" pathLength="100" stroke-dasharray="1.2 2.2" stroke-dashoffset="0" style="clip-path:inset(0 ${(100 - 100 * k).toFixed(1)}% 0 0)"/>`;
  const docTag = (s, x, y, k, o) => k <= 0 ? '' : tag(s, x, y, TYPE.size.xs, COL.panel, '#fff', 0, .9 + .1 * eo(k), 'cap', o);
  // barricade: a wall of numbered boxes. rattle 0..1; fall = seconds since the avalanche started (or -1)
  const wallB = (x, y, t, rattle = 0, fall = -1, rows = 6) => { let s = fall < 0 ? R(x - 440, y - rows * 49 + 8, 880, rows * 49 - 10, 10, '#5d4026', 0) : ''; for (let i = 0; i < rows; i++) for (let j = 0; j < 3; j++) { const n = i * 3 + j + 1, bx = x + (j - 1) * 292 + (i % 2 ? 36 : -30) + (rnd(n) - .5) * 26, by = y - i * 49, r = (rnd(n + 7) - .5) * 5 + rattle * sin(t * 38 + n * 2.1) * 3.5;
      if (fall < 0) { s += nbox(bx, by + rattle * abs(sin(t * 30 + n)) * -5, 1.25, r, n); continue; }
      const d = clamp((fall - (rows - 1 - i) * .035 - rnd(n + 3) * .1) / .55), tx = x + (rnd(n + 11) - .42) * 820, ty = y - 60 + rnd(n + 13) * 300;
      s += nbox(lerp(bx, tx, eo(d)), lerp(by, ty, d * d) - sin(PI * d) * (160 + rnd(n + 17) * 200), 1.25, r + (rnd(n + 19) - .5) * 240 * eo(d), n, d > .6 && n % 5 === 0); }
    return s; };
  const tally = (x, y, n, k) => { let s = ''; for (let i = 0; i < Math.round(n * clamp(k)); i++) { const g = Math.floor(i / 5), q = i % 5, gx = x + (g % 3) * 92, gy = y + Math.floor(g / 3) * 96; s += q < 4 ? L(`M${gx + q * 16},${gy} l${(rnd(i) - .5) * 6},60`, '#f4f1e8', 6) : L(`M${gx - 10},${gy + 48} L${gx + 62},${gy + 10}`, '#f4f1e8', 6); } return s; };
  const fishTV = (x, y, w, h, t) => `<clipPath id="ftv"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10"/></clipPath><g clip-path="url(#ftv)">` + R(x, y, w, h, 10, '#2f8fb8', 5) + [0, 1, 2].map(i => { const k = ((t * (.09 + i * .03) + i * .37) % 1), fx = x - 60 + k * (w + 120), fy = y + h * (.3 + i * .22) + sin(t * 2 + i) * 8; return G(fx, fy, .5 + i * .12, 0, E(0, 0, 44, 24, ['#ffb347', '#ffd23f', '#ff8fc7'][i], 5) + P('M-40,0 l-34,-24 v48Z', ['#ffb347', '#ffd23f', '#ff8fc7'][i], 5) + C(22, -6, 5, S, 0)); }).join('')
    + [0, 1, 2, 3].map(i => C(x + 40 + i * 70, y + h - ((t * 40 + i * 50) % h), 6, 'rgba(255,255,255,.5)', 0)).join('') + '</g>' + G(x + w - 6, y + 14, 1, 8, R(-120, -6, 126, 84, 4, '#fff3a6', 5) + T('REMOTE??', -57, 28, 24, S, { sw: 0 }) + T('(SINCE MARCH)', -57, 58, 17, '#e0352f', { sw: 0 }));
  const phoneProp = (s = 1, r = 0, glow = 0) => G(0, 0, s, r, R(-46, -150, 92, 170, 16, '#15131f', 7) + R(-36, -138, 72, 140, 8, glow ? '#dff4ff' : '#3d8bf0', 0));

  // ---------------- sets with the day's state ----------------
  const doorRoom = (c, o = {}) => SET.bedroom(c.T, { angle: 'door', time: 'night', mess: 2, clock: '19:42', fg: 0, ...o });
  const bedRoom = (c, o = {}) => SET.bedroom(c.T, { angle: 'bed', time: 'night', mess: 3, pizza: 0, clock: '19:44', ...o });
  const cobweb = L('M0,0 l-120,-70 M0,0 l-130,10 M0,0 l-90,70 M-40,-24 q-16,20 -44,4 q-4,26 -30,26 M-80,-46 q-24,34 -86,6 q0,40 -22,60', 'rgba(255,255,255,.75)', 3) + G(-70, 26, 1, 0, L('M-20,0 q20,16 40,0', '#fff', 3) + C(0, 4, 7, S, 0) + L('M-7,4 l-10,-8 M7,4 l10,-8 M-6,9 l-10,8 M6,9 l10,8', S, 2.5));
  const DOORX = 786, DOORY = 1250;

  // =====================================================================================================
  const hook = c => { const t = c.t, wH = c.w('hiding'), wF = c.w('from'), wT = c.w('The'), wW = c.w('winning'), E0 = c.end, tA = .3, tC = wH - .1, tD = wF + .1, say = c.say('eep');
    if (t < tA) {                                                // frame 1, already moving: the envelope shoots in under the door, straight at the lens
      const k = t / tA, ek = eo(k), VX = 540, VY = 470; let s = `<rect width="${W}" height="${H}" fill="#3a2a1e"/>`;
      for (let i = -6; i <= 6; i++) { const x0 = VX + i * 70, x1 = VX + i * 330; s += `<path d="M${x0},560 L${x1},1960 L${x1 + 330},1960 L${x0 + 70},560Z" fill="${i % 2 ? '#8a5e3c' : '#7c5330'}" stroke="${S}" stroke-width="7"/>`; }
      s += `<path d="M${VX - 330},560 L${VX - 900},1960 H${VX + 900} L${VX + 330},560Z" fill="#ffe9a0" opacity="${f1(.16 + .1 * sin(t * 40))}"/>`;
      s += R(-40, -40, 1160, 560, 0, '#6b4a30', 9) + R(60, -40, 960, 520, 0, '#7c5634', 7) + R(-40, 524, 1160, 40, 0, '#fff3c4', 0) + L('M-40,522 H1120', S, 9);
      s += [0, 1].map(i => R(300 + i * 150 + t * 520, 524, 120, 40, 10, S, 0, 'opacity=".8"')).join('');                    // Rob's shoes leave
      const ex = lerp(VX, 560, ek), ey = lerp(566, 1160, ek), es = lerp(.25, 2.5, ek * ek);
      s += E(ex, ey + 70 * es * .4, 200 * es, 26 * es, 'rgba(0,0,0,.3)', 0) + [-1, 0, 1].map(i => L(`M${VX + i * 60},566 L${ex + i * 150 * es},${ey - 40 * es}`, '#fff', 10 + 10 * k, `opacity="${f1(.5 * (1 - k))}"`)).join('')
        + G(ex, ey, [es, es * .6], lerp(34, -7, ek), env(0, 0, 1, 0));
      return s + `<rect width="${W}" height="${H}" fill="url(#vig)"/>`; }
    const Ls = doorRoom(c), EX = 800, EY = 1650;
    Ls.add(L(`M${DOORX - 150},${DOORY + 4} H${DOORX + 150}`, '#ffe9a0', 10) + [0, 1].map(i => { const x = DOORX - 60 + i * 70 + t * 150; return x > DOORX + 150 ? '' : R(x - 26, DOORY - 2, 52, 12, 5, S, 0, `opacity="${(.8 * (1 - seg(t, .6, 1.5))).toFixed(2)}"`); }).join(''), 'mid');
    // Otis: leaves the frame through the air, lands behind the barricade, peeks, ducks, peeks lower
    const hid = K(t, [[0, 1], [wH - .2, 1], [wH + .08, -.04], [wH + .25, 0], [tD + .25, 0], [tD + .42, 1.05], [tD + .6, 1], [wW + .3, 1], [wW + .62, .36]]);
    const dv = seg(t, tA - .04, .84), ox = lerp(1040, 400, eo(dv)), oy = lerp(1330, 1753 + hid * 250, eo(dv)) - sin(PI * dv) * 300, col = K(t, [[0, -760], [.76, -760], [.9, 0, eo]]) - abs(ring2(t - .9, 26, 7)) * 40;
    const oSvg = G(ox, oy, .9, -62 * (1 - eo(dv)), OT(q => ({ ...act(q, [[0, 'scream'], [.86, 'panicked'], [wH, 'scared'], [tD + .3, 'panicked'], [wW + .4, 'worried']]), talk: say, shiver: q > wH && q < tD ? 1.2 : .3, sweat: 1, shrug: 14,
      ...(q > wH ? A.gaze(q, [[wH, [700, 300]], [wH + .5, [820, 420]], [wW + .5, [300, 500]], [E0 + .2, [700, 420]]]) : { look: [-12, 4] }),
      armR: AK(q, [[tA, 'up'], [.86, 'guard'], [wH, 'guard'], [wH + .3, 'up'], [tD + .2, 'up'], [tD + .4, 'guard']]), itemR: spatula(q > wH ? 8 + sin(q * 30) * 3 : 30), armL: q < .86 ? 'up' : 'guard', handL: 'open',
      footL: q < .86 ? [-40, -80] : undefined, footR: q < .86 ? [50, -20] : undefined,
      headExtra: colander(0, -938 + col, 1, -8 + ring2(q - .9, 26, 6) * 14) }), c));
    Ls.add(`<clipPath id="hk"><rect x="-400" y="-400" width="2000" height="1945"/></clipPath><g clip-path="url(#hk)">` + (hid > .3 && t > .8 ? noQC(oSvg) : oSvg) + '</g>');
    if (t < .9) Ls.add([0, 1, 2, 3].map(i => L(`M${ox + 240 + i * 50},${oy - 300 - i * 130} l${200 + i * 40},-${60 + i * 10}`, '#fff', 9, `opacity="${f1(.6 * (1 - dv))}"`)).join(''), 'light');
    Ls.add(wallB(400, 1560, c.T, bmp(t, .8, 1.2) * .9 + bmp(t, tD + .2, tD + 1) + bmp(t, wH + .05, wH + .5) * .4, -1, 7));
    // the fly inspects the colander once
    if (t > wH + .1 && t < tD) { const hx = 400, hy = oy - 940; Ls.add(tenant(q => { const a = (q - wH - .1) * 7; return [hx + cos(a) * 190, hy - 60 + sin(a) * 70 + sin(q * 23) * 5]; }, t, 1.5)); }
    // the envelope has skidded to a stop. It does nothing at all.
    const ek = eo(seg(t, tA - .1, tA + .16)), ex = lerp(DOORX, EX, ek) + ring2(t - tA - .16, 20, 9) * 14, ey = lerp(DOORY + 6, EY, ek), menace = sm(t, tD, tD + .5);
    Ls.add(E(ex + 30 * menace, ey + 8, 150 * (.2 + .8 * ek) * (1 + .5 * menace), 16 + 8 * menace, 'rgba(0,0,0,.3)', 0) + (menace > 0 ? `<path d="M${ex - 40},${ey - 60} L${ex - 420},${ey - 900} H${ex + 340}Z" fill="#fff6c9" opacity="${f1(.13 * menace * (1 + .2 * sin(t * 9)))}"/>` : '')
      + G(ex, ey, 1, 0, G(0, 0, [.2 + .85 * ek, (.2 + .85 * ek) * .55], lerp(40, -9, ek), env(0, 0, 1, 0))) + (menace > .5 ? star4(ex + 120, ey - 70, .5 * bmp(t, tD + .3, tD + .9), '#fff', t * 200) : ''));
    // Mister Biscuit strolls in, sits with his back to it, licks a paw, then looks at us
    const bx = K(t, [[Math.max(tD, wT - .2), 60], [wW - .12, 490, eo]]), walking = t < wW - .12, lick = t > wW + .02 && t < E0 + .3, lookT = E0 + .3;
    if (t > Math.max(tD, wT - .2)) Ls.add(G(bx, 1730, .98, 0, cat(q => ({ expr: q > lookT ? 'judge' : lick ? 'smug' : 'side', walk: walking ? q * 9 : undefined, paw: lick ? 'up' : undefined, tilt: lick ? 10 + sin(q * 22) * 5 : 0, look: q > lookT ? [0, 2] : [8, 0], ...A.tailFlick(q, E0 + .4), ...A.slowBlink(q, E0 + .52) }), c)), 'front');
    return shot(c, [[tA, 640, 1380, 1.22, 'eo'], [tC - .001, 600, 1420, 1.3, 'cut'], [tC, 430, 1150, 1.8], [tD - .001, 430, 1140, 1.92, 'cut'], [tD, 640, 1480, 1.38], [c.d, 665, 1500, 1.5]], Ls, { handheld: .5, shake: [.9, .25, 9] }); };

  // =====================================================================================================
  // the crawl, in profile: a hand-drawn prone body with the rig's own head (clipped at the chin), so the face stays on model.
  // q: scene time, ph: crawl phase (PI per pull), o: { poke 0..1, face(q) -> rig parameters, stopped }
  const crawler = (c, ph, o = {}) => { const TOP = '#7fae5a', HOOD = '#6a9a48', JEAN = '#4a5a8c', SK = '#f3c7a1', SH = '#e8c9a0', pk = o.poke || 0;
    const arm = (off, near) => { const u = (((ph + off) / PI) % 2 + 2) % 2, plant = u < 1, r = plant ? 80 - 160 * u : -80 + 160 * eio(u - 1), lift = plant ? 0 : sin(PI * (u - 1)) * 46;
      let ex = 96 + r * .55, ey = -34 - lift * .6, hx = 232 + r, hy = -26 - lift;
      if (near && pk > 0) { ex = lerp(ex, 150, pk); ey = lerp(ey, -150, pk); hx = lerp(hx, 300, pk); hy = lerp(hy, -120, pk); }
      const d = `M30,-150 Q${f1(ex - 30)},${f1(ey - 70)} ${f1(ex)},${f1(ey)} L${f1(hx)},${f1(hy)}`;
      return L(d, S, 82) + L(d, near ? TOP : '#6f9c4e', 68) + (near ? G(hx, hy, 1, 0, G(0, 0, .8, lerp(62, 86, pk), spatula(0))) : '') + C(hx + 8, hy, 36, SK, 7); };
    const leg = (off, near) => { const a = sin(ph + off), kx = -430 + a * 36, ky = -46 - max(0, a) * 54, fx = -600 + a * 70, fy = -40 - max(0, -a) * 10 - max(0, a) * 70, d = `M-270,-78 Q${f1(kx)},${f1(ky - 20)} ${f1(fx)},${f1(fy)}`;
      return L(d, S, 94) + L(d, near ? JEAN : '#414f7c', 80) + E(fx - 26, fy - 4, 58, 44, SH, 7, `transform="rotate(${f1(-20 + a * 20)} ${f1(fx - 26)} ${f1(fy - 4)})"`); };
    const bob = -8 * abs(sin(ph)), id = 'crh' + (o.id || '');
    const head = `<clipPath id="${id}"><rect x="-460" y="-1300" width="920" height="776"/></clipPath><g clip-path="url(#${id})">${OT(o.face, c)}</g>`;
    return leg(PI, 0) + arm(PI, 0) + leg(0, 1)
      + G(0, bob, 1, -5 + sin(ph) * 2, P('M-330,-96 Q-340,-196 -230,-204 L40,-214 Q120,-210 120,-140 Q120,-30 40,-24 L-250,-10 Q-326,-10 -330,-96Z', TOP, 7) + P('M-120,-24 Q-110,-84 -30,-88 L44,-90 L40,-24Z', HOOD, 6) + G(-150, -120, .8, 0, P('M-34,-10 q10,-30 40,-22 q34,-8 30,24 q8,30 -14,34 q-10,-20 -22,-24 q-40,6 -34,-12Z', '#e07a3c', 5) + C(4, 2, 9, '#c4472a', 0))
        + P('M40,-214 Q150,-250 176,-170 Q150,-110 96,-96Z', HOOD, 7))
      + G(196, -236 + bob, 1, 10 + sin(ph * 2) * 2 - pk * 6, G(0, 554, .8, 0, head)) + arm(0, 1); };
  const days = c => { const t = c.t, wO = c.w('outside'), wI = c.w('in'), wF = c.w('forty-one'), E0 = c.end, tUp = wI - .14, tDn = E0 - .06, poke = E0 + .16, flip = E0 + .36, tStop = tUp + .1;
    if (t >= flip) {                                             // insert: the front of the envelope
      const d = t - flip, k = pop(t, flip, .22);
      return full(Array.from({ length: 9 }, (_, i) => `<rect x="${-200}" y="${i * 240 - 100}" width="1500" height="236" fill="${i % 2 ? '#8a5e3c' : '#805634'}" stroke="${S}" stroke-width="6"/>`).join(''), '#8a5e3c')
        + G(540, 880 - d * 20, 1, -6, G(0, 0, [2.5 * (1.06 - .06 * k) * (1 + d * .05), 2.5 * k * (1 + d * .05)], d * 2, env(0, 0, 1, 0, 1)))
        + G(1010 + d * 110, 1420 - d * 50, 1.5, -50, spatula(0)) + `<rect width="${W}" height="${H}" fill="url(#vig)"/>`; }
    const Ls = doorRoom(c), EX = 880, EY = 1630, X0 = 20, SP = 290, tq = Math.min(t, tStop), bx = X0 + SP * tq - 30 * sin(tq * 7.5 * 2) / 7.5, ph = tq * 7.5, pk = sm(t, poke - .22, poke - .06) * (1 + .25 * bmp(t, poke - .06, poke + .1));
    Ls.add(G(DOORX + 122, 760, 1.1, 0, cobweb), 'bg'); Ls.add(G(-40, 330, 1.25, 0, tally(40, 0, 41, seg(t, wF - .08, wF + .44))), 'mid');
    Ls.add(wallB(100, 1500, c.T, bmp(t, 0, .5) * .5));
    const flipK = seg(t, poke, flip);
    Ls.add(E(EX, EY + 8, 150, 16, 'rgba(0,0,0,.25)', 0) + G(EX + ring2(t - poke, 30, 8) * 10, EY - sin(PI * flipK) * 60, [1.05, .58 * cos(flipK * PI * .5)], -9 + flipK * 20, env(0, 0, 1, 0)));
    Ls.add(G(bx, 1668, .84, 0, crawler(c, ph, { poke: pk, face: q => ({ turn: .85, ...act(q, [[0, 'scared'], [wO, 'worried'], [tUp, 'nervous'], [tDn, 'scared'], [poke + .02, 'panicked', 'snap']]), sweat: 1, shiver: q > tDn ? 1 : .4,
      ...A.gaze(q, [[0, [700, -560]], [wO - .1, [200, -1300]], [wO + .3, [700, -560]], [tUp, [-300, -1500]], [tDn - .1, [700, -520]]]), headExtra: colander(0, -938, 1, -14 + sin(q * 15) * 2) + G(-150, -900, .5, 30, P('M-60,0 q60,-50 120,0 q-20,26 -60,26 q-40,0 -60,-26Z', '#e0b060', 6)) }) })));
    Ls.add([0, 1, 2].map(i => { const k = ((t * 2.2 + i * .33) % 1); return t < tStop ? C(bx - 520 - k * 60, 1650 - k * 40, 10 + k * 16, '#cbb69a', 0, `opacity="${f1(.4 * (1 - k))}"`) : ''; }).join(''));
    const hx = bx + 196 * .84;
    return shot(c, [[0, hx - 70, 1440, 1.34, 'lin'], [tUp, X0 + SP * tUp + 95, 1440, 1.34, 'eo'], [tUp + .22, 170, 560, 2.0], [tDn, 190, 550, 2.1, 'eo'], [tDn + .2, 640, 1470, 1.55], [flip, 680, 1480, 1.66]], Ls, { handheld: .4, free: 1 }); };

  // =====================================================================================================
  // inside the mop: the fly's front door
  const hairMacro = (c, d, coin) => { const t = c.T, sway = i => sin(t * 1.1 + i) * 14;
    let s = full('', '#c75f1e'); for (let i = 0; i < 9; i++) { const x = -80 + i * 160; s += P(`M${x - 150},2100 Q${x + sway(i)},${500 - (i % 3) * 180} ${x + 60 + sway(i) * 2},${-200} Q${x + 190 + sway(i)},${600 - (i % 2) * 200} ${x + 200},2100Z`, i % 2 ? '#e8742a' : '#dc6a22', 9); }
    for (let i = 0; i < 6; i++) { const x = 60 + i * 190; s += L(`M${x},1900 q${30 + sway(i)},-500 -20,-900`, '#f79a4e', 12); }
    // door, mat, mailbox on a ledge of hair
    s += G(600, 1010, 1.75, -3, R(-250, 0, 520, 40, 20, '#f79a4e', 8) + R(-90, -300, 180, 300, 20, '#b3312e', 8) + R(-66, -272, 132, 110, 10, '#c9483f', 5) + C(56, -130, 12, '#ffd23f', 5) + R(-110, -8, 220, 22, 6, '#6a9a48', 6) + T('HI', 0, 12, 20, '#fff', { sw: 0 })
      + G(-190, 0, 1, 0, L('M0,0 V-150', S, 14) + L('M0,0 V-150', '#c98b4a', 7) + R(-52, -220, 104, 72, 14, '#7fd8ff', 7) + L(`M52,-200 l${cos(-1.2 + clamp((d - 1.05) / .2) * 1.2) * 40},${sin(-1.2 + clamp((d - 1.05) / .2) * 1.2) * -40 - 6}`, '#e0352f', 9)));
    return s; };
  const flyScene = c => { const t = c.t, wF = c.w('fly'), wS = c.w('She'), wR = c.w('rent'), E0 = c.end, tIn = wF - .08, tOut = E0 + .72;
    const p = [450, 1660, 1, 1];
    if (t < tIn || t >= tOut) {                                  // against the bed: the flop, then the coin in his palm
      const Ls = bedRoom(c), q0 = t >= tOut ? t - tOut : -1;
      Ls.add(G(p[0], p[1], 1, 0, OT(q => q0 < 0 ? { ...act(q, [[0, 'panicked'], [.15, 'relieved']]), sit: 1, lean: -8 * eo(q / .25), armL: 'limp', armR: 'limp', nod: -10 + sin(q * 14) * 5, sq: 1 + sin(q * 14) * .012, headExtra: colander(0, -938, 1, -8 - 20 * eo(q / .3)) }
        : { sit: 1, ...act(q0, [[0, 'surprised'], [.15, 'confused'], [.62, 'calm']]), armR: AK(q0, [[0, 'hold'], [.5, 'hold'], [.78, 'pocket']]), handR: q0 < .6 ? 'open' : 'fist',
            itemR: q0 < .66 ? G(0, -16 - abs(ring2(q0 - .12, 30, 7)) * 30, 1, 0, C(0, 0, 17, '#ffd23f', 5) + T('1', 0, 8, 20, S, { sw: 0 })) : '',
            look: q0 < .32 ? [9, 9] : q0 < .58 ? [0, -12] : [0, 4], ...A.shrug(q0, .5, { hold: .2 }), headExtra: colander(0, -938, 1, -28) }, c)));
      if (q0 >= 0 && q0 < .14) Ls.add(C(p[0] + 110, lerp(600, 1230, q0 / .14), 17, '#ffd23f', 5));
      return q0 < 0 ? shot(c, [[0, ...CAM.med(p, .8)], [tIn - .22, ...CAM.med(p, .9), 'ei'], [tIn, p[0] + 20, p[1] - 900, 5]], Ls) : shot(c, [[tOut, ...CAM.insert(p[0] + 60, p[1] - 500, 620, 700)], [c.d, ...CAM.insert(p[0] + 50, p[1] - 330, 480, 760)]], Ls, { dof: 2 }); }
    // macro
    const d = t - tIn, land = .55, drop = wR - .05 - tIn;
    const fpos = q => { const dd = q - tIn; return dd < land ? [lerp(1250, 600, eo(dd / land)), lerp(250, 930, eo(dd / land)) - sin(PI * dd / land) * 160] : dd < 1.0 ? [600 + sin(dd * 40) * 5, 930] : dd < 1.25 ? [lerp(600, 380, sm(dd, 1.0, 1.25)), 930 - bmp(dd, 1.0, 1.25) * 70] : dd < wS - tIn ? [380, 930 + sin(dd * 9) * 6] : [lerp(380, 560, sm(dd, wS - tIn, wS - tIn + .3)), 930 - sm(dd, wS - tIn, wS - tIn + .3) * 150]; };
    // the coin: out of her bag on "rent", then three bounces down the hair
    const cd = d - drop, B = [[0, 560, 800], [E0 + .12 - wR + .05, 300, 1150], [E0 + .36 - wR + .05, 760, 1330], [E0 + .58 - wR + .05, 380, 1640], [E0 + .8 - wR + .05, 560, 2100]];
    let coin = ''; if (cd >= 0) { let i = 0; while (i < B.length - 2 && cd > B[i + 1][0]) i++; const a = B[i], b = B[i + 1], u = clamp((cd - a[0]) / (b[0] - a[0])); coin = G(lerp(a[1], b[1], u), lerp(a[2], b[2], u * u) - sin(PI * u) * 90, 1.9, cd * 500, C(0, 0, 34, '#ffd23f', 7) + C(0, 0, 22, 'none', 4, 'stroke="#c9952a"') + T('1', 0, 13, 34, S, { sw: 0 })); }
    return hairMacro(c, d) + tenant(fpos, t, 5.4, { case: d > 1.3 }) + (d > land && d < 1.0 ? L(`M${548 + sin(d * 40) * 10},965 l-22,12 M${652 - sin(d * 40) * 10},965 l22,12`, S, 6) : '') + coin + `<rect width="${W}" height="${H}" fill="url(#vig)"/>`; };

  // =====================================================================================================
  const stain = c => { const t = c.t, wP = c.w('pizza'), wO = c.w('older'), wM = c.w('most'), E0 = c.end, sniff = E0 + .1, shr = E0 + .5;
    const p = [450, 1660, 1, 1], Ls = bedRoom(c, { fg: 0 }), sx = p[0] + 52, sy = p[1] - 290;
    Ls.add(G(40, 1500, 1, 0, nightstand(0, 0, c.T, K(t, [[wM, 0], [wM + .5, -15, back]]))), 'mid');
    // Biscuit, far right, takes one more step away
    Ls.add(G(K(t, [[shr, 700], [shr + .45, 772]]), 1575, .52, 0, cat(q => ({ expr: 'side', look: [-8, 0], walk: q > shr && q < shr + .45 ? (q - shr) * 14 : undefined }), c)), 'mid');
    Ls.add(G(p[0], p[1], 1, 0, OT(q => ({ sit: 1, ...act(q, [[0, 'calm'], [wP - .15, 'smug'], [wO, 'proud'], [wM + .3, 'confused'], [sniff + .12, 'disgusted'], [shr, 'awkward']]),
      ...A.gaze(q, [[0, [60, -420]], [wM + .3, [-330, -560]], [sniff - .1, [80, -500]], [shr, [-330, -560]]]), headExtra: colander(0, -938, 1, -28),
      armL: AK(q, [[wP - .2, 'down'], [wP, [214, -470, 150, -560]], [wM + .2, [214, -470, 150, -560]], [wM + .4, 'down']]), handL: q > wP - .1 && q < wM + .3 ? 'thumb' : undefined, chest: sm(q, wO - .1, wO + .15) * (1 - sm(q, wM + .1, wM + .4)) * .9,
      armR: AK(q, [[0, 'pocket'], [wP - .2, 'pocket'], [wP, 'hip'], [wM + .2, 'hip'], [wM + .4, 'down'], [sniff - .2, 'down'], [sniff, 'tug'], [shr - .1, 'tug'], [shr + .1, 'down']]),
      nod: bmp(q, sniff - .1, sniff + .4) * 22, tears: q > sniff + .15 && q < shr ? 1 : 0, ...A.shrug(q, shr, { hold: .5 }) }), c)));
    // the stain bubbles once
    const bb = t - wO - .05; if (bb > 0 && bb < .5) Ls.add(C(sx + 6, sy - 10 - bb * 30, 16 * eo(bb / .25), 'rgba(224,112,60,.85)', 5, `opacity="${bb < .4 ? 1 : 0}"`) + (bb > .4 ? L(`M${sx - 14},${sy - 40} l-12,-12 M${sx + 6},${sy - 46} v-16 M${sx + 26},${sy - 40} l12,-12`, S, 5) : ''));
    const lk = seg(t, wP - .1, wP + .25) * (1 - seg(t, wM + .1, wM + .3));
    Ls.add(docLine(`M${sx + 44},${sy - 30} L${sx + 130},${sy - 120}`, lk) + (lk > .6 ? G(sx + 190, sy - 156, .8, 0, docTag('EST. 2021', 0, 0, lk)) : ''), 'light');
    return shot(c, [[0, ...CAM.insert(p[0] + 40, p[1] - 190, 420, 800)], [wP + .15, ...CAM.insert(sx + 70, sy - 40, 460, 860)], [wM, ...CAM.insert(sx + 70, sy - 50, 440, 860)], [wM + .45, ...CAM.frame(380, p[1] - 596, 1.25, 700), 'eio', 0], [sniff, ...CAM.frame(380, p[1] - 596, 1.25, 700), 'eio', 0], [sniff + .3, ...CAM.frame(400, p[1] - 596, 1.36, 700), 'eio', -5], [c.d, ...CAM.frame(400, p[1] - 596, 1.36, 700), 'eio', -3]], Ls); };

  // =====================================================================================================
  const catScene = c => { const t = c.t, wM = c.w('Mister'), wB = c.w('Biscuit'), wS = c.w('safe'), E0 = c.end, say = c.say('kitty'), tPaw = E0 + 1.5, tGulp = E0 + 2.02, tB1 = E0 + .06, tB2 = E0 + .95;
    const o = [250, 1650, .78, 1], bz = [880, 1650, .7];
    if (t >= tPaw && t < tGulp) {                                // low close-up: THE PAW pushes the envelope across the line
      const d = t - tPaw, k = eo(seg(d, .06, .48)), ex = lerp(760, 330, k) + ring2(d - .48, 30, 9) * 10;
      let s = full(Array.from({ length: 8 }, (_, i) => `<rect x="-100" y="${620 + i * 190}" width="1300" height="186" fill="${i % 2 ? '#8a5e3c' : '#805634'}" stroke="${S}" stroke-width="7"/>`).join(''), '#3d4f7c') + R(-20, 560, 1120, 60, 0, '#2c3558', 7); let u = '';
      u += docLine('M540,880 V2200', 1);
      u += G(120 - ring2(d - .48, 30, 9) * 8, 1420, 1, -8, E(0, 30, 190, 30, 'rgba(0,0,0,.25)', 0) + P('M-260,0 q0,-120 130,-120 h130 q110,0 110,80 v40Z', '#e8c9a0', 9) + L('M-260,0 h370', S, 9) + R(-262, 0, 374, 30, 10, '#fff', 8));    // his shoe
      u += E(ex, 1440, 250, 26, 'rgba(0,0,0,.25)', 0) + G(ex, 1400, [1.5, .8], -5, env(0, 0, 1, 0));
      const px = ex + 380; u += L(`M1200,1250 Q${px + 250},1300 ${px + 60},1370`, S, 150) + L(`M1200,1250 Q${px + 250},1300 ${px + 60},1370`, '#f6d9a8', 132) + E(px, 1390, 110, 76, '#fff', 9) + L(`M${px - 60},1400 v40 M${px - 14},1410 v44 M${px + 34},1406 v40`, S, 7);
      s = full('', '#3d4f7c') + G(540, 850, 1.3, 0, G(-540, -1130, 1, 0, s.replace(/^<rect[^>]*>/, '') + G(0, -280, 1, 0, u)));
      return s + `<rect width="${W}" height="${H}" fill="url(#vig)"/>`; }
    const Ls = bedRoom(c, { mess: 1, fg: 0 }), gulp = t >= tGulp, lean = sm(t, E0 + .1, E0 + .5) * (1 - sm(t, E0 + 1.4, E0 + 1.55));
    Ls.add(G(o[0], o[1], o[2], 0, OT(q => gulp ? { sit: 1, ...act(q, [[tGulp, 'surprised'], [tGulp + .12, 'worried']]), ...A.gaze(q, [[tGulp, [120, -100]], [tGulp + .2, [700, -400]]]), nod: bmp(q, tGulp + .1, tGulp + .4) * 14, sweat: 1, armR: 'clasp', armL: 'clasp', headExtra: colander(0, -938, 1, -28) }
      : { sit: 1, ...act(q, [[0, 'calm'], [wB, 'pleading'], [E0 + 1.45, 'nervous']]), lookAt: [800, -560], lean: 13 * lean, headX: 16 * lean, talk: say, headExtra: colander(0, -938, 1, -28),
          armR: AK(q, [[wB - .2, 'down'], [wB + .15, 'reach'], [E0 + 1.6, 'reach'], [E0 + 1.8, 'down']]).map((v, i) => i === 3 ? v + sin(q * 26) * 5 * (q > wB + .2 && q < E0 + 1.6 ? 1 : 0) : v), handR: 'pinch', armL: 'hip' }, c)));
    if (!gulp) { const bk = lean; Ls.add(G(700, 1668, [1, .58], -7, env(0, 0, .7, 0)) + G(bz[0] + 44 * bk, bz[1], bz[2], 7 * bk, cat(q => ({ expr: q > E0 + 1.25 ? 'smug' : 'judge', look: [-9, 0], ...A.tailFlick(q, E0 + 1.2), ...A.earTwitch(q, wB + .1, { side: -1 }), ...A.earTwitch(q, E0 + 1.0, { side: 1 }), ...A.slowBlink(q, E0 + 1.1) }), c)));
      const lk = seg(t, wM - .1, wM + .45) * (t < tB1 ? 1 : 0); Ls.add(docLine(`M${o[0] + 120},1610 H${bz[0] - 110}`, lk) + (lk > 0 ? [0, 1, 2, 3, 4, 5, 6].map(i => i / 6 <= lk ? L(`M${o[0] + 120 + i * (bz[0] - 230 - o[0]) / 6},1594 v32`, '#fff', 6) : '').join('') : '') + (lk > .5 ? tag('6 STEPS', 560, 1452, TYPE.size.s, COL.panel, '#fff', 0, .9 + .1 * eo(seg(lk, .5, 1)), 'cap') : ''), 'light'); }
    else Ls.add(G(o[0] + 150, 1668, [1, .58], 4, env(0, 0, .7, 0)));
    return gulp ? shot(c, [[tGulp, ...CAM.med(o, 1.05)], [c.d, ...CAM.med(o, 1.15)]], Ls) : shot(c, [[0, 530, 1330, 1.08], [tB1 - .001, 540, 1325, 1.15, 'cut'], [tB1, ...CAM.cu(o, .8)], [tB2 - .001, ...CAM.cu(o, .88), 'cut'], [tB2, ...CAM.frame(900, 1470, 1.9, 830)], [tPaw, ...CAM.frame(925, 1470, 2.05, 830)]], Ls, { handheld: .25 }); };

  // =====================================================================================================
  // POV: the card in his own two hands (sleeves come up from the bottom corners; the thumbs sit on the side edges, never on the words)
  const heldCard = (c, inner, cy, sc, rot = 0, jolt = 0, bg0) => { const hw = 320 * sc, bob = sin(c.T * 2.2) * 5 + jolt, skin = '#f3c7a1';
    const arm = m => { const hx = 540 + m * (hw + 14), hy = cy + 60 + bob, d = `M${540 + m * 700},1990 Q${540 + m * 640},${hy + 420} ${hx + m * 40},${hy + 90}`; return L(d, S, 196) + L(d, '#7fae5a', 180) + L(`M${hx + m * 70},${hy + 180} q${-m * 60},-30 ${-m * 110},4`, '#6a9a48', 10) + E(hx + m * 34, hy + 10, 84, 104, skin, 8); };
    const thumb = m => { const hx = 540 + m * (hw + 14), hy = cy + 60 + bob; return G(hx - m * 34, hy - 6 + sin(c.T * 5 + m) * 3, 1, m * -28, E(0, 0, 36, 62, skin, 7) + L('M-14,-34 q14,-10 28,0', 'rgba(255,255,255,.55)', 5)); };
    const bg = full(`<g filter="url(#soft)">${R(560, 260, 420, 1100, 10, '#6b4a30', 0)}${R(-40, 300, 360, 1000, 10, '#5d4026', 0)}${R(620, 420, 220, 90, 8, '#d9a82c', 0)}</g>` + `<rect y="1600" width="${W}" height="330" fill="#5b3d28"/><rect y="1600" width="${W}" height="14" fill="${S}" opacity=".5"/>`, '#33406a') + `<rect width="${W}" height="${H}" fill="#1b1630" opacity=".38"/>`;
    return (bg0 ? bg0 + `<rect width="${W}" height="${H}" fill="#1b1630" opacity=".2"/>` : bg) + arm(-1) + arm(1) + G(540, cy + bob, sc, rot, inner) + thumb(-1) + thumb(1) + `<rect width="${W}" height="${H}" fill="url(#vig)" opacity=".7"/>`; };
  const invite = c => { const t = c.t, wMa = c.w('married'), wTh = c.w('thirty'), wB = c.w('best'), wI = c.w('is', 2), wOt = c.w('Otis'), E0 = c.end, say = c.say('me');
    const i1 = wMa - .12, i1e = wMa + .62, i2 = wTh - .3, i2e = wTh + .42, i3 = wB - .1, i3e = wI - .1;
    if (t >= i1 && t < i1e) { const d = t - i1; return heldCard(c, card('front', 1, c.T), 800 + (1 - pop(t, i1, .2)) * 160, 1.42, -3 + ring2(d, 20, 8) * 3) + confettiPuff(540, 520, (d + .2) / 1.1, 14); }
    if (t >= i2 && t < i2e) { const d = t - i2; return heldCard(c, card('date', seg(t, wTh - .12, wTh + .22), c.T), 800, 1.42, -2 + ring2(d, 20, 8) * 2, ring2(t - wTh, 26, 8) * 10); }
    if (t >= i3 && t < i3e) { const d = t - i3; return heldCard(c, card('flap', pop(t, wB + .02, .3), c.T), 600, 1.32, -2 + ring2(t - wB - .02, 22, 7) * 3, abs(ring2(t - wB - .1, 20, 7)) * 26 + sin(t * 46) * 3 * seg(t, wB + .5, i3e)); }
    const p = [760, 1640, .92], Ls = doorRoom(c, { clock: '19:46' }), tSq = .5, tJump = E0 + .02, tFaint = E0 + .9, tAv = E0 + 1.28, fd = t - tFaint;
    Ls.add(G(DOORX + 122, 760, 1.1, 0, cobweb), 'bg'); Ls.add(tally(40, 400, 41, 1), 'mid');
    Ls.add(wallB(250, 1500, c.T, bmp(t, tFaint + .2, tAv) * .6, t - tAv));
    const squeeze = seg(t, tSq - .06, tSq), out = t - tSq, got = .98, frz = t > wOt - .05 && t < tJump, melt = t >= i1e && t < i2, count = t >= i2e && t < i3;
    // the card springs out of the envelope, turns over twice and drops into his hands
    const tipX = p[0] - 590, tipY = 1198, ck = seg(out, 0, got - tSq);
    const cardFly = out > 0 && t < got ? G(lerp(tipX, p[0] - 90, ck), lerp(tipY, 1250, ck) - sin(PI * ck) * 330, lerp(.2, .3, ck), -40 + ck * 740, card('front')) : '';
    Ls.add(G(p[0], p[1], p[2], 0, OT(q => ({
      ...act(q, [[0, 'scared'], [tSq + .02, 'panicked', 'snap'], [got - .05, 'worried'], [i1e - .1, 'ecstatic'], [i2e - .1, 'worried'], [i3e, 'nervous'], [wOt - .05, 'shut', 'snap'], [tJump, 'panicked', 'snap'], [tFaint - .1, 'dizzy']]),
      turn: K(q, [[0, .7], [got - .2, .7], [got + .1, 0]]), look: q < tSq ? [-13, 2] : q < got ? [-10, -8] : frz ? [0, 9] : undefined, life: frz ? 0 : 1, shiver: q < tSq ? 1 : 0, sweat: q < i1 || count || q > i3e ? 1 : 0, blush: melt ? 1 : 0,
      crouch: bmp(q, tSq, tSq + .3) * 30, sq: 1 + ring2(q - tSq, 26, 9) * .05 + (melt ? sin(q * 22) * .02 : 0), lean: K(q, [[0, 9], [tSq, 9], [tSq + .12, 16], [got, 0]]), tip: melt ? .5 + .5 * sin(q * 22) : 0, hop: melt ? abs(sin(q * 11)) * 16 : 0,
      armL: AK(q, [[0, 'out'], [tSq + .25, 'out'], [got - .15, 'reach'], [got + .05, 'hold'], [i1e, 'hold'], [i1e + .15, 'cheek'], [i2 - .02, 'cheek'], [i2e, [215, -470, 150, -640]], [i3, [215, -470, 150, -640]], [i3e, 'hold'], [tJump - .02, 'hold']]),
      armR: AK(q, [[0, 'guard'], [got - .2, 'guard'], [got + .05, 'hold'], [tJump - .02, 'hold']]),
      itemL: q < got - .12 ? G(0, 0, [-1, 1], 0, tongs(1 - squeeze, out < 0 ? G(250, 0, .42, 84, env(0, 0, 1, 0)) : G(232, 6, .3, 84, R(-170, -110, 340, 220, 12, '#fff8e8', 7) + L('M-170,-110 L0,-10 L170,-110', S, 7)))) : '',
      itemR: q >= got && q < tJump ? G(-34, -34, .22, -8 + (frz ? 0 : sin(q * 30) * 2 * (q > i3e ? 1 : 0)), card(q > i3 ? 'flap' : 'front')) : '', handL: count ? 'open' : undefined,
      ...(count ? { ...A.gaze(q, [[i2e, [120, -1900]], [i2e + .32, [-150, -640]]]), headX: sin(q * 14) * 3 } : {}),
      ...(q > i3e && q < wOt ? { look: [sin(q * 13) * 8, 9], nod: 6 } : {}),
      ...(q >= tJump ? A.take(q, tJump, { hold: .3, amp: 1.3, face: 'panicked' }) : {}), talk: say, ...(q >= tFaint ? { rot: -88 * Math.pow(seg(fd, 0, .36), 2.2) + 8 * abs(ring2(fd - .36, 18, 7)), armL: 'down', armR: 'down', life: 0 } : {}),
      headExtra: q < tJump ? colander(0, -938, 1, -8 + ring2(q - tSq, 24, 7) * 12) : '' }), c)));
    // he counts the days on his fingers and runs out
    if (count) { const n = Math.min(5, 1 + Math.floor((t - i2e - .2) / .11)), hx = p[0] - 150 * p[2], hy = p[1] - 640 * p[2]; if (n > 0) Ls.add(Array.from({ length: n }, (_, i) => L(`M${hx - 40 + i * 20},${hy - 44 - bmp(t, i2e + .2 + i * .11, i2e + .34 + i * .11) * 14} v-26`, '#fff', 7, 'opacity=".9"')).join(''), 'light'); }
    // the colander pops off on the jump, the card goes up with it (it comes down in the next scene)
    if (t >= tJump) { const d = t - tJump; Ls.add(colander(p[0] + d * 520, p[1] - 938 * p[2] - 1700 * d + 2100 * d * d, .92, d * 620), 'mid'); if (d < .7) Ls.add(G(p[0] - 230 - d * 260, 1230 - 2500 * d + 900 * d * d, .22, d * 900, card('flap')), 'light'); }
    Ls.add(cardFly + (out > 0 ? confettiPuff(tipX + 10, tipY - 10, out / .8) : '') + (out > 0 && out < .12 ? L(`M${tipX},${tipY - 60} v-50 M${tipX - 50},${tipY - 40} l-36,-36 M${tipX + 50},${tipY - 40} l36,-36`, '#fff', 8) : ''), 'light');
    // THE STEP: Biscuit moves one step left; a box lands exactly where he was
    Ls.add(G(K(t, [[tJump, 1500], [tJump + .7, 900, eo], [tAv + .1, 900], [tAv + .4, 780]]), 1770, .72, 0, cat(q => ({ expr: q > tAv + .75 ? 'judge' : 'side', look: q > tAv + .75 ? [0, 0] : [-8, 0], walk: (q > tJump && q < tJump + .7) || (q > tAv + .1 && q < tAv + .4) ? (q - tAv) * 16 : undefined, ...A.earTwitch(q, tAv + .5, { side: 1 }), ...A.slowBlink(q, tAv + .95) }), c)), 'front');
    if (t > tAv + .15) { const d = seg(t, tAv + .15, tAv + .47); Ls.add(nbox(905, lerp(600, 1770, d * d) - abs(ring2(t - tAv - .47, 20, 8)) * 30, 1.2, (1 - d) * 60 + 6, 41), 'front'); }
    // part of the avalanche lands on him
    if (t > tAv) Ls.add([[150, 1560, 24, 33], [330, 1600, -16, 37], [500, 1570, 12, 29], [20, 1640, -30, 22]].map((b, i) => { const d = seg(t, tAv + .05 + i * .07, tAv + .4 + i * .07); return d <= 0 ? '' : nbox(b[0], lerp(500, b[1], d * d) - abs(ring2(t - tAv - .4 - i * .07, 20, 8)) * 26, 1.3, b[2] + (1 - d) * 80, b[3], i === 1); }).join(''), 'front');
    return shot(c, [[0, 520, 1060, 1.02], [tSq, 520, 1060, 1.05], [got, ...CAM.med(p, .9)], [i1e, ...CAM.med(p, 1)], [i2e, ...CAM.med(p, 1.08)], [i3e, ...CAM.med(p, 1.1)], [wOt - .08, ...CAM.med(p, 1.1), eo], [wOt + .1, ...CAM.cu(p, .92)], [tJump + .1, ...CAM.cu(p, .92), 'eo'], [tJump + .4, 620, 1215, 1.0], [tFaint, 620, 1215, 1.0], [tFaint + .45, 420, 1215, 1.0], [c.d, 420, 1235, 1.03]], Ls, { shake: [tAv + .1, .5, 14], free: 1 }); };

  // ---------------- the phone: one chat design for every phone shot ----------------
  const M1 = "Hi Otis! It's Zoe.\nRob gave me your number.", M2 = 'Best man + maid of honor\nopen the dance floor!\nVideo call tomorrow at 6?', M3 = 'Sounds great!', M4 = 'YAY!! See you at 6!';
  const chatUI = (c, o = {}) => { const t = c.T; let s = full('', '#e9edf7'), y = o.y0 || 372;
    if (!o.band || o.kb === 0) s += R(-10, 190, 1100, 150, 0, '#fff', 6) + C(110, 265, 46, '#ff8fc7', 6) + T('Z', 110, 283, 52, '#fff', { font: 'ui', sw: 0 }) + T('Zoe', 186, 262, 50, S, { font: 'ui', sw: 0, anchor: 'start' }) + T('new number', 186, 306, 32, '#7a7f96', { font: 'ui', sw: 0, anchor: 'start' });
    for (const m of o.msgs || []) { const lines = m.text.split('\n'), w = Math.max(...lines.map(l => textW(l, 46, 'ui'))) + 76, h = lines.length * 58 + 44, k = m.k == null ? 1 : m.k;
      if (k > 0) s += G(m.me ? (o.kb === 0 ? 820 : 1030) - w / 2 : 50 + w / 2, y + h / 2, .6 + .4 * back(k), 0, R(-w / 2, -h / 2, w, h, 34, m.me ? '#3d8bf0' : '#fff', 6) + lines.map((l, j) => T(l, -w / 2 + 38, -h / 2 + 62 + j * 58, 46, m.me ? '#fff' : S, { font: 'ui', sw: 0, anchor: 'start' })).join('') + (m.extra || ''), clamp(k * 3));
      if (k > 0) y += h + 24; }
    if (o.band) s += o.band;
    if (o.kb === 0) return G(0, -47.5, 1.25, 0, s) + (o.thumbs ? [-1, 1].map(m => G(540 + m * 330 + sin(t * 31 + m) * 5, 1900 + sin(t * 27) * 6, 1, m * -14, E(0, 0, 120, 250, '#f3c7a1', 9))).join('') : '');
    // quick replies, draft field, send, keyboard
    (o.chips || []).forEach((ch, j) => { const x = [200, 560, 880][j], w = [300, 290, 150][j], k = ch.k == null ? 1 : ch.k; if (k > 0) s += G(x, 990, back(k), 0, R(-w / 2, -44, w, 88, 44, ch.hot ? '#ffd23f' : '#fff', 6) + (j === 2 ? G(0, 4, 1, 0, P('M-24,6 h14 v-26 l14,-22 q12,2 8,18 l-2,10 h22 q10,2 8,14 l-8,28 h-40 Z', '#ffd23f', 5)) : T(ch.t, 0, 16, 40, S, { font: 'ui', sw: 0 }))); });
    s += R(40, 1080, 800, 104, 52, '#fff', 6) + (o.draft != null ? T(o.draft + (Math.floor(t * 2.5) % 2 ? '|' : ''), 84, 1148, 46, o.draft ? S : '#9aa0b8', { font: 'ui', sw: 0, anchor: 'start' }) : T('Message', 84, 1148, 46, '#9aa0b8', { font: 'ui', sw: 0, anchor: 'start' }))
      + G(940, 1132, 1 + (o.send || 0) * .08 * sin(t * 18), 0, C(0, 0, 56, '#3d8bf0', 6) + P('M-22,18 L26,0 L-22,-18 L-12,0Z', '#fff', 4));
    s += R(-10, 1230, 1100, 720, 0, '#cfd5e6', 6); for (let r = 0; r < 4; r++) for (let k = 0; k < 10 - r; k++) s += R(24 + r * 52 + k * 104, 1262 + r * 150, 92, 126, 16, '#fff', 4);
    return s; };
  const pawArm = (x, y, s = 1) => G(x, y, s, 0, L('M160,-1500 Q120,-500 20,-120', S, 250) + L('M160,-1500 Q120,-500 20,-120', '#f6d9a8', 226) + E(0, -30, 170, 150, '#fff', 10) + [[-96, -130], [-34, -172], [34, -172], [96, -130]].map(q => E(q[0], q[1], 46, 54, '#fff', 9)).join('') + E(0, -10, 70, 58, '#ff9fb2', 6) + [[-92, -118], [-32, -156], [32, -156], [92, -118]].map(q => E(q[0], q[1], 22, 26, '#ff9fb2', 5)).join(''));
  const bath = (c, o = {}) => SET.bathroom(c.T, { angle: 'side', time: 'night', clock: '19:56', ...o });
  const zoe = RIG.actor(ZOE);

  // =====================================================================================================
  const note = c => { const t = c.t, wR = c.w('reads'), wS = c.w('Save'), wZ = c.w('Zoe'), E0 = c.end;
    if (t >= wS - .12 && t < wZ - .12) { const d = t - wS + .12;     // insert: her handwriting, seen from the floor
      const ceil = full(G(300, 300, 1, 0, L('M0,-320 V-60', S, 10) + P('M-120,0 q0,-90 120,-90 q120,0 120,90Z', '#ffe9a0', 8) + E(0, 0, 120, 26, '#fff6c9', 7)) + [[820, 240], [930, 520], [140, 760], [700, 1560], [240, 1650]].map((q, i) => star4(q[0], q[1], .5 + .12 * sin(c.T * 3 + i), '#d8f59a', 20 * i)).join('') + L('M1080,0 l-150,120 M1080,60 l-90,160 M940,110 q30,60 80,70', 'rgba(255,255,255,.4)', 4), '#2c3558');
      return heldCard(c, card('back', 1, c.T), 800 + (1 - pop(t, wS - .12, .2)) * 120, 1.5 + d * .04, -4 + ring2(d, 18, 8) * 2, sin(t * 40) * 3 * seg(d, .5, .9), ceil) + tenant(q => [870 + sin(q * 2.2) * 60, 360 + cos(q * 3.1) * 40], t, 2.6); }
    const after = t >= wZ - .12, up = sm(t, wZ + .1, wZ + .6);
    let s = full(Array.from({ length: 8 }, (_, i) => `<rect x="${i * 150 - 40}" y="-100" width="146" height="2200" fill="${i % 2 ? '#8a5e3c' : '#805634'}" stroke="${S}" stroke-width="6"/>`).join(''), '#8a5e3c');
    s += nbox(190, 520, 1.7, 24, 7) + nbox(920, 700, 1.7, -38, 23, 1) + nbox(150, 1500, 1.7, -14, 12) + nbox(960, 1640, 1.7, 50, 31) + G(880, 330, 1, 30, colander(0, 0, 1.2));
    s += E(540, 1500, 470, 560, 'rgba(0,0,0,.22)', 0) + G(540 + up * 0, 1960 - up * 70, 1.5 + up * .12, 0, OT(q => ({ ...act(q, [[0, 'dizzy'], [.5, 'surprised'], [wR, 'confused'], [wZ - .12, 'surprised', 'snap'], [wZ + .05, 'love']]), blush: after ? 1 : 0,
      look: !after && q > wR ? [sin(q * 12) * 9, 5] : undefined, armR: AK(q, [[.4, 'down'], [wR, 'cheek'], [wR + .3, [215, -400, 150, -520]], [wZ + .1, [215, -400, 150, -520]], [wZ + .4, [236, -560, 300, -760]]]), armL: AK(q, [[wZ + .1, 'down'], [wZ + .4, 'cheek']]),
      itemR: q > wR + .05 ? G(-20, -60, .3, -12, card('back')) : '', tilt: after ? sin(q * 5) * 5 : 0, sq: 1 + (after ? sin(q * 10) * .012 : 0), hop: after ? abs(sin(q * 10)) * 10 : 0 }), c));
    s += nbox(560, 1640 - up * 30, 2.3, -9, 19);
    // the card lands on his face (it wipes the lens on the way down)
    if (t < wR + .05) { const k = eo(seg(t, 0, .42)); s += G(540 + (1 - k) * 60, lerp(900, 930, k), lerp(4.6, .62, k), lerp(30, -8, k) + ring2(t - .42, 20, 9) * 5, card('back')); }
    if (after) { for (let i = 0; i < 6; i++) { const k = ((t - wZ) * .7 + i / 6) % 1; s += heart(200 + i * 140 + sin(t * 3 + i) * 30, 900 - k * 600, (.5 + rnd(i) * .5) * sin(PI * k), '#ff4d7e', sin(t * 4 + i) * 12); }
      const sw = t - wZ - .75; s += tenant(q => { const d = q - wZ - .2; return d < .55 ? [lerp(1150, 850, eo(d / .5)), 560 + sin(q * 20) * 6] : [850 + (d - .55) * 30, 560 + Math.pow(Math.max(0, d - .7), 2) * 900]; }, t, 3, {}) + (sw > 0 ? heart(850, 480 - sw * 80, .3 * (1 - sw), '#ff4d7e') : ''); }
    return full(G(540, 960, 1.16, -9 + up * 5, G(-540, -960, 1, 0, s)), '#805634') + `<rect width="${W}" height="${H}" fill="url(#vig)" opacity=".6"/>`; };

  // =====================================================================================================
  const photoArt = (c, k = 1) => { const fr = (skin, top, hair, hc, x, m, ex) => G(x, 330, .62, 0, person({ skin, top, pants: '#3b4f8a', shoes: '#fff', hair, hairColor: hc, expr: ex, life: 0, armL: m < 0 ? 'out' : 'hip', armR: m > 0 ? 'out' : 'hip', tilt: m * -5, seed: x }, 0));
    return R(-470, -360, 940, 720, 10, '#f4efe2', 9) + `<clipPath id="phc"><rect x="-430" y="-320" width="860" height="560"/></clipPath><g clip-path="url(#phc)">` + R(-430, -320, 860, 560, 0, '#9fd8ef', 0) + R(-430, 60, 860, 200, 0, '#8fcf7a', 0) + R(-330, -240, 300, 300, 6, '#d9b08c', 6) + R(-290, -200, 60, 80, 4, '#7fb8d0', 5) + R(-190, -200, 60, 80, 4, '#7fb8d0', 5) + R(-90, -200, 60, 80, 4, '#7fb8d0', 5)
      + fr('#f0c9a8', '#7fd8ff', 'cut', '#5a3a22', -190, -1, 'grin') + fr('#8d5a3c', '#ff8a7a', 'bun', '#1b1630', 150, 1, 'happy') + G(-20, 340, .66, 0, zoe({ expr: 'laugh', life: 0, armL: 'out', armR: 'out', tilt: 4 }, 0))
      // the plant, and somebody behind it
      + G(330, 300, .5, 0, OT({ life: 0, expr: 'worried', look: [-10, 0], stink: 0 }, 0)) + G(322, 250, 1, 0, P('M-70,0 h140 l-16,-90 h-108Z', '#c9683f', 6) + [-70, -40, -10, 22, 54, 80].map((a, i) => P(`M0,-88 q${a - 20},-150 ${a * 1.7},${-300 + abs(a) * .9} q${-a * .2},130 ${-a * 1.7 + 8},${300 - abs(a) * .9}Z`, i % 2 ? '#3f8f4f' : '#56ab63', 5)).join(''))
      + '</g>' + R(-430, -320, 860, 560, 0, 'none', 6) + T('CLASS OF 2019', 0, 314, 44, '#6b6257', { font: 'ui', sw: 0 }); };
  const zoeScene = c => { const t = c.t, wZ = c.w('Zoe'), wM = c.w('maid'), wH = c.w('His'), wC = c.w('crush'), wT = c.w('They'), wN = c.w('never'), E0 = c.end, tOut = wT - .1;
    if (t < tOut) {                                             // the framed college photo
      const cam = CAM.at(t, [[0, 0, 0, 1.12], [wM, -70, 10, 1.22], [wH - .1, -70, 10, 1.22], [wH + .45, 200, 30, 1.22], [tOut, 204, 30, 1.25]]), inv = sm(t, wM - .15, wM + .15) * (1 - sm(t, wH - .2, wH + .05));
      let s = full(`<rect width="${W}" height="${H}" fill="#3d4f7c"/>` + Array.from({ length: 9 }, (_, i) => `<rect x="${i * 130 - 20}" y="0" width="12" height="${H}" fill="#384873"/>`).join(''), '#3d4f7c');
      s += G(540 + (300 - cam[0]) * cam[2], 800 + (900 - cam[1]) * cam[2], cam[2] * 1.5, 4, wallCal(0, 0, 0, 0)) + G(540 - cam[0] * cam[2], 800 - cam[1] * cam[2], cam[2], -2, C(0, -372, 12, '#cfd3e6', 5) + photoArt(c));
      const ak = pop(t, wZ + .2, .25), ok = pop(t, wC + .12, .25);
      if (t < wH + .1) s += G(540 - cam[0] * cam[2] - 14 * cam[2], 800 + (-330 - cam[1]) * cam[2] + sin(t * 8) * 6, ak, 0, heart(0, -40, .9, '#ff4d7e') + P('M-16,10 h32 v50 h24 l-40,50 l-40,-50 h24Z', '#ff4d7e', 7));
      if (ok > 0) s += tag('OTIS', 540 + (330 - cam[0]) * cam[2] - 150, 800 + (-190 - cam[1]) * cam[2] - 80, TYPE.size.m, COL.yellow, S, -6, ok) + G(540 + (330 - cam[0]) * cam[2] - 60, 800 + (-190 - cam[1]) * cam[2] + 10, ok * .5, 50, P('M-110,-22 h120 v-40 l100,62 l-100,62 v-40 h-120Z', '#ffd23f', 8));
      // he holds the invitation up next to her and nods
      if (inv > 0) s += G(262, 1900 - inv * 640 + sin(t * 20) * 8 * inv, .62, -8 + sin(t * 20) * 2, card('front') + E(-150, 250, 80, 110, '#f3c7a1', 9));
      return s + `<rect width="${W}" height="${H}" fill="url(#vig)" opacity=".7"/>`; }
    const Ls = bedRoom(c, { clock: '19:48', fg: 0 }), q0 = t - tOut, step = E0 + .2, ox = K(t, [[step, 560], [step + .45, 800]]);
    Ls.add(G(330, 660, .34, K(t, [[0, 5], [1, 5]]), photoArt(c)), 'bg');
    Ls.add(G(ox, 1640, 1, 0, OT(q => ({ ...act(q, [[tOut, 'dreamy'], [wN + .15, 'surprised'], [step, 'awkward']]), ...A.gaze(q, [[tOut, [-260, -980]], [wN + .15, 'cam'], [step + .5, [-300, -700]], [E0 + .6, 'cam']]),
      crouch: K(q, [[step - .1, 46], [step + .3, 0]]), armL: AK(q, [[step, 'guardLow'], [step + .4, 'down']]), armR: AK(q, [[step, 'guardLow'], [step + .4, 'down'], [E0 + .55, 'down'], [E0 + .7, 'chin'], [E0 + .95, 'chin']]), handR: q > E0 + .6 ? 'fist' : undefined,
      walk: q > step && q < step + .45 ? (q - step) * 14 : undefined, wk: 1, nod: bmp(q, E0 + .65, E0 + .95) * 10, blush: q > step ? 1 : 0, itemL: '' }), c)));
    Ls.add(nightstand(520, 1680, c.T, -15, 1.45));
    return shot(c, [[tOut, 520, 1000, 1.06], [wN, 540, 1010, 1.12], [step, 560, 1010, 1.12], [c.d, 640, 1000, 1.2]], Ls); };

  // =====================================================================================================
  const mirrorShot = (c, refl, crack, keys, nearX = 0, extra = '', nearFn = { tilt: 2 }) => { const Ls = SET.bathroom(c.T, { angle: 'ots', time: 'night', mirror: refl, crack });
    if (extra) Ls.add(extra, 'mid');
    return shot(c, keys, Ls, { near: G(nearX, 0, 1, 0, CAM.near(OT(RIG.merge({ back: 1 }, nearFn), c), -1, 1.3, 1330)) }); };
  const RX = 700, RY = 1560;
  const sparkle = (x, y, d) => d < 0 ? '' : d < .45 ? star4(x, y, 1.5 * sin(PI * d / .45) + .3, '#fff', d * 200) : G(x, y, .34, 0, P(`M-34,-10 q10,-30 40,-22 q34,-8 30,24 q8,${40 + Math.min(.5, d - .45) * 120} -14,${50 + Math.min(.5, d - .45) * 150} q-10,-30 -22,-34 q-40,6 -34,-18Z`, '#c9b12e', 9));
  const mirror = c => { const t = c.t, wP = c.w('practices'), wB = c.w('best'), wS = c.w('smile'), E0 = c.end, inK = eo(seg(t, 0, .5));
    const refl = G(RX - (1 - inK) * 620, RY, 1, 0, OT(q => ({ ...act(q, [[0, 'determined'], [wS - .05, 'shy'], [E0 + .08, 'grin'], [E0 + .46, 'queasy', .22]]), ...(q > E0 + .4 ? { look: [2, 11], lean: -4 * sm(q, E0 + .4, E0 + .7), tears: q > E0 + .7 ? 1 : 0 } : {}), walk: q < .5 ? q * 13 : undefined, wk: 1 - inK,
      armR: AK(q, [[.3, 'fist'], [wP - .12, 'fist'], [wP + .05, [200, -560, 60, -760]], [wP + .22, [240, -560, 300, -720]], [wP + .4, [200, -560, 80, -700]], [wP + .55, 'hip'], [wS + .45, 'hip']]), handR: 'fist', ...A.fistPump(q, wB - .12), ...A.nod(q, wS - .2, { n: 1 }),
      armL: q < .5 ? 'fist' : 'hip', chest: sm(q, wB - .2, wB + .1) * .8 * (1 - sm(q, E0 + .4, E0 + .7)) }), c))
      + (t > wP - .05 && t < wP + .9 ? L(`M${RX - 150},620 q150,-90 300,-10`, 'rgba(255,255,255,.75)', 34, `opacity="${(1 - seg(t, wP + .4, wP + .9)).toFixed(2)}"`) : '') + sparkle(RX + 46, RY - 606, t - E0 - .08);
    return mirrorShot(c, refl, 0, [[0, 640, 830, 1], [wB, 650, 820, 1.08], [E0 + .5, 640, 800, 1.42], [c.d, 640, 796, 1.5]], -(1 - inK) * 600 - 70 * sm(t, wB, E0 + .5), '', q => ({ tilt: 2 + 3 * sm(q, wB, wB + .3), armL: 'hip', armR: 'hip', chest: .8 * sm(q, wB - .2, wB + .1), life: q > E0 + .3 ? 0 : 1 })); };
  const crack = c => { const t = c.t, wQ = c.w('quits'), E0 = c.end, say = c.say('sorry'), tCut = E0 + 1.38;
    if (t < tCut) { const ck = K(t, [[wQ, 0], [wQ + .22, 1, eo]]), sh = t - E0 - .1;
      const refl = G(RX, RY, 1, 0, OT(q => ({ ...act(q, [[0, 'queasy'], [wQ + .05, 'shocked', 'snap'], [E0 + .25, 'shut'], [E0 + .6, 'sad']]), armL: 'hip', armR: AK(q, [[E0 + .3, 'hip'], [E0 + .55, 'stop']]).map((v, i) => i === 3 ? v + abs(sin((q - E0 - .55) * 14)) * 16 * (q > E0 + .55 && q < E0 + 1.0 ? 1 : 0) : v), handR: 'open',
        shrug: -10 * sm(q, E0 + .2, E0 + .6), nod: 8 * sm(q, E0 + .3, E0 + .7), talk: say }), c)) + sparkle(RX + 46, RY - 606, .75);
      const shard = sh > 0 && sh < .34 ? P(`M${RX + 150},${lerp(700, 1290, (sh / .34) ** 2)} l40,-60 l22,70Z`, '#e9f7ff', 5, `transform="rotate(${sh * 400} ${RX + 170} ${lerp(700, 1290, (sh / .34) ** 2)})"`) : '';
      return mirrorShot(c, refl, ck, [[0, 640, 796, 1.5], [wQ, 640, 796, 1.52, 'eo'], [wQ + .18, 640, 800, 1.4], [tCut, 640, 810, 1.34]], -70, shard, q => ({ tilt: 2 - 6 * sm(q, E0 + .2, E0 + .6), ...A.startle(q, wQ + .03), shrug: -10 * sm(q, E0 + .2, E0 + .6), nod: 8 * sm(q, E0 + .3, E0 + .7) })); }
    // side angle: the witnesses, and the pocket starts to buzz
    const Ls = bath(c, { fg: 0 }), vb = t > E0 + 2.0 ? 1 : 0;
    Ls.add(G(370 + vb * sin(t * 90) * 4, 1640, .95, 0, OT(q => ({ ...act(q, [[tCut, 'sad'], [E0 + 2.05, 'surprised']]), turn: -.6, armL: 'limp', armR: 'limp', shrug: -8, look: vb ? [4, 12] : [-10, 4], ...A.slump(q, tCut - .3, { hold: 2 }) }), c))
      + (vb ? L('M420,1250 l40,-16 M426,1290 l44,4 M310,1250 l-40,-16', S, 6, `opacity="${(.5 + .5 * sin(t * 40)).toFixed(2)}"`) : ''));
    Ls.add(G(800, 1700, .9, 0, cat(q => ({ expr: 'judge', look: [-9, 0], ...A.slowBlink(q, tCut + .12), ...A.tailFlick(q, E0 + 1.7) }), c)) + bigFly(700, 1240 + sin(t * 5) * 8, 2.6, t) + L('M686,1232 l14,-12 M714,1232 l-14,-12', S, 6), 'front');
    return shot(c, [[tCut, 540, 1130, 1.1], [c.d, 520, 1140, 1.16]], Ls); };

  // =====================================================================================================
  const buzz = c => { const t = c.t, wBz = c.w('buzzes'), wI = c.w("It's"), wZ = c.w('Zoe'), wV = c.w('Video'), wSx = c.w('six'), wP = c.w('plan'), T0 = c.T - t, tChat = wI - .1, tWall = wP - .12;
    if (t >= tChat && t < tWall) { const dots = t > wZ + .45 && t < wV - .1 ? G(120, 590, pop(t, wZ + .45, .2), 0, R(-70, -44, 140, 88, 44, '#fff', 6) + [0, 1, 2].map(i => C(-32 + i * 32, -abs(sin(t * 9 - i * .9)) * 12, 10, '#9aa0b8', 0)).join('')) : '';
      return G(0, 0, 1, 0, chatUI(c, { kb: 0, band: dots, msgs: [{ text: M1, k: seg(t, wI - .02, wI + .2) }, { text: M2, k: seg(t, wV - .1, wV + .12), extra: t > wSx + .2 ? G(250, 120, pop(t, wSx + .2, .25), 0, R(-130, -20, 260, 150, 24, '#fff3a6', 6) + stick(-40, 110, 1.3, -10 + sin(t * 9) * 8) + stick(40, 110, 1.3, 10 - sin(t * 9) * 8)) : '' }] })); }
    const Ls = bath(c, { fg: 0 }), o = [370, 1640, .95];
    if (t < tChat) { const jug = t > wBz + .12 && t < wBz + .82, jd = t - wBz - .12, held = t >= wBz + .82;
      Ls.add(G(o[0] + (t < wBz ? sin(t * 90) * 5 : 0), o[1], o[2], 0, OT(q => ({ ...act(q, [[0, 'surprised'], [wBz - .05, 'shocked'], [wBz + .3, 'panicked'], [wBz + .85, 'scared']]), turn: K(q, [[wBz - .1, -.6], [wBz + .1, 0]]), look: q < wBz ? [4, 12] : undefined, sweat: 1,
        ...(q >= wBz - .1 ? A.take(q, wBz - .1, { hold: .1, amp: .9 }) : {}), armR: jug ? [230 + sin(jd * 26) * 20, -520, 180 + sin(jd * 26) * 60, -700 + cos(jd * 26) * 50] : held ? 'chest' : q < wBz ? 'pocket' : undefined, armL: jug ? [230 - sin(jd * 26) * 20, -520, 180 - sin(jd * 26) * 60, -700 - cos(jd * 26) * 50] : held ? 'chest' : undefined,
        handR: 'open', handL: 'open', itemR: held ? phoneProp(.8, 14, 1) : '', ...A.gaze(q, [[wBz + .9, [0, -420]], [wBz + 1.05, [-500, -700]]]) }), c)));
      if (jug) { const u = (jd / .7 * 3) % 1, side = Math.floor(jd / .7 * 3) % 2 ? -1 : 1; Ls.add(G(o[0] + side * (1 - 2 * u) * 150, o[1] - 760 - sin(PI * u) * 260, .9, jd * 900, phoneProp(1, 0, 1))); }
      if (t < wBz) Ls.add(L(`M${o[0] + 90},1330 l40,-16 M${o[0] + 96},1372 l44,4 M${o[0] - 90},1330 l-40,-16 M${o[0] - 96},1372 l-44,4`, S, 6, `opacity="${(.5 + .5 * sin(t * 40)).toFixed(2)}"`));
      return shot(c, [[0, ...CAM.insert(o[0], o[1] - 250, 260, 560), 'cut'], [wBz - .1, ...CAM.full(o, 1.12)], [tChat, ...CAM.full(o, 1.18)]], Ls, { shake: [0, wBz, 5] }); }
    // he slides down the wall and holds the phone like a live crab
    const k = sm(t, tWall + .05, tWall + .6);
    Ls.add(G(o[0], o[1] + k * 60, o[2], 0, OT(q => ({ expr: 'panicked', sit: k, shiver: 1, sweat: 1, armR: 'out', itemR: phoneProp(.8, 20, 1), armL: 'guard', lookAt: [330, -480], lean: -6 * k, turn: .4 }), c)));
    return shot(c, [[tWall, ...CAM.frame(o[0] + 60, o[1] - 700, 1.3, 600), 'eio', 5], [c.d, ...CAM.frame(o[0] + 60, o[1] - 560, 1.42, 660), 'eio', 8]], Ls, { vig: .4 }); };

  // =====================================================================================================
  const D1T = 'sorry, I moved to Peru', D2T = 'sorry, rare flu';
  const excuse = c => { const t = c.t, wTy = c.w('types'), wEx = c.w('excuse'), wHe = c.w('He'), wHu = c.w('hundreds'), E0 = c.end;
    const n1 = Math.round(D1T.length * seg(t, wTy - .05, wEx + .22) * (1 - seg(t, wEx + .32, wEx + .5))), n2 = Math.round(D2T.length * seg(t, wHe - .05, wHu + .35)), draft = t < wHe - .05 ? D1T.slice(0, n1) : D2T.slice(0, n2);
    const Ls = bath(c, { fg: 0 }), o = [540, 1640, 1, 1];
    Ls.add(G(o[0], o[1], 1, 0, OT(q => ({ sit: 1, ...act(q, [[0, 'nervous'], [wTy, 'determined'], [wEx + .32, 'frustrated'], [wHe, 'determined'], [E0 + .3, 'scared']]), look: [sin(q * 7) * 3, 11], sweat: 1, shiver: q > E0 + .3 ? 1 : 0, nod: 8, armL: 'hold', armR: 'hold', mouth: (q > wTy && q < wEx + .3) || (q > wHe && q < E0 + .25) ? 'bleh' : undefined }), c)));
    const band = `<clipPath id="exb"><rect x="0" y="190" width="1080" height="560"/></clipPath><g clip-path="url(#exb)">` + shot(c, [[0, 540, 1052, 1.22], [c.d, 540, 1050, 1.3]], Ls, { view: [0, 190, 1080, 560] }) + `<rect x="0" y="190" width="1080" height="560" fill="#7fd8ff" opacity=".12"/></g>` + L('M0,750 H1080', S, 12) + L('M0,750 H1080', '#fff', 5);
    let s = chatUI(c, { band, y0: 790, msgs: [{ text: 'Video call tomorrow at 6?' }], draft, chips: t > E0 + .15 ? [{ t: 'Sounds great!', k: seg(t, E0 + .15, E0 + .35) }, { t: "Can't wait!", k: seg(t, E0 + .22, E0 + .42) }, { k: seg(t, E0 + .29, E0 + .49) }] : [], send: t > E0 + .3 ? 1 : 0 });
    // his thumbs, and a shadow with ears
    const typing = (t > wTy - .05 && t < wEx + .22) || (t > wHe - .05 && t < wHu + .35), ty = typing ? abs(sin(t * 34)) * 26 : 0, hov = sm(t, E0 + .25, E0 + .5);
    s += E(250, 1900 - ty, 120, 250, '#f3c7a1', 9) + E(lerp(820, 900, hov) + (hov ? sin(t * 50) * 5 * hov : 0), lerp(1900, 1420, hov) - (typing ? abs(cos(t * 34)) * 26 : 0), 120, 250, '#f3c7a1', 9, `transform="rotate(${-12 * hov} 900 1500)"`);
    const sh = sm(t, E0 + .42, c.d + .2); if (sh > 0) s += `<clipPath id="exs"><rect x="0" y="756" width="1080" height="1164"/></clipPath><g clip-path="url(#exs)">` + G(540, 330 + sh * 720, 1, 0, `<g opacity=".3">${E(0, 0, 420, 330, S, 0)}${P('M-380,-120 L-420,-520 L-110,-300Z', S, 0)}${P('M380,-120 L420,-520 L110,-300Z', S, 0)}</g>`) + '</g>';
    return s; };

  // =====================================================================================================
  const paw = c => { const t = c.t, wS = c.w('sends'), E0 = c.end, say = c.say('biscuit'), tap = wS + .05, tWide = E0 + .3, tYay = E0 + 2.0, tCat = E0 + 2.75;
    if (t < tWide) { const sent = seg(t, tap + .22, tap + .42), ui = chatUI(c, { y0: 372, msgs: [{ text: M1 }, { text: M2 }, { me: 1, text: M3, k: sent }], draft: t < tap + .2 ? D2T : '', chips: [{ t: 'Sounds great!', hot: t > tap && t < tap + .3 }, { t: "Can't wait!" }, {}], send: 0 });
      const cam = CAM.at(t, [[0, 404, 1010, 1.46], [tap + .1, 380, 1000, 1.58], [tap + .25, 380, 1000, 1.58], [tap + .7, 540, 960, 1]]), dn = K(t, [[0, -900], [tap - .12, -200, t => t], [tap, 0, eo], [tap + .2, 0], [tap + .6, -1500]]);
      const px = 540 + (200 - cam[0]) * cam[2], py = 960 + (1000 - cam[1]) * cam[2];
      return `<g transform="translate(540 960) scale(${cam[2].toFixed(3)}) translate(${(-cam[0]).toFixed(1)} ${(-cam[1]).toFixed(1)})">${ui}</g>` + (t > tap && t < tap + .25 ? C(px, py, 60 + (t - tap) * 700, 'none', 10, `stroke="#fff" opacity="${(1 - (t - tap) / .25).toFixed(2)}"`) : '')
        + E(px + 30, py + 40, 200 * (1 + dn / -900), 60, 'rgba(0,0,0,.25)', 0) + pawArm(px + 40, py + 60 + dn, 1.15) + `<rect width="${W}" height="${H}" fill="url(#vig)" opacity=".5"/>`; }
    if (t >= tYay && t < tCat) return chatUI(c, { kb: 0, msgs: [{ text: M1 }, { text: M2 }, { me: 1, text: M3 }, { text: M4, k: seg(t, tYay + .05, tYay + .22) }] }) + confettiPuff(760, 1330, (t - tYay - .1) / .8, 26) + confettiPuff(300, 1420, (t - tYay - .2) / .8, 18);
    const Ls = bath(c, { fg: 0 }), o = [380, 1640, .95];
    if (t >= tCat) { const b = [640, 1700, 1.5]; Ls.add(G(b[0], b[1], b[2], 0, cat(q => { const lick = q < tCat + .5; return { expr: lick ? 'smug' : 'judge', paw: lick ? 'up' : undefined, tilt: lick ? 9 + sin(q * 24) * 5 : 0, look: lick ? [8, 4] : [0, 2], ...A.slowBlink(q, tCat + .78), ...A.tailFlick(q, tCat + .55) }; }, c)));
      return shot(c, [[tCat, 640, 1330, 1.35], [c.d, 640, 1340, 1.5]], Ls, { dof: 4 }); }
    const frz = t < tWide + .2, j = tWide + .2;
    Ls.add(G(o[0], o[1], o[2], 0, OT(q => ({ ...(frz ? { expr: 'shut', life: 0, sit: 1 } : { ...act(q, [[j, 'panicked', 'snap'], [E0 + 1.65, 'scared']]), ...A.take(q, j, { hold: .5, amp: 1.2, face: 'panicked' }), sit: 1 - eo(seg(q, j, j + .12)) }), talk: say,
      armL: q > E0 + 1.1 ? 'hold' : undefined, itemL: phoneProp(.8, -8, 1), armR: q > E0 + 1.1 ? [200, -420, 90 + abs(sin(q * 30)) * 30, -450 + abs(sin(q * 30)) * 40] : undefined, handR: 'point' }), c)));
    if (!frz) Ls.add(tenant(q => { const d = q - j; return [o[0] + 150 + d * 520, o[1] - 950 - d * 500 + d * d * 700 + sin(q * 40) * 10]; }, t, 2));
    Ls.add(G(830, 1700, .85, 0, cat(q => ({ expr: 'smug', look: [-8, 0], ...A.earTwitch(q, j + .1, { side: -1 }) }), c)), 'front');
    return shot(c, [[tWide, 520, 1200, 1.0], [j, 520, 1200, 1.0, 'eo'], [j + .25, 480, 1120, 1.14], [tYay, 480, 1120, 1.18]], Ls, { shake: [j, .4, 12] }); };

  // =====================================================================================================
  const wallCal = (x, y, flip, circ) => G(x, y, 1, 2, R(-110, -130, 220, 270, 10, '#fff', 7) + R(-110, -130, 220, 64, 10, '#e0352f', 7) + T(flip < .5 ? 'MARCH' : 'JUNE', 0, -86, 30, '#fff', { sw: 0 })
    + Array.from({ length: 20 }, (_, i) => R(-92 + (i % 5) * 38, -52 + Math.floor(i / 5) * 44, 30, 34, 4, '#eef1f8', 0)).join('') + (flip >= .5 ? T('30', 60 - 92 + 38 * 2 - 10, 108, 26, S, { sw: 0 }) : '')
    + (circ > 0 ? `<ellipse cx="38" cy="98" rx="30" ry="26" fill="none" stroke="#e0352f" stroke-width="8" pathLength="100" stroke-dasharray="${(100 * circ).toFixed(0)} 100"/>` : '')
    + (flip > 0 && flip < 1 ? G(0, -66, [1, cos(flip * PI)], 0, R(-110, 0, 220, 206, 10, '#f4f1e8', 7)) : ''));
  const mission = c => { const t = c.t, wTh = c.w('Thirty'), wBr = c.w('brand'), wMan = c.w('man'), wYou = c.w('you'), wEv = c.w('every'), E0 = c.end, slip = E0 + .1, sd = t - slip;
    const Ls = SET.bedroom(c.T, { angle: 'desk', time: 'night', mess: 3, pizza: 0, chair: 0, clock: '20:00', fg: 0 }), p = [350, 1640, 1];
    Ls.add(fishTV(680, 778, 320, 200, c.T) + wallCal(590, 600, seg(t, wTh - .05, wTh + .22), seg(t, wTh + .34, wTh + .7)), 'mid');
    Ls.add(nbox(170, 1560, 1.2, -8, 3) + nbox(760, 1500, 1.2, 12, 17) + nbox(900, 1600, 1.2, -30, 28, 1) + nbox(120, 1700, 1.2, 20, 9), 'mid');
    const up = sm(t, wTh + .75, wTh + 1.05), bxk = sd > 0 ? sd * 2600 : 0;
    Ls.add(nbox(p[0] + bxk, 1640, 1.7, sd > 0 ? sd * 300 : 0, 41));
    Ls.add(G(p[0], p[1] - 58 * up + (sd > 0 ? Math.pow(sd / .32, 2) * 1300 : 0), p[2], sd > 0 ? -24 * clamp(sd / .2) : 0, OT(q => ({
      ...act(q, [[0, 'determined'], [wMan + .25, 'awkward'], [wYou - .25, 'determined'], [slip, 'shocked', 'snap']]),
      armR: AK(q, [[0, [215, -570, 150, -790]], [wTh + .25, [215, -570, 170, -800]], [wTh + .7, [215, -570, 210, -770]], [wTh + 1.0, 'hip'], [wYou - .15, 'hip'], [wYou + .08, [200, -440, 96, -500]], [slip, [200, -440, 96, -500]], [slip + .1, 'up']]), handR: 'fist',
      itemR: q < wTh + .8 ? G(0, 0, 1, 20, R(-8, -70, 16, 80, 6, '#e0352f', 5) + R(-6, -86, 12, 18, 4, S, 0)) : q > wYou && q < slip ? G(0, 0, pop(q, wYou, .2) * (1 + sin(q * 18) * .04), 0, C(0, 0, 58, '#f3c7a1', 7) + L('M-34,22 q10,14 24,10 M-6,34 q12,10 26,2', S, 5) + E(-4, -8, 24, 28, '#f9dcc0', 6) + L('M-12,-16 q8,-8 16,0', S, 4)) : '', armL: q < slip ? 'hip' : 'up', chest: up * .8 - bmp(q, wMan + .2, wYou - .3) * 1.2, lean: sd > 0 ? 0 : 0,
      ...A.gaze(q, [[0, [200, -1050]], [wTh + .9, 'cam'], [wMan + .25, [300, -1500]], [wYou - .2, 'cam']]), ...A.slump(q, wMan + .3, { hold: .25 }), ...A.puff(q, wYou - .3, { hold: 1 }) }), c)));
    Ls.add(G(790, 1042, .6, 0, cat(q => ({ expr: 'judge', look: q > wYou ? [0, 2] : [-9, 3], ...A.earTwitch(q, slip + .45, { side: -1 }), ...A.tailFlick(q, wYou + .1), ...A.slowBlink(q, slip + .5) }), c)), 'front');
    return shot(c, [[0, 560, 1000, 1.08], [wMan, 540, 1010, 1.16], [slip, 540, 1020, 1.22], [slip + .3, 600, 1120, 1.22]], Ls, { shake: [slip + .42, .3, 10], rot: -2 })
      + statToast(c, { text: 'GLOW-UP: 0%', col: UI.col.bad, t0: wMan + .2, hold: 1.5 }); };

  // =====================================================================================================
  const tower = (x, y, t, n = 26) => { let s = ''; for (let i = 0; i < n; i++) { const lean = Math.pow(i / n, 1.7) * -170 + sin(t * 1.4) * i * .9; s += nbox(x + lean + (rnd(i + 40) - .5) * 14, y - i * 41, 1.2, -i * .45 + (rnd(i + 3) - .5) * 4, 41 - (n - 1 - i)); } return s; };
  const see = c => { const t = c.t, wZ = c.w('Zoe'), wS = c.w('sees'), wEv = c.w('everything'), E0 = c.end, V = [40, 200, 1000, 1330], back1 = E0 + .3;
    const duck = sm(t, wEv - .12, wEv + .12) * (1 - eo(seg(t, back1, back1 + .14))), drop = eo(seg(t, 0, .28)), oy = 1810 - (1 - drop) * 700 + duck * 70 + ring2(t - .28, 20, 7) * 30 - ring2(t - back1 - .14, 22, 6) * 60;
    const Ls = bedRoom(c, { clock: '20:05', mess: 2, fg: 0 });
    Ls.add(R(150, 520, 330, 220, 14, '#2c2a3a', 8) + fishTV(165, 535, 300, 190, c.T) + G(250, 1050, 1, 0, L('M0,0 V-260', S, 16) + L('M0,0 V-260', '#cfd3e6', 8) + P('M-70,-250 l30,-110 h80 l30,110Z', '#ffe9a0', 7) + sock(60, -300, .7, 20 + sin(c.T * 2) * 6, '#fff')), 'mid');
    Ls.add(tower(900, 1380, c.T), 'mid');
    Ls.add(G(540, oy + 40, 1.3, 0, R(-190, -900, 380, 560, 80, '#2c2a3a', 9) + P('M-130,-860 q130,-50 260,0 l-20,440 h-220Z', '#b3312e', 7)));
    Ls.add(G(540, oy, 1.3, 0, OT(q => ({ sit: 1, ...act(q, [[0, 'nervous'], [wZ, 'worried'], [wEv - .1, 'determined'], [back1 + .1, 'confused'], [back1 + .55, 'worried']]), sq: 1 - duck * .06,
      armL: AK(q, [[wEv - .25, 'down'], [wEv - .05, 'head'], [back1, 'head'], [back1 + .2, 'down']]), armR: AK(q, [[wEv - .25, 'down'], [wEv - .05, 'head'], [back1, 'head'], [back1 + .2, 'down']]),
      ...A.gaze(q, [[0, 'cam'], [back1 + .15, [0, -1500]], [back1 + .42, [500, -700]], [back1 + .7, [0, -1500]]]), turn: bmp(q, back1 + .4, back1 + .72) * .7 }), c)));
    if (t > wS - .1 && duck < .1) Ls.add(tenant(q => [540 + 60 + sin(q * 3) * 14, oy - 1010 * 1.3 - 30 + sin(q * 30) * 4], t, 2.4) + L(`M${640},${oy - 1340} l${24 + sin(t * 26) * 10},-26`, S, 5));
    const pic = `<clipPath id="wcv"><rect x="${V[0]}" y="${V[1]}" width="${V[2]}" height="${V[3]}" rx="18"/></clipPath><g clip-path="url(#wcv)">` + shot(c, [[0, 540, 1010, 1.02], [c.d, 540, 1010, 1.06]], Ls, { view: V })
      + Array.from({ length: 30 }, (_, i) => `<rect x="${V[0]}" y="${V[1] + i * 46 + (c.T * 30 % 46)}" width="${V[2]}" height="3" fill="#fff" opacity=".05"/>`).join('') + '</g>';
    return full('', '#1d1b2b') + pic + R(V[0], V[1], V[2], V[3], 18, 'none', 12) + C(540, 196, 10, '#3d8bf0', 4)
      + G(92, 250, 1, 0, R(0, 0, 300, 70, 14, 'rgba(21,19,31,.8)', 0) + C(40, 35, 13, '#ff5d5d', 0, `opacity="${Math.floor(c.T * 2) % 2 ? 1 : .3}"`) + T('PREVIEW', 70, 52, 44, '#fff', { sw: 0, anchor: 'start' }))
      + R(-20, 1548, 1120, 400, 0, '#35324a', 8) + Array.from({ length: 22 }, (_, i) => R(40 + (i % 11) * 92, 1600 + Math.floor(i / 11) * 96, 78, 78, 12, '#47435f', 5)).join(''); };

  // =====================================================================================================
  // THE DECISION. No card screen: the frame itself tears into the two tomorrows (same language as Day 3). One composition for
  // choice, optA, optB and outro; everything runs on the global clock, so nothing restarts at a scene change.
  const V = { next: 'DAY 2', a: { word: 'HAIR', col: '#ff9f1c' }, b: { word: 'ROOM', col: '#7fd8ff' } };
  const sceneT = id => TIMING.scenes.find(x => x.id === id), wAbs = (id, word) => { const sc = sceneT(id), w = sc.words.find(x => String(x.w).toUpperCase().replace(/[^A-Z0-9']/g, '') === word); return w ? w.s : sc.start; };
  const bag = (sw = 0) => G(0, 0, 1, sw, P('M-16,0 q-90,60 -70,200 q70,60 170,0 q20,-140 -70,-200Z', '#3a3550', 7) + L('M-16,0 q16,-24 30,0', S, 7) + L('M-40,70 q20,50 0,110', '#57507a', 8));
  const voteSplit = c => { const T0 = sceneT('choice').start, tA = sceneT('optA').start, tB = sceneT('optB').start, tO = sceneT('outro').start, g = c.T, S0 = c.T - c.t, vt = g - T0, ow = sceneT('outro').words, E0 = ow[ow.length - 1].e;
    const wOne = wAbs('choice', 'ONE'), wFin = wAbs('optA', 'FINALLY'), wBar = wAbs('optA', 'BARBER'), wCl = wAbs('optB', 'CLEANS'), wBio = wAbs('optB', 'BIOHAZARD'), wWord = wAbs('outro', 'WORD'), wFor = wAbs('outro', 'FOREVER'), tPS = E0 + .5, late = g - tPS - .3, tEnd = E0 + 1.95;
    const actA = g < tB ? 1 : g < tO ? 1 - sm(g, tB, tB + .25) : sm(g, tO, tO + .25), actB = g < tA ? 1 : g < tB ? 1 - sm(g, tA, tA + .25) * (1 - sm(g, tB - .02, tB)) : 1, kIn = eo(vt / .2);
    const rays = (x, col) => Array.from({ length: 9 }, (_, i) => G(x, 1000, 1, i * 40 + g * 9, P('M0,0 L-110,-1700 L110,-1700Z', col, 0, 'opacity=".2"'))).join('');
    const panel = (side, bg, ray, act, inner) => { const x0 = side ? 540 : 0, pulse = 1 + .035 * act + .01 * sin(g * 5) * act;
      return `<clipPath id="vsp${side}"><rect x="${x0}" y="0" width="540" height="${H}"/></clipPath><g transform="translate(${f1((side ? 1 : -1) * (1 - kIn) * 540)} 0)"><g clip-path="url(#vsp${side})"><rect x="${x0}" y="0" width="540" height="${H}" fill="${bg}"/>${rays(x0 + 270, ray)}`
        + `<ellipse cx="${x0 + 270}" cy="1716" rx="230" ry="34" fill="#0b0a1a" opacity=".35"/><g transform="translate(${x0 + 270} 1680) scale(${f1(pulse * 100) / 100}) translate(${-(x0 + 270)} -1680)">${inner}</g><rect x="${x0}" y="0" width="540" height="${H}" fill="#0b0a1a" opacity="${f1(.5 * (1 - act) * 10) / 10}"/></g></g>`; };
    const shockd = q => late > 0 ? { ...act(late, [[0, 'shocked', 'snap'], [.55, 'devastated', .25]]), ...A.slump(late, .5, { hold: 4 }), look: [0, 10] } : {};
    // LEFT: the barber. Scissors come for the mop; the mop bites; a comb goes in and does not come out.
    const snapT = wFin + .34, sd = g - snapT, ck = seg(g, wBar - .05, wBar + .5), LX = 270, LY = 1680, LS = 1.1;
    const sciss = g < tA + .1 || sd > .7 ? '' : sd < 0 ? G(K(g, [[tA + .1, -160], [wFin, 20, eo], [snapT, 112, eo]]), 640 + sin(g * 30) * 5, 1.25, 118, scissors(0, 0, 1, 0, 24 + sin(g * 22) * 20))
      : G(112 - sd * 1100, 640 - sd * 900 + sd * sd * 1700, 1.25, 118 - sd * 900, scissors(0, 0, 1, 0, 40));
    const left = sciss
      + G(LX, LY, LS, 0, OT(q => { const G_ = q + S0; return { ...act(G_, [[T0, 'nervous'], [tA, 'awkward', .15], [snapT - .25, 'worried', .15], [snapT, 'scared', 'snap'], [snapT + .6, 'awkward', .2], [wBar + .35, 'surprised', .12], [wBar + .8, 'awkward', .2], [tO, 'pleading', .2], [wFor, 'nervous', .2]]),
          armR: AK(G_, [[tA, 'down'], [tA + .35, 'thumb'], [tB, 'thumb'], [tB + .3, 'down'], [tO, 'down'], [tO + .3, 'pray']]), armL: AK(G_, [[tO, 'down'], [tO + .3, 'pray']]), handR: G_ < tB + .2 ? 'thumb' : undefined, sweat: 1,
          shiver: 2 * bmp(G_, snapT - .05, snapT + .5) + .5, headX: sin(G_ * 70) * 12 * bmp(G_, snapT - .04, snapT + .32), sq: 1 + .05 * bmp(G_, snapT - .04, snapT + .2) - .04 * bmp(G_, wBar + .3, wBar + .55), tilt: 3 * sin(G_ * 2),
          ...A.gaze(G_, [[T0, 'cam'], [wFin - .1, [-300, -1050]], [snapT + .5, 'cam'], [wBar, [120, -1200]], [wBar + .8, 'cam'], [wWord + .25, [600, -1050]], [wFor - .05, [600, -1050]], [wFor + .1, 'cam']]), turn: .5 * bmp(G_, wWord + .25, wFor + .05), ...shockd(q) }; }, c))
      + (sd > 0 && sd < .3 ? ono('CHOMP', 200, 560, 96, '#fff', { rot: -10, sc: pop(sd, 0, .16), set: 1 }) : '')
      + (ck > 0 && ck < 1 ? G(LX + 66, lerp(330, 640, eo(ck)), [1.2, 1.2 * (1 - .9 * seg(ck, .55, 1))], 96, comb(0, 0)) : '')
      + bigFly(LX - 30 + sin(g * 3) * 16, LY - 1050 * LS + 40 + cos(g * 4) * 8 - 80 * bmp(g, snapT, snapT + .5), 2.4, g, { hat: 0 });
    // RIGHT: the biohazard. The tower leans in to listen; Mister Biscuit has taken precautions.
    const RX2 = 770, twx = 1060;
    const right = G(0, 0, 1, 0, tower(twx, 1760, g * 1.6, 17))
      + G(RX2, LY, LS, 0, OT(q => { const G_ = q + S0; return { ...act(G_, [[T0, 'worried'], [tB, 'disgusted', .15], [wCl + .2, 'queasy', .2], [wBio + .25, 'scared', .15], [tO, 'pleading', .2], [wFor, 'nervous', .2]]),
          armL: AK(G_, [[tB - .1, 'down'], [tB + .2, 'nose'], [tO, 'nose'], [tO + .3, 'pray']]), handL: G_ > tB && G_ < tO ? 'pinch' : undefined, armR: AK(G_, [[tB - .1, 'down'], [tB + .25, 'out'], [tO, 'out'], [tO + .3, 'pray']]),
          itemR: G_ > tB + .05 && G_ < tO + .1 ? bag(sin(G_ * 4) * 8) : '', headExtra: colander(0, -938, 1, -8), lean: -5 * sm(G_, tB, tB + .3) * (1 - sm(G_, tO, tO + .3)), tears: G_ > wCl + .3 && G_ < tO ? 1 : 0,
          ...A.gaze(G_, [[T0, 'cam'], [tB + .1, [330, -520]], [wBio, [300, -1100]], [wBio + .7, 'cam'], [wWord + .25, [-600, -1050]], [wFor - .05, [-600, -1050]], [wFor + .1, 'cam']]), turn: -.5 * bmp(G_, wWord + .25, wFor + .05), ...shockd(q) }; }, c))
      + stink(g, RX2 + 215, LY - 330, 3) + stink(g + .4, 590, LY - 120, 2);
    const plate = (word, x, col, k, act) => k <= 0 ? '' : G(x, 322, k * (1 + .06 * act), -2 + 4 * (x > 540), R(-textW(word, 124, 'cap', 3) / 2 - 44, -112, textW(word, 124, 'cap', 3) + 88, 168, 26, S, 0, 'transform="translate(0 10)"') + R(-textW(word, 124, 'cap', 3) / 2 - 44, -112, textW(word, 124, 'cap', 3) + 88, 168, 26, col, 8) + T(word, 0, 22, 124, S, { font: 'cap', sw: 0, ls: 3 }), .45 + .55 * act);
    const mid = `<path d="M540,-20 L556,470 L524,560 L540,${H + 20}" fill="none" stroke="${S}" stroke-width="26" stroke-linejoin="round"/><path d="M540,-20 L556,470 L524,560 L540,${H + 20}" fill="none" stroke="#fff" stroke-width="10" stroke-linejoin="round"/>`;
    const orK = pop(g, wOne + .1, .3) * (g < tO ? 1 : 1 - seg(g, tO, tO + .12)), cta = g > tO + .1 && g < tPS ? tag('COMMENT ONE WORD', 540, 505, 62, COL.yellow, S, -2, pop(g, tO + .1, .3) * (1 + .03 * sin(g * 8)), 'cap') : '';
    const ps = g > tPS ? G(sin(g * 40) * 5 * (1 - seg(g, tPS, tPS + .45)), 0, 1, 0, bubble("ZOE: P.S. Rob says you're\nan amazing dancer!!", 540, 1400, 54, pop(g, tPS, .3), 0, { maxW: 780 })) : '';
    const art = full(panel(0, '#7a3d12', '#ff9f1c', actA, left) + panel(1, '#1d3f63', '#7fd8ff', actB, right), '#17142b') + (kIn > .9 ? mid : '')
      + qc('text', qcBox(40, 215, 1000, 200) + plate('HAIR', 270, V.a.col, pop(g, wOne - .25, .3), actA) + plate('ROOM', 810, V.b.col, pop(g, wOne - .1, .3), actB), 'HAIR | ROOM')
      + G(540, 515, orK, 0, C(0, 0, 58, S, 0) + C(0, 0, 50, '#17142b', 0) + C(0, 0, 50, 'none', 6, 'stroke="#ffd23f"') + T('OR', 0, 20, 52, '#fff', { font: 'cap', sw: 0 })) + cta + ps
      + (g > wFor && g < wFor + .35 ? `<rect width="${W}" height="${H}" fill="#fff" opacity="${f1(.3 * (1 - (g - wFor) / .35))}"/>` : '');
    return g < tEnd ? art : (g < tEnd + .25 ? art : '') + endCard(c, { next: V.next, a: V.a, b: V.b, t0: tEnd - S0 }); };
  window.ART = { hook, days, fly: flyScene, cat: catScene, invite, note, zoe: zoeScene, mirror, crack, buzz, excuse, paw, mission, see,
    choice: voteSplit, optA: voteSplit, optB: voteSplit, outro: voteSplit };
})();
