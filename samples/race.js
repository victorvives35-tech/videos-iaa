// Motor de carreras de canicas para Shorts de ~1 minuto (1080x1920).
// Config en /races/<id>.json: { title, subtitle, circuit, seed, teams: ["ESP", ...] | [{color, name}] }
// Zonas con nombre, eliminaciones en cada control, adelantamientos, cámara lenta en la meta y podio.
import { mulberry, clamp, lerp, easeOut, easeInOut, easeBack, drawFlag, FLAGS, rrect, text } from './lib.js';
export const W = 1080, H = 1920;

const R = 23, GRAV = 1750, SUB = 10, SIMFPS = 60, DT = 1 / SIMFPS / (SUB / 2);
const XL = 40, XR = 1040;
const INTRO = 3.4;            // presentación antes de la cuenta atrás
const GATE = INTRO + 1.3;     // se abre la salida
const PODIUM = 6.0;
const SLOW = 0.3;             // velocidad de la cámara lenta

// ---------------------------------------------------------------- circuitos
function build(circuit, rnd) {
  const C = { segs: [], pegs: [], spinners: [], bumpers: [], movers: [], zones: [], checks: [] };
  const S = (x1, y1, x2, y2, kind = 'ramp') => C.segs.push({ a: [x1, y1], b: [x2, y2], kind });
  const sec = {
    zigzag(y, n = 3, drop = 250) {
      for (let i = 0; i < n; i++) { if (i % 2 === 0) S(XL, y, XR - 125, y + drop); else S(XR, y, XL + 125, y + drop); y += drop + 150; }
      return y + 60;
    },
    pegs(y, rows = 7) {
      for (let r = 0; r < rows; r++) { const off = r % 2 ? 55 : 0; for (let x = XL + 60 + off; x < XR - 40; x += 110) C.pegs.push({ x, y: y + r * 95, r: 11, hue: (r * 37 + y * 0.05) % 360 }); }
      return y + rows * 95 + 80;
    },
    funnel(y, gap = 125) { const m = (XL + XR) / 2 + (rnd() - 0.5) * 300; S(XL, y, m - gap / 2, y + 210); S(XR, y, m + gap / 2, y + 210); return y + 340; },
    spinners(y, n = 1, len = 430) {
      for (let i = 0; i < n; i++) {
        const x = n === 1 ? (XL + XR) / 2 : XL + 140 + i * ((XR - XL - 280) / (n - 1));
        C.spinners.push({ x, y, len: n === 1 ? len : Math.min(len, (XR - XL) / n + 40), w: (i % 2 ? -1 : 1) * (1.8 + rnd() * 0.8) });
      }
      return y + 330;
    },
    bumpers(y, rows = 3) {
      for (let r = 0; r < rows; r++) { const n = r % 2 ? 3 : 4; for (let i = 0; i < n; i++) C.bumpers.push({ x: XL + (i + (r % 2 ? 1 : 0.5)) * ((XR - XL) / (n + (r % 2 ? 1 : 0))), y: y + r * 190, r: 48 }); }
      return y + rows * 190 + 60;
    },
    stairs(y, n = 6, dir = 1) { for (let i = 0; i < n; i++) { const x0 = dir > 0 ? XL + i * 105 : XR - i * 105; S(x0, y, x0 + dir * 300, y + 115); y += 165; } return y + 80; },
    mover(y) { C.movers.push({ y, cx: (XL + XR) / 2, amp: 250, len: 560, w: 1.6 + rnd() }); return y + 210; },
    split(y) {
      const mid = (XL + XR) / 2; S(mid, y + 40, mid, y + 900, 'wall');
      for (let r = 0; r < 8; r++) for (let x = XL + 60 + (r % 2) * 50; x < mid - 30; x += 100) C.pegs.push({ x, y: y + 80 + r * 100, r: 10, hue: 160 + r * 10 });
      for (let i = 0; i < 4; i++) S(i % 2 ? XR : mid, y + 100 + i * 200, i % 2 ? mid + 90 : XR - 90, y + 230 + i * 200);
      S(XL, y + 860, mid - 70, y + 960); S(XR, y + 860, mid + 70, y + 960);
      return y + 1080;
    },
  };
  // zonas: [nombre, pasos...]; '!' = control de eliminación
  const plans = {
    neon: [['SALIDA NEÓN', 'zigzag:4'], ['LLUVIA DE PIVOTES', 'pegs:9', 'funnel', '!'], ['EL MOLINO', 'spinners:1', 'zigzag:3', 'spinners:2', 'funnel', '!'],
      ['ZIGZAG INFERNAL', 'zigzag:4', 'pegs:7', 'funnel', '!'], ['EL EMBUDO', 'pegs:6', 'funnel', 'zigzag:3', 'spinners:2', 'funnel'], ['RECTA FINAL', 'spinners:3', 'zigzag:3', 'funnel']],
    molinos: [['VALLE DEL VIENTO', 'zigzag:2', 'spinners:2', 'funnel'], ['TRES MOLINOS', 'spinners:3', 'funnel', 'spinners:1', 'zigzag:2', '!'],
      ['EL TORNADO', 'spinners:2', 'pegs:6', 'funnel', 'spinners:3', 'funnel', '!'], ['COLINAS', 'zigzag:4', 'spinners:2', 'funnel', '!'], ['HURACÁN', 'spinners:3', 'funnel', 'zigzag:3', 'spinners:2', 'funnel'], ['RECTA FINAL', 'spinners:3', 'zigzag:2', 'funnel']],
    pinball: [['MÁQUINA 1', 'zigzag:2', 'bumpers:3', 'funnel'], ['MULTIBOLA', 'pegs:6', 'bumpers:4', 'funnel', '!'], ['TILT', 'zigzag:3', 'bumpers:3', 'funnel', '!'],
      ['JACKPOT', 'pegs:6', 'bumpers:4', 'funnel', 'zigzag:2', '!'], ['BONUS', 'bumpers:3', 'funnel'], ['RECTA FINAL', 'bumpers:3', 'zigzag:2', 'funnel']],
    escaleras: [['LA TORRE', 'stairs:7:1', 'stairs:7:-1'], ['PLATAFORMAS', 'mover', 'funnel', 'stairs:7:1', 'mover', '!'], ['CASCADA', 'pegs:7', 'stairs:7:-1', 'funnel', '!'],
      ['EL ABISMO', 'mover', 'stairs:7:1', 'mover', 'stairs:7:-1', 'funnel', '!'], ['RASCACIELOS', 'stairs:7:1', 'mover', 'stairs:7:-1', 'funnel'], ['DERRUMBE', 'pegs:6', 'stairs:7:1', 'funnel'], ['RECTA FINAL', 'pegs:5', 'zigzag:2', 'funnel']],
    laberinto: [['LA ENTRADA', 'zigzag:2', 'split'], ['CRUCE', 'mover', 'pegs:6', 'spinners:2', 'funnel', '!'], ['DOBLE CAMINO', 'split', 'mover', 'funnel', '!'],
      ['EL NÚCLEO', 'spinners:3', 'pegs:6', 'split', 'funnel', '!'], ['SALIDA OCULTA', 'mover', 'zigzag:2', 'funnel'], ['RECTA FINAL', 'zigzag:3', 'funnel']],
  };
  let y = 260;
  for (const [name, ...steps] of plans[circuit]) {
    C.zones.push({ name, y: y - 40 });
    for (const step of steps) {
      if (step === '!') { C.checks.push(y + 20); y += 80; continue; }
      const [n, ...args] = step.split(':'); y = sec[n](y, ...args.map(Number));
    }
  }
  C.finishY = y + 120;
  S(XL, C.finishY + 330, XR, C.finishY + 330, 'floor');
  S(XL, -600, XL, C.finishY + 340, 'wall'); S(XR, -600, XR, C.finishY + 340, 'wall');
  return C;
}

