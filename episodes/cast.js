// Shared by every episode: Otis's permanent looks, the camera, and a few recurring props.
// Every change the audience votes for is permanent: add the new look here and use it from that day on.
const O1 = (o, t) => otis(o, t);                                                 // day 1: the full disaster
const O2 = (o, t) => otis(RIG.merge({ hair: 'cut', flies: 0 }, o), t);                     // after HAIR won
const O3 = (o, t) => otis(RIG.merge({ hair: 'cut', flies: 0, teeth: '#ffffff' }, o), t);   // after TEETH won
const O4 = (o, t) => otis(RIG.merge({ hair: 'cut', flies: 0, teeth: '#ffffff' }, o), t);   // after FLY won: nothing is washed. Same hoodie, same stain; the tenant (tenantFly below) lives in the hood
/* ============================================================================================================
   CAMERA REFERENCE (the sets themselves are documented at the top of engine/sets.js)

   shot(c, keys, world, options?) -> SVG.   Puts the camera on `world` and returns the finished picture for the frame.
     world    a Scene from SET.<location>(...)  -> every layer moves at its own rate (parallax), the background softens on close-ups,
              the time-of-day grade and the practical lights are applied;   or a plain SVG string (one flat layer, as before).
     keys     [[time, focusX, focusY, zoom, ease?, rotation?], ...]  or  [{ t, x, y, z, ease, r }, ...]      (time = seconds in the scene, c.t)
              The focus point lands in the middle of the screen (540, 960). zoom 1 = the set as designed, 2 = close-up. rotation in degrees (dutch tilt).
              ease belongs to the move that STARTS at that key: 'eio' (default, soft start and stop) | 'eo' (fast start, soft landing) | 'ei' | 'lin' | 'back' (overshoot)
              | 'cut' (jump at the next key) | any function 0..1 -> 0..1.   One key = locked-off shot.  Zoom is interpolated geometrically (constant-speed push).
     options  handheld: 0..1   subtle organic drift (default 0: locked shots are rock steady; .4 nervous scene, 1 documentary)
              rot: degrees     constant tilt added to the keys
              shake: [t0, duration, amplitude]   impact shake at scene time t0
              dof: 0 | 2 | 4 | 7   background blur; default automatic (2 from zoom 1.7, 4 from zoom 2.4);  fgBlur: 0 | 1
              near: svg        screen-space foreground on top of the set, under the grade (the shoulder of an over-the-shoulder shot: CAM.near)
              vig: 0..1        vignette (close-ups)          grade: '#rrggbb' | 0   override / remove the scene's colour grade
              view: [x, y, w, h]   render into a part of the screen (split screens; see split)
              free: 1          let the camera leave the painted set (default: the focus is clamped to scene.bounds);  bounds: [x0, y0, x1, y1]

   FRAMING HELPERS -> [focusX, focusY, zoom], spread them into a key.   A character position p = [feetX, feetY, scale = 1, sitting = 0].
     CAM.wide()                 the set as designed                      CAM.full(p, k)     whole body
     CAM.med(p, k)              waist up                                 CAM.cu(p, k)       close-up, the face sits above the subtitle zone
     CAM.ecu(p, k)              eyes                                     CAM.two(a, b, k)   two-shot
     CAM.group([p, p, p], k)    everybody                                CAM.insert(x, y, width, screenY?)   a prop or a hand; width = world units to show
     CAM.ots(near, far, k)      over the shoulder of `near` onto `far`;  pair it with  { near: CAM.near(backViewSvg, side) }  (side -1 = bottom left, 1 = bottom right)
     CAM.frame(x, y, zoom, screenY)   world point (x, y) at screen height screenY       CAM.push(framing, k)   the same framing k times closer
     k (default 1) tightens (> 1) or loosens (< 1) any helper.   CAM.at(t, keys) -> [x, y, zoom, rotation]   CAM.head(p) -> [x, y, scale] of the head centre.

   EXAMPLES
     const L = SET.cafe(c.T, { angle: 'wide', time: 'dusk' }), o = [290, 1640, .9, 1], z = [790, 1640, .9, 1];          // sitting: 4th value 1
     L.add(SET.cafeChair(290) + SET.cafeChair(790) + G(z[0], z[1], z[2], 0, zoe({ sit: 1 }, c)) + G(o[0], o[1], o[2], 0, O3({ sit: 1 }, c)) + SET.cafeTable(c.T));
     shot(c, [[0, ...CAM.wide()], [1.2, ...CAM.two(o, z)], [c.w('smile'), ...CAM.two(o, z), 'eo'], [c.w('smile') + .3, ...CAM.cu(z)]], L)       // wide, drift in, punch in
     shot(c, [[0, ...CAM.ots(o, z)]], SET.cafe(c.T, { angle: 'toStreet' }).add(...), { near: CAM.near(O3({ back: 1 }, c), -1), handheld: .4 })  // over Otis's shoulder
     shot(c, [[0, ...CAM.med(p), 'eio', 0], [c.d, ...CAM.cu(p), 'eio', -7]], L, { handheld: .6, vig: .4 })                                      // slow push with a dutch tilt
     shot(c, [[0, x0, 1000, 1.05, 'lin'], [c.d, x1, 1000, 1.05]], SET.street(c.T, { time: 'dusk' }).add(runner))                                // side-scrolling walk
     shot(c, [[0, ...CAM.insert(...L.at.tank, 420)]], L)                                                                                        // insert of a prop
     split([v => shot(c, keysA, sceneA, { view: v }), v => shot(c, keysB, sceneB, { view: v })], { dir: 'h', k: eo(c.t / .3) })                // split screen

   split(panels, { dir: 'v' side by side | 'h' stacked (any number of panels) | 'diag' (two), k: 0..1 slide-in, gap, col, slant, id }) -> SVG
     each panel is a function view => art (give the view to shot) or a ready SVG string.
   zoom(inner, fx, fy, z, tx, ty)   the old static helper, unchanged.
   Safe zones: interface y 40-190, subtitles y 1290-1520, faces between y 260 and 1250: the CAM helpers frame for that.
   ============================================================================================================ */
