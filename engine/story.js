import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { Pass } from 'three/addons/postprocessing/Pass.js';
import { Timeline, Clock, smooth, lerp, clamp } from './timeline.js';
import { Overlay } from './overlay.js';
import { Cards } from './cards.js';
import { Character } from './character.js';
import * as M2 from './motor2.js';
import * as M3 from './motor3.js';
import { gradientMap } from './toon.js';
import { fbm, noise1 } from './life.js';

// Story mode: a narrated explainer told across several sets. The story module
// (engine/stories/<name>.js, picked with "@story: <name>") builds the sets and defines
// shots; the script cuts between them with {cam:shot} ({cam:shot!} = whip pan).
//
// story module: export async function build(ctx) -> {
//   sets:  { name: { group?, env: { fog, hemi, sun, fill, rim, exposure, sat, warm, vig, bloom, shadow }, apply?(), floorY?(x, z) } },
//   shots: { name: { set (a name, or (c) => name to change set inside a shot), cam: { pos, to, look, lookTo, fov, fovTo, ease } | (c) => ({ pos, look, fov, roll }),
//                    act?(c), focus?, dof?, hand?, cap?, shadow?: { at: [x, z], size } } },
//   cards: { key: card definition (see cards.js) }, css?: string, frame?(t), cine?: { ... see below } }
// act(c) gets c = { t, s, u, dur, since(cue), cue(cue), word(text, n), wordEnd(text, n) } and may set c.shake, c.flash,
// c.chroma, c.focus, c.blur.
//
// OPT-IN (new stories; nothing below changes a story that does not use it):
//   env (per set): grade: { lift, gamma, gain (number or [r,g,b]), contrast (1.05), split: { shadow, high, amt, balance } },
//     warm < 0 (cool), bloomThreshold (1.6), bloomRadius (0.5), shadowRadius (1), shadowIntensity (1), shadowSize (18),
//     contact (0..1 contact shadows under every actor, C1 registry), floor (number: floor height for contact shadows),
//     sun/fill/rim: [colour, intensity, 'cam', side, role?] = placed relative to the camera every frame (role key|fill|rim),
//     flicker: { sun|fill|rim: { amt, hz, seed } } (pure function of t). engine/rig.js builds whole envs.
//   shot def: dof: 'auto' (aperture from the shot size) | number, maxblur (0.008), dofAware (depth-aware bokeh),
//     fg: { kind: 'leaves'|'jamb'|'shoulder'|'crowd'|'bars'|'curtain'|'branch', side: 'left'|'right'|'both', depth, slide, color } | [..],
//     hand: number | 'locked'|'calm'|'operator'|'run'.
//   story.cine = { whip: 'yaw' (whip direction from the yaw change), sway: 'shot' | seed (per-shot hand-held curves),
//     snapShadows (texel-snapped sun frustum), twoPass (pose every frame twice so code reading the camera/actors sees this
//     frame), dof ('auto' default for every shot), contact (default for every set), endFade (seconds, default 0.45),
//     cap (default caption height), check (warn about monotone shot grammar; default on when shots come from shot.js) }.
//   script settings: "@endfade: 0" (no fade at the end), "@cap: 0.72" (default caption height).
//   window.probe(t, { post }) -> { t, shot, actors: [{ name, x, y, r, onScreen }], cap: { y, box, text }, cards: [{ id, box }], cam }
//   window.shotList() -> [{ t0, t1, name, whip, cuts: [internal cut times] }]
//   URL debug flags: &contact=0 (no contact shadows, for A/B), &bokeh=dense (dense DOF at q 0.6667 too), &twopass=1.
//
// MOTOR 2 ("@motor: 2" in the script, or story.motor / cine.motor = 2). Without it everything is exactly motor 1
// (scripts/motor_check.sh proves old stories render pixel-identical). With it:
//   - temporal window: every frame is posed at t-4..t+4 frames (+3 more ahead for the pops; engine/motor2.js); 1-2 frame
//     jumps of characters/actors (pose envelopes, snaps) become short S-curves that land on the jump's frame (not within
//     3 frames of a c.mark), expression switches cross-fade the face (k) with a take (brow pop,
//     head dip, blink) that lands on the switch (the face is ~85 % there on the switch's frame), head turns blink, dangles follow body acceleration. Opt-outs:
//     cine.window = false (off), cine.smooth = { k, sigma, pos, rot, ... } (tuning), cine.snapOK = true (keep 2-frame
//     snaps), def.smooth = false (a shot keeps its hard snaps), c.keep(obj|character) (one object keeps them), &window=0.
//   - face (character.js _drawFace2): parametric eyes/lids/brows/mouth that morph between expressions, catchlights, lids
//     that follow the gaze, cheeks and dimples on smiles. Body follows the voice (phrase postures, beats on stresses,
//     nods, shrugs, lean); life: { voiceBody: false } turns it off for one character.
//   - camera: organic operator noise (fbm), c.shake = a real 8-14 Hz jolt, c.hit(t0, amp) for an impact, a gaussian
//     path smoothing (cine.camSmooth / def.camSmooth = false to keep a locked or snapped move) and per-pixel motion blur
//     (180-degree shutter: a velocity pass of every mesh and the camera one frame either side, so what the camera follows
//     stays sharp; capped at 0.03 uv inside a shot, 0.085 around ! ~ ^; def.motionBlur = cap | false for one shot,
//     cine.motionBlur = false for the story; ?veldebug=1 shows it).
//   - cuts: {cam:x!} whip, {cam:x~} cut in motion (the pan carries over the cut), {cam:x^} push-through (zoom in out of
//     the shot and into the next), {cam:x|} a foreground post wipes the frame. audio_story.py gives ~ ^ | their sound.
//   - light: a hard-edged toon rim (fresnel) on characters and actors towards the set's rim light (cine.rim = false |
//     strength), and in close shots a key within 32 degrees of the lens is swung to 32 degrees (cine.keyCheat = false).
//   - start and end: the hook's title card is on screen and moving from frame 0, a punch-in from 0 to 0.5 s
//     (cine.intro = false), a low hit on frame 0 if the score starts quiet (@intro: 0); after the last word the frame
//     keeps breathing in 5 % (cine.button = false).
//   - sync: c.mark('name', t) marks a visual event (returns t); render.mjs --events -> events.json, audio_story.py
//     ev('name', n) places its sound there, scripts/avsync.py measures the effects against the marks.
//   - tts.mjs: the voice starts 0.05 s in (@lead), silences trimmed by punctuation (@tighten: 0 = off), word starts after
//     a gap moved to the real onset of the voice (@onset: 0 = off); captions appear 2 frames before their word, or with
//     the cut when their first word opens a shot.
//   - qa.py (every story): rhythm, the hook shot, whips and repeated transitions, jump cuts, cards over cards, the caption
//     jumping, a still or silent first frame, the loop, and the shots repeated from other videos (publish/shots_history.json).
// Motor 3 ("@motor: 3", everything above plus engine/motor3.js; its header has the details): follow-through and lead in
// turns and stops, breath and weight shifts, beats on the highlighted words, less regular blinks, staggered expression
// changes; one grade for the whole video (cine.look, env.look); exposure matched between the shots of one set
// (cine.matchExposure, def.exposure); floating motes in the light (cine/env/def.ambient = false | {n, size, color,
// opacity, speed}); c.sway / c.bob / c.spin / c.flicker / c.idle for the set, and the set's own life (neon, flames,
// userData.sway / .steam; cine/env.live = false); a rest layer on characters left still (ch.idle3 = false); camera moves
// that meet across a plain cut or a '~' (cine.carry = false); the author's camera varied where it repeats itself (a third
// push-in in a row turns into an arc, a second close-up in a row opens up; cine.vary = false, def.vary = false); the
// hook title from frame 0 for 1.2 s (def.titleDur, def.title = false on the hook card), moved off the faces.
// Motor 3, editing: the caption height chosen per shot when it has no cap (off the faces, the focus point, the c.key and
// userData.keyProp objects and the cards; cine.autoCap = false, @autocap: 0, &autocap=force), the shot table for qa.py
// (window.shotStats, written by render.mjs --events to shots.json), and ONE end hit (c.mark('end'), else the story's
// last mark near the last word, else 0.1 s after it: a 3 % punch-in, a light jolt and a light pop; cine.button = false).
// tts.mjs trims the silences tighter and audio_story.py lands the music on the same hit. Timebase 2 (a motor 2 story
// moved to motor 3, timeline.json m2 + m2map): the story runs on the motor 2 clock (CLK.fwd), the video, the captions,
// the cards and every time written out (marks, shots, probe) on the tightened one (CLK.inv).

const qs = new URLSearchParams(location.search);
const BUILD = qs.get('build') || 'build/emus';
const QUALITY = parseFloat(qs.get('q') || '0.6667');
const HIQ = QUALITY > 0.7; // native resolution: the compensation pack below keeps the q 0.6667 look, only sharper
const V3 = (a) => (a.isVector3 ? a.clone() : new THREE.Vector3(...a));

const raw0 = await fetch(`/${BUILD}/timeline.json`).then((r) => r.json());
// motor 3, TIMEBASE 2 (scripts/tts.mjs: "@timebase: 2", or a motor 2 story moved to motor 3): the story runs on the motor 2
// clock it was written on (tl, its words, cues and voice envelope) and the video plays the motor 3 one (engine/timeline.js
// Clock): every frame t of the video is drawn at the story's time CLK.fwd(t); the captions and the overlay keep the heard
// clock (TL3); the window, the motion blur and the follow-through sample the video's frames; events.json, shots.json, the
// probe and the shot list come out on the heard clock. &timebase=3 runs the story on the heard clock (A/B)
const CLK = raw0.m2 && raw0.m2map && +(raw0.settings?.motor || 1) >= 3 && qs.get('timebase') !== '3' ? new Clock(raw0.m2map, raw0.duration, raw0.m2.duration) : null;
const raw = CLK ? { ...raw0, ...raw0.m2, settings: raw0.settings } : raw0;
const tl = new Timeline(raw);
const TL3 = CLK ? new Timeline(raw0) : null;
// "@format: 16:9" = horizontal 1920x1080 (long videos); default vertical 1080x1920 (Shorts)
const WIDE = String(tl.settings.format || '') === '16:9';
const W = WIDE ? 1920 : 1080, H = WIDE ? 1080 : 1920;
if (WIDE) {
  document.body.classList.add('wide');
  const st = document.getElementById('stage'); st.style.width = W + 'px'; st.style.height = H + 'px';
  const cv = document.getElementById('c'); cv.style.setProperty('width', W + 'px', 'important'); cv.style.setProperty('height', H + 'px', 'important');
}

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
bokeh.uniforms.uAware = { value: 0 };
if (qs.get('dof') !== '0') composer.addPass(bokeh);
const bloom = new UnrealBloomPass(new THREE.Vector2(W * QUALITY / 2, H * QUALITY / 2), 0.3, 0.5, 1.6);
if (qs.get('bloom') !== '0') composer.addPass(bloom);
if (HIQ) {
  // q > 0.7: keep the bloom mip chain at its q 0.6667 size (360x640 base) so the glow keeps its radius and energy, and
  // prefilter the bright pass with a tent over the whole source block (at 3:1 a single bilinear tap would skip pixels and
  // small practicals would flicker). At q 0.6667 none of this runs, so old renders stay bit-identical.
  bloom.setSize(W * 0.6667, H * 0.6667);
  const k = (W * QUALITY) / Math.round(W * 0.6667 / 2); // source texels per bright-pass texel (3 at q 1)
  bloom.highPassUniforms.uOff = { value: new THREE.Vector2(Math.max(0, (k - 2) / 2) / (W * QUALITY), Math.max(0, (k - 2) / 2) / (H * QUALITY)) };
  bloom.materialHighPassFilter.fragmentShader = `
    uniform sampler2D tDiffuse; uniform vec3 defaultColor; uniform float defaultOpacity, luminosityThreshold, smoothWidth; uniform vec2 uOff;
    varying vec2 vUv;
    void main() {
      vec4 texel = 0.25 * (texture2D(tDiffuse, vUv + vec2(-uOff.x, -uOff.y)) + texture2D(tDiffuse, vUv + vec2(uOff.x, -uOff.y))
                         + texture2D(tDiffuse, vUv + vec2(-uOff.x, uOff.y)) + texture2D(tDiffuse, vUv + vec2(uOff.x, uOff.y)));
      float v = luminance(texel.xyz);
      vec4 outputColor = vec4(defaultColor.rgb, defaultOpacity);
      float alpha = smoothstep(luminosityThreshold, luminosityThreshold + smoothWidth, v);
      gl_FragColor = mix(outputColor, texel, alpha);
    }`;
  bloom.materialHighPassFilter.needsUpdate = true;
}
composer.addPass(new OutputPass());
const grade = new ShaderPass({
  uniforms: { tDiffuse: { value: null }, uTime: { value: 0 }, uChroma: { value: 0 }, uBlur: { value: 0 }, uSat: { value: 1.1 }, uVig: { value: 0.3 },
    uGrain: { value: 0.025 }, uDesat: { value: 0 }, uWarm: { value: 1 }, uTint: { value: new THREE.Color(1, 1, 1) },
    uContrast: { value: 1.05 }, uGrainRes: { value: new THREE.Vector2(720, 1280) }, uGrainSmooth: { value: HIQ ? 1 : 0 },
    uGradeOn: { value: 0 }, uLift: { value: new THREE.Vector3(0, 0, 0) }, uGamma: { value: new THREE.Vector3(1, 1, 1) }, uGain: { value: new THREE.Vector3(1, 1, 1) },
    uSplitShadow: { value: new THREE.Color(0.5, 0.5, 0.5) }, uSplitHigh: { value: new THREE.Color(0.5, 0.5, 0.5) }, uSplitAmt: { value: 0 }, uSplitBal: { value: 0.5 } },
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `
    uniform sampler2D tDiffuse; uniform float uTime, uChroma, uBlur, uSat, uVig, uGrain, uDesat, uWarm; uniform vec3 uTint; varying vec2 vUv;
    uniform float uContrast, uGrainSmooth, uGradeOn, uSplitAmt, uSplitBal; uniform vec2 uGrainRes; uniform vec3 uLift, uGamma, uGain, uSplitShadow, uSplitHigh;
    float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)) + uTime*13.37)*43758.5453); }
    vec3 tap(vec2 uv, vec2 d){ return vec3(texture2D(tDiffuse, uv + d*uChroma).r, texture2D(tDiffuse, uv).g, texture2D(tDiffuse, uv - d*uChroma).b); }
    void main(){
      vec2 d = vUv - 0.5; vec3 c;
      if (uBlur > 0.0005) { c = vec3(0.0); for (int i = 0; i < 14; i++) { float f = float(i) / 13.0 - 0.5; c += tap(vUv + vec2(f * uBlur, 0.0), d); } c /= 14.0; }
      else c = tap(vUv, d);
      float l = dot(c, vec3(0.299,0.587,0.114));
      c = mix(vec3(l), c, uSat); c = mix(c, vec3(l), uDesat);
      c *= vec3(1.0 + uWarm*0.035, 1.0, 1.0 - uWarm*0.05) * uTint;
      if (uGradeOn > 0.5) {
        c = uGain * (c + uLift * (1.0 - c));
        c = pow(max(c, vec3(0.0)), 1.0 / uGamma);
        float L = dot(c, vec3(0.2126, 0.7152, 0.0722));
        float hw = smoothstep(uSplitBal - 0.35, uSplitBal + 0.35, L);
        vec3 sh = uSplitShadow - dot(uSplitShadow, vec3(0.2126, 0.7152, 0.0722)), hi = uSplitHigh - dot(uSplitHigh, vec3(0.2126, 0.7152, 0.0722));
        c += uSplitAmt * mix(sh, hi, hw);
      }
      c = (c - 0.5)*uContrast + 0.5;
      float v = smoothstep(0.95, 0.25, length(d*vec2(1.0, 1.15)));
      c *= mix(1.0 - uVig, 1.0, v);
      if (uGrainSmooth > 0.5) {
        // native resolution: the 720x1280 grain grid, bilinearly interpolated exactly as the q 0.6667 upscale did it
        vec2 g = vUv * uGrainRes - 0.5; vec2 i0 = floor(g), f = g - i0;
        float n = mix(mix(hash(i0), hash(i0 + vec2(1.0, 0.0)), f.x), mix(hash(i0 + vec2(0.0, 1.0)), hash(i0 + vec2(1.0, 1.0)), f.x), f.y);
        c += (n - 0.5)*uGrain;
      } else c += (hash(floor(vUv*uGrainRes))-0.5)*uGrain;
      gl_FragColor = vec4(c, 1.0);
    }`,
});
composer.addPass(grade);

