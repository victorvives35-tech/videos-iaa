#!/usr/bin/env node
// Renders an episode frame by frame in headless Chromium and encodes it with ffmpeg. Also the QC tools.
//
//   node engine/render.js day01                          full render -> out/day01.mp4 (needs audio/day01.mix.wav)
//   node engine/render.js day01 still 3.2 [scale]        one PNG at t = 3.2 s (scale default 0.5; 1 = full resolution)
//   node engine/render.js day01 sheet [frac] [scale] [cols]   contact sheet, one frame per scene taken at frac of the scene (default 0.62),
//                                                        scale default 0.25, cols default half the scenes (2 rows)
//   node engine/render.js day01 strip 20.0-20.4          12 evenly spaced frames across a time range (scale 0.25)
//   node engine/render.js day01 frames 20.0 12 [scale]   12 CONSECUTIVE frames at 30 fps from t = 20.0 s, tiled (scale default 0.33): judge motion
//   node engine/render.js day01 caps                     print the subtitle track: every chunk with its times, width and size
//   node engine/render.js day01 lint [step]              QC: checks every step-th frame (default 3), prints a report, writes <ep>_lint.json,
//                                                        exit code 1 when there are errors
//
//   RENDER_TMP=<dir>   where stills, sheets, strips, frames and lint reports are written (default out/)
//   RENDER_OUT=<file>  where the final mp4 of a full render is written (default out/<ep>.mp4)
//   RENDER_TIMING=<file>  use this timing JSON instead of audio/<ep>.timing.json (experiments)
//   RENDER_AUDIO=<file>   use this sound file instead of audio/<ep>.mix.wav for a full render (checked before any frame is drawn)
//
// lint rules (boxes are measured in the page with getBoundingClientRect on the data-qc groups, see stage.html):
//   cap-face / text-face   a subtitle / an overlay text block covers a face          face-hud    a face is hidden under the game interface
//   overlap                two overlay blocks (subtitle, text, hud) overlap           face-cut    a face is cut by the frame edge by more than a third
//   off-frame              an overlay block is partly outside the frame               crowded     more than 2 overlay text blocks at once (besides hud + subtitle)
//   unsafe-zone            overlay text below y 1560, or right of x 940 in the lower half (platform buttons / caption)
//   cap-zone               the subtitle left its zone (y 1290-1520, x 140-940; cap:'top' -> y 200-400)
//   small-text             overlay text rendered smaller than 28 px                   chunk-short / chunk-wide   a subtitle shown < 0.25 s / wider than 800 px
//   timing-stale           the script text and the word timings differ (re-run audio.py voice)        page-error   frame(t) threw
//   warnings: face-zone (face centre outside y 260-1250), hud-zone (top bar outside y 40-190), nudged (a label was pushed back inside the frame),
//             chunk-shrunk, vox-missing, no-faces (no face is tagged, so the face rules checked nothing), and any rule above that fails for less than 0.2 s (probably a transition).
//
// From a throwaway script: const { open } = require('<repo>/engine/render.js'); const { browser, page, timing } = await open('day02', 1);
//   await page.evaluate(t => frame(t), 12.3); await page.screenshot({ path }); — page has frame(), QC, qcBoxes(), capList().
const { chromium } = require('playwright');
const { spawn, execFileSync } = require('child_process');
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), FPS = 30;
const TMP = process.env.RENDER_TMP || path.join(ROOT, 'out');
const readTiming = ep => JSON.parse(fs.readFileSync(process.env.RENDER_TIMING || path.join(ROOT, 'audio', ep + '.timing.json')));

