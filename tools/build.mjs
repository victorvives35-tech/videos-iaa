// One command per video:  node tools/build.mjs <slug> <video> [--no-render] [--workers 4]
//   1. audio   (voices / sfx / music, cached)      -> tools/audio.mjs
//   2. render  (frames)                            -> tools/render.mjs
//   3. mix + encode                                -> episodes/<slug>/output/<video>.mp4
import fs from 'fs';
import path from 'path';
import { execFileSync } from 'child_process';
import { fileURLToPath, pathToFileURL } from 'url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2); const [slug, videoId] = args;
if (!slug || !videoId) { console.error('usage: node tools/build.mjs <slug> <video> [--no-render]'); process.exit(1); }
const run = (cmd, a) => execFileSync(cmd, a, { stdio: 'inherit', cwd: ROOT });
const workers = args.includes('--workers') ? args[args.indexOf('--workers') + 1] : '4';

run('node', ['tools/audio.mjs', slug]);
if (!args.includes('--no-render')) run('node', ['tools/render.mjs', slug, videoId, '--workers', workers]);

const script = (await import(pathToFileURL(path.join(ROOT, 'episodes', slug, 'script.js')))).default;
const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'episodes', slug, 'audio/manifest.json')));
const v = script.videos[videoId], D = v.duration;
const inputs = [], filters = [], voice = [], fx = [];
let n = 1;   // input 0 is the picture
for (const l of v.lines) {
  const m = manifest.lines[l.id], p = m.pitch || 1;
  inputs.push('-i', m.file);
  filters.push(`[${n}:a]aresample=44100,asetrate=${Math.round(44100 * p)},aresample=44100,atempo=${(1 / p).toFixed(4)},adelay=${Math.round(l.at * 1000)}:all=1,volume=${l.gain ?? 1.5}[v${n}]`);
  voice.push(`[v${n}]`); n++;
}
for (const s of v.sfx || []) {
  inputs.push('-i', manifest.sfx[s.name].file);
  filters.push(`[${n}:a]aresample=44100,adelay=${Math.round(s.at * 1000)}:all=1,volume=${s.gain ?? 0.8}[s${n}]`);
  fx.push(`[s${n}]`); n++;
}
filters.push(`${voice.join('')}amix=inputs=${voice.length}:normalize=0,apad=whole_dur=${D},asplit=2[vox][key]`);
let mixIn = '[vox]', count = 1;
if (fx.length) { filters.push(`${fx.join('')}amix=inputs=${fx.length}:normalize=0[fx]`); mixIn += '[fx]'; count++; }
if (v.music) {
  inputs.push('-ss', String(v.music.offset || 0), '-i', manifest.music[v.music.track].file);
  const auto = (v.music.levels || []).map(([a, b, lv]) => `,volume=enable='between(t,${a},${b})':volume=${lv}`).join('');   // [from, to, level] rides
  filters.push(`[${n}:a]aresample=44100,volume=${v.music.gain ?? 0.4}${auto},afade=t=in:d=0.05,afade=t=out:st=${D - 1.0}:d=1.0[mraw]`);
  filters.push(`[mraw][key]sidechaincompress=threshold=0.03:ratio=6:attack=15:release=350[mus]`);   // music ducks under dialogue
  mixIn += '[mus]'; count++; n++;
} else filters.push('[key]anullsink');
filters.push(`${mixIn}amix=inputs=${count}:normalize=0,loudnorm=I=-14:TP=-1.2:LRA=9,atrim=0:${D}[out]`);

const outDir = path.join(ROOT, 'episodes', slug, 'output'); fs.mkdirSync(outDir, { recursive: true });
const out = path.join(outDir, `${videoId}.mp4`);
run('ffmpeg', ['-v', 'error', '-y', '-framerate', String(script.fps), '-i', path.join('build', slug, videoId, 'frames', '%05d.jpg'), ...inputs,
  '-filter_complex', filters.join(';'), '-map', '0:v', '-map', '[out]',
  '-c:v', 'libx264', '-preset', 'slow', '-crf', '20', '-maxrate', '9M', '-bufsize', '18M', '-pix_fmt', 'yuv420p', '-profile:v', 'high', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709',
  '-c:a', 'aac', '-b:a', '192k', '-ar', '44100', '-t', String(D), '-movflags', '+faststart', out]);
console.log('\nDONE ->', path.relative(ROOT, out));
