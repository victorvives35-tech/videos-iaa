// Muestra 2: test de banderas (50 preguntas). Intro + 1 pregunta + transición.
import { W, H, mulberry, clamp, lerp, easeOut, easeInOut, easeBack, drawFlag, rrect, text, vignette } from './lib.js';
export const DUR = 10;

const Q = { flag: 'IRL', opts: [['A', 'Italia'], ['B', 'Costa de Marfil'], ['C', 'Irlanda'], ['D', 'México']], correct: 2, n: 1, total: 50 };
const T_INTRO = 1.6, T_Q = 1.6, T_ANS = 7.2, T_NEXT = 9.1, COUNT = 5;

export function init() {
  const rnd = mulberry(3);
  const blobs = Array.from({ length: 7 }, (_, i) => ({ x: rnd() * W, y: rnd() * H, r: 250 + rnd() * 300, hue: [265, 220, 300, 200, 280, 240, 320][i], sp: 0.2 + rnd() * 0.3, ph: rnd() * 6 }));
  const confetti = Array.from({ length: 140 }, () => ({ x: 0, y: 0, vx: (rnd() - 0.5) * 1600, vy: -500 - rnd() * 900, rot: rnd() * 6, vr: (rnd() - 0.5) * 14, c: ['#4ade80', '#facc15', '#22d3ee', '#f472b6', '#fff'][Math.floor(rnd() * 5)], w: 10 + rnd() * 10 }));
  return { blobs, confetti };
}

function background(g, t, st, tint = 0) {
  const bg = g.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#1b1442'); bg.addColorStop(1, '#0c1a3a'); g.fillStyle = bg; g.fillRect(0, 0, W, H);
  g.globalCompositeOperation = 'lighter';
  for (const b of st.blobs) {
    const x = b.x + Math.sin(t * b.sp + b.ph) * 120, y = b.y + Math.cos(t * b.sp * 0.8 + b.ph) * 90;
    const r = g.createRadialGradient(x, y, 0, x, y, b.r);
    r.addColorStop(0, `hsla(${b.hue + tint},80%,55%,0.22)`); r.addColorStop(1, 'hsla(0,0%,0%,0)');
    g.fillStyle = r; g.fillRect(x - b.r, y - b.r, b.r * 2, b.r * 2);
  }
  g.globalCompositeOperation = 'source-over';
  g.strokeStyle = 'rgba(255,255,255,0.04)'; g.lineWidth = 2;
  for (let x = (t * 30) % 90 - 90; x < W; x += 90) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 300, H); g.stroke(); }
}

function wavingFlag(g, code, cx, cy, w, h, t, amp = 14) {
  const off = document.createElement('canvas'); off.width = w; off.height = h;
  drawFlag(off.getContext('2d'), code, 0, 0, w, h);
  const slices = 60, sw = w / slices;
  g.save();
  g.fillStyle = 'rgba(0,0,0,0.35)'; g.filter = 'blur(18px)'; g.fillRect(cx - w / 2 + 14, cy - h / 2 + 30, w, h); g.filter = 'none';
  for (let i = 0; i < slices; i++) {
    const u = i / slices, dy = Math.sin(u * 7 - t * 5) * amp * u, shade = Math.cos(u * 7 - t * 5) * 0.12 * u;
    g.drawImage(off, i * sw, 0, sw + 1, h, cx - w / 2 + i * sw, cy - h / 2 + dy, sw + 1, h);
    g.fillStyle = shade > 0 ? `rgba(255,255,255,${shade})` : `rgba(0,0,0,${-shade * 1.4})`;
    g.fillRect(cx - w / 2 + i * sw, cy - h / 2 + dy, sw + 1, h);
  }
  g.fillStyle = '#c8c8d0'; g.fillRect(cx - w / 2 - 16, cy - h / 2 - 10, 12, h + 140);
  g.fillStyle = '#ffd84a'; g.beginPath(); g.arc(cx - w / 2 - 10, cy - h / 2 - 16, 12, 0, 7); g.fill();
  g.restore();
}

