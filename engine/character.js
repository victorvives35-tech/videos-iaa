import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { toonMat, outline, mesh, checkerTex } from './toon.js';
import { clamp, lerp, smooth } from './timeline.js';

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

const POSES = {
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

export class Character {
  constructor({ palette = 'hero', seed = 1, scale = 1 } = {}) {
    this.p = typeof palette === 'string' ? PALETTES[palette] : palette;
    this.seed = seed;
    this.root = new THREE.Group();
    this.root.scale.setScalar(scale);
    this.root.userData.keepColor = !this.p.mannequin;
    this.expr = 'neutral';
    this._build();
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
      this.legs.push({ pivot, knee });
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
        pom.position.y = R * 1.05 + 0.04; hatG.add(pom);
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
      const sk = outline(mesh(g, toonMat(p.skirt, { side: THREE.DoubleSide })), 0.014); sk.scale.z = 0.86; this.hips.add(sk);
      if (p.hem) { const h = outline(mesh(new THREE.TorusGeometry(rb, 0.05, 8, 32), toonMat(p.hem)), 0.012); h.rotation.x = Math.PI / 2; h.position.y = top - len; h.scale.set(1, 0.86, 1.2); this.hips.add(h); }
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
      if (p.pom) { const pom = outline(mesh(new THREE.IcosahedronGeometry(0.07, 2), toonMat(p.pom)), 0.01); pom.position.set(-0.1, 0.43, 0); hatG.add(pom); }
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
      const top = new THREE.Group(); top.position.y = 0.2; top.rotation.set(-0.55, 0, 0.18); hatG.add(top);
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
      back.position.set(0, -0.24, -0.06); hatG.add(back);
      const band = mesh(new THREE.TorusGeometry(R * 1.07, 0.035, 8, 32, Math.PI), toonMat(p.hatTrim));
      band.rotation.set(Math.PI / 2 + 0.3, 0, 0); band.position.set(0, 0.16, -0.03); hatG.add(band);
    } else if (style === 'fez') {
      const fez = outline(mesh(new THREE.CylinderGeometry(R * 0.5, R * 0.66, 0.36, 28), toonMat(p.hat)), 0.016);
      fez.position.y = 0.42; fez.rotation.x = -0.08; hatG.add(fez);
      const tassel = mesh(new THREE.CylinderGeometry(0.018, 0.03, 0.26, 6), toonMat(p.hatTrim));
      tassel.position.set(0.17, 0.5, -0.06); tassel.rotation.z = -0.35; hatG.add(tassel);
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
  drawFace({ expr = 'neutral', mouth = 0, blink = 0, look = [0, 0], brows = true, soot = 0 }) {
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
      ctx.beginPath();
      ctx.moveTo(x - 38, y + tilt * 38 * s);
      ctx.quadraticCurveTo(x, y - arch, x + 38, y - tilt * 38 * s);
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
      const w = expr === 'shock' ? 40 : 62 + m * 10;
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

  // ---------- pose ----------
  applyPose(nameA, nameB, k, t, { talk = 0, run = 0, flail = 0, walk = 0 } = {}) {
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
}
