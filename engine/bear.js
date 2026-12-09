import * as THREE from 'three';
import { toonMat, outline, mesh } from './toon.js';

// A cartoon brown bear, facing +z, feet on y = 0. At scale 1 it is a grown bear: ~1.1 m at the shoulder on
// all fours and ~2.0 m standing (as tall as the people); a cub is the same bear at scale ~0.33 with a bigger head.
// The rig: hip -> spine (pitches up to stand or sit) -> chest (counter-rotated so it is always upright: arms
// hang down and the head looks ahead in every posture). Drive it every frame:
//   bear.update(t, { stand, sit, lie, walk, speed, pose, k, armR, armL, look: [yaw, pitch], expr, mouth, blink, ears });
//   expr: neutral | happy | grin | shock | sad | angry | sleep | proud;  pose: carry | hold | drink | salute | wave | hug | up | paws
// paw(side) and mouthPos() give world positions to put props in his paws or at his mouth.

export const BEAR = {
  wojtek: { fur: '#a8723e', fur2: '#8e5c30', belly: '#cf9c62', muzzle: '#ecd0a0', nose: '#2a1a14', pad: '#4a3022', eye: '#16100c', inner: '#dca878', tongue: '#e0606a', mouth: '#4a1c1a' },
  bronze: { fur: '#7a5a30', fur2: '#644822', belly: '#8a6a3a', muzzle: '#9a7a44', nose: '#4a3818', pad: '#4a3818', eye: '#3a2a12', inner: '#7a5a30', tongue: '#6a4a24', mouth: '#3a2a12' },
};

// arm poses for a standing or sitting bear: [raise forward, spread outward, elbow bend] per arm
const POSE = {
  rest: { R: [-0.15, 0.25, -0.35], L: [-0.15, 0.25, -0.35] },
  carry: { R: [-1.35, 0.32, -1.0], L: [-1.35, 0.32, -1.0] },
  hold: { R: [-0.75, 0.15, -1.35], L: [-0.75, 0.15, -1.35] },
  drink: { R: [-1.0, 0.0, -2.1], L: [-0.75, 0.15, -1.35] },
  salute: { R: [-1.0, 1.05, -2.3], L: [-0.15, 0.25, -0.35] },
  wave: { R: [-0.35, 2.4, -0.5], L: [-0.15, 0.25, -0.35] },
  hug: { R: [-1.45, 0.75, -0.45], L: [-1.45, 0.75, -0.45] },
  up: { R: [-2.75, 0.45, -0.25], L: [-2.75, 0.45, -0.25] },
  paws: { R: [-1.15, 0.05, -0.55], L: [-1.15, 0.05, -0.55] },
};


// C1 actor registry: root.userData.actor = { head, R (world head radius), char } (non-enumerable: userData stays JSON-clonable)
const _ws = new THREE.Vector3();
function actorOf(char, head, r, kind) { return { head, char, kind, get R() { return r * _ws.setFromMatrixScale(head.matrixWorld).x; } }; }
function setActor(root, a) { Object.defineProperty(root.userData, 'actor', { value: a, configurable: true, writable: true, enumerable: false }); }

export class Bear {
  constructor({ palette = 'wojtek', seed = 1, scale = 1, cub = false } = {}) {
    this.p = typeof palette === 'string' ? BEAR[palette] : palette;
    this.seed = seed; this.cub = cub; this.size = scale;
    this.root = new THREE.Group(); this.root.scale.setScalar(scale);
    this._build();
    setActor(this.root, actorOf(this, this.head, 0.3, 'bear'));
  }

  _part(geo, col, parent, th = 0.014) {
    const m = outline(mesh(geo, toonMat(col)), th);
    parent.add(m);
    return m;
  }

