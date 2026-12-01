// Motor de carreras de canicas para Shorts (1080x1920).
// Config en /races/<id>.json: { title, subtitle, circuit, seed, teams: ["ESP", ...] | [{color, name}] }
import { mulberry, clamp, lerp, easeOut, easeInOut, easeBack, drawFlag, FLAGS, rrect, text } from './lib.js';
export const W = 1080, H = 1920;

const R = 23, GRAV = 1750, SUB = 10, DT = 1 / 30 / SUB;
const XL = 40, XR = 1040;

// ---------------------------------------------------------------- circuitos
// Cada sección añade obstáculos a partir de y y devuelve la nueva y.
function build(circuit, rnd) {
  const C = { segs: [], pegs: [], spinners: [], bumpers: [], movers: [], labels: [] };
  const S = (x1, y1, x2, y2, kind = 'ramp') => C.segs.push({ a: [x1, y1], b: [x2, y2], kind });
  const sec = {
    zigzag(y, n = 3, drop = 260) {
      for (let i = 0; i < n; i++) {
        if (i % 2 === 0) S(XL, y, XR - 120, y + drop); else S(XR, y, XL + 120, y + drop);
        y += drop + 150;
      }
      return y + 60;
    },
    pegs(y, rows = 7) {
      for (let r = 0; r < rows; r++) {
        const off = r % 2 ? 55 : 0;
        for (let x = XL + 60 + off; x < XR - 40; x += 110) C.pegs.push({ x, y: y + r * 95, r: 11, hue: (r * 37 + y * 0.05) % 360 });
      }
      return y + rows * 95 + 80;
    },
    funnel(y, gap = 130) {
      const m = (XL + XR) / 2 + (rnd() - 0.5) * 300;
      S(XL, y, m - gap / 2, y + 200); S(XR, y, m + gap / 2, y + 200);
      return y + 330;
    },
    spinners(y, n = 1, len = 420) {
      for (let i = 0; i < n; i++) {
        const x = n === 1 ? (XL + XR) / 2 : XL + 140 + i * ((XR - XL - 280) / (n - 1));
        C.spinners.push({ x, y, len: n === 1 ? len : Math.min(len, (XR - XL) / n + 40), w: (i % 2 ? -1 : 1) * (1.8 + rnd() * 0.8) });
      }
      return y + 330;
    },
    bumpers(y, rows = 3) {
      for (let r = 0; r < rows; r++) {
        const n = r % 2 ? 3 : 4;
        for (let i = 0; i < n; i++) C.bumpers.push({ x: XL + (i + (r % 2 ? 1 : 0.5)) * ((XR - XL) / (n + (r % 2 ? 1 : 0))) , y: y + r * 190, r: 48 });
      }
      return y + rows * 190 + 60;
    },
    stairs(y, n = 6, dir = 1) {
      for (let i = 0; i < n; i++) {
        const w = 300, x0 = dir > 0 ? XL + i * 105 : XR - i * 105;
        S(x0, y, x0 + dir * w, y + 115);
        y += 165;
      }
      return y + 80;
    },
    mover(y) {
      C.movers.push({ y, cx: (XL + XR) / 2, amp: 250, len: 560, w: 1.6 + rnd() });
      return y + 200;
    },
    split(y) {  // dos carriles: uno con pivotes, otro con rampas
      const mid = (XL + XR) / 2;
      S(mid, y + 40, mid, y + 900, 'wall');
      for (let r = 0; r < 8; r++) for (let x = XL + 60 + (r % 2) * 50; x < mid - 30; x += 100) C.pegs.push({ x, y: y + 80 + r * 100, r: 10, hue: 160 + r * 10 });
      for (let i = 0; i < 4; i++) S(i % 2 ? XR : mid, y + 100 + i * 200, i % 2 ? mid + 90 : XR - 90, y + 230 + i * 200);
      S(XL, y + 860, mid - 70, y + 960); S(XR, y + 860, mid + 70, y + 960);
      return y + 1080;
    },
  };
  const plans = {
    neon: ['zigzag:3', 'pegs:8', 'funnel', 'spinners:1', 'zigzag:2', 'pegs:6', 'funnel', 'spinners:2', 'zigzag:2'],
    molinos: ['zigzag:1', 'spinners:2', 'funnel', 'spinners:3', 'funnel', 'spinners:1', 'pegs:5', 'spinners:2', 'funnel', 'spinners:3', 'zigzag:1'],
    pinball: ['zigzag:1', 'bumpers:3', 'funnel', 'pegs:5', 'bumpers:4', 'funnel', 'zigzag:2', 'bumpers:3', 'funnel'],
    escaleras: ['stairs:7:1', 'stairs:7:-1', 'mover', 'funnel', 'stairs:7:1', 'pegs:5', 'mover', 'stairs:7:-1', 'funnel'],
    laberinto: ['zigzag:1', 'split', 'mover', 'pegs:6', 'spinners:2', 'split', 'funnel', 'zigzag:2'],
  };
  let y = 260;
  for (const step of plans[circuit]) {
    const [name, ...args] = step.split(':');
    y = sec[name](y, ...args.map(Number));
  }
  C.finishY = y + 120;
  S(XL, C.finishY + 330, XR, C.finishY + 330, 'floor');
  S(XL, -600, XL, C.finishY + 340, 'wall'); S(XR, -600, XR, C.finishY + 340, 'wall');
  return C;
}