// Dense bokeh (same uniforms as three's BokehShader): 64 taps on a golden-angle spiral with the same radius (0.4 x CoC)
// and the same ring-heavy radial weighting (r = 0.4 u^0.25 matches the 41-tap kernel's second moment), so the blur has the
// same size without the tap rings that show at native resolution. uAware = 1 switches to a depth-aware gather: sharp
// subjects do not halo onto a blurred background and a blurred foreground spills over the subject behind it.
const DENSE_BOKEH = `
  #include <common>
  varying vec2 vUv;
  uniform sampler2D tColor; uniform sampler2D tDepth;
  uniform float maxblur; uniform float aperture; uniform float nearClip; uniform float farClip; uniform float focus; uniform float aspect;
  uniform float uAware;
  #include <packing>
  float getDepth(const in vec2 p) {
    #if DEPTH_PACKING == 1
    return unpackRGBAToDepth(texture2D(tDepth, p));
    #else
    return texture2D(tDepth, p).x;
    #endif
  }
  float getViewZ(const in float depth) {
    #if PERSPECTIVE_CAMERA == 1
    return perspectiveDepthToViewZ(depth, nearClip, farClip);
    #else
    return orthographicDepthToViewZ(depth, nearClip, farClip);
    #endif
  }
  float coc(float z) { return clamp((focus + z) * aperture, -maxblur, maxblur); }
  void main() {
    vec2 ac = vec2(1.0, aspect);
    float zc = getViewZ(getDepth(vUv));
    float cc = coc(zc);
    vec4 col = texture2D(tColor, vUv);
    float wsum = 1.0;
    if (uAware < 0.5) {
      for (int i = 0; i < 64; i++) {
        float fi = float(i) + 0.5, r = BK_R * pow(fi / 64.0, BK_P), a = fi * 2.39996323;
        col += texture2D(tColor, vUv + vec2(cos(a), sin(a)) * r * ac * cc);
      }
      wsum += 64.0;
    } else {
      float px = 1.0 / float(textureSize(tColor, 0).x);
      float ra = 0.4 * abs(cc);
      for (int i = 0; i < 48; i++) {
        float fi = float(i) + 0.5, rho = ra * sqrt(fi / 48.0), a = fi * 2.39996323;
        vec2 uv = vUv + vec2(cos(a), sin(a)) * rho * ac;
        float zt = getViewZ(getDepth(uv));
        float w = zt > zc + 0.02 ? clamp((0.4 * abs(coc(zt)) - rho) / px + 0.5, 0.0, 1.0) : 1.0;
        col += texture2D(tColor, uv) * w; wsum += w;
      }
      float R = 0.4 * maxblur;
      for (int i = 0; i < 16; i++) {
        float fi = float(i) + 0.5, rho = R * sqrt(fi / 16.0), a = fi * 2.39996323 + 1.1;
        vec2 uv = vUv + vec2(cos(a), sin(a)) * rho * ac;
        float zt = getViewZ(getDepth(uv));
        float w = zt > zc + 0.02 ? 0.6 * clamp((0.4 * abs(coc(zt)) - rho) / px + 0.5, 0.0, 1.0) : 0.0;
        col += texture2D(tColor, uv) * w; wsum += w;
      }
    }
    gl_FragColor = col / wsum;
    gl_FragColor.a = 1.0;
  }`;

// ---------- story ----------
const ctx = { THREE, scene, camera, renderer, tl, W, H, wide: WIDE, quality: QUALITY, lights: { hemi, sun, fill, rim }, actors: new Set() };
ctx.actor = (o) => { ctx.actors.add(o); o.visible = false; return o; };
ctx.show = (o) => { o.visible = true; return o; };
// motor version (see MOTOR 2 at the top): set before the story module loads so build() can read Character.motor
Character.motor = Math.max(1, +(tl.settings.motor || 1) || 1);
const mod = await import(`./stories/${tl.settings.story}.js`);
const story = await mod.build(ctx);
const cine = story.cine || {};
const NEW = !!story.cine;
const MOTOR = Math.max(1, +(tl.settings.motor ?? story.motor ?? cine.motor ?? 1) || 1);
Character.motor = MOTOR;
const M2ON = MOTOR >= 2;
const M3ON = MOTOR >= 3; // motor 3 (engine/motor3.js): everything motor 2 does, plus the layers described there
if (M3ON) Character.m3 = M3.M3;

if (M2ON) {
  // motor 2 grade: motion blur along each pixel's own screen velocity (tVel, the velocity pass below: what the camera
  // follows stays sharp, what crosses the frame smears; pixels with no geometry get the camera's rotation), plus a story
  // blur (uBlurVec) or a push-through (uZoom, radial) when there is no velocity pass. 32 tent-weighted taps jittered per
  // pixel (interleaved gradient noise): a smear, never a few ghost copies. A tap on something nearer than the pixel counts
  // only if its own smear reaches the pixel: a still face over a panning background never bleeds outwards, while a zoom
  // (every pixel moving, a little less towards the centre) still smears the whole frame.
  Object.assign(grade.uniforms, { uBlurVec: { value: new THREE.Vector2() }, uZoom: { value: 0 }, tVel: { value: null }, uVelOn: { value: 0 }, uVelCap: { value: 0.03 },
    uVelScale: { value: 0.125 }, uVelDebug: { value: qs.get('veldebug') === '1' ? 1 : 0 }, uInvVP: { value: new THREE.Matrix4() }, uPVP: { value: new THREE.Matrix4() }, uNVP: { value: new THREE.Matrix4() } });
  grade.material.uniforms = grade.uniforms;
  grade.material.fragmentShader = grade.material.fragmentShader
    .replace('uniform vec3 uLift, uGamma, uGain, uSplitShadow, uSplitHigh;', `uniform vec3 uLift, uGamma, uGain, uSplitShadow, uSplitHigh; uniform vec2 uBlurVec; uniform float uZoom;
    uniform sampler2D tVel; uniform float uVelOn, uVelCap, uVelScale, uVelDebug; uniform mat4 uInvVP, uPVP, uNVP;
    vec2 skyVel(vec2 uv) {
      vec2 n = uv * 2.0 - 1.0; vec4 a = uInvVP * vec4(n, 1.0, 1.0), b = uInvVP * vec4(n, -1.0, 1.0);
      vec3 dir = a.xyz / a.w - b.xyz / b.w; vec4 p = uPVP * vec4(dir, 0.0), q = uNVP * vec4(dir, 0.0);
      return (p.w > 1e-5 && q.w > 1e-5) ? (q.xy / q.w - p.xy / p.w) * uVelScale : vec2(0.0);
    }`)
    .replace('if (uBlur > 0.0005) { c = vec3(0.0); for (int i = 0; i < 14; i++) { float f = float(i) / 13.0 - 0.5; c += tap(vUv + vec2(f * uBlur, 0.0), d); } c /= 14.0; }',
      `vec2 vc = vec2(0.0); float zc = 1e6;
      if (uVelOn > 0.5) {
        vec4 V = texture2D(tVel, vUv);
        if (V.a > 0.5) { vc = V.xy; zc = V.z; } else vc = skyVel(vUv);
        float L = length(vc); if (L > uVelCap) vc *= uVelCap / L;
      }
      vec2 bdir = vc + uBlurVec + d * uZoom;
      if (length(bdir) > 0.0012) {
        float jit = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
        c = vec3(0.0); float ws = 0.0;
        for (int i = 0; i < 32; i++) {
          float f = (float(i) + jit) / 32.0 - 0.5, wt = 1.0 - abs(f) * 1.6; vec2 uv = vUv + bdir * f;
          // a tap on something nearer counts only as far as its own smear reaches this pixel
          if (uVelOn > 0.5) { vec4 S = texture2D(tVel, uv); if (S.a > 0.5 && S.z < zc * 0.97 - 0.02) wt *= clamp(0.5 * length(S.xy) / max(length(bdir * f), 1e-5), 0.0, 1.0); }
          c += tap(uv, d) * wt; ws += wt;
        }
        c = ws > 1e-3 ? c / ws : tap(vUv, d);
      }`)
    // ?veldebug=1: the velocity field instead of the picture (r, g = x, y velocity around grey; b = length / cap)
    .replace('gl_FragColor = vec4(c, 1.0);', 'gl_FragColor = vec4(c, 1.0); if (uVelDebug > 0.5) gl_FragColor = vec4(0.5 + vc * 8.0, length(vc) / uVelCap, 1.0);');
  if (!grade.material.fragmentShader.includes('bdir') || !grade.material.fragmentShader.includes('skyVel')) console.error('motor 2: grade shader patch failed');
  grade.material.needsUpdate = true;
}

// ---------- motor 2: the velocity pass (per-pixel motion blur) ----------
// Every opaque mesh is drawn once more with its world matrix one frame before and after t (sampled by the temporal window,
// below) and the camera of those frames: rg = its screen velocity in uv over a 180-degree shutter, b = its depth, a = 1.
// Sprites, points, lines and see-through layers that do not write depth (glows, dust, the '|' wipe) are left out: they
// take the velocity of what is behind them. Outlines are extruded like toon.js draws them, with their mesh's motion.
// Opt-out: cine.motionBlur = false (then only the transitions' analytic blur, as before).
const VEL = { on: false, stamp: 0, hp: false, hn: false, VPp: new THREE.Matrix4(), VPn: new THREE.Matrix4(), Mp: new Map(), Mn: new Map() };
let velPass = null, velMat = null;
if (M2ON && cine.motionBlur !== false) {
  const velRT = new THREE.WebGLRenderTarget(W * QUALITY, H * QUALITY, { type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: true });
  const U = { uPM: { value: new THREE.Matrix4() }, uNM: { value: new THREE.Matrix4() }, uPVP: { value: VEL.VPp }, uNVP: { value: VEL.VPn }, uScale: { value: 0.125 }, uSkip: { value: 0 }, uThick: { value: 0 } };
  velMat = new THREE.ShaderMaterial({
    uniforms: U,
    vertexShader: `uniform mat4 uPM, uNM, uPVP, uNVP; uniform float uSkip, uThick; varying vec4 vP, vN; varying float vZ;
      void main() {
        vec4 p = vec4(position, 1.0); vec3 nn = normal;
        #ifdef USE_INSTANCING
          p = instanceMatrix * p; nn = mat3(instanceMatrix) * nn;
        #endif
        vec4 mv = modelViewMatrix * p;
        if (uThick > 0.0) mv.xyz += normalize(normalMatrix * nn) * uThick * clamp(-mv.z / 2.6, 0.6, 3.0);
        gl_Position = uSkip > 0.5 ? vec4(2.0, 2.0, 2.0, 1.0) : projectionMatrix * mv;
        vP = uPVP * (uPM * p); vN = uNVP * (uNM * p); vZ = -mv.z;
      }`,
    fragmentShader: `uniform float uScale; varying vec4 vP, vN; varying float vZ;
      void main() {
        vec2 v = (vP.w > 1e-4 && vN.w > 1e-4) ? (vN.xy / vN.w - vP.xy / vP.w) * uScale : vec2(0.0);
        gl_FragColor = vec4(v, vZ, 1.0);
      }`,
  });
  // per object: its own face culling and depth test, its matrices, or nothing drawn
  velMat.onBeforeRender = (r, sc, cam, geo, o, group) => {
    let m = o.material; if (Array.isArray(m)) m = m[group && group.materialIndex != null ? group.materialIndex : 0] || m[0];
    const skip = !m || o.isSprite || o.isPoints || o.isLine || (m.transparent && m.depthWrite === false) || m.colorWrite === false || !!(o.userData && o.userData.noVel);
    U.uSkip.value = skip ? 1 : 0;
    velMat.side = m ? m.side : THREE.FrontSide; velMat.depthTest = !m || m.depthTest !== false;
    U.uThick.value = !skip && o.userData && o.userData.outline && m.uniforms && m.uniforms.thickness ? m.uniforms.thickness.value : 0;
    const a = VEL.hp && VEL.Mp.get(o), b = VEL.hn && VEL.Mn.get(o);
    U.uPM.value.copy(a && a.s === VEL.stamp ? a.m : o.matrixWorld); U.uNM.value.copy(b && b.s === VEL.stamp ? b.m : o.matrixWorld);
    velMat.uniformsNeedUpdate = true;
  };
  velPass = new Pass(); velPass.needsSwap = false;
  velPass.setSize = (w, h) => velRT.setSize(w, h);
  const _cc = new THREE.Color();
  velPass.render = (renderer) => {
    if (!VEL.on) return;
    const ov = scene.overrideMaterial, bg = scene.background, au = renderer.shadowMap.autoUpdate, ca = renderer.getClearAlpha();
    renderer.getClearColor(_cc);
    scene.overrideMaterial = velMat; scene.background = null; renderer.shadowMap.autoUpdate = false;
    renderer.setRenderTarget(velRT); renderer.setClearColor(0x000000, 0); renderer.clear(); renderer.render(scene, camera);
    scene.overrideMaterial = ov; scene.background = bg; renderer.shadowMap.autoUpdate = au; renderer.setClearColor(_cc, ca);
  };
  composer.insertPass(velPass, composer.passes.indexOf(grade));
  grade.uniforms.tVel.value = velRT.texture;
}

// ---------- motor 2: character lighting ----------
// (1) a toon rim: the characters' and actors' toon materials get a thin, hard-edged fresnel band on the silhouette side
//     that faces the set's rim light (its colour, scaled by its intensity and by how much it comes from behind), just
//     inside the black outline: the subject separates from the background like a back-lit film character.
// (2) the key is "cheated" in close shots: when the camera is close (medium close-up or tighter) and the sun comes from
//     within 32 degrees of the lens axis (flat, unmodelled face), it is swung round to 32 degrees on the side it already
//     leans to, so one cheek turns and the face gets volume. Wide shots keep the set's real sun. The swing is decided
//     once per camera part, with the camera of the part's middle frame (a pure function of the part, the same in every
//     render process): the light never travels with the camera inside a shot, and the shadow texels snap along it.
// (3) option cine.steps = 5: the characters' toon ramp gets 5 bands instead of 4 (softer modelling on faces and bodies).
// Opt-outs: cine.rim = false | number (strength x), cine.keyCheat = false, material.userData.noRim = true.
const RIMU = { uRimCol: { value: new THREE.Color() }, uRimDir: { value: new THREE.Vector3(0, 1, -1) }, uRimAmt: { value: 0 } };
const RIM_ON = M2ON && cine.rim !== false, CHEAT_ON = M2ON && cine.keyCheat !== false;
const RIM_GLSL = `
  {
    vec3 rn = normalize(normal), rv = normalize(vViewPosition);
    float fr = 1.0 - clamp(dot(rn, rv), 0.0, 1.0);
    vec2 rd = uRimDir.xy; float rl = length(rd);
    float side = rl > 1e-3 ? dot(normalize(rn.xy + vec2(1e-5)), rd / rl) : 1.0;
    float rm = smoothstep(0.66, 0.71, fr) * smoothstep(-0.2, 0.25, side);
    rm *= smoothstep(0.0015, 0.005, length(fwidth(rn)));  // only where the surface curves away (a silhouette), never on a flat face seen edge-on (a hat brim)
    outgoingLight += uRimAmt * rm * uRimCol * mix(vec3(1.0), diffuseColor.rgb, 0.45);
  }`;
const rimPatched = new WeakSet();
let GRAD5 = null;
function patchRim() {
  const steps5 = M2ON && cine.steps === 5;
  if (!RIM_ON && !steps5) return;
  if (steps5 && !GRAD5) {
    GRAD5 = new THREE.DataTexture(new Uint8Array([88, 145, 192, 230, 255]), 5, 1, THREE.RedFormat);
    GRAD5.minFilter = GRAD5.magFilter = THREE.NearestFilter; GRAD5.needsUpdate = true;
  }
  const roots = [...Character.all.map((c) => c.root), ...ctx.actors];
  for (const root of roots) if (root) root.traverse((o) => {
    if (!o.isMesh || (o.userData && o.userData.outline)) return;
    for (const m of Array.isArray(o.material) ? o.material : [o.material]) {
      if (!m || !m.isMeshToonMaterial || rimPatched.has(m)) continue;
      if (steps5 && m.gradientMap === gradientMap()) { m.gradientMap = GRAD5; m.needsUpdate = true; }
      if (!RIM_ON || m.transparent || (m.userData && m.userData.noRim)) continue;
      rimPatched.add(m);
      const prev = m.onBeforeCompile, pk = m.customProgramCacheKey;
      m.onBeforeCompile = function (sh, r) {
        if (prev) prev.call(this, sh, r);
        Object.assign(sh.uniforms, RIMU);
        sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uRimCol, uRimDir; uniform float uRimAmt;')
          .replace('#include <opaque_fragment>', RIM_GLSL + '\n#include <opaque_fragment>');
      };
      m.customProgramCacheKey = function () { return (pk ? pk.call(this) : '') + '|m2rim'; };
      m.needsUpdate = true;
    }
  });
}
const _ld = new THREE.Vector3(), _lf = new THREE.Vector3();
function rimUniforms() {
  if (!RIM_ON) return;
  const d = lightDir(rim); _ld.copy(d).transformDirection(camera.matrixWorldInverse);   // towards the light, view space
  const back = clamp((-_ld.z + 0.2) / 0.6, 0, 1);                                      // 1 = behind the subject
  RIMU.uRimDir.value.copy(_ld);
  RIMU.uRimCol.value.copy(rim.color);
  RIMU.uRimAmt.value = 0.34 * (rim.userData.base ?? rim.intensity) * back * (typeof cine.rim === 'number' ? cine.rim : 1);
}
// the swing (radians about the vertical) the key needs for this camera (the current `camera`): 0 = keep the set's sun
function cheatSwing(cam) {
  if (!CHEAT_ON || sun.userData.cam) return 0;
  const dist = cam.pos.distanceTo(cam.look), halfH = dist * Math.tan(camera.fov * Math.PI / 360);
  const k = 1 - smooth(clamp((halfH - 0.75) / 0.6, 0, 1));                            // 1 = MCU or tighter, 0 = medium shot
  if (k <= 0) return 0;
  const d = sun.userData.dir; camera.getWorldDirection(_lf);
  const az = Math.atan2(d.x, d.z), toCam = Math.atan2(-_lf.x, -_lf.z);
  let th = az - toCam; th = Math.atan2(Math.sin(th), Math.cos(th));                    // the key's angle from the lens axis
  const MIN = 32 * Math.PI / 180;
  if (Math.abs(th) >= MIN) return 0;
  // to the side it already leans to (smoothly across the axis, so two parts that straddle it never differ by a flip)
  return (MIN * Math.tanh(th / 0.05) - th) * k;
}
// the swing of the camera part holding t, from the part's middle frame (posed here, before the frame itself is posed)
const cheatCache = new Map();
function cheatOfPart(seg, t) {
  if (!CHEAT_ON) return 0;
  const [a, b] = partOf(seg, t), key = seg.idx + '|' + a.toFixed(4);
  if (cheatCache.has(key)) return cheatCache.get(key);
  let tm = Math.round((a + b) / 2 * 30) / 30; if (tm < a || tm >= b) tm = a;
  for (const k of [2, 1]) if (tm - k * FR >= a - 1e-6) poseOnce(tm - k * FR, seg);   // the frames before it, as in a render
  const P = poseOnce(tm, seg); camera.updateMatrixWorld();
  const sw = cheatSwing(P.cam);
  cheatCache.set(key, sw);
  return sw;
}
// the key's direction at this frame: the set's sun turned by the part's swing (null = no swing)
function cheatDir(sw) {
  if (!sw || sun.userData.cam) return null;
  const d = sun.userData.dir, a2 = Math.atan2(d.x, d.z) + sw, h = Math.hypot(d.x, d.z);
  return new THREE.Vector3(Math.sin(a2) * h, d.y, Math.cos(a2) * h).normalize();
}

