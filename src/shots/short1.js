// YOUTUBE SHORT #1 — “What happens when AI takes over the world?” in under a minute, 1080×1920.
//
// A re-edit of the film. Every CLIP is a stretch of film time: narration, picture and sound effects of that stretch are taken together,
// so everything stays in sync by construction. Every film shot is re-framed for 9:16 by the adapter below (same camera position, new
// aim and lens), its 16:9 overlay is dropped / kept / remapped, and the Short adds its own hook title, captions and button.
//
//   VERT=1 node src/render/sheet.cjs src/shots/short1.js build/shorts/s1/a.jpg "all*2" 8 270
//   VERT=1 node src/render/cues.cjs  src/shots/short1.js build/shorts/s1/cues.json      (also writes meta.json for the sound mix)
import { THREE, W, H, clamp, ease, lerp, tw, bump, pop, hash } from '../engine/core.js';
import { TL, at, bs, be, beat } from '../engine/timeline.js';
import { FONT, drawAIFace } from '../engine/overlay.js';
import * as ui from '../engine/ui.js';
import * as F from '../engine/fx.js';
import { shots as FILM } from './film.js';
import { tapButton, burst } from './s2a.js';
import { popup, thumb } from './s8a.js';
import { golden } from './s8b.js';

if (W !== 1080) throw new Error('short1.js is a vertical programme: run the tools with VERT=1');
const MINT = ui.UI.mint, YELLOW = '#ffe14a', INK = '#141230';

// ───────────────────────── the cut ─────────────────────────
// a … b: film seconds (picture + effects). vb: where the narration of the clip stops (default b) — the rest plays without voice.
const CLIPS = [
  { a: bs('1.3') - 0.06, b: be('1.3') + 0.1 },                                                              // the question · not the movie version · polite, convenient, free shipping
  { a: bs('2.1') - 0.16, b: at('2.1', 'One day') + 0.2, vb: at('2.1', 'One day') - 0.12 },                  // it starts with a button (+ a breath for the pop)
  { a: at('2.1', 'Let AI') - 0.09, b: at('2.2', "it's for") - 0.14 },                                       // “let AI handle it?” · the first time you press it,
  { a: bs('2.3') - 0.1, b: at('2.3', 'Cancelling') - 0.25 },                                                // it works. again. and again. taxes. calendar.
  { a: at('2.5', 'Pretty soon') - 0.22, b: be('2.5') + 0.15 },                                               // my AI is emailing your AI
  { a: bs('8.3') - 0.1, b: be('8.3') + 0.12 },                                                               // nothing was taken. it was handed over.
  { a: at('8.8', 'The future') - 0.18, b: be('8.8') + 0.75 },                                               // it shows up as a button. think before you press it.
];
{ let s = 0; for (const c of CLIPS) { c.s = s; c.vb = c.vb ?? c.b; s += c.b - c.a; } }
export const END = CLIPS[CLIPS.length - 1].s + CLIPS[CLIPS.length - 1].b - CLIPS[CLIPS.length - 1].a;
/** film seconds → Short seconds (inside a clip) */
const toShort = (f) => { const c = CLIPS.find((x) => f >= x.a - 1e-6 && f < x.b + 1e-6); if (!c) throw new Error(`film time ${f.toFixed(2)} is not in the Short`); return c.s + f - c.a; };

// picture: one piece per (clip × film shot); slivers shorter than 0.3 s are swallowed by the piece before them (the picture cuts a few frames after the voice)
const pieces = [];
for (const c of CLIPS) {
  const mine = [];
  for (const fs of FILM) { const i0 = Math.max(c.a, fs.start), i1 = Math.min(c.b, fs.end); if (i1 - i0 > 1e-6) mine.push({ fs, clip: c, in: i0 - fs.start, start: c.s + i0 - c.a, end: c.s + i1 - c.a }); }
  mine.forEach((p, i) => {
    const prev = pieces[pieces.length - 1];
    if (p.end - p.start < 0.3 && prev && (i === 0 || i === mine.length - 1)) prev.end = p.end; else pieces.push(p);
  });
}

