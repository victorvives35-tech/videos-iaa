// lib/palo.js — 2D stick people («monigotes de palo») as crisp cut-outs inside detailed 3D sets (videos 183+; user, 28 Dec 2026: «los personajes como los de Ricks Clips»).
// White round head with a thick ink outline, bean body with real clothing detail, black stick arms and legs. Redrawn as vectors every frame, only the part the camera sees,
// at screen resolution, on a plane that faces the camera. They cast a real shadow and hide / are hidden by the 3D set.
//
//   const ctx = await setup({look: 'palo'})            // detailed 3D look (PBR textures welcome), see lib/lib.js
//   const LEO = makePalo(ctx, {hair: ..., outfit: ..., ...});
//   LEO.show(t, {at: [x, y, z], s: 1.7, pose: {...}, face: {...}});   // call every frame for every visible character; LEO.hide() otherwise
//
// LOCAL UNITS (before the scale s): feet at y = 0, hip 0.78, neck 1.34, head centre 1.70 (r 0.40), ≈ 2.1 tall. x grows to the RIGHT OF THE SCREEN.
//   «L» = the limb on the LEFT of the screen, «R» = on the right.
// pose: {hip: [x, y], lean, squash, head: {x, y, rot, turn (-1..1 looks left/right), nod (-1 down .. 1 up), s}, handL, handR: [x, y], elbowL, elbowR: -1|1 (bend side), footL, footR: [x, y],
//        kneeL, kneeR: -1|1, frontL, frontR: bool (arm drawn in front of the body, default true), overHead: bool (arms drawn in front of the head), rot (whole body, about the hip), flip}
// face: {eyes: 'dot'|'wide'|'half'|'happy'|'closed'|'flat'|'squint'|'angry'|'heart'|'star', eyeL / eyeR (override one eye), eyeS, look: [x, y] (-1..1), brow: y offset, browA: angle (+ = angry), browL / browR,
//        mouth: 'smile'|'line'|'open'|'o'|'grin'|'wavy'|'frown'|'smirk'|'tiny'|'teeth', open: 0..1, mouthS, blush, sweat, tears, gloom, steam, glasses: 'sun'|'round'|null}
//   since #184: o.shoe(g, dir, sd) draws a shoe at the ankle (pose rollL / rollR tilt it), o.cuff(g, sd) something on the wrist (x along the forearm), o.halo = colour of a thin rim around the arms (dark clothes),
//        pose.bodyW / bodyT change the body width while it plays, pose.midL / midR = explicit elbow and legL / legR = explicit knee (no IK: hands and feet are used as given), face.under(g, {fx, fy}) paints on the skin under the eyes and mouth
//   since #183: eyes: 'lids' = big eye with a continuous upper lid (lid / lidL / lidR: 0 open .. 1 shut, low: lower lid 0..1) for slow looks, twitches and suspicion; pup: pupil size (1 = normal) for the big eyes;
//        cheeks: 0..1 or [L, R] (stuffed cheeks), mouth 'stuffed' and 'creepy' (open = width of the smile), glassesR: tilt of the glasses, glassesX; pose.hair: other hair for this frame (wet, blown); pose.holdL / holdR(g, angle): draw at the hand, e.g. HANDS.thumb({s: 1, halo: 10}) (halo: white edge in px, for hands over something dark)
//   since #187: face.skin / face.shade = colour of the whole head for this frame (blushing, holding the breath); A.paint(g, pose, face, t) draws the person into any 2D canvas
//   since #186: sleeve.deco / trouser.deco(g, a, mid, b, q) paints a pattern on the cloth tube (a = shoulder / hip, b = hand / foot)
//   since #185: pose.sleeve / pose.trouser = {c: colour, to: 0..2 (1 = elbow / knee, 2 = hand / foot), w: width, rim: colour of a thin light edge}: a cloth tube with an ink outline over the stick limbs (robes, jumpsuits)
import {THREE, clamp, lerp} from '/lib/lib.js';

export const INK = '#1d151f';
const TAU = Math.PI * 2;

// ---------------------------------------------------------------- small 2D helpers (all in local units, y up)
const seg2 = (a, b, L1, L2, side) => { // elbow / knee position (two-bone IK, softened: never fully straight)
  let dx = b[0] - a[0], dy = b[1] - a[1]; const d0 = Math.hypot(dx, dy) || 1e-6, d = Math.min(d0, (L1 + L2) * 0.995), ux = dx / d0, uy = dy / d0;
  const c = clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1), h = L1 * Math.sqrt(1 - c * c);
  const end = [a[0] + ux * d, a[1] + uy * d]; return {mid: [a[0] + ux * L1 * c - uy * h * side, a[1] + uy * L1 * c + ux * h * side], end}; };
const rrect = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
export const tint = (hex, k) => { const c = new THREE.Color(hex); if (k > 0) c.lerp(new THREE.Color('#ffffff'), k); else c.lerp(new THREE.Color('#1a0f26'), -k); return '#' + c.getHexString(); };

