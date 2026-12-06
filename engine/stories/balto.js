// "Balto" (Alaska 1925, Nueva York 1925, Los Ángeles y Cleveland 1927, Nueva York hoy). Sets, cast, shots and cards
// for videos/balto.txt. Built on the Alaska kit of the Togo story (same dogs, sleds and Nome), with new sets for the
// fame and the fall: a vaudeville theatre, a Hollywood stage, a sideshow in Los Angeles, Cleveland and its zoo.
import * as THREE from 'three';
import { Character } from '../character.js';
import * as K from '../kit.js';
import * as SW from '../swiss.js';
import * as P from '../paris.js';
import * as F from '../fruita.js';
import * as WR from '../war.js';
import * as A from '../alaska.js';
import { Dog } from '../dog.js';
import { mesh, toonMat, outline, canvasTex } from '../toon.js';
import { smooth, lerp } from '../timeline.js';

const hash = (i, k = 0) => { const x = Math.sin(i * 127.1 + k * 311.7 + 0.5) * 43758.5453; return x - Math.floor(x); };
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const sstep = (a, b, x) => smooth((x - a) / (b - a));
const yawTo = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);
const box = F.box;
const pulse = (u, a, b) => sstep(a, a + 0.04, u) * (1 - sstep(b - 0.04, b, u));
const clamp01 = (x) => Math.max(0, Math.min(1, x));
const cylM = (r0, r1, h, col, x = 0, y = 0, z = 0) => { const m = outline(mesh(new THREE.CylinderGeometry(r0, r1, h, 24), toonMat(col)), 0.01); m.position.set(x, y, z); return m; };

function blinkAt(t) {
  const period = 3.1, ph = (t + 0.4) % period, j = Math.floor((t + 0.4) / period);
  const x = ph - (period - 0.6 - ((j * 7919) % 100) / 100 * 1.2);
  return x > 0 && x < 0.14 ? Math.sin((x / 0.14) * Math.PI) : 0;
}

// ---------------------------------------------------------------- cast palettes
const SK = '#f2efe8', HAND = '#f0e2cf';
const parka = (top, top2, o = {}) => ({ skin: SK, top, top2, glove: o.glove || '#4a3424', boot: o.boot || '#5a4030', outfit: 'parka', trim: o.trim || '#c8322a',
  hatStyle: o.hood === false ? (o.style || null) : 'furhood', hat: o.hat || top, hatTrim: o.hatTrim || top2, fur: o.fur || '#d8ccb4', pom: o.pom,
  skirt: top, skirtLen: 0.24, skirtFlare: 0.31, hem: o.fur || '#d8ccb4', cuffs: o.fur || '#d8ccb4', blush: '#e87070', mustache: o.mustache, hair: o.hair });
const suit = (top, top2, o = {}) => ({ skin: SK, top, top2, glove: o.glove || HAND, boot: '#2a2420', outfit: 'suit', tie: o.tie || '#7a2a2a', hatStyle: o.style || null, hat: o.hat, hatTrim: o.trim || '#2a2a2a', hair: o.hair, mustache: o.mustache, glasses: o.glasses, bob: o.bob, skirt: o.skirt, skirtLen: o.skirtLen, flower: o.flower, blush: o.blush });
const lady = (top, top2, skirt, o = {}) => suit(top, top2, { style: 'cloche', hat: o.hat || '#2a3a5a', trim: o.trim || '#c8322a', bob: o.bob || '#3a2a1a', skirt, skirtLen: 0.42, tie: o.tie || '#efe6d4', flower: o.flower, blush: '#f09090' });
const hoodie = (top, top2, o = {}) => ({ skin: SK, top, top2, glove: HAND, boot: o.boot || '#3a3a44', hatStyle: o.style || null, hat: o.hat, hatTrim: o.trim, pom: o.pom || null, hair: o.hair, strings: o.strings || null, bob: o.bob });
const PAL = {
  sep: parka('#9a7452', '#7a5a3a', { trim: '#2a5aa8' }),
  olson: parka('#5a6a7a', '#465664', { fur: '#c8bca4' }),
  kaasen: parka('#6a5040', '#54402e', { mustache: '#5a3a22', fur: '#e0d4bc', trim: '#e8c040' }),
  helper: parka('#5e6e50', '#4a5a40', { hood: false, style: 'beanie', hat: '#8a2a2a', hatTrim: '#6a1a1a' }),
  neigh: { skin: SK, top: '#7a3a4a', top2: '#5a2a36', glove: HAND, boot: '#3a2a20', outfit: 'shirt', button: '#f4ecd8', hatStyle: 'beanie', hat: '#d8a83a', hatTrim: '#b88a2a', pom: '#f4ecd8', bob: '#7a4a2a', skirt: '#4a3a5a', skirtLen: 0.44, blush: '#f09090' },
  welch: { skin: SK, top: '#f4f4f0', top2: '#dcdcd8', glove: HAND, boot: '#2a2a2a', outfit: 'suit', tie: '#2a3a6a', hair: '#d8d8d8', mustache: '#d0d0d0', glasses: '#2a2a2a' },
  nurse: { skin: SK, top: '#f4f4f0', top2: '#e0e0dc', glove: HAND, boot: '#e8e8e8', outfit: 'shirt', button: '#ffffff', hatStyle: 'nurse', bob: '#6a4a2a', skirt: '#f4f4f0', skirtLen: 0.44 },
  mother: { skin: SK, top: '#3a5a7a', top2: '#2a4a64', glove: HAND, boot: '#3a2a20', outfit: 'shirt', button: '#f4ecd8', bob: '#3a2a1a', skirt: '#3a4a6a', skirtLen: 0.44, blush: '#f09090' },
  child: { skin: SK, top: '#ece4d4', top2: '#d4ccbc', glove: HAND, boot: '#ece4d4', outfit: 'shirt', button: '#c8b8a0', hair: '#8a5a2a' },
  pilot: { skin: SK, top: '#7a4a2a', top2: '#5a3420', glove: '#3a2a1a', boot: '#2a2a2a', outfit: 'uniform', belt: '#3a2a1a', hatStyle: 'pilot', hat: '#6a4228', mustache: '#3a2a1a', blush: '#e87070' },
  newsboy: { skin: SK, top: '#c8b890', top2: '#a8986a', glove: HAND, boot: '#4a3424', outfit: 'shirt', hatStyle: 'flatcap', hat: '#5a4a3a', hatTrim: '#3a2a1a' },
};
const MUSHERS = [parka('#7a6a50', '#62543e', { fur: '#e0d4bc' }), parka('#4a5a4a', '#3a4a3a'), parka('#8a5a4a', '#6e463a', { trim: '#e8c040' }), parka('#5a5a6a', '#464656', { fur: '#c8bca4' })];
const FOLK = [parka('#6a5a7a', '#54466a', { hood: false, style: 'beanie', hat: '#2a5aa8', hatTrim: '#1e4a88', pom: '#ffffff' }), parka('#8a6a4a', '#6e543a'),
  suit('#4a3a30', '#3a2e26', { style: 'beanie', hat: '#6a5040', trim: '#54402e', mustache: '#3a2a1a' }), { ...PAL.mother, top: '#8a3a3a', top2: '#6e2e2e', skirt: '#5a3a3a', hatStyle: 'beanie', hat: '#e8e0d0', hatTrim: '#c8c0b0' }];
const NYC = [suit('#3a3a42', '#2e2e36', { style: 'fedora', hat: '#4a4038', trim: '#2a2420' }), lady('#6a3a5a', '#4a2a40', '#5a3a50', { hat: '#2a3a5a' }), suit('#5a4a3a', '#4a3a2e', { style: 'bowler', hat: '#1e1e22', trim: '#3a2a2a', mustache: '#5a3a22' }),
  lady('#2a4a5a', '#1e3a48', '#2a3a48', { hat: '#8a2a3a', trim: '#2a2a2a', flower: '#f4e8a0', bob: '#8a5a2a' }), suit('#4a4a3a', '#3a3a2e', { style: 'flatcap', hat: '#5a5048', trim: '#3a3028' }), lady('#7a5a3a', '#5e462e', '#4a3a2a', { hat: '#3a2a20', trim: '#c8a040' }),
  suit('#2e3440', '#242a34', { style: 'fedora', hat: '#6a5a48', trim: '#3a2a20', mustache: '#2a2a2a', tie: '#2a5a3a' }), suit('#5a3a2a', '#4a2e22', { style: 'bowler', hat: '#2a2420', trim: '#4a3a2a', hair: '#e0e0e0', mustache: '#e8e8e8' })];
const PRESS = [suit('#4a4a52', '#3a3a42', { style: 'fedora', hat: '#3a3a3a', trim: '#1a1a1a', tie: '#c8322a' }), suit('#5a5048', '#4a4238', { style: 'fedora', hat: '#6a5a48', trim: '#2a2420', tie: '#2a3a6a', mustache: '#3a2a1a' })];
const KIDS = [hoodie('#e8553d', '#c8432e', { style: 'cap', hat: '#2f6fe0', trim: '#2457b5' }), hoodie('#2fa86a', '#228854', { bob: '#3a2a1a' }), hoodie('#f2b630', '#d9951c', { style: 'beanie', hat: '#7a5ad8', trim: '#5e44b0', pom: '#ffffff' })];
const MODERN = [hoodie('#2fb8d8', '#2298b4', { hair: '#6a4a2a' }), { ...hoodie('#c84a8a', '#a83a72'), bob: '#2a2a2a', skirt: '#2a3a5a', skirtLen: 0.36 }];


const kid27 = (top, top2, o = {}) => ({ skin: SK, top, top2, glove: HAND, boot: o.boot || '#3a2a20', outfit: 'shirt', button: '#f4ecd8', hatStyle: o.style || null, hat: o.hat, hatTrim: o.trim, pom: o.pom || null, bob: o.bob, hair: o.hair, skirt: o.skirt, skirtLen: o.skirt ? 0.36 : undefined, blush: '#f09090' });
const PAL2 = {
  rohn: parka('#4a5a6a', '#3a4a5a', { fur: '#d0c4ac', mustache: '#6a4a2a' }),
  director: suit('#7a5a3a', '#5e462e', { style: 'beret', hat: '#2a2a2a', trim: '#1a1a1a', mustache: '#2a2a2a', tie: '#c8322a' }),
  cameraman: suit('#4a4a52', '#3a3a42', { style: 'flatcap', hat: '#6a5a48', trim: '#3a3028', tie: '#2a5a3a' }),
  crew: { skin: SK, top: '#3a5a8a', top2: '#2a4a72', glove: HAND, boot: '#3a2a20', outfit: 'shirt', button: '#f4ecd8', hatStyle: 'cap', hat: '#c8322a', hatTrim: '#a8221a' },
  barker: suit('#c8322a', '#a8221a', { style: 'straw', hat: '#e8d090', trim: '#2a2a2a', mustache: '#3a2a1a', tie: '#2a2a2a' }),
  seller: suit('#5a4a3a', '#4a3a2e', { style: 'fedora', hat: '#3a3a3a', trim: '#1a1a1a', mustache: '#2a2a2a', tie: '#8a6a2a' }),
  kimble: suit('#2e3440', '#242a34', { style: 'bowler', hat: '#1e1e22', trim: '#3a2a2a', mustache: '#6a4a2a', tie: '#c8a040' }),
  band: { skin: SK, top: '#2a3a7a', top2: '#c8a040', glove: '#f4f4f0', boot: '#1a1a1a', outfit: 'uniform', belt: '#f4ecd8', hatStyle: 'officer', hat: '#2a3a7a', hatTrim: '#c8a040', blush: '#e87070' },
  keeper: { skin: SK, top: '#5a6a3a', top2: '#4a5a2e', glove: '#5a4030', boot: '#3a2a20', outfit: 'shirt', button: '#e8d8a0', hatStyle: 'cap', hat: '#4a5a2e', hatTrim: '#3a4a22', mustache: '#8a8a8a' },
};
const LA = [suit('#e8dcc0', '#d4c8aa', { style: 'straw', hat: '#e8d090', trim: '#2a2a2a' }), lady('#e8a0a0', '#d08888', '#f0e0d0', { hat: '#f4ecd8', trim: '#c8322a' }),
  suit('#c8b890', '#a8986a', { style: 'straw', hat: '#e0c880', trim: '#5a2a2a', mustache: '#5a3a22' }), lady('#9ac8e8', '#7aa8c8', '#e8f0f4', { hat: '#2a3a5a', bob: '#e8c060' }),
  suit('#8a8a7a', '#6a6a5a', { style: 'flatcap', hat: '#5a5048', trim: '#3a3028' }), kid27('#e8c040', '#c8a030', { style: 'cap', hat: '#c8322a', trim: '#a8221a' })];
const KIDS27 = [kid27('#8a3a2a', '#6e2e22', { style: 'flatcap', hat: '#5a4a3a', trim: '#3a2a1a' }), kid27('#3a5a8a', '#2a4a72', { style: 'cloche', hat: '#c8322a', trim: '#2a2a2a', bob: '#8a5a2a', skirt: '#2a3a5a' }),
  kid27('#5a7a3a', '#4a6a2e', { style: 'beanie', hat: '#e8c040', trim: '#c8a030', pom: '#f4ecd8' }), kid27('#c87a3a', '#a8622e', { bob: '#3a2a1a', skirt: '#6a3a5a' }),
  kid27('#4a4a5a', '#3a3a4a', { style: 'cap', hat: '#2a5aa8', trim: '#1e4a88', hair: '#c8903a' })];

// ---------------------------------------------------------------- cards
const CSS = `
.sc-pos { position: absolute; }
.sc { font-family: 'Inter Display', Inter, sans-serif; color: #111; transform-origin: 50% 50%; }
.sc.loc { display: flex; flex-direction: column; align-items: flex-start; gap: 12px; transform-origin: 0 50%; }
.sc.loc i { font-style: normal; background: #ffd43b; border: 7px solid #111; border-radius: 24px; padding: 12px 26px 8px; font: 900 58px/1 'Inter Display'; box-shadow: 0 9px 0 rgba(0,0,0,.3); }
.sc.loc i.ice { background: #bfe6ff; }
.sc.loc b { font: 900 120px/0.95 'Inter Display'; color: #fff; -webkit-text-stroke: 20px #111; paint-order: stroke fill; letter-spacing: -2px; text-shadow: 0 10px 0 rgba(0,0,0,.35); }
.sc.loc b.sm { font-size: 96px; -webkit-text-stroke-width: 17px; }
.sc.title { text-align: center; }
.sc.title .yr { display: inline-block; background: #c8322a; color: #fff; border: 7px solid #111; border-radius: 24px; padding: 8px 30px 6px; font: 900 56px/1 'Inter Display'; box-shadow: 0 9px 0 rgba(0,0,0,.35); transform: rotate(-3deg); }
.sc.title .tt { margin-top: 18px; font: 900 190px/0.9 'Inter Display'; color: #fff; -webkit-text-stroke: 24px #111; paint-order: stroke fill; letter-spacing: -3px; text-shadow: 0 12px 0 rgba(0,0,0,.35); }
.sc.title .tt b { display: block; margin-top: 8px; font-size: 84px; color: #bfe6ff; letter-spacing: -1px; -webkit-text-stroke-width: 18px; }
.sc.tag { text-align: center; background: #8a5a32; border: 8px solid #111; border-radius: 18px; padding: 12px 36px 16px; box-shadow: 0 14px 0 rgba(0,0,0,.3), inset 0 -10px 0 rgba(0,0,0,.18);
  background-image: repeating-linear-gradient(0deg, rgba(0,0,0,.12) 0 4px, transparent 4px 46px); }
.sc.tag b { display: block; font: italic 900 104px/1 'DejaVu Serif', Georgia, serif; color: #fff; -webkit-text-stroke: 13px #111; paint-order: stroke fill; }
.sc.tag small { display: block; font: 900 40px/1.1 'Inter Display'; color: #ffd43b; -webkit-text-stroke: 8px #111; paint-order: stroke fill; margin-top: 6px; }
.sc.tag.big b { font-size: 160px; -webkit-text-stroke-width: 16px; }
.sc.big { text-align: center; }
.sc.big b { display: block; font: 900 250px/0.85 'Inter Display'; color: #fff; -webkit-text-stroke: 28px #111; paint-order: stroke fill; text-shadow: 0 16px 0 rgba(0,0,0,.35); letter-spacing: -6px; }
.sc.big b.ice { color: #bfe6ff; }
.sc.big small { display: inline-block; font: 900 80px/1 'Inter Display'; color: #111; background: #ffd43b; border: 7px solid #111; border-radius: 22px; padding: 10px 28px 6px; box-shadow: 0 9px 0 rgba(0,0,0,.3); margin-top: 18px; }
.sc.big small.ice { background: #bfe6ff; font-size: 56px; }
.sc.stamp { font: 900 150px/1 'Inter Display'; color: #d8222a; border: 16px solid #d8222a; border-radius: 26px; padding: 14px 40px 6px; background: rgba(255,246,230,.88); letter-spacing: 2px; box-shadow: 0 12px 0 rgba(0,0,0,.25); }
.sc.pair { text-align: center; display: flex; flex-direction: column; align-items: center; gap: 18px; }
.sc.pair div { display: inline-flex; align-items: baseline; gap: 22px; background: #fff; border: 8px solid #111; border-radius: 30px; padding: 10px 36px 4px; box-shadow: 0 10px 0 rgba(0,0,0,.3); }
.sc.pair b { font: 900 140px/1 'Inter Display'; color: #c8322a; }
.sc.pair span.l { font: 900 74px/1 'Inter Display'; color: #111; }
.sc.years { text-align: center; }
.sc.years b { font: 900 230px/1 'DejaVu Serif', Georgia, serif; color: #fff; -webkit-text-stroke: 26px #111; paint-order: stroke fill; text-shadow: 0 14px 0 rgba(0,0,0,.4); letter-spacing: -4px; }
.sc.price { text-align: center; }
.sc.price b { display: inline-block; font: 900 230px/0.9 'Inter Display'; color: #ffd43b; -webkit-text-stroke: 26px #111; paint-order: stroke fill; text-shadow: 0 14px 0 rgba(0,0,0,.4); letter-spacing: -4px; }
.sc.price small { display: block; margin-top: 6px; font: 900 60px/1 'Inter Display'; color: #fff; -webkit-text-stroke: 12px #111; paint-order: stroke fill; }
.sc.big b.gold { color: #ffd43b; }
`;
const CARDS = {
  hook: { html: `<i class="ice">ALASKA · 1925</i>`, cls: 'loc', style: 'left:60px; top:110px', anim: 'slide' },
  price: { html: `<b>10¢</b><small>LA ENTRADA</small>`, cls: 'price', style: 'left:0; top:130px; width:1080px', anim: 'slam', rot: -5 },
  title: { html: `<div class="yr">BASADA EN HECHOS REALES</div><div class="tt">BALTO<b>EL PERRO DE NOME</b></div>`, cls: 'title', style: 'left:0; top:110px; width:1080px', anim: 'pop', delay: 0.1 },
  nome: { html: `<i>ENERO DE 1925</i><b class="sm">NOME</b>`, cls: 'loc', style: 'left:60px; top:110px', anim: 'slide' },
  diph: { html: `DIFTERIA`, cls: 'stamp', style: 'left:180px; top:150px', anim: 'slam', rot: -8 },
  km: { html: `<b><span data-count="1000" data-dur="0.8" data-prefix="+"></span></b><small>KILÓMETROS</small>`, cls: 'big', style: 'left:0; top:120px; width:1080px', anim: 'pop' },
  kaasen: { html: `<b>Gunnar Kaasen</b><small>MUSHER</small>`, cls: 'tag', style: 'left:120px; top:120px', anim: 'slam', rot: -3 },
  night: { html: `<i class="ice">BLUFF → NOME</i><b class="sm">85 KM</b>`, cls: 'loc', style: 'left:60px; top:110px', anim: 'slide' },
  port: { html: `<i class="ice">PORT SAFETY</i>`, cls: 'loc', style: 'left:60px; top:110px', anim: 'slide' },
  time: { html: `<b>5:30</b><small>DE LA MAÑANA</small>`, cls: 'big', style: 'left:0; top:120px; width:1080px', anim: 'pop' },
  ny: { html: `<i>DICIEMBRE DE 1925</i><b class="sm">NUEVA YORK</b>`, cls: 'loc', style: 'left:60px; top:110px', anim: 'slide' },
  la: { html: `<b class="sm">LOS ÁNGELES</b>`, cls: 'loc', style: 'left:60px; top:110px', anim: 'slide' },
  y1927: { html: `<b>1927</b>`, cls: 'years', style: 'left:0; top:120px; width:1080px', anim: 'slam', rot: -3 },
  usd: { html: `<b class="gold"><span data-count="2000" data-dur="1.1" data-prefix="$"></span></b><small>EN 10 DÍAS</small>`, cls: 'big', style: 'left:0; top:120px; width:1080px', anim: 'pop' },
  today: { html: `<i>HOY</i><b class="sm">CENTRAL PARK</b>`, cls: 'loc', style: 'left:60px; top:110px', anim: 'slide' },
};

// a canvas-drawn sprite (hearts, notes, stars, bubbles, flash, coins)
function spriteTex(kind) {
  return canvasTex(128, 128, (c, W, H) => {
    c.clearRect(0, 0, W, H); c.lineWidth = 9; c.strokeStyle = '#111'; c.lineJoin = 'round';
    const txt = (s, col, size = 110) => { c.fillStyle = col; c.font = `900 ${size}px "DejaVu Sans"`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.strokeText(s, 64, 68); c.fillText(s, 64, 68); };
    if (kind === 'heart') { c.fillStyle = '#ff4a6a'; c.beginPath(); c.moveTo(64, 108); c.bezierCurveTo(10, 70, 14, 22, 44, 22); c.bezierCurveTo(56, 22, 64, 34, 64, 42); c.bezierCurveTo(64, 34, 72, 22, 84, 22); c.bezierCurveTo(114, 22, 118, 70, 64, 108); c.closePath(); c.fill(); c.stroke(); }
    else if (kind === 'star') { c.fillStyle = '#ffe04a'; c.beginPath(); for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2 - Math.PI / 2, r = i % 2 ? 22 : 54; c.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } c.closePath(); c.fill(); c.stroke(); }
    else if (kind === 'q') txt('?', '#fff');
    else if (kind === 'excl') txt('!', '#ffd43b');
    else if (kind === 'z') txt('Z', '#fff', 100);
    else if (kind === 'note') txt('♪', '#fff', 104);
    else if (kind === 'sweat') { c.fillStyle = '#8ad0ff'; c.beginPath(); c.moveTo(64, 14); c.quadraticCurveTo(104, 74, 64, 112); c.quadraticCurveTo(24, 74, 64, 14); c.fill(); c.stroke(); }
    else if (kind === 'anger') { c.strokeStyle = '#e8322a'; c.lineWidth = 16; c.lineCap = 'round'; for (const [a, b] of [[[30, 50], [54, 54]], [[50, 30], [54, 54]], [[98, 50], [74, 54]], [[78, 30], [74, 54]], [[30, 78], [54, 74]], [[50, 98], [54, 74]], [[98, 78], [74, 74]], [[78, 98], [74, 74]]]) { c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.stroke(); } }
    else if (kind === 'flash') { const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, 'rgba(255,250,220,0.9)'); g.addColorStop(1, 'rgba(255,240,200,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); }
    else if (kind === 'glow') { const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,230,170,0.9)'); g.addColorStop(1, 'rgba(255,200,120,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); }
    else if (kind === 'cough') { c.fillStyle = '#f4f0e8'; for (const [x, y, r] of [[40, 70, 26], [70, 56, 30], [92, 80, 22]]) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.stroke(); } }
    else if (kind === 'coin') { c.lineWidth = 8; c.fillStyle = '#ffd43b'; c.beginPath(); c.arc(64, 64, 50, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#e8a820'; c.beginPath(); c.arc(64, 64, 34, 0, 7); c.fill(); c.fillStyle = '#8a5a0a'; c.font = '900 58px "DejaVu Sans"'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('¢', 64, 68); }
    else if (kind === 'conf') { c.fillStyle = '#ffffff'; c.fillRect(36, 50, 56, 28); }
    else if (kind === 'chip') { c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(30, 40); c.lineTo(96, 30); c.lineTo(84, 96); c.closePath(); c.fill(); c.stroke(); }
  });
}

