// bandeja: «Spider-Man» (Sam Raimi, 2002). The cafeteria catch, the one with Peter Parker's brand-new reflexes, was no digital
// effect: the actor's hand was glued to the tray and he caught the food for real, take after take (156, says the effects
// chief). You are the actor who plays Peter Parker: a generic toon of our own (thin, 25 looking 17, abundant black curls, big
// ears, a snub nose with freckles, NO glasses; a mustard-and-brown striped T-shirt under an open heather-grey hoodie, white
// canvas trainers, a black digital watch). The tray is OURS: mint-green plastic with compartments, glued to the right palm with
// shiny threads of clear glue; a red arrow sign «PEGAMENTO» marks what is fake.
// The others (generic toons, no likeness, name tags on screen): the actress of Mary Jane (dark brown hair in a high ponytail
// with a yellow scrunchie and a straight fringe, NO red hair; a light denim jacket, a bottle-green skirt), the director (a navy
// cap worn backwards, a red sleeveless puffer over flannel, headphones round the neck, a white megaphone; no suit, no tie), the
// effects chief (bald, black goatee, rectangular glasses, a khaki vest with many pockets, a stopwatch on a cord), the studio
// executive (a charcoal suit with shoulder pads, a wide maroon tie, a flip phone, giant prop scissors, a film can «COMEDOR»),
// the 2001 crew and extras, the 2002 press operators, and the spider: a round BROWN toon spider later painted teal and orange
// (OUR colours, never red and blue, no web pattern).
// Nothing from the film, Marvel or Sony is recreated: no suit, mask, web, web-shooters or spider logo, no school, lab or flat of
// the film, no glasses or red hair, no bite, no kiss, no New York landmarks, no logos, lettering, music or shots. The hero never
// appears. Every gag text uses the channel lettering (Inter Display 900).
// Sets: the cafeteria set inside a Culver City sound stage (2001) with, behind its left flat, the prop table, the stage clock and
// the apple boxes, and in front of it the crew and the video village; the DVD commentary room (2002); the studio lift (2001); a
// newspaper press (May 2002); an entomologist's spider test room.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { Character } from '../character.js';
import * as F from '../fruita.js';
import * as K from '../kit.js';
import * as RIG from '../rig.js';
import { people } from '../people.js';
import { mesh, toonMat, outline, outlineMat, canvasTex } from '../toon.js';
import { smooth, lerp } from '../timeline.js';

const hash = (i, k = 0) => { const x = Math.sin(i * 127.1 + k * 311.7 + 0.5) * 43758.5453; return x - Math.floor(x); };
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const sstep = (a, b, x) => smooth((x - a) / (b - a));
const pulse = (t, a, b, e = 0.12) => sstep(a, a + e, t) * (1 - sstep(b - e, b, t));
const clamp01 = (x) => Math.max(0, Math.min(1, x));
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const box = F.box;
const PI = Math.PI;
const cylM = (r0, r1, h, col, x = 0, y = 0, z = 0, th = 0.01, seg = 24) => { const m = mesh(new THREE.CylinderGeometry(r0, r1, h, seg), typeof col === 'string' ? toonMat(col) : col); m.position.set(x, y, z); return th ? outline(m, th) : m; };
const glowMat = (col, o = {}) => new THREE.MeshBasicMaterial({ color: col, toneMapped: false, ...o });
const plane = (w, h, mat, x = 0, y = 0, z = 0) => { const m = mesh(new THREE.PlaneGeometry(w, h), mat, { cast: false }); m.position.set(x, y, z); return m; };
const flat = (w, d, col, x = 0, y = 0.01, z = 0) => { const m = plane(w, d, typeof col === 'string' ? toonMat(col) : col); m.rotation.x = -PI / 2; m.position.set(x, y, z); return m; };
const rbox = (w, h, d, r, col, x = 0, y = 0, z = 0, th = 0.01) => { const m = mesh(new RoundedBoxGeometry(w, h, d, 3, r), typeof col === 'string' ? toonMat(col) : col); m.position.set(x, y, z); return th ? outline(m, th) : m; };
const ball = (r, col, x = 0, y = 0, z = 0, th = 0.006, seg = 18) => { const m = mesh(new THREE.SphereGeometry(r, seg, Math.max(8, Math.round(seg * 0.75))), typeof col === 'string' ? toonMat(col) : col); m.position.set(x, y, z); return th ? outline(m, th) : m; };
const tube = (a, b, r, col, th = 0.004, seg = 8) => { const d = b.clone().sub(a), L = d.length(); const m = cylM(r, r, L, col, 0, 0, 0, th, seg); m.position.copy(a).add(b).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); return m; };
const curveTube = (pts, r, col, th = 0.004) => outline(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), Math.max(8, pts.length * 4), r, 6), typeof col === 'string' ? toonMat(col) : col), th);
const FONT = '"DejaVu Sans", sans-serif', CH = '"Inter Display", "DejaVu Sans", sans-serif';
const popK = (t, t0, d = 0.25) => { const u = clamp01((t - t0) / d); return u <= 0 ? 0 : u >= 1 ? 1 : 1 + 0.35 * Math.sin(u * PI) * (1 - u) * 2 - (1 - u) * (1 - u) * (1 - u); };
const q20 = (x) => Math.round(x * 20) / 20;
const wob = (x, hz = 3, d = 0.3) => (x > 0 ? Math.exp(-x / d) * Math.sin(2 * PI * hz * x) : 0);
const kf = (t, ks) => { if (t <= ks[0][0]) return ks[0][1]; for (let i = 1; i < ks.length; i++) if (t < ks[i][0]) { const [a, va] = ks[i - 1], [b, vb] = ks[i]; return lerp(va, vb, smooth((t - a) / (b - a))); } return ks[ks.length - 1][1]; };
// a keyed Vector3 path: [[t, [x, y, z]], ...] (smooth between keys)
const kv = (t, ks) => { if (t <= ks[0][0]) return V(...ks[0][1]); for (let i = 1; i < ks.length; i++) if (t < ks[i][0]) { const [a, va] = ks[i - 1], [b, vb] = ks[i], u = smooth((t - a) / (b - a)); return V(lerp(va[0], vb[0], u), lerp(va[1], vb[1], u), lerp(va[2], vb[2], u)); } return V(...ks[ks.length - 1][1]); };

