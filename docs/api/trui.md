# trui.js — the translator's graphic language (film 2)

`src/engine/trui.js` · 2-D only (no meshes) · catalogue: `img/trui_1.jpg` (widgets), `img/trui_2.jpg` + `img/trui_3.jpg` (screens)
· gallery: `src/shots/gallery_trui.js`

```js
import { say, raw, chip, listen, wave, codas, subtitle, lineup, pawStamp, fact,          // overlay widgets
         drawSpecies, SPECIES, paw, pigeonScript, drawAppIcon, drawChip, drawWave,       // ctx helpers
         drawStore, drawLive, drawLangs, drawUpdate, drawTranscript, drawChat, drawMenu, drawXray, drawDictionary,
         drawFlashcard, drawDeal, drawInvoice, drawPigeonSign, drawBrow } from '../engine/trui.js';   // screen painters
```

Same conventions as `ui.js` (which is untouched; colours come from its `UI` palette):

- **Widgets** `name(S, t, opts)` — call every frame inside `update`. Frame = 1920×1080 px, `t` = seconds since the shot
  started, `t0` = appears, `t1` = starts to leave (omit = stays). Pure functions of `t`. Text: Inter 900, write it lowercase.
- **`at`** = `[px, py]` pixels, `[x, y, z]` world or a `Vector3` (`dog.headWorld(0, 0.27, 0)`), projected when drawn, so
  the widget follows a moving animal. Where both exist, `x, y` (pixels) is the alternative to `at`.
- **Painters** `(ctx, canvasW, canvasH, opts)` paint a whole canvas in virtual units (portrait = 400 wide, landscape =
  600 tall), any size. Use them as the `draw` of `ui.holo` / a `canvasTex` on a phone, tablet, sign or sheet of paper.

## 1. Widgets

### say — what the animal says, translated (the film's main device)

```js
say(S, t, { text: 'you are home! you are home!', at: dog.headWorld(0, 0.27, 0), t0: 0.2, t1: 3 });
say(S, t, { text: 'squirrel!!', at: head2, t0: 0.5, mood: 'shout' });
say(S, t, { text: 'no.', from: 'cat', at: [960, 300], t0: 1, side: 'left', type: 26 });
```

White bubble, mint outline + glow, tail to `at`, and on its top-left edge the chip "☺ dog → english". It pops out of the
anchor (0.26 s), shows a wiggling waveform scribble for `decode` s, then a mint scan line turns it into the text (0.22 s);
leaves in 0.15 s. Readable from `t0 + decode + 0.25`.

| option | default | |
|---|---|---|
| `text` | — | wrapped (balanced) to `maxWidth`; keep it under ~10 words |
| `at` | — | the speaker; the tail points here and the bubble never sits on it |
| `from`, `to` | `'dog'`, `'english'` | chip text, any string (`'300 birds'`) |
| `side` | `'up'` | `'up'` `'left'` `'right'` `'down'` — where the bubble goes relative to `at` |
| `size` | 52 | text px (min 34). One line ≈ 112 px tall; chip font = 0.54·size (24–38) |
| `maxWidth` | 620 | text width px |
| `mood` | `'normal'` | `'shout'`: text ×1.3 and heavier, bubble jitters, stronger glow · `'quiet'`: text ×0.8, grey, thin outline |
| `decode` | 0.28 | seconds of scribble before the text (0 = text at once; 1–1.5 = "it is thinking") |
| `type` | 0 | > 0: after the decode the text types on at this many characters/s instead of the scan |
| `dy` | 0 | extra px up (+) or down |
| `seed`, `chip`, `tail` | 1, true, true | scribble/jitter seed; `chip: false` / `tail: false` remove them |

Placement: wanted side first, clamped to the 90 px safe area; if that would cover the anchor it goes beside it, then
below. A tail that has to leave through the top edge moves the chip to the bottom-left edge. Several at once are fine —
keep their anchors ≥ 450 px apart or give them different `side`s (bubbles do not avoid each other).

