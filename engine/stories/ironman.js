// "Iron Man" (Iron Man, 2008). Sets, cast, shots and cards for videos/ironman.txt.
// In the script, Tony Stark had to say that he was NOT the armoured hero. You are the actor (a generic toon: short black
// curly hair, clean-shaven in 2007, green eyes; grey curls and a short grey beard in 2019). At the final press conference
// you read the alibi on the cards (the armour is your bodyguard, you were on your yacht), hesitate, put the cards down and
// improvise «La verdad es que... ¡yo soy Iron Man!». It was not in the script: the comic heroes on a kiosk take their
// masks off. Will they cut the line? Flashback: the studio bosses did not want you (your past, a risk), the director
// fought for you, the screen test convinced them. The producer sees the line, loves it, it stays. The film is a hit and
// starts the universe. Eleven years later the farewell has no line until the editor proposes «la de entonces»: the last
// thing shot, next to the stage of your screen test.
// Nothing from the film or Marvel is recreated: our armour is our own design (matte cobalt and graphite, rounded diving-suit
// plates, a dome helmet with a horizontal amber visor, a lime rhombus light on the left shoulder, a plain chest); no red
// and gold, no T slit, no circular chest light, no gauntlet, no snap, no purple villain, no Marvel characters, no logos,
// no film music or shots. The actor, the director (thin, shaved head), the producer (red curls, no cap), the executives,
// the editor, the crew and the press are generic toons with no likeness. Every gag text uses the channel lettering.
// Sets: the press-conference set inside a sound stage (2007), a Los Angeles news kiosk (2007), the studio boardroom
// (2006), the screen-test stage (2006, inside stage B of the studio street), the screening room (2007), the premiere
// cinema (2008), the corridor of posters (the universe), the green-screen stage (2018), the cutting room (2019) and the
// studio street with the two stages (2019).
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { Character } from '../character.js';
import * as F from '../fruita.js';
import * as K from '../kit.js';
import * as RIG from '../rig.js';
import { makeCamera } from '../shot.js';
import { people } from '../people.js';
import { mesh, toonMat, outline, outlineMat, canvasTex } from '../toon.js';
import { smooth, lerp } from '../timeline.js';

const hash = (i, k = 0) => { const x = Math.sin(i * 127.1 + k * 311.7 + 0.5) * 43758.5453; return x - Math.floor(x); };
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const sstep = (a, b, x) => smooth((x - a) / (b - a));
const pulse = (t, a, b, e = 0.12) => sstep(a, a + e, t) * (1 - sstep(b - e, b, t));
const clamp01 = (x) => Math.max(0, Math.min(1, x));
const box = F.box;
const PI = Math.PI;
const cylM = (r0, r1, h, col, x = 0, y = 0, z = 0, th = 0.01, seg = 24) => { const m = mesh(new THREE.CylinderGeometry(r0, r1, h, seg), typeof col === 'string' ? toonMat(col) : col); m.position.set(x, y, z); return th ? outline(m, th) : m; };
const glowMat = (col, o = {}) => new THREE.MeshBasicMaterial({ color: col, toneMapped: false, ...o });
const plane = (w, h, mat, x = 0, y = 0, z = 0) => { const m = mesh(new THREE.PlaneGeometry(w, h), mat, { cast: false }); m.position.set(x, y, z); return m; };
const flat = (w, d, col, x = 0, y = 0.01, z = 0) => { const m = plane(w, d, typeof col === 'string' ? toonMat(col) : col); m.rotation.x = -PI / 2; m.position.set(x, y, z); return m; };
const rbox = (w, h, d, r, col, x = 0, y = 0, z = 0, th = 0.01) => { const m = mesh(new RoundedBoxGeometry(w, h, d, 3, r), typeof col === 'string' ? toonMat(col) : col); m.position.set(x, y, z); return th ? outline(m, th) : m; };
const ball = (r, col, x = 0, y = 0, z = 0, th = 0.006, seg = 18) => { const m = mesh(new THREE.SphereGeometry(r, seg, Math.max(8, Math.round(seg * 0.75))), typeof col === 'string' ? toonMat(col) : col); m.position.set(x, y, z); return th ? outline(m, th) : m; };
const tube = (a, b, r, col, th = 0.004, seg = 8) => { const d = b.clone().sub(a), L = d.length(); const m = cylM(r, r, L, col, 0, 0, 0, th, seg); m.position.copy(a).add(b).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); return m; };
const FONT = '"DejaVu Sans", sans-serif', MONO = '"DejaVu Sans Mono", monospace', CH = '"Inter Display", "DejaVu Sans", sans-serif';
const wob = (x, hz = 3, d = 0.3) => (x > 0 ? Math.exp(-x / d) * Math.sin(2 * PI * hz * x) : 0);
const popK = (t, t0, d = 0.25) => { const u = clamp01((t - t0) / d); return u <= 0 ? 0 : u >= 1 ? 1 : 1 + 0.35 * Math.sin(u * PI) * (1 - u) * 2 - (1 - u) * (1 - u) * (1 - u); };
const kf = (t, ks) => { if (t <= ks[0][0]) return ks[0][1]; for (let i = 1; i < ks.length; i++) if (t < ks[i][0]) { const [a, va] = ks[i - 1], [b, vb] = ks[i]; return lerp(va, vb, smooth((t - a) / (b - a))); } return ks[ks.length - 1][1]; };
const q20 = (x) => Math.round(x * 20) / 20;

// ---------------------------------------------------------------- people (generic toons, no likeness)
const WSK = '#f0d2b4', KSK = '#f6dcc4', MSK = '#e2b48c', DSK = '#9a6844', PSK = '#f4dcc8', HAND = '#f0e2cf';
const dress = (top, top2, o = {}) => ({ skin: o.skin || WSK, top, top2, glove: o.glove || HAND, boot: o.boot || '#2a2420', outfit: o.outfit || 'shirt', button: o.button || '#efe8dc', tie: o.tie,
  hair: o.hair, mop: o.mop, mustache: o.mustache, glasses: o.glasses, bob: o.bob, skirt: o.skirt, skirtLen: o.skirt ? (o.skirtLen || 0.42) : undefined, skirtFlare: o.flare,
  blush: o.blush || 'rgba(0,0,0,0)', hatStyle: o.style || null, hat: o.hat, hatTrim: o.trim, shortBeard: o.shortBeard, beard: o.beard, pocket: o.pocket, belt: o.belt, badge: o.badge, cuffs: o.cuffs,
  iris: o.iris, wrinkles: o.wrinkles, pasta: o.pasta });
const YSK = '#f2d0b0', IRIS = '#3aa05a';
const PAL = {
  // you in 2007: a charcoal suit, a sky-blue shirt with no tie (built below), short black curls (built below), green eyes
  you07: dress('#3f444e', '#2c3038', { outfit: 'suit', skin: YSK, glove: '#f0d0b0', boot: '#16161a', iris: IRIS }),
  // you at the 2006 screen test: a brown corduroy jacket over a white T-shirt
  youT: dress('#8a5a34', '#6e4628', { outfit: 'suit', skin: YSK, glove: '#f0d0b0', boot: '#2a2420', iris: IRIS }),
  // you in 2019, inside the worn armour: grey curls, a short grey beard, crow's feet
  you19: dress('#2e4c9c', '#24407e', { outfit: 'plain', skin: YSK, glove: '#4a4f58', boot: '#3a3e46', iris: IRIS, shortBeard: '#8a8a92', wrinkles: true }),
  // the armour (our design) on its stand / standing as the «bodyguard»: the body under the plates is graphite
  suit: dress('#4a4f58', '#3a3e46', { outfit: 'plain', glove: '#2e4c9c', boot: '#3a3e46' }),
  // the director: thin and tall, shaved head, round thick glasses, a checked shirt under a khaki vest (built below)
  dir: dress('#b84a3a', '#8a3428', { outfit: 'shirt', skin: KSK, glasses: '#1e1a16', pasta: true, boot: '#5a4632', button: '#f4f0e4' }),
  // the producer: short, red curls (built below), a maroon turtleneck, a big watch
  prod: dress('#7a2430', '#5e1a24', { outfit: 'plain', skin: PSK, boot: '#2a1e16', blush: '#f0a8a0' }),
  // the 2006 executives: an older one in braces (white hair), a woman with a bob and glasses, a young one with gelled hair
  exA: dress('#dfe8f2', '#b8c8da', { outfit: 'shirt', skin: '#f2d4bc', hair: '#f0f0ec', boot: '#2a1e16', button: '#ffffff' }),
  exB: dress('#4c5c76', '#3a4860', { outfit: 'suit', tie: '#e8e0d0', skin: MSK, bob: '#3a2416', glasses: '#3a2a20', boot: '#1a1a1e', skirt: '#3a4860', skirtLen: 0.4 }),
  exC: dress('#2f3c5c', '#222c46', { outfit: 'suit', tie: '#c8322a', skin: KSK, mop: '#2a2018', boot: '#1a1a1e' }),
  // the editor (2019): a red beard, a grey beanie, a navy hoodie, big headphones (built below)
  edit: dress('#22304e', '#1a2640', { outfit: 'hoodie', skin: PSK, style: 'beanie', hat: '#7c7c84', trim: '#68686e', shortBeard: '#b8562a', boot: '#e8e6e0' }),
  // the 2007 crew: the operator (a cap worn back to front), the script supervisor (a bob, glasses pushed up), the boom
  // operator, the clapper loader
  op: dress('#2c3c5c', '#1e2c46', { outfit: 'plain', skin: WSK, mop: '#8a6a3a', style: 'cap', hat: '#c8b48a', trim: '#a8946a', boot: '#3a3a3a' }),
  scr: dress('#e8d070', '#c8b050', { outfit: 'shirt', skin: KSK, bob: '#6a3a1e', boot: '#e8e8e8', button: '#ffffff' }),
  boom: dress('#5a8a5a', '#3e6a3e', { outfit: 'plain', skin: MSK, mop: '#2a1e14', shortBeard: '#2a1e14', boot: '#6a5a44' }),
  clap: dress('#3a3a40', '#2a2a30', { outfit: 'hoodie', skin: DSK, mop: '#16120e', boot: '#e8e8e8' }),
  // the 2007 press: plain clothes of the time, lanyards with blank cards
  j1: dress('#c8508a', '#a03a6a', { outfit: 'plain', skin: KSK, bob: '#c8903a', boot: '#2a2a2a' }),
  j2: dress('#e8dcc0', '#c8b890', { outfit: 'shirt', skin: DSK, mop: '#16120e', button: '#ffffff', boot: '#3a2a1e' }),
  j3: dress('#5a6a8a', '#46546e', { outfit: 'suit', tie: '#e8c040', skin: WSK, hair: '#8a7a6a', glasses: '#2a2a2a', boot: '#1a1a1e' }),
  j4: dress('#f0f0ec', '#d8d8d0', { outfit: 'shirt', skin: MSK, bob: '#1a1210', boot: '#1a1a1a', button: '#c8c8c8' }),
  j5: dress('#7a8a4a', '#5e6c36', { outfit: 'plain', skin: PSK, mop: '#c8a060', boot: '#4a3a2a', shortBeard: '#b08a50' }),
  j6: dress('#3a6a8a', '#2a5070', { outfit: 'shirt', skin: WSK, mop: '#3a2a1e', glasses: '#1e1e22', boot: '#2a2a2a', button: '#e8f0f4' }),
  // the kiosk man: a brown cardigan, a flat cap, a grey moustache
  vend: dress('#8a6a4a', '#6e523a', { outfit: 'shirt', skin: '#e8c4a0', style: 'flatcap', hat: '#5a5048', trim: '#4a4038', mustache: '#a8a8a8', boot: '#2a2420', button: '#e0d0b0' }),
  // the 2018 crew: a camera assistant (a cap, a grey hoodie) and a first AD (a black vest, a headset)
  c18a: dress('#8a8e94', '#6e7278', { outfit: 'hoodie', skin: KSK, style: 'cap', hat: '#2e3a30', trim: '#232c24', boot: '#e8e6e0', mop: '#5a3a22' }),
  c18b: dress('#26262c', '#1a1a20', { outfit: 'plain', skin: MSK, bob: '#2a1a12', boot: '#2a2a2a' }),
};

// ---------------------------------------------------------------- cards
const CSS = `
.sc-pos { position: absolute; }
.sc { font-family: 'Inter Display', Inter, sans-serif; color: #111; transform-origin: 50% 50%; }
.sc.loc { display: flex; flex-direction: column; align-items: flex-start; gap: 12px; transform-origin: 0 50%; }
.sc.loc.r { align-items: flex-end; transform-origin: 100% 50%; }
.sc.loc i { font-style: normal; background: #ffb43a; border: 7px solid #111; border-radius: 24px; padding: 12px 26px 8px; font: 900 58px/1 'Inter Display'; box-shadow: 0 9px 0 rgba(0,0,0,.3); }
.sc.loc i.sm { font-size: 42px; padding: 10px 22px 6px; border-width: 6px; }
.sc.loc b { font: 900 120px/0.95 'Inter Display'; color: #fff; -webkit-text-stroke: 20px #111; paint-order: stroke fill; letter-spacing: -2px; text-shadow: 0 10px 0 rgba(0,0,0,.35); white-space: nowrap; }
.sc.loc b.xxs { font-size: 72px; -webkit-text-stroke-width: 14px; letter-spacing: -1px; }
.sc.loc u { text-decoration: none; display: inline-block; background: #111; color: #ffb43a; border-radius: 16px; padding: 9px 20px 7px; font: 800 36px/1 'Inter Display'; transform: rotate(-2deg); box-shadow: 0 7px 0 rgba(0,0,0,.3); }
.sc.title { text-align: center; }
.sc.title .tt { font: 900 150px/0.92 'Inter Display'; color: #ffd43b; -webkit-text-stroke: 24px #111; paint-order: stroke fill; letter-spacing: -3px; text-shadow: 0 12px 0 rgba(0,0,0,.35); white-space: nowrap; }
.sc.title .tt.s { font-size: 92px; color: #fff; -webkit-text-stroke-width: 16px; letter-spacing: -2px; }
.sc.title .yr { display: inline-block; background: #e8323a; color: #fff; border: 7px solid #111; border-radius: 24px; padding: 8px 30px 6px; font: 900 60px/1 'Inter Display'; box-shadow: 0 9px 0 rgba(0,0,0,.35); transform: rotate(-3deg); margin-top: 10px; }
.sc.title .yr.b { background: #3a6ad8; }
.sc.quote { text-align: right; }
.sc.quote .q { display: inline-block; text-align: center; background: #fffaf0; border: 8px solid #111; border-radius: 34px; padding: 22px 34px 18px; box-shadow: 0 12px 0 rgba(0,0,0,.3); font: 900 58px/1.04 'Inter Display'; color: #111; letter-spacing: -1px; }
.sc.quote .q em { font-style: normal; color: #e8323a; }
.sc.quote .by { display: inline-block; margin-top: 14px; background: #111; color: #ffb43a; border-radius: 18px; padding: 10px 22px 8px; font: 800 34px/1 'Inter Display'; transform: rotate(-2deg); }
.sc.money { text-align: center; }
.sc.money .n { display: inline-block; font: 900 190px/0.9 'Inter Display'; color: #ffd43b; -webkit-text-stroke: 24px #111; paint-order: stroke fill; letter-spacing: -6px; text-shadow: 0 14px 0 rgba(0,0,0,.35); }
.sc.money .m { display: inline-block; margin-top: 6px; background: #2a9a4a; color: #fff; border: 8px solid #111; border-radius: 28px; padding: 10px 34px 6px; font: 900 70px/1 'Inter Display'; box-shadow: 0 10px 0 rgba(0,0,0,.35); transform: rotate(-2deg); }
.sc.money .yr { display: inline-block; margin: 10px 0 0 14px; background: #e8323a; color: #fff; border: 7px solid #111; border-radius: 22px; padding: 8px 24px 6px; font: 900 52px/1 'Inter Display'; transform: rotate(3deg); box-shadow: 0 8px 0 rgba(0,0,0,.3); }
.sc.fake { display: flex; flex-direction: column; align-items: center; }
.sc.fake i { font-style: normal; background: #e8323a; color: #fff; border: 7px solid #111; border-radius: 22px; padding: 10px 24px 6px; font: 900 54px/1 'Inter Display'; box-shadow: 0 9px 0 rgba(0,0,0,.3); transform: rotate(-3deg); white-space: nowrap; }
.sc.fake s { display: block; width: 0; height: 0; margin-top: 6px; border-left: 40px solid transparent; border-right: 40px solid transparent; border-top: 150px solid #111; text-decoration: none; }
.sc.stamp { text-align: center; }
.sc.stamp div { display: inline-block; color: #e8222a; border: 14px solid #e8222a; border-radius: 26px; padding: 14px 26px 8px; font: 900 64px/1 'Inter Display'; letter-spacing: -1px; background: rgba(255,250,240,.86); white-space: nowrap; }
.sc.tag { display: inline-block; font-style: normal; background: #ffb43a; color: #111; border: 6px solid #111; border-radius: 22px; padding: 10px 22px 6px; font: 900 40px/1 'Inter Display'; box-shadow: 0 8px 0 rgba(0,0,0,.3); white-space: nowrap; transform-origin: 0 50%; }
.sc.tag em { font-style: normal; color: #c8323a; }
`;
const CARDS = {
  // on screen from the very first frame (the cue is on the first word, 0.15)
  title: { html: `<div class="tt">IRON MAN</div><div class="yr">2008</div>`, cls: 'title', style: 'left:0; top:60px; width:1080px', anim: 'pop', delay: -0.45 },
  name: { html: `<i class="sm">EL ACTOR DE IRON MAN</i><b class="xxs">ROBERT DOWNEY JR.</b><u>RODAJE · 2007</u>`, cls: 'loc', style: 'left:52px; top:70px', anim: 'slide' },
  cards: { html: `<i>COARTADA FALSA</i><s></s>`, cls: 'fake', style: 'left:500px; top:470px; width:520px', anim: 'drop', rot: 0, dur: 1.7 },
  quote: { html: `<div class="q">«LA VERDAD ES QUE...<br><em>YO SOY IRON MAN</em>»</div>`, cls: 'quote', style: 'right:40px; top:64px; width:1000px', anim: 'pop' },
  script: { html: `<div>NO ESTABA EN EL GUION</div>`, cls: 'stamp', style: 'left:190px; top:280px; width:700px', anim: 'slam', rot: -8 },
  execs: { html: `<i class="sm">LOS JEFES DE MARVEL</i><u>2006</u>`, cls: 'loc', style: 'left:52px; top:70px', anim: 'slide' },
  favreau: { html: `<i class="sm">EL DIRECTOR</i><b class="xxs">JON FAVREAU</b>`, cls: 'loc', style: 'left:52px; top:70px', anim: 'slide', dur: 1.95 },
  feige: { html: `<i class="sm">EL PRODUCTOR</i><b class="xxs">KEVIN FEIGE</b><u>HOY, JEFE DE MARVEL STUDIOS</u>`, cls: 'loc r', style: 'right:44px; top:70px', anim: 'slide', from: 'right' },
  money: { html: `<div class="n"><span data-count="585" data-dur="0.71" data-delay="0.05">0</span></div><br><div class="m">MILLONES $</div><div class="yr">2008</div>`, cls: 'money', style: 'left:0; top:80px; width:1080px', anim: 'pop' },
  endgame: { html: `<div class="tt s">«VENGADORES:</div><div class="tt">ENDGAME»</div><div class="yr b">2019</div>`, cls: 'title', style: 'left:0; top:70px; width:1080px', anim: 'pop' },
  ford: { html: `<i class="sm">EL MONTADOR DE ENDGAME</i><b class="xxs">JEFFREY FORD</b>`, cls: 'loc', style: 'left:52px; top:70px', anim: 'slide' },
};