// open(ep, scale, { timing, onError }) -> { browser, page, timing }: the stage with the episode loaded and the fonts ready
async function open(ep, scale = 1, o = {}) {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: scale });
  page.on('pageerror', e => { if (o.onError) o.onError(e.message); else console.error('PAGE ERROR', e.message); });
  await page.goto('file://' + path.join(__dirname, 'stage.html'));
  await page.addScriptTag({ path: path.join(ROOT, 'episodes', ep + '.script.js') });
  await page.addScriptTag({ path: path.join(ROOT, 'episodes', 'cast.js') });
  await page.addScriptTag({ path: path.join(ROOT, 'episodes', ep + '.art.js') });
  const timing = o.timing || readTiming(ep);
  await page.evaluate(t => { window.TIMING = t; }, timing);
  await page.evaluate(() => window.loadFonts());
  return { browser, page, timing };
}
// screenshots of a list of times, each with a small label burnt in at the very bottom; returns the files
async function shots(page, times, labels, tag) {
  const files = [];
  for (let i = 0; i < times.length; i++) {
    await page.evaluate(([t, txt]) => {
      frame(t); let el = document.getElementById('qc-label');
      if (!el) { el = document.createElement('div'); el.id = 'qc-label'; el.style.cssText = 'position:absolute;left:0;top:1848px;width:1080px;height:72px;background:rgba(0,0,0,.72);color:#fff;font:700 52px/72px monospace;text-indent:18px;white-space:nowrap;overflow:hidden'; document.body.appendChild(el); }
      el.textContent = txt; el.style.display = txt ? 'block' : 'none';
    }, [times[i], labels ? labels[i] : '']);
    const f = path.join(TMP, `_${tag}_${String(i).padStart(3, '0')}.png`); await page.screenshot({ path: f }); files.push(f);
  }
  return files;
}
function tile(files, cols, out, tag) {
  const rows = Math.ceil(files.length / cols);
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-framerate', '1', '-i', path.join(TMP, `_${tag}_%03d.png`), '-vf', `tile=${cols}x${rows}:padding=6:margin=6:color=0x202028`, '-frames:v', '1', out]);
  files.forEach(f => fs.unlinkSync(f)); console.log(out);
}
const num = (v, d) => v === undefined || v === '' || isNaN(parseFloat(v)) ? d : parseFloat(v);

