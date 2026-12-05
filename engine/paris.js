import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { mesh, toonMat, outline, canvasTex } from './toon.js';
import { textTex } from './swiss.js';

// Paris, 1911: paintings drawn in code (the Mona Lisa among them), a museum gallery, Haussmann
// facades, the Louvre, gas lamps, an Eiffel Tower on the horizon, and the props of the theft.

const hash = (i, k = 0) => { const x = Math.sin(i * 127.1 + k * 311.7 + 0.5) * 43758.5453; return x - Math.floor(x); };
const box = (w, h, d, mat, x = 0, y = 0, z = 0, th = 0.012) => { const m = outline(mesh(new RoundedBoxGeometry(w, h, d, 2, Math.min(w, h, d) * 0.12), mat), th); m.position.set(x, y, z); return m; };

// ---------------------------------------------------------------- paintings
function varnish(c, W, H, k = 0.3) {
  c.fillStyle = `rgba(150,110,40,${k * 0.5})`; c.fillRect(0, 0, W, H);
  const g = c.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.25, W / 2, H / 2, Math.max(W, H) * 0.75);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(20,10,0,${k * 1.4})`); c.fillStyle = g; c.fillRect(0, 0, W, H);
}

// the Mona Lisa, simplified: hazy landscape, dark dress, folded hands, the smile. wink: 0..1 closes her left eye
export function monaLisaDraw(c, W, H, wink = 0) {
  // landscape: blue-green distance fading to brown
  let g = c.createLinearGradient(0, 0, 0, H * 0.6);
  g.addColorStop(0, '#a9b99c'); g.addColorStop(0.45, '#c7c69a'); g.addColorStop(1, '#8f8a5a');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.fillStyle = '#7d978c';
  c.beginPath(); c.moveTo(0, H * 0.3); c.lineTo(W * 0.08, H * 0.2); c.lineTo(W * 0.16, H * 0.27); c.lineTo(W * 0.24, H * 0.17); c.lineTo(W * 0.3, H * 0.33); c.lineTo(0, H * 0.4); c.fill();
  c.beginPath(); c.moveTo(W, H * 0.24); c.lineTo(W * 0.9, H * 0.16); c.lineTo(W * 0.8, H * 0.26); c.lineTo(W * 0.72, H * 0.21); c.lineTo(W * 0.66, H * 0.36); c.lineTo(W, H * 0.42); c.fill();
  c.strokeStyle = '#d9cf9e'; c.lineWidth = W * 0.02; c.beginPath(); c.moveTo(W * 0.05, H * 0.5); c.bezierCurveTo(W * 0.15, H * 0.42, W * 0.02, H * 0.4, W * 0.18, H * 0.36); c.stroke();
  c.beginPath(); c.moveTo(W * 0.95, H * 0.48); c.bezierCurveTo(W * 0.82, H * 0.44, W * 0.95, H * 0.4, W * 0.84, H * 0.34); c.stroke();
  c.fillStyle = '#6b6236'; c.fillRect(0, H * 0.48, W, H * 0.52);
  // dress and shoulders
  c.fillStyle = '#2f2414';
  c.beginPath(); c.moveTo(W * 0.5, H * 0.4); c.bezierCurveTo(W * 0.22, H * 0.42, W * 0.1, H * 0.55, W * 0.02, H); c.lineTo(W * 0.98, H); c.bezierCurveTo(W * 0.9, H * 0.55, W * 0.78, H * 0.42, W * 0.5, H * 0.4); c.fill();
  // sleeves, golden brown with folds
  c.fillStyle = '#7a5a26';
  c.beginPath(); c.moveTo(W * 0.1, H * 0.7); c.bezierCurveTo(W * 0.2, H * 0.78, W * 0.38, H * 0.84, W * 0.55, H * 0.85); c.lineTo(W * 0.55, H * 0.95); c.bezierCurveTo(W * 0.35, H * 0.95, W * 0.16, H * 0.9, W * 0.05, H * 0.84); c.fill();
  c.beginPath(); c.moveTo(W * 0.9, H * 0.72); c.bezierCurveTo(W * 0.8, H * 0.8, W * 0.62, H * 0.84, W * 0.48, H * 0.86); c.lineTo(W * 0.48, H * 0.95); c.bezierCurveTo(W * 0.66, H * 0.94, W * 0.84, H * 0.9, W * 0.96, H * 0.84); c.fill();
  c.strokeStyle = 'rgba(40,25,5,0.5)'; c.lineWidth = 3;
  for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(W * (0.14 + i * 0.06), H * (0.76 + i * 0.01)); c.lineTo(W * (0.12 + i * 0.065), H * (0.9 + i * 0.005)); c.stroke(); }
  // neckline and chest
  c.fillStyle = '#c99a5e';
  c.beginPath(); c.moveTo(W * 0.33, H * 0.44); c.quadraticCurveTo(W * 0.5, H * 0.6, W * 0.67, H * 0.44); c.quadraticCurveTo(W * 0.5, H * 0.42, W * 0.33, H * 0.44); c.fill();
  c.fillStyle = '#b8894f'; c.fillRect(W * 0.44, H * 0.34, W * 0.12, H * 0.1);
  // hands: right over left
  c.fillStyle = '#d2a465';
  c.beginPath(); c.ellipse(W * 0.44, H * 0.86, W * 0.12, H * 0.035, -0.15, 0, 7); c.fill();
  c.fillStyle = '#ddb173';
  c.beginPath(); c.ellipse(W * 0.57, H * 0.84, W * 0.13, H * 0.04, 0.2, 0, 7); c.fill();
  c.strokeStyle = 'rgba(90,55,20,0.6)'; c.lineWidth = 2;
  for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(W * (0.62 + i * 0.022), H * 0.825); c.lineTo(W * (0.66 + i * 0.022), H * 0.86); c.stroke(); }
  // hair and veil
  c.fillStyle = '#24180e';
  c.beginPath(); c.moveTo(W * 0.5, H * 0.13); c.bezierCurveTo(W * 0.3, H * 0.13, W * 0.28, H * 0.3, W * 0.27, H * 0.47); c.lineTo(W * 0.35, H * 0.47); c.bezierCurveTo(W * 0.36, H * 0.32, W * 0.4, H * 0.2, W * 0.5, H * 0.19);
  c.bezierCurveTo(W * 0.6, H * 0.2, W * 0.64, H * 0.32, W * 0.65, H * 0.47); c.lineTo(W * 0.73, H * 0.47); c.bezierCurveTo(W * 0.72, H * 0.3, W * 0.7, H * 0.13, W * 0.5, H * 0.13); c.fill();
  // face
  g = c.createRadialGradient(W * 0.48, H * 0.26, W * 0.02, W * 0.5, H * 0.28, W * 0.16);
  g.addColorStop(0, '#e6bf80'); g.addColorStop(1, '#c4934f');
  c.fillStyle = g; c.beginPath(); c.ellipse(W * 0.5, H * 0.275, W * 0.135, H * 0.105, 0, 0, 7); c.fill();
  c.fillStyle = 'rgba(40,24,8,0.35)'; c.beginPath(); c.ellipse(W * 0.5, H * 0.17, W * 0.15, H * 0.025, 0, 0, 7); c.fill();
  // eyes (her left eye is on our right)
  const eye = (x, closed) => {
    c.fillStyle = '#efe0bc'; c.strokeStyle = '#2a1a0a'; c.lineWidth = 3;
    if (closed > 0.5) { c.beginPath(); c.moveTo(x - W * 0.035, H * 0.255); c.quadraticCurveTo(x, H * 0.268, x + W * 0.035, H * 0.255); c.stroke(); return; }
    c.beginPath(); c.ellipse(x, H * 0.255, W * 0.034, H * 0.011 * (1 - closed), 0, 0, 7); c.fill(); c.stroke();
    c.fillStyle = '#3a2412'; c.beginPath(); c.arc(x + W * 0.006, H * 0.255, H * 0.009 * (1 - closed * 0.6), 0, 7); c.fill();
    c.strokeStyle = 'rgba(60,35,10,0.6)'; c.beginPath(); c.moveTo(x - W * 0.04, H * 0.242); c.quadraticCurveTo(x, H * 0.236, x + W * 0.04, H * 0.242); c.stroke();
  };
  eye(W * 0.44, 0); eye(W * 0.56, wink);
  // nose and the smile
  c.strokeStyle = 'rgba(110,65,25,0.7)'; c.lineWidth = 3;
  c.beginPath(); c.moveTo(W * 0.5, H * 0.26); c.quadraticCurveTo(W * 0.485, H * 0.3, W * 0.495, H * 0.31); c.quadraticCurveTo(W * 0.51, H * 0.315, W * 0.52, H * 0.307); c.stroke();
  c.strokeStyle = '#7a3e22'; c.lineWidth = 4;
  c.beginPath(); c.moveTo(W * 0.455, H * 0.337); c.quadraticCurveTo(W * 0.5, H * (0.345 + 0.004 * wink), W * 0.548, H * (0.332 - 0.006 * wink)); c.stroke();
  varnish(c, W, H, 0.32);
}

export function monaLisaTex(wink = 0) { return canvasTex(400, 580, (c, W, H) => monaLisaDraw(c, W, H, wink)); }

// the back of the poplar panel: wood grain, a museum stamp and an inventory number
export function panelBackTex() {
  return canvasTex(400, 580, (c, W, H) => {
    c.fillStyle = '#b48a52'; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 70; i++) { c.strokeStyle = `rgba(90,55,20,${0.15 + hash(i, 3) * 0.25})`; c.lineWidth = 1 + hash(i, 4) * 3; const x = hash(i, 5) * W; c.beginPath(); c.moveTo(x, 0); c.bezierCurveTo(x + 20, H * 0.3, x - 20, H * 0.7, x + 10, H); c.stroke(); }
    c.fillStyle = '#8a6233'; c.fillRect(0, H * 0.28, W, 26); c.fillRect(0, H * 0.7, W, 26);
    c.save(); c.translate(W * 0.5, H * 0.5); c.rotate(-0.12);
    c.strokeStyle = '#26326a'; c.lineWidth = 7; c.beginPath(); c.arc(0, 0, 92, 0, 7); c.stroke(); c.lineWidth = 3; c.beginPath(); c.arc(0, 0, 76, 0, 7); c.stroke();
    c.fillStyle = '#26326a'; c.font = '900 34px "DejaVu Serif", serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText('MUSÉE', 0, -22); c.fillText('DU LOUVRE', 0, 20); c.restore();
    c.fillStyle = '#2a1a10'; c.font = 'italic 700 54px "DejaVu Serif", serif'; c.textAlign = 'center'; c.fillText('779', W * 0.5, H * 0.86);
  });
}

export function paintingDraw(c, W, H, kind, seed) {
  const r = (k) => hash(seed, k);
  if (kind === 'land') {
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#8fb0c8'); g.addColorStop(0.5, '#e6d6a8'); g.addColorStop(1, '#5a5a2a'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 4; i++) { c.fillStyle = 'rgba(255,250,235,0.6)'; c.beginPath(); c.ellipse(W * r(i), H * (0.12 + r(i + 9) * 0.15), W * 0.16, H * 0.05, 0, 0, 7); c.fill(); }
    const greens = ['#6a7a3a', '#4f6030', '#3a4a24', '#2e3a1c'];
    for (let l = 0; l < 4; l++) { c.fillStyle = greens[l]; c.beginPath(); c.moveTo(0, H); const y0 = H * (0.45 + l * 0.12); c.lineTo(0, y0); for (let x = 0; x <= 8; x++) c.lineTo(W * x / 8, y0 - H * 0.08 * Math.sin(x * 1.3 + r(l) * 6)); c.lineTo(W, H); c.fill(); }
    for (let i = 0; i < 5; i++) { const x = W * r(i + 20), y = H * (0.55 + r(i + 30) * 0.3); c.fillStyle = '#26301a'; c.beginPath(); c.arc(x, y - H * 0.1, W * 0.06, 0, 7); c.fill(); c.fillRect(x - 3, y - H * 0.1, 6, H * 0.1); }
  } else if (kind === 'portrait') {
    c.fillStyle = ['#1e1a14', '#2a2018', '#18202a'][Math.floor(r(1) * 3)]; c.fillRect(0, 0, W, H);
    c.fillStyle = ['#7a2a22', '#2a3a5a', '#3a4a2a', '#5a3a6a'][Math.floor(r(2) * 4)];
    c.beginPath(); c.moveTo(W * 0.5, H * 0.45); c.bezierCurveTo(W * 0.15, H * 0.5, W * 0.1, H * 0.7, W * 0.05, H); c.lineTo(W * 0.95, H); c.bezierCurveTo(W * 0.9, H * 0.7, W * 0.85, H * 0.5, W * 0.5, H * 0.45); c.fill();
    c.fillStyle = '#efe6d2'; c.beginPath(); c.ellipse(W * 0.5, H * 0.48, W * 0.16, H * 0.04, 0, 0, 7); c.fill();
    c.fillStyle = '#d8ad78'; c.beginPath(); c.ellipse(W * 0.5, H * 0.33, W * 0.13, H * 0.12, 0, 0, 7); c.fill();
    c.fillStyle = '#111'; c.beginPath(); c.ellipse(W * 0.5, H * 0.21, W * 0.18, H * 0.06, 0, 0, 7); c.fill();
    c.fillStyle = '#2a1a10'; c.fillRect(W * 0.45, H * 0.31, W * 0.03, H * 0.012); c.fillRect(W * 0.53, H * 0.31, W * 0.03, H * 0.012);
  } else if (kind === 'group') {
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#d8c08a'); g.addColorStop(1, '#4a3a22'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    const robes = ['#9a2a22', '#2a4a8a', '#d8b03a', '#3a6a3a', '#e8e0d0', '#6a2a5a'];
    const n = 3 + Math.floor(r(3) * 3);
    for (let i = 0; i < n; i++) {
      const x = W * (0.15 + 0.7 * i / (n - 1)), y = H * (0.5 + 0.1 * Math.sin(i * 2 + seed));
      c.fillStyle = robes[(i + seed) % robes.length]; c.beginPath(); c.moveTo(x, y); c.lineTo(x - W * 0.1, H * 0.95); c.lineTo(x + W * 0.1, H * 0.95); c.fill();
      c.fillStyle = '#d8ad78'; c.beginPath(); c.arc(x, y - H * 0.04, W * 0.04, 0, 7); c.fill();
      c.strokeStyle = 'rgba(255,220,120,0.6)'; c.lineWidth = 3; if (i === Math.floor(n / 2)) { c.beginPath(); c.arc(x, y - H * 0.04, W * 0.06, 0, 7); c.stroke(); }
    }
  } else if (kind === 'sea') {
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#5a6a7a'); g.addColorStop(0.55, '#d8c8a0'); g.addColorStop(0.56, '#3a5a6a'); g.addColorStop(1, '#1a2a30'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.fillStyle = '#2a1a10'; c.beginPath(); c.moveTo(W * 0.3, H * 0.62); c.lineTo(W * 0.7, H * 0.62); c.lineTo(W * 0.62, H * 0.7); c.lineTo(W * 0.36, H * 0.7); c.fill();
    c.fillStyle = '#efe6d2'; c.beginPath(); c.moveTo(W * 0.5, H * 0.25); c.lineTo(W * 0.5, H * 0.6); c.lineTo(W * 0.35, H * 0.58); c.fill(); c.beginPath(); c.moveTo(W * 0.52, H * 0.3); c.lineTo(W * 0.52, H * 0.6); c.lineTo(W * 0.66, H * 0.58); c.fill();
  } else {
    c.fillStyle = '#1e1810'; c.fillRect(0, 0, W, H);
    c.fillStyle = '#5a3a22'; c.fillRect(0, H * 0.62, W, H * 0.38);
    for (const [x, y, rr, col] of [[0.35, 0.56, 0.1, '#b8322a'], [0.52, 0.58, 0.08, '#d8a03a'], [0.62, 0.52, 0.09, '#6a8a3a'], [0.45, 0.48, 0.07, '#8a3a6a']]) { c.fillStyle = col; c.beginPath(); c.arc(W * x, H * y, W * rr, 0, 7); c.fill(); }
  }
  varnish(c, W, H, 0.28);
}

// a gilded frame around a canvas (w x h); returns the group with .canvas
export function framed(tex, w, h, { gold = '#c9a03a', bar = 0.1, depth = 0.08 } = {}) {
  const g = new THREE.Group();
  const cv = mesh(new THREE.PlaneGeometry(w, h), toonMat('#ffffff', { map: tex }), { cast: false }); cv.position.z = 0.01; g.add(cv); g.canvas = cv;
  const gm = toonMat(gold);
  for (const [bw, bh, x, y] of [[w + 2 * bar, bar, 0, (h + bar) / 2], [w + 2 * bar, bar, 0, -(h + bar) / 2], [bar, h, -(w + bar) / 2, 0], [bar, h, (w + bar) / 2, 0]]) g.add(box(bw, bh, depth, gm, x, y, depth / 2, 0.01));
  const back = mesh(new THREE.BoxGeometry(w, h, 0.02), toonMat('#3a2a1a'), { cast: false }); back.position.z = -0.002; g.add(back);
  return g;
}

export function painting(kind, seed, w, h, o = {}) {
  const res = 256, tex = canvasTex(res, Math.round(res * h / w), (c, W, H) => paintingDraw(c, W, H, kind, seed));
  return framed(tex, w, h, o);
}

// ---------------------------------------------------------------- materials for rooms
export function parquetTex(repeat = [4, 4]) {
  return canvasTex(512, 512, (c, W) => {
    c.fillStyle = '#8a5a30'; c.fillRect(0, 0, W, W);
    const s = W / 8;
    for (let y = -1; y < 9; y++) for (let x = 0; x < 8; x++) {
      const odd = (x + y) % 2;
      c.fillStyle = ['#9a6a3a', '#a87442', '#8e5e32', '#b07c4a'][(x * 3 + y * 5) % 4];
      c.save(); c.translate(x * s + s / 2, y * s + s / 2); c.rotate(odd ? Math.PI / 4 : -Math.PI / 4);
      c.fillRect(-s * 0.7, -s * 0.18, s * 1.4, s * 0.34); c.strokeStyle = 'rgba(40,20,5,0.5)'; c.lineWidth = 2; c.strokeRect(-s * 0.7, -s * 0.18, s * 1.4, s * 0.34); c.restore();
    }
  }, { repeat });
}

export function damaskTex(base = '#8e2b2b', motif = '#7a2222', repeat = [6, 3]) {
  return canvasTex(256, 256, (c, W) => {
    c.fillStyle = base; c.fillRect(0, 0, W, W); c.fillStyle = motif;
    for (const [x, y] of [[0.5, 0.5], [0, 0], [1, 0], [0, 1], [1, 1]]) {
      c.save(); c.translate(x * W, y * W);
      c.beginPath(); c.moveTo(0, -46); c.bezierCurveTo(30, -30, 30, 10, 0, 46); c.bezierCurveTo(-30, 10, -30, -30, 0, -46); c.fill();
      c.beginPath(); c.arc(0, 0, 12, 0, 7); c.fillStyle = base; c.fill(); c.fillStyle = motif; c.restore();
    }
  }, { repeat });
}

export function wallpaperTex(base = '#d8c9a0', motif = '#b8a878', repeat = [5, 2]) {
  return canvasTex(256, 256, (c, W) => {
    c.fillStyle = base; c.fillRect(0, 0, W, W);
    c.strokeStyle = motif; c.lineWidth = 6;
    for (let x = 0; x < 4; x++) { c.beginPath(); c.moveTo(x * 64 + 32, 0); c.lineTo(x * 64 + 32, W); c.stroke(); }
    c.fillStyle = motif; for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { c.beginPath(); c.arc(x * 64 + (y % 2 ? 0 : 32), y * 64 + 32, 8, 0, 7); c.fill(); }
  }, { repeat });
}

export function tileTex(a = '#c96a3a', b = '#b85a2e', repeat = [5, 5]) {
  return canvasTex(256, 256, (c, W) => {
    for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { c.fillStyle = (x + y) % 2 ? a : b; c.fillRect(x * 64, y * 64, 64, 64); c.strokeStyle = 'rgba(60,30,10,0.4)'; c.lineWidth = 3; c.strokeRect(x * 64, y * 64, 64, 64); }
  }, { repeat });
}

// ---------------------------------------------------------------- Paris outdoors
// a Haussmann building facing +z: stone, iron balconies on floors 2 and 5, a grey zinc mansard roof
export function haussmann({ w = 14, floors = 6, seed = 1, shop = null } = {}) {
  const g = new THREE.Group();
  const fh = 3.1, H = floors * fh, d = 10;
  const stone = ['#eadfc6', '#e6d8bb', '#efe4cc', '#e2d2b2'][seed % 4];
  const nW = Math.max(3, Math.round(w / 2.6));
  const tex = canvasTex(512, Math.round(512 * H / w), (c, W, Hc) => {
    c.fillStyle = stone; c.fillRect(0, 0, W, Hc);
    c.strokeStyle = 'rgba(120,100,70,0.25)'; c.lineWidth = 2;
    for (let y = 0; y < Hc; y += Hc / (floors * 4)) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
    const ph = Hc / floors, cw = W / nW;
    for (let f = 0; f < floors; f++) for (let i = 0; i < nW; i++) {
      const x = i * cw + cw * 0.28, y = Hc - (f + 1) * ph + ph * 0.18, ww = cw * 0.44, hh = ph * (f === 0 ? 0.78 : 0.62);
      if (f === 0) { c.fillStyle = shop && i > 0 && i < nW - 1 ? '#3a4a5a' : '#5a4a3a'; c.fillRect(x - cw * 0.08, y, ww + cw * 0.16, hh); continue; }
      c.fillStyle = '#e8dcc0'; c.fillRect(x - 6, y - 10, ww + 12, hh + 16);
      c.fillStyle = '#4a5a6a'; c.fillRect(x, y, ww, hh); c.fillStyle = '#7a8a9a'; c.fillRect(x + 3, y + 3, ww * 0.45, hh * 0.5);
      c.strokeStyle = '#f4efe2'; c.lineWidth = 4; c.strokeRect(x, y, ww, hh); c.beginPath(); c.moveTo(x + ww / 2, y); c.lineTo(x + ww / 2, y + hh); c.stroke();
      if (f === 1 || f === 4) { c.fillStyle = '#1e1e22'; c.fillRect(f === 4 ? 0 : x - 8, y + hh - 4, f === 4 ? W : ww + 16, 6); for (let k = 0; k < (f === 4 ? 60 : 8); k++) { const bx = (f === 4 ? 0 : x - 8) + k * (f === 4 ? W / 60 : (ww + 16) / 8); c.fillRect(bx, y + hh - 26, 2, 24); } c.fillRect(f === 4 ? 0 : x - 8, y + hh - 28, f === 4 ? W : ww + 16, 4); }
    }
    if (shop) { c.fillStyle = shop.color || '#2a4a3a'; c.fillRect(0, Hc - ph * 1.0, W, ph * 0.2); c.fillStyle = '#f4e6b0'; c.font = `900 ${Math.round(ph * 0.14)}px "DejaVu Serif", serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(shop.sign || 'CAFÉ', W / 2, Hc - ph * 0.9); }
  });
  const body = mesh(new THREE.BoxGeometry(w, H, d), [toonMat(stone), toonMat(stone), toonMat(stone), toonMat(stone), toonMat('#ffffff', { map: tex }), toonMat(stone)]);
  body.position.set(0, H / 2, -d / 2); g.add(outline(body, 0.03));
  // mansard roof: a trapezoid extruded along the width
  const s = new THREE.Shape(); s.moveTo(-d / 2, 0); s.lineTo(d / 2, 0); s.lineTo(d / 2 - 1.1, 2.6); s.lineTo(d / 2 - 2.4, 3.6); s.lineTo(-d / 2 + 2.4, 3.6); s.lineTo(-d / 2 + 1.1, 2.6); s.lineTo(-d / 2, 0);
  const rg = new THREE.ExtrudeGeometry(s, { depth: w, bevelEnabled: false }); rg.rotateY(Math.PI / 2); rg.translate(-w / 2, H, -d / 2);
  g.add(outline(mesh(rg, toonMat('#6f7a86')), 0.03));
  // dormers and chimneys
  for (let i = 0; i < nW; i++) { const dm = box(1.0, 1.3, 0.9, toonMat('#e8dcc0'), -w / 2 + (i + 0.5) * w / nW, H + 1.2, -0.7, 0.012); g.add(dm); const win = mesh(new THREE.PlaneGeometry(0.6, 0.8), toonMat('#4a5a6a'), { cast: false }); win.position.set(dm.position.x, H + 1.15, -0.24); g.add(win); }
  for (let i = 0; i < 2; i++) g.add(box(0.7, 1.6, 0.7, toonMat('#b86a4a'), -w / 2 + w * (0.25 + 0.5 * i), H + 4.0, -d / 2 + 0.6 * i, 0.012));
  return g;
}

