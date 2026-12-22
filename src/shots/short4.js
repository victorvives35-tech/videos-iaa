// YOUTUBE SHORT #4 — “What if AI cancels Mondays?” One idea, start to finish: the AI cancels Mondays, everybody cheers, and only then does
// somebody ask who approved it. The first line was recorded for the Short; the rest is the film's narration.
//   VERT=1 node src/render/sheet.cjs src/shots/short4.js build/shorts/s4/a.jpg "1.0,3.0,…" 6 256      python3 script/make_short.py 4
import { clamp, ease, lerp, hash, W, H } from '../engine/core.js';
import { at, bs, be } from '../engine/timeline.js';
import { FONT } from '../engine/overlay.js';
import * as ui from '../engine/ui.js';
import { makeShort, film, loc, MINT, INK } from './shortkit.js';
import { LINES } from './shortlines.gen.js';

const F46a = film('4.6a'), F47d = film('4.7d'), F47f = film('4.7f');
const HOOK_T = 0.08, HOOK = HOOK_T + LINES.s4_hook.speech[1] + 0.32;   // the new line, then a beat: “Then one day…” starts 0.3 s into the film shot
const LAST = be('4.7'), TAIL = Math.min(LAST + 0.7, F47f.end - 0.02), HOLD = Math.max(0.01, LAST + 1.4 - TAIL);
const A = { strike: loc(F46a, '4.6', 'cancels') - 0.05, toast: loc(F46a, '4.6', 'Mondays') - 0.05 };
const Q = { war: loc(F47d, '4.7', 'war'), cut: loc(F47d, '4.7', 'Not', 2) - 0.08, up: loc(F47d, '4.7', 'uprising') };

