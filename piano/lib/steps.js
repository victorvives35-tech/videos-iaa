// UI for the "absurd instructions" format: numbered step pill, ✗ ERROR / ✓ FINALMENTE stamps.
import {clamp, easeOutBack, W, H} from '/lib/lib.js';

function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }

// numbered step label at the bottom, e.g. ① PLANCHAR UNA SANDÍA
export function stepPill(fx, t, t0, t1, n, text, {y = 1540, color = '#ffc928'} = {}) {
  if (t < t0 || t > t1) return; const a = clamp((t - t0) / 0.18) * clamp((t1 - t) / 0.15), s = 0.8 + 0.2 * easeOutBack(clamp((t - t0) / 0.3));
  const g = fx; g.save(); g.globalAlpha = a; g.translate(W / 2, y); g.scale(s, s); g.font = '800 46px B'; const tw = g.measureText(text).width, w = tw + 150, h = 84;
  g.shadowColor = 'rgba(0,0,0,.35)'; g.shadowBlur = 18; g.shadowOffsetY = 6; g.fillStyle = '#14233b'; rr(g, -w / 2, -h / 2, w, h, 42); g.fill(); g.shadowBlur = 0; g.shadowOffsetY = 0;
  g.lineWidth = 5; g.strokeStyle = '#ffffff'; rr(g, -w / 2, -h / 2, w, h, 42); g.stroke();
  g.fillStyle = color; g.beginPath(); g.arc(-w / 2 + 48, 0, 30, 0, 7); g.fill(); g.fillStyle = '#14233b'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '800 40px B'; g.fillText(String(n), -w / 2 + 48, 3);
  g.fillStyle = '#ffffff'; g.font = '800 46px B'; g.textAlign = 'left'; g.fillText(text, -w / 2 + 96, 4); g.restore();
}

// rotated rubber stamp: kind = 'error' | 'ok'
export function stamp(fx, t, t0, t1, text, kind = 'error', {x = W / 2, y = 1180} = {}) {
  if (t < t0 || t > t1) return; const q = clamp((t - t0) / 0.22), a = clamp((t1 - t) / 0.2); const s = 2.2 - 1.2 * easeOutBack(q);
  const col = kind === 'error' ? '#e63946' : '#2ecc71', icon = kind === 'error' ? '✗' : '✓';
  const g = fx; g.save(); g.globalAlpha = Math.min(q * 1.5, 1) * a; g.translate(x, y); g.rotate(kind === 'error' ? -0.12 : -0.08); g.scale(s, s);
  g.font = '800 92px B'; const tw = g.measureText(icon + ' ' + text).width, w = tw + 90, h = 150;
  g.fillStyle = 'rgba(255,255,255,.92)'; rr(g, -w / 2, -h / 2, w, h, 22); g.fill(); g.lineWidth = 12; g.strokeStyle = col; rr(g, -w / 2, -h / 2, w, h, 22); g.stroke();
  g.lineWidth = 4; rr(g, -w / 2 + 14, -h / 2 + 14, w - 28, h - 28, 14); g.stroke();
  g.fillStyle = col; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(icon + ' ' + text, 0, 6); g.restore();
}

// little comic speech bubble with big text (e.g. "¡ACHÍS!", "Bonjour!")
export function shout(fx, t, t0, t1, x, y, text, {size = 70, bg = '#ffffff', fg = '#14233b'} = {}) {
  if (t < t0 || t > t1) return; const s = easeOutBack(clamp((t - t0) / 0.25)) * clamp((t1 - t) / 0.15);
  const g = fx; g.save(); g.translate(x, y); g.scale(s, s); g.font = `800 ${size}px B`; const w = g.measureText(text).width + 70, h = size * 1.6;
  g.fillStyle = bg; g.strokeStyle = '#14233b'; g.lineWidth = 8; rr(g, -w / 2, -h / 2, w, h, h / 2); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(-20, h / 2 - 4); g.lineTo(-44, h / 2 + 40); g.lineTo(10, h / 2 - 4); g.closePath(); g.fill(); g.stroke(); g.fillRect(-24, h / 2 - 12, 38, 12);
  g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 0, 4); g.restore();
}