// the Louvre's long wing facing +z: columns, tall windows, a pavilion roof; door at x = 0
export function louvreWing(len = 60) {
  const g = new THREE.Group();
  const H = 16, d = 14, stone = '#e9dcc0';
  const tex = canvasTex(2048, Math.round(2048 * H / len), (c, W, Hc) => {
    c.fillStyle = stone; c.fillRect(0, 0, W, Hc);
    c.strokeStyle = 'rgba(120,100,70,0.22)'; c.lineWidth = 2; for (let y = 0; y < Hc; y += Hc / 20) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
    const bay = W / (len / 4);
    for (let i = 0; i < len / 4; i++) {
      const x = i * bay;
      c.fillStyle = '#ddd0b2'; c.fillRect(x + bay * 0.04, Hc * 0.08, bay * 0.1, Hc * 0.84); c.fillRect(x + bay * 0.86, Hc * 0.08, bay * 0.1, Hc * 0.84);
      c.fillStyle = 'rgba(90,70,40,0.35)'; c.fillRect(x + bay * 0.13, Hc * 0.08, 3, Hc * 0.84);
      for (const [y0, hh] of [[0.12, 0.3], [0.56, 0.3]]) {
        if (Math.abs(i - len / 8) < 0.6 && y0 > 0.5) continue;
        c.fillStyle = '#4a5866'; c.beginPath(); c.moveTo(x + bay * 0.28, Hc * (y0 + hh)); c.lineTo(x + bay * 0.28, Hc * (y0 + 0.05)); c.arc(x + bay * 0.5, Hc * (y0 + 0.05), bay * 0.22, Math.PI, 0); c.lineTo(x + bay * 0.72, Hc * (y0 + hh)); c.fill();
        c.strokeStyle = '#f2ead6'; c.lineWidth = 5; c.stroke();
      }
    }
    c.fillStyle = '#d8c8a6'; c.fillRect(0, Hc * 0.47, W, Hc * 0.05); c.fillRect(0, 0, W, Hc * 0.05);
  });
  const body = mesh(new THREE.BoxGeometry(len, H, d), [toonMat(stone), toonMat(stone), toonMat(stone), toonMat(stone), toonMat('#ffffff', { map: tex }), toonMat(stone)]);
  body.position.set(0, H / 2, -d / 2); g.add(outline(body, 0.03));
  const s = new THREE.Shape(); s.moveTo(-d / 2, 0); s.lineTo(d / 2, 0); s.lineTo(d / 2 - 2.5, 4.5); s.lineTo(-d / 2 + 2.5, 4.5); s.lineTo(-d / 2, 0);
  const rg = new THREE.ExtrudeGeometry(s, { depth: len, bevelEnabled: false }); rg.rotateY(Math.PI / 2); rg.translate(-len / 2, H, -d / 2);
  g.add(outline(mesh(rg, toonMat('#5f6a76')), 0.03));
  // a pavilion with a tall dome-like roof at one end
  const pv = box(16, H + 2, d + 2, toonMat('#e4d6b8'), -len / 2 + 8, (H + 2) / 2, -d / 2, 0.03); g.add(pv);
  const roof = new THREE.CylinderGeometry(2.5, 9.5, 9, 4, 1); roof.rotateY(Math.PI / 4); roof.scale(1.1, 1, 1);
  const pr = outline(mesh(roof, toonMat('#56616d')), 0.03); pr.position.set(-len / 2 + 8, H + 2 + 4.5, -d / 2); g.add(pr);
  // the side door: an arch with a double wooden door
  const door = new THREE.Group(); door.position.set(0, 0, 0.02); g.add(door);
  const arch = new THREE.Shape(); arch.moveTo(-1.6, 0); arch.lineTo(-1.6, 3.4); arch.absarc(0, 3.4, 1.6, Math.PI, 0, true); arch.lineTo(1.6, 0); arch.lineTo(-1.6, 0);
  const frame = outline(mesh(new THREE.ShapeGeometry(arch), toonMat('#2a2018'), { cast: false }), 0.01); door.add(frame);
  const leafs = [];
  for (const sx of [-1, 1]) {
    const lg = new THREE.Group(); lg.position.set(sx * 1.45, 0, 0.03); door.add(lg);
    const leaf = box(1.42, 4.4, 0.1, toonMat('#3e5a3e'), -sx * 0.71, 2.2, 0, 0.012); lg.add(leaf);
    for (const y of [1.2, 3.0]) lg.add(box(1.1, 1.3, 0.06, toonMat('#334c34'), -sx * 0.71, y, 0.06, 0.008));
    leafs.push(lg);
  }
  door.leafs = leafs; g.door = door;
  return g;
}

