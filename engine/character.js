// Character factory. Every character in the series is the same kind of
// collectible-toy figure: round head, huge eyes, stubby body. DETECTIVE RIX is
// the fixed preset `RIX` — never change it, so he is identical in every episode.
// Supporting characters are new presets passed to makeCharacter().
import * as THREE from 'three';
import { felt, mat, box, sph, cyl, capsule, torus, lathe, rbox, group, lerp, clamp, rng, noise } from './core.js';

// ---------------------------------------------------------------- presets
export const RIX = {
  name: 'rix',
  skin: 0xeec48c,
  coat: { color: 0x9a5a1e, seed: 11 },
  collar: true, lapels: true, belt: { color: 0x6e3f12, buckle: 0xd9a83a }, buttons: 0x3b2410,
  shirt: 0x4a4744, tie: 0x151313,
  gloves: 0x1c1513, boots: 0x1b1310, trousers: 0x17171b,
  hat: { type: 'fedora', color: 0x9c5c20, band: 0x1b1817, seed: 5 },
  base: { lid: 0.3, browOn: 0, browTilt: 0.25 },   // resting face: calm, serious
  prop: 'magnifier',
};

const DEFAULT_POSE = () => ({
  visible: false, x: 0, y: 0, z: 0, ry: 0, scale: 1,
  lean: 0, tilt: 0, squash: 1, twist: 0,
  headYaw: 0, headPitch: 0, headTilt: 0,
  lookX: 0, lookY: 0, lid: 0.1, browOn: 0, browTilt: 0, squint: 0, pupil: 1,
  mouthOpen: 0, mouthWide: 0.25, talkGain: 1, skeptic: 0,
  aR: { sx: 0.12, sz: 0.2, el: 0.25 }, aL: { sx: 0.12, sz: 0.2, el: 0.25 },
  walk: 0, walkPhase: 0, hatLift: 0, hatTilt: 0, blink: true, prop: true,
});

export const EXPR = {
  neutral: { lid: 0.1, browOn: 0, browTilt: 0, squint: 0, pupil: 1, mouthOpen: 0, mouthWide: 0.25 },
  serious: { lid: 0.42, browOn: 1, browTilt: 0.32, squint: 0.1, pupil: 0.95, mouthOpen: 0, mouthWide: 0.22 },
  angry: { lid: 0.46, browOn: 1, browTilt: 0.6, squint: 0.2, pupil: 0.85, mouthOpen: 0.25, mouthWide: 0.5 },
  surprised: { lid: 0, browOn: 0, browTilt: 0, squint: 0, pupil: 0.62, mouthOpen: 0.75, mouthWide: 0.3, hatLift: 0.16 },
  happy: { lid: 0.05, browOn: 0, browTilt: 0, squint: 0.45, pupil: 1.05, mouthOpen: 0.6, mouthWide: 0.85 },
  scared: { lid: 0, browOn: 1, browTilt: -0.45, squint: 0, pupil: 0.55, mouthOpen: 0.55, mouthWide: 0.55 },
  smug: { lid: 0.5, browOn: 1, browTilt: -0.15, squint: 0.35, pupil: 1, mouthOpen: 0.1, mouthWide: 0.7 },
  sad: { lid: 0.35, browOn: 1, browTilt: -0.5, squint: 0, pupil: 1.05, mouthOpen: 0.05, mouthWide: 0.2 },
};

// ---------------------------------------------------------------- props
export function makeMagnifier() {
  const g = new THREE.Group();
  const gold = mat(0xd8a43a, { metalness: 0.9, roughness: 0.25 });
  const wood = mat(0x6b1f14, { roughness: 0.45 });
  const ring = torus(g, 0.235, 0.034, gold, 0, 0, 0.5); ring.rotation.x = Math.PI / 2;
  const glass = cyl(g, 0.23, 0.23, 0.012, new THREE.MeshPhysicalMaterial({ color: 0xcfe9ff, transparent: true, opacity: 0.28, roughness: 0.05, metalness: 0, clearcoat: 1, envMapIntensity: 2.5 }), 0, 0, 0.5); glass.rotation.x = 0;
  glass.castShadow = false;
  const neck = cyl(g, 0.028, 0.028, 0.1, gold, 0, 0, 0.22); neck.rotation.x = Math.PI / 2;
  const handle = cyl(g, 0.04, 0.034, 0.26, wood, 0, 0, 0.04); handle.rotation.x = Math.PI / 2;
  const cap = sph(g, 0.042, gold, 0, 0, -0.1, 12, 8);
  return g;
}

