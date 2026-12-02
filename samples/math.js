// "¿Puedes pasar este QUIZ DE MATEMÁTICAS?" — de fácil a imposible, 3 opciones (A/B/C).
// Fácil: sumas/restas · Medio: × y ÷ · Difícil: acertijos de emojis · Imposible: prioridad, potencias, %, raíces, series.
import { mulberry, clamp, lerp, easeOut, easeInOut, easeBack, rrect, text } from './lib.js';

export const TIERS = {
  'FÁCIL': { col: '#22c55e', time: 6, how: 'Sumas y restas' },
  'MEDIO': { col: '#f59e0b', time: 7, how: 'Multiplica y divide' },
  'DIFÍCIL': { col: '#ef4444', time: 10, how: 'Acertijos de emojis' },
  'IMPOSIBLE': { col: '#a855f7', time: 10, how: 'Solo para genios' },
};

// ---------------------------------------------------------------- generadores
function options(rnd, ans, traps) {
  const set = new Set([ans]);
  for (const t of traps) if (set.size < 3 && Number.isFinite(t) && t !== ans && t >= 0) set.add(t);
  let k = 1; while (set.size < 3) { const c = ans + (rnd() < 0.5 ? -1 : 1) * (k++ * (ans > 30 ? 10 : 2)); if (c >= 0) set.add(c); }
  const opts = [...set].sort(() => rnd() - 0.5);
  return { opts, correct: opts.indexOf(ans) };
}
const R = (rnd, a, b) => a + Math.floor(rnd() * (b - a + 1));
const EMOJIS = [['🍎', '🍌', '🍇'], ['🐶', '🐱', '🐭'], ['⚽', '🏀', '🎾'], ['🍕', '🍔', '🌭'], ['⭐', '🌙', '☀️'], ['🚗', '🚲', '✈️'], ['🍩', '🍪', '🧁'], ['🦁', '🐯', '🐻'], ['🎁', '🎄', '🎅'], ['💎', '👑', '💰']];