// ---------- camera ----------
const CAM = (() => {
  const EASE = { lin: t => t, eo, eio, back, ei: t => t * t * t, cut: t => t < 1 ? 0 : 1 };
  const ez = e => typeof e === 'function' ? e : EASE[e] || eio;
  const key = k => Array.isArray(k) ? { t: k[0], x: k[1], y: k[2], z: k[3], ease: k[4], r: k[5] || 0 } : { r: 0, ...k };
  // camera state [focusX, focusY, zoom, rotation] at scene time t
  const at = (t, keys) => { const ks = keys.map(key); if (t <= ks[0].t) return [ks[0].x, ks[0].y, ks[0].z, ks[0].r];
    for (let i = 0; i < ks.length - 1; i++) { const a = ks[i], b = ks[i + 1]; if (t < b.t) { const q = ez(a.ease)(clamp((t - a.t) / (b.t - a.t))); return [lerp(a.x, b.x, q), lerp(a.y, b.y, q), a.z * Math.pow(b.z / a.z, q), lerp(a.r, b.r, q)]; } }
    const l = ks[ks.length - 1]; return [l.x, l.y, l.z, l.r]; };
  const wob = (t, s) => Math.sin(t + s * 2.1) * .55 + Math.sin(t * 1.73 + s * 5.3 + 1.3) * .3 + Math.sin(t * 2.91 + s * 3.7 + 4.1) * .15;
  // a character position: [feetX, feetY, scale = 1, sitting = 0] -> its head centre and scale
  const head = p => { const s = p[2] || 1; return [p[0], p[1] - (692 - (p[3] ? 96 : 0)) * s, s]; };
  // framing that puts world point (x, y) at screen height sy with zoom z
  const frame = (x, y, z, sy = 960) => [x, y + (960 - sy) / z, z];
  const fr = {
    at, head, frame, wob,
    wide: (x = 540, y = 960, z = 1) => [x, y, z],
    full: (p, k = 1) => { const s = p[2] || 1, z = 1.12 * k / s; return frame(p[0], p[1], z, 1570); },                     // whole body, feet near the bottom
    med: (p, k = 1) => { const h = head(p), z = 1.38 * k / h[2]; return frame(h[0], h[1], z, 640); },                        // waist up
    cu: (p, k = 1) => { const h = head(p), z = 1.95 * k / h[2]; return frame(h[0], h[1], z, 760); },                         // face fills the frame
    ecu: (p, k = 1) => { const h = head(p), z = 3.1 * k / h[2]; return frame(h[0], h[1] + 20 * h[2], z, 800); },             // eyes
    two: (a, b, k = 1) => { const A = head(a), B = head(b), s = (A[2] + B[2]) / 2, z = Math.min(1.75 / s, 900 / (Math.abs(A[0] - B[0]) + 400 * s)) * k; return frame((A[0] + B[0]) / 2, (A[1] + B[1]) / 2, z, 720); },
    group: (ps, k = 1) => { const hs = ps.map(head), xs = hs.map(h => h[0]), ys = hs.map(h => h[1]), s = hs[0][2], x0 = Math.min(...xs), x1 = Math.max(...xs), z = Math.min(1.5 / s, 900 / (x1 - x0 + 400 * s)) * k; return frame((x0 + x1) / 2, (Math.min(...ys) + Math.max(...ys)) / 2, z, 720); },
    // over the shoulder: frames `far`, leaving room on the side where `near` stands (use with { near: CAM.near(svg, side) })
    ots: (near, far, k = 1) => { const F = head(far), side = Math.sign(near[0] - far[0]) || -1, z = 1.5 * k / F[2]; return frame(F[0] + side * 190 / z, F[1], z, 730); },
    insert: (x, y, w = 300, sy = 840) => frame(x, y, 760 / w, sy),                                                          // a prop or a hand, w = width in world units
    push: (f, k) => [f[0], f[1], f[2] * k],
    // the near character of an over-the-shoulder shot: svg drawn at the origin (feet), usually with back: 1. side -1 = bottom left
    near: (svg, side = -1, s = 1.45, y = 1260) => G(540 + side * 500, y + 692 * s, s, side * -3, svg),
  };
  return fr;
})();
// shot(c, keys, world, options): see the reference at the top of this file
const shot = (c, keys, world, o = {}) => {
  let [fx, fy, z, rot] = CAM.at(c.t, keys); rot += o.rot || 0;
  const v = o.view || [0, 0, W, H], vx = v[0] + v[2] / 2, vy = v[1] + v[3] / 2, sc = world && world.isScene ? world : null, f = n => (+n).toFixed(2);
  if (sc && !o.free) { const b = o.bounds || sc.bounds, hw = v[2] / 2 / z, hh = v[3] / 2 / z; fx = b[2] - b[0] > hw * 2 ? clamp(fx, b[0] + hw, b[2] - hw) : (b[0] + b[2]) / 2; fy = b[3] - b[1] > hh * 2 ? clamp(fy, b[1] + hh, b[3] - hh) : (b[1] + b[3]) / 2; }
  let dx = 0, dy = 0; const hh = o.handheld || 0;
  if (hh) { dx += CAM.wob(c.T * .9, 1) * 9 * hh; dy += CAM.wob(c.T * .8, 2) * 7 * hh; rot += CAM.wob(c.T * .55, 3) * .3 * hh; z *= 1 + CAM.wob(c.T * .45, 5) * .006 * hh; }
  if (o.shake) { const q = shake(c.t, o.shake[0], o.shake[1] || .4, o.shake[2] || 18); dx += q[0]; dy += q[1]; }
  const ax = sc ? sc.anchor[0] : 540, ay = sc ? sc.anchor[1] : 960, dof = o.dof == null ? (z >= 2.4 ? 4 : z >= 1.7 ? 2 : 0) : o.dof;
  const tf = p => { const zl = 1 + (z - 1) * (1 + (p - 1) * .6); return `translate(${f(vx + dx * p)} ${f(vy + dy * p)}) rotate(${f(rot)}) scale(${zl.toFixed(4)}) translate(${f(-(ax + (fx - ax) * p))} ${f(-(ay + (fy - ay) * p))})`; };
  if (!sc) return `<g transform="${tf(1)}">${world}</g>` + (o.near || '') + (o.vig ? `<rect x="${v[0]}" y="${v[1]}" width="${v[2]}" height="${v[3]}" fill="url(#vig)" opacity="${o.vig}"/>` : '');
  const grade = o.grade === 0 ? '' : o.grade ? `<rect x="${v[0]}" y="${v[1]}" width="${v[2]}" height="${v[3]}" fill="${o.grade}" style="mix-blend-mode:multiply"/>` : sc.gradeSvg(v[0], v[1], v[2], v[3]);
  let out = `<defs>${sc.defs}</defs>`, run = '', runP = null, runF = 0, graded = false;
  const flush = () => { if (run) out += runF ? `<g filter="url(#sdof${runF})"><g transform="${tf(runP)}">${run}</g></g>` : `<g transform="${tf(runP)}">${run}</g>`; run = ''; };
  for (const l of sc.layers()) { const bl = l.p < 1 && l.id !== 'sky' && dof ? (dof >= 6 ? 7 : dof >= 3 ? 4 : 2) : l.id === 'fg' && (o.fgBlur == null ? z >= 1.25 : o.fgBlur) ? 2 : 0;
    if (l.id === 'glow') { flush(); out += (o.near || '') + grade + `<g transform="${tf(l.p)}" style="mix-blend-mode:screen">${l.svg}</g>`; graded = true; continue; }
    if (l.p !== runP || bl !== runF) { flush(); runP = l.p; runF = bl; } run += l.svg; }
  flush(); if (!graded) out += (o.near || '') + grade;
  return out + (o.vig ? `<rect x="${v[0]}" y="${v[1]}" width="${v[2]}" height="${v[3]}" fill="url(#vig)" opacity="${o.vig}"/>` : '');
};
// split screen: panels are functions view => art (view = [x, y, w, h]); o.dir 'v' side by side | 'h' stacked | 'diag'; o.k 0..1 slides the panels in
const split = (panels, o = {}) => { const n = panels.length, dir = o.dir || (n > 2 ? 'h' : 'v'), gap = o.gap == null ? 14 : o.gap, k = o.k == null ? 1 : clamp(o.k), col = o.col || '#fff'; let s = '', lines = '';
  panels.forEach((fn, i) => { let v, clip, off = [0, 0];
    if (dir === 'h') { const h = H / n; v = [0, i * h, W, h]; clip = `<rect x="0" y="${i * h}" width="${W}" height="${h}"/>`; off = [(i % 2 ? 1 : -1) * (1 - k) * W, 0]; if (i) lines += `M0,${i * h} H${W} `; }
    else if (dir === 'v') { const w = W / n; v = [i * w, 0, w, H]; clip = `<rect x="${i * w}" y="0" width="${w}" height="${H}"/>`; off = [0, (i % 2 ? 1 : -1) * (1 - k) * H]; if (i) lines += `M${i * w},0 V${H} `; }
    else { const sl = o.slant == null ? 110 : o.slant; v = i ? [W / 2 - 40, 0, W / 2 + 40, H] : [0, 0, W / 2 + 40, H]; clip = i ? `<path d="M${W / 2 + sl},0 H${W} V${H} H${W / 2 - sl}Z"/>` : `<path d="M0,0 H${W / 2 + sl} L${W / 2 - sl},${H} H0Z"/>`; off = [(i ? 1 : -1) * (1 - k) * W * .6, 0]; if (i) lines += `M${W / 2 + sl},0 L${W / 2 - sl},${H} `; }
    const id = 'spl' + dir + n + i + (o.id || '');
    s += `<clipPath id="${id}">${clip}</clipPath><g transform="translate(${off[0].toFixed(1)} ${off[1].toFixed(1)})"><g clip-path="url(#${id})">${typeof fn === 'function' ? fn(v) : fn}</g></g>`; });
  return s + (k > .98 && gap ? `<path d="${lines}" stroke="${S}" stroke-width="${gap + 10}" fill="none"/><path d="${lines}" stroke="${col}" stroke-width="${gap - 6}" fill="none"/>` : ''); };
