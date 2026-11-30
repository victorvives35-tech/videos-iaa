
// ================= TREVOR =================
const T = (x, y, k = 1, extra = {}) => C.trevor(x, y, { k, ...extra });
const TK = (x, y, k = 1, extra = {}) => C.trevor(x, y, { k, age: 'kid', clean: true, shirt: '#5a7aa8', shirtS: '#4a6a98', ...extra });
const TY = (x, y, k = 1, extra = {}) => C.trevor(x, y, { k, age: 'young', ...extra });
const BLACKT = { shirt: '#2a2a2e', shirtS: '#1e1e22', jeans: '#1e1e22', clean: true };

// ---- environments ----
function desertBg(sunset = false) {
  let s = bg(sunset ? '#e0704a' : '#7ab0d8', sunset ? '#f6c66b' : '#f2e0b0');
  if (sunset) s += circ(1600, 640, 150, '#ffe0a0', 'opacity="0.9"');
  s += path('M0,720 L300,520 L520,640 L800,460 L1100,650 L1400,500 L1700,640 L2000,520 L2208,600 L2208,1242 L0,1242 Z', sunset ? '#a0583a' : '#c99a6a');
  s += path('M0,820 C600,780 1300,840 2208,800 L2208,1242 L0,1242 Z', sunset ? '#c98a5a' : '#e0c08a');
  srand(4); for (let i = 0; i < 40; i++) s += circ(R(0, W), R(850, 1242), R(3, 8), '#b8905a', 'opacity="0.6"');
  return s;
}
function cactus(x, y, k = 1) { return G(`translate(${x},${y}) scale(${k})`, rect(-22, -260, 44, 260, '#4a7a4a', 'rx="22"') + path('M-22,-150 L-70,-150 L-70,-210', 'none', 'stroke="#4a7a4a" stroke-width="36" stroke-linecap="round" stroke-linejoin="round"') + path('M22,-110 L64,-110 L64,-180', 'none', 'stroke="#4a7a4a" stroke-width="36" stroke-linecap="round" stroke-linejoin="round"')); }
function trailerHome(x, y, k = 1) { return G(`translate(${x},${y}) scale(${k})`, rect(-420, -260, 840, 240, '#d9d2c0', 'rx="30"') + rect(-420, -190, 840, 30, '#8a7a5a') + rect(-300, -230, 140, 90, '#6a8aa0') + rect(60, -230, 140, 90, '#6a8aa0') + rect(-80, -220, 100, 200, '#9a8a6a') + rect(-430, -20, 860, 30, '#5a5040') + circ(-250, 20, 40, '#2a2a2a') + circ(250, 20, 40, '#2a2a2a') + path('M-400,-200 L-350,-150 M300,-250 L380,-200', 'none', 'stroke="#8a5a3a" stroke-width="10"') + rect(220, -120, 60, 40, '#c97a3a', 'opacity="0.6"')); }
function pickup(x, y, k = 1, c = '#8a3a2a') { return G(`translate(${x},${y}) scale(${k})`, path('M-300,0 L-300,-90 L-60,-90 L-20,-170 L150,-170 L190,-90 L300,-80 L300,0 Z', c) + path('M-10,-160 L140,-160 L170,-95 L-40,-95 Z', '#9fc3dc', 'opacity="0.8"') + rect(-300, -100, 250, 14, '#6a2a1a') + circ(-180, 0, 56, '#1a1a1a') + circ(180, 0, 56, '#1a1a1a') + circ(-180, 0, 24, '#9a9a9a') + circ(180, 0, 24, '#9a9a9a') + rect(280, -60, 26, 20, '#fff2b0')); }
function lsSkyline(sunset = true) {
  let s = bg(sunset ? '#5a3a7a' : '#7ab0d8', sunset ? '#f08a5a' : '#e8d8c0');
  srand(9); for (let i = 0; i < 22; i++) { const x = i * 100 + R(-20, 20), h = R(150, 520); s += rect(x, 900 - h, 90, h + 400, sunset ? '#3a2a4a' : '#8a9ab0'); for (let r = 0; r < h / 40; r++) if (R(0, 1) < 0.5) s += rect(x + 14 + (r % 3) * 24, 900 - h + 20 + r * 40, 12, 18, '#f6c66b', 'opacity="0.8"'); }
  s += path('M0,900 C500,860 1500,920 2208,880 L2208,1242 L0,1242 Z', sunset ? '#2a1e30' : '#9a9a8a');
  for (let i = 0; i < 6; i++) s += palm(120 + i * 400, 1000, 1 + (i % 2) * 0.2, sunset ? '#1a1420' : '#3a5a3a');
  return s;
}
function palm(x, y, k = 1, c = '#1a1420') { return G(`translate(${x},${y}) scale(${k})`, path('M-6,0 Q-14,-200 6,-420 L14,-420 Q-2,-200 6,0 Z', c) + [0, 60, 120, 180, 240, 300].map(a => G(`translate(10,-420) rotate(${a - 90})`, path('M0,0 Q70,-30 150,30 Q70,0 0,10 Z', c))).join('')); }
function snowTown(night = true) {
  let s = bg(night ? '#0e1626' : '#9aa6b2', night ? '#3a4a66' : '#dfe5ea');
  srand(14); for (let i = 0; i < 18; i++) { const x = R(-50, W), h = R(250, 450); s += path(`M${x - 90},800 L${x},${800 - h} L${x + 90},800 Z`, night ? '#16222c' : '#4a5a4a'); }
  s += G('translate(1600,820)', rect(-120, -260, 240, 260, night ? '#3a3a44' : '#a89a8a') + path('M-140,-260 L0,-360 L140,-260 Z', night ? '#2a2a32' : '#6a5a4a') + rect(-30, -520, 60, 200, night ? '#3a3a44' : '#a89a8a') + path('M-40,-520 L0,-600 L40,-520 Z', night ? '#2a2a32' : '#6a5a4a') + rect(-6, -640, 12, 50, '#555') + rect(-24, -620, 48, 10, '#555') + rect(-40, -120, 80, 120, '#f6c66b', `opacity="${night ? 0.8 : 0.3}"`));
  s += path('M0,800 C600,760 1400,820 2208,780 L2208,1242 L0,1242 Z', '#eef2f6');
  return s;
}
function snowfall(seed = 3, n = 160) { srand(seed); let s = ''; for (let i = 0; i < n; i++) s += circ(R(0, W), R(-200, H), R(3, 8), '#fff', `opacity="${R(0.5, 1).toFixed(2)}"`); return s; }
function canadaHouse() { return snowTown(false) + G('translate(800,900)', rect(-260, -280, 520, 280, '#8a6a5a') + path('M-300,-280 L0,-470 L300,-280 Z', '#4a3a3a') + rect(-180, -200, 110, 100, '#f6d79b') + rect(70, -200, 110, 100, '#f6d79b') + rect(-40, -150, 80, 150, '#4a3024') + rect(150, -440, 50, 120, '#5a4a4a')) + G('translate(1700,1000)', rect(-6, -300, 12, 300, '#5a3a20') + rect(6, -300, 160, 100, '#e8e8e8') + rect(66, -300, 40, 100, '#c0392b') + rect(6, -300, 30, 100, '#c0392b') + rect(136, -300, 30, 100, '#c0392b')); }
function mallBg() { let s = bg('#e8e2d8', '#cfc6b8') + rect(0, 0, W, 200, '#bfb5a5'); for (let i = 0; i < 5; i++) s += G(`translate(${150 + i * 440},300)`, rect(0, 0, 380, 500, '#f4f1e8') + rect(20, 60, 340, 380, ['#9fc3dc', '#e8c0a0', '#c0d8b0', '#d8b0c8', '#f0d890'][i]) + rect(0, 0, 380, 50, ['#c0392b', '#2a5bd7', '#2e8b3e', '#8a3a8a', '#d9a72e'][i])); return s + rect(0, 860, W, 400, '#d8d0c0') + [...Array(12)].map((_, i) => rect(i * 190, 860, 6, 400, '#c8c0b0')).join(''); }
function schoolYard() { return bg('#8ab0d0', '#d8e4ec') + rect(200, 250, 1800, 520, '#b06a4a') + [...Array(8)].map((_, i) => rect(280 + i * 220, 330, 120, 140, '#9fc3dc')).join('') + rect(0, 760, W, 500, '#8a8a7a') + rect(0, 760, W, 20, '#6a6a5a'); }
function skyBlue() { return bg('#4a90c8', '#cfe6f4') + [...Array(5)].map((_, i) => G(`translate(${200 + i * 450},${200 + (i % 2) * 120})`, ell(0, 0, 120, 40, '#fff', 'opacity="0.9"') + ell(60, -20, 80, 40, '#fff', 'opacity="0.9"'))).join(''); }
function plane(x, y, k = 1, c = '#e8e8e8', rot = 0) { return G(`translate(${x},${y}) rotate(${rot}) scale(${k})`, ell(0, 0, 220, 36, c) + path('M-40,0 L-120,-150 L-60,-150 L60,0 Z', c) + path('M-40,0 L-120,150 L-60,150 L60,0 Z', c, 'opacity="0.85"') + path('M-200,0 L-250,-80 L-210,-80 L-160,0 Z', c) + ell(150, -8, 40, 16, '#4a7aa8') + circ(222, 0, 10, '#555') + rect(224, -50, 6, 100, '#555', 'opacity="0.5"')); }
function jet(x, y, k = 1, c = '#7a8a7a', rot = 0) { return G(`translate(${x},${y}) rotate(${rot}) scale(${k})`, path('M-220,0 L180,-20 L240,0 L180,20 Z', c) + path('M-20,-10 L-140,-140 L-90,-140 L60,-10 Z', c) + path('M-20,10 L-140,140 L-90,140 L60,10 Z', c) + path('M-200,-6 L-240,-80 L-200,-80 L-160,-6 Z', c) + ell(110, -14, 40, 10, '#2a3a4a')); }
function mansion() { return bg('#7ab0d8', '#f2e0c0') + palm(200, 900, 1.2, '#3a5a3a') + palm(2000, 900, 1.1, '#3a5a3a') + G('translate(1104,820)', rect(-600, -380, 1200, 380, '#f0ece0') + rect(-640, -400, 1280, 30, '#c9c0a8') + [...Array(6)].map((_, i) => rect(-540 + i * 190, -320, 120, 200, '#4a6a8a')).join('') + rect(-80, -160, 160, 160, '#6a4a30')) + rect(0, 820, W, 500, '#7aa65a') + rect(300, 900, 1600, 200, '#4ab0d8', 'rx="30"') + rect(320, 915, 1560, 30, '#8ad0f0', 'rx="10" opacity="0.6"'); }
function vault() { let s = full('#3a3e45'); for (let r = 0; r < 6; r++) for (let c = 0; c < 14; c++) s += rect(80 + c * 150, 120 + r * 120, 130, 100, '#8a9098', 'rx="6"') + circ(80 + c * 150 + 105, 120 + r * 120 + 50, 7, '#4a4e54'); return s + rect(0, 860, W, 400, '#2a2d33'); }
function moneyBag(x, y, k = 1) { return G(`translate(${x},${y}) scale(${k})`, path('M-70,80 C-100,0 -60,-60 -20,-70 L-30,-100 L30,-100 L20,-70 C60,-60 100,0 70,80 Z', '#c9b07a') + text(0, 40, '$', 70, '#5a4a2a', ANTON)); }
function tvSet(x, y, k, inner) { const id = uid('tv'); return G(`translate(${x},${y}) scale(${k})`, rect(-360, -260, 720, 520, '#3a3028', 'rx="40"') + `<defs><clipPath id="${id}"><rect x="-310" y="-220" width="560" height="420" rx="30"/></clipPath></defs><g clip-path="url(#${id})">${rect(-310, -220, 560, 420, '#1a2a3a')}${inner}</g>` + circ(300, -120, 18, '#8a7a6a') + circ(300, -50, 18, '#8a7a6a') + rect(-200, 260, 20, 80, '#3a3028') + rect(180, 260, 20, 80, '#3a3028')); }
function gravestone(x, y, k, name) { return G(`translate(${x},${y}) scale(${k})`, path('M-140,0 L-140,-260 C-140,-360 140,-360 140,-260 L140,0 Z', '#8a8a90') + text(0, -180, 'R.I.P.', 40, '#4a4a50', SERIF) + text(0, -110, name, 40, '#4a4a50', SERIF) + rect(-150, -10, 300, 30, '#6a6a70')); }
function goldPile(x, y, k = 1) { let s = ''; srand(7); for (let r = 0; r < 5; r++) for (let c = 0; c < 8 - r; c++) s += G(`translate(${-280 + r * 40 + c * 80},${-r * 46})`, path('M-36,20 L36,20 L28,-16 L-28,-16 Z', '#d9a72e') + path('M-28,-16 L28,-16 L24,-22 L-24,-22 Z', '#f2cb5a')); return G(`translate(${x},${y}) scale(${k})`, s); }
function gunFlashes(n, x0, x1, y0, y1, seed = 3) { srand(seed); let s = ''; for (let i = 0; i < n; i++) { const x = R(x0, x1), y = R(y0, y1); s += G(`translate(${x},${y})`, path('M0,-24 L8,-6 L28,0 L8,6 L0,24 L-8,6 L-28,0 L-8,-6 Z', '#ffe08a')); } return s; }