const THEMES = {
  neon: { c: ['#22d3ee', '#ec4899'], bg: ['#0b1030', '#1a0b2e', '#05040f'], name: 'NEÓN ZIGZAG' },
  molinos: { c: ['#facc15', '#f97316'], bg: ['#2a1606', '#3a0f12', '#0d0505'], name: 'LOS MOLINOS' },
  pinball: { c: ['#a3e635', '#22d3ee'], bg: ['#07201a', '#0b1a2e', '#030a0a'], name: 'PINBALL' },
  escaleras: { c: ['#c084fc', '#60a5fa'], bg: ['#1a0d3a', '#0b1838', '#05040f'], name: 'LAS ESCALERAS' },
  laberinto: { c: ['#f43f5e', '#fbbf24'], bg: ['#2a0a14', '#2a1606', '#0a0405'], name: 'EL LABERINTO' },
};

// ---------------------------------------------------------------- simulación
const moverSeg = (m, t) => { const x = m.cx + Math.sin(t * m.w) * m.amp; return { a: [x - m.len / 2, m.y], b: [x + m.len / 2, m.y], vx: Math.cos(t * m.w) * m.w * m.amp }; };
const spinSeg = (s, t) => { const a = s.w * t, dx = Math.cos(a) * s.len / 2, dy = Math.sin(a) * s.len / 2; return { a: [s.x - dx, s.y - dy], b: [s.x + dx, s.y + dy] }; };

