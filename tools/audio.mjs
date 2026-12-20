// Generates (and caches) every piece of audio an episode needs:
//   voices  -> episodes/<slug>/audio/voice/<id>.mp3 (+ word timings)
//   sfx     -> assets/sfx/<name>.mp3   (shared library)
//   music   -> assets/music/<name>.mp3 (shared series theme)
// and writes episodes/<slug>/audio/manifest.json (durations, word timings,
// 30fps loudness envelopes used for lip-sync).
// Usage: node tools/audio.mjs <episode-slug> [--force id1,id2]
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { execFileSync } from 'child_process';
import { fileURLToPath, pathToFileURL } from 'url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const API = 'https://api.elevenlabs.io';
const KEY = process.env.ELEVENLABS_API_KEY || 'sk_proxy_injected';
const slug = process.argv[2];
if (!slug) { console.error('usage: node tools/audio.mjs <episode-slug>'); process.exit(1); }
const forceArg = process.argv.indexOf('--force');
const force = new Set(forceArg > 0 ? process.argv[forceArg + 1].split(',') : []);

const { VOICES, TTS_MODEL } = await import(pathToFileURL(path.join(ROOT, 'series/cast.js')));
const { SFX, MUSIC } = await import(pathToFileURL(path.join(ROOT, 'series/sfx-library.js')));
const script = (await import(pathToFileURL(path.join(ROOT, 'episodes', slug, 'script.js')))).default;

const epAudio = path.join(ROOT, 'episodes', slug, 'audio');
fs.mkdirSync(path.join(epAudio, 'voice'), { recursive: true });
const hash = (o) => crypto.createHash('sha1').update(JSON.stringify(o)).digest('hex').slice(0, 12);

async function api(pathname, body, json = false) {
  // curl is used (instead of fetch) so the request honours HTTPS_PROXY / system CA settings.
  const tmp = path.join(epAudio, '.resp.tmp');
  for (let attempt = 0; attempt < 4; attempt++) {
    const code = execFileSync('curl', ['-sS', '-m', '300', '-o', tmp, '-w', '%{http_code}', '-X', 'POST', API + pathname,
      '-H', `xi-api-key: ${KEY}`, '-H', 'content-type: application/json', '--data-binary', '@-'], { input: JSON.stringify(body) }).toString().trim();
    const buf = fs.readFileSync(tmp); fs.unlinkSync(tmp);
    if (code === '200') return json ? JSON.parse(buf.toString()) : buf;
    if (code === '429' || +code >= 500) { await new Promise(r => setTimeout(r, 2000 * (attempt + 1))); continue; }
    throw new Error(`${pathname} -> ${code} ${buf.toString().slice(0, 400)}`);
  }
  throw new Error(`${pathname} failed after retries`);
}
const probe = (f) => parseFloat(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).toString());
function envelope(f, fps) {
  const sr = 24000;
  const raw = execFileSync('ffmpeg', ['-v', 'error', '-i', f, '-ac', '1', '-ar', String(sr), '-f', 'f32le', '-'], { maxBuffer: 1 << 28 });
  const s = new Float32Array(raw.buffer, raw.byteOffset, raw.byteLength / 4);
  const hop = sr / fps, out = [];
  let peak = 1e-6;
  for (let i = 0; i * hop < s.length; i++) {
    let sum = 0, n = 0;
    for (let j = Math.floor(i * hop); j < Math.min(s.length, Math.floor((i + 1) * hop)); j++) { sum += s[j] * s[j]; n++; }
    const v = Math.sqrt(sum / Math.max(1, n)); out.push(v); peak = Math.max(peak, v);
  }
  return out.map(v => +Math.min(1, v / peak).toFixed(3));
}
function words(al) {
  const out = []; let cur = null;
  al.characters.forEach((ch, i) => {
    if (/\s/.test(ch)) { if (cur) { out.push(cur); cur = null; } return; }
    if (!cur) cur = { w: '', s: al.character_start_times_seconds[i], e: 0 };
    cur.w += ch; cur.e = al.character_end_times_seconds[i];
  });
  if (cur) out.push(cur);
  return out;
}