// ---------------------------------------------------------------- canvas art
const mkCanvas = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); return c; };
const texOf = (cv) => { const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
const tex = (w, h, draw) => texOf(mkCanvas(w, h, draw));
const rtex = (w, h, draw, rx = 1, ry = 1) => { const t = tex(w, h, draw); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); return t; };
function letter(c, s, x, y, size, col = '#111', font = FONT, w = 900) { c.fillStyle = col; c.font = `${w} ${size}px ${font}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, x, y); }
function fitLetter(c, s, x, y, maxW, size, col = '#111', font = FONT, w = 900) { let z = size; c.font = `${w} ${z}px ${font}`; while (z > 6 && c.measureText(s).width > maxW) { z -= 1; c.font = `${w} ${z}px ${font}`; } letter(c, s, x, y, z, col, font, w); }
function chLetter(c, s, x, y, maxW, size, col = '#ffffff', sw = 0.16) { let z = size; c.font = `900 ${z}px ${CH}`; while (z > 6 && c.measureText(s).width > maxW) { z -= 1; c.font = `900 ${z}px ${CH}`; }
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; if (sw > 0) { c.lineWidth = z * sw; c.strokeStyle = '#111'; c.strokeText(s, x, y); } c.fillStyle = col; c.fillText(s, x, y); return z; }
const scan = (c, W, H, a = 0.14, st = 4) => { c.fillStyle = `rgba(0,0,0,${a})`; for (let y = 0; y < H; y += st) c.fillRect(0, y, W, st / 2); };
const woodDraw = (base, line, n = 8) => (c, W, H) => { c.fillStyle = base; c.fillRect(0, 0, W, H); for (let i = 0; i < n; i++) { c.fillStyle = hash(i, 4) > 0.5 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.07)'; c.fillRect(0, i * H / n, W, H / n); c.fillStyle = line; c.fillRect(0, i * H / n, W, 3); c.fillRect(hash(i, 5) * W, i * H / n, 3, H / n); }
  c.strokeStyle = 'rgba(0,0,0,0.08)'; c.lineWidth = 1.5; for (let i = 0; i < 30; i++) { const y = hash(i, 9) * H; c.beginPath(); c.moveTo(0, y); for (let x = 0; x <= W; x += 16) c.lineTo(x, y + 3 * Math.sin(x * 0.03 + i)); c.stroke(); } };
const concreteDraw = (base, seed = 1) => (c, W, H) => { c.fillStyle = base; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 260; i++) { c.fillStyle = `rgba(${hash(i, seed) > 0.5 ? '255,255,255' : '0,0,0'},${0.03 + 0.05 * hash(i, seed + 1)})`; c.beginPath(); c.arc(hash(i, seed + 2) * W, hash(i, seed + 3) * H, 2 + 8 * hash(i, seed + 4), 0, 7); c.fill(); } };
const tileDraw = (base, grout, n = 8, alt) => (c, W, H) => { c.fillStyle = base; c.fillRect(0, 0, W, H); if (alt) { c.fillStyle = alt; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) if ((i + j) % 2) c.fillRect(i * W / n, j * H / n, W / n, H / n); } c.fillStyle = grout; for (let i = 0; i <= n; i++) { c.fillRect(i * W / n - 1, 0, 2, H); c.fillRect(0, i * H / n - 1, W, 2); } };
const curtainDraw = (a, b, n = 18) => (c, W, H) => { for (let x = 0; x < W; x++) { const k = 0.5 + 0.5 * Math.sin(x / W * PI * n); c.fillStyle = new THREE.Color(a).lerp(new THREE.Color(b), k).getStyle(); c.fillRect(x, 0, 1, H); } };
const checkDraw = (a, b, n = 8) => (c, W, H) => { c.fillStyle = a; c.fillRect(0, 0, W, H); c.fillStyle = b; c.globalAlpha = 0.55; for (let i = 0; i < n; i++) { c.fillRect(i * W / n, 0, W / n * 0.4, H); c.fillRect(0, i * H / n, W, H / n * 0.4); } c.globalAlpha = 1; };
const corduroyDraw = (c, W, H) => { c.fillStyle = '#8a5a34'; c.fillRect(0, 0, W, H); for (let x = 0; x < W; x += 6) { c.fillStyle = 'rgba(0,0,0,0.16)'; c.fillRect(x, 0, 2, H); c.fillStyle = 'rgba(255,255,255,0.06)'; c.fillRect(x + 3, 0, 2, H); } };
// the press-wall pattern (our design, no logo): steel blue, interlocking pale chevrons and dots
const pressWallDraw = (c, W, H) => { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#4f7099'); g.addColorStop(1, '#3a5578'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.strokeStyle = 'rgba(200,225,255,0.28)'; c.lineWidth = 10; c.lineJoin = 'round';
  for (let j = 0; j < 6; j++) for (let i = -1; i < 7; i++) { const x = i * W / 5 + (j % 2) * W / 10, y = j * H / 5; c.beginPath(); c.moveTo(x - 40, y + 30); c.lineTo(x, y - 10); c.lineTo(x + 40, y + 30); c.stroke(); }
  c.fillStyle = 'rgba(255,212,120,0.5)'; for (let j = 0; j < 6; j++) for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(i * W / 5 + (j % 2 ? 0 : W / 10), j * H / 5 + 50, 7, 0, 7); c.fill(); }
  c.fillStyle = 'rgba(0,0,0,0.25)'; c.fillRect(0, H - 14, W, 14); };
const signMat = (map, o = {}) => new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, toneMapped: false, side: THREE.DoubleSide, ...o });
// speech bubbles / signs (channel lettering)
function bubbleDraw(lines, o = {}) { return (c, W, H) => { c.clearRect(0, 0, W, H); const pad = W * 0.03, bh = H * (o.tail === false ? 0.94 : 0.8);
  c.lineJoin = 'round'; c.lineWidth = W * 0.016; c.strokeStyle = '#111'; c.fillStyle = o.bg || '#fffaf0';
  c.beginPath(); c.roundRect(pad, pad, W - pad * 2, bh - pad, H * 0.16); c.fill(); c.stroke();
  if (o.tail !== false) { const tx = o.tail === 'right' ? W * 0.72 : o.tail === 'left' ? W * 0.28 : W * 0.5, dx = o.tail === 'right' ? W * 0.05 : o.tail === 'left' ? -W * 0.05 : 0; c.beginPath(); c.moveTo(tx - W * 0.05, bh - pad * 0.5); c.lineTo(tx + dx, H - pad); c.lineTo(tx + W * 0.06, bh - pad * 0.5); c.closePath(); c.fill(); c.stroke(); c.fillRect(tx - W * 0.05 + 6, bh - pad * 1.4, W * 0.11 - 12, pad * 1.2); }
  const n = lines.length, lh = bh * 0.78 / n;
  lines.forEach(([s, col], i) => chLetter(c, s, W / 2, pad + lh * (i + 0.5) + bh * 0.06, W * 0.86, lh * 0.86, col || '#111111', 0)); }; }
const signDraw = (s, bg, fg, sub) => (c, W, H) => { c.fillStyle = bg; c.fillRect(0, 0, W, H); c.strokeStyle = fg; c.lineWidth = Math.max(4, H / 18); c.strokeRect(H / 18, H / 18, W - H / 9, H - H / 9);
  fitLetter(c, s, W / 2, sub ? H * 0.4 : H / 2 + 3, W * 0.84, H * (sub ? 0.4 : 0.56), fg, CH); if (sub) fitLetter(c, sub, W / 2, H * 0.74, W * 0.8, H * 0.2, fg, CH, 800); };

// ---- you on screens (our toon, drawn): the head centre at (x, y), head radius r px. o: era ('07' suit, 'test' corduroy,
// '19' worn armour + grey beard), talk (0..1), grin (0..1), look (-1..1), lectern (mics + lectern under the chest), shh
// (a finger to the lips), blink
function actorArt(c, x, y, r, o = {}) {
  const era = o.era || '07', LW = r * 0.07; c.save(); c.translate(x, y); c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = '#111'; c.lineWidth = LW;
  // body
  const body = era === '19' ? '#2e4c9c' : era === 'test' ? '#8a5a34' : '#3f444e', inner = era === '19' ? '#4a4f58' : era === 'test' ? '#f4f2ec' : '#a8d4f4';
  c.fillStyle = body; c.beginPath(); c.roundRect(-r * 1.25, r * 0.78, r * 2.5, r * 2.4, r * 0.6); c.fill(); c.stroke();
  c.fillStyle = inner; c.beginPath(); c.moveTo(-r * 0.32, r * 0.82); c.lineTo(0, r * 1.75); c.lineTo(r * 0.32, r * 0.82); c.closePath(); c.fill(); c.stroke();
  if (era === '19') { c.fillStyle = '#b4ff30'; c.beginPath(); c.moveTo(r * 0.95, r * 0.95); c.lineTo(r * 1.08, r * 1.12); c.lineTo(r * 0.95, r * 1.29); c.lineTo(r * 0.82, r * 1.12); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,0.4)'; c.lineWidth = LW * 0.5; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(-r * (0.4 + 0.12 * i), r * (1.2 + 0.2 * hash(i, 3))); c.lineTo(-r * (0.2 + 0.12 * i), r * (1.4 + 0.2 * hash(i, 4))); c.stroke(); } c.strokeStyle = '#111'; c.lineWidth = LW; }
  else for (const s of [-1, 1]) { c.fillStyle = era === 'test' ? '#6e4628' : '#2c3038'; c.beginPath(); c.moveTo(s * r * 0.36, r * 0.8); c.lineTo(s * r * 0.14, r * 1.7); c.lineTo(s * r * 0.6, r * 1.2); c.closePath(); c.fill(); c.stroke(); }
  // head
  c.fillStyle = '#f2d0b0'; c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill(); c.stroke();
  // hair: short curls
  const hc = era === '19' ? '#8e8e96' : '#16141a', hl = era === '19' ? '#d8d8dc' : '#3a3640';
  for (let i = 0; i < 15; i++) { const a = PI * (1.05 + 0.9 * i / 14), rr = r * (0.97 + 0.05 * hash(i, 2)); c.fillStyle = i % 3 === 1 ? hl : hc; c.beginPath(); c.arc(Math.cos(a) * rr * 0.86, Math.sin(a) * rr * 0.78 - r * 0.08, r * 0.24, 0, 7); c.fill(); c.stroke(); }
  c.fillStyle = hc; c.beginPath(); c.ellipse(0, -r * 0.5, r * 0.8, r * 0.42, 0, PI, 0); c.fill();
  // beard (2019)
  if (era === '19') { c.fillStyle = '#b4b4ba'; c.beginPath(); c.ellipse(0, r * 0.5, r * 0.62, r * 0.42, 0, 0, PI); c.fill(); c.stroke(); }
  // eyes, brows, mouth
  const lk = (o.look || 0) * r * 0.07, bl = o.blink || 0;
  for (const s of [-1, 1]) { const ex = s * r * 0.32, ey = -r * 0.02; c.fillStyle = '#fff'; c.beginPath(); c.ellipse(ex, ey, r * 0.17, r * 0.2 * (1 - 0.9 * bl), 0, 0, 7); c.fill(); c.stroke();
    if (bl < 0.5) { c.fillStyle = '#3aa05a'; c.beginPath(); c.arc(ex + lk, ey + r * 0.03, r * 0.08, 0, 7); c.fill(); c.fillStyle = '#111'; c.beginPath(); c.arc(ex + lk, ey + r * 0.03, r * 0.045, 0, 7); c.fill(); }
    c.lineWidth = LW * 1.3; c.beginPath(); c.moveTo(ex - r * 0.16, ey - r * 0.3 - (s > 0 ? (o.brow || 0) * r * 0.1 : 0)); c.quadraticCurveTo(ex, ey - r * 0.4, ex + r * 0.16, ey - r * 0.3); c.stroke(); c.lineWidth = LW; }
  const tk = o.talk || 0, gr = o.grin || 0, my = r * 0.45;
  if (tk > 0.1 || gr > 0.5) { c.fillStyle = '#4a1416'; c.beginPath(); c.moveTo(-r * 0.28, my - gr * r * 0.06); c.quadraticCurveTo(0, my + r * (0.06 + 0.3 * tk + 0.1 * gr), r * 0.28, my - gr * r * 0.1); c.closePath(); c.fill(); c.stroke(); }
  else { c.beginPath(); c.moveTo(-r * 0.24, my); c.quadraticCurveTo(0, my + r * 0.1, r * 0.26, my - r * 0.08); c.stroke(); }
  if (o.shh) { c.fillStyle = '#f0d0b0'; c.beginPath(); c.roundRect(-r * 0.08, my - r * 0.4, r * 0.16, r * 0.55, r * 0.08); c.fill(); c.stroke(); c.beginPath(); c.arc(0, my + r * 0.3, r * 0.2, 0, 7); c.fill(); c.stroke(); }
  // the lectern with its mics
  if (o.lectern) { c.fillStyle = '#8a5a34'; c.beginPath(); c.roundRect(-r * 1.2, r * 1.9, r * 2.4, r * 2, r * 0.1); c.fill(); c.stroke(); c.fillStyle = '#a8763e'; c.fillRect(-r * 1.1, r * 2.0, r * 2.2, r * 0.18);
    const fc = ['#e8323a', '#ffd43b', '#3a7ad8', '#2aa84a', '#f07a2a', '#8a4ad8', '#111111', '#e8e8e8'];
    for (let i = 0; i < 9; i++) { const a = -0.9 + i * 0.225, bx = Math.sin(a) * r * 0.75, by = r * 1.25 + Math.abs(a) * r * 0.25; c.lineWidth = LW * 0.6; c.beginPath(); c.moveTo(0, r * 1.95); c.lineTo(bx, by); c.stroke(); c.lineWidth = LW; c.fillStyle = fc[i % fc.length]; c.beginPath(); c.ellipse(bx, by, r * 0.12, r * 0.15, a, 0, 7); c.fill(); c.stroke(); } }
  c.restore(); }
// generic toon heads for the «CANDIDATOS» screen (k picks a style)
function headArt(c, x, y, r, k) { c.save(); c.translate(x, y); c.lineWidth = r * 0.08; c.strokeStyle = '#111';
  const sk = ['#f0d2b4', '#9a6844', '#f6dcc4', '#e2b48c'][k % 4], hr = ['#c8a060', '#16120e', '#9a9aa0', '#6a3a1e'][k % 4];
  c.fillStyle = ['#2a2a34', '#3a4a6a', '#5a3a2a', '#2a5a4a'][k % 4]; c.beginPath(); c.ellipse(0, r * 1.7, r * 1.25, r * 0.9, 0, PI, 0); c.fill(); c.stroke();
  c.fillStyle = sk; c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill(); c.stroke(); c.fillStyle = hr; c.beginPath(); c.arc(0, -r * 0.15, r * 1.02, PI * 1.05, PI * 1.95); c.fill();
  for (const s of [-1, 1]) { c.fillStyle = '#fff'; c.beginPath(); c.ellipse(s * r * 0.35, 0, r * 0.18, r * 0.21, 0, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#111'; c.beginPath(); c.arc(s * r * 0.33, r * 0.04, r * 0.07, 0, 7); c.fill(); }
  c.beginPath(); c.arc(0, r * 0.35, r * 0.22, 0.3, PI - 0.3); c.stroke(); c.restore(); }

// ---- our comic heroes (own designs: no Marvel/DC look). k picks the hero; o: shh (a finger to the lips), turn (-1..1 the
// head and eyes towards the TV), unmask (0..1 the mask lifted off), shock (0..1 wide eyes, an O mouth)
const HEROES = [
  { suit: '#f07a2a', mask: '#1a8a8a', hair: '#2a1a10', em: 'star', emc: '#ffd43b', skin: '#f0d2b4' },
  { suit: '#7a3ab8', mask: '#2a1a3a', hood: '#5a2a8a', em: 'comet', emc: '#9ae8ff', skin: '#e2b48c' },
  { suit: '#2aa84a', mask: '#e8e030', hair: '#c8903a', em: 'ring', emc: '#ffffff', skin: '#f6dcc4' },
  { suit: '#c8323a', mask: '#111111', hair: '#111111', em: 'tri', emc: '#ffd43b', skin: '#9a6844', cape: '#ffd43b' },
  { suit: '#3a7ad8', mask: '#f4f0e4', hood: '#2a5ab0', em: 'drop', emc: '#ffffff', skin: '#f4dcc8' },
  { suit: '#e8c040', mask: '#c8322a', hair: '#6a3a1e', em: 'bolt', emc: '#c8322a', skin: '#f0d2b4' },
  { suit: '#1a8a8a', mask: '#f07a2a', hood: '#146a6a', em: 'wing', emc: '#ffd43b', skin: '#e2b48c' },
  { suit: '#e85a9a', mask: '#3a2a6a', hair: '#ffd8a0', em: 'heart', emc: '#ffffff', skin: '#f6dcc4' },
];
function heroArt(c, x, y, r, k, o = {}) {
  const H = HEROES[k % HEROES.length], LW = r * 0.08, tn = o.turn || 0, um = clamp01(o.unmask || 0), sh = clamp01(o.shock || 0);
  c.save(); c.translate(x, y); c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = '#111'; c.lineWidth = LW;
  if (H.cape) { c.fillStyle = H.cape; c.beginPath(); c.moveTo(-r * 1.1, r * 0.8); c.lineTo(-r * 1.9, r * 3.2); c.lineTo(r * 1.9, r * 3.2); c.lineTo(r * 1.1, r * 0.8); c.closePath(); c.fill(); c.stroke(); }
  c.fillStyle = H.suit; c.beginPath(); c.roundRect(-r * 1.3, r * 0.75, r * 2.6, r * 2.6, r * 0.7); c.fill(); c.stroke();
  // the chest emblem (simple geometric shapes)
  c.save(); c.translate(0, r * 1.55); c.fillStyle = H.emc; c.beginPath();
  if (H.em === 'star') for (let i = 0; i < 10; i++) { const a = i / 10 * PI * 2 - PI / 2, rr = i % 2 ? r * 0.18 : r * 0.42; c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
  else if (H.em === 'comet') { c.arc(r * 0.15, -r * 0.1, r * 0.22, 0, 7); c.moveTo(0, -r * 0.25); c.lineTo(-r * 0.5, r * 0.3); c.lineTo(-r * 0.1, r * 0.08); }
  else if (H.em === 'ring') { c.arc(0, 0, r * 0.38, 0, 7); c.arc(0, 0, r * 0.2, 0, 7, true); }
  else if (H.em === 'tri') { c.moveTo(0, -r * 0.4); c.lineTo(r * 0.4, r * 0.3); c.lineTo(-r * 0.4, r * 0.3); }
  else if (H.em === 'drop') { c.moveTo(0, -r * 0.42); c.quadraticCurveTo(r * 0.42, r * 0.1, 0, r * 0.35); c.quadraticCurveTo(-r * 0.42, r * 0.1, 0, -r * 0.42); }
  else if (H.em === 'bolt') { c.moveTo(-r * 0.1, -r * 0.42); c.lineTo(r * 0.3, -r * 0.42); c.lineTo(r * 0.05, -r * 0.05); c.lineTo(r * 0.3, -r * 0.05); c.lineTo(-r * 0.2, r * 0.45); c.lineTo(-r * 0.02, r * 0.05); c.lineTo(-r * 0.28, r * 0.05); }
  else if (H.em === 'wing') { c.moveTo(-r * 0.45, -r * 0.1); c.quadraticCurveTo(0, -r * 0.45, r * 0.45, -r * 0.1); c.quadraticCurveTo(0, r * 0.1, -r * 0.45, -r * 0.1); }
  else { c.moveTo(0, r * 0.35); c.bezierCurveTo(-r * 0.55, 0, -r * 0.25, -r * 0.45, 0, -r * 0.15); c.bezierCurveTo(r * 0.25, -r * 0.45, r * 0.55, 0, 0, r * 0.35); }
  c.closePath(); c.fill(); c.stroke(); c.restore();
  // the head (turns: shifts and squashes a little)
  c.save(); c.translate(tn * r * 0.18, 0); c.scale(1 - 0.08 * Math.abs(tn), 1);
  if (H.hood) { c.fillStyle = H.hood; c.beginPath(); c.arc(0, -r * 0.05, r * 1.18, 0, 7); c.fill(); c.stroke(); }
  c.fillStyle = H.skin; c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill(); c.stroke();
  if (H.hair && !H.hood) { c.fillStyle = H.hair; c.beginPath(); c.arc(0, -r * 0.12, r * 1.03, PI * 1.02, PI * 1.98); c.fill(); c.stroke(); }
  // eyes (wide in shock)
  const ew = r * (0.2 + 0.08 * sh), eh = r * (0.2 + 0.12 * sh);
  for (const s of [-1, 1]) { c.fillStyle = '#fff'; c.beginPath(); c.ellipse(s * r * 0.36, -r * 0.05, ew, eh, 0, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#111'; c.beginPath(); c.arc(s * r * 0.36 + tn * r * 0.09, -r * 0.02, r * (0.08 - 0.03 * sh), 0, 7); c.fill(); }
  // the mask (a domino mask round the eyes), lifted up and off by um
  if (um < 0.98) { c.save(); c.translate(um * r * 0.6, -um * r * 1.6); c.rotate(um * 0.9); c.globalAlpha = 1 - sstep(0.75, 0.98, um); c.fillStyle = H.mask; c.beginPath();
    c.moveTo(-r * 0.78, -r * 0.18); c.quadraticCurveTo(-r * 0.4, -r * 0.42, 0, -r * 0.2); c.quadraticCurveTo(r * 0.4, -r * 0.42, r * 0.78, -r * 0.18); c.quadraticCurveTo(r * 0.7, r * 0.25, r * 0.3, r * 0.18); c.quadraticCurveTo(0, r * 0.08, -r * 0.3, r * 0.18); c.quadraticCurveTo(-r * 0.7, r * 0.25, -r * 0.78, -r * 0.18); c.closePath(); c.fill(); c.stroke();
    if (um < 0.05) for (const s of [-1, 1]) { c.fillStyle = '#fff'; c.beginPath(); c.ellipse(s * r * 0.36 + tn * r * 0.05, -r * 0.05, ew * 0.75, eh * 0.65, 0, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#111'; c.beginPath(); c.arc(s * r * 0.36 + tn * r * 0.09, -r * 0.03, r * (0.07 - 0.03 * sh), 0, 7); c.fill(); }
    c.restore(); }
  // the mouth (an O in shock, a smile otherwise)
  if (sh > 0.3) { c.fillStyle = '#4a1416'; c.beginPath(); c.ellipse(0, r * 0.48, r * 0.14, r * 0.2 * sh, 0, 0, 7); c.fill(); c.stroke(); }
  else { c.beginPath(); c.arc(0, r * 0.3, r * 0.28, 0.35, PI - 0.35); c.stroke(); }
  c.restore();
  // «chsss»: a finger over the lips (the hand from below)
  const f = clamp01(o.shh || 0); if (f > 0.02) { c.save(); c.translate(tn * r * 0.18, r * (0.4 + 1.6 * (1 - f))); c.fillStyle = H.suit; c.beginPath(); c.roundRect(-r * 0.3, r * 0.45, r * 0.6, r * 1.4, r * 0.2); c.fill(); c.stroke();
    c.fillStyle = H.skin; c.beginPath(); c.arc(0, r * 0.45, r * 0.3, 0, 7); c.fill(); c.stroke(); c.beginPath(); c.roundRect(-r * 0.08, -r * 0.2, r * 0.16, r * 0.6, r * 0.08); c.fill(); c.stroke(); c.restore(); }
  c.restore(); }
// a comic cover (our titles): the hero, the title banner, the price; o = heroArt options
const COVERS = ['CHISPA', 'MUJER NIEBLA', 'TROMBA', 'ANTIFAZ ROJO', 'LA LIBÉLULA', 'DOCTOR ECO', 'ESTRELLA FUGAZ', 'CORAZA'];
const coverDraw = (k, o = {}, rule = false) => (c, W, H) => { const Hh = HEROES[k % HEROES.length];
  const g = c.createRadialGradient(W / 2, H * 0.55, 10, W / 2, H * 0.55, H * 0.7); g.addColorStop(0, '#fff6c8'); g.addColorStop(1, ['#3a9ad8', '#e8c040', '#e85a3a', '#5ac8a8', '#c85ab0', '#7a8ae8', '#f0a030', '#4ab048'][k % 8]); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.strokeStyle = 'rgba(255,255,255,0.35)'; c.lineWidth = 6; for (let i = 0; i < 18; i++) { const a = i / 18 * PI * 2; c.beginPath(); c.moveTo(W / 2, H * 0.55); c.lineTo(W / 2 + Math.cos(a) * W, H * 0.55 + Math.sin(a) * W); c.stroke(); }
  heroArt(c, W / 2, H * 0.5, W * 0.2, k, o);
  c.fillStyle = Hh.suit; c.fillRect(0, 0, W, H * (rule ? 0.3 : 0.17)); c.fillStyle = '#111'; c.fillRect(0, H * (rule ? 0.3 : 0.17), W, 5);
  if (rule) { chLetter(c, 'REGLA Nº 1:', W / 2, H * 0.08, W * 0.9, H * 0.08, '#ffd43b', 0.18); chLetter(c, 'NADIE SABE', W / 2, H * 0.165, W * 0.92, H * 0.08, '#ffffff', 0.18); chLetter(c, 'QUIÉN ERES', W / 2, H * 0.25, W * 0.92, H * 0.08, '#ffffff', 0.18); }
  else chLetter(c, COVERS[k % COVERS.length], W / 2, H * 0.09, W * 0.9, H * 0.1, '#ffffff', 0.18);
  c.fillStyle = '#fff'; c.fillRect(W * 0.04, H * 0.88, W * 0.2, H * 0.09); c.strokeStyle = '#111'; c.lineWidth = 4; c.strokeRect(W * 0.04, H * 0.88, W * 0.2, H * 0.09); fitLetter(c, '$2.99', W * 0.14, H * 0.925, W * 0.17, H * 0.05, '#111', CH);
  c.strokeStyle = '#111'; c.lineWidth = 8; c.strokeRect(0, 0, W, H); };
// the «CANDIDATOS» projector slide: you (the biggest, in the middle) and three generic heads
const candDraw = (c, W, H) => { c.fillStyle = '#f4f6fa'; c.fillRect(0, 0, W, H); c.fillStyle = '#2a3a5a'; c.fillRect(0, 0, W, H * 0.16); chLetter(c, 'CANDIDATOS', W / 2, H * 0.085, W * 0.8, H * 0.11, '#ffffff', 0);
  c.save(); c.beginPath(); c.rect(W * 0.28, H * 0.2, W * 0.44, H * 0.76); c.clip(); c.fillStyle = '#d8e4f0'; c.fillRect(W * 0.28, H * 0.2, W * 0.44, H * 0.76); actorArt(c, W / 2, H * 0.5, H * 0.18, { grin: 0.6, brow: 1 }); c.restore();
  c.strokeStyle = '#111'; c.lineWidth = 6; c.strokeRect(W * 0.28, H * 0.2, W * 0.44, H * 0.76);
  for (const [x, k] of [[0.13, 0], [0.87, 1]]) { c.save(); c.beginPath(); c.rect(W * (x - 0.11), H * 0.3, W * 0.22, H * 0.5); c.clip(); c.fillStyle = '#e8ecf2'; c.fillRect(0, 0, W, H); headArt(c, W * x, H * 0.5, H * 0.11, k); c.restore(); c.strokeStyle = '#111'; c.lineWidth = 4; c.strokeRect(W * (x - 0.11), H * 0.3, W * 0.22, H * 0.5); } };

// ---------------------------------------------------------------- sprites
function spriteTex(kind) {
  return canvasTex(128, 128, (c, W, H) => {
    c.clearRect(0, 0, W, H); c.lineWidth = 9; c.strokeStyle = '#111'; c.lineJoin = 'round'; c.lineCap = 'round';
    const txt = (s, col, size = 110) => { c.fillStyle = col; c.font = `900 ${size}px ${CH}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.strokeText(s, 64, 68); c.fillText(s, 64, 68); };
    const burst = (n, r0, r1, col) => { c.fillStyle = col; c.beginPath(); for (let i = 0; i < n * 2; i++) { const a = (i / (n * 2)) * PI * 2, r = i % 2 ? r0 : r1; c.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } c.closePath(); c.fill(); c.stroke(); };
    const soft = (r, a) => { const g = c.createRadialGradient(64, 64, 0, 64, 64, r); g.addColorStop(0, `rgba(255,255,255,${a})`); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); };
    const say = (s, col = '#111', size = 36, bg = '#ffffff') => { c.fillStyle = bg; c.beginPath(); c.ellipse(64, 60, 60, 38, 0, 0, 7); c.fill(); c.stroke(); c.beginPath(); c.moveTo(40, 92); c.lineTo(30, 118); c.lineTo(62, 98); c.fill(); c.font = `900 ${size}px ${CH}`; c.fillStyle = col; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, 64, 62); };
    if (kind === 'star') { c.fillStyle = '#ffe04a'; c.beginPath(); for (let i = 0; i < 10; i++) { const a = (i / 10) * PI * 2 - PI / 2, r = i % 2 ? 22 : 54; c.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } c.closePath(); c.fill(); c.stroke(); }
    else if (kind === 'excl') txt('!', '#ffd43b');
    else if (kind === 'q') txt('?', '#ffffff');
    else if (kind === 'glow') soft(64, 0.95);
    else if (kind === 'spark') { c.fillStyle = '#fffbe0'; c.beginPath(); for (let i = 0; i < 8; i++) { const a = (i / 8) * PI * 2, r = i % 2 ? 9 : 60; c.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } c.closePath(); c.fill(); }
    else if (kind === 'flash') { soft(64, 1); c.fillStyle = '#ffffff'; c.beginPath(); for (let i = 0; i < 8; i++) { const a = (i / 8) * PI * 2 + 0.4, r = i % 2 ? 8 : 62; c.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } c.closePath(); c.fill(); }
    else if (kind === 'smoke' || kind === 'dust') { const col = kind === 'dust' ? '226,214,190' : '236,238,246'; for (let i = 0; i < 7; i++) { const x = 30 + hash(i, 4) * 68, y = 36 + hash(i, 5) * 56, r = 20 + hash(i, 6) * 18, g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${col},0.55)`); g.addColorStop(0.6, `rgba(${col},0.3)`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.fillRect(0, 0, W, H); } }
    else if (kind === 'steam') { for (let i = 0; i < 5; i++) { const x = 44 + hash(i, 4) * 40, y = 30 + i * 16, r = 14 + i * 3, g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(255,255,255,0.6)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); } }
    else if (kind === 'impact') burst(8, 26, 60, '#fff4a8');
    else if (kind === 'drop') { c.fillStyle = '#eaf8ff'; c.beginPath(); c.moveTo(64, 14); c.quadraticCurveTo(100, 74, 64, 112); c.quadraticCurveTo(28, 74, 64, 14); c.fill(); c.lineWidth = 6; c.strokeStyle = '#2a6a9a'; c.stroke(); }
    else if (kind === 'coffee') { c.fillStyle = '#7a4a22'; c.beginPath(); c.moveTo(64, 20); c.quadraticCurveTo(96, 76, 64, 108); c.quadraticCurveTo(32, 76, 64, 20); c.fill(); c.lineWidth = 5; c.stroke(); }
    else if (kind === 'note') txt('♪', '#ffd43b', 96);
    else if (kind === 'ring') { c.strokeStyle = 'rgba(255,255,255,0.95)'; c.lineWidth = 10; c.beginPath(); c.arc(64, 64, 50, 0, 7); c.stroke(); }
    else if (kind === 'shh') say('CHSSS', '#111', 30, '#ffffff');
    else if (kind === 'oh') say('¡OH!', '#e8323a', 44);
    else if (kind === 'eh') say('¿EH?', '#111', 40, '#ffffff');
    else if (kind === 'si') say('¡SÍ!', '#2a9a4a', 46);
    else if (kind === 'ha') { c.font = `900 56px ${CH}`; c.fillStyle = '#ffd43b'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.strokeText('JA', 64, 66); c.fillText('JA', 64, 66); }
    else if (kind === 'clic') { burst(8, 30, 56, '#fff4a8'); c.font = `900 28px ${CH}`; c.fillStyle = '#111'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('CLIC', 64, 66); }
    else if (kind === 'pum') { burst(9, 30, 60, '#ff9a3a'); c.font = `900 32px ${CH}`; c.fillStyle = '#111'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('¡PUM!', 64, 66); }
    else if (kind === 'pop') { c.fillStyle = '#fff4c8'; c.beginPath(); for (let i = 0; i < 7; i++) { const a = i / 7 * PI * 2; c.arc(64 + Math.cos(a) * 22, 64 + Math.sin(a) * 22, 22, 0, 7); } c.fill(); c.lineWidth = 5; c.stroke(); }
    else if (kind === 'conf') { c.fillStyle = '#ffffff'; c.fillRect(44, 30, 40, 68); }
    else if (kind === 'idea') { soft(60, 0.7); c.fillStyle = '#fff2a0'; c.beginPath(); c.arc(64, 54, 30, 0, 7); c.fill(); c.lineWidth = 7; c.stroke(); c.fillStyle = '#c8c8d0'; c.fillRect(50, 82, 28, 22); c.strokeRect(50, 82, 28, 22); }
    else if (kind === 'tick') { c.lineWidth = 12; c.strokeStyle = '#ffffff'; c.beginPath(); c.arc(64, 64, 48, 0, 7); c.stroke(); c.beginPath(); c.moveTo(64, 64); c.lineTo(64, 26); c.moveTo(64, 64); c.lineTo(90, 74); c.stroke(); }
  });
}

// ---------------------------------------------------------------- the toon: Character.drawFace plus green irises (p.iris),
// crow's feet (p.wrinkles), thick round frames (p.pasta), and per-frame extras: this.sweat (a drop on the temple), this.tear
// (wet, shining eyes), this.dust (powder on the cheeks), this.wink (the viewer's right eye closed)
class Toon extends Character {
  drawFace(args) {
    if ((this.life ?? Character.life) && !this._painting) return super.drawFace(args);
    const ctx = this.faceCtx, p = this.p;
    // green irises: every pupil circle (radius 17, or 11 in shock) gets an iris ring painted under it
    let arc0 = null;
    if (p.iris) { arc0 = ctx.arc; ctx.arc = function (x, y, r, a0, a1, ccw) { if ((r === 17 || r === 11) && a0 === 0) { const fs = this.fillStyle; this.fillStyle = p.iris; arc0.call(this, x, y, r * 1.75, 0, PI * 2); this.fill(); this.fillStyle = '#0b0b0b'; this.beginPath(); this.fillStyle = fs; } return arc0.call(this, x, y, r, a0, a1, ccw); }; }
    try { super.drawFace(args); } finally { if (arc0) ctx.arc = arc0; }
    const cx = 320, ey = 176, dx = 92, my = 326, sw = this.sweat || 0, tr = this.tear || 0, du = this.dust || 0, wk = this.wink || 0;
    this._xDrawn = this.xKey();
    if (p.pasta) { ctx.lineWidth = 16; ctx.strokeStyle = '#1e1a16'; for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(cx + s * dx, ey + 4, 72, 72, 0, 0, PI * 2); ctx.stroke(); } ctx.strokeStyle = '#0b0b0b'; }
    if (p.wrinkles) { ctx.strokeStyle = 'rgba(90,50,30,0.55)'; ctx.lineWidth = 6; ctx.lineCap = 'round';
      for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const x = cx + s * (dx + 76); ctx.beginPath(); ctx.moveTo(x, ey - 18 + i * 18); ctx.lineTo(x + s * 30, ey - 26 + i * 26); ctx.stroke(); }
      for (let i = 0; i < 2; i++) { ctx.beginPath(); ctx.moveTo(cx - 110, 34 + i * 20); ctx.quadraticCurveTo(cx, 24 + i * 20, cx + 110, 34 + i * 20); ctx.stroke(); }
      for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(cx + s * 70, my - 70); ctx.quadraticCurveTo(cx + s * 100, my - 30, cx + s * 96, my + 6); ctx.stroke(); } ctx.strokeStyle = '#0b0b0b'; }
    if (wk >= 0.3) { const x = cx + dx; ctx.save(); ctx.globalCompositeOperation = 'destination-out'; ctx.beginPath(); ctx.ellipse(x, ey + 4, 74, 76, 0, 0, PI * 2); ctx.fill(); ctx.restore();
      ctx.strokeStyle = '#0b0b0b'; ctx.lineCap = 'round'; ctx.lineWidth = 13; ctx.beginPath(); ctx.moveTo(x - 52, ey - 4); ctx.quadraticCurveTo(x, ey + 36, x + 52, ey - 4); ctx.stroke(); }
    if (tr >= 0.05) { ctx.globalAlpha = Math.min(1, tr);
      for (const s of [-1, 1]) { const x = cx + s * dx; ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(x - 18, ey - 18, 13, 0, PI * 2); ctx.fill(); ctx.beginPath(); ctx.arc(x + 14, ey + 14, 7, 0, PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(170,220,255,0.75)'; ctx.beginPath(); ctx.ellipse(x, ey + 58, 46, 10, 0, 0, PI * 2); ctx.fill(); }
      ctx.globalAlpha = 1; }
    if (du >= 0.05) { ctx.globalAlpha = 0.5 * Math.min(1, du); ctx.fillStyle = '#9a8a72';
      for (const [x, y, r] of [[cx - 190, my - 60, 44], [cx + 176, my - 30, 36], [cx + 60, 70, 40], [cx - 40, my + 64, 26], [cx + 130, 120, 22]]) { ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.7, 0.4, 0, PI * 2); ctx.fill(); }
      ctx.globalAlpha = 1; }
    if (sw >= 0.05) { ctx.globalAlpha = Math.min(1, sw); ctx.fillStyle = '#bfe8ff'; ctx.strokeStyle = '#2a6a9a'; ctx.lineWidth = 6;
      for (const [x0, y0, s] of [[cx - 236, 96, 1.1]]) { ctx.beginPath(); ctx.moveTo(x0, y0 - 34 * s); ctx.quadraticCurveTo(x0 + 22 * s, y0, x0, y0 + 16 * s); ctx.quadraticCurveTo(x0 - 22 * s, y0, x0, y0 - 34 * s); ctx.fill(); ctx.stroke(); } ctx.globalAlpha = 1; }
    this.faceTex.needsUpdate = true;
  }
  xKey() { return `${(this.sweat || 0).toFixed(2)}|${(this.tear || 0).toFixed(2)}|${(this.dust || 0).toFixed(2)}|${(this.wink || 0) >= 0.3 ? 1 : 0}`; }
}
// this frame's face extras (the face repaints only when they change)
const fx = (ch, o = {}) => { ch.sweat = q20(o.sweat || 0); ch.tear = q20(o.tear || 0); ch.dust = q20(o.dust || 0); ch.wink = o.wink || 0; if (ch._xDrawn !== ch.xKey()) { ch._fk2 = null; ch._fk = null; } };

// ================================================================================================ build
export async function build(ctx) {
  const { scene, actor } = ctx;
  const O = { press: V(0, 0, 0), kiosk: V(1000, 0, 0), board: V(-1000, 0, 0), lot: V(0, 0, 1000), view: V(1000, 0, 1000), cine: V(-1000, 0, 1000),
    hall: V(0, 0, -1000), chroma: V(1000, 0, -1000), edit: V(-1000, 0, -1000) };
  const G = {};
  for (const k of Object.keys(O)) { G[k] = new THREE.Group(); G[k].position.copy(O[k]); scene.add(G[k]); }
  Object.assign(O, { test: O.lot });
  const W3 = (s, x, y, z) => V(O[s].x + x, O[s].y + y, O[s].z + z);
  const S = makeCamera(ctx, W3);
  const P = people(ctx, { O, W3 });
  const { guy, walkPath, reach, front, headW, place, cast, holdIn, holdBoth, handsToFace, clap, crossArms, chin, scratchHead, handOf, fwd, rightOf, seatY, sway } = P;
  const yawTo = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);

  // ---------------------------------------------------------------- effects: sprites, dynamic canvases, props
  const TEX = Object.fromEntries(['star', 'excl', 'q', 'glow', 'spark', 'flash', 'smoke', 'dust', 'steam', 'impact', 'drop', 'coffee', 'note', 'ring', 'shh', 'oh', 'eh', 'si', 'ha', 'clic', 'pum', 'pop', 'conf', 'idea', 'tick'].map((k) => [k, spriteTex(k)]));
  const sprites = Array.from({ length: 460 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: TEX.glow, depthWrite: false })); s.visible = false; scene.add(s); return s; });
  let nSpr = 0;
  const spr = (kind, pos, size = 0.2, o = {}) => { const s = sprites[nSpr++ % sprites.length]; s.visible = true; s.material.map = TEX[kind] || o.map || TEX.glow; s.material.rotation = o.rot || 0; s.material.opacity = o.op ?? 1; s.material.transparent = true; s.material.depthTest = o.depthTest ?? !o.top; s.material.color.set(o.col || '#ffffff'); s.material.blending = o.add ? THREE.AdditiveBlending : THREE.NormalBlending; s.renderOrder = o.top ? 20 : 0; s.position.copy(pos); s.scale.setScalar(size); if (o.sy) s.scale.y = size * o.sy; if (o.sx) s.scale.x = size * o.sx; return s; };
  const dyn = (w, h) => { const cv = mkCanvas(w, h, () => {}); const tx = texOf(cv); const c = cv.getContext('2d'); let key = null; return { tex: tx, draw(k, fn) { if (k === key) return; key = k; c.clearRect(0, 0, w, h); fn(c, w, h); tx.needsUpdate = true; } }; };
  const props = [];
  const prop = (g, s0) => { scene.add(g); props.push(g); g.visible = false; if (s0) g.userData.s0 = s0; return g; };
  const sparkle = (c, P0, t0, o = {}) => { const a = c.t - t0; if (a < 0 || a > (o.dur ?? 0.6)) return; const n = o.n ?? 8, R = o.r ?? 0.5, k = 1 - a / (o.dur ?? 0.6);
    for (let i = 0; i < n; i++) { const ang = i / n * PI * 2 + hash(i, 7); spr(i % 2 ? 'spark' : 'star', P0.clone().add(V(Math.cos(ang) * R * (0.4 + a * 2), Math.sin(ang) * R * (0.4 + a * 2) * 0.8, 0.05)), (o.s ?? 0.16) * k * (0.7 + 0.5 * hash(i, 8)), { rot: ang + a * 4, add: !!o.add, top: !!o.top }); } };
  const puff = (t, P0, t0, o = {}) => { const a = t - t0, d = o.dur ?? 0.9; if (a < 0 || a > d) return; const n = o.n ?? 10;
    for (let i = 0; i < n; i++) { const ang = i / n * PI * 2 + hash(i, 3), r = (o.r ?? 0.6) * (0.3 + 1.2 * smooth(a / d)); spr(o.kind || 'dust', P0.clone().add(V(Math.cos(ang) * r, (o.up ?? 0.3) * a + 0.15 * Math.sin(i), Math.sin(ang) * r * (o.flat ?? 1))), (o.s ?? 0.9) * (0.6 + 0.8 * a / d), { op: (o.op ?? 0.7) * (1 - a / d), rot: i + a }); } };
  const gag = (w, h, map) => { const g = prop(new THREE.Group()); const m = plane(w, h, signMat(map, { depthTest: false })); m.renderOrder = 30; g.add(m); g.userData.m = m; return g; };
  const steam = (t, P0, o = {}) => { for (let i = 0; i < (o.n ?? 4); i++) { const a = ((t * 0.5) + i / (o.n ?? 4)) % 1; spr('steam', P0.clone().add(V(0.03 * Math.sin(i * 2 + t * 2), a * (o.h ?? 0.35), 0)), (o.s ?? 0.16) * (0.6 + a), { op: 0.55 * Math.sin(PI * a), rot: i + a }); } };
  // a camera flash: a white burst at P0 that snaps on and fades in 0.18 s (deterministic in t)
  const flashAt = (t, P0, t0, s = 0.5) => { const a = t - t0; if (a < 0 || a > 0.2) return 0; const k = a < 0.03 ? a / 0.03 : Math.exp(-(a - 0.03) / 0.05);
    spr('glow', P0, s * 1.6 * k, { add: true, op: 0.95 }); spr('flash', P0, s * k, { add: true, rot: 0.4 }); return k; };

  // ================================================================ the cast (generic toons, no likeness)
  const mk = (p, seed, scale = 1) => { const c = new Toon({ palette: p, seed, scale }); scene.add(c.root); actor(c.root); c.root.userData.s0 = scale; return c; };
  const you = mk(PAL.you07, 7, 1.0), youT = mk(PAL.youT, 7, 1.0), you19 = mk(PAL.you19, 7, 1.0), suit = mk(PAL.suit, 11, 1.04);
  const dir = mk(PAL.dir, 21, 1.1), prod = mk(PAL.prod, 23, 0.9), exA = mk(PAL.exA, 25, 1.04), exB = mk(PAL.exB, 27, 0.95), exC = mk(PAL.exC, 29, 1.0);
  const editor = mk(PAL.edit, 31, 1.0), op = mk(PAL.op, 33, 1.0), scr = mk(PAL.scr, 35, 0.93), boom = mk(PAL.boom, 37, 1.0), claq = mk(PAL.clap, 39, 0.95);
  const j1 = mk(PAL.j1, 41, 0.94), j2 = mk(PAL.j2, 43, 1.0), j3 = mk(PAL.j3, 45, 1.02), j4 = mk(PAL.j4, 47, 0.94), j5 = mk(PAL.j5, 49, 1.0), j6 = mk(PAL.j6, 51, 0.98);
  const vend = mk(PAL.vend, 53, 1.0), c18a = mk(PAL.c18a, 55, 1.0), c18b = mk(PAL.c18b, 57, 0.95);
  cast({ actor: you, actor_prueba: youT, actor_2019: you19, armadura: suit, director: dir, productor: prod, ejecutivo1: exA, ejecutiva: exB, ejecutivo2: exC, montador: editor,
    operador: op, script: scr, microfonista: boom, claquetista: claq, periodista1: j1, periodista2: j2, periodista3: j3, periodista4: j4, periodista5: j5, periodista6: j6,
    quiosquero: vend, ayudante: c18a, regidora: c18b });
  const ALL = [you, youT, you19, suit, dir, prod, exA, exB, exC, editor, op, scr, boom, claq, j1, j2, j3, j4, j5, j6, vend, c18a, c18b];
  const PRESS = [j1, j2, j3, j4, j5, j6];
  // no side tufts except the older executive's white ones
  for (const c of ALL) if (c !== exA && c !== j3) for (const m of c.head.children) if (m.isMesh && m.geometry.type === 'SphereGeometry' && m.geometry.parameters.radius === 0.13) m.visible = false;
  // the short beards (you in 2019, the editor): the moustache a little lower, off the lower lids
  // the front of the torso capsule (radius 0.27, straight part y 0.26..0.46, depth x0.82), as in Character._outfit
  const RZ = (y) => { const d = y > 0.46 ? y - 0.46 : y < 0.26 ? 0.26 - y : 0; return Math.sqrt(Math.max(0, 0.0729 - d * d)); };
  const lathe = (y0, y1, off, n = 10) => Array.from({ length: n + 1 }, (_, i) => { const y = lerp(y0, y1, i / n); return new THREE.Vector2(RZ(y) + off, y); });
  const headSpace = (c) => { const g = new THREE.Group(); g.scale.copy(c.headMesh.scale); c.head.add(g); return g; };
  const onSphere = (r, th, ph) => V(r * Math.sin(th) * Math.sin(ph), r * Math.cos(th), r * Math.sin(th) * Math.cos(ph));

  // ---- short curly hair: a cap and a crop of curls, kept off the face patch (the fringe stops above the brows).
  // Two materials: mats[1] carries the streaks that go grey first.
  const curly = (c, col, col2, o = {}) => { const g = headSpace(c), mats = [toonMat(col), toonMat(col2 ?? col)], R = 0.42, cr = o.r ?? 0.085;
    const cap = outline(mesh(new THREE.SphereGeometry(R * 1.035, 36, 16, 0, PI * 2, 0, 1.12), mats[0]), 0.012); cap.position.set(0, 0.02, -0.035); g.add(cap);
    // the back of the head under the curls (no skin between them when seen from behind)
    const back = mesh(new THREE.SphereGeometry(R * 1.03, 36, 20, PI * 1.1, PI * 0.8, 0.9, 0.95), mats[0]); back.position.set(0, 0.02, -0.035); g.add(back);
    const pts = []; for (let th = 0.12; th < 1.95; th += 0.24) { const n = Math.max(1, Math.round(10 * Math.sin(th) + 1)); for (let i = 0; i < n; i++) { const ph = (i / n) * PI * 2 + th * 1.7, a = Math.abs(Math.atan2(Math.sin(ph), Math.cos(ph)));
      const lim = a < 0.95 ? 1.12 : a < 1.35 ? 1.4 : (o.long ?? 1.8); if (th > lim) continue; pts.push([th, ph]); } }
    pts.forEach(([th, ph], i) => { const m = outline(mesh(new THREE.SphereGeometry(cr * (0.85 + 0.3 * hash(i, 5)), 12, 9), mats[hash(i, 9) < 0.38 ? 1 : 0]), 0.008); m.position.copy(onSphere(R * 1.03, th, ph)); g.add(m); });
    return { g, mats }; };
  const HY = curly(you, '#16141a', '#24202a'), HT = curly(youT, '#16141a', '#24202a'), H19 = curly(you19, '#8e8e96', '#dcdce0'), HP = curly(prod, '#c8582a', '#d86a34', { r: 0.1 });
  // the short beards (you in 2019, the editor): the shared shortBeard bands have hard edges and a moustache that covers the
  // mouth, so they are replaced by small curls along the jaw and the chin (the mouth stays clear) and a slim moustache
  const curlBeard = (c, col, col2) => { const mats = [toonMat(col), toonMat(col2)];
    for (const m of [...c.head.children]) { const r = m.isMesh && m.geometry.parameters ? m.geometry.parameters.radius : 0;
      if (Math.abs(r - 0.42 * 0.98) < 1e-3 || Math.abs(r - 0.15) < 1e-3) c.head.remove(m);
      else if (Math.abs(r - 0.07) < 1e-3 && Math.abs(m.position.y + 0.165) < 0.005) { m.position.y = -0.203; m.position.x *= 1.05; m.scale.set(1.15, 0.24, 0.55); } }
    const g = headSpace(c); let i = 0;
    const put = (th, ph, k = 1) => { const m = outline(mesh(new THREE.SphereGeometry(0.048 * k * (0.85 + 0.3 * hash(i, 3)), 10, 8), mats[hash(i, 7) < 0.4 ? 1 : 0]), 0.006); m.position.copy(onSphere(0.42 * 1.0, th, ph)); g.add(m); i++; };
    for (let th = 2.02; th <= 2.8; th += 0.13) for (let ph = 0.4; ph <= 1.95; ph += 0.15 / Math.max(0.5, Math.sin(th))) for (const sd of [-1, 1]) put(th + 0.03 * hash(i, 1), sd * ph);
    for (let th = 1.72; th < 2.02; th += 0.13) for (const ph of [1.55, 1.75, 1.92]) for (const sd of [-1, 1]) put(th, sd * ph, 0.95);
    for (let th = 2.62; th <= 2.86; th += 0.12) for (let ph = -0.36; ph <= 0.37; ph += 0.18) put(th, ph, 0.9); };
  curlBeard(you19, '#8a8a92', '#b4b4bc'); curlBeard(editor, '#94441e', '#b8562a');
  // the director's shaved head (a close crop a shade darker than the skin)
  { const g = headSpace(dir); const m = outline(mesh(new THREE.SphereGeometry(0.42 * 1.02, 32, 14, 0, PI * 2, 0, 1.18), toonMat('#d8b498')), 0.01); g.add(m); m.position.set(0, 0.01, -0.03); }
  // the young executive's gelled quiff
  { const q = outline(mesh(new THREE.SphereGeometry(0.2, 16, 10), toonMat('#2a2018')), 0.01); q.scale.set(1.5, 0.6, 1.1); q.position.set(0.05, 0.42, 0.12); exC.head.add(q); }
  // the operator's cap back to front; the script supervisor's glasses pushed up on her hair
  op.hatG.rotation.y = PI;
  { const gl = new THREE.Group(); gl.position.set(0, 0.44, 0.12); gl.rotation.x = -0.5; scr.head.add(gl); for (const s of [-1, 1]) { const r = mesh(new THREE.TorusGeometry(0.075, 0.014, 6, 18), toonMat('#3a2a20')); r.position.x = s * 0.1; gl.add(r); } gl.add(box(0.06, 0.014, 0.014, '#3a2a20', 0, 0, 0, 0)); }

  // ---- the suit (2007) worn open with a sky-blue shirt and no tie; the corduroy jacket over a white T-shirt (2006)
  const shirtOf = (c, col) => { for (const m of c.torso.children) { if (!m.isMesh) continue; const y = m.position.y;
      if (m.geometry.type === 'SphereGeometry' && m.geometry.parameters.radius === 0.12) m.material = toonMat(col);
      else if ((Math.abs(y - 0.62) < 0.01 && m.geometry.type === 'SphereGeometry' && m.geometry.parameters.radius === 0.03) || Math.abs(y - 0.47) < 0.01) m.visible = false; } };
  shirtOf(you, '#a8d4f4'); shirtOf(youT, '#f6f4ee'); youT.bodyMesh.material = toonMat('#ffffff', { map: rtex(64, 64, corduroyDraw, 2, 1) });
  // the director: checked shirt, a khaki vest with pockets, headphones round the neck
  dir.bodyMesh.material = toonMat('#ffffff', { map: rtex(64, 64, checkDraw('#b84a3a', '#2a3a6a', 4), 3, 2) });
  { const vest = outline(mesh(new THREE.LatheGeometry(lathe(0.08, 0.66, 0.022, 12), 32, 0.42, 2 * PI - 0.84), toonMat('#9a8e62', { side: THREE.DoubleSide })), 0.01); vest.scale.z = 0.84; dir.torso.add(vest);
    for (const [x, y] of [[0.14, 0.42], [-0.14, 0.42], [0.15, 0.22], [-0.15, 0.22]]) { const pk = rbox(0.1, 0.08, 0.03, 0.01, '#867a50', x, y, RZ(y) * 0.84 + 0.035, 0.005); pk.rotation.y = x * 2.2; dir.torso.add(pk); }
    const band = outline(mesh(new THREE.TorusGeometry(0.2, 0.025, 8, 30, PI * 1.2), toonMat('#2a2a30')), 0.006); band.rotation.set(PI / 2 + 0.2, 0, PI - 0.1 * PI); band.position.set(0, 0.7, 0); dir.torso.add(band);
    for (const s of [-1, 1]) { const cup = outline(mesh(new THREE.SphereGeometry(0.075, 16, 12), toonMat('#2a2a30')), 0.008); cup.scale.set(1, 0.5, 1); cup.position.set(s * 0.19, 0.6, 0.15); cup.rotation.z = s * 0.6; dir.torso.add(cup); } }
  // the producer: a turtleneck roll, a big watch on the left wrist
  { const roll = outline(mesh(new THREE.TorusGeometry(0.15, 0.05, 10, 28), toonMat('#6a1e28')), 0.008); roll.rotation.x = PI / 2; roll.position.y = 0.66; prod.torso.add(roll);
    const a = prod.arms.find((x) => x.side === 1); const w = rbox(0.07, 0.05, 0.07, 0.015, '#c8ccd4', 0, -0.2, 0, 0.004); a.el.add(w); a.el.add(cylM(0.056, 0.056, 0.03, '#2a2a30', 0, -0.2, 0, 0, 12)); }
  // the older executive: red braces over a pale shirt, a navy tie
  { const bm = toonMat('#a8222a'); for (const s of [-1, 1]) { const pts = [0.06, 0.2, 0.34, 0.48, 0.6, 0.7].map((y) => V(s * (0.13 - 0.02 * (y - 0.06)), y, RZ(y) * 0.82 + 0.015)); exA.torso.add(outline(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 10, 0.022, 6), bm), 0.005)); }
    const tie = outline(mesh(new THREE.CylinderGeometry(0.035, 0.055, 0.34, 4), toonMat('#1e2a4a')), 0.006); tie.scale.z = 0.35; tie.rotation.y = PI / 4; tie.position.set(0, 0.45, RZ(0.45) * 0.82 + 0.02); tie.rotation.x = -0.12; exA.torso.add(tie); }
  // the editor: big headphones over the beanie (a prop he takes off)
  const phonesE = new THREE.Group(); { const band = outline(mesh(new THREE.TorusGeometry(0.47, 0.035, 8, 30, PI), toonMat('#b8bcc6')), 0.006); band.rotation.z = 0; phonesE.add(band);
    for (const s of [-1, 1]) { const cup = outline(mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.08, 20), toonMat('#a4a8b2')), 0.008); cup.rotation.z = PI / 2; cup.position.set(s * 0.46, -0.04, 0); phonesE.add(cup); cup.add(cylM(0.1, 0.1, 0.09, '#e8323a', 0, 0, 0, 0, 16)); } }
  editor.head.add(phonesE); phonesE.position.set(0, 0.06, -0.02); phonesE.scale.setScalar(1.2);
  // the press: lanyards with blank cards
  for (const c of PRESS) { const ly = outline(mesh(new THREE.TorusGeometry(0.2, 0.012, 5, 24), toonMat('#2a6ad8')), 0.004); ly.rotation.x = PI / 2 - 0.5; ly.position.set(0, 0.58, 0.06); c.torso.add(ly);
    const cd = rbox(0.09, 0.12, 0.012, 0.01, '#f4f4f0', 0, 0.36, RZ(0.36) * 0.82 + 0.03, 0.004); c.torso.add(cd); cd.add(box(0.07, 0.02, 0.004, '#2a6ad8', 0, 0.035, 0.007, 0)); }

  // ---- the armour (our design): matte cobalt plates over graphite, black rubber joints, a lime rhombus on the left shoulder,
  // a plain chest; the dome helmet with a horizontal amber visor (only the stand-in wears it). o.worn: scratches, a dent and
  // no right shoulder pad (2019)
  const COB = '#2e4c9c', GRA = '#4a4f58', RUB = '#16161a';
  const plateT = (worn) => rtex(256, 256, (c, W, H) => { c.fillStyle = COB; c.fillRect(0, 0, W, H); c.strokeStyle = 'rgba(10,20,50,0.45)'; c.lineWidth = 4; for (let i = 1; i < 4; i++) { c.beginPath(); c.moveTo(0, i * H / 4); c.lineTo(W, i * H / 4); c.stroke(); }
    c.beginPath(); c.moveTo(W / 2, 0); c.lineTo(W / 2, H); c.stroke(); c.fillStyle = 'rgba(200,220,255,0.35)'; for (let i = 0; i < 16; i++) { c.beginPath(); c.arc((i % 4 + 0.5) * W / 4, Math.floor(i / 4) * H / 4 + 10, 3.5, 0, 7); c.fill(); }
    c.fillStyle = 'rgba(255,255,255,0.07)'; c.fillRect(0, 0, W, H * 0.12);
    if (worn) { c.strokeStyle = 'rgba(220,230,255,0.55)'; c.lineWidth = 2.5; for (let i = 0; i < 26; i++) { const x = hash(i, 1) * W, y = hash(i, 2) * H, l = 10 + 30 * hash(i, 3), a = hash(i, 4) * PI; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke(); }
      c.fillStyle = 'rgba(10,15,40,0.45)'; c.beginPath(); c.ellipse(W * 0.3, H * 0.6, 26, 18, 0.4, 0, 7); c.fill(); c.fillStyle = 'rgba(120,100,80,0.35)'; for (let i = 0; i < 40; i++) { c.beginPath(); c.arc(hash(i, 7) * W, hash(i, 8) * H, 3 + 6 * hash(i, 9), 0, 7); c.fill(); } } }, 2, 1);
  const armourOn = (c, o = {}) => { const R = {}, pm = toonMat('#ffffff', { map: plateT(o.worn) }), cob = toonMat(o.worn ? '#34508e' : COB), gra = toonMat(GRA), rub = toonMat(RUB);
    const chest = outline(mesh(new THREE.LatheGeometry(lathe(0.04, 0.7, 0.035, 14), 36), pm), 0.012); chest.scale.z = 0.86; c.torso.add(chest);
    const belt = outline(mesh(new THREE.TorusGeometry(0.3, 0.045, 10, 36), gra), 0.008); belt.rotation.x = PI / 2; belt.scale.set(1, 0.86, 1); belt.position.y = 0.2; c.torso.add(belt);
    const collar = outline(mesh(new THREE.TorusGeometry(0.19, 0.05, 10, 30), gra), 0.008); collar.rotation.x = PI / 2; collar.position.y = 0.7; c.torso.add(collar);
    for (const s of [-1, 1]) { if (o.worn && s === -1) continue; const pad = outline(mesh(new THREE.SphereGeometry(0.17, 20, 12, 0, PI * 2, 0, PI * 0.55), cob), 0.01); pad.position.set(s * 0.29, 0.58, 0); pad.rotation.z = -s * 0.35; c.torso.add(pad);
      if (s === 1) { const lime = mesh(new THREE.OctahedronGeometry(0.06, 0), glowMat('#b4ff30'), { cast: false }); lime.scale.set(0.75, 1, 0.35); lime.position.set(0.34, 0.66, 0.11); lime.rotation.set(-0.2, 0.5, -0.35); c.torso.add(lime); R.lime = lime;
        const rim = outline(mesh(new THREE.OctahedronGeometry(0.075, 0), toonMat(RUB)), 0.004); rim.scale.set(0.75, 1, 0.3); rim.position.copy(lime.position).add(V(-0.008, 0, -0.012)); rim.rotation.copy(lime.rotation); c.torso.add(rim); } }
    for (const a of c.arms) { const up = outline(mesh(new THREE.CylinderGeometry(0.085, 0.075, 0.24, 16), cob), 0.008); up.position.y = -0.15; a.sh.add(up);
      a.el.add(ball(0.06, RUB, 0, 0, 0, 0.004, 12)); const fo = outline(mesh(new THREE.CylinderGeometry(0.08, 0.07, 0.22, 16), cob), 0.008); fo.position.y = -0.13; a.el.add(fo);
      const cuff = outline(mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.05, 16), gra), 0.006); cuff.position.y = -0.23; a.el.add(cuff); }
    for (const L of c.legs) { const th = outline(mesh(new THREE.CylinderGeometry(0.11, 0.095, 0.27, 16), cob), 0.008); th.position.y = -0.14; L.pivot.add(th);
      L.knee.add(ball(0.07, RUB, 0, 0, 0.02, 0.004, 12)); const sh = outline(mesh(new THREE.CylinderGeometry(0.095, 0.11, 0.22, 16), cob), 0.008); sh.position.y = -0.12; L.knee.add(sh);
      const bt = rbox(0.21, 0.13, 0.3, 0.05, gra, 0, -0.27, 0.05, 0.01); L.knee.add(bt); }
    if (o.helmet) { c.face.visible = false; const g = headSpace(c), dome = outline(mesh(new THREE.SphereGeometry(0.46, 36, 24), cob), 0.016); dome.scale.set(1, 1.04, 1.02); g.add(dome);
      const vg = new THREE.SphereGeometry(0.468, 36, 6, PI / 2 - 0.95, 1.9, PI / 2 - 0.16, 0.24); const visor = mesh(vg, glowMat('#ffb42a'), { cast: false }); visor.scale.copy(dome.scale); g.add(visor); R.visor = visor;
      const vr = outline(mesh(new THREE.SphereGeometry(0.472, 36, 2, PI / 2 - 1.0, 2.0, PI / 2 - 0.2, 0.04), rub), 0.004); vr.scale.copy(dome.scale); g.add(vr);
      const vr2 = mesh(new THREE.SphereGeometry(0.472, 36, 2, PI / 2 - 1.0, 2.0, PI / 2 + 0.16, 0.04), rub); vr2.scale.copy(dome.scale); g.add(vr2);
      const ridge = outline(mesh(new THREE.TorusGeometry(0.47, 0.03, 8, 40, PI), gra), 0.006); ridge.rotation.y = PI / 2; ridge.scale.set(1.02, 1.04, 1); g.add(ridge);
      const ring = outline(mesh(new THREE.TorusGeometry(0.3, 0.06, 10, 30), gra), 0.008); ring.rotation.x = PI / 2; ring.position.y = -0.42; g.add(ring); R.dome = g; }
    return R; };
  const SUIT = armourOn(suit, { helmet: true }), A19 = armourOn(you19, { worn: true });
  // the stand under the armour (a pole to the small of the back and a weighted base)
  const stand = prop(new THREE.Group()); { stand.add(cylM(0.42, 0.46, 0.08, '#2a2a30', 0, 0.04, 0, 0.008, 24)); stand.add(cylM(0.035, 0.035, 1.0, '#8a9098', 0, 0.55, -0.32, 0.004, 10)); stand.add(box(0.06, 0.06, 0.3, '#8a9098', 0, 1.02, -0.18, 0.004)); }

  // ---------------------------------------------------------------- held props
  const cardTex = tex(256, 360, (c, W, H) => { c.fillStyle = '#fbfaf4'; c.fillRect(0, 0, W, H); c.fillStyle = '#c8d8f0'; for (let y = 70; y < H; y += 34) c.fillRect(0, y, W, 2); c.fillStyle = '#e8a0a0'; c.fillRect(30, 0, 2, H);
    chLetter(c, 'LA COARTADA', W / 2, 40, W * 0.86, 40, '#c8222a', 0); c.strokeStyle = '#2a2a6a'; c.lineWidth = 4; c.lineCap = 'round';
    for (let k = 0; k < 7; k++) { const y = 98 + k * 34; c.beginPath(); c.moveTo(44, y); for (let x = 44; x < W - 24 - 30 * hash(k, 2); x += 8) c.lineTo(x, y - 6 * Math.abs(Math.sin(x * 0.21 + k))); c.stroke(); } });
  const boatTex = tex(256, 360, (c, W, H) => { c.fillStyle = '#fbfaf4'; c.fillRect(0, 0, W, H); c.fillStyle = '#c8d8f0'; for (let y = 70; y < H; y += 34) c.fillRect(0, y, W, 2);
    chLetter(c, 'EN MI YATE', W / 2, 42, W * 0.86, 38, '#2a2a6a', 0); c.strokeStyle = '#2a2a6a'; c.lineWidth = 6; c.lineJoin = 'round'; c.lineCap = 'round';
    c.beginPath(); c.moveTo(40, 230); c.lineTo(216, 230); c.lineTo(190, 268); c.lineTo(66, 268); c.closePath(); c.stroke(); c.beginPath(); c.moveTo(128, 230); c.lineTo(128, 110); c.lineTo(190, 210); c.lineTo(128, 210); c.stroke();
    c.beginPath(); c.moveTo(20, 292); for (let x = 20; x < 240; x += 20) c.quadraticCurveTo(x + 5, 280, x + 10, 292), c.quadraticCurveTo(x + 15, 304, x + 20, 292); c.stroke();
    c.beginPath(); c.arc(206, 96, 20, 0, 7); c.stroke(); for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2; c.beginPath(); c.moveTo(206 + Math.cos(a) * 28, 96 + Math.sin(a) * 28); c.lineTo(206 + Math.cos(a) * 38, 96 + Math.sin(a) * 38); c.stroke(); } });
  const backTex = tex(64, 90, (c, W, H) => { c.fillStyle = '#f4f2ea'; c.fillRect(0, 0, W, H); });
  const cardStack = prop(new THREE.Group()); { for (let i = 0; i < 4; i++) { const cd = mesh(new RoundedBoxGeometry(0.15, 0.21, 0.004, 2, 0.003), toonMat('#f4f2ea'), { cast: true }); cd.position.set((hash(i, 1) - 0.5) * 0.008, 0, -i * 0.005); cardStack.add(cd); }
    const face = plane(0.146, 0.206, toonMat('#e4e2da', { map: cardTex }), 0, 0, 0.0025); cardStack.add(face); cardStack.userData.face = face; }
  const boatCard = prop(new THREE.Group()); { boatCard.add(mesh(new RoundedBoxGeometry(0.15, 0.21, 0.004, 2, 0.003), toonMat('#f4f2ea'))); boatCard.add(plane(0.146, 0.206, toonMat('#ffffff', { map: boatTex }), 0, 0, 0.0025)); }
  const compact = () => { const g = prop(new THREE.Group()); g.add(rbox(0.12, 0.075, 0.035, 0.01, '#c8ccd4', 0, 0, 0, 0.004)); const l = cylM(0.025, 0.028, 0.03, '#2a2a30', 0.025, -0.005, 0.03, 0.003, 14); l.rotation.x = PI / 2; g.add(l);
    g.add(box(0.03, 0.015, 0.004, '#fff8e0', -0.035, 0.022, 0.019, 0)); g.userData.flashP = V(-0.035, 0.022, 0.03); return g; };
  const cams = [0, 1, 2, 3].map(compact);
  const flip = prop(new THREE.Group()); { flip.add(rbox(0.05, 0.09, 0.018, 0.008, '#3a3e46', 0, 0, 0, 0.003)); const top = rbox(0.05, 0.09, 0.014, 0.008, '#3a3e46', 0, 0.085, -0.012, 0.003); top.rotation.x = 0.3; flip.add(top); flip.add(plane(0.036, 0.05, glowMat('#9ad8ff'), 0, 0.09, 0.0)); flip.children[2].position.set(0, 0.088, -0.003); flip.children[2].rotation.x = 0.3; }
  // the giant editing scissors (a pivot; blades open by userData.open)
  const scissors = prop(new THREE.Group()); { const mk2 = (s) => { const g = new THREE.Group(); const bl = rbox(0.05, 0.012, 0.42, 0.005, '#d8dce4', 0, 0, 0.18, 0.004); bl.scale.x = 0.9; g.add(bl);
      const tip = mesh(new THREE.ConeGeometry(0.026, 0.08, 4), toonMat('#d8dce4')); tip.rotation.x = PI / 2; tip.position.z = 0.43; g.add(tip);
      const ring = outline(mesh(new THREE.TorusGeometry(0.06, 0.018, 8, 20), toonMat(s > 0 ? '#e8323a' : '#e8323a')), 0.005); ring.rotation.x = PI / 2; ring.position.z = -0.12; g.add(ring); scissors.add(g); return g; };
    scissors.userData.a = mk2(1); scissors.userData.b = mk2(-1); scissors.add(ball(0.02, '#8a8e96', 0, 0.01, 0, 0.003, 10)); }
  const openScissors = (k) => { scissors.userData.a.rotation.y = 0.35 * k; scissors.userData.b.rotation.y = -0.35 * k; scissors.userData.b.position.y = -0.012; };
  // a film reel (feige2) with the green sticker
  const reel = prop(new THREE.Group()); { const d = cylM(0.26, 0.26, 0.04, '#3a3e46', 0, 0, 0, 0.008, 32); reel.add(d); reel.add(cylM(0.17, 0.17, 0.045, '#1a1a1e', 0, 0, 0, 0, 32)); for (let i = 0; i < 5; i++) { const h = cylM(0.04, 0.04, 0.05, '#5a5e66', Math.cos(i / 5 * PI * 2) * 0.11, 0, Math.sin(i / 5 * PI * 2) * 0.11, 0, 12); reel.add(h); } reel.add(cylM(0.035, 0.035, 0.05, '#d8dce4', 0, 0, 0, 0.003, 12)); }
  const stickerT = tex(256, 160, (c, W, H) => { c.clearRect(0, 0, W, H); c.save(); c.translate(W / 2, H / 2); c.rotate(-0.08); c.fillStyle = '#4ac84a'; c.strokeStyle = '#111'; c.lineWidth = 10; c.beginPath(); c.roundRect(-W * 0.45, -H * 0.38, W * 0.9, H * 0.76, 26); c.fill(); c.stroke(); chLetter(c, 'SE QUEDA', 0, 4, W * 0.78, H * 0.42, '#ffffff', 0.18); c.restore(); });
  const sticker = prop(new THREE.Group()); sticker.add(plane(0.34, 0.21, signMat(stickerT, { depthTest: true, side: THREE.DoubleSide })));
  // the thick «HISTORIAL» folder and the rubber stamp
  const histT = tex(320, 400, (c, W, H) => { c.fillStyle = '#c8a46a'; c.fillRect(0, 0, W, H); c.fillStyle = 'rgba(0,0,0,0.08)'; for (let i = 0; i < 30; i++) c.fillRect(hash(i, 1) * W, hash(i, 2) * H, 40, 3); c.fillStyle = '#f4ecd8'; c.fillRect(W * 0.15, H * 0.1, W * 0.7, H * 0.14); c.strokeStyle = '#111'; c.lineWidth = 4; c.strokeRect(W * 0.15, H * 0.1, W * 0.7, H * 0.14); chLetter(c, 'HISTORIAL', W / 2, H * 0.17, W * 0.62, H * 0.09, '#2a2a2a', 0);
    for (const [x, y, r] of [[0.3, 0.75, 0.3], [0.75, 0.88, -0.25]]) { c.save(); c.translate(W * x, H * y); c.rotate(r); c.strokeStyle = 'rgba(200,30,30,0.55)'; c.lineWidth = 6; c.strokeRect(-W * 0.18, -H * 0.05, W * 0.36, H * 0.1); fitLetter(c, 'RIESGO', 0, 2, W * 0.3, H * 0.07, 'rgba(200,30,30,0.55)', CH); c.restore(); } });
  const folderH = prop(new THREE.Group()); { folderH.add(rbox(0.42, 0.12, 0.52, 0.01, '#c8a46a', 0, 0.06, 0, 0.006)); folderH.add(box(0.4, 0.1, 0.5, '#f4f0e4', 0.005, 0.06, 0, 0)); const top = plane(0.42, 0.52, toonMat('#ffffff', { map: histT }), 0, 0.122, 0); top.rotation.x = -PI / 2; folderH.add(top); }
  const riesgoT = tex(320, 140, (c, W, H) => { c.clearRect(0, 0, W, H); c.save(); c.translate(W / 2, H / 2); c.strokeStyle = '#e8222a'; c.lineWidth = 14; c.beginPath(); c.roundRect(-W * 0.45, -H * 0.38, W * 0.9, H * 0.76, 14); c.stroke(); c.fillStyle = '#e8222a'; c.font = `900 ${H * 0.5}px ${CH}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('RIESGO', 0, H * 0.04); c.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 90; i++) { c.beginPath(); c.arc((hash(i, 1) - 0.5) * W, (hash(i, 2) - 0.5) * H, 1 + 3 * hash(i, 3), 0, 7); c.fill(); } c.restore(); });
  const riesgo = prop(new THREE.Group()); { const m = plane(0.36, 0.16, signMat(riesgoT, { depthTest: true, side: THREE.DoubleSide }), 0, 0, 0); m.rotation.x = -PI / 2; riesgo.add(m); }
  const stampP = prop(new THREE.Group()); { stampP.add(cylM(0.04, 0.05, 0.12, '#6a3a22', 0, 0.12, 0, 0.004, 12)); stampP.add(ball(0.055, '#6a3a22', 0, 0.2, 0, 0.004, 12)); stampP.add(rbox(0.16, 0.04, 0.09, 0.008, '#3a3a40', 0, 0.04, 0, 0.004)); stampP.add(box(0.15, 0.012, 0.08, '#c8222a', 0, 0.012, 0, 0)); }
  const cup = () => { const g = prop(new THREE.Group()); g.add(cylM(0.045, 0.036, 0.09, '#f4f0e8', 0, 0.045, 0, 0.004, 14)); g.add(cylM(0.04, 0.04, 0.005, '#6a3a1a', 0, 0.085, 0, 0, 14)); const h = mesh(new THREE.TorusGeometry(0.024, 0.008, 6, 12), toonMat('#f4f0e8')); h.position.set(0.05, 0.05, 0); g.add(h); return g; };
  const cups = [0, 1, 2, 3, 4].map(cup);
  const mug = prop(new THREE.Group()); { mug.add(cylM(0.05, 0.05, 0.11, '#e8c040', 0, 0.055, 0, 0.004, 16)); mug.add(cylM(0.045, 0.045, 0.005, '#4a2a12', 0, 0.105, 0, 0, 14)); const h = mesh(new THREE.TorusGeometry(0.03, 0.01, 6, 12), toonMat('#e8c040')); h.position.set(0.055, 0.06, 0); mug.add(h); }
  const coffeeK = prop(new THREE.Group()); { coffeeK.add(cylM(0.045, 0.036, 0.13, '#f4f0e8', 0, 0.065, 0, 0.004, 14)); coffeeK.add(cylM(0.047, 0.047, 0.02, '#2a2a30', 0, 0.13, 0, 0.003, 14)); coffeeK.add(cylM(0.047, 0.042, 0.04, '#8a5a34', 0, 0.06, 0, 0, 14)); }
  const binder = prop(new THREE.Group()); { binder.add(rbox(0.3, 0.38, 0.1, 0.012, '#2a5aa8', 0, 0, 0, 0.006)); binder.add(box(0.27, 0.35, 0.09, '#f4f2ea', 0.012, 0, 0, 0)); for (let i = 0; i < 6; i++) binder.add(box(0.012, 0.02, 0.012, ['#e8323a', '#ffd43b', '#2aa84a'][i % 3], 0.15, 0.14 - i * 0.05, 0.02 - (i % 2) * 0.03, 0)); }
  const pages = prop(new THREE.Group()); for (let i = 0; i < 3; i++) { const pv = new THREE.Group(); const p = plane(0.27, 0.35, toonMat(i % 2 ? '#f8f6ee' : '#eef0f4', { side: THREE.DoubleSide }), 0.135, 0, 0); pv.add(p); pages.add(pv); }
  const boomP = prop(new THREE.Group()); { boomP.add(cylM(0.018, 0.018, 3.2, '#2a2a30', 0, 1.6, 0, 0.002, 6)); const z = outline(mesh(new THREE.CapsuleGeometry(0.06, 0.32, 4, 10), toonMat('#8a8a90')), 0.006); z.position.set(0, 3.25, 0.12); z.rotation.x = PI / 2; boomP.add(z); }
  const tablet = prop(new THREE.Group()); { tablet.add(rbox(0.24, 0.17, 0.012, 0.01, '#1a1a1e', 0, 0, 0, 0.003)); tablet.add(plane(0.21, 0.14, glowMat('#9ad8ff'), 0, 0, 0.007)); }
  // the slate (claqueta): body with the text, a hinged clapstick (userData.stick), o.text lines
  const slateT = (lines) => tex(512, 400, (c, W, H) => { c.fillStyle = '#1a1a1e'; c.fillRect(0, 0, W, H); c.strokeStyle = '#f4f4f0'; c.lineWidth = 5; for (const y of [0.33, 0.66]) { c.beginPath(); c.moveTo(14, H * y); c.lineTo(W - 14, H * y); c.stroke(); }
    lines.forEach((s, i) => chLetter(c, s, W / 2, H * (0.17 + i * 0.33), W * 0.9, H * 0.2, '#ffffff', 0)); });
  const slate = (lines) => { const g = prop(new THREE.Group()); g.add(rbox(0.36, 0.28, 0.02, 0.006, '#1a1a1e', 0, 0, 0, 0.004)); g.add(plane(0.34, 0.26, toonMat('#ffffff', { map: slateT(lines) }), 0, -0.005, 0.0105));
    const st = new THREE.Group(); st.position.set(-0.18, 0.15, 0); g.add(st); const sk = new THREE.Group(); st.add(sk); sk.add(box(0.36, 0.05, 0.022, '#f4f4f0', 0.18, 0.025, 0, 0.003)); sk.add(plane(0.34, 0.04, toonMat('#ffffff', { map: rtex(64, 8, (c, W, H) => { c.fillStyle = '#f4f4f0'; c.fillRect(0, 0, W, H); c.fillStyle = '#111'; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(i * 12, 0); c.lineTo(i * 12 + 6, 0); c.lineTo(i * 12 + 2, H); c.lineTo(i * 12 - 4, H); c.fill(); } }) }), 0.18, 0.025, 0.012));
    g.add(box(0.36, 0.03, 0.022, '#f4f4f0', 0, 0.155, 0, 0.003)); g.userData.stick = sk; return g; };
  const slateT1 = slate(['PRUEBA DE CÁMARA', 'DOWNEY JR.', 'TOMA 1']), slateLast = slate(['ÚLTIMA TOMA', '2019', 'TOMA 1']);
  const popB = () => { const g = prop(new THREE.Group()); g.add(cylM(0.085, 0.065, 0.2, toonMat('#ffffff', { map: tex(64, 32, (c, W, H) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#e8323a' : '#ffffff'; c.fillRect(i * W / 8, 0, W / 8, H); } }) }), 0, 0.1, 0, 0.005, 14));
    for (let i = 0; i < 9; i++) g.add(ball(0.03, '#fff4c8', (hash(i, 1) - 0.5) * 0.1, 0.2 + hash(i, 2) * 0.04, (hash(i, 3) - 0.5) * 0.1, 0.002, 6)); return g; };

  // ---- gesture helpers
  const arms = (ch, rA, lA) => { const r = ch.arms.find((a) => a.side === -1), l = ch.arms.find((a) => a.side === 1);
    if (rA) { r.sh.rotation.x += rA[0]; r.sh.rotation.z += rA[1]; r.el.rotation.x += rA[2]; } if (lA) { l.sh.rotation.x += lA[0]; l.sh.rotation.z += lA[1]; l.el.rotation.x += lA[2]; } };
  const blendReach = (c, side, T, k, o = {}) => { if (k <= 0) return; const a = c.arms.find((x) => x.side === side), q0 = a.sh.quaternion.clone(), e0 = a.el.rotation.x;
    reach(c, side, T, o); if (k < 1) { a.sh.quaternion.copy(q0.slerp(a.sh.quaternion.clone(), k)); a.el.rotation.x = lerp(e0, a.el.rotation.x, k); } };
  const pointAt = (c, side, T, k = 1, o = {}) => { if (k <= 0) return; c.root.updateMatrixWorld(true); const a = c.arms.find((x) => x.side === side), S0 = a.sh.getWorldPosition(V(0, 0, 0)), d = T.clone().sub(S0).normalize();
    blendReach(c, side, S0.addScaledVector(d, (o.ext ?? 0.6) * c.root.scale.x), k, { pole: o.pole || [side * 0.5, -1, 0] }); a.finger.visible = k > 0.4; };
  // a finger to the lips («chsss»): the hand just under the chin, the forearm up, the finger over the mouth
  const shh = (c, side, k = 1) => { if (k <= 0) return; const a = c.arms.find((x) => x.side === side); blendReach(c, side, front(c, 0.47, (side < 0 ? 1 : -1) * 0.03, -0.4), k, { toFace: true, pole: [side * 0.5, -1, -0.1] }); a.finger.visible = k > 0.5; a.finger.scale.setScalar(1.3); };
  // a finger wagging «no»: the forearm up beside the face, rocking from side to side
  // (the hand up at eye level, beside the face: o.t0 = the time of the first beat, o.beat = seconds between beats)
  const wagNo = (c, side, t, k = 1, o = {}) => { if (k <= 0) return; const a = c.arms.find((x) => x.side === side), w = Math.cos((t - (o.t0 ?? 0)) * PI / (o.beat ?? 0.27));
    blendReach(c, side, front(c, 0.5, (side < 0 ? 1 : -1) * (0.58 + 0.1 * w), -0.3), k, { toFace: true, pole: [side, -1, 0] }); a.finger.visible = k > 0.5; a.finger.scale.setScalar(1.4); };
  const thumbOf = (c, side) => { const a = c.arms.find((x) => x.side === side); const hand = a.el.children.find((m) => m.isMesh && m.children.some((k) => k.isMesh && !k.userData.outline)); return hand.children.find((k) => k.isMesh && !k.userData.outline); };
  const THUMB0 = new Map();
  const thumbUp = (c, side, k) => { const th = thumbOf(c, side); if (!THUMB0.has(th)) THUMB0.set(th, th.position.clone()); const p0 = THUMB0.get(th); th.position.copy(p0).lerp(V(-side * 0.035, 0.1, 0.02), k); th.scale.set(1, 1 + 1.2 * k, 1); };
  const thumbReset = () => { for (const [th, p0] of THUMB0) { th.position.copy(p0); th.scale.set(1, 1, 1); } };
  const inHand = (c, side, p, o = {}) => { c.root.updateMatrixWorld(true); const a = c.arms.find((x) => x.side === side); p.visible = true; a.grip.getWorldPosition(p.position); a.grip.getWorldQuaternion(p.quaternion);
    if (o.rot) p.quaternion.multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(...o.rot))); if (o.off) p.position.add(V(...o.off).applyQuaternion(p.quaternion)); p.scale.setScalar((o.s ?? 1) * (p.userData.s0 || 1)); return p; };
  const waveArm = (c, side, t, k = 1, amp = 1) => { c.root.updateMatrixWorld(true); const a = c.arms.find((x) => x.side === side), S0 = a.sh.getWorldPosition(V()), sc = c.root.scale.x;
    const T = S0.addScaledVector(rightOf(c.root), -side * (0.55 + 0.14 * amp * Math.sin(t * 9)) * sc).addScaledVector(fwd(c.root), 0.28 * sc).add(V(0, (0.66 + 0.04 * Math.sin(t * 18)) * sc, 0));
    blendReach(c, side, T, k, { pole: [side * 1, -0.6, -0.2] }); };
  // lay a flat sign (a sticker) face up, its text upright for a viewer at C
  const faceUpTo = (p, C) => { const d = p.position.clone().sub(C); d.y = 0; d.normalize(); p.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(V(-d.z, 0, d.x), d, V(0, 1, 0))); };
  // hair going grey (u 0..1) for the orbit
  const greyHair = (Hh, u) => { Hh.mats[0].color.set('#16141a').lerp(new THREE.Color('#7e7e86'), u); Hh.mats[1].color.set('#24202a').lerp(new THREE.Color('#dcdce0'), u); };
  // ---------------------------------------------------------------- set helpers
  const ad = (g, m) => { g.add(m); return m; };
  const chairF = (col = '#5a5e66') => { const c = new THREE.Group(); c.add(rbox(0.44, 0.05, 0.42, 0.015, col, 0, 0.46, 0, 0.006)); c.add(rbox(0.44, 0.3, 0.04, 0.015, col, 0, 0.78, -0.2, 0.006));
    for (const [x, z] of [[-0.2, -0.18], [0.2, -0.18], [-0.2, 0.18], [0.2, 0.18]]) c.add(cylM(0.015, 0.015, 0.46, '#2a2a30', x, 0.23, z, 0.002, 6)); return c; };
  const officeChair = (col = '#2a2a30') => { const c = new THREE.Group(); c.add(rbox(0.5, 0.1, 0.48, 0.04, col, 0, 0.48, 0, 0.008)); c.add(rbox(0.48, 0.62, 0.08, 0.05, col, 0, 0.88, -0.24, 0.008)); c.add(cylM(0.03, 0.03, 0.4, '#8a8e96', 0, 0.25, 0, 0.003, 8));
    for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2; c.add(tube(V(0, 0.06, 0), V(Math.sin(a) * 0.3, 0.04, Math.cos(a) * 0.3), 0.02, '#2a2a30', 0.002, 6)); c.add(ball(0.03, '#111', Math.sin(a) * 0.3, 0.03, Math.cos(a) * 0.3, 0.002, 8)); } return c; };
  const fresnel = (o = {}) => { const g = new THREE.Group(), h = o.h ?? 2.2; for (let i = 0; i < 3; i++) { const a = i / 3 * PI * 2; g.add(tube(V(0, 0.6, 0), V(Math.sin(a) * 0.55, 0, Math.cos(a) * 0.55), 0.02, '#2a2a30', 0.002, 6)); }
    g.add(cylM(0.03, 0.03, h - 0.4, '#8a9098', 0, (h + 0.4) / 2 - 0.2, 0, 0.003, 8)); const hd = new THREE.Group(); hd.position.y = h; g.add(hd); const d = cylM(0.2, 0.2, 0.36, o.col || '#3a3e46', 0, 0, 0, 0.008, 18); d.rotation.x = PI / 2; hd.add(d);
    ad(hd, mesh(new THREE.CircleGeometry(0.17, 18), glowMat(o.glow || '#fff4dc'), { cast: false })).position.z = 0.185; for (const [x, y, rz] of [[0, 0.22, 0], [0, -0.22, PI]]) { const p = box(0.36, 0.16, 0.012, '#1e1e22', x, y, 0.24, 0.003); p.rotation.x = rz ? 0.5 : -0.5; hd.add(p); }
    g.userData.head = hd; return g; };
  const crt = (w, map, o = {}) => { const g = new THREE.Group(), h = w * 0.78; g.add(rbox(w * 0.92, h * 0.92, w * 0.8, 0.04, o.col || '#2a2a30', 0, 0, -w * 0.42, 0.01)); g.add(rbox(w * 1.02, h * 1.02, 0.08, 0.03, o.col || '#2a2a30', 0, 0, 0.02, 0.01));
    const scr = mesh(new THREE.PlaneGeometry(w * 0.84, h * 0.82), glowMat('#ffffff', { map }), { cast: false }); scr.position.z = 0.065; g.add(scr); g.userData.scr = scr; return g; };
  const flatScreen = (w, map, o = {}) => { const g = new THREE.Group(), h = w * (o.ar ?? 0.5625); g.add(rbox(w + 0.04, h + 0.04, 0.05, 0.01, o.col || '#16161a', 0, 0, 0, 0.006));
    const scr = mesh(new THREE.PlaneGeometry(w, h), glowMat('#ffffff', { map }), { cast: false }); scr.position.z = 0.027; g.add(scr); g.userData.scr = scr;
    if (o.stand !== false) { g.add(cylM(0.03, 0.03, 0.3, '#2a2a30', 0, -h / 2 - 0.15, -0.04, 0.003, 8)); g.add(rbox(0.3, 0.02, 0.2, 0.01, '#2a2a30', 0, -h / 2 - 0.3, -0.04, 0.003)); } return g; };
  // instanced toon parts with an instanced outline (crowds)
  const inst = (g, geo, col, n, th = 0.008) => { const m = new THREE.InstancedMesh(geo, toonMat('#ffffff'), n); m.castShadow = false; m.receiveShadow = true; m.frustumCulled = false; g.add(m);
    const o = new THREE.InstancedMesh(geo, outlineMatI(th), n); o.instanceMatrix = m.instanceMatrix; o.frustumCulled = false; m.add(o); const c = new THREE.Color(); for (let i = 0; i < n; i++) m.setColorAt(i, c.set(typeof col === 'function' ? col(i) : col)); return m; };
  const outlineMatI = (th) => outlineMat(th);
  const _m4 = new THREE.Matrix4(), _q4 = new THREE.Quaternion(), _s4 = new THREE.Vector3(), _e4 = new THREE.Euler();
  const setI = (m, i, x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) => { _q4.setFromEuler(_e4.set(rx, ry, rz)); _m4.compose(_s4.set(x, y, z), _q4, V(sx, sy, sz)); m.setMatrixAt(i, _m4); };
  const palmT = (h = 7, seed = 1) => { const g = new THREE.Group(), n = 8, lean = 0.9 * (hash(seed, 2) - 0.3);
    for (let i = 0; i < n; i++) { const u = i / n; g.add(cylM(0.2 - 0.06 * u, 0.22 - 0.06 * u, h / n + 0.05, '#8a6a44', lean * Math.sin(u * 1.6), (i + 0.5) * h / n, 0, 0.008, 10)); }
    const top = V(lean * Math.sin(1.6), h, 0), fm = toonMat(hash(seed, 5) > 0.5 ? '#3a8a3a' : '#2e7a34', { side: THREE.DoubleSide });
    for (let k = 0; k < 9; k++) { const a = k / 9 * PI * 2 + hash(seed, k), sh = new THREE.Shape(); sh.moveTo(0, 0); sh.quadraticCurveTo(1.6, 0.45, 3.2, -0.2); sh.quadraticCurveTo(1.6, -0.1, 0, 0);
      const f = outline(mesh(new THREE.ShapeGeometry(sh, 8), fm), 0.02); const piv = new THREE.Group(); piv.position.copy(top); piv.rotation.set(0, a, -0.35 - 0.3 * hash(seed, k + 9)); piv.add(f); f.rotation.x = PI / 2 * 0.2; g.add(piv); }
    g.add(ball(0.32, '#5a4a2a', top.x, top.y - 0.2, top.z, 0.01)); return g; };
  const car = (col, seed = 1) => { const g = new THREE.Group(); g.add(rbox(4.2, 0.8, 1.8, 0.25, col, 0, 0.6, 0, 0.012)); g.add(rbox(2.4, 0.65, 1.65, 0.25, col, -0.2, 1.25, 0, 0.012)); g.add(rbox(2.2, 0.5, 1.68, 0.2, '#9ac0d8', -0.2, 1.27, 0, 0)); 
    for (const [x, z] of [[-1.35, 0.85], [1.35, 0.85], [-1.35, -0.85], [1.35, -0.85]]) { const w = cylM(0.36, 0.36, 0.26, '#1a1a1e', x, 0.36, z, 0.006, 16); w.rotation.x = PI / 2; g.add(w); } g.add(box(0.1, 0.18, 1.4, '#fff4c8', 2.1, 0.7, 0, 0)); return g; };
  const crowdFace = tex(64, 64, (c, W, H) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, W, H); });

  // ================================================================ 1. the press-conference set inside a sound stage (California, 2007): a steel-blue press
  // wall of our design on a riser, the wooden lectern with twelve mics, folding chairs for the press, two TV cameras; round
  // it the shoot: the 35 mm camera on its dolly track, the combo monitor, the grid of lamps, cables; in the wing behind the
  // riser, the armour on its stand (a prop of the shoot)
  const PR = { ARM: V(0.95, 0, -3.75) };
  { const g = G.press;
    ad(g, flat(44, 44, toonMat('#ffffff', { map: rtex(256, 256, concreteDraw('#5a5a62', 3), 11, 11) }), 0, 0.001, 0));
    for (let i = 0; i < 12; i++) { const t = ad(g, flat(0.45, 0.06, ['#ffd43b', '#e8323a', '#3a9ad8'][i % 3], -3.5 + hash(i, 1) * 8, 0.004, -0.4 + hash(i, 2) * 5)); t.rotation.z = hash(i, 3) * PI; }
    const wall = toonMat('#26262e'); ad(g, box(44, 10, 0.4, wall, 0, 5, -9.5, 0)); ad(g, box(0.4, 10, 30, wall, -11, 5, 0, 0)); ad(g, box(0.4, 10, 30, wall, 11, 5, 0, 0)); ad(g, box(44, 10, 0.4, wall, 0, 5, 12, 0));
    for (let i = 0; i < 6; i++) ad(g, box(1.2, 2.4, 0.5, '#3a3a44', -9 + i * 3.4, 1.2, -9.1, 0.01));
    for (const z of [-3.4, -1.2, 1.0, 3.2]) ad(g, tube(V(-8, 6.4, z), V(8, 6.4, z), 0.04, '#4a4a52', 0.003, 8));
    for (const [x, z, tx, tz, c] of [[-2.4, -0.3, -0.2, -1.5, '#fff2d8'], [2.4, -0.1, 0.2, -1.5, '#fff2d8'], [0.2, 1.0, 0, -1.4, '#ffffff'], [-4.6, 1.0, -2, 1.5, '#fff0d0'], [4.6, 1.2, 2, 1.5, '#fff0d0'], [1.6, -3.4, 0.95, -3.75, '#cfe0ff']]) {
      const L = new THREE.Group(); L.position.set(x, 6.15, z); g.add(L); L.add(cylM(0.02, 0.02, 0.3, '#3a3a42', 0, 0.15, 0, 0.002, 6)); const hd = new THREE.Group(); L.add(hd);
      hd.add(rbox(0.36, 0.36, 0.46, 0.05, '#2a2a30', 0, 0, 0, 0.008)); ad(hd, mesh(new THREE.CircleGeometry(0.15, 16), glowMat(c), { cast: false })).position.z = 0.235; hd.lookAt(W3('press', tx, 1.4, tz));
      K.shaft(g, { from: [x, 6.0, z], to: [tx, 0.3, tz], r0: 0.14, r1: 1.0, color: c, opacity: 0.05 }); }
    // the riser, the press wall, the wings
    ad(g, box(6.4, 0.3, 2.4, '#2a2a30', -0.8, 0.15, -1.75, 0.01)); ad(g, flat(6.3, 2.3, toonMat('#ffffff', { map: rtex(64, 64, concreteDraw('#3c4a66', 5), 6, 3) }), -0.8, 0.302, -1.75));
    ad(g, box(0.08, 0.3, 2.4, '#1a1a1e', 2.4, 0.15, -1.75, 0)); ad(g, box(0.25, 0.22, 0.25, '#2a2a30', 0, 0.41, -0.68, 0.004));
    ad(g, rbox(4.0, 3.5, 0.14, 0.03, '#26364e', -1.95, 2.05, -2.92, 0.012)); ad(g, plane(3.8, 3.3, toonMat('#ffffff', { map: tex(512, 440, pressWallDraw) }), -1.95, 2.05, -2.84));
    const cur = toonMat('#ffffff', { map: rtex(256, 32, curtainDraw('#1e1e26', '#3c3c48', 12), 1, 1), side: THREE.DoubleSide });
    const pleat = (w, h, x, z) => { const geo = new THREE.PlaneGeometry(w, h, 24, 1), pa = geo.attributes.position; for (let i = 0; i < pa.count; i++) pa.setZ(i, 0.06 * Math.sin(pa.getX(i) / w * PI * 9)); geo.computeVertexNormals(); const m = mesh(geo, cur, { cast: false }); m.position.set(x, h / 2 + 0.3, z); g.add(m); return m; };
    pleat(0.5, 4.5, 0.2, -2.95); pleat(1.4, 4.5, 2.0, -2.95); ad(g, tube(V(-4, 4.85, -2.98), V(3.2, 4.85, -2.98), 0.03, '#3a3a42', 0.003, 6));
    // the wing behind the riser: a road case, the stand (placed per shot), a work lamp, cables
    ad(g, rbox(1.2, 0.5, 0.9, 0.04, '#1e1e22', 0.95, 0.25, -3.75, 0.01)); for (const x of [0.45, 1.45]) ad(g, box(0.06, 0.5, 0.92, '#8a9098', x, 0.25, -3.75, 0));
    const wl = ad(g, fresnel({ h: 1.6, col: '#3a3e46', glow: '#dce8ff' })); wl.position.set(2.0, 0, -4.4); wl.userData.head.lookAt(W3('press', 0.95, 1.8, -3.75));
    // the lectern (wood, a slanted top) and its twelve mics with coloured foams (no letters)
    PR.lec = new THREE.Group(); PR.lec.position.set(0, 0.3, -1.05); g.add(PR.lec);
    PR.lec.add(rbox(0.74, 0.8, 0.44, 0.03, toonMat('#ffffff', { map: rtex(128, 128, woodDraw('#8a5a34', 'rgba(60,30,10,0.5)', 6), 1, 2) }), 0, 0.4, 0, 0.01));
    PR.lec.add(rbox(0.6, 0.55, 0.02, 0.01, '#6e4628', 0, 0.38, 0.225, 0.004)); const top = rbox(0.8, 0.05, 0.5, 0.015, '#a8763e', 0, 0.83, -0.02, 0.006); top.rotation.x = 0.22; PR.lec.add(top); PR.lec.add(box(0.8, 0.04, 0.04, '#6e4628', 0, 0.78, 0.24, 0.004));
    const foam = ['#e8323a', '#ffd43b', '#3a7ad8', '#2aa84a', '#f07a2a', '#8a4ad8', '#1a1a1e', '#e8e8e8', '#e85a9a', '#3ab8c8', '#c8a040', '#5a5a62'];
    for (let i = 0; i < 12; i++) { const a = -0.62 + (i % 6) * 0.25, row = i < 6 ? 0 : 1, base = V(Math.sin(a) * 0.08, 0.84, 0.2), head = V(Math.sin(a) * (0.24 - row * 0.06), 0.93 + row * 0.05 + 0.015 * Math.cos(a * 3), 0.17 - row * 0.05);
      PR.lec.add(tube(base, head, 0.006, '#1a1a1e', 0.0015, 5)); const mm = ball(0.03, foam[i], head.x, head.y + 0.02, head.z - 0.02, 0.004, 12); mm.scale.set(1, 1, 1.35); PR.lec.add(mm); }
    // the press seats (three rows), the two TV cameras on tripods, the aisle
    PR.chairs = []; for (const [z, n] of [[1.95, 6], [2.95, 6], [3.95, 6]]) for (let i = 0; i < n; i++) { const c = chairF(['#5a5e66', '#4a4e58'][i % 2]); c.position.set(-2.3 + i * 0.9 + (i > 2 ? 0.3 : 0), 0, z); c.rotation.y = PI; g.add(c); PR.chairs.push(c); }
    const tvCam = (x, z, yaw) => { const c = new THREE.Group(); c.position.set(x, 0, z); c.rotation.y = yaw; g.add(c); for (let i = 0; i < 3; i++) { const a = i / 3 * PI * 2; c.add(tube(V(0, 1.2, 0), V(Math.sin(a) * 0.5, 0, Math.cos(a) * 0.5), 0.022, '#2a2a30', 0.002, 6)); }
      c.add(rbox(0.3, 0.3, 0.6, 0.05, '#3a3e46', 0, 1.42, 0, 0.008)); const l = cylM(0.09, 0.11, 0.35, '#16161a', 0, 1.42, 0.45, 0.006, 14); l.rotation.x = PI / 2; c.add(l); c.add(rbox(0.16, 0.12, 0.14, 0.02, '#2a2a30', -0.12, 1.65, -0.12, 0.005)); return c; };
    tvCam(-1.6, 5.4, PI + 0.3); tvCam(1.4, 5.4, PI - 0.25);
    // the shoot: the dolly track along the side aisle, the 35 mm camera on its dolly, the combo monitor, a director's chair
    for (const x of [2.75, 3.25]) ad(g, tube(V(x, 0.05, -0.6), V(x, 0.05, 4.2), 0.025, '#9aa0a8', 0.003, 6)); for (let i = 0; i < 9; i++) ad(g, box(0.75, 0.05, 0.12, '#6a4a2e', 3.0, 0.025, -0.4 + i * 0.55, 0.003));
    PR.dolly = new THREE.Group(); PR.dolly.position.set(3.0, 0, 2.4); g.add(PR.dolly); PR.dolly.add(rbox(0.7, 0.3, 0.9, 0.04, '#3a3e46', 0, 0.25, 0, 0.008)); PR.dolly.add(cylM(0.07, 0.08, 0.7, '#5a5e66', 0, 0.75, 0, 0.005, 10));
    PR.cam35 = new THREE.Group(); PR.cam35.position.set(0, 1.25, 0); PR.dolly.add(PR.cam35); PR.cam35.add(rbox(0.3, 0.34, 0.6, 0.05, '#2a2a30', 0, 0, 0, 0.008));
    for (const z of [-0.12, 0.16]) { const r = cylM(0.18, 0.18, 0.12, '#2a2a30', 0, 0.32, z, 0.006, 20); r.rotation.z = PI / 2; PR.cam35.add(r); }
    const lens = cylM(0.08, 0.09, 0.3, '#16161a', 0, 0, 0.42, 0.006, 14); lens.rotation.x = PI / 2; PR.cam35.add(lens); PR.cam35.add(rbox(0.36, 0.3, 0.05, 0.02, '#1a1a1e', 0, 0, 0.6, 0.005));
    PR.cam35.add(rbox(0.1, 0.1, 0.25, 0.03, '#3a3e46', -0.2, 0.06, -0.3, 0.005)); PR.dolly.lookAt(W3('press', 0, 0, -1.3));
    PR.combo = new THREE.Group(); PR.combo.position.set(2.95, 0, 3.45); g.add(PR.combo); PR.combo.add(cylM(0.03, 0.03, 1.2, '#2a2a30', 0, 0.6, 0, 0.003, 8)); for (let i = 0; i < 3; i++) { const a = i / 3 * PI * 2; PR.combo.add(tube(V(0, 0.4, 0), V(Math.sin(a) * 0.4, 0, Math.cos(a) * 0.4), 0.018, '#2a2a30', 0.002, 6)); }
    PR.comboScr = dyn(320, 240); const cm = crt(0.5, PR.comboScr.tex); cm.position.set(0, 1.45, 0); PR.combo.add(cm); PR.combo.lookAt(W3('press', 5.6, 0, 5.3));
    const dc = new THREE.Group(); dc.position.set(5.0, 0, 4.8); dc.rotation.y = -2.4; g.add(dc); dc.add(box(0.55, 0.04, 0.45, '#2a2a30', 0, 0.75, 0, 0.004)); dc.add(box(0.55, 0.3, 0.02, '#2a2a30', 0, 1.05, -0.22, 0.004));
    for (const [x, z] of [[-0.25, -0.2], [0.25, -0.2], [-0.25, 0.2], [0.25, 0.2]]) dc.add(cylM(0.02, 0.02, 0.75, '#c8a46a', x, 0.375, z, 0.002, 6));
    for (const [x, z, h] of [[-3.6, -0.2, 2.5], [3.8, -1.4, 2.6], [-3.4, 3.0, 2.4]]) { const f = ad(g, fresnel({ h })); f.position.set(x, 0, z); f.userData.head.lookAt(W3('press', 0, 1.8, -1.4)); }
    for (let i = 0; i < 5; i++) { const pts = []; for (let k = 0; k <= 8; k++) pts.push(V(-3 + i * 1.5 + 0.6 * Math.sin(k * 0.9 + i), 0.02, -0.3 + k * 0.6)); ad(g, mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.02, 5), toonMat('#16161a'), { cast: false })); }
    K.dust(g, { center: [0, 2.5, -1], size: [6, 4, 5], n: 160, color: '#fff4dc', scale: 0.03, bright: 1.4 });
  }
  // the combo monitor / TV feed of the lectern (redrawn when its key changes)
  const feed = (c, W, H, o = {}) => { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#5a7aa0'); g.addColorStop(1, '#2a3a52'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.strokeStyle = 'rgba(200,225,255,0.25)'; c.lineWidth = W * 0.02; for (let i = 0; i < 6; i++) { const x = i * W / 4 - W * 0.1; c.beginPath(); c.moveTo(x - W * 0.08, H * 0.32); c.lineTo(x, H * 0.22); c.lineTo(x + W * 0.08, H * 0.32); c.stroke(); }
    actorArt(c, W * 0.5 + (o.dx || 0) * W, H * 0.4, H * 0.17, { lectern: true, talk: o.talk || 0, grin: o.grin || 0, shh: o.shh, look: o.look || 0 });
    if (o.flash) { c.fillStyle = `rgba(255,255,255,${0.6 * o.flash})`; c.fillRect(0, 0, W, H); }
    if (o.rec) { c.fillStyle = '#e8222a'; c.beginPath(); c.arc(W * 0.08, H * 0.08, W * 0.025, 0, 7); c.fill(); }
    if (o.lower) { c.fillStyle = '#c8222a'; c.fillRect(0, H * 0.78, W, H * 0.14); chLetter(c, o.lower, W / 2, H * 0.85, W * 0.92, H * 0.1, '#ffffff', 0); }
    scan(c, W, H, 0.12, 3); };

  // ================================================================ 2. a Los Angeles news kiosk (2007): a wall of comics of our heroes round a small TV,
  // newspapers, the kiosk man in his window, a striped awning; the sidewalk, palms and the traffic behind
  const KI = { covers: [] };
  { const g = G.kiosk;
    ad(g, flat(60, 60, toonMat('#ffffff', { map: rtex(128, 128, concreteDraw('#c8c0b0', 7), 30, 30) }), 0, 0.001, 0)); ad(g, flat(60, 9, '#4a4a52', 0, 0.004, 7.5)); for (let i = 0; i < 12; i++) ad(g, flat(2.2, 0.18, '#f4f0e0', -24 + i * 4.4, 0.008, 7.5));
    ad(g, box(60, 0.16, 0.3, '#b8b0a0', 0, 0.08, 3.0, 0.004));
    const sk = K.sky(g, { top: '#3a88d8', mid: '#9ad0f0', hor: '#f4ead8' });
    for (const [x, z, h, s] of [[-7, 4.0, 8, 1], [6.5, 4.2, 9, 2], [14, 4.0, 7.5, 3], [-15, 4.1, 9.5, 4]]) { const p = ad(g, palmT(h, s)); p.position.set(x, 0, z); }
    for (let i = 0; i < 5; i++) { const b = ad(g, box(7 + 4 * hash(i, 1), 6 + 8 * hash(i, 2), 5, ['#e8d8b8', '#d8c0a0', '#c8d0d8', '#f0e0c8', '#b8c8b0'][i], -20 + i * 10, 4, 18, 0.015)); for (let k = 0; k < 6; k++) ad(g, box(1.0, 1.2, 0.05, '#5a7a9a', -22 + i * 10 + (k % 3) * 2.2, 2.5 + Math.floor(k / 3) * 2.6, 15.47, 0)); }
    KI.cars = [car('#c8322a', 1), car('#e8e8e8', 2), car('#2a5aa8', 3), car('#3a3a40', 4)]; for (const c of KI.cars) g.add(c);
    // the kiosk: a green booth with a striped awning, the comic wall (3 rows x 6) round the TV, the window of the kiosk man
    ad(g, box(6.2, 3.4, 1.6, '#2e6a4e', 0.4, 1.7, -1.0, 0.014)); ad(g, box(6.4, 0.18, 1.8, '#1e4a36', 0.4, 3.45, -0.95, 0.01));
    const awn = mesh(new THREE.PlaneGeometry(6.6, 1.3), toonMat('#ffffff', { map: rtex(128, 32, (c, W, H) => { for (let i = 0; i < 12; i++) { c.fillStyle = i % 2 ? '#f4f0e4' : '#2e8a5a'; c.fillRect(i * W / 12, 0, W / 12, H); } }), side: THREE.DoubleSide })); awn.position.set(0.4, 3.35, 0.45); awn.rotation.x = -1.1; g.add(awn);
    const sg = plane(3.4, 0.55, toonMat('#ffffff', { map: tex(512, 84, signDraw('NEWSSTAND · COMICS', '#f4f0e4', '#1e4a36')) }), -0.6, 3.05, -0.17); g.add(sg);
    ad(g, box(4.1, 2.5, 0.08, '#1e4a36', -1.05, 1.55, -0.2, 0.008));
    for (let r = 0; r < 3; r++) for (let i = 0; i < 6; i++) { const x = -2.75 + i * 0.68, y = 0.68 + r * 0.82; if (r === 2 && (i === 2 || i === 3)) continue; const d = dyn(256, 384); const m = plane(0.56, 0.78, toonMat('#ffffff', { map: d.tex, emissive: '#2a2a2a' }), x, y, -0.13); m.rotation.x = -0.06; g.add(m); g.add(box(0.6, 0.03, 0.08, '#c8c8c0', x, y - 0.4, -0.1, 0.002));
      KI.covers.push({ d, x, y, k: (r * 6 + i) % 8, rule: r === 1 && i === 2, idx: KI.covers.length }); }
    KI.tvD = dyn(320, 240); KI.tv = crt(0.82, KI.tvD.tex, { col: '#3a3a40' }); KI.tv.position.set(-0.71, 2.3, 0.06); g.add(KI.tv); ad(g, box(0.06, 0.25, 0.06, '#2a2a30', -0.71, 2.72, -0.1, 0.003));
    // newspapers on the right rack, the window, the counter with the till, the kiosk man's stool
    for (let i = 0; i < 8; i++) { const p = plane(0.42, 0.56, toonMat('#ffffff', { map: tex(128, 170, (c, W, H) => { c.fillStyle = '#f0ece0'; c.fillRect(0, 0, W, H); c.fillStyle = '#111'; c.fillRect(8, 8, W - 16, 22); c.fillStyle = '#9aa0a8'; c.fillRect(8, 40, W - 16, 52); for (let k = 0; k < 8; k++) c.fillRect(8, 100 + k * 8, W - 16 - 20 * hash(k + i, 2), 3); }) }), 1.4 + (i % 2) * 0.48, 0.6 + Math.floor(i / 2) * 0.6, -0.15); p.rotation.x = -0.08; g.add(p); }
    ad(g, box(1.4, 1.2, 0.06, '#f4f0e4', 2.75, 2.25, -0.18, 0.004)); for (let i = 0; i < 4; i++) ad(g, plane(0.3, 0.42, toonMat('#ffffff', { map: tex(64, 90, (c, W, H) => { c.fillStyle = ['#e8c040', '#3a9ad8', '#e85a9a', '#2aa84a'][i]; c.fillRect(0, 0, W, H); c.fillStyle = '#111'; c.fillRect(6, 6, W - 12, 14); c.fillStyle = 'rgba(255,255,255,0.7)'; c.beginPath(); c.arc(W / 2, H * 0.6, W * 0.28, 0, 7); c.fill(); }) }), 2.25 + i * 0.33, 2.25, -0.14)); ad(g, box(1.6, 0.1, 0.5, '#8a6a44', 2.75, 1.3, 0.0, 0.006)); ad(g, box(0.4, 0.2, 0.3, '#3a3a42', 3.2, 1.45, -0.1, 0.004));
    for (let i = 0; i < 5; i++) ad(g, box(0.22, 0.3, 0.04, ['#e8323a', '#ffd43b', '#3a9ad8', '#2aa84a', '#e85a9a'][i], 2.2 + i * 0.25, 1.52, -0.18, 0.003));
    ad(g, cylM(0.04, 0.04, 0.6, '#c8c8c0', 0.2, 2.7, 0.1, 0.003, 8));
  }
  // our comic heroes this frame: f(i) -> { shh, turn, unmask, shock }
  const coversAt = (fn) => { for (const cv of KI.covers) { const o = fn(cv); const key = `${q20(o.shh || 0)}|${q20(o.turn || 0)}|${q20(o.unmask || 0)}|${q20(o.shock || 0)}`; cv.d.draw(key, coverDraw(cv.k, o, cv.rule)); } };

  // ================================================================ 3. the studio boardroom (2006): a long dark table, a window onto a car park with palms,
  // the projector screen with the «CANDIDATOS» slide, coffee cups, folders
  const BO = {};
  { const g = G.board;
    ad(g, flat(16, 16, toonMat('#ffffff', { map: rtex(64, 64, concreteDraw('#5a6478', 9), 8, 8) }), 0, 0.001, 0));
    const wl = toonMat('#d8d2c4'); ad(g, box(9, 3.6, 0.2, wl, 0, 1.8, -5.0, 0.01)); ad(g, box(0.2, 3.6, 10, wl, -3.4, 1.8, -0.5, 0.01)); ad(g, box(9, 3.6, 0.2, wl, 0, 1.8, 4.2, 0.01)); ad(g, box(9, 0.1, 10, '#ece8e0', 0, 3.6, -0.5, 0));
    for (let i = 0; i < 4; i++) ad(g, plane(0.9, 0.9, glowMat('#fff8ec'), -1.5 + i * 1.0, 3.54, -2 + (i % 2) * 2.2)).rotation.x = PI / 2;
    // the window wall: frames and the car park outside (palms, cars, the sky)
    ad(g, box(0.15, 3.6, 10, '#3a3e46', 3.4, 1.8, -0.5, 0.004)); for (let i = 0; i < 5; i++) ad(g, box(0.16, 3.4, 0.1, '#3a3e46', 3.38, 1.8, -4.4 + i * 2.0, 0.003));
    const view = plane(9.8, 3.4, toonMat('#ffffff', { map: tex(1024, 360, (c, W, H) => { const gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#5aa8e8'); gr.addColorStop(0.62, '#d8eef4'); gr.addColorStop(0.63, '#8a8a90'); gr.addColorStop(1, '#6a6a72'); c.fillStyle = gr; c.fillRect(0, 0, W, H);
      for (let i = 0; i < 12; i++) { const x = (i + 0.5) * W / 12; c.fillStyle = ['#c8322a', '#e8e8e8', '#2a5aa8', '#3a3a40', '#e8c040'][i % 5]; c.beginPath(); c.roundRect(x - 34, H * 0.74, 68, 26, 8); c.fill(); c.fillStyle = '#9ac0d8'; c.fillRect(x - 20, H * 0.72, 40, 10); }
      c.fillStyle = '#f4f4f0'; for (let i = 0; i < 13; i++) c.fillRect(i * W / 12 - 2, H * 0.72, 3, H * 0.12);
      for (const x of [0.1, 0.35, 0.62, 0.9]) { c.strokeStyle = '#6a4a2a'; c.lineWidth = 8; c.beginPath(); c.moveTo(W * x, H * 0.74); c.quadraticCurveTo(W * (x + 0.01), H * 0.4, W * (x + 0.02), H * 0.18); c.stroke(); c.fillStyle = '#3a8a3a'; for (let k = 0; k < 7; k++) { c.save(); c.translate(W * (x + 0.02), H * 0.18); c.rotate(k / 7 * PI * 2); c.beginPath(); c.ellipse(34, 0, 36, 9, 0.2, 0, 7); c.fill(); c.restore(); } } }), emissive: '#8a9aaa' }), 3.6, 1.8, -0.5); view.rotation.y = -PI / 2; g.add(view);
    // the table, the chairs, the screen with the slide, a projector on the table, plants
    ad(g, rbox(1.5, 0.08, 5.4, 0.03, toonMat('#ffffff', { map: rtex(128, 128, woodDraw('#4a2e1c', 'rgba(20,10,0,0.5)', 5), 1, 3) }), 0, 0.76, -1.4, 0.012));
    for (const [x, z] of [[-0.55, -3.9], [0.55, -3.9], [-0.55, 1.1], [0.55, 1.1]]) ad(g, box(0.1, 0.72, 0.1, '#2a1a10', x, 0.36, z, 0.004));
    BO.chairs = []; for (const [x, z, ry] of [[-1.05, -3.0, PI / 2], [-1.05, -1.8, PI / 2], [-1.05, -0.6, PI / 2], [1.05, -3.0, -PI / 2], [1.05, -1.8, -PI / 2], [1.05, -0.6, -PI / 2], [1.05, 0.6, -PI / 2]]) { const c = officeChair(); c.position.set(x, 0, z); c.rotation.y = ry; g.add(c); BO.chairs.push(c); }
    BO.slide = tex(640, 400, candDraw); ad(g, box(2.9, 1.9, 0.06, '#2a2a30', 0, 2.05, -4.86, 0.006)); BO.scr = ad(g, plane(2.8, 1.75, glowMat('#ffffff', { map: BO.slide }), 0, 2.05, -4.82));
    ad(g, rbox(0.3, 0.12, 0.3, 0.02, '#3a3e46', 0, 0.86, 0.4, 0.004)); BO.top = new THREE.PointLight('#ffe6c8', 0, 5, 1.2); BO.top.position.set(0.3, 2.7, -1.6); g.add(BO.top); BO.shaft = K.shaft(g, { from: [0, 0.88, 0.25], to: [0, 2.05, -4.8], r0: 0.04, r1: 1.0, color: '#e8f0ff', opacity: 0.06 });
    for (const [x, z] of [[-2.9, -4.4], [2.9, 3.6]]) { ad(g, cylM(0.25, 0.2, 0.5, '#c8b8a0', x, 0.25, z, 0.008, 14)); for (let k = 0; k < 7; k++) { const l = ball(0.22, '#3a8a4a', x + 0.2 * Math.cos(k), 0.7 + 0.5 * hash(k, 2), z + 0.2 * Math.sin(k), 0.006, 10); l.scale.set(0.6, 1.2, 0.6); g.add(l); } }
    for (const [x, z, c] of [[-0.45, -2.9, '#5a7ab0'], [0.45, -1.7, '#c84a3a'], [-0.45, -0.5, '#c8a050'], [0.4, 0.6, '#5a7ab0']]) { const f = rbox(0.24, 0.02, 0.32, 0.004, c, x, 0.81, z, 0.004); f.rotation.y = 0.2 * hash(x * 10, 2); g.add(f); }
    ad(g, rbox(0.06, 0.1, 0.012, 0.008, '#2a2a30', -0.3, 0.82, -1.9, 0.003)).rotation.x = -PI / 2;
  }

  // ================================================================ 4/10. the studio street (Los Angeles, January 2019): two sound stages with huge sliding
  // doors, painted numbers and red «rodando» lights, palms, a clean winter sky, a golf cart. Inside stage B: the screen-test set
  // of 2006 (a grey seamless backdrop, a softbox, the HD camera, the monitor on its cart, three chairs)
  const LO = {};
  { const g = G.lot;
    K.sky(g, { top: '#2a74d0', mid: '#8ec8f0', hor: '#eaf2f6' }); K.clouds(g, 13, { n: 6, y: 60, dist: 220 });
    ad(g, flat(80, 80, toonMat('#ffffff', { map: rtex(128, 128, concreteDraw('#6a6a72', 11), 30, 30) }), 0, 0.001, 0)); ad(g, flat(80, 7, toonMat('#ffffff', { map: rtex(128, 128, concreteDraw('#45454c', 13), 30, 3) }), 0, 0.006, 2.5));
    for (let i = 0; i < 16; i++) ad(g, flat(1.6, 0.14, '#f4e8a0', -30 + i * 4, 0.01, 2.5));
    ad(g, box(80, 0.14, 1.4, '#a8a8a8', 0, 0.07, -1.4, 0.004));
    // the two stages: concrete walls, big numbers, the doors (A closed with its personnel door, B slid open), red lamps
    const sw = toonMat('#e8dcc4'); const stage = (x0, num, op) => { if (!op) ad(g, box(13, 11, 0.4, sw, x0, 5.5, -2.3, 0.02)); else { const a = x0 - 6.5, b = x0 + 6.5; ad(g, box(op[0] - a, 11, 0.4, sw, (a + op[0]) / 2, 5.5, -2.3, 0.02)); ad(g, box(b - op[1], 11, 0.4, sw, (b + op[1]) / 2, 5.5, -2.3, 0.02)); ad(g, box(op[1] - op[0], 11 - op[2], 0.4, sw, (op[0] + op[1]) / 2, (11 + op[2]) / 2, -2.3, 0.02));
      for (const x of op.slice(0, 2)) ad(g, box(0.16, op[2], 0.5, '#8a8e96', x, op[2] / 2, -2.3, 0.006)); ad(g, box(op[1] - op[0] + 0.16, 0.16, 0.5, '#8a8e96', (op[0] + op[1]) / 2, op[2], -2.3, 0.006)); } ad(g, box(0.4, 11, 14, sw, x0 - 6.5, 5.5, -9.2, 0.02)); ad(g, box(0.4, 11, 14, sw, x0 + 6.5, 5.5, -9.2, 0.02));
      ad(g, box(13.2, 0.6, 14.4, '#c8bca4', x0, 11.1, -9.2, 0.01)); const n = plane(2.4, 3.0, signMat(tex(256, 320, (c, W, H) => { chLetter(c, num, W / 2, H / 2, W * 0.9, H * 0.9, '#2a3a5a', 0); })), x0 - 4.2, 7.5, -2.08); g.add(n); };
    stage(-6.6, '5'); stage(7.0, '6', [5.0, 9.0, 6.4]); ad(g, box(0.6, 11, 0.6, '#c8bca4', 0.2, 5.5, -2.3, 0.01));
    ad(g, box(13.2, 0.2, 14.0, '#3a3a40', 7.0, 0.0, -9.2, 0)); ad(g, box(13.2, 0.2, 14.0, '#3a3a40', -6.6, 0.0, -9.2, 0));
    // door A (your stage): a closed rolling door and a personnel door with the slate hanging on it, a red lamp over it
    ad(g, box(5.2, 6.2, 0.2, '#8a8e96', -6.6, 3.1, -2.05, 0.012)); for (let i = 0; i < 12; i++) ad(g, box(5.1, 0.04, 0.22, '#6a6e76', -6.6, 0.3 + i * 0.5, -2.04, 0));
    ad(g, box(1.1, 2.2, 0.12, '#5a6a8a', -1.3, 1.1, -2.05, 0.008)); ad(g, ball(0.05, '#d8d8d8', -0.9, 1.1, -1.97, 0.003, 8));
    LO.redA = mesh(new THREE.SphereGeometry(0.18, 16, 12), glowMat('#ff3a2a'), { cast: false }); LO.redA.position.set(-1.3, 2.6, -1.95); g.add(LO.redA); ad(g, box(0.5, 0.2, 0.2, '#2a2a30', -1.3, 2.42, -2.05, 0.004));
    LO.redB = mesh(new THREE.SphereGeometry(0.18, 16, 12), glowMat('#5a1a14'), { cast: false }); LO.redB.position.set(4.4, 2.6, -1.95); g.add(LO.redB); ad(g, box(0.5, 0.2, 0.2, '#2a2a30', 4.4, 2.42, -2.05, 0.004));
    // door B (the screen-test stage): the opening, the door slid aside
    ad(g, box(4.2, 6.5, 0.2, '#8a8e96', 11.2, 3.25, -1.95, 0.012)); for (let i = 0; i < 13; i++) ad(g, box(4.1, 0.04, 0.22, '#6a6e76', 11.2, 0.3 + i * 0.5, -1.94, 0)); ad(g, tube(V(4.4, 6.7, -1.9), V(13.4, 6.7, -1.9), 0.05, '#5a5e66', 0.004, 8));
    // white blocks over the openings, the wall pieces either side of door B
    LO.signB = new THREE.Group(); g.add(LO.signB);
    // palms, a fence and the hills
    for (const [x, z, h, s] of [[-14, -1.2, 9, 5], [2.0, -1.2, 8.5, 6], [16, -1.0, 9.5, 7], [-22, 4.6, 8, 8], [8, 5.5, 9, 9]]) { const p = ad(g, palmT(h, s)); p.position.set(x, 0, z); }
    for (let i = 0; i < 9; i++) { const h = mesh(new THREE.SphereGeometry(1, 20, 12), toonMat(['#9aa890', '#8a9a84', '#a8b098'][i % 3]), { cast: false }); h.scale.set(30 + 20 * hash(i, 1), 10 + 10 * hash(i, 2), 20); h.position.set(-90 + i * 24, -3, -70 - 10 * hash(i, 3)); g.add(h); }
    for (let i = 0; i < 8; i++) { const b = ad(g, box(8, 6, 6, ['#e8dcc4', '#d8ccb4', '#e0d4bc'][i % 3], -30 + i * 9, 3, 12, 0.012)); b.visible = true; }
    // the golf cart (white, a canopy)
    LO.cart = new THREE.Group(); g.add(LO.cart); LO.cart.add(rbox(2.2, 0.5, 1.15, 0.12, '#f4f4f0', 0, 0.55, 0, 0.01)); LO.cart.add(rbox(0.6, 0.5, 1.1, 0.1, '#2a2a30', -0.3, 0.95, 0, 0.008));
    for (const x of [-0.9, 0.8]) for (const z of [-0.5, 0.5]) LO.cart.add(cylM(0.025, 0.025, 1.2, '#c8c8c8', x, 1.4, z, 0.003, 6)); LO.cart.add(rbox(2.0, 0.08, 1.2, 0.03, '#f4f4f0', 0, 2.0, 0, 0.008));
    for (const [x, z] of [[-0.75, 0.55], [0.75, 0.55], [-0.75, -0.55], [0.75, -0.55]]) { const w = cylM(0.24, 0.24, 0.16, '#1a1a1e', x, 0.24, z, 0.005, 14); w.rotation.x = PI / 2; LO.cart.add(w); }
    // a lamp cart (end5): a trolley with two fresnels on a bar, coiled cables and a sandbag (its handle at local x +0.5)
    LO.lcart = new THREE.Group(); g.add(LO.lcart); LO.lcart.visible = false; LO.lcart.add(rbox(1.1, 0.1, 0.6, 0.02, '#3a3e46', 0, 0.32, 0, 0.006)); LO.lcart.add(rbox(1.0, 0.06, 0.5, 0.02, '#2a2a30', 0, 0.08, 0, 0.004));
    for (const x of [-0.45, 0.45]) for (const z of [-0.24, 0.24]) { LO.lcart.add(cylM(0.015, 0.015, 0.26, '#8a9098', x, 0.2, z, 0.002, 6)); const wl = cylM(0.06, 0.06, 0.04, '#111', x, 0.06, z, 0.003, 10); wl.rotation.x = PI / 2; LO.lcart.add(wl); }
    for (const z of [-0.2, 0.2]) LO.lcart.add(cylM(0.02, 0.02, 1.1, '#8a9098', -0.35, 0.9, z, 0.002, 6)); LO.lcart.add(tube(V(-0.35, 1.42, -0.26), V(-0.35, 1.42, 0.26), 0.022, '#8a9098', 0.002, 6));
    for (const z of [-0.16, 0.16]) { const hd = cylM(0.13, 0.13, 0.24, '#2a2a30', -0.35, 1.58, z, 0.006, 16); hd.rotation.z = PI / 2; LO.lcart.add(hd); const ln = mesh(new THREE.CircleGeometry(0.11, 16), glowMat('#fff2d8'), { cast: false }); ln.position.set(-0.23, 1.58, z); ln.rotation.y = PI / 2; LO.lcart.add(ln); }
    LO.lcart.add(tube(V(0.5, 0.36, -0.26), V(0.5, 1.0, -0.26), 0.015, '#8a9098', 0.002, 6)); LO.lcart.add(tube(V(0.5, 0.36, 0.26), V(0.5, 1.0, 0.26), 0.015, '#8a9098', 0.002, 6)); LO.lcart.add(tube(V(0.5, 1.0, -0.26), V(0.5, 1.0, 0.26), 0.018, '#2a2a30', 0.002, 6));
    for (let i = 0; i < 2; i++) { const co = outline(mesh(new THREE.TorusGeometry(0.14, 0.035, 8, 18), toonMat(i ? '#e87a2a' : '#16161a')), 0.004); co.rotation.x = PI / 2; co.position.set(0.15 + 0.22 * i, 0.4, 0.05); LO.lcart.add(co); }
    LO.lcart.add(rbox(0.3, 0.12, 0.2, 0.05, '#c8a040', -0.05, 0.43, -0.15, 0.004));
    // ---- stage B inside: the screen-test set (2006), seen through the open door
    ad(g, box(12.6, 0.02, 13.6, '#3a3a40', 7.0, 0.11, -9.2, 0));
    const cyc = new THREE.Group(); cyc.position.set(7.4, 0.12, -13.0); g.add(cyc); { const geo = new THREE.PlaneGeometry(6, 5, 1, 12), pa = geo.attributes.position; for (let i = 0; i < pa.count; i++) { const y = pa.getY(i) + 2.5; const k = Math.max(0, 1 - y / 1.2); pa.setY(i, Math.max(0, y - 1.2) + 1.2 * (1 - Math.cos((1 - k) * PI / 2)) - 0.0); pa.setZ(i, 1.2 * (1 - Math.sin((1 - k) * PI / 2)) * (k > 0 ? 1 : 0)); } geo.computeVertexNormals(); cyc.add(mesh(geo, toonMat('#a8aab0', { side: THREE.DoubleSide }), { cast: false })); }
    LO.soft = new THREE.Group(); LO.soft.position.set(5.6, 0.12, -10.2); LO.soft.rotation.y = 2.18; g.add(LO.soft); LO.soft.add(cylM(0.03, 0.03, 2.2, '#2a2a30', 0, 1.1, 0, 0.003, 8)); const sb = rbox(1.0, 1.0, 0.5, 0.06, '#1a1a1e', 0, 2.3, 0, 0.008); LO.soft.add(sb); LO.soft.add(plane(0.9, 0.9, glowMat('#fff6e8'), 0, 2.3, 0.26)); LO.soft.lookAt(W3('lot', 7.4, 1.8, -11.6));
    LO.hd = new THREE.Group(); LO.hd.position.set(7.35, 0.12, -9.2); g.add(LO.hd); for (let i = 0; i < 3; i++) { const a = i / 3 * PI * 2; LO.hd.add(tube(V(0, 1.3, 0), V(Math.sin(a) * 0.45, 0, Math.cos(a) * 0.45), 0.02, '#2a2a30', 0.002, 6)); }
    LO.hd.add(rbox(0.22, 0.24, 0.42, 0.04, '#2a2a30', 0, 1.48, 0, 0.006)); const hl = cylM(0.06, 0.07, 0.22, '#16161a', 0, 1.48, -0.3, 0.004, 12); hl.rotation.x = PI / 2; LO.hd.add(hl); LO.hd.add(rbox(0.14, 0.1, 0.03, 0.01, '#16161a', 0.14, 1.6, 0.14, 0.003)); LO.hd.add(plane(0.12, 0.08, glowMat('#9ad8ff'), 0.14, 1.6, 0.158));
    LO.monD = dyn(320, 240); LO.mon = new THREE.Group(); LO.mon.position.set(7.95, 0.12, -7.95); LO.mon.rotation.y = -2.77; g.add(LO.mon); LO.mon.add(rbox(0.7, 0.8, 0.5, 0.03, '#5a5e66', 0, 0.4, 0, 0.006)); for (const [x, z] of [[-0.3, -0.2], [0.3, -0.2], [-0.3, 0.2], [0.3, 0.2]]) LO.mon.add(ball(0.05, '#111', x, 0.05, z, 0.002, 8));
    const mo = crt(0.56, LO.monD.tex); mo.position.set(0, 1.05, 0); LO.mon.add(mo); LO.monScr = mo;
    LO.chairs = []; for (const x of [6.2, 7.0, 7.8]) { const c = officeChair('#3a3a42'); c.position.set(x, 0.12, -6.7); c.rotation.y = PI; g.add(c); LO.chairs.push(c); }
    for (const [x, z] of [[9.6, -9.5], [4.6, -7.5]]) { const f = ad(g, fresnel({ h: 2.3 })); f.position.set(x, 0.12, z); f.userData.head.lookAt(W3('lot', 7.4, 1.6, -11.4)); }
    LO.warm = new THREE.PointLight('#ffc890', 0, 14, 1.2); LO.warm.position.set(7.2, 3.0, -8.5); g.add(LO.warm);
    LO.warm2 = new THREE.PointLight('#ffd8a8', 0, 9, 1.4); LO.warm2.position.set(8.3, 2.2, -10.4); g.add(LO.warm2);
    // the sign over the neighbour's door (end5): channel lettering, an arrow down into the stage
    LO.sign = plane(4.6, 1.3, signMat(tex(720, 200, (c, W, H) => { c.fillStyle = '#ffb43a'; c.strokeStyle = '#111'; c.lineWidth = 12; c.beginPath(); c.roundRect(8, 8, W - 16, H - 16, 36); c.fill(); c.stroke(); chLetter(c, 'AQUÍ AL LADO:', W / 2, H * 0.32, W * 0.86, H * 0.3, '#111', 0); chLetter(c, 'TU PRUEBA DE CÁMARA', W / 2, H * 0.68, W * 0.9, H * 0.3, '#c8222a', 0); }), { depthTest: true }), 7.0, 3.65, -1.9); LO.sign.scale.setScalar(0.5); LO.signG = new THREE.Group(); g.add(LO.signG); LO.signG.add(LO.sign); ad(LO.signG, box(2.25, 0.6, 0.03, '#2a2a30', 7.0, 3.65, -1.93, 0.004)); for (const x of [6.1, 7.9]) ad(LO.signG, cylM(0.012, 0.012, 2.6, '#2a2a30', x, 5.2, -1.9, 0.002, 6));
  }

  // ================================================================ 5. the screening room (2007): a big tube monitor and two plasmas, the edit desk with a
  // colour-keyed keyboard, reels, the light table with the film strip and the scissors
  const VI = {};
  { const g = G.view;
    ad(g, flat(14, 14, toonMat('#ffffff', { map: rtex(64, 64, concreteDraw('#2a2a34', 15), 8, 8) }), 0, 0.001, 0));
    const wl = toonMat('#2e2c36'); ad(g, box(10, 3.4, 0.2, wl, 0, 1.7, -2.4, 0)); ad(g, box(0.2, 3.4, 8, wl, -3.4, 1.7, 0.5, 0)); ad(g, box(0.2, 3.4, 8, wl, 3.4, 1.7, 0.5, 0));
    for (let i = 0; i < 6; i++) ad(g, box(0.6, 0.6, 0.12, '#3a3846', -2.8 + i * 1.1, 2.6, -2.28, 0.004));
    ad(g, rbox(3.2, 0.08, 1.0, 0.02, '#4a3a30', 0, 0.78, -1.3, 0.008)); for (const x of [-1.5, 1.5]) ad(g, box(0.08, 0.76, 0.9, '#2a2420', x, 0.38, -1.3, 0.004));
    VI.bigD = dyn(400, 300); VI.big = crt(1.0, VI.bigD.tex, { col: '#2a2a30' }); VI.big.position.set(0, 1.32, -1.55); g.add(VI.big);
    VI.p1 = dyn(256, 144); VI.p2 = dyn(256, 144); const pl1 = flatScreen(0.8, VI.p1.tex, { stand: false }); pl1.position.set(-1.05, 1.5, -1.7); pl1.rotation.y = 0.3; g.add(pl1); const pl2 = flatScreen(0.8, VI.p2.tex, { stand: false }); pl2.position.set(1.05, 1.5, -1.7); pl2.rotation.y = -0.3; g.add(pl2);
    for (const x of [-1.05, 1.05]) ad(g, box(0.06, 0.7, 0.06, '#2a2a30', x, 1.05, -1.75, 0.003));
    ad(g, rbox(0.7, 0.04, 0.24, 0.01, '#2a2a30', 0, 0.84, -0.98, 0.004)); for (let i = 0; i < 24; i++) ad(g, box(0.045, 0.02, 0.045, ['#e8323a', '#3a9ad8', '#2aa84a', '#ffd43b', '#e8e8e8', '#8a4ad8'][i % 6], -0.28 + (i % 12) * 0.051, 0.865, -1.03 + Math.floor(i / 12) * 0.07, 0.002));
    for (let i = 0; i < 3; i++) { const r = cylM(0.22, 0.22, 0.05, '#3a3e46', 1.2, 0.85 + i * 0.055, -1.2, 0.005, 28); g.add(r); }
    // the light table (glowing top), the film strip of the press conference, the page of the script
    ad(g, box(1.0, 0.76, 1.7, '#3a3a42', -2.3, 0.38, -0.6, 0.008)); VI.lt = ad(g, plane(0.9, 1.6, glowMat('#9aa2b2'), -2.3, 0.765, -0.6)); VI.lt.rotation.x = -PI / 2;
    VI.stripD = dyn(220, 1600); VI.strip = plane(0.21, 1.5, toonMat('#ffffff', { map: VI.stripD.tex, transparent: true, emissive: '#5a5a5a' }), -2.4, 0.772, -0.6); VI.strip.rotation.set(-PI / 2, 0, 0); g.add(VI.strip);
    VI.page = plane(0.32, 0.42, toonMat('#ffffff', { map: tex(256, 340, (c, W, H) => { c.fillStyle = '#fbfaf4'; c.fillRect(0, 0, W, H); c.fillStyle = '#2a2a2a'; c.font = `700 15px ${MONO}`; c.textAlign = 'left';
      const L = ['INT. RUEDA DE PRENSA', '', 'Lee las tarjetas.', '', '          ÉL', '   Yo no soy... el de', '   la armadura. Es mi', '   guardaespaldas.', '', 'Sonríe. Fin.']; L.forEach((s, i) => c.fillText(s, 16, 30 + i * 26));
      c.strokeStyle = '#c8222a'; c.lineWidth = 5; for (const y of [166, 192, 218]) { c.beginPath(); c.moveTo(40, y - 4); c.lineTo(230, y - 6); c.stroke(); } c.fillStyle = '#c8222a'; c.font = `900 26px ${CH}`; c.save(); c.translate(150, 300); c.rotate(-0.1); c.fillText('¿?', 0, 0); c.restore(); }) }), -2.04, 0.775, -0.25); VI.page.rotation.set(-PI / 2, 0, 0.18); g.add(VI.page);
    VI.chair = officeChair('#1e1e24'); VI.chair.position.set(0.15, 0, 0.6); VI.chair.rotation.y = PI + 0.3; g.add(VI.chair);
    // the right-hand wall: a lit poster box (our own film, a reel and a beam) over a rack of film cans
    { const pb = rbox(1.0, 1.36, 0.08, 0.02, '#2a2a30', 3.27, 1.55, -0.3, 0.006); pb.rotation.y = -PI / 2; g.add(pb);
      const pt = tex(256, 350, (c, W, H) => { const gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#2a4a7a'); gr.addColorStop(1, '#e8a040'); c.fillStyle = gr; c.fillRect(0, 0, W, H);
        c.fillStyle = 'rgba(255,250,220,0.25)'; c.beginPath(); c.moveTo(W * 0.5, H * 0.18); c.lineTo(0, H); c.lineTo(W, H); c.closePath(); c.fill(); c.lineWidth = 10; c.strokeStyle = '#111'; c.fillStyle = '#3a3e46';
        c.beginPath(); c.arc(W * 0.5, H * 0.36, W * 0.22, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#111'; for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2; c.beginPath(); c.arc(W * 0.5 + Math.cos(a) * W * 0.12, H * 0.36 + Math.sin(a) * W * 0.12, W * 0.04, 0, 7); c.fill(); }
        chLetter(c, 'SALA 2', W / 2, H * 0.72, W * 0.8, H * 0.12, '#ffffff', 0.16); chLetter(c, 'PROYECCIONES', W / 2, H * 0.84, W * 0.86, H * 0.07, '#ffd43b', 0.16); });
      const pp = plane(0.9, 1.26, glowMat('#c8c8c8', { map: pt }), 3.22, 1.55, -0.3); pp.rotation.y = -PI / 2; g.add(pp);
      ad(g, rbox(0.5, 1.1, 0.9, 0.02, '#3a3846', 3.05, 0.55, 0.75, 0.008)); for (const y of [0.3, 0.62, 0.94]) { ad(g, box(0.48, 0.03, 0.86, '#2a2830', 2.98, y - 0.12, 0.75, 0.002)); for (let k = 0; k < 4; k++) { const cn = cylM(0.14, 0.14, 0.05, ['#8a9098', '#c8a040', '#5a5e66'][(k + Math.round(y * 10)) % 3], 2.92, y, 0.45 + k * 0.2, 0.003, 18); cn.rotation.x = PI / 2; g.add(cn); } }
      const sc = mesh(new THREE.CircleGeometry(0.09, 16), glowMat('#ffd8a0'), { cast: false }); sc.position.set(3.28, 2.35, 0.75); sc.rotation.y = -PI / 2; g.add(sc); ad(g, box(0.06, 0.12, 0.22, '#2a2a30', 3.3, 2.35, 0.75, 0.003)); }
    VI.lamp = K.lamp(g, { kind: 'desk', x: -1.3, y: 0.82, z: -1.55, light: { intensity: 1.2, distance: 3.5 }, color: '#ffd8a0' });
    VI.glow = K.screenLight(g, [0, 1.35, -1.1], { color: '#cfe0ff', intensity: 0.7, distance: 4, flicker: 0.08, hz: 6 });
  }
  // the film strip: frames of the press take, sprocket holes; o.cut: the frame that the scissors hover over (index)
  const stripDraw = (c, W, H) => { c.fillStyle = 'rgba(30,24,20,0.92)'; c.fillRect(0, 0, W, H); c.fillStyle = 'rgba(250,248,240,0.95)'; for (let y = 10; y < H; y += 28) { c.fillRect(8, y, 18, 14); c.fillRect(W - 26, y, 18, 14); }
    const n = 7, fh = H / n; for (let i = 0; i < n; i++) { const x0 = 34, y0 = i * fh + 8, w = W - 68, h = fh - 16; c.save(); c.beginPath(); c.rect(x0, y0, w, h); c.clip(); c.translate(x0, y0);
      const g2 = c.createLinearGradient(0, 0, 0, h); g2.addColorStop(0, '#6a8ab0'); g2.addColorStop(1, '#2a3a52'); c.fillStyle = g2; c.fillRect(0, 0, w, h);
      actorArt(c, w * 0.5, h * 0.4, w * 0.2, { lectern: true, talk: i >= 3 ? 0.7 : 0.2, grin: i === 4 ? 1 : 0, look: i < 3 ? 0.6 : 0 }); if (i === 4) { c.strokeStyle = '#ffd43b'; c.lineWidth = 8; c.strokeRect(4, 4, w - 8, h - 8); } c.restore(); } };

  // ================================================================ 6. the premiere (2008): a packed hall seen from above, red seats, the white light of the
  // screen from off frame, everybody on their feet clapping, popcorn in the air
  const CI = { n: 0 };
  { const g = G.cine;
    ad(g, flat(30, 30, toonMat('#ffffff', { map: rtex(64, 64, concreteDraw('#3a1e24', 17), 10, 10) }), 0, 0.001, 0));
    const rows = 9, per = 14; CI.n = rows * per; CI.rows = rows; CI.per = per;
    CI.seat = inst(g, new RoundedBoxGeometry(0.52, 0.5, 0.5, 2, 0.08), '#b8222a', CI.n, 0.006);
    CI.body = inst(g, new THREE.CapsuleGeometry(0.2, 0.32, 4, 10), (i) => ['#2a2a34', '#5a3a7a', '#2a5a8a', '#8a2a3a', '#e8e0d0', '#3a6a4a', '#c8a050', '#1a1a1e'][Math.floor(hash(i, 1) * 8)], CI.n, 0.008);
    CI.head = inst(g, new THREE.SphereGeometry(0.21, 16, 12), (i) => ['#f0d2b4', '#9a6844', '#f6dcc4', '#e2b48c', '#f4dcc8'][Math.floor(hash(i, 2) * 5)], CI.n, 0.008);
    CI.hair = inst(g, new THREE.SphereGeometry(0.22, 16, 8, 0, PI * 2, 0, 1.3), (i) => ['#2a1a10', '#16120e', '#c8903a', '#6a3a1e', '#9a9aa0', '#d8b060'][Math.floor(hash(i, 3) * 6)], CI.n, 0.006);
    CI.armR = inst(g, new THREE.CapsuleGeometry(0.05, 0.4, 3, 6), (i) => ['#2a2a34', '#5a3a7a', '#2a5a8a', '#8a2a3a', '#e8e0d0', '#3a6a4a', '#c8a050', '#1a1a1e'][Math.floor(hash(i, 1) * 8)], CI.n, 0.005);
    CI.armL = inst(g, new THREE.CapsuleGeometry(0.05, 0.4, 3, 6), (i) => ['#2a2a34', '#5a3a7a', '#2a5a8a', '#8a2a3a', '#e8e0d0', '#3a6a4a', '#c8a050', '#1a1a1e'][Math.floor(hash(i, 1) * 8)], CI.n, 0.005);
    CI.pos = []; for (let r = 0; r < rows; r++) for (let i = 0; i < per; i++) { const x = (i - (per - 1) / 2) * 0.62 + (i >= per / 2 ? 0.7 : -0.7) * 0.5, z = r * 0.95, y = r * 0.32; CI.pos.push([x, y, z]); setI(CI.seat, CI.pos.length - 1, x, y + 0.25, z + 0.28); }
    for (let r = 0; r < rows; r++) ad(g, box(per * 0.62 + 1.4, 0.32 * r + 0.01, 0.95, '#2a1418', 0, 0.16 * r, r * 0.95, 0.004)).visible = r > 0;
    ad(g, flat(0.9, rows * 0.95, '#6a1a2a', 0, 0.02, rows * 0.95 / 2 - 0.4));
    CI.seat.instanceMatrix.needsUpdate = true;
    ad(g, box(16, 0.5, 0.4, '#2a1418', 0, 0.25, -1.0, 0.006));
    CI.glow = K.screenLight(g, [0, 4, -6], { color: '#e8f0ff', intensity: 6, distance: 30, flicker: 0.15, hz: 4 });
  }
  const cineAt = (t, cheer) => { for (let i = 0; i < CI.n; i++) { const [x, y, z] = CI.pos[i], ph = hash(i, 5) * 6, up = cheer * (0.85 + 0.15 * Math.sin(t * 9 + ph)), cl = 0.5 + 0.5 * Math.sin(t * 16 + ph * 3), bob = 0.04 * Math.abs(Math.sin(t * 8 + ph));
      const by = y + 0.62 + 0.3 * up + bob; setI(CI.body, i, x, by, z, 0.15 * (1 - up), 0, 0); setI(CI.head, i, x, by + 0.52, z - 0.02); setI(CI.hair, i, x, by + 0.55, z + 0.02, -0.3, 0, 0);
      const ay = by + 0.18 + 0.35 * up, sp = lerp(0.3, 0.08 + 0.1 * cl, up); setI(CI.armR, i, x - sp, ay, z - 0.12 * up, -2.6 * up - 0.2, 0, -0.25 * (1 - up) - 0.3 * up * (1 - cl)); setI(CI.armL, i, x + sp, ay, z - 0.12 * up, -2.6 * up - 0.2, 0, 0.25 * (1 - up) + 0.3 * up * (1 - cl)); }
    for (const m of [CI.body, CI.head, CI.hair, CI.armR, CI.armL]) m.instanceMatrix.needsUpdate = true; };

  // ================================================================ 7. the universe: a dark endless corridor of poster frames that light up one after the
  // other, each with one of our heroes
  const HA = { frames: [] };
  { const g = G.hall;
    ad(g, flat(8, 90, toonMat('#24242e', { emissive: '#08080c' }), 0, 0.001, -40)); ad(g, flat(8, 90, '#22222e', 0, 4.6, -40)).rotation.x = PI / 2;
    for (const s of [-1, 1]) ad(g, box(0.2, 4.6, 90, '#3a3a52', s * 1.85, 2.3, -40, 0));
    const posterT = HEROES.map((_, k) => tex(256, 384, (c, W, H) => { const gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, ['#1a2a5a', '#3a1a4a', '#0a3a3a', '#4a1a1a'][k % 4]); gr.addColorStop(1, '#0a0a12'); c.fillStyle = gr; c.fillRect(0, 0, W, H);
      c.fillStyle = 'rgba(255,255,255,0.8)'; for (let i = 0; i < 30; i++) { c.beginPath(); c.arc(hash(i + k * 40, 1) * W, hash(i + k * 40, 2) * H * 0.6, 1.5 + 2 * hash(i, 3), 0, 7); c.fill(); }
      heroArt(c, W / 2, H * 0.46, W * 0.2, k, {}); c.fillStyle = 'rgba(0,0,0,0.5)'; c.fillRect(0, H * 0.84, W, H * 0.16); chLetter(c, COVERS[k], W / 2, H * 0.92, W * 0.86, H * 0.09, '#ffd43b', 0.14); }));
    for (let i = 0; i < 30; i++) { const s = i % 2 ? 1 : -1, z = 1 - Math.floor(i / 2) * 2.6 - (s > 0 ? 1.3 : 0), fr = new THREE.Group(); fr.position.set(s * 1.6, 2.15, z); fr.rotation.y = -s * PI / 2 + s * 0.45; g.add(fr);
      fr.add(rbox(1.5, 2.2, 0.1, 0.02, '#2a2a34', 0, 0, -0.03, 0.008)); const m = new THREE.MeshBasicMaterial({ map: posterT[(i * 3) % 8], toneMapped: false, color: '#202024' }); const p = mesh(new THREE.PlaneGeometry(1.3, 1.95), m, { cast: false }); p.position.z = 0.03; fr.add(p);
      const rim = new THREE.MeshBasicMaterial({ color: '#2a2418', toneMapped: false }); for (const [w, h, x, y] of [[1.5, 0.05, 0, 1.08], [1.5, 0.05, 0, -1.08], [0.05, 2.2, 0.73, 0], [0.05, 2.2, -0.73, 0]]) { const b = mesh(new THREE.BoxGeometry(w, h, 0.04), rim, { cast: false }); b.position.set(x, y, 0.04); fr.add(b); }
      const pool = mesh(new THREE.PlaneGeometry(1.6, 1.4), new THREE.MeshBasicMaterial({ map: TEX.glow, color: '#000000', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }), { cast: false }); pool.rotation.x = -PI / 2; pool.position.set(s * 0.95, 0.005, z); g.add(pool);
      HA.frames.push({ m, rim, pool, z, s }); }
  }

  // ================================================================ 8. the green-screen stage (2018): a green cyclorama, prop rubble and dust, a camera
  // crane, LED panels, two fans; for the orbit: the 2008 press wall and the stage floor of the eleven years before
  const CR = {};
  { const g = G.chroma;
    ad(g, flat(40, 40, toonMat('#ffffff', { map: rtex(128, 128, concreteDraw('#4a4a52', 19), 10, 10) }), 0, 0.001, 0));
    const gr = toonMat('#3ab84a', { emissive: '#0e3a14' }); CR.green = new THREE.Group(); g.add(CR.green); ad(CR.green, box(18, 8, 0.2, gr, 0, 4, -6.5, 0)); ad(CR.green, box(0.2, 8, 16, gr, -8, 4, 0, 0)); ad(CR.green, box(0.2, 8, 16, gr, 8, 4, 0, 0)); ad(g, box(18, 8, 0.2, '#26262e', 0, 4, 8, 0));
    CR.dark = new THREE.Group(); g.add(CR.dark); const dw = toonMat('#22222a'); ad(CR.dark, box(17, 8, 0.2, dw, 0, 4, -6.3, 0)); ad(CR.dark, box(0.2, 8, 15, dw, -7.8, 4, 0, 0)); ad(CR.dark, box(0.2, 8, 15, dw, 7.8, 4, 0, 0)); for (let i = 0; i < 5; i++) ad(CR.dark, box(1.2, 2.4, 0.4, '#33333c', -6 + i * 3, 1.2, -6.0, 0.01));
    for (let i = 0; i < 12; i++) { const m = ad(CR.green, box(0.18, 0.18, 0.02, '#f4f4f0', -6 + (i % 4) * 4, 1.5 + Math.floor(i / 4) * 2.2, -6.38, 0)); m.rotation.z = PI / 4; }
    CR.rubble = new THREE.Group(); g.add(CR.rubble); ad(CR.rubble, flat(16, 14, toonMat('#ffffff', { map: rtex(128, 128, concreteDraw('#7a6e60', 21), 6, 6) }), 0, 0.006, -0.5));
    for (let i = 0; i < 46; i++) { const r = 0.12 + 0.4 * hash(i, 1), x = (hash(i, 2) - 0.5) * 13, z = -5.5 + hash(i, 3) * 10; if (Math.hypot(x, z) < 1.6) continue; const m = outline(mesh(new THREE.DodecahedronGeometry(r, 0), toonMat(['#8a7e70', '#6a6058', '#a89a88', '#5a5048'][i % 4])), 0.008); m.position.set(x, r * 0.5, z); m.rotation.set(hash(i, 4) * 3, hash(i, 5) * 3, 0); m.scale.y = 0.6; CR.rubble.add(m); }
    for (let i = 0; i < 8; i++) { const s = rbox(1.2 + hash(i, 6), 0.18, 0.8, 0.03, '#9a9088', (hash(i, 7) - 0.5) * 11, 0.15, -4.5 + hash(i, 8) * 8, 0.008); s.rotation.set(0.2 * hash(i, 9), hash(i, 10) * 3, 0.25 * (hash(i, 11) - 0.5)); if (Math.hypot(s.position.x, s.position.z) > 1.8) CR.rubble.add(s); }
    for (let i = 0; i < 10; i++) { const a = V((hash(i, 12) - 0.5) * 10, 0.1, -4 + hash(i, 13) * 7); if (a.length() < 2) continue; CR.rubble.add(tube(a, a.clone().add(V(0.3 * (hash(i, 14) - 0.5), 0.6 + 0.4 * hash(i, 15), 0.2)), 0.02, '#6a3a22', 0.002, 5)); }
    // the 2008 dressing that the orbit leaves behind: the press wall and a carpet
    CR.old = new THREE.Group(); g.add(CR.old); CR.old.add(rbox(4.4, 3.5, 0.14, 0.03, '#26364e', 0, 1.75, -3.4, 0.012)); CR.old.add(plane(4.2, 3.3, toonMat('#ffffff', { map: tex(512, 440, pressWallDraw) }), 0, 1.75, -3.32)); CR.old.add(flat(5.2, 5.2, '#3c4a66', 0, 0.012, -0.6));
    for (const [x, z] of [[-3.0, -1.5], [3.0, -0.8], [-2.6, 2.2]]) { const f = ad(CR.old, fresnel({ h: 2.5 })); f.position.set(x, 0, z); f.userData.head.lookAt(W3('chroma', 0, 1.6, 0)); }
    // the crane, LED panels on stands, two big fans
    CR.crane = new THREE.Group(); CR.crane.position.set(3.6, 0, 3.2); g.add(CR.crane); CR.crane.add(rbox(1.2, 0.4, 1.6, 0.06, '#2a2a30', 0, 0.3, 0, 0.008)); CR.crane.add(cylM(0.12, 0.14, 1.4, '#3a3e46', 0, 1.2, 0, 0.006, 12));
    CR.arm = new THREE.Group(); CR.arm.position.y = 1.9; CR.crane.add(CR.arm); const armM = rbox(0.18, 0.18, 4.4, 0.04, '#5a5e66', 0, 0, -1.4, 0.006); CR.arm.add(armM); CR.arm.add(rbox(0.5, 0.5, 0.5, 0.05, '#2a2a30', 0, 0, 1.0, 0.006));
    const hd = new THREE.Group(); hd.position.set(0, -0.2, -3.6); CR.arm.add(hd); hd.add(rbox(0.3, 0.28, 0.5, 0.04, '#1a1a1e', 0, 0, 0, 0.006)); const cl = cylM(0.08, 0.09, 0.22, '#111', 0, 0, -0.34, 0.004, 12); cl.rotation.x = PI / 2; hd.add(cl); CR.arm.rotation.set(0.15, -0.5, 0);
    for (const [x, z] of [[-4.5, 1.5], [4.5, -2.5], [-3.5, -4.0]]) { const p = new THREE.Group(); p.position.set(x, 0, z); g.add(p); p.add(cylM(0.03, 0.03, 2.4, '#2a2a30', 0, 1.2, 0, 0.003, 8)); p.add(rbox(1.0, 0.6, 0.08, 0.02, '#2a2a30', 0, 2.6, 0, 0.006)); p.add(plane(0.9, 0.5, glowMat('#f4f8ff'), 0, 2.6, 0.045)); p.lookAt(W3('chroma', 0, 1.5, 0)); }
    CR.fans = []; for (const [x, z] of [[-3.0, 3.0], [2.6, -4.6]]) { const f = new THREE.Group(); f.position.set(x, 0, z); g.add(f); f.add(box(0.9, 0.08, 0.6, '#3a3e46', 0, 0.1, 0, 0.004)); f.add(cylM(0.05, 0.05, 1.0, '#3a3e46', 0, 0.6, 0, 0.003, 8)); const cage = outline(mesh(new THREE.TorusGeometry(0.55, 0.03, 6, 30), toonMat('#3a3e46')), 0.004); cage.position.y = 1.3; f.add(cage);
      const bl = new THREE.Group(); bl.position.y = 1.3; f.add(bl); for (let k = 0; k < 4; k++) { const b = rbox(0.18, 0.48, 0.02, 0.03, '#8a8e96', 0, 0.26, 0, 0.003); const pv = new THREE.Group(); pv.rotation.z = k * PI / 2; pv.add(b); bl.add(pv); } f.lookAt(W3('chroma', 0, 0, 0)); CR.fans.push(bl); }
    CR.dust = K.dust(g, { center: [0, 1.6, 0], size: [8, 3, 8], n: 260, color: '#f4e8d0', scale: 0.04, bright: 1.6, speed: 0.1 });
  }

  // ================================================================ 9. the cutting room (2019): two big flat monitors (viewer + timeline), a small monitor,
  // a desk lamp, blue light and a warm lamp, the editor's chair
  const ED = {};
  { const g = G.edit;
    ad(g, flat(14, 14, toonMat('#ffffff', { map: rtex(64, 64, concreteDraw('#2a2e3a', 23), 8, 8) }), 0, 0.001, 0));
    const wl = toonMat('#2a2e3a'); ad(g, box(10, 3.4, 0.2, wl, 0, 1.7, -2.2, 0)); ad(g, box(0.2, 3.4, 8, wl, -3.2, 1.7, 0.5, 0)); ad(g, box(0.2, 3.4, 8, wl, 3.2, 1.7, 0.5, 0));
    for (let i = 0; i < 5; i++) ad(g, box(0.5, 0.8, 0.1, ['#4a3a5a', '#3a4a5a', '#5a3a3a', '#3a5a4a', '#4a4a3a'][i], -2.4 + i * 0.6, 2.1, -2.08, 0.004));
    ad(g, rbox(2.8, 0.07, 0.95, 0.02, '#3a3430', 0, 0.76, -0.9, 0.008)); for (const x of [-1.3, 1.3]) ad(g, box(0.08, 0.74, 0.85, '#1e1e22', x, 0.37, -0.9, 0.004));
    ED.vD = dyn(640, 400); ED.v = flatScreen(1.25, ED.vD.tex, { ar: 0.62 }); ED.v.position.set(-0.05, 1.56, -1.15); g.add(ED.v);
    ED.sD = dyn(320, 240); ED.s = flatScreen(0.56, ED.sD.tex, { ar: 0.75 }); ED.s.position.set(-0.68, 1.28, 0.55); ED.s.rotation.y = 1.75; g.add(ED.s); ad(g, rbox(0.6, 0.06, 0.5, 0.02, '#3a3430', -0.68, 0.76, 0.55, 0.006)); ad(g, box(0.06, 0.73, 0.06, '#1e1e22', -0.68, 0.37, 0.55, 0.003)); ad(g, rbox(0.4, 0.04, 0.3, 0.01, '#2a2a30', -0.68, 0.02, 0.55, 0.004));
    ad(g, rbox(0.6, 0.03, 0.2, 0.01, '#1a1a1e', -0.1, 0.81, -0.62, 0.003)); ad(g, rbox(0.07, 0.03, 0.11, 0.02, '#1a1a1e', 0.4, 0.81, -0.6, 0.003));
    ED.lamp = K.lamp(g, { kind: 'desk', x: -1.15, y: 0.8, z: -1.2, light: { intensity: 1.2, distance: 4 }, color: '#ffc880', shade: '#2a2a30' });
    ED.glow = K.screenLight(g, [0, 1.5, -0.75], { color: '#a8c8ff', intensity: 0.7, distance: 4, flicker: 0.05, hz: 3 });
    ED.chair = officeChair('#2a2a30'); ED.chair.position.set(0.0, 0, 0.35); ED.chair.rotation.y = PI; g.add(ED.chair);
    ad(g, rbox(0.5, 0.6, 0.5, 0.04, '#2a2a30', -1.9, 0.3, -1.2, 0.006)); for (let i = 0; i < 4; i++) ad(g, rbox(0.3, 0.04, 0.22, 0.01, ['#e8323a', '#3a9ad8', '#2aa84a', '#ffd43b'][i], -1.9, 0.62 + i * 0.045, -1.2, 0.003));
  }
  // the timeline: video tracks with clips, the actor's dialogue track empty under his clip; o.fill (0..1): the line drops in
  const timelineDraw = (c, W, H, y0, o = {}) => { c.fillStyle = '#1a1c24'; c.fillRect(0, y0, W, H - y0); const tracks = [['V1', '#3a6ad8'], ['V2', '#5a4ad8'], ['A1', '#2aa84a'], ['A2', '#2aa84a'], ['MÚS', '#c8a040']]; const th = (H - y0 - 20) / tracks.length;
    tracks.forEach(([n, col], i) => { const y = y0 + 10 + i * th; c.fillStyle = '#2a2c36'; c.fillRect(0, y, W, th - 4); c.fillStyle = '#8a8e9a'; c.font = `700 ${th * 0.42}px ${CH}`; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(n, 8, y + th / 2);
      for (let k = 0; k < 5; k++) { const x0 = 60 + k * (W - 60) / 5 + 4, w = (W - 60) / 5 - 8; if (i === 2 && k === 2) { c.strokeStyle = '#e8e8e8'; c.setLineDash([8, 6]); c.lineWidth = 3; c.strokeRect(x0, y + 3, w, th - 10); c.setLineDash([]);
          if (o.fill > 0) { c.fillStyle = col; c.globalAlpha = o.fill; c.fillRect(x0, y + 3, w, th - 10); c.globalAlpha = 1; chLetter(c, '«Y YO SOY...»', x0 + w / 2, y + th / 2 - 2, w * 0.9, th * 0.55, '#ffffff', 0); } continue; }
        if (i >= 2 && hash(k + i, 3) < 0.25) continue; c.fillStyle = col; c.fillRect(x0, y + 3, w, th - 10); c.fillStyle = 'rgba(255,255,255,0.25)'; for (let q = 0; q < 6; q++) c.fillRect(x0 + q * w / 6, y + th * 0.3 + (i >= 2 ? th * 0.2 * Math.sin(q * 2 + k) : 0), w / 8, 3); } });
    const px = 60 + 2.5 * (W - 60) / 5; c.fillStyle = '#e8323a'; c.fillRect(px, y0, 3, H - y0); };
