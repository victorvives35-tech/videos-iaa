// Muestra 1: carrera de canicas por países (física 2D determinista).
import { W, H, mulberry, clamp, lerp, easeOut, easeBack, drawFlag, FLAGS, rrect, text, vignette } from './lib.js';
export const DUR = 10;

const R = 24;                      // radio de canica
const GRAV = 1700, SUB = 10, DT = 1 / 30 / SUB;
const XL = 170, XR = 1390;         // paredes de la pista
const TEAMS = ['ESP', 'FRA', 'ITA', 'ALE', 'ARG', 'COL', 'POR', 'BEL', 'NED', 'UCR', 'JPN', 'BRA'];
const GATE_T = 1.3;

export function init() {
  const rnd = mulberry(7);
  const segs = [];  // {a:[x,y], b:[x,y], kind}
  const S = (x1, y1, x2, y2, kind = 'ramp') => segs.push({ a: [x1, y1], b: [x2, y2], kind });
  S(XL, -400, XL, 4600, 'wall'); S(XR, -400, XR, 4600, 'wall');
  // rampas en zigzag
  S(XL, 260, 1190, 560); S(XR, 740, 370, 1040);
  // embudo
  S(XL, 1950, 690, 2130); S(XR, 1950, 870, 2130);
  S(XL, 2700, 1190, 2950); S(XR, 3150, 370, 3400); S(XL, 3600, 1190, 3850);
  const pegs = [];
  for (let row = 0; row < 8; row++) {
    const y = 1200 + row * 95, off = row % 2 ? 60 : 0;
    for (let x = XL + 70 + off; x < XR - 40; x += 120) pegs.push({ x, y, r: 11, hue: (row * 40) % 360 });
  }
  const spinner = { x: 780, y: 2400, len: 560, w: 2.3 };
  const marbles = TEAMS.map((code, i) => ({
    code, x: XL + 120 + (i % 6) * 175 + rnd() * 8, y: 40 - Math.floor(i / 6) * 60, vx: 0, vy: 0, rot: rnd() * 6, trail: [], rank: i, rankY: i,
  }));
  const stars = Array.from({ length: 160 }, () => ({ x: rnd() * W, y: rnd() * 5000, s: rnd() * 2 + 0.5, p: 0.2 + rnd() * 0.5 }));
  return { segs, pegs, spinner, marbles, sparks: [], camY: 0, stars, rnd, t: 0, lastHit: {} };
}

function spinnerSeg(sp, t) {
  const a = sp.w * t, dx = Math.cos(a) * sp.len / 2, dy = Math.sin(a) * sp.len / 2;
  return { a: [sp.x - dx, sp.y - dy], b: [sp.x + dx, sp.y + dy], kind: 'spin' };
}

function collideSeg(m, s, e, ev, t, st, angVel = 0, center = null) {
  const [ax, ay] = s.a, [bx, by] = s.b;
  const abx = bx - ax, aby = by - ay, L2 = abx * abx + aby * aby;
  let u = ((m.x - ax) * abx + (m.y - ay) * aby) / L2; u = clamp(u, 0, 1);
  const px = ax + abx * u, py = ay + aby * u;
  let nx = m.x - px, ny = m.y - py; const d = Math.hypot(nx, ny);
  const rr = R + (s.kind === 'wall' ? 0 : 5);
  if (d >= rr || d === 0) return;
  nx /= d; ny /= d;
  m.x += nx * (rr - d); m.y += ny * (rr - d);
  let svx = 0, svy = 0;
  if (center) { svx = -angVel * (py - center[1]); svy = angVel * (px - center[0]); }
  const rvx = m.vx - svx, rvy = m.vy - svy, vn = rvx * nx + rvy * ny;
  if (vn < 0) {
    m.vx -= (1 + e) * vn * nx; m.vy -= (1 + e) * vn * ny;
    const tx = -ny, ty = nx, vt = m.vx * tx + m.vy * ty; m.vx -= vt * 0.004 * tx; m.vy -= vt * 0.004 * ty;
    if (-vn > 260) hit(st, ev, t, m, px, py, -vn, s.kind);
  }
}
function hit(st, ev, t, m, x, y, v, kind) {
  const key = m.code; if (st.lastHit[key] && t - st.lastHit[key] < 0.06) return; st.lastHit[key] = t;
  ev.push({ t, type: 'hit', v: Math.min(1, v / 1400), kind });
  for (let i = 0; i < Math.min(10, v / 90); i++) {
    const a = st.rnd() * Math.PI * 2, s = 100 + st.rnd() * 350;
    st.sparks.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 100, life: 0.35 + st.rnd() * 0.3, hue: kind === 'peg' ? 190 : 320 });
  }
}

