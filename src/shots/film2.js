// THE SECOND FILM — “What Happens When AI Lets Animals Talk?” — every section file (src/shots/f2/) in order, plus the chapter cards.
//   node src/render/sheet.cjs src/shots/film2.js build/film2/x.jpg "sting3*2,3.1a*2"     ·     FILM=2 node src/render/cues.cjs
import { ease, clamp } from '../engine/core.js';
import { TL, section, bs } from '../engine/timeline2.js';
import * as ui from '../engine/ui.js';

const st = (n) => section(n).sting, NAVY = '#141a33', HEAD = 'learning to listen…';
/** [file, first second it covers, last second] — the same hand-over times every brief states */
export const PARTS = [
  ['s1', 0, st(2).start],
  ['s2a', st(2).end, bs('2.4') - 0.3], ['s2b', bs('2.4') - 0.3, st(3).start],
  ['s3a', st(3).end, bs('3.5') - 0.3], ['s3b', bs('3.5') - 0.3, st(4).start],
  ['s4a', st(4).end, bs('4.5') - 0.3], ['s4b', bs('4.5') - 0.3, st(5).start],
  ['s5a', st(5).end, bs('5.5') - 0.3], ['s5b', bs('5.5') - 0.3, st(6).start],
  ['s6a', st(6).end, bs('6.4') - 0.3], ['s6b', bs('6.4') - 0.3, bs('6.8') - 0.3], ['s6c', bs('6.8') - 0.3, st(7).start],
  ['s7a', st(7).end, bs('7.6') - 0.3], ['s7b', bs('7.6') - 0.3, st(8).start],
  ['s8a', st(8).end, bs('8.5') - 0.3], ['s8b', bs('8.5') - 0.3, TL.total],
];
const have = async (f) => { try { return (await fetch(new URL(`./f2/${f}.js`, import.meta.url))).ok; } catch (e) { return false; } };
const todo = (f, a, b) => ({ id: `TODO-${f}`, start: a, end: b, sfx: [], doc: null,
  build(S) { S.stage.look({ skyTop: 0x141a33, skyBottom: 0x1d2547 }); return {}; },
  update(S, t) { S.stage.cam([0, 1, 5], [0, 1, 0], 30); S.ov.label({ text: `${f} · not delivered yet`, x: 960, y: 540, size: 90, t, t0: 0 }); } });

function chapterCard(n) {
  const sec = section(n), s = sec.sting, from = n > 2 ? st(n - 1).pct : 0, title = sec.title.toLowerCase();
  return { id: `sting${n}`, start: s.start, end: s.end,
    build(S) { S.stage.look({ skyTop: 0x141a33, skyBottom: 0x141a33, horizon: 0x141a33 }); return {}; },
    update(S, t) { S.stage.cam([0, 1, 5], [0, 1, 0], 30); ui.sting(S, t, { dur: s.end - s.start, from, pct: s.pct, line: s.line, part: n, title, head: HEAD }); },
    sfx: [[0.02, 'whoosh', { gain: -6 }], [0.5, 'type_on', { dur: 0.9, gain: -8 }], [s.end - s.start - 0.3, 'swish', { gain: -6 }]],
    doc: { visual: `Chapter card on dark navy: the mint smiley, “learning to listen…”, a progress bar filling from ${from}% to ${s.pct}%, a status line typing itself – “${s.line}” – and the pill “part ${n} · ${title}”.`,
      acting: 'The smiley bobs gently and blinks once.', camera: 'Flat graphic card; circle wipe in and out.', env: 'Navy screen with a faint grid.',
      audio: 'The boot-up jingle (one step higher every chapter) and soft text ticks.', transition: 'Circle wipe into the next scene.' } };
}
const wrap = (s, fn) => { const u = s.update; s.update = (S, t, R) => { u.call(s, S, t, R); fn(S, t); }; };
const irisIn = (S, t) => { const k = clamp(t / 0.4); if (k >= 1) return; S.ov.add((c) => { const r = ease.out(k) * 1130; c.save(); c.fillStyle = NAVY; c.beginPath(); c.rect(0, 0, 1920, 1080); c.arc(960, 540, r, 0, 7, true); c.fill('evenodd');
  c.strokeStyle = '#63f5e1'; c.lineWidth = 14 * (1 - k) + 2; c.beginPath(); c.arc(960, 540, r, 0, 7); c.stroke(); c.restore(); }); };

const out = [];
for (const [f, a, b] of PARTS) {
  if (!(await have(f))) { out.push(todo(f, a, b)); continue; }
  let m; try { m = await import(`./f2/${f}.js`); } catch (e) { console.error(`PART ${f} FAILED TO LOAD: ${e.message}`); out.push(todo(f, a, b)); continue; }   // a broken part shows as a placeholder instead of killing the film
  if (!Array.isArray(m.shots) || !m.shots.length) { console.error(`PART ${f} HAS NO SHOTS YET`); out.push(todo(f, a, b)); continue; }
  const ss = m.shots.map((s) => ({ ...s })).sort((x, y) => x.start - y.start);
  if (Math.abs(ss[0].start - a) > 0.35) console.warn(`film: ${f}.js starts at ${ss[0].start.toFixed(2)} s, expected ${a.toFixed(2)} s`);
  ss[0].start = a;
  ss.forEach((s, i) => { s.end = i + 1 < ss.length ? ss[i + 1].start : b;
    if (!(s.end > s.start + 0.03)) throw new Error(`film: shot ${s.id} (${f}.js) has no room: ${s.start.toFixed(2)} → ${s.end.toFixed(2)}; the file must stay inside ${a.toFixed(2)} … ${b.toFixed(2)}`); });
  if (TL.sections.some((x) => x.sting && Math.abs(x.sting.start - b) < 1e-6)) wrap(ss[ss.length - 1], (S, t) => ui.wipeOut(S, t, { t0: S.dur - 0.27, dur: 0.25, color: NAVY }));
  if (TL.sections.some((x) => x.sting && Math.abs(x.sting.end - a) < 1e-6)) wrap(ss[0], irisIn);
  out.push(...ss);
}
for (let n = 2; n <= 8; n++) out.push(chapterCard(n));
export const shots = out.sort((x, y) => x.start - y.start);
export const END = TL.total;