### raw — the untranslated sound

```js
raw(S, t, { text: 'woof!', at: dog.headWorld(0, -0.07, 0.22), t0: 0.2, t1: 1.6 });
raw(S, t, { text: '♪ ♪ ♫', at: bird, t0: 0.4, color: '#7fd6ff', seed: 3 });
```

Chunky comic lettering (colour fill, thick ink outline, hard shadow, no bubble) that bursts out of `at` at a jaunty
angle and keeps wobbling; two action ticks at the start. `{ text: 'woof!', at, t0, t1, size: 60 (min 34), color: UI.sunny,
seed, side: 'left'|'right' (default from seed), dy }`. One line only. `♪ ♩ ♫ ♬` are drawn as chunky notes. Use any colour
except mint (mint = translated).

### chip — the language chip on its own

```js
chip(S, t, { from: 'dog', at: head, t0: 0.3, t1: 2.2, state: 'listening' });
chip(S, t, { from: 'dog', at: head, t0: 2.2 });                       // → "dog → english"
chip(S, t, { x: 960, y: 200, state: 'error', text: 'too rude to translate' });
```

`{ from: 'dog', to: 'english', x, y (centre) | at, dy, t0, t1, size: 34 (min 24; pill height ≈ 1.64·size), rot, state, text }`

| `state` | look |
|---|---|
| `'ok'` | navy pill, mint smiley, "dog → english" (with `text`: smiley + that text in mint) |
| `'listening'` | "dog ▮▮▮ listening…", the three bars move |
| `'error'` | coral pill, warning icon, `text` (default "meaning unclear") |
| `'nothing'` | grey pill "(nothing)" |

### listen · wave · codas

```js
listen(S, t, { at: dog.headWorld(), r: 150, t0: 0.3, t1: 3 });
wave(S, t, { x: 460, y: 480, w: 1000, h: 120, kind: 'speech', t0: 0.2, k: clamp((t - 0.6) / 2.4) });
codas(S, t, { x: 510, y: 300, w: 900, title: 'sperm whale codas', t0: 0.2, highlight: 1,
              rows: [[0, .2, .4, .6, .8], [0, .3, .6, .72, .84]], labels: ['5 regular', '1 + 1 + 3'] });
```

- **listen** `{ at | x, y, r: 150 (half side), t0, t1, color }` — mint corner brackets lock on in 0.36 s, then two rings
  pulse out of the centre (period 1.3 s).
- **wave** `{ x, y (top-left of the wave), w: 1000, h: 120, t0, t1, kind, color: mint, seed, amp: 1, k: 1, speed: 160, bg: true }`
  — scrolling strip on a navy card (card = 22 % of `h` bigger all round). `kind`: `'noise'` dense bars · `'speech'`
  syllable bursts · `'clicks'` sparse spikes · `'song'` smooth thick line · `'rumble'` slow heavy line. `k` 0→1 draws it on
  from the left behind a white playhead. `bg: false` = no card.
- **codas** `{ x, y (top-left), w: 900, rows, labels, title, t0, t1, per: 0.25, highlight, highlightAt, color }` — one row
  per click pattern (times in any unit, scaled to the longest row), fat dots appearing click by click every `per` s, rows
  one after another; a row's label pops when the row is complete; `highlight` = row index ringed with a sunny marker when
  everything is on (or at `highlightAt`). Height = 52 (+66 with a title) + 96 per row.

### subtitle — a person's line, judged by the translator

```js
subtitle(S, t, { text: "i'm fine.", state: 'error', t0: 0.3, t1: 3 });            // coral chip "meaning unclear"
subtitle(S, t, { text: 'who wants a walk?', note: 'walk: understood', t0: 0.5 });
```

`{ text, note, state: 'ok'|'error', t0, t1, y: 900 (bar centre), x: 960, size: 52 (min 34), maxWidth, noteAt: t0 + 0.5 }` —
dark film-style bar; the verdict chip rides its bottom edge and pops at `noteAt`. No `note` and `'ok'` = plain subtitle.