let DENSE = false;
if (HIQ || NEW || qs.get('bokeh') === 'dense') {
  DENSE = true;
  bokeh.materialBokeh.fragmentShader = DENSE_BOKEH.replace('BK_R', qs.get('bkr') || '0.4').replace('BK_P', qs.get('bkp') || '0.25');
  bokeh.materialBokeh.needsUpdate = true;
}

const ov = document.getElementById('ov');
const overlay = new Overlay(ov, TL3 || tl);
const cards = M2ON ? new Cards(ov, tl, story.cards || {}, story.css || '', CLK ? { motor: MOTOR, clock: CLK } : { motor: MOTOR }) : new Cards(ov, tl, story.cards || {}, story.css || '');

// shot segments: the first one starts at 0
const camCues = tl.cues.filter((c) => c.name === 'cam');
// motor 2 cut suffixes: ! whip, ~ cut in motion, ^ push-through, | foreground wipe (motor 1 knows only !)
const TRANS_RE = /^(.*?)([!~^|])$/;
const segs = camCues.map((c, i) => {
  const tm = M2ON ? String(c.arg).match(TRANS_RE) : null;
  const whip = M2ON ? !!tm && tm[2] === '!' : String(c.arg).endsWith('!');
  const name = M2ON ? (tm ? tm[1] : String(c.arg)) : String(c.arg).replace('!', '');
  if (!story.shots[name]) console.warn('story: unknown shot', name);
  return { idx: i, t0: i === 0 ? 0 : c.t, t1: camCues[i + 1] ? camCues[i + 1].t : tl.duration, name, whip, dir: i % 2 ? 1 : -1, def: story.shots[name] || {},
    ...(M2ON ? { trans: tm ? tm[2] : '' } : {}) };
});
if (!segs.length) segs.push({ idx: 0, t0: 0, t1: tl.duration, name: null, whip: false, dir: -1, def: {} });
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

// cut-in-motion eases (engine/shot.js has the same set) for object cams that name them
const hermite = (v0, v1) => (u) => { const u2 = u * u, u3 = u2 * u; return v0 * u + (3 - 2 * v0 - v1) * u2 + (v0 + v1 - 2) * u3; };
const cutInBase = hermite(1.5, 0);
const EASE = {
  linear: (x) => x, io: (x) => 0.5 - 0.5 * Math.cos(Math.PI * x), out: (x) => 1 - Math.pow(1 - x, 3),
  in: (x) => x * x * x, smooth,
  lin: (x) => x, drift: (x) => x, cutIn: (x) => cutInBase(x) + 2.5 * x * x * x * (1 - x) * (1 - x), cutOut: (x) => 1 - cutInBase(1 - x), glide: hermite(0.6, 0.6),
};
const hn = (t, s) => Math.sin(t * 1.3 + s) * 0.6 + Math.sin(t * 2.9 + s * 2.1) * 0.3 + Math.sin(t * 6.1 + s * 0.7) * 0.1;
const HAND = { locked: 0, calm: 0.006, operator: 0.012, run: 0.03 };
const handAmp = (h) => (typeof h === 'string' ? HAND[h] ?? 0.012 : h ?? 0.012);

function evalCam(def, c) {
  const cam = def.cam || { pos: [0, 2, 8], look: [0, 1, 0] };
  if (typeof cam === 'function') {
    const r = cam(c);
    return { pos: V3(r.pos), look: V3(r.look), fov: r.fov ?? 40, roll: r.roll || 0 };
  }
  const k = (EASE[cam.ease || 'io'] || EASE.io)(clamp(c.u, 0, 1));
  const pos = V3(cam.pos).lerp(V3(cam.to || cam.pos), k);
  const look = V3(cam.look).lerp(V3(cam.lookTo || cam.look), k);
  return { pos, look, fov: lerp(cam.fov ?? 40, cam.fovTo ?? cam.fov ?? 40, k), roll: cam.roll || 0 };
}

// ---------- word anchors: c.word('disparo') = time the word starts inside this shot ----------
const normW = (s) => String(s).toLowerCase().replace(/[¡!¿?.,;:…"«»()[\]{}*'’‘“”—–-]/g, '').trim();
const stripW = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '');
const wordCache = new Map(), warned = new Set();
function findWord(text, n, t0, t1, end) {
  const key = `${text}|${n}|${t0}|${t1}|${end}`;
  if (wordCache.has(key)) return wordCache.get(key);
  const q = normW(text).split(/\s+/).filter(Boolean), Wd = tl.words || [];
  let res = null;
  for (let pass = 0; pass < 2 && res == null && q.length; pass++) {
    const f = pass ? (x) => stripW(normW(x)) : normW, qq = pass ? q.map(stripW) : q;
    let hit = 0;
    for (let i = 0; i + qq.length <= Wd.length; i++) {
      if (Wd[i].start < t0 - 0.05 || Wd[i].start >= t1) continue;
      let ok = true; for (let k = 0; k < qq.length; k++) if (f(Wd[i + k].text) !== qq[k]) { ok = false; break; }
      if (ok && hit++ === n) { res = end ? Wd[i + qq.length - 1].end : Wd[i].start; break; }
    }
  }
  if (res == null) { if (!warned.has(key)) { warned.add(key); console.warn(`story: word "${text}"${n ? ' #' + n : ''} not found in shot ${t0.toFixed(2)}-${t1.toFixed(2)}`); } res = t0; }
  wordCache.set(key, res);
  return res;
}

const firstCue = (name, a, b) => tl.cues.find((x) => x.name === name && x.t >= a - 1e-6 && x.t < b);
function makeC(t, seg) {
  const dur = Math.max(0.5, seg.t1 - seg.t0);
  const c = {
    t, s: t - seg.t0, u: (t - seg.t0) / dur, dur, shot: seg.name,
    cue: (n) => { const x = firstCue(n, seg.t0, seg.t1); return x ? x.t : null; },
    since: (n) => { const x = firstCue(n, seg.t0, seg.t1); return x && t >= x.t ? t - x.t : -1; },
    word: (text, n = 0, o = {}) => (o.any ? findWord(text, n, 0, Infinity, false) : findWord(text, n, seg.t0, seg.t1, false)),
    wordEnd: (text, n = 0, o = {}) => (o.any ? findWord(text, n, 0, Infinity, true) : findWord(text, n, seg.t0, seg.t1, true)),
    shake: 0, flash: 0, chroma: 0, blur: 0, focus: null, fade: 0, _hit: 0,
    // motor 2: c.hit(t0, amp = 1) = an impact at t0: a camera jolt at 8-14 Hz in rotation that dies out in ~0.25 s
    hit(t0, amp = 1) { if (t >= t0 - 1e-6 && t - t0 < 1.5) this._hit += amp * Math.exp(-(t - t0) / 0.25) * Math.min(1, (t - t0 + 0.034) / 0.034); },
    // motor 2: c.keep(obj | character, ...) = leave these alone in the pop smoother around this frame (a snap you want)
    keep: (...objs) => { if (KEEP) for (const o of objs) if (o) KEEP.add(o.root && o.root.isObject3D ? o.root : o); },
    // c.mark(name, t0) = the visual event `name` happens at t0 (returns t0, so it can stand in for the time it marks).
    // node scripts/render.mjs build/X --events writes every mark to build/X/events.json and audio_story.py places the
    // sound with ev('name', n): one source of truth for picture and sound (scripts/avsync.py measures what is left)
    mark: (name, t0) => { if (MARKS && Number.isFinite(+t0)) MARKS.push([String(name), +t0]); return t0; },
    // c.key(obj, ...) = these objects matter in this frame (motor 3: the automatic caption height keeps off them, as off
    // the faces); returns the first one. A no-op in motors 1 and 2
    key: (...objs) => { if (KEYS) for (const o of objs) if (o) KEYS.add(o.root && o.root.isObject3D ? o.root : o); return objs[0]; },
  };
  // motor 3: c.sway / c.bob / c.spin / c.flicker / c.idle (engine/motor3.js addHelpers)
  if (M3ON) M3.addHelpers(c, t);
  return c;
}
let MARKS = null; // window.collectEvents / the motor 2 window: the c.mark calls of the frames being evaluated
let KEYS = null;  // motor 3, while the caption heights are decided: the c.key objects of the frame being posed
let KEEP = null; // motor 2: the objects the story asked to keep (c.keep) in the frames of the current window

// ---------- whip direction from the yaw change (story.cine.whip = 'yaw'), computed once at load ----------
if (cine.whip === 'yaw') {
  const fwdAt = (seg, t) => { const c = makeC(t, seg); const r = evalCam(seg.def, c); return r.look.sub(r.pos).setY(0).normalize(); };
  for (let i = 1; i < segs.length; i++) {
    const s = segs[i]; if (!s.whip && !(M2ON && (s.trans === '~' || s.trans === '|'))) continue;
    try {
      const f0 = fwdAt(segs[i - 1], s.t0 - 1 / 60), f1 = fwdAt(s, s.t0 + 1 / 60);
      const cr = f0.z * f1.x - f0.x * f1.z; // +: the new view is to the left (camera turns left = +yaw)
      if (Math.abs(cr) > 0.02) s.dir = cr > 0 ? 1 : -1;
    } catch (e) { /* keep the alternating fallback */ }
  }
}
// hand-held phase per shot (story.cine.sway = 'shot' or a numeric story seed); 0 = the shared curve old stories use
const swaySeed = (seg) => (cine.sway == null || cine.sway === false ? 0 : 10 + seg.idx * 7.31 + (typeof cine.sway === 'number' ? cine.sway * 3.17 : 0));

// ---------- sets ----------
let curSet = null, curEnv = {}, curSetDef = {};
const v3 = (x) => (Array.isArray(x) ? new THREE.Vector3(...x) : new THREE.Vector3(x, x, x));
const ROLE = { key: [-0.55, 0.85, 0.75], fill: [-1.0, 0.3, 0.55], rim: [1.0, 0.75, 0.45] };
function setLight(L, e, role) {
  const [col, I, d, side, r] = e;
  L.color.set(col); L.intensity = I; L.userData.base = I;
  if (d === 'cam') { const w = Array.isArray(r) ? r : ROLE[r || role]; L.userData.cam = [w[0], w[1], w[2] * (side ?? 1)]; L.userData.dir = new THREE.Vector3(0, 1, 0); }
  else { L.userData.cam = null; L.userData.dir = new THREE.Vector3(...d).normalize(); }
}
function applySet(name) {
  if (name === curSet) return;
  curSet = name;
  const set = story.sets[name] || {};
  curSetDef = set;
  for (const s of Object.values(story.sets)) if (s.group) s.group.visible = false;
  if (set.group) set.group.visible = true;
  const e = set.env || {};
  curEnv = e;
  const [fc, fn, ff] = e.fog || ['#e8cfae', 60, 420];
  scene.fog.color.set(fc); scene.fog.near = fn; scene.fog.far = ff;
  scene.background.set(e.bg || fc);
  const [hs, hg, hi] = e.hemi || ['#d6e4ff', '#7a5a3a', 1.0];
  hemi.color.set(hs); hemi.groundColor.set(hg); hemi.intensity = hi;
  setLight(sun, e.sun || ['#ffd7a0', 3.0, [20, 26, -30]], 'key');
  sun.castShadow = sun.intensity > 0.05 && e.shadows !== false;
  setLight(fill, e.fill || ['#ffe8cf', 1.1, [4, 8, 20]], 'fill');
  setLight(rim, e.rim || ['#ffd2a0', 0.7, [-20, 12, -24]], 'rim');
  renderer.toneMappingExposure = e.exposure ?? 1.05;
  grade.uniforms.uSat.value = e.sat ?? 1.1;
  grade.uniforms.uWarm.value = e.warm ?? 1;
  grade.uniforms.uVig.value = e.vig ?? 0.3;
  grade.uniforms.uTint.value.set(e.tint || '#ffffff');
  bloom.strength = e.bloom ?? 0.3;
  bloom.threshold = e.bloomThreshold ?? 1.6;
  bloom.radius = e.bloomRadius ?? 0.5;
  sun.shadow.radius = e.shadowRadius ?? 1;
  sun.shadow.intensity = e.shadowIntensity ?? 1;
  // grade: lift/gamma/gain, contrast, split-toning (all neutral unless env.grade is set)
  const g = e.grade, U = grade.uniforms;
  U.uContrast.value = g?.contrast ?? 1.05;
  U.uGradeOn.value = g ? 1 : 0;
  U.uLift.value.copy(v3(g?.lift ?? 0)); U.uGamma.value.copy(v3(g?.gamma ?? 1)); U.uGain.value.copy(v3(g?.gain ?? 1));
  U.uSplitShadow.value.set(g?.split?.shadow || '#808080'); U.uSplitHigh.value.set(g?.split?.high || '#808080');
  U.uSplitAmt.value = g?.split?.amt ?? 0; U.uSplitBal.value = g?.split?.balance ?? 0.5;
  // motor 3: one grade for the whole video (engine/motor3.js lookFor): the common tone curve, a share of the set's colour
  if (M3ON) { const L = look3(); if (L) M3.applyLook(U, M3.lookFor(e, L)); }
  if (set.apply) set.apply();
}
// motor 3: the video's common look, from the sets weighted by their screen time (cine.look overrides, false = off)
let LOOK3;
function look3() {
  if (LOOK3 !== undefined) return LOOK3;
  if (cine.look === false) return (LOOK3 = null);
  const w = new Map();
  for (const sg of segs) {
    let name = sg.def.set;
    try { if (typeof name === 'function') name = name(makeC((sg.t0 + sg.t1) / 2, sg)); } catch (e) { name = null; }
    if (name == null || !story.sets[name]) continue;
    w.set(name, (w.get(name) || 0) + Math.max(0, sg.t1 - sg.t0));
  }
  const list = [...w].map(([n, x]) => ({ env: story.sets[n].env || {}, w: x }));
  return (LOOK3 = list.length ? M3.commonLook(list, typeof cine.look === 'object' ? cine.look : {}) : null);
}

// ---------- lights relative to the camera, flicker, texel-snapped shadows ----------
const _f = new THREE.Vector3(), _r = new THREE.Vector3(), _u = new THREE.Vector3(0, 1, 0);
function lightDir(L) {
  if (!L.userData.cam) return L.userData.dir || new THREE.Vector3(0, 1, 0);
  const [kf, ku, kr] = L.userData.cam;
  camera.getWorldDirection(_f); _r.crossVectors(_f, _u).normalize();
  return new THREE.Vector3().addScaledVector(_f, kf).addScaledVector(_u, ku).addScaledVector(_r, kr).normalize();
}
const fnoise = (x, s) => Math.sin(x * 1.7 + s) * 0.5 + Math.sin(x * 3.1 + s * 1.9) * 0.3 + Math.sin(x * 7.3 + s * 2.7) * 0.2;
function snapToTexel(at, dir, size) {
  const z = dir.clone().normalize(); if (Math.abs(z.y) > 0.999) return at;
  const x = new THREE.Vector3().crossVectors(_u, z).normalize(), y = new THREE.Vector3().crossVectors(z, x);
  const tx = 2 * size / sun.shadow.mapSize.x, ax = at.dot(x), ay = at.dot(y);
  return at.clone().addScaledVector(x, Math.round(ax / tx) * tx - ax).addScaledVector(y, Math.round(ay / tx) * tx - ay);
}

// ---------- actors (contract C1: root.userData.actor = { head, R, char }) ----------
function actorRoots() {
  const out = [];
  scene.traverseVisible((o) => { if (o.userData && (o.userData.actor || o.userData.char || o.userData.contact)) out.push(o); });
  return out;
}
const actorInfo = (o) => {
  const A = o.userData.actor;
  if (A && A.head) return A;
  const ch = o.userData.char;
  if (ch && ch.head) return { head: ch.head, R: 0.42 * o.getWorldScale(new THREE.Vector3()).x, char: ch };
  return null;
};

// ---------- contact shadows: soft dark blobs under every visible actor (env.contact > 0) ----------
const CS = { pool: [], tex: null, ray: new THREE.Raycaster(), lists: new Map(), used: 0 };
const DOWN = new THREE.Vector3(0, -1, 0);
function csBlob() {
  if (CS.used >= 64) return null;
  if (!CS.tex) {
    const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
    const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.35, '#d8d8d8'); gr.addColorStop(0.7, '#5a5a5a'); gr.addColorStop(1, '#000000');
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
    CS.tex = new THREE.CanvasTexture(c);
  }
  let m = CS.pool[CS.used];
  if (!m) {
    m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: 0x000000, alphaMap: CS.tex, transparent: true, depthWrite: false, fog: false,
      polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }));
    m.rotation.order = 'YXZ'; m.renderOrder = 1; m.castShadow = false; m.receiveShadow = false; m.userData.noProbe = true;
    scene.add(m); CS.pool.push(m);
  }
  CS.used++; m.visible = true;
  return m;
}
function rayList(name) {
  if (CS.lists.has(name)) return CS.lists.get(name);
  const list = [], grp = story.sets[name]?.group;
  if (grp) grp.traverse((o) => {
    if (!o.isMesh || o.userData.outline || o.isSprite) return;
    const mt = Array.isArray(o.material) ? o.material[0] : o.material;
    if (!mt || (mt.transparent && (mt.blending === THREE.AdditiveBlending || (mt.opacity ?? 1) < 0.5 || mt.depthWrite === false))) return;
    if (mt.isShaderMaterial && mt.depthWrite === false) return;
    list.push(o);
  });
  CS.lists.set(name, list);
  return list;
}
const visibleChain = (o) => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };
function floorAt(x, y, z) {
  if (typeof curSetDef.floorY === 'function') return curSetDef.floorY(x, z);
  if (typeof curEnv.floor === 'number') return curEnv.floor;
  const list = rayList(curSet);
  if (!list.length) return null;
  CS.ray.set(new THREE.Vector3(x, y, z), DOWN); CS.ray.far = 6;
  for (const h of CS.ray.intersectObjects(list, false)) if (visibleChain(h.object)) return h.point.y;
  return null;
}
const _p = new THREE.Vector3(), _s = new THREE.Vector3(), _q = new THREE.Quaternion(), _e = new THREE.Euler(0, 0, 0, 'YXZ'), _box = new THREE.Box3();
function placeBlob(x, y, z, sx, sz, yaw, op) {
  if (op <= 0.003) return;
  const m = csBlob(); if (!m) return;
  const d = camera.position.distanceTo(_p.set(x, y, z));
  const fogK = scene.fog ? 1 - smooth((d - scene.fog.near) / Math.max(1e-3, scene.fog.far - scene.fog.near)) : 1;
  m.position.set(x, y + 0.004, z); m.rotation.set(-Math.PI / 2, yaw, 0); m.scale.set(sx, sz, 1);
  m.material.opacity = Math.min(1, op * fogK);
}
function updateContacts(k) {
  CS.used = 0;
  if (k > 0) for (const root of actorRoots()) {
    if (root.userData.contact === false) continue;
    root.updateMatrixWorld(true);
    root.getWorldPosition(_p); root.getWorldScale(_s); const s = _s.x;
    root.getWorldQuaternion(_q); _e.setFromQuaternion(_q, 'YXZ'); const yaw = _e.y;
    const A = actorInfo(root), legs = A?.char?.legs;
    if (legs && legs.length && legs.every((L) => L.knee || L.pivot)) {
      const feet = legs.map((L) => (L.knee || L.pivot).localToWorld(new THREE.Vector3(0, -0.33, 0.05)));
      let hMin = Infinity, cx = 0, cz = 0, fy = null;
      for (const f of feet) {
        const fl = floorAt(f.x, f.y + 0.25 * s, f.z) ?? _p.y;
        const h = Math.max(0, f.y - fl); hMin = Math.min(hMin, h); cx += f.x / feet.length; cz += f.z / feet.length; fy = fy == null ? fl : Math.max(fy, fl);
        const fa = Math.pow(clamp(1 - h / (0.7 * s), 0, 1), 1.5), g = 1 + h / s * 0.8;
        placeBlob(f.x, fl, f.z, 0.3 * s * g, 0.42 * s * g, yaw, k * 0.62 * fa);
      }
      const fa = Math.pow(clamp(1 - hMin / (0.9 * s), 0, 1), 1.5), g = 1 + hMin / s * 0.6;
      placeBlob(cx, fy, cz, 1.0 * s * g, 0.78 * s * g, yaw, k * 0.5 * fa);
    } else {
      _box.setFromObject(root);
      if (_box.isEmpty()) continue;
      const cx = (_box.min.x + _box.max.x) / 2, cz = (_box.min.z + _box.max.z) / 2, sx = (_box.max.x - _box.min.x) * 0.9, sz = (_box.max.z - _box.min.z) * 0.9;
      const fl = floorAt(cx, _box.min.y + 0.3, cz) ?? _box.min.y, h = Math.max(0, _box.min.y - fl), ref = Math.max(0.2, Math.min(sx, sz));
      const fa = Math.pow(clamp(1 - h / ref, 0, 1), 1.5), r = typeof root.userData.contact === 'number' ? root.userData.contact : null;
      placeBlob(cx, fl, cz, r ? r * 2 : sx * (1 + h / ref), r ? r * 2 : sz * (1 + h / ref), 0, k * 0.55 * fa);
    }
  }
  for (let i = CS.used; i < CS.pool.length; i++) CS.pool[i].visible = false;
}

