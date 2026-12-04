import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { Timeline, smooth, lerp, clamp } from './timeline.js';
import { Character } from './character.js';
import { buildWorld } from './world.js';
import { Sim } from './sim.js';
import { Overlay } from './overlay.js';

const qs = new URLSearchParams(location.search);
const BUILD = qs.get('build') || 'build/demo';
const QUALITY = parseFloat(qs.get('q') || '0.6667'); // WebGL resolution relative to 1080x1920
const DOF = qs.get('dof') !== '0';
const W = 1080, H = 1920;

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
const FOG_DAY = new THREE.Color('#efd9bd'), FOG_DEBUG = new THREE.Color('#9e9e9e');
scene.fog = new THREE.Fog(FOG_DAY.clone(), 28, 170);
scene.background = new THREE.Color('#9e9e9e');

const camera = new THREE.PerspectiveCamera(52, W / H, 0.1, 900);

// ---------- light ----------
const hemi = new THREE.HemisphereLight('#d6e4ff', '#7a5a3a', 1.05); scene.add(hemi);
// low golden sun behind the action (long shadows towards camera) + soft front fill for faces
const sun = new THREE.DirectionalLight('#ffc98a', 3.0);
const SUN_OFF = new THREE.Vector3(10, 11, -15);
sun.position.copy(SUN_OFF);
const fill = new THREE.DirectionalLight('#ffe8cf', 1.25); fill.position.set(2, 4, 10); scene.add(fill);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -16; sun.shadow.camera.right = 16; sun.shadow.camera.top = 16; sun.shadow.camera.bottom = -16;
sun.shadow.camera.near = 1; sun.shadow.camera.far = 70;
sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03;
scene.add(sun); scene.add(sun.target);
const rim = new THREE.DirectionalLight('#ffd2a0', 0.8); rim.position.set(-10, 6, -12); scene.add(rim);

// ---------- world + characters ----------
const world = buildWorld(scene, { seed: 7 });
const hero = new Character({ palette: 'hero', seed: 1 });
scene.add(hero.root);
const sim = new Sim(world.bodies, tl, { aimAt: tl.simTime(tl.firstFreeze + 0.25) });

// ---------- post ----------
const rt = new THREE.WebGLRenderTarget(W * QUALITY, H * QUALITY, { type: THREE.HalfFloatType, samples: 4 });
const composer = new EffectComposer(renderer, rt);
composer.setPixelRatio(QUALITY);
composer.setSize(W, H);
composer.addPass(new RenderPass(scene, camera));
const bokeh = new BokehPass(scene, camera, { focus: 2.5, aperture: 0.0011, maxblur: 0.0075 });
if (DOF) composer.addPass(bokeh);
const bloom = new UnrealBloomPass(new THREE.Vector2(W * QUALITY / 2, H * QUALITY / 2), 0.35, 0.5, 1.7);
if (qs.get('bloom') !== '0') composer.addPass(bloom);
composer.addPass(new OutputPass());
const grade = new ShaderPass({
  uniforms: { tDiffuse: { value: null }, uTime: { value: 0 }, uChroma: { value: 0 }, uBlur: { value: 0 }, uSat: { value: 1.12 }, uVig: { value: 0.32 },
    uGrain: { value: 0.03 }, uDesat: { value: 0 }, uWarm: { value: 1 } },
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `
    uniform sampler2D tDiffuse; uniform float uTime, uChroma, uBlur, uSat, uVig, uGrain, uDesat, uWarm; varying vec2 vUv;
    float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)) + uTime*13.37)*43758.5453); }
    vec3 tap(vec2 uv, vec2 d){ return vec3(texture2D(tDiffuse, uv + d*uChroma).r, texture2D(tDiffuse, uv).g, texture2D(tDiffuse, uv - d*uChroma).b); }
    void main(){
      vec2 d = vUv - 0.5; vec3 c;
      if (uBlur > 0.0005) {
        c = vec3(0.0);
        for (int i = 0; i < 14; i++) { float f = float(i) / 13.0 - 0.5; c += tap(vUv + vec2(f * uBlur, 0.0), d); }
        c /= 14.0;
      } else c = tap(vUv, d);
      float l = dot(c, vec3(0.299,0.587,0.114));
      c = mix(vec3(l), c, uSat); c = mix(c, vec3(l), uDesat);
      c *= vec3(1.0 + uWarm*0.035, 1.0, 1.0 - uWarm*0.05);
      c = (c - 0.5)*1.05 + 0.5;
      float v = smoothstep(0.95, 0.25, length(d*vec2(1.0, 1.15)));
      c *= mix(1.0 - uVig, 1.0, v);
      c += (hash(floor(vUv*vec2(720.,1280.)))-0.5)*uGrain;
      gl_FragColor = vec4(c, 1.0);
    }`,
});
composer.addPass(grade);

