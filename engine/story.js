import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { Timeline, smooth, lerp, clamp } from './timeline.js';
import { Overlay } from './overlay.js';
import { Cards } from './cards.js';

// Story mode: a narrated explainer told across several sets. The story module
// (engine/stories/<name>.js, picked with "@story: <name>") builds the sets and defines
// shots; the script cuts between them with {cam:shot} ({cam:shot!} = whip pan).
//
// story module: export async function build(ctx) -> {
//   sets:  { name: { group?, env: { fog, hemi, sun, fill, rim, exposure, sat, warm, vig, bloom, shadow }, apply?() } },
//   shots: { name: { set (a name, or (c) => name to change set inside a shot), cam: { pos, to, look, lookTo, fov, fovTo, ease } | (c) => ({ pos, look, fov, roll }),
//                    act?(c), focus?, dof?, hand?, cap?, shadow?: { at: [x, z], size } } },
//   cards: { key: card definition (see cards.js) }, css?: string, frame?(t) }
// act(c) gets c = { t, s, u, dur, since(cue), cue(cue) } and may set c.shake, c.flash, c.chroma, c.focus, c.blur.

const qs = new URLSearchParams(location.search);
const BUILD = qs.get('build') || 'build/emus';
const QUALITY = parseFloat(qs.get('q') || '0.6667');
const W = 1080, H = 1920;
const V3 = (a) => (a.isVector3 ? a.clone() : new THREE.Vector3(...a));

const raw = await fetch(`/${BUILD}/timeline.json`).then((r) => r.json());
const tl = new Timeline(raw);

// ---------- renderer ----------
const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(QUALITY);
renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
scene.fog = new THREE.Fog('#e8cfae', 60, 420);
scene.background = new THREE.Color('#9ec3e6');
const camera = new THREE.PerspectiveCamera(40, W / H, 0.1, 1500);

const hemi = new THREE.HemisphereLight('#d6e4ff', '#7a5a3a', 1.0); scene.add(hemi);
const sun = new THREE.DirectionalLight('#ffd7a0', 3.0);
sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.near = 1; sun.shadow.camera.far = 160;
sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03;
scene.add(sun); scene.add(sun.target);
const fill = new THREE.DirectionalLight('#ffe8cf', 1.1); scene.add(fill); scene.add(fill.target);
const rim = new THREE.DirectionalLight('#ffd2a0', 0.7); scene.add(rim); scene.add(rim.target);

// ---------- post ----------
const rt = new THREE.WebGLRenderTarget(W * QUALITY, H * QUALITY, { type: THREE.HalfFloatType, samples: 4 });
const composer = new EffectComposer(renderer, rt);
composer.setPixelRatio(QUALITY); composer.setSize(W, H);
composer.addPass(new RenderPass(scene, camera));
const bokeh = new BokehPass(scene, camera, { focus: 6, aperture: 0.0008, maxblur: 0.008 });
if (qs.get('dof') !== '0') composer.addPass(bokeh);
const bloom = new UnrealBloomPass(new THREE.Vector2(W * QUALITY / 2, H * QUALITY / 2), 0.3, 0.5, 1.6);
if (qs.get('bloom') !== '0') composer.addPass(bloom);
composer.addPass(new OutputPass());
const grade = new ShaderPass({
  uniforms: { tDiffuse: { value: null }, uTime: { value: 0 }, uChroma: { value: 0 }, uBlur: { value: 0 }, uSat: { value: 1.1 }, uVig: { value: 0.3 },
    uGrain: { value: 0.025 }, uDesat: { value: 0 }, uWarm: { value: 1 }, uTint: { value: new THREE.Color(1, 1, 1) } },
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `
    uniform sampler2D tDiffuse; uniform float uTime, uChroma, uBlur, uSat, uVig, uGrain, uDesat, uWarm; uniform vec3 uTint; varying vec2 vUv;
    float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)) + uTime*13.37)*43758.5453); }
    vec3 tap(vec2 uv, vec2 d){ return vec3(texture2D(tDiffuse, uv + d*uChroma).r, texture2D(tDiffuse, uv).g, texture2D(tDiffuse, uv - d*uChroma).b); }
    void main(){
      vec2 d = vUv - 0.5; vec3 c;
      if (uBlur > 0.0005) { c = vec3(0.0); for (int i = 0; i < 14; i++) { float f = float(i) / 13.0 - 0.5; c += tap(vUv + vec2(f * uBlur, 0.0), d); } c /= 14.0; }
      else c = tap(vUv, d);
      float l = dot(c, vec3(0.299,0.587,0.114));
      c = mix(vec3(l), c, uSat); c = mix(c, vec3(l), uDesat);
      c *= vec3(1.0 + uWarm*0.035, 1.0, 1.0 - uWarm*0.05) * uTint;
      c = (c - 0.5)*1.05 + 0.5;
      float v = smoothstep(0.95, 0.25, length(d*vec2(1.0, 1.15)));
      c *= mix(1.0 - uVig, 1.0, v);
      c += (hash(floor(vUv*vec2(720.,1280.)))-0.5)*uGrain;
      gl_FragColor = vec4(c, 1.0);
    }`,
});
composer.addPass(grade);

