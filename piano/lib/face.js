// Expressive face rig that can be stuck on ANYTHING (a head, a croqueta, a traffic light, a dog): eyes with upper and lower lids and moving
// pupils, independent brows, a parametric mouth (smile, laugh with teeth and tongue, "O", gritted teeth, wavy), blush, tears, sweat,
// anger vein, heart and spiral eyes. Immediate mode and PURE: every frame call f.set(...) and then the modifiers (look, talk, anim, tweak);
// nothing accumulates between frames, so the renderer can jump to any time.
//   const f = makeFace(head, {pos: [0, 0.38, 0.38], R: 0.4, iris: 0x3a7ed8, lid: 0xf3c6a0, brow: 0x2a2220});
//   f.set('fear', k); f.look(0.4, -0.2); f.talk(open); f.anim(t);        // set(a, k = 1, b = 'neutral') blends b -> a
// Units: s = 1 fits a head of radius ~0.4 (eyes 0.105, half gap 0.15, mouth 0.19 below the eye line). `pos` is the point between the eyes
// ON the surface, `R` the curvature radius of that surface (0 = flat panel; [Rx, Ry] for a cylinder, e.g. [0.42, 0] = round sideways, straight vertically). `lid` must be the colour of the surface around the eyes.
import {THREE, M, clamp, lerp} from '/lib/lib.js';

const Z = {lidU: .1, lidL: 0, slant: 0, eyeS: 1, pup: 1, lookX: 0, lookY: 0, browY: 0, browR: 0, browA: 0, mW: 1, mOpen: 0, mCurve: .35, mUp: .25,
  teeth: 0, teethLo: 0, tongue: 0, mWavy: 0, mX: 0, mTilt: 0, blush: 0, tears: 0, sweat: 0, vein: 0, heart: 0, spiral: 0};
const E = o => ({...Z, ...o});
export const EXPRESSIONS = {
  neutral: E({}),
  joy: E({lidL: .5, browY: .45, mCurve: 1, mW: 1.15, blush: .5}),
  laugh: E({lidU: .2, lidL: .78, browY: .7, mCurve: 1, mW: 1.25, mOpen: 1, mUp: .08, teeth: .5, tongue: .7, blush: .4}),
  fear: E({lidU: 0, eyeS: 1.14, pup: .6, browY: .8, browR: -.55, mOpen: .4, mW: .7, mCurve: -.35, mWavy: .5, teeth: .6, teethLo: .6, sweat: .7}),
  panic: E({lidU: 0, eyeS: 1.26, pup: .42, browY: 1.1, browR: -.7, mOpen: 1.15, mW: .9, mCurve: -.25, mUp: .45, teeth: .3, tongue: .6, sweat: 1}),
  surprise: E({lidU: 0, eyeS: 1.18, pup: .8, browY: 1.1, mOpen: .8, mW: .42, mUp: .5, mCurve: 0}),
  anger: E({lidU: .32, slant: .7, browY: -.55, browR: .7, mCurve: -.8, mW: .8}),
  rage: E({lidU: .26, slant: .9, eyeS: 1.06, pup: .7, browY: -.6, browR: .9, mOpen: .75, mW: 1.1, mCurve: -.45, mUp: .4, teeth: 1, teethLo: 1, vein: 1}),
  sad: E({lidU: .38, slant: -.7, browY: .3, browR: -.7, mCurve: -.9, mW: .7, lookY: -.35}),
  cry: E({lidU: .86, lidL: .55, slant: -.8, browY: .35, browR: -.8, mOpen: .85, mW: .95, mCurve: -.7, mUp: .3, tongue: .6, tears: 1}),
  smug: E({lidU: .46, browA: .55, browY: .1, mCurve: .8, mX: .32, mTilt: .28, mW: .78, lookX: .45}),
  disgust: E({lidU: .42, lidL: .42, slant: .3, browY: -.3, browR: .3, browA: .4, mCurve: -.6, mOpen: .4, mW: .72, mUp: .2, tongue: 1}),
  sleepy: E({lidU: .74, browY: -.1, mOpen: .28, mW: .34, mUp: .5, mCurve: 0}),
  love: E({heart: 1, lidU: 0, browY: .6, mCurve: 1, mOpen: .4, mUp: .08, mW: 1.05, blush: 1}),
  dizzy: E({spiral: 1, lidU: 0, browY: .25, browR: -.35, mWavy: 1, mCurve: 0, mW: .95}),
  suspicious: E({lidU: .5, lidL: .3, browY: -.3, browA: .7, mCurve: -.15, mW: .5, lookX: .65, mX: -.2}),
  embarrassed: E({lidU: .22, browY: .45, browR: -.45, mCurve: .3, mWavy: .8, mW: .8, blush: 1, sweat: .6, lookX: -.45, lookY: -.25}),
  determined: E({lidU: .3, slant: .5, browY: -.38, browR: .5, mCurve: .4, mW: .82, mX: .15}),
  evil: E({lidU: .36, slant: .8, browY: -.4, browR: .8, mCurve: 1, mW: 1.2, mOpen: .55, mUp: .08, teeth: .9}),
  whistle: E({lidU: .2, browY: .5, mOpen: .45, mW: .24, mUp: .5, mCurve: 0, lookX: .5, lookY: .4}),
  dead: E({lidU: 1, lidL: .2, browY: .2, browR: -.3, mOpen: .5, mW: .5, mUp: .4, mCurve: -.2, tongue: 1}),
};