// ---------- overlay ----------
const overlay = new Overlay(document.getElementById('ov'), tl);

// ---------- camera shots (relative to the hero) ----------
// A trailing "!" on a cam cue (e.g. {cam:orbit!}) makes the cut a whip-pan with motion blur.
// cap = caption height (fraction of the frame) for shots where the default 0.66 would cover the face.
const SHOTS = {
  hero:  { pos: [0.35, 1.08, 3.55], look: [0, 1.28, 0], fov: 50, push: [-0.08, 0.04, -0.5] },
  push:  { pos: [0.25, 1.15, 3.6], look: [0, 1.35, 0], fov: 50, push: [-0.1, 0.18, -1.35] },
  track: { pos: [0.75, 0.9, 3.0], look: [0.05, 1.4, 0], fov: 56, push: [-1.3, 0.1, 0.2] },
  close: { pos: [0.38, 1.42, 2.15], look: [0, 1.45, 0], fov: 46, push: [-0.12, 0.02, -0.25] },
  crate: { pos: [0.3, 1.3, 3.9], look: [0.62, 1.52, 0.1], fov: 50, push: [0.08, 0.04, -0.6] },
  low:   { pos: [-0.85, 0.42, 3.0], look: [0.3, 1.95, -1.2], fov: 62, push: [0.25, 0.15, -0.3] },
  wide:  { pos: [0.75, 2.25, 5.4], look: [0.05, 0.75, -0.6], fov: 56, push: [-0.35, -0.1, -0.5] },
  under: { pos: [0.3, 0.7, 3.9], look: [0, 2.25, 0], fov: 56, push: [-0.2, 0.05, -0.5], cap: 0.495 },
  below: { pos: [-0.55, 0.6, 3.5], look: [0.15, 2.3, 0], fov: 56, push: [0.25, 0.05, -0.45], cap: 0.495 },
  ground: { pos: [-1.7, 2.3, 3.1], look: [-2.5, 0.3, 0.7], fov: 56, push: [-0.15, -0.35, -0.3] },
  side:  { pos: [2.6, 1.3, 1.6], look: [0, 1.35, 0], fov: 50, push: [-0.2, 0, 0.4] },
};
const hn = (t, s) => Math.sin(t * 1.3 + s) * 0.6 + Math.sin(t * 2.9 + s * 2.1) * 0.3 + Math.sin(t * 6.1 + s * 0.7) * 0.1;
const RUN_FROM = -4.2, WALK_FROM = -2.6;

function heroPos(t) {
  const tf = tl.firstFreeze + 0.25;
  let z;
  if (t < tf) { const k = clamp(t / tf, 0, 1); z = lerp(RUN_FROM, WALK_FROM, 1 - Math.pow(1 - k, 1.6)); }
  else if (tl.walk && t > tl.walk.t0) {
    const { t0, t1 } = tl.walk;
    const u = clamp((t - t0) / (t1 - t0), 0, 1);
    // constant pace with soft start/stop
    const e = u < 0.08 ? (u * u) / 0.16 : u > 0.92 ? 1 - ((1 - u) * (1 - u)) / 0.16 : u - 0.04;
    z = lerp(WALK_FROM, 0, clamp(e / 0.92, 0, 1));
  } else z = WALK_FROM;
  return new THREE.Vector3(0, 0, z);
}
function walkAmount(t) {
  if (!tl.walk) return 0;
  return smooth((t - tl.walk.t0) / 0.2) * (1 - smooth((t - tl.walk.t1 + 0.1) / 0.25));
}

const cutInfo = tl.shots.map((s, i) => ({ t: s.t, whip: String(s.v).endsWith('!'), dir: i % 2 ? 1 : -1 }));
function whipAt(t) {
  // yaw offset (radians) and blur amount around whip cuts
  let yaw = 0;
  for (const c of cutInfo) {
    if (!c.whip || c.t < 0.5) continue;
    const before = c.t - t, after = t - c.t;
    if (before > 0 && before < 0.12) { const k = 1 - before / 0.12; yaw += c.dir * 0.5 * k * k; }
    if (after >= 0 && after < 0.18) { const k = 1 - after / 0.18; yaw -= c.dir * 0.5 * k * k * k; }
  }
  return { yaw, blur: Math.min(1, Math.abs(yaw) / 0.5) * 0.07 };
}