// ---------- story ----------
const ctx = { THREE, scene, camera, renderer, tl, W, H, lights: { hemi, sun, fill, rim }, actors: new Set() };
ctx.actor = (o) => { ctx.actors.add(o); o.visible = false; return o; };
ctx.show = (o) => { o.visible = true; return o; };
const mod = await import(`./stories/${tl.settings.story}.js`);
const story = await mod.build(ctx);

const ov = document.getElementById('ov');
const overlay = new Overlay(ov, tl);
const cards = new Cards(ov, tl, story.cards || {}, story.css || '');

// shot segments: the first one starts at 0
const camCues = tl.cues.filter((c) => c.name === 'cam');
const segs = camCues.map((c, i) => {
  const whip = String(c.arg).endsWith('!');
  const name = String(c.arg).replace('!', '');
  if (!story.shots[name]) console.warn('story: unknown shot', name);
  return { t0: i === 0 ? 0 : c.t, t1: camCues[i + 1] ? camCues[i + 1].t : tl.duration, name, whip, dir: i % 2 ? 1 : -1, def: story.shots[name] || {} };
});
const segAt = (t) => { let s = segs[0]; for (const x of segs) if (x.t0 <= t) s = x; return s; };

function whipAt(t) {
  let yaw = 0;
  for (const c of segs) {
    if (!c.whip || c.t0 < 0.3) continue;
    const before = c.t0 - t, after = t - c.t0;
    if (before > 0 && before < 0.12) { const k = 1 - before / 0.12; yaw += c.dir * 0.5 * k * k; }
    if (after >= 0 && after < 0.18) { const k = 1 - after / 0.18; yaw -= c.dir * 0.5 * k * k * k; }
  }
  return { yaw, blur: Math.min(1, Math.abs(yaw) / 0.5) * 0.07 };
}

const EASE = {
  linear: (x) => x, io: (x) => 0.5 - 0.5 * Math.cos(Math.PI * x), out: (x) => 1 - Math.pow(1 - x, 3),
  in: (x) => x * x * x, smooth,
};
const hn = (t, s) => Math.sin(t * 1.3 + s) * 0.6 + Math.sin(t * 2.9 + s * 2.1) * 0.3 + Math.sin(t * 6.1 + s * 0.7) * 0.1;

function evalCam(def, c) {
  const cam = def.cam || { pos: [0, 2, 8], look: [0, 1, 0] };
  if (typeof cam === 'function') {
    const r = cam(c);
    return { pos: V3(r.pos), look: V3(r.look), fov: r.fov ?? 40, roll: r.roll || 0 };
  }
  const k = (EASE[cam.ease || 'io'])(clamp(c.u, 0, 1));
  const pos = V3(cam.pos).lerp(V3(cam.to || cam.pos), k);
  const look = V3(cam.look).lerp(V3(cam.lookTo || cam.look), k);
  return { pos, look, fov: lerp(cam.fov ?? 40, cam.fovTo ?? cam.fov ?? 40, k), roll: cam.roll || 0 };
}

let curSet = null;
function applySet(name) {
  if (name === curSet) return;
  curSet = name;
  const set = story.sets[name] || {};
  for (const s of Object.values(story.sets)) if (s.group) s.group.visible = false;
  if (set.group) set.group.visible = true;
  const e = set.env || {};
  const [fc, fn, ff] = e.fog || ['#e8cfae', 60, 420];
  scene.fog.color.set(fc); scene.fog.near = fn; scene.fog.far = ff;
  scene.background.set(e.bg || fc);
  const [hs, hg, hi] = e.hemi || ['#d6e4ff', '#7a5a3a', 1.0];
  hemi.color.set(hs); hemi.groundColor.set(hg); hemi.intensity = hi;
  const [sc, si, sd] = e.sun || ['#ffd7a0', 3.0, [20, 26, -30]];
  sun.color.set(sc); sun.intensity = si; sun.userData.dir = new THREE.Vector3(...sd).normalize();
  sun.castShadow = si > 0.05 && e.shadows !== false;
  const [fcol, fi, fd] = e.fill || ['#ffe8cf', 1.1, [4, 8, 20]];
  fill.color.set(fcol); fill.intensity = fi; fill.userData.dir = new THREE.Vector3(...fd).normalize();
  const [rcol, ri, rd] = e.rim || ['#ffd2a0', 0.7, [-20, 12, -24]];
  rim.color.set(rcol); rim.intensity = ri; rim.userData.dir = new THREE.Vector3(...rd).normalize();
  renderer.toneMappingExposure = e.exposure ?? 1.05;
  grade.uniforms.uSat.value = e.sat ?? 1.1;
  grade.uniforms.uWarm.value = e.warm ?? 1;
  grade.uniforms.uVig.value = e.vig ?? 0.3;
  grade.uniforms.uTint.value.set(e.tint || '#ffffff');
  bloom.strength = e.bloom ?? 0.3;
  if (set.apply) set.apply();
}

