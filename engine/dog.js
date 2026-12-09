import * as THREE from 'three';
import { toonMat, outline, mesh } from './toon.js';

// A cartoon sled dog (a Siberian husky), facing +z, paws on y = 0. At scale 1 it stands ~0.62 m at the
// shoulder, with a big toon head; a puppy is the same dog at scale ~0.5 with a bigger head and a short muzzle.
// The rig: hip -> spine (pitches up to sit) -> chest (counter-rotated so the front legs hang straight down
// and the head looks ahead in every posture). Drive it every frame:
//   dog.update(t, { walk, run, speed, sit, lie, look: [yaw, pitch], expr, mouth, pant, blink, ears, tail, wag,
//                   frost, harness, pull, jump, howl, tilt });
//   expr: neutral | happy | alert | sad | shock | determined | sleep | howl
// mouthPos() and nosePos() give world positions (for props and particles).

export const DOG = {
  // Togo: dark grey and black on the back, tan legs and cheeks, cream underneath, brown eyes
  togo: { coat: '#4e4a47', saddle: '#2e2b2a', side: '#7a736c', legs: '#c09062', cream: '#efe6d4', cheek: '#d8b88a', muzzle: '#e8dcc6', top: '#4e4a47',
    nose: '#171212', eye: '#6a3c1a', inner: '#d6a49a', tongue: '#e8707a', mouth: '#4a1c1a', paw: '#b8885a', brow: '#efe6d4' },
  // Balto: almost black, white chest and paws
  balto: { coat: '#24211f', saddle: '#161414', side: '#2e2a28', legs: '#2a2624', cream: '#f2ece0', cheek: '#2e2a28', muzzle: '#3a3634', top: '#24211f',
    nose: '#101010', eye: '#5a3418', inner: '#b88a86', tongue: '#e8707a', mouth: '#3a1414', paw: '#efe8dc', brow: '#3a3634', chestWhite: true },
  grey: { coat: '#8a8a8e', saddle: '#5e5e64', side: '#a8a8ac', legs: '#f2f0ea', cream: '#f6f4ee', cheek: '#f6f4ee', muzzle: '#f6f4ee', top: '#5e5e64',
    nose: '#1a1616', eye: '#3a6a9a', inner: '#e0b0aa', tongue: '#e8707a', mouth: '#4a1c1a', paw: '#f2f0ea', brow: '#f6f4ee' },
  red: { coat: '#b0623a', saddle: '#8a4a2a', side: '#c47a4a', legs: '#f4ece0', cream: '#f6f0e4', cheek: '#f6f0e4', muzzle: '#f6f0e4', top: '#8a4a2a',
    nose: '#3a2018', eye: '#8a5a1a', inner: '#e8b8a8', tongue: '#e8707a', mouth: '#4a1c1a', paw: '#f4ece0', brow: '#f6f0e4' },
  black: { coat: '#2e2c2c', saddle: '#1e1c1c', side: '#4a4848', legs: '#efece6', cream: '#f4f2ec', cheek: '#f4f2ec', muzzle: '#f4f2ec', top: '#1e1c1c',
    nose: '#121010', eye: '#4a2a14', inner: '#d8a8a0', tongue: '#e8707a', mouth: '#3a1414', paw: '#efece6', brow: '#f4f2ec' },
  cream: { coat: '#d8c8a8', saddle: '#c0a880', side: '#e4d6bc', legs: '#f6f0e4', cream: '#fbf8f0', cheek: '#fbf8f0', muzzle: '#fbf8f0', top: '#c0a880',
    nose: '#3a2a20', eye: '#4a2a14', inner: '#ecc0b4', tongue: '#e8707a', mouth: '#4a1c1a', paw: '#f6f0e4', brow: '#fbf8f0' },
  wolf: { coat: '#6e665e', saddle: '#4a443e', side: '#9a9086', legs: '#d8ccb8', cream: '#ece4d4', cheek: '#ece4d4', muzzle: '#ece4d4', top: '#4a443e',
    nose: '#1a1616', eye: '#7a5a1a', inner: '#d8a8a0', tongue: '#e8707a', mouth: '#4a1c1a', paw: '#d8ccb8', brow: '#ece4d4' },
  // a fawn bullmastiff (Butkus): a black mask and black ears
  fawn: { coat: '#c8945a', saddle: '#bc8850', side: '#d2a066', legs: '#c8945a', cream: '#dcb07a', cheek: '#3a2a22', muzzle: '#4a3628', top: '#2e221c',
    nose: '#141010', eye: '#4a2a14', inner: '#c88a7a', tongue: '#e8707a', mouth: '#3a1414', paw: '#c08a50', brow: '#c8945a' },
  bronze: { coat: '#6a4a26', saddle: '#5a3e1e', side: '#7a5830', legs: '#7a5830', cream: '#8a6a3a', cheek: '#7a5830', muzzle: '#8a6a3a', top: '#5a3e1e',
    nose: '#4a3418', eye: '#3a2810', inner: '#6a4a26', tongue: '#6a4a26', mouth: '#3a2810', paw: '#7a5830', brow: '#8a6a3a', metal: true },
};

