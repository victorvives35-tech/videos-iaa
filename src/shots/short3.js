// YOUTUBE SHORT #3 — “What happens to your job when AI takes over?” One idea, start to finish: the job gets thinner, Brad clicks “approve”,
// and the new career is nodding thoughtfully. The hook line was recorded for the Short; the rest is the film's narration.
//   VERT=1 node src/render/sheet.cjs src/shots/short3.js build/shorts/s3/a.jpg "1.0,3.0,…" 6 256      python3 script/make_short.py 3
import { clamp, ease, lerp } from '../engine/core.js';
import { at, be } from '../engine/timeline.js';
import * as ui from '../engine/ui.js';
import { countAt } from './s3a.js';
import { makeShort, film, loc, kfe, MINT } from './shortkit.js';
import { LINES } from './shortlines.gen.js';

const F33a = film('3.3a'), F33f = film('3.3f'), F34a = film('3.4a');
const IT = at('3.3', 'It') - 0.12;                                  // where the film narration takes over (“It doesn't vanish overnight”)
const TAIL = Math.min(be('3.5') + 0.7, film('3.5e').end - 0.02), HOLD = Math.max(0.01, be('3.5') + 0.8 - TAIL);
const HOOK_T = 0.08, HOOK = HOOK_T + LINES.s3_hook.speech[1] + 0.6;    // the new line, then a beat before the answer
const step = (text, color) => (S, t) => ui.tag(S, t, { text, x: 540, y: 322, t0: 0.12, size: 84, icon: null, bg: color });      // the film's step cards, top centre
// the report in the two-bot rally: −1 at the left bot, +1 at the right one (same clock as the film shot's tennis hits)
const HIT0 = F33f.sfx[0][0], HIT = F33f.sfx[1][0] - F33f.sfx[0][0];
const rally = (t) => { if (t < HIT0) return -1; const n = Math.floor((t - HIT0) / HIT), u = (t - HIT0) / HIT - n; return (n % 2 ? -1 : 1) * lerp(-1, 1, ease.inOut(u)); };
const M = { laptops: loc(F34a, '3.4', 'laptops'), humans: loc(F34a, '3.4', 'humans'), coffee: loc(F34a, '3.4', 'coffee') };
const counter = (S, t, n, o) => ui.counter(S, t, { x: 540, y: 400, value: n, size: 170, prefix: '✓ ', card: true, color: n >= 400 ? '#ffd166' : '#fff', ...o });

