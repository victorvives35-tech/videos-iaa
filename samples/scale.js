// Muestra 3: comparativa de alturas (de una persona al Burj Khalifa).
import { W, H, mulberry, clamp, lerp, easeOut, easeInOut, easeBack, rrect, text, vignette } from './lib.js';
export const DUR = 10;

const GROUND = H * 0.86;
// h = altura (m), w = anchura visual (m)
const ITEMS = [
  { name: 'Persona', h: 1.75, w: 0.6, draw: person, col: '#f59e0b' },
  { name: 'Casa', h: 9, w: 10, draw: house, col: '#f87171' },
  { name: 'Estatua de la Libertad', h: 93, w: 30, draw: liberty, col: '#34d399' },
  { name: 'Torre Eiffel', h: 330, w: 125, draw: eiffel, col: '#fb923c' },
  { name: 'Empire State', h: 443, w: 60, draw: empire, col: '#a78bfa' },
  { name: 'Burj Khalifa', h: 828, w: 80, draw: burj, col: '#38bdf8' },
];
// tiempos: cada objeto se presenta en su instante
const T0 = 0.7, STEP = 1.55;
ITEMS.forEach((it, i) => it.t = T0 + i * STEP);
let x = 0; ITEMS.forEach((it, i) => { if (i) x += ITEMS[i - 1].w / 2 + it.w / 2 + Math.max(2, it.h * 0.35); it.x = x; });

export function init() {
  const rnd = mulberry(11);
  const clouds = Array.from({ length: 40 }, () => ({ x: rnd() * 2400 - 300, y: 160 + Math.pow(rnd(), 1.3) * 1400, s: 8 + rnd() * 60, a: 0.5 + rnd() * 0.4 }));
  const birds = Array.from({ length: 6 }, () => ({ x: rnd() * 40 - 10, y: 12 + rnd() * 20 }));
  const city = Array.from({ length: 220 }, (_, i) => ({ x: -200 + i * 6 + rnd() * 4, h: 6 + Math.pow(rnd(), 3) * 70, w: 4 + rnd() * 5 }));
  return { clouds, birds, city };
}

// cámara: centro (m) y escala (px por metro), interpoladas en log entre objetos
function camAt(t) {
  let i = 0; while (i < ITEMS.length - 1 && t > ITEMS[i + 1].t) i++;
  const a = ITEMS[i], b = ITEMS[Math.min(i + 1, ITEMS.length - 1)];
  const u = a === b ? 0 : easeInOut((t - a.t - 0.55) / (b.t - a.t - 0.55));
  const sA = H * 0.6 / a.h, sB = H * 0.6 / b.h;
  const s = Math.exp(lerp(Math.log(sA), Math.log(sB), u));
  // en el último, sigue alejándose un poco
  const extra = i === ITEMS.length - 1 ? Math.exp(-0.06 * Math.max(0, t - a.t)) : 1;
  return { cx: lerp(a.x, b.x, u) + (i === ITEMS.length - 1 ? -ITEMS[i].h * 0.25 * easeOut((t - a.t) / 3) : 0), s: s * extra, i, u };
}