const zoom = (inner, fx, fy, z, tx = 540, ty = 900) => G(tx - fx * z, ty - fy * z, z, 0, inner);
const arrow = (x, y, s, r, col = '#ffd23f') => G(x, y, s, r, P('M-110,-22 h120 v-40 l100,62 l-100,62 v-40 h-120Z', col, 8));
const ring = (x, y, r, col, k) => k <= 0 ? '' : G(x, y, k, 0, `<circle r="${r}" fill="none" stroke="${S}" stroke-width="22"/><circle r="${r}" fill="none" stroke="${col}" stroke-width="12"/>`);
const controller = R(-150, -34, 190, 80, 30, '#2c2a3a', 7) + C(-110, 4, 14, '#ff5d5d', 0) + C(-10, 4, 14, '#7fd8ff', 0);
const bigFly = (x, y, s, t, o = {}) => G(x, y, s, 0, fly(0, 0, 1, o.still ? 0 : t) + (o.case ? G(16, 20, 1, Math.sin(t * 7) * 8, R(-10, 0, 22, 16, 3, '#b3312e', 2.5) + L('M-4,0 q5,-7 10,0', S, 2.5)) : '') + (o.hat ? P('M-12,-14 h24 l-4,-9 h-16Z', '#2c2a3a', 2) : ''));
const confetti = (T0, n = 40) => { let s = ''; const cols = ['#ffd23f', '#ff5d5d', '#7fd8ff', '#9be564', '#ff8fc7']; for (let i = 0; i < n; i++) { const k = (T0 * (.25 + rnd(i) * .2) + rnd(i + 11)) % 1, x = rnd(i + 3) * 1080 + Math.sin(T0 * 2 + i) * 30, y = k * 2100 - 100; s += `<rect x="${x}" y="${y}" width="26" height="40" rx="5" fill="${cols[i % 5]}" stroke="${S}" stroke-width="4" transform="rotate(${T0 * 200 + i * 40} ${x} ${y})"/>`; } return s; };
// "DAY 2 | YOU VOTED [HAIR]" chip that slides in under the top bar, stays a moment and leaves
const dayBadge = (c, day, word, col, t0 = .15, hold = 2.8) => recapChip(c, { day, word, col, t0, hold });   // old name: the chip lives in engine/ui.js
// close-up of an open mouth; cols = colour of each top tooth, hl = which one is being pointed at
const mouthClose = (c, cols, hl, pc = -1) => { let s = `<rect width="${W}" height="${H}" fill="#f3c7a1"/>` + P('M90,560 Q540,380 990,560 Q1040,1000 540,1330 Q40,1000 90,560Z', '#5b1d2a', 12) + E(540, 1110, 260, 150 + Math.sin(c.T * 5) * 8, '#ff7a8a', 9) + L('M540,1000 V1200', '#e05a70', 9);
  cols.forEach((col, i) => { const x = 215 + i * 130, y = 560 - Math.sin(i / 5 * 3.14) * 70, on = i === hl; s += G(x + 60, y, on ? 1.12 + Math.sin(c.T * 10) * .03 : 1, (i - 2.5) * -3, i === pc ? popcorn(0, 80, 1.5, Math.sin(c.T * 9) * 5) : R(-56, 0, 112, 170, 28, col, 9) + L('M-30,26 v60', 'rgba(255,255,255,.5)', 10)); });
  return s + L('M90,560 Q540,380 990,560', S, 12); };