// ───────────────────────── 9:16 adapter ─────────────────────────
/** re-aim and re-lens the film camera: the 9:16 frame shows the fraction k of the film frame's width, centred on the film-frame point (cx, cy) in −1…1 */
function reframe(st, v, tl) {
  const c = st.camera, val = (x) => (typeof x === 'function' ? x(tl) : x), k = val(v.k), cx = val(v.cx), cy = val(v.cy), th = Math.tan(c.fov * Math.PI / 360);
  if (cx || cy) {
    const fwd = new THREE.Vector3(0, 0, -1).applyQuaternion(c.quaternion), dir = new THREE.Vector3(cx * th * 16 / 9, cy * th, -1).normalize().applyQuaternion(c.quaternion);
    c.quaternion.premultiply(new THREE.Quaternion().setFromUnitVectors(fwd, dir));
  }
  c.fov = 2 * Math.atan(k * (256 / 81) * th) * 180 / Math.PI; c.updateProjectionMatrix(); c.updateMatrixWorld(true);
}
/** run fn (which queues overlay drawings) and wrap everything it queued in a canvas transform */
function wrap(S, pre, fn) { const q0 = S.ov.q.length; fn(); for (const d of S.ov.q.splice(q0)) S.ov.add((c) => { c.save(); pre(c); d(c); c.restore(); }); }

const DEF = { k: 0.52, cx: 0, cy: -0.22, ov: 'drop' };       // ov: 'drop' | 'keep' (as queued, 1:1 pixels) | [scale, dx, dy] (film overlay space → frame)
const BTN = { x: 540, y: 1455, w: 580 };                      // where the film's “let AI handle it?” button sits in the 9:16 frame
const loc = (fs, id, phrase, n = 1, edge = 's') => at(id, phrase, n, edge) - fs.start;

const macroView = { k: 0.6, cy: -0.42 };                     // the giant phone: button above the captions, Mango's eyes below the top edge
const pressExtra = (n, P) => (S, t, R, fs) => { const p = P - fs.start; burst(S, t, p, [0.15, 0.42, 0.05], 300); ui.counter(S, t, { x: 540, y: 1425, value: t < p ? n : n + 1, prefix: 'presses: ', size: 78, card: true }); };
const kfe = (t, pts) => { for (let i = 1; i < pts.length; i++) if (t < pts[i][0]) return lerp(pts[i - 1][1], pts[i][1], ease.inOut(clamp((t - pts[i - 1][0]) / (pts[i][0] - pts[i - 1][0])))); return pts[pts.length - 1][1]; };
const F21a = FILM.find((x) => x.id === '2.1a'), F25e = FILM.find((x) => x.id === '2.5e');
const fall = (t) => tw(t, loc(F21a, '2.1', 'invasion'), loc(F21a, '2.1', 'invasion') + 0.85, 0, 1, ease.inOut);

