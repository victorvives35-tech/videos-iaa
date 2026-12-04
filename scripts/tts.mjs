#!/usr/bin/env node
// Script -> voice-over + timeline.json
//   node scripts/tts.mjs videos/demo.txt build/demo
// Script syntax: {cue} or {cue:arg} anchors a scene action to the next word,
// *text* highlights caption words, [tag] is a voice-only direction (e.g. [excited], eleven_v3/v4),
// "@key: value" lines are settings, "#" lines are comments.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const [src, out] = process.argv.slice(2);
if (!src || !out) { console.error('usage: node scripts/tts.mjs <script.txt> <build-dir>'); process.exit(1); }
fs.mkdirSync(out, { recursive: true });

const LEAD = 0.7;   // seconds of action before the first word
const TAIL = 1.6;   // seconds after the last word (final beat)

// ---------- parse ----------
const settings = { voice: 'TX3LPaxmHKxFdv7VOQHJ', model: 'eleven_v4', lang: 'es', speed: 1.05, stability: 0.5, style: 0.45 };
const body = [];
for (const line of fs.readFileSync(src, 'utf8').split(/\r?\n/)) {
  const l = line.trim();
  if (!l || l.startsWith('#')) continue;
  const m = l.match(/^@(\w+)\s*:\s*(.*)$/);
  if (m) { settings[m[1]] = isNaN(+m[2]) ? m[2] : +m[2]; continue; }
  body.push(l);
}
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
    const [name, arg] = rawText.slice(i + 1, j).split(':');
    cues.push({ pos: clean.length, name: name.trim(), arg: arg ? arg.trim() : null });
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
if (fs.existsSync(cacheFile)) {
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
fs.writeFileSync(path.join(out, 'voice.mp3'), Buffer.from(tts.audio_base64, 'base64'));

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

const words = [];
let i = 0;
while (i < clean.length) {
  if (clean[i] === ' ') { i++; continue; }
  let j = i; while (j < clean.length && clean[j] !== ' ') j++;
  const text = clean.slice(i, j);
  const letters = [...Array(j - i).keys()].map((k) => i + k).filter((k) => /[\p{L}\p{N}]/u.test(clean[k]));
  const a = letters.length ? letters[0] : i, b = letters.length ? letters.at(-1) : j - 1;
  words.push({ text, start: chars[a].start, end: chars[b].end, hl: letters.some((k) => hl[k]), i0: i, i1: j });
  i = j;
}
const lastEnd = words.at(-1).end;
const timedCues = cues.map((c) => {
  const w = words.find((w) => w.i0 >= c.pos);
  return { t: w ? w.start : lastEnd + 0.12, name: c.name, arg: c.arg };
});

const timeline = {
  duration: +(lastEnd + TAIL).toFixed(3), lead: LEAD, voiceDuration: lastEnd - LEAD,
  settings, words, cues: timedCues, chars, text: clean,
};
fs.writeFileSync(path.join(out, 'timeline.json'), JSON.stringify(timeline, null, 1));
console.log(`timeline: ${words.length} words, ${timedCues.length} cues, ${timeline.duration.toFixed(2)}s -> ${path.join(out, 'timeline.json')}`);
