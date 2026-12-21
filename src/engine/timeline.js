// Narration timeline helpers. All times are ABSOLUTE film seconds unless stated otherwise.
import { TL } from '../timeline.gen.js';
export { TL };
const norm = (w) => String(w).toLowerCase().replace(/[^a-z0-9]+/g, '');

/** beat record: {start, end, gap, text, words:[[word, start, end], ...]} */
export function beat(id) { const b = TL.beats[id]; if (!b) throw new Error(`unknown beat "${id}"`); return b; }
/** section record: {id, title, start, end, sting:{start,end,pct,line}|null, beats:[ids]} */
export function section(n) { const s = TL.sections.find((x) => x.id === n); if (!s) throw new Error(`unknown section ${n}`); return s; }

/**
 * Absolute time at which a word (or the first word of a phrase) of beat `id` is spoken.
 *   at('3.2', 'Gary')            first "Gary" in beat 3.2
 *   at('3.2', 'Gary', 2)         second one
 *   at('3.2', 'lot of room', 1, 'e')   END of the phrase ("room")
 * Matching ignores case and punctuation. Throws (listing the beat's words) when not found, so typos fail loudly.
 */
export function at(id, phrase, n = 1, edge = 's') {
  const b = beat(id), want = String(phrase).split(/\s+/).map(norm).filter(Boolean), ws = b.words;
  let seen = 0;
  for (let i = 0; i + want.length <= ws.length; i++) {
    let ok = true; for (let k = 0; k < want.length; k++) if (norm(ws[i + k][0]) !== want[k]) { ok = false; break; }
    if (ok && ++seen === n) return edge === 'e' ? ws[i + want.length - 1][2] : ws[i][1];
  }
  throw new Error(`"${phrase}" (#${n}) not found in beat ${id}: ${ws.map((w) => w[0]).join(' ')}`);
}
/** local-time helper for a shot that starts at absolute time T0:  const w = cue(T0);  w('3.2','Gary') → seconds since the shot started */
export const cue = (T0) => (id, phrase, n = 1, edge = 's') => at(id, phrase, n, edge) - T0;
/** start / end of a beat */
export const bs = (id) => beat(id).start, be = (id) => beat(id).end;