const VIEW = {
  '1.3a': { ov: 'keep', cy: 0.12 },
  '1.3b': { cy: 0 },
  '1.3c': { k: 0.36, cy: 0.05, extra(S, t, R, fs) {
    const mv = loc(fs, '1.3', 'movie'), sp = loc(fs, '1.3', 'lasers') + 0.25;
    ui.scanlines(S, 0.1);
    S.ov.label({ text: 'the movie version', x: 540, y: 330, size: 88, t, t0: mv, t1: sp - 0.05 });
    ui.stamp(S, t, { text: 'not this', x: 540, y: 860, t0: sp, rot: -0.1, size: 200, color: '#ff4a3d' });
  } },
  '1.3d': { extra(S, t, R) {
    const q = S.stage.project([R.bot.p.x, 1.35, R.bot.p.z]);
    S.ov.label({ text: 'the actual takeover', x: 540, y: 330, size: 84, t, t0: 0.3, arrowTo: [q[0] + 30, q[1] - 40], arrowFrom: [140, 70], bend: 0.2 });
  } },
  '1.3e': { extra(S, t, R, fs) {                              // the film's three tags, placed for 9:16
    const polite = loc(fs, '1.3', 'polite'), conv = loc(fs, '1.3', 'convenient'), free = loc(fs, '1.3', 'free'), q = S.stage.project([R.bot.p.x, 1.5, R.bot.p.z]), k = S.stage.project(R.pkgH.position);
    ui.tag(S, t, { text: 'polite', icon: 'check', x: q[0] - 10, y: q[1] - 150, t0: polite + 0.2, t1: conv + 0.7, size: 56 });
    ui.tag(S, t, { text: 'convenient', icon: 'check', x: 540, y: 205, t0: conv + 0.35, t1: free - 0.1, size: 56 });
    ui.tag(S, t, { text: 'arrives yesterday', icon: 'star', x: k[0] + 290, y: k[1] - 6, t0: free + 0.05, size: 48 });
  } },
  '2.1a': { k: (t) => lerp(0.78, 0.45, fall(t)), cy: -0.3 },
  '2.1b': { k: 0.45, cy: -0.5, ov: [0.8, -676, 36] },
  '2.1c': { ...macroView, ov: 'keep' },
  '2.2a': { ...macroView, ov: 'keep' },
  '2.3a': { ...macroView, extra: pressExtra(1, at('2.3', 'works') - 0.02) },
  '2.3b': { ...macroView, extra: pressExtra(2, at('2.3', 'press')) },
  '2.3c': { ...macroView, extra: pressExtra(3, at('2.3', 'again', 2)) },
  '2.3d': { k: 0.6, cx: -0.05, extra(S, t, R, fs) { tapButton(S, t, 0.05, loc(fs, '2.3', 'taxes') + 0.18, BTN); } },
  '2.3e': { k: 0.68, cx: -0.06, extra(S, t, R, fs) { tapButton(S, t, 0, loc(fs, '2.3', 'calendar') + 0.16, BTN); } },
  '2.5d': { k: 0.72, extra(S, t, R, fs) {
    S.ov.add((c) => { c.fillStyle = '#fff'; c.fillRect(W / 2 - 7, 0, 14, H); });
    const a = S.stage.project([-1.2, 1.3, 0.2]), b = S.stage.project([1.2, 1.3, 0.2]);
    S.ov.label({ text: 'my AI', x: 270, y: 380, size: 96, t, t0: loc(fs, '2.5', 'my'), arrowTo: [a[0] - 20, a[1] - 20], arrowFrom: [-40, 70], bend: 0.25 });
    S.ov.label({ text: 'your AI', x: 810, y: 380, size: 96, t, t0: loc(fs, '2.5', 'your'), arrowTo: [b[0] + 20, b[1] - 20], arrowFrom: [40, 70], bend: -0.25 });
  } },
  // the meeting is a wide gag: the 9:16 frame starts on the chart and the bots, pans out to the humans with their ice creams, and comes back for the high-five
  '2.5e': { k: 0.56, cx: (t) => kfe(t, [[0, -0.3], [loc(F25e, '2.5', 'Neither') - 0.3, -0.3], [loc(F25e, '2.5', 'Neither') + 0.35, 0.52], [loc(F25e, '2.5', 'It', 3) - 0.4, 0.52], [loc(F25e, '2.5', 'It', 3) + 0.15, -0.02]]),
    extra(S, t, R, fs) {
      const hp = S.stage.project([0, 1.55, 0.22]), gr = loc(fs, '2.5', 'great');
      F.impactStar(S, t, { x: hp[0], y: hp[1], t0: gr, size: 70, color: '#ffc83d', dur: 0.4 });
      ui.tag(S, t, { text: 'humans needed: 0', icon: 'check', x: 540, y: 330, t0: loc(fs, '2.5', 'It', 3) + 0.15, size: 58 });   // the caption already says the line; the tag adds the joke
    } },
  '8.3a': { extra(S, t, R, fs) { titleCard(S, t, { pop: true, strike: tw(t, loc(fs, '8.3', 'took'), loc(fs, '8.3', 'over', 1, 'e') + 0.12, 0, 1), write: 0 }); } },
  '8.3b': { extra(S, t, R, fs) { titleCard(S, t + fs.start - FILM.find((x) => x.id === '8.3a').start, { pop: false, strike: 1, write: tw(t, 0.06, 1.05, 0, 1) }); } },
  '8.3c': { k: 0.53, cx: -0.03, extra(S, t, R, fs) {
    const pp = loc(fs, '8.3', 'handed') - 0.05, tap = loc(fs, '8.3', 'over', 2, 'e') - 0.05;
    popup(S, { x: 560, y: 410, w: 640, h: 470, rot: 0.02, k: 0.82 * pop(t, pp, 0.28), lines: ['are you sure?'], size: 72, btn: 'yes', press: bump(t, tap - 0.02, 0.3), done: t > tap });
    wrap(S, (c) => { c.translate(590, 530); c.rotate(-0.8); c.scale(1.25, 1.25); }, () => thumb(S, t, 0, -30, tap));
  } },
  '8.3d': { k: 0.56, cy: -0.12, ov: [0.8, 108, -536] },
  '8.8c': { ov: 'keep', cy: -0.63 },
  '8.8d': { extra(S, t, R, fs) { golden(S, 0.9); ui.aiButton(S, t, { ...BTN, t0: loc(fs, '8.8', 'button') - 0.02 }); } },
  '8.8e': { cy: -0.36, extra(S, t, R, fs) {
    const black = loc(fs, '8.8', 'it', 2, 'e');
    if (t < black) golden(S, 0.9);
    else { S.ov.fade = 0; S.ov.add((c) => { c.fillStyle = '#000'; c.fillRect(0, 0, W, H); }); }      // the last image: black, and the button is still there
    ui.aiButton(S, t, { ...BTN, t0: -1 });
  }, sfx: (fs) => [[loc(fs, '8.8', 'it', 2, 'e') + 0.18, 'button', { gain: -4 }]] },
};

