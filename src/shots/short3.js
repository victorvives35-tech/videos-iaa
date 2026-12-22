// YOUTUBE SHORT #3 — “What happens to your job when AI takes over?” One idea, start to finish: the job gets thinner, Brad clicks “approve”,
// and the new career is nodding thoughtfully. The hook line was recorded for the Short; the rest is the film's narration.
//   VERT=1 node src/render/sheet.cjs src/shots/short3.js build/shorts/s3/a.jpg "1.0,3.0,…" 6 256      python3 script/make_short.py 3
import { at, bs, be } from '../engine/timeline.js';
import * as ui from '../engine/ui.js';
import { makeShort, film, loc, kfe, wrap, MINT } from './shortkit.js';
import { LINES } from './shortlines.gen.js';

const F33a = film('3.3a'), IT = at('3.3', 'It') - 0.12;             // where the film narration takes over (“It doesn't vanish overnight”)
const HOOK_T = 0.08, HOOK = HOOK_T + LINES.s3_hook.speech[1] + 0.42;   // the new line, then a breath
const short = makeShort({
  clips: [
    { shot: '3.3a', a: IT - HOOK, b: IT, va: IT, vb: IT },          // pre-roll of the office shot under the hook line: the report lands on “job?”
    { a: IT, b: be('3.5') + 0.6 },
  ],
  lines: [{ id: 's3_hook', t: HOOK_T }],
  title: { lines: [{ text: 'what happens to', y: 250, size: 84 }, { text: 'YOUR JOB', y: 392, size: 150, hi: ['YOUR', 'JOB'], color: '#ffe14a' }, { text: 'when AI takes over?', y: 532, size: 92, hi: ['AI'] }],
    end: HOOK - 0.1, tag: 'a thought experiment', tagY: 650, header: 'your job, after AI' },
  cards: `Imagine AI takes over | the world. | What happens | to your job? | It doesn't vanish | overnight. | It gets... | thinner. | First, | the AI helps you | write the report. | Then it writes | the report. |
    Then it reads | the report. | Because, | let's be honest, | the report | was always for | another AI. | Meetings turn into | laptops talking | to laptops, | while the humans | stand around | holding coffee. |
    Brad from accounting | now has exactly | one task: | he clicks "approve." | Four hundred | times a day. | Brad is exhausted. | New job titles | appear. | Like "AI Supervisor," | which means | watching the AI work... |
    and nodding | thoughtfully. | It pays | surprisingly well.`,
  music: [[0, 'office']],
  sfx: [[0.02, 'whoosh', { gain: -6 }], [0.1, 'pop'], [0.15, 'typing', { dur: 2.4, gain: -9 }]],
  view: {
    '3.3a': { mute: ['whoosh'] },
  },
});
export const shots = short.shots, META = short.META, END = short.END;
