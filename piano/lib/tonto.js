// «EL HOMBRE MÁS TONTO DEL MUNDO»: fixed hero of the series (videos 179+). Propeller cap, crooked bowl haircut, one long eyebrow, big empty eyes, a single front tooth,
// yellow T-shirt «LISTO», shorts, odd socks. Same man in every video; costumes (space suit, uniform...) go on top or via opts.colors / opts.shirt.
//   const h = await makeTonto(); scene.add(h.root);  every frame: h.play(...).pose(...) as usual, then h.ex(t, [{e: DOPE}], {talk}) and h.spin(t, speed) (propeller: turns fast when he «thinks»)
import {THREE, M, RB} from '/lib/lib.js';
import {loadPerson} from '/lib/people.js';
import {V, grp, mk, sph, cyl, cap, tube, merged, paint, order, hands, skinLids, maw} from '/lib/toonkit.js';
export const TSK = '#f6bf98', THAIR = '#4a2a1c', TSHIRT = '#ffc91f';
// expressions: DOPE = proud and empty (default), IDEA = he has had an idea, HMM = thinking hurts, OOPS = finds out (never fully)
export const DOPE = {lidU: 0.16, browY: 0.55, mCurve: 0.85, mW: 1.2, mOpen: 0.34, mUp: 0.12, teeth: 0, tongue: 0, pup: 0.74, eyeS: 1.08};
export const IDEA = {lidU: 0, browY: 1.05, mCurve: 1, mW: 1.3, mOpen: 0.75, mUp: 0.12, tongue: 0.4, pup: 0.6, eyeS: 1.2};
export const HMM = {lidU: 0.3, lidL: 0.2, browY: -0.1, browA: 0.8, mCurve: -0.25, mW: 0.6, mX: 0.3, lookX: 0.4, lookY: 0.7, pup: 0.7};
export const OOPS = {lidU: 0, browY: 0.9, browR: -0.5, mCurve: -0.3, mW: 0.7, mOpen: 0.3, mUp: 0.4, pup: 0.45, eyeS: 1.2};
export async function makeTonto(o = {}) {
  const SK = TSK, HR = THAIR;
  const p = order(await loadPerson('Male_Casual', {height: 1.72, headScale: 1.72, handScale: 0.5, width: 1.22, faceMin: 1.34, colors: {skin: SK, hair: HR, brows: HR, shirt: TSHIRT, pants: '#3f66d8', socks: '#ffffff', shoes: '#e8403a', ...o.colors},
    face: {iris: '#6b4a2a', nose: '#ee9f78', noseR: 0.066, noseY: -0.1, browW: 0.034, cheek: '#ff8a78', mouthW: 0.135, eye: 0.118, seed: 3, ...o.face}}));
  if (o.shirt !== false) paint(p, 'shirt', [-1.2, 1.2, 1.9, 4.1], g => { g.save(); g.translate(0, 3.12); g.scale(1, -1); g.font = '400 0.2px L'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#171029'; g.fillText(o.shirt ?? 'LISTO', 0, 0); g.restore(); }, {back: () => {}});
  hands(p, SK, 2.35, '#ffd9bd'); skinLids(p, SK); maw(p, '#b5473a', false);
  // bowl haircut: a helmet of hair with a crooked fringe
  const hd = grp(), hm = M(HR);
  merged(hd, a => { a(new THREE.SphereGeometry(1, 44, 22, 0, 6.2832, 0, 1.5), hm, [0, -0.076, -0.02], [-0.3, 0, 0.0], [0.099, 0.1, 0.12]);
    for (let i = 0; i < 6; i++) { const u = (i - 2.5) / 2.5, A = u * 0.8; a(cap(0.0165, 0.016 + 0.007 * Math.abs(Math.sin(i * 2.7))), hm, [Math.sin(A) * 0.081, -0.041 - 0.004 * Math.sin(i * 1.9) - 0.012 * u * u - 0.004 * u, Math.cos(A) * 0.105 - 0.015], [-0.12, A, 0.1 * Math.sin(i * 2)], [1, 1, 0.7]); }
    [-1, 1].forEach(s => { a(cap(0.013, 0.05), hm, [s * 0.0795, -0.086, 0.014], [0, 0, s * 0.05], [0.8, 1, 1.3]); }); a(new THREE.SphereGeometry(1, 26, 16), hm, [0, -0.118, -0.062], [0, 0, 0], [0.094, 0.062, 0.078]); });
  p.attach(hd, 'head', {pos: [0, 0.004, 0]}); p.hairG = hd;
  // propeller cap
  const cp = grp(), pal = ['#e8403a', '#3f66d8', '#ffc91f', '#35b86b', '#e8403a', '#3f66d8', '#ffc91f', '#35b86b'];
  pal.forEach((c, i) => { const m = mk(new THREE.SphereGeometry(0.1, 8, 14, i * Math.PI / 4, Math.PI / 4, 0, 1.45), M(c), 0, 0, 0, cp); m.scale.set(1.0, 0.92, 1.12); });
  const vis = mk(new THREE.CylinderGeometry(0.075, 0.08, 0.009, 28, 1, false, -1.35, 2.7), M('#e8403a'), 0, 0.012, 0.088, cp); vis.scale.z = 0.95; vis.rotation.x = 0.16;
  mk(cyl(0.0045, 0.0045, 0.05, 8), M('#c9cfe0'), 0, 0.1, 0, cp); const pr = grp(cp); pr.position.y = 0.128; [0, 1].forEach(i => { const b = mk(RB(0.085, 0.004, 0.024, 0.002, 2), M(i ? '#ffc91f' : '#e8403a'), i ? 0.047 : -0.047, 0, 0, pr); b.rotation.x = i ? 0.35 : -0.35; }); sph(0.011, M('#ffffff'), 0, 0.004, 0, pr);
  const disc = mk(new THREE.CircleGeometry(0.09, 48), new THREE.MeshBasicMaterial({color: '#ffe9a0', transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false}), 0, 0.128, 0, cp, false); disc.rotation.x = -Math.PI / 2;
  p.attach(cp, 'head', {pos: [0, -0.038, -0.018], rot: [-0.14, 0, 0.09]}); cp.scale.setScalar(0.86); p.cap = cp;
  p.spin = (t, sp = 1) => { pr.rotation.y = t * sp * 3; disc.material.opacity = Math.min(0.3, Math.max(0, (sp - 4) * 0.1)); return p; };
  // one eyebrow (bridge between the two) and the single tooth
  const br = mk(cap(0.0125, 0.03), M(HR), 0, 0, 0); br.rotation.z = Math.PI / 2; p.attach(br, 'eyes', {pos: [0, 0.056, 0.026]}); p.bridge = br;
  const tooth = mk(RB(0.017, 0.022, 0.006, 0.004, 2), new THREE.MeshBasicMaterial({color: '#ffffff'}), 0, 0, 0, null, false); p.attach(tooth, 'mouth', {pos: [0.006, 0.0, 0.016], rot: [0.12, 0, 0.05]}); p.tooth = tooth;
  p.ex = (t, keys, oo = {}) => { p.express(t, keys, oo); const F = p.face.P; br.position.y = 0.05 + 0.0165 * F.browY; tooth.visible = F.mOpen > 0.12 && !p._maw; tooth.scale.y = Math.min(1, 0.5 + F.mOpen); return p; };
  const mw = p.maw; p.maw = (k, t, w) => { p._maw = k > 0.03; mw(k, t, w); return p; };
  return p;
}