/** the film's title card (8.3a/b) in the layout of the Short's hook title: “takes over” is struck out and “we hand” is written in before “AI” */
function titleCard(S, t, o) {
  const push = 1 + 0.045 * tw(t, 0, 4.4, 0, 1, ease.out);
  S.ov.add((c) => {
    const g = c.createRadialGradient(W / 2, H * 0.4, 100, W / 2, H * 0.4, 1300); g.addColorStop(0, '#2c3778'); g.addColorStop(1, '#0d1130'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 60; i++) { c.save(); c.globalAlpha = 0.07; drawAIFace(c, (hash(i * 3.3) * W + t * 14) % W, hash(i * 9.1) * H, 30 + 34 * hash(i), {}); c.restore(); }
    c.save(); c.translate(W / 2, H * 0.4); c.scale(push, push); c.translate(-W / 2, -H * 0.4);
    c.textBaseline = 'middle'; c.lineJoin = 'round';
    const L = [{ y: lerp(640, 470, ease.inOut(clamp(o.write / 0.3))), size: 96, text: 'what happens when' }, { y: 800, size: 132, text: 'AI takes over' }, { y: 960, size: 132, text: 'the world?' }];
    let n = 0, ai = 0, over = null;
    L.forEach((l, li) => {
      c.font = `900 ${l.size}px ${FONT}`; const sp = c.measureText(' ').width * 1.1, ws = l.text.split(' '), wd = ws.map((w) => c.measureText(w).width); let x = W / 2 - (wd.reduce((a, b) => a + b, 0) + sp * (ws.length - 1)) / 2;
      if (li === 1) { ai = x; over = [x + wd[0] + sp, x + wd[0] + sp + wd[1] + sp + wd[2]]; }
      ws.forEach((w, i) => {
        const k = o.pop ? clamp((t - 0.04 - n * 0.075) / 0.24) : 1, struck = li === 1 && i > 0; n++;
        if (k > 0) { const s = ease.outBack(k); c.save(); c.translate(x + wd[i] / 2, l.y); c.scale(s, s); c.textAlign = 'center'; c.globalAlpha = clamp(k * 3) * (struck ? 1 - 0.3 * o.strike : 1);
          c.lineWidth = l.size * 0.12; c.strokeStyle = '#0a0d24'; c.strokeText(w, 0, 0); c.fillStyle = struck ? MINT : '#fff'; c.fillText(w, 0, 0); c.restore(); }
        x += wd[i] + sp;
      });
    });
    c.lineCap = 'round';
    if (o.strike > 0) {                                    // two quick marker strokes through “takes over”
      c.strokeStyle = '#ff4a3d'; c.lineWidth = 15;
      [[0, 14, -12], [1, -16, 20]].forEach(([i, y0, y1]) => { const k = clamp(o.strike * 2 - i); if (k <= 0) return; const a = over[0] - 18, b = over[1] + 20; c.beginPath(); c.moveTo(a, L[1].y + y0); c.quadraticCurveTo(lerp(a, b, k * 0.5), L[1].y + (y0 + y1) / 2 - 10, lerp(a, b, k), L[1].y + lerp(y0, y1, k)); c.stroke(); });
    }
    if (o.write > 0) {                                     // the correction, squeezed in before “AI”
      const cx = ai - 12, y = L[1].y, k = clamp((o.write - 0.2) / 0.8), a = clamp(o.write / 0.2);
      c.strokeStyle = MINT; c.lineWidth = 16;
      c.beginPath(); c.moveTo(cx - 40, y + 60); c.lineTo(lerp(cx - 40, cx, clamp(a * 2)), lerp(y + 60, y - 6, clamp(a * 2))); if (a > 0.5) c.lineTo(lerp(cx, cx + 40, a * 2 - 1), lerp(y - 6, y + 60, a * 2 - 1)); c.stroke();
      c.font = `italic 900 142px ${FONT}`; c.textAlign = 'left'; const w2 = c.measureText('we hand').width;
      c.save(); c.translate(cx - 26, 640); c.rotate(-0.05); c.beginPath(); c.rect(-40, -120, (w2 + 80) * k, 240); c.clip(); c.lineWidth = 17; c.strokeStyle = '#0a0d24'; c.strokeText('we hand', 0, 0); c.fillStyle = MINT; c.fillText('we hand', 0, 0); c.restore();
    }
    c.restore();
  });
}

