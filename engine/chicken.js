import * as THREE from 'three';
import { toonMat, outline, outlineMat, mesh } from './toon.js';

// A cartoon chicken (~0.8 m to the top of the comb at scale 1), facing +z, feet on y = 0.
// Built from outlined toon parts so it sits next to the cartoon people. Drive it every frame:
//   hen.update(t, { walk, peck, flap, wings, preen, crow, choke, sit, tuck, look: [yaw, pitch], fat, beak });
// headless: true gives a neat feathered neck stump instead of a head (no gore).
// xray: true draws it as a glowing see-through diagram with the brain stem and the jugular inside.

export const CHICK = {
  mike: { body: '#f4ecd9', wing: '#eadfc6', wing2: '#d8c9a6', tail: '#d98e2a', tail2: '#a8641a', hackle: '#ecb85c', leg: '#f0c02e', comb: '#d8322a', beak: '#f0b030', stump: '#f0a6a0' },
  brown: { body: '#a9582c', wing: '#8e4522', wing2: '#6e3418', tail: '#2c2a2a', tail2: '#1e3a30', hackle: '#d88a34', leg: '#e8b830', comb: '#d8322a', beak: '#e8b040' },
  white: { body: '#f7f5ef', wing: '#ebe7dd', wing2: '#d8d2c4', tail: '#efebe2', tail2: '#dcd6c8', hackle: '#f7f5ef', leg: '#f0c02e', comb: '#d8322a', beak: '#f0b030' },
  black: { body: '#33333c', wing: '#2a2a32', wing2: '#1e1e24', tail: '#1c2c28', tail2: '#16221e', hackle: '#44444f', leg: '#6a6a60', comb: '#d8322a', beak: '#6a6050' },
  speck: { body: '#d8c8a8', wing: '#b8a47e', wing2: '#8a7452', tail: '#5a4a32', tail2: '#3a2e1e', hackle: '#e8d6ae', leg: '#e8b830', comb: '#d8322a', beak: '#e8b040' },
  metal: { body: '#b8844e', wing: '#8a5a34', wing2: '#6a4426', tail: '#5e3c24', tail2: '#7a5030', hackle: '#d8a866', leg: '#6a4a30', comb: '#6a4a2e', beak: '#6a4a2e', stump: '#c89070' },
};

const XRAY = () => new THREE.MeshBasicMaterial({ color: '#7fd8ff', transparent: true, opacity: 0.16, depthWrite: false });
const XRAY_EDGE = () => outlineMat(0.009, 0x9fe8ff);


// C1 actor registry: root.userData.actor = { head, R (world head radius), char } (non-enumerable: userData stays JSON-clonable)
const _ws = new THREE.Vector3();
function actorOf(char, head, r, kind) { return { head, char, kind, get R() { return r * _ws.setFromMatrixScale(head.matrixWorld).x; } }; }
function setActor(root, a) { Object.defineProperty(root.userData, 'actor', { value: a, configurable: true, writable: true, enumerable: false }); }

export class Chicken {
  constructor({ palette = 'mike', headless = false, rooster = true, xray = false, seed = 1, scale = 1 } = {}) {
    this.p = typeof palette === 'string' ? CHICK[palette] : palette;
    this.headless = headless; this.rooster = rooster; this.xray = xray; this.seed = seed;
    this.size = scale;
    this.root = new THREE.Group(); this.root.scale.setScalar(scale);
    this._build();
    setActor(this.root, actorOf(this, this.head || this.neckTip, this.head ? 0.09 : 0.06, 'chicken'));
  }

  _part(geo, col, parent, th = 0.008, o = {}) {
    let m;
    if (this.xray && !o.solid) {
      m = mesh(geo, this._xm || (this._xm = XRAY()), { cast: false });
      const e = new THREE.Mesh(geo, XRAY_EDGE()); e.userData.outline = true; m.add(e);
    } else {
      m = mesh(geo, o.mat || toonMat(col, o.emissive ? { emissive: o.emissive, emissiveIntensity: o.ei ?? 0.6 } : {}));
      if (th > 0) outline(m, th);
    }
    parent.add(m);
    return m;
  }