// ---------- foreground framing layers (def.fg): dark silhouettes in camera space, blurred by DOF ----------
const FG = new Map();
const tm = (col) => new THREE.MeshToonMaterial({ color: col, fog: false });
function fgBuild(kind, color) {
  // built for the LEFT edge in frame units: y in [-1, 1] = frame height at the layer depth, x in [-0.5625, 0.5625]
  const g = new THREE.Group(), X0 = -0.5625;
  const add = (geo, col, x, y, z = 0, rz = 0, sx = 1, sy = 1) => { const m = new THREE.Mesh(geo, tm(col)); m.position.set(x, y, z); m.rotation.z = rz; m.scale.set(sx, sy, 1); m.castShadow = false; m.receiveShadow = false; g.add(m); return m; };
  const R = (i, k) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
  if (kind === 'jamb') { add(new THREE.BoxGeometry(0.2, 2.6, 0.1), color || '#2a1c14', X0 + 0.04, 0); add(new THREE.BoxGeometry(0.035, 2.6, 0.12), '#1a120c', X0 + 0.15, 0); }
  else if (kind === 'curtain') { const geo = new THREE.PlaneGeometry(0.34, 2.6, 16, 1); const p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 48) * 0.03); geo.computeVertexNormals();
    const m = add(geo, color || '#5a1018', X0 + 0.08, 0); m.material.side = THREE.DoubleSide; }
  else if (kind === 'shoulder') { const s = add(new THREE.SphereGeometry(0.5, 24, 16), color || '#22222c', X0 + 0.12, -1.02); s.scale.set(1.0, 0.62, 0.5);
    const hd = add(new THREE.SphereGeometry(0.3, 24, 16), color || '#1c1c24', X0 + 0.05, -0.42); hd.scale.set(1, 1.05, 0.8); }
  else if (kind === 'crowd') { for (let i = 0; i < 6; i++) { const x = -0.62 + i * 0.25 + (R(i, 1) - 0.5) * 0.08, y = -1.05 + R(i, 2) * 0.12;
    const b = add(new THREE.SphereGeometry(0.17, 18, 12), color || '#16161e', x, y - 0.12); b.scale.set(1.15, 0.7, 0.5);
    add(new THREE.SphereGeometry(0.1, 16, 12), color || '#1a1a22', x + (R(i, 3) - 0.5) * 0.04, y + 0.06); } }
  else if (kind === 'bars') { for (const x of [-0.42, -0.14, 0.14, 0.42]) add(new THREE.CylinderGeometry(0.022, 0.022, 2.6, 10), color || '#26262c', x, 0); }
  else if (kind === 'leaves' || kind === 'branch') {
    const leaf = new THREE.SphereGeometry(0.06, 10, 6);
    if (kind === 'branch') add(new THREE.CylinderGeometry(0.012, 0.02, 1.3, 6), '#2a1e14', X0 + 0.25, 0.75, 0, -0.9);
    const n = kind === 'branch' ? 22 : 30;
    for (let i = 0; i < n; i++) { const a = R(i, 5), x = kind === 'branch' ? X0 + 0.05 + a * 0.75 : X0 + R(i, 6) * 0.5, y = kind === 'branch' ? 1.02 - a * 0.55 + (R(i, 7) - 0.5) * 0.18 : 1.05 - R(i, 7) * 0.55 * (1 - (x - X0) * 1.3);
      const l = add(leaf, ['#1e3a1c', '#244a20', '#183016'][i % 3], x, y, (R(i, 8) - 0.5) * 0.04, R(i, 9) * 6.28); l.scale.set(0.9 + R(i, 10) * 0.5, 2.0 + R(i, 11), 0.4); }
  }
  g.traverse((o) => { o.frustumCulled = false; o.userData.noProbe = true; });
  g.visible = false; scene.add(g);
  return g;
}
function updateFg(spec, c) {
  for (const g of FG.values()) g.visible = false;
  if (!spec) return;
  const list = Array.isArray(spec) ? spec : [spec];
  camera.updateMatrixWorld(); camera.getWorldDirection(_f);
  for (const s of list) {
    const sides = s.side === 'both' ? ['left', 'right'] : [s.side || 'left'];
    for (const side of sides) {
      const key = `${s.kind}|${s.color || ''}|${side}`;
      let g = FG.get(key); if (!g) { g = fgBuild(s.kind, s.color); FG.set(key, g); }
      const depth = s.depth ?? 0.9, hh = depth * Math.tan(camera.fov * Math.PI / 360);
      g.visible = true;
      g.quaternion.copy(camera.quaternion);
      g.position.copy(camera.position).addScaledVector(_f, depth);
      const slide = (s.slide ?? 0) * (c.u - 0.5) * hh * (side === 'right' ? -1 : 1), sway = s.sway ?? (s.kind === 'leaves' || s.kind === 'branch' ? 0.015 : 0);
      g.translateX(slide + (s.x ?? 0) * hh * (side === 'right' ? -1 : 1)); g.translateY((s.y ?? 0) * hh + Math.sin(c.t * 1.3 + depth * 7) * sway * hh);
      g.scale.set(side === 'right' ? -hh : hh, hh, hh);
      g.updateMatrixWorld(true);
    }
  }
}

// ---------- DOF by shot size (def.dof = 'auto') ----------
// head radius on screen in px for a 0.42 m head at the focus distance -> aperture / maxblur
const DOF_TABLE = [[60, 0.0006, 0.006], [120, 0.0012, 0.008], [200, 0.0022, 0.010], [300, 0.0045, 0.013], [420, 0.0075, 0.016], [600, 0.011, 0.02]];
function autoDof(dist, fov, scale = 1) {
  const r = 960 * 0.42 / (Math.max(0.05, dist) * Math.tan(fov * Math.PI / 360));
  let lo = DOF_TABLE[0], hi = DOF_TABLE[DOF_TABLE.length - 1];
  if (r <= lo[0]) return { ap: lo[1] * scale, mb: lo[2], r };
  if (r >= hi[0]) return { ap: hi[1] * scale, mb: hi[2], r };
  for (let i = 0; i < DOF_TABLE.length - 1; i++) if (r >= DOF_TABLE[i][0] && r < DOF_TABLE[i + 1][0]) { lo = DOF_TABLE[i]; hi = DOF_TABLE[i + 1]; break; }
  const k = (r - lo[0]) / (hi[0] - lo[0]);
  return { ap: lerp(lo[1], hi[1], k) * scale, mb: lerp(lo[2], hi[2], k), r };
}

// ---------- the frame ----------
let lastCam = null;
function poseScene(t, seg) {
  const def = seg.def;
  const c = makeC(t, seg);
  applySet(typeof def.set === 'function' ? def.set(c) : def.set);
  for (const a of ctx.actors) a.visible = false;
  if (story.frame) story.frame(t, c);
  if (def.act) def.act(c);
  if (story.after) story.after(t, c);

  // camera
  const cam = evalCam(def, c);
  if (VARY && VARY.size && !VARY_OFF) varyCam(cam, t, seg);
  if (M2ON) { const raw = { pos: cam.pos.clone(), look: cam.look.clone(), fov: cam.fov, roll: cam.roll }; const A = applyCam2(raw, t, seg, c); return { c, cam: A.cam, w: A.w, raw }; }
  const hand = handAmp(def.hand) + c.shake, sd = swaySeed(seg);
  cam.pos.x += hn(t, 1 + sd) * hand; cam.pos.y += hn(t, 2 + sd) * hand;
  cam.look.x += hn(t, 3 + sd) * hand * 0.6; cam.look.y += hn(t, 4 + sd) * hand * 0.6;
  camera.position.copy(cam.pos); camera.lookAt(cam.look);
  const w = whipAt(t);
  camera.rotateZ(cam.roll + hn(t, 5 + sd) * hand * 0.3); camera.rotateY(w.yaw);
  camera.fov = cam.fov; camera.updateProjectionMatrix();
  return { c, cam, w };
}

// ---------- motor 2: the temporal window (engine/motor2.js) ----------
const SMO = M2ON && cine.window !== false && qs.get('window') !== '0'
  ? { ...M2.SMOOTH_DEFAULTS, ...(typeof cine.smooth === 'object' ? cine.smooth : {}), ...(cine.snapOK ? { fast: false } : {}) } : null;
const FR = 1 / 30;
const partCache = new Map();
// the camera part [a, b) holding t: the shot cut at its internal cuts (shot.js parts with cut: true, cam(fn, cuts))
function partOf(seg, t) {
  let b = partCache.get(seg);
  if (!b) {
    let cuts = [];
    const cam = seg.def.cam;
    if (typeof cam === 'function' && typeof cam.cutTimes === 'function') { try { cuts = cam.cutTimes(makeC(seg.t0, seg)).filter((x) => x > seg.t0 + 1e-6 && x < seg.t1 - 1e-6); } catch (e) { cuts = []; } }
    b = [seg.t0, ...cuts.sort((x, y) => x - y), seg.t1]; partCache.set(seg, b);
  }
  let lo = b[0], hi = b[b.length - 1];
  for (let i = 0; i + 1 < b.length; i++) if (t >= b[i] - 1e-6) { lo = b[i]; hi = b[i + 1]; }
  return [lo, hi];
}
let wStamp = 0;
const exprMap = () => { const m = new Map(); for (const ch of Character.all) if (ch._ws === wStamp && ch._req && ch._shown()) m.set(ch, String(ch._req.expr || 'neutral')); return m; };
const camJump = (A, B) => { if (!A || !B) return true; const da = A.pos.distanceTo(B.pos), fa = A.look.clone().sub(A.pos).normalize(), fb = B.look.clone().sub(B.pos).normalize();
  return da > SMO.camPos || fa.angleTo(fb) > SMO.camAng; };
