// Carreras de canicas por "mundos" (1080x1920). Sin texto: 3-2-1, carrera, cámara lenta en meta y podio.
// Config /races/<id>.json: { world: 'neon'|'wood'|'ice'|'lava'|'space', seed, teams: ["ESP", ...] }
import { mulberry, clamp, lerp, easeOut, easeBack, drawFlag, FLAGS, rrect, text } from './lib.js';
export const W = 1080, H = 1920;

const R = 23, GRAV = 1750, SIMFPS = 60, SUBS = 5, DT = 1 / SIMFPS / SUBS;
const XL = 40, XR = 1040, MID = (XL + XR) / 2;
const GATE = 1.35, PODIUM = 5.5, SLOW = 0.3;

// ================================================================ MUNDOS
// Cada mundo: plan (secciones), materiales, fondo y estilo de dibujo propios.
const MAT = {
  neon: { e: 0.3, fr: 0.004, kind: 'neon' }, peg: { e: 0.55, fr: 0, kind: 'peg' },
  wood: { e: 0.25, fr: 0.005, kind: 'wood' }, dowel: { e: 0.45, fr: 0.005, kind: 'wood' }, xylo: { e: 0.35, fr: 0.004, kind: 'xylo' },
  ice: { e: 0.15, fr: 0, kind: 'ice' }, crystal: { e: 0.6, fr: 0, kind: 'ice' },
  rock: { e: 0.22, fr: 0.006, kind: 'rock' }, fire: { e: 1.1, fr: 0, kind: 'fire', boost: 300 },
  metal: { e: 0.35, fr: 0.003, kind: 'metal' }, aster: { e: 0.5, fr: 0.01, kind: 'rock' }, planet: { e: 0.6, fr: 0, kind: 'metal' },
};

function course(world, rnd) {
  const C = { segs: [], polys: [], circs: [], rotors: [], movers: [], wells: [], boosts: [], deco: [] };
  const seg = (x1, y1, x2, y2, mat, extra = {}) => C.segs.push({ a: [x1, y1], b: [x2, y2], mat, ...extra });
  const poly = (pts, mat, extra = {}) => { C.polys.push({ pts, mat, ...extra }); for (let i = 0; i < pts.length; i++) seg(...pts[i], ...pts[(i + 1) % pts.length], mat, { hidden: true }); };
  const circ = (x, y, r, mat, extra = {}) => C.circs.push({ x, y, r, mat, ...extra });
  const rotor = (x, y, arms, w, mat, extra = {}) => C.rotors.push({ x, y, arms, w, mat, ...extra });
  const funnel = (y, mat, gap = 175) => { const m = MID + (rnd() - 0.5) * 280; seg(XL, y, m - gap / 2, y + 210, mat); seg(XR, y, m + gap / 2, y + 210, mat); return y + 340; };
  const S = {
    // ---------- NEÓN
    neon: {
      zigzag(y, n) { for (let i = 0; i < n; i++) { i % 2 ? seg(XR, y, XL + 125, y + 250, MAT.neon) : seg(XL, y, XR - 125, y + 250, MAT.neon); y += 400; } return y + 60; },
      pegs(y, rows) { for (let r = 0; r < rows; r++) for (let x = XL + 60 + (r % 2) * 55; x < XR - 40; x += 110) circ(x, y + r * 95, 11, MAT.peg, { hue: (r * 40 + y * 0.03) % 360 }); return y + rows * 95 + 80; },
      spinners(y, n) { for (let i = 0; i < n; i++) { const x = n === 1 ? MID : XL + 140 + i * ((XR - XL - 280) / (n - 1)), L = n === 1 ? 215 : Math.min(215, (XR - XL) / n / 2 + 20);
        rotor(x, y, [[-L, L, 0]], (i % 2 ? -1 : 1) * (2 + rnd() * 0.6), MAT.neon); } return y + 330; },
      pinwheels(y) { for (let i = 0; i < 3; i++) rotor(XL + 180 + i * 320, y + (i % 2) * 120, [[0, 120, 0], [0, 120, Math.PI / 2], [0, 120, Math.PI], [0, 120, 1.5 * Math.PI]], (i % 2 ? -1 : 1) * 2.4, MAT.neon); return y + 360; },
      funnel(y) { return funnel(y, MAT.neon); },
    },
    // ---------- MADERA
    wood: {
      rails(y, n) { for (let i = 0; i < n; i++) { i % 2 ? seg(XR, y, XL + 120, y + 270, MAT.wood) : seg(XL, y, XR - 120, y + 270, MAT.wood); y += 410; } return y + 60; },
      dowels(y, rows) { for (let r = 0; r < rows; r++) for (let x = XL + 75 + (r % 2) * 30; x < XR - 50; x += 120) circ(x, y + r * 100, 14, MAT.dowel); return y + rows * 100 + 70; },
      wheel(y) {
        const cy = y + 290; seg(XL, y, MID - 210, y + 120, MAT.wood); seg(XR, y, MID + 210, y + 120, MAT.wood);
        const arms = Array.from({ length: 6 }, (_, k) => [40, 240, k * Math.PI / 3]);
        rotor(MID, cy, arms, 2.6, MAT.wood, { wheel: true }); circ(MID, cy, 40, MAT.wood, { hub: true });
        return y + 600;
      },
      xylophone(y, n, dir = 1) {
        let x = dir > 0 ? XL + 10 : XR - 10;
        for (let i = 0; i < n; i++) {
          const x2 = x + dir * 250; seg(x, y, x2, y + 55, MAT.xylo, { note: i, xylo: true });
          x += dir * 175; y += 115;
          if (x > XR - 230 || x < XL + 230) { dir = -dir; x = dir > 0 ? XL + 10 : XR - 10; y += 40; }
        }
        return y + 120;
      },
      funnel(y) { return funnel(y, MAT.wood); },
    },
    // ---------- HIELO
    ice: {
      slopes(y, n) { for (let i = 0; i < n; i++) { i % 2 ? seg(XR, y, XL + 110, y + 300, MAT.ice) : seg(XL, y, XR - 110, y + 300, MAT.ice); y += 450; } return y + 60; },
      crystals(y, rows) {
        for (let r = 0; r < rows; r++) for (let x = XL + 80 + (r % 2) * 60; x < XR - 50; x += 120) {
          const cy = y + r * 110, rr = 24, pts = Array.from({ length: 6 }, (_, k) => [x + Math.cos(k * Math.PI / 3 + Math.PI / 6) * rr, cy + Math.sin(k * Math.PI / 3 + Math.PI / 6) * rr]);
          poly(pts, MAT.crystal, { crystal: true });
        }
        return y + rows * 110 + 80;
      },
      cubes(y, n) {
        const placed = [];
        for (let k = 0; k < n * 6 && placed.length < n; k++) {
          const x = XL + 90 + rnd() * (XR - XL - 180), cy = y + rnd() * 700, s = 34 + rnd() * 18, a = rnd() * Math.PI;
          if (placed.some(p => Math.hypot(p[0] - x, p[1] - cy) < 170)) continue;
          placed.push([x, cy]);
          poly(Array.from({ length: 4 }, (_, q) => [x + Math.cos(a + q * Math.PI / 2) * s * 1.41, cy + Math.sin(a + q * Math.PI / 2) * s * 1.41]), MAT.ice, { cube: true });
        }
        return y + 800;
      },
      slalom(y, n) { for (let i = 0; i < n; i++) { i % 2 ? seg(XR, y, XR - 560, y + 150, MAT.ice) : seg(XL, y, XL + 560, y + 150, MAT.ice); y += 215; } return y + 80; },
      spikes(y) { // suelo con estalagmitas
        seg(XL, y, XR - 130, y + 400, MAT.ice);
        for (let k = 1; k < 6; k++) { const x = XL + k * 150, yy = y + (x - XL) / (XR - 130 - XL) * 400; poly([[x - 34, yy + 6], [x, yy - 34], [x + 34, yy + 14]], MAT.crystal, { crystal: true }); }
        return y + 520;
      },
      funnel(y) { return funnel(y, MAT.ice); },
    },
    // ---------- VOLCÁN
    lava: {
      ledges(y, n) {
        for (let i = 0; i < n; i++) {
          const left = i % 2 === 0, x0 = left ? XL : XR, x1 = left ? XR - 150 : XL + 150, drop = 310, th = 55;
          const top = [], K = 9; for (let k = 0; k <= K; k++) { const u = k / K; top.push([lerp(x0, x1, u), y + drop * u + (k && k < K ? (rnd() - 0.5) * 18 : 0)]); }
          const bottom = top.slice().reverse().map(([x, yy], k) => [x, yy + th * (0.6 + 0.4 * rnd())]);
          poly([...top, ...bottom], MAT.rock, { rock: true }); y += 450;
        }
        return y + 60;
      },
      boulders(y, n) {
        const placed = [];
        for (let k = 0; k < n * 8 && placed.length < n; k++) {
          const r = 38 + rnd() * 30, x = XL + r + 30 + rnd() * (XR - XL - 2 * r - 60), cy = y + rnd() * 650;
          if (placed.some(p => Math.hypot(p[0] - x, p[1] - cy) < p[2] + r + 70)) continue;
          placed.push([x, cy, r]); circ(x, cy, r, MAT.rock, { boulder: true, seed: rnd() });
        }
        return y + 760;
      },
      geyser(y) {
        const gap = 150, gx = MID + (rnd() - 0.5) * 200;
        seg(XL, y, gx - gap / 2, y + 260, MAT.rock); seg(XR, y, gx + gap / 2, y + 260, MAT.rock);
        C.boosts.push({ x0: gx - 70, x1: gx + 70, y0: y - 220, y1: y + 300, ay: -4600, ax: 0, period: 2.6, on: 0.55, phase: rnd() * 2, geyser: true });
        return y + 430;
      },
      fire(y, rows) { for (let r = 0; r < rows; r++) { const n = r % 2 ? 3 : 4; for (let i = 0; i < n; i++) circ(XL + (i + (r % 2 ? 1 : 0.5)) * ((XR - XL) / (n + (r % 2 ? 1 : 0))), y + r * 190, 40, MAT.fire, { fire: true }); } return y + rows * 190 + 60; },
      slabs(y) { C.movers.push({ y, cx: MID, amp: 260, len: 520, w: 1.5 + rnd() * 0.8, mat: MAT.rock }); C.movers.push({ y: y + 230, cx: MID, amp: 260, len: 520, w: -(1.5 + rnd() * 0.8), mat: MAT.rock }); return y + 420; },
      funnel(y) { return funnel(y, MAT.rock); },
    },
    // ---------- ESPACIO
    space: {
      girders(y, n) { for (let i = 0; i < n; i++) { i % 2 ? seg(XR, y, XL + 125, y + 240, MAT.metal) : seg(XL, y, XR - 125, y + 240, MAT.metal); y += 390; } return y + 60; },
      asteroids(y, n) {
        const placed = [];
        for (let k = 0; k < n * 8 && placed.length < n; k++) {
          const r = 20 + rnd() * 34, x = XL + r + 20 + rnd() * (XR - XL - 2 * r - 40), cy = y + rnd() * 800;
          if (placed.some(p => Math.hypot(p[0] - x, p[1] - cy) < p[2] + r + 62)) continue;
          placed.push([x, cy, r]); circ(x, cy, r, MAT.aster, { aster: true, seed: rnd() });
        }
        return y + 900;
      },
      planet(y, side = 1) {
        const x = MID + side * 220, cy = y + 330;
        circ(x, cy, 105, MAT.planet, { planet: true, hue: rnd() * 360 }); C.wells.push({ x, y: cy, r: 470, k: 5200 });
        return y + 720;
      },
      boost(y) { C.boosts.push({ x0: XL, x1: XR, y0: y, y1: y + 160, ay: 1300, ax: 0, period: 1, on: 1, phase: 0, gate: true }); return y + 220; },
      rotor(y) { rotor(MID, y + 230, [[0, 330, 0], [0, 330, 2.09], [0, 330, 4.19]], 1.1, MAT.metal, { station: true }); circ(MID, y + 230, 45, MAT.metal, { hub: true }); return y + 560; },
      funnel(y) { return funnel(y, MAT.metal); },
    },
  }[world];
  const PLANS = {
    neon: ['zigzag:3', 'pegs:8', 'funnel', 'spinners:1', 'zigzag:3', 'pinwheels', 'funnel', 'pegs:7', 'spinners:2', 'zigzag:3', 'pinwheels', 'pinwheels', 'funnel', 'spinners:3', 'zigzag:2', 'pegs:6', 'funnel'],
    wood: ['rails:3', 'dowels:6', 'funnel', 'wheel', 'xylophone:9:1', 'rails:2', 'dowels:6', 'funnel', 'wheel', 'xylophone:9:-1', 'rails:3', 'dowels:5', 'funnel', 'wheel', 'rails:2', 'funnel'],
    ice: ['slopes:3', 'crystals:6', 'funnel', 'cubes:9', 'slalom:8', 'slopes:2', 'spikes', 'crystals:6', 'funnel', 'cubes:8', 'slopes:3', 'funnel'],
    lava: ['ledges:3', 'boulders:6', 'geyser', 'ledges:2', 'fire:3', 'funnel', 'slabs', 'ledges:3', 'boulders:7', 'geyser', 'fire:3', 'slabs', 'ledges:3', 'geyser', 'ledges:2', 'funnel'],
    space: ['girders:3', 'asteroids:11', 'planet:1', 'girders:2', 'rotor', 'asteroids:12', 'planet:-1', 'girders:3', 'boost', 'rotor', 'asteroids:12', 'planet:1', 'girders:3', 'asteroids:12', 'rotor', 'planet:-1', 'girders:3', 'asteroids:10', 'boost', 'girders:2', 'funnel'],
  };
  let y = 280;
  for (const step of PLANS[world]) { const [n, ...a] = step.split(':'); y = S[n](y, ...a.map(Number)); }
  C.finishY = y + 140;
  const wallMat = { neon: MAT.neon, wood: MAT.wood, ice: MAT.ice, lava: MAT.rock, space: MAT.metal }[world];
  seg(XL, C.finishY + 330, XR, C.finishY + 330, wallMat, { floor: true });
  seg(XL, -800, XL, C.finishY + 340, wallMat, { wall: true }); seg(XR, -800, XR, C.finishY + 340, wallMat, { wall: true });
  return C;
}

