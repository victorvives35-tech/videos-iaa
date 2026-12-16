// Day 6 "Hot Yoga" (YOGA won), ARCADE FORMAT: drawings. One function per scene id of day06.script.js; frame(t) is a pure function of time.
// Picture grammar of the format: Otis big, centred and frontal; one idea per shot; labels pinned on things with a ring; colour-burst
// backgrounds for the reveals; the scoreboard and the pop captions are drawn by the stage on top.
// The running physical gag of the first half: both arms locked straight up (Day 5), which is the perfect pose, a terrible way to take off a
// hoodie and, with one leg up, a tree. Chad climbs it; the shoulders crack; the arms come down.
(() => {
  const A = ACT, PI = Math.PI, sin = Math.sin, cos = Math.cos, abs = Math.abs, max = Math.max, min = Math.min;
  const seg = (t, a, b) => clamp((t - a) / (b - a)), sm = (t, a, b) => eio(seg(t, a, b)), bmp = (t, a, b) => t <= a || t >= b ? 0 : sin(PI * (t - a) / (b - a));
  const ring2 = (d, w = 24, z = 8) => d <= 0 ? 0 : Math.exp(-d * z) * sin(d * w);
  const f = v => (+v).toFixed(1);
  // an acting helper without its arm channels (the arms are locked up: the body acts, the arms stay)
  const na = v => Object.fromEntries(Object.entries(v).filter(([k]) => !/^(arm|hand)[LR]d?([+~*]|$)/.test(k)));
  const zoe = RIG.actor({ ...ZOE, tank: 1, shoes: ZOE.skin }), chad = RIG.actor({ ...CHAD5, shoes: CHAD.skin });
  const noFace = s => s.replace(/data-qc="face"/g, 'data-ots="1"');
  const OX = 540, OY = 1660, ZP = [150, 1760, 1.05], CH = [960, 1400, .776];
  // spot 1 of the class (row 2, right) is Chad's. The right-hand students keel over flat, outward (row three and four right, the far one):
  // that is the corpse pose Zoe sees from the door side
  const WHO = { 3: { fall: 'side', dir: 1 }, 5: { fall: 'side', dir: 1 } };
  const yL = (c, o = {}) => { const w = { ...WHO }; for (const [k, v] of Object.entries(o.who || {})) w[k] = { ...(w[k] || {}), ...v };
    return SET.yoga(c.T, { skip: [1], temp: 105, ...o, who: w }); };
  // scene time of word i of a character line (TIMING.vox)
  const voxW = (c, key, i, dflt) => { const v = typeof TIMING !== 'undefined' && TIMING && TIMING.vox && TIMING.vox[key]; return v && v.words && v.words[i] ? v.words[i].s - (c.T - c.t) : dflt; };
  // tree pose: the left sole against the right shin (the left leg is drawn on top), the hip over the standing foot
  const TREE = (k = 1) => ({ 'footL+x': [-100 * k, 0], 'footL+y': [0, -110 * k], 'hipX+tr': 16 * k, turn: .02 });
  // screen position of a world point under a camera (no rotation, free camera)
  const scr = (c, keys, x, y) => { const [fx, fy, z] = CAM.at(c.t, keys); return [540 + (x - fx) * z, 960 + (y - fy) * z]; };
  // the same for a point on a parallax layer of the set (p = the layer's depth: bg .9), as shot() draws it (anchor 540, 960)
  const scrP = (c, keys, x, y, p) => { const [fx, fy, z] = CAM.at(c.t, keys), zl = 1 + (z - 1) * (1 + (p - 1) * .6); return [540 + zl * (x - (540 + (fx - 540) * p)), 960 + zl * (y - (960 + (fy - 960) * p))]; };
  // the tenant with Chad's swatter: x, y = her centre, s = her scale, ang = the swatter (0 = up), bend, fo = tenantFly options
  const flySw = (x, y, s, t, o = {}) => G(x, y, 1, 0, G(9 * s / 2.7, 10 * s / 2.7, (o.ss || .21) * s, o.ang || 0, swatter('#ff5d5d', o.bend || 0)) + tenantFly(0, 0, s, t, { shades: 1, arms: 'reins', ...(o.fo || {}) }));
  // the tenant on his nose (head coordinates, so she rides every head move), swatter on her shoulder like a rifle
  const noseFly = (t, o = {}) => G(16, -680, .3, o.ang == null ? 34 : o.ang, swatter('#ff5d5d', 0)) + tenantFly(0, -683, 2.0, t, { stand: 1, shades: 1, arms: 'reins', ...o });
  // steam off the hoodie (character coordinates)
  const hoodSteam = (t, k = 1, o = .7) => k <= 0 ? '' : SET.kit.steamUp(t, -90, -520, 3, 90, '#fff', 260 * k, o) + SET.kit.steamUp(t + .7, 120, -560, 2, 80, '#fff', 200 * k, o * .8);
  // a green stink cloud
  const cloud = (x, y, r, o = .6, col = '#a6e05a') => o <= 0 ? '' : `<g opacity="${f(o)}">` + E(f(x - r * .55), f(y + r * .1), f(r * .6), f(r * .45), col, 6) + E(f(x + r * .6), f(y + r * .05), f(r * .62), f(r * .48), col, 6) + E(f(x), f(y), f(r), f(r * .62), col, 6)
    + L(`M${f(x - r * .4)},${f(y)} q${f(r * .2)},${f(-r * .3)} ${f(r * .4)},0 q${f(r * .2)},${f(r * .3)} ${f(r * .4)},0`, '#6f9e2e', 6) + `</g>`;
  // a stink cloud that travels from a to b during [t0, t0 + d], growing and fading
  const drift = (t, t0, d, a, b, r0 = 50, r1 = 150) => { const k = seg(t, t0, t0 + d); if (k <= 0 || k >= 1) return ''; const e = eo(k); return cloud(lerp(a[0], b[0], e) + sin(k * 9) * 20, lerp(a[1], b[1], e), lerp(r0, r1, e), .75 * sin(k * PI) + .1 * (1 - k)); };
  const windLines = (t, x, y, k, dir = 1) => k <= 0 ? '' : [0, 1, 2].map(i => { const q = (t * 2.4 + i / 3) % 1; return L(`M${f(x + dir * (q * 160 - 40))},${f(y - 60 + i * 60)} q${f(dir * 60)},-20 ${f(dir * 120)},0`, '#fff', 9, `opacity="${f(k * sin(q * PI) * .85)}"`); }).join('');
  const impact = (x, y, k, s = 1, col = '#fff') => k <= 0 || k >= 1 ? '' : G(x, y, s * (.5 + k), k * 40, Array.from({ length: 8 }, (_, i) => G(0, 0, 1, i * 45, P('M-16,-60 L0,-150 L16,-60Z', col, 6))).join(''), 1 - k * k);
  const dustPuff = (x, y, k, s = 1) => k <= 0 || k >= 1 ? '' : [-1, 0, 1].map(i => C(f(x + i * 90 * s * (.6 + k)), f(y - k * 40 * s), f((46 - abs(i) * 10) * s * (.5 + k * .8)), '#f3e6d4', 5, `opacity="${f(1 - k)}"`)).join('');
  const sweatFly = (t, x, y, n = 6, sp = 300) => Array.from({ length: n }, (_, i) => { const k = (t * 1.3 + i / n) % 1, a = -PI / 2 + (i - (n - 1) / 2) * .45; return P('M0,-16 Q13,2 9,10 Q0,20 -9,10 Q-13,2 0,-16Z', '#8fdcff', 4, `transform="translate(${f(x + cos(a) * sp * k * .55)} ${f(y + sin(a) * 120 * k + 340 * k * k)})" opacity="${f(1 - k)}"`); }).join('');
  const plateTag = (s, x, y, size, bg, fg, k, rot = -3) => k <= 0 ? '' : tag(s, x, y, size, bg, fg, rot, k >= 1 ? 1 : back(k), 'cap');
  const stampBox = (s, x, y, k, col = '#ff5d5d', size = 92, rot = -8, bg = 'rgba(255,255,255,.92)') => k <= 0 ? '' : qc('text', G(x, y, 1 + 1.1 * (1 - eo(k)), rot, (() => { const w = textW(s, size, 'cap', 4) + 80, h = size * 1.5; return qcBox(-w / 2, -h / 2, w, h) + R(-w / 2, -h / 2, w, h, 14, bg, 10, `stroke="${col}"`) + R(-w / 2 + 14, -h / 2 + 14, w - 28, h - 28, 6, 'none', 4, `stroke="${col}"`) + T(s, 0, capH('cap') * size / 2, size, col, { sw: 0, ls: 4 }); })(), min(1, k * 3)), s);
  const flash = (t, t0, d = .12, o = .7, col = '#fff') => t > t0 && t < t0 + d ? `<rect width="${W}" height="${H}" fill="${col}" opacity="${f(o * (1 - (t - t0) / d))}"/>` : '';
  const dizzyStars = (t, x, y, s = 1) => [0, 1, 2].map(i => { const a = t * 5 + i * 2.1; return star4(x + cos(a) * 90 * s, y + sin(a) * 26 * s, .42 * s, '#ffd23f', t * 200); }).join('');

  // =====================================================================================================
  // HOOK "This is Otis.": cross-eyed at the bodyguard standing on his nose with Chad's swatter, sweating, steaming; then the pull-back:
  // both arms locked up, one leg up, a whole class behind him doing the same thing calmly.
  const hook = c => { const t = c.t, wO = c.w('Otis.'), Ls = yL(c, { temp: 100 });
    const body = O6up(q => ({ ...TREE(1), expr: 'worried', cross: 14 * sm(q, .05, .3) * (1 - sm(q, wO + .1, wO + .3)), 'sweat+s': 1, 'red+s': .55, 'trem+s': .25,
      lean: 2.5 * sin(q * 2.4) + 9 * ring2(q - wO - .1, 8, 2.6), tilt: -4 * ring2(q - wO - .1, 8, 2.6), headExtra: sweatband + noseFly(c.T, { stand: q > .55 ? 1 : 0, arms: 'reins' }), look: q > wO + .2 ? [0, 0] : [0, 6] }), c);
    Ls.add(G(OX, OY, 1, 0, body + hoodSteam(c.T, 1, .75)));
    return shot(c, [[0, 540, 960, 2.15, 'eo'], [.3, 540, 965, 2.05, 'eo'], [wO + .02, 545, 1010, 1.02]], Ls, { free: 1 }) + flash(t, 0, .1, .5); };

  // =====================================================================================================
  // CHOSE: the burst card; CRACK and YOGA roll in the slot, YOGA is stamped.
  const crackIcon = G(0, 0, 1.5, -10, C(-110, -26, 32, '#fff8e8', 7) + C(-110, 26, 32, '#fff8e8', 7) + C(110, -26, 32, '#fff8e8', 7) + C(110, 26, 32, '#fff8e8', 7) + R(-112, -24, 224, 48, 10, '#fff8e8', 0) + L('M-112,-24 H112 M-112,24 H112', S, 7)
    + L('M-6,-24 l14,16 l-16,12 l14,20', S, 6) + L('M-40,-70 l-14,-24 M0,-78 v-28 M40,-70 l14,-24', '#ffd23f', 9));
  const yogaIcon = G(0, 0, 1.45, 0, R(-180, -50, 270, 100, 22, '#7e6bd6', 8) + C(100, 0, 64, '#9a87ee', 8) + C(100, 0, 40, 'none', 6, 'stroke="#5b4ab8"') + C(100, 0, 16, '#5b4ab8', 0) + L('M-120,-50 v100 M-60,-50 v100', '#5b4ab8', 6) + L('M-160,-60 q100,-90 260,-60', S, 10) + L('M-160,-60 q100,-90 260,-60', '#ffd23f', 5));
  const chose = c => { const wY = c.w('yoga!'), i = Math.floor(c.t / .11), k = (c.t / .11) % 1;
    const pre = G(0, (k - .5) * 90, 1 - .25 * abs(k - .5), 0, i % 2 ? crackIcon : yogaIcon, 1 - abs(k - .5) * 1.2);
    return choseCard(c, { word: 'YOGA', icon: yogaIcon, pre, wordAt: wY, spin: ['CRACK', 'YOGA'] }); };

  // =====================================================================================================
  // DAY: the room, wide. The day plate; the teacher is Zoe (pinned); on "hot" the heaters flare; on "class!" the fee and the class raises its arms.
  const dayK = c => [[0, 560, 1030, .8], [c.d, 545, 1010, .9]];
  const day = c => { const t = c.t, wD = c.w('Day'), wZ = c.w("Zoe's"), wH = c.w('hot'), wC = c.w('class!'), keys = dayK(c), heat = lerp(.4, 1, sm(t, wH - .05, wH + .35));
    const Ls = yL(c, { heat, temp: lerp(86, 100, sm(t, wH, wH + .5)), pose: t > wC ? 'up' : 'tree', poseK: t > wC ? sm(t, wC, wC + .35) : 1 });
    Ls.add(G(ZP[0], ZP[1], ZP[2], 0, zoe(q => ({ ...act(q, [[0, 'happy'], [wZ - .1, 'grin', .15], [wC, 'ecstatic', .15]]), ...A.gaze(q, [[0, [300, -800]], [wZ - .15, 'cam']]), armL: AK(q, [[0, 'pray'], [wC - .1, 'pray'], [wC + .2, 'up']]), armR: AK(q, [[0, 'pray'], [wC - .05, 'pray'], [wC + .25, 'up']]), handL: q > wC ? 'open' : 'flat', handR: q > wC ? 'open' : 'flat', nod: 14 * bmp(q, wZ - .05, wZ + .5), ...A.bounce(q, wC + .1), turn: .22 }), c)));
    Ls.add(G(OX, OY, 1, 0, O6up(q => ({ ...TREE(1), ...act(q, [[0, 'nervous'], [wZ + .1, 'love', .2], [wH + .2, 'worried', .2]]), ...A.gaze(q, [[0, 'cam'], [wZ, [-400, -600]], [wH + .25, [0, -1200]]]), 'sweat+s': sm(q, wH, wH + .4), 'blush+s': q > wZ ? 1 : 0, 'red+s': .3 * sm(q, wH, wH + .4), headExtra: sweatband }), c) + tenantFly(168, -566, 2.7, c.T, { stand: 1, shades: 1, arms: 'cross' }) + G(205, -560, .32, 18, swatter('#ff5d5d', 0)) + hoodSteam(c.T, sm(t, wH, wH + .5), .6)));
    const zh = scr(c, keys, ZP[0], ZP[1] - 692 * ZP[2]);
    return shot(c, keys, Ls, { free: 1 })
      + plateTag('DAY 6 OF 30', 540, 470, 84, COL.yellow, S, t < wZ - .1 ? seg(t, wD - .05, wD + .12) : 1 - seg(t, wZ - .1, wZ + .05))
      + (t > wZ - .05 ? ringTag('TEACHER', 330, 610, { ring: [zh[0], zh[1], 150 * .85], k: seg(t, wZ - .05, wZ + .12), t: c.T, size: 58, col: '#ff8fc7', rot: -4 }) : ''); };

  // =====================================================================================================
  // PERFECT: "Good news!" on a green burst: the arms that will not come down. Then back in the room: the whole class strains to get its
  // arms up; his have been up since yesterday. Zoe: "Perfect, Otis!"
  const perfect = c => { const t = c.t, g = c.T, wG = c.w('Good'), wA = c.w('arms'), wS = c.w('stuck'), e = c.end, tZ = e + .05, vp = c.say('perfect');
    if (t < tZ) {
      const jig = ring2(t - wS - .05, 20, 5);
      const o = O6up(q => ({ ...act(q, [[0, 'worried'], [wG, 'happy', .15], [wA, 'grin', .15], [wS, 'awkward', .15]]), 'sweat+s': .6, look: q > wS ? [0, -8] : [0, 0], shrug: 14 * jig, headY: 6 * jig, armL: [232, -706 + 14 * jig, 232, -936 + 30 * jig], armR: [232, -706 - 14 * jig, 232, -936 - 30 * jig], headExtra: sweatband }), c);
      return burst(540, 900, '#24803a', '#33a04c', g * 1.2) + sparkles(g, 540, 760, 430, 7, '#eaffd0') + `<ellipse cx="540" cy="1708" rx="240" ry="32" fill="#0b0a1a" opacity=".35"/>` + G(540, 1700, 1, 0, o + shFly(c.T))
        + (t > wA - .05 ? ringTag('STILL STUCK', 540, 520, { ring: [540, 1700 - 936 + 30, 270], k: seg(t, wA - .05, wA + .14), t: g, size: 64, col: '#ffd23f', rot: -3 }) : '') + flash(t, 0, .1, .45); }
    // the room: Zoe left, Otis centre; the class behind struggles into "arms up"
    const Ls = yL(c, { pose: 'up', poseK: .55 + .45 * sm(t, tZ, tZ + 1.2), expr: 'pain' });
    const tk = t - tZ;
    Ls.add(G(ZP[0] + 40, ZP[1], ZP[2], 0, zoe(q => ({ ...act(q, [[tZ, 'wow'], [vp.t > 0 ? tZ + .3 : 99, 'ecstatic', .2]]), talk: vp, gesture: 1, ...A.gaze(q, [[tZ, [500, -700]]]), armL: AK(q, [[tZ, 'down'], [tZ + .3, 'thumb']]), handL: 'thumb', turn: .35, ...A.bounce(q, tZ + .15) }), c)));
    Ls.add(G(OX, OY, 1, 0, O6up(q => ({ ...TREE(1), ...act(q, [[tZ, 'surprised'], [tZ + .45, 'love', .2], [tZ + 1.2, 'proud', .2]]), ...A.gaze(q, [[tZ, [-500, -650]]]), 'blush+s': 1, 'sweat+s': .6, ...na(A.puff(q, tZ + 1.3, { hold: 2 })), armL: STUCK, armR: STUCK, handL: 'open', handR: 'open', headExtra: sweatband }), c) + shFly(c.T, { arms: 'salute' })));
    if (tk > 1.5) Ls.add(sparkles(g, OX, OY - 980, 300, 6, '#fff7b0'), 'front');
    Ls.add([0, 1, 2].map(i => { const k = ((tk - .5) * .8 + i / 3) % 1; return tk > .5 ? heart(OX + 180 + i * 30, OY - 900 - k * 260, .5 + .2 * i, '#ff6fa8', sin(g * 3 + i) * 14) : ''; }).join(''), 'front');
    return shot(c, [[tZ, 420, 1010, 1.18], [c.d, 430, 1000, 1.24]], Ls, { free: 1 })
      + (tk > 1.1 ? stampBox('PERFECT POSE', 700, 560, seg(tk, 1.1, 1.24), '#24a046', 64, 6) : ''); };
  // the tenant on his right shoulder holding Chad's swatter like a guard's spear (character coordinates)
  const shFly = (t, o = {}) => G(205, -560, .32, o.ang == null ? 18 : o.ang, swatter('#ff5d5d', 0)) + tenantFly(168, -566, 2.7, t, { stand: 1, shades: 1, arms: 'cross', ...o });

  // =====================================================================================================
  // HEAT: "Bad news." The smile drops. Whip-pan to the thermometer, which climbs to 105 on the narrator's numbers, and sweats.
  const heatK = c => { const wI = c.w("It's"); return [[0, 540, 1020, 1.5], [wI - .05, 540, 1020, 1.5, 'eo'], [wI + .2, 1050, 600, 1.85], [c.d, 1050, 610, 1.95]]; };
  const tempAt = (t, c) => lerp(92, 105, sm(t, c.w('hundred') - .1, c.w('degrees') - .02));
  const heat = c => { const t = c.t, wB = c.w('Bad'), wI = c.w("It's"), wD = c.w('degrees'), wH = c.w('here.'), keys = heatK(c), temp = tempAt(t, c), ins = t > wI + .08;
    const Ls = yL(c, { temp, skip: ins ? [1, 3, 5, 7] : [1], plantX: ins ? 1420 : 1160 });                     // the insert: nothing in front of the thermometer
    if (t < wI + .2) Ls.add(G(OX, OY, 1, 0, O6up(q => ({ ...TREE(1), ...act(q, [[0, 'proud'], [wB, 'worried', .2]]), ...A.gaze(q, [[0, 'cam'], [wB + .3, [700, -500]]]), 'sweat+s': 1, 'red+s': .45, ...na(A.slump(q, wB + .05)), armL: STUCK, armR: STUCK, headExtra: sweatband }), c) + shFly(c.T) + hoodSteam(c.T, 1, .5)));
    // the thermometer sweats: one drop runs off the bulb on "here"
    const th = Ls.at.thermo, dk = seg(t, wH - .2, wH + .25);
    if (dk > 0 && dk < 1) Ls.add(P('M0,-16 Q13,2 9,10 Q0,20 -9,10 Q-13,2 0,-16Z', '#8fdcff', 4, `transform="translate(${f(th[0] + 30)} ${f(th[1] + 20 + dk * dk * 220)}) scale(1.4)"`), 'bg');
    const tp = scrP(c, keys, th[0], th[1] - 621 * .66, .9);
    return shot(c, keys, Ls, { free: 1, shake: [wD, .3, 8] })
      + (t > wI - .05 && t < wI + .3 ? speedLines(c.T, '#fff', 12) : '')
      + (t > wD - .02 ? ringTag('OVEN MODE', 250, 760, { ring: [tp[0], tp[1], 150], k: seg(t, wD - .02, wD + .14), t: c.T, size: 60, col: '#ff5d5d', rot: -4 }) : ''); };

  // =====================================================================================================
  // COOK: the old pizza stain melts and bubbles like a fresh pizza; on "cook" the hood whistles like a kettle. The row behind sniffs.
  const cook = c => { const t = c.t, g = c.T, wH = c.w('hoodie...'), wC = c.w('cook.'), e = c.end, tK = wC - .1, Ls = yL(c, { who: { 0: { expr: t > e + .3 ? 'disgusted' : 'calm', green: .4 * sm(t, e + .3, e + .6) } } });
    const ck = sm(t, wH - .05, wH + .3), kt = seg(t, tK, tK + .25);
    const bubbles = [0, 1, 2, 3, 4].map(i => { const k = (g * 1.4 + i * .23) % 1, r = (5 + 15 * sin(k * PI)) * ck; return r > .5 ? C(f(30 + (i * 17) % 60 + sin(i * 4) * 8), f(-410 + (i * 23) % 60), f(r), '#f3d36b', 3) : ''; }).join('');
    const jets = kt > 0 ? [-1, 1].map(m => { const k2 = (g * 3 + (m > 0 ? .5 : 0)) % 1; return `<path d="M${m * 70},-560 q${m * 30},-60 ${m * 10},-140 q${m * -20},-60 ${m * 20},-120" fill="none" stroke="#fff" stroke-width="${f(22 * kt)}" stroke-linecap="round" opacity="${f(.75 * kt)}"/>` + C(m * (40 + k2 * 60), -760 - k2 * 160, 26 + 30 * k2, '#fff', 0, `opacity="${f((1 - k2) * .5 * kt)}"`); }).join('') : '';
    Ls.add(G(OX, OY, 1, 0, O6up(q => ({ ...TREE(1), ...act(q, [[0, 'worried'], [wH + .1, 'nervous', .15], [wC - .05, 'panicked', 'snap']]), ...A.gaze(q, [[0, 'cam'], [wH, [60, -380]], [wC + .05, 'cam'], [e + .35, [-500, -700]]]), 'sweat+s': 1, 'red+s': .5, 'steam+s': kt, shiver: kt > 0 ? .4 : 0,
      armL: STUCK, armR: STUCK, headExtra: sweatband, backExtra: jets, bodyExtra: bubbles + (ck > 0 ? SET.kit.steamUp(g, 60, -440, 2, 40, '#fff', 160, .7 * ck) : '') }), c) + shFly(c.T, { arms: t > wC ? 'hips' : 'cross', shades: t > wC ? .5 : 1 })));
    const keys = [[0, 540, 1120, 1.35, 'eo'], [wH - .1, 540, 1120, 1.35, 'eo'], [wH + .25, 560, 1180, 1.6], [wC - .1, 560, 1180, 1.6, 'eo'], [wC + .15, 540, 1080, 1.4]];
    const sp = scr(c, keys, OX + 52, OY - 384);
    return shot(c, keys, Ls, { free: 1, shake: [tK, .4, 6] })
      + (t > wH - .02 && t < wC - .15 ? ringTag('NEVER WASHED', 300, 1240, { ring: [sp[0], sp[1], 90], k: seg(t, wH - .02, wH + .14), t: g, size: 56, col: '#9be564', rot: -3 }) : '')
      + (t > tK ? ono('WHEEEE', 540, 470, 96, '#fff', { rot: -4, sc: pop(t, tK, .2) * (1 + .04 * sin(g * 30)) }) : ''); };

  // =====================================================================================================
  // REACH: arms up is the right position to have a hoodie pulled off, so the bodyguard pulls. It rides up to his armpits, belly out,
  // he wobbles on one leg, it snaps back, she is flung off and he sits down hard. Arms still up.
  const reach = c => { const t = c.t, g = c.T, wT = c.w('take'), wO = c.w('off.'), e = c.end, tW = e + .15, tSnap = e + .45, tD = e + .62;
    const lift = q => 150 * sm(q, wT - .05, wO + .1) * (1 - sm(q, tSnap, tSnap + .06)) + 6 * sin(q * 40) * (q > wO && q < tSnap ? 1 : 0);
    const Ls = yL(c), lf = lift(t);
    // belly: the hem rides up (drawn over the torso), the hood stretches up behind the head toward the fly
    const belly = lf > 2 ? P(`M-136,-218 Q0,-196 136,-218 L134,${f(-218 - lf)} Q0,${f(-202 - lf)} -134,${f(-218 - lf)}Z`, '#f3c7a1', 6) + C(0, f(-214 - lf * .35), 6, '#d99a76', 0) + L(`M-142,${f(-222 - lf)} Q0,${f(-196 - lf)} 142,${f(-222 - lf)}`, '#6a9a48', 26) + L(`M-142,${f(-222 - lf)} Q0,${f(-196 - lf)} 142,${f(-222 - lf)}`, S, 6, 'opacity=".6"') : '';
    // the hood, stretched up from behind the head like a sack (drawn behind the body and the head): it bulges out past the ears, tension folds
    // run from her fists down to the shoulders, and the gathered tip bunches where she grips it
    const fy = -900 - lf * 1.1, gy = fy + 36, bw = 150 + .4 * lf, hood = lf > 2 ? P(`M-130,-560 C${f(-bw - 70)},-700 ${f(-bw)},${f(gy + 140)} -34,${f(gy)} Q0,${f(gy - 16)} 34,${f(gy)} C${f(bw)},${f(gy + 140)} ${f(bw + 70)},-700 130,-560Z`, '#6a9a48', 7)
      + L(`M-18,${f(gy + 10)} Q-90,${f(gy + 90)} -150,-820 M18,${f(gy + 10)} Q90,${f(gy + 90)} 150,-820 M-4,${f(gy + 14)} Q-30,${f(gy + 100)} -70,-850 M4,${f(gy + 14)} Q30,${f(gy + 100)} 70,-850`, '#4f7f3a', 6)
      + E(0, f(gy + 4), 44, 20, '#5d8c40', 6) + L(`M-26,${f(gy + 4)} l10,10 M0,${f(gy - 2)} v14 M26,${f(gy + 4)} l-10,10`, '#3f6a2e', 4) : '';
    const sitD = t - tD;
    Ls.add(G(OX, OY, 1, 0, O6up(q => ({ ...(q < tD - .15 ? TREE(1) : TREE(1 - sm(q, tD - .15, tD))), ...act(q, [[0, 'worried'], [wT - .05, 'determined', .15], [wO, 'pain', .15], [tW, 'scared', .1], [tD, 'dizzy', 'snap']]), 'sweat+s': 1, 'red+s': .5 + .4 * sm(q, wT, wO),
      lean: q > tW && q < tD ? 9 * sin((q - tW) * 16) : 0, 'trem+s': q > wO && q < tSnap ? 1 : 0, ...(q > tD - .2 ? na(A.sitDown(q, tD - .2)) : {}), crouch: 12 * ring2(q - tD, 20, 6), armL: STUCK, armR: STUCK, headExtra: sweatband, bodyExtra: belly, backExtra: hood, look: q < tD ? [0, -10] : [0, 0] }), c)
      + (lf > 2 ? tenantFly(0, fy, 2.7, g, { shades: 1, arms: 'reins', sq: .15 * sin(g * 30) }) : '')));
    // before: the fly takes off from the shoulder; after the snap she is flung up and away
    if (lf <= 2 && t < wT) Ls.add(G(OX, OY, 1, 0, shFly(g, { arms: t > wT - .4 ? 'salute' : 'cross' })));
    if (t >= tSnap) { const k = seg(t, tSnap, tSnap + .6); Ls.add(k < 1 ? G(OX + k * 700, OY - 900 - 300 * sin(k * PI * .8), 1, k * 720, tenantFly(0, 0, 2.7, g, { shades: 1 })) : '', 'front'); }
    Ls.add(dustPuff(OX, OY + 10, seg(t, tD, tD + .4), 1.2) + (t > wO && t < tSnap ? sweatFly(g, OX, OY - 900, 5, 320) : ''), 'front');
    return shot(c, [[0, 540, 1090, 1.1], [c.d, 540, 1110, 1.16]], Ls, { free: 1, shake: [tD, .35, 16] })
      + (t > tSnap - .02 && t < tSnap + .45 ? ono('TWANG', 800, 500, 92, '#ffd23f', { rot: 8, sc: pop(t, tSnap - .02, .2) }) : '')
      + (t > tD - .02 ? ono('THUMP', 300, 1180, 96, '#fff', { rot: -6, sc: pop(t, tD - .02, .2) }) : ''); };

  // =====================================================================================================
  // NOBODY: the red bill card for the option nobody voted. Two clocks: Chad's crack (0:02) against the class (60:00), and the man in the middle.
  const stopwatch = (s, k, col, lab) => G(0, 0, 1, 0, R(-18, -150, 36, 30, 8, '#cfd3e6', 6) + C(0, 0, 130, '#fff', 10) + C(0, 0, 112, 'none', 6, `stroke="${col}"`) + T(s, 0, 18, 80, S, { sw: 0 }) + T(lab, 0, 76, 34, col, { sw: 0, ls: 2 }) + G(0, 0, 1, k * 360, L('M0,-104 V-80', col, 10)));
  const nobody = c => { const t = c.t, g = c.T, wN = c.w('Nobody'), wC = c.w('crack.'), wTw = c.w('two'), wS = c.w('seconds.'), wTh = c.w('This'), wSi = c.w('sixty'), wM = c.w('minutes.');
    const kA = seg(t, wTw - .05, wTw + .2), kB = seg(t, wTh, wTh + .2), sixty = 60 - Math.floor(max(0, t - wM) * 1.5);
    const o = O6up(q => ({ ...act(q, [[0, 'awkward'], [wC, 'sad', .2], [wSi, 'devastated', .2]]), ...A.gaze(q, [[0, 'cam'], [wTw, [-500, -1300]], [wTh + .1, [500, -1300]], [wM + .1, 'cam']]), 'sweat+s': 1, 'red+s': .45, ...na(A.slump(q, wM)), armL: STUCK, armR: STUCK, headExtra: sweatband }), c);
    return burst(540, 900, '#8f1f2c', '#b02a39', g * 1.2)
      + G(540, 470, 1, 0, plateTag('CRACK', 0, 0, 110, '#fff', '#8f1f2c', seg(t, .05, .2), -4)) + (t > wC - .02 ? stampBox('NOBODY VOTED', 540, 610, seg(t, wC - .02, wC + .12), '#ffd23f', 52, 5, '#15131f') : '')
      + (kA > 0 ? G(210, 800, back(kA) * .95, -6, stopwatch('0:02', min(1, max(0, t - wTw) / 2), '#3a8fe0', 'CRACK')) : '')
      + (kB > 0 ? G(870, 800, back(kB) * (1 + .05 * bmp(t, wSi, wSi + .3)), 6, stopwatch(sixty + ':00', (t - wTh) / 60, '#e0352f', 'CLASS')) : '')
      + `<ellipse cx="540" cy="1928" rx="240" ry="30" fill="#0b0a1a" opacity=".35"/>` + G(540, 1920, 1.05, 0, o + shFly(g, { arms: 'hips' }) + hoodSteam(g, 1, .6)) + sweatFly(g, 540, 820, 4, 260); };

  // =====================================================================================================
  // FAN: the bodyguard salutes, takes off and fans him with Chad's swatter. Bliss.
  const FAN = [760, 880];                                                                          // where she hovers while fanning (world)
  const fanAng = (q, t0) => q < t0 ? 0 : -55 * sin((q - t0) * 9.5) * min(1, (q - t0) * 4);
  const fanner = (c, t0, o = {}) => { const g = c.T, q = c.t, a = fanAng(q, t0), b = -.6 * cos((q - t0) * 9.5) * (q > t0 ? 1 : 0);
    return flySw(FAN[0] + (o.dx || 0), FAN[1] + sin(g * 5) * 10, 3.2, g, { ang: -20 + a, bend: b, ss: .26, fo: { arms: 'reins' } }); };
  const fan = c => { const t = c.t, g = c.T, wB = c.w('bodyguard'), wH = c.w('helps.'), wCh = c.w("Chad's"), wF = c.w('fan!'), tF = wF - .2, Ls = yL(c);
    const fk = sm(t, tF, tF + .2), hx = OX + 168, hy = OY - 566;
    Ls.add(G(OX, OY, 1, 0, O6up(q => ({ ...TREE(1), ...act(q, [[0, 'pain'], [wH + .2, 'surprised', .15], [tF + .3, 'relieved', .2], [tF + .9, 'dreamy', .3]]), ...A.gaze(q, [[0, 'cam'], [wH, [260, -800]], [tF + .4, 'cam']]), 'sweat+s': 1 - .7 * fk, 'red+s': .5 * (1 - fk), headX: -10 * fk * sin(q * 9.5), tilt: -3 * fk, armL: STUCK, armR: STUCK, headExtra: sweatband }), c) + hoodSteam(g, 1 - fk, .5)));
    // the fly: on the shoulder (salutes on "bodyguard"), zips up to the face on "helps", fans from "fan!"
    const up = sm(t, wH - .05, wH + .25), fx = lerp(hx, FAN[0], up), fy = lerp(hy, FAN[1], up) - sin(up * PI) * 120;
    if (up <= 0) Ls.add(G(OX, OY, 1, 0, shFly(g, { arms: t > wB ? 'salute' : 'cross', sq: bmp(t, wB, wB + .12) })));
    else Ls.add(t < tF ? flySw(fx, fy + sin(g * 5) * 10, lerp(2.7, 3.2, up), g, { ang: lerp(18, -20, up), ss: .26 * (2.7 + .5 * up) / 3.2 * 1.18 }) : fanner(c, tF), 'front');
    Ls.add(windLines(g, FAN[0] - 120, FAN[1] + 40, fk, -1) + (fk > 0 ? sweatFly(g, OX - 100, OY - 860, 3, 200) : ''), 'front');
    const keys = [[0, 600, 1060, 1.45], [c.d, 620, 1040, 1.55]], sw = scr(c, keys, FAN[0] + 40, FAN[1] - 110);
    return shot(c, keys, Ls, { free: 1 })
      + (t > wCh - .05 && t < tF + .1 ? ringTag("CHAD'S", 820, 520, { ring: [sw[0], sw[1], 90], k: seg(t, wCh - .05, wCh + .12), t: g, size: 60, col: '#ff5d5d', rot: 4 }) : ''); };

  // =====================================================================================================
  // WAVE: bliss for Otis; the camera pulls back over the class: every stroke throws the smell backwards. Row two keels over like a tree.
  const waveK = c => { const wT = c.w('Terrible'); return [[0, 620, 1000, 1.5], [wT - .25, 620, 1000, 1.5, 'eo'], [wT + .45, 540, 1040, .92], [c.d, 540, 1040, .96]]; };
  const fanSrc = [OX + 60, OY - 420];
  const waveClouds = (t, t0, n, to, per = .3) => Array.from({ length: n }, (_, i) => drift(t, t0 + i * per, 1.1, fanSrc, to[i % to.length], 40, 130)).join('');
  const wave = c => { const t = c.t, g = c.T, wT = c.w('Terrible'), w2 = c.w('two.'), tFl = w2 + .15, keys = waveK(c);
    const Ls = yL(c, { down: [tFl - 1.0 <= t ? t - (tFl - 1.0) : -1, -1, -1], green: [sm(t, wT + .1, wT + .5) * .9, 0, 0], who: { 0: { expr: t > wT + .1 ? 'disgusted' : 'calm' } }, expr: ['calm', 'calm', 'calm'] });
    Ls.add(G(CH[0], CH[1], CH[2], 0, noFace(chadPose(c, q => ({ expr: q > wT + .3 ? 'suspicious' : 'calm', ...A.gaze(q, [[0, 'cam'], [wT + .3, [-500, 100]]]) })))));
    Ls.add(G(OX, OY, 1, 0, O6up(q => ({ ...TREE(1), expr: 'dreamy', 'sweat+s': .3, headX: -10 * sin(q * 9.5), armL: STUCK, armR: STUCK, headExtra: sweatband }), c)));
    Ls.add(fanner(c, -3) + windLines(g, FAN[0] - 120, FAN[1] + 40, 1, -1), 'front');
    Ls.add(waveClouds(t, wT - .3, 4, [[160, 1000], [330, 900], [120, 1150], [260, 1050]], .28), 'front');
    if (t > tFl) Ls.add(dizzyStars(g, 120 + 560, 1330, .8), 'front');
    return shot(c, keys, Ls, { free: 1, shake: [tFl, .25, 8] })
      + (t > tFl - .02 && t < tFl + .5 ? ono('TIMBER', 330, 1110, 90, '#ffd23f', { rot: -8, sc: pop(t, tFl - .02, .2) }) : ''); };
  // Chad in the class (row two, right): a pose function merged into his look
  const chadPose = (c, fn) => chad(q => ({ armL: [150, -716, 26, -930], armR: [150, -716, 26, -930], handL: 'flat', handR: 'flat', ...TREE(1), ...fn(q) }), c);

  // =====================================================================================================
  // ROWS: row three, row four, and the plant (it fainted on Day 3 too). Zoe, upwind, is delighted: "Ooh! Corpse pose!"
  const rows = c => { const t = c.t, g = c.T, w3 = c.w('three.'), w4 = c.w('four.'), e = c.end, f3 = w3 + .1, f4 = w4 + .1, fP = e + .02, vc = c.say('corpse'), tZ = e + .17;
    const dn = q0 => t >= q0 - 1 ? t - (q0 - 1) : -1;
    const Ls = yL(c, { down: [t + 3, dn(f3 + .45), dn(f4 + .45)], green: [.9, sm(t, w3 - .5, w3), sm(t, w4 - .5, w4)], expr: ['calm', t > w3 - .5 ? 'disgusted' : 'calm', t > w4 - .5 ? 'disgusted' : 'calm'], lean: -30 * sm(t, fP - .6, fP), wilt: sm(t, fP - .4, fP) });
    // the plant topples on the last flop
    Ls.add(G(CH[0], CH[1], CH[2], 0, noFace(chadPose(c, q => ({ ...act(q, [[0, 'suspicious'], [w3, 'scared', .15], [w4, 'disgusted', .15]]), ...A.gaze(q, [[0, [-500, 100]], [w3, [-700, -200]], [w4, [-500, -700]]]), 'green+c': .3 * sm(q, w4, w4 + .5), 'sweat+c': 1 })))));
    Ls.add(G(OX, OY, 1, 0, O6up(q => ({ ...TREE(1), ...act(q, [[0, 'dreamy'], [tZ + .2, 'happy', .2]]), ...A.gaze(q, [[0, 'cam'], [tZ + .1, [-500, -600]]]), 'sweat+s': .3, headX: -8 * sin(q * 9.5), armL: STUCK, armR: STUCK, headExtra: sweatband }), c)));
    Ls.add(t < tZ - .65 ? '' : G(0, ZP[1], ZP[2], 0, zoe(q => ({ ...act(q, [[0, 'happy'], [tZ - .1, 'ecstatic', .15]]), talk: vc, gesture: -1, ...A.walkTo(q, tZ - .65, tZ - .05, -300, 120), ...A.gaze(q, [[0, [500, -500]], [tZ, 'cam']]), ...A.clap(q, tZ + .4, { n: 4 }), ...A.bounce(q, tZ + .05), turn: .25 }), c)));   // she runs in for the line, delighted
    Ls.add(fanner(c, -3) + windLines(g, FAN[0] - 120, FAN[1] + 40, 1, -1), 'front');
    Ls.add(waveClouds(t, -.2, 3, [[260, 860], [860, 860]], .3) + waveClouds(t, w3 + .6, 3, [[150, 760], [900, 760]], .3) + drift(t, fP - .9, .9, fanSrc, [1100, 900], 50, 120), 'front');
    if (t > f3 + .45) Ls.add(dizzyStars(g, 232, 790, .6) + dizzyStars(g + 1, 852, 790, .6), 'front');
    if (t > f4 + .45) Ls.add(dizzyStars(g + 2, 128, 640, .45) + dizzyStars(g + 3, 884, 640, .45), 'front');
    // "Corpse pose!": cut to the door side of the room, where the class lies flat around Chad (the last man standing, the fan still at work)
    const tC = voxW(c, 'corpse', 1, tZ + 1.45) - .08, ins = t >= tC, tS = voxW(c, 'corpse', 2, tC + .6) + .55;
    const keys = ins ? [[tC, 1215, 1050, 1.08], [c.d, 1225, 1045, 1.12]] : [[0, 470, 1010, 1.0], [tZ - .4, 470, 1010, 1.02, 'eo'], [tZ + .4, 400, 1110, 1.12], [c.d, 390, 1110, 1.16]];
    return shot(c, keys, Ls, { free: 1, shake: [f3, .2, 6] })
      + (t > f3 - .02 && t < f3 + .45 ? ono('FLOP', 300, 500, 80, '#ffd23f', { rot: -8, sc: pop(t, f3 - .02, .2) }) : '')
      + (t > f4 - .02 && t < f4 + .45 ? ono('FLOP', 830, 520, 72, '#ffd23f', { rot: 8, sc: pop(t, f4 - .02, .2) }) : '')
      + (t > tS ? stampBox('10/10', 760, 620, seg(t, tS, tS + .14), '#ff8fc7', 92, 7) : '') + flash(t, tC, .08, .35); };   // lands with the stamp after "pose!"

  // =====================================================================================================
  // CHAD: the last man standing holds his breath (red, cheeks out, the gag bar drains). His eyes slide to the fan: his swatter.
  // The breath goes, the smell comes in, and "Bug! Bug!"
  const chadK = c => [[0, 760, 1010, 1.3], [c.d, 790, 990, 1.42]];
  const chadS = c => { const t = c.t, g = c.T, wHo = c.w('holds'), wSe = c.w('sees'), wHi = c.w('his', 2), wSw = c.w('swatter.'), e = c.end, vb = c.say('bug'), tB = e + .28, keys = chadK(c);
    const Ls = yL(c, { down: [9, 9, 9], green: [.9, .9, .9], expr: 'dizzy', wilt: 1, lean: -30 });
    Ls.add(G(CH[0], CH[1], CH[2], 0, chad(q => ({ ...act(q, [[0, 'scared'], [wHo, 'determined', .15], [wSe + .1, 'suspicious', .2], [wSw + .1, 'shocked', 'snap'], [tB, 'scream', .1]]), ...A.gaze(q, [[0, 'cam'], [wSe, [-280, -620]], [tB, 'cam']]),
      'cheeks+b': q > wHo && q < wSw + .1 ? 1 : 0, 'red+b': q > wHo && q < wSw + .1 ? .4 + .6 * sm(q, wHo, wSw) : 0, 'trem+b': q > wHo ? 1 : 0, 'sweat+b': 1, chest: q > wHo && q < wSw + .1 ? .9 : 0,
      armL: AK(q, [[0, 'down'], [wHo - .1, 'down'], [wHo + .1, 'cover'], [wSw + .05, 'cover'], [wSw + .25, 'cheek']]), armR: AK(q, [[0, 'down'], [tB - .1, 'down'], [tB + .1, 'cheek']]), handL: 'open', handR: 'open',
      talk: vb, ...A.startle(q, tB), hop: -40 * abs(sin(max(0, q - tB - .5) * 11)) * (q > tB + .5 ? 1 : 0), 'green+b': .5 * sm(q, wSw + .2, wSw + .6) }), c)
      + (t > wSw + .1 && t < wSw + .55 ? cloud(190 + 220 * eo(seg(t, wSw + .1, wSw + .55)), -600, 50 + 90 * seg(t, wSw + .1, wSw + .55), .85 * (1 - seg(t, wSw + .3, wSw + .55)), '#dff4ff') : '')));
    Ls.add(G(OX, OY, 1, 0, O6up(q => ({ ...TREE(1), ...act(q, [[0, 'dreamy'], [tB, 'surprised', 'snap']]), ...A.gaze(q, [[0, 'cam'], [tB + .1, [500, -800]]]), headX: -8 * sin(q * 9.5), armL: STUCK, armR: STUCK, ...na(A.take(q, tB + .05)), headExtra: sweatband }), c)));
    Ls.add(t < wSw ? fanner(c, -3) : flySw(FAN[0] + 40, FAN[1] - 20 + sin(g * 5) * 8, 3.2, g, { ang: 25 + 6 * sin(g * 3), ss: .26, fo: { shades: sm(t, wSw - .1, wSw + .2) > .5 ? .5 : 1, arms: 'reins' } }), 'front');
    const sw = scr(c, keys, FAN[0] + 80, FAN[1] - 150), cf = scr(c, keys, CH[0], CH[1] - 692 * CH[2]);
    return shot(c, keys, Ls, { free: 1, shake: [tB, .3, 10] })
      + (t > wHi - .05 && t < tB ? ringTag('HIS SWATTER', 420, 560, { ring: [sw[0], sw[1], 110], k: seg(t, wHi - .05, wHi + .12), t: g, size: 56, col: '#ff5d5d', rot: -3 }) : '')
      + (t > wSw + .1 && t < wSw + .6 ? ono('PFFF', cf[0] + 120, cf[1] - 240, 80, '#dff4ff', { rot: -10, sc: pop(t, wSw + .1, .2) }) : ''); };

  // =====================================================================================================
  // TREE: Chad runs for the nearest tree. It is Otis, in tree pose. He goes up it and sits on its shoulders.
  const ON = { x: OX, y: OY - 478 - 400 };                                                         // where Chad's seat ends up (world)
  const chadRider = (c, fn, k) => chad(q => ({ sit: 1, armL: RIG.reach(-273, -291, -1), armR: RIG.reach(273, -291, 1), handL: 'fist', handR: 'fist', ...fn(q) }), c);
  const shins = (dy = 0) => [-1, 1].map(m => L(`M${m * 150},${f(-478 + dy)} Q${m * 176},${f(-380 + dy)} ${m * 164},${f(-300 + dy)}`, S, 84) + L(`M${m * 150},${f(-478 + dy)} Q${m * 176},${f(-380 + dy)} ${m * 164},${f(-300 + dy)}`, '#22202e', 70) + E(m * 170, f(-276 + dy), 46, 30, '#f0b98d', 7)).join('');
  const treeS = c => { const t = c.t, g = c.T, wCl = c.w('climbs'), wN = c.w('nearest'), wT = c.w('tree.'), e = c.end, tR = wCl - .05, tJ = wN - .3, tL = wN, tS = e + .25, tC = e + .7;
    const Ls = yL(c, { down: [9, 9, 9], green: [.9, .9, .9], expr: 'dizzy', wilt: 1, lean: -30 });
    const load = sm(t, tL, tL + .2), cr = 34 * load + 10 * ring2(t - tL, 18, 5) + 8 * sm(t, tS, tS + .3) + 6 * sin(t * 33) * sm(t, tS, tS + .2);
    // Chad: runs in from his spot, leaps, lands on the shoulders
    let ch = '';
    if (t < tJ) { const run = sm(t, tR, tJ), x = lerp(CH[0], 790, run), y = lerp(CH[1], 1560, run), s = lerp(CH[2], .92, run);
      ch = G(x, y, s, 0, chad(q => ({ ...act(q, [[0, 'scream']]), ...A.gaze(q, [[0, [-500, -300]]]), armL: 'up', armR: 'up', handL: 'open', handR: 'open', ...(q > tR ? { run: (q - tR) * 18, wk: 1, turn: -.7 } : {}), crouch: 30 * bmp(q, tJ - .12, tJ), 'trem+b': 1 }), c)); }
    else if (t < tL) { const k = seg(t, tJ, tL), x = lerp(790, ON.x, eo(k)), y = lerp(1560, ON.y + 100, k) - sin(k * PI) * 200, s = lerp(.92, .85, k);
      ch = G(x, y, s, -20 * sin(k * PI), chad(q => ({ expr: 'panicked', sit: k, armL: 'up', armR: 'up', handL: 'open', handR: 'open' }), c)); }
    const rider = t >= tL ? G(ON.x, ON.y + 100 + cr, .85, 3 * sin(g * 2), chadRider(c, q => ({ ...act(q, [[tL, 'scared'], [tL + .5, 'relieved', .3], [tS, 'smug', .3]]), ...A.gaze(q, [[tL, [-300, 400]], [tS, 'cam']]), 'trem+b': .5 }))) : '';
    Ls.add(t >= tL ? rider : '', 'act');
    Ls.add(G(OX, OY, 1, 0, O6up(q => ({ ...TREE(1), ...act(q, [[0, 'dreamy'], [tR + .2, 'surprised', .15], [tJ, 'scared', .1], [tL, 'pain', 'snap']]), ...A.gaze(q, [[0, 'cam'], [tR, [500, -500]], [tJ, [300, -1100]], [tL + .3, 'cam']]), crouch: cr, 'red+s': .3 + .6 * load, 'sweat+s': 1, 'trem+s': load, 'vein+s': sm(q, tS, tS + .2),
      armL: [232, -706 + cr * .2, 232 + 10 * load, -936 + cr * .4], armR: [232, -706 + cr * .2, 232 + 10 * load, -936 + cr * .4], headExtra: sweatband }), c)
      + (t >= tL ? G(0, cr * .9, 1, 0, shins(0)) : '') + (t > tC ? [-1, 1].map(m => L(`M${m * 150},-520 l${m * 30},-34 l${m * -14},-10 l${m * 34},-30`, '#ffd23f', 8)).join('') : '')));
    if (t < tL) Ls.add(ch, t < tJ ? 'act' : 'front');
    Ls.add(flySw(FAN[0] + 60, FAN[1] + 60 + sin(g * 5) * 10, 3.2, g, { ang: 30 + 8 * sin(g * 3), ss: .26 }) + dustPuff(OX, OY + 10, seg(t, tL, tL + .35), 1.1), 'front');
    const keys = [[0, 600, 1100, 1.05], [tJ, 600, 1080, 1.02, 'eo'], [tL + .2, 540, 920, .92], [c.d, 540, 905, .96]], tp = scr(c, keys, OX - 250, OY - 210);
    return shot(c, keys, Ls, { free: 1, shake: [tL, .35, 18] })
      + (t > wT - .05 ? G(0, 0, 1, 0, arrow(tp[0] - 40, tp[1] + sin(g * 8) * 8, 1.1 * pop(t, wT - .05, .2), 0, '#9be564')) + plateTag('TREE', tp[0] - 120, tp[1] - 110, 76, '#9be564', S, seg(t, wT - .05, wT + .1), -6) : '')
      + (t > tC - .02 ? ono('CREAK', 830, 650, 84, '#ffd23f', { rot: 6, sc: pop(t, tC - .02, .2) }) : ''); };

  // =====================================================================================================
  // CRACK: an X-ray flash: two shoulders pop back in under Chad. The arms come down, Chad comes off. Then the celebration, on a burst.
  // the X-ray: screen coordinates matching the room shot (Otis at 540, 1594, scale .96; Chad's seat on his shoulders, thighs round his head)
  const xray = (t, k) => { const b = '#cfe8ff', ring = (x, y, r, w) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${b}" stroke-width="${w}"/>`;
    return `<rect width="${W}" height="${H}" fill="#0d1b3a"/>`
      + G(540, 1594, .96, 0, ring(0, -692, 150, 10) + C(-50, -710, 26, b, 0) + C(50, -710, 26, b, 0) + L('M-60,-600 h120', b, 10)
        + L('M0,-540 V-230 M-130,-470 H130 M-110,-420 q110,30 220,0 M-110,-370 q110,30 220,0 M-110,-320 q110,30 220,0', b, 12) + L('M-122,-478 L-232,-672 L-242,-896 M122,-478 L232,-672 L242,-896', b, 16)
        + L('M-60,-230 L-66,0 M60,-230 L66,0', b, 16) + [-1, 1].map(m => C(m * 122, -478, 26 + 12 * k, '#ffd23f', 0) + G(m * 122, -478, .7 + k * .8, t * 300, star4(0, 0, 1, '#fff'))).join(''))
      + ring(540, 420, 100, 8) + C(505, 410, 18, b, 0) + C(575, 410, 18, b, 0)
      + L('M540,520 V770 M440,505 H640 M440,505 L380,580 L317,642 M640,505 L700,580 L763,642 M470,575 q70,20 140,0 M470,625 q70,20 140,0 M480,675 q60,16 120,0 M478,770 H602', b, 11)
      + L('M478,770 L372,900 L396,1135 L383,1306 M602,770 L708,900 L684,1135 L697,1306', b, 12); };
  const crack = c => { const t = c.t, g = c.T, wC = c.w('Crack!'), wH = c.w('His'), wA = c.w('arms'), wD = c.w('down!'), tX = wC - .04, tD = wA + .05, tB = wD - .08;
    if (t > tB) {   // the celebration on a gold burst: the arms work
      const o = O6(q => ({ ...act(q, [[tB, 'ecstatic']]), armL: AK(q, [[tB, 'down'], [tB + .15, 'pump'], [tB + .35, 'wave'], [tB + .55, 'pump'], [tB + .75, 'wave'], [tB + .95, 'pump']]), armR: AK(q, [[tB, 'down'], [tB + .2, 'wave'], [tB + .4, 'pump'], [tB + .6, 'wave'], [tB + .8, 'pump'], [tB + 1, 'wave']]), handL: 'fist', handR: 'open', hop: -50 * abs(sin((q - tB) * 7)), headExtra: sweatband }), c);
      return burst(540, 900, '#c98a12', '#e8a81f', g * 1.4) + speedLines(g, '#fff6c9', 14) + sparkles(g, 540, 800, 470, 8, '#fff') + `<ellipse cx="540" cy="1708" rx="240" ry="32" fill="#0b0a1a" opacity=".35"/>` + G(540, 1700, 1, 0, o) + confettiBurst(t - tB, 540, 800, 60, 9)
        + ringTag('ARMS: ONLINE', 540, 470, { k: seg(t, tB + .1, tB + .25), t: g, size: 66, col: '#9be564', rot: -3 }); }
    if (t > tX && t < tX + .26) return xray(g, seg(t, tX, tX + .26)) + ono('CRACK', 820, 372, 116, '#ffd23f', { rot: 8, sc: pop(t, tX, .15) });
    const Ls = yL(c, { down: [9, 9, 9], green: [.9, .9, .9], expr: 'dizzy', wilt: 1, lean: -30 }), aft = t >= tX + .26, k = seg(t, tX + .26, tD);
    const arm = q => q < tX + .26 ? [232, -672, 242, -896] : AK(q, [[tX + .26, [232, -672, 242, -896]], [tX + .4, 'out'], [tD, 'down']]);
    Ls.add(G(OX, OY, 1, 0, O6(q => ({ ...TREE(1 - sm(q, tX + .3, tD)), ...act(q, [[0, 'pain'], [tX + .26, 'shocked', 'snap'], [wA, 'surprised', .15]]), ...A.gaze(q, [[0, 'cam'], [wA, [300, -300]]]), crouch: aft ? 34 * (1 - sm(q, tX + .3, tX + .6)) : 34, 'red+s': aft ? .3 : .9, 'sweat+s': 1, armL: arm(q), armR: arm(q), handL: 'open', handR: 'open', headExtra: sweatband }), c)
      + (t < tX + .4 ? G(0, 30, 1, 0, shins(0)) : '')));
    // Chad: sits up there until the crack, then slides off to the right and lands on the next mat
    if (t < tX + .3) Ls.add(G(ON.x, ON.y + 134, .85, 0, chadRider(c, q => ({ expr: 'scared', 'trem+b': 1 }))), 'act');
    else { const kf = seg(t, tX + .3, tD), x = lerp(ON.x, 800, eo(kf)), y = lerp(ON.y + 134, 1700, kf * kf) - sin(kf * PI) * 120, r = 50 * sin(kf * PI) + 18 * kf - 6 * ring2(t - tD, 20, 6);
      Ls.add(G(x, y, .85, r, noFace(chad(q => ({ expr: q > tD ? 'dizzy' : 'panicked', armL: 'up', armR: 'up', handL: 'open', handR: 'open', sit: 1, crouch: 30 * bmp(q, tD, tD + .25) }), c))), 'front'); }   // he lands on his seat on the next mat, in the picture
    Ls.add(dustPuff(800, 1710, seg(t, tD, tD + .4), 1.2) + impact(OX, OY - 478 - 20, seg(t, tX + .26, tX + .5), 2, '#ffd23f'), 'front');
    return shot(c, [[0, 540, 1000, .96], [c.d, 540, 1010, 1.02]], Ls, { free: 1, shake: [tX + .26, .35, 20] }) + flash(t, tX + .26, .1, .6)
      + (t > tD - .02 ? ono('THUD', 790, 1480, 80, '#fff', { rot: 8, sc: pop(t, tD - .02, .2) }) : ''); };

  // =====================================================================================================
  // BILL: the arms work. On the next mat Chad sits up, rubs his back and produces a receipt. "Sixty bucks, little man."
  const BC = [830, 1700, .95];
  const receipt = (k, s = 1) => G(0, 0, s, 0, P(`M-80,0 V${f(-260 * k)} l20,-14 l20,14 l20,-14 l20,14 l20,-14 l20,14 l20,-14 l20,14 V0Z`, '#fffdf2', 5) + (k > .5 ? T('CHAD', 0, -200 * k, 34, S, { sw: 0 }) + L(`M-50,${f(-160 * k)} h100 M-50,${f(-130 * k)} h70`, '#9a94b3', 5) + T('$60', 0, -60 * k, 54, '#e0352f', { sw: 0 }) : ''));
  const bill = c => { const t = c.t, g = c.T, wS = c.w('skipped'), wC = c.w('crack.'), wG = c.w('got'), wA = c.w('anyway.'), e = c.end, vs = c.say('sixty'), tV = e + .2, tK = e + .95;
    const Ls = yL(c, { down: [9, 9, 9], green: [.9, .9, .9], expr: 'dizzy', wilt: 1, lean: -30 });
    Ls.add(G(OX - 40, OY, 1, 0, O6(q => ({ ...act(q, [[0, 'relieved'], [wC, 'happy', .2], [wA, 'awkward', .2], [tV + .3, 'worried', .2], [tK, 'devastated', .15]]), ...A.gaze(q, [[0, 'cam'], [wG, [500, -300]], [tK + .2, 'cam']]),
      armL: AK(q, [[0, 'out'], [.35, 'up'], [.7, 'out'], [wC, 'up'], [wC + .3, 'down']]), armR: AK(q, [[0, 'up'], [.35, 'out'], [.7, 'up'], [wC, 'out'], [wC + .4, 'down'], [tV, 'down'], [tV + .3, 'chest']]), handL: 'open', handR: 'open', ...A.slump(q, tK + .1), headExtra: sweatband }), c) + shFly(g, { arms: 'hips' })));
    const up = sm(t, wG - .2, wG + .35), rk = sm(t, tV - .1, tV + .4);
    Ls.add(G(BC[0], BC[1], BC[2], 0, chad(q => ({ ...act(q, [[0, 'dizzy'], [wG, 'smug', .25], [tV, 'evil', .2]]), talk: vs, ...A.gaze(q, [[0, [0, -900]], [wG + .1, [-500, -500]]]), sit: 1 - up * .0, rot: lerp(22, 0, up), x: lerp(30, 0, up), y: lerp(-10, 0, up),
      armL: AK(q, [[0, 'limp'], [wG, 'limp'], [wG + .3, 'back'], [tV - .1, 'back'], [tV + .25, [236, -360, 316, -360]]]), handL: 'open', itemL: q > tV - .1 ? G(0, -10, 1, -8, receipt(rk, .9)) : '', armR: 'hip' }), c)
      + (t < wG ? dizzyStars(g, 0, -820, .9) : '')), 'front');
    return shot(c, [[0, 690, 1060, 1.1], [c.d, 705, 1050, 1.17]], Ls, { free: 1 })
      + (t > wS - .05 && t < wG - .1 ? ringTag('FIXED', 300, 560, { ring: [scr(c, [[0, 690, 1060, 1.1], [c.d, 705, 1050, 1.17]], OX - 40 - 150, OY - 478)[0], scr(c, [[0, 690, 1060, 1.1], [c.d, 705, 1050, 1.17]], OX - 40 - 150, OY - 478)[1], 90], k: seg(t, wS - .05, wS + .12), t: g, size: 60, col: '#9be564', rot: -4 }) : '')
      + (t > tK - .03 ? stampBox('PAID: OTIS', 760, 560, seg(t, tK - .03, tK + .1), '#ff5d5d', 64, 6) : ''); };

  // =====================================================================================================
  // ZOE: she comes over, beaming. She leans in. She sniffs. "Otis... is that your hoodie?" — the smile goes, the green comes.
  const zoeS = c => { const t = c.t, g = c.T, wZ = c.w('Zoe'), wC = c.w('comes'), e = c.end, tS = e + .2, vh = c.say('hoodie'), tQ = e + .62, ZX = 235;
    const Ls = yL(c, { down: [9, 9, 9], green: [.9, .9, .9], expr: 'dizzy', wilt: 1, lean: -30 });
    Ls.add(G(BC[0] + 80, BC[1] - 20, .85, 0, noFace(chad(q => ({ expr: 'deadpan', sit: 1, armL: 'hip', armR: 'hip', ...A.gaze(q, [[0, [-500, -300]]]) }), c))));
    const zd = zoe(q => ({ ...act(q, [[0, 'happy'], [tS - .1, 'grin', .15], [tS + .1, 'suspicious', .1], [tQ, 'confused', .2], [tQ + 1.2, 'disgusted', .3]]), talk: vh, ...A.walkTo(q, wZ - .2, e + .05, -200, ZX), ...A.leanIn(q, tS - .25, { dir: 1, hold: 2.2 }),
      ...A.gaze(q, [[0, [500, -650]], [tQ + 1.3, [300, -300]]]), 'green+z': .7 * sm(q, tQ + 1.2, tQ + 2.2), nod: -8 * bmp(q, tS, tS + .3), armR: AK(q, [[0, 'down'], [tQ + 1.4, 'down'], [tQ + 1.7, [240, -460, 330, -440]], [tQ + 1.85, [240, -460, 330, -440]], [tQ + 2.1, [236, -400, 326, -350]]]), handR: 'point', armL: 'down' }), c);
    Ls.add(G(0, 1650, .98, 0, zd));
    Ls.add(G(OX + 80, OY, 1, 0, O6(q => ({ ...act(q, [[0, 'happy'], [wZ, 'love', .2], [tS, 'nervous', .15], [tQ + .9, 'scared', .2], [tQ + 1.9, 'shocked', .1]]), ...A.gaze(q, [[0, 'cam'], [wZ, [-500, -650]]]), 'blush+s': 1, 'sweat+s': sm(q, tS, tS + .4), 'trem+s': sm(q, tQ + 1.8, tQ + 2),
      armR: AK(q, [[0, 'down'], [wZ, 'down'], [wZ + .3, 'hair']]), armL: AK(q, [[0, 'down'], [tS, 'down'], [tS + .3, 'clasp']]), handR: 'open', headExtra: sweatband, ...A.cringe(q, tQ + 1.8) }), c) + shFly(g, { arms: t > tQ + 1.2 ? 'hips' : 'cross', shades: t > tQ + 1.2 ? .5 : 1 })));
    // her pointing arm crosses in front of his hoodie: the same drawing again, through a window below his face
    if (t > tQ + 1.35) Ls.add(`<clipPath id="zpt"><rect x="${ZX + 150}" y="${OY - 520}" width="420" height="240"/></clipPath><g clip-path="url(#zpt)">` + G(0, 1650, .98, 0, noFace(zd)) + '</g>');
    Ls.add(t > tS && t < tS + .8 ? [0, 1, 2].map(i => { const k = seg(t, tS + i * .1, tS + .5 + i * .1); return k > 0 && k < 1 ? L(`M${f(lerp(OX + 60, ZX + 150, k))},${f(OY - 420 - i * 30 - sin(k * PI) * 30)} q20,-14 40,0`, '#a6e05a', 9, `opacity="${f(sin(k * PI))}"`) : ''; }).join('') : '', 'front');
    const keys = [[0, 420, 1000, .98], [e, 420, 1000, .98, 'eo'], [tQ + .2, 455, 1040, 1.2], [c.d, 460, 1040, 1.28]];
    return shot(c, keys, Ls, { free: 1 }); };

  // =====================================================================================================
  // KNOWS: the slow push into his face. The room goes dark around him. "eep".
  const knows = c => { const t = c.t, g = c.T, wK = c.w('knows.'), e = c.end, ve = c.say('eep'), tE = 1.32, Ls = yL(c, { down: [9, 9, 9], green: [.9, .9, .9], expr: 'dizzy', wilt: 1, lean: -30 });
    Ls.add(G(OX, OY, 1, 0, O6(q => ({ ...act(q, [[0, 'scared'], [wK, 'shocked', .15], [tE - .05, 'scared', .08], [tE + .45, 'pleading', .2]]), talk: ve, 'sweat+s': 1, 'trem+s': .7, dart: 1, 'blush+s': .6, armL: 'clasp', armR: 'clasp', shrug: 10 * sm(q, wK, wK + .3), ...A.gaze(q, [[0, [-500, -600]], [tE, 'cam']]), headExtra: sweatband }), c) + shFly(g, { arms: 'hips', shades: .5 })));
    return shot(c, [[0, 540, 1080, 1.7, 'lin'], [c.d, 540, 1130, 2.3]], Ls, { free: 1, vig: .4 + .4 * sm(t, wK, wK + .4) })
      + `<rect width="${W}" height="${H}" fill="#3a0a1a" opacity="${f(.28 * sm(t, wK, wK + .4))}"/>`
      + (t > tE - .02 && t < tE + .7 ? ono('eep', 800, 1060, 96, '#fff', { rot: 10, sc: pop(t, tE - .02, .18) }) : ''); };

  // =====================================================================================================
  // THE VOTE: WASH (the SUDS washer: the tenant goes round with her house and stays in it) or BURN (gone forever: the tenant packs a suitcase).
  // Otis has his arms back, so both panels use them: he holds the hoodie in both hands (WASH), or with tongs at arm's length, nose pinched (BURN).
  // Panel coordinates: feet on y 0, x within +-330; the pop captions run over y -285 .. -65 (the legs), so every prop that tells the
  // story sits higher: the washer stands on a SUDS counter, the fire climbs past the captions and the hoodie hangs over it.
  const VS = .8, VF = 1620;
  const counter = R(-190, -300, 380, 300, 18, '#cfd3e6', 7) + R(-190, -300, 380, 40, 14, '#e8ebf3', 7) + L('M-150,-200 h300 M-150,-120 h300', 'rgba(27,22,48,.18)', 6);
  const vA = lit => c => { const g = c.T, sp = lit ? g * 6 : g * 1.2, kn = lit ? abs(sin(g * 9)) : 0, PX = 165, PY = -300 - 230 * .62;
    // the drum: the hoodie goes round behind the glass; the tenant sits in the middle of it, upright, arms crossed, shades on: not leaving
    const inner = G(0, 10, .4, 0, hoodieProp({ t: g, wet: 1 }));
    return G(PX, 0, 1, 0, counter + G(0, -300, .62, 0, bigWasher(g, { spin: sp, inner, water: lit ? .45 : .3, suds: lit ? .45 : .3 })))
      + tenantFly(PX + 6, PY + 8 + 6 * sin(g * 4), 5.2, g, { stand: 1, shades: 1, arms: 'cross', sq: lit ? .08 * kn : 0 })
      + G(-95, 0, 1, 0, O6(q => ({ ...UNDERSHIRT, expr: lit ? 'frustrated' : 'awkward', 'blush+s': .3, ...A.gaze(q, [[0, [400, -250]]]), turn: .25,
        armR: RIG.reach(150 - 22 * kn, -440, 1), handR: lit ? 'fist' : 'open', armL: 'hip', handL: 'open', nod: lit ? 4 * sin(g * 9) : 0 }), c))
      + (lit && kn > .7 ? L('M32,-500 l-30,-14 M36,-470 l-36,4 M32,-442 l-28,18', '#fff', 7) : ''); };
  const vB = lit => c => { const g = c.T, k = lit ? 1.5 + .2 * sin(g * 6) : .9, sw = 4 * sin(g * 3);
    const FX = -215, hx = -120, hy = -560, tip = [-226, -690 + sw];   // bin, hand (panel coordinates), tongs tip
    const tl = `M${hx},${hy} L${tip[0]},${f(tip[1])} M${hx},${hy + 10} L${tip[0] + 10},${f(tip[1] + 16)}`, tongs = L(tl, S, 16) + L(tl, '#cfd3e6', 7);
    const hd = G(tip[0] - 4, tip[1] + 10, .32, sw, G(0, 272, 1, 0, hoodieProp({ t: g, cook: lit ? 1 : 0 })));
    // the tenant moves out: suitcase in hand, one tear, up and away from the only home she has
    const fk = lit ? (g * .5) % 1 : 0, fx = FX + 20 - 30 * fk, fy = -820 - 120 * fk, fly = tenantFly(fx, fy, 3.8, g, { shades: 0, arms: 'out', case: 1 });
    return G(FX, 0, .9, 0, binFire(g, k)) + hd + G(110, 0, 1, 0, O6(q => ({ ...UNDERSHIRT, expr: lit ? 'scared' : 'disgusted', 'green+s': .35, turn: -.2, ...A.gaze(q, [[0, [-400, -300]]]),
        armR: 'nose', handR: 'pinch', armL: RIG.reach(hx - 110, hy, -1), handL: 'fist', lean: -4 }), c)) + tongs
      + stink(g, tip[0], -720, 2, '#a6e05a', 90) + fly + P('M0,-12 Q10,2 7,8 Q0,15 -7,8 Q-10,2 0,-12Z', '#8fdcff', 3, `transform="translate(${f(fx - 8)} ${f(fy + 10 + ((g * 70) % 40))})"`); };
  const VOTE = lit => ({ a: { word: 'WASH', sub: "THE LAUNDROMAT. THE FLY WON'T MOVE OUT.", draw: vA(lit === 1), s: VS }, b: { word: 'BURN', sub: 'GONE FOREVER. SO IS THE FLY\u2019S HOME.', draw: vB(lit === 2), s: VS }, lit, footY: VF, subSize: 40, orY: 806 });
  const choice = c => voteSplit(c, { ...VOTE(0), k: c.t / .45 }) + flash(c.t, 0, .12, 1);
  const optA = c => voteSplit(c, VOTE(1));
  const optB = c => voteSplit(c, VOTE(2));
  // OUTRO: Zoe pops up between the two options (her face above the subtitles, clear of the app's bottom bar), green, pinching her nose;
  // on "faints" her eyes go and she drops out of the frame (the flop). The name of the show then lands on the OR, between the two words.
  const outro = c => { const t = c.t, g = c.T, wZ = c.w('Zoe'), wF = c.w('faints'), e = c.end, tDrop = e + .55, inK = back(seg(t, wZ - .25, wZ + .1)), dk = seg(t, tDrop, tDrop + .3);
    const zy = 1770 + 900 * (1 - inK) + 1100 * dk * dk, zo = inK > 0 && dk < 1 ? G(540, zy, .85, -25 * dk, zoe(q => ({ ...act(q, [[0, 'confused'], [wF, 'queasy', .15], [tDrop - .25, 'dizzy', 'snap']]), 'green+z': .5 + .5 * sm(q, wF - .1, wF + .3),
      ...A.gaze(q, [[0, [-400, -200]], [wF - .1, 'cam']]), armL: 'down', armR: 'nose', handR: 'pinch', tilt: 6 * sin(q * 7) * sm(q, wF, wF + .2), lean: -8 * sm(q, tDrop - .25, tDrop) }), c)) : '';
    return voteSplit(c, { ...VOTE(0), orY: t > e + 1.1 ? 4000 : 806 }) + zo + (dk > 0 && dk < 1 ? impact(540, 1880, dk, 1.1) : '')   // the logo takes the OR's place
      + (t > e + 1.1 ? G(540, 842, .42 * eo(seg(t, e + 1.1, e + 1.3)), 0, wordmark(0, 0, 1, { k: seg(t, e + 1.1, e + 1.5), t: g })) : ''); };

  // temporary stat bars under the scoreboard (ui.js hudArcade reads this)
  const bars = c => { const t = c.t, id = c.id;
    if (id === 'heat' && t > c.w("It's")) { const tp = tempAt(t, c); return [{ label: 'ROOM', icon: 'temp', k: (tp - 60) / 60, text: Math.round(tp) + '°F', col: '#ff5d5d', kIn: seg(t, c.w("It's"), c.w("It's") + .2) }]; }
    if (id === 'cook') return [{ label: 'ROOM', icon: 'temp', k: .75, text: '105°F', col: '#ff5d5d' }, { label: 'HOODIE SMELL', icon: 'stink', k: .3 + .7 * sm(t, c.w('hoodie...'), c.w('cook.') + .2), text: t > c.w('cook.') ? 'MAX' : 'BAD', col: '#a6e05a', kIn: seg(t, c.w('hoodie...') - .1, c.w('hoodie...') + .1) }];
    if (id === 'wave' && t > c.w('Terrible') - .1) { const n = t > c.w('two.') + .15 ? 6 : 7; return [{ label: 'STILL STANDING', icon: 'arm', k: n / 9, text: n, col: '#ffd23f', kIn: seg(t, c.w('Terrible') - .1, c.w('Terrible') + .1) }]; }
    if (id === 'rows') { const n = t > c.w('four.') + .55 ? 2 : t > c.w('three.') + .55 ? 4 : 6; return [{ label: 'STILL STANDING', icon: 'arm', k: n / 9, text: n, col: '#ffd23f', kIn: 1 - seg(t, c.d - .25, c.d - .05) }]; }
    if (id === 'chad' && t > c.w('holds') - .1) { const a = t > c.w('swatter.') + .1 ? 0 : 1 - .8 * seg(t, c.w('holds'), c.w('swatter.')); return [{ label: "CHAD'S AIR", icon: 'drop', k: a, text: Math.round(a * 100) + '%', col: '#6fd3ff', kIn: seg(t, c.w('holds') - .1, c.w('holds') + .1) }]; }
    if (id === 'knows') return [{ label: 'WORDS TO ZOE', icon: 'heart', k: 0, text: '0', col: '#ff8fc7', kIn: seg(t, .1, .25) }];
    return []; };

  window.ART = { hook, chose, day, perfect, heat, cook, reach, nobody, fan, wave, rows, chad: chadS, tree: treeS, crack, bill, zoe: zoeS, knows, choice, optA, optB, outro, $bars: bars };
})();
