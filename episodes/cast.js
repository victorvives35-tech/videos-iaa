// Otis as he looks on each day. Every change the audience votes for is permanent,
// so add the new look here and use it from that day on.
const O1 = (o, t) => otis(o, t);                                             // day 1: the full disaster
const O2 = (o, t) => otis({ hair: 'cut', flies: 0, ...o }, t);                 // after HAIR won
const O3 = (o, t) => otis({ hair: 'cut', flies: 0, teeth: '#ffffff', ...o }, t); // after TEETH won
const zoom = (inner, fx, fy, z, tx = 540, ty = 900) => G(tx - fx * z, ty - fy * z, z, 0, inner);
const arrow = (x, y, s, r, col = '#ffd23f') => G(x, y, s, r, P('M-110,-22 h120 v-40 l100,62 l-100,62 v-40 h-120Z', col, 8));
const confetti = (T0, n = 40) => { let s = ''; const cols = ['#ffd23f', '#ff5d5d', '#7fd8ff', '#9be564', '#ff8fc7']; for (let i = 0; i < n; i++) { const k = (T0 * (.25 + rnd(i) * .2) + rnd(i + 11)) % 1; s += `<rect x="${rnd(i + 3) * 1080 + Math.sin(T0 * 2 + i) * 30}" y="${k * 2100 - 100}" width="26" height="40" rx="5" fill="${cols[i % 5]}" stroke="${S}" stroke-width="4" transform="rotate(${T0 * 200 + i * 40} ${rnd(i + 3) * 1080} ${k * 2100 - 100})"/>`; } return s; };
// "You voted, X won" card
const winCard = (c, word, col, who, at) => burst(540, 900, '#1f9d6b', '#27ad78', c.T) + confetti(c.T) + tag('YOU VOTED', 540, 430, 70, '#fff', S, -3, pop(c.t, 0)) + G(540, 720, pop(c.t, .12, .4), -4, R(-360, -170, 720, 330, 40, S, 0, 'transform="translate(14 16)" opacity=".5"') + R(-360, -170, 720, 330, 40, col, 12) + T(word, 0, 100, word.length > 5 ? 210 : 260, S, { sw: 0, ls: 4 })) + G(830, 900, pop(c.t, at, .3), 14, R(-170, -62, 340, 124, 16, '#fff', 0) + R(-170, -62, 340, 124, 16, 'none', 12, 'stroke="#e0352f"') + T('WINNER', 0, 32, 92, '#e0352f', { sw: 0 })) + G(540, 1800, .78, 0, who);
// close-up of an open mouth; cols = colour of each top tooth, hl = which one is being pointed at
const mouthClose = (c, cols, hl, pc = -1) => { let s = burst(540, 900, '#f3c7a1', '#f6cfae', 0) + P('M90,560 Q540,380 990,560 Q1040,1000 540,1330 Q40,1000 90,560Z', '#5b1d2a', 12) + E(540, 1110, 260, 150, '#ff7a8a', 9) + L('M540,1000 V1200', '#e05a70', 9);
  cols.forEach((col, i) => { const x = 215 + i * 130, y = 560 - Math.sin(i / 5 * 3.14) * 70, on = i === hl; s += G(x + 60, y, on ? 1.12 + Math.sin(c.T * 10) * .03 : 1, (i - 2.5) * -3, i === pc ? popcorn(0, 80, 1.5, c.T * 20 % 8 - 4) : R(-56, 0, 112, 170, 28, col, 9) + L('M-30,26 v60', 'rgba(255,255,255,.5)', 10)) + (on ? arrow(x + 60, y + 330, .9, -90, '#ff5d5d') + tag('#' + (i + 1), x + 60, y + 470, 80, '#fff', S, 0, pop(c.t, 0, .2), 'cap') : ''); });
  return s + L('M90,560 Q540,380 990,560', S, 12); };
const gun = G(0, 0, 1, 0, R(-60, -70, 300, 120, 30, '#f2a33a', 8) + R(220, -40, 190, 56, 12, '#cfd3e6', 8) + R(400, -60, 50, 96, 10, '#2c2a3a', 7) + R(-30, 40, 80, 150, 20, '#2c2a3a', 8) + L('M10,190 q0,160 -200,220', S, 30) + L('M10,190 q0,160 -200,220', '#3d8c86', 18) + T('MAX', 90, 12, 60, S, { sw: 0 }));
