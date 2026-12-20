import { W, H, clamp, backOut, easeOut, seg } from './core.js';

export const FONT = '"Montserrat", sans-serif';
export const COL = { white: '#ffffff', yellow: '#ffd21f', red: '#ff3b30', green: '#3ddc5a', blue: '#3fa9ff', orange: '#ff9a1f' };

// ---------- word captions (one word at a time, karaoke-style pop) ----------
export function makeCaptions(words, keywords = {}, { y = 330, size = 132 } = {}) {
  const kw = {};
  for (const [k, c] of Object.entries(keywords)) kw[k.toLowerCase()] = c;
  const clean = w => w.replace(/[^\p{L}\p{N}'’-]/gu, '');
  return (g, t) => {
    let i = -1;
    for (let j = 0; j < words.length; j++) { if (words[j].s <= t + 0.02) i = j; else break; }
    if (i < 0) return;
    const w = words[i];
    const next = words[i + 1];
    const end = next ? Math.min(next.s, w.e + 0.6) : w.e + 0.8;
    if (t > end) return;
    const txt = clean(w.w).toUpperCase();
    if (!txt) return;
    const color = kw[clean(w.w).toLowerCase()] || COL.white;
    const k = backOut(clamp((t - w.s) / 0.16));
    const sc = 0.55 + 0.45 * k;
    g.save();
    g.translate(W / 2, y); g.scale(sc, sc);
    let fs = size; g.font = `900 ${fs}px ${FONT}`;
    while (g.measureText(txt).width > W * 0.86 && fs > 60) { fs -= 6; g.font = `900 ${fs}px ${FONT}`; }
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.lineJoin = 'round'; g.miterLimit = 2;
    g.shadowColor = 'rgba(0,0,0,0.45)'; g.shadowBlur = 18; g.shadowOffsetY = 8;
    g.lineWidth = fs * 0.2; g.strokeStyle = '#111'; g.strokeText(txt, 0, 0);
    g.shadowColor = 'transparent';
    g.fillStyle = color; g.fillText(txt, 0, 0);
    g.restore();
  };
}

// ---------- icons ----------
export function bubble(g, x, y, k, kind = '!', col = COL.red, r = 46) {
  if (k <= 0) return;
  g.save(); g.translate(x, y); g.scale(k, k);
  g.shadowColor = 'rgba(0,0,0,0.35)'; g.shadowBlur = 12; g.shadowOffsetY = 5;
  g.fillStyle = '#fff'; g.beginPath(); g.arc(0, 0, r + 7, 0, 7); g.fill();
  g.shadowColor = 'transparent';
  g.fillStyle = col; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill();
  g.fillStyle = '#fff'; g.strokeStyle = '#fff'; g.lineCap = 'round'; g.lineJoin = 'round';
  if (kind === '!') { g.font = `900 ${r * 1.5}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('!', 0, 4); }
  else if (kind === '?') { g.font = `900 ${r * 1.4}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('?', 0, 4); }
  else if (kind === 'check') { g.lineWidth = r * 0.28; g.beginPath(); g.moveTo(-r * .45, 0); g.lineTo(-r * .1, r * .35); g.lineTo(r * .5, -r * .35); g.stroke(); }
  else if (kind === 'x') { g.lineWidth = r * 0.28; g.beginPath(); g.moveTo(-r * .38, -r * .38); g.lineTo(r * .38, r * .38); g.moveTo(r * .38, -r * .38); g.lineTo(-r * .38, r * .38); g.stroke(); }
  else if (kind === 'clock') {
    g.lineWidth = r * 0.13; g.beginPath(); g.arc(0, 0, r * 0.62, 0, 7); g.stroke();
    const a = (performance.now ? 0 : 0); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -r * 0.42); g.moveTo(0, 0); g.lineTo(r * 0.3, r * 0.12); g.stroke();
  }
  else if (kind === 'zz') { g.font = `900 ${r * 0.9}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('...', 0, -4); }
  g.restore();
}

// laughing "HA HA" text floating
export function floatText(g, x, y, text, k, col = COL.yellow, size = 60, rot = -0.15) {
  if (k <= 0) return;
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(k, k);
  g.font = `900 ${size}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineJoin = 'round'; g.lineWidth = size * 0.22; g.strokeStyle = '#111'; g.strokeText(text, 0, 0);
  g.fillStyle = col; g.fillText(text, 0, 0); g.restore();
}

// circular picture-in-picture from an image source (canvas)
export function circleInset(g, src, x, y, r, k, sx, sy, sw, sh) {
  if (k <= 0) return;
  g.save(); g.translate(x, y); g.scale(k, k);
  g.shadowColor = 'rgba(0,0,0,0.4)'; g.shadowBlur = 24; g.shadowOffsetY = 10;
  g.fillStyle = '#fff'; g.beginPath(); g.arc(0, 0, r + 12, 0, 7); g.fill();
  g.shadowColor = 'transparent';
  g.beginPath(); g.arc(0, 0, r, 0, 7); g.clip();
  g.drawImage(src, sx, sy, sw, sh, -r, -r, 2 * r, 2 * r);
  g.restore();
  g.save(); g.translate(x, y); g.scale(k, k); g.lineWidth = 6; g.strokeStyle = '#1b1b1b'; g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke(); g.restore();
}

function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
export { rr };

// info card: {title, rows:[{icon:'check'|'x'|'num', text, sub, col}]}
export function card(g, t, t0, spec, { x = W / 2, y = 980, w = 860 } = {}) {
  const k = clamp((t - t0) / 0.35); if (k <= 0) return;
  const sc = backOut(k);
  const rowH = 150, head = 120, h = head + spec.rows.length * rowH + 30;
  g.save(); g.translate(x, y); g.scale(sc, sc); g.translate(-w / 2, -h / 2);
  g.shadowColor = 'rgba(0,0,0,0.35)'; g.shadowBlur = 30; g.shadowOffsetY = 12;
  g.fillStyle = '#fff'; rr(g, 0, 0, w, h, 34); g.fill(); g.shadowColor = 'transparent';
  g.fillStyle = spec.color || '#1f6fd1'; rr(g, 0, 0, w, head, 34); g.fill(); g.fillRect(0, head - 34, w, 34);
  g.fillStyle = '#fff'; g.font = `900 58px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(spec.title, w / 2, head / 2 + 3);
  spec.rows.forEach((r, i) => {
    const rk = clamp((t - t0 - 0.3 - i * (spec.stagger ?? 0.5)) / 0.3); if (rk <= 0) return;
    const yy = head + 30 + i * rowH + rowH / 2 - 15;
    g.globalAlpha = rk;
    bubble(g, 90, yy, backOut(rk), r.icon || 'check', r.col || COL.green, 44);
    g.fillStyle = '#16202c'; g.textAlign = 'left'; g.font = `900 50px ${FONT}`; g.fillText(r.text, 165, yy - (r.sub ? 18 : 0));
    if (r.sub) { g.fillStyle = '#5b6672'; g.font = `700 32px ${FONT}`; g.fillText(r.sub, 167, yy + 32); }
    g.globalAlpha = 1;
  });
  g.restore();
}

// big label pill (e.g., "LEVEL 3")
export function pill(g, text, x, y, k, bg = '#ffd21f', fg = '#111', size = 54) {
  if (k <= 0) return;
  g.save(); g.translate(x, y); g.scale(k, k);
  g.font = `900 ${size}px ${FONT}`; const tw = g.measureText(text).width; const pw = tw + size * 1.1, ph = size * 1.55;
  g.shadowColor = 'rgba(0,0,0,0.35)'; g.shadowBlur = 16; g.shadowOffsetY = 6;
  g.fillStyle = bg; rr(g, -pw / 2, -ph / 2, pw, ph, ph / 2); g.fill(); g.shadowColor = 'transparent';
  g.lineWidth = 6; g.strokeStyle = '#111'; g.stroke();
  g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 0, 3); g.restore();
}

// arrow on screen
export function arrow(g, x1, y1, x2, y2, k, col = COL.red, w = 26) {
  if (k <= 0) return;
  const xe = x1 + (x2 - x1) * k, ye = y1 + (y2 - y1) * k, a = Math.atan2(ye - y1, xe - x1);
  g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
  for (const [c, lw] of [['#111', w + 12], [col, w]]) {
    g.strokeStyle = c; g.fillStyle = c; g.lineWidth = lw;
    g.beginPath(); g.moveTo(x1, y1); g.lineTo(xe - Math.cos(a) * w, ye - Math.sin(a) * w); g.stroke();
    const hs = lw * 1.6; g.beginPath(); g.moveTo(xe + Math.cos(a) * lw * 0.3, ye + Math.sin(a) * lw * 0.3);
    g.lineTo(xe - Math.cos(a - 0.6) * hs, ye - Math.sin(a - 0.6) * hs); g.lineTo(xe - Math.cos(a + 0.6) * hs, ye - Math.sin(a + 0.6) * hs); g.closePath(); g.fill();
  }
  g.restore();
}

// vignette + flash helpers
export function flash(g, t, t0, d = 0.25, col = '255,255,255') { const k = 1 - seg(t, t0, t0 + d); if (t < t0 || k <= 0) return; g.fillStyle = `rgba(${col},${0.85 * k})`; g.fillRect(0, 0, W, H); }
export function vignette(g, s = 0.28) {
  const gr = g.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, H * 0.75);
  gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, `rgba(0,0,0,${s})`); g.fillStyle = gr; g.fillRect(0, 0, W, H);
}

// phrase captions: groups of up to 3 words (break on punctuation), active word highlighted
export function makePhraseCaptions(words, { y = 360, size = 104, maxWords = 3, maxChars = 16, hi = COL.yellow, emph = {} } = {}) {
  const clean = w => w.replace(/[^\p{L}\p{N}'’?-]/gu, '');
  const chunks = []; let cur = [];
  words.forEach((w, i) => {
    cur.push(i);
    const txt = cur.map(j => clean(words[j].w)).join(' ');
    const punct = /[.,?!…]$/.test(w.w) || /\.\.\.$/.test(w.w);
    const next = words[i + 1];
    const gap = next ? next.s - w.e : 9;
    if (punct || cur.length >= maxWords || txt.length >= maxChars || gap > 0.35 || !next) { chunks.push(cur); cur = []; }
  });
  const E = {}; for (const [k, c] of Object.entries(emph)) E[k.toLowerCase()] = c;
  return (g, t) => {
    let ci = -1;
    for (let c = 0; c < chunks.length; c++) if (words[chunks[c][0]].s <= t + 0.03) ci = c;
    if (ci < 0) return;
    const ch = chunks[ci], last = words[ch[ch.length - 1]], nxt = chunks[ci + 1];
    const end = nxt ? Math.min(words[nxt[0]].s, last.e + 0.45) : last.e + 0.7;
    if (t > end) return;
    const t0 = words[ch[0]].s, k = backOut(clamp((t - t0) / 0.18)), fade = clamp((end - t) / 0.08);
    const toks = ch.map(j => ({ j, txt: clean(words[j].w).toUpperCase() }));
    let fs = size; g.font = `900 ${fs}px ${FONT}`;
    const space = () => fs * 0.28;
    const width = () => toks.reduce((a, o) => a + g.measureText(o.txt).width, 0) + space() * (toks.length - 1);
    while (width() > W * 0.88 && fs > 56) { fs -= 4; g.font = `900 ${fs}px ${FONT}`; }
    const tw = width();
    g.save(); g.globalAlpha = fade; g.translate(W / 2, typeof y === 'function' ? y(t) : y); g.scale(0.7 + 0.3 * k, 0.7 + 0.3 * k);
    g.textBaseline = 'middle'; g.textAlign = 'left'; g.lineJoin = 'round';
    let x = -tw / 2;
    for (const o of toks) {
      const w = words[o.j], active = t >= w.s - 0.02 && (o.j === ch[ch.length - 1] ? true : t < words[o.j + 1].s - 0.02);
      const ww = g.measureText(o.txt).width;
      const col = active ? (E[o.txt.toLowerCase()] || hi) : '#ffffff';
      const sc = active ? 1 + 0.08 * (1 - clamp((t - w.s) / 0.15)) : 1;
      g.save(); g.translate(x + ww / 2, 0); g.scale(sc, sc);
      g.shadowColor = 'rgba(0,0,0,0.5)'; g.shadowBlur = 16; g.shadowOffsetY = 7;
      g.lineWidth = fs * 0.2; g.strokeStyle = '#111'; g.strokeText(o.txt, -ww / 2, 0);
      g.shadowColor = 'transparent'; g.fillStyle = col; g.fillText(o.txt, -ww / 2, 0);
      g.restore();
      x += ww + space();
    }
    g.restore();
  };
}
