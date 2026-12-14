// Drawing library: every helper returns an SVG string. Canvas is 1080x1920. Loaded by stage.html; every name is a global.
//
// ============================== TEXT: reference for episode authors ==============================
// Every width comes from the browser's real glyph metrics (measure / textW), never from character counts, so a box always
// fits its words. stage.html loads the fonts before the first frame; from then on the numbers are final and cached.
//
// TYPE SYSTEM: the only faces, sizes, strokes and colours text may use
//   FONT roles   'sub' = 'cap' = 'display'   Anton           subtitles, game interface, numbers, title cards
//                'label' = 'fun'             Luckiest Guy    tags, signs, onomatopoeia
//                'ui' = 'body'               Baloo 2 (800)   speech bubbles, speaker chips, small interface text
//                ('comic' = Bangers is legacy: old art only, do not use it in new art)
//   TYPE.size    hero 220, xl 150, l 96, m 68, s 48, xs 36 (px). Pick one of these; overlay text is never smaller than
//                TYPE.minPx = 28 px ON SCREEN (after every scale), lint reports it (small-text).
//   Strokes      free-standing text: ink outline of .16 em (T default, TYPE.outline(size)); boxes: TYPE.box = 8 px ink outline.
//   COL          ink #1b1630, panel #15131f, white, yellow #ffd23f, red #ff5d5d, blue #7fd8ff, green #9be564, pink #ff8fc7, orange #ff9f1c
//   SAFE         frame zones (y ranges): hud 40-190, sub 1290-1520 (x 140-940), subTop 200-400, face 260-1250;
//                nothing important below y 1560 (bottom) or right of x 940 in the lower half (right): platform caption and buttons.
//
// TEXT HELPERS (signatures unchanged from v1; the last argument `o` is new and optional)
//   T(text, x, y, size, fill = '#fff', { font = 'cap', anchor = 'middle', sw, stroke, ls, maxW, extra })
//        one line of text, y = baseline. sw = outline width (default .16 * size, 0 = none), ls = letter-spacing,
//        maxW = shrink the whole line (outline included) to this width. T is a raw primitive: it is NOT tagged for QC.
//   tag(text, x, y, size, bg, fg = '#fff', rot = 0, scale = 1, font = 'fun', o)
//        boxed label. The box is centred on x and spans y - .78 * size .. y + .62 * size; its width is the measured text + .84 * size.
//        Shrinks as a whole to o.maxW (default 980 px).
//   bubble(text, x, y, size = 54, scale = 1, tail = 1, o)
//        speech bubble in the ui face. Centred on x, its BOTTOM edge is at y and the tail tip hangs 50 px below, about 40 px
//        left (tail 1) or right (tail -1) of x; tail 0 = no tail. Breaks at \n and wraps at o.maxW (default 620 px).
//        A line spoken through TIMING.vox is subtitled automatically: do not also put it in a bubble.
//   ono(text, x, y, size = 150, fill = COL.yellow, { rot, sc, maxW = 900, stroke })
//        onomatopoeia / loud free-standing word (CRACK! VRRRR +8%) in the label face with a hard shadow; (x, y) is its centre.
//   o for tag / bubble / ono:
//        default    the block is overlay text: tagged data-qc="text" (lint checks it against faces, zones, other blocks), and when it
//                   was placed in frame coordinates (not inside a moved / scaled group) and sticks out of the frame, the stage
//                   pushes it back inside (20 px margin; lint lists these as `nudged` so the coordinates get fixed).
//        keep: 1    push it back inside the frame even when it sits inside a camera or character group
//        free: 1    never move it (it is meant to fly in or out of the frame)
//        set: 1     it is part of the set (a sign on a wall, a poster): not tagged, not checked, not moved
//   qc(kind, inner, txt)   wrap hand-made overlay text in ONE group so lint sees it: kind 'text' | 'hud' | 'caption', txt = its words for
//        the report. qcBox(x, y, w, h) inside the group gives lint the exact box (otherwise: the union of the children).
//   measure(s, font) -> { w, asc, desc } at 100 px;  textW(s, size, font, ls);  capH(font) (cap height / size);
//   fitSize(s, maxW, size, font) -> size that fits;  wrapText(s, size, font, maxW) -> lines;  textReset() (stage calls it after the fonts load)
//
// SUBTITLES v4 (drawn by stage.html above everything; ART never draws them)
//   What is subtitled   the narration (TIMING.scenes[i].words) and every character line (TIMING.vox[key], with a small chip that carries
//                       the speaker's name in the speaker's colour: SPEAKERS below, or EP.speakers = { who: ['NAME', '#colour'] }).
//                       Reaction sounds (vox text that is only '!scream', '!chuckle' ...) are not subtitled.
//   Look                Anton 78 px, ink outline + a soft shadow, centred on x 540, one or two balanced lines; the baseline of the LAST
//                       line is always y 1468 (a second line sits 98 px above it), never rotated, never scaled.
//   Chunks              by sense: a whole sentence when it fits on two lines (at most 8 words / 40 characters per line, 800 px); a longer
//                       sentence is cut at its commas, then at the cheapest word boundary. Sentences end at . ! ? ... : and dashes and at
//                       pauses over 0.45 s. A line never ends on a / the / of / to / a number / a title (MISTER, DOCTOR) / an adjective
//                       that belongs to the next word, and never splits a key phrase. Character lines stay on one line.
//   Blocks (v4)         neighbouring one-line phrases of the same scene / the same character line that follow each other within
//                       CAP.join (1.0 s) are set as ONE block of one or two lines (block at most CAP.joinDur 4.6 s), each phrase whole on
//                       its line: "IT WORKS. / FOR FOUR SECONDS" instead of two flashes. Punctuation inside a block is shown, the last
//                       mark of a block is dropped (! and ? stay). A phrase that follows a hold of more than CAP.reveal (0.65 s) stays
//                       invisible, with everything after it, until it is spoken, so a punchline is not given away.
//                       `node engine/render.js dayNN caps` prints the result (" / " marks the line break).
//   Timing              the whole chunk appears one frame before its first word (10 px rise + fade, no pop) and stays until the next
//                       chunk when that comes within 0.5 s; otherwise it clears 0.4 s after its last word. A finished line never crosses
//                       a scene cut. Shortest time on screen 0.3 s where the speech allows it.
//   Spoken word         words not yet said are soft grey (#cdc8dc) and turn white as they are said. Nothing turns yellow, nothing grows.
//   Key words           script `hi: { WORD: '#colour' }` per scene: the word takes that colour when it is spoken and keeps it.
//                       At most ONE key phrase per sentence is coloured (the last one named); the rest stay white.
//                       Keys are upper case as narrated ('FORTY-TWO', "MAN'S"); a trailing ! or ? is optional.
//                       Character lines: EP.vox[key] = [who, text, { WORD: '#colour' }] (third item optional).
//   Per scene           cap: 'top'   baseline y 362 (zone 200-400) when the action needs the bottom of the frame
//                       cap: 'none'  no subtitle in this scene (the words are already the picture, e.g. a title card)
//   Rules for the art   keep y 1290-1520 free of faces, tags and bubbles; do not show a tag that repeats the narration while it is said;
//                       at most 2 overlay text blocks at once besides the interface and the subtitle. lint checks all of this.
//   captions(T0[, EP, TIMING]) -> SVG of the subtitle at T0 ('' in pauses). captions(words, hi, T0) (v1 form) still works.
//   CAP holds every number above (size, baseline, gaps, timing); capInfo(EP, TIMING) lists the chunks.
// ==================================================================================================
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
// ---------- type system: the only faces, sizes, strokes and colours text may use ----------
const COL = { ink: S, panel: '#15131f', white: '#fff', yellow: '#ffd23f', red: '#ff5d5d', blue: '#7fd8ff', green: '#9be564', pink: '#ff8fc7', orange: '#ff9f1c' };
const FONT = { cap: 'Anton', fun: 'Luckiest Guy', body: "'Baloo 2'", comic: 'Bangers' };     // 'comic' is legacy (old art only)
FONT.sub = FONT.display = FONT.cap; FONT.label = FONT.fun; FONT.ui = FONT.body;                // roles -> faces
const TYPE = {
  size: { hero: 220, xl: 150, l: 96, m: 68, s: 48, xs: 36 },     // fixed size classes (px at scale 1); subtitles are always CAP.size
  outline: size => Math.max(6, Math.round(size * .16)),          // stroke-width of free-standing outlined text (half of it shows outside the letters)
  box: 8,                                                        // outline of tag / bubble / chip boxes
  minPx: 28,                                                     // smallest rendered font size allowed for overlay text (lint)
};
// frame zones shared by the subtitles, the game interface and lint (y ranges unless noted)
const SAFE = { hud: [40, 190], sub: [1290, 1520], subTop: [200, 400], face: [260, 1250], bottom: 1560, right: 940, subX: [140, 940], margin: 20 };