export function gasLamp() {
  const g = new THREE.Group(), m = toonMat('#1f2a24');
  const p = new THREE.CylinderGeometry(0.06, 0.1, 3.6, 10); p.translate(0, 1.8, 0);
  g.add(outline(mesh(p, m), 0.01));
  g.add(box(0.36, 0.06, 0.36, m, 0, 3.62, 0, 0.008));
  const glass = mesh(new THREE.CylinderGeometry(0.2, 0.13, 0.5, 6), new THREE.MeshToonMaterial({ color: '#fff2c8', emissive: '#ffd890', emissiveIntensity: 0.5 })); glass.position.y = 3.9; g.add(outline(glass, 0.01));
  const cap = outline(mesh(new THREE.ConeGeometry(0.28, 0.3, 6), m), 0.01); cap.position.y = 4.3; g.add(cap);
  return g;
}

export function morrisColumn() {
  const g = new THREE.Group();
  const posters = canvasTex(1024, 512, (c, W, H) => {
    const cols = ['#e8c23a', '#d8443a', '#f2ead6', '#3a6aa8', '#e88a3a', '#f2ead6'];
    for (let i = 0; i < 6; i++) { c.fillStyle = cols[i]; c.fillRect(i * W / 6 + 6, 10, W / 6 - 12, H - 20); c.fillStyle = '#1a1a1a'; c.font = '900 40px "DejaVu Serif"'; c.textAlign = 'center'; c.fillText(['THÉÂTRE', 'CIRQUE', 'OPÉRA', 'BAL', 'CINÉMA', 'CONCERT'][i], i * W / 6 + W / 12, 90); c.fillRect(i * W / 6 + 30, 140, W / 6 - 60, 8); c.fillRect(i * W / 6 + 30, 170, W / 6 - 90, 8); }
  });
  const body = outline(mesh(new THREE.CylinderGeometry(0.75, 0.75, 3.2, 24), [toonMat('#ffffff', { map: posters }), toonMat('#2f4a3a'), toonMat('#2f4a3a')]), 0.012); body.position.y = 1.9; g.add(body);
  const base = outline(mesh(new THREE.CylinderGeometry(0.82, 0.86, 0.3, 24), toonMat('#2f4a3a')), 0.01); base.position.y = 0.15; g.add(base);
  const dome = outline(mesh(new THREE.SphereGeometry(0.85, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2), toonMat('#2f4a3a')), 0.012); dome.position.y = 3.5; dome.scale.y = 0.6; g.add(dome);
  const tip = outline(mesh(new THREE.ConeGeometry(0.12, 0.5, 10), toonMat('#2f4a3a')), 0.008); tip.position.y = 4.2; g.add(tip);
  return g;
}