const S = {};
// ===== hook =====
S.hook = () => ({ camera: { z0: 1.0, z1: 1.08, x0: 0, y0: 20, x1: 0, y1: -10 }, layers: [
  lay('bg', desertBg(true), { z: 0.4 }),
  lay('truck', pickup(500, 1080, 1.1) + trailerHome(1800, 1000, 0.8), { z: 0.8 }),
  lay('trev', T(1150, 1220, 1.4, { expr: 'crazy', big: true, ra: [60, 90] }), { z: 1.0 }),
  lay('lbl', label(560, 380, 'TREVOR', '(ese eres tú)', -6, 160), { fixed: true, ...pop(0.1, 560, 380, 0.4) }), EMB(2), VIG(0.5)] });
S.hook_list = () => todo('LISTA DE VIDA', [{ icon: IC.hat, txt: 'Pilotar aviones' }, { icon: IC.star, txt: 'Tu propio imperio', sub: '(en el desierto)' }, { icon: IC.sword, txt: 'Tu mejor amigo', sub: '(te traicionó)' }], { appear: [0.05, 0.3, 0.6], checks: [[0, 0.2], [1, 0.48]], strikes: [[2, 0.85]] });
S.title = () => ({ camera: { z0: 1.0, z1: 1.06, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('bg', warmBg(3), { z: 0.5 }), EMB(3),
  lay('t', text(1104, 480, '¿Y SI NACIERAS', 150, '#fff', ANTON + ' letter-spacing="6"') + text(1104, 720, 'COMO TREVOR?', 220, YEL, ANTON + ' letter-spacing="6" stroke="#1a0f0a" stroke-width="10" paint-order="stroke"'), { fixed: true, ...pop(0.02, 1104, 600, 0.7) }),
  lay('head', G('translate(1880,980) scale(1.4)', C.trevorHead({ expr: 'crazy' })), { fixed: true, ...pop(0.35, 1880, 980, 0.3) }), VIG(0.6)] });

// ===== age 0 =====
S.ch_age0 = () => ageCard(0, 'Prólogo: Canadá', 'baby', 'angry');
S.birth = () => ({ camera: { z0: 1.0, z1: 1.1, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('house', canadaHouse(), { z: 0.6 }),
  lay('shout', text(700, 380, '¡¡GRRR!!', 90, RED, ANTON + ' transform="rotate(-8 700 380)"') + text(950, 300, '#@%!', 70, RED, ANTON), { z: 0.6, pulse: [0.6, 0.4, 1] }),
  lay('fall', snowfall(5), { z: 1.2, move: [0, -150, 40, 150], ease: 'lin' }),
  lay('l', sticker(1600, 200, 'CANADÁ · CERCA DE LA FRONTERA', 54, CREAM, INK, 3), { fixed: true, ...pop(0.1, 1600, 200) }), VIG(0.5)] });
