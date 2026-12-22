// #160 CHANCLAS — interiors: the bridge, the buffet, and the door of heaven (a night club on a cloud).
import {THREE, M, RB, clamp, lerp} from '/lib/lib.js';
import {pat} from '/lib/pat.js';
import {cloud} from '/lib/kit.js';
import {V, rnd, mk, cTex} from './chars.js';
const G = p => { const g = new THREE.Group(); if (p) p.add(g); return g; };
const TM = (t, rx, ry) => { const c = t.clone(); c.needsUpdate = true; c.wrapS = c.wrapT = THREE.RepeatWrapping; c.repeat.set(rx, ry); return new THREE.MeshStandardMaterial({map: c, roughness: 1}); };
const box = (w, h, d, m, x, y, z, p, r = 0) => mk(r ? RB(w, h, d, r) : new THREE.BoxGeometry(w, h, d), m, x, y, z, p);
const cyl = (a, b, h, m, x, y, z, p, n = 20) => mk(new THREE.CylinderGeometry(a, b, h, n), m, x, y, z, p);
const sph = (r, m, x, y, z, p) => mk(new THREE.SphereGeometry(r, 20, 14), m, x, y, z, p);

// ============================================================ BRIDGE (captain at the origin, facing +z; windows behind him)
export function makeBridge(scene) {
  const S = G(scene), navy = M('#1b2f7a'), gold = M('#f2b420'), wood = M('#8a4a24'), cream = M('#fff1dc');
  const sky = cTex(1400, 700, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#1b9be0'); gr.addColorStop(0.75, '#ffd9a0'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,255,255,.85)'; [[180, 130, 60], [250, 120, 80], [330, 140, 55], [980, 90, 60], [1060, 80, 78], [1130, 100, 50]].forEach(([x, y, r]) => { g.beginPath(); g.ellipse(x, y, r, r * 0.5, 0, 0, 7); g.fill(); });
    const cs = ['#f2e3cb', '#f08a5a', '#ffffff', '#e9b84a', '#e6cdb4']; for (let l = 0; l < 2; l++) for (let i = 0; i < 26; i++) { const bw = 44 + rnd(i + l * 40) * 34, bh = (l ? 130 : 230) + rnd(i * 3 + l) * (l ? 170 : 260), x = i * 56 - 20 + l * 22; g.fillStyle = cs[(i * 3 + l) % 5]; g.fillRect(x, h - bh, bw, bh); g.fillStyle = l ? '#2a6aa0' : '#5b8fb8'; for (let y = h - bh + 10; y < h - 8; y += 20) g.fillRect(x + 6, y, bw - 12, 9); }
    g.fillStyle = '#e5a42c'; g.fillRect(640, 90, 46, h); g.fillRect(740, 90, 46, h); g.fillRect(640, 90, 146, 26); g.fillStyle = '#ffd25a'; g.beginPath(); g.moveTo(713, 116); g.lineTo(745, 190); g.lineTo(713, 330); g.lineTo(681, 190); g.fill(); });
  const bd = mk(new THREE.PlaneGeometry(9, 4.5), new THREE.MeshBasicMaterial({map: sky}), 0, 2.0, -4.6, S); bd.castShadow = false;
  const wallT = pat.stripes('#1a2c74', '#223a92', {n: 4});
  box(9, 1.15, 0.2, TM(wallT, 6, 1), 0, 0.57, -2.2, S); box(9, 1.0, 0.2, TM(wallT, 6, 1), 0, 3.2, -2.2, S); [-3.1, -1.62, -0.02 + 1.6, 3.1].forEach(x => box(0.16, 1.7, 0.22, cream, x, 1.95, -2.18, S)); box(9, 0.1, 0.34, gold, 0, 1.18, -2.12, S, 0.03); box(9, 0.1, 0.3, gold, 0, 2.7, -2.12, S, 0.03);
  [-1, 1].forEach(s => { const w = box(0.2, 4, 7, TM(wallT, 4, 1), s * 2.75, 1.9, 0.8, S); }); box(9, 0.1, 8, TM(pat.planks('#a8602c', '#94521f', '#6b3812'), 5, 4), 0, -0.05, 0.6, S); box(9, 0.12, 8, M('#22388a'), 0, 3.75, 0.6, S);
  // console in front of him: buttons, levers, screens, a tiny Christmas tree
  const c = G(S); c.position.set(0, 0, 0.72); box(2.7, 0.86, 0.5, wood, 0, 0.43, 0, c, 0.04); const top = box(2.8, 0.07, 0.66, M('#c9793a'), 0, 0.9, 0.0, c, 0.02); box(2.82, 0.03, 0.68, gold, 0, 0.86, 0, c, 0.01); [-0.9, -0.45, 0.55].forEach((x, i) => { const s = box(0.34, 0.22, 0.05, M('#5a6fc0'), x, 1.05, 0.05, c, 0.02); });
  for (let i = 0; i < 9; i++) cyl(0.026, 0.026, 0.03, M(['#ff3b4e', '#ffd21f', '#35c96a'][i % 3], {e: ['#ff3b4e', '#ffd21f', '#35c96a'][i % 3], ei: 0.4}), -0.2 + (i % 5) * 0.075, 0.95, 0.12 + Math.floor(i / 5) * 0.08, c, 12);
  { const t = G(c); t.position.set(1.0, 0.94, 0.02); for (let i = 0; i < 3; i++) mk(new THREE.ConeGeometry(0.17 - i * 0.04, 0.2, 14), M('#1f9a4f'), 0, 0.14 + i * 0.12, 0, t); for (let i = 0; i < 14; i++) sph(0.016, M(['#ff3b4e', '#ffd21f', '#35c9ff'][i % 3], {e: ['#ff3b4e', '#ffd21f', '#35c9ff'][i % 3], ei: 0.7}), Math.cos(i * 1.9) * (0.15 - i * 0.008), 0.08 + i * 0.027, Math.sin(i * 1.9) * (0.15 - i * 0.008), t); mk(new THREE.OctahedronGeometry(0.04), gold, 0, 0.5, 0, t); }
  // ship's wheel on the back wall, life ring, brass clock, hanging radio, tinsel
  { const w = G(S); w.position.set(1.42, 1.3, -1.3); mk(new THREE.TorusGeometry(0.4, 0.045, 10, 36), wood, 0, 0, 0, w); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, s = cyl(0.022, 0.022, 1.1, wood, 0, 0, 0, w, 8); s.rotation.z = a; } sph(0.08, gold, 0, 0, 0.03, w); cyl(0.09, 0.14, 1.3, wood, 0, -0.7, -0.08, w); }
  { const r = G(S); r.position.set(-1.05, 3.12, -2.05); mk(new THREE.TorusGeometry(0.24, 0.075, 12, 32), M('#ffffff'), 0, 0, 0, r); for (let i = 0; i < 4; i++) { const q = mk(new THREE.TorusGeometry(0.24, 0.08, 12, 8, 0.45), M('#ff5a2a'), 0, 0, 0, r); q.rotation.z = i * Math.PI / 2 + 0.55; } }
  { const k = G(S); k.position.set(0.95, 3.12, -2.06); cyl(0.24, 0.24, 0.07, gold, 0, 0, 0, k, 30).rotation.x = Math.PI / 2; const f = cyl(0.2, 0.2, 0.075, cream, 0, 0, 0.006, k, 30); f.rotation.x = Math.PI / 2; const h1 = box(0.02, 0.13, 0.01, navy, 0, 0.05, 0.05, k), h2 = box(0.02, 0.1, 0.01, navy, 0.04, 0, 0.05, k); h2.rotation.z = Math.PI / 2; }
  for (let i = 0; i < 40; i++) { const u = i / 39, x = lerp(-2.6, 2.6, u); sph(0.045, M(['#e4213d', '#ffd21f', '#35c96a'][i % 3]), x, 2.66 - 0.2 * Math.abs(Math.sin(u * Math.PI * 4)), -2.0, S); }
  S.userData.focus = V(0, 1.6, 0); return S;
}

