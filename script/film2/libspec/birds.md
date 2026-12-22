# Assignment: birds and bugs — `src/engine/birds.js`

You own: `src/engine/birds.js`, `docs/api/birds.md`, `src/shots/gallery_birds.js`, `docs/api/img/birds_*.jpg`, scratch `build/birds/`.
Also read: `src/engine/animals.js` (Rig, Dog, **Pigeon** — the existing bird), `docs/api/animals.md`, `docs/api/nature.md` (trees, flowers).

## What the film does with your assets
* 1.3 — “the cartoon version”: three songbirds dry dishes with a tea towel and sing (then the gag is crossed out).
* 4.2 — the dawn chorus: a tree full of songbirds at sunrise, singing beautifully… translated, every one of them is yelling
  “this is MY tree!” and “I'm single!”. Wide shot of 12–20 birds on branches, and close-ups of angry singers puffing their chests.
* 4.3 — a seagull steals a fry from someone's hand on a beach and stands there, smug, fry in beak, zero remorse.
* 4.5–4.7 — a farm. “More than twenty-five billion chickens”: a crowd of 30–40 hens fills a field and all turn to look at the
  camera at once; close-ups of single hens; someone kneels and apologises to a hen; chicks.
* 5.3–5.4 — honeybees: a swarm cluster hangs from a branch; scouts fly out to candidate homes, come back and waggle-dance;
  more and more bees join the dance for the best site; “bees were holding town meetings”; one bee hands over an invoice.
* 5.6 — a mosquito lands on an arm: “nothing personal. you're delicious.” A wasp at a picnic is exactly who we thought.
* 6.6 — the United Nations seats its first non-human delegate: a goose at a delegate's desk, staring everyone down.
* 6.10, 7.2 — a bee sees colours we cannot: a flower whose hidden ultraviolet pattern lights up.

## MUST
1. **`Bird`** — one parametric rig with presets: `new Bird({ kind: 'robin', … })`.
   * songbirds, about 0.14 m tall, round body, short beak, thin-but-chunky legs: `robin` (brown back, orange-red breast),
     `bluebird` (blue back, peach breast), `finch` (yellow, black cap), `sparrow` (brown and cream).
   * `seagull` — white with grey wings and black wingtips, yellow beak with a red spot, yellow webbed feet, heavy brows that make
     it look permanently unimpressed. 0.4 m tall.
   * `goose` — grey-brown body, **black neck and head with a white chinstrap**, black beak and feet (do not make a white goose
     with an orange beak). Long neck (a `Tube`), 0.8 m tall with the neck up.
   * `hen` — plump, cream-white (option `colors` for a russet one), red comb and wattle, yellow beak and legs, 0.4 m tall;
     `chick` — a yellow fluff ball with tiny wings, 0.1 m tall.
   Options: `kind`, `colors: {...}`, `lod: 1` (crowd version: ≤ 12 meshes, still with eyes that look and blink), `seed`.
   Pose `p`: `x y z yaw pitch roll scale squash`, `headYaw headPitch headTilt`, `neck` (goose: 1 = tall and upright, 0 = stretched low
   and forward, the hiss pose), `beak` 0..1, `sing` 0..1 (chest out, head back, beak pulsing with `t`), `fluff` 0..1 (puffed up),
   `wingL wingR` (0 folded .. 1 spread; small values = shrug or “hands on hips”), `crouch`, `peck` 0..1, `tail`, `lookX lookY blink`.
   Methods: `walk(phase, amt)` (with the head bob; `Bird.STRIDE[kind]`), `hop(u, h)`, `flap(phase, amt)` (when `p.fly = 1` the legs
   tuck and the body tilts), plus the Rig methods. Expressions: `neutral`, `happy`, `angry`, `smug`, `alarmed`, `sleepy`, `judging`, `sad`.
   Slots: `beak` (the beak opens a little by itself when something is in it), `back`, `head`, `wingR` (holds small things).
2. **`Bee`** — a chunky honeybee: amber and dark-brown stripes, fuzzy round thorax, big friendly eyes, two thick antennae, four
   translucent wings (shown as soft blur discs when `wings > 0`, folded flat along the back when 0), six stubby legs of which the
   front two work as arms, a tiny stinger nub. 0.12 m long at scale 1 (macro toy scale; shots will often use scale 2–4).
   Origin: body centre when flying; with `land: 1` the feet are at the origin.
   Pose: `x y z yaw pitch roll scale squash`, `wings` 0..1, `land` 0..1, `waggle` 0..1 (the abdomen shakes fast from side to side —
   the dance), `armL armR` targets `[x, y, z]` (hold a clipboard, a tiny briefcase, a sheet of paper), `headYaw headTilt`,
   `antL antR`, `lookX lookY blink`. `idle(t)` = hover wobble when flying. Expressions: `neutral`, `happy`, `determined`, `annoyed`, `proud`.
   Slots: `armL`, `armR`, `head`. Option `kind: 'wasp'` → slimmer, brighter yellow and black, narrow waist, angular brows,
   longer wings; its default expression is `angry`.
   Helpers: `waggleRun(u, { len: 0.5, turn: 1 })` → `{ x, z, yaw, waggle }` for one circuit of the waggle dance (a straight
   waggling run, then a return loop, alternating left and right every circuit) so an animator only feeds a phase;
   `swarmCluster({ n: 60, r: 0.3 })` → `{ root, update(t) }` — a dense, slowly crawling beard of simple striped bees hanging from
   its origin (use instancing; ≤ 3 draw calls); `swarmCloud({ n: 40, r: 1 })` → `{ root, update(t) }` — a loose flying cloud.
3. **`Mosquito`** — chunky-cute, not spindly: small grey-brown body, a long straw proboscis, two wings (blur discs), six bent legs
   thicker than life, big eyes, tiny brows. 0.1 m long at scale 1 (shots use scale 1–5 for close-ups on an arm).
   Pose: `x y z yaw pitch scale`, `wings`, `land` 0..1, `drink` 0..1 (proboscis tips down, the abdomen swells and turns red),
   `headTilt`, `lookX lookY blink`. Expressions: `neutral`, `smug`, `delighted`, `unbothered`.
4. Props: `birdBranch({ len: 1.6, leaves: true })` (a leafy perch; returns `{ root, spots }`), `hiveBox()` (a white wooden beehive box
   with a landing board), `treeHollow()` (a chunk of trunk with a dark knothole — a candidate home for the swarm), `birdhouse()`
   (another candidate), `fries({ n: 9 })` (a paper cone of fries) and `fry()` (one fry, for a beak or a hand),
   `flower({ color, uv: 0 })` → `{ root, setUV(k) }` — a big simple daisy whose petals show a hidden bullseye pattern in
   magenta-violet as `k` goes 0 → 1 (what a bee sees).

## NICE
* `nest({ eggs: 3 })`, `kind: 'rooster'`, a `kind: 'parrot'` (green, red beak) if it falls out of the rig cheaply.

## Checks
Gallery shots: `songbirds` (four kinds, each expression, singing, wings on hips, in flight), `tree` (16 `lod: 1` birds on branches, timings),
`seagull` (walk frames, fry in beak, smug), `goose` (neck up, neck low hiss, walk, judging, behind a desk-height block),
`hens` (close hen with each expression, chicks, a crowd of 36 `lod: 1` hens that all look at the camera — print the frame time),
`bee` (fly, land, waggle frames along `waggleRun`, holding a sheet, wasp), `swarm` (cluster on a branch, cloud),
`mosquito` (fly, land, drink 0 / 0.5 / 1), `props`.