  _build() {
    const p = this.p;
    const sph = (r, w = 28, h = 20) => new THREE.SphereGeometry(r, w, h);
    const cap = (r, len) => { const g = new THREE.CapsuleGeometry(r, len, 6, 16); g.translate(0, -len / 2, 0); return g; };
    this.hip = new THREE.Group(); this.hip.position.y = 0.62; this.root.add(this.hip);
    this.spine = new THREE.Group(); this.hip.add(this.spine);

    // body: rump, barrel, a lighter belly, a stub tail
    const rump = this._part(sph(0.36), p.fur, this.spine); rump.position.set(0, 0.02, -0.04); rump.scale.set(1.08, 1.0, 1.0);
    const torso = this._part(sph(0.42), p.fur, this.spine); torso.position.set(0, 0.05, 0.36); torso.scale.set(0.98, 0.95, 1.22);
    const belly = this._part(sph(0.3), p.belly, this.spine, 0.01); belly.position.set(0, -0.17, 0.38); belly.scale.set(0.9, 0.62, 1.2); belly.receiveShadow = false;
    const tail = this._part(sph(0.075, 12, 10), p.fur2, this.spine, 0.01); tail.position.set(0, 0.16, -0.38);
    // fur tufts along the back
    for (let i = 0; i < 4; i++) { const f = this._part(sph(0.09, 10, 8), p.fur2, this.spine, 0.008); f.position.set((i % 2 ? 0.05 : -0.05), 0.41 - i * 0.02, 0.05 + i * 0.2); f.scale.set(1.2, 0.5, 1.4); }

    // upright chest frame at the front end of the spine: shoulders, arms, neck, head
    this.chest = new THREE.Group(); this.chest.position.set(0, 0.02, 0.72); this.spine.add(this.chest);
    const chestM = this._part(sph(0.37), p.fur, this.chest); chestM.scale.set(1.0, 1.02, 0.95);
    this.bib = this._part(sph(0.2, 18, 14), p.belly, this.chest, 0); this.bib.scale.set(1.0, 1.1, 0.45); this.bib.receiveShadow = false;
    this.hump = this._part(sph(0.22), p.fur, this.chest, 0.01);

    // head
    this.neck = new THREE.Group(); this.chest.add(this.neck);
    this.head = new THREE.Group(); this.neck.add(this.head);
    if (this.cub) this.head.scale.setScalar(1.3);
    const skull = this._part(sph(0.3), p.fur, this.head, 0.014); skull.scale.set(1.0, 0.92, 0.95);
    for (const s of [-1, 1]) { const ch = this._part(sph(0.13, 14, 10), p.fur, this.head, 0.01); ch.position.set(s * 0.2, -0.1, 0.08); ch.scale.set(0.9, 0.8, 0.9); }
    const muzzle = this._part(sph(0.15), p.muzzle, this.head, 0.012); muzzle.position.set(0, -0.08, 0.25); muzzle.scale.set(1.05, 0.78, 1.05);
    const nose = this._part(sph(0.058, 16, 12), p.nose, this.head, 0.008); nose.position.set(0, -0.025, 0.395); nose.scale.set(1.35, 0.85, 0.9);
    const shine = mesh(sph(0.016, 8, 6), toonMat('#ffffff'), { cast: false }); shine.position.set(-0.025, 0.02, 0.045); nose.add(shine);
    // mouth: a dark gap and a tongue revealed when the jaw drops
    this.mouthIn = mesh(sph(0.08, 16, 12), toonMat(p.mouth), { cast: false }); this.mouthIn.position.set(0, -0.165, 0.335); this.mouthIn.scale.set(1.05, 0.25, 0.8); this.head.add(this.mouthIn);
    const tongue = mesh(sph(0.05, 12, 10), toonMat(p.tongue), { cast: false }); tongue.position.set(0, -0.045, 0.025); tongue.scale.set(1.1, 0.6, 1.0); this.mouthIn.add(tongue);
    this.jaw = new THREE.Group(); this.jaw.position.set(0, -0.13, 0.17); this.head.add(this.jaw);
    const chin = this._part(sph(0.11, 16, 12), p.muzzle, this.jaw, 0.01); chin.position.set(0, -0.025, 0.1); chin.scale.set(0.95, 0.5, 1.05);
    // smile line under the nose
    const smileG = new THREE.TorusGeometry(0.055, 0.011, 6, 18, Math.PI); smileG.rotateZ(Math.PI);
    this.smile = mesh(smileG, toonMat(p.nose), { cast: false }); this.smile.position.set(0, -0.1, 0.385); this.head.add(this.smile);
    // eyes: open (glossy dots), happy (^ arcs), closed (sleep lines); brows
    this.eyes = [];
    for (const s of [-1, 1]) {
      const g = new THREE.Group(); g.position.set(s * 0.115, 0.06, 0.255); g.rotation.y = s * 0.28; this.head.add(g);
      const open = mesh(sph(0.052, 16, 12), toonMat(p.eye), { cast: false }); open.scale.z = 0.55; g.add(open);
      const hl = mesh(sph(0.016, 8, 6), toonMat('#ffffff'), { cast: false }); hl.position.set(s * -0.012 + 0.01, 0.02, 0.03); open.add(hl);
      const arcG = new THREE.TorusGeometry(0.048, 0.017, 6, 16, Math.PI);
      const happy = mesh(arcG, toonMat(p.eye), { cast: false }); happy.position.z = 0.01; g.add(happy);
      const lineG = new THREE.CapsuleGeometry(0.01, 0.07, 4, 8); lineG.rotateZ(Math.PI / 2);
      const shut = mesh(lineG, toonMat(p.eye), { cast: false }); shut.position.z = 0.015; g.add(shut);
      const brow = mesh(new THREE.CapsuleGeometry(0.014, 0.07, 4, 8).rotateZ(Math.PI / 2), toonMat(p.fur2), { cast: false }); brow.position.set(0, 0.085, 0.02); g.add(brow);
      this.eyes.push({ g, open, happy, shut, brow, s });
    }
    // round ears
    this.ears = [];
    for (const s of [-1, 1]) {
      const piv = new THREE.Group(); piv.position.set(s * 0.21, 0.22, -0.03); this.head.add(piv);
      const e = this._part(sph(0.1, 16, 12), p.fur, piv, 0.01); e.scale.set(1, 1, 0.55);
      const inn = mesh(sph(0.062, 12, 10), toonMat(p.inner), { cast: false }); inn.position.set(0, -0.005, 0.04); inn.scale.set(1, 1, 0.4); piv.add(inn);
      this.ears.push({ piv, s });
    }
    this.hatG = new THREE.Group(); this.hatG.position.set(0, 0.25, -0.01); this.head.add(this.hatG);

    // arms (front legs): shoulder -> elbow -> paw, hanging down in the upright chest frame
    this.arms = [];
    for (const s of [-1, 1]) { // -1 = his right (x negative when facing +z)
      const sh = new THREE.Group(); sh.position.set(s * 0.25, -0.02, 0.05); this.chest.add(sh);
      this._part(cap(0.115, 0.24), p.fur, sh);
      const el = new THREE.Group(); el.position.y = -0.27; sh.add(el);
      this._part(cap(0.1, 0.22), p.fur, el);
      const paw = new THREE.Group(); paw.position.y = -0.28; el.add(paw);
      const pm = this._part(sph(0.1, 16, 12), p.fur2, paw, 0.01); pm.scale.set(1.05, 0.75, 1.25); pm.position.z = 0.03;
      const pad = mesh(sph(0.06, 12, 8), toonMat(p.pad), { cast: false }); pad.position.set(0, -0.06, 0.03); pad.scale.set(1, 0.4, 1.2); paw.add(pad);
      for (let k = -1; k <= 1; k++) { const cl = mesh(new THREE.ConeGeometry(0.014, 0.045, 6), toonMat('#efe2c8'), { cast: false }); cl.position.set(k * 0.04, -0.04, 0.14); cl.rotation.x = Math.PI / 2 + 0.6; paw.add(cl); }
      this.arms.push({ sh, el, paw, s, side: s });
    }
    // hind legs, hanging from the hip (not the spine): big haunch, shin, long flat foot
    this.legs = [];
    for (const s of [-1, 1]) {
      const piv = new THREE.Group(); piv.position.set(s * 0.24, 0, 0); this.hip.add(piv);
      const haunch = this._part(sph(0.21), p.fur, piv); haunch.position.y = -0.06; haunch.scale.set(0.85, 1.1, 1.1);
      this._part(cap(0.11, 0.26), p.fur, piv).position.y = -0.08;
      const knee = new THREE.Group(); knee.position.y = -0.34; piv.add(knee);
      this._part(cap(0.1, 0.16), p.fur, knee);
      const foot = this._part(sph(0.1, 16, 12), p.fur2, knee, 0.01); foot.position.set(0, -0.235, 0.08); foot.scale.set(1.05, 0.55, 1.65);
      this.legs.push({ piv, knee, s });
    }
  }

