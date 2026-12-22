// Flat graphic patterns for the clean look (canvas textures, no photos): wallpaper, floors, fabrics.
// Every function returns a THREE.CanvasTexture (sRGB, repeating); set tex.repeat.set(nx, ny) = surface size / tile size in metres.
import * as THREE from 'three';
const mk = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); draw(g, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t; };
const circ = (g, x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
export const pat = {
  // polka dots on a half-drop grid
  dots: (bg, fg, {r = 0.11} = {}) => mk(256, 256, (g, w) => { g.fillStyle = bg; g.fillRect(0, 0, w, w); g.fillStyle = fg; [[64, 64], [192, 192], [-64, 192], [320, 64]].forEach(([x, y]) => circ(g, x, y, r * w)); }),
  // n stripes per tile; vertical by default
  stripes: (a, b, {n = 2, horizontal = false, ratio = 0.5} = {}) => mk(256, 256, (g, w) => { g.fillStyle = a; g.fillRect(0, 0, w, w); g.fillStyle = b; const s = w / n;
    for (let i = 0; i < n; i++) horizontal ? g.fillRect(0, i * s, w, s * ratio) : g.fillRect(i * s, 0, s * ratio, w); }),
  checker: (a, b) => mk(256, 256, (g, w) => { g.fillStyle = a; g.fillRect(0, 0, w, w); g.fillStyle = b; g.fillRect(0, 0, w / 2, w / 2); g.fillRect(w / 2, w / 2, w / 2, w / 2); }),
  // square tiles with a thin grout line
  tiles: (base, grout, {n = 2, line = 0.03} = {}) => mk(256, 256, (g, w) => { g.fillStyle = grout; g.fillRect(0, 0, w, w); g.fillStyle = base; const s = w / n, l = line * s;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) g.fillRect(i * s + l, j * s + l, s - 2 * l, s - 2 * l); }),
  // floorboards: n boards per tile, staggered joints, two close tones
  planks: (a, b, line, {n = 4} = {}) => mk(512, 512, (g, w) => { const s = w / n; for (let i = 0; i < n; i++) { g.fillStyle = i % 2 ? a : b; g.fillRect(0, i * s, w, s); g.fillStyle = line; g.fillRect(0, i * s, w, 3);
    g.fillRect((i * 197 + 90) % w, i * s, 3, s); } }),
  bricks: (base, mortar, {rows = 4} = {}) => mk(512, 512, (g, w) => { g.fillStyle = mortar; g.fillRect(0, 0, w, w); g.fillStyle = base; const h = w / rows, bw = w / 2, m = 5;
    for (let r = 0; r < rows; r++) for (let i = -1; i < 3; i++) g.fillRect(i * bw + (r % 2 ? bw / 2 : 0) + m, r * h + m, bw - 2 * m, h - 2 * m); }),
  // five-petal flowers scattered on a half-drop grid (retro wallpaper)
  flowers: (bg, petal, centre = '#ffd95e', {r = 0.07} = {}) => mk(256, 256, (g, w) => { g.fillStyle = bg; g.fillRect(0, 0, w, w);
    [[64, 64], [192, 192], [-64, 192], [320, 64]].forEach(([x, y]) => { g.fillStyle = petal; for (let k = 0; k < 5; k++) circ(g, x + Math.cos(k * 1.2566) * r * w, y + Math.sin(k * 1.2566) * r * w, r * w * 0.72); g.fillStyle = centre; circ(g, x, y, r * w * 0.55); }); }),
  // diamonds / rhombus tiles
  diamonds: (a, b) => mk(256, 256, (g, w) => { g.fillStyle = a; g.fillRect(0, 0, w, w); g.fillStyle = b; g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w, w / 2); g.lineTo(w / 2, w); g.lineTo(0, w / 2); g.fill(); }),
  // free drawing: draw(g, w, h) on a w x h canvas
  custom: (w, h, draw) => mk(w, h, draw),
};
