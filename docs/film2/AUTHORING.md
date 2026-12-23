# Shot authoring guide — binding for everyone who writes a section file

The film: **“What Happens When AI Lets Animals Talk?”** — the channel's second film, a ~19½-minute animated YouTube explainer.
A thought experiment: one day an app translates animals. Dogs first, then cats, then everything else, and the world has to deal
with it. A narrator tells the story; **Mango** (orange creature, teal hoodie), his dog **Biscuit**, his cat **Duchess** and a big
cast of toy-like animals and people ACT IT OUT in colourful 3-D dioramas, with lowercase labels + hand-drawn arrows and a constant
stream of visual jokes. Funny and warm, a little uncomfortable in the middle, kind at the end. Everything is code: a frame is a
pure function of time. (This guide is the film-1 guide adapted; where the two differ, this one wins. **Read §15–§18 twice** —
they are what makes this film this film.)

## 0. Deliverable
One file `src/shots/f2/<part>.js` (e.g. `src/shots/f2/s3a.js`) that implements every shot of your brief
`script/film2/briefs/<PART>.md`, looked at and fixed by you. Edit nothing else. No git, no network, no installs, no sub-agents.
Scratch files go under `build/film2/<part>/`.

## 1. Read, in this order (and nothing else unless you need it)
1. this file · 2. `docs/ENGINE.md` (engine basics; where it says `hero.js`, use `cast.js`) · 3. your brief ·
4. `src/shots/s1.js` (a file of the FIRST film) from the line `// ───────── 1.2` to about line 330 — the reference for finished shots
(structure, acting density, sfx, doc). Its imports say `../engine/…`; yours say `../../engine/…` ·
5. API notes in `docs/api/`: read `trui.md`, `animals.md`, `cast.md`, `ui.md`, `sfx.md`, `sfx2.md` completely; of
`sea.md wild.md birds.md farm.md petkit.md rooms.md stages.md city.md nature.md props.md fx.md bot.md` read the ones your brief needs
(grep for names). Catalogue pictures are in `docs/api/img/` — open at most 4 (the new animals are in `sea_* wild_* birds_* farm_*`).

## 2. Skeleton
```js
// SECTION 3 (first half) · beats 3.1 – 3.5
import { mesh, geo, toon, group, kf, tw, clamp, lerp, ease, bump, pop, wobble, hash, noise1, canvasTex, glow } from '../../engine/core.js';
import { at, bs, be, section } from '../../engine/timeline2.js';      // ← the SECOND film's timeline (never timeline.js)
import { cast, extra } from '../../engine/cast.js';
import { Dog, Cat } from '../../engine/animals.js';
import * as ui from '../../engine/ui.js';
import * as tr from '../../engine/trui.js';                           // the translator's graphic language (§15)
import * as rooms from '../../engine/rooms.js';

const START = section(3).sting.end, END_T = bs('3.5') - 0.3;      // the two hand-over times, given at the top of your brief

// per shot: its start, then the local times (seconds since the shot starts) of everything that happens in it
const T31a = START, T31b = at('3.1', 'The first thing') - 0.12;
const A = { hey: at('3.1', 'Hey.') - T31a };

function living(S) {                                                  // shared by several shots
  const R = { set: rooms.livingRoom(S, { time: 'day' }), mango: cast('mango'), dog: new Dog() };
  S.scene.add(R.mango.root, R.dog.root); return R;
}

export const shots = [
  { id: '3.1a', start: T31a, build: living,
    update(S, t, R) {
      S.stage.cam(/* … */);                       // 1 camera FIRST (everything projected to pixels depends on it)
      R.set.update?.(t);                          // 2 set and props
      const m = R.mango; m.reset(t).idle(t);      // 3 characters: reset → idle → place → mood / pose / helpers → apply
      m.p.x = -0.9; m.mood([[0, 'happy'], [A.hey, 'surprise']], t); m.apply();
      const d = R.dog; d.reset(t).idle(t); d.p.x = 0.7; d.p.yaw = -0.6; d.express(t > A.hey ? 'excited' : 'happy'); d.apply();
      tr.say(S, t, { text: 'hey.', from: 'dog', at: d.headWorld(0, 0.35, 0), t0: A.hey - 0.4, t1: A.hey + 1.4 });   // 4 overlay last
      S.ov.label({ text: 'day one', x: 420, y: 250, size: 96, t, t0: 0.4, t1: A.hey - 0.2 });
    },
    sfx: [[0, 'whoosh', { gain: -5 }], [A.hey, 'tr_ding'], [A.hey - 0.6, 'bark', { gain: -6 }]],
    doc: { visual: '…', acting: '…', camera: '…', env: '…', audio: '…', transition: '…' } },
  // …
  { id: '3.5d', start: T35d, end: END_T, build, update, sfx, doc },       // the last shot needs `end`
];
export const END = END_T;
```

