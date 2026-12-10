// Heavy overlay cards for the deep look (videos 114+): solid navy panels with thick borders, in the spirit of on-screen data cards.
// All draw on the 1080x1920 fx canvas; call them from the scene's overlays(t). They are opaque: place them where they do not cover faces.
import {clamp, easeOutBack, W} from './lib.js';
const rr = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
const num = (v, fmt) => fmt ? fmt(v) : String(v).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.'); // 1000 -> «1.000», 240000 -> «240.000» (es-ES does not group 4-digit numbers)
// dataCard: LABEL (small caps) + big animated number + unit (+ optional sub line). value: number (counts up from `from` in `dur` s) or string.
// opts: {x = W/2, y = 1250, label, unit, sub, from = 0, dur = 0.7, fmt, color = '#ffd21a' (number), border = '#ffffff', bg = '#171a45', rot = -0.035, size = 132}
export function dataCard(fx, t, t0, t1, value, {x = W / 2, y = 1250, label = null, unit = null, sub = null, from = 0, dur = 0.7, fmt = null, color = '#ffd21a', border = '#ffffff', bg = '#171a45', rot = -0.035, size = 132} = {}) {
  if (t < t0 || t > t1) return; const p = clamp((t - t0) / 0.2), out = clamp((t1 - t) / 0.14), k = clamp((t - t0) / dur);
  const txt = typeof value === 'number' ? num(Math.round(from + (value - from) * (1 - Math.pow(1 - k, 3))), fmt) : value, fin = typeof value === 'number' ? num(value, fmt) : value;
  const g = fx; g.save(); g.translate(x, y); g.rotate(rot); const s = easeOutBack(p) * out; g.scale(s, s); g.textAlign = 'center'; g.textBaseline = 'alphabetic';
  g.font = `800 ${size}px B`; const nw = Math.max(g.measureText(fin).width, g.measureText(txt).width); g.font = `800 ${Math.round(size * 0.42)}px B`; const uw = unit ? g.measureText(unit).width + 18 : 0;
  g.font = '800 40px B'; const lw = label ? g.measureText(label).width : 0; g.font = '700 34px B'; const sw = sub ? g.measureText(sub).width : 0;
  const w = Math.max(nw + uw, lw, sw) + 96, hTop = label ? 64 : 22, hNum = size * 0.92, hSub = sub ? 56 : 14, h = hTop + hNum + hSub, y0 = -h / 2;
  g.fillStyle = 'rgba(8,6,30,.45)'; rr(g, -w / 2 + 10, y0 + 14, w, h, 30); g.fill();
  g.fillStyle = bg; rr(g, -w / 2, y0, w, h, 30); g.fill(); g.lineWidth = 9; g.strokeStyle = border; rr(g, -w / 2, y0, w, h, 30); g.stroke();
  if (label) { g.font = '800 40px B'; g.fillStyle = '#ffffff'; g.fillText(label, 0, y0 + 56); }
  const by = y0 + hTop + hNum - size * 0.13; g.font = `800 ${size}px B`; g.fillStyle = color; g.fillText(txt, -uw / 2, by);
  if (unit) { g.font = `800 ${Math.round(size * 0.42)}px B`; g.fillStyle = '#ffffff'; g.textAlign = 'left'; g.fillText(unit, -uw / 2 + nw / 2 + 18, by - size * 0.04); g.textAlign = 'center'; }
  if (sub) { g.font = '700 34px B'; g.fillStyle = '#7fe3ff'; g.fillText(sub, 0, y0 + h - 22); }
  g.restore();
}
// darkStamp: slammed-on navy stamp with a thick coloured border and coloured text. kind: 'bad' (red ✗) | 'good' (green ✓) | 'info' (yellow, no icon).
export function darkStamp(fx, t, t0, t1, text, kind = 'bad', {x = W / 2, y = 1180, rot = null, size = 84} = {}) {
  if (t < t0 || t > t1) return; const q = clamp((t - t0) / 0.2), a = clamp((t1 - t) / 0.16), s = 2.1 - 1.1 * easeOutBack(q);
  const col = {bad: '#ff4d5e', good: '#3fe08a', info: '#ffd21a'}[kind] || kind, icon = kind === 'bad' ? '✗ ' : kind === 'good' ? '✓ ' : '';
  const g = fx; g.save(); g.globalAlpha = Math.min(q * 1.6, 1) * a; g.translate(x, y); g.rotate(rot ?? (kind === 'bad' ? -0.1 : -0.06)); g.scale(s, s);
  g.font = `800 ${size}px B`; const w = g.measureText(icon + text).width + 84, h = size * 1.6;
  g.fillStyle = 'rgba(8,6,30,.45)'; rr(g, -w / 2 + 9, -h / 2 + 12, w, h, 24); g.fill(); g.fillStyle = '#171a45'; rr(g, -w / 2, -h / 2, w, h, 24); g.fill();
  g.lineWidth = 11; g.strokeStyle = col; rr(g, -w / 2, -h / 2, w, h, 24); g.stroke(); g.fillStyle = col; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(icon + text, 0, size * 0.06); g.restore();
}
// darkPill: small navy label with a coloured dot (place, time, name...). Left-anchored at (x, y).
export function darkPill(fx, t, t0, t1, text, {x = 60, y = 300, dot = '#ffd21a', size = 44} = {}) {
  if (t < t0 || t > t1) return; const p = clamp((t - t0) / 0.18), a = clamp((t1 - t) / 0.14), g = fx; g.save(); g.globalAlpha = p * a; g.translate(x - (1 - easeOutBack(p)) * 60, y);
  g.font = `800 ${size}px B`; const w = g.measureText(text).width + size * 1.9, h = size * 1.55; g.fillStyle = '#171a45'; rr(g, 0, -h / 2, w, h, h / 2); g.fill(); g.lineWidth = 5; g.strokeStyle = '#ffffff'; rr(g, 0, -h / 2, w, h, h / 2); g.stroke();
  g.fillStyle = dot; g.beginPath(); g.arc(size * 0.72, 0, size * 0.24, 0, 7); g.fill(); g.fillStyle = '#ffffff'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(text, size * 1.22, size * 0.06); g.restore();
}
