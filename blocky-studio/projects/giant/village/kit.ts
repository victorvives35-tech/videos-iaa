// Building kit: collects boxes, cylinders and blobs into a few merged meshes (one per texture), with vertex colours and
// texture coordinates measured in studs, so a whole street costs about a dozen draw calls.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { rng } from "../core/rng";
import { fieldFromCanvas, noiseField, reliefMaterial, stoneCells } from "../tex/relief";
import { makeCanvas, noiseCanvas } from "../tex/textures";

type G = CanvasRenderingContext2D;
const S = 512, cl = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
const grey = (v: number) => `rgb(${cl(v)},${cl(v)},${cl(v)})`;
const paint = (fn: (g: G, r: () => number) => void, seed: number, size = S) => { const { canvas, ctx } = makeCanvas(size); fn(ctx, rng(seed)); return canvas; };
/** broad brushy variation over a drawing: keeps flat colours from looking like plastic */
const weather = (g: G, seed: number, amount: number, cells = 6) => {
  const n = noiseField(g.canvas.width, seed, cells, 5), W = g.canvas.width, im = g.getImageData(0, 0, W, W);
  for (let i = 0; i < W * W; i++) { const k = 1 + (n.data[i] - 0.5) * 2 * amount; for (let c = 0; c < 3; c++) im.data[i * 4 + c] = cl(im.data[i * 4 + c] * k); }
  g.putImageData(im, 0, 0);
};