// ---------------------------------------------------------------- factory
export function makeCharacter(o) {
  const root = new THREE.Group(); root.name = o.name;
  const body = group(root);            // squash / lean pivot at the feet
  const skin = mat(o.skin, { roughness: 0.48 });
  const coatMat = o.coat.plain ? mat(o.coat.color, { roughness: 0.85, side: THREE.DoubleSide }) : felt(o.coat.color, o.coat.seed || 1, { repeat: [3, 2], side: THREE.DoubleSide, strength: 1.5 });
  const gloveMat = mat(o.gloves ?? o.skin, { roughness: 0.6 });
  const bootMat = mat(o.boots ?? 0x222222, { roughness: 0.42 });

  // --- feet & legs
  const feet = [-1, 1].map((s) => {
    const f = group(body, s * 0.27, 0, 0);
    box(f, 0.34, 0.09, 0.56, bootMat, 0, 0.045, 0.05);
    const up = sph(f, 0.2, bootMat, 0, 0.17, 0.12); up.scale.set(0.9, 0.75, 1.25);
    cyl(f, 0.15, 0.17, 0.3, bootMat, 0, 0.3, -0.03);
    cyl(f, 0.135, 0.135, 0.4, mat(o.trousers ?? 0x222226), 0, 0.6, -0.03);
    return f;
  });

  // --- torso (coat)
  const torso = group(body, 0, 0, 0);
  const coatG = group(torso); coatG.scale.set(1, 1, 0.86);
  const L = o.coat.length ?? 0.52;
  lathe(coatG, [[0.0, L - 0.01], [0.6, L], [0.63, L + 0.02], [0.56, 0.8], [0.475, 1.02], [0.45, 1.25], [0.4, 1.42], [0.24, 1.53], [0.0, 1.55]], coatMat);
  if (o.belt) {
    cyl(coatG, 0.487, 0.492, 0.085, mat(o.belt.color, { roughness: 0.8 }), 0, 1.0, 0, 40, true).material.side = THREE.DoubleSide;
    const bk = torus(coatG, 0.062, 0.016, mat(o.belt.buckle, { metalness: 0.9, roughness: 0.25 }), 0, 1.0, 0.5, 8, 4); bk.rotation.z = Math.PI / 4;
    box(coatG, 0.02, 0.1, 0.02, bk.material, 0, 1.0, 0.5);
  }
  if (o.buttons != null) for (const [bx, by] of [[-0.13, 0.84], [0.13, 0.84], [-0.12, 1.14], [0.12, 1.14]]) {
    const b = cyl(coatG, 0.032, 0.032, 0.02, mat(o.buttons, { roughness: 0.4 }), bx, by, by > 1 ? 0.455 : 0.545); b.rotation.x = Math.PI / 2 - 0.2;
  }
  // front seam of the coat
  if (!o.coat.noSeam) { const seam = box(coatG, 0.012, 0.5, 0.01, mat(new THREE.Color(o.coat.color).multiplyScalar(0.45), {}), 0.0, 0.74, 0.585); seam.rotation.x = -0.14; seam.castShadow = false; }
  if (o.shirt != null) {
    // shirt V + tie + lapels
    const tri = (pts, m, depth = 0.012) => { const s = new THREE.Shape(); s.moveTo(pts[0][0], pts[0][1]); pts.slice(1).forEach((q) => s.lineTo(q[0], q[1])); const mesh = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false }), m); mesh.castShadow = true; mesh.receiveShadow = true; return mesh; };
    const chest = group(torso, 0, 1.24, 0.385); chest.rotation.x = -0.27; chest.scale.set(0.85, 0.8, 1);
    chest.add(tri([[-0.15, 0.3], [0.15, 0.3], [0, -0.14]], mat(o.shirt, { roughness: 0.8 })));
    if (o.tie != null) { const t = tri([[0, 0.3], [0.05, 0.24], [0.04, -0.02], [0, -0.09], [-0.04, -0.02], [-0.05, 0.24]], mat(o.tie, { roughness: 0.5 }), 0.02); t.position.z = 0.012; chest.add(t); }
    if (o.lapels) for (const s of [-1, 1]) {
      const lp = tri([[0, -0.2], [s * 0.2, 0.3], [s * 0.34, 0.2], [s * 0.2, 0.02], [s * 0.21, -0.06]], coatMat, 0.03);
      lp.position.set(0, 0.02, 0.014); lp.rotation.y = s * 0.3; chest.add(lp);
    }
  }
  if (o.collar) {
    const c = lathe(torso, [[0.3, 1.4], [0.4, 1.5], [0.56, 1.7], [0.6, 1.74], [0.61, 1.72], [0.46, 1.5], [0.34, 1.38]], coatMat, 0, 0, 0, 40, 0.6, Math.PI * 2 - 1.2);
    c.scale.set(1, 1, 0.92);
  }
  if (o.extraTorso) o.extraTorso(torso, coatG);

  // --- arms
  const mkArm = (s) => {
    const sh = group(torso, s * 0.41, 1.36, 0);
    capsule(sh, 0.125, 0.2, coatMat, 0, -0.16, 0);
    sph(sh, 0.135, coatMat, 0, 0, 0, 16, 12);
    const el = group(sh, 0, -0.32, 0);
    capsule(el, 0.122, 0.16, coatMat, 0, -0.12, 0);
    const cuff = cyl(el, 0.135, 0.14, 0.07, o.belt ? mat(o.belt.color, { roughness: 0.8 }) : coatMat, 0, -0.2, 0, 20);
    const hand = group(el, 0, -0.34, 0);
    const palm = sph(hand, 0.15, gloveMat, 0, 0, 0, 20, 16); palm.scale.set(1, 1.05, 0.9);
    sph(hand, 0.062, gloveMat, -s * 0.11, 0.03, 0.08, 12, 8);
    return { sh, el, hand, s };
  };
  const armR = mkArm(-1), armL = mkArm(1);
  let prop = null;
  if (o.prop === 'magnifier') { prop = makeMagnifier(); prop.position.set(0, -0.02, 0.06); armR.hand.add(prop); }
  if (o.makeProp) { prop = o.makeProp(); armR.hand.add(prop); }

  // --- head
  const neck = group(torso, 0, 1.56, 0);
  const head = group(neck, 0, 0.5, 0);
  const skull = sph(head, 0.55, skin, 0, 0, 0, 48, 36); skull.scale.set(1, 0.97, 0.98);
  const eyeR = o.eyeR ?? 0.27;
  const white = mat(0xe9e9ea, { roughness: 0.22 });
  const black = mat(0x0a0a0c, { roughness: 0.15 });
  const browMat = mat(o.brow ?? 0x15110f, { roughness: 0.6 });
  const eyes = [-1, 1].map((s) => {
    const e = group(head, s * (o.eyeGap ?? 0.2), 0.09, 0.4);
    sph(e, eyeR, white, 0, 0, 0, 32, 24).castShadow = false;
    const aim = group(e);
    const pupil = sph(aim, eyeR * 0.42, black, 0, 0, eyeR * 0.9, 24, 16); pupil.scale.set(1, 1.12, 0.3); pupil.castShadow = false;
    const hl = sph(aim, eyeR * 0.11, mat(0xffffff, { emissive: 0xffffff, emissiveIntensity: 0.6 }), -0.035, 0.05, eyeR * 1.0, 8, 6); hl.castShadow = false;
    const lid = new THREE.Mesh(new THREE.SphereGeometry(eyeR * 1.045, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), skin); lid.castShadow = false; e.add(lid);
    const low = new THREE.Mesh(new THREE.SphereGeometry(eyeR * 1.04, 32, 16, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), skin); low.castShadow = false; e.add(low);
    const browPivot = group(e);
    const brow = rbox(browPivot, eyeR * 1.3, 0.07, 0.05, 0.025, browMat, 0, 0, eyeR * 1.02); brow.castShadow = false;
    return { e, aim, pupil, lid, low, browPivot, brow, s };
  });
  const mouthG = group(head, 0, -0.2, 0.5); mouthG.rotation.x = 0.38;
  const mouth = sph(mouthG, 0.1, mat(0x2a0808, { roughness: 0.6 }), 0, 0, 0, 24, 16); mouth.castShadow = false;
  const tongue = sph(mouthG, 0.07, mat(0xe2574f, { roughness: 0.5 }), 0, -0.03, 0.01, 16, 12); tongue.castShadow = false;
  const teeth = rbox(mouthG, 0.13, 0.035, 0.03, 0.012, mat(0xf7f4ea, { roughness: 0.3 }), 0, 0.05, 0.02); teeth.castShadow = false;
  if (o.extraHead) o.extraHead(head, { skin });

  // --- hat
  const hatG = group(head, 0, 0.3, 0);
  if (o.hat?.type === 'fedora') {
    const hm = felt(o.hat.color, o.hat.seed || 3, { repeat: [3, 2], side: THREE.DoubleSide, strength: 1.5 });
    const brim = lathe(hatG, [[0.3, 0.03], [0.55, 0.0], [0.7, -0.02], [0.82, 0.0], [0.89, 0.05], [0.85, 0.045], [0.7, 0.02], [0.3, 0.07]], hm);
    brim.scale.set(1, 1, 1.02);
    const crown = lathe(hatG, [[0.53, 0.0], [0.53, 0.18], [0.5, 0.42], [0.43, 0.58], [0.32, 0.65], [0.18, 0.65], [0.08, 0.6], [0.0, 0.58]], hm);
    crown.scale.set(0.97, 1, 1.06);
    cyl(hatG, 0.53, 0.542, 0.17, mat(o.hat.band, { roughness: 0.75 }), 0, 0.125, 0, 48, true).scale.set(0.97, 1, 1.06);
    hatG.rotation.x = 0.07;
  }
  if (o.makeHat) o.makeHat(hatG);

  // ------------------------------------------------------------- rig
  const c = { root, body, torso, neck, head, hatG, armR, armL, eyes, feet, prop, opts: o, p: DEFAULT_POSE(), env: null };
  const rand = rng((o.name || 'x').split('').reduce((a, ch) => a + ch.charCodeAt(0), 7));
  const blinkTimes = []; { let t = 0.8 + rand() * 2; while (t < 600) { blinkTimes.push(t); t += 1.6 + rand() * 3.2; } }

  c.reset = () => { c.p = { ...DEFAULT_POSE(), ...(o.base || {}), aR: { ...DEFAULT_POSE().aR }, aL: { ...DEFAULT_POSE().aL } }; c.env = 0; };
  c.place = (x, y, z, ry = 0) => { Object.assign(c.p, { visible: true, x, y, z, ry }); return c; };
  // blend an expression preset in (w = 0..1)
  c.expr = (name, w = 1) => { const e = EXPR[name]; for (const k in e) c.p[k] = lerp(c.p[k] ?? 0, e[k], w); return c; };
  c.set = (vals) => { for (const k in vals) { if (typeof vals[k] === 'object') Object.assign(c.p[k], vals[k]); else c.p[k] = vals[k]; } return c; };
  // world position of a point above the head (for emotes / framing)
  c.headPos = (dy = 0) => head.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0, dy, 0));

  c.apply = (t) => {
    const p = c.p;
    root.visible = p.visible; if (!p.visible) return;
    const talk = clamp((c.env || 0) * 1.6) * p.talkGain;
    const ph0 = rand.seedPhase;
    // automatic life: tiny eye darts, weight shifts, and energy while talking
    const dartI = Math.floor(t / 1.15 + ph0), dartX = (Math.sin(dartI * 91.7 + ph0) * 0.5) * 0.14, dartY = (Math.sin(dartI * 47.3 + ph0 * 2) * 0.5) * 0.1;
    const gest = talk * Math.sin(t * 8.5 + ph0);
    const breathe = Math.sin(t * 2.1 + rand.seedPhase) * 0.006;
    root.position.set(p.x, p.y, p.z); root.rotation.y = p.ry; root.scale.setScalar(p.scale);
    const sq = p.squash + breathe + talk * 0.014;
    body.scale.set(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq));
    // walk cycle
    const w = p.walk, ph = p.walkPhase;
    feet.forEach((f, i) => {
      const a = ph + i * Math.PI;
      f.position.y = Math.max(0, Math.sin(a)) * 0.2 * w;
      f.position.z = Math.cos(a) * 0.17 * w;
      f.rotation.x = -Math.max(0, Math.sin(a)) * 0.5 * w + Math.cos(a) * -0.15 * w;
    });
    torso.position.y = Math.abs(Math.sin(ph)) * 0.07 * w;
    torso.rotation.set(p.lean + talk * 0.02, p.twist + Math.sin(ph) * 0.08 * w + Math.sin(t * 0.8 + ph0) * 0.012, p.tilt + Math.cos(ph) * 0.05 * w + Math.sin(t * 0.9 + ph0) * 0.012);
    // arms
    for (const [arm, a, sw] of [[armR, p.aR, 1], [armL, p.aL, -1]]) {
      const g = a.lock ? 0 : gest * sw;
      arm.sh.rotation.set(-(a.sx + Math.cos(ph) * 0.5 * w * sw * (a.lock ? 0 : 1) + g * 0.07), 0, arm.s * (a.sz + Math.abs(g) * 0.05));
      arm.el.rotation.set(-(a.el + g * 0.16 + talk * 0.08), 0, 0);
      arm.hand.rotation.set(a.hx || 0, a.hy || 0, a.hz || 0);
    }
    if (prop) prop.visible = p.prop;
    // head
    neck.rotation.set(p.headPitch + talk * 0.045 * Math.sin(t * 10 + ph0) + talk * 0.03 + noise(t * 0.7, rand.seedPhase) * 0.015, p.headYaw + noise(t * 0.5, rand.seedPhase + 9) * 0.03, p.headTilt + noise(t * 0.6, rand.seedPhase + 5) * 0.015);
    head.position.y = 0.5 + talk * 0.012;
    hatG.position.y = 0.3 + p.hatLift; hatG.rotation.z = p.hatTilt;
    // eyes
    let lid = p.lid;
    if (p.blink) for (const bt of blinkTimes) { const d = t - bt; if (d > -0.01 && d < 0.2) { lid = Math.max(lid, Math.sin((d / 0.2) * Math.PI)); break; } if (bt > t) break; }
    for (const ey of eyes) {
      const sk = p.skeptic * ey.s;   // one brow up, one down
      ey.aim.rotation.set(-(p.lookY + dartY) * 0.45, (p.lookX + dartX) * 0.5 - ey.s * 0.12, 0);
      ey.pupil.scale.set(p.pupil, 1.12 * p.pupil, 0.3);
      ey.lid.rotation.set(lerp(-1.5, Math.PI / 2, clamp(lid - sk * 0.09)), 0, ey.s * p.browTilt * 0.55 * clamp(lid * 3));
      ey.low.rotation.set(lerp(1.5, -0.75, p.squint), 0, 0);
      // brow slides out from under the hat
      const bo = p.browOn;
      ey.browPivot.rotation.set(lerp(-1.3, lerp(-0.75, -0.42, clamp(lid * 2)), bo), 0, 0);
      ey.brow.rotation.z = ey.s * p.browTilt - sk * 0.14; ey.browPivot.rotation.x -= sk * 0.07;
      ey.brow.visible = bo > 0.02;
    }
    // mouth
    let open = clamp(p.mouthOpen + talk * 0.75), wide = p.mouthWide;
    if (c.vis) { open = clamp(Math.max(p.mouthOpen * 0.4, c.vis.open * (0.25 + 0.75 * talk)) ); wide = lerp(p.mouthWide, c.vis.wide, 0.75); }
    mouth.scale.set(0.45 + wide * 1.5, 0.14 + open * 1.25, 0.35);
    tongue.scale.set(0.5 + wide, clamp(open * 1.6 - 0.3, 0.001, 1), 0.3);
    tongue.position.y = -0.02 - open * 0.07;
    tongue.visible = open > 0.3;
    teeth.visible = open > 0.22; teeth.scale.set(0.5 + wide * 1.1, clamp(open * 1.3, 0.4, 1), 1); teeth.position.y = 0.012 + open * 0.085;
  };
  rand.seedPhase = rand() * 6;
  c.reset();
  return c;
}