const GEN = {
  'FÁCIL'(rnd) {
    const k = R(rnd, 0, 2);
    if (k === 0) { const a = R(rnd, 12, 68), b = R(rnd, 7, 39); return { q: `${a} + ${b}`, ans: a + b, traps: [a + b + 10, a + b - 1, a + b + 1], why: '' }; }
    if (k === 1) { const a = R(rnd, 40, 95), b = R(rnd, 8, 35); return { q: `${a} − ${b}`, ans: a - b, traps: [a - b - 10, a - b + 1, a + b], why: '' }; }
    const a = R(rnd, 10, 40), b = R(rnd, 5, 20), c = R(rnd, 3, 15); return { q: `${a} + ${b} − ${c}`, ans: a + b - c, traps: [a + b + c, a - b + c, a + b - c + 2], why: '' };
  },
  'MEDIO'(rnd) {
    const k = R(rnd, 0, 2);
    if (k === 0) { const a = R(rnd, 6, 14), b = R(rnd, 4, 12); return { q: `${a} × ${b}`, ans: a * b, traps: [a * b + a, a * b - b, a * (b + 1) + 2], why: '' }; }
    if (k === 1) { const b = R(rnd, 3, 12), q = R(rnd, 4, 15); return { q: `${b * q} ÷ ${b}`, ans: q, traps: [q + 1, q - 2, b], why: '' }; }
    const a = R(rnd, 3, 9), b = R(rnd, 4, 9), c = R(rnd, 5, 20); return { q: `${a} × ${b} + ${c}`, ans: a * b + c, traps: [a * (b + c), a * b + c + 10, a * b - c], why: `${a}×${b}=${a * b} → ${a * b}+${c}` };
  },
  'DIFÍCIL'(rnd) {
    const [A, B, C] = EMOJIS[Math.floor(rnd() * EMOJIS.length)];
    const a = R(rnd, 2, 10), b = R(rnd, 1, 8), c = R(rnd, 1, 6);
    const k = R(rnd, 0, 1);
    const lines = [[[A, A, A], '+', 3 * a], [[A, B, B], '+', a + 2 * b], [[B, C, C], '+', b + 2 * c]];
    if (k === 0) { const ans = a + b * c; return { emoji: { lines, ask: [A, '+', B, '×', C] }, ans, traps: [(a + b) * c, a + b + c, a * b + c], why: `${A}=${a} ${B}=${b} ${C}=${c} → ${a}+${b}×${c}=${ans}` }; }
    const ans = a * b - c; return { emoji: { lines, ask: [A, '×', B, '−', C] }, ans, traps: [a * (b - c), a + b - c, a * b + c], why: `${A}=${a} ${B}=${b} ${C}=${c} → ${a}×${b}−${c}=${ans}` };
  },
  'IMPOSIBLE'(rnd) {
    const k = R(rnd, 0, 5);
    if (k === 0) { const a = R(rnd, 4, 12), b = 2, c = R(rnd, 2, 4), d = R(rnd, 1, 4); const ans = (a / b) * (c + d); if (a % 2) return GEN['IMPOSIBLE'](rnd);
      return { q: `${a} ÷ ${b}(${c} + ${d})`, ans, traps: [a / (b * (c + d)), a / b + c + d, ans + 2], why: `${a}÷${b}=${a / b} → ${a / b}×${c + d}=${ans}` }; }
    if (k === 1) { const a = R(rnd, 2, 9), b = R(rnd, 3, 9), c = R(rnd, 2, 8), d = R(rnd, 1, 9); const ans = a + b * c - d;
      return { q: `${a} + ${b} × ${c} − ${d}`, ans, traps: [(a + b) * c - d, a + b * (c - d), ans + 10], why: `${b}×${c}=${b * c} → ${a}+${b * c}−${d}=${ans}` }; }
    if (k === 2) { const a = R(rnd, 3, 9), b = R(rnd, 2, 8); const ans = a * a + b * b;
      return { q: `${a}² + ${b}²`, ans, traps: [(a + b) * (a + b), 2 * a + 2 * b, ans - 1], why: `${a * a} + ${b * b} = ${ans}` }; }
    if (k === 3) { const p = [10, 20, 25, 50, 75][R(rnd, 0, 4)], y = [40, 60, 80, 120, 200, 360][R(rnd, 0, 5)]; const ans = p * y / 100;
      return { q: `${p}% de ${y}`, ans, traps: [ans * 2, y - p, ans + 5], why: `${y} × ${p}/100 = ${ans}` }; }
    if (k === 4) { const r = R(rnd, 4, 12), m = R(rnd, 3, 9); const ans = r + m * 2;
      return { q: `√${r * r} + ${m} × 2`, ans, traps: [(r + m) * 2, r * r + m * 2, ans + 1], why: `√${r * r}=${r} → ${r}+${m * 2}=${ans}` }; }
    const s = R(rnd, 1, 4), seq = [0, 1, 2, 3, 4].map(n => (n + s) * (n + s + 1)), ans = (5 + s) * (6 + s);
    return { q: `${seq.slice(0, 4).join(', ')}, ${seq[4]}, ?`, ans, traps: [seq[4] + (seq[4] - seq[3]), ans + 2, seq[4] * 2], why: `+${seq[1] - seq[0]}, +${seq[2] - seq[1]}, +${seq[3] - seq[2]}… → ${ans}`, small: true };
  },
};

// ---------------------------------------------------------------- plan
export function buildPlan({ perTier, intro = 3.4, reveal = 3.0, gap = 0.5, tierCard = 2.4, outro = 5, timeScale = 1, seed = 1 }) {
  const rnd = mulberry(seed);
  const segs = [{ type: 'intro', t0: 0, t1: intro }]; let t = intro, n = 0;
  for (const tier of Object.keys(TIERS)) {
    const k = perTier[tier] || 0; if (!k) continue;
    if (tierCard > 0) { segs.push({ type: 'tier', tier, t0: t, t1: t + tierCard }); t += tierCard; }
    const seen = new Set();
    for (let i = 0; i < k; i++) {
      let Q; do { Q = GEN[tier](rnd); } while (seen.has(Q.q || JSON.stringify(Q.emoji)) && seen.size < 200);
      seen.add(Q.q || JSON.stringify(Q.emoji));
      Q.ans = Math.round(Q.ans * 100) / 100;
      const { opts, correct } = options(rnd, Q.ans, Q.traps.map(v => Math.round(v * 100) / 100));
      n++; const time = TIERS[tier].time * timeScale;
      segs.push({ type: 'q', tier, ...Q, opts, correct, n, t0: t, tq: t + 0.4, tr: t + 0.4 + time, t1: t + 0.4 + time + reveal, time });
      t += 0.4 + time + reveal + gap;
    }
  }
  segs.push({ type: 'outro', t0: t, t1: t + outro }); t += outro;
  return { segs, dur: t, count: n };
}