  // world positions: a paw (side -1 = his right) and the mouth
  paw(side = -1) { this.root.updateMatrixWorld(true); return this.arms.find((a) => a.side === side).paw.getWorldPosition(new THREE.Vector3()); }
  mouthPos() { this.root.updateMatrixWorld(true); return this.head.localToWorld(new THREE.Vector3(0, -0.13, 0.36)); }

  update(t, o = {}) {
    const stand = o.stand || 0, sit = o.sit || 0, lie = o.lie || 0, walk = o.walk || 0;
    const ph = t * (o.speed || 7) + this.seed * 1.3;
    const sw = Math.sin(ph), cw = Math.cos(ph);
    const upright = Math.max(stand, sit);
    // posture: the spine pitches up to stand (90°) or sit (70°); lying flattens everything onto the ground
    const spineRx = -Math.PI / 2 * stand - 1.22 * sit * (1 - stand);
    this.spine.rotation.x = spineRx + walk * (1 - upright) * 0.03 * Math.sin(ph * 2) + (o.lean || 0);
    this.spine.rotation.z = walk * stand * 0.06 * sw;
    this.chest.rotation.x = -this.spine.rotation.x;
    this.chest.rotation.z = -this.spine.rotation.z * 0.5;
    this.hip.position.y = 0.62 + stand * 0.04 - sit * 0.36 * (1 - stand) - lie * 0.36 + walk * 0.025 * Math.abs(cw);
    this.hip.position.z = -sit * 0.1 * (1 - stand);
    // hump on the shoulders: on top on all fours, behind the neck when upright
    this.hump.position.set(0, 0.22 - 0.1 * upright, -0.03 - 0.17 * upright);
    this.bib.position.set(0, -0.06 + 0.06 * upright, 0.26);
    // head: forward and low on all fours, on top of the chest when upright, resting on the paws when lying
    this.neck.position.set(0, 0.17 + 0.25 * upright - 0.12 * lie, 0.34 - 0.24 * upright + 0.08 * lie);
    const look = o.look || [0, 0];
    this.head.rotation.set(-(look[1] || 0) + 0.04 * Math.sin(t * 1.7 + this.seed) + walk * 0.05 * Math.sin(ph * 2) + lie * 0.2, (look[0] || 0) + 0.05 * Math.sin(t * 0.9 + this.seed), o.tilt || 0);
    // breathing
    const br = 1 + 0.015 * Math.sin(t * (lie ? 1.6 : 2.4) + this.seed);
    this.spine.scale.set(br, br, 1);

    // hind legs: walking (diagonal gait on all fours, alternate when upright), sitting (stuck out in front), lying (splayed back)
    for (const L of this.legs) {
      const k = L.s > 0 ? sw : -sw;
      let rx = walk * 0.5 * k, kn = walk * 0.35 * Math.max(0, k);
      rx = rx * (1 - sit) - 1.35 * sit * (1 - stand);
      kn = kn * (1 - sit) + 0.1 * sit;
      rx = rx * (1 - lie) + 1.35 * lie; kn = kn * (1 - lie) - 0.2 * lie;
      L.piv.rotation.set(rx, 0, L.s * 0.08 * sit + L.s * 0.25 * lie);
      L.knee.rotation.x = kn;
    }
    // arms: legs on all fours, posed when upright, reaching forward when lying
    const pose = POSE[o.pose] || POSE.rest, kp = o.k ?? 1;
    for (const a of this.arms) {
      const base = a.side < 0 ? 'R' : 'L';
      const P = (a.side < 0 ? o.armR : o.armL) || pose[base];
      const R0 = POSE.rest[base];
      const up = [R0[0] + (P[0] - R0[0]) * kp, R0[1] + (P[1] - R0[1]) * kp, R0[2] + (P[2] - R0[2]) * kp];
      const k = a.side < 0 ? -sw : sw; // diagonal: his right front with his left hind
      const quad = [walk * 0.5 * k, 0.05, -walk * 0.45 * Math.max(0, -k)];
      const ly = [-1.45, 0.25, -0.15];
      const m = (i) => (quad[i] * (1 - upright) + up[i] * upright) * (1 - lie) + ly[i] * lie;
      let rx = m(0), spread = m(1), el = m(2);
      if (o.pose === 'wave' && upright > 0.5) el += Math.sin(t * 10) * 0.35 * (a.side < 0 ? 1 : 0);
      if (walk && upright > 0.5 && !o.pose) rx += walk * 0.3 * -k;
      a.sh.rotation.set(rx, 0, a.side * spread);
      a.el.rotation.set(el, 0, 0);
    }

    // face
    const ex = o.expr || 'neutral';
    const blink = o.blink || 0;
    const mouth = Math.max(o.mouth || 0, ex === 'shock' ? 0.55 : 0, ex === 'happy' ? 0.25 : 0, ex === 'grin' ? 0.32 : 0, ex === 'angry' && o.roar ? 0.9 : 0);
    this.jaw.rotation.x = mouth * 0.5;
    this.mouthIn.scale.y = 0.25 + mouth * 0.9;
    this.mouthIn.visible = mouth > 0.05;
    this.smile.visible = mouth < 0.12;
    this.smile.scale.set(1, ex === 'sad' ? -0.7 : 1, 1);
    this.smile.position.y = ex === 'sad' ? -0.145 : -0.1;
    for (const e of this.eyes) {
      const shut = ex === 'sleep' || blink > 0.5, happy = !shut && (ex === 'happy' || ex === 'proud');
      e.open.visible = !shut && !happy; e.happy.visible = happy; e.shut.visible = shut;
      const big = ex === 'shock' ? 1.25 : 1;
      e.open.scale.set(big, big * (ex === 'sad' ? 0.8 : 1) * (1 - 0.8 * Math.min(1, blink * 2)), 0.55 * big);
      // brows: shock up, angry in and down, sad up in the middle
      const by = ex === 'shock' ? 0.115 : ex === 'angry' ? 0.07 : 0.085;
      const bz = ex === 'angry' ? e.s * 0.45 : ex === 'sad' ? -e.s * 0.45 : ex === 'shock' ? -e.s * 0.15 : 0;
      e.brow.position.y = by; e.brow.rotation.z = bz;
    }
    for (const E of this.ears) E.piv.rotation.set(-(o.ears || 0) * 0.4, 0, E.s * (0.1 + 0.08 * Math.sin(t * 0.7 + this.seed) * (ex === 'sleep' ? 0 : 1)));
  }
}