// ---------------------------------------------------------------- outfits: draw(g, B) inside the clipped body. B = {w: half width bottom, wt: half width top, y0: bottom, y1: top}
const knit = (g, B, c) => { g.strokeStyle = c; g.lineWidth = 0.006; for (let y = B.y0 + 0.02; y < B.y1; y += 0.034) { g.beginPath(); for (let x = -0.4; x <= 0.4; x += 0.02) g.lineTo(x, y + ((Math.round(x / 0.02) & 1) ? 0.007 : -0.007)); g.stroke(); } };
const seam = (g, pts, c = 'rgba(20,10,25,.55)', lw = 0.009, dash = null) => { g.strokeStyle = c; g.lineWidth = lw; g.setLineDash(dash || []); g.beginPath(); pts.forEach(p => g.lineTo(...p)); g.stroke(); g.setLineDash([]); };
export const OUTFITS = {
  // striped sweatshirt + trousers
  stripes: ({top = '#19a7a0', stripe = '#f6efe0', pants = '#2c3b6e', n = 3} = {}) => (g, B) => { g.fillStyle = top; g.fillRect(-1, B.y0, 2, 2); for (let i = 0; i < n; i++) { g.fillStyle = stripe; g.fillRect(-1, B.y0 + 0.26 + i * 0.105, 2, 0.048); } knit(g, B, 'rgba(0,0,0,.10)');
    g.fillStyle = tint(top, -0.22); g.fillRect(-1, B.y0 + 0.165, 2, 0.045); for (let x = -0.4; x < 0.4; x += 0.028) seam(g, [[x, B.y0 + 0.167], [x, B.y0 + 0.208]], 'rgba(0,0,0,.22)', 0.007);
    g.fillStyle = tint(top, -0.25); g.beginPath(); g.ellipse(0, B.y1 - 0.005, 0.15, 0.05, 0, 0, TAU); g.fill(); jeans(g, B, pants, 0.165); },
  // knitted jumper with daisies + skirt
  daisy: ({top = '#f2b233', pants = '#7b2f52', petal = '#ffffff', core = '#f0792b'} = {}) => (g, B) => { g.fillStyle = top; g.fillRect(-1, B.y0, 2, 2); knit(g, B, 'rgba(90,40,0,.20)');
    [[-0.15, 0.50], [0.13, 0.43], [-0.03, 0.31], [0.21, 0.27], [-0.22, 0.28]].forEach(([x, y], i) => { g.save(); g.translate(x, B.y0 + y); g.rotate(i * 0.7); for (let k = 0; k < 6; k++) { g.rotate(TAU / 6); g.fillStyle = petal; g.beginPath(); g.ellipse(0, 0.032, 0.0155, 0.024, 0, 0, TAU); g.fill(); g.strokeStyle = 'rgba(60,20,10,.45)'; g.lineWidth = 0.004; g.stroke(); } g.fillStyle = core; g.beginPath(); g.arc(0, 0, 0.018, 0, TAU); g.fill(); g.restore(); });
    g.fillStyle = tint(top, -0.2); g.beginPath(); g.ellipse(0, B.y1 - 0.005, 0.17, 0.06, 0, 0, TAU); g.fill();
    g.fillStyle = pants; g.fillRect(-1, B.y0 - 0.1, 2, 0.29); g.fillStyle = tint(pants, -0.3); g.fillRect(-1, B.y0 + 0.165, 2, 0.028); for (let x = -0.33; x < 0.34; x += 0.085) seam(g, [[x * 0.92, B.y0 + 0.165], [x, B.y0 - 0.1]], 'rgba(15,0,15,.4)', 0.01); },
  // buttoned shirt / blouse + trousers
  shirt: ({top = '#e9f1ff', pants = '#39424e', button = '#2a2233', tie = null} = {}) => (g, B) => { g.fillStyle = top; g.fillRect(-1, B.y0, 2, 2); seam(g, [[0, B.y0], [0, B.y1]], 'rgba(20,20,60,.4)'); for (let y = B.y0 + 0.24; y < B.y1 - 0.08; y += 0.095) { g.fillStyle = button; g.beginPath(); g.arc(0.022, y, 0.012, 0, TAU); g.fill(); }
    rrect(g, 0.075, B.y0 + 0.33, 0.12, 0.12, 0.015); g.strokeStyle = 'rgba(20,20,60,.4)'; g.lineWidth = 0.008; g.stroke(); g.fillStyle = tint(top, 0.35); [-1, 1].forEach(s => { g.beginPath(); g.moveTo(0, B.y1 - 0.07); g.lineTo(s * 0.17, B.y1 - 0.1); g.lineTo(s * 0.15, B.y1 + 0.05); g.lineTo(0, B.y1 + 0.03); g.closePath(); g.fill(); g.strokeStyle = 'rgba(20,20,60,.6)'; g.stroke(); });
    if (tie) { g.fillStyle = tie; g.beginPath(); g.moveTo(-0.03, B.y1 - 0.05); g.lineTo(0.03, B.y1 - 0.05); g.lineTo(0.05, B.y0 + 0.26); g.lineTo(0, B.y0 + 0.2); g.lineTo(-0.05, B.y0 + 0.26); g.closePath(); g.fill(); g.strokeStyle = INK; g.lineWidth = 0.01; g.stroke(); } jeans(g, B, pants, 0.165); },
  // plain colour (base for custom clothes: pass draw)
  plain: ({top = '#e2574c', pants = '#2a3550', draw = null} = {}) => (g, B) => { g.fillStyle = top; g.fillRect(-1, B.y0, 2, 2); if (draw) draw(g, B); if (pants) jeans(g, B, pants, 0.165); },
};
function jeans(g, B, c, h) { g.fillStyle = c; g.fillRect(-1, B.y0 - 0.1, 2, 0.1 + h); g.fillStyle = tint(c, -0.35); g.fillRect(-1, B.y0 + h - 0.03, 2, 0.03); [-0.2, -0.07, 0.07, 0.2].forEach(x => { g.fillStyle = tint(c, 0.12); g.fillRect(x - 0.012, B.y0 + h - 0.036, 0.024, 0.042); });
  g.fillStyle = '#d9a441'; g.beginPath(); g.arc(0, B.y0 + h - 0.05, 0.012, 0, TAU); g.fill(); const st = 'rgba(255,205,130,.75)'; seam(g, [[0, B.y0 + h - 0.06], [0, B.y0]], st, 0.006, [0.014, 0.01]);
  [-1, 1].forEach(s => { g.strokeStyle = st; g.lineWidth = 0.006; g.setLineDash([0.014, 0.01]); g.beginPath(); g.moveTo(s * 0.1, B.y0 + h - 0.035); g.quadraticCurveTo(s * 0.13, B.y0 + h - 0.1, s * 0.3, B.y0 + h - 0.11); g.stroke(); g.setLineDash([]); }); }