S.parents = () => ({ camera: { z0: 1.0, z1: 1.08, x0: -40, y0: 0, x1: 40, y1: 0 }, layers: [
  lay('room', room('#6a5a4a', '#3a2e24'), { z: 0.6 }),
  lay('p', C.DAD(600, 1200, 1.25, { la: [-150, -20] }) + C.MOM(1500, 1200, 1.2, { la: [-120, -40] }), { z: 0.9 }),
  lay('kid', TK(1050, 1220, 1.0, { expr: 'sad' }), { z: 1.0 }),
  lay('l1', sticker(600, 230, 'PADRE: VIOLENTO', 56, CREAM, INK, -3), { fixed: true, ...pop(0.1, 600, 230) }),
  lay('l2', sticker(1500, 230, 'MADRE: AÚN PEOR', 56, RED, '#fff', 3), { fixed: true, ...pop(0.45, 1500, 230) }), VIG(0.55)] });
S.mom_love = () => ({ camera: { z0: 1.0, z1: 1.1, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('bg', warmBg(5), { z: 0.5 }),
  lay('mom', C.MOM(1500, 1200, 1.3, { expr: 'focus', la: [-30, -110], ra: [30, 110] }), { z: 0.9 }),
  lay('kid', TK(700, 1220, 1.1, { expr: 'smile', ra: [100, 20] }) + G('translate(960,820) rotate(-10)', rect(-90, -70, 180, 140, '#f4f1e8') + circ(-30, -10, 22, '#e5533d') + circ(30, 10, 28, '#f2d14a') + text(0, 60, 'MAMÁ', 26, '#2a5bd7', ANTON)), { z: 1.0 }),
  lay('meter', G('translate(1104,180)', rect(-400, -40, 800, 80, '#3a2a20', 'rx="40"') + rect(-390, -30, 60, 60, RED, 'rx="30"') + text(0, 120, 'ORGULLO DE MAMÁ: 0 %', 50, '#e8d6ae', ANTON)), { fixed: true, ...fadeIn(0.4) }), EMB(5), VIG(0.55)] });

// ===== age 8 =====
S.ch_age8 = () => ageCard(8, 'Capítulo 1: el niño raro', 'kid', 'sad');
S.abandoned = () => ({ camera: { z0: 1.0, z1: 1.12, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('mall', mallBg(), { z: 0.6 }),
  lay('dad', C.DAD(1700, 1200, 1.1, { back: true }), { z: 0.9, move: [0, 0, 700, 0], moveT: [0.1, 0.6], ease: 'in' }),
  lay('kid', TK(900, 1220, 1.0, { expr: 'sad' }), { z: 1.0 }),
  lay('q', text(900, 460, '¿PAPÁ?', 90, '#2a1a10', ANTON), { fixed: true, ...fadeIn(0.6) }),
  lay('cl', sticker(1700, 200, 'NUNCA VOLVIÓ', 64, RED, '#fff'), { fixed: true, ...pop(0.75, 1700, 200) }), VIG(0.5)] });
S.school_fights = () => ({ camera: { z0: 1.0, z1: 1.08, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('yard', schoolYard(), { z: 0.6 }),
  lay('kids', [0, 1, 2].map(i => L.person(1300 + i * 230, 1200, { k: 0.75, headK: 1.35, hair: ['blond', 'dark', 'blond2'][i], expr: 'shock', flip: true, outfit: { shirt: ['#c0392b', '#2e8b3e', '#d9a72e'][i], shirtS: '#3a2a2a', pants: '#3a3a4a', plain: true } })).join(''), { z: 0.9, move: [0, 0, 200, 0], moveT: [0.2, 0.5] }),
  lay('kid', TK(800, 1220, 1.05, { expr: 'angry', ra: [100, -20], la: [-60, -100] }), { z: 1.0, bob: [8, 0, 0.3, 2, 800, 900] }),
  lay('pow', text(1100, 600, '¡POW!', 120, YEL, ANTON + ' stroke="#1a0f0a" stroke-width="10" paint-order="stroke" transform="rotate(-10 1100 600)"'), { fixed: true, ...pop(0.2, 1100, 600, 0.3) }),
  lay('st', stamp(1650, 300, 'PROBLEMA DE IRA', 8, RED, 70), { fixed: true, ...pop(0.7, 1650, 300, 1.8) }), VIG(0.45)] });
S.planes = () => ({ camera: { z0: 1.0, z1: 1.1, x0: 0, y0: 0, x1: 0, y1: -40 }, layers: [
  lay('sky', skyBlue(), { z: 0.3 }),
  lay('field', path('M0,950 C700,900 1500,960 2208,920 L2208,1242 L0,1242 Z', '#7aa65a'), { z: 0.6 }),
  lay('plane', plane(0, 0, 0.8), { z: 0.5, move: [-300, 400, 2500, 200], ease: 'lin' }),
  lay('kid', TK(1104, 1220, 1.05, { expr: 'smile', back: false, ra: [160, 0] }), { z: 1.0 }),
  lay('dream', sticker(1700, 300, 'SUEÑO: SER PILOTO', 60, YEL, INK, 4), { fixed: true, ...pop(0.6, 1700, 300) }), VIG(0.35)] });

// ===== age 18 =====
S.ch_age18 = () => ageCard(18, 'Capítulo 2: el piloto', C.trevor(1560, 1180, { k: 1.0, age: 'young', expr: 'neutral', clean: true, shirt: '#6a7a5a', shirtS: '#5a6a4a', jeans: '#5a6a4a' }));
S.airforce = () => ({ camera: { z0: 1.0, z1: 1.08, x0: 40, y0: 0, x1: -40, y1: 0 }, layers: [
  lay('sky', skyBlue() + rect(0, 900, W, 400, '#8a8a80') + rect(0, 1000, W, 30, '#f4f1e8', 'opacity="0.6"'), { z: 0.5 }),
  lay('jets', jet(600, 760, 1.2) + jet(1700, 780, 1.0), { z: 0.8 }),
  lay('cadets', [0, 1, 2].map(i => L.person(300 + i * 200, 1200, { k: 0.75, hair: 'cap', hairColor: '#3a4a3a', expr: 'neutral', outfit: { shirt: '#6a7a5a', shirtS: '#5a6a4a', pants: '#5a6a4a', plain: true } })).join(''), { z: 0.95 }),
  lay('trev', TY(1104, 1220, 1.1, { expr: 'smile', clean: true, shirt: '#6a7a5a', shirtS: '#5a6a4a', jeans: '#5a6a4a', ra: [140, 40] }), { z: 1.0 }),
  lay('st', stamp(1650, 280, 'TALENTO NATURAL', -6, '#2e8b3e', 70), { fixed: true, ...pop(0.6, 1650, 280, 1.8) }), VIG(0.4)] });
S.psych_test = () => ({ camera: { z0: 1.0, z1: 1.12, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('bg', warmBg(19), { z: 0.5 }),
  lay('paper', parchment(1250, 620, 900, 1000, 3) + G('rotate(3 1250 620)', text(1250, 230, 'EVALUACIÓN PSICOLÓGICA', 48, INK, SERIF) + [['Control de la ira', 'NULO'], ['Empatía', '???'], ['Estabilidad', 'NO'], ['Obediencia', 'JA']].map(([a, b], i) => `<text x="870" y="${380 + i * 110}" font-size="46" fill="${INK}" ${SERIF}>${a}</text>` + text(1520, 380 + i * 110, b, 46, RED, ANTON)).join('')), { z: 1.0, ...pop(0.02, 1250, 620, 0.8) }),
  lay('trev', TY(450, 1220, 1.15, { expr: 'crazy', clean: true, shirt: '#6a7a5a', shirtS: '#5a6a4a', jeans: '#5a6a4a' }), { z: 1.0 }),
  lay('st', stamp(1250, 950, 'NO APTO', -12, RED, 130), { fixed: true, ...pop(0.6, 1250, 950, 1.8) }), VIG(0.55)] });