const PALETTES = {
  neon: ['#22d3ee', '#ec4899', '#0b1030', '#1a0b2e'], molinos: ['#facc15', '#f97316', '#1a1206', '#2a0f0a'],
  pinball: ['#a3e635', '#22d3ee', '#07160f', '#0b1a2a'], escaleras: ['#c084fc', '#60a5fa', '#120b2a', '#0b1530'],
  laberinto: ['#f43f5e', '#fbbf24', '#1a0710', '#1f1206'],
};
const CIRCUIT_NAMES = { neon: 'NEÓN ZIGZAG', molinos: 'LOS MOLINOS', pinball: 'PINBALL', escaleras: 'LAS ESCALERAS', laberinto: 'EL LABERINTO' };

// ---------------------------------------------------------------- simulación
function moverSeg(m, t) { const x = m.cx + Math.sin(t * m.w) * m.amp; return { a: [x - m.len / 2, m.y], b: [x + m.len / 2, m.y], vx: Math.cos(t * m.w) * m.w * m.amp }; }
function spinSeg(s, t) { const a = s.w * t, dx = Math.cos(a) * s.len / 2, dy = Math.sin(a) * s.len / 2; return { a: [s.x - dx, s.y - dy], b: [s.x + dx, s.y + dy] }; }

function simulate(cfg) {
  const rnd = mulberry(cfg.seed || 1);
  const C = build(cfg.circuit, rnd);
  const teams = cfg.teams.map((t, i) => typeof t === 'string' ? { code: t, name: FLAGS[t].name } : { ...t, code: 'C' + i });
  const n = teams.length, cols = Math.min(6, n);
  const ms = teams.map((tm, i) => ({ ...tm, i, x: XL + 90 + (i % cols) * ((XR - XL - 180) / (cols - 1)) + rnd() * 6, y: 150 - Math.floor(i / cols) * 55, vx: 0, vy: 0, rot: rnd() * 6, still: 0, fin: null }));
  const GATE = cfg.gate ?? 2.6;
  const frames = [], events = [], finish = [];
  const lastHit = {};
  const hit = (t, m, x, y, v, kind) => { if (lastHit[m.i] && t - lastHit[m.i] < 0.05) return; lastHit[m.i] = t; events.push({ t, type: 'hit', v: Math.min(1, v / 1400), kind, x, y }); };
  function seg(m, s, e, t, vel = null) {
    const [ax, ay] = s.a, [bx, by] = s.b, abx = bx - ax, aby = by - ay;
    let u = clamp(((m.x - ax) * abx + (m.y - ay) * aby) / (abx * abx + aby * aby), 0, 1);
    const px = ax + abx * u, py = ay + aby * u; let nx = m.x - px, ny = m.y - py; const d = Math.hypot(nx, ny);
    const rr = R + 6; if (d >= rr || d === 0) return; nx /= d; ny /= d; m.x += nx * (rr - d); m.y += ny * (rr - d);
    const [svx, svy] = vel ? vel(px, py) : [0, 0];
    const vn = (m.vx - svx) * nx + (m.vy - svy) * ny;
    if (vn < 0) { m.vx -= (1 + e) * vn * nx; m.vy -= (1 + e) * vn * ny; if (-vn > 250) hit(t, m, px, py, -vn, s.kind || 'ramp'); }
  }
  let endT = null;
  const maxT = cfg.maxT || 58;
  for (let f = 0; ; f++) {
    const t = f / 30;
    for (let k = 0; k < SUB; k++) {
      const tt = t + k * DT;
      const sps = C.spinners.map(s => ({ s, g: spinSeg(s, tt) })), mvs = C.movers.map(m => moverSeg(m, tt));
      for (const m of ms) {
        m.vy += GRAV * DT; m.x += m.vx * DT; m.y += m.vy * DT; m.vx *= 0.9997; m.rot += m.vx * DT / R;
        if (tt < GATE && m.y > 220 - R) { m.y = 220 - R; m.vy = Math.min(0, m.vy) * -0.2; }
        for (const s of C.segs) seg(m, s, s.kind === 'wall' ? 0.35 : s.kind === 'floor' ? 0.2 : 0.3, tt);
        for (const { s, g } of sps) seg(m, { ...g, kind: 'spin' }, 0.5, tt, (px, py) => [-s.w * (py - s.y), s.w * (px - s.x)]);
        for (const g of mvs) seg(m, { ...g, kind: 'mover' }, 0.4, tt, () => [g.vx, 0]);
        for (const p of C.pegs) {
          const dx = m.x - p.x, dy = m.y - p.y, d = Math.hypot(dx, dy), rr = R + p.r;
          if (d < rr && d > 0) { const nx = dx / d, ny = dy / d; m.x += nx * (rr - d); m.y += ny * (rr - d);
            const vn = m.vx * nx + m.vy * ny; if (vn < 0) { m.vx -= 1.55 * vn * nx; m.vy -= 1.55 * vn * ny; if (-vn > 200) hit(tt, m, p.x, p.y, -vn, 'peg'); } }
        }
        for (const b of C.bumpers) {
          const dx = m.x - b.x, dy = m.y - b.y, d = Math.hypot(dx, dy), rr = R + b.r;
          if (d < rr && d > 0) { const nx = dx / d, ny = dy / d; m.x += nx * (rr - d); m.y += ny * (rr - d);
            const vn = m.vx * nx + m.vy * ny; if (vn < 0) { m.vx -= 2.1 * vn * nx; m.vy -= 2.1 * vn * ny; m.vx += nx * 250; m.vy += ny * 250; hit(tt, m, b.x, b.y, 1400, 'bumper'); } }
        }
        m.x = clamp(m.x, XL + R, XR - R);
      }
      for (let i = 0; i < ms.length; i++) for (let j = i + 1; j < ms.length; j++) {
        const a = ms[i], b = ms[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy);
        if (d < 2 * R && d > 0) { const nx = dx / d, ny = dy / d, o = (2 * R - d) / 2; a.x -= nx * o; a.y -= ny * o; b.x += nx * o; b.y += ny * o;
          const rv = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny; if (rv < 0) { const im = -1.85 * rv / 2; a.vx -= im * nx; a.vy -= im * ny; b.vx += im * nx; b.vy += im * ny; if (-rv > 320) hit(tt, a, a.x + nx * R, a.y + ny * R, -rv * 0.7, 'mm'); } }
      }
    }
    // anti-atasco y meta
    for (const m of ms) {
      if (t > GATE && !m.fin && Math.hypot(m.vx, m.vy) < 25) { m.still += 1 / 30; if (m.still > 1.2) { m.vx += (rnd() - 0.5) * 500; m.vy -= 300; m.still = 0; } } else m.still = 0;
      if (!m.fin && m.y > C.finishY) { m.fin = t; finish.push(m.i); events.push({ t, type: 'finish', place: finish.length }); }
    }
    frames.push(ms.map(m => [m.x, m.y, m.rot]));
    if (endT === null && (finish.length >= Math.min(3, ms.length) || t > maxT)) endT = t + 1.6;
    if (endT !== null && t >= endT) break;
  }
  // orden final: los que llegaron, luego por y
  const last = frames[frames.length - 1];
  const order = [...finish, ...ms.filter(m => !m.fin).sort((a, b) => last[b.i][1] - last[a.i][1]).map(m => m.i)];
  return { C, ms, frames, events, finish, order, raceEnd: frames.length / 30, GATE };
}

