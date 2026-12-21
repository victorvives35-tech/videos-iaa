#!/usr/bin/env node
// Script -> voice-over + timeline.json
//   node scripts/tts.mjs videos/demo.txt build/demo
// Script syntax: {cue} or {cue:arg} anchors a scene action to the next word,
// *text* highlights caption words, [tag] is a voice-only direction (e.g. [excited], eleven_v3/v4),
// "@key: value" lines are settings (repeated "@doc:" lines build the on-screen guion.txt),
// "#" lines are comments. {pause:1.5} inserts 1.5 s of silence in the voice ({pause:-0.4} cuts 0.4 s of a silence
// that follows the previous word, e.g. a gap before a sigh; at the very start it trims the clip's leading silence): cues written
// before it fire when the pause starts, cues after it on the next word. {cam:x@-0.8} fires 0.8 s
// before its word (a cut on a laugh or a breath, which have no word of their own).
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import crypto from 'node:crypto';

// ---------- voice envelope (C3): the mouths of the characters follow the real voice ----------
// env = { rate: 100, data: [0..255] } on the timeline clock (index i = time i/100 s; the voice starts at `lead`),
// 20 ms RMS every 10 ms, normalised at the 95th percentile of the voiced frames. engine/timeline.js lips(t) reads it.
function voiceEnv(x, sr, lead, duration) {
  const rate = 100, n = Math.ceil((duration + 0.5) * rate), raw = new Float32Array(n), half = Math.round(sr * 0.01);
  for (let i = 0; i < n; i++) {
    const c = Math.round((i / rate - lead) * sr);
    let acc = 0, m = 0;
    for (let k = Math.max(0, c - half); k < Math.min(x.length, c + half); k++) { acc += x[k] * x[k]; m++; }
    raw[i] = m ? Math.sqrt(acc / m) : 0;
  }
  const voiced = [...raw].filter((v) => v > 1e-3).sort((a, b) => a - b);
  const ref = voiced.length ? voiced[Math.floor(voiced.length * 0.95)] : 1;
  return { rate, data: [...raw].map((v) => Math.round(255 * Math.min(1, v / (ref || 1)))) };
}
function decodeVoice(file) {
  const dec = spawnSync('ffmpeg', ['-v', 'error', '-i', file, '-f', 'f32le', '-ac', '1', '-ar', '44100', '-'], { maxBuffer: 1 << 30 });
  if (dec.status !== 0) throw new Error(`ffmpeg could not decode ${file}`);
  return new Float32Array(dec.stdout.buffer, dec.stdout.byteOffset, dec.stdout.length / 4);
}
// backfill an existing build without calling the TTS API: node scripts/tts.mjs --env build/X
if (process.argv.includes('--env')) {
  const dir = process.argv[process.argv.indexOf('--env') + 1];
  const tf = path.join(dir || '', 'timeline.json');
  if (!dir || !fs.existsSync(tf)) { console.error('usage: node scripts/tts.mjs --env <build-dir>  (needs timeline.json and voice.wav or voice.mp3)'); process.exit(1); }
  const vf = ['voice.wav', 'voice.mp3'].map((f) => path.join(dir, f)).find((f) => fs.existsSync(f));
  if (!vf) { console.error(`tts --env: no voice.wav or voice.mp3 in ${dir}`); process.exit(1); }
  const tl = JSON.parse(fs.readFileSync(tf, 'utf8'));
  tl.env = voiceEnv(decodeVoice(vf), 44100, tl.lead ?? 0.15, tl.duration);
  fs.writeFileSync(tf + '.tmp', JSON.stringify(tl, null, 1)); fs.renameSync(tf + '.tmp', tf);
  console.log(`tts --env: ${tl.env.data.length} envelope frames from ${path.basename(vf)} -> ${tf}`);
  process.exit(0);
}

const [src, out] = process.argv.slice(2).filter((a) => !a.startsWith('--'));
// --dry: no API call, words timed at a typical narration pace (for blocking out shots)
const DRY = process.argv.includes('--dry');
if (!src || !out) { console.error('usage: node scripts/tts.mjs <script.txt> <build-dir>'); process.exit(1); }
fs.mkdirSync(out, { recursive: true });

