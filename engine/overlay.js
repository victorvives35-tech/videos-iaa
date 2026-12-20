// 2D layer drawn over the 3D picture: word-synced captions, stamps, the series
// title, emotes, transitions, the vote card and the end card. It is rebuilt
// from scratch on every frame (pure function of time) so frames can be
// rendered in any order / in parallel.
import * as THREE from 'three';
import { W, H, clamp, lerp, ease, seg, wobble } from './core.js';

const SPEAKER_COLORS = ['#ffcb3d', '#6fd3ff', '#ff8fd0', '#9dff8a'];
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const stroke = (px, color = '#000') => `-webkit-text-stroke:${px}px ${color};paint-order:stroke fill;`;

export function makeUI(el, S) {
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
    for (const w of words) { cur.push(w); const len = cur.reduce((a, x) => a + x.w.length + 1, 0); if (/[.!?…,]$/.test(w.w) || cur.length >= 3 || len > 15) { chunks.push(cur); cur = []; } }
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
    stamp({ text, sub, at, hold = 1.6, y = 0.3, rot = -7, size = 128, color = '#e3262d', bg = 'transparent', out = 0.18 }) {
      const t = S.t - at; if (t < 0 || t > hold) return;
      const k = seg(t, 0, 0.13, ease.in); const sc = lerp(3.2, 1, k) * (1 + wobble(t, 0.13, 30, 9) * 0.08);
      const op = Math.min(clamp(t / 0.06), 1 - seg(t, hold - out, hold, ease.lin));
      html.push(`<div style="left:0;width:${W}px;top:${y * H}px;text-align:center;opacity:${op};transform:translateY(-50%) rotate(${rot}deg) scale(${sc});">
        <div style="display:inline-block;padding:18px 44px 6px;border:12px solid ${color};border-radius:26px;background:${bg};font:${size}px/1.0 Luckiest;color:${color};letter-spacing:3px;${stroke(18, '#fff')}text-shadow:0 10px 0 rgba(0,0,0,.35);box-shadow:0 0 0 9px #fff, 0 16px 0 9px rgba(0,0,0,.3);background-clip:padding-box;">
        ${sub ? `<div style="font-size:${size * 0.5}px;line-height:1.25;letter-spacing:6px;-webkit-text-stroke-width:10px;">${esc(sub)}</div>` : ''}${text.split('\n').map(esc).join('<br>')}</div></div>`);
      if (t < 0.4) S.shake(0.05 * (1 - t / 0.4) * (t > 0.11 ? 1 : 0), 30);
    },

    // series logo, used in the intro of every episode
    seriesTitle({ at, hold = 1.4, y = 0.2 }) {
      const t = S.t - at; if (t < 0 || t > hold) return;
      const op = 1 - seg(t, hold - 0.15, hold, ease.lin);
      const row = (txt, size, delay, color) => { const k = seg(t, delay, delay + 0.22, ease.outBack); return `<div style="font:${size}px/0.95 Luckiest;color:${color};${stroke(20, '#1a1208')}text-shadow:0 12px 0 #1a1208;transform:scale(${k}) rotate(-4deg);opacity:${clamp(k * 3)};">${txt}</div>`; };
      html.push(`<div style="left:0;width:${W}px;top:${y * H}px;text-align:center;opacity:${op};transform:translateY(-50%);">${row('THE ABSURD', 132, 0, '#ffcb3d')}${row('CASES', 196, 0.1, '#fff')}</div>`);
    },

    // THE HOOK: a question slammed on screen in the very first frame
    hook({ text, at = 0, hold = 2.2, y = 0.2 }) {
      const t = S.t - at; if (t < 0 || t > hold) return;
      const k = lerp(1.25, 1, seg(t, 0, 0.12, ease.out)) * (1 + Math.sin(t * 9) * 0.012); const op = 1 - seg(t, hold - 0.12, hold, ease.lin);
      const rows = text.split('\n').map((r, i) => `<div style="display:inline-block;margin:5px 0;padding:14px 30px 2px;background:${i % 2 ? '#e3262d' : '#ffcb3d'};color:${i % 2 ? '#fff' : '#1a1208'};border:8px solid #1a1208;border-radius:18px;transform:rotate(${i % 2 ? 2 : -2.5}deg) translateX(${(1 - seg(t + 0.2, i * 0.07, i * 0.07 + 0.14, ease.outBack)) * (i % 2 ? 900 : -900)}px);box-shadow:0 10px 0 #1a1208;">${esc(r)}</div>`).join('<br>');
      html.push(`<div style="left:0;width:${W}px;top:${y * H}px;text-align:center;opacity:${op};transform:translateY(-50%) scale(${k});font:92px/1 Luckiest;">${rows}</div>`);
    },

    // number that ticks up (e.g. counting the rolls)
    counter({ at, dur = 1.2, from = 0, to, hold = 3, label = '', y = 0.2 }) {
      const t = S.t - at; if (t < 0 || t > hold) return;
      const n = Math.round(lerp(from, to, seg(t, 0, dur, ease.out))); const done = t >= dur; const k = seg(t, 0, 0.15, ease.outBack) * (1 + (done ? Math.max(0, wobble(t, dur, 26, 8)) * 0.25 : 0)) * (1 - seg(t, hold - 0.12, hold, ease.lin));
      html.push(`<div style="left:0;width:${W}px;top:${y * H}px;text-align:center;transform:translateY(-50%) scale(${k}) rotate(-3deg);">
        <div style="font:210px/0.95 Luckiest;color:${done ? '#e3262d' : '#fff'};${stroke(24, done ? '#fff' : '#1a1208')}text-shadow:0 14px 0 #1a1208;">${n}</div>
        <div style="display:inline-block;padding:14px 30px 4px;background:#1a1208;border-radius:16px;font:62px/1 Luckiest;color:#ffcb3d;">${esc(label)}</div></div>`);
    },

    // small persistent case tag (top-left corner)
    caseTag(text, from = 0, to = 1e9) {
      if (S.t < from || S.t > to) return; const k = seg(S.t, from, from + 0.3, ease.out);
      html.push(`<div style="left:${lerp(-500, 40, k)}px;top:140px;padding:12px 22px 6px;background:#1a1208;border-radius:16px;border:5px solid #ffcb3d;transform:rotate(-3deg);text-align:center;">
        <div style="font:30px/1 Luckiest;color:#fff;letter-spacing:2px;">THE ABSURD CASES</div><div style="font:46px/1.05 Luckiest;color:#ffcb3d;letter-spacing:2px;">${esc(text)}</div></div>`);
    },

    // comic emote above a character: '!!', '?', 'anger', 'sweat'
    emote(char, kind, at, hold = 0.9, dx = 0.45, dy = 0.55) { const t = S.t - at; if (t >= 0 && t <= hold) emotes.push({ char, kind, t, hold, dx, dy }); },

    // toilet-paper-white swipe that hides a cut. Centre it on the cut time.
    wipe(at, dur = 0.36, dir = 1, color = '#fdfbf4') {
      const k = (S.t - (at - dur / 2)) / dur; if (k < 0 || k > 1) return;
      const x = lerp(-1.25, 1.25, k) * dir * W;
      html.push(`<div style="left:${x - W * 0.15}px;top:-100px;width:${W * 1.3}px;height:${H + 200}px;background:${color};transform:skewX(-9deg);box-shadow:0 0 60px rgba(0,0,0,.35);"></div>`);
    },
    flash(at, dur = 0.25, color = '#fff') { const k = (S.t - at) / dur; if (k < 0 || k > 1) return; html.push(`<div style="left:0;top:0;width:${W}px;height:${H}px;background:${color};opacity:${1 - k};"></div>`); },
    // black bars for "dramatic" moments
    bars(k) { if (k <= 0) return; const h = 170 * k; html.push(`<div style="left:0;top:0;width:${W}px;height:${h}px;background:#000"></div><div style="left:0;bottom:0;width:${W}px;height:${h}px;background:#000"></div>`); },

    // free label (e.g. "SUSPECT #1")
    label({ text, at, hold = 1.5, x = 0.5, y = 0.2, size = 70, color = '#fff', bg = '#e3262d', rot = -3 }) {
      const t = S.t - at; if (t < 0 || t > hold) return; const k = seg(t, 0, 0.18, ease.outBack) * (1 - seg(t, hold - 0.12, hold, ease.lin));
      html.push(`<div style="left:${x * W}px;top:${y * H}px;transform:translate(-50%,-50%) rotate(${rot}deg) scale(${k});padding:16px 32px 6px;background:${bg};border-radius:18px;border:6px solid #fff;font:${size}px/1 Luckiest;color:${color};white-space:nowrap;box-shadow:0 10px 0 rgba(0,0,0,.35);">${esc(text)}</div>`);
    },

    // THE VOTE: end of part 1. Two options, viewers comment A or B.
    vote({ at, question = 'WHAT SHOULD RIX DO?', a, b, cta = 'COMMENT  A  OR  B', note = 'PART 2 = YOUR CHOICE' }) {
      const t = S.t - at; if (t < 0) return;
      ui.captionY = 0.19;
      html.push(`<div style="left:0;top:0;width:${W}px;height:${H}px;background:linear-gradient(rgba(10,6,20,${0.25 * clamp(t * 4)}),rgba(10,6,20,${0.72 * clamp(t * 4)}));"></div>`);
      const q = seg(t, 0.05, 0.3, ease.outBack);
      html.push(`<div style="left:0;width:${W}px;top:${0.335 * H}px;text-align:center;transform:translateY(-50%) scale(${q}) rotate(-3deg);font:104px/1 Luckiest;color:#ffcb3d;${stroke(20, '#1a1208')}text-shadow:0 12px 0 #1a1208;">${esc(question)}</div>`);
      const card = (letter, text, delay, color, yy, dir) => {
        const k = seg(t, delay, delay + 0.3, ease.outBack); const pulse = 1 + Math.max(0, Math.sin((t - delay) * 5 - (letter === 'B' ? 1.6 : 0))) * 0.035 * clamp(t - delay - 0.3, 0, 1);
        return `<div style="left:${lerp(dir * 1200, 0, k) + 70}px;top:${yy * H}px;width:${W - 140}px;height:250px;transform:scale(${pulse}) rotate(${dir * -1.5}deg);background:#fff;border-radius:44px;border:10px solid #1a1208;box-shadow:0 16px 0 #1a1208;display:flex;align-items:center;">
          <div style="flex:0 0 210px;height:100%;background:${color};border-radius:32px 0 0 32px;border-right:10px solid #1a1208;display:flex;align-items:center;justify-content:center;font:190px/1 Luckiest;color:#fff;${stroke(16, '#1a1208')}padding-top:22px;box-sizing:border-box;">${letter}</div>
          <div style="flex:1;text-align:center;font:82px/0.98 Luckiest;color:#1a1208;padding:16px 16px 0;">${text.split('\n').map(esc).join('<br>')}</div></div>`;
      };
      html.push(card('A', a, 0.35, '#e3262d', 0.42, -1));
      html.push(card('B', b, 0.55, '#2f7bf5', 0.575, 1));
      const c = seg(t, 0.9, 1.15, ease.outBack); const bob = Math.sin(t * 7) * 10;
      html.push(`<div style="left:0;width:${W}px;top:${0.745 * H}px;text-align:center;transform:scale(${c});"><div style="display:inline-block;padding:22px 46px 10px;background:#ffcb3d;border:9px solid #1a1208;border-radius:30px;font:76px/1 Luckiest;color:#1a1208;box-shadow:0 12px 0 #1a1208;">${esc(cta)}</div>
        <div style="margin-top:${26 + bob}px;font:900 46px/1 Mont;color:#fff;letter-spacing:3px;${stroke(10)}">▼ ${esc(note)} ▼</div></div>`);
    },

    // "You voted" banner that opens part 2
    voted({ at, hold = 2.2, letter, text, color = '#e3262d', y = 0.2 }) {
      const t = S.t - at; if (t < 0 || t > hold) return; const k = seg(t, 0, 0.28, ease.outBack) * (1 - seg(t, hold - 0.15, hold, ease.lin));
      html.push(`<div style="left:0;width:${W}px;top:${y * H}px;text-align:center;transform:translateY(-50%) scale(${k}) rotate(-3deg);">
        <div style="font:74px/1 Luckiest;color:#fff;${stroke(16, '#1a1208')}">YOU VOTED</div>
        <div style="display:inline-flex;align-items:center;margin-top:8px;background:#fff;border:10px solid #1a1208;border-radius:36px;box-shadow:0 14px 0 #1a1208;overflow:hidden;">
          <div style="background:${color};font:130px/1 Luckiest;color:#fff;${stroke(14, '#1a1208')}padding:26px 40px 4px;border-right:10px solid #1a1208;">${letter}</div>
          <div style="font:84px/1 Luckiest;color:#1a1208;padding:22px 44px 0;">${esc(text)}</div></div></div>`);
    },

    endCard({ at, text = 'NEW CASE\nEVERY DAY', sub = 'FOLLOW DETECTIVE RIX' }) {
      const t = S.t - at; if (t < 0) return; const k = seg(t, 0, 0.3, ease.outBack);
      html.push(`<div style="left:0;width:${W}px;top:${0.2 * H}px;text-align:center;transform:translateY(-50%) scale(${k}) rotate(-3deg);">
        <div style="font:120px/0.98 Luckiest;color:#ffcb3d;${stroke(20, '#1a1208')}text-shadow:0 12px 0 #1a1208;">${text.split('\n').map(esc).join('<br>')}</div>
        <div style="display:inline-block;margin-top:26px;padding:16px 36px 6px;background:#e3262d;border:8px solid #fff;border-radius:22px;font:54px/1 Luckiest;color:#fff;">${esc(sub)}</div></div>`);
    },

    end() {
      // emotes (need final camera + character transforms)
      S.camera.updateMatrixWorld(); S.scene.updateMatrixWorld();
      for (const e of emotes) {
        const v = e.char.headPos(e.dy).project(S.camera); if (v.z > 1) continue;
        const x = (v.x * 0.5 + 0.5) * W + e.dx * 260, y = (-v.y * 0.5 + 0.5) * H;
        const k = seg(e.t, 0, 0.16, ease.outBack) * (1 - seg(e.t, e.hold - 0.1, e.hold, ease.lin)); const wig = Math.sin(e.t * 26) * 5;
        if (e.kind === 'anger') html.push(`<svg style="left:${x - 80}px;top:${y - 80}px;transform:scale(${k}) rotate(${wig}deg);" width="160" height="160" viewBox="-50 -50 100 100"><g fill="none" stroke="#fff" stroke-width="22" stroke-linecap="round"><path d="M-36-14Q-14-14-14-36M36-14Q14-14 14-36M-36 14Q-14 14-14 36M36 14Q14 14 14 36"/></g><g fill="none" stroke="#e3262d" stroke-width="11" stroke-linecap="round"><path d="M-36-14Q-14-14-14-36M36-14Q14-14 14-36M-36 14Q-14 14-14 36M36 14Q14 14 14 36"/></g></svg>`);
        else html.push(`<div style="left:${x}px;top:${y}px;transform:translate(-50%,-50%) scale(${k}) rotate(${12 + wig}deg);font:170px/1 Luckiest;color:${e.kind === '?' ? '#6fd3ff' : '#ffcb3d'};${stroke(20, '#1a1208')}">${e.kind}</div>`);
      }
      // captions
      if (ui.captionsOn) for (const l of lines) {
        const lt = S.t - l.at; if (lt < -0.03 || lt > l.duration + 0.3) continue;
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