const gunF = f => G(0, 0, 1, 0, R(-60, -70, 300, 120, 30, '#f2a33a', 8) + R(220, -40, 190, 56, 12, '#cfd3e6', 8) + R(400, -60, 50, 96, 10, '#2c2a3a', 7) + R(-30, 40, 80, 150, 20, '#2c2a3a', 8) + L('M10,190 q0,160 -200,220', S, 30) + L('M10,190 q0,160 -200,220', '#3d8c86', 18) + G(90, 0, [f, 1], 0, T('MAX', 0, 12, 60, S, { sw: 0 })));
const gun = gunF(1), gunL = G(0, 0, [-1, 1], 0, gunF(-1));
// ---------- Day 4 (FLY won): the tenant, promoted ----------
// tenantFly(x, y, s, t, o): the same fly as lib fly() (same shapes and colours), with what the lease gave her. About 40 x 30 units at s = 1.
//   o.shades 0..1  sunglasses (1 = on, .5 = slid down her nose: the red eyes glare over them, 0 = none)      o.ear: 1  earpiece with a coiled wire
//   o.arms 'cross' | 'hips' | 'salute' | 'out' (one leg held out for payment) | 'reins' (both forelegs up)     o.stand: 1  feet down, wings folded
//   o.still: 1 no hover wobble     o.rot  degrees added     o.case: 1 suitcase     o.sq  squash (landing)
const tenantFly = (x, y, s, t, o = {}) => { const st = o.stand, wob = o.still || st ? 0 : Math.sin(t * 9) * 16, fl = st ? 0 : Math.sin(t * 60) * 25, wa = st ? 62 : 30, k = o.shades == null ? 1 : o.shades, sq = o.sq || 0;
  const arms = { cross: 'M-11,3 q11,8 22,1 M-11,7 q11,-6 22,-3', hips: 'M-12,2 l-6,4 l6,4 M12,2 l6,4 l-6,4', salute: 'M-12,3 l-5,6 M11,1 l6,-9 l-4,-3', out: 'M-12,3 l-5,6 M12,3 l11,1', reins: 'M-10,1 l-7,-12 M10,1 l7,-12' }[o.arms];
  return G(x, y, [s * (1 + sq * .25), s * (1 - sq * .3)], wob + (o.rot || 0),
    E(-10, -10, 13, 8, '#dff4ff', 3, `transform="rotate(${(-wa + fl).toFixed(1)} -10 -10)"`) + E(10, -10, 13, 8, '#dff4ff', 3, `transform="rotate(${(wa - fl).toFixed(1)} 10 -10)"`)
    + (st ? L('M-5,8 v8 M5,8 v8', S, 2.4) + L('M-8,16 h5 M3,16 h5', S, 2.4) : '') + (o.case ? G(16, 20, 1, Math.sin(t * 7) * 8, R(-10, 0, 22, 16, 3, '#b3312e', 2.5) + L('M-4,0 q5,-7 10,0', S, 2.5)) : '')
    + E(0, 0, 13, 10, '#2b2b3a', 4) + C(-5, -2, 2.6, '#ff5d5d', 0) + C(5, -2, 2.6, '#ff5d5d', 0) + (arms ? L(arms, S, 2.6) : '')
    + (k > 0 ? G(0, -2 + (1 - k) * 9, 1, 0, P('M-13,-4.5 h11.5 l-1,6 q-4.8,3.2 -9.5,0Z', '#15131f', 1.8) + P('M13,-4.5 h-11.5 l1,6 q4.8,3.2 9.5,0Z', '#15131f', 1.8) + L('M-1.5,-3.4 h3', S, 1.8) + L('M-10.5,-2.6 l2.6,2.6 M4,-2.6 l2.6,2.6', 'rgba(255,255,255,.8)', 1.3)) : '')
    + (o.ear ? L('M12,-3 q6,1 4,7 q-3,3 0,6 q3,2 0,5', '#fff', 1.3) + C(12.5, -3, 1.8, '#fff', 0) : '')); };
