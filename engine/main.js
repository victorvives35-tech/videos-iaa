// Browser entry point. Builds the renderer + stage and exposes
//   window.__load(slug, videoId)  -> prepares an episode video
//   window.__frame(t)             -> draws the frame at time t (seconds)
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { W, H, clamp, noise } from './core.js';
import { makeCharacter, RIX } from './character.js';
import { SETS } from './sets.js';
import { makeUI } from './overlay.js';

const canvas = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;

const scene = new THREE.Scene();
scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.25;
const camera = new THREE.PerspectiveCamera(35, W / H, 0.1, 200);

const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4 }));
composer.addPass(new RenderPass(scene, camera));
const dof = new BokehPass(scene, camera, { focus: 8, aperture: 0.0012, maxblur: 0.007 });
composer.addPass(dof);
const bloom = new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), 0.28, 0.6, 0.93);
composer.addPass(bloom);
composer.addPass(new OutputPass());
const grade = new ShaderPass({
  uniforms: { tDiffuse: { value: null }, uTime: { value: 0 }, uVig: { value: 0.85 }, uFade: { value: 1 }, uSat: { value: 1.12 }, uTint: { value: new THREE.Vector3(1, 1, 1) } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float uTime, uVig, uFade, uSat; uniform vec3 uTint; varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)) + uTime*37.0) * 43758.5453); }
    void main(){ vec4 c = texture2D(tDiffuse, vUv);
      vec2 d = vUv - 0.5; float v = smoothstep(0.95, 0.25, length(d * vec2(0.9, 1.0)) );
      c.rgb *= mix(1.0, v, uVig);
      c.rgb = mix(vec3(dot(c.rgb, vec3(0.299,0.587,0.114))), c.rgb, uSat) * uTint;   // saturation + colour tint (S.look)
      c.rgb += (h(vUv * 900.0) - 0.5) * 0.028;
      gl_FragColor = vec4(c.rgb * uFade, 1.0); }`,
});
composer.addPass(grade);

// ------------------------------------------------------------------ stage
const S = {
  THREE, scene, camera, sets: {}, chars: {}, manifest: null, script: null, t: 0,
  cam(p, look, fov = 35, roll = 0) { camera.position.set(...p); camera.fov = fov; camera.up.set(Math.sin(roll), Math.cos(roll), 0); camera.lookAt(...look); S._look = look; },
  // blend between two camera setups {p, l, f}
  camMix(a, b, k) { const m = (x, y) => x.map((v, i) => v + (y[i] - v) * k); S.cam(m(a.p, b.p), m(a.l, b.l), (a.f ?? 35) + ((b.f ?? 35) - (a.f ?? 35)) * k); },
  // depth of field: focus distance (world units from the camera) and strength (1 = normal, 0 = off)
  focus(dist, strength = 1) { S._focus = dist; S._dof = strength; },
  focusOn(char, strength = 1) { S._focusChar = char; S._dof = strength; },
  // whip-pan in/out of a cut: call with local shot time; swings the camera sideways at the edges
  whip(t, len, dir = 1, amount = 0.9, dur = 0.14) { const a = 1 - clamp(t / dur), b = clamp((t - (len - dur)) / dur); S._whip = (-(a * a * a) + b * b * b) * amount * dir; },
  shake(amount, speed = 22) { S._shake = Math.max(S._shake, amount); S._shakeSpeed = speed; },
  fade(v) { grade.uniforms.uFade.value = v; },
  vignette(v) { grade.uniforms.uVig.value = v; },
  exposure(v) { renderer.toneMappingExposure = v; },
  bloom(v) { bloom.strength = v; },
  // colour grade: saturation (1.12 = series default) and an RGB tint
  look(sat = 1.12, tint = [1, 1, 1]) { grade.uniforms.uSat.value = sat; grade.uniforms.uTint.value.set(...tint); },
  // is a dialogue line being spoken right now? returns 0..1 progress or -1
  said(id) { const l = S.manifest.lines[id]; if (!l) return -1; const k = (S.t - l.at) / l.duration; return k >= 0 && k <= 1 ? k : -1; },
  lineAt(id) { return S.manifest.lines[id].at; },
  lineEnd(id) { const l = S.manifest.lines[id]; return l.at + l.duration; },
};
window.S = S;

let video = null, activeSet = null;

window.__load = async (slug, videoId) => {
  const script = (await import(`/episodes/${slug}/script.js`)).default;
  const shots = (await import(`/episodes/${slug}/shots.js`)).default;
  const manifest = await (await fetch(`/episodes/${slug}/audio/manifest.json`)).json();
  video = script.videos[videoId];
  if (!video) throw new Error('unknown video ' + videoId);
  S.script = script; S.video = video; S.videoId = videoId;
  // keep only this video's lines, on this video's clock
  S.manifest = { ...manifest, lines: {} };
  for (const l of video.lines) S.manifest.lines[l.id] = { ...manifest.lines[l.id], at: l.at, caption: l.caption, who: l.who };
  // cast: Rix + this episode's originals
  S.chars.rix = makeCharacter(RIX);
  for (const [name, preset] of Object.entries(shots.cast || {})) S.chars[name] = makeCharacter({ name, ...preset });
  for (const c of Object.values(S.chars)) scene.add(c.root);
  // sets used by this video
  S.shots = shots.videos[videoId];
  for (const sh of S.shots) if (!S.sets[sh.set]) { const set = SETS[sh.set](S); set.group.visible = false; scene.add(set.group); S.sets[sh.set] = set; }
  if (shots.setup) shots.setup(S);
  S.ui = makeUI(document.getElementById('ui'), S);
  await document.fonts.load('900 40px Mont'); await document.fonts.load('40px Luckiest'); await document.fonts.load('40px Anton'); await document.fonts.ready;
  return { duration: video.duration, fps: script.fps };
};

const VOWEL = { a: [0.55, 1.0], e: [0.8, 0.62], i: [0.95, 0.45], o: [0.12, 0.9], u: [0.02, 0.55], y: [0.9, 0.45] };
function mouthAt(l, lt) {
  const f = lt * S.manifest.fps; let env = 0;
  if (f >= 0 && f < l.env.length - 1) { const i = Math.floor(f); env = l.env[i] + (l.env[i + 1] - l.env[i]) * (f - i); }
  const w = l.words.find((x) => lt >= x.s - 0.02 && lt <= x.e + 0.02);
  if (!w) return { env, open: 0, wide: 0.3 };
  const vs = (w.w.toLowerCase().match(/[aeiouy]/g) || ['e']); const k = clamp((lt - w.s) / Math.max(0.05, w.e - w.s));
  const v = VOWEL[vs[Math.min(vs.length - 1, Math.floor(k * vs.length))]];
  const edge = Math.min(1, Math.sin(k * Math.PI) * 2.2 + 0.25);   // lips close between words
  return { env, open: v[1] * edge, wide: v[0] };
}

window.__frame = (t) => {
  S.t = t; S._shake = 0; S._shakeSpeed = 22; S._focus = null; S._focusChar = null; S._dof = 1; S._whip = 0;
  const shot = S.shots.find((s) => t >= s.from && t < s.to) || S.shots[S.shots.length - 1];
  // reset everything to defaults so each frame is a pure function of time
  for (const c of Object.values(S.chars)) { c.reset(); c.vis = null; }
  S.fade(1); S.vignette(0.85); S.exposure(1); S.bloom(0.28); S.look();
  S.ui.begin(t);
  for (const [name, set] of Object.entries(S.sets)) { set.group.visible = name === shot.set; if (set.group.visible) { activeSet = set; set.reset?.(t); } }
  scene.background = activeSet.background; scene.fog = activeSet.fog || null;
  S.set = activeSet; S.shot = shot;
  // lip-sync: whoever owns the active line gets loudness + a mouth shape from the vowels of the current word
  for (const l of Object.values(S.manifest.lines)) {
    const c = S.chars[l.who]; if (!c) continue;
    const lt = t - l.at; if (lt < -0.1 || lt > l.duration + 0.1) continue;
    let env = 0, open = 0, wide = 0;
    for (const dt of [-0.04, 0, 0.04]) { const m = mouthAt(l, lt + dt); env += m.env / 3; open += m.open / 3; wide += m.wide / 3; }
    c.env = env; c.vis = { open, wide };
  }
  shot.run(S, t - shot.from, clamp((t - shot.from) / (shot.to - shot.from)), t);
  for (const c of Object.values(S.chars)) c.apply(t);
  // handheld drift + impact shake
  const a = 0.012 + S._shake, sp = S._shake > 0 ? S._shakeSpeed : 0.9;
  camera.position.x += noise(t * sp, 1) * a; camera.position.y += noise(t * sp, 2) * a;
  camera.rotation.z += noise(t * sp, 3) * a * 0.15;
  if (S._whip) { camera.rotateY(S._whip); }
  camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  let fd = S._focus; if (S._focusChar) fd = S._focusChar.headPos().distanceTo(camera.position);
  if (fd == null) fd = camera.position.distanceTo(new THREE.Vector3(...S._look));
  dof.uniforms.focus.value = fd; dof.uniforms.aperture.value = 0.0011 * S._dof * (35 / camera.fov); dof.uniforms.maxblur.value = 0.0075;
  S.ui.end(t);
  grade.uniforms.uTime.value = t;
  composer.render();
};
window.__ready = true;
