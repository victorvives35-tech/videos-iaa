// Drawing library: every helper returns an SVG string. Canvas is 1080x1920.
const W = 1080, H = 1920, S = '#1b1630';
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const eo = t => 1 - Math.pow(1 - clamp(t), 3);
const eio = t => { t = clamp(t); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
const back = t => { t = clamp(t); const c = 2.4; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
const pop = (t, t0 = 0, d = .34) => t < t0 ? 0 : back((t - t0) / d);
const prog = (t, t0, d) => clamp((t - t0) / d);
const rnd = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const shake = (t, t0, d = .4, a = 18) => { const k = t < t0 ? 0 : Math.max(0, 1 - (t - t0) / d); return [Math.sin(t * 90) * a * k, Math.cos(t * 70) * a * k]; };
const G = (x, y, s, r, inner, o = 1) => s === 0 || o <= 0 ? '' : `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(r || 0).toFixed(2)}) scale(${Array.isArray(s) ? s.map(v => v.toFixed(3)).join(' ') : s.toFixed(3)})"${o < 1 ? ` opacity="${o.toFixed(2)}"` : ''}>${inner}</g>`;
const P = (d, fill, sw = 7, extra = '') => `<path d="${d}" fill="${fill}" stroke="${S}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round" ${extra}/>`;
const L = (d, col = S, sw = 7, extra = '') => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round" ${extra}/>`;
const R = (x, y, w, h, rx, fill, sw = 7, extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" stroke="${S}" stroke-width="${sw}" ${extra}/>`;
const C = (x, y, r, fill, sw = 7, extra = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${S}" stroke-width="${sw}" ${extra}/>`;
const E = (x, y, rx, ry, fill, sw = 7, extra = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${S}" stroke-width="${sw}" ${extra}/>`;
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const FONT = { cap: 'Anton', fun: 'Luckiest Guy', body: "'Baloo 2'", comic: 'Bangers' };
const T = (s, x, y, size, fill = '#fff', o = {}) => `<text x="${x}" y="${y}" font-family="${FONT[o.font || 'cap']}" font-size="${size}" fill="${fill}" text-anchor="${o.anchor || 'middle'}" ${o.sw === 0 ? '' : `stroke="${o.stroke || S}" stroke-width="${o.sw || size * .16}" paint-order="stroke" stroke-linejoin="round"`} ${o.ls ? `letter-spacing="${o.ls}"` : ''} ${o.extra || ''}>${esc(s)}</text>`;

// ---------- small props ----------
const star4 = (x, y, s, col = '#fff', rot = 0) => G(x, y, s, rot, `<path d="M0,-40 Q6,-6 40,0 Q6,6 0,40 Q-6,6 -40,0 Q-6,-6 0,-40Z" fill="${col}" stroke="${S}" stroke-width="5" stroke-linejoin="round"/>`);
const sparkles = (t, cx, cy, rad, n = 7, col = '#fff7b0') => { let s = ''; for (let i = 0; i < n; i++) { const a = rnd(i) * 6.28, r = rad * (.55 + rnd(i + 9) * .6), k = .5 + .5 * Math.sin(t * 6 + i * 2.1); s += star4(cx + Math.cos(a) * r, cy + Math.sin(a) * r, .35 + k * .75, col, t * 40 + i * 30); } return s; };
const heart = (x, y, s, col = '#ff4d7e', r = 0) => G(x, y, s, r, P('M0,30 C-70,-20 -40,-75 0,-40 C40,-75 70,-20 0,30Z', col, 6));
const fly = (x, y, s, t, i = 0) => G(x, y, s, Math.sin(t * 9 + i) * 20, `${E(-10, -10, 13, 8, '#dff4ff', 3, `transform="rotate(${-30 + Math.sin(t * 60 + i) * 25} -10 -10)"`)}${E(10, -10, 13, 8, '#dff4ff', 3, `transform="rotate(${30 - Math.sin(t * 60 + i) * 25} 10 -10)"`)}${E(0, 0, 13, 10, '#2b2b3a', 4)}${C(-5, -2, 2.6, '#ff5d5d', 0)}${C(5, -2, 2.6, '#ff5d5d', 0)}`);
const flies = (t, cx, cy, n = 3, rx = 170, ry = 90, s = 1.2) => { let o = ''; for (let i = 0; i < n; i++) { const a = t * (2.2 + i * .5) + i * 2.1; o += fly(cx + Math.cos(a) * rx * (.7 + .3 * Math.sin(t * 1.3 + i)), cy + Math.sin(a * 1.3) * ry, s, t, i); } return o; };
const stink = (t, cx, cy, n = 3, col = '#a6e05a', sp = 70) => { let o = ''; for (let i = 0; i < n; i++) { const k = (t * .55 + i / n) % 1, x = cx + (i - (n - 1) / 2) * sp, y = cy - k * 150; o += `<path d="M${x},${y} q22,-22 0,-44 q-22,-22 0,-44 q22,-22 0,-44" fill="none" stroke="${col}" stroke-width="12" stroke-linecap="round" opacity="${(Math.sin(k * 3.14) * .9).toFixed(2)}"/>`; } return o; };
const burst = (cx, cy, c1, c2, t = 0, n = 18) => { let o = `<rect width="${W}" height="${H}" fill="${c1}"/>`; const a0 = t * .12; for (let i = 0; i < n; i++) { const a = a0 + i * 6.2832 / n, b = a + 3.1416 / n, r = 2600; o += `<path d="M${cx},${cy} L${cx + Math.cos(a) * r},${cy + Math.sin(a) * r} L${cx + Math.cos(b) * r},${cy + Math.sin(b) * r}Z" fill="${c2}"/>`; } return o + `<rect width="${W}" height="${H}" fill="url(#vig)"/>`; };
const speedLines = (t, col = '#fff', n = 26) => { let o = ''; for (let i = 0; i < n; i++) { const a = rnd(i) * 6.28, r0 = 520 + rnd(i + 5) * 260 + ((t * 600 + i * 90) % 200), r1 = r0 + 260; o += `<path d="M${540 + Math.cos(a) * r0},${900 + Math.sin(a) * r0 * 1.5} L${540 + Math.cos(a) * r1},${900 + Math.sin(a) * r1 * 1.5}" stroke="${col}" stroke-width="${8 + rnd(i + 3) * 10}" stroke-linecap="round" opacity=".55"/>`; } return o; };
const tag = (s, x, y, size, bg, fg = '#fff', rot = 0, sc = 1, font = 'fun') => { const w = s.length * size * .62 + size * .9; return G(x, y, sc, rot, `${R(-w / 2, -size * .78, w, size * 1.4, size * .3, S, 0, 'transform="translate(8 10)" opacity=".55"')}${R(-w / 2, -size * .78, w, size * 1.4, size * .3, bg, 8)}${T(s, 0, size * .28, size, fg, { font, sw: 0 })}`); };
const bubble = (s, x, y, size = 54, sc = 1, tail = 1) => { const lines = s.split('\n'), w = Math.max(...lines.map(l => l.length)) * size * .56 + 70, h = lines.length * size * 1.15 + 50; return G(x, y, sc, 0, `${P(`M${-w / 2},${-h} h${w} a30,30 0 0 1 30,30 v${h - 60} a30,30 0 0 1 -30,30 h${-w * .45} l${-40 * tail},50 l${-10 * tail},-50 h${-(w * .55 - 50 * tail) + 0} a30,30 0 0 1 -30,-30 v${-(h - 60)} a30,30 0 0 1 30,-30Z`, '#fff', 7)}${lines.map((l, i) => T(l, 15, -h + 62 + i * size * 1.15 + 10, size, S, { font: 'body', sw: 0 })).join('')}`); };

// ---------- furniture & things ----------
const pizzaBox = (x, y, s = 1, r = 0, open = 0) => G(x, y, s, r, R(-120, -34, 240, 34, 6, '#d9b98a', 7) + L('M-120,-17 h240', '#b89360', 5) + (open ? P('M-120,-34 L-100,-150 L140,-150 L120,-34Z', '#e6caa0', 7) + C(20, -92, 34, '#e0452f', 6) : C(0, -17, 9, '#e0452f', 0)));
const sock = (x, y, s = 1, r = 0, col = '#fff') => G(x, y, s, r, P('M-30,-90 h60 v80 q60,10 70,50 q0,30 -50,30 h-50 q-30,0 -30,-30Z', col, 7) + L('M-30,-66 h60', '#ff5d5d', 9));
const can = (x, y, s = 1, r = 0, col = '#ff5d5d') => G(x, y, s, r, R(-26, -90, 52, 90, 10, col, 6) + E(0, -90, 26, 8, '#ddd', 5) + L('M-26,-50 h52', '#fff', 8));
const fries = (x, y, s = 1, r = 0) => G(x, y, s, r, [-30, -12, 8, 28].map((v, i) => R(v - 9, -150 + i % 2 * 18, 18, 110, 5, '#ffd23f', 5, `transform="rotate(${(i - 1.5) * 7} ${v} -60)"`)).join('') + P('M-56,-80 h112 l-14,90 h-84Z', '#e0352f', 7) + E(0, -36, 20, 14, '#ffd23f', 0));
const remote = (x, y, s = 1, r = 0) => G(x, y, s, r, R(-34, -130, 68, 150, 16, '#2c2a3a', 7) + C(0, -100, 10, '#ff5d5d', 0) + [0, 1, 2].map(i => [-1, 0, 1].map(j => C(j * 18, -66 + i * 22, 6, '#cfd3e6', 0)).join('')).join(''));
const comb = (x, y, s = 1, r = 0, col = '#ff5d9e') => G(x, y, s, r, R(-110, -40, 220, 34, 10, col, 7) + Array.from({ length: 12 }, (_, i) => R(-102 + i * 17.6, -10, 9, 50, 3, col, 5)).join(''));
const scissors = (x, y, s = 1, r = 0, open = 20) => G(x, y, s, r, L(`M0,0 L${-Math.sin(open / 57) * 150},-150`, S, 22) + L(`M0,0 L${-Math.sin(open / 57) * 150},-150`, '#dfe6ee', 12) + L(`M0,0 L${Math.sin(open / 57) * 150},-150`, S, 22) + L(`M0,0 L${Math.sin(open / 57) * 150},-150`, '#dfe6ee', 12) + C(-36, 52, 30, 'none', 14, 'stroke="#e0352f"') + C(36, 52, 30, 'none', 14, 'stroke="#e0352f"') + C(0, 0, 9, S, 0));
const trimmer = (x, y, s = 1, r = 0, t = 0) => G(x, y, s, r, R(-70, -40, 190, 100, 26, '#f2a33a', 7) + R(40, -22, 60, 64, 14, '#2c2a3a', 6) + R(-360, -20, 300, 44, 6, '#cfd3e6', 7) + Array.from({ length: 10 }, (_, i) => P(`M${-350 + i * 29 + (t * 400 % 14)},-20 l10,-24 l10,24Z`, '#cfd3e6', 5) + P(`M${-350 + i * 29 - (t * 400 % 14)},24 l10,24 l10,-24Z`, '#cfd3e6', 5)).join('') + L('M-40,-8 h80', '#fff', 8));
const broom = (x, y, s = 1, r = 0) => G(x, y, s, r, L('M0,-260 L0,0', S, 26) + L('M0,-260 L0,0', '#c98b4a', 14) + P('M-70,0 h140 l26,110 h-192Z', '#ffd23f', 7) + L('M-40,20 v86 M0,20 v86 M40,20 v86', '#c9952a', 5));
const tooth = (x, y, s = 1, col = '#fff', r = 0) => G(x, y, s, r, P('M-70,-60 Q-80,-120 -30,-116 Q0,-104 30,-116 Q80,-120 70,-60 Q64,-10 44,50 Q30,80 20,30 Q10,-6 0,-6 Q-10,-6 -20,30 Q-30,80 -44,50 Q-64,-10 -70,-60Z', col, 7) + L('M-44,-86 q16,-12 30,-6', 'rgba(255,255,255,.7)', 8));
const butter = (x, y, s = 1, r = 0) => G(x, y, s, r, P('M-120,-20 l40,-50 h200 l-40,50Z', '#ffe680', 7) + R(-120, -20, 200, 70, 6, '#ffd23f', 7) + P('M80,-20 l40,-50 v70 l-40,50Z', '#e8b820', 7));
const popcorn = (x, y, s = 1, r = 0) => G(x, y, s, r, C(-26, -10, 34, '#fff3c4', 7) + C(26, -14, 36, '#fff3c4', 7) + C(0, -44, 34, '#fff8dc', 7) + C(4, 12, 30, '#ffe9a0', 7) + L('M-10,-40 q10,10 22,2', '#e0b040', 5));
const dumbbell = (x, y, s = 1, r = 0) => G(x, y, s, r, R(-90, -14, 180, 28, 8, '#cfd3e6', 7) + R(-150, -62, 60, 124, 14, '#3a3550', 7) + R(90, -62, 60, 124, 14, '#3a3550', 7));
const washer = (x, y, s = 1, t = 0) => G(x, y, s, 0, R(-130, -300, 260, 300, 22, '#f2f4fa', 7) + R(-130, -300, 260, 70, 22, '#cfd3e6', 7) + C(-80, -265, 14, '#ff5d5d', 5) + C(-36, -265, 14, '#7fd8ff', 5) + C(0, -120, 92, '#9bdcff', 9) + G(0, -120, 1, t * 300, P('M-60,0 q30,-40 60,0 q30,40 60,0', 'none', 9)));
const sunglasses = (x, y, s = 1, r = 0) => G(x, y, s, r, P('M-128,-35 L-6,-35 L-14,29 Q-66,55 -120,25Z', '#15131f', 7) + P('M128,-35 L6,-35 L14,29 Q66,55 120,25Z', '#15131f', 7) + L('M-6,-25 L6,-25', S, 9) + L('M-104,-19 l22,22 M30,-19 l22,22', 'rgba(255,255,255,.7)', 8));
const phone = (x, y, s, r, screen) => G(x, y, s, r, R(-250, -520, 500, 1040, 60, '#15131f', 8) + `<clipPath id="ph"><rect x="-226" y="-496" width="452" height="992" rx="40"/></clipPath><g clip-path="url(#ph)">${screen}</g>` + R(-70, -506, 140, 30, 15, '#15131f', 0));
const envelope = (x, y, s = 1, r = 0) => G(x, y, s, r, R(-170, -110, 340, 220, 12, '#fff8e8', 7) + L('M-170,-110 L0,20 L170,-110', S, 7) + heart(0, 26, .5));
const barberPole = (x, y, s = 1, t = 0) => G(x, y, s, 0, `<clipPath id="bp"><rect x="-32" y="-260" width="64" height="260" rx="10"/></clipPath>${R(-32, -260, 64, 260, 10, '#fff', 0)}<g clip-path="url(#bp)">${Array.from({ length: 10 }, (_, i) => `<path d="M-60,${-320 + i * 60 + (t * 60 % 60)} l120,-50 v24 l-120,50Z" fill="${i % 2 ? '#e0352f' : '#3d6fe0'}"/>`).join('')}</g>${R(-32, -260, 64, 260, 10, 'none', 7)}${R(-44, -290, 88, 34, 10, '#cfd3e6', 7)}${R(-44, -4, 88, 34, 10, '#cfd3e6', 7)}${C(0, -306, 22, '#fff', 7)}`);
const chair = (x, y, s = 1, col = '#b3312e') => G(x, y, s, 0, R(-30, -150, 60, 150, 8, '#cfd3e6', 7) + E(0, -6, 150, 26, '#9aa0b8', 7) + R(-190, -330, 380, 190, 40, col, 7) + R(-170, -760, 340, 460, 60, col, 7) + R(-230, -420, 70, 40, 16, '#cfd3e6', 7) + R(160, -420, 70, 40, 16, '#cfd3e6', 7) + L('M-110,-700 v330 M110,-700 v330', 'rgba(0,0,0,.18)', 10));
const tv = (x, y, s = 1, t = 0, on = 1) => G(x, y, s, 0, R(-190, -260, 380, 240, 22, '#2c2a3a', 7) + R(-168, -240, 336, 200, 12, on ? '#7fd8ff' : '#111', 5) + (on ? L(`M-150,${-200 + (t * 120 % 120)} h300`, 'rgba(255,255,255,.6)', 10) + T('MEOW NEWS', 0, -130, 44, '#fff', { font: 'fun', sw: 8 }) : '') + R(-30, -22, 60, 30, 4, '#2c2a3a', 6));
const dog = (x, y, s = 1, t = 0, salute = 0) => G(x, y, s, 0, E(0, -4, 110, 18, 'rgba(0,0,0,.22)', 0) + E(0, -80, 100, 76, '#c98b4a', 7) + R(-70, -40, 34, 50, 12, '#c98b4a', 7) + R(36, -40, 34, 50, 12, '#c98b4a', 7) + L(`M90,-110 q50,-30 ${40 + Math.sin(t * 16) * 16},-80`, S, 30) + L(`M90,-110 q50,-30 ${40 + Math.sin(t * 16) * 16},-80`, '#c98b4a', 18) + E(-20, -190, 80, 70, '#d9a05e', 7) + E(-92, -200, 26, 52, '#8a5a2c', 7) + E(52, -200, 26, 52, '#8a5a2c', 7) + C(-46, -200, 9, S, 0) + C(6, -200, 9, S, 0) + E(-20, -168, 18, 12, S, 0) + L('M-20,-158 q-14,16 -30,6 M-20,-158 q14,16 30,6', S, 5) + (salute ? L('M40,-110 Q110,-150 44,-236', S, 34) + L('M40,-110 Q110,-150 44,-236', '#c98b4a', 22) : ''));
const baby = (x, y, s = 1, t = 0, cry = 1) => G(x, y, s, 0, R(-110, -130, 220, 130, 30, '#7fd8ff', 7) + C(-70, 0, 34, '#2c2a3a', 7) + C(70, 0, 34, '#2c2a3a', 7) + L('M110,-110 L160,-220', S, 12) + C(0, -190, 70, '#f6cfae', 7) + (cry ? L('M-40,-204 l24,10 l-24,10 M40,-204 l-24,10 l24,10', S, 7) + E(0, -160, 22, 26, '#5b1d2a', 6) + [-1, 1].map(m => `<path d="M${m * 44},-190 q${m * 60},${-30 - (t * 200 % 40)} ${m * 90},${40}" stroke="#7fd8ff" stroke-width="12" fill="none" stroke-linecap="round"/>`).join('') : C(-26, -196, 7, S, 0) + C(26, -196, 7, S, 0) + L('M-16,-166 q16,12 32,0', S, 6)) + L('M-10,-258 q10,-20 24,-6', S, 7));

// ---------- overlays ----------
function hud(days, glow, pulse = 0) {
  const y = 150, pw = 372, k = clamp(glow / 100);
  let s = R(54, y, 400, 118, 30, '#15131f', 8) + T('DAYS LEFT', 84, y + 76, 50, '#fff', { anchor: 'start', sw: 0, ls: 2 }) + G(376, y + 59, 1 + pulse * .25, 0, R(-56, -44, 112, 88, 18, '#ffd23f', 6) + T(String(days), 0, 27, 72, S, { sw: 0 }));
  s += R(486, y, 540, 118, 30, '#15131f', 8) + T('GLOW-UP', 514, y + 54, 40, '#fff', { anchor: 'start', sw: 0, ls: 2 }) + T(Math.round(glow) + '%', 998, y + 56, 46, '#9be564', { anchor: 'end', sw: 0 });
  s += R(514, y + 70, pw + 112, 30, 15, '#3a3550', 0) + `<rect x="514" y="${y + 70}" width="${Math.max(k * (pw + 112), glow > 0 ? 30 : 0)}" height="30" rx="15" fill="#9be564"/>` + (pulse > 0 ? `<rect x="486" y="${y}" width="540" height="118" rx="30" fill="none" stroke="#9be564" stroke-width="${10 * pulse}" opacity="${pulse}"/>` : '');
  return s;
}
function captions(words, hi, T0) {
  // words: [{w,s,e}] for the current scene -> 1-2 word chunks
  const chunks = []; let cur = [];
  const flush = () => { if (cur.length) { chunks.push(cur); cur = []; } };
  for (const w of words) { const len = cur.reduce((a, c) => a + c.w.length, 0); if (cur.length >= 2 || len + w.w.length > 13) flush(); cur.push(w); if (/[.,!?:]$/.test(w.w) || /\.\.\.$/.test(w.w)) flush(); }
  flush();
  let ci = -1; for (let i = 0; i < chunks.length; i++) if (T0 >= chunks[i][0].s - .03) ci = i;
  if (ci < 0) return ''; const ch = chunks[ci], end = ch[ch.length - 1].e;
  if (T0 > end + .7) return '';
  const k = pop(T0, ch[0].s - .03, .16), disp = ch.map(w => ({ raw: w.w.toUpperCase(), txt: w.w.toUpperCase().replace(/\.\.\.|[.,:]/g, ''), w }));
  const size = disp.reduce((a, d) => a + d.txt.length, 0) > 11 ? 112 : 136;
  const spans = disp.map((d, i) => { const col = hi[d.raw] || hi[d.txt] || '#fff'; const said = T0 >= d.w.s - .03; return `<tspan fill="${col}" ${said ? '' : 'opacity=".55"'}>${esc(d.txt)}${i < disp.length - 1 ? ' ' : ''}</tspan>`; }).join('');
  const base = `x="0" y="0" font-family="Anton" font-size="${size}" text-anchor="middle" letter-spacing="3" xml:space="preserve"`;
  return G(540, 1420, .55 + .45 * k, ci % 2 ? 1.6 : -1.6, `<text ${base} fill="${S}" stroke="${S}" stroke-width="30" stroke-linejoin="round" transform="translate(0 12)" opacity=".5">${disp.map(d => esc(d.txt)).join(' ')}</text><text ${base} stroke="${S}" stroke-width="26" stroke-linejoin="round" paint-order="stroke">${spans}</text>`);
}
// The vote screen shared by every episode. stage: 0 intro, 1 option A, 2 option B, 3 "you decide"
function vote(c, o, stage) {
  const t = c.t, A = o.a, B = o.b, inK = stage === 0 ? eo(t / .5) : 1;
  let s = `<rect width="${W}" height="${H}" fill="${A.bg}"/><path d="M${640},0 L${W},0 L${W},${H} L${440},${H}Z" fill="${B.bg}"/>`;
  for (let i = 0; i < 60; i++) { const x = rnd(i) * W, y = rnd(i + 70) * H; s += `<circle cx="${x}" cy="${(y + c.T * 30) % H}" r="${5 + rnd(i + 20) * 9}" fill="#fff" opacity=".1"/>`; }
  s += `<path d="M640,0 L440,${H}" stroke="${S}" stroke-width="14"/><path d="M640,0 L440,${H}" stroke="#fff" stroke-width="5"/>`;
  s += tag('COMMENT ONE WORD', 540, 370 - (1 - inK) * 500, 70, '#ffd23f', S, -2, 1 + Math.sin(c.T * 5) * .02);
  const side = (O, x, on, dim, m, k) => {
    const sc = (on ? 1.12 + Math.sin(c.T * 8) * .02 : 1) * k, op = dim ? .45 : 1;
    return G(x, 0, 1, 0, G(0, 560, sc, m * -3, R(-185, -92, 370, 170, 30, S, 0, 'transform="translate(10 12)" opacity=".5"') + R(-185, -92, 370, 170, 30, O.col, 9) + T(O.word, 0, 52, O.word.length > 5 ? 96 : O.word.length > 4 ? 116 : 136, S, { sw: 0, ls: 2 })) + G(0, 1310, .52 * (on ? 1.08 : 1) * k, 0, O.draw(c)) + (O.icon ? G(m * 172, 1010, k * (on ? 1.15 : 1), Math.sin(c.T * 3 + m) * 6, C(0, 0, 86, '#fff', 8) + O.icon(c)) : ''), op);
  };
  const kA = stage === 0 ? pop(t, .25) : 1, kB = stage === 0 ? pop(t, .5) : 1;
  s += side(A, 245, stage === 1, stage === 2, -1, kA) + side(B, 835, stage === 2, stage === 1, 1, kB);
  s += G(540, 590, (stage === 0 ? pop(t, .7) : 1) * (1 + Math.sin(c.T * 6) * .04), -8, C(0, 0, 74, '#fff', 9) + T('OR', 0, 28, 76, S, { font: 'fun', sw: 0 }));
  if (stage === 1) s += tag(A.sub, 540, 1590, 50, '#fff', S, -1.5, pop(t, .1), 'body');
  if (stage === 2) s += tag(B.sub, 540, 1590, 50, '#fff', S, 1.5, pop(t, .1), 'body');
  if (stage === 3) {
    s += tag(o.next + '  →', 540, 1590, 76, '#ff5d5d', '#fff', -2, pop(t, .2) * (1 + Math.sin(c.T * 7) * .04));
    s += tag('MOST VOTES WINS', 540, 1715, 44, '#15131f', '#ffd23f', 1, pop(t, .5), 'cap');
    for (let i = 0; i < 7; i++) { const k = ((c.T * .35 + i / 7) % 1), x = 110 + rnd(i) * 860; s += G(x, 1500 - k * 1100, .8 + rnd(i + 3) * .5, Math.sin(c.T * 2 + i) * 10, P('M-50,-36 h100 a16,16 0 0 1 16,16 v36 a16,16 0 0 1 -16,16 h-60 l-24,24 v-24 h-16 a16,16 0 0 1 -16,-16 v-36 a16,16 0 0 1 16,-16Z', '#fff', 6) + T(i % 2 ? B.word : A.word, 0, 10, 30, S, { sw: 0 }), Math.sin(k * 3.14) * .9); }
  }
  return s;
}
const dayCard = (c, day, c1, c2, who) => burst(540, 900, c1, c2, c.T) + speedLines(c.T) + G(540, 620, pop(c.t, 0, .4), -4, T('DAY ' + day, 0, 0, 300, '#ffd23f', { sw: 44 }) + T('OF 30', 0, 190, 150, '#fff', { sw: 30 })) + G(540, 1800, .8 * pop(c.t, .15, .4), 0, who);
const laterCard = (c, txt) => `<rect width="${W}" height="${H}" fill="#15131f"/>` + G(540, 820, pop(c.t, 0, .35), 0, C(0, 0, 230, '#fff', 12) + Array.from({ length: 12 }, (_, i) => L(`M${Math.sin(i * .5236) * 196},${-Math.cos(i * .5236) * 196} L${Math.sin(i * .5236) * 172},${-Math.cos(i * .5236) * 172}`, S, 10)).join('') + G(0, 0, 1, c.t * 900, L('M0,0 V-160', '#e0352f', 14)) + G(0, 0, 1, c.t * 75, L('M0,0 V-104', S, 20)) + C(0, 0, 18, S, 0)) + T(txt, 540, 1220, 110, '#ffd23f', { font: 'fun', sw: 20 });

if (typeof module !== 'undefined') module.exports = {};