function step(st, t, ev) {
  const gateOpen = t >= GATE_T;
  const sp = spinnerSeg(st.spinner, t);
  for (const m of st.marbles) {
    m.vy += GRAV * DT; m.x += m.vx * DT; m.y += m.vy * DT;
    m.vx *= 0.9997; m.vy *= 0.9997;
    m.rot += m.vx * DT / R;
    if (!gateOpen && m.y > 160 - R) { m.y = 160 - R; m.vy = Math.min(0, m.vy) * -0.3; }
    for (const s of st.segs) collideSeg(m, s, s.kind === 'wall' ? 0.35 : 0.3, ev, t, st);
    collideSeg(m, sp, 0.5, ev, t, st, st.spinner.w, [st.spinner.x, st.spinner.y]);
    for (const p of st.pegs) {
      const dx = m.x - p.x, dy = m.y - p.y, d = Math.hypot(dx, dy), rr = R + p.r;
      if (d < rr && d > 0) {
        const nx = dx / d, ny = dy / d; m.x += nx * (rr - d); m.y += ny * (rr - d);
        const vn = m.vx * nx + m.vy * ny;
        if (vn < 0) { m.vx -= 1.55 * vn * nx; m.vy -= 1.55 * vn * ny; p.flash = t; if (-vn > 200) hit(st, ev, t, m, p.x + nx * p.r, p.y + ny * p.r, -vn, 'peg'); }
      }
    }
  }
  // canica contra canica
  const ms = st.marbles;
  for (let i = 0; i < ms.length; i++) for (let j = i + 1; j < ms.length; j++) {
    const a = ms[i], b = ms[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy);
    if (d < 2 * R && d > 0) {
      const nx = dx / d, ny = dy / d, o = (2 * R - d) / 2;
      a.x -= nx * o; a.y -= ny * o; b.x += nx * o; b.y += ny * o;
      const rv = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
      if (rv < 0) {
        const imp = -(1 + 0.85) * rv / 2;
        a.vx -= imp * nx; a.vy -= imp * ny; b.vx += imp * nx; b.vy += imp * ny;
        if (-rv > 300) hit(st, ev, t, a, a.x + nx * R, a.y + ny * R, -rv * 0.7, 'mm');
      }
    }
  }
}

