// In-page renderer: loads a program (list of shots on a timeline) and renders any frame on demand.
import { Stage, W, H, FPS } from '../engine/core.js';
import { Overlay } from '../engine/overlay.js';

const stage = new Stage();
const ov = new Overlay();
const out = document.createElement('canvas'); out.width = W; out.height = H; document.body.appendChild(out);
const octx = out.getContext('2d');
let shots = [], cur = null, state = null, words = [];

window.loadProgram = async (modPath, wordsPath) => {
  await Promise.all([document.fonts.load('900 80px Inter'), document.fonts.load('700 40px Inter')]).catch(() => {});
  if (wordsPath) words = (await (await fetch(wordsPath)).json()).words || [];
  const mod = await import(modPath);
  shots = mod.shots;
  const end = Math.max(...shots.map((s) => s.end));
  return { frames: Math.round(end * FPS), duration: end, shots: shots.map((s) => ({ id: s.id, start: s.start, end: s.end })) };
};

function ctxFor(s, T) {
  return { stage, ov, scene: stage.scene, T, dur: s.end - s.start, words, FPS };
}

window.renderFrame = async (f, quality = 0.93, type = 'image/jpeg') => {
  const T = (f + 0.5) / FPS;
  const s = shots.find((x) => T >= x.start && T < x.end) || shots[shots.length - 1];
  if (s !== cur) { stage.newScene(); state = s.build(ctxFor(s, T)) || {}; cur = s; }
  ov.begin();
  s.update(ctxFor(s, T), T - s.start, state);
  stage.render();
  ov.compose(octx, stage.canvas);
  const blob = await new Promise((r) => out.toBlob(r, type, quality));
  const buf = new Uint8Array(await blob.arrayBuffer());
  let str = ''; const CH = 0x8000;
  for (let i = 0; i < buf.length; i += CH) str += String.fromCharCode.apply(null, buf.subarray(i, i + CH));
  return btoa(str);
};
window.ready = true;