// ---------------------------------------------------------------- render
export async function init(g, params) {
  const cfg = await (await fetch(`/races/${params.get('cfg')}.json`)).json();
  const sim = simulate(cfg);
  const PODIUM = 5.0;
  sim.events.push({ t: sim.raceEnd + 0.1, type: 'podium' });
  const rnd = mulberry(99);
  const stars = Array.from({ length: 180 }, () => ({ x: rnd() * W, y: rnd() * 3000, s: rnd() * 2.2 + 0.6, p: 0.15 + rnd() * 0.5 }));
  // cámara precalculada: sigue al mejor que aún no ha llegado
  const cam = []; let cy = -200;
  for (let f = 0; f < sim.frames.length; f++) {
    const fr = sim.frames[f], t = f / 30;
    const live = sim.ms.filter(m => m.fin === null || m.fin > t).map(m => m.i);
    const lead = (live.length ? live : sim.ms.map(m => m.i)).sort((a, b) => fr[b][1] - fr[a][1])[0];
    const target = t < sim.GATE ? -200 : Math.min(fr[lead][1] - H * 0.5, sim.C.finishY + 360 - H * 0.8);
    cy = lerp(cy, target, t < sim.GATE + 0.5 ? 0.05 : 0.11); cam.push(cy);
  }
  const pal = PALETTES[cfg.circuit];
  const st = { cfg, sim, cam, stars, pal, dur: sim.raceEnd + PODIUM, rankY: sim.ms.map((_, i) => i), rnd, emitted: 0 };
  return st;
}