// ---------------------------------------------------------------- the story
export async function build(ctx) {
  const { scene, actor, show } = ctx;

  // every set sits far from the others; fog hides the neighbours
  const O = { kennel: V(3000, 0, 0), nome: V(-3000, 0, 0), trail: V(0, 0, -3000), park: V(-3000, 0, -3000), stage: V(0, 0, 3000), studio: V(3000, 0, 3000),
    fair: V(-3000, 0, 3000), tent: V(3000, 0, -3000), cle: V(6000, 0, 0), zoo: V(-6000, 0, 0) };
  const at = (s, x, y, z) => [O[s].x + x, O[s].y + y, O[s].z + z];
  const W3 = (s, x, y, z) => V(...at(s, x, y, z));
  const G = {};
  for (const k of Object.keys(O)) { G[k] = new THREE.Group(); G[k].position.copy(O[k]); scene.add(G[k]); }
  const sky = K.sky(scene, {});
  const stars = (() => {
    const pts = []; for (let i = 0; i < 900; i++) { const a = hash(i, 1) * Math.PI * 2, e = 0.06 + Math.pow(hash(i, 2), 0.7) * 1.4; pts.push(Math.cos(a) * Math.cos(e) * 420, Math.sin(e) * 420, Math.sin(a) * Math.cos(e) * 420); }
    const g = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    const s = new THREE.Points(g, new THREE.PointsMaterial({ color: '#ffffff', size: 2.2, sizeAttenuation: false, fog: false })); s.frustumCulled = false;
    s.onBeforeRender = (r, sc, cam) => s.position.copy(cam.position); scene.add(s); return s;
  })();
  // sky bodies ride along with the camera (placed at render time, when the camera is known)
  const follow = (o, off, face = false) => { o.onBeforeRender = (r, sc, cam) => { o.position.set(cam.position.x + off[0], cam.position.y + off[1], cam.position.z + off[2]); if (face) o.lookAt(cam.position); o.updateMatrixWorld(); }; o.frustumCulled = false; return o; };
  const moon = follow(mesh(new THREE.CircleGeometry(9, 32), new THREE.MeshBasicMaterial({ color: '#fff6d8', fog: false }), { cast: false }), [-80, 90, -250], true); scene.add(moon);
  const moonGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: spriteTex('glow'), color: '#c8d8ff', transparent: true, opacity: 0.6, depthWrite: false, fog: false })); moonGlow.scale.setScalar(80); follow(moonGlow, [-80, 90, -249]); scene.add(moonGlow);
  const sunDisk = new THREE.Sprite(new THREE.SpriteMaterial({ map: spriteTex('glow'), color: '#ffd8a0', transparent: true, opacity: 1, depthWrite: false, fog: false })); sunDisk.scale.setScalar(120); follow(sunDisk, [300, 22, -30]); scene.add(sunDisk);
  const sunCore = follow(mesh(new THREE.CircleGeometry(12, 32), new THREE.MeshBasicMaterial({ color: '#fff2c8', fog: false, toneMapped: false }), { cast: false }), [301, 22, -30], true); scene.add(sunCore);
  // aurora: a few waving ribbons, green at the foot and violet at the top
  const auroraMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false,
    uniforms: { uT: { value: 0 } },
    vertexShader: `uniform float uT; varying vec2 vUv; void main(){ vUv = uv; vec3 p = position; p.z += sin(p.x * 0.025 + uT * 0.4) * 30.0 + sin(p.x * 0.06 - uT * 0.7) * 8.0; p.y += sin(p.x * 0.04 + uT * 0.3) * 6.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }`,
    fragmentShader: `uniform float uT; varying vec2 vUv; void main(){ float edge = smoothstep(0.0, 0.12, vUv.x) * smoothstep(1.0, 0.88, vUv.x);
      float rays = 0.6 + 0.4 * sin(vUv.x * 90.0 + uT * 1.5) * sin(vUv.x * 37.0 - uT);
      vec3 c = mix(vec3(0.25, 1.0, 0.6), vec3(0.6, 0.35, 1.0), smoothstep(0.25, 1.0, vUv.y));
      float a = smoothstep(0.0, 0.12, vUv.y) * (1.0 - vUv.y) * edge * rays * 0.75; gl_FragColor = vec4(c * a, a); }`,
  });
  const auroras = [0, 1, 2].map((i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(420, 70, 120, 1), auroraMat); m.rotation.y = -0.2 + i * 0.15; follow(m, [-60 + i * 50, 40 + i * 18, -230 - i * 40]); scene.add(m); return m; });
  const aurora = { set visible(v) { for (const m of auroras) m.visible = v; } };

  // ---------------------------------------------------------------- effects
  const TEX = Object.fromEntries(['heart', 'star', 'q', 'excl', 'z', 'sweat', 'anger', 'flash', 'glow', 'cough', 'note', 'coin', 'conf', 'chip'].map((k) => [k, spriteTex(k)]));
  const sprites = Array.from({ length: 48 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: TEX.heart, depthWrite: false })); s.visible = false; scene.add(s); return s; });
  let nSpr = 0;
  const spr = (kind, pos, size = 0.2, o = {}) => { const s = sprites[nSpr++ % sprites.length]; s.visible = true; s.material.map = TEX[kind]; s.material.rotation = o.rot || 0; s.material.opacity = o.op ?? 1; s.material.transparent = true; s.material.depthTest = o.depthTest ?? true; s.position.copy(pos); s.scale.setScalar(size); if (o.col) s.material.color.set(o.col); return s; };
  const LIGHTS = Array.from({ length: 5 }, () => { const L = new THREE.PointLight('#ffb060', 0, 60, 1.2); scene.add(L); return L; });
  let nLight = 0;
  const light = (pos, col, I, dist = 30, decay = 1.2) => { const L = LIGHTS[nLight++ % LIGHTS.length]; L.position.copy(pos); L.color.set(col); L.intensity = I; L.distance = dist; L.decay = decay; return L; };
  const kick = new K.Puffs(scene, 420, '#f4f8fc', { soft: true });
  const breath = new K.Puffs(scene, 120, '#eef4fa', { soft: true });
  const smoke = new K.Puffs(scene, 160, '#8a8a92', { soft: true });
  const kickL = [], breathL = [], smokeL = [];
  // blizzard: wind-driven streaks around the camera, plus slow flakes
  const BZ_N = 2600;
  const bzGeo = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(BZ_N * 6), 3));
  const bzMat = new THREE.LineBasicMaterial({ color: '#e8f0ff', transparent: true, opacity: 0.55, fog: false });
  const bzL = new THREE.LineSegments(bzGeo, bzMat); bzL.frustumCulled = false; scene.add(bzL);
  function blizzard(t, { wind = [-1, 0.15], speed = 16, box: bx = 26, h = 10, len = 0.55, op = 0.55, center = null, y0 = 0 } = {}) {
    bzL.visible = true; bzMat.opacity = op; const p = bzGeo.attributes.position;
    const cam = center || ctx.camera.position, wl = Math.hypot(wind[0], wind[1]), wx = wind[0] / wl, wz = wind[1] / wl;
    for (let i = 0; i < BZ_N; i++) {
      const sp = speed * (0.7 + hash(i, 4) * 0.6);
      const ox = ((hash(i, 1) * bx + wx * sp * t) % bx + bx) % bx - bx / 2, oz = ((hash(i, 2) * bx + wz * sp * t) % bx + bx) % bx - bx / 2;
      const y = y0 + ((hash(i, 3) * h - t * 1.6 * (0.5 + hash(i, 5))) % h + h) % h;
      const x = cam.x + ox, z = cam.z + oz, L = len * (0.6 + hash(i, 6) * 0.8);
      p.setXYZ(i * 2, x, y, z); p.setXYZ(i * 2 + 1, x - wx * L, y + 0.03, z - wz * L);
    }
    p.needsUpdate = true;
  }
  const SNOW_N = 1800;
  const snowGeo = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(SNOW_N * 3), 3));
  const snowMat = new THREE.PointsMaterial({ color: '#ffffff', size: 0.06, transparent: true, opacity: 0.9 });
  const snowP = new THREE.Points(snowGeo, snowMat); snowP.frustumCulled = false; scene.add(snowP);
  function snow(c, t, { box: bx = 18, h = 10, size = 0.06, drift = [0.4, 0] } = {}) {
    snowP.visible = true; snowMat.size = size; const p = snowGeo.attributes.position;
    for (let i = 0; i < SNOW_N; i++) { const y = c.y + h - ((t * 0.9 + hash(i, 3) * h) % h); p.setXYZ(i, c.x + (hash(i, 1) - 0.5) * bx + Math.sin(t * 0.8 + i) * 0.3 + drift[0] * ((t * 0.9 + hash(i, 3) * h) % h), y, c.z + (hash(i, 2) - 0.5) * bx + Math.cos(t * 0.6 + i * 1.3) * 0.3 + drift[1] * ((t * 0.9 + hash(i, 3) * h) % h)); }
    p.needsUpdate = true;
  }
  // ropes: thin cylinders stretched between two points (ganglines, tug lines, leashes)
  const ROPE_N = 70, ropeGeo = new THREE.CylinderGeometry(1, 1, 1, 5); ropeGeo.translate(0, 0.5, 0);
  const ropeMat = toonMat('#2a1e16');
  const ropes = Array.from({ length: ROPE_N }, () => { const m = mesh(ropeGeo, ropeMat, { cast: false }); m.visible = false; scene.add(m); return m; });
  let nRope = 0;
  const Yax = V(0, 1, 0);
  function rope(a, b, r = 0.014) { const m = ropes[nRope++ % ROPE_N]; m.visible = true; const d = b.clone().sub(a), L = d.length(); m.position.copy(a); m.quaternion.setFromUnitVectors(Yax, d.normalize()); m.scale.set(r, L, r); return m; }

  // ---------------------------------------------------------------- the cast
  const mk = (p, seed, scale = 1) => { const c = new Character({ palette: p, seed, scale }); scene.add(c.root); actor(c.root); return c; };
  const sep = mk(PAL.sep, 3), kaasen = mk(PAL.kaasen, 7), rohn = mk(PAL2.rohn, 9), welch = mk(PAL.welch, 13), nurse = mk(PAL.nurse, 15), mother = mk(PAL.mother, 17), child = mk(PAL.child, 19, 0.62);
  const mushers = MUSHERS.map((p, i) => mk(p, 31 + i * 2)), folk = FOLK.map((p, i) => mk(p, 41 + i * 2)), nyc = NYC.map((p, i) => mk(p, 51 + i * 2)), press = PRESS.map((p, i) => mk(p, 71 + i * 2));
  const director = mk(PAL2.director, 101), cameraman = mk(PAL2.cameraman, 103), crew = mk(PAL2.crew, 105), barker = mk(PAL2.barker, 107), seller = mk(PAL2.seller, 109), kimble = mk(PAL2.kimble, 111);
  const tubist = mk(PAL2.band, 113), drummer = mk(PAL2.band, 115), keeper = mk(PAL2.keeper, 117);
  const la = LA.map((p, i) => mk(p, 121 + i * 2, i === 5 ? 0.66 : 1)), kids27 = KIDS27.map((p, i) => mk(p, 141 + i * 2, 0.66)), kids = KIDS.map((p, i) => mk(p, 81 + i * 2, 0.68)), modern = MODERN.map((p, i) => mk(p, 91 + i * 2));
  const people = [sep, kaasen, rohn, welch, nurse, mother, child, ...mushers, ...folk, ...nyc, ...press, director, cameraman, crew, barker, seller, kimble, tubist, drummer, keeper, ...la, ...kids27, ...kids, ...modern];
  const mkDog = (o) => { const d = new Dog(o); scene.add(d.root); actor(d.root); return d; };
  const balto = mkDog({ palette: 'balto', seed: 4, scale: 1.0 });
  const togo = mkDog({ palette: 'togo', seed: 1, scale: 0.95 });
  const TEAMP = ['grey', 'wolf', 'red', 'black', 'grey', 'cream', 'wolf', 'black'];
  const packs = TEAMP.map((p, i) => mkDog({ palette: p, seed: 10 + i, scale: 0.92 + hash(i, 3) * 0.12 }));
  const liteDogs = Array.from({ length: 12 }, (_, i) => mkDog({ palette: ['grey', 'wolf', 'red', 'black', 'cream'][i % 5], seed: 40 + i, scale: 0.95, lite: true }));
  const bronzeBalto = new Dog({ palette: 'bronze', seed: 5, scale: 1.25 });
  const allDogs = [balto, togo, ...packs, ...liteDogs];
  // Kaasen's gloves come off to dig for the serum: his hand materials, so a shot can turn them bare
  const kaasenHands = []; kaasen.root.traverse((o) => { if (o.isMesh && o.material && o.material.color && o.material.color.getHexString() === '4a3424' && !kaasenHands.includes(o.material)) kaasenHands.push(o.material); });

  // props
  const sled1 = A.sled(), sled2 = A.sled({ wood: '#7a5430', bag: '#8a9a7a' });
  const liteSleds = Array.from({ length: 2 }, (_, i) => A.sled({ wood: ['#8a5e34', '#6a4a2a'][i], bag: ['#a87a5a', '#7a8a9a'][i] }));
  const woodSled = A.sled({ wood: '#7a5a3a', bag: '#6a5040' });
  for (let i = 0; i < 8; i++) { const l = outline(mesh(new THREE.CylinderGeometry(0.085, 0.085, 1.15, 8), toonMat(i % 2 ? '#8a6038' : '#a07040')), 0.008); l.rotation.x = Math.PI / 2; l.position.set(-0.19 + (i % 3) * 0.19, 0.66 + Math.floor(i / 3) * 0.15, -0.2); woodSled.group.add(l); }
  for (const s of [sled1, sled2, ...liteSleds, woodSled]) { scene.add(s.group); actor(s.group); }
  const bundle = A.serumBundle();
  const lantern = new THREE.Group();
  { lantern.add(box(0.16, 0.04, 0.16, '#3a3a3a', 0, 0, 0, 0.004)); lantern.add(box(0.16, 0.04, 0.16, '#3a3a3a', 0, 0.26, 0, 0.004)); const gl = mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.22, 12), new THREE.MeshBasicMaterial({ color: '#ffd890', toneMapped: false }), { cast: false }); gl.position.y = 0.13; lantern.add(gl); const h = mesh(new THREE.TorusGeometry(0.07, 0.01, 6, 14, Math.PI), toonMat('#2a2a2a')); h.position.y = 0.28; lantern.add(h); }
  const megaphone = new THREE.Group(); { const m = outline(mesh(new THREE.CylinderGeometry(0.15, 0.03, 0.45, 16, 1, true), toonMat('#e8e0d0', { side: THREE.DoubleSide })), 0.006); m.rotation.x = Math.PI / 2; m.position.z = 0.22; megaphone.add(m); }
  const bag = box(0.34, 0.24, 0.16, '#3a2418', 0, 0, 0, 0.006);
  const cash = new THREE.Group(); for (let i = 0; i < 3; i++) cash.add(box(0.17, 0.012, 0.08, '#8ab88a', 0, i * 0.013, (i - 1) * 0.01, 0.003));
  const peanuts = box(0.1, 0.14, 0.06, '#e8d8b0', 0, 0, 0, 0.004);
  const vial = new THREE.Group(); { vial.add(outline(mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.16, 14), toonMat('#bfe6ff', { emissive: '#2a4a5a', transparent: true, opacity: 0.85 })), 0.005)); vial.add(box(0.07, 0.04, 0.07, '#c8322a', 0, 0.1, 0, 0.004)); }
  const hammers = [0, 1, 2].map(() => { const g = new THREE.Group(); g.add(box(0.04, 0.34, 0.04, '#8a5a34', 0, 0.17, 0, 0.004)); g.add(box(0.15, 0.07, 0.07, '#5a5a62', 0, 0.36, 0, 0.005)); return g; });
  const mkPig = () => { const g = new THREE.Group(), pk = toonMat('#f4a0b8'); const b = outline(mesh(new THREE.SphereGeometry(0.16, 18, 14), pk), 0.008); b.scale.set(1, 0.9, 1.25); b.position.y = 0.17; g.add(b);
    const sn = outline(mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.05, 14), toonMat('#f088a8')), 0.005); sn.rotation.x = Math.PI / 2; sn.position.set(0, 0.17, 0.21); g.add(sn);
    for (const s of [-1, 1]) { const e = outline(mesh(new THREE.ConeGeometry(0.04, 0.07, 8), pk), 0.004); e.position.set(s * 0.08, 0.31, 0.08); g.add(e); const ey = mesh(new THREE.SphereGeometry(0.016, 8, 6), toonMat('#1a1a1a')); ey.position.set(s * 0.065, 0.23, 0.17); g.add(ey); }
    for (const [x, z] of [[-0.08, -0.1], [0.08, -0.1], [-0.08, 0.1], [0.08, 0.1]]) g.add(box(0.05, 0.06, 0.05, '#f088a8', x, 0.03, z, 0.003));
    g.add(box(0.08, 0.012, 0.014, '#5a2a3a', 0, 0.32, 0, 0)); return g; };
  const pigs = [0, 1, 2].map(mkPig);
  const tuba = new THREE.Group(); { const t = outline(mesh(new THREE.TorusGeometry(0.2, 0.05, 10, 24), toonMat('#d8a830')), 0.006); tuba.add(t); const bell = outline(mesh(new THREE.CylinderGeometry(0.24, 0.06, 0.38, 18, 1, true), toonMat('#e8b840', { side: THREE.DoubleSide })), 0.006); bell.position.set(0.1, 0.34, 0); bell.rotation.z = -0.3; tuba.add(bell); }
  const drum = new THREE.Group(); { const d = outline(mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.24, 20), toonMat('#c8322a')), 0.008); d.rotation.x = Math.PI / 2; drum.add(d); for (const z of [-0.125, 0.125]) { const h = mesh(new THREE.CircleGeometry(0.21, 20), toonMat('#f4ecd8', { side: THREE.DoubleSide }), { cast: false }); h.position.z = z; drum.add(h); } }
  const phone = box(0.08, 0.15, 0.015, '#1a1a22', 0, 0, 0, 0.003);
  const bowl = outline(mesh(new THREE.CylinderGeometry(0.17, 0.12, 0.09, 16, 1, true), toonMat('#9aa0a8', { side: THREE.DoubleSide })), 0.005);
  const camProp = () => { const g = new THREE.Group(); g.add(box(0.26, 0.22, 0.3, '#1e1e22', 0, 0, 0, 0.008)); const l = mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.12, 14), toonMat('#3a3a3a')); l.rotation.x = Math.PI / 2; l.position.z = 0.2; g.add(outline(l, 0.006)); const gl = mesh(new THREE.CircleGeometry(0.045, 14), toonMat('#7ab0d0', { emissive: '#1a3040' })); gl.position.z = 0.262; g.add(gl); return g; };
  const cams = [camProp(), camProp()];
  const props = [bundle, lantern, megaphone, bag, cash, peanuts, vial, ...hammers, ...pigs, tuba, drum, phone, bowl, ...cams];
  for (const p of props) scene.add(p);

  // ================================================================ Seppala's kennel at Little Creek (day, dusk and night)
  const kn = G.kennel;
  const kennelWin = { m: null };
  {
    A.snowField(kn, { seed: 4, repeat: 140 });
    K.patch(kn, 400, 4.5, (c, W, H) => { c.fillStyle = '#e2e8f0'; c.fillRect(0, 0, W, H); c.fillStyle = 'rgba(150,160,180,0.35)'; for (let i = 0; i < 60; i++) c.fillRect(0, H * (0.2 + 0.6 * hash(i, 4)), W, 2); }, { x: 0, z: 7, y: 0.012, res: [1024, 64] });
    A.snowHills(kn, { seed: 3, n: 20, dist: 340, h: [24, 70] });
    const cab = A.logCabin({ w: 7, d: 5.5, seed: 2 }); cab.position.set(-2, 0, -9); kn.add(cab); kennelWin.m = cab.userData.window; kn.userData.chimney = cab.userData.chimney.clone().add(V(-2, 0, -9));
    const nb = A.logCabin({ w: 6, d: 5, seed: 7, door: '#8a2a22' }); nb.position.set(17, 0, -8); kn.add(nb); kn.userData.nbChimney = nb.userData.chimney.clone().add(V(17, 0, -8));
    const xs = [-11, -9.4, -7.8, -6.2]; for (const [i, x] of xs.entries()) { const h = A.dogHouse(['#8a5a34', '#7a6a4a', '#9a4a34', '#6a5a4a'][i]); h.position.set(x, 0, -3.6); kn.add(h); }
    A.woodFence(kn, [[2, -5], [8, -5], [8, 0.5], [2, 0.5], [2, -5]], { h: 0.9, gap: 1.5 });
    A.woodFence(kn, [[12.5, -4.5], [12.5, 2], [21.5, 2], [21.5, -4.5]], { h: 1.05, gap: 1.1, color: '#e8e0d0' });
    const sl = A.sled(); sl.group.position.set(-6.5, 0.6, -6.1); sl.group.rotation.set(-1.1, 0.1, 0); kn.add(sl.group);
    for (let i = 0; i < 8; i++) { const p = A.pole(7); p.position.set(-60 + i * 22, 0, 10.5); kn.add(p); }
    for (let i = 0; i < 18; i++) { const g = WR.deadTree(i + 2, 0.35 + hash(i, 1) * 0.25); g.position.set(-30 + hash(i, 2) * 70, 0, -16 - hash(i, 3) * 20); kn.add(g); }
    A.drifts(kn, Array.from({ length: 20 }, (_, i) => [-40 + hash(i, 1) * 80, -14 - hash(i, 2) * 30, 3 + hash(i, 3) * 5, 2 + hash(i, 4) * 3, 0.5, hash(i, 5) * 3]), { seed: 9 });
    WR.rocks(kn, [[24, 4, 0.6], [-14, 3, 0.5], [9, 3.2, 0.4]], '#6a6a72', { seed: 2 });
  }
  const roadPath = (d) => W3('kennel', d, 0, 7);

  // ================================================================ Nome, Front Street (twilight, night and dawn)
  const nm = G.nome;
  const chimneys = [];
  {
    A.snowField(nm, { seed: 6, repeat: 140, base: '#e6ecf4' });
    K.patch(nm, 120, 9, (c, W, H) => { c.fillStyle = '#d8dce4'; c.fillRect(0, 0, W, H); c.fillStyle = 'rgba(120,110,100,0.25)'; for (let i = 0; i < 80; i++) c.fillRect(hash(i, 1) * W, H * (0.15 + 0.7 * hash(i, 2)), 30 + hash(i, 3) * 80, 3); }, { x: 0, z: 0, y: 0.012, res: [1024, 128] });
    const N = [['NOME NUGGET', '#8a9aa8'], ['GENERAL STORE', '#c8a878'], ['HARDWARE', '#b86a4a'], ['BAKERY', '#d8c8a0'], ['DRUG STORE', '#7a8a6a'], ['HOTEL', '#a87a5a'], ['BANK', '#9a8a7a'], ['POST OFFICE', '#c8b898'], ['OUTFITTERS', '#8a6a5a'], ['CAFE', '#b8a070']];
    N.forEach(([s, col], i) => { const b = A.falseFront({ w: 6.6 + hash(i, 1) * 1.6, h: 6.2 + hash(i, 2) * 2.2, d: 9, color: col, signTxt: s, seed: i + 1, lit: 0.6 }); b.position.set(-38 + i * 8, 0, -7.2); nm.add(b); chimneys.push(V(-38 + i * 8 + 1.5, 7.5, -12)); });
    const S = [['SALOON & POOL', '#a86a5a'], ['LAUNDRY', '#c8c0a8'], ['MEAT MARKET', '#8a6a4a'], ['THEATRE', '#7a4a5a'], ['JEWELER', '#b8a888'], ['BARBER', '#9aa8b0']];
    S.forEach(([s, col], i) => { const b = A.falseFront({ w: 7, h: 6 + hash(i, 4) * 2, d: 8, color: col, signTxt: s, seed: i + 30, lit: 0.6 }); b.position.set(-34 + i * 9.5, 0, 7.2); b.rotation.y = Math.PI; nm.add(b); chimneys.push(V(-34 + i * 9.5, 7.2, 12)); });
    const hosp = A.falseFront({ w: 11, h: 8.6, d: 12, color: '#e8e2d2', trim: '#3a4a6a', signTxt: 'HOSPITAL', signFg: '#c8222a', seed: 50, lit: 0.9 }); hosp.position.set(46, 0, -7.5); hosp.rotation.y = -0.25; nm.add(hosp);
    const ch = A.church(); ch.position.set(-6, 0, -34); ch.rotation.y = 0.2; nm.add(ch);
    for (let i = 0; i < 9; i++) { const p = A.pole(7.4); p.position.set(-40 + i * 11, 0, -3.6); nm.add(p); }
    for (let i = 0; i < 26; i++) { const c = A.logCabin({ w: 5 + hash(i, 1) * 2, d: 4.5, seed: 60 + i, lit: hash(i, 3) > 0.4 }); c.position.set(-70 + (i % 13) * 12 + hash(i, 2) * 4, 0, i < 13 ? -26 - hash(i, 4) * 10 : -44 - hash(i, 5) * 8); c.rotation.y = (hash(i, 6) - 0.5) * 0.6; nm.add(c); if (i % 3 === 0) chimneys.push(c.position.clone().add(V(1.5, 4.8, -1))); }
    const sea = mesh(new THREE.PlaneGeometry(1600, 600), K.std('#ffffff', { map: A.iceTex({ seed: 9, repeat: 40 }) }), { cast: false }); sea.rotation.x = -Math.PI / 2; sea.position.set(0, 0.005, 330); nm.add(sea);
    A.drifts(nm, Array.from({ length: 30 }, (_, i) => [-42 + i * 3, (i % 2 ? -4.2 : 4.4) + hash(i, 1) * 0.4, 1.4 + hash(i, 2), 0.7, 0.45, hash(i, 3)]), { seed: 4 });
    A.snowHills(nm, { seed: 5, n: 16, dist: 300, arc: Math.PI * 1.2, center: 0, h: [30, 80] });
  }


  // Seppala's woodpile, for the dog he thinks is slow
  { const wp = new THREE.Group(); for (let i = 0; i < 14; i++) { const l = outline(mesh(new THREE.CylinderGeometry(0.12, 0.12, 1.2, 8), toonMat(i % 2 ? '#8a6038' : '#a07040')), 0.008); l.rotation.z = Math.PI / 2; const row = Math.floor(i / 5); l.position.set(0, 0.12 + row * 0.22, -0.5 + (i % 5) * 0.25 + (row % 2) * 0.12); wp.add(l); } wp.position.set(-5.2, 0, -6.2); kn.add(wp); }
  // Nome: a street clock, and a sick child's home with a quarantine notice on the door
  const clockTex = canvasTex(256, 256, (c, W, H) => { c.fillStyle = '#f6f0e0'; c.beginPath(); c.arc(128, 128, 120, 0, 7); c.fill(); c.lineWidth = 12; c.strokeStyle = '#1a1a1a'; c.stroke();
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; c.lineWidth = 8; c.beginPath(); c.moveTo(128 + Math.sin(a) * 94, 128 - Math.cos(a) * 94); c.lineTo(128 + Math.sin(a) * 110, 128 - Math.cos(a) * 110); c.stroke(); }
    c.lineCap = 'round'; const hand = (a, l, w) => { c.lineWidth = w; c.beginPath(); c.moveTo(128, 128); c.lineTo(128 + Math.sin(a) * l, 128 - Math.cos(a) * l); c.stroke(); }; hand((5.5 / 12) * Math.PI * 2, 58, 13); hand(Math.PI, 92, 8); });
  { const clock = new THREE.Group(); clock.add(box(0.16, 3.4, 0.16, '#2a2a2a', 0, 1.7, 0, 0.006)); const b = outline(mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.16, 32), toonMat('#2a2a2a')), 0.006); b.rotation.x = Math.PI / 2; b.position.y = 3.7; clock.add(b);
    const f = mesh(new THREE.CircleGeometry(0.42, 32), toonMat('#ffffff', { map: clockTex, emissive: '#3a3020' }), { cast: false }); f.position.set(0, 3.7, 0.085); clock.add(f); clock.position.set(24.2, 0, -2.6); clock.rotation.y = 1.38; nm.add(clock); }
  const home = A.logCabin({ w: 6, d: 5, seed: 71, lit: true, door: '#6a3a2a' }); home.position.set(-56, 0, 2); home.rotation.y = Math.PI / 2; nm.add(home);
  { const q = F.sign(['QUARANTINE', 'DIPHTHERIA'], 0.95, 0.62, { bg: '#ffd43b', fg: '#c8222a', border: 14, font: '900 92px "DejaVu Sans"' }); q.position.set(-1.08, 1.5, 2.74); home.add(outline(q, 0.005)); }
  // ================================================================ the trail inland: spruce forest, a frozen river and a roadhouse
  const tr = G.trail;
  const roadhouse = A.logCabin({ w: 8, d: 6, seed: 12, sign: ['BLUFF ROADHOUSE'] });
  {
    A.snowField(tr, { seed: 11, repeat: 140 });
    const river = mesh(new THREE.PlaneGeometry(800, 24), K.std('#ffffff', { map: A.iceTex({ seed: 4, repeat: 30 }) }), { cast: false }); river.rotation.x = -Math.PI / 2; river.position.set(0, 0.01, -32); tr.add(river);
    K.patch(tr, 600, 3.2, (c, W, H) => { c.fillStyle = '#dfe6ee'; c.fillRect(0, 0, W, H); c.fillStyle = 'rgba(140,150,170,0.4)'; for (let i = 0; i < 60; i++) c.fillRect(0, H * (0.2 + 0.6 * hash(i, 4)), W, 2); }, { x: 0, z: 0, y: 0.013, res: [1024, 64] });
    const sp = []; for (let i = 0; i < 160; i++) { const x = -150 + hash(i, 1) * 300, z = (i % 2 ? 1 : -1) * (6 + hash(i, 2) * 12); if (z < -18 && z > -46) continue; if (Math.abs(x - 6) < 8 && z < 0 && z > -12) continue; if (Math.abs(x + 40) < 8 && z < 0) continue; if (x > 38 && x < 70 && z < 0) continue; sp.push([x, z, 1.4 + hash(i, 3) * 1.6]); }
    for (let i = 0; i < 70; i++) sp.push([-150 + hash(i, 4) * 300, -50 - hash(i, 5) * 40, 1.6 + hash(i, 6) * 1.6]);
    for (let i = 0; i < 24; i++) { const x = -150 + hash(i, 7) * 300; if (x > 30 && x < 70) continue; sp.push([x, -18.5 - hash(i, 8) * 1.2, 1.0 + hash(i, 9)]); }
    A.spruces(tr, sp, 3);
    roadhouse.position.set(6, 0, -8); tr.add(roadhouse);
    A.snowHills(tr, { seed: 7, n: 20, dist: 320, h: [40, 110] });
    A.drifts(tr, Array.from({ length: 24 }, (_, i) => [-60 + i * 5, (i % 2 ? 2.4 : -2.4) + hash(i, 1) * 0.5, 1.5 + hash(i, 2), 0.8, 0.35, hash(i, 3)]), { seed: 2 });
  }
  const trailPath = (d) => W3('trail', d, 0, 0.6 * Math.sin(d / 18));
  const riverPath = (d) => W3('trail', d, 0, -32 + 3 * Math.sin(d / 30));

  // ================================================================ Central Park, December 1925
  const pk = G.park;
  const baltoRock = new THREE.Group();
  {
    const grass = canvasTex(512, 512, (c, W, H) => { c.fillStyle = '#d8dcd4'; c.fillRect(0, 0, W, H); for (let i = 0; i < 1600; i++) { c.fillStyle = hash(i, 1) > 0.6 ? 'rgba(120,130,90,0.5)' : 'rgba(255,255,255,0.7)'; c.fillRect(hash(i, 2) * W, hash(i, 3) * H, 3 + hash(i, 4) * 8, 2 + hash(i, 5) * 4); } }, { repeat: [120, 120] });
    const g = mesh(new THREE.PlaneGeometry(1600, 1600), K.std('#ffffff', { map: grass }), { cast: false }); g.rotation.x = -Math.PI / 2; pk.add(g);
    K.patch(pk, 4, 60, (c, W, H) => { c.fillStyle = '#b8b0a0'; c.fillRect(0, 0, W, H); }, { x: 5.5, z: 0, y: 0.012, res: [64, 512] });
    const rock = mesh(K.blobGeo(1, 33, 3, 0.18), K.std('#7a7670', { flatShading: true })); rock.scale.set(2.4, 1.3, 2.0); rock.position.y = 0.2; baltoRock.add(rock);
    baltoRock.add(bronzeBalto.root); bronzeBalto.root.position.set(0, 1.25, 0.1); bronzeBalto.root.rotation.y = 0.35;
    const plq = F.sign(['BALTO'], 0.8, 0.3, { bg: '#b8903a', fg: '#3a2a10', border: 10, font: '900 120px "DejaVu Serif", serif' }); plq.position.set(0.3, 0.5, 2.18); plq.rotation.x = -0.25; baltoRock.add(outline(plq, 0.004));
    pk.add(baltoRock);
    for (let i = 0; i < 26; i++) { const t = WR.deadTree(i + 9, 1.4 + hash(i, 1) * 0.8); const a = hash(i, 2) * 6.28, r = 9 + hash(i, 3) * 26; t.position.set(Math.cos(a) * r, 0, -Math.abs(Math.sin(a)) * r - 3); pk.add(t); }
    for (let i = 0; i < 4; i++) { const l = P.gasLamp(); l.position.set(4.2, 0, -10 + i * 7); pk.add(l); }
    for (let i = 0; i < 2; i++) { const b = WR.bench('#2a3a2a'); b.position.set(-5.5 + i * 11, 0, 5.5); b.rotation.y = Math.PI + (i ? 0.3 : -0.3); pk.add(b); }
    for (let i = 0; i < 9; i++) { const t = A.nyTower({ w: 14 + hash(i, 1) * 10, h: 40 + hash(i, 2) * 50, d: 14, color: ['#a8826a', '#b8a890', '#8a6a5a', '#c8b8a0'][i % 4], seed: i + 3, lit: 0.15 }); t.position.set(-90 + i * 24, 0, -110 - hash(i, 3) * 30); pk.add(t); }
  }


  // Port Safety: the last roadhouse before Nome, dark and asleep; the Topkok river crossing, with overflow under the snow
  const portHouse = A.logCabin({ w: 7, d: 5.5, seed: 21, sign: ['PORT SAFETY'], lit: false }); portHouse.position.set(-40, 0, -8); tr.add(portHouse);
  const portWin = W3('trail', -40 + 1.54, 1.35, -8 + 2.95);
  const overTex = canvasTex(256, 256, (c, W, H) => { const g = c.createRadialGradient(W / 2, H / 2, 10, W / 2, H / 2, W / 2); g.addColorStop(0, '#22344a'); g.addColorStop(0.75, '#3a5068'); g.addColorStop(1, 'rgba(200,220,235,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 50; i++) { c.fillStyle = `rgba(170,200,230,${0.15 + 0.25 * hash(i, 1)})`; c.beginPath(); c.ellipse(W * (0.2 + 0.6 * hash(i, 2)), H * (0.2 + 0.6 * hash(i, 3)), 8 + hash(i, 4) * 24, 2 + hash(i, 5) * 5, 0, 0, 7); c.fill(); } });
  const overflow = [];
  for (let i = 0; i < 6; i++) { const p = mesh(new THREE.CircleGeometry(1, 32), new THREE.MeshToonMaterial({ map: overTex, transparent: true, emissive: '#0a1824', emissiveIntensity: 0.6 }), { cast: false }); p.rotation.x = -Math.PI / 2; p.scale.set(3.2 + hash(i, 1) * 2.4, 2.2 + hash(i, 2) * 1.6, 1); p.position.set(31 + i * 4.0 + hash(i, 3) * 1.5, 0.02, -24.5 - hash(i, 4) * 6); tr.add(p); overflow.push(p); }
  const crossPath = (d) => W3('trail', 45 - 0.04 * d, 0, -6 - d);                                      // straight down the bank to the river
  const bankPath = (d) => W3('trail', 36 + d, 0, -17.5 - 9 * sstep(20, 32, d));                       // along the bank, then over where the ice holds
  const seep = mesh(new THREE.CircleGeometry(1, 32), new THREE.MeshToonMaterial({ map: overTex, transparent: true, emissive: '#0a1824', emissiveIntensity: 0.5, depthWrite: false }), { cast: false });

  scene.add(seep);

  // ================================================================ a vaudeville theatre (the fame, and the curtain coming down)
  const stg = G.stage;
  const curtain = new THREE.Group();
  const drapeGeo = (w, h, folds, amp = 0.18) => { const g = new THREE.PlaneGeometry(w, h, folds * 6, 1); const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, amp * Math.sin((p.getX(i) / w) * folds * Math.PI * 2)); g.computeVertexNormals(); return g; };
  const spotMat = new THREE.MeshBasicMaterial({ color: '#fff2cc', transparent: true, opacity: 0.16, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false });
  const spot = mesh(new THREE.ConeGeometry(1.5, 1, 32, 1, true), spotMat, { cast: false }); spot.geometry.translate(0, -0.5, 0);
  const poolMat = new THREE.MeshBasicMaterial({ color: '#fff0c0', transparent: true, opacity: 0.4, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
  const pool = mesh(new THREE.CircleGeometry(1.5, 32), poolMat, { cast: false }); pool.rotation.x = -Math.PI / 2;
  const ghost = new THREE.Group();
  const STG_Y = 1.15, PED = V(0, STG_Y + 0.62, -4.2);
  {
    const floor = mesh(new THREE.PlaneGeometry(60, 60), toonMat('#3a2418'), { cast: false }); floor.rotation.x = -Math.PI / 2; stg.add(floor);
    const wallM = toonMat('#5e1a20');
    stg.add(box(26, 13, 0.3, wallM, 0, 6.5, -9, 0)); stg.add(box(0.3, 13, 32, wallM, -13, 6.5, 6, 0)); stg.add(box(0.3, 13, 32, wallM, 13, 6.5, 6, 0)); stg.add(box(26, 0.3, 32, '#2a1418', 0, 13, 6, 0)); stg.add(box(26, 13, 0.3, wallM, 0, 6.5, 21, 0));
    stg.add(box(26, 3.6, 0.3, wallM, 0, 11.2, -0.9, 0));
    // the stage and its apron, boards and footlights
    stg.add(box(17, STG_Y - 0.06, 10, '#4a2a1a', 0, (STG_Y - 0.06) / 2, -4, 0.014));
    const boards = canvasTex(512, 512, (c, W, H) => { c.fillStyle = '#a8703e'; c.fillRect(0, 0, W, H); for (let i = 0; i < 16; i++) { c.fillStyle = i % 2 ? 'rgba(90,50,20,0.18)' : 'rgba(255,220,170,0.08)'; c.fillRect(0, i * 32, W, 30); c.fillStyle = 'rgba(60,30,10,0.5)'; c.fillRect(0, i * 32 + 30, W, 2); } }, { repeat: [3, 3] });
    const bf = mesh(new THREE.PlaneGeometry(17, 10), toonMat('#ffffff', { map: boards }), { cast: false }); bf.rotation.x = -Math.PI / 2; bf.position.set(0, STG_Y - 0.06 + 0.005, -4); stg.add(bf);
    for (let i = 0; i < 15; i++) { const b = mesh(new THREE.SphereGeometry(0.08, 10, 8), new THREE.MeshBasicMaterial({ color: '#ffe0a0', toneMapped: false }), { cast: false }); b.position.set(-7 + i, STG_Y + 0.02, 0.8); stg.add(b); }
    stg.add(box(15, 0.16, 0.12, '#2a1a10', 0, STG_Y - 0.02, 0.95, 0.004));
    // gilded proscenium, drapes and valance
    const gold = toonMat('#c9a03a');
    stg.add(box(1.3, 9.6, 0.9, gold, -8.4, 4.8, -1.0, 0.014)); stg.add(box(1.3, 9.6, 0.9, gold, 8.4, 4.8, -1.0, 0.014)); stg.add(box(18.1, 1.4, 0.9, gold, 0, 9.3, -1.0, 0.014));
    const velvet = toonMat('#b01e2a', { side: THREE.DoubleSide });
    for (const s of [-1, 1]) { const d = outline(mesh(drapeGeo(2.6, 8.2, 4), velvet), 0.012); d.position.set(s * 6.5, STG_Y + 4.1 - 0.05, -1.6); stg.add(d); }
    const val = outline(mesh(drapeGeo(16, 1.3, 12, 0.12), velvet), 0.012); val.position.set(0, 8.2, -1.55); stg.add(val);
    const fc = outline(mesh(drapeGeo(11.4, 7.4, 9), velvet), 0.012); fc.position.y = 3.7; curtain.add(fc); curtain.position.set(0, STG_Y, -1.9); stg.add(curtain);
    // the painted backdrop: snowy mountains, for the hero of the north
    const bd = canvasTex(1024, 512, (c, W, H) => { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#2a4a8a'); g.addColorStop(1, '#a8c8e8'); c.fillStyle = g; c.fillRect(0, 0, W, H);
      c.fillStyle = '#f4f8fc'; c.strokeStyle = '#5a7090'; c.lineWidth = 6; for (const [x, w, h] of [[120, 320, 300], [420, 420, 380], [760, 360, 280]]) { c.beginPath(); c.moveTo(x - w / 2, H); c.lineTo(x, H - h); c.lineTo(x + w / 2, H); c.closePath(); c.fill(); c.stroke(); }
      c.fillStyle = '#ffffff'; for (let i = 0; i < 80; i++) { c.beginPath(); c.arc(hash(i, 1) * W, hash(i, 2) * H * 0.7, 2 + hash(i, 3) * 3, 0, 7); c.fill(); } });
    const bdm = mesh(new THREE.PlaneGeometry(15, 7.5), toonMat('#ffffff', { map: bd }), { cast: false }); bdm.position.set(0, STG_Y + 3.75, -8.7); stg.add(bdm);
    // the pedestal, centre stage
    stg.add(cylM(0.62, 0.7, 0.6, '#2a4a8a', 0, STG_Y + 0.3, -4.2)); stg.add(cylM(0.72, 0.72, 0.06, '#c9a03a', 0, STG_Y + 0.62, -4.2));
    // the house: rows of seats, a balcony rail, wall lamps
    for (let r = 0; r < 7; r++) for (let i = 0; i < 15; i++) { const x = -7 + i, z = 3.0 + r * 1.3; if (Math.abs(x) < 0.6) continue; stg.add(box(0.8, 0.5, 0.7, '#8a1a22', x, 0.45 + r * 0.12, z, 0.006)); stg.add(box(0.8, 0.8, 0.14, '#7a1620', x, 0.75 + r * 0.12, z + 0.35, 0.006)); }
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const l = mesh(new THREE.SphereGeometry(0.2, 12, 10), new THREE.MeshBasicMaterial({ color: '#ffd8a0', toneMapped: false }), { cast: false }); l.position.set(s * 12.7, 5, 3 + i * 5); stg.add(l); }
    stg.add(box(26, 1.0, 0.4, gold, 0, 6.2, 12, 0.012)); stg.add(box(26, 0.3, 7, '#3a1418', 0, 5.6, 15.5, 0));
    // the ghost light: a bare bulb on a stand, left on when the show is over
    ghost.add(box(0.05, 1.7, 0.05, '#2a2a2a', 0, 0.85, 0, 0.004)); ghost.add(box(0.5, 0.05, 0.5, '#2a2a2a', 0, 0.02, 0, 0.004));
    const gb = mesh(new THREE.SphereGeometry(0.09, 12, 10), new THREE.MeshBasicMaterial({ color: '#fff0c8', toneMapped: false }), { cast: false }); gb.position.y = 1.78; ghost.add(gb);
    ghost.position.set(1.4, STG_Y, -0.6); stg.add(ghost);
  }
  stg.add(spot); stg.add(pool);
  function spotOn(k, target = PED, from = V(0, 11.5, 9)) {
    spot.visible = pool.visible = k > 0.01; spotMat.opacity = 0.16 * k; poolMat.opacity = 0.4 * k;
    const a = from, b = V(target.x, STG_Y + 0.66, target.z), d = b.clone().sub(a);
    spot.position.copy(from); spot.quaternion.setFromUnitVectors(V(0, -1, 0), d.clone().normalize()); spot.scale.set(1, d.length(), 1);
    pool.position.set(target.x, STG_Y + 0.66 + 0.01, target.z);
  }

  // ================================================================ a Hollywood sound stage: fake snow, lights, a hand-cranked camera
  const sd = G.studio;
  const filmCam = new THREE.Group();
  {
    const fl = mesh(new THREE.PlaneGeometry(80, 80), toonMat('#7a7670'), { cast: false }); fl.rotation.x = -Math.PI / 2; sd.add(fl);
    const wm = toonMat('#3a3a42'); sd.add(box(40, 14, 0.4, wm, 0, 7, -14, 0)); sd.add(box(0.4, 14, 30, wm, -20, 7, 0, 0)); sd.add(box(0.4, 14, 30, wm, 20, 7, 0, 0)); sd.add(box(40, 14, 0.4, wm, 0, 7, 15, 0));
    for (let i = 0; i < 5; i++) sd.add(box(40, 0.3, 0.3, '#2a2a30', 0, 12, -12 + i * 6, 0.006));
    // the "Alaska" set: a snow floor, cardboard spruces, a painted sky
    sd.add(box(13, 0.25, 8, '#f2f6fa', 0, 0.12, -6.5, 0.012));
    const sky = canvasTex(1024, 512, (c, W, H) => { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#5a7ab8'); g.addColorStop(1, '#d8e4f0'); c.fillStyle = g; c.fillRect(0, 0, W, H);
      c.fillStyle = '#f8fbff'; c.strokeStyle = '#8a9ab8'; c.lineWidth = 5; for (const [x, w, h] of [[160, 380, 260], [520, 480, 340], [860, 340, 240]]) { c.beginPath(); c.moveTo(x - w / 2, H); c.lineTo(x - w * 0.1, H - h * 0.8); c.lineTo(x, H - h); c.lineTo(x + w * 0.15, H - h * 0.75); c.lineTo(x + w / 2, H); c.closePath(); c.fill(); c.stroke(); } });
    const back = mesh(new THREE.PlaneGeometry(15, 7), toonMat('#ffffff', { map: sky }), { cast: false }); back.position.set(0, 3.5, -10.4); sd.add(back);
    for (const x of [-7.2, 7.2]) sd.add(box(0.12, 7, 0.12, '#8a6a4a', x, 3.5, -10.5, 0.006));
    A.spruces(sd, [[-4.6, -8.6, 1.3], [4.8, -8.2, 1.5], [-5.6, -5.0, 0.9], [5.2, -4.6, 1.0], [2.4, -9.4, 1.1]], 5);
    // studio lamps on stands
    for (const [x, z, ry] of [[-6.5, -0.5, -0.6], [6.8, 0.2, 0.6], [-3.6, 3.2, -0.25]]) { const l = new THREE.Group(); l.add(box(0.08, 3.2, 0.08, '#2a2a2a', 0, 1.6, 0, 0.005)); const hd = box(0.8, 0.7, 0.5, '#3a3a40', 0, 3.3, 0, 0.008); hd.rotation.x = 0.35; l.add(hd);
      const face = mesh(new THREE.PlaneGeometry(0.66, 0.56), new THREE.MeshBasicMaterial({ color: '#fff6d8', toneMapped: false }), { cast: false }); face.position.set(0, 3.22, 0.26); face.rotation.x = 0.35; l.add(face); l.position.set(x, 0, z); l.rotation.y = Math.PI + ry; sd.add(l); }
    // the camera on its tripod
    for (let i = 0; i < 3; i++) { const a = i * 2.09; const leg = box(0.04, 1.55, 0.04, '#5a3a22', Math.sin(a) * 0.28, 0.74, Math.cos(a) * 0.28, 0.004); leg.rotation.set(Math.cos(a) * 0.2, 0, -Math.sin(a) * 0.2); filmCam.add(leg); }
    filmCam.add(box(0.36, 0.44, 0.52, '#2a2a2e', 0, 1.68, 0, 0.01)); const lens = outline(mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.22, 16), toonMat('#3a3a3a')), 0.006); lens.rotation.x = Math.PI / 2; lens.position.set(0, 1.66, 0.36); filmCam.add(lens);
    for (const z of [-0.13, 0.17]) { const reel = outline(mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.06, 20), toonMat('#3a3a40')), 0.006); reel.rotation.z = Math.PI / 2; reel.position.set(0, 2.06, z); filmCam.add(reel); }
    const crank = new THREE.Group(); crank.add(box(0.03, 0.2, 0.03, '#c8a040', 0, -0.08, 0, 0.003)); crank.position.set(0.22, 1.7, -0.05); filmCam.add(crank); filmCam.userData.crank = crank;
    filmCam.position.set(0.3, 0, 2.6); filmCam.rotation.y = Math.PI; sd.add(filmCam);
    // the director's chair and the ladder for the paper snow
    const ch = new THREE.Group(); ch.add(box(0.6, 0.06, 0.5, '#8a5a34', 0, 0.75, 0, 0.005)); for (const [x, z] of [[-0.27, -0.22], [0.27, -0.22], [-0.27, 0.22], [0.27, 0.22]]) ch.add(box(0.05, 0.75, 0.05, '#6a4024', x, 0.37, z, 0.003));
    const cb = F.sign(['DIRECTOR'], 0.62, 0.3, { bg: '#2a2a2a', fg: '#f4ecd8', border: 0 }); cb.position.set(0, 1.12, -0.25); ch.add(cb); ch.position.set(-2.0, 0, 3.4); ch.rotation.y = Math.PI + 0.3; sd.add(ch);
    const lad = new THREE.Group(); for (const x of [-0.25, 0.25]) lad.add(box(0.06, 3.3, 0.06, '#9a7a4a', x, 1.65, 0, 0.004)); for (let i = 0; i < 8; i++) lad.add(box(0.5, 0.04, 0.05, '#9a7a4a', 0, 0.3 + i * 0.38, 0, 0.003)); lad.position.set(2.8, 0, -4.4); lad.rotation.x = -0.12; sd.add(lad);
  }

  // ================================================================ the sideshow in Los Angeles (outside: palms, a striped tent, banners)
  const fa = G.fair;
  const bannerTex = (title, sub, bg, dog = true) => canvasTex(512, 640, (c, W, H) => { c.fillStyle = bg; c.fillRect(0, 0, W, H); c.strokeStyle = '#1a1a1a'; c.lineWidth = 16; c.strokeRect(8, 8, W - 16, H - 16);
    c.fillStyle = '#ffd43b'; c.strokeStyle = '#1a1a1a'; c.lineWidth = 10; c.font = '900 70px "DejaVu Serif"'; c.textAlign = 'center'; c.textBaseline = 'middle';
    title.split('|').forEach((l, i) => { c.strokeText(l, W / 2, 80 + i * 74); c.fillText(l, W / 2, 80 + i * 74); });
    if (dog) { const cx = W / 2, cy = 380; c.lineWidth = 8; c.fillStyle = '#2a2624'; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(cx + s * 40, cy - 70); c.lineTo(cx + s * 95, cy - 170); c.lineTo(cx + s * 110, cy - 50); c.closePath(); c.fill(); c.stroke(); }
      c.beginPath(); c.ellipse(cx, cy, 120, 105, 0, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#f2ece0'; c.beginPath(); c.ellipse(cx, cy + 50, 62, 48, 0, 0, 7); c.fill();
      c.fillStyle = '#111'; c.beginPath(); c.ellipse(cx, cy + 22, 22, 15, 0, 0, 7); c.fill(); c.fillStyle = '#ffffff'; for (const s of [-1, 1]) { c.beginPath(); c.arc(cx + s * 46, cy - 18, 18, 0, 7); c.fill(); } c.fillStyle = '#4a2a10'; for (const s of [-1, 1]) { c.beginPath(); c.arc(cx + s * 46, cy - 16, 9, 0, 7); c.fill(); } }
    c.fillStyle = '#ffffff'; c.font = '900 50px "DejaVu Sans"'; c.lineWidth = 9; sub.split('|').forEach((l, i) => { c.strokeText(l, W / 2, H - 110 + i * 56); c.fillText(l, W / 2, H - 110 + i * 56); }); });
  const banner = (tex, w, h) => { const g = new THREE.Group(); const p = mesh(new THREE.PlaneGeometry(w, h), toonMat('#ffffff', { map: tex, side: THREE.DoubleSide }), { cast: false }); p.position.y = h / 2 + 1.3; g.add(outline(p, 0.012)); for (const s of [-1, 1]) g.add(box(0.1, h + 1.3, 0.1, '#5a3a22', s * (w / 2 + 0.05), (h + 1.3) / 2, -0.06, 0.005)); return g; };
  {
    K.ground(fa, { base: '#c8a070', specks: ['#b89060', '#d8b080', '#a88050', '#d4a878'], seed: 8, repeat: 120 });
    const tnt = F.tent({ r: 7, h: 4.2, peak: 3.4, stripes: ['#c8322a', '#f4ecd8'] }); tnt.position.set(0, 0, -8); fa.add(tnt);
    fa.add(box(2.6, 3.0, 0.1, '#1a120e', 0, 1.5, -0.95, 0.008));
    const sign1 = F.sign(['SIDESHOW'], 4.2, 0.9, { bg: '#ffd43b', fg: '#c8222a', border: 18, font: '900 180px "DejaVu Serif", serif' }); sign1.position.set(0, 3.55, -0.85); fa.add(outline(sign1, 0.01));
    const b1 = banner(bannerTex('HERO DOGS|OF NOME', 'THE DOGS|THAT SAVED A TOWN', '#2a4a8a'), 2.6, 3.25); b1.position.set(-3.4, 0, 0.2); b1.rotation.y = 0.18; fa.add(b1);
    const b2 = banner(bannerTex('SEE|BALTO!', 'ALIVE!|ONLY 10¢', '#8a2a3a'), 2.6, 3.25); b2.position.set(3.6, 0, 0.4); b2.rotation.y = -0.2; fa.add(b2);
    fa.add(box(0.8, 0.4, 0.7, '#8a6a42', -1.6, 0.2, 1.4, 0.01));
    const booth = F.ticketBooth('10¢'); booth.position.set(5.6, 0, 3.0); booth.rotation.y = -0.6; fa.add(booth);
    F.stringLights(fa, [[-6, 3.9, 1.5], [-3, 4.6, -0.4], [0, 5.4, -0.9], [3, 4.6, -0.4], [6, 3.9, 1.5]], { sag: 0.3, n: 10 });
    F.stringLights(fa, [[-9, 3.4, 6], [-6, 3.9, 1.5]], { sag: 0.3, n: 8 }); F.stringLights(fa, [[6, 3.9, 1.5], [9, 3.4, 6]], { sag: 0.3, n: 8 });
    for (const [x, z, s, sd2] of [[-10, -3, 1.1, 1], [11, -5, 1.2, 2], [-15, -14, 1.3, 3], [16, -15, 1.2, 4], [-8, 9, 1.0, 5], [10, 10, 1.1, 6]]) { const p = WR.palm(sd2, s); p.position.set(x, 0, z); fa.add(p); }
    for (const [x, z, st2] of [[-12, 1, ['#2a5aa8', '#f4ecd8']], [13, 0, ['#2a8a5a', '#f4ecd8']]]) { const t = F.tent({ r: 2.6, h: 2.6, peak: 1.8, stripes: st2 }); t.position.set(x, 0, z); fa.add(t); }
    for (let i = 0; i < 7; i++) { const t = A.nyTower({ w: 14 + hash(i, 1) * 8, h: 10 + hash(i, 2) * 10, d: 12, color: ['#e8d8b8', '#d8c0a0', '#f0e4cc', '#c8b090'][i % 4], seed: i + 60, lit: 0.1, tank: false }); t.position.set(-60 + i * 20, 0, -50 - hash(i, 3) * 10); fa.add(t); }
  }

  // ================================================================ inside the sideshow tent: dim bulbs, sawdust, pens with bars
  const tn = G.tent;
  const PENS = [-4.8, -2.4, 0, 2.4, 4.8], PEN_Z = -5.0;
  {
    const saw = canvasTex(512, 512, (c, W, H) => { c.fillStyle = '#9a7a4e'; c.fillRect(0, 0, W, H); for (let i = 0; i < 2400; i++) { c.fillStyle = hash(i, 1) > 0.5 ? 'rgba(200,170,110,0.6)' : 'rgba(110,80,40,0.5)'; c.fillRect(hash(i, 2) * W, hash(i, 3) * H, 2 + hash(i, 4) * 5, 1 + hash(i, 5) * 2); } }, { repeat: [10, 10] });
    const fl = mesh(new THREE.PlaneGeometry(40, 40), toonMat('#ffffff', { map: saw }), { cast: false }); fl.rotation.x = -Math.PI / 2; tn.add(fl);
    const stripes = canvasTex(512, 64, (c, W, H) => { for (let i = 0; i < 24; i++) { c.fillStyle = i % 2 ? '#7a2a2a' : '#c8b898'; c.fillRect((i / 24) * W, 0, W / 24 + 1, H); } });
    const wall = mesh(new THREE.CylinderGeometry(10, 10, 5, 48, 1, true), toonMat('#ffffff', { map: stripes, side: THREE.BackSide }), { cast: false }); wall.position.y = 2.5; tn.add(wall);
    const roof = mesh(new THREE.ConeGeometry(10.5, 4.5, 48, 1, true), toonMat('#ffffff', { map: stripes, side: THREE.BackSide }), { cast: false }); roof.position.y = 5 + 2.25; tn.add(roof);
    tn.add(cylM(0.12, 0.12, 9.5, '#6a4a2a', 0, 4.75, 2.5));
    // the pens: a plank floor, side boards and a front of iron bars; straw inside
    for (const x of PENS) {
      tn.add(box(2.2, 0.16, 2.0, '#6a4a2a', x, 0.08, PEN_Z, 0.008));
      for (const s of [-1, 1]) tn.add(box(0.08, 1.4, 2.0, '#5a3a22', x + s * 1.1, 0.7, PEN_Z, 0.006));
      tn.add(box(2.3, 1.4, 0.1, '#4a3020', x, 0.7, PEN_Z - 1.0, 0.006));
      tn.add(box(2.3, 0.08, 0.08, '#2a2a2e', x, 1.42, PEN_Z + 1.0, 0.004)); tn.add(box(2.3, 0.08, 0.08, '#2a2a2e', x, 0.2, PEN_Z + 1.0, 0.004));
      for (let i = 0; i < 11; i++) { const b = mesh(new THREE.CylinderGeometry(0.018, 0.018, 1.25, 6), toonMat('#2a2a2e'), { cast: false }); b.position.set(x - 1.0 + i * 0.2, 0.8, PEN_Z + 1.0); tn.add(b); }
      for (let i = 0; i < 7; i++) { const s = mesh(new THREE.CircleGeometry(0.3 + hash(i, x + 9) * 0.25, 7), toonMat('#d8b850'), { cast: false }); s.rotation.x = -Math.PI / 2; s.position.set(x - 0.8 + hash(i, x + 3) * 1.6, 0.17, PEN_Z - 0.8 + hash(i, x + 4) * 1.6); tn.add(s); }
      const bw = outline(mesh(new THREE.CylinderGeometry(0.16, 0.12, 0.08, 16, 1, true), toonMat('#9aa0a8', { side: THREE.DoubleSide })), 0.005); bw.position.set(x + 0.6, 0.2, PEN_Z + 0.55); tn.add(bw);
      const ring = mesh(new THREE.TorusGeometry(0.06, 0.012, 6, 12), toonMat('#3a3a3a')); ring.position.set(x, 0.6, PEN_Z - 0.94); tn.add(ring);
    }
    const s1 = F.sign(['THE DOGS THAT SAVED NOME'], 7.5, 0.8, { bg: '#ffd43b', fg: '#8a1a1a', border: 14, font: '900 120px "DejaVu Serif", serif' }); s1.position.set(0, 2.25, PEN_Z - 0.94); tn.add(outline(s1, 0.008));
    // a rope barrier for the public
    for (let i = 0; i < 6; i++) tn.add(box(0.08, 0.9, 0.08, '#c9a03a', -6 + i * 2.4, 0.45, -2.6, 0.004));
    tn.add(mesh(new THREE.CylinderGeometry(0.025, 0.025, 12, 6).rotateZ(Math.PI / 2).translate(0, 0.82, -2.6), toonMat('#a8222a'), { cast: false }));
    // bare bulbs on cords
    for (let i = 0; i < 6; i++) { const x = -5 + i * 2; tn.add(box(0.01, 2.2, 0.01, '#1a1a1a', x, 5.0, -2.0, 0)); const b = mesh(new THREE.SphereGeometry(0.1, 12, 10), new THREE.MeshBasicMaterial({ color: '#ffd890', toneMapped: false }), { cast: false }); b.position.set(x, 3.85, -2.0); tn.add(b); }
  }

  // ================================================================ Cleveland, 1927: a snowy street, the newspaper's fund, the parade
  const cv = G.cle;
  const fundCv = document.createElement('canvas'); fundCv.width = 512; fundCv.height = 768;
  const fundTex = new THREE.CanvasTexture(fundCv); fundTex.colorSpace = THREE.SRGBColorSpace;
  let fundKey = -1;
  const paintFund = (k) => { const key = Math.round(k * 200); if (key === fundKey) return; fundKey = key; const c = fundCv.getContext('2d'), W = 512, H = 768;
    c.fillStyle = '#f4ecd8'; c.fillRect(0, 0, W, H); c.strokeStyle = '#1a1a1a'; c.lineWidth = 14; c.strokeRect(7, 7, W - 14, H - 14);
    c.fillStyle = '#c8222a'; c.font = '900 76px "DejaVu Serif"'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('BALTO', W / 2, 70); c.fillStyle = '#1a1a1a'; c.font = '900 44px "DejaVu Sans"'; c.fillText('FUND', W / 2, 128);
    c.font = '700 26px "DejaVu Sans"'; c.fillText('BRING THE HERO DOGS', W / 2, 172); c.fillText('HOME TO CLEVELAND!', W / 2, 204);
    const x0 = W / 2, y0 = 650, y1 = 250; c.fillStyle = '#ffffff'; c.lineWidth = 10; c.beginPath(); c.roundRect(x0 - 34, y1 - 20, 68, y0 - y1 + 20, 34); c.fill(); c.stroke(); c.beginPath(); c.arc(x0, y0 + 30, 52, 0, 7); c.fillStyle = '#e8322a'; c.fill(); c.stroke();
    const top = y0 - (y0 - y1) * k; c.fillStyle = '#e8322a'; c.fillRect(x0 - 22, top, 44, y0 - top + 10);
    c.fillStyle = '#1a1a1a'; c.font = '900 26px "DejaVu Sans"'; c.textAlign = 'left'; for (let i = 0; i <= 4; i++) { const y = y0 - (y0 - y1) * i / 4; c.fillRect(x0 + 40, y - 3, 26, 6); c.fillText('$' + (i * 500), x0 + 74, y); }
    c.textAlign = 'center'; c.font = '900 44px "DejaVu Sans"'; c.fillStyle = k >= 1 ? '#2a8a3a' : '#1a1a1a'; c.fillText('$' + Math.round(2000 * k).toLocaleString('en-US'), W / 2 - 90, 470);
    fundTex.needsUpdate = true; };
  paintFund(0.05);
  const jarCoins = new THREE.Group();
  const truck = K.oldTruck({ paint: '#2a4a8a', trim: '#1a1a1a' });
  truck.body.add(box(1.3, 0.85, 1.3, '#c8222a', 0, 1.47, -1.25, 0.012)); truck.body.add(box(1.42, 0.1, 1.42, '#f4ecd8', 0, 1.92, -1.25, 0.008));
  {
    A.snowField(cv, { seed: 14, repeat: 140, base: '#e2e6ec' });
    K.patch(cv, 300, 9, (c, W, H) => { c.fillStyle = '#c8ccd2'; c.fillRect(0, 0, W, H); c.fillStyle = 'rgba(90,90,100,0.35)'; for (let i = 0; i < 6; i++) c.fillRect(0, H * (0.25 + 0.1 * i), W, 3); }, { x: 0, z: 0, y: 0.012, res: [1024, 128] });
    for (const z of [-5.6, 5.6]) cv.add(box(300, 0.18, 2.4, '#d8dce2', 0, 0.09, z, 0.006));
    const BR = ['#9a5a42', '#8a4a3a', '#aa6a4a', '#7a4a3a', '#b88a6a', '#8a6a5a'];
    for (let i = 0; i < 12; i++) { const t = A.nyTower({ w: 9 + hash(i, 1) * 4, h: 11 + hash(i, 2) * 12, d: 10, color: BR[i % 6], seed: i + 70, lit: 0.25, tank: i % 3 === 0 }); t.position.set(-60 + i * 11, 0, -12.5); cv.add(t); }
    for (let i = 0; i < 12; i++) { if (i === 5) continue; const t = A.nyTower({ w: 9 + hash(i, 4) * 4, h: 11 + hash(i, 5) * 10, d: 10, color: BR[(i + 3) % 6], seed: i + 90, lit: 0.25, tank: i % 4 === 0 }); t.position.set(-60 + i * 11, 0, 12.5); t.rotation.y = Math.PI; cv.add(t); }
    // the newspaper office, with the fund board and a big jar for the coins
    const off = new THREE.Group(); off.add(box(10, 9, 0.6, '#d8c8a8', 0, 4.5, 0, 0.014)); off.add(box(10.4, 0.5, 0.9, '#8a6a4a', 0, 9.1, 0.1, 0.01));
    const nsign = F.sign(['THE CLEVELAND NEWS'], 8.4, 0.9, { bg: '#1a1a1a', fg: '#f4ecd8', border: 0, font: '900 120px "DejaVu Serif", serif' }); nsign.position.set(0, 8.0, 0.32); off.add(nsign);
    off.add(box(3.2, 2.4, 0.2, '#2a3a4a', -3.2, 1.6, 0.32, 0.008)); off.add(box(3.2, 2.4, 0.2, '#2a3a4a', 3.2, 1.6, 0.32, 0.008)); off.add(box(1.4, 2.4, 0.2, '#5a3a22', 0, 1.2, 0.32, 0.008));
    const board = mesh(new THREE.PlaneGeometry(2.6, 3.9), toonMat('#ffffff', { map: fundTex, emissive: '#2a2418' }), { cast: false }); board.position.set(0, 5.0, 0.42); off.add(outline(board, 0.012));
    off.position.set(0, 0, -7.2); cv.add(off);
    const tab = new THREE.Group(); tab.add(box(1.6, 0.08, 0.8, '#7a4a2a', 0, 0.86, 0, 0.006)); for (const [x, z] of [[-0.7, -0.3], [0.7, -0.3], [-0.7, 0.3], [0.7, 0.3]]) tab.add(box(0.06, 0.84, 0.06, '#5a3220', x, 0.42, z, 0.004));
    const jar = mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.8, 24, 1, true), new THREE.MeshToonMaterial({ color: '#cfe8f0', transparent: true, opacity: 0.35, side: THREE.DoubleSide }), { cast: false }); jar.position.set(0.2, 1.3, 0); tab.add(jar);
    tab.add(cylM(0.36, 0.36, 0.06, '#9aa0a8', 0.2, 0.92, 0)); jarCoins.position.set(0.2, 0.92, 0); tab.add(jarCoins);
    for (let i = 0; i < 40; i++) { const c = mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.015, 10), toonMat(hash(i, 1) > 0.3 ? '#d8b040' : '#b8b8c0'), { cast: false }); c.position.set((hash(i, 2) - 0.5) * 0.46, 0.02 + i * 0.016, (hash(i, 3) - 0.5) * 0.46); c.rotation.set(hash(i, 4), 0, hash(i, 5)); jarCoins.add(c); }
    tab.position.set(-1.6, 0, -4.6); cv.add(tab); cv.userData.table = tab;
    cv.add(box(2.4, 0.42, 0.8, '#8a6a42', 8.65, 0.21, -4.4, 0.01));
    for (let i = 0; i < 8; i++) { const l = P.gasLamp(); l.position.set(-36 + i * 10, 0, i % 2 ? 4.8 : -4.8); cv.add(l); }
    F.bunting(cv, [[-30, 7, -7.5], [-30, 7, 7.5]], { sag: 0.6, n: 14 }); F.bunting(cv, [[-14, 7, -7.5], [-14, 7, 7.5]], { sag: 0.6, n: 14 }); F.bunting(cv, [[14, 7, -7.5], [14, 7, 7.5]], { sag: 0.6, n: 14 });
    const wb = F.sign(['WELCOME BALTO!'], 9, 1.3, { bg: '#c8222a', fg: '#ffffff', border: 16, font: '900 150px "DejaVu Serif", serif' }); wb.position.set(-22, 6.4, 0); wb.rotation.y = Math.PI / 2; cv.add(outline(wb, 0.01));
    for (const z of [-4.6, 4.6]) cv.add(box(0.12, 6.5, 0.12, '#3a3a3a', -22, 3.25, z, 0.004));
    A.drifts(cv, Array.from({ length: 40 }, (_, i) => [-60 + i * 3, (i % 2 ? -4.2 : 4.2) + hash(i, 1) * 0.3, 1.2 + hash(i, 2), 0.5, 0.3, hash(i, 3)]), { seed: 6 });
  }
  scene.add(truck.group); actor(truck.group);

  // ================================================================ the zoo: your own yard, a kennel with your name, a fence for the visitors
  const zo = G.zoo;
  {
    A.snowField(zo, { seed: 15, repeat: 120, base: '#e8eef2' });
    A.woodFence(zo, [[-6, 3], [6, 3], [6, -6], [-6, -6], [-6, 3]], { h: 1.0, gap: 1.2, color: '#8a6a4a' });
    const dh = A.dogHouse('#8a5a34', '#5a3a2a'); dh.scale.setScalar(1.5); dh.position.set(1.2, 0, -3.6); zo.add(dh);
    const nm2 = F.sign(['BALTO'], 1.4, 0.45, { bg: '#2a4a2a', fg: '#f4ecd8', border: 10, font: '900 150px "DejaVu Serif", serif' }); nm2.position.set(1.2, 2.25, -2.6); zo.add(outline(nm2, 0.006));
    const ps = SW.signPost(['BALTO', 'HERO DOG OF NOME'], { w: 2.2, h: 0.9, post: 1.3 }); ps.position.set(-4.2, 0, 3.6); zo.add(ps);
    for (let i = 0; i < 16; i++) { const t = WR.deadTree(i + 30, 1.0 + hash(i, 1) * 0.7); const a = hash(i, 2) * 6.28, r = 12 + hash(i, 3) * 20; let tx = Math.cos(a) * r; const tz = Math.sin(a) * r - 6; if (tz > -5 && Math.abs(tx) < 10) tx += 12 * Math.sign(tx || 1); t.position.set(tx, 0, tz); zo.add(t); }
    A.spruces(zo, Array.from({ length: 14 }, (_, i) => [-30 + i * 4.5 + hash(i, 1) * 2, -18 - hash(i, 2) * 8, 1.4 + hash(i, 3)]), 9);
    const gate = new THREE.Group(); for (const x of [-3, 3]) gate.add(box(0.5, 4.2, 0.5, '#9a8a7a', x, 2.1, 0, 0.01)); const gs = F.sign(['BROOKSIDE ZOO'], 6.4, 0.9, { bg: '#2a4a2a', fg: '#f4ecd8', border: 12, font: '900 130px "DejaVu Serif", serif' }); gs.position.set(0, 4.4, 0.27); gate.add(outline(gs, 0.008)); gate.position.set(-12, 0, -14); gate.rotation.y = 0.5; zo.add(gate);
    for (let i = 0; i < 3; i++) { const cg = new THREE.Group(); cg.add(box(5, 0.2, 4, '#7a7a72', 0, 0.1, 0, 0.008)); for (let j = 0; j < 14; j++) cg.add(box(0.05, 3, 0.05, '#2a2a2e', -2.4 + j * 0.37, 1.6, 2, 0.003)); cg.add(box(5, 0.2, 4, '#5a5a52', 0, 3.1, 0, 0.008)); cg.position.set(14 + i * 6.5, 0, -10 - i * 2); cg.rotation.y = -0.4; zo.add(cg); }
    for (let i = 0; i < 2; i++) { const b = WR.bench('#3a5a3a'); b.position.set(-2 + i * 5, 0, 6.5); b.rotation.y = Math.PI; zo.add(b); }
    A.drifts(zo, [[-3, -4, 2, 1, 0.4], [4.5, -5, 2.2, 1, 0.4], [-5, 1, 1.5, 0.8, 0.3]], { seed: 3 });
  }
  // ---------------------------------------------------------------- helpers: people, dogs, props, teams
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
    if (o.lean) c.torso.rotation.x += o.lean;
    if (o.sit) sitDown(c, o.sit);
    if (o.kneel) kneel(c, o.kneel);
    const blink = o.expr === 'happy' ? 0 : (o.blink ?? blinkAt(t + c.seed * 1.7));
    const look = o.look || [0, 0], mouth = o.mouth || 0;
    const key = `${o.expr}|${mouth.toFixed(2)}|${blink.toFixed(2)}|${look[0].toFixed(2)},${look[1].toFixed(2)}`;
    if (c._fk !== key) { c.drawFace({ expr: o.expr || 'neutral', mouth, blink, look }); c._fk = key; }
    return c;
  }
  for (const p of people) p.root.userData.s0 = p.root.scale.x;
  function sitDown(c, k) { c.root.position.y -= 0.14 * k; for (const L of c.legs) { L.pivot.rotation.x = -1.5 * k; L.knee.rotation.x = 1.5 * k; } }
  function kneel(c, k) { c.root.position.y -= 0.27 * k; for (const L of c.legs) { L.pivot.rotation.x = 0.05 * k; L.knee.rotation.x = 1.55 * k; } }
  const _q = new THREE.Quaternion();
  function reach(c, side, target) {
    const a = c.arms.find((x) => x.side === side);
    c.root.updateMatrixWorld(true);
    const S = a.sh.getWorldPosition(new THREE.Vector3());
    const d = target.clone().sub(S);
    c.torso.getWorldQuaternion(_q); d.applyQuaternion(_q.invert());
    const sc = c.root.scale.x, D = Math.min(0.63, d.length() / sc); d.normalize();
    const rz = Math.asin(THREE.MathUtils.clamp(d.x, -1, 1)), cz = Math.cos(rz);
    let rx = Math.atan2(-d.z / cz, -d.y / cz);
    const cosB = THREE.MathUtils.clamp((0.09 + 0.1089 - D * D) / (2 * 0.3 * 0.33), -1, 1), bend = Math.PI - Math.acos(cosB);
    rx += Math.asin(THREE.MathUtils.clamp(0.33 * Math.sin(bend) / Math.max(D, 0.05), -1, 1));
    a.sh.rotation.set(rx, 0, rz); a.el.rotation.set(-bend, 0, 0);
  }
  const hands = (c) => { c.root.updateMatrixWorld(true); return c.arms.map((a) => a.grip.getWorldPosition(new THREE.Vector3())); };
  const mid = (c) => { const [a, b] = hands(c); return a.add(b).multiplyScalar(0.5); };
  const fwd = (o) => V(Math.sin(o.rotation.y), 0, Math.cos(o.rotation.y));
  const headW = (c) => { c.root.updateMatrixWorld(true); return c.head.getWorldPosition(V(0, 0, 0)); };
  const place = (p, pos, yaw = 0, o = {}) => { p.visible = true; p.position.copy(pos); p.rotation.set(o.rx || 0, yaw + (o.ry || 0), o.rz || 0); if (o.s) p.scale.setScalar(o.s); return p; };
  function dog(d, t, set, x, z, o = {}) { return dogW(d, t, W3(set, x, o.y || 0, z), o.face ? yawTo(x, z, o.face[0], o.face[1]) : (o.yaw || 0), o); }
  function dogW(d, t, pos, yaw, o = {}) {
    show(d.root);
    d.root.position.copy(pos); d.root.rotation.set(o.pitch || 0, yaw, o.roll || 0);
    d.root.scale.setScalar(o.size || d.size);
    d.update(t, { blink: o.expr === 'sleep' || o.expr === 'howl' ? 0 : blinkAt(t * 1.1 + d.seed), ...o });
    return d;
  }
  // a dog's breath in the cold: small puffs from the muzzle every half second
  function puffBreath(d, t, k = 1) {
    const m = d.nosePos(), f = fwd(d.root);
    for (let j = 0; j < 3; j++) { const a = ((t * 1.7 + d.seed * 0.37 + j / 3) % 1); if (a > 0.7) continue; breathL.push({ x: m.x + f.x * (0.08 + a * 0.5), y: m.y - 0.02 + a * 0.18, z: m.z + f.z * (0.08 + a * 0.5), s: (0.035 + a * 0.12) * k * d.root.scale.x, r: j + d.seed }); }
  }
  // snow thrown up behind running paws and the sled runners
  function kickUp(pos, f, t, seed, k = 1, n = 3) {
    for (let j = 0; j < n; j++) { const a = ((t * 2.6 + seed * 0.21 + j / n) % 1); kickL.push({ x: pos.x - f.x * (0.2 + a * 1.1) + (hash(j, seed) - 0.5) * 0.4, y: 0.04 + a * 0.35, z: pos.z - f.z * (0.2 + a * 1.1) + (hash(j, seed + 1) - 0.5) * 0.4, s: (0.05 + a * 0.22) * k * (1 - a * 0.4), r: j + seed }); }
  }
  function chimney(p, t, n = 6, s = 0.6) { for (let i = 0; i < n; i++) { const a = ((t * 0.25 + i / n) % 1); smokeL.push({ x: p.x + a * 2.5 + Math.sin(t + i) * 0.3, y: p.y + a * 5, z: p.z + a * 0.5, s: s * (0.4 + a * 1.4), r: i }); } }
  // a dog team: the lead dog in front, pairs behind on the gangline, then the sled with its driver on the runners.
  // path(d) gives the trail point at distance d; s is the sled's distance along it.
  const OFF = [6.5, 5.45, 5.45, 4.4, 4.4, 3.35, 3.35, 2.3, 2.3], LAT = [0, -0.34, 0.34, -0.34, 0.34, -0.34, 0.34, -0.34, 0.34];
  const S = {};
  function team(t, { path, s, dogs, sled = sled1, driver = sep, o = {}, load = true, n = dogs.length, lite = false }) {
    const dir = (d) => path(d + 0.25).sub(path(d - 0.25)).normalize();
    const spd = o.speed ?? 14;
    const pos = [];
    for (let i = 0; i < n; i++) {
      const d = s + OFF[i], p = path(d), f = dir(d), left = V(f.z, 0, -f.x);
      const q = p.clone().addScaledVector(left, LAT[i] * (dogs[i].size / 0.95));
      const yaw = Math.atan2(f.x, f.z);
      const lead = i === 0;
      dogW(dogs[i], t, q, yaw, { run: o.run ?? 1, walk: o.walk || 0, harness: 1, pull: o.pull ?? 0.5, speed: spd + hash(i, 7) * 1.5, expr: lead ? (o.leadExpr || o.expr || 'determined') : (o.expr || 'determined'), frost: o.frost, look: lead ? o.leadLook : [0, 0], ears: lead ? o.leadEars : undefined, pant: o.pant ?? (lead ? 0 : 0.6), lie: o.lie || 0, sit: o.sit || 0 });
      pos.push({ p: q, f, d });
      if ((o.run ?? 1) > 0.3 && !lite) kickUp(q, f, t, 7 + i * 3, o.kick ?? 1, 2);
      if (o.breath && !lite) puffBreath(dogs[i], t, 0.8);
    }
    S.lead = pos[0].p.clone(); S.leadF = pos[0].f.clone();
    // the sled, bumping along
    const sp = path(s), sf = dir(s), syaw = Math.atan2(sf.x, sf.z);
    show(sled.group); sled.group.position.copy(sp).add(V(0, 0.015 * Math.abs(Math.sin(t * 9)), 0)); sled.group.rotation.set(0.01 * Math.sin(t * 7), syaw, 0.025 * Math.sin(t * 5.3));
    sled.group.updateMatrixWorld(true);
    S.sled = sp.clone(); S.sledF = sf.clone(); S.sledYaw = syaw;
    if (load) { bundle.visible = true; sled.load.updateMatrixWorld(true); sled.load.getWorldPosition(bundle.position); bundle.rotation.set(0, syaw, 0); bundle.position.y += 0.02; }
    if ((o.run ?? 1) > 0.3 && !lite) kickUp(sp.clone().addScaledVector(sf, -1.0), sf, t, 99, 1.3 * (o.kick ?? 1), 4);
    // the driver on the runner tails, hands on the handlebar
    if (driver) {
      const back = sp.clone().addScaledVector(sf, -1.2);
      guy(driver, t, 'trail', 0, 0, { yaw: syaw, pose: 'hold', expr: o.driverExpr || 'neutral', look: o.driverLook || [0, 0], lean: 0.12 });
      driver.root.position.copy(back).add(V(0, 0.08, 0));
      if (o.kickStep) { const k = Math.max(0, Math.sin(t * 6)); driver.legs[0].pivot.rotation.x = -0.6 * k; driver.legs[0].knee.rotation.x = 0.5 * k; }
      reach(driver, -1, sled.group.localToWorld(V(-0.26, 1.02, -1.2))); reach(driver, 1, sled.group.localToWorld(V(0.26, 1.02, -1.2)));
      S.driver = driver;
    }
    // the gangline down the middle and a tug line from each dog
    const gy = 0.42;
    const front = sled.group.localToWorld(V(0, 0.42, 1.42));
    let prev = front;
    const pairs = [7, 5, 3, 1].filter((i) => i < n);
    for (const i of pairs) { const g = path(s + OFF[i] - 0.62).add(V(0, gy, 0)); rope(prev, g); prev = g; }
    if (n > 0) { const ld = dogs[0].tugPos(); rope(prev, ld); }
    for (let i = 1; i < n; i++) { const g = path(s + OFF[i] - 0.62).add(V(0, gy, 0)); rope(dogs[i].tugPos(), g, 0.01); }
    return pos;
  }
  const PACK6 = (lead) => [lead, ...packs.slice(0, 8)];


  // a single dog hauling a small freight sled (the dog a couple of metres ahead of it on a towline)
  function haul(t, { path, s, d = balto, sled = woodSled, o = {} }) {
    const dir = (x) => path(x + 0.25).sub(path(x - 0.25)).normalize();
    const dp = path(s + 2.1), df = dir(s + 2.1);
    dogW(d, t, dp, Math.atan2(df.x, df.z), { walk: o.walk ?? 1, run: o.run || 0, speed: o.speed ?? 7, harness: 1, pull: o.pull ?? 0.9, expr: o.expr || 'sad', ears: o.ears, look: o.look, tailDown: o.tailDown });
    const sp = path(s), sf = dir(s); show(sled.group); sled.group.position.copy(sp); sled.group.rotation.set(0, Math.atan2(sf.x, sf.z), 0.02 * Math.sin(t * 4)); sled.group.updateMatrixWorld(true);
    rope(sled.group.localToWorld(V(0, 0.42, 1.42)), d.tugPos());
  }
  const holdAt = (p, c, side = -1, dy = 0) => { const hp = hands(c)[side < 0 ? 0 : 1]; place(p, hp.add(V(0, dy, 0)), c.root.rotation.y); return p; };
  const bare = (on) => { for (const m of kaasenHands) m.color.set(on ? '#f0b8a8' : '#4a3424'); };

  // ---------------------------------------------------------------- sets
  const sunOn = (v) => { sunDisk.visible = v; sunCore.visible = v; };
  const nightSky = (a = '#060a1c', b = '#14203e', c = '#2a3a5e') => () => { sky.visible = true; sky.setColors(a, b, c); stars.visible = true; moon.visible = true; moonGlow.visible = true; aurora.visible = false; sunOn(false); };
  const daySky = (a, b, c) => () => { sky.visible = true; sky.setColors(a, b, c); stars.visible = false; moon.visible = false; moonGlow.visible = false; aurora.visible = false; sunOn(false); };
  const indoor = () => { sky.visible = false; stars.visible = false; moon.visible = false; moonGlow.visible = false; aurora.visible = false; sunOn(false); };
  const blizzEnv = { fog: ['#2a3a58', 10, 120], hemi: ['#8a9ad0', '#2a3048', 0.95], sun: ['#b8c8ff', 1.5, [-10, 14, -6]], fill: ['#7a8ac0', 0.55, [6, 4, 12]], rim: ['#d0dcff', 1.2, [-8, 6, -14]], exposure: 1.14, sat: 0.95, warm: 0.82, vig: 0.5, bloom: 0.45 };
  const sets = {
    kennel: { group: kn, env: { fog: ['#e4ecf4', 60, 600], hemi: ['#f2f6ff', '#a8b4c8', 1.15], sun: ['#fff0d8', 2.5, [14, 7, 10]], fill: ['#dce8ff', 0.8, [-8, 6, 14]], rim: ['#fff0d8', 0.7, [-10, 8, -14]], exposure: 1.03, sat: 1.12, warm: 1.03, vig: 0.26 }, apply: daySky('#4a7ec8', '#b8d0e8', '#f4ecdc') },
    nomeNight: { group: nm, env: { fog: ['#1a2440', 30, 300], hemi: ['#6a7ab0', '#1a1a2a', 0.8], sun: ['#a8b8ff', 0.9, [-8, 12, 6]], fill: ['#ffc890', 0.45, [3, 3, 8]], rim: ['#8aa8ff', 0.8, [-4, 6, -8]], exposure: 1.12, sat: 1.1, warm: 1.0, vig: 0.48, bloom: 0.75 }, apply: nightSky('#050a1c', '#121c3a', '#26345a') },
    nomeBlue: { group: nm, env: { fog: ['#2a3a6a', 30, 320], hemi: ['#9aa8e0', '#2a2440', 0.95], sun: ['#b8c4ff', 1.2, [-8, 12, 10]], fill: ['#ffc890', 0.5, [3, 3, 8]], rim: ['#c8a0ff', 0.9, [-4, 6, -8]], exposure: 1.1, sat: 1.12, warm: 0.98, vig: 0.42, bloom: 0.7 }, apply: daySky('#0e1838', '#2a3a78', '#7a6aa8') },
    nomeDawn: { group: nm, env: { fog: ['#e8c8c0', 50, 500], hemi: ['#ffe8e0', '#7a6a8a', 1.1], sun: ['#ffc090', 2.4, [10, 5, 14]], fill: ['#a8b8f0', 0.7, [-6, 6, 14]], rim: ['#ffd0a0', 1.1, [-14, 6, -10]], exposure: 1.05, sat: 1.12, warm: 1.1, vig: 0.3, bloom: 0.45 }, apply: daySky('#5a6ab0', '#f0b0b0', '#ffe0b0') },
    trailDusk: { group: tr, env: { fog: ['#d8a8a0', 50, 460], hemi: ['#ffd8c8', '#5a5a7a', 1.0], sun: ['#ff9050', 2.6, [30, 4, -6]], fill: ['#8a9ad8', 0.6, [-6, 5, 14]], rim: ['#ffa060', 1.4, [20, 5, -12]], exposure: 1.05, sat: 1.18, warm: 1.16, vig: 0.36, bloom: 0.6 }, apply: () => { daySky('#2a2a6a', '#d0708a', '#ffb060')(); sunOn(true); } },
    trailNight: { group: tr, env: { ...blizzEnv, fog: ['#1e2a44', 8, 90] }, apply: nightSky('#060a18', '#121c34', '#202e4c') },
    trailWhite: { group: tr, env: { ...blizzEnv, fog: ['#8a9ab8', 1.0, 10.5], hemi: ['#b8c4e0', '#3a4058', 1.05], exposure: 1.12, vig: 0.55 }, apply: nightSky('#2a3448', '#4a5470', '#6a7490') },
    roadNight: { group: tr, env: { fog: ['#182238', 20, 160], hemi: ['#6a7ab0', '#1a1a2a', 0.8], sun: ['#a8b8ff', 0.9, [-8, 12, 6]], fill: ['#ffb870', 0.5, [2, 3, 8]], rim: ['#8aa8ff', 0.8, [-4, 6, -8]], exposure: 1.14, sat: 1.08, warm: 1.0, vig: 0.5, bloom: 0.7 }, apply: nightSky('#050a1c', '#121c3a', '#26345a') },
    park: { group: pk, env: { fog: ['#d8d4cc', 50, 420], hemi: ['#f0f0f8', '#8a8478', 1.1], sun: ['#ffe0b8', 2.3, [-10, 8, 12]], fill: ['#dce4f0', 0.8, [8, 6, 14]], rim: ['#ffe8c8', 0.7, [10, 8, -14]], exposure: 1.04, sat: 0.98, warm: 1.1, vig: 0.34 }, apply: daySky('#7a96c0', '#c8d0d8', '#f0e4d0') },
    parkToday: { group: pk, env: { fog: ['#dce8f4', 60, 480], hemi: ['#f4f8ff', '#8a8a78', 1.15], sun: ['#fff2d8', 2.7, [10, 12, 10]], fill: ['#e0e8f8', 0.8, [-8, 6, 14]], rim: ['#fff0d8', 0.8, [-10, 8, -14]], exposure: 1.04, sat: 1.12, warm: 1.05, vig: 0.26 }, apply: daySky('#3a7ad0', '#a8ccec', '#f2f0ea') },
    stage: { group: stg, env: { fog: ['#1a0e0c', 20, 80], bg: '#120a08', hemi: ['#ffd8b8', '#3a1a14', 0.7], sun: ['#ffe8c0', 1.2, [2, 10, 8]], fill: ['#ffb878', 0.6, [-4, 3, 8]], rim: ['#ff9a7a', 0.6, [4, 6, -8]], exposure: 1.1, sat: 1.12, warm: 1.12, vig: 0.5, bloom: 0.8, shadows: false }, apply: indoor },
    stageDark: { group: stg, env: { fog: ['#0a0606', 14, 60], bg: '#080404', hemi: ['#8a7a90', '#1a0a0a', 0.42], sun: ['#c8b8d8', 0.35, [2, 10, 8]], fill: ['#ffd8a0', 0.3, [2, 3, 6]], rim: ['#8a7aa0', 0.4, [4, 6, -8]], exposure: 1.12, sat: 0.9, warm: 0.95, vig: 0.62, bloom: 0.7, shadows: false }, apply: indoor },
    studio: { group: sd, env: { fog: ['#2a2826', 25, 90], bg: '#1a1816', hemi: ['#fff4e0', '#4a4438', 1.0], sun: ['#fff4dc', 2.0, [4, 10, 10]], fill: ['#ffe8c8', 0.8, [-6, 4, 8]], rim: ['#d8e4ff', 0.6, [4, 6, -10]], exposure: 1.06, sat: 1.05, warm: 1.05, vig: 0.42, bloom: 0.6, shadows: false }, apply: indoor },
    fairNight: { group: fa, env: { fog: ['#2a1a30', 30, 220], hemi: ['#a890c0', '#3a2420', 0.8], sun: ['#ffb070', 1.0, [6, 8, 12]], fill: ['#ffc080', 0.7, [2, 3, 8]], rim: ['#8a7ac0', 0.8, [-6, 6, -10]], exposure: 1.12, sat: 1.15, warm: 1.08, vig: 0.45, bloom: 0.9 }, apply: nightSky('#0c0820', '#2a1a40', '#5a3050') },
    fair: { group: fa, env: { fog: ['#f0c8a0', 60, 400], hemi: ['#fff0d8', '#8a6a4a', 1.1], sun: ['#ffc880', 2.6, [14, 7, 10]], fill: ['#d8c8f0', 0.6, [-8, 6, 14]], rim: ['#ffb070', 1.0, [-10, 6, -14]], exposure: 1.04, sat: 1.15, warm: 1.12, vig: 0.3, bloom: 0.5 }, apply: () => { daySky('#4a7ac8', '#f0c8a8', '#ffe0b0')(); sunOn(true); } },
    tent: { group: tn, env: { fog: ['#1a120c', 10, 40], bg: '#120c08', hemi: ['#ffd8a0', '#2a1a10', 0.6], sun: ['#ffd8a0', 0.7, [1, 8, 4]], fill: ['#ffc070', 0.5, [2, 3, 6]], rim: ['#c89a6a', 0.5, [-3, 4, -6]], exposure: 1.12, sat: 0.92, warm: 1.12, vig: 0.6, bloom: 0.7, shadows: false }, apply: indoor },
    cle: { group: cv, env: { fog: ['#d8dce4', 40, 300], hemi: ['#f0f2f8', '#8a8a90', 1.1], sun: ['#fff0d8', 2.0, [10, 9, 12]], fill: ['#dce4f0', 0.8, [-8, 6, 14]], rim: ['#ffe8c8', 0.6, [-10, 8, -14]], exposure: 1.05, sat: 1.05, warm: 1.04, vig: 0.3 }, apply: daySky('#6a8ab8', '#c0ccd8', '#ece8e0') },
    zoo: { group: zo, env: { fog: ['#e4ecf4', 50, 400], hemi: ['#f2f6ff', '#9aa4b0', 1.1], sun: ['#fff0d8', 2.4, [12, 8, 10]], fill: ['#dce8ff', 0.8, [-8, 6, 14]], rim: ['#fff0d8', 0.7, [-10, 8, -14]], exposure: 1.04, sat: 1.1, warm: 1.04, vig: 0.28 }, apply: daySky('#4a80cc', '#b0cce8', '#f2ecdc') },
    zooDusk: { group: zo, env: { fog: ['#e8b8a8', 40, 380], hemi: ['#ffd8c8', '#6a5a7a', 1.0], sun: ['#ff9a5a', 2.6, [-14, 4, 10]], fill: ['#9aa8e0', 0.6, [8, 5, 14]], rim: ['#ffb070', 1.4, [-16, 5, -10]], exposure: 1.06, sat: 1.18, warm: 1.16, vig: 0.34, bloom: 0.6 }, apply: () => { daySky('#3a3a7a', '#e0889a', '#ffc070')(); sunOn(true); } },
  };

  // ---------------------------------------------------------------- shots
  // the two teams: Kaasen's, with you in the lead, and Seppala's, with Togo
  const BT = [balto, ...packs.slice(2, 8)];
  const ST = [togo, ...packs.slice(0, 6)];
  const nomePath = (d) => W3('nome', d, 0, 0.6);
  const kRun = (c, path, s, o = {}, x = {}) => team(c.t, { path, s, dogs: BT, n: 7, sled: sled2, driver: kaasen, load: x.load ?? true, o: { frost: 1, breath: true, ...o } });
  const leftOf = (f) => V(f.z, 0, -f.x);
  // a dog's collar, for chains and leashes
  const neck = (d) => d.headPos().addScaledVector(fwd(d.root), -0.17).add(V(0, -0.13, 0));
  const chain = (a, d) => rope(a, neck(d), 0.011);
  const glint = (p, k = 1, col) => spr('glow', p, 0.6 * k, { op: 0.8 * k, col });
  // townsfolk cheering along Front Street
  function nomeCheer(c, o = {}) {
    const dx = o.dx || 0, fx = o.fx ?? -3;
    const N = [[3, -4.5], [6.6, -4.7], [10.2, -4.4], [13.8, -4.6]], SS = [[4.6, 4.6], [8.6, 4.8], [12.2, 4.5]];
    folk.forEach((p, i) => { const [x, z] = N[i]; guy(p, c.t, 'nome', x + dx, z, { face: [x + dx + fx, 0.6], pose: i % 2 ? 'cheer' : 'wave', expr: 'happy', mouth: 0.3 + 0.3 * Math.abs(Math.sin(c.t * 6 + i)) }); });
    mushers.slice(0, 3).forEach((p, i) => { const [x, z] = SS[i]; guy(p, c.t, 'nome', x + dx, z, { face: [x + dx + fx, 0.6], pose: i % 2 ? 'wave' : 'cheer', expr: 'happy', mouth: 0.3 }); });
  }
  // the sideshow: the other dogs of the team, chained in their pens
  function penDogs(c) {
    const P = [[-4.8, packs[4], 1], [-2.4, packs[2], 0], [2.4, packs[3], 1], [4.8, packs[5], 0]];
    for (const [x, d, lie] of P) { dog(d, c.t, 'tent', x - 0.1, -5.15, { yaw: 0.25 * Math.sin(x * 3), lie, sit: 1 - lie, headDown: 1, expr: 'sad', ears: 0.9, collar: 1, look: [0, lie ? 0 : -0.25] }); chain(W3('tent', x, 0.6, -5.94), d); }
  }
  const tentLights = (c) => { for (let i = 0; i < 3; i++) light(W3('tent', -4 + i * 4, 3.6, -2.4), '#ffc070', 4 + 0.6 * Math.sin(c.t * 13 + i * 2), 9, 1.3); };
  // you in your pen: lying on the straw, chained to the back wall
  const baltoPen = (c, o = {}) => { dog(balto, c.t, 'tent', 0.1, -5.05, { yaw: 0.1, lie: 1, headDown: 1, expr: 'sad', ears: 1, collar: 1, tailDown: 1, ...o }); chain(W3('tent', 0.1, 0.6, -5.94), balto); };
  // the barker on his crate, bellowing through a megaphone
  function barkerAt(c, set, x, z, o = {}) {
    guy(barker, c.t, set, x, z, { y: o.y || 0, face: o.face || [x + 0.2, z + 3], pose: o.pose || 'open', k: 1, expr: o.expr || 'happy', mouth: 0.35 + 0.35 * Math.abs(Math.sin(c.t * 8)), headYaw: 0.25 * Math.sin(c.t * 1.7) });
    const H = headW(barker), f = fwd(barker.root);
    place(megaphone, H.clone().addScaledVector(f, 0.16).add(V(0, -0.06, 0)), barker.root.rotation.y + 0.25 * Math.sin(c.t * 1.7));
    reach(barker, -1, megaphone.position.clone().addScaledVector(f, 0.02).add(V(0, -0.06, 0)));
  }
  // a coin flying from one hand to another along an arc
  const coinArc = (a, b, k, h = 0.35, size = 0.11) => { if (k <= 0 || k >= 1) return; const p = a.clone().lerp(b, k); p.y += Math.sin(k * Math.PI) * h; spr('coin', p, size, { rot: k * 8 }); };
  // the vaudeville audience: who is in which seat (seat x, row)
  const SEATS = [[-3, 0], [-2, 0], [2, 0], [3, 0], [-4, 1], [-1, 1], [1, 1], [4, 1]];
  function audience(c, o = {}) {
    nyc.forEach((p, i) => { if (o.only && !o.only.includes(i)) return; const [x, r] = SEATS[i]; const cl = o.clap ? Math.abs(Math.sin(c.t * 9 + i)) : 0;
      guy(p, c.t, 'stage', x, 3.0 + r * 1.3 - 0.05, { yaw: Math.PI + (o.turn || 0) * (i % 2 ? 1 : -1), sit: 1, y: 0.3 + r * 0.12, pose: o.clap ? (i % 3 ? 'cheer' : 'open') : 'idle', k: o.clap ? 0.6 + 0.4 * cl : 1, expr: o.expr || 'happy', mouth: o.clap ? 0.3 : 0 }); });
  }
  function pressFlash(c, set, spots, aim, on = 1) {
    spots.forEach(([px, pz], i) => { const g = guy(press[i], c.t, set, px, pz, { face: aim, pose: 'aim', expr: 'happy', y: 0 }); place(cams[i], mid(g).add(V(0, 0.08, 0)), yawTo(px, pz, aim[0], aim[1]));
      const fl = pulse(((c.t * 1.1 + i * 0.45) % 1), 0.0, 0.1) * on; if (fl > 0.1) { spr('flash', cams[i].position.clone().add(V(0, 0.3, 0)), 1.1 * fl, { depthTest: false }); light(cams[i].position.clone().add(V(0, 0.5, 0.5)), '#ffffff', 30 * fl, 14, 1.2); } });
  }
  // Cleveland: the line of people at the fund's jar
  function fundLine(c, k) {
    const Q = [[-0.9, -3.7], [-0.4, -2.8], [0.2, -2.0], [0.9, -1.3], [1.6, -0.6]];
    nyc.slice(0, 5).forEach((p, i) => { const [x, z] = Q[i]; const drop = i === 0 ? pulse(((c.t * 0.5) % 1), 0.2, 0.6) : 0;
      guy(p, c.t, 'cle', x, z, { face: i === 0 ? [-1.4, -4.6] : [-1.0, -4.6], pose: i === 0 ? 'hold' : (i % 2 ? 'talk' : 'idle'), talk: 1, expr: 'happy', mouth: i % 2 ? 0.25 : 0 });
      if (i === 0) { const h = hands(p)[1]; reach(p, 1, W3('cle', -1.4, 1.75 - 0.1 * drop, -4.6)); coinArc(h, W3('cle', -1.4, 1.5, -4.6), ((c.t * 0.5) % 1 - 0.3) * 2.5, 0.12, 0.08); } });
  }
  const cleSnow = (c, p) => snow(p, c.t, { box: 22, h: 10, size: 0.05 });
  // the old Balto at the zoo: a grey muzzle (frost) and a slower tail
  const oldBalto = (c, x, z, o = {}) => dog(balto, c.t, 'zoo', x, z, { frost: 1, collar: 1, ...o });
  // where the sled went over in the storm, and where the serum fell
  const TIP_S = 124.3;
  const tipBase = () => { const p = trailPath(TIP_S), f = trailPath(TIP_S + 0.25).sub(trailPath(TIP_S - 0.25)).normalize(); const l = leftOf(f); return { p, f, l, yaw: Math.atan2(f.x, f.z), yawL: Math.atan2(-l.x, -l.z) }; };
  function tipped(c, o = {}) {
    // the team stands tangled ahead, the sled on its side
    team(c.t, { path: trailPath, s: TIP_S, dogs: BT, n: 7, sled: sled2, driver: null, load: false, o: { run: 0, frost: 1, breath: true, expr: 'sad', leadExpr: o.leadExpr || 'alert', leadLook: o.leadLook, ...(o.team || {}) } });
    const { p, f, l, yaw } = tipBase();
    sled2.group.position.copy(p).addScaledVector(l, 0.45).add(V(0, 0.32, 0)); sled2.group.rotation.set(0, yaw + 0.25, 1.38);
    return { p, f, l, yaw, yawL: Math.atan2(-l.x, -l.z) };
  }

  const shots = {
    // 0.00-2.19 "Salvas a un pueblo entero...": Front Street at night, every window lit: the camera drops from the roofs to the
    // snow as your team charges into town and everyone cheers
    hook: {
      set: 'nomeNight', dof: 0.0006, hand: 0.02, cap: 0.82,
      cam: (c) => { const k = sstep(0, 1, c.u), H = balto.headPos(); return { pos: at('nome', lerp(15, 10.6, k), lerp(8.5, 0.62, k), lerp(5.5, 2.5, k)), look: W3('nome', -4, 1.2, 0.4).lerp(H.clone().add(V(0, 0.05, 0)), sstep(0.2, 1, c.u)).toArray(), fov: lerp(54, 40, k) }; },
      focus: () => balto.headPos(),
      act(c) {
        kRun(c, nomePath, -16.2 + 7 * c.t, { leadExpr: 'determined', driverExpr: 'angry', leadEars: 0.35 });
        nomeCheer(c);
        guy(mother, c.t, 'nome', 15.5, -4.4, { face: [10, 0.6], pose: 'wave', expr: 'happy' }); guy(child, c.t, 'nome', 16.2, -4.0, { face: [10, 0.6], pose: 'cheer', expr: 'happy', mouth: 0.4 });
        for (const p of chimneys.slice(0, 14)) chimney(W3('nome', p.x, p.y, p.z), c.t, 3, 0.5);
        snow(W3('nome', 8, 0, 2), c.t, { box: 26, h: 12, size: 0.07 });
        light(W3('nome', 8, 2.6, -5.6), '#ffb060', 4, 12, 1.2); light(W3('nome', 2, 2.6, 5.6), '#ffb060', 3, 10, 1.2);
        c.shake = 0.012 * sstep(0.75, 1, c.u);
      },
    },
    // 2.19-3.63 "y un año después te exhiben": a dim tent; you lie chained in a pen, behind bars
    hook2: {
      set: 'tent', dof: 0.002, hand: 0.012, cap: 0.82,
      cam: { pos: at('tent', 0.8, 1.0, -2.2), to: at('tent', 0.45, 0.8, -3.1), look: at('tent', 0, 0.38, -5.0), fov: 42 },
      focus: () => balto.headPos(),
      act(c) { penDogs(c); baltoPen(c, { look: [0.15, -0.1] }); tentLights(c); },
    },
    // 3.63-6.51 "en una barraca de feria por diez centavos.": outside, at night: the barker bellows and a coin changes hands
    hook2b: {
      set: 'fairNight', dof: 0.0008, hand: 0.015, cap: 0.84,
      cam: { pos: at('fair', -1.4, 1.55, 9.4), to: at('fair', 0.4, 1.65, 8.8), look: at('fair', -0.9, 1.75, 0.8), lookTo: at('fair', 0.2, 1.85, 0.8), fov: 46 },
      act(c) {
        barkerAt(c, 'fair', -1.6, 1.4, { y: 0.4, face: [0.6, 3.2] });
        const k = sstep(0.38, 0.56, c.u);
        guy(la[5], c.t, 'fair', -0.45, 2.35, { face: [-1.6, 1.4], pose: 'hold', expr: 'happy', size: 0.66 }); const kh = hands(la[5])[1]; reach(la[5], 1, kh.lerp(hands(barker)[1], 0.45 * k));
        coinArc(hands(la[5])[1], hands(barker)[1], (c.u - 0.42) / 0.14, 0.25, 0.16);
        guy(la[0], c.t, 'fair', 1.6, 3.4, { face: [0, -0.5], walk: 1, expr: 'happy', mouth: 0.2 }); la[0].root.position.addScaledVector(fwd(la[0].root), 0.9 * c.s);
        guy(la[1], c.t, 'fair', 2.2, 3.9, { face: [0, -0.5], walk: 1, expr: 'happy', talk: 1 }); la[1].root.position.addScaledVector(fwd(la[1].root), 0.9 * c.s);
        guy(la[3], c.t, 'fair', 4.6, 3.6, { face: [5.6, 3.0], pose: 'hold', expr: 'neutral' });
        light(W3('fair', 0, 3.6, 1.0), '#ffc880', 6, 12, 1.2);
      },
    },
    // 6.51-7.99 "Eres Balto.": close, between the bars: you lift your head and look at us
    title: {
      set: 'tent', dof: 0.003, hand: 0.008, cap: 0.84,
      cam: (c) => { const H = balto.headPos(); return { pos: at('tent', 0.1, lerp(0.5, 0.56, c.u), lerp(-2.6, -2.85, c.u)), look: H.clone().add(V(0, 0.08, 0)).toArray(), fov: 34 }; },
      focus: () => balto.headPos(),
      act(c) { const up = sstep(0.05, 0.4, c.u); penDogs(c); baltoPen(c, { yaw: 0.02, headDown: 1 - up, expr: up > 0.5 ? 'alert' : 'sad', ears: lerp(1, 0.15, up), look: [0, lerp(-0.15, 0.22, up)] }); tentLights(c); },
    },

    // 7.99-11.31 "Nome, Alaska, 1925.": the kennel from the air: Seppala hitches his best team; you watch, apart
    yard: {
      set: 'kennel', dof: 0, hand: 0.01, cap: 0.84,
      cam: { pos: at('kennel', 9, 9.5, 17), to: at('kennel', -1.9, 2.7, 9.8), look: at('kennel', -3, 0.4, -4), lookTo: at('kennel', 0.4, 0.6, -1.6), fov: 46, ease: 'out' },
      act(c) {
        team(c.t, { path: (d) => W3('kennel', 0.6, 0, -6.5 + d), s: 0, dogs: ST, n: 7, sled: sled1, driver: null, load: false, o: { run: 0, expr: 'happy', pant: 0.8, leadExpr: 'alert' } });
        guy(sep, c.t, 'kennel', 1.4, -0.4, { face: [0.6, 0.0], kneel: 1, pose: 'hold', expr: 'happy' }); reach(sep, -1, togo.tugPos()); reach(sep, 1, togo.headPos().add(V(0.05, -0.18, 0)));
        dog(balto, c.t, 'kennel', -1.6, 4.0, { face: [0.6, -1.0], sit: 1, expr: 'sad', ears: 0.45, look: [0, 0.1] });
        for (let i = 0; i < 4; i++) dog(liteDogs[i], c.t, 'kennel', -11 + i * 1.6, -2.6, { yaw: 0.3 * Math.sin(i * 2), sit: i % 2, expr: 'happy', bark: i === 1, wag: 1 });
        chimney(W3('kennel', kn.userData.chimney.x, kn.userData.chimney.y, kn.userData.chimney.z), c.t, 5, 0.5);
      },
    },
    // 11.31-12.95 "Tu dueño dice que eres lento": Seppala looks you over and shakes his head; your ears drop
    yard2: {
      set: 'kennel', dof: 0.0016, hand: 0.01, cap: 0.84,
      cam: { pos: at('kennel', -0.4, 1.0, 10.6), to: at('kennel', -0.4, 0.98, 10.0), look: at('kennel', -0.4, 0.95, 4.6), fov: 40 },
      focus: W3('kennel', -0.4, 0.9, 4.6),
      act(c) {
        const no = sstep(0.18, 0.3, c.u) * (1 - sstep(0.78, 0.9, c.u)), drop = sstep(0.64, 0.74, c.u);
        guy(sep, c.t, 'kennel', 0.05, 4.55, { face: [-1.0, 6.6], pose: 'hips', expr: no > 0.3 ? 'bored' : 'neutral', look: [0, 0.5], headPitch: 0.2, headYaw: 0.4 * Math.sin(c.t * 9) * no });
        dog(balto, c.t, 'kennel', -1.0, 4.6, { yaw: Math.PI / 2, sit: 1, expr: drop > 0.5 ? 'sad' : 'alert', ears: lerp(-0.2, 1, drop), tailDown: drop, wag: 1 - drop, look: [0, lerp(0.4, 0.05, drop)] });
      },
    },
    // 12.95-15.03 "y te usa para arrastrar leña.": you haul a sled of logs while Seppala's team flies past behind you
    yard3: {
      set: 'kennel', dof: 0.0012, hand: 0.015, cap: 0.84,
      cam: (c) => { const x = -7 + 1.3 * c.s + 2.1; return { pos: at('kennel', x + 3.9, 1.05, 2.4), look: at('kennel', x + 0.1, 0.62, 4.9), fov: 44 }; },
      focus: () => balto.headPos(),
      act(c) {
        const pass = sstep(0.45, 0.7, c.u);
        haul(c.t, { path: (d) => W3('kennel', d, 0, 4.6), s: -7 + 1.3 * c.s, o: { walk: 1, speed: 6, pull: 1, expr: 'sad', ears: 0.6, tailDown: 1, look: [-0.7 * pass, 0.05] } });
        team(c.t, { path: roadPath, s: -19.4 + 9 * c.s, dogs: ST, n: 7, sled: sled1, driver: sep, load: false, o: { expr: 'happy', pant: 0.8, driverExpr: 'happy', speed: 15 } });
        if (pass > 0.3) spr('sweat', balto.headPos().add(V(0, 0.28, 0)), 0.08);
      },
    },

    // 15.03-18.63 "Pero ese invierno, la difteria se extiende entre los niños.": a cabin under quarantine at night: a mother at
    // the door with her coughing child; the doctor hurries up with his bag
    sick: {
      set: 'nomeNight', dof: 0.0012, hand: 0.01, cap: 0.84,
      cam: { pos: at('nome', -47.6, 1.55, 9.8), to: at('nome', -48.1, 1.5, 9.2), look: at('nome', -52.4, 1.15, 3.0), fov: 44 },
      focus: W3('nome', -52.8, 1.0, 2.6),
      act(c) {
        const cough = Math.max(0, Math.sin(c.t * 4.5));
        guy(mother, c.t, 'nome', -52.95, 3.3, { yaw: Math.PI / 2 - 0.2, pose: 'hold', expr: 'sad', look: [-0.3, 0.4], headYaw: -0.3 });
        guy(child, c.t, 'nome', -52.5, 2.75, { yaw: Math.PI / 2 + 0.2, pose: 'idle', expr: cough > 0.6 ? 'tired' : 'sad', mouth: cough > 0.6 ? 0.5 : 0, lean: 0.25 * cough });
        reach(mother, 1, headW(child).add(V(0.0, -0.25, 0.12)));
        if (cough > 0.6) spr('cough', headW(child).add(V(0.25, -0.02, -0.05)), 0.16 + 0.06 * cough, { op: cough });
        const w = sstep(0, 0.7, c.u);
        guy(welch, c.t, 'nome', lerp(-47.6, -51.7, w), lerp(0.4, 2.2, w), { face: w < 1 ? [-52.5, 2.75] : [-52.6, 4.6], walk: w < 1 ? 1 : 0, expr: 'sad', look: [0, 0.3], headPitch: 0.1 });
        holdAt(bag, welch, 1, -0.12);
        light(W3('nome', -52.7, 2.6, 3.1), '#ffb060', 2.5, 6, 1.3);
        snow(W3('nome', -51, 0, 3), c.t, { box: 14, h: 8, size: 0.05 });
        chimney(home.localToWorld(home.userData.chimney.clone()), c.t, 4, 0.4);
      },
    },
    // 18.63-20.79 "La medicina viaja en un relevo de trineos": at sunset one musher hands the serum to the next; we circle them
    relay: {
      set: 'trailDusk', dof: 0.0012, hand: 0.012, cap: 0.84,
      cam: (c) => { const a = lerp(-0.5, 0.3, c.u), C = W3('trail', -20, 1.25, -1.1); return { pos: C.clone().add(V(5.4 * Math.sin(a), -0.45, 5.4 * Math.cos(a))).toArray(), look: C.clone().add(V(0, 0.1, 0)).toArray(), fov: 42 }; },
      focus: W3('trail', -20, 1.2, -1.1),
      act(c) {
        const g = sstep(0.2, 0.55, c.u);
        guy(mushers[0], c.t, 'trail', -20.65, -1.1, { yaw: Math.PI / 2 - 0.65, pose: 'hold', expr: 'tired', look: [0.2, 0] });
        guy(mushers[1], c.t, 'trail', -19.35, -1.1, { yaw: -Math.PI / 2 + 0.65, pose: 'hold', expr: g > 0.5 ? 'happy' : 'neutral', look: [-0.2, 0] });
        const a = mid(mushers[0]), b = mid(mushers[1]), p = a.clone().lerp(b, g);
        reach(mushers[0], -1, p.clone().add(V(0, 0, 0.14))); reach(mushers[0], 1, p.clone().add(V(0, 0, -0.14)));
        if (g > 0.4) { reach(mushers[1], -1, p.clone().add(V(0, 0, -0.14))); reach(mushers[1], 1, p.clone().add(V(0, 0, 0.14))); }
        place(bundle, p.clone().add(V(0, 0.04, 0.05)), Math.PI / 2);
        team(c.t, { path: trailPath, s: -17.0, dogs: liteDogs.slice(0, 7), n: 7, sled: liteSleds[0], driver: null, load: false, lite: true, o: { run: 0, expr: 'alert', pant: 0.6 } });
        team(c.t, { path: trailPath, s: -32.2, dogs: packs.slice(0, 6), n: 6, sled: liteSleds[1], driver: null, load: false, o: { run: 0, lie: 1, expr: 'sleep', frost: 1 } });
      },
    },
    // 20.79-22.75 "de más de mil kilómetros...": from high above, a tiny team crosses the white country at sunset
    relay2: {
      set: 'trailDusk', dof: 0, hand: 0.006, cap: 0.84,
      cam: (c) => { const x = 20 + 8 * c.s + 4; return { pos: at('trail', x - 14 + 5 * c.u, 36, 22), look: at('trail', x + 3, 0, -3), fov: 46 }; },
      act(c) { team(c.t, { path: trailPath, s: 20 + 8 * c.s, dogs: liteDogs.slice(0, 7), n: 7, sled: liteSleds[0], driver: mushers[1], load: true, lite: true, o: { speed: 15 } }); },
    },
    // 22.75-25.82 "y el penúltimo tramo le toca a Gunnar Kaasen.": night at the Bluff roadhouse: Kaasen steps out with a lantern
    kaasen: {
      set: 'roadNight', dof: 0.0012, hand: 0.012, cap: 0.86,
      cam: { pos: at('trail', 6.5, 1.0, 3.4), to: at('trail', 6.2, 0.95, 2.6), look: at('trail', 4.85, 1.45, -3.2), fov: 40 },
      focus: () => headW(kaasen),
      act(c) {
        const w = sstep(0, 0.6, c.u), up = sstep(0.62, 0.78, c.u);
        guy(kaasen, c.t, 'trail', lerp(4.55, 4.85, w), lerp(-5.2, -2.7, w), { face: [lerp(4.6, 6.5, up), 1], walk: w < 1 ? 1 : 0, expr: up > 0.5 ? 'angry' : 'neutral', look: [0, 0.1] });
        const H = headW(kaasen); place(lantern, H.clone().add(V(0.5 + 0.1 * up, -0.75 + 0.55 * up, 0.15)), 0);
        reach(kaasen, 1, lantern.position.clone().add(V(0, 0.3, 0)));
        light(lantern.position.clone().add(V(0.4, 0.1, 0.3)), '#ffc070', 1.2 + 0.2 * Math.sin(c.t * 17), 6, 1.6); glint(lantern.position.clone().add(V(0, 0.13, 0)), 0.35, '#ffd890');
        light(W3('trail', 7.3, 1.4, -4.6), '#ffb060', 3, 10, 1.3);
        team(c.t, { path: trailPath, s: 9, dogs: BT, n: 7, sled: sled2, driver: null, load: false, o: { run: 0, lie: 1, frost: 1, expr: 'sleep' } });
        snow(W3('trail', 5, 0, -2), c.t, { box: 14, h: 8, size: 0.05 });
        chimney(roadhouse.localToWorld(roadhouse.userData.chimney.clone()), c.t, 4, 0.45);
      },
    },
    // 25.82-28.23 "¡Y como perro guía te elige a ti!": he walks down the line of dogs with the lantern... and points at you
    pick: {
      set: 'roadNight', dof: 0.0016, hand: 0.015, cap: 0.86,
      cam: (c) => ({ pos: at('trail', lerp(12.6, 12.2, c.u), lerp(1.1, 1.0, c.u), lerp(3.6, 3.2, c.u)), look: at('trail', 9.0, 0.95, -1.0), fov: 46 }),
      focus: () => balto.headPos(),
      act(c) {
        const w = sstep(0, 0.42, c.u), pt = sstep(0.5, 0.58, c.u), joy = sstep(0.68, 0.76, c.u);
        const LINE = [6.0, 7.1, 8.2, 10.3, 11.4, 12.5];
        LINE.forEach((x, i) => dog(BT[i + 1], c.t, 'trail', x, -1.7, { yaw: 0.15 * Math.sin(i * 3), sit: i % 2, expr: 'alert', collar: 1, frost: 1, look: [i % 2 ? 0.3 : -0.2, 0.2] }));
        const jump = joy * Math.max(0, Math.sin((c.u - 0.72) * 30)) * (1 - sstep(0.9, 1, c.u));
        dog(balto, c.t, 'trail', 9.3, -1.7, { face: [8.8, -0.2], sit: 1 - joy, jump: jump * 0.6, y: jump * 0.25, expr: joy > 0.5 ? 'happy' : pt > 0.5 ? 'shock' : 'alert', ears: pt > 0.5 ? -0.3 : 0.2, wag: joy * 2, collar: 1, frost: 1, look: [0, 0.35] });
        guy(kaasen, c.t, 'trail', lerp(5.0, 8.5, w), lerp(-0.1, -0.5, w), { face: w < 1 ? [10, -0.5] : [10.6, 1.4], walk: w < 1 ? 1 : 0, pose: 'idle', k: 1, expr: joy > 0.5 ? 'happy' : 'smirk', look: [0, 0.4], headPitch: 0.15 });
        if (pt > 0) reach(kaasen, -1, hands(kaasen)[0].lerp(balto.headPos().add(V(-0.15, 0.45, 0.25)), pt));
        holdAt(lantern, kaasen, 1, -0.22);
        light(lantern.position.clone().add(V(0.2, 0.2, 0.3)), '#ffc070', 2, 8, 1.4); glint(lantern.position.clone().add(V(0, 0.13, 0)), 0.5, '#ffd890');
        if (pt > 0.5 && joy < 0.5) spr('excl', balto.headPos().add(V(0, 0.42, 0)), 0.2);
        if (joy > 0.5) for (let i = 0; i < 2; i++) { const s = (c.t * 1.4 + i / 2) % 1; spr('heart', balto.headPos().add(V(0.15 - i * 0.3, 0.4 + s * 0.4, 0)), 0.11, { op: 1 - s }); }
        snow(W3('trail', 9, 0, -1), c.t, { box: 14, h: 8, size: 0.05 });
      },
    },

    // 28.23-30.15 "Es de noche y hay ventisca.": a wide shot of the storm; your team, small, fights across it
    storm: {
      set: 'trailNight', dof: 0, hand: 0.02, cap: 0.84,
      cam: (c) => { const L = S.lead; return { pos: [L.x - 1.5 + 2 * c.u, lerp(2.9, 2.4, c.u), O.trail.z + 4.6], look: [L.x - 3.0, 0.6, L.z - 1.0], fov: 56 }; },
      act(c) { kRun(c, trailPath, 52 + 4.6 * c.s, { leadExpr: 'determined', driverExpr: 'angry' }); blizzard(c.t, { op: 0.8, speed: 24, len: 0.7, wind: [-1, 0.35] }); c.shake = 0.01; },
    },
    // 30.15-32.47 "Kaasen no ve ni a sus propios perros...": over his shoulder, the team fades into a white wall of snow
    storm2: {
      set: 'trailWhite', dof: 0, hand: 0.03, cap: 0.84,
      cam: (c) => { const Sd = S.sled, f = S.sledF, l = leftOf(f); const p = Sd.clone().addScaledVector(f, -3.7).addScaledVector(l, -1.0); return { pos: [p.x, lerp(2.4, 2.25, c.u), p.z], look: Sd.clone().addScaledVector(f, 5).add(V(0, 0.7, 0)).toArray(), fov: 48 }; },
      act(c) {
        kRun(c, trailPath, 80 + 4.2 * c.s, { driverExpr: 'shock', driverLook: [0, 0.2] });
        const H = headW(kaasen), f = fwd(kaasen.root); reach(kaasen, 1, H.clone().addScaledVector(f, 0.16).add(V(0, 0.1, 0)));
        blizzard(c.t, { op: 0.85, speed: 26, len: 0.8, wind: [-1, 0.5] }); c.shake = 0.012;
      },
    },
    // 32.47-35.07 "así que tú sigues el camino con el olfato.": low in front of you: your nose down on the buried trail
    nose: {
      set: 'trailNight', dof: 0.003, hand: 0.015, cap: 0.86,
      cam: (c) => { const L = S.lead, f = S.leadF, l = leftOf(f), N = balto.nosePos(); const p = L.clone().addScaledVector(f, lerp(2.45, 1.95, c.u)).addScaledVector(l, lerp(0.55, 0.4, c.u)); return { pos: [p.x, lerp(0.36, 0.32, c.u), p.z], look: N.clone().add(V(0, 0.08, 0)).toArray(), fov: 38 }; },
      focus: () => balto.nosePos(),
      act(c) {
        const sn = 0.5 + 0.5 * Math.sin(c.t * 7);
        kRun(c, trailPath, 100 + 2.6 * c.s, { run: 0, walk: 1, speed: 9, leadExpr: 'determined', leadEars: -0.3, leadLook: [0.12 * Math.sin(c.t * 2.2), -0.45 + 0.06 * sn], breath: false });
        const N = balto.nosePos(), f = fwd(balto.root);
        for (let j = 0; j < 4; j++) { const a = ((c.t * 2.4 + j / 4) % 1); breathL.push({ x: N.x + f.x * 0.06 - f.x * a * 0.25, y: N.y - 0.05 - a * 0.05, z: N.z + f.z * 0.06 - f.z * a * 0.25, s: 0.015 + a * 0.04, r: j }); }
        light(N.clone().addScaledVector(f, 1.2).add(V(0, 0.7, 0)).addScaledVector(leftOf(f), 0.6), '#b8ccff', 3, 4, 1.4);
        blizzard(c.t, { op: 0.5, speed: 20, len: 0.5 });
      },
    },

    // 35.07-37.35 "De repente, te frenas en seco:": from the river, you charge at us and stop dead at the edge
    river: {
      set: 'trailNight', dof: 0.0016, hand: 0.02, cap: 0.86,
      cam: (c) => { const k = sstep(0.62, 0.8, c.u); return { pos: at('trail', 45.7, lerp(0.42, 0.5, k), lerp(-23.8, -23.2, k)), look: S.lead.clone().add(V(0, lerp(0.5, 0.55, k), 0)).toArray(), fov: lerp(44, 38, k) }; },
      focus: () => balto.headPos(),
      act(c) {
        const stop = c.t >= 36.5, s = Math.min(7.5, 7.5 - 5.8 * (36.5 - c.t));
        kRun(c, crossPath, s, { run: stop ? 0 : 1, leadExpr: stop ? 'shock' : 'determined', expr: stop ? 'alert' : 'determined', leadEars: stop ? -0.3 : 0.3 });
        if (stop && c.t < 36.95) { const k = 1 - (c.t - 36.5) / 0.45; kickUp(S.lead.clone().addScaledVector(S.leadF, 0.6), S.leadF.clone().multiplyScalar(-1), c.t, 5, 1.6 * k, 6); c.shake = 0.03 * k; }
        if (stop) spr('excl', balto.headPos().add(V(0, 0.45, 0)), 0.2);
        blizzard(c.t, { op: 0.45, speed: 18 });
      },
    },
    // 37.35-39.71 "bajo la nieve del río hay agua.": your paw goes down on the snow... and dark water seeps up round it
    river2: {
      set: 'trailNight', dof: 0.003, hand: 0.012, cap: 0.86,
      cam: (c) => { const L = S.lead, f = S.leadF, l = leftOf(f); const p = L.clone().addScaledVector(f, 1.9).addScaledVector(l, -2.7); return { pos: [p.x, lerp(0.95, 0.85, c.u), p.z], look: L.clone().addScaledVector(f, 0.45).add(V(0, 0.42, 0)).toArray(), fov: 44 }; },
      focus: () => S.lead.clone().addScaledVector(S.leadF, 0.4).add(V(0, 0.2, 0)),
      act(c) {
        const paw = pulse(c.u, 0.08, 0.36) * 0.9, seepK = sstep(0.32, 0.66, c.u), back = sstep(0.66, 0.78, c.u);
        kRun(c, crossPath, 7.5 - 0.25 * back, { run: 0, expr: 'alert', leadExpr: back > 0.5 ? 'shock' : 'alert', leadEars: back > 0.5 ? 0.6 : -0.3, leadLook: [0, -0.35 + 0.15 * back], breath: false });
        balto.update(c.t, { paw, harness: 1, frost: 1, expr: back > 0.5 ? 'shock' : 'alert', look: [0, -0.35 + 0.15 * back], ears: back > 0.5 ? 0.6 : -0.3, tailDown: back * 0.6 });
        const L = S.lead, f = S.leadF;
        place(seep, L.clone().addScaledVector(f, 0.5).add(V(0, 0.03, 0)), 0, { rx: -Math.PI / 2 }); seep.scale.set(0.12 + 0.75 * seepK, 0.1 + 0.55 * seepK, 1);
        if (back > 0.5) spr('excl', balto.headPos().add(V(0, 0.42, 0)), 0.18);
        blizzard(c.t, { op: 0.35, speed: 16 });
      },
    },
    // 39.71-41.83 "Si entráis, os congeláis.": high above the river: black water under the snow, and your team tiny at its edge
    river3: {
      set: 'trailNight', dof: 0, hand: 0.008, cap: 0.84,
      cam: { pos: at('trail', 47.5, 12.5, -35.5), to: at('trail', 46.5, 9.5, -32.5), look: at('trail', 44.5, 0, -22.5), lookTo: at('trail', 44.5, 0, -22), fov: 50 },
      act(c) {
        kRun(c, crossPath, 7.25, { run: 0, expr: 'alert', leadExpr: 'alert' });
        for (const p of overflow) p.material.emissiveIntensity = 0.6 + 0.25 * Math.sin(c.t * 3 + p.position.x);
        blizzard(c.t, { op: 0.4, speed: 18, h: 14, box: 30 });
      },
    },
    // 41.83-44.15 "Buscas otro paso... y seguís.": you lead them along the bank, nose down, and cross where the ice holds
    river4: {
      set: 'trailNight', dof: 0, hand: 0.015, cap: 0.86,
      cam: (c) => { const L = S.lead; return { pos: [L.x + 2.6, 2.3, O.trail.z - 27.5], look: [L.x - 0.6, 0.55, L.z], fov: 50 }; },
      act(c) {
        const s = 5.5 + 5.6 * c.s;
        kRun(c, bankPath, s, { leadExpr: 'determined', leadLook: [0, c.u < 0.45 ? -0.35 : 0], driverExpr: 'angry' });
        blizzard(c.t, { op: 0.4, speed: 18 });
      },
    },

    // 44.15-45.75 "Una ráfaga vuelca el trineo": a gust slams in from the side and the sled goes over, Kaasen with it
    gust: {
      set: 'trailNight', dof: 0, hand: 0.03, cap: 0.86,
      cam: (c) => { const { p, f, l } = tipBase(); const q = p.clone().addScaledVector(l, -4.9).addScaledVector(f, lerp(-2.4, -1.0, c.u)); return { pos: [q.x, 1.3, q.z], look: p.clone().addScaledVector(f, lerp(-1.8, -0.8, c.u)).addScaledVector(l, -0.6).add(V(0, 0.65, 0)).toArray(), fov: 50 }; },
      act(c) {
        const k = sstep(0.36, 0.54, c.u), s = c.s < 0.7 ? TIP_S - 4.3 + 4 * c.s : TIP_S - 1.5 + 1.5 * (1 - Math.exp(-(c.s - 0.7) * 5));
        team(c.t, { path: trailPath, s, dogs: BT, n: 7, sled: sled2, driver: null, load: true, o: { run: 1 - k * 0.8, frost: 1, breath: true, leadExpr: k > 0.5 ? 'shock' : 'determined', expr: k > 0.5 ? 'shock' : 'determined', speed: 14 } });
        const sf = S.sledF, l = leftOf(sf), yaw = S.sledYaw;
        sled2.group.position.addScaledVector(l, -0.45 * k).add(V(0, 0.3 * k, 0)); sled2.group.rotation.set(0, yaw + 0.25 * k, -1.38 * k); sled2.group.updateMatrixWorld(true);
        if (bundle.visible) { sled2.load.getWorldPosition(bundle.position); bundle.rotation.set(0, yaw, -1.38 * k); }
        const back = S.sled.clone().addScaledVector(sf, -1.2);
        guy(kaasen, c.t, 'trail', 0, 0, { yaw, pose: k > 0.05 ? 'flail' : 'hold', k: 1, flail: k > 0.05 ? 1 : 0, expr: k > 0.05 ? 'shock' : 'angry', lean: 0.12 });
        kaasen.root.position.copy(back).addScaledVector(l, -0.9 * k).add(V(0, 0.08 - 0.4 * k, 0)); kaasen.root.rotation.z = -1.1 * k;
        if (k < 0.05) { reach(kaasen, -1, sled2.group.localToWorld(V(-0.26, 1.02, -1.2))); reach(kaasen, 1, sled2.group.localToWorld(V(0.26, 1.02, -1.2))); }
        if (k > 0.05 && k < 0.98) kickUp(S.sled.clone().addScaledVector(l, -0.6), l.clone().multiplyScalar(-1), c.t, 3, 1.6, 8);
        blizzard(c.t, { op: 0.6 + 0.3 * pulse(c.u, 0.3, 0.6), speed: 22 + 16 * pulse(c.u, 0.3, 0.6), len: 0.9, wind: [0.2, -1] });
        c.shake = 0.01 + 0.05 * pulse(c.u, 0.33, 0.55);
      },
    },
    // 45.75-47.99 "y la caja del suero cae en la nieve.": the serum flies out, lands by us... and the snow starts to bury it
    lost: {
      set: 'trailNight', dof: 0.002, hand: 0.015, cap: 0.86,
      cam: (c) => { const { p, f, l } = tipBase(); const P = p.clone().addScaledVector(l, -1.7).addScaledVector(f, 0.6); const q = P.clone().addScaledVector(l, -1.5).addScaledVector(f, -0.8); return { pos: [q.x, lerp(0.55, 0.4, c.u), q.z], look: P.clone().add(V(0, lerp(0.45, 0.12, sstep(0, 0.3, c.u)), 0)).toArray(), fov: lerp(50, 42, c.u) }; },
      focus: () => bundle.position.clone(),
      act(c) {
        const { p, f, l, yaw } = tipped(c, { leadExpr: 'shock', leadLook: [0.7, 0] });
        const P = p.clone().addScaledVector(l, -1.7).addScaledVector(f, 0.6), k = sstep(0, 0.24, c.u), from = p.clone().addScaledVector(l, -0.3).add(V(0, 0.7, 0));
        const bp = from.clone().lerp(P, k); bp.y = lerp(from.y, 0.12, k) + Math.sin(k * Math.PI) * 0.9; const sink = sstep(0.4, 0.95, c.u);
        place(bundle, bp.add(V(0, -0.2 * sink, 0)), yaw + k * 5, { rz: k * 3.5 });
        if (k >= 1 && c.u < 0.36) { kickUp(P, f, c.t, 9, 1.8, 6); }
        for (let j = 0; j < 4; j++) { const a = ((c.t * 1.6 + j / 4) % 1); kickL.push({ x: P.x - 1.2 + a * 2.4, y: 0.05 + 0.1 * Math.sin(a * 3), z: P.z + (hash(j, 5) - 0.5) * 0.5, s: (0.12 + 0.2 * sink) * (1 - Math.abs(a - 0.5)), r: j }); }
        guy(kaasen, c.t, 'trail', 0, 0, { yaw: yaw + 1.2, pose: 'flail', k: 1, flail: 0.5, expr: 'shock', look: [0, -0.3] }); kaasen.root.position.copy(p.clone().addScaledVector(l, -1.9).addScaledVector(f, -1.5)).add(V(0, -0.35, 0)); kaasen.root.rotation.z = -0.6;
        blizzard(c.t, { op: 0.6, speed: 24, len: 0.8, wind: [0.2, -1] });
      },
    },
    // 47.99-51.50 "Kaasen la busca a ciegas, con las manos desnudas...": on his knees in the dark, bare hands in the snow; you dig beside him
    dig: {
      set: 'trailNight', dof: 0.002, hand: 0.015, cap: 0.86,
      cam: (c) => { const { p, f, l } = tipBase(); const P = p.clone().addScaledVector(l, -1.7).addScaledVector(f, 0.6), k = sstep(0.55, 0.92, c.u);
        const q = P.clone().addScaledVector(l, -lerp(2.9, 1.6, k)).addScaledVector(f, lerp(0.9, 0.35, k)); return { pos: [q.x, lerp(1.05, 0.62, k), q.z], look: P.clone().addScaledVector(l, lerp(0.45, 0.15, k)).add(V(0, lerp(0.72, 0.18, k), 0)).toArray(), fov: lerp(46, 40, k) }; },
      focus: (c) => c.u < 0.6 ? headW(kaasen) : bundle.position.clone(),
      act(c) {
        const { p, f, l, yawL } = tipped(c, { leadLook: [0.6, -0.2] });
        const P = p.clone().addScaledVector(l, -1.7).addScaledVector(f, 0.6); bare(true);
        place(bundle, P.clone().add(V(0, -0.1, 0)), yawL + 1.3, { rz: 3.5 });
        guy(kaasen, c.t, 'trail', 0, 0, { yaw: yawL, kneel: 1, pose: 'hold', expr: 'tired', look: [0.2 * Math.sin(c.t * 1.5), -0.4], lean: 0.3, headPitch: 0.1 });
        kaasen.root.position.copy(P.clone().addScaledVector(l, 0.72)).add(V(0, -0.27, 0));
        const a = Math.sin(c.t * 7), b = Math.sin(c.t * 7 + Math.PI);
        reach(kaasen, -1, P.clone().addScaledVector(f, 0.22 + 0.12 * a).addScaledVector(l, 0.15).add(V(0, 0.06 + 0.14 * Math.max(0, a), 0)));
        reach(kaasen, 1, P.clone().addScaledVector(f, -0.22 + 0.12 * b).addScaledVector(l, 0.15).add(V(0, 0.06 + 0.14 * Math.max(0, b), 0)));
        for (let j = 0; j < 3; j++) { const q = ((c.t * 2.2 + j / 3) % 1); kickL.push({ x: P.x + (hash(j, 3) - 0.5) * 0.6, y: 0.08 + q * 0.4, z: P.z + (hash(j, 4) - 0.5) * 0.6, s: 0.05 + q * 0.08, r: j }); }
        dogW(balto, c.t, P.clone().addScaledVector(l, 0.35).addScaledVector(f, 0.95), yawL - 0.7, { paw: 0.6 + 0.4 * Math.max(0, Math.sin(c.t * 9)), harness: 1, frost: 1, expr: 'determined', look: [0, -0.45], ears: -0.2 });
        puffBreath(balto, c.t, 0.6);
        blizzard(c.t, { op: 0.55, speed: 22, len: 0.7, wind: [0.2, -1] });
      },
    },
    // 51.50-52.79 "¡y la encuentra!": from the snow, looking up: he lifts the serum high and you bark for joy
    found: {
      set: 'trailNight', dof: 0.0012, hand: 0.02, cap: 0.86,
      cam: (c) => { const { p, f, l } = tipBase(); const P = p.clone().addScaledVector(l, -1.7).addScaledVector(f, 0.6); const q = P.clone().addScaledVector(l, -3.3).addScaledVector(f, 0.1); return { pos: [q.x, lerp(0.32, 0.4, c.u), q.z], look: P.clone().addScaledVector(l, 0.45).addScaledVector(f, 0.4).add(V(0, lerp(1.2, 1.4, c.u), 0)).toArray(), fov: 52 }; },
      focus: () => headW(kaasen),
      act(c) {
        const { p, f, l, yawL } = tipped(c, { leadExpr: 'happy' });
        const P = p.clone().addScaledVector(l, -1.7).addScaledVector(f, 0.6), up = sstep(0, 0.35, c.u); bare(true);
        guy(kaasen, c.t, 'trail', 0, 0, { yaw: yawL, kneel: 1 - up, pose: 'cheer', k: up, from: 'hold', expr: up > 0.4 ? 'happy' : 'shock', look: [0, 0.6], headPitch: -0.2 * up });
        kaasen.root.position.copy(P.clone().addScaledVector(l, 0.62)); kaasen.root.position.y = P.y - 0.27 * (1 - up);
        const top = headW(kaasen).add(V(0, 0.45 * up + 0.05, 0)); reach(kaasen, -1, top.clone().addScaledVector(f, 0.16)); reach(kaasen, 1, top.clone().addScaledVector(f, -0.16));
        place(bundle, top.clone().add(V(0, 0.1, 0)), yawL + Math.PI / 2);
        const hop = Math.max(0, Math.sin(c.t * 10)) * 0.15;
        dogW(balto, c.t, P.clone().addScaledVector(l, 0.15).addScaledVector(f, 0.8).add(V(0, hop, 0)), yawL - 0.5, { jump: hop * 3, harness: 1, frost: 1, expr: 'happy', bark: true, wag: 2, look: [0, 0.5] });
        for (let i = 0; i < 3; i++) { const s = (c.t * 1.8 + i / 3) % 1; spr('star', top.clone().addScaledVector(f, -0.4 + i * 0.4).add(V(0, 0.25 + s * 0.4, 0)), 0.12 * (1 - s) + 0.03); }
        blizzard(c.t, { op: 0.45, speed: 20 });
      },
    },

    // 52.79-55.31 "En Port Safety espera el último relevo...": the last roadhouse, dark; another team asleep in the snow
    port: {
      set: 'roadNight', dof: 0, hand: 0.012, cap: 0.86,
      cam: { pos: at('trail', -32.5, 1.9, 4.6), to: at('trail', -34.0, 1.7, 3.4), look: at('trail', -40.5, 1.2, -5.0), fov: 46 },
      act(c) {
        const s = Math.min(-47, -55.5 + 5.2 * c.s), stop = s >= -47.05;
        kRun(c, trailPath, s, { run: stop ? 0 : 1, expr: stop ? 'alert' : 'determined', driverExpr: 'tired' });
        for (let i = 0; i < 6; i++) dog(liteDogs[i], c.t, 'trail', -44.5 + i * 1.2, -4.2 - 0.4 * (i % 2), { yaw: 0.6 + i, lie: 1, headDown: 1, expr: 'sleep', frost: 1 });
        show(liteSleds[0].group); place(liteSleds[0].group, W3('trail', -36.0, 0, -5.4), 0.4);
        for (let i = 0; i < 2; i++) { const s2 = (c.t * 0.7 + i / 2) % 1; spr('z', W3('trail', -42.5 + i * 2.2, 0.75 + s2 * 0.6, -4.2), 0.14 * (1 - s2 * 0.5), { op: 1 - s2 }); }
        snow(W3('trail', -38, 0, -1), c.t, { box: 18, h: 9, size: 0.05 });
      },
    },
    // 55.31-56.55 "pero está dormido.": the dark window, and the snores drifting out of it
    port2: {
      set: 'roadNight', dof: 0.002, hand: 0.008, cap: 0.86,
      cam: { pos: at('trail', -37.7, 1.2, -2.6), to: at('trail', -37.95, 1.25, -3.1), look: portWin.toArray(), fov: 40 },
      act(c) {
        for (let i = 0; i < 3; i++) { const s2 = (c.t * 0.9 + i / 3) % 1; spr('z', portWin.clone().add(V(0.15 + s2 * 0.5, 0.1 + s2 * 0.9, 0.2)), 0.16 + 0.1 * s2, { op: 1 - s2 * s2 }); }
        dog(liteDogs[0], c.t, 'trail', -37.4, -3.9, { yaw: 2.2, lie: 1, headDown: 1, expr: 'sleep', frost: 1 });
        snow(W3('trail', -38, 0, -3), c.t, { box: 10, h: 6, size: 0.04 });
      },
    },
    // 56.55-58.27 "Así que seguís vosotros.": Kaasen glances at the dark cabin, gives the word, and you take off again
    port3: {
      set: 'roadNight', dof: 0.0012, hand: 0.02, cap: 0.86,
      cam: (c) => ({ pos: at('trail', lerp(-43.6, -43.1, c.u), 1.5, 3.6), look: kaasen.root.position.clone().add(V(0.7, 1.15, 0)).toArray(), fov: 44 }),
      focus: () => headW(kaasen),
      act(c) {
        const t0 = 57.31, s = c.t < t0 ? -47 : -47 + 3.2 * (c.t - t0) * (c.t - t0) + 1.2 * (c.t - t0), go = c.t >= t0;
        const nod = pulse(c.u, 0.25, 0.45);
        kRun(c, trailPath, s, { run: go ? 1 : 0, expr: go ? 'determined' : 'alert', leadExpr: 'determined', leadLook: go ? [0, 0] : [-0.9, 0.1], driverExpr: go ? 'angry' : 'smirk', driverLook: [c.u < 0.25 ? 0.6 : 0, 0], kickStep: go });
        kaasen.head.rotation.x += 0.3 * Math.sin(nod * Math.PI); if (c.u < 0.25) kaasen.head.rotation.y += 0.7;
        if (go) { kaasen.drawFace({ expr: 'angry', mouth: 0.6, blink: 0, look: [0, 0] }); kaasen._fk = null; }
        snow(W3('trail', -44, 0, 0), c.t, { box: 18, h: 9, size: 0.05 });
      },
    },

    // 58.27-59.83 "A las cinco y media de la mañana": the street clock in Nome reads half past five; far down the street, your team
    arrive: {
      set: 'nomeBlue', dof: 0.001, hand: 0.01, cap: 0.86,
      cam: { pos: at('nome', 30.2, 2.4, -1.5), to: at('nome', 29.6, 2.3, -1.4), look: at('nome', 22, 3.0, -2.0), fov: 46 },
      act(c) {
        kRun(c, nomePath, -24 + 7 * c.s, { leadExpr: 'determined', driverExpr: 'tired' });
        for (const p of chimneys.slice(0, 10)) chimney(W3('nome', p.x, p.y, p.z), c.t, 3, 0.5);
        light(W3('nome', 25.2, 3.8, -2.4), '#ffe0b0', 2.5, 5, 1.3);
      },
    },
    // 59.83-61.15 "entráis en Nome.": running beside you down Front Street as the town pours out to cheer
    arrive2: {
      set: 'nomeBlue', dof: 0.0008, hand: 0.02, cap: 0.86,
      cam: (c) => { const L = S.lead, f = S.leadF, l = leftOf(f); const p = L.clone().addScaledVector(f, lerp(0.6, 0.2, c.u)).addScaledVector(l, -2.6); return { pos: [p.x, 1.05, p.z], look: L.clone().addScaledVector(f, -1.2).add(V(0, 0.75, -1.2)).toArray(), fov: 50 }; },
      act(c) {
        kRun(c, nomePath, 6.0 + 6.2 * c.s, { leadExpr: 'happy', driverExpr: 'happy', pant: 0.6 });
        nomeCheer(c, { dx: 4, fx: -1 });
        guy(mother, c.t, 'nome', 22.5, -4.4, { face: [14, 0.6], pose: 'cheer', expr: 'happy' }); guy(nurse, c.t, 'nome', 21.0, -4.8, { face: [14, 0.6], pose: 'wave', expr: 'happy' });
        for (const p of chimneys.slice(0, 12)) chimney(W3('nome', p.x, p.y, p.z), c.t, 3, 0.5);
      },
    },
    // 61.15-64.07 "Kaasen se arrodilla y te quita el hielo de las patas.": in front of the hospital, he kneels and picks the ice
    // from your paws; you lick his face
    paws: {
      set: 'nomeBlue', dof: 0.0018, hand: 0.01, cap: 0.86,
      cam: { pos: at('nome', 43.0, 1.15, 5.6), to: at('nome', 43.1, 1.05, 4.9), look: at('nome', 43.05, 0.75, 0.7), fov: 42 },
      focus: W3('nome', 43.3, 0.75, 0.7),
      act(c) {
        const lick = sstep(0.66, 0.72, c.u);
        team(c.t, { path: nomePath, s: 36.5, dogs: BT, n: 7, sled: sled2, driver: null, load: true, o: { run: 0, frost: 1, breath: true, expr: 'happy', pant: 0.8, leadExpr: 'happy' } });
        const L = S.lead;
        guy(kaasen, c.t, 'nome', L.x - O.nome.x - 0.55, 1.05, { face: [L.x - O.nome.x + 0.6, 2.2], kneel: 1, pose: 'hold', expr: lick > 0.5 ? 'happy' : 'tired', look: [0, -0.4], headPitch: 0.25 * (1 - lick), lean: 0.2 });
        dogW(balto, c.t, L.clone().add(V(0.15, 0, 0.15)), 0.45, { paw: 0.8 * (1 - lick), harness: 1, frost: 1 - lick * 0.5, expr: lick > 0.5 ? 'happy' : 'tired', mouth: lick * 0.5 * Math.abs(Math.sin(c.t * 14)), pant: lick, look: [0.1, lick * 0.35] });
        if (lick > 0) balto.root.position.addScaledVector(fwd(balto.root), 0.1 * lick);
        balto.root.updateMatrixWorld(true); const pw = balto.arms.find((a) => a.side < 0).paw.getWorldPosition(V(0, 0, 0));
        const a = Math.sin(c.t * 8); reach(kaasen, -1, pw.clone().add(V(0.02, 0.02 + 0.03 * a, 0.04))); reach(kaasen, 1, pw.clone().add(V(0.05, 0.05 - 0.03 * a, -0.06)));
        if (lick < 0.5) for (let j = 0; j < 3; j++) { const s = (c.t * 2 + j / 3) % 1; spr('chip', pw.clone().add(V(0.1 + 0.15 * hash(j, 2), -s * 0.45, 0.05 - 0.2 * hash(j, 1))), 0.05, { op: 1 - s, rot: s * 6, col: '#cfe8ff' }); }
        if (lick > 0.5) for (let i = 0; i < 2; i++) { const s = (c.t * 1.2 + i / 2) % 1; spr('heart', headW(kaasen).add(V(-0.2 + i * 0.3, 0.45 + s * 0.4, 0)), 0.11, { op: 1 - s }); }
      },
    },
    // 64.07-66.23 "El suero ha llegado a tiempo.": at the hospital door Dr. Welch holds up the serum; the children smile
    kids: {
      set: 'nomeDawn', dof: 0.0014, hand: 0.01, cap: 0.86,
      cam: { pos: at('nome', 45.2, 1.15, 5.4), to: at('nome', 45.25, 1.15, 4.7), look: at('nome', 45.25, 1.3, -1.8), fov: 44 },
      focus: W3('nome', 45.0, 1.4, -1.8),
      act(c) {
        const up = sstep(0.15, 0.4, c.u);
        guy(welch, c.t, 'nome', 45.35, -1.9, { face: [44.9, 5.4], pose: 'hold', expr: 'happy', mouth: 0.2 });
        reach(welch, 1, headW(welch).add(V(0.45, lerp(-0.45, 0.25, up), 0.2))); place(vial, hands(welch)[1].add(V(0, 0.14, 0)), 0, { s: 1.8 });
        if (up > 0.6) glint(vial.position.clone().add(V(0, 0.04, 0.05)), 0.6 + 0.2 * Math.sin(c.t * 6), '#c8f0ff');
        guy(mother, c.t, 'nome', 44.05, -2.3, { face: [44.9, 5.4], pose: 'hold', expr: 'happy' });
        guy(child, c.t, 'nome', 44.45, -1.45, { face: [44.9, 5.4], pose: c.u > 0.5 ? 'cheer' : 'idle', k: sstep(0.45, 0.6, c.u), from: 'idle', expr: 'happy', mouth: 0.3 });
        reach(mother, 1, headW(child).add(V(0.05, -0.25, -0.12)));
        guy(nurse, c.t, 'nome', 46.6, -2.3, { face: [44.6, 2.4], pose: 'cheer', k: sstep(0.5, 0.7, c.u), from: 'idle', expr: 'happy' });
        guy(kids27[3], c.t, 'nome', 46.0, -1.2, { face: [44.6, 2.4], pose: 'wave', expr: 'happy', size: 0.62 });
        if (c.u > 0.55) for (let i = 0; i < 3; i++) { const s = (c.t * 1.1 + i / 3) % 1; spr('heart', headW(child).add(V(-0.25 + i * 0.25, 0.45 + s * 0.5, 0.1)), 0.12, { op: 1 - s }); }
      },
    },

    // 66.23-69.11 "De pronto eres el perro más famoso del mundo.": under the spotlight on a vaudeville stage; flashbulbs, applause
    fame: {
      set: 'stage', dof: 0.0012, hand: 0.012, cap: 0.86,
      cam: { pos: at('stage', 0.0, 2.3, 8.0), to: at('stage', 0.1, 2.2, 1.6), look: at('stage', 0, 2.1, -4.2), fov: 40, fovTo: 34, ease: 'io' },
      focus: () => balto.headPos(),
      act(c) {
        spotOn(1); curtain.position.y = 9.0;
        dogW(balto, c.t, W3('stage', PED.x, STG_Y + 0.66, PED.z), 0.15 * Math.sin(c.t * 0.9), { expr: 'happy', wag: 1.6, collar: 1, look: [0.2 * Math.sin(c.t * 1.3), 0.15] });
        audience(c, { clap: true });
        pressFlash(c, 'stage', [[-3.6, -2.6], [3.7, -2.4]], [0, -4.2], sstep(0.2, 0.3, c.u)); press[0].root.position.y += STG_Y; press[1].root.position.y += STG_Y; for (const cm of cams) cm.position.y += STG_Y;
        if (c.u > 0.5) for (let i = 0; i < 3; i++) { const s = (c.t * 1.3 + i / 3) % 1; spr('star', W3('stage', -0.8 + i * 0.8, STG_Y + 1.4 + s * 0.6, -4.2), 0.14 * (1 - s) + 0.04); }
      },
    },
    // 69.11-70.83 "Ruedas una película en Hollywood...": from the lens of a hand-cranked camera, back to the whole sound stage
    movie: {
      set: 'studio', dof: 0.001, hand: 0.012, cap: 0.86,
      cam: { pos: at('studio', 0.75, 1.95, 3.4), to: at('studio', 3.4, 3.4, 8.4), look: at('studio', 0, 0.9, -5.6), lookTo: at('studio', -0.4, 1.3, -2.6), fov: 40, fovTo: 52, ease: 'io' },
      act(c) {
        dog(balto, c.t, 'studio', 0, -6.0, { y: 0.25, yaw: Math.PI / 2 + 0.25, run: 1, speed: 13, expr: 'determined', harness: 1, frost: 1 });
        guy(kaasen, c.t, 'studio', -1.6, -6.4, { y: 0.25, yaw: Math.PI / 2 + 0.25, pose: 'run', k: 1, run: 1, expr: 'angry' });
        filmCam.userData.crank.rotation.x = c.t * 12;
        guy(cameraman, c.t, 'studio', 0.75, 2.75, { yaw: Math.PI - 0.3, pose: 'hold', expr: 'happy' }); reach(cameraman, -1, filmCam.localToWorld(filmCam.userData.crank.position.clone().add(V(0, -0.1 * Math.cos(c.t * 12), 0.1 * Math.sin(c.t * 12)))));
        guy(director, c.t, 'studio', -1.7, 2.3, { yaw: Math.PI + 0.25, pose: 'open', expr: 'happy', mouth: 0.4 + 0.3 * Math.abs(Math.sin(c.t * 7)) });
        { const H = headW(director), f = fwd(director.root); place(megaphone, H.clone().addScaledVector(f, 0.16).add(V(0, -0.06, 0)), director.root.rotation.y); reach(director, -1, megaphone.position.clone().add(V(0, -0.06, 0))); }
        guy(crew, c.t, 'studio', 2.8, -4.15, { y: 1.9, yaw: -Math.PI / 2 - 0.4, pose: 'cheer', k: 0.5 + 0.5 * Math.abs(Math.sin(c.t * 5)), expr: 'happy' });
        snow(W3('studio', 0.6, 0, -6.0), c.t, { box: 6, h: 3.5, size: 0.07, drift: [-0.4, 0] });
        light(W3('studio', -3, 4, 0), '#fff4d8', 5, 16, 1.0);
      },
    },
    // 70.83-72.92 "y en Nueva York te hacen una estatua.": Central Park, December: around your bronze, from below
    statue: {
      set: 'park', dof: 0.0008, hand: 0.01, cap: 0.86,
      cam: (c) => { const a = lerp(1.25, 0.55, sstep(0, 1, c.u)), C = W3('park', 0, 1.95, 0.1), r = lerp(3.4, 3.0, c.u); return { pos: C.clone().add(V(r * Math.sin(a), lerp(-1.45, -1.3, c.u), r * Math.cos(a))).toArray(), look: C.clone().add(V(0, 0.25, 0)).toArray(), fov: 44 }; },
      focus: W3('park', 0, 2.1, 0.1),
      act(c) { snow(W3('park', 0, 0, 1), c.t, { box: 14, h: 9, size: 0.05 }); },
    },
    // 72.92-74.15 "¡Y vas a verla!": and there you are, beside it: you look up at yourself, bark at it, and the crowd laughs
    statue2: {
      set: 'park', dof: 0.0014, hand: 0.012, cap: 0.86,
      cam: { pos: at('park', -4.2, 1.6, 6.4), to: at('park', -3.9, 1.55, 6.0), look: at('park', -1.2, 1.4, 1.2), fov: 40 },
      focus: () => balto.headPos(),
      act(c) {
        const bark = c.t > 73.3 && c.t < 73.9;
        dog(balto, c.t, 'park', -1.35, 1.7, { face: [0, 0.1], sit: bark ? 0 : 1, expr: bark ? 'alert' : 'alert', bark, look: [0, 0.65], tilt: bark ? 0 : 0.35 * Math.sin(c.t * 2.5), collar: 1, wag: 1.2 });
        const sp = [[-3.6, 0.2], [-2.9, -0.8], [1.6, 2.6], [2.4, 1.4], [-0.4, 3.2]];
        nyc.slice(0, 5).forEach((p, i) => { const [x, z] = sp[i]; guy(p, c.t, 'park', x, z, { face: [-1.35, 1.7], pose: c.u > 0.45 ? (i % 2 ? 'cheer' : 'open') : 'idle', expr: c.u > 0.45 ? 'happy' : 'neutral', mouth: c.u > 0.45 ? 0.4 * Math.abs(Math.sin(c.t * 10 + i)) : 0 }); });
        if (bark) spr('excl', balto.headPos().add(V(0.1, 0.4, 0)), 0.16);
      },
    },

    // 74.15-76.23 "Pero la fama se apaga.": the house empties, the spotlight dies, and the curtain comes down on you
    fall: {
      set: 'stage', dof: 0, hand: 0.006, cap: 0.86,
      cam: { pos: at('stage', 0, 5.0, 11.5), to: at('stage', 0, 5.3, 13.2), look: at('stage', 0, 2.2, -4.0), fov: 40 },
      act(c) {
        const off = sstep(0.5, 0.66, c.u), drop = sstep(0.6, 0.95, c.u);
        spotOn(1 - off); curtain.position.y = lerp(9.0, STG_Y, drop);
        dogW(balto, c.t, W3('stage', PED.x, STG_Y + 0.66, PED.z), 0, { sit: 1, expr: 'sad', ears: 0.9, tailDown: 1, collar: 1, look: [0, -0.2] });
        audience(c, { only: [0, 5], expr: 'bored' });
        guy(nyc[2], c.t, 'stage', lerp(2, 6, c.u), 3.6, { yaw: Math.PI / 2, walk: 1, expr: 'bored' }); guy(nyc[3], c.t, 'stage', lerp(3, 7.5, c.u), 3.6, { yaw: Math.PI / 2, walk: 1, expr: 'neutral' });
      },
    },
    // 76.23-77.99 "Os venden a ti y a tus compañeros": by the ghost light, money changes hands and so do your leashes
    sold: {
      set: 'stageDark', dof: 0.0016, hand: 0.01, cap: 0.86,
      cam: { pos: at('stage', 0.5, STG_Y + 1.3, 6.2), to: at('stage', 0.4, STG_Y + 1.2, 5.6), look: at('stage', 0.2, STG_Y + 0.8, -0.1), fov: 44 },
      focus: W3('stage', 0.8, STG_Y + 1.1, 0.1),
      act(c) {
        const g = sstep(0.25, 0.6, c.u);
        curtain.position.y = STG_Y;
        guy(seller, c.t, 'stage', 0.1, 0.1, { y: STG_Y, face: [1.7, 0.2], pose: 'hold', expr: 'smirk' });
        guy(barker, c.t, 'stage', 1.7, 0.2, { y: STG_Y, face: [0.1, 0.1], pose: 'hold', expr: 'smirk', look: [0.3, 0] });
        const a = hands(barker)[0], b = hands(seller)[1], p = a.clone().lerp(b, g); place(cash, p, 0.3); reach(barker, -1, g < 0.5 ? p : a); if (g > 0.4) reach(seller, 1, p);
        const lh = hands(seller)[0];
        [[balto, -0.6, 0.55], [packs[2], -1.25, 0.1], [packs[3], -0.85, -0.45]].forEach(([d, x, z]) => { dog(d, c.t, 'stage', x, z, { y: STG_Y, face: [0.4, 0.3], sit: 1, expr: 'sad', ears: 0.9, tailDown: 1, collar: 1, look: [0, 0.3] }); rope(neck(d), lh, 0.007); });
        light(W3('stage', 1.4, STG_Y + 1.85, -0.6), '#fff0c8', 5, 7, 1.2);
      },
    },
    // 77.99-80.03 "a una barraca de Los Ángeles.": sunshine, palms and a striped tent: down from the palm tops to the barker
    freak: {
      set: 'fair', dof: 0, hand: 0.01, cap: 0.86,
      cam: { pos: at('fair', 7, 10, 17), to: at('fair', 2.8, 1.9, 9.4), look: at('fair', 0, 5, -4), lookTo: at('fair', -0.2, 2.4, -0.5), fov: 48, ease: 'out' },
      act(c) {
        barkerAt(c, 'fair', -1.6, 1.4, { y: 0.4, face: [1.5, 5] });
        const W = [[1.8, 5.2, 0], [3.0, 6.4, 1], [-3.2, 5.6, 3], [4.6, 3.8, 4], [0.6, 6.8, 5]];
        W.forEach(([x, z, i]) => { guy(la[i], c.t, 'fair', x, z, { face: [0, -0.8], walk: 1, expr: 'happy', talk: i % 2, size: i === 5 ? 0.66 : undefined }); la[i].root.position.addScaledVector(fwd(la[i].root), 0.8 * c.s); });
      },
    },
    // 80.03-82.26 "Encadenados y mal comidos...": along the pens, low and slow: chains, straw, empty bowls; you, at the end
    freak2: {
      set: 'tent', dof: 0.0016, hand: 0.01, cap: 0.86,
      cam: (c) => ({ pos: at('tent', lerp(-5.6, -0.9, sstep(0, 1, c.u)), 0.72, -3.45), look: at('tent', lerp(-4.4, 0.1, sstep(0, 1, c.u)), 0.42, -5.1), fov: 44 }),
      act(c) { penDogs(c); baltoPen(c, { yaw: -0.5, look: [0, -0.05] }); tentLights(c); },
    },
    // 82.26-84.47 "y la gente paga por mirarte.": your view, through the bars: faces, fingers, laughter, and the barker
    freak3: {
      set: 'tent', dof: 0.0018, hand: 0.012, cap: 0.86,
      cam: (c) => ({ pos: at('tent', 0.15, 0.62, -4.55), look: at('tent', lerp(0.4, -0.2, c.u), 1.35, -1.4), fov: 50 }),
      focus: W3('tent', 0, 1.3, -1.9),
      act(c) {
        const P = [[-1.6, -2.1, 0, 'point'], [-0.6, -1.9, 1, 'open'], [0.4, -2.05, 3, 'point'], [1.4, -1.85, 4, 'idle'], [-0.1, -2.2, 5, 'point']];
        P.forEach(([x, z, i, pose]) => guy(la[i], c.t, 'tent', x, z, { face: [0, -5], pose, k: 1, expr: 'happy', mouth: 0.3 + 0.3 * Math.abs(Math.sin(c.t * 9 + i)), look: [0, -0.5], headPitch: 0.15, size: i === 5 ? 0.66 : undefined }));
        barkerAt(c, 'tent', 2.4, -1.6, { face: [0, -5] });
        tentLights(c); baltoPen(c, { look: [0, 0.3] });
      },
    },
    // 84.47-87.15 "En 1927, un hombre de Cleveland": a man in a bowler strolls along the rope with a bag of peanuts
    kimble: {
      set: 'tent', dof: 0.0014, hand: 0.012, cap: 0.86,
      cam: (c) => { const x = lerp(3.6, 1.2, c.u); return { pos: at('tent', x - 0.6, 1.5, 0.6), look: at('tent', x - 0.35, 1.25, -1.9), fov: 42 }; },
      focus: () => headW(kimble),
      act(c) {
        const x = lerp(3.6, 1.2, c.u), eat = pulse(((c.t * 0.7) % 1), 0.1, 0.4);
        guy(kimble, c.t, 'tent', x, -1.9, { yaw: -Math.PI / 2 + 0.25, walk: 1, expr: 'happy', mouth: 0.25 * eat * Math.abs(Math.sin(c.t * 12)), look: [0.3, 0] });
        holdAt(peanuts, kimble, -1, -0.05); reach(kimble, 1, eat > 0.5 ? headW(kimble).addScaledVector(fwd(kimble.root), 0.15).add(V(0, -0.12, 0)) : peanuts.position.clone().add(V(0, 0.1, 0)));
        penDogs(c); baltoPen(c); tentLights(c);
        guy(la[3], c.t, 'tent', -2.2, -1.8, { face: [-2.4, -5], pose: 'point', expr: 'happy' });
      },
    },
    // 87.15-88.23 "te reconoce.": he freezes mid-peanut and looks again: it's you
    kimble2: {
      set: 'tent', dof: 0.002, hand: 0.015, cap: 0.86,
      cam: (c) => ({ pos: at('tent', 1.6, 1.45, -3.9), look: headW(kimble).add(V(0, -0.05, 0)).toArray(), fov: lerp(58, 48, sstep(0, 0.7, c.u)) }),
      focus: () => headW(kimble),
      act(c) {
        const turn = sstep(0.05, 0.25, c.u), drop = sstep(0.3, 0.7, c.u);
        guy(kimble, c.t, 'tent', 1.1, -1.95, { yaw: lerp(-Math.PI / 2 + 0.25, yawTo(1.1, -1.95, 0.5, -5.0), turn), pose: turn > 0.5 ? 'open' : 'idle', k: turn, expr: turn > 0.5 ? 'shock' : 'happy', look: [0, 0.1] });
        place(peanuts, hands(kimble)[0].add(V(0, -1.0 * drop * drop, 0)), drop * 3, { rz: drop * 2 });
        if (turn > 0.5) spr('excl', headW(kimble).add(V(0.25, 0.45, 0)), 0.2);
        tentLights(c); baltoPen(c, { look: [0, 0.3], expr: 'alert', ears: 0.2, headDown: 0 });
      },
    },

    // 88.23-90.58 "Su ciudad abre una colecta para comprarte...": Cleveland in the snow: the newspaper's Balto Fund, and a line
    // of people at the coin jar
    fund: {
      set: 'cle', dof: 0.0008, hand: 0.012, cap: 0.86,
      cam: { pos: at('cle', 3.6, 2.3, 6.8), to: at('cle', 3.0, 2.45, 5.9), look: at('cle', -0.4, 2.7, -5.5), fov: 46 },
      act(c) {
        paintFund(lerp(0.06, 0.2, c.u)); fundLine(c);
        guy(kimble, c.t, 'cle', 1.6, -5.3, { face: [0.5, 0], pose: 'point', k: 1, expr: 'happy', mouth: 0.3 + 0.3 * Math.abs(Math.sin(c.t * 7)) });
        cleSnow(c, W3('cle', 0, 0, -2));
      },
    },
    // 90.58-92.71 "y los niños rompen sus huchas.": on a crate on the sidewalk: hammers up... and the piggy banks burst
    piggy: {
      set: 'cle', dof: 0.0016, hand: 0.015, cap: 0.86,
      cam: { pos: at('cle', 9.0, 0.9, -1.5), to: at('cle', 8.9, 0.85, -1.9), look: at('cle', 8.65, 0.85, -4.4), fov: 46 },
      focus: W3('cle', 8.65, 0.7, -4.4),
      act(c) {
        const hit = 91.91, k = c.t < hit ? sstep(hit - 0.9, hit - 0.25, c.t) : 1 - sstep(hit, hit + 0.08, c.t), broke = c.t >= hit;
        [[7.9, -5.0, 0], [8.65, -5.15, 1], [9.4, -5.0, 2]].forEach(([x, z, i]) => {
          const kd = kids27[i]; guy(kd, c.t, 'cle', x, z, { face: [x, -2], pose: broke ? 'cheer' : 'hold', k: 1, expr: broke ? 'happy' : 'neutral', mouth: broke ? 0.4 : 0, size: 0.66 });
          const pigPos = W3('cle', x, 0.42, -4.4);
          if (!broke) { place(pigs[i], pigPos, 0.2 * Math.sin(i)); const hp = pigPos.clone().add(V(0, 0.35 + 0.55 * k, -0.25 * k)); reach(kd, -1, hp); reach(kd, 1, hp.clone().add(V(0.06, 0, 0))); place(hammers[i], hp.clone().add(V(0, -0.12, 0)), 0, { rx: -1.2 * k + 0.3 }); }
          else { const a = c.t - hit; for (let j = 0; j < 5; j++) { const ang = j * 1.26 + i, sp = 1.4 + hash(j, i) * 0.8; const q = pigPos.clone().add(V(Math.cos(ang) * sp * a, 0.15 + 2.4 * a - 4.9 * a * a, Math.sin(ang) * 0.4 * a)); if (q.y > 0.5) spr(j % 2 ? 'coin' : 'chip', q, j % 2 ? 0.1 : 0.07, { rot: a * 9 + j, col: j % 2 ? undefined : '#f4a0b8' }); }
            for (let j = 0; j < 6; j++) { const q = pigPos.clone().add(V(-0.25 + 0.1 * j, 0.03, 0.12 * Math.sin(j * 2))); spr('coin', q, 0.07, { rot: j }); } }
        });
        cleSnow(c, W3('cle', 8.5, 0, -3));
      },
    },
    // 92.71-95.67 "En diez días juntan dos mil dólares.": the thermometer on the fund board climbs to the top; confetti
    coins: {
      set: 'cle', dof: 0.0008, hand: 0.012, cap: 0.86,
      cam: { pos: at('cle', 0.9, 1.2, -1.2), to: at('cle', 0.7, 1.35, -1.6), look: at('cle', 0, 4.6, -6.8), lookTo: at('cle', 0, 4.4, -6.8), fov: 46 },
      act(c) {
        const k = sstep(92.9, 94.3, c.t); paintFund(lerp(0.22, 1, k));
        const top = k >= 1;
        [[-1.8, -5.0, 0], [-0.7, -5.4, 1], [0.8, -5.2, 2], [1.9, -4.9, 3]].forEach(([x, z, i]) => guy(nyc[i], c.t, 'cle', x, z, { face: [0, -6.8], pose: top ? 'cheer' : 'idle', k: 1, expr: top ? 'happy' : 'neutral', mouth: top ? 0.4 : 0, look: [0, 0.6], headPitch: -0.2 }));
        guy(kids27[0], c.t, 'cle', -0.2, -4.6, { face: [0, -6.8], pose: top ? 'cheer' : 'idle', expr: 'happy', size: 0.66 });
        if (top) { const a = c.t - 94.3; for (let j = 0; j < 18; j++) { const x = -2.4 + hash(j, 1) * 4.8, y = 6.2 - ((a * (0.8 + hash(j, 2)) + hash(j, 3) * 0.6) % 5.5), z = -6.2 + hash(j, 4) * 1.4; spr('conf', W3('cle', x + 0.2 * Math.sin(a * 3 + j), y, z), 0.09, { rot: a * 5 + j, col: ['#ff4a6a', '#ffd43b', '#4ac8ff', '#7ae05a', '#ff8a3a'][j % 5] }); } }
        if (top) glint(W3('cle', 0, 6.4, -6.6), 0.8);
      },
    },
    // 95.67-97.55 "Llegas a Cleveland con un desfile,": under the welcome banner: the band, the crowd, and you riding on a truck
    parade: {
      set: 'cle', dof: 0, hand: 0.015, cap: 0.86,
      cam: (c) => { const x = lerp(-27.5, -22.5, c.u); return { pos: at('cle', x + lerp(1.0, 0.7, c.u), lerp(3.4, 3.1, c.u), lerp(4.3, 3.9, c.u)), look: at('cle', x - 1.55, 1.95, -0.6), fov: 52 }; },
      act(c) {
        const x = lerp(-27.5, -22.5, c.u);
        show(truck.group); truck.group.position.copy(W3('cle', x, 0, 0)); truck.group.rotation.set(0, Math.PI / 2, 0); truck.body.position.y = 0.02 * Math.sin(c.t * 9);
        for (const w of truck.wheels) w.rotation.x = c.t * 6;
        dogW(balto, c.t, W3('cle', x - 1.25, 1.97 + truck.body.position.y, 0), Math.PI / 2, { sit: 1, expr: 'happy', collar: 1, wag: 1.5, pant: 1, look: [0.25 * Math.sin(c.t * 2), 0.2] });
        dogW(packs[2], c.t, W3('cle', x - 2.45, 1.05, -0.5), Math.PI / 2 - 0.3, { sit: 1, expr: 'happy', collar: 1, pant: 1 });
        guy(kimble, c.t, 'cle', 0, 0, { yaw: Math.PI / 2 + 0.3, pose: 'wave', expr: 'happy', mouth: 0.3 }); kimble.root.position.copy(W3('cle', x - 2.2, 1.05, 0.3));
        guy(tubist, c.t, 'cle', x + 2.0, -1.2, { yaw: Math.PI / 2, walk: 1, pose: 'hold', expr: 'happy' }); place(tuba, mid(tubist).add(V(0.15, 0.25, 0)), Math.PI / 2);
        guy(drummer, c.t, 'cle', x + 2.0, 1.2, { yaw: Math.PI / 2, walk: 1, pose: 'hold', expr: 'happy' }); place(drum, mid(drummer).add(V(0.25, 0, 0)), Math.PI / 2); reach(drummer, -1, drum.position.clone().add(V(0.1, 0.1 + 0.1 * Math.abs(Math.sin(c.t * 8)), 0.15)));
        nyc.slice(0, 8).forEach((p, i) => { const px = -33.5 + i * 1.75 + hash(i, 4) * 0.5; guy(p, c.t, 'cle', px, -4.3 - 0.4 * (i % 2), { face: [x - 1.2, 0], pose: i % 3 === 1 ? 'wave' : 'cheer', expr: 'happy', mouth: 0.35 }); });
        kids27.slice(0, 4).forEach((p, i) => guy(p, c.t, 'cle', -32.6 + i * 3.3, -3.6, { face: [x - 1.2, 0], pose: 'wave', expr: 'happy', mouth: 0.3, size: 0.66 }));
        for (let j = 0; j < 16; j++) { const a = (c.t * 0.5 + j / 16) % 1; spr('conf', W3('cle', x - 4.5 + hash(j, 1) * 6, 5.5 - a * 5.0, -2.5 + hash(j, 2) * 5), 0.08, { rot: c.t * 4 + j, col: ['#ff4a6a', '#ffd43b', '#4ac8ff', '#7ae05a'][j % 4] }); }
      },
    },
    // 97.55-99.59 "y vives tus últimos años en el zoo,": the Brookside Zoo in winter: your own yard, your own kennel
    zoo: {
      set: 'zoo', dof: 0, hand: 0.01, cap: 0.86,
      cam: { pos: at('zoo', -9.5, 6.5, 13), to: at('zoo', -3.2, 2.0, 8.2), look: at('zoo', -1, 0.8, -4), lookTo: at('zoo', 0.6, 0.7, -2.4), fov: 46, ease: 'out' },
      act(c) {
        oldBalto(c, 1.2, -1.7, { yaw: 0.3, lie: 1, expr: 'happy', wag: 0.6, look: [-0.4, 0.2] });
        guy(keeper, c.t, 'zoo', 2.6, -0.8, { face: [1.2, -1.7], pose: 'hold', expr: 'happy', lean: 0.2 }); const bw = W3('zoo', 2.1, 0.05, -1.25);
        place(bowl, bw, 0); reach(keeper, 1, bw.clone().add(V(0.05, 0.35, 0))); place(bag, hands(keeper)[1].add(V(0, -0.05, 0)), 0.4, { rz: 1.2 });
      },
    },
    // 99.59-101.11 "rodeado de niños.": children at your fence; you lick a hand through the rails
    zoo2: {
      set: 'zoo', dof: 0.0016, hand: 0.012, cap: 0.86,
      cam: { pos: at('zoo', 0.15, 1.5, -0.8), to: at('zoo', 0.05, 1.45, -0.35), look: at('zoo', -0.45, 1.0, 3.5), fov: 44 },
      focus: () => balto.headPos(),
      act(c) {
        const lick = Math.abs(Math.sin(c.t * 6));
        oldBalto(c, 0.1, 2.3, { face: [-0.45, 3.5], expr: 'happy', pant: 0.8, mouth: 0.3 * lick, wag: 1.6, look: [0, 0.35] });
        [[-1.25, 3.55, 0], [-0.45, 3.5, 1], [0.35, 3.6, 2]].forEach(([x, z, i]) => { guy(kids27[i], c.t, 'zoo', x, z, { face: [0.1, 1.6], pose: i === 1 ? 'hold' : (i % 2 ? 'wave' : 'cheer'), expr: 'happy', mouth: 0.35, size: 0.66 }); });
        reach(kids27[1], 1, balto.headPos().addScaledVector(fwd(balto.root), 0.2).add(V(0, -0.05, 0)));
        for (let i = 0; i < 3; i++) { const s = (c.t * 1.2 + i / 3) % 1; spr('heart', balto.headPos().add(V(-0.3 + i * 0.3, 0.4 + s * 0.5, 0.2)), 0.11, { op: 1 - s }); }
      },
    },

    // 101.11-104.71 "Hoy, en Central Park, los niños se suben a tu estatua.": today, sunny: kids climbing all over your bronze
    park: {
      set: 'parkToday', dof: 0.001, hand: 0.012, cap: 0.86,
      cam: (c) => { const a = lerp(0.95, 0.3, sstep(0, 1, c.u)), C = W3('park', 0, 1.5, 0.1); return { pos: C.clone().add(V(4.6 * Math.sin(a), 0.15, 4.6 * Math.cos(a))).toArray(), look: C.clone().add(V(0, 0.25, 0)).toArray(), fov: 46 }; },
      act(c) {
        const B = bronzeBalto.root; B.updateMatrixWorld(true); const yb = B.rotation.y;
        guy(kids[0], c.t, 'park', 0, 0, { yaw: yb + Math.PI / 2, sit: 1, pose: 'cheer', k: 0.6 + 0.4 * Math.abs(Math.sin(c.t * 3)), expr: 'happy', mouth: 0.4, size: 0.68 });
        kids[0].root.position.copy(B.localToWorld(V(0, 0.42, -0.15))).add(V(0, -0.38, 0));
        guy(kids[1], c.t, 'park', -0.9, 0.9, { face: [2.6, 3.9], pose: 'cheer', k: 1, expr: 'happy', mouth: 0.35, size: 0.68 }); kids[1].root.position.y += 1.2;
        guy(kids[2], c.t, 'park', -2.6, 0.9, { face: [0.5, 3.5], pose: 'wave', expr: 'happy', mouth: 0.3, size: 0.68 });
        guy(modern[0], c.t, 'park', 3.3, 0.6, { face: [0, 0.4], pose: 'aim', expr: 'happy' }); place(phone, mid(modern[0]).add(V(0, 0.12, 0)), yawTo(3.3, 0.6, 0, 0.4));
        guy(modern[1], c.t, 'park', -2.6, 3.2, { face: [0, 0.5], pose: 'wave', expr: 'happy' });
      },
    },
    // 104.71-107.01 "Tú salvaste a los niños de Nome...": Nome, the morning after: a little girl waves at you from the hospital door
    end2: {
      set: 'nomeDawn', dof: 0.0016, hand: 0.01, cap: 0.86,
      cam: { pos: at('nome', 41.9, 1.15, 2.5), to: at('nome', 42.15, 1.12, 2.1), look: at('nome', 44.0, 1.05, -1.2), fov: 44 },
      focus: () => headW(child),
      act(c) {
        dog(balto, c.t, 'nome', 42.6, 0.45, { face: [44.2, -1.4], sit: 1, expr: 'happy', wag: 1.5, harness: 1, frost: 1, look: [0, 0.2] });
        guy(child, c.t, 'nome', 44.2, -1.4, { face: [42.6, 0.45], pose: 'wave', expr: 'happy', mouth: 0.35 });
        guy(mother, c.t, 'nome', 44.9, -2.1, { face: [42.6, 0.45], pose: 'idle', expr: 'happy' }); reach(mother, -1, headW(child).add(V(0.12, -0.25, -0.1)));
        guy(kaasen, c.t, 'nome', 41.7, -0.5, { face: [44.2, -1.4], pose: 'hips', expr: 'happy' });
        for (const p of chimneys.slice(0, 8)) chimney(W3('nome', p.x, p.y, p.z), c.t, 3, 0.5);
      },
    },
    // 107.01-110.95 "y luego, otros niños te salvaron a ti.": sunset at the zoo; the children hug you, and we rise away
    end3: {
      set: 'zooDusk', dof: 0.0012, hand: 0.01, cap: 0.86,
      cam: (c) => { const k = sstep(0.5, 1, c.u); return { pos: at('zoo', lerp(0.3, 1.0, k), lerp(1.12, 5.4, k), lerp(lerp(2.75, 2.45, c.u), 10.0, k)), look: at('zoo', 0, lerp(0.85, 0.5, k), lerp(-0.6, -1.4, k)), fov: lerp(46, 48, k) }; },
      focus: () => balto.headPos(),
      act(c) {
        oldBalto(c, 0, -0.6, { face: [0.3, 3], sit: 1, expr: 'happy', wag: 1.2, look: [0, 0.15] });
        const K = [[-0.62, -0.45, 0], [0.64, -0.4, 1], [0.2, -1.35, 2]];
        K.forEach(([x, z, i]) => { guy(kids27[i], c.t, 'zoo', x, z, { face: [0.2 * x, 2.2], pose: 'hold', expr: 'happy', size: 0.66 }); const H = balto.headPos(); reach(kids27[i], -1, H.clone().add(V(0, -0.2, 0))); reach(kids27[i], 1, H.clone().add(V(x > 0 ? -0.1 : 0.1, -0.3, 0.05))); });
        for (let i = 0; i < 4; i++) { const s = (c.t * 0.9 + i / 4) % 1; spr('heart', balto.headPos().add(V(-0.45 + i * 0.3, 0.5 + s * 0.7, 0.1)), 0.13, { op: 1 - s }); }
      },
    },
  };

  return {
    sets, shots, cards: CARDS, css: CSS, dbg: { balto, kaasen, sep, S },
    frame(t) {
      nSpr = 0; nLight = 0; nRope = 0;
      kickL.length = 0; breathL.length = 0; smokeL.length = 0;
      for (const s of sprites) { s.visible = false; s.material.color.set('#ffffff'); }
      for (const L of LIGHTS) L.intensity = 0;
      for (const r of ropes) r.visible = false;
      for (const p of props) { p.visible = false; p.scale.setScalar(1); }
      bzL.visible = false; snowP.visible = false;
      spot.visible = false; pool.visible = false; curtain.position.y = 9.0;
      bare(false); seep.visible = false;
      for (const p of people) { p.root.rotation.order = 'XYZ'; p.root.rotation.set(0, p.root.rotation.y, 0); }
      for (const d of allDogs) d.root.scale.setScalar(d.size);
      bronzeBalto.update(0.6, { look: [0.2, 0.25], expr: 'determined', tail: 1, wag: 0 });
    },
    after() { kick.set(kickL); breath.set(breathL); smoke.set(smokeL); },
  };
}