S.todo1 = () => todo('LISTA DE SUEÑOS', [{ icon: IC.hat, txt: 'Piloto militar' }, { icon: IC.star, txt: 'Una vida normal' }, { icon: IC.sword, txt: 'La otra opción…' }], { appear: [0.02, 0.04, 0.6], strikes: [[0, 0.2], [1, 0.42]], checks: [[2, 0.85]] });
S.crime_start = () => ({ camera: { z0: 1.0, z1: 1.08, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('bg', snowTown(true), { z: 0.5 }),
  lay('truck', pickup(1400, 1080, 1.0, '#4a5a6a'), { z: 0.8 }),
  lay('boxes', [0, 1, 2].map(i => rect(1050 + i * 120, 940 - (i % 2) * 90, 110, 90, '#a87a4a', 'rx="6"')).join(''), { z: 0.85 }),
  lay('trev', TY(700, 1220, 1.15, { expr: 'crazy', ra: [80, 70] }), { z: 1.0 }),
  lay('t', sticker(1104, 200, 'CONTRABANDO · ROBOS · TRABAJOS SUCIOS', 50, CREAM, INK), { fixed: true, ...pop(0.1, 1104, 200) }),
  lay('st', stamp(1500, 450, 'DEMASIADO BIEN', 6, YEL, 70), { fixed: true, ...pop(0.7, 1500, 450, 1.8) }), VIG(0.55)] });

// ===== age 25 Michael =====
S.ch_age25 = () => ageCard(25, 'Capítulo 3: Michael', C.trevor(1560, 1180, { k: 1.0, age: 'young', expr: 'smile' }));
S.meet_michael = () => ({ camera: { z0: 1.0, z1: 1.1, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('bg', rbg('#5a4a3a', '#1a120c') + glow(1104, 500, 600, 400, '#f6c66b', 0.25), { z: 0.5 }),
  lay('m', C.MICHAEL(1450, 1200, 1.3, { expr: 'smile', ra: [80, 40] }), { z: 1.0, ...fadeIn(0.0, 0.1) }),
  lay('t', TY(750, 1220, 1.3, { expr: 'neutral' }), { z: 1.0 }),
  lay('lbl', label(1450, 240, 'MICHAEL', '(listo y con labia)', 4, 120), { fixed: true, ...pop(0.6, 1450, 240) }), VIG(0.55)] });
S.duo = () => ({ camera: { z0: 1.0, z1: 1.08, x0: -40, y0: 0, x1: 40, y1: 0 }, layers: [
  lay('bg', bg('#2a3040', '#5a4a40') + G('translate(1104,820)', rect(-500, -500, 1000, 500, '#a89a8a') + text(0, -400, 'BANK', 90, '#3a3028', SERIF) + [...Array(5)].map((_, i) => rect(-420 + i * 190, -320, 60, 320, '#c8baa8')).join('')) + rect(0, 820, W, 500, '#4a4a50'), { z: 0.6 }),
  lay('pair', C.MICHAEL_HEIST(800, 1200, 1.15, { ra: [90, 0] }) + T(1350, 1220, 1.15, { age: 'young', expr: 'crazy', ...BLACKT, ra: [100, -10] }) + moneyBag(1550, 1150, 0.9) + moneyBag(600, 1150, 0.9), { z: 1.0 }),
  lay('l1', sticker(800, 220, 'ÉL: EL PLAN', 60, CREAM, INK, -3), { fixed: true, ...pop(0.2, 800, 220) }),
  lay('l2', sticker(1400, 220, 'TÚ: LA LOCURA', 60, YEL, INK, 3), { fixed: true, ...pop(0.4, 1400, 220) }), VIG(0.5)] });
S.brad = () => ({ camera: { z0: 1.0, z1: 1.08, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('bg', warmBg(25), { z: 0.5 }),
  lay('crew', C.MICHAEL_HEIST(650, 1200, 1.1) + C.BRAD(1104, 1200, 1.15, { ra: [150, 20] }) + T(1560, 1220, 1.1, { age: 'young', expr: 'smile', ...BLACKT }), { z: 1.0 }),
  lay('lbl', label(1104, 230, 'BRAD', '(el tercer socio)', -3, 120), { fixed: true, ...pop(0.1, 1104, 230) }), EMB(25), VIG(0.55)] });
S.brothers = () => ({ camera: { z0: 1.0, z1: 1.12, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('bg', rbg('#7a5a3a', '#1a100a') + glow(1104, 600, 700, 400, '#f6c66b', 0.3), { z: 0.5 }),
  lay('photo', photoFrame(1104, 560, 1100, 760, -2, rbg('#e8c890', '#a8784a') + C.MICHAEL(800, 1000, 0.9, { expr: 'smile', ra: [60, 30] }) + T(1350, 1010, 0.9, { age: 'young', expr: 'smile', la: [-60, -30] })), { z: 1.0 }),
  lay('h', G('translate(1104,1030) scale(1.5)', path('M0,30 C-60,-20 -40,-80 0,-50 C40,-80 60,-20 0,30 Z', '#e5533d')), { fixed: true, ...pop(0.5, 1104, 1030, 0.3) }), VIG(0.6)] });
function photoFrame(x, y, w, h, rot, inner) { const id = uid('pf'); return G(`translate(${x},${y}) rotate(${rot})`, rect(-w / 2 + 14, -h / 2 + 20, w, h, '#000', 'opacity="0.35" filter="url(#blur14)"') + rect(-w / 2, -h / 2, w, h, '#f7f3ea') + `<defs><clipPath id="${id}"><rect x="${-w / 2 + 30}" y="${-h / 2 + 30}" width="${w - 60}" height="${h - 60}"/></clipPath></defs><g clip-path="url(#${id})"><g transform="translate(${-W / 2 * 0.5},${-H / 2 * 0.62}) scale(0.5,0.62)">${inner}</g></g>`); }

// ===== 2004 =====
S.ch_2004 = () => ageCard('2004', 'Capítulo 4: Ludendorff', C.trevor(1560, 1180, { k: 1.0, age: 'young', expr: 'angry', ...BLACKT }));
S.ludendorff = () => ({ camera: { z0: 1.0, z1: 1.1, x0: 60, y0: 0, x1: -60, y1: 0 }, layers: [
  lay('town', snowTown(false), { z: 0.6 }),
  lay('bank', G('translate(600,820)', rect(-300, -360, 600, 360, '#8a7a6a') + text(0, -280, 'DEPÓSITO', 54, '#2a2a2a', SERIF) + rect(-60, -160, 120, 160, '#3a3a3a')), { z: 0.7 }),
  lay('fall', snowfall(8), { z: 1.2, move: [60, -150, -40, 150], ease: 'lin' }),
  lay('l', label(1104, 230, 'LUDENDORFF', 'North Yankton', -3, 120), { fixed: true, ...pop(0.1, 1104, 230) }), VIG(0.45)] });
S.heist_vault = () => ({ camera: { z0: 1.0, z1: 1.08, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('v', vault(), { z: 0.6 }),
  lay('crew', C.MICHAEL_HEIST(600, 1200, 1.1, { ra: [60, 60] }) + C.BRAD(1104, 1200, 1.1, { ra: [100, 0] }) + T(1600, 1220, 1.1, { age: 'young', expr: 'crazy', ...BLACKT, la: [-60, -60] }) + moneyBag(780, 1120, 0.8) + moneyBag(1450, 1130, 0.8), { z: 1.0 }),
  lay('cash', (() => { srand(3); let s = ''; for (let i = 0; i < 30; i++) s += rect(R(100, 2100), R(100, 900), 90, 44, '#7aa65a', `transform="rotate(${R(-40, 40)})" opacity="0.9"`); return s; })(), { z: 1.2, move: [0, -400, 0, 500], ease: 'lin' }), VIG(0.55)] });
S.ambush = () => ({ camera: { z0: 1.0, z1: 1.1, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('town', snowTown(true), { z: 0.5 }),
  lay('cops', [0, 1, 2, 3].map(i => C.COP(1400 + i * 180, 1180, 0.75, { flip: true })).join(''), { z: 0.85 }),
  lay('flash', gunFlashes(14, 1300, 2100, 700, 1000, 4), { z: 0.85, pulse: [0.18, 0, 1] }),
  lay('down', C.MICHAEL_HEIST(500, 1220, 0.9, { expr: 'shock' }).replace('<g transform="translate(500,1220)', '<g transform="translate(400,1150) rotate(-80)') + C.BRAD(800, 1220, 0.9, { expr: 'shock' }).replace('<g transform="translate(800,1220)', '<g transform="translate(700,1160) rotate(-85)'), { z: 0.95, ...fadeIn(0.45) }),
  lay('sirens', full('#2a5bd7" opacity="0.25'), { fixed: true, pulse: [0.6, 0, 1] }),
  lay('sirens2', full('#e5533d" opacity="0.2'), { fixed: true, pulse: [0.6, 1, 0] }),
  lay('fall', snowfall(9), { z: 1.2, move: [60, -150, -40, 150], ease: 'lin' }), VIG(0.6)] });
