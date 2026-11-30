// Detailed cartoon character designs for the Trevor video.
const L = require('./lib');
const { rect, circ, ell, path, line, text, limb } = L;
const G = (tr, inner) => `<g transform="${tr}">${inner}</g>`;

const TSKIN = '#dca587', TSKIN_S = '#c48a6c', TSKIN_D = '#a8705a';
const THAIR = '#6a5038';

// ----- Trevor head (centre 0,0; ~ 150 wide x 190 tall) -----
function trevorHead(o = {}) {
  const age = o.age || 'adult', expr = o.expr || 'angry';
  const bald = age === 'adult' ? 1 : age === 'young' ? 0.5 : 0;
  let s = '';
  // ears
  s += ell(-74, 8, 14, 24, TSKIN_S) + ell(74, 8, 14, 24, TSKIN_S) + ell(-74, 8, 7, 14, TSKIN_D, 'opacity="0.5"') + ell(74, 8, 7, 14, TSKIN_D, 'opacity="0.5"');
  // hair back/sides (behind head silhouette edges)
  if (age !== 'baby') s += path('M-78,-10 C-84,-60 -70,-90 -52,-100 L-48,30 C-60,30 -74,20 -78,-10 Z M78,-10 C84,-60 70,-90 52,-100 L48,30 C60,30 74,20 78,-10 Z', THAIR);
  // head shape: long, slightly narrow jaw
  s += path('M-70,-40 C-72,-110 -40,-132 0,-132 C40,-132 72,-110 70,-40 C70,10 66,50 52,78 C38,104 18,114 0,114 C-18,114 -38,104 -52,78 C-66,50 -70,10 -70,-40 Z', TSKIN);
  // jaw shadow
  s += path('M-52,78 C-38,104 -18,114 0,114 C18,114 38,104 52,78 C40,92 20,100 0,100 C-20,100 -40,92 -52,78 Z', TSKIN_S);
  // receding hairline: thin hair on sides above ears, bald dome
  if (age === 'kid' || age === 'teen') s += path('M-70,-50 C-72,-115 -40,-134 0,-134 C40,-134 72,-115 70,-50 C60,-80 40,-92 0,-94 C-40,-92 -60,-80 -70,-50 Z', THAIR);
  else if (bald < 1) s += path('M-70,-40 C-72,-100 -50,-124 -20,-128 L-30,-96 C-50,-90 -62,-70 -70,-40 Z M70,-40 C72,-100 50,-124 20,-128 L30,-96 C50,-90 62,-70 70,-40 Z', THAIR) + path('M-20,-128 C0,-132 20,-128 20,-128 L10,-112 C0,-114 -10,-112 -20,-128 Z', THAIR, 'opacity="0.7"');
  else s += path('M-70,-30 C-72,-70 -64,-92 -54,-100 L-52,-66 C-58,-56 -64,-44 -70,-30 Z M70,-30 C72,-70 64,-92 54,-100 L52,-66 C58,-56 64,-44 70,-30 Z', THAIR) + [...Array(10)].map((_, i) => circ(-40 + i * 9, -112 + Math.abs(i - 4.5) * 2, 1.6, THAIR, 'opacity="0.5"')).join('');
  // scars (adult/young)
  if (age === 'adult' || age === 'young') {
    s += path('M-30,-118 Q-8,-100 6,-112', 'none', 'stroke="#b45a50" stroke-width="5" stroke-linecap="round"') + [-24, -14, -4].map(x => line(x, -116 + (x + 24) * 0.25, x + 3, -104 + (x + 24) * 0.25, '#8a4038', 2.5)).join('');
    s += path('M30,-96 L44,-70', 'none', 'stroke="#b45a50" stroke-width="4" stroke-linecap="round"');
    s += path('M-48,-58 L-36,-48', 'none', 'stroke="#b45a50" stroke-width="3.5" stroke-linecap="round"');
    s += path('M14,96 L22,108', 'none', 'stroke="#b45a50" stroke-width="3" stroke-linecap="round"');
    // forehead wrinkles
    s += [0, 1, 2].map(i => path(`M-38,${-80 + i * 12} Q0,${-88 + i * 12} 38,${-80 + i * 12}`, 'none', `stroke="${TSKIN_D}" stroke-width="2.5" opacity="0.55"`)).join('');
  }
  // stubble
  if (age === 'adult' || age === 'young') {
    s += path('M-62,20 C-60,60 -40,100 0,104 C40,100 60,60 62,20 C50,50 30,56 0,56 C-30,56 -50,50 -62,20 Z', '#5a4232', 'opacity="0.28"');
    s += path('M-26,44 Q0,36 26,44 Q0,50 -26,44 Z', '#5a4232', 'opacity="0.4"');
    let d = '', sd = 7; const rr = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
    for (let i = 0; i < 160; i++) { const xx = (rr() * 2 - 1) * 58, yy = 22 + rr() * 82; const inside = (xx * xx) / (60 * 60) + ((yy - 30) * (yy - 30)) / (82 * 82) < 1 && !(yy < 52 && Math.abs(xx) < 30 && yy > 34); if (inside) d += circ(xx, yy, 1.2, '#4a3426', 'opacity="0.45"'); } s += d;
  }
  // eyes: deep-set with dark bags
  const eyeY = -6;
  s += ell(-28, eyeY + 14, 20, 10, '#9a6450', 'opacity="0.45"') + ell(28, eyeY + 14, 20, 10, '#9a6450', 'opacity="0.45"');
  s += ell(-28, eyeY, 17, 12, '#b87a62', 'opacity="0.5"') + ell(28, eyeY, 17, 12, '#b87a62', 'opacity="0.5"');
  const wild = expr === 'crazy' || expr === 'shock';
  const er = wild ? 9 : 7;
  s += ell(-28, eyeY, 12, er, '#f4efe6') + ell(28, eyeY, 12, er, '#f4efe6');
  s += circ(-27, eyeY + 1, wild ? 4 : 5, '#3a2a20') + circ(29, eyeY + 1, wild ? 4 : 5, '#3a2a20');
  if (expr === 'sad') s += path(`M-42,${eyeY - 4} L-14,${eyeY - 8}`, 'none', `stroke="${TSKIN_S}" stroke-width="7"`) + path(`M42,${eyeY - 4} L14,${eyeY - 8}`, 'none', `stroke="${TSKIN_S}" stroke-width="7"`);
  // brows (heavy, furrowed)
  const bc = age === 'adult' ? '#5a4230' : '#4a3426';
  if (expr === 'angry' || expr === 'crazy') s += path(`M-46,${eyeY - 22} L-10,${eyeY - 12} L-12,${eyeY - 6} L-46,${eyeY - 14} Z`, bc) + path(`M46,${eyeY - 22} L10,${eyeY - 12} L12,${eyeY - 6} L46,${eyeY - 14} Z`, bc) + path(`M-6,${eyeY - 22} L-2,${eyeY - 8} M6,${eyeY - 22} L2,${eyeY - 8}`, 'none', `stroke="${TSKIN_D}" stroke-width="3"`);
  else if (expr === 'sad') s += path(`M-46,${eyeY - 14} L-12,${eyeY - 24} L-10,${eyeY - 18} L-46,${eyeY - 8} Z`, bc) + path(`M46,${eyeY - 14} L12,${eyeY - 24} L10,${eyeY - 18} L46,${eyeY - 8} Z`, bc);
  else if (expr === 'shock') s += path(`M-46,${eyeY - 26} Q-28,${eyeY - 38} -10,${eyeY - 26}`, 'none', `stroke="${bc}" stroke-width="7" stroke-linecap="round"`) + path(`M46,${eyeY - 26} Q28,${eyeY - 38} 10,${eyeY - 26}`, 'none', `stroke="${bc}" stroke-width="7" stroke-linecap="round"`);
  else s += path(`M-46,${eyeY - 18} L-10,${eyeY - 16} L-10,${eyeY - 10} L-46,${eyeY - 12} Z`, bc) + path(`M46,${eyeY - 18} L10,${eyeY - 16} L10,${eyeY - 10} L46,${eyeY - 12} Z`, bc);
  // nose: long, slightly crooked
  s += path(`M2,${eyeY + 2} C0,20 -4,32 -12,42 C-6,48 8,48 14,42 C10,34 6,20 6,${eyeY + 2}`, TSKIN_S) + path('M-12,42 C-6,48 8,48 14,42', 'none', `stroke="${TSKIN_D}" stroke-width="3"`) + ell(-6, 44, 4, 2.5, TSKIN_D) + ell(8, 44, 4, 2.5, TSKIN_D);
  // nasolabial lines
  if (age === 'adult') s += path('M-20,40 Q-30,56 -26,70 M22,40 Q32,56 28,70', 'none', `stroke="${TSKIN_D}" stroke-width="2.5" opacity="0.6"`);
  // mouth
  if (expr === 'crazy') s += path('M-34,62 Q0,96 34,62 Q0,74 -34,62 Z', '#5a2a24') + path('M-30,64 Q0,76 30,64 L28,70 Q0,80 -28,70 Z', '#e8dcb0') + [-18, -6, 6, 18].map(x => line(x, 66, x, 74, '#a89a70', 1.5)).join('') + rect(-2, 66, 6, 9, '#5a2a24');
  else if (expr === 'angry') s += path('M-28,70 Q0,58 28,70 Q14,84 0,84 Q-14,84 -28,70 Z', '#5a2a24') + path('M-24,70 Q0,62 24,70 L22,74 Q0,68 -22,74 Z', '#e8dcb0');
  else if (expr === 'shock') s += ell(0, 72, 14, 18, '#5a2a24');
  else if (expr === 'sad') s += path('M-20,74 Q0,64 20,74', 'none', 'stroke="#6a3a30" stroke-width="5" stroke-linecap="round"');
  else if (expr === 'smile') s += path('M-26,64 Q0,84 26,64', 'none', 'stroke="#6a3a30" stroke-width="5" stroke-linecap="round"');
  else s += path('M-22,70 Q0,66 22,70', 'none', 'stroke="#6a3a30" stroke-width="5" stroke-linecap="round"');
  return s;
}