  _build() {
    const p = this.p, R = this.rooster;
    const sph = (r, w = 20, h = 14) => new THREE.SphereGeometry(r, w, h);
    this.hip = new THREE.Group(); this.hip.position.y = 0.36; this.root.add(this.hip);
    this.bodyG = new THREE.Group(); this.hip.add(this.bodyG);
    this.fatG = new THREE.Group(); this.bodyG.add(this.fatG);

    // body + plump breast
    const body = this._part(sph(0.2, 28, 20), p.body, this.fatG, 0.012); body.scale.set(0.88, 0.82, 1.18);
    const breast = this._part(sph(0.15, 24, 18), p.body, this.fatG, 0.01); breast.position.set(0, 0.0, 0.12); breast.scale.set(1, 1.08, 0.95);

    // tail: arched sickle feathers (rooster) or a short perky tuft (hen)
    this.tail = new THREE.Group(); this.tail.position.set(0, 0.06, -0.17); this.fatG.add(this.tail);
    const sickle = (len, w, col, spread, lift) => {
      const pts = [[0, 0, 0], [0, 0.12, -0.03], [0, 0.21, -0.11], [0, 0.22, -0.21], [0, 0.15, -0.28]].map(([x, y, z]) => new THREE.Vector3(x, y * len * lift, z * len));
      const geo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 18, w, 8, false);
      // taper: thin at the root, wide in the middle, round tip
      const pos = geo.attributes.position, cp = new THREE.CatmullRomCurve3(pts).getSpacedPoints(18);
      for (let i = 0; i < pos.count; i++) { const ring = Math.floor(i / 9), u = ring / 18, c = cp[Math.min(18, ring)], k = 0.35 + 0.9 * Math.sin(Math.PI * Math.min(1, u * 1.15)); pos.setXYZ(i, c.x + (pos.getX(i) - c.x) * k * 0.45, c.y + (pos.getY(i) - c.y) * k, c.z + (pos.getZ(i) - c.z) * k); }
      geo.computeVertexNormals();
      const piv = new THREE.Group(); piv.rotation.z = spread; this.tail.add(piv);
      this._part(geo, col, piv, 0.006);
    };
    if (R) {
      sickle(1.25, 0.034, p.tail2, 0, 1.15);
      sickle(1.1, 0.032, p.tail, -0.32, 1.0); sickle(1.1, 0.032, p.tail, 0.32, 1.0);
      sickle(0.9, 0.03, p.tail2, -0.6, 0.85); sickle(0.9, 0.03, p.tail2, 0.6, 0.85);
    } else {
      for (const [x, col] of [[0, p.tail], [-0.05, p.tail2], [0.05, p.tail2]]) {
        const piv = new THREE.Group(); piv.position.x = x; piv.rotation.set(-0.75, 0, x * 4); this.tail.add(piv);
        const f = this._part(new THREE.SphereGeometry(1, 16, 12), col, piv, 0.006); f.scale.set(0.035, 0.12, 0.07); f.position.y = 0.09;
      }
    }

    // wings, hinged at the shoulder
    this.wings = [];
    for (const s of [-1, 1]) {
      const piv = new THREE.Group(); piv.position.set(s * 0.15, 0.07, 0.07); this.fatG.add(piv);
      const w = this._part(sph(0.13, 20, 14), p.wing, piv, 0.008); w.scale.set(0.32, 0.78, 1.3); w.position.set(s * 0.02, -0.05, -0.08); w.rotation.x = 0.18;
      const tip = this._part(sph(0.08, 14, 10), p.wing2, piv, 0.006); tip.scale.set(0.3, 0.6, 1.3); tip.position.set(s * 0.025, -0.09, -0.19); tip.rotation.x = 0.3;
      this.wings.push({ piv, s });
    }