// ---------- text measurement (real glyph metrics from the browser, cached; never estimate from character counts) ----------
const _tm = new Map(); let _tctx = null, _tgen = 0;
const textReset = () => { _tm.clear(); _tgen++; };       // stage.html calls this once the fonts are loaded
// metrics of a string at 100 px: { w: advance width, asc / desc: ink above / below the baseline }
function measure(s, font = 'cap') {
  s = String(s); const fam = FONT[font] || font, key = fam + '|' + s; let m = _tm.get(key); if (m) return m;
  if (typeof document === 'undefined') return { w: s.length * 50, asc: 72, desc: 0 };   // no browser (node tooling): rough numbers, never used for rendering
  if (!_tctx) _tctx = document.createElement('canvas').getContext('2d');
  const f = '400 100px ' + fam; _tctx.font = f; const r = _tctx.measureText(s);
  m = { w: r.width, asc: r.actualBoundingBoxAscent, desc: r.actualBoundingBoxDescent };
  if (document.fonts.check(f)) _tm.set(key, m);
  return m;
}
const textW = (s, size, font = 'cap', ls = 0) => { s = String(s); return measure(s, font).w * size / 100 + ls * Math.max(0, s.length - 1); };
const capH = (font = 'cap') => measure('H', font).asc / 100;                                     // cap height as a fraction of the font size
const fitSize = (s, maxW, size, font = 'cap', ls = 0) => { const w = textW(s, size, font, ls); return w > maxW ? size * maxW / w : size; };
// greedy word wrap on measured widths; explicit \n are kept
function wrapText(s, size, font, maxW) { const out = []; for (const line of String(s).split('\n')) { let cur = ''; for (const w of line.split(/\s+/).filter(Boolean)) { const t = cur ? cur + ' ' + w : w; if (cur && textW(t, size, font) > maxW) { out.push(cur); cur = w; } else cur = t; } out.push(cur); } return out; }
const mixHex = (a, b, k) => { const p = h => { h = h.replace('#', ''); if (h.length === 3) h = h.replace(/./g, '$&$&'); return [0, 2, 4].map(i => parseInt(h.substr(i, 2), 16)); }; const A = p(a), B = p(b); return '#' + A.map((v, i) => Math.round(lerp(v, B[i], clamp(k))).toString(16).padStart(2, '0')).join(''); };
// T(text, x, y, size, fill, { font, anchor, sw, stroke, ls, maxW, extra }): one line of text; y is the baseline. sw: 0 = no outline.
const T = (s, x, y, size, fill = '#fff', o = {}) => {
  s = String(s); const font = o.font || 'cap'; let sw = o.sw === 0 ? 0 : (o.sw || size * .16), ls = o.ls || 0;
  if (o.maxW) { const k = o.maxW / (textW(s, size, font, ls) + sw); if (k < 1) { size *= k; sw *= k; ls *= k; } }
  return `<text x="${x}" y="${y}" font-family="${FONT[font] || font}" font-size="${size}" fill="${fill}" text-anchor="${o.anchor || 'middle'}" ${sw ? `stroke="${o.stroke || S}" stroke-width="${sw}" paint-order="stroke" stroke-linejoin="round"` : ''} ${ls ? `letter-spacing="${ls}"` : ''} ${o.extra || ''}>${esc(s)}</text>`;
};
// QC tagging: every overlay text block sits in ONE group tagged caption / hud / text (see the contracts in the header)
const qc = (kind, inner, txt, fit = 0) => inner ? `<g data-qc="${kind}"${fit ? ` data-fit="${fit}"` : ''}${txt == null ? '' : ` data-txt="${esc(txt).replace(/"/g, '&quot;')}"`}>${inner}</g>` : '';
// overlay text block made by tag / bubble / ono. o.set: part of a set (a sign on a wall) -> not an overlay, not tagged.
// o.free: never moved. Default: pushed back inside the frame when it sticks out, if it was placed in frame coordinates. o.keep: also inside a camera / character group.
const qcText = (inner, o, txt) => o.set ? inner : qc('text', inner, txt, o.free ? 0 : o.keep ? 2 : 1);
const qcBox = (x, y, w, h) => `<rect data-qc-box="1" x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" fill="none"/>`;
// tag(text, x, y, size, bg, fg, rot, scale, font, { maxW, free }): boxed label / sign; (x, y) is roughly the middle of the box
function tag(s, x, y, size, bg, fg = '#fff', rot = 0, sc = 1, font = 'fun', o = {}) {
  s = String(s); const w = textW(s, size, font) + size * .84, h = size * 1.4, top = -size * .78, rx = size * .3, k = Math.min(1, (o.maxW || 980) / (w + 16));
  return qcText(G(x, y, sc * k, rot, R(-w / 2, top, w, h, rx, S, 0, 'transform="translate(8 10)" opacity=".55"') + R(-w / 2, top, w, h, rx, bg, TYPE.box, 'data-qc-box="1"') + T(s, 0, top + h / 2 + capH(font) * size / 2, size, fg, { font, sw: 0 })), o, s);
}
// bubble(text, x, y, size, scale, tail, { maxW, font, free }): speech bubble; (x, y) is the bottom edge, the tail tip hangs 50 px below it.
// tail: 1 = points down-left, -1 = down-right, 0 = none. Lines break at \n and wrap at maxW (default 620).
function bubble(s, x, y, size = 54, sc = 1, tail = 1, o = {}) {
  const font = o.font || 'body', maxW = o.maxW || 620, lines = wrapText(s, size, font, maxW), tw = Math.max(...lines.map(l => textW(l, size, font))), k = Math.min(1, maxW / tw);
  const lh = size * 1.14, ch = capH(font) * size, w = Math.max(tw + size * 1.44, 190), h = (lines.length - 1) * lh + ch + size * 1.2, r = Math.min(34, h / 2), ax = (w - 60) * .05;
  const b0 = tail < 0 ? ax : ax - 50, tip = tail ? `L${ax - 40 * tail},50 L${b0},0 ` : '';
  const d = `M${-w / 2 + r},${-h} H${w / 2 - r} a${r},${r} 0 0 1 ${r},${r} V${-r} a${r},${r} 0 0 1 ${-r},${r} H${b0 + 50} ${tip}H${-w / 2 + r} a${r},${r} 0 0 1 ${-r},${-r} V${-h + r} a${r},${r} 0 0 1 ${r},${-r}Z`;
  return qcText(G(x, y, sc * k, 0, P(d, '#fff', TYPE.box - 1, 'data-qc-box="1"') + lines.map((l, i) => T(l, 0, -h + size * .56 + ch + i * lh, size, S, { font, sw: 0 })).join('')), o, lines.join(' '));
}
// ono(text, x, y, size, fill, { rot, sc, maxW, stroke, free }): onomatopoeia / loud free-standing word (CRACK! VRRRR +8%); (x, y) is the centre
function ono(s, x, y, size = TYPE.size.xl, fill = COL.yellow, o = {}) {
  s = String(s); const font = o.font || 'label', sw = Math.round(size * .15), ls = size * .035, ch = capH(font) * size, w = textW(s, size, font, ls) + sw, k = Math.min(1, (o.maxW || 900) / w);
  const t = (dx, dy, f, extra) => T(s, dx - w / 2 + sw / 2, ch / 2 + dy, size, f, { font, sw, ls, anchor: 'start', stroke: f === S ? S : o.stroke || S, extra });
  return qcText(G(x, y, (o.sc == null ? 1 : o.sc) * k, o.rot || 0, qcBox(-w / 2, -ch / 2 - sw / 2, w, ch + sw) + t(8, 10, S, 'opacity=".55"') + t(0, 0, fill)), o, s);
}

