// Utilidades comunes para las muestras (canvas 2D, 1920x1080).
export const W = 1920, H = 1080, FPS = 30;

export function mulberry(seed) {
  return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
export const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const easeOut = t => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
export const easeInOut = t => { t = clamp(t, 0, 1); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
export const easeBack = t => { t = clamp(t, 0, 1); const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };

// Banderas: franjas horizontales (h) o verticales (v) con pesos, más extras.
export const FLAGS = {
  ESP: { name: 'España', h: [['#AA151B', 1], ['#F1BF00', 2], ['#AA151B', 1]] },
  FRA: { name: 'Francia', v: [['#0055A4', 1], ['#FFFFFF', 1], ['#EF4135', 1]] },
  ITA: { name: 'Italia', v: [['#009246', 1], ['#FFFFFF', 1], ['#CE2B37', 1]] },
  ALE: { name: 'Alemania', h: [['#000000', 1], ['#DD0000', 1], ['#FFCE00', 1]] },
  ARG: { name: 'Argentina', h: [['#74ACDF', 1], ['#FFFFFF', 1], ['#74ACDF', 1]], sun: '#F6B40E' },
  COL: { name: 'Colombia', h: [['#FCD116', 2], ['#003893', 1], ['#CE1126', 1]] },
  POR: { name: 'Portugal', v: [['#006600', 2], ['#FF0000', 3]], dot: ['#FFE000', 0.4, 0.5, 0.2] },
  BEL: { name: 'Bélgica', v: [['#000000', 1], ['#FAE042', 1], ['#ED2939', 1]] },
  NED: { name: 'P. Bajos', h: [['#AE1C28', 1], ['#FFFFFF', 1], ['#21468B', 1]] },
  UCR: { name: 'Ucrania', h: [['#0057B7', 1], ['#FFD700', 1]] },
  JPN: { name: 'Japón', h: [['#FFFFFF', 1]], dot: ['#BC002D', 0.5, 0.5, 0.3] },
  MEX: { name: 'México', v: [['#006847', 1], ['#FFFFFF', 1], ['#CE1126', 1]], dot: ['#8C5A2B', 0.5, 0.5, 0.12] },
  IRL: { name: 'Irlanda', v: [['#169B62', 1], ['#FFFFFF', 1], ['#FF883E', 1]] },
  CIV: { name: 'Costa de Marfil', v: [['#F77F00', 1], ['#FFFFFF', 1], ['#009E60', 1]] },
  BRA: { name: 'Brasil', h: [['#009C3B', 1]], brazil: true },
  SWE: { name: 'Suecia', h: [['#006AA7', 1]], cross: '#FECC00' },
  PER: { name: 'Perú', v: [['#D91023', 1], ['#FFFFFF', 1], ['#D91023', 1]] },
  POL: { name: 'Polonia', h: [['#FFFFFF', 1], ['#DC143C', 1]] },
};

export function drawFlag(g, code, x, y, w, h) {
  const f = FLAGS[code];
  const stripes = f.h || f.v, total = stripes.reduce((a, s) => a + s[1], 0);
  let acc = 0;
  for (const [col, wt] of stripes) {
    g.fillStyle = col;
    if (f.h) g.fillRect(x, y + h * acc / total - 0.5, w, h * wt / total + 1);
    else g.fillRect(x + w * acc / total - 0.5, y, w * wt / total + 1, h);
    acc += wt;
  }
  if (f.sun) { g.fillStyle = f.sun; g.beginPath(); g.arc(x + w / 2, y + h / 2, h * 0.11, 0, 7); g.fill(); }
  if (f.dot) { const [c, cx, cy, r] = f.dot; g.fillStyle = c; g.beginPath(); g.arc(x + w * cx, y + h * cy, h * r, 0, 7); g.fill(); }
  if (f.cross) { g.fillStyle = f.cross; g.fillRect(x + w * 0.31, y, w * 0.13, h); g.fillRect(x, y + h * 0.42, w, h * 0.16); }
  if (f.brazil) {
    g.fillStyle = '#FFDF00'; g.beginPath(); g.moveTo(x + w * 0.08, y + h / 2); g.lineTo(x + w / 2, y + h * 0.1);
    g.lineTo(x + w * 0.92, y + h / 2); g.lineTo(x + w / 2, y + h * 0.9); g.fill();
    g.fillStyle = '#002776'; g.beginPath(); g.arc(x + w / 2, y + h / 2, h * 0.22, 0, 7); g.fill();
  }
}

export function rrect(g, x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, r); }

export function text(g, s, x, y, { size = 48, weight = 800, color = '#fff', align = 'center', base = 'middle', stroke = 0, strokeColor = '#0b0b14', italic = false, font = 'Inter', alpha = 1, shadow = 0 } = {}) {
  g.save(); g.globalAlpha *= alpha;
  g.font = `${italic ? 'italic ' : ''}${weight} ${size}px ${font}`; g.textAlign = align; g.textBaseline = base;
  if (shadow) { g.shadowColor = 'rgba(0,0,0,0.45)'; g.shadowBlur = shadow; g.shadowOffsetY = shadow / 3; }
  if (stroke) { g.lineJoin = 'round'; g.lineWidth = stroke; g.strokeStyle = strokeColor; g.strokeText(s, x, y); g.shadowColor = 'transparent'; }
  g.fillStyle = color; g.fillText(s, x, y);
  g.restore();
}

export function vignette(g, amt = 0.45) {
  const r = g.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 1.05);
  r.addColorStop(0, 'rgba(0,0,0,0)'); r.addColorStop(1, `rgba(0,0,0,${amt})`);
  g.fillStyle = r; g.fillRect(0, 0, W, H);
}