    // neck and head
    this.neckG = new THREE.Group(); this.neckG.position.set(0, 0.1, 0.15); this.neckG.rotation.order = 'YXZ'; this.bodyG.add(this.neckG);
    const NL = this.headless ? 0.17 : 0.2;
    const ng = new THREE.CylinderGeometry(0.058, 0.092, NL, 18, 3); ng.translate(0, NL / 2, 0);
    this._part(ng, p.hackle, this.neckG, 0.009);
    // hackle ruff over the shoulders
    const ruff = this._part(sph(0.1, 18, 12), p.hackle, this.neckG, 0.008); ruff.scale.set(1.05, 0.7, 1.0); ruff.position.y = 0.04;
    this.neckTip = new THREE.Group(); this.neckTip.position.y = NL; this.neckG.add(this.neckTip);
    if (this.headless) {
      // a tidy pink stump in a collar of hackle feathers
      const cap = this._part(sph(0.052, 18, 10), p.stump || '#f0a6a0', this.neckTip, 0.007); cap.scale.set(1, 0.55, 1);
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * Math.PI * 2, piv = new THREE.Group(); piv.rotation.set(0, a, 0); this.neckTip.add(piv);
        const f = this._part(new THREE.ConeGeometry(0.024, 0.07, 8), p.hackle, piv, 0.005); f.position.set(0, 0.0, 0.052); f.rotation.x = 0.55;
      }
      this.head = null;
    } else {
      const head = new THREE.Group(); head.position.set(0, 0.02, 0.02); head.rotation.order = 'YXZ'; this.neckTip.add(head); this.head = head;
      const skull = this._part(sph(0.085, 22, 16), p.body === p.hackle ? p.body : p.hackle, head, 0.009); skull.scale.set(0.9, 0.95, 1.05);
      const cs = R ? [[0.06, 0.035, 0.11], [0.02, 0.042, 0.125], [-0.022, 0.038, 0.118], [-0.058, 0.03, 0.1]] : [[0.04, 0.022, 0.09], [0.005, 0.026, 0.1], [-0.03, 0.022, 0.09]];
      for (const [z, r, y] of cs) this._part(sph(r, 12, 10), p.comb, head, 0.006).position.set(0, y, z);
      for (const s of [-1, 1]) { const w = this._part(sph(R ? 0.026 : 0.018, 12, 10), p.comb, head, 0.005); w.scale.set(0.8, 1.4, 0.8); w.position.set(s * 0.016, -0.07, 0.07); }
      this.beakU = new THREE.Group(); this.beakU.position.set(0, 0.0, 0.075); head.add(this.beakU);
      const bu = this._part(new THREE.ConeGeometry(0.03, 0.075, 12), p.beak, this.beakU, 0.006); bu.rotation.x = Math.PI / 2; bu.scale.set(1, 1, 0.6); bu.position.set(0, 0.006, 0.03);
      this.beakL = new THREE.Group(); this.beakL.position.set(0, -0.012, 0.072); head.add(this.beakL);
      const bl = this._part(new THREE.ConeGeometry(0.022, 0.055, 10), p.beak, this.beakL, 0.005); bl.rotation.x = Math.PI / 2; bl.scale.set(1, 1, 0.5); bl.position.set(0, -0.004, 0.022);
      this.eyes = [];
      for (const s of [-1, 1]) {
        const eg = new THREE.Group(); eg.position.set(s * 0.05, 0.022, 0.045); head.add(eg);
        const w = this._part(sph(0.03, 14, 10), '#ffffff', eg, 0.005, { solid: true }); w.scale.set(0.7, 1, 1);
        const pu = mesh(sph(0.015, 10, 8), new THREE.MeshBasicMaterial({ color: '#111111' }), { cast: false }); pu.position.set(s * 0.016, 0.002, 0.014); eg.add(pu);
        this.eyes.push(eg);
      }
    }

    // legs (on the hip, so they bob with it)
    this.legs = [];
    for (const s of [-1, 1]) {
      const piv = new THREE.Group(); piv.position.set(s * 0.075, -0.1, 0.02); this.hip.add(piv);
      const thigh = this._part(sph(0.075, 16, 12), p.body, piv, 0.008); thigh.scale.set(0.85, 1.15, 1); thigh.position.y = 0.0;
      const knee = new THREE.Group(); knee.position.y = -0.06; piv.add(knee);
      const sg = new THREE.CylinderGeometry(0.017, 0.015, 0.2, 8); sg.translate(0, -0.1, 0);
      this._part(sg, p.leg, knee, 0.006);
      const foot = new THREE.Group(); foot.position.y = -0.2; knee.add(foot);
      for (const a of [-0.45, 0, 0.45, Math.PI]) {
        const tg = new THREE.CapsuleGeometry(0.011, a === Math.PI ? 0.04 : 0.065, 3, 6); tg.rotateX(Math.PI / 2); tg.translate(0, 0, a === Math.PI ? 0.03 : 0.045);
        const toe = this._part(tg, p.leg, foot, 0.005); toe.rotation.y = a;
      }
      this.legs.push({ piv, knee, foot, s });
    }

    // xray insides: spine, brain stem and the jugular that the axe missed
    if (this.xray) {
      const glow = (col) => new THREE.MeshBasicMaterial({ color: col });
      for (let i = 0; i < 7; i++) { const v = mesh(sph(0.016, 10, 8), glow('#eaf6ff'), { cast: false }); v.position.set(0, 0.02 + i * 0.024, -0.03); this.neckG.add(v); }
      const vg = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0.03, -0.02, 0.02), new THREE.Vector3(0.035, 0.08, 0.03), new THREE.Vector3(0.03, NL - 0.01, 0.015)]), 16, 0.011, 8);
      this.vein = mesh(vg, glow('#ff4a5a'), { cast: false }); this.neckG.add(this.vein);
      this.brain = mesh(sph(0.04, 16, 12), glow('#ff9ad0'), { cast: false }); this.brain.scale.set(1, 1.3, 1); this.brain.position.set(0, NL - 0.03, -0.01); this.neckG.add(this.brain);
    }

    // halo for the epilogue
    this.halo = mesh(new THREE.TorusGeometry(0.11, 0.016, 10, 32), toonMat('#ffd84a', { emissive: '#ffcc33', emissiveIntensity: 0.9 }), { cast: false });
    this.halo.rotation.x = Math.PI / 2; this.halo.position.y = 0.12; this.halo.visible = false; this.neckTip.add(this.halo);
    this.root.traverse((o) => { if (o.isMesh && !o.userData.outline && !this.xray) { o.castShadow = true; o.receiveShadow = true; } });
  }

  // world position of the top of the neck (feeding point)
  tip() { this.root.updateMatrixWorld(true); return this.neckTip.getWorldPosition(new THREE.Vector3()); }

  update(t, o = {}) {
    const walk = o.walk || 0, peck = o.peck || 0, flap = o.flap || 0, preen = o.preen || 0, crow = o.crow || 0;
    const choke = o.choke || 0, sit = o.sit || 0, tuck = o.tuck || 0, wingsOut = o.wings || 0;
    const ph = t * (o.speed || 11) + this.seed * 1.7;
    const sw = Math.sin(ph), step = Math.abs(Math.cos(ph));
    // hip: walk bob, sitting lowers the body onto the ground
    this.hip.position.y = 0.36 - sit * 0.2 + walk * 0.025 * step;
    this.hip.rotation.z = walk * 0.06 * sw;
    for (const L of this.legs) {
      const k = L.s > 0 ? sw : -sw;
      L.piv.rotation.x = walk * 0.55 * k - sit * 0.9;
      L.knee.rotation.x = walk * 0.4 * Math.max(0, -k) + sit * 1.9;
      L.foot.rotation.x = -walk * 0.3 * k - sit * 1.0;
      L.piv.visible = sit < 0.95;
    }
    // body posture
    const jit = (f, k) => Math.sin(t * f + this.seed * k);
    this.bodyG.rotation.x = peck * 0.42 - crow * 0.32 + tuck * 0.1 + choke * 0.12 * jit(23, 2) + walk * 0.04 * Math.sin(ph * 2);
    this.bodyG.rotation.z = choke * 0.1 * jit(17, 3);
    const fat = o.fat || 1;
    this.fatG.scale.set(fat, 1 + (fat - 1) * 0.8, 1 + (fat - 1) * 0.7);
    this.fatG.position.y = (fat - 1) * 0.06;
    this.neckG.position.set(0, 0.1 + (fat - 1) * 0.12, 0.15 + (fat - 1) * 0.15);
    // neck: chickens bob the head as they walk; pecks dip it to the ground
    const bob = walk * 0.18 * Math.sin(ph * 2);
    const peckDip = peck * (0.55 + 0.45 * Math.max(0, Math.sin(t * (o.peckRate || 9) + this.seed)));
    let pitch = -0.15 + bob + peckDip * 1.25 - crow * 0.55 + tuck * 1.25 + preen * 1.05;
    let yaw = preen * (o.preenSide || 1) * 2.1 + tuck * 2.4 * (o.preenSide || 1);
    pitch += choke * 0.45 * jit(29, 1) + crow * 0.12 * jit(31, 4);
    yaw += choke * 0.5 * jit(19, 5) + (o.neckYaw || 0);
    this.neckG.rotation.set(pitch + (o.neckPitch || 0), yaw, crow * 0.08 * jit(13, 6));
    this.neckG.scale.y = 1 + crow * 0.35 + choke * 0.08 * jit(37, 7);
    // wings
    const flapA = flap * (0.5 + 0.5 * Math.sin(t * (o.flapRate || 26))) * 1.2 + wingsOut * 0.9 + crow * 0.35 + choke * (0.6 + 0.6 * Math.sin(t * 31 + 1));
    const preenLift = preen * 0.5;
    for (const W of this.wings) {
      W.piv.rotation.z = W.s * (flapA + (W.s === (o.preenSide || 1) ? preenLift : 0));
      W.piv.rotation.x = -flapA * 0.2;
    }
    // head
    if (this.head) {
      const look = o.look || [0, 0];
      this.head.rotation.set(look[1] - pitch * 0.55 + peckDip * 0.4, look[0], 0);
      const open = Math.max(o.beak || 0, crow * (0.6 + 0.4 * Math.sin(t * 20)));
      this.beakL.rotation.x = open * 0.5; this.beakU.rotation.x = -open * 0.2;
      const blink = o.blink ?? 0;
      for (const e of this.eyes) e.scale.y = 1 - 0.9 * blink;
    }
    this.halo.visible = !!o.halo;
    if (o.halo) this.halo.position.y = 0.13 + 0.015 * Math.sin(t * 3);
    if (this.brain) { const g = 1 + 0.12 * Math.sin(t * 6); this.brain.scale.set(g, 1.3 * g, g); }
  }
}
