// "Encuentra el diferente" — edición Navidad/Invierno. Núcleo compartido por el vídeo largo y los shorts.
import { mulberry, clamp, lerp, easeOut, easeInOut, easeBack, rrect, text } from './lib.js';

const EMOJI_FONT = '"Noto Color Emoji"';
// [base, distinto, efecto]  efecto: {hue, flip, rot, scale}
export const LEVELS = {
  'FÁCIL': [['🎅', '🤶'], ['🎄', '🌲'], ['⛄', '☃️'], ['🍪', '🍩'], ['🎁', '📦'], ['🔔', '🔕'], ['🧦', '🧤'], ['🐧', '🐦'], ['❄️', '💧'], ['🦌', '🐐']],
  'MEDIO': [['🎄', '🎄', { hue: 150 }], ['⭐', '🌟'], ['😀', '😃'], ['🦌', '🦌', { flip: 1 }], ['🎅', '🎅', { hue: 190 }], ['☕', '🍵'], ['🧣', '🧣', { hue: 120 }], ['🍭', '🍬'], ['🕯️', '🕯️', { hue: 200 }], ['🐻', '🧸']],
  'DIFÍCIL': [['😁', '😄'], ['🥶', '🥶', { hue: 45 }], ['🛷', '🛷', { flip: 1 }], ['❄️', '❄️', { rot: 18 }], ['🧤', '🧤', { flip: 1 }], ['🌟', '🌟', { hue: 35 }], ['😊', '☺️'], ['🍪', '🍪', { rot: 40 }], ['🐧', '🐧', { flip: 1 }], ['🎄', '🎄', { scale: 0.86 }]],
  'IMPOSIBLE': [['😐', '😑'], ['🎅', '🎅', { hue: 20 }], ['⛄', '⛄', { rot: 9 }], ['🦌', '🦌', { rot: -8 }], ['🙂', '🙂', { scale: 0.9 }], ['🎁', '🎁', { hue: 18 }], ['🍬', '🍬', { flip: 1 }], ['😶', '😐'], ['❄️', '❄️', { scale: 0.9 }], ['🧸', '🧸', { hue: 14 }]],
};
export const TIERS = {
  'FÁCIL': { col: '#22c55e', time: 8 }, 'MEDIO': { col: '#f59e0b', time: 9 },
  'DIFÍCIL': { col: '#ef4444', time: 10 }, 'IMPOSIBLE': { col: '#a855f7', time: 12 },
};

