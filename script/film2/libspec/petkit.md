# Assignment: pet props, wearables and set pieces — `src/engine/petkit.js`

You own: `src/engine/petkit.js`, `docs/api/petkit.md`, `src/shots/gallery_petkit.js`, `docs/api/img/petkit_*.jpg`, scratch `build/petkit/`.
Also read: `docs/api/props.md` and the top 90 lines of `src/engine/props.js` (house style for props and its helpers), `docs/api/animals.md`
(Dog and Cat slots), `docs/api/cast.md` (the people rig), `docs/api/city.md` (`highway`, bins, road pieces), `docs/api/fx.md`.

Everything here is a prop in the style of `props.js`: `name(opts) → Group` (or `{ root, …, set()/update(t) }` when it moves), accepts
`parent pos rot scale`. For wearables, **work out the exact attach call on the real rig, verify it in your gallery, and print that
call in the API doc** (e.g. `dog.attach(vest({ text: 'guide dog' }), 'back', { pos: […], rot: […], scale: … })`).

## MUST — at home
* `kibbleBag({ label: 'dog food', sub: 'chunks' })` — a big paper sack (0.55 m tall), top folded, generic label drawn on a canvas.
* `petBowl({ name: 'biscuit', food: 1, color })` — a low wide bowl with the name on the side; `food` 0..1 fills it with kibble.
* `squeakyToy({ kind: 'bone' | 'duck' | 'ball' })` and `toyRemains()` — the same toy torn open with tufts of stuffing around it.
* `tennisBall()`, `sock({ color, stripes: true })` (a single limp sock), `dogBed({ color })`.
* `cardboardBox({ w: 0.5, h: 0.32, d: 0.4, open: true, label })` — a plain shipping box with open flaps, sized so the Cat sits in
  it with head and shoulders showing (check with the real `Cat` in loaf pose).
* `soundboard({ words: ['outside', 'play', 'food', 'walk', 'love you', 'later'], cols: 3 })` → `{ root, press(i, k), spots }` — a floor mat of
  big round buttons, each with its word on a label; `press(i, k)` pushes button `i` down and lights its rim.
* `leash({ len: 1.2 })` (coiled or hanging from a hook: option `hang: true`), `vetCone()` for the Dog's `head` slot.

## MUST — wearables
* `vest({ text: 'guide dog', color })` for the Dog's `back` slot (harness vest with the text on both sides; also 'security' and 'union').
* `guardCap()` for the Dog's `head` slot (a small peaked security cap) — to be combined with the Dog's own `glasses: 'shades'`.
* `mailBag()` — a postal shoulder bag full of letters, to hang on a person (cast rig): find the cleanest way to attach it
  (probably parent it to the hero's root at hip height) and document it. The mail carrier is `cast('friend', { hat: 'cap', … })`.
* `cardboardMane()` for the Cat's `head` slot — a home-made lion's mane: a ring of cardboard triangles coloured with crayon in
  orange and yellow, visibly taped. (The film's “lion” is Duchess in this.)
* `dogEars()` — a headband with floppy caramel dog ears for a person's head, and `clipTail()` — a fake clip-on dog tail for a
  person's lower back. Document the attach calls for `cast('mango')`.
* `selfieStick({ len: 0.5 })` — a stick with a phone clamp and a phone in it (screen side faces the holder), for a paw or a hand.

## MUST — set pieces
* `directorChair({ name: 'lion' })` — folding director's chair with the name on the canvas back (lowercase).
* `wheelieBin({ color: 'green', lid: 0 })` → `{ root, lid(k) }` — a household wheelie bin (green, also 'grey' and 'blue'); the lid opens.
* `standingMirror({ w: 0.9, h: 1.7 })` → `{ root, glass, behind: [x, y, z] }` — a floor mirror in a wooden frame. It is a **fake**:
  the “glass” is a pale, slightly blue, semi-transparent pane (no shadow), and whatever stands at `behind` (0.6 m behind the pane)
  is seen through it as the reflection. Make sure a character placed there reads well through the pane and is hidden outside the frame
  by a dark backing box that is open toward the pane.
* `smokeAlarm({ on: true })` → `{ root, update(t) }` — a white ceiling smoke alarm (origin on the ceiling, hangs down) with a
  red LED that blinks.
* `carrot({ leaves: true })` (0.25 m), `corkBoard({ w: 1.6, h: 1.1, seed })` — a conspiracy pin-board on two legs: crayon drawings
  of acorns, a tree, question marks, a blurry “them”, photos, sticky notes, all joined by red string (draw it on a canvas, add a
  few 3-D pins).
* `suitcaseBelt({ len: 4, n: 5 })` → `{ root, update(t) }` — an airport baggage belt with a rubber-strip curtain at one end and
  suitcases in different colours riding along it and looping.
* `wildlifeBridge({ span: 16, width: 9 })` → `{ root, anchors: { a, b, top } }` — a green wildlife overpass to drop on `city.highway`:
  two concrete arches for the two carriageways, a grassy top with bushes and young trees, low timber fences along both edges,
  earth ramps at each end that meet the ground. Check it on the real `highway(S)` set and say in the doc how to place it.
* `scentTrail({ points: [[x, y, z], …], color, w: 0.12 })` → `{ root, update(t) }` — a soft, translucent ribbon that floats along a
  path about 0.4 m above the ground and drifts gently (a dog's view of a smell); several colours for several “authors”.
  And `scentPuff({ color })` → `{ root, update(t) }` — a little cloud of the same stuff rising from a spot (a lamp post base).

## NICE
* `ringLight()` (an influencer's ring lamp on a stand), `takeANumber()` (a ticket dispenser on a post with a “now serving” sign),
  `picketSign({ text })` sized for the Dog's `mouth` slot, `woolScissors()`.

## Checks
Gallery shots: `home` (all home props with labels), `worn` (Dog with vest + cap + shades; Dog with the cone; Cat in the box; Cat
in the mane, front and three-quarter; Mango with ears and tail; the mail carrier with the bag; a raccoon is not available to you —
show the selfie stick in Mango's hand), `pieces` (chair, bins with lid at 0 and 1, mirror with Mango behind the pane, smoke alarm,
carrot, cork board), `belt` (two times), `bridge` (on the highway set, from the road and from above), `scent` (three trails and a puff on a street).
