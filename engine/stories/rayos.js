// "El hombre pararrayos" (Shenandoah, Virginia, 1942-1977): Roy Sullivan, the ranger struck by lightning seven times.
// Sets, cast, shots and cards for videos/rayos.txt.
import * as THREE from 'three';
import { Character } from '../character.js';
import * as K from '../kit.js';
import * as P from '../paris.js';
import * as F from '../fruita.js';
import * as WR from '../war.js';
import * as B from '../blue.js';
import { Bear } from '../bear.js';
import { mesh, toonMat, outline, canvasTex } from '../toon.js';
import { smooth, lerp } from '../timeline.js';

const hash = (i, k = 0) => { const x = Math.sin(i * 127.1 + k * 311.7 + 0.5) * 43758.5453; return x - Math.floor(x); };
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const sstep = (a, b, x) => smooth((x - a) / (b - a));
const yawTo = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);
const box = F.box;
const pulse = (u, a, b) => sstep(a, a + 0.04, u) * (1 - sstep(b - 0.04, b, u));
const clamp01 = (x) => Math.max(0, Math.min(1, x));
function blinkAt(t) {
  const period = 3.1, ph = (t + 0.4) % period, j = Math.floor((t + 0.4) / period);
  const x = ph - (period - 0.6 - ((j * 7919) % 100) / 100 * 1.2);
  return x > 0 && x < 0.14 ? Math.sin((x / 0.14) * Math.PI) : 0;
}
// word times (s), from build/rayos/timeline.json
const T = { rayo: 0.95, prende: 1.91, septimo: 3.67, mania: 10.07, torre: 14.79, para: 16.47, incendia: 18.23, sales: 19.11, zas1: 20.59, agujero: 22.63,
  ventanilla: 27.11, arbol: 29.39, mete: 30.47, camion: 30.87, cejas: 32.35, sentido: 33.27, barranco: 35.99, transf: 39.67, salta: 40.95, arde: 45.27, toalla: 47.19,
  nube: 50.39, huyes: 51.31, persigue: 53.35, bajas: 55.79, zas2: 56.83, llamas: 57.99, zapato: 58.63, truena: 62.07, jefe: 64.15, lejos: 65.03, luego: 67.26,
  sexto: 70.63, septimo2: 74.15, oso: 77.67, truchas: 78.71, atizas: 80.03, guinness: 86.15, una: 89.59, siete: 92.23 };

// ---------------------------------------------------------------- cast palettes
const SK = '#f2efe8', HAND = '#f0e2cf';
const ranger = (o = {}) => ({ skin: SK, top: o.top || '#b4a27a', top2: o.top2 || '#968660', glove: HAND, boot: '#3a2a1e', outfit: 'uniform', belt: '#4a3424', badge: '#e0b437',
  hatStyle: 'ranger', hat: o.hat || '#b48c5a', hatTrim: '#4a3424', mop: o.mop, mustache: o.mustache, glasses: o.glasses, blush: o.blush ?? '#e87070' });
const shirt = (top, top2, o = {}) => ({ skin: SK, top, top2, glove: HAND, boot: o.boot || '#4a3424', outfit: 'shirt', button: '#f4ecd8', hatStyle: o.style || null, hat: o.hat, hatTrim: o.trim,
  hair: o.hair, bob: o.bob, skirt: o.skirt, skirtLen: o.skirtLen, mustache: o.mustache, glasses: o.glasses, blush: o.blush, mop: o.mop });
const hoodie = (top, top2, o = {}) => ({ skin: SK, top, top2, glove: HAND, boot: o.boot || '#3a3a44', hatStyle: o.style || null, hat: o.hat, hatTrim: o.trim, pom: o.pom || null,
  hair: o.hair, bob: o.bob, skirt: o.skirt, skirtLen: o.skirtLen, blush: o.blush, mop: o.mop });
const PAL = {
  roy: ranger({ mop: '#4a3020' }),
  chief: ranger({ top: '#a8987a', top2: '#8a7c60', mustache: '#e0e0e0', glasses: '#2a2a2a', mop: '#d0d0d0', hat: '#a8845a' }),
  r1: ranger({ top: '#bcab84', mop: '#8a5a2a' }),
  r2: ranger({ top: '#ac9c74', mop: '#2a2020', mustache: '#3a2a1a' }),
};
const VIS = [shirt('#d8822a', '#b86a1e', { mop: '#6a4a2a', mustache: '#6a4a2a' }), shirt('#2a9a8a', '#1e7a6e', { bob: '#e8c060', blush: '#f09090', skirt: '#c8602a', skirtLen: 0.4 }),
  hoodie('#c8a030', '#a8841e', { style: 'cap', hat: '#c8322a', trim: '#a82a22' }), shirt('#8a4a8a', '#6a3a6a', { bob: '#3a2a1a', blush: '#f09090', skirt: '#3a4a7a', skirtLen: 0.42 })];
const MUS = [hoodie('#2fb8d8', '#2298b4', { style: 'cap', hat: '#f2b630', trim: '#d9951c' }), hoodie('#c84a8a', '#a83a72', { bob: '#2a2a2a', skirt: '#2a3a5a', skirtLen: 0.36, blush: '#f09090' })];
const CROWD = [hoodie('#f2b630', '#d9951c', { mop: '#3a2a1a' }), hoodie('#2fa86a', '#228854', { bob: '#3a2a1a', blush: '#f09090' }), hoodie('#e8553d', '#c8432e', { style: 'beanie', hat: '#2f6fe0', trim: '#2457b5', pom: '#ffffff' }),
  shirt('#5a7ad8', '#4a64b8', { mop: '#8a5a2a' }), hoodie('#7a5ad8', '#5e44b0', { bob: '#c88a3a', blush: '#f09090' }), shirt('#e8e0d0', '#c8c0b0', { mop: '#2a2a2a', glasses: '#2a2a2a' }),
  hoodie('#2fb8d8', '#2298b4', { style: 'cap', hat: '#e8553d', trim: '#c8432e' }), shirt('#c84a8a', '#a83a72', { bob: '#6a3a1a', blush: '#f09090', skirt: '#2a2a3a', skirtLen: 0.4 }),
  hoodie('#8ac83a', '#6aa82a', { mop: '#c8a060' })];

// ---------------------------------------------------------------- cards
const BOLT = (on) => `<svg viewBox="0 0 24 40" width="66" height="108"><path d="M15 1 L2 23 H11 L8 39 L22 14 H13 Z" fill="${on ? '#ffd43b' : '#3a3a40'}" stroke="#111" stroke-width="2.6" stroke-linejoin="round"/></svg>`;
const ROW = (n) => `<div class="row">${[1, 2, 3, 4, 5, 6, 7].map((i) => BOLT(i <= n)).join('')}</div>`;
const COUNT = (n, o = {}) => ({ html: `<div class="no"><small>RAYO</small><b>${n}</b></div>${ROW(n)}`, cls: 'cnt', style: `left:0; top:${o.top ?? 120}px; width:1080px`, anim: 'slam', rot: o.rot ?? -3, ...o });
const CSS = `
.sc-pos { position: absolute; }
.sc { font-family: 'Inter Display', Inter, sans-serif; color: #111; transform-origin: 50% 50%; }
.sc.loc { display: flex; flex-direction: column; align-items: flex-start; gap: 12px; transform-origin: 0 50%; }
.sc.loc i { font-style: normal; background: #ffd43b; border: 7px solid #111; border-radius: 24px; padding: 12px 26px 8px; font: 900 58px/1 'Inter Display'; box-shadow: 0 9px 0 rgba(0,0,0,.3); }
.sc.loc i.bl { background: #bfe0ff; }
.sc.loc b { font: 900 120px/0.95 'Inter Display'; color: #fff; -webkit-text-stroke: 20px #111; paint-order: stroke fill; letter-spacing: -2px; text-shadow: 0 10px 0 rgba(0,0,0,.35); }
.sc.loc b.sm { font-size: 100px; -webkit-text-stroke-width: 17px; }
.sc.title { text-align: center; }
.sc.title .yr { display: inline-block; background: #ffd43b; color: #111; border: 7px solid #111; border-radius: 24px; padding: 8px 30px 6px; font: 900 56px/1 'Inter Display'; box-shadow: 0 9px 0 rgba(0,0,0,.35); transform: rotate(-3deg); }
.sc.title .tt { margin-top: 18px; font: 900 138px/0.92 'Inter Display'; color: #fff; -webkit-text-stroke: 22px #111; paint-order: stroke fill; letter-spacing: -3px; text-shadow: 0 12px 0 rgba(0,0,0,.35); }
.sc.title .tt b { display: block; margin-top: 10px; font-size: 76px; color: #ffd43b; letter-spacing: -1px; -webkit-text-stroke-width: 17px; }
.sc.big { text-align: center; }
.sc.big b { display: block; font: 900 250px/0.85 'Inter Display'; color: #fff; -webkit-text-stroke: 28px #111; paint-order: stroke fill; text-shadow: 0 16px 0 rgba(0,0,0,.35); letter-spacing: -6px; }
.sc.big b.y { color: #ffd43b; font-size: 280px; }
.sc.big small { display: inline-block; font: 900 76px/1 'Inter Display'; color: #111; background: #ffd43b; border: 7px solid #111; border-radius: 22px; padding: 10px 28px 6px; box-shadow: 0 9px 0 rgba(0,0,0,.3); margin-top: 18px; }
.sc.big .row { display: inline-flex; gap: 6px; background: rgba(17,17,17,.55); border-radius: 22px; padding: 8px 16px; margin-top: 14px; }
.sc.years { text-align: center; }
.sc.years b { font: 900 230px/1 'DejaVu Serif', Georgia, serif; color: #fff; -webkit-text-stroke: 26px #111; paint-order: stroke fill; text-shadow: 0 14px 0 rgba(0,0,0,.4); letter-spacing: -4px; }
.sc.cnt { display: flex; flex-direction: column; align-items: center; gap: 12px; }
.sc.cnt .no { display: flex; align-items: center; gap: 20px; background: #ffd43b; border: 8px solid #111; border-radius: 30px; padding: 4px 36px 0; box-shadow: 0 10px 0 rgba(0,0,0,.3); }
.sc.cnt .no small { font: 900 84px/1 'Inter Display'; color: #111; margin-top: -6px; }
.sc.cnt .no b { font: 900 200px/1 'Inter Display'; color: #fff; -webkit-text-stroke: 18px #111; paint-order: stroke fill; }
.sc.cnt .row { display: flex; gap: 6px; background: rgba(17,17,17,.55); border-radius: 22px; padding: 8px 16px; }
.sc.gold { text-align: center; background: linear-gradient(180deg, #ffe27a, #e0a82a); border: 10px solid #111; border-radius: 30px; padding: 16px 44px 12px; box-shadow: 0 14px 0 rgba(0,0,0,.35), inset 0 -10px 0 rgba(0,0,0,.15); }
.sc.gold b { display: block; font: 900 120px/0.95 'Inter Display'; color: #fff; -webkit-text-stroke: 18px #111; paint-order: stroke fill; letter-spacing: -2px; }
.sc.gold small { display: block; font: 900 58px/1.1 'Inter Display'; color: #111; letter-spacing: 3px; margin-top: 6px; }
`;
const CARDS = {
  hook: { html: `<i>VIRGINIA · 1977</i>`, cls: 'loc', style: 'left:60px; top:110px', anim: 'slide', delay: 0.85, hold: true, dur: 2.25 },
  n7: COUNT(7, { rot: 3 }),
  title: { html: `<div class="yr">HISTORIA REAL</div><div class="tt">ROY SULLIVAN<b>EL HOMBRE PARARRAYOS</b></div>`, cls: 'title', style: 'left:0; top:110px; width:1080px', anim: 'pop', delay: 0.2 },
  park: { html: `<i>PARQUE NACIONAL</i><b class="sm">SHENANDOAH</b>`, cls: 'loc', style: 'left:60px; top:110px', anim: 'slide', delay: 0.1 },
  y1942: { html: `<b>1942</b>`, cls: 'years', style: 'left:0; top:120px; width:1080px', anim: 'slam', rot: -3 },
  n1: COUNT(1), n2: COUNT(2), n3: COUNT(3), n4: COUNT(4), n5: COUNT(5), n6: COUNT(6),
  y1969: { html: `<b>1969</b>`, cls: 'years', style: 'left:0; top:120px; width:1080px', anim: 'slam', rot: 3 },
  y1970: { html: `<b>1970</b>`, cls: 'years', style: 'left:0; top:120px; width:1080px', anim: 'slam', rot: -3 },
  y1972: { html: `<b>1972</b>`, cls: 'years', style: 'left:0; top:120px; width:1080px', anim: 'slam', rot: 3 },
  y1973: { html: `<b>1973</b>`, cls: 'years', style: 'left:0; top:120px; width:1080px', anim: 'slam', rot: -3 },
  y1977: { html: `<b>1977</b>`, cls: 'years', style: 'left:0; top:120px; width:1080px', anim: 'slam', rot: 3 },
  guinness: { html: `<b>RÉCORD</b><small>GUINNESS</small>`, cls: 'gold', style: 'left:250px; top:130px', anim: 'slam', rot: -4 },
  odds: { html: `<b>1</b><small>ENTRE 15.000</small>`, cls: 'big', style: 'left:0; top:110px; width:1080px', anim: 'pop' },
  x7: { html: `<b class="y">×7</b>${ROW(7)}`, cls: 'big', style: 'left:0; top:100px; width:1080px', anim: 'slam', rot: -3 },
};

// canvas-drawn sprites
function spriteTex(kind) {
  return canvasTex(128, 128, (c, W, H) => {
    c.clearRect(0, 0, W, H); c.lineWidth = 9; c.strokeStyle = '#111'; c.lineJoin = 'round'; c.lineCap = 'round';
    const txt = (s, col, size = 110) => { c.fillStyle = col; c.font = `900 ${size}px "DejaVu Sans"`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.strokeText(s, 64, 68); c.fillText(s, 64, 68); };
    if (kind.startsWith('flame')) {
      const k = +kind.slice(5), w = [0, 6, -6][k];
      const tongue = (s, col, line) => { c.fillStyle = col; c.beginPath(); c.moveTo(64 + w * s, 6 + 30 * (1 - s)); c.bezierCurveTo(96 - w, 46, 106 * s + 64 * (1 - s), 92, 64, 122); c.bezierCurveTo(22 * s + 64 * (1 - s), 92, 34 + w, 52, 64 + w * s, 6 + 30 * (1 - s)); c.fill(); if (line) c.stroke(); };
      c.lineWidth = 7; tongue(1, '#e8442a', true); tongue(0.72, '#ff9a2a', false); tongue(0.42, '#ffe04a', false);
    } else if (kind === 'glow') { const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.3, 'rgba(255,255,255,0.45)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); }
    else if (kind === 'spark') { const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,240,1)'); g.addColorStop(0.18, 'rgba(255,230,120,0.9)'); g.addColorStop(1, 'rgba(255,160,40,0)'); c.fillStyle = g; c.beginPath(); for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2, r = i % 2 ? 14 : 62; c.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } c.fill(); }
    else if (kind === 'star') { c.fillStyle = '#ffe04a'; c.beginPath(); for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2 - Math.PI / 2, r = i % 2 ? 22 : 54; c.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } c.closePath(); c.fill(); c.stroke(); }
    else if (kind === 'q') txt('?', '#fff');
    else if (kind === 'excl') txt('!', '#ffd43b');
    else if (kind === 'note') txt('♪', '#fff', 104);
    else if (kind === 'sweat') { c.fillStyle = '#8ad0ff'; c.beginPath(); c.moveTo(64, 14); c.quadraticCurveTo(104, 74, 64, 112); c.quadraticCurveTo(24, 74, 64, 14); c.fill(); c.stroke(); }
    else if (kind === 'anger') { c.strokeStyle = '#e8322a'; c.lineWidth = 16; for (const [a, b] of [[[30, 50], [54, 54]], [[50, 30], [54, 54]], [[98, 50], [74, 54]], [[78, 30], [74, 54]], [[30, 78], [54, 74]], [[50, 98], [54, 74]], [[98, 78], [74, 74]], [[78, 98], [74, 74]]]) { c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.stroke(); } }
    else if (kind === 'nox') { c.strokeStyle = '#111'; c.lineWidth = 34; for (const [a, b] of [[[22, 22], [106, 106]], [[106, 22], [22, 106]]]) { c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.stroke(); } c.strokeStyle = '#e8222a'; c.lineWidth = 20; for (const [a, b] of [[[22, 22], [106, 106]], [[106, 22], [22, 106]]]) { c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.stroke(); } }
    else if (kind === 'drop') { c.fillStyle = '#bfe6ff'; c.beginPath(); c.moveTo(64, 20); c.quadraticCurveTo(96, 74, 64, 104); c.quadraticCurveTo(32, 74, 64, 20); c.fill(); c.lineWidth = 6; c.stroke(); }
  });
}

