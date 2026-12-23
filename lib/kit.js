// Utilidades comunes de animación (sin dependencias). Todo es función del tiempo t en segundos.
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const invlerp = (a, b, x) => clamp((x - a) / (b - a));
export const remap = (x, a, b, c, d) => lerp(c, d, invlerp(a, b, x));
export const ease = {
  linear: t => t,
  inQuad: t => t * t, outQuad: t => 1 - (1 - t) * (1 - t), inOutQuad: t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2,
  inCubic: t => t * t * t, outCubic: t => 1 - Math.pow(1 - t, 3), inOutCubic: t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2,
  outQuart: t => 1 - Math.pow(1 - t, 4), outExpo: t => t === 1 ? 1 : 1 - Math.pow(2, -10 * t), inExpo: t => t === 0 ? 0 : Math.pow(2, 10 * t - 10),
  outBack: (t, s = 1.70158) => 1 + (s + 1) * Math.pow(t - 1, 3) + s * Math.pow(t - 1, 2),
  outElastic: t => t === 0 ? 0 : t === 1 ? 1 : Math.pow(2, -10 * t) * Math.sin((t * 10 - .75) * (2 * Math.PI) / 3) + 1,
  outBounce: t => { const n = 7.5625, d = 2.75; if (t < 1 / d) return n * t * t; if (t < 2 / d) return n * (t -= 1.5 / d) * t + .75; if (t < 2.5 / d) return n * (t -= 2.25 / d) * t + .9375; return n * (t -= 2.625 / d) * t + .984375; },
};
// progreso 0..1 de un tramo que empieza en `start` y dura `dur`, con easing
export const seg = (t, start, dur, fn = ease.outCubic) => fn(clamp((t - start) / dur));
// pulso 0→1→0 entre a y b (sube en `up` s, baja en `down` s)
export const pulse = (t, a, b, up = .2, down = .2) => clamp((t - a) / up) * clamp((b - t) / down);
export function rng(seed = 1) { let s = seed >>> 0; return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let x = Math.imul(s ^ s >>> 15, 1 | s); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; }; }
// ruido de valor 1D/2D suave y determinista (para temblores de cámara, parpadeos, etc.)
const h2 = (x, y, s) => { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 1274126177); n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967296; };
export function noise2(x, y = 0, seed = 0) { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi; const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf); return lerp(lerp(h2(xi, yi, seed), h2(xi + 1, yi, seed), u), lerp(h2(xi, yi + 1, seed), h2(xi + 1, yi + 1, seed), u), v); }
export function fbm(x, y = 0, seed = 0, oct = 4) { let a = .5, f = 1, s = 0, n = 0; for (let i = 0; i < oct; i++) { s += a * noise2(x * f, y * f, seed + i * 17); n += a; a *= .5; f *= 2; } return s / n; }
export async function loadFonts(specs) { await Promise.all(specs.map(s => document.fonts.load(s))); await document.fonts.ready; }
export const fetchJSON = async (u) => (await fetch(u)).json();

// Subtítulos tipo Short. words = [{w, t0, t1}] (de build/voz/*.json). Agrupa en trozos cortos y resalta la palabra activa.
export class Captions {
  constructor(words, { parent = document.body, maxChars = 16, maxWords = 3, y = '70%', size = 84, color = '#fff', hi = '#FFE14A', upper = true, font = 'Montserrat', weight = 900, offset = 0, hold = .25 } = {}) {
    this.o = { hi, hold }; this.chunks = []; let cur = [];
    const flush = () => { if (cur.length) { this.chunks.push({ t0: cur[0].t0, t1: cur[cur.length - 1].t1, words: cur }); cur = []; } };
    for (const w0 of words) { const w = { ...w0, t0: w0.t0 + offset, t1: w0.t1 + offset }; const len = cur.reduce((a, c) => a + c.w.length + 1, 0) + w.w.length;
      if (cur.length && (len > maxChars || cur.length >= maxWords || w.t0 - cur[cur.length - 1].t1 > .45)) flush(); cur.push(w); if (/[.!?…]$/.test(w.w)) flush(); }
    flush();
    this.el = document.createElement('div');
    this.el.style.cssText = `position:absolute;left:0;right:0;top:${y};transform:translateY(-50%);text-align:center;z-index:50;pointer-events:none;font:${weight} ${size}px ${font},Inter,sans-serif;color:${color};${upper ? 'text-transform:uppercase;' : ''}letter-spacing:-.01em;line-height:1.05;padding:0 70px;-webkit-text-stroke:14px #000;paint-order:stroke fill;text-shadow:0 8px 0 rgba(0,0,0,.35)`;
    parent.appendChild(this.el); this.cur = -1;
  }
  update(t) {
    let idx = -1; for (let i = 0; i < this.chunks.length; i++) { const c = this.chunks[i]; const end = Math.min(c.t1 + this.o.hold, this.chunks[i + 1] ? this.chunks[i + 1].t0 : 1e9); if (t >= c.t0 - .03 && t < end) idx = i; }
    if (idx !== this.cur) { this.cur = idx; this.el.innerHTML = idx < 0 ? '' : this.chunks[idx].words.map(w => `<span style="display:inline-block;margin:0 .12em">${w.w}</span>`).join(''); }
    if (idx < 0) return; const c = this.chunks[idx]; const k = ease.outBack(clamp((t - c.t0 + .03) / .14)); this.el.style.transform = `translateY(-50%) scale(${lerp(.82, 1, k)})`; this.el.style.opacity = clamp((t - c.t0 + .03) / .06);
    [...this.el.children].forEach((s, i) => { const w = c.words[i]; s.style.color = (t >= w.t0 - .02 && t < w.t1 + .08) ? this.o.hi : ''; });
  }
}
