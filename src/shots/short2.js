// YOUTUBE SHORT #2 — “POV: your house got an AI update”. The strange morning… then the night before, when you said yes to everything.
// It ends the night before and starts the morning after, so the loop is the story.
//   VERT=1 node src/render/sheet.cjs src/shots/short2.js build/shorts/s2/a.jpg "1.0,3.0,…" 6 256      python3 script/make_short.py 2
import { clamp, ease } from '../engine/core.js';
import { at, bs, be } from '../engine/timeline.js';
import * as ui from '../engine/ui.js';
import { hi } from './s1.js';
import { makeShort, film, loc } from './shortkit.js';

const LAST = at('8.2', 'one', 1, 'e');                              // the last word
const TAIL = Math.min(be('8.2') + 0.8, film('8.3a').start - 0.02);  // the quiet house after the last word
const short = makeShort({
  clips: [
    { a: bs('1.1') - 0.08, b: be('1.2') + 0.25 },                 // the morning: bed, coffee, inbox, fridge — “you didn't exactly say no, either”
    { a: at('8.1', 'Well') - 0.12, b: TAIL },                     // “let's check the night before”: yes, sure, okay, accept all
    { shot: '8.2e', a: TAIL, b: TAIL + 0.55, va: TAIL, vb: TAIL },  // hold on the house lighting up: “8 hours later…” and the Short loops into the morning
  ],
  title: { lines: [{ text: 'POV:', y: 250, size: 84, hi: ['POV:'] }, { text: 'your house got', y: 372, size: 116 }, { text: 'an AI update', y: 506, size: 116, hi: ['AI', 'update'] }],
    end: 3.3, tag: 'a thought experiment', tagY: 632, header: 'your house got an AI update' },
  cards: `Imagine you wake up | tomorrow morning... | and something | feels off. | Your alarm | didn't go off. | Your bed woke you up, | gently, | at the scientifically | perfect moment. |
    Your coffee's | already made. | Your emails | are already answered. | And your fridge... | has put you | on a diet. | You didn't ask | for any of this. | But... | you didn't exactly | say no, either. |
    Well... | let's check | the night before. | "Enable smart wake-up?" | Yes. | "Let your assistant | manage your inbox?" | Sure. | "Allow kitchen | optimization?" | Okay. | "Accept all?" ... | You didn't even | read that one.`,
  music: (k) => [[0, 'hook', { lead: 0.08, film: '1.1' }], [k.toShort(bs('1.2')), 'groove', { film: '1.2' }], [k.clips[1].s, 'tension', { film: '8.1' }]],     // the film's own cues
  musicEnd: (k) => k.toShort(film('8.2d2').start + 0.45),           // the music stops dead on the bonk; the Short ends in the quiet house
  sfx: (k) => [[0.02, 'whoosh', { gain: -6 }], [0.1, 'pop'], [k.toShort(LAST + 0.1), 'pop', { pitch: 3 }], [k.toShort(LAST + 0.2), 'tick', { n: 3 }]],   // title in; at the end a clock ticks toward morning
  view: {
    A_wake: { k: 0.44, cy: 0.12, fade: false, extra(S, t, R) {
      const fp = S.stage.project(R.hero.headWorld(0.42, 0.05, 0.3));
      S.ov.label({ text: 'you', x: 905, y: 905, size: 96, t, t0: 0.7, t1: 3.2, arrowTo: [fp[0] + 14, fp[1] + 10], arrowFrom: [-70, -55], bend: 0.25 });
    } },
    B_alarm: { ov: 'keep' },                                        // “unemployed”
    C_bed: { cx: 0.08, cy: -0.05, place: (x, y) => [540, 400 + (y - 212)] },     // the “scientifically perfect” read-out, above his head
    D_coffee: { k: 0.62, cx: 0.36 },
    E_email: { k: 0.8, cx: 0.14 },                                // over his shoulder: the whole inbox answering itself
    F_fridge: { ov: 'keep', cx: -0.08 },                            // “breakfast”
    '1.2a': { k: 0.7, cx: 0.06, extra(S, t, R, fs) {               // the whole kitchen says good morning
      hi(S, t, loc(fs, '1.2', "didn't"), [-0.95, 1.28, -0.97], -20, -140, 'hi', 100);
      hi(S, t, loc(fs, '1.2', 'ask'), [1.52, 1.68, -0.76], -130, -120, 'hi', 100);
      hi(S, t, loc(fs, '1.2', 'any'), [-2.25, 1.22, -1.2], 215, -230, 'morning!', 92);
    } },
    '1.2b': { ov: 'keep', cx: -0.12 },                              // “not bad”
    '8.1d': { cy: -0.08, extra(S, t, R, fs) {                       // the tape-rewind read-out, re-laid for the tall frame
      const night = loc(fs, '8.1', 'night'), before = loc(fs, '8.1', 'before'), hrs = Math.round(8 * ease.inOut(clamp((t - 0.12) / (night - 0.02))));
      if (t < night + 0.15) { ui.vhs(S, t, { label: '', timecode: '' }); S.ov.label({ text: '◀◀ rew', x: 540, y: 285, size: 84, t, t0: -1 }); }
      ui.counter(S, t, { x: 540, y: 450, value: Math.max(1, hrs), size: 150, prefix: '−', suffix: ' h', card: true, tIn: -1, tOut: night + 0.15 });
      ui.tag(S, t, { text: '11:00 pm', x: 540, y: 330, t0: before - 0.05, size: 64, icon: null, bg: '#1b2140', color: '#fff' });
    } },
    '8.2a': { k: 0.79, cx: 0.05, cy: -0.5, ov: 'fit' },             // the question card beside his face, the sleepy thumb
    '8.2b': { k: 0.8, cx: 0.04, cy: -0.5, ov: 'fit' },
    '8.2c': { ov: 'keep', k: 0.78, cx: 0.1, cy: -0.12 },
    '8.2d': { cy: 0.08, ov: [1.15, 91.5, 86] },
    '8.2d2': { cy: 0.34, ov: [0.65, -415.5, 140] },
    '8.2e': { mute: ['pop'], extra(S, t, R, fs) {
      ui.bubble(S, t, { kind: 'ai', text: 'you’re welcome :)', at: [-0.2, 0.42, 1.14], t0: 0.52, size: 60 });
      ui.tag(S, t, { text: '8 hours later…', icon: 'star', x: 540, y: 330, t0: LAST - fs.start + 0.1, size: 60 });
    } },
  },
});
export const shots = short.shots, META = short.META, END = short.END;