function drawMarble(g, m, x, y, rot, scale = 1, ring = null) {
  const r = R * scale;
  g.save(); g.translate(x, y);
  g.fillStyle = 'rgba(0,0,0,0.35)'; g.beginPath(); g.ellipse(4 * scale, r * 0.95, r * 0.9, r * 0.3, 0, 0, 7); g.fill();
  g.beginPath(); g.arc(0, 0, r, 0, 7); g.save(); g.clip(); g.rotate(rot);
  if (m.color) { g.fillStyle = m.color; g.fillRect(-r, -r, 2 * r, 2 * r); g.fillStyle = 'rgba(255,255,255,0.25)'; g.fillRect(-r, -r * 0.15, 2 * r, r * 0.3); }
  else drawFlag(g, m.code, -r * 1.5, -r, r * 3, r * 2);
  g.restore();
  const sh = g.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.1, 0, 0, r * 1.1);
  sh.addColorStop(0, 'rgba(255,255,255,0.75)'); sh.addColorStop(0.25, 'rgba(255,255,255,0.12)'); sh.addColorStop(0.7, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(0,0,0,0.45)');
  g.fillStyle = sh; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill();
  g.lineWidth = 3 * Math.max(1, scale * 0.6); g.strokeStyle = ring || 'rgba(10,10,20,0.9)'; g.stroke();
  if (ring) { g.lineWidth = 6 * scale; g.strokeStyle = ring + '55'; g.beginPath(); g.arc(0, 0, r + 6 * scale, 0, 7); g.stroke(); }
  g.restore();
}
function chip(g, m, x, y, w, h) {
  g.save(); rrect(g, x, y, w, h, 6); g.clip();
  if (m.color) { g.fillStyle = m.color; g.fillRect(x, y, w, h); } else drawFlag(g, m.code, x, y, w, h);
  g.restore(); g.lineWidth = 2; g.strokeStyle = 'rgba(0,0,0,0.6)'; rrect(g, x, y, w, h, 6); g.stroke();
}
const MEDAL = ['#ffd84a', '#d9dde6', '#e0915a'];