// ───────────────────────── hook title + captions ─────────────────────────
// the narration that survives the cut, in Short time
const WORDS = [];
for (const c of CLIPS) for (const id of Object.keys(TL.beats)) for (const [w, s0, e0] of TL.beats[id].words) if (s0 >= c.a - 0.02 && s0 < c.vb - 0.05) WORDS.push({ w, s: c.s + s0 - c.a, e: c.s + Math.min(e0, c.vb) - c.a, clip: c });
WORDS.sort((x, y) => x.s - y.s);
const HOOK_END = toShort(FILM.find((x) => x.id === '1.3c').start);          // the title stays until the robots arrive
const tidy = (w) => w.replace(/^"/, '“').replace(/"([.,?!]*)$/, '”$1').replace(/\.\.\.$/, '…').replace(/[.,:;]+$/, '');
// the caption cards, hand-broken where the narrator breathes ( | = next card); checked word by word against the narration
const CARDS = `Not the movie version, | with the red-eyed | robots and the lasers. | The realistic version. | The one where | the takeover is | polite, | convenient... |
  and comes with | free shipping. | It doesn't start | with an invasion. | It starts with | a button. | "Let AI handle it?" | The first time | you press it, | It works. |
  So you press it | again. | And again. | Your taxes. | Your calendar. | Pretty soon, | my AI is emailing | your AI. | They schedule | a meeting. | Neither of us | attends. |
  It goes great. | The AI never | took over the world. | Nothing was taken. | It was handed over. | One small, | reasonable, | half-asleep | "yes" | at a time. |
  The future | doesn't show up | with an army. | It shows up | as a button. | So think... | before you press it.`.split('|').map((x) => x.trim().split(/\s+/));