S.escape_snow = () => ({ camera: { z0: 1.0, z1: 1.08, x0: -60, y0: 0, x1: 60, y1: 0 }, layers: [
  lay('forest', snowTown(true), { z: 0.5 }),
  lay('trees', (() => { srand(21); let s = ''; for (let i = 0; i < 12; i++) { const x = R(0, W), h = R(500, 900); s += rect(x - 14, 1242 - h * 0.25, 28, h, '#1a1410') + path(`M${x - 160},${1242 - h * 0.2} L${x},${1242 - h} L${x + 160},${1242 - h * 0.2} Z`, '#14201c') + path(`M${x - 100},${1242 - h * 0.6} L${x},${1242 - h} L${x + 100},${1242 - h * 0.6} Z`, '#e8eef2', 'opacity="0.6"'); } return s; })(), { z: 1.3, move: [300, 0, -300, 0], ease: 'lin' }),
  lay('trev', T(1104, 1220, 1.0, { age: 'young', expr: 'shock', ...BLACKT, la: [-60, -60], ra: [60, 60], ll: [-30, 40], rl: [40, -20] }), { z: 1.0, bob: [0, 16, 0.35, 3, 1104, 1000] }),
  lay('fall', snowfall(11), { z: 1.2, move: [60, -150, -40, 150], ease: 'lin' }), VIG(0.6)] });
S.funeral_news = () => ({ camera: { z0: 1.0, z1: 1.12, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('bg', warmBg(27), { z: 0.5 }),
  lay('tv', tvSet(1104, 560, 1.4, rect(-310, 80, 560, 120, '#c0392b') + text(-30, 130, 'ÚLTIMA HORA', 40, '#fff', ANTON) + text(-30, 180, 'MICHAEL: MUERTO · BRAD: PRISIÓN', 28, '#fff', ANTON) + G('translate(-140,-40)', gravestone(0, 100, 0.5, 'MICHAEL')) + G('translate(120,-60)', rect(-80, -80, 160, 180, '#3a3a40') + [...Array(5)].map((_, i) => rect(-70 + i * 34, -80, 8, 180, '#8a8a90')).join(''))), { z: 1.0, ...pop(0.02, 1104, 560, 0.8) }), VIG(0.6)] });
S.grief = () => ({ camera: { z0: 1.12, z1: 1.0, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('bg', bg('#1a1a24', '#2a2a34') + `<g filter="url(#blur6)">${[...Array(60)].map((_, i) => line(i * 40, 0, i * 40 - 120, H, '#4a5a6a', 2, 'opacity="0.5"')).join('')}</g>`, { z: 0.5 }),
  lay('trev', T(1104, 1220, 1.3, { age: 'young', expr: 'sad', ...BLACKT }), { z: 1.0 }),
  lay('crack', path('M1104,100 L1060,260 L1140,380 L1080,520', 'none', 'stroke="#e5533d" stroke-width="10" stroke-linejoin="round"'), { fixed: true, reveal: [1050, 1150, 0.5, 0.8] }), VIG(0.7)] });

// ===== desert years =====
S.ch_desert = () => ageCard('AÑOS DESPUÉS', 'Capítulo 5: el desierto', C.trevor(1560, 1180, { k: 1.0, expr: 'crazy' }));
S.sandy_shores = () => ({ camera: { z0: 1.0, z1: 1.1, x0: 60, y0: 0, x1: -60, y1: 0 }, layers: [
  lay('d', desertBg(false), { z: 0.5 }),
  lay('town', trailerHome(500, 1000, 0.7) + trailerHome(1700, 980, 0.6) + cactus(1100, 1000, 1) + cactus(2050, 1050, 0.8) + G('translate(1300,900)', rect(-6, -200, 12, 200, '#5a4a3a') + rect(-140, -200, 280, 90, '#e8d6ae') + text(0, -140, 'SANDY SHORES', 32, '#5a3a20', ANTON)), { z: 0.8 }),
  lay('tumble', G('translate(0,1100)', circ(0, 0, 50, 'none', 'stroke="#a8804a" stroke-width="8" stroke-dasharray="20 10"')), { z: 1.0, move: [-100, 0, 2400, 0], rot: [0, 1100, 0, 720], ease: 'lin' }),
  lay('l', sticker(1104, 200, 'BLAINE COUNTY', 64, YEL, INK), { fixed: true, ...pop(0.1, 1104, 200) }), VIG(0.4)] });
S.trailer = () => ({ camera: { z0: 1.0, z1: 1.08, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('d', desertBg(true), { z: 0.5 }),
  lay('tr', trailerHome(1300, 1050, 1.1), { z: 0.8 }),
  lay('trev', T(600, 1220, 1.2, { expr: 'crazy', big: true, ra: [140, 30] }), { z: 1.0 }),
  lay('sign', G('translate(1300,560) rotate(-3)', rect(-460, -70, 920, 140, '#2a2a2e', 'rx="10"') + text(0, 25, 'TREVOR PHILIPS INDUSTRIES', 60, YEL, ANTON)), { fixed: true, ...pop(0.4, 1300, 560) }), VIG(0.5)] });
S.ron_wade = () => ({ camera: { z0: 1.0, z1: 1.08, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('d', desertBg(false) + trailerHome(1104, 1000, 0.9), { z: 0.5 }),
  lay('crew', C.RON(600, 1200, 1.15) + T(1104, 1220, 1.15, { expr: 'angry' }) + C.WADE(1600, 1200, 1.1, { expr: 'smile' }), { z: 1.0 }),
  lay('l1', label(600, 330, 'RON', '(paranoico)', -5, 100), { fixed: true, ...pop(0.1, 600, 330) }),
  lay('l2', label(1600, 330, 'WADE', '(no se entera)', 5, 100), { fixed: true, ...pop(0.4, 1600, 330) }), VIG(0.45)] });
S.rivals = () => ({ camera: { z0: 1.0, z1: 1.08, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('d', desertBg(true), { z: 0.5 }),
  lay('bikers', [0, 1, 2, 3].map(i => L.person(1300 + i * 200, 1200, { k: 0.85, hair: 'long', hairColor: '#5a4a3a', beard: '#4a3a2a', expr: 'shock', flip: true, outfit: { shirt: '#2a2a2a', shirtS: '#1a1a1a', pants: '#3a4a6a', plain: true } })).join(''), { z: 0.9, move: [0, 0, 500, 0], moveT: [0.5, 0.9], ease: 'in' }),
  lay('trev', T(600, 1220, 1.25, { expr: 'crazy', ra: [90, 0], la: [-60, -90] }), { z: 1.0 }),
  lay('st', stamp(1104, 300, 'MALA IDEA', -8, RED, 110), { fixed: true, ...pop(0.6, 1104, 300, 1.8) }), VIG(0.5)] });
S.look = () => ({ camera: { z0: 1.0, z1: 1.18, x0: 0, y0: 0, x1: 0, y1: -200 }, layers: [
  lay('bg', warmBg(33), { z: 0.5 }),
  lay('trev', T(1104, 1400, 1.75, { expr: 'angry', big: true }), { z: 1.0 }),
  lay('a1', sticker(500, 220, 'MEDIO CALVO', 56, CREAM, INK, -4) + path('M650,240 L880,300', 'none', 'stroke="#e8d6ae" stroke-width="6"'), { fixed: true, ...pop(0.12, 500, 220) }),
  lay('a2', sticker(1700, 260, 'CICATRICES', 56, CREAM, INK, 4) + path('M1560,280 L1200,250', 'none', 'stroke="#e8d6ae" stroke-width="6"'), { fixed: true, ...pop(0.25, 1700, 260) }),
  lay('a3', sticker(450, 760, 'CAMISETA SUCIA', 56, CREAM, INK, -3) + path('M640,760 L900,800', 'none', 'stroke="#e8d6ae" stroke-width="6"'), { fixed: true, ...pop(0.45, 450, 760) }),
  lay('a4', sticker(1750, 560, '"CUT HERE"', 70, YEL, INK, 3) + path('M1560,560 L1180,560', 'none', 'stroke="#f2d14a" stroke-width="6"'), { fixed: true, ...pop(0.75, 1750, 560) }), VIG(0.55)] });