export function kiosk() {
  const g = new THREE.Group();
  g.add(box(2.0, 2.2, 1.6, toonMat('#2f4a3a'), 0, 1.1, 0, 0.014));
  const shelf = box(2.1, 0.12, 0.6, toonMat('#3a2a1e'), 0, 1.0, 0.95, 0.01); g.add(shelf);
  const papers = canvasTex(512, 128, (c, W, H) => { for (let i = 0; i < 6; i++) { c.fillStyle = '#efe8d6'; c.fillRect(i * W / 6 + 4, 4, W / 6 - 8, H - 8); c.fillStyle = '#1a1a1a'; c.fillRect(i * W / 6 + 12, 14, W / 6 - 24, 14); for (let k = 0; k < 5; k++) c.fillRect(i * W / 6 + 12, 40 + k * 14, W / 6 - 24 - (k % 2) * 20, 6); } });
  const pp = mesh(new THREE.PlaneGeometry(2.0, 0.5), toonMat('#ffffff', { map: papers }), { cast: false }); pp.position.set(0, 1.08, 1.26); pp.rotation.x = -1.3; g.add(pp);
  const roof = outline(mesh(new THREE.CylinderGeometry(0.3, 1.7, 0.7, 6), toonMat('#2f4a3a')), 0.012); roof.position.y = 2.55; roof.scale.z = 0.8; g.add(roof);
  const sign = mesh(new THREE.PlaneGeometry(1.8, 0.4), toonMat('#ffffff', { map: textTex('JOURNAUX', { w: 512, h: 112, bg: '#e8c23a', fg: '#1a1a1a', font: '900 74px "DejaVu Serif", serif' }) }), { cast: false });
  sign.position.set(0, 2.0, 0.81); g.add(sign);
  return g;
}