const GEO = new Map();
const geo = (key, make) => { if (!GEO.has(key)) GEO.set(key, make()); return GEO.get(key); };
const MAT = new Map();
const mat = (col, metal) => { const k = col + (metal ? 'm' : ''); if (!MAT.has(k)) MAT.set(k, metal ? toonMat(col, { emissive: '#1a1006' }) : toonMat(col)); return MAT.get(k); };
const sph = (r, w = 20, h = 14) => geo(`s${r}|${w}|${h}`, () => new THREE.SphereGeometry(r, w, h));
const cap = (r, len) => geo(`c${r}|${len}`, () => { const g = new THREE.CapsuleGeometry(r, len, 5, 12); g.translate(0, -len / 2, 0); return g; });


// C1 actor registry: root.userData.actor = { head, R (world head radius), char } (non-enumerable: userData stays JSON-clonable)
const _ws = new THREE.Vector3();
function actorOf(char, head, r, kind) { return { head, char, kind, get R() { return r * _ws.setFromMatrixScale(head.matrixWorld).x; } }; }
function setActor(root, a) { Object.defineProperty(root.userData, 'actor', { value: a, configurable: true, writable: true, enumerable: false }); }

export class Dog {
  constructor({ palette = 'togo', seed = 1, scale = 1, pup = false, lite = false, breed = 'husky' } = {}) {
    this.breed = breed;
    this.p = typeof palette === 'string' ? DOG[palette] : palette;
    this.seed = seed; this.pup = pup; this.lite = lite; this.size = scale;
    this.root = new THREE.Group(); this.root.scale.setScalar(scale);
    this._build();
    setActor(this.root, actorOf(this, this.head, 0.18, 'dog'));
  }

  _part(g, col, parent, th = 0.012) {
    const m = mesh(g, mat(col, this.p.metal));
    if (th > 0 && !(this.lite && th < 0.01)) outline(m, th);
    parent.add(m);
    return m;
  }