// the lease: a tiny scroll that unrolls. Origin = the middle of the top roll, about 130 wide; len = how far it has unrolled (units).
//   o.sign 0..1 (Otis's X being drawn), o.paw 0..1 (Mister Biscuit's witness print), o.wave: seconds (the paper ripples while it runs out)
const leaseScroll = (len = 260, o = {}) => { const w = 130, n = Math.max(2, Math.round(len / 60)), wv = o.wave || 0; let d = `M${-w / 2},0`, d2 = '';
  for (let i = 1; i <= n; i++) { const y = len * i / n, dx = Math.sin(i * 1.7 + wv * 9) * (len > 320 ? 7 : 2); d += ` L${(-w / 2 + dx).toFixed(1)},${y.toFixed(1)}`; d2 = ` L${(w / 2 + dx).toFixed(1)},${y.toFixed(1)}` + d2; }
  const sg = clamp(o.sign || 0), pw = clamp(o.paw || 0), line = (y, a, b) => y < len - 14 ? `M${a},${y} H${b} ` : '';
  return P(d + d2 + ` L${w / 2},0Z`, '#fffdf2', 5) + (len > 40 ? T('LEASE', 0, 44, 30, '#1b1630', { font: 'fun', sw: 0 }) : '')
    + L(line(62, -46, 46) + line(124, -14, 46) + line(140, -14, 34) + line(186, -14, 46) + line(202, -14, 30) + line(232, -50, 50), '#9a94b3', 4)
    + (len > 150 ? G(-36, 130, 1, 0, R(-17, -19, 34, 38, 5, '#dff4ff', 3) + C(0, 2, 10, '#7fd8ff', 3) + L('M-22,-24 L22,24 M22,-24 L-22,24', '#e0352f', 5)) : '')
    + (len > 212 ? G(-36, 194, 1, 0, sunglasses(0, 0, .15)) : '')
    + (len > 290 ? L('M-50,276 H0 M10,276 H52', S, 3) + T('X', -46, 270, 16, '#9a94b3', { sw: 0 }) : '')
    + (sg > 0 && len > 290 ? `<path d="M-34,270 q8,-22 14,-4 q6,16 14,-8 q4,-10 10,8" fill="none" stroke="#27408b" stroke-width="4" stroke-linecap="round" pathLength="100" stroke-dasharray="${(sg * 100).toFixed(0)} 100"/>` : '')
    + (pw > 0 && len > 290 ? G(32, 258, .5 + .5 * pw, -14, [[-14, -16], [0, -24], [14, -16]].map(q => E(q[0], q[1], 6, 8, '#7e4a9e', 0)).join('') + E(0, 0, 16, 13, '#7e4a9e', 0), Math.min(1, pw * 1.4)) : '')
    + (len > 40 ? E(0, len, w / 2 + 4, 9, '#efe6c8', 5) : '') + R(-w / 2 - 12, -11, w + 24, 22, 11, '#efe6c8', 5) + C(-w / 2 - 12, 0, 8, '#c98b4a', 4) + C(w / 2 + 12, 0, 8, '#c98b4a', 4); };
