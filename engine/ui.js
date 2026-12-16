// LITTLE CHAOS interface kit: design tokens, brand, top bar, story chips, cards and the decision screen.
// Loaded by stage.html after lib.js (it uses W, H, S, G, R, C, L, P, T, COL, TYPE, textW, capH, wrapText, qc, qcBox, eo, eio, pop, rnd).
// Every function returns an SVG string and is a pure function of its arguments (time comes from the scene context c).
//
// ============================== INTERFACE: reference for episode authors ==============================
// ONE LOOK   Everything here is built from the UI tokens: a dark panel (UI.col.panel) with a 6 px ink outline, a hard ink shadow
//            8 px below, corner radius 22 (chips, bar) or 36 (cards), Anton for every interface word and number, Baloo 2 for the
//            one-line explanations, Luckiest Guy for the wordmark only. Yellow = the brand and the thing to look at, green = progress,
//            red = danger / urgency, mist (UI.col.mist) = secondary words. Motion: things enter in 0.3 s with eo() (no bounce),
//            leave in 0.2 s, numbers count for 0.9 s, and NOTHING moves while its value does not change.
//
// UI   tokens   UI.col { panel, card, track, line, mist, ink, white, brand, hair, good, bad, info, love }
//               UI.r { s 12, m 22, l 36 }   UI.sw { hair 3, thin 5, line 6, box 8 }   UI.gap { xs 8, s 16, m 24, l 40 }   UI.edge 40
//               UI.dur { in .3, out .2, count .9, pulse 1.2, toast 2, stagger .1 }   UI.hud { x 36, y 56, w 1008, h 60 } (two translucent pills: DAY left, GLOW-UP right)
//               UI.chipY = 134 (first row under the bar), UI.chipH = 64, UI.chipStep = 76 (next row)
//
// TOP BAR (drawn by the stage on every frame, never by ART)
//   One bar at x 40-1040, y 62-170, the same in every scene of every episode:  [chaos mark] DAY 2 /30 | GLOW-UP [10-segment meter] 8%
//   Script fields:  EP.day (or EP.daysLeft: day = 31 - daysLeft), EP.glow = [before, after], EP.glowAt = scene id where the value changes,
//                   scene.glowWord = narrated word that triggers the change (default 0.35 s into the scene), EP.hudFrom = scene id where the
//                   bar first appears (it drops in once, at scene.hudWord; without hudFrom it drops in during the first 0.3 s of the
//                   episode), scene.nohud: 1 hides it for one scene.
//   When the value changes: the number counts up for 0.9 s, the meter gets one soft pulse, and a "+8%" toast hangs under the right end of
//   the bar for 2 s (so ART does not need its own +8% label). Otherwise the bar is perfectly still.
//   hud({ day, of = 30, glow, pulse = 0 }) -> the bar alone (for a custom composition);  hudAt(c) -> what the stage draws.
//
// BRAND
//   chaosMark(x, y, s = 1, t)                the chaos mark: a spiky orange burst with googly eyes, about 120 px wide at s = 1; (x, y) = centre.
//                                             Pass t (seconds) to make it blink and wobble; without t it is still.
//   wordmark(x, y, s = 1, { k = 1, t })      the LITTLE CHAOS lockup (the O of CHAOS is the mark), about 560 x 250 px at s = 1, centred on (x, y).
//                                             k 0..1 = entrance (letters land one after another); t = idle time for the mark.
//   brandSting(c, { t0 = 0, d = .5 })        opening sting: an ink band with the wordmark crosses the upper third OVER the hook art for d seconds.
//                                             It never delays the hook: the scene and the narration run underneath. Use it in the first scene's
//                                             art (`art + brandSting(c)`), or simply set EP.sting = 1 in the script and the stage adds it.
//   endCard(c, { next = 'DAY 3', when = 'TOMORROW', a, b, t0 = 0 })
//                                             full-frame end card: wordmark, "DAY 3 TOMORROW" tease, and a reminder of the two words (a, b are
//                                             the vote options { word, col }). Returns '' before t0 (scene seconds). vote(c, V, 3) shows it by
//                                             itself once the narration is over (see below), so most episodes never call it.
//
// STORY CHIPS (one design; all return '' outside their time window; times are scene seconds)
//   recapChip(c, { day, word, col = yellow, label = 'YOU VOTED', t0 = .15, hold = 2.6, row = 0 })
//        "DAY 2 | YOU VOTED [HAIR] (check)", left-aligned under the bar (a 36 px slide with a fade, in and out). For the first seconds of Days 2+.
//        e.g.  art + recapChip(c, { day: 2, word: 'HAIR' })
//   statToast(c, { text, col, t0 = 0, hold = 1.8, row = 0, side = 'right' })
//        a consequence, right-aligned under the bar. The text decides the look:
//          '+8% GLOW-UP' / '-10 CONFIDENCE'   the number in green / red with an arrow, the rest white
//          'ZOE: IMPRESSED', 'SMELL: CRITICAL' the label in mist, the value in `col` (default yellow; use UI.col.bad for bad news)
//          anything else                        plain white
//        e.g.  statToast(c, { text: 'SMELL: CRITICAL', col: UI.col.bad, t0: c.w('sniffs.') + .3 })
//        row 1 puts a second toast under the first (never more than two at once).
//   uiChip(items, { x, y, anchor = 'start' | 'middle' | 'end', k = 1, op = 1 })
//        the chip itself for anything else. items: { t: 'TEXT', size = 40, fill, font } | { plate: 'WORD', col } | { icon: 'check' | 'up' |
//        'down' | 'dot' | 'clock', col }. y = top edge (chips are UI.chipH = 64 px high).
//   Chips sit at y 134-198 (row 0) / 210-274 (row 1): keep faces out of the top-left / top-right corner while one is up.
//
// CARDS (full frame, they replace the art of a scene or of a moment in a scene)
//   timeCard(c, { text = 'ONE HOUR LATER', t0 = 0, d })      time passing: clock whose hands sweep once, the text under it. Reads in 0.6 s;
//        give it 0.8-1.2 s. With d it returns '' after t0 + d. Pair it with cut: 'dip' on the scene (or draw it at the start of a scene).
//        laterCard(c, text) is the old name and still works.
//   titleCard(c, { day, of = 30, who, sub })                  "DAY 3 OF 30" with the 30-day progress dots; who = optional character art drawn
//        at the bottom (origin at the feet), sub = optional line. dayCard(c, day, c1, c2, who) is the old name (colours are ignored now).
//
// DECISION SCREEN
//   vote(c, V, stage)     stage 0 = the question appears (scene `choice`), 1 = option A is explained, 2 = option B, 3 = call to action (`outro`).
//   V = { q: 'WHAT DOES OTIS FIX FIRST?',              the question (optional; that is the default)
//         a: { word: 'TEETH', col: '#ffd23f', sub: 'an emergency dentist', draw: c => art, icon: c => art, ill: { s, y } },
//         b: { word: 'HOODIE', col: '#7fd8ff', sub: 'he finally washes that thing', draw, icon, ill },
//         next: 'DAY 3',                                teased on the end card ("DAY 3 TOMORROW"); when: 'TOMORROW' by default
//         cta: 'COMMENT ONE WORD',                      optional
//         end: 0,                                       optional: no automatic end card
//         endAt: seconds }                              optional: scene time of the end card (default: 0.6 s after the last narrated word,
//                                                        only when at least 1 s of the scene is left: give `outro` a tail of 2 s or more)
//     word  ONE word, shown big on the card (it is the comment the viewer types).     sub   the consequence, one short line (2 lines at most).
//     draw  the illustration, e.g. Otis in that future: art with its origin at the character's feet (a person() / otis() call). It is shown
//           waist-up inside the card; ill.s (default .62) and ill.y (default 0, px down) adjust the framing.     icon  optional small art for a
//           round badge on the picture (drawn around 0,0, about 100 px).     bg is ignored now (one calm background for the whole series).
//   Layout (fixed): bar y 62-170 | question or call to action y 214-346 | two cards y 372-1150 (A x 44-524, B x 556-1036; word, consequence,
//   picture) with the OR medallion between the pictures | rules line y 1176-1252 (x 142-938) | subtitle zone free | nothing below y 1260.
//   Every word sits in the upper half or left of x 940; only card edges and picture background reach the platform-button column.
//   The card being explained is lit and slightly bigger, the other one dims; the ring around OR runs down over the whole sequence.
//
// QC tags   the bar and every text block of the decision screen and the cards: data-qc="hud"; chips and toasts: data-qc="text" (they float
//           over the scene, so lint checks them against faces and counts them: at most 2 overlay texts at once).
// ==================================================================================================
(() => {
  const UI = {
    col: { panel: COL.panel, card: '#241f3d', track: '#37324f', line: '#4a4468', mist: '#bdb8d6', ink: S, white: '#fff', brand: COL.yellow, hair: '#ff8a1f', good: COL.green, bad: COL.red, info: COL.blue, love: COL.pink },
    r: { s: 12, m: 22, l: 36 },
    sw: { hair: 3, thin: 5, line: 6, box: 8 },
    gap: { xs: 8, s: 16, m: 24, l: 40 }, edge: 40,
    dur: { in: .3, out: .2, count: .9, pulse: 1.2, toast: 2, stagger: .1 },
    shadow: { dy: 8, op: .42 },
    hud: { x: 36, y: 56, w: 1008, h: 60 },
    chipY: 134, chipH: 64, chipStep: 76,
  };
  const U = UI.col, n1 = v => (+v).toFixed(1);
  // text centred vertically on cy (cap height), no outline unless o.sw
  const uiT = (s, x, cy, size, fill, o = {}) => T(s, x, cy + capH(o.font || 'cap') * size / 2, size, fill, { sw: 0, ...o });
  // the panel every interface element sits on
  const uiPanel = (x, y, w, h, o = {}) => {
    const r = o.r == null ? UI.r.m : o.r, sh = o.shadow === 0 ? '' : `<rect x="${n1(x)}" y="${n1(y + UI.shadow.dy)}" width="${n1(w)}" height="${n1(h)}" rx="${r}" fill="${S}" opacity="${UI.shadow.op}"/>`;
    return sh + `<rect x="${n1(x)}" y="${n1(y)}" width="${n1(w)}" height="${n1(h)}" rx="${r}" fill="${o.fill || U.panel}" stroke="${o.stroke || S}" stroke-width="${o.sw == null ? UI.sw.line : o.sw}"${o.extra ? ' ' + o.extra : ''}/>`;
  };
  const uiIcon = (kind, col) => kind === 'check' ? C(0, 0, 21, col || U.good, 5) + L('M-10,1 l7,7 l13,-15', S, 6)
    : kind === 'up' ? P('M0,-17 L17,9 H-17Z', col || U.good, 5)
    : kind === 'down' ? P('M0,17 L17,-9 H-17Z', col || U.bad, 5)
    : kind === 'clock' ? C(0, 0, 21, '#fff', 5) + L('M0,-11 V0 H8', S, 5)
    : C(0, 0, 11, col || U.brand, 5);
  const ICON_W = { check: 42, up: 34, down: 34, clock: 42, dot: 22 };

  // ---------- brand ----------
  // the chaos mark: an irregular spiky burst (Otis's hair colour) with two eyes that do not agree
  const MARK = (() => { let d = ''; for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2 - Math.PI / 2, r = i % 2 ? 37 + rnd(i * 3 + 1) * 6 : 54 + rnd(i * 7 + 2) * 12; d += (i ? 'L' : 'M') + n1(Math.cos(a) * r) + ',' + n1(Math.sin(a) * r); } return d + 'Z'; })();
  function chaosMark(x, y, s = 1, t) {
    const live = t != null, bl = live && (t % 3.1) > 2.98 ? .15 : 1, wob = live ? Math.sin(t * 2.2) * 4 : 0;
    const eye = (ex, ey, r, px, py) => G(ex, ey, [1, bl], 0, C(0, 0, r, '#fff', 4.5) + C(px, py, r * .42, S, 0));
    return G(x, y, s, wob, P(MARK, U.hair, 7) + eye(-15, -4, 15, -4, -4) + eye(17, -8, 12, 3, 4) + L('M-14,22 q14,10 28,-2', S, 5));
  }
  // LITTLE CHAOS lockup; the O of CHAOS is the mark
  function wordmark(x, y, s = 1, o = {}) {
    const k = o.k == null ? 1 : o.k, size = 170, font = 'label', sw = 26, gap = 6;
    const parts = ['C', 'H', 'A', null, 'S'].map(ch => ({ ch, w: ch ? textW(ch, size, font) : 150 }));
    const total = parts.reduce((a, p) => a + p.w, 0) + gap * 4; let cx = -total / 2, back = '', front = '';
    parts.forEach((p, i) => {
      const kk = clamp((k * 1.5 - i * .1) / 1), e = eo(kk), mx = cx + p.w / 2, rot = (rnd(i * 5 + 3) - .5) * 9, dy = (rnd(i * 9 + 1) - .5) * 14 + (1 - e) * -90;
      if (kk > 0) {
        if (p.ch) { back += G(mx, 70 + dy, 1, rot, T(p.ch, 0, 0, size, S, { font, sw, extra: 'transform="translate(0 12)"' }) + T(p.ch, 0, 0, size, S, { font, sw }), e); front += G(mx, 70 + dy, 1, rot, T(p.ch, 0, 0, size, U.brand, { font, sw: 0 }), e); }
        else front += G(mx, 8 + dy, 1, 0, G(0, 12, 1.5, 0, `<path d="${MARK}" fill="${S}" stroke="${S}" stroke-width="14" stroke-linejoin="round"/>`) + chaosMark(0, 0, 1.5, o.t), e);
      }
      cx += p.w + gap;
    });
    const kl = eo(k * 2), little = G(-total / 2 + 6, -98, 1, -4, T('LITTLE', 0, 0, 62, S, { font, sw: 20, anchor: 'start', ls: 6, extra: 'transform="translate(0 7)"' }) + T('LITTLE', 0, 0, 62, '#fff', { font, sw: 18, anchor: 'start', ls: 6 }), kl);
    return G(x, y, s, -3, back + front + little);
  }
  // calm full-frame background shared by the decision screen and the cards (no rays): a soft gradient and slow dots
  const uiBg = (c, glows = [], id = '') => {
    let s = `<defs><linearGradient id="uiBg${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a2350"/><stop offset=".55" stop-color="#1c1836"/><stop offset="1" stop-color="${U.panel}"/></linearGradient>`
      + glows.map((g, i) => `<radialGradient id="uiGl${id}${i}"><stop offset="0" stop-color="${g.col}" stop-opacity="${n1(g.op * 10) / 10}"/><stop offset="1" stop-color="${g.col}" stop-opacity="0"/></radialGradient>`).join('') + `</defs><rect width="${W}" height="${H}" fill="url(#uiBg${id})"/>`;
    for (let i = 0; i < 26; i++) { const x = rnd(i + 5) * W, y = H - ((rnd(i + 40) * H + c.T * (10 + rnd(i) * 14)) % (H + 80)) + 40; s += `<circle cx="${n1(x)}" cy="${n1(y)}" r="${n1(4 + rnd(i + 20) * 8)}" fill="#fff" opacity=".05"/>`; }
    glows.forEach((g, i) => { s += `<ellipse cx="${g.x}" cy="${g.y}" rx="${g.r}" ry="${g.r * 1.25}" fill="url(#uiGl${id}${i})"/>`; });
    return s;
  };
  function brandSting(c, o = {}) {
    const t = c.t - (o.t0 || 0), d = o.d || .5; if (t < 0 || t >= d) return '';
    const kin = eo(t / .1), kout = eio((t - (d - .17)) / .17), x = (1 - kin) * -1200 + kout * 1300;
    return G(x, 0, 1, 0, G(540, 380, 1, -4, `<rect x="-760" y="-150" width="1520" height="300" fill="${S}"/><rect x="-760" y="-150" width="1520" height="14" fill="${U.brand}"/><rect x="-760" y="136" width="1520" height="14" fill="${U.brand}"/>`) + wordmark(540, 392, .8, { k: clamp(t / .16) }));
  }
  function endCard(c, o = {}) {
    const t = c.t - (o.t0 || 0); if (t < 0) return '';
    const next = o.next || '', when = o.when || 'TOMORROW', ops = [o.a, o.b].filter(Boolean);
    let s = uiBg(c, [{ x: 540, y: 600, r: 520, col: U.brand, op: .16 }], 'E') + wordmark(540, 560, 1.45, { k: clamp(t / .5), t });
    if (next) {
      const k = eo((t - .3) / UI.dur.in), nw = textW(next, 120, 'cap', 2) + 72, ww = textW(when, 96, 'cap', 2), tw = nw + 30 + ww;
      s += qc('hud', G(540, 920 + (1 - k) * 40, 1, 0, qcBox(-tw / 2, -84, tw, 168) + uiPanel(-tw / 2, -80, nw, 160, { fill: U.brand, r: UI.r.m, sw: UI.sw.box }) + uiT(next, -tw / 2 + nw / 2, 0, 120, S, { ls: 2 }) + uiT(when, -tw / 2 + nw + 30, 0, 96, '#fff', { anchor: 'start', ls: 2, sw: 16 }), k), next + ' ' + when);
    }
    if (ops.length === 2) {
      const k = eo((t - .5) / UI.dur.in), items = [{ plate: ops[0].word, col: ops[0].col, size: 56 }, { t: 'OR', size: 40, fill: U.mist }, { plate: ops[1].word, col: ops[1].col, size: 56 }];
      s += qc('hud', uiChip(items, { x: 540, y: 1066 + (1 - k) * 30, anchor: 'middle', op: k, raw: 1, h: 104 }) + G(540, 1222, 1, 0, uiT(o.cta || 'COMMENT ONE WORD', 0, 0, 48, '#fff', { ls: 3 }), eo((t - .65) / UI.dur.in)), ops[0].word + ' OR ' + ops[1].word);
    }
    return s;
  }

  // ---------- chips ----------
  // items laid out on one row; returns the chip with its top-left at (x, y) (anchor start), centred (middle) or right-aligned (end)
  function uiChip(items, o = {}) {
    const h = o.h || UI.chipH, pad = 22; let x = pad, row = '';
    items.forEach((it, i) => {
      if (i) x += it.gap == null ? 16 : it.gap;
      if (it.plate != null) { const size = it.size || 42, ph = Math.round(size * 1.3), w = textW(it.plate, size, 'cap', 1) + 36; row += `<rect x="${n1(x)}" y="${h / 2 - ph / 2}" width="${n1(w)}" height="${ph}" rx="${UI.r.s}" fill="${it.col || U.brand}" stroke="${S}" stroke-width="${UI.sw.thin}"/>` + uiT(it.plate, x + w / 2, h / 2, size, S, { ls: 1 }); x += w; }
      else if (it.icon) { const k = o.raw ? 1 : .72, w = (ICON_W[it.icon] || 22) * k; row += G(x + w / 2, h / 2, k, 0, uiIcon(it.icon, it.col)); x += w; }
      else { const size = it.size || 40, w = textW(it.t, size, it.font || 'cap', 1); row += uiT(it.t, x, h / 2, size, it.fill || '#fff', { anchor: 'start', ls: 1, font: it.font }); x += w; }
    });
    const w = x + pad, ax = o.anchor === 'middle' ? -w / 2 : o.anchor === 'end' ? -w : 0, k = o.k == null ? 1 : o.k;
    const inner = G((o.x || 0) + ax, o.y == null ? UI.chipY : o.y, 1, 0, qcBox(0, 0, w, h) + (o.raw ? uiPanel(0, 0, w, h) : `<rect width="${n1(w)}" height="${h}" rx="${h / 2}" fill="${U.panel}" opacity=".66"/>`) + row, o.op == null ? 1 : o.op);
    return o.raw ? inner : qc('text', inner, items.map(it => it.plate || it.t || '').filter(Boolean).join(' '));
  }
  // in / hold / out envelope shared by the chips: { k: 0..1 position, op: opacity } or null when it is not on screen
  const chipEnv = (t, t0, hold) => { const a = t - t0, b = a - UI.dur.in - hold; if (a < 0 || b >= UI.dur.out) return null; return { k: eo(a / UI.dur.in), out: clamp(b / UI.dur.out) }; };
  function recapChip(c, o = {}) {
    const e = chipEnv(c.t, o.t0 == null ? .15 : o.t0, o.hold == null ? 2.6 : o.hold); if (!e) return '';
    const items = [{ t: 'DAY ' + o.day, size: 34, fill: '#fff' }, { t: o.label || 'YOU VOTED', size: 28, fill: U.mist, gap: 16 }, { plate: o.word, col: o.col, gap: 12, size: 32 }];
    return uiChip(items, { x: UI.edge - (1 - e.k) * 14, y: UI.chipY + (o.row || 0) * UI.chipStep, op: Math.min(e.k, 1 - e.out) });
  }
  function statToast(c, o = {}) {
    const e = chipEnv(c.t, o.t0 || 0, o.hold == null ? 1.8 : o.hold); if (!e) return '';
    const text = String(o.text || ''), m = text.match(/^([+\-−]\s?\d+[%]?)\s*(.*)$/), lv = text.match(/^([^:]+):\s*(.+)$/); let items;
    if (m) { const up = m[1][0] === '+', col = o.col || (up ? U.good : U.bad); items = [{ icon: up ? 'up' : 'down', col }, { t: m[1], size: 36, fill: col, gap: 10 }].concat(m[2] ? [{ t: m[2], size: 30, gap: 12 }] : []); }
    else if (lv) items = [{ icon: 'dot', col: o.col || U.brand }, { t: lv[1], size: 28, fill: U.mist, gap: 12 }, { t: lv[2], size: 34, fill: o.col || U.brand, gap: 12 }];
    else items = [{ t: text, size: 32 }];
    const left = o.side === 'left', dx = (1 - e.k) * 14;
    return uiChip(items, { x: left ? UI.edge - dx : W - UI.edge + dx, y: UI.chipY + (o.row || 0) * UI.chipStep, anchor: left ? 'start' : 'end', op: Math.min(e.k, 1 - e.out) });
  }

  // ---------- top bar ----------
  // Two small translucent pills in the top corners: "DAY 3/30" on the left, the glow-up meter and its number on the right.
  // No outline, no shadow, no mascot: readable when looked at, quiet otherwise. Nothing moves unless the value changes.
  function hud(o = {}) {
    const B = UI.hud, cy = B.y + B.h / 2, glow = clamp((o.glow || 0) / 100), pulse = o.pulse || 0, day = String(o.day), of = o.of || 30, r = B.h / 2;
    const pill = (x, w) => `<rect x="${n1(x)}" y="${B.y}" width="${n1(w)}" height="${B.h}" rx="${r}" fill="${U.panel}" opacity=".62"/>`;
    // day
    const wd = textW('DAY', 28, 'cap', 2), wn = textW(day, 40, 'cap'), wo = textW('/' + of, 28, 'cap'), lw = 22 + wd + 10 + wn + 6 + wo + 22; let x = B.x + 22;
    let s = pill(B.x, lw) + uiT('DAY', x, cy, 28, U.mist, { anchor: 'start', ls: 2 }); x += wd + 10;
    s += uiT(day, x, cy, 40, '#fff', { anchor: 'start' }); x += wn + 6;
    s += uiT('/' + of, x, cy + 4, 28, U.mist, { anchor: 'start' });
    // glow-up: label, slim meter, number (the number has a fixed slot so nothing shifts while it counts)
    const wl = textW('GLOW-UP', 28, 'cap', 2), mw = 150, mh = 10, wp = textW('100%', 40, 'cap'), rw = 22 + wl + 14 + mw + 12 + wp + 20, rx = B.x + B.w - rw, mx = rx + 22 + wl + 14, my = cy - mh / 2;
    s += pill(rx, rw) + uiT('GLOW-UP', rx + 22, cy, 28, U.mist, { anchor: 'start', ls: 2 });
    s += `<rect x="${n1(mx)}" y="${n1(my)}" width="${mw}" height="${mh}" rx="${mh / 2}" fill="#fff" opacity=".22"/><rect x="${n1(mx)}" y="${n1(my)}" width="${n1(Math.max(glow * mw, mh))}" height="${mh}" rx="${mh / 2}" fill="${U.good}"/>`
      + (pulse > 0 ? `<rect x="${n1(mx)}" y="${n1(my)}" width="${n1(Math.max(glow * mw, mh))}" height="${mh}" rx="${mh / 2}" fill="#fff" opacity="${(pulse * .5).toFixed(2)}"/>` : '');
    s += uiT(Math.round(o.glow || 0) + '%', B.x + B.w - 20, cy, 40, U.good, { anchor: 'end' });
    return s;
  }
  // what the stage draws at this instant of scene c (c.i = scene index): the bar (data-qc="hud") and, after a change, its toast
  function hudAt(c) {
    if (c.ep.format === 'arcade') return hudArcade(c);
    const ep = c.ep, i = c.i, es = ep.scenes[i] || {}, idx = id => ep.scenes.findIndex(s => s.id === id);
    const from = ep.hudFrom ? idx(ep.hudFrom) : 0; if (i < from || es.nohud) return '';
    const gl = ep.glow || [0, 0], gi = ep.glowAt ? idx(ep.glowAt) : -1; let g = gl[0], pulse = 0, toast = '';
    if (gi >= 0 && i > gi) g = gl[1];
    if (gi === i) {
      const g0 = es.glowWord ? c.w(es.glowWord) : .35, a = c.t - g0, d = gl[1] - gl[0];
      g = lerp(gl[0], gl[1], eio(a / UI.dur.count)); pulse = a > 0 && a < UI.dur.pulse ? Math.sin(Math.PI * a / UI.dur.pulse) : 0;
      if (d && a > .15 && a < .15 + UI.dur.toast) {
        const b = a - .15, k = eo(b / UI.dur.in), out = clamp((b - UI.dur.toast + UI.dur.out) / UI.dur.out), txt = (d > 0 ? '+' : '−') + Math.abs(d) + '%', w = textW(txt, 34, 'cap', 1) + 44, B = UI.hud, col = d > 0 ? U.good : U.bad;
        toast = qc('text', G(B.x + B.w - w, B.y + B.h + 10 + (1 - k) * 12, 1, 0, qcBox(0, 0, w, 50) + `<rect width="${n1(w)}" height="50" rx="25" fill="${U.panel}" opacity=".62"/>` + uiT(txt, w / 2, 25, 34, col, { ls: 1 }), Math.min(k, 1 - out)), txt);
      }
    }
    let enter = 1;
    if (ep.hudFrom) { if (i === from) enter = eo((c.t - (es.hudWord ? c.w(es.hudWord) : 0)) / .4); } else if (c.T < .3) enter = eo(c.T / .3);
    const day = ep.day != null ? ep.day : 31 - (ep.daysLeft || 30);
    if (enter <= 0) return '';
    return `<g data-qc="hud" data-txt="top bar" opacity="${enter.toFixed(2)}">${hud({ day, glow: g, pulse })}</g>` + toast;
  }

  // ---------- cards ----------
  function timeCard(c, o = {}) {
    if (typeof o === 'string') o = { text: o };
    const t = c.t - (o.t0 || 0); if (t < 0 || (o.d && t >= o.d)) return '';
    const text = o.text || 'ONE HOUR LATER', k = eo(t / .22), sweep = eio(t / .7), size = fitSize(text, 770, 124, 'cap', 4), tw = textW(text, size, 'cap', 4), ul = eo((t - .15) / .35);
    const ticks = Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6, r0 = i % 3 ? 150 : 138; return L(`M${n1(Math.sin(a) * 170)},${n1(-Math.cos(a) * 170)} L${n1(Math.sin(a) * r0)},${n1(-Math.cos(a) * r0)}`, S, i % 3 ? 8 : 12); }).join('');
    const clock = `<circle r="196" cy="12" fill="${S}" opacity=".45"/>` + C(0, 0, 196, '#fff', 12) + ticks + G(0, 0, 1, sweep * 360, L('M0,18 V-140', U.bad, 12)) + G(0, 0, 1, 60 + sweep * 30, L('M0,0 V-92', S, 18)) + C(0, 0, 16, S, 0);
    return uiBg(c, [{ x: 540, y: 700, r: 520, col: U.brand, op: .12 }]) + G(540, 700, .9 + .1 * k, 0, clock, k)
      + qc('hud', G(540, 1060 + (1 - k) * 30, 1, 0, qcBox(-tw / 2 - 10, -size * .5, tw + 20, size * 1.05) + uiT(text, 0, 0, size, U.brand, { ls: 4, sw: size * .2 }) + `<rect x="${n1(-tw / 2 * ul)}" y="${n1(size * .62)}" width="${n1(tw * ul)}" height="12" rx="6" fill="#fff"/>`, k), text);
  }
  const laterCard = (c, txt) => timeCard(c, { text: txt });
  function titleCard(c, o = {}) {
    const t = c.t, day = o.day, of = o.of || 30, k = eo(t / .3), dw = textW('DAY', 150, 'cap', 6), nw = textW(String(day), 330, 'cap'), tw = dw + 30 + nw;
    let dots = ''; for (let i = 0; i < of; i++) { const done = i < day - 1, now = i === day - 1, kk = eo((t - .2 - i * .012) / .2), col = i % 10, row = Math.floor(i / 10); dots += G(-9 * 43 + col * 86, row * 74, kk * (now ? 1 + .12 * Math.sin(Math.PI * clamp((t - .7) / .6)) : 1), 0, C(0, 0, now ? 30 : 24, now ? U.brand : done ? U.good : U.track, UI.sw.thin) + (done ? L('M-8,1 l6,6 l10,-12', S, 5) : '')); }
    let s = uiBg(c, [{ x: 540, y: 640, r: 560, col: U.brand, op: .14 }]);
    s += qc('hud', G(540, 560 + (1 - k) * 40, 1, 0, qcBox(-tw / 2, -130, tw, 410) + uiT('DAY', -tw / 2, 20, 150, '#fff', { anchor: 'start', ls: 6, sw: 26 }) + uiT(String(day), tw / 2, 0, 330, U.brand, { anchor: 'end', sw: 44 }) + uiT('OF ' + of, 0, 228, 72, U.mist, { ls: 8 }), k), 'DAY ' + day + ' OF ' + of);
    s += G(540, 890, 1, 0, dots);
    if (o.sub) s += qc('hud', G(540, 1150, 1, 0, uiT(o.sub, 0, 0, 56, '#fff', { ls: 2, maxW: 900 }), eo((t - .4) / .3)), o.sub);
    if (o.who) s += G(540, 1800, .8 * eo((t - .15) / .3), 0, o.who);
    return s;
  }
  const dayCard = (c, day, c1, c2, who) => titleCard(c, { day, who });

  // ---------- decision screen ----------
  // wrap, then narrow the box while the number of lines stays the same: no orphan word on the last line
  const balance = (txt, size, font, maxW) => { let lines = wrapText(txt, size, font, maxW); if (lines.length < 2) return lines; for (let w = maxW - 20; w > maxW * .45; w -= 20) { const l = wrapText(txt, size, font, w); if (l.length > lines.length) break; lines = l; } return lines; };
  const VOTE = { top: 280, cardY: 372, cardW: 480, cardH: 778, ax: 44, bx: 556, headH: 156, subH: 104, rulesY: 1214 };
  // 0..1 over the whole decision sequence (EP.voteFrom .. the end of the episode)
  const voteProg = (c, stage) => { try { if (typeof TIMING !== 'undefined' && TIMING.scenes) { const sc = TIMING.scenes, a = sc.findIndex(s => s.id === (c.ep.voteFrom || 'choice')); if (a >= 0) return clamp((c.T - sc[a].start) / (sc[sc.length - 1].end - sc[a].start)); } } catch (e) { /* fall through */ } return clamp((stage + clamp(c.p)) / 4); };
  function vote(c, o, stage) {
    const t = c.t, A = o.a, B = o.b, V = VOTE, first = stage === 0;
    const tEnd = o.end === 0 || stage !== 3 ? Infinity : o.endAt != null ? o.endAt : c.end + .6, ending = t >= tEnd && (o.endAt != null || c.d - tEnd >= 1);
    const end = ending ? endCard(c, { next: o.next, when: o.when, a: A, b: B, cta: o.cta, t0: tEnd }) : '', ke = ending ? (t - tEnd) / .2 : 0;
    if (ke >= 1) return end;
    const litA = stage === 1 ? 1 : stage === 2 ? -1 : 0, litB = -litA;
    let s = uiBg(c, [{ x: V.ax + V.cardW / 2, y: 760, r: 420, col: A.col, op: litA > 0 || stage === 3 ? .3 : litA < 0 ? .06 : .16 }, { x: V.bx + V.cardW / 2, y: 760, r: 420, col: B.col, op: litB > 0 || stage === 3 ? .3 : litB < 0 ? .06 : .16 }]);
    // top line: the question, then the call to action (one QC block with the words and consequences of the two cards)
    let head = '', top = '';
    if (stage < 3) {
      const k = first ? eo(t / UI.dur.in) : 1, q = o.q || 'WHAT DOES OTIS FIX FIRST?', kw = textW('YOU DECIDE', 30, 'cap', 3) + 40;
      top = q; head = G(540, V.top - (1 - k) * 30, 1, 0, qcBox(-470, -66, 940, 132) + `<rect x="${n1(-kw / 2)}" y="-66" width="${n1(kw)}" height="46" rx="23" fill="${U.brand}" stroke="${S}" stroke-width="${UI.sw.thin}"/>` + uiT('YOU DECIDE', 0, -43, 30, S, { ls: 3 }) + uiT(q, 0, 28, 66, '#fff', { ls: 2, maxW: 940, sw: 12 }), k);
    } else {
      const cta = o.cta || 'COMMENT ONE WORD', k = eo(t / UI.dur.in), tw = textW(cta, 78, 'cap', 2), w = tw + 150, beat = 1 + .018 * Math.sin(c.T * 4.2);
      top = cta; head = G(540, V.top, (.9 + .1 * k) * beat, 0, qcBox(-w / 2, -62, w, 124) + uiPanel(-w / 2, -62, w, 124, { fill: U.brand, r: UI.r.l, sw: UI.sw.box }) + G(-w / 2 + 68, 2, 1, 0, P('M-34,-30 h68 a12,12 0 0 1 12,12 v30 a12,12 0 0 1 -12,12 h-36 l-20,20 v-20 h-12 a12,12 0 0 1 -12,-12 v-30 a12,12 0 0 1 12,-12Z', '#fff', UI.sw.line) + C(-16, -3, 5, S, 0) + C(0, -3, 5, S, 0) + C(16, -3, 5, S, 0)) + uiT(cta, -w / 2 + 122, 0, 78, S, { anchor: 'start', ls: 2 }), k);
    }
    // option cards
    const card = (O, x0, lit, key, delay) => {
      const k = first ? eo((t - delay) / .35) : 1; if (k <= 0) return '';
      const cw = V.cardW, ch = V.cardH, on = lit > 0, dim = lit < 0, sc = on ? 1.03 : dim ? .975 : 1, hh = V.headH, iy = hh + V.subH, ih = ch - iy - 14, ill = O.ill || {};
      const size = fitSize(O.word, cw - 70, 132, 'cap', 3), lines = balance(O.sub || '', 38, 'ui', cw - 44).slice(0, 2), lh = 44;
      const pulse = stage === 3 ? .5 + .5 * Math.sin(c.T * 4.2 + (key === 'A' ? 0 : Math.PI)) : 0;
      let g = uiPanel(0, 0, cw, ch, { r: UI.r.l, fill: U.card, sw: UI.sw.box });
      // picture
      g += `<clipPath id="uiV${key}"><rect x="14" y="${iy}" width="${cw - 28}" height="${ih}" rx="${UI.r.m}"/></clipPath><rect x="14" y="${iy}" width="${cw - 28}" height="${ih}" rx="${UI.r.m}" fill="${mixHex(U.card, O.col, .3)}"/>`
        + `<g clip-path="url(#uiV${key})"><circle cx="${cw / 2}" cy="${iy + ih * .56}" r="${ih * .42}" fill="${mixHex(U.card, O.col, .5)}"/>${O.draw ? G(cw / 2, iy + ih + 232 + (ill.y || 0), ill.s || .62, 0, O.draw(c)) : ''}</g>`
        + `<rect x="14" y="${iy}" width="${cw - 28}" height="${ih}" rx="${UI.r.m}" fill="none" stroke="${S}" stroke-width="${UI.sw.line}"/>`;
      if (O.icon) g += G(74, iy + 60, 1, 0, C(0, 0, 50, '#fff', UI.sw.line) + G(0, 0, .56, 0, O.icon(c)));
      // word + consequence
      g += `<path d="M0,${hh} V${UI.r.l} a${UI.r.l},${UI.r.l} 0 0 1 ${UI.r.l},${-UI.r.l} H${cw - UI.r.l} a${UI.r.l},${UI.r.l} 0 0 1 ${UI.r.l},${UI.r.l} V${hh}Z" fill="${O.col}" stroke="${S}" stroke-width="${UI.sw.box}" stroke-linejoin="round"/>`
        + qcBox(20, 14, cw - 40, hh + V.subH - 24) + uiT(O.word, cw / 2, hh / 2 + 2, size, S, { ls: 3 })
        + lines.map((l, j) => uiT(l, cw / 2, hh + 8 + V.subH / 2 + (j - (lines.length - 1) / 2) * lh, 38, '#fff', { font: 'ui' })).join('');
      if (dim) g += `<rect x="0" y="0" width="${cw}" height="${ch}" rx="${UI.r.l}" fill="${U.panel}" opacity=".58"/>`;
      if (on || pulse > 0) g += `<rect x="-11" y="-11" width="${cw + 22}" height="${ch + 22}" rx="${UI.r.l + 10}" fill="none" stroke="${on ? '#fff' : O.col}" stroke-width="7" opacity="${on ? 1 : (pulse * .8).toFixed(2)}"/>`;
      return G(x0 + cw / 2, V.cardY + ch / 2 + (1 - k) * 90, sc, 0, G(-cw / 2, -ch / 2, 1, 0, g), k);
    };
    s += qc('hud', qcBox(V.ax + 20, V.top - 66, V.bx + V.cardW - V.ax - 40, V.cardY + V.headH + V.subH - 10 - V.top + 66) + head + card(A, V.ax, litA, 'A', .1) + card(B, V.bx, litB, 'B', .22), top + ' ' + A.word + ' / ' + B.word);
    // OR medallion with the countdown ring
    const km = first ? eo((t - .4) / .25) : 1, pr = voteProg(c, stage), rr = 50, len = 2 * Math.PI * rr, tick = (c.T % 1), tk = 1 + .05 * Math.max(0, 1 - tick * 5);
    s += qc('hud', G(540, V.cardY + V.headH + V.subH + 250, km * tk, 0, C(0, 0, 60, U.panel, UI.sw.box) + `<circle r="${rr}" fill="none" stroke="${U.track}" stroke-width="9"/><circle r="${rr}" fill="none" stroke="${pr > .75 ? U.bad : U.brand}" stroke-width="9" stroke-linecap="round" stroke-dasharray="${n1(len * (1 - pr))} ${n1(len)}" transform="rotate(-90)"/>` + uiT('OR', 0, 1, 44, '#fff', { ls: 1 })), 'OR');
    // rules
    const kr = first ? eo((t - .55) / UI.dur.in) : 1, r1 = 'MOST VOTES WINS', r2 = 'EVERY CHANGE IS PERMANENT', rs = 34, w1 = textW(r1, rs, 'cap', 2), w2 = textW(r2, rs, 'cap', 2), rw = w1 + w2 + 54 + 56, rk = Math.min(1, 796 / rw);
    s += qc('hud', G(540, V.rulesY + (1 - kr) * 20, rk, 0, qcBox(-rw / 2, -38, rw, 76) + uiPanel(-rw / 2, -38, rw, 76, { r: 38 }) + uiT(r1, -rw / 2 + 28, 0, rs, U.brand, { anchor: 'start', ls: 2 }) + C(-rw / 2 + 28 + w1 + 27, 0, 6, U.line, 0) + uiT(r2, -rw / 2 + 28 + w1 + 54, 0, rs, '#fff', { anchor: 'start', ls: 2 }), kr), r1 + ' / ' + r2);
    if (ending) s += `<g opacity="${ke.toFixed(2)}">${end}</g>`;
    return s;
  }


  // =====================================================================================================
  // ARCADE FORMAT (EP.format = 'arcade'): the scoreboard, the YOU CHOSE card, the split vote screen. Opt-in: episodes without the
  // field keep the look above. Reference for episode authors:
  //
  // SCOREBOARD (drawn by the stage on every frame instead of the pills)
  //   Three dark rounded boxes, x 60-1020, y 150-266 (under the platform's own top row):  DAYS LEFT (yellow number) | MONEY (red when
  //   negative, with a red outline; green otherwise) | GLOW-UP (green number over a meter).
  //   EP.score = { days: 26, money: -224, glow: 19,                        the values at the start of the episode
  //                events: [{ at: 'sceneId', word: 'sixty' | t: seconds, money: -284 | glow: 25 | days: 25, note: '-$60 CHAD' }] }
  //   An event fires at that narrated word of that scene ('word#2' = second occurrence) or t seconds into it. The number counts to the
  //   new value in 0.6 s, the box bumps, and a toast with the difference (or `note`) hangs under the box for 1.5 s. Cue the sound in the
  //   script at the same word (hudtick / fill / kaching). Between events the board is perfectly still.
  //   GAG BARS  ART.$bars = c => [{ label: 'SWEAT', icon: 'drop' | 'arm' | 'heart' | 'fly' | 'bolt', k: 0..1, text: '99', col, kIn: 0..1 }]
  //   up to two temporary stat bars under the boxes (y 282-342, second row y 352-412) for the scene / moment the function returns them.
  //   scoreAt(ep, T) -> { days, money, glow, age: { money: seconds since its last change, ... } } for art that wants the numbers.
  //
  // choseCard(c, { word: 'GYM', label = 'YOU CHOSE:', icon: svg drawn round 0,0 (about 300 px), pre: svg shown there before the word lands, col = yellow, bg = ['#2447c9', '#2f5ae6'],
  //               t0 = 0, wordAt = t0 + .25 })      full-frame burst card with confetti: the label box drops in tilted, the word is stamped at
  //               wordAt (scene seconds), the icon pops under it. Reads in half a second: give the scene about 1.5 s.
  //               spin: ['TALK', 'GYM'] = while the narrator is still getting to the word, yesterday's options roll through the word
  //               slot like a slot machine (dim), slowing down into the stamp, so the box is never empty.
  // voteSplit(c, { title = 'COMMENT ONE WORD', a: { word, sub, draw: c => svg (origin at the feet), col, bg, s, tag }, b: {...},
  //                lit: 0 both | 1 a | 2 b, k: 0..1 entrance, footY = 1392, subSize = 36, orY = 806 })
  //               the two-colour decision screen: title pill y 372-456, the two words y 480-640, one consequence line under each
  //               (two lines at most), the OR badge on the dividing line, each side's character acting its option. Pop captions belong
  //               in the low position on this screen (scene cap: 'low').
  // =====================================================================================================
  const AR = { x: 60, y: 150, w: 300, h: 116, gap: 30, r: 20, fill: '#12111a', edge: '#2d2a44', barY: 282, barH: 60, barStep: 70, count: .6, toast: 1.5 };
  const money$ = v => (v < 0 ? '-' : '') + '$' + Math.abs(v).toFixed(2);
  const _scoreEv = new WeakMap();
  const scoreEvents = ep => { const tm = typeof TIMING !== 'undefined' ? TIMING : null; if (!tm || !tm.scenes) return []; let ev = _scoreEv.get(tm); if (ev && ev.ep === ep) return ev.list;
    const list = ((ep.score || {}).events || []).map(e => { const ts = tm.scenes.find(x => x.id === e.at); if (!ts) return null; let t = ts.start + (e.t || 0);
      if (e.word) { const [word, nth] = String(e.word).split('#'), lw = word.toLowerCase().replace(/[.,!?:;]+$/, ''), f = ts.words.filter(x => x.w.toLowerCase().replace(/[.,!?:;]+$/, '') === lw)[(+nth || 1) - 1]; if (!f) throw new Error('score event: no word "' + e.word + '" in ' + e.at); t = f.s + (e.t || 0); }
      return { ...e, T: t }; }).filter(Boolean).sort((a, b) => a.T - b.T);
    _scoreEv.set(tm, { ep, list }); return list; };
  function scoreAt(ep, T0) {
    const sc = ep.score || {}, out = { days: sc.days == null ? (ep.daysLeft || 30) : sc.days, money: sc.money || 0, glow: sc.glow == null ? ((ep.glow || [0])[0]) : sc.glow, age: {}, from: {}, to: {}, note: {} };
    for (const e of scoreEvents(ep)) { if (e.T > T0) break; for (const k of ['days', 'money', 'glow']) if (e[k] != null) { const a = T0 - e.T, prev = out.to[k] == null ? out[k] : out.to[k]; out.from[k] = prev; out.to[k] = e[k]; out.age[k] = a; out.note[k] = e.note; out[k] = lerp(prev, e[k], eio(a / AR.count)); } }
    return out;
  }
  const gagIcon = (kind, col) => kind === 'drop' ? P('M0,-20 Q17,2 12,12 Q0,26 -12,12 Q-17,2 0,-20Z', col || '#6fd3ff', 4)
    : kind === 'heart' ? G(0, 4, .34, 0, P('M0,30 C-70,-20 -40,-75 0,-40 C40,-75 70,-20 0,30Z', col || '#ff4d7e', 12))
    : kind === 'arm' ? P('M-18,12 q-4,-22 8,-30 l10,4 q-6,8 -2,14 q16,-6 22,8 q2,12 -12,12 h-18Z', col || '#f3c7a1', 4)
    : kind === 'bolt' ? P('M4,-22 L-12,4 H0 L-4,22 L14,-6 H2Z', col || '#ffd23f', 4)
    : kind === 'fly' ? E(-8, -6, 9, 5, '#dff4ff', 2.5, 'transform="rotate(-30 -8 -6)"') + E(8, -6, 9, 5, '#dff4ff', 2.5, 'transform="rotate(30 8 -6)"') + E(0, 3, 10, 8, '#2b2b3a', 3) + C(-4, 1, 2, '#ff5d5d', 0) + C(4, 1, 2, '#ff5d5d', 0)
    : kind === 'temp' ? R(-6, -22, 12, 30, 6, '#fff', 3) + C(0, 12, 10, col || '#ff5d5d', 3) + R(-2.5, -10, 5, 20, 2, col || '#ff5d5d', 0)          // Day 6: thermometer
    : kind === 'stink' ? L('M-12,18 q8,-8 0,-16 q-8,-8 0,-16 M2,18 q8,-8 0,-16 q-8,-8 0,-16 M16,18 q8,-8 0,-16 q-8,-8 0,-16', col || '#a6e05a', 5)   // Day 6: smell lines
    : C(0, 0, 10, col || U.brand, 4);
  function hudArcade(c) {
    const ep = c.ep, es = ep.scenes[c.i] || {}; if (es.nohud) return '';
    const st = scoreAt(ep, c.T), enter = 1, A = AR; let s = '', toasts = '';
    const box = (i, label, val, col, key, o = {}) => {
      const x = A.x + i * (A.w + A.gap), age = st.age[key], live = age != null && age < A.count + .25, bump = live ? Math.sin(Math.PI * clamp(age / .3)) : 0, flash = live ? clamp(1 - age / .5) : 0;
      let g = `<rect x="0" y="8" width="${A.w}" height="${A.h}" rx="${A.r}" fill="${S}" opacity=".45"/><rect width="${A.w}" height="${A.h}" rx="${A.r}" fill="${A.fill}" stroke="${o.edge || A.edge}" stroke-width="${o.edge ? 6 : 4}"/>`
        + (flash > 0 ? `<rect width="${A.w}" height="${A.h}" rx="${A.r}" fill="${col}" opacity="${(flash * .28).toFixed(2)}"/>` : '')
        + uiT(label, A.w / 2, 27, 28, '#fff', { ls: 2 });
      const vs = o.bar ? 54 : 62, vy = o.bar ? 66 : 74;
      g += G(A.w / 2, vy, 1 + .2 * bump, 0, uiT(val, 0, 0, vs, flash > .5 ? '#fff' : col, { ls: 1, maxW: A.w - 36 }));
      if (o.bar) { const bw = A.w - 48, kf = clamp(o.bar.k); g += `<rect x="24" y="96" width="${bw}" height="10" rx="5" fill="#2b2940"/><rect x="24" y="96" width="${n1(Math.max(10, bw * kf))}" height="10" rx="5" fill="${col}"/>` + (flash > 0 ? `<rect x="24" y="96" width="${n1(Math.max(10, bw * kf))}" height="10" rx="5" fill="#fff" opacity="${(flash * .7).toFixed(2)}"/>` : ''); }
      if (age != null && age > .05 && age < A.toast) { const d = st.to[key] - st.from[key], up = d > 0, good = key === 'days' ? !up : up, txt = st.note[key] || (key === 'money' ? (up ? '+' : '-') + '$' + Math.abs(d).toFixed(2) : (up ? '+' : '-') + Math.abs(d) + (key === 'glow' ? '%' : '')), tc = good ? U.good : '#ff4d5e';
        const k = eo((age - .05) / .18), out = clamp((age - A.toast + .25) / .25), tw = textW(txt, 44, 'cap', 1) + 40;
        toasts += qc('hud', G(x + A.w / 2, A.y + A.h + 14 + age * 14, .8 + .2 * k, 0, qcBox(-tw / 2, 0, tw, 62) + `<rect x="${n1(-tw / 2)}" y="0" width="${n1(tw)}" height="62" rx="14" fill="${A.fill}" stroke="${tc}" stroke-width="5"/>` + uiT(txt, 0, 31, 44, tc, { ls: 1 }), Math.min(k, 1 - out)), txt); }
      return G(x, A.y, 1, 0, g);
    };
    const neg = st.money < -.004;
    s += box(0, 'DAYS LEFT', String(Math.round(st.days)), U.brand, 'days') + box(1, 'MONEY', money$(st.money), neg ? '#ff4d5e' : U.good, 'money', { edge: neg ? '#ff4d5e' : null }) + box(2, 'GLOW-UP', Math.round(st.glow) + '%', '#5fe36a', 'glow', { bar: { k: st.glow / 100 } });
    let out = `<g data-qc="hud" data-txt="scoreboard" transform="translate(0 ${n1(-(1 - enter) * 300)})">${qcBox(A.x, A.y, 3 * A.w + 2 * A.gap, A.h)}${s}</g>` + toasts;
    // temporary stat bars for a gag
    const bars = (typeof ART !== 'undefined' && ART.$bars ? ART.$bars(c) || [] : []).filter(Boolean).slice(0, 2);
    bars.forEach((b, i) => { const kIn = b.kIn == null ? 1 : clamp(b.kIn); if (kIn <= 0) return; const w = 3 * A.w + 2 * A.gap, y = A.barY + i * A.barStep, col = b.col || '#ff4d5e', lw = textW(b.label, 32, 'cap', 1), vw = b.text == null ? 0 : textW('0'.repeat(String(b.text).length), 32, 'cap', 1) + 22, x0 = 26 + (b.icon ? 44 : 0) + lw + 22, bw = w - x0 - vw - 26, kf = clamp(b.k);
      out += qc('hud', G(A.x, y - (1 - eo(kIn)) * 30, 1, 0, qcBox(0, 0, w, A.barH) + `<rect x="0" y="6" width="${w}" height="${A.barH}" rx="${A.barH / 2}" fill="${S}" opacity=".45"/><rect width="${w}" height="${A.barH}" rx="${A.barH / 2}" fill="${A.fill}" stroke="${A.edge}" stroke-width="4"/>`
        + (b.icon ? G(46, A.barH / 2, 1, 0, gagIcon(b.icon, b.iconCol)) : '') + uiT(b.label, 26 + (b.icon ? 44 : 0), A.barH / 2, 32, '#fff', { anchor: 'start', ls: 1 })
        + `<rect x="${n1(x0)}" y="${A.barH / 2 - 8}" width="${n1(bw)}" height="16" rx="8" fill="#2b2940"/><rect x="${n1(x0)}" y="${A.barH / 2 - 8}" width="${n1(Math.max(kf > 0 ? 16 : 0, bw * kf))}" height="16" rx="8" fill="${col}"/>`
        + (b.text == null ? '' : uiT(String(b.text), w - 24, A.barH / 2, 32, b.textCol || col, { anchor: 'end', ls: 1 })), eo(kIn)), b.label + ' bar'); });
    return out;
  }
  // confetti burst: n pieces thrown from (x, y) at time 0, pure function of t
  const confettiBurst = (t, x, y, n = 70, seed = 0) => { if (t <= 0) return ''; let s = ''; const cols = ['#ffd23f', '#ff5d5d', '#7fd8ff', '#9be564', '#ff8fc7', '#fff'];
    for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (rnd(i + seed) - .5) * 3.6, v = 900 + rnd(i + seed + 40) * 1500, dr = 1.6, tt = (1 - Math.exp(-t * dr)) / dr, px = x + Math.cos(a) * v * tt, py = y + Math.sin(a) * v * tt + 900 * t * t, op = clamp(2.2 - t);
      if (op <= 0 || py > H + 60) continue; const w = 18 + rnd(i + seed + 7) * 16, fl = Math.abs(Math.cos(t * (5 + rnd(i) * 7) + i)); s += `<rect x="${n1(-w / 2)}" y="${n1(-w * .7 * fl)}" width="${n1(w)}" height="${n1(w * 1.4 * fl + 3)}" rx="4" fill="${cols[i % 6]}" stroke="${S}" stroke-width="3" opacity="${op.toFixed(2)}" transform="translate(${n1(px)} ${n1(py)}) rotate(${n1(t * 300 * (rnd(i + 3) - .5) + i * 47)})"/>`; }
    return s; };
  function choseCard(c, o = {}) {
    const t = c.t - (o.t0 || 0); if (t < 0) return '';
    const bg = o.bg || ['#2447c9', '#2f5ae6'], col = o.col || U.brand, label = o.label || 'YOU CHOSE:', word = o.word || '', wAt = (o.wordAt == null ? (o.t0 || 0) + .25 : o.wordAt) - (o.t0 || 0), tw = t - wAt;
    const spin = o.spin || null, lw = textW(label, 84, 'cap', 2), ww = Math.max(textW(word, 170, 'cap', 4), ...(spin || []).map(x => textW(x, 170, 'cap', 4))), w = Math.max(lw, ww) + 110, h = 330, k = t >= .22 ? 1 : back(t / .22), stamp = tw < 0 ? 0 : tw >= .16 ? 1 : eo(tw / .16), sh = tw > 0 && tw < .3 ? Math.sin(tw * 90) * 9 * (1 - tw / .3) : 0;
    let s = burst(540, 940, bg[0], bg[1], c.T * 1.5, 16);
    s += confettiBurst(tw, 540, 900, 80) + confettiBurst(tw - .12, 180, 1300, 34, 200) + confettiBurst(tw - .2, 900, 1300, 34, 300);
    if (o.pre && tw < 0) s += G(540, 1010, 1, 0, o.pre);                                   // what is on the card before the word lands (a roulette of the options)
    if (o.icon) { const ki = tw < 0 ? 0 : tw >= .3 ? 1 : back(tw / .3); s += G(540, 1010 + (1 - ki) * 60, ki * (1 + .03 * Math.sin(c.T * 7)), Math.sin(c.T * 3.2) * 6 - 14, o.icon); }
    s += qc('hud', G(540 + sh, 620, k, -5, qcBox(-w / 2, -h / 2, w, h) + `<rect x="${n1(-w / 2)}" y="${-h / 2 + 14}" width="${n1(w)}" height="${h}" rx="26" fill="${S}" opacity=".5"/><rect x="${n1(-w / 2)}" y="${-h / 2}" width="${n1(w)}" height="${h}" rx="26" fill="#15131f" stroke="${col}" stroke-width="9"/>`
      + uiT(label, 0, -82, 84, '#fff', { ls: 2 }) + (stamp > 0 ? G(0, 62, 1 + 1.3 * (1 - stamp), 0, uiT(word, 0, 0, 170, col, { ls: 4 }), Math.min(1, stamp * 2))
        : spin && t > .12 ? (() => { const per = .14, back0 = -tw / per, n = Math.ceil(back0), iw = Math.max(0, spin.indexOf(word)), i = iw + n - 1 + spin.length, kk = 1 - (back0 % 1 || 1); return `<clipPath id="ccSpin"><rect x="${n1(-w / 2 + 12)}" y="-36" width="${n1(w - 24)}" height="190"/></clipPath><g clip-path="url(#ccSpin)">` + G(0, 62 + (kk < .35 ? (kk / .35 - 1) * 150 : 0), 1, 0, uiT(spin[i % spin.length], 0, 0, 170, '#fff', { ls: 4 }), .55) + (kk < .35 ? G(0, 62 + kk / .35 * 150, 1, 0, uiT(spin[(i + 1) % spin.length], 0, 0, 170, '#fff', { ls: 4 }), .55) : '') + '</g>'; })() : '')), label + ' ' + word);
    if (tw > 0 && tw < .14) s += `<rect width="${W}" height="${H}" fill="#fff" opacity="${(.55 * (1 - tw / .14)).toFixed(2)}"/>`;
    return s;
  }
  function voteSplit(c, o = {}) {
    const A = { col: '#5db8ff', bg: '#1f3f96', ...o.a }, B = { col: '#62e07a', bg: '#1d7a40', ...o.b }, k = o.k == null ? 1 : clamp(o.k), lit = o.lit || 0, footY = o.footY || 1392, title = o.title || 'COMMENT ONE WORD', g = c.T;
    const streaks = (x0, id) => { let d = ''; for (let i = 0; i < 16; i++) { const x = x0 + ((i * 97 + g * 26) % 640) - 60, y = (i * 263) % 1900; d += `M${n1(x)},${y} l-70,230 `; } return `<clipPath id="vs${id}"><rect x="${x0}" y="0" width="540" height="${H}"/></clipPath><path d="${d}" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".07" clip-path="url(#vs${id})"/>`; };
    let s = `<rect width="540" height="${H}" fill="${A.bg}"/><rect x="540" width="540" height="${H}" fill="${B.bg}"/>` + streaks(0, 'a') + streaks(540, 'b')
      + `<ellipse cx="270" cy="${footY - 330}" rx="250" ry="430" fill="#fff" opacity="${lit === 2 ? .03 : .09}"/><ellipse cx="810" cy="${footY - 330}" rx="250" ry="430" fill="#fff" opacity="${lit === 1 ? .03 : .09}"/>`;
    const side = (O, cx, on, off, i) => { const kk = eo(clamp(k * 1.6 - i * .3)), size = fitSize(O.word, 440, 156, 'cap', 3), ss = o.subSize || 36, lines = wrapText(O.sub || '', ss, 'cap', 470).slice(0, 2), beat = on ? 1.06 + .03 * Math.sin(g * 9) : 1;
      let r = `<ellipse cx="${cx}" cy="${footY + 6}" rx="190" ry="26" fill="#0b0a1a" opacity=".35"/>` + (O.draw ? `<g clip-path="url(#vs${i ? 'b' : 'a'})">` + G(cx, footY, (O.s || .74) * (on ? 1.04 : 1), 0, O.draw(c)) + '</g>' : '');   // each figure stays in its own half
      if (off) r += `<rect x="${cx - 270}" y="0" width="540" height="${H}" fill="#0b0a1a" opacity=".38"/>`;
      r += qc('hud', G(cx, 566 - (1 - kk) * 60, 1, 0, qcBox(-250, -96, 500, 96 + 50 + lines.length * (ss + 10)) + G(0, 0, beat, 0, uiT(O.word, 0, 10, size, S, { ls: 3, sw: size * .2 }) + uiT(O.word, 0, 0, size, O.col, { ls: 3, sw: size * .16 }))
        + lines.map((l, j) => uiT(l, 0, 122 + (ss - 36) * .4 + j * (ss + 10), ss, '#fff', { ls: 1, sw: 9 })).join(''), kk * (off ? .6 : 1)), O.word + ': ' + (O.sub || ''));
      if (O.tag) r += O.tag;
      return r; };
    s += side(A, 270, lit === 1, lit === 2, 0) + side(B, 810, lit === 2, lit === 1, 1);
    s += `<path d="M540,0 V${H}" stroke="${S}" stroke-width="14"/><path d="M540,0 V${H}" stroke="${U.brand}" stroke-width="5"/>`;
    const tw = textW(title, 58, 'cap', 2) + 90, kt = eo(clamp(k * 2));
    s += qc('hud', G(540, 414 - (1 - kt) * 80, 1 + .012 * Math.sin(g * 5), 0, qcBox(-tw / 2, -42, tw, 84) + `<rect x="${n1(-tw / 2)}" y="-34" width="${n1(tw)}" height="84" rx="42" fill="${S}" opacity=".5"/><rect x="${n1(-tw / 2)}" y="-42" width="${n1(tw)}" height="84" rx="42" fill="#15131f" stroke="${U.brand}" stroke-width="6"/>` + uiT(title, 0, 0, 58, U.brand, { ls: 2 }), kt), title);
    s += G(540, o.orY || 806, eo(clamp(k * 2 - .6)) * (1 + .05 * Math.max(0, 1 - (g % 1) * 5)), 0, C(0, 0, 50, '#15131f', 6, `stroke="${U.brand}"`) + uiT('OR', 0, 1, 44, '#fff', { ls: 1 }));
    return s;
  }

  Object.assign(typeof window !== 'undefined' ? window : globalThis, { scoreAt, hudArcade, choseCard, voteSplit, confettiBurst, money$ });
  Object.assign(typeof window !== 'undefined' ? window : globalThis, { UI, uiT, uiPanel, uiChip, uiBg, chaosMark, wordmark, brandSting, endCard, recapChip, statToast, hud, hudAt, timeCard, laterCard, titleCard, dayCard, vote });
})();