### lineup — which species the app speaks

```js
lineup(S, t, { items: ['dog', 'cat', 'bird', 'whale', 'cow', 'bee', '?'], y: 540, t0: 0.3, ok: [0, 1, 2, 3, 4, 5],
               reveal: { index: 6, name: 'human', t0: 2.8 } });
```

`{ items, x: 960, y: 540 (badge centres), size: 150 (pitch 1.26·size; shrinks to fit the safe width), t0, t1, per: 0.12,
ok: [indices], labels: true, reveal: { index, name: 'human', t0 } }` — mint badges pop one by one with their names
underneath; a green check for indices in `ok`; `'?'` = dark dashed badge; `reveal` flips that badge (0.44 s) to the named
species on sunny yellow and renames it.

### pawStamp · fact

```js
pawStamp(S, t, { x: 1400, y: 620, t0: 1.2 });                  // approved, by a dog
fact(S, t, { kind: 'made', t0: 0.3, t1: 4 });                  // corner pill, top-left by default
fact(S, t, { kind: 'real', text: 'real: whales have dialects', corner: 'br', t0: 0.5 });
```

- **pawStamp** `{ x, y | at, t0, t1, size: 150, color: stamp red, rot: -0.2, ring: true }` — round rubber stamp with a
  paw, slams like `ui.stamp` (hit at `t0 + 0.14`, ticks, speckles). `ring: false` = a bare muddy paw print.
- **fact** `{ kind, text, corner: 'tl'|'tr'|'bl'|'br' | x, y (centre), t0, t1, size: 40 (min 34), rot }` — same pill as
  inside `ui.realityCheck`: `'real'` green ✓ "real today" · `'made'` purple ✦ "made up (for now)" · `'debated'` sunny ?
  "scientists disagree".

## 2. Canvas helpers (any 2-D context: painters, `S.ov.add(c => …)`, textures)

| helper | |
|---|---|
| `drawSpecies(ctx, name, x, y, size, color)` | one-colour pictogram centred in a `size` box, eyes cut out. `SPECIES` = dog cat bird fish whale cow pig chicken bee elephant bat squirrel deer octopus goose mosquito human; also `'paw'`, `'?'`. Plurals / phrases / relatives resolve (`'300 birds'`, `'goldfish'`, `'pigeon'`, `'the dog'`); unknown → paw print |
| `paw(ctx, x, y, size, color, rot)` | paw print, same box convention as `ui.drawIcon` |
| `drawAppIcon(ctx, x, y, size, { blink, rim })` | the app icon: navy rounded square with a bubble tail, mint smiley |
| `drawChip(ctx, cx, cy, { from, to, state, text, size, t })` | the chip, vector; returns its width |
| `drawWave(ctx, x, y, w, h, { kind, color, seed, amp, k, phase })` | the waveform without card; `phase` = px scrolled |
| `pigeonScript(ctx, x, y, w, h, seed, color)` | one line of "pigeon": three-toed footprints, pecks, scratches |

## 3. Screen painters

```js
const card = ui.holo(S, { w: 0.64, h: 1.1, res: 440, pos: [0, 1.3, 0], draw: (c, w, h) => drawLive(c, w, h, {}) });
// per frame, for anything that moves:
card.draw((c, w, h) => drawLive(c, w, h, { state: t < 2 ? 'listening' : 'result', text: 'you are back!', t }), t);
```

App screens (navy/mint) are a 400-wide column, centred on wider canvases; give them ≥ 600 virtual px of height
(aspect ≥ 2:3, best 9:16). Paper pieces stretch to any aspect. Every option has a default (what the catalogue shows).