export function frame(g, t, f, st, ev) {
  const once = (t0, type, extra = {}) => { if (f === Math.round(t0 * 30)) ev.push({ t: t0, type, ...extra }); };
  background(g, t, st, t > T_ANS ? -60 * clamp((t - T_ANS) / 0.3, 0, 1) * (1 - clamp((t - T_ANS - 1) / 0.5, 0, 1)) : 0);

  // ---------- INTRO
  if (t < T_INTRO + 0.4) {
    const k = clamp(t / 0.5, 0, 1), out = clamp((t - T_INTRO) / 0.4, 0, 1);
    once(0.05, 'whoosh'); once(0.55, 'boom');
    g.save(); g.globalAlpha = 1 - out; g.translate(W / 2, H / 2 - out * 120);
    const sc = easeBack(k); g.scale(sc, sc);
    text(g, 'TEST DE BANDERAS', 0, -90, { size: 150, weight: 900, italic: true, stroke: 24, shadow: 30 });
    g.fillStyle = '#facc15'; rrect(g, -360, 20, 720, 96, 48); g.fill();
    text(g, '50 PREGUNTAS · NIVEL DIFÍCIL', 0, 70, { size: 44, weight: 900, color: '#1b1442' });
    const flags = ['ESP', 'JPN', 'BRA', 'SWE', 'ARG', 'ITA', 'MEX'];
    flags.forEach((c, i) => { const a = clamp((t - 0.4 - i * 0.07) / 0.25, 0, 1); if (!a) return;
      g.save(); g.globalAlpha *= a; rrect(g, -385 + i * 110, 160 + (1 - easeOut(a)) * 40, 90, 60, 8); g.clip(); drawFlag(g, c, -385 + i * 110, 160 + (1 - easeOut(a)) * 40, 90, 60); g.restore(); });
    g.restore();
    if (t < T_INTRO) { vignette(g); return; }
  }

  // ---------- PREGUNTA
  const qa = easeOut((t - T_Q) / 0.5);
  const exit = easeInOut((t - T_NEXT) / 0.55);
  g.save(); g.translate(-exit * W, 0);
  // barra superior
  g.globalAlpha = qa;
  g.fillStyle = 'rgba(10,8,30,0.7)'; rrect(g, 60, 40, 380, 84, 42); g.fill();
  text(g, `PREGUNTA ${Q.n}/${Q.total}`, 250, 83, { size: 38, weight: 900, italic: true });
  const prog = 760; g.fillStyle = 'rgba(255,255,255,0.12)'; rrect(g, 580, 72, prog, 20, 10); g.fill();
  g.fillStyle = '#facc15'; rrect(g, 580, 72, prog * (Q.n - 1 + (t > T_ANS ? 1 : 0)) / Q.total + 6, 20, 10); g.fill();
  const scored = t > T_ANS + 0.4 ? 1 : 0;
  g.fillStyle = 'rgba(10,8,30,0.7)'; rrect(g, 1480, 40, 380, 84, 42); g.fill();
  text(g, 'PUNTOS', 1590, 83, { size: 34, weight: 900, color: '#c4b5fd' });
  const pop = scored ? 1 + 0.4 * Math.max(0, 1 - (t - T_ANS - 0.4) / 0.25) : 1;
  g.save(); g.translate(1760, 83); g.scale(pop, pop); text(g, String(scored), 0, 0, { size: 52, weight: 900, color: scored ? '#4ade80' : '#fff', font: 'Mono' }); g.restore();
  // título de la pregunta
  g.globalAlpha = 1;
  g.save(); g.translate(W / 2, 205 + (1 - qa) * -60); g.globalAlpha = qa;
  text(g, '¿DE QUÉ PAÍS ES ESTA BANDERA?', 0, 0, { size: 70, weight: 900, italic: true, stroke: 14, shadow: 20 });
  g.restore();
  // bandera
  const fa = easeBack((t - T_Q - 0.15) / 0.5);
  if (fa > 0) {
    g.save(); g.translate(W / 2 - 300, 470); g.scale(fa, fa);
    wavingFlag(g, Q.flag, 0, 0, 520, 330, t);
    g.restore();
  }
  once(T_Q + 0.15, 'whoosh');
  // temporizador circular
  const tStart = T_Q + 0.8, rem = clamp(COUNT - (t - tStart), 0, COUNT);
  const tx = W / 2 + 420, ty = 470;
  if (t > tStart - 0.3) {
    const ta = easeBack((t - tStart + 0.3) / 0.4);
    g.save(); g.translate(tx, ty); g.scale(ta, ta);
    g.fillStyle = 'rgba(10,8,30,0.75)'; g.beginPath(); g.arc(0, 0, 150, 0, 7); g.fill();
    g.lineWidth = 22; g.strokeStyle = 'rgba(255,255,255,0.1)'; g.beginPath(); g.arc(0, 0, 120, 0, 7); g.stroke();
    const frac = rem / COUNT, col = frac > 0.4 ? '#4ade80' : frac > 0.2 ? '#facc15' : '#f43f5e';
    g.strokeStyle = col; g.lineCap = 'round'; g.beginPath(); g.arc(0, 0, 120, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * frac); g.stroke();
    const sec = Math.ceil(rem), beat = rem > 0 ? 1 + 0.15 * Math.max(0, (rem % 1) - 0.75) * 4 : 1;
    g.scale(beat, beat);
    text(g, rem > 0 ? String(sec) : '✓', 0, 6, { size: 120, weight: 900, color: rem > 0 ? '#fff' : '#4ade80', font: rem > 0 ? 'Mono' : 'Inter' });
    g.restore();
    for (let s = 0; s < COUNT; s++) once(tStart + s, 'tick', { last: s >= COUNT - 2 });
  }
  // opciones
  Q.opts.forEach(([L, name], i) => {
    const a = easeBack((t - T_Q - 0.5 - i * 0.12) / 0.4); if (a <= 0) return;
    const col = i % 2, row = Math.floor(i / 2);
    const w = 780, h = 120, x = W / 2 - w - 20 + col * (w + 40), y = 730 + row * 150;
    const revealed = t > T_ANS, ok = i === Q.correct;
    const rk = clamp((t - T_ANS) / 0.25, 0, 1);
    g.save(); g.translate(x + w / 2, y + h / 2);
    const s = a * (revealed && ok ? 1 + 0.06 * Math.sin(clamp((t - T_ANS) / 0.4, 0, 1) * Math.PI) : 1);
    g.scale(s, s);
    if (revealed && !ok) g.globalAlpha = 1 - 0.55 * rk;
    g.fillStyle = 'rgba(0,0,0,0.35)'; rrect(g, -w / 2 + 6, -h / 2 + 10, w, h, 30); g.fill();
    g.fillStyle = revealed ? (ok ? `rgb(${lerp(255, 34, rk)},${lerp(255, 197, rk)},${lerp(255, 94, rk)})` : `rgb(255,${lerp(255, 225, rk)},${lerp(255, 225, rk)})`) : '#fbfaf7';
    rrect(g, -w / 2, -h / 2, w, h, 30); g.fill();
    g.lineWidth = 6; g.strokeStyle = '#120e2a'; g.stroke();
    const badge = ['#22d3ee', '#f472b6', '#facc15', '#a78bfa'][i];
    g.fillStyle = revealed && ok ? '#fff' : badge; g.beginPath(); g.arc(-w / 2 + 70, 0, 40, 0, 7); g.fill(); g.lineWidth = 5; g.stroke();
    text(g, revealed && ok ? '✓' : L, -w / 2 + 70, 3, { size: 46, weight: 900, color: revealed && ok ? '#16a34a' : '#120e2a' });
    text(g, name, -w / 2 + 140, 3, { size: 52, weight: 900, italic: true, align: 'left', color: revealed && ok ? '#fff' : '#120e2a' });
    g.restore();
  });
  once(T_ANS, 'correct');
  // confeti desde la respuesta correcta
  if (t > T_ANS) {
    const dt = t - T_ANS, ox = W / 2 + 40 + 780 / 2, oy = 730 + 150 + 60;
    for (const c of st.confetti) {
      const x = ox + c.vx * dt, y = oy + c.vy * dt + 1100 * dt * dt;
      g.save(); g.translate(x, y); g.rotate(c.rot + c.vr * dt); g.fillStyle = c.c; g.globalAlpha = clamp(2.2 - dt, 0, 1);
      g.fillRect(-c.w / 2, -c.w / 4, c.w, c.w / 2); g.restore();
    }
    const la = easeBack((dt - 0.15) / 0.35);
    if (la > 0) { g.save(); g.translate(W / 2 - 300, 655); g.scale(la, la); g.rotate(-0.05);
      g.fillStyle = '#22c55e'; rrect(g, -200, -50, 400, 100, 24); g.fill(); g.lineWidth = 6; g.strokeStyle = '#120e2a'; g.stroke();
      text(g, '¡IRLANDA!', 0, 4, { size: 58, weight: 900, italic: true }); g.restore(); }
  }
  g.restore();
  // siguiente pregunta entrando
  if (exit > 0) {
    once(T_NEXT, 'whoosh');
    g.save(); g.translate(W * (1 - exit), 0);
    text(g, 'PREGUNTA 2', W / 2, H / 2 - 30, { size: 130, weight: 900, italic: true, stroke: 22 });
    text(g, '¿Y esta?', W / 2, H / 2 + 90, { size: 60, weight: 800, color: '#facc15' });
    g.restore();
  }
  vignette(g, 0.4);
}