// ===== 2013 =====
S.ch_2013 = () => ageCard('2013', 'Capítulo 6: el regreso', C.trevor(1560, 1180, { k: 1.0, expr: 'shock' }));
S.tv_news = () => ({ camera: { z0: 1.0, z1: 1.15, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('room', full('#4a3e30') + rect(0, 950, W, 300, '#3a2e22'), { z: 0.5 }),
  lay('tv', tvSet(1400, 560, 1.2, rect(-310, -220, 560, 420, '#1a2a3a') + G('translate(-40,0)', rect(-200, -150, 400, 260, '#d8c8a8') + text(0, -80, 'JOYERÍA', 40, '#5a3a20', SERIF) + [0, 1, 2].map(i => rect(-160 + i * 120, -30, 90, 90, '#9fc3dc', 'opacity="0.6"')).join('')) + rect(-310, 120, 560, 80, '#c0392b') + text(-30, 175, 'ATRACO EN LOS SANTOS', 34, '#fff', ANTON)), { z: 0.9 }),
  lay('trev', T(500, 1250, 1.2, { expr: 'shock', back: false }), { z: 1.0 }),
  lay('q', text(500, 330, '¿…?', 120, YEL, ANTON), { fixed: true, ...fadeIn(0.6) }), VIG(0.6)] });
S.realization = () => ({ camera: { z0: 1.0, z1: 1.25, x0: 0, y0: 0, x1: 0, y1: -60 }, layers: [
  lay('bg', rbg('#6a2a1a', '#0a0402'), { z: 0.5 }),
  lay('head', G('translate(1104,700) scale(3.2)', C.trevorHead({ expr: 'shock' })), { z: 1.0 }),
  lay('t', text(1104, 180, '¡MICHAEL ESTÁ VIVO!', 130, YEL, ANTON + ' stroke="#1a0f0a" stroke-width="10" paint-order="stroke"'), { fixed: true, ...pop(0.5, 1104, 180, 0.5) }), VIG(0.6)] });
S.drive_ls = () => ({ camera: { z0: 1.0, z1: 1.06, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('d', desertBg(true), { z: 0.4 }),
  lay('road', rect(0, 1000, W, 160, '#3a3a40') + [...Array(12)].map((_, i) => rect(i * 200, 1070, 100, 14, '#f2d14a')).join(''), { z: 0.9, shimmer: [100, 0.5] }),
  lay('truck', pickup(1104, 1090, 1.0) + `<g filter="url(#blur6)">${ell(780, 1060, 120, 40, '#d8c0a0', 'opacity="0.7"')}</g>`, { z: 1.0, bob: [0, 4, 0.2, 0] }),
  lay('l', sticker(1700, 220, 'LOS SANTOS ➜', 70, YEL, INK, 3), { fixed: true, ...pop(0.2, 1700, 220) }), VIG(0.45)] });
S.mansion = () => ({ camera: { z0: 1.0, z1: 1.08, x0: -40, y0: 0, x1: 40, y1: 0 }, layers: [
  lay('m', mansion(), { z: 0.6 }),
  lay('fam', C.MICHAEL(1104, 1150, 0.9, { expr: 'smile' }) + L.person(1350, 1150, { k: 0.85, hair: 'long', hairColor: '#e0c080', expr: 'focus', outfit: { shirt: '#e8a0b0', shirtS: '#d890a0', pants: '#e8a0b0', plain: true, dress: '#e8a0b0' } }) + L.person(850, 1150, { k: 0.7, hair: 'dark', expr: 'neutral', outfit: { shirt: '#5a5a5a', shirtS: '#4a4a4a', pants: '#3a3a4a', plain: true } }) + L.person(1600, 1150, { k: 0.7, hair: 'long', hairColor: '#4a3020', expr: 'smile', outfit: { shirt: '#d84a8a', shirtS: '#c83a7a', pants: '#3a3a4a', plain: true } }), { z: 0.9 }),
  lay('lbl', label(1104, 220, 'MICHAEL DE SANTA', '(nuevo nombre)', -3, 100), { fixed: true, ...pop(0.6, 1104, 220) }), VIG(0.4)] });
S.reunion = () => ({ camera: { z0: 1.0, z1: 1.12, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('door', full('#e8e2d0') + rect(700, 150, 800, 1100, '#5a3a24') + rect(740, 190, 720, 1060, '#7a5034'), { z: 0.5 }),
  lay('m', C.MICHAEL(1500, 1220, 1.35, { expr: 'shock', skin: '#e8d8d0', skinS: '#d8c8c0' }), { z: 0.9 }),
  lay('t', T(700, 1250, 1.4, { expr: 'crazy', ra: [70, 40] }), { z: 1.0 }),
  lay('ghost', sticker(1500, 260, 'COMO VER UN FANTASMA', 50, CREAM, INK, 4), { fixed: true, ...pop(0.5, 1500, 260) }), VIG(0.55)] });
S.questions = () => ({ camera: { z0: 1.0, z1: 1.08, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('bg', warmBg(41), { z: 0.5 }),
  lay('pair', C.MICHAEL(1450, 1200, 1.25, { expr: 'smile', ra: [80, 60], la: [-80, -60] }) + T(700, 1220, 1.25, { expr: 'angry' }), { z: 1.0 }),
  lay('bub', G('translate(1450,300)', ell(0, 0, 420, 140, '#f4f1e8') + path('M-40,120 L0,200 L40,120 Z', '#f4f1e8') + text(0, -10, '"Sobreviví de milagro,', 44, INK, SERIF) + text(0, 50, 'no podía llamarte…"', 44, INK, SERIF)), { fixed: true, ...pop(0.1, 1450, 300) }),
  lay('sus', text(700, 400, '¿¿¿…???', 100, YEL, ANTON), { fixed: true, ...fadeIn(0.55) }), VIG(0.55)] });
S.franklin = () => ({ camera: { z0: 1.0, z1: 1.08, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('bg', lsSkyline(true), { z: 0.5 }),
  lay('crew', C.FRANKLIN(700, 1200, 1.2) + C.LESTER(1500, 1200, 1.05, { expr: 'smile' }), { z: 1.0 }),
  lay('l1', label(700, 280, 'FRANKLIN', '(el nuevo)', -4, 110), { fixed: true, ...pop(0.1, 700, 280) }),
  lay('l2', label(1500, 280, 'LESTER', '(el cerebro)', 4, 110), { fixed: true, ...pop(0.55, 1500, 280) }), VIG(0.45)] });
S.heists = () => ({ camera: { z0: 1.0, z1: 1.08, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('bg', bg('#4a4a50', '#9a9080') + G('translate(1500,820)', rect(-400, -420, 800, 420, '#b8a890') + text(0, -330, 'PALETO BAY BANK', 50, '#3a3028', SERIF)) + rect(0, 820, W, 500, '#5a5a60') + smoke(600, 500, 2, '#8a8a8a'), { z: 0.6 }),
  lay('trev', T(800, 1240, 1.3, { expr: 'crazy', shirt: '#5a6a4a', shirtS: '#4a5a3a', clean: true, ra: [90, 0], la: [-80, -60] }) + G('translate(950,820) rotate(-5)', rect(0, -16, 240, 32, '#2a2a2e') + rect(40, 16, 30, 60, '#2a2a2e')), { z: 1.0, bob: [4, 0, 0.12, 0] }),
  lay('flash', gunFlashes(6, 1180, 1260, 780, 860, 7), { z: 1.0, pulse: [0.15, 0, 1] }),
  lay('st', stamp(1600, 260, 'PRIMERA LÍNEA', 6, YEL, 80), { fixed: true, ...pop(0.6, 1600, 260, 1.8) }), VIG(0.5)] });
