// In-page renderer: loads a program (list of shots on a timeline) and renders any frame on demand.
import { Stage, W, H, FPS } from '../engine/core.js';
import { Overlay } from '../engine/overlay.js';

const stage = new Stage();
const ov = new Overlay();
const out = document.createElement('canvas'); out.width = W; out.height = H; document.body.appendChild(out);
const octx = out.getContext('2d');
let shots = [], cur = null, state = null, words = [], lastF = -9;

window.loadProgram = async (modPath, wordsPath) => {
  await Promise.all([document.fonts.load('900 80px Inter'), document.fonts.load('700 40px Inter')]).catch(() => {});
  if (wordsPath) words = (await (await fetch(wordsPath)).json()).words || [];
  const mod = await import(modPath);
  shots = mod.shots.slice().sort((a, b) => a.start - b.start);
  window.META = mod.META || null;   // optional data of a programme for the node tools (cues.cjs writes it next to the cues)
  // a shot that declares no `end` runs until the next shot starts (the last one needs `end` or the module exports END)
  shots.forEach((s, i) => { if (s.end === undefined) s.end = i + 1 < shots.length ? shots[i + 1].start : (mod.END ?? s.start + 1); });
  const end = Math.max(...shots.map((s) => s.end));
  return { frames: Math.round(end * FPS), duration: end, shots: shots.map((s) => ({ id: s.id, start: s.start, end: s.end })) };
};

function ctxFor(s, T) {
  return { stage, ov, scene: stage.scene, T, dur: s.end - s.start, words, FPS, shot: s };
}

/** draw frame f into the `out` canvas (no encoding) */
function drawFrame(f, render = true) {
  const T = (f + 0.5) / FPS;
  const s = shots.find((x) => T >= x.start && T < x.end) || (T < shots[0].start ? shots[0] : shots[shots.length - 1]);
  try {
    const fresh = s !== cur || f !== lastF + 1; lastF = f;
    if (s !== cur) { cur = null; stage.newScene(); state = s.build(ctxFor(s, T)) || {}; cur = s; }
    ov.begin();
    s.update(ctxFor(s, T), T - s.start, state);
    // a frame that does not follow the previous one (first frame of a shot / of a render chunk / of a still) runs update twice,
    // so that S.stage.project() calls made before S.stage.cam() see this frame's camera instead of a stale one
    if (fresh) { ov.begin(); s.update(ctxFor(s, T), T - s.start, state); }
  } catch (e) { e.message = `[shot ${s.id} @ local ${(T - s.start).toFixed(2)}s / abs ${T.toFixed(2)}s] ` + e.message; throw e; }
  if (render) stage.render();
  ov.compose(octx, render ? stage.canvas : blank);
  return s;
}
const blank = document.createElement('canvas'); blank.width = 16; blank.height = 9;
/** fast check without 3-D rendering: runs build / update / overlay for frames f0..f1 (every step-th) and reports exceptions, NaN transforms and update cost per shot */
window.smoke = (f0, f1, step = 2) => {
  const errs = [], bad = new Set(), cost = {}; const fin = (v) => Number.isFinite(v.x + v.y + v.z);
  for (let f = f0; f < f1; f += step) {
    const T = (f + 0.5) / FPS, s = shots.find((x) => T >= x.start && T < x.end) || shots[shots.length - 1];
    if (bad.has(s.id)) continue;
    const t0 = performance.now(), isNew = s !== cur; lastF = f - 1;
    try {
      drawFrame(f, false);
      let nan = null; const c = stage.camera;
      stage.scene.traverse((o) => { if (!nan && !(fin(o.position) && fin(o.scale) && Number.isFinite(o.quaternion.x + o.quaternion.y + o.quaternion.z + o.quaternion.w))) nan = o.name || o.type; });
      if (!(fin(c.position) && Number.isFinite(c.quaternion.x + c.quaternion.w + c.fov))) nan = 'the camera';
      if (nan) { errs.push({ id: s.id, t: +(T - s.start).toFixed(2), msg: 'NaN transform on ' + nan }); bad.add(s.id); }
    } catch (e) { errs.push({ id: s.id, t: +(T - s.start).toFixed(2), msg: String(e.message).slice(0, 400) }); bad.add(s.id); cur = null; }
    const ms = performance.now() - t0, k = cost[s.id] || (cost[s.id] = { n: 0, sum: 0, build: 0 });
    if (isNew) k.build += ms; else { k.n++; k.sum += ms; }
  }
  return { errs, cost };
};
async function encode(canvas, quality, type) {
  const blob = await new Promise((r) => canvas.toBlob(r, type, quality));
  const buf = new Uint8Array(await blob.arrayBuffer());
  let str = ''; const CH = 0x8000;
  for (let i = 0; i < buf.length; i += CH) str += String.fromCharCode.apply(null, buf.subarray(i, i + CH));
  return btoa(str);
}
window.renderFrame = async (f, quality = 0.93, type = 'image/jpeg') => { drawFrame(f); return encode(out, quality, type); };

/** contact sheet: frames[] tiled `cols` wide at tile width `tw`, each with a label; returns {b64, ms[]} */
window.renderSheet = async (frames, labels, cols = 3, tw = 640, quality = 0.88) => {
  const th = Math.round(tw * H / W), rows = Math.ceil(frames.length / cols);
  const sh = document.createElement('canvas'); sh.width = cols * tw; sh.height = rows * th; const c = sh.getContext('2d');
  c.fillStyle = '#111'; c.fillRect(0, 0, sh.width, sh.height); c.imageSmoothingQuality = 'high';
  const ms = [];
  for (let i = 0; i < frames.length; i++) {
    const t0 = performance.now(); drawFrame(frames[i]); ms.push(Math.round(performance.now() - t0));
    const x = (i % cols) * tw, y = Math.floor(i / cols) * th;
    c.drawImage(out, x, y, tw, th);
    c.font = '700 20px Inter, sans-serif'; c.textBaseline = 'top'; const txt = labels[i] || ''; const w = c.measureText(txt).width + 12;
    c.fillStyle = 'rgba(0,0,0,0.72)'; c.fillRect(x, y, w, 26); c.fillStyle = '#ffe14a'; c.fillText(txt, x + 6, y + 3);
    c.strokeStyle = '#111'; c.lineWidth = 2; c.strokeRect(x, y, tw, th);
  }
  return { b64: await encode(sh, quality, 'image/jpeg'), ms };
};
/** static data of every shot (id, times, sfx cues, doc) for the cue sheet / shot list */
window.shotData = () => shots.map((s) => ({ id: s.id, start: s.start, end: s.end, sfx: s.sfx || [], doc: s.doc || null, music: s.music || null }));
window.ready = true;