// ---------- Day 5 (GYM won): gym gear, the trainer, the weapon ----------
// Otis keeps the hoodie (same stain, the tenant on his shoulder) and adds a red sweatband. Permanent from Day 5 on.
const sweatband = P('M-137,-797 Q0,-852 137,-797 L146,-752 Q0,-806 -146,-752Z', '#e0352f', 6) + L('M-136,-776 Q0,-830 136,-776', '#fff', 7) + P('M138,-790 q34,6 44,36 l-22,6 q-8,-16 -24,-18Z', '#e0352f', 5);
const O5 = (o, t) => otis(RIG.merge({ hair: 'cut', flies: 0, teeth: '#ffffff', stink: 0, headExtra: sweatband }, o), t);
// Chad as trainer: the whistle on its cord over the tank top. whistleMouth = the same whistle between his lips (headExtra while he blows)
const chadWhistle = L('M-52,-520 Q-30,-430 0,-404 Q30,-430 52,-520', '#ffd23f', 7) + G(0, -396, 1, 0, R(-26, -14, 46, 30, 10, '#cfd3e6', 5) + C(16, 1, 15, '#cfd3e6', 5) + R(-8, -8, 14, 9, 3, S, 0));
const whistleMouth = G(0, -622, 1.25, 0, R(-22, -12, 44, 26, 9, '#cfd3e6', 5) + C(20, 8, 15, '#cfd3e6', 5) + R(-8, -6, 14, 8, 3, S, 0));
const CHAD5 = { ...CHAD, bodyExtra: chadWhistle };
// swatter(col, bend): fly swatter, origin at the grip, the head 330 units up. bend (-1..1) flexes the wire handle while it swings.
const swatter = (col = '#ff5d5d', bend = 0) => L(`M0,34 V0 Q${(bend * 70).toFixed(1)},-120 ${(bend * 40).toFixed(1)},-250`, S, 18) + L(`M0,34 V0 Q${(bend * 70).toFixed(1)},-120 ${(bend * 40).toFixed(1)},-250`, '#cfd3e6', 8) + L('M0,36 V-14', S, 30) + L('M0,36 V-14', '#2c2a3a', 20)
  + G(bend * 40, -250, 1, bend * 18, R(-62, -150, 124, 156, 22, col, 7) + L('M-36,-144 V0 M-12,-144 V0 M12,-144 V0 M36,-144 V0 M-56,-112 H56 M-56,-76 H56 M-56,-40 H56', 'rgba(27,22,48,.45)', 5) + L('M-40,-130 q20,-10 44,-4', 'rgba(255,255,255,.5)', 7));