// ================================================================ SIMULACIÓN
const rotArms = (r, t) => r.arms.map(([r0, r1, a0]) => { const a = a0 + r.w * t; return { a: [r.x + Math.cos(a) * r0, r.y + Math.sin(a) * r0], b: [r.x + Math.cos(a) * r1, r.y + Math.sin(a) * r1] }; });
const moverSeg = (m, t) => { const x = m.cx + Math.sin(t * m.w) * m.amp; return { a: [x - m.len / 2, m.y], b: [x + m.len / 2, m.y], vx: Math.cos(t * m.w) * m.w * m.amp }; };
const boostOn = (b, t) => ((t + b.phase) % b.period) < b.on;

function simulate(cfg) {
  const rnd = mulberry(cfg.seed || 1);
  const C = course(cfg.world, rnd);
  const ms = cfg.teams.map((code, i) => ({ code, name: FLAGS[code].name, i, x: XL + 90 + (i % 6) * ((XR - XL - 180) / 5) + rnd() * 6, y: 160 - Math.floor(i / 6) * 55, vx: 0, vy: 0, rot: rnd() * 6, still: 0, fin: null }));
  const frames = [], events = [], finish = [], lastHit = {};
  const hit = (t, m, x, y, v, kind, extra = {}) => { if (lastHit[m.i] && t - lastHit[m.i] < 0.05) return; lastHit[m.i] = t; events.push({ t, type: 'hit', v: Math.min(1, v / 1400), kind, x, y, ...extra }); };
  const segHit = (m, s, mat, t, vel, extra) => {
    const [ax, ay] = s.a, [bx, by] = s.b, abx = bx - ax, aby = by - ay;
    const u = clamp(((m.x - ax) * abx + (m.y - ay) * aby) / (abx * abx + aby * aby), 0, 1);
    const px = ax + abx * u, py = ay + aby * u; let nx = m.x - px, ny = m.y - py; const d = Math.hypot(nx, ny);
    const rr = R + 6; if (d >= rr || d === 0) return; nx /= d; ny /= d; m.x += nx * (rr - d); m.y += ny * (rr - d);
    const [svx, svy] = vel ? vel(px, py) : [0, 0];
    const vn = (m.vx - svx) * nx + (m.vy - svy) * ny;
    if (vn < 0) {
      m.vx -= (1 + mat.e) * vn * nx; m.vy -= (1 + mat.e) * vn * ny;
      const tx = -ny, ty = nx, vt = m.vx * tx + m.vy * ty; m.vx -= vt * mat.fr * tx; m.vy -= vt * mat.fr * ty;
      if (-vn > 240) hit(t, m, px, py, -vn, mat.kind, extra);
    }
  };
  let endT = null;
  for (let f = 0; ; f++) {
    const t = f / SIMFPS;
    for (let k = 0; k < SUBS; k++) {
      const tt = t + k * DT;
      const rot = C.rotors.map(r => ({ r, arms: rotArms(r, tt) })), mov = C.movers.map(m => ({ m, s: moverSeg(m, tt) }));
      for (const m of ms) {
        m.vy += GRAV * DT;
        for (const w of C.wells) { const dx = w.x - m.x, dy = w.y - m.y, d = Math.hypot(dx, dy); if (d < w.r && d > 1) { const a = w.k * (1 - d / w.r); m.vx += dx / d * a * DT; m.vy += dy / d * a * DT; } }
        for (const b of C.boosts) if (m.x > b.x0 && m.x < b.x1 && m.y > b.y0 && m.y < b.y1 && boostOn(b, tt)) { m.vx += b.ax * DT; m.vy += b.ay * DT; if (b.geyser) m.vx += (rnd() - 0.5) * 3000 * DT; m.vy = Math.max(m.vy, -1500); }
        m.x += m.vx * DT; m.y += m.vy * DT; m.vx *= 0.9997; m.vy *= 0.9997; m.rot += m.vx * DT / R;
        if (tt < GATE && m.y > 230 - R) { m.y = 230 - R; m.vy = Math.min(0, m.vy) * -0.2; }
        for (const s of C.segs) segHit(m, s, s.mat, tt, null, s.xylo ? { note: s.note } : {});
        for (const { r, arms } of rot) for (const s of arms) segHit(m, s, r.mat, tt, (px, py) => [-r.w * (py - r.y), r.w * (px - r.x)]);
        for (const { m: mv, s } of mov) segHit(m, s, mv.mat, tt, () => [s.vx, 0]);
        for (const c of C.circs) {
          const dx = m.x - c.x, dy = m.y - c.y, d = Math.hypot(dx, dy), rr = R + c.r;
          if (d < rr && d > 0) {
            const nx = dx / d, ny = dy / d; m.x += nx * (rr - d); m.y += ny * (rr - d);
            const vn = m.vx * nx + m.vy * ny;
            if (vn < 0) { m.vx -= (1 + c.mat.e) * vn * nx; m.vy -= (1 + c.mat.e) * vn * ny; if (c.mat.boost) { m.vx += nx * c.mat.boost; m.vy += ny * c.mat.boost; }
              if (-vn > 200) hit(tt, m, c.x, c.y, c.mat.boost ? 1400 : -vn, c.fire ? 'fire' : c.planet ? 'planet' : c.mat.kind, { cid: C.circs.indexOf(c) }); }
          }
        }
        m.x = clamp(m.x, XL + R, XR - R);
      }
      for (let i = 0; i < ms.length; i++) for (let j = i + 1; j < ms.length; j++) {
        const a = ms[i], b = ms[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy);
        if (d < 2 * R && d > 0) { const nx = dx / d, ny = dy / d, o = (2 * R - d) / 2; a.x -= nx * o; a.y -= ny * o; b.x += nx * o; b.y += ny * o;
          const rv = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny; if (rv < 0) { const im = -1.85 * rv / 2; a.vx -= im * nx; a.vy -= im * ny; b.vx += im * nx; b.vy += im * ny; if (-rv > 320) hit(tt, a, a.x + nx * R, a.y + ny * R, -rv * 0.7, 'mm'); } }
      }
    }
    for (const m of ms) {
      if (t > GATE && !m.fin && Math.hypot(m.vx, m.vy) < 25) { m.still += 1 / SIMFPS; if (m.still > 1.2) { m.vx += (rnd() - 0.5) * 500; m.vy -= 300; m.still = 0; } } else m.still = 0;
      if (!m.fin && m.y > C.finishY) { m.fin = t; finish.push(m.i); events.push({ t, type: 'finish', place: finish.length }); }
    }
    for (const b of C.boosts) if (b.geyser) { const on = boostOn(b, t), was = boostOn(b, t - 1 / SIMFPS); if (on && !was) events.push({ t, type: 'geyser' }); }
    frames.push(ms.map(m => [m.x, m.y, m.rot, Math.hypot(m.vx, m.vy)]));
    if (endT === null && (finish.length >= 3 || (finish.length && t > ms[finish[0]].fin + 7) || t > 80)) endT = t + 1.4;
    if (endT !== null && t >= endT) break;
  }
  const last = frames[frames.length - 1];
  const order = [...finish, ...ms.filter(m => !m.fin).sort((a, b) => last[b.i][1] - last[a.i][1]).map(m => m.i)];
  return { C, ms, frames, events, finish, order, simEnd: frames.length / SIMFPS };
}