export function frame(g, t, f, st, ev) {
  const cam = camAt(t);
  const X = m => W * 0.55 + (m - cam.cx) * cam.s, Y = m => GROUND - m * cam.s;
  // cielo: más oscuro cuanto más alto se ve
  const topAlt = (GROUND) / cam.s;
  const k = clamp(Math.log10(topAlt) / 3.2, 0, 1);
  const sky = g.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, `hsl(${lerp(205, 228, k)},${lerp(80, 60, k)}%,${lerp(62, 22, k)}%)`);
  sky.addColorStop(0.75, `hsl(${lerp(200, 380, k) % 360},${lerp(85, 70, k)}%,${lerp(80, 62, k)}%)`);
  sky.addColorStop(1, `hsl(${lerp(40, 25, k)},90%,${lerp(85, 70, k)}%)`);
  g.fillStyle = sky; g.fillRect(0, 0, W, H);
  // sol
  const sg = g.createRadialGradient(W * 0.82, H * 0.62, 0, W * 0.82, H * 0.62, 260);
  sg.addColorStop(0, 'rgba(255,240,200,0.9)'); sg.addColorStop(0.2, 'rgba(255,200,120,0.5)'); sg.addColorStop(1, 'rgba(255,170,90,0)');
  g.fillStyle = sg; g.fillRect(0, 0, W, H);
  // nubes (en metros, con paralaje suave)
  for (const c of st.clouds) {
    const px = X(c.x + cam.cx * 0.3), py = Y(c.y), r = c.s * cam.s;
    if (r < 4 || py < -r || py > GROUND) continue;
    g.fillStyle = `rgba(255,255,255,${c.a * clamp(r / 30, 0, 1)})`;
    g.beginPath(); g.ellipse(px, py, r * 2.2, r * 0.6, 0, 0, 7); g.ellipse(px + r, py - r * 0.3, r * 1.2, r * 0.6, 0, 0, 7); g.fill();
  }
  // ciudad lejana (silueta)
  g.fillStyle = `rgba(60,50,90,${0.35 + k * 0.3})`;
  const cs = Math.min(cam.s, 2.2) * 0.8;
  for (const b of st.city) g.fillRect(W * 0.5 + (b.x - cam.cx * 0.04) * cs * 3, GROUND - b.h * cs, b.w * cs * 2, b.h * cs);
  // suelo
  const gr = g.createLinearGradient(0, GROUND, 0, H); gr.addColorStop(0, '#3f6b3a'); gr.addColorStop(1, '#22401f');
  g.fillStyle = gr; g.fillRect(0, GROUND, W, H - GROUND);
  g.fillStyle = 'rgba(255,255,255,0.08)'; g.fillRect(0, GROUND, W, 4);

  // objetos
  ITEMS.forEach((it, i) => {
    const appear = easeBack((t - it.t + 0.35) / 0.45);
    if (appear <= 0) return;
    const px = X(it.x), sc = it.h * cam.s;
    if (px + it.w * cam.s < -50 || px - it.w * cam.s > W + 50) return;
    g.save(); g.translate(px, GROUND); g.scale(1, appear);
    it.draw(g, it.w * cam.s, sc, t);
    g.restore();
    // línea de altura + etiqueta
    if (sc > 6) {
      const top = GROUND - sc * appear, la = clamp((t - it.t) / 0.4, 0, 1) * (i >= cam.i - 1 ? 1 : 0.5);
      g.save(); g.globalAlpha = la; g.setLineDash([10, 8]); g.strokeStyle = it.col; g.lineWidth = 3;
      g.beginPath(); g.moveTo(130, top); g.lineTo(px - it.w * cam.s * 0.5 - 10, top); g.stroke(); g.restore();
    }
  });
  // regla de altura a la izquierda
  g.fillStyle = 'rgba(10,12,30,0.55)'; g.fillRect(0, 0, 120, H);
  const span = GROUND / cam.s, raw = span / 6, p10 = Math.pow(10, Math.floor(Math.log10(raw)));
  const stepM = [1, 2, 5, 10].map(m => m * p10).find(v => v >= raw);
  for (let m = 0; m <= span; m += stepM) {
    const y = Y(m); g.fillStyle = 'rgba(255,255,255,0.8)'; g.fillRect(96, y - 1.5, 24, 3);
    text(g, m >= 1000 ? `${m / 1000} km` : `${+m.toFixed(1)} m`, 88, y, { size: 22, weight: 800, align: 'right', font: 'Mono' });
  }
  // tarjeta del objeto actual
  const cur = [...ITEMS].reverse().find(it => it.t - 0.2 <= t) || ITEMS[0];
  const ca = clamp((t - cur.t + 0.2) / 0.35, 0, 1);
  if (ca > 0) {
    const n = cur.h * easeOut((t - cur.t + 0.2) / 0.8);
    if (f === Math.round((cur.t - 0.2) * 30)) ev.push({ t: cur.t - 0.2, type: 'boom', i: ITEMS.indexOf(cur) });
    g.save(); g.translate(W * 0.55, 150); g.scale(easeBack(ca), easeBack(ca));
    g.fillStyle = 'rgba(10,12,30,0.78)'; rrect(g, -380, -88, 760, 176, 34); g.fill();
    g.lineWidth = 4; g.strokeStyle = cur.col; g.stroke();
    text(g, cur.name.toUpperCase(), 0, -34, { size: 46, weight: 900, italic: true });
    text(g, `${n < 10 ? n.toFixed(2) : Math.round(n)} m`, 0, 38, { size: 70, weight: 900, color: cur.col, font: 'Mono' });
    g.restore();
  }
  if (t < 0.9) text(g, '¿CÓMO DE ALTO ES...?', W * 0.55, H * 0.42, { size: 96, weight: 900, italic: true, stroke: 18, alpha: clamp(1 - (t - 0.5) / 0.4, 0, 1) });
  // contador de progreso
  g.fillStyle = 'rgba(10,12,30,0.6)'; rrect(g, W - 300, 40, 250, 70, 35); g.fill();
  text(g, `${Math.min(ITEMS.length, cam.i + 1)} / 50`, W - 175, 76, { size: 36, weight: 900, font: 'Mono' });
  vignette(g, 0.3);
}

