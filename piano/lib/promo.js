// Retention helpers: cold-open teaser with rewind, big gold counters, CTA banner.
import {clamp, easeOutBack, W, H} from '/lib/lib.js';

// Big gold number with unit, like "28.000 km/h". value: number (animated) or string. y in px.
export function bigCounter(fx, t, t0, t1, value, unit, {y = 1260, from = 0, dur = 0.7, sub = null, fmt = null} = {}) {
  if (t < t0 || t > t1) return; const p = clamp((t - t0) / 0.18), out = clamp((t1 - t) / 0.15), k = clamp((t - t0) / dur);
  let txt = typeof value === 'number' ? Math.round(from + (value - from) * (1 - Math.pow(1 - k, 3))) : value;
  if (typeof txt === 'number') txt = fmt ? fmt(txt) : txt.toLocaleString('es-ES').replace(/ /g, '.');
  const s = easeOutBack(p) * out; fx.save(); fx.translate(W / 2, y); fx.scale(s, s);
  fx.font = '800 150px B'; fx.textAlign = 'center'; fx.textBaseline = 'alphabetic';
  const uw = unit ? (fx.font = '800 54px B', fx.measureText(unit).width) : 0; fx.font = '800 150px B'; const nw = fx.measureText(txt).width;
  const total = nw + (unit ? uw + 22 : 0), x0 = -total / 2;
  fx.lineJoin = 'round'; fx.lineWidth = 22; fx.strokeStyle = 'rgba(20,14,40,.85)'; fx.strokeText(txt, x0 + nw / 2, 0);
  const g = fx.createLinearGradient(0, -120, 0, 10); g.addColorStop(0, '#fff3a0'); g.addColorStop(.5, '#ffd21a'); g.addColorStop(1, '#ff9a1a');
  fx.fillStyle = g; fx.fillText(txt, x0 + nw / 2, 0);
  if (unit) { fx.font = '800 54px B'; fx.lineWidth = 12; fx.strokeText(unit, x0 + nw + 22 + uw / 2, -8); fx.fillStyle = '#fff'; fx.fillText(unit, x0 + nw + 22 + uw / 2, -8); }
  if (sub) { fx.font = '700 34px B'; const sw = fx.measureText(sub).width + 40; fx.fillStyle = '#ff3d6e'; fx.beginPath(); fx.roundRect(-sw / 2, 22, sw, 52, 10); fx.fill(); fx.fillStyle = '#fff'; fx.fillText(sub, 0, 60); }
  fx.restore();
}

// CTA pill "➤ ENVÍASELO A ..." (top)
export function ctaBanner(fx, t, t0, t1, text) {
  if (t < t0 || t > t1) return; const p = clamp((t - t0) / 0.25), s = easeOutBack(p) * clamp((t1 - t) / 0.15);
  fx.save(); fx.translate(W / 2, 560); fx.scale(s, s); fx.font = '800 46px B'; const w = fx.measureText(text).width + 120;
  fx.fillStyle = '#ff3d6e'; fx.strokeStyle = '#fff'; fx.lineWidth = 6; fx.beginPath(); fx.roundRect(-w / 2, -48, w, 96, 48); fx.fill(); fx.stroke();
  fx.fillStyle = '#fff'; fx.textAlign = 'center'; fx.textBaseline = 'middle'; fx.fillText('➤  ' + text, 0, 2); fx.restore();
}

// Wrap window.renderAt with a cold-open: plays the climax for a moment, then rewinds to the start ("⏪ REW").
// Shifts window.__audio by `len` and extends window.__TOTAL.
export function applyTeaser({climax, len = 1.6, hold = 0.85, label = '¿CÓMO HA ACABADO AQUÍ?'}) {
  const inner = window.renderAt; const fx = document.getElementById('fx').getContext('2d');
  const cap = document.getElementById('cap'), labs = document.getElementById('labs'), bar = document.getElementById('bar');
  window.renderAt = function (t) {
    if (t >= len) { cap.style.visibility = 'visible'; return inner(t - len); }
    const rew = t > hold; const u = rew ? (t - hold) / (len - hold) : 0;
    const st = rew ? (climax + hold) * (1 - Math.pow(u, 0.7)) : climax + t;
    inner(st); cap.style.visibility = 'hidden'; labs.innerHTML = ''; bar.style.width = '0px';
    // overlays (drawn after inner render)
    if (rew) { fx.fillStyle = 'rgba(20,10,40,.25)'; fx.fillRect(0, 0, W, H);
      for (let i = 0; i < 9; i++) { const y = ((t * 2600 + i * 230) % (H + 80)) - 40; fx.fillStyle = 'rgba(255,255,255,.10)'; fx.fillRect(0, y, W, 10 + (i % 3) * 6); }
      fx.save(); fx.font = '800 92px B'; fx.fillStyle = '#fff'; fx.strokeStyle = 'rgba(0,0,0,.6)'; fx.lineWidth = 12; fx.textAlign = 'left'; fx.strokeText('◀◀ REW', 70, 300); fx.fillText('◀◀ REW', 70, 300); fx.restore(); }
    else { const p = clamp(t / 0.2); fx.save(); fx.translate(W / 2, 420); fx.scale(easeOutBack(p), easeOutBack(p)); fx.font = '800 64px B'; const w = fx.measureText(label).width + 80;
      fx.fillStyle = '#ffd21a'; fx.strokeStyle = '#1a1a2e'; fx.lineWidth = 8; fx.beginPath(); fx.roundRect(-w / 2, -60, w, 110, 26); fx.fill(); fx.stroke();
      fx.fillStyle = '#1a1a2e'; fx.textAlign = 'center'; fx.textBaseline = 'middle'; fx.fillText(label, 0, -4); fx.restore();
      fx.save(); fx.font = '700 34px monospace'; fx.fillStyle = '#ff3a3a'; fx.fillText('● REC', 70, 300); fx.restore(); }
  };
  window.__TOTAL = +(window.__TOTAL + len).toFixed(2);
  window.__audio = window.__audio.map(e => ({...e, t: e.t + len})).concat([{f: 'sfx/boom.mp3', t: 0.05, v: 0.45}, {f: 'sfx/rewind.wav', t: hold - 0.02, v: 0.9}, {f: 'sfx/whoop.wav', t: len - 0.08, v: 0.35}]);
}