// ---------------------------------------------------------------- hair. back(g): behind head and body; front(g): over the head. Head centre = (0, 0), r = 0.40
const lock = (g, path, col, lw) => { g.beginPath(); path(g); g.closePath(); g.fillStyle = col; g.fill(); g.strokeStyle = INK; g.lineWidth = lw; g.lineJoin = 'round'; g.stroke(); };
const strands = (g, list, c, lw = 0.011) => { g.strokeStyle = c; g.lineWidth = lw; g.lineCap = 'round'; list.forEach(([a, b, c2]) => { g.beginPath(); g.moveTo(...a); g.quadraticCurveTo(...b, ...c2); g.stroke(); }); };
export const HAIRS = {
  // messy quiff
  quiff: (c = '#d9682a') => ({front: (g, lw) => { lock(g, g => { g.moveTo(-0.405, 0.0); g.bezierCurveTo(-0.47, 0.22, -0.42, 0.36, -0.30, 0.43); g.lineTo(-0.34, 0.52); g.lineTo(-0.19, 0.50); g.lineTo(-0.15, 0.62); g.lineTo(-0.02, 0.53); g.lineTo(0.08, 0.66); g.lineTo(0.15, 0.53); g.lineTo(0.30, 0.57); g.lineTo(0.30, 0.44); g.bezierCurveTo(0.42, 0.36, 0.46, 0.2, 0.405, 0.0);
      g.bezierCurveTo(0.37, 0.05, 0.36, 0.12, 0.345, 0.17); g.lineTo(0.24, 0.13); g.lineTo(0.20, 0.23); g.lineTo(0.08, 0.15); g.lineTo(0.02, 0.25); g.lineTo(-0.10, 0.16); g.lineTo(-0.15, 0.26); g.lineTo(-0.25, 0.15); g.lineTo(-0.335, 0.2); g.bezierCurveTo(-0.355, 0.12, -0.37, 0.05, -0.405, 0.0); }, c, lw);
      strands(g, [[[-0.22, 0.42], [-0.12, 0.40], [-0.08, 0.28]], [[0.0, 0.46], [0.04, 0.38], [0.08, 0.27]], [[0.2, 0.45], [0.24, 0.36], [0.24, 0.26]], [[-0.34, 0.33], [-0.36, 0.25], [-0.33, 0.22]]], tint(c, -0.45)); strands(g, [[[-0.12, 0.47], [-0.02, 0.44], [0.0, 0.36]], [[0.1, 0.5], [0.16, 0.42], [0.17, 0.33]]], tint(c, 0.28), 0.014); }}),
  // long straight hair with fringe
  long: (c = '#3a2130', clip = '#ff5d8f') => ({back: (g, lw) => { lock(g, g => { g.moveTo(-0.43, 0.1); g.bezierCurveTo(-0.55, -0.2, -0.50, -0.55, -0.46, -0.78); g.lineTo(-0.36, -0.70); g.lineTo(-0.28, -0.82); g.lineTo(-0.16, -0.72); g.lineTo(0.16, -0.72); g.lineTo(0.28, -0.82); g.lineTo(0.36, -0.70); g.lineTo(0.46, -0.78); g.bezierCurveTo(0.50, -0.55, 0.55, -0.2, 0.43, 0.1); }, tint(c, -0.2), lw); },
    front: (g, lw) => { lock(g, g => { g.moveTo(-0.40, -0.16); g.bezierCurveTo(-0.50, 0.08, -0.47, 0.50, 0.0, 0.505); g.bezierCurveTo(0.47, 0.50, 0.50, 0.08, 0.40, -0.16); g.bezierCurveTo(0.385, -0.02, 0.37, 0.05, 0.325, 0.13); g.bezierCurveTo(0.2, 0.19, 0.12, 0.2, 0.02, 0.17); g.lineTo(-0.03, 0.2); g.bezierCurveTo(-0.14, 0.2, -0.24, 0.17, -0.325, 0.13); g.bezierCurveTo(-0.37, 0.05, -0.385, -0.02, -0.40, -0.16); }, c, lw);
      strands(g, [[[-0.2, 0.42], [-0.26, 0.32], [-0.25, 0.2]], [[-0.05, 0.46], [-0.1, 0.34], [-0.1, 0.23]], [[0.1, 0.46], [0.12, 0.34], [0.1, 0.23]], [[0.24, 0.42], [0.28, 0.32], [0.25, 0.2]]], tint(c, -0.5)); strands(g, [[[-0.32, 0.30], [-0.22, 0.42], [-0.06, 0.43]], [[0.34, 0.28], [0.36, 0.2], [0.37, 0.1]]], tint(c, 0.22), 0.018);
      if (clip) { g.save(); g.translate(0.27, 0.27); g.rotate(-0.5); [-1, 1].forEach(s => { g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(s * 0.03, 0.07, s * 0.12, 0.07, s * 0.11, 0); g.bezierCurveTo(s * 0.12, -0.07, s * 0.03, -0.07, 0, 0); g.fillStyle = clip; g.fill(); g.strokeStyle = INK; g.lineWidth = lw * 0.55; g.stroke(); }); g.beginPath(); g.arc(0, 0, 0.026, 0, TAU); g.fillStyle = tint(clip, 0.45); g.fill(); g.stroke(); g.restore(); } }}),
  // short tidy hair with side parting
  short: (c = '#4a2f22') => ({front: (g, lw) => { lock(g, g => { g.moveTo(-0.40, -0.02); g.bezierCurveTo(-0.47, 0.25, -0.33, 0.5, 0.0, 0.49); g.bezierCurveTo(0.35, 0.5, 0.47, 0.25, 0.40, -0.02); g.bezierCurveTo(0.38, 0.06, 0.37, 0.1, 0.35, 0.16); g.bezierCurveTo(0.2, 0.17, -0.02, 0.2, -0.13, 0.33); g.bezierCurveTo(-0.2, 0.24, -0.28, 0.2, -0.35, 0.16); g.bezierCurveTo(-0.37, 0.1, -0.38, 0.06, -0.40, -0.02); }, c, lw);
      strands(g, [[[-0.12, 0.35], [0.05, 0.38], [0.24, 0.24]], [[-0.02, 0.42], [0.18, 0.42], [0.32, 0.25]], [[-0.17, 0.35], [-0.26, 0.34], [-0.33, 0.23]]], tint(c, -0.45)); strands(g, [[[0.02, 0.45], [0.2, 0.44], [0.3, 0.34]]], tint(c, 0.25), 0.016); }}),
  // curly mop
  curls: (c = '#5b3a29') => ({front: (g, lw) => { const pts = []; for (let i = 0; i <= 11; i++) { const a = Math.PI * (1.06 - i * 1.12 / 11); pts.push([Math.cos(a) * 0.40, 0.10 + Math.sin(a) * 0.36]); } const inner = [[0.25, 0.17], [0.09, 0.2], [-0.09, 0.2], [-0.25, 0.17]]; g.fillStyle = INK; [...pts, ...inner].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 0.115 + lw / 2, 0, TAU); g.fill(); }); g.fillStyle = c; [...pts, ...inner].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 0.115 - lw / 2, 0, TAU); g.fill(); }); g.beginPath(); g.ellipse(0, 0.3, 0.33, 0.13, 0, 0, TAU); g.fill();
      g.strokeStyle = tint(c, -0.45); g.lineWidth = 0.011; [...pts, ...inner].forEach(([x, y], i) => { g.beginPath(); g.arc(x, y, 0.055, i, i + 3.6); g.stroke(); }); }}),
  // granny bun
  bun: (c = '#d9d5e4') => ({front: (g, lw) => { g.beginPath(); g.arc(0, 0.56, 0.17, 0, TAU); g.fillStyle = c; g.fill(); g.strokeStyle = INK; g.lineWidth = lw; g.stroke(); strands(g, [[[-0.1, 0.6], [0, 0.68], [0.1, 0.58]], [[-0.08, 0.52], [0.02, 0.6], [0.1, 0.5]]], tint(c, -0.4)); HAIRS.short(c).front(g, lw); }}),
  none: () => ({}),
};

