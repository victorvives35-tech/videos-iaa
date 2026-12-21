// Print the word timings of one or more beats:  node script/words.mjs 3.2 3.3
import { TL } from '../src/timeline.gen.js';
const ids = process.argv.slice(2);
for (const id of ids.length ? ids : Object.keys(TL.beats)) {
  const b = TL.beats[id]; if (!b) { console.log('unknown beat', id); continue; }
  console.log(`\n── beat ${id}   ${b.start.toFixed(2)} → ${b.end.toFixed(2)}  (${(b.end - b.start).toFixed(2)}s, then ${b.gap}s of silence)\n   abs time | beat-local | word`);
  let line = '';
  for (const [w, s] of b.words) { line += `${w}@${s.toFixed(2)}(+${(s - b.start).toFixed(2)})  `; if (line.length > 110) { console.log('   ' + line); line = ''; } }
  if (line) console.log('   ' + line);
}