## 3. Timing comes from the narration, never from typed numbers
* `at(beat, phrase, n = 1, edge = 's'|'e')`, `bs(beat)`, `be(beat)` give absolute seconds; `FILM=2 node script/words.mjs 3.2` prints every word
  of a beat with its time. The timeline will still shift a little — code written with `at()` follows automatically, typed absolute times break.
* A shot starts **0.08–0.2 s before** the word that motivates it. Shot ids are `<beat><letter>` in order (`3.2a`, `3.2b`, …).
* Cover your whole range without holes: first shot starts at START, every shot runs until the next one, last shot has `end: END_T`.
* Rhythm: a cut every **2–5 s**. Never keep a shot longer than ~6 s unless something new happens in it every ~2 s.
* Sync: the thing the narrator names is on screen within 0.2 s of the word; a gag lands on the stressed word or in the pause right after.
  **Nothing important may happen in the last 0.5 s of a shot** — the viewer needs time to read it before the cut.
* Silences between beats are for visual punchlines and reactions; never leave a silence with nothing happening.

## 4. Acting — this is what separates a film from a slideshow
* Characters act out the story; they do not face the camera and talk. (Mango may give the lens a deadpan look as a punchline.)
* Whoever we are watching changes expression on every story point: `mood([[t, 'name'], …], t)`, typically every 1–2 s, with contrast
  (happy → shock → deadpan). Eyes lead (0.1 s), then the head, then the body: `lookAt()` before the gesture.
* Use the whole body: `pose([[t, 'gesture'], …], t)`, `pointAt`, `reach`, `jump`, `nod`, `shake`, `walkBetween`, `p.lean / twist / bounce / squash`.
  Hits get `bump()`, arrivals `pop()` / `ease.outBack`, settles `wobble()`. Hold a reaction 0.4–0.8 s after a gag.
* Every character on screen is alive on every frame (`reset(t).idle(t)`); extras get a small loop (nod, type, sip) and never upstage.
* Props that are held follow the hand (`handWorld('L'|'R')` after `apply()`); continuity between shots matters: what a character holds,
  wears or broke in shot A is still so in shot B.
* Two characters talking: stand them side by side at the same depth, each turned ~50° toward the other (`p.yaw = ±0.85`), camera in front.
  Never put one behind the other, never show the back of the character whose face matters.

## 5. Camera and staging
* `S.stage.cam(pos, target, fov)`; fov 30 by default (24–28 close-ups, 34–40 wides). **Every shot moves**, at least a slow push-in
  (`tw(t, 0, S.dur, 0, 1, ease.out)` on a few % of the distance); motivated moves (whip, crane, track) where the brief asks.
* Change shot size and angle from one shot to the next (wide → close → insert → high angle …). No two consecutive shots framed alike.
* Subject on a third, clean silhouette, negative space where the label goes. Mango's head is 0.8 m wide: at fov 30 keep the camera
  ≥ 3.4 m away unless it is a deliberate extreme close-up. Heads and text stay inside a 90 px safe margin.
* Nothing may cover a face that matters (labels, stamps, cards, bubbles, props). Feet on the floor, nothing intersecting furniture,
  nothing floating unless it flies. Sets bring their own light; if the action is far from the set's centre re-aim
  `S.stage.light(dirToLight, focusPoint, halfSize)`. In night sets characters get dim: brighten with `S.stage.look({...})` or a `glow`.

## 6. Text on screen
* The signature device: lowercase bold white label + hand-drawn arrow, `S.ov.label({ text, x, y, size: 84–110, t, t0, t1, arrowTo, arrowFrom, bend })`.
  Max 3 words, max 2 labels at once, on screen ≥ 1 s, a label is a *comment or joke*, not a subtitle of the narration.
  A 100 px label is ~55 px wide per character — keep the whole word inside the frame.
* Everything else (bubbles, tags, stamps, counters, charts, reality check, the button, transitions) comes from `ui.js`.
* Text inside the world (signs, screens) must be readable at 1080p (letters ≥ 28 px high on screen) or be left out.
* Natural English, no typos. No real brands, logos, people or copyrighted characters; anything like that is generic.

## 7. Honesty rule (client requirement)
This is a thought experiment built on real science, and the film promises the viewer to say “exactly where the science stops and
the story begins”. So: where the brief asks for a **reality check** (`ui.realityCheck`) or a `tr.fact` pill — “real today”,
“made up (for now)”, “scientists disagree” — it is mandatory, at the place the brief says, clearly readable for ≥ 2 s.
Never present an invented statistic, date, study or quote as fact; numbers that the narration gives as real (8,719 calls, 89 words,
25 billion chickens…) are shown exactly as the brief writes them, and joke numbers must look like jokes (“9,999+”, “please sit down”).
Real-science shots show what was actually observed (clicks, rumbles, a head turning) — **no translated bubbles in a shot tagged “real today”**.