const ecache = new Map();
function emojiImg(ch, px = 160) {
  if (ecache.has(ch)) return ecache.get(ch);
  const c = document.createElement('canvas'); c.width = c.height = px; const g = c.getContext('2d');
  g.font = `${Math.round(px * 0.8)}px "Noto Color Emoji"`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(ch, px / 2, px * 0.54);
  ecache.set(ch, c); return c;
}

export function createRenderer(W, H, opts) {
  const V = H > W, plan = buildPlan(opts), rnd = mulberry(4);
  const glyphs = Array.from({ length: 26 }, () => ({ x: rnd() * W, y: rnd() * H, s: 0.2 + rnd() * 0.5, a: rnd() * 6, ch: ['+', '−', '×', '÷', '=', '%', '√', 'π', '2', '7', '9'][Math.floor(rnd() * 11)], sz: 50 + rnd() * 90 }));

  function background(g, t) {
    const bg = g.createLinearGradient(0, 0, W, H); bg.addColorStop(0, '#0f766e'); bg.addColorStop(0.5, '#1d4ed8'); bg.addColorStop(1, '#4c1d95');
    g.fillStyle = bg; g.fillRect(0, 0, W, H);
    // cuadrícula de cuaderno
    g.strokeStyle = 'rgba(255,255,255,0.05)'; g.lineWidth = 2;
    for (let x = (t * 10) % 60; x < W; x += 60) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); }
    for (let y = (t * 10) % 60; y < H; y += 60) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
    for (const s of glyphs) {
      const y = ((s.y - t * 35 * s.s) % (H + 200) + H + 200) % (H + 200) - 100;
      g.save(); g.translate(s.x + Math.sin(t * s.s + s.a) * 25, y); g.rotate(Math.sin(t * s.s + s.a) * 0.3);
      text(g, s.ch, 0, 0, { size: s.sz, weight: 900, color: 'rgba(255,255,255,0.09)' }); g.restore();
    }
    const vg = g.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, H); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.35)'); g.fillStyle = vg; g.fillRect(0, 0, W, H);
  }
  function title(g) {
    if (V) { text(g, 'QUIZ DE', W / 2, 150, { size: 80, weight: 900, stroke: 16 }); text(g, 'MATEMÁTICAS', W / 2, 250, { size: 104, weight: 900, stroke: 18, color: '#facc15' }); return; }
    g.font = '900 72px Inter'; const w1 = g.measureText('QUIZ DE ').width;
    text(g, 'QUIZ DE ', 60, 92, { size: 72, weight: 900, stroke: 16, align: 'left' });
    text(g, 'MATEMÁTICAS', 60 + w1, 92, { size: 72, weight: 900, stroke: 16, align: 'left', color: '#facc15' });
  }

  // fila de emojis con operadores: [[A,A,A],'+',30]  o  [A,'+',B,'×',C]
  function emojiRow(g, items, cx, y, size, result) {
    const toks = [];
    if (Array.isArray(items[0])) { items[0].forEach((e, i) => { if (i) toks.push(items[1]); toks.push(e); }); toks.push('='); toks.push(String(result)); }
    else { toks.push(...items, '=', '?'); }
    const w = toks.map(tk => [...tk].length === 1 && /[+−×÷=?]/.test(tk) ? size * 0.6 : /^\d+$/.test(tk) ? size * 0.5 * tk.length + 20 : size * 1.05);
    let x = cx - w.reduce((a, b) => a + b, 0) / 2;
    toks.forEach((tk, i) => {
      const cxk = x + w[i] / 2;
      if (/^[+−×÷=?]$/.test(tk) || /^\d+$/.test(tk)) text(g, tk, cxk, y + 4, { size: size * 0.75, weight: 900, color: tk === '?' ? '#ef4444' : '#1e1b4b', font: /^\d+$/.test(tk) ? 'Mono' : 'Inter' });
      else g.drawImage(emojiImg(tk), cxk - size / 2, y - size / 2, size, size);
      x += w[i];
    });
  }

  function question(g, Q, t) {
    const T = TIERS[Q.tier];
    const inA = easeBack((t - Q.t0) / 0.45), out = easeInOut((t - Q.t1) / 0.35);
    const rk = clamp((t - Q.tr) / 0.4, 0, 1);
    const cw = V ? 960 : 1180, ch = Q.emoji ? (V ? 760 : 560) : (V ? 420 : 330), cx = V ? W / 2 : W * 0.4, cy = V ? (Q.emoji ? 790 : 660) : (Q.emoji ? 470 : 400);
    g.save(); g.translate(cx - out * W, cy); g.scale(inA, inA);
    g.fillStyle = 'rgba(0,0,0,0.3)'; rrect(g, -cw / 2 + 12, -ch / 2 + 16, cw, ch, 50); g.fill();
    g.fillStyle = '#fbfaf7'; rrect(g, -cw / 2, -ch / 2, cw, ch, 50); g.fill(); g.lineWidth = 10; g.strokeStyle = '#fff'; g.stroke();
    if (Q.emoji) {
      const sz = V ? 104 : 86, gapY = V ? 150 : 112, y0 = -ch / 2 + (V ? 110 : 85);
      Q.emoji.lines.forEach((ln, i) => emojiRow(g, ln, 0, y0 + i * gapY, sz, ln[2]));
      g.strokeStyle = '#c7c2e0'; g.lineWidth = 4; g.beginPath(); g.moveTo(-cw / 2 + 60, y0 + 2.55 * gapY); g.lineTo(cw / 2 - 60, y0 + 2.55 * gapY); g.stroke();
      emojiRow(g, Q.emoji.ask, 0, y0 + 3.2 * gapY, sz * 1.1);
    } else {
      const str = rk > 0 ? `${Q.q.replace(', ?', '')}${Q.q.endsWith('?') ? ', ' : ' = '}${Q.ans}` : (Q.q.endsWith('?') ? Q.q : `${Q.q} = ?`);
      let size = V ? 104 : 128; g.font = `900 ${size}px Mono`;
      const wmax = cw - 110, wt = g.measureText(str).width; if (wt > wmax) size = Math.floor(size * wmax / wt);
      text(g, str, 0, 8, { size, weight: 900, color: '#1e1b4b', font: 'Mono' });
    }
    g.restore();
    // opciones
    const oy0 = V ? cy + ch / 2 + 120 : cy + ch / 2 + 110;
    Q.opts.forEach((v, i) => {
      const a = easeBack((t - Q.t0 - 0.25 - i * 0.1) / 0.35); if (a <= 0) return;
      const ok = i === Q.correct, ow = V ? 940 : 360, oh = V ? 120 : 120;
      const ox = V ? W / 2 : cx - cw / 2 + ow / 2 + i * ((cw - ow) / 2), oy = V ? oy0 + i * 145 : oy0;
      g.save(); g.translate(ox - out * W, oy); g.scale(a, a);
      if (rk > 0 && !ok) g.globalAlpha = 1 - 0.5 * rk;
      const fill = rk > 0 ? (ok ? '#22c55e' : '#fecaca') : '#fbfaf7';
      g.fillStyle = 'rgba(0,0,0,0.3)'; rrect(g, -ow / 2 + 6, -oh / 2 + 10, ow, oh, 30); g.fill();
      g.fillStyle = fill; rrect(g, -ow / 2, -oh / 2, ow, oh, 30); g.fill(); g.lineWidth = 6; g.strokeStyle = '#1e1b4b'; g.stroke();
      g.fillStyle = ['#22d3ee', '#f472b6', '#facc15'][i]; g.beginPath(); g.arc(-ow / 2 + 64, 0, 38, 0, 7); g.fill(); g.lineWidth = 5; g.stroke();
      text(g, rk > 0 && ok ? '✓' : 'ABC'[i], -ow / 2 + 64, 3, { size: 44, weight: 900, color: '#1e1b4b' });
      text(g, String(v), 30, 4, { size: 66, weight: 900, color: rk > 0 && ok ? '#fff' : '#1e1b4b', font: 'Mono' });
      g.restore();
    });
    // explicación
    if (rk > 0 && Q.why) {
      const k = easeOut((t - Q.tr - 0.3) / 0.4);
      const wy = V ? oy0 + 3 * 145 + 20 : oy0 + 125;
      text(g, Q.why, (V ? W / 2 : cx) - out * W, wy, { size: V ? 44 : 44, weight: 900, color: '#fef08a', stroke: 10, alpha: k });
    }
    // HUD
    const rem = clamp(Q.tr - t, 0, Q.time), a = easeOut((t - Q.t0) / 0.3);
    g.save(); g.globalAlpha = a;
    if (V) {
      g.fillStyle = T.col; rrect(g, W / 2 - 250, 315, 240, 70, 35); g.fill(); text(g, Q.tier, W / 2 - 130, 351, { size: 36, weight: 900 });
      g.fillStyle = 'rgba(0,0,0,0.35)'; rrect(g, W / 2 + 10, 315, 240, 70, 35); g.fill(); text(g, `${Q.n}/${plan.count}`, W / 2 + 130, 351, { size: 36, weight: 900, font: 'Mono' });
    } else {
      g.fillStyle = T.col; rrect(g, W - 520, 50, 250, 76, 38); g.fill(); text(g, Q.tier, W - 395, 89, { size: 38, weight: 900 });
      g.fillStyle = 'rgba(0,0,0,0.35)'; rrect(g, W - 255, 50, 195, 76, 38); g.fill(); text(g, `${Q.n}/${plan.count}`, W - 157, 89, { size: 36, weight: 900, font: 'Mono' });
    }
    const tx = V ? W / 2 : W * 0.86, ty = V ? 1560 : 430, tr = V ? 130 : 150;
    const frac = rem / Q.time, col = frac > 0.5 ? '#22c55e' : frac > 0.25 ? '#facc15' : '#ef4444';
    g.fillStyle = 'rgba(0,0,0,0.35)'; g.beginPath(); g.arc(tx, ty, tr + 16, 0, 7); g.fill();
    g.lineWidth = V ? 18 : 24; g.strokeStyle = 'rgba(255,255,255,0.15)'; g.beginPath(); g.arc(tx, ty, tr - 8, 0, 7); g.stroke();
    g.strokeStyle = col; g.lineCap = 'round'; g.beginPath(); g.arc(tx, ty, tr - 8, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * frac); g.stroke();
    if (rem > 0) text(g, `${Math.ceil(rem)}`, tx, ty + 6, { size: V ? 130 : 150, weight: 900, font: 'Mono', color: rem <= 3 ? '#fca5a5' : '#fff' });
    else text(g, '✓', tx, ty + 6, { size: V ? 130 : 150, weight: 900, color: '#4ade80' });
    if (!V) text(g, T.how, tx, ty + tr + 70, { size: 36, weight: 900, color: '#e9d5ff', stroke: 8 });
    g.restore();
  }

  function frame(g, t, f, ev) {
    background(g, t);
    const seg = [...plan.segs].reverse().find(s => t >= s.t0) || plan.segs[0];
    const once = (tt, type, extra = {}) => { if (f === Math.round(tt * 30)) ev.push({ t: tt, type, ...extra }); };
    for (const s of plan.segs) {
      if (s.type === 'q') { once(s.t0, 'swoosh'); for (let k = 0; k < Math.ceil(s.time); k++) once(s.tq + k, 'tick', { hi: s.time - k <= 3 }); once(s.tr, 'ding'); }
      if (s.type === 'tier' || s.type === 'outro') once(s.t0 + 0.1, 'levelup');
    }
    if (seg.type === 'intro') {
      const k = easeBack(t / 0.5), out = clamp((t - seg.t1 + 0.4) / 0.4, 0, 1);
      g.save(); g.globalAlpha = 1 - out; g.translate(W / 2, H * (V ? 0.3 : 0.32)); g.scale(k, k);
      text(g, '¿PUEDES PASAR ESTE', 0, -110, { size: V ? 74 : 86, weight: 900, stroke: 16 });
      text(g, 'QUIZ DE', 0, 0, { size: V ? 110 : 120, weight: 900, stroke: 20 });
      text(g, 'MATEMÁTICAS?', 0, 125, { size: V ? 120 : 150, weight: 900, stroke: 22, color: '#facc15' });
      g.restore();
      const sample = ['7 + 8', '9 × 6', '🍎 + 🍌', '8 ÷ 2(2+2)'];
      sample.forEach((s, i) => { const a = easeBack((t - 0.5 - i * 0.12) / 0.3); if (a <= 0) return;
        const x = V ? W / 2 + (i % 2 - 0.5) * 460 : W / 2 + (i - 1.5) * 420, y = V ? H * 0.58 + Math.floor(i / 2) * 170 : H * 0.7;
        g.save(); g.globalAlpha = 1 - out; g.translate(x, y + Math.sin(t * 3 + i) * 8); g.scale(a, a); g.rotate((i % 2 ? 1 : -1) * 0.05);
        g.fillStyle = '#fbfaf7'; rrect(g, -190, -60, 380, 120, 30); g.fill(); g.lineWidth = 6; g.strokeStyle = ['#22c55e', '#f59e0b', '#ef4444', '#a855f7'][i]; g.stroke();
        if (s.includes('🍎')) { g.drawImage(emojiImg('🍎'), -150, -40, 80, 80); text(g, '+', -40, 4, { size: 64, weight: 900, color: '#1e1b4b' }); g.drawImage(emojiImg('🍌'), 10, -40, 80, 80); text(g, '?', 130, 4, { size: 64, weight: 900, color: '#ef4444' }); }
        else text(g, s, 0, 4, { size: 56, weight: 900, color: '#1e1b4b', font: 'Mono' });
        g.restore(); });
      text(g, V ? 'Solo el 1% acierta las 6' : `${plan.count} preguntas · de fácil a IMPOSIBLE`, W / 2, H * (V ? 0.8 : 0.88), { size: V ? 60 : 54, weight: 900, stroke: 12, alpha: clamp((t - 1.3) / 0.3, 0, 1) * (1 - out) });
    } else if (seg.type === 'tier') {
      const T = TIERS[seg.tier], k = easeBack((t - seg.t0) / 0.4), out = clamp((t - seg.t1 + 0.35) / 0.35, 0, 1);
      g.save(); g.globalAlpha = 1 - out; g.translate(W / 2, H / 2); g.rotate(-0.04); g.scale(k, k);
      g.fillStyle = T.col; rrect(g, -580, -190, 1160, 380, 60); g.fill(); g.lineWidth = 12; g.strokeStyle = '#fff'; g.stroke();
      text(g, 'NIVEL', 0, -100, { size: 60, weight: 900, stroke: 12 });
      text(g, seg.tier, 0, 10, { size: seg.tier.length > 7 ? 130 : 150, weight: 900, stroke: 18 });
      text(g, T.how, 0, 125, { size: 50, weight: 900, stroke: 10, color: '#fff7c2' });
      g.restore();
    } else if (seg.type === 'q') { title(g); question(g, seg, t); }
    else if (seg.type === 'outro') {
      const k = easeBack((t - seg.t0) / 0.5);
      g.save(); g.translate(W / 2, H * 0.4); g.scale(k, k);
      text(g, '¿CUÁNTAS', 0, -90, { size: 120, weight: 900, stroke: 20 });
      text(g, 'ACERTASTE?', 0, 40, { size: 130, weight: 900, stroke: 20, color: '#facc15' });
      text(g, 'Escribe tu puntuación en los comentarios', 0, 160, { size: V ? 42 : 50, weight: 800, stroke: 10 });
      g.restore();
    }
  }
  return { plan, frame };
}