const basic = c => new THREE.MeshBasicMaterial({color: c, side: THREE.DoubleSide});
function strip(n, mat, z, parent) { // quad strip with 2 * (n + 1) vertices that is rewritten every frame
  const g = new THREE.BufferGeometry(), pos = new Float32Array((n + 1) * 6), idx = [];
  for (let i = 0; i < n; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(idx);
  const nor = new Float32Array((n + 1) * 6); for (let i = 2; i < nor.length; i += 3) nor[i] = 1; g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  const m = new THREE.Mesh(g, mat); m.position.z = z; m.frustumCulled = false; parent.add(m); return {m, pos, g};
}

export function makeFace(parent, o = {}) {
  const s = o.s ?? 1, RR = Array.isArray(o.R) ? o.R : [o.R ?? 0, o.R ?? 0], Rx = RR[0] / s, Ry = RR[1] / s, e = o.eye ?? 0.105, gap = o.gap ?? 0.15, eH = o.eyeH ?? 1.08;
  const mouthY = o.mouthY ?? -0.2, mw = o.mouthW ?? 0.13, lidC = o.lid ?? 0xf3c6a0, browC = o.brow ?? 0x2a2220;
  const g = new THREE.Group(); parent.add(g); g.position.set(...(o.pos ?? [0, 0, 0])); g.scale.setScalar(s);
  const add = (geo, mat, p, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); p.add(m); return m; };
  const place = (grp, x, y, lift = 0) => { // sit a group on the surface at face coords (x, y), facing along the normal
    const zx = Rx > 0 ? Math.sqrt(Math.max(Rx * Rx - x * x, 0.0001)) - Rx : 0, zy = Ry > 0 ? Math.sqrt(Math.max(Ry * Ry - y * y, 0.0001)) - Ry : 0;
    grp.position.set(x, y, zx + zy); grp.rotation.set(Ry > 0 ? -Math.asin(clamp(y / Ry, -1, 1)) : 0, Rx > 0 ? Math.asin(clamp(x / Rx, -1, 1)) : 0, 0); grp.translateZ(lift); return grp; };
  const white = M(0xffffff, {e: 0xffffff, ei: .22}), dark = M(0x15151a), lashM = M(o.lash ?? 0x1a1418), irisM = M(o.iris ?? 0x3a7ed8), lidM = M(lidC), hi = M(0xffffff, {e: 0xffffff, ei: 1.2});
  const heartG = (() => { const sh = new THREE.Shape(); sh.moveTo(0, -0.9); sh.bezierCurveTo(-1.5, 0.1, -0.75, 1.15, 0, 0.45); sh.bezierCurveTo(0.75, 1.15, 1.5, 0.1, 0, -0.9); return new THREE.ShapeGeometry(sh, 10); })();
  const spiralG = (() => { const pts = []; for (let i = 0; i <= 60; i++) { const a = i / 60 * Math.PI * 5; pts.push(new THREE.Vector3(Math.cos(a) * a * 0.062, Math.sin(a) * a * 0.062, 0)); } return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, 0.075, 5); })();
  // ---------- eyes
  const eyes = [-1, 1].map(sd => { const eg = place(new THREE.Group(), sd * gap, 0); g.add(eg);
    add(new THREE.SphereGeometry(e, 26, 18), white, eg).scale.set(0.9, eH, 0.5);
    const ball = new THREE.Group(); eg.add(ball);
    const iris = add(new THREE.SphereGeometry(e * 0.65, 20, 14), irisM, ball, 0, 0, e * 0.3); iris.scale.z = 0.4;
    const pup = add(new THREE.SphereGeometry(e * 0.38, 16, 12), dark, ball, 0, 0, e * 0.46); pup.scale.z = 0.3;
    const h1 = add(new THREE.SphereGeometry(e * 0.17, 8, 6), hi, ball, e * 0.24, e * 0.28, e * 0.54), h2 = add(new THREE.SphereGeometry(e * 0.085, 6, 6), hi, ball, -e * 0.19, -e * 0.24, e * 0.56); h1.scale.z = 0.3; h2.scale.z = 0.3;
    const heart = add(heartG, basic(0xff3d6e), eg, 0, 0, e * 0.56); const spiral = add(spiralG, basic(0x15151a), eg, 0, 0, e * 0.53);
    const lids = new THREE.Group(); eg.add(lids); lids.scale.set(0.9 * 1.07, eH * 1.07, 0.5 * 1.3);
    const slantG = new THREE.Group(); lids.add(slantG);
    const up = add(new THREE.SphereGeometry(e, 26, 12, 0, Math.PI * 2, 0, Math.PI / 2), lidM, slantG);
    const lo = add(new THREE.SphereGeometry(e, 26, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), lidM, lids);
    const lash = add(new THREE.TorusGeometry(e * 1.005, e * (o.lashes ? 0.06 : 0.042), 6, 30, Math.PI), lashM, up); lash.rotation.x = Math.PI / 2; // dark line on the rim of the upper lid
    if (o.lashes) [-0.5, 0, 0.5].forEach(a => { const l = add(new THREE.CapsuleGeometry(e * 0.035, e * 0.3, 3, 6), dark, up, Math.sin(a + sd * 0.5) * e * 0.8, e * 0.12, Math.cos(a + sd * 0.5) * e * 0.98); l.rotation.set(Math.PI / 2 - 0.5, 0, -(a + sd * 0.5) * 0.9); });
    return {eg, ball, iris, pup, h1, h2, heart, spiral, slantG, up, lo, sd}; });
  // ---------- brows
  const browM = M(browC), bw = o.browW ?? 0.027;
  const brows = [-1, 1].map(sd => { const bg = new THREE.Group(); g.add(bg); const b = add(new THREE.CapsuleGeometry(bw, e * 1.15, 4, 10), browM, bg); b.rotation.z = Math.PI / 2; b.scale.z = 0.6; return {bg, sd}; });
  // ---------- nose, cheeks
  if (o.nose !== undefined && o.nose !== null) { const ng = place(new THREE.Group(), 0, o.noseY ?? -0.085, 0); g.add(ng); add(new THREE.SphereGeometry(o.noseR ?? 0.045, 14, 10), M(o.nose), ng); }
  const cheekM = M(o.cheek ?? 0xff7f8f);
  const cheeks = [-1, 1].map(sd => { const cg = place(new THREE.Group(), sd * (gap + e * 0.95), -e * 1.25, 0.002); g.add(cg); const c = add(new THREE.SphereGeometry(e * 0.6, 14, 10), cheekM, cg); return {c}; });
  // ---------- mouth (strips rewritten every frame)
  const N = 22, mg = place(new THREE.Group(), 0, mouthY, o.lift ?? 0.014); g.add(mg); if (o.mouthTilt) mg.rotateX(o.mouthTilt); const mIn = new THREE.Group(); mg.add(mIn); // mouthTilt (rad): lean the mouth to a surface that faces down
  const cav = strip(N, basic(o.mouth ?? 0x3a0d16), 0, mIn), tng = strip(N, basic(0xf06a80), 0.0025, mIn), toothM = () => { const m = M(0xffffff, {e: 0xffffff, ei: .6}); m.side = THREE.DoubleSide; return m; }, tU = strip(N, toothM(), 0.005, mIn), tL = strip(N, toothM(), 0.005, mIn);
  // ---------- extras
  const tearM = M(0x58c7ff, {e: 0x2aa0ff, ei: .35}), dropG = new THREE.SphereGeometry(e * 0.3, 10, 8);
  const tears = eyes.map(ey => [0, 1].map(() => { const d = add(dropG, tearM, g); d.scale.set(0.8, 1.35, 0.6); return d; }));
  const sweat = [0, 1].map(() => { const d = add(dropG, tearM, g); d.scale.set(0.9, 1.5, 0.6); return d; });
  const veinG = place(new THREE.Group(), -(gap + e * 0.75), e * eH + 0.14, 0.02); g.add(veinG);
  [0, 1, 2, 3].forEach(i => { const a = i * Math.PI / 2 + 0.4, v = add(new THREE.CapsuleGeometry(0.014, 0.05, 3, 6), basic(0xff2a3a), veinG, Math.cos(a) * 0.045, Math.sin(a) * 0.045, 0); v.rotation.z = a + 0.9; });

  const P = {...Z}; let T = 0;
  function apply() {
    eyes.forEach(ey => { const {sd} = ey; ey.eg.scale.setScalar(P.eyeS);
      const lx = clamp(P.lookX, -1, 1), ly = clamp(P.lookY, -1, 1); ey.ball.position.set(lx * e * 0.36, ly * e * 0.4, -(lx * lx + ly * ly) * e * 0.07);
      const sp = clamp(P.spiral), ht = clamp(P.heart), eyeOn = 1 - Math.max(sp, ht);
      ey.ball.scale.setScalar(Math.max(eyeOn, 0.001)); ey.pup.scale.set(P.pup, P.pup, 0.3); ey.iris.scale.set(lerp(1, 0.86, clamp(1 - P.pup)), lerp(1, 0.86, clamp(1 - P.pup)), 0.4);
      ey.heart.scale.setScalar(Math.max(ht * e * 0.62 * (1 + 0.1 * Math.sin(T * 9)), 0.0001)); ey.spiral.scale.setScalar(Math.max(sp * e * 0.78, 0.0001)); ey.spiral.rotation.z = -T * 7 * sd;
      ey.up.rotation.x = lerp(-1.32, 1.5, clamp(P.lidU)); ey.lo.rotation.x = lerp(1.32, -0.62, clamp(P.lidL)); ey.slantG.rotation.z = -sd * P.slant * 0.42; });
    brows.forEach(({bg, sd}) => { const y = e * eH + 0.05 + (P.browY + (sd < 0 ? P.browA : -P.browA * 0.6)) * 0.05; place(bg, sd * gap * 1.02, y, 0.016); bg.rotation.z += sd * P.browR * 0.62; });
    cheeks.forEach(({c}) => c.scale.set(1, 0.62, 0.12).multiplyScalar(Math.max(clamp(P.blush), 0.001)));
    // mouth
    const w = mw * P.mW, Hh = 0.16, cc = 0.062, th = 0.0145, open = Math.max(P.mOpen, 0);
    mIn.position.set(P.mX * 0.06, P.mCurve * cc * 0.45, 0); mIn.rotation.z = P.mTilt;
    for (let i = 0; i <= N; i++) { const u = -1 + 2 * i / N, x = u * w, env = Math.sqrt(Math.max(1 - u * u, 0)), e6 = Math.pow(env, 0.6);
      const yc = -P.mCurve * cc * (1 - u * u) + P.mWavy * 0.021 * Math.sin(u * Math.PI * 2.5) * env, zc = Rx > 0 ? -(x * x) / (2 * Rx) : 0;
      const up = yc + th * e6 + open * Hh * P.mUp * env, lo = yc - th * e6 - open * Hh * (1 - P.mUp) * env;
      const iu = up - th * 0.45 * e6, il = lo + th * 0.45 * e6, ih = Math.max(iu - il - th * 0.4, 0), k = i * 6;
      const put = (st, top, bot) => { st.pos[k] = x; st.pos[k + 1] = top; st.pos[k + 2] = zc; st.pos[k + 3] = x; st.pos[k + 4] = Math.min(bot, top); st.pos[k + 5] = zc; };
      put(cav, up, lo); put(tU, iu, iu - ih * clamp(P.teeth) * 0.46); put(tL, il + ih * clamp(P.teethLo) * 0.46, il);
      const tb = Math.sqrt(Math.max(1 - (u / 0.68) * (u / 0.68), 0)); put(tng, il + ih * clamp(P.tongue) * 0.5 * tb, il); }
    [cav, tU, tL, tng].forEach(st => { st.g.attributes.position.needsUpdate = true; });
    // extras
    tears.forEach((pair, j) => pair.forEach((d, i) => { const ph = (T * 1.25 + i * 0.5 + j * 0.27) % 1, sd = eyes[j].sd, k = clamp(P.tears);
      place(d, sd * (gap + e * 0.25 * (i ? 1 : -0.6)), -e * eH * 0.8 - ph * 0.26, 0.03); d.scale.set(0.8, 1.35, 0.6).multiplyScalar(Math.max(k * (1 - ph * 0.5), 0.001)); }));
    sweat.forEach((d, i) => { const ph = (T * 0.8 + i * 0.45) % 1; place(d, (i ? -1 : 1) * (gap + e * 1.35), e * 1.35 - ph * 0.14, 0.02); d.scale.set(0.9, 1.5, 0.6).multiplyScalar(Math.max(clamp(P.sweat - i * 0.5) * (1 - ph * 0.4), 0.001)); });
    veinG.scale.setScalar(Math.max(clamp(P.vein) * (1 + 0.14 * Math.sin(T * 14)), 0.001));
  }
  const f = {g, eyes, brows, P, EXPRESSIONS,
    set(a = 'neutral', k = 1, b = 'neutral') { const A = typeof a === 'string' ? EXPRESSIONS[a] ?? Z : E(a), B = typeof b === 'string' ? EXPRESSIONS[b] ?? Z : E(b); for (const key in Z) P[key] = lerp(B[key], A[key], k); apply(); return f; },
    tweak(over) { Object.assign(P, over); apply(); return f; },
    look(x = 0, y = 0) { P.lookX = x; P.lookY = y; apply(); return f; },
    lookAt(world) { g.updateWorldMatrix(true, false); const p = g.worldToLocal(world.clone()); const d = Math.max(Math.hypot(p.x, p.y, p.z), 0.001); return f.look(clamp(p.x / d * 1.6, -1, 1), clamp(p.y / d * 1.6, -1, 1)); },
    talk(amt = 0) { if (amt > 0) { P.mOpen = Math.max(P.mOpen, amt * 0.75); P.mUp = lerp(P.mUp, 0.3, clamp(amt)); P.teeth = Math.max(P.teeth, 0.35 * clamp(amt)); P.tongue = Math.max(P.tongue, 0.4 * clamp(amt)); } apply(); return f; },
    anim(t, {blink = true, seed = o.seed ?? 0} = {}) { T = t; if (blink) { const ph = (t + seed * 1.7 + 0.6) % 3.1; if (ph < 0.14) P.lidU = Math.max(P.lidU, Math.sin(ph / 0.14 * Math.PI)); } apply(); return f; },
  };
  f.set('neutral'); return f;
}
// mouth opening for a talking character from the word timings: amt = talkAmt(t, WORDS_with_VO_applied or [[w, start, end], ...], offset)
export function talkAmt(t, words, off = 0) { for (const w of words) { const a = w[1] + off, b = w[2] + off; if (t >= a && t <= b) return 0.35 + 0.65 * Math.abs(Math.sin((t - a) * 17)); } return 0; }