## 8. Transitions
Hard cut on the word is the default (add a `whoosh` / `swish` cue on big scene changes). About one special transition every 4–6 shots,
where the brief suggests: `ui.wipeOut` (end of A) + `ui.wipeIn` (start of B), `ui.iris`, `ui.flash`, whip-pan (camera `ease.in` out, `ease.out` in),
match cut, object wipe. Do **not** put a transition on your very first or very last frame — the film assembler adds the chapter wipes.

## 9. Sound cues
`sfx: [[tLocal, 'name', { gain, pan, pitch, dur, n }], …]` with `tLocal` in seconds since the shot starts — use the same constants that drive
the animation. Names: `docs/api/sfx.md` plus the new ones of this film in `docs/api/sfx2.md` (listed in §18; don't invent names). 2–7 cues per shot: every impact, pop-in, UI event, step cluster, plus one
ambience where it helps (`birds`, `rain`, `hum`, `crowd_cheer` … with `dur`). `[t, 'music_stop', { dur: 1.5 }]` cuts the music for a beat of
silence: at most twice in your file, on the ★ punchlines of the brief. The music itself is not your job.

## 10. `doc` — goes into the client's shot list
Six short, concrete, present-tense sentences: `visual` (what we see), `acting` (movement and facial expressions), `camera` (framing and move),
`env` (background / environment), `audio` (sound effects, music feel), `transition` (how we get to the next shot).

## 11. Determinism and speed
* No `Math.random()`, no `Date`, no state kept between frames (frames render out of order on 4 workers). Random-looking = `hash(i)`, `noise1(x, seed)`.
* Build in `build`, only move / show / hide in `update`. < 250 meshes per shot, crowd extras with `lod: 1`, dynamic canvases ≤ 1024 px.
  Aim for < 500 ms per frame (the sheet tool prints it; the first frame of a shot includes the build and may be slower).

## 12. Look at your work — critically
```
node src/render/sheet.cjs src/shots/f2/s3a.js build/film2/s3a/a.jpg "3.1a@0.5,3.1a@2.1,3.1b*3,3.1c@1.2" 4 640
```
Spec items: `shotId@1.2` (seconds since the shot starts), `shotId*3` (3 evenly spaced frames), `12.5` (absolute seconds), `all*1`.
One JPEG holds up to 12 frames. Open it with the Read tool and judge like a director: Is the idea readable in one second? Is the face that
matters visible and expressive? Anything cropped, covered, intersecting, floating, facing the wrong way, too small, too dark? Is every text
legible and inside the frame? Does the gag land before the cut? Then fix and re-render.
Work in blocks of 3–5 shots (write → one sheet with 2–3 frames per shot, chosen at the moments that matter → fix). Budget: **at most 14 sheets
viewed in total**; the last one is the whole file, `"all*1" 5 384`. A JavaScript error names the shot and time; a failed `at()` lists the beat's words.
Before your first sheet and again before you finish, run `node src/render/smoke.cjs src/shots/f2/s3a.js 3` (about a minute, no pictures): it executes every
third frame of every shot and must end with `no errors`; it also names the shots whose update is slow (keep them under ~450 ms).

## 13. If the library falls short
Never edit a library file. Compose existing pieces or write a small local helper in your own file (`toon` + `geo.*`, see ENGINE.md and the
`toast()` / `crystalBall()` helpers in film 1's s1.js). If something in the library is broken, work around it and report it.

## 14. Final message (≤ 150 words)
Shots delivered, anything not done as briefed, library problems, and at most 3 timing wishes (e.g. “+0.6 s of silence after beat 3.4”).

## 15. The translator's graphic language (binding — it is the identity of this film)
* **An animal's translated words = `tr.say(S, t, { text, from, at, t0, t1, … })`**, never `ui.bubble`. Text in lowercase, exactly the
  words the narrator quotes, one bubble per sentence as the brief splits them (`"leaf."` then `"different leaf."`). `from` is the
  species (`'dog'`, `'cat'`, `'cow'`, `'300 birds'`…). The bubble first shows a decode scribble (0.28 s) and its text is
  readable 0.5 s after `t0`, so start it **0.4 s before** the narrator starts that sentence (`at(beat, 'Leaf.') - T - 0.4`): the scribble
  plays under the lead-in and the words land as they are spoken. In rapid runs (less than 1 s between two quotes) use `decode: 0` and
  `- 0.08` instead. It stays until the same animal's next line, or ≥ 1.2 s after the quote ends. One bubble per animal
  at a time. Its tail points at the animal's head (`rig.headWorld(0, dy, 0)`), it never covers the animal's face or the face of
  whoever reacts. `mood: 'shout'` for yelling (“INTRUDER!”, “THIS IS MY TREE!”), `'quiet'` for the small sincere lines.
  Every `tr.say` gets a `tr_ding` sound at the moment its text lands (`t0 + 0.4`; `t0` with `decode: 0`), gain −4 … −8 when there are many in a row.
* The animal **acts its line**: mouth, ears, tail, body on the stressed word; then holds the attitude. A bubble next to a
  motionless animal is a slideshow.
* **Untranslated sound = `tr.raw`** (“woof!”, “meow.”, “♪ ♫”, “click-click  click”) plus the animal's sound effect. Use it before
  the app exists (sections 1–2 real-science shots), when the phone is lowered, and in the last scenes where the brief says
  “no bubbles”.
* **People speak with `ui.bubble`** (kind `'speech'`), only where the brief gives the line.
* **The app** is a phone: `props.phone({ draw })` in a hand (see `givePhone` in film 1's `src/shots/s2a.js`, or place it at
  `hero.handWorld('R')` after `apply()`); its screen is painted with the `tr.draw…` painters (`screen.redraw(...)` every frame when
  it animates). When someone points the phone at an animal for the first time in a scene: `tr.listen` locks onto the animal
  (≈ 0.6 s, sound `tr_listen`), then the first bubble. The app's icon/face is the mint smiley of film 1.
* Extra bubbles that are not in the narration: only the ones the brief gives, word for word. No more — reading competes with listening.
* **Fact pills**: `tr.fact(S, t, { kind, corner: 'tr', t0, t1 })` — always the top-right corner, where the brief asks; a note the
  brief gives in brackets goes in `text` (e.g. `text: 'real: owner survey'`). Keep labels, bubbles and heads out of that corner in those shots.

## 16. The cast (continuity across all section files)
* **Mango** — `cast('mango')`. The “you” of the narration. In the 10-years-later section (6.x) and after, he wears a scarf: `cast('mango', { acc: ['scarf'] })`.
* **Biscuit** — `new Dog()` with default colours: Mango's dog, the heart of the film. Earnest, zero irony, everything is the best thing ever.
  From 6.1 on he has a greying muzzle (use the option your `docs/api/animals.md` documents for colours; if there is no muzzle colour, leave him as he is).
* **Duchess** — `new Cat()` with default colours: Mango's cat. Deadpan, regal, minimal movement, slow blinks; she never hurries and never looks surprised.
* Other dogs are `new Dog({ colors: … })` in clearly different colours so nobody takes them for Biscuit. Gary's dog: dark chocolate with `glasses`.
* The mail carrier: `cast('friend', { hat: 'cap', top: 0x3d6fb5 })` + `petkit.mailBag()`. The vet: `cast('doctor')`. Scientists: `cast('sciA')`, `cast('sciB')`.
  The farmer: `cast('grandpa', { hat: 'straw' })` — a kind man; nobody on the farm is a villain. Background people: `extra(seed)`.
* The cow is always the same one: black-and-white, ear tag `27`. The goose is always the same goose.
* The film's “lion” is Duchess wearing `petkit.cardboardMane()`.

## 17. Tone rules
* Comedy comes from character and honesty (the dog is thrilled, the cat is unimpressed, the seagull has no remorse), never from cruelty.
  No animal is hurt, caged, hunted or frightened for a laugh; no blood, no meat on screen, no slaughter imagery of any kind.
* The farm (4.5–4.8) and 7.7 are **gentle and sincere**: slower cuts (4–6 s), quiet framing, small bubbles (`mood: 'quiet'`), no
  gag labels, no funny sound effects; the cow carries it with eyes, ears and head angle. The laugh comes back with the chicken apology.
* 6.9 (“you okay?”) and 8.5–8.8 are warm: let shots breathe, no UI clutter. Where the brief says “no bubbles”, there are none.
* No real brands, logos or emblems (the “United Nations” hall is a generic assembly with a plain ring-of-dots emblem), no real people.

## 18. New sound names of this film (details in `docs/api/sfx2.md`)
translator: `tr_listen tr_ding tr_think tr_error tr_none overheat` · dogs: `bark` (old) `whine pant sniff howl growl tail_thump` ·
cats: `meow` (old) `purr hiss` · farm: `moo cowbell cluck hens chicks oink baa` · birds: `birds` (old) `tweet chorus seagull goose pigeon flap` ·
wild: `elephant rumble bat squirrel prairie raccoon snort` · insects: `bee swarm wasp mosquito` ·
sea: `whale_clicks whale_song bloop bubbles underwater sonar waves ship_horn ship_engine` ·
world: `truck kibble squeaky_toy rip scan murmur bell_small`.
Loops take `dur`. The music is not your job; `music_stop` at most twice per file, on the ★★ punchlines of the brief.
