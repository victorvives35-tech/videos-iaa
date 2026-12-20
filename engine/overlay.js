// 2D layer drawn over the 3D picture: word-synced captions, stamps, the series
// title, emotes, transitions, the vote card and the end card. It is rebuilt
// from scratch on every frame (pure function of time) so frames can be
// rendered in any order / in parallel.
import * as THREE from 'three';
import { W, H, clamp, lerp, ease, seg, wobble } from './core.js';

const SPEAKER_COLORS = ['#ffcb3d', '#6fd3ff', '#ff8fd0', '#9dff8a'];
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const stroke = (px, color = '#000') => `-webkit-text-stroke:${px}px ${color};paint-order:stroke fill;`;

// Overlay looks. 'toon' = chunky sticker style (case #001); 'noir' = condensed poster type, flatter, darker.
const THEMES = {
  toon: { font: 'Luckiest', fs: 1, rot: 1, sw: 1, lh: 1.0, y: '#ffcb3d', red: '#e3262d', ink: '#1a1208', blue: '#2f7bf5' },
  noir: { font: 'Anton', fs: 1.06, rot: 0.3, sw: 0.35, lh: 1.2, y: '#f1c45a', red: '#c4262c', ink: '#0b0a0e', blue: '#2c5f93' },
};
export function makeUI(el, S) {
  const TH = THEMES[S.script.theme] || THEMES.toon;
  let html = [], emotes = [];
  const speakers = {}; // who -> color
  Object.keys(S.script.cast).forEach((who, i) => { speakers[who] = SPEAKER_COLORS[i % SPEAKER_COLORS.length]; });

  // captions: split each line into short chunks, map words to spoken timings
  const lines = Object.entries(S.manifest.lines).map(([id, l]) => {
    const spoken = l.words; const shown = (l.caption || spoken.map((w) => w.w).join(' ')).split(/\s+/);
    const words = shown.map((w, i) => {
      if (shown.length === spoken.length) return { w, s: spoken[i].s, e: spoken[i].e };
      const k0 = i / shown.length, k1 = (i + 1) / shown.length; return { w, s: k0 * l.duration, e: k1 * l.duration };
    });
    const chunks = []; let cur = [];
    for (const w of words) { cur.push(w); const len = cur.reduce((a, x) => a + x.w.length + 1, 0); if (/[.!?…,]$/.test(w.w) || cur.length >= 4 || len > 14) { chunks.push(cur); cur = []; } }
    if (cur.length) chunks.push(cur);
    // a 1-word tail joins the previous chunk when it fits
    for (let i = chunks.length - 1; i > 0; i--) if (chunks[i].length === 1 && chunks[i - 1].length <= 2 && !/[.!?…]$/.test(chunks[i - 1].at(-1).w)) { chunks[i - 1].push(...chunks[i]); chunks.splice(i, 1); }
    return { id, at: l.at, duration: l.duration, who: l.who, chunks };
  });

  const ui = {
    captionY: 0.665,
    begin() { html = []; emotes = []; ui.captionsOn = true; },
    add(h) { html.push(h); },

    // big rubber-stamp text that slams onto the screen
    stamp({ text, sub, at, hold = 1.6, y = 0.3, rot = -7, size = 128, color = TH.red, bg = 'transparent', out = 0.18 }) {
      const t = S.t - at; if (t < 0 || t > hold) return;
      const k = seg(t, 0, 0.13, ease.in); const sc = lerp(3.2, 1, k) * (1 + wobble(t, 0.13, 30, 9) * 0.08);
      const op = Math.min(clamp(t / 0.06), 1 - seg(t, hold - out, hold, ease.lin));
      html.push(`<div style="left:0;width:${W}px;top:${y * H}px;text-align:center;opacity:${op};transform:translateY(-50%) rotate(${rot}deg) scale(${sc});">
        <div style="display:inline-block;padding:18px 44px 6px;border:12px solid ${color};border-radius:26px;background:${bg};font:${(size) * TH.fs}px/${TH.lh} ${TH.font};color:${color};letter-spacing:3px;${stroke(18 * TH.sw, '#fff')}text-shadow:0 10px 0 rgba(0,0,0,.35);box-shadow:0 0 0 9px #fff, 0 16px 0 9px rgba(0,0,0,.3);background-clip:padding-box;">
        ${sub ? `<div style="font-size:${size * 0.5}px;line-height:1.25;letter-spacing:6px;-webkit-text-stroke-width:${10 * TH.sw}px;">${esc(sub)}</div>` : ''}${text.split('\n').map(esc).join('<br>')}</div></div>`);
      if (t < 0.4) S.shake(0.05 * (1 - t / 0.4) * (t > 0.11 ? 1 : 0), 30);
    },

    // series logo, used in the intro of every episode
    seriesTitle({ at, hold = 1.4, y = 0.2 }) {
      const t = S.t - at; if (t < 0 || t > hold) return;
      const op = 1 - seg(t, hold - 0.15, hold, ease.lin);
      const row = (txt, size, delay, color) => { const k = seg(t, delay, delay + 0.22, ease.outBack); return `<div style="font:${(size) * TH.fs}px/0.95 ${TH.font};color:${color};${stroke(20, TH.ink)}text-shadow:0 12px 0 ${TH.ink};transform:scale(${k}) rotate(${-4 * TH.rot}deg);opacity:${clamp(k * 3)};">${txt}</div>`; };
      html.push(`<div style="left:0;width:${W}px;top:${y * H}px;text-align:center;opacity:${op};transform:translateY(-50%);">${row('THE ABSURD', 132, 0, TH.y)}${row('CASES', 196, 0.1, '#fff')}</div>`);
    },

    // THE HOOK: a question slammed on screen in the very first frame
    hook({ text, at = 0, hold = 2.2, y = 0.2 }) {
      const t = S.t - at; if (t < 0 || t > hold) return;
      const k = lerp(1.25, 1, seg(t, 0, 0.12, ease.out)) * (1 + Math.sin(t * 9) * 0.012); const op = 1 - seg(t, hold - 0.12, hold, ease.lin);
      const rows = text.split('\n').map((r, i) => `<div style="display:inline-block;margin:5px 0;padding:14px 30px 2px;background:${i % 2 ? TH.red : TH.y};color:${i % 2 ? '#fff' : TH.ink};border:8px solid ${TH.ink};border-radius:18px;transform:rotate(${(i % 2 ? 2 : -2.5) * TH.rot}deg) translateX(${(1 - seg(t + 0.2, i * 0.07, i * 0.07 + 0.14, ease.outBack)) * (i % 2 ? 900 : -900)}px);box-shadow:0 10px 0 ${TH.ink};">${esc(r)}</div>`).join('<br>');
      html.push(`<div style="left:0;width:${W}px;top:${y * H}px;text-align:center;opacity:${op};transform:translateY(-50%) scale(${k});font:${92 * TH.fs}px/1 ${TH.font};">${rows}</div>`);
    },

    // number that ticks up (e.g. counting the rolls)
    counter({ at, dur = 1.2, from = 0, to, hold = 3, label = '', y = 0.2 }) {
      const t = S.t - at; if (t < 0 || t > hold) return;
      const n = Math.round(lerp(from, to, seg(t, 0, dur, ease.out))); const done = t >= dur; const k = seg(t, 0, 0.15, ease.outBack) * (1 + (done ? Math.max(0, wobble(t, dur, 26, 8)) * 0.25 : 0)) * (1 - seg(t, hold - 0.12, hold, ease.lin));
      html.push(`<div style="left:0;width:${W}px;top:${y * H}px;text-align:center;transform:translateY(-50%) scale(${k}) rotate(${-3 * TH.rot}deg);">
        <div style="font:${210 * TH.fs}px/0.95 ${TH.font};color:${done ? TH.red : '#fff'};${stroke(24, done ? '#fff' : TH.ink)}text-shadow:0 14px 0 ${TH.ink};">${n}</div>
        <div style="display:inline-block;padding:14px 30px 4px;background:${TH.ink};border-radius:16px;font:${62 * TH.fs}px/1 ${TH.font};color:${TH.y};">${esc(label)}</div></div>`);
    },

    // small persistent case tag (top-left corner)
    caseTag(text, from = 0, to = 1e9) {
      if (S.t < from || S.t > to) return; const k = seg(S.t, from, from + 0.3, ease.out);
      html.push(`<div style="left:${lerp(-500, 40, k)}px;top:140px;padding:12px 22px 6px;background:${TH.ink};border-radius:16px;border:5px solid ${TH.y};transform:rotate(${-3 * TH.rot}deg);text-align:center;">
        <div style="font:${30 * TH.fs}px/1 ${TH.font};color:#fff;letter-spacing:2px;">THE ABSURD CASES</div><div style="font:${46 * TH.fs}px/1.05 ${TH.font};color:${TH.y};letter-spacing:2px;">${esc(text)}</div></div>`);
    },

    // comic emote above a character: '!!', '?', 'anger', 'sweat'
    emote(char, kind, at, hold = 0.9, dx = 0.45, dy = 0.55) { const t = S.t - at; if (t >= 0 && t <= hold) emotes.push({ char, kind, t, hold, dx, dy }); },

    // toilet-paper-white swipe that hides a cut. Centre it on the cut time.
    wipe(at, dur = 0.36, dir = 1, color = '#fdfbf4') {
      const k = (S.t - (at - dur / 2)) / dur; if (k < 0 || k > 1) return;
      const x = lerp(-1.25, 1.25, k) * dir * W;
      html.push(`<div style="left:${x - W * 0.15}px;top:-100px;width:${W * 1.3}px;height:${H + 200}px;background:${color};transform:skewX(-9deg);box-shadow:0 0 60px rgba(0,0,0,.35);"></div>`);
    },
    // colour dip that peaks exactly on a cut (e.g. flying through a window)
    dip(at, dur = 0.5, color = '#ffb070') { const k = 1 - Math.abs(S.t - at) / (dur / 2); if (k <= 0) return; html.push(`<div style="left:0;top:0;width:${W}px;height:${H}px;background:${color};opacity:${k * k * (3 - 2 * k)};"></div>`); },
    flash(at, dur = 0.25, color = '#fff') { const k = (S.t - at) / dur; if (k < 0 || k > 1) return; html.push(`<div style="left:0;top:0;width:${W}px;height:${H}px;background:${color};opacity:${1 - k};"></div>`); },
    // black bars for "dramatic" moments
    bars(k) { if (k <= 0) return; const h = 170 * k; html.push(`<div style="left:0;top:0;width:${W}px;height:${h}px;background:#000"></div><div style="left:0;bottom:0;width:${W}px;height:${h}px;background:#000"></div>`); },

    // location / name card sliding in from the left
    card({ text, sub, at, hold = 1.6, y = 0.255, color = TH.y }) {
      const t = S.t - at; if (t < 0 || t > hold) return; const k = seg(t, 0, 0.22, ease.out) * (1 - seg(t, hold - 0.18, hold, ease.in));
      html.push(`<div style="left:${lerp(-700, 40, k)}px;top:${y * H}px;padding:12px 28px 6px 22px;background:${TH.ink};border-left:14px solid ${color};border-radius:6px 18px 18px 6px;box-shadow:0 8px 0 rgba(0,0,0,.35);">
        <div style="font:${64 * TH.fs}px/1 ${TH.font};color:#fff;white-space:nowrap;">${esc(text)}</div>${sub ? `<div style="font:900 30px/1.3 Mont;color:${color};letter-spacing:3px;white-space:nowrap;">${esc(sub)}</div>` : ''}</div>`);
    },

    // free label (e.g. "SUSPECT #1")
    label({ text, at, hold = 1.5, x = 0.5, y = 0.2, size = 70, color = '#fff', bg = TH.red, rot = -3 }) {
      const t = S.t - at; if (t < 0 || t > hold) return; const k = seg(t, 0, 0.18, ease.outBack) * (1 - seg(t, hold - 0.12, hold, ease.lin));
      html.push(`<div style="left:${x * W}px;top:${y * H}px;transform:translate(-50%,-50%) rotate(${rot}deg) scale(${k});padding:16px 32px 6px;background:${bg};border-radius:18px;border:6px solid #fff;font:${(size) * TH.fs}px/1 ${TH.font};color:${color};white-space:nowrap;box-shadow:0 10px 0 rgba(0,0,0,.35);">${esc(text)}</div>`);
    },

    // THE VOTE: end of part 1. Cards pop in when the character names each option.
    vote({ atA, atB, atCta, a, b, cta = 'COMMENT  A  OR  B', note = 'PART 2 = YOUR CHOICE', wiggleA = 1e9 }) {
      const T = S.t; if (T < atA) return;
      ui.captionY = 0.405;
      const dim = clamp((T - atA) * 4);
      html.push(`<div style="left:0;top:${H * 0.3}px;width:${W}px;height:${H * 0.7}px;background:linear-gradient(rgba(10,6,20,0),rgba(10,6,20,${0.7 * dim}) 30%);"></div>`);
      const card = (letter, text, at, color, yy, dir, wig) => {
        const t = T - at; if (t < 0) return ''; const k = seg(t, 0, 0.26, ease.outBack);
        const w = T > wig ? Math.sin((T - wig) * 30) * Math.exp(-(T - wig) * 4) * 5 : 0, big = T > wig ? 1 + Math.exp(-(T - wig) * 3) * 0.08 : 1;
        return `<div style="left:${lerp(dir * 1200, 0, k) + 80}px;top:${yy * H}px;width:${W - 160}px;height:220px;transform:scale(${big}) rotate(${dir * -1.5 * TH.rot + w}deg);background:#fff;border-radius:42px;border:10px solid ${TH.ink};box-shadow:0 16px 0 ${TH.ink};display:flex;align-items:center;">
          <div style="flex:0 0 190px;height:100%;background:${color};border-radius:30px 0 0 30px;border-right:10px solid ${TH.ink};display:flex;align-items:center;justify-content:center;font:${170 * TH.fs}px/1 ${TH.font};color:#fff;${stroke(16, TH.ink)}padding-top:20px;box-sizing:border-box;">${letter}</div>
          <div style="flex:1;text-align:center;font:${76 * TH.fs}px/0.98 ${TH.font};color:${TH.ink};padding:14px 14px 0;">${text.split('\n').map(esc).join('<br>')}</div></div>`;
      };
      html.push(card('A', a, atA, TH.red, 0.455, -1, wiggleA));
      html.push(card('B', b, atB, TH.blue, 0.59, 1, 1e9));
      const tc = T - atCta; if (tc >= 0) { const c = seg(tc, 0, 0.25, ease.outBack); const bob = Math.sin(tc * 7) * 9;
        html.push(`<div style="left:0;width:${W}px;top:${0.735 * H}px;text-align:center;transform:scale(${c});"><div style="display:inline-block;padding:20px 44px 8px;background:${TH.y};border:9px solid ${TH.ink};border-radius:30px;font:${74 * TH.fs}px/1 ${TH.font};color:${TH.ink};box-shadow:0 12px 0 ${TH.ink};">${esc(cta)}</div>
        <div style="margin-top:${22 + bob}px;font:900 42px/1 Mont;color:#fff;letter-spacing:3px;${stroke(10)}">▼ ${esc(note)} ▼</div></div>`); }
    },

    // "You voted" banner that opens part 2
    voted({ at, hold = 2.2, letter, text, color = TH.red, y = 0.2 }) {
      const t = S.t - at; if (t < 0 || t > hold) return; const k = seg(t, 0, 0.28, ease.outBack) * (1 - seg(t, hold - 0.15, hold, ease.lin));
      html.push(`<div style="left:0;width:${W}px;top:${y * H}px;text-align:center;transform:translateY(-50%) scale(${k}) rotate(${-3 * TH.rot}deg);">
        <div style="font:${74 * TH.fs}px/1 ${TH.font};color:#fff;${stroke(16, TH.ink)}">YOU VOTED</div>
        <div style="display:inline-flex;align-items:center;margin-top:8px;background:#fff;border:10px solid ${TH.ink};border-radius:36px;box-shadow:0 14px 0 ${TH.ink};overflow:hidden;">
          <div style="background:${color};font:${130 * TH.fs}px/1 ${TH.font};color:#fff;${stroke(14, TH.ink)}padding:26px 40px 4px;border-right:10px solid ${TH.ink};">${letter}</div>
          <div style="font:${84 * TH.fs}px/1 ${TH.font};color:${TH.ink};padding:22px 44px 0;">${esc(text)}</div></div></div>`);
    },

    endCard({ at, text = 'NEW CASE\nEVERY DAY', sub = 'FOLLOW DETECTIVE RIX', y = 0.2 }) {
      const t = S.t - at; if (t < 0) return; const k = seg(t, 0, 0.3, ease.outBack);
      html.push(`<div style="left:0;width:${W}px;top:${y * H}px;text-align:center;transform:translateY(-50%) scale(${k}) rotate(${-3 * TH.rot}deg);">
        <div style="font:${120 * TH.fs}px/0.98 ${TH.font};color:${TH.y};${stroke(20, TH.ink)}text-shadow:0 12px 0 ${TH.ink};">${text.split('\n').map(esc).join('<br>')}</div>
        <div style="display:inline-block;margin-top:26px;padding:16px 36px 6px;background:${TH.red};border:8px solid #fff;border-radius:22px;font:${54 * TH.fs}px/1 ${TH.font};color:#fff;">${esc(sub)}</div></div>`);
    },

    end() {
      // emotes (need final camera + character transforms)
      S.camera.updateMatrixWorld(); S.scene.updateMatrixWorld();
      for (const e of emotes) {
        const v = e.char.headPos(e.dy).project(S.camera); if (v.z > 1) continue;
        const x = (v.x * 0.5 + 0.5) * W + e.dx * 260, y = (-v.y * 0.5 + 0.5) * H;
        const k = seg(e.t, 0, 0.16, ease.outBack) * (1 - seg(e.t, e.hold - 0.1, e.hold, ease.lin)); const wig = Math.sin(e.t * 26) * 5;
        if (e.kind === 'anger') html.push(`<svg style="left:${x - 80}px;top:${y - 80}px;transform:scale(${k}) rotate(${wig}deg);" width="160" height="160" viewBox="-50 -50 100 100"><g fill="none" stroke="#fff" stroke-width="22" stroke-linecap="round"><path d="M-36-14Q-14-14-14-36M36-14Q14-14 14-36M-36 14Q-14 14-14 36M36 14Q14 14 14 36"/></g><g fill="none" stroke="${TH.red}" stroke-width="11" stroke-linecap="round"><path d="M-36-14Q-14-14-14-36M36-14Q14-14 14-36M-36 14Q-14 14-14 36M36 14Q14 14 14 36"/></g></svg>`);
        else html.push(`<div style="left:${x}px;top:${y}px;transform:translate(-50%,-50%) scale(${k}) rotate(${12 + wig}deg);font:${170 * TH.fs}px/1 ${TH.font};color:${e.kind === '?' ? '#6fd3ff' : TH.y};${stroke(20, TH.ink)}">${e.kind}</div>`);
      }
      // captions
      if (ui.captionsOn) for (const l of lines) {
        const lt = S.t - l.at; if (lt < -0.03 || lt > l.duration + 0.3) continue;
        if (lines.some((o) => o !== l && o.at > l.at && S.t >= o.at - 0.03)) continue;   // a newer line took over
        let ci = l.chunks.findIndex((ch, i) => lt < (l.chunks[i + 1] ? l.chunks[i + 1][0].s : 1e9));
        const ch = l.chunks[Math.max(0, ci)]; const ct = lt - ch[0].s;
        const pop = lerp(0.82, 1, seg(ct, 0, 0.1, ease.outBack));
        const chars = ch.reduce((n, w) => n + w.w.length + 1, 0), size = Math.round(Math.min(86, 86 * 15 / Math.max(15, chars)));
        const spans = ch.map((w) => { const on = lt >= w.s - 0.02 && lt < w.e + 0.05; return `<span style="display:inline-block;margin:0 ${size * 0.14}px;color:${on ? speakers[l.who] : '#fff'};transform:translateY(${on ? -7 : 0}px);">${esc(w.w.toUpperCase())}</span>`; }).join('');
        html.push(`<div style="left:30px;width:${W - 60}px;top:${ui.captionY * H}px;text-align:center;white-space:nowrap;transform:translateY(-50%) scale(${pop});font:900 ${size}px/1.12 Mont;${stroke(22)}text-shadow:0 9px 0 rgba(0,0,0,.55);">${spans}</div>`);
      }
      el.innerHTML = html.join('');
      ui.captionY = 0.665;
    },
  };
  return ui;
}