S.plane_stunts = () => ({ camera: { z0: 1.0, z1: 1.08, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('sky', skyBlue() + path('M0,1000 C700,960 1500,1020 2208,980 L2208,1242 L0,1242 Z', '#c99a6a'), { z: 0.4 }),
  lay('plane', plane(0, 0, 1.0, '#e8c040') + G('translate(150,-30) scale(0.18)', C.trevorHead({ expr: 'crazy' })), { z: 1.0, move: [-200, 800, 2400, 300], rot: [0, 0, -15, 10], ease: 'lin' }),
  lay('heli', G('translate(1700,300)', ell(0, 0, 120, 60, '#2a2a2e') + rect(80, -18, 200, 24, '#2a2a2e') + rect(-260, -88, 520, 10, '#2a2a2e')), { z: 0.7, bob: [0, 14, 1.4, 2, 1700, 300] }),
  lay('dream', stamp(800, 300, 'SUEÑO CUMPLIDO', -6, '#2e8b3e', 80), { fixed: true, ...pop(0.6, 800, 300, 1.8) }), VIG(0.35)] });
S.patricia = () => ({ camera: { z0: 1.0, z1: 1.1, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('bg', rbg('#8a5a6a', '#2a1218') + glow(1104, 600, 700, 400, '#f6a0b0', 0.25), { z: 0.5 }),
  lay('pair', T(800, 1230, 1.3, { expr: 'smile', clean: true }) + C.PATRICIA(1400, 1200, 1.2), { z: 1.0 }),
  lay('h', [...Array(5)].map((_, i) => G(`translate(${900 + i * 100},${350 + (i % 2) * 60}) scale(${0.6 + (i % 3) * 0.2})`, path('M0,30 C-60,-20 -40,-80 0,-50 C40,-80 60,-20 0,30 Z', '#e5533d'))).join(''), { z: 1.1, move: [0, 60, 0, -60], ...fadeIn(0.3) }),
  lay('l', label(1400, 220, 'PATRICIA', '(mujer de un capo)', 4, 100), { fixed: true, ...pop(0.1, 1400, 220) }), VIG(0.55)] });

// ===== the truth =====
S.ch_truth = () => ageCard('LA VERDAD', 'Capítulo 7: la traición', C.trevor(1560, 1180, { k: 1.0, expr: 'sad' }));
S.back_ludendorff = () => ({ camera: { z0: 1.0, z1: 1.1, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('town', snowTown(false) + [0, 1, 2, 3, 4].map(i => G(`translate(${300 + i * 380},1000) scale(0.6)`, path('M-100,0 L-100,-180 C-100,-260 100,-260 100,-180 L100,0 Z', '#8a8a90'))).join(''), { z: 0.6 }),
  lay('trev', T(1104, 1230, 1.1, { expr: 'sad', back: true, shirt: '#5a4a3a', shirtS: '#4a3a2a', clean: true }), { z: 1.0, move: [-200, 0, 100, 0] }),
  lay('fall', snowfall(13), { z: 1.2, move: [60, -150, -40, 150], ease: 'lin' }), VIG(0.5)] });
S.grave = () => ({ camera: { z0: 1.0, z1: 1.15, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('bg', snowTown(false) + full('#0a1424" opacity="0.4'), { z: 0.5 }),
  lay('stone', gravestone(1104, 820, 1.6, 'M. TOWNLEY'), { z: 0.9 }),
  lay('coffin', G('translate(1104,1080)', path('M-300,-60 L300,-60 L340,0 L300,100 L-300,100 L-340,0 Z', '#5a3a24') + path('M-280,-50 L280,-50 L310,0 L280,90 L-280,90 L-310,0 Z', '#3a2414')), { z: 1.0, move: [0, 250, 0, 0], moveT: [0.15, 0.4], ease: 'out' }),
  lay('brad', stamp(1104, 1060, 'DENTRO: BRAD', -6, YEL, 80), { fixed: true, ...pop(0.6, 1104, 1060, 1.8) }), VIG(0.6)] });
S.betrayal_reveal = () => ({ camera: { z0: 1.0, z1: 1.08, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('bg', warmBg(47), { z: 0.5 }),
  lay('file', parchment(1104, 620, 1300, 900, -2) + G('rotate(-2 1104 620)', text(1104, 280, 'ACUERDO CON LOS FEDERALES', 60, INK, SERIF) + `<text x="560" y="420" font-size="46" fill="${INK}" font-family="Liberation Serif" font-style="italic">Michael: muerte fingida + vida nueva</text>` + `<text x="560" y="520" font-size="46" fill="${INK}" font-family="Liberation Serif" font-style="italic">Brad: sacrificado</text>` + `<text x="560" y="620" font-size="46" fill="${INK}" font-family="Liberation Serif" font-style="italic">Trevor: fuera del trato</text>`), { z: 1.0, ...pop(0.02, 1104, 620, 0.8) }),
  lay('st', stamp(1300, 880, 'TRAICIÓN', -10, RED, 130), { fixed: true, ...pop(0.7, 1300, 880, 1.8) }), VIG(0.55)] });
S.todo2 = () => todo('LISTA DE LA VIDA', [{ icon: IC.star, txt: 'Familia' }, { icon: IC.sword, txt: 'Amigo' }, { icon: IC.hat, txt: 'Confianza' }], { appear: [0.02, 0.04, 0.06], strikes: [[0, 0.25], [1, 0.5], [2, 0.75]] });
S.confront = () => ({ camera: { z0: 1.0, z1: 1.08, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('bg', snowTown(true), { z: 0.5 }),
  lay('pair', T(750, 1230, 1.3, { expr: 'angry', shirt: '#5a4a3a', shirtS: '#4a3a2a', clean: true, ra: [100, -10], la: [-100, 10] }) + C.MICHAEL(1450, 1220, 1.3, { expr: 'shock', ra: [100, 20], la: [-100, -20] }), { z: 1.0, bob: [10, 0, 0.25, 2, 1104, 900] }),
  lay('fx', text(1104, 400, '¡¡MENTIROSO!!', 120, RED, ANTON + ' stroke="#1a0f0a" stroke-width="10" paint-order="stroke"'), { fixed: true, ...pop(0.2, 1104, 400, 0.4) }),
  lay('fall', snowfall(15), { z: 1.2, move: [60, -150, -40, 150], ease: 'lin' }), VIG(0.55)] });
S.split = () => ({ camera: { z0: 1.0, z1: 1.08, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('bg', snowTown(true), { z: 0.5 }),
  lay('trev', T(1104, 1230, 1.1, { expr: 'angry', back: true, shirt: '#5a4a3a', shirtS: '#4a3a2a', clean: true }), { z: 1.0, move: [0, 0, 700, -80], scale: [1104, 1230, 1, 0.6, 0, 1] }),
  lay('st', stamp(1104, 300, 'NUNCA TE PERDONARÉ', -6, RED, 80), { fixed: true, ...pop(0.4, 1104, 300, 1.8) }), VIG(0.6)] });
S.still_loyal = () => ({ camera: { z0: 1.0, z1: 1.1, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('bg', rbg('#4a4a5a', '#141420'), { z: 0.5 }),
  lay('lester', C.LESTER(1500, 1200, 1.1, { expr: 'smile', ra: [80, 60] }) + G('translate(1700,700)', rect(-140, -100, 280, 200, '#f4f1e8') + text(0, -20, 'EL GOLPE', 40, INK, ANTON) + text(0, 40, 'DEFINITIVO', 40, RED, ANTON)), { z: 0.9 }),
  lay('trev', T(650, 1230, 1.25, { expr: 'neutral', la: [-30, -110], ra: [30, 110] }), { z: 1.0 }),
  lay('ok', sticker(650, 330, '…VALE.', 80, YEL, INK), { fixed: true, ...pop(0.7, 650, 330) }), VIG(0.55)] });