function poseOnce(t, seg) {
  wStamp++; Character._ws = wStamp;
  let P = poseScene(t, seg);
  if (cine.twoPass || qs.get('twopass') === '1') { scene.updateMatrixWorld(); camera.updateMatrixWorld(); wStamp++; Character._ws = wStamp; P = poseScene(t, seg); }
  if (M3ON) { idle3(t); if (SMO) dangles3(t); }
  return P;
}
// motor 3: characters on screen that the story did not pose in this sample (no applyPose) get the rest layer
function idle3(t) {
  for (const ch of Character.all) if (ch.idle3 !== false && ch._pw !== Character._ws && !ch.p.mannequin && ch._shown()) M3.idleLayer(ch, t);
}
// motor 3, in the temporal window: the dangles (hair, ties, coats) of each sample, before it is recorded
function dangles3(t) {
  for (const ch of Character.all) if (ch.dangles.length && ch._req && ch._pw === Character._ws && (ch.life ?? Character.life) && ch._lopt('dangle') && ch._shown()) ch._dangles(t, ch._req, true);
}
const setSec3 = (SEC, k) => { for (const ch of Character.all) ch._secNow = SEC ? SEC.get(ch)?.get(k) || null : null; };
const WSTATS = { frames: 0, pops: 0, morphs: 0 };
// the gaussian-smoothed raw camera at window sample k (radius: the symmetric run of samples around k, up to K), or null
function camSmoothAt(C, k, K, on) {
  let m = 0; if (on) while (m < K && C.has(k + m + 1) && C.has(k - m - 1)) m++;
  if (!m) return null;
  const pos = new THREE.Vector3(), look = new THREE.Vector3(); let fov = 0, roll = 0, ws = 0;
  for (let j = -m; j <= m; j++) { const x = C.get(k + j), w = Math.exp(-j * j / 8); pos.addScaledVector(x.pos, w); look.addScaledVector(x.look, w); fov += x.fov * w; roll += (x.roll || 0) * w; ws += w; }
  pos.divideScalar(ws); look.divideScalar(ws); fov /= ws; roll /= ws;
  return { pos, look, fov, roll };
}
// the world matrices of the visible meshes at a window sample (the velocity pass)
function grabWorld(M) {
  scene.updateMatrixWorld();
  scene.traverseVisible((o) => { if (!o.isMesh) return; let e = M.get(o); if (!e) M.set(o, (e = { m: new THREE.Matrix4(), s: 0 })); e.m.copy(o.matrixWorld); e.s = VEL.stamp; });
}
function poseWindow(t, seg) {
  const def = seg.def, K = SMO.k, [a, b] = partOf(seg, t);
  // the sample k frames of the video away from t (timebase 2: through the clocks, so a trimmed gap is still k frames)
  const T0 = CLK ? CLK.inv(t) : 0, tkOf = CLK ? (k) => (k ? CLK.fwd(T0 + k * FR) : t) : (k) => t + k * FR;
  const sm = def.smooth === false ? null : { ...SMO, ...(typeof def.smooth === 'object' ? def.smooth : {}) };
  // the pop ramps land on the jump's frame, so their start has to be seen a few frames further ahead (pose samples only)
  const KF = sm ? Math.max(K, M2.lookahead(sm)) : K;
  const objs = M2.collectAnimated(scene, [...Character.all.map((c) => c.root), ...ctx.actors]);
  const S = new Map(), E = new Map(), C = new Map(), Qc = new Map(), Pc = new Map();
  // motor 3: a first pass over the frames behind and ahead records the characters' roots (engine/motor3.js secondaryAt);
  // the window below then poses each sample with the follow-through of that history (character.js _poseLife)
  let SEC3 = null;
  if (M3ON && cine.secondary !== false) {
    const R = new Map();
    setSec3(null);
    for (let k = -M3.M3.past; k <= KF; k++) {
      const tk = tkOf(k);
      if (tk < a - 1e-6 || tk >= b - 1e-6 || tk < 0 || tk > tl.duration) continue;
      poseOnce(tk, seg); R.set(k, M3.recordChars(Character.all));
    }
    const ks = []; for (let k = -K; k <= KF; k++) ks.push(k);
    SEC3 = M3.secondaryAt(R, ks);
  }
  const prevMarks = MARKS; MARKS = [];
  KEEP = new Set(); VEL.stamp++;
  // the future first, then the past in order, then t itself: the frame's state is the one a sequential render would leave
  const order = []; for (let k = 1; k <= KF; k++) order.push(k); for (let k = -K; k <= -1; k++) order.push(k);
  for (const k of order) {
    const tk = tkOf(k);
    if (tk < a - 1e-6 || tk >= b - 1e-6 || tk < 0 || tk > tl.duration) continue;
    if (SEC3) setSec3(SEC3, k);
    const P = poseOnce(tk, seg);
    S.set(k, M2.snapshot(objs)); C.set(k, P.raw || P.cam); E.set(k, exprMap());
    if (k > K) continue;
    Qc.set(k, camera.quaternion.clone()); Pc.set(k, P.c);
    if (velPass && (k === 1 || k === -1)) grabWorld(k < 0 ? VEL.Mp : VEL.Mn);
  }
  if (SEC3) setSec3(SEC3, 0);
  const P = poseOnce(t, seg);
  if (M3ON) for (const ch of Character.all) ch._sec3 = ch._secNow || null;   // (kept in _secNow for finish())
  S.set(0, M2.snapshot(objs)); E.set(0, exprMap()); C.set(0, P.raw || P.cam); Qc.set(0, camera.quaternion.clone());
  // the c.mark() events seen in the window, in frames from t (pops next to them stay hard)
  const marks = [...new Set(MARKS.map((m) => m[1]))].map((x) => (CLK ? CLK.inv(x) - T0 : x - t) / FR); MARKS = prevMarks;
  // a camera jump between two samples is a cut the story did not declare: the window stops there
  for (const dir of [1, -1]) for (let k = dir, L = dir > 0 ? KF : K; Math.abs(k) <= L; k += dir) {
    if (!C.has(k) || camJump(C.get(k - dir), C.get(k))) { for (let j = k; Math.abs(j) <= L; j += dir) { S.delete(j); E.delete(j); C.delete(j); Qc.delete(j); } break; }
  }
  for (let k = K + 1; k <= KF; k++) C.delete(k);   // the camera path and the blur use +-K only
  // the author's camera path, gaussian-smoothed (sigma 2 frames, symmetric so a part's first and last frames stay put):
  // kinks between keyed moves and small in-shot jumps turn into curves; the hand-held and the jolts are added after
  const camOn = def.camSmooth !== false && cine.camSmooth !== false;
  let R0 = C.get(0);
  const Sm = camSmoothAt(C, 0, K, camOn);
  if (Sm) {
    const R = C.get(0);
    if (Sm.pos.distanceToSquared(R.pos) > 1e-10 || Sm.look.distanceToSquared(R.look) > 1e-10 || Math.abs(Sm.fov - R.fov) > 1e-6) {
      const A = applyCam2(Sm, t, seg, P.c); P.cam = A.cam; P.w = A.w; R0 = Sm;
    }
  }
  // the camera's rotation over +-1 frame: the chromatic fringe of fast pans and whips
  P.blurVec = blurFromQuats(Qc.get(-1) || camera.quaternion, Qc.get(1) || camera.quaternion, (Qc.has(-1) ? 1 : 0) + (Qc.has(1) ? 1 : 0), camera.fov);
  // the velocity pass: the camera one frame either side exactly as those frames render it (the same smoothed path, with
  // their hand-held, jolts and transitions), then back to t
  VEL.hp = !!velPass && C.has(-1); VEL.hn = !!velPass && C.has(1);
  if (VEL.hp || VEL.hn) {
    for (const k of [-1, 1]) if (C.has(k)) {
      applyCam2(camSmoothAt(C, k, K, camOn) || C.get(k), tkOf(k), seg, Pc.get(k)); camera.updateMatrixWorld();
      (k < 0 ? VEL.VPp : VEL.VPn).multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    }
    applyCam2(R0, t, seg, P.c);
  }
  const keep = KEEP; KEEP = null;
  const S0 = S.get(0);
  if (keep.size) for (const o of keep) o.traverse((x) => S0.delete(x));
  if (sm) { sm.marks = marks; if (WSTATS.debug) { sm.debug = WSTATS.debug = []; } WSTATS.pops += M2.smoothPops(S, K, sm, KF); }
  // fast head turns -> a blink (character.js finish); root acceleration along the facing -> secondary motion (_dangles)
  const S2 = S.get(-2), S2b = S.get(2);
  for (const ch of Character.all) {
    ch._turnBlink = 0; ch._acc = 0;
    const r0 = S0.get(ch.root); if (!r0 || !S2 || !S2b) continue;
    const a = S2.get(ch.root), b = S2b.get(ch.root), ha = S2.get(ch.head), hb = S2b.get(ch.head);
    if (!a || !b) continue;
    const ang = (x, y) => 2 * Math.acos(Math.min(1, Math.abs(x.q[0] * y.q[0] + x.q[1] * y.q[1] + x.q[2] * y.q[2] + x.q[3] * y.q[3])));
    const turn = ang(a, b) + (ha && hb ? ang(ha, hb) : 0); // rad over 4 frames
    ch._turnBlink = Math.max(0, Math.min(1, (turn - 0.3) / 0.25));
    const yaw = ch.root.rotation.y, fx = Math.sin(yaw), fz = Math.cos(yaw);
    ch._acc = ((b.p[0] - 2 * r0.p[0] + a.p[0]) * fx + (b.p[2] - 2 * r0.p[2] + a.p[2]) * fz) / Math.pow(2 * FR, 2); // m/s^2 along the facing
  }
  // expression switches -> the face morphs (character.js finish, motor 2; motor 3: a little longer, the brows first)
  const X = M3ON ? M2.exprSwitches(E, K, 3.0, 1.4) : M2.exprSwitches(E, K);
  for (const ch of Character.all) ch._morph = null;
  for (const [ch, m] of X) { ch._morph = m; WSTATS.morphs++; }
  WSTATS.frames++;
  return P;
}

// ---------- motor 2 camera: organic hand-held (fbm, never periodic), c.shake / c.hit as a real jolt, transitions ----------
// the transition offsets at t: '!' whip (the old yaw profile), '~' cut in motion (a short pan + slide that carries its speed
// across the cut), '^' push-through (zoom in on the way out, still zooming in on the way in), '|' a foreground post passes
const INTRO = cine.intro !== false, BUTTON = cine.button !== false;
const WIPE_T = 0.16, WIPE_W = 1.06; // '|': the post crosses the frame in +-0.16 s and is 6 % wider than it
const LASTW = tl.words && tl.words.length ? tl.words[tl.words.length - 1].end : tl.duration;
function transAt(t) {
  const o = { yaw: 0, slide: 0, push: 0, fovK: 1, wipe: null };
  // the hook: a punch-in from frame 0 (12 % wider, landing on the author's framing at 0.5 s), so the first frame moves
  if (INTRO && t < 0.5) { const u = 1 - Math.max(0, t) / 0.5; o.fovK *= 1 + 0.12 * u * u * u; }
  // the button: after the last word the frame keeps breathing in (5 % tighter by the end), never a frozen last image
  if (BUTTON && t > LASTW + 0.15 && tl.duration - LASTW > 0.6) o.fovK *= 1 - 0.05 * smooth((t - LASTW - 0.15) / (tl.duration - LASTW - 0.15));
  // motor 3: the button's punch-in, 3 % in 0.16 s on the end hit (prepButton)
  if (BTN3 != null && t >= BTN3) { const u = Math.min(1, (t - BTN3) / 0.16); o.fovK *= 1 - 0.03 * (1 - Math.pow(1 - u, 3)); }
  for (const s of segs) {
    if (!s.trans || s.t0 < 0.3) continue;
    const before = s.t0 - t, after = t - s.t0;
    if (s.trans === '!') {
      if (before > 0 && before < 0.12) { const k = 1 - before / 0.12; o.yaw += s.dir * 0.5 * k * k; }
      if (after >= 0 && after < 0.18) { const k = 1 - after / 0.18; o.yaw -= s.dir * 0.5 * k * k * k; }
    } else if (s.trans === '~') {
      if (before > 0 && before < 0.16) { const k = 1 - before / 0.16; o.yaw += s.dir * 0.12 * k * k; o.slide += s.dir * k * k; }
      if (after >= 0 && after < 0.26) { const k = 1 - after / 0.26; o.yaw -= s.dir * 0.12 * k * k * k; o.slide -= s.dir * k * k * k; }
    } else if (s.trans === '^') {
      if (before > 0 && before < 0.18) { const k = 1 - before / 0.18; o.push += k * k; o.fovK *= 1 - 0.28 * k * k; }
      if (after >= 0 && after < 0.34) { const k = 1 - after / 0.34; o.fovK *= 1 + 0.3 * k * k * k; }
    } else if (s.trans === '|') {
      if (before > -WIPE_T && before < WIPE_T) o.wipe = { x: -s.dir * (t - s.t0) / WIPE_T, s };
    }
  }
  return o;
}
const _cr = new THREE.Vector3(), _cf = new THREE.Vector3();
function applyCam2(raw, t, seg, c) {
  const def = seg.def, hand = handAmp(def.hand), sd = swaySeed(seg);
  let sh = c.shake + 0.03 * c._hit;
  // motor 3: the button's jolt (like c.hit(BTN3, 0.4))
  if (BTN3 != null && t >= BTN3 - 1e-6 && t - BTN3 < 1.5) sh += 0.03 * 0.4 * Math.exp(-(t - BTN3) / 0.25) * Math.min(1, (t - BTN3 + 0.034) / 0.034);
  const n = (k) => 1.6 * fbm(t * 0.45, 7 + sd * 13 + k * 5.3);                  // the operator's hands (0.45-2 Hz, organic)
  const j = (k, hz) => noise1(t * hz, 101 + k * 17 + Math.floor(sd * 7));          // the jolt (8-14 Hz)
  const pos = raw.pos.clone(), look = raw.look.clone();
  pos.x += n(1) * hand + j(1, 7.3) * sh * 0.5; pos.y += n(2) * hand + j(2, 6.1) * sh * 0.5;
  look.x += n(3) * hand * 0.6; look.y += n(4) * hand * 0.6;
  const T = transAt(t), dist = pos.distanceTo(look);
  if (T.slide || T.push) {
    _cf.copy(look).sub(pos).normalize(); _cr.crossVectors(_cf, _u).normalize();
    pos.addScaledVector(_cr, T.slide * 0.06 * dist); look.addScaledVector(_cr, T.slide * 0.06 * dist);
    pos.addScaledVector(_cf, T.push * 0.22 * dist);
  }
  camera.position.copy(pos); camera.lookAt(look);
  camera.rotateZ(raw.roll + n(5) * hand * 0.3 + j(3, 10.1) * sh * 1.2);
  const CO = M3ON && carry3.size ? carryOff(t) : null;   // motor 3: the moves meet at the cut
  camera.rotateX(j(4, 12.7) * sh * 1.4 + (CO ? CO.pitch : 0));
  camera.rotateY(T.yaw + j(5, 11.3) * sh * 1.0 + (CO ? CO.yaw : 0));
  camera.fov = raw.fov * T.fovK;
  if (CO && CO.zoom) camera.fov = 2 * Math.atan(Math.tan(camera.fov * Math.PI / 360) * Math.exp(CO.zoom)) * 360 / (2 * Math.PI);
  camera.updateProjectionMatrix();
  updateWipe(T.wipe, dist);
  return { cam: { pos, look, fov: camera.fov, roll: raw.roll }, w: { yaw: T.yaw, blur: 0, fovK: T.fovK } };
}
// '|': a foreground post crossing the frame in camera space, like a door jamb passing close to the lens: a painted wooden
// moulding (ink outlines, a bevel in shadow, a grooved face with grain, a lit bevel and a thin edge of the set's rim light
// on its trailing side), in the colours of the shot it leaves (the same through the whole pass, never a colour switch on
// the cut), blurred by the DOF like the rest of the frame. It is only 6 % wider than the frame and crosses it in 0.32 s:
// the old shot leaves on one side and the new one comes in on the other, the cut hides behind it and the frame is never
// covered from edge to edge for more than a frame
let WIPE = null;
const wipeTex = new Map();
function wipeTexture(face, light) {
  const key = face.getHexString() + light.getHexString();
  if (wipeTex.has(key)) return wipeTex.get(key);
  const W = 512, H = 256, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const g = cv.getContext('2d'), im = g.createImageData(W, H);
  // the colours are mixed in linear light and written to the canvas in sRGB (the texture is decoded as sRGB)
  const F = face, mix = (c, k) => [c.r * k, c.g * k, c.b * k], lerp3 = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
  const L = [light.r, light.g, light.b], enc = (v) => (v <= 0.0031308 ? 12.92 * v : 1.055 * Math.pow(v, 1 / 2.4) - 0.055);
  for (let x = 0; x < W; x++) {
    const u = (x + 0.5) / W * 2 - 1, au = Math.abs(u);
    // the profile across the post (u: -1 left .. 1 right, the trailing side with the light on the right)
    let col, wood = 0;
    if (au > 0.92) col = mix(F, 0.2);                                   // ink outline on both edges
    else if (u < -0.74) col = mix(F, 0.55);                             // bevel in shadow
    else if (u < -0.71) col = mix(F, 0.3);                              // groove
    else if (u < 0.36) { col = mix(F, 1); wood = 1; }                   // the face
    else if (u < 0.39) col = mix(F, 0.32);                              // groove
    else if (u < 0.72) { col = mix(F, 1.2); wood = 0.7; }               // lit bevel
    else if (u < 0.84) col = lerp3(mix(F, 1.25), L, 0.8);               // the edge of light
    else col = mix(F, 0.7);                                             // falloff to the outline
    const a = Math.min(1, (1 - au) / 0.035);                            // a soft 2 % edge (the DOF and the motion do the rest)
    for (let y = 0; y < H; y++) {
      // vertical grain: long streaks that wander a little along the post
      const gr = wood ? wood * (0.05 * Math.sin(x * 0.37 + 2.2 * Math.sin(y * 0.011 + x * 0.043)) + 0.03 * Math.sin(x * 1.31 + 1.4 * Math.sin(y * 0.023 + x * 0.11))) : 0;
      const k = (y * W + x) * 4;
      for (let c = 0; c < 3; c++) im.data[k + c] = Math.round(255 * enc(Math.max(0, Math.min(1, col[c] * (1 + gr)))));
      im.data[k + 3] = Math.round(255 * a);
    }
  }
  g.putImageData(im, 0, 0);
  const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace;
  wipeTex.set(key, tx); return tx;
}
// the post's colours for the transition into segment s: the set of the shot it leaves
function wipeLook(s) {
  if (s._wipe) return s._wipe;
  const prev = segs[s.idx - 1] || s;
  let name = prev.def.set;
  try { if (typeof name === 'function') name = name(makeC(Math.max(prev.t0, s.t0 - 1 / 60), prev)); } catch (e) { name = curSet; }
  const env = (story.sets[name] || {}).env || {};
  const wood = new THREE.Color('#8a5a3a'), lum = (c) => 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b;
  const face = new THREE.Color(env.fog ? env.fog[0] : (env.bg || '#8a6a50')).lerp(wood, 0.55);
  // a foreground post in the set's shade, as dark as a thing between the lens and the light, but never black (a night
  // or void set would give one) nor washed out (a pale sky): its face between 5 and 10 % luminance (linear)
  const L0 = lum(face);
  if (L0 > 0.1) face.multiplyScalar(0.1 / L0);
  else if (L0 < 0.05) { const w = wood.clone().multiplyScalar(0.07 / lum(wood)); face.lerp(w, Math.min(1, (0.05 - L0) / Math.max(1e-4, 0.07 - L0))); }
  const light = new THREE.Color(env.rim ? env.rim[0] : '#ffd2a0').lerp(new THREE.Color('#ffffff'), 0.3);
  return (s._wipe = { tex: wipeTexture(face, light) });
}
function updateWipe(wp, dist) {
  if (!wp) { if (WIPE) WIPE.visible = false; return; }
  if (!WIPE) {
    WIPE = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ transparent: true, fog: false, depthTest: false, depthWrite: false, toneMapped: false, side: THREE.DoubleSide }));
    WIPE.renderOrder = 999; WIPE.frustumCulled = false; WIPE.userData.noProbe = true; scene.add(WIPE);
  }
  const look = wipeLook(wp.s);
  if (WIPE.material.map !== look.tex) { WIPE.material.map = look.tex; WIPE.material.needsUpdate = true; }
  const depth = 0.45, hh = depth * Math.tan(camera.fov * Math.PI / 360), fw = 2 * hh * camera.aspect;
  WIPE.visible = true; WIPE.quaternion.copy(camera.quaternion);
  camera.getWorldDirection(_cf); WIPE.position.copy(camera.position).addScaledVector(_cf, depth);
  // mirrored when it moves right, so the light stays on its trailing edge; at |x| = 1 it is just out of the frame
  WIPE.scale.set(fw * WIPE_W * (wp.s.dir < 0 ? -1 : 1), hh * 2.4, 1); WIPE.translateX(wp.x * fw * (0.5 + WIPE_W / 2 + 0.01));
  WIPE.updateMatrixWorld(true);
}
// the motion-blur cap at t: 0.085 uv from just before a whip ('!'), a cut in motion ('~') or a push-through ('^') until
// it has settled, `base` elsewhere (0.03: a fast reframe inside a shot smears, but text and faces stay readable; a shot
// can lower it with def.motionBlur = number, or false for none outside the transitions), with ramps
const _vpc = new THREE.Matrix4();
function blurCap(t, base = 0.03) {
  let w = 0;
  for (const s of segs) {
    if (!s.trans || !'!~^'.includes(s.trans) || s.t0 < 0.3) continue;
    const x = t - s.t0;
    w = Math.max(w, x < 0 ? clamp((x + 0.24) / 0.06, 0, 1) : 1 - clamp((x - 0.2) / 0.16, 0, 1));
  }
  return base + (0.085 - base) * w;
}
// the camera's angular velocity -> a motion-blur vector in uv (180-degree shutter), capped
const _qa2 = new THREE.Quaternion(), _qb2 = new THREE.Quaternion();
function blurFromQuats(qa, qb, frames, fov) {
  if (!qa || !qb || !frames) return [0, 0];
  _qa2.copy(qa).invert().multiply(_qb2.copy(qb)); if (_qa2.w < 0) { _qa2.x = -_qa2.x; _qa2.y = -_qa2.y; _qa2.z = -_qa2.z; _qa2.w = -_qa2.w; }
  const wx = 2 * _qa2.x * 30 / frames, wy = 2 * _qa2.y * 30 / frames, tv = Math.tan(fov * Math.PI / 360), th = tv * camera.aspect, sh = 1 / 60;
  let bx = wy * sh / (2 * th), by = wx * sh / (2 * tv); const L = Math.hypot(bx, by);
  if (L > 0.085) { bx *= 0.085 / L; by *= 0.085 / L; }
  return [bx, by];
}