// ---------------------------------------------------------------- face
function eye(g, x, y, s, type, look, lash, ex = {}) { const pk = ex.pup ?? 1;
  g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = g.strokeStyle = INK; g.lineCap = 'round'; g.lineJoin = 'round'; const lx = look[0], ly = look[1];
  if (type === 'dot') { g.beginPath(); g.ellipse(lx * 0.03, ly * 0.025, 0.040, 0.060, 0, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(lx * 0.03 + 0.013, ly * 0.025 + 0.024, 0.014, 0, TAU); g.fill(); }
  else if (type === 'wide' || type === 'angry' || type === 'half') { const R = type === 'wide' ? 0.088 : 0.078; g.beginPath(); g.ellipse(0, 0, R * 0.95, R, 0, 0, TAU); g.fillStyle = '#fff'; g.fill(); g.save(); g.clip(); g.fillStyle = INK; const pr = (type === 'wide' ? 0.030 : 0.040) * pk; g.beginPath(); g.arc(lx * 0.042, ly * 0.045 - (type === 'half' ? 0.012 : 0), pr, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(lx * 0.042 + pr * 0.35, ly * 0.045 + pr * 0.2, pr * 0.32, 0, TAU); g.fill();
      if (type === 'half') { g.fillStyle = '#f3eef7'; g.fillRect(-0.12, 0.012, 0.24, 0.12); } g.restore(); g.lineWidth = 0.019; g.beginPath(); if (type === 'half') { g.ellipse(0, 0, R * 0.95, R, 0, Math.PI - 0.15, TAU + 0.15); g.moveTo(-R - 0.018, 0.012); g.lineTo(R + 0.018, 0.012); } else g.ellipse(0, 0, R * 0.95, R, 0, 0, TAU); g.stroke(); }
  else if (type === 'lids') { const R = 0.084, lid = clamp(ex.lid ?? 0), low = clamp(ex.low ?? 0), yl = lerp(R, -R * 0.72, lid), yb = lerp(-R, R * 0.35, low); g.beginPath(); g.ellipse(0, 0, R * 0.96, R, 0, 0, TAU); g.fillStyle = '#fff'; g.fill(); g.save(); g.clip(); g.fillStyle = INK; const pr = 0.037 * pk, py = Math.min(ly * 0.045, yl - pr * 0.55), px = lx * 0.044; g.beginPath(); g.arc(px, py, pr, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(px + pr * 0.35, py + pr * 0.25, pr * 0.32, 0, TAU); g.fill();
      const bow = 0.016 * (1 - lid), arc = (yy, d, top) => { g.beginPath(); g.moveTo(-0.13, yy); g.quadraticCurveTo(0, yy + d * 2, 0.13, yy); g.lineTo(0.13, top); g.lineTo(-0.13, top); g.closePath(); }; if (lid > 0.02) { g.fillStyle = ex.lidC || '#e6dcf1'; arc(yl, bow, 0.13); g.fill(); g.lineWidth = 0.022; g.beginPath(); g.moveTo(-0.13, yl); g.quadraticCurveTo(0, yl + bow * 2, 0.13, yl); g.stroke(); } if (low > 0.02) { g.fillStyle = ex.lidC || '#e6dcf1'; arc(yb, 0.012, -0.13); g.fill(); g.lineWidth = 0.016; g.beginPath(); g.moveTo(-0.13, yb); g.quadraticCurveTo(0, yb + 0.024, 0.13, yb); g.stroke(); }
      g.restore(); g.lineWidth = 0.019; g.beginPath(); g.ellipse(0, 0, R * 0.96, R, 0, 0, TAU); g.stroke(); }
  else { g.lineWidth = 0.027; g.beginPath(); if (type === 'happy') { g.moveTo(-0.062, -0.018); g.quadraticCurveTo(0, 0.085, 0.062, -0.018); } else if (type === 'closed') { g.moveTo(-0.06, 0.012); g.quadraticCurveTo(0, -0.05, 0.06, 0.012); } else if (type === 'flat') { g.moveTo(-0.055, 0); g.lineTo(0.055, 0); }
    else if (type === 'squint') { const d = x < 0 ? 1 : -1; g.moveTo(-0.045 * d, 0.05); g.lineTo(0.045 * d, 0); g.lineTo(-0.045 * d, -0.05); } g.stroke();
    if (type === 'heart') { g.fillStyle = '#ff2f63'; g.beginPath(); g.moveTo(0, -0.075); g.bezierCurveTo(-0.13, 0.01, -0.07, 0.1, 0, 0.04); g.bezierCurveTo(0.07, 0.1, 0.13, 0.01, 0, -0.075); g.fill(); g.lineWidth = 0.014; g.stroke(); }
    if (type === 'star') { g.fillStyle = '#ffce2e'; g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * TAU / 10 + Math.PI / 2, r = i & 1 ? 0.036 : 0.085; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill(); g.lineWidth = 0.013; g.stroke(); } }
  if (lash && !['heart', 'star', 'squint'].includes(type)) { const d = x < 0 ? -1 : 1, up = type === 'lids' ? lerp(0.05, -0.03, clamp(ex.lid ?? 0)) : type === 'half' || type === 'flat' ? 0.012 : type === 'closed' ? 0.0 : 0.045; g.lineWidth = 0.014; g.beginPath(); g.moveTo(d * 0.048, up); g.lineTo(d * 0.105, up + 0.03); g.moveTo(d * 0.062, up - 0.02); g.lineTo(d * 0.118, up - 0.012); g.stroke(); }
  g.restore();
}
function mouth(g, x, y, s, type, open) {
  g.save(); g.translate(x, y); g.scale(s, s); g.strokeStyle = INK; g.lineCap = 'round'; g.lineJoin = 'round'; g.lineWidth = 0.022; const cavity = (path, tongue = true, teeth = false) => { g.beginPath(); path(); g.closePath(); g.fillStyle = '#5a1226'; g.fill(); g.save(); g.clip(); if (tongue) { g.fillStyle = '#ff6f7f'; g.beginPath(); g.ellipse(0.005, -0.095 * Math.max(0.5, open * 1.25), 0.075, 0.055, 0, 0, TAU); g.fill(); } if (teeth) { g.fillStyle = '#fff'; g.fillRect(-0.2, -0.002, 0.4, 0.034); } g.restore(); g.beginPath(); path(); g.closePath(); g.stroke(); };
  const o = clamp(open);
  if (type === 'open' && o < 0.08) type = 'line';
  if (type === 'smile') { g.beginPath(); g.moveTo(-0.075, 0.02); g.quadraticCurveTo(0, -0.065, 0.075, 0.02); g.stroke(); }
  else if (type === 'creepy') { const w = lerp(0.05, 0.165, o), d = 0.105 * o; g.beginPath(); g.moveTo(-w, 0.05 * o); g.quadraticCurveTo(0, -d, w, 0.05 * o); g.stroke(); g.lineWidth = 0.016; [-1, 1].forEach(q => { g.beginPath(); g.moveTo(q * (w - 0.014), 0.05 * o + 0.02); g.quadraticCurveTo(q * (w + 0.02), 0.05 * o + 0.004, q * (w + 0.012), 0.05 * o - 0.022); g.stroke(); }); }
  else if (type === 'smirk') { g.beginPath(); g.moveTo(-0.055, -0.012); g.quadraticCurveTo(0.03, -0.035, 0.08, 0.03); g.stroke(); }
  else if (type === 'frown') { g.beginPath(); g.moveTo(-0.07, -0.03); g.quadraticCurveTo(0, 0.045, 0.07, -0.03); g.stroke(); }
  else if (type === 'line') { g.beginPath(); g.moveTo(-0.05, 0); g.lineTo(0.05, 0); g.stroke(); }
  else if (type === 'tiny') { g.beginPath(); g.moveTo(-0.022, 0); g.lineTo(0.022, 0.003); g.stroke(); }
  else if (type === 'wavy') { g.beginPath(); for (let i = 0; i <= 24; i++) g.lineTo(-0.085 + i * 0.17 / 24, Math.sin(i / 24 * TAU * 2) * 0.016); g.stroke(); }
  else if (type === 'stuffed') { g.beginPath(); g.moveTo(-0.05, 0.012); g.quadraticCurveTo(-0.02, -0.012, 0, 0.006); g.quadraticCurveTo(0.02, -0.012, 0.05, 0.012); g.stroke(); g.lineWidth = 0.014; [-1, 1].forEach(d => { g.beginPath(); g.moveTo(d * 0.066, 0.03); g.quadraticCurveTo(d * 0.08, 0.01, d * 0.066, -0.012); g.stroke(); }); }
  else if (type === 'o') cavity(() => g.ellipse(0, -0.02, 0.035 + 0.02 * o, 0.035 + 0.055 * o, 0, 0, TAU), o > 0.5);
  else if (type === 'open') cavity(() => { const w = 0.062 + 0.035 * o, h = 0.03 + 0.13 * o; g.moveTo(-w, 0.03); g.quadraticCurveTo(0, 0.045, w, 0.03); g.bezierCurveTo(w * 1.02, 0.03 - h * 1.2, -w * 1.02, 0.03 - h * 1.2, -w, 0.03); }, true, o > 0.45);
  else if (type === 'laugh') cavity(() => { const h = 0.08 + 0.13 * o; g.moveTo(-0.125, 0.045); g.quadraticCurveTo(0, 0.02, 0.125, 0.045); g.bezierCurveTo(0.12, 0.045 - h * 1.25, -0.12, 0.045 - h * 1.25, -0.125, 0.045); }, true, true);
  else if (type === 'grin' || type === 'teeth') { const p = () => { g.moveTo(-0.12, 0.035); g.quadraticCurveTo(0, type === 'grin' ? -0.0 : 0.045, 0.12, 0.035); g.quadraticCurveTo(0.1, type === 'grin' ? -0.085 : -0.05, 0, type === 'grin' ? -0.085 : -0.05); g.quadraticCurveTo(-0.1, type === 'grin' ? -0.085 : -0.05, -0.12, 0.035); }; g.beginPath(); p(); g.closePath(); g.fillStyle = '#fff'; g.fill(); g.save(); g.clip(); g.lineWidth = 0.008; g.beginPath(); for (let i = -4; i <= 4; i++) { g.moveTo(i * 0.026, 0.06); g.lineTo(i * 0.026, -0.1); } g.moveTo(-0.13, -0.025); g.lineTo(0.13, -0.025); g.stroke(); g.restore(); g.lineWidth = 0.02; g.beginPath(); p(); g.closePath(); g.stroke(); }
  g.restore();
}

export function makePalo(ctx, o = {}) {
  const {scene, camera, sun} = ctx, res = o.res ?? 1, CW = Math.round(1280 * res), CH = Math.round(1920 * res), lwo = o.line ?? 0.037, limb = o.limb ?? 0.05;
  const BOX = {x0: -1.35, x1: 1.35, y0: -0.12, y1: 2.75};   // local area that can be drawn
  const mkc = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return {c, g: c.getContext('2d'), t}; };
  const A = mkc(CW, CH), S = mkc(270, 287); A.t.generateMipmaps = true; A.t.minFilter = THREE.LinearMipmapLinearFilter; S.t.generateMipmaps = false; S.t.minFilter = THREE.LinearFilter;
  const mat = new THREE.MeshBasicMaterial({map: A.t, transparent: true, alphaTest: 0.03, side: THREE.DoubleSide, toneMapped: true, depthWrite: true, premultipliedAlpha: false}); mat.userData.nodetail = true;
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat); quad.frustumCulled = false; quad.renderOrder = o.order ?? 2; quad.userData.palo = true; scene.add(quad);
  const smat = new THREE.MeshBasicMaterial({map: S.t, alphaTest: 0.5, colorWrite: false, depthWrite: false, side: THREE.DoubleSide}), shq = new THREE.Mesh(new THREE.PlaneGeometry(BOX.x1 - BOX.x0, BOX.y1 - BOX.y0), smat); shq.castShadow = true; shq.frustumCulled = false; shq.userData.paloShadow = true; scene.add(shq);
  const hair0 = o.hair || HAIRS.short(), outfit = o.outfit || OUTFITS.stripes(), skin = o.skin || '#ffffff', shadeC = o.shade || '#cfc6e6', bw0 = o.bodyW ?? 0.245, bt0 = o.bodyT ?? 0.185, lash = !!o.lashes;

  function body(g, P, F, t, shadowOnly) {
    const bw = P.bodyW ?? bw0, bt = P.bodyT ?? bt0, hip = P.hip || [0, 0.78], lean = P.lean || 0, sq = P.squash || 0, cl = Math.cos(lean), sl = Math.sin(lean), toB = (x, y) => { y *= 1 - sq; x *= 1 + sq * 0.6; return [hip[0] + x * cl + y * sl, hip[1] - x * sl + y * cl]; };
    const H = P.head || {}, neck = toB(0, 0.56), hc = [neck[0] + (H.x || 0) + sl * 0.3, neck[1] + 0.36 + (H.y || 0) - Math.abs(sl) * 0.05], B = {w: bw, wt: bt, y0: -0.08, y1: 0.58};
    const shL = toB(-bt * 0.92, 0.47), shR = toB(bt * 0.92, 0.47), hL = P.handL || [hip[0] - 0.36, 0.72], hR = P.handR || [hip[0] + 0.36, 0.72];
    const stroke = (pts, w) => { g.strokeStyle = o.ink || INK; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(...pts[0]); if (pts.length === 3) { const [a, m, b] = pts; g.quadraticCurveTo(m[0] * 0.15 + a[0] * 0.05 + m[0] * 0.8, m[1], lerp(m[0], b[0], 0.12), lerp(m[1], b[1], 0.12)); g.lineTo(...b); } else pts.slice(1).forEach(p => g.lineTo(...p)); g.stroke(); };
    const limb2 = (a, m, b, w, c = o.ink || INK) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); const p1 = [lerp(a[0], m[0], 0.82), lerp(a[1], m[1], 0.82)], p2 = [lerp(m[0], b[0], 0.18), lerp(m[1], b[1], 0.18)]; g.moveTo(...a); g.lineTo(...p1); g.quadraticCurveTo(...m, ...p2); g.lineTo(...b); g.stroke(); };
    const cloth = (a, m, b, q) => { const to = q.to ?? 1.8, w = q.w ?? 0.1, f = (c, lw) => { g.strokeStyle = c; g.lineWidth = lw; g.lineCap = q.cap || 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(...a); if (to <= 1) g.lineTo(lerp(a[0], m[0], to), lerp(a[1], m[1], to)); else { g.lineTo(lerp(a[0], m[0], 0.82), lerp(a[1], m[1], 0.82)); const e = Math.max(0.18, to - 1); g.quadraticCurveTo(...m, lerp(m[0], b[0], 0.18), lerp(m[1], b[1], 0.18)); g.lineTo(lerp(m[0], b[0], e), lerp(m[1], b[1], e)); } g.stroke(); }; if (q.rim) f(q.rim, w + 0.052); f(INK, w + 0.03); f(q.c, w); if (q.deco) q.deco(g, a, m, b, q); };
    const arm = sd => { const sh = sd === 'L' ? shL : shR, h = sd === 'L' ? hL : hR, side = (sd === 'L' ? P.elbowL : P.elbowR) ?? (sd === 'L' ? -1 : 1), len = o.arm ?? 0.33, ex = P['mid' + sd], {mid, end} = ex ? {mid: ex, end: h} : seg2(sh, h, len, len, side); if (o.halo && !shadowOnly) limb2(sh, mid, end, limb + 0.026, o.halo); limb2(sh, mid, end, limb); if (P.sleeve && !shadowOnly) cloth(sh, mid, end, P.sleeve); if (o.cuff && !shadowOnly) { g.save(); g.translate(...end); g.rotate(Math.atan2(end[1] - mid[1], end[0] - mid[0])); o.cuff(g, sd); g.restore(); } g.fillStyle = o.ink || INK; g.beginPath(); g.arc(end[0], end[1], o.handR ?? 0.052, 0, TAU); g.fill();
      const sk = P['hold' + sd]; if (sk) { g.save(); g.translate(...end); const a = Math.atan2(end[1] - mid[1], end[0] - mid[0]); sk(g, a); g.restore(); } return end; };
    const leg = sd => { const s = sd === 'L' ? -1 : 1, a = toB(s * bw * 0.45, -0.05), f = (sd === 'L' ? P.footL : P.footR) || [hip[0] + s * 0.13, 0.03], kx = P['leg' + sd], {mid, end} = kx ? {mid: kx, end: f} : seg2(a, f, 0.362, 0.362, (sd === 'L' ? P.kneeL : P.kneeR) ?? s); limb2(a, mid, end, limb); if (P.trouser && !shadowOnly) cloth(a, mid, end, P.trouser); const dir = (sd === 'L' ? P.toeL : P.toeR) ?? s; if (o.shoe) { g.save(); g.translate(...end); if (P['roll' + sd]) g.rotate(P['roll' + sd]); o.shoe(g, dir, sd); g.restore(); } else stroke([end, [end[0] + dir * 0.1, end[1] - 0.004]], limb * 1.12); };
    g.save(); if (P.rot) { g.translate(hip[0], hip[1] + 0.2); g.rotate(P.rot); g.translate(-hip[0], -hip[1] - 0.2); }
    const headT = () => { g.translate(...hc); g.rotate(-(H.rot || 0) - lean * 0.35); g.scale(H.s || 1, (H.s || 1) * (1 + (H.sy || 0))); };
    const hs = (H.turn || 0);
    const hair = P.hair || hair0; if (hair.back) { g.save(); headT(); g.translate(-hs * 0.05, 0); hair.back(g, lwo); g.restore(); }
    if (P.back) P.back(g, {hip, neck, hc, toB});
    leg('L'); leg('R'); if (P.frontL === false) arm('L'); if (P.frontR === false) arm('R');
    // body
    const bp = () => { const c = [[-B.wt, B.y1 - 0.13], [-B.wt * 0.98, B.y1], [-B.wt * 0.45, B.y1 + 0.03], [0, B.y1 + 0.03]]; g.beginPath(); g.moveTo(...toB(-B.w, B.y0 + 0.12)); g.bezierCurveTo(...toB(-B.w * 0.98, B.y0 + 0.3), ...toB(...c[0]), ...toB(-B.wt, B.y1 - 0.12)); g.bezierCurveTo(...toB(...c[1]), ...toB(...c[2]), ...toB(...c[3])); g.bezierCurveTo(...toB(B.wt * 0.45, B.y1 + 0.03), ...toB(B.wt * 0.98, B.y1), ...toB(B.wt, B.y1 - 0.12)); g.bezierCurveTo(...toB(B.wt, B.y1 - 0.13), ...toB(B.w * 0.98, B.y0 + 0.3), ...toB(B.w, B.y0 + 0.12)); g.bezierCurveTo(...toB(B.w, B.y0 - 0.02), ...toB(B.w * 0.55, B.y0), ...toB(0, B.y0)); g.bezierCurveTo(...toB(-B.w * 0.55, B.y0), ...toB(-B.w, B.y0 - 0.02), ...toB(-B.w, B.y0 + 0.12)); g.closePath(); };
    bp(); if (shadowOnly) { g.fillStyle = INK; g.fill(); } else { g.save(); g.clip(); g.save(); g.translate(...hip); g.rotate(-lean); g.scale(1 + sq * 0.6, 1 - sq); outfit(g, B); const gr = g.createLinearGradient(-B.w, 0, B.w, 0); gr.addColorStop(0, 'rgba(255,255,255,.20)'); gr.addColorStop(0.28, 'rgba(255,255,255,0)'); gr.addColorStop(0.62, 'rgba(25,8,45,0)'); gr.addColorStop(1, 'rgba(25,8,45,.42)'); g.fillStyle = gr; g.fillRect(-1, -1, 2, 3); const g2 = g.createLinearGradient(0, B.y1, 0, B.y1 - 0.2); g2.addColorStop(0, 'rgba(25,8,45,.38)'); g2.addColorStop(1, 'rgba(25,8,45,0)'); g.fillStyle = g2; g.fillRect(-1, B.y1 - 0.2, 2, 0.3); g.restore(); g.restore(); }
    bp(); g.strokeStyle = INK; g.lineWidth = lwo; g.lineJoin = 'round'; g.stroke(); if (o.front) { g.save(); g.translate(...hip); g.rotate(-lean); o.front(g, B, t); g.restore(); }
    const arms = () => { if (P.frontL !== false) arm('L'); if (P.frontR !== false) arm('R'); }; if (!P.overHead) arms();
    // head
    const ck = Array.isArray(F?.cheeks) ? F.cheeks : [F?.cheeks || 0, F?.cheeks || 0], headP = () => { g.beginPath(); if (!(ck[0] || ck[1])) { g.ellipse(0, 0, 0.40, 0.385, 0, 0, TAU); return; } for (let i = 0; i <= 72; i++) { const a = i / 72 * TAU, c = Math.cos(a), n = Math.sin(a), b = c < 0 ? ck[0] : ck[1], q = Math.exp(-Math.pow((Math.atan2(n, Math.abs(c)) + 0.42) / 0.42, 2)) * b * 0.17; g.lineTo(c * (0.40 + q), n * (0.385 + q * 0.5)); } g.closePath(); };
    g.save(); headT(); headP(); if (shadowOnly) { g.fillStyle = INK; g.fill(); } else { const gr = g.createRadialGradient(-0.13, 0.12, 0.08, 0, 0, 0.44); const sk = F?.skin || skin; gr.addColorStop(0, sk); gr.addColorStop(0.62, sk); gr.addColorStop(1, F?.shade || (F?.skin ? tint(F.skin, -0.3) : shadeC)); g.fillStyle = gr; g.fill(); }
    g.strokeStyle = INK; g.lineWidth = lwo; g.stroke();
    if (!shadowOnly) { const f = F || {}, fx = hs * 0.15, fy = (H.nod || 0) * 0.11 - 0.035, sp = 0.135 * (1 - Math.abs(hs) * 0.14), bk = t * 0.31 + (o.seed || 0) * 0.37, blink = f.blink !== false && !f.eyes?.match?.(/happy|closed|flat|squint|heart|star/) && (bk % 1) < 0.035, es = f.eyeS ?? 1, look = f.look || [hs * 0.6, 0];
      g.save(); g.beginPath(); g.ellipse(0, 0, 0.385, 0.37, 0, 0, TAU); g.clip();
      if (f.gloom) { const gl = g.createLinearGradient(0, 0.36, 0, -0.05); gl.addColorStop(0, `rgba(70,60,140,${0.75 * f.gloom})`); gl.addColorStop(1, 'rgba(70,60,140,0)'); g.fillStyle = gl; g.fillRect(-0.5, -0.5, 1, 1); g.strokeStyle = `rgba(40,30,90,${0.5 * f.gloom})`; g.lineWidth = 0.009; for (let i = 0; i < 7; i++) { g.beginPath(); g.moveTo(-0.1 + i * 0.055, 0.3); g.lineTo(-0.1 + i * 0.055, 0.12 - (i % 3) * 0.03); g.stroke(); } }
      if (f.red) { const gl = g.createLinearGradient(0, -0.4, 0, 0.35); gl.addColorStop(0, `rgba(240,40,50,${0.85 * f.red})`); gl.addColorStop(1, `rgba(240,40,50,${0.15 * f.red})`); g.fillStyle = gl; g.fillRect(-0.5, -0.5, 1, 1); }
      if (f.under) f.under(g, {fx, fy});
      if (f.blush) [-1, 1].forEach(s => { const bx = fx + s * (sp + 0.095), by = fy - 0.10; g.fillStyle = `rgba(255,95,125,${0.42 * f.blush})`; g.beginPath(); g.ellipse(bx, by, 0.062, 0.036, 0, 0, TAU); g.fill(); g.strokeStyle = `rgba(225,50,90,${0.55 * f.blush})`; g.lineWidth = 0.009; for (let i = -1; i <= 1; i++) { g.beginPath(); g.moveTo(bx + i * 0.026 - 0.009, by - 0.014); g.lineTo(bx + i * 0.026 + 0.009, by + 0.014); g.stroke(); } });
      g.restore();
      [-1, 1].forEach(s => { const ty = blink ? 'closed' : (s < 0 ? f.eyeL : f.eyeR) || f.eyes || 'dot'; eye(g, fx + s * sp, fy + 0.035, es * (s * hs < -0.2 ? 0.93 : 1), ty, look, lash, {lid: (s < 0 ? f.lidL : f.lidR) ?? f.lid, low: f.low, pup: f.pup, lidC: f.lidC}); });
      mouth(g, fx + (f.mouthX || 0), fy - 0.15 + (f.mouthY || 0), f.mouthS ?? 1, f.mouth || 'smile', f.open ?? 0);
      if (f.tears) [-1, 1].forEach(s => { for (let i = 0; i < 2; i++) { const k = (t * 1.1 + i * 0.5 + (s > 0 ? 0.25 : 0)) % 1; g.fillStyle = '#5cc6ff'; g.strokeStyle = INK; g.lineWidth = 0.008; g.beginPath(); g.ellipse(fx + s * (sp + 0.03), fy - 0.05 - k * 0.25, 0.022 * f.tears, 0.032 * f.tears, 0, 0, TAU); g.fill(); g.stroke(); } });
    }
    if (hair.front) { g.save(); g.translate(hs * 0.025, 0); hair.front(g, lwo * 0.9); g.restore(); }
    if (!shadowOnly) { const f = F || {}, fx = hs * 0.15, fy = (H.nod || 0) * 0.11 - 0.035, sp = 0.135 * (1 - Math.abs(hs) * 0.14);
      const by = (f.brow ?? 0) * 0.05, ba = f.browA ?? 0; if (f.brows !== false) [-1, 1].forEach(s => { const extra = (s < 0 ? f.browL : f.browR) ?? 0, yy = fy + 0.165 + by + extra * 0.05; g.save(); g.translate(fx + s * (sp + 0.005), yy); g.rotate(s * ba * 0.5); g.strokeStyle = o.browC || INK; g.lineWidth = o.browW ?? 0.031; g.lineCap = 'round'; g.beginPath(); g.moveTo(-0.062, -0.008); g.quadraticCurveTo(0, 0.028 * (1 - Math.min(1, Math.abs(ba))), 0.062, -0.008); g.stroke(); g.restore(); });
      if (f.glasses) { g.save(); if (f.glassesR || f.glassesX) { const cy = fy + 0.035 + (f.glassesY || 0); g.translate(fx + (f.glassesX || 0), cy); g.rotate(f.glassesR || 0); g.translate(-fx, -cy); } const gy = fy + 0.035 + (f.glassesY || 0), sp = 0.145; g.lineWidth = 0.024; g.strokeStyle = INK; if (f.glasses === 'sun') { [-1, 1].forEach(s => { g.beginPath(); g.moveTo(fx + s * 0.022, gy + 0.07); g.lineTo(fx + s * 0.285, gy + 0.075); g.bezierCurveTo(fx + s * 0.285, gy - 0.075, fx + s * 0.225, gy - 0.1, fx + s * 0.15, gy - 0.1); g.bezierCurveTo(fx + s * 0.07, gy - 0.1, fx + s * 0.03, gy - 0.05, fx + s * 0.022, gy + 0.07); g.closePath(); const sg = g.createLinearGradient(0, gy + 0.08, 0, gy - 0.1); sg.addColorStop(0, '#0f0b18'); sg.addColorStop(1, '#4b3a74'); g.fillStyle = sg; g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,.8)'; g.beginPath(); g.moveTo(fx + s * 0.15 - 0.055, gy + 0.05); g.lineTo(fx + s * 0.15 - 0.02, gy + 0.05); g.lineTo(fx + s * 0.15 - 0.055, gy - 0.05); g.lineTo(fx + s * 0.15 - 0.075, gy - 0.03); g.closePath(); g.fill(); }); g.lineWidth = 0.03; g.beginPath(); g.moveTo(fx - 0.38, gy + 0.075); g.lineTo(fx + 0.38, gy + 0.075); g.stroke(); }
        else { [-1, 1].forEach(s => { g.beginPath(); g.arc(fx + s * sp, gy, 0.115, 0, TAU); g.fillStyle = 'rgba(190,225,255,.25)'; g.fill(); g.stroke(); }); g.beginPath(); g.moveTo(fx - 0.035, gy); g.lineTo(fx + 0.035, gy); g.stroke(); } g.restore(); }
      if (f.sweat) [[0.34, 0.2, 0], [-0.33, 0.12, 0.5], [0.40, 0.02, 0.75]].forEach(([x, y, p], i) => { if (i >= Math.ceil(f.sweat * 3)) return; const k = (t * 0.7 + p) % 1; g.save(); g.translate(x, y - k * 0.13); g.scale(1, 1); g.beginPath(); g.moveTo(0, 0.055); g.bezierCurveTo(0.045, 0, 0.032, -0.036, 0, -0.036); g.bezierCurveTo(-0.032, -0.036, -0.045, 0, 0, 0.055); g.fillStyle = '#7fd6ff'; g.fill(); g.strokeStyle = INK; g.lineWidth = 0.011; g.stroke(); g.restore(); }); }
    if (o.hat) o.hat(g, t, H); if (P.hat) P.hat(g, t); g.restore();
    if (P.overHead) arms(); if (P.over) P.over(g, {hip, neck, hc, toB});
    g.restore();
  }
  const draw = (cv, w, h, r, P, F, t, so) => { const g = cv.g; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h); const sx = w / (r.x1 - r.x0), sy = h / (r.y1 - r.y0); g.setTransform(sx, 0, 0, -sy, -r.x0 * sx, r.y1 * sy); if (P.flip) { g.scale(-1, 1); } body(g, P, F, t, so); cv.t.needsUpdate = true; };
  const _m = new THREE.Matrix4(), _r = new THREE.Raycaster(), _pl = new THREE.Plane(), _n = new THREE.Vector3(), _p = new THREE.Vector3(), root = new THREE.Object3D(); scene.add(root);
  return {
    quad, shadow: shq, root, o,
    hide() { quad.visible = shq.visible = quad.userData.on = false; },
    // at: feet in world; s: metres per local unit; face: 'cam' (default, faces the camera; stays upright) ; tilt: extra roll; bright: multiplies the drawing (0.6 dark room .. 1.15), color: tint
    show(t, {at = [0, 0, 0], s = 0.85, pose = {}, face = {}, roll = 0, bright = 1, color = '#ffffff', shadow = true, lift = 0, flat = false} = {}) {
      quad.visible = true; shq.visible = shadow; camera.updateMatrixWorld(true); root.position.set(...at);
      // plane through the feet, facing the camera (yaw only; pitched with the camera when it looks steeply up or down, so the drawing never foreshortens too much)
      camera.getWorldDirection(_n); const yaw = Math.atan2(camera.position.x - at[0], camera.position.z - at[2]), pitch = flat ? 0 : clamp(Math.asin(clamp(-_n.y, -1, 1)), -0.9, 0.9) * 0.55;
      root.rotation.set(-pitch, yaw, roll, 'YXZ'); root.scale.setScalar(s); root.updateMatrixWorld(true);
      // visible part of the plane
      let r = {...BOX}; { const inv = _m.copy(root.matrixWorld).invert(); let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, ok = true; _n.set(0, 0, 1).transformDirection(root.matrixWorld); _pl.setFromNormalAndCoplanarPoint(_n, _p.setFromMatrixPosition(root.matrixWorld)); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { _r.setFromCamera({x: a * 1.03, y: b * 1.03}, camera); const q = _r.ray.intersectPlane(_pl, new THREE.Vector3()); if (!q) { ok = false; break; } q.applyMatrix4(inv); x0 = Math.min(x0, q.x); x1 = Math.max(x1, q.x); y0 = Math.min(y0, q.y); y1 = Math.max(y1, q.y); }
        if (ok) { r = {x0: Math.max(BOX.x0, x0), x1: Math.min(BOX.x1, x1), y0: Math.max(BOX.y0, y0), y1: Math.min(BOX.y1, y1)}; if (r.x1 - r.x0 < 0.02 || r.y1 - r.y0 < 0.02) { quad.visible = false; r = {...BOX}; } } }
      quad.userData.on = quad.visible; if (quad.visible) draw(A, CW, CH, r, pose, face, t, false); quad.position.set((r.x0 + r.x1) / 2, (r.y0 + r.y1) / 2 + lift, 0).applyMatrix4(root.matrixWorld); quad.quaternion.copy(root.quaternion); quad.scale.set((r.x1 - r.x0) * s, (r.y1 - r.y0) * s, 1); quad.updateMatrixWorld(true);
      mat.color.set(color).multiplyScalar(bright * 1.5);   // 1.5: ACES would turn paper white into light grey
      if (shadow) { draw(S, 270, 287, BOX, pose, face, t, true); const d = _p.subVectors(sun.position, sun.target.position), ya = Math.atan2(d.x, d.z), rel = Math.cos(ya - yaw) < 0 ? ya + Math.PI : ya; shq.position.set((BOX.x0 + BOX.x1) / 2 * s, (BOX.y0 + BOX.y1) / 2 * s, 0).applyAxisAngle(new THREE.Vector3(0, 1, 0), rel).add(_p.set(...at)); shq.rotation.set(0, rel, 0); shq.scale.setScalar(s); shq.updateMatrixWorld(true); }
      return this; },
    // since #187: draws this person into any 2D canvas (local units, y up): crowds in one cut-out, screens, posters
    paint(g, pose = {}, face = {}, t = 0) { body(g, pose, face, t, false); },
    // world position of a local point (hand, head...) of the last show(): props, camera targets
    world(x, y, z = 0) { return new THREE.Vector3(x, y, z).applyMatrix4(root.matrixWorld); },
  };
}