const short = makeShort({
  clips: [
    { shot: '3.3a', a: IT - HOOK, b: IT, va: IT, vb: IT },          // the office shot rolls early under the hook line: the report lands on “job?”
    { a: IT, b: TAIL },
    { shot: '3.5e', a: TAIL, b: TAIL + HOLD, va: TAIL, vb: TAIL },  // the coins keep falling for a beat, then the Short loops
  ],
  lines: [{ id: 's3_hook', t: HOOK_T }],
  title: { lines: [{ text: 'what happens to', y: 250, size: 84 }, { text: 'YOUR JOB', y: 392, size: 150, hi: ['YOUR', 'JOB'], color: '#ffe14a' }, { text: 'when AI takes over?', y: 532, size: 92, hi: ['AI'] }],
    end: HOOK - 0.1, tag: 'a thought experiment', tagY: 650, header: 'your job, after AI' },
  cards: `Imagine AI takes over | the world. | What happens | to your job? | It doesn't vanish | overnight. | It gets... | thinner. | First, | the AI helps you | write the report. | Then it writes | the report. |
    Then it reads | the report. | Because, | let's be honest, | the report | was always for | another AI. | Meetings turn into | laptops talking | to laptops, | while the humans | stand around | holding coffee. |
    Brad from accounting | now has exactly | one task: | he clicks "approve." | Four hundred | times a day. | Brad is exhausted. | New job titles | appear. | Like "AI Supervisor," | which means | watching the AI work... |
    and nodding | thoughtfully. | It pays | surprisingly well.`,
  music: [[0, 'office', { film: '3.3' }]], musicEnd: (k) => k.END,                           // the film's office cue, running into the loop
  sfx: (k) => [[0.02, 'whoosh', { gain: -6 }], [0.1, 'pop'], [0.15, 'typing', { dur: 2.4, gain: -9 }],
    [k.toShort(be('3.5') + 0.12), 'coin', { pitch: 2, pan: 0.3 }], [k.toShort(be('3.5') + 0.34), 'coin', { pitch: 6, pan: -0.3 }], [k.toShort(be('3.5') + 0.36), 'cash', { gain: -5 }]],     // the money keeps coming
  def: { hide: ['poster'] },                                        // the wall poster would sit right behind the title and the step cards
  view: {
    '3.3a': { mute: ['whoosh'], cy: -0.02, k: (t) => lerp(0.56, 0.48, ease.inOut(clamp((t - (IT - HOOK - F33a.start)) / (HOOK + 1)))) },   // a slow push-in under the hook
    '3.3b': { k: 0.64, cx: 0.34, ov: 'fit' },                       // the pie chart of “your job”
    '3.3c': { k: 0.6, cx: -0.15, ov: 'keep', extra: step('1 · helps', '#3ec48a') },
    '3.3d': { cx: -0.1, extra: step('2 · writes', '#ffb02e') },
    '3.3e': { k: 0.6, cx: 0.15, extra(S, t, R, fs) {
      step('3 · reads', '#8b6cf0')(S, t);
      const stamp = fs.sfx.find((x) => x[1] === 'stamp')[0], q = S.stage.project(R.paper.position);
      if (t > stamp + 0.14) ui.tag(S, t, { text: 'read in 0.2 s', icon: 'check', x: q[0] + 60, y: q[1] - 300, t0: stamp + 0.14, size: 52 });
    } },
    '3.3f': { k: 0.74, cy: -0.47, extra(S, t, R) {  // the report as a tennis ball between the AI that writes it and the AI that reads it
      const a = S.stage.project(R.bots[0].headWorld(0, 0.42, 0)), b = S.stage.project(R.bots[1].headWorld(0, 0.42, 0));
      ui.tag(S, t, { text: 'writes it', x: Math.max(a[0], 180), y: a[1], t0: 0.2, size: 50, icon: null, bg: '#ffb02e' });
      ui.tag(S, t, { text: 'reads it', x: Math.min(b[0], 905), y: b[1], t0: 0.55, size: 50, icon: null, bg: '#8b6cf0' });
    } },
    '3.4a': {                                                       // the laptops' meeting, then a pan to the humans by the wall
      cy: -0.4, k: (t) => kfe(t, [[0, 0.56], [M.humans - 0.45, 0.56], [M.humans + 0.25, 0.6]]), cx: (t) => kfe(t, [[0, -0.42], [M.humans - 0.45, -0.42], [M.humans + 0.25, 0.33]]),
      extra(S, t, R) {
        const a = S.stage.project([-2.3, 1.05, 0]);
        S.ov.label({ text: 'the meeting', x: 540, y: 330, size: 96, t, t0: M.laptops - 0.1, t1: M.humans - 0.4, arrowTo: [a[0], a[1] - 60], arrowFrom: [0, 70], bend: 0.2 });
        ui.bubble(S, t, { text: 'so… weather.', at: R.people[3].headWorld(0, 0.42, 0), t0: M.coffee - 0.05, size: 50 });
      } },
    '3.4b': { k: 0.6, extra(S, t, R, fs) {
      const t1 = loc(fs, '3.4', 'approve') - 0.15, q = S.stage.project(R.brad.headWorld(0, 0.5, 0));
      S.ov.label({ text: 'brad', x: 540, y: 300, size: 120, t, t0: 0.25, t1, arrowTo: [q[0], q[1] - 20], arrowFrom: [0, 120], bend: 0.15 });
      ui.tag(S, t, { text: 'accounting', x: 540, y: 400, t0: 0.5, t1, size: 46, icon: null, bg: MINT, color: '#141a33' });
    } },
    '3.4c': { k: 0.56, extra(S, t) { counter(S, t, countAt(t)); } },                                  // the count, big
    '3.4d': { k: 0.72, cx: 0.08, cy: -0.35, extra(S, t) { counter(S, t, 401 + Math.floor(t * 4), { tIn: -1 }); } },     // face down on the button, the counter still running, “employee of the month”
    '3.5a': { ov: 'keep', cy: -0.6, k: (t) => lerp(0.8, 0.98, ease.inOut(clamp((t - 0.3) / 1.1))) },      // pull back as the name plates pop up
    '3.5b': { ov: 'keep', k: 0.6, cx: -0.25 },
    '3.5c': { ov: 'keep' },
    '3.5e': { cx: -0.12 },
  },
});
export const shots = short.shots, META = short.META, END = short.END;
