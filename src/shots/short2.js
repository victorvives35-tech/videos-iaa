// YOUTUBE SHORT #2 — “POV: your house got an AI update”. The strange morning… then the night before, when you said yes to everything.
// It ends the night before and starts the morning after, so the loop is the story.
//   VERT=1 node src/render/sheet.cjs src/shots/short2.js build/shorts/s2/a.jpg "1.0,3.0,…" 6 256      python3 script/make_short.py 2
import { at, bs, be } from '../engine/timeline.js';
import * as ui from '../engine/ui.js';
import { makeShort, film, loc, kfe, wrap, MINT } from './shortkit.js';

const short = makeShort({
  clips: [
    { a: bs('1.1') - 0.08, b: be('1.2') + 0.25 },                 // the morning: bed, coffee, inbox, fridge — “you didn't exactly say no, either”
    { a: at('8.1', 'Well') - 0.12, b: be('8.2') + 0.6 },          // “let's check the night before”: yes, sure, okay, accept all
  ],
  title: { lines: [{ text: 'POV:', y: 250, size: 84, hi: ['POV:'] }, { text: 'your house got', y: 372, size: 116 }, { text: 'an AI update', y: 506, size: 116, hi: ['AI', 'update'] }],
    end: 3.3, tag: 'a thought experiment', tagY: 632, header: 'your house got an AI update' },
  cards: `Imagine you wake up | tomorrow morning... | and something | feels off. | Your alarm | didn't go off. | Your bed woke you up, | gently, | at the scientifically | perfect moment. |
    Your coffee's | already made. | Your emails | are already answered. | And your fridge... | has put you | on a diet. | You didn't ask | for any of this. | But... | you didn't exactly | say no, either. |
    Well... | let's check | the night before. | "Enable smart wake-up?" | Yes. | "Let your assistant | manage your inbox?" | Sure. | "Allow kitchen | optimization?" | Okay. | "Accept all?" | ... | You didn't even | read that one.`,
  music: (k) => [[0, 'hook', { lead: 0.08 }], [k.toShort(bs('1.2')), 'groove'], [k.clips[1].s, 'tension']],
  musicEnd: (k) => k.toShort(film('8.2d2').start + 0.45),           // the music stops dead on the bonk; the Short ends in the quiet house
  sfx: [[0.02, 'whoosh', { gain: -6 }], [0.1, 'pop']],
  view: {
    A_wake: { fade: false },
  },
});
export const shots = short.shots, META = short.META, END = short.END;