function cameraAt(t, hp) {
  const sh = tl.at(tl.shots, t);
  const name = String(sh.v).replace('!', '');
  const dur = (() => { const i = tl.shots.indexOf(sh.seg); const n = tl.shots[i + 1]; return n ? n.t - sh.t0 : 4; })();
  const k = smooth(clamp(sh.since / Math.max(1.5, dur), 0, 1));
  const pos = new THREE.Vector3(), look = new THREE.Vector3();
  let fov = 52, capY = 0.66;
  if (name === 'orbit') {
    const a = lerp(0.85, -0.7, k);
    pos.set(Math.sin(a) * 3.1, 1.2 + 0.3 * k, Math.cos(a) * 3.1);
    look.set(0, 1.4, 0); fov = 54;
  } else {
    const s = SHOTS[name] || SHOTS.hero;
    pos.set(...s.pos).addScaledVector(new THREE.Vector3(...s.push), k);
    look.set(...s.look); fov = s.fov; capY = s.cap ?? capY;
  }
  pos.add(hp); look.add(hp);
  // handheld drift + extra shake on booms, while running and walking
  let shake = 0.012 + 0.012 * walkAmount(t);
  for (const b of tl.booms) if (t > b) shake += 0.12 * Math.exp(-(t - b) * 3.5);
  for (const f of tl.flashes) if (t > f) shake += 0.16 * Math.exp(-(t - f) * 3);
  const runK = 1 - smooth((t - tl.firstFreeze) / 0.3);
  shake += 0.02 * runK;
  pos.x += hn(t, 1) * shake; pos.y += hn(t, 2) * shake; look.x += hn(t, 3) * shake * 0.6; look.y += hn(t, 4) * shake * 0.6;
  // a quick punch-in when time stops
  for (const c of tl.cues) if (c.name === 'freeze' && t > c.t) fov -= 3 * Math.exp(-(t - c.t) * 8) * Math.sin(Math.min(1, (t - c.t) * 8) * Math.PI);
  const w = whipAt(t);
  return { pos, look, fov, capY, roll: hn(t, 5) * shake * 0.3, yaw: w.yaw, blur: w.blur };
}

function blinkAt(t) {
  const period = 3.1;
  const ph = (t + 0.4) % period;
  const j = Math.floor((t + 0.4) / period);
  const off = ((j * 7919) % 100) / 100 * 1.2;
  const x = ph - (period - 0.6 - off);
  return x > 0 && x < 0.14 ? Math.sin((x / 0.14) * Math.PI) : 0;
}

const tmpV = new THREE.Vector3();
let lastDebug = -1;

