// COMIC look (setup({look: 'comic'}), videos 179+): cel shading in two hard steps + ink outlines + big two-line captions in the lower third.
// - applyComic(): patches the three.js light chunk once, so EVERY standard material (people, faces, props, sets) gets hard light bands without touching it.
// - makeInk(): post pass that draws ink lines from the depth + normal buffers the AO pass already renders (no extra scene pass). Transparent objects get no line.
//   Lines get thinner and lighter with distance; exclude an object from the ink by making its material transparent.
import * as THREE from 'three';
import {Pass, FullScreenQuad} from 'three/addons/postprocessing/Pass.js';

export function applyComic() {
  const C = THREE.ShaderChunk; if (C.__comic) return; C.__comic = 1;
  const BAND = 'float dotNLr = dot( geometryNormal, directLight.direction ); float dotNL = 0.34 * smoothstep( -0.02, 0.03, dotNLr ) + 0.52 * smoothstep( 0.30, 0.36, dotNLr );';
  C.lights_physical_pars_fragment = C.lights_physical_pars_fragment
    .replace('float dotNL = saturate( dot( geometryNormal, directLight.direction ) );\n\tvec3 irradiance = dotNL * directLight.color;\n\t#ifdef USE_CLEARCOAT', BAND + '\n\tvec3 irradiance = dotNL * directLight.color;\n\t#ifdef USE_CLEARCOAT')
    // the GGX term divides by ~0 at grazing angles: with the light band still on there, single white pixels flickered along the outlines. Keep the real N·L and cap it.
    .replace('reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );', 'reflectedLight.directSpecular += saturate( dotNLr ) * directLight.color * min( BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material ), vec3( 4.0 ) );');
  if (!C.lights_physical_pars_fragment.includes('dotNLr') || !C.lights_physical_pars_fragment.includes('min( BRDF_GGX(')) throw new Error('comic.js: three.js light chunk changed, patch not applied');
}