// ---------- lint ----------
async function lint(ep, step) {
  const timing = readTiming(ep), total = Math.ceil(timing.duration * FPS), frames = [], pageErrors = [];
  for (let f = 0; f < total; f += step) frames.push(f);
  const N = Math.min(4, frames.length), results = new Array(frames.length); let info;
  await Promise.all(Array.from({ length: N }, async (_, k) => {
    const { browser, page } = await open(ep, 1, { timing, onError: m => pageErrors.push(m) });
    if (k === 0) info = await page.evaluate(() => ({ caps: capList(), safe: typeof safeFor === 'function' ? safeFor(EP) : SAFE, cap: typeof capMetrics === 'function' ? capMetrics(EP) : { size: CAP.size, maxW: CAP.maxW, minDur: .25, shrink: .8 }, minPx: TYPE.minPx, scenes: EP.scenes.map(s => ({ id: s.id, say: s.say })), vox: Object.keys(EP.vox || {}), tvox: TIMING.vox ? Object.keys(TIMING.vox) : null }));
    for (let j = k; j < frames.length; j += N) results[j] = await page.evaluate(t => { try { frame(t); return { qc: window.QC, boxes: qcBoxes() }; } catch (e) { return { err: String((e && e.message) || e) }; } }, frames[j] / FPS);
    await browser.close();
  }));
  const { safe: Z, cap: CAP } = info, FW = 1080, FH = 1920, hits = [], fixed = [];
  const sceneAt = t => { const i = timing.scenes.findIndex(s => t < s.end); return timing.scenes[i < 0 ? timing.scenes.length - 1 : i].id; };
  const q = s => '"' + String(s || '').trim().replace(/\s+/g, ' ').slice(0, 34) + '"';
  const ov = (a, b) => ({ w: Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x), h: Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y) });
  const R0 = v => Math.round(v);
  frames.forEach((f, j) => {
    const r = results[j], t = f / FPS;
    const hit = (rule, sev, key, msg) => hits.push({ f, scene: r.qc ? r.qc.scene : sceneAt(t), rule, sev, key: String(key), msg });
    if (r.err) return hit('page-error', 'error', r.err, r.err);
    const B = r.boxes.filter(b => b.op >= .25 && b.w > 1 && b.h > 1);
    const vis = b => { const w = Math.min(b.x + b.w, FW) - Math.max(b.x, 0), h = Math.min(b.y + b.h, FH) - Math.max(b.y, 0); return w > 0 && h > 0 ? w * h / (b.w * b.h) : 0; };
    const faces = B.filter(b => b.kind === 'face' && vis(b) >= .05), caps = B.filter(b => b.kind === 'caption'), texts = B.filter(b => b.kind === 'text' && vis(b) > 0);
    const hudsAll = B.filter(b => b.kind === 'hud' && vis(b) > 0), huds = hudsAll.filter(b => b.w * b.h < FW * FH * .6);
    for (const b of hudsAll) if (!huds.includes(b)) hit('hud-block', 'warn', 'full', 'a data-qc="hud" block covers most of the frame: tag each panel separately so overlaps can be checked');
    for (const fc of faces) {
      const v = vis(fc), cy = fc.y + fc.h / 2, where = `at x ${R0(fc.x + fc.w / 2)}, y ${R0(cy)}`;
      if (v < 2 / 3) hit('face-cut', 'error', 'face', `a face is cut by the frame edge (${R0(v * 100)}% visible, ${where})`);
      else if (cy < Z.face[0] || cy > Z.face[1]) hit('face-zone', 'warn', 'face', `face centre outside y ${Z.face[0]}-${Z.face[1]} (${where})`);
      for (const h of huds) { const o = ov(fc, h); if (o.w > 0 && o.h > 0 && o.w * o.h > fc.w * fc.h * .15) hit('face-hud', 'error', 'face', `a face is hidden under the game interface (${R0(o.w * o.h / (fc.w * fc.h) * 100)}% covered, ${where})`); }
      const core = { x: fc.x + fc.w * .12, y: fc.y + fc.h * .12, w: fc.w * .76, h: fc.h * .76 };
      for (const b of caps.concat(texts)) { const o = ov(core, b); if (o.w > 8 && o.h > 8) hit(b.kind === 'caption' ? 'cap-face' : 'text-face', 'error', b.txt, `${b.kind === 'caption' ? 'subtitle' : 'text'} ${q(b.txt)} covers a face (${R0(o.w)}x${R0(o.h)} px, face ${where})`); }
    }
    const blocks = caps.concat(texts, huds);
    for (let a = 0; a < blocks.length; a++) for (let b = a + 1; b < blocks.length; b++) {
      const A = blocks[a], Bb = blocks[b], o = ov(A, Bb); if (A.kind === 'hud' && Bb.kind === 'hud') continue;
      if (o.w > 8 && o.h > 8) hit('overlap', 'error', A.txt + '|' + Bb.txt, `${A.kind} ${q(A.txt)} overlaps ${Bb.kind} ${q(Bb.txt)} (${R0(o.w)}x${R0(o.h)} px)`);
    }
    for (const b of blocks) {
      const out = Math.max(-b.x, b.x + b.w - FW, -b.y, b.y + b.h - FH);
      if (out > 4) hit('off-frame', 'error', b.txt, `${b.kind} ${q(b.txt)} is ${R0(out)} px outside the frame`);
      if (b.fs !== null && b.fs < info.minPx - .5) hit('small-text', 'error', b.txt, `${b.kind} ${q(b.txt)} is rendered at ${b.fs.toFixed(0)} px (minimum ${info.minPx})`);
      if (b.kind !== 'caption' && out <= 4) {
        const sev = b.kind === 'hud' ? 'warn' : 'error';
        if (b.y + b.h > Z.bottom + 4) hit('unsafe-zone', sev, b.txt, `${b.kind} ${q(b.txt)} reaches y ${R0(b.y + b.h)}: below ${Z.bottom} it sits under the platform caption`);
        else if (b.x + b.w > Z.right + 4 && b.y + b.h > FH / 2 + 4) hit('unsafe-zone', sev, b.txt, `${b.kind} ${q(b.txt)} reaches x ${R0(b.x + b.w)} in the lower half: right of ${Z.right} it sits under the platform buttons`);
      }
      if (b.kind === 'hud' && b.y < FH / 4 && b.h < 400 && (!info.safe || !info.safe.barOnly || /scoreboard|top bar/.test(b.txt)) && (b.y < Z.hud[0] - 4 || b.y + b.h > Z.hud[1] + 4)) hit('hud-zone', 'warn', 'bar', `the top bar spans y ${R0(b.y)}-${R0(b.y + b.h)}, its zone is ${Z.hud[0]}-${Z.hud[1]}`);
    }
    for (const b of caps) {
      const z = r.qc.cap && r.qc.cap.zone ? r.qc.cap.zone : r.qc.cap && r.qc.cap.pos === 'top' ? Z.subTop : Z.sub;   // pop captions (arcade format) carry their own zone
      if (b.y < z[0] - 4 || b.y + b.h > z[1] + 4 || b.x < Z.subX[0] - 4 || b.x + b.w > Z.subX[1] + 4) hit('cap-zone', 'error', b.txt, `subtitle ${q(b.txt)} box x ${R0(b.x)}-${R0(b.x + b.w)}, y ${R0(b.y)}-${R0(b.y + b.h)} leaves its zone (x ${Z.subX[0]}-${Z.subX[1]}, y ${z[0]}-${z[1]})`);
    }
    if (texts.length > 2) hit('crowded', 'error', 'n', `${texts.length} overlay text blocks at once: ${texts.map(b => q(b.txt)).join(', ')}`);
    for (const n of r.qc.nudged || []) hit('nudged', 'warn', n.txt, `label ${q(n.txt)} was pushed ${n.dx}, ${n.dy} px to stay inside the frame: move it`);
  });
  // consecutive failing samples of the same thing -> one time range
  hits.sort((a, b) => a.scene.localeCompare(b.scene) || a.rule.localeCompare(b.rule) || a.key.localeCompare(b.key) || a.f - b.f);
  const issues = [];
  for (const h of hits) {
    const last = issues[issues.length - 1];
    if (last && last.scene === h.scene && last.rule === h.rule && last.key === h.key && h.f - last.f1 <= step) { last.f1 = h.f; last.n++; }
    else issues.push({ scene: h.scene, rule: h.rule, sev: h.sev, key: h.key, msg: h.msg, f0: h.f, f1: h.f, n: 1 });
  }
  // a failure that lasts a moment is usually a pop-in, a walk-in or a whip: brief ones become warnings (tiny text mid-pop and faces walking in are dropped)
  const MIN = { 'face-cut': .5, 'page-error': 0 }, ONCE = { 'hud-zone': 1, 'hud-block': 1 }, seen = {};
  for (const s of issues) {
    s.t0 = +(s.f0 / FPS).toFixed(3); s.t1 = +((s.f1 + step) / FPS).toFixed(3);
    const brief = (s.f1 - s.f0 + Math.min(step, 3)) / FPS < (s.rule in MIN ? MIN[s.rule] : .2) - 1e-6;   // judged the same way at any step
    if (brief && (s.rule === 'small-text' || s.rule === 'face-cut')) s.drop = 1;
    else if (brief && s.sev === 'error') { s.sev = 'warn'; s.msg += ' [brief: a transition?]'; }
    if (ONCE[s.rule]) { const first = seen[s.rule]; if (first) { first.more = (first.more || 0) + 1; first.t1 = Math.max(first.t1, s.t1); s.drop = 1; } else seen[s.rule] = s; }   // interface-wide findings are reported once
    delete s.f0; delete s.f1; delete s.key;
  }
  for (const k in seen) if (seen[k].more) seen[k].msg += ` (and in ${seen[k].more} more ranges, until ${seen[k].t1.toFixed(1)} s)`;
  for (let i = issues.length - 1; i >= 0; i--) if (issues[i].drop) issues.splice(i, 1);
  // checks on the subtitle track and on the data
  const stat = (scene, rule, sev, t0, t1, msg) => issues.push({ scene, rule, sev, msg, n: 1, t0: +t0.toFixed(3), t1: +t1.toFixed(3) });
  for (const c of info.caps) {
    if (c.dur < CAP.minDur) stat(c.scene, 'chunk-short', 'error', c.show, c.hide, `subtitle ${q(c.text)} is on screen for only ${c.dur.toFixed(2)} s`);
    if (c.w > CAP.maxW + .5) stat(c.scene, 'chunk-wide', 'error', c.show, c.hide, `subtitle ${q(c.text)} is ${R0(c.w)} px wide (safe width ${CAP.maxW})`);
    else if (c.size < CAP.size * CAP.shrink) stat(c.scene, 'chunk-shrunk', 'warn', c.show, c.hide, `subtitle ${q(c.text)} had to shrink to ${R0(c.size)} px to fit`);
  }
  info.scenes.forEach((s, i) => {
    const want = String(s.say || '').replace(/\[[^\]]*\]/g, ' ').split(/\s+/).filter(Boolean).join(' '), ts = timing.scenes[i], got = ts ? ts.words.map(w => w.w).join(' ') : null;
    if (got !== want) stat(s.id, 'timing-stale', 'error', ts ? ts.start : 0, ts ? ts.end : 0, `script and word timings differ (${ts ? 'timing has ' + q(got) : 'no timing for this scene'}): re-run audio.py voice`);
  });
  if (!results.some(r => r && r.boxes && r.boxes.some(b => b.kind === 'face'))) stat(info.scenes[0].id, 'no-faces', 'warn', 0, 0, 'no data-qc="face" group in any checked frame: the face rules checked nothing (rig.js wraps each head in one)');
  if (info.vox.length && !info.tvox) stat(info.scenes[0].id, 'vox-missing', 'warn', 0, 0, `TIMING.vox is missing: the ${info.vox.length} character lines are not subtitled and c.say() is always off (re-run audio.py)`);
  else for (const k of info.vox) if (!info.tvox.includes(k)) stat(info.scenes[0].id, 'vox-missing', 'warn', 0, 0, `character line "${k}" is in the script but not in TIMING.vox`);
  for (const m of [...new Set(pageErrors)]) stat(info.scenes[0].id, 'page-error', 'error', 0, 0, 'page error: ' + m);
  // report
  const order = timing.scenes.map(s => s.id), errors = issues.filter(s => s.sev === 'error'), warns = issues.filter(s => s.sev !== 'error');
  issues.sort((a, b) => order.indexOf(a.scene) - order.indexOf(b.scene) || (a.sev === 'error' ? 0 : 1) - (b.sev === 'error' ? 0 : 1) || a.t0 - b.t0);
  console.log(`LINT ${ep}: ${frames.length} frames checked (every ${step}${step === 1 ? 'st' : step === 2 ? 'nd' : step === 3 ? 'rd' : 'th'}), ${info.caps.length} subtitle chunks -> ${errors.length} errors, ${warns.length} warnings`);
  for (const sc of timing.scenes) {
    const list = issues.filter(s => s.scene === sc.id); if (!list.length) continue;
    console.log(`\n  ${sc.id}  (${sc.start.toFixed(2)}-${sc.end.toFixed(2)} s)`);
    for (const s of list) console.log(`    ${s.sev === 'error' ? 'ERROR' : 'warn '} ${s.rule.padEnd(12)} ${s.t0.toFixed(2).padStart(6)}-${s.t1.toFixed(2).padEnd(6)} ${s.msg}`);
  }
  const by = {}; for (const s of issues) { const k = s.rule + (s.sev === 'error' ? '' : ' (warn)'); by[k] = (by[k] || 0) + 1; }
  console.log('\n  by rule: ' + (Object.keys(by).sort().map(k => `${k} ${by[k]}`).join(', ') || 'clean'));
  const out = path.join(TMP, `${ep}_lint.json`);
  fs.writeFileSync(out, JSON.stringify({ ep, step, frames: frames.length, errors: errors.length, warnings: warns.length, byRule: by, issues, chunks: info.caps }, null, 1));
  console.log('  report: ' + out);
  return errors.length;
}

