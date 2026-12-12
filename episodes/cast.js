// Shared by every episode: Otis's permanent looks, the camera, and a few recurring props.
// Every change the audience votes for is permanent: add the new look here and use it from that day on.
const O1 = (o, t) => otis(o, t);                                                 // day 1: the full disaster
const O2 = (o, t) => otis({ hair: 'cut', flies: 0, ...o }, t);                     // after HAIR won
const O3 = (o, t) => otis({ hair: 'cut', flies: 0, teeth: '#ffffff', ...o }, t);   // after TEETH won
// camera: keys are [time, focusX, focusY, zoom]; the focus point lands in the middle of the screen
const shot = (c, keys, world) => { const [fx, fy, z] = K(c.t, keys.map(k => [k[0], [k[1], k[2], k[3]], k[4]])); return G(540 - fx * z + Math.sin(c.T * .7) * 3, 960 - fy * z + Math.cos(c.T * .9) * 3, z, 0, world); };
const zoom = (inner, fx, fy, z, tx = 540, ty = 900) => G(tx - fx * z, ty - fy * z, z, 0, inner);
const arrow = (x, y, s, r, col = '#ffd23f') => G(x, y, s, r, P('M-110,-22 h120 v-40 l100,62 l-100,62 v-40 h-120Z', col, 8));
const ring = (x, y, r, col, k) => k <= 0 ? '' : G(x, y, k, 0, `<circle r="${r}" fill="none" stroke="${S}" stroke-width="22"/><circle r="${r}" fill="none" stroke="${col}" stroke-width="12"/>`);
const controller = R(-150, -34, 190, 80, 30, '#2c2a3a', 7) + C(-110, 4, 14, '#ff5d5d', 0) + C(-10, 4, 14, '#7fd8ff', 0);
const bigFly = (x, y, s, t, o = {}) => G(x, y, s, 0, fly(0, 0, 1, o.still ? 0 : t) + (o.case ? G(16, 20, 1, Math.sin(t * 7) * 8, R(-10, 0, 22, 16, 3, '#b3312e', 2.5) + L('M-4,0 q5,-7 10,0', S, 2.5)) : '') + (o.hat ? P('M-12,-14 h24 l-4,-9 h-16Z', '#2c2a3a', 2) : ''));
const confetti = (T0, n = 40) => { let s = ''; const cols = ['#ffd23f', '#ff5d5d', '#7fd8ff', '#9be564', '#ff8fc7']; for (let i = 0; i < n; i++) { const k = (T0 * (.25 + rnd(i) * .2) + rnd(i + 11)) % 1, x = rnd(i + 3) * 1080 + Math.sin(T0 * 2 + i) * 30, y = k * 2100 - 100; s += `<rect x="${x}" y="${y}" width="26" height="40" rx="5" fill="${cols[i % 5]}" stroke="${S}" stroke-width="4" transform="rotate(${T0 * 200 + i * 40} ${x} ${y})"/>`; } return s; };
// "DAY 2 · you voted HAIR" ribbon that slides in under the HUD, stays a moment and leaves
const dayBadge = (c, day, word, col, t0 = .15, hold = 2.8) => { const k = c.t < t0 + hold ? eo((c.t - t0) / .35) : 1 - eo((c.t - t0 - hold) / .3); if (k <= 0) return ''; return G(-560 + k * 560, 0, 1, 0, R(-20, 300, 560, 96, 20, '#15131f', 8) + T('DAY ' + day, 40, 370, 64, '#ffd23f', { anchor: 'start', sw: 0, ls: 2 }) + T('YOU VOTED', 250, 356, 30, '#fff', { anchor: 'start', sw: 0, ls: 2 }) + G(455, 372, 1, 0, R(-70, -30, 140, 46, 10, col, 5) + T(word, 0, 8, 36, S, { sw: 0 }))); };
// close-up of an open mouth; cols = colour of each top tooth, hl = which one is being pointed at
const mouthClose = (c, cols, hl, pc = -1) => { let s = `<rect width="${W}" height="${H}" fill="#f3c7a1"/>` + P('M90,560 Q540,380 990,560 Q1040,1000 540,1330 Q40,1000 90,560Z', '#5b1d2a', 12) + E(540, 1110, 260, 150 + Math.sin(c.T * 5) * 8, '#ff7a8a', 9) + L('M540,1000 V1200', '#e05a70', 9);
  cols.forEach((col, i) => { const x = 215 + i * 130, y = 560 - Math.sin(i / 5 * 3.14) * 70, on = i === hl; s += G(x + 60, y, on ? 1.12 + Math.sin(c.T * 10) * .03 : 1, (i - 2.5) * -3, i === pc ? popcorn(0, 80, 1.5, Math.sin(c.T * 9) * 5) : R(-56, 0, 112, 170, 28, col, 9) + L('M-30,26 v60', 'rgba(255,255,255,.5)', 10)); });
  return s + L('M90,560 Q540,380 990,560', S, 12); };
const gunF = f => G(0, 0, 1, 0, R(-60, -70, 300, 120, 30, '#f2a33a', 8) + R(220, -40, 190, 56, 12, '#cfd3e6', 8) + R(400, -60, 50, 96, 10, '#2c2a3a', 7) + R(-30, 40, 80, 150, 20, '#2c2a3a', 8) + L('M10,190 q0,160 -200,220', S, 30) + L('M10,190 q0,160 -200,220', '#3d8c86', 18) + G(90, 0, [f, 1], 0, T('MAX', 0, 12, 60, S, { sw: 0 })));
const gun = gunF(1), gunL = G(0, 0, [-1, 1], 0, gunF(-1));