/** texture name -> [canvas painter, studs per tile, relief strength]. Mostly light greys: the vertex colour tints them */
const DRAW: Record<string, { tile: number; strength: number; rough?: number; draw: () => HTMLCanvasElement }> = {
  flat: { tile: 6, strength: 0.5, draw: () => paint((g) => { g.fillStyle = grey(244); g.fillRect(0, 0, S, S); weather(g, 3, 0.05); }, 1) },
  plaster: { tile: 9, strength: 1.4, draw: () => paint((g, r) => {
    g.fillStyle = grey(236); g.fillRect(0, 0, S, S);
    for (let i = 0; i < 260; i++) { g.strokeStyle = `rgba(${r() < 0.5 ? "255,255,255" : "120,110,100"},${0.05 + r() * 0.1})`; g.lineWidth = 4 + r() * 12; const x = r() * S, y = r() * S; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 40 * (r() - 0.5), y + 30 * (r() - 0.5), x + 80 * (r() - 0.5), y + 40 * (r() - 0.5)); g.stroke(); }
    weather(g, 8, 0.09);
  }, 2) },
  siding: { tile: 7.2, strength: 3, draw: () => paint((g, r) => {
    const n = 8, h = S / n;
    for (let i = 0; i < n; i++) {
      const v = 232 + r() * 18, gr = g.createLinearGradient(0, i * h, 0, i * h + h);
      gr.addColorStop(0, grey(v * 0.62)); gr.addColorStop(0.1, grey(v * 0.95)); gr.addColorStop(0.86, grey(v)); gr.addColorStop(1, grey(v * 0.8));
      g.fillStyle = gr; g.fillRect(0, i * h, S, h);
      for (let k = 0; k < 16; k++) { g.strokeStyle = `rgba(90,80,75,${0.05 + r() * 0.1})`; g.lineWidth = 1 + r() * 2; const y = i * h + 8 + r() * (h - 16), x = r() * S; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 40 + r() * 150, y + (r() - 0.5) * 3); g.stroke(); }
      const x = r() * S; g.fillStyle = "rgba(60,50,45,.45)"; g.fillRect(x, i * h, 3, h);
    }
    weather(g, 12, 0.06);
  }, 3) },
  brick: { tile: 7, strength: 3, draw: () => paint((g, r) => {
    g.fillStyle = "#e9dccb"; g.fillRect(0, 0, S, S);
    const rows = 12, cols = 5, h = S / rows, w = S / cols;
    for (let y = 0; y < rows; y++) for (let x = -1; x <= cols; x++) {
      const c = new THREE.Color("#b5503a").offsetHSL((r() - 0.5) * 0.02, (r() - 0.5) * 0.12, (r() - 0.5) * 0.12);
      const X = (x + (y % 2) / 2) * w + 4, Y = y * h + 3.5;
      g.fillStyle = "#" + c.getHexString(); g.beginPath(); g.roundRect(X, Y, w - 8, h - 7, 5); g.fill();
      g.fillStyle = "rgba(255,230,210,.16)"; g.fillRect(X + 4, Y + 2, w - 16, 5); g.fillStyle = "rgba(60,10,10,.18)"; g.fillRect(X + 4, Y + h - 14, w - 16, 5);
    }
    weather(g, 14, 0.1);
  }, 4) },
  block: { tile: 9, strength: 3.4, draw: () => paint((g, r) => {
    g.fillStyle = grey(120); g.fillRect(0, 0, S, S);
    const rows = 5, h = S / rows;
    for (let y = 0; y < rows; y++) { const cuts = [0, 0.3 + r() * 0.12, 0.62 + r() * 0.12]; const off = r();
      for (let k = 0; k < 3; k++) for (const wrap of [-1, 0, 1]) {
        const x0 = (cuts[k] + off + wrap) * S, x1 = ((cuts[k + 1] ?? 1) + off + wrap) * S; if (x1 < 0 || x0 > S) continue;
        const v = 205 + ((k * 37 + y * 53) % 40); g.fillStyle = grey(v); g.beginPath(); g.roundRect(x0 + 5, y * h + 5, x1 - x0 - 10, h - 10, 12); g.fill();
        g.strokeStyle = "rgba(255,255,255,.5)"; g.lineWidth = 5; g.beginPath(); g.moveTo(x0 + 16, y * h + 10); g.lineTo(x1 - 16, y * h + 10); g.stroke();
      } }
    weather(g, 16, 0.14, 8);
  }, 5) },
  shingle: { tile: 7, strength: 4, draw: () => paint((g, r) => {
    g.fillStyle = grey(90); g.fillRect(0, 0, S, S);
    const rows = 8, cols = 8, h = S / rows, w = S / cols;
    for (let y = -1; y < rows; y++) for (let x = -1; x <= cols; x++) {
      const v = 178 + r() * 66, X = (x + (y & 1) / 2) * w, Y = y * h, gr = g.createLinearGradient(0, Y, 0, Y + h * 1.25);
      gr.addColorStop(0, grey(v * 0.55)); gr.addColorStop(0.35, grey(v)); gr.addColorStop(0.9, grey(v * 1.06)); gr.addColorStop(1, grey(v * 0.8));
      g.fillStyle = gr; g.beginPath(); g.roundRect(X + 2, Y, w - 4, h * 1.22, [0, 0, 20, 20]); g.fill(); g.strokeStyle = "rgba(20,10,10,.45)"; g.lineWidth = 3; g.stroke();
    }
    weather(g, 18, 0.1);
  }, 6) },
  wood: { tile: 5, strength: 2.6, draw: () => paint((g, r) => {
    const n = 5, w = S / n;
    for (let i = 0; i < n; i++) {
      const v = 205 + r() * 45; g.fillStyle = grey(v); g.fillRect(i * w, 0, w, S);
      for (let k = 0; k < 26; k++) { g.strokeStyle = `rgba(${r() < 0.7 ? "60,35,20" : "255,240,220"},${0.06 + r() * 0.16})`; g.lineWidth = 1 + r() * 3; const x = i * w + r() * w; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + (r() - 0.5) * 14, S * 0.3, x + (r() - 0.5) * 14, S * 0.7, x, S); g.stroke(); }
      if (r() < 0.7) { const kx = i * w + w * (0.3 + r() * 0.4), ky = r() * S; g.strokeStyle = "rgba(60,35,20,.4)"; for (let q = 4; q < 16; q += 4) { g.lineWidth = 2; g.beginPath(); g.ellipse(kx, ky, q * 0.6, q, 0, 0, 7); g.stroke(); } }
      g.fillStyle = "rgba(30,15,8,.7)"; g.fillRect(i * w, 0, 4, S);
    }
  }, 7) },
  floor: { tile: 11, strength: 1.6, rough: 0.5, draw: () => paint((g, r) => {
    const n = 7, h = S / n;
    for (let i = 0; i < n; i++) { let x = -r() * 200; while (x < S) { const w = 170 + r() * 150, v = 196 + r() * 54; g.fillStyle = grey(v); g.fillRect(x, i * h, w, h);
      for (let k = 0; k < 10; k++) { g.strokeStyle = `rgba(70,40,20,${0.05 + r() * 0.1})`; g.lineWidth = 1 + r() * 2; const y = i * h + r() * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + w, y + (r() - 0.5) * 6); g.stroke(); }
      g.fillStyle = "rgba(40,20,10,.6)"; g.fillRect(x, i * h, 3, h); x += w; } g.fillRect(0, i * h, S, 3); }
  }, 9) },
  paper: { tile: 5, strength: 0.4, draw: () => paint((g) => {
    g.fillStyle = grey(240); g.fillRect(0, 0, S, S); g.fillStyle = "rgba(120,110,130,.12)"; for (let i = 0; i < 4; i++) g.fillRect(i * 128, 0, 64, S);
    g.fillStyle = "rgba(255,255,255,.8)"; for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { const X = x * 128 + 96, Y = y * 128 + 64; for (let k = 0; k < 5; k++) { g.beginPath(); g.arc(X + Math.cos(k * 1.257) * 11, Y + Math.sin(k * 1.257) * 11, 7, 0, 7); g.fill(); } }
  }, 4) },
  tiles: { tile: 6, strength: 2, rough: 0.3, draw: () => paint((g, r) => { g.fillStyle = grey(190); g.fillRect(0, 0, S, S); for (let y = 0; y < 6; y++) for (let x = 0; x < 6; x++) { g.fillStyle = grey(236 + r() * 16); g.beginPath(); g.roundRect(x * S / 6 + 3, y * S / 6 + 3, S / 6 - 6, S / 6 - 6, 6); g.fill(); } }, 6) },
  hay: { tile: 4, strength: 3, draw: () => paint((g, r) => { g.fillStyle = "#d9a838"; g.fillRect(0, 0, S, S); for (let i = 0; i < 2600; i++) { g.strokeStyle = ["#f4d26a", "#c08a24", "#e8bc4a", "#a8741c"][Math.floor(r() * 4)]; g.lineWidth = 1.5 + r() * 2.5; const x = r() * S, y = r() * S, a = (r() - 0.5) * 1.1; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 46, y + Math.sin(a) * 46); g.stroke(); } }, 5) },
  leaf: { tile: 3.4, strength: 3, draw: () => paint((g, r) => { g.fillStyle = grey(170); g.fillRect(0, 0, S, S); for (let i = 0; i < 1500; i++) { g.fillStyle = grey(150 + r() * 105); g.save(); g.translate(r() * S, r() * S); g.rotate(r() * 7); g.beginPath(); g.ellipse(0, 0, 15, 8, 0, 0, 7); g.fill(); g.restore(); } }, 15) },
  rock: { tile: 16, strength: 5, draw: () => {
    const size = 1024, { height, id } = stoneCells(size, 77, 7, { aspect: 1.5, joint: 0.05, dome: 0.9 }) as any, c = noiseCanvas({ size, seed: 31, dark: "#a9a9a4", light: "#ffffff", baseCells: 10, octaves: 6, contrast: 1.5, grain: 0.12 }), g = c.getContext("2d")!, im = g.getImageData(0, 0, size, size), h = height.data ?? height;
    for (let i = 0; i < size * size; i++) { const k = 0.62 + 0.38 * Math.min(1, h[i] * 2.2) + (((id[i] * 7919) % 17) / 17 - 0.5) * 0.12; for (let q = 0; q < 3; q++) im.data[i * 4 + q] = cl(im.data[i * 4 + q] * k); }
    g.putImageData(im, 0, 0); return c; } },
};