// barbell(len, plates, bendK): a bar centred on the origin; plates = [[radius, colour], ...] from the inside out (none = the empty bar)
const barbell = (len = 760, plates = [], sag = 0) => { const h = len / 2, d = `M${-h},0 Q0,${(sag * 2).toFixed(1)} ${h},0`; let s = L(d, S, 30) + L(d, '#cfd3e6', 16) + L(`M${-h + 30},-3 H${h - 30}`, 'rgba(255,255,255,.55)', 4);
  s += [-1, 1].map(m => R(m * (h - 150) - 9, -26, 18, 52, 5, '#8a8fb0', 6) + plates.map((p, i) => R(m * (h - 124 + i * 34) - (m < 0 ? 30 : 0), -p[0], 30, p[0] * 2, 8, p[1], 7)).join('')).join(''); return s; };
// ---------- Day 6 (YOGA won): hot yoga, the arms still locked up ----------
// Same hoodie (never washed), same stain, the red sweatband, the tenant. O6 = the Day 6 look; O6up = the same with both arms locked straight up
// (Day 5's lock-out: the gag of the first half of Day 6). Pass armL / armR to O6up to override one arm; the default hands are open.
const STUCK = [232, -706, 232, -936];
const O6 = (o, t) => O5(o, t);
const O6up = (o, t) => O5(RIG.merge({ armL: STUCK, armR: STUCK, handL: 'open', handR: 'open' }, o), t);
// what is under the hoodie: a white vest (merge it into the parameters: O6({ ...UNDERSHIRT, ... }))
const UNDERSHIRT = { top: '#f4f1e8', tank: 1, hood: null, pocket: null, stain: 0 };
// hoodieProp(o): THE hoodie on its own, laid flat, origin at its middle (about 600 x 480). o: { col, cook: 0..1 (the stain bubbles), wet: 0..1 (darker, dripping), t }
const hoodieProp = (o = {}) => { const wet = o.wet || 0, col = wet ? '#5f8f45' : '#7fae5a', hood = wet ? '#4f7f3a' : '#6a9a48', t = o.t || 0, ck = o.cook || 0;
  return P('M-150,-170 Q-210,-70 -300,60 L-246,112 Q-184,30 -150,-24 L-150,206 Q0,230 150,206 L150,-24 Q184,30 246,112 L300,60 Q210,-70 150,-170 Q0,-196 -150,-170Z', col, 7)
    + P('M-104,-176 Q-116,-262 0,-272 Q116,-262 104,-176 Q0,-146 -104,-176Z', hood, 7) + L('M-30,-160 q-6,40 -2,90 M30,-160 q6,40 2,90', '#fff', 7)
    + P('M-80,40 Q0,24 80,40 L94,124 Q0,144 -94,124Z', hood, 6)
    + G(30, -64, 1, 0, P('M0,-40 q26,-20 46,2 q30,6 18,36 q8,30 -24,30 q-22,22 -42,0 q-30,-6 -18,-34 q-8,-24 20,-34Z', '#d9632b', 5) + C(22, -4, 12, '#a8321f', 0) + C(42, 20, 6, '#f3d36b', 0) + C(6, 14, 5, '#f3d36b', 0)
      + (ck > 0 ? [0, 1, 2, 3].map(i => { const k = (t * 1.6 + i * .27) % 1; return C(8 + i * 14 + Math.sin(i * 3) * 10, 10 - i * 6, 4 + 10 * Math.sin(k * Math.PI) * ck, '#f3d36b', 3); }).join('') : ''))
    + (wet ? [0, 1, 2].map(i => { const k = (t * .9 + i * .33) % 1; return P('M0,-12 Q10,2 7,8 Q0,15 -7,8 Q-10,2 0,-12Z', '#8fdcff', 3, `transform="translate(${-90 + i * 90} ${214 + k * 120})" opacity="${(1 - k).toFixed(2)}"`); }).join('') : ''); };
