# Shot authoring guide — binding for everyone who writes a section file

The film: “What Happens When AI Takes Over the World?”, a ~19-minute animated YouTube explainer. A narrator tells the story;
**Mango** (orange creature, teal hoodie) and a cast of toy-like characters ACT IT OUT in colourful 3-D dioramas, with lowercase
labels + hand-drawn arrows and a constant stream of visual jokes. Everything is code: a frame is a pure function of time.

## 0. Deliverable
One file `src/shots/<part>.js` (e.g. `s3a.js`) that implements every shot of your brief `script/briefs/<PART>.md`, looked at
and fixed by you. Edit nothing else. No git, no network, no installs, no sub-agents. Scratch files go under `build/<part>/`.

## 1. Read, in this order (and nothing else unless you need it)
1. this file · 2. `docs/ENGINE.md` (engine basics; where it says `hero.js`, use `cast.js`) · 3. your brief ·
4. `src/shots/s1.js` from the line `// ───────── 1.2` to the end — the reference for finished shots (structure, acting density, sfx, doc) ·
5. API notes in `docs/api/`: read `cast.md`, `ui.md`, `sfx.md` completely; of `bot.md animals.md rooms.md stages.md city.md nature.md props.md fx.md`
read the ones your brief needs (grep for names). Catalogue pictures are in `docs/api/img/` — open at most 3.

## 2. Skeleton
```js
// SECTION 3 (first half) · beats 3.1 – 3.5
import { mesh, geo, toon, group, kf, tw, clamp, lerp, ease, bump, pop, wobble, hash, noise1, canvasTex, glow } from '../engine/core.js';
import { at, bs, be, section } from '../engine/timeline.js';
import { cast, extra } from '../engine/cast.js';
import * as ui from '../engine/ui.js';
import * as city from '../engine/city.js';

const START = section(3).sting.end, END_T = bs('3.6') - 0.3;      // the two hand-over times, given at the top of your brief

// per shot: its start, then the local times (seconds since the shot starts) of everything that happens in it
const T31a = START, T31b = at('3.1', 'Gary') - 0.12;
const A = { horn: at('3.1', 'honks') - T31a };

function garyStreet(S) { const R = { set: city.street(S, { time: 'day' }), gary: cast('gary') }; S.scene.add(R.gary.root); return R; }   // shared by several shots

export const shots = [
  { id: '3.1a', start: T31a, build: garyStreet,
    update(S, t, R) {
      S.stage.cam(/* … */);                       // 1 camera FIRST (everything projected to pixels depends on it)
      R.set.update(t);                            // 2 set and props
      const g = R.gary; g.reset(t).idle(t);       // 3 characters: reset → idle → place → mood / pose / helpers → apply
      g.p.x = -1; g.mood([[0, 'happy'], [A.horn, 'shock']], t); g.apply();
      S.ov.label({ text: 'gary', x: 520, y: 300, size: 96, t, t0: 0.4, arrowTo: S.stage.project(g.headWorld(0, 0.5, 0)), arrowFrom: [60, 70] });   // 4 overlay last
    },
    sfx: [[0, 'whoosh', { gain: -5 }], [A.horn, 'honk', { pan: 0.3 }]],
    doc: { visual: '…', acting: '…', camera: '…', env: '…', audio: '…', transition: '…' } },
  // …
  { id: '3.5d', start: T35d, end: END_T, build, update, sfx, doc },       // the last shot needs `end`
];
export const END = END_T;
```

## 3. Timing comes from the narration, never from typed numbers
* `at(beat, phrase, n = 1, edge = 's'|'e')`, `bs(beat)`, `be(beat)` give absolute seconds; `node script/words.mjs 3.2` prints every word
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
This is a thought experiment. Where the brief asks for a **reality check** or a “made up (for now)” tag it is mandatory and must be
clearly readable for ≥ 2 s. Never present an invented statistic, date or quote as fact.

## 8. Transitions
Hard cut on the word is the default (add a `whoosh` / `swish` cue on big scene changes). About one special transition every 4–6 shots,
where the brief suggests: `ui.wipeOut` (end of A) + `ui.wipeIn` (start of B), `ui.iris`, `ui.flash`, whip-pan (camera `ease.in` out, `ease.out` in),
match cut, object wipe. Do **not** put a transition on your very first or very last frame — the film assembler adds the chapter wipes.

## 9. Sound cues
`sfx: [[tLocal, 'name', { gain, pan, pitch, dur, n }], …]` with `tLocal` in seconds since the shot starts — use the same constants that drive
the animation. Names: `docs/api/sfx.md` (don't invent names). 2–7 cues per shot: every impact, pop-in, UI event, step cluster, plus one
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
node src/render/sheet.cjs src/shots/s3a.js build/s3a/a.jpg "3.1a@0.5,3.1a@2.1,3.1b*3,3.1c@1.2" 4 640
```
Spec items: `shotId@1.2` (seconds since the shot starts), `shotId*3` (3 evenly spaced frames), `12.5` (absolute seconds), `all*1`.
One JPEG holds up to 12 frames. Open it with the Read tool and judge like a director: Is the idea readable in one second? Is the face that
matters visible and expressive? Anything cropped, covered, intersecting, floating, facing the wrong way, too small, too dark? Is every text
legible and inside the frame? Does the gag land before the cut? Then fix and re-render.
Work in blocks of 3–5 shots (write → one sheet with 2–3 frames per shot, chosen at the moments that matter → fix). Budget: **at most 14 sheets
viewed in total**; the last one is the whole file, `"all*1" 5 384`. A JavaScript error names the shot and time; a failed `at()` lists the beat's words.

## 13. If the library falls short
Never edit a library file. Compose existing pieces or write a small local helper in your own file (`toon` + `geo.*`, see ENGINE.md and the
`toast()` / `crystalBall()` helpers in s1.js). If something in the library is broken, work around it and report it.

## 14. Final message (≤ 150 words)
Shots delivered, anything not done as briefed, library problems, and at most 3 timing wishes (e.g. “+0.6 s of silence after beat 3.4”).