// ---------------------------------------------------------------- canvas art
const mkCanvas = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); return c; };
const texOf = (cv) => { const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
const tex = (w, h, draw) => texOf(mkCanvas(w, h, draw));
const rtex = (w, h, draw, rx = 1, ry = 1) => { const t = tex(w, h, draw); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); return t; };
function letter(c, s, x, y, size, col = '#111', font = CH, w = 900) { c.fillStyle = col; c.font = `${w} ${size}px ${font}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, x, y); }
function fitLetter(c, s, x, y, maxW, size, col = '#111', font = CH, w = 900) { let z = size; c.font = `${w} ${z}px ${font}`; while (z > 6 && c.measureText(s).width > maxW) { z -= 1; c.font = `${w} ${z}px ${font}`; } letter(c, s, x, y, z, col, font, w); return z; }
function chLetter(c, s, x, y, maxW, size, col = '#ffffff', sw = 0.16) { let z = size; c.font = `900 ${z}px ${CH}`; while (z > 6 && c.measureText(s).width > maxW) { z -= 1; c.font = `900 ${z}px ${CH}`; }
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; if (sw > 0) { c.lineWidth = z * sw; c.strokeStyle = '#111'; c.strokeText(s, x, y); } c.fillStyle = col; c.fillText(s, x, y); return z; }
const rr = (c, x, y, w, h, r) => { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); };
const signDraw = (s, bg, fg, sub) => (c, W, H) => { c.fillStyle = bg; c.fillRect(0, 0, W, H); c.strokeStyle = fg; c.lineWidth = Math.max(4, H / 18); c.strokeRect(H / 18, H / 18, W - H / 9, H - H / 9);
  fitLetter(c, s, W / 2, sub ? H * 0.4 : H / 2 + 3, W * 0.84, H * (sub ? 0.4 : 0.56), fg); if (sub) fitLetter(c, sub, W / 2, H * 0.74, W * 0.8, H * 0.2, fg, CH, 800); };
// school linoleum: cream speckled tiles with a teal tile every so often
const linoDraw = (c, W, H) => { const n = 4, s = W / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const teal = (i + 2 * j) % 5 === 0;
    c.fillStyle = teal ? '#58a89a' : (i + j) % 2 ? '#efe4cc' : '#e8dcc0'; c.fillRect(i * s, j * s, s, s);
    for (let k = 0; k < 70; k++) { c.fillStyle = hash(k + i * 70 + j * 300, 3) > 0.5 ? 'rgba(120,90,60,0.22)' : 'rgba(255,255,255,0.35)'; c.fillRect(i * s + hash(k, i + 9 * j) * s, j * s + hash(k, 2 + i + 9 * j) * s, 2 + 3 * hash(k, 5), 2 + 2 * hash(k, 6)); }
    c.strokeStyle = 'rgba(90,70,50,0.35)'; c.lineWidth = 2; c.strokeRect(i * s, j * s, s, s); } };
// painted cinder block (cream) with a teal wainscot band low down
const blockDraw = (c, W, H) => { c.fillStyle = '#efe4c8'; c.fillRect(0, 0, W, H); c.strokeStyle = 'rgba(120,100,70,0.28)'; c.lineWidth = 3;
  const rows = 10; for (let r = 0; r < rows; r++) { const y = r * H / rows; c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); for (let k = 0; k < 4; k++) { const x = (k + (r % 2) * 0.5) * W / 4; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + H / rows); c.stroke(); } }
  c.fillStyle = '#4e9a8e'; c.fillRect(0, H * 0.7, W, H * 0.3); c.fillStyle = '#c8643a'; c.fillRect(0, H * 0.68, W, H * 0.035); };
// the back of a flat: unpainted plywood, studs, a spray stencil
const plyDraw = (label) => (c, W, H) => { c.fillStyle = '#d8b88a'; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 60; i++) { c.strokeStyle = `rgba(150,100,50,${0.08 + 0.1 * hash(i, 2)})`; c.lineWidth = 2; c.beginPath(); const y = hash(i, 1) * H; c.moveTo(0, y); for (let x = 0; x <= W; x += 20) c.lineTo(x, y + 6 * Math.sin(x * 0.02 + i)); c.stroke(); }
  c.fillStyle = '#b89060'; for (let x = 0; x < W; x += W / 4) c.fillRect(x, 0, 18, H); c.fillRect(0, H * 0.48, W, 16);
  if (label) { c.save(); c.translate(W * 0.5, H * 0.28); c.rotate(-0.03); c.font = `900 ${Math.round(H * 0.07)}px ${CH}`; c.textAlign = 'center'; c.fillStyle = 'rgba(20,20,24,0.82)';
    label.split('\n').forEach((s, i) => c.fillText(s, 0, i * H * 0.085)); c.restore(); } };
// the painted backdrop behind the windows: a generic brick street, a school bus, trees (no landmarks)
const backdropDraw = (c, W, H) => { const g = c.createLinearGradient(0, 0, 0, H * 0.55); g.addColorStop(0, '#8ec4ec'); g.addColorStop(1, '#d8ecf4'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 5; i++) { c.fillStyle = 'rgba(255,255,255,0.75)'; c.beginPath(); c.ellipse(120 + i * 210, 60 + 25 * hash(i, 2), 70, 22, 0, 0, 7); c.fill(); }
  const B = [['#b8583a', 0, 230], ['#c8764a', 200, 190], ['#9a4a34', 370, 250], ['#c86a44', 560, 200], ['#a85a3e', 740, 240], ['#bc6a48', 900, 210]];
  for (const [col, x, h] of B) { c.fillStyle = col; c.fillRect(x, H * 0.62 - h, 190, h + 40); c.fillStyle = 'rgba(0,0,0,0.12)'; for (let y = H * 0.62 - h; y < H * 0.62; y += 10) c.fillRect(x, y, 190, 2);
    c.fillStyle = '#f4e8c8'; for (let r = 0; r < 3; r++) for (let k = 0; k < 3; k++) { const wx = x + 22 + k * 58, wy = H * 0.62 - h + 24 + r * 58; if (wy > H * 0.62 - 70) continue; c.fillRect(wx, wy, 34, 40); c.fillStyle = '#5a7aa0'; c.fillRect(wx + 4, wy + 4, 26, 32); c.fillStyle = '#f4e8c8'; } }
  c.fillStyle = '#7a7a80'; c.fillRect(0, H * 0.62, W, H * 0.06); c.fillStyle = '#5a5a60'; c.fillRect(0, H * 0.68, W, H * 0.32);
  for (const x of [80, 470, 860]) { c.fillStyle = '#5a3a22'; c.fillRect(x, H * 0.45, 14, H * 0.2); c.fillStyle = '#4a8a3a'; c.beginPath(); c.arc(x + 7, H * 0.42, 62, 0, 7); c.fill(); c.fillStyle = '#5aa04a'; c.beginPath(); c.arc(x - 20, H * 0.45, 40, 0, 7); c.fill(); }
  c.fillStyle = '#f4c020'; rr(c, 560, H * 0.6, 300, 90, 14); c.fill(); c.fillStyle = '#2a2a2a'; for (let k = 0; k < 6; k++) c.fillRect(580 + k * 44, H * 0.62, 34, 30); c.beginPath(); c.arc(610, H * 0.7, 18, 0, 7); c.arc(800, H * 0.7, 18, 0, 7); c.fill(); };
// a corkboard with plain-text flyers
const corkDraw = (c, W, H) => { c.fillStyle = '#c89a62'; c.fillRect(0, 0, W, H); for (let i = 0; i < 700; i++) { c.fillStyle = ['rgba(120,74,32,0.5)', 'rgba(230,190,130,0.5)'][i % 2]; c.beginPath(); c.arc(hash(i, 1) * W, hash(i, 2) * H, 1 + 2 * hash(i, 3), 0, 7); c.fill(); }
  const F = [['BAILE DE\nPRIMAVERA', '#f4a0c0', 30, 30, 200, 150, -0.05], ['CLUB DE\nAJEDREZ', '#fff4b0', 250, 40, 180, 130, 0.04], ['FOTOS DEL\nANUARIO', '#b0e0f4', 60, 200, 190, 120, 0.03], ['¡NO\nCORRER!', '#ffffff', 280, 190, 160, 130, -0.04]];
  for (const [s, bg, x, y, w, h, r] of F) { c.save(); c.translate(x + w / 2, y + h / 2); c.rotate(r); c.fillStyle = bg; c.fillRect(-w / 2, -h / 2, w, h); c.fillStyle = '#c8322a'; c.beginPath(); c.arc(0, -h / 2 + 10, 7, 0, 7); c.fill();
    s.split('\n').forEach((l, i, A) => fitLetter(c, l, 0, (i - (A.length - 1) / 2) * 38 + 6, w - 20, 34, '#222')); c.restore(); } };
const menuDraw = (c, W, H) => { c.fillStyle = '#1e3a2e'; c.fillRect(0, 0, W, H); c.strokeStyle = '#c8a060'; c.lineWidth = 14; c.strokeRect(7, 7, W - 14, H - 14);
  fitLetter(c, 'MENÚ DEL DÍA', W / 2, 52, W - 60, 56, '#ffe9a0');
  [['PIZZA', '1,50'], ['HAMBURGUESA', '2,00'], ['PURÉ Y GUISANTES', '1,25'], ['FRUTA', '0,50']].forEach(([a, b], i) => { c.font = `800 34px ${CH}`; c.textAlign = 'left'; c.fillStyle = '#f4f0e4'; c.fillText(a, 40, 118 + i * 44); c.textAlign = 'right'; c.fillText(b + ' $', W - 40, 118 + i * 44); }); };
// grey acoustic foam: pyramids
const foamDraw = (c, W, H) => { const n = 8, s = W / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const x = i * s, y = j * s;
    const tri = (pts, col) => { c.fillStyle = col; c.beginPath(); c.moveTo(...pts[0]); c.lineTo(...pts[1]); c.lineTo(...pts[2]); c.closePath(); c.fill(); };
    const m = [x + s / 2, y + s / 2]; tri([[x, y], [x + s, y], m], '#7a7e88'); tri([[x + s, y], [x + s, y + s], m], '#5e626c'); tri([[x, y + s], [x + s, y + s], m], '#4a4e58'); tri([[x, y], [x, y + s], m], '#6a6e78'); } };
const woodPanel = (c, W, H) => { c.fillStyle = '#8a5a34'; c.fillRect(0, 0, W, H); for (let i = 0; i < 40; i++) { c.strokeStyle = `rgba(60,30,10,${0.1 + 0.12 * hash(i, 4)})`; c.lineWidth = 2; c.beginPath(); const x = hash(i, 2) * W; c.moveTo(x, 0); for (let y = 0; y <= H; y += 16) c.lineTo(x + 5 * Math.sin(y * 0.03 + i), y); c.stroke(); }
  c.strokeStyle = 'rgba(40,20,8,0.6)'; c.lineWidth = 6; for (let x = 0; x <= W; x += W / 3) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke(); } c.strokeRect(W * 0.08, H * 0.06, W * 0.84, H * 0.38); c.strokeRect(W * 0.08, H * 0.52, W * 0.84, H * 0.42); };
const carpetDraw = (c, W, H) => { c.fillStyle = '#6a2a34'; c.fillRect(0, 0, W, H); for (let i = 0; i < 900; i++) { c.fillStyle = hash(i, 3) > 0.5 ? 'rgba(255,220,180,0.06)' : 'rgba(0,0,0,0.08)'; c.fillRect(hash(i, 1) * W, hash(i, 2) * H, 3, 3); }
  c.strokeStyle = 'rgba(220,180,90,0.35)'; c.lineWidth = 4; for (let x = 0; x < W; x += 64) for (let y = 0; y < H; y += 64) { c.beginPath(); c.moveTo(x + 32, y + 8); c.lineTo(x + 56, y + 32); c.lineTo(x + 32, y + 56); c.lineTo(x + 8, y + 32); c.closePath(); c.stroke(); } };
const concreteDraw = (base) => (c, W, H) => { c.fillStyle = base; c.fillRect(0, 0, W, H); for (let i = 0; i < 500; i++) { c.fillStyle = hash(i, 7) > 0.5 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.08)'; c.beginPath(); c.arc(hash(i, 1) * W, hash(i, 2) * H, 2 + 8 * hash(i, 3), 0, 7); c.fill(); }
  c.strokeStyle = 'rgba(0,0,0,0.18)'; c.lineWidth = 3; c.strokeRect(0, 0, W, H); };
const stripeTee = (c, W, H) => { const n = 9; for (let i = 0; i < n; i++) { c.fillStyle = i % 2 ? '#7a4a26' : '#e0a83a'; c.fillRect(0, i * H / n, W, H / n + 1); } };
// the open heather-grey hoodie over the striped T-shirt, wrapped round the torso capsule (its front centre is at u = 0.25)
const hoodieDraw = (c, W, H) => { c.fillStyle = '#9a9aa4'; c.fillRect(0, 0, W, H); for (let i = 0; i < 2600; i++) { c.fillStyle = hash(i, 5) > 0.5 ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.12)'; c.fillRect(hash(i, 1) * W, hash(i, 2) * H, 2, 4); }
  const x0 = W * 0.25 - W * 0.085, w = W * 0.17, n = 9; for (let i = 0; i < n; i++) { c.fillStyle = i % 2 ? '#7a4a26' : '#e0a83a'; c.fillRect(x0, H * 0.08 + i * H * 0.84 / n, w, H * 0.84 / n + 1); }
  c.fillStyle = '#6a6a74'; c.fillRect(x0 - 5, 0, 7, H); c.fillRect(x0 + w - 2, 0, 7, H); c.fillStyle = '#c8c8d0'; for (let y = 6; y < H; y += 14) { c.fillRect(x0 - 4, y, 4, 6); c.fillRect(x0 + w, y, 4, 6); }
  c.fillStyle = '#7a7a84'; c.fillRect(W * 0.42, H * 0.82, W * 0.3, H * 0.04); };
const heather = (base) => (c, W, H) => { c.fillStyle = base; c.fillRect(0, 0, W, H); for (let i = 0; i < 1600; i++) { c.fillStyle = hash(i, 5) > 0.5 ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.12)'; c.fillRect(hash(i, 1) * W, hash(i, 2) * H, 2, 4); } };
const denimDraw = (base) => (c, W, H) => { c.fillStyle = base; c.fillRect(0, 0, W, H); for (let i = -H; i < W; i += 5) { c.strokeStyle = 'rgba(255,255,255,0.08)'; c.lineWidth = 2; c.beginPath(); c.moveTo(i, 0); c.lineTo(i + H, H); c.stroke(); } };
const quiltDraw = (base) => (c, W, H) => { c.fillStyle = base; c.fillRect(0, 0, W, H); for (let i = 0; i < 7; i++) { const y = i * H / 7; const g = c.createLinearGradient(0, y, 0, y + H / 7); g.addColorStop(0, 'rgba(255,255,255,0.14)'); g.addColorStop(0.7, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.25)'); c.fillStyle = g; c.fillRect(0, y, W, H / 7); } };
const plaidDraw = (a, b) => (c, W, H) => { c.fillStyle = a; c.fillRect(0, 0, W, H); c.globalAlpha = 0.45; c.fillStyle = b; for (let i = 0; i < 6; i++) { c.fillRect(i * W / 6, 0, W / 14, H); c.fillRect(0, i * H / 6, W, H / 14); } c.globalAlpha = 1; };

// our actor drawn (the newspaper front page, the monitors, the TV): head centre (x, y), radius r. o.tray: the mint tray in his
// right hand with the food (o.food 0..4 on it); o.mj: Mary Jane in his left arm
function actorArt(c, x, y, r, o = {}) {
  c.save(); c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = '#111'; c.lineWidth = r * 0.07;
  // body
  c.fillStyle = '#e0a83a'; rr(c, x - r * 0.6, y + r * 0.85, r * 1.2, r * 1.5, r * 0.4); c.fill(); c.stroke();
  c.fillStyle = '#7a4a26'; for (let i = 0; i < 4; i++) c.fillRect(x - r * 0.55, y + r * (1.05 + i * 0.32), r * 1.1, r * 0.14);
  c.fillStyle = '#9a9aa2'; c.fillRect(x - r * 0.62, y + r * 0.9, r * 0.28, r * 1.4); c.fillRect(x + r * 0.34, y + r * 0.9, r * 0.28, r * 1.4);
  // the tray arm (his right = our left)
  if (o.tray !== false) { c.lineWidth = r * 0.09; c.beginPath(); c.moveTo(x - r * 0.55, y + r * 1.1); c.lineTo(x - r * 1.5, y + r * 1.3); c.lineTo(x - r * 2.0, y + r * 1.0); c.stroke();
    c.fillStyle = '#7fd8b4'; c.lineWidth = r * 0.06; c.beginPath(); c.ellipse(x - r * 2.05, y + r * 0.9, r * 0.9, r * 0.22, 0, 0, 7); c.fill(); c.stroke();
    const fd = o.food ?? 4; const items = [['#c8d84a', -0.45, 'pear'], ['#f4f0e4', -0.05, 'sand'], ['#f08a2a', 0.3, 'brik'], ['#f4d070', 0.6, 'flan']];
    items.slice(0, fd).forEach(([col, dx, k]) => { c.fillStyle = col; c.beginPath(); if (k === 'brik') c.rect(x - r * 2.05 + dx * r, y + r * 0.55, r * 0.22, r * 0.34); else if (k === 'sand') { c.moveTo(x - r * 2.05 + dx * r - r * 0.18, y + r * 0.86); c.lineTo(x - r * 2.05 + dx * r + r * 0.18, y + r * 0.86); c.lineTo(x - r * 2.05 + dx * r, y + r * 0.6); c.closePath(); } else c.arc(x - r * 2.05 + dx * r, y + r * 0.72, r * 0.15, 0, 7); c.fill(); c.lineWidth = r * 0.04; c.stroke(); }); }
  // head, ears, curls, face
  c.lineWidth = r * 0.07; c.fillStyle = '#f2d2b4'; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(x + s * r * 0.98, y + r * 0.05, r * 0.22, r * 0.3, 0, 0, 7); c.fill(); c.stroke(); }
  c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.stroke();
  c.fillStyle = '#18141a'; for (let i = 0; i < 13; i++) { const a = PI + i / 12 * PI, rx = r * (0.92 + 0.06 * hash(i, 3)); c.beginPath(); c.arc(x + Math.cos(a) * rx, y + Math.sin(a) * rx * 0.9 - r * 0.08, r * 0.24, 0, 7); c.fill(); }
  c.beginPath(); c.ellipse(x, y - r * 0.55, r * 0.85, r * 0.42, 0, 0, 7); c.fill();
  c.fillStyle = '#fff'; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(x + s * r * 0.3, y + r * 0.02, r * 0.2, r * 0.24, 0, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#111'; c.beginPath(); c.arc(x + s * r * 0.3 + r * 0.04, y + r * 0.06, r * 0.08, 0, 7); c.fill(); c.fillStyle = '#fff'; }
  c.fillStyle = 'rgba(170,90,50,0.7)'; for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(x + (i % 2 ? 1 : -1) * r * (0.32 + 0.1 * hash(i, 1)), y + r * (0.32 + 0.08 * hash(i, 2)), r * 0.035, 0, 7); c.fill(); }
  c.beginPath(); c.lineWidth = r * 0.06; c.arc(x, y + r * 0.42, r * 0.26, 0.15 * PI, 0.85 * PI); c.stroke();
  c.restore();
}

// ---------------------------------------------------------------- palettes (generic toons, no likeness)
const dress = (top, top2, o = {}) => ({ skin: o.skin || '#f0d2b4', top, top2, glove: o.glove || o.skin || '#f0d2b4', boot: o.boot || '#2a2420', outfit: o.outfit || 'plain', button: o.button || '#efe8dc', tie: o.tie,
  hair: o.hair, mop: o.mop, mustache: o.mustache, glasses: o.glasses, bob: o.bob, skirt: o.skirt, skirtLen: o.skirt ? (o.skirtLen || 0.42) : undefined, skirtFlare: o.flare, hem: o.hem,
  blush: o.blush || 'rgba(0,0,0,0)', hatStyle: o.style || null, hat: o.hat, hatTrim: o.trim, shortBeard: o.shortBeard, beard: o.beard, belt: o.belt, cuffs: o.cuffs,
  iris: o.iris, freckles: o.freckles, stubble: o.stubble, goatee: o.goatee, rect: o.rect });
const PAL = {
  // you: the stripes and the open hoodie are built below; white canvas trainers
  you: dress('#e0a83a', '#9a9aa2', { skin: '#f2d2b4', glove: '#f2d2b4', boot: '#f2eee4', iris: '#3a2414', freckles: true, blush: 'rgba(236,140,120,0.5)' }),
  // Mary Jane (2001): dark brown ponytail (built below), a light denim jacket, a bottle-green skirt; (2002) a cream roll-neck
  mj: dress('#8cb2d8', '#6e96c0', { skin: '#f6dcc8', glove: '#f6dcc8', boot: '#e8e4dc', iris: '#3a5a3a', blush: '#f0a8a0', skirt: '#1f5a3c', skirtLen: 0.36, flare: 0.4 }),
  mj02: dress('#8cb2d8', '#6e96c0', { skin: '#f6dcc8', glove: '#f6dcc8', boot: '#2a2a34', iris: '#3a5a3a', blush: '#f0a8a0' }),
  // the director: navy cap backwards, a red sleeveless puffer over flannel (built below), stubble
  dir: dress('#c8322a', '#8a2420', { skin: '#f0cfb2', glove: '#f0cfb2', boot: '#5a4030', iris: '#3a2a1a', stubble: '#4a3a2e', style: 'cap', hat: '#1e2a4a', trim: '#18213a' }),
  // the effects chief: bald, black goatee, rectangular glasses, a khaki vest over a pale blue shirt
  vfx: dress('#c8d4e4', '#a8b4c8', { skin: '#e8c4a0', glove: '#e8c4a0', boot: '#3a2a1e', iris: '#4a3020', goatee: '#3a2c24', rect: '#1a1a1a' }),
  // the studio executive: charcoal suit, wide maroon tie
  exec: dress('#4a4e56', '#3a3e46', { outfit: 'suit', tie: '#7a1e2a', skin: '#f0d2b4', glove: '#f0d2b4', boot: '#1a1a1e', iris: '#3a4a5a', mop: '#3a3026' }),
  // the crew (2001): black and navy T-shirts, caps and beanies, a fleece
  ac: dress('#2a2c34', '#1e2028', { skin: '#e2b48c', glove: '#e2b48c', boot: '#3a3a3a', iris: '#2a1a10', style: 'beanie', hat: '#3a5a8a', trim: '#2a4670' }),
  prop: dress('#5a7a3a', '#46602c', { outfit: 'hoodie', skin: '#f4d8c0', glove: '#f4d8c0', boot: '#6a4a30', bob: '#6a3a1e', iris: '#3a5a2a' }),
  mua: dress('#e85a8a', '#c84a72', { outfit: 'plain', skin: '#9a6844', glove: '#9a6844', boot: '#2a2a2a', bob: '#16120e', iris: '#2a1a10', blush: 'rgba(240,120,120,0.35)' }),
  boom: dress('#3a3e4a', '#2a2e38', { outfit: 'hoodie', skin: '#f0d2b4', glove: '#f0d2b4', boot: '#2a2a2a', shortBeard: '#6a4a2a', mop: '#6a4a2a', iris: '#3a5a6a' }),
  script: dress('#8a4a8a', '#6a3a6a', { outfit: 'shirt', skin: '#f4dcc8', glove: '#f4dcc8', boot: '#3a2a20', bob: '#c8903a', glasses: '#5a2a3a', iris: '#3a4a5a', button: '#f0e8f0' }),
  op: dress('#1e1e24', '#16161a', { skin: '#d8a880', glove: '#d8a880', boot: '#2a2a2a', style: 'cap', hat: '#2a2a30', trim: '#1a1a1e', iris: '#2a1a10', stubble: '#3a2a1e' }),
  el1: dress('#2a2a30', '#1e1e24', { skin: '#c88a60', glove: '#c88a60', boot: '#2a2a2a', style: 'cap', hat: '#c8822a', trim: '#a8661a', iris: '#2a1a10' }),
  el2: dress('#3a2a22', '#2a1e18', { skin: '#f0d2b4', glove: '#f0d2b4', boot: '#2a2a2a', style: 'beanie', hat: '#2a2a30', trim: '#1a1a1e', shortBeard: '#8a5a2a', iris: '#3a5a6a' }),
  // the extras (2001 high school): hoodies, caps, baggy jeans, backpacks, a discman
  x1: dress('#3a6ab0', '#2a5090', { outfit: 'hoodie', skin: '#f4d8c0', glove: '#f4d8c0', boot: '#e8e8e8', mop: '#c8903a', iris: '#3a5a8a' }),
  x2: dress('#c8322a', '#a82822', { skin: '#9a6844', glove: '#9a6844', boot: '#2a2a2a', style: 'cap', hat: '#1e3a6a', trim: '#142a50', iris: '#2a1a10' }),
  x3: dress('#f4c430', '#d8a820', { skin: '#f6dcc4', glove: '#f6dcc4', boot: '#3a6ab0', bob: '#2a1a14', iris: '#4a3020', blush: 'rgba(240,130,120,0.5)' }),
  x4: dress('#2a8a7a', '#1e6e62', { outfit: 'hoodie', skin: '#e2b48c', glove: '#e2b48c', boot: '#e8e8e8', mop: '#16120e', iris: '#2a1a10' }),
  x5: dress('#8a5ab8', '#6e4896', { skin: '#f0d2b4', glove: '#f0d2b4', boot: '#f4f4f4', bob: '#8a4a2a', iris: '#3a5a3a', blush: 'rgba(240,130,120,0.5)' }),
  cash: dress('#f4f0e6', '#dcd6ca', { outfit: 'shirt', skin: '#e8c4a0', glove: '#e8c4a0', boot: '#2a2a2a', style: 'beanie', hat: '#f4f4f4', trim: '#e0e0e0', iris: '#3a3a3a', button: '#ffffff' }),
  // the DVD room technician (2002); the press operators (May 2002, blue overalls)
  tech: dress('#24262e', '#1a1c22', { outfit: 'hoodie', skin: '#c88a60', glove: '#c88a60', boot: '#2a2a2a', mop: '#16120e', iris: '#2a1a10' }),
  pr1: dress('#2a4a8a', '#22407a', { outfit: 'uniform', belt: '#1a2a50', skin: '#e8c0a0', glove: '#3a3a3a', boot: '#2a2a2a', mop: '#5a4a32', iris: '#3a4a5a', stubble: '#5a4a32' }),
  pr2: dress('#2a4a8a', '#22407a', { outfit: 'uniform', belt: '#1a2a50', skin: '#9a6844', glove: '#3a3a3a', boot: '#2a2a2a', style: 'cap', hat: '#c8322a', trim: '#a82822', iris: '#2a1a10' }),
  pr3: dress('#2a4a8a', '#22407a', { outfit: 'uniform', belt: '#1a2a50', skin: '#f4d8c0', glove: '#3a3a3a', boot: '#2a2a2a', bob: '#c8903a', iris: '#3a5a3a' }),
};

// ---------------------------------------------------------------- cards (the channel's lettering, as in siempre/woody)
const CSS = `
.sc-pos { position: absolute; }
.sc { font-family: 'Inter Display', Inter, sans-serif; color: #111; transform-origin: 50% 50%; }
.sc.loc { display: flex; flex-direction: column; align-items: flex-start; gap: 12px; transform-origin: 0 50%; }
.sc.loc.r { align-items: flex-end; transform-origin: 100% 50%; }
.sc.loc i { font-style: normal; background: #ffb43a; border: 7px solid #111; border-radius: 24px; padding: 12px 26px 8px; font: 900 58px/1 'Inter Display'; box-shadow: 0 9px 0 rgba(0,0,0,.3); }
.sc.loc i.sm { font-size: 42px; padding: 10px 22px 6px; border-width: 6px; }
.sc.loc b { font: 900 120px/0.95 'Inter Display'; color: #fff; -webkit-text-stroke: 20px #111; paint-order: stroke fill; letter-spacing: -2px; text-shadow: 0 10px 0 rgba(0,0,0,.35); white-space: nowrap; }
.sc.loc b.xs { font-size: 92px; -webkit-text-stroke-width: 16px; letter-spacing: -1px; }
.sc.loc b.xxs { font-size: 76px; -webkit-text-stroke-width: 14px; letter-spacing: -1px; }
.sc.loc b.x3 { font-size: 62px; -webkit-text-stroke-width: 12px; letter-spacing: -1px; }
.sc.loc b em { font-style: normal; color: #7fe8c0; }
.sc.loc u { text-decoration: none; display: inline-block; background: #111; color: #ffb43a; border-radius: 16px; padding: 9px 20px 7px; font: 800 36px/1 'Inter Display'; transform: rotate(-2deg); box-shadow: 0 7px 0 rgba(0,0,0,.3); }
.sc.title { text-align: center; }
.sc.title .tt { font: 900 150px/0.92 'Inter Display'; color: #ffd43b; -webkit-text-stroke: 24px #111; paint-order: stroke fill; letter-spacing: -3px; text-shadow: 0 12px 0 rgba(0,0,0,.35); white-space: nowrap; }
.sc.title .yr { display: inline-block; background: #2fae8a; color: #fff; border: 7px solid #111; border-radius: 24px; padding: 8px 30px 6px; font: 900 60px/1 'Inter Display'; box-shadow: 0 9px 0 rgba(0,0,0,.35); transform: rotate(-3deg); margin-top: 10px; }
.sc.quote { text-align: right; }
.sc.quote .q { display: inline-block; text-align: center; background: #fffaf0; border: 8px solid #111; border-radius: 34px; padding: 22px 34px 18px; box-shadow: 0 12px 0 rgba(0,0,0,.3); font: 900 60px/1.04 'Inter Display'; color: #111; letter-spacing: -1px; }
.sc.quote .q em { font-style: normal; color: #e8742a; }
.sc.quote .by { display: inline-block; margin-top: 14px; background: #111; color: #ffb43a; border-radius: 18px; padding: 10px 22px 8px; font: 800 32px/1.1 'Inter Display'; transform: rotate(-2deg); }
.sc.chip { text-align: center; }
.sc.chip .c { display: inline-block; background: #2fae8a; color: #fff; border: 8px solid #111; border-radius: 30px; padding: 12px 32px 8px; font: 900 60px/1 'Inter Display'; letter-spacing: -1px; box-shadow: 0 10px 0 rgba(0,0,0,.35); -webkit-text-stroke: 3px #111; paint-order: stroke fill; white-space: nowrap; }
.sc.chip .c.ink { background: #1e2a4a; color: #ffd43b; }
.sc.chip .c.red { background: #e8323a; }
.sc.chip .c.big { font-size: 96px; padding: 14px 44px 10px; }
.sc.chip .c small { display: block; font: 800 34px/1.1 'Inter Display'; -webkit-text-stroke: 0; margin-top: 8px; color: #ffe9b0; }

.sc.tag { display:inline-block; font-style:normal; background:#ffb43a; color:#111; border:6px solid #111; border-radius:22px; padding:10px 22px 6px; font:900 40px/1 'Inter Display'; box-shadow:0 8px 0 rgba(0,0,0,.3); white-space:nowrap; transform-origin:0 50%; }
`;
const CARDS = {
  // on screen from frame 0 (the motor 3 title: 1.2 s), at the top, off the faces: plain text, no logo, no web
  title: { html: `<div class="tt">SPIDER-MAN</div><div class="yr">2002</div>`, cls: 'title', style: 'left:0; top:56px; width:1080px', anim: 'pop' },
  name: { html: `<i class="sm">PETER PARKER</i><b class="xs">TOBEY MAGUIRE</b><u>RODAJE · 2001</u>`, cls: 'loc', style: 'left:48px; top:64px', anim: 'slide' },
  dunst: { html: `<i class="sm">MARY JANE</i><b class="xs">KIRSTEN DUNST</b>`, cls: 'loc r', style: 'right:48px; top:64px', anim: 'slide', from: 'right' },
  raimi: { html: `<i class="sm">EL DIRECTOR</i><b class="xs">SAM RAIMI</b>`, cls: 'loc', style: 'left:48px; top:64px', anim: 'slide', dur: 1.2 },
  take: { html: `<div class="c ink">TOMA <span id="bj-take">7</span></div>`, cls: 'chip', style: 'left:0; top:120px; width:1080px', anim: 'drop', rot: -3 },
  hours: { html: `<div class="c red"><span id="bj-hour">08:00</span></div>`, cls: 'chip', style: 'left:0; top:110px; width:1080px', anim: 'drop', rot: 3 },
  quote: { html: `<div class="q">«NO ES POR<br>ORDENADOR...<br>ES TODO <em>TOBEY</em>»</div><br><div class="by">— KIRSTEN DUNST · DVD (2002)</div>`, cls: 'quote', style: 'right:40px; top:70px; width:1000px', anim: 'pop', delay: 0.05 },
  dykstra: { html: `<i class="sm">JEFE DE EFECTOS VISUALES</i><b class="xs">JOHN DYKSTRA</b>`, cls: 'loc', style: 'left:48px; top:64px', anim: 'slide' },
  take156: { html: `<div class="c red big">TOMA 156<small>SEGÚN DYKSTRA · DVD 2002</small></div>`, cls: 'chip', style: 'left:0; top:90px; width:1080px', anim: 'drop', rot: -3, delay: 0.35 },
  sony: { html: `<i class="sm">EL ESTUDIO</i><b class="xs">SONY PICTURES</b><u>QUIERE CORTAR LA ESCENA</u>`, cls: 'loc', style: 'left:48px; top:64px', anim: 'slide' },
  money: { html: `<i class="sm">1.ER FIN DE SEMANA · EE. UU. · MAYO 2002</i><b class="xs">114,8 MILLONES $</b><u>LA 1.ª EN PASAR DE 100</u>`, cls: 'loc', style: 'left:48px; top:64px', anim: 'slide' },
  spider: { html: `<i class="sm">«OLIMPIADAS DE ARAÑAS»</i><b class="x3">LA ARAÑA DE LA PELÍCULA</b><u>LAS ORGANIZA UN ENTOMÓLOGO</u>`, cls: 'loc', style: 'left:48px; top:64px', anim: 'slide' },
};

// ---------------------------------------------------------------- sprites
function spriteTex(kind) {
  return canvasTex(128, 128, (c, W, H) => {
    c.clearRect(0, 0, W, H); c.lineWidth = 9; c.strokeStyle = '#111'; c.lineJoin = 'round'; c.lineCap = 'round';
    const txt = (s, col, size = 110) => { c.fillStyle = col; c.font = `900 ${size}px ${CH}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.strokeText(s, 64, 68); c.fillText(s, 64, 68); };
    const burst = (n, r0, r1, col) => { c.fillStyle = col; c.beginPath(); for (let i = 0; i < n * 2; i++) { const a = (i / (n * 2)) * PI * 2, r = i % 2 ? r0 : r1; c.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } c.closePath(); c.fill(); c.stroke(); };
    const word = (s, size, col = '#111') => { c.font = `900 ${size}px ${CH}`; c.fillStyle = col; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, 64, 66); };
    const soft = (r, a) => { const g = c.createRadialGradient(64, 64, 0, 64, 64, r); g.addColorStop(0, `rgba(255,255,255,${a})`); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); };
    if (kind === 'star') { c.fillStyle = '#ffe04a'; c.beginPath(); for (let i = 0; i < 10; i++) { const a = (i / 10) * PI * 2 - PI / 2, r = i % 2 ? 22 : 54; c.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } c.closePath(); c.fill(); c.stroke(); }
    else if (kind === 'excl') txt('!', '#ffd43b');
    else if (kind === 'q') txt('?', '#ffffff');
    else if (kind === 'glow') soft(64, 0.95);
    else if (kind === 'spark') { c.fillStyle = '#fffbe0'; c.beginPath(); for (let i = 0; i < 8; i++) { const a = (i / 8) * PI * 2, r = i % 2 ? 9 : 60; c.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } c.closePath(); c.fill(); }
    else if (kind === 'smoke') { for (let i = 0; i < 7; i++) { const x = 30 + hash(i, 4) * 68, y = 36 + hash(i, 5) * 56, r = 20 + hash(i, 6) * 18, g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(236,238,246,0.55)'); g.addColorStop(0.6, 'rgba(236,238,246,0.3)'); g.addColorStop(1, 'rgba(236,238,246,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); } }
    else if (kind === 'steam') { for (let i = 0; i < 5; i++) { const x = 44 + hash(i, 4) * 40, y = 30 + i * 16, r = 14 + i * 3, g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(255,255,255,0.6)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); } }
    else if (kind === 'splat') { c.fillStyle = '#ffb030'; c.beginPath(); for (let i = 0; i < 18; i++) { const a = i / 18 * PI * 2, r = i % 2 ? 26 + 8 * hash(i, 2) : 46 + 14 * hash(i, 3); c.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } c.closePath(); c.fill(); c.lineWidth = 6; c.stroke(); for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(64 + Math.cos(i * 1.3) * 56, 64 + Math.sin(i * 1.3) * 56, 6, 0, 7); c.fill(); } }
    else if (kind === 'drop') { c.fillStyle = '#bfe8ff'; c.lineWidth = 7; c.beginPath(); c.moveTo(64, 14); c.quadraticCurveTo(106, 76, 64, 112); c.quadraticCurveTo(22, 76, 64, 14); c.fill(); c.stroke(); }
    else if (kind === 'line') { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(255,255,255,0.95)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(58, 0, 12, H); }
    else if (kind === 'zzz') txt('Z', '#ffffff', 84);
    else if (kind === 'note') { c.fillStyle = '#ffffff'; c.beginPath(); c.ellipse(46, 96, 20, 15, -0.4, 0, 7); c.fill(); c.stroke(); c.lineWidth = 9; c.beginPath(); c.moveTo(64, 92); c.lineTo(64, 20); c.quadraticCurveTo(84, 36, 98, 44); c.stroke(); }
    else if (kind === 'tac') { burst(8, 30, 56, '#fff4a8'); word('¡TAC!', 30); }
    else if (kind === 'clac') { burst(8, 30, 56, '#ffffff'); word('¡CLAC!', 27); }
    else if (kind === 'ding') { burst(8, 30, 56, '#fff4a8'); word('¡DING!', 28); }
    else if (kind === 'plaf') { burst(9, 30, 60, '#ffb030'); word('¡PLAF!', 28); }
    else if (kind === 'boing') { burst(9, 30, 58, '#a8f0d8'); word('¡BOING!', 24); }
    else if (kind === 'bonk') { burst(9, 30, 58, '#ffe04a'); word('¡BONK!', 26); }
    else if (kind === 'ups') { burst(9, 30, 58, '#ffffff'); word('¡UPS!', 30); }
    else if (kind === 'hop') { burst(9, 30, 58, '#a8f0d8'); word('¡HOP!', 30); }
    else if (kind === 'gulp') { c.fillStyle = '#ffffff'; c.beginPath(); c.ellipse(64, 60, 60, 38, 0, 0, 7); c.fill(); c.stroke(); word('¡GLUP!', 28); }
    else if (kind === 'heart') { c.fillStyle = '#ff5a8a'; c.beginPath(); c.moveTo(64, 108); c.bezierCurveTo(4, 64, 24, 14, 64, 42); c.bezierCurveTo(104, 14, 124, 64, 64, 108); c.fill(); c.stroke(); }
    else if (kind === 'shadow') { const g = c.createRadialGradient(64, 64, 0, 64, 64, 62); g.addColorStop(0, 'rgba(0,0,0,0.7)'); g.addColorStop(0.7, 'rgba(0,0,0,0.45)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); }
  });
}

// ---------------------------------------------------------------- the toon: Character.drawFace plus freckles (p.freckles), stubble
// (p.stubble), a goatee (p.goatee), rectangular glasses (p.rect); per frame: this.wink, this.sweat (drops on the brow), this.bags
// (tired eyes), this.flan (custard on the forehead), this.tongue (the tip of the tongue out, concentrating)
class Toon extends Character {
  drawFace(args) {
    if ((this.life ?? Character.life) && !this._painting) return super.drawFace(args);
    const ctx = this.faceCtx, p = this.p;
    let arc0 = null;
    if (p.iris) { arc0 = ctx.arc; ctx.arc = function (x, y, r, a0, a1, ccw) { if ((r === 17 || r === 11) && a0 === 0) { const fs = this.fillStyle; this.fillStyle = p.iris; arc0.call(this, x, y, r * 1.75, 0, PI * 2); this.fill(); this.fillStyle = '#0b0b0b'; this.beginPath(); this.fillStyle = fs; } return arc0.call(this, x, y, r, a0, a1, ccw); }; }
    try { super.drawFace(args); } finally { if (arc0) ctx.arc = arc0; }
    const cx = 320, ey = 176, dx = 92, my = 326, wk = this.wink || 0;
    this._xDrawn = this.xKey();
    ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#0b0b0b';
    if (p.stubble) { ctx.fillStyle = p.stubble; ctx.globalAlpha = 0.5; for (let i = 0; i < 480; i++) { const x = cx + (hash(i, 31) - 0.5) * 420, y = my - 70 + hash(i, 32) * 170; const dxm = (x - cx) / 210, dym = (y - my + 10) / 160;
        if (Math.abs(x - cx) < 78 && y > my - 40 && y < my + 34) continue; if (y < my - 30 && Math.abs(x - cx) < 150) continue; if (dxm * dxm + dym * dym > 1.15) continue; ctx.beginPath(); ctx.arc(x, y, 3.2, 0, PI * 2); ctx.fill(); } ctx.globalAlpha = 1; }
    if (p.freckles) { ctx.fillStyle = 'rgba(170,90,50,0.7)'; for (const s of [-1, 1]) for (let i = 0; i < 8; i++) { ctx.beginPath(); ctx.arc(cx + s * (100 + 58 * hash(i, 41 + s)), ey + 82 + 36 * hash(i, 43 + s), 5 + 3 * hash(i, 45), 0, PI * 2); ctx.fill(); }
      for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(cx - 26 + 13 * i, ey + 96 + 8 * hash(i, 47), 4, 0, PI * 2); ctx.fill(); } }
    if (p.goatee) { ctx.save(); ctx.globalCompositeOperation = 'destination-over'; // under the mouth: a skin gap for the lips, then the circle beard
      ctx.fillStyle = p.skin; ctx.beginPath(); ctx.ellipse(cx, my + 6, 62, 24, 0, 0, PI * 2); ctx.fill();
      ctx.fillStyle = p.goatee; ctx.beginPath(); ctx.moveTo(cx, my - 40); ctx.bezierCurveTo(cx + 60, my - 62, cx + 118, my - 20, cx + 112, my + 34); ctx.bezierCurveTo(cx + 108, my + 96, cx + 60, my + 134, cx, my + 136); ctx.bezierCurveTo(cx - 60, my + 134, cx - 108, my + 96, cx - 112, my + 34); ctx.bezierCurveTo(cx - 118, my - 20, cx - 60, my - 62, cx, my - 40); ctx.closePath(); ctx.fill(); ctx.restore(); }
    if (p.rect && !this.noRect) { ctx.lineWidth = 13; ctx.strokeStyle = p.rect; for (const s of [-1, 1]) { rr(ctx, cx + s * dx - 74, ey - 52, 148, 112, 18); ctx.stroke(); } ctx.beginPath(); ctx.moveTo(cx - 18, ey - 10); ctx.lineTo(cx + 18, ey - 10); ctx.stroke(); ctx.strokeStyle = '#0b0b0b'; }
    const bg = this.bags || 0;
    if (bg > 0.05) { ctx.save(); ctx.globalAlpha = Math.min(1, bg); ctx.strokeStyle = 'rgba(120,80,110,0.85)'; ctx.lineWidth = 8; for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(cx + s * dx, ey + 30, 66, 0.2 * PI, 0.8 * PI); ctx.stroke(); } ctx.restore(); }
    if (wk >= 0.3) { const x = cx + dx; ctx.save(); ctx.globalCompositeOperation = 'destination-out'; ctx.beginPath(); ctx.ellipse(x, ey + 4, 74, 78, 0, 0, PI * 2); ctx.fill(); ctx.restore();
      ctx.lineWidth = 13; ctx.beginPath(); ctx.moveTo(x - 52, ey - 4); ctx.quadraticCurveTo(x, ey + 36, x + 52, ey - 4); ctx.stroke(); }
    if ((this.tongue || 0) > 0.3) { ctx.fillStyle = '#e8607a'; ctx.lineWidth = 6; ctx.beginPath(); ctx.ellipse(cx + 46, my + 18, 22, 16, 0.5, 0, PI * 2); ctx.fill(); ctx.stroke(); }
    const sw = this.sweat || 0;
    if (sw > 0.05) { ctx.save(); ctx.globalAlpha = Math.min(1, sw * 1.5); ctx.fillStyle = '#bfe8ff'; ctx.lineWidth = 6;
      for (const [x0, y0, s] of [[cx + 200, 70, 1], [cx - 205, 95, 0.8], [cx + 150, 30, 0.6]].slice(0, sw > 0.6 ? 3 : sw > 0.3 ? 2 : 1)) { const y = y0 + 40 * ((sw * 1.7) % 1);
        ctx.beginPath(); ctx.moveTo(x0, y - 30 * s); ctx.quadraticCurveTo(x0 + 24 * s, y + 6 * s, x0, y + 22 * s); ctx.quadraticCurveTo(x0 - 24 * s, y + 6 * s, x0, y - 30 * s); ctx.fill(); ctx.stroke(); } ctx.restore(); }
    const fl = this.flan || 0;
    if (fl > 0.05) { ctx.save(); ctx.globalAlpha = Math.min(1, fl * 1.4); ctx.fillStyle = '#f4d070'; ctx.lineWidth = 7; ctx.beginPath();
      for (let i = 0; i < 16; i++) { const a = i / 16 * PI * 2, r = (i % 2 ? 58 : 82) * (0.9 + 0.2 * hash(i, 7)); ctx.lineTo(cx - 20 + Math.cos(a) * r * 1.3, 52 + Math.sin(a) * r * 0.7); } ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#8a4a1a'; ctx.beginPath(); ctx.ellipse(cx - 20, 40, 50, 20, 0, 0, PI * 2); ctx.fill(); ctx.fillStyle = '#f4d070'; for (const [x, y] of [[cx - 60, 110], [cx + 30, 120]]) { ctx.beginPath(); ctx.ellipse(x, y, 12, 26, 0, 0, PI * 2); ctx.fill(); ctx.stroke(); } ctx.restore(); }
    this.faceTex.needsUpdate = true;
  }
  xKey() { return `${(this.wink || 0) >= 0.3 ? 1 : 0}|${q20(this.sweat || 0)}|${q20(this.bags || 0)}|${q20(this.flan || 0)}|${(this.tongue || 0) > 0.3 ? 1 : 0}|${this.noRect ? 1 : 0}`; }
}
// this frame's face extras (the face repaints only when they change)
const fx = (ch, o = {}) => { ch.wink = o.wink || 0; ch.sweat = o.sweat || 0; ch.bags = o.bags || 0; ch.flan = o.flan || 0; ch.tongue = o.tongue || 0; ch.noRect = !!o.noRect; if (ch._xDrawn !== ch.xKey()) { ch._fk2 = null; ch._fk = null; } };

// ================================================================================================ build
export async function build(ctx) {
  const { scene, actor } = ctx;
  const O = { stage: V(0, 0, 0), dvd: V(1000, 0, 0), lift: V(-1000, 0, 0), press: V(0, 0, 1000), lab: V(1000, 0, 1000) };
  const G = {};
  for (const k of Object.keys(O)) { G[k] = new THREE.Group(); G[k].position.copy(O[k]); scene.add(G[k]); }
  const W3 = (s, x, y, z) => V(O[s].x + x, O[s].y + y, O[s].z + z);
  const S3 = (x, y, z) => W3('stage', x, y, z);
  const P = people(ctx, { O, W3 });
  const { guy, walkPath, reach, front, headW, place, cast, holdIn, holdBoth, handsToFace, clap, crossArms, chin, handOf, fwd, rightOf, seatY } = P;
  const yawTo = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);
  let NOW = 0;

  // ---------------------------------------------------------------- effects: sprites, dynamic canvases, props
  const TEX = Object.fromEntries(['star', 'excl', 'q', 'glow', 'spark', 'smoke', 'steam', 'splat', 'drop', 'line', 'zzz', 'note', 'tac', 'clac', 'ding', 'plaf', 'boing', 'bonk', 'ups', 'hop', 'gulp', 'heart', 'shadow'].map((k) => [k, spriteTex(k)]));
  const sprites = Array.from({ length: 600 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: TEX.glow, depthWrite: false })); s.visible = false; scene.add(s); return s; });
  let nSpr = 0;
  const spr = (kind, pos, size = 0.2, o = {}) => { const s = sprites[nSpr++ % sprites.length]; s.visible = true; s.material.map = TEX[kind] || o.map || TEX.glow; s.material.rotation = o.rot || 0; s.material.opacity = o.op ?? 1; s.material.transparent = true; s.material.depthTest = o.depthTest ?? !o.top; s.material.color.set(o.col || '#ffffff'); s.material.blending = o.add ? THREE.AdditiveBlending : THREE.NormalBlending; s.renderOrder = o.top ? 20 : 0; s.position.copy(pos); s.scale.setScalar(size); if (o.sy) s.scale.y = size * o.sy; if (o.sx) s.scale.x = size * o.sx; return s; };
  const dyn = (w, h) => { const cv = mkCanvas(w, h, () => {}); const tx = texOf(cv); const c = cv.getContext('2d'); let key = null; return { tex: tx, draw(k, fn) { if (k === key) return; key = k; c.clearRect(0, 0, w, h); fn(c, w, h); tx.needsUpdate = true; } }; };
  const props = [];
  const prop = (g, s0) => { scene.add(g); props.push(g); g.visible = false; if (s0) g.userData.s0 = s0; return g; };
  const sparkle = (t, P0, t0, o = {}) => { const a = t - t0; if (a < 0 || a > (o.dur ?? 0.6)) return; const n = o.n ?? 8, R = o.r ?? 0.5, k = 1 - a / (o.dur ?? 0.6);
    for (let i = 0; i < n; i++) { const ang = i / n * PI * 2 + hash(i, 7); spr(i % 2 ? 'spark' : 'star', P0.clone().add(V(Math.cos(ang) * R * (0.4 + a * 2), Math.sin(ang) * R * (0.4 + a * 2) * 0.8, 0.05)), (o.s ?? 0.16) * k * (0.7 + 0.5 * hash(i, 8)), { rot: ang + a * 4, add: !!o.add, top: !!o.top }); } };
  const puff = (t, P0, t0, o = {}) => { const a = t - t0, d = o.dur ?? 0.9; if (a < 0 || a > d) return; const n = o.n ?? 10;
    for (let i = 0; i < n; i++) { const ang = i / n * PI * 2 + hash(i, 3), r = (o.r ?? 0.6) * (0.3 + 1.2 * smooth(a / d)); spr(o.kind || 'smoke', P0.clone().add(V(Math.cos(ang) * r, (o.up ?? 0.3) * a + 0.15 * Math.sin(i), Math.sin(ang) * r * (o.flat ?? 1))), (o.s ?? 0.9) * (0.6 + 0.8 * a / d), { op: (o.op ?? 0.7) * (1 - a / d), rot: i + a, col: o.col }); } };
  const steam = (t, P0, o = {}) => { for (let i = 0; i < (o.n ?? 4); i++) { const a = ((t * (o.v ?? 0.5)) + i / (o.n ?? 4)) % 1; spr('steam', P0.clone().add(V(0.05 * Math.sin(i * 2 + t * 2), a * (o.h ?? 0.35), 0)), (o.s ?? 0.16) * (0.6 + a), { op: (o.op ?? 0.55) * Math.sin(PI * a), rot: i + a }); } };
  // a splash of juice / custard: drops thrown out from P0 at t0
  const splash = (t, P0, t0, o = {}) => { const a = t - t0, d = o.dur ?? 0.55; if (a < 0 || a > d) return; const n = o.n ?? 9;
    for (let i = 0; i < n; i++) { const ang = i / n * PI * 2 + hash(i, 5), v = (o.v ?? 1.6) * (0.6 + 0.6 * hash(i, 6)), up = (o.up ?? 1.2) * (0.5 + hash(i, 7));
      const p = P0.clone().add(V(Math.cos(ang) * v * a, up * a - 4.5 * a * a, Math.sin(ang) * v * a * (o.flat ?? 0.6)));
      spr('drop', p, (o.s ?? 0.07) * (1 - 0.5 * a / d), { col: o.col || '#ffa030', rot: ang }); }
    spr('splat', P0, (o.big ?? 0.35) * popK(t, t0, 0.12) * (1 - sstep(d * 0.5, d, t - t0 + t0 - t0 + a)), { col: '#ffffff', top: !!o.top, rot: 0.3 }); };
  // speed lines behind something falling (slow motion): n streaks above P0
  const speed = (P0, n = 3, len = 0.5, op = 0.6) => { for (let i = 0; i < n; i++) spr('line', P0.clone().add(V((i - (n - 1) / 2) * 0.06, len * 0.65, 0)), len, { op, sx: 0.5 }); };

  // ================================================================ the cast (generic toons, no likeness)
  const mk = (p, seed, scale = 1) => { const c = new Toon({ palette: p, seed, scale }); scene.add(c.root); actor(c.root); c.root.userData.s0 = scale; return c; };
  const you = mk(PAL.you, 7, 1.0), mj = mk(PAL.mj, 11, 0.93), mj02 = mk(PAL.mj02, 12, 0.93), dir = mk(PAL.dir, 13, 1.03), vfx = mk(PAL.vfx, 17, 1.05), exec = mk(PAL.exec, 19, 1.0);
  const ac = mk(PAL.ac, 21, 0.97), propW = mk(PAL.prop, 23, 0.92), mua = mk(PAL.mua, 25, 0.94), boom = mk(PAL.boom, 27, 1.02), script = mk(PAL.script, 29, 0.93), op = mk(PAL.op, 31, 1.0);
  const el1 = mk(PAL.el1, 33, 0.98), el2 = mk(PAL.el2, 35, 1.0), x1 = mk(PAL.x1, 41, 0.9), x2 = mk(PAL.x2, 43, 0.94), x3 = mk(PAL.x3, 45, 0.88), x4 = mk(PAL.x4, 47, 0.92), x5 = mk(PAL.x5, 49, 0.88), cash = mk(PAL.cash, 51, 0.95);
  const tech = mk(PAL.tech, 53, 0.98), pr1 = mk(PAL.pr1, 61, 1.0), pr2 = mk(PAL.pr2, 63, 0.97), pr3 = mk(PAL.pr3, 65, 0.93);
  cast({ actor: you, mary_jane: mj, mary_jane_2002: mj02, director: dir, efectos: vfx, ejecutivo: exec, ayudante_camara: ac, atrezzista: propW, maquilladora: mua, sonidista: boom, script, operador: op,
    electrico1: el1, electrico2: el2, figurante1: x1, figurante2: x2, figurante3: x3, figurante4: x4, figurante5: x5, cajera: cash, tecnico_dvd: tech, rotativa1: pr1, rotativa2: pr2, rotativa3: pr3 });
  const ALL = [you, mj, mj02, dir, vfx, exec, ac, propW, mua, boom, script, op, el1, el2, x1, x2, x3, x4, x5, cash, tech, pr1, pr2, pr3];
  const headSpace = (c) => { const g = new THREE.Group(); g.scale.copy(c.headMesh.scale); c.head.add(g); return g; };
  const onSphere = (r, th, ph) => V(r * Math.sin(th) * Math.sin(ph), r * Math.cos(th), r * Math.sin(th) * Math.cos(ph));
  const armOf = (c, side) => c.arms.find((a) => a.side === side);
  const fz = (y) => { const d = y > 0.46 ? y - 0.46 : y < 0.26 ? 0.26 - y : 0; return 0.82 * Math.sqrt(Math.max(0, 0.0729 - d * d)); };

  // ---- your hair: abundant black curls (a cap and a crop of curls off the face) and ONE front lock you blow away (YOUH.lock)
  const curly = (c, col, col2, o = {}) => { const g = headSpace(c), mats = [toonMat(col), toonMat(col2 ?? col)], R = 0.42, cr = o.r ?? 0.085;
    const cap = outline(mesh(new THREE.SphereGeometry(R * 1.04, 36, 16, 0, PI * 2, 0, 1.14), mats[0]), 0.012); cap.position.set(0, 0.03, -0.035); g.add(cap);
    const back = mesh(new THREE.SphereGeometry(R * 1.035, 36, 20, PI * 1.1, PI * 0.8, 0.9, 0.95), mats[0]); back.position.set(0, 0.02, -0.035); g.add(back);
    const pts = []; for (let th = 0.1; th < 1.95; th += 0.22) { const n = Math.max(1, Math.round(11 * Math.sin(th) + 1)); for (let i = 0; i < n; i++) { const ph = (i / n) * PI * 2 + th * 1.7, a = Math.abs(Math.atan2(Math.sin(ph), Math.cos(ph)));
      const lim = a < 0.95 ? (o.front ?? 1.12) : a < 1.35 ? 1.38 : (o.long ?? 1.8); if (th > lim) continue; pts.push([th, ph]); } }
    pts.forEach(([th, ph], i) => { const m = outline(mesh(new THREE.SphereGeometry(cr * (0.85 + 0.35 * hash(i, 5)), 12, 9), mats[hash(i, 9) < (o.mix ?? 0.3) ? 1 : 0]), 0.008); m.position.copy(onSphere(R * (1.05 + 0.05 * hash(i, 3)), th, ph)); g.add(m); });
    return { g, mats }; };
  const YOUH = curly(you, '#1a161c', '#2c2632', { r: 0.1, long: 1.95, front: 1.05 });
  { const L = new THREE.Group(); L.position.set(0.1, 0.33, 0.33); YOUH.g.add(L); YOUH.lock = L;
    for (let i = 0; i < 3; i++) { const m = outline(mesh(new THREE.SphereGeometry(0.06 - i * 0.012, 10, 8), YOUH.mats[0]), 0.007); m.position.set(0.02 * i, -0.07 * i, 0.03 * i); L.add(m); } }
  // big ears
  for (const s of [-1, 1]) { const e = outline(mesh(new THREE.SphereGeometry(0.12, 14, 10), toonMat(PAL.you.skin)), 0.01); e.scale.set(0.45, 0.95, 0.75); e.position.set(s * 0.425, -0.02, 0.02); e.rotation.y = s * 0.3; you.head.add(e);
    const inn = mesh(new THREE.SphereGeometry(0.07, 10, 8), toonMat('#e8a898'), { cast: false }); inn.scale.set(0.3, 0.8, 0.5); inn.position.set(s * 0.03, 0, 0.04); e.add(inn); }
  // the striped T-shirt under an open heather-grey hoodie (two front panels, the hood round the neck, drawstrings), a black watch
  you.bodyMesh.material = toonMat('#ffffff', { map: tex(512, 256, hoodieDraw) });
  const heatherM = toonMat('#ffffff', { map: tex(128, 128, heather('#9a9aa4')) });
  for (const s of [-1, 1]) { const st = cylM(0.008, 0.008, 0.16, '#f4f0e4', s * 0.15, 0.5, fz(0.5) - 0.01, 0.003, 6); st.rotation.x = 0.15; you.torso.add(st); }
  { const hood = outline(mesh(new THREE.TorusGeometry(0.2, 0.075, 12, 32), heatherM), 0.012); hood.position.set(0, 0.66, -0.08); hood.rotation.x = PI / 2 - 0.35; you.torso.add(hood); }
  { const w = outline(mesh(new RoundedBoxGeometry(0.06, 0.07, 0.03, 2, 0.008), toonMat('#141418')), 0.005); w.position.set(0, -0.22, 0.03); armOf(you, 1).el.add(w); const sc = plane(0.035, 0.03, glowMat('#8ab89a'), 0, 0, 0.017); w.add(sc); }
  // juice stains on the T-shirt (shown with the takes) and crumbs in the hair
  const STAINS = [[0.05, 0.42, 1.1], [-0.1, 0.3, 0.8], [0.12, 0.24, 0.9]].map(([x, y, s], i) => { const m = mesh(new THREE.CircleGeometry(0.06 * s, 12), new THREE.MeshToonMaterial({ color: i === 1 ? '#c8402a' : '#e8801a', gradientMap: null, transparent: true, opacity: 0.85 }), { cast: false });
    const v = m.geometry.attributes.position; for (let k = 1; k < v.count; k++) { const r = 0.75 + 0.45 * hash(k, i + 3); v.setXY(k, v.getX(k) * r, v.getY(k) * r); }
    m.position.set(x, y, fz(y) + 0.006); m.visible = false; you.torso.add(m); return m; });
  const CRUMBS = Array.from({ length: 9 }, (_, i) => { const m = ball(0.022 + 0.012 * hash(i, 2), i % 3 === 0 ? '#e8801a' : '#f0d8a0', 0, 0, 0, 0.004, 8); m.position.copy(onSphere(0.47, 0.4 + 0.7 * hash(i, 4), (hash(i, 5) - 0.5) * 2.4)); m.visible = false; YOUH.g.add(m); return m; });

  // ---- Mary Jane: a cap of dark brown hair, a straight fringe, side locks, a HIGH ponytail with a yellow scrunchie (MJH.tail sways)
  const ponyHair = (c) => { const g = headSpace(c), hm = toonMat('#3a2216'), R = 0.42;
    const cap = outline(mesh(new THREE.SphereGeometry(R * 1.05, 36, 18, 0, PI * 2, 0, 1.3), hm), 0.012); cap.position.set(0, 0.03, -0.04); g.add(cap);
    const fr = outline(mesh(new THREE.SphereGeometry(R * 1.08, 30, 10, PI / 2 - 0.85, 1.7, 0.42, 0.5), hm), 0.01); fr.position.set(0, 0.03, 0); g.add(fr);
    const tail = new THREE.Group(); tail.position.set(0, 0.34, -0.3); g.add(tail);
    const scr = outline(mesh(new THREE.TorusGeometry(0.07, 0.035, 10, 20), toonMat('#f4c830')), 0.008); scr.rotation.x = 0.9; tail.add(scr);
    const pt = outline(mesh(new THREE.SphereGeometry(0.12, 16, 12), hm), 0.01); pt.scale.set(0.85, 2.0, 0.85); pt.position.set(0, -0.18, -0.12); pt.rotation.x = 0.45; tail.add(pt);
    const tip = outline(mesh(new THREE.ConeGeometry(0.08, 0.2, 10), hm), 0.008); tip.position.set(0, -0.42, -0.24); tip.rotation.x = PI - 0.5; tail.add(tip);
    return { g, tail }; };
  const MJH = ponyHair(mj), MJH2 = ponyHair(mj02);
  mj.bodyMesh.material = toonMat('#ffffff', { map: tex(128, 128, denimDraw('#8cb2d8')) });
  mj02.bodyMesh.material = toonMat('#ffffff', { map: tex(128, 128, denimDraw('#8cb2d8')) });
  for (const c of [mj, mj02]) for (const s of [-1, 1]) { const col = outline(mesh(new RoundedBoxGeometry(0.16, 0.08, 0.03, 2, 0.012), toonMat('#7aa0c8')), 0.008); col.position.set(s * 0.08, 0.63, fz(0.63) + 0.012); col.rotation.set(-0.75, 0, s * 0.55); c.torso.add(col);
    const bt = ball(0.018, '#c8a060', s * 0.12, 0.4, fz(0.4) + 0.008, 0.003, 8); c.torso.add(bt); }
  { const inner = mesh(new THREE.SphereGeometry(0.12, 16, 12), toonMat('#f4e8c8'), { cast: false }); inner.scale.set(0.9, 1.4, 0.3); inner.position.set(0, 0.58, fz(0.58) - 0.02); mj.torso.add(inner); }
  { const neck = outline(mesh(new THREE.CylinderGeometry(0.15, 0.17, 0.12, 20), toonMat('#f0e4c8')), 0.008); neck.position.set(0, 0.7, 0); mj02.torso.add(neck);
    const inner = mesh(new THREE.SphereGeometry(0.12, 16, 12), toonMat('#f0e4c8'), { cast: false }); inner.scale.set(1.0, 1.6, 0.3); inner.position.set(0, 0.5, fz(0.5) - 0.015); mj02.torso.add(inner); }

  // ---- the director: the cap backwards, short dark hair at the sides, a quilted red puffer, a flannel collar, headphones round the neck
  dir.hatG.rotation.y = PI;
  { const g = headSpace(dir); const hb = outline(mesh(new THREE.SphereGeometry(0.42 * 1.03, 28, 10, PI * 0.15, PI * 1.7, 1.1, 0.5), toonMat('#2a1e16')), 0.008); hb.rotation.y = PI; g.add(hb); }
  dir.bodyMesh.material = toonMat('#ffffff', { map: tex(128, 256, quiltDraw('#c8322a')) });
  { const pl = toonMat('#ffffff', { map: tex(64, 64, plaidDraw('#3a5a8a', '#1a2a4a')) });
    for (const s of [-1, 1]) { const col = outline(mesh(new RoundedBoxGeometry(0.15, 0.08, 0.03, 2, 0.012), pl), 0.008); col.position.set(s * 0.075, 0.64, fz(0.64) + 0.012); col.rotation.set(-0.75, 0, s * 0.55); dir.torso.add(col); }
    const zip = mesh(new THREE.BoxGeometry(0.012, 0.42, 0.01), new THREE.MeshBasicMaterial({ color: '#1a1a1a' }), { cast: false }); zip.position.set(0, 0.38, 0.225); dir.torso.add(zip);
    const dark = toonMat('#2a2c34'), band = outline(mesh(new THREE.TorusGeometry(0.22, 0.03, 10, 40, PI * 1.15), dark), 0.01); band.rotation.set(PI / 2 + 0.25, 0, PI - 0.075 * PI); band.position.set(0, 0.7, -0.02); dir.torso.add(band);
    for (const s of [-1, 1]) { const cup = outline(mesh(new THREE.SphereGeometry(0.085, 20, 14), dark), 0.01); cup.scale.set(1, 0.5, 1); cup.quaternion.setFromUnitVectors(V(0, 1, 0), V(s * 0.55, 0.3, 0.78).normalize()); cup.position.set(s * 0.215, 0.5, 0.19); dir.torso.add(cup); } }

  // ---- the effects chief: a thin fringe of dark hair at the back, a khaki vest with pockets, a stopwatch on a cord
  { const g = headSpace(vfx); const hm = toonMat('#2e2620'), hm2 = toonMat('#3e342c'), R = 0.42;
    for (let row = 0; row < 2; row++) for (let i = 0; i <= 12; i++) { const u = i / 12, a = lerp(0.56 * PI, 1.44 * PI, u), k = Math.sin(PI * u), rr0 = lerp(0.045, 0.082, Math.min(1, k * 1.8)) * (row ? 0.9 : 1), y = (row ? -0.12 : 0.0) + 0.03 * k, q = Math.sqrt(Math.max(0.01, R * R - y * y)) * 0.99;
      const m = outline(mesh(new THREE.SphereGeometry(rr0, 14, 10), (i + row) % 3 ? hm : hm2), 0.007); m.scale.set(1.1, 1.25, 0.8); m.position.set(q * Math.sin(a), y, q * Math.cos(a)); m.rotation.y = a; g.add(m); }
    const kh = toonMat('#a8946a'), kh2 = toonMat('#8a7850');
    for (const s of [-1, 1]) { const pn = outline(mesh(new RoundedBoxGeometry(0.17, 0.4, 0.05, 2, 0.02), kh), 0.009); pn.position.set(s * 0.16, 0.31, fz(0.34) - 0.02); pn.rotation.y = s * 0.35; vfx.torso.add(pn);
      for (const y of [0.29, 0.47]) { const pk = outline(mesh(new RoundedBoxGeometry(0.09, 0.08, 0.025, 2, 0.008), kh2), 0.005); pk.position.set(0, y - 0.38, 0.03); pn.add(pk); } }
    const back = outline(mesh(new THREE.SphereGeometry(0.285, 20, 14, PI * 0.6, PI * 0.8, 0.5, 1.6), kh), 0.008); back.scale.set(1, 1.2, 0.8); back.position.set(0, 0.36, 0); back.rotation.y = PI; vfx.torso.add(back);
    const cord = mesh(new THREE.TorusGeometry(0.2, 0.008, 6, 30, PI * 1.2), toonMat('#1a1a1a'), { cast: false }); cord.rotation.set(PI / 2 + 0.6, 0, PI - 0.1 * PI); cord.position.set(0, 0.58, 0.02); vfx.torso.add(cord);
    const sw = new THREE.Group(); sw.position.set(0, 0.42, fz(0.42) + 0.03); vfx.torso.add(sw); sw.add(cylM(0.055, 0.055, 0.025, '#c8ccd4', 0, 0, 0, 0.005, 18)); sw.children[0].rotation.x = PI / 2;
    const face = plane(0.08, 0.08, toonMat('#ffffff', { map: tex(64, 64, (c2, W, H) => { c2.fillStyle = '#fff'; c2.beginPath(); c2.arc(32, 32, 30, 0, 7); c2.fill(); c2.strokeStyle = '#111'; c2.lineWidth = 3; c2.beginPath(); c2.moveTo(32, 32); c2.lineTo(32, 8); c2.stroke(); c2.beginPath(); c2.moveTo(32, 32); c2.lineTo(48, 40); c2.stroke(); }) , transparent: true }), 0, 0, 0.014); sw.add(face); sw.add(cylM(0.012, 0.012, 0.03, '#c8ccd4', 0, 0.065, 0, 0.003, 8)); }

  // ---- the executive: shoulder pads; the crew's headsets; the electricians' tool belts; the extras' backpacks and a discman
  for (const s of [-1, 1]) { const sp = outline(mesh(new RoundedBoxGeometry(0.16, 0.06, 0.22, 2, 0.025), toonMat('#4a4e56')), 0.008); sp.position.set(s * 0.22, 0.66, 0); sp.rotation.z = -s * 0.25; exec.torso.add(sp); }
  const headset = (c, col = '#2a2a30') => { const g = headSpace(c); const b = outline(mesh(new THREE.TorusGeometry(0.44, 0.018, 8, 30, PI), toonMat(col)), 0.006); b.rotation.set(0, PI / 2, 0); b.position.y = 0.03; g.add(b);
    for (const s of [-1, 1]) { const cp = outline(mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.05, 16), toonMat(col)), 0.006); cp.rotation.z = PI / 2; cp.position.set(s * 0.44, 0.0, 0); g.add(cp); }
    const mic = tube(V(0.44, -0.02, 0.02), V(0.2, -0.25, 0.36), 0.008, '#2a2a30', 0.003); g.add(mic); return g; };
  headset(boom); headset(script, '#3a3a44'); headset(tech);
  const backpack = (c, col) => { const b = outline(mesh(new RoundedBoxGeometry(0.4, 0.42, 0.18, 3, 0.06), toonMat(col)), 0.01); b.position.set(0, 0.36, -0.3); c.torso.add(b); for (const s of [-1, 1]) { const st = cylM(0.02, 0.02, 0.42, '#1a1a1e', s * 0.14, 0.42, -0.02, 0.003, 6); st.rotation.x = 0.1; c.torso.add(st); } return b; };
  backpack(x1, '#c8322a'); backpack(x4, '#2a2a34'); backpack(x5, '#f4c430');
  { const g = headSpace(x2); const b = outline(mesh(new THREE.TorusGeometry(0.44, 0.015, 8, 30, PI), toonMat('#c8ccd4')), 0.005); b.rotation.set(0, PI / 2, 0); b.position.y = 0.03; g.add(b);
    for (const s of [-1, 1]) { const cp = outline(mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.04, 14), toonMat('#f4a020')), 0.005); cp.rotation.z = PI / 2; cp.position.set(s * 0.44, 0.0, 0); g.add(cp); }
    const dm = outline(mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.03, 20), toonMat('#c8ccd4')), 0.006); dm.position.set(0.18, 0.2, fz(0.2) + 0.02); dm.rotation.x = PI / 2; x2.torso.add(dm); }
  for (const c of [el1, el2, propW]) { const b = outline(mesh(new THREE.TorusGeometry(0.27, 0.035, 8, 30), toonMat('#5a3a22')), 0.006); b.rotation.x = PI / 2; b.scale.set(1, 0.84, 1); b.position.y = 0.16; c.torso.add(b);
    for (const s of [-1, 1]) c.torso.add(rbox(0.08, 0.1, 0.06, 0.015, '#3a2a1e', s * 0.2, 0.12, 0.17, 0.004)); }
  // the press operators: ear plugs (orange dots)
  for (const c of [pr1, pr2, pr3]) for (const s of [-1, 1]) c.head.add(ball(0.03, '#f08a2a', s * 0.43, -0.02, 0.04, 0.004, 8));

  // ================================================================ props
  const MINT = '#7fd8b4', MINT2 = '#5cbf98';
  // the tray (ours): mint plastic, a big compartment on the left, three on the right; slots in tray-local coordinates
  const mkTray = (col, col2, w = 0.64, d = 0.46) => { const g = new THREE.Group(), mt = toonMat(col), m2 = toonMat(col2);
    g.add(rbox(w, 0.026, d, 0.012, mt, 0, 0.013, 0, 0.008));
    for (const [x, z, ww, dd] of [[0, -d / 2 + 0.015, w, 0.03], [0, d / 2 - 0.015, w, 0.03], [-w / 2 + 0.015, 0, 0.03, d], [w / 2 - 0.015, 0, 0.03, d]]) g.add(rbox(ww, 0.05, dd, 0.012, m2, x, 0.035, z, 0.006));
    g.add(rbox(0.022, 0.04, d - 0.04, 0.008, m2, 0.02, 0.03, 0, 0.004)); g.add(rbox(w / 2 - 0.04, 0.04, 0.022, 0.008, m2, 0.16, 0.03, 0.0, 0.004)); g.add(rbox(0.022, 0.04, d / 2 - 0.03, 0.008, m2, 0.16, 0.03, 0.11, 0.004));
    return g; };
  const SLOT = { sand: V(-0.14, 0.03, 0.0), pear: V(0.16, 0.03, -0.1), brik: V(0.09, 0.03, 0.11), flan: V(0.23, 0.03, 0.11) };
  const TRAY = prop(mkTray(MINT, MINT2)); TRAY.userData.keyProp = true;
  const MJTRAY = prop(mkTray('#e8dcc0', '#d0c4a6', 0.56, 0.4));
  // the food (nothing branded): a pear, a sandwich in cling film, a juice carton, a custard flan in its cup
  const mkFood = (kind) => { const g = new THREE.Group();
    if (kind === 'pear') { const pts = [[0, 0], [0.05, 0.006], [0.075, 0.04], [0.07, 0.08], [0.045, 0.12], [0.034, 0.15], [0.02, 0.172], [0, 0.178]].map(([r, y]) => new THREE.Vector2(r, y));
      const b = outline(mesh(new THREE.LatheGeometry(pts, 18), toonMat('#c8d84a')), 0.006); g.add(b); g.add(cylM(0.006, 0.008, 0.05, '#6a4a2a', 0.004, 0.2, 0, 0.003, 6));
      const lf = outline(mesh(new THREE.SphereGeometry(0.025, 8, 6), toonMat('#5aa040')), 0.003); lf.scale.set(1.4, 0.3, 0.7); lf.position.set(0.025, 0.19, 0); g.add(lf); }
    else if (kind === 'sand') { const sh = new THREE.Shape(); sh.moveTo(-0.11, 0); sh.lineTo(0.11, 0); sh.lineTo(0, 0.17); sh.closePath();
      const geo = new THREE.ExtrudeGeometry(sh, { depth: 0.075, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 2 }); geo.translate(0, 0, -0.0375); geo.rotateX(-PI / 2);
      const b = outline(mesh(geo, toonMat('#f0d8a0')), 0.006); g.add(b);
      const fill = mesh(new THREE.BoxGeometry(0.2, 0.014, 0.14), toonMat('#6ab84a'), { cast: false }); fill.position.set(0, 0.04, -0.06); fill.scale.set(0.95, 1, 0.9); g.add(fill);
      const ham = mesh(new THREE.BoxGeometry(0.19, 0.012, 0.13), toonMat('#e89a9a'), { cast: false }); ham.position.set(0, 0.025, -0.06); g.add(ham);
      const wrap = mesh(geo, new THREE.MeshToonMaterial({ color: '#eaf8ff', gradientMap: null, transparent: true, opacity: 0.28 }), { cast: false }); wrap.scale.setScalar(1.08); g.add(wrap);
      const lab = plane(0.07, 0.035, toonMat('#ffffff', { map: tex(64, 32, (c2, W, H) => { c2.fillStyle = '#f4f0e4'; c2.fillRect(0, 0, W, H); fitLetter(c2, 'JAMÓN', W / 2, H / 2, W - 6, 18, '#c8322a'); }) }), 0, 0.087, -0.01); lab.rotation.x = -PI / 2; g.add(lab); }
    else if (kind === 'brik') { const b = outline(mesh(new THREE.BoxGeometry(0.075, 0.14, 0.05), toonMat('#ffffff', { map: tex(64, 128, (c2, W, H) => { c2.fillStyle = '#f08a2a'; c2.fillRect(0, 0, W, H); c2.fillStyle = '#ffffff'; c2.fillRect(0, H * 0.62, W, H * 0.2); c2.fillStyle = '#f8b020'; c2.beginPath(); c2.arc(W / 2, H * 0.36, 18, 0, 7); c2.fill(); c2.fillStyle = '#4a9a3a'; c2.beginPath(); c2.ellipse(W / 2 + 8, H * 0.2, 8, 4, 0.5, 0, 7); c2.fill(); fitLetter(c2, 'ZUMO', W / 2, H * 0.72, W - 6, 18, '#c8501a'); }) })), 0.006); b.position.y = 0.07; g.add(b);
      g.add(tube(V(0.015, 0.14, 0), V(0.03, 0.21, 0.005), 0.006, '#f4f0f4', 0.002)); }
    else if (kind === 'flan') { const cup = mesh(new THREE.CylinderGeometry(0.058, 0.046, 0.055, 20, 1, true), new THREE.MeshToonMaterial({ color: '#ffffff', gradientMap: null, transparent: true, opacity: 0.45, side: THREE.DoubleSide }), { cast: false }); cup.position.y = 0.028; g.add(cup);
      const f = outline(mesh(new THREE.CylinderGeometry(0.044, 0.052, 0.05, 20), toonMat('#f4d070')), 0.005); f.position.y = 0.027; g.add(f); g.add(cylM(0.044, 0.044, 0.008, '#8a4a1a', 0, 0.054, 0, 0.003, 20)); }
    return g; };
  const FOOD = { pear: prop(mkFood('pear')), sand: prop(mkFood('sand')), brik: prop(mkFood('brik')), flan: prop(mkFood('flan')) };
  const FK = ['pear', 'sand', 'brik', 'flan'];
  // glue: six shiny threads between the palm and the tray (placed every frame by glueAt), plus a glossy blob
  const glueMat = new THREE.MeshBasicMaterial({ color: '#e8fbff', transparent: true, opacity: 0.8, toneMapped: false, depthWrite: false });
  const GLUE = Array.from({ length: 7 }, () => { const m = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 6).translate(0, 0.5, 0), glueMat); m.visible = false; scene.add(m); props.push(m); return m; });
  // the red arrow sign «PEGAMENTO» (what is fake): local +x points, the tip at the origin
  const ARROW = prop(new THREE.Group());
  { const sh = new THREE.Shape(); sh.moveTo(-0.62, -0.075); sh.lineTo(-0.2, -0.075); sh.lineTo(-0.2, -0.16); sh.lineTo(0, 0); sh.lineTo(-0.2, 0.16); sh.lineTo(-0.2, 0.075); sh.lineTo(-0.62, 0.075); sh.closePath();
    const a = outline(mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.03, bevelEnabled: false }), toonMat('#e8323a')), 0.008); a.position.z = -0.015; ARROW.add(a);
    const tx = plane(0.4, 0.125, new THREE.MeshBasicMaterial({ map: tex(512, 160, (c2, W, H) => { chLetter(c2, 'PEGAMENTO', W / 2, H / 2 + 4, W - 20, 120, '#ffffff', 0.14); }), transparent: true, toneMapped: false }), -0.4, 0, 0.018); ARROW.add(tx);
    const back = tx.clone(); back.rotation.y = PI; back.position.z = -0.018; back.scale.x = -1; ARROW.add(back); }
  // the clapperboard: a dynamic slate (CLAPD) and the hinged stick (SLATE.userData.stick)
  const CLAPD = dyn(512, 384);
  const stripes = tex(256, 32, (c2, W, H) => { c2.fillStyle = '#f4f4f4'; c2.fillRect(0, 0, W, H); c2.fillStyle = '#111'; for (let x = -40; x < W; x += 52) { c2.beginPath(); c2.moveTo(x, H); c2.lineTo(x + 26, H); c2.lineTo(x + 52, 0); c2.lineTo(x + 26, 0); c2.closePath(); c2.fill(); } });
  const SLATE = prop(new THREE.Group());
  { SLATE.add(rbox(0.42, 0.3, 0.022, 0.012, '#141418', 0, 0, 0, 0.006)); const f = plane(0.4, 0.28, toonMat('#ffffff', { map: CLAPD.tex }), 0, 0, 0.0125); SLATE.add(f);
    const lo = mesh(new THREE.BoxGeometry(0.42, 0.045, 0.024), toonMat('#ffffff', { map: stripes })); lo.position.set(0, 0.175, 0); SLATE.add(outline(lo, 0.005));
    const hinge = new THREE.Group(); hinge.position.set(-0.21, 0.2, 0); SLATE.add(hinge); const st = outline(mesh(new THREE.BoxGeometry(0.42, 0.045, 0.024), toonMat('#ffffff', { map: stripes })), 0.005); st.position.set(0.21, 0.0225, 0); hinge.add(st); SLATE.userData.stick = hinge; }
  const slateDraw = (take, o = {}) => (c2, W, H) => { c2.fillStyle = '#18181c'; c2.fillRect(0, 0, W, H); c2.strokeStyle = 'rgba(255,255,255,0.85)'; c2.lineWidth = 4; c2.strokeRect(10, 10, W - 20, H - 20); c2.beginPath(); c2.moveTo(10, 120); c2.lineTo(W - 10, 120); c2.moveTo(W / 2, 10); c2.lineTo(W / 2, 120); c2.moveTo(10, 300); c2.lineTo(W - 10, 300); c2.stroke();
    c2.font = `800 30px ${CH}`; c2.fillStyle = '#f4f4f4'; c2.textAlign = 'left'; c2.textBaseline = 'middle'; c2.fillText('ROLLO 112', 24, 40); c2.fillText('ESCENA 34', W / 2 + 14, 40); c2.fillText('COMEDOR', 24, 88); c2.fillText('2001', W / 2 + 14, 88);
    c2.fillText('TOMA', 24, 150); c2.fillText('DÍA', 24, 335); c2.fillText(o.hour || '08:00', W / 2 + 14, 335);
    if (o.spin != null) { // a slot machine: three reels rolling down (o.spin 0..1 settles on 156)
      const D = [1, 5, 6]; for (let k = 0; k < 3; k++) { const x0 = 150 + k * 110, sp = clamp01((o.spin - k * 0.12) / 0.64), roll = (1 - smooth(sp)) * (12 + 6 * k) + D[k];
        c2.save(); c2.beginPath(); c2.rect(x0 - 50, 128, 100, 166); c2.clip(); c2.fillStyle = '#26262c'; c2.fillRect(x0 - 50, 128, 100, 166);
        for (let j = -1; j <= 1; j++) { const v = ((Math.floor(roll) + j) % 10 + 10) % 10, fr = roll - Math.floor(roll), y = 211 + (j - fr) * 120; c2.font = `900 140px ${CH}`; c2.textAlign = 'center'; c2.fillStyle = sp >= 1 ? '#ffd43b' : '#f4f4f4'; c2.fillText(String(v), x0, y); }
        c2.restore(); c2.strokeStyle = '#888'; c2.lineWidth = 3; c2.strokeRect(x0 - 50, 128, 100, 166); } }
    else { c2.font = `900 170px ${CH}`; c2.textAlign = 'center'; c2.fillStyle = '#f4f4f4'; c2.fillText(String(take), W / 2 + 60, 215); } };
  // the megaphone (white, a red band); the mop and the yellow bucket; the glue tube; a jug of juice
  const MEGA = prop(new THREE.Group());
  { const c1 = outline(mesh(new THREE.CylinderGeometry(0.13, 0.04, 0.32, 20, 1, true), toonMat('#f4f4f0', { side: THREE.DoubleSide })), 0.008); c1.rotation.x = PI / 2; c1.position.z = 0.16; MEGA.add(c1);
    const bd = mesh(new THREE.TorusGeometry(0.125, 0.012, 6, 24), toonMat('#c8322a')); bd.position.z = 0.3; MEGA.add(bd); MEGA.add(rbox(0.05, 0.12, 0.05, 0.015, '#2a2a30', 0, -0.07, 0.04, 0.005)); }
  const MOP = prop(new THREE.Group()); { MOP.add(cylM(0.014, 0.014, 1.35, '#c8a060', 0, 0.75, 0, 0.004, 8)); for (let i = 0; i < 10; i++) { const a = i / 10 * PI * 2; const s = cylM(0.02, 0.02, 0.2, '#e8e4dc', Math.cos(a) * 0.05, 0.05, Math.sin(a) * 0.05, 0.003, 6); s.rotation.set(Math.sin(a) * 0.3, 0, -Math.cos(a) * 0.3); MOP.add(s); } }
  const BUCKET = prop(new THREE.Group()); { BUCKET.add(rbox(0.42, 0.3, 0.32, 0.05, '#f4c020', 0, 0.2, 0, 0.008)); BUCKET.add(rbox(0.2, 0.16, 0.3, 0.02, '#4a4a50', 0.12, 0.42, 0, 0.006)); for (const s of [-1, 1]) BUCKET.add(ball(0.045, '#2a2a2a', s * 0.17, 0.045, 0.12, 0.004, 8)); }
  const GTUBE = prop(new THREE.Group()); { GTUBE.add(cylM(0.022, 0.022, 0.13, '#f4f4f0', 0, 0, 0, 0.004, 12)); GTUBE.add(cylM(0.014, 0.01, 0.035, '#2a6ac8', 0, 0.08, 0, 0.003, 10)); }
  const JUG = prop(new THREE.Group()); { JUG.add(cylM(0.08, 0.09, 0.22, '#f08a2a', 0, 0.11, 0, 0.006, 16)); const h = mesh(new THREE.TorusGeometry(0.05, 0.012, 6, 12, PI), toonMat('#f4f4f0')); h.position.set(0.09, 0.13, 0); h.rotation.z = -PI / 2; JUG.add(h); }
  const NOTE = prop(new THREE.Group()); { NOTE.add(rbox(0.2, 0.26, 0.02, 0.008, '#f4f0d8', 0, 0, 0, 0.004)); for (let i = 0; i < 5; i++) NOTE.add(plane(0.15, 0.008, toonMat('#5a6a9a'), 0, 0.08 - i * 0.04, 0.012)); }
  // the tray's empty mould (the drawn shadows of the falling food in glue!)
  const SHAD = FK.map(() => { const m = new THREE.Mesh(new THREE.CircleGeometry(0.08, 20), new THREE.MeshBasicMaterial({ color: '#000000', transparent: true, opacity: 0.35, depthWrite: false })); m.rotation.x = -PI / 2; m.visible = false; scene.add(m); props.push(m); return m; });

  // ================================================================ 1. the sound stage, Culver City (2001): the cafeteria set
  const ST = {}, sg = G.stage;
  const add = (m, g = sg) => { g.add(m); return m; };
  add(flat(46, 36, toonMat('#ffffff', { map: rtex(256, 256, concreteDraw('#4a4440'), 12, 10) }), 0, 0.002, 0));
  add(flat(9.6, 7.1, toonMat('#ffffff', { map: rtex(256, 256, linoDraw, 4.8, 3.55) }), 0.2, 0.012, -0.95));
  const CREAM = toonMat('#efe4c8'), TEAL = toonMat('#4e9a8e'), ORNG = toonMat('#d8743a'), FRAME = toonMat('#2e4a40'), STEEL = toonMat('#b8c0c8'), STEEL2 = toonMat('#8a949e'), BLACK = toonMat('#1c1c22');
  // a flat: the painted side faces +z (or the given yaw); x0..x1 along it
  const wallRun = (x0, x1, y0, y1, mat, g = sg, z = -4.5, th = 0.14) => add(box(x1 - x0, y1 - y0, th, mat, (x0 + x1) / 2, (y0 + y1) / 2, z, 0.008), g);
  // back wall (z -4.5): teal wainscot, orange stripe, cream block above, three windows
  const WIN = [-2.6, 0.4, 3.2];
  wallRun(-4.6, 5.0, 0, 1.05, TEAL); wallRun(-4.6, 5.0, 1.05, 1.12, ORNG, sg, -4.49); wallRun(-4.6, 5.0, 1.12, 1.25, CREAM); wallRun(-4.6, 5.0, 3.25, 4.2, CREAM);
  { let x = -4.6; for (const cx of WIN) { wallRun(x, cx - 0.95, 1.25, 3.25, CREAM); x = cx + 0.95; } wallRun(x, 5.0, 1.25, 3.25, CREAM); }
  for (const cx of WIN) { const g = new THREE.Group(); g.position.set(cx, 0, -4.44); sg.add(g);
    for (const [w, h, x, y] of [[1.98, 0.09, 0, 1.25], [1.98, 0.09, 0, 3.25], [0.08, 2.0, -0.95, 2.25], [0.08, 2.0, 0.95, 2.25], [0.05, 2.0, 0, 2.25], [1.9, 0.045, 0, 1.92], [1.9, 0.045, 0, 2.58]]) g.add(box(w, h, 0.1, FRAME, x, y, 0, 0.006));
    g.add(box(2.1, 0.06, 0.26, CREAM, 0, 1.22, 0.08, 0.006));
    const gl = plane(1.9, 2.0, new THREE.MeshBasicMaterial({ color: '#d8f0ff', transparent: true, opacity: 0.1, depthWrite: false }), 0, 2.25, -0.02); g.add(gl); }
  // the painted backdrop (a generic street, a yellow bus) and, between it and the windows, two huge HMIs on stands
  add(plane(17, 7.6, new THREE.MeshBasicMaterial({ map: tex(1100, 560, backdropDraw), color: '#f4ece0' }), 0.2, 2.9, -7.6));
  ST.hmi = [[-2.9, 2.55, -5.7, 0.35], [2.75, 2.65, -5.9, -0.3]].map(([x, y, z, yaw]) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = yaw; sg.add(g);
    g.add(cylM(0.05, 0.05, y, '#2a2a30', 0, y / 2, 0, 0.006, 8)); for (let i = 0; i < 3; i++) { const l = tube(V(0, 0.9, 0), V(Math.cos(i * 2.1) * 0.7, 0, Math.sin(i * 2.1) * 0.7), 0.025, '#2a2a30'); g.add(l); }
    const head = new THREE.Group(); head.position.y = y; head.rotation.x = 0.28; g.add(head); head.add(rbox(0.95, 0.8, 0.7, 0.06, '#3a3a42', 0, 0, -0.1, 0.012));
    for (const s of [-1, 1]) head.add(box(0.04, 0.9, 0.5, BLACK, s * 0.62, 0, 0.35, 0.006));
    const lens = mesh(new THREE.CircleGeometry(0.34, 32), glowMat('#fff6e0'), { cast: false }); lens.position.z = 0.26; head.add(lens);
    head.add(cylM(0.36, 0.36, 0.06, '#1a1a1e', 0, 0, 0.25, 0.008, 32)); head.children[head.children.length - 1].rotation.x = PI / 2;
    return { g, lens }; });
  ST.shafts = [[-2.9, 2.6, -5.4, -1.0, 0, 0.6], [2.75, 2.7, -5.6, 1.2, 0, -0.2]].map(([x, y, z, tx, ty, tz]) => K.shaft(sg, { from: [x, y, z], to: [tx, ty, tz], w: 1.7, h: 1.5, color: '#fff2d6', opacity: 0.1, spread: 1.4 }));
  // the cafeteria clock above the middle window; a fire extinguisher; a poster
  ST.cafClock = (() => { const g = new THREE.Group(); g.position.set(-1.1, 3.72, -4.4); sg.add(g); g.add(cylM(0.3, 0.3, 0.06, '#f4f4f0', 0, 0, 0, 0.01, 32)); g.children[0].rotation.x = PI / 2;
    const face = plane(0.52, 0.52, toonMat('#ffffff', { map: tex(128, 128, (c2, W, H) => { c2.fillStyle = '#fff'; c2.fillRect(0, 0, W, H); c2.fillStyle = '#111'; for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2; c2.fillRect(64 + Math.sin(a) * 52 - 3, 64 - Math.cos(a) * 52 - 6, 6, 12); } }) }), 0, 0, 0.035); g.add(face);
    const hr = new THREE.Group(), mn = new THREE.Group(); hr.position.z = 0.045; mn.position.z = 0.05; g.add(hr, mn); hr.add(box(0.03, 0.15, 0.01, BLACK, 0, 0.06, 0, 0)); mn.add(box(0.02, 0.22, 0.01, BLACK, 0, 0.1, 0, 0)); return { g, hr, mn }; })();
  { const ex = new THREE.Group(); ex.position.set(4.3, 0.95, -4.35); sg.add(ex); ex.add(cylM(0.08, 0.08, 0.42, '#c8322a', 0, 0, 0, 0.006, 14)); ex.add(cylM(0.03, 0.03, 0.08, '#1a1a1a', 0, 0.24, 0, 0.004, 8)); }
  add(plane(0.75, 1.0, toonMat('#ffffff', { map: tex(300, 400, (c2, W, H) => { c2.fillStyle = '#2a6ac8'; c2.fillRect(0, 0, W, H); c2.fillStyle = '#ffd43b'; c2.beginPath(); c2.arc(W / 2, H * 0.4, 90, 0, 7); c2.fill(); fitLetter(c2, '¡COME', W / 2, H * 0.74, W - 30, 60, '#fff'); fitLetter(c2, 'FRUTA!', W / 2, H * 0.88, W - 30, 60, '#fff'); c2.fillStyle = '#c8d84a'; c2.beginPath(); c2.ellipse(W / 2, H * 0.42, 40, 56, 0, 0, 7); c2.fill(); }) }), 1.8, 2.25, -4.42));
  // left flat (x -4.6): the painted side faces +x; its back is raw plywood (the «lado B»)
  { const g = new THREE.Group(); g.position.set(-4.6, 0, -0.95); g.rotation.y = PI / 2; sg.add(g);
    for (const [y0, y1, m] of [[0, 1.05, TEAL], [1.05, 1.12, ORNG], [1.12, 4.2, CREAM]]) g.add(box(7.1, y1 - y0, 0.14, m, 0, (y0 + y1) / 2, 0, 0.008));
    const door = new THREE.Group(); door.position.set(-1.6, 0, 0.08); g.add(door); door.add(box(1.1, 2.2, 0.05, toonMat('#c8a070'), 0, 1.1, 0, 0.008)); door.add(box(0.5, 0.36, 0.02, toonMat('#cfe8f4'), 0, 1.7, 0.03, 0.004));
    door.add(plane(0.7, 0.18, toonMat('#ffffff', { map: tex(256, 64, signDraw('COCINA', '#f4f0e4', '#2a2a2a')) }), 0, 2.38, 0.035));
    const ply = plane(7.1, 4.2, toonMat('#ffffff', { map: tex(1024, 600, plyDraw('COMEDOR · LADO B\nNO APOYARSE')) }), 0, 2.1, -0.075); ply.rotation.y = PI; g.add(ply);
    for (const zz of [-2.8, -0.6, 1.6]) { const br = tube(V(zz, 3.4, -0.1), V(zz + 0.2, 0, -1.6), 0.045, '#b89060', 0.006); g.add(br); g.add(box(0.4, 0.3, 0.3, toonMat('#3a3a40'), zz + 0.2, 0.15, -1.6, 0.006)); } }
  // right flat (x 5.0, z -4.5..1.0): a corkboard, the soda machine in front
  { const g = new THREE.Group(); g.position.set(5.0, 0, -1.75); g.rotation.y = -PI / 2; sg.add(g);
    for (const [y0, y1, m] of [[0, 1.05, TEAL], [1.05, 1.12, ORNG], [1.12, 4.2, CREAM]]) g.add(box(5.5, y1 - y0, 0.14, m, 0, (y0 + y1) / 2, 0, 0.008));
    g.add(rbox(1.5, 1.0, 0.05, 0.02, '#8a5a30', -1.4, 1.8, 0.08, 0.008)); g.add(plane(1.4, 0.9, toonMat('#ffffff', { map: tex(480, 320, corkDraw) }), -1.4, 1.8, 0.11)); }
  ST.soda = (() => { const g = new THREE.Group(); g.position.set(4.5, 0, -2.9); g.rotation.y = -PI / 2; sg.add(g);
    g.add(rbox(0.95, 1.95, 0.75, 0.05, '#c83a3a', 0, 0.975, 0, 0.012));
    const pm = new THREE.MeshBasicMaterial({ map: tex(256, 512, (c2, W, H) => { const gr = c2.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#ffe8a0'); gr.addColorStop(1, '#ff9a4a'); c2.fillStyle = gr; c2.fillRect(0, 0, W, H);
      for (let i = 0; i < 22; i++) { c2.strokeStyle = 'rgba(255,255,255,0.8)'; c2.lineWidth = 4; c2.beginPath(); c2.arc(30 + hash(i, 1) * 196, 40 + hash(i, 2) * 420, 6 + 12 * hash(i, 3), 0, 7); c2.stroke(); }
      c2.save(); c2.translate(W / 2, H * 0.5); c2.rotate(-PI / 2); chLetter(c2, 'REFRESCOS', 0, 0, 440, 90, '#ffffff', 0.12); c2.restore(); }), toneMapped: false });
    const pn = plane(0.58, 1.5, pm, -0.1, 1.08, 0.38); g.add(pn); for (let i = 0; i < 5; i++) g.add(box(0.14, 0.1, 0.03, toonMat('#f4f4f0'), 0.33, 1.6 - i * 0.16, 0.38, 0.004));
    g.add(box(0.3, 0.16, 0.05, BLACK, 0.2, 0.3, 0.38, 0.004)); return { g, pm }; })();
  // the serving counter: steel, steaming wells, a sneeze guard, the tray rail, a stack of OUR mint trays, the till
  ST.counter = (() => { const g = new THREE.Group(); g.position.set(-2.55, 0, -1.75); sg.add(g);
    g.add(box(3.3, 0.88, 0.75, STEEL2, 0, 0.44, 0, 0.012)); g.add(box(3.36, 0.05, 0.8, STEEL, 0, 0.9, 0, 0.008));
    for (let i = 0; i < 6; i++) g.add(box(0.03, 0.7, 0.01, toonMat('#a8b0b8'), -1.4 + i * 0.56, 0.42, 0.38, 0));
    const FOODC = ['#f4ecd0', '#7ab84a', '#e8a040', '#c86a3a', '#f4d040']; const wells = [];
    FOODC.forEach((col, i) => { const x = -1.3 + i * 0.6; g.add(box(0.5, 0.02, 0.4, toonMat('#5a626a'), x, 0.93, -0.05, 0.004)); const f = box(0.44, 0.04, 0.34, toonMat(col), x, 0.94, -0.05, 0.004); f.userData.steam = { op: 0.3, size: 0.4 }; g.add(f); wells.push(f);
      for (let k = 0; k < 6; k++) g.add(ball(0.035, col, x - 0.15 + 0.06 * k, 0.965, -0.05 + 0.08 * Math.sin(k * 2), 0.003, 6)); });
    for (const x of [-1.6, 0, 1.6]) g.add(cylM(0.015, 0.015, 0.45, '#c8d0d8', x, 1.15, 0.2, 0.004, 8));
    const sneeze = plane(3.3, 0.5, new THREE.MeshBasicMaterial({ color: '#e8f8ff', transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide }), 0, 1.36, 0.18); sneeze.rotation.x = -0.45; g.add(sneeze);
    g.add(box(3.3, 0.02, 0.02, STEEL, 0, 1.36 + 0.22, 0.08, 0.003));
    for (let i = 0; i < 3; i++) { const r = cylM(0.02, 0.02, 3.4, '#c8d0d8', 0, 0.82 + i * 0.03, 0.5 + i * 0.06, 0.004, 8); r.rotation.z = PI / 2; g.add(r); }
    for (let i = 0; i < 8; i++) { const tr = mkTray(MINT, MINT2); tr.position.set(-1.45, 0.92 + i * 0.035, 0.12); tr.scale.setScalar(0.9); tr.rotation.y = 0.04 * Math.sin(i * 3); g.add(tr); }
    const till = new THREE.Group(); till.position.set(1.9, 0, -0.1); g.add(till); till.add(box(0.5, 0.95, 0.7, STEEL2, 0, 0.475, 0, 0.008)); till.add(rbox(0.42, 0.22, 0.36, 0.03, '#3a3a42', 0, 1.06, 0, 0.008));
    const disp = plane(0.22, 0.08, glowMat('#7ae8a0'), 0, 1.24, 0.12); disp.rotation.x = -0.3; till.add(disp);
    // the hanging menu (it sways on its chains)
    const mn = new THREE.Group(); mn.position.set(0, 2.75, 0.1); g.add(mn); mn.add(plane(1.5, 0.8, toonMat('#ffffff', { map: tex(600, 320, menuDraw) }), 0, 0, 0.012)); mn.add(box(1.56, 0.86, 0.02, toonMat('#3a2a1a'), 0, 0, 0, 0.006));
    for (const s of [-1, 1]) mn.add(cylM(0.008, 0.008, 2.2, '#5a5a60', s * 0.65, 1.5, 0, 0, 6)); mn.userData.sway = { amp: 0.035, pivot: 1.4 };
    return { g, wells, mn, disp }; })();
  // the long formica tables and orange plastic chairs (right), and the low front table with the B camera
  const chair = (x, z, yaw, g = sg) => { const c = new THREE.Group(); c.position.set(x, 0, z); c.rotation.y = yaw; g.add(c); const o = toonMat('#e8742a');
    c.add(rbox(0.42, 0.05, 0.42, 0.02, o, 0, 0.45, 0, 0.006)); const bk = rbox(0.42, 0.36, 0.04, 0.02, o, 0, 0.7, -0.2, 0.006); bk.rotation.x = -0.12; c.add(bk);
    for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) c.add(cylM(0.012, 0.012, 0.45, '#8a8a90', a * 0.18, 0.225, b * 0.18, 0.003, 6)); return c; };
  const table = (x, z, w, d, g = sg, col = '#e8d8b0') => { const tg = new THREE.Group(); tg.position.set(x, 0, z); g.add(tg); tg.add(rbox(w, 0.05, d, 0.015, col, 0, 0.74, 0, 0.008)); tg.add(box(w, 0.03, d, toonMat('#9aa0a8'), 0, 0.705, 0, 0.004));
    for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) tg.add(cylM(0.025, 0.025, 0.72, '#8a8a90', a * (w / 2 - 0.1), 0.36, b * (d / 2 - 0.1), 0.004, 8)); return tg; };
  ST.tables = [[3.3, -0.6], [3.3, -2.6]].map(([x, z]) => { const tg = table(x, z, 2.4, 0.85); for (let i = 0; i < 4; i++) { chair(x - 0.85 + i * 0.57, z - 0.62, 0); chair(x - 0.85 + i * 0.57, z + 0.62, PI); }
    for (let i = 0; i < 3; i++) { const tr = mkTray(MINT, MINT2); tr.scale.setScalar(0.75); tr.position.set(x - 0.7 + i * 0.7, 0.77, z + (i % 2 ? 0.15 : -0.15)); tr.rotation.y = 0.2 * Math.sin(i * 5); sg.add(tr); tr.add(ball(0.07, i % 2 ? '#e8a040' : '#c8d84a', -0.1, 0.07, 0, 0.004, 10)); }
    return tg; });
  const FT = table(1.05, 2.15, 1.2, 0.7, sg, '#e0d0a8'); FT.scale.y = 0.8;
  // the 35 mm film cameras (generic): body, magazine, matte box, lens; CAMA on the dolly, CAMB on a hi-hat on the front table
  const filmCam = () => { const g = new THREE.Group(); g.add(rbox(0.34, 0.3, 0.5, 0.03, '#2a2a30', 0, 0, 0, 0.01));
    const mag = new THREE.Group(); mag.position.set(0, 0.25, -0.05); g.add(mag); for (const z of [-0.12, 0.12]) { const r = cylM(0.15, 0.15, 0.1, '#1e1e24', 0, 0, z, 0.008, 22); r.rotation.z = PI / 2; mag.add(r); }
    const lens = cylM(0.085, 0.085, 0.24, '#141418', 0, 0, 0.36, 0.008, 18); lens.rotation.x = PI / 2; g.add(lens);
    const glass = mesh(new THREE.CircleGeometry(0.07, 20), new THREE.MeshBasicMaterial({ color: '#5a7ab8', toneMapped: false }), { cast: false }); glass.position.z = 0.485; g.add(glass);
    g.add(box(0.36, 0.28, 0.06, BLACK, 0, 0, 0.52, 0.006)); for (const s of [-1, 1]) { const fl = box(0.02, 0.28, 0.16, BLACK, s * 0.18, 0, 0.6, 0.004); fl.rotation.y = s * 0.35; g.add(fl); }
    g.add(box(0.06, 0.1, 0.25, toonMat('#3a3a42'), 0.2, 0.05, -0.05, 0.005)); g.add(cylM(0.03, 0.03, 0.2, '#3a3a42', 0, 0.06, -0.33, 0.005, 8)); g.children[g.children.length - 1].rotation.x = PI / 2;
    const tally = ball(0.022, glowMat('#ff3030'), 0.12, 0.17, 0.2, 0.003, 8); g.add(tally); g.userData.tally = tally; return g; };
  ST.track = (() => { const g = new THREE.Group(); g.position.set(0, 0, 3.7); sg.add(g); for (const s of [-1, 1]) { const r = cylM(0.025, 0.025, 8, '#a8aab0', 0, 0.06, s * 0.3, 0.004, 8); r.rotation.z = PI / 2; g.add(r); }
    for (let i = 0; i < 17; i++) g.add(box(0.12, 0.05, 0.8, toonMat('#6a4a2a'), -4 + i * 0.5, 0.025, 0, 0.004)); return g; })();
  ST.dolly = (() => { const g = new THREE.Group(); sg.add(g); g.add(rbox(0.8, 0.22, 0.75, 0.04, '#3a3a42', 0, 0.2, 0, 0.01)); for (const a of [-1, 1]) for (const b of [-1, 1]) g.add(ball(0.06, '#1a1a1e', a * 0.32, 0.08, b * 0.3, 0.005, 10));
    g.add(cylM(0.06, 0.08, 0.75, '#2a2a30', 0, 0.68, 0, 0.008, 12)); const cmA = filmCam(); cmA.position.set(0, 1.25, 0); g.add(cmA); g.userData.cam = cmA;
    g.add(box(0.16, 0.22, 0.03, BLACK, 0.3, 1.45, -0.1, 0.004)); const mon = plane(0.14, 0.1, new THREE.MeshBasicMaterial({ color: '#8ab8e8', toneMapped: false }), 0.3, 1.45, -0.117); mon.rotation.y = PI; g.add(mon); return g; })();
  ST.camB = (() => { const g = new THREE.Group(); g.position.set(1.0, 0.62, 1.95); sg.add(g); g.add(cylM(0.12, 0.14, 0.06, '#2a2a30', 0, 0.03, 0, 0.006, 16)); const cm = filmCam(); cm.position.y = 0.24; cm.scale.setScalar(0.85); g.add(cm); g.rotation.y = yawTo(1.0, 1.95, -0.3, 0.6); return g; })();
  // Fresnels and a big soft box on stands, black flags, cables
  const stand = (x, z, h, yaw, g = sg) => { const s = new THREE.Group(); s.position.set(x, 0, z); s.rotation.y = yaw; g.add(s); s.add(cylM(0.025, 0.025, h, '#3a3a40', 0, h / 2, 0, 0.004, 8));
    for (let i = 0; i < 3; i++) s.add(tube(V(0, 0.5, 0), V(Math.cos(i * 2.1) * 0.45, 0, Math.sin(i * 2.1) * 0.45), 0.018, '#3a3a40', 0.003)); return s; };
  const fresnel = (x, z, h, tx, ty, tz, col = '#fff2d8', g = sg) => { const s = stand(x, z, h, 0, g); const hd = new THREE.Group(); hd.position.y = h; s.add(hd);
    hd.add(rbox(0.36, 0.34, 0.42, 0.04, '#2a2a30', 0, 0, 0, 0.008)); const lens = mesh(new THREE.CircleGeometry(0.15, 24), glowMat(col), { cast: false }); lens.position.z = 0.215; hd.add(lens);
    for (const [a, b] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) { const d = box(a ? 0.02 : 0.36, a ? 0.34 : 0.02, 0.2, BLACK, a * 0.19, b * 0.18, 0.3, 0.004); d.rotation.set(-b * 0.5, a * 0.5, 0); hd.add(d); }
    s.updateMatrixWorld(true); hd.lookAt(new THREE.Vector3(tx, ty, tz).add(g === sg ? V() : g.position)); return { s, hd, lens }; };
  ST.lights = [fresnel(-3.2, 3.1, 2.6, -0.4, 1.2, 0.4), fresnel(3.8, 2.6, 2.9, -0.2, 1.2, 0.3, '#ffe8c8'), fresnel(-4.0, 1.3, 3.2, -0.3, 1.0, 0.2)];
  ST.flags = [[2.6, 3.0, 2.3, 0.5], [-2.2, 3.4, 2.4, -0.4]].map(([x, z, h, yaw]) => { const s = stand(x, z, h, yaw); s.add(box(0.7, 0.55, 0.02, BLACK, 0.3, h, 0, 0.004)); return s; });
  for (const pts of [[[-3.2, 0.02, 3.1], [-2.0, 0.02, 3.5], [-0.4, 0.02, 4.4], [0.2, 0.02, 5.5]], [[3.8, 0.02, 2.6], [4.4, 0.02, 3.6], [5.4, 0.02, 4.0]], [[0, 0.02, 4.0], [1.2, 0.02, 4.6], [2.6, 0.02, 4.4], [4.8, 0.02, 3.8]]]) add(curveTube(pts.map((p) => V(...p)), 0.022, '#1a1a1e', 0.003));
  // the catwalk above the set (no ceiling): a walkway with rails, hanging lamps, cable loops
  ST.catwalk = (() => { const g = new THREE.Group(); g.position.set(0.5, 5.4, -0.6); sg.add(g); g.add(box(13, 0.06, 0.8, toonMat('#4a4a52'), 0, 0, 0, 0.008));
    for (const s of [-1, 1]) { const r = cylM(0.025, 0.025, 13, '#6a6a72', 0, 1.0, s * 0.4, 0.004, 8); r.rotation.z = PI / 2; g.add(r); const r2 = r.clone(); r2.position.y = 0.5; g.add(r2); for (let i = 0; i < 14; i++) g.add(cylM(0.02, 0.02, 1.0, '#6a6a72', -6.5 + i, 0.5, s * 0.4, 0.003, 6)); }
    const lamps = []; for (let i = 0; i < 6; i++) { const L = new THREE.Group(); L.position.set(-5 + i * 2, -0.45, 0.55); g.add(L); L.add(rbox(0.3, 0.3, 0.38, 0.03, '#2a2a30', 0, 0, 0, 0.006)); const ln = mesh(new THREE.CircleGeometry(0.12, 20), glowMat('#fff0d0'), { cast: false }); ln.position.set(0, -0.16, 0.05); ln.rotation.x = PI / 2 + 0.5; L.add(ln); L.rotation.x = -0.5; lamps.push(L);
      g.add(curveTube([V(-5 + i * 2, -0.3, 0.5), V(-4.6 + i * 2, -0.9, 0.3), V(-4.2 + i * 2, -0.2, 0.1)], 0.015, '#1a1a1e', 0.002)); }
    for (let i = 0; i < 4; i++) g.add(curveTube([V(-6 + i * 3.4, -0.02, -0.4), V(-5.2 + i * 3.4, -1.1 - 0.4 * hash(i, 3), -0.45), V(-4.3 + i * 3.4, -0.02, -0.4)], 0.018, '#1a1a1e', 0.002));
    return { g, lamps }; })();
  // the props puddle (re-poured between takes) and the stains of the earlier takes (miss2 on)
  ST.puddle = add(new THREE.Mesh(new THREE.CircleGeometry(0.3, 24), new THREE.MeshToonMaterial({ color: '#f0a030', gradientMap: null, transparent: true, opacity: 0.9 })));
  ST.puddle.rotation.x = -PI / 2; ST.puddle.position.set(0.62, 0.02, 0.35); ST.puddle.scale.set(1.3, 0.8, 1); ST.puddle.renderOrder = 1;
  ST.floorStains = Array.from({ length: 14 }, (_, i) => { const m = new THREE.Mesh(new THREE.CircleGeometry(0.16 + 0.1 * hash(i, 1), 14), new THREE.MeshToonMaterial({ color: ['#f0a030', '#f4d070', '#c8d84a', '#e8742a'][i % 4], gradientMap: null, transparent: true, opacity: 0.85 }));
    const v = m.geometry.attributes.position; for (let k = 1; k < v.count; k++) { const r = 0.7 + 0.5 * hash(k, i + 7); v.setXY(k, v.getX(k) * r, v.getY(k) * r); }
    m.rotation.x = -PI / 2; m.rotation.z = hash(i, 4) * 6; m.position.set(-1.2 + 2.6 * hash(i, 2), 0.016 + i * 0.0004, -0.6 + 2.0 * hash(i, 3)); m.visible = false; sg.add(m); return m; });
  // ---- behind the left flat (x < -4.6): the prop table with numbered meals, the bin, the stage clock, apple boxes
  ST.back = (() => { const g = new THREE.Group(); sg.add(g);
    const pt = table(-6.6, -1.6, 2.4, 0.8, g, '#d8d4cc');
    const meals = []; for (let i = 0; i < 12; i++) { const m = new THREE.Group(); m.position.set(-7.6 + Math.floor(i / 2) * 0.4, 0.77, -1.78 + (i % 2) * 0.36); g.add(m);
      const tr = mkTray(MINT, MINT2, 0.32, 0.34); tr.scale.setScalar(1); m.add(tr); const pr = ball(0.045, '#c8d84a', 0.07, 0.07, -0.06, 0.004, 10); m.add(pr); const br = box(0.04, 0.07, 0.03, toonMat('#f08a2a'), 0.06, 0.06, 0.08, 0.003); m.add(br);
      const sd = box(0.12, 0.04, 0.08, toonMat('#f0d8a0'), -0.07, 0.05, 0, 0.003); m.add(sd); const fl = cylM(0.025, 0.03, 0.03, '#f4d070', -0.07, 0.05, 0.1, 0.003, 10); m.add(fl);
      const lab = plane(0.12, 0.08, toonMat('#ffffff', { map: tex(64, 48, (c2, W, H) => { c2.fillStyle = '#fff'; c2.fillRect(0, 0, W, H); c2.strokeStyle = '#111'; c2.lineWidth = 3; c2.strokeRect(2, 2, W - 4, H - 4); fitLetter(c2, String(i + 1), W / 2, H / 2 + 2, W - 8, 34, '#c8322a'); }) }), 0, 0.12, -0.17); m.add(lab); meals.push(m); }
    g.add(plane(1.0, 0.25, toonMat('#ffffff', { map: tex(400, 100, signDraw('ATREZO · COMIDA', '#ffe060', '#2a2a2a')) }), -6.6, 1.45, -2.05));
    { const pole = cylM(0.02, 0.02, 1.5, '#6a6a70', -6.6, 0.75, -2.07, 0.003, 6); g.add(pole); }
    const bin = new THREE.Group(); bin.position.set(-6.9, 0, 0.7); g.add(bin); bin.add(cylM(0.26, 0.22, 0.75, '#3a5a8a', 0, 0.375, 0, 0.01, 18));
    const fill = []; for (let i = 0; i < 14; i++) { const it = i % 3 === 0 ? ball(0.06, '#c8d84a', 0, 0, 0, 0.004, 8) : i % 3 === 1 ? box(0.05, 0.09, 0.04, toonMat('#f08a2a'), 0, 0, 0, 0.003) : ball(0.07, '#f4f0e4', 0, 0, 0, 0.004, 6);
      it.position.set(0.16 * Math.cos(i * 2.3), 0.72 + 0.06 * Math.floor(i / 4), 0.16 * Math.sin(i * 2.3)); it.rotation.set(i, i * 2, 0); bin.add(it); fill.push(it); }
    const clock = new THREE.Group(); clock.position.set(-6.0, 2.45, -2.45); g.add(cylM(0.025, 0.025, 2.4, '#3a3a40', -6.0, 1.2, -2.52, 0.004, 8)); g.add(clock); clock.add(cylM(0.34, 0.34, 0.08, '#1a1a1e', 0, 0, 0, 0.01, 32)); clock.children[0].rotation.x = PI / 2;
    clock.add(plane(0.58, 0.58, toonMat('#ffffff', { map: tex(128, 128, (c2, W, H) => { c2.fillStyle = '#f8f4e8'; c2.beginPath(); c2.arc(64, 64, 62, 0, 7); c2.fill(); c2.fillStyle = '#111'; for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2; c2.save(); c2.translate(64 + Math.sin(a) * 50, 64 - Math.cos(a) * 50); c2.rotate(a); c2.fillRect(-3, -7, 6, 14); c2.restore(); } }), transparent: true }), 0, 0, 0.045));
    const chr = new THREE.Group(), cmn = new THREE.Group(); chr.position.z = 0.05; cmn.position.z = 0.055; clock.add(chr, cmn); chr.add(box(0.035, 0.17, 0.01, BLACK, 0, 0.07, 0, 0)); cmn.add(box(0.022, 0.25, 0.01, toonMat('#c8322a'), 0, 0.11, 0, 0));
    g.add(box(0.12, 4.5, 4.5, toonMat('#2a2a30'), -8.8, 2.25, -0.9, 0.008));
    const ab = [[-5.6, 0.4, 0], [-5.6, 0.4, 0.3], [-6.25, -0.35, 0]].map(([x, z, yy]) => { const b = rbox(0.5, 0.3, 0.34, 0.015, '#c89a5a', x, 0.15 + yy, z, 0.006); g.add(b); return b; });
    g.add(plane(0.3, 0.12, toonMat('#ffffff', { map: tex(128, 48, signDraw('CAJA', '#c89a5a', '#2a1a0a')) }), -5.6, 0.15, 0.575));
    const coffee = new THREE.Group(); coffee.position.set(-7.8, 0, -0.6); g.add(coffee); coffee.add(table(0, 0, 0.7, 0.5, coffee, '#3a3a40')); coffee.add(cylM(0.07, 0.07, 0.32, '#c8322a', 0, 0.92, 0, 0.006, 14));
    for (let i = 0; i < 3; i++) coffee.add(cylM(0.035, 0.03, 0.09, '#f4f4f0', -0.2 + i * 0.1, 0.81, 0.12, 0.003, 10));
    const work = K.lamp(g, { kind: 'floor', x: -5.1, z: -2.7, color: '#ffe0b0', light: { intensity: 2.0, distance: 7 } });
    return { g, meals, bin, fill, clock, chr, cmn, ab, work }; })();
  // ---- the video village (front right): two CRT monitors on a cart facing +x, the director's chair, the canvas chairs
  const MON = [dyn(320, 240), dyn(320, 240)];
  ST.village = (() => { const g = new THREE.Group(); g.position.set(4.9, 0, 3.2); sg.add(g);
    g.add(rbox(0.6, 0.06, 1.1, 0.02, '#3a3a42', 0, 0.85, 0, 0.006)); g.add(rbox(0.6, 0.06, 1.1, 0.02, '#3a3a42', 0, 0.25, 0, 0.006)); for (const a of [-1, 1]) for (const b of [-1, 1]) g.add(cylM(0.02, 0.02, 0.85, '#8a8a90', a * 0.27, 0.45, b * 0.5, 0.003, 6));
    const scr = MON.map((m, i) => { const mg = new THREE.Group(); mg.position.set(0, 1.12, -0.27 + i * 0.54); mg.rotation.y = PI / 2 + (i ? -0.12 : 0.12); g.add(mg); mg.add(rbox(0.5, 0.44, 0.42, 0.04, '#2a2a30', 0, 0, -0.08, 0.008));
      const s = plane(0.42, 0.32, new THREE.MeshBasicMaterial({ map: m.tex, toneMapped: false }), 0, 0.01, 0.135); mg.add(s); return s; });
    const dchair = new THREE.Group(); dchair.position.set(1.25, 0, 0.1); dchair.rotation.y = -PI / 2; g.add(dchair);
    const canvasM = toonMat('#2a2a30'); dchair.add(box(0.5, 0.04, 0.42, canvasM, 0, 0.62, 0, 0.004)); dchair.add(box(0.5, 0.3, 0.03, canvasM, 0, 0.92, -0.2, 0.004));
    dchair.add(plane(0.4, 0.12, toonMat('#ffffff', { map: tex(256, 64, (c2, W, H) => { c2.fillStyle = '#2a2a30'; c2.fillRect(0, 0, W, H); fitLetter(c2, 'DIRECTOR', W / 2, H / 2 + 2, W - 20, 44, '#f4f0e4'); }) }), 0, 0.94, -0.18));
    for (const a of [-1, 1]) { const l1 = tube(V(a * 0.24, 0, -0.2), V(a * 0.24, 0.62, 0.2), 0.018, '#c8a060'); const l2 = tube(V(a * 0.24, 0, 0.2), V(a * 0.24, 0.62, -0.2), 0.018, '#c8a060'); dchair.add(l1, l2); dchair.add(cylM(0.015, 0.015, 0.5, '#c8a060', a * 0.24, 0.9, -0.2, 0.003, 6)); }
    const thermos = cylM(0.06, 0.06, 0.28, '#5a8a5a', 0.05, 1.02, 0.42, 0.006, 12); g.add(thermos);
    const ant = cylM(0.008, 0.008, 0.4, '#1a1a1a', 0, 1.55, 0.45, 0.002, 6); g.add(ant);
    return { g, scr, dchair }; })();

  // ================================================================ 3. the DVD commentary room (2002)
  const DV = {}, dg = G.dvd;
  { const foam = toonMat('#ffffff', { map: rtex(256, 256, foamDraw, 6, 2.5) }); dg.add(box(7, 3.0, 0.2, foam, 0, 1.5, -2.6, 0.01)); const sf = toonMat('#ffffff', { map: rtex(256, 256, foamDraw, 5, 2.5) });
    for (const s of [-1, 1]) dg.add(box(0.2, 3.0, 6, sf, s * 3.5, 1.5, 0.3, 0.01));
    dg.add(flat(7, 6, toonMat('#ffffff', { map: rtex(256, 256, concreteDraw('#3a3a44'), 3, 3) }), 0, 0.005, 0.3)); dg.add(flat(3.2, 2.2, toonMat('#5a3a4a'), 0.1, 0.012, 0.2));
    // the black leather sofa
    const sofa = new THREE.Group(); sofa.position.set(-0.4, 0, -1.4); dg.add(sofa); DV.sofa = sofa; const lea = toonMat('#24242a');
    sofa.add(rbox(2.2, 0.42, 0.9, 0.1, lea, 0, 0.21, 0, 0.01)); sofa.add(rbox(2.2, 0.62, 0.26, 0.1, lea, 0, 0.66, -0.34, 0.01)); for (const s of [-1, 1]) sofa.add(rbox(0.26, 0.58, 0.9, 0.1, lea, s * 1.1, 0.42, 0, 0.01));
    for (const s of [-1, 1]) { const cu = rbox(0.95, 0.16, 0.66, 0.07, '#2e2e36', s * 0.5, 0.48, 0.08, 0.008); sofa.add(cu); }
    const hl = mesh(new THREE.SphereGeometry(0.1, 8, 6), new THREE.MeshBasicMaterial({ color: '#7a7a8a' })); hl.scale.set(3, 0.4, 0.3); hl.position.set(0.3, 0.92, -0.2); sofa.add(hl);
    // the low table with two desk mics (red foam), water bottles, an empty DVD case
    const lt = table(-0.3, -0.35, 1.4, 0.6, dg, '#3a2a22'); lt.scale.set(1, 0.6, 1);
    DV.mics = [-0.7, 0.2].map((x) => { const m = new THREE.Group(); m.position.set(x, 0.47, -0.3); dg.add(m); m.add(cylM(0.06, 0.07, 0.02, '#1a1a1e', 0, 0.01, 0, 0.004, 14)); const arm = tube(V(0, 0, 0), V(0, 0.32, -0.12), 0.01, '#1a1a1e'); m.add(arm);
      const foamB = ball(0.06, '#c8322a', 0, 0.36, -0.14, 0.006, 14); foamB.scale.set(1, 1.2, 1); m.add(foamB); return m; });
    DV.bottles = [-0.95, -0.55, 0.45].map((x, i) => { const b = new THREE.Group(); b.position.set(x, 0.46, -0.15 + 0.1 * i); dg.add(b); b.add(cylM(0.035, 0.035, 0.2, new THREE.MeshToonMaterial({ color: '#c8e8ff', gradientMap: null, transparent: true, opacity: 0.6 }), 0, 0.1, 0, 0.004, 12)); b.add(cylM(0.02, 0.02, 0.03, '#2a6ac8', 0, 0.215, 0, 0.003, 8)); b.add(cylM(0.036, 0.036, 0.06, '#2a6ac8', 0, 0.1, 0, 0, 12)); return b; });
    const dvdc = rbox(0.14, 0.02, 0.19, 0.005, '#1a1a1e', 0.05, 0.47, -0.45, 0.003); dg.add(dvdc); dvdc.rotation.y = 0.3;
    // the plasma TV (2002) on a cart, showing OUR tray scene
    DV.tvD = dyn(512, 288);
    const tv = new THREE.Group(); tv.position.set(-1.85, 0, 0.3); tv.rotation.y = yawTo(-1.85, 0.3, 0.11, -0.08); dg.add(tv); DV.tv = tv;
    tv.add(rbox(0.7, 0.06, 0.5, 0.02, '#4a4a52', 0, 0.7, 0, 0.006)); tv.add(rbox(0.7, 0.06, 0.5, 0.02, '#4a4a52', 0, 0.2, 0, 0.006)); for (const a of [-1, 1]) for (const b of [-1, 1]) tv.add(cylM(0.02, 0.02, 0.7, '#8a8a90', a * 0.32, 0.38, b * 0.22, 0.003, 6));
    tv.add(rbox(1.28, 0.76, 0.1, 0.03, '#1e1e24', 0, 1.18, 0, 0.01)); tv.add(box(0.12, 0.08, 0.08, toonMat('#3a3a42'), 0, 0.78, 0, 0.004));
    const tvs = plane(1.16, 0.65, new THREE.MeshBasicMaterial({ map: DV.tvD.tex, toneMapped: false }), 0, 1.19, 0.055); tv.add(tvs); DV.tvScreen = tvs;
    tv.add(box(0.3, 0.12, 0.25, toonMat('#2a2a30'), 0, 0.28, 0, 0.004)); tv.add(plane(0.24, 0.02, glowMat('#40ff80'), 0.05, 0.28, 0.127));
    DV.tvL = new THREE.PointLight('#8ab8ff', 2.4, 6, 1.4); DV.tvL.position.set(-1.35, 1.2, 0.45); dg.add(DV.tvL);
    DV.lamp = K.lamp(dg, { kind: 'floor', x: 2.9, z: -0.9, color: '#ffd8a0', light: { intensity: 1.6, distance: 6, flicker: 0.25, hz: 6 } });
    // the technician's corner: a desk with a mixing desk and a CRT (back right)
    const tdesk = table(2.2, -1.9, 1.4, 0.6, dg, '#2a2a30'); tdesk.rotation.y = -0.3;
    DV.mixer = rbox(0.8, 0.06, 0.4, 0.02, '#3a3a42', 2.2, 0.79, -1.9, 0.006); dg.add(DV.mixer); for (let i = 0; i < 8; i++) dg.add(box(0.02, 0.03, 0.12, toonMat(i % 3 ? '#e8e8e8' : '#c8322a'), 1.88 + i * 0.09, 0.83, -1.9 + 0.08 * Math.sin(i * 2), 0.002));
    DV.vu = Array.from({ length: 6 }, (_, i) => { const m = box(0.03, 0.1, 0.01, glowMat(i < 4 ? '#40ff80' : '#ffb030'), 1.95 + i * 0.05, 1.05, -2.1, 0); dg.add(m); return m; });
    dg.add(rbox(0.4, 0.3, 0.06, 0.02, '#1a1a1e', 2.15, 1.05, -2.12, 0.004));
    dg.add(plane(0.9, 0.3, toonMat('#ffffff', { map: tex(360, 120, signDraw('GRABANDO', '#3a0a0a', '#ff4040')) }), 0, 2.45, -2.48));
    DV.onAir = mesh(new THREE.PlaneGeometry(0.82, 0.24), glowMat('#ff3030', { transparent: true, opacity: 0.25 }), { cast: false }); DV.onAir.position.set(0, 2.45, -2.47); dg.add(DV.onAir);
    // a poster of OUR take on the wall: no film art (a mint tray drawn on white)
    dg.add(plane(0.7, 0.95, toonMat('#ffffff', { map: tex(280, 380, (c2, W, H) => { c2.fillStyle = '#f4f0e4'; c2.fillRect(0, 0, W, H); actorArt(c2, W * 0.62, H * 0.34, 52, { food: 4 }); fitLetter(c2, 'TOMA 156', W / 2, H * 0.9, W - 30, 46, '#c8322a'); }) }), -2.4, 1.75, -2.48)); }

  // ================================================================ 4. the studio lift (2001): wood panels, brass, a floor dial, a mirror, a plant
  const LF = {}, lg = G.lift, HW = 1.5, HD = 1.75;
  { const wood = toonMat('#ffffff', { map: tex(256, 256, woodPanel) }); lg.add(flat(2 * HW, 2 * HD, toonMat('#ffffff', { map: rtex(128, 128, carpetDraw, 2, 2) }), 0, 0.005, 0));
    LF.wb = box(2 * HW, 2.7, 0.1, wood, 0, 1.35, -HD, 0.01); lg.add(LF.wb); LF.wl = box(0.1, 2.7, 2 * HD, wood, -HW, 1.35, 0, 0.01); LF.wr = box(0.1, 2.7, 2 * HD, wood, HW, 1.35, 0, 0.01); lg.add(LF.wl, LF.wr);
    const mir = plane(1.3, 1.3, new THREE.MeshBasicMaterial({ color: '#b8c8d0' }), 0, 1.45, -HD + 0.06); lg.add(mir); lg.add(box(1.4, 1.4, 0.03, toonMat('#c8a050'), 0, 1.45, -HD + 0.04, 0.006));
    for (const s of [-1, 1]) { const r = cylM(0.025, 0.025, 2 * HD - 0.2, '#d8b060', s * (HW - 0.1), 0.95, 0, 0.004, 10); r.rotation.x = PI / 2; lg.add(r); }
    const rb = cylM(0.025, 0.025, 2 * HW - 0.2, '#d8b060', 0, 0.95, -HD + 0.08, 0.004, 10); rb.rotation.z = PI / 2; lg.add(rb);
    lg.add(box(2 * HW, 0.1, 2 * HD, toonMat('#3a2a1a'), 0, 2.75, 0, 0.01)); LF.ceilL = plane(1.6, 0.8, glowMat('#fff4dc'), 0, 2.69, 0); LF.ceilL.rotation.x = PI / 2; lg.add(LF.ceilL);
    // the door wall: jambs, a lintel; the brass doors slide open; the button panel on the right wall
    LF.wf = new THREE.Group(); lg.add(LF.wf); for (const s of [-1, 1]) LF.wf.add(box(HW - 1.0, 2.7, 0.12, wood, s * (1.0 + (HW - 1.0) / 2), 1.35, HD, 0.008)); LF.wf.add(box(2 * HW, 0.4, 0.12, wood, 0, 2.5, HD, 0.008));
    LF.doors = [-1, 1].map((s) => { const d = box(1.0, 2.3, 0.05, toonMat('#c8a050'), s * 0.5, 1.15, HD - 0.03, 0.008); lg.add(d); for (const y of [0.6, 1.7]) d.add(box(0.8, 0.02, 0.01, toonMat('#a88030'), 0, y - 1.15, 0.03, 0)); return d; });
    const pan = new THREE.Group(); pan.position.set(HW - 0.06, 1.25, HD - 0.5); pan.rotation.y = -PI / 2; lg.add(pan); pan.add(rbox(0.26, 0.6, 0.03, 0.01, '#c8a050', 0, 0, 0, 0.004));
    LF.btns = Array.from({ length: 8 }, (_, i) => { const b = ball(0.025, '#f4e8c0', -0.05 + (i % 2) * 0.1, 0.22 - Math.floor(i / 2) * 0.12, 0.02, 0.003, 10); pan.add(b); return b; });
    // two floor dials (above the doors, and above the mirror): their needles turn
    const dial = (x, y, z, ry) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; lg.add(g); g.add(cylM(0.17, 0.17, 0.03, '#c8a050', 0, 0, 0, 0.005, 24)); g.children[0].rotation.x = PI / 2;
      g.add(plane(0.3, 0.3, toonMat('#ffffff', { map: tex(128, 128, (c2, W, H) => { c2.fillStyle = '#f4ecd0'; c2.beginPath(); c2.arc(64, 64, 60, PI, 0); c2.fill(); c2.font = `800 16px ${CH}`; c2.fillStyle = '#2a1a0a'; c2.textAlign = 'center';
        for (let i = 0; i < 7; i++) { const a = PI + i / 6 * PI; c2.fillText(['B', '1', '2', '3', '4', '5', '6'][i], 64 + Math.cos(a) * 46, 70 + Math.sin(a) * 46); } }), transparent: true }), 0, 0, 0.017));
      const nd = new THREE.Group(); nd.position.z = 0.022; g.add(nd); nd.add(box(0.012, 0.12, 0.004, toonMat('#c8322a'), 0, 0.05, 0, 0)); return { g, nd }; };
    LF.dial = dial(0, 2.5, HD - 0.08, PI); LF.dial2 = dial(0, 2.38, -HD + 0.07, 0);
    // the corridor beyond the doors
    const cor = new THREE.Group(); cor.position.set(0, 0, HD); lg.add(cor); cor.add(flat(3.4, 4, toonMat('#ffffff', { map: rtex(128, 128, carpetDraw, 3, 4) }), 0, 0.004, 2.0)); cor.add(box(3.6, 2.8, 0.1, toonMat('#e8dcc4'), 0, 1.4, 4.0, 0.008));
    for (const s of [-1, 1]) cor.add(box(0.1, 2.8, 4, toonMat('#e0d4bc'), s * 1.7, 1.4, 2.0, 0.008));
    const pot = new THREE.Group(); pot.position.set(1.1, 0, 3.4); cor.add(pot); pot.add(cylM(0.2, 0.16, 0.35, '#8a4a2a', 0, 0.175, 0, 0.006, 14)); pot.add(cylM(0.02, 0.025, 1.0, '#5a3a1a', 0, 0.8, 0, 0.003, 6));
    LF.ficus = []; for (let i = 0; i < 9; i++) { const l = ball(0.16 + 0.05 * hash(i, 2), i % 2 ? '#4a8a3a' : '#3a7a2e', 0.25 * Math.cos(i * 2.4), 1.15 + 0.12 * (i % 3), 0.25 * Math.sin(i * 2.4), 0.006, 10); pot.add(l); LF.ficus.push(l); }
    { const pst = plane(0.8, 0.6, toonMat('#ffffff', { map: tex(320, 240, (c2, W, H) => { c2.fillStyle = '#c8a050'; c2.fillRect(0, 0, W, H); c2.fillStyle = '#2a3a5a'; c2.fillRect(14, 14, W - 28, H - 28); c2.fillStyle = '#f4c430'; c2.beginPath(); c2.arc(W / 2, H * 0.45, 50, 0, 7); c2.fill(); fitLetter(c2, 'ESTUDIOS', W / 2, H * 0.82, W - 60, 30, '#f4f0e4'); }) }), -0.7, 1.6, 3.94); pst.rotation.y = PI; cor.add(pst); }
    for (const x of [-0.9, 0.9]) { const sc = K.lamp(cor, { kind: 'sconce', x, y: 1.9, z: 3.93, color: '#ffe0b0', light: false }); sc.group.rotation.y = PI; }
    // the plastic plant in the car and the muzak speaker grille
    const pl = new THREE.Group(); pl.position.set(-HW + 0.3, 0, -HD + 0.3); lg.add(pl); pl.add(cylM(0.14, 0.11, 0.3, '#2a2a30', 0, 0.15, 0, 0.006, 12)); LF.plant = [];
    for (let i = 0; i < 7; i++) { const lf = outline(mesh(new THREE.SphereGeometry(0.09, 8, 6), toonMat('#5aa04a')), 0.005); lf.scale.set(0.5, 1.6, 0.25); lf.position.set(0.08 * Math.cos(i * 0.9), 0.5 + 0.05 * i, 0.08 * Math.sin(i * 0.9)); lf.rotation.set(0.5 * Math.cos(i), i, 0.5 * Math.sin(i)); pl.add(lf); LF.plant.push(lf); }
    lg.add(cylM(0.14, 0.14, 0.02, '#b8a070', -0.7, 2.69, -0.6, 0.004, 18)); }

  const PR = {}, pg = G.press;
  PR.pageD = dyn(512, 640);
  const frontDraw = (c2, W, H) => { c2.fillStyle = '#f4f0e4'; c2.fillRect(0, 0, W, H); c2.fillStyle = '#111'; c2.fillRect(20, 20, W - 40, 6); fitLetter(c2, 'EL DIARIO', W / 2, 62, W - 80, 50, '#111', '"DejaVu Serif", serif', 800); c2.fillRect(20, 92, W - 40, 3);
    fitLetter(c2, 'LUNES 6 DE MAYO DE 2002', W / 2, 112, W - 80, 18, '#333', CH, 700);
    fitLetter(c2, '¡RÉCORD!', W / 2, 180, W - 50, 104, '#111'); fitLetter(c2, '114,8 MILLONES', W / 2, 262, W - 60, 66, '#c8322a');
    actorArt(c2, W * 0.62, 400, 62, { food: 4 });
    c2.fillStyle = 'rgba(0,0,0,0.5)'; for (let i = 0; i < 9; i++) c2.fillRect(28, 520 + i * 12, W * 0.42, 5); for (let i = 0; i < 9; i++) c2.fillRect(W * 0.52, 520 + i * 12, W * 0.42, 5); };
  PR.pageD.draw('p', frontDraw);
  const paperM = toonMat('#ffffff', { map: PR.pageD.tex });
  const webTex = rtex(512, 128, (c2, W, H) => { c2.fillStyle = '#f4f0e4'; c2.fillRect(0, 0, W, H); for (let k = 0; k < 2; k++) { const x0 = k * W / 2; fitLetter(c2, '¡RÉCORD!', x0 + W / 4, H * 0.36, W / 2 - 30, 52, '#111'); c2.fillStyle = 'rgba(0,0,0,0.45)'; for (let i = 0; i < 4; i++) c2.fillRect(x0 + 20, H * 0.62 + i * 10, W / 2 - 40, 4); } }, 4, 1);
  { pg.add(flat(24, 16, toonMat('#ffffff', { map: rtex(256, 256, concreteDraw('#4a4a46'), 8, 6) }), 0, 0.004, 0)); pg.add(box(24, 7, 0.3, toonMat('#3a3a40'), 0, 3.5, -5.5, 0.01));
    // the press: two green-grey frames, a row of rollers, the web of paper running over them (its texture scrolls)
    const green = toonMat('#4a6a5a'), green2 = toonMat('#3a5446');
    pg.add(box(9.4, 3.2, 0.3, green, 0, 1.6, -2.2, 0.012)); for (let i = 0; i < 6; i++) pg.add(ball(0.08, '#c8a050', -4 + i * 1.6, 2.9, -2.04, 0.004, 10));
    PR.posts = [-4.6, 0, 4.6].map((x) => { const m = box(0.35, 3.2, 0.35, green2, x, 1.6, -0.2, 0.01); pg.add(m); return m; }); pg.add(box(9.6, 0.3, 0.35, green2, 0, 3.15, -0.2, 0.01)); pg.add(box(9.6, 0.3, 0.35, green2, 0, 0.3, -0.2, 0.01)); for (let i = 0; i < 4; i++) pg.add(box(0.5, 0.5, 0.08, toonMat('#2a2a30'), -3.4 + i * 2.3, 0.75, 0.0, 0.004));
    pg.add(box(9.6, 0.08, 0.7, toonMat('#5a5a60'), 0, 0.6, 0.45, 0.006)); for (let i = 0; i < 9; i++) pg.add(cylM(0.02, 0.02, 1.1, '#e8c020', -4.6 + i * 1.15, 1.15, 0.78, 0.003, 6)); pg.add(box(9.6, 0.04, 0.04, toonMat('#e8c020'), 0, 1.68, 0.78, 0));
    PR.rollers = []; for (let i = 0; i < 9; i++) { const x = -4 + i, y = i % 2 ? 1.4 : 2.4; const r = cylM(0.22, 0.22, 0.9, i % 2 ? '#2a2a30' : '#8a8a92', x, y, -1.52, 0.008, 18); r.rotation.x = PI / 2; pg.add(r); PR.rollers.push(r); }
    PR.web = []; for (let i = 0; i < 8; i++) { const x0 = -4 + i, x1 = -3 + i, y0 = i % 2 ? 1.4 : 2.4, y1 = i % 2 ? 2.4 : 1.4; const a = V(x0, y0 + (i % 2 ? -0.22 : 0.22), -1.2), b = V(x1, y1 + (i % 2 ? 0.22 : -0.22), -1.2);
      const L = a.distanceTo(b); const m = plane(L, 1.6, toonMat('#ffffff', { map: webTex.clone(), side: THREE.DoubleSide }), 0, 0, 0); m.material.map.repeat.set(L / 2, 1); m.material.map.needsUpdate = true;
      m.position.copy(a).add(b).multiplyScalar(0.5); m.rotation.set(-PI / 2, 0, 0); m.rotateOnWorldAxis(V(0, 0, 1), Math.atan2(b.y - a.y, b.x - a.x)); pg.add(m); PR.web.push(m); }
    // the conveyor with strapped stacks (the front page on top), a cage lamp line of sodium lights
    PR.belt = new THREE.Group(); PR.belt.position.set(1.0, 0, 1.6); pg.add(PR.belt); PR.belt.add(box(7, 0.08, 0.9, toonMat('#2a2a30'), 0, 0.9, 0, 0.008)); for (let i = 0; i < 8; i++) PR.belt.add(cylM(0.05, 0.05, 0.9, '#6a6a72', -3.4 + i, 0.86, 0, 0.003, 10)); PR.belt.children.slice(-8).forEach((r) => (r.rotation.x = PI / 2));
    for (const x of [-3.2, 3.2]) for (const z of [-0.35, 0.35]) PR.belt.add(cylM(0.03, 0.03, 0.88, '#4a4a52', x, 0.44, z, 0.003, 6));
    PR.stacks = Array.from({ length: 5 }, (_, i) => { const g = new THREE.Group(); PR.belt.add(g); g.add(box(0.5, 0.36, 0.64, toonMat('#e8e4d8'), 0, 0.18, 0, 0.008)); const top = plane(0.48, 0.62, paperM, 0, 0.365, 0); top.rotation.x = -PI / 2; g.add(top);
      for (const s of [-1, 1]) g.add(box(0.03, 0.37, 0.66, toonMat('#2a5ab8'), s * 0.15, 0.18, 0, 0)); return g; });
    PR.lamps = []; for (let i = 0; i < 5; i++) { const L = K.lamp(pg, { kind: 'pendant', x: -5 + i * 2.6, y: 4.6, z: 0.8, color: '#ffb050', shade: '#3a3a40', drop: 0.4, light: i % 2 ? false : { intensity: 2.4, distance: 9 } }); PR.lamps.push(L); }
    // the web of paper that faces us: two bands running over end rollers, «¡RÉCORD!» on them (their textures scroll)
    PR.bands = [[2.15, -0.95, 1], [1.25, -1.0, -1]].map(([y, z, dir]) => { const tx = webTex.clone(); tx.repeat.set(4.6, 1); tx.needsUpdate = true; const m = plane(9.2, 0.78, toonMat('#ffffff', { map: tx, side: THREE.DoubleSide }), 0, y, z); pg.add(m); m.userData.dir = dir; return m; });
    for (const x of [-4.7, 4.7]) for (const y of [2.15, 1.25]) pg.add(cylM(0.16, 0.16, 0.86, '#8a8a92', x, y, -0.98, 0.006, 16));
    PR.sparks = V(0, 2.0, -1.2);
    // a big wall clock and a sign
    pg.add(plane(2.0, 0.5, toonMat('#ffffff', { map: tex(400, 100, signDraw('SALIDA DE PRENSA', '#f4c020', '#2a2a2a')) }), -6.5, 3.4, -5.33));
    const clk = new THREE.Group(); clk.position.set(5.5, 3.6, -5.3); pg.add(clk); clk.add(cylM(0.35, 0.35, 0.06, '#f4f0e4', 0, 0, 0, 0.01, 28)); clk.children[0].rotation.x = PI / 2; PR.clkH = new THREE.Group(); PR.clkH.position.z = 0.04; clk.add(PR.clkH); PR.clkH.add(box(0.03, 0.2, 0.01, BLACK, 0, 0.09, 0, 0));
    PR.clkH.rotation.z = -PI * 2 * (5.2 / 12); }

  // ================================================================ 6. the entomologist's spider test room: terrariums, the ring-light lens, the obstacle course
  const LB = {}, bg2 = G.lab;
  { bg2.add(flat(8, 7, toonMat('#ffffff', { map: rtex(256, 256, concreteDraw('#8a7a68'), 3, 3) }), 0, 0.004, 0)); bg2.add(box(8, 3.2, 0.2, toonMat('#d8e4dc'), 0, 1.6, -2.6, 0.01)); for (const s of [-1, 1]) bg2.add(box(0.2, 3.2, 6, toonMat('#d0dcd4'), s * 4, 1.6, 0.4, 0.01));
    // the window with a swaying palm (right)
    const wg = new THREE.Group(); wg.position.set(2.6, 1.8, -2.48); bg2.add(wg); wg.add(plane(1.5, 1.2, new THREE.MeshBasicMaterial({ color: '#9ad0f4' }), 0, 0, 0)); for (const [w, h, x, y] of [[1.6, 0.06, 0, 0.6], [1.6, 0.06, 0, -0.6], [0.06, 1.26, -0.77, 0], [0.06, 1.26, 0.77, 0], [0.04, 1.2, 0, 0]]) wg.add(box(w, h, 0.06, toonMat('#f4f4f0'), x, y, 0.02, 0.004));
    LB.palm = new THREE.Group(); LB.palm.position.set(2.2, 1.2, -3.4); bg2.add(LB.palm); LB.palm.add(cylM(0.05, 0.07, 1.4, '#8a6a4a', 0, 0.2, 0, 0.004, 8));
    for (let i = 0; i < 7; i++) { const f = outline(mesh(new THREE.SphereGeometry(0.4, 10, 6), toonMat('#4a9a4a')), 0.006); f.scale.set(1.2, 0.12, 0.35); f.position.set(Math.cos(i * 0.9) * 0.4, 0.95, Math.sin(i * 0.9) * 0.3); f.rotation.set(0, -i * 0.9, -0.4); LB.palm.add(f); }
    LB.palm.userData.sway = { amp: 0.06, pivot: 0.8 };
    // the shelves of terrariums (left and back), moss, twigs; each with a toon spider inside (the candidates)
    LB.terr = []; const glassM = new THREE.MeshToonMaterial({ color: '#d8f4ff', gradientMap: null, transparent: true, opacity: 0.22, depthWrite: false });
    for (let row = 0; row < 3; row++) { bg2.add(box(3.6, 0.05, 0.5, toonMat('#c8a070'), -1.6, 0.6 + row * 0.75, -2.2, 0.006));
      for (let k = 0; k < 4; k++) { const tg = new THREE.Group(); tg.position.set(-3.0 + k * 0.92, 0.625 + row * 0.75, -2.2); bg2.add(tg); tg.add(box(0.7, 0.42, 0.4, glassM, 0, 0.21, 0, 0.004)); tg.add(box(0.7, 0.06, 0.4, toonMat('#5a8a3a'), 0, 0.03, 0, 0.003));
        tg.add(box(0.72, 0.02, 0.42, toonMat('#2a2a30'), 0, 0.43, 0, 0.003)); const tw = tube(V(-0.25, 0.05, 0.05), V(0.2, 0.3, -0.05), 0.012, '#6a4a2a', 0.002); tg.add(tw);
        LB.terr.push(tg); } }
    // the work table: the obstacle course (hoops, twig ramps, a pencil beam, a rubber trampoline), the podium, the sign, a whistle, a desk lamp
    const wt = table(0.2, 0.2, 2.6, 1.3, bg2, '#f0ece4'); LB.table = wt;
    LB.mat = flat(2.3, 1.1, toonMat('#3a8a5a'), 0.2, 0.775, 0.2); bg2.add(LB.mat);
    for (let i = 0; i < 4; i++) bg2.add(flat(0.02, 1.0, toonMat('#a8c4b0'), -0.7 + i * 0.6, 0.778, 0.2));
    LB.hoops = [[-0.65, 0.2, '#e8323a'], [-0.35, 0.05, '#f4c430'], [-0.05, 0.3, '#2a6ac8']].map(([x, z, col]) => { const h = outline(mesh(new THREE.TorusGeometry(0.09, 0.008, 8, 24), toonMat(col)), 0.003); h.position.set(x, 0.88, z); h.rotation.y = 0.3; bg2.add(h); bg2.add(cylM(0.006, 0.006, 0.1, '#888', x, 0.81, z, 0.002, 6)); return h; });
    LB.beam = (() => { const p = cylM(0.009, 0.009, 0.42, '#f4c020', 0.35, 0.83, 0.35, 0.003, 6); p.rotation.z = PI / 2; bg2.add(p); for (const s of [-1, 1]) bg2.add(rbox(0.04, 0.05, 0.04, 0.008, '#f4f0e4', 0.35 + s * 0.2, 0.8, 0.35, 0.003)); return p; })();
    LB.tramp = (() => { const g = new THREE.Group(); g.position.set(0.75, 0.79, 0.05); bg2.add(g); g.add(cylM(0.09, 0.09, 0.02, '#2a2a30', 0, 0.02, 0, 0.003, 20)); const sk = cylM(0.075, 0.075, 0.006, '#1a1a1e', 0, 0.033, 0, 0, 20); g.add(sk); g.userData.skin = sk; return g; })();
    LB.ramp = (() => { const r = tube(V(-0.95, 0.78, 0.45), V(-0.75, 0.88, 0.4), 0.006, '#6a4a2a', 0.002); bg2.add(r); return r; })();
    LB.podium = (() => { const g = new THREE.Group(); g.position.set(0.95, 0.775, 0.45); bg2.add(g); for (const [x, h, n] of [[-0.09, 0.05, '2'], [0, 0.08, '1'], [0.09, 0.035, '3']]) { g.add(rbox(0.085, h, 0.08, 0.005, '#f4f0e4', x, h / 2, 0, 0.003));
        const lab = plane(0.05, 0.035, toonMat('#ffffff', { map: tex(48, 32, (c2, W, H) => { c2.fillStyle = '#f4f0e4'; c2.fillRect(0, 0, W, H); fitLetter(c2, n, W / 2, H / 2 + 2, W - 6, 26, '#c8322a'); }) }), x, h / 2, 0.041); g.add(lab); }
      const medals = ['#f4c430', '#c8ccd4', '#c8823a'].map((col, i) => { const m = cylM(0.014, 0.014, 0.003, col, 0, 0, 0, 0.002, 14); m.rotation.x = PI / 2; g.add(m); return m; }); g.userData.medals = medals; return g; })();
    bg2.add(plane(1.6, 0.4, toonMat('#ffffff', { map: tex(640, 160, (c2, W, H) => { c2.fillStyle = '#fffaf0'; c2.fillRect(0, 0, W, H); c2.strokeStyle = '#c8322a'; c2.lineWidth = 8; c2.strokeRect(8, 8, W - 16, H - 16); fitLetter(c2, 'OLIMPIADAS DE ARAÑAS', W / 2, H / 2 + 4, W - 50, 70, '#2a2a2a'); }) }), 0.2, 2.25, -2.48));
    LB.whistle = new THREE.Group(); bg2.add(LB.whistle); LB.whistle.add(rbox(0.06, 0.035, 0.035, 0.01, '#c8ccd4', 0, 0, 0, 0.003)); LB.whistle.add(cylM(0.022, 0.022, 0.035, '#c8ccd4', 0.035, 0.005, 0, 0.003, 12)); LB.whistle.children[1].rotation.x = PI / 2;
    LB.desk = K.lamp(bg2, { kind: 'desk', x: -0.95, y: 0.77, z: -0.3, color: '#ffd8a0', shade: '#2a6a5a', light: { intensity: 2.6, distance: 5 } });
    // the magnifier: a ring-light lens on an articulated arm (its ring glows)
    LB.lens = (() => { const g = new THREE.Group(); bg2.add(g); const arm1 = tube(V(1.3, 0.77, -0.4), V(1.1, 1.35, -0.2), 0.02, '#e8e8e8'); bg2.add(arm1); g.position.set(0.6, 1.3, 0.1);
      const ring = outline(mesh(new THREE.TorusGeometry(0.2, 0.035, 12, 36), toonMat('#f4f4f0')), 0.006); g.add(ring); const glow = mesh(new THREE.TorusGeometry(0.2, 0.012, 8, 36), glowMat('#fffbe8'), { cast: false }); glow.position.z = 0.03; g.add(glow);
      const gl = mesh(new THREE.CircleGeometry(0.19, 32), new THREE.MeshBasicMaterial({ color: '#e8f8ff', transparent: true, opacity: 0.12, depthWrite: false }), { cast: false }); g.add(gl); return g; })();
    // the trainer/painter's gloved hands (blue latex) and the fine brush, and a paint palette
    const gloveM = toonMat('#7ab8e8');
    const mkHand = () => { const g = new THREE.Group(); const p = outline(mesh(new THREE.SphereGeometry(0.07, 14, 10), gloveM), 0.005); p.scale.set(1, 0.55, 1.2); g.add(p); for (let i = 0; i < 4; i++) { const f = cylM(0.014, 0.012, 0.07, gloveM, -0.04 + i * 0.027, 0, 0.09, 0.003, 6); f.rotation.x = PI / 2; g.add(f); }
      const th = cylM(0.016, 0.014, 0.06, gloveM, 0.065, 0, 0.03, 0.003, 6); th.rotation.set(PI / 2, 0, -0.8); g.add(th); const cuff = cylM(0.06, 0.065, 0.16, toonMat('#f4f4f0'), 0, 0, -0.15, 0.004, 12); cuff.rotation.x = PI / 2; g.add(cuff); return g; };
    LB.handL = mkHand(); LB.handR = mkHand(); bg2.add(LB.handL, LB.handR);
    LB.brush = new THREE.Group(); LB.brush.add(cylM(0.006, 0.004, 0.22, '#c8322a', 0, 0.11, 0, 0.002, 6)); LB.brush.add(cylM(0.004, 0.001, 0.03, '#2fae8a', 0, 0.235, 0, 0.001, 6)); bg2.add(LB.brush);
    LB.palette = new THREE.Group(); LB.palette.position.set(1.0, 0.78, -0.25); bg2.add(LB.palette); LB.palette.add(cylM(0.12, 0.12, 0.01, '#f4f0e4', 0, 0, 0, 0.003, 20)); for (const [x, z, col] of [[-0.05, 0.03, '#2fae8a'], [0.04, 0.05, '#f08a2a'], [0.02, -0.05, '#f4f4f0']]) LB.palette.add(cylM(0.025, 0.025, 0.008, col, x, 0.008, z, 0, 12)); }

  // ---- the spiders (toon): a round abdomen (canvas: plain brown, or painted with teal and orange stripes), a head, big eyes, 8 legs
  const SPID = [];
  const mkSpider = (col, o = {}) => { const g = new THREE.Group(), body = new THREE.Group(); g.add(body); const D = dyn(256, 128);
    D.draw(col + (o.dots ? 'd' : '') + (o.hair ? 'h' : ''), (c2, W, H) => { c2.fillStyle = col; c2.fillRect(0, 0, W, H); if (o.dots) { c2.fillStyle = '#f4f0e4'; for (let i = 0; i < 9; i++) { c2.beginPath(); c2.arc(20 + i * 27, 40 + 40 * (i % 2), 9, 0, 7); c2.fill(); } } if (o.hair) { c2.strokeStyle = 'rgba(80,60,30,0.6)'; c2.lineWidth = 3; for (let i = 0; i < 140; i++) { const x = hash(i, 1) * W, y = hash(i, 2) * H; c2.beginPath(); c2.moveTo(x, y); c2.lineTo(x + 4, y - 8); c2.stroke(); } } });
    const abd = outline(mesh(new THREE.SphereGeometry(0.055, 24, 16), toonMat('#ffffff', { map: D.tex })), 0.004); abd.position.set(0, 0.06, -0.05); abd.scale.set(1, 0.9, 1.1); body.add(abd);
    const head = outline(mesh(new THREE.SphereGeometry(0.035, 16, 12), toonMat(o.head || col)), 0.004); head.position.set(0, 0.055, 0.03); body.add(head);
    const eyes = []; for (const s of [-1, 1]) { const e = ball(0.016, '#ffffff', s * 0.016, 0.075, 0.055, 0.002, 12); body.add(e); const p = ball(0.008, '#111111', s * 0.016, 0.075, 0.069, 0, 8); body.add(p); eyes.push({ e, p }); }
    for (const s of [-1, 1]) body.add(ball(0.005, '#111', s * 0.007, 0.092, 0.06, 0, 6));
    const legs = []; for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const hip = new THREE.Group(); hip.position.set(s * 0.025, 0.05, 0.035 - i * 0.022); hip.rotation.y = s * (PI / 2) + (i - 1.5) * 0.42 * s; body.add(hip);
      const up = cylM(0.0045, 0.004, 0.06, o.leg || col, 0, 0, 0, 0.0015, 5); up.geometry.translate(0, 0.03, 0); up.position.set(0, 0, 0); up.rotation.x = 0; const upG = new THREE.Group(); upG.rotation.z = -s * 0.9; upG.rotation.x = 0; hip.add(upG); up.rotation.z = 0; up.quaternion.setFromUnitVectors(V(0, 1, 0), V(0, 0.5, 1).normalize()); upG.add(up);
      const knee = new THREE.Group(); knee.position.copy(V(0, 0.5, 1).normalize().multiplyScalar(0.06)); upG.add(knee); const lo = cylM(0.004, 0.0025, 0.07, o.leg || col, 0, 0, 0, 0.0015, 5); lo.geometry.translate(0, -0.035, 0); lo.quaternion.setFromUnitVectors(V(0, -1, 0), V(0, -1, 0.35).normalize()); knee.add(lo);
      legs.push({ hip, upG, knee, s, i }); }
    g.userData = { body, abd, D, legs, eyes, head, col }; scene.add(g); props.push(g); g.visible = false; SPID.push(g); return g; };
  const HERO = mkSpider('#8a5a2e', { head: '#7a4a24' });
  const CAND = [mkSpider('#8a8a92'), mkSpider('#1e1e24', { dots: true, leg: '#2a2a30' }), mkSpider('#d8c49a', { hair: true, head: '#c8b080' }), mkSpider('#6a5a4a'), mkSpider('#3a3a40', { dots: true })];
  const stripesDraw = (k) => (c2, W, H) => { c2.fillStyle = '#8a5a2e'; c2.fillRect(0, 0, W, H); const n = 6; for (let i = 0; i < n; i++) { const x = (i + 0.5) * W / n, on = clamp01(k * n - i); if (on <= 0) continue; c2.fillStyle = i % 2 ? '#f08a2a' : '#2fae8a'; c2.fillRect(x - 10, 0, 20, H * on); } };
  // a spider pose: walk (0..1 gait speed), wave (a front leg up), crouch, jump (tuck)
  const spiderAt = (sp, t, pos, yaw, o = {}) => { const u = sp.userData; sp.visible = true; sp.position.copy(pos); sp.rotation.set(0, yaw, 0); sp.scale.setScalar(o.s ?? 1);
    const w = o.walk || 0, bob = o.bob ?? 1; u.body.position.y = 0.006 * Math.sin(t * 3 + sp.id) * bob + (o.crouch ? -0.015 * o.crouch : 0); u.body.rotation.x = (o.pitch || 0);
    u.legs.forEach((L, k) => { const ph = t * 14 * w + (k % 2 ? PI : 0) + L.i * 0.8; L.upG.rotation.x = 0.35 * w * Math.sin(ph) + (o.tuck ? -0.5 * o.tuck : 0); L.upG.rotation.z = -L.s * (0.9 - 0.25 * w * Math.max(0, Math.cos(ph)) - (o.tuck ? 0.5 * o.tuck : 0) + (o.crouch ? 0.3 * o.crouch : 0));
      L.knee.rotation.x = (o.tuck ? 0.6 * o.tuck : 0); });
    if (o.wave) { const L = u.legs.find((q) => q.s === (o.waveSide ?? 1) && q.i === 0); L.upG.rotation.z = -L.s * (-0.9 * o.wave); L.upG.rotation.x = -0.6 * o.wave + 0.35 * o.wave * Math.sin(t * 14); L.knee.rotation.x = -0.8 * o.wave; }
    if (o.wave2) { const L = u.legs.find((q) => q.s === -(o.waveSide ?? 1) && q.i === 0); L.upG.rotation.z = -L.s * (-0.9 * o.wave2); L.upG.rotation.x = -0.6 * o.wave2 + 0.35 * o.wave2 * Math.sin(t * 14 + 1.5); L.knee.rotation.x = -0.8 * o.wave2; }
    const look = o.look ?? [0, 0]; u.eyes.forEach(({ p }, i) => { p.position.x = (i ? 1 : -1) * 0.016 + 0.005 * look[0]; p.position.y = 0.075 + 0.005 * look[1]; });
    return sp; };

  // behind the video village (count!): the backs of two scenery flats, a ladder and two lamps, so the effects chief does not float in the dark
  ST.vback = (() => { const g = new THREE.Group(); g.position.set(9.4, 0, 5.6); g.rotation.y = PI + 1.12; sg.add(g); const wood = toonMat('#b08a58'), ply = toonMat('#7a6248');
    for (const [x, h] of [[-1.35, 3.0], [1.35, 2.7]]) { g.add(box(2.4, h, 0.05, ply, x, h / 2, 0, 0.008)); for (const k of [-1.12, 0, 1.12]) g.add(box(0.12, h, 0.06, wood, x + k, h / 2, 0.05, 0.006)); for (const y of [0.12, h * 0.5, h - 0.1]) g.add(box(2.36, 0.12, 0.07, wood, x, y, 0.06, 0.006)); }
    g.add(plane(0.9, 0.34, toonMat('#ffffff', { map: tex(360, 136, signDraw('PLATÓ 4', '#f4f0e4', '#2a2a2a')) }), -1.35, 2.1, 0.1));
    for (const s of [-1, 1]) { const l = cylM(0.025, 0.025, 2.5, '#d8a840', 0.35 + s * 0.2, 1.2, 0.5, 0.005, 8); l.rotation.x = -0.22; g.add(l); } for (let i = 0; i < 7; i++) g.add(cylM(0.018, 0.018, 0.4, '#d8a840', 0.35, 0.3 + i * 0.32, 0.7 - i * 0.07, 0.004, 8)); g.children.slice(-7).forEach((m) => (m.rotation.z = PI / 2));
    g.visible = false; return g; })();
  // the red «rolling» light by the stage door and a second walkway for the lights at the front
  ST.redL = (() => { const g = new THREE.Group(); g.position.set(-4.4, 0, 2.4); sg.add(g); g.add(cylM(0.03, 0.03, 2.6, '#3a3a40', 0, 1.3, 0, 0.004, 8)); const dome = ball(0.13, glowMat('#ff2a2a'), 0, 2.7, 0, 0.006, 16); dome.material.transparent = true; g.add(dome); g.add(cylM(0.14, 0.14, 0.06, '#2a2a30', 0, 2.58, 0, 0.005, 16)); return dome; })();
  ST.redGlow = new THREE.PointLight('#ff3030', 0, 5, 1.5); ST.redGlow.position.set(-4.4, 2.7, 2.4); sg.add(ST.redGlow);
  // the boom pole (the sound man's) and a canvas chair for the script supervisor
  const BOOMP = prop(new THREE.Group()); { const p = cylM(0.018, 0.014, 3.2, '#c8ccd4', 0, 1.6, 0, 0.004, 8); BOOMP.add(p); const mic = outline(mesh(new THREE.CapsuleGeometry(0.06, 0.24, 6, 12), toonMat('#8a8a92')), 0.006); mic.rotation.z = PI / 2; mic.position.set(0, 3.25, 0); BOOMP.add(mic); }
  const LOUPE = prop(new THREE.Group()); { LOUPE.add(cylM(0.012, 0.012, 0.16, '#3a2a1a', 0, -0.1, 0, 0.003, 8)); const r = outline(mesh(new THREE.TorusGeometry(0.06, 0.01, 8, 24), toonMat('#c8a050')), 0.003); LOUPE.add(r); LOUPE.add(mesh(new THREE.CircleGeometry(0.058, 20), new THREE.MeshBasicMaterial({ color: '#e8f8ff', transparent: true, opacity: 0.2, depthWrite: false, side: THREE.DoubleSide }), { cast: false })); }
  const PHONE = prop(new THREE.Group()); { PHONE.add(rbox(0.05, 0.1, 0.02, 0.008, '#c8ccd4', 0, 0, 0, 0.003)); PHONE.add(plane(0.035, 0.03, glowMat('#8ae8ff'), 0, 0.02, 0.011)); }
  const SCIS = prop(new THREE.Group()); { for (const s of [-1, 1]) { const bl = new THREE.Group(); bl.rotation.z = s * 0.2; SCIS.add(bl); const b = outline(mesh(new THREE.ConeGeometry(0.05, 0.62, 4), toonMat('#d8dce4')), 0.006); b.scale.set(1, 1, 0.25); b.position.y = 0.33; bl.add(b);
    const ring = outline(mesh(new THREE.TorusGeometry(0.07, 0.025, 8, 20), toonMat('#e8742a')), 0.005); ring.position.set(s * 0.06, -0.08, 0); bl.add(ring); } SCIS.userData.blades = SCIS.children; SCIS.add(ball(0.025, '#5a5a60', 0, 0, 0.02, 0.003, 8)); }
  const CAN = prop(new THREE.Group()); { CAN.add(cylM(0.22, 0.22, 0.06, '#9aa0a8', 0, 0, 0, 0.008, 28)); CAN.children[0].rotation.x = PI / 2; const lb = plane(0.26, 0.09, toonMat('#ffffff', { map: tex(256, 88, signDraw('COMEDOR', '#f4f0e4', '#c8322a')) }), 0, 0, 0.032); CAN.add(lb); }
  const CLK16 = prop(new THREE.Group()); { CLK16.add(cylM(0.2, 0.2, 0.06, '#1a1a1e', 0, 0, 0, 0.008, 28)); CLK16.children[0].rotation.x = PI / 2;
    CLK16.add(plane(0.34, 0.34, toonMat('#ffffff', { map: tex(160, 160, (c2, W, H) => { c2.fillStyle = '#f8f4e8'; c2.beginPath(); c2.arc(80, 80, 78, 0, 7); c2.fill(); c2.fillStyle = '#111'; for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2; c2.save(); c2.translate(80 + Math.sin(a) * 64, 80 - Math.cos(a) * 64); c2.rotate(a); c2.fillRect(-3, -8, 6, 16); c2.restore(); }
      fitLetter(c2, '16 HORAS', 80, 112, 110, 22, '#c8322a'); c2.fillRect(78, 34, 5, 48); c2.save(); c2.translate(80, 80); c2.rotate(2.2); c2.fillRect(-3, -40, 6, 40); c2.restore(); }), transparent: true }), 0, 0, 0.032)); }
  const PAPER = prop(new THREE.Group()); { const p = plane(0.36, 0.46, paperM, 0, 0, 0); PAPER.add(p); const back = plane(0.36, 0.46, toonMat('#e8e4d8'), 0, 0, -0.002); back.rotation.y = PI; PAPER.add(back); }
  const MUG = prop(new THREE.Group()); { MUG.add(cylM(0.045, 0.04, 0.1, '#f4f4f0', 0, 0.05, 0, 0.004, 14)); const h = mesh(new THREE.TorusGeometry(0.03, 0.008, 6, 12), toonMat('#f4f4f0')); h.position.set(0.05, 0.05, 0); MUG.add(h); }
  const SANDP = prop(mkFood('sand'));
  const JAR = prop(new THREE.Group()); { JAR.add(cylM(0.11, 0.11, 0.22, new THREE.MeshToonMaterial({ color: '#d8f4ff', transparent: true, opacity: 0.25, depthWrite: false }), 0, 0.11, 0, 0.004, 20)); JAR.add(cylM(0.115, 0.115, 0.03, '#c8322a', 0, 0.235, 0, 0.004, 20)); JAR.add(cylM(0.1, 0.1, 0.012, '#5a8a3a', 0, 0.006, 0, 0, 20)); }
  // the VFX supervisor's glasses (when he takes them off) and the water bottle for the DVD room
  const GLS = prop(new THREE.Group()); { const gm = toonMat('#1a1a1a'); for (const s of [-1, 1]) { const r = mesh(new THREE.TorusGeometry(0.05, 0.007, 6, 4), gm); r.rotation.z = PI / 4; r.scale.set(1.25, 0.9, 1); r.position.x = s * 0.062; GLS.add(r); } GLS.add(box(0.03, 0.008, 0.008, gm, 0, 0.01, 0, 0)); for (const s of [-1, 1]) GLS.add(box(0.008, 0.008, 0.12, gm, s * 0.12, 0.01, -0.06, 0)); }
  const BOT = prop(new THREE.Group()); { BOT.add(cylM(0.035, 0.035, 0.2, new THREE.MeshToonMaterial({ color: '#c8e8ff', transparent: true, opacity: 0.7 }), 0, 0.1, 0, 0.004, 12)); BOT.add(cylM(0.02, 0.02, 0.03, '#2a6ac8', 0, 0.215, 0, 0.003, 8)); BOT.add(cylM(0.036, 0.036, 0.06, '#2a6ac8', 0, 0.1, 0, 0, 12)); }

  // ================================================================ sets
    const sets = {
    caf: { group: G.stage, env: RIG.interior({ practical: '#ffe2b8', az: -35, el: 42, exposure: 1.2, fog: ['#17151c', 14, 44], bg: '#141218', hemi: ['#fff0e0', '#4a3a30', 0.8], warm: 0.5, bloom: 0.55, bloomThreshold: 1.25 }) },
    gold: { group: G.stage, env: RIG.golden({ az: -150, el: 12, exposure: 1.18, fog: ['#2a1c18', 14, 44], bg: '#1e1612', hemi: ['#ffd8a8', '#4a3020', 0.8], bloom: 0.75, bloomThreshold: 0.9 }) },
    back: { group: G.stage, env: RIG.interior({ practical: '#ffd8a0', az: 60, el: 35, exposure: 1.24, fog: ['#141218', 9, 30], bg: '#141218', hemi: ['#ffe8d0', '#3a2a22', 0.75], warm: 0.6 }) },
    goldv: { group: G.stage, env: RIG.golden({ az: -75, el: 25, exposure: 0.74, fog: ['#2a1c18', 14, 44], bg: '#1e1612', hemi: ['#ffd8a8', '#4a3020', 0.8], bloom: 0.4, bloomThreshold: 1.15 }) },
    dvd: { group: G.dvd, env: RIG.screenGlow({ color: '#9ac0ff', side: 1, hemi: ['#7a7aa0', '#1a1418', 0.75], exposure: 1.34, fog: ['#141420', 7, 30], bg: '#141420' }) },
    lift: { group: G.lift, env: RIG.interior({ practical: '#ffe8c0', az: 20, el: 60, exposure: 1.16, fog: ['#2a1e14', 6, 26], bg: '#2a1e14', hemi: ['#fff0d8', '#4a3020', 0.85], warm: 0.7 }) },
    press: { group: G.press, env: RIG.night({ moon: false, practical: '#ffb050', fog: ['#1a1410', 12, 50], bg: '#1a1410', exposure: 1.42, hemi: ['#ffc080', '#2a1e14', 0.9], sun: ['#ffb060', 1.6, RIG.dir(-40, 50)], bloom: 0.8, bloomThreshold: 0.9, warm: 0.6 }) },
    lab: { group: G.lab, env: RIG.interior({ practical: '#ffd8a0', az: -30, el: 45, exposure: 0.74, fog: ['#5a5448', 10, 34], bg: '#3a3a30', hemi: ['#fff4e0', '#5a4a3a', 0.65], warm: 0.3, bloom: 0.08, bloomThreshold: 1.6 }) },
  };

  // «who is who» / where-when: small chips that slide in (DOM, in the cards layer)
  const TAGS = [
    { html: 'COMENTARIO DEL DVD · 2002', t0: 32.3, t1: 33.95, style: 'left:52px; top:84px' },
    { html: 'EL ESTUDIO · 2001', t0: 47.85, t1: 49.15, style: 'right:52px; top:84px' },
    { html: 'MAYO · 2002', t0: 54.8, t1: 57.45, style: 'right:52px; top:84px' },
  ];
  const tagsAt = (t) => { if (typeof document === 'undefined') return; const L = document.getElementById('scards'); if (!L) return;
    for (const g of TAGS) { if (!g.el) { g.pos = document.createElement('div'); g.pos.className = 'sc-pos'; g.pos.style.cssText = g.style; g.el = document.createElement('div'); g.el.className = 'sc tag'; g.el.innerHTML = g.html; g.pos.appendChild(g.el); L.appendChild(g.pos); }
      const s0 = t - g.t0, out = t - g.t1; if (s0 < 0 || out > 0.2) { g.pos.style.display = 'none'; continue; }
      g.pos.style.display = ''; const k = Math.min(1, s0 / 0.3), b = 1 + 2.9 * Math.pow(k - 1, 3) + 1.9 * Math.pow(k - 1, 2); let op = Math.min(1, s0 / 0.07), tf = `translateX(${((1 - b) * (g.style.startsWith('right') ? 900 : -900)).toFixed(1)}px)`;
      if (out > 0) { const u = out / 0.2; op *= 1 - u; tf += ` translateY(${(-40 * u * u).toFixed(1)}px)`; } g.el.style.transform = tf; g.el.style.opacity = op.toFixed(3); } };
  // the chips that count (take numbers, the clock)
  const chipAt = (t) => { if (typeof document === 'undefined') return; const a = document.getElementById('bj-take'); if (a) a.textContent = t < 23.3 ? '7' : t < 24.25 ? '23' : '48';
    const b = document.getElementById('bj-hour'); if (b) { const h = 8 + 11 * clamp01((t - 25.17) / 2.6), hh = Math.floor(h), mm = Math.floor((h - hh) * 60 / 5) * 5; b.textContent = `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`; } };

  // ================================================================ shared action helpers
  const shots = {};
  const cam = (fn, cuts = []) => Object.assign(fn, { meta: null, cutTimes: () => cuts });
  const L3 = (a, b, u) => V(...a).lerp(V(...b), u);
  const mv = (A, B, u, set = 'stage') => ({ pos: W3(set, ...L3(A.pos, B.pos, u).toArray()), look: W3(set, ...L3(A.look, B.look, u).toArray()), fov: lerp(A.fov, B.fov, u), roll: lerp(A.roll || 0, B.roll || 0, u) });
  const YM = [-0.3, 0.5];
  TRAY.rotation.order = 'YXZ';
  const upV = V(0, 1, 0);
  // the tray glued to your right palm: H = the palm target (world); o.gap = how far the glue stretches; o.rx/o.rz tilt; o.off outward
  const trayOn = (H, o = {}) => {
    reach(you, -1, H, { pole: o.pole || [-0.8, -1, -0.15] });
    const hp = handOf(you, -1), y0 = you.root.rotation.y + (o.yaw || 0), gap = o.gap ?? 0.008, sc = you.root.scale.x, rt = V(-Math.cos(y0), 0, Math.sin(y0));
    TRAY.visible = true; TRAY.scale.setScalar(1); TRAY.rotation.set(o.rx || 0, y0, o.rz || 0, 'YXZ');
    const shp = armOf(you, -1).sh.getWorldPosition(V()), ad = hp.clone().sub(shp).setY(0); if (ad.lengthSq() < 0.01) ad.copy(rt); ad.normalize();
    TRAY.position.copy(hp).addScaledVector(upV, 0.072 * sc + gap).addScaledVector(ad, o.off ?? 0.24); TRAY.updateMatrixWorld(true);
    glueAt(hp, sc, o.glue ?? 1); return hp; };
  const _gq = new THREE.Vector3();
  const glueAt = (hp, sc, k) => { const pts = [[0.03, 0.03], [-0.035, 0.025], [0.0, -0.04], [0.045, -0.02], [-0.04, -0.03], [0.015, 0.05]];
    pts.forEach(([dx, dz], i) => { const m = GLUE[i], P = hp.clone().add(V(dx * sc, 0.06 * sc, dz * sc)); const ql = TRAY.worldToLocal(P.clone()).setY(0.0); ql.x = clamp(ql.x, -0.3, 0.3); ql.z = clamp(ql.z, -0.21, 0.21); const Q = TRAY.localToWorld(ql);
      const d = Q.clone().sub(P), L = d.length(); if (k <= 0 || L < 1e-4) { m.visible = false; return; } m.visible = true; m.position.copy(P); m.quaternion.setFromUnitVectors(upV, d.normalize());
      const r = (0.0045 + 0.003 * hash(i, 3)) * clamp(0.035 / Math.max(0.01, L), 0.35, 1.6) * k; m.scale.set(r, L, r); });
    const b = GLUE[6], P = hp.clone().add(V(0, 0.05 * sc, 0)), bl = TRAY.worldToLocal(P.clone()).setY(0); bl.x = clamp(bl.x, -0.28, 0.3); const Q = TRAY.localToWorld(bl); const L = Q.distanceTo(P); b.visible = k > 0; b.position.copy(P); b.quaternion.setFromUnitVectors(upV, Q.clone().sub(P).normalize()); b.scale.set(0.05 * sc * k, Math.max(0.004, L), 0.045 * sc * k); };
  // the red arrow «PEGAMENTO»: its tip at tip, in the plane facing the camera, pointing at the screen angle ang (0 = to the right)
  const ARX = ARROW.children.filter((m) => m.isMesh && m.geometry.type === 'PlaneGeometry');
  const arrowAt = (tip, camPos, ang, s, k) => { if (k <= 0.01) { ARROW.visible = false; return; } ARROW.visible = true; ARROW.position.copy(tip); ARROW.scale.setScalar(s * k); ARROW.lookAt(camPos); ARROW.rotateZ(ang); const flip = Math.cos(ang) < 0; for (const m of ARX) m.rotation.z = flip ? PI : 0; ARX[0].position.x = -0.4; };
  // the slot of a food item on the tray (world)
  const slotW = (k) => TRAY.localToWorld(SLOT[k].clone());
  const putFood = (k, P, rot = 0, s = 1) => { const f = FOOD[k]; f.visible = true; f.position.copy(P); f.rotation.set(rot * 0.7, (TRAY.visible ? TRAY.rotation.y : 0) + rot, rot * 0.4); f.scale.setScalar(s); return f; };
  const onTray = (k, t = 0) => { const f = FOOD[k]; f.visible = true; f.position.copy(slotW(k)); f.quaternion.copy(TRAY.quaternion); return f; };
  // the catch: food falls into the slots at times T (slow motion, speed lines); o.h drop height
  const landing = (t, T, o = {}) => FK.forEach((k, i) => { const t0 = T[i], h0 = o.h ?? 0.9, d = o.d ?? 1.1, u = (t - (t0 - d)) / d;
    if (u < 0) { if (o.pre) { const p = slotW(k).add(V(0, h0 + 0.4, 0)); putFood(k, p, t * 2 + i); } return; }
    if (u < 1) { const p = slotW(k).add(V(0.05 * Math.sin(i * 2) * (1 - u), h0 * (1 - u * u), 0)); putFood(k, p, (1 - u) * (3 + i)); speed(p, 3, 0.35, 0.5 * (1 - u)); return; }
    const f = onTray(k); const b = wob(t - t0, 5, 0.12); f.position.y += 0.02 * Math.abs(b); if (t - t0 < 0.25) spr('tac', f.position.clone().add(o.tac || V(0, 0.18, 0.05)), 0.2 * popK(t, t0, 0.12) * (1 - sstep(t0 + 0.15, t0 + 0.25, t)), { top: true }); });

  // Mary Jane in the dip: on your left (screen right), her back in your left arm. k 0 = standing, 1 = full dip
  const MJD = { x: 1.05, z: 0.95 };
  const mjDip = (t, k, o = {}) => { const x = o.x ?? MJD.x, z = o.z ?? MJD.z;
    guy(mj, t, 'stage', lerp(o.x0 ?? 0.72, x, k), lerp(o.z0 ?? 0.55, z, k), { yaw: o.yaw ?? 0.85, pose: o.pose || (k > 0.6 ? 'armsUp' : 'flail'), k: 1, flail: o.flail ?? 0, expr: o.expr || 'shock', mouth: o.mouth ?? 0.2, at: o.at, look: o.look, react: o.react, headPitch: o.headPitch ?? -0.15 * k, headYaw: o.headYaw ?? -0.35 * k });
    mj.root.rotation.order = 'YXZ'; mj.root.rotation.x = -0.7 * k + (o.tiltAdd || 0); mj.root.rotation.z = 0.06 * k; return mj; };
  // your left arm round her waist (call after mjDip and after you are placed)
  const holdMJ = (k = 1) => { if (k <= 0) return; mj.root.updateMatrixWorld(true); const w = mj.torso.localToWorld(V(0.0, 0.4, -0.26)); const a = armOf(you, 1), q0 = a.sh.quaternion.clone(), e0 = a.el.rotation.x; reach(you, 1, w, { pole: [0.9, -0.6, 0.3] }); if (k < 1) { a.sh.quaternion.copy(q0.slerp(a.sh.quaternion.clone(), k)); a.el.rotation.x = lerp(e0, a.el.rotation.x, k); } };
  // your standing pose at the mark: o.lean toward her, o.expr, o.at
  const youAt = (t, o = {}) => guy(you, t, 'stage', o.x ?? YM[0], o.z ?? YM[1], { yaw: o.yaw ?? 0, pose: o.pose || 'idle', expr: o.expr || 'neutral', mouth: o.mouth ?? 0, at: o.at, look: o.look, react: o.react, headPitch: o.headPitch, headYaw: o.headYaw, headRoll: o.headRoll, lean: o.lean, sit: o.sit, y: o.y, blink: o.blink, tilt: o.tilt, roll: o.roll });
  // your mess: stains (n of 3), crumbs, flan, bags, flattened hair
  const mess = (n = 0, o = {}) => { STAINS.forEach((m, i) => (m.visible = i < n)); CRUMBS.forEach((m, i) => (m.visible = i < (o.crumbs ?? 0))); YOUH.g.scale.y = 1 - 0.14 * (o.flat ?? 0); YOUH.g.position.y = -0.04 * (o.flat ?? 0); };
  // the crew on the stage: positions every frame (they breathe and look); mode 'roll' | 'reset' | 'hold' | 'cheer'
  const crew = (t, mode = 'roll', o = {}) => {
    const dx = o.dolly ?? 0; ST.dolly.position.set(dx, 0, 3.7); ST.dolly.rotation.y = PI + (o.dollyYaw ?? 0); const cmA = ST.dolly.userData.cam; cmA.rotation.set(0.04, 0, 0);
    ST.dolly.userData.cam.userData.tally.material.color.set(mode === 'reset' ? '#3a1010' : '#ff3030');
    const cheer = mode === 'cheer', hold = mode === 'hold', reset = mode === 'reset';
    guy(op, t, 'stage', dx + 0.15, 4.35, { yaw: PI, pose: cheer ? 'cheer' : 'hold', expr: cheer ? 'happy' : hold ? 'shock' : 'neutral', mouth: cheer ? 0.6 : 0, headPitch: 0.1, react: cheer ? [[o.t0 ?? 0, 'cheer', { dur: 9 }]] : null });
    if (!cheer) { reach(op, -1, ST.dolly.localToWorld(V(-0.15, 1.3, 0.2)), {}); reach(op, 1, ST.dolly.localToWorld(V(0.18, 1.25, 0.3)), {}); }
    guy(ac, t, 'stage', o.acX ?? -0.85, o.acZ ?? 3.35, { yaw: o.acYaw ?? PI - 0.2, pose: o.acPose || (cheer ? 'cheer' : 'idle'), expr: cheer ? 'happy' : hold ? 'shock' : 'neutral', mouth: cheer ? 0.5 : 0, react: cheer && !o.acPose ? [[o.t0 ?? 0, 'fist', { dur: 9 }]] : null, at: o.acAt });
    if (o.slate !== false) { holdIn(ac, SLATE, -1, { f: 0.3, dy: -0.85, r: 0.25, rx: 0.2 }); SLATE.userData.stick.rotation.z = 0.5; }
    guy(boom, t, 'stage', 2.35, 2.55, { yaw: PI + 0.7, pose: 'hold', expr: cheer ? 'happy' : 'neutral', mouth: cheer ? 0.5 : 0, at: S3(-0.3, 1.5, 0.5), react: cheer ? [[o.t0 ?? 0, 'cheer', { dur: 9 }]] : null });
    if (!cheer && o.boom !== false) { const a = boom.root.localToWorld(V(0, 1.75, 0.3)), b = S3(-0.25, 2.55, 0.45); BOOMP.visible = true; BOOMP.position.copy(a.clone().addScaledVector(b.clone().sub(a).normalize(), -0.6)); BOOMP.quaternion.setFromUnitVectors(upV, b.clone().sub(a).normalize()); BOOMP.position.y += 0.02 * Math.sin(t * 1.3);
      reach(boom, -1, BOOMP.localToWorld(V(0, 0.45, 0)), {}); reach(boom, 1, BOOMP.localToWorld(V(0, 1.1, 0)), { pole: [1, -0.2, 0] }); }
    // the catwalk electricians
    guy(el1, t, 'stage', -1.6, -0.55, { y: 5.43, yaw: 0.1, pose: hold && o.cover ? 'facepalm' : cheer ? 'cheer' : 'idle', expr: cheer ? 'happy' : 'neutral', mouth: cheer ? 0.5 : 0, at: S3(-0.3, 1.2, 0.5), lean: 0.15 });
    if (hold && o.cover) handsToFace(el1, sstep(o.cover, o.cover + 0.3, t));
    guy(el2, t, 'stage', 2.6, -0.5, { y: 5.43, yaw: -0.25, pose: cheer ? 'cheer' : 'idle', expr: cheer ? 'happy' : 'neutral', mouth: cheer ? 0.5 : 0, at: S3(-0.3, 1.2, 0.5), lean: 0.12 });
    // the server and the extras (watching, between bites; at «hold» they cross their fingers)
    guy(cash, t, 'stage', -2.55, -2.45, { yaw: 0.15, pose: 'idle', expr: cheer ? 'happy' : 'neutral', mouth: cheer ? 0.5 : 0, at: S3(-0.3, 1.4, 0.5), react: cheer ? [[o.t0 ?? 0, 'clap', { dur: 9 }]] : null });
    if (!cheer) reach(cash, -1, S3(-2.2 + 0.08 * Math.sin(t * 2.2), 1.05 + 0.04 * Math.sin(t * 4.4), -1.85), {});
    const sit = (ch, x, z, yaw, k) => guy(ch, t, 'stage', x, z, { yaw, sit: 1, y: seatY0(ch), pose: cheer ? 'cheer' : k === 'eat' ? 'idle' : hold ? 'think' : 'idle', expr: cheer ? 'happy' : hold ? 'shock' : 'neutral', mouth: cheer ? 0.6 : 0, at: S3(-0.3, 1.3, 0.5), react: cheer ? [[(o.t0 ?? 0) + 0.1 * hash(ch.seed, 2), 'cheer', { dur: 9 }]] : null });
    sit(x3, 2.75, -1.22, 0.15, 'eat'); sit(x5, 3.9, -1.22, -0.25); sit(x1, 2.2, -1.98, PI - 0.6);
    guy(x2, t, 'stage', 4.25, -1.75, { yaw: -1.9, pose: cheer ? 'cheer' : 'pocket', expr: cheer ? 'happy' : 'bored', mouth: cheer ? 0.5 : 0, at: S3(-0.3, 1.3, 0.5), headRoll: 0.08 * Math.sin(t * 4), react: cheer ? [[o.t0 ?? 0, 'cheer', { dur: 9 }]] : null });
    guy(x4, t, 'stage', o.x4x ?? -1.45, -0.85, { yaw: o.x4yaw ?? 2.6, pose: cheer ? 'cheer' : hold ? 'think' : 'idle', expr: cheer ? 'happy' : 'neutral', mouth: cheer ? 0.5 : 0, at: S3(-0.3, 1.4, 0.5), react: cheer ? [[o.t0 ?? 0, 'cheer', { dur: 9 }]] : null });
  };
  const seatY0 = (ch) => P.seatY(ch, 0.475);
  const blend = (ch, side, T, k, o = {}) => { if (k <= 0) return; const a = armOf(ch, side), q0 = a.sh.quaternion.clone(), e0 = a.el.rotation.x; reach(ch, side, T, o); if (k < 1) { a.sh.quaternion.copy(q0.slerp(a.sh.quaternion.clone(), k)); a.el.rotation.x = lerp(e0, a.el.rotation.x, k); } };

  // ================================================================ 0 - 15 s: the catch, the glue, the first take
  // the take-1 food: from Mary Jane's tray (8.30) up in slow motion, then down onto you (fall); world paths
  const T1 = {
    pear: [[8.3, [0.62, 1.0, 0.7]], [10.4, [0.1, 2.05, 0.85]], [12.3, [-0.45, 2.25, 0.95]], [14.6, [-0.65, 1.95, 1.0]], [15.8, [-0.75, 1.75, 1.0]]],
    sand: [[8.3, [0.7, 1.0, 0.6]], [10.8, [0.35, 2.35, 0.7]], [13.0, [0.0, 2.3, 0.8]], [15.8, [-0.1, 1.9, 0.9]]],
    brik: [[8.3, [0.58, 1.0, 0.65]], [11.2, [-0.05, 2.45, 0.9]], [13.6, [-0.25, 2.35, 0.85]], [15.8, [-0.3, 2.1, 0.85]]],
    flan: [[8.3, [0.52, 1.0, 0.7]], [11.8, [0.0, 2.6, 0.65]], [14.0, [-0.2, 2.5, 0.65]], [15.8, [-0.3, 2.35, 0.7]]],
  };
  const take1 = (t, o = {}) => { if (t < 8.3) return;
    for (const k of FK) { const P0 = kv(t, T1[k]); if (t <= 15.8) { const p = P0.clone().add(V(0.03 * Math.sin(t * 1.3 + k.length), 0.04 * Math.sin(t * 0.9 + k.length * 2), 0)).add(S3(0, 0, 0)); putFood(k, p, t * (0.8 + 0.2 * k.length)); if (t > 8.4 && t < 9.4) speed(p, 2, 0.4, 0.4); continue; } }
    if (t <= 15.8) return;
    // the fall: the pear bounces off the tray's edge (16.40) and rolls away; the sandwich drops to the floor; the brik bursts on your
    // T-shirt (17.20); the flan lands on your forehead (18.20)
    const e = TRAY.localToWorld(V(-0.3, 0.05, 0.18));
    { let p; if (t < 16.4) p = V(...T1.pear[4][1]).lerp(e, smooth((t - 15.8) / 0.6)); else { const a = t - 16.4; p = e.clone().add(V(-0.9 * a, 1.1 * a - 4.9 * a * a, 0.6 * a)); if (p.y < 0.07) p.y = 0.07; }
      putFood('pear', p, t * 4); if (t > 16.4 && t < 16.7) spr('boing', e.clone().add(V(-0.1, 0.15, 0.1)), 0.24 * popK(t, 16.4, 0.12), { top: true }); }
    { const a = (t - 15.8) / 1.1, p = V(...T1.sand[3][1]).lerp(S3(0.05, 0.05, 1.1), smooth(Math.min(1, a))); putFood('sand', p, t * 3); if (t > 16.9 && t < 17.2) puff(t, S3(0.05, 0.05, 1.1), 16.9, { n: 6, r: 0.15, s: 0.25, op: 0.5, dur: 0.3 }); }
    const chest = you.torso.localToWorld(V(0.02, 0.4, fz(0.4) + 0.04));
    if (t < 17.2) { putFood('brik', V(...T1.brik[3][1]).lerp(chest, sstep(15.8, 17.2, t)), t * 5); }
    else { splash(t, chest, 17.2, { col: '#ffa030', n: 10, v: 1.2, up: 1.0, s: 0.06, big: 0.3, top: true }); }
    const brow = headW(you).add(fwd(you.root).multiplyScalar(0.36)).add(V(0, 0.2, 0));
    if (t < 18.2) putFood('flan', V(...T1.flan[3][1]).lerp(brow, sstep(15.8, 18.2, t)), t * 2);
    else splash(t, brow, 18.2, { col: '#f4d070', n: 8, v: 0.9, up: 0.8, s: 0.05, big: 0.28, top: true }); };

  // ---- hook (0.05): the perfect superhero catch, in slow motion, low on the table: the food lands in its slots; the 35 mm lens at the edge
  const TAC = [0.45, 0.95, 1.45, 1.95];
  const Hext = () => front(you, 0.5, 0.36, -0.36);
  // the first and last shots: the tray at chest height, under the chin, so the face stays clear in the portrait frame
  const Hhook = () => front(you, 0.5, 0.36, -0.6);
  const C_hook = (c) => { const u = sstep(0.05, 2.25, c.t); return { pos: S3(lerp(0.45, -0.25, u), lerp(1.02, 0.98, u), lerp(2.75, 2.8, u)), look: S3(lerp(-0.36, -0.42, u), 1.26, 0.75), fov: 54 }; };
  shots.hook = { set: 'caf', dof: 'auto', hand: 0.004, motionBlur: 0.004, cam: cam(C_hook), focus: () => headW(you),
    act: (c) => { const t = c.t; c.mark('barre', 0.08); TAC.forEach((x) => c.mark('tac', x)); const W = c.mark('guino', 2.1);
      crew(t, 'roll', { x4x: 3.4 }); cash.root.position.y = -100; // her head sat on the tray
      mjDip(t, 1, { x: 1.5, expr: 'happy', mouth: 0.3, at: S3(-0.6, 1.6, 0.9) });
      youAt(t, { expr: t > W - 0.1 ? 'smirk' : 'happy', at: t > 1.9 ? C_hook(c).pos : S3(-0.75, 1.3, 0.95), lean: 0.05, roll: -0.15 });
      trayOn(Hhook()); holdMJ(1); landing(t, TAC, { h: 0.85, d: 1.0, tac: V(-0.2, 0.05, 0.14) });
      fx(you, { wink: pulse(t, W, 2.5, 0.06) }); mess(0); FK.forEach((k) => FOOD[k].traverse((o) => { if (o.isMesh && t <= TAC[FK.indexOf(k)]) o.castShadow = false; })); // no blots on your face while it falls
      ST.puddle.visible = true; FT.visible = true; ST.camB.visible = true; c.key(TRAY, you.head); c.flicker(ST.soda.pm, 0.08, 9); for (const L of ST.lights) c.flicker(L.lens.material, 0.05, 6); },
  };
  // ---- hookb (2.25): down your arm to the palm: it is glued to the tray; threads; the arrow «PEGAMENTO» on the word
  // from your face, a crane down and round to your right side, level with the tray: the palm and its threads under the edge, your
  // guilty smile above it; then a slow drift
  const C_hookb = (c) => { const u = sstep(2.3, 3.55, c.t), d = sstep(3.55, 4.88, c.t), p = L3([-0.3, 1.45, 2.3], [-1.25, 1.08, 2.05], u).add(V(-0.08 * d, 0.02 * d, -0.1 * d)); return { pos: S3(p.x, p.y, p.z), look: S3(...L3([-0.25, 1.3, 0.6], [-0.42, 1.05, 0.85], u).toArray()), fov: lerp(48, 44, u) }; };
  shots.hookb = { set: 'caf', dof: 'auto', hand: 0.005, cap: 0.85, cam: cam(C_hookb), focus: () => (NOW < 3.2 ? headW(you) : handOf(you, -1)),
    act: (c) => { const t = c.t, PG = c.mark('pegote', 3.25), FL = c.mark('flecha', 3.84);
      crew(t, 'roll');
      mjDip(t, 1, { x: 1.5, expr: 'happy', mouth: 0.2, at: TRAY.position.clone() });
      youAt(t, { expr: t < 2.9 ? 'happy' : 'smirk', mouth: t > 4.1 ? 0.25 : 0, at: C_hookb(c).pos, lean: 0.05, roll: -0.06, react: [[4.15, 'nod', { k: 0.4 }]] });
      const g = 0.008 + 0.05 * pulse(t, PG - 0.05, PG + 0.4, 0.15) + 0.055 * pulse(t, FL - 0.05, 4.75, 0.15);
      trayOn(Hhook(), { gap: g, rz: -0.05 * pulse(t, PG - 0.05, PG + 0.4, 0.15) }); holdMJ(1); FK.forEach((k) => onTray(k));
      const hp = handOf(you, -1); arrowAt(hp.clone().add(V(-0.03, -0.08, 0.06)), C_hookb(c).pos, 0.25, 0.34, popK(t, FL, 0.25));
      fx(you, { sweat: sstep(3.9, 4.4, t) * 0.4 }); mess(0); ST.puddle.visible = true; c.key(TRAY, ARROW); },
  };
  // ---- you! (4.88): a short crane down behind the crew: you on your mark by the steaming counter; you shake the hand, the tray stays
  const C_you = (c) => { const u = sstep(4.9, 6.9, c.t); return { pos: S3(lerp(1.6, 1.05, u), lerp(3.6, 1.75, u), lerp(5.6, 4.5, u)), look: S3(lerp(-0.4, -0.3, u), lerp(1.0, 1.2, u), lerp(0.1, 0.35, u)), fov: 40 }; };
  const MJW = [[4.88, 2.45, -2.35], [7.25, 0.62, 0.35]];
  shots.you = { set: 'caf', dof: 'auto', hand: 0.006, cam: cam(C_you), focus: () => headW(you),
    act: (c) => { const t = c.t, R = c.mark('serueda', 4.9), SH = c.mark('sacude', 5.15);
      crew(t, 'roll', { acX: -1.3, acZ: 3.0 });
      const sh = pulse(t, SH - 0.05, SH + 0.8, 0.1), H = front(you, 0.4, 0.3, -0.62).add(V(0, 0.11 * sh * Math.sin((t - SH) * 34), 0));
      youAt(t, { expr: t < SH ? 'neutral' : t < SH + 0.9 ? 'angry' : 'tired', mouth: sh > 0.3 ? 0.3 : 0, at: t < SH + 0.9 ? S3(-0.75, 1.3, 1.5) : S3(1.5, 1.4, -1.2) });
      trayOn(H, { gap: 0.008 + 0.035 * sh * Math.abs(Math.sin((t - SH) * 34)), rz: 0.15 * sh * Math.sin((t - SH) * 34) });
      const W = walkPath(t, MJW); guy(mj, t, 'stage', null, null, { walk: W, pose: 'hold', expr: 'happy', mouth: 0, at: S3(-0.3, 1.5, 0.5) }); holdBoth(mj, MJTRAY, { f: 0.4, dy: -0.72, w: 0.24 });
      FK.forEach((k, i) => { const f = FOOD[k]; f.visible = true; f.position.copy(MJTRAY.localToWorld(V(-0.15 + 0.1 * i, 0.03, 0.05 * Math.sin(i * 2)))); f.quaternion.copy(MJTRAY.quaternion); f.scale.setScalar(0.9); });
      ST.redL.material.opacity = t > R ? 0.6 + 0.4 * Math.sin(t * 12) : 0.15; ST.redGlow.intensity = t > R ? 1.5 + Math.sin(t * 12) : 0;
      mess(0); ST.puddle.visible = true; c.key(TRAY); c.flicker(ST.soda.pm, 0.08, 9); },
  };
  // ---- slip (6.96): past your shoulder (the tray in the foreground, left), Mary Jane steps in the props juice and loses her feet
  const C_slip = (c) => { const u = sstep(6.96, 8.7, c.t); return { pos: S3(lerp(-2.95, -2.45, u), 1.55, lerp(3.75, 3.95, u)), look: S3(lerp(0.45, 0.6, u), lerp(1.1, 1.0, u), lerp(-0.25, 0.3, u)), fov: 50 }; };
  shots.slip = { set: 'caf', dof: 'auto', hand: 0.006, cam: cam(C_slip), focus: () => headW(mj),
    act: (c) => { const t = c.t, S = c.mark('resbala', 7.25), B = c.mark('bandejaMJ', 8.3);
      crew(t, 'roll');
      ST.flags[1].visible = false;
      youAt(t, { expr: t < S + 0.2 ? 'neutral' : 'shock', at: headW(mj), react: [[S + 0.15, 'take', { k: 0.7 }]] }); trayOn(front(you, 0.4, 0.3, -0.62));
      const W = walkPath(t, MJW), sl = sstep(S, S + 0.25, t), fall = sstep(B, B + 0.7, t);
      if (t < S) { guy(mj, t, 'stage', null, null, { walk: W, pose: 'hold', expr: 'happy', at: S3(-0.3, 1.5, 0.5) }); holdBoth(mj, MJTRAY, { f: 0.4, dy: -0.72, w: 0.24 }); }
      else { const wob1 = Math.sin((t - S) * 9) * (1 - fall);
        guy(mj, t, 'stage', 0.62 + 0.25 * sl * Math.sin((t - S) * 5), 0.35 + 0.35 * sl, { yaw: lerp(W.yaw, 1.05, sl), pose: 'flail', flail: 1, expr: 'shock', mouth: 0.5, headRoll: 0.2 * wob1, at: TRAY.position, blink: 0 });
        mj.root.rotation.order = 'YXZ'; mj.root.rotation.z = 0.22 * wob1; mj.root.rotation.x = -0.25 * fall + 0.1 * Math.sin((t - S) * 7) * (1 - fall);
        for (const L of mj.legs) { L.pivot.rotation.x += -0.6 * sl * Math.sin((t - S) * 11 + (L.side || 0)); }
        if (t < B) { const p = mj.root.localToWorld(V(0, 1.55 + 0.15 * Math.sin((t - S) * 6), 0.42)); place(MJTRAY, p, mj.root.rotation.y, { rz: 0.4 * Math.sin((t - S) * 6) }); reach(mj, -1, MJTRAY.localToWorld(V(0.22, 0, 0)), {}); reach(mj, 1, MJTRAY.localToWorld(V(-0.22, 0, 0)), {});
          FK.forEach((k, i) => { const f = FOOD[k]; f.visible = true; f.position.copy(MJTRAY.localToWorld(V(-0.15 + 0.1 * i, 0.03 + 0.03 * Math.abs(Math.sin((t - S) * 8 + i)), 0.05 * Math.sin(i * 2)))); f.quaternion.copy(MJTRAY.quaternion); f.scale.setScalar(0.9); }); }
        else { const a = t - B; place(MJTRAY, S3(0.7 + 0.4 * a, 1.6 + 1.8 * a - 3 * a * a, 0.55 - 0.3 * a), 1, { rx: a * 6, rz: a * 3 }); take1(t); } }
      if (t > S && t < S + 0.4) spr('ups', S3(0.62, 0.35, 0.35).add(V(0.15, 0.25, 0.2)), 0.3 * popK(t, S, 0.15), { top: true });
      mess(0); ST.puddle.visible = true; c.key(TRAY); },
  };
  // ---- catch (8.695): low, hand-held: you catch her by the waist with your left arm, the tray arm out; faces close, eyes wide
  const C_catch = (c) => { const u = sstep(8.7, 10.36, c.t); return { pos: S3(lerp(0.2, 0.1, u), lerp(0.74, 0.78, u), lerp(2.95, 2.85, u)), look: S3(-0.12, 1.32, 0.55), fov: 54, roll: -0.03 }; };
  shots.catch = { set: 'caf', dof: 'auto', hand: 0.012, cam: cam(C_catch), focus: () => headW(you),
    act: (c) => { const t = c.t, A = c.mark('agarra', 9.0), k = sstep(8.7, A, t);
      crew(t, 'roll');
      mjDip(t, k, { x: 0.94, flail: 1 - k, expr: 'shock', mouth: 0.35, at: t > A - 0.2 ? headW(you) : null, react: [[A, 'flinch', { k: 0.5 }]] });
      youAt(t, { expr: 'shock', mouth: 0.15, at: t < A + 0.5 ? headW(mj) : S3(0.0, 2.3, 0.85), lean: 0.08 * k, roll: -0.08 * k, react: [[A - 0.05, 'take', { k: 0.6 }]] });
      trayOn(V().lerpVectors(front(you, 0.4, 0.3, -0.62), Hext(), sstep(8.75, 9.3, t))); holdMJ(sstep(8.75, A, t));
      take1(t); place(MJTRAY, S3(1.1 + 0.3 * (t - 8.3), Math.max(0.03, 1.6 + 1.8 * (t - 8.3) - 3 * (t - 8.3) ** 2), 0.3), 1, { rx: (t - 8.3) * 6 });
      if (t > A && t < A + 0.35) spr('hop', S3(0.75, 1.9, 0.8), 0.3 * popK(t, A, 0.12), { top: true });
      mess(0); ST.puddle.visible = true; c.key(TRAY, you.head, mj.head); },
  };
  // ---- fly~ (10.36): a slow orbit: the food floats; you slide the tray under each thing, tongue out; she looks up
  const C_fly = (c) => { const u = sstep(10.36, 13.42, c.t), a = lerp(0.75, -0.45, u), R = 2.5; return { pos: S3(-0.25 + R * Math.sin(a), lerp(1.3, 1.55, u), 0.7 + R * Math.cos(a)), look: S3(lerp(-0.34, -0.4, u), lerp(1.58, 1.52, u), 0.8), fov: 63 }; };
  shots.fly = { set: 'caf', dof: 'auto', hand: 0.004, cam: cam(C_fly), focus: () => headW(you), match: true,
    act: (c) => { const t = c.t, C1 = c.mark('casi', 11.35), C2 = c.mark('casi', 12.15), VU = c.mark('vuela', 10.4);
      crew(t, 'roll', { x4x: -2.7, acX: -3.2, acZ: 5.2, dolly: 2.2 });
      mjDip(t, 1, { x: 1.02, expr: 'shock', mouth: 0.25, at: S3(0.1, 1.5, 3.0), headPitch: -0.1 });
      const Ht = kv(t, [[10.36, [-0.85, 1.12, 0.85]], [11.2, [-0.78, 1.26, 0.9]], [11.6, [-0.92, 1.12, 0.8]], [12.05, [-0.76, 1.28, 0.9]], [12.5, [-0.92, 1.12, 0.85]], [13.42, [-0.82, 1.2, 0.9]]]);
      youAt(t, { expr: 'shock', at: S3(lerp(-0.1, -0.5, sstep(10.4, 12.5, t)), 2.4, 1.3), lean: 0.06, roll: -0.08 });
      trayOn(Ht, { rz: 0.08 * Math.sin(t * 2.3), rx: 0.06 * Math.sin(t * 1.7) }); holdMJ(1); take1(t);
      for (const T of [C1, C2]) if (t > T && t < T + 0.3) spr('ups', TRAY.position.clone().add(V(0.22, 0.32, 0.1)), 0.22 * popK(t, T, 0.12), { top: true });
      fx(you, { tongue: 1, sweat: 0.3 }); mess(0); ST.puddle.visible = true; c.key(TRAY); },
  };
  // ---- glue! (13.42): straight down over the hand and the empty tray: the threads, the arrow; the shadows of the falling food grow
  const C_glue = (c) => { const u = sstep(13.42, 15.8, c.t), h = handOf(you, -1), T = TRAY.position.clone(), ad = T.clone().sub(h).setY(0).normalize(), sd = V(0, 1, 0).cross(ad), U = V(0, 1, 0);
    return { pos: h.clone().addScaledVector(ad, lerp(0.05, 0.2, u)).addScaledVector(sd, lerp(1.25, 1.4, u)).addScaledVector(U, lerp(-0.18, 0.05, u)), look: h.clone().addScaledVector(ad, 0.15).addScaledVector(U, lerp(0.22, 0.42, u)), fov: 44 }; };
  shots.glue = { set: 'caf', dof: 'auto', hand: 0.003, cam: cam(C_glue), focus: () => TRAY.position,
    act: (c) => { const t = c.t, E = c.mark('estira', 13.7), SO = c.mark('sombras', 15.0);
      crew(t, 'roll');
      mjDip(t, 1, { expr: 'shock', at: S3(-0.2, 2.4, 0.8), headPitch: -0.35 });
      youAt(t, { expr: 'shock', at: S3(-0.5, 2.4, 0.9), lean: 0.06, roll: -0.08, headPitch: -0.2 });
      const pull = pulse(t, E - 0.1, E + 0.7, 0.18), H = Hext().add(V(0, -0.1 * pull, 0));
      trayOn(H, { gap: 0.008 + 0.09 * pull, rx: -0.12 * pull }); holdMJ(1);
      take1(t);
      SHAD.forEach((m, i) => { const k = FK[i], s = sstep(13.6, SO + 0.6, t) * (0.6 + 0.15 * i) + 0.15; m.visible = true; const p = slotW(k); p.y += 0.032; p.x += 0.05 * Math.sin(t * 1.1 + i); m.position.copy(p); m.scale.setScalar(s * 0.9); m.material.opacity = 0.15 + 0.4 * sstep(13.6, SO + 0.6, t); });
      const hp = handOf(you, -1), cp = C_glue(c).pos, ap = hp.clone().add(V(0.05, 0.06, 0.06)); ap.addScaledVector(cp.clone().sub(ap).normalize(), 0.3); arrowAt(ap, cp, -0.75, 0.24, 1);
      fx(you, { sweat: 0.4 }); mess(0); ST.puddle.visible = true; c.key(TRAY, ARROW); },
  };
  // ---- fall (15.80): the tilt follows the food down: the pear bounces off the edge, the juice bursts on your T-shirt, the flan on your forehead
  const C_fall = (c) => { const u = sstep(15.85, 17.0, c.t), w = sstep(17.6, 18.45, c.t); return { pos: S3(0.35 - 0.06 * w, 1.5, 3.1 - 0.1 * w), look: S3(lerp(-0.5, -0.38, u), lerp(2.1, 1.4, u), lerp(0.85, 0.7, u)), fov: 50 }; };
  shots.fall = { set: 'caf', dof: 'auto', hand: 0.006, cam: cam(C_fall), focus: () => headW(you),
    act: (c) => { const t = c.t, RB = c.mark('rebote', 16.4), BK = c.mark('brik', 17.2), FR = c.mark('frente', 18.2);
      crew(t, 'roll');
      const laugh = sstep(17.25, 17.5, t);
      mjDip(t, 1, { expr: t < BK ? 'shock' : 'happy', mouth: t < BK ? 0.3 : 0, at: t < BK ? S3(-0.3, 2.0, 0.85) : headW(you), headPitch: -0.2, react: [[BK + 0.1, 'laugh', { k: 0.8 }]] });
      if (laugh > 0) { const a = armOf(mj, -1); reach(mj, -1, front(mj, 0.25, 0.05, -0.18), { toFace: true }); }
      youAt(t, { expr: t < 16.9 ? 'shock' : t < FR ? 'sad' : 'dizzy', mouth: t < 16.9 ? 0.15 : 0.05, blink: t > 16.9 && t < FR ? 1 : null, at: t < 16.9 ? S3(-0.75, lerp(1.95, 1.4, sstep(15.9, 16.4, t)), 1.3) : null, lean: 0.06, roll: -0.08, react: [[BK, 'flinch', { k: 0.8 }], [FR, 'flinch', { k: 1 }]] });
      trayOn(Hext()); holdMJ(1); take1(t);
      fx(you, { flan: sstep(FR, FR + 0.1, t), sweat: 0.4 }); mess(t > BK ? 1 : 0); ST.puddle.visible = true; c.key(TRAY, you.head); },
  };
  // ---- cut! (18.455): the director jumps out of his chair with the megaphone («¡Corten! ¡Otra!»); hard cut (19.80, «Recogen la
  // comida»), low by the mark: the props woman crouches and picks the food up
  const CUTC = 19.8;
  const C_cut = (c) => { if (c.t >= CUTC) { const v = sstep(CUTC, 20.96, c.t); return { pos: S3(lerp(-0.1, 0.05, v), lerp(1.15, 1.05, v), lerp(4.25, 4.05, v)), look: S3(-0.06, 0.92, 0.9), fov: 51 }; } const u = sstep(18.45, 19.7, c.t); return { pos: S3(lerp(5.42, 5.3, u), 1.6, lerp(5.95, 5.6, u)), look: S3(5.85, 1.35, 3.25), fov: 46 }; };
  shots.cut = { set: 'caf', dof: 'auto', hand: 0.008, cam: cam(C_cut, [CUTC]), focus: () => (NOW < CUTC ? headW(dir) : headW(you)),
    act: (c) => { const t = c.t, MG = c.mark('megafono', 18.45), FG = c.mark('fregona', 19.6);
      crew(t, 'reset', { acX: -3.2, acZ: 3.4, dolly: 2.4, x4x: 3.4 }); ST.flags[0].visible = false;
      const up = sstep(MG - 0.12, MG + 0.2, t);
      guy(dir, t, 'stage', 6.15, 3.3, { yaw: -PI / 2 + 0.55, sit: 1 - up, y: lerp(seatY0(dir), 0, up) + 0.1 * pulse(t, MG, MG + 0.3, 0.1), pose: t < 19.6 ? 'point' : 'hips', expr: 'angry', mouth: t > MG && t < 19.6 ? 'voice' : 0, at: C_cut(c).pos, react: [[MG + 0.62, 'shake', { k: 0.5 }]] });
      holdIn(dir, MEGA, 1, { f: 0.38, dy: -0.2, r: 0.12, toFace: true, yaw: 0 });
      guy(vfx, t, 'stage', 7.5, 2.25, { yaw: -PI / 2 - 0.2, pose: 'idle', expr: 'tired', at: headW(dir) }); crossArms(vfx, 1);
      guy(script, t, 'stage', 6.95, 4.15, { yaw: -2.2, pose: 'idle', expr: 'neutral', at: headW(dir) }); holdIn(script, NOTE, -1, { f: 0.35, dy: -0.6, rx: -0.4 });
      const cr = 1 - 0.12 * sstep(20.45, 20.8, t), got = sstep(20.3, 20.75, t), SW = S3(0.72, 0.06, 1.9), PE = S3(0.1, 0.05, 1.9);
      if (t >= CUTC - 0.05) guy(propW, t, 'stage', 0.5, 1.2, { yaw: -0.25 - 0.3 * got, sit: cr, y: lerp(0, seatY(propW, 0.06), cr), expr: 'tired', at: got > 0.5 ? headW(you) : PE, lean: 0.25 * cr });
      guy(mj, t, 'stage', 1.7, -0.5, { yaw: -0.7, pose: 'idle', expr: 'happy', mouth: 0.4, react: [[18.5, 'laugh', { dur: 2.4 }]], at: headW(you) });
      youAt(t, { expr: 'tired', at: t < 19.8 ? headW(dir) : headW(mua) }); trayOn(front(you, 0.42, 0.3, -0.6));
      // the food of the take on the floor (the props woman picks it up)
      if (t >= CUTC - 0.05) { const lift = (ch, side, k, P0, up, rot, off) => { const P = P0.clone().lerp(up, off); blend(ch, side, P.clone().add(V(0, 0.06, 0)), sstep(19.72, 20.0, t)); putFood(k, P, rot, 1.5); };
        lift(propW, -1, 'pear', PE, front(propW, 0.5, 0.16, -0.62), 0.3, got); lift(propW, 1, 'sand', SW, front(propW, 0.5, -0.12, -0.66), 1.2, sstep(20.4, 20.85, t)); }
      place(MOP, S3(-1.45, 0, 0.7), 0.4, { rz: 0.12 });
      fx(you, { flan: 1, sweat: 0.4 }); mess(1); ST.puddle.visible = true; for (const L of ST.lights) c.flicker(L.lens.material, 0.05, 6); MON.forEach((m, i) => m.draw('cut' + i, monDraw(0, i))); if (t > 19.35) ST.village.scr.forEach((sc) => (sc.parent.visible = false)); c.key(t < 19.6 ? dir.head : you.head); },
  };
  // ---- miss2 (20.96): another take, straight down from the lighting walkway: she slips, you hold her, the food splats on the floor
  const C_miss = (c) => { const u = sstep(20.96, 22.51, c.t); return { pos: S3(0.25 + 0.1 * u, 6.6, 0.05 + 0.05 * u), look: S3(0.05, 0, 0.95), fov: 46, roll: 0.0 }; };
  const SPL = [[21.6, [0.72, 0.02, 1.75]], [21.9, [-0.08, 0.02, 1.95]], [22.25, [-0.68, 0.02, -0.4]]];
  shots.miss2 = { set: 'caf', dof: 'auto', hand: 0.004, cam: cam(C_miss),
    act: (c) => { const t = c.t; SPL.forEach(([x]) => c.mark('splat', x));
      crew(t, 'roll', { boom: false });
      const W = walkPath(t, [[20.7, 1.35, -0.65], [21.25, 0.62, 0.35]]), A = 21.5, k = sstep(21.25, A, t);
      if (t < 21.25) { guy(mj, t, 'stage', null, null, { walk: W, pose: 'hold', expr: 'neutral' }); holdBoth(mj, MJTRAY, { f: 0.4, dy: -0.72, w: 0.24 }); }
      else { mjDip(t, k, { flail: 1 - k, expr: 'tired' }); }
      youAt(t, { expr: 'tired', at: headW(mj), lean: 0.06 * k, roll: -0.06 * k }); trayOn(V().lerpVectors(front(you, 0.4, 0.3, -0.62), Hext(), sstep(21.2, 21.5, t))); holdMJ(k);
      FK.slice(0, 3).forEach((key, i) => { const [T, p] = SPL[i], a = (t - (T - 0.35)) / 0.35; if (t < 21.25) return; if (a < 1) { const P0 = S3(0.6, 1.4 + 0.3 * i, 0.6).lerp(S3(...p), Math.max(0, a)); putFood(key, P0, t * 4, 2.6); }
        else { splash(t, S3(...p).add(V(0, 0.3, 0)), T, { col: ['#c8d84a', '#f4f0e4', '#ffa030'][i], n: 9, v: 1.2, up: 0.6, s: 0.12, big: 0.95 }); const f = putFood(key, S3(...p).add(V(0.0, 0.08, 0)), 1.5 + 0.25 * wob(t - T, 4, 0.12), 2.6); f.rotation.x = PI / 2; } });
      ST.floorStains.forEach((m, i) => (m.visible = (i < 10 && i % 3 === 0) || t > SPL[Math.min(2, i - 10)]?.[0]));
      place(MJTRAY, S3(1.2, 0.02, 0.2), 0.6);
      mess(1); ST.puddle.visible = true; c.key(you.head); },
  };
  // ---- takes! (22.51): the slate claps right in front of the lens three times (TOMA 7, 23, 48); behind it, you, messier every time
  const CLAC = [22.55, 23.3, 24.25];
  const C_takes = (c) => ({ pos: S3(-0.24 + 0.03 * Math.sin(c.t * 0.8), 1.6, 2.75), look: S3(-0.3, 1.38, 0.5), fov: 40 });
  shots.takes = { set: 'caf', dof: 'auto', hand: 0.014, cam: cam(C_takes), focus: () => (slateIn > 0.5 ? SLATE.position : headW(you)),
    act: (c) => { const t = c.t; CLAC.forEach((x) => c.mark('clac', x));
      crew(t, 'roll', { slate: false, acX: 0.9, acZ: 1.75 });
      const i = t < 23.0 ? 0 : t < 23.9 ? 1 : 2, T = CLAC[i], inK = sstep(T - 0.32, T - 0.12, t) * (1 - sstep(T + 0.25, T + 0.5, t)); slateIn = inK;
      const P0 = S3(-0.27, 1.5, 1.85), off = V(0.9, -0.15, 0.1).multiplyScalar(1 - inK); place(SLATE, P0.clone().add(off), 0, { rz: 0.05 * Math.sin(t * 3) });
      SLATE.userData.stick.rotation.z = 0.55 * (1 - sstep(T - 0.08, T, t)) + 0.4 * sstep(T + 0.15, T + 0.35, t) * (1 - inK);
      CLAPD.draw('t' + [7, 23, 48][i], slateDraw([7, 23, 48][i], { hour: ['09:12', '12:47', '17:05'][i] }));
      guy(ac, t, 'stage', 0.55, 1.75, { yaw: -2.4, pose: 'idle', expr: 'neutral', at: SLATE.position }); reach(ac, -1, SLATE.localToWorld(V(0.18, -0.1, 0)), {});
      youAt(t, { expr: ['neutral', 'tired', 'tired'][i], at: C_takes(c).pos, headPitch: 0.05 * i, react: [[T + 0.05, 'flinch', { k: 0.4 }]] }); trayOn(front(you, 0.42, 0.32, -0.6));
      fx(you, { sweat: 0.3 + 0.2 * i, bags: i * 0.4, flan: i === 2 ? 0.8 : 0 }); mess(i + 1, { crumbs: [0, 4, 9][i], flat: 0.4 * i });
      mjDip(t, 0, { x: 0.9, z: -0.3, yaw: -0.3, pose: 'idle', expr: 'neutral', mouth: 0 }); mj.root.rotation.set(0, -0.3, 0);
      ST.puddle.visible = true; c.key(SLATE, you.head); },
  };
  let slateIn = 0;
  // ---- hours (25.17): behind the set: the prop table empties, the bin overflows, the clock races; you, on an apple box, try to scratch your head
  const C_hours = (c) => { const u = sstep(25.17, 28.24, c.t); return { pos: S3(lerp(-8.1, -7.75, u), 1.5, lerp(2.75, 1.95, u)), look: S3(lerp(-5.6, -5.55, u), 1.05, lerp(0.05, -0.25, u)), fov: 42 }; };
  shots.hours = { set: 'back', dof: 'auto', hand: 0.004, cam: cam(C_hours), focus: () => headW(you),
    act: (c) => { const t = c.t, RL = c.mark('reloj', 25.2), BK = c.mark('bonk', 26.05);
      const sc = sstep(25.55, BK, t) * (1 - sstep(BK + 0.25, BK + 0.6, t));
      guy(you, t, 'stage', -5.6, 0.4, { yaw: -0.95, sit: 1, y: seatY(you, 0.6), pose: 'idle', expr: t < BK ? 'tired' : t < BK + 0.6 ? 'dizzy' : 'sad', at: t < BK ? TRAY.position.clone() : S3(-8.2, 1.5, 2.5), react: [[BK, 'flinch', { k: 0.8 }], [BK + 0.7, 'slump', { dur: 3 }]] });
      const H = V().lerpVectors(front(you, 0.42, 0.3, -0.72), headW(you).add(V(0, 0.38, 0)).addScaledVector(rightOf(you.root), 0.42), sc);
      trayOn(H, { rz: -0.9 * sc, rx: 0.2 * sc });
      if (t > BK && t < BK + 0.35) spr('bonk', headW(you).add(V(0.1, 0.5, 0.2)), 0.3 * popK(t, BK, 0.12), { top: true });
      fx(you, { sweat: 0.6, bags: 0.8 }); mess(3, { crumbs: 9, flat: 0.9 });
      // the prop meals go, one by one; the bin fills; the stage clock races
      const n = Math.round(12 - 10 * sstep(25.2, 28.2, t)); ST.back.meals.forEach((m, i) => (m.visible = i < n));
      ST.back.fill.forEach((m, i) => { m.visible = i < 6 + Math.round(8 * sstep(25.2, 28.2, t)); });
      const hr = 8 + 11 * sstep(25.17, 27.9, t); ST.back.chr.rotation.z = -PI * 2 * (hr / 12); ST.back.cmn.rotation.z = -PI * 2 * hr;
      const W = walkPath(t, [[25.3, -5.3, -1.0], [27.0, -6.9, -0.6], [28.2, -8.2, -0.3]]); guy(propW, t, 'stage', null, null, { walk: W, expr: 'tired' }); holdBoth(propW, MJTRAY, { f: 0.4, dy: -0.72, w: 0.24 }); onTrayItems(MJTRAY, 0.9);
      guy(mua, t, 'stage', -5.0, -0.25, { yaw: -2.0, pose: 'idle', expr: 'neutral', at: headW(you), react: [[BK + 0.1, 'wince', { k: 0.6 }]] }); holdIn(mua, GTUBE, 1, { f: 0.35, dy: -0.55 });
      c.flicker(ST.back.work.bulb.material, 0.05, 7); c.key(you.head, TRAY); },
  };
  const onTrayItems = (T, s = 1) => FK.forEach((k, i) => { const f = FOOD[k]; f.visible = true; f.position.copy(T.localToWorld(V(-0.15 + 0.1 * i, 0.03, 0.05 * Math.sin(i * 2)))); f.quaternion.copy(T.quaternion); f.scale.setScalar(s); });
  // the monitors in the video village: our take (the actor with the tray; food on it 0..4)
  const monDraw = (food, i) => (c2, W, H) => { const g = c2.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#5a8a80'); g.addColorStop(1, '#2a3a38'); c2.fillStyle = g; c2.fillRect(0, 0, W, H); c2.fillStyle = '#efe4c8'; c2.fillRect(0, 0, W, H * 0.5);
    actorArt(c2, W * (i ? 0.62 : 0.58), H * 0.4, 30, { food }); c2.fillStyle = 'rgba(255,255,255,0.06)'; for (let y = 0; y < H; y += 4) c2.fillRect(0, y, W, 2); c2.font = `800 14px ${CH}`; c2.fillStyle = '#ff5050'; c2.textAlign = 'left'; c2.fillText(i ? 'B' : 'A', 10, 20); };

  // ================================================================ 28 - 45 s: how many takes; the DVD; the good take; 156
  // ---- ask (28.24): back on the mark, hours later: sweaty, the make-up artist leaves, you blow the lock off your face (≈29.85)
  // and square up with the tray (cuadra 30.40); behind, Mary Jane stretches and yawns, the extras watch
  const C_ask = (c) => { const u = sstep(28.24, 30.66, c.t); return { pos: S3(lerp(1.35, 0.85, u), lerp(1.5, 1.45, u), lerp(3.7, 2.95, u)), look: S3(lerp(-0.05, -0.2, u), 1.35, 0.35), fov: 40 }; };
  shots.ask = { set: 'caf', dof: 'auto', hand: 0.006, cam: cam(C_ask), focus: () => headW(you),
    act: (c) => { const t = c.t, CQ = c.mark('cuadra', 30.4), BL = 29.85;
      crew(t, 'hold');
      const blow = pulse(t, BL - 0.08, BL + 0.45, 0.12), up = sstep(CQ - 0.22, CQ + 0.04, t), dip = pulse(t, CQ - 0.42, CQ - 0.16, 0.1);
      youAt(t, { expr: t < CQ - 0.15 ? 'tired' : 'angry', mouth: blow > 0.3 ? 0.55 : 0, at: t < BL + 0.4 ? S3(0.35, 2.4, 1.4) : C_ask(c).pos, headPitch: -0.14 * blow + 0.05 * up, lean: 0.05 * up - 0.04 * dip, react: [[CQ, 'nod', { k: 0.4 }]] });
      YOUH.lock.rotation.set(-1.2 * blow, 0, 0.5 * blow); YOUH.lock.position.y = 0.33 + 0.09 * blow;
      if (t > BL && t < BL + 0.5) puff(t, headW(you).addScaledVector(fwd(you.root), 0.42).add(V(0, -0.15, 0)), BL, { n: 4, r: 0.08, s: 0.14, op: 0.45, dur: 0.45, up: 0.6 });
      trayOn(V().lerpVectors(front(you, 0.34, 0.3, -0.74), Hext(), up).add(V(0, -0.07 * dip, 0)), { rx: 0.15 * (1 - up), rz: -0.1 * (1 - up) });
      if (t > CQ && t < CQ + 0.3) spr('star', TRAY.position.clone().add(V(-0.25, 0.12, 0.2)), 0.2 * popK(t, CQ, 0.12), { top: true });
      // Mary Jane behind you: stretches, yawns
      guy(mj, t, 'stage', 1.35, -0.55, { yaw: -0.35, pose: t < 29.7 ? 'armsUp' : 'idle', expr: t < 29.7 ? 'tired' : 'neutral', mouth: pulse(t, 28.5, 29.5, 0.2) * 0.85, lean: -0.08 * pulse(t, 28.3, 29.7, 0.3), at: headW(you), react: [[30.0, 'nod', { k: 0.4 }]] });
      MJTRAY.visible = true; place(MJTRAY, S3(1.95, 0.8, -0.65), -0.4); onTrayItems(MJTRAY, 0.9);
      const W = walkPath(t, [[28.24, 1.2, 0.35], [29.8, 2.9, -0.3]]); guy(mua, t, 'stage', null, null, { walk: W, expr: 'neutral', at: headW(you) }); holdIn(mua, GTUBE, 1, { f: 0.35, dy: -0.55 });
      fx(you, { sweat: 0.75, bags: 0.7 }); mess(2, { crumbs: 4, flat: 0.4 }); ST.puddle.visible = false; c.flicker(ST.soda.pm, 0.08, 9); c.key(you.head, TRAY); },
  };
  // ---- ask2 (30.66): low angle against the HMIs: the superhero pose, the tray up like a shield (heroe 31.55)
  const C_ask2 = (c) => { const u = sstep(30.66, 32.21, c.t); return { pos: S3(lerp(0.55, 0.35, u), 0.3, lerp(3.0, 2.85, u)), look: S3(lerp(-0.7, -0.85, u), lerp(1.7, 1.75, u), 0.0), fov: 54, roll: lerp(0.05, 0.02, u) }; };
  shots.ask2 = { set: 'caf', dof: 'auto', hand: 0.004, cam: cam(C_ask2), focus: () => headW(you),
    act: (c) => { const t = c.t, HE = c.mark('heroe', 31.55);
      crew(t, 'hold', { x4x: 3.4, x4yaw: -2.6 });
      ST.hmi.forEach((L, i) => spr('glow', L.lens.getWorldPosition(V()), 2.2 + 0.15 * Math.sin(t * 7 + i), { add: true, col: '#fff0d0', op: 0.75 }));
      const k = sstep(30.8, HE - 0.05, t), an = pulse(t, 30.85, 31.3, 0.15);
      youAt(t, { expr: k > 0.5 ? 'smirk' : 'angry', pose: k > 0.6 ? 'hips' : 'idle', at: S3(1.2, 2.6, 3.2), headPitch: 0.12 * k, lean: -0.06 * k + 0.04 * an, roll: -0.03 * k, react: [[HE, 'nod', { k: 0.3 }]] });
      trayOn(V().lerpVectors(Hext(), front(you, 0.4, 0.5, 0.02), k).add(V(0, -0.08 * an, 0)), { rz: -0.4 * k, rx: 0.9 * k, off: lerp(0.24, 0.12, k) });
      sparkle(t, TRAY.position.clone().add(V(-0.1, 0.1, 0.15)), HE, { n: 8, r: 0.3, s: 0.16, dur: 0.6, add: true, top: true });
      if (t > HE && t < HE + 0.5) spr('glow', TRAY.position.clone().add(V(-0.1, 0.1, 0.15)), 0.45 * popK(t, HE, 0.1) * (1 - sstep(HE + 0.2, HE + 0.5, t)), { add: true, top: true, col: '#fff2c0' });
      for (const L of ST.hmi) c.flicker(L.lens.material, 0.06, 8);
      fx(you, { sweat: 0.5, bags: 0.6 }); mess(2, { crumbs: 4, flat: 0.4 }); ST.puddle.visible = false; c.key(you.head, TRAY); },
  };

  // ---- the DVD room (2002): the TV shows OUR take (the actor with the tray, the food landing)
  const tvDraw = (food, k = 0) => (c2, W, H) => { const g = c2.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#6a9a90'); g.addColorStop(1, '#2a3a38'); c2.fillStyle = g; c2.fillRect(0, 0, W, H); c2.fillStyle = '#efe4c8'; c2.fillRect(0, 0, W, H * 0.48);
    c2.fillStyle = '#5ab0a0'; c2.fillRect(0, H * 0.48, W, 10); actorArt(c2, W * 0.56, H * 0.42, 44, { food }); c2.fillStyle = 'rgba(255,255,255,0.05)'; for (let y = 0; y < H; y += 4) c2.fillRect(0, y, W, 2);
    c2.font = `800 20px ${CH}`; c2.fillStyle = 'rgba(255,255,255,0.8)'; c2.textAlign = 'left'; c2.fillText(`01:12:${String(14 + Math.floor(k)).padStart(2, '0')}`, 16, H - 16); c2.textAlign = 'right'; c2.fillText('▶ COMENTARIO', W - 16, H - 16); };
  const tvAt = (t) => { const f = t < 32.6 ? 2 : t < 33.0 ? 3 : 4; DV.tvD.draw('tv' + f + Math.floor(t), tvDraw(f, t - 32.2)); DV.tvL.intensity = 2.0 + 0.5 * Math.sin(t * 11) * Math.sin(t * 3.7); };
  // ---- nocgi! (32.21): lateral travelling: Mary Jane, on the sofa, a water bottle in her hand, points at the TV and laughs
  const C_nocgi = (c) => { const u = sstep(32.21, 33.99, c.t), p = smooth(sstep(32.75, 33.4, c.t)); return { pos: W3('dvd', lerp(1.55, 0.55, u), lerp(1.35, 1.25, u), lerp(1.95, 1.25, u)), look: V().lerpVectors(W3('dvd', 0.0, 1.05, -1.3), DV.tvScreen.getWorldPosition(V()).add(V(0.15, -0.2, 0)), p), fov: 44 }; };
  shots.nocgi = { set: 'dvd', dof: 'auto', hand: 0.006, cam: cam(C_nocgi), focus: () => (NOW < 33.1 ? headW(mj02) : DV.tvScreen.getWorldPosition(V())),
    act: (c) => { const t = c.t, TL = c.mark('tele', 32.22);
      tvAt(t);
      const pt = sstep(32.3, 32.55, t);
      guy(mj02, t, 'dvd', 0.1, -1.32, { yaw: -0.35, sit: 1, y: seatY(mj02, 0.56), pose: 'idle', expr: 'happy', mouth: 'babble', at: DV.tvScreen.getWorldPosition(V()), react: [[32.6, 'laugh', { dur: 0.8 }]] });
      if (pt > 0.02) { blend(mj02, -1, front(mj02, 0.5, 0.25, -0.15).lerp(DV.tvScreen.getWorldPosition(V()), 0.1), pt); armOf(mj02, -1).finger.visible = pt > 0.5; }
      reach(mj02, 1, front(mj02, 0.3, -0.24, -0.55), {}); BOT.visible = true; place(BOT, handOf(mj02, 1).add(V(0, -0.08, 0)), 0, { rz: 0.2 });
      DV.onAir.material.opacity = 0.35 + 0.25 * (0.5 + 0.5 * Math.sin(t * 6)); DV.vu.forEach((m, i) => (m.scale.y = 0.3 + 0.7 * Math.abs(Math.sin(t * (5 + i) + i))));
      c.key(mj02.head, DV.tvScreen); },
  };
  // ---- quote (33.99): a close slow orbit on Mary Jane (2002): «No es por ordenador... es todo Tobey» (globo 34.00)
  const C_quote = (c) => { const u = sstep(33.99, 36.39, c.t), a = lerp(0.75, 0.3, u), H = mj02.root.visible ? headW(mj02) : W3('dvd', 0.1, 1.22, -1.32); return { pos: H.clone().add(V(3.6 * Math.sin(a), lerp(0.05, 0.15, u), 3.6 * Math.cos(a))), look: H.clone().add(V(0.05, lerp(-0.22, -0.26, u), 0)), fov: 36 }; };
  shots.quote = { set: 'dvd', dof: 'auto', hand: 0.005, cam: cam(C_quote), focus: () => headW(mj02),
    act: (c) => { const t = c.t, GL = c.mark('globo', 34.0);
      tvAt(t);
      guy(mj02, t, 'dvd', 0.1, -1.32, { yaw: -0.35 + 0.75 * sstep(34.0, 34.6, t), sit: 1, y: seatY(mj02, 0.56), pose: 'idle', expr: 'happy', mouth: t > 33.99 && t < 36.15 ? 'voice' : 0, at: t < 35.2 ? (() => { const u = sstep(33.99, 36.39, t), a = lerp(0.75, 0.3, u); return W3('dvd', 0.1 + 3.6 * Math.sin(a), 1.3, -1.32 + 3.6 * Math.cos(a)); })() : DV.tvScreen.getWorldPosition(V()), react: [[34.6, 'nod', { k: 0.4 }], [35.3, 'shake', { k: 0.35 }], [35.85, 'point', { dur: 0.6 }], [36.15, 'laugh', { dur: 0.5 }]] });
      BOT.visible = true; reach(mj02, 1, front(mj02, 0.3, -0.24, -0.55), {}); place(BOT, handOf(mj02, 1).add(V(0, -0.08, 0)), 0, { rz: 0.2 });
      const pr = pulse(t, 35.15, 36.0, 0.15); if (pr > 0.02) { const a = armOf(mj02, -1); blend(mj02, -1, front(mj02, 0.5, 0.42, -0.25).lerp(DV.tvScreen.getWorldPosition(V()), 0.1), pr); a.finger.visible = pr > 0.5; }
      DV.onAir.material.opacity = 0.35 + 0.25 * (0.5 + 0.5 * Math.sin(t * 6));
      c.key(mj02.head); },
  };

  // ---- the good take (gold light): the food flies up from Mary Jane's tray when she slips (37.85) and comes down into its slots
  const ENC = [38.6, 39.4, 39.75, 40.0], L0 = S3(0.75, 1.05, 0.7);
  const take2 = (t) => { if (t < 37.85) return; FK.forEach((k, i) => { const pre = slotW(k).add(V(0.05 * Math.sin(i * 2), 0.9 + 0.4, 0)), u = (t - 37.85) / (0.3 + 0.05 * i);
      if (u < 1) { const p = L0.clone().lerp(pre, smooth(u)); p.y += 0.35 * Math.sin(PI * u); putFood(k, p, t * (3 + i)); speed(p, 2, 0.3, 0.4); } });
    if (t > 37.85 + 0.3) landing(t, ENC, { h: 0.9, d: 0.5, pre: true }); };
  const hmiHalf = (k) => ST.hmi.forEach((L, i) => L.lens.material.color.setRGB(1, lerp(0.96, 0.62, k), lerp(0.88, 0.32, k)).multiplyScalar(lerp(1, 0.55, k * (i ? 1 : 0.7))));
  // ---- win! (36.39): golden end-of-day light; the HMIs dim (hmi 36.40); one more take: Mary Jane slips (resbala2 37.60), you catch her;
  // the crew holds its breath, an electrician covers his eyes
  const MJW2 = [[36.39, 2.45, -1.75], [37.55, 0.72, 0.55]];
  const C_win = (c) => { const u = sstep(36.39, 38.58, c.t), k = smooth(u); return { pos: S3(lerp(1.55, 2.05, k), lerp(0.85, 3.3, k), lerp(4.5, 5.4, k)), look: S3(lerp(0.05, -0.05, k), lerp(1.2, 0.85, k), lerp(0.25, 0.15, k)), fov: 46 }; };
  shots.win = { set: 'gold', dof: 'auto', hand: 0.006, cam: cam(C_win), focus: () => headW(you),
    act: (c) => { const t = c.t, HM = c.mark('hmi', 36.4), RS = c.mark('resbala2', 37.6);
      hmiHalf(sstep(HM, HM + 0.25, t) - 0.25 * pulse(t, HM + 0.05, HM + 0.18, 0.04));
      crew(t, 'hold', { cover: RS - 0.1 });
      const dk = sstep(RS + 0.1, RS + 0.55, t);
      if (t < RS) { guy(mj, t, 'stage', null, null, { walk: walkPath(t, MJW2), expr: 'neutral', at: headW(you) }); holdBoth(mj, MJTRAY, { f: 0.4, dy: -0.72, w: 0.24 }); onTrayItems(MJTRAY, 0.9); }
      else { const wob2 = Math.sin((t - RS) * 26) * (1 - dk); mjDip(t, dk, { flail: wob2, expr: 'shock', mouth: 0.6, at: S3(0.2, 2.4, 0.8) });
        const a = t - RS - 0.2; if (a < 0) { holdBoth(mj, MJTRAY, { f: 0.4, dy: -0.72, w: 0.24 }); onTrayItems(MJTRAY, 0.9); } else place(MJTRAY, S3(0.9 + 0.3 * a, Math.max(0.03, 1.05 + 1.6 * a - 4 * a * a), 0.5), 1, { rx: a * 5 }); }
      youAt(t, { expr: t < RS ? 'neutral' : 'shock', at: headW(mj), lean: 0.06 * dk, roll: -0.12 * dk });
      trayOn(Hext()); if (t > RS) holdMJ(dk);
      take2(t);
      if (t > RS && t < RS + 0.3) spr('ups', headW(mj).add(V(0.2, 0.45, 0.1)), 0.3 * popK(t, RS, 0.12), { top: true });
      fx(you, { sweat: 0.4 }); mess(1, { crumbs: 2 }); ST.puddle.visible = true; for (const L of ST.lights) c.flicker(L.lens.material, 0.05, 6); c.key(you.head, mj.head, TRAY); },
  };
  // ---- win2 (38.58): slow motion, close on the tray: everything lands in its slot and nothing moves (encaja ×4); the camera pulls
  // back: you, frozen; the crew erupts (ovacion 40.95)
  const C_win2 = (c) => { const k = Math.pow(sstep(38.6, 41.24, c.t), 1.5), T = TRAY.position; return { pos: T.clone().add(V(lerp(0.12, 0.7, k), lerp(1.24, 0.95, k), lerp(1.08, 2.9, k))), look: T.clone().add(V(lerp(0.07, 0.56, k), lerp(-0.02, 0.22, k), lerp(0.03, -0.1, k))), fov: lerp(47, 49, k) }; };
  shots.win2 = { set: 'gold', dof: 'auto', hand: 0.003, cam: cam(C_win2), focus: () => (NOW < 40.3 ? TRAY.position : headW(you)),
    act: (c) => { const t = c.t, OV = c.mark('ovacion', 40.95); ENC.forEach((x) => c.mark('encaja', x));
      hmiHalf(1);
      crew(t, t < OV ? 'hold' : 'cheer', { t0: OV });
      mjDip(t, 1, { x: MJD.x - 0.07, expr: t < OV ? 'shock' : 'happy', mouth: t < OV ? 0.3 : 0.6, at: t < 40.2 ? S3(-0.9, 1.2, 1.0) : headW(you) });
      youAt(t, { expr: t < 40.75 ? 'shock' : 'happy', mouth: t > OV ? 0.5 : 0, at: t < 39.95 ? S3(-0.9, 1.5, 1.0) : S3(-0.3, 1.95, 3.6), blink: t < 40.7 ? false : undefined, lean: 0.06, roll: -0.12, react: [[40.75, 'laugh', { dur: 0.5 }]] });
      trayOn(Hext()); holdMJ(1);
      take2(t);
      fx(you, { sweat: 0.4 }); mess(1, { crumbs: 2 }); ST.puddle.visible = true; for (const L of ST.lights) c.flicker(L.lens.material, 0.05, 6); c.key(TRAY, you.head); },
  };

  // ---- count! (41.24): the video village: the VFX supervisor, arms crossed before the monitor, takes his glasses off and raises
  // his fist (pulgar 42.02); the director runs in and hugs him
  const C_count = (c) => { const u = sstep(41.24, 43.5, c.t), k = 1 - Math.pow(1 - u, 2.2), a = lerp(4.35, 4.0, k), C = S3(5.75, 0, 3.05);
    return { pos: C.clone().add(V(3.2 * Math.sin(a), lerp(1.9, 1.6, k), 3.2 * Math.cos(a))), look: headW(vfx).add(V(0.1, -0.25, 0.1)), fov: 42 }; };
  shots.count = { set: 'goldv', dof: 'auto', hand: 0.007, cam: cam(C_count), focus: () => headW(vfx),
    act: (c) => { const t = c.t, PU = c.mark('pulgar', 42.02);
      hmiHalf(1); crew(t, 'cheer', { t0: 40.95 }); ST.vback.visible = true; ST.flags[0].visible = false; ST.lights[1].s.visible = false;
      MON.forEach((m, i) => m.draw('w' + i, monDraw(4, i)));
      const off = sstep(PU - 0.25, PU, t), down = sstep(PU + 0.05, PU + 0.4, t);
      guy(vfx, t, 'stage', 5.75, 2.85, { yaw: -PI / 2 - 0.15, pose: 'idle', expr: t < PU ? 'neutral' : 'happy', mouth: t > PU ? 0.4 : 0, at: t < PU + 0.3 ? S3(4.9, 1.15, 3.0) : C_count(c).pos, react: [[PU + 0.15, 'fist', { dur: 1.3 }]] });
      crossArms(vfx, 1 - sstep(PU - 0.45, PU - 0.25, t));
      if (t > PU - 0.45) { const fc = front(vfx, 0.3, 0.12, -0.05), lo = front(vfx, 0.42, 0.28, -0.62); reach(vfx, -1, t < PU ? V().lerpVectors(front(vfx, 0.42, 0.28, -0.62), fc, sstep(PU - 0.45, PU - 0.2, t)) : V().lerpVectors(fc, lo, down), { toFace: true });
        if (t > PU - 0.05) { place(GLS, handOf(vfx, -1).add(V(0, 0.03, 0)), vfx.root.rotation.y, { rx: -0.3 }); } }
      fx(vfx, { noRect: t > PU - 0.05 });
      const W = walkPath(t, [[42.05, 6.5, 5.9], [42.75, 6.05, 3.4]], { run: true }), hug = sstep(42.65, 42.95, t);
      guy(dir, t, 'stage', null, null, { walk: W, expr: 'happy', mouth: 0.6, at: headW(vfx), react: [[42.2, 'cheer', { dur: 0.5 }]] });
      if (hug > 0) { const b = vfx.torso.localToWorld(V(0, 0.42, 0)); blend(dir, -1, b.clone().add(V(-0.1, 0.05, -0.3)), hug); blend(dir, 1, b.clone().add(V(0.15, 0.05, 0.3)), hug); }
      guy(script, t, 'stage', 7.0, 3.95, { yaw: -2.0, pose: 'cheer', expr: 'happy', mouth: 0.5, at: headW(vfx), react: [[41.3, 'clap', { dur: 2 }]] });
      c.key(vfx.head); },
  };
  // ---- count2 (43.51): pushing in between the cheering crew; the clapper loader thrusts the slate at the lens: its numbers spin like a
  // slot machine and stop on 156 (tragaperras 43.52, ding156 44.75); he whips it away: behind, you flop onto your back, the tray on your chest (tumba 45.05)
  const C_count2 = (c) => { const k = smooth(sstep(43.51, 44.75, c.t)), d = smooth(sstep(44.8, 45.2, c.t));
    return { pos: S3(lerp(0.45, 0.2, k) - 0.25 * d, lerp(1.55, 1.75, k) + 0.4 * d, lerp(5.6, 4.15, k) - 0.9 * d), look: V().lerpVectors(S3(-0.25, 1.15, 0.3), S3(-0.35, 0.35, -0.3), d), fov: 40 }; };
  const SLIN = S3(0.12, 1.45, 3.05), SLOUT = S3(0.75, 0.95, 2.55);
  shots.count2 = { set: 'gold', dof: 'auto', hand: 0.006, cam: cam(C_count2), focus: () => (NOW < 44.85 ? SLATE.position : headW(you)),
    act: (c) => { const t = c.t, SP = c.mark('tragaperras', 43.52), DG = c.mark('ding156', 44.75), TB = c.mark('tumba', 45.05);
      hmiHalf(1); crew(t, 'cheer', { t0: 40.95, slate: false, acX: 0.75, acZ: 2.85, acYaw: -PI / 2 + 0.35, acPose: 'hold', dolly: 1.5 });
      const ins = sstep(43.45, 43.68, t) * (1 - sstep(44.86, 45.02, t)), P = V().lerpVectors(SLOUT, SLIN, ins);
      place(SLATE, P, 0.15 * ins - 0.6 * (1 - ins), { rz: 0.08 * Math.sin(t * 3) * ins + 0.5 * (1 - ins) });
      SLATE.userData.stick.rotation.z = 0.45 * (1 - sstep(DG - 0.08, DG, t)); SLATE.updateMatrixWorld(true);
      reach(ac, -1, SLATE.localToWorld(V(0.17, -0.12, -0.03)), {}); reach(ac, 1, SLATE.localToWorld(V(-0.17, -0.12, -0.03)), {});
      const sp = sstep(SP, DG, t); CLAPD.draw('s' + Math.round(sp * 60), slateDraw(156, { spin: sp, hour: '19:00' }));
      if (t > DG && t < DG + 0.35) spr('ding', SLATE.position.clone().add(V(0.22, 0.25, 0.1)), 0.2 * popK(t, DG, 0.12), { top: true });
      sparkle(t, SLATE.position.clone().add(V(0, 0.05, 0.1)), DG, { n: 10, r: 0.3, s: 0.1, dur: 0.5, add: true, top: true });
      for (const [ch, x, z, yaw] of [[propW, -0.75, 3.7, PI - 0.3], [mua, 1.35, 3.95, PI + 0.4]]) guy(ch, t, 'stage', x, z, { yaw, pose: 'cheer', expr: 'happy', mouth: 0.5, at: S3(-0.3, 1.2, 0.5), react: [[43.6 + 0.2 * hash(ch.seed, 1), 'cheer', { dur: 3 }]] });
      // you flop onto your back, the tray on your chest
      const fl = sstep(44.8, TB, t);
      youAt(t, { x: -0.35, z: 0.45, expr: fl > 0.5 ? 'happy' : 'tired', mouth: fl > 0.5 ? 0.4 : 0, at: S3(-0.35, 3.0, -0.3) });
      you.root.rotation.order = 'XYZ'; you.root.rotation.x = -PI / 2 * fl * 0.97; you.root.position.y += 0.24 * fl;
      const chest = you.torso.localToWorld(V(0, 0.5, 0.45)); trayOn(V().lerpVectors(Hext(), chest, fl));
      if (t > TB && t < TB + 0.4) puff(t, S3(-0.35, 0.05, -0.2), TB, { n: 6, r: 0.4, s: 0.3, op: 0.35, dur: 0.4 });
      fx(you, { sweat: 0.5, bags: 0.6 }); mess(1, { crumbs: 2 }); c.key(t < 44.9 ? SLATE : you.head); },
  };

  // ================================================================ 45 - 57.5 s: the studio wants to cut it; 16 hours; the record
  const L3w = (x, y, z) => W3('lift', x, y, z);
  const scisAt = (open) => SCIS.userData.blades.slice(0, 2).forEach((b, i) => (b.rotation.z = (i ? -1 : 1) * lerp(0.03, 0.5, open)));
  const liftLife = (c, t) => { LF.plant.forEach((l, i) => (l.rotation.z = 0.5 * Math.sin(i) + 0.06 * Math.sin(t * 1.7 + i))); c.flicker(LF.ceilL.material, 0.03, 5); };
  // ---- lift! (45.262): the studio executive in the lift, the can «COMEDOR» under his arm and a pair of giant scissors; the floor
  // needle climbs (ascensor 45.30); he opens and shuts the scissors (tijeras 46.90, 47.50)
  const C_lift = (c) => { const u = sstep(45.26, 47.78, c.t); return { pos: L3w(lerp(-0.45, -0.25, u), lerp(1.5, 1.45, u), lerp(1.65, 1.5, u)), look: L3w(lerp(0.12, 0.18, u), lerp(1.28, 1.24, u), -0.9), fov: 54, roll: 0.02 * Math.sin(c.t * 0.9) }; };
  shots.lift = { set: 'lift', dof: 'auto', hand: 0.004, cap: 0.85, cam: cam(C_lift), focus: () => headW(exec),
    act: (c) => { const t = c.t, AS = c.mark('ascensor', 45.3), T1 = c.mark('tijeras', 46.9), T2 = c.mark('tijeras', 47.5);
      LF.dial2.nd.rotation.z = lerp(1.2, -0.85, sstep(AS, AS + 1.6, t)); LF.dial.nd.rotation.z = LF.dial2.nd.rotation.z;
      guy(exec, t, 'lift', 0.15, -1.1, { yaw: 0.05, pose: 'idle', expr: t < 46.5 ? 'smirk' : 'angry', mouth: t > 46.6 && t < 47.0 ? 0.3 : 0, at: t < 46.2 ? L3w(0.2, 2.4, -1.75) : t < 46.6 ? CAN.position : C_lift(c).pos, react: [[46.3, 'nod', { k: 0.3 }], [T1 - 0.05, 'nod', { k: 0.5 }]] });
      holdIn(exec, CAN, 1, { f: 0.3, dy: -0.75, r: 0.32, rx: -0.2, yaw: 0.3 });
      const lift2 = pulse(t, 46.55, 47.75, 0.2), cut = Math.max(pulse(t, T1 - 0.12, T1 + 0.1, 0.06), pulse(t, T2 - 0.12, T2 + 0.1, 0.06));
      holdIn(exec, SCIS, -1, { f: 0.38 + 0.08 * lift2, dy: lerp(-0.7, -0.35, lift2), r: 0.38, rz: -0.3 - 0.9 * lift2, toFace: true }); scisAt(1 - cut);
      if (t > T1 && t < T1 + 0.25) spr('excl', SCIS.position.clone().add(V(-0.15, 0.3, 0.1)), 0.18 * popK(t, T1, 0.1), { top: true });
      if (t > AS && t < AS + 0.35) spr('ding', L3w(0.25, 2.55, -1.6), 0.18 * popK(t, AS, 0.12), { top: true });
      liftLife(c, t); c.key(exec.head, SCIS, CAN); },
  };
  // ---- lift2 (47.775): from the side of the car, his face, then a pan to the doors: they open (puertas 47.80): down the corridor
  // the director runs in with the slate «156» and the stage clock and jumps into the lift (entra 49.00)
  // (inside the car, facing the doors: no pan across the bare wall) the doors part on the corridor and the director runs at us; we
  // slide across the car and back off
  const C_lift2 = (c) => { const u = sstep(47.78, 49.17, c.t); return { pos: L3w(lerp(-0.42, 0.38, u), lerp(1.5, 1.44, u), lerp(-0.3, -0.6, u)), look: L3w(lerp(-0.12, 0.2, u), lerp(1.45, 1.38, u), HD + 1.2), fov: 54 }; };
  const DRW = [[47.95, 0.2, HD + 3.4], [48.85, 0.1, HD + 0.6], [49.17, 0.15, HD - 0.75]];
  shots.lift2 = { set: 'lift', dof: 'auto', hand: 0.006, cam: cam(C_lift2), focus: () => (NOW < 48.2 ? headW(exec) : headW(dir)),
    act: (c) => { const t = c.t, PU = c.mark('puertas', 47.8), EN = c.mark('entra', 49.0);
      const op = sstep(PU, PU + 0.45, t); LF.doors.forEach((d, i) => (d.position.x = (i ? 1 : -1) * (0.5 + 0.95 * op)));
      LF.dial2.nd.rotation.z = -0.85; LF.dial.nd.rotation.z = -0.85;
      guy(exec, t, 'lift', 0.15, -1.1, { yaw: 0.05, pose: 'idle', expr: t < 48.4 ? 'smirk' : 'shock', at: t < 48.0 ? L3w(-1.2, 1.5, 0) : headW(dir), react: [[48.45, 'take', { k: 0.6 }]] });
      holdIn(exec, CAN, 1, { f: 0.3, dy: -0.75, r: 0.32, rx: -0.2, yaw: 0.3 }); holdIn(exec, SCIS, -1, { f: 0.42, dy: -0.4, r: 0.38, rz: -1.1, toFace: true }); scisAt(0.8);
      const W = walkPath(t, DRW, { run: true }), jump = pulse(t, EN - 0.25, EN + 0.1, 0.12);
      guy(dir, t, 'lift', null, null, { walk: W, y: 0.25 * jump, expr: 'angry', mouth: 0.5, at: headW(exec) });
      holdIn(dir, SLATE, 1, { f: 0.4, dy: -0.4, r: 0.3, toFace: true }); SLATE.userData.stick.rotation.z = 0; CLAPD.draw('156', slateDraw(156, { hour: '19:00' }));
      holdIn(dir, CLK16, -1, { f: 0.38, dy: -0.75, r: 0.32 });
      { const n = fwd(dir.root).multiplyScalar(0.07); SLATE.position.add(n).add(V(0, 0.14, 0)); CLK16.position.add(n).add(V(0, 0.1, 0)); }
      liftLife(c, t); c.flicker(LF.ficus[0].material, 0.04, 3); c.key(t < 48.2 ? exec.head : dir.head); },
  };
  // ---- lift3 (49.175): low, handheld, from the side: the director plants the clock «16 HORAS» in front of him (reloj16 50.30);
  // the executive gulps and hides the scissors behind his back (gulp 51.55)
  const C_lift3 = (c) => { const u = sstep(49.17, 51.75, c.t); return { pos: L3w(lerp(-3.7, -3.45, u), lerp(1.75, 1.7, u), -0.17), look: L3w(0.1, lerp(1.18, 1.22, u), -0.17), fov: 50, roll: -0.03 }; };
  shots.lift3 = { set: 'lift', dof: 'auto', hand: 0.012, cam: cam(C_lift3), focus: () => (NOW < 50.9 ? headW(dir) : headW(exec)),
    act: (c) => { const t = c.t, R16 = c.mark('reloj16', 50.3), GU = c.mark('gulp', 51.55);
      LF.wl.visible = false; LF.doors.forEach((d, i) => (d.position.x = (i ? 1 : -1) * 1.45)); LF.dial2.nd.rotation.z = -0.85;
      const show = sstep(R16 - 0.3, R16, t), hide = sstep(GU - 0.2, GU + 0.15, t);
      guy(dir, t, 'lift', 0.2, 0.45, { yaw: -PI + 1.0, pose: 'idle', expr: 'angry', mouth: t > 49.3 && t < 51.5 ? 'voice' : 0, at: C_lift3(c).pos, lean: 0.08 * show, react: [[R16, 'nod', { k: 0.5 }]] });
      holdIn(dir, SLATE, 1, { f: 0.36, dy: -0.75, r: 0.3, rx: 0.3 }); CLAPD.draw('156', slateDraw(156, { hour: '19:00' }));
      { const cp = L3w(-0.45, lerp(0.95, 1.2, show), lerp(0.1, -0.15, show)); place(CLK16, cp, -PI / 2, { s: lerp(1, 1.35, show) }); reach(dir, -1, cp.clone().add(V(0.05, -0.2, 0.12)), {}); }
      guy(exec, t, 'lift', 0.15, -0.8, { yaw: -0.62, pose: 'idle', expr: t < R16 ? 'shock' : t < GU ? 'sad' : 'shock', at: (t < R16 + 0.1 ? headW(dir) : CLK16.position.clone()).add(V(-0.7, 0, 0)), lean: -0.08 * show, react: [[GU, 'flinch', { k: 0.7 }]] });
      holdIn(exec, CAN, 1, { f: 0.3, dy: -0.75, r: 0.32, rx: -0.2, yaw: 0.3 });
      const back = exec.torso.localToWorld(V(0.32, 0.3, -0.35)); const hp = front(exec, 0.42, 0.38, -0.4); reach(exec, -1, V().lerpVectors(hp, back, hide), { pole: [-1, -0.3, -0.6] });
      place(SCIS, handOf(exec, -1), exec.root.rotation.y, { rz: lerp(-2.0, -2.6, hide), rx: 0.3 * hide }); scisAt(0.3);
      if (t > GU && t < GU + 0.45) spr('gulp', headW(exec).add(V(0.35, -0.1, 0.25)), 0.22 * popK(t, GU, 0.12), { top: true });
      fx(exec, { sweat: sstep(R16, R16 + 0.6, t) * 0.8 });
      liftLife(c, t); c.key(exec.head, dir.head, CLK16); },
  };

  // ---- the press (May 2002): the web runs, the rollers turn, sparks under the sodium lamps
  const P3 = (x, y, z) => W3('press', x, y, z);
  const pressLife = (c, t, k = 1) => { PR.bands.forEach((m) => (m.material.map.offset.x = m.userData.dir * t * 1.6 * k)); PR.web.forEach((m) => (m.material.map.offset.x = -t * 1.2 * k)); PR.rollers.forEach((r, i) => (r.rotation.y = t * 7 * k * (i % 2 ? 1 : -1)));
    PR.lamps.forEach((L, i) => { L.group.rotation.z = 0.02 * Math.sin(t * 1.3 + i); }); for (let i = 0; i < 3; i++) { const a = (t * 1.7 + i * 0.37) % 1; spr('spark', P3(-3 + i * 2.7, 2.45 - 0.6 * a, -0.7 + 0.4 * a), 0.07 * (1 - a), { add: true, col: '#ffc060' }); }
    PR.clkH.rotation.z = -PI * 2 * (5.2 / 12) - t * 0.05; };
  const presser = (ch, t, x, z, yaw, o = {}) => guy(ch, t, 'press', x, z, { yaw, pose: o.pose || 'idle', expr: o.expr || 'neutral', mouth: o.mouth ?? 0, at: o.at, react: o.react, headRoll: o.headRoll });
  // ---- press! (51.752): travelling along the press: the web runs with «¡RÉCORD!» over and over; a cut sheet flies past the lens (arrasa 53.30)
  const C_press = (c) => { const u = sstep(51.75, 54.74, c.t); return { pos: P3(lerp(-1.5, 3.9, u), lerp(1.75, 1.95, u), lerp(3.6, 3.4, u)), look: P3(lerp(-2.6, 2.8, u), lerp(1.85, 1.7, u), -1.0), fov: 50 }; };
  shots.press = { set: 'press', dof: 'auto', hand: 0.006, cam: cam(C_press), focus: () => P3(lerp(-2.6, 2.8, sstep(51.75, 54.74, NOW)), 1.8, -0.95),
    act: (c) => { const t = c.t, RO = c.mark('rotativa', 51.78), AR = c.mark('arrasa', 53.3);
      pressLife(c, t, sstep(RO - 0.3, RO + 0.4, t) * 1.4 + 0.2);
      // an operator strides along the press walkway with us, beaming, and points at «¡RÉCORD!»
      { const W = walkPath(t, Array.from({ length: 9 }, (_, i) => { const tt = 51.75 + i * (2.99 / 8); return [tt, lerp(-2.6, 2.8, sstep(51.75, 54.74, tt)) - 0.15, 0.45]; }));
        guy(pr1, t, 'press', null, null, { walk: W, y: 0.64, expr: 'happy', mouth: t > 53.25 ? 0.6 : 0.25, at: C_press(c).pos.clone().add(V(0, -0.2, 0)), headRoll: 0.05 * Math.sin(t * 3), react: [[53.35, 'point', { dur: 0.9 }]] }); }
      PR.posts[1].visible = false; PR.stacks.forEach((g, i) => g.position.set(i === 2 ? 50 : -3.0 + i * 1.5 + (t - 54.74) * 0.35, 0.94, 0));
      if (t > AR - 0.2 && t < AR + 0.35) { const a = (t - AR + 0.2) / 0.55, p = C_press(c).pos.clone().add(V(lerp(-1.2, 1.2, a), 0.1 - 0.2 * a, -0.9)); place(PAPER, p, 0.2, { rz: a * 5, rx: -0.3, s: 2.4 }); }
      c.key(PR.bands[0]); },
  };
  // ---- press2 (54.74): crane down onto the conveyor: a strapped stack drops (pila 55.36); the front page: our drawing, «114,8 MILLONES»; an operator whistles
  const C_press2 = (c) => { const u = smooth(sstep(54.74, 56.04, c.t)); return { pos: P3(1.15 + 0.35 * (c.t - 54.74), lerp(3.4, 2.75, u), lerp(3.3, 2.65, u)), look: P3(1.0 + 0.35 * (c.t - 54.74), lerp(1.3, 1.15, u), lerp(1.55, 1.6, u)), fov: 44 }; };
  shots.press2 = { set: 'press', dof: 'auto', hand: 0.004, cam: cam(C_press2), focus: () => P3(1.0, 1.27, 1.6),
    act: (c) => { const t = c.t, PI2 = c.mark('pila', 55.36);
      pressLife(c, t, 1.6); PR.pageD.draw('front', frontDraw);
      PR.stacks.forEach((g, i) => { const x = -3.0 + i * 1.5 + (t - 54.74) * 0.35, drop = i === 2 ? 1 - sstep(PI2 - 0.25, PI2, t) : 0; g.position.set(x - 1.0 + 1.0, 0.94 + 0.6 * drop * drop, 0); g.rotation.y = 0.05 * Math.sin(i * 3); });
      if (t > PI2 && t < PI2 + 0.4) puff(t, P3(PR.stacks[2].position.x + 1.0, 1.0, 1.6), PI2, { n: 6, r: 0.4, s: 0.25, op: 0.3, dur: 0.4 });
      presser(pr2, t, 2.55, 2.55, -2.3, { expr: 'happy', mouth: 0.25, at: P3(1.0, 1.3, 1.6), react: [[55.7, 'nod', { k: 0.4 }]] });
      for (let i = 0; i < 2; i++) { const a = ((t - 55.5) * 1.3 + i * 0.5) % 1; if (t > 55.5) spr('note', headW(pr2).add(V(0.25 + 0.2 * a, 0.2 + 0.4 * a, 0.2)), 0.14 * (1 - a), { top: true }); }
      presser(pr1, t, -0.6, 2.6, 2.5, { pose: 'hold', at: P3(-0.2, 1.2, 1.6) });
      c.key(PR.stacks[2]); },
  };
  // ---- press3 (56.04): slow orbit in front of the operators: the paper goes from hand to hand; the next one tosses his mug and his
  // sandwich and the last one catches them on the folded paper, like the tray (atrapa 57.25)
  const C_press3 = (c) => { const u = sstep(56.04, 57.48, c.t), a = lerp(-0.3, 0.12, u), C = P3(1.0, 1.35, 2.15); return { pos: C.clone().add(V(3.9 * Math.sin(a), lerp(0.3, 0.2, u), 3.9 * Math.cos(a))), look: C.clone().add(V(0.15, 0.0, 0)), fov: 48 }; };
  shots.press3 = { set: 'press', dof: 'auto', hand: 0.006, cam: cam(C_press3), focus: () => headW(pr3),
    act: (c) => { const t = c.t, AT = c.mark('atrapa', 57.25), TS = 56.72;
      pressLife(c, t, 1.6); PR.pageD.draw('front', frontDraw);
      PR.stacks.forEach((g, i) => { g.position.set(-3.0 + i * 1.5 + (t - 54.74) * 0.35, 0.94, 0); });
      presser(pr1, t, -0.75, 2.0, 0.7, { expr: 'happy', mouth: 0.3, at: headW(pr2) });
      presser(pr2, t, 0.4, 2.3, 0.55, { expr: 'happy', mouth: t > TS ? 0.5 : 0, at: t < TS ? PAPER.position : headW(pr3), react: [[TS - 0.1, 'nod', { k: 0.4 }]] });
      presser(pr3, t, 1.6, 2.15, -0.45, { expr: t < AT ? 'shock' : 'happy', mouth: t > AT ? 0.45 : 0.2, at: t < AT ? MUG.position : C_press3(c).pos, react: [[AT + 0.05, 'nod', { k: 0.5 }]] });
      // the paper: from pr2 to pr3 (56.04-56.55), then pr3 holds it flat on one hand, like the tray
      const pass = sstep(56.05, 56.55, t), P0 = front(pr2, 0.45, -0.3, -0.6), P1 = front(pr3, 0.46, 0.32, -0.62);
      const H = pass < 1 ? V().lerpVectors(P0, P1, pass).add(V(0, 0.12 * Math.sin(PI * pass), 0)) : P1.clone().add(V(0, 0.02 * Math.sin(t * 9) * (1 - sstep(AT, AT + 0.3, t)), 0));
      if (pass < 1) reach(pr2, 1, P0, {});
      reach(pr3, -1, H.clone().add(V(0, -0.07, 0)), {}); place(PAPER, H, pr3.root.rotation.y, { rx: -PI / 2 + (1 - pass) * 0.9 });
      // pr2 tosses the mug (lands AT-0.12) and the sandwich (lands AT)
      const toss = (t0, t1, off, h) => { const u = clamp01((t - t0) / (t1 - t0)), A = front(pr2, 0.42, -0.25, -0.5), B = H.clone().add(off); const p = A.lerp(B, u); p.y += h * Math.sin(PI * u); return p; };
      const mp = t < TS ? front(pr2, 0.42, -0.25, -0.5) : toss(TS, AT - 0.12, V(0.07, 0.065, 0.03), 0.7), sp = t < TS + 0.1 ? front(pr2, 0.4, -0.35, -0.55) : toss(TS + 0.1, AT, V(-0.08, 0.05, -0.04), 0.9);
      if (t >= TS && t < TS + 0.1) reach(pr2, 1, front(pr2, 0.5, -0.3, -0.3), {});
      place(MUG, mp, t < AT - 0.12 ? t * 6 : 0.3); place(SANDP, sp, t < AT ? t * 5 : 0.6);
      if (t > AT && t < AT + 0.3) spr('tac', H.clone().add(V(0.12, 0.32, 0.1)), 0.18 * popK(t, AT, 0.12), { top: true });
      if (t > TS && t < AT) { speed(mp, 2, 0.25, 0.35); }
      c.key(PAPER, pr3.head); },
  };

  // ================================================================ 57.5 - 66.3 s: the spider's casting; painted by hand; the loop
  const B3 = (x, y, z) => W3('lab', x, y, z);
  const labLife = (c, t) => { c.flicker(LB.desk.bulb.material, 0.03, 4); };
  // the candidates in their terrariums, grooming (a leg up, rubbing the head)
  const groom = (t, k0 = 0) => { [2, 5, 6, 9, 10].forEach((ti, i) => { const T = LB.terr[ti]; T.updateMatrixWorld(true); const p = T.localToWorld(V(-0.1 + 0.12 * Math.sin(t * 0.7 + i), 0.065, 0.02));
      spiderAt(CAND[i], t, p, 0.4 * Math.sin(t * 0.9 + i * 2), { s: 1.6, wave: 0.6 + 0.4 * Math.sin(t * 5 + i), bob: 1.5, look: [Math.sin(t + i), 0] }); }); };
  // ---- end! (57.478): along the shelves of terrariums (the candidates groom, as for a casting); the director, behind the table,
  // brings a magnifier to a jar with a spider (lupa 57.70)
  const C_end = (c) => { const u = smooth(sstep(58.0, 59.0, c.t)); return { pos: B3(lerp(0.32, 0.38, u), lerp(1.0, 1.15, u), lerp(1.15, 1.75, u)), look: B3(0.1, lerp(1.0, 1.1, u), lerp(-0.25, -0.6, u)), fov: lerp(44, 46, u) }; };
  shots.end = { set: 'lab', dof: 'auto', hand: 0.006, cam: cam(C_end), focus: () => (NOW < 58.3 ? JAR.position : headW(dir)),
    act: (c) => { const t = c.t, LU = c.mark('lupa', 57.7);
      groom(t);
      const lk = sstep(LU - 0.15, LU + 0.2, t);
      guy(dir, t, 'lab', 0.1, -1.0, { yaw: 0.1, pose: 'idle', expr: t < LU ? 'neutral' : 'happy', mouth: 0, at: JAR.position, lean: 0.12 * lk, headPitch: 0.15 * lk });
      place(JAR, B3(0.08, 0.775, -0.25), 0.3); spiderAt(HERO, t, JAR.localToWorld(V(0, 0.01, 0)), 0.2 + 0.3 * Math.sin(t * 2), { s: 1.4, wave: 0.5 + 0.5 * Math.sin(t * 6), look: [0, 0.5] });
      const L = V().lerpVectors(front(dir, 0.42, 0.3, -0.7), JAR.position.clone().add(V(0.0, 0.32, 0.12)), lk); place(LOUPE, L, dir.root.rotation.y, { rx: -0.35 * lk }); reach(dir, -1, L.clone().add(V(0, -0.12, 0)), {});
      reach(dir, 1, JAR.position.clone().add(V(-0.12, 0.08, 0)), {});
      LB.lens.visible = false;
      labLife(c, t); c.key(dir.head, JAR); },
  };
  // ---- end2 (59.125): the spider olympics on the table: a gloved hand blows the whistle (silbato 59.12); the brown one runs the
  // course: hoops (aro 60.10), the pencil beam, the rubber trampoline (aro 61.0); the others fail
  const C_end2 = (c) => { const x = kf(c.t, [[59.12, -0.78], [60.1, -0.36], [60.55, 0.12], [61.0, 0.62], [61.92, 0.85]]); return { pos: B3(x, 1.6, 1.15), look: B3(x, 0.8, lerp(0.18, 0.02, sstep(60.6, 61.1, c.t))), fov: 42 }; };
  const HP = [[59.2, -0.95, 0.12], [59.7, -0.72, 0.18], [60.1, -0.36, 0.08], [60.4, -0.05, 0.28], [60.55, 0.15, 0.35], [60.95, 0.55, 0.35], [61.0, 0.75, 0.05], [61.6, 0.75, 0.05], [61.92, 0.95, 0.3]];
  shots.end2 = { set: 'lab', dof: 'auto', dofScale: 0.3, hand: 0.004, cam: cam(C_end2), focus: () => HERO.position,
    act: (c) => { const t = c.t, SI = c.mark('silbato', 59.12), A1 = c.mark('aro', 60.1), A2 = c.mark('aro', 61.0); LB.lens.visible = false;
      // the hero's run
      const p = kv(t, HP.map(([tt, x, z]) => [tt, [x, 0.0, z]])), q = kv(t + 0.05, HP.map(([tt, x, z]) => [tt, [x, 0.0, z]])), d = q.clone().sub(p), yaw = d.lengthSq() > 1e-8 ? Math.atan2(d.x, d.z) : PI / 2;
      let y = 0.775; const hop = (t0, t1, h) => { if (t > t0 && t < t1) y += h * Math.sin(PI * (t - t0) / (t1 - t0)); }; hop(59.95, 60.25, 0.12); hop(60.4, 60.55, 0.06); if (t > 60.55 && t < 60.95) y = 0.84; if (t > 61.0) { const a = ((t - 61.0) % 0.5) / 0.5; y = 0.81 + 0.22 * Math.sin(PI * a); }
      spiderAt(HERO, t, B3(p.x, y, p.z), yaw, { s: 1.5, walk: t > 59.25 && !(t > 61.0 && t < 61.6) ? 1 : 0, tuck: y > 0.86 ? 1 : 0, look: [0, 0.3] });
      LB.hoops.forEach((h, i) => (h.rotation.z = (i === 1 ? 0.15 * Math.sin(t * 9) * pulse(t, A1, A1 + 0.5, 0.1) : 0))); LB.tramp.userData.skin.position.y = 0.033 - 0.012 * Math.max(0, Math.sin(PI * (((t - 61.0) % 0.5) / 0.5) + PI));
      // the others: one stuck in a hoop, one fallen off the beam, one spinning
      spiderAt(CAND[0], t, B3(-0.65, 0.84, 0.2), 0.3, { s: 1.4, walk: 1.5, look: [1, 0] }); CAND[0].rotation.z = 0.5;
      spiderAt(CAND[1], t, B3(0.42, 0.78, 0.48), PI * 0.9, { s: 1.4, look: [0, -1] }); CAND[1].rotation.z = PI * sstep(60.7, 61.0, t);
      spiderAt(CAND[2], t, B3(-0.2, 0.78, -0.15), t * 6, { s: 1.4, walk: 0.5 });
      spiderAt(CAND[3], t, B3(0.15, 0.78, -0.2), -0.4, { s: 1.4, wave: 0.8 + 0.2 * Math.sin(t * 8), look: [0, 1] });
      // the gloved hands: the whistle (and a referee flag)
      const wh = pulse(t, SI - 0.15, SI + 0.6, 0.12); LB.handR.visible = true; LB.handR.position.set(-0.42, 0.98 + 0.05 * wh, 0.6); LB.handR.rotation.set(-0.6, 0.3, 0.2);
      LB.whistle.position.copy(LB.handR.position).add(V(0.03, 0.05, 0.06)); const WHW = LB.whistle.position.clone().add(O.lab); LB.whistle.rotation.set(0, 0.4, 0);
      if (t > SI && t < SI + 0.6) for (let i = 0; i < 3; i++) spr('line', WHW.clone().add(V(0.08 + 0.05 * i, 0.04, 0.05)), 0.08, { rot: -0.6 + 0.4 * i, op: 0.8 * (1 - (t - SI) / 0.6), top: true });
      for (const A of [A1, A2]) if (t > A && t < A + 0.3) spr('boing', HERO.position.clone().add(A === A2 ? V(-0.02, 0.19, 0.05) : V(0.1, 0.15, 0.05)), 0.12 * popK(t, A, 0.1), { top: true });
      labLife(c, t); c.key(HERO); },
  };
  const u2 = (t) => sstep(59.12, 61.92, t);
  // ---- end3 (61.922): through the ring light, onto the podium: the winner, brown and round, waves with two legs (tada 63.00)
  const C_end3 = (c) => { const u = smooth(sstep(61.92, 63.6, c.t)); return { pos: B3(0.95, lerp(0.98, 0.92, u), lerp(1.45, 0.98, u)), look: B3(0.95, lerp(0.9, 0.89, u), 0.45), fov: lerp(34, 30, u) }; };
  shots.end3 = { set: 'lab', dof: 'auto', dofScale: 0.3, hand: 0.003, cam: cam(C_end3), focus: () => HERO.position,
    act: (c) => { const t = c.t, TD = c.mark('tada', 63.0);
      LB.lens.position.set(0.95, 0.9, 1.12); LB.lens.visible = false;
      const w = sstep(TD - 0.2, TD + 0.05, t), hopT = pulse(t, TD - 0.3, TD - 0.05, 0.1);
      spiderAt(HERO, t, B3(0.95, 0.855 + 0.03 * hopT, 0.45), 0.0, { s: 1.5, wave: w, wave2: w, look: [0, 0.2], crouch: 0.6 * pulse(t, TD - 0.5, TD - 0.3, 0.1) });
      LB.podium.userData.medals.forEach((m, i) => { m.position.set([-0.09, 0, 0.09][i], [0.05, 0.08, 0.035][i] + 0.03, 0.045); });
      spiderAt(CAND[3], t, B3(0.86, 0.825, 0.45), 0.2, { s: 1.3, look: [1, 0] }); spiderAt(CAND[2], t, B3(1.04, 0.81, 0.45), -0.2, { s: 1.3, look: [-1, 0] });
      if (t > TD) sparkle(t, B3(0.95, 1.0, 0.5), TD, { n: 10, r: 0.12, s: 0.05, dur: 0.7, add: true, top: true });
      labLife(c, t); c.key(HERO); },
  };
  // ---- end4 (63.79): close on the table: a very fine brush paints teal and orange stripes on her (pincel 63.92); she jumps out
  // of the frame (salta 64.60) and, cut in motion (64.72), lands on your glued tray, as in the first shot (end 65.05): you freeze,
  // shake the tray, she holds on and waves; you look at us
  const CUT4 = 64.72;
  const C_end4 = (c) => { if (c.t < CUT4) { const u = sstep(63.79, 64.6, c.t), j = sstep(64.55, CUT4, c.t); return { pos: B3(lerp(-0.12, 0.34, u), 0.98 + 0.1 * j, 1.15), look: B3(lerp(0.12, 0.2, u), 0.85 + 0.25 * j, 0.3), fov: 33 }; }
    const u = sstep(CUT4, 66.28, c.t); return { pos: S3(lerp(0.45, 0.36, u), lerp(1.02, 1.0, u), lerp(2.75, 2.7, u)), look: S3(lerp(-0.26, -0.32, u), 1.26, 0.75), fov: 54 }; };
  shots.end4 = { set: (c) => (c.t < CUT4 ? 'lab' : 'caf'), dof: 'auto', dofScale: 0.45, hand: 0.004, cam: cam(C_end4, [CUT4]), focus: () => (NOW < CUT4 ? HERO.position : headW(you)),
    act: (c) => { const t = c.t, PN = c.mark('pincel', 63.92), SA = c.mark('salta', 64.6), EN = c.mark('end', 65.05);
      if (t < CUT4) {
        const k = sstep(PN, 64.5, t); HERO.userData.D.draw('st' + Math.round(k * 24), stripesDraw(k));
        const j = clamp01((t - SA) / 0.3), jy = 0.9 * j * j + 0.2 * j;
        spiderAt(HERO, t, B3(0.2, 0.775 + jy, 0.3), PI / 2, { s: 1.5, crouch: 0.8 * pulse(t, SA - 0.2, SA, 0.08), tuck: j > 0 ? 1 : 0, look: [-1, 0.3] });
        // the brush: its tip strokes the abdomen, top to bottom
        const st = (t - PN) * 3.2, ab = HERO.userData.abd.getWorldPosition(V()), tip = ab.clone().add(V(0, 0.05 * Math.cos(st * PI) * 0.9, 0.06));
        const dT = V(-0.35, -0.75, -0.55).normalize(); if (t < 64.52) { LB.brush.visible = true; LB.brush.position.copy(tip.clone().addScaledVector(dT, -0.25)).sub(O.lab); LB.brush.quaternion.setFromUnitVectors(V(0, 1, 0), dT); LB.brush.scale.setScalar(1); }
        else LB.brush.position.y -= 50;
        LB.handR.visible = true; LB.handR.position.copy(LB.brush.position.clone().addScaledVector(dT, -0.08)); LB.handR.scale.setScalar(0.7); LB.handR.quaternion.setFromUnitVectors(V(0, 0, 1), dT);
        LB.handL.visible = true; LB.handL.position.set(-0.05, 0.8, 0.35); LB.handL.rotation.set(0, 0.8, 0);
        if (t > SA && t < SA + 0.3) spr('boing', B3(0.28, 0.95, 0.35), 0.1 * popK(t, SA, 0.1), { top: true });
        labLife(c, t); c.key(HERO); return; }
      // the stage, the first shot's framing: the good take's tray (food in its slots), Mary Jane in the dip
      HERO.userData.D.draw('st24', stripesDraw(1));
      mjDip(t, 1, { x: 1.5, expr: t < EN ? 'happy' : 'shock', mouth: 0.3, at: t < EN ? headW(you) : HERO.position });
      const fr = sstep(EN, EN + 0.1, t), sh = pulse(t, 65.35, 65.95, 0.08), lookCam = sstep(65.95, 66.15, t);
      youAt(t, { expr: t < EN ? 'smirk' : t < 65.95 ? 'shock' : 'tired', at: t < EN ? C_end4(c).pos : lookCam > 0.5 ? C_end4(c).pos : HERO.position, roll: -0.15, react: [[EN, 'take', { k: 0.8 }]] });
      const H = Hhook().add(V(0.05 * Math.sin(t * 38) * sh, 0.05 * Math.sin(t * 31) * sh, 0)); trayOn(H, { rz: 0.15 * Math.sin(t * 40) * sh, rx: 0.1 * Math.sin(t * 33) * sh }); holdMJ(1);
      FK.forEach((k) => onTray(k));
      // she falls in from above and lands in the middle of the tray; she holds on while you shake it; she waves
      const hpE = handOf(you, -1), land = TRAY.position.clone().addScaledVector(hpE.clone().sub(TRAY.position).setY(0).normalize(), 0.1).add(V(0, 0.035, 0)), a = clamp01((t - CUT4) / (EN - CUT4)), P = land.clone().add(V(0.05 * (1 - a), 1.1 * (1 - a * a), 0));
      spiderAt(HERO, t, P, TRAY.rotation.y + 0.6, { s: 2.6, tuck: a < 1 ? 1 - a : 0, crouch: 0.6 * pulse(t, EN, EN + 0.25, 0.08), wave: sstep(65.9, 66.05, t), look: lookCam > 0.5 ? [1, 0.5] : [0, 1] });
      if (t > EN && t < EN + 0.3) spr('tac', P.clone().add(V(0.05, 0.2, 0.05)), 0.2 * popK(t, EN, 0.1), { top: true });
      if (t > EN && t < EN + 0.25) sparkle(t, P, EN, { n: 8, r: 0.25, s: 0.08, dur: 0.4, add: true, top: true });
      if (fr > 0 && t < 65.35) spr('excl', headW(you).add(V(0.35, 0.55, 0.2)), 0.2 * popK(t, EN, 0.1), { top: true });
      fx(you, { sweat: 0.3 }); ST.puddle.visible = true; ST.camB.visible = true; FT.visible = true; for (const L of ST.lights) c.flicker(L.lens.material, 0.05, 6); c.key(TRAY, you.head); },
  };

  // ---- placeholders (replaced block by block)
  for (const [k, set, p, l] of [['ask', 'caf', [0.2, 1.5, 2.6], [-0.3, 1.3, 0.5]], ['ask2', 'caf', [0.4, 0.6, 2.4], [-0.3, 1.6, 0.4]], ['nocgi', 'dvd', [1000.5, 1.3, 2.2], [999.6, 1.0, -1.2]], ['quote', 'dvd', [1000.2, 1.2, 0.6], [999.6, 1.1, -1.2]],
    ['win', 'gold', [0.6, 2.5, 3.8], [-0.3, 1.2, 0.5]], ['win2', 'gold', [0.2, 1.4, 2.0], [-0.6, 1.1, 0.8]], ['count', 'caf', [3.4, 1.6, 6.0], [5.6, 1.2, 3.0]], ['count2', 'caf', [0.0, 1.3, 2.6], [-0.3, 0.6, 0.5]],
    ['lift', 'lift', [-1000.3, 1.5, 0.8], [-999.8, 1.3, -0.6]], ['lift2', 'lift', [-1000, 1.5, -0.7], [-1000, 1.3, 1.5]], ['lift3', 'lift', [-999.7, 0.9, 0.3], [-1000.2, 1.5, -0.4]], ['press', 'press', [-2, 2.2, 3.5], [0, 1.8, -1.2]],
    ['press2', 'press', [1.0, 2.5, 1003.6], [1.0, 1.0, 1001.6]], ['press3', 'press', [2.0, 1.5, 1004.5], [0.5, 1.2, 1001.6]], ['end', 'lab', [1000, 1.4, 1001.5], [998.5, 1.1, 997.8]], ['end2', 'lab', [1000.2, 2.2, 1000.6], [1000.2, 0.78, 1000.2]],
    ['end3', 'lab', [1001.2, 1.0, 1000.9], [1000.95, 0.85, 1000.45]], ['end4', 'lab', [1000.4, 1.0, 1000.8], [1000.2, 0.8, 1000.2]]]) if (!shots[k]) shots[k] = { set, cam: cam(() => ({ pos: V(...p), look: V(...l), fov: 45 })), act: (c) => { if (set === 'caf' || set === 'gold') { crew(c.t, 'roll'); youAt(c.t, {}); trayOn(front(you, 0.4, 0.3, -0.62)); } } };

  // ================================================================ frame(t): everything a shot changes is reset here; after(): faces
  const frame = (t) => {
    NOW = t; nSpr = 0; for (const s of sprites) s.visible = false; tagsAt(t); chipAt(t);
    for (const p of props) { p.visible = false; p.position.set(0, -50, 0); p.rotation.set(0, 0, 0); p.quaternion.identity(); p.scale.setScalar(p.userData.s0 || 1); }
    TRAY.rotation.order = 'YXZ';
    for (const ch of ALL) { ch.root.scale.setScalar(ch.root.userData.s0); ch.root.rotation.order = 'XYZ'; ch.root.rotation.set(0, 0, 0); ch.root.position.set(0, -100, 0); for (const a of ch.arms) { a.finger.visible = false; a.finger.scale.setScalar(1); } ch.head.visible = true; fx(ch, {}); }
    mess(0); SHAD.forEach((m) => (m.visible = false)); ST.floorStains.forEach((m, i) => (m.visible = t > 20.9 && t < 36.4 ? i < 10 : false)); ST.puddle.visible = true;
    ST.redL.material.opacity = 0.15; ST.redGlow.intensity = 0; slateIn = 0; FT.visible = false; ST.camB.visible = false; ST.vback.visible = false; ST.lights.forEach((L) => (L.s.visible = true)); ST.flags.forEach((f) => (f.visible = true));
    for (const f of Object.values(FOOD)) { f.scale.setScalar(1); f.traverse((o) => { if (o.isMesh && o.userData.cast0 === undefined) o.userData.cast0 = o.castShadow; if (o.isMesh) o.castShadow = o.userData.cast0; }); } LB.handL.scale.setScalar(1); LB.handR.scale.setScalar(1); PR.posts.forEach((m) => (m.visible = true));
    ST.hmi.forEach((L) => L.lens.material.color.set('#fff6e0')); LF.wl.visible = true; LF.doors.forEach((d, i) => (d.position.x = (i ? 1 : -1) * 0.5)); YOUH.lock.rotation.set(0, 0, 0); YOUH.lock.position.y = 0.33;
    LB.lens.position.set(0.6, 1.3, 0.1); LB.lens.visible = true; LB.lens.children[1].visible = true; LB.brush.visible = false; LB.handL.visible = false; LB.handR.visible = false; HERO.userData.D.draw('plain', stripesDraw(0));
    ST.back.meals.forEach((m) => (m.visible = true)); ST.back.fill.forEach((m, i) => (m.visible = i < 6));
    MON.forEach((m, i) => m.draw('idle' + i, monDraw(4, i))); ST.village.scr.forEach((sc) => (sc.parent.visible = true));
  };
  const after = (t) => { for (const ch of ALL) if (ch._xDrawn !== ch.xKey()) { ch._fk2 = null; ch._fk = null; } };

  const dbg = { W3, shots, O, ST, C: { you, mj, mj02, dir, vfx, exec, ac, propW, mua, boom, script, op, el1, el2, x1, x2, x3, x4, x5, cash, tech, pr1, pr2, pr3 }, K: { TRAY, ARROW, SLATE, FOOD } };
  return { dbg, sets, shots, cards: CARDS, css: CSS, cine: { whip: 'yaw', sway: 'shot', snapShadows: true, dof: 'auto' }, frame, after };
}