let LEAD = 0.15;    // seconds before the first word: start talking right away (motor 2: 0.05, or @lead)
let TAIL = 1.6;     // seconds after the last word (final beat; motor 3: 1.45, or @tail)

// ---------- parse ----------
const settings = { voice: 'TX3LPaxmHKxFdv7VOQHJ', model: 'eleven_v4', lang: 'es', speed: 1.05, stability: 0.5, style: 0.45 };
const body = [];
for (const line of fs.readFileSync(src, 'utf8').split(/\r?\n/)) {
  const l = line.trim();
  if (!l || l.startsWith('#')) continue;
  const m = l.match(/^@(\w+)\s*:\s*(.*)$/);
  if (m && m[1] === 'doc') { (settings.doc ||= []).push(m[2]); continue; }
  if (m) { settings[m[1]] = isNaN(+m[2]) ? m[2] : +m[2]; continue; }
  body.push(l);
}
// @motor: 2 -> the voice starts with the picture and the silences the voice model leaves are tightened (below)
const MOTOR = Math.max(1, +(settings.motor || 1) || 1);
if (MOTOR >= 2) LEAD = typeof settings.lead === 'number' ? settings.lead : 0.05;
// motor 3: the button (the end hit, audio_story.py) lands ~0.1 s after the last word and the picture lives 1-1.5 s after it
if (MOTOR >= 3) TAIL = typeof settings.tail === 'number' ? settings.tail : 1.45;
const rawText = body.join(' ');
let clean = '';      // what is said and captioned
let ttsText = '';    // what is sent to the voice model (clean + [tags])
const map = [];      // clean index -> ttsText index
const hl = [];
const cues = [];
let inHl = false;
for (let i = 0; i < rawText.length; i++) {
  const ch = rawText[i];
  if (ch === '[') {
    const j = rawText.indexOf(']', i);
    ttsText += rawText.slice(i, j + 1) + ' ';
    i = j; while (rawText[i + 1] === ' ') i++;
    continue;
  }
  if (ch === '{') {
    const j = rawText.indexOf('}', i);
    const [name, ...rest] = rawText.slice(i + 1, j).split(':');
    const arg = rest.join(':');
    // {cam:shot@-0.8}: fire 0.8 s before the next word (e.g. on a laugh that has no word of its own)
    const m = arg.match(/^(.*)@(-?\d+(?:\.\d+)?)$/);
    cues.push({ pos: clean.length, name: name.trim(), arg: (m ? m[1] : arg).trim() || null, off: m ? +m[2] : 0 });
    i = j; continue;
  }
  if (ch === '*') { inHl = !inHl; continue; }
  if (/\s/.test(ch) && (clean.length === 0 || /\s$/.test(clean))) continue;
  if (/\s/.test(ch) && /\s$/.test(ttsText)) { clean += ' '; map.push(ttsText.length - 1); hl.push(inHl); continue; }
  map.push(ttsText.length);
  clean += /\s/.test(ch) ? ' ' : ch;
  ttsText += /\s/.test(ch) ? ' ' : ch;
  hl.push(inHl);
}
clean = clean.replace(/\s+$/, '');
ttsText = ttsText.replace(/\s+$/, '');