// ---------------------------------------------------------------- hands with fingers for holdL / holdR: they stay upright whatever the arm does (rot: extra turn, dir: -1 mirrors, s: size)
const hnd = draw => ({s = 1, rot = 0, dir = 1, halo = 0} = {}) => g => { g.save(); g.rotate(rot); g.scale(s * dir, s); g.lineCap = g.lineJoin = 'round'; if (halo) { g.shadowColor = 'rgba(255,255,255,.95)'; g.shadowBlur = halo; for (let i = 0; i < 3; i++) { g.save(); g.strokeStyle = g.fillStyle = INK; draw(g); g.restore(); } g.shadowBlur = 0; } g.strokeStyle = g.fillStyle = INK; draw(g); g.restore(); };
export const HANDS = {
  thumb: hnd(g => { g.beginPath(); g.roundRect(-0.075, -0.075, 0.15, 0.135, 0.05); g.fill(); g.lineWidth = 0.062; g.beginPath(); g.moveTo(-0.035, 0.03); g.quadraticCurveTo(-0.045, 0.1, -0.02, 0.165); g.stroke(); g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 0.009; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(0.0, 0.022 - i * 0.034); g.lineTo(0.05, 0.022 - i * 0.034); g.stroke(); } }),
  gun: hnd(g => { g.beginPath(); g.roundRect(-0.07, -0.07, 0.13, 0.12, 0.05); g.fill(); g.lineWidth = 0.05; g.beginPath(); g.moveTo(0.03, 0.03); g.lineTo(0.19, 0.035); g.stroke(); g.lineWidth = 0.046; g.beginPath(); g.moveTo(-0.03, 0.03); g.lineTo(-0.012, 0.135); g.stroke(); g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 0.009; for (let i = 0; i < 2; i++) { g.beginPath(); g.moveTo(0.005, -0.005 - i * 0.032); g.lineTo(0.045, -0.005 - i * 0.032); g.stroke(); } }),
  open: hnd(g => { g.beginPath(); g.arc(0, 0.01, 0.062, 0, TAU); g.fill(); g.lineWidth = 0.034; [[-0.72, 0.13], [-0.25, 0.155], [0.2, 0.155], [0.62, 0.135]].forEach(([a, l]) => { g.beginPath(); g.moveTo(Math.sin(a) * 0.04, 0.01 + Math.cos(a) * 0.04); g.lineTo(Math.sin(a) * l, 0.01 + Math.cos(a) * l); g.stroke(); }); g.beginPath(); g.moveTo(0.03, -0.01); g.lineTo(0.125, 0.045); g.stroke(); }),
};

