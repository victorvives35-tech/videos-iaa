import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { toonMat, outline, mesh, checkerTex } from './toon.js';
import { clamp, lerp, smooth } from './timeline.js';
import { hash as lh, ev, evT, spring, fbm, pulse, beatEnv, wobble, babble, persona as makePersona, wrap, TAU } from './life.js';

// A cartoon character: white round head with a drawn face, stick limbs,
// chunky outlined clothes. Everything is driven by update(t, state).

export const PALETTES = {
  hero: {
    skin: '#f7f3ec', top: '#2f6fe0', top2: '#2457b5', hat: '#f2b630', hatTrim: '#d9951c',
    pom: null, glove: '#5a3a26', boot: '#7b4a2b', hatStyle: 'beanie', strings: '#ffffff', phones: true,
  },
  soldier: {
    skin: '#f2efe8', top: '#6f7a4a', top2: '#545d37', hat: '#5d6a3c', hatTrim: '#3f4828',
    pom: null, glove: '#3a2f25', boot: '#3a2f25', hatStyle: 'helmet', strings: null,
  },
  farmer: {
    skin: '#f2efe8', top: '#3d6fa8', top2: '#2e5684', hat: '#c9a25a', hatTrim: '#8c6a2e',
    pom: null, glove: '#6b4a2a', boot: '#5b3a22', hatStyle: 'straw', strings: null,
  },
  mannequin: {
    skin: '#d9d9d9', top: '#bdbdbd', top2: '#a9a9a9', hat: null, hatTrim: null,
    pom: null, glove: '#9a9a9a', boot: '#2a2a2a', hatStyle: null, strings: null, mannequin: true,
  },
};

export const WALK_W = 8.6; // walk cycle angular speed (rad/s): one step every ~0.37 s

export const POSES = {
  // [shoulder rx, shoulder rz, elbow rx] for right and left arm; legs rx; hips bob
  idle:    { R: [0.05, -0.28, -0.35], L: [0.05, 0.28, -0.35] },
  talk:    { R: [-0.75, -0.35, -1.1], L: [0.05, 0.3, -0.4] },
  point:   { R: [-1.45, -0.2, -0.05], L: [0.1, 0.3, -0.5] },
  open:    { R: [-0.7, -0.95, -0.55], L: [-0.7, 0.95, -0.55] },
  shrug:   { R: [-0.35, -0.75, -1.75], L: [-0.35, 0.75, -1.75] },
  tap:     { R: [0.05, -0.3, -0.4], L: [-0.45, 1.3, -0.3] },
  cheer:   { R: [-0.3, -2.55, -0.25], L: [-0.3, 2.55, -0.25] },
  flail:   { R: [-0.6, -2.3, -0.9], L: [-0.2, 2.1, -1.2] },
  run:     { R: [0, -0.3, -1.4], L: [0, 0.3, -1.4] },
  stiff:   { R: [0.0, -0.12, 0], L: [0.0, 0.12, 0] },
  tpose:   { R: [0.0, -1.5, 0], L: [0.0, 1.5, 0] },
  aim:     { R: [-1.25, -0.05, -0.35], L: [-1.35, 0.45, -0.55] },
  hold:    { R: [-0.55, -0.12, -1.05], L: [-0.55, 0.12, -1.05] },
  salute:  { R: [-0.15, -1.35, -2.35], L: [0.05, 0.28, -0.35] },
  hips:    { R: [0.25, -0.65, -1.9], L: [0.25, 0.65, -1.9] },
  facepalm:{ R: [-1.45, -0.02, -2.0], L: [0.05, 0.28, -0.4] },
  wave:    { R: [-0.2, -2.3, -0.7], L: [0.05, 0.28, -0.35] },
};
// extra poses, only seen by characters with the life layer on (old stories never reach this table)
export const LIFE_POSES = {
  ...POSES,
  think:   { R: [-0.95, -0.05, -2.35], L: [-0.35, 0.45, -1.75] },  // hand to the chin, the other arm across the belly
  pocket:  { R: [0.5, -0.12, -0.95], L: [0.5, 0.12, -0.95] },     // hands behind the back
  cower:   { R: [-1.15, -0.25, -2.3], L: [-1.15, 0.25, -2.3] },    // forearms up in front of the face
  present: { R: [-0.6, -0.75, -0.3], L: [0.05, 0.28, -0.35] },     // one open arm out to the side, showing something
  scratch: { R: [-0.9, -1.05, -2.45], L: [0.05, 0.28, -0.4] },     // a hand at the side of the head
  fist:    { R: [-0.15, -1.25, -2.15], L: [0.05, 0.28, -0.35] },   // a fist raised (fist pump)
  belly:   { R: [-0.35, -0.2, -1.5], L: [-0.35, 0.2, -1.5] },      // both hands on the belly (laughing)
  armsUp:  { R: [-0.6, -2.7, -0.15], L: [-0.6, 2.7, -0.15] },      // both arms straight up
};
const _vR = new THREE.Vector3();
const _v1 = new THREE.Vector3(), _v2 = new THREE.Vector3(), _v3 = new THREE.Vector3(), _m1 = new THREE.Matrix4(), _q1 = new THREE.Quaternion(), _e1 = new THREE.Euler(), _e2 = new THREE.Euler();

// motor 2 face: every expression as numbers (engine/character.js _drawFace2). brow: [[y, tilt] right eye, [y, tilt] left eye],
// mouth: a closed curve [x0, y0, cx, cy, x1, y1] (relative to the mouth centre) | 'D' (always open, happy) | 'o' (shock).
const FACE2 = {
  neutral: { big: 1, pr: 17, lid: 0, tilt: 0, low: 0, brow: [[92, 0.05], [92, -0.05]], arch: 12, mouth: [-48, 0, 0, 30, 48, 0], lift: 0 },
  smirk: { big: 1, pr: 17, lid: 0.42, tilt: 0.12, low: 0.14, brow: [[76, 0.2], [104, -0.12]], arch: 12, mouth: [-50, 6, 5, 22, 52, -14], lift: 10 },
  shock: { big: 1.18, pr: 11, lid: 0, tilt: 0, low: 0, brow: [[70, 0.12], [70, -0.12]], arch: 12, mouth: 'o', lift: 0 },
  happy: { big: 1, pr: 17, lid: 0, tilt: 0, low: 0, brow: [[80, 0.1], [80, -0.1]], arch: 12, mouth: 'D', lift: 0, happyEye: 1 },
  bored: { big: 1, pr: 17, lid: 0.55, tilt: 0, low: 0.06, brow: [[114, 0], [114, 0]], arch: 0, mouth: [-40, 0, 0, 0, 40, 0], lift: 0 },
  angry: { big: 1, pr: 17, lid: 0.35, tilt: -0.35, low: 0.12, brow: [[104, -0.3], [104, 0.3]], arch: 12, mouth: [-48, 0, 0, 30, 48, 0], lift: 0 },
  sad: { big: 1, pr: 17, lid: 0.3, tilt: 0.3, low: 0, brow: [[86, 0.32], [86, -0.32]], arch: 12, mouth: [-40, 16, 0, -8, 40, 16], lift: 0 },
  tired: { big: 1, pr: 17, lid: 0.5, tilt: 0.1, low: 0.04, brow: [[100, 0.15], [100, -0.15]], arch: 12, mouth: [-40, 16, 0, -8, 40, 16], lift: 0 },
  dizzy: { big: 1, pr: 17, lid: 0, tilt: 0, low: 0, brow: [[92, 0.05], [92, -0.05]], arch: 12, mouth: [-48, 0, 0, 30, 48, 0], lift: 0 },
};
// motor 3: a keyword hand beat around its word (x = t - word start): wind-up, strike just after the word starts, damped settle
const accent3 = (x) => (x < -0.2 || x > 0.8 ? 0 : x < -0.03 ? smooth((x + 0.2) / 0.17) : x < 0.06 ? lerp(1, -0.4, smooth((x + 0.03) / 0.09))
  : -0.4 * Math.exp(-(x - 0.06) / 0.12) * Math.cos(TAU * 2.2 * (x - 0.06)));
// eye shapes that cannot morph into each other (the take closes the eyes across the switch)
const eyeShape = (e) => (e === 'happy' ? 1 : e === 'dizzy' ? 2 : 0);

export class Character {
  // The life layer (breathing, weight shift, blinks, saccades, gaze, gesture beats, gait, dangles) is OPT-IN:
  // Character.life = 1 turns it on for every character, c.life = true | { listen, weight, beats, gaze, sacc, blink, dangle }
  // (false to switch a key off) turns it on for one. With it off, applyPose/drawFace run exactly the old code.
  static life = 0;
  // motor version (engine/story.js sets it from "@motor: 2"): 2 = parametric face (morphs between expressions, catchlights,
  // lids that follow the gaze, lower lids and cheeks), automatic expression takes and a body that follows the voice.
  static motor = 1;
  static _ws = 0;    // motor 2: the window sample being evaluated (engine/story.js)
  static all = [];   // every character built on this page (registry)
  static tl = null;  // the Timeline, for word beats and lips (engine/people.js sets it)
  static _frame = 0; static _rendered = false; static _hooked = false; static cam = null;

  constructor({ palette = 'hero', seed = 1, scale = 1 } = {}) {
    this.p = typeof palette === 'string' ? PALETTES[palette] : palette;
    this.seed = seed;
    this.root = new THREE.Group();
    this.root.scale.setScalar(scale);
    this.root.userData.keepColor = !this.p.mannequin;
    this.expr = 'neutral';
    this.dangles = [];
    this._painting = true; // the constructor always paints the neutral face
    this._build();
    this._painting = false;
    this.persona = makePersona(seed);
    Character.all.push(this);
    // C1 actor registry (non-enumerable, so cloning/serialising userData never walks into it)
    const self = this;
    Object.defineProperty(this.root.userData, 'actor', { configurable: true, writable: true, enumerable: false,
      value: { head: this.head, get R() { return 0.42 * _vR.setFromMatrixScale(self.head.matrixWorld).x; }, char: this, kind: 'person' } });
  }