const CHUNKS = [];
{ const cap = WORDS.filter((x) => x.s >= HOOK_END - 0.05); let i = 0;
  for (const card of CARDS) {
    const ws = cap.slice(i, i + card.length); i += card.length;
    if (ws.length !== card.length || ws.some((x, k) => x.w !== card[k])) throw new Error(`captions: card “${card.join(' ')}” does not match the narration “${ws.map((x) => x.w).join(' ')}”`);
    CHUNKS.push({ words: ws.map((x) => ({ ...x, txt: tidy(x.w) })) });
  }
  if (i !== cap.length) throw new Error(`captions: ${cap.length - i} narration words have no card: ${cap.slice(i).map((x) => x.w).join(' ')}`);
  CHUNKS.forEach((c, k) => {                                // a card stays until the next one of the same clip, but never across a cut to another part of the film
    c.t0 = c.words[0].s - 0.06; const last = c.words[c.words.length - 1], nx = CHUNKS[k + 1], cut = last.clip.s + last.clip.b - last.clip.a;
    c.t1 = nx && nx.words[0].clip === last.clip && nx.words[0].s - 0.06 - last.e < 0.7 ? nx.words[0].s - 0.06 : Math.min(last.e + 0.4, cut - 0.1);
  });
}
const CAP_Y = 1262;
function captions(S, T) {
  const ch = CHUNKS.find((c) => T >= c.t0 && T < c.t1); if (!ch) return;
  S.ov.add((c) => {
    let size = 100; c.font = `900 ${size}px ${FONT}`;
    let wd = ch.words.map((w) => c.measureText(w.txt).width), gap = size * 0.34, total = wd.reduce((a, b) => a + b, 0) + gap * (wd.length - 1);
    if (total > 830) { const f = 830 / total; size *= f; gap *= f; total = 830; wd = wd.map((x) => x * f); c.font = `900 ${size}px ${FONT}`; }
    const k = ease.outBack(clamp((T - ch.t0) / 0.13));
    c.save(); c.translate(W / 2, CAP_Y); c.scale(0.8 + 0.2 * k, 0.8 + 0.2 * k); c.globalAlpha = clamp((T - ch.t0) / 0.05);
    c.textBaseline = 'middle'; c.textAlign = 'center'; c.lineJoin = 'round';
    let x = -total / 2;
    ch.words.forEach((w, i) => {
      const nx = ch.words[i + 1], on = T >= w.s - 0.05 && (!nx || T < nx.s - 0.05), b = on ? 1 + 0.1 * (1 - clamp((T - w.s + 0.05) / 0.18)) : 1;      // a quick bump, then back to size: a word that stays big closes the gaps to its neighbours
      c.save(); c.translate(x + wd[i] / 2, 0); c.scale(b, b);
      c.shadowColor = 'rgba(0,0,0,0.55)'; c.shadowBlur = 20; c.shadowOffsetY = 8; c.lineWidth = size * 0.22; c.strokeStyle = INK; c.strokeText(w.txt, 0, 0);
      c.shadowColor = 'transparent'; c.fillStyle = on ? YELLOW : '#fff'; c.fillText(w.txt, 0, 0); c.restore();
      x += wd[i] + gap;
    });
    c.restore();
  });
}
// the hook: the question is on screen from the first frame; every word bumps as it is spoken
const HOOK = [{ y: 262, size: 86, words: ['what', 'happens', 'when'] }, { y: 382, size: 124, words: ['AI', 'takes', 'over'] }, { y: 520, size: 124, words: ['the', 'world?'] }];
{ const said = WORDS.filter((x) => x.s < HOOK_END); let n = 0;
  for (const l of HOOK) l.words = l.words.map((w) => ({ w, n: n++, s: (said.find((x) => tidy(x.w).toLowerCase() === w.toLowerCase()) || { s: 0 }).s })); }
function hookTitle(S, T) {
  const out = clamp((T - HOOK_END + 0.14) / 0.12); if (out >= 1) return;
  S.ov.add((c) => {
    const g = c.createLinearGradient(0, 0, 0, 760); g.addColorStop(0, 'rgba(12,10,36,0.62)'); g.addColorStop(0.75, 'rgba(12,10,36,0.28)'); g.addColorStop(1, 'rgba(12,10,36,0)');
    c.save(); c.globalAlpha = 1 - out; c.fillStyle = g; c.fillRect(0, 0, W, 760); c.restore();
    c.textBaseline = 'middle'; c.textAlign = 'center'; c.lineJoin = 'round';
    for (const l of HOOK) {
      c.font = `900 ${l.size}px ${FONT}`; const sp = l.size * 0.31, wd = l.words.map((x) => c.measureText(x.w).width); let x = W / 2 - (wd.reduce((a, b) => a + b, 0) + sp * (wd.length - 1)) / 2;
      l.words.forEach((wd_, i) => {
        const k = 1, s = (1 + 0.05 * (1 - ease.out(clamp(T / 0.3)))) * (1 + 0.07 * bump(T, wd_.s + 0.02, 0.3)) * (1 - out), mint = wd_.w === 'takes' || wd_.w === 'over';
        if (k > 0) { c.save(); c.translate(x + wd[i] / 2, l.y); c.scale(s, s); c.globalAlpha = clamp(k * 3);
          c.shadowColor = 'rgba(0,0,0,0.5)'; c.shadowBlur = 22; c.shadowOffsetY = 9; c.lineWidth = l.size * 0.2; c.strokeStyle = INK; c.strokeText(wd_.w, 0, 0);
          c.shadowColor = 'transparent'; c.fillStyle = mint ? MINT : '#fff'; c.fillText(wd_.w, 0, 0); c.restore(); }
        x += wd[i] + sp;
      });
    }
  });
  ui.tag(S, T, { text: 'a thought experiment', icon: 'star', x: 540, y: 640, t0: 0.85, t1: HOOK_END - 0.2, size: 44 });      // honesty rule: this is fiction
}
function hud(S, T) { if (T < HOOK_END) hookTitle(S, T); captions(S, T); }