// ready-made moves (return partial poses). ph = phase in cycles
export const walk = (ph, {amp = 1, hipY = 0.76} = {}) => { const a = ph * TAU, f = k => [Math.sin(a + k) * 0.24 * amp, 0.03 + Math.max(0, Math.cos(a + k)) * 0.13 * amp]; return {hip: [0, hipY + Math.abs(Math.sin(a)) * 0.03], footL: f(0), footR: f(Math.PI), kneeL: -1, kneeR: -1, toeL: 1, toeR: 1, handL: [-0.05 - Math.sin(a) * 0.3 * amp, 0.82 + Math.abs(Math.sin(a)) * 0.05], handR: [0.05 + Math.sin(a) * 0.3 * amp, 0.82 + Math.abs(Math.sin(a)) * 0.05], elbowL: 1, elbowR: 1, frontL: false, lean: 0.06}; };
export const sit = ({y = 0.42, spread = 0.2} = {}) => ({hip: [0, y], footL: [-spread, 0.03], footR: [spread, 0.03], kneeL: -1, kneeR: 1});
export const mixPose = (a, b, k) => { const out = {}; for (const key of new Set([...Object.keys(a), ...Object.keys(b)])) { const x = a[key] ?? b[key], y = b[key] ?? a[key]; out[key] = Array.isArray(x) ? x.map((v, i) => lerp(v, y[i], k)) : typeof x === 'number' ? lerp(x, y, k) : (x && typeof x === 'object') ? mixPose(x, y, k) : (k < 0.5 ? x : y); } return out; };
