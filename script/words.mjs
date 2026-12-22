// Print the word timings of one or more beats:  node script/words.mjs 3.2 3.3
const { TL } = await import(process.env.FILM && process.env.FILM !== '1' ? `../src/timeline${process.env.FILM}.gen.js` : '../src/timeline.gen.js');   // FILM=2 node script/words.mjs 3.2
const ids = process.argv.slice(2);
for (const id of ids.length ? ids : Object.keys(TL.beats)) {
  const b = TL.beats[id]; if (!b) { console.log('unknown beat', id); continue; }
  console.log(`\n── beat ${id}   ${b.start.toFixed(2)} → ${b.end.toFixed(2)}  (${(b.end - b.start).toFixed(2)}s, then ${b.gap}s of silence)\n   abs time | beat-local | word`);
  let line = '';
  for (const [w, s] of b.words) { line += `${w}@${s.toFixed(2)}(+${(s - b.start).toFixed(2)})  `; if (line.length > 110) { console.log('   ' + line); line = ''; } }
  if (line) console.log('   ' + line);
}