  _build() {
    const p = this.p, pup = this.pup;
    // breed 'mastiff' (a bullmastiff): a broad head, a short muzzle with a dark mask, hanging jowls, floppy ears,
    // a thin tail that hangs down, thicker legs
    const M = this.breed === 'mastiff', LW = M ? 1.25 : 1;
    this.hip = new THREE.Group(); this.hip.position.y = 0.5; this.root.add(this.hip);
    this.spine = new THREE.Group(); this.hip.add(this.spine);

    // body: rump, barrel, a dark saddle on the back, a cream belly
    const rump = this._part(sph(0.19), p.coat, this.spine); rump.position.set(0, 0.03, 0); rump.scale.set(1.0, 0.98, 1.05);
    const torso = this._part(sph(0.21), p.coat, this.spine); torso.position.set(0, 0.04, 0.26); torso.scale.set(0.92, 0.95, 1.45);
    const saddle = this._part(sph(0.17), p.saddle, this.spine, 0.008); saddle.position.set(0, 0.13, 0.2); saddle.scale.set(0.95, 0.55, 1.6);
    for (const s of [-1, 1]) { const sd = this._part(sph(0.14), p.side, this.spine, 0); sd.position.set(s * 0.085, -0.01, 0.27); sd.scale.set(0.6, 0.85, 1.6); }
    const belly = this._part(sph(0.16), p.cream, this.spine, 0.008); belly.position.set(0, -0.09, 0.27); belly.scale.set(0.85, 0.6, 1.45);
    // the curled tail: a chain of fluffy beads, so it can wag, curl up over the back or droop
    this.tail = new THREE.Group(); this.tail.position.set(0, 0.13, -0.15); this.spine.add(this.tail);
    this.tailSegs = [];
    let parent = this.tail;
    const nT = this.lite ? 4 : 6;
    for (let i = 0; i < nT; i++) {
      const g = new THREE.Group(); g.position.y = i === 0 ? 0 : 0.065 * (6 / nT); parent.add(g);
      const r = M ? 0.042 - i * 0.004 * (6 / nT) : 0.072 - i * 0.004 * (6 / nT);
      const b = this._part(sph(+r.toFixed(3), 12, 10), i >= nT - 2 && !M ? p.cream : p.coat, g, 0.01); b.scale.set(1, M ? 1.5 : 1.15, 0.95);
      this.tailSegs.push(g); parent = g;
    }

    // harness: the girth strap behind the front legs, a collar, a strap along the back and the tug ring
    this.harnessG = new THREE.Group(); this.spine.add(this.harnessG);
    const hm = p.harness || '#c8322a';
    const girth = this._part(geo('girth', () => new THREE.TorusGeometry(0.205, 0.022, 6, 24)), hm, this.harnessG, 0.006); girth.position.set(0, 0.03, 0.4); girth.scale.set(0.95, 1.02, 1);
    const back = this._part(geo('hback', () => { const g = new THREE.BoxGeometry(0.05, 0.02, 0.5); return g; }), hm, this.harnessG, 0.006); back.position.set(0, 0.235, 0.2); back.rotation.x = -0.05;
    for (const s of [-1, 1]) { const sd = this._part(geo('hside', () => new THREE.BoxGeometry(0.02, 0.04, 0.5)), hm, this.harnessG, 0.006); sd.position.set(s * 0.185, 0.02, 0.22); }
    this.tug = new THREE.Group(); this.tug.position.set(0, 0.2, -0.12); this.harnessG.add(this.tug);
    this.harnessG.visible = false;

    // upright chest frame at the front of the spine: shoulders, front legs, neck and head
    this.chest = new THREE.Group(); this.chest.position.set(0, 0.03, 0.5); this.spine.add(this.chest);
    const chestM = this._part(sph(0.2), p.coat, this.chest); chestM.scale.set(M ? 1.08 : 0.92, 1.05, 0.9);
    const bib = this._part(sph(0.15), p.cream, this.chest, 0.008); bib.position.set(0, -0.02, 0.1); bib.scale.set(0.85, 1.2, 0.62);
    this.collar = this._part(geo('collar', () => new THREE.TorusGeometry(0.13, 0.024, 6, 20)), hm, this.chest, 0.006); this.collar.position.set(0, 0.17, 0.06); this.collar.rotation.x = Math.PI / 2 + 0.6;
    this.collar.visible = false;

    this.neck = new THREE.Group(); this.neck.position.set(0, 0.17, 0.08); this.chest.add(this.neck);
    const neckM = this._part(sph(0.12), p.coat, this.neck); neckM.position.set(0, 0.04, 0.02); neckM.scale.set(1, 1.25, 1);
    const ruff = this._part(sph(0.1), p.cream, this.neck, 0.008); ruff.position.set(0, -0.02, 0.09); ruff.scale.set(1.1, 1.2, 0.7);
    this.head = new THREE.Group(); this.head.position.set(0, 0.15, 0.08); this.neck.add(this.head);
    if (pup) this.head.scale.setScalar(1.4);
    const H = this.head;
    const skull = this._part(sph(0.17, 24, 18), p.coat, H, 0.012); if (M) skull.scale.set(1.2, 0.98, 0.95); else skull.scale.set(1.0, 0.9, 1.0);
    // the husky mask: cream cheeks and a cream muzzle with a dark stripe up the nose
    for (const s of [-1, 1]) { const ch = this._part(sph(0.08), p.cheek, H, 0.008); if (M) { ch.position.set(s * 0.078, -0.1, 0.13); ch.scale.set(0.95, 1.05, 0.95); } else { ch.position.set(s * 0.072, -0.06, 0.07); ch.scale.set(0.9, 0.85, 0.95); } }
    const mask = this._part(sph(0.12), p.cheek, H, 0); mask.position.set(0, -0.035, 0.07); mask.scale.set(1.05, 0.75, 0.9);
    const mz = pup ? 0.75 : 1;
    const muzzle = this._part(sph(0.085), p.muzzle, H, 0.01); if (M) { muzzle.position.set(0, -0.07, 0.17); muzzle.scale.set(1.3, 0.95, 0.85); } else { muzzle.position.set(0, -0.065, 0.17 + 0.03 * mz); muzzle.scale.set(0.78, 0.74, 1.0 + 0.6 * mz); }
    const stripe = this._part(sph(0.06), p.top, H, 0); if (M) { stripe.position.set(0, 0.0, 0.15); stripe.scale.set(0.9, 0.5, 0.9); } else { stripe.position.set(0, -0.005, 0.17 + 0.02 * mz); stripe.scale.set(0.55, 0.45, 1.2 + 0.5 * mz); } stripe.rotation.x = 0.3;
    if (M) for (let k = 0; k < 2; k++) { const w = mesh(geo('wrinkle', () => new THREE.TorusGeometry(0.05, 0.006, 4, 12, Math.PI)), mat(p.top), { cast: false }); w.position.set(0, 0.075 + k * 0.028, 0.145 - k * 0.01); w.rotation.x = -0.45; w.scale.set(1 + k * 0.2, 0.5, 1); H.add(w); }
    this.nose = this._part(sph(0.03, 14, 10), p.nose, H, 0.006); this.nose.position.set(0, -0.042, M ? 0.245 : 0.275 + 0.07 * mz); this.nose.scale.set(M ? 1.7 : 1.3, 0.85, 0.9);
    if (!this.lite) { const sh = mesh(sph(0.01, 8, 6), toonMat('#ffffff'), { cast: false }); sh.position.set(-0.015, 0.014, 0.028); this.nose.add(sh); }
    // mouth: a dark gap, a lower jaw and a tongue that hangs out when panting
    this.mouthIn = mesh(sph(0.06, 14, 10), mat(p.mouth), { cast: false }); this.mouthIn.position.set(0, -0.11, M ? 0.2 : 0.22 + 0.05 * mz); this.mouthIn.scale.set(1.0, 0.25, 1.0); H.add(this.mouthIn);
    this.jaw = new THREE.Group(); this.jaw.position.set(0, -0.1, 0.1); H.add(this.jaw);
    const chin = this._part(sph(0.07), p.muzzle, this.jaw, 0.008); chin.position.set(0, -0.025, 0.1 + 0.05 * mz); if (M) chin.scale.set(1.15, 0.6, 1.0); else chin.scale.set(0.85, 0.5, 1.2 + 0.4 * mz);
    this.tongue = new THREE.Group(); this.tongue.position.set(0, -0.01, 0.12 + 0.06 * mz); this.jaw.add(this.tongue);
    if (!this.lite) { const tg = this._part(geo('tongue', () => { const g = new THREE.CapsuleGeometry(0.032, 0.07, 4, 10); g.translate(0, -0.035, 0); return g; }), p.tongue, this.tongue, 0.006); tg.scale.set(1.2, 1, 0.4); tg.rotation.x = -1.2; }
    // eyes: glossy brown, happy arcs or shut lines; the husky eyebrow spots move as brows
    this.eyes = [];
    for (const s of [-1, 1]) {
      const g = new THREE.Group(); g.position.set(s * (M ? 0.085 : 0.074), 0.02, M ? 0.13 : 0.135); g.rotation.y = s * 0.42; H.add(g);
      const open = mesh(sph(0.036, 14, 10), mat(p.eye), { cast: false }); open.scale.z = 0.55; g.add(open);
      const pupil = mesh(sph(0.02, 10, 8), mat('#0a0806'), { cast: false }); pupil.position.z = 0.012; pupil.scale.z = 0.5; open.add(pupil);
      const hl = mesh(sph(0.011, 8, 6), toonMat('#ffffff'), { cast: false }); hl.position.set(s * -0.008 + 0.008, 0.014, 0.022); open.add(hl);
      const ring = mesh(geo('eyering', () => new THREE.TorusGeometry(0.036, 0.007, 6, 18)), mat('#0e0a08'), { cast: false }); ring.position.z = 0.004; open.add(ring);
      const happy = mesh(geo('eyehappy', () => new THREE.TorusGeometry(0.032, 0.011, 6, 14, Math.PI)), mat('#0e0a08'), { cast: false }); happy.position.z = 0.012; g.add(happy);
      const shut = mesh(geo('eyeshut', () => new THREE.CapsuleGeometry(0.007, 0.05, 4, 8).rotateZ(Math.PI / 2)), mat('#0e0a08'), { cast: false }); shut.position.z = 0.016; g.add(shut);
      const brow = mesh(sph(0.026, 10, 8), mat(p.brow), { cast: false }); brow.scale.set(1.35, 0.6, 0.4); brow.position.set(0, 0.058, 0.004); g.add(brow);
      this.eyes.push({ g, open, pupil, happy, shut, brow, s });
    }
    // pointed ears, set high and a little apart
    this.ears = [];
    for (const s of [-1, 1]) {
      if (M) { const piv = new THREE.Group(); piv.position.set(s * 0.13, 0.08, 0.0); H.add(piv);
        const e = this._part(sph(0.07), p.top, piv, 0.008); e.position.set(s * 0.025, -0.055, 0.015); e.scale.set(0.32, 1.0, 0.78); e.rotation.z = s * 0.3;
        this.ears.push({ piv, s, flop: true }); continue; }
      const piv = new THREE.Group(); piv.position.set(s * 0.085, 0.12, -0.02); H.add(piv);
      const e = this._part(geo('ear', () => { const g = new THREE.ConeGeometry(0.06, 0.15, 12); g.translate(0, 0.075, 0); return g; }), p.coat, piv, 0.01); e.scale.set(1, 1, 0.42);
      const inn = mesh(geo('earIn', () => { const g = new THREE.ConeGeometry(0.038, 0.1, 10); g.translate(0, 0.05, 0); return g; }), mat(p.inner), { cast: false }); inn.position.set(0, 0.008, 0.016); inn.scale.set(1, 1, 0.3); piv.add(inn);
      this.ears.push({ piv, s });
    }
    // frost: ice on the whiskers, the brows and the ruff after hours in the wind
    this.frostG = new THREE.Group(); H.add(this.frostG);
    if (!this.lite) {
      const fm = toonMat('#f4fbff', { emissive: '#3a4a5a' });
      const pts = [[0, -0.02, 0.27, 0.022], [0.04, -0.06, 0.25, 0.02], [-0.04, -0.06, 0.25, 0.02], [0.06, -0.09, 0.2, 0.018], [-0.06, -0.09, 0.2, 0.018], [0.03, 0.02, 0.2, 0.016], [-0.03, 0.02, 0.2, 0.016],
        [0.075, 0.075, 0.14, 0.016], [-0.075, 0.075, 0.14, 0.016], [0.12, -0.1, 0.08, 0.026], [-0.12, -0.1, 0.08, 0.026], [0, -0.14, 0.14, 0.02]];
      for (const [x, y, z, r] of pts) { const f = mesh(geo(`ico${r}`, () => new THREE.IcosahedronGeometry(r, 0)), fm, { cast: false }); f.position.set(x, y, z + 0.03 * (mz - 1)); f.rotation.set(x * 40, y * 30, z * 20); this.frostG.add(f); }
    }
    this.frostG.visible = false;

    // front legs from the chest: upper leg, wrist, paw
    this.arms = [];
    for (const s of [-1, 1]) { // -1 = the dog's right (x negative when facing +z)
      const sh = new THREE.Group(); sh.position.set(s * 0.1, -0.06, 0.03); this.chest.add(sh);
      const up = this._part(cap(+(0.058 * LW).toFixed(3), 0.17), p.coat, sh); up.scale.set(1, 1, 1.1);
      const el = new THREE.Group(); el.position.y = -0.2; sh.add(el);
      this._part(cap(+(0.045 * LW).toFixed(3), 0.17), p.legs, el);
      const paw = new THREE.Group(); paw.position.y = -0.215; el.add(paw);
      const pm = this._part(sph(0.052, 14, 10), p.paw, paw, 0.008); pm.scale.set(1.05, 0.62, 1.35); pm.position.z = 0.025;
      this.arms.push({ sh, el, paw, s, side: s });
    }
    // hind legs from the hip: a big thigh, the shin angled back, the hock straight down, the paw
    this.legs = [];
    for (const s of [-1, 1]) {
      const piv = new THREE.Group(); piv.position.set(s * 0.1, 0, -0.01); this.hip.add(piv);
      const thigh = new THREE.Group(); thigh.rotation.x = -0.35; piv.add(thigh);
      const haunch = this._part(sph(0.12), p.coat, thigh); haunch.position.set(0, -0.06, -0.01); haunch.scale.set(0.8, 1.15, 1.1);
      const knee = new THREE.Group(); knee.position.y = -0.2; knee.rotation.x = 1.1; thigh.add(knee);
      this._part(cap(+(0.05 * LW).toFixed(3), 0.19), p.legs, knee);
      const hock = new THREE.Group(); hock.position.y = -0.2; hock.rotation.x = -0.75; knee.add(hock);
      this._part(cap(+(0.042 * LW).toFixed(3), 0.12), p.legs, hock);
      const paw = new THREE.Group(); paw.position.y = -0.135; hock.add(paw);
      const pm = this._part(sph(0.05, 14, 10), p.paw, paw, 0.008); pm.scale.set(1.05, 0.62, 1.35); pm.position.z = 0.025;
      this.legs.push({ piv, thigh, knee, hock, paw, s });
    }
  }