//@@SETS@@
  // ================================================================================================ shots
  const shots = {};
  let NOW = 0;   // this frame's time (set in frame(t))
  const cam = (fn, cuts = []) => Object.assign(fn, { meta: null, cutTimes: () => cuts });
  const L3 = (a, b, u) => V(lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u));
  // a camera move between two set-local framings: { pos, look, fov, roll } with an ease u
  const mv2 = (set, A, B, u) => ({ pos: W3(set, ...L3(A.pos, B.pos, u).toArray()), look: W3(set, ...L3(A.look, B.look, u).toArray()), fov: lerp(A.fov, B.fov, u), roll: lerp(A.roll || 0, B.roll || 0, u) });

  // ---------------------------------------------------------------- the press conference (shared)
  PR.flashL = new THREE.PointLight('#f4f8ff', 0, 16, 1.1); PR.flashL.position.set(0.3, 2.3, 1.8); G.press.add(PR.flashL);
  PR.key = new THREE.SpotLight('#fff2dc', 0, 14, 0.5, 0.6, 1.2); PR.key.position.set(0.6, 5.6, 1.4); PR.key.target.position.set(0, 1.5, -1.45); G.press.add(PR.key, PR.key.target);
  const YOU = { x: 0, z: -1.45, y: 0.3 };
  const LEC = (dx = 0, dy = 0, dz = 0) => W3('press', dx, 1.16 + dy, -1.08 + dz);
  // the press seats (chairs face the lectern): row 1 z 0.75, row 2 z 1.75
  const SEAT = new Map([[j1, [-1.4, 1.95]], [j2, [-0.5, 1.95]], [j3, [0.7, 1.95]], [j4, [1.6, 1.95]], [j5, [-1.4, 2.95]], [j6, [1.6, 2.95]]]);
  const SHOOT = new Map([[j1, cams[0]], [j3, cams[1]], [j5, cams[2]], [j6, cams[3]]]);
  // flashes from the photographers: times seeded per person in [t0, t1]; returns the sum (for the light)
  const shotTimes = (ch, t0, t1, per) => { const out = []; let tt = t0 + per * hash(ch.seed, 3); let i = 0; while (tt < t1) { out.push(tt); tt += per * (0.6 + 0.8 * hash(ch.seed, i++ + 5)); } return out; };
  // the press: sitting (stand 0) or on their feet (stand 1, at o.standT); o.storm [t0, t1]: cameras up and flashing
  const pressAt = (t, o = {}) => { let fl = 0;
    for (const [ch, [x0, z0]] of SEAT) { const up = o.standT != null ? sstep(o.standT + 0.12 * hash(ch.seed, 1), o.standT + 0.4 + 0.12 * hash(ch.seed, 1), t) : 0;
      const sg = (o.surge || 0) * up, x = x0 * (1 - 0.3 * sg), z = z0 - 0.4 * sg;   // o.surge: on their feet they press forward to the aisle
      const shooting = SHOOT.has(ch) && o.storm && t > o.storm[0] - 0.3 && t < o.storm[1] + 0.3;
      const lt = o.laughT != null && t > o.laughT && hash(ch.seed, 7) < 0.8;
      guy(ch, t, 'press', x, z, { y: lerp(seatY(ch, 0.485), 0, up), sit: 1 - up, yaw: PI + 0.12 * (x / 2) + (up ? 0 : 0), pose: up > 0.5 ? (shooting ? 'idle' : ['cheer', 'point', 'open'][Math.floor(hash(ch.seed, 9) * 3)]) : 'idle',
        expr: o.expr || (lt ? 'happy' : up > 0.5 ? 'shock' : 'neutral'), mouth: o.mouth ?? (up > 0.5 ? 0.5 : lt ? 0.45 : 'babble'), talk: o.mouth != null ? 0.9 : up > 0.5 ? 0.9 : lt ? 0.6 : 0.15, at: headW(you),
        react: lt ? [[o.laughT + 0.1 * hash(ch.seed, 8), 'laugh', { k: 0.8, dur: 1.6 }]] : null });
      if (SHOOT.has(ch)) { const cm = SHOOT.get(ch), k = shooting ? 1 : 0.0; if (k > 0) { holdIn(ch, cm, -1, { f: 0.36, r: 0.06, dy: -0.12, toFace: true }); cm.lookAt(headW(you));
          if (!o.noFlash) for (const tf of shotTimes(ch, o.storm[0], o.storm[1], o.per ?? 0.42)) fl += flashAt(t, cm.localToWorld(cm.userData.flashP.clone()), tf, o.fs ?? 0.22); }
        else holdIn(ch, cm, -1, { f: 0.3, r: 0.18, dy: -0.95 }); }
      if (ch === j4) holdIn(j4, flip, -1, { f: 0.32, r: 0.16, dy: -0.9 }); }
    return fl; };
  // more flashes (photographers): one at each time of `times` (the clicks of the soundtrack); o.pos(i) -> where flash i goes
  // off (default: seeded spots in the room, behind the lens); returns the sum (for the light)
  const roomFlash = (t, times, seed = 1, o = {}) => { let fl = 0; times.forEach((tf, i) => { if (t < tf || t > tf + 0.2) return;
    const P0 = o.pos ? o.pos(i) : W3('press', -2.4 + 4.9 * hash(i, seed + 1), 1.2 + 0.7 * hash(i, seed + 2), (o.z0 ?? 1.8) + (o.dz ?? 2.4) * hash(i, seed + 3)); fl += flashAt(t, P0, tf, o.s ?? 0.45); }); return fl; };
  // the flash of the photographers' cameras (and the flip phone): i cycles through them
  const camFlashP = (i) => { const cm = cams[[0, 2, 1, 3][i % 4]]; return cm.localToWorld(cm.userData.flashP.clone()); };
  // the armour on its stand in the wing (a prop of the shoot): still, the visor glowing
  const armourOnStand = (t, P = [0.95, 0.5, -3.75], yaw = -0.15) => { place(stand, W3('press', ...P), 0); guy(suit, t, 'press', P[0], P[2], { y: P[1], yaw, pose: 'stiff', life: false, mouth: 0 }); };
  // the crew round the set: the operator at the 35 mm camera, the boom over the lectern, the script by the combo
  const crewAt = (t, o = {}) => {
    const opX = o.opP?.[0] ?? 3.55, opZ = o.opP?.[1] ?? 2.85; guy(op, t, 'press', opX, opZ, { yaw: yawTo(opX, opZ, 0, -1.3), pose: 'idle', expr: o.opExpr || 'neutral', at: o.opAt ?? headW(you), mouth: o.opMouth ?? 0, lean: o.opLean ?? 0.12 });
    if (o.boom !== false) { const H = W3('press', 2.5, 1.78, -2.25), T = W3('press', 0.2, 2.95, -1.55), d = T.clone().sub(H).normalize();
      guy(boom, t, 'press', 2.75, -2.4, { yaw: yawTo(2.75, -2.4, 0, -1.4), pose: 'idle', expr: 'neutral', at: T, mouth: 0 });
      boomP.visible = true; boomP.position.copy(T).addScaledVector(d, -3.25); boomP.quaternion.setFromUnitVectors(V(0, 1, 0), d); boomP.position.add(V(0, 0.02 * Math.sin(t * 1.3), 0));
      reach(boom, -1, H.clone().addScaledVector(d, 0.25), {}); reach(boom, 1, H.clone().addScaledVector(d, -0.25), {}); }
    if (o.scr !== false) { guy(scr, t, 'press', 3.6, 3.75, { yaw: yawTo(3.6, 3.75, 0, -1.3), pose: 'idle', expr: 'neutral', at: headW(you), mouth: 0 }); holdBoth(scr, binder, { f: 0.36, dy: -0.66, rx: -0.6 }); }
  };
  // you at the lectern (o.cards: 'hold' | 'lectern' | 'down' | none)
  const youAt = (t, o = {}) => { guy(you, t, 'press', YOU.x + (o.dx || 0), YOU.z + (o.dz || 0), { y: YOU.y, yaw: o.yaw ?? 0, pose: o.pose || 'idle', expr: o.expr || 'smirk', mouth: o.mouth ?? 'voice', at: o.at ?? 'cam', look: o.look, lean: o.lean, headPitch: o.headPitch, headYaw: o.headYaw, headRoll: o.headRoll, react: o.react, brows: o.brows, browLift: o.browLift, blink: o.blink });
    if (o.cards === 'hold') holdBoth(you, cardStack, { f: 0.42, dy: -0.5, rx: -0.95, w: 0.09, ...(o.hold || {}) });
    else if (o.cards === 'lectern') { place(cardStack, LEC(0, 0.01, 0), 0, { rx: -PI / 2 + 0.22 }); }
    else if (o.cards === 'down') { place(cardStack, LEC(0.02, 0.012, 0.02), 0.2, { rx: PI / 2 + 0.22 }); }
  };
  const handsOnLectern = (c, k = 1, o = {}) => { for (const s of [-1, 1]) blendReach(c, s, LEC((s < 0 ? -1 : 1) * (o.w ?? 0.22), 0.04 + (o.dy || 0), 0.02 + (o.dz || 0)), k, { pole: [s * 0.8, -1, -0.3] }); };

  // hook (0 - 2.14): the close-up at the lectern, a slight low angle, a slow push; the armour on its stand behind your left
  // shoulder (out of focus, the amber visor lit); flashes; a finger to the lips («chsss») and a crooked smile
  const HOOK0 = { pos: [0.06, 1.44, 1.32], look: [0.13, 1.66, -1.45], fov: 54, roll: 0.012 }, HOOK1 = { pos: [0.05, 1.48, 1.02], look: [0.11, 1.68, -1.45], fov: 51, roll: 0.004 };
  shots.hook = { set: 'press', dof: 'auto', hand: 0.004, cap: 0.72, focus: () => headW(you),
    cam: cam((c) => mv2('press', HOOK0, HOOK1, sstep(0, 2.14, c.t) * 0.85 + 0.15 * c.t / 2.14)),
    act: (c) => { const t = c.t, sh2 = pulse(t, 1.62, 2.12, 0.1), sh = Math.max(1 - sstep(1.0, 1.35, t), sh2), wk = pulse(t, 1.25, 1.5, 0.05);
      youAt(t, { expr: 'smirk', mouth: sh > 0.5 ? 0 : 'voice', at: 'cam', headRoll: 0.06 * sh, cards: 'lectern' }); shh(you, -1, sh); if (sh < 1) handsOnLectern(you, 1 - sh, { w: 0.2 });
      fx(you, { wink: wk > 0.5 ? 1 : 0 });
      if (sh > 0.3) spr('shh', headW(you).add(V(-0.36, 0.38, 0.35)), 0.34 * sh * (t > 1.5 ? popK(t, 1.74, 0.18) : 1), { top: true, rot: -0.12 });
      armourOnStand(t); crewAt(t, { scr: false }); pressAt(t, {});
      const fl = roomFlash(t, [0.15, 0.47, 0.73], 3); PR.flashL.intensity = 1.4 * Math.min(1, fl); c.flash = Math.max(c.flash, 0.035 * Math.min(1, fl)); },
  };
  // hookb (2.14 - 4.03): wider, handheld, moving with the flashes: a big «no» with the finger, then the thumb over your
  // shoulder at the armour behind («that one, not me»); the front row laughs
  shots.hookb = { set: 'press', dof: 'auto', hand: 'operator', cap: 0.72, focus: () => headW(you),
    cam: cam((c) => { const t = c.t, u = sstep(2.14, 4.03, t); return { pos: W3('press', lerp(1.2, 0.9, u), lerp(1.42, 1.5, u), lerp(1.4, 1.25, u)), look: W3('press', lerp(0.48, 0.4, u), lerp(1.62, 1.6, u), -1.9), fov: lerp(57, 55, u), roll: -0.03 + 0.02 * Math.sin(t * 2.3) }; }),
    act: (c) => { const t = c.t, no = pulse(t, 2.2, 2.95, 0.12), th = pulse(t, 2.95, 3.95, 0.15);
      youAt(t, { expr: th > 0.3 ? 'happy' : 'smirk', at: th > 0.4 && t < 3.45 ? W3('press', 0.95, 2.1, -3.75) : 'cam', cards: 'lectern', headYaw: 0.05 * Math.sin(t * 9) * no, react: [[3.5, 'laugh', { k: 0.4, dur: 0.6 }]] });
      handsOnLectern(you, 1, { w: 0.2 }); wagNo(you, 1, t, no, { t0: 2.31, beat: 0.27 });
      if (th > 0) { blendReach(you, 1, front(you, 0.08, -0.46, -0.3), th, { toFace: true, pole: [1, -1, 0.2] }); thumbUp(you, 1, th); }
      if (th > 0.3) spr('excl', W3('press', 0.95, 2.75, -3.6), 0.3 * popK(t, 3.05, 0.2), { rot: 0.1 });
      armourOnStand(t); crewAt(t, { scr: false }); pressAt(t, { laughT: 3.3 });
      const fl = roomFlash(t, [2.20, 2.85], 11); PR.flashL.intensity = 1.4 * Math.min(1, fl); c.flash = Math.max(c.flash, 0.035 * Math.min(1, fl)); c.shake = 0.004 * Math.min(1, fl); },
  };
  // you! (4.03 - 6.59): whip; a lateral track at chest height from the wing to the lectern: you button your jacket, wave at
  // the room, step up onto the riser and set the cards on the lectern
  const youWalk = (t) => walkPath(t, [[4.0, 2.2, -1.7], [5.55, 0.0, -1.45]], { face: [0, 3] });
  shots['you'] = { set: 'press', dof: 'auto', hand: 0.006, cap: 0.72, focus: () => headW(you),
    cam: cam((c) => { const t = c.t, w = youWalk(t), u = sstep(4.03, 6.59, t); return { pos: W3('press', w.x + lerp(0.7, 0.45, u), 1.5, 1.25), look: W3('press', w.x + 0.05 + 0.1 * u, 1.52, w.z), fov: 56, roll: 0 }; }),
    act: (c) => { const t = c.t, w = youWalk(t), y = 0.3 * sstep(2.55, 2.2, w.x), bt = pulse(t, 4.15, 4.6, 0.12), wv = pulse(t, 4.65, 5.3, 0.12), put = sstep(5.55, 5.95, t), tap = pulse(t, 6.05, 6.3, 0.06);
      guy(you, t, 'press', null, null, { walk: w, y, expr: wv > 0.3 ? 'happy' : 'smirk', mouth: 0, at: wv > 0.3 ? W3('press', -0.5, 1.3, 1.5) : 'cam', react: [[4.7, 'nod', { k: 0.5 }]] });
      if (put < 1) { holdIn(you, cardStack, 1, { f: 0.32, r: 0.24, dy: -0.92, rx: -0.4 }); }
      if (put > 0) { const P = cardStack.position.clone().lerp(LEC(0, 0.01 + 0.03 * tap, 0), put); place(cardStack, P, 0, { rx: lerp(-0.4, -PI / 2 + 0.22, put) }); blendReach(you, 1, P.clone().add(V(0.06, 0.02, 0)), 1, {}); blendReach(you, -1, P.clone().add(V(-0.07, 0.02, 0)), put, {}); }
      if (bt > 0) for (const s of [-1, 1]) blendReach(you, s, front(you, 0.27, s * -0.03, -0.98), bt * (s < 0 ? 1 : (put > 0 ? 0 : 1)), {});
      waveArm(you, -1, t, wv, 1);
      armourOnStand(t, [1.5, 0.3, -2.5], 0.25); crewAt(t, { scr: false, boom: false }); pressAt(t, {});
      const fl = roomFlash(t, [4.20, 4.62, 5.30, 5.95, 6.30], 21); PR.flashL.intensity = 1.4 * Math.min(1, fl); },
  };
  // cards (6.59 - 8.52): over your shoulder: your profile and ear in the foreground, the cards in your hands (scribbles and
  // «LA COARTADA»); you square them with a tap; the «COARTADA FALSA» label points at them
  shots.cards = { set: 'press', dof: 'auto', hand: 0.005, cap: 0.72, focus: () => cardStack.position.clone(),
    cam: cam((c) => { const t = c.t, u = sstep(6.59, 8.52, t); return { pos: W3('press', lerp(-1.3, -1.15, u), lerp(1.66, 1.62, u), lerp(0.4, 0.28, u)), look: W3('press', lerp(0.08, 0.1, u), lerp(1.52, 1.5, u), -1.2), fov: lerp(52, 49, u), roll: 0.02 }; }),
    act: (c) => { const t = c.t, tap = pulse(t, 7.57, 7.73, 0.04) + pulse(t, 7.73, 7.89, 0.04);
      youAt(t, { expr: 'smirk', at: cardStack.position.clone().add(V(0, 0.02, 0.1)), cards: 'hold', hold: { dy: -0.3 - 0.04 * tap, f: 0.5, rx: -0.55, s: 1.35, w: 0.12, toFace: true }, headPitch: 0.04, mouth: 'voice' }); cardStack.rotateY(-0.45);
      armourOnStand(t); crewAt(t, { scr: false }); pressAt(t, {}); },
  };
  // guard (8.52 - 10.48): frontal medium, sliding a little to the right: next to the lectern the armour stands stiff as a
  // bodyguard, arms crossed; you pat its shoulder twice and smile at the room
  const GI = 10.06;
  shots.guard = { set: 'press', dof: 'auto', hand: 0.005, cap: 0.72, get focus() { return NOW < GI ? headW(you) : headW(j1); },
    cam: cam((c) => { const t = c.t, u = sstep(8.52, GI, t);
      if (t >= GI) { const v = sstep(GI, 10.48, t); return { pos: W3('press', lerp(-1.15, -1.2, v), lerp(1.68, 1.66, v), lerp(-1.2, -1.0, v)), look: W3('press', -1.4, 1.15, 1.95), fov: lerp(46, 43, v), roll: 0.03 }; }
      return { pos: W3('press', lerp(0.0, 0.5, u), 1.6, lerp(1.45, 1.4, u)), look: W3('press', lerp(0.38, 0.46, u), 1.68, -1.6), fov: lerp(60, 58, u), roll: 0 }; }, [GI]),
    act: (c) => { const t = c.t, pat = pulse(t, 9.15, 9.95, 0.12), PATS = [9.42, 9.69], hit = Math.max(...PATS.map((p) => (t > p - 0.22 && t < p ? Math.sin((t - p + 0.22) * PI / 0.22) : 0)));
      youAt(t, { expr: t > 9.6 ? 'happy' : 'smirk', at: t > 9.55 ? W3('press', -0.6, 1.3, 1.5) : t > 9.0 ? headW(suit) : 'cam', cards: 'lectern', react: [[9.7, 'nod', { k: 0.6 }]] });
      handsOnLectern(you, 1 - pat * 0.0, { w: 0.2 }); if (pat > 0) blendReach(you, 1, headW(suit).add(V(-0.3, -0.5 + 0.06 * hit, 0.05)), pat, { pole: [1, -1, -0.2] });
      guy(suit, t, 'press', 0.82, -1.78, { y: 0.3, yaw: -0.12, pose: 'stiff', life: true, mouth: 0, headPitch: -0.04, react: [[9.42, 'flinch', { k: 0.15 }], [9.69, 'flinch', { k: 0.15 }]] }); crossArms(suit, 1);
      for (const p of PATS) if (t >= p - 0.01 && t < p + 0.12) spr('impact', headW(suit).add(V(-0.25, -0.45, 0.2)), 0.22 * popK(t, p - 0.01, 0.06), { top: true, rot: t * 3 });
      crewAt(t, { scr: false }); pressAt(t, {});
      // the insert: j1 frowns, her eyes narrow, her head tilts; a «?» over her
      if (t >= GI - 0.05) { const sq = sstep(10.12, 10.26, t); guy(j1, t, 'press', -1.4, 1.95, { y: seatY(j1, 0.485), sit: 1, yaw: PI - 0.084 + 0.12 * sq, pose: 'idle', expr: sq > 0.4 ? 'bored' : 'neutral', mouth: 0, at: headW(suit), headRoll: -0.14 * sq, headPitch: 0.06 * sq, brows: true, browLift: -0.4 * sq });
        holdIn(j1, cams[0], -1, { f: 0.3, r: 0.18, dy: -0.95 }); if (t > 10.2) spr('q', headW(j1).add(V(0.22, 0.42, -0.1)), 0.2 * popK(t, 10.22, 0.15), { top: true, rot: 0.15 });
        const fl = roomFlash(t, [8.82], 9); PR.flashL.intensity = 1.4 * Math.min(1, fl); }
      else { const fl = roomFlash(t, [8.82], 9); PR.flashL.intensity = 1.4 * Math.min(1, fl); } },
  };
  // yacht (10.48 - 12.37): a three-quarter close-up as you read: you lift the card with the little boat to the room and, on
  // «yate», steer a wheel with the other hand, all innocence
  shots.yacht = { set: 'press', dof: 'auto', hand: 0.005, cap: 0.72, focus: () => headW(you),
    cam: cam((c) => { const t = c.t, u = sstep(10.48, 12.37, t); return { pos: W3('press', lerp(1.55, 1.38, u), 1.6, lerp(0.6, 0.45, u)), look: W3('press', lerp(0.12, 0.14, u), 1.62, -1.45), fov: lerp(50, 47, u), roll: -0.02 }; }),
    act: (c) => { const t = c.t, up = sstep(10.6, 10.95, t), wh = sstep(10.9, 11.1, t);
      youAt(t, { expr: wh > 0.5 ? 'happy' : 'smirk', at: up > 0.5 ? W3('press', 0.3, 1.4, 1.5) : boatCard.position.clone(), cards: 'lectern', headRoll: 0.08 * Math.sin(t * 3) * wh, browLift: 0.5 * wh });
      handsOnLectern(you, 1, { w: 0.2 });
      const bs = lerp(1, 2, up), Pc = front(you, lerp(0.42, 0.2, up), lerp(-0.12, -0.7, up), lerp(-0.55, -0.25, up)); place(boatCard, Pc, 0.45 * up, { rx: lerp(-0.9, -0.05, up), s: bs }); blendReach(you, 1, Pc.clone().add(V(0, -0.09 * bs, 0)), 1, {});
      if (wh > 0) { const a = (t - 10.9) * 5.5, C = front(you, 0.32, 0.25, -0.45); blendReach(you, -1, C.add(V(0.12 * Math.cos(a), 0.12 * Math.sin(a), 0)), wh, {}); }
      if (wh > 0.5) spr('note', headW(you).add(V(-0.5, 0.35 + 0.05 * Math.sin(t * 6), 0.1)), 0.18, { top: true, rot: 0.3 * Math.sin(t * 4) });
      armourOnStand(t); crewAt(t, { scr: false }); pressAt(t, {});
      const fl = roomFlash(t, [10.65], 13); PR.flashL.intensity = 1.4 * Math.min(1, fl); },
  };
  // look! (12.37 - 14.81): whip; frontal close-up, a very slow push: you look at the cards, raise your eyes, press your lips,
  // you doubt; a drop of sweat; the flashes stop
  shots['look'] = { set: 'press', dof: 'auto', hand: 0.003, cap: 0.87, focus: () => headW(you),
    cam: cam((c) => { const t = c.t, u = sstep(12.37, 14.81, t); return { pos: W3('press', -0.02, lerp(1.64, 1.66, u), lerp(1.3, 1.0, u)), look: W3('press', -0.01, 1.7, -1.45), fov: lerp(46, 43, u), roll: 0 }; }),
    act: (c) => { const t = c.t, down = pulse(t, 12.4, 13.15, 0.2), dd = sstep(13.85, 14.1, t), sw = sstep(13.9, 14.3, t);
      youAt(t, { expr: dd > 0.5 ? 'sad' : 'neutral', mouth: 'voice', at: down > 0.5 ? cardStack.position.clone() : 'cam', look: dd > 0.5 ? [0.45 * Math.sin((t - 13.9) * 5), 0] : undefined, headPitch: 0.22 * down, cards: 'hold', hold: { dy: -0.54, f: 0.56, rx: -0.55, s: 1.3, toFace: true }, browLift: -0.3 * dd });
      fx(you, { sweat: sw });
      if (sw > 0) spr('drop', headW(you).add(V(0.34, 0.12 - 0.12 * sstep(14.1, 14.8, t), 0.25)), 0.09 * sw, { top: true });
      armourOnStand(t); crewAt(t, { scr: false }); pressAt(t, {}); },
  };
  // truth (14.81 - 18.73): a low angle from the mics: you put the cards face down, lean in to the mics («La verdad es que...»),
  // a fast push on «yo soy»; on «Iron Man» (17.81) the reverse from behind you: the room on its feet in a storm of flashes
  const TR = 17.86;
  shots.truth = { set: (c) => (c.t < TR ? 'press' : 'pressRev'), dof: 'auto', hand: 0.006, cap: 0.72, get focus() { return NOW < TR ? headW(you) : W3('press', 0, 1.6, 1.2); },
    cam: cam((c) => { const t = c.t;
      if (t < TR) { const u = sstep(14.81, 17.2, t) * 0.4 + 0.6 * sstep(17.25, 17.75, t); return { pos: W3('press', lerp(1.2, 0.95, u), lerp(0.95, 1.05, u), lerp(0.0, -0.25, u)), look: W3('press', lerp(0.0, 0.02, u), lerp(1.72, 1.74, u), -1.45), fov: lerp(62, 56, u), roll: lerp(-0.06, -0.03, u) }; }
      const u = sstep(TR, 18.73, t); return { pos: W3('press', lerp(1.7, 1.65, u), lerp(2.8, 2.85, u), lerp(-2.6, -2.7, u)), look: W3('press', lerp(-0.12, -0.15, u), lerp(1.2, 1.22, u), 2.6), fov: lerp(64, 66, u), roll: 0.02 }; }, [TR]),
    act: (c) => { const t = c.t, drop = sstep(14.6, 14.97, t), lean = sstep(15.3, 15.62, t), yo = sstep(17.3, 17.5, t);
      youAt(t, { expr: yo > 0.5 ? 'happy' : lean > 0.5 ? 'smirk' : 'neutral', mouth: 'voice', at: t < TR ? 'cam' : W3('press', 0, 1.4, 1.5), lean: 0.16 * lean - 0.05 * yo, cards: drop < 1 ? 'hold' : 'down', hold: { dy: lerp(-0.6, -0.75, drop), f: 0.42, rx: lerp(-0.9, -2.0, drop) }, react: [[17.32, 'nod', { k: 0.8 }]], browLift: 0.6 * yo });
      if (drop >= 1) handsOnLectern(you, 1 - yo, { w: 0.24, dz: 0.05 });
      if (yo > 0) { blendReach(you, -1, front(you, 0.3, 0.05, -0.8), yo, {}); blendReach(you, 1, front(you, 0.32, -0.12, -0.78), yo, {}); thumbUp(you, -1, yo); thumbUp(you, 1, yo); }
      const rev = t >= TR; armourOnStand(t); crewAt(t, { scr: false, boom: !rev });
      pressAt(t, t > 17.5 ? { standT: 17.55, storm: [17.6, 18.73], noFlash: true, surge: 0.8, expr: rev ? 'shock' : null, mouth: rev ? 0.6 : null } : {});
      let fl = 0; if (t > 17.78) { fl = roomFlash(t, [17.81, 17.86, 17.99, 18.11, 18.27, 18.43], 31, { s: 0.06, pos: camFlashP }); if (t >= TR) PR.flashL.position.copy(W3('press', 0.3, 2.6, -0.5)); c.flash = Math.max(c.flash, 0.02 * Math.min(1, fl)); }
      PR.flashL.intensity = 2.5 * Math.min(1.2, fl); c.shake = t > 17.8 ? 0.01 * Math.min(1, fl) : 0; },
  };
  // script! (18.73 - 21.18): whip; from the stage wing, a slight high angle on the crew: the script supervisor (left,
  // facing us) flips through her binder and cannot find the line; the operator at the 35 mm camera (right, in profile)
  // pops back from the viewfinder («¿eh?», 19.63); the combo monitor in the foreground shows you grinning («tú», 20.57);
  // the crew laughs (20.75). A slow push.
  const SC0 = [5.4, 2.2, -2.4], SC1 = [5.3, 2.15, -2.1], SCL = [3.9, 0.95, 3.0];   // the camera of script! (set-local)
  shots['script'] = { set: 'press', dof: 'auto', hand: 0.006, cap: 0.8, focus: (c) => headW(c.t > 19.6 && c.t < 20.2 ? op : scr),
    cam: cam((c) => { const u = sstep(18.73, 21.18, c.t); return { pos: W3('press', lerp(SC0[0], SC1[0], u), lerp(SC0[1], SC1[1], u), lerp(SC0[2], SC1[2], u)), look: W3('press', ...SCL), fov: lerp(44, 41.5, u), roll: 0.015 }; }),
    act: (c) => { const t = c.t, flip = (t - 18.8) * 3.2, srch = t > 18.8 && t < 20.6, lg = sstep(20.72, 20.85, t);
      youAt(t, { expr: 'happy', mouth: 0.2, at: W3('press', 0, 1.4, 1.5), cards: 'down', react: [[19.4, 'nod', { k: 0.5 }]] }); handsOnLectern(you, 1, { w: 0.24 });
      armourOnStand(t); pressAt(t, { standT: 0, expr: 'happy' });
      PR.combo.position.set(4.33, 0, 0.21); PR.combo.lookAt(W3('press', SC0[0], 0, SC0[2]));
      const pop = sstep(19.55, 19.7, t);   // «¿eh?» (19.63): the operator pops back from the viewfinder and looks round
      crewAt(t, { scr: false, opP: [3.55 + 0.12 * pop, 2.85 + 0.05 * pop], opExpr: lg > 0.5 ? 'happy' : pop > 0.5 ? 'shock' : 'neutral', opMouth: lg > 0.5 ? 0.6 + 0.25 * Math.abs(Math.sin(t * 22)) : 0.55 * pop,
        opAt: pop > 0.5 ? W3('press', 4.9, 1.6, -0.6) : W3('press', 0, 1.6, -1.4), opLean: 0.12 - 0.22 * pop });
      guy(scr, t, 'press', 4.62, 2.23, { yaw: yawTo(4.62, 2.23, SC0[0], SC0[2]) + 0.55, pose: 'idle', expr: t > 20.9 ? 'happy' : t > 20.2 ? 'shock' : 'neutral', mouth: t > 20.9 ? 0.55 : 'babble', talk: 0.5,
        at: t > 20.2 && t < 20.9 ? W3('press', SC0[0], 1.6, SC0[2]) : binder.position.clone().add(V(0, 0.05, 0)), headPitch: t > 20.2 ? 0 : 0.15, react: [[20.25, 'shake', { k: 0.8 }], [20.92, 'laugh', { k: 0.5, dur: 0.3 }]] });
      holdBoth(scr, binder, { f: 0.42, dy: -0.6, rx: -0.85, w: 0.16 });
      pages.visible = true; pages.position.copy(binder.position); pages.quaternion.copy(binder.quaternion); pages.translateZ(0.052); pages.translateX(-0.135);
      pages.children.forEach((pv, i) => { const ph = srch ? ((flip + i / 3) % 1) : 0.98; pv.rotation.y = -PI * (srch ? ph : 0.02 + 0.01 * i); });
      if (t > 20.25) spr('q', headW(scr).add(V(0.12, 0.47, 0.03)), 0.26 * popK(t, 20.3, 0.2), { top: true });
      if (t > 19.6) spr('excl', headW(op).add(V(-0.3, 0.42, -0.08)), 0.24 * popK(t, 19.63, 0.2), { top: true, rot: -0.15 });
      PR.comboScr.draw(`f${Math.round(t * 8) % 2}`, (c2, W, H) => feed(c2, W, H, { grin: 1, talk: 0.3 * (Math.round(t * 8) % 2), rec: 1 })); },
  };
  // end7 (58.53 - 60.69): the match cut to the hook's framing: you, young, at the 2007 lectern, the armour behind; the finger
  // to the lips and the crooked smile: the last frame is the first (the loop)
  const E7A = { pos: [0.12, 1.52, 1.45], look: [0.14, 1.66, -1.45], fov: 58, roll: 0.02 };
  shots.end7 = { set: 'press', dof: 'auto', hand: 0.004, cap: 0.72, focus: () => headW(you),
    cam: cam((c) => mv2('press', E7A, HOOK0, sstep(58.53, 60.6, c.t))),
    act: (c) => { const t = c.t, sh = sstep(59.28, 59.55, t), wk = pulse(t, 58.95, 59.2, 0.05);
      youAt(t, { expr: 'smirk', mouth: sh > 0.2 ? 0 : 'voice', at: 'cam', headRoll: 0.06 * sh, cards: 'lectern' }); shh(you, -1, sh); if (sh < 1) handsOnLectern(you, 1 - sh, { w: 0.2 });
      fx(you, { wink: wk > 0.5 ? 1 : 0 });
      if (sh > 0.3) spr('shh', headW(you).add(V(-0.36, 0.38, 0.35)), 0.34 * sh * popK(t, 59.52, 0.2), { top: true, rot: -0.12 });
      armourOnStand(t); crewAt(t, { scr: false }); pressAt(t, {});
      const fl = roomFlash(t, [59.15], 41); PR.flashL.intensity = 1.4 * Math.min(1, fl); },
  };
  // ---------------------------------------------------------------- the kiosk (2007)
  VI.stripD.draw('s', stripDraw);
  VI.p1.draw('a', (c, W, H) => { c.fillStyle = '#101014'; c.fillRect(0, 0, W, H); const bars = ['#e8e8e8', '#e8e030', '#30e0e0', '#30e030', '#e030e0', '#e03030', '#3030e0']; bars.forEach((b, i) => { c.fillStyle = b; c.fillRect(i * W / 7, 0, W / 7 + 1, H * 0.7); }); c.fillStyle = '#1a1a40'; c.fillRect(0, H * 0.7, W, H * 0.3); });
  VI.p2.draw('a', (c, W, H) => { c.fillStyle = '#14161e'; c.fillRect(0, 0, W, H); for (let i = 0; i < 4; i++) { c.fillStyle = ['#3a6ad8', '#5a4ad8', '#2aa84a', '#c8a040'][i]; for (let k = 0; k < 6; k++) c.fillRect(10 + k * 41, 14 + i * 30, 36, 20); } c.fillStyle = '#e8323a'; c.fillRect(W * 0.55, 0, 3, H); });
  const kioskCars = (t) => { KI.cars.forEach((cr, i) => { const sp = 9 + 3 * hash(i, 1), dir = i % 2 ? 1 : -1, z = dir > 0 ? 6.3 : 8.7, x = ((t * sp * dir + i * 17 + 60) % 70 + 70) % 70 - 35; cr.position.set(x, 0, z); cr.rotation.y = dir > 0 ? 0 : PI; }); };
  // rule! (21.18 - 22.86): whip; a lateral track along the comics: the masked heroes of our covers raise a finger to their lips
  // one after the other («chsss»); the camera settles on «REGLA Nº 1: NADIE SABE QUIÉN ERES»
  shots.rule = { set: 'kiosk', dof: 'auto', hand: 0.004, cap: 0.72, focus: () => W3('kiosk', -1.39, 1.5, -0.13),
    cam: cam((c) => { const t = c.t, u = sstep(21.18, 22.35, t), v = sstep(22.3, 22.86, t); return { pos: W3('kiosk', lerp(-2.75, -1.39, u), lerp(1.55, 1.5, u), lerp(2.55, 2.3, u) - 0.25 * v), look: W3('kiosk', lerp(-2.6, -1.39, u), lerp(1.35, 1.42, u), -0.13), fov: lerp(52, 50, u), roll: lerp(0.04, 0, u) }; }),
    act: (c) => { const t = c.t; kioskCars(t);
      coversAt((cv) => { const t0 = 21.25 + 0.09 * cv.idx + 0.05 * hash(cv.idx, 3); return { shh: sstep(t0, t0 + 0.18, t) }; });
      for (const cv of KI.covers) { const t0 = 21.25 + 0.09 * cv.idx; if (t > t0 && t < t0 + 0.5) spr('shh', W3('kiosk', cv.x + 0.18, cv.y + 0.32, 0.05), 0.2 * popK(t, t0, 0.15) * (1 - sstep(t0 + 0.35, t0 + 0.5, t)), { rot: -0.1 }); }
      KI.tvD.draw('off', (c2, W, H) => { feed(c2, W, H, { talk: 0.3, lower: 'RUEDA DE PRENSA' }); });
      place(coffeeK, W3('kiosk', 2.6, 1.35, 0.05), 0); },
  };
  // masks (22.86 - 25.54): the little TV in the middle, the covers round it: the news is your press conference; on
  // «superhéroes» the heroes turn to the TV, on «identidad secreta» they whip their masks off in shock; the pan finds the
  // kiosk man, who drops his coffee
  const MK = 23.64, PAN = 24.0, DROP = 24.83;
  const vendAt = (t) => { const drop = t > DROP; guy(vend, t, 'kiosk', 2.15, 0.6, { yaw: -0.55, pose: 'idle', expr: t > 24.4 ? 'shock' : 'neutral', mouth: t > 24.45 ? 0.6 : 0, at: W3('kiosk', -0.71, 2.3, 0.06), react: [[24.42, 'take', { k: 1 }]] });
    if (!drop) holdIn(vend, coffeeK, -1, { f: 0.36, r: 0.2, dy: -0.75 });
    else { const a = t - DROP, P = W3('kiosk', 2.15, 0, 0.6).add(V(-0.25, 0, 0.35)); const y = Math.max(0.06, 0.95 - 4.9 * a * a * 1.6); place(coffeeK, V(P.x, P.y + y, P.z), 0, { rx: Math.min(PI / 2, a * 7), rz: 0.4 });
      if (y <= 0.07) { puff(t, V(P.x, P.y + 0.05, P.z), DROP + Math.sqrt(0.89 / 7.84), { kind: 'coffee', n: 9, r: 0.35, up: 0.4, s: 0.14, dur: 0.6, flat: true }); } } };
  shots.masks = { set: 'kiosk', dof: 'auto', hand: 0.005, cap: 0.72, get focus() { return NOW < PAN + 0.2 ? W3('kiosk', -0.71, 2.1, 0.06) : headW(vend); },
    cam: cam((c) => { const t = c.t, u = sstep(22.86, PAN, t), v = sstep(PAN, 24.8, t); return { pos: W3('kiosk', lerp(-0.55, 1.2, v), lerp(1.95, 1.75, v), lerp(3.0, 2.9, u) + 0.2 * v), look: W3('kiosk', lerp(-0.68, 1.75, v), lerp(1.9, 1.5, v), lerp(-0.1, 0.4, v)), fov: lerp(54, 52, u), roll: 0.01 * Math.sin(t * 2) }; }),
    act: (c) => { const t = c.t; kioskCars(t);
      coversAt((cv) => { const tt = 23.06 + 0.04 * cv.idx, tu = 23.62 + 0.05 * hash(cv.idx, 5); return { turn: sstep(tt, tt + 0.25, t) * (cv.x < -0.71 ? 1 : -1), unmask: sstep(tu, tu + 0.2, t), shock: sstep(tu + 0.05, tu + 0.25, t) }; });
      for (const cv of KI.covers) { const tu = 23.62 + 0.05 * hash(cv.idx, 5); if (t > tu && t < tu + 0.6) spr(hash(cv.idx, 2) < 0.5 ? 'oh' : 'excl', W3('kiosk', cv.x, cv.y + 0.3, 0.06), 0.2 * popK(t, tu, 0.15), { rot: 0.2 * (hash(cv.idx, 4) - 0.5) }); }
      const tk = Math.round(t * 7) % 2; KI.tvD.draw(`n${tk}`, (c2, W, H) => { feed(c2, W, H, { talk: tk ? 0.8 : 0.2, grin: 1, lower: '«¡YO SOY IRON MAN!»' }); });
      vendAt(t); },
  };

  // ---------------------------------------------------------------- the screening room (2007): the strip and the scissors
  // risk (25.54 - 28.00): a slow track along the film strip on the light table; on «cortarán» the scissors, lying open across
  // the frame of «yo soy Iron Man», snap open wide and stay there, still; the script page beside it with its crossed-out line
  const F4 = W3('view', -2.4, 0.79, -0.386);
  shots.risk = { set: 'view', dof: 'auto', hand: 0.003, cap: 0.72, focus: () => F4.clone(),
    cam: cam((c) => { const t = c.t, u = sstep(25.54, 28.0, t); return { pos: W3('view', lerp(-2.25, -2.3, u), lerp(1.55, 1.5, u), lerp(0.35, -0.05, u)), look: W3('view', -2.4, 0.78, lerp(-0.55, -0.75, u)), fov: lerp(46, 44, u), roll: lerp(0.06, 0.02, u) }; }),
    act: (c) => { const t = c.t, snip = (tc) => sstep(tc - 0.06, tc, t) * (1 - sstep(tc + 0.04, tc + 0.1, t)), op = 1 - Math.max(snip(25.63), snip(25.79));
      place(scissors, F4.clone().add(V(0.0, 0.01 + 0.02 * op, 0.02)), PI / 2 + 0.15); openScissors(0.15 + 0.85 * op);
      if (t > 25.62 && t < 26.05) spr('clic', F4.clone().add(V(0.16, 0.18, -0.1)), 0.18 * popK(t, 25.63, 0.1) * (1 + 0.18 * pulse(t, 25.78, 25.9, 0.04)) * (1 - sstep(25.95, 26.05, t)), { top: true, rot: 0.2 });
      place(reel, W3('view', -1.95, 0.8, -1.15), 0.3); },
  };

  // ---------------------------------------------------------------- the boardroom (2006)
  const EXS = [[exA, -1.05, -1.8, PI / 2], [exB, 1.05, -3.0, -PI / 2], [exC, 1.05, -0.6, -PI / 2]];
  const execsAt = (t, o = {}) => { for (const [ch, x, z, yaw] of EXS) { const k = o.k?.(ch) || {}; guy(ch, t, 'board', x, z, { y: seatY(ch, 0.53), sit: 1, yaw: yaw + (k.yaw || 0), pose: k.pose || 'idle', expr: k.expr || o.expr || 'bored', mouth: k.mouth ?? 0, at: k.at ?? o.at ?? W3('board', 0, 2.05, -4.8), react: k.react, lean: k.lean, headYaw: k.headYaw }); if (k.cross) crossArms(ch, k.cross); } };
  const boardProps = (t) => { [[-0.55, -1.6], [0.5, -2.8], [0.55, -0.45], [-0.5, -3.3], [0.5, 0.9]].forEach(([x, z], i) => place(cups[i], W3('board', x, 0.8, z), hash(i, 2) * 3)); };
  // execs! (28.00 - 30.16): whip back; wide down the long table, a slow track backwards: your photo on the screen; on «no te
  // querían» the bosses shake their heads one after the other, arms crossed
  shots.execs = { set: 'board', dof: 'auto', hand: 0.004, cap: 0.72, focus: () => W3('board', 0, 1.4, -2.0),
    cam: cam((c) => { const t = c.t, u = sstep(28.0, 30.16, t); return { pos: W3('board', lerp(0.12, 0.08, u), lerp(2.2, 2.3, u), lerp(3.6, 4.1, u)), look: W3('board', 0.06, lerp(1.3, 1.32, u), -2.6), fov: lerp(61, 62, u), roll: 0 }; }),
    act: (c) => { const t = c.t; boardProps(t);
      execsAt(t, { k: (ch) => { const i = ch === exA ? 0 : ch === exB ? 1 : 2, ts = 29.24 + i * 0.14; return { cross: sstep(28.9 + 0.1 * i, 29.2 + 0.1 * i, t), react: [[ts, 'shake', { k: 1, dur: 0.7 }]], expr: t > ts ? 'angry' : 'bored', at: t > 29.05 + 0.1 * i ? W3('board', 0.1, 1.7, 3.4) : null }; } }); },
  };
  // past (30.16 - 32.25): top-down over the table, slowly turning: the young executive slides the fat «HISTORIAL» folder across;
  // on «riesgo» the rubber stamp slams «RIESGO» on its cover; the woman pushes it away with one finger, as if it burned
  const PS = W3('board', 0.0, 0.81, -1.7);
  const folderAt = (t) => { const s = sstep(30.3, 30.95, t), back = sstep(31.95, 32.25, t); const P = PS.clone().add(V(lerp(0.45, -0.05, s) + 0.5 * back, 0, lerp(-0.1, -0.35, s) - 0.25 * back)); place(folderH, P, 0.2 + 0.3 * s - 0.6 * back); return P; };
  shots.past = { set: 'board', dof: 'auto', hand: 0.003, cap: 0.82, focus: () => PS.clone(),
    cam: cam((c) => { const t = c.t, u = sstep(30.16, 32.25, t); return { pos: W3('board', lerp(0.22, 0.02, u), lerp(2.5, 2.4, u), lerp(-1.6, -1.62, u)), look: W3('board', lerp(0.22, 0.0, u), 0.8, -1.74), fov: lerp(58, 55, u), roll: lerp(-0.25, 0.12, u) }; }),
    act: (c) => { const t = c.t, P = folderAt(t), st = t - 31.5; boardProps(t); BO.shaft.visible = false; BO.top.intensity = 3.5;
      execsAt(t, { k: (ch) => ch === exC ? { pose: 'idle', expr: 'smirk', at: P } : ch === exB ? { expr: t > 31.9 ? 'shock' : 'bored', at: P, react: [[31.92, 'flinch', { k: 0.6 }]] } : { at: P, expr: 'angry' } });
      if (t < 31.0) blendReach(exC, 1, P.clone().add(V(0.18, 0.13, 0.12)), sstep(30.2, 30.35, t) * (1 - sstep(30.95, 31.1, t)), {});
      const sY = st < 0 ? 0.6 - 0.2 * sstep(31.2, 31.5, t) : st < 0.06 ? 0.4 * (1 - st / 0.06) : sstep(0.15, 0.45, st) * 0.45; if (t > 31.1) { place(stampP, P.clone().add(V(0.0, 0.12 + sY, 0.02)), 0.4); blendReach(exA, 1, P.clone().add(V(0.0, 0.33 + sY, 0.02)), sstep(31.1, 31.25, t) * (1 - sstep(31.85, 32.05, t)), {}); }
      if (t > 31.5) { place(riesgo, P.clone().add(V(0, 0.126, 0)), 0.2 + 0.3, { s: popK(t, 31.52, 0.12) }); if (st < 0.35) { spr('impact', P.clone().add(V(0, 0.2, 0)), 0.5 * (1 - st / 0.35), { top: true, rot: st * 4 }); c.shake = 0.03 * (1 - st / 0.35); } }
      if (t > 31.75) { const k = sstep(31.75, 31.92, t) * (1 - sstep(32.1, 32.25, t)); const a = exB.arms.find((x) => x.side === 1); blendReach(exB, 1, P.clone().add(V(-0.2, 0.14, 0.05)), k, {}); a.finger.visible = k > 0.4; } },
  };
  // fight! (32.25 - 34.45): a low angle on the director, on his feet at the end of the table, a short push: he bangs the
  // table (the cups jump) and points at your photo on the screen; the bosses lean back
  const DIRB = { x: 0, z: 1.75 };
  shots.fight = { set: 'board', dof: 'auto', hand: 0.006, cap: 0.72, focus: () => headW(dir),
    cam: cam((c) => { const t = c.t, u = sstep(32.25, 34.45, t); return { pos: W3('board', lerp(1.15, 0.95, u), lerp(0.92, 0.98, u), lerp(0.15, 0.45, u)), look: W3('board', lerp(0.05, 0.0, u), lerp(1.55, 1.6, u), 1.7), fov: lerp(60, 55, u), roll: 0.05 }; }),
    act: (c) => { const t = c.t, bang = 32.81, bk = pulse(t, 32.6, 33.05, 0.1), pt = sstep(33.15, 33.45, t), hit = t - bang;
      guy(dir, t, 'board', DIRB.x, DIRB.z, { yaw: PI, pose: 'idle', expr: t > 32.7 ? 'angry' : 'neutral', mouth: 'voice', talk: t > 33.1 ? 0.7 : 0.4, at: pt > 0.3 ? W3('board', 0, 2.05, -4.8) : W3('board', 0.9, 1.4, -0.6), lean: 0.2 * bk + 0.1 * pt, react: [[bang, 'nod', { k: 0.5 }]] });
      if (bk > 0) blendReach(dir, -1, W3('board', 0.15, 0.95 - 0.12 * pulse(t, 32.72, 32.86, 0.04), 1.2), bk, {});
      pointAt(dir, 1, W3('board', 0, 2.05, -4.8), pt, { ext: 0.62 });
      [[-0.3, 1.0], [0.35, 0.95], [0.05, 0.7]].forEach(([x, z], i) => { const j = hit > 0 && hit < 0.45 ? Math.sin(hit / 0.45 * PI) * (0.12 + 0.05 * i) : 0; place(cups[i], W3('board', x, 0.8 + j, z), hash(i, 2) * 3, { rx: j * 2 * (i % 2 ? 1 : -1) }); });
      if (hit > 0 && hit < 0.3) { spr('impact', W3('board', 0.15, 1.0, 1.2), 0.5 * (1 - hit / 0.3), { top: true }); c.shake = 0.04 * (1 - hit / 0.3); }
      execsAt(t, { k: () => ({ lean: -0.25 * sstep(32.82, 33.0, t), expr: t > 32.85 ? 'shock' : 'bored', at: headW(dir) }) }); },
  };

  // ---------------------------------------------------------------- the screen test (2006), inside stage B of the lot
  const YT = { x: 7.4, z: -11.45 };
  const testSet = (t, o = {}) => { LO.warm.intensity = o.warm ?? 2.2; LO.warm2.intensity = o.warm2 ?? 1.6; LO.redB.material.color.set('#ff3a2a');
    LO.monD.draw(`m${Math.round(t * 6) % 2}${o.memo ? 'w' : ''}`, (c2, W, H) => { const g2 = c2.createLinearGradient(0, 0, 0, H); g2.addColorStop(0, '#9a9aa2'); g2.addColorStop(1, '#6a6a72'); c2.fillStyle = g2; c2.fillRect(0, 0, W, H); actorArt(c2, W / 2, H * 0.42, H * 0.2, { era: 'test', talk: Math.round(t * 6) % 2 ? 0.6 : 0.1, brow: 0.5 + 0.5 * Math.sin(t * 4) }); c2.fillStyle = '#e8222a'; c2.beginPath(); c2.arc(W * 0.08, H * 0.08, W * 0.025, 0, 7); c2.fill(); scan(c2, W, H, 0.1, 3); }); };
  // test (34.45 - 35.93): a medium shot of you from behind the HD camera (its viewfinder in the foreground): the slate «PRUEBA
  // DE CÁMARA · DOWNEY JR. · TOMA 1», you start talking, settle your jacket, a joke with the eyebrows
  shots.test = { set: 'test', dof: 'auto', hand: 0.004, cap: 0.72, focus: () => headW(youT),
    cam: cam((c) => { const t = c.t, u = sstep(34.45, 35.93, t); return { pos: W3('test', lerp(7.15, 7.12, u), lerp(1.95, 1.92, u), lerp(-8.25, -8.5, u)), look: W3('test', 7.42, lerp(1.42, 1.45, u), -11.45), fov: lerp(46, 44, u), roll: 0 }; }),
    act: (c) => { const t = c.t, jk = pulse(t, 34.75, 35.1, 0.1), br = pulse(t, 35.1, 35.45, 0.06);
      testSet(t); LO.hd.visible = false; guy(youT, t, 'test', YT.x, YT.z, { y: 0.12, yaw: 0.05, pose: 'idle', expr: br > 0.3 ? 'smirk' : 'happy', mouth: t > 34.55 ? 'voice' : 0, at: 'cam', browLift: 1.2 * br, headRoll: 0.08 * br, react: [[35.15, 'nod', { k: 0.5 }]] });
      if (jk > 0) for (const s of [-1, 1]) blendReach(youT, s, front(youT, 0.3, s * -0.12, -0.72), jk, {});
      const sl = 1 - sstep(34.85, 35.2, t); if (sl > 0) { guy(claq, t, 'test', lerp(6.75, 5.9, 1 - sl), -10.55, { y: 0.12, yaw: lerp(1.3, -1.4, 1 - sl), pose: 'idle', expr: 'neutral', at: W3('test', 7.15, 1.9, -8.3), mouth: 0 });
        holdIn(claq, slateT1, -1, { f: 0.5, r: -0.15, dy: -0.15, toFace: true }); slateT1.lookAt(W3('test', 7.15, 1.9, -8.3)); slateT1.userData.stick.rotation.z = t < 34.47 ? 0.45 : 0;
        if (t > 34.47 && t < 34.75) spr('clic', slateT1.position.clone().add(V(0, 0.3, 0.1)), 0.2 * popK(t, 34.47, 0.1), { top: true }); }
    },
  };
  // test2 (35.93 - 37.98): the reverse: past the monitor on its cart, the three bosses in their chairs: on the monitor, you
  // talking; the bosses go from crossed arms to tears of laughter, one wipes his eyes, another gives a thumbs-up; the
  // director, standing behind them, smiles
  shots.test2 = { set: 'test', dof: 'auto', hand: 0.004, cap: 0.72, focus: (c) => (c.t < 36.5 ? W3('test', 7.9, 1.2, -7.9) : W3('test', 7.0, 1.3, -6.7)),
    cam: cam((c) => { const t = c.t, u = sstep(35.93, 37.98, t), p = sstep(36.4, 36.8, t); return { pos: W3('test', lerp(6.9, 6.95, u), lerp(1.55, 1.58, u), lerp(-10.75, -10.6, u)), look: W3('test', lerp(7.75, lerp(6.98, 7.0, u), p), lerp(1.22, 1.28, p), lerp(-7.7, -6.5, p)), fov: lerp(56, 58, p), roll: 0.02 * (1 - p) }; }),
    act: (c) => { const t = c.t, lg = (i) => sstep(36.0 + 0.12 * i, 36.2 + 0.12 * i, t);
      testSet(t); LO.hd.position.set(6.1, 0.12, -9.3);
      [[exB, 6.2], [exA, 7.0], [exC, 7.8]].forEach(([ch, x], i) => { const L = lg(i); guy(ch, t, 'test', x, -6.7, { y: 0.12 + seatY(ch, 0.53), sit: 1, yaw: PI + (x - 7.0) * 0.12, pose: 'idle', expr: L > 0.5 ? 'happy' : 'bored', mouth: L > 0.5 ? 0.55 + 0.2 * Math.abs(Math.sin(t * 11 + i)) : 0, at: LO.monScr.getWorldPosition(V()), react: L > 0 ? [[36.05 + 0.12 * i, 'laugh', { k: 1, dur: 1.6 }]] : null }); crossArms(ch, 1 - L); });
      const wipe = pulse(t, 37.1, 37.75, 0.12); if (wipe > 0) blendReach(exB, -1, front(exB, 0.42, 0.14, -0.02), wipe, { toFace: true });
      const th = sstep(37.0, 37.2, t); if (th > 0) { blendReach(exC, -1, front(exC, 0.45, 0.32, -0.35), th, {}); thumbUp(exC, -1, th); }
      if (lg(1) > 0.5) spr('ha', headW(exA).add(V(0.35, 0.5, 0)), 0.3 * popK(t, 36.2, 0.15), { top: true, rot: 0.15 * Math.sin(t * 14) });
      if (wipe > 0.3) spr('drop', headW(exB).add(V(0.25, 0.05 - 0.15 * ((t * 3) % 1), 0.3)), 0.07, { top: true });
      guy(dir, t, 'test', 7.25, -5.75, { y: 0.12, yaw: PI, pose: 'idle', expr: t > 36.9 ? 'happy' : 'smirk', mouth: 0.1, at: LO.monScr.getWorldPosition(V()), react: [[37.0, 'nod', { k: 0.6 }]] }); crossArms(dir, 1 - sstep(37.2, 37.5, t)); },
  };

  // ---------------------------------------------------------------- the screening room (2007): the producer
  const PRD = { x: 0.15, z: 0.6 }, LKF = [0.55, 1.1];
  const viewAt = (t, o = {}) => { const tk = Math.round(t * 8) % 2; VI.bigD.draw(`v${tk}${o.k || ''}`, (c2, W, H) => { feed(c2, W, H, { talk: tk ? 0.75 : 0.25, grin: o.grin ?? 1, rec: 0 }); if (o.k === 'quote') { c2.fillStyle = '#fff'; c2.strokeStyle = '#111'; c2.lineWidth = 6; c2.beginPath(); c2.roundRect(W * 0.08, H * 0.04, W * 0.84, H * 0.17, 20); c2.fill(); c2.stroke(); chLetter(c2, '«...YO SOY IRON MAN»', W / 2, H * 0.125, W * 0.78, H * 0.11, '#e8323a', 0); } }); };
  // feige! (37.98 - 40.52): whip back to 2007: past the producer's shoulder (his profile in the foreground) to the big monitor,
  // a slow push: the press take, «...yo soy Iron Man»; the open scissors on the desk; he is serious, a hand to his chin
  shots.feige = { set: 'view', dof: 'auto', hand: 0.004, cap: 0.72, get focus() { return NOW < 39.5 ? headW(prod) : W3('view', 0, 1.35, -1.5); },
    cam: cam((c) => { const t = c.t, p = sstep(39.35, 39.62, t), u = sstep(39.6, 40.52, t); return { pos: W3('view', lerp(-1.25, -0.8, p) + 0.06 * sstep(37.98, 39.3, t), lerp(1.55, 1.5, p), lerp(-0.6, 0.4, p)), look: W3('view', lerp(LKF[0], 0.0, p), lerp(1.24, 1.34, p), lerp(LKF[1], -1.52, p)), fov: lerp(54, 44, p) - 6 * u, roll: -0.02 }; }),
    act: (c) => { const t = c.t; viewAt(t, { k: 'quote' }); place(scissors, W3('view', -0.42, 0.835, -0.98), 0.6); openScissors(1); place(reel, W3('view', 0.62, 0.84, -1.05), 0.3, { rx: 0 });
      guy(prod, t, 'view', PRD.x, PRD.z, { y: seatY(prod, 0.53), sit: 1, yaw: PI + 0.3, pose: 'idle', expr: 'neutral', mouth: 0, at: W3('view', 0, 1.35, -1.55), headPitch: 0.04, react: [[39.6, 'nod', { k: 0.25 }]] }); chin(prod, 1, -1); },
  };
  // feige2 (40.52 - 42.27): the producer from the front, handheld: his face lights up, he jumps out of the chair, punches the
  // air and slaps the green «SE QUEDA» sticker on the reel; the scissors closed on the desk
  shots.feige2 = { set: 'view', dof: 'auto', hand: 'operator', cap: 0.72, focus: () => headW(prod),
    cam: cam((c) => { const t = c.t, u = sstep(40.52, 42.27, t); const d = sstep(41.3, 41.62, t); return { pos: W3('view', lerp(0.95, 0.85, u), lerp(1.6, 1.62, u), lerp(-1.45, -1.4, u)), look: W3('view', lerp(lerp(0.22, 0.25, u), 0.32, d), lerp(1.15, 0.86, d), lerp(0.3, -0.62, d)), fov: lerp(58, 56, u), roll: 0.02 }; }),
    act: (c) => { const t = c.t, up = sstep(40.75, 41.0, t), fist = pulse(t, 40.95, 41.45, 0.1), slap = sstep(41.5, 41.66, t);
      viewAt(t, { k: 'quote' }); place(scissors, W3('view', -0.55, 0.835, -1.0), 0.6); openScissors(0); const RL = W3('view', 0.36, 0.84, -0.88); place(reel, RL, 0.3);
      guy(prod, t, 'view', PRD.x + 0.1 * up, PRD.z - 0.55 * sstep(41.0, 41.45, t) - 0.1 * up, { y: lerp(seatY(prod, 0.53), 0, up), sit: 1 - up, yaw: PI - 0.25 * up, pose: 'idle', expr: t > 40.55 ? 'happy' : 'neutral', mouth: t > 40.6 ? 0.6 : 0, at: slap > 0 && t < 41.9 ? RL : 'cam', jump: [[40.78, { h: 0.22, d: 0.42 }]], react: [[41.0, 'fist', { k: 1, dur: 0.45 }]] });
      if (fist > 0) blendReach(prod, 1, front(prod, 0.3, -0.25, 0.35), fist, {});
      const sp = slap > 0 ? RL.clone().add(V(0, 0.027, 0)) : null; if (t > 41.3) { const k = sstep(41.3, 41.5, t) * (1 - sstep(41.75, 41.95, t)); const P = sp ? sp.clone().add(V(0, 0.1 * (1 - slap), 0)) : front(prod, 0.45, -0.3, -0.5); blendReach(prod, -1, P.clone().add(V(0, 0.05, 0)), Math.max(k, slap < 1 ? k : 0), {});
        place(sticker, sp ? P.clone().add(V(0.05, 0.02, 0)) : front(prod, 0.45, -0.3, -0.5), 0.3, { rx: -PI / 2 * (sp ? 1 : 0.4), rz: PI, s: sp ? 1.4 : 1 }); if (sp) faceUpTo(sticker, W3('view', 0.85, 1.62, -1.4)); }
      if (slap >= 1) { place(sticker, RL.clone().add(V(0.05, 0.045, 0)), 0, { s: 1.4 * (1 + 0.25 * wob(t - 41.66, 4, 0.15)) }); faceUpTo(sticker, W3('view', 0.85, 1.62, -1.4)); }
      if (t > 41.66 && t < 42.0) spr('impact', RL.clone().add(V(0, 0.1, 0)), 0.4 * (1 - (t - 41.66) / 0.34), { top: true });
      if (t > 40.6) spr('si', headW(prod).add(V(-0.45, 0.42, 0)), 0.36 * popK(t, 40.62, 0.2), { top: true, rot: -0.1 }); },
  };

  // ---------------------------------------------------------------- the premiere (2008) and the universe
  // premiere! (42.27 - 43.71): whip; a crane coming down from above over the packed cinema: on their feet, clapping, popcorn
  // in the air; the counter climbs to 585 million
  shots.premiere = { set: 'cine', dof: 'auto', hand: 0.003, cap: 0.82, focus: () => W3('cine', 0, 1.6, 4.0),
    cam: cam((c) => { const t = c.t, u = sstep(42.27, 43.71, t); return { pos: W3('cine', lerp(0.4, 0.1, u), lerp(13.5, 9.0, u), lerp(5.4, 5.0, u)), look: W3('cine', 0, 0.6, 4.3), fov: lerp(56, 62, u), roll: lerp(0.3, 0.1, u) }; }),
    act: (c) => { const t = c.t; cineAt(t, sstep(42.2, 42.5, t));
      for (let i = 0; i < 40; i++) { const ph = (t * 0.9 + hash(i, 1)) % 1, [x, y, z] = CI.pos[Math.floor(hash(i, 2) * CI.n)]; spr(i % 3 ? 'pop' : 'conf', W3('cine', x + 0.3 * Math.sin(i), y + 1.6 + 2.6 * Math.sin(ph * PI), z), 0.22, { rot: ph * 6 + i }); } },
  };
  // universe (43.71 - 46.04): a fast track forward down the corridor of poster frames, lighting up one after the other with
  // our own heroes, on into the distance
  shots.universe = { set: 'hall', dof: 'auto', hand: 0.002, cap: 0.72, focus: () => W3('hall', 0, 2, -8),
    cam: cam((c) => { const t = c.t, u = (t - 43.71) / 2.33; return { pos: W3('hall', 0.0, 1.95, lerp(3.0, -24, 1 - Math.pow(1 - u, 1.6))), look: W3('hall', 0, 2.0, lerp(-6, -34, u)), fov: 62, roll: 0.03 * Math.sin(t * 1.5) }; }),
    act: (c) => { const t = c.t, TUNG = [43.80, 44.11, 44.43, 44.74, 45.06, 45.37], zc = (x) => 3 - 27 * (1 - Math.pow(1 - clamp01((x - 43.71) / 2.33), 1.6)); HA.frames.forEach((f, i) => { const tl = i < 2 ? 43.62 : (TUNG.find((x) => zc(x) - f.z < 10) ?? 45.37), k = sstep(tl - 0.03, tl + 0.05, t), fl = i < 2 ? 0 : pulse(t, tl, tl + 0.25, 0.05);
      f.m.color.set('#7a7a88').lerp(new THREE.Color('#ffffff'), k); f.rim.color.set('#2a2418').lerp(new THREE.Color('#ffd890'), k); f.pool.material.color.set('#000000').lerp(new THREE.Color('#ffc870'), k * 0.8 + fl * 0.4);
      if (fl > 0) spr('glow', W3('hall', f.s * 1.5, 2.15, f.z), 1.8 * fl, { add: true, op: 0.6, col: '#ffe0a0' }); }); },
  };

  // ---------------------------------------------------------------- 2018: the green-screen stage; the orbit
  // end! + endb (46.04 - 48.60): one continuous move: a 360° orbit round you; as it turns your curls go grey; behind you (on
  // the far side) a burst of dust and the 2008 stage is the 2018 green screen: you in the battered armour, a short grey beard;
  // then the camera drops low among the prop rubble and pulls back as you walk through the crew
  const SW = 46.86;
  const orbitCam = (c) => { const t = c.t, a = PI * 2 * smooth(clamp01((t - 46.04) / 1.62)), pull = sstep(47.55, 48.6, t), R = lerp(2.45, 4.2, pull);
    return { pos: W3('chroma', Math.sin(a) * R, lerp(1.6, 0.55, pull), Math.cos(a) * R + 0.6 * pull), look: W3('chroma', 0, lerp(1.55, 1.45, pull), lerp(0, -0.6, pull)), fov: lerp(46, 58, pull), roll: 0.08 * Math.sin(a) * (1 - pull) }; };
  const orbitAct = (c) => { const t = c.t, g = sstep(46.15, SW - 0.04, t), sw = t >= SW;
    CR.old.visible = !sw; CR.dark.visible = !sw; CR.green.visible = sw; CR.rubble.visible = sw; CR.crane.visible = sw; CR.dust.visible = sw;
    if (!sw) { greyHair(HY, g); guy(you, t, 'chroma', 0, 0, { yaw: 0, pose: 'idle', expr: 'smirk', mouth: 0, at: 'cam', headFollow: 0.4 }); }
    else { const w = walkPath(t, [[47.6, 0, 0], [48.7, 0.25, 1.1]], {}); guy(you19, t, 'chroma', null, null, { walk: t > 47.6 ? w : null, ...(t <= 47.6 ? { yaw: 0 } : {}), pose: 'idle', expr: 'neutral', mouth: 0, at: t < 47.6 ? 'cam' : W3('chroma', 2.2, 1.6, 2.0), headFollow: 0.4 }); fx(you19, { dust: 0.6 });
      guy(c18a, t, 'chroma', 2.6, 2.4, { yaw: yawTo(2.6, 2.4, 0, 0), pose: 'idle', expr: 'neutral', mouth: 'babble', talk: 0.3, at: headW(you19) }); holdIn(c18a, tablet, -1, { f: 0.38, r: 0.12, dy: -0.6, rx: -0.6 });
      guy(c18b, t, 'chroma', -2.3, 1.9, { yaw: yawTo(-2.3, 1.9, 0, 0), pose: 'idle', expr: 'happy', mouth: 0, at: headW(you19), react: [[48.0, 'clap', { k: 1, dur: 0.8 }]] });
      guy(op, t, 'chroma', 3.9, 1.6, { yaw: yawTo(3.9, 1.6, 0, 0), pose: 'idle', expr: 'neutral', mouth: 0, at: headW(you19) });
      CR.arm.rotation.set(0.15 + 0.05 * Math.sin(t * 0.7), -0.5 + 0.1 * Math.sin(t * 0.5), 0);
      CR.fans.forEach((f, i) => { f.rotation.z = t * (14 + 3 * i); });
      puff(t, W3('chroma', 0, 1.0, 0), SW, { kind: 'dust', n: 18, r: 1.4, up: 0.7, s: 0.9, dur: 0.7, op: 0.9 }); }
    if (Math.abs(t - SW) < 0.12) c.flash = Math.max(c.flash, 0.35 * (1 - Math.abs(t - SW) / 0.12)); };
  shots.end = { set: (c) => (c.t < SW ? 'chroma0' : 'chroma'), dof: 'auto', hand: 0.002, cap: 0.72, focus: () => W3('chroma', 0, 1.6, 0), cam: cam(orbitCam), act: orbitAct };
  shots.endb = { set: 'chroma', dof: 'auto', hand: 0.002, cap: 0.72, focus: () => headW(you19), cam: cam(orbitCam), act: orbitAct };

  // ---------------------------------------------------------------- 2019: the cutting room
  const EDV = (o = {}) => (c2, W, H) => { c2.fillStyle = '#0e1016'; c2.fillRect(0, 0, W, H); const vh = H * 0.62; const g2 = c2.createLinearGradient(0, 0, 0, vh); g2.addColorStop(0, '#5a7a5a'); g2.addColorStop(1, '#3a4a3a'); c2.fillStyle = g2; c2.fillRect(W * 0.18, 0, W * 0.64, vh);
    c2.save(); c2.beginPath(); c2.rect(W * 0.18, 0, W * 0.64, vh); c2.clip(); actorArt(c2, W / 2, vh * 0.42, vh * 0.2, { era: '19', blink: o.blink || 0 }); if (o.bub > 0) { const a = o.bub, crumble = o.crumble || 0; c2.globalAlpha = a; c2.fillStyle = '#fff'; c2.strokeStyle = '#111'; c2.lineWidth = 5; c2.beginPath(); c2.ellipse(W * 0.69, vh * 0.17, W * 0.09, vh * 0.1, 0, 0, 7); c2.fill(); c2.stroke();
      c2.fillStyle = '#111'; for (let i = 0; i < 3; i++) { c2.beginPath(); c2.arc(W * 0.65 + i * W * 0.04, vh * 0.17 + crumble * vh * (0.3 + 0.25 * i) * (1 + i * 0.3), W * 0.011, 0, 7); c2.fill(); } c2.globalAlpha = 1; } c2.restore();
    timelineDraw(c2, W, H, vh + 6, { fill: o.fill || 0 }); };
  // end2 (48.60 - 50.37): a medium shot of the big monitor, a push: you in 2019 look ahead in silence; on the timeline your
  // dialogue track is empty; a «...» bubble pops up and falls apart
  shots.end2 = { set: 'edit', dof: 'auto', hand: 0.003, cap: 0.72, focus: () => W3('edit', -0.05, 1.56, -1.15),
    cam: cam((c) => { const t = c.t, u = sstep(48.6, 50.37, t); return { pos: W3('edit', lerp(1.05, 0.82, u), lerp(1.64, 1.6, u), lerp(0.75, 0.15, u)), look: W3('edit', lerp(-0.12, -0.08, u), 1.48, -1.15), fov: lerp(52, 50, u), roll: 0 }; }),
    act: (c) => { const t = c.t, bub = sstep(49.25, 49.4, t) * (1 - sstep(50.05, 50.25, t)), cr = sstep(49.85, 50.2, t);
      ED.vD.draw(`e${q20(bub)}${q20(cr)}${pulse(t, 49.0, 49.12, 0.03) > 0.5 ? 'b' : ''}`, EDV({ bub, crumble: cr, blink: pulse(t, 49.0, 49.12, 0.03) }));
      ED.sD.draw('off', (c2, W, H) => { c2.fillStyle = '#0a0a0e'; c2.fillRect(0, 0, W, H); });
      ED.chair.position.z = 0.8; guy(editor, t, 'edit', 0.0, 0.8, { y: seatY(editor, 0.53), sit: 1, yaw: PI, pose: 'idle', expr: 'tired', mouth: 0, at: W3('edit', -0.05, 1.56, -1.15) }); place(mug, W3('edit', 0.6, 0.8, -0.65), 0.4); },
  };
  // end3 (50.37 - 53.21): the reverse: the editor in his chair, a short lateral track: he takes his headphones off, raises a
  // finger (an idea) and, on the small monitor beside him, plays your 2007 press take (the hook)
  shots.end3 = { set: 'edit', dof: 'auto', hand: 0.004, cap: 0.72, focus: () => headW(editor),
    cam: cam((c) => { const t = c.t, u = sstep(50.37, 53.21, t), m = sstep(52.0, 52.3, t); return { pos: W3('edit', lerp(lerp(0.8, 0.7, u), 1.0, m), lerp(1.55, 1.6, m), lerp(lerp(-0.95, -1.0, u), -1.15, m)), look: W3('edit', lerp(lerp(-0.12, -0.08, u), -0.35, m), lerp(1.4, 1.25, m), lerp(0.6, 0.65, m)), fov: lerp(lerp(61, 59, u), 60, m), roll: 0 }; }),
    act: (c) => { const t = c.t, off = sstep(50.38, 50.6, t), idea = sstep(51.15, 51.35, t), click = pulse(t, 51.85, 52.2, 0.08), play = t > 52.12;
      ED.vD.draw('e00', EDV({}));
      const tk = Math.round(t * 8) % 2; ED.sD.draw(play ? `p${tk}` : 'pause', (c2, W, H) => { feed(c2, W, H, { talk: play ? (tk ? 0.6 : 0.2) : 0, grin: 1, rec: 0 }); if (!play) { c2.fillStyle = 'rgba(8,10,16,0.55)'; c2.fillRect(0, 0, W, H); c2.fillStyle = '#e8e8e8'; c2.fillRect(W * 0.43, H * 0.38, W * 0.05, H * 0.24); c2.fillRect(W * 0.53, H * 0.38, W * 0.05, H * 0.24); } });
      ED.s.lookAt(W3('edit', 0.7, 1.4, -0.9)); ED.chair.position.z = 0.8;
      guy(editor, t, 'edit', 0.0, 0.8, { y: seatY(editor, 0.53), sit: 1, yaw: PI - 0.35 * sstep(51.6, 51.9, t), pose: 'idle', expr: idea > 0.5 ? 'happy' : 'tired', mouth: idea > 0.5 ? 0.35 : 0, at: play ? ED.s.getWorldPosition(V()) : idea > 0.5 ? 'cam' : W3('edit', -0.05, 1.56, -1.15), react: [[51.2, 'take', { k: 0.4 }]] });
      const ph = pulse(t, 50.3, 50.75, 0.1); if (ph > 0) blendReach(editor, -1, headW(editor).add(V(0.42, 0.08 - 0.5 * off, 0.05)), ph, { toFace: true });
      phonesE.position.set(0, lerp(0.06, -0.58, off), lerp(-0.02, 0.02, off)); phonesE.rotation.set(-1.25 * off, 0, 0);
      const fg = pulse(t, 51.15, 51.85, 0.1); if (fg > 0) { const a = editor.arms.find((x) => x.side === 1); blendReach(editor, 1, front(editor, 0.4, -0.25, 0.15), fg, { toFace: true }); a.finger.visible = fg > 0.5; }
      if (idea > 0) spr('idea', headW(editor).add(V(0.1, 0.62, 0)), 0.34 * popK(t, 51.2, 0.2) * (1 - sstep(52.0, 52.2, t)), { top: true });
      if (click > 0) blendReach(editor, -1, front(editor, 0.45, 0.25, -0.75), click, {});
      place(mug, W3('edit', 0.6, 0.8, -0.65), 0.4); },
  };

  // ---------------------------------------------------------------- January 2019: the studio street
  // end4! (53.21 - 54.57): whip; a low track following you down the studio street in the battered armour towards the door of
  // your stage (the slate «ÚLTIMA TOMA» hangs on it, the red light on); a golf cart goes past
  const E4 = (t) => walkPath(t, [[53.1, -5.2, -0.3], [55.4, -1.95, -0.75]], {});
  const lotBase = (t) => { LO.redA.material.color.set(t < 54.09 ? '#5a1a14' : '#ff2a1a'); LO.redB.material.color.set('#5a1a14'); place(slateLast, W3('lot', -1.3, 1.78, -1.92), 0, { s: 2.4 }); slateLast.userData.stick.rotation.z = 0; };
  shots.end4 = { set: 'lot', dof: 'auto', hand: 0.005, cap: 0.72, get focus() { return NOW < 53.95 ? headW(you19) : W3('lot', -1.3, 1.9, -1.92); },
    cam: cam((c) => { const t = c.t, w = E4(t), p = sstep(53.86, 54.05, t);
      return { pos: W3('lot', lerp(w.x + 1.9, -1.75, p), lerp(0.95, 1.25, p), lerp(w.z + 2.4, 1.3, p)), look: W3('lot', lerp(w.x - 0.05, -1.3, p), lerp(1.5, 1.62, p), lerp(w.z - 0.4, -1.95, p)), fov: 54, roll: 0.02 * (1 - p) }; }),
    act: (c) => { const t = c.t, w = E4(t); lotBase(t); fx(you19, { dust: 0.5 });
      guy(you19, t, 'lot', null, null, { walk: w, pose: 'idle', expr: t > 53.9 ? 'sad' : 'neutral', mouth: 0, at: t > 53.8 ? W3('lot', -1.3, 1.9, -2.0) : 'cam' });
      const cx = -3.2 - 5.5 * (t - 53.4), cz = -1.68; /* the golf cart crosses behind you (53.55 - 53.9) */ LO.cart.position.set(cx, 0.14, cz); LO.cart.rotation.y = PI; LO.cart.visible = true;
      guy(c18b, t, 'lot', cx + 0.15, cz + 0.15, { y: 0.76 + seatY(c18b, 0.0), sit: 1, yaw: -PI / 2, pose: 'idle', expr: 'happy', mouth: 0, at: headW(you19), react: [[53.75, 'nod', { k: 0.6 }]] }); waveArm(c18b, 1, t, sstep(53.58, 53.72, t), 1); },
  };
  // end5 (54.57 - 56.82): from the door of your stage the camera pans to the neighbour's open door: inside, like a warm memory,
  // you, young, at your screen test (the framing of «test»); the sign «AQUÍ AL LADO: TU PRUEBA DE CÁMARA»; you stop and look
  const E5 = (t) => walkPath(t, [[54.45, -2.05, -0.85], [55.1, -1.7, -0.75]], { face: [7.2, -8] });
  shots.end5 = { set: 'lot', dof: 'auto', hand: 0.004, cap: 0.72, get focus() { return NOW < 55.9 ? headW(you19) : W3('lot', 7.4, 1.6, -11.4); },
    cam: cam((c) => { const t = c.t, u = sstep(55.0, 55.65, t), v = sstep(55.6, 56.2, t), w = sstep(56.05, 56.82, t); return { pos: W3('lot', lerp(0.6, 6.3, u) + 0.4 * v - 1.1 * w, lerp(1.62, 2.55, u) + 0.2 * w, lerp(4.2, 4.6, u) - 0.8 * v - 4.8 * w), look: W3('lot', lerp(-1.8, 7.3, u) + 0.1 * w, lerp(1.55, 2.1, u) - 0.35 * w, lerp(-0.9, -8.0, u) - 3.45 * w), fov: lerp(54, 50, u) - 3 * v - 15 * w, roll: 0 }; }),
    act: (c) => { const t = c.t, w = E5(t); lotBase(t); LO.signG.visible = true; fx(you19, { dust: 0.5 }); LO.warm.intensity = 5; LO.warm2.intensity = 4;
      guy(you19, t, 'lot', null, null, { walk: w, pose: 'idle', expr: t > 55.9 ? 'sad' : 'neutral', mouth: 0, at: t > 54.85 ? W3('lot', 7.4, 1.6, -11.4) : null });
      testSet(t, { memo: 1 });
      const lw = walkPath(t, [[54.6, 5.6, -0.95], [56.0, 1.6, -0.95]], {}); guy(c18a, t, 'lot', null, null, { walk: lw, pose: 'idle', expr: 'neutral', mouth: 0, at: W3('lot', 0, 1.2, -0.9) });
      LO.lcart.visible = true; LO.lcart.position.set(lw.x - 0.95, 0, -0.95); LO.lcart.rotation.y = 0;
      for (const sd of [-1, 1]) blendReach(c18a, sd, W3('lot', lw.x - 0.42, 1.0, -0.95 + 0.2 * sd), 1, { pole: [sd * 0.6, -1, -0.2] });
      guy(youT, t, 'lot', YT.x, YT.z, { y: 0.12, yaw: 0.05, pose: 'talk', expr: 'happy', mouth: 'babble', talk: 0.6, at: W3('lot', 7.5, 1.7, -8.4) });
      for (let i = 0; i < 6; i++) spr('glow', W3('lot', 5.6 + 3.2 * hash(i, 1), 1.6 + 2.4 * hash(i, 2), -8.0 - 3 * hash(i, 3)), 0.5 + 0.4 * Math.sin(t * 2 + i), { add: true, op: 0.18, col: '#ffd8a0' }); },
  };
  // end6 (56.82 - 58.53): back on the green screen: a close-up of you in 2019, dust on your face, a slight low angle, a very slow
  // push: you look up into the lens, eyes wet, half a smile
  shots.end6 = { set: 'chroma', dof: 'auto', hand: 0.002, cap: 0.72, focus: () => headW(you19),
    cam: cam((c) => { const t = c.t, u = sstep(56.82, 58.53, t); return { pos: W3('chroma', lerp(0.22, 0.18, u), lerp(1.32, 1.36, u), lerp(2.75, 2.45, u)), look: W3('chroma', 0.02, lerp(1.52, 1.54, u), 0), fov: lerp(46, 44, u), roll: 0.01 }; }),
    act: (c) => { const t = c.t, up = sstep(57.0, 57.5, t), sm = sstep(57.9, 58.3, t);
      CR.old.visible = false; CR.dark.visible = false; CR.green.visible = true; CR.rubble.visible = true; CR.crane.visible = true; CR.dust.visible = true; CR.fans.forEach((f, i) => { f.rotation.z = t * (14 + 3 * i); });
      guy(you19, t, 'chroma', 0, 0, { yaw: 0.05, pose: 'idle', expr: sm > 0.5 ? 'smirk' : 'sad', mouth: 'voice', at: up > 0.5 ? 'cam' : W3('chroma', 0.3, 1.0, 2.0), headPitch: 0.15 * (1 - up) }); fx(you19, { dust: 0.55, tear: 0.6 + 0.4 * up }); },
  };
