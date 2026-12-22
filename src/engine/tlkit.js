// Narration timeline helpers for any film: makeTimeline(TL) → { TL, beat, section, at, cue, bs, be }.
// (timeline.js keeps its own copy for the first film; timeline2.js uses this.) All times are ABSOLUTE film seconds.
const norm = (w) => String(w).toLowerCase().replace(/[^a-z0-9]+/g, '');
export function makeTimeline(TL) {
  /** beat record: {start, end, gap, text, words:[[word, start, end], ...]} */
  const beat = (id) => { const b = TL.beats[id]; if (!b) throw new Error(`unknown beat "${id}"`); return b; };
  /** section record: {id, title, start, end, sting:{start,end,pct,line}|null, beats:[ids]} */
  const section = (n) => { const s = TL.sections.find((x) => x.id === n); if (!s) throw new Error(`unknown section ${n}`); return s; };
  /**
   * Absolute time at which a word (or the first word of a phrase) of beat `id` is spoken.
   *   at('3.2', 'Leaf')  first "Leaf" · at('3.2', 'Leaf', 2)  second one · at('3.2', 'far away', 1, 'e')  END of the phrase
   * Matching ignores case and punctuation. Throws (listing the beat's words) when not found, so typos fail loudly.
   */
  const at = (id, phrase, n = 1, edge = 's') => {
    const b = beat(id), want = String(phrase).split(/\s+/).map(norm).filter(Boolean), ws = b.words;
    let seen = 0;
    for (let i = 0; i + want.length <= ws.length; i++) {
      let ok = true; for (let k = 0; k < want.length; k++) if (norm(ws[i + k][0]) !== want[k]) { ok = false; break; }
      if (ok && ++seen === n) return edge === 'e' ? ws[i + want.length - 1][2] : ws[i][1];
    }
    throw new Error(`"${phrase}" (#${n}) not found in beat ${id}: ${ws.map((w) => w[0]).join(' ')}`);
  };
  /** local-time helper for a shot that starts at absolute time T0:  const w = cue(T0);  w('3.2','Leaf') → seconds since the shot started */
  const cue = (T0) => (id, phrase, n = 1, edge = 's') => at(id, phrase, n, edge) - T0;
  return { TL, beat, section, at, cue, bs: (id) => beat(id).start, be: (id) => beat(id).end };
}