const manifest = { fps: script.fps, lines: {}, sfx: {}, music: {} };
const videos = Object.entries(script.videos);
const allLines = new Map();
for (const [, v] of videos) for (const l of v.lines) {
  if (allLines.has(l.id) && allLines.get(l.id).text !== l.text) throw new Error(`line id "${l.id}" reused with different text`);
  allLines.set(l.id, l);
}

// ---- voices
for (const line of allLines.values()) {
  const voice = VOICES[script.cast[line.who]];
  if (!voice) throw new Error(`no voice for ${line.who}`);
  const key = hash({ t: line.text, v: voice.voiceId, s: voice.settings, m: TTS_MODEL });
  const mp3 = path.join(epAudio, 'voice', `${line.id}.mp3`);
  const meta = path.join(epAudio, 'voice', `${line.id}.json`);
  let m = fs.existsSync(meta) ? JSON.parse(fs.readFileSync(meta)) : null;
  if (!m || m.key !== key || !fs.existsSync(mp3) || force.has(line.id)) {
    console.log('tts  ', line.id, '-', line.text);
    const r = await api(`/v1/text-to-speech/${voice.voiceId}/with-timestamps?output_format=mp3_44100_128`,
      { text: line.text, model_id: TTS_MODEL, voice_settings: voice.settings }, true);
    fs.writeFileSync(mp3, Buffer.from(r.audio_base64, 'base64'));
    m = { key, words: words(r.alignment) };
    fs.writeFileSync(meta, JSON.stringify(m));
  }
  manifest.lines[line.id] = { file: `episodes/${slug}/audio/voice/${line.id}.mp3`, who: line.who, duration: +probe(mp3).toFixed(3), words: m.words, env: envelope(mp3, script.fps), pitch: voice.pitch || 1 };
}

// ---- sfx (only the ones this episode uses)
for (const name of new Set(videos.flatMap(([, v]) => (v.sfx || []).map(s => s.name)))) {
  const def = SFX[name];
  if (!def) throw new Error(`unknown sfx "${name}" — add it to series/sfx-library.js`);
  const mp3 = path.join(ROOT, 'assets/sfx', `${name}.mp3`);
  if (!fs.existsSync(mp3) || force.has(name)) {
    console.log('sfx  ', name);
    fs.writeFileSync(mp3, await api('/v1/sound-generation', { text: def.prompt, duration_seconds: def.duration, prompt_influence: def.influence ?? 0.5 }));
  }
  manifest.sfx[name] = { file: `assets/sfx/${name}.mp3`, duration: +probe(mp3).toFixed(3) };
}

// ---- music
for (const track of new Set(videos.map(([, v]) => v.music?.track).filter(Boolean))) {
  const def = MUSIC[track];
  const mp3 = path.join(ROOT, 'assets/music', `${track}.mp3`);
  if (!fs.existsSync(mp3) || force.has(track)) {
    console.log('music', track);
    fs.writeFileSync(mp3, await api('/v1/music?output_format=mp3_44100_128', { prompt: def.prompt, music_length_ms: def.lengthMs }));
  }
  manifest.music[track] = { file: `assets/music/${track}.mp3`, duration: +probe(mp3).toFixed(3) };
}

fs.writeFileSync(path.join(epAudio, 'manifest.json'), JSON.stringify(manifest));

// ---- timing report
for (const [vid, v] of videos) {
  console.log(`\nLINE TIMING — ${vid} (${v.duration}s)`);
  const sorted = [...v.lines].sort((a, b) => a.at - b.at);
  sorted.forEach((l, i) => {
    const d = manifest.lines[l.id].duration, end = l.at + d, next = sorted[i + 1];
    const warn = next && end > next.at ? `  <-- OVERLAPS ${next.id} by ${(end - next.at).toFixed(2)}s` : (end > v.duration ? '  <-- PAST END' : '');
    console.log(`${l.at.toFixed(2).padStart(6)} -> ${end.toFixed(2).padStart(6)}  (${d.toFixed(2)}s) ${l.id}${warn}`);
  });
}