// ---------- motor 3: ambient motes, exposure match per part, carry-over across cuts, the title's place ----------
const AMB = M3ON && cine.ambient !== false && qs.get('ambient') !== '0' ? new M3.Ambient(scene, QUALITY, H) : null;
// the practical lights on now (point and spot lights of the sets and the actors), for the dust: listed once per set
const PRACT = new Map();
function practicals() {
  let L = PRACT.get(curSet);
  if (!L) { L = []; scene.traverse((o) => { if ((o.isPointLight || o.isSpotLight) && o !== sun && o !== fill && o !== rim) L.push(o); }); PRACT.set(curSet, L); }
  return L.filter((o) => o.intensity > 0 && visibleChain(o));
}
// the biggest head on screen now (world position), for the exposure match
// the face the shot is about: among the heads on screen at least half the size of the biggest, the one nearest (on
// screen) to the shot's point of interest (c.focus / def.focus, else the camera's look point); else the biggest
function mainHead(at) {
  camera.updateMatrixWorld();
  const th = Math.tan(camera.fov * Math.PI / 360), H0 = [];
  for (const root of actorRoots()) {
    const A = actorInfo(root); if (!A) continue;
    const w = A.head.getWorldPosition(new THREE.Vector3()), v = w.clone().applyMatrix4(camera.matrixWorldInverse);
    if (-v.z <= camera.near) continue;
    const n = w.clone().project(camera); if (Math.abs(n.x) > 1 || Math.abs(n.y) > 1) continue;
    H0.push({ w, n, r: A.R / (-v.z * th) });
  }
  if (!H0.length) return null;
  const rmax = Math.max(...H0.map((h) => h.r)), big = H0.filter((h) => h.r >= 0.5 * rmax);
  if (!at) return big.reduce((x, h) => (h.r > x.r ? h : x)).w;
  const q = at.clone().project(camera), d = (h) => Math.hypot((h.n.x - q.x) * W / H, h.n.y - q.y);
  return big.reduce((x, h) => (d(h) < d(x) ? h : x)).w;
}
// the exposure match of the camera part holding t: its face light (engine/motor3.js faceLight, middle frame, with the
// part's key cheat) against the median of the parts of the same set around it (up to 3 each side, without a change of
// set between them), so that consecutive shots of one place keep the face at one brightness; cached per part
const expoCache = new Map(), expoRaw = new Map();
function partsOf(s) { partOf(s, s.t0); const b = partCache.get(s); const o = []; for (let i = 0; i + 1 < b.length; i++) o.push([s, b[i], b[i + 1]]); return o; }
function faceE(s, a, b) {
  const key = s.idx + '|' + a.toFixed(4);
  if (expoRaw.has(key)) return expoRaw.get(key);
  let r = null;
  if (s.def.exposure !== false) {
    const sw = M2ON ? cheatOfPart(s, a) : 0;
    let tm = Math.round((a + b) / 2 * 30) / 30; if (tm < a || tm >= b) tm = a;
    for (const k of [2, 1]) if (tm - k * FR >= a - 1e-6) poseOnce(tm - k * FR, s);
    const P = poseOnce(tm, s);
    const hd = mainHead(focusOf(s, P.c) || (P.raw || P.cam).look);
    if (hd && !sun.userData.cam && sun.userData.dir) {
      const N = camera.position.clone().sub(hd).normalize(), kd = cheatDir(sw) || sun.userData.dir;
      r = { set: curSet, E: M3.faceLight(N, hemi, [{ intensity: sun.intensity, color: sun.color, dir: kd }, { intensity: fill.intensity, color: fill.color, dir: lightDir(fill) }]) };
    }
  }
  expoRaw.set(key, r);
  return r;
}
function expoOfPart(seg, t) {
  if (cine.matchExposure === false || seg.def.exposure === false) return 1;
  const [a, b] = partOf(seg, t), key = seg.idx + '|' + a.toFixed(4);
  if (expoCache.has(key)) return expoCache.get(key);
  const all = []; for (const s of segs) all.push(...partsOf(s));
  const i = all.findIndex((p) => p[0] === seg && Math.abs(p[1] - a) < 1e-6);
  const me = i >= 0 ? faceE(seg, a, b) : null;
  let f = 1;
  if (me) {
    const E = [me.E];
    for (const dir of [-1, 1]) for (let k = 1, j = i + dir; k <= 3 && j >= 0 && j < all.length; k++, j += dir) {
      const r = faceE(...all[j]); if (!r || r.set !== me.set) break; E.push(r.E);
    }
    if (E.length > 1) { f = M3.exposureMatch(me.E, E); expoWant.set(key, M3.exposureMatch(me.E, E, Infinity)); }
  }
  expoCache.set(key, f);
  return f;
}
const expoWant = new Map();   // the match each part would want with no limit (shots.json, qa.py EXPOSICIÓN)
// the meeting of the camera moves at a plain cut or a '~' (engine/motor3.js carryPlan), cached per cut: the author's
// camera two frames before and after the cut; a '~' pans on in the old shot's direction
const carry3 = new Map(), carryV = new Map(), CARRY_W = 0.75;
function prepCarry(t) {
  if (cine.carry === false) return;
  for (const s of segs) {
    if (!s.idx || s.t0 < 0.3 || Math.abs(t - s.t0) > CARRY_W + 0.45 || carry3.has(s.idx)) continue;   // (+ the window's reach)
    let plan = null;
    if ((!s.trans || s.trans === '~') && s.def.carry !== false && segs[s.idx - 1].def.carry !== false && s.def.hand !== 'locked' && segs[s.idx - 1].def.hand !== 'locked') try {
      const A = segs[s.idx - 1], st = (tk, sg) => { const P = poseOnce(tk, sg); return M3.camState(P.raw || P.cam); };
      const vA = M3.camVel(st(s.t0 - 2 * FR, A), st(s.t0 - FR, A), FR), vB = M3.camVel(st(s.t0, s), st(s.t0 + FR, s), FR);
      plan = M3.carryPlan(vA, vB); carryV.set(s.idx, [vA, vB]);
      if (s.trans === '~' && Math.abs(vA.yaw) > 0.06) s.dir = vA.yaw > 0 ? 1 : -1;
    } catch (e) { plan = null; }
    carry3.set(s.idx, plan);
  }
}
function carryOff(t) {
  const o = { yaw: 0, pitch: 0, zoom: 0 };
  for (const [i, plan] of carry3) {
    if (!plan) continue;
    const x = t - segs[i].t0; if (Math.abs(x) >= CARRY_W) continue;
    const c = M3.carryAt(plan, x), w = smooth((CARRY_W - Math.abs(x)) / 0.15);
    o.yaw += c.yaw * w; o.pitch += c.pitch * w; o.zoom += c.zoom * w;
  }
  return o;
}
// the hook's title card (cards.js, motor 3): moved off the faces of the hook, decided once from three frames of it
let TITLE3 = !M3ON;
function prepTitle() {
  if (TITLE3) return; TITLE3 = true;
  const items = (cards.items || []).filter((it) => it.title3);
  if (!items.length) return;
  const heads = [], T1 = Math.max(...items.map((it) => it.t1 + 0.12));
  for (const tt of [0.05, T1 * 0.5, T1 - 0.05]) {
    poseOnce(tt, segAt(tt)); camera.updateMatrixWorld();
    const th = Math.tan(camera.fov * Math.PI / 360);
    for (const root of actorRoots()) {
      const A = actorInfo(root); if (!A) continue;
      const w = A.head.getWorldPosition(new THREE.Vector3()), vz = -w.clone().applyMatrix4(camera.matrixWorldInverse).z; if (vz <= camera.near) continue;
      const n = w.clone().project(camera); heads.push({ x: (n.x + 1) / 2, y: (1 - n.y) / 2, r: A.R / (vz * th) / 2 });
    }
  }
  const capY = capOf(segs[0]);
  for (const it of items) {
    const d = it.pos.style.display, tf = it.el.style.transform;
    it.pos.style.display = ''; it.el.style.transform = 'none';
    const box = boxOf(it.el);
    it.pos.style.display = d; it.el.style.transform = tf;
    if (box) it.dy = M3.titleShift(box, heads, W / H, 0.012, capY - 0.12) * H;
  }
}

