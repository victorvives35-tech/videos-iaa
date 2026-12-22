# Assignment: the translator's graphic language — `src/engine/trui.js`

You own: `src/engine/trui.js`, `docs/api/trui.md`, `src/shots/gallery_trui.js`, `docs/api/img/trui_*.jpg`, scratch `build/trui/`.
Also read: **all of `src/engine/ui.js`** and `docs/api/ui.md` (the film's 2-D language: you extend it, in the same style, with the same
conventions, and you may import anything it exports), `src/engine/bot.js` lines 1–70 (`drawFace`: the mint smiley),
`docs/api/animals.md`, and look at `docs/api/img/ui_1.jpg` … `ui_4.jpg`.

This module is 2-D only: overlay widgets `name(S, t, opts)` called every frame in a shot's `update` (frame 1920×1080, pixels, `t` =
seconds since the shot started, `t0` = appears, `t1` = starts to leave, `at` = `[px, py]` | `[x, y, z]` world | `Vector3`, projected
at draw time exactly like `ui.bubble` does) and screen painters `(ctx, canvasW, canvasH, opts)` for phones, laptops and cards
(same virtual-unit convention as the painters in ui.js). Everything is a pure function of `t`. Text is Inter 900, lowercase.

## The idea
In this film an app translates animals. **The translated speech bubble is the signature image of the film**: it appears in most
shots, so it has to be beautiful, instantly recognisable and different from a person talking (people keep `ui.bubble`).

## MUST
1. **`say(S, t, opts)`** — the translated bubble. `opts: { text, at, from: 'dog', t0, t1, side: 'up' | 'left' | 'right', size: 52,
   maxWidth: 620, dy, type: 0 (chars/s), mood: 'normal' | 'shout' | 'quiet', decode: 0.28, seed }`.
   Look: a white rounded bubble with a mint (`UI.mint`) outline and a soft mint glow, the tail pointing at `at`; riding on its
   top-left edge a small navy pill — the **language chip** — with the tiny mint smiley and “dog → english” (the `from` text, any
   string: 'cat', 'goldfish', 'cow', '300 birds', 'whale'…). When it pops in, the bubble first shows a wiggling waveform scribble
   for `decode` seconds (the app is working), which resolves into the text. `mood: 'shout'` = bigger, heavier text, the body
   jitters a little (no spiky comic burst: it is still a translation); `'quiet'` = smaller grey-ink text, thinner outline.
   Must be clamped into the 90 px safe area like `ui.bubble`, must never cover its own anchor, and several can be on screen at once.
2. **`raw(S, t, opts)`** — the *untranslated* sound, before the app: `{ text: 'woof!', at, t0, t1, size: 60, color, seed }`.
   No bubble: chunky hand-lettered sound-effect text with an ink outline that bursts out of the animal at a jaunty angle and
   wobbles (“woof!”, “meow.”, “♪ ♪ ♫”, “click-click  click”, “moo.”). It should look obviously different from `say`.
3. **`chip(S, t, { from, x, y | at, t0, t1, size: 34, state: 'ok' | 'listening' | 'error' | 'nothing' })`** — the language chip alone:
   `listening` = three animated bars instead of the arrow text (“dog · listening…”), `error` = coral with a warning icon and the
   text given in `text` (default “meaning unclear”), `nothing` = grey, “(nothing)”.
4. **`listen(S, t, { at | x, y, r: 150, t0, t1 })`** — the app's viewfinder on something: a mint corner-bracket square that locks on
   with two concentric pulsing rings (a pure function of `t`).
5. **`wave(S, t, { x, y, w, h, t0, t1, kind: 'noise' | 'speech' | 'clicks' | 'song' | 'rumble', color, seed, amp: 1, k: 1 })`** — a waveform
   strip that scrolls with `t`; `k` 0..1 draws it on from the left. And **`codas(S, t, { x, y, w, rows: [[0, .2, .4, .8], …],
   labels: ['1 + 1 + 3', …], t0, per: 0.25, highlight, color })`** — sperm-whale click patterns as rows of fat dots on a faint time axis,
   appearing click by click (each row is one call; optional label at the right; `highlight` = index of a row to ring).
6. **`subtitle(S, t, { text, note, state: 'ok' | 'error', t0, t1, y: 900 })`** — a film-style subtitle bar for what a *person* says, with
   the translator's verdict underneath as a chip (e.g. text “I'm fine.” → coral chip “meaning unclear”).