const cache = new Map();
function emojiImg(ch, fx = {}, px = 160) {
  const key = ch + JSON.stringify(fx) + px;
  if (cache.has(key)) return cache.get(key);
  const c = document.createElement('canvas'); c.width = c.height = px; const g = c.getContext('2d');
  g.translate(px / 2, px / 2);
  if (fx.rot) g.rotate(fx.rot * Math.PI / 180);
  if (fx.flip) g.scale(-1, 1);
  const s = fx.scale || 1; g.scale(s, s);
  if (fx.hue) g.filter = `hue-rotate(${fx.hue}deg)`;
  g.font = `${Math.round(px * 0.78)}px ${EMOJI_FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(ch, 0, px * 0.04);
  cache.set(key, c); return c;
}

// Construye la secuencia (timeline) de niveles
export function buildPlan({ levels, intro = 3.2, reveal = 2.6, gap = 0.6, tierCard = 2.2, outro = 5, timeScale = 1, seed = 1 }) {
  const rnd = mulberry(seed);
  const segs = []; let t = 0;
  segs.push({ type: 'intro', t0: 0, t1: intro }); t = intro;
  let lastTier = null, n = 0;
  for (const L of levels) {
    if (L.tier !== lastTier && tierCard > 0) { segs.push({ type: 'tier', tier: L.tier, t0: t, t1: t + tierCard }); t += tierCard; lastTier = L.tier; }
    n++;
    const time = TIERS[L.tier].time * timeScale;
    const oddIndex = Math.floor(rnd() * L.cols * L.rows);
    segs.push({ type: 'level', ...L, n, oddIndex, t0: t, tq: t + 0.45, tr: t + 0.45 + time, t1: t + 0.45 + time + reveal, time });
    t += 0.45 + time + reveal + gap;
  }
  segs.push({ type: 'outro', t0: t, t1: t + outro, total: n }); t += outro;
  return { segs, dur: t, count: n };
}

export function createRenderer(W, H, opts) {
  const vertical = H > W;
  const plan = buildPlan(opts);
  const rnd = mulberry(5);
  const snow = Array.from({ length: vertical ? 140 : 180 }, () => ({ x: rnd() * W, y: rnd() * H, r: 1 + rnd() * 3.5, s: 30 + rnd() * 70, w: rnd() * 6 }));
  const lights = Array.from({ length: 26 }, (_, i) => ({ x: (i + 0.5) / 26 * W, c: ['#ef4444', '#22c55e', '#facc15', '#3b82f6', '#ec4899'][i % 5], ph: rnd() * 6 }));

  function background(g, t) {
    const bg = g.createLinearGradient(0, 0, W, H); bg.addColorStop(0, '#1e3a8a'); bg.addColorStop(0.55, '#3b2a8c'); bg.addColorStop(1, '#5b21b6');
    g.fillStyle = bg; g.fillRect(0, 0, W, H);
    for (const s of snow) { const y = (s.y + t * s.s) % (H + 20) - 10, x = s.x + Math.sin(t * 0.8 + s.w) * 14; g.fillStyle = 'rgba(255,255,255,0.75)'; g.beginPath(); g.arc(x, y, s.r, 0, 7); g.fill(); }
    // guirnalda de luces arriba
    g.strokeStyle = '#0f3d1e'; g.lineWidth = 4; g.beginPath(); for (let i = 0; i <= 40; i++) { const x = i / 40 * W, y = 14 + Math.sin(i / 40 * Math.PI * 6) * 10; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
    for (const l of lights) { const y = 14 + Math.sin(l.x / W * Math.PI * 6) * 10 + 14, on = 0.55 + 0.45 * Math.sin(t * 3 + l.ph);
      const gl = g.createRadialGradient(l.x, y, 0, l.x, y, 26); gl.addColorStop(0, l.c); gl.addColorStop(1, 'rgba(0,0,0,0)'); g.globalAlpha = on * 0.6; g.fillStyle = gl; g.fillRect(l.x - 26, y - 26, 52, 52); g.globalAlpha = 1;
      g.fillStyle = l.c; g.beginPath(); g.ellipse(l.x, y, 7, 11, 0, 0, 7); g.fill(); }
  }

  function title(g, a = 1, y = vertical ? 200 : 92) {
    const size = vertical ? 82 : 78;
    g.save(); g.globalAlpha = a; g.font = `900 ${size}px Inter`;
    const w1 = g.measureText('ENCUENTRA EL ').width, w2 = g.measureText('DIFERENTE').width;
    if (vertical) {
      text(g, 'ENCUENTRA EL', W / 2, y - 50, { size, weight: 900, stroke: 16 });
      text(g, 'DIFERENTE', W / 2, y + 45, { size: size * 1.2, weight: 900, stroke: 16, color: '#facc15' });
    } else {
      const x0 = (vertical ? W / 2 : 60);
      text(g, 'ENCUENTRA EL ', x0, y, { size, weight: 900, stroke: 16, align: 'left' });
      text(g, 'DIFERENTE', x0 + w1, y, { size, weight: 900, stroke: 16, align: 'left', color: '#facc15' });
    }
    g.restore();
  }

  function boardRect(L) {
    if (vertical) return { x: 50, y: 400, w: W - 100, h: 1160 };
    return { x: 60, y: 160, w: W - 120, h: 840 };
  }

  function drawBoard(g, L, t) {
    const B = boardRect(L);
    const inA = easeOut((t - L.t0) / 0.4), out = easeInOut((t - (L.t1)) / 0.4);
    const dx = (1 - inA) * W + out * -W;
    g.save(); g.translate(dx, 0);
    g.fillStyle = 'rgba(0,0,0,0.3)'; rrect(g, B.x + 10, B.y + 14, B.w, B.h, 40); g.fill();
    g.fillStyle = '#fbfaf7'; rrect(g, B.x, B.y, B.w, B.h, 40); g.fill();
    g.lineWidth = 8; g.strokeStyle = '#ffffff'; g.stroke();
    const pad = 30, cw = (B.w - pad * 2) / L.cols, ch = (B.h - pad * 2) / L.rows, cs = Math.min(cw, ch) * 0.9;
    const revealK = clamp((t - L.tr) / 0.35, 0, 1);
    const [base, odd, fx] = L.pair;
    const imgB = emojiImg(base, {}, 192), imgO = emojiImg(odd, fx || {}, 192);
    for (let r = 0; r < L.rows; r++) for (let c = 0; c < L.cols; c++) {
      const i = r * L.cols + c, isOdd = i === L.oddIndex;
      const x = B.x + pad + c * cw + cw / 2, y = B.y + pad + r * ch + ch / 2;
      const pop = easeBack((t - L.t0 - 0.05 - (r + c) * 0.012) / 0.3);
      if (pop <= 0) continue;
      g.globalAlpha = isOdd ? 1 : 1 - 0.7 * revealK;
      let s = cs * pop;
      if (isOdd && revealK > 0) s *= 1 + 0.35 * Math.sin(clamp((t - L.tr) / 0.5, 0, 1) * Math.PI) + 0.12 * revealK;
      g.drawImage(isOdd ? imgO : imgB, x - s / 2, y - s / 2, s, s);
    }
    g.globalAlpha = 1;
    if (revealK > 0) {
      const c = L.oddIndex % L.cols, r = Math.floor(L.oddIndex / L.cols);
      const x = B.x + pad + c * cw + cw / 2, y = B.y + pad + r * ch + ch / 2, rr = cs * 0.72;
      const k = easeBack((t - L.tr) / 0.4);
      g.strokeStyle = '#ef4444'; g.lineWidth = 10; g.beginPath(); g.arc(x, y, rr * k, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * clamp((t - L.tr) / 0.35, 0, 1)); g.stroke();
      for (let q = 0; q < 14; q++) { const a = q / 14 * 6.283 + t, d = rr * (1.1 + (t - L.tr) * 1.4); g.fillStyle = ['#facc15', '#22d3ee', '#f472b6'][q % 3]; g.globalAlpha = clamp(1 - (t - L.tr) / 1.4, 0, 1);
        g.beginPath(); g.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, 7, 0, 7); g.fill(); }
      g.globalAlpha = 1;
    }
    g.restore();
    return B;
  }

  function hud(g, L, t) {
    const T = TIERS[L.tier], a = easeOut((t - L.t0) / 0.3);
    const rem = clamp(L.tr - t, 0, L.time), frac = rem / L.time;
    if (vertical) {
      g.save(); g.globalAlpha = a;
      g.fillStyle = T.col; rrect(g, W / 2 - 230, 315, 220, 64, 32); g.fill();
      text(g, L.tier, W / 2 - 120, 348, { size: 34, weight: 900 });
      g.fillStyle = 'rgba(0,0,0,0.35)'; rrect(g, W / 2 + 10, 315, 220, 64, 32); g.fill();
      text(g, `${L.n}/${plan.count}`, W / 2 + 120, 348, { size: 34, weight: 900, font: 'Mono' });
      // barra de tiempo
      const bx = 60, by = 1600, bw = W - 120;
      g.fillStyle = 'rgba(0,0,0,0.35)'; rrect(g, bx, by, bw, 44, 22); g.fill();
      g.fillStyle = frac > 0.35 ? '#22c55e' : frac > 0.15 ? '#facc15' : '#ef4444'; rrect(g, bx + 5, by + 5, Math.max(0, (bw - 10) * frac), 34, 17); g.fill();
      text(g, rem > 0 ? `${Math.ceil(rem)}` : '¡AQUÍ!', W / 2, 1730, { size: 90, weight: 900, stroke: 14, color: rem > 0 ? '#fff' : '#facc15' });
      g.restore();
      return;
    }
    g.save(); g.globalAlpha = a;
    g.fillStyle = T.col; rrect(g, W - 520, 50, 250, 76, 38); g.fill();
    text(g, L.tier, W - 395, 89, { size: 38, weight: 900 });
    g.fillStyle = 'rgba(0,0,0,0.35)'; rrect(g, W - 255, 50, 195, 76, 38); g.fill();
    text(g, `${L.n}/${plan.count}`, W - 157, 89, { size: 36, weight: 900, font: 'Mono' });
    // temporizador circular
    const cx = W - 140, cy = 1000;
    g.restore();
    // barra de tiempo bajo el tablero
    const bx = 60, by = 1018, bw = W - 120;
    g.fillStyle = 'rgba(0,0,0,0.35)'; rrect(g, bx, by, bw, 34, 17); g.fill();
    g.fillStyle = frac > 0.35 ? '#22c55e' : frac > 0.15 ? '#facc15' : '#ef4444'; rrect(g, bx + 4, by + 4, Math.max(0, (bw - 8) * frac), 26, 13); g.fill();
    if (rem > 0) { g.save(); g.translate(W - 110, 1035); g.fillStyle = '#fff'; g.beginPath(); g.arc(0, 0, 46, 0, 7); g.fill(); g.lineWidth = 6; g.strokeStyle = '#1e3a8a'; g.stroke();
      text(g, `${Math.ceil(rem)}`, 0, 3, { size: 46, weight: 900, color: rem <= 3 ? '#ef4444' : '#1e3a8a', font: 'Mono' }); g.restore(); }
  }

  function frame(g, t, f, ev) {
    background(g, t);
    const seg = [...plan.segs].reverse().find(s => t >= s.t0) || plan.segs[0];
    const once = (tt, type, extra = {}) => { if (f === Math.round(tt * 30)) ev.push({ t: tt, type, ...extra }); };
    for (const s of plan.segs) {
      if (s.type === 'level') { once(s.t0, 'swoosh'); for (let k = 0; k < s.time; k++) once(s.tq + k, 'tick', { hi: s.time - k <= 3 }); once(s.tr, 'ding'); }
      if (s.type === 'tier') once(s.t0 + 0.1, 'levelup');
      if (s.type === 'outro') once(s.t0, 'levelup');
    }
    if (seg.type === 'intro') {
      const k = easeBack(t / 0.5), out = clamp((t - seg.t1 + 0.4) / 0.4, 0, 1);
      g.save(); g.globalAlpha = 1 - out; g.translate(W / 2, H * (vertical ? 0.38 : 0.36)); g.scale(k, k);
      text(g, 'ENCUENTRA EL', 0, -90, { size: vertical ? 110 : 120, weight: 900, stroke: 20 });
      text(g, 'DIFERENTE', 0, 40, { size: vertical ? 150 : 160, weight: 900, stroke: 22, color: '#facc15' });
      g.fillStyle = '#ef4444'; rrect(g, -330, 140, 660, 90, 45); g.fill(); g.lineWidth = 6; g.strokeStyle = '#fff'; g.stroke();
      text(g, 'EDICIÓN NAVIDAD', 0, 187, { size: 50, weight: 900 });
      g.restore();
      const em = ['🎅', '🎄', '⛄', '🎁', '🦌', '❄️'];
      em.forEach((e, i) => { const a = easeBack((t - 0.4 - i * 0.08) / 0.3); if (a <= 0) return; const img = emojiImg(e, {}, 192);
        const x = W / 2 + (i - 2.5) * (vertical ? 160 : 210), y = H * (vertical ? 0.62 : 0.78) + Math.sin(t * 3 + i) * 10, s = (vertical ? 130 : 150) * a;
        g.globalAlpha = 1 - out; g.drawImage(img, x - s / 2, y - s / 2, s, s); g.globalAlpha = 1; });
      const sub = clamp((t - 1.2) / 0.3, 0, 1) * (1 - out);
      text(g, vertical ? '¿Puedes encontrar los 5?' : `${plan.count} niveles · de fácil a IMPOSIBLE`, W / 2, H * (vertical ? 0.74 : 0.62), { size: vertical ? 56 : 52, weight: 900, stroke: 12, alpha: sub });
    } else if (seg.type === 'tier') {
      const T = TIERS[seg.tier], k = easeBack((t - seg.t0) / 0.4), out = clamp((t - seg.t1 + 0.35) / 0.35, 0, 1);
      g.save(); g.globalAlpha = 1 - out; g.fillStyle = T.col; g.translate(W / 2, H / 2); g.rotate(-0.04); g.scale(k, k);
      rrect(g, -560, -150, 1120, 300, 60); g.fill(); g.lineWidth = 12; g.strokeStyle = '#fff'; g.stroke();
      text(g, 'NIVEL', 0, -60, { size: 64, weight: 900, stroke: 12 });
      text(g, seg.tier, 0, 50, { size: seg.tier.length > 7 ? 130 : 150, weight: 900, stroke: 18 });
      g.restore();
    } else if (seg.type === 'level') {
      title(g, 1);
      drawBoard(g, seg, t);
      hud(g, seg, t);
    } else if (seg.type === 'outro') {
      const k = easeBack((t - seg.t0) / 0.5);
      g.save(); g.translate(W / 2, H * 0.4); g.scale(k, k);
      text(g, '¿CUÁNTOS', 0, -90, { size: 120, weight: 900, stroke: 20 });
      text(g, 'ENCONTRASTE?', 0, 40, { size: 130, weight: 900, stroke: 20, color: '#facc15' });
      text(g, 'Escribe tu puntuación en los comentarios', 0, 160, { size: vertical ? 42 : 50, weight: 800, stroke: 10 });
      g.restore();
      const em = emojiImg('🏆', {}, 192), s = 200 * easeBack((t - seg.t0 - 0.3) / 0.4);
      if (s > 0) g.drawImage(em, W / 2 - s / 2, H * (vertical ? 0.62 : 0.72) - s / 2, s, s);
    }
  }
  return { plan, frame };
}

// genera niveles: por cada dificultad, n niveles con su tamaño de cuadrícula
export function levelList(perTier, grids, seed = 1) {
  const rnd = mulberry(seed), out = [];
  for (const tier of Object.keys(LEVELS)) {
    const pool = [...LEVELS[tier]].sort(() => rnd() - 0.5);
    for (let i = 0; i < (perTier[tier] || 0); i++) out.push({ tier, pair: pool[i % pool.length], ...grids[tier] });
  }
  return out;
}
