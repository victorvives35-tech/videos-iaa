// "Adivina el LOGO" — de fácil a imposible. Núcleo compartido por el vídeo largo y los shorts.
// Fácil: logo en color · Medio: silueta · Difícil: zoom a un trozo · Imposible: pixelado.
import { mulberry, clamp, lerp, easeOut, easeInOut, easeBack, rrect, text } from './lib.js';

export const TIERS = {
  'FÁCIL': { col: '#22c55e', time: 4, how: 'El logo, sin el nombre' },
  'MEDIO': { col: '#f59e0b', time: 5, how: 'Solo la SILUETA' },
  'DIFÍCIL': { col: '#ef4444', time: 5, how: 'Con ZOOM' },
  'IMPOSIBLE': { col: '#a855f7', time: 6, how: 'PIXELADO' },
};
const lum = hex => { const n = parseInt(hex, 16); return (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255; };

// dibuja el logo (viewBox 24x24) en un canvas propio
const cache = new Map();
function logoCanvas(L, px, mode = 'color') {
  const key = L.slug + px + mode;
  if (cache.has(key)) return cache.get(key);
  const c = document.createElement('canvas'); c.width = c.height = px; const g = c.getContext('2d');
  const p = new Path2D(L.path), s = px / 24;
  g.scale(s, s);
  if (mode === 'color' && lum(L.hex) > 0.72) { g.lineWidth = 0.9; g.strokeStyle = '#1a1a1a'; g.lineJoin = 'round'; g.stroke(p); }
  g.fillStyle = mode === 'sil' ? '#14121f' : '#' + L.hex; g.fill(p);
  cache.set(key, c); return c;
}
// punto del logo donde hacer zoom (dentro de la forma)
function zoomPoint(L, rnd) {
  const c = logoCanvas(L, 256), d = c.getContext('2d').getImageData(0, 0, 256, 256).data;
  for (let k = 0; k < 400; k++) { const x = 40 + rnd() * 176, y = 40 + rnd() * 176; if (d[(Math.floor(y) * 256 + Math.floor(x)) * 4 + 3] > 0) return [x / 256, y / 256]; }
  return [0.5, 0.5];
}

export function buildPlan({ logos, perTier, intro = 3.4, reveal = 2.3, gap = 0.5, tierCard = 2.4, outro = 5, timeScale = 1, seed = 1 }) {
  const rnd = mulberry(seed);
  const segs = [{ type: 'intro', t0: 0, t1: intro }]; let t = intro, n = 0;
  for (const tier of Object.keys(TIERS)) {
    const k = perTier[tier] || 0; if (!k) continue;
    if (tierCard > 0) { segs.push({ type: 'tier', tier, t0: t, t1: t + tierCard }); t += tierCard; }
    const pool = [...logos[tier]].sort(() => rnd() - 0.5).slice(0, k);
    for (const L of pool) {
      n++; const time = TIERS[tier].time * timeScale;
      segs.push({ type: 'q', tier, L, n, zp: zoomPoint(L, rnd), t0: t, tq: t + 0.4, tr: t + 0.4 + time, t1: t + 0.4 + time + reveal, time });
      t += 0.4 + time + reveal + gap;
    }
  }
  segs.push({ type: 'outro', t0: t, t1: t + outro }); t += outro;
  return { segs, dur: t, count: n };
}

export function createRenderer(W, H, opts) {
  const V = H > W, plan = buildPlan(opts), rnd = mulberry(9);
  const shapes = Array.from({ length: 22 }, () => ({ x: rnd() * W, y: rnd() * H, r: 30 + rnd() * 90, s: 0.2 + rnd() * 0.5, k: Math.floor(rnd() * 3), a: rnd() * 6, c: ['#ffffff', '#facc15', '#22d3ee', '#f472b6'][Math.floor(rnd() * 4)] }));

  function background(g, t) {
    const bg = g.createLinearGradient(0, 0, W, H); bg.addColorStop(0, '#4c1d95'); bg.addColorStop(0.5, '#6d28d9'); bg.addColorStop(1, '#1d4ed8');
    g.fillStyle = bg; g.fillRect(0, 0, W, H);
    for (const s of shapes) {
      const y = ((s.y - t * 40 * s.s) % (H + 200) + H + 200) % (H + 200) - 100, x = s.x + Math.sin(t * s.s + s.a) * 30;
      g.save(); g.translate(x, y); g.rotate(t * s.s * 0.6 + s.a); g.globalAlpha = 0.1; g.strokeStyle = s.c; g.lineWidth = 8;
      if (s.k === 0) { g.beginPath(); g.arc(0, 0, s.r, 0, 7); g.stroke(); }
      else if (s.k === 1) g.strokeRect(-s.r / 2, -s.r / 2, s.r, s.r);
      else { g.beginPath(); g.moveTo(0, -s.r / 1.7); g.lineTo(s.r / 2, s.r / 3); g.lineTo(-s.r / 2, s.r / 3); g.closePath(); g.stroke(); }
      g.restore();
    }
    const vg = g.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, H); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.35)'); g.fillStyle = vg; g.fillRect(0, 0, W, H);
  }
  const titleXY = V ? [W / 2, 190] : [60, 92];
  function title(g) {
    if (V) { text(g, 'ADIVINA EL', W / 2, 150, { size: 86, weight: 900, stroke: 16 }); text(g, 'LOGO', W / 2, 260, { size: 130, weight: 900, stroke: 18, color: '#facc15' }); return; }
    g.font = '900 78px Inter'; const w1 = g.measureText('ADIVINA EL ').width;
    text(g, 'ADIVINA EL ', 60, 92, { size: 78, weight: 900, stroke: 16, align: 'left' });
    text(g, 'LOGO', 60 + w1, 92, { size: 78, weight: 900, stroke: 16, align: 'left', color: '#facc15' });
  }

  function question(g, Q, t) {
    const T = TIERS[Q.tier], L = Q.L;
    const inA = easeBack((t - Q.t0) / 0.45), out = easeInOut((t - Q.t1) / 0.35);
    const rk = clamp((t - Q.tr) / 0.45, 0, 1), rke = easeInOut(rk);
    const cs = V ? 820 : 600, cx = V ? W / 2 : W * 0.42, cy = V ? 860 : 560;
    // tarjeta
    g.save(); g.translate(cx - out * W, cy); g.scale(inA, inA); g.rotate((1 - inA) * -0.2);
    g.fillStyle = 'rgba(0,0,0,0.3)'; rrect(g, -cs / 2 + 12, -cs / 2 + 16, cs, cs, 56); g.fill();
    g.fillStyle = '#fbfaf7'; rrect(g, -cs / 2, -cs / 2, cs, cs, 56); g.fill(); g.lineWidth = 12; g.strokeStyle = rk > 0 ? '#' + L.hex : '#ffffff'; g.stroke();
    g.save(); rrect(g, -cs / 2 + 6, -cs / 2 + 6, cs - 12, cs - 12, 50); g.clip();
    const ls = cs * 0.72;
    if (Q.tier === 'FÁCIL') g.drawImage(logoCanvas(L, 512), -ls / 2, -ls / 2, ls, ls);
    else if (Q.tier === 'MEDIO') {
      g.drawImage(logoCanvas(L, 512, 'sil'), -ls / 2, -ls / 2, ls, ls);
      if (rk > 0) { g.globalAlpha = rke; g.drawImage(logoCanvas(L, 512), -ls / 2, -ls / 2, ls, ls); g.globalAlpha = 1; }
    } else if (Q.tier === 'DIFÍCIL') {
      const z = lerp(3.4, 1, rke), [zx, zy] = Q.zp;
      const ox = lerp((0.5 - zx) * ls * z, 0, rke), oy = lerp((0.5 - zy) * ls * z, 0, rke);
      g.drawImage(logoCanvas(L, 1024), -ls * z / 2 + ox, -ls * z / 2 + oy, ls * z, ls * z);
    } else {
      const res = Math.round(lerp(14, 512, Math.pow(rke, 3))), img = logoCanvas(L, 512), small = document.createElement('canvas');
      small.width = small.height = res; small.getContext('2d').drawImage(img, 0, 0, res, res);
      g.imageSmoothingEnabled = rk > 0.9; g.drawImage(small, -ls / 2, -ls / 2, ls, ls); g.imageSmoothingEnabled = true;
    }
    g.restore();
    if (rk > 0) { const k = easeBack((t - Q.tr) / 0.4); g.save(); g.translate(cs / 2 - 30, -cs / 2 + 30); g.scale(k, k);
      g.fillStyle = '#22c55e'; g.beginPath(); g.arc(0, 0, 52, 0, 7); g.fill(); g.lineWidth = 8; g.strokeStyle = '#fff'; g.stroke();
      g.strokeStyle = '#fff'; g.lineWidth = 12; g.lineCap = 'round'; g.beginPath(); g.moveTo(-22, 2); g.lineTo(-6, 18); g.lineTo(24, -16); g.stroke(); g.restore(); }
    g.restore();
    // nombre al revelar
    if (rk > 0) {
      const k = easeBack((t - Q.tr - 0.1) / 0.4); const ny = V ? 1395 : cy + cs / 2 + 70, nx = cx - out * W;
      g.save(); g.translate(nx, ny); g.scale(k, k);
      g.font = '900 64px Inter'; const w = Math.max(320, g.measureText(L.title.toUpperCase()).width + 100);
      const col = lum(L.hex) > 0.72 ? '#1a1a1a' : '#' + L.hex;
      g.fillStyle = col; rrect(g, -w / 2, -54, w, 108, 54); g.fill(); g.lineWidth = 8; g.strokeStyle = '#fff'; g.stroke();
      text(g, L.title.toUpperCase(), 0, 3, { size: 64, weight: 900, color: '#fff' });
      g.restore();
    }
    // HUD
    const rem = clamp(Q.tr - t, 0, Q.time), a = easeOut((t - Q.t0) / 0.3);
    g.save(); g.globalAlpha = a;
    if (V) {
      g.fillStyle = T.col; rrect(g, W / 2 - 250, 340, 240, 70, 35); g.fill(); text(g, Q.tier, W / 2 - 130, 376, { size: 36, weight: 900 });
      g.fillStyle = 'rgba(0,0,0,0.35)'; rrect(g, W / 2 + 10, 340, 240, 70, 35); g.fill(); text(g, `${Q.n}/${plan.count}`, W / 2 + 130, 376, { size: 36, weight: 900, font: 'Mono' });
    } else {
      g.fillStyle = T.col; rrect(g, W - 520, 50, 250, 76, 38); g.fill(); text(g, Q.tier, W - 395, 89, { size: 38, weight: 900 });
      g.fillStyle = 'rgba(0,0,0,0.35)'; rrect(g, W - 255, 50, 195, 76, 38); g.fill(); text(g, `${Q.n}/${plan.count}`, W - 157, 89, { size: 36, weight: 900, font: 'Mono' });
    }
    // temporizador circular
    const tx = V ? W / 2 : W * 0.8, ty = V ? 1640 : 560, tr = V ? 120 : 165;
    const frac = rem / Q.time, col = frac > 0.5 ? '#22c55e' : frac > 0.25 ? '#facc15' : '#ef4444';
    g.fillStyle = 'rgba(0,0,0,0.35)'; g.beginPath(); g.arc(tx, ty, tr + 18, 0, 7); g.fill();
    g.lineWidth = 26; g.strokeStyle = 'rgba(255,255,255,0.15)'; g.beginPath(); g.arc(tx, ty, tr - 10, 0, 7); g.stroke();
    g.strokeStyle = col; g.lineCap = 'round'; g.beginPath(); g.arc(tx, ty, tr - 10, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * frac); g.stroke();
    if (rem > 0) { const beat = 1 + 0.12 * Math.max(0, (rem % 1) - 0.8) * 5; g.save(); g.translate(tx, ty); g.scale(beat, beat);
      text(g, `${Math.ceil(rem)}`, 0, 8, { size: V ? 130 : 170, weight: 900, font: 'Mono', color: rem <= 2 ? '#fca5a5' : '#fff' }); g.restore(); }
    else text(g, '✓', tx, ty + 8, { size: V ? 130 : 170, weight: 900, color: '#4ade80' });
    if (!V) text(g, T.how, tx, ty + tr + 80, { size: 38, weight: 900, color: '#e9d5ff', stroke: 8 });
    g.restore();
  }

  function frame(g, t, f, ev) {
    background(g, t);
    const seg = [...plan.segs].reverse().find(s => t >= s.t0) || plan.segs[0];
    const once = (tt, type, extra = {}) => { if (f === Math.round(tt * 30)) ev.push({ t: tt, type, ...extra }); };
    for (const s of plan.segs) {
      if (s.type === 'q') { once(s.t0, 'swoosh'); for (let k = 0; k < Math.ceil(s.time); k++) once(s.tq + k, 'tick', { hi: s.time - k <= 2 }); once(s.tr, 'ding'); }
      if (s.type === 'tier' || s.type === 'outro') once(s.t0 + 0.1, 'levelup');
    }
    if (seg.type === 'intro') {
      const k = easeBack(t / 0.5), out = clamp((t - seg.t1 + 0.4) / 0.4, 0, 1);
      g.save(); g.globalAlpha = 1 - out; g.translate(W / 2, H * (V ? 0.33 : 0.34)); g.scale(k, k);
      text(g, 'ADIVINA EL', 0, -100, { size: V ? 120 : 130, weight: 900, stroke: 20 });
      text(g, 'LOGO', 0, 50, { size: V ? 230 : 230, weight: 900, stroke: 26, color: '#facc15' });
      g.restore();
      const show = opts.logos['FÁCIL'].slice(0, 6);
      show.forEach((L, i) => { const a = easeBack((t - 0.45 - i * 0.09) / 0.3); if (a <= 0) return;
        const x = W / 2 + (i - 2.5) * (V ? 165 : 220), y = H * (V ? 0.6 : 0.72) + Math.sin(t * 3 + i) * 10, s = (V ? 130 : 160) * a;
        g.globalAlpha = 1 - out; g.fillStyle = '#fbfaf7'; rrect(g, x - s * 0.65, y - s * 0.65, s * 1.3, s * 1.3, 28 * a); g.fill();
        g.drawImage(logoCanvas(L, 256), x - s / 2, y - s / 2, s, s); g.globalAlpha = 1; });
      text(g, V ? '¿Los aciertas en 3 segundos?' : `${plan.count} logos · de fácil a IMPOSIBLE`, W / 2, H * (V ? 0.7 : 0.88), { size: V ? 56 : 54, weight: 900, stroke: 12, alpha: clamp((t - 1.3) / 0.3, 0, 1) * (1 - out) });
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
      text(g, '¿CUÁNTOS', 0, -90, { size: 120, weight: 900, stroke: 20 });
      text(g, 'ACERTASTE?', 0, 40, { size: 130, weight: 900, stroke: 20, color: '#facc15' });
      text(g, 'Escribe tu puntuación en los comentarios', 0, 160, { size: V ? 42 : 50, weight: 800, stroke: 10 });
      g.restore();
    }
  }
  return { plan, frame };
}