7. **`lineup(S, t, { items: ['dog', 'cat', 'bird', 'whale', 'cow', 'bee', '?'], y: 540, size: 150, t0, per: 0.12, ok: [0, 1, 2, …], reveal })`** — a row
   of round species badges that pop in one by one, each with a small green check when its index is in `ok`; an item `'?'` is a dark
   badge with a question mark; `reveal: { index, name: 'human', t0 }` flips that badge to show the species.
   Needs **`drawSpecies(ctx, name, x, y, size, color)`** — simple, friendly one-colour pictograms (head silhouettes) for: dog, cat, bird,
   fish, whale, cow, pig, chicken, bee, elephant, bat, squirrel, deer, octopus, goose, mosquito, human. Export `SPECIES`.
8. **`paw(ctx, x, y, size, color, rot)`** (a paw print, also as `drawIcon`-style helper) and **`pawStamp(S, t, { x, y, t0, size: 150, color, rot })`**
   (it slams down like `ui.stamp`).
9. **`fact(S, t, { kind: 'real' | 'made' | 'debated', text, x, y, t0, t1, size: 40 })`** — the small corner pill that labels a shot:
   green check “real today”, purple sparkle “made up (for now)”, sunny question mark “scientists disagree”. Default texts as given;
   the look must match the pills inside `ui.realityCheck`.

## MUST — screen painters `(ctx, w, h, opts)`
All have good defaults, all read at phone size in a medium shot (few, large elements), all in the navy/mint app style of film 1's
phone screens. Portrait unless stated.
* `drawAppIcon(ctx, x, y, size)` — the app's icon: a rounded navy square, the mint smiley, and a small speech-bubble tail (use it
  inside the other painters).
* `drawStore({ name: 'translate', version: '1.0', speaks: 'dog', price: '$4.99', pressed: 0, installing: 0..1 | null })` — the app's page in a store.
* `drawLive({ from: 'dog', state: 'listening' | 'result' | 'error' | 'nothing', text, t, level })` — the app in use: viewfinder ring, live
  waveform, then the translated line in a card; `error` and `nothing` versions.
* `drawLangs({ items: [{ name, state: 'ok' | 'new' | 'loading' | 'error' }], scroll: 0, t, title: 'languages' })` — the list of languages with
  ticks, a “new” badge, a spinner, or a coral “error” row. Must look good with 4 rows and scrolling fast through 40.
* `drawUpdate({ title: 'now speaks: cat', pct: 0..1, note })` — an update card.
* `drawTranscript({ title: 'today', lines: ['hey.', 'hey!', 'food?', …], scroll, highlight: 'hey', count: 4000 })` — a running log of
  translated lines with one word highlighted and a counter badge.
* `drawChat({ title: 'lamp post', sub: '14 members', msgs: [{ who, text, time, me }], k })` — a group chat; avatars are paw prints in
  different colours; `k` reveals messages one by one.
* `drawMenu({ title: 'menu', items: [{ name, price, note }], k })` — a restaurant menu card (landscape or portrait); a `note` shows
  as a tiny translated bubble next to the dish.
* `drawXray({ thing: 'sock' })` — landscape light-box X-ray: the outline of a dog's body with one unmistakable sock inside.
* `drawDictionary({ entries: [{ word, def }], holes: [index, …] })` — landscape, an open dictionary spread; entries listed in `holes`
  have a ragged hole where the definition should be.
* `drawFlashcard({ title, sub, n: '1/5', draw(ctx, cx, cy, r) })` — a study card with room for a pictogram.
* `drawDeal({ title: 'agreement', parties: ['gary', 'the dog'], clauses: [...], signed: 0..1, paw: 0..1 })` — a contract page whose second
  signature is a paw print.
* `drawInvoice({ from: 'the bees', to: 'humanity', lines: [[item, amount]], total, stamp })` — an invoice.
* `drawPigeonSign({ lines: ['welcome', 'bienvenue', …], pigeon: true })` — landscape street sign listing the same word in several
  languages; the last line is in “pigeon”: a made-up script of little three-toed footprints and pecks. Export
  `pigeonScript(ctx, x, y, w, h, seed)` too.
* `drawBrow({ k: 0..1 })` — landscape diagram: a dog's face and a wolf's face side by side, simple line art; the small muscle
  above the dog's inner eyebrow is highlighted in mint and lifts the brow as `k` goes 0 → 1; the wolf's is a faint dotted outline.

## Checks
Gallery: one shot per family over a plain mid-grey 3-D scene with a Dog in it (so anchors and glow can be judged): `say` (all
moods, three at once, decode phase at several times, long and one-word texts, each `side`), `raw`, `chips`, `listen_wave`, `codas`,
`subtitle`, `lineup` (with the reveal), `stamps_facts`, and three shots that tile all painters on `ui.holo` cards.
The catalogue images must show every widget with its name.