export function planeTree(seed = 1) {
  const g = new THREE.Group();
  const tr = new THREE.CylinderGeometry(0.16, 0.24, 4.2, 9); tr.translate(0, 2.1, 0);
  g.add(outline(mesh(tr, toonMat('#8a7a5a')), 0.012));
  for (let i = 0; i < 5; i++) {
    const b = outline(mesh(new THREE.IcosahedronGeometry(1.4 + hash(seed, i) * 0.6, 1), toonMat(['#5f8a3a', '#6f9a44', '#557d34'][i % 3])), 0.016);
    b.position.set((hash(seed, i + 5) - 0.5) * 2.2, 4.6 + hash(seed, i + 9) * 1.4, (hash(seed, i + 13) - 0.5) * 2.2); g.add(b);
  }
  return g;
}

// the tower on the horizon (it was painted a reddish brown in 1911)
export function eiffel(h = 240) {
  const g = new THREE.Group(), m = toonMat('#8a5e44');
  const lattice = canvasTex(128, 128, (c, W) => { c.fillStyle = '#8a5e44'; c.fillRect(0, 0, W, W); c.strokeStyle = '#5a3a28'; c.lineWidth = 6; c.beginPath(); c.moveTo(0, 0); c.lineTo(W, W); c.moveTo(W, 0); c.lineTo(0, W); c.stroke(); c.strokeRect(0, 0, W, W); }, { repeat: [3, 8] });
  const lm = toonMat('#ffffff', { map: lattice });
  const seg = (r0, r1, y0, y1) => { const c = new THREE.CylinderGeometry(r1, r0, y1 - y0, 4, 1, true); c.rotateY(Math.PI / 4); c.translate(0, (y0 + y1) / 2, 0); const s = outline(mesh(c, lm), 0.4); s.material.side = THREE.DoubleSide; return s; };
  // four legs that meet at the first platform
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    const leg = new THREE.CylinderGeometry(h * 0.03, h * 0.05, h * 0.22, 4); leg.rotateY(Math.PI / 4);
    const l = outline(mesh(leg, lm), 0.4); l.position.set(sx * h * 0.12, h * 0.1, sz * h * 0.12); l.rotation.set(sz * 0.42, 0, -sx * 0.42); g.add(l);
  }
  g.add(box(h * 0.24, h * 0.02, h * 0.24, m, 0, h * 0.2, 0, 0.4));
  g.add(seg(h * 0.1, h * 0.05, h * 0.21, h * 0.38));
  g.add(box(h * 0.12, h * 0.012, h * 0.12, m, 0, h * 0.39, 0, 0.3));
  g.add(seg(h * 0.05, h * 0.012, h * 0.4, h * 0.86));
  g.add(box(h * 0.035, h * 0.02, h * 0.035, m, 0, h * 0.87, 0, 0.2));
  const sp = new THREE.CylinderGeometry(h * 0.002, h * 0.006, h * 0.12, 6); sp.translate(0, h * 0.94, 0); g.add(mesh(sp, m));
  return g;
}