const firstCue = (name, a, b) => tl.cues.find((x) => x.name === name && x.t >= a - 1e-6 && x.t < b);

function renderAt(t) {
  const seg = segAt(t);
  const def = seg.def;
  const dur = Math.max(0.5, seg.t1 - seg.t0);
  const c = {
    t, s: t - seg.t0, u: (t - seg.t0) / dur, dur, shot: seg.name,
    cue: (n) => { const x = firstCue(n, seg.t0, seg.t1); return x ? x.t : null; },
    since: (n) => { const x = firstCue(n, seg.t0, seg.t1); return x && t >= x.t ? t - x.t : -1; },
    shake: 0, flash: 0, chroma: 0, blur: 0, focus: null, fade: 0,
  };
  applySet(typeof def.set === 'function' ? def.set(c) : def.set);
  for (const a of ctx.actors) a.visible = false;
  if (story.frame) story.frame(t, c);
  if (def.act) def.act(c);
  if (story.after) story.after(t, c);

  // camera
  const cam = evalCam(def, c);
  const hand = (def.hand ?? 0.012) + c.shake;
  cam.pos.x += hn(t, 1) * hand; cam.pos.y += hn(t, 2) * hand;
  cam.look.x += hn(t, 3) * hand * 0.6; cam.look.y += hn(t, 4) * hand * 0.6;
  camera.position.copy(cam.pos); camera.lookAt(cam.look);
  const w = whipAt(t);
  camera.rotateZ(cam.roll + hn(t, 5) * hand * 0.3); camera.rotateY(w.yaw);
  camera.fov = cam.fov; camera.updateProjectionMatrix();

  // lights follow the shot
  const at = def.shadow?.at ? new THREE.Vector3(def.shadow.at[0], 0, def.shadow.at[1]) : cam.look.clone().setY(0);
  const size = def.shadow?.size ?? 18;
  const sc = sun.shadow.camera;
  if (sc.right !== size) { sc.left = -size; sc.right = size; sc.top = size; sc.bottom = -size; sc.updateProjectionMatrix(); }
  for (const L of [sun, fill, rim]) { const d = L.userData.dir || new THREE.Vector3(0, 1, 0); L.position.copy(at).addScaledVector(d, 60); L.target.position.copy(at); L.target.updateMatrixWorld(); }

  // post
  const focus = c.focus || (def.focus ? V3(typeof def.focus === 'function' ? def.focus(c) : def.focus) : cam.look);
  bokeh.uniforms.focus.value = camera.position.distanceTo(focus);
  bokeh.uniforms.aperture.value = def.dof ?? 0.0008;
  let flash = c.flash;
  for (const f of tl.flashes) if (t > f) flash += Math.min(1, (t - f) * 20) * Math.exp(-(t - f) * 3.2);
  grade.uniforms.uChroma.value = c.chroma + w.blur * 0.05;
  grade.uniforms.uBlur.value = w.blur + c.blur;
  grade.uniforms.uTime.value = t;
  grade.uniforms.uDesat.value = def.desat || 0;
  composer.render();

  // overlays
  let fade = smooth((t - (tl.duration - 0.45)) / 0.45);
  for (const d of tl.cues) if (d.name === 'dip') { const x = Math.abs(t - d.t); fade = Math.max(fade, 1 - smooth((x - 0.08) / 0.3)); }
  fade = Math.max(fade, c.fade);
  overlay.update(t, { simT: t, debug: 0, flash: Math.min(1, flash), crateScreen: null, fade, capY: def.cap ?? 0.7 });
  cards.update(t);
  return true;
}

window.renderAt = renderAt;
window.collectEvents = () => [];
window.dbg = { scene, camera, tl, story, ctx };
window.timeline = { duration: tl.duration, fps: 30 };

if (qs.get('play') === '1') {
  const stage = document.getElementById('stage');
  const fit = () => { const s = Math.min(innerWidth / W, innerHeight / H); stage.style.transform = `scale(${s})`; };
  fit(); addEventListener('resize', fit);
  const audio = new Audio(`/${BUILD}/${qs.get('audio') || 'final_audio.wav'}`);
  let t0 = null;
  addEventListener('click', () => { audio.currentTime = 0; audio.play(); t0 = performance.now(); });
  const loop = () => { renderAt(t0 == null ? 0 : Math.min((performance.now() - t0) / 1000, tl.duration)); requestAnimationFrame(loop); };
  loop();
} else renderAt(0);
window.ready = true;