function renderAt(t) {
  // simulated world
  sim.advanceTo(t);
  sim.apply(heroPos(t));
  const simT = sim.simT;
  world.explosion.update(simT + 0.38);
  for (const b of tl.booms) if (t >= b) world.boom.update(simT - tl.simTime(b));
  if (!tl.booms.some((b) => t >= b)) world.boom.update(-1);
  // a hot fireball would bloom the whole frame white (worst in slow motion): hold the bloom back
  let hot = 0;
  for (const b of tl.booms) if (t >= b) hot = Math.max(hot, Math.exp(-Math.max(0, simT - tl.simTime(b)) * 0.8));
  bloom.strength = 0.35 * (1 - hot) * (1 - hot);
  for (const n of world.npcs) {
    n.applyPose('flail', 'flail', 1, simT * 1.0 + n.seed, { flail: 1 });
    n.drawFace({ expr: 'shock', mouth: 0.7, blink: 0, look: [0, -0.3] });
  }

  // the hero gave the frozen crate a spin
  for (const ts of tl.spins) if (t > ts) {
    const u = clamp((t - ts) / 1.1, 0, 1);
    world.crate.rotation.y += Math.PI * 2.5 * (1 - Math.pow(1 - u, 3));
    world.crate.rotation.z += 0.25 * Math.sin(u * Math.PI);
  }
  world.update(simT, t);

  // debug blockout mode
  const dbg = tl.toggle(tl.debugSegs, t, 0.01);
  const dOn = dbg > 0.5;
  if (dOn !== lastDebug) {
    world.setDebug(dOn);
    scene.fog.color.copy(dOn ? FOG_DEBUG : FOG_DAY);
    scene.fog.near = dOn ? 18 : 28; scene.fog.far = dOn ? 80 : 170;
    hemi.intensity = dOn ? 1.4 : 1.05; sun.color.set(dOn ? '#ffffff' : '#ffc98a');
    lastDebug = dOn;
  }

  // hero
  const hp = heroPos(t);
  hero.root.position.copy(hp);
  const cam = cameraAt(t, hp);
  const runK = 1 - smooth((t - tl.firstFreeze) / 0.28);
  const poseSeg = tl.at(tl.poses, t);
  const fix = (p) => (p === 'run' ? 'talk' : p);
  const pA = runK > 0.5 ? 'run' : fix(poseSeg.prev), pB = runK > 0.5 ? 'run' : fix(poseSeg.v);
  const speak = tl.speaking(t);
  const walkK = walkAmount(t);
  hero.applyPose(pA, pB, smooth(poseSeg.since / 0.22), t, { talk: speak * (1 - runK) * (1 - walkK * 0.5), run: runK, walk: walkK, flail: pB === 'flail' ? 1 : 0 });
  const toCam = Math.atan2(cam.pos.x - hp.x, cam.pos.z - hp.z);
  hero.root.rotation.y = toCam * (0.55 - 0.35 * walkK);
  hero.head.rotation.y += toCam * 0.25;
  const ex = tl.at(tl.exprs, t);
  const look = pB === 'tap' ? [0.8, -0.1] : [Math.sin(t * 0.7) * 0.1, 0];
  hero.drawFace({ expr: ex.v, mouth: tl.mouth(t), blink: ex.v === 'happy' ? 0 : blinkAt(t), look });

  // camera
  camera.position.copy(cam.pos);
  camera.lookAt(cam.look);
  camera.rotateZ(cam.roll);
  camera.rotateY(cam.yaw);
  camera.fov = cam.fov; camera.updateProjectionMatrix();

  // shadows follow the action
  sun.position.copy(hp).add(SUN_OFF); sun.target.position.copy(hp); sun.target.updateMatrixWorld();

  // post
  const headW = hero.head.getWorldPosition(tmpV);
  bokeh.uniforms.focus.value = camera.position.distanceTo(headW);
  bokeh.uniforms.aperture.value = dOn ? 0.0005 : 0.0011;
  let chroma = 0, flash = 0;
  for (const c of tl.cues) {
    if (t < c.t) continue;
    const s = t - c.t;
    if (c.name === 'freeze') { chroma += 0.012 * Math.exp(-s * 9); flash += 0.22 * Math.exp(-s * 16); }
    if (c.name === 'rewind') chroma += 0.006 * Math.exp(-s * 3);
    if (c.name === 'debug' || c.name === 'nodebug') flash += 0.5 * Math.exp(-s * 18);
    if (c.name === 'boom') {
      // on the simulated clock, so a slow-motion boom glows instead of flashing
      const sb = Math.max(0, simT - tl.simTime(c.t)), k = Math.min(1, Math.abs(tl.scaleAt(t)));
      flash += Math.min(1, sb * 16) * Math.exp(-sb * 5.5) * 0.9 * k * k;
    }
    if (c.name === 'flash') flash += Math.min(1, s * 20) * Math.exp(-s * 3.2);
  }
  if (tl.scaleAt(t) < -0.05) chroma += 0.003;
  grade.uniforms.uChroma.value = chroma;
  grade.uniforms.uBlur.value = cam.blur;
  grade.uniforms.uTime.value = t;
  grade.uniforms.uDesat.value = dOn ? 0.05 : 0;
  grade.uniforms.uWarm.value = dOn ? 0 : 1;
  composer.render();

  // overlay
  let crateScreen = null;
  world.crate.getWorldPosition(tmpV);
  const dist = tmpV.distanceTo(camera.position);
  tmpV.project(camera);
  if (tmpV.z < 1 && Math.abs(tmpV.x) < 1.2 && Math.abs(tmpV.y) < 1.2) {
    const r = (0.42 / dist) / Math.tan((camera.fov * Math.PI) / 360) * (H / 2);
    crateScreen = [(tmpV.x * 0.5 + 0.5) * W, (-tmpV.y * 0.5 + 0.5) * H, r];
  }
  const fade = smooth((t - (tl.duration - 0.4)) / 0.4);
  overlay.update(t, { simT, debug: dbg, flash: Math.min(1, flash), crateScreen, fade, capY: cam.capY });
  return true;
}

window.renderAt = renderAt;
// impacts of the big bodies (neighbours, crate, truck) in real time, for the sound mix
window.collectEvents = () => {
  const ev = [];
  sim.onHit = (b, speed) => ev.push({ t: +sim.t.toFixed(3), kind: b.kind || 'prop', speed: +speed.toFixed(2) });
  sim.reset();
  for (let t = 0; t <= tl.duration; t += 1 / 60) sim.advanceTo(t);
  sim.onHit = null; sim.reset();
  return ev;
};
window.dbg = { world, hero, camera, sim, tl };
window.timeline = { duration: tl.duration, fps: 30 };

// live preview: ?play=1 plays the voice and renders in real time
if (qs.get('play') === '1') {
  const stage = document.getElementById('stage');
  const fit = () => { const s = Math.min(innerWidth / W, innerHeight / H); stage.style.transform = `scale(${s})`; };
  fit(); addEventListener('resize', fit);
  const audio = new Audio(`/${BUILD}/${qs.get('audio') || 'final_audio.m4a'}`);
  let t0 = null;
  addEventListener('click', () => { audio.currentTime = 0; audio.play(); t0 = performance.now(); });
  const loop = () => {
    const t = t0 == null ? 0.0 : (performance.now() - t0) / 1000;
    renderAt(Math.min(t, tl.duration)); requestAnimationFrame(loop);
  };
  loop();
} else {
  renderAt(0);
}
window.ready = true;
