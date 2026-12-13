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

  Object.assign(typeof window !== 'undefined' ? window : globalThis, { UI, uiT, uiPanel, uiChip, uiBg, chaosMark, wordmark, brandSting, endCard, recapChip, statToast, hud, hudAt, timeCard, laterCard, titleCard, dayCard, vote });
})();