// ---------------------------------------------------------------- props
export function trunk() {
  const g = new THREE.Group();
  const wood = toonMat('#6a4426'), band = toonMat('#3a2a1e'), brass = toonMat('#c9a03a');
  const W = 1.5, D = 1.05, H = 0.55;
  // an open-top box: bottom and four walls, so the false bottom can lift out of it
  g.add(box(W, 0.06, D, wood, 0, 0.03, 0, 0.01));
  for (const [w, d, x, z] of [[W, 0.05, 0, D / 2 - 0.025], [W, 0.05, 0, -D / 2 + 0.025], [0.05, D, W / 2 - 0.025, 0], [0.05, D, -W / 2 + 0.025, 0]]) g.add(box(w, H, d, wood, x, H / 2, z, 0.01));
  for (const x of [-0.45, 0.45]) g.add(box(0.07, H + 0.01, D + 0.02, band, x, H / 2, 0, 0.006));
  g.add(box(0.12, 0.1, 0.03, brass, 0, H - 0.08, D / 2 + 0.02, 0.005));
  // the lid hinges at the back edge
  const lid = new THREE.Group(); lid.position.set(0, H, -D / 2); g.add(lid);
  const top = new THREE.CylinderGeometry(D / 2, D / 2, W, 20, 1, false, 0, Math.PI); top.rotateZ(Math.PI / 2); top.scale(1, 0.45, 1);
  const lt = outline(mesh(top, wood), 0.01); lt.position.set(0, 0, D / 2); lid.add(lt);
  for (const x of [-0.45, 0.45]) { const b = outline(mesh(new THREE.TorusGeometry(D / 2 + 0.005, 0.018, 6, 20, Math.PI), band), 0.004); b.rotation.y = Math.PI / 2; b.scale.y = 0.45; b.position.set(x, 0, D / 2); lid.add(b); }
  // the false bottom: a board resting inside, with old clothes on top of it
  const fb = new THREE.Group(); fb.position.y = 0.22; g.add(fb);
  fb.add(box(W - 0.12, 0.03, D - 0.12, toonMat('#8a6236'), 0, 0, 0, 0.006));
  const cloth = mesh(new THREE.SphereGeometry(0.3, 14, 8), toonMat('#7a7a8a')); cloth.scale.set(1.3, 0.25, 0.7); cloth.position.set(-0.15, 0.05, 0); fb.add(outline(cloth, 0.008));
  const cloth2 = mesh(new THREE.SphereGeometry(0.22, 14, 8), toonMat('#a8603a')); cloth2.scale.set(1.2, 0.3, 0.8); cloth2.position.set(0.25, 0.06, 0.05); fb.add(outline(cloth2, 0.008));
  g.lid = lid; g.fb = fb;
  return g;
}