// ---------- dibujos (origen en la base, w = ancho en px, h = alto en px)
function person(g, w, h) {
  const skin = '#f2c29b';
  g.fillStyle = '#1e3a8a'; g.beginPath(); g.roundRect(-w * 0.3, -h * 0.47, w * 0.27, h * 0.47, w * 0.08); g.roundRect(w * 0.03, -h * 0.47, w * 0.27, h * 0.47, w * 0.08); g.fill();
  g.fillStyle = '#111'; g.fillRect(-w * 0.34, -h * 0.03, w * 0.32, h * 0.03); g.fillRect(w * 0.02, -h * 0.03, w * 0.32, h * 0.03);
  g.fillStyle = '#ef4444'; g.beginPath(); g.roundRect(-w * 0.36, -h * 0.82, w * 0.72, h * 0.4, w * 0.18); g.fill();
  g.fillStyle = '#ef4444'; g.beginPath(); g.roundRect(-w * 0.52, -h * 0.8, w * 0.18, h * 0.34, w * 0.09); g.roundRect(w * 0.34, -h * 0.8, w * 0.18, h * 0.34, w * 0.09); g.fill();
  g.fillStyle = skin; g.beginPath(); g.arc(-w * 0.43, -h * 0.45, w * 0.09, 0, 7); g.arc(w * 0.43, -h * 0.45, w * 0.09, 0, 7); g.fill();
  g.beginPath(); g.arc(0, -h * 0.9, h * 0.095, 0, 7); g.fill();
  g.fillStyle = '#3b2314'; g.beginPath(); g.arc(0, -h * 0.92, h * 0.098, Math.PI, 0); g.fill();
  g.fillStyle = '#111'; g.beginPath(); g.arc(-h * 0.03, -h * 0.9, h * 0.011, 0, 7); g.arc(h * 0.03, -h * 0.9, h * 0.011, 0, 7); g.fill();
}
function house(g, w, h) {
  g.fillStyle = '#fde4c8'; g.fillRect(-w / 2, -h * 0.62, w, h * 0.62);
  g.fillStyle = '#b91c1c'; g.beginPath(); g.moveTo(-w * 0.58, -h * 0.6); g.lineTo(0, -h); g.lineTo(w * 0.58, -h * 0.6); g.fill();
  g.fillStyle = '#7c4a1e'; g.fillRect(-w * 0.08, -h * 0.32, w * 0.16, h * 0.32);
  g.fillStyle = '#93c5fd'; for (const sx of [-0.32, 0.18]) g.fillRect(w * sx, -h * 0.5, w * 0.14, h * 0.13);
}
function liberty(g, w, h) {
  g.fillStyle = '#a8a29e'; g.fillRect(-w * 0.5, -h * 0.5, w, h * 0.5);          // pedestal
  g.fillStyle = '#d6d3d1'; g.fillRect(-w * 0.38, -h * 0.53, w * 0.76, h * 0.04);
  g.fillStyle = '#5fa894';
  g.beginPath(); g.moveTo(-w * 0.2, -h * 0.53); g.lineTo(-w * 0.12, -h * 0.85); g.lineTo(w * 0.12, -h * 0.85); g.lineTo(w * 0.2, -h * 0.53); g.fill();
  g.beginPath(); g.arc(0, -h * 0.88, w * 0.07, 0, 7); g.fill();
  g.fillRect(w * 0.06, -h * 0.98, w * 0.05, h * 0.16);                           // brazo
  g.fillStyle = '#fbbf24'; g.beginPath(); g.arc(w * 0.085, -h * 0.99, w * 0.05, 0, 7); g.fill();
  g.fillStyle = '#5fa894'; for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(i * w * 0.03, -h * 0.93); g.lineTo(i * w * 0.05, -h * 0.97); g.lineTo(i * w * 0.03 + w * 0.01, -h * 0.93); g.fill(); }
}
function eiffel(g, w, h) {
  g.strokeStyle = '#6b4423'; g.fillStyle = '#7a5230'; g.lineWidth = Math.max(1, w * 0.012);
  const leg = s => { g.beginPath(); g.moveTo(s * w * 0.5, 0); g.quadraticCurveTo(s * w * 0.2, -h * 0.25, s * w * 0.06, -h * 0.75); g.lineTo(s * w * 0.025, -h * 0.75);
    g.quadraticCurveTo(s * w * 0.12, -h * 0.3, s * w * 0.32, 0); g.fill(); };
  leg(-1); leg(1);
  g.beginPath(); g.moveTo(-w * 0.3, -h * 0.12); g.quadraticCurveTo(0, -h * 0.3, w * 0.3, -h * 0.12); g.lineTo(w * 0.33, -h * 0.13); g.quadraticCurveTo(0, -h * 0.34, -w * 0.33, -h * 0.13); g.fill();
  g.fillRect(-w * 0.3, -h * 0.14, w * 0.6, h * 0.025); g.fillRect(-w * 0.14, -h * 0.39, w * 0.28, h * 0.02);
  g.beginPath(); g.moveTo(-w * 0.06, -h * 0.75); g.lineTo(-w * 0.012, -h * 0.97); g.lineTo(w * 0.012, -h * 0.97); g.lineTo(w * 0.06, -h * 0.75); g.fill();
  g.fillRect(-w * 0.004, -h, w * 0.008, h * 0.04);
  for (let i = 0; i < 14; i++) { const y = -h * (0.05 + i * 0.05), hw = w * 0.45 * Math.pow(1 - i / 15, 1.6); g.beginPath(); g.moveTo(-hw, y); g.lineTo(hw, y - h * 0.05); g.moveTo(hw, y); g.lineTo(-hw, y - h * 0.05); g.stroke(); }
}
function empire(g, w, h) {
  const tiers = [[1, 0.2], [0.8, 0.55], [0.62, 0.7], [0.45, 0.78], [0.32, 0.83], [0.2, 0.87]];
  let y0 = 0;
  for (const [fw, top] of tiers) {
    const gr = g.createLinearGradient(-w * fw / 2, 0, w * fw / 2, 0); gr.addColorStop(0, '#8b8fa3'); gr.addColorStop(0.5, '#c9cbd6'); gr.addColorStop(1, '#6b6f82');
    g.fillStyle = gr; g.fillRect(-w * fw / 2, -h * top, w * fw, h * top - y0); y0 = h * top;
  }
  g.fillStyle = '#d1d5db'; g.fillRect(-w * 0.025, -h, w * 0.05, h * 0.13);
  if (w > 40) { g.fillStyle = 'rgba(255,230,150,0.55)'; for (let yy = h * 0.05; yy < h * 0.75; yy += Math.max(4, h * 0.02)) for (let xx = -w * 0.4; xx < w * 0.4; xx += Math.max(4, w * 0.06)) if ((xx * 7 + yy * 3) % 5 > 2) g.fillRect(xx, -yy, Math.max(1, w * 0.02), Math.max(1, h * 0.006)); }
}
function burj(g, w, h) {
  const tiers = 9;
  for (let i = 0; i < tiers; i++) {
    const fw = 1 - i / tiers * 0.85, y1 = h * (i / tiers) * 0.78, y2 = h * ((i + 1) / tiers) * 0.78 + h * 0.02;
    const gr = g.createLinearGradient(-w * fw / 2, 0, w * fw / 2, 0); gr.addColorStop(0, '#5b7fa6'); gr.addColorStop(0.45, '#cfe3f5'); gr.addColorStop(1, '#3f5f85');
    g.fillStyle = gr; g.fillRect(-w * fw / 2, -y2, w * fw, y2 - y1);
  }
  g.fillStyle = '#b9d3ea'; g.beginPath(); g.moveTo(-w * 0.07, -h * 0.79); g.lineTo(0, -h); g.lineTo(w * 0.07, -h * 0.79); g.fill();
}