const mats = new Map<string, THREE.MeshStandardMaterial>();
/** materials are kept for the whole video: their canvases are slow to paint, and a freed texture is uploaded again on its next use */
export const kitMaterial = (name: string) => {
  let m = mats.get(name);
  if (!m) {
    const d = DRAW[name], c = d.draw();
    m = reliefMaterial(c, fieldFromCanvas(c), { repeat: [1, 1], strength: d.strength, cavity: 0.04, roughness: d.rough ?? 0.85 });
    m.vertexColors = true; mats.set(name, m);
  }
  return m;
};
const special = {
  glass: () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.12, metalness: 0.25, emissive: "#ffffff", emissiveIntensity: 0.05 }),
  glow: () => new THREE.MeshBasicMaterial({ vertexColors: true }),
};

const kept = new Map<string, THREE.Material>();
const shared = (n: keyof typeof special) => { let m = kept.get(n); if (!m) kept.set(n, (m = special[n]())); return m; };

const cobble = () => {   // irregular flagstones with bevelled edges and dark joints
  const size = 1024, cells = stoneCells(size, 41, 9, { aspect: 1.15, joint: 0.07, dome: 0.32, jitter: 0.95 }) as any, h: Float32Array = cells.height.data ?? cells.height, id: Int32Array = cells.id;
  const { canvas, ctx } = makeCanvas(size), im = ctx.createImageData(size, size), n = noiseField(size, 9, 24, 4), pal = ["#f6e8c8", "#ead8b4", "#fdf2d8", "#e0cfae", "#f0dcb8"].map((q) => new THREE.Color(q).convertLinearToSRGB());
  for (let i = 0; i < size * size; i++) { const p = pal[Math.abs(id[i] * 31) % 5], f = Math.min(1, h[i] / 0.16), k = (0.34 + 0.66 * f) * (0.88 + n.data[i] * 0.24) * 255; im.data[i * 4] = cl(p.r * k); im.data[i * 4 + 1] = cl(p.g * k); im.data[i * 4 + 2] = cl(p.b * k); im.data[i * 4 + 3] = 255; }
  ctx.putImageData(im, 0, 0);
  return reliefMaterial(canvas, { data: h, size }, { repeat: [1, 1], strength: 7, cavity: 0.1, roughness: 0.75 });
};
const lawn = () => {
  const size = 1024, { canvas, ctx: g } = makeCanvas(size), r = rng(6);
  g.drawImage(noiseCanvas({ size, seed: 4, dark: "#4e9a2c", light: "#74c23c", baseCells: 5, octaves: 5, contrast: 1.5 }), 0, 0);
  for (let i = 0; i < 9000; i++) { g.strokeStyle = ["rgba(150,220,80,.5)", "rgba(40,110,30,.45)", "rgba(110,190,60,.55)"][Math.floor(r() * 3)]; g.lineWidth = 2 + r() * 2.5; const x = r() * size, y = r() * size; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + (r() - 0.5) * 8, y - 10, x + (r() - 0.5) * 18, y - 14 - r() * 16); g.stroke(); }
  return reliefMaterial(canvas, fieldFromCanvas(canvas), { repeat: [1, 1], strength: 2.2, cavity: 0.02, roughness: 0.95 });
};
const sandy = () => { const c = noiseCanvas({ size: 1024, seed: 14, dark: "#e8c98a", light: "#ffeebc", baseCells: 12, octaves: 6, contrast: 1.3, grain: 0.16 }); return reliefMaterial(c, fieldFromCanvas(c), { repeat: [1, 1], strength: 3, cavity: 0.02, roughness: 0.95 }); };
const grounds = new Map<string, THREE.MeshStandardMaterial>();
/** a flat piece of ground with texture coordinates in studs */
export const groundPlane = (kind: "cobble" | "lawn" | "sand", x: number, z: number, w: number, d: number, y: number, tile: number, tint = "#ffffff") => {
  let m = grounds.get(kind); if (!m) grounds.set(kind, (m = { cobble, lawn, sand: sandy }[kind]()));
  const mat = tint === "#ffffff" ? m : Object.assign(m.clone(), { color: new THREE.Color(tint) });
  const g = new THREE.PlaneGeometry(w, d), uv = g.getAttribute("uv"); for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) * w) / tile, (uv.getY(i) * d) / tile);
  const mesh = new THREE.Mesh(g, mat); mesh.rotation.x = -Math.PI / 2; mesh.position.set(x, y, z); mesh.receiveShadow = true; return mesh;
};