  mouthPos() { this.root.updateMatrixWorld(true); return this.head.localToWorld(new THREE.Vector3(0, -0.11, 0.3)); }
  nosePos() { this.root.updateMatrixWorld(true); return this.nose.getWorldPosition(new THREE.Vector3()); }
  tugPos() { this.root.updateMatrixWorld(true); return this.tug.getWorldPosition(new THREE.Vector3()); }
  headPos() { this.root.updateMatrixWorld(true); return this.head.getWorldPosition(new THREE.Vector3()); }

  update(t, o = {}) {
    const sit = o.sit || 0, lie = o.lie || 0, walk = o.walk || 0, run = o.run || 0, jump = o.jump || 0;
    const sp = o.speed || (run ? 11 : 8);
    const ph = t * sp + this.seed * 1.7;
    const sw = Math.sin(ph), cw = Math.cos(ph);
    const move = Math.min(1, walk + run);
    const rest = Math.max(sit, lie);
    const pull = o.pull || 0;

    // posture: sitting pitches the spine up and drops the hips; lying flattens it all; running flexes the back
    const gallopFlex = run * 0.09 * Math.sin(ph);
    this.spine.rotation.x = -0.78 * sit * (1 - lie) + gallopFlex * (1 - rest) + (o.lean || 0) - jump * 0.35 + 0.05 * pull;
    this.spine.rotation.z = 0;
    this.chest.rotation.x = -this.spine.rotation.x;
    this.hip.position.y = 0.5 - 0.31 * sit * (1 - lie) - 0.3 * lie + walk * 0.015 * Math.abs(cw) + run * 0.05 * Math.max(0, Math.sin(ph + 0.6)) - 0.04 * pull + jump * 0.25;
    this.hip.position.z = -0.06 * sit * (1 - lie);
    // head and neck: forward on all fours, a little higher sitting, low and forward when pulling, on the paws lying down
    const look = o.look || [0, 0];
    this.neck.rotation.x = -0.12 * sit + 0.35 * pull + 0.25 * lie * (o.headDown || 0);
    this.neck.position.y = 0.17 - 0.06 * lie;
    const howl = o.expr === 'howl' ? 1 : 0;
    this.head.rotation.set(-(look[1] || 0) + 0.03 * Math.sin(t * 1.9 + this.seed) + run * 0.06 * Math.sin(ph * 2 + 1) + walk * 0.03 * Math.sin(ph * 2) - howl * 0.9 - 0.25 * pull,
      (look[0] || 0) + 0.04 * Math.sin(t * 0.8 + this.seed), o.tilt || 0);
    const br = 1 + 0.02 * Math.sin(t * (o.pant ? 9 : 2.6) + this.seed) * (1 + run);
    this.spine.scale.set(br, br, 1);

    // front legs: trot (diagonal pairs) or gallop (fronts together, then the hinds); straight when sitting;
    // reaching forward along the ground when lying down
    for (const a of this.arms) {
      const tro = a.side < 0 ? sw : -sw;
      const gal = Math.sin(ph + (a.side < 0 ? 0 : 0.5));
      const k = run ? gal : tro;
      const amp = walk * 0.42 + run * 0.85;
      let rx = -amp * k, el = Math.max(0, Math.cos(ph + (run ? (a.side < 0 ? 0 : 0.5) : (a.side < 0 ? 0 : Math.PI)))) * (walk * 0.7 + run * 1.3);
      rx = rx * (1 - rest) + (-1.45 * lie) + jump * -0.9;
      el = el * (1 - rest) + 0.25 * lie + jump * 1.2;
      if (o.paw && a.side < 0) { rx = -1.3 * o.paw + rx * (1 - o.paw); el = 1.2 * o.paw * (0.6 + 0.4 * Math.sin(t * 9)); }
      a.sh.rotation.set(rx, 0, a.side * (0.02 + 0.12 * lie));
      a.el.rotation.set(el, 0, 0);
    }
    // hind legs
    for (const L of this.legs) {
      const tro = L.s > 0 ? sw : -sw;
      const gal = Math.sin(ph + Math.PI + (L.s < 0 ? 0 : 0.45));
      const k = run ? gal : tro;
      const amp = walk * 0.4 + run * 0.8;
      let rx = -amp * k, kn = Math.max(0, -Math.cos(ph + (run ? Math.PI + (L.s < 0 ? 0 : 0.45) : (L.s > 0 ? 0 : Math.PI)))) * (walk * 0.5 + run * 0.9);
      rx = rx * (1 - rest) - 1.05 * sit * (1 - lie) - 1.0 * lie + jump * 0.8;
      kn = kn * (1 - rest) + 1.45 * sit * (1 - lie) + 1.55 * lie - jump * 0.3;
      L.piv.rotation.set(rx, 0, L.s * (0.05 * sit + 0.35 * lie));
      L.knee.rotation.x = 1.1 + kn;
      L.hock.rotation.x = -0.75 - kn * 0.75 - 0.1 * sit;
    }

    // tail: curled over the back and wagging; straight out behind when running; down between the legs when sad
    const sad = o.expr === 'sad' ? 1 : 0;
    const down = Math.max(o.tailDown ?? sad, 0);
    const wag = (o.wag ?? (o.expr === 'happy' ? 1 : 0.25)) * (1 - down * 0.7);
    const curl = (o.tail ?? 1) * (1 - down) * (1 - run * 0.55);
    if (this.breed === 'mastiff') {
      this.tail.rotation.set(lerp(-2.15, -2.75, down) + run * 0.9 + walk * 0.3 + sit * 0.55 + lie * 0.3, 0, wag * 0.6 * Math.sin(t * 13 + this.seed) + run * 0.08 * Math.sin(ph));
      this.tailSegs.forEach((g, i) => { if (i) g.rotation.set(0.06 - run * 0.04, 0, wag * 0.1 * Math.sin(t * 13 + this.seed - i * 0.6)); });
    } else {
    this.tail.rotation.set(lerp(-0.55, -2.55, down) + run * -0.55 + lie * -0.9 + sit * 0.4, 0, wag * 0.55 * Math.sin(t * 13 + this.seed) + run * 0.08 * Math.sin(ph));
    this.tailSegs.forEach((g, i) => { if (i) g.rotation.set(0.12 + 0.36 * curl + run * 0.02 * Math.sin(ph * 2 - i), 0, wag * 0.12 * Math.sin(t * 13 + this.seed - i * 0.6)); });
    }

    // face
    const ex = o.expr || 'neutral';
    const blink = o.blink || 0;
    const pant = Math.max(o.pant || 0, ex === 'happy' ? 0.8 : 0);
    const mouth = Math.max(o.mouth || 0, pant * (0.45 + 0.15 * Math.sin(t * 16)), ex === 'shock' ? 0.6 : 0, howl * 0.7, o.bark ? 0.8 * Math.max(0, Math.sin(t * 22)) : 0);
    this.jaw.rotation.x = mouth * 0.5;
    this.mouthIn.scale.y = 0.25 + mouth * 1.1;
    this.mouthIn.visible = mouth > 0.04;
    this.tongue.visible = pant > 0.2 && !this.lite;
    this.tongue.rotation.set(-0.2 + pant * 1.15 + 0.12 * Math.sin(t * 16), 0, 0.15 * Math.sin(t * 7 + this.seed));
    this.tongue.scale.setScalar(0.6 + 0.5 * pant);
    for (const e of this.eyes) {
      const shut = ex === 'sleep' || ex === 'howl' || blink > 0.5, happy = !shut && ex === 'happy';
      e.open.visible = !shut && !happy; e.happy.visible = happy; e.shut.visible = shut;
      const big = ex === 'shock' ? 1.25 : ex === 'alert' ? 1.12 : 1;
      e.open.scale.set(big, big * (ex === 'determined' ? 0.8 : 1) * (1 - 0.8 * Math.min(1, blink * 2)), 0.55 * big);
      e.pupil.position.set((o.eyeX || 0) * 0.01, (o.eyeY || 0) * 0.01, 0.012);
      const by = ex === 'shock' || ex === 'alert' ? 0.07 : ex === 'determined' ? 0.048 : 0.058;
      const bz = ex === 'determined' ? e.s * 0.5 : ex === 'sad' ? -e.s * 0.5 : ex === 'shock' ? -e.s * 0.15 : 0;
      e.brow.position.y = by; e.brow.rotation.z = bz;
    }
    // ears: up and forward when alert, flat back when sad, running into the wind or pulling hard
    const earsBack = o.ears ?? (sad ? 1 : ex === 'alert' || ex === 'shock' ? -0.3 : ex === 'determined' ? 0.25 : 0) + run * 0.35;
    for (const E of this.ears) { if (E.flop) { E.piv.rotation.set(-earsBack * 0.35 + 0.08 * Math.sin(t * 9 + E.s) * (move + run), 0, E.s * (0.12 * Math.max(0, -earsBack) + 0.06 * Math.sin(t * 7 + E.s) * (move + run))); continue; }
      E.piv.rotation.set(-earsBack * 0.9, 0, -E.s * (0.22 + 0.25 * Math.max(0, earsBack)) + (this.pup ? E.s * 0.05 * Math.sin(t * 9 + E.s) * move : 0)); }

    this.harnessG.visible = !!o.harness; this.collar.visible = !!(o.harness || o.collar);
    this.frostG.visible = !!o.frost;
  }
}
const lerp = (a, b, k) => a + (b - a) * k;