function timeMap(sim) {
  const f1 = sim.finish.length ? sim.ms[sim.finish[0]].fin : 1e9, a = f1 - 1.0, b = f1 + 0.5;
  const vB = a + (b - a) / SLOW;
  return { toVid: ts => ts < a ? ts : ts < b ? a + (ts - a) / SLOW : vB + (ts - b), toSim: tv => tv < a ? tv : tv < vB ? a + (tv - a) * SLOW : b + (tv - vB), slowA: a, slowB: vB };
}

// ================================================================ INIT
export async function init(g, params) {
  const cfg = await (await fetch(`/races/${params.get('cfg')}.json`)).json();
  const sim = simulate(cfg), tm = timeMap(sim); window.__dbg = { finishY: sim.C.finishY, lead: sim.frames.filter((_, k) => k % 300 === 0).map(fr => Math.round(Math.max(...fr.map(p => p[1])))), fin: sim.finish.map(i => sim.ms[i].fin.toFixed(1)) };
  const raceEnd = tm.toVid(sim.simEnd), dur = raceEnd + PODIUM;
  const ev = sim.events.map(e => ({ ...e, tv: tm.toVid(e.t) }));
  ev.push({ tv: raceEnd + 0.1, type: 'podium' }, { tv: 0, type: 'world', world: cfg.world });
  if (sim.finish.length) ev.push({ tv: tm.slowA, type: 'slowmo' });
  const at = ts => { const k = clamp(ts * SIMFPS, 0, sim.frames.length - 1), i = Math.floor(k), j = Math.min(i + 1, sim.frames.length - 1), u = k - i;
    return sim.frames[i].map((p, n) => { const q = sim.frames[j][n]; return [lerp(p[0], q[0], u), lerp(p[1], q[1], u), lerp(p[2], q[2], u), p[3]]; }); };
  const nF = Math.ceil(dur * 30), cam = [];
  let cy = -140, zoom = 0.95;
  for (let f = 0; f < nF; f++) {
    const tv = Math.min(f / 30, raceEnd), ts = tm.toSim(tv), fr = at(ts);
    const racing = sim.ms.filter(m => m.fin === null || m.fin > ts).map(m => m.i);
    const ys = (racing.length ? racing : sim.finish).map(i => fr[i][1]).sort((a, b) => b - a);
    const lead = ys[0], fifth = ys[Math.min(4, ys.length - 1)];
    zoom = lerp(zoom, ts < GATE ? 0.95 : clamp((H * 0.62) / (Math.max(250, lead - fifth) + 450), 0.9, 1.18), 0.035);
    cy = lerp(cy, ts < GATE ? -140 : Math.min(lead - (H / zoom) * 0.58, sim.C.finishY + 380 - H / zoom), ts < GATE + 0.5 ? 0.06 : 0.12);
    cam.push({ cy, zoom });
  }
  const rnd = mulberry(7 + (cfg.seed || 0));
  const P = n => Array.from({ length: n }, () => ({ x: rnd() * W, y: rnd() * 2400, a: rnd(), b: rnd(), c: rnd() }));
  return { cfg, sim, tm, at, cam, ev, raceEnd, dur, world: cfg.world, pts: P(160), big: P(26), pushed: false };
}