function drawMarble(g, m, x, y, lead) {
  g.save(); g.translate(x, y);
  g.fillStyle = 'rgba(0,0,0,0.35)'; g.beginPath(); g.ellipse(4, R * 0.95, R * 0.9, R * 0.3, 0, 0, 7); g.fill();
  g.beginPath(); g.arc(0, 0, R, 0, 7); g.save(); g.clip();
  g.rotate(m.rot); drawFlag(g, m.code, -R * 1.5, -R, R * 3, R * 2); g.restore();
  const sh = g.createRadialGradient(-R * 0.35, -R * 0.4, R * 0.1, 0, 0, R * 1.1);
  sh.addColorStop(0, 'rgba(255,255,255,0.75)'); sh.addColorStop(0.25, 'rgba(255,255,255,0.12)'); sh.addColorStop(0.7, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(0,0,0,0.45)');
  g.fillStyle = sh; g.beginPath(); g.arc(0, 0, R, 0, 7); g.fill();
  g.lineWidth = 3; g.strokeStyle = lead ? '#ffd84a' : 'rgba(10,10,20,0.9)'; g.stroke();
  if (lead) { g.lineWidth = 6; g.strokeStyle = 'rgba(255,216,74,0.35)'; g.beginPath(); g.arc(0, 0, R + 6, 0, 7); g.stroke(); }
  g.restore();
}

export function frame(g, t, f, st, ev) {
  // física hasta el instante t
  const steps = Math.round(t * 30 * SUB);
  while (st.stepDone === undefined || st.stepDone < steps) { st.stepDone = (st.stepDone ?? -1) + 1; step(st, st.stepDone * DT, ev); }
  for (const s of st.sparks) { s.x += s.vx / 30; s.y += s.vy / 30; s.vy += 900 / 30; s.life -= 1 / 30; }
  st.sparks = st.sparks.filter(s => s.life > 0);
  // clasificación (más abajo = va delante)
  const order = [...st.marbles].sort((a, b) => b.y - a.y);
  order.forEach((m, i) => { m.rank = i; m.rankY = lerp(m.rankY, i, 0.45); });
  const leader = order[0];
  // cámara sigue al líder (suave), con algo de margen
  const target = t < GATE_T ? 0 : leader.y - H * 0.45;
  st.camY = lerp(st.camY, Math.max(-150, target), t < GATE_T + 0.4 ? 0.06 : 0.12);
  const cy = st.camY, ox = 0;
  for (const m of st.marbles) { m.trail.push([m.x, m.y]); if (m.trail.length > 14) m.trail.shift(); }

  // fondo
  const bg = g.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#0b1030'); bg.addColorStop(1, '#1a0b2e'); g.fillStyle = bg; g.fillRect(0, 0, W, H);
  for (const s of st.stars) { const y = ((s.y - cy * s.p) % 1400 + 1400) % 1400 - 160; g.fillStyle = `rgba(160,190,255,${0.25 + s.p * 0.6})`; g.fillRect(s.x, y, s.s, s.s); }
  g.strokeStyle = 'rgba(120,140,255,0.07)'; g.lineWidth = 2;
  for (let y = -((cy * 0.6) % 80); y < H; y += 80) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
  // pista (cristal oscuro)
  g.fillStyle = 'rgba(20,24,60,0.55)'; g.fillRect(XL, 0, XR - XL, H);

  g.save(); g.translate(ox, -cy);
  // meta de salida
  const gateA = clamp((t - GATE_T) / 0.25, 0, 1);
  if (gateA < 1) {
    g.fillStyle = `rgba(255,70,110,${1 - gateA})`; g.fillRect(XL, 160 - 6 + gateA * 40, XR - XL, 12);
  }
  // segmentos neón
  const neon = (s, c1, c2, w = 14) => {
    const gr = g.createLinearGradient(s.a[0], s.a[1], s.b[0], s.b[1]); gr.addColorStop(0, c1); gr.addColorStop(1, c2);
    g.lineCap = 'round';
    g.strokeStyle = gr; g.globalAlpha = 0.25; g.lineWidth = w * 2.6; g.beginPath(); g.moveTo(...s.a); g.lineTo(...s.b); g.stroke();
    g.globalAlpha = 1; g.lineWidth = w; g.stroke();
    g.strokeStyle = 'rgba(255,255,255,0.7)'; g.lineWidth = w * 0.25; g.stroke();
  };
  for (const s of st.segs) {
    if (s.a[1] - cy > H + 200 && s.b[1] - cy > H + 200) continue;
    if (s.kind === 'wall') neon({ a: [s.a[0], cy - 50], b: [s.b[0], cy + H + 50] }, '#3b82ff', '#a855f7', 10);
    else neon(s, '#22d3ee', '#ec4899');
  }
  const sp = spinnerSeg(st.spinner, t);
  neon(sp, '#facc15', '#f97316', 16);
  g.fillStyle = '#fff'; g.beginPath(); g.arc(st.spinner.x, st.spinner.y, 14, 0, 7); g.fill();
  for (const p of st.pegs) {
    if (p.y - cy < -50 || p.y - cy > H + 50) continue;
    const fl = p.flash !== undefined ? Math.max(0, 1 - (t - p.flash) / 0.3) : 0;
    g.fillStyle = `hsla(${p.hue},90%,60%,${0.25 + fl * 0.5})`; g.beginPath(); g.arc(p.x, p.y, p.r * (2.2 + fl), 0, 7); g.fill();
    g.fillStyle = fl > 0 ? '#fff' : `hsl(${p.hue},90%,70%)`; g.beginPath(); g.arc(p.x, p.y, p.r, 0, 7); g.fill();
  }
  // estelas
  for (const m of order.slice(0, 3)) {
    g.lineCap = 'round';
    for (let i = 1; i < m.trail.length; i++) {
      g.strokeStyle = `rgba(255,216,74,${i / m.trail.length * 0.35})`; g.lineWidth = R * 1.4 * i / m.trail.length;
      g.beginPath(); g.moveTo(...m.trail[i - 1]); g.lineTo(...m.trail[i]); g.stroke();
    }
  }
  for (const s of st.sparks) { g.fillStyle = `hsla(${s.hue},100%,70%,${s.life * 2})`; g.fillRect(s.x - 2, s.y - 2, 5, 5); }
  for (const m of [...st.marbles].reverse()) drawMarble(g, m, m.x, m.y, m === leader && t > GATE_T);
  // etiqueta sobre el líder
  if (t > GATE_T + 0.3) {
    text(g, FLAGS[leader.code].name.toUpperCase(), leader.x, leader.y - R - 26, { size: 26, weight: 900, color: '#ffd84a', stroke: 7 });
  }
  g.restore();

  // HUD: clasificación
  const px = 1470, py = 130;
  g.fillStyle = 'rgba(8,10,30,0.82)'; rrect(g, px, py - 70, 400, 12 * 58 + 90, 26); g.fill();
  g.strokeStyle = 'rgba(140,160,255,0.35)'; g.lineWidth = 2; g.stroke();
  text(g, 'CLASIFICACIÓN', px + 200, py - 32, { size: 30, weight: 900, color: '#fff', italic: true });
  for (const m of st.marbles) {
    const y = py + 10 + m.rankY * 58;
    const lead = m.rank === 0;
    g.fillStyle = lead ? 'rgba(255,216,74,0.22)' : 'rgba(255,255,255,0.05)'; rrect(g, px + 14, y, 372, 50, 12); g.fill();
    text(g, String(m.rank + 1), px + 46, y + 26, { size: 28, weight: 900, color: lead ? '#ffd84a' : '#c7cbe8', font: 'Mono' });
    g.save(); rrect(g, px + 76, y + 10, 46, 30, 5); g.clip(); drawFlag(g, m.code, px + 76, y + 10, 46, 30); g.restore();
    text(g, FLAGS[m.code].name, px + 138, y + 26, { size: 27, weight: 800, align: 'left', color: '#fff' });
  }
  // título + cronómetro
  g.fillStyle = 'rgba(8,10,30,0.82)'; rrect(g, 40, 36, 560, 108, 22); g.fill();
  text(g, 'CARRERA DE CANICAS', 66, 74, { size: 40, weight: 900, align: 'left', italic: true });
  text(g, 'MUNDIAL 2026 · GRUPO A · CARRERA 1', 68, 118, { size: 22, weight: 800, align: 'left', color: '#8fa3ff' });
  const rt = Math.max(0, t - GATE_T);
  g.fillStyle = 'rgba(8,10,30,0.82)'; rrect(g, 630, 36, 220, 108, 22); g.fill();
  text(g, `${String(Math.floor(rt / 60)).padStart(2, '0')}:${(rt % 60).toFixed(1).padStart(4, '0')}`, 740, 92, { size: 46, font: 'Mono', color: '#22d3ee' });
  // cuenta atrás
  if (t < GATE_T + 0.5) {
    const steps3 = [[0.1, '3'], [0.5, '2'], [0.9, '1'], [GATE_T, '¡YA!']];
    for (let i = steps3.length - 1; i >= 0; i--) {
      const [t0, s] = steps3[i]; if (t >= t0) {
        if (f === Math.round(t0 * 30)) ev.push({ t: t0, type: i === 3 ? 'go' : 'beep' });
        const k = (t - t0) / 0.45; const sc = easeBack(Math.min(1, k * 2.2)) * (1 + Math.max(0, k - 0.5) * 0.3);
        g.save(); g.globalAlpha = clamp(1.6 - k, 0, 1); g.translate(780, 520); g.scale(sc, sc);
        text(g, s, 0, 0, { size: 220, weight: 900, italic: true, color: i === 3 ? '#4ade80' : '#fff', stroke: 22 }); g.restore();
        break;
      }
    }
  }
  vignette(g, 0.35);
}