S.big_score = () => ({ camera: { z0: 1.0, z1: 1.1, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('bg', lsSkyline(false) + G('translate(1104,820)', rect(-500, -520, 1000, 520, '#c8c0a8') + [...Array(6)].map((_, i) => rect(-440 + i * 170, -440, 60, 440, '#e0d8c0')).join('') + path('M-540,-520 L0,-700 L540,-520 Z', '#b0a890') + text(0, -560, 'DEPÓSITO FEDERAL', 44, '#3a3028', SERIF)), { z: 0.6 }),
  lay('crew', C.MICHAEL_HEIST(600, 1200, 1.0) + C.FRANKLIN(900, 1200, 1.0) + T(1300, 1220, 1.0, { expr: 'crazy', ...BLACKT }) + C.LESTER(1650, 1200, 0.9), { z: 1.0 }),
  lay('l', sticker(1104, 160, 'TONELADAS DE ORO', 70, YEL, INK), { fixed: true, ...pop(0.6, 1104, 160) }), VIG(0.45)] });
S.gold = () => ({ camera: { z0: 1.0, z1: 1.1, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('bg', rbg('#5a4a20', '#140e04') + glow(1104, 700, 800, 400, '#f2cb5a', 0.35), { z: 0.5 }),
  lay('gold', goldPile(1104, 1150, 1.6), { z: 0.9 }),
  lay('trev', T(1104, 1000, 0.9, { expr: 'crazy', la: [-170, 0], ra: [170, 0] }), { z: 0.95 }),
  lay('st', stamp(1104, 220, 'RICOS', -6, '#2e8b3e', 140), { fixed: true, ...pop(0.5, 1104, 220, 1.8) }), VIG(0.55)] });
S.choice = () => ({ camera: { z0: 1.0, z1: 1.1, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('bg', rbg('#3a2a2a', '#0a0505'), { z: 0.5 }),
  lay('f', C.FRANKLIN(1104, 1220, 1.3, { expr: 'shock', la: [-150, -30], ra: [150, 30] }), { z: 1.0 }),
  lay('opts', G('translate(450,500)', rect(-260, -260, 520, 520, '#f4f1e8', 'rx="30"') + G('translate(0,60) scale(1.5)', C.trevorHead({ expr: 'angry' })) + text(0, -190, 'A', 80, RED, ANTON)) + G('translate(1760,500)', rect(-260, -260, 520, 520, '#f4f1e8', 'rx="30"') + text(0, -190, 'B', 80, RED, ANTON) + L.person(0, 280, { k: 0.45, hair: 'dark', hairColor: '#3e3832', expr: 'focus', headK: 1.4, outfit: { shirt: '#3a3d44', shirtS: '#2c2f35', pants: '#2c2f35', suit: true, tie: '#e8e8e8' } })), { fixed: true, ...pop(0.4, 1104, 500, 0.7) }), VIG(0.6)] });
S.endings = () => ({ camera: { z0: 1.0, z1: 1.08, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('bg', warmBg(57), { z: 0.5 }),
  lay('cards', [['A', 'MATAR A TREVOR'], ['B', 'MATAR A MICHAEL'], ['C', 'NINGUNO']].map(([l, t], i) => G(`translate(${450 + i * 650},620)`, rect(-280, -330, 560, 660, '#e8d6ae', 'rx="30"') + text(0, -150, l, 200, i === 2 ? '#2e8b3e' : RED, ANTON) + text(0, 60, t, 54, INK, ANTON))).join(''), { z: 1.0, ...pop(0.05, 1104, 620, 0.8) }),
  lay('x', stamp(450, 620, '✕', -6, RED, 260), { z: 1.0, ...pop(0.4, 450, 620, 1.8) }),
  lay('ok', circ(1750, 620, 330, 'none', 'stroke="#2e8b3e" stroke-width="18"'), { z: 1.0, ...pop(0.85, 1750, 620, 1.4) }), VIG(0.55)] });
S.deathwish = () => ({ camera: { z0: 1.0, z1: 1.08, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('bg', bg('#3a2a2a', '#c96a3a') + rect(0, 900, W, 400, '#4a3a30') + smoke(400, 500, 2.5, '#5a4a4a') + smoke(1800, 500, 2.5, '#5a4a4a'), { z: 0.5 }),
  lay('crew', C.MICHAEL_HEIST(650, 1200, 1.2, { ra: [90, 0] }) + C.FRANKLIN(1104, 1200, 1.2, { ra: [90, 0] }) + T(1560, 1220, 1.2, { expr: 'crazy', ra: [90, 0], la: [-80, -40] }), { z: 1.0 }),
  lay('fl', gunFlashes(8, 700, 1900, 750, 820, 9), { z: 1.0, pulse: [0.15, 0, 1] }),
  lay('st', stamp(1104, 250, 'LOS TRES SOBREVIVEN', -5, '#2e8b3e', 90), { fixed: true, ...pop(0.6, 1104, 250, 1.8) }), VIG(0.5)] });
S.after = () => ({ camera: { z0: 1.0, z1: 1.08, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('bg', lsSkyline(true), { z: 0.5 }),
  lay('pair', C.MICHAEL(1450, 1200, 1.2, { expr: 'neutral' }) + T(750, 1220, 1.2, { expr: 'neutral' }), { z: 1.0 }),
  lay('meter', G('translate(1104,200)', rect(-420, -40, 840, 80, '#3a2a20', 'rx="40"') + rect(-410, -30, 410, 60, YEL, 'rx="30"') + text(0, 120, 'AMISTAD: 50 %', 54, '#fff', ANTON + ' stroke="#1a0f0a" stroke-width="6" paint-order="stroke"')), { fixed: true, ...fadeIn(0.3) }), VIG(0.45)] });
S.mom_return = () => ({ camera: { z0: 1.0, z1: 1.1, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('bg', desertBg(true) + trailerHome(1104, 1000, 0.9), { z: 0.5 }),
  lay('mom', C.MOM(1500, 1200, 1.25, { expr: 'focus', la: [-60, -100], ra: [100, 40] }), { z: 1.0 }),
  lay('trev', T(700, 1230, 1.2, { expr: 'sad' }), { z: 1.0, fade: [0.7, 0.82, 1, 0] }),
  lay('kid', TK(700, 1230, 1.05, { expr: 'sad' }), { z: 1.01, ...fadeIn(0.7, 0.12) }),
  lay('l', label(1500, 260, 'MAMÁ', '(ha vuelto)', 4, 110), { fixed: true, ...pop(0.1, 1500, 260) }), VIG(0.55)] });
S.legacy = () => ({ camera: { z0: 1.0, z1: 1.06, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('bg', warmBg(61), { z: 0.5 }),
  lay('a', TK(400, 1200, 1.0, { expr: 'sad' }), { z: 1.0, ...fadeIn(0.02) }),
  lay('b', TY(1104, 1220, 1.0, { expr: 'neutral', clean: true, shirt: '#6a7a5a', shirtS: '#5a6a4a', jeans: '#5a6a4a' }), { z: 1.0, ...fadeIn(0.15) }),
  lay('c', T(1800, 1220, 1.0, { expr: 'angry' }), { z: 1.0, ...fadeIn(0.3) }),
  lay('tags', sticker(400, 300, 'ABANDONADO', 50, CREAM, INK, -3) + sticker(1104, 300, 'RECHAZADO', 50, CREAM, INK, 2) + sticker(1800, 300, 'TRAICIONADO', 50, CREAM, INK, -2), { fixed: true, ...pop(0.4, 1104, 300, 0.7) }),
  lay('st', stamp(1104, 620, 'MONSTRUO LEAL', -6, YEL, 110), { fixed: true, ...pop(0.8, 1104, 620, 1.8) }), EMB(61), VIG(0.55)] });
S.ending = () => ({ camera: { z0: 1.0, z1: 1.08, x0: 0, y0: 0, x1: 0, y1: 0 }, layers: [
  lay('bg', warmBg(99), { z: 0.5 }),
  lay('trev', T(1550, 1240, 1.4, { expr: 'crazy', big: true, ra: [100, 50] }), { z: 1.0 }),
  lay('t', label(700, 420, '¿Y TÚ?', '¿le habrías perdonado?', -5, 160), { fixed: true, ...pop(0.3, 700, 420) }),
  lay('c', sticker(700, 800, 'TE LEO EN LOS COMENTARIOS', 50, YEL, INK), { fixed: true, ...pop(0.6, 700, 800) }), EMB(99), VIG(0.55)] });

module.exports = S;