async function main() {
  const [ep, mode, a1, a2, a3] = process.argv.slice(2);
  if (!ep) { console.error('usage: node engine/render.js <ep> [still t [scale] | sheet [frac] [scale] [cols] | strip t0-t1 | frames t0 n [scale] | caps | lint [step]]'); process.exit(2); }
  const tagId = ep + '_' + process.pid;
  if (mode === 'strip') { // strip <t0>-<t1>: 12 evenly spaced frames, to check motion inside a shot
    const { browser, page } = await open(ep, .25), [a, b] = a1.split('-').map(Number), times = Array.from({ length: 12 }, (_, i) => a + (b - a) * i / 11);
    const files = await shots(page, times, times.map(t => t.toFixed(2) + 's'), tagId); await browser.close();
    return tile(files, 12, path.join(TMP, `${ep}_strip_${a1}.png`), tagId);
  }
  if (mode === 'frames') { // frames <t0> <n> [scale]: n consecutive frames at 30 fps
    const f0 = Math.round(num(a1, 0) * FPS), n = Math.max(1, Math.round(num(a2, 12))), { browser, page } = await open(ep, num(a3, .33));
    const fr = Array.from({ length: n }, (_, i) => f0 + i), files = await shots(page, fr.map(f => f / FPS), fr.map(f => `${(f / FPS).toFixed(3)}s  f${f}`), tagId); await browser.close();
    return tile(files, n <= 8 ? n : Math.ceil(n / Math.ceil(n / 8)), path.join(TMP, `${ep}_frames_${a1}_${n}.png`), tagId);
  }
  if (mode === 'still') {
    const { browser, page } = await open(ep, num(a2, .5));
    await page.evaluate(t => frame(t), parseFloat(a1));
    const out = path.join(TMP, `${ep}_${a1}.png`); await page.screenshot({ path: out }); await browser.close(); console.log(out); return;
  }
  if (mode === 'sheet') {
    const fr = num(a1, .62), { browser, page, timing } = await open(ep, num(a2, .25)), sc = timing.scenes;
    const files = await shots(page, sc.map(s => s.start + (s.end - s.start) * fr), sc.map(s => `${s.id} ${(s.start + (s.end - s.start) * fr).toFixed(1)}s`), tagId); await browser.close();
    return tile(files, Math.max(1, Math.round(num(a3, Math.ceil(files.length / 2)))), path.join(TMP, `${ep}_sheet_${fr}.png`), tagId);
  }
  if (mode === 'caps') {
    const { browser, page } = await open(ep, 1), [list, full] = await page.evaluate(() => [capList(), typeof capMetrics === 'function' ? capMetrics(EP).size : CAP.size]); await browser.close();
    for (const c of list) console.log(`${c.show.toFixed(2).padStart(6)}-${c.hide.toFixed(2).padEnd(6)} ${c.dur.toFixed(2)}s  ${String(Math.round(c.w)).padStart(4)}px ${c.size < full - .5 ? '@' + Math.round(c.size) : '   '} ${c.scene.padEnd(9)} ${c.who ? '[' + c.who + '] ' : ''}${c.text}${c.pos === 'top' ? '  (top)' : ''}`);
    return;
  }
  if (mode === 'lint') { if (await lint(ep, Math.max(1, Math.round(num(a1, 3))))) process.exitCode = 1; return; }
  if (mode) { console.error('unknown mode: ' + mode); process.exit(2); }
  // full render, split over a few browsers
  const timing = readTiming(ep), audio = process.env.RENDER_AUDIO ? path.resolve(process.env.RENDER_AUDIO) : path.join(ROOT, 'audio', ep + '.mix.wav');
  if (!fs.existsSync(audio)) { console.error('missing ' + audio + ' (run: python3 engine/audio.py mix ' + ep + ')'); process.exit(2); }
  const total = Math.ceil(timing.duration * FPS), N = 4, per = Math.ceil(total / N), t0 = Date.now();
  const parts = await Promise.all(Array.from({ length: N }, async (_, k) => {
    const { browser, page } = await open(ep, 1), out = path.join(TMP, `_${tagId}_${k}.mp4`);
    const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '15', '-pix_fmt', 'yuv420p', '-bf', '0', out], { stdio: ['pipe', 'inherit', 'inherit'] });
    for (let f = k * per; f < Math.min(total, (k + 1) * per); f++) {
      await page.evaluate(t => frame(t), f / FPS);
      const buf = await page.screenshot({ type: 'jpeg', quality: 96 });
      if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    }
    ff.stdin.end(); await new Promise(r => ff.on('close', r)); await browser.close(); return out;
  }));
  const list = path.join(TMP, `_${tagId}.txt`); fs.writeFileSync(list, parts.map(p => `file '${p}'`).join('\n'));
  const out = process.env.RENDER_OUT ? path.resolve(process.env.RENDER_OUT) : path.join(ROOT, 'out', ep + '.mp4');
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', list, '-i', audio, '-c:v', 'libx264', '-preset', 'slow', '-crf', '19', '-pix_fmt', 'yuv420p', '-r', String(FPS), '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '44100', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', out]);
  parts.concat(list).forEach(f => fs.unlinkSync(f));
  console.log(ep, 'rendered', total, 'frames in', Math.round((Date.now() - t0) / 1000), 's ->', out);
}

if (require.main === module) main().catch(e => { console.error(e); process.exit(1); });
else module.exports = { open, shots, tile, lint, readTiming, ROOT, FPS };