function simulate(cfg) {
  const rnd = mulberry(cfg.seed || 1);
  const C = build(cfg.circuit, rnd);
  const teams = cfg.teams.map((t, i) => typeof t === 'string' ? { code: t, name: FLAGS[t].name } : { ...t, code: 'C' + i });
  const cols = Math.min(6, teams.length);
  const ms = teams.map((tm, i) => ({ ...tm, i, x: XL + 90 + (i % cols) * ((XR - XL - 180) / (cols - 1)) + rnd() * 6, y: 150 - Math.floor(i / cols) * 55,
    vx: 0, vy: 0, rot: rnd() * 6, still: 0, fin: null, out: null, chk: 0 }));
  const frames = [], events = [], finish = [];
  const lastHit = {};
  const hit = (t, m, x, y, v, kind) => { if (lastHit[m.i] && t - lastHit[m.i] < 0.05) return; lastHit[m.i] = t; events.push({ t, type: 'hit', v: Math.min(1, v / 1400), kind, x, y }); };
  function seg(m, s, e, t, vel = null) {
    const [ax, ay] = s.a, [bx, by] = s.b, abx = bx - ax, aby = by - ay;
    const u = clamp(((m.x - ax) * abx + (m.y - ay) * aby) / (abx * abx + aby * aby), 0, 1);
    const px = ax + abx * u, py = ay + aby * u; let nx = m.x - px, ny = m.y - py; const d = Math.hypot(nx, ny);
    const rr = R + 6; if (d >= rr || d === 0) return; nx /= d; ny /= d; m.x += nx * (rr - d); m.y += ny * (rr - d);
    const [svx, svy] = vel ? vel(px, py) : [0, 0];
    const vn = (m.vx - svx) * nx + (m.vy - svy) * ny;
    if (vn < 0) { m.vx -= (1 + e) * vn * nx; m.vy -= (1 + e) * vn * ny; if (-vn > 250) hit(t, m, px, py, -vn, s.kind || 'ramp'); }
  }
  let endT = null, leader = -1, leaderSince = 0, zoneShown = 0, finalShown = false;
  const checkCount = C.checks.map(() => 0);
  const alive = () => ms.filter(m => m.out === null);
  for (let f = 0; ; f++) {
    const t = f / SIMFPS;
    for (let k = 0; k < SUB / 2; k++) {
      const tt = t + k * DT;
      const sps = C.spinners.map(s => ({ s, g: spinSeg(s, tt) })), mvs = C.movers.map(m => moverSeg(m, tt));
      const live = alive();
      for (const m of live) {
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
      for (let i = 0; i < live.length; i++) for (let j = i + 1; j < live.length; j++) {
        const a = live[i], b = live[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy);
        if (d < 2 * R && d > 0) { const nx = dx / d, ny = dy / d, o = (2 * R - d) / 2; a.x -= nx * o; a.y -= ny * o; b.x += nx * o; b.y += ny * o;
          const rv = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny; if (rv < 0) { const im = -1.85 * rv / 2; a.vx -= im * nx; a.vy -= im * ny; b.vx += im * nx; b.vy += im * ny; if (-rv > 320) hit(tt, a, a.x + nx * R, a.y + ny * R, -rv * 0.7, 'mm'); } }
      }
    }
    for (const m of alive()) {
      if (t > GATE && !m.fin && Math.hypot(m.vx, m.vy) < 25) { m.still += 1 / SIMFPS; if (m.still > 1.2) { m.vx += (rnd() - 0.5) * 500; m.vy -= 300; m.still = 0; } } else m.still = 0;
      while (m.out === null && m.chk < C.checks.length && m.y > C.checks[m.chk]) {
        const c = m.chk++; checkCount[c]++;
        const al = alive();
        if (checkCount[c] === al.length - 1 && al.length > 4) { // el último en pasar queda eliminado
          const last = al.find(x => x.chk <= c);
          if (last) { last.out = t; events.push({ t, type: 'elim', i: last.i, x: last.x, y: last.y, left: al.length - 1 }); }
        }
      }
      if (m.out === null && !m.fin && m.y > C.finishY) { m.fin = t; finish.push(m.i); events.push({ t, type: 'finish', place: finish.length, i: m.i }); }
    }
    const racing = alive().filter(m => !m.fin);
    if (t > GATE && racing.length) {
      const L = racing.reduce((a, b) => (b.y > a.y ? b : a));
      if (L.i !== leader) { if (leader >= 0 && t - leaderSince > 0.8 && finish.length === 0) events.push({ t, type: 'overtake', i: L.i }); leader = L.i; leaderSince = t; }
      while (zoneShown < C.zones.length && L.y > C.zones[zoneShown].y) { if (zoneShown > 0) events.push({ t, type: 'zone', n: zoneShown }); zoneShown++; }
      if (!finalShown && L.y > C.finishY - 900) { finalShown = true; events.push({ t, type: 'final' }); }
    }
    frames.push(ms.map(m => [m.x, m.y, m.rot, m.out === null ? 1 : 0, Math.hypot(m.vx, m.vy)]));
    if (endT === null && (finish.length >= 3 || t > (cfg.maxT || 75))) endT = t + 1.6;
    if (endT !== null && t >= endT) break;
  }
  // los adelantamientos muy seguidos se filtran (máx. uno cada 3 s)
  let lastOv = -9;
  const evs = events.filter(e => { if (e.type !== 'overtake') return true; if (e.t - lastOv < 3) return false; lastOv = e.t; return true; });
  const last = frames[frames.length - 1];
  const order = [...finish, ...ms.filter(m => !m.fin && m.out === null).sort((a, b) => last[b.i][1] - last[a.i][1]).map(m => m.i),
    ...ms.filter(m => m.out !== null).sort((a, b) => b.out - a.out).map(m => m.i)];
  return { C, ms, frames, events: evs, finish, order, simEnd: frames.length / SIMFPS };
}

// ---------------------------------------------------------------- tiempo: vídeo <-> simulación (cámara lenta en la meta)
function timeMap(sim) {
  const f1 = sim.finish.length ? sim.ms[sim.finish[0]].fin : 1e9;
  const a = f1 - 1.1, b = f1 + 0.55;
  const vA = a, vB = a + (b - a) / SLOW;
  const toVid = ts => ts < a ? ts : ts < b ? a + (ts - a) / SLOW : vB + (ts - b);
  const toSim = tv => tv < vA ? tv : tv < vB ? a + (tv - vA) * SLOW : b + (tv - vB);
  return { toVid, toSim, slowA: vA, slowB: vB };
}

// ---------------------------------------------------------------- init
export async function init(g, params) {
  const cfg = await (await fetch(`/races/${params.get('cfg')}.json`)).json();
  const sim = simulate(cfg);
  const tm = timeMap(sim);
  const raceEnd = tm.toVid(sim.simEnd);
  const dur = raceEnd + PODIUM;
  const ev = sim.events.map(e => ({ ...e, tv: tm.toVid(e.t) }));
  ev.push({ tv: raceEnd + 0.1, type: 'podium' });
  if (sim.finish.length) ev.push({ tv: tm.slowA, type: 'slowmo' });
  const close = sim.finish.length > 1 && (sim.ms[sim.finish[1]].fin - sim.ms[sim.finish[0]].fin) < 0.6;
  const at = ts => { const k = clamp(ts * SIMFPS, 0, sim.frames.length - 1), i = Math.floor(k), j = Math.min(i + 1, sim.frames.length - 1), u = k - i;
    return sim.frames[i].map((p, n) => { const q = sim.frames[j][n]; return [lerp(p[0], q[0], u), lerp(p[1], q[1], u), lerp(p[2], q[2], u), q[3], p[4]]; }); };
  // cámara: sigue al líder y hace zoom según lo agrupada que va la carrera
  const nF = Math.ceil(dur * 30), cam = [];
  let cy = -150, zoom = 0.95;
  for (let f = 0; f < nF; f++) {
    const tv = Math.min(f / 30, raceEnd), ts = tm.toSim(tv), fr = at(ts);
    const racing = sim.ms.filter(m => (m.fin === null || m.fin > ts) && fr[m.i][3]).map(m => m.i);
    const pool = racing.length ? racing : sim.finish;
    const ys = pool.map(i => fr[i][1]).sort((a, b) => b - a);
    const lead = ys[0], fifth = ys[Math.min(4, ys.length - 1)];
    const zt = ts < GATE ? 0.95 : clamp((H * 0.62) / (Math.max(250, lead - fifth) + 450), 0.88, 1.18);
    zoom = lerp(zoom, zt, 0.035);
    const target = ts < GATE ? -150 : Math.min(lead - (H / zoom) * 0.58, sim.C.finishY + 380 - H / zoom);
    cy = lerp(cy, target, ts < GATE + 0.5 ? 0.06 : 0.12);
    cam.push({ cy, zoom });
  }
  const rnd = mulberry(99);
  const bokeh = Array.from({ length: 60 }, () => ({ x: rnd() * W, y: rnd() * 2400, r: 8 + rnd() * 40, p: 0.1 + rnd() * 0.35, h: rnd() }));
  const specks = Array.from({ length: 160 }, () => ({ x: rnd() * W, y: rnd() * 2200, s: rnd() * 2.2 + 0.6, p: 0.15 + rnd() * 0.5 }));
  return { cfg, sim, tm, at, cam, ev, close, raceEnd, dur, bokeh, specks, theme: THEMES[cfg.circuit], rankY: sim.ms.map((_, i) => i), pushed: false };
}

// ---------------------------------------------------------------- dibujo
const MEDAL = ['#ffd84a', '#d9dde6', '#e0915a'];
function drawMarble(g, m, x, y, rot, scale = 1, ring = null, alpha = 1) {
  const r = R * scale;
  g.save(); g.globalAlpha *= alpha; g.translate(x, y);
  g.fillStyle = 'rgba(0,0,0,0.35)'; g.beginPath(); g.ellipse(4 * scale, r * 0.95, r * 0.9, r * 0.3, 0, 0, 7); g.fill();
  g.beginPath(); g.arc(0, 0, r, 0, 7); g.save(); g.clip(); g.rotate(rot);
  if (m.color) { g.fillStyle = m.color; g.fillRect(-r, -r, 2 * r, 2 * r); g.fillStyle = 'rgba(255,255,255,0.25)'; g.fillRect(-r, -r * 0.15, 2 * r, r * 0.3); }
  else drawFlag(g, m.code, -r * 1.5, -r, r * 3, r * 2);
  g.restore();
  const sh = g.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.1, 0, 0, r * 1.1);
  sh.addColorStop(0, 'rgba(255,255,255,0.8)'); sh.addColorStop(0.25, 'rgba(255,255,255,0.12)'); sh.addColorStop(0.7, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(0,0,0,0.5)');
  g.fillStyle = sh; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill();
  g.lineWidth = 3 * Math.max(1, scale * 0.6); g.strokeStyle = ring || 'rgba(10,10,20,0.9)'; g.stroke();
  if (ring) { g.lineWidth = 6 * scale; g.strokeStyle = ring + '66'; g.beginPath(); g.arc(0, 0, r + 6 * scale, 0, 7); g.stroke(); }
  g.restore();
}
function chip(g, m, x, y, w, h) {
  g.save(); rrect(g, x, y, w, h, 6); g.clip();
  if (m.color) { g.fillStyle = m.color; g.fillRect(x, y, w, h); } else drawFlag(g, m.code, x, y, w, h);
  g.restore(); g.lineWidth = 2; g.strokeStyle = 'rgba(0,0,0,0.6)'; rrect(g, x, y, w, h, 6); g.stroke();
}
function banner(g, y, a, title, sub, col, subCol = '#fff') {
  if (a <= 0) return;
  const k = easeOut(clamp(a, 0, 1));
  g.save(); g.translate((1 - k) * -W, y); g.globalAlpha = clamp(a * 3, 0, 1);
  g.fillStyle = 'rgba(0,0,0,0.35)'; g.beginPath(); g.moveTo(-10, -62); g.lineTo(W - 50, -62); g.lineTo(W - 10, 88); g.lineTo(30, 88); g.fill();
  g.fillStyle = col; g.beginPath(); g.moveTo(-20, -75); g.lineTo(W - 60, -75); g.lineTo(W - 20, 75); g.lineTo(20, 75); g.fill();
  g.strokeStyle = 'rgba(255,255,255,0.5)'; g.lineWidth = 4; g.stroke();
  text(g, title, W / 2, -16, { size: 68, weight: 900, italic: true, stroke: 12 });
  if (sub) text(g, sub, W / 2, 44, { size: 32, weight: 900, color: subCol, stroke: 6 });
  g.restore();
}

export function frame(g, tv, f, st, evOut) {
  const { sim, tm, theme, cfg } = st, C = sim.C;
  if (!st.pushed) { st.pushed = true; evOut.push(...st.ev.filter(e => e.tv < st.dur).map(e => ({ ...e, t: e.tv }))); }
  const raceOver = tv >= st.raceEnd;
  const ts = tm.toSim(Math.min(tv, st.raceEnd));
  const fr = st.at(ts);
  const { cy, zoom } = st.cam[Math.min(f, st.cam.length - 1)];
  const slow = tv >= tm.slowA && tv < tm.slowB;
  const finishedBy = sim.finish.filter(i => sim.ms[i].fin <= ts);
  const outBy = sim.ms.filter(m => m.out !== null && m.out <= ts).sort((a, b) => b.out - a.out).map(m => m.i);
  const rest = sim.ms.map(m => m.i).filter(i => !finishedBy.includes(i) && !outBy.includes(i)).sort((a, b) => fr[b][1] - fr[a][1]);
  const order = [...finishedBy, ...rest, ...outBy];
  order.forEach((i, k) => { st.rankY[i] = lerp(st.rankY[i], k, 0.35); });
  const aliveN = sim.ms.length - outBy.length;

  // ---------- fondo con profundidad
  const bg = g.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, theme.bg[0]); bg.addColorStop(0.6, theme.bg[1]); bg.addColorStop(1, theme.bg[2]);
  g.fillStyle = bg; g.fillRect(0, 0, W, H);
  g.globalCompositeOperation = 'lighter';
  for (const b of st.bokeh) {
    const y = ((b.y - cy * b.p) % 2400 + 2400) % 2400 - 240, col = b.h > 0.5 ? theme.c[0] : theme.c[1];
    const r = g.createRadialGradient(b.x, y, 0, b.x, y, b.r * 2); r.addColorStop(0, col + '30'); r.addColorStop(1, col + '00');
    g.fillStyle = r; g.fillRect(b.x - b.r * 2, y - b.r * 2, b.r * 4, b.r * 4);
  }
  g.globalCompositeOperation = 'source-over';
  for (const s of st.specks) { const y = ((s.y - cy * s.p) % 2200 + 2200) % 2200 - 140; g.fillStyle = `rgba(220,225,255,${0.15 + s.p * 0.5})`; g.fillRect(s.x, y, s.s, s.s); }

  // ---------- mundo
  g.save();
  g.translate(W / 2, 0); g.scale(zoom, zoom); g.translate(-W / 2, -cy);
  const vTop = cy - 150, vBot = cy + H / zoom + 150;
  const vis = (y1, y2 = y1) => Math.max(y1, y2) > vTop && Math.min(y1, y2) < vBot;
  g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(XL, vTop, XR - XL, vBot - vTop);
  const neon = (a, b, c1, c2, w = 14) => {
    g.lineCap = 'round';
    g.strokeStyle = 'rgba(0,0,0,0.55)'; g.lineWidth = w + 6; g.beginPath(); g.moveTo(a[0] + 6, a[1] + 12); g.lineTo(b[0] + 6, b[1] + 12); g.stroke();
    const gr = g.createLinearGradient(a[0], a[1], b[0], b[1]); gr.addColorStop(0, c1); gr.addColorStop(1, c2);
    g.strokeStyle = gr; g.globalAlpha = 0.25; g.lineWidth = w * 2.8; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke();
    g.globalAlpha = 1; g.lineWidth = w; g.stroke();
    g.strokeStyle = 'rgba(255,255,255,0.8)'; g.lineWidth = w * 0.22; g.beginPath(); g.moveTo(a[0], a[1] - w * 0.2); g.lineTo(b[0], b[1] - w * 0.2); g.stroke();
  };
  const gateA = clamp((ts - GATE) / 0.25, 0, 1);
  if (gateA < 1) { g.fillStyle = `rgba(255,70,110,${1 - gateA})`; g.fillRect(XL, 214 + gateA * 40, XR - XL, 12); }
  C.zones.forEach((z, n) => { if (n && vis(z.y)) { g.fillStyle = 'rgba(255,255,255,0.06)'; g.fillRect(XL, z.y - 3, XR - XL, 6);
    text(g, `ZONA ${n + 1} · ${z.name}`, W / 2, z.y - 28, { size: 30, weight: 900, color: 'rgba(255,255,255,0.35)' }); } });
  C.checks.forEach(y => { if (vis(y)) { g.globalAlpha = 0.6; for (let x = XL; x < XR; x += 50) { g.fillStyle = Math.round((x - XL) / 50) % 2 ? '#ef4444' : '#fff'; g.fillRect(x, y - 5, 50, 10); } g.globalAlpha = 1;
    text(g, 'ELIMINACIÓN', XR - 20, y - 26, { size: 26, weight: 900, color: '#f87171', align: 'right' }); } });
  if (vis(C.finishY)) {
    for (let x = XL, k = 0; x < XR; x += 40, k++) for (let r = 0; r < 2; r++) { g.fillStyle = (k + r) % 2 ? '#fff' : '#111'; g.fillRect(x, C.finishY - 20 + r * 20, 40, 20); }
    text(g, 'META', W / 2, C.finishY - 64, { size: 60, weight: 900, italic: true, stroke: 12 });
    g.fillStyle = 'rgba(255,255,255,0.05)'; g.fillRect(XL, C.finishY, XR - XL, 330);
  }
  for (const s of C.segs) {
    if (s.kind === 'wall' && s.a[0] === s.b[0] && (s.a[0] === XL || s.a[0] === XR)) { neon([s.a[0], Math.max(s.a[1], vTop)], [s.b[0], Math.min(s.b[1], vBot)], '#3b82ff', '#a855f7', 10); continue; }
    if (vis(s.a[1], s.b[1])) neon(s.a, s.b, theme.c[0], theme.c[1], s.kind === 'floor' ? 18 : 14);
  }
  for (const s of C.spinners) if (vis(s.y)) { const sg = spinSeg(s, ts); neon(sg.a, sg.b, '#facc15', '#f97316', 16); g.fillStyle = '#fff'; g.beginPath(); g.arc(s.x, s.y, 14, 0, 7); g.fill(); g.lineWidth = 4; g.strokeStyle = '#111'; g.stroke(); }
  for (const m of C.movers) if (vis(m.y)) { const sg = moverSeg(m, ts); neon(sg.a, sg.b, '#f472b6', '#a78bfa', 16); }
  const recent = st.ev.filter(e => e.type === 'hit' && e.t <= ts && ts - e.t < 0.45);
  for (const b of C.bumpers) if (vis(b.y)) {
    const fl = recent.some(e => e.kind === 'bumper' && e.x === b.x && e.y === b.y) ? 1 : 0;
    g.fillStyle = `rgba(255,80,160,${0.25 + fl * 0.4})`; g.beginPath(); g.arc(b.x, b.y, b.r * (1.35 + fl * 0.25), 0, 7); g.fill();
    const gr = g.createRadialGradient(b.x - 12, b.y - 14, 4, b.x, b.y, b.r); gr.addColorStop(0, '#fff'); gr.addColorStop(0.3, fl ? '#fff1f8' : '#ff7ab8'); gr.addColorStop(1, '#b0125e');
    g.fillStyle = gr; g.beginPath(); g.arc(b.x, b.y, b.r, 0, 7); g.fill(); g.lineWidth = 5; g.strokeStyle = '#fff'; g.stroke();
  }
  for (const p of C.pegs) if (vis(p.y)) {
    const fl = recent.some(e => e.kind === 'peg' && e.x === p.x && e.y === p.y && ts - e.t < 0.25) ? 1 : 0;
    g.fillStyle = `hsla(${p.hue},90%,60%,${0.22 + fl * 0.5})`; g.beginPath(); g.arc(p.x, p.y, p.r * (2.2 + fl), 0, 7); g.fill();
    g.fillStyle = fl ? '#fff' : `hsl(${p.hue},90%,70%)`; g.beginPath(); g.arc(p.x, p.y, p.r, 0, 7); g.fill();
  }
  for (const e of recent) {
    if (e.kind === 'peg' || ts - e.t > 0.35) continue;
    const dt = ts - e.t, n = Math.round(4 + e.v * 8);
    for (let k = 0; k < n; k++) { const a = (k / n) * 6.28 + e.t * 13, s = 220 + ((k * 97 + e.t * 1000) % 200);
      g.fillStyle = `rgba(255,${200 - k * 8},120,${1 - dt / 0.35})`; g.fillRect(e.x + Math.cos(a) * s * dt - 2, e.y + Math.sin(a) * s * dt + 500 * dt * dt - 2, 5, 5); }
  }
  for (const e of st.ev) if (e.type === 'elim' && ts >= e.t && ts - e.t < 0.9) {
    const dt = ts - e.t, m = sim.ms[e.i];
    g.strokeStyle = `rgba(255,80,80,${1 - dt / 0.9})`; g.lineWidth = 8; g.beginPath(); g.arc(e.x, e.y, 30 + dt * 300, 0, 7); g.stroke();
    for (let k = 0; k < 18; k++) { const a = k / 18 * 6.28, s = 250 + (k % 5) * 80;
      g.fillStyle = k % 2 ? '#fff' : '#ff4d4d'; g.globalAlpha = 1 - dt / 0.9; g.fillRect(e.x + Math.cos(a) * s * dt - 4, e.y + Math.sin(a) * s * dt + 600 * dt * dt - 4, 9, 9); }
    g.globalAlpha = 1;
    if (dt < 0.25) drawMarble(g, m, e.x, e.y, 0, 1 + dt * 3, '#ff4d4d', 1 - dt / 0.25);
  }
  for (const [k, i] of order.slice(0, 3).entries()) {
    if (!fr[i][3]) continue;
    for (let q = 10; q >= 1; q--) { const p = st.at(ts - q / 60), pq = st.at(ts - (q - 1) / 60);
      g.strokeStyle = `rgba(${k === 0 ? '255,216,74' : '255,255,255'},${(1 - q / 11) * 0.32})`; g.lineWidth = R * 1.4 * (1 - q / 11); g.lineCap = 'round';
      g.beginPath(); g.moveTo(p[i][0], p[i][1]); g.lineTo(pq[i][0], pq[i][1]); g.stroke(); }
  }
  for (let k = order.length - 1; k >= 0; k--) {
    const i = order[k]; if (!fr[i][3]) continue;
    const [x, y, rot, , v] = fr[i];
    if (v > 1100) { g.strokeStyle = 'rgba(255,255,255,0.25)'; g.lineWidth = 3; for (let q = -1; q <= 1; q++) { g.beginPath(); g.moveTo(x + q * 14, y - R - 10); g.lineTo(x + q * 14, y - R - 10 - (v - 1000) * 0.08); g.stroke(); } }
    drawMarble(g, sim.ms[i], x, y, rot, 1, k < 3 && ts > GATE ? MEDAL[k] : null);
  }
  if (ts > GATE + 0.3 && !raceOver) { const i = order[0]; if (fr[i][3]) text(g, sim.ms[i].name.toUpperCase(), fr[i][0], fr[i][1] - R - 30, { size: 32, weight: 900, color: '#ffd84a', stroke: 8 }); }
  for (const [k, i] of sim.finish.entries()) {
    const m = sim.ms[i]; if (m.fin > ts || k > 2) continue;
    const a = easeBack((ts - m.fin) / 0.4) * clamp(1.6 - (ts - m.fin) / 1.5, 0, 1);
    if (a > 0) { g.save(); g.translate(fr[i][0], fr[i][1] - 75); g.scale(a, a);
      g.fillStyle = MEDAL[k]; g.beginPath(); g.arc(0, 0, 36, 0, 7); g.fill(); g.lineWidth = 5; g.strokeStyle = '#111'; g.stroke();
      text(g, `${k + 1}º`, 0, 2, { size: 34, weight: 900, color: '#111' }); g.restore(); }
  }
  g.restore();

  // ---------- cámara lenta
  if (slow) {
    const a = clamp(Math.min(tv - tm.slowA, tm.slowB - tv) / 0.25, 0, 1);
    g.fillStyle = `rgba(0,0,0,${0.9 * a})`; g.fillRect(0, 0, W, 120 * a); g.fillRect(0, H - 120 * a, W, 120 * a);
    const vg = g.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, H * 0.75); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, `rgba(0,0,0,${0.5 * a})`);
    g.fillStyle = vg; g.fillRect(0, 0, W, H);
    text(g, st.close ? 'FOTO FINISH' : 'CÁMARA LENTA', W / 2, H - 60 * a, { size: 50, weight: 900, italic: true, color: '#ffd84a', alpha: a });
  }

  // ---------- HUD
  if (!raceOver && tv > INTRO - 0.3) {
    g.save(); g.globalAlpha = clamp((tv - INTRO + 0.3) / 0.3, 0, 1);
    g.fillStyle = 'rgba(6,8,24,0.86)'; rrect(g, 30, 60, W - 60, 128, 30); g.fill(); g.strokeStyle = theme.c[0] + '99'; g.lineWidth = 3; g.stroke();
    text(g, cfg.title, 60, 108, { size: 44, weight: 900, italic: true, align: 'left' });
    text(g, `${cfg.subtitle} · ${theme.name}`, 62, 157, { size: 25, weight: 800, align: 'left', color: theme.c[0] });
    text(g, `${Math.max(0, ts - GATE).toFixed(1)}s`, W - 66, 108, { size: 46, font: 'Mono', align: 'right' });
    text(g, `QUEDAN ${aliveN}`, W - 66, 157, { size: 25, weight: 900, align: 'right', color: aliveN < sim.ms.length ? '#f87171' : '#9ca3af' });
    order.slice(0, 5).forEach((i, k) => {
      const m = sim.ms[i], x = 30 + k * 206, y = 204;
      g.fillStyle = k === 0 ? 'rgba(255,216,74,0.94)' : 'rgba(6,8,24,0.86)'; rrect(g, x, y, 196, 68, 16); g.fill();
      text(g, `${k + 1}`, x + 26, y + 35, { size: 30, weight: 900, color: k === 0 ? '#111' : '#fff', font: 'Mono' });
      chip(g, m, x + 48, y + 19, 44, 30);
      text(g, m.name.length > 8 ? m.name.slice(0, 7) + '.' : m.name, x + 100, y + 35, { size: 23, weight: 900, align: 'left', color: k === 0 ? '#111' : '#fff' });
    });
    const bx = W - 22, by0 = 320, by1 = H - 200;
    g.fillStyle = 'rgba(6,8,24,0.7)'; rrect(g, bx - 12, by0 - 14, 24, by1 - by0 + 28, 12); g.fill();
    C.checks.forEach(c => { const y = lerp(by0, by1, c / C.finishY); g.fillStyle = '#ef4444'; g.fillRect(bx - 14, y - 2, 28, 4); });
    g.fillStyle = '#fff'; g.fillRect(bx - 14, by1 - 3, 28, 6);
    for (let k = order.length - 1; k >= 0; k--) { const i = order[k]; if (outBy.includes(i)) continue;
      const y = lerp(by0, by1, clamp(fr[i][1] / C.finishY, 0, 1)); g.save(); g.beginPath(); g.arc(bx, y, 11, 0, 7); g.clip();
      const m = sim.ms[i]; if (m.color) { g.fillStyle = m.color; g.fillRect(bx - 11, y - 11, 22, 22); } else drawFlag(g, m.code, bx - 16, y - 11, 32, 22); g.restore();
      g.lineWidth = 2; g.strokeStyle = k === 0 ? '#ffd84a' : '#000'; g.beginPath(); g.arc(bx, y, 11, 0, 7); g.stroke(); }
    g.restore();
  }
  // banners
  if (!raceOver) for (const e of st.ev) {
    const dt = tv - e.tv; if (dt < 0 || dt > 2.0) continue;
    const a = dt < 1.6 ? clamp(dt / 0.25, 0, 1) : 1 - (dt - 1.6) / 0.4;
    if (e.type === 'zone') banner(g, 470, a, `ZONA ${e.n + 1}`, C.zones[e.n].name, theme.c[1] + 'ee');
    else if (e.type === 'final') banner(g, 470, a, '¡RECTA FINAL!', 'el primero en llegar gana', '#16a34aee');
    else if (e.type === 'elim') banner(g, 470, a, 'ELIMINADO', `${sim.ms[e.i].name.toUpperCase()} · quedan ${e.left}`, '#dc2626ee');
    else if (e.type === 'overtake') banner(g, 1650, a * 0.9, '¡ADELANTAMIENTO!', `${sim.ms[e.i].name.toUpperCase()} pasa a liderar`, '#2563ebee', '#ffd84a');
  }

  // ---------- intro
  if (tv < INTRO + 0.5) {
    const out = clamp((tv - INTRO) / 0.4, 0, 1);
    g.save(); g.globalAlpha = 1 - out;
    g.fillStyle = 'rgba(3,4,14,0.9)'; g.fillRect(0, 0, W, H);
    const ray = g.createRadialGradient(W / 2, H * 0.4, 0, W / 2, H * 0.4, 900); ray.addColorStop(0, theme.c[0] + '44'); ray.addColorStop(1, '#00000000'); g.fillStyle = ray; g.fillRect(0, 0, W, H);
    const a1 = easeBack(tv / 0.45);
    g.save(); g.translate(W / 2, 300); g.scale(a1, a1);
    text(g, cfg.title, 0, 0, { size: 84, weight: 900, italic: true, stroke: 16 });
    g.fillStyle = theme.c[0]; rrect(g, -340, 50, 680, 76, 38); g.fill();
    text(g, `${cfg.subtitle} · ${theme.name}`, 0, 89, { size: 34, weight: 900, color: '#0b0b14' });
    g.restore();
    const n = sim.ms.length, per = 4;
    sim.ms.forEach((m, i) => {
      const a = easeBack((tv - 0.35 - i * 0.07) / 0.3); if (a <= 0) return;
      const x = W / 2 + (i % per - (per - 1) / 2) * 235, y = 640 + Math.floor(i / per) * 250;
      g.save(); g.translate(x, y); g.scale(a, a);
      g.fillStyle = 'rgba(255,255,255,0.06)'; rrect(g, -105, -95, 210, 210, 28); g.fill(); g.strokeStyle = 'rgba(255,255,255,0.12)'; g.lineWidth = 2; g.stroke();
      drawMarble(g, m, 0, -10, Math.sin(tv * 2 + i) * 0.3, 2.6);
      text(g, m.name, 0, 88, { size: 28, weight: 900, stroke: 6 });
      g.restore();
    });
    text(g, `${n} PARTICIPANTES · ${C.checks.length} ELIMINACIONES · 1 CAMPEÓN`, W / 2, 1450, { size: 34, weight: 900, color: '#ffd84a', alpha: clamp((tv - 1.6) / 0.3, 0, 1), stroke: 8 });
    const qa = easeBack((tv - 2.0) / 0.4);
    if (qa > 0) { g.save(); g.translate(W / 2, 1600); g.scale(qa, qa); text(g, '¿QUIÉN GANA?', 0, 0, { size: 120, weight: 900, italic: true, stroke: 20 });
      text(g, 'Comenta tu favorito antes de que empiece', 0, 95, { size: 36, weight: 800, color: '#cbd5e1' }); g.restore(); }
    g.restore();
  }
  if (tv >= INTRO && tv < GATE + 0.5) {
    const steps = [[INTRO, '3'], [INTRO + 0.43, '2'], [INTRO + 0.86, '1'], [GATE, '¡YA!']];
    for (let k = steps.length - 1; k >= 0; k--) { const [t0, s] = steps[k]; if (tv >= t0) {
      if (f === Math.round(t0 * 30)) evOut.push({ t: t0, type: k === 3 ? 'go' : 'beep' });
      const q = (tv - t0) / 0.42; g.save(); g.globalAlpha = clamp(1.5 - q, 0, 1); g.translate(W / 2, H * 0.5);
      const sc = k === 3 ? 1 + q * 0.4 : easeBack(Math.min(1, q * 2.2)); g.scale(sc, sc);
      text(g, s, 0, 0, { size: 260, weight: 900, italic: true, color: k === 3 ? '#4ade80' : '#fff', stroke: 26 }); g.restore(); break; } }
  }

  // ---------- podio
  if (raceOver) {
    const pt = tv - st.raceEnd, a = clamp(pt / 0.4, 0, 1);
    g.fillStyle = `rgba(4,5,16,${0.86 * a})`; g.fillRect(0, 0, W, H);
    const ray = g.createRadialGradient(W / 2, H * 0.45, 0, W / 2, H * 0.45, 800); ray.addColorStop(0, `rgba(255,216,74,${0.35 * a})`); ray.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = ray; g.fillRect(0, 0, W, H);
    g.save(); g.translate(W / 2, H * 0.4); g.rotate(pt * 0.2); g.globalAlpha = 0.12 * a; g.fillStyle = '#ffd84a';
    for (let k = 0; k < 12; k++) { g.rotate(Math.PI / 6); g.beginPath(); g.moveTo(0, 0); g.lineTo(-90, -1300); g.lineTo(90, -1300); g.fill(); } g.restore();
    text(g, '¡CAMPEÓN!', W / 2, 230, { size: 124, weight: 900, italic: true, color: '#ffd84a', stroke: 22, alpha: easeOut(pt / 0.5) });
    text(g, `${cfg.title} · ${cfg.subtitle}`, W / 2, 330, { size: 34, weight: 900, color: '#cbd5e1', alpha: easeOut(pt / 0.5) });
    const top = sim.order.slice(0, 3), slots = [[1, -330, 250], [2, 330, 180], [0, 0, 360]];
    for (const [k, dx, h] of slots) {
      const m = sim.ms[top[k]]; if (!m) continue;
      const rise = easeOut((pt - 0.3 - k * 0.25) / 0.6); if (rise <= 0) continue;
      const bx = W / 2 + dx, by = 1220, hh = h * rise;
      g.fillStyle = MEDAL[k]; rrect(g, bx - 140, by - hh, 280, hh + 40, 18); g.fill(); g.lineWidth = 6; g.strokeStyle = '#111'; g.stroke();
      text(g, `${k + 1}`, bx, by - hh + 80, { size: 110, weight: 900, color: '#111', alpha: rise });
      const drop = easeBack((pt - 0.6 - k * 0.25) / 0.5);
      if (drop > 0) { const my = by - hh - 95 - (1 - drop) * 400;
        drawMarble(g, m, bx, my, 0, k === 0 ? 3.6 : 3.0, MEDAL[k]);
        text(g, m.name.toUpperCase(), bx, my - (k === 0 ? 122 : 106), { size: k === 0 ? 54 : 42, weight: 900, stroke: 10, color: k === 0 ? '#ffd84a' : '#fff' }); }
    }
    const la = clamp((pt - 1.6) / 0.4, 0, 1);
    if (la > 0) {
      g.save(); g.globalAlpha = la;
      g.fillStyle = 'rgba(6,8,24,0.88)'; rrect(g, 70, 1290, W - 140, 340, 26); g.fill();
      sim.order.slice(3).forEach((i, k) => {
        const m = sim.ms[i], col = k % 3, row = Math.floor(k / 3), x = 95 + col * 300, y = 1320 + row * 70;
        const out = m.out !== null;
        text(g, `${k + 4}º`, x + 30, y + 22, { size: 28, weight: 900, color: out ? '#f87171' : '#cbd5e1', font: 'Mono' });
        chip(g, m, x + 70, y + 7, 42, 28);
        text(g, m.name.length > 10 ? m.name.slice(0, 9) + '.' : m.name, x + 122, y + 22, { size: 25, weight: 800, align: 'left', color: out ? '#f87171' : '#fff' });
      });
      g.restore();
    }
    if (pt > 2.4) text(g, '¿Quién ganará la próxima?', W / 2, 1720, { size: 52, weight: 900, italic: true, stroke: 12, alpha: clamp((pt - 2.4) / 0.4, 0, 1) });
    if (pt > 2.7) text(g, 'COMENTA · SUSCRÍBETE', W / 2, 1800, { size: 42, weight: 900, color: '#ffd84a', stroke: 10, alpha: clamp((pt - 2.7) / 0.4, 0, 1) });
    if (pt > 0.6) for (let k = 0; k < 140; k++) {
      const dt = pt - 0.6, x = W / 2 + ((k * 137) % 1060 - 530) + Math.sin(dt * 3 + k) * 40, y = -40 + ((k * 61) % 300) + dt * (300 + (k % 7) * 60);
      g.save(); g.translate(x, y % (H + 60)); g.rotate(dt * 4 + k); g.fillStyle = ['#ffd84a', '#22d3ee', '#f472b6', '#4ade80', '#fff'][k % 5]; g.fillRect(-8, -4, 16, 8); g.restore();
    }
  }
}