// ───────────────────────── the programme ─────────────────────────
export const shots = pieces.map((p) => {
  const fs = p.fs, v = { ...DEF, ...(VIEW[fs.id] || {}) }, dur = fs.end - fs.start, len = p.end - p.start;
  const ctx = (S, tl) => ({ ...S, dur, shot: fs, T: fs.start + tl });
  const sfx = [];
  for (const [t0, name, o] of [...(fs.sfx || []), ...(v.sfx ? v.sfx(fs) : [])]) {
    const running = o && o.dur && t0 < p.in && t0 + o.dur > p.in + 0.3;                            // an ambience that started before we cut in
    if (!running && (t0 < p.in - 0.03 || t0 >= p.in + len - 0.02)) continue;
    const t1 = Math.max(0, t0 - p.in);
    sfx.push([t1, name, o && o.dur ? { ...o, dur: Math.min(o.dur - (running ? p.in - t0 : 0), len - t1 + 0.15) } : o]);
  }
  return {
    id: fs.id, start: p.start, end: p.end, sfx, doc: fs.doc || null,
    build(S) { S.stage._ff = 35; return fs.build ? fs.build(ctx(S, p.in)) : {}; },
    update(S, t, R) {
      const tl = p.in + t, st = S.stage, cam0 = st.cam, proj0 = st.project, q0 = S.ov.q.length, m = v.ov;
      st.cam = function (pos, target, fov, roll, up) { st._ff = fov || st._ff; cam0.call(st, pos, target, st._ff, roll, up); reframe(st, v, tl); };
      if (Array.isArray(m)) st.project = function (x) { const r = proj0.call(st, x); return [(r[0] - m[1]) / m[0], (r[1] - m[2]) / m[0], r[2]]; };
      try { fs.update(ctx(S, tl), tl, R); } finally { delete st.cam; delete st.project; }
      const mine = S.ov.q.splice(q0);
      if (m === 'keep') S.ov.q.push(...mine);
      else if (Array.isArray(m)) for (const d of mine) S.ov.add((c) => { c.save(); c.translate(m[1], m[2]); c.scale(m[0], m[0]); d(c); c.restore(); });
      if (v.extra) v.extra(S, tl, R, fs);
      hud(S, p.start + t);
    },
  };
});
shots[0].sfx.push([0.02, 'whoosh', { gain: -4 }], [0.08, 'pop'], [0.2, 'pop', { pitch: 3 }]);

/** for the sound mix (src/audio/mix_short.py): the cut, the music plan and the last word */
export const META = {
  total: END,
  clips: CLIPS.map((c) => ({ a: c.a, b: c.b, vb: c.vb, s: c.s })),
  music: [
    [0, 'groove'], [toShort(at('1.3', 'Not') - 0.08), 'movie_parody'], [toShort(at('1.3', 'realistic') - 0.08), 'groove'],
    [CLIPS[1].s, 'cosy_mischief'], [CLIPS[5].s, 'eerie'], [CLIPS[6].s, 'finale'],
  ],
  lastword: toShort(be('8.8')),
  words: WORDS.map((x) => [x.w, +x.s.toFixed(3), +x.e.toFixed(3)]),
  captions: CHUNKS.map((c) => [c.words.map((x) => x.txt).join(' '), +c.t0.toFixed(2), +c.t1.toFixed(2)]),
  pieces: pieces.map((p) => [p.fs.id, +p.start.toFixed(3), +p.end.toFixed(3), +p.in.toFixed(3)]),
};