| painter | best | options |
|---|---|---|
| `drawStore` | portrait | `name: 'translate', version: '1.0', speaks: 'dog', price: '$4.99', pressed: 0..1, installing: null \| 0..1` (progress pill; 1 = "open") |
| `drawLive` | portrait | `from, to, state: 'listening' \| 'result' \| 'error' \| 'nothing', text, t, level: 0..1` — viewfinder with the species, live wave, result card |
| `drawLangs` | portrait | `items: [name \| { name, state: 'ok' \| 'new' \| 'loading' \| 'error' }]` (default 40), `scroll` (virtual px), `t`, `title: 'languages'`; row pitch 88–150 |
| `drawUpdate` | portrait | `title: 'now speaks: cat'` (part after `:` is shown big with its pictogram), `pct: 0..1` (1 = "ready"), `note` |
| `drawTranscript` | portrait | `title: 'today', lines: [...], highlight: 'hey', count: 4000, scroll` (default: newest line at the bottom) |
| `drawChat` | portrait | `title: 'lamp post', sub: '14 members', msgs: [{ who, text, time, me }], k: 0..1` (messages arrive one by one) |
| `drawMenu` | either | `title: 'menu', items: [{ name, price, note }], k: 0..1` — `note` = tiny translated bubble under the dish |
| `drawFlashcard` | portrait | `title: 'woof', sub, n: '1/5', species: 'dog'` or `draw(ctx, cx, cy, r)` |
| `drawDeal` | portrait | `title: 'agreement', parties: ['gary', 'the dog'], clauses: [...], signed: 0..1` (pen signature writes on), `paw: 0..1` (paw print slams) |
| `drawInvoice` | portrait | `from: 'the bees', to: 'humanity', lines: [[item, amount]], total` (default: the sum), `stamp: 'overdue'` |
| `drawXray` | landscape | `thing: 'sock' \| 'ball' \| 'key', label` — light-box film of a dog, the thing glows in its belly |
| `drawDictionary` | landscape | `title: 'dog – english', entries: [{ word, def }]` (first half on the left page), `holes: [indices]` — a torn hole instead of the definition |
| `drawPigeonSign` | landscape | `lines: ['welcome', 'bienvenue', …], pigeon: true, bg, seed` — last line in pigeon script |
| `drawBrow` | landscape | `k: 0..1` (the dog's mint eyebrow muscle contracts and lifts the inner brow; the wolf's is a dotted outline), `labels: true, names: ['dog', 'wolf'], label` |

## Performance

No meshes. Gallery frames at 1080p, 3-D scene with Dogs included: 160–330 ms for the widget shots (three `say`
bubbles at once: 165–230 ms); 320–380 ms when 11 painters are repainted on holo cards every frame. The first frame of
a shot costs 400–670 ms (build + sprite caches); the 11-card shot was flagged SLOW once (750 ms) before the gallery
stopped painting each card twice at build. Chips, badges, stamps, cards and pictograms are cached sprites; the bubble
body is drawn live (it follows its anchor). Repaint a screen only on the frames where it changes.

## Weak spots, limits, skipped

- **say**: bubbles do not avoid each other; a single word wider than `maxWidth` is not broken; with `type` the body has
  its final size from the start; if every placement would cover the anchor the tail is dropped.
- **raw**: one line; long strings are only clamped to the safe area, not wrapped.
- **Pictograms**: chicken, goose, squirrel and mosquito are the weakest silhouettes (mosquito legs are thin by nature).
  Only the 17 listed species have their own drawing — a horse or a frog gets the paw print.
- **drawBrow**: deliberately simple line art; the label's dotted pointer crosses the wolf's ear.
- **drawXray**: three things only (sock, ball, key). **drawMenu** landscape keeps one column.
- **lineup** badges are not anchored to 3-D points (screen row only). **codas** labels take up to 34 % of the width.
- Not checked: vertical (`?vert=1`) framing — widget defaults (`x`, `y`, `w`) are for 1920×1080.
- Skipped: nothing on the assignment's list. Extras: `drawChip`, `drawWave`, `side: 'down'`, x-ray `ball` / `key`.
- Checked by eye in stills only (pop, decode, flips and stamps at a few times each); nothing was watched in motion.