// ================================================================ DIBUJO
const MEDAL = ['#ffd84a', '#d9dde6', '#e0915a'];
function drawMarble(g, m, x, y, rot, scale = 1, ring = null) {
  const r = R * scale;
  g.save(); g.translate(x, y);
  g.fillStyle = 'rgba(0,0,0,0.35)'; g.beginPath(); g.ellipse(4 * scale, r * 0.95, r * 0.9, r * 0.3, 0, 0, 7); g.fill();
  g.beginPath(); g.arc(0, 0, r, 0, 7); g.save(); g.clip(); g.rotate(rot); drawFlag(g, m.code, -r * 1.5, -r, r * 3, r * 2); g.restore();
  const sh = g.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.1, 0, 0, r * 1.1);
  sh.addColorStop(0, 'rgba(255,255,255,0.8)'); sh.addColorStop(0.25, 'rgba(255,255,255,0.12)'); sh.addColorStop(0.7, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(0,0,0,0.5)');
  g.fillStyle = sh; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill();
  g.lineWidth = 3 * Math.max(1, scale * 0.6); g.strokeStyle = ring || 'rgba(10,10,20,0.9)'; g.stroke();
  if (ring) { g.lineWidth = 6 * scale; g.strokeStyle = ring + '66'; g.beginPath(); g.arc(0, 0, r + 6 * scale, 0, 7); g.stroke(); }
  g.restore();
}
function crown(g, x, y, s = 1) {
  g.save(); g.translate(x, y); g.scale(s, s);
  g.fillStyle = '#ffd84a'; g.strokeStyle = '#111'; g.lineWidth = 3;
  g.beginPath(); g.moveTo(-20, 8); g.lineTo(-22, -12); g.lineTo(-10, -2); g.lineTo(0, -18); g.lineTo(10, -2); g.lineTo(22, -12); g.lineTo(20, 8); g.closePath(); g.fill(); g.stroke();
  g.restore();
}
const pathPoly = (g, pts) => { g.beginPath(); g.moveTo(...pts[0]); for (const p of pts.slice(1)) g.lineTo(...p); g.closePath(); };
function thickSeg(g, s, w) { // rectángulo girado a lo largo del segmento
  const [ax, ay] = s.a, [bx, by] = s.b, L = Math.hypot(bx - ax, by - ay), a = Math.atan2(by - ay, bx - ax);
  g.save(); g.translate(ax, ay); g.rotate(a); return { L, done: () => g.restore() };
}

