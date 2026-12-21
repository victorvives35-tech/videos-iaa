// 2D overlay drawn on top of the 3D render: labels with hand-drawn arrows, fades, vignette.
import { W, H, clamp, ease, lerp } from './core.js';

export const FONT = 'Inter, "Inter Display", system-ui, sans-serif';

export class Overlay {
  constructor() { this.q = []; this.fade = 0; this.fadeColor = '#000'; this.vignette = 0.28; }
  begin() { this.q.length = 0; this.fade = 0; this.fadeColor = '#000'; }
  add(fn) { this.q.push(fn); }
  /**
   * Lowercase bold label that pops in, optionally with a curved arrow.
   * o: { text, x, y, size, t, t0, t1, arrowTo:[x,y], arrowFrom:[dx,dy] (offset from text centre), bend, color, align, rot }
   */
  label(o) {
    const { text, x, y, size = 84, t, t0 = 0, t1 = 1e9, color = '#ffffff', align = 'center', rot = 0 } = o;
    if (t < t0 || t > t1 + 0.2) return;
    const a = clamp((t - t0) / 0.22), out = clamp((t - t1) / 0.2);
    const sc = ease.outBack(a) * (1 - out), alpha = clamp(a * 3) * (1 - out);
    this.q.push((c) => {
      c.save(); c.globalAlpha = alpha;
      c.translate(x, y); c.rotate(rot); c.scale(sc, sc);
      c.font = `900 ${size}px ${FONT}`; c.textAlign = align; c.textBaseline = 'middle';
      c.lineJoin = 'round'; c.shadowColor = 'rgba(0,0,0,0.45)'; c.shadowBlur = size * 0.22; c.shadowOffsetY = size * 0.06;
      c.strokeStyle = 'rgba(20,16,40,0.55)'; c.lineWidth = size * 0.1; c.strokeText(text, 0, 0);
      c.shadowColor = 'transparent'; c.fillStyle = color; c.fillText(text, 0, 0);
      c.restore();
      if (o.arrowTo) {
        const pr = ease.outCubic(clamp((t - t0 - 0.12) / 0.3)) * (1 - out);
        if (pr <= 0.01) return;
        const af = o.arrowFrom || [0, size * 0.75];
        const x0 = x + af[0], y0 = y + af[1], [x2, y2] = o.arrowTo, bend = o.bend ?? 0.28;
        const mx = (x0 + x2) / 2, my = (y0 + y2) / 2, dx = x2 - x0, dy = y2 - y0;
        const cx = mx - dy * bend, cy = my + dx * bend;
        // partial quadratic curve (0..pr)
        const q = (u) => [(1 - u) * (1 - u) * x0 + 2 * (1 - u) * u * cx + u * u * x2, (1 - u) * (1 - u) * y0 + 2 * (1 - u) * u * cy + u * u * y2];
        c.save(); c.globalAlpha = alpha; c.lineCap = 'round'; c.lineJoin = 'round';
        const draw = (lw, col) => {
          c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.moveTo(x0, y0);
          const n = 24; for (let i = 1; i <= n; i++) { const p = q(pr * i / n); c.lineTo(p[0], p[1]); } c.stroke();
          const e = q(pr), b = q(Math.max(0, pr - 0.06)); const ang = Math.atan2(e[1] - b[1], e[0] - b[0]), hl = size * 0.36 * clamp(pr * 2);
          c.beginPath(); c.moveTo(e[0] - Math.cos(ang - 0.55) * hl, e[1] - Math.sin(ang - 0.55) * hl); c.lineTo(e[0], e[1]); c.lineTo(e[0] - Math.cos(ang + 0.55) * hl, e[1] - Math.sin(ang + 0.55) * hl); c.stroke();
        };
        draw(size * 0.2, 'rgba(20,16,40,0.35)'); draw(size * 0.11, color);
        c.restore();
      }
    });
  }
  /** composite: 3D canvas + queued drawings + vignette + fade */
  compose(ctx, glCanvas) {
    ctx.globalAlpha = 1; ctx.drawImage(glCanvas, 0, 0, W, H);
    if (this.vignette > 0) {
      if (!this._vg) { const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.45, W / 2, H / 2, H * 1.05); g.addColorStop(0, 'rgba(10,8,30,0)'); g.addColorStop(1, 'rgba(10,8,30,1)'); this._vg = g; }
      ctx.globalAlpha = this.vignette; ctx.fillStyle = this._vg; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1;
    }
    for (const fn of this.q) fn(ctx);
    if (this.fade > 0.001) { ctx.globalAlpha = clamp(this.fade); ctx.fillStyle = this.fadeColor; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
  }
}

/** The assistant's face: two pill eyes + a smile that never, ever goes away. */
export function drawAIFace(c, cx, cy, s, o = {}) {
  const col = o.color || '#63f5e1', blink = o.blink || 0, wink = o.wink || 0;
  c.save(); c.lineCap = 'round'; c.shadowColor = col; c.shadowBlur = s * 0.35; c.fillStyle = col; c.strokeStyle = col;
  const ex = s * 0.34, ew = s * 0.17, eh = s * 0.42;
  for (const sd of [-1, 1]) {
    const hgt = eh * (1 - 0.88 * Math.max(blink, sd > 0 ? wink : 0));
    c.beginPath(); c.roundRect(cx + sd * ex - ew / 2, cy - s * 0.22 - hgt / 2, ew, hgt, ew / 2); c.fill();
  }
  c.lineWidth = s * 0.11; c.beginPath(); c.arc(cx, cy + s * 0.12, s * 0.34, Math.PI * 0.16, Math.PI * 0.84); c.stroke();
  c.restore();
}
