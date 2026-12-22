// YOUTUBE SHORT #5 — “Can we share the planet with a smarter AI? Ask your dog.” One idea, start to finish: living with something smarter
// than you is what your pets already do. The dog cannot check anything and has a sweet deal; the cat contributes nothing and gets dinner.
// All of it is the film's narration: beats 7.1 (from “Can humans…”), 7.2 and 8.6.
//   VERT=1 node src/render/sheet.cjs src/shots/short5.js build/shorts/s5/a.jpg "1.0,3.0,…" 6 256      python3 script/make_short.py 5
import { clamp, ease, lerp } from '../engine/core.js';
import { bs, be } from '../engine/timeline.js';
import * as ui from '../engine/ui.js';
import { dogScreen } from './s7a.js';
import { makeShort, film, loc, kfe } from './shortkit.js';

const F71b = film('7.1b'), F72f = film('7.2f'), F86a = film('8.6a'), F86e = film('8.6e');
const LEAD = 0.43;                                                  // the cat's room comes up this much earlier than in the film, so that “And if you doubt…” is never heard over the dog
const LAST = be('8.6'), TAIL = Math.min(LAST + 0.7, F86e.end - 0.02), HOLD = Math.max(0.01, LAST + 1.25 - TAIL);
const TITLE = 2.4;