const STYLE = {
  // ---------------------------------------------------------------- NEÓN
  neon: {
    bg(g, cy, t, st) {
      const bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#12052e'); bg.addColorStop(0.55, '#2a0b4a'); bg.addColorStop(1, '#3a0a3a'); g.fillStyle = bg; g.fillRect(0, 0, W, H);
      // rascacielos en paralaje
      for (const [k, b] of st.big.entries()) {
        const p = 0.25 + b.c * 0.3, x = (b.x * 1.3) - 100, y = ((b.y - cy * p) % 2400 + 2400) % 2400 - 400, w = 90 + b.a * 130, h = 900;
        g.fillStyle = `rgba(${20 + p * 40},${10 + p * 20},${50 + p * 60},0.9)`; g.fillRect(x, y, w, h);
        g.fillStyle = k % 2 ? 'rgba(255,60,200,0.5)' : 'rgba(40,220,255,0.5)';
        for (let yy = y + 20; yy < y + h; yy += 34) for (let xx = x + 12; xx < x + w - 12; xx += 22) if ((xx * 13 + yy * 7 + k) % 5 < 2) g.fillRect(xx, yy, 10, 14);
      }
      g.strokeStyle = 'rgba(255,80,220,0.12)'; g.lineWidth = 2; for (let y = -((cy * 0.6) % 90); y < H; y += 90) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
    },
    seg(g, s) {
      if (s.hidden) return; const c1 = s.wall ? '#3b82ff' : '#22d3ee', c2 = s.wall ? '#a855f7' : '#ec4899', w = s.floor ? 18 : s.wall ? 10 : 14;
      g.lineCap = 'round'; g.strokeStyle = 'rgba(0,0,0,0.5)'; g.lineWidth = w + 6; g.beginPath(); g.moveTo(s.a[0] + 6, s.a[1] + 12); g.lineTo(s.b[0] + 6, s.b[1] + 12); g.stroke();
      const gr = g.createLinearGradient(...s.a, ...s.b); gr.addColorStop(0, c1); gr.addColorStop(1, c2);
      g.strokeStyle = gr; g.globalAlpha = 0.25; g.lineWidth = w * 2.8; g.beginPath(); g.moveTo(...s.a); g.lineTo(...s.b); g.stroke();
      g.globalAlpha = 1; g.lineWidth = w; g.stroke(); g.strokeStyle = 'rgba(255,255,255,0.8)'; g.lineWidth = w * 0.22; g.stroke();
    },
    arm(g, s) { STYLE.neon.seg(g, { ...s, wall: false }); },
    hub(g, x, y) { g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, 14, 0, 7); g.fill(); g.lineWidth = 4; g.strokeStyle = '#ec4899'; g.stroke(); },
    circ(g, c, fl) { g.fillStyle = `hsla(${c.hue},90%,60%,${0.22 + fl * 0.5})`; g.beginPath(); g.arc(c.x, c.y, c.r * (2.3 + fl), 0, 7); g.fill(); g.fillStyle = fl ? '#fff' : `hsl(${c.hue},90%,70%)`; g.beginPath(); g.arc(c.x, c.y, c.r, 0, 7); g.fill(); },
  },
  // ---------------------------------------------------------------- MADERA
  wood: {
    bg(g, cy, t, st) {
      g.fillStyle = '#6e4423'; g.fillRect(0, 0, W, H);
      const off = (cy * 0.85) % 60;
      for (let y = -off; y < H; y += 60) for (let x = 30; x < W; x += 60) { g.fillStyle = '#4a2a14'; g.beginPath(); g.arc(x, y, 7, 0, 7); g.fill(); g.fillStyle = 'rgba(255,220,170,0.08)'; g.beginPath(); g.arc(x + 1, y + 2, 7, 0, Math.PI); g.fill(); }
      const lamp = g.createRadialGradient(W * 0.3, H * 0.2, 0, W * 0.3, H * 0.2, H); lamp.addColorStop(0, 'rgba(255,200,120,0.25)'); lamp.addColorStop(1, 'rgba(20,8,0,0.55)'); g.fillStyle = lamp; g.fillRect(0, 0, W, H);
      for (const b of st.big.slice(0, 8)) { // herramientas colgadas (siluetas)
        const y = ((b.y - cy * 0.85) % 2400 + 2400) % 2400 - 300, x = b.x;
        g.fillStyle = 'rgba(30,15,5,0.35)';
        if (b.a < 0.5) { g.fillRect(x - 8, y, 16, 160); g.fillRect(x - 40, y - 10, 80, 30); } else { g.beginPath(); g.arc(x, y + 60, 50, 0, 7); g.arc(x, y + 60, 30, 0, 7, true); g.fill(); g.fillRect(x - 6, y + 100, 12, 110); }
      }
    },
    seg(g, s) {
      if (s.hidden) return;
      if (s.xylo) {
        const cols = ['#ef4444', '#f97316', '#facc15', '#84cc16', '#22c55e', '#06b6d4', '#3b82f6', '#8b5cf6', '#ec4899'];
        const { L, done } = thickSeg(g, s); const c = cols[s.note % cols.length];
        g.fillStyle = 'rgba(0,0,0,0.4)'; rrect(g, 4, 2, L, 22, 6); g.fill();
        const gr = g.createLinearGradient(0, -10, 0, 12); gr.addColorStop(0, '#fff'); gr.addColorStop(0.25, c); gr.addColorStop(1, c); g.fillStyle = gr; rrect(g, 0, -10, L, 20, 6); g.fill();
        g.strokeStyle = '#2a1608'; g.lineWidth = 3; g.stroke(); g.fillStyle = '#ddd'; g.beginPath(); g.arc(16, 0, 4, 0, 7); g.arc(L - 16, 0, 4, 0, 7); g.fill();
        done(); return;
      }
      const w = s.wall ? 34 : s.floor ? 30 : 24;
      const { L, done } = thickSeg(g, s);
      g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(6, -w / 2 + 10, L, w);
      const gr = g.createLinearGradient(0, -w / 2, 0, w / 2); gr.addColorStop(0, '#e6b277'); gr.addColorStop(0.5, '#c98d50'); gr.addColorStop(1, '#8f5a2c');
      g.fillStyle = gr; g.fillRect(0, -w / 2, L, w);
      g.strokeStyle = 'rgba(90,50,20,0.45)'; g.lineWidth = 1.5;
      for (let k = 0; k < 3; k++) { g.beginPath(); const yy = -w / 2 + (k + 1) * w / 4; g.moveTo(0, yy); for (let x = 0; x < L; x += 60) g.quadraticCurveTo(x + 30, yy + Math.sin(x * 0.05 + k) * 3, x + 60, yy); g.stroke(); }
      g.strokeStyle = '#4a2a10'; g.lineWidth = 3; g.strokeRect(0, -w / 2, L, w);
      if (!s.wall) { g.fillStyle = '#b9b9b9'; for (const x of [14, L - 14]) { g.beginPath(); g.arc(x, 0, 5, 0, 7); g.fill(); g.strokeStyle = '#555'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x - 3, 0); g.lineTo(x + 3, 0); g.stroke(); } }
      done();
    },
    arm(g, s) { const { L, done } = thickSeg(g, s); const gr = g.createLinearGradient(0, -12, 0, 12); gr.addColorStop(0, '#f0c088'); gr.addColorStop(1, '#9a6230'); g.fillStyle = gr; g.fillRect(0, -12, L, 24); g.strokeStyle = '#4a2a10'; g.lineWidth = 3; g.strokeRect(0, -12, L, 24); done(); },
    hub(g, x, y, r = 40) { const gr = g.createRadialGradient(x - 10, y - 10, 4, x, y, r); gr.addColorStop(0, '#f2c58f'); gr.addColorStop(1, '#8a5428'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.strokeStyle = '#4a2a10'; g.lineWidth = 4; g.stroke();
      g.strokeStyle = 'rgba(74,42,16,0.5)'; g.lineWidth = 2; for (let k = 1; k < 4; k++) { g.beginPath(); g.arc(x, y, r * k / 4, 0, 7); g.stroke(); } },
    circ(g, c, fl) { if (c.hub) return STYLE.wood.hub(g, c.x, c.y, c.r); g.fillStyle = 'rgba(0,0,0,0.35)'; g.beginPath(); g.arc(c.x + 4, c.y + 6, c.r, 0, 7); g.fill(); STYLE.wood.hub(g, c.x, c.y, c.r); if (fl) { g.fillStyle = 'rgba(255,230,180,0.5)'; g.beginPath(); g.arc(c.x, c.y, c.r, 0, 7); g.fill(); } },
    wheelBack(g, r, t) { g.fillStyle = 'rgba(60,30,10,0.35)'; g.beginPath(); g.arc(r.x, r.y, 250, 0, 7); g.fill(); g.strokeStyle = '#8f5a2c'; g.lineWidth = 14; g.beginPath(); g.arc(r.x, r.y, 250, 0, 7); g.stroke(); g.strokeStyle = '#4a2a10'; g.lineWidth = 3; g.stroke(); },
  },
  // ---------------------------------------------------------------- HIELO
  ice: {
    bg(g, cy, t, st) {
      const bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#071a33'); bg.addColorStop(1, '#0e3557'); g.fillStyle = bg; g.fillRect(0, 0, W, H);
      for (const b of st.big) { // formaciones de cristal al fondo
        const p = 0.3 + b.c * 0.3, y = ((b.y - cy * p) % 2400 + 2400) % 2400 - 300, x = b.x, h = 120 + b.a * 260, w = 30 + b.b * 50;
        const gr = g.createLinearGradient(x, y, x, y + h); gr.addColorStop(0, `rgba(160,230,255,${0.12 + p * 0.2})`); gr.addColorStop(1, 'rgba(160,230,255,0.02)');
        g.fillStyle = gr; g.beginPath(); g.moveTo(x, y); g.lineTo(x + w / 2, y + h * 0.25); g.lineTo(x + w / 3, y + h); g.lineTo(x - w / 3, y + h); g.lineTo(x - w / 2, y + h * 0.25); g.closePath(); g.fill();
      }
      for (const p of st.pts) { const y = ((p.y + t * (40 + p.a * 80)) % 2000) - 40, x = p.x + Math.sin(t * (0.5 + p.b) + p.c * 9) * 20; g.fillStyle = `rgba(255,255,255,${0.3 + p.a * 0.5})`; g.beginPath(); g.arc(x, y, 1.5 + p.b * 2.5, 0, 7); g.fill(); }
    },
    seg(g, s) {
      if (s.hidden) return;
      const w = s.wall ? 30 : 22, { L, done } = thickSeg(g, s);
      g.fillStyle = 'rgba(0,10,30,0.35)'; g.fillRect(5, -w / 2 + 9, L, w);
      const gr = g.createLinearGradient(0, -w / 2, 0, w / 2); gr.addColorStop(0, 'rgba(240,252,255,0.95)'); gr.addColorStop(0.3, 'rgba(150,220,255,0.75)'); gr.addColorStop(1, 'rgba(70,150,220,0.7)');
      g.fillStyle = gr; rrect(g, 0, -w / 2, L, w, 8); g.fill(); g.strokeStyle = 'rgba(255,255,255,0.9)'; g.lineWidth = 2; g.stroke();
      g.strokeStyle = 'rgba(255,255,255,0.5)'; g.lineWidth = 1.5; for (let x = 20; x < L; x += 47) { g.beginPath(); g.moveTo(x, -w / 2 + 3); g.lineTo(x + 10, w / 2 - 4); g.stroke(); }
      done();
    },
    poly(g, p, fl) {
      const cx = p.pts.reduce((a, q) => a + q[0], 0) / p.pts.length, cy = p.pts.reduce((a, q) => a + q[1], 0) / p.pts.length;
      g.save(); g.translate(5, 8); g.fillStyle = 'rgba(0,10,30,0.3)'; pathPoly(g, p.pts); g.fill(); g.restore();
      const gr = g.createLinearGradient(cx - 40, cy - 40, cx + 40, cy + 40); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.4, p.crystal ? '#7fe3ff' : '#bfefff'); gr.addColorStop(1, p.crystal ? '#2a7fd4' : '#5fb8e8');
      g.globalAlpha = p.crystal ? 0.95 : 0.8; g.fillStyle = gr; pathPoly(g, p.pts); g.fill(); g.globalAlpha = 1;
      g.strokeStyle = fl ? '#fff' : 'rgba(255,255,255,0.85)'; g.lineWidth = fl ? 4 : 2; g.stroke();
      g.strokeStyle = 'rgba(255,255,255,0.5)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(...p.pts[0]); g.lineTo(cx, cy); g.lineTo(...p.pts[Math.floor(p.pts.length / 2)]); g.stroke();
      if (p.crystal) { const gl = g.createRadialGradient(cx, cy, 0, cx, cy, 60); gl.addColorStop(0, `rgba(120,220,255,${0.25 + fl * 0.4})`); gl.addColorStop(1, 'rgba(120,220,255,0)'); g.fillStyle = gl; g.fillRect(cx - 60, cy - 60, 120, 120); }
    },
  },
  // ---------------------------------------------------------------- VOLCÁN
  lava: {
    bg(g, cy, t, st) {
      g.fillStyle = '#1a0605'; g.fillRect(0, 0, W, H);
      for (const b of st.big) { const p = 0.5, y = ((b.y - cy * p) % 2400 + 2400) % 2400 - 300; g.fillStyle = `rgba(${40 + b.a * 30},${12 + b.b * 10},8,0.8)`; g.beginPath(); g.ellipse(b.x, y, 120 + b.a * 160, 80 + b.b * 120, b.c * 3, 0, 7); g.fill(); }
      g.strokeStyle = 'rgba(255,90,20,0.35)'; g.lineWidth = 3;
      for (const b of st.big) { const y = ((b.y * 1.7 - cy * 0.5) % 2400 + 2400) % 2400 - 300; g.beginPath(); g.moveTo(b.x, y); g.lineTo(b.x + 40 * (b.a - 0.5), y + 60); g.lineTo(b.x + 20, y + 120); g.lineTo(b.x - 30 * b.b, y + 190); g.stroke(); }
      const pulse = 0.5 + 0.15 * Math.sin(t * 2.3);
      const lg = g.createLinearGradient(0, H * 0.55, 0, H); lg.addColorStop(0, 'rgba(255,80,0,0)'); lg.addColorStop(1, `rgba(255,90,10,${pulse})`); g.fillStyle = lg; g.fillRect(0, H * 0.55, W, H * 0.45);
      for (const p of st.pts) { const y = H - ((p.y + t * (80 + p.a * 140)) % 2000), x = p.x + Math.sin(t * 2 + p.c * 9) * 25; g.fillStyle = `rgba(255,${120 + p.b * 100},40,${0.4 + p.a * 0.5})`; g.fillRect(x, y, 3 + p.b * 3, 3 + p.b * 3); }
    },
    rockFill(g, pts) {
      g.save(); g.translate(6, 10); g.fillStyle = 'rgba(0,0,0,0.45)'; pathPoly(g, pts); g.fill(); g.restore();
      const ys = pts.map(p => p[1]), y0 = Math.min(...ys), y1 = Math.max(...ys);
      const gr = g.createLinearGradient(0, y0, 0, y1); gr.addColorStop(0, '#4a3f3a'); gr.addColorStop(1, '#1e1715'); g.fillStyle = gr; pathPoly(g, pts); g.fill();
      g.strokeStyle = '#ff6a1a'; g.lineWidth = 3; g.shadowColor = '#ff5a00'; g.shadowBlur = 12; g.stroke(); g.shadowBlur = 0;
    },
    seg(g, s) {
      if (s.hidden) return;
      const w = s.wall ? 36 : 26, { L, done } = thickSeg(g, s);
      const pts = []; for (let x = 0; x <= L; x += 40) pts.push([Math.min(x, L), -w / 2 + ((x * 7) % 9) - 4]); for (let x = L; x >= 0; x -= 40) pts.push([Math.max(x, 0), w / 2 + ((x * 5) % 7) - 3]);
      STYLE.lava.rockFill(g, pts); done();
    },
    poly(g, p) { STYLE.lava.rockFill(g, p.pts); },
    circ(g, c, fl, t) {
      if (c.fire) {
        const f = 1 + 0.08 * Math.sin(t * 20 + c.x);
        const gl = g.createRadialGradient(c.x, c.y, 0, c.x, c.y, c.r * 2.4); gl.addColorStop(0, `rgba(255,200,60,${0.6 + fl * 0.3})`); gl.addColorStop(1, 'rgba(255,60,0,0)'); g.fillStyle = gl; g.fillRect(c.x - c.r * 2.4, c.y - c.r * 2.4, c.r * 4.8, c.r * 4.8);
        for (let k = 0; k < 7; k++) { const a = -Math.PI / 2 + (k - 3) * 0.35, l = c.r * (1.3 + 0.35 * Math.sin(t * 13 + k * 2 + c.x)); g.fillStyle = k % 2 ? '#ff8a00' : '#ffd000'; g.beginPath(); g.moveTo(c.x + Math.cos(a - 0.2) * c.r * 0.8, c.y + Math.sin(a - 0.2) * c.r * 0.8); g.lineTo(c.x + Math.cos(a) * l, c.y + Math.sin(a) * l); g.lineTo(c.x + Math.cos(a + 0.2) * c.r * 0.8, c.y + Math.sin(a + 0.2) * c.r * 0.8); g.fill(); }
        const gr = g.createRadialGradient(c.x - 8, c.y - 10, 2, c.x, c.y, c.r * f); gr.addColorStop(0, '#fff6c0'); gr.addColorStop(0.4, '#ff9a00'); gr.addColorStop(1, '#b02000'); g.fillStyle = gr; g.beginPath(); g.arc(c.x, c.y, c.r * f, 0, 7); g.fill();
        return;
      }
      const n = 11, pts = Array.from({ length: n }, (_, k) => { const a = k / n * 6.283, rr = c.r * (0.92 + 0.12 * Math.sin(k * 3.7 + c.seed * 20)); return [c.x + Math.cos(a) * rr, c.y + Math.sin(a) * rr]; });
      STYLE.lava.rockFill(g, pts);
      g.strokeStyle = `rgba(255,120,30,${0.6 + fl * 0.4})`; g.lineWidth = 2; g.beginPath(); g.moveTo(c.x - c.r * 0.5, c.y - c.r * 0.2); g.lineTo(c.x, c.y + c.r * 0.1); g.lineTo(c.x + c.r * 0.3, c.y - c.r * 0.4); g.stroke();
    },
    arm(g, s) { STYLE.lava.seg(g, s); },
    boost(g, b, t, on) {
      const x = (b.x0 + b.x1) / 2, ph = ((t + b.phase) % b.period);
      const base = b.y1 - 40;
      if (on) {
        const h = (base - b.y0) * clamp(ph / 0.15, 0, 1);
        const gr = g.createLinearGradient(0, base - h, 0, base); gr.addColorStop(0, 'rgba(255,220,80,0)'); gr.addColorStop(0.2, 'rgba(255,170,30,0.85)'); gr.addColorStop(1, 'rgba(255,60,0,0.95)');
        g.fillStyle = gr; g.beginPath(); g.moveTo(x - 45, base); for (let y = base; y > base - h; y -= 30) g.lineTo(x - 30 - 15 * Math.sin(y * 0.05 + t * 20), y); g.lineTo(x, base - h - 30); for (let y = base - h; y < base; y += 30) g.lineTo(x + 30 + 15 * Math.sin(y * 0.05 - t * 20), y); g.lineTo(x + 45, base); g.fill();
      } else {
        const charge = clamp((ph - b.on) / (b.period - b.on), 0, 1);
        for (let k = 0; k < 5; k++) { const bx = x + (k - 2) * 18, by = base - ((t * 60 + k * 23) % 50) * charge; g.fillStyle = `rgba(255,${120 + k * 20},20,${0.4 + charge * 0.5})`; g.beginPath(); g.arc(bx, by, 6 + charge * 6, 0, 7); g.fill(); }
      }
      const pg = g.createRadialGradient(x, base + 10, 0, x, base + 10, 90); pg.addColorStop(0, 'rgba(255,140,0,0.9)'); pg.addColorStop(1, 'rgba(255,60,0,0)'); g.fillStyle = pg; g.fillRect(x - 90, base - 80, 180, 180);
    },
  },
  // ---------------------------------------------------------------- ESPACIO
  space: {
    bg(g, cy, t, st) {
      g.fillStyle = '#03040c'; g.fillRect(0, 0, W, H);
      for (const [k, b] of st.big.slice(0, 6).entries()) { const y = ((b.y - cy * 0.08) % 2400 + 2400) % 2400 - 300, col = ['120,60,200', '30,160,200', '200,60,140'][k % 3];
        const r = g.createRadialGradient(b.x, y, 0, b.x, y, 500); r.addColorStop(0, `rgba(${col},0.22)`); r.addColorStop(1, `rgba(${col},0)`); g.fillStyle = r; g.fillRect(b.x - 500, y - 500, 1000, 1000); }
      for (const [k, p] of st.pts.entries()) { const par = [0.1, 0.25, 0.5][k % 3], y = ((p.y - cy * par) % 2200 + 2200) % 2200 - 140; g.fillStyle = `rgba(255,255,255,${0.3 + p.a * 0.7 * (0.7 + 0.3 * Math.sin(t * 3 + k))})`; g.fillRect(p.x, y, 1 + par * 4, 1 + par * 4); }
      const py = H * 0.25 - ((cy * 0.03) % 600);
      const pg = g.createRadialGradient(W * 0.78 - 60, py - 60, 20, W * 0.78, py, 190); pg.addColorStop(0, '#ffb56b'); pg.addColorStop(0.6, '#c0523a'); pg.addColorStop(1, '#3a1020');
      g.fillStyle = pg; g.beginPath(); g.arc(W * 0.78, py, 190, 0, 7); g.fill();
      g.strokeStyle = 'rgba(255,210,160,0.5)'; g.lineWidth = 10; g.beginPath(); g.ellipse(W * 0.78, py, 330, 70, -0.3, 0, 7); g.stroke();
    },
    seg(g, s) {
      if (s.hidden) return;
      const w = s.wall ? 30 : 24, { L, done } = thickSeg(g, s);
      g.fillStyle = 'rgba(0,0,0,0.5)'; g.fillRect(6, -w / 2 + 10, L, w);
      const gr = g.createLinearGradient(0, -w / 2, 0, w / 2); gr.addColorStop(0, '#e5e7eb'); gr.addColorStop(0.5, '#9ca3af'); gr.addColorStop(1, '#4b5563'); g.fillStyle = gr; g.fillRect(0, -w / 2, L, w);
      g.strokeStyle = '#1f2937'; g.lineWidth = 2; g.strokeRect(0, -w / 2, L, w);
      g.strokeStyle = 'rgba(31,41,55,0.6)'; for (let x = 0; x < L - 30; x += 60) { g.beginPath(); g.moveTo(x, -w / 2); g.lineTo(x + 30, w / 2); g.lineTo(x + 60, -w / 2); g.stroke(); }
      for (const x of [0, Math.max(0, L - 50)]) for (let k = 0; k < 5; k++) { g.fillStyle = k % 2 ? '#111' : '#facc15'; g.beginPath(); g.moveTo(x + k * 10, -w / 2); g.lineTo(x + k * 10 + 10, -w / 2); g.lineTo(x + k * 10, w / 2); g.lineTo(x + k * 10 - 10, w / 2); g.fill(); }
      if (s.wall) for (let y = 0; y < L; y += 140) { g.fillStyle = '#22d3ee'; g.beginPath(); g.arc(y, 0, 5, 0, 7); g.fill(); }
      done();
    },
    arm(g, s) { STYLE.space.seg(g, s); const [x, y] = s.b; g.fillStyle = '#f43f5e'; g.beginPath(); g.arc(x, y, 8, 0, 7); g.fill(); },
    circ(g, c, fl, t) {
      if (c.hub) { const gr = g.createRadialGradient(c.x - 10, c.y - 10, 4, c.x, c.y, c.r); gr.addColorStop(0, '#fff'); gr.addColorStop(1, '#475569'); g.fillStyle = gr; g.beginPath(); g.arc(c.x, c.y, c.r, 0, 7); g.fill(); g.fillStyle = '#22d3ee'; g.beginPath(); g.arc(c.x, c.y, 12, 0, 7); g.fill(); return; }
      if (c.planet) {
        const gl = g.createRadialGradient(c.x, c.y, c.r, c.x, c.y, c.r * 1.6); gl.addColorStop(0, `hsla(${c.hue},90%,60%,0.45)`); gl.addColorStop(1, `hsla(${c.hue},90%,60%,0)`); g.fillStyle = gl; g.beginPath(); g.arc(c.x, c.y, c.r * 1.6, 0, 7); g.fill();
        const gr = g.createRadialGradient(c.x - c.r * 0.4, c.y - c.r * 0.4, 5, c.x, c.y, c.r); gr.addColorStop(0, `hsl(${c.hue},80%,75%)`); gr.addColorStop(0.7, `hsl(${c.hue},70%,45%)`); gr.addColorStop(1, `hsl(${c.hue},70%,20%)`);
        g.fillStyle = gr; g.beginPath(); g.arc(c.x, c.y, c.r, 0, 7); g.fill();
        g.save(); g.beginPath(); g.arc(c.x, c.y, c.r, 0, 7); g.clip(); g.strokeStyle = `hsla(${c.hue + 30},60%,85%,0.35)`; g.lineWidth = 10; for (let k = -3; k <= 3; k++) { g.beginPath(); g.ellipse(c.x, c.y + k * 28, c.r * 1.2, 10, 0.2, 0, 7); g.stroke(); } g.restore();
        g.setLineDash([12, 14]); g.lineDashOffset = -t * 40; g.strokeStyle = `hsla(${c.hue},90%,70%,0.4)`; g.lineWidth = 3; g.beginPath(); g.arc(c.x, c.y, 470, 0, 7); g.stroke(); g.setLineDash([]);
        return;
      }
      const n = 12, pts = Array.from({ length: n }, (_, k) => { const a = k / n * 6.283, rr = c.r * (0.9 + 0.14 * Math.sin(k * 2.9 + c.seed * 30)); return [c.x + Math.cos(a) * rr, c.y + Math.sin(a) * rr]; });
      g.save(); g.translate(5, 8); g.fillStyle = 'rgba(0,0,0,0.5)'; pathPoly(g, pts); g.fill(); g.restore();
      const gr = g.createRadialGradient(c.x - c.r * 0.4, c.y - c.r * 0.4, 2, c.x, c.y, c.r); gr.addColorStop(0, fl ? '#fff' : '#a8a29e'); gr.addColorStop(1, '#3f3a36'); g.fillStyle = gr; pathPoly(g, pts); g.fill();
      g.strokeStyle = '#1c1917'; g.lineWidth = 2; g.stroke();
      g.fillStyle = 'rgba(30,25,20,0.5)'; for (let k = 0; k < 3; k++) { g.beginPath(); g.arc(c.x + Math.cos(k * 2.1 + c.seed * 9) * c.r * 0.45, c.y + Math.sin(k * 2.1 + c.seed * 9) * c.r * 0.45, c.r * 0.2, 0, 7); g.fill(); }
    },
    boost(g, b, t) {
      g.fillStyle = 'rgba(34,211,238,0.08)'; g.fillRect(b.x0, b.y0, b.x1 - b.x0, b.y1 - b.y0);
      g.strokeStyle = '#22d3ee'; g.lineWidth = 6; g.shadowColor = '#22d3ee'; g.shadowBlur = 16;
      for (let k = 0; k < 3; k++) { const y = b.y0 + ((t * 260 + k * 55) % (b.y1 - b.y0)); for (let x = b.x0 + 80; x < b.x1 - 40; x += 160) { g.globalAlpha = 0.4 + 0.6 * (y - b.y0) / (b.y1 - b.y0); g.beginPath(); g.moveTo(x - 30, y - 18); g.lineTo(x, y + 6); g.lineTo(x + 30, y - 18); g.stroke(); } }
      g.globalAlpha = 1; g.shadowBlur = 0;
    },
  },
};