// ============================================================ BUFFET
export function makeBuffet(scene) {
  const S = G(scene), wh = M('#fffaf0'), gold = M('#f2b420');
  box(9, 4.4, 0.2, TM(pat.flowers('#0f7f80', '#19a5a2', '#ffd21f'), 9, 4.4), 0, 2.2, -2.3, S); box(9, 0.75, 0.24, M('#c2522a'), 0, 0.37, -2.28, S); box(9, 0.09, 0.3, gold, 0, 0.78, -2.24, S); box(9, 0.1, 9, TM(pat.checker('#f0a03a', '#e2872a'), 6, 6), 0, -0.05, 1, S);
  [-1, 1].forEach(s => box(0.2, 4.4, 8, TM(pat.flowers('#0f7f80', '#19a5a2', '#ffd21f'), 8, 4.4), s * 2.7, 2.2, 1, S));
  [-1.75, 1.75].forEach(x => { const p = G(S); p.position.set(x, 2.35, -2.17); mk(new THREE.TorusGeometry(0.38, 0.07, 10, 34), gold, 0, 0, 0, p); const c = cyl(0.37, 0.37, 0.02, M('#35b7e6'), 0, 0, 0, p, 32); c.rotation.x = Math.PI / 2; const w = mk(new THREE.CircleGeometry(0.36, 24, Math.PI, Math.PI), M('#0f8fc0'), 0, -0.05, 0.015, p); });
  // the PA loudspeaker (centre top) with a bow
  const sp = G(S); sp.position.set(0, 2.95, -2.0); box(0.95, 0.56, 0.3, M('#2a2147'), 0, 0, 0, sp, 0.07); const cones = [-0.22, 0.22].map(x => { const c = G(sp); c.position.set(x, 0, 0.16); cyl(0.17, 0.17, 0.02, M('#ffd21f'), 0, 0, 0, c, 28).rotation.x = Math.PI / 2; cyl(0.14, 0.14, 0.03, M('#15102b'), 0, 0, 0, c, 28).rotation.x = Math.PI / 2; sph(0.055, M('#ffd21f'), 0, 0, 0.02, c); return c; }); S.userData.speaker = {g: sp, cones};
  // the table with the feast
  const t = G(S); t.position.set(0, 0, -1.25); box(4.6, 0.86, 0.95, TM(pat.stripes('#fffaf0', '#ffe6c8', {n: 3}), 6, 1), 0, 0.43, 0, t, 0.05); box(4.7, 0.05, 1.05, wh, 0, 0.88, 0, t, 0.02);
  const pl = (x, z, r = 0.3, y = 0.92) => { cyl(r, r * 0.75, 0.035, M('#ffffff'), x, y, z, t, 28); return y + 0.02; };
  { const y = pl(-1.35, 0.05, 0.36); const pr = M('#ff7a4a'), pd = M('#e8502a'); for (let r = 0; r < 5; r++) for (let i = 0; i < 12 - r * 2; i++) { const a = i / (12 - r * 2) * 6.283 + r * 0.3, R = 0.27 - r * 0.052; const p = mk(new THREE.TorusGeometry(0.065, 0.026, 8, 14, 3.9), i % 2 ? pr : pd, -1.35 + Math.cos(a) * R, y + 0.08 + r * 0.125, 0.05 + Math.sin(a) * R, t); p.rotation.set(0.2, -a, 0.6); } } // prawn tower
  { const h = G(t); h.position.set(-0.45, 0.92, 0); box(0.85, 0.05, 0.25, M('#a8602c'), 0, 0.02, 0, h, 0.02); const j = G(h); j.position.set(0, 0.28, 0); j.rotation.z = 0.35; const a = sph(1, M('#8a3a1c'), -0.12, 0, 0, j); a.scale.set(0.3, 0.17, 0.15); const b = sph(1, M('#c25540'), -0.1, 0.05, 0.05, j); b.scale.set(0.24, 0.12, 0.125); cyl(0.04, 0.07, 0.36, M('#8a3a1c'), 0.28, 0.02, 0, j).rotation.z = Math.PI / 2; sph(0.05, M('#2a1a14'), 0.47, 0.02, 0, j).scale.set(1.2, 0.8, 0.8); cyl(0.02, 0.02, 0.45, M('#a8602c'), 0.32, 0.24, 0, h); } // jamon
  { const y = pl(0.5, 0.0, 0.34); const cm = M('#c06f22'); let n = 0; for (let r = 0; r < 4; r++) for (let i = 0; i < 4 - r; i++) for (let k = 0; k < 4 - r; k++) { const c = mk(new THREE.CapsuleGeometry(0.045, 0.075, 4, 10), cm, 0.5 + (i - (3 - r) / 2) * 0.14, y + 0.05 + r * 0.085, (k - (3 - r) / 2) * 0.12, t); c.rotation.z = Math.PI / 2; c.rotation.y = rnd(n++) * 0.5; } } // croquettes pyramid
  { const y = pl(1.42, 0.02, 0.4); cyl(0.36, 0.3, 0.06, M('#2a2a30'), 1.42, y + 0.03, 0.02, t, 30); cyl(0.33, 0.33, 0.02, M('#f2b420'), 1.42, y + 0.065, 0.02, t, 30); for (let i = 0; i < 14; i++) { const a = i * 2.4, r = 0.29 * Math.sqrt(rnd(i)); sph(0.03, M(i % 2 ? '#e8302a' : '#2fae4a'), 1.42 + Math.cos(a) * r, y + 0.085, 0.02 + Math.sin(a) * r, t); } } // paella
  for (let i = 0; i < 44; i++) { const u = i / 43, x = lerp(-2.55, 2.55, u); sph(0.05, M(['#e4213d', '#ffd21f', '#ffffff'][i % 3]), x, 3.72 - 0.26 * Math.abs(Math.sin(u * Math.PI * 3)), -2.1, S); }
  { const T = G(S); T.position.set(2.1, 0, -1.65); for (let i = 0; i < 4; i++) mk(new THREE.ConeGeometry(0.5 - i * 0.1, 0.6, 16), M('#1f9a4f'), 0, 1.0 + i * 0.36, 0, T); for (let i = 0; i < 26; i++) sph(0.045, M(['#ff3b4e', '#ffd21f', '#35c9ff'][i % 3], {e: ['#ff3b4e', '#ffd21f', '#35c9ff'][i % 3], ei: 0.5}), Math.cos(i * 2.1) * (0.46 - i * 0.015), 0.85 + i * 0.055, Math.sin(i * 2.1) * (0.46 - i * 0.015), T); mk(new THREE.OctahedronGeometry(0.12), gold, 0, 2.5, 0, T); cyl(0.09, 0.09, 0.8, M('#7a4a22'), 0, 0.4, 0, T); }
  return S;
}
// a plate piled with food (hand prop)
export function plate(k) { const g = new THREE.Group(); mk(new THREE.CylinderGeometry(0.13, 0.09, 0.02, 26), M('#ffffff'), 0, 0, 0, g); const m = [M('#c06f22'), M('#ff7a4a'), M('#f2b420'), M('#e8302a'), M('#2fae4a')]; for (let i = 0; i < 20; i++) { const a = i * 2.4, r = 0.085 * Math.sqrt(1 - i / 22), y = 0.03 + i * 0.008; const q = mk(i % 3 ? new THREE.CapsuleGeometry(0.02, 0.035, 3, 8) : new THREE.SphereGeometry(0.03, 10, 8), m[(i + k) % 5], Math.cos(a) * r, y, Math.sin(a) * r, g); q.rotation.set(a, a * 2, 1); } return g; }

