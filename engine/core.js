// Core helpers shared by every part of the engine: math, easing, seeded
// randomness, procedural textures and mesh shortcuts.
import * as THREE from 'three';

export const W = 1080, H = 1920;
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, k) => a + (b - a) * k;
export const ease = {
  lin: (k) => k,
  in: (k) => k * k * k,
  out: (k) => 1 - Math.pow(1 - k, 3),
  inOut: (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2),
  outBack: (k) => { const c = 1.70158; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); },
  outElastic: (k) => (k === 0 || k === 1 ? k : Math.pow(2, -10 * k) * Math.sin((k * 10 - 0.75) * (2 * Math.PI / 3)) + 1),
  outBounce: (k) => { const n = 7.5625, d = 2.75; if (k < 1 / d) return n * k * k; if (k < 2 / d) return n * (k -= 1.5 / d) * k + 0.75; if (k < 2.5 / d) return n * (k -= 2.25 / d) * k + 0.9375; return n * (k -= 2.625 / d) * k + 0.984375; },
};
// progress of t through [a,b], eased, clamped to 0..1
export const seg = (t, a, b, e = ease.inOut) => e(clamp((t - a) / (b - a)));
// 0 -> 1 -> 0 bump between a and b
export const pulse = (t, a, b) => { const k = clamp((t - a) / (b - a)); return Math.sin(k * Math.PI); };
// decaying wobble that starts at t0 (for impacts / settles)
export const wobble = (t, t0, freq = 18, decay = 6) => (t < t0 ? 0 : Math.sin((t - t0) * freq) * Math.exp(-(t - t0) * decay));

export function rng(seed = 1) {
  let a = seed >>> 0;
  return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const hash1 = (n) => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };
// smooth 1D value noise in -1..1 (camera shake, idle drift)
export function noise(t, seed = 0) {
  const i = Math.floor(t), f = t - i, u = f * f * (3 - 2 * f);
  return lerp(hash1(i + seed * 57.3), hash1(i + 1 + seed * 57.3), u) * 2 - 1;
}

// ---------- textures
export function canvasTex(w, h, draw, opts = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = opts.data ? THREE.NoColorSpace : THREE.SRGBColorSpace;
  t.anisotropy = 4;
  if (opts.repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(opts.repeat[0], opts.repeat[1]); }
  return t;
}
// mottled felt / suede look (the texture on Rix's hat and coat)
export function feltMaps(color, seed = 1, repeat = [2, 2], strength = 1) {
  const r = rng(seed);
  const blots = []; for (let i = 0; i < 5200; i++) blots.push([r(), r(), 1.5 + r() * 7, r() < 0.5, 0.05 + r() * 0.1]);
  const paint = (base, dark, light) => (g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    for (const [x, y, rad, d, a] of blots) {
      g.globalAlpha = a * strength; g.fillStyle = d ? dark : light;
      for (const ox of [0, w, -w]) for (const oy of [0, h, -h]) { if (Math.abs(x * w + ox - w / 2) > w / 2 + 12 || Math.abs(y * h + oy - h / 2) > h / 2 + 12) continue; g.beginPath(); g.ellipse(x * w + ox, y * h + oy, rad, rad * 0.7, x * 9, 0, 7); g.fill(); }
    }
    g.globalAlpha = 1;
  };
  const c = new THREE.Color(color);
  const css = (k) => '#' + c.clone().multiplyScalar(k).getHexString();
  return {
    map: canvasTex(512, 512, paint(css(1), css(0.55), css(1.35)), { repeat }),
    bumpMap: canvasTex(512, 512, paint('#808080', '#202020', '#e0e0e0'), { repeat, data: true }),
  };
}
export function felt(color, seed = 1, opts = {}) {
  const m = feltMaps(color, seed, opts.repeat || [2, 2], opts.strength ?? 1);
  return new THREE.MeshStandardMaterial({ map: m.map, bumpMap: m.bumpMap, bumpScale: opts.bump ?? 1.6, roughness: opts.roughness ?? 0.95, metalness: 0, side: opts.side ?? THREE.FrontSide });
}
export const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.7, metalness: 0, ...o });
export const glow = (color, intensity = 1) => new THREE.MeshStandardMaterial({ color: 0x000000, emissive: color, emissiveIntensity: intensity });

// ---------- mesh shortcuts
function finish(m, x, y, z, parent) { m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; if (parent) parent.add(m); return m; }
export const box = (p, w, h, d, material, x = 0, y = 0, z = 0) => finish(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material), x, y, z, p);
export const sph = (p, r, material, x = 0, y = 0, z = 0, ws = 32, hs = 24) => finish(new THREE.Mesh(new THREE.SphereGeometry(r, ws, hs), material), x, y, z, p);
export const cyl = (p, rt, rb, h, material, x = 0, y = 0, z = 0, s = 32, open = false) => finish(new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, s, 1, open), material), x, y, z, p);
export const cone = (p, r, h, material, x = 0, y = 0, z = 0, s = 32) => finish(new THREE.Mesh(new THREE.ConeGeometry(r, h, s), material), x, y, z, p);
export const capsule = (p, r, len, material, x = 0, y = 0, z = 0) => finish(new THREE.Mesh(new THREE.CapsuleGeometry(r, len, 8, 20), material), x, y, z, p);
export const torus = (p, r, tube, material, x = 0, y = 0, z = 0, rs = 12, ts = 40, arc = Math.PI * 2) => finish(new THREE.Mesh(new THREE.TorusGeometry(r, tube, rs, ts, arc), material), x, y, z, p);
export function lathe(p, pts, material, x = 0, y = 0, z = 0, s = 48, phiStart = 0, phiLen = Math.PI * 2) {
  return finish(new THREE.Mesh(new THREE.LatheGeometry(pts.map(([r, yy]) => new THREE.Vector2(r, yy)), s, phiStart, phiLen), material), x, y, z, p);
}
export function rbox(p, w, h, d, rad, material, x = 0, y = 0, z = 0) {
  const s = new THREE.Shape(); const hw = w / 2, hh = h / 2;
  s.moveTo(-hw + rad, -hh); s.lineTo(hw - rad, -hh); s.quadraticCurveTo(hw, -hh, hw, -hh + rad); s.lineTo(hw, hh - rad); s.quadraticCurveTo(hw, hh, hw - rad, hh);
  s.lineTo(-hw + rad, hh); s.quadraticCurveTo(-hw, hh, -hw, hh - rad); s.lineTo(-hw, -hh + rad); s.quadraticCurveTo(-hw, -hh, -hw + rad, -hh);
  const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: Math.min(rad, d) * 0.3, bevelThickness: Math.min(rad, d) * 0.3, bevelSegments: 3, curveSegments: 8 });
  g.translate(0, 0, -d / 2);
  return finish(new THREE.Mesh(g, material), x, y, z, p);
}
export function group(p, x = 0, y = 0, z = 0) { const g = new THREE.Group(); g.position.set(x, y, z); if (p) p.add(g); return g; }
export function shadowless(o) { o.traverse((m) => { m.castShadow = false; }); return o; }