// ---------------------------------------------------------------- the story
export async function build(ctx) {
  const { scene, actor, show } = ctx;
  const O = { pond: V(0, 0, 0), ridge: V(3000, 0, 0), tower: V(-3000, 0, 0), road: V(0, 0, 3000), yard: V(3000, 0, 3000), cabin: V(-3000, 0, 3000), museum: V(0, 0, -3000), odds: V(3000, 0, -3000) };
  const at = (s, x, y, z) => [O[s].x + x, O[s].y + y, O[s].z + z];
  const W3 = (s, x, y, z) => V(...at(s, x, y, z));
  const G = {};
  for (const k of Object.keys(O)) { G[k] = new THREE.Group(); G[k].position.copy(O[k]); scene.add(G[k]); }
  const sky = K.sky(scene, {});
  const follow = (o, off, face = false) => { o.onBeforeRender = (r, sc, cam) => { o.position.set(cam.position.x + off[0], cam.position.y + off[1], cam.position.z + off[2]); if (face) o.lookAt(cam.position); o.updateMatrixWorld(); }; o.frustumCulled = false; return o; };

  // ---------------------------------------------------------------- effects
  const TEX = Object.fromEntries(['flame0', 'flame1', 'flame2', 'glow', 'spark', 'star', 'q', 'excl', 'note', 'sweat', 'anger', 'nox', 'drop'].map((k) => [k, spriteTex(k)]));
  const sunDisk = new THREE.Sprite(new THREE.SpriteMaterial({ map: TEX.glow, color: '#ffc890', transparent: true, opacity: 0.9, depthWrite: false, fog: false })); sunDisk.scale.setScalar(110); follow(sunDisk, [-150, 26, -260]); scene.add(sunDisk);
  const mkPool = (n, add) => Array.from({ length: n }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: TEX.star, depthWrite: false, transparent: true, ...(add ? { blending: THREE.AdditiveBlending, toneMapped: false, fog: false } : {}) })); s.visible = false; scene.add(s); return s; });
  const sprites = mkPool(90, false), glows = mkPool(70, true);
  let nSpr = 0, nGlow = 0;
  const setSpr = (s, kind, pos, size, o) => { s.visible = true; s.material.map = TEX[kind]; s.material.rotation = o.rot || 0; s.material.opacity = o.op ?? 1; s.material.color.set(o.col || '#ffffff'); s.material.depthTest = o.depthTest ?? true; s.position.copy(pos); s.scale.set(size * (o.sx || 1), size * (o.sy || 1), 1); return s; };
  const spr = (kind, pos, size = 0.2, o = {}) => setSpr(sprites[nSpr++ % sprites.length], kind, pos, size, o);
  const glow = (kind, pos, size = 0.2, o = {}) => setSpr(glows[nGlow++ % glows.length], kind, pos, size, o);
  const LIGHTS = Array.from({ length: 6 }, () => { const L = new THREE.PointLight('#ffb060', 0, 60, 1.2); scene.add(L); return L; });
  let nLight = 0;
  const light = (pos, col, I, dist = 30, decay = 1.2) => { const L = LIGHTS[nLight++ % LIGHTS.length]; L.position.copy(pos); L.color.set(col); L.intensity = I; L.distance = dist; L.decay = decay; return L; };
  const smoke = new K.Puffs(scene, 260, '#4a4a52', { soft: true }), steam = new K.Puffs(scene, 120, '#f4f6f8', { soft: true }), dust = new K.Puffs(scene, 160, '#b8a888', { soft: true });
  const smokeL = [], steamL = [], dustL = [];

  // lightning: jagged bolts drawn with a pool of white cores and blue additive halos
  const Yax = V(0, 1, 0);
  const BN = 520, bGeo = new THREE.CylinderGeometry(1, 1, 1, 6, 1, true); bGeo.translate(0, 0.5, 0);
  const bCore = new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false, fog: false });
  const bHalo = new THREE.MeshBasicMaterial({ color: '#6aa8ff', transparent: true, opacity: 0.42, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, fog: false });
  const bCores = [], bHalos = [];
  for (let i = 0; i < BN; i++) { const a = new THREE.Mesh(bGeo, bCore), b = new THREE.Mesh(bGeo, bHalo); a.frustumCulled = false; b.frustumCulled = false; a.visible = false; b.visible = false; a.renderOrder = 5; b.renderOrder = 6; scene.add(a, b); bCores.push(a); bHalos.push(b); }
  let nB = 0;
  function seg(a, b, r, halo = 4.5) {
    if (nB >= BN) return; const d = b.clone().sub(a), L = d.length(); if (L < 1e-4) return; d.normalize();
    const c = bCores[nB], h = bHalos[nB]; nB++;
    for (const [m, rr] of [[c, r], [h, r * halo]]) { m.visible = true; m.position.copy(a); m.quaternion.setFromUnitVectors(Yax, d); m.scale.set(rr, L * 1.02, rr); }
  }
  function jag(a, b, seed, depth = 6, amt = 0.22) {
    let pts = [a.clone(), b.clone()];
    for (let lv = 0; lv < depth; lv++) {
      const out = [pts[0]];
      for (let i = 0; i < pts.length - 1; i++) {
        const p = pts[i], q = pts[i + 1], L = p.distanceTo(q), m = p.clone().add(q).multiplyScalar(0.5);
        const d = q.clone().sub(p).normalize(), u = Math.abs(d.y) < 0.9 ? V(0, 1, 0) : V(1, 0, 0);
        const s1 = d.clone().cross(u).normalize(), s2 = d.clone().cross(s1).normalize();
        m.addScaledVector(s1, (hash(seed + lv * 31 + i, 1) - 0.5) * L * amt).addScaledVector(s2, (hash(seed + lv * 31 + i, 2) - 0.5) * L * amt);
        out.push(m, q);
      }
      pts = out;
    }
    return pts;
  }
  // a bolt from a (sky) to b (ground); prog < 1 draws the stepped leader only part of the way down
  function bolt(a, b, o = {}) {
    const { seed = 1, prog = 1, r = 0.06, br = 3, depth = 6, amt = 0.24, halo = 4.5, brLen = 1 } = o;
    const pts = jag(a, b, seed, depth, amt), n = pts.length - 1, m = Math.max(1, Math.round(n * clamp01(prog)));
    for (let i = 0; i < m; i++) seg(pts[i], pts[i + 1], r * (1 - (0.4 * i) / n), halo);
    const D = a.distanceTo(b);
    for (let k = 0; k < br; k++) {
      const i0 = Math.floor((0.12 + 0.62 * hash(seed, 10 + k)) * n); if (i0 >= m - 1) continue;
      const p = pts[i0], L = D * (0.12 + 0.2 * hash(seed, 20 + k)) * brLen;
      const dir = b.clone().sub(a).normalize().add(V(hash(seed, 30 + k) - 0.5, -0.1, hash(seed, 40 + k) - 0.5).multiplyScalar(1.8)).normalize();
      const sub = jag(p, p.clone().addScaledVector(dir, L), seed * 7 + k, 4, 0.32), sn = sub.length - 1, sm = Math.round(sn * Math.min(1, (m - i0) / (n * 0.25)));
      for (let j = 0; j < sm; j++) seg(sub[j], sub[j + 1], r * 0.45 * (1 - j / sn), halo * 0.8);
    }
    return pts;
  }
  // lightning lights up the whole scene: the set's lights are restored every frame and boosted here
  const L0 = {};
  const keepLights = () => { const L = ctx.lights; L0.h = L.hemi.intensity; L0.hc = L.hemi.color.clone(); L0.s = L.sun.intensity; L0.f = L.fill.intensity; L0.e = ctx.renderer.toneMappingExposure; };
  const BLUE = new THREE.Color('#cfe0ff');
  function lightning(k) { if (k <= 0) return; const L = ctx.lights; L.hemi.intensity = L0.h * (1 + 2.4 * k); L.hemi.color.copy(L0.hc).lerp(BLUE, Math.min(1, k) * 0.7); L.fill.intensity = L0.f * (1 + 1.5 * k); ctx.renderer.toneMappingExposure = L0.e * (1 + 0.3 * Math.min(1, k)); }
  // a strike at time t0: flash, shake and the x-ray strobe (x)
  function strike(c, t0, { flash = 0.55, shake = 0.06, xdur = 0.42 } = {}) {
    const s = c.t - t0;
    if (s < 0) return { s, k: 0, x: false };
    const k = Math.exp(-s * 5);
    const x = s < xdur && Math.floor(s / 0.06) % 2 === 0;
    c.flash = Math.max(c.flash, x ? 0 : flash * Math.exp(-s * 9));
    c.shake += shake * Math.exp(-s * 4); c.chroma += 0.014 * k;
    lightning(x ? 0.9 : 1.1 * k);
    return { s, k, x };
  }
  // the sky flickers now and then (distant lightning)
  const flicker = (t, rate = 0.25, seed = 1) => { const j = Math.floor(t * rate * 4), ph = t * rate * 4 - j; return hash(j, seed) > 0.72 ? Math.exp(-ph * 10) * (0.6 + 0.4 * Math.sin(ph * 60)) : 0; };

  // rain: streaks around the camera (placed in after(), once the camera of the frame is known)
  const RN = 3200, rainGeo = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(RN * 6), 3));
  const rainMat = new THREE.LineBasicMaterial({ color: '#c8d8f0', transparent: true, opacity: 0.4, fog: false });
  const rainL = new THREE.LineSegments(rainGeo, rainMat); rainL.frustumCulled = false; scene.add(rainL);
  let rainP = null;
  const rain = (o = {}) => { rainP = { op: 0.4, speed: 24, bx: 26, h: 18, len: 0.85, wind: [0.12, 0.05], ...o }; };
  function rainUpdate(t, cam) {
    if (!rainP || !cam) { rainL.visible = false; return; }
    const { op, speed, bx, h, len, wind, center } = rainP, C = center || cam, p = rainGeo.attributes.position;
    rainL.visible = true; rainMat.opacity = op;
    for (let i = 0; i < RN; i++) {
      const sp = speed * (0.8 + hash(i, 4) * 0.4), y = C.y - h / 2 + ((((hash(i, 3) * h - t * sp) % h) + h) % h);
      const x = C.x + (hash(i, 1) - 0.5) * bx + wind[0] * (y - C.y), z = C.z + (hash(i, 2) - 0.5) * bx + wind[1] * (y - C.y);
      p.setXYZ(i * 2, x, y, z); p.setXYZ(i * 2 + 1, x + wind[0] * len, y + len, z + wind[1] * len);
    }
    p.needsUpdate = true;
  }
  // fire: toon flame tongues, a warm glow, a light and smoke
  function fire(pos, size, t, seed = 1, k = 1, o = {}) {
    if (k <= 0.02) return;
    for (let i = 0; i < (o.n || 4); i++) {
      const ph = (t * 3.1 + i / 4 + hash(seed, i)) % 1, f = 0.8 + 0.2 * Math.sin(t * 21 + i * 2 + seed);
      const p = pos.clone().add(V((hash(seed, i + 3) - 0.5) * size * 0.6, size * (0.2 + 0.5 * ph), (hash(seed, i + 6) - 0.5) * size * 0.6));
      spr('flame' + ((Math.floor(t * 12) + i) % 3), p, size * k * f * (1 - 0.5 * ph), { sy: 1.35 });
    }
    if (o.glow !== false) glow('glow', pos.clone().add(V(0, size * 0.35, 0)), size * 3 * k, { op: 0.5, col: '#ff9a40' });
    if (o.light !== false) light(pos.clone().add(V(0, size * 0.6, 0)), '#ff8a30', (o.I ?? 5) * k, o.dist ?? 8, 1.4);
    if (o.smoke !== false) for (let j = 0; j < 3; j++) { const a = (t * 0.7 + j / 3 + hash(seed, j + 11)) % 1; smokeL.push({ x: pos.x + a * 0.5 * size + Math.sin(t + j) * 0.1, y: pos.y + size * (0.7 + a * 3), z: pos.z + a * 0.3 * size, s: size * (0.25 + a * 0.8), r: j + seed }); }
  }
  // sparks thrown out from p at time t0
  function sparks(t, t0, p, { n = 16, spd = 4, life = 0.7, seed = 1, size = 0.12 } = {}) {
    for (let i = 0; i < n; i++) {
      const a = t - t0 - hash(i, seed) * 0.12; if (a < 0 || a > life) continue;
      const th = hash(i, seed + 1) * Math.PI * 2, el = 0.2 + hash(i, seed + 2) * 1.1, v = spd * (0.5 + hash(i, seed + 3));
      const q = p.clone().add(V(Math.cos(th) * Math.cos(el) * v * a, Math.sin(el) * v * a - 4.9 * a * a, Math.sin(th) * Math.cos(el) * v * a));
      glow('spark', q, size * (1 - a / life), { col: '#ffe8a0' });
    }
  }
  const puffAt = (L, p, t, { n = 4, rate = 0.9, rise = 1.2, s = 0.18, spread = 0.15, seed = 1 } = {}) => { for (let j = 0; j < n; j++) { const a = (t * rate + j / n + hash(seed, j)) % 1; L.push({ x: p.x + Math.sin(t * 2 + j * 2) * spread * a, y: p.y + a * rise, z: p.z + Math.cos(t * 1.7 + j) * spread * a, s: s * (0.4 + a * 1.2), r: j + seed }); } };

  // ---------------------------------------------------------------- the cast
  const mk = (p, seed, scale = 1) => { const c = new Character({ palette: p, seed, scale }); scene.add(c.root); actor(c.root); return c; };
  const roy = mk(PAL.roy, 3), chief = mk(PAL.chief, 5), r1 = mk(PAL.r1, 7), r2 = mk(PAL.r2, 9);
  const vis = VIS.map((p, i) => mk(p, 21 + i * 2)), kid = mk(MUS[0], 41, 0.68), mom = mk(MUS[1], 43);
  const crowd = CROWD.map((p, i) => mk(p, 51 + i * 2));
  const people = [roy, chief, r1, r2, ...vis, kid, mom, ...crowd];
  for (const p of people) p.root.userData.s0 = p.root.scale.x;
  // a black bear (with whites to his eyes, or they vanish in the fur)
  const bear = new Bear({ palette: { fur: '#2e2926', fur2: '#1e1a18', belly: '#3c3632', muzzle: '#c8a074', nose: '#0e0a08', pad: '#3a2a22', eye: '#0a0806', inner: '#5a4a40', tongue: '#e0606a', mouth: '#3a1414' }, seed: 3, scale: 0.82 });
  scene.add(bear.root); actor(bear.root);
  for (const e of bear.eyes) { const w = mesh(new THREE.SphereGeometry(0.072, 14, 10), toonMat('#f4f0e8'), { cast: false }); w.scale.z = 0.4; w.position.z = -0.01; e.g.add(w); e.white = w; }
  // the angry storm cloud, with a face
  const cloud = (() => {
    const g = new THREE.Group(), top = toonMat('#525766'), bel = toonMat('#30333e');
    [[0, 0, 0, 2.6], [-2.5, -0.3, 0.1, 2.0], [2.6, -0.2, 0, 2.1], [-1.2, 1.4, -0.3, 1.8], [1.3, 1.5, -0.2, 1.9], [-4.0, -0.8, -0.3, 1.35], [4.1, -0.7, -0.2, 1.4], [0.2, -1.4, 0.2, 1.7], [-2.2, -1.5, 0.1, 1.3], [2.4, -1.5, 0.1, 1.3]]
      .forEach(([x, y, z, r], i) => { const m = outline(mesh(K.blobGeo(r, 70 + i, 2, 0.1), i >= 7 ? bel : top, { cast: false }), 0.05); m.position.set(x, y, z); g.add(m); });
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = 256; const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
    const face = mesh(new THREE.PlaneGeometry(4.6, 2.3), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false }), { cast: false });
    face.position.set(0, -0.15, 2.95); face.renderOrder = 3; g.add(face);
    let key = '';
    const draw = (expr = 'angry', look = [0, 0], blink = 0) => {
      const kk = `${expr}|${look[0].toFixed(2)},${look[1].toFixed(2)}|${blink.toFixed(1)}`; if (kk === key) return; key = kk;
      const c = cv.getContext('2d'); c.clearRect(0, 0, 512, 256); c.lineCap = 'round'; c.lineJoin = 'round';
      for (const s of [-1, 1]) {
        const ex = 256 + s * 92, ey = 112, h = (expr === 'sneaky' ? 0.5 : expr === 'shock' ? 1.15 : 0.85) * (1 - blink);
        c.fillStyle = '#fffbea'; c.strokeStyle = '#111'; c.lineWidth = 10;
        c.beginPath(); c.ellipse(ex, ey, 44, 46 * Math.max(0.08, h), 0, 0, Math.PI * 2); c.fill(); c.stroke();
        if (h > 0.2) { c.fillStyle = '#111'; c.beginPath(); c.arc(ex + look[0] * 18, ey + look[1] * 14 * h, 17 * Math.min(1, h + 0.3), 0, 7); c.fill(); }
        c.lineWidth = 22; c.beginPath();
        if (expr === 'angry' || expr === 'grin') { c.moveTo(ex + s * 58, ey - 76); c.lineTo(ex - s * 40, ey - 36); }
        else if (expr === 'sneaky') { c.moveTo(ex - s * 50, ey - 34); c.lineTo(ex + s * 46, ey - 44); }
        else { c.moveTo(ex - 46, ey - 74); c.quadraticCurveTo(ex, ey - 98, ex + 46, ey - 74); }
        c.stroke();
      }
      c.lineWidth = 12; c.strokeStyle = '#111';
      if (expr === 'grin') { c.fillStyle = '#2a0e10'; c.beginPath(); c.moveTo(160, 176); c.quadraticCurveTo(256, 256, 352, 176); c.quadraticCurveTo(256, 200, 160, 176); c.fill(); c.stroke(); c.fillStyle = '#fffbea'; c.beginPath(); c.moveTo(176, 184); c.quadraticCurveTo(256, 206, 336, 184); c.lineTo(330, 200); c.quadraticCurveTo(256, 218, 182, 200); c.fill(); }
      else if (expr === 'sneaky') { c.beginPath(); c.moveTo(196, 194); c.quadraticCurveTo(270, 216, 322, 176); c.stroke(); }
      else if (expr === 'shock') { c.fillStyle = '#2a0e10'; c.beginPath(); c.ellipse(256, 200, 24, 30, 0, 0, 7); c.fill(); c.stroke(); }
      else { c.beginPath(); c.moveTo(196, 214); c.quadraticCurveTo(256, 170, 316, 214); c.stroke(); }
      tex.needsUpdate = true;
    };
    draw('angry'); scene.add(g); actor(g);
    return { g, draw };
  })();
  function cloudAt(pos, { face = null, expr = 'angry', look = [0, 0], s = 1, t = 0, blink = 0 } = {}) {
    show(cloud.g); cloud.g.position.copy(pos); cloud.g.scale.set(s * (1 + 0.03 * Math.sin(t * 2.1)), s * (1 + 0.05 * Math.sin(t * 2.7 + 1)), s);
    if (face) cloud.g.rotation.set(0, Math.atan2(face.x - pos.x, face.z - pos.z), 0);
    cloud.draw(expr, look, blink); cloud.g.updateMatrixWorld(true);
    return pos.clone().add(V(0, -2.3 * s, 0));
  }

  // props
  const mkHat = (scorch = false) => { const w = new THREE.Group(), g = new THREE.Group(); g.scale.set(1, 0.97, 0.92); Character.prototype._hat.call({ p: { hat: '#b48c5a', hatTrim: '#4a3424', scorch } }, g, 'ranger', 0.42); w.add(g); return w; };
  const hatFly = mkHat(), hatSeat = mkHat(), hatRack = mkHat(), hatsM = [mkHat(true), mkHat(true)];
  const truck = B.pickup(); scene.add(truck.group); actor(truck.group);
  const rod = new THREE.Group(); { const r = mesh(new THREE.CylinderGeometry(0.012, 0.026, 2.8, 6), toonMat('#3a2a1a')); r.position.y = 1.4; rod.add(outline(r, 0.004)); rod.add(box(0.07, 0.09, 0.07, '#9a9a9a', 0.05, 0.35, 0, 0.004)); }
  const bobber = new THREE.Group(); { const a = outline(mesh(new THREE.SphereGeometry(0.06, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), toonMat('#e8322a')), 0.004); const b = outline(mesh(new THREE.SphereGeometry(0.06, 12, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), toonMat('#f4f0e8')), 0.004); bobber.add(a, b); }
  const trout = () => { const g = new THREE.Group(); const b = outline(mesh(new THREE.SphereGeometry(0.1, 14, 10), toonMat('#9aa88a')), 0.006); b.scale.set(0.55, 0.7, 2.0); g.add(b); const st = mesh(new THREE.SphereGeometry(0.101, 14, 10), toonMat('#e88a8a'), { cast: false }); st.scale.set(0.56, 0.18, 1.9); g.add(st); const tl = outline(mesh(new THREE.ConeGeometry(0.08, 0.14, 4), toonMat('#7a8a6a')), 0.005); tl.rotation.x = -Math.PI / 2; tl.scale.x = 0.3; tl.position.z = -0.24; g.add(tl); for (const s of [-1, 1]) { const e = mesh(new THREE.SphereGeometry(0.018, 8, 6), toonMat('#111'), { cast: false }); e.position.set(s * 0.05, 0.02, 0.15); g.add(e); } return g; };
  const bucket = new THREE.Group(); { bucket.add(outline(mesh(new THREE.CylinderGeometry(0.24, 0.19, 0.42, 16, 1, true), toonMat('#9aa0a8', { side: THREE.DoubleSide })), 0.008)).children.at(-1).position.y = 0.21; const bt = mesh(new THREE.CircleGeometry(0.19, 16), toonMat('#7a8088')); bt.rotation.x = -Math.PI / 2; bt.position.y = 0.02; bucket.add(bt); for (let i = 0; i < 3; i++) { const f = trout(); f.position.set(-0.06 + i * 0.07, 0.38, 0.02 * i); f.rotation.set(-1.2, i * 0.7, 0.3 * i); f.scale.setScalar(0.85); bucket.add(f); } }
  const fishHeld = trout();
  const branch = new THREE.Group(); { branch.add(B.beam(V(0, 0, 0), V(0, 1.5, 0), 0.035, '#5a4030', 0.006, true)); branch.add(B.beam(V(0, 1.0, 0), V(0.25, 1.4, 0.05), 0.016, '#5a4030', 0.004, true)); for (const [x, y] of [[0.26, 1.42], [0.02, 1.55], [-0.08, 1.35]]) { const l = mesh(K.blobGeo(0.11, 9 + x * 10, 1, 0.2), toonMat('#5e8a3a')); l.position.set(x, y, 0); branch.add(outline(l, 0.005)); } }
  const shoe = new THREE.Group(); { shoe.add(box(0.2, 0.15, 0.32, '#3a2a1e', 0, 0, 0, 0.008)); shoe.add(box(0.21, 0.04, 0.34, '#1e1612', 0, -0.07, 0, 0.005)); for (let i = 0; i < 3; i++) shoe.add(box(0.1, 0.012, 0.02, '#efe6d2', 0, 0.078, 0.02 + i * 0.05, 0)); }
  const hole = new THREE.Group(); { const d = mesh(new THREE.CircleGeometry(0.048, 16), toonMat('#120c08'), { cast: false }); hole.add(d); const ring = mesh(new THREE.RingGeometry(0.046, 0.068, 18), toonMat('#5a3a20'), { cast: false }); hole.add(ring); const toe = outline(mesh(new THREE.SphereGeometry(0.034, 12, 10), toonMat('#f0c8b0')), 0.004); toe.position.z = 0.012; toe.scale.z = 0.7; hole.add(toe); hole.userData.toe = toe; hole.position.set(0.015, -0.27, 0.188); hole.scale.setScalar(1.5); hole.visible = false; roy.legs[0].knee.add(hole); }
  const letters = [0, 1, 2].map((i) => { const tx = canvasTex(128, 80, (c, W, H) => { c.fillStyle = ['#f4ecd8', '#e8f0f8', '#f8e8e0'][i]; c.fillRect(0, 0, W, H); c.strokeStyle = '#8a7a6a'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, 0); c.lineTo(W / 2, H / 2); c.lineTo(W, 0); c.stroke(); c.fillStyle = '#c8322a'; c.fillRect(W - 26, 6, 18, 14); }); const m = outline(mesh(new THREE.PlaneGeometry(0.34, 0.21), toonMat('#ffffff', { map: tx, side: THREE.DoubleSide }), { cast: false }), 0.004); return m; });
  // a wet towel, draped over a round head: a striped cap with a ragged hem
  const towel = new THREE.Group(); {
    const tt = canvasTex(256, 256, (c, W, H) => { c.fillStyle = '#eef4f6'; c.fillRect(0, 0, W, H); c.fillStyle = '#4a86c8'; for (const y of [150, 196]) c.fillRect(0, y, W, 16); });
    const g = new THREE.SphereGeometry(0.47, 22, 10, 0, Math.PI * 2, 0, 1.25), P = g.attributes.position;
    for (let i = 0; i < P.count; i++) { const y = P.getY(i); if (y < 0.2) { const a = Math.atan2(P.getZ(i), P.getX(i)); P.setY(i, y - 0.05 * (1 + Math.sin(a * 5))); } }
    g.computeVertexNormals();
    const m = outline(mesh(g, toonMat('#ffffff', { map: tt, side: THREE.DoubleSide })), 0.008); m.scale.set(1.04, 0.92, 1.04); towel.add(m);
  }
  const ghost = new THREE.Group(); { const gm = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.55, depthWrite: false }); for (let i = 0; i < 6; i++) { const s = mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.18, 8), gm, { cast: false }); s.position.y = 0.12 + i * 0.3; ghost.add(s); } const tip = mesh(new THREE.ConeGeometry(0.07, 0.2, 8), gm, { cast: false }); tip.position.y = 1.95; ghost.add(tip); }
  const props = [hatFly, hatSeat, hatRack, ...hatsM, rod, bobber, bucket, fishHeld, branch, shoe, ...letters, towel, ghost];
  for (const p of props) { scene.add(p); p.visible = false; }
  const ropeGeo = new THREE.CylinderGeometry(1, 1, 1, 5); ropeGeo.translate(0, 0.5, 0);
  const ropeMat = new THREE.MeshBasicMaterial({ color: '#2a2a2a' });
  const ropes = Array.from({ length: 12 }, () => { const m = new THREE.Mesh(ropeGeo, ropeMat); m.visible = false; m.frustumCulled = false; scene.add(m); return m; });
  let nRope = 0;
  function line(a, b, r = 0.006) { const m = ropes[nRope++ % ropes.length]; m.visible = true; const d = b.clone().sub(a), L = d.length(); m.position.copy(a); m.quaternion.setFromUnitVectors(Yax, d.normalize()); m.scale.set(r, L, r); return m; }

  // ================================================================ PALETTES for the Blue Ridge layers (far to near), with their haze
  const RIDGE = {
    day: [['#b8cce4', '#a2bade', '#8ca8d4', '#7696c6', '#6284b6', '#4e70a0'], '#e4edf6', 0.42],
    cloudy: [['#9aa6b8', '#8894aa', '#76839a', '#65738a', '#55637a'], '#c8d0dc'],
    storm: [['#4e5670', '#454d66', '#3c445c', '#343c52', '#2c3448'], '#5e667c'],
    night: [['#1e2436', '#1a2030', '#161c2a', '#121824', '#0e1420'], '#262e44'],
    gold: [['#c8a8b8', '#b08aa8', '#987098', '#805a88', '#6a4a78'], '#ffd8b0'],
    dusk: [['#5e4e6e', '#524464', '#46385a', '#3a2e50', '#302646'], '#8a6a80'],
    yard: [['#6a6a80', '#5c5c74', '#4e4e68', '#42425c'], '#a88a80'],
  };
  const ridges = {};
  const paintRidge = (k, pal) => ridges[k].paint(...RIDGE[pal]);

  // ================================================================ the pond (1977, a stormy evening)
  const pd = G.pond;
  {
    K.ground(pd, { base: '#4a6a34', specks: ['#40602e', '#557a3a', '#3a582a', '#5e7e3c', '#46662e'], repeat: 170, seed: 4 });
    K.pond(pd, { x: 0, z: -10, r: 8.5, seed: 5 });
    ridges.pond = B.ridgeLayers(pd, { layers: [{ dist: 520, h: 70 }, { dist: 380, h: 58 }, { dist: 260, h: 44 }, { dist: 170, h: 32 }], arc: Math.PI * 2, base: -10, seed: 3 });
    B.stormDeck(pd, { seed: 3, y: 34, r0: 0, r1: 260, n: 70 });
    const trees = [];
    for (let i = 0; i < 170; i++) { const a = hash(i, 1) * Math.PI * 2, r = 15 + Math.sqrt(hash(i, 2)) * 60, x = Math.cos(a) * r, z = -10 + Math.sin(a) * r * 0.9; if (x > -8 && x < 12 && z > -4 && z < 9) continue; trees.push([x, z, 1.1 + hash(i, 3) * 0.9, hash(i, 4) > 0.45 ? 'round' : 'pine']); }
    for (let i = 0; i < 26; i++) trees.push([-14 + i * 1.3 + hash(i, 5) * 1.2, 10 + hash(i, 6) * 6, 1.2 + hash(i, 7) * 0.6, i % 3 ? 'round' : 'pine']);
    B.forest(pd, trees, { seed: 2 });
    const oak = B.bigTree(4, 1.0); oak.position.set(8.5, 0, 6.5); pd.add(oak);
    const bushMat = K.std('#ffffff', { vertexColors: true, flatShading: true });
    for (const [x, z, s, sd] of [[5.4, 3.4, 1.5, 3], [6.8, 2.6, 1.3, 4], [4.2, 4.4, 1.2, 5], [7.6, 4.2, 1.4, 6], [-4.6, 2.4, 1.1, 7], [-6.2, 3.6, 1.4, 8], [2.4, 5.6, 1.0, 9]]) { const b = mesh(K.bushGeo(sd, 0.8, '#3e6a2e'), bushMat); b.position.set(x, 0.45 * s, z); b.scale.setScalar(s); pd.add(outline(b, 0.012)); }
    WR.rocks(pd, [[-3.6, -2.6, 0.7, 0.5], [3.6, -2.4, 0.55], [-1.6, -2.2, 0.4], [9.5, -6, 1.0, 0.6], [-9.5, -8, 1.2, 0.5]], '#6a6a62', { seed: 4 });
    const log = B.beam(V(-3.4, 0.22, 1.2), V(-1.6, 0.22, 2.2), 0.22, '#6a4a32', 0.012, true); pd.add(log);
    pd.add(box(0.5, 0.3, 0.32, '#3a5a8a', -1.2, 0.15, 0.6, 0.008));
  }
  const POND = { roy: [0.6, -0.9], bucket: [1.6, -0.5] };

  // ================================================================ the ridge: an overlook on the Blue Ridge (day, cloud, storm, gold, dusk)
  const rg = G.ridge;
  const ridgeH = (x, z) => { const n = Math.sin(x * 0.07 + 1) * Math.sin(z * 0.09) + 0.5 * Math.sin(x * 0.17 + z * 0.13); if (z < -6) return -52 * smooth((-6 - z) / 12) - 10 * smooth((-18 - z) / 120) + n * 2.2 * smooth((-6 - z) / 8); if (z > 12) return (z - 12) * 0.32 + n; return n * 0.2 * smooth((Math.abs(x) - 14) / 6); };
  {
    B.terrain(rg, ridgeH, { size: 520, seg: 200 });
    K.patch(rg, 30, 10.4, (c, W, H) => { c.fillStyle = '#4a4a4e'; c.fillRect(0, 0, W, H); c.fillStyle = '#e8e4d8'; for (let i = 0; i < 7; i++) c.fillRect(70 + i * 140, H * 0.55, 6, H * 0.4); }, { x: 0, z: -0.2, y: 0.02, res: [1024, 356] });
    B.stoneWall(rg, Array.from({ length: 16 }, (_, i) => { const x = -15 + i * 2; return [x, -5.6 - 0.006 * x * x]; }));
    const ps = B.parkSign(); ps.position.set(-6.4, 0, 2.6); ps.rotation.y = 0.4; rg.add(ps);
    const bench = WR.bench('#5a4030'); bench.position.set(6.5, 0, -4.2); rg.add(bench);
    ridges.ridge = B.ridgeLayers(rg, { layers: [{ dist: 900, y0: 10, h: 80 }, { dist: 720, h: 60 }, { dist: 540, y0: -8, h: 44 }, { dist: 400, y0: -18, h: 34 }, { dist: 280, y0: -26, h: 24 }, { dist: 190, y0: -30, h: 18 }], arc: Math.PI * 1.5, base: -80, seed: 5 });
    rg.userData.fair = B.stormDeck(rg, { seed: 11, y: 64, r0: 330, r1: 760, n: 30, color: '#ffffff', belly: '#c4d0e2', size: [16, 38] });
    rg.userData.deck = B.stormDeck(rg, { seed: 7, y: 44, r0: 20, r1: 320, n: 60 });
    const trees = [];
    for (let i = 0; i < 200; i++) { const x = -90 + hash(i, 1) * 180, z = 13 + hash(i, 2) * 70; trees.push([x, z, 1.2 + hash(i, 3), hash(i, 4) > 0.5 ? 'round' : 'pine', ridgeH(x, z)]); }
    for (let i = 0; i < 60; i++) { const s = i % 2 ? 1 : -1, x = 16 + hash(i, 5) * 70, z = s > 0 ? 6 + hash(i, 6) * 7 : -4 - hash(i, 6) * 3; trees.push([x * (i % 4 < 2 ? 1 : -1), z, 1.2 + hash(i, 7) * 0.8, i % 3 ? 'round' : 'pine', ridgeH(x, z)]); }
    for (let i = 0; i < 260; i++) { const x = -160 + hash(i, 8) * 320, z = -22 - hash(i, 9) * 150; trees.push([x, z, 1.6 + hash(i, 10) * 1.2, hash(i, 11) > 0.4 ? 'round' : 'pine', ridgeH(x, z)]); }
    B.forest(rg, trees, { seed: 5 });
    WR.rocks(rg, [[-12, -5.2, 0.8, 0.5], [13, -5.4, 0.7], [17, -2, 1.0, 0.5], [-17, 1, 0.9]], '#7a766c', { seed: 6 });
  }
  const ROY_R = [0.6, -3.9];

  // ================================================================ the lookout tower (1942, a night storm on a summit)
  const tw = G.tower;
  const towerH = (x, z) => { const r = Math.hypot(x, z), n = Math.sin(x * 0.11) * Math.sin(z * 0.13) * 1.2; return r < 12 ? n * 0.12 * smooth((r - 7) / 5) : -(r - 12) * 0.55 - 26 * smooth((r - 24) / 80) + n; };
  const tower = B.lookout();
  {
    B.terrain(tw, towerH, { size: 480, seg: 180, grass: ['#3e5a30', '#46622e', '#36522a'], rock: '#5e5a54' });
    tw.add(tower);
    WR.rocks(tw, [[5, 4, 1.0, 0.6], [-6, 3, 1.3, 0.5], [7, -5, 1.1], [-4, -7, 0.9], [10, 1, 1.4, 0.5], [-9, -2, 1.0]], '#6a665e', { seed: 7 });
    const trees = [];
    for (let i = 0; i < 240; i++) { const a = hash(i, 1) * Math.PI * 2, r = 13 + Math.sqrt(hash(i, 2)) * 90, x = Math.cos(a) * r, z = Math.sin(a) * r; trees.push([x, z, 1.2 + hash(i, 3) * 0.9, hash(i, 4) > 0.6 ? 'round' : 'pine', towerH(x, z)]); }
    B.forest(tw, trees, { seed: 7 });
    ridges.tower = B.ridgeLayers(tw, { layers: [{ dist: 600, h: 40 }, { dist: 440, h: 30 }, { dist: 320, h: 18 }, { dist: 220, h: 4 }], arc: Math.PI * 2, base: -80, seed: 9 });
    B.stormDeck(tw, { seed: 9, y: 30, r0: 0, r1: 300, n: 70, color: '#22262e', belly: '#14161c' });
    const sg = F.sign(['LOOKOUT'], 1.2, 0.36, { bg: '#5a3a22', fg: '#f2e6c4', border: 0 }); sg.position.set(2.0, 1.6, 2.3); sg.rotation.y = 0.2; tw.add(sg); tw.add(box(0.1, 1.6, 0.1, '#5a3a22', 2.0, 0.8, 2.25, 0.005));
  }
  const TW = tower.userData;
  const twPt = (u) => { const S = TW.stairs, n = S.length - 1, f = clamp01(u) * n, i = Math.min(n - 1, Math.floor(f)); return S[i].clone().lerp(S[i + 1], f - i); };

  // ================================================================ Skyline Drive: the road on the mountainside, the stone wall, the drop (1969 storm, 1973 sun)
  const rd = G.road;
  const zr = (x) => 5 * Math.sin(x / 45), RTX = -24, RS = [-156.4, 0.6];
  const roadH = (x, z) => { const dz = z - zr(x), n = Math.sin(x * 0.09 + 2) * Math.sin(z * 0.07); if (dz < -6) return -46 * smooth((-6 - dz) / 9) - 12 * smooth((-15 - dz) / 140) + n * 3 * smooth((-15 - dz) / 10); if (dz > 5) return (dz - 5) * 0.55 + n * 1.5 * smooth((dz - 5) / 6); return 0; };
  const GAP = -38;
  const roadTree = B.bigTree(11, 1.15);
  {
    B.terrain(rd, roadH, { size: 640, seg: 300 });
    B.road(rd, (d) => V(d, 0, zr(d)), -300, 300);
    B.stoneWall(rd, Array.from({ length: 151 }, (_, i) => { const x = -300 + i * 4; return [x, zr(x) - 4.9]; }), { gaps: [[GAP, zr(GAP) - 4.9, 3.4]] });
    roadTree.position.set(RTX, 0, zr(RTX) + 6.6); rd.add(roadTree);
    const trees = [];
    for (let i = 0; i < 300; i++) { const x = -280 + hash(i, 1) * 560, dz = 7.5 + Math.pow(hash(i, 2), 1.5) * 80, z = zr(x) + dz; if (Math.abs(x + 12) < 5 && dz < 12) continue; trees.push([x, z, 1.2 + hash(i, 3), hash(i, 4) > 0.5 ? 'round' : 'pine', roadH(x, z)]); }
    for (let i = 0; i < 320; i++) { const x = -300 + hash(i, 5) * 600, dz = -18 - hash(i, 6) * 160, z = zr(x) + dz; trees.push([x, z, 1.6 + hash(i, 7) * 1.3, hash(i, 8) > 0.4 ? 'round' : 'pine', roadH(x, z)]); }
    B.forest(rd, trees, { seed: 11 });
    ridges.road = B.ridgeLayers(rd, { layers: [{ dist: 620, h: 46 }, { dist: 460, h: 38 }, { dist: 330, h: 28 }, { dist: 230, h: 14 }], arc: Math.PI * 1.3, base: -80, seed: 13 });
    rd.userData.deck = B.stormDeck(rd, { seed: 13, y: 46, r0: 0, r1: 330, n: 70 });
    const sg = F.sign(['SKYLINE DRIVE'], 2.6, 0.62, { bg: '#5a3a22', fg: '#f2e6c4', border: 12, borderColor: '#f2e6c4' }); sg.position.set(14, 1.7, zr(14) + 4.3); sg.rotation.y = -0.15; rd.add(sg);
    for (const s of [-1, 1]) rd.add(box(0.12, 1.5, 0.12, '#5a3a22', 14 + s * 1.0, 0.75, zr(14) + 4.25, 0.005));
    const ov = F.sign(['SCENIC OVERLOOK'], 2.4, 0.5, { bg: '#5a3a22', fg: '#f2e6c4', border: 10, borderColor: '#f2e6c4' }); ov.position.set(-26, 1.5, zr(-26) - 4.0); ov.rotation.y = Math.PI + 0.1; rd.add(ov);
    rd.add(box(0.12, 1.3, 0.12, '#5a3a22', -26, 0.65, zr(-26) - 3.95, 0.005));
  }
  const lane = (x, off = -1.6) => V(x, 0, zr(x) + off);
  const laneYaw = (x) => { const a = lane(x + 0.3), b = lane(x - 0.3); return Math.atan2(b.x - a.x, b.z - a.z); }; // driving toward -x

  // ================================================================ home (1970): the yard, the mailbox, the pole with its transformer
  const yd = G.yard;
  const pole = B.powerPole({ h: 6.8 });
  {
    K.ground(yd, { base: '#5e8a3a', specks: ['#557e34', '#6a9440', '#4e7430', '#78a048', '#5a8238'], repeat: 160, seed: 6 });
    B.road(yd, (d) => V(d, 0, 11.4), -160, 160, { w: 7 });
    const conc = (c, W, H) => { c.fillStyle = '#c8c4b8'; c.fillRect(0, 0, W, H); c.fillStyle = 'rgba(80,70,60,0.25)'; for (let i = 0; i < 40; i++) c.fillRect(i * (W / 40), 0, 2, H); };
    K.patch(yd, 320, 1.8, conc, { x: 0, z: 7.4, y: 0.015, res: [2048, 16] });
    K.patch(yd, 1.4, 9, conc, { x: -1, z: 2.2, y: 0.014, res: [32, 256] });
    K.patch(yd, 3.4, 15, conc, { x: 7.6, z: 3.4, y: 0.014, res: [64, 256] });
    const hs = F.usHouse(); hs.position.set(-1, 0, -5.2); yd.add(hs);
    B.picket(yd, [[-12, 6.5], [-1.9, 6.5]]); B.picket(yd, [[-0.1, 6.5], [5.7, 6.5]]);
    const mb = B.mailbox('SULLIVAN'); mb.position.set(3.0, 0, 7.0); yd.add(mb);
    pole.position.set(6.4, 0, 7.6); yd.add(pole);
    // wires: along the street and down to the house
    const wm = toonMat('#1e1e1e');
    const sag = (a, b, n = 8, d = 0.5) => { for (let i = 0; i < n; i++) { const u0 = i / n, u1 = (i + 1) / n, p0 = a.clone().lerp(b, u0), p1 = a.clone().lerp(b, u1); p0.y -= d * Math.sin(Math.PI * u0); p1.y -= d * Math.sin(Math.PI * u1); yd.add(B.beam(p0, p1, 0.012, wm, 0, true)); } };
    for (const I of pole.userData.ins) { const p = I.clone().add(pole.position); sag(p, p.clone().add(V(-40, 0, 0)), 12, 1.0); sag(p, p.clone().add(V(40, 0, 0)), 12, 1.0); }
    sag(V(6.4, 7.0, 7.95), V(2.2, 4.2, -2.2), 8, 0.4);
    for (const x of [-34, 46]) { const pp = B.powerPole({ h: 6.8 }); pp.position.set(x, 0, 7.6); yd.add(pp); }
    const flowers = []; for (let i = 0; i < 26; i++) flowers.push([-4.6 + i * 0.36, -1.8 + hash(i, 1) * 0.4]);
    const fm = mesh(new THREE.IcosahedronGeometry(0.16, 0), toonMat('#ffffff'));
    flowers.forEach(([x, z], i) => { const f = fm.clone(); f.material = toonMat(['#e8443a', '#f2c030', '#f4f0e8', '#c84a8a'][i % 4]); f.position.set(x, 0.3, z); yd.add(f); const st = box(0.03, 0.3, 0.03, '#3a6a2a', x, 0.15, z, 0); yd.add(st); });
    const bushMat = K.std('#ffffff', { vertexColors: true, flatShading: true });
    for (const [x, z, s, sd] of [[-5.6, -1.6, 1.1, 2], [3.4, -1.7, 1.0, 3], [-9, 2, 1.3, 4], [11, 0, 1.4, 5]]) { const b = mesh(K.bushGeo(sd, 0.8, '#3e6a2e'), bushMat); b.position.set(x, 0.45 * s, z); b.scale.setScalar(s); yd.add(outline(b, 0.012)); }
    for (const [x, z, s] of [[-9, -9, 1.1], [10, -10, 1.0], [-14, 3, 0.9]]) { const o = B.bigTree(Math.round(x + z) + 40, s); o.position.set(x, 0, z); yd.add(o); }
    for (const x of [-16, 0, 16]) { const h2 = F.usHouse(); h2.position.set(x + 4, 0, 24); h2.rotation.y = Math.PI; yd.add(h2); }
    const trees = []; for (let i = 0; i < 120; i++) { const x = -120 + hash(i, 1) * 240, z = -16 - hash(i, 2) * 60; trees.push([x, z, 1.3 + hash(i, 3), hash(i, 4) > 0.4 ? 'round' : 'pine']); }
    B.forest(yd, trees, { seed: 17 });
    ridges.yard = B.ridgeLayers(yd, { layers: [{ dist: 500, h: 60 }, { dist: 360, h: 44 }, { dist: 250, h: 30 }, { dist: 170, h: 18 }], arc: Math.PI * 2, base: -10, seed: 17 });
    B.stormDeck(yd, { seed: 17, y: 40, r0: 0, r1: 300, n: 60, color: '#4a4c58', belly: '#2e3038' });
  }
  const TRANSF = () => W3('yard', 6.4, pole.userData.transformer.y, 7.6 + pole.userData.transformer.z);

  // ================================================================ the ranger station (1972)
  const cb = G.cabin;
  const st = B.station(); cb.add(st);
  const STU = st.userData;
  hatRack.position.set(-3.6, 2.05, -2.2); hatRack.rotation.set(0.1, 0.5, 0.05); cb.add(hatRack); hatRack.visible = true;
  const radioTop = () => { st.updateMatrixWorld(true); return STU.radio.localToWorld(STU.antLocal.clone()); };

  // ================================================================ the museum
  const ms = G.museum;
  const mcase = B.museumCase();
  {
    const fl = mesh(new THREE.PlaneGeometry(40, 40), K.std('#2a2430', { roughness: 0.35, metalness: 0.1 }), { cast: false }); fl.rotation.x = -Math.PI / 2; ms.add(fl);
    const wallT = canvasTex(256, 256, (c, W, H) => { c.fillStyle = '#3a2838'; c.fillRect(0, 0, W, H); c.fillStyle = 'rgba(255,255,255,0.04)'; for (let i = 0; i < 16; i++) c.fillRect(i * 16, 0, 8, H); }, { repeat: [6, 1] });
    const back = mesh(new THREE.PlaneGeometry(30, 7), toonMat('#ffffff', { map: wallT }), { cast: false }); back.position.set(0, 3.5, -6); ms.add(back);
    for (const s of [-1, 1]) { const w = mesh(new THREE.PlaneGeometry(20, 7), toonMat('#ffffff', { map: wallT }), { cast: false }); w.position.set(s * 9, 3.5, 2); w.rotation.y = -s * Math.PI / 2; ms.add(w); }
    ms.add(box(30, 1.0, 0.1, '#2a1e28', 0, 0.5, -5.95, 0.008));
    for (const [x, kind, sd, w, h] of [[-5.2, 'land', 3, 1.8, 1.2], [5.2, 'sea', 5, 1.8, 1.2], [-8.9, 'portrait', 7, 1.1, 1.4]]) { const p = P.painting(kind, sd, w, h); if (x === -8.9) { p.position.set(-8.9, 2.4, -2); p.rotation.y = Math.PI / 2; } else p.position.set(x, 2.5, -5.92); ms.add(p); }
    mcase.position.set(0, 0, -2.4); ms.add(mcase);
    for (const [i, h] of hatsM.entries()) { h.position.copy(mcase.userData.stands[i]).add(V(0, -0.2, -2.4)); h.rotation.set(0.05, i ? -0.5 : 0.4, i ? 0.06 : -0.04); ms.add(h); h.visible = true; }
    for (const x of [-1.9, 1.9]) { ms.add(B.beam(V(x, 0, -0.6), V(x, 1.0, -0.6), 0.04, '#c8a040', 0.005, true)); const k = outline(mesh(new THREE.SphereGeometry(0.07, 10, 8), toonMat('#c8a040')), 0.005); k.position.set(x, 1.05, -0.6); ms.add(k); }
    for (let i = 0; i < 10; i++) { const u0 = i / 10, u1 = (i + 1) / 10, y = (u) => 0.95 - 0.25 * Math.sin(Math.PI * u); ms.add(B.beam(V(-1.9 + 3.8 * u0, y(u0), -0.6), V(-1.9 + 3.8 * u1, y(u1), -0.6), 0.03, '#a82a3a', 0.004, true)); }
    const coneM = new THREE.MeshBasicMaterial({ color: '#fff0d0', transparent: true, opacity: 0.08, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
    for (const x of [-0.62, 0.62]) { const cn = mesh(new THREE.ConeGeometry(0.9, 5.2, 24, 1, true), coneM, { cast: false }); cn.position.set(x, 4.0, -2.4); ms.add(cn); ms.add(box(0.22, 0.2, 0.22, '#1e1e22', x, 6.55, -2.4, 0.005)); }
    const ce = mesh(new THREE.PlaneGeometry(30, 20), toonMat('#141016'), { cast: false }); ce.rotation.x = Math.PI / 2; ce.position.y = 6.7; ms.add(ce);
  }

  // ================================================================ the odds: a crowd of 15 000 seen from above
  const od = G.odds;
  {
    const pave = canvasTex(256, 256, (c, W, H) => { c.fillStyle = '#b8b4a8'; c.fillRect(0, 0, W, H); c.strokeStyle = 'rgba(90,80,70,0.3)'; c.lineWidth = 3; for (let i = 0; i <= 8; i++) { c.beginPath(); c.moveTo(i * 32, 0); c.lineTo(i * 32, H); c.stroke(); c.beginPath(); c.moveTo(0, i * 32); c.lineTo(W, i * 32); c.stroke(); } }, { repeat: [80, 80] });
    const g = mesh(new THREE.PlaneGeometry(600, 600), toonMat('#ffffff', { map: pave }), { cast: false }); g.rotation.x = -Math.PI / 2; od.add(g);
    const NX = 125, NZ = 120, SP = 1.15, cols = ['#e8553d', '#2fa86a', '#f2b630', '#2f6fe0', '#7a5ad8', '#2fb8d8', '#c84a8a', '#e8e0d0', '#8ac83a', '#f28a30', '#4a4a5a'];
    const bodyG = new THREE.CylinderGeometry(0.2, 0.27, 0.78, 6); bodyG.translate(0, 0.62, 0);
    const headG = new THREE.IcosahedronGeometry(0.27, 1); headG.translate(0, 1.32, 0);
    const bodies = new THREE.InstancedMesh(bodyG, toonMat('#ffffff'), NX * NZ), heads = new THREE.InstancedMesh(headG, toonMat(SK), NX * NZ);
    const o = new THREE.Object3D(), col = new THREE.Color(); let n = 0;
    for (let i = 0; i < NX; i++) for (let j = 0; j < NZ; j++) {
      const x = (i - (NX - 1) / 2) * SP + (hash(i * 131 + j, 1) - 0.5) * 0.5, z = (j - (NZ - 1) / 2) * SP + (hash(i * 131 + j, 2) - 0.5) * 0.5;
      if (Math.hypot(x, z) < 2.6) continue;
      o.position.set(x, 0, z); o.rotation.y = hash(i, j) * 6.28; o.scale.setScalar(0.9 + hash(j, i) * 0.25); o.updateMatrix();
      bodies.setMatrixAt(n, o.matrix); heads.setMatrixAt(n, o.matrix); bodies.setColorAt(n, col.set(cols[Math.floor(hash(i * 7 + j, 3) * cols.length)])); n++;
    }
    bodies.count = n; heads.count = n; bodies.frustumCulled = false; heads.frustumCulled = false; od.add(bodies, heads);
    const spotM = new THREE.MeshBasicMaterial({ color: '#fff6d8', transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
    const spot = mesh(new THREE.ConeGeometry(1.6, 40, 28, 1, true), spotM, { cast: false }); spot.position.set(0, 20, 0); od.add(spot); od.userData.spot = spotM;
    const pool = mesh(new THREE.CircleGeometry(1.6, 28), new THREE.MeshBasicMaterial({ color: '#fff6d8', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }), { cast: false }); pool.rotation.x = -Math.PI / 2; pool.position.y = 0.03; od.add(pool); od.userData.pool = pool.material;
  }

  // ---------------------------------------------------------------- helpers: people, props
  function guy(c, t, set, x, z, o = {}) {
    show(c.root);
    c.root.position.set(O[set].x + x, (o.y || 0) + O[set].y, O[set].z + z);
    c.root.rotation.set(0, o.face ? yawTo(x, z, o.face[0], o.face[1]) : (o.yaw || 0), 0);
    c.root.scale.setScalar(o.size || c.root.userData.s0 || 1);
    const ps = o.pose || 'idle';
    c.applyPose(o.from || ps, ps, o.k ?? 1, t, { talk: o.talk || 0, walk: o.walk || 0, run: o.run || 0, flail: o.flail || 0 });
    if (ps === 'wave') c.arms[0].el.rotation.z = Math.sin(t * 11) * 0.45;
    if (o.headPitch) c.head.rotation.x += o.headPitch;
    if (o.headYaw) c.head.rotation.y += o.headYaw;
    if (o.headRoll) c.head.rotation.z += o.headRoll;
    if (o.lean) c.torso.rotation.x += o.lean;
    if (o.sit) sitDown(c, o.sit);
    if (o.kneel) kneel(c, o.kneel);
    const blink = o.expr === 'happy' || o.expr === 'dizzy' ? 0 : (o.blink ?? blinkAt(t + c.seed * 1.7));
    const look = o.look || [0, 0], mouth = o.mouth || 0, brows = o.brows ?? true, soot = o.soot || 0;
    const key = `${o.expr}|${mouth.toFixed(2)}|${blink.toFixed(2)}|${look[0].toFixed(2)},${look[1].toFixed(2)}|${brows}|${soot.toFixed(1)}`;
    if (c._fk !== key) { c.drawFace({ expr: o.expr || 'neutral', mouth, blink, look, brows, soot }); c._fk = key; }
    if (c.hatG) c.hatG.visible = o.hat ?? true;
    if (c.spikes) c.spikes.visible = !!o.spikes;
    c.xray(!!o.xray);
    return c;
  }
  function sitDown(c, k) { c.root.position.y -= 0.14 * k; for (const L of c.legs) { L.pivot.rotation.x = -1.5 * k; L.knee.rotation.x = 1.5 * k; } }
  function kneel(c, k) { c.root.position.y -= 0.27 * k; for (const L of c.legs) { L.pivot.rotation.x = 0.05 * k; L.knee.rotation.x = 1.55 * k; } }
  const _q = new THREE.Quaternion();
  function reach(c, side, target) {
    const a = c.arms.find((x) => x.side === side);
    c.root.updateMatrixWorld(true);
    const S = a.sh.getWorldPosition(new THREE.Vector3()), d = target.clone().sub(S);
    c.torso.getWorldQuaternion(_q); d.applyQuaternion(_q.invert());
    const sc = c.root.scale.x, D = Math.min(0.63, d.length() / sc); d.normalize();
    const rz = Math.asin(THREE.MathUtils.clamp(d.x, -1, 1)), cz = Math.cos(rz);
    let rx = Math.atan2(-d.z / cz, -d.y / cz);
    const cosB = THREE.MathUtils.clamp((0.09 + 0.1089 - D * D) / (2 * 0.3 * 0.33), -1, 1), bend = Math.PI - Math.acos(cosB);
    rx += Math.asin(THREE.MathUtils.clamp((0.33 * Math.sin(bend)) / Math.max(D, 0.05), -1, 1));
    a.sh.rotation.set(rx, 0, rz); a.el.rotation.set(-bend, 0, 0);
  }
  const hands = (c) => { c.root.updateMatrixWorld(true); return c.arms.map((a) => a.grip.getWorldPosition(new THREE.Vector3())); };
  const hand = (c, side) => { c.root.updateMatrixWorld(true); return c.arms.find((a) => a.side === side).grip.getWorldPosition(new THREE.Vector3()); };
  const mid = (c) => { const [a, b] = hands(c); return a.add(b).multiplyScalar(0.5); };
  const fwd = (o) => V(Math.sin(o.rotation.y), 0, Math.cos(o.rotation.y));
  const headW = (c) => { c.root.updateMatrixWorld(true); return c.head.getWorldPosition(V(0, 0, 0)); };
  const headUp = (c, x, y, z) => { c.root.updateMatrixWorld(true); return c.head.localToWorld(V(x, y, z)); };
  const place = (p, pos, yaw = 0, o = {}) => { p.visible = true; p.position.copy(pos); p.rotation.set(o.rx || 0, yaw + (o.ry || 0), o.rz || 0); if (o.s) p.scale.setScalar(o.s); return p; };
  const shoulder = (c, side) => { c.root.updateMatrixWorld(true); return c.arms.find((a) => a.side === side).sh.getWorldPosition(V(0, 0, 0)); };
  // Roy's hair: the spikes' tips (fire sits there)
  const tips = () => { roy.root.updateMatrixWorld(true); return roy.spikes.children.filter((_, i) => i < 7 || i % 3 === 0).map((sp) => sp.localToWorld(V(0, 0.27, 0))); };
  function hairFire(t, k, o = {}) { if (k <= 0.02) return; tips().forEach((p, i) => fire(p, (o.size || 0.17) * (0.8 + 0.3 * hash(i, 3)), t, i + 1, k, { light: i === 0, glow: i % 3 === 0, smoke: i % 2 === 0, I: 4, n: 3 })); }
  function hairSmoke(t, k = 1) { const p = headUp(roy, 0, 0.5, 0); puffAt(smokeL, p, t, { n: 5, rate: 0.8, rise: 1.6, s: 0.22 * k, spread: 0.3, seed: 5 }); }
  function brain(t) { for (let i = 0; i < 3; i++) { const a = t * 4 + (i * Math.PI * 2) / 3; spr('star', headUp(roy, Math.cos(a) * 0.5, 0.55 + 0.05 * Math.sin(a * 2), Math.sin(a) * 0.5), 0.15, { rot: t * 3 }); } }
  // the hat that flies off: up, spinning, and (at land) back down onto the head
  function hatArc(t, t0, head, { up = 9, side = [0.8, 0.3], land = null } = {}) {
    if (land !== null) { if (t < land - 0.5 || t >= land) return false; const k = (land - t) / 0.5; place(hatFly, head.clone().add(V(0, 0.02 + 6 * k * k, 0)), k * 6, { rz: 0.3 * k }); return true; }
    const s = t - t0;
    if (s < 0 || s > 1.6) return false;
    place(hatFly, head.clone().add(V(side[0] * s, up * s - 2.9 * s * s, side[1] * s)), s * 9, { rx: s * 3, rz: s * 2 });
    return true;
  }
  // the truck, with the wheels turning by the distance driven
  function truckAt(pos, yaw, { dist = 0, speed = 0, t = 0, roll = 0, pitch = 0 } = {}) {
    show(truck.group); truck.group.position.copy(pos); truck.group.rotation.set(pitch, yaw, roll, 'YXZ');
    const b = Math.min(1, speed / 4); truck.body.position.y = 0.025 * Math.sin(t * 13) * b; truck.body.rotation.z = 0.012 * Math.sin(t * 7.3) * b;
    for (const w of truck.wheels) w.rotation.x = dist / 0.5;
    truck.group.updateMatrixWorld(true);
  }
  const TL = (x, y, z) => truck.group.localToWorld(V(x, y, z));
  // Roy at the wheel
  function drive(c, o = {}) {
    guy(roy, c.t, 'road', 0, 0, { pose: 'hold', sit: 1, hat: false, ...o });
    roy.root.position.copy(TL(0.5, 1.75 - 0.414 - 0.02, -0.12)); roy.root.rotation.y = truck.group.rotation.y + (o.turn || 0); roy.root.scale.setScalar(0.9);
    if (o.slump) { roy.torso.rotation.z += 0.25 * o.slump; roy.head.rotation.z += 0.3 * o.slump; }
    reach(roy, -1, TL(0.5 - 0.18, 2.34, 0.55));
    if (o.elbow) reach(roy, 1, TL(1.24, 2.26, 0.15 + 0.05 * Math.sin(c.t * 3))); else reach(roy, 1, TL(0.5 + 0.18, 2.34, 0.55));
    place(hatSeat, TL(-0.35, 1.78, -0.05), truck.group.rotation.y, { rz: 0.1 });
  }
  // walking along a straight line between two points at a given speed (for people strolling)
  const walkPos = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];

  // ---------------------------------------------------------------- sets
  const sunOn = (v) => { sunDisk.visible = v; };
  const skyC = (a, b, c) => () => { sky.visible = true; sky.setColors(a, b, c); sunOn(false); keepLights(); };
  const indoor = () => { sky.visible = false; sunOn(false); keepLights(); };
  const withRidge = (k, pal, base) => () => { paintRidge(k, pal); rg.userData.deck.visible = pal === 'storm' || pal === 'dusk' || pal === 'cloudy'; rg.userData.fair.visible = pal === 'day' || pal === 'gold'; base(); };
  const pondEnv = { fog: ['#3c4558', 30, 240], hemi: ['#9aa8c8', '#2a3020', 0.95], sun: ['#c8d0ff', 1.2, [-6, 10, 8]], fill: ['#8a9ac0', 0.6, [6, 4, -12]], rim: ['#b8c8ff', 1.0, [-8, 6, -14]], exposure: 1.12, sat: 0.98, warm: 0.92, vig: 0.5, bloom: 0.6 };
  const ridgeDay = { fog: ['#dce6f2', 90, 900], hemi: ['#f2f6ff', '#6a7a4a', 1.15], sun: ['#fff4e0', 2.6, [10, 12, 10]], fill: ['#dce8ff', 0.8, [-8, 6, 14]], rim: ['#fff0d8', 0.7, [-10, 8, -14]], exposure: 1.03, sat: 1.12, warm: 1.02, vig: 0.26 };
  const sets = {
    pond: { group: pd, env: { ...pondEnv, exposure: 1.2, hemi: ['#a8b4d4', '#2a3020', 1.1] }, apply: withRidge('pond', 'storm', skyC('#10141e', '#262e40', '#4a5266')) },
    pondDark: { group: pd, env: { ...pondEnv, fog: ['#262e3e', 20, 200], hemi: ['#7a88b0', '#1a2018', 0.8], exposure: 1.14, vig: 0.58 }, apply: withRidge('pond', 'storm', skyC('#0a0e16', '#1a2030', '#343c50')) },
    ridge: { group: rg, env: ridgeDay, apply: withRidge('ridge', 'day', skyC('#3a78d0', '#9cc4ec', '#eef2f4')) },
    ridgeCloud: { group: rg, env: { ...ridgeDay, fog: ['#c8d0dc', 60, 700], hemi: ['#e8ecf4', '#5a6448', 1.05], sun: ['#e8eef8', 1.4, [-6, 14, 8]], sat: 0.95, warm: 0.95, vig: 0.34 }, apply: withRidge('ridge', 'cloudy', skyC('#7a8aa4', '#a8b4c6', '#d0d6de')) },
    ridgeStorm: { group: rg, env: { ...pondEnv, fog: ['#3e4658', 30, 400] }, apply: withRidge('ridge', 'storm', skyC('#141a26', '#2a3244', '#4e566a')) },
    ridgeGold: { group: rg, env: { fog: ['#e8b8a0', 80, 900], hemi: ['#ffe0c8', '#6a5050', 1.1], sun: ['#ffb070', 2.8, [-10, 4, -14]], fill: ['#a8b0f0', 0.6, [8, 5, 14]], rim: ['#ffc080', 1.4, [-14, 5, -12]], exposure: 1.05, sat: 1.15, warm: 1.12, vig: 0.34, bloom: 0.6 }, apply: withRidge('ridge', 'gold', () => { skyC('#3a3a8a', '#e08a90', '#ffd08a')(); sunOn(true); }) },
    ridgeDusk: { group: rg, env: { fog: ['#4a3a54', 50, 600], hemi: ['#c8b0d8', '#2a2030', 0.95], sun: ['#ff9a6a', 1.5, [-10, 4, -14]], fill: ['#8a9ad8', 0.6, [8, 5, 14]], rim: ['#ffb080', 1.2, [-12, 5, -12]], exposure: 1.1, sat: 1.1, warm: 1.06, vig: 0.45, bloom: 0.65 }, apply: withRidge('ridge', 'dusk', skyC('#1a1430', '#4a3458', '#c87a6a')) },
    tower: { group: tw, env: { fog: ['#141a2a', 25, 260], hemi: ['#6a7aa8', '#1a1c24', 0.72], sun: ['#a8b8ff', 0.9, [-6, 12, 8]], fill: ['#5a6a98', 0.5, [6, 4, 12]], rim: ['#8aa0ff', 1.0, [-8, 6, -14]], exposure: 1.18, sat: 1.0, warm: 0.88, vig: 0.55, bloom: 0.75 }, apply: withRidge('tower', 'night', skyC('#05070e', '#0e1424', '#1c2436')) },
    road69: { group: rd, env: { fog: ['#5a6272', 60, 700], hemi: ['#b8c0d4', '#3a4030', 1.0], sun: ['#d8dce8', 1.3, [-6, 12, 10]], fill: ['#a8b4c8', 0.6, [8, 5, 14]], rim: ['#c8d0e8', 0.8, [-10, 8, -14]], exposure: 1.08, sat: 0.98, warm: 0.94, vig: 0.42, bloom: 0.5 }, apply: withRidge('road', 'storm', () => { skyC('#2a303e', '#4a5264', '#7a8294')(); rd.userData.deck.visible = true; }) },
    road73: { group: rd, env: { fog: ['#dce6f2', 90, 900], hemi: ['#f2f6ff', '#6a7a4a', 1.15], sun: ['#fff4e0', 2.6, [10, 12, 10]], fill: ['#dce8ff', 0.8, [-8, 6, 14]], rim: ['#fff0d8', 0.7, [-10, 8, -14]], exposure: 1.03, sat: 1.12, warm: 1.02, vig: 0.26 }, apply: withRidge('road', 'day', () => { skyC('#3a78d0', '#9cc4ec', '#eef2f4')(); rd.userData.deck.visible = false; }) },
    yard: { group: yd, env: { fog: ['#5a5a6a', 40, 320], hemi: ['#c0c4d8', '#3a4030', 0.95], sun: ['#ffc890', 1.5, [-14, 5, 12]], fill: ['#8a9ad0', 0.6, [8, 5, 14]], rim: ['#ffb070', 1.0, [14, 6, -10]], exposure: 1.08, sat: 1.05, warm: 1.02, vig: 0.42, bloom: 0.55 }, apply: withRidge('yard', 'yard', skyC('#1a2030', '#3a4458', '#c89a70')) },
    cabin: { group: cb, env: { fog: ['#2a2018', 14, 40], bg: '#1a1410', hemi: ['#ffe0c0', '#4a3424', 0.8], sun: ['#ffd8a0', 0.9, [-4, 8, 6]], fill: ['#ffc880', 0.75, [3, 3, 6]], rim: ['#a8c0ff', 0.6, [2, 4, -6]], exposure: 1.12, sat: 1.08, warm: 1.1, vig: 0.5, bloom: 0.5, shadows: false }, apply: indoor },
    museum: { group: ms, env: { fog: ['#120e14', 12, 40], bg: '#0e0a10', hemi: ['#d8c8e0', '#2a2028', 0.55], sun: ['#fff0d8', 1.8, [1, 10, 3]], fill: ['#ffd8a0', 0.5, [-3, 3, 6]], rim: ['#a8c0ff', 0.7, [-2, 4, -6]], exposure: 1.1, sat: 1.05, warm: 1.06, vig: 0.6, bloom: 0.6 }, apply: indoor },
    odds: { group: od, env: { fog: ['#6a7080', 120, 700], hemi: ['#d0d4e0', '#5a5650', 1.05], sun: ['#e8eaf2', 1.4, [-6, 14, 8]], fill: ['#c0c8d8', 0.6, [8, 5, 14]], rim: ['#ffffff', 0.5, [-8, 6, -12]], exposure: 1.06, sat: 1.02, warm: 0.96, vig: 0.45 }, apply: skyC('#2a303e', '#5a6272', '#8a92a2') },
  };

  // ---------------------------------------------------------------- shots
  const RP = (x = 0, z = 0) => [POND.roy[0] + x, POND.roy[1] + z];
  const pondCloud = (c, o = {}) => cloudAt(W3('pond', o.x ?? 0.6, o.y ?? 17, o.z ?? 9), { face: o.face || W3('pond', 0.6, 2, -6), expr: o.expr || 'grin', look: o.look || [0, 0.4], s: o.s ?? 1.3, t: c.t });
  // Roy at the pond: fishing, then struck (t0), smoking, burning (fire from tf)
  function royPond(c, { t0 = T.rayo, tf = T.prende, out = 1e9, hatBack = null, ...o } = {}) {
    const z = strike(c, t0, { flash: o.flash ?? 0.55 });
    const s = z.s, hit = s >= 0, fireK = sstep(tf, tf + 0.25, c.t) * (hatBack ? 1 - sstep(hatBack - 0.05, hatBack, c.t) : 1) * (c.t < out ? 1 : 0);
    const [x, zz] = RP();
    const pre = !hit;
    guy(roy, c.t, 'pond', x, zz, { yaw: o.yaw ?? Math.PI - 0.35, pose: pre ? (o.prePose || 'hold') : s < 0.5 ? 'tpose' : (o.pose || 'stiff'), flail: s > 0.08 && s < 0.5 ? 1 : 0,
      expr: pre ? (o.preExpr || 'shock') : s < 1.2 ? 'dizzy' : (o.expr || 'bored'), look: pre ? [0, 0.7] : o.look || [0, 0], mouth: pre ? 0.5 : o.mouth ?? 0.1,
      hat: pre || (hatBack !== null && c.t >= hatBack), spikes: hit, xray: z.x, soot: hit ? 1 : 0, brows: true, headPitch: pre ? -0.25 : 0, lean: hit && s < 0.4 ? -0.12 : 0, ...o.g });
    if (hit && s < 0.12) roy.root.position.y += 0.18 * Math.sin((s / 0.12) * Math.PI);
    if (!pre && s < 0.5) roy.root.position.x += 0.02 * Math.sin(c.t * 90);
    return { z, fireK };
  }
  function rodIn(c, k = 1) { const h = hand(roy, -1), f = fwd(roy.root), rt = V(-f.z, 0, f.x); const tip = h.clone().addScaledVector(f, 1.5).addScaledVector(rt, -1.1).add(V(0, 1.6, 0)); place(rod, h, 0); rod.quaternion.setFromUnitVectors(Yax, tip.clone().sub(h).normalize()); const bob = h.clone().addScaledVector(f, 2.6).addScaledVector(rt, -1.8); bob.y = 0.06 + 0.02 * Math.sin(c.t * 3); place(bobber, bob, 0); line(tip, bob, 0.004); }
  const shots = {
    // 0.00-0.95 "¡Te cae un": low across the bank: a black cloud with a grin hangs over you; its leader crackles down, hunting
    hook: {
      set: 'pond', dof: 0, hand: 0.02, cap: 0.9,
      cam: (c) => ({ pos: at('pond', lerp(-3.0, -2.7, c.u), lerp(0.55, 0.65, c.u), lerp(-8.6, -8.0, c.u)), look: at('pond', 0.3, lerp(4.2, 4.0, c.u), 0.2), fov: 60 }),
      act(c) {
        const base = pondCloud(c, { expr: 'grin', x: 0.5, y: 6.6, z: 0.4, s: 0.72, look: [0.2, 0.6] });
        royPond(c);
        const H = headUp(roy, 0, 0.62, 0);
        bolt(base, H, { seed: 3 + Math.floor(c.t * 10), prog: 0.3 + 0.62 * sstep(0, T.rayo, c.t), r: 0.05, br: 6, brLen: 1.4, halo: 5 });
        lightning(0.3 + 0.25 * Math.abs(Math.sin(c.t * 37))); light(base.clone().add(V(0, -1, -1)), '#9ac0ff', 8, 12, 1.2);
        spr('sweat', headUp(roy, -0.45, 0.35, 0.2), 0.16);
        rodIn(c); place(bucket, W3('pond', POND.bucket[0], 0, POND.bucket[1]), 0.4);
        rain({ op: 0.4 });
      },
    },
    // 0.95-1.59 "rayo!": cut in on the strike: flash, x-ray, the hat flies off
    hookb: {
      set: 'pond', dof: 0, hand: 0.02, cap: 0.88,
      cam: (c) => ({ pos: at('pond', lerp(-1.3, -1.45, c.u), lerp(1.05, 1.0, c.u), lerp(-4.4, -4.7, c.u)), look: at('pond', 0.45, 2.3, -0.9), fov: 54 }),
      act(c) {
        const base = pondCloud(c, { expr: 'shock', x: 0.5, y: 6.6, z: 0.4, s: 0.72 });
        const { z } = royPond(c);
        const H = headUp(roy, 0, 0.62, 0);
        if (z.s < 0.45) { bolt(base, H, { seed: 7, r: 0.11 * (1 - z.s), br: 5, halo: 5 }); if (!z.x) light(H, '#cfe0ff', 24 * z.k, 14, 1.2); sparks(c.t, T.rayo, H, { n: 20, spd: 5, seed: 3 }); }
        hatArc(c.t, T.rayo, headUp(roy, 0, 0, 0), { up: 12, side: [1.4, -0.6] });
        if (z.s > 0.1) hairSmoke(c.t, 1);
        rodIn(c); place(bucket, W3('pond', POND.bucket[0], 0, POND.bucket[1]), 0.4);
        rain({ op: 0.4 });
      },
    },
    // 1.59-3.10 "Se te prende el pelo...": close on your head; the hair stands on end, smoking... and catches fire
    hook2: {
      set: 'pond', dof: 0.0016, hand: 0.015, cap: 0.84,
      cam: (c) => { const H = headW(roy), a = lerp(-0.62, -0.36, c.u); return { pos: H.clone().add(V(Math.sin(a) * 2.9, lerp(0.2, 0.05, c.u), -Math.cos(a) * 2.9)).toArray(), look: H.clone().add(V(0, -0.12, 0)).toArray(), fov: 46 }; },
      focus: () => headW(roy),
      act(c) {
        pondCloud(c, { x: 0.5, y: 6.6, z: 0.4, s: 0.72 });
        const { fireK } = royPond(c, { expr: c.t < T.prende + 0.1 ? 'dizzy' : 'shock', look: [0, 0.8], mouth: 0.6, g: { headPitch: 0.05 } });
        hairSmoke(c.t, 1.2); hairFire(c.t, fireK);
        if (c.t > T.prende + 0.15) spr('excl', headUp(roy, 0.55, 0.65, 0.1), 0.2);
        rodIn(c); rain({ op: 0.35 });
      },
    },
    // 3.10-5.35 "y es el séptimo de tu vida.": pull back over the pond: you, burning, deadpan; the hat falls back on and puts you out
    hook3: {
      set: 'pond', dof: 0.0006, hand: 0.015, cap: 0.86,
      cam: (c) => { const k = sstep(0, 1, c.u); return { pos: at('pond', lerp(-1.4, -2.6, k), lerp(1.75, 2.1, k), lerp(-3.7, -6.0, k)), look: at('pond', 0.5, lerp(1.45, 2.3, k), -0.9), fov: lerp(44, 50, k) }; },
      act(c) {
        pondCloud(c, { expr: 'grin', look: [0, 0.5], x: 0.5, y: 6.6, z: 0.4, s: 0.72 });
        const land = 4.62;
        const sh = sstep(3.9, 4.2, c.t) * (1 - sstep(4.5, 4.7, c.t));
        royPond(c, { hatBack: land, pose: sh > 0.05 ? 'shrug' : 'idle', expr: c.t > land ? 'smirk' : 'bored', look: [0.1, 0], mouth: 0 });
        const { fireK } = { fireK: 1 - sstep(land - 0.05, land, c.t) };
        hairFire(c.t, fireK); hairSmoke(c.t, c.t > land ? 1.6 : 1);
        hatArc(c.t, T.rayo, headUp(roy, 0, 0, 0), { land });
        if (c.t > land && c.t < land + 0.5) puffAt(smokeL, headUp(roy, 0, 0.7, 0), c.t, { n: 6, rate: 2, rise: 1, s: 0.35, spread: 0.5, seed: 9 });
        if (c.t > land) roy.spikes.visible = false;
        rodIn(c); place(bucket, W3('pond', POND.bucket[0], 0, POND.bucket[1]), 0.4);
        rain({ op: 0.35 });
      },
    },
    // 5.35-6.75 "Eres Roy Sullivan,": swipe to the Blue Ridge on a fine day: you, proud, at the overlook
    intro: {
      set: 'ridge', dof: 0.0007, hand: 0.01, cap: 0.86,
      cam: (c) => ({ pos: at('ridge', lerp(1.6, 1.2, c.u), 1.25, lerp(0.6, -0.4, c.u)), look: at('ridge', 0.4, 2.0, -4.2), fov: 46 }),
      act(c) {
        const tip = sstep(5.9, 6.1, c.t) * (1 - sstep(6.45, 6.7, c.t));
        guy(roy, c.t, 'ridge', ...ROY_R, { yaw: 0.15, pose: tip > 0.1 ? 'salute' : 'hips', expr: 'happy', look: [0, 0.1] });
      },
    },
    // 6.75-8.99 "guardabosques en las montañas de Virginia...": crane up and back: the overlook, the sign, ridge after blue ridge
    intro2: {
      set: 'ridge', dof: 0, hand: 0.01, cap: 0.86,
      cam: (c) => { const k = sstep(0, 1, c.u); return { pos: at('ridge', lerp(3.2, 9.5, k), lerp(2.4, 11, k), lerp(4.5, 17, k)), look: at('ridge', lerp(-0.5, -4, k), lerp(1.6, -4, k), lerp(-4, -40, k)), fov: lerp(46, 50, k) }; },
      act(c) {
        const turn = sstep(7.0, 7.6, c.t);
        guy(roy, c.t, 'ridge', ...ROY_R, { yaw: lerp(0.15, Math.PI - 0.3, turn), pose: turn > 0.5 ? 'hips' : 'idle', walk: 0, expr: 'happy' });
      },
    },
    // 8.99-11.19 "y el cielo te tiene manía.": low behind your shoulder: a storm cloud with a face rolls in over the ridges and glares down at you
    sky: {
      set: 'ridge', dof: 0.0004, hand: 0.012, cap: 0.9,
      cam: (c) => ({ pos: at('ridge', 2.6, lerp(0.55, 0.45, c.u), lerp(0.9, 0.2, c.u)), look: at('ridge', -2.4, lerp(8.6, 9.2, c.u), -20), fov: 54 }),
      act(c) {
        const k = sstep(8.99, 9.9, c.t), mad = c.t > T.mania - 0.05;
        const base = cloudAt(W3('ridge', lerp(-22, -0.8, k), lerp(15, 12.8, k), -22), { face: W3('ridge', ...[ROY_R[0], 2, ROY_R[1]]), expr: mad ? 'angry' : 'sneaky', look: [0.3, 0.6], s: 1.2, t: c.t });
        if (mad) { const s = c.t - T.mania; if (s < 0.35) { bolt(base, base.clone().add(V(2.5, -6, 2)), { seed: 21, r: 0.05, br: 3 }); lightning(0.4); } spr('anger', base.clone().add(V(3.0, 3.6, 1)), 1.2); }
        guy(roy, c.t, 'ridge', ...ROY_R, { yaw: -2.68, pose: mad ? 'stiff' : 'idle', expr: mad ? 'shock' : 'neutral', look: [0.3, 0.8], headPitch: -0.3, mouth: mad ? 0.4 : 0 });
        if (mad) spr('sweat', headUp(roy, -0.45, 0.35, 0.2), 0.16);
        c.flash = mad && c.t - T.mania < 0.08 ? 0.15 : 0;
      },
    },
    // 11.19-13.15 "1942.": swipe to a night storm on a summit: the fire lookout tower, lit by a flash
    tower: {
      set: 'tower', dof: 0, hand: 0.015, cap: 0.86,
      cam: (c) => ({ pos: at('tower', lerp(15, 12, c.u), lerp(2.5, 3.5, c.u), lerp(19, 15.5, c.u)), look: at('tower', 0, 7.5, 0), fov: 46 }),
      act(c) {
        const f = Math.max(flicker(c.t, 0.5, 3), Math.exp(-Math.max(0, c.t - 11.55) * 6) * (c.t > 11.55 ? 1 : 0));
        if (c.t > 11.55 && c.t < 11.85) bolt(W3('tower', -60, 60, -120), W3('tower', -40, -10, -110), { seed: 11, r: 0.6, br: 4 });
        lightning(f * 1.2); rain({ op: 0.45 });
        TW.glass.emissive.set('#3a2a10');
      },
    },
    // 13.15-14.79 "Te refugias de una tormenta en una": you dash up the stairs inside the frame, hat clamped on; the camera climbs with you
    towerB: {
      set: 'tower', dof: 0.0008, hand: 0.022, cap: 0.86,
      cam: (c) => { const p = twPt(lerp(0.2, 0.62, c.u)); return { pos: at('tower', p.x * 0.4 + 0.6, p.y + lerp(0.8, 1.2, c.u), 4.7), look: at('tower', p.x * 0.8, p.y + 1.05, p.z), fov: 50 }; },
      focus: () => headW(roy),
      act(c) {
        const u = lerp(0.2, 0.62, c.u), p = twPt(u), q = twPt(u + 0.02);
        guy(roy, c.t, 'tower', p.x, p.z, { y: p.y, yaw: Math.atan2(q.x - p.x, q.z - p.z), pose: 'run', run: 1, expr: 'shock', look: [0.6, 0.3], hat: true, mouth: 0.5 });
        reach(roy, 1, headUp(roy, 0.1, 0.62, 0.05)); light(headUp(roy, 0, 0.2, 0.9), '#ffc890', 4, 4);
        if (c.t > 13.9) spr('sweat', headUp(roy, -0.45, 0.35, 0.2), 0.16);
        lightning(flicker(c.t, 0.6, 5) * 1.1); rain({ op: 0.5 });
      },
    },
    // 14.79-16.36 "torre de vigilancia...": from below, the whole tower in the storm; you pop out on the catwalk and dive in the door
    towerC: {
      set: 'tower', dof: 0, hand: 0.018, cap: 0.86,
      cam: (c) => ({ pos: at('tower', lerp(3.4, 4.6, c.u), lerp(3.0, 4.2, c.u), lerp(9.2, 8.2, c.u)), look: at('tower', 0, lerp(9.0, 9.6, c.u), 0.8), fov: 48 }),
      act(c) {
        const f = Math.max(flicker(c.t, 0.6, 6), c.t > 15.2 && c.t < 15.5 ? 1 - (c.t - 15.2) / 0.3 : 0);
        if (c.t > 15.2 && c.t < 15.42) bolt(W3('tower', -40, 50, -60), W3('tower', -22, -8, -50), { seed: 12, r: 0.5, br: 4 });
        lightning(f * 1.2); rain({ op: 0.5 });
        const k = sstep(14.85, 15.95, c.t);
        if (c.t < 16.05) { guy(roy, c.t, 'tower', lerp(-1.6, 0.6, k), lerp(1.95, 1.9, k), { y: TW.floor, yaw: Math.PI / 2 - 0.25 * k, pose: 'run', run: 1, expr: 'shock', look: [0.4, 0.5], hat: true, mouth: 0.5 }); reach(roy, 1, headUp(roy, 0.1, 0.62, 0.05)); light(headUp(roy, 0, 0.3, 1.0), '#ffc890', 5, 5); }
        TW.glass.emissive.set('#3a2a10');
      },
    },
    // 16.36-17.67 "sin pararrayos.": the bare roof: where the rod should be, nothing (a ghost of one, crossed out); you peer up from the door
    tower2: {
      set: 'tower', dof: 0.0005, hand: 0.012, cap: 0.88,
      cam: (c) => ({ pos: at('tower', lerp(2.2, 2.6, c.u), lerp(10.4, 10.8, c.u), lerp(8.0, 7.5, c.u)), look: at('tower', 0.2, 11.6, 0.6), fov: 46 }),
      act(c) {
        const g = sstep(16.42, 16.6, c.t);
        place(ghost, W3('tower', 0, TW.peak.y - 0.05, 0), 0); ghost.children.forEach((m) => { m.material.opacity = 0.6 * g; });
        if (c.t > T.para) spr('nox', W3('tower', 0, TW.peak.y + 1.0, 0.1), 1.1 * sstep(T.para, T.para + 0.12, c.t), { depthTest: false });
        guy(roy, c.t, 'tower', 0.95, 1.85, { y: TW.floor, yaw: 0.35, pose: 'stiff', expr: 'shock', look: [-0.3, 0.9], headPitch: -0.45, hat: true, mouth: 0.3 });
        if (c.t > T.para) spr('sweat', headUp(roy, -0.45, 0.35, 0.2), 0.16);
        light(W3('tower', 0.6, TW.floor + 2.2, 2.6), '#ffd8a0', 3, 5);
        lightning(flicker(c.t, 0.7, 7)); rain({ op: 0.45 });
      },
    },
    // 17.67-20.23 "La torre se incendia, sales corriendo...": a bolt hits the roof, the cab burns; you burst out on the catwalk
    fire: {
      set: 'tower', dof: 0, hand: 0.018, cap: 0.86,
      cam: (c) => ({ pos: at('tower', lerp(-8.5, -7.5, c.u), lerp(8.0, 8.6, c.u), lerp(9.5, 8.0, c.u)), look: at('tower', 0.4, 10.6, 0.6), fov: 50 }),
      act(c) {
        const z = strike(c, T.incendia - 0.06, { flash: 0.5 });
        if (z.s >= 0 && z.s < 0.4) bolt(W3('tower', 4, 40, -6), W3('tower', 0, TW.peak.y, 0), { seed: 31, r: 0.16 * (1 - z.s), br: 4 });
        const burn = sstep(T.incendia, T.incendia + 1.0, c.t);
        if (z.s >= 0) { for (let i = 0; i < 7; i++) { const a = (i / 7) * Math.PI * 2; fire(W3('tower', Math.cos(a) * 1.2 * (i ? 1 : 0), TW.peak.y - 0.9 + (i ? 0 : 0.6), Math.sin(a) * 1.2 * (i ? 1 : 0)), 0.9 + 0.3 * hash(i, 2), c.t, i + 3, burn, { light: i < 2, I: 18, dist: 16 }); } sparks(c.t, T.incendia - 0.06, W3('tower', 0, TW.peak.y, 0), { n: 24, spd: 6, seed: 8, size: 0.25 }); }
        TW.glass.emissive.set('#000000').lerp(new THREE.Color('#c85a18'), burn);
        const out = c.t > T.sales + 0.1, k = sstep(T.sales + 0.1, 20.2, c.t);
        if (!out) guy(roy, c.t, 'tower', 0.2, 0.5, { y: TW.floor, yaw: 0.3, pose: z.s > 0 ? 'flail' : 'stiff', flail: 1, expr: 'shock', look: [0, 0.8], headPitch: -0.3, hat: true, mouth: 0.6 });
        else { guy(roy, c.t, 'tower', lerp(0.6, -1.9, k), lerp(1.7, 2.05, k), { y: TW.floor, yaw: -Math.PI / 2 + 0.3, pose: 'run', run: 1, expr: 'shock', mouth: 0.7, hat: true, look: [-0.5, 0] }); reach(roy, 1, headUp(roy, 0.1, 0.62, 0.05)); }
        lightning(flicker(c.t, 0.6, 9) * 0.8); rain({ op: 0.4 });
      },
    },
    // 20.23-22.15 "y ¡zas! Primer rayo:": on the ground, running from the burning tower... and the first bolt finds you
    bolt1: {
      set: 'tower', dof: 0.0006, hand: 0.02, cap: 0.86,
      cam: (c) => { const p = roy.root.position; return { pos: [p.x + 2.4, 1.1, p.z + lerp(5.6, 4.6, c.u)], look: [p.x - 0.4, 1.7, p.z - 1], fov: 50 }; },
      focus: () => headW(roy),
      act(c) {
        const z = strike(c, T.zas1, { flash: 0.55 });
        const zz = z.s < 0 ? lerp(4.0, 7.6, (c.t - 20.23) / 0.36) : 7.6 + 0.9 * (1 - Math.exp(-z.s * 2));
        guy(roy, c.t, 'tower', 0.8, zz, { yaw: 0.1, pose: z.s < 0 ? 'run' : z.s < 0.5 ? 'tpose' : 'stiff', run: z.s < 0 ? 1 : 0, flail: z.s > 0 && z.s < 0.5 ? 1 : 0, expr: z.s < 0 ? 'shock' : z.s < 1 ? 'dizzy' : 'tired', hat: z.s < 0, spikes: z.s >= 0, xray: z.x, soot: z.s >= 0 ? 1 : 0, mouth: 0.5 });
        if (z.s >= 0 && z.s < 0.4) { const H = headUp(roy, 0, 0.55, 0); bolt(H.clone().add(V(-3, 34, -12)), H, { seed: 41, r: 0.12 * (1 - z.s), br: 4 }); light(H, '#cfe0ff', 20 * z.k, 14); }
        hatArc(c.t, T.zas1, headUp(roy, 0, 0, 0), { up: 10, side: [-1.0, 0.5] });
        if (z.s > 0) { hairSmoke(c.t, 1); if (z.s > 0.6) brain(c.t); }
        for (let i = 0; i < 3; i++) fire(W3('tower', Math.cos(i * 2) * 1.1, TW.peak.y - 0.8, Math.sin(i * 2) * 1.1), 1.1, c.t, i + 3, 1, { light: i === 0, I: 18, dist: 18 });
        TW.glass.emissive.set('#c85a18');
        rain({ op: 0.45 });
      },
    },
    // 22.15-24.19 "te deja un agujero en el zapato.": your boot, smoking, a hole in the toe, and a toe wiggling out of it
    shoe: {
      set: 'tower', dof: 0.0016, hand: 0.01, cap: 0.88,
      cam: (c) => { const p = roy.root.position; return { pos: [p.x - lerp(0.6, 0.4, c.u), lerp(1.75, 1.6, c.u), p.z + lerp(3.1, 2.7, c.u)], look: [p.x - 0.05, 0.55, p.z + 0.35], fov: 40 }; },
      focus: () => roy.legs[0].knee.localToWorld(V(0, -0.27, 0.2)),
      act(c) {
        // knocked flat on your backside, dizzy, your smoking right boot up in front of you: a hole, and a toe wiggling out of it
        const look = c.t > 22.75;
        guy(roy, c.t, 'tower', 0.8, 8.5, { yaw: 0.1, pose: 'idle', expr: look ? 'shock' : 'dizzy', look: look ? [0.1, -0.7] : [0, 0], headPitch: look ? 0.32 : 0.05, hat: false, spikes: true, soot: 1, mouth: look ? 0.45 : 0.15 });
        roy.root.position.y -= 0.47; roy.torso.rotation.x -= 0.18;
        const w = 0.1 * Math.sin(c.t * 9) * sstep(22.7, 22.9, c.t);
        roy.legs[0].pivot.rotation.x = -1.62 + w; roy.legs[0].knee.rotation.x = 0.1;
        roy.legs[1].pivot.rotation.x = -1.4; roy.legs[1].knee.rotation.x = 0.25;
        const f = fwd(roy.root), rt = V(f.z, 0, -f.x), hp = roy.root.position;
        for (const s of [-1, 1]) reach(roy, s, hp.clone().addScaledVector(rt, s * 0.34).addScaledVector(f, -0.22).setY(0.04));
        hole.visible = sstep(22.45, 22.6, c.t) > 0.5;
        hole.userData.toe.position.y = 0.012 * Math.sin(c.t * 14) * sstep(22.7, 22.9, c.t); hole.userData.toe.scale.setScalar(sstep(22.6, 22.8, c.t) * 0.95 + 0.05);
        const hpos = roy.legs[0].knee.localToWorld(V(0.015, -0.27, 0.21));
        puffAt(smokeL, hpos, c.t, { n: 4, rate: 1.0, rise: 0.4, s: 0.045, spread: 0.04, seed: 13 });
        light(hpos.clone().add(V(0.3, 0.7, 0.9)), '#ffb070', 5, 4); light(headUp(roy, 0, 0.2, 1.2), '#ffb070', 3, 4);
        if (!look) brain(c.t);
        rain({ op: 0.35 });
      },
    },
    // 24.19-25.75 "Veintisiete años después,": swipe to Skyline Drive in a summer storm: the green ranger pickup comes round the bend
    truck: {
      set: 'road69', dof: 0, hand: 0.012, cap: 0.86,
      cam: (c) => { const p = lane(30 - 8 * (c.t - 24.19)); return { pos: [p.x - lerp(9, 6, c.u) + O.road.x, 1.2, p.z + 3.6 + O.road.z], look: [p.x + 1 + O.road.x, 1.5, p.z + O.road.z], fov: 46 }; },
      act(c) { const x = 30 - 8 * (c.t - 24.19), p = lane(x).add(O.road); truckAt(p, laneYaw(x), { dist: 8 * c.t, speed: 8, t: c.t }); drive(c, { expr: 'happy', elbow: 1 }); },
    },
    // 25.75-28.47 "conduces por la montaña con la ventanilla bajada.": beside your open window, rolling along; you whistle
    truck2: {
      set: 'road69', dof: 0.0012, hand: 0.01, cap: 0.86,
      cam: (c) => ({ pos: TL(lerp(5.4, 4.7, c.u), lerp(2.3, 2.45, c.u), lerp(2.6, 1.4, c.u)).toArray(), look: TL(0.6, 2.55, 0.0).toArray(), fov: 46 }),
      focus: () => headW(roy),
      act(c) {
        const x = 30 - 8 * (c.t - 24.19), p = lane(x).add(O.road); truckAt(p, laneYaw(x), { dist: 8 * c.t, speed: 8, t: c.t });
        drive(c, { expr: 'happy', elbow: 1, mouth: 0.25, look: [0.3, 0.1] });
        for (let i = 0; i < 2; i++) { const s = (c.t * 0.9 + i / 2) % 1; spr('note', headUp(roy, 0.45 + s * 0.4, 0.1 + s * 0.6, 0.3), 0.14, { op: 1 - s }); }
      },
    },
    // 28.47-30.04 "Un rayo cae en un árbol...": high behind the pickup: a bolt splits the big oak beside the road ahead
    bolt2: {
      set: 'road69', dof: 0, hand: 0.015, cap: 0.86,
      cam: (c) => { const x = 30 - 8 * (c.t - 24.19), p = lane(x); return { pos: [p.x + 7 + O.road.x, lerp(4.4, 3.8, c.u), p.z - 3.8 + O.road.z], look: [RTX + O.road.x, 5.5, zr(RTX) + 5 + O.road.z], fov: 50 }; },
      act(c) {
        const x = 30 - 8 * (c.t - 24.19), p = lane(x).add(O.road); truckAt(p, laneYaw(x), { dist: 8 * c.t, speed: 8, t: c.t }); drive(c, { expr: 'shock', look: [0.4, 0.3] });
        const z = strike(c, T.arbol - 0.1, { flash: 0.5 }), top = W3('road', RTX, 9.2, zr(RTX) + 6.6);
        if (z.s >= 0 && z.s < 0.5) { bolt(top.clone().add(V(-6, 40, 8)), top, { seed: 51, r: 0.34 * (1 - z.s), br: 5, halo: 6 }); light(top, '#cfe0ff', 40 * z.k, 30); }
        if (z.s >= 0) { sparks(c.t, T.arbol - 0.1, top.clone().add(V(0, -3, 0)), { n: 26, spd: 7, seed: 11, size: 0.3 }); fire(W3('road', RTX, 5.2, zr(RTX) + 6.6), 0.8, c.t, 5, sstep(T.arbol, T.arbol + 0.4, c.t), { I: 10, dist: 12 }); }
        roadTree.userData.crown.rotation.z = z.s >= 0 ? -0.06 * Math.sin(Math.min(z.s * 30, Math.PI)) : 0;
        rain({ op: 0.3 });
      },
    },
    // 30.04-31.63 "y se te mete en el camión.": the bolt jumps from the tree through your open window: x-ray at the wheel
    bolt2b: {
      set: 'road69', dof: 0.001, hand: 0.02, cap: 0.86,
      cam: (c) => ({ pos: TL(lerp(-5.6, -4.8, c.u), lerp(2.5, 2.7, c.u), lerp(0.2, 0.6, c.u)).toArray(), look: TL(1.8, 2.75, 0.5).toArray(), fov: 50 }),
      focus: () => headW(roy),
      act(c) {
        const x = 30 - 8 * (c.t - 24.19), p = lane(x).add(O.road); truckAt(p, laneYaw(x), { dist: 8 * c.t, speed: 8, t: c.t });
        const z = strike(c, T.mete, { flash: 0.28 });
        drive(c, { expr: z.s < 0 ? 'shock' : 'dizzy', xray: z.x, spikes: z.s >= 0, soot: z.s >= 0 ? 1 : 0, brows: z.s < 0, look: [0.5, 0], mouth: 0.4, flail: z.s > 0 && z.s < 0.4 ? 1 : 0 });
        truck.pw.visible = false; const tr = W3('road', RTX, 4.0, zr(RTX) + 6.1), H = headUp(roy, 0, 0.4, 0);
        if (z.s < 0 && c.t > 30.1) { bolt(tr, TL(1.2, 2.6, 0.3), { seed: 61 + Math.floor(c.t * 12), prog: (c.t - 30.1) / (T.mete - 30.1), r: 0.04, br: 2, amt: 0.3 }); lightning(0.3); }
        else if (z.s >= 0 && z.s < 0.5) { bolt(tr, TL(1.2, 2.6, 0.3), { seed: 67, r: 0.09, br: 3, amt: 0.3 }); bolt(TL(1.2, 2.6, 0.3), H, { seed: 69, r: 0.06, br: 1, depth: 4, amt: 0.3 }); light(H, '#cfe0ff', 9 * z.k, 8); }
        if (z.s > 0.2) hairSmoke(c.t, 0.8);
        rain({ op: 0.3 });
      },
    },
    // 31.63-34.10 "Te quedas sin cejas y sin sentido...": inside the cab: no eyebrows (two puffs of smoke where they were), then the spirals
    brows: {
      set: 'road69', dof: 0.0018, hand: 0.012, cap: 0.86,
      cam: (c) => ({ pos: TL(lerp(3.1, 2.8, c.u), lerp(2.95, 2.85, c.u), lerp(1.9, 1.6, c.u)).toArray(), look: TL(0.5, 2.4, -0.1).toArray(), fov: 38 }),
      focus: () => headW(roy),
      act(c) {
        const x = 30 - 8 * (c.t - 24.19), p = lane(x).add(O.road); truckAt(p, laneYaw(x), { dist: 8 * c.t, speed: 8, t: c.t });
        const out = c.t > T.sentido;
        drive(c, { expr: out ? 'dizzy' : 'shock', brows: false, soot: 1, spikes: true, look: [-0.2, 0.6], mouth: out ? 0.2 : 0.35, slump: sstep(T.sentido, T.sentido + 0.6, c.t), headPitch: out ? 0 : -0.1 });
        if (c.t > T.cejas - 0.1 && c.t < T.cejas + 0.9) for (const s of [-1, 1]) puffAt(smokeL, headUp(roy, s * 0.13, 0.2, 0.38), c.t, { n: 3, rate: 1.4, rise: 0.35, s: 0.06, spread: 0.05, seed: 20 + s });
        hairSmoke(c.t, 0.7);
        if (out) brain(c.t);
      },
    },
    // 34.10-36.91 "y el camión sigue solo hasta el borde de un barranco.": from the drop, looking up: the nose of the pickup creeps over the edge, and stops
    cliff: {
      set: 'road69', dof: 0, hand: 0.015, cap: 0.86,
      cam: (c) => { const e = W3('road', GAP, 0, zr(GAP) - 6.2); return { pos: [e.x + lerp(-3.0, -2.6, c.u), e.y - lerp(0.9, 1.3, c.u), e.z - lerp(7.0, 6.2, c.u)], look: [e.x + lerp(2.2, 0.8, c.u), e.y + 1.3, e.z + 3], fov: 52 }; },
      act(c) {
        // the truck leaves its lane, rolls across the shoulder through the gap in the wall, and stops at the brink
        const k = sstep(34.1, T.barranco, c.t), from = lane(GAP + 9), to = V(GAP, 0, zr(GAP) - 4.4 - 2.6);
        const p = from.clone().lerp(to, k); const yaw = lerp(laneYaw(GAP + 9), -Math.PI / 2 - 0.65, sstep(0, 0.6, k)) ;
        const jolt = c.t > T.barranco ? Math.exp(-(c.t - T.barranco) * 6) * Math.sin((c.t - T.barranco) * 40) : 0;
        truckAt(p.add(O.road), yaw, { dist: 9 * k, speed: 3 * (1 - k), t: c.t, pitch: 0.03 * jolt });
        drive(c, { expr: 'dizzy', brows: false, soot: 1, spikes: true, slump: 1 });
        if (c.t > T.barranco) { for (let i = 0; i < 4; i++) { const a = c.t - T.barranco - i * 0.15; if (a > 0 && a < 1.2) { const q = TL(-0.6 + i * 0.4, 0.1, 2.6).add(V(0, -4.9 * a * a, 0)); spr('star', q, 0.0); dustL.push({ x: q.x, y: q.y, z: q.z - 0.3, s: 0.08, r: i }); } } }
        rain({ op: 0.3 });
      },
    },
    // 36.91-38.79 "Al año siguiente, en tu jardín,": swipe to your house, a stormy summer evening; you go down to the mailbox
    yard: {
      set: 'yard', dof: 0, hand: 0.01, cap: 0.86,
      cam: (c) => ({ pos: at('yard', lerp(-2.5, -0.5, c.u), lerp(3.2, 2.4, c.u), lerp(17.5, 15.5, c.u)), look: at('yard', 1.5, 2.6, 1), fov: 50 }),
      act(c) {
        const k = sstep(36.91, 38.7, c.t), [x, z] = walkPos([-1, 0.2], [3.9, 6.2], k);
        guy(roy, c.t, 'yard', x, z, { yaw: k < 0.98 ? yawTo(-1, 0.2, 3.9, 6.2) : 0.5, pose: 'idle', walk: k < 0.98 ? 1 : 0, expr: 'happy', look: [0.3, 0] });
        truckAt(W3('yard', 7.6, 0, 2.6), Math.PI, {});
        lightning(flicker(c.t, 0.4, 12) * 0.7);
      },
    },
    // 38.79-40.66 "un rayo cae en el transformador...": up the pole: the bolt hits the transformer; sparks rain down; you look up
    bolt3: {
      set: 'yard', dof: 0, hand: 0.015, cap: 0.86,
      cam: (c) => ({ pos: at('yard', lerp(12.9, 12.3, c.u), lerp(1.0, 1.2, c.u), lerp(14.3, 13.7, c.u)), look: at('yard', 4.6, lerp(2.9, 3.1, c.u), 7.0), fov: 56 }),
      act(c) {
        const z = strike(c, T.transf - 0.08, { flash: 0.5 }), Tp = TRANSF();
        if (z.s >= 0 && z.s < 0.45) { bolt(Tp.clone().add(V(5, 42, -16)), Tp.clone().add(V(0, 0.7, 0)), { seed: 71, r: 0.16 * (1 - z.s), br: 4 }); light(Tp, '#cfe0ff', 40 * z.k, 25); }
        if (z.s >= 0) { sparks(c.t, T.transf - 0.08, Tp, { n: 30, spd: 5, seed: 15, size: 0.22 }); sparks(c.t, T.transf + 0.5, Tp, { n: 14, spd: 3, seed: 17, size: 0.18 }); puffAt(smokeL, Tp.clone().add(V(0, 0.6, 0)), c.t, { n: 5, rate: 0.6, rise: 2, s: 0.4, spread: 0.6, seed: 31 }); glow('glow', Tp, 2.2 * (0.7 + 0.3 * Math.sin(c.t * 50)), { col: '#bfe0ff', op: 0.7 }); }
        guy(roy, c.t, 'yard', 3.9, 6.2, { yaw: 0.95, pose: 'hold', expr: z.s < 0 ? 'happy' : 'shock', look: z.s < 0 ? [0, -0.4] : [0.6, 0.8], headPitch: z.s < 0 ? 0.15 : -0.35, mouth: z.s < 0 ? 0 : 0.5 });
        place(letters[0], mid(roy).add(V(0, 0.08, 0.12)), 0.3, { rx: -0.5 });
        truckAt(W3('yard', 7.6, 0, 2.6), Math.PI, {});
      },
    },
    // 40.66-42.15 "y te salta al hombro.": an arc leaps from the pole to your shoulder; x-ray; the letters fly
    shoulder: {
      set: 'yard', dof: 0.0006, hand: 0.02, cap: 0.86,
      cam: (c) => ({ pos: at('yard', lerp(6.9, 6.4, c.u), lerp(1.75, 1.6, c.u), lerp(11.0, 10.4, c.u)), look: at('yard', lerp(3.4, 3.1, c.u), lerp(2.5, 2.2, c.u), 6.5), fov: 52 }),
      focus: () => headW(roy),
      act(c) {
        const z = strike(c, T.salta, { flash: 0.45 }), Tp = TRANSF();
        guy(roy, c.t, 'yard', 3.9, 6.2, { yaw: 0.95, pose: z.s < 0 ? 'stiff' : z.s < 0.5 ? 'tpose' : 'flail', flail: z.s > 0 ? 1 : 0, expr: z.s < 0 ? 'shock' : z.s < 1 ? 'dizzy' : 'shock', look: [0.6, 0.8], headPitch: z.s < 0 ? -0.35 : 0, mouth: 0.5, xray: z.x, hat: z.s < 0, spikes: z.s >= 0, soot: z.s >= 0 ? 1 : 0 });
        const sh = shoulder(roy, 1).add(V(0, 0.12, 0));
        if (z.s < 0) { bolt(Tp, sh, { seed: 81 + Math.floor(c.t * 14), prog: (c.t - 40.66) / (T.salta - 40.66), r: 0.03, br: 2, amt: 0.3 }); lightning(0.3); glow('glow', Tp, 1.6, { col: '#bfe0ff', op: 0.6 }); }
        else if (z.s < 0.5) { bolt(Tp, sh, { seed: 87, r: 0.08, br: 3, amt: 0.3 }); light(sh, '#cfe0ff', 20 * z.k, 10); }
        hatArc(c.t, T.salta, headUp(roy, 0, 0, 0), { up: 9, side: [-0.8, 0.6] });
        letters.forEach((L, i) => { const s = Math.max(0, c.t - T.salta); place(L, mid(roy).add(V((i - 1) * 1.6 * s, 0.08 + 3.6 * s - 4.9 * s * s * 0.5, 0.12 + 0.8 * s)), 0.3 + s * 6 * (i - 1), { rx: -0.5 + s * 5, rz: s * 4 }); });
        if (z.s > 0.2) hairSmoke(c.t, 0.9);
        truckAt(W3('yard', 7.6, 0, 2.6), Math.PI, {});
      },
    },
    // 42.15-45.18 "En 1972, dentro de la caseta,": the ranger station at night; you at the desk, the radio crackling, the storm in the window
    cabin: {
      set: 'cabin', dof: 0.001, hand: 0.008, cap: 0.86,
      cam: (c) => { const k = sstep(0, 1, c.u); return { pos: at('cabin', lerp(2.6, 1.0, k), lerp(2.0, 1.75, k), lerp(3.2, 0.9, k)), look: at('cabin', -0.2, 1.45, -2.2), fov: 46 }; },
      focus: () => headW(roy),
      act(c) {
        const f = flicker(c.t, 0.6, 14);
        STU.skyWin.material.color.set('#1a2440').lerp(new THREE.Color('#e8f0ff'), f); lightning(f * 0.5);
        guy(roy, c.t, 'cabin', -0.3, -2.25, { yaw: 0, pose: 'idle', sit: 1, y: 0.2, expr: 'neutral', look: [0, -0.5], headPitch: 0.25, hat: false });
        reach(roy, -1, W3('cabin', -0.55, 1.12, -1.25 + 0.03 * Math.sin(c.t * 9))); reach(roy, 1, W3('cabin', 0.05, 1.1, -1.35));
        light(W3('cabin', 0.65, 1.6, -1.5), '#ffd8a0', 3, 5);
        if (c.t > 44.4) spr('excl', radioTop().add(V(0.1, 0.25, 0)), 0.15 * sstep(44.4, 44.6, c.t));
      },
    },
    // 45.18-46.35 "¡te arde el pelo!": the radio spits a bolt at your head: x-ray, then your hair is on fire
    bolt4: {
      set: 'cabin', dof: 0.0012, hand: 0.02, cap: 0.86,
      cam: (c) => ({ pos: at('cabin', lerp(0.4, 0.25, c.u), 1.85, lerp(-0.1, -0.45, c.u)), look: at('cabin', -0.4, 1.75, -2.25), fov: 46 }),
      focus: () => headW(roy),
      act(c) {
        const z = strike(c, 45.2, { flash: 0.22 });
        STU.skyWin.material.color.set('#1a2440').lerp(new THREE.Color('#e8f0ff'), z.k);
        guy(roy, c.t, 'cabin', -0.3, -2.25, { yaw: 0, pose: z.s < 0.4 ? 'tpose' : 'flail', flail: 1, sit: 1, y: 0.2, expr: z.s < 0.5 ? 'dizzy' : 'shock', look: [0, 0.9], mouth: 0.7, hat: false, spikes: true, xray: z.x, soot: 1 });
        const R = radioTop(), H = headUp(roy, 0, 0.45, 0);
        if (z.s < 0.4) { bolt(R, H, { seed: 91 + Math.floor(c.t * 20), r: 0.05, br: 3, depth: 5, amt: 0.35 }); light(H, '#cfe0ff', 5 * z.k, 6); sparks(c.t, 45.2, R, { n: 14, spd: 3, seed: 19, size: 0.1 }); }
        hairFire(c.t, sstep(T.arde - 0.05, T.arde + 0.15, c.t), { size: 0.2 });
      },
    },
    // 46.35-48.31 "Lo apagas con una toalla mojada.": slap, slap: a wet towel on your head and a burst of steam
    towel: {
      set: 'cabin', dof: 0.001, hand: 0.012, cap: 0.86,
      cam: (c) => ({ pos: at('cabin', lerp(1.2, 1.0, c.u), lerp(1.9, 1.95, c.u), lerp(0.9, 0.5, c.u)), look: at('cabin', -0.35, 1.7, -2.2), fov: 44 }),
      focus: () => headW(roy),
      act(c) {
        const slap = Math.max(0, Math.sin((c.t - 46.4) * 9)), out = sstep(T.toalla, T.toalla + 0.5, c.t);
        guy(roy, c.t, 'cabin', -0.3, -2.25, { yaw: 0.1, pose: 'idle', sit: 1, y: 0.2, expr: out > 0.5 ? 'tired' : 'shock', look: [0, 0.6], mouth: 0.3, hat: false, spikes: out < 0.9, soot: 1 });
        const H = headUp(roy, 0, 0.55, 0), on = sstep(46.35, 46.55, c.t), Tw = headUp(roy, 0, 0.02 + 0.16 * slap + 0.9 * (1 - on), 0);
        reach(roy, -1, Tw.clone().add(V(-0.36, 0.22, 0.1))); reach(roy, 1, Tw.clone().add(V(0.36, 0.22, 0.1)));
        place(towel, Tw, roy.root.rotation.y, { rz: 0.12 * Math.sin(c.t * 9) * slap });
        hairFire(c.t, 1 - out, { size: 0.18 });
        if (c.t > T.toalla - 0.1) puffAt(steamL, H.clone().add(V(0, 0.2, 0)), c.t, { n: 8, rate: 1.2, rise: 1.4, s: 0.25, spread: 0.45, seed: 41 });
        for (let i = 0; i < 4; i++) { const s = ((c.t * 1.6 + i / 4) % 1); if (slap > 0.2) spr('drop', H.clone().add(V((i - 1.5) * 0.25, -0.1 - s * 0.6, 0.2)), 0.08, { op: 1 - s }); }
      },
    },
    // 48.31-51.19 "En 1973 ves una nube negra": back on the drive, a sunny day; one black cloud, all alone, and it has seen you
    cloud: {
      set: 'road73', dof: 0, hand: 0.012, cap: 0.88,
      cam: (c) => ({ pos: at('road', lerp(-60.6, -61.6, c.u), 0.9, zr(-61) + 0.6), look: at('road', -72, lerp(5.2, 5.9, c.u), zr(-72) - 7), fov: 50 }),
      act(c) {
        const seen = c.t > T.nube - 0.1;
        const base = cloudAt(W3('road', -80, 12, zr(-80) - 12), { face: W3('road', -66, 2, zr(-66) - 2), expr: seen ? 'grin' : 'sneaky', look: [0.4, 0.4], blink: seen ? 0 : 1 - sstep(50.0, 50.3, c.t), s: 1.3, t: c.t });
        guy(roy, c.t, 'road', -66, zr(-66) - 2.4, { yaw: lerp(0.9, -2.3, sstep(T.nube - 0.15, T.nube + 0.2, c.t)), pose: seen ? 'point' : 'hips', expr: seen ? 'shock' : 'happy', look: [0.3, 0.5], headPitch: seen ? -0.25 : 0, mouth: seen ? 0.4 : 0 });
        truckAt(lane(-70, -2.4).add(O.road), laneYaw(-70), {});
        if (seen) spr('excl', headUp(roy, 0.45, 0.6, 0.1), 0.2);
        rain({ op: 0.35, bx: 10, h: 12, center: base.clone().add(V(0, -5, 0)) });
      },
    },
    // 51.19-52.67 "y huyes en el camión...": you jump in and floor it; the cloud turns to follow
    flee: {
      set: 'road73', dof: 0, hand: 0.02, cap: 0.86,
      cam: (c) => ({ pos: at('road', -63.5, lerp(0.9, 1.2, c.u), zr(-64) + 2.4), look: at('road', -74, lerp(2.6, 3.2, c.u), zr(-74) - 2.6), fov: 52 }),
      act(c) {
        const s = Math.max(0, c.t - 51.45), d = 6 * s * s, x = -70 - d;
        truckAt(lane(x, -2.4 + 0.8 * sstep(0, 0.8, s)).add(O.road), laneYaw(x), { dist: d, speed: 12 * s, t: c.t, pitch: -0.03 * sstep(0, 0.2, s) * (1 - sstep(0.4, 0.8, s)) });
        if (c.t < 51.45) { guy(roy, c.t, 'road', -68.2, zr(-68) - 2.4 + 1.3, { yaw: -Math.PI / 2, pose: 'run', run: 1, expr: 'shock', mouth: 0.6 }); }
        else drive(c, { expr: 'angry', look: [0.6, 0.2] });
        if (s > 0) for (let i = 0; i < 2; i++) { const w = TL(i ? 1.05 : -1.05, 0.2, -1.75); puffAt(dustL, w, c.t, { n: 4, rate: 1.5, rise: 0.6, s: 0.4, spread: 0.6, seed: 50 + i }); }
        const base = cloudAt(W3('road', -80 - 3 * s, 9.5, zr(-80) - 9 + 2 * s), { face: truck.group.position, expr: 'grin', look: [0.2, 0.5], s: 1.3, t: c.t });
        rain({ op: 0.35, bx: 10, h: 12, center: base.clone().add(V(0, -5, 0)) });
      },
    },
    // 52.67-54.23 "pero la nube te persigue.": from above: the pickup tears along the drive, the cloud raining right on top of it
    chase: {
      set: 'road73', dof: 0, hand: 0.015, cap: 0.86,
      cam: (c) => { const x = -86 - 14 * (c.t - 52.67), p = lane(x); return { pos: [p.x + 16 + O.road.x, 19, p.z + 14 + O.road.z], look: [p.x - 4 + O.road.x, 3, p.z - 1 + O.road.z], fov: 50 }; },
      act(c) {
        const x = -86 - 14 * (c.t - 52.67), p = lane(x).add(O.road); truckAt(p, laneYaw(x), { dist: 14 * c.t, speed: 14, t: c.t }); drive(c, { expr: 'shock', look: [0.4, 0.7] });
        const base = cloudAt(p.clone().add(V(lerp(3, -0.5, c.u), 9.5, 0.5)), { face: p.clone().add(V(16, 9, 14)), expr: 'grin', look: [0, 0.6], s: 0.95, t: c.t });
        if (c.t > T.persigue && c.t < T.persigue + 0.3) bolt(base, p.clone().add(V(-6, 0, -3)), { seed: 101, r: 0.07, br: 2 });
        rain({ op: 0.45, bx: 9, h: 10, center: base.clone().add(V(0, -4.5, 0)) });
        puffAt(dustL, TL(0, 0.2, -2.8), c.t, { n: 5, rate: 1.6, rise: 0.5, s: 0.5, spread: 1.2, seed: 60 });
      },
    },
    // 54.23-56.51 "Crees que la has despistado, te bajas...": you stop, climb out, sigh with relief; behind the trees, it rises again
    stop: {
      set: 'road73', dof: 0.0006, hand: 0.01, cap: 0.86,
      cam: (c) => ({ pos: at('road', lerp(-160.8, -160.4, c.u), lerp(1.0, 0.9, c.u), lerp(-3.5, -3.2, c.u)), look: at('road', -155.2, lerp(2.4, 2.6, c.u), 1.8), fov: 52 }),
      act(c) {
        truckAt(lane(-152, -1.9).add(O.road), laneYaw(-152), {});
        const out = sstep(54.23, 55.4, c.t), relief = sstep(55.6, 56.0, c.t), [x, z] = walkPos([-153.4, 1.0], RS, out);
        guy(roy, c.t, 'road', x, z, { yaw: out < 0.97 ? lerp(-Math.PI / 2 + 0.1, -Math.PI / 2 - 0.05, out) : lerp(-Math.PI / 2, -2.3, sstep(55.45, 55.75, c.t)), pose: relief > 0.5 ? 'hips' : 'idle', walk: out > 0 && out < 0.97 ? 1 : 0, expr: relief > 0.5 ? 'happy' : 'neutral', look: [0.5 - relief, 0.2], mouth: relief > 0.5 && c.t < 56.2 ? 0.3 : 0 });
        if (relief > 0.5 && c.t < 56.3) spr('sweat', headUp(roy, 0.45, 0.3, 0.15), 0.14);
        const k = sstep(55.0, 56.4, c.t);
        cloudAt(W3('road', -147, lerp(-4, 10.5, k), 11), { face: W3('road', RS[0], 2, RS[1]), expr: 'sneaky', look: [-0.3, 0.6], s: 1.15, t: c.t });
      },
    },
    // 56.51-58.39 "y ¡zas!: el pelo en llamas": it strikes; the hat goes flying and your hair is on fire
    bolt5: {
      set: 'road73', dof: 0, hand: 0.02, cap: 0.86,
      cam: (c) => ({ pos: at('road', lerp(-160.6, -160.2, c.u), 0.75, lerp(-3.4, -3.0, c.u)), look: at('road', RS[0] + 0.4, 3.0, RS[1] + 1.2), fov: 58 }),
      act(c) {
        truckAt(lane(-152, -1.9).add(O.road), laneYaw(-152), {});
        const z = strike(c, T.zas2, { flash: 0.3 });
        const base = cloudAt(W3('road', RS[0] + 0.6, 12.0, RS[1] + 2.5), { face: W3('road', -160.4, 2, -3.2), expr: 'grin', look: [0, 0.7], s: 1.2, t: c.t });
        guy(roy, c.t, 'road', ...RS, { yaw: -2.3, pose: z.s < 0 ? 'hips' : z.s < 0.5 ? 'tpose' : 'flail', flail: z.s > 0 ? 1 : 0, expr: z.s < 0 ? 'happy' : z.s < 0.8 ? 'dizzy' : 'shock', look: [0, 0.8], mouth: 0.6, hat: z.s < 0, spikes: z.s >= 0, soot: z.s >= 0 ? 1 : 0, xray: z.x });
        const H = headUp(roy, 0, 0.55, 0);
        if (z.s >= 0 && z.s < 0.45) { bolt(base, H, { seed: 111, r: 0.12 * (1 - z.s), br: 4 }); light(H, '#cfe0ff', 9 * z.k, 10); }
        hatArc(c.t, T.zas2, headUp(roy, 0, 0, 0), { up: 13, side: [0.6, -0.8] });
        hairFire(c.t, sstep(T.llamas - 0.1, T.llamas + 0.15, c.t)); if (z.s > 0.15) hairSmoke(c.t, 1);
      },
    },
    // 58.39-60.23 "y un zapato por los aires.": your shoe, spinning through the sky trailing smoke (and you, hopping on one foot)
    shoe2: {
      set: 'road73', dof: 0.0008, hand: 0.012, cap: 0.86,
      cam: (c) => { const s = c.t - 58.39, p = W3('road', RS[0] - 0.8 * s, 1.0 + 6.5 * s - 3.0 * s * s, RS[1] - 1.2 * s); return { pos: [p.x + 1.6, p.y - 0.3, p.z - 2.6], look: [p.x - 0.4, p.y + 0.3, p.z + 1], fov: 46 }; },
      focus: () => shoe.position,
      act(c) {
        const s = c.t - 58.39, p = W3('road', RS[0] - 0.8 * s, 1.0 + 6.5 * s - 3.0 * s * s, RS[1] - 1.2 * s);
        place(shoe, p, s * 6, { rx: s * 9, rz: s * 4 });
        puffAt(smokeL, p.clone().add(V(-0.3 * 1.2, -0.3, 0.3)), c.t, { n: 6, rate: 1.2, rise: -0.8, s: 0.16, spread: 0.2, seed: 70 });
        const hop = Math.abs(Math.sin(c.t * 7));
        guy(roy, c.t, 'road', ...RS, { y: 0.25 * hop, yaw: -2.3, pose: 'flail', flail: 1, expr: 'shock', look: [0.3, 0.9], mouth: 0.6, hat: false, spikes: true, soot: 1 });
        roy.legs[1].pivot.rotation.x = -0.9; roy.legs[1].knee.rotation.x = 1.4;
        hairFire(c.t, 1);
        truckAt(lane(-152, -1.9).add(O.road), laneYaw(-152), {});
      },
    },
    // 60.23-62.87 "Ya nadie quiere estar a tu lado cuando truena.": at the overlook it thunders, and everyone backs away from you
    boss: {
      set: 'ridgeCloud', dof: 0, hand: 0.01, cap: 0.86,
      cam: (c) => ({ pos: at('ridge', lerp(1.0, 0.5, c.u), lerp(3.6, 4.2, c.u), lerp(6.2, 7.2, c.u)), look: at('ridge', 0.4, 1.2, -1.6), fov: 52 }),
      act(c) {
        const k = sstep(T.truena - 0.4, T.truena + 0.6, c.t);
        const spots = [[-1.6, -0.6], [1.9, -0.4], [-1.0, 1.3], [1.2, 1.5], [2.6, -2.4], [-2.4, -2.6]];
        const who = [r1, r2, ...vis];
        who.forEach((p, i) => { const [x0, z0] = spots[i], d = V(x0 - 0.4, 0, z0 + 1.6).normalize(), x = x0 + d.x * 3.4 * k, z = z0 + d.z * 3.4 * k; guy(p, c.t, 'ridge', x, z, { face: k > 0.1 && k < 0.95 ? [x + d.x, z + d.z] : [0.4, -1.6], pose: k > 0.05 && k < 0.95 ? 'run' : 'idle', run: k > 0.05 && k < 0.95 ? 1 : 0, expr: k > 0.05 ? 'shock' : 'happy', look: [0, 0.2], talk: k < 0.05 ? 1 : 0 }); });
        guy(roy, c.t, 'ridge', 0.4, -1.6, { yaw: 0.3, pose: k > 0.6 ? 'shrug' : 'idle', expr: k > 0.6 ? 'sad' : 'happy', look: [0, 0.6], headPitch: -0.2, talk: k < 0.05 ? 1 : 0 });
        if (c.t > T.truena - 0.4 && c.t < T.truena + 0.2) lightning(0.3 * Math.sin((c.t - T.truena + 0.4) * 30) ** 2);
        if (c.t > T.truena - 0.35 && c.t < T.truena + 0.05) bolt(W3('ridge', -60, 80, -260), W3('ridge', -52, -30, -250), { seed: 117, r: 0.6, br: 4 });
      },
    },
    // 62.87-66.18 "Un día, paseando con tu jefe, cae un rayo a lo lejos...": strolling along the wall with the chief ranger; far off, a bolt; you both freeze
    boss2: {
      set: 'ridgeCloud', dof: 0.0006, hand: 0.012, cap: 0.86,
      cam: (c) => { const x = lerp(-5, -2, sstep(62.87, T.lejos, c.t)); return { pos: at('ridge', x + 5.2, 1.7, 2.2), look: at('ridge', x - 0.1, 1.5, -3.2), fov: 46 }; },
      act(c) {
        const k = clamp01((c.t - 62.87) / (T.lejos - 62.87)), x = lerp(-5, -2, k), walking = c.t < T.lejos;
        const freeze = sstep(T.lejos, T.lejos + 0.2, c.t), talk = walking && c.t > T.jefe - 0.3;
        guy(chief, c.t, 'ridge', x - 0.2, -2.5, { yaw: walking ? Math.PI / 2 : lerp(Math.PI / 2, 0.85, freeze), pose: walking ? 'idle' : 'stiff', walk: walking ? 1 : 0, expr: walking ? 'happy' : 'shock', talk: talk ? 1 : 0, mouth: talk ? 0.3 + 0.3 * Math.sin(c.t * 15) : walking ? 0 : 0.4, look: walking ? [-0.4, 0] : [0, 0.05] });
        guy(roy, c.t, 'ridge', x, -3.9, { yaw: walking ? Math.PI / 2 : lerp(Math.PI / 2, 0.7, freeze), pose: walking ? 'idle' : 'stiff', walk: walking ? 1 : 0, expr: walking ? 'happy' : 'shock', look: walking ? [0.5, 0] : [0, 0.05], mouth: walking ? 0 : 0.4 });
        if (!walking) for (const g of [chief, roy]) spr('excl', headUp(g, 0.25, 0.55, 0), 0.16 * freeze);
        const s = c.t - T.lejos;
        if (s > 0 && s < 0.45) { bolt(W3('ridge', -185, 85, -235), W3('ridge', -172, -35, -228), { seed: 121, r: 0.7, br: 4 }); lightning(0.5 * Math.exp(-s * 6)); }
      },
    },
    // 66.18-68.55 "y él te suelta: «Luego nos vemos».": he touches his hat, says it... and walks off fast; you stay, alone
    boss3: {
      set: 'ridgeCloud', dof: 0.0012, hand: 0.01, cap: 0.86,
      cam: (c) => ({ pos: at('ridge', lerp(-3.3, -3.0, c.u), 1.8, -6.3), look: at('ridge', lerp(-2.05, -1.9, c.u), 1.8, -2.6), fov: 50 }),
      focus: (c) => (c.t < 68.0 ? headW(chief) : headW(roy)),
      act(c) {
        // over your shoulder: the chief tips his hat, smirks «Luego nos vemos»... and bolts; you turn to us and shrug
        const go = sstep(67.95, 68.25, c.t), gx = Math.max(0, c.t - 67.95) * 3.6;
        const talking = c.t > T.luego - 0.05 && c.t < 67.95;
        guy(chief, c.t, 'ridge', -2.2 + gx, -2.5 + 0.4 * go, { yaw: go > 0.5 ? Math.PI / 2 : Math.PI - 0.14, pose: go > 0.3 ? 'run' : c.t > 66.6 && c.t < 67.4 ? 'salute' : 'idle', run: go > 0.3 ? 1 : 0, expr: talking ? 'smirk' : go > 0 ? 'shock' : 'neutral', mouth: talking ? 0.3 + 0.3 * Math.sin(c.t * 16) : 0, look: [0.1, 0] });
        const turn = sstep(68.0, 68.3, c.t);
        guy(roy, c.t, 'ridge', -2, -3.9, { yaw: lerp(-0.14, -2.69, turn), pose: turn > 0.6 ? 'shrug' : 'idle', expr: turn > 0.5 ? 'sad' : 'neutral', look: [0, 0.1] });
      },
    },
    // 68.55-71.38 "En 1976, el sexto.": a wet trail in the woods; you glance at the sky... number six
    six: {
      set: 'ridgeStorm', dof: 0.0006, hand: 0.02, cap: 0.86,
      cam: (c) => { const x = 22 + 1.3 * (c.t - 68.55); return { pos: at('ridge', x + 2.2, 1.0, 4.9), look: at('ridge', x - 0.6, 1.9, 1.0), fov: 50 }; },
      focus: () => headW(roy),
      act(c) {
        const z = strike(c, T.sexto, { flash: 0.55 }), x = 22 + 1.3 * Math.min(c.t - 68.55, T.sexto - 68.55);
        guy(roy, c.t, 'ridge', x, 1.0, { yaw: z.s < 0 ? Math.PI / 2 : 0.4, pose: z.s < 0 ? 'idle' : z.s < 0.5 ? 'tpose' : 'stiff', walk: z.s < 0 ? 1 : 0, flail: z.s > 0 && z.s < 0.5 ? 1 : 0, expr: z.s < 0 ? 'neutral' : z.s < 0.8 ? 'dizzy' : 'tired', look: z.s < 0 ? [0.3, 0.6] : [0, 0], headPitch: z.s < 0 ? -0.2 * sstep(69.5, 70.0, c.t) : 0, xray: z.x, hat: z.s < 0, spikes: z.s >= 0, soot: z.s >= 0 ? 1 : 0 });
        const H = headUp(roy, 0, 0.55, 0);
        if (z.s >= 0 && z.s < 0.45) { bolt(H.clone().add(V(-6, 36, -10)), H, { seed: 131, r: 0.12 * (1 - z.s), br: 4 }); light(H, '#cfe0ff', 30 * z.k, 16); }
        hatArc(c.t, T.sexto, headUp(roy, 0, 0, 0), { up: 10, side: [0.7, -0.6] });
        if (z.s > 0.15) hairSmoke(c.t, 1);
        lightning(flicker(c.t, 0.5, 21) * 0.6); rain({ op: 0.45 });
      },
    },
    // 71.38-73.91 "Y en 1977, pescando,": the pond again, from across the water: you fish, calm, under that cloud
    pond: {
      set: 'pond', dof: 0, hand: 0.01, cap: 0.86,
      cam: (c) => ({ pos: at('pond', lerp(-7.5, -5.5, c.u), lerp(2.2, 1.9, c.u), lerp(-9.5, -8.6, c.u)), look: at('pond', 0.4, 1.8, -0.6), fov: 46 }),
      act(c) {
        pondCloud(c, { expr: 'sneaky', look: [0, 0.5] });
        guy(roy, c.t, 'pond', ...RP(), { yaw: Math.PI, pose: 'hold', expr: 'happy', look: [0, -0.2] });
        rodIn(c); place(bucket, W3('pond', POND.bucket[0], 0, POND.bucket[1]), 0.4);
        lightning(flicker(c.t, 0.4, 23) * 0.5); rain({ op: 0.3 });
      },
    },
    // 73.91-75.96 "el séptimo: el del principio.": the same strike as at the start, wide from behind the bank
    pond2: {
      set: 'pond', dof: 0, hand: 0.015, cap: 0.86,
      cam: (c) => ({ pos: at('pond', lerp(5.0, 5.8, c.u), lerp(2.4, 2.8, c.u), lerp(-12.5, -13.5, c.u)), look: at('pond', 0.6, lerp(5.0, 5.4, c.u), 0), fov: 52 }),
      act(c) {
        const base = pondCloud(c, { expr: c.t < T.septimo2 ? 'grin' : 'shock' });
        const { z, fireK } = royPond(c, { t0: T.septimo2, tf: T.septimo2 + 0.35, preExpr: 'happy', prePose: 'hold' });
        const H = headUp(roy, 0, 0.62, 0);
        if (z.s >= 0 && z.s < 0.45) { bolt(base, H, { seed: 7, r: 0.15 * (1 - z.s), br: 5 }); light(H, '#cfe0ff', 40 * z.k, 20); }
        hatArc(c.t, T.septimo2, headUp(roy, 0, 0, 0), { up: 14, side: [1.2, -0.4] });
        if (z.s > 0.1) hairSmoke(c.t, 1); hairFire(c.t, fireK);
        if (z.s < 0.1) rodIn(c); else { const s = z.s; place(rod, W3('pond', 0.9 - s * 0.8, Math.max(0.05, 1.2 - 4 * s * s), -1.6), 0, { rx: 1.2 + s * 4 }); }
        place(bucket, W3('pond', POND.bucket[0], 0, POND.bucket[1]), 0.4);
        rain({ op: 0.35 });
      },
    },
    // 75.96-77.87 "Pero falta lo mejor: un oso": you pat the fire out... and something big comes out of the bushes
    bear: {
      set: 'pond', dof: 0.0006, hand: 0.012, cap: 0.86,
      cam: (c) => { const k = sstep(76.9, 77.6, c.t); return { pos: at('pond', lerp(0.2, 1.2, k), 1.5, lerp(-4.2, -4.4, k)), look: at('pond', lerp(0.6, 4.0, k), lerp(1.7, 1.0, k), lerp(-0.9, 1.8, k)), fov: lerp(44, 50, k) }; },
      act(c) {
        const pat = Math.max(0, Math.sin(c.t * 10));
        guy(roy, c.t, 'pond', ...RP(), { yaw: lerp(Math.PI, 2.2, sstep(77.0, 77.6, c.t)), pose: 'idle', expr: c.t > 77.5 ? 'shock' : 'tired', look: [0.6, 0.1], hat: false, spikes: true, soot: 1, mouth: c.t > 77.5 ? 0.5 : 0 });
        if (c.t < 77.2) { const H = headUp(roy, 0, 0.5, 0); reach(roy, -1, H.clone().add(V(0.15, 0.1 + 0.12 * pat, 0.05))); reach(roy, 1, H.clone().add(V(-0.15, 0.1 + 0.12 * (1 - pat), 0.05))); }
        hairSmoke(c.t, 0.8); hairFire(c.t, 0.4 * (1 - sstep(76.6, 77.0, c.t)));
        const e = sstep(77.0, 77.85, c.t);
        bearAt(c.t, W3('pond', lerp(6.6, 4.2, e), 0, lerp(4.4, 1.6, e)), -2.3, { walk: e > 0 && e < 1 ? 1 : 0, speed: 3, expr: 'happy', look: [0.2, 0], ears: 1 });
        place(bucket, W3('pond', POND.bucket[0], 0, POND.bucket[1]), 0.4);
        rain({ op: 0.25 });
      },
    },
    // 77.87-79.50 "viene a robarte las truchas...": the bear tiptoes to your bucket and makes off with a trout in its mouth
    bear2: {
      set: 'pond', dof: 0.0008, hand: 0.012, cap: 0.86,
      cam: (c) => ({ pos: at('pond', lerp(4.4, 4.0, c.u), 0.9, lerp(-3.6, -3.2, c.u)), look: at('pond', 2.0, 0.9, 0.2), fov: 48 }),
      act(c) {
        const k = sstep(77.87, 78.6, c.t), got = c.t > T.truchas;
        const bp = W3('pond', lerp(4.2, 2.55, k) + (got ? 0.6 * sstep(T.truchas, 79.5, c.t) : 0), 0, lerp(1.6, 0.15, k));
        bearAt(c.t, bp, got ? -2.3 + 0.6 * sstep(T.truchas, 79.3, c.t) : -2.6, { walk: k > 0 && k < 1 ? 1 : 0, speed: 2, expr: got ? 'grin' : 'happy', look: [0, -0.3], ears: 1 });
        place(bucket, W3('pond', POND.bucket[0], 0, POND.bucket[1]), 0.4);
        if (got) { const m = bear.mouthPos(); place(fishHeld, m, bear.root.rotation.y + Math.PI / 2, { rz: 0.3 * Math.sin(c.t * 12) }); }
        guy(roy, c.t, 'pond', ...RP(), { yaw: 2.0, pose: got ? 'point' : 'stiff', expr: got ? 'angry' : 'shock', look: [0.6, -0.2], hat: false, spikes: true, soot: 1, mouth: got ? 0.5 : 0.3 });
        if (got) spr('anger', headUp(roy, 0.4, 0.5, 0.1), 0.16);
        hairSmoke(c.t, 0.5); rain({ op: 0.25 });
      },
    },
    // 79.50-81.55 "y tú le atizas con una rama.": you grab a branch and whack it on the head; it drops the fish and runs
    branch: {
      set: 'pond', dof: 0.0006, hand: 0.02, cap: 0.86,
      cam: (c) => ({ pos: at('pond', lerp(4.75, 4.5, c.u), lerp(1.45, 1.55, c.u), lerp(1.0, 0.8, c.u)), look: at('pond', 1.4, lerp(1.25, 1.35, c.u), -0.2), fov: 50 }),
      act(c) {
        const sw = sstep(79.75, T.atizas, c.t) * (1 - sstep(T.atizas + 0.15, T.atizas + 0.5, c.t)), hit = c.t > T.atizas;
        const won = c.t > 80.9;
        guy(roy, c.t, 'pond', 1.3, -0.2, { yaw: 1.7, pose: 'hold', expr: won ? 'smirk' : 'angry', look: won ? [0.1, 0.1] : [0.4, -0.2], hat: false, spikes: true, soot: 1, mouth: hit && !won ? 0.5 : 0.2, lean: 0.2 * sw });
        const sp = shoulder(roy, -1), dir = V(Math.sin(1.7), 0, Math.cos(1.7)), side = sp.clone().sub(roy.root.position).setY(0).normalize();
        const raise = sstep(79.5, 79.75, c.t) * (1 - sstep(T.atizas + 0.3, T.atizas + 0.8, c.t));
        const handP = sp.clone().addScaledVector(side, 0.22 * (1 - sw)).addScaledVector(dir, 0.28 + 0.22 * sw).add(V(0, lerp(lerp(0.05, 0.9, raise), 0.05, sw), 0));
        reach(roy, -1, handP); reach(roy, 1, handP.clone().add(V(0, -0.1, 0)));
        const tipDir = V(0, 1, 0).lerp(dir, sw).normalize(); place(branch, handP, 0); branch.quaternion.setFromUnitVectors(Yax, tipDir);
        const run = sstep(T.atizas + 0.3, 81.5, c.t);
        const bp = W3('pond', lerp(3.1, 7.5, run), 0, lerp(0.3, -4.5, run));
        bearAt(c.t, bp, run > 0 ? 2.4 : -1.6, { walk: run > 0 ? 1 : 0, speed: 6, expr: hit ? 'shock' : 'grin', look: [0, 0], ears: hit ? 0 : 1 });
        if (!hit) { const m = bear.mouthPos(); place(fishHeld, m, bear.root.rotation.y + Math.PI / 2, { rz: 0.3 * Math.sin(c.t * 12) }); }
        else { const s = c.t - T.atizas; place(fishHeld, W3('pond', 3.0, Math.max(0.08, 1.0 + 2 * s - 4.9 * s * s), 0.4), 0.4, { rz: s * 8 }); const hp = bear.head.getWorldPosition(V(0, 0, 0)); for (let i = 0; i < 3; i++) { const a = c.t * 6 + (i * Math.PI * 2) / 3; spr('star', hp.clone().add(V(Math.cos(a) * 0.4, 0.45, Math.sin(a) * 0.4)), 0.14); } }
        place(bucket, W3('pond', POND.bucket[0], 0, POND.bucket[1]), 0.4);
        rain({ op: 0.25 });
      },
    },
    // 81.55-83.27 "Sobreviviste a los siete.": the overlook at golden hour: you, scorched hat on, smiling
    record: {
      set: 'ridgeGold', dof: 0.0006, hand: 0.01, cap: 0.86,
      cam: (c) => { const a = lerp(0.5, -0.1, c.u); return { pos: at('ridge', ROY_R[0] + Math.sin(a) * 3.6, 1.2, ROY_R[1] + Math.cos(a) * 3.6), look: at('ridge', ROY_R[0], 2.0, ROY_R[1]), fov: 44 }; },
      act(c) { guy(roy, c.t, 'ridge', ...ROY_R, { yaw: 0.1, pose: c.t > 82.2 ? 'salute' : 'hips', expr: 'happy', look: [0, 0.1], soot: 0.4 }); },
    },
    // 83.27-86.91 "Dos de tus sombreros, chamuscados, acabaron en museos Guinness.": close on two scorched hats under the spotlights; pull back to the case and the visitors
    hats: {
      set: 'museum', dof: 0.0012, hand: 0.008, cap: 0.86,
      cam: (c) => { const k = sstep(83.27, 85.9, c.t); return { pos: at('museum', lerp(0.3, 1.6, k), lerp(1.95, 2.3, k), lerp(-0.9, 3.6, k)), look: at('museum', 0, lerp(1.7, 1.5, k), -2.4), fov: lerp(40, 46, k) }; },
      focus: () => W3('museum', 0, 1.7, -2.4),
      act(c) {
        guy(kid, c.t, 'museum', 1.1, 0.3, { face: [0, -2.4], pose: c.t > 85.0 ? 'point' : 'idle', expr: 'happy', mouth: c.t > 85.0 ? 0.5 : 0, look: [0, 0.3] });
        guy(mom, c.t, 'museum', 2.1, 0.7, { face: [0, -2.4], pose: 'idle', expr: c.t > 85.6 ? 'shock' : 'neutral', talk: 0, look: [0, 0.2] });
        guy(vis[0], c.t, 'museum', -1.9, 0.9, { face: [0, -2.4], pose: 'hips', expr: 'smirk' });
        for (const x of [-0.62, 0.62]) light(W3('museum', x, 3.2, -2.1), '#fff0d0', 6, 6, 1.4);
      },
    },
    // 86.91-89.19 "La probabilidad de que te caiga un rayo en la vida": one person in a crowd looks up at the sky; we rise, and the crowd goes on and on
    odds: {
      set: 'odds', dof: 0, hand: 0.006, cap: 0.86,
      cam: (c) => { const k = Math.pow(sstep(0, 1, c.u), 1.6); return { pos: at('odds', lerp(1.2, 4, k), lerp(2.4, 46, k), lerp(3.2, 26, k)), look: at('odds', 0, lerp(1.6, 0, k), 0), fov: lerp(44, 50, k) }; },
      act(c) { oddsCrowd(c); },
    },
    // 89.19-91.33 "es de una entre quince mil...": 15 000 people from high above; a spotlight picks out one of them... and the bolt finds him
    odds2: {
      set: 'odds', dof: 0, hand: 0.006, cap: 0.86,
      cam: (c) => ({ pos: at('odds', lerp(4, 6, c.u), lerp(70, 96, c.u), lerp(40, 52, c.u)), look: at('odds', 0, 0, lerp(-4, -8, c.u)), fov: 52 }),
      act(c) {
        oddsCrowd(c);
        const sp = sstep(T.una - 0.2, T.una + 0.15, c.t); od.userData.spot.opacity = 0.18 * sp; od.userData.pool.opacity = 0.5 * sp;
        const z = strike(c, 90.25, { flash: 0.3, shake: 0.02 });
        if (z.s >= 0 && z.s < 0.4) bolt(W3('odds', 10, 70, -20), W3('odds', 0, 1.9, 0), { seed: 141, r: 0.5 * (1 - z.s), br: 5, halo: 4 });
        if (z.s > 0) puffAt(smokeL, W3('odds', 0, 2.2, 0), c.t, { n: 5, rate: 0.6, rise: 4, s: 0.8, spread: 1, seed: 80 });
      },
    },
    // 91.33-94.71 "y a ti te tocó siete veces.": dusk on the ridge; seven bolts around you, one after another; you just touch your hat
    final: {
      set: 'ridgeDusk', dof: 0.0008, hand: 0.01, cap: 0.86,
      cam: (c) => { const k = sstep(0, 1, c.u); return { pos: at('ridge', lerp(2.4, 1.3, k), lerp(1.4, 1.95, k), lerp(2.6, -1.4, k)), look: at('ridge', ROY_R[0] - 0.1, lerp(2.4, 2.15, k), ROY_R[1]), fov: lerp(46, 40, k) }; },
      focus: () => headW(roy),
      act(c) {
        const smirk = c.t > 93.3;
        guy(roy, c.t, 'ridge', ...ROY_R, { yaw: 0.2, pose: c.t > 93.5 ? 'salute' : 'hips', expr: smirk ? 'smirk' : 'bored', look: smirk ? [0.15, 0.05] : [0.5, 0.3], soot: 0.5 });
        for (let i = 0; i < 7; i++) {
          const t0 = T.siete + i * 0.17, s = c.t - t0; if (s < 0 || s > 0.25) continue;
          const a = -0.5 + [3, 0, 5, 1, 6, 2, 4][i] * 0.07, d = 42 + 26 * hash(i, 3), g = W3('ridge', ROY_R[0] + Math.sin(a) * d, -48, ROY_R[1] - Math.cos(a) * d);
          bolt(g.clone().add(V(hash(i, 4) * 16 - 8, 120, -8)), g, { seed: 151 + i, r: 0.85 * (1 - s * 3), br: 4, halo: 6 });
          lightning(0.8 * (1 - s * 4)); c.flash = Math.max(c.flash, 0.12 * (1 - s * 4));
        }
        if (c.t > 93.9) { const p = headUp(roy, 0.1, 0.62, 0); sparks(c.t, 93.95, p, { n: 8, spd: 1.5, seed: 31, size: 0.08 }); puffAt(smokeL, p, c.t, { n: 3, rate: 0.6, rise: 0.8, s: 0.08, spread: 0.1, seed: 33 }); }
      },
    },
  };
  // the crowd's centre: one ordinary person (the 1 in 15 000) and eight neighbours, all looking up
  function oddsCrowd(c) {
    guy(crowd[0], c.t, 'odds', 0, 0, { yaw: 0.6, pose: 'idle', expr: c.t > 90.25 ? 'dizzy' : 'shock', look: [0, 0.8], headPitch: -0.3, xray: c.t > 90.25 && c.t < 90.65 && Math.floor((c.t - 90.25) / 0.06) % 2 === 0, mouth: 0.3 });
    const ring = [[1.3, 0.2], [-1.2, 0.5], [0.4, 1.4], [-0.6, -1.3], [1.1, -1.2], [-1.6, -0.6], [0.1, -2.0], [2.0, 1.2]];
    crowd.slice(1).forEach((p, i) => { const [x, z] = ring[i]; guy(p, c.t, 'odds', x, z, { yaw: hash(i, 9) * 6, pose: i % 3 ? 'idle' : 'talk', talk: i % 3 ? 0 : 1, expr: ['happy', 'neutral', 'bored', 'smirk'][i % 4] }); });
  }
  function bearAt(t, pos, yaw, o) { show(bear.root); bear.root.position.copy(pos); bear.root.rotation.set(0, yaw, 0); bear.update(t, { blink: blinkAt(t * 1.1 + 2), ...o }); for (const e of bear.eyes) e.white.visible = e.open.visible; }

  const camPos = (c) => { const d = shots[c.shot]; if (!d || !d.cam) return null; if (typeof d.cam === 'function') return V(...d.cam(c).pos); return null; };
  return {
    sets, shots, cards: CARDS, css: CSS, dbg: { roy, chief, bear, truck, tower, cloud },
    frame(t) {
      nSpr = 0; nGlow = 0; nLight = 0; nRope = 0; nB = 0; rainP = null;
      smokeL.length = 0; steamL.length = 0; dustL.length = 0;
      for (const s of sprites) s.visible = false;
      for (const s of glows) s.visible = false;
      for (const L of LIGHTS) L.intensity = 0;
      for (const r of ropes) r.visible = false;
      for (const m of bCores) m.visible = false;
      for (const m of bHalos) m.visible = false;
      for (const p of props) if (p !== hatRack && !hatsM.includes(p)) p.visible = false;
      hole.visible = false;
      for (const p of people) { p.root.rotation.order = 'XYZ'; p.root.rotation.set(0, p.root.rotation.y, 0); }
      if (L0.h !== undefined) { const L = ctx.lights; L.hemi.intensity = L0.h; L.hemi.color.copy(L0.hc); L.sun.intensity = L0.s; L.fill.intensity = L0.f; ctx.renderer.toneMappingExposure = L0.e; }
      truck.pw.visible = true; TW.glass.emissive.set('#000000'); STU.skyWin.material.color.set('#1a2440'); roadTree.userData.crown.rotation.z = 0;
      od.userData.spot.opacity = 0; od.userData.pool.opacity = 0;
    },
    after(t, c) { smoke.set(smokeL); steam.set(steamL); dust.set(dustL); rainUpdate(t, rainP ? camPos(c) : null); },
  };
}