// ----- full body Trevor; (x,y) feet; k scale (k=1 -> ~ 680 tall) -----
function trevor(x, y, o = {}) {
  const k = o.k || 1, age = o.age || 'adult';
  const la = o.la || [-14, -6], ra = o.ra || [14, 6], ll = o.ll || [-5, 0], rl = o.rl || [5, 0];
  const shirt = o.shirt || '#e9e3d3', shirtS = o.shirtS || '#d6cdb8', jeans = o.jeans || '#4a5a74';
  const headK = age === 'baby' ? 1.9 : age === 'kid' ? 1.45 : 1;
  const bodyK = age === 'baby' ? 0.45 : age === 'kid' ? 0.7 : 1;
  let s = `<g transform="translate(${x},${y}) scale(${(o.flip ? -k : k)},${k})">`;
  s += `<g transform="scale(${bodyK})">`;
  // legs
  const L1 = limb(-30, -280, ll[0], ll[1], 145, 135, 54, jeans, 'shoe');
  const L2 = limb(30, -280, rl[0], rl[1], 145, 135, 54, jeans, 'shoe');
  s += L1.s.replace(/#2a2a2e/g, '#5a3a24') + L2.s.replace(/#2a2a2e/g, '#5a3a24');
  s += rect(-72, -310, 144, 44, jeans, 'rx="14"') + rect(-72, -300, 144, 10, '#3a2a20');
  // arms (skin forearm with tattoos)
  const arm = (sx, a) => { const A = limb(sx, -470, a[0], a[1], 110, 112, 38, TSKIN, 'hand', TSKIN); const sleeve = limb(sx, -470, a[0], 0, 50, 0, 46, shirt); const mx = A.ex + (A.hx - A.ex) * 0.45, my = A.ey + (A.hy - A.ey) * 0.45; if (age === 'kid' || age === 'baby') return A.s + sleeve.s; return A.s + sleeve.s + `<g opacity="0.75" stroke="#2e3a58" stroke-width="3" fill="none" stroke-linecap="round">${path(`M${mx - 8},${my - 10} l8,8 l8,-8 M${mx},${my - 2} l0,16`, 'none')}${path(`M${A.ex - 6},${A.ey - 18} q8,-8 14,2 q-6,8 -14,-2`, 'none')}${circ(mx + 2, my + 26, 4, 'none')}</g>`; };
  const backArm = arm(-74, la), frontArm = arm(74, ra);
  s += backArm;
  // torso: t-shirt with slight belly and stains
  s += path('M-80,-480 Q-88,-500 -60,-506 L60,-506 Q88,-500 80,-480 L82,-380 Q90,-320 76,-296 Q60,-280 0,-280 Q-60,-280 -76,-296 Q-90,-320 -82,-380 Z', shirt);
  s += path('M-76,-296 Q-60,-280 0,-280 Q60,-280 76,-296 Q60,-300 0,-298 Q-60,-300 -76,-296 Z', shirtS);
  if (!o.clean) s += ell(-30, -400, 18, 12, '#b8a070', 'opacity="0.55"') + ell(24, -340, 26, 14, '#a88a5a', 'opacity="0.5"') + ell(40, -440, 10, 8, '#8a6a4a', 'opacity="0.45"') + ell(-44, -330, 12, 8, '#c0392b', 'opacity="0.25"');
  // collar
  s += path('M-36,-506 Q0,-470 36,-506', 'none', `stroke="${shirtS}" stroke-width="8"`);
  s += `</g>`;
  // neck with CUT HERE tattoo
  s += G(`scale(${bodyK})`, rect(-22, -536, 44, 40, TSKIN_S, 'rx="10"') + (age === 'adult' || age === 'young' ? path('M-22,-512 Q0,-504 22,-512', 'none', 'stroke="#2a3a5a" stroke-width="2.5" stroke-dasharray="5 4"') + (o.big ? text(0, -518, 'CUT HERE', 7, '#2a3a5a', 'font-family="DejaVu Sans" font-weight="700"') : '') : ''));
  // head
  s += G(`translate(0,${-628 * bodyK - (headK - 1) * 70}) scale(${1.02 * headK})`, trevorHead({ age, expr: o.expr }));
  s += G(`scale(${bodyK})`, frontArm);
  if (o.prop) s += o.prop;
  s += `</g>`;
  return s;
}

// ----- other cast -----
function generic(x, y, o) { return L.person(x, y, o); }
const MICHAEL = (x, y, k = 1, extra = {}) => L.person(x, y, { k, hair: 'dark', hairColor: '#3e3832', expr: 'focus', outfit: { shirt: '#3a3d44', shirtS: '#2c2f35', pants: '#2c2f35', suit: true, tie: '#e8e8e8' }, ...extra }) ;
const MICHAEL_HEIST = (x, y, k = 1, extra = {}) => L.person(x, y, { k, hair: 'dark', hairColor: '#3e3832', expr: 'focus', outfit: { shirt: '#2a2a2e', shirtS: '#1e1e22', pants: '#1e1e22', plain: true }, ...extra });
const FRANKLIN = (x, y, k = 1, extra = {}) => L.person(x, y, { k, hair: 'cap', hairColor: '#1a1a1a', skin: '#7a4e34', skinS: '#643e28', expr: 'neutral', outfit: { shirt: '#4a7a4a', shirtS: '#3a6a3a', pants: '#2a2e36', plain: true }, ...extra });
const BRAD = (x, y, k = 1, extra = {}) => L.person(x, y, { k, hair: 'long', hairColor: '#8a6a40', beard: '#7a5a34', expr: 'smile', outfit: { shirt: '#2a2a2e', shirtS: '#1e1e22', pants: '#1e1e22', plain: true }, ...extra });
const RON = (x, y, k = 1, extra = {}) => L.person(x, y, { k, hair: 'bald', hairColor: '#8a7a6a', glasses: '#333', mustache: '#8a7a6a', expr: 'shock', wide: 1.15, outfit: { shirt: '#6a7a5a', shirtS: '#5a6a4a', pants: '#5a5040', plain: true }, ...extra });
const WADE = (x, y, k = 1, extra = {}) => L.person(x, y, { k, hair: 'dark', beanie: '#c0392b', expr: 'smile', outfit: { shirt: '#2a3a5a', shirtS: '#1e2c48', pants: '#4a5a74', plain: true }, ...extra });
const LESTER = (x, y, k = 1, extra = {}) => L.person(x, y, { k, hair: 'bald', glasses: '#222', expr: 'focus', outfit: { shirt: '#6a6050', shirtS: '#5a5040', pants: '#4a4438', suit: true, tie: '#5a3a2a' }, ...extra });
const PATRICIA = (x, y, k = 1, extra = {}) => L.person(x, y, { k, hair: 'long', hairColor: '#2a1a14', expr: 'smile', outfit: { shirt: '#c97a8a', shirtS: '#b0687a', pants: '#c97a8a', plain: true, dress: '#c97a8a' }, ...extra });
const MOM = (x, y, k = 1, extra = {}) => L.person(x, y, { k, hair: 'long', hairColor: '#9a9088', glasses: '#555', expr: 'focus', outfit: { shirt: '#6a4a6a', shirtS: '#5a3a5a', pants: '#6a4a6a', plain: true, dress: '#6a4a6a' }, ...extra });
const DAD = (x, y, k = 1, extra = {}) => L.person(x, y, { k, hair: 'dark', hairColor: '#4a3a2a', beard: '#4a3a2a', expr: 'focus', outfit: { shirt: '#8a3a2a', shirtS: '#6a2a1a', pants: '#3a3a4a', plain: true }, ...extra });
const COP = (x, y, k = 1, extra = {}) => L.person(x, y, { k, hair: 'cap', hairColor: '#1a2030', expr: 'focus', outfit: { shirt: '#2a3550', shirtS: '#1e2840', pants: '#1e2840', plain: true }, ra: [90, 0], ...extra });

module.exports = { trevor, trevorHead, MICHAEL, MICHAEL_HEIST, FRANKLIN, BRAD, RON, WADE, LESTER, PATRICIA, MOM, DAD, COP, TSKIN };
