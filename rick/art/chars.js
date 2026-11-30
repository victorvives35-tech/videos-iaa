// Cartoon designs for the Rick video (own style).
const L = require('./lib');
const { rect, circ, ell, path, line, text, limb } = L;
const G = (tr, inner) => `<g transform="${tr}">${inner}</g>`;

const RSKIN = '#f2dcc6', RSKIN_S = '#dcc0a6', RSKIN_D = '#b89a80';
const RHAIR = '#aad4e0', RHAIR_S = '#86b4c4';

function rickHead(o = {}) {
  const expr = o.expr || 'smug', young = o.young, evil = o.evil;
  const hair = o.hairC || RHAIR, hairS = o.hairS || RHAIR_S;
  let s = '';
  // spiky hair (behind head)
  const spikes = [[-80, -40], [-112, -70], [-84, -92], [-118, -130], [-70, -130], [-84, -184], [-30, -150], [-20, -206], [20, -156], [50, -200], [64, -140], [112, -160], [86, -100], [124, -90], [84, -44]];
  s += path('M-70,-10 ' + spikes.map(([x, y]) => `L${x},${y}`).join(' ') + ' L70,-10 Z', hair);
  s += path('M-50,-60 L-70,-130 L-30,-110 L-20,-170 L10,-120 L40,-160 L50,-100 L80,-120 L60,-60 Z', hairS, 'opacity="0.6"');
  // ears
  s += ell(-66, 6, 12, 22, RSKIN_S) + ell(66, 6, 12, 22, RSKIN_S);
  // head
  s += path('M-64,-60 C-66,-110 -36,-122 0,-122 C36,-122 66,-110 64,-60 C66,0 60,50 46,80 C34,104 16,114 0,114 C-16,114 -34,104 -46,80 C-60,50 -66,0 -64,-60 Z', RSKIN);
  s += path('M-46,80 C-34,104 -16,114 0,114 C16,114 34,104 46,80 C34,94 16,100 0,100 C-16,100 -34,94 -46,80 Z', RSKIN_S);
  // forehead hair fringe
  // unibrow
  const ey = -14;
  if (expr === 'angry' || evil) s += path(`M-50,${ey - 26} L0,${ey - 12} L50,${ey - 26} L50,${ey - 16} L0,${ey - 2} L-50,${ey - 16} Z`, hairS);
  else if (expr === 'sad') s += path(`M-50,${ey - 14} L0,${ey - 28} L50,${ey - 14} L50,${ey - 6} L0,${ey - 20} L-50,${ey - 6} Z`, hairS);
  else s += path(`M-50,${ey - 24} Q0,${ey - 30} 50,${ey - 24} L50,${ey - 14} Q0,${ey - 20} -50,${ey - 14} Z`, hairS);
  // eyes: round with small dots + bags
  const er = expr === 'shock' || expr === 'crazy' ? 20 : 17;
  s += circ(-24, ey + 4, er, '#fff') + circ(24, ey + 4, er, '#fff');
  s += circ(-24, ey + 4, er, 'none', `stroke="${RSKIN_D}" stroke-width="2.5"`) + circ(24, ey + 4, er, 'none', `stroke="${RSKIN_D}" stroke-width="2.5"`);
  const px = expr === 'side' ? 6 : 0;
  s += circ(-24 + px, ey + 4, 3.5, evil ? '#c0392b' : '#1a1a1a') + circ(24 + px, ey + 4, 3.5, evil ? '#c0392b' : '#1a1a1a');
  if (expr === 'drunk' || expr === 'sad') s += path(`M-42,${ey - 4} L-6,${ey - 4} L-6,${ey + 2} L-42,${ey + 2} Z M6,${ey - 4} L42,${ey - 4} L42,${ey + 2} L6,${ey + 2} Z`, RSKIN);
  if (!young) s += [-24, 24].map(x => path(`M${x - 16},${ey + 28} Q${x},${ey + 36} ${x + 16},${ey + 28}`, 'none', `stroke="${RSKIN_D}" stroke-width="2.5"`) + path(`M${x - 12},${ey + 36} Q${x},${ey + 42} ${x + 12},${ey + 36}`, 'none', `stroke="${RSKIN_D}" stroke-width="2"`)).join('');
  // nose
  s += path(`M0,${ey + 14} Q-14,${ey + 44} 2,${ey + 50}`, 'none', `stroke="${RSKIN_D}" stroke-width="3.5" stroke-linecap="round"`);
  // mouth
  if (expr === 'crazy' || expr === 'smug') s += path('M-40,52 Q0,90 42,48 Q0,64 -40,52 Z', '#4a2a2a') + path('M-36,54 Q0,66 38,50 L36,56 Q0,72 -34,60 Z', '#f4f1e8') + path('M-40,52 Q-48,60 -44,70', 'none', 'stroke="#c8e0a8" stroke-width="3" opacity="0.9"');
  else if (expr === 'angry') s += path('M-36,58 Q0,44 36,58 Q0,76 -36,58 Z', '#4a2a2a') + path('M-30,57 Q0,48 30,57 L28,61 Q0,54 -28,61 Z', '#f4f1e8');
  else if (expr === 'shock') s += ell(0, 62, 18, 22, '#4a2a2a');
  else if (expr === 'sad') s += path('M-28,66 Q0,54 28,66', 'none', 'stroke="#6a3a30" stroke-width="5" stroke-linecap="round"');
  else s += path('M-34,58 Q0,64 36,54', 'none', 'stroke="#6a3a30" stroke-width="5" stroke-linecap="round"') + path('M-34,58 Q-40,70 -36,84', 'none', 'stroke="#c8e0a8" stroke-width="3" opacity="0.9"');
  if (expr === 'drunk') s += ell(0, 70, 12, 8, '#4a2a2a');
  return s;
}