// ---------- motor 3: the caption's height per shot, the shot table, the button ----------
// CAPTIONS: a shot that does not set def.cap gets, once for the whole video (the same in every render process), the
// height that keeps its captions off the faces and the c.key objects: the caption box of every chunk it shows (measured
// on the caption element) against the heads and key boxes projected every ~0.2 s while that chunk is on (each sample
// posed after its two previous frames, as a render would). It keeps the previous shot's height whenever that one is
// clean (no caption jumping between shots), except at a change of set, where the default comes back if it is clean;
// otherwise the default (@cap / cine.cap / 0.7), then lower (0.85), then higher (0.24), else the least covered.
// An explicit def.cap always wins. cine.autoCap = false or "@autocap: 0" turn it off; &autocap=force (URL) ignores
// the explicit caps too (for testing).
const AUTOCAP = M3ON && cine.autoCap !== false && String(tl.settings.autocap ?? '') !== '0' && qs.get('autocap') !== '0';
const CAP_FORCE = AUTOCAP && qs.get('autocap') === 'force';
const capDefault = () => tl.settings.cap ?? cine.cap ?? 0.7;
const CAPS3 = new Map();
const capOf = (seg) => (CAP_FORCE ? undefined : seg.def.cap) ?? CAPS3.get(seg.idx) ?? capDefault();
let CAPS3_DONE = !AUTOCAP;
// what of the frame a caption box covers: the worst face (a disc of 0.75 r a little below the head centre, like qa.py;
// heads under r 0.05 count half) or key box (its share inside the caption)
function capCover(box, heads, keys) {
  let worst = 0;
  for (const h of heads) {
    const rp = 0.75 * h.r * H, cx = h.x * W, cy = h.y * H + 0.1 * h.r * H; let n = 0, inn = 0;
    for (let i = -6; i <= 6; i++) for (let j = -6; j <= 6; j++) {
      if (i * i + j * j > 36) continue; n++;
      const px = cx + i / 6 * rp, py = cy + j / 6 * rp;
      if (px >= box[0] * W && px <= box[2] * W && py >= box[1] * H && py <= box[3] * H) inn++;
    }
    worst = Math.max(worst, (inn / n) * (h.r >= 0.05 ? 1 : 0.5));
  }
  for (const k of keys) {
    const ix = Math.max(0, Math.min(box[2], k[2]) - Math.max(box[0], k[0])), iy = Math.max(0, Math.min(box[3], k[3]) - Math.max(box[1], k[1]));
    const a = Math.max(1e-6, (k[2] - k[0]) * (k[3] - k[1]));
    worst = Math.max(worst, ix * iy / a);
  }
  return worst;
}
// the heads (x, y, r: frame fractions, r = radius / frame height) and the c.key boxes on screen now
const _kb = new THREE.Box3(), _kc = new THREE.Vector3();
function screenStuff(keys) {
  camera.updateMatrixWorld();
  const th = Math.tan(camera.fov * Math.PI / 360), heads = [], boxes = [];
  for (const root of actorRoots()) {
    const A = actorInfo(root); if (!A) continue;
    const w = A.head.getWorldPosition(new THREE.Vector3()), vz = -w.clone().applyMatrix4(camera.matrixWorldInverse).z; if (vz <= camera.near) continue;
    const n = w.clone().project(camera), x = (n.x + 1) / 2, y = (1 - n.y) / 2, r = A.R / (vz * th) / 2;
    if (x >= 0 && x <= 1 && y >= 0 && y <= 1 && r >= 0.02) heads.push({ x, y, r, root });
  }
  for (const o of keys || []) {
    if (!visibleChain(o)) continue;
    o.updateWorldMatrix(true, true); _kb.setFromObject(o); if (_kb.isEmpty()) continue;
    let x0 = 1, y0 = 1, x1 = 0, y1 = 0, front = 0;
    for (let k = 0; k < 8; k++) {
      _kc.set(k & 1 ? _kb.max.x : _kb.min.x, k & 2 ? _kb.max.y : _kb.min.y, k & 4 ? _kb.max.z : _kb.min.z);
      if (-_kc.clone().applyMatrix4(camera.matrixWorldInverse).z <= camera.near) continue;
      front++; _kc.project(camera);
      const x = (_kc.x + 1) / 2, y = (1 - _kc.y) / 2; x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y);
    }
    x0 = Math.max(0, x0); y0 = Math.max(0, y0); x1 = Math.min(1, x1); y1 = Math.min(1, y1);
    if (front && x1 > x0 && y1 > y0) boxes.push([x0, y0, x1, y1]);
  }
  return { heads, boxes };
}
// the objects that matter in a frame: the story's c.key ones and every visible object tagged userData.keyProp
function keyProps(keys) {
  const out = new Set(keys || []);
  scene.traverseVisible((o) => { if (o.userData.keyProp) out.add(o); });
  return out;
}
// the shot's point of interest now: c.focus, else def.focus (a point or a function of c), else null
function focusOf(s, c) {
  try {
    if (c && c.focus) return V3(c.focus);
    const f = s.def.focus; if (!f) return null;
    return V3(typeof f === 'function' ? f(c) : f);
  } catch (e) { return null; }
}
const setOf = (sg, t) => { let n = sg.def.set; try { if (typeof n === 'function') n = n(makeC(t, sg)); } catch (e) { n = null; } return n; };
const CAPDBG = [], DBGCAP = qs.get('capdebug') === '1' ? (window.capDebug = []) : null;
function prepCaps() {
  if (CAPS3_DONE) return; CAPS3_DONE = true;
  // the size of every caption chunk, measured on the caption element (then put back as it was)
  const el = overlay.cap, html = el.innerHTML, wide = document.body.classList.contains('wide'), size = new Map();
  // the chunks as shown (timebase 2: the heard clock's, with their times on the story clock)
  const capList = CLK ? TL3.captions.map((ch) => ({ ...ch, start: CLK.fwd(ch.start), until: CLK.fwd(ch.until) })) : tl.captions;
  for (const ch of capList) {
    el.textContent = ch.words.map((w) => w.text).join(' ');
    let w = el.scrollWidth; if (tl.settings.captions === 'v2') w = Math.min(w, wide ? 1560 : 800);
    size.set(ch, [w * 1.08 / W, (el.offsetHeight + 26) * 1.08 / H]);   // + the stroke, + the pop-in's overshoot
  }
  el.innerHTML = html;
  // the cards: each one's settled box (no entry animation) while it is on (the caption is drawn over them)
  const cardBox = [];
  for (const it of cards.items || []) {
    const d = it.pos.style.display, tf = it.el.style.transform;
    it.pos.style.display = ''; it.el.style.transform = 'none';
    const box = boxOf(it.el);
    it.pos.style.display = d; it.el.style.transform = tf;
    if (box) cardBox.push({ t0: it.t0, t1: it.t1 + 0.1, box: [box[0] - 0.01, box[1] - 0.01, box[2] + 0.01, box[3] + 0.01] });
  }
  // the frames that a transition swings or zooms on purpose (whip, cut in motion, push-through: out and in) are not judged
  const D = capDefault(), ALT = [0.85, 0.24], swing = segs.filter((s) => s.idx && (s.whip || (s.trans && '!~^'.includes(s.trans)))).map((s) => s.t0);
  const C = [...new Set([D, ...ALT, ...segs.map((s) => s.def.cap).filter((x) => typeof x === 'number')])];
  const prevKeys = KEYS, prevMarks = MARKS;
  const cost = segs.map(() => null);
  try {
    for (const s of segs) {
      if (!CAP_FORCE && s.def.cap != null) continue;
      const worst = new Map(C.map((c) => [c, 0])), sum = new Map(C.map((c) => [c, 0]));
      let n = 0;
      for (const ch of capList) {
        const a = Math.max(ch.start, s.t0), b = Math.min(ch.until, s.t1); if (b - a < FR) continue;
        const m = Math.max(2, Math.ceil((b - a) / 0.2) + 1), [cw, chh] = size.get(ch);
        for (let k = 0; k < m; k++) {
          let tk = Math.round((a + (b - a - FR) * k / (m - 1)) * 30) / 30; if (tk < s.t0) tk = Math.ceil(s.t0 * 30 - 1e-6) / 30; if (tk >= s.t1) continue;
          if (swing.some((w) => tk - w >= -0.18 && tk - w < 0.2)) continue;
          for (const j of [2, 1]) if (tk - j * FR >= s.t0 - 1e-6) { MARKS = null; KEYS = null; poseOnce(tk - j * FR, s); }
          KEYS = new Set(); MARKS = null;
          const P3 = poseOnce(tk, s);
          const { heads, boxes } = screenStuff(keyProps(KEYS)); KEYS = null; n++;
          // the point the shot is about (its focus: def.focus, else c.focus) weighs as a face (a disc 0.06 of the frame)
          const fp = focusOf(s, P3.c); if (fp) { const q = fp.clone().project(camera); if (q.z < 1 && Math.abs(q.x) <= 1 && Math.abs(q.y) <= 1) heads.push({ x: (q.x + 1) / 2, y: (1 - q.y) / 2, r: 0.06, root: null }); }
          const cb = cardBox.filter((x) => tk >= x.t0 && tk <= x.t1).map((x) => x.box);
          for (const c of C) {
            const box = [0.5 - cw / 2, c - chh / 2, 0.5 + cw / 2, c + chh / 2];
            let v = capCover(box, heads, boxes);
            for (const q of cb) {   // a card under the caption: their overlap against the smaller of the two
              const ix = Math.max(0, Math.min(box[2], q[2]) - Math.max(box[0], q[0])), iy = Math.max(0, Math.min(box[3], q[3]) - Math.max(box[1], q[1]));
              v = Math.max(v, ix * iy / Math.max(1e-6, Math.min((box[2] - box[0]) * (box[3] - box[1]), (q[2] - q[0]) * (q[3] - q[1]))));
            }
            if (v > worst.get(c) && DBGCAP) DBGCAP.push({ shot: s.name, c, t: tk, v: +v.toFixed(3), heads: heads.map((h) => [+h.x.toFixed(3), +h.y.toFixed(3), +h.r.toFixed(3)]), keys: boxes, cards: cb });
            worst.set(c, Math.max(worst.get(c), v)); sum.set(c, sum.get(c) + v);
          }
        }
      }
      cost[s.idx] = { n, worst, sum };
    }
  } finally { KEYS = prevKeys; MARKS = prevMarks; }
  // the choice, shot after shot: the previous height while it stays clean; back to the default when that is clean, the
  // set changes and the other height has been held 2 s (never a caption that goes down and up again within 2 s)
  // (clean: no face disc and no key box more than 5 % under the caption, no card touched; qa.py warns from 8 %)
  const cleanAt = (i, c) => { const K = cost[i]; return K ? !K.n || K.worst.get(c) < 0.05 : segs[i].def.cap === c; };
  const staysD = (i) => segs.every((x, j) => j <= i || x.t0 >= segs[i].t0 + 2 || cleanAt(j, D));   // no way back down within 2 s
  let prev = null, prevSet = null, since = 0;
  for (const s of segs) {
    const set = setOf(s, (s.t0 + s.t1) / 2), K = cost[s.idx];
    let pick;
    if (!K) pick = s.def.cap;
    else {
      const clean = (c) => cleanAt(s.idx, c), score = (c) => K.sum.get(c) / K.n + 0.5 * K.worst.get(c);
      // (within one set the height stays while it is clean: back to the default only at a change of set)
      if (prev != null && C.includes(prev) && clean(prev)) pick = prev !== D && clean(D) && set !== prevSet && s.t0 - since >= 2 && staysD(s.idx) ? D : prev;
      else pick = [D, ...ALT].find(clean) ?? [D, ...ALT].reduce((x, y) => (score(y) < score(x) ? y : x));
      CAPS3.set(s.idx, pick);
      CAPDBG.push({ shot: s.name, cap: pick, n: K.n, worst: Object.fromEntries([D, ...ALT].map((c) => [c, +K.worst.get(c).toFixed(3)])) });
    }
    if (pick !== prev) since = s.t0;
    prev = pick; prevSet = set;
  }
}
// SHOT TABLE (window.shotStats, render.mjs --events -> shots.json, read by qa.py): every camera part's scale from the
// main subject (the biggest head on screen in its middle frame): for a character, where the frame's bottom edge cuts its
// body (corte: 0 = feet in frame -> general; 0-1 feet to hips, 1-1.5 up to half the torso -> medio; higher, or a head
// half the frame's height or bigger -> primer plano); for other actors their head's size; with no head, detalle / medio / general from the height the view covers
// at the look point) and its move, from the author's camera (no hand-held, no transition) at its first, middle and last frames.
function shotStats() {
  const out = [], deg = 180 / Math.PI;
  const pose = (tk, s) => {
    for (const j of [2, 1]) if (tk - j * FR >= s.t0 - 1e-6) poseOnce(tk - j * FR, s);
    const P = poseOnce(tk, s), st = screenStuff(null); camera.updateMatrixWorld();
    const ndcY = (o) => o.getWorldPosition(new THREE.Vector3()).project(camera).y;
    return { cam: P.raw || P.cam, flash: +(P.c && P.c.flash) || 0, heads: st.heads.map((h) => {
      const I = actorInfo(h.root), ch = I.char, out = { ...h, w: I.head.getWorldPosition(new THREE.Vector3()) };
      // a character's body on screen (NDC y, -1 = the bottom edge): feet, hips, shoulders, head; the scale is read from
      // where the bottom edge cuts it (big toon heads make the head's size alone call a medium shot a close-up)
      if (ch && ch.hips && ch.arms && ch.arms.length) {
        const sh = ch.arms.reduce((x, a2) => x + ndcY(a2.sh), 0) / ch.arms.length;
        out.body = { feet: h.root.getWorldPosition(new THREE.Vector3()).project(camera).y, hips: ndcY(ch.hips), sh, head: ndcY(I.head) };
      }
      return out;
    }) };
  };
  const prevMarks = MARKS; MARKS = null;
  try {
    for (const s of segs) for (const [, a, b] of partsOf(s)) {
      const fa = Math.ceil(a * 30 - 1e-6) / 30, fb = Math.max(fa, Math.ceil(b * 30 - 1e-6) / 30 - FR), fm = Math.round((fa + fb) / 2 * 30) / 30;
      const A = pose(fa + Math.min(FR, fb - fa), s), M = pose(fm, s), B = pose(fb, s);
      const main = M.heads.reduce((x, h) => (!x || h.r > x.r ? h : x), null);
      const rOf = (P) => { if (!main) return null; const h = P.heads.find((q) => q.root === main.root); return h ? h.r : null; };
      const half = (c) => c.pos.distanceTo(c.look) * Math.tan(c.fov * Math.PI / 360);
      let escala, corte = null;
      if (main && main.body) {
        // the bottom edge on the body: feet in frame = general (or a full figure), between feet and hips = medio
        // (americano), up to half the torso = medio (corto), higher = primer plano (head and shoulders or tighter)
        const B = main.body;
        if (B.feet >= -1) corte = 0; else if (B.hips >= -1) corte = (-1 - B.feet) / Math.max(1e-6, B.hips - B.feet);
        else corte = 1 + clamp((-1 - B.hips) / Math.max(1e-6, B.sh - B.hips), 0, 2);
        // ...or the face fills the frame anyway (head 50 % of the frame's height or more: what the viewer reads)
        escala = corte >= 1.5 || main.r >= 0.25 ? 'primer plano' : corte === 0 ? 'general' : 'medio';
      } else if (main) escala = main.r * 1920 >= 306 ? 'primer plano' : main.r * 1920 >= 124 ? 'medio' : 'general';
      else { const h = half(M.cam); escala = h < 0.6 ? 'detalle' : h < 1.8 ? 'medio' : 'general'; }
      // the move: the share of the subject distance travelled sideways / up, the orbit about the look point, the turn
      // of the view, the change of size (the subject's head, else the view's height at the look point)
      const ca = A.cam, cb = B.cam, d = Math.max(0.3, ca.pos.distanceTo(ca.look)), f = ca.look.clone().sub(ca.pos).normalize();
      const right = new THREE.Vector3().crossVectors(f, _u).normalize(), up = new THREE.Vector3().crossVectors(right, f);
      const disp = cb.pos.clone().sub(ca.pos), lat = Math.abs(disp.dot(right)) / d, vert = Math.abs(disp.dot(up)) / d, fwd = disp.dot(f) / d;
      const fb2 = cb.look.clone().sub(cb.pos).normalize(), turn = Math.acos(clamp(f.dot(fb2), -1, 1)) * deg;
      const yawA = Math.atan2(f.x, f.z), yawB = Math.atan2(fb2.x, fb2.z), dyaw = Math.abs(Math.atan2(Math.sin(yawB - yawA), Math.cos(yawB - yawA))) * deg;
      const dpitch = Math.abs(Math.asin(clamp(fb2.y, -1, 1)) - Math.asin(clamp(f.y, -1, 1))) * deg;
      const oa = ca.pos.clone().sub(ca.look).setY(0), ob = cb.pos.clone().sub(cb.look).setY(0);
      const orbit = oa.length() > 1e-3 && ob.length() > 1e-3 ? Math.acos(clamp(oa.normalize().dot(ob.normalize()), -1, 1)) * deg : 0;
      const lookMove = cb.look.distanceTo(ca.look) / d, ra = rOf(A), rb = rOf(B);
      // the change of size from the camera alone: the height of the view at the subject (its head in the middle frame,
      // else the look point), first frame against last
      const S = main ? main.w : M.cam.look;
      const at = (c) => Math.max(0.05, S.clone().sub(c.pos).dot(c.look.clone().sub(c.pos).normalize())) * Math.tan(c.fov * Math.PI / 360);
      const scale = at(ca) / Math.max(1e-6, at(cb));
      const still = disp.length() / d < 0.06;
      const score = {
        'órbita': lookMove < 0.25 && orbit > 1 ? orbit / 12 : 0,
        travelling: lat / 0.15, 'grúa': vert / 0.15,
        acercamiento: scale > 1 ? Math.log(scale) / Math.log(1.12) : 0, alejamiento: scale < 1 ? -Math.log(scale) / Math.log(1.12) : 0,
        paneo: still ? dyaw / 8 : 0, 'inclinación': still ? dpitch / 8 : 0,
      };
      let mov = Object.entries(score).reduce((x, y) => (y[1] > x[1] ? y : x), ['fijo', 0.999])[0];
      if (mov === 'fijo' && handAmp(s.def.hand) >= 0.012) mov = 'al hombro';
      const r3 = (x) => (x == null ? null : +x.toFixed(4));
      out.push({ shot: s.name, t0: +a.toFixed(3), t1: +b.toFixed(3), escala, mov, r: [r3(ra), r3(main && main.r), r3(rb)], corte: r3(corte), trans: s.trans || '', ...(A.flash > 0.15 ? { flash: true } : {}), ...(s.def.match ? { match: true } : {}),
        m: { lat: r3(lat), vert: r3(vert), fwd: r3(fwd), turn: r3(turn), orbit: r3(orbit), scale: r3(scale) }, hand: handAmp(s.def.hand) });
    }
  } finally { MARKS = prevMarks; }
  return out;
}
// VARIETY (motor 3; cine.vary = false or a shot's vary: false to keep the author's camera): the shot table of the author's
// camera (shotStats), then two changes where it repeats itself. From the third push-in in a row (separate shots), the
// push-in becomes a slow arc around the subject at the size of its middle frame (no zoom: the author's look point, so
// the subject stays where it was framed, turning 0.09 rad/s, 0.16-0.3 rad in all);
// from the second close-up in a row, the shot opens 30 % (a wider lens from the same place: the camera never backs
// into a wall). Never in the hook (first 3 s), a part under 1 s, a locked camera or next to a push-through ('^').
let VARY = null, VARY_OFF = false;
function prepVary() {
  if (VARY) return; VARY = new Map();
  if (!M3ON || cine.vary === false || qs.get('vary') === '0') return;
  let st = [];
  VARY_OFF = true; const prevMarks = MARKS; MARKS = null;
  try { st = shotStats(); } catch (e) { st = []; } finally { VARY_OFF = false; MARKS = prevMarks; }
  let runZ = 0, runP = 0, prevShot = null, lastDir = 1;
  for (const p of st) {
    const s = segs.find((x) => x.name === p.shot && p.t0 >= x.t0 - 1e-3 && p.t1 <= x.t1 + 1e-3); if (!s) continue;
    const next = segs[s.idx + 1], same = prevShot === s.idx; prevShot = s.idx;
    const ok = p.t0 >= 3 && p.t1 - p.t0 >= 1 && s.def.vary !== false && s.def.hand !== 'locked' && s.trans !== '^' && !(next && next.trans === '^');
    if (!same) { runZ = p.mov === 'acercamiento' ? runZ + 1 : 0; runP = p.escala === 'primer plano' ? runP + 1 : 0; }
    const key = s.idx + '|' + p.t0.toFixed(3);
    if (ok && !same && runZ >= 3) {
      // the author's camera at the middle frame: its offset from the look point and its lens
      const tm = (p.t0 + p.t1) / 2, c = makeC(tm, s), M = evalCam(s.def, c);
      const dur = p.t1 - p.t0, th0 = clamp(0.09 * dur, 0.16, 0.3), d0 = hashDir(s.idx, lastDir);
      // the side and the size of the arc that hide the subject's face no more than the author's camera does (a
      // foreground head of an over-the-shoulder shot): both sides, then half the angle, else no arc
      const fa = Math.ceil(p.t0 * 30 - 1e-6) / 30 + FR, fb = Math.ceil(p.t1 * 30 - 1e-6) / 30 - 2 * FR;
      const occ = () => Math.max(...[fa, fb].map((tk) => { const P = poseOnce(tk, s), L = (P.raw || P.cam).look; camera.updateMatrixWorld(); return faceHidden(screenStuff(null).heads, L.clone().project(camera)); }));
      VARY.delete(key); const base = occ();
      let pick = null;
      for (const th of [th0, th0 / 2]) {
        for (const dir of [d0, -d0]) {
          VARY.set(key, { kind: 'arc', a: p.t0, b: p.t1, off: M.pos.clone().sub(M.look), fov: M.fov, th, dir });
          if (occ() <= base + 0.05) { pick = VARY.get(key); break; }
        }
        if (pick) break;
      }
      if (pick) { VARY.set(key, pick); runZ = 0; lastDir = pick.dir; } else VARY.delete(key);
    } else if (ok && !same && runP >= 2) {
      VARY.set(key, { kind: 'wide', a: p.t0, b: p.t1, k: 1.3 });
      runP = 0;
    }
  }
}
// how much of the subject's face (the head nearest the camera's look point on screen: L, NDC) the heads in front of
// it cover (0-1)
function faceHidden(heads, L) {
  if (!heads.length) return 0;
  const dist = (h) => actorInfo(h.root).head.getWorldPosition(new THREE.Vector3()).distanceTo(camera.position);
  const lx = (L.x + 1) / 2, ly = (1 - L.y) / 2, sd = (h) => Math.hypot((h.x - lx) * W / H, h.y - ly);
  const main = heads.reduce((x, h) => (sd(h) < sd(x) ? h : x)), dm = dist(main);
  let worst = 0;
  for (const h of heads) {
    if (h === main || dist(h) >= dm) continue;
    const dx = (h.x - main.x) * W / H, dy = h.y - main.y, d = Math.hypot(dx, dy), r1 = main.r, r2 = h.r;
    let ov;   // the share of the main disc covered by the other disc
    if (d >= r1 + r2) ov = 0;
    else if (d <= Math.abs(r2 - r1)) ov = r2 >= r1 ? 1 : (r2 * r2) / (r1 * r1);
    else {
      const a1 = Math.acos(clamp((d * d + r1 * r1 - r2 * r2) / (2 * d * r1), -1, 1)), a2 = Math.acos(clamp((d * d + r2 * r2 - r1 * r1) / (2 * d * r2), -1, 1));
      ov = (r1 * r1 * (a1 - Math.sin(2 * a1) / 2) + r2 * r2 * (a2 - Math.sin(2 * a2) / 2)) / (Math.PI * r1 * r1);
    }
    worst = Math.max(worst, ov);
  }
  return worst;
}
const hashDir = (i, prev) => (((i * 2654435761) >>> 0) % 3 === 0 ? prev : -prev) || 1;
function varyCam(cam, t, seg) {
  const [a] = partOf(seg, t), V = VARY.get(seg.idx + '|' + a.toFixed(3)); if (!V) return;
  if (V.kind === 'arc') {
    const u = clamp((t - V.a) / Math.max(1e-6, V.b - V.a), 0, 1), ang = V.dir * V.th * (u - 0.5);
    const o = V.off.clone().applyAxisAngle(_u, ang);
    cam.pos.copy(cam.look).add(o); cam.fov = V.fov;
  } else if (V.kind === 'wide') {
    cam.fov = 2 * Math.atan(Math.tan(cam.fov * Math.PI / 360) * V.k) * 180 / Math.PI;
  }
}
// BUTTON: ONE end hit, picture and sound together (audio_story.py end_button finds the same time in events.json): on the
// story's c.mark('end', t); else on the story's own last beat, its last mark from 0.1 s before to 0.6 s after the last
// word (a wink, a sparkle: the flash the story already has); else 0.1 s after the last word. There: a quick 3 % punch-in
// (0.16 s), a light jolt and a short light pop (+12 % exposure, gone in ~0.3 s); the 5 % breathing-in of the tail goes on.
// cine.button = false turns it off with the breathing.
let BTN3 = null, BTN3_DONE = !M3ON || !BUTTON;
function prepButton() {
  if (BTN3_DONE) return; BTN3_DONE = true;
  const prevMarks = MARKS; let tEnd = null, last = null;
  try {
    for (let f = Math.max(0, Math.floor((LASTW - 3) * 30)); f <= Math.ceil(tl.duration * 30) && tEnd == null; f++) {
      MARKS = []; const t = Math.min(tl.duration, f / 30); poseScene(t, segAt(t));
      const e = MARKS.find((m) => m[0] === 'end'); if (e) tEnd = e[1];
      for (const [, x] of MARKS) if (x >= LASTW - 0.1 - 1e-6 && x <= LASTW + 0.6 + 1e-6 && (last == null || x > last)) last = x;
    }
  } finally { MARKS = prevMarks; }
  BTN3 = tEnd ?? last ?? LASTW + 0.1;
  if (BTN3 > tl.duration - 0.3) BTN3 = null;
}
// the button's light pop (exposure factor) at t
const buttonPop = (t) => (BTN3 != null && t >= BTN3 - 1e-6 ? 1 + 0.12 * Math.exp(-(t - BTN3) / 0.1) * Math.min(1, (t - BTN3 + 0.034) / 0.034) : 1);