// ---------- synthesize (cached) ----------
const key = crypto.createHash('sha1').update(JSON.stringify([ttsText, settings.voice, settings.model, settings.lang, settings.speed, settings.stability, settings.style])).digest('hex').slice(0, 12);
const cacheFile = path.join(out, `tts_${key}.json`);
let tts;
if (DRY) {
  const chars = [...ttsText]; let t = 0; const st = [], en = [];
  for (const ch of chars) { st.push(t); t += /[.!?…]/.test(ch) ? 0.32 : /[,:;]/.test(ch) ? 0.16 : 0.062; en.push(t); }
  tts = { alignment: { characters: chars, character_start_times_seconds: st, character_end_times_seconds: en } };
  console.log('tts: dry run (no audio)');
} else if (fs.existsSync(cacheFile)) {
  tts = JSON.parse(fs.readFileSync(cacheFile, 'utf8'));
  console.log('tts: cached', cacheFile);
} else {
  console.log(`tts: ${ttsText.length} chars -> ElevenLabs (${settings.model}, voice ${settings.voice})`);
  const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${settings.voice}/with-timestamps?output_format=mp3_44100_128`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'xi-api-key': process.env.ELEVENLABS_API_KEY || 'proxy-injected' },
    body: JSON.stringify({
      text: ttsText, model_id: settings.model, language_code: settings.lang,
      voice_settings: { stability: settings.stability, similarity_boost: 0.8, style: settings.style, use_speaker_boost: true, speed: settings.speed },
    }),
  });
  if (!res.ok) { console.error('ElevenLabs error', res.status, await res.text()); process.exit(1); }
  tts = await res.json();
  fs.writeFileSync(cacheFile, JSON.stringify(tts));
}
if (!DRY) fs.writeFileSync(path.join(out, 'voice.mp3'), Buffer.from(tts.audio_base64, 'base64'));
cues.forEach((c, k) => { c.k = k; });

// ---------- align ----------
const al = tts.alignment;
const ttsChars = al.characters.map((c, i) => ({ c, start: al.character_start_times_seconds[i] + LEAD, end: al.character_end_times_seconds[i] + LEAD }));
let chars;
if (al.characters.join('') === ttsText) chars = map.slice(0, clean.length).map((k, i) => ({ ...ttsChars[k], c: clean[i] }));
else {
  chars = ttsChars;
  // map by walking both strings; fall back to proportional timing for anything unmatched
  console.warn('tts: alignment text differs from script, re-mapping');
  const mapped = []; let j = 0;
  for (let i = 0; i < clean.length; i++) {
    while (j < chars.length && chars[j].c !== clean[i]) j++;
    if (j < chars.length) mapped.push({ ...chars[j], c: clean[i] }), j++;
    else mapped.push({ c: clean[i], start: mapped.at(-1)?.end ?? LEAD, end: mapped.at(-1)?.end ?? LEAD });
  }
  chars = mapped;
}

function buildWords() {
  const out = [];
  let i = 0;
  while (i < clean.length) {
    if (clean[i] === ' ') { i++; continue; }
    let j = i; while (j < clean.length && clean[j] !== ' ') j++;
    const text = clean.slice(i, j);
    const letters = [...Array(j - i).keys()].map((k) => i + k).filter((k) => /[\p{L}\p{N}]/u.test(clean[k]));
    const a = letters.length ? letters[0] : i, b = letters.length ? letters.at(-1) : j - 1;
    out.push({ text, start: chars[a].start, end: chars[b].end, hl: letters.some((k) => hl[k]), i0: i, i1: j });
    i = j;
  }
  return out;
}
let words = buildWords();
// motor 2: the voice model's alignment puts many word starts 45-90 ms (up to 0.3 s) after the sound really starts, and
// the captions and every cue followed it. Each word that starts after a gap (where the onset can be heard apart) gets
// its first letter moved back to where the voice's energy really rises out of quiet and stays up into the word (above
// 22 % of the word's own peak), at most 0.15 s earlier and never into the previous word. @onset: 0 turns it off.
if (MOTOR >= 2 && !DRY && settings.onset !== 0 && settings.onset !== 'no') { if (alignOnsets()) words = buildWords(); }
function alignOnsets() {
  // rms over hops of 220 samples at 44.1 kHz (one analysis frame = dt = 4.99 ms of the mp3); timeline time t is mp3 time
  // t - LEAD. Every step below walks the analysis frames themselves (dt), never a rounded 5 ms, so the index never drifts
  const SR = 44100, src = decodeVoice(path.join(out, 'voice.mp3')), hop = 220, dt = hop / SR, nF = Math.floor(src.length / hop), rms = new Float32Array(nF);
  for (let i = 0; i < nF; i++) { let e = 0; for (let k = i * hop; k < (i + 1) * hop; k++) e += src[k] * src[k]; rms[i] = Math.sqrt(e / hop); }
  const at = (t) => rms[Math.max(0, Math.min(nF - 1, Math.round((t - LEAD) * SR / hop)))];
  const srt = Float32Array.from(rms).sort(), floor = (srt[Math.floor(nF * 0.95)] || 1e-3) * 0.03;
  // @onset: 0.35 (a number below 1) widens the 0.15 s cap for a voice whose alignment lags more after long pauses
  const CAP = typeof settings.onset === 'number' && settings.onset > 0 && settings.onset < 1 ? settings.onset : 0.15;
  const moves = [];
  for (let wi = 0; wi < words.length; wi++) {
    const w = words[wi], prevEnd = wi ? words[wi - 1].end : LEAD;
    if (w.start - prevEnd < 0.04) continue;            // connected speech: no onset of its own to hear
    let pk = 0; for (let t = w.start; t < Math.min(w.end, w.start + 0.15); t += dt) pk = Math.max(pk, at(t));
    const thr = Math.max(floor, 0.22 * pk), lo = Math.max(prevEnd + 0.02, w.start - CAP);
    let on = null;
    // the last rise before the aligned start whose energy then stays up into the word (a breath or a tail with a dip
    // between it and the word is not the word)
    for (let t = w.start + 0.03; t >= lo; t -= dt) { if (at(t) > thr) on = t; else if (on != null && t < w.start) break; }
    if (on != null && !(at(on + dt) > thr && at(on + 2 * dt) > thr)) on = null;
    if (on != null && !(at(on - dt) <= thr && at(on - 2 * dt) <= thr)) on = null;   // a rise out of quiet, or no onset
    if (on == null || on > w.start - 0.012) continue;
    let a = -1; for (let k = w.i0; k < w.i1; k++) if (/[\p{L}\p{N}]/u.test(clean[k])) { a = k; break; }
    if (a < 0) continue;
    chars[a] = { ...chars[a], start: +on.toFixed(3) };
    moves.push(w.start - on);
  }
  if (moves.length) console.log(`tts: motor 2, ${moves.length} word onsets moved to the voice (mean -${(1000 * moves.reduce((x, y) => x + y, 0) / moves.length).toFixed(0)} ms, max -${(1000 * Math.max(...moves)).toFixed(0)} ms)`);
  return moves.length;
}

// ---------- pauses: cut the voice between two words and shift everything after ----------
let finalVoice = null; // the voice as heard (with the pauses), for the envelope
const pauses = cues.filter((c) => c.name === 'pause').map((c) => {
  const prev = words.filter((w) => w.i1 <= c.pos).at(-1), next = words.find((w) => w.i0 >= c.pos);
  const dur = +c.arg || 1;
  // a negative pause removes silence starting just after the previous word (whatever breath or sigh follows it stays)
  const cut = dur < 0 && prev ? prev.end + 0.06 : dur < 0 ? LEAD : next ? (prev ? (prev.end + next.start) / 2 : next.start - 0.05) : (prev ? prev.end + 0.1 : LEAD);
  if (dur < 0 && next && cut - dur > next.start) throw new Error(`pause ${dur}: there are only ${(next.start - cut).toFixed(2)} s to cut before "${next.text}"`);
  return { ...c, dur, cut, prevEnd: prev ? prev.end : LEAD };
}).sort((a, b) => a.cut - b.cut);
if (MOTOR >= 2 && !DRY && settings.tighten !== 0 && settings.tighten !== 'no') {
  pauses.push(...tightenCuts());
  pauses.sort((a, b) => a.cut - b.cut);
}
// motor 2: the silence between two words is trimmed to what its punctuation asks for (comma 0.14 s, colon 0.22, full stop
// 0.26, ellipsis 0.40, none 0.07), only inside the longest really silent run of the gap (the word tails and the breaths stay,
// 40 ms kept on each side) and never between words that already have a {pause}. The head silence goes too (the voice
// starts with the picture). @tighten: 0 turns it off. They become negative pauses, spliced with 8 ms fades.
// motor 3: tighter (comma 0.10, colon 0.16, full stop 0.20, ellipsis 0.28, none 0.05), and a gap with an explicit
// {pause:-x} is trimmed further when what that cut leaves is still above the target (outside the explicit cut). A
// {pause:+x} is a pause asked for: never touched.
function tightenCuts() {
  const src = decodeVoice(path.join(out, 'voice.mp3')), fr = 441, nF = Math.floor(src.length / fr), rms = new Float32Array(nF);
  for (let i = 0; i < nF; i++) { let e = 0; for (let k = i * fr; k < (i + 1) * fr; k++) e += src[k] * src[k]; rms[i] = Math.sqrt(e / fr); }
  const srt = Float32Array.from(rms).sort(), quiet = (srt[Math.floor(nF * 0.95)] || 1e-3) * 0.02;   // -34 dB under loud speech
  const fi = (t) => Math.round((t - LEAD) * 100), ti = (i) => i / 100 + LEAD;
  const run = (a, b) => {   // the longest run of quiet 10 ms frames between timeline times a and b
    let best = null, st = -1;
    const i0 = Math.max(0, fi(a)), i1 = Math.min(nF, fi(b));
    for (let i = i0; i <= i1; i++) {
      const q = i < i1 && rms[i] < quiet;
      if (q && st < 0) st = i;
      if (!q && st >= 0) { if (!best || i - st > best[1] - best[0]) best = [st, i]; st = -1; }
    }
    return best && { t0: ti(best[0]), t1: ti(best[1]) };
  };
  const T = MOTOR >= 3 ? [0.28, 0.20, 0.16, 0.10, 0.05] : [0.40, 0.26, 0.22, 0.14, 0.07];
  const want = (w) => /(\.\.\.|…)[»"”)]*$/.test(w) ? T[0] : /[.!?][»"”)]*$/.test(w) ? T[1] : /[:;—][»"”)]*$/.test(w) ? T[2] : /,[»"”)]*$/.test(w) ? T[3] : T[4];
  const explicit = cues.filter((c) => c.name === 'pause').map((c) => c.pos), M = 0.04, cuts = [];
  const asked = pauses.filter((p) => p.k >= 0);   // the script's own {pause} cues (source times: cut, dur)
  const add = (cut, amt, prev) => cuts.push({ name: 'pause', arg: null, pos: -1, k: -1, off: 0, dur: -amt, cut, prevEnd: prev ? prev.end : LEAD, auto: true });
  if (words.length && !explicit.some((p) => p <= words[0].i0)) {
    const r = run(LEAD, words[0].start + 0.02);
    if (r && r.t0 <= LEAD + 0.011 && r.t1 - M - LEAD > 0.03) add(LEAD, r.t1 - M - LEAD, null);
  }
  for (let i = 0; i + 1 < words.length; i++) {
    const a = words[i], b = words[i + 1];
    if (explicit.some((p) => p >= a.i1 && p <= b.i0)) {
      if (MOTOR >= 3) trimAfterExplicit(a, b);
      continue;
    }
    if (b.start - a.end < want(a.text) + 0.06) continue;
    const r = run(a.end - 0.05, b.start + 0.05);
    if (!r) continue;
    const t0 = r.t0 + M, t1 = r.t1 - M, amt = Math.min(r.t1 - r.t0 - want(a.text), t1 - t0);
    if (amt >= 0.05) add(t0 + (t1 - t0 - amt) / 2, amt, a);
  }
  // motor 3: a gap whose {pause:-x} leaves more quiet than the target loses the rest of it, in the longer quiet stretch
  // on either side of the explicit cut (never across it); any {pause:+x} in the gap keeps the whole gap as written
  function trimAfterExplicit(a, b) {
    const mine = asked.filter((p) => p.pos >= a.i1 && p.pos <= b.i0);
    if (!mine.length || mine.some((p) => p.dur > 0)) return;
    const r = run(a.end - 0.05, b.start + 0.05);
    if (!r) return;
    let quiet = r.t1 - r.t0, pieces = [[r.t0, r.t1]];
    for (const p of mine) {
      const x0 = p.cut, x1 = p.cut - p.dur, nxt = [];
      quiet -= Math.max(0, Math.min(r.t1, x1) - Math.max(r.t0, x0));
      for (const [u, v] of pieces) { if (x0 > u) nxt.push([u, Math.min(v, x0)]); if (x1 < v) nxt.push([Math.max(u, x1), v]); }
      pieces = nxt.filter(([u, v]) => v - u > 1e-3);
    }
    const best = pieces.sort((x, y) => (y[1] - y[0]) - (x[1] - x[0]))[0];
    if (!best) return;
    const t0 = best[0] + M, t1 = best[1] - M, amt = Math.min(quiet - want(a.text), t1 - t0);
    if (amt >= 0.05) add(t0 + (t1 - t0 - amt) / 2, amt, a);
  }
  const tot = cuts.reduce((x, c) => x - c.dur, 0);
  console.log(`tts: motor ${Math.min(MOTOR, 3)}, lead ${LEAD}s, ${cuts.length} silences tightened (-${tot.toFixed(2)} s)`);
  return cuts;
}
const shift = (t) => t + pauses.reduce((acc, p) => acc + (t >= p.cut ? p.dur : 0), 0);
if (pauses.length) {
  chars = chars.map((ch) => ({ ...ch, start: shift(ch.start), end: shift(ch.end) }));
  words = buildWords();
  // voice audio with the silences inserted -> voice.wav
  if (!DRY) writeVoiceWithPauses();
}
function writeVoiceWithPauses() {
  const dec = spawnSync('ffmpeg', ['-v', 'error', '-i', path.join(out, 'voice.mp3'), '-f', 'f32le', '-ac', '1', '-ar', '44100', '-'], { maxBuffer: 1 << 30 });
  const src = new Float32Array(dec.stdout.buffer, dec.stdout.byteOffset, dec.stdout.length / 4);
  const parts = []; let from = 0;
  for (const p of pauses) {
    const at = Math.max(from, Math.min(src.length, Math.round((p.cut - LEAD) * 44100)));
    if (p.dur < 0) {
      parts.push(src.subarray(from, at)); from = Math.min(src.length, at + Math.round(-p.dur * 44100));
      if (MOTOR >= 2) {   // 8 ms fades on both sides of the splice: no click
        const F = 353, A = parts.at(-1), B = src.subarray(from, Math.min(src.length, from + F));
        for (let k = 0; k < Math.min(F, A.length); k++) A[A.length - 1 - k] *= k / F;
        for (let k = 0; k < B.length; k++) B[k] *= k / F;
      }
      continue;
    }
    parts.push(src.subarray(from, at), new Float32Array(Math.round(p.dur * 44100)));
    from = at;
  }
  parts.push(src.subarray(from));
  const n = parts.reduce((a, x) => a + x.length, 0);
  finalVoice = new Float32Array(n); { let o2 = 0; for (const x of parts) { finalVoice.set(x, o2); o2 += x.length; } }
  const wav = Buffer.alloc(44 + n * 2);
  wav.write('RIFF', 0); wav.writeUInt32LE(36 + n * 2, 4); wav.write('WAVEfmt ', 8); wav.writeUInt32LE(16, 16);
  wav.writeUInt16LE(1, 20); wav.writeUInt16LE(1, 22); wav.writeUInt32LE(44100, 24); wav.writeUInt32LE(88200, 28);
  wav.writeUInt16LE(2, 32); wav.writeUInt16LE(16, 34); wav.write('data', 36); wav.writeUInt32LE(n * 2, 40);
  let o = 44;
  for (const x of parts) for (let k = 0; k < x.length; k++) { wav.writeInt16LE(Math.round(Math.max(-1, Math.min(1, x[k])) * 32767), o); o += 2; }
  fs.writeFileSync(path.join(out, 'voice.wav'), wav);
}
if (!pauses.length) fs.rmSync(path.join(out, 'voice.wav'), { force: true });

const lastEnd = Math.max(words.at(-1).end, ...pauses.map((p) => shift(p.cut)));
const timedCues = cues.map((c) => {
  // a cue written before a pause (same position) fires when the pause starts
  const p = pauses.find((p) => p.pos === c.pos && p.k >= c.k);
  if (p) return { t: +(shift(p.prevEnd) + 0.08).toFixed(3), name: c.name, arg: c.arg };
  const w = words.find((w) => w.i0 >= c.pos);
  return { t: +((w ? w.start : lastEnd + 0.12) + c.off).toFixed(3), name: c.name, arg: c.arg };
});

const timeline = {
  duration: +(lastEnd + TAIL).toFixed(3), lead: LEAD, voiceDuration: lastEnd - LEAD,
  settings, words, cues: timedCues, chars, text: clean,
};
if (!DRY) {
  try { timeline.env = voiceEnv(finalVoice || decodeVoice(path.join(out, 'voice.mp3')), 44100, LEAD, timeline.duration); }
  catch (e) { console.warn('tts: no voice envelope:', e.message); }
}
fs.writeFileSync(path.join(out, 'timeline.json'), JSON.stringify(timeline, null, 1));
console.log(`timeline: ${words.length} words, ${timedCues.length} cues, ${timeline.duration.toFixed(2)}s -> ${path.join(out, 'timeline.json')}`);
