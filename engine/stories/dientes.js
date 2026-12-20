// "Dientes" (Piratas del Caribe, 2003). Sets, cast, shots and cards for videos/dientes.txt.
// Disney thought its pirate was sinking the film. You are the actor who plays him (a generic toon: long brown hair, a three-
// day beard, a thin moustache). On the shoot (San Vicente, 2002) you put on gold caps, paint black liner round your eyes and
// cross the deck swaying; in the studio's screening room the executives ask whether you are drunk, the big boss shouts that
// you are ruining the film (it reaches you second-hand), they think of subtitling you, the gold teeth horrify them and the
// dentist takes some off. You are not drunk: you copy a 70s rocker (a generic toon, only ever seen inside a tube TV). «If you
// don't like it... fire me». Pirate films were box-office poison and this one comes from a theme-park ride; it makes 654
// million and earns you an Oscar nomination. In 2006 the ride gets figures of your pirate; in 2017 one of them moves too well.
// Nothing from the film or the real ride is recreated: our pirate is our own design (a navy floppy hat with a long green
// feather, loose wavy brown hair with nothing in it, a mustard waistcoat, a bottle-green sash, grey striped trousers, tall
// boots; gold caps and black liner); no red bandana, no beads, no braided goatee, no leather tricorn, no brown coat, no
// compass, no black sails, no skull, no logos, no castle, no ride scenes (no dog with keys, no auction, no burning town), no
// film or ride music. The actor, the executives, the big boss, the rocker, the dentist and the nominees are generic toons
// with no likeness (the actor: no tinted glasses, no felt hat). Every gag text uses the channel lettering (Inter Display 900).
// Sets: the bay (a shooting galleon of our design, turquoise water, palms, a pier, the production launch), the make-up
// trailer (a long mirror under a fluorescent tube, a tube TV), the studio screening room, the big boss's office, the
// dentist's surgery, the studio corridor (flop posters), the ride outside (a generic colonial fort with a queue) and inside
// (a dark canal, boats, the treasure cave: under works in 2006, with visitors in 2017), a 2003 cinema, the box office board,
// a 2004 gala.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { ParametricGeometry } from 'three/addons/geometries/ParametricGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { Character } from '../character.js';
import * as F from '../fruita.js';
import * as K from '../kit.js';
import * as RIG from '../rig.js';
import { makeCamera } from '../shot.js';
import { people } from '../people.js';
import { mesh, toonMat, outline, canvasTex } from '../toon.js';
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
// a tube as raw geometry (rigging lines are merged into one mesh)
const tubeGeo = (a, b, r, seg = 5) => { const d = b.clone().sub(a), L = d.length(); const g = new THREE.CylinderGeometry(r, r, L, seg, 1, true); const q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize()); g.applyQuaternion(q); const m = a.clone().add(b).multiplyScalar(0.5); g.translate(m.x, m.y, m.z); return g; };
const FONT = '"DejaVu Sans", sans-serif', MONO = '"DejaVu Sans Mono", monospace', CH = '"Inter Display", "DejaVu Sans", sans-serif';
const wob = (x, hz = 3, d = 0.3) => (x > 0 ? Math.exp(-x / d) * Math.sin(2 * PI * hz * x) : 0);
const popK = (t, t0, d = 0.25) => { const u = clamp01((t - t0) / d); return u <= 0 ? 0 : u >= 1 ? 1 : 1 + 0.35 * Math.sin(u * PI) * (1 - u) * 2 - (1 - u) * (1 - u) * (1 - u); };
const kf = (t, ks) => { if (t <= ks[0][0]) return ks[0][1]; for (let i = 1; i < ks.length; i++) if (t < ks[i][0]) { const [a, va] = ks[i - 1], [b, vb] = ks[i]; return lerp(va, vb, smooth((t - a) / (b - a))); } return ks[ks.length - 1][1]; };
// an animatronic's jerky motion: holds, then snaps to the next key in 0.07 s with a small overshoot and a servo shiver
const jerk = (t, ks, o = {}) => { const sn = o.snap ?? 0.07; let v = ks[0][1];
  for (let i = 1; i < ks.length; i++) { const [a, va] = ks[i - 1], [b, vb] = ks[i]; if (t >= b) { v = vb; continue; } const x = (t - b + sn) / sn; if (x > 0) v = lerp(va, vb, Math.min(1, x)); else v = va; break; }
  let last = -9, dv = 0; for (let i = 1; i < ks.length; i++) if (t >= ks[i][0]) { last = ks[i][0]; dv = ks[i][1] - ks[i - 1][1]; }
  return v + dv * 0.22 * wob(t - last, 7, 0.09) + (o.shiver ?? 0.004) * Math.sin(t * 61); };
// a looping step pattern for jerky figures (period p, values vs)
const steps = (t, p, vs, ph = 0) => { const n = vs.length, T = ((t + ph) % (p * n) + p * n) % (p * n), i = Math.floor(T / p), x = T - i * p;
  const a = vs[(i + n - 1) % n], b = vs[i], k = clamp01(x / 0.07); return lerp(a, b, k) + (b - a) * 0.2 * wob(x - 0.07, 7, 0.08); };

// ---------------------------------------------------------------- people (generic toons, no likeness)
const WSK = '#f0d2b4', KSK = '#f6dcc4', MSK = '#e2b48c', DSK = '#9a6844', PSK = '#f4dcc8', TAN = '#e6c09a', HAND = '#f0e2cf';
const dress = (top, top2, o = {}) => ({ skin: o.skin || WSK, top, top2, glove: o.glove || HAND, boot: o.boot || '#2a2420', outfit: o.outfit || 'shirt', button: o.button || '#efe8dc', tie: o.tie,
  hair: o.hair, mop: o.mop, mustache: o.mustache, glasses: o.glasses, bob: o.bob, skirt: o.skirt, skirtLen: o.skirt ? (o.skirtLen || 0.42) : undefined, skirtFlare: o.flare,
  blush: o.blush || '#e8a0a0', hatStyle: o.style || null, hat: o.hat, hatTrim: o.trim, shortBeard: o.shortBeard, beard: o.beard, pocket: o.pocket, belt: o.belt, badge: o.badge, cuffs: o.cuffs,
  stubble: o.stubble, thin: o.thin });
const PAL = {
  // you as the pirate: a white loose shirt (the mustard waistcoat, the green sash, the striped trousers, the tall boots, the
  // hat and the hair are built below), tanned skin, a thin moustache and a three-day beard drawn on the face
  pirate: dress('#f4f0e4', '#ddd6c4', { outfit: 'shirt', skin: TAN, glove: '#e8c8a2', mop: '#5a3a22', boot: '#5a3820', button: '#f4f0e4', blush: 'rgba(0,0,0,0)', stubble: '#4a3020', thin: '#2a180e' }),
  // you off camera (2002): the same face, a plain grey T-shirt, a plain cap with no logo
  actor: dress('#8a8e94', '#6e7278', { outfit: 'plain', skin: TAN, glove: '#e8c8a2', mop: '#5a3a22', boot: '#e8e6e0', style: 'cap', hat: '#2e3a30', trim: '#232c24', blush: 'rgba(0,0,0,0)', stubble: '#4a3020', thin: '#2a180e' }),
  // you at the 2004 gala: a dinner jacket (the bow tie below), no gold
  tux: dress('#17171c', '#0e0e12', { outfit: 'suit', tie: '#f4f1ea', skin: TAN, glove: '#e8c8a2', mop: '#5a3a22', boot: '#111114', blush: 'rgba(0,0,0,0)', stubble: '#4a3020', thin: '#2a180e' }),
  // the big boss: tall, in his sixties, white hair combed back, a pale blue shirt with braces (built below), a burgundy tie
  boss: dress('#dfe8f2', '#b8c8da', { outfit: 'shirt', skin: '#f2d4bc', mop: '#f2f2ee', button: '#ffffff', boot: '#2a1e16', blush: '#f0a090' }),
  // the executives of 2002: grey and navy suits, ties, glasses
  exA: dress('#686d78', '#4e535e', { outfit: 'suit', tie: '#b8322a', skin: WSK, mop: '#3a2a1e', glasses: '#1e1e22', boot: '#1a1a1e' }),
  exB: dress('#2f3c5c', '#222c46', { outfit: 'suit', tie: '#e8c040', skin: KSK, mop: '#a87c4a', boot: '#1a1a1e' }),
  exC: dress('#3c3c44', '#2a2a30', { outfit: 'suit', tie: '#3a7ac8', skin: MSK, hair: '#9a9aa0', glasses: '#3a2a20', boot: '#1a1a1e' }),
  exD: dress('#4c5c76', '#3a4860', { outfit: 'suit', tie: '#e8e0d0', skin: PSK, bob: '#3a2416', boot: '#1a1a1e', skirt: '#3a4860', skirtLen: 0.4 }),
  // the crew on the galleon (2002): the assistant (orange T-shirt, a cap over a bob), the sound man (a green T-shirt, a short
  // beard), the camera operator (a navy T-shirt, a cap)
  asst: dress('#ec7c3a', '#c8622a', { outfit: 'plain', skin: KSK, bob: '#3a2416', style: 'cap', hat: '#2a4a7a', trim: '#1e3a62', boot: '#d8d0c0', skirt: '#4a6a8a', skirtLen: 0.3 }),
  sound: dress('#5a8a5a', '#3e6a3e', { outfit: 'plain', skin: MSK, mop: '#2a1e14', shortBeard: '#2a1e14', boot: '#6a5a44' }),
  camop: dress('#2c3c5c', '#1e2c46', { outfit: 'plain', skin: WSK, mop: '#8a6a3a', style: 'cap', hat: '#c8b48a', trim: '#a8946a', boot: '#3a3a3a' }),
  // the dentist (2002): a white tunic, grey hair, glasses
  dentist: dress('#f4f6f8', '#dce4ea', { outfit: 'shirt', skin: PSK, mop: '#9a9aa2', glasses: '#3a3a42', button: '#c8d4de', boot: '#f0f0f0' }),
  // the boy in the 2003 cinema aisle: a cap, a baggy blue T-shirt
  kid: dress('#3a8ad8', '#2a6ab0', { outfit: 'plain', skin: MSK, style: 'cap', hat: '#e8323a', trim: '#b8222a', boot: '#f4f4f4', mop: '#2a1a10' }),
  // the 2003 audience beside the aisle: a woman laughing, a man in a striped polo
  fanW: dress('#c8508a', '#a03a6a', { outfit: 'plain', skin: KSK, bob: '#c8903a', boot: '#2a2a2a' }),
  fanM: dress('#e8dcc0', '#c8b890', { outfit: 'shirt', skin: DSK, mop: '#16120e', button: '#ffffff', boot: '#3a2a1e' }),
  // the gala neighbour: an evening gown
  galaW: dress('#7a1a3a', '#5a1028', { outfit: 'plain', skin: PSK, bob: '#d8b060', skirt: '#7a1a3a', skirtLen: 0.55, flare: 0.4, boot: '#1a1a1a' }),
  // 2006 workers: hi-vis orange, yellow helmets
  wk1: dress('#f08a20', '#d06a10', { outfit: 'plain', skin: MSK, style: 'helmet', hat: '#ffd43b', trim: '#e8b820', boot: '#4a3a2a', shortBeard: '#3a2a1e' }),
  wk2: dress('#f08a20', '#d06a10', { outfit: 'plain', skin: KSK, style: 'helmet', hat: '#f4f4f0', trim: '#d8d8d0', boot: '#4a3a2a', mop: '#c8903a' }),
  // 2017 visitors in the boat: a dad (cap), a girl (pink), a mum (yellow shirt), a teenager (hoodie)
  dad: dress('#3a6a8a', '#2a5070', { outfit: 'plain', skin: WSK, style: 'cap', hat: '#c8323a', trim: '#a8222a', mop: '#3a2a1e', boot: '#e8e8e8' }),
  girl: dress('#f07ab0', '#d05a90', { outfit: 'plain', skin: KSK, bob: '#6a3a1e', boot: '#f4f0f4', skirt: '#f8c0d8', skirtLen: 0.3 }),
  mom: dress('#e8d070', '#c8b050', { outfit: 'shirt', skin: MSK, bob: '#2a1a12', button: '#ffffff', boot: '#e8e8e8' }),
  teen: dress('#2a2a34', '#1e1e26', { outfit: 'hoodie', skin: PSK, mop: '#c8a060', boot: '#e8e8e8' }),
  // the animatronic pirates of the ride (our designs): your pirate's figure (the same costume, a plastic sheen), a stout one in
  // a striped shirt with an eye patch and a blue head scarf, an old one with a grey beard and a knitted cap
  bot2: dress('#f4f0e4', '#c8322a', { outfit: 'plain', skin: '#e0b088', glove: '#d8a880', style: 'scarf', hat: '#2a5aa8', trim: '#1e4080', boot: '#3a2a1e', mustache: '#2a1a10' }),
  bot3: dress('#6a4a2e', '#4e3420', { outfit: 'plain', skin: '#e8c4a0', glove: '#d8b090', style: 'beanie', hat: '#3a6a5a', trim: '#2a4e42', beard: '#c8c8c8', boot: '#2a2a2a' }),
};
const GOLD_ALL = [1, 2, 3, 5, 6], GOLD_SOME = [2, 5];

// ---------------------------------------------------------------- cards
const CSS = `
.sc-pos { position: absolute; }
.sc { font-family: 'Inter Display', Inter, sans-serif; color: #111; transform-origin: 50% 50%; }
.sc.loc { display: flex; flex-direction: column; align-items: flex-start; gap: 12px; transform-origin: 0 50%; }
.sc.loc i { font-style: normal; background: #ffb43a; border: 7px solid #111; border-radius: 24px; padding: 12px 26px 8px; font: 900 58px/1 'Inter Display'; box-shadow: 0 9px 0 rgba(0,0,0,.3); }
.sc.loc i.sm { font-size: 42px; padding: 10px 22px 6px; border-width: 6px; }
.sc.loc i.gd { background: #ffd43b; }
.sc.loc b { font: 900 120px/0.95 'Inter Display'; color: #fff; -webkit-text-stroke: 20px #111; paint-order: stroke fill; letter-spacing: -2px; text-shadow: 0 10px 0 rgba(0,0,0,.35); white-space: nowrap; }
.sc.loc b.xxs { font-size: 72px; -webkit-text-stroke-width: 14px; letter-spacing: -1px; }
.sc.loc b.xs { font-size: 92px; -webkit-text-stroke-width: 17px; }
.sc.loc u { text-decoration: none; display: inline-block; background: #111; color: #ffb43a; border-radius: 16px; padding: 9px 20px 7px; font: 800 36px/1 'Inter Display'; transform: rotate(-2deg); box-shadow: 0 7px 0 rgba(0,0,0,.3); }
.sc.title { text-align: center; }
.sc.title .tt { font: 900 104px/0.92 'Inter Display'; color: #fff; -webkit-text-stroke: 18px #111; paint-order: stroke fill; letter-spacing: -2px; text-shadow: 0 12px 0 rgba(0,0,0,.35); }
.sc.title .tt b { display: inline-block; color: #ffd43b; font-size: 128px; margin-top: 4px; -webkit-text-stroke-width: 21px; }
.sc.title .yr { display: inline-block; background: #e8323a; color: #fff; border: 7px solid #111; border-radius: 24px; padding: 8px 30px 6px; font: 900 60px/1 'Inter Display'; box-shadow: 0 9px 0 rgba(0,0,0,.35); transform: rotate(-3deg); margin-top: 14px; }
.sc.quote { text-align: right; }
.sc.quote .q { display: inline-block; text-align: center; background: #fffaf0; border: 8px solid #111; border-radius: 34px; padding: 22px 34px 18px; box-shadow: 0 12px 0 rgba(0,0,0,.3); font: 900 60px/1.04 'Inter Display'; color: #111; letter-spacing: -1px; }
.sc.quote .q em { font-style: normal; color: #e8323a; }
.sc.quote .by { display: inline-block; margin-top: 14px; background: #111; color: #ffb43a; border-radius: 18px; padding: 10px 22px 8px; font: 800 36px/1 'Inter Display'; transform: rotate(-2deg); }
.sc.chip { text-align: center; }
.sc.chip .c { display: inline-block; background: #3ab0b8; color: #fff; border: 8px solid #111; border-radius: 30px; padding: 12px 34px 8px; font: 900 64px/1 'Inter Display'; letter-spacing: -1px; box-shadow: 0 10px 0 rgba(0,0,0,.35); transform: rotate(-3deg); -webkit-text-stroke: 3px #111; paint-order: stroke fill; }
.sc.money { text-align: center; }
.sc.money .n { display: inline-block; font: 900 190px/0.9 'Inter Display'; color: #ffd43b; -webkit-text-stroke: 24px #111; paint-order: stroke fill; letter-spacing: -6px; text-shadow: 0 14px 0 rgba(0,0,0,.35); }
.sc.money .m { display: inline-block; margin-top: 6px; background: #2a9a4a; color: #fff; border: 8px solid #111; border-radius: 28px; padding: 10px 34px 6px; font: 900 70px/1 'Inter Display'; box-shadow: 0 10px 0 rgba(0,0,0,.35); transform: rotate(-2deg); }
.sc.oscar { text-align: center; }
.sc.oscar i { font-style: normal; display: inline-block; background: #ffd43b; border: 7px solid #111; border-radius: 24px; padding: 10px 26px 6px; font: 900 50px/1 'Inter Display'; box-shadow: 0 9px 0 rgba(0,0,0,.3); }
.sc.oscar b { display: block; margin-top: 8px; font: 900 112px/0.95 'Inter Display'; color: #fff; -webkit-text-stroke: 19px #111; paint-order: stroke fill; letter-spacing: -2px; text-shadow: 0 10px 0 rgba(0,0,0,.35); }
.sc.tag { display: inline-block; font-style: normal; background: #ffb43a; color: #111; border: 6px solid #111; border-radius: 22px; padding: 10px 22px 6px; font: 900 40px/1 'Inter Display'; box-shadow: 0 8px 0 rgba(0,0,0,.3); white-space: nowrap; transform-origin: 0 50%; }
.sc.tag em { font-style: normal; color: #c8323a; }
.sc.oscar u { text-decoration: none; display: inline-block; margin-top: 10px; background: #e8323a; color: #fff; border: 6px solid #111; border-radius: 20px; padding: 8px 24px 6px; font: 900 48px/1 'Inter Display'; transform: rotate(-3deg); }
`;
const CARDS = {
  // on screen from the very first frame (the cue is on the first word, 0.15)
  title: { html: `<div class="tt">PIRATAS DEL<br><b>CARIBE</b></div><div class="yr">2003</div>`, cls: 'title', style: 'left:0; top:56px; width:1080px', anim: 'pop', delay: -0.45 },
  name: { html: `<i class="sm">EL ACTOR DE JACK SPARROW</i><b class="xxs">JOHNNY DEPP</b><u>SAN VICENTE · 2002</u>`, cls: 'loc', style: 'left:52px; top:70px', anim: 'slide' },
  quote: { html: `<div class="q">«¡JOHNNY DEPP<br>ESTÁ <em>ARRUINANDO</em><br>LA PELÍCULA!»</div><br><div class="by">— el gran jefe de Disney, según Depp</div>`, cls: 'quote', style: 'right:40px; top:64px; width:1000px', anim: 'pop' },
  ride: { html: `<div class="c">ATRACCIÓN · 1967</div>`, cls: 'chip', style: 'left:0; top:110px; width:1080px', anim: 'drop', rot: -3, dur: 2.0 },   // gone (42.28) before the whip to premiere
  money: { html: `<div class="n">654</div><br><div class="m">MILLONES $</div>`, cls: 'money', style: 'left:0; top:70px; width:1080px', anim: 'slam', rot: -4, delay: 1.02, dur: 1.48 },   // slams when the reels stop (45.43); gone (47.11) before the whip to oscar
  oscar: { html: `<i>NOMINADO AL ÓSCAR</i><b>MEJOR ACTOR</b><u>2004</u>`, cls: 'oscar', style: 'left:0; top:70px; width:1080px', anim: 'slide', from: 'right' },
};

const sheet = (w, h, mat) => { const g = new THREE.Group(); const p = plane(w, h, mat); g.add(p); const back = plane(w, h, toonMat('#f4f0e4')); back.rotation.y = PI; back.position.z = -0.001; g.add(back); g.userData.face = p; return g; };
const signMat = (map, o = {}) => new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, toneMapped: false, side: THREE.DoubleSide, ...o });
const ceiling = (w, d, col, glow, x, y, z, map) => { const m = mesh(new THREE.PlaneGeometry(w, d), toonMat(col, { emissive: glow, ...(map ? { map } : {}) }), { cast: false, receive: false }); m.rotation.x = PI / 2; m.position.set(x, y, z); return m; };
const beamMat = (col, op = 0.1) => { const t = tex(16, 128, (c, W, H) => { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(255,255,255,0.95)'); g.addColorStop(0.5, 'rgba(255,255,255,0.35)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); });
  return new THREE.MeshBasicMaterial({ color: col, map: t, transparent: true, opacity: op, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, toneMapped: false }); };
// a light beam from a point along a direction (a cone, the bright end at the source)
function beamCone(col, len, r0, r1, op = 0.1) { const g = new THREE.CylinderGeometry(r1, r0, len, 28, 1, true); g.translate(0, -len / 2, 0); g.rotateX(PI / 2); g.scale(1, 1, -1);
  const m = mesh(g, beamMat(col, op), { cast: false, receive: false }); m.renderOrder = 5; return m; }
const aimAt = (o, from, to) => { o.position.copy(from); o.lookAt(to); };
function palm(h = 7, seed = 1) { const g = new THREE.Group(); const n = 8, lean = 0.9 * (hash(seed, 2) - 0.3);
  for (let i = 0; i < n; i++) { const u = i / n; g.add(cylM(0.2 - 0.06 * u, 0.22 - 0.06 * u, h / n + 0.05, '#8a6a44', lean * Math.sin(u * 1.6), (i + 0.5) * h / n, 0, 0.008, 10)); }
  const top = V(lean * Math.sin(1.6), h, 0), fm = toonMat(hash(seed, 5) > 0.5 ? '#3a8a3a' : '#2e7a34', { side: THREE.DoubleSide });
  for (let k = 0; k < 9; k++) { const a = k / 9 * PI * 2 + hash(seed, k), sh = new THREE.Shape(); sh.moveTo(0, 0); sh.quadraticCurveTo(1.6, 0.45, 3.2, -0.2); sh.quadraticCurveTo(1.6, -0.1, 0, 0);
    const f = outline(mesh(new THREE.ShapeGeometry(sh, 8), fm), 0.02); const piv = new THREE.Group(); piv.position.copy(top); piv.rotation.set(0, a, -0.35 - 0.3 * hash(seed, k + 9)); piv.add(f); f.rotation.x = PI / 2 * 0.2; g.add(piv); }
  g.add(ball(0.32, '#5a4a2a', top.x, top.y - 0.2, top.z, 0.01)); return g; }
// a fisherman's hut: plank walls on short stilts, a thatched roof, a dark door
function hut(seed = 1) { const g = new THREE.Group(), w = 3 + hash(seed, 1), d = 2.6 + hash(seed, 2) * 0.8, wall = ['#c8a06a', '#d8b884', '#b88a5a', '#e0c89a'][seed % 4];
  for (const [x, z] of [[-w / 2, -d / 2], [w / 2, -d / 2], [-w / 2, d / 2], [w / 2, d / 2]]) g.add(cylM(0.09, 0.1, 0.8, '#6a4a2a', x, 0.4, z, 0.004, 8));
  g.add(box(w, 2.0, d, toonMat('#ffffff', { map: rtex(128, 128, woodDraw(wall, 'rgba(60,40,20,0.5)', 6), 1, 1) }), 0, 1.8, 0, 0.012));
  const roof = outline(mesh(new THREE.ConeGeometry(Math.max(w, d) * 0.82, 1.8, 4), toonMat('#c8a858')), 0.014); roof.rotation.y = PI / 4; roof.scale.set(w / Math.max(w, d), 1, d / Math.max(w, d)); roof.position.y = 3.7; g.add(roof);
  g.add(box(0.8, 1.4, 0.05, '#4a2e1a', 0.3, 1.5, d / 2 + 0.02, 0.004)); g.add(box(0.7, 0.5, 0.05, '#2a3a4a', -0.9, 2.0, d / 2 + 0.02, 0.004)); return g; }

// ---- our galleon (bow +x, ship-local): a green hull with an ochre band and painted gun ports, a raised quarterdeck (stern)
// and forecastle (bow), three masts with billowed, patched cream sails, a bowsprit with a jib, shrouds and stays
const HW = (x) => 2.6 * (x > 2 ? Math.sqrt(Math.max(0, 1 - ((x - 2) / 7.8) ** 2)) : x < -6 ? 1 - 0.25 * ((-6 - x) / 3.4) ** 2 : 1);
const HTOP = (x) => 2.45 + 1.05 * sstep(-3.5, -5.5, x) + 0.8 * sstep(4.5, 6.5, x);
const HKEEL = (x) => -1.8 + 0.7 * sstep(6, 9.8, x);
const DECK = (x) => (x < -5 ? 2.5 : x > 6 ? 2.3 : 1.5);
const sailGeo = (w, h, bul, taper = 0) => { const g = new THREE.PlaneGeometry(w, h, 12, 8), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), u = x / w + 0.5, v = y / h + 0.5; p.setXYZ(i, x * (1 - taper * (1 - v)), y, bul * Math.sin(PI * u) * Math.sin(PI * (0.12 + 0.8 * v))); }
  g.computeVertexNormals(); return g; };
function galleon() {
  const g = new THREE.Group(), P = {};
  const hullT = tex(1024, 512, hullDraw); hullT.wrapS = THREE.RepeatWrapping; hullT.repeat.set(2, 1);
  const hull = new ParametricGeometry((u, v, T) => { const x = lerp(-9.4, 9.8, u), th = v * PI, w = HW(x), top = HTOP(x) + 0.02, kl = HKEEL(x), s = Math.sin(th);
    T.set(x, top - (top - kl) * Math.pow(s, 0.55), w * Math.cos(th) * (1 - 0.05 * s)); }, 56, 28);
  g.add(outline(mesh(hull, toonMat('#ffffff', { map: hullT, side: THREE.DoubleSide })), 0.02));
  // the stern transom with its windows
  { const sh = new THREE.Shape(); for (let i = 0; i <= 20; i++) { const th = i / 20 * PI, w = HW(-9.4), top = HTOP(-9.4) + 0.02, kl = HKEEL(-9.4), s = Math.sin(th), z = w * Math.cos(th) * (1 - 0.05 * s), y = top - (top - kl) * Math.pow(s, 0.55); i ? sh.lineTo(z, y) : sh.moveTo(z, y); }
    const tr = outline(mesh(new THREE.ShapeGeometry(sh), toonMat('#ffffff', { map: tex(256, 256, (c, W, H) => { c.fillStyle = '#2e6a4e'; c.fillRect(0, 0, W, H); c.fillStyle = '#d8a440'; c.fillRect(0, 0, W, H * 0.4);
      for (let i = 0; i < 4; i++) { c.fillStyle = '#1e1a14'; c.fillRect(W * (0.18 + i * 0.17), H * 0.1, W * 0.12, H * 0.16); c.fillStyle = '#f8e8a0'; c.fillRect(W * (0.19 + i * 0.17), H * 0.11, W * 0.1, H * 0.14); }
      c.fillStyle = '#1e1a14'; c.fillRect(0, H * 0.4, W, 6); }), side: THREE.DoubleSide })), 0.012);
    tr.rotation.y = -PI / 2; tr.position.x = -9.4; g.add(tr);
    // the stern texture maps x,y of the shape: scale the UVs to the shape box
    const uv = tr.geometry.attributes.uv, pp = tr.geometry.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, pp.getX(i) / (2 * HW(-9.4)) + 0.5, (pp.getY(i) - HKEEL(-9.4)) / (HTOP(-9.4) - HKEEL(-9.4))); }
  // decks (shapes from the hull outline)
  const deckT = (rx) => rtex(256, 256, deckDraw, rx, 1);
  const deckShape = (x0, x1, y, inset = 0.06) => { const sh = new THREE.Shape(), n = 24; for (let i = 0; i <= n; i++) { const x = lerp(x0, x1, i / n); i ? sh.lineTo(x, HW(x) - inset) : sh.moveTo(x, HW(x) - inset); } for (let i = n; i >= 0; i--) { const x = lerp(x0, x1, i / n); sh.lineTo(x, -HW(x) + inset); }
    const geo = new THREE.ShapeGeometry(sh); geo.rotateX(PI / 2); const uv = geo.attributes.uv, pp = geo.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, pp.getX(i) / 3, pp.getZ(i) / 3);
    const m = mesh(geo, toonMat('#ffffff', { map: deckT(1), side: THREE.DoubleSide }), { cast: false }); m.position.y = y; g.add(m); return m; };
  deckShape(-5.05, 6.05, 1.5); deckShape(-9.35, -5.0, 2.5); deckShape(6.0, 9.75, 2.3);
  // the inner bulwark lining and the cap rail
  const wood = toonMat('#9a6a3a', { side: THREE.DoubleSide });
  for (const s of [-1, 1]) {
    const lin = new ParametricGeometry((u, v, T) => { const x = lerp(-9.35, 9.7, u); T.set(x, lerp(DECK(x) - 0.02, HTOP(x), v), s * (HW(x) - 0.08)); }, 60, 1);
    g.add(mesh(lin, wood, { cast: false }));
    const pts = []; for (let i = 0; i <= 40; i++) { const x = lerp(-9.4, 9.75, i / 40); pts.push(V(x, HTOP(x) + 0.05, s * (HW(x) - 0.02))); }
    g.add(outline(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 120, 0.075, 6, false), toonMat('#5a3a22')), 0.008));
  }
  // the break walls of the quarterdeck and the forecastle (doors), ladders, rails along their edges
  { const wallT = rtex(256, 128, woodDraw('#b07a44', 'rgba(60,30,10,0.5)', 6), 2, 1);
    const qb = box(0.14, 1.0, 2 * HW(-5) - 0.2, toonMat('#ffffff', { map: wallT }), -5.0, 2.0, 0, 0.01); g.add(qb);
    g.add(box(0.06, 0.78, 0.7, '#3a2414', -4.91, 1.9, -0.5, 0.004)); g.add(ball(0.03, '#c89a3a', -4.87, 1.9, -0.25, 0.002, 8));
    for (const z of [0.8, 1.7]) { g.add(box(0.05, 0.3, 0.4, '#2a3a4a', -4.92, 2.1, z, 0.004)); }
    const fb = box(0.14, 0.8, 2 * HW(6) - 0.2, toonMat('#ffffff', { map: wallT }), 6.0, 1.9, 0, 0.01); g.add(fb);
    g.add(box(0.06, 0.66, 0.66, '#3a2414', 5.92, 1.84, 0.7, 0.004));
    // the quarterdeck ladder (starboard side, steps going up aft)
    for (let i = 0; i < 4; i++) g.add(box(0.3, 0.06, 0.8, '#8a5a30', -4.45 - i * 0.18 + 0.4, 1.7 + i * 0.22, 1.7, 0.004));
    for (const z of [1.28, 2.12]) g.add(tube(V(-3.6, 1.5, z), V(-4.95, 2.55, z), 0.035, '#6a4426', 0.004, 6));
    for (let i = 0; i < 3; i++) g.add(box(0.3, 0.06, 0.7, '#8a5a30', 5.55 - i * 0.0 + 0.05 - i * 0.16 + 0.32, 1.66 + i * 0.22, -1.5, 0.004));
    // the quarterdeck front rail (balusters) and the forecastle aft rail
    for (const [x, y, z0, z1] of [[-5.05, 2.5, -2.4, 0.9], [6.05, 2.3, -1.0, 2.0]]) { g.add(tube(V(x, y + 0.75, z0), V(x, y + 0.75, z1), 0.045, '#5a3a22', 0.004, 6)); for (let z = z0; z <= z1 + 0.01; z += 0.3) g.add(cylM(0.03, 0.035, 0.75, '#8a5a30', x, y + 0.37, z, 0.003, 6)); }
  }
  // masts, tops, yards, sails
  const spar = '#7a5434', SP = toonMat(spar);
  // the courses (lowest sails) are furled on their yards: the ship lies at anchor and the deck stays open for the camera
  const masts = [[4.2, 1.5, 12.5, [[5.0, 8, 3.4, 1], [8.9, 6.2, 3.3]]], [-0.6, 1.5, 15, [[6.0, 9.2, 4.0, 1], [10.6, 7.2, 4.0], [13.4, 4.8, 2.3]]], [-7.0, 2.5, 9.5, [[6.2, 5.4, 3.0]]]];
  P.sails = []; P.masts = [];
  masts.forEach(([x, y0, h, yards], mi) => {
    g.add(cylM(0.24, 0.13, h, SP, x, y0 + h / 2, 0, 0.01, 12));
    g.add(cylM(0.9, 0.9, 0.14, '#6a4628', x, y0 + h * 0.58, 0, 0.008, 18));
    for (let k = 0; k < 8; k++) { const a = k / 8 * PI * 2; g.add(cylM(0.025, 0.025, 0.4, '#5a3a22', x + Math.cos(a) * 0.85, y0 + h * 0.58 + 0.2, Math.sin(a) * 0.85, 0, 5)); }
    yards.forEach(([yy, w, sh, furled], yi) => {
      const yd = cylM(0.1, 0.1, w + 0.6, SP, x, y0 + yy, 0, 0.006, 8); yd.rotation.x = PI / 2; g.add(yd);
      if (furled) { const fr = outline(mesh(new THREE.CapsuleGeometry(0.2, w - 0.6, 4, 12), toonMat('#efe4c8')), 0.01); fr.rotation.x = PI / 2; fr.position.set(x + 0.05, y0 + yy - 0.22, 0); g.add(fr);
        for (let k = 0; k < 5; k++) { const gs = mesh(new THREE.TorusGeometry(0.21, 0.02, 4, 12), toonMat('#8a6a44')); gs.position.set(x + 0.05, y0 + yy - 0.22, -w / 2 + 0.6 + k * (w - 1.2) / 4); gs.rotation.y = PI / 2; g.add(gs); } return; }
      const sm = toonMat('#ffffff', { map: tex(256, 192, sailDraw(mi * 7 + yi * 3 + 1)), side: THREE.DoubleSide });
      const sl = outline(mesh(sailGeo(w, sh, 0.7 + 0.1 * sh, 0.06), sm), 0.012); sl.rotation.y = PI / 2; sl.position.set(x + 0.08, y0 + yy - sh / 2 - 0.05, 0); g.add(sl); P.sails.push(sl);
    });
    P.masts.push({ x, y0, h });
  });
  // the bowsprit and the jib
  g.add(tube(V(8.6, 2.9, 0), V(14.2, 4.8, 0), 0.15, spar, 0.008, 10));
  { const jg = new THREE.BufferGeometry(); jg.setAttribute('position', new THREE.Float32BufferAttribute([13.8, 4.6, 0, 4.4, 13.2, 0, 7.6, 3.3, 0], 3)); jg.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 1, 1, 0], 2)); jg.computeVertexNormals();
    const jib = outline(mesh(jg, toonMat('#ffffff', { map: tex(128, 128, sailDraw(31)), side: THREE.DoubleSide })), 0.01); g.add(jib); }
  // rigging: shrouds to the rails, ratlines, stays (one merged mesh)
  { const L = [], r = 0.022;
    for (const { x, y0, h } of P.masts) { const top = V(x, y0 + h * 0.58, 0);
      for (const s of [-1, 1]) { const feet = [-1.2, -0.6, 0, 0.6].map((dx) => V(x + dx - 0.6, HTOP(x + dx - 0.6) + 0.05, s * HW(x + dx - 0.6)));
        for (const f of feet) L.push(tubeGeo(top.clone().add(V(0, 0, s * 0.8)), f, r));
        for (let k = 1; k < 9; k++) { const u = k / 9, a = feet[0].clone().lerp(top.clone().add(V(0, 0, s * 0.8)), u), b = feet[3].clone().lerp(top.clone().add(V(0, 0, s * 0.8)), u); L.push(tubeGeo(a, b, 0.012, 4)); }
        L.push(tubeGeo(V(x, y0 + h * 0.95, 0), V(x - 1.8, HTOP(x - 1.8), s * HW(x - 1.8)), r)); } }
    L.push(tubeGeo(V(-0.6, 1.5 + 14.2, 0), V(4.2, 1.5 + 6, 0), r)); L.push(tubeGeo(V(4.2, 1.5 + 12, 0), V(14.0, 4.75, 0), r)); L.push(tubeGeo(V(-7.0, 2.5 + 9, 0), V(-0.6, 1.5 + 9, 0), r)); L.push(tubeGeo(V(4.2, 1.5 + 8.6, 0), V(9.6, 3.0, 0), r));
    g.add(mesh(mergeGeometries(L), toonMat('#2a2218'), { cast: false })); }
  // deck furniture: the wheel, the capstan, the hatch, barrels, coiled ropes, stern lanterns, a bell
  { const wh = new THREE.Group(); wh.position.set(-7.8, 2.5, 0); g.add(wh); wh.add(box(0.3, 0.9, 0.3, '#6a4628', 0, 0.45, 0, 0.006)); const wl = new THREE.Group(); wl.position.set(0.2, 1.05, 0); wl.rotation.y = PI / 2; wh.add(wl);
    wl.add(outline(mesh(new THREE.TorusGeometry(0.45, 0.04, 8, 24), toonMat('#8a5a30')), 0.004)); for (let k = 0; k < 8; k++) { const sp = cylM(0.022, 0.022, 1.2, '#8a5a30', 0, 0, 0, 0.002, 5); sp.rotation.z = k / 8 * PI; wl.add(sp); }
    P.capstan = new THREE.Group(); P.capstan.position.set(-2.6, 1.5, 0); g.add(P.capstan); P.capstan.add(cylM(0.36, 0.42, 0.6, '#8a5a30', 0, 0.3, 0, 0.008, 14)); P.capstan.add(cylM(0.46, 0.46, 0.12, '#6a4628', 0, 0.64, 0, 0.006, 14));
    for (let k = 0; k < 4; k++) { const b = cylM(0.04, 0.04, 1.5, '#9a6a3a', 0, 0.36, 0, 0.003, 6); b.rotation.set(PI / 2, k * PI / 4, 0); P.capstan.add(b); }
    g.add(box(1.7, 0.22, 1.5, toonMat('#ffffff', { map: rtex(128, 128, tileDraw('#7a5432', '#3a2414', 6), 1, 1) }), 1.6, 1.61, 0, 0.008));
    for (const [x, z, s] of [[5.2, 1.7, 1], [5.6, 1.15, 0.9], [-4.4, -1.7, 1], [-4.4, -1.05, 0.85], [7.6, -1.2, 0.8]]) { const b = cylM(0.3 * s, 0.26 * s, 0.75 * s, '#9a6a3a', x, DECK(x) + 0.375 * s, z, 0.008, 14); g.add(b); for (const dy of [-0.25, 0.25]) g.add(cylM(0.31 * s, 0.31 * s, 0.05, '#3a3a3a', x, DECK(x) + 0.375 * s + dy * s, z, 0, 14)); }
    for (const [x, z] of [[2.9, -1.9], [-3.6, 1.9], [7.0, 1.6]]) { const c = mesh(new THREE.TorusGeometry(0.28, 0.07, 6, 16), toonMat('#c8a870')); c.rotation.x = PI / 2; c.position.set(x, DECK(x) + 0.07, z); g.add(c); const c2 = c.clone(); c2.scale.setScalar(0.7); c2.position.y += 0.1; g.add(c2); }
    for (const z of [-1.4, 1.4]) { g.add(cylM(0.02, 0.02, 0.6, '#3a2a1a', -9.5, 4.0, z, 0.002, 5)); g.add(box(0.26, 0.36, 0.26, '#2a2a2a', -9.6, 3.6, z, 0.006)); g.add(mesh(new THREE.BoxGeometry(0.18, 0.26, 0.18), glowMat('#ffe4a0'), { cast: false }).translateX(-9.6).translateY(3.6).translateZ(z)); }
  }
  return { g, P };
}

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
const carpetDraw = (base) => (c, W, H) => { c.fillStyle = base; c.fillRect(0, 0, W, H); for (let i = 0; i < 1600; i++) { c.fillStyle = hash(i, 3) > 0.5 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.08)'; c.fillRect(hash(i, 1) * W, hash(i, 2) * H, 3, 3); } };
const woodDraw = (base, line, n = 8) => (c, W, H) => { c.fillStyle = base; c.fillRect(0, 0, W, H); for (let i = 0; i < n; i++) { c.fillStyle = hash(i, 4) > 0.5 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.07)'; c.fillRect(0, i * H / n, W, H / n); c.fillStyle = line; c.fillRect(0, i * H / n, W, 3); c.fillRect(hash(i, 5) * W, i * H / n, 3, H / n); }
  c.strokeStyle = 'rgba(0,0,0,0.08)'; c.lineWidth = 1.5; for (let i = 0; i < 30; i++) { const y = hash(i, 9) * H; c.beginPath(); c.moveTo(0, y); for (let x = 0; x <= W; x += 16) c.lineTo(x, y + 3 * Math.sin(x * 0.03 + i)); c.stroke(); } };
const concreteDraw = (base, seed = 1) => (c, W, H) => { c.fillStyle = base; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 260; i++) { c.fillStyle = `rgba(${hash(i, seed) > 0.5 ? '255,255,255' : '0,0,0'},${0.03 + 0.05 * hash(i, seed + 1)})`; c.beginPath(); c.arc(hash(i, seed + 2) * W, hash(i, seed + 3) * H, 2 + 8 * hash(i, seed + 4), 0, 7); c.fill(); } };
const plasterDraw = (base) => (c, W, H) => { c.fillStyle = base; c.fillRect(0, 0, W, H); for (let i = 0; i < 700; i++) { c.fillStyle = hash(i, 5) > 0.5 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.05)'; c.fillRect(hash(i, 6) * W, hash(i, 7) * H, 3, 3); } };
const tileDraw = (base, grout, n = 8, alt) => (c, W, H) => { c.fillStyle = base; c.fillRect(0, 0, W, H); if (alt) { c.fillStyle = alt; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) if ((i + j) % 2) c.fillRect(i * W / n, j * H / n, W / n, H / n); } c.fillStyle = grout; for (let i = 0; i <= n; i++) { c.fillRect(i * W / n - 1, 0, 2, H); c.fillRect(0, i * H / n - 1, W, 2); } };
const stripeDraw = (a, b, n = 8, vert = true) => (c, W, H) => { c.fillStyle = a; c.fillRect(0, 0, W, H); c.fillStyle = b; for (let i = 0; i < n; i++) { if (vert) c.fillRect((i + 0.3) * W / n, 0, W / n * 0.35, H); else c.fillRect(0, (i + 0.3) * H / n, W, H / n * 0.35); } };
const curtainDraw = (a, b, n = 18) => (c, W, H) => { for (let x = 0; x < W; x++) { const k = 0.5 + 0.5 * Math.sin(x / W * PI * n); c.fillStyle = new THREE.Color(a).lerp(new THREE.Color(b), k).getStyle(); c.fillRect(x, 0, 1, H); } };
const signDraw = (s, bg, fg, sub, font = FONT) => (c, W, H) => { c.fillStyle = bg; c.fillRect(0, 0, W, H); c.strokeStyle = fg; c.lineWidth = Math.max(4, H / 18); c.strokeRect(H / 18, H / 18, W - H / 9, H - H / 9);
  fitLetter(c, s, W / 2, sub ? H * 0.4 : H / 2 + 3, W * 0.84, H * (sub ? 0.4 : 0.56), fg, font); if (sub) fitLetter(c, sub, W / 2, H * 0.74, W * 0.8, H * 0.2, fg, FONT, 700); };
const waterDraw = (deep, light, foam = 'rgba(255,255,255,0.55)', n = 60) => (c, W, H) => {
  c.fillStyle = deep; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 44; i++) { c.fillStyle = light; c.globalAlpha = 0.38; c.beginPath(); c.ellipse(hash(i, 1) * W, hash(i, 2) * H, 40 + hash(i, 3) * 60, 10 + hash(i, 4) * 12, 0, 0, 7); c.fill(); }
  c.globalAlpha = 1; c.strokeStyle = foam; c.lineCap = 'round';
  for (let i = 0; i < n; i++) { const x = hash(i, 5) * W, y = hash(i, 6) * H, l = 14 + hash(i, 7) * 30; c.lineWidth = 3 + hash(i, 8) * 3; c.beginPath(); c.moveTo(x - l, y); c.quadraticCurveTo(x, y - 7, x + l, y); c.stroke(); } };
// the galleon's hull: bands mirrored about the keel (v 0.5): ochre top with gun ports, black wales, green below
const hullDraw = (c, W, H) => { c.fillStyle = '#2e6a4e'; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 26; i++) { c.fillStyle = 'rgba(0,0,0,0.08)'; c.fillRect(0, i * H / 26, W, 2); }
  for (const [y0, y1] of [[0, 0.13], [0.87, 1]]) { c.fillStyle = '#d8a440'; c.fillRect(0, y0 * H, W, (y1 - y0) * H); }
  for (const y of [0.03, 0.135, 0.165, 0.835, 0.865, 0.97]) { c.fillStyle = '#1e1a14'; c.fillRect(0, y * H - 3, W, 6); }
  for (const yc of [0.075, 0.925]) for (let i = 0; i < 9; i++) { const x = (0.14 + i * 0.085) * W; c.fillStyle = '#7a2a1a'; c.fillRect(x - 13, yc * H - 11, 26, 22); c.fillStyle = '#1a1210'; c.fillRect(x - 9, yc * H - 7, 18, 14); }
  c.fillStyle = 'rgba(255,255,255,0.06)'; for (let i = 0; i < 40; i++) c.fillRect(hash(i, 3) * W, hash(i, 4) * H, 30, 2);
  c.fillStyle = '#2a2a24'; c.fillRect(0, 0.42 * H, W, 0.16 * H); };
const deckDraw = (c, W, H) => { c.fillStyle = '#b8925e'; c.fillRect(0, 0, W, H); const n = 12; for (let i = 0; i < n; i++) { c.fillStyle = hash(i, 2) > 0.5 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.06)'; c.fillRect(i * W / n, 0, W / n, H); c.fillStyle = '#7a5a34'; c.fillRect(i * W / n, 0, 2, H); for (let k = 0; k < 3; k++) c.fillRect(i * W / n, hash(i, k + 5) * H, W / n, 2); }
  c.fillStyle = 'rgba(60,40,20,0.5)'; for (let i = 0; i < 60; i++) { c.beginPath(); c.arc(hash(i, 8) * W, hash(i, 9) * H, 1.6, 0, 7); c.fill(); } };
// patched cream sail canvas
const sailDraw = (seed = 1) => (c, W, H) => { c.fillStyle = '#f0e6cc'; c.fillRect(0, 0, W, H); c.strokeStyle = 'rgba(120,100,70,0.35)'; c.lineWidth = 2; for (let i = 1; i < 7; i++) { c.beginPath(); c.moveTo(i * W / 7, 0); c.lineTo(i * W / 7, H); c.stroke(); }
  for (let i = 0; i < 4; i++) { const x = hash(i, seed) * W * 0.7 + W * 0.1, y = hash(i, seed + 3) * H * 0.7 + H * 0.1, w = 30 + hash(i, seed + 5) * 40, h = 24 + hash(i, seed + 6) * 34; c.fillStyle = ['#e4d4ac', '#d8c8a0', '#ece0c0', '#dccc9c'][i]; c.fillRect(x, y, w, h); c.setLineDash([4, 4]); c.strokeStyle = 'rgba(90,70,40,0.6)'; c.strokeRect(x, y, w, h); c.setLineDash([]); }
  c.fillStyle = 'rgba(0,0,0,0.12)'; c.fillRect(0, 0, W, 6); c.fillRect(0, H - 8, W, 8); };
// tropical sky view for windows (the make-up trailer): a beach with palms
const beachViewDraw = (c, W, H) => { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#5ab0e8'); g.addColorStop(0.55, '#c8ecf4'); g.addColorStop(0.56, '#2ab0b8'); g.addColorStop(0.72, '#5ad0c8'); g.addColorStop(0.73, '#f0dca8'); g.addColorStop(1, '#e8c890'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.fillStyle = '#fff'; for (let i = 0; i < 4; i++) { c.globalAlpha = 0.8; c.beginPath(); c.ellipse(hash(i, 2) * W, H * (0.12 + 0.15 * hash(i, 3)), 30 + 20 * hash(i, 4), 10, 0, 0, 7); c.fill(); } c.globalAlpha = 1;
  for (const [x, h, l] of [[0.18, 0.6, -1], [0.8, 0.7, 1], [0.92, 0.5, 1]]) { c.strokeStyle = '#6a4a2a'; c.lineWidth = 6; c.beginPath(); c.moveTo(W * x, H * 0.95); c.quadraticCurveTo(W * (x + 0.04 * l), H * 0.6, W * (x + 0.06 * l), H * (0.95 - h * 0.6)); c.stroke();
    c.fillStyle = '#3a8a3a'; for (let k = 0; k < 7; k++) { const a = k / 7 * PI * 2; c.save(); c.translate(W * (x + 0.06 * l), H * (0.95 - h * 0.6)); c.rotate(a); c.beginPath(); c.ellipse(22, 0, 24, 6, 0.2, 0, 7); c.fill(); c.restore(); } }
  c.fillStyle = '#2e6a4e'; c.fillRect(W * 0.42, H * 0.47, W * 0.18, H * 0.06); c.fillStyle = '#d8a440'; c.fillRect(W * 0.42, H * 0.47, W * 0.18, H * 0.02); c.strokeStyle = '#4a3a2a'; c.lineWidth = 3; for (const x of [0.47, 0.54]) { c.beginPath(); c.moveTo(W * x, H * 0.47); c.lineTo(W * x, H * 0.2); c.stroke(); }
  c.fillStyle = '#f0e6cc'; for (const x of [0.47, 0.54]) { c.fillRect(W * x - 14, H * 0.24, 28, 18); c.fillRect(W * x - 11, H * 0.33, 22, 16); } };

// ---- the pirate on screens (our design, drawn): feet at (x, y), s = metres-to-pixels; y up is negative.
// o: sway (rad), walk (0..1) and step (phase), armR / armL [upper, fore] (rad from straight down, + outwards), talk (0..1),
// grin (0..1), gold (count), look, blink, hatTilt
function pirateArt(c, x, y, s, o = {}) {
  c.save(); c.translate(x, y); c.scale(s, s); c.rotate(o.sway || 0);
  c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = '#111'; const LW = 0.05; c.lineWidth = LW;
  const ph = o.step || 0, wk = o.walk ?? 0;
  // legs: grey striped trousers, tall brown boots
  for (const sd of [-1, 1]) { const a = wk * 0.32 * Math.sin(ph + (sd > 0 ? PI : 0));
    c.save(); c.translate(sd * 0.17, -1.02); c.rotate(a);
    c.fillStyle = '#a2a4aa'; c.beginPath(); c.roundRect(-0.13, 0, 0.26, 0.56, 0.08); c.fill(); c.save(); c.clip(); c.fillStyle = '#6a6c74'; for (let i = -2; i <= 2; i++) c.fillRect(i * 0.07 - 0.012, 0, 0.026, 0.56); c.restore(); c.stroke();
    c.fillStyle = '#5a3820'; c.beginPath(); c.roundRect(-0.15, 0.46, 0.3, 0.5, 0.06); c.fill(); c.stroke(); c.fillStyle = '#6e4628'; c.beginPath(); c.roundRect(-0.17, 0.44, 0.34, 0.1, 0.04); c.fill(); c.stroke();
    c.fillStyle = '#4a2e18'; c.beginPath(); c.ellipse(sd * 0.04, 0.97, 0.2, 0.08, 0, 0, 7); c.fill(); c.stroke(); c.restore(); }
  // arms (behind the torso when they hang): a white sleeve, a hand with three fingers
  const arm = (sd, A) => { const [a1, a2] = A || [0.15, 0.2]; c.save(); c.translate(sd * 0.34, -1.74); c.rotate(-sd * a1);
    c.lineWidth = 0.2; c.strokeStyle = '#111'; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 0.44); c.stroke(); c.lineWidth = 0.13; c.strokeStyle = '#f4f0e4'; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 0.44); c.stroke();
    c.translate(0, 0.44); c.rotate(-sd * a2); c.lineWidth = 0.17; c.strokeStyle = '#111'; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 0.38); c.stroke(); c.lineWidth = 0.11; c.strokeStyle = '#f4f0e4'; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 0.38); c.stroke();
    c.translate(0, 0.44); c.lineWidth = LW; c.strokeStyle = '#111'; c.fillStyle = '#e8c8a2';
    for (let k = -1; k <= 1; k++) { c.save(); c.rotate(k * 0.45); c.beginPath(); c.roundRect(-0.025, 0.02, 0.05, 0.13, 0.025); c.fill(); c.stroke(); c.restore(); }
    c.beginPath(); c.arc(0, 0, 0.09, 0, 7); c.fill(); c.stroke(); c.restore(); };
  arm(-1, o.armR); arm(1, o.armL);
  // torso: the shirt, the mustard waistcoat, the green sash
  c.fillStyle = '#f4f0e4'; c.beginPath(); c.roundRect(-0.36, -1.86, 0.72, 0.92, 0.16); c.fill(); c.stroke();
  c.fillStyle = '#d8a43a'; for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(sd * 0.06, -1.82); c.lineTo(sd * 0.35, -1.8); c.lineTo(sd * 0.36, -1.02); c.lineTo(sd * 0.04, -1.02); c.lineTo(sd * 0.12, -1.4); c.closePath(); c.fill(); c.stroke(); }
  c.fillStyle = '#c8a050'; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(0.1, -1.6 + i * 0.16, 0.025, 0, 7); c.fill(); }
  c.fillStyle = '#1e6a3e'; c.beginPath(); c.roundRect(-0.38, -1.08, 0.76, 0.16, 0.05); c.fill(); c.stroke(); c.beginPath(); c.moveTo(0.22, -0.98); c.lineTo(0.3, -0.62); c.lineTo(0.38, -0.66); c.lineTo(0.32, -0.98); c.closePath(); c.fill(); c.stroke();
  // the head: hair behind, the face, the floppy hat with its feather
  const hy = -2.28, R = 0.46;
  c.fillStyle = '#5a3a22'; c.beginPath(); c.moveTo(-0.5, hy - 0.1); c.quadraticCurveTo(-0.62, hy + 0.5, -0.44, hy + 0.66); c.lineTo(0.44, hy + 0.66); c.quadraticCurveTo(0.62, hy + 0.5, 0.5, hy - 0.1); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#e6c09a'; c.beginPath(); c.arc(0, hy, R, 0, 7); c.fill(); c.stroke();
  // three-day beard and the thin moustache
  c.fillStyle = 'rgba(70,45,30,0.3)'; for (let i = 0; i < 40; i++) { const a = PI * (0.1 + 0.8 * hash(i, 3)), r = R * (0.62 + 0.3 * hash(i, 4)); c.beginPath(); c.arc(Math.cos(a) * r, hy + Math.sin(a) * r, 0.012, 0, 7); c.fill(); }
  const gold = o.gold ?? 5, talk = o.talk || 0, grin = o.grin || 0, op = Math.max(talk, grin);
  // the mouth: a grin with the gold caps
  const mw = 0.16 + 0.08 * grin, mh = 0.05 + 0.13 * op, my = hy + 0.2;
  if (op > 0.05) { c.fillStyle = '#4a1416'; c.beginPath(); c.moveTo(-mw, my - 0.03 * grin); c.quadraticCurveTo(0, my + 0.03, mw, my - 0.03 * grin); c.bezierCurveTo(mw * 0.85, my + mh * 1.3, -mw * 0.85, my + mh * 1.3, -mw, my - 0.03 * grin); c.closePath(); c.fill();
    c.save(); c.clip(); const n = 6; for (let i = 0; i < n; i++) { const tx = -mw + (i + 0.5) * 2 * mw / n, g = [1, 2, 4].slice(0, Math.min(3, gold)).includes(i) || (gold > 3 && i === 3) || (gold > 4 && i === 0);
      c.fillStyle = g ? '#f2b830' : '#fbf8f0'; c.fillRect(tx - mw / n + 0.004, my - 0.06, 2 * mw / n - 0.008, 0.1); if (g) { c.fillStyle = '#fff4b0'; c.fillRect(tx - mw / n * 0.5, my - 0.02, mw / n * 0.4, 0.03); } }
    c.restore(); c.lineWidth = 0.04; c.stroke(); }
  else { c.lineWidth = 0.04; c.beginPath(); c.moveTo(-0.15, my); c.quadraticCurveTo(0, my + 0.06, 0.16, my - 0.03); c.stroke(); }
  c.strokeStyle = '#3a2416'; c.lineWidth = 0.035; for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(sd * 0.02, my - 0.07); c.quadraticCurveTo(sd * 0.12, my - 0.1, sd * 0.2, my - 0.03); c.stroke(); }
  // eyes: whites, black liner rings with a wing, pupils; cocky half lids
  c.strokeStyle = '#111';
  for (const sd of [-1, 1]) { const ex = sd * 0.17, ey = hy - 0.06; c.fillStyle = '#e6e0d4'; c.beginPath(); c.ellipse(ex, ey, 0.11, 0.12, 0, 0, 7); c.fill();
    c.fillStyle = '#111'; c.beginPath(); c.arc(ex + (o.look || 0) * 0.035, ey + 0.02, 0.059, 0, 7); c.fill();
    const lid = Math.max(0.35, o.blink || 0); c.fillStyle = '#e6c09a'; c.fillRect(ex - 0.13, ey - 0.14, 0.26, 0.24 * lid); c.lineWidth = 0.035; c.beginPath(); c.moveTo(ex - 0.12, ey - 0.14 + 0.24 * lid); c.lineTo(ex + 0.12, ey - 0.14 + 0.24 * lid); c.stroke();
    c.lineWidth = 0.055; c.strokeStyle = '#140c0c'; c.beginPath(); c.ellipse(ex, ey, 0.12, 0.13, 0, 0, 7); c.stroke(); c.beginPath(); c.moveTo(ex + sd * 0.11, ey - 0.02); c.lineTo(ex + sd * 0.2, ey - 0.07); c.stroke(); c.strokeStyle = '#111';
    c.lineWidth = 0.045; c.beginPath(); c.moveTo(ex - 0.1, ey - 0.2 - (sd > 0 ? 0.04 : 0)); c.quadraticCurveTo(ex, ey - 0.25 - (sd > 0 ? 0.04 : 0), ex + 0.1, ey - 0.21); c.stroke(); }
  // hair locks framing the face
  c.lineWidth = LW; c.fillStyle = '#5a3a22'; for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(sd * 0.36, hy - 0.3); c.quadraticCurveTo(sd * 0.56, hy + 0.1, sd * 0.42, hy + 0.5); c.quadraticCurveTo(sd * 0.5, hy + 0.12, sd * 0.3, hy - 0.2); c.closePath(); c.fill(); c.stroke(); }
  c.save(); c.translate(0, hy - 0.36); c.rotate(o.hatTilt ?? -0.12);
  // the feather (long, green, sweeping back over the brim)
  c.fillStyle = '#3aa04a'; c.beginPath(); c.moveTo(0.22, -0.12); c.bezierCurveTo(0.6, -0.5, 1.05, -0.42, 1.12, -0.12); c.bezierCurveTo(0.9, -0.3, 0.55, -0.28, 0.26, -0.04); c.closePath(); c.fill(); c.stroke();
  c.strokeStyle = '#d8f0a0'; c.lineWidth = 0.02; c.beginPath(); c.moveTo(0.24, -0.08); c.bezierCurveTo(0.6, -0.38, 0.95, -0.34, 1.1, -0.14); c.stroke(); c.strokeStyle = '#111'; c.lineWidth = LW;
  c.fillStyle = '#1e2a4a'; c.beginPath(); c.ellipse(0, 0.02, 0.8, 0.15, 0.06, 0, 7); c.fill(); c.stroke();
  c.beginPath(); c.moveTo(-0.38, 0); c.bezierCurveTo(-0.4, -0.46, 0.38, -0.5, 0.38, 0); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#0e1426'; c.fillRect(-0.38, -0.12, 0.76, 0.09); c.restore();
  c.restore(); }
// the deck of the galleon seen on screen: sky, sea, the rail, a mast, a sail; pan = horizontal shift (0..1)
const deckBG = (c, W, H, pan = 0) => { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#5ab4ec'); g.addColorStop(0.5, '#c8eef6'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.fillStyle = '#26aab4'; c.fillRect(0, H * 0.5, W, H * 0.2); c.fillStyle = 'rgba(255,255,255,0.6)'; for (let i = 0; i < 14; i++) c.fillRect(((hash(i, 2) + pan * 0.3) % 1) * W, H * (0.52 + 0.15 * hash(i, 3)), 18, 3);
  c.fillStyle = '#3a8a4a'; c.beginPath(); c.ellipse(W * (0.85 - pan * 0.2), H * 0.5, W * 0.25, H * 0.08, 0, PI, 0); c.fill();
  const mx = W * (0.25 - pan * 0.5); c.fillStyle = '#7a5434'; c.fillRect(mx - 8, 0, 16, H * 0.72); c.fillStyle = '#f0e6cc'; c.beginPath(); c.moveTo(mx - 120, H * 0.05); c.quadraticCurveTo(mx, H * 0.12, mx + 120, H * 0.05); c.lineTo(mx + 110, H * 0.4); c.quadraticCurveTo(mx, H * 0.48, mx - 110, H * 0.4); c.closePath(); c.fill(); c.strokeStyle = '#111'; c.lineWidth = 3; c.stroke();
  c.fillStyle = '#b8925e'; c.fillRect(0, H * 0.7, W, H * 0.3); c.strokeStyle = 'rgba(90,60,30,0.6)'; c.lineWidth = 2; for (let i = -6; i < 14; i++) { c.beginPath(); c.moveTo(W * 0.5 + (i - 4) * W * 0.06, H * 0.7); c.lineTo(W * 0.5 + (i - 4) * W * 0.2, H); c.stroke(); }
  c.fillStyle = '#d8a440'; c.fillRect(0, H * 0.62, W, H * 0.03); c.fillStyle = '#6a4a2a'; c.fillRect(0, H * 0.65, W, H * 0.05); for (let i = 0; i < 16; i++) c.fillRect(((i / 16 + pan * 0.6) % 1) * W, H * 0.6, 6, H * 0.1); };

// the 70s rocker on the tube TV (a generic toon: a purple velvet jacket, a polka-dot scarf, a red guitar, a spiky black
// fringe): g = { sway, flick, smile }, t = time (lights, smoke); scan lines and a soft vignette
const rockerDraw = (t, g) => (c, W, H) => { c.fillStyle = '#120a1a'; c.fillRect(0, 0, W, H);
  // coloured spots in the smoke, amp stacks
  for (const [x, col] of [[0.2, 'rgba(255,60,120,0.35)'], [0.55, 'rgba(80,140,255,0.32)'], [0.85, 'rgba(255,200,60,0.3)']]) { c.fillStyle = col; c.beginPath(); c.moveTo(W * x, 0); c.lineTo(W * (x - 0.2 + 0.05 * Math.sin(t * 1.3 + x * 9)), H); c.lineTo(W * (x + 0.2 + 0.05 * Math.sin(t * 1.3 + x * 9)), H); c.closePath(); c.fill(); }
  for (let i = 0; i < 6; i++) { c.fillStyle = 'rgba(220,210,240,0.12)'; c.beginPath(); c.arc(W * hash(i, 4) + 10 * Math.sin(t + i), H * (0.6 + 0.3 * hash(i, 5)), 40 + 20 * hash(i, 6), 0, 7); c.fill(); }
  for (const x of [0.04, 0.8]) { c.fillStyle = '#1a1a1a'; c.fillRect(W * x, H * 0.45, W * 0.16, H * 0.5); c.fillStyle = '#3a3a3a'; for (let k = 0; k < 4; k++) c.fillRect(W * x + 6, H * 0.48 + k * H * 0.12, W * 0.16 - 12, H * 0.1); }
  c.save(); c.translate(W * 0.5, H * 1.02); c.rotate(g.sway * 0.9); const s = H / 3.2; c.scale(s, s); c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = '#111'; c.lineWidth = 0.05;
  // body: the purple velvet jacket, the scarf
  c.fillStyle = '#6a2a8a'; c.beginPath(); c.roundRect(-0.6, -1.9, 1.2, 1.9, 0.3); c.fill(); c.stroke(); c.fillStyle = 'rgba(255,255,255,0.12)'; c.fillRect(-0.45, -1.8, 0.12, 1.6);
  c.fillStyle = '#f4f0e8'; c.beginPath(); c.moveTo(-0.18, -1.9); c.lineTo(0, -1.3); c.lineTo(0.18, -1.9); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#e8323a'; c.beginPath(); c.moveTo(-0.3, -1.95); c.quadraticCurveTo(0, -1.75, 0.3, -1.95); c.lineTo(0.22, -1.2); c.lineTo(0.08, -1.25); c.lineTo(0.1, -1.8); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#fff'; for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(-0.2 + (i % 3) * 0.14 + (i > 5 ? 0.16 : 0), -1.88 + Math.floor(i / 3) * 0.2 + (i > 2 ? 0.1 : 0), 0.025, 0, 7); c.fill(); }
  // the red guitar across the body and the strumming arm (flick = a wrist turn)
  c.save(); c.translate(0.05, -0.7); c.rotate(-0.5); c.fillStyle = '#d8222a'; c.beginPath(); c.ellipse(0, 0, 0.5, 0.38, 0, 0, 7); c.fill(); c.stroke(); c.beginPath(); c.ellipse(-0.35, 0, 0.32, 0.3, 0, 0, 7); c.fill(); c.stroke();
  c.fillStyle = '#3a2a1a'; c.fillRect(0.3, -0.06, 1.1, 0.12); c.strokeRect(0.3, -0.06, 1.1, 0.12); c.fillStyle = '#111'; c.beginPath(); c.arc(-0.1, 0, 0.08, 0, 7); c.fill(); c.fillStyle = '#f4f0e8'; c.fillRect(-0.32, -0.18, 0.08, 0.36); c.restore();
  c.save(); c.translate(-0.5, -1.6); c.rotate(-0.3); c.fillStyle = '#6a2a8a'; c.beginPath(); c.roundRect(-0.12, 0, 0.24, 0.7, 0.1); c.fill(); c.stroke(); c.translate(0, 0.7); c.rotate(-1.2 + 0.25 * Math.sin(t * 9)); c.beginPath(); c.roundRect(-0.11, 0, 0.22, 0.55, 0.1); c.fill(); c.stroke();
  c.translate(0, 0.6); c.rotate(g.flick * 1.4); c.fillStyle = '#f0d2b4'; c.beginPath(); c.arc(0, 0, 0.12, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#f4f0e8'; c.fillRect(-0.02, 0.06, 0.08, 0.14); c.restore();
  // the head: a spiky black fringe, half-lidded eyes, a half smile
  c.save(); c.translate(0, -2.45); c.rotate(g.sway * 0.6); c.fillStyle = '#f0d2b4'; c.beginPath(); c.arc(0, 0, 0.5, 0, 7); c.fill(); c.stroke();
  for (const sd of [-1, 1]) { c.fillStyle = '#fff'; c.beginPath(); c.ellipse(sd * 0.18, 0.02, 0.1, 0.11, 0, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#111'; c.beginPath(); c.arc(sd * 0.18 - 0.02, 0.05, 0.04, 0, 7); c.fill(); c.fillStyle = '#f0d2b4'; c.fillRect(sd * 0.18 - 0.12, -0.12, 0.24, 0.12); c.beginPath(); c.moveTo(sd * 0.18 - 0.11, 0); c.lineTo(sd * 0.18 + 0.11, 0); c.stroke(); }
  c.lineWidth = 0.045; c.beginPath(); c.moveTo(-0.14, 0.27); c.quadraticCurveTo(0.02, 0.3 + 0.04 * g.smile, 0.18, 0.2 - 0.08 * g.smile); c.stroke();
  c.fillStyle = '#121214'; c.beginPath(); c.moveTo(-0.56, 0.2); for (let i = 0; i <= 10; i++) { const a = PI + i / 10 * PI, r = i % 2 ? 0.52 : 0.7; c.lineTo(Math.cos(a) * r, Math.sin(a) * r * 0.9 - 0.05); } c.lineTo(0.56, 0.2); c.lineTo(0.46, -0.05); c.lineTo(-0.46, -0.05); c.closePath(); c.fill();
  for (let i = 0; i < 7; i++) { const x = -0.42 + i * 0.14; c.beginPath(); c.moveTo(x - 0.07, -0.18); c.lineTo(x, -0.02 + 0.03 * (i % 2)); c.lineTo(x + 0.07, -0.18); c.fill(); }
  c.restore(); c.restore();
  scan(c, W, H, 0.22, 4); const v = c.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, W * 0.7); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,0.6)'); c.fillStyle = v; c.fillRect(0, 0, W, H);
  c.fillStyle = 'rgba(255,255,255,0.05)'; c.fillRect(0, (t * 90) % H, W, 14); };

// a generic nominee head for the gala screen (k: style) or our pirate waving (k 4)
const nomineeDraw = (t) => (c, W, H) => { c.fillStyle = '#0e0a20'; c.fillRect(0, 0, W, H);
  const n = 5, pw = W / n;
  for (let i = 0; i < n; i++) { const x0 = i * pw; const gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, ['#3a4a8a', '#6a3a7a', '#2a6a7a', '#7a5a2a', '#2a7ab8'][i]); gr.addColorStop(1, '#0e0a20'); c.fillStyle = gr; c.fillRect(x0 + 6, 6, pw - 12, H - 12);
    c.strokeStyle = '#ffd43b'; c.lineWidth = 6; c.strokeRect(x0 + 6, 6, pw - 12, H - 12);
    const cx = x0 + pw / 2, cy = H * 0.52, r = pw * 0.3; c.save(); c.lineWidth = 5; c.strokeStyle = '#111';
    if (i < 4) { const sk = ['#f0d2b4', '#9a6844', '#f6dcc4', '#e2b48c'][i], hr = ['#2a1e14', '#16120e', '#c8a060', '#9a9aa0'][i];
      c.fillStyle = ['#2a2a34', '#3a2a5a', '#1a1a20', '#2a3a2a'][i]; c.beginPath(); c.ellipse(cx, H * 0.98, r * 1.3, r * 0.8, 0, PI, 0); c.fill(); c.stroke();
      c.fillStyle = sk; c.beginPath(); c.arc(cx, cy, r, 0, 7); c.fill(); c.stroke();
      c.fillStyle = hr; c.beginPath(); if (i === 1) { for (let k = 0; k < 9; k++) { c.moveTo(cx + r, cy); c.arc(cx + Math.cos(PI + k / 8 * PI) * r * 0.9, cy - r * 0.35 + Math.sin(PI + k / 8 * PI) * r * 0.75, r * 0.28, 0, 7); } } else c.arc(cx, cy - r * 0.15, r * 1.02, PI * 1.05, PI * 1.95); c.fill();
      if (i === 3) { c.fillStyle = hr; c.beginPath(); c.ellipse(cx, cy + r * 0.55, r * 0.7, r * 0.45, 0, 0, PI); c.fill(); }
      for (const s of [-1, 1]) { c.fillStyle = '#fff'; c.beginPath(); c.ellipse(cx + s * r * 0.35, cy - r * 0.05, r * 0.2, r * 0.23, 0, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#111'; c.beginPath(); c.arc(cx + s * r * 0.33, cy, r * 0.08, 0, 7); c.fill(); }
      if (i === 0) { c.lineWidth = 4; for (const s of [-1, 1]) { c.beginPath(); c.arc(cx + s * r * 0.35, cy - r * 0.05, r * 0.27, 0, 7); c.stroke(); } }
      c.lineWidth = 5; c.beginPath(); c.arc(cx, cy + r * 0.3, r * 0.25, 0.3, PI - 0.3); c.stroke(); }
    else { c.translate(cx, H * 1.05); const w = Math.sin(t * 8); pirateArt(c, 0, 0, H * 0.33, { armR: [2.3 + 0.3 * w, 0.4], armL: [0.2, 0.3], grin: 1, gold: 5, sway: 0.06 * Math.sin(t * 3) }); }
    c.restore(); }
  c.fillStyle = 'rgba(255,255,255,0.04)'; for (let y = 0; y < H; y += 6) c.fillRect(0, y, W, 2); };

// the 8x10 photo of the gold grin (passed round the table): the mouth huge, five gold caps
const photoDraw = (c, W, H) => { c.fillStyle = '#f8f6ee'; c.fillRect(0, 0, W, H); const p = W * 0.06; const g = c.createLinearGradient(0, p, 0, H - p * 3); g.addColorStop(0, '#e6c09a'); g.addColorStop(1, '#c89a74'); c.fillStyle = g; c.fillRect(p, p, W - 2 * p, H - p * 4);
  c.fillStyle = 'rgba(70,45,30,0.35)'; for (let i = 0; i < 200; i++) { c.beginPath(); c.arc(p + hash(i, 1) * (W - 2 * p), p + (0.45 + 0.5 * hash(i, 2)) * (H - p * 4), 2.2, 0, 7); c.fill(); }
  const cx = W / 2, my = H * 0.46, w = W * 0.36, h = H * 0.22; c.lineWidth = 8; c.strokeStyle = '#111'; c.lineJoin = 'round';
  c.fillStyle = '#4a1416'; c.beginPath(); c.moveTo(cx - w, my - h * 0.2); c.quadraticCurveTo(cx, my + h * 0.1, cx + w, my - h * 0.2); c.bezierCurveTo(cx + w * 0.85, my + h * 1.2, cx - w * 0.85, my + h * 1.2, cx - w, my - h * 0.2); c.closePath(); c.fill();
  c.save(); c.clip(); for (let i = 0; i < 6; i++) { const x = cx - w + (i + 0.5) * 2 * w / 6, gd = [0, 1, 2, 4, 5].includes(i); c.fillStyle = gd ? '#f2b830' : '#fbf8f0'; c.fillRect(x - w / 6 + 3, my - h * 0.4, 2 * w / 6 - 6, h * 0.55); if (gd) { c.fillStyle = '#fff6c0'; c.fillRect(x - w / 12, my - h * 0.1, w / 18, h * 0.2); } c.strokeStyle = '#3a2a14'; c.lineWidth = 3; c.strokeRect(x - w / 6 + 3, my - h * 0.4, 2 * w / 6 - 6, h * 0.55); }
  c.fillStyle = '#e8686e'; c.beginPath(); c.ellipse(cx, my + h * 0.8, w * 0.5, h * 0.3, 0, 0, 7); c.fill(); c.restore(); c.lineWidth = 8; c.strokeStyle = '#111'; c.stroke();
  c.strokeStyle = '#3a2416'; c.lineWidth = 9; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(cx + s * w * 0.05, my - h * 0.42); c.quadraticCurveTo(cx + s * w * 0.6, my - h * 0.56, cx + s * w * 1.05, my - h * 0.3); c.stroke(); }
  fitLetter(c, 'PRUEBA DE MAQUILLAJE · 14', W / 2, H - p * 1.6, W * 0.8, H * 0.05, '#3a3a40', MONO, 700); };
// generic flop posters (our inventions): o.k picks the art, the title; the red FRACASO stamp is a separate decal
const flopDraw = (k) => (c, W, H) => { const P = [['#1a2a4a', '#e8703a'], ['#2a1a2a', '#c8a040'], ['#0a2a3a', '#4ab0c8'], ['#3a1a10', '#e8c070']][k % 4];
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, P[0]); g.addColorStop(1, P[1]); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.fillStyle = '#111'; c.strokeStyle = '#111';
  if (k % 4 === 0) { c.lineCap = 'round'; c.lineWidth = W * 0.05; c.beginPath(); c.arc(W * 0.5, H * 0.2, W * 0.06, 0, 7); c.stroke(); c.beginPath(); c.moveTo(W * 0.5, H * 0.25); c.lineTo(W * 0.5, H * 0.66); c.moveTo(W * 0.32, H * 0.31); c.lineTo(W * 0.68, H * 0.31); c.stroke();
    c.beginPath(); c.arc(W * 0.5, H * 0.5, W * 0.24, 0.25, PI - 0.25); c.stroke(); for (const sd of [-1, 1]) { const x = W * 0.5 + sd * W * 0.23, y = H * 0.5 + W * 0.06; c.beginPath(); c.moveTo(x - sd * W * 0.02, y + W * 0.02); c.lineTo(x + sd * W * 0.05, y - W * 0.09); c.lineTo(x + sd * W * 0.07, y + W * 0.03); c.fill(); } }
  if (k % 4 === 1) { c.lineWidth = 10; c.lineCap = 'round'; c.beginPath(); c.moveTo(W * 0.25, H * 0.25); c.lineTo(W * 0.75, H * 0.65); c.moveTo(W * 0.75, H * 0.25); c.lineTo(W * 0.25, H * 0.65); c.stroke(); c.fillStyle = '#e8c040'; for (const [x, y] of [[0.25, 0.25], [0.75, 0.25]]) { c.beginPath(); c.arc(W * x, H * y, 12, 0, 7); c.fill(); } }
  if (k % 4 === 2) { c.fillStyle = '#e8c040'; c.beginPath(); c.arc(W * 0.5, H * 0.45, W * 0.22, 0, 7); c.fill(); c.fillStyle = '#0a2a3a'; c.beginPath(); c.moveTo(0, H * 0.6); for (let i = 0; i <= 10; i++) c.lineTo(i * W / 10, H * (0.58 + 0.04 * Math.sin(i * 1.7))); c.lineTo(W, H); c.lineTo(0, H); c.fill(); }
  if (k % 4 === 3) { c.fillStyle = '#6a4a2a'; c.fillRect(W * 0.25, H * 0.42, W * 0.5, H * 0.22); c.fillStyle = '#e8c040'; c.beginPath(); c.ellipse(W * 0.5, H * 0.42, W * 0.25, H * 0.08, 0, PI, 0); c.fill(); for (let i = 0; i < 12; i++) { c.beginPath(); c.arc(W * (0.3 + 0.4 * hash(i, 2)), H * (0.36 + 0.05 * hash(i, 3)), 6, 0, 7); c.fill(); } }
  c.fillStyle = 'rgba(0,0,0,0.6)'; c.fillRect(0, H * 0.78, W, H * 0.22); fitLetter(c, ['EL ÚLTIMO BUCANERO', 'ESPADAS DEL SUR', 'MAR DE PLOMO', 'EL COFRE MALDITO'][k % 4], W / 2, H * 0.86, W * 0.86, H * 0.08, '#ffffff', CH);
  fitLetter(c, ['1995', '1986', '1983', '1976'][k % 4], W / 2, H * 0.94, W * 0.4, H * 0.045, '#e8e0c8', FONT, 700); };
const fracasoDraw = (c, W, H) => { c.clearRect(0, 0, W, H); c.save(); c.translate(W / 2, H / 2); c.rotate(-0.14); c.strokeStyle = '#e8222a'; c.lineWidth = H * 0.09; c.beginPath(); c.roundRect(-W * 0.46, -H * 0.38, W * 0.92, H * 0.76, H * 0.12); c.stroke();
  c.fillStyle = '#e8222a'; c.font = `900 ${H * 0.5}px ${CH}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('FRACASO', 0, H * 0.04, W * 0.8);
  c.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 140; i++) { c.beginPath(); c.arc((hash(i, 1) - 0.5) * W, (hash(i, 2) - 0.5) * H, 1 + 3 * hash(i, 3), 0, 7); c.fill(); } c.restore(); };
// speech bubbles / signs (channel lettering)
function bubbleDraw(lines, o = {}) { return (c, W, H) => { c.clearRect(0, 0, W, H); const pad = W * 0.03, bh = H * (o.tail === false ? 0.94 : 0.8);
  c.lineJoin = 'round'; c.lineWidth = W * 0.016; c.strokeStyle = '#111'; c.fillStyle = o.bg || '#fffaf0';
  if (o.burst) { c.beginPath(); const n = 22; for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * PI * 2, r = i % 2 ? 0.86 : 1; c.lineTo(W / 2 + Math.cos(a) * (W / 2 - pad) * r, H / 2 + Math.sin(a) * (H / 2 - pad) * r); } c.closePath(); c.fill(); c.stroke(); }
  else { c.beginPath(); c.roundRect(pad, pad, W - pad * 2, bh - pad, H * 0.16); c.fill(); c.stroke();
    if (o.tail !== false) { const tx = o.tail === 'right' ? W * 0.72 : o.tail === 'left' ? W * 0.28 : W * 0.5, dx = o.tail === 'right' ? W * 0.05 : o.tail === 'left' ? -W * 0.05 : 0; c.beginPath(); c.moveTo(tx - W * 0.05, bh - pad * 0.5); c.lineTo(tx + dx, H - pad); c.lineTo(tx + W * 0.06, bh - pad * 0.5); c.closePath(); c.fill(); c.stroke(); c.fillRect(tx - W * 0.05 + 6, bh - pad * 1.4, W * 0.11 - 12, pad * 1.2); } }
  const n = lines.length, lh = (o.burst ? H * 0.62 : bh * 0.78) / n;
  lines.forEach(([s, col], i) => chLetter(c, s, W / 2, (o.burst ? H * 0.19 : pad) + lh * (i + 0.5) + (o.burst ? 0 : bh * 0.06), W * (o.burst ? 0.7 : 0.86), lh * 0.86, col || '#111111', o.burst ? 0.14 : 0)); }; }
// the digit strip of a counter drum (0-9 around a cylinder)
const drumDraw = (c, W, H) => { c.fillStyle = '#f8f4e8'; c.fillRect(0, 0, W, H); for (let i = 0; i < 10; i++) { const y = (i + 0.5) * H / 10; c.fillStyle = 'rgba(0,0,0,0.08)'; c.fillRect(0, i * H / 10, W, 3); letter(c, String((10 - i) % 10), W / 2, y + 4, H / 10 * 0.82, '#111', CH, 900); } };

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
    else if (kind === 'smoke') { for (let i = 0; i < 7; i++) { const x = 30 + hash(i, 4) * 68, y = 36 + hash(i, 5) * 56, r = 20 + hash(i, 6) * 18, g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(236,238,246,0.55)'); g.addColorStop(0.6, 'rgba(236,238,246,0.3)'); g.addColorStop(1, 'rgba(236,238,246,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); } }
    else if (kind === 'steam') { for (let i = 0; i < 5; i++) { const x = 44 + hash(i, 4) * 40, y = 30 + i * 16, r = 14 + i * 3, g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(255,255,255,0.6)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); } }
    else if (kind === 'impact') burst(8, 26, 60, '#fff4a8');
    else if (kind === 'drop') { c.fillStyle = '#eaf8ff'; c.beginPath(); c.moveTo(64, 14); c.quadraticCurveTo(100, 74, 64, 112); c.quadraticCurveTo(28, 74, 64, 14); c.fill(); c.lineWidth = 6; c.strokeStyle = '#2a6a9a'; c.stroke(); }
    else if (kind === 'bubble') { c.strokeStyle = 'rgba(255,255,255,0.95)'; c.lineWidth = 7; c.beginPath(); c.arc(64, 64, 44, 0, 7); c.stroke(); c.fillStyle = 'rgba(200,250,255,0.25)'; c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.ellipse(48, 46, 12, 7, -0.6, 0, 7); c.fill(); }
    else if (kind === 'splash') { c.fillStyle = 'rgba(240,252,255,0.95)'; for (let i = 0; i < 9; i++) { const a = PI + i / 8 * PI; c.beginPath(); c.ellipse(64 + Math.cos(a) * 34, 80 + Math.sin(a) * 40, 10, 22, a + PI / 2, 0, 7); c.fill(); } c.beginPath(); c.ellipse(64, 92, 52, 18, 0, 0, 7); c.fill(); }
    else if (kind === 'foam') { c.fillStyle = 'rgba(255,255,255,0.85)'; for (let i = 0; i < 8; i++) { c.beginPath(); c.arc(30 + hash(i, 2) * 68, 50 + hash(i, 3) * 30, 10 + 12 * hash(i, 4), 0, 7); c.fill(); } }
    else if (kind === 'note') txt('♪', '#ffd43b', 96);
    else if (kind === 'note2') txt('♫', '#ff8ab8', 92);
    else if (kind === 'ring') { c.strokeStyle = 'rgba(255,255,255,0.95)'; c.lineWidth = 10; c.beginPath(); c.arc(64, 64, 50, 0, 7); c.stroke(); }
    else if (kind === 'anger') { c.strokeStyle = '#e8222a'; c.lineWidth = 12; for (const [a, b] of [[[30, 50], [54, 54]], [[54, 54], [50, 30]], [[78, 30], [74, 54]], [[74, 54], [98, 50]], [[30, 78], [54, 74]], [[54, 74], [50, 98]], [[78, 98], [74, 74]], [[74, 74], [98, 78]]]) { c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.stroke(); } }
    else if (kind === 'gulp') say('GLUP', '#111', 36);
    else if (kind === 'oh') say('¡OH!', '#e8323a', 44);
    else if (kind === 'psst') say('PSST', '#111', 34, '#fffaf0');
    else if (kind === 'eh') say('¿EH?', '#111', 40, '#ffffff');
    else if (kind === 'zzt') { burst(8, 30, 54, '#9ae8ff'); c.font = `900 30px ${CH}`; c.fillStyle = '#111'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('ZZT', 64, 66); }
    else if (kind === 'ting') { burst(8, 30, 56, '#fff4a8'); c.font = `900 28px ${CH}`; c.fillStyle = '#111'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('TING', 64, 66); }
    else if (kind === 'ha') { c.font = `900 56px ${CH}`; c.fillStyle = '#ffd43b'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.strokeText('JA', 64, 66); c.fillText('JA', 64, 66); }
    else if (kind === 'pop') { c.fillStyle = '#fff4c8'; c.beginPath(); for (let i = 0; i < 7; i++) { const a = i / 7 * PI * 2; c.arc(64 + Math.cos(a) * 22, 64 + Math.sin(a) * 22, 22, 0, 7); } c.fill(); c.lineWidth = 5; c.stroke(); }
    else if (kind === 'conf') { c.fillStyle = '#ffffff'; c.fillRect(44, 30, 40, 68); }
    else if (kind === 'bill') { c.fillStyle = '#8ac88a'; c.fillRect(8, 36, 112, 56); c.lineWidth = 5; c.strokeStyle = '#2a5a2a'; c.strokeRect(8, 36, 112, 56); c.beginPath(); c.arc(64, 64, 18, 0, 7); c.stroke(); c.font = `900 28px ${CH}`; c.fillStyle = '#2a5a2a'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('$', 64, 66); }
    else if (kind === 'flashS') { soft(64, 1); c.fillStyle = '#ffffff'; c.beginPath(); for (let i = 0; i < 8; i++) { const a = (i / 8) * PI * 2 + 0.4, r = i % 2 ? 8 : 62; c.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } c.closePath(); c.fill(); }
    else if (kind === 'heart') { c.fillStyle = '#ff5a7a'; c.beginPath(); c.moveTo(64, 104); c.bezierCurveTo(10, 66, 20, 18, 64, 42); c.bezierCurveTo(108, 18, 118, 66, 64, 104); c.fill(); c.stroke(); }
  });
}

// ---------------------------------------------------------------- the toon: the gold grin, the eye liner, the stubble, the thin
// moustache, a wink and sweat. Character.drawFace plus: this.grin (0..1: a wide toothy grin, whatever the eyes do), this.gold
// (the indices of the gold caps among the 8 upper teeth), this.liner ([viewer-left eye, viewer-right eye], 0..1 painted),
// this.wink (the viewer's right eye closed), this.sweat. The palette's stubble / thin colours draw the beard and moustache.
class Toon extends Character {
  drawFace(args) {
    if ((this.life ?? Character.life) && !this._painting) return super.drawFace(args);
    super.drawFace(args);
    const ctx = this.faceCtx, cx = 320, ey = 176, dx = 92, my = 326, p = this.p;
    const expr = args.expr || 'neutral', m = clamp01(args.mouth || 0), round = args.round || 0;
    const g = this.grin || 0, gold = this.gold || [], L = this.liner || [0, 0], wk = this.wink || 0, sw = this.sweat || 0;
    this._xDrawn = this.xKey();
    const shockClosed = expr === 'shock' && m < 0.15, closed = m < 0.08 && expr !== 'happy';
    const open = g > 0.02 || (!closed && !shockClosed);
    // the new mouth: erase the drawn one, then a toothy mouth with a tall upper row (gold caps among them)
    let mw = 0, mh = 0, lift = 0, top = my - 4, ctl = my + 6;
    if (open && (g > 0.02 || gold.length || p.stubble)) {
      ctx.save(); ctx.globalCompositeOperation = 'destination-out'; ctx.beginPath(); ctx.ellipse(cx, my + 34, 120, 80, 0, 0, PI * 2); ctx.fill(); ctx.restore();
      if (g > 0.02) { mw = lerp(70, 118, g) + 8 * m; mh = lerp(36, 66, g) + 34 * m; lift = 18 * g; top = my - 8; ctl = my + 12; }
      else { mw = (expr === 'shock' ? 40 : 62 + m * 10) * (1 - 0.35 * round); mh = (expr === 'happy' ? 40 : 14) + m * 52; lift = expr === 'smirk' ? 10 : 0; }
    }
    const mouthPath = () => { ctx.beginPath(); ctx.moveTo(cx - mw, top - lift); ctx.quadraticCurveTo(cx, ctl, cx + mw, top - lift * (expr === 'smirk' && g < 0.02 ? -0.0 : 1));
      ctx.bezierCurveTo(cx + mw * 0.9, top + mh * 1.15, cx - mw * 0.9, top + mh * 1.15, cx - mw, top - lift); ctx.closePath(); };
    // stubble: dots on the jaw, the chin and the upper lip (never inside the mouth)
    if (p.stubble) { ctx.save(); ctx.fillStyle = p.stubble; ctx.globalAlpha = 0.13; ctx.beginPath(); ctx.ellipse(cx, my - 30, 236, 168, 0, 0.02 * PI, 0.98 * PI); ctx.ellipse(cx, my - 46, 120, 40, 0, PI, 0, true); ctx.fill('evenodd'); ctx.globalAlpha = 0.28;
      if (mw) mouthPath();
      for (let i = 0; i < 520; i++) { const a = PI * (0.02 + 0.96 * hash(i, 31)), r = Math.sqrt(hash(i, 32)), x = cx + Math.cos(a) * 232 * r, y = my - 30 + Math.sin(a) * 164 * r;
        if (mw && ctx.isPointInPath(x, y)) continue; ctx.fillRect(x, y, 2.4, 2.4); }
      ctx.restore(); }
    if (mw) {
      mouthPath(); ctx.fillStyle = '#4a1416'; ctx.fill(); ctx.save(); ctx.clip();
      ctx.fillStyle = '#e8686e'; ctx.beginPath(); ctx.ellipse(cx + 6, top + mh * 1.0, mw * 0.55, mh * 0.36, 0, 0, PI * 2); ctx.fill();
      // the upper teeth: 8 across, each from the lip line down th px; gold caps with a glint
      const n = 8, th = 22 + 16 * Math.max(g, m), yAt = (x) => { const s = (x - cx + mw) / (2 * mw); return (1 - s) * (1 - s) * (top - lift) + 2 * s * (1 - s) * ctl + s * s * (top - lift); };
      for (let i = 0; i < n; i++) { const x0 = cx - mw + i * 2 * mw / n, x1 = x0 + 2 * mw / n, xm = (x0 + x1) / 2, y0 = Math.min(yAt(x0), yAt(x1)) - 6, isG = gold.includes(i);
        ctx.fillStyle = isG ? '#f0b42a' : '#fbf8f0'; ctx.fillRect(x0, y0, x1 - x0, yAt(xm) - y0 + th);
        if (isG) { const gr = ctx.createLinearGradient(x0, 0, x1, 0); gr.addColorStop(0, '#c88a1a'); gr.addColorStop(0.5, '#ffd85a'); gr.addColorStop(1, '#c88a1a'); ctx.fillStyle = gr; ctx.fillRect(x0 + 2, y0, x1 - x0 - 4, yAt(xm) - y0 + th - 2); ctx.fillStyle = '#fffbe0'; ctx.fillRect(xm - 6, yAt(xm) + th * 0.25, 5, th * 0.5); }
        ctx.strokeStyle = '#2a1a10'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x1, y0); ctx.lineTo(x1, yAt(x1) + th); ctx.stroke(); }
      ctx.restore(); ctx.strokeStyle = '#0b0b0b'; ctx.lineWidth = 9; mouthPath(); ctx.stroke();
    }
    // the thin moustache (two fine strokes over the lip, the ends turned down)
    if (p.thin) { ctx.strokeStyle = p.thin; ctx.lineWidth = 12; ctx.lineCap = 'round'; const y0 = (mw ? Math.min(top - lift, my - 4) : my) - 20;
      for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(cx + s * 8, y0 - 4); ctx.quadraticCurveTo(cx + s * 56, y0 - 16, cx + s * 96, y0 + 16); ctx.stroke(); }
      ctx.strokeStyle = '#0b0b0b'; }
    // the wink: the viewer's right eye closed in a curve
    if (wk >= 0.3) { const x = cx + dx; ctx.save(); ctx.globalCompositeOperation = 'destination-out'; ctx.beginPath(); ctx.ellipse(x, ey + 4, 74, 76, 0, 0, PI * 2); ctx.fill(); ctx.restore();
      ctx.strokeStyle = '#0b0b0b'; ctx.lineCap = 'round'; ctx.lineWidth = 13; ctx.beginPath(); ctx.moveTo(x - 52, ey - 4); ctx.quadraticCurveTo(x, ey + 36, x + 52, ey - 4); ctx.stroke(); }
    // the black liner: a thick ring round each eye (drawn as far as k), a smoky halo and a wing at the outer corner
    const big = expr === 'shock' ? 1.18 : 1, rx = 58 * big, ry = 64 * big;
    [-1, 1].forEach((s, i) => { const k = clamp01(L[i] || 0); if (k <= 0.01) return; const x = cx + s * dx;
      if ((s > 0 && wk >= 0.3) || expr === 'happy' || (args.blink || 0) > 0.45) { ctx.strokeStyle = '#140c0c'; ctx.lineWidth = 16; ctx.beginPath(); if (expr === 'happy' && !(s > 0 && wk >= 0.3)) ctx.arc(x, ey + 18, 46, PI * 1.12, PI * (1.12 + 0.76 * k)); else { ctx.moveTo(x - 56, ey - 2); ctx.quadraticCurveTo(x, ey + 40, x - 56 + 112 * k, ey - 2 + (k < 1 ? 20 * Math.sin(PI * k) : 0)); } ctx.stroke(); return; }
      if (k > 0.98) { ctx.strokeStyle = 'rgba(40,20,24,0.28)'; ctx.lineWidth = 34; ctx.beginPath(); ctx.ellipse(x, ey, rx + 12, ry + 12, 0, 0, PI * 2); ctx.stroke(); }
      ctx.strokeStyle = '#140c0c'; ctx.lineWidth = 15; ctx.lineCap = 'round'; const a0 = s < 0 ? PI * 0.95 : PI * 0.05; ctx.beginPath(); ctx.ellipse(x, ey, rx + 5, ry + 5, 0, a0, a0 + s * PI * 2 * k, s < 0); ctx.stroke();
      if (k > 0.85) { const wa = clamp01((k - 0.85) / 0.15); ctx.fillStyle = '#140c0c'; ctx.beginPath(); ctx.moveTo(x + s * (rx - 4), ey - 10); ctx.lineTo(x + s * (rx + 34 * wa), ey - 22 - 14 * wa); ctx.lineTo(x + s * (rx + 2), ey + 10); ctx.closePath(); ctx.fill(); } });
    if (sw >= 0.05) { ctx.globalAlpha = Math.min(1, sw); ctx.fillStyle = '#bfe8ff'; ctx.strokeStyle = '#2a6a9a'; ctx.lineWidth = 6;
      for (const [x0, y0, s] of [[cx - 230, 110, 1], [cx + 236, 150, 0.8]]) { ctx.beginPath(); ctx.moveTo(x0, y0 - 34 * s); ctx.quadraticCurveTo(x0 + 22 * s, y0, x0, y0 + 16 * s); ctx.quadraticCurveTo(x0 - 22 * s, y0, x0, y0 - 34 * s); ctx.fill(); ctx.stroke(); } ctx.globalAlpha = 1; }
    this.faceTex.needsUpdate = true;
  }
  xKey() { return `${(this.grin || 0).toFixed(2)}|${(this.gold || []).join('')}|${(this.liner || [0, 0]).map((v) => v.toFixed(2)).join(',')}|${(this.wink || 0) >= 0.3 ? 1 : 0}|${(this.sweat || 0).toFixed(2)}`; }
}
// this frame's face extras (the face repaints only when they change)
const fx = (ch, o = {}) => { if (o.grin !== undefined) ch.grin = Math.round(o.grin * 20) / 20; if (o.gold !== undefined) ch.gold = o.gold; if (o.liner !== undefined) ch.liner = o.liner.map((v) => Math.round(clamp01(v) * 24) / 24);
  if (o.wink !== undefined) ch.wink = o.wink; if (o.sweat !== undefined) ch.sweat = Math.round(o.sweat * 10) / 10; if (ch._xDrawn !== ch.xKey()) { ch._fk2 = null; ch._fk = null; } };

// ================================================================================================ build
export async function build(ctx) {
  const { scene, actor } = ctx;
  const O = { bay: V(0, 0, 0), trailer: V(1000, 0, 0), proj: V(-1000, 0, 0), office: V(0, 0, 1000), dent: V(1000, 0, 1000), corr: V(-1000, 0, 1000),
    park: V(0, 0, -1000), cave: V(1000, 0, -1000), cine: V(-1000, 0, -1000), tally: V(0, 0, 2000), gala: V(1000, 0, 2000) };
  const G = {};
  for (const k of Object.keys(O)) { G[k] = new THREE.Group(); G[k].position.copy(O[k]); scene.add(G[k]); }
  Object.assign(O, { bayB: O.bay, cave17: O.cave });
  const W3 = (s, x, y, z) => V(O[s].x + x, O[s].y + y, O[s].z + z);
  const S = makeCamera(ctx, W3);
  const P = people(ctx, { O, W3 });
  const { guy, walkPath, reach, front, headW, place, cast, seatY, holdIn, holdBoth, handsToFace, clap, crossArms, chin, scratchHead, handOf, fwd, rightOf } = P;
  const yawTo = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);
  const V3c = (a) => (a.isVector3 ? a.clone() : V(...a));

  // ---------------------------------------------------------------- effects: sprites, dynamic canvases, props
  const TEX = Object.fromEntries(['star', 'excl', 'q', 'glow', 'spark', 'smoke', 'steam', 'impact', 'drop', 'bubble', 'splash', 'foam', 'note', 'note2', 'ring', 'anger', 'gulp', 'oh', 'psst', 'eh', 'zzt', 'ting', 'ha', 'pop', 'conf', 'bill', 'flashS', 'heart'].map((k) => [k, spriteTex(k)]));
  const sprites = Array.from({ length: 420 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: TEX.glow, depthWrite: false })); s.visible = false; scene.add(s); return s; });
  let nSpr = 0;
  const spr = (kind, pos, size = 0.2, o = {}) => { const s = sprites[nSpr++ % sprites.length]; s.visible = true; s.material.map = TEX[kind] || o.map || TEX.glow; s.material.rotation = o.rot || 0; s.material.opacity = o.op ?? 1; s.material.transparent = true; s.material.depthTest = o.depthTest ?? !o.top; s.material.color.set(o.col || '#ffffff'); s.material.blending = o.add ? THREE.AdditiveBlending : THREE.NormalBlending; s.renderOrder = o.top ? 20 : 0; s.position.copy(pos); s.scale.setScalar(size); if (o.sy) s.scale.y = size * o.sy; if (o.sx) s.scale.x = size * o.sx; return s; };
  const dyn = (w, h) => { const cv = mkCanvas(w, h, () => {}); const tx = texOf(cv); const c = cv.getContext('2d'); let key = null; return { tex: tx, draw(k, fn) { if (k === key) return; key = k; c.clearRect(0, 0, w, h); fn(c, w, h); tx.needsUpdate = true; } }; };
  const props = [];
  const prop = (g, s0) => { scene.add(g); props.push(g); g.visible = false; if (s0) g.userData.s0 = s0; return g; };
  const ad = (p, o) => { p.add(o); return o; };
  const sparkle = (c, P0, t0, o = {}) => { const a = c.t - t0; if (a < 0 || a > (o.dur ?? 0.6)) return; const n = o.n ?? 8, R = o.r ?? 0.5, k = 1 - a / (o.dur ?? 0.6);
    for (let i = 0; i < n; i++) { const ang = i / n * PI * 2 + hash(i, 7); spr(i % 2 ? 'spark' : 'star', P0.clone().add(V(Math.cos(ang) * R * (0.4 + a * 2), Math.sin(ang) * R * (0.4 + a * 2) * 0.8, 0.05)), (o.s ?? 0.16) * k * (0.7 + 0.5 * hash(i, 8)), { rot: ang + a * 4, add: !!o.add }); } };
  const smoke = (t, set, x, y, z, o = {}) => { const n = o.n ?? 10, d = o.dir || [-0.5, 0.25, 0.1];
    for (let i = 0; i < n; i++) { const a = ((t * (o.hz ?? 0.12)) + i / n) % 1, r = (o.r ?? 1.2) * (0.3 + a);
      spr(o.kind || 'smoke', W3(set, x + d[0] * a * 6 + Math.sin(i * 2.1) * r, y + d[1] * a * 6 + 0.3 * Math.sin(i * 1.3 + t * 0.4), z + d[2] * a * 6 + Math.cos(i * 1.7) * r), (o.s ?? 1.6) * (0.5 + a), { op: (o.op ?? 0.32) * Math.sin(PI * a), rot: i + t * 0.1 }); } };
  const gag = (w, h, map) => { const g = prop(new THREE.Group()); const m = plane(w, h, signMat(map, { depthTest: false })); m.renderOrder = 30; g.add(m); g.userData.m = m; return g; };
  // steam over a cup (deterministic in t)
  const steam = (t, P0, o = {}) => { for (let i = 0; i < (o.n ?? 4); i++) { const a = ((t * 0.5) + i / (o.n ?? 4)) % 1; spr('steam', P0.clone().add(V(0.03 * Math.sin(i * 2 + t * 2), a * (o.h ?? 0.35), 0)), (o.s ?? 0.16) * (0.6 + a), { op: 0.55 * Math.sin(PI * a), rot: i + a }); } };

  // ================================================================ the cast (generic toons, no likeness)
  const mk = (p, seed, scale = 1) => { const c = new Toon({ palette: p, seed, scale }); scene.add(c.root); actor(c.root); c.root.userData.s0 = scale; return c; };
  const pir = mk(PAL.pirate, 7, 1.0), act = mk(PAL.actor, 7, 1.0), twin = mk(PAL.actor, 7, 1.0), tux = mk(PAL.tux, 7, 1.0), botP = mk(PAL.pirate, 7, 1.0);
  const boss = mk(PAL.boss, 61, 1.13), exA = mk(PAL.exA, 63, 1.0), exB = mk(PAL.exB, 65, 0.98), exC = mk(PAL.exC, 67, 1.03), exD = mk(PAL.exD, 69, 0.94);
  const asst = mk(PAL.asst, 71, 0.93), sound = mk(PAL.sound, 73, 1.0), camop = mk(PAL.camop, 75, 1.0), dentist = mk(PAL.dentist, 77, 1.0);
  const kid = mk(PAL.kid, 79, 0.7), fanW = mk(PAL.fanW, 81, 0.94), fanM = mk(PAL.fanM, 83, 1.0), galaW = mk(PAL.galaW, 85, 0.95);
  const wk1 = mk(PAL.wk1, 87, 1.02), wk2 = mk(PAL.wk2, 89, 0.97), dad = mk(PAL.dad, 91, 1.02), girl = mk(PAL.girl, 93, 0.72), mom = mk(PAL.mom, 95, 0.95), teen = mk(PAL.teen, 97, 0.9);
  const bot2 = mk(PAL.bot2, 99, 1.06), bot3 = mk(PAL.bot3, 101, 0.98);
  cast({ pirata: pir, actor: act, reflejo: twin, gala: tux, muneco: botP, jefe: boss, ejecutivo1: exA, ejecutivo2: exB, ejecutivo3: exC, ejecutiva: exD, ayudante: asst, sonido: sound, operador: camop,
    dentista: dentist, nino: kid, espectadora: fanW, espectador: fanM, vecina: galaW, obrero1: wk1, obrero2: wk2, padre: dad, nina: girl, madre: mom, adolescente: teen, muneco2: bot2, muneco3: bot3 });
  const EXA_G = PAL.exA.glasses;
  const ALL = [pir, act, twin, tux, botP, boss, exA, exB, exC, exD, asst, sound, camop, dentist, kid, fanW, fanM, galaW, wk1, wk2, dad, girl, mom, teen, bot2, bot3];
  // no side tufts (in profile a dark tuft reads as a hole in the face), except the balding executive's grey ones
  for (const c of ALL) if (c !== exC) for (const m of c.head.children) if (m.isMesh && m.geometry.type === 'SphereGeometry' && m.geometry.parameters.radius === 0.13) m.visible = false;
  // the front of the torso capsule (radius 0.27, straight part y 0.26..0.46, depth x0.82), as in Character._outfit
  const RZ = (y) => { const d = y > 0.46 ? y - 0.46 : y < 0.26 ? 0.26 - y : 0; return Math.sqrt(Math.max(0, 0.0729 - d * d)); };
  const lathe = (y0, y1, off, n = 10) => Array.from({ length: n + 1 }, (_, i) => { const y = lerp(y0, y1, i / n); return new THREE.Vector2(RZ(y) + off, y); });

  // ---- long wavy brown hair (you, in every outfit): a curtain round the back of the head and two locks framing the face,
  // both outside the face patch
  const HAIR = '#5a3a22';
  const longHair = (c, len = 0.7) => { const hm = toonMat(HAIR, { side: THREE.DoubleSide }), H = len + 0.2;
    const geo = new THREE.CylinderGeometry(0.41, 0.5, H, 40, 6, true, 1.1, 2 * PI - 2.2), pa = geo.attributes.position;
    for (let i = 0; i < pa.count; i++) { const x = pa.getX(i), y = pa.getY(i), z = pa.getZ(i), a = Math.atan2(x, z), yy = (y + H / 2) / H, k = 1 + 0.06 * Math.sin(a * 9 + yy * 6) * (1 - yy);
      pa.setXYZ(i, x * k, y + (yy < 0.01 ? 0.06 * Math.sin(a * 7) : 0), z * k * 0.94); }
    geo.computeVertexNormals(); const cur = outline(mesh(geo, hm), 0.012); cur.position.y = 0.2 - H / 2; c.head.add(cur);
    const locks = [];
    for (const s of [-1, 1]) { const pts = [V(s * 0.355, 0.2, 0.2), V(s * 0.42, -0.05, 0.19), V(s * 0.43, -0.3, 0.15), V(s * 0.47, -0.52, 0.1)];
      const lk = outline(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 12, 0.05, 8, false), toonMat(HAIR)), 0.01); c.head.add(lk); locks.push(lk); }
    return { cur, locks }; };
  // ---- the pirate costume (our design): a navy floppy hat with a long green feather, a mustard waistcoat with brass buttons,
  // a bottle-green sash, grey striped trousers, tall brown boots
  const stripeT = rtex(64, 64, stripeDraw('#a8aab0', '#62646c', 4, true), 2, 1);
  const piratize = (c) => { const R = {};
    R.hair = longHair(c, 0.72);
    // the hat
    const hat = new THREE.Group(); c.hatG.add(hat); R.hat = hat; const nv = toonMat('#1e2a4a'), nvS = toonMat('#1e2a4a', { side: THREE.DoubleSide });
    const crown = outline(mesh(new THREE.CylinderGeometry(0.3, 0.385, 0.34, 32), nv), 0.014); crown.position.y = 0.42; crown.scale.z = 0.92; hat.add(crown);
    const dome = outline(mesh(new THREE.SphereGeometry(0.3, 28, 10, 0, PI * 2, 0, 1.25), nv), 0.012); dome.scale.set(1, 0.42, 0.92); dome.position.y = 0.548; hat.add(dome);
    const dent = mesh(new THREE.TorusGeometry(0.16, 0.035, 8, 20, PI), toonMat('#141c34')); dent.rotation.set(-PI / 2, 0, PI / 2); dent.position.y = 0.625; dent.scale.set(1, 0.6, 1); hat.add(dent);
    const band = mesh(new THREE.CylinderGeometry(0.386, 0.392, 0.075, 32, 1, true), toonMat('#0e1426', { side: THREE.DoubleSide })); band.position.y = 0.285; band.scale.z = 0.925; hat.add(band);
    const rg = new THREE.RingGeometry(0.33, 0.76, 56, 4), rp = rg.attributes.position;
    for (let i = 0; i < rp.count; i++) { const x = rp.getX(i), z = rp.getY(i), r = Math.hypot(x, z), a = Math.atan2(x, z), w = sstep(0.36, 0.76, r);
      rp.setXYZ(i, x, w * (0.2 * Math.pow(Math.max(0, Math.cos(a)), 2) - 0.1 * Math.pow(Math.sin(a), 2) + 0.035 * Math.sin(a * 5 + 1)), z * 0.94); }
    rg.computeVertexNormals(); const brim = outline(mesh(rg, nvS), 0.012); brim.position.y = 0.26; hat.add(brim);
    // the feather: two segments (base and tip), a pale rachis down the middle
    const fm = toonMat('#3aa04a', { side: THREE.DoubleSide }), fr = toonMat('#d8f0a0');
    const featherSeg = (L, Wd) => { const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.quadraticCurveTo(L * 0.45, Wd, L, Wd * 0.08); sh.quadraticCurveTo(L * 0.5, -Wd * 0.55, 0, 0);
      const g = new THREE.Group(); g.add(outline(mesh(new THREE.ShapeGeometry(sh, 10), fm), 0.008)); const rc = mesh(new THREE.CylinderGeometry(0.008, 0.005, L, 5), fr); rc.rotation.z = -PI / 2; rc.position.set(L / 2, 0.01, 0.002); g.add(rc); return g; };
    const f1 = featherSeg(0.62, 0.16); f1.position.set(0.3, 0.4, -0.06); f1.rotation.set(0, 0.55, 0.85); hat.add(f1);
    const f2 = featherSeg(0.55, 0.12); f2.position.set(0.6, 0.02, 0); f2.rotation.z = -0.5; f1.add(f2); R.f1 = f1; R.f2 = f2;
    // the waistcoat: open at the front, three brass buttons
    const vest = outline(mesh(new THREE.LatheGeometry(lathe(0.07, 0.66, 0.024, 12), 32, 0.5, 2 * PI - 1.0), toonMat('#d8a43a', { side: THREE.DoubleSide })), 0.01); vest.scale.z = 0.84; c.torso.add(vest); R.vest = vest;
    for (const y of [0.5, 0.38, 0.26]) { const b = ball(0.022, '#c89a3a', RZ(y) * Math.sin(0.5) + 0.028, y, RZ(y) * Math.cos(0.5) * 0.84 + 0.03, 0.004, 10); c.torso.add(b); }
    // the sash, knotted on the left hip, two tails
    const sash = outline(mesh(new THREE.LatheGeometry(lathe(0.02, 0.15, 0.04, 4), 32), toonMat('#1e6a3e')), 0.01); sash.scale.z = 0.86; c.torso.add(sash);
    const knot = ball(0.05, '#1e6a3e', 0.2, 0.08, 0.14, 0.008, 12); c.torso.add(knot);
    for (const [dx, l, rz] of [[0, 0.3, 0.1], [0.05, 0.24, -0.12]]) { const tl = outline(mesh(new RoundedBoxGeometry(0.07, l, 0.025, 2, 0.012), toonMat('#1e6a3e')), 0.007); const pv = new THREE.Group(); pv.position.set(0.21 + dx, 0.06, 0.13); pv.rotation.z = rz; tl.position.y = -l / 2; pv.add(tl); c.torso.add(pv); c._dangle(pv, 'tassel'); }
    // striped trousers and tall boots
    for (const L of c.legs) { const th = outline(mesh(new THREE.CylinderGeometry(0.088, 0.08, 0.33, 14), toonMat('#ffffff', { map: stripeT })), 0.008); th.position.y = -0.15; L.pivot.add(th);
      const sh = outline(mesh(new THREE.CylinderGeometry(0.085, 0.075, 0.28, 14), toonMat('#5a3820')), 0.008); sh.position.y = -0.11; L.knee.add(sh);
      const cuff = outline(mesh(new THREE.CylinderGeometry(0.1, 0.092, 0.07, 14), toonMat('#6e4628')), 0.006); cuff.position.y = 0.02; L.knee.add(cuff); }
    return R; };
  const PIR = piratize(pir), BOT = piratize(botP);
  const ACTH = longHair(act, 0.62), TWH = longHair(twin, 0.62), TUXH = longHair(tux, 0.62);
  // the gala bow tie (the suit's long blade hidden)
  for (const m of tux.torso.children) if (m.isMesh && Math.abs(m.position.y - 0.47) < 0.01) m.visible = false;
  { const bw = new THREE.Group(); bw.position.set(0, 0.54, RZ(0.54) * 0.92 + 0.035); for (const s of [-1, 1]) { const w = outline(mesh(new THREE.ConeGeometry(0.04, 0.085, 4), toonMat('#111114')), 0.004); w.rotation.z = s * PI / 2; w.position.x = s * 0.042; w.scale.z = 0.4; bw.add(w); } bw.add(ball(0.025, '#111114', 0, 0, 0.01, 0.004, 8)); tux.torso.add(bw); }
  // the big boss: red braces over the shirt, a burgundy tie; his glasses are a prop (in his hand)
  { const bm = toonMat('#a8222a'); for (const s of [-1, 1]) { const pts = [0.06, 0.2, 0.34, 0.48, 0.6, 0.7].map((y) => V(s * (0.13 - 0.02 * (y - 0.06)), y, RZ(y) * 0.82 + 0.015)); boss.torso.add(outline(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 10, 0.022, 6), bm), 0.005)); }
    const tie = outline(mesh(new THREE.CylinderGeometry(0.035, 0.055, 0.34, 4), toonMat('#6a1a2a')), 0.006); tie.scale.z = 0.35; tie.rotation.y = PI / 4; tie.position.set(0, 0.45, RZ(0.45) * 0.82 + 0.02); tie.rotation.x = -0.12; boss.torso.add(tie); }
  // the dentist: a head mirror on a band, a mask pulled down under the chin
  { const hb = mesh(new THREE.TorusGeometry(0.43, 0.018, 6, 40), toonMat('#3a3a42')); hb.rotation.x = PI / 2 - 0.2; hb.position.y = 0.24; dentist.head.add(hb);
    const mir = outline(mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.015, 24), toonMat('#e8eef4', { emissive: '#4a5058' })), 0.006); mir.rotation.x = PI / 2 - 0.5; mir.position.set(0.14, 0.34, 0.33); dentist.head.add(mir);
    const mask = outline(mesh(new THREE.SphereGeometry(0.2, 16, 10, 0, PI, 0, PI * 0.6), toonMat('#9ad0e8', { side: THREE.DoubleSide })), 0.006); mask.rotation.set(-1.3, PI / 2 + PI / 2, 0); mask.scale.set(1.2, 1, 0.8); mask.position.set(0, -0.42, 0.18); dentist.head.add(mask); }
  // the animatronics: a plastic sheen (emissive lift on the skin), eye patch for the stout one
  { const patch = outline(mesh(new THREE.CircleGeometry(0.09, 16), toonMat('#111114', { side: THREE.DoubleSide })), 0.004); patch.position.set(-0.13, 0.03, 0.39); patch.rotation.y = -0.25; bot2.head.add(patch);
    const strap = mesh(new THREE.TorusGeometry(0.425, 0.012, 6, 40), toonMat('#111114')); strap.rotation.set(PI / 2 + 0.35, 0.2, 0); strap.position.y = 0.06; bot2.head.add(strap);
    const st = rtex(64, 64, stripeDraw('#f4f0e4', '#c8322a', 4, false), 1, 3); bot2.bodyMesh.material = toonMat('#ffffff', { map: st }); }
  // the pirate's figure: the same as you, a touch of plastic in the skin
  botP.headMesh.material = toonMat('#e0b892', { emissive: '#3a2a1e' });

  // ---------------------------------------------------------------- held props
  const goldCap = prop(new THREE.Group()); goldCap.add(ball(0.022, toonMat('#f0b42a', { emissive: '#5a3a00' }), 0, 0, 0, 0.003, 10));
  const pencil = prop(new THREE.Group()); { const b = cylM(0.009, 0.009, 0.17, '#1a1a1e', 0, 0, 0, 0.003, 8); pencil.add(b); pencil.add(cylM(0.001, 0.009, 0.025, '#3a2a2a', 0, 0.097, 0, 0.002, 8)); pencil.add(cylM(0.0095, 0.0095, 0.02, '#c8a040', 0, -0.07, 0, 0.002, 8)); }
  const capCase = prop(new THREE.Group()); { capCase.add(rbox(0.14, 0.03, 0.09, 0.01, '#2a2a6a', 0, 0.015, 0, 0.004)); const lid = rbox(0.14, 0.012, 0.09, 0.006, '#3a3a8a', 0, 0.035, -0.05, 0.004); lid.rotation.x = -1.1; lid.position.set(0, 0.06, -0.06); capCase.add(lid);
    capCase.add(box(0.12, 0.008, 0.07, '#e8e0f0', 0, 0.031, 0, 0)); for (let i = 0; i < 4; i++) capCase.add(ball(0.012, toonMat('#f0b42a', { emissive: '#5a3a00' }), -0.04 + i * 0.027, 0.04, 0.01, 0.002, 8)); }
  const satPhone = prop(new THREE.Group()); { satPhone.add(rbox(0.42, 0.3, 0.12, 0.02, '#3a3e46', 0, 0, 0, 0.008)); satPhone.add(box(0.12, 0.03, 0.03, '#1a1a1e', 0, 0.165, 0, 0.004));
    const ant = rbox(0.3, 0.22, 0.02, 0.01, '#c8ccd4', 0, 0.28, -0.07, 0.006); ant.rotation.x = -0.35; satPhone.add(ant); satPhone.add(box(0.16, 0.08, 0.01, '#9ab0c0', 0.08, 0.02, 0.065, 0)); }
  const handset = prop(new THREE.Group()); { handset.add(rbox(0.06, 0.2, 0.04, 0.015, '#2a2c34', 0, 0, 0, 0.004)); handset.add(cylM(0.006, 0.006, 0.07, '#1a1a1e', 0.02, 0.13, 0, 0.002, 6)); handset.add(box(0.04, 0.03, 0.005, '#8ac0a0', 0, 0.05, 0.022, 0)); }
  const cordM = mesh(new THREE.CylinderGeometry(0.008, 0.008, 1, 6), toonMat('#1a1a1e'), { cast: false }); const cord = prop(new THREE.Group()); cord.add(cordM);
  const lineBetween = (g, a, b) => { g.visible = true; g.position.copy(a).lerp(b, 0.5); g.scale.set(1, Math.max(1e-4, a.distanceTo(b)), 1); g.quaternion.setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize()); };
  const cup = prop(new THREE.Group()); { cup.add(cylM(0.05, 0.04, 0.09, '#f4f0e8', 0, 0.045, 0, 0.004, 16)); cup.add(cylM(0.045, 0.045, 0.005, '#8a5a2a', 0, 0.085, 0, 0, 16)); const h = mesh(new THREE.TorusGeometry(0.025, 0.008, 6, 12), toonMat('#f4f0e8')); h.position.set(0.055, 0.05, 0); cup.add(h);
    cup.add(cylM(0.08, 0.07, 0.012, '#f4f0e8', 0, 0.002, 0, 0.003, 18)); for (let i = 0; i < 3; i++) cup.add(cylM(0.051, 0.0505, 0.008, '#3a7a5a', 0, 0.06 - i * 0.02, 0, 0, 16)); }
  const remote = prop(new THREE.Group()); { remote.add(rbox(0.05, 0.02, 0.17, 0.008, '#26262c', 0, 0, 0, 0.003)); remote.add(cylM(0.008, 0.008, 0.006, '#e8323a', 0, 0.012, 0.06, 0, 8)); for (let i = 0; i < 6; i++) remote.add(box(0.01, 0.004, 0.01, '#8a8a92', -0.012 + (i % 2) * 0.024, 0.011, 0.02 - Math.floor(i / 2) * 0.025, 0)); }
  const pliers = prop(new THREE.Group()); { for (const s of [-1, 1]) { const a = box(0.012, 0.01, 0.16, '#c8ccd4', 0, 0, 0, 0.002); a.rotation.y = s * 0.12; pliers.add(a); const h = box(0.018, 0.014, 0.08, '#4a7ab0', s * 0.012, 0, -0.1, 0.002); h.rotation.y = s * 0.18; pliers.add(h); } }
  const laser = prop(new THREE.Group()); laser.add(cylM(0.012, 0.012, 0.13, '#2a2a30', 0, 0, 0, 0.002, 8).rotateX(PI / 2));
  const laserB = prop(new THREE.Group()); { const m = mesh(new THREE.CylinderGeometry(0.004, 0.004, 1, 5), glowMat('#ff3a2a', { transparent: true, opacity: 0.55, depthWrite: false }), { cast: false }); laserB.add(m); }
  const pointer = prop(new THREE.Group()); { pointer.add(cylM(0.006, 0.01, 1.3, '#3a2a1e', 0, 0.65, 0, 0.002, 6)); pointer.add(ball(0.014, '#e8e0d0', 0, 1.3, 0, 0.002, 8)); }
  const photo = prop(sheet(0.24, 0.3, toonMat('#ffffff', { map: tex(512, 640, photoDraw) })));
  const folder = (col) => prop(rbox(0.24, 0.02, 0.32, 0.004, col, 0, 0, 0, 0.004));
  const folderA = folder('#c8a050'), folderB = folder('#5a7ab0'), folderC = folder('#c84a3a');
  const mobile = () => { const g = prop(new THREE.Group()); g.add(rbox(0.05, 0.11, 0.022, 0.008, '#3a3e46', 0, 0, 0, 0.003)); g.add(box(0.035, 0.03, 0.002, '#9ac8a0', 0, 0.025, 0.012, 0)); g.add(cylM(0.005, 0.005, 0.04, '#1a1a1e', 0.015, 0.07, 0, 0.001, 6)); return g; };
  const mobA = mobile(), mobB = mobile();
  const glassesP = prop(new THREE.Group()); { for (const s of [-1, 1]) { const r = mesh(new THREE.TorusGeometry(0.035, 0.006, 6, 16), toonMat('#1a1a1e')); r.position.x = s * 0.045; glassesP.add(r); } glassesP.add(box(0.03, 0.006, 0.006, '#1a1a1e', 0, 0.01, 0, 0)); for (const s of [-1, 1]) glassesP.add(box(0.006, 0.006, 0.12, '#1a1a1e', s * 0.08, 0, -0.06, 0)); }
  const popB = () => { const g = prop(new THREE.Group()); g.add(cylM(0.085, 0.065, 0.2, toonMat('#ffffff', { map: tex(64, 32, (c, W, H) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#e8323a' : '#ffffff'; c.fillRect(i * W / 8, 0, W / 8, H); } }) }), 0, 0.1, 0, 0.005, 14));
    for (let i = 0; i < 9; i++) g.add(ball(0.03, '#fff4c8', (hash(i, 1) - 0.5) * 0.1, 0.2 + hash(i, 2) * 0.04, (hash(i, 3) - 0.5) * 0.1, 0.002, 6)); return g; };
  const pop1 = popB(), pop2 = popB();
  const phoneV = () => { const g = prop(new THREE.Group()); g.add(rbox(0.07, 0.14, 0.01, 0.01, '#1a1a1e', 0, 0, 0, 0.003)); const s = plane(0.062, 0.125, glowMat('#9ad8ff'), 0, 0, 0.006); g.add(s); g.userData.scr = s; return g; };
  const phone1 = phoneV(), phone2 = phoneV(), phone3 = phoneV();
  const walkie = prop(new THREE.Group()); { walkie.add(rbox(0.06, 0.14, 0.04, 0.01, '#2a2a2e', 0, 0, 0, 0.003)); walkie.add(cylM(0.008, 0.008, 0.12, '#1a1a1a', 0.018, 0.12, 0, 0.002, 6)); }
  const clipB = prop(new THREE.Group()); { clipB.add(rbox(0.24, 0.32, 0.012, 0.01, '#a87a4a', 0, 0, 0, 0.004)); clipB.add(plane(0.21, 0.27, toonMat('#f8f6ee'), 0, -0.01, 0.008)); clipB.add(box(0.08, 0.03, 0.02, '#c8c8d0', 0, 0.15, 0.01, 0.002)); }
  const papers = prop(new THREE.Group()); for (let i = 0; i < 4; i++) { const p = plane(0.21, 0.29, toonMat(i % 2 ? '#f8f6ee' : '#eef0f4', { side: THREE.DoubleSide }), 0, 0, 0); p.position.set((hash(i, 1) - 0.5) * 0.03, 0.004 * i, 0); p.rotation.set(-PI / 2, 0, (hash(i, 2) - 0.5) * 0.3); papers.add(p); }
  const statue = prop(new THREE.Group()); { statue.add(cylM(0.05, 0.06, 0.06, '#2a2a2e', 0, 0.03, 0, 0.003, 12)); statue.add(cylM(0.025, 0.035, 0.2, toonMat('#f0c040', { emissive: '#5a3a00' }), 0, 0.16, 0, 0.004, 10)); statue.add(ball(0.03, toonMat('#f0c040', { emissive: '#5a3a00' }), 0, 0.29, 0, 0.003, 10)); }
  // a big hand-held prop: the silver reflector (the near miss in the walk)
  const reflT = tex(128, 128, (c, W, H) => { c.fillStyle = '#c8ccd4'; c.fillRect(0, 0, W, H); for (let i = 0; i < 60; i++) { c.fillStyle = hash(i, 1) > 0.5 ? 'rgba(255,255,255,0.5)' : 'rgba(80,90,100,0.25)'; c.beginPath(); c.moveTo(hash(i, 2) * W, hash(i, 3) * H); c.lineTo(hash(i, 4) * W, hash(i, 5) * H); c.lineTo(hash(i, 6) * W, hash(i, 7) * H); c.fill(); } });
  const reflector = (r = 0.55) => { const g = new THREE.Group(); const d = outline(mesh(new THREE.CircleGeometry(r, 28), toonMat('#ffffff', { map: reflT, emissive: '#5a6068', side: THREE.DoubleSide })), 0.01); g.add(d);
    const rim = mesh(new THREE.TorusGeometry(r, 0.02, 6, 28), toonMat('#2a2a30')); g.add(rim); g.userData.disc = d; return g; };
  const reflH = prop(reflector(0.5));

  // ---- face helpers: the gold grin glint, mouth and eye points in the world
  const mouthW = (ch, dx = 0.06) => { ch.root.updateMatrixWorld(true); return ch.head.localToWorld(V(dx, -0.235, 0.37)); };
  // the gold-cap glint: tS is the moment of the «cling» (the flash snaps on in 0.07 s and fades), o.s its size
  const glint = (c, ch, tS, o = {}) => { const a = c.t - tS + 0.03, d = o.dur ?? 0.6; if (a < 0 || a > d) return; const k = (a < 0.07 ? a / 0.07 : Math.exp(-(a - 0.07) / (d * 0.3))) * (1 - sstep(d * 0.75, d, a)), P0 = mouthW(ch, o.dx ?? 0.06), sc = ch.root.scale.x * (o.s ?? 1);
    spr('glow', P0, 0.4 * sc * k, { add: true, col: '#ffe9a0', op: 0.9, top: !!o.top }); spr('spark', P0, 0.55 * sc * k, { add: true, rot: 0.3 + a * 2, col: '#fffbe0', top: !!o.top }); spr('spark', P0, 0.3 * sc * k, { add: true, rot: -a * 4 + 1.2, col: '#ffffff', top: !!o.top }); };
  // the pirate's feather: droop (0 proud .. 1 wilted) and a little sway
  const feather = (R, t, droop = 0, sway = 1) => { R.f1.rotation.set(0, 0.55 + 0.08 * Math.sin(t * 2.3) * sway, 0.85 - 1.5 * droop + 0.07 * Math.sin(t * 3.1) * sway); R.f2.rotation.set(0, 0, -0.5 - 1.1 * droop + 0.16 * Math.sin(t * 3.7 + 1) * sway); };
  // a wobbly «drunk» sway for the pirate: the whole body rolls, the arms float (k 0..1)
  const sway = (ch, t, k = 1, ph = 0) => { ch.root.rotation.z += k * 0.09 * Math.sin(t * 2.6 + ph); ch.torso.rotation.z += k * 0.12 * Math.sin(t * 2.6 + ph + 0.8); ch.head.rotation.z += k * 0.1 * Math.sin(t * 2.6 + ph + 1.6); };
  // the expressive hands: arm angles added on top of a pose (o: rA/lA = [shoulder x, shoulder z, elbow x])
  const arms = (ch, rA, lA) => { const r = ch.arms.find((a) => a.side === -1), l = ch.arms.find((a) => a.side === 1);
    if (rA) { r.sh.rotation.x += rA[0]; r.sh.rotation.z += rA[1]; r.el.rotation.x += rA[2]; } if (lA) { l.sh.rotation.x += lA[0]; l.sh.rotation.z += lA[1]; l.el.rotation.x += lA[2]; } };
  // blend an IK target into the current arm (k 0..1)
  const blendReach = (c, side, T, k, o = {}) => { if (k <= 0) return; const a = c.arms.find((x) => x.side === side), q0 = a.sh.quaternion.clone(), e0 = a.el.rotation.x;
    reach(c, side, T, o); if (k < 1) { a.sh.quaternion.copy(q0.slerp(a.sh.quaternion.clone(), k)); a.el.rotation.x = lerp(e0, a.el.rotation.x, k); } };
  const pointAt = (c, side, T, k = 1, o = {}) => { if (k <= 0) return; c.root.updateMatrixWorld(true); const a = c.arms.find((x) => x.side === side), S0 = a.sh.getWorldPosition(V(0, 0, 0)), d = T.clone().sub(S0).normalize();
    blendReach(c, side, S0.addScaledVector(d, (o.ext ?? 0.6) * c.root.scale.x), k, { pole: o.pole || [side * 0.5, -1, 0] }); a.finger.visible = k > 0.4; };
  const thumbOf = (c, side) => { const a = c.arms.find((x) => x.side === side); const hand = a.el.children.find((m) => m.isMesh && m.children.some((k) => k.isMesh && !k.userData.outline)); return hand.children.find((k) => k.isMesh && !k.userData.outline); };
  const THUMB0 = new Map();
  const thumbUp = (c, side, k) => { const th = thumbOf(c, side); if (!THUMB0.has(th)) THUMB0.set(th, th.position.clone()); const p0 = THUMB0.get(th); th.position.copy(p0).lerp(V(-side * 0.035, 0.1, 0.02), k); th.scale.set(1, 1 + 1.2 * k, 1); };
  const thumbReset = () => { for (const [th, p0] of THUMB0) { th.position.copy(p0); th.scale.set(1, 1, 1); } };
  // an object held at a hand's grip (aligned to the hand)
  const inHand = (c, side, p, o = {}) => { c.root.updateMatrixWorld(true); const a = c.arms.find((x) => x.side === side); p.visible = true; a.grip.getWorldPosition(p.position); a.grip.getWorldQuaternion(p.quaternion);
    if (o.rot) p.quaternion.multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(...o.rot))); if (o.off) p.position.add(V(...o.off).applyQuaternion(p.quaternion)); p.scale.setScalar((o.s ?? 1) * (p.userData.s0 || 1)); return p; };

  // ================================================================ 1. the bay (San Vicente, 2002): turquoise water, our galleon (bow +x) anchored off a
  // beach of palms with fishermen's huts and a wooden pier, green hills; the crew's film gear on deck; the inflatable launch
  const BAY = {};
  {
    const g = G.bay;
    BAY.sky = K.sky(g, { top: '#2a78d4', mid: '#82c8f0', hor: '#dcf4f4' });
    K.clouds(g, 5, { n: 14, color: '#ffffff', glow: '#e8f4ff', y: 70, dist: 330 });
    BAY.seaT = rtex(512, 512, waterDraw('#17a2b6', '#46ccd2', 'rgba(255,255,255,0.55)', 70), 70, 70);
    const sea = mesh(new THREE.PlaneGeometry(1400, 1400), toonMat('#ffffff', { map: BAY.seaT }), { cast: false }); sea.rotation.x = -PI / 2; g.add(sea); BAY.sea = sea;
    // shallows near the beach (lighter), the beach, the hills
    const shT = tex(64, 256, (c, W, H) => { const gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, 'rgba(120,230,220,0)'); gr.addColorStop(1, 'rgba(150,240,225,0.85)'); c.fillStyle = gr; c.fillRect(0, 0, W, H); });
    const shallow = mesh(new THREE.PlaneGeometry(500, 40), new THREE.MeshBasicMaterial({ map: shT, transparent: true, depthWrite: false }), { cast: false }); shallow.rotation.x = -PI / 2; shallow.position.set(0, 0.03, -64); g.add(shallow);
    const sand = mesh(new THREE.SphereGeometry(1, 48, 16), toonMat('#f0dcaa'), { cast: false }); sand.scale.set(260, 2.2, 26); sand.position.set(0, -0.9, -96); g.add(sand);
    for (let i = 0; i < 14; i++) { const h = mesh(new THREE.SphereGeometry(1, 24, 14), toonMat(['#3a8a48', '#2e7a3e', '#4a9a52', '#358444'][i % 4]), { cast: false }); h.scale.set(40 + 30 * hash(i, 1), 18 + 26 * hash(i, 2), 26 + 10 * hash(i, 3)); h.position.set(-260 + i * 40 + 12 * hash(i, 4), -4, -128 - 30 * hash(i, 5)); g.add(h); }
    const far = mesh(new THREE.SphereGeometry(1, 24, 12), toonMat('#6aa8a0'), { cast: false }); far.scale.set(160, 22, 30); far.position.set(80, -6, 340); g.add(far);
    for (let i = 0; i < 26; i++) { const p = palm(6 + 3 * hash(i, 7), i + 3); p.position.set(-130 + i * 10 + 5 * hash(i, 8), 0.6, -82 - 9 * hash(i, 9)); p.rotation.y = hash(i, 10) * 6; p.scale.setScalar(1.1); g.add(p); }
    for (let i = 0; i < 6; i++) { const h = hut(i); h.position.set(-58 + i * 15 + 4 * hash(i, 11), 0.8, -90 - 4 * hash(i, 12)); h.rotation.y = (hash(i, 13) - 0.5) * 0.5; g.add(h); }
    // the wooden pier to the anchorage, rowing boats
    { const pt = rtex(128, 512, woodDraw('#a87c4a', 'rgba(60,40,20,0.6)', 20), 1, 12); const deck = box(2.6, 0.16, 56, toonMat('#ffffff', { map: pt }), -24, 1.3, -48, 0.01); g.add(deck);
      for (let z = -76; z <= -20; z += 4) for (const s of [-1, 1]) g.add(cylM(0.14, 0.16, 2.8, '#6a4a2a', -24 + s * 1.2, 0.2, z, 0.006, 8));
      for (const [x, z, r] of [[-20.5, -30, 0.3], [-27.5, -38, -0.2], [-19.8, -55, 0.6]]) { const b = new THREE.Group(); b.position.set(x, 0.15, z); b.rotation.y = r; g.add(b);
        const bh = outline(mesh(new THREE.SphereGeometry(1, 16, 8, 0, PI * 2, PI / 2, PI / 2), toonMat(['#e8e0c8', '#3a7ab8', '#e86a3a'][Math.floor(hash(x, 1) * 3)], { side: THREE.DoubleSide })), 0.01); bh.scale.set(0.8, 0.45, 2.1); b.add(bh); b.add(box(1.4, 0.06, 0.3, '#8a6038', 0, -0.05, 0.2, 0.004)); } }
    // the galleon
    const GL = galleon(); BAY.ship = GL.g; BAY.P = GL.P; g.add(GL.g);
    // the waterline foam round the hull (a ring of sprites is added per frame when it sinks)
    // the crew's gear on deck (2002): the 35 mm camera on its tripod and geared head, the combo monitor cart under a beach
    // umbrella, a silver reflector on a stand, apple boxes, taped cables
    const gear = new THREE.Group(); GL.g.add(gear); BAY.gear = gear;
    { const cam = new THREE.Group(); cam.position.set(4.9, 1.5, -1.1); cam.rotation.y = -PI / 2 - 0.25; gear.add(cam);
      for (let i = 0; i < 3; i++) { const a = i / 3 * PI * 2; cam.add(tube(V(0, 1.15, 0), V(Math.sin(a) * 0.55, 0, Math.cos(a) * 0.55), 0.03, '#2a2a30', 0.003, 6)); }
      const hd = new THREE.Group(); hd.position.y = 1.2; cam.add(hd); hd.add(box(0.36, 0.14, 0.36, '#3a3e46', 0, 0, 0, 0.005)); for (const s of [-1, 1]) { const wl = cylM(0.09, 0.09, 0.03, '#1a1a1e', s * 0.22, 0, 0.05, 0.003, 12); wl.rotation.z = PI / 2; hd.add(wl); }
      hd.add(rbox(0.3, 0.3, 0.55, 0.04, '#2a2c34', 0, 0.24, 0, 0.008)); const mag = cylM(0.17, 0.17, 0.12, '#3a3c44', 0, 0.52, -0.08, 0.006, 20); mag.rotation.z = PI / 2; hd.add(mag); const mag2 = mag.clone(); mag2.position.z = 0.12; hd.add(mag2);
      const lens = cylM(0.08, 0.09, 0.3, '#16161a', 0, 0.26, 0.42, 0.006, 14); lens.rotation.x = PI / 2; hd.add(lens); hd.add(box(0.32, 0.24, 0.12, '#16161a', 0, 0.26, 0.62, 0.006)); }
    { const cart = new THREE.Group(); cart.position.set(3.5, 1.5, 1.55); cart.rotation.y = -PI / 2 + 0.4; gear.add(cart); BAY.cart = cart;
      cart.add(box(0.8, 0.06, 0.5, '#3a3a40', 0, 0.75, 0, 0.004)); cart.add(box(0.8, 0.06, 0.5, '#3a3a40', 0, 0.2, 0, 0.004)); for (const [x, z] of [[-0.37, -0.22], [0.37, -0.22], [-0.37, 0.22], [0.37, 0.22]]) { cart.add(cylM(0.02, 0.02, 0.75, '#8a9098', x, 0.45, z, 0.002, 6)); cart.add(ball(0.05, '#1a1a1a', x, 0.05, z, 0.002, 8)); }
      for (const s of [-1, 1]) { cart.add(box(0.36, 0.28, 0.24, '#1e1e22', s * 0.19, 0.95, 0, 0.005)); const scr = plane(0.3, 0.22, glowMat('#6a8ab0'), s * 0.19, 0.95, 0.121); cart.add(scr); }
      cart.add(cylM(0.02, 0.02, 1.9, '#e8e8e8', 0.3, 1.2, -0.2, 0.002, 6)); const um = outline(mesh(new THREE.ConeGeometry(1.0, 0.45, 12, 1, true), toonMat('#ffffff', { map: tex(256, 32, (c, W, H) => { for (let i = 0; i < 12; i++) { c.fillStyle = i % 2 ? '#e8323a' : '#f8f4ea'; c.fillRect(i * W / 12, 0, W / 12, H); } }), side: THREE.DoubleSide })), 0.01); um.position.set(0.3, 2.2, -0.2); cart.add(um); }
    { const st = new THREE.Group(); st.position.set(-0.6, 1.5, -1.85); gear.add(st); for (let i = 0; i < 3; i++) { const a = i / 3 * PI * 2; st.add(tube(V(0, 0.8, 0), V(Math.sin(a) * 0.45, 0, Math.cos(a) * 0.45), 0.02, '#8a9098', 0.002, 5)); }
      st.add(cylM(0.02, 0.02, 1.0, '#8a9098', 0, 1.2, 0, 0.002, 6)); const rf = reflector(0.55); rf.position.y = 1.75; rf.rotation.set(-0.2, 0.6, 0); st.add(rf); }
    for (const [x, z, r] of [[2.6, 1.9, 0.2], [2.95, 1.7, 0.9], [-3.4, -1.9, 0.4]]) gear.add(box(0.5, 0.26, 0.3, '#c8a070', x, 1.63, z, 0.006).rotateY(r));
    { const cab = []; for (let i = 0; i < 12; i++) cab.push(V(5.0 - i * 0.45, 1.53, -1.0 + 0.35 * Math.sin(i * 0.9))); gear.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(cab), 60, 0.025, 5), toonMat('#1a1a1e'), { cast: false })); }
    // the inflatable launch (grey tubes, a wooden floor, the outboard), with the 35 mm camera team (hookb)
    { const L = new THREE.Group(); g.add(L); BAY.launch = L; const tm = toonMat('#5e646c');
      for (const s of [-1, 1]) { const tb = outline(mesh(new THREE.CapsuleGeometry(0.3, 3.4, 6, 14), tm), 0.012); tb.rotation.x = PI / 2; tb.position.set(s * 0.75, 0.25, 0); L.add(tb); const st = mesh(new THREE.TorusGeometry(0.301, 0.02, 4, 16), toonMat('#f08a20')); st.position.set(s * 0.75, 0.25, 0.6); L.add(st); }
      const bow = outline(mesh(new THREE.TorusGeometry(0.75, 0.3, 10, 18, PI), tm), 0.012); bow.rotation.x = -PI / 2; bow.position.set(0, 0.25, 1.7); L.add(bow);
      L.add(box(1.5, 0.08, 3.6, '#a87c4a', 0, 0.06, 0.1, 0.006)); L.add(box(1.4, 0.4, 0.1, '#3a3e46', 0, 0.3, -1.8, 0.006));
      const ob = new THREE.Group(); ob.position.set(0, 0.5, -2.0); L.add(ob); ob.add(rbox(0.36, 0.5, 0.42, 0.08, '#2a2a30', 0, 0.2, -0.1, 0.008)); ob.add(box(0.1, 0.9, 0.12, '#2a2a30', 0, -0.4, -0.2, 0.004));
      L.add(box(0.5, 0.45, 0.4, '#3a3e46', 0, 0.3, -0.6, 0.006)); }
  }
  // characters standing on the moving ship (hook): their set-local position is taken as ship-local and carried by the hull
  const onShip = (c, upright = false) => { const Sh = BAY.ship; Sh.updateMatrix(); const lp = c.root.position.clone().sub(O.bay); c.root.position.copy(lp.applyMatrix4(Sh.matrix)).add(O.bay); if (!upright) c.root.quaternion.premultiply(Sh.quaternion); };
  const shipW = (x, y, z) => { const Sh = BAY.ship; Sh.updateMatrix(); return V(x, y, z).applyMatrix4(Sh.matrix).add(O.bay); };
  // the sinking (hook): pitch (bow down), heel and depth by time; h = the forecastle deck height over the water at the bow
  // (the sea is at the pirate's boots from the first frame; at «hundiendo» (2.71) the bow lurches under; by the cut the water
  // is up to his shoulders and he is still grinning)
  const sinkAt = (t) => { const ph = kf(t, [[0, -0.08], [2.68, -0.11], [2.9, -0.19], [5.0, -0.25]]), heel = 0.05 + 0.02 * Math.sin(t * 1.3), h = kf(t, [[0, -0.1], [2.68, -0.28], [2.9, -0.6], [3.6, -0.8], [4.6, -1.08], [5.0, -1.2]]) + 0.04 * Math.sin(t * 2.1);
    const d = 7.4 * Math.sin(ph) + 2.3 * Math.cos(ph) - h; return { ph, heel, d }; };
  const sink = (t) => { const k = sinkAt(t), Sh = BAY.ship; Sh.rotation.set(k.heel, 0, k.ph); Sh.position.set(0, -k.d, 0); };

  // ================================================================ 2. the make-up trailer (2002): a long mirror under a fluorescent tube (no bulbs), a counter
  // with pencils, brushes, the case of gold caps, a towel, a little fan; test photos stuck on the mirror; a window on the beach;
  // a sofa opposite; a tube TV with a VHS player on a corner shelf. The mirror is a window onto a mirrored copy of the room
  const TRL = {}, ZM = -1.15;
  {
    const g = G.trailer, wallT = rtex(256, 256, woodDraw('#d8c4a0', 'rgba(120,90,50,0.35)', 10), 3, 1), floorT = rtex(256, 256, tileDraw('#8a9aa0', '#6a7a80', 8, '#9aaab0'), 6, 3);
    // the room and its mirror copy behind the glass (the copy has no ceiling light, just the shapes)
    for (const m of [1, -1]) { const z0 = m > 0 ? 0 : 2 * ZM, k = (z) => (m > 0 ? z : 2 * ZM - z);
      g.add(flat(7, 2.4, toonMat('#ffffff', { map: floorT }), 0, 0.005, k(0.05)));
      const back = plane(7, 2.4, toonMat('#ffffff', { map: wallT }), 0, 1.2, k(1.25)); back.rotation.y = m > 0 ? PI : 0; g.add(back);
      for (const x of [-3.3, 3.3]) { const w = plane(2.4, 2.4, toonMat('#ffffff', { map: wallT }), x, 1.2, k(0.05)); w.rotation.y = x < 0 ? PI / 2 : -PI / 2; g.add(w); }
      g.add(ceiling(7, 2.4, '#e8e4d8', '#3a3830', 0, 2.35, k(0.05)));
      // the window on the sofa wall, with the beach outside
      const win = plane(1.3, 0.8, new THREE.MeshBasicMaterial({ map: tex(512, 320, beachViewDraw), toneMapped: false }), -1.6, 1.55, k(1.24)); win.rotation.y = m > 0 ? PI : 0; g.add(win);
      const fr = new THREE.Group(); fr.position.set(-1.6, 1.55, k(1.22)); fr.rotation.y = m > 0 ? PI : 0; g.add(fr); for (const [w, h, x, y] of [[1.42, 0.06, 0, 0.43], [1.42, 0.06, 0, -0.43], [0.06, 0.9, 0.68, 0], [0.06, 0.9, -0.68, 0], [0.04, 0.8, 0, 0]]) fr.add(box(w, h, 0.05, '#f4f0e4', x, y, 0, 0.004));
      // the sofa (brown corduroy), a cushion
      const sofa = new THREE.Group(); sofa.position.set(0.2, 0, k(0.82)); sofa.rotation.y = m > 0 ? PI : 0; g.add(sofa);
      sofa.add(rbox(2.0, 0.42, 0.75, 0.08, '#8a5a3a', 0, 0.21, 0, 0.01)); sofa.add(rbox(2.0, 0.55, 0.2, 0.08, '#7a4a2e', 0, 0.65, -0.3, 0.01)); for (const s of [-1, 1]) sofa.add(rbox(0.2, 0.62, 0.75, 0.08, '#7a4a2e', s * 1.0, 0.31, 0, 0.01));
      sofa.add(rbox(0.5, 0.36, 0.14, 0.06, '#c8a04a', -0.6, 0.6, -0.16, 0.008).rotateZ(0.2));
      // the TV corner (x 2.5): a shelf, a tube TV, a VHS player
      const tvG = new THREE.Group(); tvG.position.set(2.55, 0, k(-0.6)); tvG.rotation.y = m > 0 ? -1.03 : PI + 1.03; g.add(tvG); if (m > 0) TRL.tvG = tvG;
      tvG.add(box(0.7, 0.9, 0.55, '#6a4a2e', 0, 0.45, 0, 0.008)); tvG.add(box(0.5, 0.09, 0.36, '#2a2a2e', 0, 0.95, 0.04, 0.005));
      tvG.add(rbox(0.62, 0.5, 0.5, 0.05, '#3a3a40', 0, 1.25, 0, 0.01)); tvG.add(box(0.52, 0.12, 0.03, '#2a2a2e', 0, 1.06, 0.25, 0.004));
      for (const s of [-1, 1]) tvG.add(cylM(0.006, 0.006, 0.45, '#c8c8d0', s * 0.12, 1.65, -0.08, 0.002, 4).rotateZ(-s * 0.5));
      if (m > 0) { TRL.tvD = dyn(320, 240); const scr = plane(0.5, 0.375, new THREE.MeshBasicMaterial({ map: TRL.tvD.tex, toneMapped: false }), 0, 1.27, 0.255); tvG.add(scr); TRL.scr = scr;
        TRL.vhsClock = plane(0.1, 0.03, glowMat('#6aff8a'), 0.12, 0.95, 0.225); tvG.add(TRL.vhsClock); }
      else tvG.add(plane(0.5, 0.375, toonMat('#2a3038'), 0, 1.27, 0.255));
    }
    // the mirror wall: the counter, the glass, the fluorescent tube, the photos
    g.add(box(4.4, 0.06, 0.55, '#e8e4dc', -0.5, 0.86, ZM + 0.28, 0.006)); g.add(box(4.4, 0.8, 0.5, '#b89a72', -0.5, 0.43, ZM + 0.27, 0.008));
    for (const x of [-2.4, -1.2, 0.0, 1.2]) g.add(box(0.5, 0.3, 0.02, '#a88a62', x, 0.55, ZM + 0.525, 0.003));
    const glass = plane(4.2, 0.95, new THREE.MeshBasicMaterial({ color: '#cfe8f0', transparent: true, opacity: 0.1, depthWrite: false, toneMapped: false }), -0.5, 1.42, ZM + 0.005); g.add(glass);
    for (const [w, h, x, y] of [[4.3, 0.06, -0.5, 1.92], [4.3, 0.06, -0.5, 0.92], [0.06, 1.05, -2.65, 1.42], [0.06, 1.05, 1.65, 1.42]]) g.add(box(w, h, 0.05, '#d8d4c8', x, y, ZM + 0.02, 0.004));
    g.add(box(4.3, 0.36, 0.08, '#e8e4dc', -0.5, 2.15, ZM + 0.03, 0.006));
    const tubeL = mesh(new THREE.CylinderGeometry(0.03, 0.03, 3.6, 10), glowMat('#f4fbff'), { cast: false }); tubeL.rotation.z = PI / 2; tubeL.position.set(-0.5, 2.03, ZM + 0.14); g.add(tubeL); g.add(box(3.8, 0.04, 0.16, '#c8c8c0', -0.5, 2.07, ZM + 0.12, 0.004));
    const tubeM = tubeL.clone(); tubeM.position.z = ZM - 0.14; g.add(tubeM);
    // the photos on the mirror edges: make-up tests of the pirate (drawn), a beach, a crew group
    const photoT = (k) => tex(160, 200, (c, W, H) => { c.fillStyle = '#f8f6ee'; c.fillRect(0, 0, W, H); c.fillStyle = ['#9ad0e8', '#f0d8a8', '#c8e0c8'][k]; c.fillRect(10, 10, W - 20, H - 50);
      if (k === 0) { c.save(); c.beginPath(); c.rect(10, 10, W - 20, H - 50); c.clip(); pirateArt(c, W / 2, H * 1.45, H * 0.4, { grin: 1, gold: 5, sway: 0.05 }); c.restore(); }
      else if (k === 1) { c.fillStyle = '#2ab0b8'; c.fillRect(10, 60, W - 20, 40); c.fillStyle = '#2e6a4e'; c.fillRect(40, 80, 60, 18); }
      else { for (let i = 0; i < 4; i++) { c.fillStyle = ['#f0d2b4', '#e2b48c', '#f6dcc4', '#9a6844'][i]; c.beginPath(); c.arc(30 + i * 34, 80, 14, 0, 7); c.fill(); c.fillStyle = ['#ec7c3a', '#5a8a5a', '#2c3c5c', '#c8323a'][i]; c.fillRect(18 + i * 34, 96, 24, 40); } }
      fitLetter(c, ['PRUEBA 3', 'BAHÍA', 'EQUIPO'][k], W / 2, H - 22, W * 0.8, 20, '#3a3a40', MONO, 700); });
    [[-2.45, 1.72, 0.12, 0], [-2.3, 1.2, -0.1, 1], [1.45, 1.7, -0.08, 2], [1.5, 1.18, 0.1, 0], [0.08, 1.8, -0.1, 2]].forEach(([x, y, r, k]) => { const p = plane(0.16, 0.2, toonMat('#ffffff', { map: photoT(k) }), x, y, ZM + 0.012); p.rotation.z = r; g.add(p); });
    // counter clutter: brushes in a cup, pencils, a palette, a towel, hairspray, a little fan, a box of tissues
    const cy = 0.89;
    g.add(cylM(0.05, 0.045, 0.12, '#3a6a8a', -1.6, cy + 0.06, ZM + 0.2, 0.004, 12)); for (let i = 0; i < 6; i++) g.add(cylM(0.006, 0.006, 0.2, ['#1a1a1e', '#8a5a3a', '#c8323a'][i % 3], -1.6 + (hash(i, 1) - 0.5) * 0.05, cy + 0.16, ZM + 0.2 + (hash(i, 2) - 0.5) * 0.05, 0.002, 5).rotateZ((hash(i, 3) - 0.5) * 0.4));
    g.add(rbox(0.28, 0.025, 0.16, 0.01, '#2a2a2e', -1.05, cy + 0.012, ZM + 0.24, 0.003)); for (let i = 0; i < 8; i++) g.add(cylM(0.016, 0.016, 0.01, ['#e8c0a0', '#c89a7a', '#8a4a3a', '#3a2a2a', '#c87a8a', '#e8d0b0', '#6a4a3a', '#1a1a1e'][i], -1.15 + (i % 4) * 0.06, cy + 0.03, ZM + 0.2 + Math.floor(i / 4) * 0.07, 0, 10));
    g.add(rbox(0.5, 0.05, 0.3, 0.02, '#f4f0e8', 0.7, cy + 0.025, ZM + 0.22, 0.004).rotateY(0.2)); g.add(cylM(0.035, 0.035, 0.24, '#c8323a', 1.15, cy + 0.12, ZM + 0.15, 0.004, 10));
    g.add(rbox(0.22, 0.1, 0.12, 0.02, '#f0f0f4', -2.0, cy + 0.05, ZM + 0.2, 0.004));
    { const fan = new THREE.Group(); fan.position.set(1.4, cy, ZM + 0.3); fan.rotation.y = -0.6; g.add(fan); fan.add(cylM(0.08, 0.1, 0.04, '#e8e8e8', 0, 0.02, 0, 0.004, 14)); fan.add(cylM(0.015, 0.015, 0.25, '#e8e8e8', 0, 0.15, 0, 0.002, 6));
      fan.add(outline(mesh(new THREE.TorusGeometry(0.13, 0.008, 4, 20), toonMat('#d8d8d8')), 0.002).translateY(0.3)); const bl = new THREE.Group(); bl.position.y = 0.3; fan.add(bl); TRL.fanBl = bl; for (let k = 0; k < 3; k++) { const b = box(0.04, 0.1, 0.008, '#9ac8e8', 0, 0.06, 0, 0.002); const pv = new THREE.Group(); pv.rotation.z = k / 3 * PI * 2; pv.add(b); bl.add(pv); } }
    // the make-up chair (chrome base, black seat) at the mirror, a stool
    { const ch = new THREE.Group(); ch.position.set(-0.6, 0, -0.35); g.add(ch); TRL.chair = ch; ch.add(cylM(0.25, 0.3, 0.05, '#b8bcc4', 0, 0.03, 0, 0.004, 18)); ch.add(cylM(0.04, 0.04, 0.45, '#b8bcc4', 0, 0.25, 0, 0.003, 10));
      ch.add(rbox(0.5, 0.09, 0.48, 0.04, '#1e1e22', 0, 0.52, 0, 0.006)); ch.add(rbox(0.48, 0.55, 0.08, 0.04, '#1e1e22', 0, 0.85, 0.24, 0.006)); for (const s of [-1, 1]) ch.add(rbox(0.06, 0.06, 0.4, 0.02, '#1e1e22', s * 0.27, 0.72, 0.02, 0.004)); }
    // a rail of costumes by the door (shirts, a mustard waistcoat, a navy hat on a hook)
    { g.add(cylM(0.015, 0.015, 1.4, '#b8bcc4', 3.0, 1.85, 0.4, 0.002, 6).rotateX(PI / 2)); for (let i = 0; i < 5; i++) { const sh = rbox(0.42, 0.7, 0.08, 0.04, ['#f4f0e4', '#d8a43a', '#f4f0e4', '#6a4a2e', '#1e6a3e'][i], 3.0, 1.45, -0.1 + i * 0.22, 0.006); sh.rotation.y = PI / 2; g.add(sh); } }
    TRL.mirrorZ = ZM;
  }

  // ================================================================ 3. the projection room (Burbank, 2002): stepped rows of leather armchairs, the big
  // screen (the dailies: our pirate zig-zagging on deck), the beam from the booth with dust, sconces, closed blinds, a console
  // phone, water bottles on the armrests. The booth behind the back wall holds the 35 mm projector
  const PRJ = {}, PD = 6.2;
  {
    const g = G.proj, wallT = rtex(256, 256, stripeDraw('#3e3644', '#342c3a', 6), 8, 1);
    g.add(flat(11, 16, toonMat('#ffffff', { map: rtex(256, 256, carpetDraw('#3a2a34'), 6, 8) }), 0, 0.005, 0.8));
    for (const x of [-5.5, 5.5]) { const w = plane(16, 5.6, toonMat('#ffffff', { map: wallT }), x, 2.8, 0.8); w.rotation.y = x < 0 ? PI / 2 : -PI / 2; g.add(w); }
    g.add(plane(11, 5.6, toonMat('#141218'), 0, 2.8, -PD - 0.12));
    // the back wall with the booth window (x -0.8..0.8, y 3.0..3.9)
    for (const [w, h, x, y] of [[4.3, 5.6, -3.35, 2.8], [4.3, 5.6, 3.35, 2.8], [2.4, 2.2, 0, 1.1], [2.4, 2.5, 0, 4.35]]) { const p = plane(w, h, toonMat('#ffffff', { map: wallT }), x, y, 7.2); p.rotation.y = PI; g.add(p); }
    for (const [w, h, x, y] of [[2.5, 0.06, 0, 2.2], [2.5, 0.06, 0, 3.1], [0.06, 0.96, -1.22, 2.65], [0.06, 0.96, 1.22, 2.65]]) g.add(box(w, h, 0.14, '#1a1a1e', x, y, 7.2, 0.004));
    g.add(ceiling(11, 16, '#24202a', '#000000', 0, 5.6, 0.8));
    // the booth: a floor at window height, walls, the projector with its two reels, a film can, a lamp
    g.add(box(3.2, 0.1, 2.4, '#2a2a2e', 0, 1.75, 8.4, 0.006)); for (const x of [-1.6, 1.6]) g.add(box(0.1, 3.0, 2.4, '#3a3a40', x, 3.3, 8.4, 0.006)); g.add(box(3.2, 3.0, 0.1, '#3a3a40', 0, 3.3, 9.6, 0.006)); g.add(box(3.2, 0.1, 2.4, '#2a2a2e', 0, 4.8, 8.4, 0.006));
    { const pj = new THREE.Group(); pj.position.set(0.12, 1.8, 7.95); g.add(pj); PRJ.proj = pj;
      pj.add(box(0.36, 0.5, 0.36, '#2a3a4a', 0, 0.25, 0.1, 0.006)); pj.add(rbox(0.4, 0.42, 0.95, 0.06, '#3a5068', 0, 0.68, 0, 0.008)); pj.add(cylM(0.07, 0.08, 0.3, '#1a1a1e', 0, 0.68, -0.6, 0.004, 14).rotateX(PI / 2));
      PRJ.reels = []; for (const z of [-0.3, 0.42]) { const r = new THREE.Group(); r.position.set(0, 1.22, z); pj.add(r); r.add(cylM(0.34, 0.34, 0.05, '#8a8a92', 0, 0, 0, 0.004, 24).rotateZ(PI / 2)); r.add(cylM(0.24, 0.24, 0.07, '#2a2018', 0, 0, 0, 0, 24).rotateZ(PI / 2)); for (let k = 0; k < 3; k++) { const s = box(0.08, 0.04, 0.4, '#5a5a62', 0, 0, 0, 0); s.rotation.x = k * PI / 3; r.add(s); } PRJ.reels.push(r); }
      g.add(cylM(0.22, 0.22, 0.06, '#8a8a92', -0.9, 1.84, 8.6, 0.004, 20)); g.add(cylM(0.22, 0.22, 0.06, '#8a8a92', -0.9, 1.9, 8.6, 0.004, 20)); }
    // the screen and its black masking, a low stage under it
    PRJ.scrD = dyn(640, 344); PRJ.scr = plane(7.6, 4.08, new THREE.MeshBasicMaterial({ map: PRJ.scrD.tex, toneMapped: false }), 0, 3.0, -PD); PRJ.scr.material.color.setScalar(0.8); g.add(PRJ.scr);
    for (const [w, h, x, y] of [[8.4, 0.4, 0, 5.24], [8.4, 0.3, 0, 0.82], [0.4, 4.9, -4.0, 3.0], [0.4, 4.9, 4.0, 3.0]]) g.add(box(w, h, 0.06, '#0e0e12', x, y, -PD + 0.02, 0));
    g.add(box(10.6, 0.5, 0.9, '#2a2230', 0, 0.25, -PD + 0.45, 0.008));
    // the stepped rows: four leather armchairs each, a water bottle on some armrests
    PRJ.rows = [0.4, 2.0, 3.6]; PRJ.xs = [-1.95, -0.65, 0.65, 1.95];
    PRJ.rows.forEach((z, r) => { const ry = 0.32 * r; if (r) g.add(box(10.6, ry, 1.6, '#2e2430', 0, ry / 2, z + 0.05, 0.008));
      PRJ.xs.forEach((x, i) => { const s = new THREE.Group(); s.position.set(x, ry, z); g.add(s);
        s.add(rbox(0.9, 0.42, 0.78, 0.08, '#5a2e22', 0, 0.21, 0, 0.008)); s.add(rbox(0.8, 0.1, 0.7, 0.05, '#6a3828', 0, 0.45, -0.02, 0.006)); s.add(rbox(0.9, 0.82, 0.2, 0.08, '#5a2e22', 0, 0.78, 0.33, 0.008));
        for (const sx of [-1, 1]) s.add(rbox(0.13, 0.22, 0.76, 0.05, '#4a241a', sx * 0.47, 0.55, 0, 0.006));
        if (hash(r, i) > 0.45) s.add(cylM(0.035, 0.035, 0.2, toonMat('#9ac8e8', { transparent: true, opacity: 0.8 }), 0.47, 0.76, -0.22, 0.003, 10)); }); });
    // sconces, closed blinds on the left wall, a console phone on a side table
    for (const z of [-3.4, 0.2, 3.8]) for (const x of [-5.44, 5.44]) { const s = cylM(0.16, 0.1, 0.24, glowMat('#ffcf8a'), x, 3.2, z, 0.004, 14); g.add(s); }
    { const bl = plane(2.6, 1.4, toonMat('#ffffff', { map: tex(256, 160, stripeDraw('#c8bc9a', '#8a7e62', 12, false)), emissive: '#3a3020' }), -5.46, 2.5, 2.2); bl.rotation.y = PI / 2; g.add(bl); }
    g.add(box(0.6, 0.7, 0.5, '#3a2a20', -3.7, 0.35, 0.4, 0.006)); g.add(rbox(0.3, 0.08, 0.24, 0.02, '#e8e4dc', -3.7, 0.74, 0.4, 0.004)); g.add(rbox(0.26, 0.05, 0.07, 0.02, '#e8e4dc', -3.7, 0.8, 0.33, 0.004));
    for (let i = 0; i < 6; i++) g.add(box(0.03, 0.012, 0.03, i === 1 ? '#ff6a3a' : '#8a8a92', -3.8 + (i % 3) * 0.05, 0.785, 0.44 + Math.floor(i / 3) * 0.05, 0));
    PRJ.beam = K.shaft(g, { from: [0.12, 2.48, 7.3], to: [0, 3.0, -PD], r0: 0.08, r1: 2.3, color: '#e8f0ff', opacity: 0.2 });
    PRJ.dust = K.dust(g, { center: [0.06, 2.75, 0.6], size: [3.6, 2.4, 13], n: 420, color: '#fff4dc', scale: 0.05, bright: 2.2, shaft: PRJ.beam });
  }
  // the dailies on the projection screen: 'walk' (you zig-zagging along the deck), 'subs' (you talking with a giant
  // subtitle band of gibberish)
  const prjScreen = (t, mode) => { const q = Math.round(t * 15), tt = q / 15; PRJ.scrD.draw(mode + q, (c, W, H) => { deckBG(c, W, H, (tt * 0.04) % 1);
    const talk = mode === 'subs' ? 0.5 + 0.5 * Math.sin(tt * 17) : 0;
    const px = mode === 'drunkA' ? 0.24 + 0.04 * Math.sin(tt * 2.2) : mode === 'drunkB' ? 0.76 + 0.04 * Math.sin(tt * 2.2) : 0.5 + 0.1 * Math.sin(tt * 1.7);
    pirateArt(c, W * px, H * (mode === 'subs' ? 1.25 : 1.22), H * (mode === 'subs' ? 0.4 : 0.42), { walk: mode === 'subs' ? 0 : 1, step: tt * 6, sway: 0.2 * Math.sin(tt * 2.6), armR: [1.1 + 0.5 * Math.sin(tt * 3.1), 0.7], armL: [0.9 + 0.5 * Math.sin(tt * 3.1 + 1.2), 0.5], grin: mode === 'subs' ? 0 : 0.6, talk, gold: 5, look: Math.sin(tt * 2) });
    if (mode === 'subs') { c.fillStyle = 'rgba(0,0,0,0.82)'; c.fillRect(W * 0.22, H * 0.7, W * 0.56, H * 0.24); chLetter(c, '¿¿MMBLRR…', W / 2, H * 0.76, W * 0.5, H * 0.1, '#ffe14a', 0); chLetter(c, 'GRMMF??', W / 2, H * 0.87, W * 0.4, H * 0.1, '#ffe14a', 0); }
    const v = c.createRadialGradient(W / 2, H / 2, H * 0.4, W / 2, H / 2, W * 0.62); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,0.35)'); c.fillStyle = v; c.fillRect(0, 0, W, H);
    c.fillStyle = 'rgba(255,255,255,0.05)'; for (let i = 0; i < 5; i++) c.fillRect(hash(i, q % 7) * W, 0, 2, H); }); };

  // ================================================================ 4. the big boss's office (Burbank, 2002): a window on the parking lot and its palms,
  // a huge desk with a multi-line phone and a galleon model, generic awards on a credenza, bookshelves, a ficus
  const OFF = {};
  const parkingDraw = (c, W, H) => { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#6ab0e8'); g.addColorStop(0.5, '#e4f0f0'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.fillStyle = '#b89a6a'; c.beginPath(); c.moveTo(0, H * 0.45); for (let i = 0; i <= 12; i++) c.lineTo(i * W / 12, H * (0.36 + 0.08 * Math.sin(i * 1.3) + 0.04 * hash(i, 2))); c.lineTo(W, H * 0.55); c.lineTo(0, H * 0.55); c.fill();
    c.fillStyle = '#e8dcc0'; c.fillRect(W * 0.55, H * 0.3, W * 0.4, H * 0.27); c.fillStyle = '#c8b898'; for (let i = 0; i < 6; i++) c.fillRect(W * (0.57 + i * 0.065), H * 0.36, W * 0.04, H * 0.04);
    c.fillStyle = '#8a8c90'; c.fillRect(0, H * 0.55, W, H * 0.45); c.fillStyle = '#f4f4f0'; for (let i = 0; i < 14; i++) c.fillRect(i * W / 14, H * 0.62, 4, H * 0.14);
    const cars = ['#c8323a', '#e8e8ec', '#2a3a5a', '#c8c4b8', '#1a1a1e', '#4a7a4a', '#b8a070'];
    for (let i = 0; i < 13; i++) { const x = i * W / 14 + 10, y = H * 0.64, w = W / 14 - 18; c.fillStyle = cars[i % 7]; c.beginPath(); c.roundRect(x, y, w, H * 0.09, 10); c.fill(); c.fillStyle = 'rgba(40,60,80,0.8)'; c.fillRect(x + w * 0.2, y + 4, w * 0.6, H * 0.03); }
    for (const [x, h] of [[0.08, 0.5], [0.3, 0.42], [0.5, 0.55], [0.78, 0.47], [0.95, 0.52]]) { c.strokeStyle = '#6a5034'; c.lineWidth = 7; c.beginPath(); c.moveTo(W * x, H * 0.62); c.quadraticCurveTo(W * (x + 0.01), H * (0.62 - h / 2), W * (x + 0.02), H * (0.62 - h)); c.stroke();
      c.strokeStyle = '#2e6a3a'; c.lineWidth = 9; for (let k = 0; k < 7; k++) { const a = PI * (0.1 + k / 6 * 0.8); c.beginPath(); c.moveTo(W * (x + 0.02), H * (0.62 - h)); c.quadraticCurveTo(W * (x + 0.02) + Math.cos(a) * 30, H * (0.62 - h) - 22, W * (x + 0.02) + Math.cos(a) * 62, H * (0.62 - h) + Math.sin(a) * 6 + 18); c.stroke(); } } };
  {
    const g = G.office, wallT = rtex(256, 256, plasterDraw('#e6dcc8'), 4, 2);
    g.add(flat(10, 9, toonMat('#ffffff', { map: rtex(256, 256, carpetDraw('#5a6e86'), 5, 5) }), 0, 0.005, 0.5));
    for (const x of [-4.5, 4.5]) { const w = plane(9, 3.2, toonMat('#ffffff', { map: wallT }), x, 1.6, 0.5); w.rotation.y = x < 0 ? PI / 2 : -PI / 2; g.add(w); }
    { const f = plane(9, 3.2, toonMat('#ffffff', { map: wallT }), 0, 1.6, 5); f.rotation.y = PI; g.add(f); }
    g.add(ceiling(9, 9, '#f2ece0', '#000000', 0, 3.2, 0.5));
    // the window wall: the parking lot, palms, a sound stage
    for (const [w, h, x, y] of [[9, 0.6, 0, 0.3], [9, 0.25, 0, 3.08], [1.5, 3.2, -3.75, 1.6], [1.5, 3.2, 3.75, 1.6]]) g.add(plane(w, h, toonMat('#ffffff', { map: wallT }), x, y, -3.4));
    g.add(plane(6.0, 2.35, new THREE.MeshBasicMaterial({ map: tex(1024, 400, parkingDraw), toneMapped: false }), 0, 1.78, -3.45));
    for (const x of [-3.0, -1.0, 1.0, 3.0]) g.add(box(0.07, 2.35, 0.08, '#e8e4dc', x, 1.78, -3.38, 0.004)); g.add(box(6.1, 0.08, 0.1, '#e8e4dc', 0, 0.62, -3.36, 0.004)); g.add(box(6.1, 0.08, 0.1, '#e8e4dc', 0, 2.95, -3.36, 0.004));
    // the desk (huge, walnut), the big chair, the multi-line phone, papers, a nameplate, the galleon model
    const W = '#6a3e22';
    g.add(rbox(2.9, 0.08, 1.2, 0.02, W, 0, 0.76, -1.5, 0.008)); for (const x of [-1.1, 1.1]) g.add(box(0.6, 0.72, 1.1, '#5a3420', x, 0.36, -1.5, 0.008)); g.add(box(1.7, 0.5, 0.05, '#5a3420', 0, 0.48, -0.96, 0.006));
    for (const x of [-1.1, 1.1]) for (const y of [0.18, 0.42, 0.62]) g.add(box(0.4, 0.015, 0.02, '#c8a050', x, y, -0.94, 0));
    { const ch = new THREE.Group(); ch.position.set(0, 0, -2.6); g.add(ch); OFF.chair = ch; ch.add(cylM(0.3, 0.32, 0.06, '#2a2a2e', 0, 0.04, 0, 0.004, 16)); ch.add(cylM(0.04, 0.04, 0.4, '#2a2a2e', 0, 0.25, 0, 0.003, 8));
      ch.add(rbox(0.7, 0.14, 0.62, 0.05, '#2a1a16', 0, 0.5, 0, 0.008)); ch.add(rbox(0.72, 1.0, 0.18, 0.08, '#2a1a16', 0, 1.05, -0.28, 0.008)); }
    OFF.phone = new THREE.Group(); OFF.phone.position.set(-0.95, 0.8, -1.45); OFF.phone.rotation.y = 0.3; g.add(OFF.phone);
    OFF.phone.add(rbox(0.32, 0.07, 0.24, 0.02, '#e4e0d8', 0, 0.035, 0, 0.004)); OFF.phone.add(rbox(0.28, 0.05, 0.07, 0.02, '#e4e0d8', 0, 0.09, -0.07, 0.004));
    for (let i = 0; i < 8; i++) OFF.phone.add(box(0.035, 0.012, 0.025, i % 3 === 0 ? '#ff7a3a' : '#9a9aa2', -0.1 + (i % 4) * 0.055, 0.075, 0.03 + Math.floor(i / 4) * 0.04, 0));
    for (let i = 0; i < 4; i++) { const p = plane(0.21, 0.29, toonMat(i % 2 ? '#f8f6ee' : '#eef0f4'), -0.25 + hash(i, 1) * 0.3, 0.802 + i * 0.002, -1.35 + hash(i, 2) * 0.2); p.rotation.set(-PI / 2, 0, (hash(i, 3) - 0.5) * 0.6); g.add(p); }
    g.add(box(0.34, 0.08, 0.05, '#c8a050', 0, 0.84, -1.02, 0.003));
    g.add(cylM(0.04, 0.035, 0.1, '#2a2a2e', 0.45, 0.85, -1.7, 0.003, 10));
    { const m = new THREE.Group(); m.position.set(0.85, 0.8, -1.55); g.add(m); OFF.model = m; m.add(box(0.5, 0.03, 0.14, '#3a2418', 0, 0.015, 0, 0.003)); m.add(cylM(0.01, 0.01, 0.08, '#c8a050', -0.12, 0.06, 0, 0.001, 6)); m.add(cylM(0.01, 0.01, 0.08, '#c8a050', 0.12, 0.06, 0, 0.001, 6));
      const hull = new THREE.Group(); hull.position.y = 0.12; m.add(hull); OFF.hull = hull; hull.add(rbox(0.56, 0.1, 0.14, 0.04, '#5a3420', 0, 0, 0, 0.004)); hull.add(box(0.14, 0.08, 0.14, '#5a3420', -0.24, 0.06, 0, 0.003)); hull.add(box(0.56, 0.02, 0.15, '#d8a440', 0, 0.045, 0, 0.002));
      for (const [x, h] of [[0.14, 0.42], [-0.02, 0.5], [-0.18, 0.34]]) { hull.add(cylM(0.006, 0.006, h, '#3a2418', x, 0.05 + h / 2, 0, 0.001, 5)); for (let k = 0; k < 2; k++) { const s = box(0.012, h * 0.3, h * 0.34, '#f4ecd8', x + 0.01, 0.12 + h * (0.22 + k * 0.36), 0, 0.002); hull.add(s); } }
      hull.add(cylM(0.004, 0.004, 0.2, '#3a2418', 0.36, 0.08, 0, 0.001, 4).rotateZ(-1.1)); }
    // the credenza with generic awards (cups, crystal plaques), a globe; bookshelves; a ficus; two chairs for the visitors
    g.add(box(3.0, 0.8, 0.5, '#5a3420', 0, 0.4, -3.05, 0.008));
    for (const [x, k] of [[-1.2, 0], [-0.7, 1], [0.6, 0], [1.15, 2]]) { if (k === 0) { g.add(cylM(0.05, 0.07, 0.06, '#2a2a2e', x, 0.83, -3.05, 0.003, 10)); g.add(cylM(0.1, 0.03, 0.18, toonMat('#f0c040', { emissive: '#4a3000' }), x, 0.95, -3.05, 0.004, 14)); }
      else if (k === 1) { const p = rbox(0.2, 0.28, 0.05, 0.02, toonMat('#bfe4f4', { transparent: true, opacity: 0.75 }), x, 0.94, -3.05, 0.003); g.add(p); }
      else { g.add(ball(0.13, '#4a8ac8', x, 1.0, -3.05, 0.004, 16)); g.add(cylM(0.03, 0.06, 0.12, '#c8a050', x, 0.86, -3.05, 0.003, 10)); } }
    { const bs = new THREE.Group(); bs.position.set(-4.3, 0, -1.2); bs.rotation.y = PI / 2; g.add(bs); bs.add(box(2.4, 2.4, 0.38, '#5a3420', 0, 1.2, 0, 0.008));
      for (let s = 0; s < 4; s++) for (let i = 0; i < 14; i++) if (hash(s, i) > 0.2) bs.add(box(0.12, 0.34 + 0.1 * hash(i, s), 0.26, ['#8a2a2a', '#2a4a6a', '#c8a050', '#3a5a3a', '#e8e0d0'][(i + s) % 5], -1.05 + i * 0.155, 0.32 + s * 0.56, 0.06, 0.002)); }
    { const f = new THREE.Group(); f.position.set(3.7, 0, -2.6); g.add(f); f.add(cylM(0.25, 0.2, 0.45, '#c8b89a', 0, 0.22, 0, 0.006, 14)); for (let i = 0; i < 9; i++) f.add(ball(0.35, '#3a7a3a', (hash(i, 1) - 0.5) * 0.6, 1.0 + hash(i, 2) * 0.9, (hash(i, 3) - 0.5) * 0.6, 0.006, 10)); }
    for (const x of [-0.85, 0.85]) { const ch = new THREE.Group(); ch.position.set(x, 0, 0.35); ch.rotation.y = -x * 0.25; g.add(ch); ch.add(rbox(0.6, 0.1, 0.56, 0.04, '#8a2a2a', 0, 0.45, 0, 0.006)); ch.add(rbox(0.6, 0.6, 0.1, 0.04, '#8a2a2a', 0, 0.78, 0.25, 0.006)); for (const sx of [-1, 1]) for (const sz of [-1, 1]) ch.add(cylM(0.02, 0.02, 0.42, '#3a2418', sx * 0.25, 0.2, sz * 0.22, 0.002, 6)); }
  }

  // ================================================================ 5. the dentist's surgery (2002): mint tiles, a reclining chair, the round lamp on its
  // arm, the instrument tray with the steel kidney dish where the gold caps fall, a poster of a denture, a cabinet, blinds
  const DEN = {};
  {
    const g = G.dent, tileT = rtex(256, 256, tileDraw('#cfe8e0', '#a8c8c0', 8), 5, 2);
    g.add(flat(7, 6, toonMat('#ffffff', { map: rtex(256, 256, tileDraw('#d8d4cc', '#bcb8b0', 4), 6, 5) }), 0, 0.005, 0));
    for (const x of [-3.5, 3.5]) { const w = plane(6, 3, toonMat('#ffffff', { map: tileT }), x, 1.5, 0); w.rotation.y = x < 0 ? PI / 2 : -PI / 2; g.add(w); }
    { const b = plane(7, 3, toonMat('#ffffff', { map: tileT }), 0, 1.5, -2.8); g.add(b); const f = plane(7, 3, toonMat('#ffffff', { map: tileT }), 0, 1.5, 3); f.rotation.y = PI; g.add(f); }
    g.add(ceiling(7, 6, '#f4f4f0', '#000000', 0, 3.0, 0));
    // the chair (pale blue vinyl): base, seat, the reclined back, the headrest, the arm of the lamp
    const ch = new THREE.Group(); ch.position.set(0, 0, 0); g.add(ch); DEN.chair = ch;
    ch.add(cylM(0.4, 0.45, 0.1, '#d8dce4', 0, 0.05, 0, 0.006, 20)); ch.add(cylM(0.1, 0.12, 0.38, '#d8dce4', 0, 0.28, 0, 0.004, 12));
    ch.add(rbox(0.62, 0.14, 0.75, 0.05, '#6aa8c8', 0, 0.52, 0.1, 0.008)); ch.add(rbox(0.6, 0.12, 0.62, 0.05, '#6aa8c8', 0, 0.42, 0.75, 0.008).rotateX(-0.5));
    { const bk = new THREE.Group(); bk.position.set(0, 0.58, -0.25); bk.rotation.x = -0.75; ch.add(bk); bk.add(rbox(0.6, 0.9, 0.14, 0.05, '#6aa8c8', 0, 0.45, 0, 0.008)); bk.add(rbox(0.32, 0.2, 0.12, 0.05, '#6aa8c8', 0, 0.98, 0.04, 0.006)); }
    for (const sx of [-1, 1]) ch.add(rbox(0.08, 0.06, 0.5, 0.02, '#e8e8ee', sx * 0.36, 0.68, 0.05, 0.004));
    // the lamp: a post behind, an arm, the round head
    g.add(cylM(0.04, 0.04, 1.9, '#e8e8ee', -0.55, 0.95, -1.3, 0.004, 10)); g.add(tube(V(-0.55, 1.9, -1.3), V(0.05, 2.05, -0.75), 0.03, '#e8e8ee', 0.004));
    { const lh = new THREE.Group(); lh.position.set(0.05, 2.0, -0.65); lh.rotation.x = 0.9; g.add(lh); lh.add(cylM(0.2, 0.24, 0.1, '#e8e8ee', 0, 0, 0, 0.006, 20)); lh.add(cylM(0.17, 0.17, 0.02, glowMat('#fffbe8'), 0, -0.055, 0, 0, 20)); DEN.lamp = lh; }
    // the tray on its swing arm, the kidney dish, instruments
    g.add(cylM(0.035, 0.035, 0.9, '#e8e8ee', 0.85, 0.45, -0.1, 0.004, 10)); g.add(rbox(0.5, 0.03, 0.34, 0.01, '#d0d4dc', 0.75, 0.92, 0.05, 0.004));
    DEN.dish = new THREE.Group(); DEN.dish.position.set(0.68, 0.94, 0.08); g.add(DEN.dish); { const d = mesh(new THREE.SphereGeometry(0.11, 18, 8, 0, PI * 2, PI / 2, PI / 2), toonMat('#c8ccd4', { side: THREE.DoubleSide })); d.scale.set(1.3, 0.35, 0.8); DEN.dish.add(outline(d, 0.003)); }
    for (let i = 0; i < 4; i++) { const ins = cylM(0.005, 0.005, 0.17, '#c8ccd4', 0.86 + i * 0.03, 0.945, 0.08, 0.002, 6); ins.rotation.x = PI / 2; g.add(ins); }
    // a cabinet with drawers and a sink, the poster of a denture, a window with blinds, a coat hook with your hat
    g.add(box(1.6, 0.9, 0.55, '#f0f0ec', -2.4, 0.45, -2.45, 0.006)); g.add(box(1.64, 0.04, 0.6, '#b8c0c8', -2.4, 0.92, -2.45, 0.004)); for (let i = 0; i < 3; i++) g.add(box(0.4, 0.02, 0.02, '#8a9098', -2.4, 0.25 + i * 0.25, -2.16, 0));
    g.add(plane(0.75, 1.0, toonMat('#ffffff', { map: tex(300, 400, (c, W, H) => { c.fillStyle = '#f6f4ec'; c.fillRect(0, 0, W, H); fitLetter(c, 'TU SONRISA', W / 2, 40, W * 0.8, 34, '#2a6a8a', CH);
      for (const [y, r] of [[150, -1], [270, 1]]) { c.fillStyle = '#e88a8a'; c.beginPath(); c.ellipse(W / 2, y, 120, 60, 0, r < 0 ? 0 : PI, r < 0 ? PI : 2 * PI); c.fill(); for (let i = 0; i < 8; i++) { c.fillStyle = '#ffffff'; c.strokeStyle = '#555'; c.lineWidth = 2; const x = W / 2 - 105 + i * 30; c.beginPath(); c.roundRect(x, y + (r < 0 ? 0 : -46), 26, 46, 8); c.fill(); c.stroke(); } }
      fitLetter(c, 'CEPÍLLATE 3 VECES AL DÍA', W / 2, H - 40, W * 0.85, 22, '#2a6a8a', FONT, 700); }) }), 1.2, 1.7, -2.78));
    { const bl = plane(1.3, 1.1, toonMat('#ffffff', { map: tex(200, 160, stripeDraw('#f4f0e0', '#c8c4b0', 14, false)), emissive: '#3a3a30' }), 3.48, 1.7, -0.4); bl.rotation.y = -PI / 2; g.add(bl); }
    g.add(box(0.06, 0.06, 0.12, '#8a8a92', -1.4, 1.75, -2.75, 0.002));
    DEN.hat = new THREE.Group(); DEN.hat.position.set(-1.4, 1.62, -2.66); g.add(DEN.hat); DEN.hat.add(cylM(0.6, 0.62, 0.03, '#1e2a4a', 0, 0, 0, 0.006, 20)); DEN.hat.add(cylM(0.3, 0.34, 0.28, '#1e2a4a', 0, 0.15, 0, 0.006, 16)); DEN.hat.rotation.x = 1.25;
  }

  // ================================================================ 6. the studio corridor (Burbank, 2002): a long wall of framed posters of old pirate flops,
  // each one stamped FRACASO; a display case with the model of the ride; doors, a water cooler, ceiling panels
  const COR = {};
  {
    const g = G.corr, wallT = rtex(256, 256, plasterDraw('#ece4d4'), 6, 1);
    g.add(flat(24, 4, toonMat('#ffffff', { map: rtex(256, 256, carpetDraw('#7a3a3a'), 12, 2) }), 0, 0.005, 0));
    { const w = plane(24, 3.2, toonMat('#ffffff', { map: wallT }), 0, 1.6, -1.8); g.add(w); const w2 = plane(24, 3.2, toonMat('#ffffff', { map: wallT }), 0, 1.6, 2.0); w2.rotation.y = PI; g.add(w2); }
    g.add(box(24, 0.12, 0.04, '#8a6a4a', 0, 0.06, -1.78, 0.004)); g.add(box(24, 0.05, 0.04, '#8a6a4a', 0, 0.95, -1.78, 0.003));
    g.add(ceiling(24, 4, '#f4f2ec', '#000000', 0, 3.2, 0.1)); for (let i = -5; i <= 5; i++) g.add(plane(1.2, 0.6, glowMat('#fffaf0'), i * 2.2, 3.19, 0.1).rotateX(PI / 2));
    COR.posters = []; COR.stamps = [];
    [-6.4, -4.4, -2.4, -0.4, 1.6, 3.6].forEach((x, i) => { const fr = box(1.06, 1.46, 0.05, '#2a2a2e', x, 1.75, -1.76, 0.004); g.add(fr); const p = plane(0.96, 1.36, toonMat('#ffffff', { map: tex(300, 425, flopDraw(i)) }), x, 1.75, -1.73); g.add(p); COR.posters.push(p);
      const st = plane(0.74, 0.35, signMat(tex(400, 190, fracasoDraw)), x + 0.04, 1.85, -1.71); st.rotation.z = -0.12 + 0.08 * hash(i, 4); st.renderOrder = 4; g.add(st); COR.stamps.push(st); });
    for (const x of [-9.2, 6.2]) { g.add(box(1.1, 2.3, 0.06, '#8a5a3a', x, 1.15, -1.76, 0.006)); g.add(ball(0.04, '#c8a050', x + 0.4, 1.05, -1.7, 0.002, 8)); }
    { const wc = new THREE.Group(); wc.position.set(-8, 0, -1.5); g.add(wc); wc.add(box(0.36, 0.95, 0.36, '#e8e8ec', 0, 0.48, 0, 0.006)); wc.add(cylM(0.15, 0.15, 0.42, toonMat('#7ac0e8', { transparent: true, opacity: 0.8 }), 0, 1.17, 0, 0.004, 14)); }
    // the display case with the model of the ride: a little fort, a canal, tiny boats
    { const dc = new THREE.Group(); dc.position.set(8.2, 0, -1.1); g.add(dc); COR.case = dc; dc.add(box(1.4, 0.9, 0.9, '#3a2a20', 0, 0.45, 0, 0.006));
      dc.add(box(1.2, 0.05, 0.7, '#4aa0a8', 0, 0.93, 0, 0.002)); dc.add(box(0.8, 0.3, 0.3, '#d8c4a0', 0, 1.06, -0.15, 0.003)); dc.add(cylM(0.1, 0.1, 0.45, '#d8c4a0', -0.42, 1.15, -0.15, 0.003, 10)); dc.add(cylM(0.12, 0.001, 0.15, '#b8322a', -0.42, 1.45, -0.15, 0.002, 10));
      dc.add(box(0.2, 0.14, 0.02, '#1a1a1e', 0, 1.0, -0.0, 0)); for (const x of [-0.25, 0.3]) dc.add(rbox(0.16, 0.05, 0.07, 0.02, '#8a5a3a', x, 0.97, 0.18, 0.002));
      const gl = mesh(new THREE.BoxGeometry(1.3, 0.7, 0.8), new THREE.MeshBasicMaterial({ color: '#d8f0ff', transparent: true, opacity: 0.12, depthWrite: false })); gl.position.y = 1.27; dc.add(gl); dc.add(outline(mesh(new THREE.BoxGeometry(1.3, 0.7, 0.8), new THREE.MeshBasicMaterial({ visible: false })), 0.006).translateY(1.27)); }
  }

  // ================================================================ 7. the ride outside (the park, 2003): a generic colonial fort of pink-beige stone with
  // a watchtower and a sentry box, the arch of the cave where the boats go in, the queue with its rails, palms, lamp posts
  const PRK = {};
  {
    const g = G.park, stoneT = rtex(256, 256, concreteDraw('#e2c8a8', 3), 6, 2);
    K.sky(g, { top: '#3a88d8', mid: '#9ad0f0', hor: '#f0f4ec' }); K.clouds(g, 11, { n: 8, y: 60, dist: 200 });
    g.add(flat(120, 120, toonMat('#ffffff', { map: rtex(256, 256, tileDraw('#d8c8a8', '#c0ae8c', 6), 40, 40) }), 0, 0.005, 0));
    // the fort: walls, crenellations, the tower, the arch over the canal
    const wall = (w, h, x, z, ry = 0) => { const m = rbox(w, h, 1.2, 0.08, toonMat('#ffffff', { map: stoneT }), x, h / 2, z, 0.012); m.rotation.y = ry; g.add(m); for (let i = 0; i < Math.floor(w / 1.1); i++) { const c = box(0.6, 0.6, 1.25, '#d8bc9a', x - w / 2 + 0.55 + i * 1.1, h + 0.3, z, 0.006); g.add(c); } };
    wall(9, 6, -7.5, -8); wall(9, 6, 7.5, -8); wall(6, 2.4, 0, -8);
    { const ar = mesh(new THREE.CircleGeometry(2.2, 24, 0, PI), toonMat('#0e0a10')); ar.position.set(0, 0.6, -7.38); g.add(ar); g.add(plane(4.4, 0.6, toonMat('#0e0a10'), 0, 0.3, -7.38)); }
    g.add(rbox(6.4, 3.6, 1.3, 0.1, toonMat('#ffffff', { map: stoneT }), 0, 4.2, -8, 0.012));
    { const t = cylM(1.9, 2.1, 10, toonMat('#ffffff', { map: stoneT }), -11.5, 5, -7, 0.014, 24); g.add(t); for (let i = 0; i < 10; i++) { const a = i / 10 * PI * 2; g.add(box(0.5, 0.6, 0.5, '#d8bc9a', -11.5 + Math.cos(a) * 1.9, 10.3, -7 + Math.sin(a) * 1.9, 0.005)); }
      g.add(cylM(0.04, 0.04, 2.6, '#3a3a3a', -11.5, 11.3, -7, 0.003, 6)); PRK.flag = plane(1.3, 0.7, toonMat('#ffffff', { map: tex(128, 64, stripeDraw('#e8c040', '#c8322a', 3, false)), side: THREE.DoubleSide }), -10.85, 12.2, -7); g.add(PRK.flag); }
    { const sb = new THREE.Group(); sb.position.set(11.6, 6.0, -7.4); g.add(sb); sb.add(cylM(0.6, 0.6, 1.6, toonMat('#ffffff', { map: stoneT }), 0, 0.8, 0, 0.008, 16)); sb.add(cylM(0.001, 0.75, 0.8, '#b8322a', 0, 2.0, 0, 0.006, 16)); g.add(box(1.2, 0.4, 1.2, '#d8bc9a', 11.6, 5.9, -7.4, 0.006)); }
    for (const x of [-5, 5]) { const w = box(0.5, 0.9, 0.1, '#2a1e18', x, 3.8, -7.38, 0.004); g.add(w); }
    // the canal and a boat going in
    g.add(flat(4.4, 14, toonMat('#ffffff', { map: rtex(256, 256, waterDraw('#2a8a9a', '#4ab8c0'), 2, 6) }), 0, 0.03, -1)); for (const x of [-2.3, 2.3]) g.add(box(0.3, 0.5, 14, '#c8b090', x, 0.25, -1, 0.006));
    PRK.boats = []; for (let i = 0; i < 2; i++) { const b = new THREE.Group(); g.add(b); PRK.boats.push(b); b.add(rbox(1.6, 0.4, 3.0, 0.18, '#8a5a3a', 0, 0.2, 0, 0.008)); for (let k = 0; k < 3; k++) b.add(box(1.4, 0.08, 0.2, '#6a4028', 0, 0.42, -0.9 + k * 0.9, 0.004)); }
    // the queue: rails, posts, a sign; palms; lamp posts
    for (let i = 0; i < 7; i++) for (const z of [1.2, 2.6]) g.add(tube(V(3.2 + i * 1.4, 0.95, z), V(4.6 + i * 1.4, 0.95, z), 0.03, '#3a4a3a', 0.003));
    for (let i = 0; i < 8; i++) for (const z of [1.2, 2.6]) g.add(cylM(0.05, 0.05, 1.0, '#3a4a3a', 3.2 + i * 1.4, 0.5, z, 0.003, 8));
    { const sg = new THREE.Group(); sg.position.set(3.0, 0, 3.6); sg.rotation.y = -0.4; g.add(sg); sg.add(cylM(0.06, 0.06, 2.2, '#3a2a1e', -0.7, 1.1, 0, 0.003, 8)); sg.add(cylM(0.06, 0.06, 2.2, '#3a2a1e', 0.7, 1.1, 0, 0.003, 8));
      sg.add(plane(1.7, 0.6, toonMat('#ffffff', { map: tex(340, 120, signDraw('ESPERA 45 MIN', '#e8d8b0', '#5a2a1a')) }), 0, 1.9, 0.07)); }
    for (const [x, z, h] of [[-4.5, 4, 7], [-8, 2, 8.5], [9, 5, 7.5], [13, 1, 8], [-14, 3, 7]]) { const p = palm(h, x * 7 + z); p.position.set(x, 0, z); g.add(p); }
    for (const x of [-3.2, 2.8]) { g.add(cylM(0.06, 0.08, 3.2, '#2a3a2a', x, 1.6, 0.6, 0.004, 8)); g.add(ball(0.18, glowMat('#fff4d0'), x, 3.3, 0.6, 0.004, 12)); }
    // a fair: bunting over the queue (two more poles), a bunch of balloons tied to the rail
    for (const x of [8.6, 13.2]) g.add(cylM(0.05, 0.06, 3.4, '#2a3a2a', x, 1.7, 3.3, 0.004, 8));
    { const cols = ['#e8322a', '#f0c020', '#2a7ad8', '#2aa84a', '#f07ab0']; let k = 0;
      for (const [A, B] of [[V(2.8, 3.15, 0.6), V(8.6, 3.3, 3.3)], [V(8.6, 3.3, 3.3), V(13.2, 3.3, 3.3)], [V(2.8, 3.15, 0.6), V(8.6, 3.2, 0.2)]]) { g.add(tube(A, B, 0.008, '#3a3a3a', 0)); const n = Math.round(A.distanceTo(B) / 0.42);
        for (let i = 1; i < n; i++) { const u = i / n, P = A.clone().lerp(B, u); P.y -= 0.45 * 4 * u * (1 - u) + 0.13; const f = mesh(new THREE.CircleGeometry(0.15, 3), toonMat(cols[k++ % 5], { side: THREE.DoubleSide })); f.position.copy(P); f.rotation.set(0, Math.atan2(B.x - A.x, B.z - A.z) + PI / 2, -PI / 2); f.scale.set(1, 0.75, 1); g.add(f); } } }
    PRK.balloons = new THREE.Group(); g.add(PRK.balloons); for (const [x, y, z, c] of [[6.75, 3.0, 2.7, '#e8322a'], [7.05, 3.3, 2.6, '#f0c020'], [6.5, 3.35, 2.55, '#2a7ad8'], [6.9, 3.6, 2.8, '#2aa84a']]) { PRK.balloons.add(outline(mesh(new THREE.SphereGeometry(0.22, 16, 12).scale(1, 1.18, 1), toonMat(c)), 0.006).translateX(x).translateY(y).translateZ(z)); PRK.balloons.add(tube(V(x, y - 0.26, z), V(6.75, 1.0, 2.6), 0.005, '#f4f4f4', 0)); }
  }

  // ================================================================ 8. the 2003 cinema: rows of blue seats with cupholders; the screen off frame (its light on
  // the faces); popcorn, flip phones
  const CIN = {};
  {
    const g = G.cine;
    g.add(flat(16, 12, toonMat('#ffffff', { map: rtex(256, 256, carpetDraw('#2a2a4a'), 8, 6) }), 0, 0.005, 0));
    for (const x of [-7, 7]) { const w = plane(12, 6, toonMat('#2a2440'), x, 3, 0); w.rotation.y = x < 0 ? PI / 2 : -PI / 2; g.add(w); }
    { const b = plane(14, 6, toonMat('#3a3052'), 0, 3, 5.5); b.rotation.y = PI; g.add(b); } g.add(ceiling(14, 12, '#2a2440', '#000000', 0, 6, 0));
    // the back wall: the projection booth window and its beam over the heads, warm sconces along the wall
    { const w = plane(1.5, 0.62, glowMat('#fff2d0'), 0, 4.55, 5.44); w.rotation.y = PI; g.add(w); g.add(box(1.7, 0.8, 0.08, '#141020', 0, 4.55, 5.47, 0.004));
      CIN.beam = K.shaft(g, { from: [0, 4.55, 5.35], to: [0, 3.6, -6], r0: 0.12, r1: 1.35, color: '#e8f0ff', opacity: 0.16 });
      for (const x of [-5.2, -2.6, 2.6, 5.2]) { const sc = ball(0.16, glowMat('#ffc070'), x, 3.3, 5.42, 0.004, 10); sc.scale.set(1, 0.6, 0.4); g.add(sc); }
      K.screenLight(g, [0, 3.6, 4.6], { color: '#ffd8a8', intensity: 3, distance: 10, flicker: 0.05 }); }
    CIN.rows = [0, 1.15, 2.3, 3.45]; CIN.xs = []; for (let i = 0; i < 9; i++) CIN.xs.push(-3.6 + i * 0.75);
    CIN.rows.forEach((z, r) => { const ry = 0.25 * r; if (r) g.add(box(9, ry, 1.15, '#222038', 0, ry / 2, z, 0.006));
      CIN.xs.forEach((x) => { const s = new THREE.Group(); s.position.set(x, ry, z); g.add(s); s.add(rbox(0.62, 0.14, 0.55, 0.05, '#2a4aa8', 0, 0.42, 0, 0.006)); s.add(rbox(0.64, 0.75, 0.14, 0.06, '#2a4aa8', 0, 0.78, 0.3, 0.006));
        s.add(rbox(0.1, 0.2, 0.5, 0.03, '#1a1a2a', 0.36, 0.6, 0, 0.004)); s.add(cylM(0.05, 0.045, 0.05, '#1a1a2a', 0.36, 0.71, -0.18, 0.003, 10)); }); });
    for (let i = 0; i < 10; i++) g.add(ball(0.04, glowMat('#ffb860'), 3.7 + 0.02, 0.06, -1 + i * 0.6, 0, 6));
    CIN.glow = K.screenLight(g, [0, 3.2, -6], { color: '#cfe4ff', intensity: 3, distance: 14, flicker: 0.3, hz: 5 });
  }

  // ================================================================ 9. the box-office board (2003): a wall of brass and wood with rolling number drums,
  // a marquee of bulbs, a header; the room around (dark wood, a velvet rope)
  const TAL = {};
  {
    const g = G.tally;
    g.add(flat(12, 10, toonMat('#ffffff', { map: rtex(256, 256, carpetDraw('#5a1e2a'), 6, 5) }), 0, 0.005, 0));
    { const w = plane(12, 6, toonMat('#ffffff', { map: rtex(256, 256, woodDraw('#5a3420', 'rgba(30,15,5,0.5)', 10), 6, 2) }), 0, 3, -2.2); g.add(w); }
    for (const x of [-6, 6]) { const w = plane(10, 6, toonMat('#4a2a1a'), x, 3, 2.8); w.rotation.y = x < 0 ? PI / 2 : -PI / 2; g.add(w); }
    TAL.d = dyn(1024, 640); g.add(rbox(4.4, 2.9, 0.2, 0.08, '#c8a050', 0, 2.45, -2.1, 0.012));
    TAL.board = plane(4.1, 2.56, new THREE.MeshBasicMaterial({ map: TAL.d.tex, toneMapped: false }), 0, 2.45, -1.99); g.add(TAL.board);
    TAL.bulbs = []; for (let i = 0; i < 34; i++) { const u = i / 34, per = 2 * (4.4 + 2.9); let d = u * per, x, y; if (d < 4.4) { x = -2.2 + d; y = 3.9; } else if ((d -= 4.4) < 2.9) { x = 2.2; y = 3.9 - d; } else if ((d -= 2.9) < 4.4) { x = 2.2 - d; y = 1.0; } else { d -= 4.4; x = -2.2; y = 1.0 + d; }
      const b = ball(0.06, glowMat('#ffe9a0'), x, y, -1.97, 0, 8); g.add(b); TAL.bulbs.push(b); }
    for (const x of [-2.8, 2.8]) { g.add(cylM(0.06, 0.08, 1.0, '#c8a050', x, 0.5, -0.6, 0.004, 10)); g.add(ball(0.08, '#c8a050', x, 1.02, -0.6, 0.003, 10)); }
    g.add(tube(V(-2.8, 0.9, -0.6), V(2.8, 0.9, -0.6), 0.04, '#9a1a2a', 0.004));
  }
  // the board: three rolling drums (the last one rolls fastest), MILLONES $, the header
  const talDraw = (n) => (c, W, H) => { c.fillStyle = '#1a120c'; c.fillRect(0, 0, W, H); chLetter(c, 'TAQUILLA MUNDIAL', W / 2, H * 0.12, W * 0.8, H * 0.12, '#ffd43b', 0);
    const dw = W * 0.2, dh = H * 0.46, y0 = H * 0.26;
    for (let k = 0; k < 3; k++) { const x0 = W * 0.17 + k * (dw + W * 0.03), p = Math.pow(10, 2 - k), v = n / p;
      c.save(); c.beginPath(); c.roundRect(x0, y0, dw, dh, 16); c.clip(); c.fillStyle = '#f8f2e0'; c.fillRect(x0, y0, dw, dh);
      const d = Math.floor(v) % 10, f = k === 2 ? v - Math.floor(v) : Math.max(0, (v - Math.floor(v) - 0.85) / 0.15);
      for (let j = -1; j <= 1; j++) { const dig = ((d + j) % 10 + 10) % 10, y = y0 + dh / 2 - (j - f) * dh * 0.95; letter(c, String(dig), x0 + dw / 2, y + dh * 0.05, dh * 0.82, '#111', CH, 900); }
      const sh = c.createLinearGradient(0, y0, 0, y0 + dh); sh.addColorStop(0, 'rgba(0,0,0,0.55)'); sh.addColorStop(0.25, 'rgba(0,0,0,0)'); sh.addColorStop(0.75, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(0,0,0,0.55)'); c.fillStyle = sh; c.fillRect(x0, y0, dw, dh); c.restore();
      c.strokeStyle = '#c8a050'; c.lineWidth = 10; c.beginPath(); c.roundRect(x0, y0, dw, dh, 16); c.stroke(); }
    chLetter(c, 'MILLONES $', W / 2, H * 0.86, W * 0.62, H * 0.13, n >= 653.5 ? '#7aff8a' : '#e8e0c8', 0); };

  // ================================================================ 10. the 2004 gala: a generic stage of gold steps under a giant LED screen, a deep blue
  // backdrop with gold art-deco fins (no curtain, no arch), spotlights, the stalls in silhouette, a podium with a generic statuette
  const GAL = {};
  {
    const g = G.gala;
    g.add(flat(30, 30, toonMat('#1a1630'), 0, 0.005, 2));
    g.add(plane(24, 12, toonMat('#141a3a'), 0, 6, -9));
    for (let i = -5; i <= 5; i++) { const f = box(0.18, 9, 0.3, toonMat('#c8a040', { emissive: '#3a2800' }), i * 1.9, 4.5, -8.8, 0.006); f.scale.y = 1 - Math.abs(i) * 0.06; f.position.y = 4.5 * f.scale.y; g.add(f); }
    for (let k = 0; k < 4; k++) g.add(box(16 - k * 1.6, 0.3, 1.0, toonMat(k % 2 ? '#d8b048' : '#c8a040', { emissive: '#2a1e00' }), 0, 0.15 + k * 0.3, -3.2 - k * 1.0, 0.006));
    g.add(box(16, 1.2, 4, '#2a2040', 0, 0.6, -6.5, 0.006));
    GAL.d = dyn(1280, 540); GAL.scr = plane(9.6, 4.05, new THREE.MeshBasicMaterial({ map: GAL.d.tex, toneMapped: false }), 0, 4.6, -8.4); GAL.scr.material.color.setScalar(0.8); g.add(GAL.scr); g.add(box(9.9, 4.3, 0.15, '#0a0a10', 0, 4.6, -8.5, 0.006));
    { const pd = new THREE.Group(); pd.position.set(3.2, 1.2, -5.8); g.add(pd); pd.add(rbox(0.8, 1.1, 0.5, 0.06, '#c8a040', 0, 0.55, 0, 0.008)); pd.add(cylM(0.015, 0.015, 0.35, '#2a2a2e', 0, 1.25, 0.1, 0.002, 6)); GAL.podium = pd; }
    { const st = new THREE.Group(); st.position.set(0.35, 0.3, -3.3); st.scale.setScalar(1.6); g.add(st); st.add(cylM(0.25, 0.3, 0.9, '#2a2a3a', 0, 0.45, 0, 0.006, 16)); st.add(cylM(0.08, 0.11, 0.1, '#1a1a1e', 0, 0.95, 0, 0.004, 12)); st.add(cylM(0.05, 0.07, 0.45, toonMat('#f0c040', { emissive: '#5a3a00' }), 0, 1.22, 0, 0.004, 12)); st.add(ball(0.08, toonMat('#f0c040', { emissive: '#5a3a00' }), 0, 1.5, 0, 0.004, 12)); st.add(ball(0.11, toonMat('#f0c040', { emissive: '#5a3a00' }), 0, 1.33, 0, 0.004, 12)); GAL.statue = st; }
    // the stalls: rows of red-brown seats with heads in silhouette (simple shapes)
    GAL.heads = [];
    for (let r = 0; r < 7; r++) for (let i = 0; i < 16; i++) { const x = -7.5 + i + (r % 2) * 0.5, z = 1.5 + r * 1.2, y = r * 0.22; g.add(rbox(0.8, 0.9, 0.2, 0.06, '#5a1e2a', x, y + 0.6, z + 0.35, 0.004));
      if (hash(r, i) > 0.15 && !(r === 0 && i >= 6 && i <= 9)) { const h = ball(0.26, ['#1a1420', '#241a26', '#1e1622'][(r + i) % 3], x, y + 1.25, z, 0.004, 10); g.add(h); GAL.heads.push(h); } }
    GAL.d2 = dyn(640, 300); { const s2 = plane(8.0, 3.75, new THREE.MeshBasicMaterial({ map: GAL.d2.tex, toneMapped: false }), 0, 5.6, 11.2); s2.material.color.setScalar(0.8); s2.rotation.y = PI; g.add(s2); g.add(box(8.3, 4.0, 0.15, '#0a0a10', 0, 5.6, 11.3, 0.006)); g.add(plane(24, 10, toonMat('#141a3a'), 0, 5, 11.4).rotateY(PI)); }
    GAL.stall = new THREE.PointLight('#ffd890', 0, 9, 1.4); GAL.stall.position.set(0.4, 2.8, -0.6); g.add(GAL.stall);
    GAL.spot = K.shaft(g, { from: [0.6, 9.5, -1.2], to: [0.35, 0.3, -3.3], r0: 0.1, r1: 0.9, color: '#fff2c8', opacity: 0 });
    GAL.beams = []; for (const [x, c] of [[-6, '#9ac8ff'], [6, '#ffd8a0'], [-2.5, '#ffffff'], [2.5, '#d8a0ff']]) { const b = K.shaft(g, { from: [x, 11, 4], to: [x * 0.3, 0, -5], r0: 0.15, r1: 1.3, color: c, opacity: 0.12 }); GAL.beams.push(b); }
  }

  // ================================================================ 11. inside the ride: a dark canal through a treasure cave (our own scenes): rock walls,
  // heaps of gold, chests, lanterns; ledges with the animatronic pirates; in 2006 scaffolds, work lights and a little crane;
  // in 2017 boats full of visitors
  const CAV = {};
  const rockGeo = (seed, r) => { const g = new THREE.IcosahedronGeometry(r, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const k = 0.75 + 0.5 * hash(i + seed * 13, seed); p.setXYZ(i, p.getX(i) * k, p.getY(i) * k * 0.8, p.getZ(i) * k); } g.computeVertexNormals(); return g; };
  {
    const g = G.cave, rockM = toonMat('#4a3a44', { flatShading: true }), rockM2 = toonMat('#5a4652', { flatShading: true });
    g.add(flat(10, 40, toonMat('#2a2228'), 0, 0.0, -4));
    CAV.waterT = rtex(256, 256, waterDraw('#0e3a4a', '#1e6a7a', 'rgba(140,220,230,0.35)', 40), 2, 10); g.add(flat(4, 40, new THREE.MeshBasicMaterial({ map: CAV.waterT, toneMapped: false }), 0, 0.12, -4));
    for (const x of [-1, 1]) g.add(box(0.4, 0.4, 40, '#3a3036', x * 2.2, 0.2, -4, 0.006));
    // the ledges and walls of rock, a vault of rock overhead
    for (let i = 0; i < 26; i++) for (const s of [-1, 1]) { const z = 14 - i * 1.6, r = 1.4 + hash(i, s + 3) * 0.8; const m = mesh(rockGeo(i * 2 + (s > 0 ? 1 : 0), r), hash(i, s) > 0.5 ? rockM : rockM2); m.position.set(s * (4.2 + hash(i, s + 5) * 0.6), 0.6 + hash(i, s + 7) * 1.5, z); m.rotation.y = i; g.add(outline(m, 0.01)); }
    for (let i = 0; i < 26; i++) { const m = mesh(rockGeo(i + 77, 2.4), rockM); m.position.set((hash(i, 9) - 0.5) * 3, 6.2 + hash(i, 10), 14 - i * 1.6); g.add(m); }
    for (const s of [-1, 1]) g.add(box(2.4, 1.0, 40, '#3a3036', s * 3.4, 0.5, -4, 0.006));
    // treasure: heaps of coins, chests, a lantern on each side every few metres
    const coinT = rtex(128, 128, (c, W, H) => { c.fillStyle = '#e8b830'; c.fillRect(0, 0, W, H); for (let i = 0; i < 60; i++) { c.fillStyle = hash(i, 1) > 0.5 ? '#fff0a0' : '#b88a20'; c.beginPath(); c.arc(hash(i, 2) * W, hash(i, 3) * H, 6 + 6 * hash(i, 4), 0, 7); c.fill(); } }, 2, 2);
    CAV.gold = []; for (const [x, z, r] of [[-3.3, 6, 0.9], [3.4, 2, 1.1], [-3.4, -3, 1.0], [3.3, -9, 1.2], [-3.2, -12, 0.8], [3.5, 9, 0.8]]) { const m = mesh(new THREE.ConeGeometry(r, r * 0.8, 16), toonMat('#ffffff', { map: coinT, emissive: '#4a3000' })); m.position.set(x, 1.0 + r * 0.4, z); g.add(outline(m, 0.008)); CAV.gold.push(m);
      const ch = new THREE.Group(); ch.position.set(x + (x > 0 ? -0.2 : 0.2), 1.0, z + r + 0.3); ch.rotation.y = x > 0 ? -0.4 : 0.4; g.add(ch); ch.add(rbox(0.7, 0.4, 0.45, 0.04, '#6a3e1e', 0, 0.2, 0, 0.006)); const lid = rbox(0.7, 0.12, 0.45, 0.04, '#6a3e1e', 0, 0.45, -0.18, 0.006); lid.rotation.x = -0.9; ch.add(lid); ch.add(box(0.6, 0.06, 0.38, toonMat('#f0c040', { emissive: '#5a3a00' }), 0, 0.42, 0, 0.003)); }
    CAV.lanterns = []; for (let i = 0; i < 9; i++) for (const s of [-1, 1]) { const z = 12 - i * 3 + (s > 0 ? -0.2 : 0.6), lx = s > 0 ? 3.85 : -2.6; if (s > 0 && (i === 5 || i === 6)) continue; g.add(cylM(0.03, 0.03, 1.6, '#2a2a2a', lx, 1.8, z, 0.003, 6)); const L = ball(0.12, glowMat('#ffb050'), lx, 2.65, z, 0.004, 10); g.add(L); CAV.lanterns.push(L); }
    CAV.light = [K.screenLight(g, [-2.4, 2.6, 2], { color: '#ffb060', intensity: 3, distance: 9, flicker: 0.15, hz: 3 }), K.screenLight(g, [2.4, 2.6, -6], { color: '#ffb060', intensity: 3, distance: 9, flicker: 0.15, hz: 3, seed: 2 })];
    // ledges for the figures (right: the pirate, left: the others)
    CAV.key = new THREE.PointLight('#ffeed8', 0, 10, 1.3); g.add(CAV.key);
    CAV.warm = new THREE.PointLight('#ffb060', 0, 7, 1.5); g.add(CAV.warm);   // a warm lantern on the faces (per shot)
    CAV.ledges = { P: V(2.9, 1.0, -4.2), B2: V(-2.9, 1.0, -1.5), B3: V(-2.9, 1.0, -6.5), B4: V(2.9, 1.0, 1.0) };
    for (const k of Object.keys(CAV.ledges)) { const p = CAV.ledges[k]; g.add(rbox(1.5, 0.3, 1.4, 0.08, '#5a4652', p.x, p.y - 0.15, p.z, 0.008)); }
    // 2006: scaffolds, a work light, a little crane, the EN OBRAS sign
    CAV.works = new THREE.Group(); g.add(CAV.works); const W = CAV.works;
    for (const [x, z] of [[2.2, -5.8], [3.9, -2.6], [3.9, -5.8]]) W.add(cylM(0.04, 0.04, 4.2, '#c8c8d0', x, 2.1, z, 0.003, 6));
    for (const y of [1.6, 3.2]) { W.add(tube(V(2.2, y, -5.8), V(3.9, y, -5.8), 0.035, '#c8c8d0', 0.003)); W.add(tube(V(3.9, y, -2.6), V(3.9, y, -5.8), 0.035, '#c8c8d0', 0.003)); W.add(box(1.8, 0.06, 0.4, '#b88a50', 3.05, y, -5.6, 0.003)); }
    W.add(tube(V(3.9, 1.0, -2.6), V(3.9, 3.2, -5.8), 0.03, '#c8c8d0', 0.003));
    { const cr = new THREE.Group(); cr.position.set(3.7, 1.0, -3.3); W.add(cr); CAV.crane = cr; cr.add(cylM(0.08, 0.1, 3.1, '#f0b020', 0, 1.55, 0, 0.004, 8)); const arm = new THREE.Group(); arm.position.y = 3.05; cr.add(arm); CAV.craneArm = arm; arm.add(box(0.12, 0.12, 2.0, '#f0b020', 0, 0, -0.8, 0.004)); }
    CAV.hook = new THREE.Group(); W.add(CAV.hook); CAV.hook.add(mesh(new THREE.TorusGeometry(0.06, 0.015, 6, 12, PI * 1.4), toonMat('#3a3a3a')));
    CAV.rope = new THREE.Group(); W.add(CAV.rope); CAV.rope.add(mesh(new THREE.CylinderGeometry(0.012, 0.012, 1, 5), toonMat('#2a2a2a')));
    CAV.strap = new THREE.Group(); W.add(CAV.strap); CAV.strap.add(mesh(new THREE.TorusGeometry(0.33, 0.03, 6, 18), toonMat('#e8c020')));
    { const lt = new THREE.Group(); lt.position.set(-2.4, 1.0, -3.0); lt.rotation.y = 1.78; W.add(lt); lt.add(cylM(0.03, 0.03, 1.6, '#2a2a2a', 0, 0.8, 0, 0.003, 6)); lt.add(box(0.45, 0.32, 0.12, '#f0b020', 0, 1.7, 0, 0.004)); lt.add(plane(0.38, 0.25, glowMat('#ffffff'), 0, 1.7, 0.065)); K.screenLight(lt, [0, 1.7, 0.4], { color: '#f4f8ff', intensity: 6, distance: 12, flicker: 0.02 }); }
    { const sg = new THREE.Group(); sg.position.set(2.85, 3.0, -5.35); sg.rotation.y = -0.6; W.add(sg); for (const x of [-0.5, 0.5]) sg.add(cylM(0.01, 0.01, 0.4, '#2a2a2a', x, 0.42, 0, 0.002, 5)); sg.add(plane(1.15, 0.49, toonMat('#ffffff', { map: tex(300, 127, signDraw('EN OBRAS', '#f0c020', '#1a1a1a')) }), 0, 0, 0)); }
    // the boats: ours (the camera's), and the visitors' boat of 2017
    CAV.boat = new THREE.Group(); g.add(CAV.boat); CAV.boat.add(rbox(1.7, 0.45, 3.4, 0.2, '#7a4a2a', 0, 0.3, 0, 0.008)); for (let k = 0; k < 3; k++) CAV.boat.add(box(1.5, 0.08, 0.22, '#5a3420', 0, 0.55, -1.0 + k * 1.0, 0.004)); CAV.boat.add(box(1.55, 0.06, 3.2, '#3a2418', 0, 0.36, 0, 0)); CAV.boat.add(ball(0.08, glowMat('#ffb050'), 0, 0.75, 1.65, 0.003, 8));
  }

//@@SETS@@
  // ================================================================ shots
  const shots = {};
  let NOW = 0;   // this frame's time (set in frame(t)): shots whose caption moves at an internal cut read it
  const cam = (fn, cuts = []) => Object.assign(fn, { meta: null, cutTimes: () => cuts });
  const boomP = prop(new THREE.Group()); { boomP.add(cylM(0.018, 0.018, 3.0, '#2a2a30', 0, 1.5, 0, 0.002, 6)); const z = outline(mesh(new THREE.CapsuleGeometry(0.06, 0.32, 4, 10), toonMat('#8a8a90')), 0.006); z.position.set(0, 3.05, 0.12); z.rotation.x = PI / 2; boomP.add(z); }
  const appleBox = prop(box(0.5, 0.3, 0.32, '#c8a070', 0, 0.15, 0, 0.006));
  const boomAim = (ch, side, T) => { inHand(ch, side, boomP, {}); boomP.quaternion.setFromUnitVectors(V(0, 1, 0), T.clone().sub(boomP.position).normalize()); };
  // the pirate's defaults this frame (gold caps, liner, the proud feather)
  const pirDef = (t, o = {}) => { fx(pir, { gold: o.gold ?? GOLD_ALL, liner: [1, 1], grin: o.grin ?? 0, wink: o.wink ?? 0, sweat: o.sweat ?? 0 }); feather(PIR, t, o.droop ?? 0, o.sway ?? 1); PIR.hat.visible = o.hat ?? true; };
  // the crew on deck between takes: the operator at his camera, the sound man with the boom
  const deckCrew = (c, o = {}) => { const t = c.t;
    guy(camop, t, 'bay', 4.3, -1.6, { yaw: PI / 2 + 0.4, pose: 'hold', expr: 'neutral', at: o.camAt || null, look: [0.4, 0] });
    if (o.sound !== false) guy(sound, t, 'bay', o.sx ?? 0.6, o.sz ?? 2.0, { yaw: o.syaw ?? -PI / 2 - 0.4, pose: 'armsUp', expr: 'bored', at: o.soundAt || null }); };

  // ---- hook (0 - 2.37): the galleon goes down by the bow; you stand on the forecastle, gold grin, waving at us as the water
  // floods the deck. The camera is low on the main deck, tied to the hull (the horizon tilts with it)
  const hookP = (t) => ({ x: 6.6, z: -1.05 });
  shots.hook = { set: 'bayB', dof: 'auto', hand: 0.006, cap: 0.72,
    cam: cam((c) => { sink(c.t); const u = sstep(0, 2.37, c.t), k = sinkAt(c.t);
      return { pos: shipW(lerp(-2.6, -1.75, u), lerp(2.42, 2.62, u), lerp(-1.75, -1.6, u)), look: shipW(6.6, lerp(3.55, 3.72, u), -1.0), fov: lerp(31, 26.5, u), roll: -k.heel * 0.9 }; }),
    act: (c) => { const t = c.t; sink(t); BAY.gear.visible = false; pirDef(t, { grin: 1 });
      const hp = hookP(t);
      guy(pir, t, 'bay', hp.x, hp.z, { y: 2.3, yaw: -PI / 2 - 0.2, pose: 'hips', expr: 'smirk', at: 'cam', mouth: 0.15, react: [[1.32, 'nod', { k: 0.6 }]], headRoll: 0.06 * Math.sin(t * 2.2) });
      sway(pir, t, 0.6); onShip(pir, true); waveArm(pir, 1, t, sstep(0.05, 0.3, t), 1.2);
      glint(c, pir, 0.4, { dur: 0.7, s: 1.25 }); glint(c, pir, 1.42, { dur: 0.45, s: 0.7 });
      bootFoam(t, pir); seaFx(c, t, { foamS: 0.35 }); floaters(t); },
  };
  // barrels and a bucket afloat on the flooded deck (hook)
  const floatB = [0, 1, 2].map((i) => prop(new THREE.Group())); floatB.forEach((g, i) => { if (i < 2) { const b = cylM(0.3, 0.3, 0.75, '#9a6a3a', 0, 0, 0, 0.008, 14); b.rotation.z = PI / 2; g.add(b); for (const dx of [-0.25, 0.25]) { const r = cylM(0.31, 0.31, 0.05, '#3a3a3a', dx, 0, 0, 0, 14); r.rotation.z = PI / 2; g.add(r); } } else { g.add(cylM(0.18, 0.14, 0.3, '#c8a050', 0, 0, 0, 0.006, 12)); g.add(mesh(new THREE.TorusGeometry(0.16, 0.012, 4, 12, PI), toonMat('#3a3a3a')).translateY(0.15)); } });
  const floaters = (t) => { [[2.4, -0.6, 0.3], [3.6, 1.2, 1.4], [1.2, 0.8, 2.6]].forEach(([x, z, r], i) => { const P0 = shipW(x + 0.15 * Math.sin(t * 0.8 + i), 1.5, z); P0.y = 0.06 + 0.05 * Math.sin(t * 2.4 + i); place(floatB[i], P0, r + 0.2 * Math.sin(t * 0.6 + i), { rz: 0.1 * Math.sin(t * 2 + i) }); }); };
  const bootFoam = (t, ch, s = 0.6) => { ch.root.updateMatrixWorld(true); const P0 = ch.root.getWorldPosition(V()); if (P0.y > 0.12) return;
    for (let i = 0; i < 9; i++) { const a = i / 9 * PI * 2 + t * 0.7, r = 0.42 + 0.06 * Math.sin(t * 5 + i); spr('foam', V(P0.x + Math.cos(a) * r, 0.06, P0.z + Math.sin(a) * r), s * (0.75 + 0.25 * Math.sin(t * 6 + i * 2)), { op: 0.9, rot: i }); }
    for (let i = 0; i < 4; i++) { const a = ((t * 1.3) + i / 4) % 1; spr('splash', V(P0.x + Math.cos(i * 1.7) * 0.5, 0.1 + 0.3 * a, P0.z + Math.sin(i * 1.7) * 0.5), s * 0.9 * (1 - a), { op: 0.8 * (1 - a) }); } };
  // the water: foam where the sea cuts the deck and the bulwarks, bubbles, splashes (deterministic in t)
  const seaFx = (c, t, o = {}) => { const k = sinkAt(t), sp = Math.sin(k.ph), cp = Math.cos(k.ph);
    const xw = (yl) => (k.d - yl * cp) / sp;           // ship-local x where the level yl meets the water (bow down: sp < 0)
    const xd = xw(1.5);
    for (let i = 0; i < 11; i++) { const z = -2.3 + i * 0.46, x = Math.min(5.9, xd) + 0.25 * Math.sin(t * 3 + i); if (x > 6) continue; const P0 = shipW(x, 1.5, z); P0.y = 0.06; spr('foam', P0, (o.foamS ?? 0.7) + 0.2 * Math.sin(t * 5 + i), { op: 0.85, rot: i }); }
    for (let i = 0; i < 9; i++) { const z = -2.0 + i * 0.5, x = 5.85; const P0 = shipW(x, 1.5, z); if (P0.y > -0.05 && P0.y < 1.1) { P0.y = 0.07; spr('foam', P0, 0.45 + 0.15 * Math.sin(t * 6 + i), { op: 0.9, rot: i * 2 }); } }
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const x = xw(HTOP(5) - 0.6) + i * 0.9, P0 = shipW(x, 2.0, s * HW(x)); P0.y = 0.08; spr('splash', P0.add(V(0, 0.15 + 0.12 * Math.sin(t * 6 + i), 0)), 0.9, { op: 0.8 }); }
    for (let i = 0; i < 16; i++) { const a = ((t * 0.7) + i / 16) % 1, x = 3 + 6 * hash(i, 1), z = (hash(i, 2) - 0.5) * 5, P0 = shipW(x, 1.5, z); P0.y = 0.02 + a * 0.5; spr('bubble', P0, 0.12 + 0.1 * hash(i, 3), { op: 0.9 * Math.sin(PI * a) }); }
    if (o.lurch != null) { const a = t - o.lurch; if (a > 0 && a < 0.8) for (let i = 0; i < 10; i++) { const ang = i / 10 * PI * 2, r = 1.2 + a * 3; const P0 = shipW(5.2, 2.3, -1.6).add(V(Math.cos(ang) * r, 0, Math.sin(ang) * r)); P0.y = 0.2 + 1.8 * Math.sin(PI * a / 0.8) * (0.5 + 0.5 * hash(i, 4)); spr('splash', P0, 0.9 * (1 - a), { op: 0.9 }); } } };

  // ---- hookb (2.37 - 4.99): from the crew's launch off the starboard bow, low over the water, the camera on a shoulder:
  // you stay big at the bow while the galleon tilts behind you (the stern climbs); «hundiendo» (2.71): the bow lurches under
  // with a burst of spray; the sea climbs to your chest, the boom mic dips after you, and you keep grinning and waving, then
  // salute like a captain going down with his ship
  const HB = { x: 7.75, z: 0.4 };
  const hbCam = (t) => { const u = sstep(2.37, 4.99, t), e = 1 - Math.pow(1 - u, 1.6); sink(t); pir.root.updateMatrixWorld(true);
    const P = shipW(HB.x, 2.3, HB.z), H = V(P.x, Math.max(P.y + 1.75, 0.55), P.z), ang = lerp(0.58, 0.7, e), d = lerp(4.4, 5.0, e);
    return { pos: V(H.x + Math.cos(ang) * d, 1.15 + 0.1 * Math.sin(t * 2.1) + 0.25 * e, H.z + Math.sin(ang) * d), H }; };
  shots.hookb = { set: 'bayB', dof: 'auto', hand: 'operator', cap: 0.72,
    cam: cam((c) => { const t = c.t, { pos, H } = hbCam(t), u = sstep(2.37, 4.99, t);
      return { pos, look: H.clone().add(V(0, lerp(-0.62, -0.3, u), 0)), fov: lerp(34, 37, u), roll: 0.035 * Math.sin(t * 1.9 + 1) - 0.03 }; }),
    act: (c) => { const t = c.t; sink(t); BAY.gear.visible = false; pirDef(t, { grin: 1, droop: 0.25 * sstep(2.75, 3.1, t) * (1 - sstep(3.3, 3.8, t)) });
      const { pos } = hbCam(t), P = shipW(HB.x, 2.3, HB.z), sal = sstep(4.05, 4.3, t);
      guy(pir, t, 'bay', HB.x, HB.z, { y: 2.3, yaw: yawTo(P.x, P.z, pos.x, pos.z) + 0.15, pose: 'hips', expr: 'smirk', at: 'cam', mouth: 0.15, react: [[2.74, 'flinch', { k: 0.35 }], [3.35, 'nod', { k: 0.5 }]], headRoll: 0.05 * Math.sin(t * 2.4) });
      sway(pir, t, 0.55); onShip(pir, true);
      { pir.root.updateMatrixWorld(true); const a = pir.arms.find((x) => x.side === 1), S0 = a.sh.getWorldPosition(V()), sc = pir.root.scale.x, T = S0.addScaledVector(rightOf(pir.root), -(0.42 + 0.2 * Math.sin(t * 9)) * sc).addScaledVector(fwd(pir.root), 0.25 * sc).add(V(0, 0.75 * sc, 0));
        blendReach(pir, 1, T, 1 - sal, { pole: [1, -0.6, -0.2] }); }
      if (sal > 0) { const a = pir.arms.find((x) => x.side === -1); blendReach(pir, -1, headW(pir).addScaledVector(fwd(pir.root), 0.3).addScaledVector(rightOf(pir.root), 0.3).add(V(0, 0.32, 0)), sal, { toFace: true, pole: [-1, 0.2, -0.3] }); }
      glint(c, pir, 3.42, { dur: 0.5, s: 0.9 }); glint(c, pir, 4.42, { dur: 0.5, s: 0.9 });
      // the boom mic follows you down from the top of the frame (the sound man is in the launch, off frame)
      const B = headW(pir).add(V(0.35, 1.35 - 0.2 * sstep(2.71, 3.0, t), 0.25)); boomP.visible = true; boomP.position.copy(B).add(V(2.6, 1.6, 1.2)); boomP.quaternion.setFromUnitVectors(V(0, 1, 0), B.clone().sub(boomP.position).normalize());
      boomP.scale.setScalar(1);
      bootFoam(t, pir, 0.55); seaFx(c, t, { lurch: 2.71 }); floaters(t); },
  };
  // a big friendly wave (the hand up beside the head, swinging)
  const waveArm = (c, side, t, k = 1, amp = 1) => { c.root.updateMatrixWorld(true); const a = c.arms.find((x) => x.side === side), S0 = a.sh.getWorldPosition(V()), sc = c.root.scale.x;
    const T = S0.addScaledVector(rightOf(c.root), -side * (0.62 + 0.16 * amp * Math.sin(t * 9)) * sc).addScaledVector(fwd(c.root), 0.28 * sc).add(V(0, (0.7 + 0.05 * Math.sin(t * 18)) * sc, 0));
    blendReach(c, side, T, k, { pole: [side * 1, -0.6, -0.2] }); };
  const shoulderCam = prop(new THREE.Group()); { shoulderCam.add(rbox(0.22, 0.26, 0.5, 0.04, '#2a2c34', 0, 0, 0, 0.006)); const l = cylM(0.06, 0.07, 0.22, '#16161a', 0, 0.02, 0.34, 0.005, 12); l.rotation.x = PI / 2; shoulderCam.add(l); const m = cylM(0.13, 0.13, 0.1, '#3a3c44', 0, 0.2, -0.05, 0.004, 16); m.rotation.z = PI / 2; shoulderCam.add(m); }

  // ---- walk (7.83 - 10.20): the shoot. You come down from the quarterdeck and cross the deck swaying, arms afloat; a low
  // camera backs away in front of you; the sound man holds the boom over you, the assistant has to whip her reflector away
  const WALK = [[7.83, -2.7, 1.7], [8.45, -1.95, 1.12], [9.05, -1.15, 1.86], [9.62, -0.4, 1.2], [10.2, 0.35, 1.72]];
  const walkP = (t) => walkPath(t, WALK, { round: 0.45, ramp: 0.25 });
  shots.walk = { set: 'bay', dof: 'auto', hand: 'operator', cap: 0.72,
    cam: cam((c) => { const t = c.t, w = walkP(t), u = sstep(7.83, 10.2, t); return { pos: W3('bay', w.x + 4.6 - 0.4 * u, 2.1, lerp(0.9, 1.05, u) + 0.2 * (w.z - 1.45)), look: W3('bay', w.x, 2.62, w.z * 0.5 + 0.7), fov: 50, roll: 0.03 * Math.sin(t * 2.6) }; }),
    act: (c) => { const t = c.t; pirDef(t, { grin: 0.7 }); const w = walkP(t); BAY.cart.visible = false;
      guy(pir, t, 'bay', null, null, { walk: w, y: 1.5, expr: 'smirk', mouth: 0.1, at: 'cam' }); sway(pir, t, 1.3);
      arms(pir, [-0.5 - 0.35 * Math.sin(t * 2.6), 0.45 + 0.25 * Math.sin(t * 2.6), -0.9 - 0.3 * Math.sin(t * 5.2)], [-0.4 + 0.3 * Math.sin(t * 2.6 + 1), -0.55 - 0.2 * Math.sin(t * 2.6), -1.1 + 0.3 * Math.sin(t * 5.2 + 1)]);
      glint(c, pir, 8.95, { dur: 0.5 });
      // the sound man follows with the boom
      guy(sound, t, 'bay', lerp(-2.0, -0.2, sstep(7.83, 10.2, t)), -0.95, { y: 1.5, yaw: 0.9, pose: 'armsUp', expr: 'neutral', at: pir, walk: 0.6 });
      boomAim(sound, 1, headW(pir).add(V(0.3, 1.0, 0)));
      // the assistant and her reflector: the near miss at «eses»
      const dodge = sstep(8.55, 8.74, t) * (1 - sstep(9.3, 9.6, t)), boing = t > 8.85 ? Math.exp(-(t - 8.85) * 5) * Math.sin((t - 8.85) * 38) : 0;
      guy(asst, t, 'bay', -3.3, 2.2 + 0.1 * dodge, { y: 1.5, yaw: PI + 0.25, pose: 'hold', expr: dodge > 0.3 ? 'shock' : 'neutral', at: pir, lean: -0.25 * dodge, react: [[8.7, 'flinch', { k: 0.7 }]] });
      holdBoth(asst, reflH, { f: 0.5, dy: -0.45 + 0.5 * dodge, toFace: dodge > 0.05 }); reflH.rotation.x += -0.6 * dodge + 0.25 * boing;
      deckCrew(c, { sound: false }); },
  };

  // ---- phone (14.57 - 15.85): between takes, the gossip comes down the line: the assistant (on the satellite phone)
  // whispers to the sound man, he whispers to you; your grin freezes and the feather wilts
  shots.phone = { set: 'bay', dof: 'auto', hand: 'operator', cap: 0.72,
    cam: S.cams('bay', [{ pos: [2.35, 3.05, 2.3], to: [2.15, 3.0, 2.2], look: [1.62, 2.6, -1.3], lookTo: [1.7, 2.55, -1.2], fov: 46, ease: 'io' }]),
    act: (c) => { const t = c.t, d1 = pulse(t, 14.59, 15.05, 0.1), d2 = pulse(t, 14.98, 15.45, 0.1), froze = sstep(15.42, 15.52, t);
      pirDef(t, { grin: 1, droop: sstep(15.55, 15.82, t), sweat: froze });
      const A = [0.78, -1.95], B = [1.42, -1.5], C = [2.05, -0.95];
      place(satPhone, W3('bay', -0.3, 1.65, -1.45), 0.4);
      guy(asst, t, 'bay', A[0], A[1], { y: 1.5, yaw: yawTo(...A, 2.2, 2.2) + 0.7 * d1, pose: 'idle', expr: d1 > 0.2 ? 'shock' : 'neutral', mouth: d1 > 0.2 ? 'babble' : 0.3, lean: 0.25 * d1, look: [0.8 * d1, 0] });
      blendReach(asst, -1, front(asst, 0.08, -0.24, 0.05), 1, { toFace: true }); inHand(asst, -1, handset, { rot: [0, 0, 0.3] });
      if (d1 > 0.2) { blendReach(asst, 1, front(asst, 0.35, -0.12, -0.25), d1, { toFace: true }); spr('psst', headW(asst).add(V(0.25, 0.6, 0.3)), 0.42 * d1, { top: true }); }
      lineBetween(cord, handOf(asst, -1), W3('bay', -0.3, 1.8, -1.45)); cord.children[0].visible = true;
      guy(sound, t, 'bay', B[0], B[1], { y: 1.5, yaw: yawTo(...B, ...A) * (1 - d2) + yawTo(...B, ...C) * d2 + 0.0, pose: 'idle', expr: d1 > 0.3 || d2 > 0.2 ? 'shock' : 'neutral', mouth: d2 > 0.2 ? 'babble' : 0, lean: 0.25 * d2 + 0.1 * d1 });
      if (d2 > 0.2) { blendReach(sound, 1, front(sound, 0.35, -0.12, -0.25), d2, { toFace: true }); spr('psst', headW(sound).add(V(0.3, 0.6, 0.35)), 0.42 * d2, { top: true }); }
      guy(pir, t, 'bay', C[0], C[1], { y: seatY(pir, 1.8), sit: 1, yaw: yawTo(...C, 2.2, 2.2) - 0.45 * (1 - froze), pose: 'idle', expr: froze > 0.5 ? 'shock' : 'smirk', mouth: 0.2, at: froze > 0.5 ? 'cam' : null, look: froze > 0.5 ? undefined : [-0.6, 0.1] });
      place(appleBox, W3('bay', C[0], 1.5, C[1]), 0); glint(c, pir, 14.75, { dur: 0.4 });
      if (froze > 0.5) spr('excl', headW(pir).add(V(0.1, 0.85, 0.1)), 0.42 * popK(t, 15.48, 0.25), { top: true }); },
  };

  // ---- boot (32.07 - 33.81): «y no piensas ceder»: the assistant holds out the satellite phone; you go serious, take the
  // handset to your ear, lift off your hat and set it down on the capstan, like a captain who is staying put. A low angle
  // (in boot the capstan stands a little to your right, CAPB, so the hat on it never hides your face; boot2 keeps it at CAPT)
  const PB = { x: -3.12, z: 0.52 }, PBY = yawTo(PB.x, PB.z, -1.4, -1.2), CAPT = [-2.6, 2.2, 0], CAPB = [-2.41, 2.2, 0.33];
  const hatP = prop(new THREE.Group()); hatP.add(PIR.hat.clone(true));
  // the hat's pose: on the head (k = 0) or resting on the capstan (k = 1), with an arc in between
  const hatPose = (k, CP = CAPT) => { const P0 = PIR.hat.getWorldPosition(V()), Q0 = PIR.hat.getWorldQuaternion(new THREE.Quaternion()), sc = PIR.hat.getWorldScale(V()).x;
    const P1 = W3('bay', CP[0], CP[1] - 0.2 * sc, CP[2]), Q1 = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.06, PBY + 0.5, -0.04));
    hatP.visible = true; hatP.position.copy(P0.lerp(P1, k)).add(V(0, 0.22 * Math.sin(PI * k), 0)); hatP.quaternion.copy(Q0.slerp(Q1, k)); hatP.scale.setScalar(sc);
    return hatP.localToWorld(V(0, 0.6, 0)); };
  shots.boot = { set: 'bay', dof: 'auto', hand: 'operator', cap: 0.72,
    cam: S.cams('bay', [{ pos: [1.45, 3.25, -2.05], to: [1.1, 3.2, -1.85], look: [-3.0, 2.62, -0.12], lookTo: [-3.0, 2.57, -0.12], fov: 44, ease: 'out' }]),
    act: (c) => { const t = c.t, take = sstep(32.3, 32.55, t), grab = sstep(32.62, 32.85, t), mv = sstep(32.9, 33.25, t), rel = sstep(33.27, 33.47, t);
      BAY.P.capstan.position.set(CAPB[0], 1.5, CAPB[2]);
      pirDef(t, { grin: 0.6 * (1 - sstep(32.2, 32.45, t)), hat: grab < 1 || t < 32.86 });
      guy(pir, t, 'bay', PB.x, PB.z, { y: 1.5, yaw: PBY, pose: 'idle', expr: t < 32.3 ? 'smirk' : 'neutral', mouth: 0, at: t > 33.5 ? 'cam' : t > 32.85 ? null : asst, look: t > 32.85 && t <= 33.5 ? [0, -0.5] : undefined,
        lean: 0.32 * pulse(t, 32.95, 33.6, 0.25), react: [[32.32, 'nod', { k: 0.4 }]] });
      sway(pir, t, 0.2);
      // the handset: from the assistant's hand to your ear
      blendReach(pir, -1, take < 1 ? handOf(asst, 1).lerp(front(pir, 0.24, 0.3, -0.27), take) : front(pir, 0.24, 0.3, -0.27), sstep(32.15, 32.32, t), { toFace: take >= 1 }); inHand(pir, -1, handset, { rot: [0, 0, 0.3] }); handset.scale.multiplyScalar(1.5);
      // the hat: the left hand comes up to the crown, carries it down onto the capstan and lets go
      if (t < 32.86) { const C0 = PIR.hat.localToWorld(V(0, 0.6, 0)); blendReach(pir, 1, C0, grab, { toFace: true }); }
      else { const C = hatPose(mv, CAPB); blendReach(pir, 1, C.add(V(0, 0.08 * rel, 0)), 1 - rel, {}); }
      if (t > 33.45 && t < 33.5) spr('ting', handOf(asst, -1).add(V(0.1, 0.1, 0.1)), 0.16, { top: true });
      if (t > 33.25 && t < 33.7) { const a = (t - 33.25) / 0.45; for (let i = 0; i < 5; i++) spr('smoke', W3('bay', CAPB[0] + Math.cos(i * 1.3) * (0.35 + 0.4 * a), CAPB[1] + 0.05 + 0.15 * a, CAPB[2] + Math.sin(i * 1.3) * (0.35 + 0.4 * a)), 0.22 * (1 - a), { op: 0.5 * (1 - a) }); }
      // the assistant hands over the phone, then steps back out of your face's way (the cord stays taut)
      const back = sstep(32.62, 32.95, t), ax = lerp(-3.6, -3.15, sstep(32.07, 32.4, t)) - 0.45 * back, az = lerp(-1.6, -0.45, sstep(32.07, 32.4, t)) - 0.08 * back;
      guy(asst, t, 'bay', ax, az, { y: 1.5, yaw: yawTo(ax, az, PB.x, PB.z), pose: 'hold', expr: mv > 0.3 ? 'shock' : 'neutral', at: mv > 0.2 ? hatP : pir, walk: t < 32.4 || (back > 0.02 && back < 0.98) ? 1 : 0, react: [[33.5, 'take', { k: 0.5 }]] });
      blendReach(asst, 1, front(asst, 0.45, -0.15, -0.35), 1 - take * 0.6, {}); inHand(asst, -1, satPhone, { off: [0, -0.18, 0], rot: [0, 0, 0] });
      lineBetween(cord, handOf(pir, -1), handOf(asst, -1).add(V(0, -0.05, 0))); cord.children[0].visible = true;
      guy(sound, t, 'bay', -4.3, -1.3, { y: 1.5, yaw: 0.6, pose: 'idle', expr: mv > 0.5 ? 'shock' : 'bored', at: pir }); },
  };
  // ---- boot2 (33.81 - 36.36): close and frontal, the handset at your ear: «si no os gusta lo que hago...» (the finger
  // wags), «despedidme» (35.40): arms wide, the gold grin flashes. The assistant gasps behind you
  shots.boot2 = { set: 'bay', dof: 'auto', hand: 0.004, cap: 0.72,
    cam: S.cams('bay', [{ pos: [0.05, 3.15, 2.3], to: [-0.3, 3.12, 2.1], look: [-3.12, 3.0, 0.52], lookTo: [-3.12, 3.02, 0.52], fov: 44, ease: 'io', t1: 35.32 }, { pos: [-0.3, 3.12, 2.1], to: [0.55, 2.9, 2.35], look: [-3.12, 3.02, 0.52], lookTo: [-3.1, 2.82, 0.5], fov: 44, fovTo: 50, ease: 'out3' }]),
    act: (c) => { const t = c.t, open = sstep(35.3, 35.48, t); pirDef(t, { grin: open > 0.3 ? 1 : 0, droop: 0, hat: false });
      guy(pir, t, 'bay', PB.x, PB.z, { y: 1.5, yaw: PBY - 1.3, pose: open > 0.5 ? 'open' : 'hips', expr: open > 0.5 ? 'smirk' : 'neutral', mouth: open > 0.5 ? 0.2 : 'voice', at: 'cam', browLift: 0.3 * pulse(t, 34.0, 34.9) });
      sway(pir, t, 0.35); hatPose(1);
      if (open < 0.5) { blendReach(pir, -1, front(pir, 0.24, 0.3, -0.27), 1, { toFace: true }); inHand(pir, -1, handset, { rot: [0, 0, 0.3] }); handset.scale.multiplyScalar(1.5);
        const wag = pulse(t, 33.9, 35.25, 0.15); pointAt(pir, 1, headW(pir).add(V(0, 0.9, 0)).addScaledVector(fwd(pir.root), 0.6).addScaledVector(rightOf(pir.root), -0.35 + 0.12 * Math.sin(t * 14)), wag, { ext: 0.55 }); }
      else { blendReach(pir, -1, front(pir, 0.35, 0.75, 0.05), open, {}); blendReach(pir, 1, front(pir, 0.35, -0.75, 0.05), open, {}); inHand(pir, -1, handset, { rot: [0, 0, 0.3] }); handset.scale.multiplyScalar(1.5); }
      glint(c, pir, 35.52, { dur: 0.7, s: 1.2 }); sparkle(c, mouthW(pir), 35.5, { n: 8, r: 0.35, s: 0.12, add: true });
      guy(asst, t, 'bay', -4.05, 0.75, { y: 1.5, yaw: yawTo(-4.05, 0.75, PB.x, PB.z) + 0.6, pose: 'hold', expr: open > 0.3 ? 'shock' : 'neutral', at: pir, react: [[35.5, 'take', { k: 0.8 }]] });
      if (open > 0.3) handsToFace(asst, open); else inHand(asst, -1, satPhone, { off: [0, -0.18, 0] });
      lineBetween(cord, handOf(pir, -1), open > 0.3 ? W3('bay', -3.75, 1.7, 0.55) : handOf(asst, -1)); cord.children[0].visible = true;
      if (open > 0.3) place(satPhone, W3('bay', -3.75, 1.65, 0.55), 0.5); },
  };

  // ---- you (4.99 - 6.47): the trailer mirror, close on your reflection: in t-shirt and cap you bare the brand-new gold caps,
  // tap them with a fingernail (tic-tic) and grin at yourself (a glint). The name card top left, the reflection below it
  const pencil2 = prop(new THREE.Group()); pencil2.add(cylM(0.009, 0.009, 0.15, '#1a1a1e', 0, -0.01, 0, 0.003, 8)); pencil2.add(cylM(0.002, 0.009, 0.03, '#3a2a2a', 0, 0.08, 0, 0.002, 8));
  const AZ = 0.0, MZ = O.trailer.z + ZM;
  TRL.chair.position.z = AZ + 0.07;
  // you (or your reflection, m = true) in the make-up chair, facing the glass
  const atMirror = (ch, t, m, o = {}) => {
    guy(ch, t, 'trailer', -0.6, m ? 2 * ZM - AZ : AZ, { y: seatY(ch, 0.57), sit: 1, yaw: m ? 0 : PI, pose: o.pose || 'idle', expr: o.expr || 'neutral', mouth: o.mouth ?? 0, at: o.at ?? null, look: o.look, headYaw: (m ? -1 : 1) * (o.headYaw || 0), headRoll: (m ? -1 : 1) * (o.headRoll || 0), headPitch: o.headPitch || 0, lean: o.lean || 0, blink: o.blink }); };
  shots.you = { set: 'trailer', dof: 'auto', hand: 0.004, cap: 0.88,
    cam: S.cams('trailer', [{ pos: [0.5, 1.64, 0.1], to: [0.38, 1.62, -0.12], look: [-0.62, 1.47, -2.16], lookTo: [-0.62, 1.49, -2.16], fov: 38, fovTo: 35, ease: 'out' }]),
    act: (c) => { const t = c.t, bare = sstep(5.05, 5.3, t), tap = pulse(t, 5.35, 5.95, 0.12), grin = sstep(5.95, 6.08, t);
      const o = { gold: GOLD_ALL, grin: Math.max(0.75 * bare * (1 - grin), grin), liner: [0, 0], wink: 0 };
      fx(act, o); fx(twin, o);
      atMirror(act, t, false, { expr: grin > 0.5 ? 'smirk' : 'neutral', headYaw: -0.32 + 0.1 * grin, headRoll: 0.08 * grin, headPitch: -0.05 * bare, lean: 0.1 });
      atMirror(twin, t, true, { expr: grin > 0.5 ? 'smirk' : 'neutral', headYaw: -0.32 + 0.1 * grin, headRoll: 0.08 * grin, headPitch: -0.05 * bare, lean: 0.1, at: grin > 0.5 ? 'cam' : null, look: grin > 0.5 ? undefined : [0.12, -0.18] });
      // the fingernail taps the caps (the reflection's left hand = your right)
      if (tap > 0) { const T = mouthW(twin, 0.16).addScaledVector(fwd(twin.root), 0.08).add(V(0, -0.1 + 0.03 * Math.abs(Math.sin((t - 5.35) * 22)), 0)); pointAt(twin, 1, T, tap, { ext: 0.62 });
        if (t > 5.53 && t < 5.78) spr('ting', mouthW(twin, 0.2).add(V(0.1, 0.14, 0.05)), 0.13 * (1 - sstep(5.65, 5.78, t)), { top: true }); }
      glint(c, twin, 6.29, { dur: 0.55, s: 1.3, dx: 0.0 }); sparkle(c, mouthW(twin, 0.0), 6.26, { n: 6, r: 0.22, s: 0.07, add: true });
      TRL.fanBl.rotation.z = -t * 18; },
  };
  // ---- eyes (6.47 - 7.83): a three-quarter profile at the mirror, a short lateral move: the pencil draws the black liner
  // round one eye, then the other; you wink at yourself
  shots.eyes = { set: 'trailer', dof: 'auto', hand: 0.004, cap: 0.86,
    cam: S.cams('trailer', [{ pos: [1.75, 1.66, -0.98], to: [1.55, 1.64, -1.04], look: [-0.62, 1.42, -0.16], lookTo: [-0.62, 1.42, -0.16], fov: 40, fovTo: 37, ease: 'io' }]),
    act: (c) => { const t = c.t, k1 = sstep(6.62, 7.0, t), k2 = sstep(7.05, 7.42, t), down = sstep(7.42, 7.58, t), wink = pulse(t, 7.5, 7.83, 0.04);
      fx(act, { gold: GOLD_ALL, liner: [k1, k2], grin: 0.6 * wink, wink: wink > 0.5 ? 1 : 0 });
      const sw = sstep(6.99, 7.07, t);   // from the first eye to the second (the hand glides across, no jump)
      atMirror(act, t, false, { expr: wink > 0.5 ? 'smirk' : 'neutral', look: [lerp(0.1, -0.1, sw), 0.15], headYaw: -0.5 + 0.15 * down, headRoll: lerp(0.08, -0.06, sw), headPitch: 0.06 * (1 - down), lean: 0.14 * (1 - down), blink: 0 });
      act.root.updateMatrixWorld(true); const eye = (sx) => act.head.localToWorld(V(sx * 0.13, -0.02, 0.4));
      // the pencil tip is where the ring is being drawn (Toon.drawFace: from the outer corner along the lower lash line to the
      // inner corner); it stops at the inner corner (the far eye: under it) while the ring closes over the top, so it never crosses
      // the pupil; between the eyes the hand dips under the nose
      // (a point of the face canvas, 640 x 488, on the face's sphere patch: character.js, R 0.42, PHI 1.9, TH0 1.25, THL 1.45)
      const lid = (s, k) => { const a = s < 0 ? Math.max(PI * 0.95 - 2 * PI * k, -0.12 * PI) : Math.min(PI * 0.05 + 2 * PI * k, 0.6 * PI);
        const px = 320 + s * 92 + 66 * Math.cos(a), py = 176 + 72 * Math.sin(a), R = 0.42 * 1.03, ph = PI / 2 - 0.95 + 1.9 * px / 640, th = 1.25 + 1.45 * py / 488;
        return act.head.localToWorld(V(-R * Math.cos(ph) * Math.sin(th), 0.97 * R * Math.cos(th), 0.92 * R * Math.sin(ph) * Math.sin(th))); };
      const E = eye(-1).lerp(eye(1), sw), T = lid(-1, k1).lerp(lid(1, k2), sw).add(V(0.005 * Math.sin(t * 40), 0.004 * Math.cos(t * 33) - 0.09 * Math.sin(PI * sw), 0));
      const H0 = E.clone().addScaledVector(fwd(act.root), 0.1).add(V(0, -0.24, 0)).addScaledVector(rightOf(act.root), lerp(0.1, -0.02, sw));
      blendReach(act, -1, H0, 1 - down, { toFace: true });
      if (down < 0.6) { const d = T.clone().sub(H0).normalize(); pencil2.visible = true; pencil2.position.copy(T).addScaledVector(d, -0.09); pencil2.quaternion.setFromUnitVectors(V(0, 1, 0), d); pencil2.scale.setScalar(1); }
      if (wink > 0.5) glint(c, act, 7.55, { dur: 0.3, s: 0.7 });
      TRL.fanBl.rotation.z = -t * 18; },
  };
  // ---- rock (27.51 - 29.47): «pero tú no estás borracho»: in costume on the trailer sofa you wag a finger (no, no), raise
  // your mug of TEA (steam), set it aside and point the remote at the TV
  const SOFA = { x: 0.15, z: 0.82, y: 0.45 };
  shots.rock = { set: 'trailer', dof: 'auto', hand: 0.006, cap: 0.74,
    cam: S.cams('trailer', [{ pos: [2.42, 1.6, 0.12], to: [2.3, 1.55, -0.02], look: [0.15, 1.12, 0.78], lookTo: [0.18, 1.1, 0.78], fov: 58, fovTo: 54, ease: 'io' }]),
    act: (c) => { const t = c.t, wag = pulse(t, 27.48, 27.98, 0.08), mugUp = pulse(t, 27.95, 28.6, 0.12), rem = sstep(28.62, 28.82, t);
      pirDef(t, { grin: wag > 0.5 ? 0.2 : mugUp > 0.5 ? 0.7 : 0.35 });
      guy(pir, t, 'trailer', SOFA.x, SOFA.z, { y: seatY(pir, SOFA.y), sit: 1, yaw: 2.0 + 0.25 * rem, pose: 'idle', expr: mugUp > 0.4 ? 'happy' : 'smirk', mouth: 0, at: rem > 0.5 ? null : 'cam', look: rem > 0.5 ? [0.6, 0] : undefined, headYaw: -0.35 * rem, headRoll: 0.1 * Math.sin(t * 2.2) });
      // the finger (no, no) beside the face, right hand; the mug in the left; then the remote in the right
      if (wag > 0) { const T = headW(pir).add(V(0, 0.05, 0)).addScaledVector(fwd(pir.root), 0.45).addScaledVector(rightOf(pir.root), 0.42 + 0.1 * Math.sin(t * 17)); pointAt(pir, -1, T, wag, { ext: 0.6 }); }
      const mug = front(pir, 0.5, -0.3, -0.62 + 0.35 * mugUp); blendReach(pir, 1, mug, 1, {}); inHand(pir, 1, cup, { off: [0, -0.04, 0.03] }); cup.quaternion.identity();
      steam(t, cup.position.clone().add(V(0, 0.12, 0)), { n: 4, s: 0.14, h: 0.3 });
      if (rem > 0) { blendReach(pir, -1, front(pir, 0.62, 0.3, -0.38), rem, {}); inHand(pir, -1, remote, {}); const s2 = pulse(t, 28.95, 29.3, 0.04); if (s2 > 0) spr('zzt', handOf(pir, -1).addScaledVector(fwd(pir.root), 0.45).addScaledVector(rightOf(pir.root), 0.25).add(V(0, -0.05, 0)), 0.22 * s2, { top: true }); }
      else place(remote, W3('trailer', SOFA.x - 0.62, 0.48, SOFA.z - 0.05), 0.4);
      TRL.fanBl.rotation.z = -t * 18; tvAt(t, t > 28.97 ? 'on' : 'off'); if (t > 28.18 && t < 28.4) spr('ting', cup.position.clone().add(V(0.12, 0.2, 0)), 0.16 * (1 - sstep(28.3, 28.4, t)), { top: true }); },
  };
  // the tube TV: off (a dark glass with a sheen), or the 70s rocker on a VHS concert (a white line as it comes on)
  const rockG = (t) => ({ sway: 0.22 * Math.sin(t * 2.3), flick: Math.pow(Math.max(0, Math.sin(t * 3.4)), 6), smile: 0.5 + 0.5 * Math.sin(t * 1.3) });
  const tvAt = (t, mode, t0 = 28.97) => { if (mode === 'off') TRL.tvD.draw('off', (c, W, H) => { c.fillStyle = '#1e242a'; c.fillRect(0, 0, W, H); const g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, 'rgba(255,255,255,0.18)'); g.addColorStop(0.4, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); });
    else { const a = t - t0, q = Math.round(t * 20); if (a < 0.15) TRL.tvD.draw('lin' + q, (c, W, H) => { c.fillStyle = '#0a0a0e'; c.fillRect(0, 0, W, H); c.fillStyle = '#ffffff'; const h = Math.max(2, H * a / 0.15); c.fillRect(0, H / 2 - h / 2, W, h); });
      else TRL.tvD.draw('r' + q, rockerDraw(q / 20, rockG(q / 20))); } };
  // ---- keith (29.47 - 32.07): on the TV the 70s rocker sways with his red guitar; the camera pulls back from the screen,
  // over your shoulder: you, on the sofa, copy him move for move; a cut to your face for the half smile
  const TVW = () => { TRL.tvG.updateMatrixWorld(true); return TRL.tvG.localToWorld(V(0, 1.27, 0.26)); };
  const KC = 30.5;
  shots.keith = { set: 'trailer', dof: 'auto', hand: 0.004, cap: 0.76,
    // close on the screen, then a long pull back that reveals you standing beside the TV doing the same moves
    cam: cam((c) => { const t = c.t, S0 = TVW(), f = V(-0.856, 0, 0.517), X = V(0.515, 0, 0.857), u = sstep(30.1, 31.15, t), e = 1 - Math.pow(1 - u, 2.2);
      const e2 = sstep(30.1, 30.7, t), L = S0.clone().addScaledVector(X, 0.56 * e2).add(V(0, -0.18 * e, 0));
      const P = S0.clone().addScaledVector(f, lerp(0.62 + 0.18 * sstep(29.47, 30.1, t), 3.35 - 0.2 * sstep(31.15, 32.07, t), e)).addScaledVector(X, 0.56 * e2 + 0.04).add(V(0, 0.04 + 0.12 * e, 0));
      return { pos: P, look: L, fov: lerp(36, 44, e), roll: 0.025 * Math.sin(t * 1.7) * e }; }),
    act: (c) => { const t = c.t, g = rockG(t - 0.25), PX = 3.0, PZ = 0.15, Y0 = -1.03 + 0.15; pirDef(t, { grin: 0.3 + 0.4 * g.smile });
      guy(pir, t, 'trailer', PX, PZ, { yaw: Y0 + 0.12 * g.sway, pose: 'idle', expr: 'smirk', mouth: 0, at: t > 31.45 ? 'cam' : null, look: t > 31.45 ? undefined : [-0.7, 0.05], headYaw: t > 31.45 ? 0 : 0.35 + g.sway * 0.5, headRoll: g.sway * 0.9, lean: 0.06 + 0.05 * g.flick });
      pir.torso.rotation.z += g.sway * 0.5; pir.root.rotation.z += g.sway * 0.15;
      // the air guitar: the neck hand out to your left, the strumming hand flicking at the hip
      blendReach(pir, 1, front(pir, 0.38, -0.62, -0.42 + 0.04 * g.sway), 1, { pole: [1, -0.5, 0] });
      const H0 = front(pir, 0.4, 0.12, -0.78); blendReach(pir, -1, H0.add(V(0, 0.12 * g.flick, 0)), 1, {}); const a = pir.arms.find((x) => x.side === -1); a.el.rotation.z += -0.9 * g.flick;
      if (g.flick > 0.6) spr('spark', handOf(pir, -1).add(V(0, 0.06, 0)), 0.12 * g.flick, { add: true, col: '#fff2a0', rot: t * 9 });
      glint(c, pir, 31.6, { dur: 0.45, s: 0.9 });
      TRL.fanBl.rotation.z = -t * 18; tvAt(t, 'on'); },
  };


  // ---- execs (10.20 - 12.57): from behind the projector in the booth: the reels turn, the beam full of dust; the rows of
  // executives in silhouette; on the screen you zig-zag along the deck; one by one they lean forward
  // [who, row, seat, time of the take, dx, side towards the other one (+1: towards +x)]
  const EXS = () => [[exA, 0, 1, 11.3, -0.05, 1], [exB, 0, 2, 11.7, 0.05, -1]];
  const seatEx = (t, ch, r, i, o = {}) => guy(ch, t, 'proj', PRJ.xs[i] + (o.dx || 0), PRJ.rows[r] - 0.05, { y: seatY(ch, 0.32 * r + 0.49), sit: 1, yaw: PI + (o.yaw || 0), pose: o.pose || 'idle', expr: o.expr || 'neutral', mouth: o.mouth ?? 0, at: o.at ?? null, look: o.look, lean: o.lean || 0, headYaw: o.headYaw || 0, headRoll: o.headRoll || 0, headPitch: o.headPitch || 0, react: o.react });
  shots.execs = { set: 'proj', dof: 'auto', hand: 'calm', get cap() { return NOW < 10.95 ? 0.66 : 0.5; },
    cam: cam((c) => { const t = c.t; if (t < 10.95) { const u = sstep(10.2, 10.95, t); return { pos: W3('proj', lerp(0.15, 0.3, u), 2.75, lerp(1.3, 1.9, u)), look: W3('proj', 0.05, 3.05, -6.2), fov: lerp(33, 35, u), roll: 0 }; }
      const u = sstep(10.95, 12.57, t); return { pos: W3('proj', lerp(0.22, 0.05, u), lerp(2.42, 2.3, u), lerp(5.0, 4.45, u)), look: W3('proj', 0, 2.05, -6.2), fov: lerp(46, 43, u), roll: 0.01 * Math.sin(t * 1.4) }; }, [10.95]),
    act: (c) => { const t = c.t;
      // each one leans in, then the double take: the body twists and the head snaps round to the other one (a profile, an O mouth)
      for (const [ch, r, i, t0, dx, sd] of EXS()) { const k = sstep(t0, t0 + 0.3, t), tw = sstep(t0 + 0.05, t0 + 0.3, t);
        seatEx(t, ch, r, i, { dx, yaw: -sd * 1.0 * tw, headYaw: -sd * 1.25 * tw, lean: 0.3 * k - 0.12 * tw, headPitch: -0.12 * k, expr: k > 0.3 ? 'shock' : 'neutral', mouth: 0, look: tw > 0.5 ? [sd * 0.5, 0.1] : [0, 0.25], react: [[t0, 'take', { k: 0.7 }]] }); }
      if (t > 11.72) spr('excl', headW(exB).add(V(-0.05, 0.6, 0)), 0.32 * popK(t, 11.74, 0.22), { top: true });
      prjScreen(t, 'walk'); for (const r of PRJ.reels) r.rotation.x = -t * 4; },
  };
  // ---- drunk (12.57 - 14.57): over the shoulders of two front-row executives, the screen behind: one takes his glasses
  // off; the other copies your sway with his hand, then mimes drinking; they look at each other
  // a shot and its reverse from the row behind, low, the screen with you on it above: A (12.57 - 13.42) over exB's shoulder on
  // exA, twisted round to his neighbour: «¿qué le pasa?», he whips his glasses off; B (13.42 - 14.57) over exA's shoulder on exB:
  // «¿está borracho?», a hand rocking like you, then the thumb to his mouth, head back
  const DK = 13.42;
  const faceW = (ch, x, y, z) => { ch.root.updateMatrixWorld(true); return ch.head.localToWorld(V(x, y, z)); };
  shots.drunk = { set: 'proj', dof: 'auto', hand: 'calm', cap: 0.88,
    cam: cam((c) => { const t = c.t;
      if (t < DK) { const u = sstep(12.57, DK, t); return { pos: W3('proj', lerp(1.3, 1.18, u), 1.86, lerp(3.45, 3.3, u)), look: W3('proj', lerp(-0.85, -0.8, u), 1.72, -2.0), fov: 46, roll: 0.012 * Math.sin(t * 1.3) }; }
      const u = sstep(DK, 14.57, t); return { pos: W3('proj', lerp(-1.3, -1.18, u), 1.84, lerp(3.4, 3.25, u)), look: W3('proj', lerp(0.85, 0.8, u), 1.72, -2.0), fov: 46, roll: -0.012 * Math.sin(t * 1.3) }; }, [DK]),
    act: (c) => { const t = c.t, off = sstep(12.72, 12.98, t), down = sstep(13.0, 13.3, t), swayH = pulse(t, DK + 0.02, 13.65, 0.08), drink = pulse(t, 13.68, 14.45, 0.12), sA = t > 12.6 && t < 13.35, sB = t > 13.45 && t < 14.45;
      // twisted towards each other (the end of the take of the last shot): body 0.55, head 0.95
      seatEx(t, exA, 0, 1, { dx: -0.05, yaw: -0.85, headYaw: -1.05, lean: 0.12, expr: 'neutral', mouth: sA ? 'babble' : 0.1, look: [0.5, 0.1], headRoll: 0.06 * Math.sin(t * 3) });
      seatEx(t, exB, 0, 2, { dx: 0.05, yaw: 0.85, headYaw: 1.05 + 0.1 * drink, headPitch: -0.28 * drink, lean: 0.12, expr: drink > 0.3 ? 'happy' : t > DK ? 'smirk' : 'shock', mouth: sB ? 'babble' : drink > 0.3 ? 0.5 : 0, look: [-0.5, 0.1] });
      // the glasses: the hand to the face, then down to the chest with the glasses in it (the painted ones go)
      const E = faceW(exA, 0.0, 0.0, 0.5), Lo = faceW(exA, -0.14, -0.55, 0.45);
      if (off > 0) { blendReach(exA, -1, E.clone().lerp(Lo, down), off, { toFace: down < 0.5 });
        if (off >= 1) { inHand(exA, -1, glassesP, {}); glassesP.quaternion.copy(exA.head.getWorldQuaternion(new THREE.Quaternion())); glassesP.rotateX(0.9 * down); } }
      if (off >= 1 && exA.p.glasses) { exA.p.glasses = null; exA._fk2 = exA._fk = null; }
      // the sway (a flat hand rocking at the side of his face), then the drink (thumb to the mouth, head back)
      if (swayH > 0) blendReach(exB, 1, faceW(exB, 0.32 + 0.12 * Math.sin((t - DK) * 10), -0.25 + 0.05 * Math.cos((t - DK) * 20), 0.42), swayH, {});
      if (drink > 0) { blendReach(exB, 1, faceW(exB, 0.04, -0.22, 0.48), drink, { toFace: true }); thumbUp(exB, 1, drink); }
      spr('eh', faceW(exA, -0.25, 0.62, 0.2), 0.3 * pulse(t, 12.68, 13.25, 0.08), { top: true });
      if (drink > 0.5) spr('drop', faceW(exB, 0.1, -0.18, 0.52), 0.07, { top: true });
      prjScreen(t, t < DK ? 'drunkA' : 'drunkB'); for (const r of PRJ.reels) r.rotation.x = -t * 4; PRJ.beam.material.uniforms.opacity.value = 0.07; },
  };
  // ---- subs (19.33 - 22.86): a wide on the screen, a slow push: on screen you talk and a giant band of gibberish subtitles
  // comes up under you (in the upper half of our frame); an executive stands and points at it; another tilts his head to read
  shots.subs = { set: 'proj', dof: 'auto', hand: 'calm', cap: 0.8,
    cam: S.cams('proj', [{ pos: [0.6, 2.05, 4.95], to: [0.45, 2.05, 4.35], look: [-0.1, 2.3, -6], lookTo: [-0.1, 2.35, -6], fov: 48, fovTo: 45, ease: 'io' }]),
    act: (c) => { const t = c.t, stand = sstep(19.6, 20.1, t), pt = pulse(t, 20.3, 22.6, 0.2), tilt = sstep(21.3, 21.7, t);
      guy(exC, t, 'proj', lerp(-0.65, -1.15, stand), lerp(0.35, -2.1, stand), { y: lerp(seatY(exC, 0.49), 0, stand), sit: 1 - stand, walk: stand > 0.05 && stand < 0.95 ? 1 : 0, yaw: PI + 0.25, pose: 'idle', expr: 'angry', mouth: 'babble', at: null, look: [0, 0.4], headPitch: 0.1 });
      if (pt > 0) { const T = W3('proj', 0.15 * Math.cos((t - 20.3) * 6), 1.68 + 0.1 * Math.sin((t - 20.3) * 6), -PD + 0.03); pointAt(exC, -1, T, pt, { ext: 0.62 }); inHand(exC, -1, laser, {}); laser.lookAt(T); const H = handOf(exC, -1); lineBetween(laserB, H, T); laserB.visible = pt > 0.6; spr('glow', T, 0.5 * pt, { add: true, col: '#ff3a2a', op: 1 }); spr('glow', T, 0.18 * pt, { add: true, col: '#ffffff', op: 1 }); }
      seatEx(t, exD, 0, 2, { dx: 0.3, expr: tilt > 0.5 ? 'shock' : 'neutral', headRoll: 0.38 * tilt, headPitch: -0.12 + 0.1 * tilt, lean: -0.05 });
      prjScreen(t, 'subs'); for (const r of PRJ.reels) r.rotation.x = -t * 4; },
  };
  // ---- boss (15.85 - 19.33): a low angle in the big office, a fast push: the big boss, standing behind his desk, shouts at
  // two cowering executives (red face, a vein); he slams the desk and the galleon model jumps. The quote card top right
  const BK = 18.3;
  shots.boss = { set: 'office', dof: 'auto', hand: 'operator', cap: 0.74,
    cam: cam((c) => { const t = c.t; if (t < BK) { const u = sstep(15.85, 16.4, t) * 0.8 + 0.2 * sstep(16.4, BK, t); return { pos: W3('office', lerp(0.4, 0.15, u), lerp(0.72, 0.82, u), lerp(1.9, 0.85, u)), look: W3('office', 0.02, lerp(1.42, 1.55, u), -2.15), fov: lerp(50, 44, u), roll: lerp(-0.07, -0.03, u) }; }
      const u = sstep(BK, 19.33, t); return { pos: W3('office', 0.78, lerp(2.8, 2.7, u), lerp(-2.35, -2.15, u)), look: W3('office', 0.1, 1.15, 0.95), fov: lerp(42, 39, u), roll: 0.04 }; }, [BK]),
    act: (c) => { const t = c.t, slam = pulse(t, 17.4, 18.0, 0.12), hit = sstep(17.62, 17.72, t) * (1 - sstep(17.95, 18.1, t)), hop = Math.max(0, wob(t - 17.72, 2.2, 0.35)), pk = sstep(BK, BK + 0.2, t);
      guy(boss, t, 'office', 0, -2.15, { yaw: 0, pose: 'open', expr: 'angry', mouth: 0.86 + 0.14 * Math.abs(Math.sin(t * 9)), round: 0.35, at: t < BK ? 'cam' : exA, lean: 0.22 + 0.1 * slam, headPitch: -0.05, react: [[17.73, 'flinch', { k: 0.4 }]] });
      if (slam > 0) blendReach(boss, -1, W3('office', -0.26, 0.86 + 0.25 * (1 - hit), -1.3), slam, {});
      if (pk > 0) pointAt(boss, -1, W3('office', -0.1, 1.5, 0.6 + 0.1 * Math.sin(t * 12)), pk, { ext: 0.75 });
      spr('anger', headW(boss).add(V(0.38, 0.32, 0.15)), 0.24 * (1 + 0.15 * Math.sin(t * 14)), { top: true });
      if (t > 17.04 && t < 18.3) { const Mo = mouthW(boss, 0), F = fwd(boss.root); for (let i = 0; i < 4; i++) { const a = ((t - 17.04) * 2.2 + i / 4) % 1; spr('drop', Mo.clone().addScaledVector(F, 0.1 + 0.7 * a).add(V((i - 1.5) * 0.12 * a, 0.12 * a - 0.35 * a * a, 0)), 0.07 * (1 - a), { top: true, rot: (i - 1.5) * 0.5 }); }
        for (const sd of [-1, 1]) spr('impact', Mo.clone().addScaledVector(F, 0.25).add(V(sd * 0.32, 0.05, 0)), 0.2 * (0.8 + 0.2 * Math.sin(t * 30 + sd)), { top: true, rot: sd * 0.6 }); }
      if (t >= BK) for (const [ch, x, z, s, kn] of [[exA, -0.15, 0.5, 1, 0.35], [exB, 0.4, 1.3, -1, 0.2]]) guy(ch, t, 'office', x, z, { yaw: PI + s * 0.2, pose: 'cower', k: 0.7 + 0.2 * Math.sin(t * 7 + s), kneel: kn, expr: 'shock', mouth: 0.25, at: boss, lean: -0.12, headPitch: 0.1, react: [[BK + 0.1, 'flinch', { k: 0.7 }]] });
      OFF.hull.position.y = 0.12 + 0.07 * hop; OFF.hull.rotation.z = 0.25 * hop; OFF.hull.rotation.x = 0.12 * hop;
      if (t > 17.71 && t < 18.0) { spr('impact', W3('office', -0.24, 0.95, -1.3), 0.5 * (1 - sstep(17.71, 18.0, t)), { top: true }); c.shake = Math.max(c.shake || 0, 0.05 * (1 - sstep(17.71, 18.0, t))); } },
  };
  // ---- teeth (22.86 - 25.51): high over the desk: the 8x10 of your gold grin passes from hand to hand; it flips, a blinding
  // glint; they all pull back as if it burned; one covers his eyes
  shots.teeth = { set: 'office', dof: 'auto', hand: 'calm', cap: 0.87,
    cam: S.cams('office', [{ pos: [0.2, 3.05, 0.55], to: [0.1, 2.85, 0.25], look: [0, 0.98, -1.75], lookTo: [0, 1.12, -1.85], fov: 46, fovTo: 45, ease: 'io' }]),
    act: (c) => { const t = c.t, pass = sstep(23.2, 23.6, t), flip = sstep(22.95, 23.2, t), drop = sstep(24.5, 24.75, t), rec = sstep(24.3, 24.45, t);
      OFF.chair.visible = false;
      // before: heads down over the photo (eyes on it, not shut); the recoil: chin up and back, eyes wide, an O mouth
      guy(exA, t, 'office', -0.45, -2.3, { yaw: 0.2, pose: 'idle', expr: rec > 0.5 ? 'shock' : 'neutral', mouth: rec > 0.5 ? 0.5 : 0, at: null, look: rec > 0.5 ? [0.1, 0.35] : [0.15, -0.25], headPitch: 0.12 * (1 - rec) - 0.32 * rec, lean: 0.2 - 0.5 * rec, react: [[24.3, 'take', { k: 0.5 }]] });
      guy(exB, t, 'office', 0.45, -2.3, { yaw: -0.2, pose: 'idle', expr: rec > 0.5 ? 'shock' : 'neutral', mouth: rec > 0.5 ? 0.5 : 0, at: null, look: rec > 0.5 ? [-0.1, 0.35] : [-0.15, -0.25], headPitch: 0.12 * (1 - rec) - 0.32 * rec, lean: 0.2 - 0.5 * rec, blink: 0, react: [[24.34, 'take', { k: 0.5 }]] });
      guy(exC, t, 'office', -0.88, -0.55, { yaw: PI - 0.4, pose: rec > 0.5 ? 'idle' : 'idle', expr: 'shock', mouth: 0.2, at: null, look: [0.3, -0.5], headPitch: -0.25, lean: 0.15 - 0.2 * rec });
      guy(exD, t, 'office', 0.9, -0.52, { yaw: PI + 0.4, pose: 'idle', expr: rec > 0.5 ? 'shock' : 'neutral', mouth: 0.1, at: null, look: [-0.3, -0.5], headPitch: -0.25, lean: 0.15 - 0.25 * rec, headYaw: 0.7 * rec });
      // exC: the hands fly to his cheeks (under the eyes, not over them); exA and exB throw up their hands
      if (rec > 0) for (const s of [-1, 1]) blendReach(exC, s, front(exC, 0.3, (s < 0 ? 1 : -1) * 0.3, -0.36), rec, { toFace: true, pole: [s * 0.9, -1, 0] });
      if (rec > 0) { blendReach(exD, 1, front(exD, 0.35, 0.3, -0.15), rec, {}); }
      // the photo: in A's hand, passed to B, flipped, dropped on the desk
      const PA = front(exA, 0.55, 0.05, -0.75), PB = front(exB, 0.55, -0.05, -0.75);
      if (drop < 1) { const P = PA.clone().lerp(PB, pass); blendReach(exA, 1, PA.clone().lerp(P, 1), 1 - pass * 0.9, {}); if (pass > 0.4) blendReach(exB, -1, P, 1, {});
        photo.visible = true; photo.position.copy(P).add(V(0, 0.05, 0)); photo.rotation.set(-PI / 2 + 1.05, PI, 0); photo.rotateY(PI * flip); photo.scale.setScalar(2.3);
        if (drop > 0) { photo.position.lerp(W3('office', 0.05, 0.81, -1.4), drop); photo.rotation.set(-PI / 2, 0, 0.3 * drop); photo.scale.setScalar(2.3); } }
      else { photo.visible = true; photo.position.copy(W3('office', 0.05, 0.81, -1.4)); photo.rotation.set(-PI / 2, 0, 0.3); photo.scale.setScalar(2.3); }
      const gl = pulse(t, 23.83, 24.2, 0.02) + pulse(t, 24.25, 24.6, 0.03); if (gl > 0) { photo.updateMatrixWorld(true); const P = photo.localToWorld(V(0.05, 0.02, 0.02)); spr('glow', P, 0.28 * gl, { add: true, col: '#ffe9a0', op: 0.6, top: true }); spr('spark', P, 0.42 * gl, { add: true, rot: t * 3, col: '#fffbe0', top: true }); }
      if (t > 24.75) sparkle(c, W3('office', 0.05, 0.86, -1.4), 24.8, { n: 6, r: 0.25, s: 0.07, add: true }); },
  };
  // ---- dentist (25.51 - 27.51): a medium side shot in the surgery: the dentist pulls a gold cap with his pliers and drops it
  // in the steel dish (tink); you, in a bib, pull a sad face and look down at the ones you have left; two more fall
  const caps = [0, 1, 2].map(() => prop(new THREE.Group())); caps.forEach((g) => g.add(ball(0.045, toonMat('#f0b42a', { emissive: '#5a3a00' }), 0, 0, 0, 0.003, 10)));
  const bib = prop(new THREE.Group()); { const b = plane(0.42, 0.34, toonMat('#8ad0e8', { side: THREE.DoubleSide }), 0, 0, 0); bib.add(outline(b, 0.004)); for (const s of [-1, 1]) bib.add(tube(V(s * 0.2, 0.16, 0), V(s * 0.1, 0.33, -0.08), 0.006, '#c8ccd4', 0)); }
  const PULLS = [25.98, 26.4, 26.4];   // the drops: 26.23 (clink), then two at once 26.65 (caps)
  shots.dentist = { set: 'dent', dof: 'auto', hand: 'calm', cap: 0.76,
    cam: S.cams('dent', [{ pos: [3.0, 1.85, 0.95], to: [2.8, 1.8, 0.72], look: [-0.3, 1.12, 0.02], lookTo: [-0.22, 1.1, -0.02], fov: 46, fovTo: 42, ease: 'io' }]),
    act: (c) => { const t = c.t, n = PULLS.filter((p) => t >= p + 0.25).length, sad = sstep(26.85, 27.07, t);
      pirDef(t, { gold: [[1, 2, 3, 5, 6], [1, 2, 5, 6], [2, 5, 6], [2, 5]][n], hat: false });
      guy(pir, t, 'dent', 0, -0.02, { y: seatY(pir, 0.6), sit: 1, yaw: 0, pose: 'idle', expr: sad > 0.5 ? 'sad' : 'neutral', mouth: 0.35 + 0.25 * (1 - sad), at: null, look: sad > 0.5 ? [0.15, -0.8] : [-0.35, 0.45], lean: -0.55, headYaw: 0.3, headPitch: sad > 0.5 ? 0.15 : 0.05 });
      pir.root.updateMatrixWorld(true); bib.visible = true; pir.torso.getWorldQuaternion(bib.quaternion); bib.position.copy(pir.torso.localToWorld(V(0, 0.12, 0.3)));
      if (sad > 0.5) { const a = pir.arms.find((x) => x.side === 1); a.sh.rotation.z += 0.2; }
      // the dentist: pliers in the right hand: to the mouth, out with a cap, over the dish, release
      const M = mouthW(pir, 0.0).add(V(-0.05, 0.02, 0.06)), D = DEN.dish.getWorldPosition(V(0, 0, 0)).add(V(0, 0.16, 0));
      let H = M.clone(); const carry = new Set();
      for (let i = 0; i < 3; i++) { const p = PULLS[i]; if (t >= p - 0.3 && t < p + 0.3) { const u = sstep(p - 0.05, p + 0.2, t); H = M.clone().lerp(D, u).add(V(0, 0.12 * Math.sin(PI * u), 0)); if (u < 0.95) carry.add(i); } }
      const peek = Math.max(pulse(t, 26.12, 26.5, 0.08), pulse(t, 26.55, 26.98, 0.08));
      guy(dentist, t, 'dent', -0.62, 0.42, { yaw: yawTo(-0.62, 0.42, 0.05, -0.1), pose: 'idle', expr: n >= 3 ? 'happy' : 'neutral', mouth: n >= 1 ? 0.25 : 0, at: peek > 0.3 ? 'cam' : pir, headYaw: -0.45 * peek, lean: 0.3, headPitch: -0.25 * (1 - peek), react: [[26.66, 'nod', { k: 0.4 }]] });
      blendReach(dentist, -1, H, 1, {}); inHand(dentist, -1, pliers, {}); pliers.lookAt(H.clone().add(V(0.3, -0.1, 0.2)));
      blendReach(dentist, 1, front(dentist, 0.4, -0.2, -0.45), 1, {});
      caps.forEach((cp, i) => { const p = PULLS[i]; if (t < p - 0.05) { cp.visible = false; return; } cp.visible = true;
        if (carry.has(i)) { cp.position.copy(handOf(dentist, -1)).addScaledVector(fwd(dentist.root), 0.12).add(V(0, 0, (i - 1) * 0.03)); return; }
        const fall = sstep(p + 0.2, p + 0.32, t); cp.position.copy(D.clone().add(V(0, 0.08 * (1 - fall), 0))).add(V(-0.05 + i * 0.05, -0.12, (i - 1) * 0.03)); });
      for (const p of [PULLS[0], PULLS[1]]) { const k = pulse(t, p + 0.24, p + 0.5, 0.04); if (k > 0) spr('ting', D.clone().add(V(0.16, 0.1, 0.12)), 0.2 * k, { top: true }); sparkle(c, D.clone().add(V(0, -0.06, 0.04)), p + 0.3, { n: 6, r: 0.12, s: 0.09, add: true, dur: 0.45 }); }
      if (sad > 0.5) spr('drop', headW(pir).add(V(0.15, 0.25, 0.35)), 0.1, { top: true }); },
  };
  // ---- risk (36.36 - 37.80): the studio corridor: two sweating executives stride along, buried in their papers
  shots.risk = { set: 'corr', dof: 'auto', hand: 'run', cap: 0.74,
    cam: cam((c) => { const t = c.t, x = lerp(-0.6, 2.4, sstep(36.2, 37.9, t)); return { pos: W3('corr', x + 3.0, 1.55, 1.0), look: W3('corr', x - 0.4, 1.3, -0.2), fov: 46, roll: 0 }; }),
    act: (c) => { const t = c.t, x = lerp(-0.6, 2.4, sstep(36.2, 37.9, t)); for (const s of COR.stamps) s.visible = false;
      for (const [ch, dx, z, side, F] of [[exA, 0.0, -0.45, -1, folderA], [exB, -0.85, 0.35, 1, folderB]]) {
        const w = walkPath(t, [[36.0, x - 3.0 + dx, z], [38.0, x + 3.0 + dx, z]], {});
        guy(ch, t, 'corr', x + dx, z, { yaw: PI / 2, walk: w, expr: 'shock', mouth: 'babble', at: null, look: [0, -0.5], headPitch: -0.25 });
        fx(ch, { sweat: 1 }); const P = front(ch, 0.4, side * 0.05, -0.55); blendReach(ch, side, P, 1, {}); blendReach(ch, -side, P.clone().addScaledVector(rightOf(ch.root), side * 0.1), 1, {}); inHand(ch, side, F, { rot: [-0.6, 0, 0] });
        if (Math.sin(t * 9 + dx) > 0.6) spr('drop', headW(ch).add(V(-0.25, 0.3, 0.2)), 0.1, { top: true }); } },
  };
  // ---- flop (37.80 - 40.08): a lateral move along the wall of posters: the red FRACASO stamps slam on one after another; at the
  // end an executive loosens his tie
  const STAMPT = [37.84, 38.35, 0, 0, 0, 0];   // the two the camera reaches on the stamp sounds; the rest are already stamped
  shots.flop = { set: 'corr', dof: 'auto', hand: 'calm', cap: 0.74,
    cam: cam((c) => { const t = c.t, u = sstep(37.8, 40.08, t); return { pos: W3('corr', lerp(-8.6, -0.6, u), 1.6, 1.4), look: W3('corr', lerp(-6.0, 2.4, u), 1.72, -1.8), fov: 50, roll: 0 }; }),
    act: (c) => { const t = c.t;
      COR.stamps.forEach((s, i) => { const k = popK(t, STAMPT[i], 0.22); s.visible = k > 0; s.scale.setScalar(Math.max(0.01, k * (1 + 0.6 * (1 - sstep(STAMPT[i], STAMPT[i] + 0.12, t))))); if (pulse(t, STAMPT[i], STAMPT[i] + 0.2, 0.04) > 0) spr('impact', s.position.clone().add(O.corr).add(V(0, 0, 0.1)), 0.9 * pulse(t, STAMPT[i], STAMPT[i] + 0.2, 0.04), { op: 0.6 }); });
      const lo = sstep(39.25, 39.55, t);
      guy(exC, t, 'corr', 1.75, -0.6, { yaw: -0.65, pose: 'idle', expr: 'sad', mouth: 0.1, at: null, look: [-0.5, 0.2], headYaw: -0.3, headRoll: 0.15 * lo });
      fx(exC, { sweat: 1 }); blendReach(exC, -1, front(exC, 0.3, -0.02, -0.55 + 0.04 * Math.sin(t * 20) * lo), Math.max(0.3, lo), {}); },
  };
  // ---- ride (40.08 - 42.34): outside the ride, a crane down from the top of the fort to the queue of 2003 visitors; boats glide
  // into the cave; an executive in sunglasses looks up at the fort and gulps. The ride card
  const sung = prop(new THREE.Group()); { for (const s of [-1, 1]) { const l = mesh(new THREE.CircleGeometry(0.06, 14), toonMat('#141418')); l.position.x = s * 0.075; sung.add(outline(l, 0.004)); } sung.add(box(0.05, 0.01, 0.01, '#141418', 0, 0.02, 0, 0)); }
  const RK = 41.4;
  shots.ride = { set: 'park', dof: 'auto', hand: 'calm', cap: 0.88,
    cam: cam((c) => { const t = c.t;
      if (t < RK) { const u = sstep(40.08, RK, t); return { pos: W3('park', lerp(1.8, 1.35, u), lerp(2.95, 2.45, u), lerp(2.8, 0.4, u)), look: W3('park', lerp(0.05, -0.1, u), lerp(1.95, 1.5, u), -7.4), fov: lerp(50, 46, u), roll: 0.01 }; }
      const u = sstep(RK, 42.34, t); return { pos: W3('park', lerp(7.65, 7.35, u), lerp(2.4, 2.3, u), lerp(7.3, 6.7, u)), look: W3('park', lerp(5.65, 5.8, u), lerp(1.35, 1.4, u), -1.0), fov: 46, roll: 0 }; }, [RK]),
    act: (c) => { const t = c.t, gulp = pulse(t, 41.5, 42.2, 0.1), turn = sstep(41.05, 41.45, t);
      // the visitors' boat: into the arch at «atracción»; the next one, empty, behind
      const zb = -7.75 + (41.25 - t) * 2.4;
      PRK.boats.forEach((b, i) => { const z = zb + i * 4.6; b.position.set(0, 0.05 + 0.03 * Math.sin(t * 2 + i), z); b.rotation.set(0, 0, 0.02 * Math.sin(t * 2.4 + i)); b.visible = z > -9.2 && z < 5.5; });
      if (zb > -9.0) for (const [ch, x, dz, s] of [[fanW, -0.35, 0.45, 1], [fanM, 0.35, 0.45, -1]]) guy(ch, t, 'park', x, zb + dz, { y: 0.05 + seatY(ch, 0.46), sit: 1, yaw: PI - 0.55 * s, pose: 'idle', expr: 'happy', mouth: s > 0 ? 'babble' : 0.35, at: null, headYaw: s * -0.9, look: [s * -0.6, 0.15], react: [[40.5, 'laugh', { k: 0.6 }]] });
      if (zb > -9.0) pointAt(fanM, 1, W3('park', 0.4, 4.5, -8.0), 1, { ext: 0.8 });
      PRK.flag.rotation.y = 0.15 * Math.sin(t * 3); PRK.balloons.rotation.set(0.03 * Math.sin(t * 1.7), 0, 0.03 * Math.sin(t * 2.1));
      const ew = sstep(40.35, 41.0, t), ex = lerp(9.2, 6.0, ew), ez = lerp(1.5, 1.95, ew);
      guy(exB, t, 'park', ex, ez, { walk: ew > 0 && ew < 1 ? 1 : 0, yaw: ew < 1 ? -PI / 2 - 0.15 : lerp(PI + 0.4, 0.45, turn), react: [[41.45, 'take', { k: 0.6 }]], pose: 'idle', expr: gulp > 0.4 ? 'shock' : 'neutral', mouth: gulp > 0.4 ? 0.3 : 0, at: turn > 0.5 ? 'cam' : null, look: turn > 0.5 ? undefined : [0, 0.6], headPitch: 0.35 * (1 - turn) });
      fx(exB, { sweat: turn }); exB.root.updateMatrixWorld(true); sung.visible = true; exB.head.getWorldQuaternion(sung.quaternion); sung.position.copy(exB.head.localToWorld(V(0, 0.04, 0.42)));
      if (gulp > 0) spr('gulp', headW(exB).add(V(0.3, -0.25, 0.3)), 0.3 * gulp, { top: true });
      const Q = [[dad, 4.0, 1.9, 0], [mom, 6.85, 1.95, 1], [girl, 8.2, 1.85, 2], [teen, 4.7, 1.85, 3], [kid, 3.4, 1.85, 4]];
      for (const [ch, x, z, i] of Q) guy(ch, t, 'park', x, z, { yaw: PI + 0.5 * Math.sin(i * 2.3), pose: i === 4 ? 'point' : 'idle', expr: 'happy', mouth: i % 2 ? 'babble' : 0, at: i === 2 ? mom : null, look: [0.2, 0.5], react: [[40.6 + i * 0.3, 'nod', { k: 0.4 }]] }); },
  };
  // ---- premiere (42.34 - 44.41): a 2003 cinema, a lateral move at seat level along a row of laughing faces (the screen off
  // frame, its light on them); popcorn flies; in the aisle a boy copies your zig-zag walk
  shots.premiere = { set: 'cine', dof: 'auto', hand: 'calm', cap: 0.74,
    cam: cam((c) => { const t = c.t, u = sstep(42.34, 44.41, t); return { pos: W3('cine', lerp(0.75, 0.6, u), lerp(1.62, 1.68, u), lerp(-4.2, -3.7, u)), look: W3('cine', lerp(0.7, 0.62, u), 1.22, 1.4), fov: lerp(46, 43, u), roll: 0.02 }; }),
    act: (c) => { const t = c.t;
      const ROWS = [[[fanM, 5], [dad, 6]], [[teen, 5], [girl, 6]], [[galaW, 4], [mom, 5], [exA, 6], [fanW, 7]], [[asst, 4], [exC, 5], [sound, 6], [camop, 7]]];
      ROWS.forEach((row, r) => { const z = CIN.rows[r], ry = 0.25 * r; for (const [ch, i] of row) { const x = CIN.xs[i] + 0.15, ph = i * 1.7 + r;
        guy(ch, t, 'cine', x, z - 0.05, { y: seatY(ch, ry + 0.49), sit: 1, yaw: PI, pose: (i + r) % 3 === 1 ? 'belly' : 'idle', expr: 'happy', mouth: 0.45 + 0.3 * Math.abs(Math.sin(t * 8 + ph)), at: null, look: [0.1 * Math.sin(i), 0.35], lean: 0.08 * Math.sin(t * 7 + ph), headRoll: 0.12 * Math.sin(t * 6 + ph), react: [[42.37 + i * 0.12 + r * 0.2, 'laugh', { k: 0.9 }]] }); } });
      // popcorn: a bucket in two laps, kernels thrown up
      for (const [ch, side, pp] of [[fanM, 1, pop1], [teen, -1, pop2]]) { blendReach(ch, side, front(ch, 0.4, side * -0.05, -0.75), 1, {}); inHand(ch, side, pp, {}); pp.quaternion.identity(); }
      for (let i = 0; i < 14; i++) { const t0 = 42.4 + i * 0.14, a = t - t0; if (a < 0 || a > 0.9) continue; const src = i % 2 ? pop1 : pop2, P0 = src.position.clone(); spr('pop', P0.add(V(Math.sin(i * 3.1) * 0.5 * a, 1.6 * a - 1.4 * a * a + 0.15, -0.3 * a)), 0.075, { rot: a * 6 + i }); }
      // the dad sways his arms like you (arms afloat), the girl copies him
      for (const [ch, ph] of [[dad, 0], [girl, 1.3]]) { const k = sstep(42.6 + ph * 0.3, 42.9 + ph * 0.3, t); if (k > 0) { blendReach(ch, -1, front(ch, 0.3, 0.55, -0.35 + 0.12 * Math.sin(t * 5 + ph)), k, {}); blendReach(ch, 1, front(ch, 0.3, -0.55, -0.35 - 0.12 * Math.sin(t * 5 + ph)), k, {}); } }
      CIN.glow.at(t); },
  };

  // ---- money (44.41 - 47.20): an insert of the box-office board, a push: the drums roll up to 654 MILLONES $; the bulbs chase;
  // confetti and banknotes rain. The money card
  shots.money = { set: 'tally', dof: 'auto', hand: 'calm', cap: 0.78,
    cam: S.cams('tally', [{ pos: [0.35, 2.0, 6.4], to: [0.12, 2.2, 4.6], look: [0, 2.1, -2], lookTo: [0, 2.15, -2], fov: 46, fovTo: 44, ease: 'io' }]),
    act: (c) => { const t = c.t, u = Math.min(1, Math.max(0, (t - 44.46) / 0.97)), n = 654 * (1 - Math.pow(1 - u, 2.4));
      TAL.d.draw('n' + Math.round(n * 20), talDraw(n));
      TAL.bulbs.forEach((b, i) => { b.material.color.set(((i + Math.floor(t * 8)) % 3 === 0) ? '#fff4c0' : '#8a6a30'); });
      if (t > 46.35) for (let i = 0; i < 26; i++) { const a = ((t - 46.35) * 0.9 + hash(i, 1)) % 1; spr(i % 3 ? 'conf' : 'bill', W3('tally', (hash(i, 2) - 0.5) * 5, 4.4 - a * 4.2, -1.2 + hash(i, 3) * 2.5), i % 3 ? 0.12 : 0.3, { rot: a * 8 + i, col: i % 3 ? ['#ff5a5a', '#ffd43b', '#5ab4ff', '#7aff8a'][i % 4] : '#ffffff' }); }
    },
  };
  // ---- oscar (47.20 - 49.40): the 2004 gala, a wide crane over the stalls: on the giant screen five generic nominees; the fifth
  // is your pirate, waving. The oscar card
  shots.oscar = { set: 'gala', dof: 'auto', hand: 'calm', cap: 0.88,
    cam: cam((c) => { const t = c.t, u = sstep(47.75, 49.4, t), w = sstep(47.2, 47.75, t); return { pos: W3('gala', lerp(0.3, 2.1, u), lerp(5.4 - 0.15 * w, 3.5, u), lerp(9.8 - 0.3 * w, 4.4, u)), look: W3('gala', lerp(0.15, 3.3, u), lerp(3.75, 4.45, u), -8.4), fov: lerp(57, 40, u), roll: 0.01 * u }; }),
    act: (c) => { const t = c.t; GAL.spot.material.uniforms.opacity.value = 0.2 * sstep(47.8, 47.95, t);
      sparkle(c, W3('gala', 0.35, 2.75, -3.2), 47.89, { dur: 0.7, r: 0.6, s: 0.35, add: true }); if (t > 47.86 && t < 48.4) spr('glow', W3('gala', 0.35, 2.6, -3.15), 1.1 * pulse(t, 47.86, 48.4, 0.05), { add: true, col: '#ffe9a0', op: 0.6 }); GAL.d.draw('n' + Math.round(t * 15), nomineeDraw(Math.round(t * 15) / 15)); GAL.heads.forEach((h, i) => { h.position.y += 0.03 * Math.sin(t * 9 + i) * (i % 4 === 0 ? 1 : 0); });
      GAL.beams.forEach((b, i) => { b.rotation.z = 0.08 * Math.sin(t * 0.8 + i); }); galaD2(t); },
  };
  // ---- oscar2 (49.40 - 51.31): a close-up of you in your seat at the gala, in a dinner jacket: behind, on the hall's back screen,
  // your pirate zig-zags across the deck and the stalls laugh; you grin ear to ear and copy the sway with one hand (you don't sway)
  shots.oscar2 = { set: 'gala', dof: 'auto', hand: 'calm', cap: 0.86,
    cam: S.cams('gala', [{ pos: [0.55, 0.95, -1.5], to: [0.42, 0.98, -1.12], look: [0.32, 1.78, 2.0], lookTo: [0.35, 1.8, 2.0], fov: 50, fovTo: 47, ease: 'io' }]),
    act: (c) => { const t = c.t; fx(tux, { gold: GOLD_ALL, grin: sstep(49.5, 49.6, t) }); GAL.stall.intensity = 3;
      guy(tux, t, 'gala', 0.5, 1.45, { y: seatY(tux, 0.5), sit: 1, yaw: PI + 0.15, pose: 'idle', expr: 'happy', mouth: 0.25, at: 'cam', headYaw: 0.3 * sstep(50.15, 50.4, t), headPitch: -0.05, react: [[50.29, 'laugh', { k: 0.8 }]] });
      { const cl = Math.abs(Math.sin((t - 50.25) * 9)), k = sstep(50.15, 50.3, t); if (k > 0) { blendReach(tux, -1, front(tux, 0.5, 0.06 + 0.04 * cl, -0.75), k, {}); blendReach(tux, 1, front(tux, 0.5, -0.06 - 0.04 * cl, -0.75), k, {}); } }
      glint(c, tux, 49.62, { dur: 0.6, s: 1.1 });
      guy(galaW, t, 'gala', -0.5, 1.45, { y: seatY(galaW, 0.5), sit: 1, yaw: PI, pose: 'belly', expr: 'happy', mouth: 0.5 + 0.3 * Math.abs(Math.sin(t * 8)), at: tux, react: [[49.6, 'laugh', { k: 1 }]] });
      GAL.heads.forEach((h, i) => { h.position.y += 0.05 * Math.abs(Math.sin(t * 8 + i * 1.3)); });
      galaD2(t); },
  };
  const galaD2 = (t) => { const q = Math.round(t * 15), tt = q / 15; GAL.d2.draw('w' + q, (c, W, H) => { deckBG(c, W, H, (tt * 0.04) % 1); pirateArt(c, W * (0.5 + 0.12 * Math.sin(tt * 1.7)), H * 1.2, H * 0.44, { walk: 1, step: tt * 6, sway: 0.22 * Math.sin(tt * 2.6), armR: [1.1 + 0.5 * Math.sin(tt * 3.1), 0.7], armL: [0.9 + 0.5 * Math.sin(tt * 3.1 + 1.2), 0.5], grin: 0.7, gold: 5 }); }); };
  // ---- the ride inside: figure helpers. A figure moves in steps (jerky); you move smoothly
  const figure = (ch, t, P, yaw, o = {}) => { guy(ch, t, 'cave', P.x, P.z, { y: P.y, yaw: yaw + (o.jy ? steps(t, 0.35, [-0.25, 0.1, 0.3, -0.05], o.ph || 0) : 0), pose: o.pose || 'idle', expr: o.expr || 'smirk', mouth: o.mouth ?? 0, at: null, look: o.look || [0, 0], life: 0, headYaw: o.hy ?? steps(t, 0.45, [0, 0.35, 0.35, -0.3], o.ph || 0), headPitch: 0 });
    if (o.arm !== false) { const a = ch.arms.find((x) => x.side === 1); a.sh.rotation.z += steps(t, 0.3, [0.2, 0.9, 1.6, 0.9], o.ph || 0); a.el.rotation.x += -0.5; } };
  const boatAt = (z, rock = 0, t = 0) => { CAV.boat.visible = true; CAV.boat.position.set(W3('cave', 0, 0, 0).x + 0.0, 0.05 + 0.03 * Math.sin(t * 2.3), O.cave.z + z); CAV.boat.position.sub(O.cave); CAV.boat.rotation.set(0.01 * Math.sin(t * 1.7), 0, 0.02 * Math.sin(t * 2.1) + rock); };
  // ---- end (51.31 - 54.54): 2006, the ride in works: from a boat gliding in, scaffolds, a work light, the EN OBRAS sign; two
  // workers in helmets hoist a figure of your pirate with a little crane
  shots.end = { set: 'cave', dof: 'auto', hand: 'operator', cap: 0.74,
    cam: cam((c) => { const t = c.t, u = sstep(51.31, 54.54, t); return { pos: W3('cave', lerp(0.05, 0.4, u), lerp(1.75, 1.95, u) + 0.04 * Math.sin(t * 1.9), lerp(-0.35, -1.3, u)), look: W3('cave', lerp(2.85, 2.95, u), lerp(1.85, 2.35, u), lerp(-3.95, -4.1, u)), fov: lerp(54, 50, u), roll: 0.02 * Math.sin(t * 1.5) }; }),
    act: (c) => { const t = c.t; CAV.works.visible = true; CAV.boat.visible = false; CAV.key.position.set(1.2, 3.4, -2.4); CAV.key.intensity = 3;
      const lift = sstep(51.8, 54.2, t), B = V(3.7, 1.0, -3.3), tip = V(2.95, 0, -4.15), arm = Math.atan2(B.x - tip.x, B.z - tip.z);
      CAV.craneArm.rotation.y = arm; const hy = lerp(2.15, 3.05, lift);
      CAV.hook.position.set(tip.x, hy + 0.55, tip.z); lineBetween(CAV.rope, W3('cave', tip.x, 4.0, tip.z), W3('cave', tip.x, hy + 0.6, tip.z)); CAV.rope.position.sub(O.cave);
      figure(botP, t, V(tip.x, hy - 1.55, tip.z), -0.7 + 0.35 * Math.sin(t * 0.9), { pose: 'stiff', expr: 'neutral', arm: false, hy: 0 }); fx(botP, { grin: 0 }); botP.root.rotation.z = 0.06 * Math.sin(t * 2.2);
      CAV.strap.position.set(tip.x, hy - 0.62, tip.z); CAV.strap.rotation.set(PI / 2, 0, 0);
      // one worker at the crane's handle, the other guiding the figure's boots onto the ledge
      guy(wk1, t, 'cave', 3.5, -3.75, { y: 1.0, yaw: yawTo(3.5, -3.75, tip.x, tip.z) + 0.5, pose: 'idle', expr: 'neutral', mouth: 'babble', at: botP, react: [[52.6, 'nod', { k: 0.5 }]] });
      blendReach(wk1, 1, W3('cave', 3.72, 2.0, -3.38), 1, {});
      guy(wk2, t, 'cave', 2.35, -4.95, { y: 1.0, yaw: yawTo(2.35, -4.95, tip.x, tip.z) - 0.5, pose: 'open', expr: lift > 0.9 ? 'happy' : 'shock', mouth: 0.2, at: botP, react: [[53.4, 'nod', { k: 0.6 }]] });
      blendReach(wk2, 1, W3('cave', tip.x - 0.2, hy - 1.25, tip.z - 0.25), 0.9, {}); blendReach(wk2, -1, W3('cave', tip.x - 0.15, hy - 0.95, tip.z - 0.1), 0.7, {}); },
  };
  shots.end2 = { set: 'cave', dof: 'auto', hand: 'calm', cap: 0.74,
    cam: S.cams('cave', [{ pos: [-0.85, 1.95, -2.9], to: [-0.5, 2.0, -3.15], look: [2.8, 2.25, -4.6], lookTo: [2.8, 2.3, -4.6], fov: 52, fovTo: 48, ease: 'io' }]),
    act: (c) => { const t = c.t, on = t > 54.59; CAV.works.visible = true; CAV.boat.visible = false; CAV.key.position.set(0.4, 3.5, -2.6); CAV.key.intensity = 3.5; CAV.warm.position.set(1.5, 2.9, -3.4); CAV.warm.intensity = 0.8;
      CAV.hook.position.set(2.95, 3.7, -4.15); lineBetween(CAV.rope, W3('cave', 2.95, 4.0, -4.15), W3('cave', 2.95, 3.75, -4.15)); CAV.rope.position.sub(O.cave); CAV.strap.position.set(0, -50, 0);
      const P = CAV.ledges.P; fx(botP, { grin: t > 56.0 ? 1 : 0 });
      if (on) figure(botP, t, P, -PI / 2, { expr: 'smirk', ph: 0.2 }); else { figure(botP, t, P, -PI / 2, { pose: 'stiff', expr: 'tired', arm: false, hy: 0 }); }
      if (pulse(t, 54.56, 54.95, 0.04) > 0) for (let i = 0; i < 3; i++) spr('zzt', headW(botP).add(V(-0.3, 0.2 + i * 0.12, (i - 1) * 0.4)), 0.22, { top: true, rot: i });
      glint(c, botP, 56.09, { dur: 0.55 });
      const up = sstep(55.95, 56.15, t);
      guy(wk1, t, 'cave', 3.05, -5.3, { y: 1.0, yaw: yawTo(3.05, -5.3, -0.6, -3.0), pose: 'idle', expr: up > 0.5 ? 'happy' : 'neutral', mouth: 0, at: up > 0.3 ? 'cam' : botP, react: [[55.0, 'flinch', { k: 0.5 }]] });
      if (up > 0) { blendReach(wk1, -1, front(wk1, 0.45, 0.3, -0.15), up, {}); thumbUp(wk1, -1, up); } },
  };
  // the two figures of your pirate on the right bank in 2017 (one of them is you, standing stiff): end3, end4, end5
  const FIG = { bot: V(2.85, 1.0, -4.45), you: V(2.75, 1.0, -3.2) };
  // 2017 (56.43 - 59.19): A (- 57.75) from the bank, by the figures: the boat of visitors comes down the canal, the family
  // raise their phones at the figures (a flash); B (57.75 -) the visitors' view, low over the water: the two figures of your
  // pirate, big, in the lantern light (one of them is you, standing stiff), lit by the flashes
  const E3B = 57.75;
  shots.end3 = { set: 'cave', dof: 'auto', hand: 'calm', get cap() { return NOW < E3B ? 0.86 : 0.88; },
    cam: cam((c) => { const t = c.t;
      if (t < E3B) { const u = sstep(56.43, E3B, t); return { pos: W3('cave', lerp(1.6, 1.5, u), lerp(1.6, 1.62, u), lerp(-2.7, -2.4, u)), look: W3('cave', lerp(0.0, -0.05, u), lerp(1.5, 1.45, u), lerp(2.3, 1.9, u)), fov: lerp(44, 40, u), roll: 0.012 }; }
      const u = sstep(E3B, 59.19, t); return { pos: W3('cave', lerp(0.05, 0.3, u), lerp(1.3, 1.36, u), lerp(-0.9, -1.15, u)), look: W3('cave', 2.8, lerp(1.95, 2.05, u), -3.85), fov: lerp(50, 47, u), roll: -0.01 }; }, [E3B]),
    act: (c) => { const t = c.t, zb = t < E3B ? lerp(3.0, 2.35, sstep(56.2, E3B, t)) : lerp(2.2, 1.6, sstep(E3B, 59.4, t)); CAV.works.visible = false; boatAt(zb, 0, t);
      if (t < E3B) CAV.key.position.set(2.3, 2.8, 0.2); else CAV.key.position.set(1.0, 3.2, -1.7); CAV.key.intensity = t < E3B ? 4 : 3; CAV.warm.position.set(1.4, 2.4, zb - 1.8); CAV.warm.intensity = 1.2;
      const seat = (ch, x, dz, o = {}) => guy(ch, t, 'cave', x, zb + dz, { y: 0.55 + seatY(ch, 0.12), sit: 1, yaw: o.yaw ?? PI, pose: o.pose || 'idle', expr: o.expr || 'happy', mouth: o.mouth ?? 0.3, at: o.at ?? botP, react: o.react });
      seat(girl, 0.35, -0.95, { mouth: 0.5, yaw: PI - 0.25 }); seat(mom, -0.35, -0.95, { mouth: 0.4, yaw: PI - 0.3 });
      seat(teen, 0.35, 0.05, { yaw: PI - 0.25, expr: 'neutral', mouth: 0, at: pir }); seat(dad, -0.35, 0.05, { yaw: PI - 0.3, at: pir, react: [[57.05, 'point', { k: 1 }]] });
      // the phones held up high towards the figures: the screen to the holder, the flash on the back (towards the figures)
      for (const [ch, side, ph, tt] of [[mom, 1, phone1, 57.47], [teen, -1, phone2, 57.95], [girl, -1, phone3, 58.95]]) {
        blendReach(ch, side, front(ch, 0.4, side * -0.4, 0.5), 1, {}); inHand(ch, side, ph, {}); ph.lookAt(headW(ch).add(V(0, 0.05, 0))); ph.rotateY(PI); ph.scale.multiplyScalar(1.6);
        const f = pulse(t, tt, tt + 0.16, 0.02); if (f > 0) { if (t < E3B) spr('flashS', ph.localToWorld(V(0, 0.04, -0.04)), 0.45 * f, { add: true, top: true });
          CAV.key.intensity += 2.5 * f; } }
      // your figure and you (stiff, as a figure: the same jerky steps; one smooth glance gives you away at 58.75)
      figure(botP, t, FIG.bot, -PI / 2 + 0.35, { ph: 0.1, jy: true }); fx(botP, { grin: 0.4 });
      figure(pir, t, FIG.you, -PI / 2 + 0.3, { ph: 0.37, jy: true, look: t > 58.7 && t < 59.1 ? [-0.7, 0.1] : [0, 0] }); pirDef(t, { grin: 0.4, sway: 0 });
      figure(bot2, t, V(-2.9, 1.0, -1.5), PI / 2 - 0.2, { ph: 0.2, jy: true }); figure(bot3, t, V(-2.9, 1.0, 1.0), PI / 2 + 0.2, { ph: 0.5, jy: true }); fx(bot2, { grin: 0 }); fx(bot3, { grin: 0 }); },
  };


  // end4: A (59.19 - 60.9) a slow push towards one pirate on the bank: a smooth, natural sway, a wink at the girl in the
  // boat, a laugh he can't hold; B (60.9 - 61.83) the boat from his side: open mouths
  const E4B = 60.9;
  shots.end4 = { set: 'cave', dof: 'auto', hand: 'calm', cap: 0.74,
    cam: cam((c) => { const t = c.t;
      if (t < E4B) { const u = sstep(59.19, E4B, t); return { pos: W3('cave', lerp(-1.45, -1.05, u), lerp(1.75, 1.8, u), lerp(-4.1, -3.85, u)), look: W3('cave', 2.8, lerp(2.3, 2.36, u), lerp(-3.85, -3.78, u)), fov: lerp(54, 52, u), roll: 0 }; }
      const u = sstep(E4B, 61.83, t); return { pos: W3('cave', 2.55, 2.15, lerp(-5.45, -5.3, u)), look: W3('cave', 0.0, 1.35, -1.45), fov: 46, roll: 0.01 }; }, [E4B]),
    act: (c) => { const t = c.t, wink = pulse(t, 60.25, 60.5, 0.04), laugh = sstep(60.45, 60.6, t); CAV.works.visible = false; boatAt(-1.65, 0, t);
      CAV.key.position.set(t < E4B ? -0.4 : 1.2, 3.6, t < E4B ? -4.6 : -2.6); CAV.key.intensity = 4; CAV.warm.position.set(t < E4B ? 1.0 : 1.0, 2.9, t < E4B ? -3.9 : -1.6); CAV.warm.intensity = 0.7;
      pirDef(t, { grin: wink > 0.3 ? 0.6 : laugh > 0.5 ? 1 : 0.15, wink: wink > 0.5 ? 1 : 0 });
      guy(pir, t, 'cave', FIG.you.x, FIG.you.z, { y: 1.0, yaw: -PI / 2 + 0.2 + 0.2 * Math.sin(t * 1.3), pose: laugh > 0.5 ? 'belly' : 'hips', expr: laugh > 0.5 ? 'happy' : 'smirk', mouth: laugh > 0.5 ? 0.5 + 0.3 * Math.abs(Math.sin(t * 10)) : 0.1, at: girl, headFollow: 0.35, react: [[60.47, 'laugh', { k: 1 }]] });
      sway(pir, t, 0.45);
      if (laugh > 0 && t < E4B) spr('ha', headW(pir).add(V(-0.5, 0.42, -0.05)), 0.32 * laugh * (1 + 0.1 * Math.sin(t * 16)), { top: true });
      figure(botP, t, FIG.bot, -PI / 2 + 0.2, { ph: 0.4, jy: true }); fx(botP, { grin: 0.4 });
      const shock = sstep(61.25, 61.4, t), seat = (ch, x, z, o = {}) => guy(ch, t, 'cave', x, z, { y: 0.55 + seatY(ch, 0.12), sit: 1, yaw: o.yaw ?? PI / 2 + 0.3, pose: o.pose || 'idle', expr: shock > 0.5 ? 'shock' : o.expr || 'happy', mouth: shock > 0.5 ? 0.55 : 0.2, at: pir, react: o.react });
      seat(girl, 0.4, -2.15, { yaw: PI / 2 + 0.5, react: [[61.3, 'take', { k: 0.8 }]] }); seat(mom, -0.35, -2.15, { yaw: PI / 2 + 0.6, react: [[61.35, 'take', { k: 0.8 }]] });
      seat(dad, 0.4, -1.15, { yaw: PI / 2 + 0.8, react: [[61.33, 'take', { k: 0.8 }]] }); seat(teen, -0.35, -1.15, { yaw: PI / 2 + 0.8 });
      if (t > E4B) { handsToFace(mom, shock); spr('oh', W3('cave', 0.0, 2.45, -1.7), 0.4 * popK(t, 61.37, 0.2), { top: true }); } },
  };
  // end5 (61.83 - 65.11): «¡eres tú, en persona!»: you turn to us on the bank, the same low angle, the same grin, the same
  // wave and glint as the very first frame (the loop)
  const E5 = { x: FIG.you.x, z: FIG.you.z }, E5C = [0.1, 1.3, -2.45];
  shots.end5 = { set: 'cave', dof: 'auto', hand: 0.006, cap: 0.72,
    cam: S.cams('cave', [{ pos: [-1.1, 1.22, -1.5], to: E5C, look: [2.75, 2.5, -3.2], lookTo: [2.75, 2.42, -3.2], fov: 42, fovTo: 36, ease: 'out' }]),
    act: (c) => { const t = c.t, turn = sstep(61.9, 62.3, t), wk = pulse(t, 64.18, 64.5, 0.04); CAV.works.visible = false; CAV.boat.visible = false; pirDef(t, { grin: turn > 0.5 ? 1 : 0.3, wink: wk > 0.5 ? 1 : 0 });
      CAV.key.position.set(0.9, 3.6, -2.2); CAV.key.intensity = 4; CAV.warm.position.set(1.2, 2.6, -2.7); CAV.warm.intensity = 0.6;
      const yc = Math.atan2(E5C[0] - E5.x, E5C[2] - E5.z) - 0.1;
      guy(pir, t, 'cave', E5.x, E5.z, { y: 1.0, yaw: lerp(yc + 0.9, yc, turn), pose: 'hips', expr: 'smirk', at: turn > 0.5 ? 'cam' : null, look: [0.5, 0], mouth: 0.15, react: [[62.6, 'nod', { k: 0.6 }]] });
      sway(pir, t, 0.6); waveArm(pir, 1, t, sstep(62.5, 62.85, t), 1.2);
      glint(c, pir, 62.3, { dur: 0.45, s: 0.8 }); glint(c, pir, 63.66, { dur: 0.7, s: 1.25 }); },
  };


//@@SHOTS@@

  // ================================================================ sets: the light of each place
  const sets = {
    bay: { group: G.bay, env: RIG.day({ az: 40, el: 55, fog: ['#cdeef4', 60, 420], bg: '#bfe6f2', exposure: 1.08, sat: 1.16, warm: 0.45, sky: { top: '#2a78d4', mid: '#82c8f0', hor: '#dcf4f4' }, shadowSize: 14 }) },
    bayB: { group: G.bay, env: RIG.day({ az: -30, el: 38, fog: ['#cdeef4', 60, 420], bg: '#bfe6f2', exposure: 1.1, sat: 1.18, warm: 0.5, rim: ['#fff2d8', 1.6, 'cam', 1], sky: { top: '#2a78d4', mid: '#82c8f0', hor: '#dcf4f4' }, shadowSize: 20 }) },
    trailer: { group: G.trailer, env: RIG.interior({ practical: '#fff2dc', window: true, fog: ['#3a3026', 8, 26], bg: '#2a2218', exposure: 1.12, hemi: ['#fff4e4', '#6a5a44', 0.74], sun: ['#fff0d8', 2.1, RIG.dir(-30, 50)], fill: ['#ffe8c8', 0.5, 'cam', -1], rim: ['#e8f4ff', 1.0, 'cam', 1], warm: 0.5, sat: 1.08, shadowSize: 6 }) },
    proj: { group: G.proj, env: RIG.screenGlow({ color: '#d8e8ff', side: 1, hemi: ['#5a5a7a', '#140e14', 0.42], exposure: 1.18, fog: ['#141018', 8, 40], bg: '#141018' }) },
    office: { group: G.office, env: RIG.interior({ az: 160, el: 30, practical: '#fff0dc', fog: ['#e8e0d0', 8, 40], bg: '#c8d8e8', exposure: 1.1, hemi: ['#fff8ec', '#6a5a4a', 0.72], fill: ['#ffe8d0', 0.45, 'cam', -1], rim: ['#fff4e0', 1.1, 'cam', 1], shadowSize: 8 }) },
    dent: { group: G.dent, env: RIG.interior({ az: -100, el: 35, practical: '#f4fbff', fog: ['#dceae6', 8, 40], bg: '#cfe8e0', exposure: 1.1, hemi: ['#f4fff8', '#6a7a74', 0.8], fill: ['#f0f8ff', 0.5, 'cam', -1], rim: ['#ffffff', 1.0, 'cam', 1], warm: 0.1, shadowSize: 6 }) },
    corr: { group: G.corr, env: RIG.interior({ az: 30, el: 70, practical: '#fff4e0', fog: ['#e8e0d0', 10, 50], bg: '#d8d0c0', exposure: 1.08, hemi: ['#fff8ec', '#6a5a4a', 0.8], fill: ['#fff0dc', 0.45, 'cam', -1], rim: ['#fff4e0', 0.9, 'cam', 1], shadowSize: 10 }) },
    park: { group: G.park, env: RIG.day({ az: 150, el: 48, fog: ['#dcecf4', 40, 260], bg: '#bfe2f2', exposure: 1.06, sat: 1.15, shadowSize: 24, sky: { top: '#3a88d8', mid: '#9ad0f0', hor: '#f0f4ec' } }) },
    cine: { group: G.cine, env: RIG.screenGlow({ color: '#cfe4ff', side: -1, hemi: ['#6a6a9a', '#1a1420', 0.95], exposure: 1.8, fog: ['#141020', 8, 40], bg: '#141020' }) },
    tally: { group: G.tally, env: RIG.interior({ az: 10, el: 40, practical: '#ffd8a0', fog: ['#2a1a14', 8, 40], bg: '#2a1a14', exposure: 1.12, hemi: ['#ffe8d0', '#3a2018', 0.6], fill: ['#ffd8a0', 0.5, 'cam', -1], rim: ['#ffe8c0', 1.1, 'cam', 1], bloom: 0.8, bloomThreshold: 0.9, shadowSize: 10 }) },
    gala: { group: G.gala, env: RIG.night({ practical: '#ffd890', moon: false, fog: ['#100c22', 10, 70], bg: '#100c22', exposure: 1.8, hemi: ['#7a7ab8', '#1a1428', 1.0], fill: ['#ffd890', 0.8, 'cam', -1], rim: ['#c8d8ff', 1.3, 'cam', 1], bloom: 0.8 }) },
    cave: { group: G.cave, env: RIG.night({ practical: '#ffb060', moon: false, az: 60, el: 50, fog: ['#120c1a', 6, 40], bg: '#0e0a14', exposure: 1.95, hemi: ['#7a6a9a', '#2a1a18', 1.0], fill: ['#ffb070', 0.95, 'cam', -1], rim: ['#9ad8e8', 1.3, 'cam', 1], bloom: 0.75, bloomThreshold: 1.5 }) },
//@@ENVS@@
  };

  // «who is who»: small labels that slide in from the left at the first appearance (DOM, in the cards layer)
  const TAGS = [{ html: 'EL GRAN JEFE DE DISNEY', t0: 15.97, t1: 17.0, style: 'left:52px; top:84px' },
    { html: 'KEITH RICHARDS · <em>ROLLING STONES</em>', t0: 29.83, t1: 31.75, style: 'left:52px; top:84px' },
    { html: '2006 · <em>EN OBRAS</em>', t0: 52.58, t1: 54.4, style: 'left:52px; top:84px' }, { html: '2017', t0: 56.63, t1: 58.9, style: 'left:52px; top:84px' }];
  const tagsAt = (t) => { if (typeof document === 'undefined') return; const L = document.getElementById('scards'); if (!L) return;
    for (const g of TAGS) { if (!g.el) { g.pos = document.createElement('div'); g.pos.className = 'sc-pos'; g.pos.style.cssText = g.style; g.el = document.createElement('div'); g.el.className = 'sc tag'; g.el.innerHTML = g.html; g.pos.appendChild(g.el); L.appendChild(g.pos); }
      const s0 = t - g.t0, out = t - g.t1; if (s0 < 0 || out > 0.2) { g.pos.style.display = 'none'; continue; }
      g.pos.style.display = ''; const k = Math.min(1, s0 / 0.3), b = 1 + 2.9 * Math.pow(k - 1, 3) + 1.9 * Math.pow(k - 1, 2); let op = Math.min(1, s0 / 0.07), tf = `translateX(${((1 - b) * -900).toFixed(1)}px)`;
      if (out > 0) { const u = out / 0.2; op *= 1 - u; tf += ` translateY(${(-40 * u * u).toFixed(1)}px)`; } g.el.style.transform = tf; g.el.style.opacity = op.toFixed(3); } };
  // ================================================================ frame(t): everything a shot changes is reset here; after(): faces
  const frame = (t) => {
    NOW = t; nSpr = 0; for (const s of sprites) s.visible = false; tagsAt(t); CAV.warm.intensity = 0;
    for (const p of props) { p.visible = false; p.position.set(0, -50, 0); p.rotation.set(0, 0, 0); p.scale.setScalar(p.userData.s0 || 1); }
    thumbReset();
    for (const ch of ALL) { ch.root.scale.setScalar(ch.root.userData.s0); ch.root.rotation.set(0, 0, 0); for (const a of ch.arms) { a.finger.visible = false; a.finger.scale.setScalar(1); } ch.head.visible = true; }
    fx(pir, { gold: GOLD_ALL, liner: [1, 1], grin: 0, wink: 0, sweat: 0 }); fx(botP, { gold: GOLD_ALL, liner: [1, 1], grin: 0, wink: 0, sweat: 0 });
    for (const ch of [act, twin]) fx(ch, { gold: [], liner: [0, 0], grin: 0, wink: 0, sweat: 0 }); fx(tux, { gold: [], liner: [0, 0], grin: 0, wink: 0, sweat: 0 });
    for (const ch of [boss, exA, exB, exC, exD, asst, sound, camop, dentist, kid, fanW, fanM, galaW, wk1, wk2, dad, girl, mom, teen, bot2, bot3]) fx(ch, { grin: 0, wink: 0, sweat: 0 });
    feather(PIR, t, 0); feather(BOT, t, 0, 0); PIR.hat.visible = true; BOT.hat.visible = true;
    BAY.ship.position.set(0, 0, 0); BAY.ship.rotation.set(0, 0, 0); BAY.gear.visible = true; BAY.cart.visible = true; BAY.P.capstan.position.set(-2.6, 1.5, 0); BAY.launch.visible = false; PRJ.beam.material.uniforms.opacity.value = 0.2;
    BAY.seaT.offset.set(t * 0.004, t * 0.011);
    tvAt(t, 'off');
    if (exA.p.glasses !== EXA_G) { exA.p.glasses = EXA_G; exA._fk2 = exA._fk = null; }
    OFF.chair.visible = true; OFF.hull.position.y = 0.12; OFF.hull.rotation.set(0, 0, 0);
    for (const st of COR.stamps) { st.visible = true; st.scale.setScalar(1); }
    CAV.works.visible = true; CAV.boat.visible = false; CAV.waterT.offset.y = -t * 0.08; CAV.strap.position.set(0, -50, 0); CAV.key.intensity = 0;
    for (const b of TAL.bulbs) b.material.color.set('#ffe9a0'); GAL.spot.material.uniforms.opacity.value = 0; GAL.stall.intensity = 0;
    { const H0 = GAL.heads; for (let i = 0; i < H0.length; i++) H0[i].position.y = H0[i].userData.y0 ?? (H0[i].userData.y0 = H0[i].position.y); }
//@@FRAME@@
  };
  const after = (t) => { for (const ch of ALL) if (ch._xDrawn !== ch.xKey()) { ch._fk2 = null; ch._fk = null; } };

  const dbg = { pir, act, tux, boss, BAY, W3, shots };
  return { dbg, sets, shots, cards: CARDS, css: CSS, cine: { whip: 'yaw', sway: 'shot', snapShadows: true, dof: 'auto' }, frame, after };
}