// ---------- small props ----------
const star4 = (x, y, s, col = '#fff', rot = 0) => G(x, y, s, rot, `<path d="M0,-40 Q6,-6 40,0 Q6,6 0,40 Q-6,6 -40,0 Q-6,-6 0,-40Z" fill="${col}" stroke="${S}" stroke-width="5" stroke-linejoin="round"/>`);
const sparkles = (t, cx, cy, rad, n = 7, col = '#fff7b0') => { let s = ''; for (let i = 0; i < n; i++) { const a = rnd(i) * 6.28, r = rad * (.55 + rnd(i + 9) * .6), k = .5 + .5 * Math.sin(t * 6 + i * 2.1); s += star4(cx + Math.cos(a) * r, cy + Math.sin(a) * r, .35 + k * .75, col, t * 40 + i * 30); } return s; };
const heart = (x, y, s, col = '#ff4d7e', r = 0) => G(x, y, s, r, P('M0,30 C-70,-20 -40,-75 0,-40 C40,-75 70,-20 0,30Z', col, 6));
const fly = (x, y, s, t, i = 0) => G(x, y, s, Math.sin(t * 9 + i) * 20, `${E(-10, -10, 13, 8, '#dff4ff', 3, `transform="rotate(${-30 + Math.sin(t * 60 + i) * 25} -10 -10)"`)}${E(10, -10, 13, 8, '#dff4ff', 3, `transform="rotate(${30 - Math.sin(t * 60 + i) * 25} 10 -10)"`)}${E(0, 0, 13, 10, '#2b2b3a', 4)}${C(-5, -2, 2.6, '#ff5d5d', 0)}${C(5, -2, 2.6, '#ff5d5d', 0)}`);
const flies = (t, cx, cy, n = 3, rx = 170, ry = 90, s = 1.2) => { let o = ''; for (let i = 0; i < n; i++) { const a = t * (2.2 + i * .5) + i * 2.1; o += fly(cx + Math.cos(a) * rx * (.7 + .3 * Math.sin(t * 1.3 + i)), cy + Math.sin(a * 1.3) * ry, s, t, i); } return o; };
const stink = (t, cx, cy, n = 3, col = '#a6e05a', sp = 70) => { let o = ''; for (let i = 0; i < n; i++) { const k = (t * .55 + i / n) % 1, x = cx + (i - (n - 1) / 2) * sp, y = cy - k * 150; o += `<path d="M${x},${y} q22,-22 0,-44 q-22,-22 0,-44 q22,-22 0,-44" fill="none" stroke="${col}" stroke-width="12" stroke-linecap="round" opacity="${(Math.sin(k * 3.14) * .9).toFixed(2)}"/>`; } return o; };
const burst = (cx, cy, c1, c2, t = 0, n = 18) => { let o = `<rect width="${W}" height="${H}" fill="${c1}"/>`; const a0 = t * .12; for (let i = 0; i < n; i++) { const a = a0 + i * 6.2832 / n, b = a + 3.1416 / n, r = 2600; o += `<path d="M${cx},${cy} L${cx + Math.cos(a) * r},${cy + Math.sin(a) * r} L${cx + Math.cos(b) * r},${cy + Math.sin(b) * r}Z" fill="${c2}"/>`; } return o + `<rect width="${W}" height="${H}" fill="url(#vig)"/>`; };
const speedLines = (t, col = '#fff', n = 26) => { let o = ''; for (let i = 0; i < n; i++) { const a = rnd(i) * 6.28, r0 = 520 + rnd(i + 5) * 260 + ((t * 600 + i * 90) % 200), r1 = r0 + 260; o += `<path d="M${540 + Math.cos(a) * r0},${900 + Math.sin(a) * r0 * 1.5} L${540 + Math.cos(a) * r1},${900 + Math.sin(a) * r1 * 1.5}" stroke="${col}" stroke-width="${8 + rnd(i + 3) * 10}" stroke-linecap="round" opacity=".55"/>`; } return o; };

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
// The game interface (hud, vote, dayCard / titleCard, laterCard / timeCard, chips, brand) lives in engine/ui.js.
// ---------- subtitles v2 ----------
// One system for the narration (TIMING.scenes[].words) and the character lines (TIMING.vox). See the header for the rules.
const CAP = {
  size: 78, ls: 2, sw: 14, depth: 4, gap: .3,    // Anton 78 px, letter-spacing, outline stroke-width, sticker depth, word gap in em (survives the outline)
  x: 540, y: 1468, yTop: 362, maxW: 800,         // centre x, the ONE baseline (of the last line; and the baseline of cap:'top'), widest line incl. outline
  lineH: 98, oneLine: 770, maxLines: 2,          // line pitch; a chunk wider than oneLine is set on two balanced lines
  maxWords: 8, maxChars: 40, voxChars: 24,       // phrase chunks (a character line stays on one line: its speaker chip sits above it)
  lead: 1 / 30, pop: .08, hold: .4, bridge: .5, minDur: .3, fade: .1,   // timing (seconds)
  join: 1.0, joinDur: 4.6, reveal: .65,            // v4 blocks: phrases at most `join` s apart share a block (at most joinDur s long); after a hold over `reveal` s the phrase appears when spoken
  dim: '#cdc8dc',                                // words of the chunk that have not been spoken yet (spoken words are plain white)
};
const SPEAKERS = { otis: ['OTIS', '#9be564'], zoe: ['ZOE', '#ff8fc7'], sal: ['BIG SAL', '#ffd23f'], pearl: ['DR. PEARL', '#7fd8ff'], chad: ['CHAD', '#ff8a7a'], biscuit: ['MR. BISCUIT', '#ffb86b'], cat: ['MR. BISCUIT', '#ffb86b'], fly: ['THE FLY', '#c8f08a'] };
const capSpeaker = (who, ep) => { const s = (ep && ep.speakers && ep.speakers[who]) || SPEAKERS[who]; return s ? { name: s[0], col: s[1] } : { name: String(who).toUpperCase(), col: '#ffffff' }; };
const capClean = w => { const t = String(w).toUpperCase().replace(/^[("'“‘\[¿¡]+/, '').replace(/(\.\.\.|[….,:;)"”\]])+$/, ''); return /[A-Z0-9]/.test(t) ? t : ''; };
// words that start a phrase and must not dangle at the end of a line or chunk (strong), and words that merely prefer to start one (mild)
const CAP_WEAK = new Set("A AN THE OF TO IN ON AT FOR WITH AND OR BUT SO HIS HER MY YOUR THEIR OUR ITS THIS THAT THESE THOSE AS BY FROM THAN INTO IF NO NOT VERY TOO JUST ONE TWO THREE FOUR FIVE SIX SEVEN EIGHT NINE TEN TWENTY THIRTY FORTY FORTY-TWO HUNDRED MISTER DOCTOR BIG FIRST SECOND THIRD LAST NEXT OLD NEW TINY ONLY EVERY SAME ZOE'S CHAD'S OTIS'S SAL'S".split(' '));
const CAP_MILD = new Set("IS ARE WAS WERE AM BE BEEN HAS HAVE HAD HE SHE IT WE THEY YOU I HE'S SHE'S IT'S WILL CAN CANNOT NEVER UNDER OVER ABOUT AFTER BEFORE BEHIND SINCE UNTIL WHILE BECAUSE".split(' '));
const capWidth = (ws, z = 1) => ws.reduce((a, w) => a + textW(w.txt, CAP.size * z, 'sub', CAP.ls * z), 0) + (CAP.gap * CAP.size * (ws.length - 1) + CAP.sw) * z;   // measured width of a line incl. outline
// how bad it is to break (a line or a chunk) between a and b: commas are free, "the | case", "forty-two | days" and a key phrase are never split
const capBreak = (a, b) => a.soft ? -1.5 : a.col && a.col === b.col ? 8 : CAP_WEAK.has(a.bare) ? 7 : CAP_MILD.has(a.bare) ? 2 : CAP_WEAK.has(b.bare) ? -.6 : CAP_MILD.has(b.bare) ? -.3 : .9;
// the best way to set words on one or two lines: { lines: [[...], [...]], cost } or null when they do not fit
function capLines(ws, one) {
  const w = capWidth(ws); if (w <= CAP.oneLine || ws.length === 1 || one) return w <= CAP.maxW || ws.length === 1 ? { lines: [ws], cost: 0 } : null;
  let best = null;
  for (let i = 1; i < ws.length; i++) { const a = ws.slice(0, i), b = ws.slice(i), wa = capWidth(a), wb = capWidth(b); if (wa > CAP.maxW || wb > CAP.maxW) continue;
    const cost = Math.abs(wa - wb) / 110 + Math.max(0, capBreak(ws[i - 1], ws[i])) * 1.2 + (a.length === 1 && a[0].txt.length < 4 || b.length === 1 && b[0].txt.length < 4 ? 2 : 0);
    if (!best || cost < best.cost) best = { lines: [a, b], cost }; }
  if (!best && w <= CAP.maxW) return { lines: [ws], cost: 1 };
  return best;
}
// split one sentence into chunks by sense: the whole sentence when it fits on two lines, otherwise at the best phrase boundaries
function capSplit(run, one) {
  const n = run.length, best = [0], cut = [0], maxC = one ? CAP.voxChars : CAP.maxChars;
  for (let j = 1; j <= n; j++) {
    best[j] = Infinity;
    for (let k = 1; k <= Math.min(CAP.maxWords, j); k++) {
      const i = j - k, ws = run.slice(i, j), chars = ws.reduce((a, w) => a + w.txt.length, k - 1);
      if (k > 1 && chars > maxC) break;
      const lay = capLines(ws, one); if (!lay) { if (k > 1) break; }
      const last = ws[k - 1], nx = run[j], dur = (nx ? nx.s : last.e + .3) - ws[0].s; let c = 2.2 + (lay ? lay.cost * .35 : 0);
      if (k === 1 && n > 1 && !((i === 0 || run[i - 1].soft) && (!nx || last.soft))) c += last.txt.length <= 4 ? 6 : nx ? 3 : 1.5;   // a one-word orphan: only a long last word (a punchline) is tolerable
      if (nx) c += capBreak(last, nx) * 1.5;
      for (let q = 0; q < k - 1; q++) if (ws[q + 1].s - ws[q].e > .3) c += 2.5;          // a hold inside the chunk: better to break there
      if (dur < .3) c += 8; else if (dur < .5) c += 2;
      if (best[i] + c < best[j]) { best[j] = best[i] + c; cut[j] = i; }
    }
  }
  const out = []; for (let j = n; j > 0; j = cut[j]) out.unshift(run.slice(cut[j], j)); return out;
}
// words [{w, s, e}] -> chunks [{ words: [{txt, s, e, col}], s, e, ...meta }]
function capChunks(words, hi = {}, meta = {}) {
  const disp = [];
  for (const w of words) {
    const raw = String(w.w).toUpperCase(), txt = capClean(w.w), end = /(\.\.\.|[….!?:—–])["”’')\]]*$/.test(raw);
    if (!txt) { if (disp.length && end) disp[disp.length - 1].end = true; continue; }
    const bare = txt.replace(/[!?]+$/, '');
    disp.push({ txt, clean: txt, punc: /(\.\.\.|…)["”’')\]]*$/.test(raw) ? '...' : /,["”’')\]]*$/.test(raw) ? ',' : /\.["”’')\]]*$/.test(raw) ? '.' : /:["”’')\]]*$/.test(raw) ? ':' : '', bare, s: w.s, e: Math.max(w.e, w.s + .03), end, soft: /[,;:—–]["”’')\]]*$/.test(raw), col: hi[raw] || hi[txt] || hi[bare] || null });
  }
  const out = []; let run = [];
  disp.forEach((w, i) => { run.push(w); const nx = disp[i + 1]; if (!nx || w.end || nx.s - w.e > .45) {
    // one key phrase per sentence: the last run of highlighted words keeps its colour, earlier ones go back to white
    let k = run.length - 1; while (k >= 0 && !run[k].col) k--; if (k >= 0) { const col = run[k].col; while (k >= 0 && run[k].col === col) k--; for (; k >= 0; k--) run[k].col = null; }
    for (const ws of capSplit(run, !!meta.who)) out.push({ ...meta, words: ws, s: ws[0].s, e: ws[ws.length - 1].e }); run = []; } });
  return capMerge(out);
}
// v4: short neighbouring phrases of one scene are set as ONE block of one or two lines (each phrase stays whole on its line), so the
// track is not a flicker of two-word fragments. Punctuation inside a block is shown, the last mark of a block is dropped (! and ? stay).
// A phrase that follows a hold of more than CAP.reveal seconds stays invisible until it is spoken (the punchline is not given away).
function capMerge(pieces) {
  const blocks = [];
  for (const p of pieces) {
    const lay = capLines(p.words, !!p.who), two = lay && lay.lines.length > 1, b = blocks[blocks.length - 1];
    let done = false;
    if (b && !b.closed && !two && p.s - b.e <= CAP.join && p.e - b.s <= CAP.joinDur) {
      const late = p.s - b.e > CAP.reveal, last = b.lines[b.lines.length - 1], wJoin = capWidth(last.concat(p.words)) + CAP.size * .25 * (last.length ? 1 : 0);
      const fr = late ? p.s - CAP.lead : b.from;                           // everything after a held-back phrase waits with it
      if (wJoin <= CAP.oneLine) { last.push(...p.words); done = true; }
      else if (!b.who && b.lines.length < CAP.maxLines && capWidth(p.words) <= CAP.maxW) { b.lines.push(p.words.slice()); done = true; }   // a character line never stacks: its speaker chip sits above it and would leave the zone
      if (done) { b.words = b.lines.flat(); b.e = p.e; if (fr != null) { b.from = fr; p.words.forEach(w => { w.from = fr; }); } }
    }
    if (!done) blocks.push({ ...p, lines: two ? lay.lines.map(l => l.slice()) : [p.words.slice()], closed: two, words: p.words.slice() });
  }
  for (const b of blocks) { delete b.from; b.words.forEach((w, i) => { w.txt = w.clean + (i < b.words.length - 1 && !/[!?]$/.test(w.clean) ? w.punc : ''); }); delete b.closed; }
  return blocks;
}
function capLayout(ch) {
  const lay = ch.lines ? { lines: ch.lines } : capLines(ch.words, !!ch.who) || { lines: [ch.words] }, wMax = Math.max(...lay.lines.map(l => capWidth(l)));
  const z = Math.min(1, CAP.maxW / wMax), n = lay.lines.length, out = [];            // shrink only when a single long word is wider than the safe width
  lay.lines.forEach((l, li) => { let x = -capWidth(l, z) / 2 + CAP.sw * z / 2; for (const w of l) { const ww = textW(w.txt, CAP.size * z, 'sub', CAP.ls * z); out.push({ x, w: ww, dy: -(n - 1 - li) * CAP.lineH * z }); x += ww + CAP.gap * CAP.size * z; } });
  ch.lay = { z, size: CAP.size * z, w: wMax * z, n, words: out };
}
// the whole episode as one subtitle track: [{ words, who, scene, pos, show, hide, clears, lay }] sorted by time, never two at once
const _capTL = new WeakMap();
function capTimeline(ep, timing) {
  let tl = _capTL.get(timing); if (tl && tl.ep === ep && tl.gen === _tgen) return tl;
  if (ep && ep.format === 'arcade') return popTimeline(ep, timing);
  const chunks = [], sc = timing.scenes, sceneAt = t => { let i = sc.findIndex(s => t < s.end); return i < 0 ? sc.length - 1 : i; };
  sc.forEach((ts, i) => { const es = (ep.scenes && ep.scenes[i]) || {}; if (es.cap !== 'none') chunks.push(...capChunks(ts.words, es.hi, { scene: i, pos: es.cap === 'top' ? 'top' : 'bottom' })); });
  for (const [key, v] of Object.entries(timing.vox || {})) {
    if (!v || !(v.end > v.start) || v.react) continue; const i = sceneAt(v.start), es = (ep.scenes && ep.scenes[i]) || {}; if (es.cap === 'none') continue;
    let words = v.words; if (!words || !words.length) { const ws = String(v.text || '').replace(/\[[^\]]*\]/g, ' ').split(/\s+/).filter(Boolean), tot = ws.reduce((a, w) => a + w.length + 1, 0); let t = v.start; words = ws.map(w => { const d = (v.end - v.start) * (w.length + 1) / tot, o = { w, s: t, e: t + d * .9 }; t += d; return o; }); }
    chunks.push(...capChunks(words, (ep.vox && ep.vox[key] && ep.vox[key][2]) || {}, { scene: i, pos: es.cap === 'top' ? 'top' : 'bottom', who: v.who || key, key }));
  }
  chunks.sort((a, b) => a.s - b.s);
  chunks.forEach(c => { c.show = c.s - CAP.lead; });
  chunks.forEach((c, k) => {
    const nx = chunks[k + 1], gap = nx ? nx.show - c.e : Infinity, cutT = sc[c.scene].end;
    let hide = gap <= CAP.bridge ? nx.show : c.e + CAP.hold;                 // hold until the next chunk, clear in real pauses
    if (cutT < hide) hide = Math.max(cutT, c.e);                             // a finished line is not carried over a cut
    hide = Math.max(hide, c.show + CAP.minDur); if (nx) hide = Math.min(hide, nx.show);
    c.hide = hide; c.clears = !nx || hide < nx.show - 1e-6; capLayout(c);
  });
  tl = { ep, gen: _tgen, chunks }; _capTL.set(timing, tl); return tl;
}
const capAt = (tl, T0) => { const c = tl.chunks; let lo = 0, hi = c.length - 1, k = -1; while (lo <= hi) { const m = (lo + hi) >> 1; if (c[m].show <= T0) { k = m; lo = m + 1; } else hi = m - 1; } return k >= 0 && T0 < c[k].hide ? c[k] : null; };
// plain summary of the track (render.js: caps / lint)
const capInfo = (ep, timing) => capTimeline(ep, timing).chunks.map(c => { let li = 0, text = ''; c.words.forEach((w, i) => { const dy = c.lay.words[i].dy; if (i) text += dy !== li ? ' / ' : ' '; li = dy; text += w.txt; });
  return { text, who: c.who || null, scene: timing.scenes[c.scene].id, pos: c.pos, s: c.s, e: c.e, show: c.show, hide: c.hide, dur: c.hide - c.show, w: c.lay.w, size: c.lay.size, lines: c.lay.n }; });
function capDraw(ch, T0, ep) {
  const L = ch.lay, z = L.z, size = L.size, sw = CAP.sw * z, ls = CAP.ls * z, hc = capH('sub') * size, by = ch.pos === 'top' ? CAP.yTop : CAP.y;
  const inK = eo((T0 - ch.show) / CAP.pop), outK = ch.clears ? clamp((ch.hide - T0) / CAP.fade) : 1, sp = ch.who ? capSpeaker(ch.who, ep) : null;
  const attr = `font-family="${FONT.sub}" font-size="${size.toFixed(1)}" letter-spacing="${ls.toFixed(2)}" stroke-linejoin="round"`;
  let shadow = '', face = '';
  ch.words.forEach((w, i) => {
    if (w.from != null && T0 < w.from) return;                            // a held-back phrase of the block: not on screen before it is spoken
    const p = L.words[i], said = T0 >= w.s - CAP.lead;                    // a word turns from soft grey to white when it is spoken; a key word takes its colour then and keeps it
    const pos = `x="${p.x.toFixed(1)}" y="${p.dy.toFixed(1)}"`;
    shadow += `<text ${pos} ${attr} fill="${S}" stroke="${S}" stroke-width="${(sw + 5 * z).toFixed(1)}">${esc(w.txt)}</text>`;
    if (CAP.depth) face += `<text ${pos} ${attr} fill="${S}" stroke="${S}" stroke-width="${sw.toFixed(1)}" dy="${(CAP.depth * z).toFixed(1)}">${esc(w.txt)}</text>`;
    face += `<text ${pos} ${attr} fill="${said ? w.col || '#fff' : CAP.dim}" stroke="${S}" stroke-width="${sw.toFixed(1)}" paint-order="stroke">${esc(w.txt)}</text>`;
  });
  let chip = '', topY = -hc - sw / 2 - (L.n - 1) * CAP.lineH * z;
  if (sp) { const cs = 30, cw = textW(sp.name, cs, 'ui') + 36, chH = 42, cy = topY - 8 - chH; topY = cy - 3;
    shadow += `<rect x="${(-cw / 2).toFixed(1)}" y="${cy.toFixed(1)}" width="${cw.toFixed(1)}" height="${chH}" rx="21" fill="${S}"/>`;
    chip = R(-cw / 2, cy, cw, chH, 21, sp.col, 5) + T(sp.name, 0, cy + chH / 2 + capH('ui') * cs / 2, cs, S, { font: 'ui', sw: 0 }); }
  const inner = qcBox(-L.w / 2, topY, L.w, sw / 2 + CAP.depth * z - topY) + `<g filter="url(#capSh)" opacity=".45" transform="translate(0 ${(7 * z).toFixed(1)})">${shadow}</g>` + chip + face;
  return qc('caption', `<g transform="translate(${CAP.x} ${(by + (1 - inK) * 10).toFixed(1)})" opacity="${((.4 + .6 * inK) * outK).toFixed(2)}">${inner}</g>`, (sp ? sp.name + ': ' : '') + ch.words.map(w => w.txt).join(' '));
}
// ---------- POP captions (EP.format = 'arcade'): one or two words at a time, big, each group replaces the last ----------
// Reference format: heavy capitals about 9 % of the frame width high, white with an ink outline and a hard drop, the key word of the
// group in ONE accent colour, centred in the middle-lower part of the frame. A group appears on the frame its first word is spoken
// (it pops: 70 % -> 104 % -> 100 % in 0.11 s) and is replaced by the next one; in a pause it clears 0.3 s after its last word.
//   Groups     1-2 words; 3 only when together they have at most 9 letters ("ON THE BAR" no, "HE IS UP" yes). Never across a comma, a
//              sentence end or a hold over 0.22 s; a group never ends on a / the / his ... when the sentence goes on.
//   Colour     script `hi: { WORD: '#colour' }` wins. Otherwise the content word of a pair (the longer one, the last on a tie) is
//              POP.key (yellow), and a one-word sentence ("GYM!") is yellow too. A character line is set in the speaker's colour.
//   Position   scene.cap: 'mid' (default, centre y 1290 = 67 % of the height) | 'low' (centre y 1478: when a face or the action sits
//              in the middle) | 'top' (centre y 470) | 'none'.  scene.capAt: [[word | seconds, 'low' | 'mid' | 'top'], ...] changes
//              the position from that narrated word ('word#2' = its second occurrence) or scene time on.
//   Zones      lint checks the group against POP.zone[pos] (x 140-940) and against faces, labels and the interface.
const POP = { size: 132, ls: 1, sw: 22, depth: 10, gap: .24, x: 540, y: { mid: 1290, low: 1478, top: 470 }, maxW: 800, minZ: .8,
  lead: 1 / 30, hold: .3, bridge: .45, inD: .11, minDur: .2, key: '#ffd23f', zone: { mid: [1150, 1392], low: [1392, 1566], top: [330, 560] } };
const popWidth = (ws, z = 1) => ws.reduce((a, w) => a + textW(w.txt, POP.size * z, 'sub', POP.ls * z), 0) + (POP.gap * POP.size * (ws.length - 1) + POP.sw) * z;
// one sentence (or phrase between holds) -> groups of 1-3 words
function popGroups(run) {
  const n = run.length, best = [0], cut = [0];
  for (let j = 1; j <= n; j++) { best[j] = Infinity;
    for (let k = 1; k <= Math.min(3, j); k++) {
      const i = j - k, ws = run.slice(i, j), chars = ws.reduce((a, w) => a + w.bare.length, 0); let split = false;
      for (let q = 0; q < k - 1; q++) if (ws[q].soft || ws[q + 1].s - ws[q].e > .22) split = true;
      if (split || (k > 1 && popWidth(ws) > POP.maxW / POP.minZ)) break;
      if (k === 3 && chars > 9) break;
      const last = ws[k - 1], nx = run[j], dur = (nx ? nx.s : last.e + POP.hold) - ws[0].s;
      let c = 1 + (k === 1 ? (ws[0].bare.length >= 6 || n === 1 ? 0 : .7) : k === 3 ? .2 : 0);
      if (nx && !last.soft) c += CAP_WEAK.has(last.bare) ? 3 : CAP_MILD.has(last.bare) ? .8 : 0;       // "THE | BAR" is never split
      if (dur < .2) c += 6; else if (dur < .3) c += 1.5;
      if (best[i] + c < best[j]) { best[j] = best[i] + c; cut[j] = i; }
    } }
  const out = []; for (let j = n; j > 0; j = cut[j]) out.unshift(run.slice(cut[j], j)); return out;
}
function popChunks(words, hi = {}, meta = {}, col0 = null) {
  const disp = [];
  for (const w of words) {
    const raw = String(w.w).toUpperCase(), txt = capClean(w.w), end = /(\.\.\.|[….!?:—–])["”’')\]]*$/.test(raw);
    if (!txt) { if (disp.length && end) disp[disp.length - 1].end = true; continue; }
    const bare = txt.replace(/[!?]+$/, '');
    disp.push({ txt, bare, s: w.s, e: Math.max(w.e, w.s + .03), end, soft: /[,;:—–]["”’')\]]*$/.test(raw), col: hi[raw] || hi[txt] || hi[bare] || null });
  }
  const out = []; let run = [];
  disp.forEach((w, i) => { run.push(w); const nx = disp[i + 1]; if (!nx || w.end || nx.s - w.e > .45) {
    for (const ws of popGroups(run)) {
      if (col0) ws.forEach(x => { x.col = x.col || col0; });
      else if (!ws.some(x => x.col)) {
        if (ws.length === 1) { if (run.length === 1) ws[0].col = POP.key; }
        else { let kw = null; for (const x of ws) if (!CAP_WEAK.has(x.bare) && !CAP_MILD.has(x.bare) && (!kw || x.bare.length >= kw.bare.length)) kw = x; if (kw) kw.col = POP.key; }
      }
      out.push({ ...meta, pop: 1, words: ws, s: ws[0].s, e: ws[ws.length - 1].e });
    } run = []; } });
  return out;
}
function popTimeline(ep, timing) {
  const chunks = [], sc = timing.scenes, sceneAt = t => { let i = sc.findIndex(s => t < s.end); return i < 0 ? sc.length - 1 : i; };
  const posOf = (i, t) => { const es = (ep.scenes && ep.scenes[i]) || {}, ts = sc[i]; let pos = es.cap === 'low' || es.cap === 'top' ? es.cap : 'mid';
    for (const [at, p] of es.capAt || []) { let ta; if (typeof at === 'number') ta = ts.start + at; else { const [word, nth] = String(at).split('#'), lw = word.toLowerCase().replace(/[.,!?:;]+$/, ''), f = ts.words.filter(x => x.w.toLowerCase().replace(/[.,!?:;]+$/, '') === lw)[(+nth || 1) - 1]; ta = f ? f.s : Infinity; } if (t >= ta - .02) pos = p; }
    return pos; };
  sc.forEach((ts, i) => { const es = (ep.scenes && ep.scenes[i]) || {}; if (es.cap !== 'none') chunks.push(...popChunks(ts.words, es.hi, { scene: i })); });
  for (const [key, v] of Object.entries(timing.vox || {})) {
    if (!v || !(v.end > v.start) || v.react) continue; const i = sceneAt(v.start), es = (ep.scenes && ep.scenes[i]) || {}; if (es.cap === 'none') continue;
    let words = v.words; if (!words || !words.length) { const ws = String(v.text || '').replace(/\[[^\]]*\]/g, ' ').split(/\s+/).filter(Boolean), tot = ws.reduce((a, w) => a + w.length + 1, 0); let t = v.start; words = ws.map(w => { const d = (v.end - v.start) * (w.length + 1) / tot, o = { w, s: t, e: t + d * .9 }; t += d; return o; }); }
    const who = v.who || key; chunks.push(...popChunks(words, (ep.vox && ep.vox[key] && ep.vox[key][2]) || {}, { scene: i, who, key }, capSpeaker(who, ep).col));
  }
  chunks.sort((a, b) => a.s - b.s);
  chunks.forEach(c => { c.show = c.s - POP.lead; c.pos = posOf(c.scene, c.s); c.zone = c.who && c.pos === 'low' ? [POP.zone.low[0] - 56, POP.zone.low[1]] : POP.zone[c.pos]; });   // the speaker chip sits above a character line
  chunks.forEach((c, k) => {
    const nx = chunks[k + 1], gap = nx ? nx.show - c.e : Infinity, cutT = sc[c.scene].end;
    let hide = gap <= POP.bridge ? nx.show : c.e + POP.hold;
    if (cutT < hide) hide = Math.max(cutT, c.e);
    hide = Math.max(hide, c.show + POP.minDur); if (nx) hide = Math.min(hide, nx.show);
    c.hide = hide; c.clears = !nx || hide < nx.show - 1e-6;
    const wAll = popWidth(c.words), z = Math.min(1, POP.maxW / wAll), lay = []; let x = -wAll * z / 2 + POP.sw * z / 2;
    for (const w of c.words) { const ww = textW(w.txt, POP.size * z, 'sub', POP.ls * z); lay.push({ x, w: ww, dy: 0 }); x += ww + POP.gap * POP.size * z; }
    c.lay = { z, size: POP.size * z, w: wAll * z, n: 1, words: lay };
  });
  const tl = { ep, gen: _tgen, chunks }; _capTL.set(timing, tl); return tl;
}
function popDraw(ch, T0, ep) {
  const L = ch.lay, z = L.z, size = L.size, sw = POP.sw * z, ls = POP.ls * z, hc = capH('sub') * size, dp = POP.depth * z, k = clamp((T0 - ch.show) / POP.inD), sc = k >= 1 ? 1 : .7 + .3 * back(k);
  const outK = ch.clears ? clamp((ch.hide - T0) / .07) : 1, sp = ch.who ? capSpeaker(ch.who, ep) : null, by = hc / 2;
  const attr = `font-family="${FONT.sub}" font-size="${size.toFixed(1)}" letter-spacing="${ls.toFixed(2)}" stroke-linejoin="round"`;
  let shadow = '', face = '';
  ch.words.forEach((w, i) => { const p = L.words[i], pos = `x="${p.x.toFixed(1)}" y="${by.toFixed(1)}"`;
    shadow += `<text ${pos} dy="${dp.toFixed(1)}" ${attr} fill="${S}" stroke="${S}" stroke-width="${(sw + 4 * z).toFixed(1)}">${esc(w.txt)}</text>`;
    face += `<text ${pos} ${attr} fill="${w.col || '#fff'}" stroke="${S}" stroke-width="${sw.toFixed(1)}" paint-order="stroke">${esc(w.txt)}</text>`; });
  let chip = '', topY = -hc / 2 - sw / 2;
  if (sp) { const cs = 34, cw = textW(sp.name, cs, 'ui') + 40, chH = 48, cy = topY - 6 - chH; topY = cy - 3;
    chip = R(-cw / 2, cy, cw, chH, 24, sp.col, 5) + T(sp.name, 0, cy + chH / 2 + capH('ui') * cs / 2, cs, S, { font: 'ui', sw: 0 }); }
  const inner = qcBox(-L.w / 2, topY, L.w, hc / 2 + sw / 2 + dp - topY) + shadow + chip + face;
  return qc('caption', `<g transform="translate(${POP.x} ${POP.y[ch.pos]}) scale(${sc.toFixed(3)})" opacity="${outK.toFixed(2)}">${inner}</g>`, (sp ? sp.name + ': ' : '') + ch.words.map(w => w.txt).join(' '));
}
// frame zones and subtitle limits of an episode's format (lint reads these)
const safeFor = ep => ep && ep.format === 'arcade' ? { ...SAFE, hud: [130, 470], barOnly: 1, face: [380, 1250] } : SAFE;
const capMetrics = ep => ep && ep.format === 'arcade' ? { size: POP.size, maxW: POP.maxW, minDur: .15, shrink: POP.minZ - .02 } : { size: CAP.size, maxW: CAP.maxW, minDur: .25, shrink: .8 };
// ringTag(text, x, y, { ring: [cx, cy, r], k, t, col, size, rot, bg, fg }): a label pinned on a thing. A dashed highlight ring is drawn
// round the thing (ring), a short line joins it to the label box (dark, outlined in the accent colour), centred on (x, y).
// k 0..1 = entrance (ring draws on, the label pops), t = time (the dashes crawl). Without ring it is just the label. Overlay text (lint).
function ringTag(s, x, y, o = {}) {
  const k = o.k == null ? 1 : clamp(o.k); if (k <= 0) return '';
  const col = o.col || COL.yellow, size = o.size || 46, font = 'cap', w = textW(s, size, font, 2) + size * .9, h = size * 1.5, kk = k >= 1 ? 1 : back(k); let g = '';
  if (o.ring) { const [cx, cy, r] = o.ring, len = 2 * Math.PI * r, on = eo(k * 1.4), dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy) || 1, off = ((o.t || 0) * 40) % 36;
    g += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${S}" stroke-width="20" stroke-dasharray="${(len * on).toFixed(0)} ${len.toFixed(0)}" transform="rotate(-90 ${cx} ${cy})"/>`
      + `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${col}" stroke-width="10" stroke-dasharray="22 14" stroke-dashoffset="${(-off).toFixed(1)}" opacity="${on.toFixed(2)}"/>`;
    if (d > r + 10) g += L(`M${(cx + dx / d * r).toFixed(1)},${(cy + dy / d * r).toFixed(1)} L${x.toFixed(1)},${y.toFixed(1)}`, S, 16, `opacity="${on.toFixed(2)}"`) + L(`M${(cx + dx / d * r).toFixed(1)},${(cy + dy / d * r).toFixed(1)} L${x.toFixed(1)},${y.toFixed(1)}`, col, 7, `opacity="${on.toFixed(2)}"`); }
  return g + qcText(G(x, y, kk, o.rot == null ? -3 : o.rot, R(-w / 2, -h / 2, w, h, 12, S, 0, 'transform="translate(6 8)" opacity=".5"') + R(-w / 2, -h / 2, w, h, 12, o.bg || '#15131f', 6, `stroke="${col}" data-qc-box="1"`) + T(s, 0, capH(font) * size / 2, size, o.fg || '#fff', { font, sw: 0, ls: 2 })), o, s);
}
// captions(T0[, EP, TIMING]) -> the subtitle of this frame ('' between lines). Legacy form captions(words, hi, T0) still works.
const _capLegacy = new WeakMap();
function captions(a, b, c) {
  if (Array.isArray(a)) { let tm = _capLegacy.get(a); if (!tm) _capLegacy.set(a, tm = { scenes: [{ id: '', words: a, start: 0, end: 1e9 }] }); if (!tm.ep || tm.hi !== b) { tm.hi = b; tm.ep = { scenes: [{ hi: b || {} }] }; } const ch = capAt(capTimeline(tm.ep, tm), c); return ch ? capDraw(ch, c) : ''; }
  const ep = b || EP, tl = capTimeline(ep, c || TIMING), ch = capAt(tl, a); return ch ? (ch.pop ? popDraw(ch, a, ep) : capDraw(ch, a, ep)) : '';
}
// SVG <defs> the text system needs (stage.html adds them to every frame)
const TYPE_DEFS = '<filter id="capSh" x="-15%" y="-60%" width="130%" height="240%"><feGaussianBlur stdDeviation="8"/></filter>';

if (typeof module !== 'undefined') module.exports = {};