export function easel() {
  const g = new THREE.Group(), m = toonMat('#8a6236');
  for (const [x, rz] of [[-0.3, -0.12], [0.3, 0.12]]) { const l = box(0.06, 1.9, 0.06, m, x, 0.95, 0, 0.006); l.rotation.z = rz; g.add(l); }
  const back = box(0.06, 1.8, 0.06, m, 0, 0.9, -0.45, 0.006); back.rotation.x = 0.28; g.add(back);
  g.add(box(0.8, 0.05, 0.1, m, 0, 0.85, 0.04, 0.006));
  const cv = box(0.7, 0.55, 0.03, toonMat('#f2ead6'), 0, 1.15, 0.06, 0.006); cv.rotation.x = -0.1; g.add(cv);
  return g;
}

// a door that swings on its left edge; .leaf is the pivot group
export function door({ w = 1.0, h = 2.2, color = '#4a3a2a', knob = '#c9a03a' } = {}) {
  const g = new THREE.Group();
  const fr = toonMat('#2a2018');
  for (const [bw, bh, x, y] of [[w + 0.24, 0.12, 0, h + 0.06], [0.12, h, -w / 2 - 0.06, h / 2], [0.12, h, w / 2 + 0.06, h / 2]]) g.add(box(bw, bh, 0.16, fr, x, y, 0, 0.008));
  const leaf = new THREE.Group(); leaf.position.set(-w / 2, 0, 0); g.add(leaf);
  leaf.add(box(w, h, 0.06, toonMat(color), w / 2, h / 2, 0, 0.01));
  for (const y of [h * 0.3, h * 0.72]) leaf.add(box(w * 0.7, h * 0.3, 0.03, toonMat(color), w / 2, y, 0.04, 0.006));
  const k = outline(mesh(new THREE.SphereGeometry(0.045, 10, 8), toonMat(knob)), 0.005); k.position.set(w - 0.12, h * 0.47, 0.07); leaf.add(k);
  g.leaf = leaf;
  return g;
}