// bigWasher(t, o): front-loading washing machine (the SUDS laundromat), origin at the middle of its base (about 440 x 560).
//   o: { spin: radians of the drum, inner: svg drawn inside the porthole (origin at its centre, it turns with the drum), water: 0..1, door: 0..1 open, suds: 0..1 }
const bigWasher = (t, o = {}) => { const sp = o.spin || 0, wl = o.water || 0, sd = o.suds || 0, dr = o.door || 0;
  let s = `<ellipse cx="0" cy="6" rx="230" ry="22" fill="#0b0a1a" opacity=".25"/>` + R(-220, -560, 440, 560, 26, '#f4f6fb', 8) + R(-220, -560, 440, 110, 26, '#dfe4ef', 8) + C(140, -505, 30, '#cfd3e6', 6) + L(`M140,-505 l${(Math.cos(sp * .2) * 20).toFixed(1)},${(Math.sin(sp * .2) * 20).toFixed(1)}`, S, 6)
    + R(-190, -530, 160, 50, 10, '#15131f', 5) + T('SUDS', -110, -492, 34, '#7fd8ff', { font: 'fun', sw: 0 }) + C(60, -505, 12, Math.sin(t * 6) > 0 ? '#9be564' : '#3a7a3a', 4);
  s += `<clipPath id="wsh"><circle cx="0" cy="-230" r="146"/></clipPath>` + C(0, -230, 176, '#cfd3e6', 9) + C(0, -230, 150, '#2b3a7a', 6) + `<g clip-path="url(#wsh)">`
    + (wl > 0 ? `<path d="M-160,${(-230 + 150 - wl * 230).toFixed(1)} q40,${(Math.sin(t * 5) * 14).toFixed(1)} 80,0 t80,0 t80,0 t80,0 V-60 H-160Z" fill="#7fd8ff" opacity=".75"/>` : '')
    + G(0, -230, 1, sp * 180 / Math.PI, o.inner || '') + (sd > 0 ? Array.from({ length: 9 }, (_, i) => C(-110 + (i % 5) * 55 + Math.sin(t * 3 + i) * 10, -300 + Math.floor(i / 5) * 70 + Math.cos(t * 4 + i) * 8, (16 + (i % 3) * 8) * sd, '#fff', 4)).join('') : '') + '</g>'
    + L('M-90,-330 q40,-30 90,-30', 'rgba(255,255,255,.5)', 14);
  if (dr > 0) s += G(-150, -230, [1 - dr * .85, 1], 0, G(150, 0, 1, 0, C(0, 0, 176, 'none', 12, 'stroke="#9aa0b8"') + C(0, 0, 150, '#bfe6f5', 6, 'fill-opacity=".45"')));
  return s; };
// binFire(t, k): a metal bin with a fire in it, origin at the middle of its base (about 260 x 300, the flames up to 330 more). k 0..1 = size of the fire
const binFire = (t, k = 1) => { let fl = '';
  for (let i = 0; i < 5; i++) { const h = (150 + 110 * Math.abs(Math.sin(t * (7 + i) + i * 2))) * k, x = -96 + i * 48, w = 50 + (i % 2) * 14, sw = Math.sin(t * 9 + i * 1.7) * 18 * k;
    fl += P(`M${x - w / 2},-290 Q${(x - w * .6 + sw).toFixed(1)},${(-290 - h * .55).toFixed(1)} ${(x + sw * 1.4).toFixed(1)},${(-290 - h).toFixed(1)} Q${(x + w * .6 + sw).toFixed(1)},${(-290 - h * .55).toFixed(1)} ${x + w / 2},-290Z`, i % 2 ? '#ff9f1c' : '#ff5d2a', 5)
      + P(`M${x - w / 4},-290 Q${(x + sw * .7).toFixed(1)},${(-290 - h * .5).toFixed(1)} ${x + w / 4},-290Z`, '#ffe680', 0); }
  const smoke = [0, 1, 2].map(i => { const q = (t * .45 + i / 3) % 1; return C((Math.sin(t + i * 2) * 40 + i * 30 - 30).toFixed(1), (-420 - q * 380 * k).toFixed(1), (30 + q * 60) * k, '#5b5870', 0, `opacity="${(.45 * Math.sin(q * Math.PI)).toFixed(2)}"`); }).join('');
  return smoke + `<ellipse cx="0" cy="6" rx="150" ry="18" fill="#0b0a1a" opacity=".3"/>` + (k > 0 ? fl : '') + P('M-130,-290 L-110,0 H110 L130,-290Z', '#9aa0b8', 8) + L('M-120,-200 H120 M-115,-100 H115', '#7d8298', 7) + R(-142, -306, 284, 30, 12, '#b9bed0', 7); };