function renderAt(t, opt = {}) {
  const seg = segAt(t);
  const def = seg.def;
  if (M3ON) setSec3(null);   // the cached poses below (and a frame without the window) carry no follow-through
  // motor 3, once per process and before anything else is cached (so every process decides the same): the variety of
  // the camera, the end hit, the caption heights
  if (M3ON) { prepVary(); prepButton(); prepCaps(); }
  const swing = M2ON ? cheatOfPart(seg, t) : 0;   // first: it poses the part's middle frame (cached per part)
  // motor 3 (each cached, posing other frames before this one): the title's place, the cuts' carry-over, the exposure
  const expo3 = M3ON ? (prepTitle(), prepCarry(t), expoOfPart(seg, t)) : 1;
  let P;
  if (SMO) P = poseWindow(t, seg);
  else {
    if (M3ON) { wStamp++; Character._ws = wStamp; }
    P = poseScene(t, seg);
    if (M3ON) idle3(t);
    if (cine.twoPass || qs.get('twopass') === '1') { scene.updateMatrixWorld(); camera.updateMatrixWorld(); P = poseScene(t, seg); }
  }
  const { c, cam, w } = P;
  lastCam = { pos: cam.pos.toArray(), look: cam.look.toArray(), fov: cam.fov };

  // per-frame tickers of kit helpers (dust, flickering lights): new stories only, pure functions of t
  if (NEW) scene.traverseVisible((o) => { if (typeof o.userData.tick === 'function') o.userData.tick(t); });

  // lights follow the shot
  let at = def.shadow?.at ? new THREE.Vector3(def.shadow.at[0], 0, def.shadow.at[1]) : cam.look.clone().setY(0);
  const size = def.shadow?.size ?? curEnv.shadowSize ?? 18;
  const sc = sun.shadow.camera;
  if (sc.right !== size) { sc.left = -size; sc.right = size; sc.top = size; sc.bottom = -size; sc.updateProjectionMatrix(); }
  const camRel = sun.userData.cam || fill.userData.cam || rim.userData.cam;
  if (camRel) camera.updateMatrixWorld();
  const keyDir = M2ON ? cheatDir(swing) : null;
  if ((cine.snapShadows || curEnv.shadowSnap) && !sun.userData.cam) at = snapToTexel(at, keyDir || sun.userData.dir, size);
  for (const L of [sun, fill, rim]) { const d = L === sun && keyDir ? keyDir : lightDir(L); L.position.copy(at).addScaledVector(d, 60); L.target.position.copy(at); L.target.updateMatrixWorld(); }
  if (M2ON) { patchRim(); camera.updateMatrixWorld(); rimUniforms(); }
  if (curEnv.flicker) for (const [name, f] of Object.entries(curEnv.flicker)) {
    const L = { sun, fill, rim, hemi }[name]; if (!L) continue;
    if (L.userData.base == null) L.userData.base = L.intensity;
    L.intensity = L.userData.base * Math.max(0, 1 + (f.amt ?? 0.2) * fnoise(t * (f.hz ?? 6), f.seed ?? 1));
  }

  // contact shadows and foreground layers
  const ck = qs.get('contact') === '0' ? 0 : curEnv.contact ?? cine.contact ?? 0; // ?contact=0: A/B without contact shadows
  if (ck > 0 || CS.pool.length) updateContacts(ck);
  if (def.fg || FG.size) updateFg(def.fg, c);

  // post
  const focus = c.focus || (def.focus ? V3(typeof def.focus === 'function' ? def.focus(c) : def.focus) : cam.look);
  let ap = def.dof ?? cine.dof ?? 0.0008, mb = def.maxblur ?? cine.maxblur ?? 0.008, aware = def.dofAware ?? cine.dofAware ?? false;
  let fd = camera.position.distanceTo(focus);
  if (ap === 'auto') {
    camera.getWorldDirection(_f); fd = Math.max(0.1, _f.dot(_p.copy(focus).sub(camera.position))); // depth along the axis, as the shader measures it
    const a = autoDof(fd, camera.fov, def.dofScale ?? 1); ap = a.ap; mb = def.maxblur ?? a.mb; aware = def.dofAware ?? true;
  }
  bokeh.uniforms.focus.value = fd;
  bokeh.uniforms.aperture.value = ap;
  bokeh.uniforms.maxblur.value = mb;
  bokeh.uniforms.uAware.value = aware && DENSE ? 1 : 0;
  let flash = c.flash;
  for (const f of tl.flashes) if (t > f) flash += Math.min(1, (t - f) * 20) * Math.exp(-(t - f) * 3.2);
  if (M2ON) {
    VEL.on = !!velPass && (VEL.hp || VEL.hn);
    if (VEL.on) {
      // per-pixel motion blur (the velocity pass): capped at 0.03 uv (~32 px at 1080) inside a shot, 0.085 around a
      // whip, a cut in motion or a push-through
      camera.updateMatrixWorld(); _vpc.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
      if (!VEL.hp) VEL.VPp.copy(_vpc); if (!VEL.hn) VEL.VPn.copy(_vpc);
      const mb = def.motionBlur, sc = 0.25 / ((VEL.hp ? 1 : 0) + (VEL.hn ? 1 : 0)), cap = blurCap(t, mb === false ? 0 : typeof mb === 'number' ? mb : 0.03), bv = P.blurVec || [0, 0];
      velMat.uniforms.uScale.value = sc; grade.uniforms.uVelScale.value = sc; grade.uniforms.uVelOn.value = 1; grade.uniforms.uVelCap.value = cap;
      grade.uniforms.uInvVP.value.copy(_vpc).invert(); grade.uniforms.uPVP.value.copy(VEL.VPp); grade.uniforms.uNVP.value.copy(VEL.VPn);
      grade.uniforms.uBlurVec.value.set(c.blur, 0); grade.uniforms.uZoom.value = 0;
      grade.uniforms.uChroma.value = c.chroma + Math.min(cap, Math.hypot(bv[0], bv[1])) * 0.05;
    } else {
    // no window: the transition's analytic yaw rate
    grade.uniforms.uVelOn.value = 0;
    let bv = velPass ? P.blurVec : null;
    if (!bv) { const a = transAt(t - 1 / 60), b = transAt(t + 1 / 60), tv = Math.tan(camera.fov * Math.PI / 360) * camera.aspect; bv = [Math.max(-0.085, Math.min(0.085, (b.yaw - a.yaw) / (2 * tv) / 2)), 0]; }
    const z0 = transAt(t - 1 / 60).fovK, z1 = transAt(t + 1 / 60).fovK, zoom = Math.max(-0.12, Math.min(0.12, (z0 - z1) / Math.max(0.3, z1) * 0.5));
    grade.uniforms.uBlurVec.value.set(bv[0] + c.blur, bv[1]);
    grade.uniforms.uZoom.value = zoom;
    grade.uniforms.uChroma.value = c.chroma + Math.min(0.085, Math.hypot(bv[0], bv[1]) + Math.abs(zoom) * 0.4) * 0.05;
    }
    grade.uniforms.uBlur.value = 0;
  } else {
  grade.uniforms.uChroma.value = c.chroma + w.blur * 0.05;
  grade.uniforms.uBlur.value = w.blur + c.blur;
  }
  grade.uniforms.uTime.value = t;
  grade.uniforms.uDesat.value = def.desat || 0;
  // motor 3: the ambient motes (engine/motor3.js Ambient) and the part's exposure match (restored after the render)
  if (AMB) {
    const sp = (x) => (x && typeof x === 'object' ? x : {});
    const off = def.ambient === false || curEnv.ambient === false;
    AMB.update(t, camera, off ? null : { ...sp(cine.ambient), ...sp(curEnv.ambient), ...sp(def.ambient) }, { sun, hemi, practical: practicals() }, fd);
  }
  if (M3ON && cine.live !== false && curEnv.live !== false) M3.liveSet(scene, t);
  const expoBase = renderer.toneMappingExposure, pop3 = M3ON ? buttonPop(t) : 1;
  if (expo3 * pop3 !== 1) renderer.toneMappingExposure = expoBase * expo3 * pop3;
  if (opt.post !== false) composer.render();
  renderer.toneMappingExposure = expoBase;

  // overlays
  const endFade = tl.settings.endfade ?? cine.endFade ?? 0.45;
  let fade = endFade > 0 ? smooth((t - (tl.duration - endFade)) / endFade) : 0;
  for (const d of tl.cues) if (d.name === 'dip') { const x = Math.abs(t - d.t); fade = Math.max(fade, 1 - smooth((x - 0.08) / 0.3)); }
  fade = Math.max(fade, c.fade);
  const T3 = CLK ? opt.T3 ?? CLK.inv(t) : t;   // timebase 2: the captions and the overlay run on the heard clock
  overlay.update(T3, { simT: T3, debug: 0, flash: Math.min(1, flash), crateScreen: null, fade, capY: M3ON ? capOf(seg) : def.cap ?? tl.settings.cap ?? cine.cap ?? 0.7 });
  cards.update(t);
  return true;
}

// ---------- probe (contract C2): what is on screen at t, normalised to the frame (y down) ----------
const stageEl = document.getElementById('stage');
function boxOf(el) {
  const r = el.getBoundingClientRect(), s = stageEl.getBoundingClientRect();
  if (!r.width || !r.height) return null;
  const sx = s.width / W, sy = s.height / H;
  return [(r.left - s.left) / sx / W, (r.top - s.top) / sy / H, (r.right - s.left) / sx / W, (r.bottom - s.top) / sy / H].map((v) => +v.toFixed(4));
}
function probe(t, o = {}) {
  renderAt(t, { post: o.post, T3: o.T3 });
  camera.updateMatrixWorld();
  const seg = segAt(t), actors = [], th = Math.tan(camera.fov * Math.PI / 360), names = new Map();
  for (const root of actorRoots()) {
    const A = actorInfo(root); if (!A) continue;
    A.head.getWorldPosition(_p);
    const vz = -_p.clone().applyMatrix4(camera.matrixWorldInverse).z;
    const ndc = _p.clone().project(camera), x = (ndc.x + 1) / 2, y = (1 - ndc.y) / 2;
    const r = vz > 0 ? A.R / (vz * th) / 2 : 0, rx = r * H / W;
    let name = A.name || root.name || A.char?.name || A.kind || 'actor';
    const k = names.get(name) || 0; names.set(name, k + 1); if (k) name += '#' + k;
    actors.push({ name, x: +x.toFixed(4), y: +y.toFixed(4), r: +r.toFixed(4), onScreen: vz > camera.near && x + rx > 0 && x - rx < 1 && y + r > 0 && y - r < 1 });
  }
  const capEl = overlay.cap, capOn = capEl && +getComputedStyle(capEl).opacity > 0.01 && capEl.textContent.trim().length > 0;
  const capY = M3ON ? capOf(seg) : seg.def.cap ?? tl.settings.cap ?? cine.cap ?? 0.7;
  const cardsOut = [];
  const items = Array.isArray(cards.items) ? cards.items : null;
  if (items) for (const it of items) {
    if (!it.pos || it.pos.style.display === 'none') continue;
    if (+(it.el.style.opacity || 1) < 0.05) continue;
    const b = boxOf(it.el); if (b) cardsOut.push({ id: it.key, box: b });
  } else for (const el of document.querySelectorAll('#scards .sc-pos')) {
    if (el.style.display === 'none') continue;
    const b = boxOf(el.firstElementChild || el); if (b) cardsOut.push({ id: el.dataset.key || null, box: b });
  }
  return { t: CLK ? o.T3 ?? CLK.inv(t) : t, shot: seg.name ?? null, actors, cap: { y: capY, box: capOn ? boxOf(capEl) : null, text: capOn ? capEl.textContent.trim() : '' }, cards: cardsOut, cam: lastCam, set: curSet };
}

// ---------- shot list with internal cuts (shot.js cams parts flagged cut: true) ----------
function shotList() {
  return segs.map((s) => {
    let cuts = [];
    const cam = s.def.cam;
    if (typeof cam === 'function' && typeof cam.cutTimes === 'function') { try { cuts = cam.cutTimes(makeC(s.t0, s)).filter((x) => x > s.t0 && x < s.t1); } catch (e) { cuts = []; } }
    if (CLK) return { t0: CLK.inv(s.t0), t1: CLK.inv(s.t1), name: s.name, whip: s.whip, cuts: cuts.map((x) => CLK.inv(x)) };
    return { t0: s.t0, t1: s.t1, name: s.name, whip: s.whip, cuts };
  });
}

// ---------- shot grammar check (shots built with engine/shot.js carry meta) ----------
function checkGrammar() {
  const metas = segs.map((s) => (typeof s.def.cam === 'function' && s.def.cam.meta ? s.def.cam.meta : null));
  const n = metas.filter(Boolean).length;
  if (!n || cine.check === false) return;
  const warn = (m) => console.warn('shots: ' + m);
  for (let i = 1; i < segs.length; i++) {
    const a = metas[i - 1], b = metas[i];
    if (a && b && a.size && a.size === b.size && a.move && a.move === b.move) warn(`${segs[i - 1].name} -> ${segs[i].name}: same size (${a.size}) and move (${a.move}) back to back`);
  }
  const moves = metas.filter(Boolean).flatMap((m) => m.moves || [m.move]).filter(Boolean);
  const pushes = moves.filter((m) => m === 'push').length;
  if (moves.length >= 4 && pushes / moves.length > 0.5) warn(`push-ins are ${pushes}/${moves.length} of the moves (keep them under half)`);
  // only the shots that carry the data count (cameras written as plain functions have no angle or sx: no false alarms)
  const withAngle = metas.filter((m) => m && m.angle), angles = new Set(withAngle.map((m) => m.angle));
  if (withAngle.length >= 5 && angles.size < 2) warn(`only one camera angle (${[...angles][0]}): add low/high angles`);
  const withSx = metas.filter((m) => m && typeof m.sx === 'number');
  if (withSx.length >= 5 && !withSx.some((m) => m.offCentre || Math.abs(m.sx - 0.5) > 0.08)) warn('every framing is centred (sx 0.5): place subjects off-centre sometimes');
  let prevSet = null;
  segs.forEach((s, i) => {
    const set = typeof s.def.set === 'string' ? s.def.set : null, m = metas[i];
    if (set && set !== prevSet && m && m.size && !['ews', 'ws', 'fs'].includes(m.size)) warn(`${s.name}: first shot in set "${set}" is ${m.size}, no wide/establishing shot`);
    if (set) prevSet = set;
  });
}
checkGrammar();

// the page's clock is the heard one (timebase 2: drawn at the story's time)
window.renderAt = CLK ? (T, o = {}) => renderAt(CLK.fwd(T), { ...o, T3: T }) : renderAt;
window.probe = CLK ? (T, o = {}) => probe(CLK.fwd(T), { ...o, T3: T }) : probe;
window.shotList = shotList;
const T3of = (x) => (CLK && x != null ? +CLK.inv(x).toFixed(4) : x);
if (M3ON) window.shotStats = () => {
  renderAt(0, { post: false });
  const shots = shotStats();
  // the exposure match of each part (expo) and the one it would want with no limit (expoWant: qa.py EXPOSICIÓN)
  for (const x of shots) {
    const s = segs.find((q) => q.name === x.shot && x.t0 >= q.t0 - 1e-3 && x.t1 <= q.t1 + 1e-3); if (!s) continue;
    const f = expoOfPart(s, x.t0 + 1e-4), [a] = partOf(s, x.t0 + 1e-4), wnt = expoWant.get(s.idx + '|' + a.toFixed(4));
    x.expo = +f.toFixed(4); if (wnt != null) x.expoWant = +wnt.toFixed(4);
  }
  if (CLK) for (const x of shots) { x.t0 = T3of(x.t0); x.t1 = T3of(x.t1); }
  return { shots, caps: segs.map((s) => ({ shot: s.name, t0: T3of(s.t0), cap: capOf(s), auto: CAPS3.has(s.idx), worst: (CAPDBG.find((d) => d.shot === s.name && d.cap === capOf(s)) || {}).worst })), button: T3of(BTN3), ...(CLK ? { timebase: 2 } : {}) };
};
// every c.mark of the story (the scene logic of every frame, no pixels): [{ name, t, n (index among same-name marks), shot }]
// (timebase 2: every frame of the video, the marks' story times put on the heard clock)
window.collectEvents = () => {
  const seen = new Map(), N = Math.ceil((CLK ? raw0.duration : tl.duration) * 30);
  try {
    for (let f = 0; f <= N; f++) {
      const t = CLK ? CLK.fwd(Math.min(raw0.duration, f / 30)) : Math.min(tl.duration, f / 30), seg = segAt(t);
      MARKS = [];
      poseScene(t, seg);
      for (const [name, x] of MARKS) { const k = name + '@' + x.toFixed(3); if (!seen.has(k)) seen.set(k, { name, t: +(CLK ? CLK.inv(x) : x).toFixed(4), shot: seg.name }); }
    }
  } finally { MARKS = null; }
  const out = [...seen.values()].sort((a, b) => a.t - b.t), cnt = {};
  for (const e of out) e.n = (cnt[e.name] = (cnt[e.name] || 0) + 1) - 1;
  return out;
};
window.motor = { version: MOTOR, window: !!SMO, stats: WSTATS, ...(M3ON ? { m3: { carry: carry3, carryV, expo: expoCache, look: () => look3(), timebase: CLK ? 2 : 3, clock: CLK } } : {}) };
window.dbg = { scene, camera, tl, story, ctx };
window.timeline = { duration: CLK ? raw0.duration : tl.duration, fps: 30 };

if (qs.get('play') === '1') {
  const stage = document.getElementById('stage');
  const fit = () => { const s = Math.min(innerWidth / W, innerHeight / H); stage.style.transform = `scale(${s})`; };
  fit(); addEventListener('resize', fit);
  const audio = new Audio(`/${BUILD}/${qs.get('audio') || 'final_audio.wav'}`);
  let t0 = null;
  addEventListener('click', () => { audio.currentTime = 0; audio.play(); t0 = performance.now(); });
  const loop = () => { window.renderAt(t0 == null ? 0 : Math.min((performance.now() - t0) / 1000, window.timeline.duration)); requestAnimationFrame(loop); };
  loop();
} else renderAt(0);
window.ready = true;