// ============================================================ HEAVEN (door of the club; the hatch is at (0.62, 0, 0))
export const HATCH = [0.62, 0, 0.15];
export function makeHeaven(scene) {
  const S = G(scene), gold = M('#f7b91e'), wh = M('#ffffff'), glow = (c, k = 1) => new THREE.MeshBasicMaterial({color: new THREE.Color(c).multiplyScalar(k)});
  // cloud floor: puffs around a flat top (y = 0) with a square hole for the hatch
  const cm = M('#f4efff', {e: '#b9a8ff', ei: 0.22}), H = 0.52; const [hx, , hz] = HATCH; const top = (x0, x1, z0, z1) => { const m = mk(new THREE.BoxGeometry(x1 - x0, 0.5, z1 - z0), cm, (x0 + x1) / 2, -0.25, (z0 + z1) / 2, S); }; top(-5, hx - H, -6, 3.2); top(hx + H, 5, -6, 3.2); top(hx - H, hx + H, -6, hz - H); top(hx - H, hx + H, hz + H, 3.2);
  for (let i = 0; i < 60; i++) { const a = i / 60 * 6.283, r = 1 + rnd(i) * 0.16; sph(0.7 + rnd(i + 3) * 0.75, cm, Math.cos(a) * 4.9 * r, -0.62 - rnd(i + 5) * 0.4, -1.4 + Math.sin(a) * 4.7 * r, S); }
  for (let i = 0; i < 26; i++) { const x = (rnd(i) - 0.5) * 9, z = -5.6 + rnd(i + 9) * 3.2; if (Math.abs(x) > 1.9 || z < -4.4) sph(0.35 + rnd(i + 2) * 0.55, cm, x, 0.05, z, S); }
  // hatch: golden frame + two leaves (cloud on top)
  const leafs = [-1, 1].map(s => { const h = G(S); h.position.set(hx + s * H, 0, hz); const l = box(H, 0.09, H * 2, M('#e9ddff'), -s * H / 2, -0.045, 0, h); box(0.03, 0.095, H * 2, gold, -s * (H - 0.02), -0.045, 0, h); h.userData.s = s; return h; });
  [[-H - 0.03, 0, 0.06, H * 2 + 0.12], [H + 0.03, 0, 0.06, H * 2 + 0.12], [0, -H - 0.03, H * 2 + 0.12, 0.06], [0, H + 0.03, H * 2 + 0.12, 0.06]].forEach(([x, z, w, d]) => box(w, 0.04, d, gold, hx + x, 0.012, hz + z, S));
  // the façade: violet wall, white columns, golden double door with an arch, neon sign
  const F = G(S); F.position.set(0, 0, -2.6); F.scale.setScalar(0.88); box(8.4, 5.4, 0.4, TM(pat.diamonds('#4a1f9c', '#5a2bb4'), 12, 7.6), 0, 2.7, -0.2, F); [-2.0, 2.0, -3.6, 3.6].forEach(x => { cyl(0.2, 0.22, 4.2, wh, x, 2.1, 0.2, F, 24); box(0.62, 0.2, 0.62, gold, x, 0.1, 0.2, F, 0.04); box(0.62, 0.24, 0.62, gold, x, 4.2, 0.2, F, 0.04); }); box(8.8, 0.34, 0.9, wh, 0, 4.48, 0.1, F, 0.06); box(8.8, 0.09, 0.95, gold, 0, 4.7, 0.1, F, 0.03);
  const club = mk(new THREE.PlaneGeometry(1.9, 3.1), new THREE.MeshBasicMaterial({color: '#ff4fd0'}), 0, 1.55, 0.02, F); S.userData.club = club;
  const doors = [-1, 1].map(s => { const h = G(F); h.position.set(s * 0.98, 0, 0.08); const d = box(0.96, 2.95, 0.09, gold, -s * 0.48, 1.48, 0, h, 0.03); for (let r = 0; r < 3; r++) box(0.66, 0.74, 0.03, M('#ffd866'), -s * 0.48, 0.55 + r * 0.92, 0.05, h, 0.02); mk(new THREE.TorusGeometry(0.1, 0.022, 8, 20), M('#fff6d8'), -s * 0.85, 1.4, 0.1, h); h.userData.s = s; return h; }); S.userData.doors = doors;
  const arch = mk(new THREE.TorusGeometry(1.08, 0.11, 10, 40, Math.PI), wh, 0, 2.95, 0.12, F); [-1, 1].forEach(s => box(0.2, 2.95, 0.2, wh, s * 1.08, 1.48, 0.12, F, 0.04)); mk(new THREE.CircleGeometry(1.0, 30, 0, Math.PI), M('#ffd866'), 0, 2.95, 0.06, F);
  const neonT = on => cTex(1024, 330, (g, w, h) => { g.fillStyle = '#1c0b45'; g.beginPath(); g.roundRect(6, 6, w - 12, h - 12, 60); g.fill(); g.lineJoin = 'round'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '800 210px B'; const y = h / 2 + 22; if (on) { g.shadowColor = '#ffb800'; g.shadowBlur = 46; } g.lineWidth = 20; g.strokeStyle = on ? '#ffc81f' : '#7a5a2a'; g.strokeText('EL CIELO', w / 2, y); if (on) g.strokeText('EL CIELO', w / 2, y); g.shadowBlur = 0; g.lineWidth = 7; g.strokeStyle = on ? '#fffbe2' : '#a08a5a'; g.strokeText('EL CIELO', w / 2, y); g.shadowColor = '#ffffff'; g.shadowBlur = on ? 24 : 0; g.lineWidth = 9; g.strokeStyle = on ? '#ffffff' : '#8a80a8'; g.beginPath(); g.roundRect(26, 26, w - 52, h - 52, 46); g.stroke(); });
  const sign = mk(new THREE.PlaneGeometry(2.9, 0.935), new THREE.MeshBasicMaterial({map: neonT(true), transparent: true}), 0, 3.66, 0.62, F); sign.castShadow = false; S.userData.sign = sign; box(2.7, 0.8, 0.1, M('#1c0b45'), 0, 3.66, 0.54, F, 0.05); { const hl = mk(new THREE.TorusGeometry(0.32, 0.045, 10, 36), glow('#ffe27a', 1.1), 0, 4.32, 0.62, F); hl.rotation.x = 1.15; S.userData.halo = hl; }
  // red carpet, velvet rope, posts, plants
  const cp = box(1.5, 0.03, 5.6, M('#c81e35'), 0, 0.005, 0.2, S); cp.visible = false; { const c = box(1.35, 0.03, 2.0, M('#d81f3a'), 0, 0.012, -1.55, S); [-1, 1].forEach(s => box(0.06, 0.034, 2.0, gold, s * 0.66, 0.014, -1.55, S)); }
  const post = (x, z) => { cyl(0.13, 0.15, 0.05, gold, x, 0.025, z, S); cyl(0.028, 0.028, 0.95, gold, x, 0.5, z, S); sph(0.06, gold, x, 1.0, z, S); }; [[-0.95, -1.35], [0.95, -1.35], [-2.1, -0.9], [2.1, -0.9]].forEach(p => post(...p)); const rope = (a, b, m = M('#d81f3a')) => { const pts = []; for (let i = 0; i <= 12; i++) { const u = i / 12, p = a.clone().lerp(b, u); p.y -= 0.28 * 4 * u * (1 - u); pts.push(p); } mk(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.032, 10), m, 0, 0, 0, S); }; rope(V(-0.95, 0.9, -1.35), V(-2.1, 0.9, -0.9)); rope(V(0.95, 0.9, -1.35), V(2.1, 0.9, -0.9)); rope(V(-0.95, 0.9, -1.35), V(0.95, 0.9, -1.35));
  // stars + far clouds
  const st = glow('#ffffff'); for (let i = 0; i < 40; i++) { const m = mk(new THREE.OctahedronGeometry(0.05 + rnd(i) * 0.07), st, (rnd(i + 1) - 0.5) * 22, 1 + rnd(i + 2) * 11, -8 - rnd(i + 3) * 5, S); m.castShadow = false; } for (let i = 0; i < 9; i++) { const c = cloud({s: 1.2 + rnd(i) * 1.2, color: i % 2 ? '#d9b8ff' : '#ffc9ec'}); c.position.set((rnd(i + 4) - 0.5) * 18, rnd(i + 5) * 6, -9 - rnd(i) * 3); S.add(c); }
  // the pull chain (golden, with a tassel): opens the hatch
  const ch = G(S); ch.position.set(-1.05, 0, 0.32); for (let i = 0; i < 34; i++) { const l = mk(new THREE.TorusGeometry(0.02, 0.0075, 6, 12), gold, 0, 1.98 + i * 0.036, 0, ch); l.rotation.y = i % 2 ? Math.PI / 2 : 0; } sph(0.04, M('#d81f3a'), 0, 1.95, 0, ch); mk(new THREE.ConeGeometry(0.045, 0.15, 14), M('#d81f3a'), 0, 1.86, 0, ch); S.userData.chain = ch; S.userData.leafs = leafs;
  return S;
}