// full body Rick; (x,y) feet
function rick(x, y, o = {}) {
  const k = o.k || 1;
  const la = o.la || [-10, -6], ra = o.ra || [10, 6], ll = o.ll || [-4, 0], rl = o.rl || [4, 0];
  const sweater = o.sweater || '#9fd0e4', sweaterS = o.sweaterS || '#86b8cc', coat = o.coat || '#f4f6f6', coatS = o.coatS || '#d8dee0', pants = o.pants || '#8a6a4a';
  let s = `<g transform="translate(${x},${y}) scale(${o.flip ? -k : k},${k})">`;
  // legs (long, thin)
  const L1 = limb(-26, -300, ll[0], ll[1], 160, 150, 44, pants, 'shoe'), L2 = limb(26, -300, rl[0], rl[1], 160, 150, 44, pants, 'shoe');
  s += L1.s.replace(/#2a2a2e/g, '#4a3424') + L2.s.replace(/#2a2a2e/g, '#4a3424');
  // arms (coat sleeves)
  const arm = (sx, a) => limb(sx, -540, a[0], a[1], 125, 120, 40, coat, 'hand', RSKIN).s;
  if (!o.noCoatBack) s += path('M-84,-560 L-110,-250 L-40,-250 L-40,-540 Z', coatS) + path('M84,-560 L110,-250 L40,-250 L40,-540 Z', coatS);
  s += arm(-80, la);
  // sweater torso
  s += path('M-70,-560 Q-76,-572 -50,-578 L50,-578 Q76,-572 70,-560 L66,-300 Q60,-286 0,-286 Q-60,-286 -66,-300 Z', sweater);
  s += path('M-30,-578 Q0,-560 30,-578', 'none', `stroke="${sweaterS}" stroke-width="10"`);
  // lab coat front panels
  s += path('M-88,-570 L-60,-578 L-30,-470 L-46,-240 L-104,-250 Z', coat) + path('M88,-570 L60,-578 L30,-470 L46,-240 L104,-250 Z', coat);
  s += path('M-60,-578 L-30,-470 L-44,-460 Z M60,-578 L30,-470 L44,-460 Z', coatS);
  s += rect(-96, -380, 40, 6, coatS) + rect(56, -380, 40, 6, coatS);
  // neck + head
  s += rect(-16, -606, 32, 34, RSKIN_S, 'rx="8"');
  s += G(`translate(0,-690) scale(${o.headK || 0.95})`, rickHead(o));
  s += arm(80, ra);
  if (o.prop) s += o.prop;
  s += `</g>`;
  return s;
}
function portalGun(x, y, k = 1, rot = 0) { return G(`translate(${x},${y}) rotate(${rot}) scale(${k})`, rect(-60, -24, 120, 48, '#d8d8d0', 'rx="14"') + rect(40, -14, 40, 28, '#9aa0a8', 'rx="6"') + circ(-34, -34, 22, '#7ad84a') + circ(-38, -38, 7, '#d8ffb0') + rect(-50, 16, 26, 50, '#9aa0a8', 'rx="6"')); }
function flask(x, y, k = 1, rot = 0) { return G(`translate(${x},${y}) rotate(${rot}) scale(${k})`, rect(-30, -50, 60, 90, '#a8b0b8', 'rx="16"') + rect(-12, -66, 24, 20, '#7a8088') + rect(-22, -40, 10, 60, '#d8dee4', 'opacity="0.6"')); }
function portal(x, y, r = 200, k = 1) {
  let s = `<g transform="translate(${x},${y}) scale(${k})">` + `<g filter="url(#blur30)">${ell(0, 0, r * 1.1, r * 1.25, '#7ad84a', 'opacity="0.6"')}</g>` + ell(0, 0, r, r * 1.15, '#3aa83a');
  for (let i = 0; i < 6; i++) s += ell(0, 0, r * (0.85 - i * 0.13), r * (1.0 - i * 0.15), i % 2 ? '#5ac84a' : '#9ae86a');
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; s += path(`M${Math.cos(a) * r * 0.2},${Math.sin(a) * r * 0.25} Q${Math.cos(a + 0.6) * r * 0.6},${Math.sin(a + 0.6) * r * 0.7} ${Math.cos(a + 1) * r * 0.95},${Math.sin(a + 1) * r * 1.1}`, 'none', 'stroke="#d8ffb0" stroke-width="6" opacity="0.7"'); }
  return s + '</g>';
}
// simple cast built on person()
const MORTY = (x, y, k = 1, e = {}) => L.person(x, y, { k: k * 0.78, headK: 1.3, hair: 'dark', hairColor: '#6a4a2a', expr: 'shock', outfit: { shirt: '#f2d14a', shirtS: '#d8b83a', pants: '#3a5a9a', plain: true }, ...e });
const EVIL_MORTY = (x, y, k = 1, e = {}) => L.person(x, y, { k: k * 0.78, headK: 1.3, hair: 'dark', hairColor: '#6a4a2a', expr: 'focus', glasses: '', outfit: { shirt: '#f2d14a', shirtS: '#d8b83a', pants: '#3a5a9a', plain: true }, ...e }).replace('</g></g>', '</g></g>');
const BETH = (x, y, k = 1, e = {}) => L.person(x, y, { k, hair: 'long', hairColor: '#e0b070', expr: 'neutral', outfit: { shirt: '#c0392b', shirtS: '#a02e22', pants: '#e8dcc8', plain: true }, ...e });
const BETH_KID = (x, y, k = 1, e = {}) => L.person(x, y, { k: k * 0.6, headK: 1.45, hair: 'long', hairColor: '#e0b070', expr: 'smile', outfit: { shirt: '#e88a9a', shirtS: '#d87a8a', pants: '#e88a9a', plain: true, dress: '#e88a9a' }, ...e });
const SUMMER = (x, y, k = 1, e = {}) => L.person(x, y, { k: k * 0.92, hair: 'long', hairColor: '#d8642a', expr: 'neutral', outfit: { shirt: '#e88aa8', shirtS: '#d87a98', pants: '#3a4a7a', plain: true }, ...e });
const JERRY = (x, y, k = 1, e = {}) => L.person(x, y, { k, hair: 'dark', hairColor: '#7a5a3a', expr: 'shock', outfit: { shirt: '#a8c890', shirtS: '#98b880', pants: '#5a5a6a', plain: true }, ...e });
const DIANE = (x, y, k = 1, e = {}) => L.person(x, y, { k, hair: 'long', hairColor: '#4a2e1e', expr: 'smile', outfit: { shirt: '#8a5aa8', shirtS: '#7a4a98', pants: '#8a5aa8', plain: true, dress: '#8a5aa8' }, ...e });
function birdperson(x, y, k = 1, o = {}) {
  let s = L.person(0, 0, { k: 1, hair: '', expr: 'neutral', outfit: { shirt: '#6a4a2a', shirtS: '#5a3a1a', pants: '#4a3a2a', plain: true }, ...o });
  // replace head with bird head overlay
  const head = G('translate(0,-580)', ell(0, 0, 66, 72, '#8a6a4a') + path('M-60,-30 L-100,-110 L-30,-60 L-20,-130 L10,-60 L50,-120 L50,-40 Z', '#b88a5a') + circ(-22, -6, 10, '#fff') + circ(22, -6, 10, '#fff') + circ(-22, -6, 4, '#111') + circ(22, -6, 4, '#111') + path('M-22,14 L0,70 L22,14 Z', '#e0b030') + rect(-70, 60, 140, 26, '#5a3a1a', 'rx="10"'));
  return G(`translate(${x},${y}) scale(${k})`, s + head);
}
function squanchy(x, y, k = 1) { return G(`translate(${x},${y}) scale(${k})`, ell(0, -180, 110, 160, '#e8a05a') + ell(0, -380, 100, 90, '#e8a05a') + path('M-80,-440 L-100,-520 L-40,-460 Z M80,-440 L100,-520 L40,-460 Z', '#e8a05a') + circ(-34, -390, 14, '#fff') + circ(34, -390, 14, '#fff') + circ(-34, -390, 6, '#111') + circ(34, -390, 6, '#111') + path('M-30,-340 Q0,-320 30,-340', 'none', 'stroke="#6a3a20" stroke-width="5"') + ell(0, -150, 70, 90, '#f4d0a0')); }
function meeseeks(x, y, k = 1) { return G(`translate(${x},${y}) scale(${k})`, rect(-14, -260, 28, 260, '#6ab0e8', 'rx="14"').replace('', '') + limb(-12, -150, -10, 10, 150, 0, 26, '#6ab0e8').s + limb(12, -150, 10, -10, 150, 0, 26, '#6ab0e8').s + ell(0, -360, 80, 110, '#6ab0e8') + path('M-50,-470 Q0,-500 50,-470', 'none', 'stroke="#4a90c8" stroke-width="16"') + circ(-24, -370, 14, '#fff') + circ(24, -370, 14, '#fff') + circ(-24, -370, 5, '#111') + circ(24, -370, 5, '#111') + path('M-26,-320 Q0,-296 26,-320', 'none', 'stroke="#1a3a5a" stroke-width="5"') + limb(-14, -60, -8, 0, 140, 0, 26, '#6ab0e8').s + limb(14, -60, 8, 0, 140, 0, 26, '#6ab0e8').s); }
function pickleRick(x, y, k = 1, rot = 0) { return G(`translate(${x},${y}) rotate(${rot}) scale(${k})`, ell(0, 0, 120, 300, '#6aa83a') + ell(-30, -40, 40, 200, '#8ac85a', 'opacity="0.5"') + [...Array(14)].map((_, i) => circ(((i * 37) % 180) - 90, -260 + i * 40, 8, '#4a882a')).join('') + G('translate(0,-130) scale(0.85)', path('M-50,-30 L0,-14 L50,-30 L50,-20 L0,-4 L-50,-20 Z', '#3a6a2a') + circ(-24, 8, 22, '#fff') + circ(24, 8, 22, '#fff') + circ(-24, 8, 5, '#111') + circ(24, 8, 5, '#111') + path('M-40,60 Q0,100 42,56 Q0,72 -40,60 Z', '#3a1a1a') + path('M-36,62 Q0,74 38,58 L36,64 Q0,80 -34,68 Z', '#f4f1e8'))); }

module.exports = { rick, rickHead, portalGun, flask, portal, MORTY, EVIL_MORTY, BETH, BETH_KID, SUMMER, JERRY, DIANE, birdperson, squanchy, meeseeks, pickleRick };