  _build() {
    const p = this.p;
    const black = new THREE.MeshBasicMaterial({ color: 0x0b0b0b });
    const stick = (len, r = 0.024) => {
      const g = new THREE.CylinderGeometry(r, r, len, 8);
      g.translate(0, -len / 2, 0);
      return mesh(g, black);
    };
    this.hips = new THREE.Group(); this.hips.position.y = 0.6; this.root.add(this.hips);

    // legs
    this.legs = [];
    for (const side of [-1, 1]) {
      const pivot = new THREE.Group(); pivot.position.set(side * 0.11, 0, 0);
      const knee = new THREE.Group(); knee.position.y = -0.29;
      pivot.add(stick(0.3)); knee.add(stick(0.27));
      const boot = outline(mesh(new RoundedBoxGeometry(0.17, 0.12, 0.27, 3, 0.05), toonMat(p.boot)), 0.012);
      boot.position.set(0, -0.27, 0.05);
      // laces
      const lace = mesh(new THREE.BoxGeometry(0.06, 0.01, 0.1), new THREE.MeshBasicMaterial({ color: '#efe6d2' }), { cast: false });
      lace.position.set(0, 0.062, 0.03); boot.add(lace);
      knee.add(boot);
      pivot.add(knee);
      this.hips.add(pivot);
      this.legs.push({ pivot, knee, boot });
    }

    // torso
    this.torso = new THREE.Group(); this.hips.add(this.torso);
    const bodyGeo = new THREE.CapsuleGeometry(0.27, 0.2, 8, 24);
    const bodyMat = p.mannequin && this.seed % 3 === 0
      ? toonMat('#ffffff', { map: checkerTex('#ff2bd6', '#141414', 6) })
      : toonMat(p.top);
    const body = outline(mesh(bodyGeo, bodyMat), 0.016);
    body.scale.set(1.0, 1, 0.82); body.position.y = 0.36;
    this.torso.add(body);
    this.bodyMesh = body;
    const outfit = p.outfit || 'hoodie';
    if (!p.mannequin && outfit !== 'hoodie') this._outfit(outfit);
    if (!p.mannequin && outfit === 'hoodie') {
      // zipper + pocket + hood
      const zip = mesh(new THREE.BoxGeometry(0.012, 0.42, 0.01), new THREE.MeshBasicMaterial({ color: '#1a1a1a' }), { cast: false });
      zip.position.set(0, 0.38, 0.225); this.torso.add(zip);
      const pocket = outline(mesh(new RoundedBoxGeometry(0.32, 0.12, 0.05, 2, 0.02), toonMat(p.top2)), 0.008);
      pocket.position.set(0, 0.2, 0.2); pocket.rotation.x = -0.25; this.torso.add(pocket);
      const hood = outline(mesh(new THREE.TorusGeometry(0.19, 0.075, 12, 32), toonMat(p.top2)), 0.012);
      hood.position.set(0, 0.66, -0.06); hood.rotation.x = Math.PI / 2 - 0.35; this.torso.add(hood);
      if (p.phones) {
        // headphones resting around the neck
        const dark = toonMat('#3b3d47'), accent = toonMat('#ff5a3c');
        const band = outline(mesh(new THREE.TorusGeometry(0.22, 0.032, 10, 40, Math.PI * 1.15), dark), 0.01);
        band.rotation.set(Math.PI / 2 + 0.25, 0, Math.PI - 0.075 * Math.PI); band.position.set(0, 0.7, -0.02);
        this.torso.add(band);
        for (const s of [-1, 1]) {
          // rounded pucks (smooth normals keep the outline clean) with an orange cap facing out
          const cup = outline(mesh(new THREE.SphereGeometry(0.09, 28, 18), dark), 0.011);
          cup.scale.set(1, 0.5, 1);
          cup.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(s * 0.55, 0.3, 0.78).normalize());
          cup.position.set(s * 0.215, 0.5, 0.19);
          const cap = mesh(new THREE.SphereGeometry(0.06, 24, 14), accent);
          cap.scale.set(1, 0.5, 1); cap.position.y = 0.072; // local units of the squashed cup
          cup.add(cap);
          this.torso.add(cup);
        }
      }
      if (p.strings) {
        for (const s of [-1, 1]) {
          const st = mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.2, 6), toonMat(p.strings));
          st.position.set(s * 0.06, 0.56, 0.2); st.rotation.x = 0.25; this.torso.add(st);
          const tip = mesh(new THREE.SphereGeometry(0.02, 8, 8), toonMat(p.strings));
          tip.position.set(s * 0.06, 0.45, 0.225); this.torso.add(tip);
        }
      }
    }

    // arms
    this.arms = [];
    for (const side of [-1, 1]) { // -1 = character's right (x negative when facing +z)
      const sh = new THREE.Group(); sh.position.set(side * 0.25, 0.5, 0);
      sh.add(stick(0.3));
      const el = new THREE.Group(); el.position.y = -0.3; sh.add(el);
      el.add(stick(0.28));
      const jg = mesh(new THREE.SphereGeometry(0.024, 8, 8), black); el.add(jg);
      const hand = outline(mesh(new THREE.SphereGeometry(0.075, 16, 12), toonMat(p.glove)), 0.012);
      hand.scale.set(1, 1.15, 0.85); hand.position.y = -0.3; el.add(hand);
      const thumb = outline(mesh(new THREE.SphereGeometry(0.032, 10, 8), toonMat(p.glove)), 0.01);
      thumb.position.set(-side * 0.06, 0.02, 0.03); hand.add(thumb);
      // boxing gloves: big padded mitts with a white cuff
      if (p.boxGloves) { hand.scale.set(1.6, 1.75, 1.5); hand.position.y = -0.33; thumb.position.set(-side * 0.055, 0.01, 0.035); const cuff = outline(mesh(new THREE.CylinderGeometry(0.05, 0.055, 0.05, 14), toonMat(p.cuff || '#f4f0e8')), 0.008); cuff.position.y = 0.06; hand.add(cuff); }
      const finger = outline(mesh(new THREE.CapsuleGeometry(0.024, 0.075, 4, 10), toonMat(p.glove)), 0.009);
      finger.position.set(0, -0.41, 0.012); finger.visible = false; el.add(finger);
      const grip = new THREE.Group(); grip.position.y = -0.33; el.add(grip);
      this.torso.add(sh);
      this.arms.push({ sh, el, side, finger, grip });
    }

    // head
    this.head = new THREE.Group(); this.head.position.y = 0.95; this.torso.add(this.head);
    const R = 0.42;
    const skin = toonMat(p.skin);
    const headM = outline(mesh(new THREE.SphereGeometry(R, 48, 32), skin), 0.02);
    headM.scale.set(1, 0.97, 0.92);
    this.head.add(headM);
    this.headMesh = headM;

    // face: a canvas painted onto a slightly larger sphere patch in front
    this.faceCanvas = document.createElement('canvas');
    this.faceCanvas.width = 640; this.faceCanvas.height = 488;
    this.faceCtx = this.faceCanvas.getContext('2d');
    this.faceTex = new THREE.CanvasTexture(this.faceCanvas);
    this.faceTex.colorSpace = THREE.SRGBColorSpace;
    this.faceTex.anisotropy = 4;
    const PHI = 1.9, TH0 = 1.25, THL = 1.45;
    const faceGeo = new THREE.SphereGeometry(R * 1.004, 48, 32, Math.PI / 2 - PHI / 2, PHI, TH0, THL);
    const faceMat = toonMat('#ffffff', { map: this.faceTex, transparent: true, depthWrite: false });
    const face = mesh(faceGeo, faceMat, { cast: false });
    face.renderOrder = 2;
    face.scale.copy(headM.scale);
    this.head.add(face);
    this.face = face;

    // hats
    const hatG = new THREE.Group(); hatG.scale.copy(headM.scale); this.head.add(hatG); this.hatG = hatG;
    if (p.hatStyle === 'beanie') {
      const cap = outline(mesh(new THREE.SphereGeometry(R * 1.05, 48, 24, 0, Math.PI * 2, 0, 1.22), toonMat(p.hat)), 0.018);
      hatG.add(cap);
      const brim = outline(mesh(new THREE.TorusGeometry(R * 1.02, 0.06, 16, 64), toonMat(p.hatTrim)), 0.014);
      brim.rotation.x = Math.PI / 2; brim.position.y = 0.155; brim.scale.z = 1.25; hatG.add(brim);
      if (p.pom) {
        const pom = outline(mesh(new THREE.IcosahedronGeometry(0.1, 2), toonMat(p.pom)), 0.014);
        pom.position.y = R * 1.05 + 0.04; hatG.add(pom); this._dangle(pom, 'pom');
      }
      // leather patch on the cuff
      const patch = outline(mesh(new RoundedBoxGeometry(0.15, 0.09, 0.03, 2, 0.012), toonMat('#7a4a2b')), 0.008);
      patch.position.set(0.14, 0.16, R * 0.98); patch.rotation.y = 0.33; hatG.add(patch);
      hatG.rotation.z = 0.12; hatG.rotation.x = -0.05;
    } else if (p.hatStyle === 'helmet') {
      const cap = outline(mesh(new THREE.SphereGeometry(R * 1.08, 40, 20, 0, Math.PI * 2, 0, 1.3), toonMat(p.hat)), 0.018);
      hatG.add(cap);
      const rim = outline(mesh(new THREE.CylinderGeometry(R * 1.2, R * 1.22, 0.04, 40), toonMat(p.hatTrim)), 0.012);
      rim.position.y = 0.11; hatG.add(rim);
    } else if (p.hatStyle === 'straw') {
      const cap = outline(mesh(new THREE.CylinderGeometry(R * 0.75, R * 0.9, 0.3, 32), toonMat(p.hat)), 0.016);
      cap.position.y = 0.38; hatG.add(cap);
      const rim = outline(mesh(new THREE.CylinderGeometry(R * 1.55, R * 1.6, 0.03, 40), toonMat(p.hat)), 0.012);
      rim.position.y = 0.24; hatG.add(rim);
      const band = mesh(new THREE.CylinderGeometry(R * 0.86, R * 0.88, 0.06, 32), toonMat(p.hatTrim));
      band.position.y = 0.27; hatG.add(band);
    }
    else if (p.hatStyle) this._hat(hatG, p.hatStyle, R);
    if (p.mop) {
      const hm = toonMat(p.mop);
      const cap = outline(mesh(new THREE.SphereGeometry(R * 1.035, 40, 20, 0, Math.PI * 2, 0, 1.12), hm), 0.014);
      cap.position.set(0, 0.02, -0.035); this.head.add(cap); this.mop = cap;
      this.spikes = new THREE.Group(); this.spikes.visible = false; this.head.add(this.spikes);
      const up = new THREE.Vector3(0, 1, 0);
      for (let i = 0; i < 19; i++) {
        const ring = i < 1 ? 0 : i < 7 ? 1 : 2, k = ring === 0 ? 0 : ring === 1 ? i - 1 : i - 7, n = ring === 1 ? 6 : 12;
        const el = [0, 0.42, 0.85][ring], az = (k / n) * Math.PI * 2 + ring * 0.3;
        const dir = new THREE.Vector3(Math.sin(el) * Math.sin(az), Math.cos(el), Math.sin(el) * Math.cos(az) * 0.9 - 0.12).normalize();
        const g = new THREE.ConeGeometry(0.075, 0.34 - ring * 0.05, 6); g.translate(0, 0.15, 0);
        const sp = outline(mesh(g, hm), 0.01);
        sp.position.copy(dir).multiplyScalar(R * 0.92); sp.position.y += 0.02; sp.quaternion.setFromUnitVectors(up, dir);
        this.spikes.add(sp);
      }
    }
    if (p.hair) {
      // side tufts for the bald and the balding
      for (const s of [-1, 1]) {
        const tuft = outline(mesh(new THREE.SphereGeometry(0.13, 16, 12), toonMat(p.hair)), 0.012);
        tuft.scale.set(0.55, 0.75, 1.1); tuft.position.set(s * 0.37, 0.06, -0.08); this.head.add(tuft);
      }
    }
    if (p.beard) {
      // a big white Father Christmas beard over the chin and cheeks, with a curly moustache
      const bm = toonMat(p.beard);
      const b = outline(mesh(new THREE.SphereGeometry(0.27, 28, 18), bm), 0.014);
      b.scale.set(1.3, 1.05, 0.72); b.position.set(0, -0.36, 0.2); this.head.add(b);
      for (const s of [-1, 1]) {
        const m = outline(mesh(new THREE.SphereGeometry(0.1, 16, 12), bm), 0.01);
        m.scale.set(1.25, 0.6, 0.7); m.position.set(s * 0.1, -0.15, R * 0.86); m.rotation.z = s * 0.35; this.head.add(m);
      }
    }
    if (p.shortBeard) {
      // a short, close-trimmed beard along the jaw and chin, joined to a moustache
      const bm = toonMat(p.shortBeard);
      // the sides and the jawline leave the front open so the mouth stays readable; the chin piece sits under the mouth
      const sides = outline(mesh(new THREE.SphereGeometry(R * 0.98, 36, 18, Math.PI / 2 + 0.62, Math.PI * 2 - 1.24, Math.PI * 0.6, Math.PI * 0.32), bm), 0.012);
      sides.position.set(0, 0.0, 0.03); sides.scale.set(1.02, 1.02, 1.0); this.head.add(sides);
      const jaw = outline(mesh(new THREE.SphereGeometry(R * 0.98, 36, 18, 0, Math.PI * 2, Math.PI * 0.76, Math.PI * 0.18), bm), 0.012);
      jaw.position.set(0, 0.0, 0.03); jaw.scale.set(1.02, 1.02, 1.0); this.head.add(jaw);
      const chin = outline(mesh(new THREE.SphereGeometry(0.15, 18, 12), bm), 0.01); chin.scale.set(1.3, 0.6, 0.7); chin.position.set(0, -0.41, 0.22); this.head.add(chin);
      for (const sx of [-1, 1]) { const m = outline(mesh(new THREE.SphereGeometry(0.07, 12, 10), bm), 0.008); m.scale.set(1.5, 0.45, 0.6); m.position.set(sx * 0.07, -0.165, R * 0.9); m.rotation.z = sx * 0.2; this.head.add(m); }
    }
    if (p.bob) {
      // a 1920s bob: a shell of hair set back from the face, with a fringe and curls down to the jaw
      const hm = toonMat(p.bob);
      const cap = outline(mesh(new THREE.SphereGeometry(R * 1.06, 40, 24), hm), 0.016);
      cap.position.set(0, 0.04, -0.075); cap.scale.set(1.03, 1.0, 0.98); this.head.add(cap);
      for (const s of [-1, 1]) { const c = outline(mesh(new THREE.SphereGeometry(0.15, 16, 12), hm), 0.012); c.scale.set(0.6, 1.1, 1.0); c.position.set(s * 0.35, -0.14, 0.02); this.head.add(c); }
    }
    if (p.skirt) {
      // a skirt or the long hem of a parka, hanging from the hips (open at the bottom)
      const len = p.skirtLen ?? 0.38, top = 0.2, rt = 0.27, rb = p.skirtFlare ?? 0.36;
      const g = new THREE.CylinderGeometry(rt, rb, len, 28, 1, true); g.translate(0, top - len / 2, 0);
      const sk = outline(mesh(g, toonMat(p.skirt, { side: THREE.DoubleSide })), 0.014); sk.scale.z = 0.86; this.hips.add(sk); this._dangle(sk, 'skirt');
      if (p.hem) { const h = outline(mesh(new THREE.TorusGeometry(rb, 0.05, 8, 32), toonMat(p.hem)), 0.012); h.rotation.x = Math.PI / 2; h.position.y = top - len; h.scale.set(1, 0.86, 1.2); this.hips.add(h); this._dangle(h, 'hem'); }
    }
    if (p.cuffs) for (const a of this.arms) { const c = outline(mesh(new THREE.SphereGeometry(0.085, 14, 10), toonMat(p.cuffs)), 0.01); c.scale.set(1, 0.7, 1); c.position.y = -0.22; a.el.add(c); }
    this.drawFace({ expr: 'neutral', mouth: 0, blink: 0, look: [0, 0] });
  }

  // clothes other than the hoodie: shirt, uniform, suit
  _outfit(kind) {
    const p = this.p, T = this.torso;
    // front of the torso capsule (radius 0.27, straight part y 0.26..0.46, depth x0.82)
    const fz = (y) => { const d = y > 0.46 ? y - 0.46 : y < 0.26 ? 0.26 - y : 0; return 0.82 * Math.sqrt(Math.max(0, 0.0729 - d * d)); };
    const add = (m, x, y, dz = 0, tilt = null) => {
      m.position.set(x, y, fz(y) + dz);
      m.rotation.x = tilt ?? -Math.atan2(fz(y + 0.02) - fz(y - 0.02), 0.04) * -1;
      T.add(m); return m;
    };
    const btn = (y, col) => add(mesh(new THREE.SphereGeometry(0.02, 10, 8), toonMat(col), { cast: false }), 0, y, 0.004);
    const collar = (col) => {
      for (const s of [-1, 1]) {
        const c = outline(mesh(new RoundedBoxGeometry(0.15, 0.075, 0.03, 2, 0.012), toonMat(col)), 0.008);
        c.position.set(s * 0.07, 0.635, fz(0.635) + 0.012); c.rotation.set(-0.75, 0, s * 0.55); T.add(c);
      }
    };
    const pocket = (x, y, col, flap) => {
      const pk = outline(mesh(new RoundedBoxGeometry(0.12, 0.11, 0.025, 2, 0.01), toonMat(col)), 0.007);
      add(pk, x, y, 0.004);
      if (flap) { const f = mesh(new RoundedBoxGeometry(0.13, 0.04, 0.03, 2, 0.01), toonMat(flap)); f.position.set(0, 0.05, 0.008); pk.add(f); }
    };
    if (kind === 'shirt') {
      collar(p.top2);
      for (const y of [0.52, 0.4, 0.28, 0.16]) btn(y, p.button || '#efe6d2');
      pocket(0.11, 0.47, p.top2, null);
    } else if (kind === 'uniform') {
      collar(p.top2);
      for (const y of [0.54, 0.42, 0.3]) btn(y, '#d4a72c');
      pocket(-0.11, 0.47, p.top, p.top2); pocket(0.11, 0.47, p.top, p.top2);
      const belt = mesh(new THREE.TorusGeometry(0.262, 0.032, 10, 40), toonMat(p.belt || '#5a3a22'));
      belt.rotation.x = Math.PI / 2; belt.scale.set(1, 0.82, 1); belt.position.y = 0.2; T.add(belt);
      const buckle = outline(mesh(new RoundedBoxGeometry(0.08, 0.07, 0.03, 2, 0.01), toonMat('#d4a72c')), 0.006);
      buckle.position.set(0, 0.2, 0.225); T.add(buckle);
      if (p.badge) {
        const sh = new THREE.Shape(); sh.moveTo(0, 0.055); sh.quadraticCurveTo(0.05, 0.05, 0.045, 0.0); sh.quadraticCurveTo(0.03, -0.045, 0, -0.06); sh.quadraticCurveTo(-0.03, -0.045, -0.045, 0.0); sh.quadraticCurveTo(-0.05, 0.05, 0, 0.055);
        const b = outline(mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.012, bevelEnabled: false }), toonMat(p.badge)), 0.005);
        add(b, 0.11, 0.56, 0.006);
      }
    } else if (kind === 'parka') {
      // a fur-trimmed parka: a decorated band across the chest and fur round the bottom of the body
      const band = mesh(new THREE.TorusGeometry(0.268, 0.03, 8, 40), toonMat(p.top2)); band.rotation.x = Math.PI / 2; band.scale.set(1, 0.82, 1); band.position.y = 0.3; T.add(band);
      const dots = toonMat(p.trim || '#c8322a');
      for (let i = 0; i < 9; i++) { const a = -1.2 + i * 0.3, d = mesh(new THREE.BoxGeometry(0.035, 0.035, 0.02), dots, { cast: false }); d.position.set(Math.sin(a) * 0.272, 0.3, Math.cos(a) * 0.272 * 0.82); d.rotation.y = a; d.rotation.z = Math.PI / 4; T.add(d); }
      if (p.pocket !== false) pocket(0, 0.2, p.top2, null);
    } else if (kind === 'boxer') {
      // bare chest and boxing trunks: baggy shorts with a waistband and side stripes
      const sm = toonMat(p.shorts || '#f4f1ea'), st = toonMat(p.stripe || '#c8322a');
      const sh = outline(mesh(new THREE.CylinderGeometry(0.288, 0.31, 0.27, 28), sm), 0.012); sh.scale.z = 0.86; sh.position.y = 0.1; T.add(sh);
      const band = outline(mesh(new THREE.TorusGeometry(0.284, 0.032, 8, 40), st), 0.006); band.rotation.x = Math.PI / 2; band.scale.set(1, 0.86, 1); band.position.y = 0.235; T.add(band);
      for (const s of [-1, 1]) { const ss = mesh(new THREE.BoxGeometry(0.03, 0.25, 0.1), st, { cast: false }); ss.position.set(s * 0.3, 0.1, 0); ss.rotation.z = -s * 0.08; T.add(ss); }
      const ink = new THREE.MeshBasicMaterial({ color: p.ink || '#a88a78' });
      for (const s of [-1, 1]) { const pc = mesh(new THREE.TorusGeometry(0.075, 0.007, 4, 12, Math.PI * 0.75), ink, { cast: false }); pc.position.set(s * 0.095, 0.5, fz(0.5) + 0.003); pc.rotation.z = Math.PI + Math.PI * 0.125; T.add(pc); }
      const nv = mesh(new THREE.SphereGeometry(0.012, 8, 6), ink, { cast: false }); nv.position.set(0, 0.3, fz(0.3) + 0.002); T.add(nv);
    } else if (kind === 'suit') {
      const shirt = mesh(new THREE.SphereGeometry(0.12, 20, 14), toonMat('#f4f1ea'), { cast: false });
      shirt.scale.set(0.9, 1.5, 0.3); add(shirt, 0, 0.6, -0.025);
      const knot = outline(mesh(new THREE.SphereGeometry(0.03, 10, 8), toonMat(p.tie || '#b8322a')), 0.006); add(knot, 0, 0.62, 0.012);
      const bg = new THREE.CylinderGeometry(0.03, 0.05, 0.28, 4); bg.rotateY(Math.PI / 4);
      const tip = new THREE.ConeGeometry(0.05, 0.06, 4); tip.rotateY(Math.PI / 4); tip.rotateX(Math.PI); tip.translate(0, -0.17, 0);
      const blade = outline(mesh(mergeGeometries([bg, tip]), toonMat(p.tie || '#b8322a')), 0.006);
      blade.scale.z = 0.35; add(blade, 0, 0.47, 0.004, 0.22);
      for (const s of [-1, 1]) {
        const lap = outline(mesh(new RoundedBoxGeometry(0.06, 0.26, 0.025, 2, 0.01), toonMat(p.top2)), 0.007);
        lap.position.set(s * 0.085, 0.53, fz(0.53) + 0.006); lap.rotation.set(0.25, 0, s * 0.35); T.add(lap);
      }
      btn(0.3, '#222'); btn(0.2, '#222');
    }
  }

  _hat(hatG, style, R) {
    const p = this.p;
    if (style === 'slouch') {
      // bush hat: soft crown with a dent, wide brim (army ones pinned up on one side)
      const crown = outline(mesh(new THREE.CylinderGeometry(R * 0.72, R * 0.86, 0.3, 32), toonMat(p.hat)), 0.016);
      crown.position.y = 0.36; crown.scale.z = 0.92; hatG.add(crown);
      const dent = mesh(new THREE.SphereGeometry(R * 0.72, 24, 10, 0, Math.PI * 2, 0, 0.6), toonMat(p.hat));
      dent.scale.set(1, 0.25, 0.92); dent.position.y = 0.5; hatG.add(dent);
      const band = mesh(new THREE.CylinderGeometry(R * 0.865, R * 0.875, 0.07, 32), toonMat(p.hatTrim));
      band.position.y = 0.255; hatG.add(band);
      const brim = outline(mesh(new THREE.CylinderGeometry(R * 1.62, R * 1.66, 0.03, 40), toonMat(p.hat)), 0.012);
      brim.position.y = 0.23; hatG.add(brim);
      if (p.pinned) { brim.rotation.z = 0.32; brim.position.y = 0.25; }
      else brim.rotation.x = 0.06;
    } else if (style === 'officer') {
      const band = outline(mesh(new THREE.CylinderGeometry(R * 0.9, R * 0.88, 0.12, 32), toonMat(p.hatTrim)), 0.012);
      band.position.y = 0.27; hatG.add(band);
      const top = outline(mesh(new THREE.CylinderGeometry(R * 1.12, R * 0.92, 0.13, 36), toonMat(p.hat)), 0.016);
      top.position.y = 0.39; top.rotation.x = -0.08; hatG.add(top);
      const visor = outline(mesh(new THREE.CylinderGeometry(R * 0.95, R * 0.95, 0.025, 32, 1, false, -Math.PI / 2, Math.PI), toonMat('#1b1b1b')), 0.01);
      visor.position.set(0, 0.22, 0.12); visor.rotation.x = 0.28; visor.scale.z = 0.75; hatG.add(visor);
      const badge = outline(mesh(new THREE.SphereGeometry(0.045, 12, 10), toonMat('#e0b437')), 0.006);
      badge.scale.z = 0.4; badge.position.set(0, 0.3, R * 0.9); hatG.add(badge);
    } else if (style === 'flatcap') {
      const cap = outline(mesh(new THREE.SphereGeometry(R * 1.04, 40, 16, 0, Math.PI * 2, 0, 1.05), toonMat(p.hat)), 0.016);
      cap.scale.set(1.04, 0.85, 1.1); cap.position.set(0, 0.03, 0.02); cap.rotation.x = 0.12; hatG.add(cap);
      const visor = outline(mesh(new THREE.CylinderGeometry(R * 0.8, R * 0.8, 0.03, 28, 1, false, -Math.PI / 2, Math.PI), toonMat(p.hatTrim)), 0.01);
      visor.position.set(0, 0.25, 0.18); visor.rotation.x = 0.22; visor.scale.z = 0.7; hatG.add(visor);
    } else if (style === 'rogatywka') {
      // the Polish four-cornered field cap: a band, a square crown set corner-forward, a visor and the eagle
      const band = outline(mesh(new THREE.CylinderGeometry(R * 0.88, R * 0.9, 0.12, 32), toonMat(p.hatTrim)), 0.012);
      band.position.y = 0.27; hatG.add(band);
      const crown = outline(mesh(new THREE.CylinderGeometry(R * 1.3, R * 0.9, 0.17, 4, 1), toonMat(p.hat)), 0.016);
      crown.position.y = 0.41; crown.scale.z = 0.92; hatG.add(crown);
      const visor = outline(mesh(new THREE.CylinderGeometry(R * 0.92, R * 0.92, 0.025, 32, 1, false, -Math.PI / 2, Math.PI), toonMat('#1e1a14')), 0.01);
      visor.position.set(0, 0.22, 0.12); visor.rotation.x = 0.26; visor.scale.z = 0.7; hatG.add(visor);
      const eagle = outline(mesh(new THREE.SphereGeometry(0.05, 12, 10), toonMat('#e8e8e0')), 0.006);
      eagle.scale.set(1.2, 1, 0.35); eagle.position.set(0, 0.3, R * 0.9); hatG.add(eagle);
    } else if (style === 'beret') {
      const b = outline(mesh(new THREE.SphereGeometry(R * 1.02, 36, 16), toonMat(p.hat)), 0.016);
      b.scale.set(1.08, 0.32, 1.08); b.position.set(-0.05, 0.3, 0); b.rotation.z = 0.18; hatG.add(b);
      const band = mesh(new THREE.TorusGeometry(R * 0.9, 0.03, 8, 32), toonMat(p.hatTrim)); band.rotation.x = Math.PI / 2; band.position.y = 0.24; hatG.add(band);
      if (p.pom) { const pom = outline(mesh(new THREE.IcosahedronGeometry(0.07, 2), toonMat(p.pom)), 0.01); pom.position.set(-0.1, 0.43, 0); hatG.add(pom); this._dangle(pom, 'pom'); }
      const badge = outline(mesh(new THREE.SphereGeometry(0.04, 10, 8), toonMat(p.badge || '#d8d8d0')), 0.006); badge.scale.z = 0.4; badge.position.set(0.16, 0.3, R * 0.86); hatG.add(badge);
    } else if (style === 'furhood') {
      // a parka hood pushed over the head, framed by a thick fur ruff around the face
      const hood = outline(mesh(new THREE.SphereGeometry(R * 1.1, 40, 24), toonMat(p.hat)), 0.018);
      hood.position.set(0, 0.02, -0.12); hood.scale.set(1.02, 1.02, 1.0); hatG.add(hood);
      const furM = toonMat(p.fur || '#e8dcc4');
      const ring = new THREE.Group(); ring.position.set(0, 0.0, 0.24); ring.rotation.x = -0.12; hatG.add(ring);
      for (let i = 0; i < 24; i++) {
        const a = (i / 24) * Math.PI * 2, rr = 0.4 + 0.015 * Math.sin(i * 2.3);
        const f = outline(mesh(new THREE.SphereGeometry(0.07 + 0.015 * Math.sin(i * 1.7), 10, 8), furM), 0.01);
        f.position.set(Math.cos(a) * rr, Math.sin(a) * rr * 1.06, -0.02 * Math.cos(a * 2)); f.scale.set(1, 1, 0.8); ring.add(f);
      }
      if (p.tie !== undefined) { /* no tie under a hood */ }
    } else if (style === 'cloche') {
      // the 1920s bell hat pulled down to the brows, with a ribbon and a flower
      const bell = outline(mesh(new THREE.SphereGeometry(R * 1.08, 40, 18, 0, Math.PI * 2, 0, 1.45), toonMat(p.hat)), 0.016);
      bell.position.y = 0.03; bell.scale.set(1, 1.02, 1.04); hatG.add(bell);
      const band = mesh(new THREE.TorusGeometry(R * 1.04, 0.035, 8, 36), toonMat(p.hatTrim)); band.rotation.x = Math.PI / 2; band.position.y = 0.1; band.scale.z = 1.04; hatG.add(band);
      const brim = outline(mesh(new THREE.CylinderGeometry(R * 1.12, R * 1.22, 0.06, 36, 1, true), toonMat(p.hat, { side: THREE.DoubleSide })), 0.01); brim.position.y = 0.06; brim.scale.z = 1.04; hatG.add(brim);
      const fl = outline(mesh(new THREE.IcosahedronGeometry(0.06, 1), toonMat(p.flower || '#e85a6a')), 0.008); fl.position.set(0.3, 0.14, 0.3); hatG.add(fl);
    } else if (style === 'fedora') {
      const crown = outline(mesh(new THREE.CylinderGeometry(R * 0.68, R * 0.86, 0.3, 32), toonMat(p.hat)), 0.016);
      crown.position.y = 0.37; crown.scale.z = 0.88; hatG.add(crown);
      const pinch = mesh(new THREE.SphereGeometry(R * 0.68, 24, 10, 0, Math.PI * 2, 0, 0.6), toonMat(p.hat)); pinch.scale.set(1, 0.3, 0.88); pinch.position.y = 0.5; hatG.add(pinch);
      const band = mesh(new THREE.CylinderGeometry(R * 0.865, R * 0.875, 0.07, 32), toonMat(p.hatTrim)); band.position.y = 0.26; band.scale.z = 0.9; hatG.add(band);
      const brim = outline(mesh(new THREE.CylinderGeometry(R * 1.42, R * 1.46, 0.03, 40), toonMat(p.hat)), 0.012); brim.position.y = 0.23; brim.rotation.x = 0.1; hatG.add(brim);
    } else if (style === 'pilot') {
      // leather flying helmet with ear flaps and goggles pushed up on the forehead
      const lm = toonMat(p.hat);
      const capM = outline(mesh(new THREE.SphereGeometry(R * 1.06, 40, 20, 0, Math.PI * 2, 0, 1.5), lm), 0.016); hatG.add(capM);
      for (const s of [-1, 1]) { const f = outline(mesh(new THREE.SphereGeometry(0.15, 16, 12), lm), 0.012); f.scale.set(0.45, 1.1, 0.9); f.position.set(s * 0.42, -0.08, 0.02); hatG.add(f); }
      for (const s of [-1, 1]) {
        const g = outline(mesh(new THREE.TorusGeometry(0.085, 0.028, 8, 20), toonMat('#8a8a8a')), 0.008); g.position.set(s * 0.12, 0.28, 0.34); g.rotation.x = -0.5; hatG.add(g);
        const gl = mesh(new THREE.CircleGeometry(0.075, 18), toonMat('#9ad0e8', { emissive: '#2a4a5a' }), { cast: false }); gl.position.copy(g.position).add(new THREE.Vector3(0, 0.01, 0.015)); gl.rotation.x = -0.5; hatG.add(gl);
      }
      const strap = mesh(new THREE.TorusGeometry(R * 1.07, 0.022, 6, 40), toonMat('#5a3a22')); strap.rotation.x = Math.PI / 2 - 0.5; strap.position.set(0, 0.2, 0); hatG.add(strap);
    } else if (style === 'nurse') {
      const c = outline(mesh(new THREE.BoxGeometry(0.42, 0.14, 0.2), toonMat('#ffffff')), 0.012); c.position.set(0, 0.42, 0.04); c.rotation.x = -0.25; hatG.add(c);
      const cross = toonMat('#d8222a');
      for (const [w, h] of [[0.09, 0.03], [0.03, 0.09]]) { const b = mesh(new THREE.BoxGeometry(w, h, 0.01), cross, { cast: false }); b.position.set(0, 0.43, 0.15); b.rotation.x = -0.25; hatG.add(b); }
    } else if (style === 'cap') {
      const capM = outline(mesh(new THREE.SphereGeometry(R * 1.05, 40, 16, 0, Math.PI * 2, 0, 1.2), toonMat(p.hat)), 0.016); capM.position.y = 0.02; hatG.add(capM);
      const visor = outline(mesh(new THREE.CylinderGeometry(R * 0.85, R * 0.85, 0.03, 28, 1, false, -Math.PI / 2, Math.PI), toonMat(p.hatTrim)), 0.01);
      visor.position.set(0, 0.17, 0.26); visor.rotation.x = 0.12; visor.scale.z = 0.9; hatG.add(visor);
    } else if (style === 'ranger') {
      const cg = new THREE.CylinderGeometry(R * 0.5, R * 0.86, 0.36, 32, 4);
      const pp = cg.attributes.position;
      for (let i = 0; i < pp.count; i++) {
        const y = pp.getY(i) / 0.36 + 0.5, a = Math.atan2(pp.getX(i), pp.getZ(i)), dent = Math.pow(Math.abs(Math.cos(2 * (a - Math.PI / 4))), 2);
        const k = 1 - 0.32 * y * y * dent; pp.setX(i, pp.getX(i) * k); pp.setZ(i, pp.getZ(i) * k);
        pp.setY(i, pp.getY(i) + 0.05 * y * y * (1 - dent));
      }
      cg.computeVertexNormals();
      const crown = outline(mesh(cg, toonMat(p.hat)), 0.016); crown.position.y = 0.4; crown.scale.z = 0.92; hatG.add(crown);
      const band = mesh(new THREE.CylinderGeometry(R * 0.865, R * 0.875, 0.06, 32), toonMat(p.hatTrim)); band.position.y = 0.255; band.scale.z = 0.93; hatG.add(band);
      for (const s of [-1, 1]) { const acorn = outline(mesh(new THREE.SphereGeometry(0.03, 10, 8), toonMat('#d4a72c')), 0.005); acorn.position.set(s * 0.05, 0.25, -R * 0.86); hatG.add(acorn); }
      const brim = outline(mesh(new THREE.CylinderGeometry(R * 1.72, R * 1.76, 0.03, 48), toonMat(p.hat)), 0.012); brim.position.y = 0.23; hatG.add(brim);
      if (p.scorch) {
        // a lightning-struck hat: charred patches and a burnt hole in the crown
        const ch = toonMat('#1e1612');
        for (const [x, y, z, r] of [[0.16, 0.48, 0.2, 0.08], [-0.2, 0.36, 0.26, 0.06], [0.35, 0.235, 0.45, 0.12], [-0.5, 0.235, -0.2, 0.1]]) {
          const m = mesh(new THREE.SphereGeometry(r, 12, 8), ch, { cast: false }); m.scale.set(1, 0.35, 1); m.position.set(x, y, z); hatG.add(m);
        }
      }
    } else if (style === 'santa') {
      // a floppy red stocking cap with a white fur band and a pom-pom hanging off the back
      const band = outline(mesh(new THREE.TorusGeometry(R * 0.98, 0.075, 12, 40), toonMat(p.hatTrim)), 0.012);
      band.rotation.x = Math.PI / 2; band.position.y = 0.2; band.scale.z = 1.05; hatG.add(band);
      const top = new THREE.Group(); top.position.y = 0.2; top.rotation.set(-0.55, 0, 0.18); hatG.add(top); this._dangle(top, 'cone');
      const cone = outline(mesh(new THREE.ConeGeometry(R * 0.97, 0.72, 32), toonMat(p.hat)), 0.016);
      cone.position.y = 0.33; top.add(cone);
      const pom = outline(mesh(new THREE.IcosahedronGeometry(0.085, 2), toonMat(p.pom || p.hatTrim)), 0.012);
      pom.position.y = 0.72; top.add(pom);
    } else if (style === 'bowler') {
      const dome = outline(mesh(new THREE.SphereGeometry(R * 0.86, 36, 18, 0, Math.PI * 2, 0, Math.PI / 2), toonMat(p.hat)), 0.016);
      dome.position.y = 0.26; dome.scale.y = 0.95; hatG.add(dome);
      const brim = outline(mesh(new THREE.CylinderGeometry(R * 1.12, R * 1.15, 0.03, 36), toonMat(p.hat)), 0.012);
      brim.position.y = 0.26; brim.rotation.x = 0.05; hatG.add(brim);
      const band = mesh(new THREE.CylinderGeometry(R * 0.87, R * 0.87, 0.06, 32), toonMat(p.hatTrim));
      band.position.y = 0.29; hatG.add(band);
    } else if (style === 'turban') {
      // wrapped cloth: a puffy dome plus a few wraps around the head
      const dome = outline(mesh(new THREE.SphereGeometry(R * 0.98, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), toonMat(p.hat)), 0.016);
      dome.position.y = 0.16; dome.scale.set(1, 0.95, 0.96); hatG.add(dome);
      for (let i = 0; i < 3; i++) {
        const w = outline(mesh(new THREE.TorusGeometry(R * (0.93 - i * 0.12), 0.075, 10, 32), toonMat(i === 1 ? p.hatTrim : p.hat)), 0.01);
        w.rotation.x = Math.PI / 2 + 0.18 - i * 0.12; w.position.set(0, 0.2 + i * 0.13, 0.02); hatG.add(w);
      }
      const gem = mesh(new THREE.SphereGeometry(0.05, 12, 8), toonMat(p.hatTrim));
      gem.position.set(0, 0.32, R * 0.92); hatG.add(gem);
    } else if (style === 'scarf') {
      // a headscarf: cloth over the head and down the back of the neck, a band over the brow
      const hood = outline(mesh(new THREE.SphereGeometry(R * 1.08, 36, 20, 0, Math.PI * 2, 0, Math.PI * 0.62), toonMat(p.hat)), 0.016);
      hood.position.set(0, 0.03, -0.04); hatG.add(hood);
      const back = outline(mesh(new THREE.CylinderGeometry(R * 0.8, R * 1.0, 0.5, 24, 1, true, Math.PI * 0.62, Math.PI * 0.76), toonMat(p.hat, { side: THREE.DoubleSide })), 0.012);
      back.position.set(0, -0.24, -0.06); hatG.add(back); this._dangle(back, 'cloth');
      const band = mesh(new THREE.TorusGeometry(R * 1.07, 0.035, 8, 32, Math.PI), toonMat(p.hatTrim));
      band.rotation.set(Math.PI / 2 + 0.3, 0, 0); band.position.set(0, 0.16, -0.03); hatG.add(band);
    } else if (style === 'fez') {
      const fez = outline(mesh(new THREE.CylinderGeometry(R * 0.5, R * 0.66, 0.36, 28), toonMat(p.hat)), 0.016);
      fez.position.y = 0.42; fez.rotation.x = -0.08; hatG.add(fez);
      const tassel = mesh(new THREE.CylinderGeometry(0.018, 0.03, 0.26, 6), toonMat(p.hatTrim));
      tassel.position.set(0.17, 0.5, -0.06); tassel.rotation.z = -0.35; hatG.add(tassel); this._dangle(tassel, 'tassel');
    }
  }

  xray(on) {
    on = !!on;
    if (on === !!this._xr) return;
    this._xr = on;
    if (!this._xlist) {
      this._xlist = [];
      this.root.traverse((o) => { if (o.isMesh) this._xlist.push([o, o.material]); });
      const bone = new THREE.MeshBasicMaterial({ color: '#f4f8ff' }), hole = new THREE.MeshBasicMaterial({ color: '#0a1030' });
      const sk = new THREE.Group(); sk.visible = false;
      const skull = mesh(new THREE.SphereGeometry(0.3, 24, 18), bone, { cast: false }); skull.scale.set(1, 1.05, 0.95); skull.position.set(0, 0.02, 0.02); this.head.add(skull);
      for (const s of [-1, 1]) { const e = mesh(new THREE.SphereGeometry(0.085, 14, 10), hole, { cast: false }); e.position.set(s * 0.11, 0.05, 0.24); e.scale.z = 0.6; skull.add(e); }
      const nose = mesh(new THREE.ConeGeometry(0.035, 0.07, 3), hole, { cast: false }); nose.position.set(0, -0.06, 0.28); nose.rotation.x = Math.PI; skull.add(nose);
      const jaw = mesh(new THREE.BoxGeometry(0.24, 0.1, 0.22), bone, { cast: false }); jaw.position.set(0, -0.22, 0.12); this.head.add(jaw);
      for (let i = 0; i < 5; i++) { const t = mesh(new THREE.BoxGeometry(0.008, 0.07, 0.02), hole, { cast: false }); t.position.set(-0.1 + i * 0.05, -0.2, 0.235); this.head.add(t); this._xteeth = (this._xteeth || []).concat(t); }
      const spine = mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.55, 8), bone, { cast: false }); spine.position.set(0, 0.42, -0.08); this.torso.add(spine);
      for (let i = 0; i < 4; i++) { const r = mesh(new THREE.TorusGeometry(0.19 - i * 0.012, 0.02, 6, 24, Math.PI * 1.5), bone, { cast: false }); r.rotation.set(Math.PI / 2, 0, Math.PI * 0.25 - Math.PI / 2); r.scale.set(1, 0.82, 1); r.position.set(0, 0.6 - i * 0.09, -0.02); this.torso.add(r); }
      const pelvis = mesh(new THREE.TorusGeometry(0.12, 0.03, 6, 18), bone, { cast: false }); pelvis.rotation.x = Math.PI / 2; pelvis.position.y = 0.12; this.torso.add(pelvis);
      this._xparts = [skull, jaw, spine, pelvis, ...this._xteeth, ...this.torso.children.filter((o) => o.geometry && o.geometry.type === 'TorusGeometry' && o.material === bone)];
      this._xmat = new THREE.MeshBasicMaterial({ color: '#1c3a9a', transparent: true, opacity: 0.5, depthWrite: false });
      this._xbone = bone;
      this._xglow = new Map();
      for (const p of this._xparts) p.visible = false;
    }
    for (const [o, m0] of this._xlist) {
      if (o === this.face) { o.visible = !on; continue; }
      if (o.userData.outline) {
        if (on && !this._xglow.has(m0)) { const g = m0.clone(); g.uniforms = { thickness: { value: m0.uniforms.thickness.value * 1.6 }, color: { value: new THREE.Color('#a8f0ff') } }; this._xglow.set(m0, g); }
        o.material = on ? this._xglow.get(m0) : m0;
      } else if (m0.isMeshBasicMaterial && m0.color.getHex() === 0x0b0b0b) o.material = on ? this._xbone : m0;
      else o.material = on ? this._xmat : m0;
    }
    for (const p of this._xparts) p.visible = on;
  }

  // hold a prop in a hand (side -1 = right, 1 = left)
  attach(obj, side = -1) {
    const a = this.arms.find((x) => x.side === side);
    a.grip.add(obj);
    return obj;
  }

  // ---------- face ----------
  // round (0..1) narrows the open mouth for o/u, browLift (px) raises the brows: both default to 0 (the old drawing).
  // With the life layer on, a call from the story is only stored; finish() paints once per frame with blinks/saccades added.
  drawFace(args) {
    if ((this.life ?? Character.life) && !this._painting) { this._req = { ...args, direct: true }; this._ws = Character._ws; return; }
    if (Character.motor >= 2 && !this.p.mannequin) { this._drawFace2(args); return; }
    const { expr = 'neutral', mouth = 0, blink = 0, look = [0, 0], brows = true, soot = 0, round = 0, browLift = 0 } = args;
    const ctx = this.faceCtx, W = 640, H = 488;
    ctx.clearRect(0, 0, W, H);
    const cx = W / 2, ey = 176, my = 326, dx = 92;
    const LW = 9;
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.strokeStyle = '#0b0b0b';
    const skin = this.p.skin;

    if (this.p.mannequin) {
      ctx.fillStyle = '#111';
      for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(cx + s * 80, ey, 26, 0, Math.PI * 2); ctx.fill(); }
      ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(cx - 40, my); ctx.lineTo(cx + 40, my); ctx.stroke();
      this.faceTex.needsUpdate = true;
      return;
    }

    const big = expr === 'shock' ? 1.18 : 1;
    const rx = 58 * big, ry = 64 * big;
    const pr = expr === 'shock' ? 11 : 17;

    for (const s of [-1, 1]) {
      const x = cx + s * dx, y = ey;
      if (expr === 'dizzy') {
        ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
        ctx.lineWidth = 7; ctx.beginPath();
        for (let a = 0; a < Math.PI * 5; a += 0.2) { const r = 4 + a * 3.4; ctx.lineTo(x + Math.cos(a * s) * r, y + Math.sin(a * s) * r); }
        ctx.stroke(); ctx.lineWidth = LW; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.stroke();
        continue;
      }
      if (expr === 'happy') {
        ctx.lineWidth = LW + 2;
        ctx.beginPath(); ctx.arc(x, y + 18, 40, Math.PI * 1.12, Math.PI * 1.88); ctx.stroke();
        continue;
      }
      ctx.save();
      ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff'; ctx.fill();
      ctx.clip();
      // pupil
      ctx.fillStyle = '#0b0b0b';
      ctx.beginPath(); ctx.arc(x + look[0] * 22 - s * 4, y + look[1] * 18 + 6, pr, 0, Math.PI * 2); ctx.fill();
      // lids
      let lid = 0, tilt = 0;
      if (expr === 'smirk') { lid = 0.42; tilt = s * 0.12; }
      if (expr === 'bored') { lid = 0.55; tilt = 0; }
      if (expr === 'angry') { lid = 0.35; tilt = -s * 0.35; }
      if (expr === 'sad') { lid = 0.3; tilt = s * 0.3; }
      if (expr === 'tired') { lid = 0.5; tilt = s * 0.1; }
      lid = Math.max(lid, blink);
      if (lid > 0) {
        ctx.fillStyle = skin;
        const ly = y - ry + lid * 2 * ry;
        ctx.save(); ctx.translate(x, ly); ctx.rotate(tilt);
        ctx.fillRect(-rx * 1.5, -ry * 3, rx * 3, ry * 3);
        ctx.restore();
        ctx.restore();
        ctx.save();
        ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.clip();
        ctx.translate(x, ly); ctx.rotate(tilt);
        ctx.lineWidth = LW; ctx.beginPath(); ctx.moveTo(-rx * 1.2, 0); ctx.lineTo(rx * 1.2, 0); ctx.stroke();
      }
      ctx.restore();
      ctx.lineWidth = LW;
      ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.stroke();
    }

    // eyebrows (just under the hat brim)
    const BROWS = {
      neutral: [[92, 0.05], [92, -0.05]], smirk: [[76, 0.2], [104, -0.12]], shock: [[70, 0.12], [70, -0.12]],
      happy: [[80, 0.1], [80, -0.1]], bored: [[114, 0], [114, 0]], angry: [[104, -0.3], [104, 0.3]],
      sad: [[86, 0.32], [86, -0.32]], tired: [[100, 0.15], [100, -0.15]],
    };
    const br = BROWS[expr] || BROWS.neutral;
    if (brows) {
    ctx.lineWidth = 15;
    [-1, 1].forEach((s, k) => {
      const [y, tilt] = br[k];
      const x = cx + s * dx;
      const arch = expr === 'bored' ? 0 : 12;
      const by = y - browLift;
      ctx.beginPath();
      ctx.moveTo(x - 38, by + tilt * 38 * s);
      ctx.quadraticCurveTo(x, by - arch, x + 38, by - tilt * 38 * s);
      ctx.stroke();
    });

    }
    // mouth
    const m = clamp(mouth, 0, 1);
    ctx.lineWidth = LW;
    if (expr === 'shock' && m < 0.15) {
      ctx.fillStyle = '#3d0f12';
      ctx.beginPath(); ctx.ellipse(cx, my + 8, 22, 28, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else if (m < 0.08 && expr !== 'happy') {
      ctx.beginPath();
      if (expr === 'bored') { ctx.moveTo(cx - 40, my); ctx.lineTo(cx + 40, my); }
      else if (expr === 'smirk') { ctx.moveTo(cx - 50, my + 6); ctx.quadraticCurveTo(cx + 5, my + 22, cx + 52, my - 14); }
      else if (expr === 'sad' || expr === 'tired') { ctx.moveTo(cx - 40, my + 16); ctx.quadraticCurveTo(cx, my - 8, cx + 40, my + 16); }
      else { ctx.moveTo(cx - 48, my); ctx.quadraticCurveTo(cx, my + 30, cx + 48, my); }
      ctx.stroke();
    } else {
      // open "D" mouth
      const w = (expr === 'shock' ? 40 : 62 + m * 10) * (1 - 0.35 * round);
      const h = (expr === 'happy' ? 40 : 14) + m * 52;
      const lift = expr === 'smirk' ? 10 : 0;
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(cx - w, my - 4 + lift);
      ctx.quadraticCurveTo(cx, my + 6, cx + w, my - 4 - lift);
      ctx.bezierCurveTo(cx + w * 0.9, my + h * 1.1, cx - w * 0.9, my + h * 1.1, cx - w, my - 4 + lift);
      ctx.closePath();
      ctx.fillStyle = '#4a1416'; ctx.fill();
      ctx.clip();
      ctx.fillStyle = '#e8686e';
      ctx.beginPath(); ctx.ellipse(cx + 6, my + h * 0.95, w * 0.55, h * 0.4, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(cx - w, my - 30, w * 2, 26 + (h > 30 ? 6 : 0));
      ctx.restore();
      ctx.beginPath();
      ctx.moveTo(cx - w, my - 4 + lift);
      ctx.quadraticCurveTo(cx, my + 6, cx + w, my - 4 - lift);
      ctx.bezierCurveTo(cx + w * 0.9, my + h * 1.1, cx - w * 0.9, my + h * 1.1, cx - w, my - 4 + lift);
      ctx.closePath(); ctx.stroke();
    }
    if (this.p.mustache) {
      // bushy handlebar mustache over the top lip
      ctx.fillStyle = this.p.mustache; ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(cx, my - 30);
      ctx.bezierCurveTo(cx + 30, my - 52, cx + 92, my - 44, cx + 112, my - 4);
      ctx.bezierCurveTo(cx + 96, my - 14, cx + 70, my - 4, cx + 44, my - 8);
      ctx.bezierCurveTo(cx + 24, my - 10, cx + 8, my - 6, cx, my - 12);
      ctx.bezierCurveTo(cx - 8, my - 6, cx - 24, my - 10, cx - 44, my - 8);
      ctx.bezierCurveTo(cx - 70, my - 4, cx - 96, my - 14, cx - 112, my - 4);
      ctx.bezierCurveTo(cx - 92, my - 44, cx - 30, my - 52, cx, my - 30);
      ctx.fill(); ctx.stroke();
    }
    if (soot > 0) {
      // soot smudges from a lightning strike
      ctx.fillStyle = '#2a2420'; ctx.globalAlpha = 0.55 * Math.min(1, soot);
      for (const [x, y, r] of [[cx - 170, my - 70, 46], [cx + 160, my - 40, 38], [cx + 40, 60, 54], [cx - 60, my + 70, 30], [cx + 110, 110, 26]]) { ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.7, 0.4, 0, Math.PI * 2); ctx.fill(); }
      ctx.globalAlpha = 1;
    }
    if (this.p.blush) {
      ctx.fillStyle = this.p.blush; ctx.globalAlpha = 0.55;
      for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(cx + s * 150, my - 52, 40, 24, 0, 0, Math.PI * 2); ctx.fill(); }
      ctx.globalAlpha = 1;
    }
    if (this.p.glasses) {
      ctx.lineWidth = 8; ctx.strokeStyle = this.p.glasses;
      for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(cx + s * dx, ey + 4, 70, 70, 0, 0, Math.PI * 2); ctx.stroke(); }
      ctx.beginPath(); ctx.moveTo(cx - 24, ey - 6); ctx.quadraticCurveTo(cx, ey - 20, cx + 24, ey - 6); ctx.stroke();
      ctx.strokeStyle = '#0b0b0b';
    }
    this.faceTex.needsUpdate = true;
  }

  // ---------- face, motor 2 ----------
  // The same drawing contract as drawFace (canvas 640x488, eyes at cx +- 92 / y 176, mouth at y 326, pupils drawn with
  // ctx.arc(x, y, 17 or 11, 0, 2PI) so story overrides that recolour them keep working, same layer order), but every
  // expression is a set of numbers that morph: args.expr2 + args.k (0..1) blend towards a second expression (the pupil
  // size and the eye or mouth shape switch at k = 0.5). Adds catchlights, an upper lid that follows the vertical gaze,
  // lower lids that rise in smiles and squints, and cheek creases when happy.
  _drawFace2(args) {
    const { expr = 'neutral', expr2 = null, k = 0, mouth = 0, blink = 0, look = [0, 0], brows = true, soot = 0, round = 0, browLift = 0 } = args;
    const ctx = this.faceCtx, W = 640, H = 488;
    ctx.clearRect(0, 0, W, H);
    const cx = W / 2, ey = 176, my = 326, dx = 92, LW = 9;
    ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#0b0b0b';
    const skin = this.p.skin;
    const A = FACE2[expr] || FACE2.neutral, B = expr2 ? FACE2[expr2] || FACE2.neutral : A, kk = expr2 ? clamp(k, 0, 1) : 0;
    // motor 3 (finish): the brows, the eyes and the mouth on their own ramps (args.kB, kE, kM), and args.asym = [brow, mouth] px
    const kE = expr2 && args.kE != null ? clamp(args.kE, 0, 1) : kk, kB = expr2 && args.kB != null ? clamp(args.kB, 0, 1) : kk, kM = expr2 && args.kM != null ? clamp(args.kM, 0, 1) : kk;
    const asB = args.asym ? args.asym[0] : 0, asM = args.asym ? args.asym[1] : 0;
    const L = (key) => lerp(A[key], B[key], kE), D = kE < 0.5 ? A : B, DM = kM < 0.5 ? A : B, dExpr = kE < 0.5 ? expr : (expr2 || expr);
    const big = L('big'), rx = 58 * big, ry = 64 * big, pr = D.pr;
    const lookDown = clamp(look[1], -1, 1);
    for (const s of [-1, 1]) {
      const x = cx + s * dx, y = ey;
      if (dExpr === 'dizzy') {
        ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
        ctx.lineWidth = 7; ctx.beginPath();
        for (let a = 0; a < Math.PI * 5; a += 0.2) { const r = 4 + a * 3.4; ctx.lineTo(x + Math.cos(a * s) * r, y + Math.sin(a * s) * r); }
        ctx.stroke(); ctx.lineWidth = LW; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.stroke();
        continue;
      }
      if (D.happyEye) {
        // closed smiling eyes, the cheeks pushing up under them
        ctx.lineWidth = LW + 2;
        ctx.beginPath(); ctx.arc(x, y + 18, 40, Math.PI * 1.12, Math.PI * 1.88); ctx.stroke();
        ctx.lineWidth = 5; ctx.globalAlpha = 0.55;
        ctx.beginPath(); ctx.arc(x + s * 6, y + 70, 26, Math.PI * 1.22, Math.PI * 1.78); ctx.stroke();
        ctx.globalAlpha = 1;
        continue;
      }
      ctx.save();
      ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff'; ctx.fill();
      ctx.clip();
      // pupil (+ the story's iris, see the contract above) and two catchlights from the upper left
      const px = x + look[0] * 22 - s * 4, py = y + look[1] * 18 + 6;
      ctx.fillStyle = '#0b0b0b';
      ctx.beginPath(); ctx.arc(px, py, pr, 0, Math.PI * 2); ctx.fill();
      if (!blink || blink < 0.5) {
        const cr = pr * 0.34;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.ellipse(px - pr * 0.42, py - pr * 0.46, cr, cr * 0.92, 0, 0, Math.PI * 2); ctx.fill();
        ctx.globalAlpha = 0.8; ctx.beginPath(); ctx.ellipse(px + pr * 0.4, py + pr * 0.36, cr * 0.42, cr * 0.42, 0, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1;
      }
      // upper lid: the expression's, lower when looking down and lifted when looking up; the blink on top
      let lid = L('lid'); let tilt = s * L('tilt');
      lid = lookDown > 0 ? Math.max(lid, lid + (0.32 - lid) * 0.75 * lookDown) : lid * (1 + 0.6 * lookDown);
      lid = Math.max(lid, blink);
      // a blink shuts on a lash line in the lower half of the eye (the upper lid stops at 80 %, the lower one rises flat
      // to meet it), so a closed eye reads as closed and not as an empty outline
      const shut = clamp((lid - 0.8) / 0.2, 0, 1);
      lid = Math.min(lid, 0.8); tilt *= 1 - shut;
      // lower lid: smiles and squints push it up (the cheek); never over the upper one
      let low = Math.min(L('low') + (A.happyEye || B.happyEye ? 0.18 * kE * (B.happyEye ? 1 : 0) + 0.18 * (1 - kE) * (A.happyEye ? 1 : 0) : 0), Math.max(0, 0.92 - lid));
      low = Math.max(low, 0.205 * shut);
      if (lid > 0.002) {
        ctx.fillStyle = skin;
        const ly = y - ry + lid * 2 * ry;
        ctx.save(); ctx.translate(x, ly); ctx.rotate(tilt);
        ctx.fillRect(-rx * 1.5, -ry * 3, rx * 3, ry * 3);
        ctx.lineWidth = LW; ctx.beginPath(); ctx.moveTo(-rx * 1.2, 0); ctx.lineTo(rx * 1.2, 0); ctx.stroke();
        ctx.restore();
      }
      if (low > 0.01) {
        const ly2 = y + ry - low * 2 * ry, bow = 10 * big * (1 - shut);
        ctx.fillStyle = skin;
        ctx.beginPath(); ctx.moveTo(x - rx * 1.3, ly2 + bow); ctx.quadraticCurveTo(x, ly2 - bow, x + rx * 1.3, ly2 + bow); ctx.lineTo(x + rx * 1.3, y + ry * 2); ctx.lineTo(x - rx * 1.3, y + ry * 2); ctx.closePath(); ctx.fill();
        ctx.lineWidth = LW * 0.8; ctx.beginPath(); ctx.moveTo(x - rx * 1.3, ly2 + bow); ctx.quadraticCurveTo(x, ly2 - bow, x + rx * 1.3, ly2 + bow); ctx.stroke();
      }
      ctx.restore();
      ctx.lineWidth = LW;
      ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.stroke();
    }
    // eyebrows
    if (brows) {
      ctx.lineWidth = 15;
      const arch = lerp(A.arch, B.arch, kB);
      [-1, 1].forEach((s, i) => {
        const yb = lerp(A.brow[i][0], B.brow[i][0], kB) + (i ? asB : -asB) * 0.5, tb = lerp(A.brow[i][1], B.brow[i][1], kB);
        const x = cx + s * dx, by = yb - browLift;
        ctx.beginPath(); ctx.moveTo(x - 38, by + tb * 38 * s); ctx.quadraticCurveTo(x, by - arch, x + 38, by - tb * 38 * s); ctx.stroke();
      });
    }
    // mouth: closed curves morph point by point; the open "D" morphs its width, depth and lift
    const m = clamp(mouth, 0, 1);
    ctx.lineWidth = LW;
    const mA = A.mouth, mB = B.mouth;
    if (DM.mouth === 'o' && m < 0.15) {
      ctx.fillStyle = '#3d0f12';
      ctx.beginPath(); ctx.ellipse(cx, my + 8, 22, 28, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else if (m < 0.08 && DM.mouth !== 'D') {
      const cA = Array.isArray(mA) ? mA : FACE2.neutral.mouth, cB = Array.isArray(mB) ? mB : FACE2.neutral.mouth;
      const c = cA.map((v, i) => lerp(v, cB[i], Array.isArray(mA) && Array.isArray(mB) ? kM : kM < 0.5 ? 0 : 1));
      if (asM) { c[1] += asM; c[5] -= asM; }
      ctx.beginPath(); ctx.moveTo(cx + c[0], my + c[1]); ctx.quadraticCurveTo(cx + c[2], my + c[3], cx + c[4], my + c[5]); ctx.stroke();
    } else {
      const sh = (e) => (e.mouth === 'o' ? 1 : 0), hp = (e) => (e.mouth === 'D' ? 1 : 0);
      const shock = lerp(sh(A), sh(B), kM), happyM = lerp(hp(A), hp(B), kM);
      const w = lerp(62 + m * 10, 40, shock) * (1 - 0.35 * round);
      const h = lerp(14, 40, happyM) + m * 52;
      const lift = lerp(A.lift, B.lift, kM) + asM * 0.5;
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(cx - w, my - 4 + lift);
      ctx.quadraticCurveTo(cx, my + 6, cx + w, my - 4 - lift);
      ctx.bezierCurveTo(cx + w * 0.9, my + h * 1.1, cx - w * 0.9, my + h * 1.1, cx - w, my - 4 + lift);
      ctx.closePath();
      ctx.fillStyle = '#4a1416'; ctx.fill();
      ctx.clip();
      ctx.fillStyle = '#e8686e';
      ctx.beginPath(); ctx.ellipse(cx + 6, my + h * 0.95, w * 0.55, h * 0.4, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(cx - w, my - 30, w * 2, 26 + (h > 30 ? 6 : 0));
      ctx.restore();
      ctx.beginPath();
      ctx.moveTo(cx - w, my - 4 + lift);
      ctx.quadraticCurveTo(cx, my + 6, cx + w, my - 4 - lift);
      ctx.bezierCurveTo(cx + w * 0.9, my + h * 1.1, cx - w * 0.9, my + h * 1.1, cx - w, my - 4 + lift);
      ctx.closePath(); ctx.stroke();
      // smile dimples at the corners of a happy mouth
      if (happyM > 0.5) {
        ctx.lineWidth = 6; ctx.globalAlpha = 0.6 * (happyM - 0.5) * 2;
        for (const s of [-1, 1]) { const x0 = cx + s * (w + 8), y0 = my - 4 + (s < 0 ? lift : -lift); ctx.beginPath(); ctx.moveTo(x0 - s * 4, y0 - 14); ctx.quadraticCurveTo(x0 + s * 8, y0, x0 - s * 2, y0 + 14); ctx.stroke(); }
        ctx.globalAlpha = 1; ctx.lineWidth = LW;
      }
    }
    if (this.p.mustache) {
      ctx.fillStyle = this.p.mustache; ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(cx, my - 30);
      ctx.bezierCurveTo(cx + 30, my - 52, cx + 92, my - 44, cx + 112, my - 4);
      ctx.bezierCurveTo(cx + 96, my - 14, cx + 70, my - 4, cx + 44, my - 8);
      ctx.bezierCurveTo(cx + 24, my - 10, cx + 8, my - 6, cx, my - 12);
      ctx.bezierCurveTo(cx - 8, my - 6, cx - 24, my - 10, cx - 44, my - 8);
      ctx.bezierCurveTo(cx - 70, my - 4, cx - 96, my - 14, cx - 112, my - 4);
      ctx.bezierCurveTo(cx - 92, my - 44, cx - 30, my - 52, cx, my - 30);
      ctx.fill(); ctx.stroke();
    }
    if (soot > 0) {
      ctx.fillStyle = '#2a2420'; ctx.globalAlpha = 0.55 * Math.min(1, soot);
      for (const [x, y, r] of [[cx - 170, my - 70, 46], [cx + 160, my - 40, 38], [cx + 40, 60, 54], [cx - 60, my + 70, 30], [cx + 110, 110, 26]]) { ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.7, 0.4, 0, Math.PI * 2); ctx.fill(); }
      ctx.globalAlpha = 1;
    }
    if (this.p.blush) {
      // the cheeks ride up a little with a smile
      const up = 10 * lerp(A.happyEye || A.mouth === 'D' ? 1 : 0, B.happyEye || B.mouth === 'D' ? 1 : 0, kk);
      ctx.fillStyle = this.p.blush; ctx.globalAlpha = 0.55;
      for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(cx + s * 150, my - 52 - up, 40, 24, 0, 0, Math.PI * 2); ctx.fill(); }
      ctx.globalAlpha = 1;
    }
    if (this.p.glasses) {
      ctx.lineWidth = 8; ctx.strokeStyle = this.p.glasses;
      for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(cx + s * dx, ey + 4, 70, 70, 0, 0, Math.PI * 2); ctx.stroke(); }
      ctx.beginPath(); ctx.moveTo(cx - 24, ey - 6); ctx.quadraticCurveTo(cx, ey - 20, cx + 24, ey - 6); ctx.stroke();
      ctx.strokeStyle = '#0b0b0b';
    }
    this.faceTex.needsUpdate = true;
  }

  // ---------- pose ----------
  applyPose(nameA, nameB, k, t, opts = {}) {
    if (Character.motor >= 3) this._pw = Character._ws;   // motor 3: posed in this sample (engine/story.js rest layer)
    if (this.life ?? Character.life) return this._poseLife(nameA, nameB, k, t, opts);
    if (this._lifeUsed) this._unlife();
    const { talk = 0, run = 0, flail = 0, walk = 0 } = opts;
    const A = POSES[nameA] || POSES.idle, B = POSES[nameB] || POSES.idle;
    const arm = (key, i) => lerp(A[key][i], B[key][i], k);
    const wob = (f, ph) => Math.sin(t * f + ph + this.seed);
    for (const a of this.arms) {
      const key = a.side < 0 ? 'R' : 'L';
      let rx = arm(key, 0), rz = arm(key, 1), ex = arm(key, 2);
      // talking beats
      rx += talk * 0.18 * wob(7.3, a.side) ; ex += talk * 0.25 * wob(5.1, 1 + a.side);
      // running / walking swing
      rx += run * 0.9 * Math.sin(t * 13 + (a.side < 0 ? 0 : Math.PI));
      rx += walk * 0.38 * Math.sin(t * WALK_W + (a.side < 0 ? Math.PI : 0));
      const pointing = (a.side < 0 && (nameB === 'point')) || (a.side > 0 && nameB === 'tap');
      a.finger.visible = pointing && k > 0.4;
      rz += flail * 0.4 * wob(9, a.side * 2); rx += flail * 0.5 * wob(11, a.side);
      // idle breathing
      rz += 0.03 * wob(1.7, a.side);
      a.sh.rotation.set(rx, 0, rz);
      a.el.rotation.set(ex, 0, 0);
    }
    for (let i = 0; i < 2; i++) {
      const L = this.legs[i];
      const ph = i === 0 ? 0 : Math.PI;
      const sw = Math.sin(t * 13 + ph);
      const ws = Math.sin(t * WALK_W + ph);
      L.pivot.rotation.x = run * 0.75 * sw + flail * 0.5 * wob(8, i * 3) - walk * 0.42 * ws;
      L.knee.rotation.x = run * (0.9 + 0.6 * Math.max(0, -Math.cos(t * 13 + ph))) + flail * 0.6
        + walk * (0.12 + 0.55 * Math.max(0, Math.cos(t * WALK_W + ph)));
    }
    this.hips.position.y = 0.6 + run * 0.06 * Math.abs(Math.sin(t * 13)) + talk * 0.012 * wob(6.2, 0)
      + walk * 0.035 * Math.abs(Math.sin(t * WALK_W));
    this.torso.rotation.x = run * 0.18;
    this.torso.rotation.z = 0.025 * wob(1.3, 0) + talk * 0.03 * wob(3.1, 2);
    this.head.rotation.x = -run * 0.15 + talk * 0.05 * wob(4.7, 1);
    this.head.rotation.z = 0.04 * wob(1.1, 3) + talk * 0.05 * wob(2.9, 0);
    this.head.rotation.y = talk * 0.06 * wob(2.3, 5);
  }

  // ======================================================================= life layer (opt-in)
  _dangle(obj, kind) { this.dangles.push({ obj, kind, r0: obj.rotation.clone(), p0: obj.position.clone() }); }
  _lopt(k) { const l = this.life ?? Character.life; return !(l && typeof l === 'object' && l[k] === false); }
  _shown() { for (let o = this.root; o; o = o.parent) if (!o.visible) return false; return true; }
  _poseOf(n) { return n && typeof n === 'object' && n.R ? n : LIFE_POSES[n] || POSES.idle; }

  // back to the rest values of everything only the life layer moves (a character that leaves life mode)
  _unlife() {
    this._lifeUsed = false; this._req = null; this._gait = null; this._talkW = 0;
    this.head.position.y = this.headY ?? 0.95; this.hips.position.set(0, 0.6, 0); this.hips.rotation.set(0, 0, 0); this.torso.rotation.y = 0;
    for (const a of this.arms) a.sh.position.y = 0.5;
    for (const L of this.legs) { L.pivot.rotation.set(0, 0, 0); L.knee.rotation.set(0, 0, 0); L.boot.rotation.set(0, 0, 0); }
    for (const d of this.dangles) { d.obj.rotation.copy(d.r0); d.obj.position.copy(d.p0); }
  }

  // Phase 2 runs at render time from scene.onBeforeRender, when this frame's camera is known (gaze 'cam', LOD).
  // It is idempotent per frame: the composer renders the scene more than once, finish() runs on the first pass only.
  // cam (optional): the story camera; renders of the scene through any other camera (a screen in the set drawn into a
  // render target) then never run phase 2.
  static install(scene, cam) {
    if (cam && cam.isCamera) Character.cam = cam;
    if (!scene || !scene.isScene || scene.userData.__life) return;
    Object.defineProperty(scene.userData, '__life', { value: true, enumerable: false, configurable: true });
    const prev = scene.onBeforeRender;
    scene.onBeforeRender = function (renderer, sc, camera, target) {
      if (typeof prev === 'function') prev.call(this, renderer, sc, camera, target);
      if (!Character.cam || camera === Character.cam) Character.finishAll(camera);
    };
    Character._hooked = true;
  }
  static finishAll(camera) {
    const f = Character._frame;
    Character._rendered = true;
    for (const c of Character.all) {
      if (c._stamp !== f || c._fin === f || !(c.life ?? Character.life)) continue;
      c._fin = f;
      if (c._shown()) c.finish(camera);
    }
  }
  _autoInstall() { let o = this.root; while (o.parent) o = o.parent; if (o.isScene) Character.install(o); }

  // Phase 1 (inside applyPose): the pose blend plus breathing, weight shift, head drift and gesture beats.
  // Everything is a function of t, the seed and the options: rigid transforms of the existing groups only.
  _poseLife(nameA, nameB, k, t, o) {
    if (Character._rendered) { Character._frame++; Character._rendered = false; }
    this._stamp = Character._frame; this._lifeUsed = true; this._ws = Character._ws;
    if (!Character._hooked) this._autoInstall();
    const P = this.persona, S = this.seed;
    const talk = o.talk || 0, run = o.run || 0, flail = o.flail || 0, walk = o.walk || 0;
    this._lt = t; this._gait = null; this._talkW = o.talkW ?? talk;
    const A = o.mix || this._poseOf(nameA), B = o.mix || this._poseOf(nameB), kk = o.mix ? 1 : k;
    const arm = (key, i) => lerp(A[key][i], B[key][i], kk);
    const wob = (f, ph) => Math.sin(t * f + ph + S);
    const tt = t * P.tempo;
    // breathing: an asymmetric cycle at the persona period, deeper when talking or running
    const bx = TAU * t / P.breathP + P.ph;
    const b = this._lopt('breathe') ? Math.sin(bx + 0.35 * Math.sin(bx)) * (1 + 0.6 * Math.min(1, talk + run)) : 0;
    // weight shift from one leg to the other (standing only; o.weight 0..1 or false)
    const still = Math.min(clamp(1 - 2 * (walk + run + flail), 0, 1), o.weight === false ? 0 : (o.weight ?? 1)) * (this._lopt('weight') ? 1 : 0);
    let w = 0;
    if (still > 0) { const W = ev(t, S, Character.motor >= 2 ? P.shiftP * 0.55 : P.shiftP, 0.7, 21), sd = (j) => (lh(S, j, 22) < 0.5 ? -1 : 1); w = lerp(sd(W.i - 1), sd(W.i), smooth(W.a / 0.9)) * still; }
    this._breath = b; this._w = w;
    // gesture beats while talking (word stresses for the narrated speaker, a persona rhythm for chatter)
    let hx = 0, hz = 0;
    const add = { '-1': [0, 0, 0, 0], 1: [0, 0, 0, 0] };
    if (talk > 0 && this._lopt('beats')) for (const Bt of this._beatsAt(t, o.beats)) {
      const e = beatEnv(Bt.x, 0.17) * talk * P.gest; if (!e) continue;
      const type = Math.floor(lh(S, Bt.j, 33) * 5), hand = lh(S, Bt.j, 34) < 0.72 ? P.hand : -P.hand, H = add[hand];
      hx += 0.03 * e;
      if (type === 0) { H[2] -= 0.4 * e; H[0] -= 0.1 * e; }                                   // forearm flick
      else if (type === 1) { H[1] += hand * 0.42 * e; H[0] -= 0.16 * e; H[2] += 0.1 * e; }    // open-palm sweep
      else if (type === 2) { hx += 0.07 * e; hz += 0.04 * hand * e; }                          // head nod
      else if (type === 3) { for (const s of [-1, 1]) { add[s][3] += 0.028 * e; add[s][2] -= 0.22 * e; add[s][1] += s * 0.12 * e; } hz += 0.05 * P.hand * e; } // shrug
      else for (const s of [-1, 1]) { add[s][2] -= 0.28 * e; add[s][0] -= 0.09 * e; }        // two-hand beat
    }
    // motor 2: the body follows the voice (loudness -> shoulders, lean and head; stresses -> nods and forearm beats) and
    // every phrase gets its own arm posture (springing in at the phrase start), so a talking character is never rigid
    const VB = Character.motor >= 2 && talk > 0 && this._lopt('voiceBody') ? this._voiceBody(t, talk, Array.isArray(o.beats)) : null;
    if (VB) { hx += VB.nod; hz += VB.roll; }
    const pt = o.point ?? nameB, pk = o.mix ? (o.pointK ?? 1) : k;
    for (const a of this.arms) {
      const key = a.side < 0 ? 'R' : 'L', ad = add[a.side];
      let rx = arm(key, 0), rz = arm(key, 1), ex = arm(key, 2);
      if (VB) {
        // only arms near the rest pose take the phrase posture (a raised or busy arm stays as the story put it)
        const busy = clamp(1 - (Math.abs(rx - 0.05) + Math.abs(ex + 0.35)) / 0.9, 0, 1), d = VB.arm[a.side];
        rx += busy * d[0]; rz += busy * d[1] * -a.side; ex += busy * d[2] - 0.22 * VB.beat * busy * (a.side === P.hand ? 1 : 0.4);
      }
      rx += ad[0] + talk * 0.07 * fbm(t * 1.1, S * 3 + a.side + 5); ex += ad[2] + talk * 0.1 * fbm(t * 0.9, S * 5 + a.side + 5); rz += ad[1];
      rx += run * 0.9 * Math.sin(t * 13 + (a.side < 0 ? 0 : Math.PI));
      rx += walk * 0.38 * Math.sin(t * WALK_W + (a.side < 0 ? Math.PI : 0));
      a.finger.visible = ((a.side < 0 && pt === 'point') || (a.side > 0 && pt === 'tap')) && pk > 0.4;
      rz += flail * 0.4 * wob(9, a.side * 2); rx += flail * 0.5 * wob(11, a.side);
      // idle: a slow sway (never a metronome) and the arms ride the breath
      rz += 0.035 * fbm(tt * 0.35, S * 7 + a.side) + a.side * 0.01 * b; rx += 0.03 * fbm(tt * 0.3, S * 11 + a.side);
      a.sh.rotation.set(rx, 0, rz); a.el.rotation.set(ex, 0, 0);
      a.sh.position.y = 0.5 + 0.005 * b + ad[3] + (VB ? VB.shrug : 0);
    }
    for (let i = 0; i < 2; i++) {
      const L = this.legs[i], side = i ? 1 : -1, ph = i ? Math.PI : 0;
      const sw = Math.sin(t * 13 + ph), ws = Math.sin(t * WALK_W + ph);
      const free = Math.max(0, -side * w); // the leg without the weight bends a little
      L.pivot.rotation.set(run * 0.75 * sw + flail * 0.5 * wob(8, i * 3) - walk * 0.42 * ws - 0.07 * free, 0,
        side * P.stance * still - 0.03 * w - Math.asin(clamp(0.022 * w / 0.57, -1, 1)));
      L.knee.rotation.set(run * (0.9 + 0.6 * Math.max(0, -Math.cos(t * 13 + ph))) + flail * 0.6 + walk * (0.12 + 0.55 * Math.max(0, Math.cos(t * WALK_W + ph))) + 0.17 * free, 0, 0);
      L.boot.rotation.set(0, 0, 0);
    }
    // hips: the old walk flag bobs the right way round here (lowest at contact); the weight shift moves the pelvis over one foot
    this.hips.position.set(0.022 * w, 0.6 + run * 0.06 * Math.abs(Math.sin(t * 13)) - walk * 0.045 * Math.abs(Math.sin(t * WALK_W)) - 0.004 * Math.abs(w), 0);
    this.hips.rotation.set(0, 0, 0.03 * w);
    this.torso.rotation.set(run * 0.18 - 0.012 * b + 0.012 * fbm(tt * 0.2, S + 31) + (VB ? VB.lean : 0), VB ? VB.twist : 0, -0.045 * w + 0.022 * fbm(tt * 0.27, S + 3));
    const dr = this._lopt('drift') ? 1 : 0;
    this.head.position.y = (this.headY ?? 0.95) + 0.006 * b;
    this.head.rotation.set(-run * 0.15 + hx + dr * 0.035 * fbm(tt * 0.32, S + 21) - 0.008 * b,
      dr * 0.07 * fbm(tt * 0.22, S + 23),
      dr * (P.tilt + 0.04 * fbm(tt * 0.27, S + 22)) + hz + 0.02 * w);
    if (Character.motor >= 3) this._life3(t, o, { talk, run, walk, still, b, w, arm, tt, dr });
  }

  // motor 3: the layer added on top of the motor 2 pose (engine/motor3.js). Phase 1 only, so everything the story does
  // afterwards (IK, held props, gait) sees and keeps it:
  //   - the narrated speaker breathes with the voice: a breath in before each phrase (deeper after a longer pause), out
  //     while talking; everyone breathes a little deeper (chest, shoulders, head)
  //   - a slow pelvis sway on top of the weight shifts (the shoulders counter it), a weight shift that settles with a
  //     touch of overshoot, and small head motion at ~1 Hz (fbm: smooth, never per-frame noise)
  //   - keywords (*word* in the script): a hand beat with a wind-up before the word, the strike on it and a damped
  //     settle (the favourite hand; the other one echoes it), and a nod that lifts first; free arms only
  //   - follow-through from the window's history (this._secNow, engine/motor3.js secondaryAt): arms that trail in turns
  //     and swing past when they stop, swing forward on a stop and back on a start; torso and head turn ahead of the body,
  //     the head nods and the torso leans on a stop
  _life3(t, o, L) {
    const P = this.persona, S = this.seed, voice = Array.isArray(o.beats) && L.talk > 0;
    // breathing
    let b3 = L.b;
    if (voice && this._lopt('breathe')) { const sb = this._speechBreath(t); if (sb != null) b3 = lerp(L.b, sb, clamp(L.talk * 1.4, 0, 1)); }
    const db = (k3, k2) => k3 * b3 - k2 * L.b;
    for (const a of this.arms) a.sh.position.y += db(0.008, 0.005);
    this.torso.rotation.x += -db(0.016, 0.012); this.head.position.y += db(0.008, 0.006); this.head.rotation.x += -db(0.01, 0.008);
    // pelvis sway (with its counter in the shoulders) and the weight shift's settle
    const n = fbm(L.tt * 0.18, S + 311) * L.still;
    let w3 = L.w;
    if (L.still > 0) { const W = ev(t, S, P.shiftP * 0.55, 0.7, 21), sd = (j) => (lh(S, j, 22) < 0.5 ? -1 : 1); w3 = lerp(sd(W.i - 1), sd(W.i), spring(W.a, 0.95, 0.72)) * L.still; }
    const dw = w3 - L.w;
    this.hips.position.x += 0.006 * n + 0.022 * dw; this.hips.rotation.z += 0.012 * n + 0.03 * dw;
    this.torso.rotation.z += -0.009 * n - 0.045 * dw; this.head.rotation.z += 0.02 * dw;
    // head micro-motion
    if (L.dr) { const g = 1 + 0.5 * L.talk; this.head.rotation.x += 0.01 * g * fbm(t * 0.9, S + 301); this.head.rotation.y += 0.014 * g * fbm(t * 0.8, S + 302); this.head.rotation.z += 0.008 * g * fbm(t * 1.0, S + 303); }
    // the head's attitude: a talking character takes a new one with every phrase (a turn, a tilt, chin up or down,
    // springing in just before the phrase: the head shows the thought changing, which reads even in a close-up); a
    // listener changes it now and then, smaller (never a statue)
    this._kw3 = 0;
    if (L.dr && this._lopt('voiceBody') && L.run + L.walk < 0.5) {
      const att = (j, a) => [(lh(S, j, 81) - 0.5) * 2 * a[0], (lh(S, j, 82) - 0.45) * 2 * a[1], (lh(S, j, 83) - 0.5) * 2 * a[2]];
      let A = null;
      if (L.talk > 0) {
        const ph = this._phrases(voice), amp = [0.11, 0.05, 0.08];
        let i = -1; for (let j = 0; j < ph.length && ph[j][0] - 0.2 <= t; j++) i = j;
        if (i >= 0) {
          const a0 = i ? att(i - 1, amp) : [0, 0, 0], a1 = att(i, amp), k = spring(t - (ph[i][0] - 0.2), 1.4, 0.7);
          const rel = i + 1 >= ph.length || ph[i + 1][0] - ph[i][1] > 1.2 ? 1 - smooth((t - ph[i][1] - 0.3) / 0.8) : 1;
          A = [0, 1, 2].map((c) => lerp(a0[c], a1[c], k) * rel * L.talk * P.gest);
        }
      } else if (!this.p.mannequin) {
        const E = ev(t, S + 17, P.lookP * 0.55, 0.7, 84), amp = [0.065, 0.03, 0.05], k = spring(E.a, 1.1, 0.75);
        const a0 = att(E.i - 1 + 1000, amp), a1 = att(E.i + 1000, amp);
        A = [0, 1, 2].map((c) => lerp(a0[c], a1[c], k) * L.still);
      }
      if (A) { this.head.rotation.y += A[0]; this.head.rotation.x += A[1]; this.head.rotation.z += A[2]; this.torso.rotation.y += 0.25 * A[0]; }
    }
    // keyword beats (the speaker: hand, nod and brows on the word); a listener lifts the head and the brows on some of
    // them, a beat later (it is taking it in)
    if (this._lopt('beats') && !this.p.mannequin) {
      const hl = Character._hlTimes(); let acc = 0, nod = 0, brow = 0, take = 0;
      for (let i = 0; i < hl.length; i++) {
        const x = t - hl[i]; if (x < -0.25) break; if (x > 1.2) continue;
        if (voice) { acc += accent3(x); nod += x < -0.12 ? 0 : x < 0 ? -0.35 * Math.sin(Math.PI * (x + 0.12) / 0.12) : pulse(x, 0.1); brow += pulse(x + 0.04, 0.12); }
        else if (L.talk <= 0 && lh(S, Math.round(hl[i] * 100), 85) < 0.55) take += pulse(x - 0.16, 0.16);
      }
      if (acc || nod || brow) {
        const e = L.talk * P.gest;
        this.head.rotation.x += 0.08 * nod * e; this._kw3 = clamp(brow * e, 0, 1.2);
        for (const a of this.arms) {
          const key = a.side < 0 ? 'R' : 'L', free = clamp(1 - (Math.abs(L.arm(key, 0) - 0.05) + Math.abs(L.arm(key, 2) + 0.35)) / 0.9, 0, 1), k = (a.side === P.hand ? 1 : 0.35) * free * e;
          a.el.rotation.x += -0.5 * acc * k; a.sh.rotation.x += -0.2 * acc * k; a.sh.rotation.z += -a.side * 0.06 * Math.max(0, acc) * k;
        }
      }
      if (take) { const e = take * L.still * P.gest; this.head.rotation.x -= 0.045 * e; this.head.position.y += 0.006 * e; this._kw3 = clamp(0.8 * e, 0, 1); }
    }
    // follow-through
    const sc = this._lopt('secondary') ? this._secNow : null;
    if (sc) {
      const M = Character.m3 || {};
      for (const a of this.arms) { a.sh.rotation.x += a.side * (M.armYaw ?? 0.5) * sc.d - (M.armStop ?? 0.28) * sc.dv; a.sh.rotation.z += a.side * (M.armOut ?? 0.18) * Math.abs(sc.d); }
      this.torso.rotation.y += -(M.torsoLead ?? 0.3) * sc.d; this.torso.rotation.x += (M.torsoStop ?? 0.05) * sc.dv;
      this.head.rotation.y += sc.lead; this.head.rotation.x += (M.headStop ?? 0.07) * sc.dv;
    }
  }
  // motor 3: the speaker's chest (-1..1): in before each phrase (0.12-0.45 s, deeper after a longer pause), out while talking
  _speechBreath(t) {
    const ph = this._phrases(true); if (!ph.length) return null;
    const inh = (j) => (j ? clamp(ph[j][0] - ph[j - 1][1] - 0.05, 0.12, 0.45) : 0.4), peak = (j) => (j ? clamp((ph[j][0] - ph[j - 1][1]) / 0.35, 0.35, 1) : 1);
    const ex = (j, x) => peak(j) * (1 - 0.75 * smooth((x - ph[j][0]) / Math.max(0.8, ph[j][1] - ph[j][0] + 0.3)));
    let i = -1; for (let j = 0; j < ph.length && ph[j][0] - inh(j) <= t; j++) i = j;
    if (i < 0) return -0.5;
    const c = t >= ph[i][0] ? ex(i, t) : lerp(i ? ex(i - 1, t) : 0.25, peak(i), smooth((t - (ph[i][0] - inh(i))) / inh(i)));
    return 2 * c - 1;
  }
  // motor 3: the starts of the script's highlighted words (*word*), the keyword beats
  static _hlTimes() {
    const tl = Character.tl; if (!tl || !tl.words) return [];
    if (Character._hlT && Character._hlT.src === tl) return Character._hlT.list;
    Character._hlT = { src: tl, list: tl.words.filter((w) => w.hl).map((w) => w.start) };
    return Character._hlT.list;
  }

  // motor 2: voice-driven body layer. Loudness is the narration's lip envelope averaged over 0.25 s (no syllable jitter);
  // a stress is a rise of it. Phrases: the narration split at pauses (voice) or the persona's chatter rhythm (babble).
  _voiceBody(t, talk, voice) {
    const P = this.persona, S = this.seed, tl = Character.tl;
    let e = 0, e0 = 0;
    if (voice && tl && tl.lips) {
      for (let i = 0; i < 6; i++) e += tl.lips(t - 0.2 + i * 0.05).open / 6;
      for (let i = 0; i < 6; i++) e0 += tl.lips(t - 0.38 + i * 0.05).open / 6;
    } else { e = 0.5 + 0.3 * fbm(t * 1.7, S + 91); e0 = 0.5 + 0.3 * fbm((t - 0.18) * 1.7, S + 91); }
    e = clamp(e * 1.6, 0, 1); e0 = clamp(e0 * 1.6, 0, 1);
    const beat = clamp((e - e0) * 3, 0, 1) * talk;
    // phrase postures (deltas to [shoulder rx, shoulder rz (out), elbow] per arm), springing in 0.25 s before each phrase
    const POST = [[[0, 0, 0], [0, 0, 0]], [[-0.38, 0.05, -0.6], [0, 0, 0]], [[-0.3, 0.16, -0.42], [-0.3, 0.16, -0.42]],
      [[0, 0, 0], [-0.38, 0.05, -0.6]], [[-0.26, -0.1, -0.8], [-0.26, -0.1, -0.8]], [[-0.18, 0.28, -0.2], [0, 0, 0]]];
    const ph = this._phrases(voice);
    const pick = (j) => { const q = POST[1 + Math.floor(lh(S, j, 71) * (POST.length - 1))]; return P.hand < 0 ? { '-1': q[0], 1: q[1] } : { '-1': q[1], 1: q[0] }; };
    const arm = { '-1': [0, 0, 0], 1: [0, 0, 0] };
    let i = -1; for (let j = 0; j < ph.length && ph[j][0] - 0.25 <= t; j++) i = j;
    for (let j = Math.max(0, i - 2); j <= i; j++) {
      const prev = j === 0 || ph[j - 1][1] < ph[j][0] - 1.2 ? { '-1': [0, 0, 0], 1: [0, 0, 0] } : pick(j - 1), cur = pick(j);
      const kk = spring(t - (ph[j][0] - 0.25), 1.5, 0.75);
      // the posture relaxes once the phrase is over and nothing follows soon
      const rel = j === i && (j + 1 >= ph.length || ph[j + 1][0] - ph[j][1] > 1.2) ? 1 - spring(t - ph[j][1] - 0.2, 1.1, 0.9) : 1;
      for (const sd of ['-1', '1']) for (let c = 0; c < 3; c++) {
        if (j === Math.max(0, i - 2)) arm[sd][c] = prev[sd][c];
        arm[sd][c] += (cur[sd][c] - prev[sd][c]) * kk;
        if (j === i) arm[sd][c] *= rel;
      }
    }
    for (const sd of ['-1', '1']) for (let c = 0; c < 3; c++) arm[sd][c] *= talk * P.gest;
    return { arm, beat, nod: 0.04 * beat - 0.015 * e * talk, roll: 0.025 * fbm(t * 0.5, S + 93) * talk, shrug: 0.01 * e * talk + 0.008 * beat,
      lean: 0.03 * e * talk, twist: 0.05 * fbm(t * 0.35, S + 95) * talk };
  }
  _phrases(voice) {
    if (voice && this._phr) return this._phr;
    const tl = Character.tl, out = [];
    if (voice && tl && tl.words && tl.words.length) {
      let a = tl.words[0].start, prev = tl.words[0];
      for (const w of tl.words.slice(1)) {
        if (w.start - prev.end > 0.28 || /[.!?…:;]$/.test(prev.text)) { out.push([a, prev.end]); a = w.start; }
        prev = w;
      }
      out.push([a, prev.end]);
      return (this._phr = out);
    }
    if (!this._phrB) { this._phrB = []; for (let j = 0; j < 400; j++) { const t0 = evT(j, this.seed + 55, 2.6, 0.8, 72); this._phrB.push([t0, t0 + 2.0]); } }
    return this._phrB;
  }

  // the last three gesture beats: explicit times (word starts) or the persona's jittered rhythm
  _beatsAt(t, list) {
    const out = [];
    if (Array.isArray(list)) {
      let lo = 0, hi = list.length - 1, i = -1;
      while (lo <= hi) { const m = (lo + hi) >> 1; if (list[m] <= t + 0.1) { i = m; lo = m + 1; } else hi = m - 1; }
      for (let j = i; j >= 0 && j > i - 3; j--) out.push({ x: t - list[j], j: Math.round(list[j] * 100) });
    } else {
      const P = this.persona.beatP / this.persona.tempo, E = ev(t + 0.1, this.seed, P, 0.8, 31);
      for (let j = E.i; j > E.i - 3; j--) out.push({ x: t - evT(j, this.seed, P, 0.8, 31), j });
    }
    return out;
  }

  // Distance-driven walk/run: g = { p (stride phase, cycles), L (step length, m), vn (speed 0..1), lift (0..1), run (0..1) },
  // usually from people.walkPath. The stance foot stays planted (its offset follows the distance walked), the hips are
  // lowest at contact, the pelvis sways over the stance foot, the shoulders counter-twist, the arms swing against the legs
  // and the head stays level. Call after applyPose and before any arm IK.
  gait(t, g) {
    if (!g) return;
    const sc = this.root.scale.x || 1, run = clamp(g.run || 0, 0, 1);
    const vn = clamp(g.vn ?? 1, 0, 1), lift = clamp(g.lift ?? vn, 0, 1), gw = smooth(vn * 2.5);
    const L = (g.L || 0.37) / sc, D = lerp(0.62, 0.36, run), zc = D * L, p = g.p || 0;
    const hsw = lerp(0.075, 0.14, run) * lift;
    const feet = [];
    for (let i = 0; i < 2; i++) {
      const side = i ? 1 : -1, q = (((p + (i ? 0.5 : 0)) % 1) + 1) % 1, stance = q < D;
      let z, y = 0, pitch;
      if (stance) { const u = q / D; z = zc * (1 - 2 * u); pitch = vn * (-0.28 * (1 - smooth(u / 0.2)) + 0.4 * smooth((u - 0.7) / 0.3)); }
      else { const u = (q - D) / (1 - D); z = lerp(-zc, zc, smooth(u)); y = hsw * Math.sin(Math.PI * u); pitch = vn * (0.4 * (1 - smooth(u / 0.35)) - 0.28 * smooth((u - 0.6) / 0.4)); }
      y += 0.12 * Math.sin(Math.abs(pitch)); // roll on the heel or the toe instead of digging in
      feet.push({ side, z, y, pitch, stance });
    }
    let hyW = 0.6;
    for (const f of feet) if (f.stance) hyW = Math.min(hyW, 0.04 + f.y + Math.sqrt(Math.max(0, 0.556 * 0.556 - f.z * f.z)));
    const hyR = 0.535 - 0.03 * Math.cos(TAU * 2 * (p - D / 2));
    const hy = lerp(0.6, lerp(hyW, hyR, run), gw);
    const c2 = Math.cos(TAU * (p - D / 2)), cp = Math.cos(TAU * p);
    const hx = -0.016 * gw * (1 - 0.5 * run) * c2, roll = -0.03 * gw * (1 - 0.4 * run) * c2, yawP = 0.06 * gw * cp;
    this.hips.position.set(hx, hy, 0); this.hips.rotation.set(0, yawP, roll);
    this.torso.rotation.x += lerp(0.04, 0.2, run) * gw;
    this.torso.rotation.y = -0.13 * gw * cp;
    this.torso.rotation.z = -0.5 * roll;
    this.head.rotation.y += 0.07 * gw * cp;
    this.head.rotation.z -= 0.5 * roll;
    this.head.rotation.x -= lerp(0.02, 0.12, run) * gw;
    const amp = gw * lerp(0.36, 0.85, run);
    for (const a of this.arms) {
      const s = a.side < 0 ? 1 : -1; // the right arm swings back while the right leg is forward
      a.sh.rotation.x += amp * s * cp;
      a.sh.rotation.z += a.side * 0.05 * gw;
      a.el.rotation.x -= gw * (lerp(0.12, 0.3, run) + lerp(0.15, 0.25, run) * Math.max(0, -s * Math.cos(TAU * (p - 0.07))));
    }
    this.hips.updateMatrix();
    const inv = _m1.copy(this.hips.matrix).invert();
    for (let i = 0; i < 2; i++) {
      const f = feet[i], T = _v1.set(f.side * 0.11, 0.04 + f.y, f.z).applyMatrix4(inv);
      T.x -= f.side * 0.11;
      this._legIK(this.legs[i], T, f.pitch, roll, yawP);
    }
    this._gait = { p, vn, run };
  }

  // bend the knees with the feet planted where they are now (k 0..1 lowers the hips by up to 0.22 m): crouches, landings, squats
  crouch(k, o = {}) {
    if (!k) return;
    const feet = this.legs.map((L, i) => { this.root.updateMatrixWorld(true); return L.boot.localToWorld(_v2.set(0, 0, -0.05)).clone(); });
    this.hips.position.y -= 0.22 * k; this.torso.rotation.x += (o.lean ?? 0.3) * k; this.head.rotation.x -= 0.15 * k;
    this.root.updateMatrixWorld(true);
    for (let i = 0; i < 2; i++) {
      const L = this.legs[i], T = L.pivot.parent.worldToLocal(feet[i]);
      T.x -= (i ? 1 : -1) * 0.11;
      this._legIK(L, T, 0, this.hips.rotation.z, this.hips.rotation.y);
    }
  }

  // two-bone leg IK in the hips frame (T relative to the hip pivot), the boot kept level (plus a heel/toe pitch)
  _legIK(Lg, T, pitch = 0, roll = 0, yaw = 0) {
    const a = 0.29, b = 0.27;
    const D = clamp(T.length(), 0.1, (a + b) * 0.999);
    const tz = Math.asin(clamp(T.x / D, -1, 1)), tx = Math.atan2(-T.z, -T.y);
    const gam = Math.acos(clamp((a * a + D * D - b * b) / (2 * a * D), -1, 1));
    const beta = Math.PI - Math.acos(clamp((a * a + b * b - D * D) / (2 * a * b), -1, 1));
    Lg.pivot.rotation.set(tx - gam, 0, tz);
    Lg.knee.rotation.set(beta, 0, 0);
    Lg.boot.rotation.set(-(tx - gam) - beta + pitch, -yaw, -tz - roll);
  }

  _blinkAt(t) {
    const P = this.persona, S = this.seed;
    const shape = (x) => (x < 0 ? 0 : x < 0.06 ? smooth(x / 0.06) : x < 0.085 ? 1 : x < 0.19 ? 1 - smooth((x - 0.085) / 0.105) : 0);
    const M3 = Character.motor >= 3, E = ev(t, S * 7 + 3, P.blinkP, M3 ? 0.9 : 0.6, 41);   // motor 3: less regular intervals
    let b = shape(E.a);
    if (lh(S, E.i, 42) < (M3 ? 0.16 : 0.12)) b = Math.max(b, shape(E.a - 0.24)); // a double blink now and then
    return b;
  }

  // a gaze target to a world position: 'cam', a Vector3, [x, y, z], a Character, an animal or any Object3D (its actor head if it has one)
  _targetW(T, camera) {
    if (T == null || T === false) return null;
    if (T === 'cam') return camera.position.clone();
    if (T.isVector3) return T.clone();
    if (T instanceof Character) { T.root.updateMatrixWorld(true); return T.head.getWorldPosition(new THREE.Vector3()); }
    if (T.isObject3D) { const a = T.userData && T.userData.actor; T.updateMatrixWorld(true); return (a && a.head ? a.head : T).getWorldPosition(new THREE.Vector3()); }
    if (T.root && T.root.isObject3D) return this._targetW(T.root, camera);
    if (Array.isArray(T) && T.length === 3 && typeof T[0] === 'number') return new THREE.Vector3(T[0], T[1], T[2]);
    if (typeof T.x === 'number' && typeof T.y === 'number') return new THREE.Vector3(T.x, T.y, T.z || 0);
    return null;
  }

  // Gaze: eyes lead, the head takes 60% of the turn (clamped) and lags ~0.1 s. req.at = a target, or keys [[t, target], ...]
  // (null = free). Free gaze: listen to whoever talks within ~4 m, otherwise look around now and then.
  _gaze(t, camera, req) {
    const P = this.persona, S = this.seed, hd = this.head, bx = hd.rotation.x, by = hd.rotation.y;
    this.torso.updateWorldMatrix(true, false);
    const inv = _m1.copy(this.torso.matrixWorld).invert(), H0 = hd.position;
    const aimOf = (T) => {
      const w = this._targetW(T, camera); if (!w) return null;
      const d = w.applyMatrix4(inv).sub(H0), h = Math.hypot(d.x, d.z);
      if (h < 1e-4 && Math.abs(d.y) < 1e-4) return null;
      return { yaw: Math.atan2(d.x, d.z), pitch: Math.atan2(d.y, h) };
    };
    const shape = (x) => (x < 0 ? 0 : x < 0.06 ? smooth(x / 0.06) : x < 0.085 ? 1 : x < 0.19 ? 1 - smooth((x - 0.085) / 0.105) : 0);
    let blink = 0, turnWob = 0;
    const talk = clamp(this._talkW || 0, 0, 1);
    let freeCache = null;
    const free = () => {
      if (freeCache) return freeCache;
      // idle look-around: offsets that spring in at jittered times (the eyes first)
      let ey = 0, ep = 0, hy = 0, hp = 0;
      if (this._lopt('look') && req.free !== false) {
        const LP = P.lookP / P.tempo, E = ev(t, S + 202, LP, 0.8, 51), A = 1 - 0.6 * talk;
        const off = (j) => (lh(S, j, 52) < 0.35 ? [0, 0] : [(lh(S, j, 53) - 0.5) * 0.75 * A, (lh(S, j, 54) - 0.5) * 0.16 * A]);
        let o0 = off(E.i - 2);
        ey = hy = o0[0]; ep = hp = o0[1];
        for (let j = E.i - 1; j <= E.i; j++) {
          const a = off(j - 1), b = off(j), Tj = evT(j, S + 202, LP, 0.8, 51), ke = spring(t - Tj, 6, 0.9), kh = spring(t - Tj - 0.08, 1.7, 0.78);
          ey += (b[0] - a[0]) * ke; ep += (b[1] - a[1]) * ke; hy += (b[0] - a[0]) * kh; hp += (b[1] - a[1]) * kh;
          if (Math.abs(b[0] - a[0]) > 0.35) blink = Math.max(blink, shape(t - Tj + 0.02));
        }
      }
      // listen: the head and eyes go to whoever is talking nearby (weighted by how much they talk)
      let ws = 0, ly = 0, lp = 0;
      if (this._lopt('listen') && req.free !== false) {
        const me = hd.getWorldPosition(_v2);
        for (const c of Character.all) {
          if (c === this || c._stamp !== Character._frame || !(c._talkW > 0.02) || !c._shown()) continue;
          const sp = c.head.getWorldPosition(_v3), dd = sp.distanceTo(me);
          if (dd > 4.5) continue;
          const a = aimOf(sp.clone()); if (!a) continue;
          const wg = clamp(c._talkW, 0, 1) * (1 - smooth((dd - 3) / 1.5));
          ws += wg; ly += wg * wrap(a.yaw - by); lp += wg * (a.pitch + bx);
        }
      }
      const W = clamp(ws * 1.5, 0, 1) * (1 - 0.7 * talk);
      if (ws > 0) { ly = ly / ws + P.gaze[0]; lp = lp / ws + P.gaze[1]; }
      freeCache = { E: { yaw: by + lerp(ey, ly, W), pitch: -bx + lerp(ep, lp, W) }, H: { yaw: by + lerp(hy, ly, W), pitch: -bx + lerp(hp, lp, W) } };
      return freeCache;
    };
    const both = (a) => (a ? { E: a, H: a } : free());
    const at = req.at;
    let E, H;
    if (at === undefined || at === null) {
      if (req.free === false) return null;
      ({ E, H } = free());
    } else if (Array.isArray(at) && Array.isArray(at[0]) && typeof at[0][0] === 'number' && at[0].length === 2) {
      // keys [[t0, target0], [t1, target1], ...]
      const A0 = both(aimOf(at[0][1]));
      E = { ...A0.E }; H = { ...A0.H };
      let prev = A0;
      for (let i = 1; i < at.length; i++) {
        const u = t - at[i][0];
        const Ai = both(aimOf(at[i][1]));
        if (u > -0.1) {
          const dyE = wrap(Ai.E.yaw - prev.E.yaw), dpE = Ai.E.pitch - prev.E.pitch, dyH = wrap(Ai.H.yaw - prev.H.yaw), dpH = Ai.H.pitch - prev.H.pitch;
          const ke = spring(u, 6.5, 0.9), kh = spring(u - 0.07, 2.0, 0.72);
          E.yaw += dyE * ke; E.pitch += dpE * ke; H.yaw += dyH * kh; H.pitch += dpH * kh;
          if (Math.abs(dyE) > 0.5) blink = Math.max(blink, shape(u + 0.02));
          turnWob += -dyH * 0.5 * wobble(u - 0.12, 2.2, 0.3);
        }
        prev = Ai;
      }
    } else ({ E, H } = both(aimOf(at)));
    this._turnWob = turnWob;
    const hk = req.headFollow ?? 0.6;
    const dy = clamp(hk * wrap(H.yaw - by), -0.75, 0.75), dp = clamp(hk * (H.pitch + bx), -0.35, 0.35);
    hd.rotation.y = by + dy; hd.rotation.x = bx - dp;
    const ey = wrap(E.yaw - (by + dy)), ep = E.pitch + (bx - dp);
    return { lx: clamp(ey / 0.5, -1.15, 1.15), ly: clamp(-ep / 0.45, -0.9, 0.9), blink };
  }

  // Phase 2: gaze, blinks, saccades, the mouth (number | 'voice' | 'babble'), the expression take and the face painting,
  // then the secondary motion of hats, tassels and skirts. Called by finishAll(); callable by hand with a camera.
  finish(camera) {
    const t = this._lt ?? 0, P = this.persona, S = this.seed, req = this._req || {};
    const direct = !!req.direct;
    this.root.updateMatrixWorld(true);
    const hp = this.head.getWorldPosition(_v1), hs = this.head.getWorldScale(_v2).x;
    const dist = Math.max(0.05, hp.distanceTo(camera.position));
    const px = camera.isPerspectiveCamera ? (0.42 * hs) / (dist * Math.tan(camera.fov * Math.PI / 360)) * 960 : 120;
    const lod = px < 40;
    this._px = px;
    let lx = 0, ly = 0, gblink = 0;
    const g = this._lopt('gaze') && !direct ? this._gaze(t, camera, req) : null;
    if (g) { lx = g.lx; ly = g.ly; gblink = g.blink; }
    // motor 3: with a free gaze the eyes go where the head is turning (engine/motor3.js secondaryAt), ~0.13 s ahead of it
    const M3 = Character.motor >= 3, s3 = M3 ? this._sec3 : null;
    if (s3 && s3.eye && g && req.at == null) { lx = clamp(lx + s3.eye[0] / 0.5, -1.15, 1.15); ly = clamp(ly - s3.eye[1] / 0.45, -0.9, 0.9); }
    // expression take: a blink across the switch, a brow pop and a small head take
    let browLift = req.browLift || 0, eblink = 0;
    if (req.exprSince != null && isFinite(req.exprSince)) {
      const s = req.exprSince, nx = req.exprNext ?? Infinity;
      if (req.exprTake !== false) { browLift += 16 * pulse(s, 0.09); this.head.rotation.x -= 0.05 * pulse(s, 0.1); }
      eblink = Math.max(1 - smooth(s / 0.07), isFinite(nx) ? 1 - smooth(nx / 0.07) : 0);
    }
    // motor 2: an expression switch found by the temporal window (engine/motor2.js) morphs the face and gets an automatic
    // take: a brow flash and a small head dip centred on the switch, the eyes closing across it when their shape changes
    const mo = Character.motor >= 2 && this._morph && (this._morph.from === (req.expr || 'neutral') || this._morph.to === (req.expr || 'neutral')) ? this._morph : null;
    if (mo && !(req.exprSince != null && isFinite(req.exprSince)) && req.exprTake !== false && mo.take > 0) {
      browLift += (M3 ? 13 : 9) * mo.take;
      if (mo.to === 'shock' || mo.to === 'angry' || mo.to === 'happy') this.head.rotation.x -= (M3 ? 0.055 : 0.035) * mo.take;
      // motor 3: the reaction reads in the whole head (a tilt away on a shock, towards on a laugh)
      if (M3 && (mo.to === 'shock' || mo.to === 'happy')) this.head.rotation.z += (mo.to === 'shock' ? -0.04 : 0.035) * P.hand * mo.take;
      if (eyeShape(mo.from) !== eyeShape(mo.to)) eblink = Math.max(eblink, 1 - smooth((Math.abs(mo.p) - 0.5) / 2));
    }
    if (Character.motor >= 2 && this._turnBlink) eblink = Math.max(eblink, this._turnBlink);
    // motor 3: the brows rise on a keyword (the speaker's emphasis, a listener's take: _life3)
    if (M3 && this._kw3 && req.brows !== false) browLift += 9 * this._kw3;
    // motor 3: the narrator's character blinks at most phrase ends (people blink in the pauses)
    if (M3 && req.mouth === 'voice' && this._lopt('blink') && !req.blinkFixed) {
      const sh = (x) => (x < 0 ? 0 : x < 0.06 ? smooth(x / 0.06) : x < 0.085 ? 1 : x < 0.19 ? 1 - smooth((x - 0.085) / 0.105) : 0);
      for (const [, e] of this._phrases(true)) { const x = t - e - 0.07; if (x < 0) break; if (x < 0.2 && lh(Math.round(e * 100), S, 911) < 0.6) eblink = Math.max(eblink, sh(x)); }
    }
    let blink = req.blinkFixed ? (req.blink || 0) : Math.max(req.blink || 0, this._lopt('blink') ? this._blinkAt(t) : 0, gblink, eblink);
    let sx = 0, sy = 0;
    if (!lod && this._lopt('sacc')) {
      const E = ev(t, S + 101, P.saccP, 0.9, 61), off = (j) => [(lh(S, j, 62) - 0.5) * 0.42, (lh(S, j, 63) - 0.5) * 0.2];
      const a = off(E.i - 1), b = off(E.i), k = smooth(E.a / 0.045), amp = req.fixate ? 0.3 : 1;
      sx = lerp(a[0], b[0], k) * amp; sy = lerp(a[1], b[1], k) * amp;
    }
    let mouth = req.mouth ?? 0, round = req.round || 0;
    if (mouth === 'voice') {
      const tl = Character.tl, L = tl && tl.lips ? tl.lips(t) : { open: tl ? tl.mouth(t) : 0, round: 0 };
      mouth = L.open; round = L.round || 0;
    } else if (mouth === 'babble') mouth = babble(t, S * 13 + 1, req.talk ?? 1);
    if (typeof mouth !== 'number' || !isFinite(mouth)) mouth = 0;
    const expr = req.expr || 'neutral';
    if (expr === 'shock' && !direct) mouth = Math.min(0.12, mouth);
    if (lod) { mouth = Math.round(mouth * 10) / 10; round = Math.round(round * 4) / 4; }
    const look0 = req.look || [0, 0], look = [look0[0] + lx + sx, look0[1] + ly + sy];
    let m2 = mo && mo.k > 0.001 && mo.k < 0.999 ? mo : null;
    // motor 3: the features move in turn (brows first, then the eyes, the mouth last, on the word), and every face is a
    // little asymmetric (one brow higher, one mouth corner up: fixed per character)
    let st = null, asym = null;
    if (M3 && !this.p.mannequin) {
      asym = [(lh(S, 1, 977) - 0.5) * 9, (lh(S, 2, 977) - 0.5) * 7];
      if (mo && mo.u != null) {
        const u = mo.u, kB = smooth(u + 0.33), kE = smooth(u + 0.08), kM = mo.k, live = (x) => x > 0.001 && x < 0.999;
        if (live(kB) || live(kE) || live(kM)) { m2 = mo; st = { kB, kE, kM }; }
      }
    }
    const key = `${expr}|${mouth.toFixed(2)}|${blink.toFixed(2)}|${look[0].toFixed(2)},${look[1].toFixed(2)}|${round.toFixed(2)}|${browLift.toFixed(1)}|${req.soot || 0}|${req.brows ?? true}` + (m2 ? `|${m2.from}>${m2.to}@${m2.k.toFixed(3)}` : '') + (st ? `|${st.kB.toFixed(3)},${st.kE.toFixed(3)}` : '');
    if (this._fk2 !== key) {
      this._painting = true;
      try { this.drawFace(m2 ? { expr: m2.from, expr2: m2.to, k: m2.k, mouth, blink, look, brows: req.brows ?? true, soot: req.soot || 0, round, browLift, ...(st || {}), ...(asym ? { asym } : {}) } : { expr, mouth, blink, look, brows: req.brows ?? true, soot: req.soot || 0, round, browLift, ...(asym ? { asym } : {}) }); } finally { this._painting = false; }
      this._fk2 = key;
    }
    if (this.dangles.length && this._lopt('dangle')) this._dangles(t, req);
    this.root.updateMatrixWorld(true);
  }

  // secondary motion: phase-lagged copies of the analytic motions (gait bounce and sway, breath, takes, head turns)
  // win (motor 3): a sample of the temporal window (story.js poseOnce), evaluated before the meshes are recorded so the
  // window and the velocity pass see the dangles of that sample, never the ones the last rendered frame left
  _dangles(t, req, win = false) {
    const g = this._gait, b = this._breath || 0, vn = g ? g.vn : 0, p = g ? g.p : 0;
    const bounce = vn * Math.sin(TAU * 2 * p - 0.9), sway = vn * Math.sin(TAU * p - 0.9);
    let kick = 0;
    for (const r of req.reacts || []) kick += wobble(t - r - 0.04, 3.2, 0.28);
    // motor 2: the root's acceleration along the facing (from the temporal window) swings hair, ties and coats
    // (motor 3: from the window's own history, the same in every sample of it)
    const s3 = Character.motor >= 3 ? this._secNow : null;
    const acc = s3 ? s3.acc || 0 : win ? 0 : this._acc;
    if (Character.motor >= 2 && acc) kick += clamp(-acc * 0.04, -1, 1);
    const breeze = fbm(t * 0.6, this.seed + 77);
    let turn = win ? 0 : this._turnWob || 0;
    // motor 3: hair, ties and coats swing with the body's turn (the follow-through lag, engine/motor3.js)
    if (s3) { turn += 0.6 * s3.d; kick += clamp(0.12 * s3.dv, -0.5, 0.5); }
    for (const d of this.dangles) {
      const o = d.obj, r0 = d.r0, p0 = d.p0;
      if (d.kind === 'skirt' || d.kind === 'hem') {
        // the skirt and its hem tilt together about the hips: against the legs' mean swing, behind the pelvis sway
        const th = 0.5 * (this.legs[0].pivot.rotation.x + this.legs[1].pivot.rotation.x);
        _q1.setFromEuler(_e1.set(-0.35 * th + 0.03 * bounce + 0.02 * kick, 0, -0.6 * this.hips.rotation.z + 0.04 * sway));
        o.position.copy(p0).applyQuaternion(_q1);
        o.quaternion.setFromEuler(_e2.copy(r0)).premultiply(_q1);
      } else if (d.kind === 'pom') {
        o.position.set(p0.x + 0.03 * sway + 0.02 * kick + 0.006 * breeze, p0.y - 0.012 * Math.abs(bounce), p0.z - 0.025 * bounce - 0.015 * kick);
      } else {
        const amp = d.kind === 'cone' ? 0.6 : d.kind === 'cloth' ? 0.3 : 1;
        o.rotation.set(r0.x + amp * (0.2 * bounce + 0.04 * breeze + 0.25 * kick + 0.015 * b), r0.y, r0.z + amp * (0.16 * sway + 0.05 * breeze + 0.12 * kick + 0.4 * turn));
      }
    }
  }
}