//@@SHOTS@@

  // ================================================================ sets: the light of each place
  const sets = {
    press: { group: G.press, env: RIG.interior({ az: 15, el: 40, practical: '#fff0d8', fog: ['#1a1a22', 9, 40], bg: '#16161c', exposure: 1.22, hemi: ['#e8ecff', '#2a2420', 0.75], sun: ['#fff2dc', 2.3, RIG.dir(20, 42)], fill: ['#ffe8d0', 0.5, 'cam', -1], rim: ['#cfe0ff', 1.3, 'cam', 1], warm: 0.25, sat: 1.1, bloom: 0.6, bloomThreshold: 1.0, shadowSize: 10 }) },
    pressRev: { group: G.press, env: RIG.interior({ az: 15, el: 40, practical: '#fff0d8', fog: ['#1a1a22', 14, 40], bg: '#16161c', exposure: 1.15, hemi: ['#e8ecff', '#2a2420', 0.75], sun: ['#fff2dc', 2.0, RIG.dir(20, 42)], fill: ['#ffe8d0', 0.5, 'cam', -1], rim: ['#cfe0ff', 1.1, 'cam', 1], warm: 0.2, sat: 1.1, bloom: 0.2, bloomThreshold: 1.4, shadowSize: 10 }) },
    kiosk: { group: G.kiosk, env: RIG.day({ az: 35, el: 50, fog: ['#dcecf4', 40, 260], bg: '#bfe2f2', exposure: 1.06, sat: 1.15, shadowSize: 14, sky: { top: '#3a88d8', mid: '#9ad0f0', hor: '#f4ead8' } }) },
    board: { group: G.board, env: RIG.interior({ az: 100, el: 25, practical: '#fff4e4', fog: ['#c8ccd4', 8, 40], bg: '#c8d0d8', exposure: 1.06, hemi: ['#f4f8ff', '#5a5a5a', 0.75], fill: ['#f0f4ff', 0.4, 'cam', -1], rim: ['#fff4e0', 0.9, 'cam', 1], warm: 0.0, sat: 0.95, shadowSize: 8 }) },
    test: { group: G.lot, env: RIG.interior({ az: -30, el: 35, practical: '#ffe8c8', fog: ['#2a2622', 10, 40], bg: '#1e1c1a', exposure: 1.2, hemi: ['#fff4e8', '#2a2420', 0.7], sun: ['#fff4e4', 2.0, RIG.dir(-35, 30)], fill: ['#ffe8d0', 0.5, 'cam', -1], rim: ['#ffe0b8', 1.2, 'cam', 1], warm: 0.6, shadowSize: 8 }) },
    view: { group: G.view, env: RIG.screenGlow({ color: '#cfe0ff', side: 1, hemi: ['#5a5a7a', '#140e14', 0.6], exposure: 1.25, bloomThreshold: 1.1, fog: ['#141018', 8, 40], bg: '#141018' }) },
    cine: { group: G.cine, env: RIG.screenGlow({ color: '#e8f0ff', side: -1, hemi: ['#8a7a9a', '#2a1420', 1.0], exposure: 1.6, fog: ['#1a1018', 12, 60], bg: '#1a1018', shadows: false }) },
    hall: { group: G.hall, env: RIG.night({ practical: '#ffd890', moon: false, fog: ['#141420', 14, 90], bg: '#141420', exposure: 1.6, hemi: ['#6a6a8a', '#1a1a24', 1.0], bloom: 0.9, bloomThreshold: 0.8 }) },
    chroma: { group: G.chroma, env: RIG.interior({ az: 40, el: 45, practical: '#f4f8ff', fog: ['#9ab8a0', 14, 60], bg: '#3a6a44', exposure: 1.1, hemi: ['#f0fff4', '#4a4a40', 0.8], sun: ['#f4f8ff', 2.4, RIG.dir(40, 45)], fill: ['#f0f4ff', 0.45, 'cam', -1], rim: ['#ffffff', 1.1, 'cam', 1], warm: 0.0, sat: 1.0, shadowSize: 12 }) },
    edit: { group: G.edit, env: RIG.screenGlow({ color: '#a8c8ff', side: 1, hemi: ['#5a6a8a', '#14100e', 0.65], exposure: 1.25, bloomThreshold: 1.1, fog: ['#12141c', 8, 40], bg: '#12141c' }) },
    chroma0: { group: G.chroma, env: RIG.interior({ az: 15, el: 40, practical: '#fff0d8', fog: ['#1a1a22', 9, 40], bg: '#16161c', exposure: 1.22, hemi: ['#e8ecff', '#2a2420', 0.75], sun: ['#fff2dc', 2.3, RIG.dir(20, 42)], fill: ['#ffe8d0', 0.5, 'cam', -1], rim: ['#cfe0ff', 1.3, 'cam', 1], warm: 0.25, sat: 1.1, shadowSize: 10 }) },
    lot: { group: G.lot, env: RIG.day({ az: -40, el: 32, fog: ['#dceaf4', 40, 300], bg: '#bfe0f4', exposure: 1.05, sat: 1.12, warm: 0.3, shadowSize: 30, sky: { top: '#2a74d0', mid: '#8ec8f0', hor: '#eaf2f6' } }) },
  };

  // «who is who» / «what is false»: small labels that slide in (DOM, in the cards layer)
  const TAGS = [{ html: 'TU «GUARDAESPALDAS» · <em>FALSO</em>', t0: 9.4, t1: 10.4, style: 'left:52px; top:84px' }];
  const tagsAt = (t) => { if (typeof document === 'undefined') return; const L = document.getElementById('scards'); if (!L) return;
    for (const g of TAGS) { if (!g.el) { g.pos = document.createElement('div'); g.pos.className = 'sc-pos'; g.pos.style.cssText = g.style; g.el = document.createElement('div'); g.el.className = 'sc tag'; g.el.innerHTML = g.html; g.pos.appendChild(g.el); L.appendChild(g.pos); }
      const s0 = t - g.t0, out = t - g.t1; if (s0 < 0 || out > 0.2) { g.pos.style.display = 'none'; continue; }
      g.pos.style.display = ''; const k = Math.min(1, s0 / 0.3), b = 1 + 2.9 * Math.pow(k - 1, 3) + 1.9 * Math.pow(k - 1, 2); let op = Math.min(1, s0 / 0.07), tf = `translateX(${((1 - b) * -900).toFixed(1)}px)`;
      if (out > 0) { const u = out / 0.2; op *= 1 - u; tf += ` translateY(${(-40 * u * u).toFixed(1)}px)`; } g.el.style.transform = tf; g.el.style.opacity = op.toFixed(3); } };

  // ================================================================ frame(t): everything a shot changes is reset here; after(): faces
  const frame = (t) => {
    NOW = t; nSpr = 0; for (const s of sprites) s.visible = false; tagsAt(t);
    for (const p of props) { p.visible = false; p.position.set(0, -50, 0); p.rotation.set(0, 0, 0); p.quaternion.identity(); p.scale.setScalar(p.userData.s0 || 1); }
    thumbReset(); openScissors(0);
    for (const ch of ALL) { ch.root.scale.setScalar(ch.root.userData.s0); ch.root.rotation.set(0, 0, 0); ch.root.position.set(0, -100, 0); for (const a of ch.arms) { a.finger.visible = false; a.finger.scale.setScalar(1); } ch.head.visible = true; fx(ch, {}); }
    greyHair(HY, 0); phonesE.position.set(0, 0.06, -0.02); phonesE.rotation.set(0, 0, 0); if (phonesE.parent !== editor.head) editor.head.add(phonesE);
    PR.flashL.intensity = 0; pages.children.forEach((pv) => pv.rotation.set(0, 0, 0)); BO.shaft.visible = true; BO.top.intensity = 0;
    LO.warm.intensity = 0; LO.warm2.intensity = 0; LO.signG.visible = false; LO.cart.position.set(14, 0, 3.4); LO.cart.rotation.y = 0.3;
    CR.old.visible = false; CR.dark.visible = false; CR.green.visible = true; CR.rubble.visible = true; CR.crane.visible = true; CR.dust.visible = true;
    phonesE.scale.setScalar(1.2); ED.chair.position.z = 0.35;
    PR.flashL.position.set(0.3, 2.3, 1.8); LO.hd.visible = true; LO.hd.position.set(7.35, 0.12, -9.2); LO.lcart.visible = false; PR.combo.position.set(2.95, 0, 3.45); PR.combo.lookAt(W3('press', 5.6, 0, 5.3));
//@@FRAME@@
  };
  const after = (t) => { for (const ch of ALL) if (ch._xDrawn !== ch.xKey()) { ch._fk2 = null; ch._fk = null; } };

  const dbg = { you, W3, shots, PR, LO, ED, j1, op, scr, prod, editor, you19, youT, claq, suit };
  return { dbg, sets, shots, cards: CARDS, css: CSS, cine: { whip: 'yaw', sway: 'shot', snapShadows: true, dof: 'auto' }, frame, after };
}