export function frame(g, tv, f, st, evOut) {
  const { sim, tm, world } = st, C = sim.C, sty = STYLE[world];
  if (!st.pushed) { st.pushed = true; evOut.push(...st.ev.filter(e => e.tv < st.dur).map(e => ({ ...e, t: e.tv }))); }
  const raceOver = tv >= st.raceEnd, ts = tm.toSim(Math.min(tv, st.raceEnd)), fr = st.at(ts);
  const { cy, zoom } = st.cam[Math.min(f, st.cam.length - 1)];
  const finishedBy = sim.finish.filter(i => sim.ms[i].fin <= ts);
  const order = [...finishedBy, ...sim.ms.map(m => m.i).filter(i => !finishedBy.includes(i)).sort((a, b) => fr[b][1] - fr[a][1])];

  sty.bg(g, cy, ts, st);
  g.save(); g.translate(W / 2, 0); g.scale(zoom, zoom); g.translate(-W / 2, -cy);
  const vTop = cy - 200, vBot = cy + H / zoom + 200, vis = (y1, y2 = y1) => Math.max(y1, y2) > vTop && Math.min(y1, y2) < vBot;
  // salida y meta
  const gateA = clamp((ts - GATE) / 0.25, 0, 1);
  if (gateA < 1) { g.fillStyle = `rgba(255,255,255,${1 - gateA})`; g.fillRect(XL, 226 + gateA * 40, XR - XL, 10); }
  if (vis(C.finishY)) { for (let x = XL, k = 0; x < XR; x += 40, k++) for (let r = 0; r < 2; r++) { g.fillStyle = (k + r) % 2 ? '#fff' : '#111'; g.fillRect(x, C.finishY - 20 + r * 20, 40, 20); } }
  const recent = st.ev.filter(e => e.type === 'hit' && e.t <= ts && ts - e.t < 0.3);
  for (const b of C.boosts) if (vis(b.y0, b.y1) && sty.boost) sty.boost(g, b, ts, boostOn(b, ts));
  for (const r of C.rotors) if (r.wheel && vis(r.y) && sty.wheelBack) sty.wheelBack(g, r, ts);
  for (const s of C.segs) { if (s.wall) { const a = [s.a[0], Math.max(s.a[1], vTop)], b = [s.b[0], Math.min(s.b[1], vBot)]; if (b[1] > a[1]) sty.seg(g, { ...s, a, b }); continue; } if (vis(s.a[1], s.b[1])) sty.seg(g, s); }
  for (const p of C.polys) if (vis(p.pts[0][1])) sty.poly(g, p, recent.some(e => Math.abs(e.x - p.pts[0][0]) < 80 && Math.abs(e.y - p.pts[0][1]) < 80) ? 1 : 0);
  for (const m of C.movers) if (vis(m.y)) sty.seg(g, { ...moverSeg(m, ts) });
  for (const r of C.rotors) if (vis(r.y)) { for (const s of rotArms(r, ts)) sty.arm(g, s); if (sty.hub && !C.circs.some(c => c.hub && c.x === r.x && c.y === r.y)) sty.hub(g, r.x, r.y); }
  C.circs.forEach((c, k) => { if (vis(c.y)) sty.circ(g, c, recent.some(e => e.cid === k) ? 1 : 0, ts); });
  // chispas
  for (const e of recent) {
    if (e.kind === 'peg' || e.kind === 'xylo') continue;
    const dt = ts - e.t, n = Math.round(3 + e.v * 7), col = { ice: '200,240,255', rock: '255,140,40', fire: '255,200,60', metal: '160,240,255', wood: '230,190,130', neon: '255,120,230', planet: '200,160,255', mm: '255,255,255' }[e.kind] || '255,255,255';
    for (let k = 0; k < n; k++) { const a = (k / n) * 6.28 + e.t * 13, s = 200 + ((k * 97 + e.t * 1000) % 200); g.fillStyle = `rgba(${col},${1 - dt / 0.3})`; g.fillRect(e.x + Math.cos(a) * s * dt - 2, e.y + Math.sin(a) * s * dt + 500 * dt * dt - 2, 5, 5); }
  }
  // estelas + canicas
  for (const [k, i] of order.slice(0, 3).entries()) for (let q = 9; q >= 1; q--) { const p = st.at(ts - q / 60), pq = st.at(ts - (q - 1) / 60);
    g.strokeStyle = `rgba(${k === 0 ? '255,216,74' : '255,255,255'},${(1 - q / 10) * 0.3})`; g.lineWidth = R * 1.4 * (1 - q / 10); g.lineCap = 'round'; g.beginPath(); g.moveTo(p[i][0], p[i][1]); g.lineTo(pq[i][0], pq[i][1]); g.stroke(); }
  for (let k = order.length - 1; k >= 0; k--) { const i = order[k], [x, y, rot] = fr[i]; drawMarble(g, sim.ms[i], x, y, rot, 1, k < 3 && ts > GATE ? MEDAL[k] : null); }
  if (ts > GATE + 0.3 && !raceOver) { const i = order[0]; crown(g, fr[i][0], fr[i][1] - R - 22, 1.1); }
  for (const [k, i] of sim.finish.entries()) { const m = sim.ms[i]; if (m.fin > ts || k > 2) continue;
    const a = easeBack((ts - m.fin) / 0.4) * clamp(1.6 - (ts - m.fin) / 1.5, 0, 1);
    if (a > 0) { g.save(); g.translate(fr[i][0], fr[i][1] - 75); g.scale(a, a); g.fillStyle = MEDAL[k]; g.beginPath(); g.arc(0, 0, 34, 0, 7); g.fill(); g.lineWidth = 5; g.strokeStyle = '#111'; g.stroke(); text(g, `${k + 1}`, 0, 3, { size: 40, weight: 900, color: '#111' }); g.restore(); } }
  g.restore();

  // cámara lenta: franjas de cine
  if (tv >= tm.slowA && tv < tm.slowB) { const a = clamp(Math.min(tv - tm.slowA, tm.slowB - tv) / 0.25, 0, 1); g.fillStyle = '#000'; g.fillRect(0, 0, W, 110 * a); g.fillRect(0, H - 110 * a, W, 110 * a); }
  // top 5: solo banderas y posición
  if (!raceOver && ts > GATE - 0.2) {
    order.slice(0, 5).forEach((i, k) => {
      const x = 92 + k * 112, y = 120, r = k === 0 ? 44 : 36;
      g.save(); g.beginPath(); g.arc(x + (k ? 18 : 0), y, r, 0, 7); g.clip(); drawFlag(g, sim.ms[i].code, x + (k ? 18 : 0) - r * 1.5, y - r, r * 3, r * 2); g.restore();
      g.lineWidth = 5; g.strokeStyle = k < 3 ? MEDAL[k] : '#fff'; g.beginPath(); g.arc(x + (k ? 18 : 0), y, r, 0, 7); g.stroke();
      g.fillStyle = k < 3 ? MEDAL[k] : '#fff'; g.beginPath(); g.arc(x + (k ? 18 : 0) + r * 0.75, y + r * 0.75, 17, 0, 7); g.fill(); g.lineWidth = 3; g.strokeStyle = '#111'; g.stroke();
      text(g, `${k + 1}`, x + (k ? 18 : 0) + r * 0.75, y + r * 0.75 + 1, { size: 22, weight: 900, color: '#111' });
    });
  }
  // 3-2-1
  if (tv < GATE + 0.45) {
    const steps = [[0.0, '3'], [0.45, '2'], [0.9, '1']];
    for (let k = steps.length - 1; k >= 0; k--) { const [t0, s] = steps[k]; if (tv >= t0 && tv < GATE) {
      if (f === Math.round(t0 * 30)) evOut.push({ t: t0, type: 'beep' });
      const q = (tv - t0) / 0.42; g.save(); g.globalAlpha = clamp(1.4 - q, 0, 1); g.translate(W / 2, H * 0.47); const sc = easeBack(Math.min(1, q * 2.4)); g.scale(sc, sc);
      text(g, s, 0, 0, { size: 300, weight: 900, italic: true, stroke: 28 }); g.restore(); break; } }
    if (f === Math.round(GATE * 30)) evOut.push({ t: GATE, type: 'go' });
    if (tv >= GATE) { const q = (tv - GATE) / 0.45; g.strokeStyle = `rgba(255,255,255,${1 - q})`; g.lineWidth = 30 * (1 - q); g.beginPath(); g.arc(W / 2, H * 0.47, 100 + q * 600, 0, 7); g.stroke(); }
  }
  // podio
  if (raceOver) {
    const pt = tv - st.raceEnd, a = clamp(pt / 0.4, 0, 1);
    g.fillStyle = `rgba(4,5,16,${0.8 * a})`; g.fillRect(0, 0, W, H);
    g.save(); g.translate(W / 2, H * 0.45); g.rotate(pt * 0.2); g.globalAlpha = 0.14 * a; g.fillStyle = '#ffd84a';
    for (let k = 0; k < 12; k++) { g.rotate(Math.PI / 6); g.beginPath(); g.moveTo(0, 0); g.lineTo(-90, -1300); g.lineTo(90, -1300); g.fill(); } g.restore();
    const top = sim.order.slice(0, 3), slots = [[1, -330, 260], [2, 330, 190], [0, 0, 380]];
    for (const [k, dx, h] of slots) {
      const m = sim.ms[top[k]]; if (!m) continue;
      const rise = easeOut((pt - 0.2 - k * 0.2) / 0.6); if (rise <= 0) continue;
      const bx = W / 2 + dx, by = 1380, hh = h * rise;
      g.fillStyle = MEDAL[k]; rrect(g, bx - 145, by - hh, 290, hh + 600, 20); g.fill(); g.lineWidth = 6; g.strokeStyle = '#111'; g.stroke();
      text(g, `${k + 1}`, bx, by - hh + 85, { size: 120, weight: 900, color: '#111', alpha: rise });
      const drop = easeBack((pt - 0.5 - k * 0.2) / 0.5);
      if (drop > 0) { const my = by - hh - 105 - (1 - drop) * 500, sc = k === 0 ? 4 : 3.2;
        drawMarble(g, m, bx, my, 0, sc, MEDAL[k]);
        if (k === 0) crown(g, bx, my - R * sc - 40, 2.6);
        text(g, m.name.toUpperCase(), bx, by - hh + 175, { size: k === 0 ? 44 : 36, weight: 900, color: '#111', alpha: drop }); }
    }
    if (pt > 0.5) for (let k = 0; k < 150; k++) { const dt = pt - 0.5, x = W / 2 + ((k * 137) % 1080 - 540) + Math.sin(dt * 3 + k) * 40, y = -40 + ((k * 61) % 300) + dt * (320 + (k % 7) * 60);
      g.save(); g.translate(x, y % (H + 60)); g.rotate(dt * 4 + k); g.fillStyle = ['#ffd84a', '#22d3ee', '#f472b6', '#4ade80', '#fff'][k % 5]; g.fillRect(-8, -4, 16, 8); g.restore(); }
  }
}