export type Tex = keyof typeof DRAW | "glass" | "glow";
type P3 = [number, number, number];
const white = new THREE.Color("#fff");
export class Kit {
  private parts = new Map<string, THREE.BufferGeometry[]>();
  /** texture repeats per unit, for things that are scaled up afterwards */
  constructor(private uvs = 1) {}
  base = new THREE.Matrix4();
  readonly m = new THREE.Matrix4();   // where the thing being built stands
  private push(tex: string, g0: THREE.BufferGeometry, p: P3, rot: P3, color: string, gain = 1, stud = true) {
    const g = g0.index ? g0.toNonIndexed() : g0, pos = g.getAttribute("position"), nor = g.getAttribute("normal"), n = pos.count, uv = new Float32Array(n * 2), col = new Float32Array(n * 3);
    const tile = (DRAW[tex]?.tile ?? 5) / this.uvs, c = new THREE.Color(color).multiplyScalar(gain);
    for (let i = 0; i < n; i++) {
      const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i), ax = Math.abs(nor.getX(i)), ay = Math.abs(nor.getY(i)), az = Math.abs(nor.getZ(i));
      const ox = stud ? p[0] : 0, oy = stud ? p[1] : 0, oz = stud ? p[2] : 0;
      if (ay > ax && ay > az) { uv[i * 2] = (x + ox) / tile; uv[i * 2 + 1] = -(z + oz) / tile; } else if (ax > az) { uv[i * 2] = (z + oz) / tile; uv[i * 2 + 1] = (y + oy) / tile; } else { uv[i * 2] = (x + ox) / tile; uv[i * 2 + 1] = (y + oy) / tile; }
      col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
    }
    const o = new THREE.BufferGeometry(); o.setAttribute("position", pos.clone()); o.setAttribute("normal", nor.clone()); o.setAttribute("uv", new THREE.BufferAttribute(uv, 2)); o.setAttribute("color", new THREE.BufferAttribute(col, 3));
    const q = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...rot)).setPosition(...p); o.applyMatrix4(q.premultiply(this.m));
    // one mesh per texture and 26-stud cell, so that whatever is outside the view or the shadow box is skipped
    const cell = `${tex}|${Math.floor(this.m.elements[12] / 26)}|${Math.floor(this.m.elements[14] / 26)}`;
    if (!this.parts.has(cell)) this.parts.set(cell, []); this.parts.get(cell)!.push(o);
  }
  box(tex: Tex, p: P3, s: P3, color = "#ffffff", rot: P3 = [0, 0, 0], gain = 1) { this.push(tex as string, new THREE.BoxGeometry(...s), p, rot, color, gain, !rot[0] && !rot[1] && !rot[2]); }
  soft(tex: Tex, p: P3, s: P3, color = "#ffffff", rot: P3 = [0, 0, 0], r = 0.12) { this.push(tex as string, new RoundedBoxGeometry(...s, 1, Math.min(r, ...s.map((v) => v * 0.45))), p, rot, color, 1, false); }
  cyl(tex: Tex, p: P3, r0: number, r1: number, h: number, color = "#ffffff", seg = 12, rot: P3 = [0, 0, 0], gain = 1) { this.push(tex as string, new THREE.CylinderGeometry(r1, r0, h, seg), p, rot, color, gain, false); }
  ball(tex: Tex, p: P3, r: number, color = "#ffffff", detail = 2, squash: P3 = [1, 1, 1], gain = 1) { this.push(tex as string, new THREE.IcosahedronGeometry(r, detail).scale(...squash), p, [0, 0, 0], color, gain, false); }
  /** triangular wall: width w, height h, thickness d, standing on p */
  gable(tex: Tex, p: P3, w: number, h: number, d: number, color: string, ry = 0) {
    const s = new THREE.Shape([new THREE.Vector2(-w / 2, 0), new THREE.Vector2(w / 2, 0), new THREE.Vector2(0, h)]);
    this.push(tex as string, new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }).translate(0, 0, -d / 2), p, [0, ry, 0], color, 1, false);
  }
  at(x: number, y: number, z: number, ry = 0, s = 1) { this.m.makeRotationY(ry).setPosition(x, y, z).scale(new THREE.Vector3(s, s, s)).premultiply(this.base); return this; }
  build(shadow = true) {
    const g = new THREE.Group();
    for (const [cell, list] of this.parts) {
      const tex = cell.split("|")[0];
      const mat = tex in special ? shared(tex as "glass") : kitMaterial(tex), mesh = new THREE.Mesh(mergeGeometries(list, false)!, mat);
      list.forEach((q) => q.dispose()); mesh.castShadow = shadow && tex !== "glow"; mesh.receiveShadow = tex !== "glow"; g.add(mesh);
    }
    this.parts.clear(); void white; return g;
  }
}