const short = makeShort({
  clips: [
    { shot: '4.6a', a: F46a.start - HOOK, b: F46a.start, va: F46a.start, vb: F46a.start },   // the calendar waits under the hook line; the Bot tiptoes in on “Then one day”
    { a: F46a.start, b: TAIL },
    { shot: '4.7f', a: TAIL, b: TAIL + HOLD, va: TAIL, vb: TAIL },                             // the party horn finishes deflating, then the Short loops
  ],
  lines: [{ id: 's4_hook', t: HOOK_T }],
  title: { lines: [{ text: 'what if AI', y: 262, size: 104, hi: ['AI'] }, { text: 'CANCELS', y: 410, size: 160, hi: ['CANCELS'], color: '#ffe14a' }, { text: 'MONDAYS?', y: 566, size: 148, hi: ['MONDAYS?'], color: '#ffe14a' }],
    end: HOOK - 0.1, tag: 'a thought experiment', tagY: 694, header: 'what if AI cancels Mondays?' },
  cards: `Imagine AI | runs the world. | Then one day, | the AI quietly | cancels Mondays. | Turns out Mondays | were inefficient. | Everyone cheers! | And almost nobody | stops to ask |
    the obvious question: | wait... | who approved that? | No one did. | No one could. | And that's | the moment, | right there. | Not a war. | Not a robot uprising. | Just the first | big decision |
    made without us... | and we threw it | a party.`,
  music: (k) => [[0, 'cosy_mischief', { film: '4.6' }], [k.toShort(at('4.6', 'Everyone') - 0.08), 'party', { film: '4.6@Everyone' }], [k.toShort(bs('4.7') - 0.35), 'eerie', { film: '4.7' }]],   // the film's own cues
  musicEnd: (k) => k.END,
  sfx: (k) => [[0.02, 'whoosh', { gain: -6 }], [0.1, 'pop'], [k.toShort(LAST), 'sad_trombone', { gain: -9, dur: 1.3 }]],
  view: {
    '4.6a': {                                                       // the wall calendar, a slow push-in under the hook
      mute: ['whoosh'], cx: 0.03, k: (t) => lerp(0.74, 0.62, ease.inOut(clamp((t + HOOK) / (HOOK + 2.2)))),
      cy: (t) => lerp(0, -0.4, ease.inOut(clamp((t + 0.25) / 0.9))),        // …and up once the title has gone, so that the Bot stands clear of the captions
      extra(S, t, R) {
        const done = A.toast + 0.45;
        if (t < A.strike - 0.4) ui.bubble(S, t, { text: 'shh', at: R.bot.headWorld(0.1, 0.1, 0), t0: 0.55, side: 'right', size: 64 });
        ui.tag(S, t, { text: t < done ? 'removing: mondays…' : 'removing: mondays… done', icon: t < done ? null : 'check', x: 540, y: 284, t0: A.toast, size: 54, bg: t < done ? '#141a33' : undefined, color: t < done ? MINT : undefined });
      } },
    '4.6b': { k: 0.8, cx: -0.08, cy: -0.1, ov: [0.86, 540 - 1470 * 0.86, 430 - 300 * 0.86] },      // chart and Bot; the memo slaps in above them
    '4.6c': { k: 0.62, cy: -0.12 },
    '4.6d': {},
    '4.6e': { extra(S, t, R, fs) {                                  // the spotlight and the thought, a size up for the tall frame
      const q = S.stage.project(R.mango.headWorld(0, 0, 0));
      ui.spotMask(S, { cx: q[0], cy: q[1] + 60, r: 350, alpha: 0.72 * clamp(t / 0.18) });
      ui.bubble(S, t, { text: 'who approved that?', at: R.mango.headWorld(0.38, 0.3, 0), t0: loc(fs, '4.6', 'who') - 0.05, kind: 'thought', side: 'right', size: 76, maxWidth: 600 });
    } },
    '4.7a': { k: 0.74, cx: -0.08, extra(S, t) { ui.circleMark(S, t, { at: [0.33, 0.93, -0.52], rx: 236, ry: 64, t0: 0.55 }); } },   // the form; the red ring goes round the empty line
    '4.7b': { k: 0.8, cx: 0.22 },
    '4.7c': {                                                       // the timeline of history is a flat drawing: pin and polaroid centred, parchment over the whole frame
      ov: [0.9, 540 - 1000 * 0.9, 250],
      under(S) { S.ov.add((c) => { c.fillStyle = '#f3e6c8'; c.fillRect(0, 0, W, H); for (let i = 0; i < 60; i++) { c.fillStyle = 'rgba(150,110,60,0.07)'; c.beginPath(); c.arc(hash(i + 200) * W, hash(i + 240) * H, 6 + hash(i + 209) * 50, 0, 7); c.fill(); } }); } },
    '4.7d': {                                                       // the two parody cards, re-lettered for the tall frame
      k: (t) => (t < Q.cut ? 0.68 : 0.58), cy: (t) => (t < Q.cut ? -0.3 : -0.2),
      extra(S, t) {
        const second = t >= Q.cut;
        S.ov.add((c) => {
          c.save(); c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
          if (!second) { c.fillStyle = '#fbf3df'; c.fillRect(310, 300, 460, 196); c.fillStyle = INK; c.font = `900 164px ${FONT}`; c.fillText('war', 540, 402); }
          else { c.font = `900 128px ${FONT}`; for (const [s, y] of [['ROBOT', 322], ['UPRISING!', 456]]) { c.strokeStyle = INK; c.lineWidth = 26; c.strokeText(s, 540, y); c.fillStyle = '#ffd166'; c.fillText(s, 540, y); } }
          c.restore();
        });
        ui.crossOut(S, t, second ? { x: 540, y: 820, w: 900, h: 860, t0: Q.up + 0.34, width: 46 } : { x: 540, y: 840, w: 900, h: 640, t0: Q.war + 0.32, width: 46 });
      } },
    '4.7e': { ov: 'keep' },                                          // the polaroid frame is drawn to the frame's own size
    '4.7f': { mute: ['sad_trombone'] },                              // played by the Short itself, so that it is not cut short at the hold
  },
});
export const shots = short.shots, META = short.META, END = short.END;