export function frame(g, t, f, st, ev) {
  const { sim, pal, cfg } = st, C = sim.C;
  // eventos para el audio (una sola vez)
  if (f === 0) ev.push(...sim.events.filter(e => e.t < st.dur), ...[[0.15, 'whoosh']].map(([t, type]) => ({ t, type })));
  const raceF = Math.min(f, sim.frames.length - 1), fr = sim.frames[raceF];
  const cy = st.cam[raceF];
  const podium = t >= sim.raceEnd;
  // ranking en vivo
  const finishedBy = sim.finish.filter(i => sim.ms[i].fin <= t);
  const rest = sim.ms.map(m => m.i).filter(i => !finishedBy.includes(i)).sort((a, b) => fr[b][1] - fr[a][1]);
  const order = [...finishedBy, ...rest];
  order.forEach((i, k) => { st.rankY[i] = lerp(st.rankY[i], k, 0.4); });

  // fondo
  const bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, pal[2]); bg.addColorStop(1, pal[3]); g.fillStyle = bg; g.fillRect(0, 0, W, H);
  for (const s of st.stars) { const y = ((s.y - cy * s.p) % 2200 + 2200) % 2200 - 140; g.fillStyle = `rgba(200,210,255,${0.2 + s.p * 0.6})`; g.fillRect(s.x, y, s.s, s.s); }
  g.strokeStyle = 'rgba(255,255,255,0.05)'; g.lineWidth = 2;
  for (let y = -((cy * 0.6) % 90); y < H; y += 90) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }

  g.save(); g.translate(0, -cy);
  const vis = (y1, y2 = y1) => Math.max(y1, y2) > cy - 120 && Math.min(y1, y2) < cy + H + 120;
  const neon = (a, b, c1, c2, w = 14) => {
    const gr = g.createLinearGradient(a[0], a[1], b[0], b[1]); gr.addColorStop(0, c1); gr.addColorStop(1, c2);
    g.lineCap = 'round'; g.strokeStyle = gr; g.globalAlpha = 0.22; g.lineWidth = w * 2.8; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke();
    g.globalAlpha = 1; g.lineWidth = w; g.stroke(); g.strokeStyle = 'rgba(255,255,255,0.75)'; g.lineWidth = w * 0.25; g.stroke();
  };
  // salida
  const gateA = clamp((t - sim.GATE) / 0.25, 0, 1);
  if (gateA < 1) { g.fillStyle = `rgba(255,70,110,${1 - gateA})`; g.fillRect(XL, 220 - 6 + gateA * 40, XR - XL, 12); }
  // meta (cuadros)
  if (vis(C.finishY)) {
    for (let x = XL, k = 0; x < XR; x += 40, k++) for (let r = 0; r < 2; r++) { g.fillStyle = (k + r) % 2 ? '#fff' : '#111'; g.fillRect(x, C.finishY - 20 + r * 20, 40, 20); }
    text(g, 'META', W / 2, C.finishY - 60, { size: 54, weight: 900, italic: true, stroke: 12 });
    g.fillStyle = 'rgba(255,255,255,0.05)'; g.fillRect(XL, C.finishY, XR - XL, 330);
  }
  for (const s of C.segs) {
    if (s.kind === 'wall' && s.a[0] !== s.b[0]) continue;
    if (s.kind === 'wall') { const y1 = Math.max(s.a[1], cy - 60), y2 = Math.min(s.b[1], cy + H + 60); if (y2 > y1) neon([s.a[0], y1], [s.b[0], y2], '#3b82ff', '#a855f7', 10); continue; }
    if (vis(s.a[1], s.b[1])) neon(s.a, s.b, pal[0], pal[1], s.kind === 'floor' ? 18 : 14);
  }
  for (const s of C.spinners) if (vis(s.y)) { const sg = spinSeg(s, t); neon(sg.a, sg.b, '#facc15', '#f97316', 16); g.fillStyle = '#fff'; g.beginPath(); g.arc(s.x, s.y, 14, 0, 7); g.fill(); }
  for (const m of C.movers) if (vis(m.y)) { const sg = moverSeg(m, t); neon(sg.a, sg.b, '#f472b6', '#a78bfa', 16); }
  // destellos de impactos recientes
  const recent = sim.events.filter(e => e.type === 'hit' && e.t <= t && t - e.t < 0.45);
  for (const b of C.bumpers) if (vis(b.y)) {
    const fl = recent.some(e => e.kind === 'bumper' && Math.hypot(e.x - b.x, e.y - b.y) < 2) ? 1 : 0;
    g.fillStyle = `rgba(255,80,160,${0.25 + fl * 0.4})`; g.beginPath(); g.arc(b.x, b.y, b.r * (1.35 + fl * 0.25), 0, 7); g.fill();
    const gr = g.createRadialGradient(b.x - 12, b.y - 14, 4, b.x, b.y, b.r); gr.addColorStop(0, '#fff'); gr.addColorStop(0.3, fl ? '#fff1f8' : '#ff7ab8'); gr.addColorStop(1, '#b0125e');
    g.fillStyle = gr; g.beginPath(); g.arc(b.x, b.y, b.r, 0, 7); g.fill(); g.lineWidth = 5; g.strokeStyle = '#fff'; g.stroke();
  }
  for (const p of C.pegs) if (vis(p.y)) {
    const fl = recent.some(e => e.kind === 'peg' && e.x === p.x && e.y === p.y && t - e.t < 0.25) ? 1 : 0;
    g.fillStyle = `hsla(${p.hue},90%,60%,${0.25 + fl * 0.5})`; g.beginPath(); g.arc(p.x, p.y, p.r * (2.2 + fl), 0, 7); g.fill();
    g.fillStyle = fl ? '#fff' : `hsl(${p.hue},90%,70%)`; g.beginPath(); g.arc(p.x, p.y, p.r, 0, 7); g.fill();
  }
  // chispas deterministas
  for (const e of recent) {
    if (e.kind === 'peg' || t - e.t > 0.35) continue;
    const dt = t - e.t, n = Math.round(4 + e.v * 8);
    for (let k = 0; k < n; k++) { const a = (k / n) * 6.28 + e.t * 13, s = 220 + ((k * 97 + e.t * 1000) % 200);
      g.fillStyle = `rgba(255,${200 - k * 8},120,${1 - dt / 0.35})`; g.fillRect(e.x + Math.cos(a) * s * dt - 2, e.y + Math.sin(a) * s * dt + 500 * dt * dt - 2, 5, 5); }
  }
  // estelas del top 3
  const hist = k => sim.frames[Math.max(0, raceF - k)];
  for (const i of order.slice(0, 3)) {
    for (let k = 10; k >= 1; k--) { const p = hist(k), q = hist(k - 1); g.strokeStyle = `rgba(255,216,74,${(1 - k / 11) * 0.35})`; g.lineWidth = R * 1.4 * (1 - k / 11); g.lineCap = 'round';
      g.beginPath(); g.moveTo(p[i][0], p[i][1]); g.lineTo(q[i][0], q[i][1]); g.stroke(); }
  }
  for (let k = order.length - 1; k >= 0; k--) {
    const i = order[k], m = sim.ms[i];
    drawMarble(g, m, fr[i][0], fr[i][1], fr[i][2], 1, k < 3 && t > sim.GATE ? MEDAL[k] : null);
  }
  if (t > sim.GATE + 0.3 && !podium) {
    const i = order[0]; text(g, sim.ms[i].name.toUpperCase(), fr[i][0], fr[i][1] - R - 26, { size: 30, weight: 900, color: '#ffd84a', stroke: 8 });
  }
  // posiciones al cruzar la meta
  for (const [k, i] of sim.finish.entries()) {
    const m = sim.ms[i]; if (m.fin > t) continue;
    const a = easeBack((t - m.fin) / 0.4) * clamp(1.6 - (t - m.fin) / 1.5, 0, 1);
    if (a > 0 && k < 3) { g.save(); g.translate(fr[i][0], fr[i][1] - 70); g.scale(a, a);
      g.fillStyle = MEDAL[k]; g.beginPath(); g.arc(0, 0, 34, 0, 7); g.fill(); g.lineWidth = 5; g.strokeStyle = '#111'; g.stroke();
      text(g, `${k + 1}º`, 0, 2, { size: 34, weight: 900, color: '#111' }); g.restore(); }
  }
  g.restore();

  // HUD superior
  g.fillStyle = 'rgba(6,8,24,0.85)'; rrect(g, 30, 60, W - 60, 130, 30); g.fill();
  g.strokeStyle = pal[0] + '88'; g.lineWidth = 3; g.stroke();
  text(g, cfg.title, 60, 110, { size: 46, weight: 900, italic: true, align: 'left' });
  text(g, `${cfg.subtitle} · ${CIRCUIT_NAMES[cfg.circuit]}`, 62, 160, { size: 26, weight: 800, align: 'left', color: pal[0] });
  const rt = Math.max(0, Math.min(t, sim.raceEnd) - sim.GATE);
  text(g, `${rt.toFixed(1)}s`, W - 70, 125, { size: 52, font: 'Mono', align: 'right', color: '#fff' });
  // top 5 en vivo
  if (t > sim.GATE - 0.5 && !podium) {
    order.slice(0, 5).forEach((i, k) => {
      const m = sim.ms[i], x = 30 + k * 206, y = 210;
      g.fillStyle = k === 0 ? 'rgba(255,216,74,0.92)' : 'rgba(6,8,24,0.85)'; rrect(g, x, y, 196, 70, 16); g.fill();
      text(g, `${k + 1}`, x + 26, y + 36, { size: 32, weight: 900, color: k === 0 ? '#111' : '#fff', font: 'Mono' });
      chip(g, m, x + 50, y + 20, 44, 30);
      text(g, m.name.length > 8 ? m.name.slice(0, 7) + '.' : m.name, x + 102, y + 36, { size: 23, weight: 900, align: 'left', color: k === 0 ? '#111' : '#fff' });
    });
  }
  // intro: gancho
  if (t < sim.GATE) {
    const out = clamp((t - 1.5) / 0.4, 0, 1);
    if (out < 1) {
      g.fillStyle = `rgba(0,0,0,${0.55 * (1 - out)})`; g.fillRect(0, 0, W, H);
      g.save(); g.globalAlpha = 1 - out; g.translate(W / 2, H * 0.42); const s = easeBack(t / 0.45); g.scale(s, s);
      text(g, '¿QUIÉN GANA?', 0, -40, { size: 130, weight: 900, italic: true, stroke: 22, color: '#ffd84a' });
      text(g, 'Comenta tu favorito', 0, 70, { size: 50, weight: 800, stroke: 10 });
      const n = sim.ms.length, per = Math.min(n, 6);
      sim.ms.forEach((m, i) => { const a = clamp((t - 0.3 - i * 0.04) / 0.2, 0, 1); g.globalAlpha = (1 - out) * a;
        const x = (i % per - (per - 1) / 2) * 150, y = 200 + Math.floor(i / per) * 140;
        drawMarble(g, m, x, y, 0, 2.2); text(g, m.name, x, y + 75, { size: 24, weight: 800, stroke: 6 }); });
      g.restore();
    }
    const steps = [[1.4, '3'], [1.8, '2'], [2.2, '1'], [sim.GATE, '¡YA!']];
    for (let k = steps.length - 1; k >= 0; k--) { const [t0, s] = steps[k]; if (t >= t0) {
      if (f === Math.round(t0 * 30)) ev.push({ t: t0, type: k === 3 ? 'go' : 'beep' });
      const q = (t - t0) / 0.4; g.save(); g.globalAlpha = clamp(1.5 - q, 0, 1); g.translate(W / 2, H * 0.5); g.scale(easeBack(Math.min(1, q * 2.2)), easeBack(Math.min(1, q * 2.2)));
      text(g, s, 0, 0, { size: 260, weight: 900, italic: true, color: k === 3 ? '#4ade80' : '#fff', stroke: 26 }); g.restore(); break; } }
  } else if (t < sim.GATE + 0.45) {
    const q = (t - sim.GATE) / 0.4; g.save(); g.globalAlpha = clamp(1.5 - q, 0, 1); g.translate(W / 2, H * 0.5); g.scale(1 + q * 0.4, 1 + q * 0.4);
    text(g, '¡YA!', 0, 0, { size: 260, weight: 900, italic: true, color: '#4ade80', stroke: 26 }); g.restore();
  }
  // podio
  if (podium) {
    const pt = t - sim.raceEnd, a = clamp(pt / 0.4, 0, 1);
    g.fillStyle = `rgba(4,5,16,${0.82 * a})`; g.fillRect(0, 0, W, H);
    const ray = g.createRadialGradient(W / 2, H * 0.48, 0, W / 2, H * 0.48, 800); ray.addColorStop(0, `rgba(255,216,74,${0.35 * a})`); ray.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = ray; g.fillRect(0, 0, W, H);
    g.save(); g.translate(W / 2, H * 0.48); g.rotate(pt * 0.2); g.globalAlpha = 0.12 * a; g.fillStyle = '#ffd84a';
    for (let k = 0; k < 12; k++) { g.rotate(Math.PI / 6); g.beginPath(); g.moveTo(0, 0); g.lineTo(-90, -1200); g.lineTo(90, -1200); g.fill(); } g.restore();
    text(g, '¡CAMPEÓN!', W / 2, H * 0.2, { size: 120, weight: 900, italic: true, color: '#ffd84a', stroke: 22, alpha: easeOut(pt / 0.5) });
    const top = sim.order.slice(0, 3), slots = [[1, -330, 250], [2, 330, 180], [0, 0, 360]];
    for (const [k, dx, h] of slots) {
      const m = sim.ms[top[k]]; if (!m) continue;
      const rise = easeOut((pt - 0.3 - k * 0.25) / 0.6); if (rise <= 0) continue;
      const bx = W / 2 + dx, by = H * 0.78, hh = h * rise;
      g.fillStyle = MEDAL[k]; rrect(g, bx - 140, by - hh, 280, hh + 200, 18); g.fill(); g.lineWidth = 6; g.strokeStyle = '#111'; g.stroke();
      text(g, `${k + 1}`, bx, by - hh + 80, { size: 110, weight: 900, color: '#111', alpha: rise });
      const drop = easeBack((pt - 0.6 - k * 0.25) / 0.5);
      if (drop > 0) {
        const my = by - hh - 95 - (1 - drop) * 400;
        drawMarble(g, m, bx, my, 0, k === 0 ? 3.6 : 3.0, MEDAL[k]);
        text(g, m.name.toUpperCase(), bx, my - (k === 0 ? 120 : 105), { size: k === 0 ? 54 : 42, weight: 900, stroke: 10, color: k === 0 ? '#ffd84a' : '#fff' });
      }
    }
    if (pt > 1.5) text(g, '¿Quién ganará la próxima?', W / 2, H * 0.88, { size: 52, weight: 900, italic: true, stroke: 12, alpha: clamp((pt - 1.5) / 0.4, 0, 1) });
    if (pt > 1.8) text(g, 'COMENTA · SUSCRÍBETE', W / 2, H * 0.93, { size: 40, weight: 900, color: '#ffd84a', stroke: 10, alpha: clamp((pt - 1.8) / 0.4, 0, 1) });
    // confeti
    if (pt > 0.6) for (let k = 0; k < 120; k++) {
      const dt = pt - 0.6, x = W / 2 + ((k * 137) % 1000 - 500) + Math.sin(dt * 3 + k) * 40, y = -40 + ((k * 61) % 300) + dt * (300 + (k % 7) * 60);
      g.save(); g.translate(x, y % (H + 60)); g.rotate(dt * 4 + k); g.fillStyle = ['#ffd84a', '#22d3ee', '#f472b6', '#4ade80', '#fff'][k % 5]; g.fillRect(-8, -4, 16, 8); g.restore();
    }
  }
}