const short = makeShort({
  clips: [
    { a: F71b.start, b: F72f.end - 0.02 },                                                  // “Can humans actually share a planet…” to the Bot patting Mango's head
    { shot: '8.6a', a: F86a.start - LEAD, b: F86a.start, va: F86a.start, vb: F86a.start },   // picture only…
    { a: F86a.start, b: TAIL, va: F86a.start - LEAD },                                      // …the narration of this clip starts under it
    { shot: '8.6e', a: TAIL, b: TAIL + HOLD, va: TAIL, vb: TAIL },                           // Duchess finishes her slow blink, then the Short loops
  ],
  title: { lines: [{ text: 'can we share', y: 250, size: 96 }, { text: 'THE PLANET', y: 392, size: 150, hi: ['THE', 'PLANET'], color: '#ffe14a' }, { text: 'with a smarter AI?', y: 532, size: 92, hi: ['AI?'] }],
    end: TITLE, tag: 'a thought experiment', tagY: 650, header: 'sharing the planet with AI' },
  cards: `Can humans | actually share | a planet with | something smarter | than us? | Good news: | we have data. | Bad news: | the data | is a dog. | Think about it. | Your dog | has no idea |
    what a mortgage is. | It can't check | your work. | It can't vote. | It can't read | the fine print | on anything. | And yet, | it's got a pretty | sweet deal... | as long as | the smart one |
    in the house | actually cares | about it. | And if you doubt | a species | can do well | while somebody else | runs the house... | ask a cat. | They moved in | about ten thousand | years ago, |
    contributed nothing, | and now | we serve them | dinner.`,
  music: (k) => [[0, 'gameshow', { film: '7.1' }], [k.toShort(bs('7.2') - 0.35), 'comedy_bounce', { film: '7.2' }]],      // the film's own cues; the second one carries on under the cat
  musicEnd: (k) => k.END,
  sfx: [[0.02, 'whoosh', { gain: -6 }], [0.1, 'pop']],
  view: {
    '7.1b': {                                                       // the planet as a flat-share: faces below the title first, then up into the middle of the frame
      k: 0.58, cx: -0.08, cy: (t) => lerp(0.33, -0.02, ease.inOut(clamp((t - (TITLE - 0.3)) / 0.8))),
      extra(S, t) { const q = S.stage.project([-0.72, 1.5, 0.2]); S.ov.label({ text: 'roommates?', x: 330, y: 330, size: 92, t, t0: TITLE + 0.25, arrowTo: [q[0] - 10, q[1] - 10], arrowFrom: [-20, 70], bend: 0.25 }); } },
    '7.1c': { k: 0.58, cx: -0.2, extra(S, t, R, fs) { S.ov.label({ text: 'good news', x: 540, y: 330, size: 110, t, t0: loc(fs, '7.1', 'Good') + 0.1 }); } },
    '7.1d': { k: 0.52, cx: -0.25, extra(S, t, R, fs) {
      const dog = loc(fs, '7.1', 'dog'), q = S.stage.project([0, 0.42, -1.55]);
      S.ov.label({ text: 'bad news', x: 540, y: 330, size: 110, t, t0: 0.1, t1: dog - 0.1 });
      ui.tag(S, t, { text: 'the data', icon: 'star', x: q[0], y: q[1] + 35, t0: dog + 0.15, size: 72 });
    } },
    '7.2a': { k: 0.7, cx: -0.22, ov: 'keep' },                       // the “??” over the dog follows him by itself
    '7.2b': { k: 0.62, cx: -0.06, cy: 0.1, extra(S, t, R) {                  // his review, blown up above the two of them
      dogScreen(S, t, 300, 235, 0.8);
      ui.bubble(S, t, { text: 'great review.', at: R.hero.headWorld(-0.15, 0.4, 0), t0: 0.53, size: 62 });
    } },
    '7.2c': { k: 0.62, cx: -0.12, cy: 0, ov: [0.62, 830 - 1430 * 0.62, 700 - 500 * 0.62] },         // the ballot beside the booth
    '7.2d': { k: 0.56, cx: -0.12, cy: -0.45, ov: [0.6, 790 - 1340 * 0.6, 450 - 460 * 0.6] },        // the fine print in the magnifier, top right
    '7.2e': { k: 0.6, cx: -0.2, cy: -0.42, ov: [0.75, 590 - 1185 * 0.75, 240 - 190 * 0.75] },        // “the deal”
    '7.2f': { k: 0.56, cx: -0.12, cy: -0.3, extra(S, t, R, fs) {    // the film leaves the second arrow blank (“…”); a Short has to say it
      const smart = loc(fs, '7.2', 'smart') + 0.05, dots = loc(fs, '7.2', 'cares') + 0.05;
      const mh = S.stage.project(R.hero.headWorld(0, 0.45, 0)), bh = S.stage.project(R.bot.headWorld(0, 0.35, 0));
      S.ov.label({ text: 'the smart one', x: 600, y: 300, size: 92, t, t0: smart, t1: dots - 0.08, arrowTo: [mh[0], mh[1]], arrowFrom: [0, 70], bend: 0.2 });
      S.ov.label({ text: 'the smarter one', x: 600, y: 300, size: 92, t, t0: dots + 0.12, arrowTo: [bh[0], bh[1]], arrowFrom: [-120, 70], bend: -0.2 });
    } },
    '8.6a': { k: 0.52, cx: (t) => kfe(t, [[0.2, 0.1], [1.6, -0.09]]), cy: 0, extra(S, t, R, fs) { S.ov.label({ text: 'runs the house', x: 540, y: 290, size: 96, t, t0: loc(fs, '8.6', 'runs') + 0.05 }); } },
    '8.6b': { k: 0.52, cx: -0.09, cy: 0, extra(S, t) { ui.lowerThird(S, t, { name: 'duchess', role: 'management', t0: 0.35, side: 'left', y: 1030 }); } },   // same framing as 8.6a: the film pans from one to the other
    '8.6c': { k: 0.68, cx: 0.26, cy: -0.6, extra(S, t) { ui.tag(S, t, { text: 'about 10,000 years ago', icon: 'star', x: 540, y: 320, t0: 0.25, size: 56 }); } },
    '8.6d': { k: 0.66, cx: 0.36, cy: 0.18, ov: [0.8, 540 - 490 * 0.8, 480 - 450 * 0.8] },            // “cat contributions” above, the cat and the mug below
    '8.6e': { k: 0.84, cx: -0.02, extra(S, t, R, fs) {
      const q = S.stage.project([0.85, 1.38, 0.75]);
      S.ov.label({ text: 'management', x: 540, y: 330, size: 110, t, t0: loc(fs, '8.6', 'dinner') + 0.4, arrowTo: [q[0] + 20, q[1] + 55], arrowFrom: [60, 75], bend: 0.3 });
    } },
  },
});
export const shots = short.shots, META = short.META, END = short.END;