const VS = 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
export function makeInk(camera, ao, W, H, {width = 2.3, color = '#171029', strength = 1} = {}) {
  const mask = new THREE.WebGLRenderTarget(W, H, {depthBuffer: false}), px = new THREE.Vector2(1 / W, 1 / H);
  const edge = new THREE.ShaderMaterial({depthTest: false, depthWrite: false, uniforms: {tN: {value: null}, tD: {value: null}, px: {value: px}, near: {value: 0.1}, far: {value: 600}, w: {value: width}}, vertexShader: VS,
    fragmentShader: `uniform sampler2D tN, tD; uniform vec2 px; uniform float near, far, w; varying vec2 vUv;
      float Z(vec2 u) { float d = texture2D(tD, u).x; return near * far / (far - d * (far - near)); }
      vec3 N(vec2 u) { return normalize(texture2D(tN, u).xyz * 2.0 - 1.0); }
      void main() { float z0 = Z(vUv); vec3 n0 = N(vUv); float zm = z0, ed = 0.0, en = 0.0;
        float r = w * mix(1.0, 0.62, smoothstep(6.0, 26.0, z0));
        for (int i = 0; i < 4; i++) { float a = float(i) * 0.7853982; vec2 o = vec2(cos(a), sin(a)) * px * r; float A = Z(vUv + o), B = Z(vUv - o); zm = min(zm, min(A, B));
          ed = max(ed, abs(A + B - 2.0 * z0) / min(min(A, B), z0)); en = max(en, 1.0 - dot(N(vUv + o), N(vUv - o))); }
        float e = max(smoothstep(0.012, 0.03, ed), 0.85 * smoothstep(0.42, 0.8, en));
        e *= 1.0 - 0.75 * smoothstep(22.0, 90.0, zm); gl_FragColor = vec4(e, e, e, 1.0); }`});
  const mix = new THREE.ShaderMaterial({depthTest: false, depthWrite: false, uniforms: {tDiffuse: {value: null}, tM: {value: mask.texture}, px: {value: px}, ink: {value: new THREE.Color(color)}, k: {value: strength}}, vertexShader: VS,
    fragmentShader: `uniform sampler2D tDiffuse, tM; uniform vec2 px; uniform vec3 ink; uniform float k; varying vec2 vUv;
      void main() { vec4 c = texture2D(tDiffuse, vUv); float m = texture2D(tM, vUv).x * 0.4; m += 0.15 * (texture2D(tM, vUv + vec2(px.x, 0.0)).x + texture2D(tM, vUv - vec2(px.x, 0.0)).x + texture2D(tM, vUv + vec2(0.0, px.y)).x + texture2D(tM, vUv - vec2(0.0, px.y)).x);
        gl_FragColor = vec4(mix(c.rgb, ink + c.rgb * 0.05, clamp(m * k, 0.0, 1.0)), c.a); }`});
  const q1 = new FullScreenQuad(edge), q2 = new FullScreenQuad(mix), pass = new Pass(); pass.needsSwap = true;
  pass.render = (renderer, write, read) => { edge.uniforms.tN.value = ao.normalRenderTarget.texture; edge.uniforms.tD.value = ao.normalRenderTarget.depthTexture; edge.uniforms.near.value = camera.near; edge.uniforms.far.value = camera.far;
    renderer.setRenderTarget(mask); q1.render(renderer); mix.uniforms.tDiffuse.value = read.texture; renderer.setRenderTarget(pass.renderToScreen ? null : write); q2.render(renderer); };
  pass.setSize = () => {}; pass.width = edge.uniforms.w; pass.strength = mix.uniforms.k; return pass;
}
// captions: Lilita One, white / coloured key words with a thick ink border, two lines at most, lower third (cards and pills go at the top, y 170-420)
export const COMIC_CSS = `
@font-face{font-family:L;src:url(/node_modules/@fontsource/lilita-one/files/lilita-one-latin-400-normal.woff2)}
body.comic #cap{font-family:L,B;font-weight:400;font-size:104px;line-height:1.04;top:1240px;left:50px;right:50px;text-transform:uppercase;letter-spacing:.5px}
body.comic #cap span{-webkit-text-stroke:20px #171029;text-shadow:0 9px 0 #171029,0 16px 26px rgba(10,6,30,.45)}`;
// comicCard: dark rounded sign with a white border at the top (one or two lines: [text, colour]). y = centre
export function comicCard(g, t, t0, t1, lines, {x = 540, y = 300, size = 84, rot = 0} = {}) {
  if (t < t0 || t > t1) return; const p = Math.min(1, (t - t0) / 0.2), out = Math.min(1, Math.max(0, (t1 - t) / 0.13)), b = 1 + 2.70158 * Math.pow(p - 1, 3) + 1.70158 * Math.pow(p - 1, 2);
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(b * out, b * out); g.font = `400 ${size}px L`; g.textAlign = 'center'; g.textBaseline = 'middle';
  const w = Math.max(...lines.map(l => g.measureText(l[0].toUpperCase()).width)) + size * 0.95, lh = size * 1.06, h = lh * lines.length + size * 0.5;
  const rr = (dx, dy, c, s) => { g.beginPath(); g.roundRect(-w / 2 + dx, -h / 2 + dy, w, h, size * 0.28); if (s) { g.lineWidth = s; g.strokeStyle = c; g.stroke(); } else { g.fillStyle = c; g.fill(); } };
  rr(0, size * 0.13, 'rgba(12,8,34,.55)'); rr(0, 0, '#1b1436'); rr(0, 0, '#ffffff', size * 0.085);
  lines.forEach(([s, c], i) => { g.fillStyle = c || '#ffd23a'; g.fillText(s.toUpperCase(), 0, (i - (lines.length - 1) / 2) * lh + size * 0.05); }); g.restore();
}
// comicTag: red speech tag with a pointer to a thing on screen (x, y = tip of the pointer)
export function comicTag(g, t, t0, t1, text, {x = 540, y = 700, size = 58, bg = '#ff5a5f', fg = '#171029', up = true} = {}) {
  if (t < t0 || t > t1) return; const p = Math.min(1, (t - t0) / 0.18), out = Math.min(1, Math.max(0, (t1 - t) / 0.12)), s = p * out, d = up ? -1 : 1;
  g.save(); g.translate(x, y); g.scale(s, s); g.font = `400 ${size}px L`; const w = g.measureText(text.toUpperCase()).width + size * 1.1, h = size * 1.5, cy = d * (h / 2 + size * 0.5);
  g.beginPath(); g.roundRect(-w / 2, cy - h / 2, w, h, size * 0.3); g.moveTo(-size * 0.32, d * size * 0.52); g.lineTo(0, 0); g.lineTo(size * 0.32, d * size * 0.52); g.lineJoin = 'round'; g.lineWidth = size * 0.2; g.strokeStyle = '#171029'; g.stroke(); g.fillStyle = bg; g.fill();
  g.beginPath(); g.moveTo(-size * 0.32, d * size * 0.6); g.lineTo(0, 0); g.lineTo(size * 0.32, d * size * 0.6); g.fill(); g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text.toUpperCase(), 0, cy + size * 0.05); g.restore();
}