// a sheet of paper with handwriting; .write(k) reveals the signature (0..1)
export function letter() {
  const W = 512, H = 680;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const c = cv.getContext('2d');
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const draw = (k) => {
    c.fillStyle = '#f3ead2'; c.fillRect(0, 0, W, H);
    c.strokeStyle = 'rgba(150,130,100,0.35)'; c.lineWidth = 2; for (let y = 90; y < H; y += 44) { c.beginPath(); c.moveTo(30, y); c.lineTo(W - 30, y); c.stroke(); }
    c.fillStyle = '#1e2a4a'; c.font = 'italic 34px "DejaVu Serif", serif';
    c.fillText('Firenze,', 300, 70);
    const lines = ['Egregio Signore,', 'possiedo un quadro', 'di grande valore', 'che deve tornare', 'in Italia...'];
    lines.forEach((s, i) => c.fillText(s, 40, 128 + i * 44));
    c.save(); c.beginPath(); c.rect(0, 420, 130 + (W - 130) * k, 200); c.clip();
    c.font = 'italic 700 78px "DejaVu Serif", serif'; c.fillText('Leonardo', 120, 540); c.restore();
    if (k > 0.98) { c.strokeStyle = '#1e2a4a'; c.lineWidth = 4; c.beginPath(); c.moveTo(130, 565); c.bezierCurveTo(260, 590, 380, 540, 470, 560); c.stroke(); }
    tex.needsUpdate = true;
  };
  draw(0);
  const m = mesh(new THREE.PlaneGeometry(0.42, 0.56), toonMat('#ffffff', { map: tex }), { cast: false });
  m.rotation.x = -Math.PI / 2;
  let last = -1;
  m.write = (k) => { const q = Math.round(Math.min(1, Math.max(0, k)) * 24) / 24; if (q !== last) { last = q; draw(q); } };
  return m;
}
