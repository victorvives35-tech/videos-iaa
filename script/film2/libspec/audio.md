# Assignment: sound for film 2 — new effects and music moods

You own (edit only these): `src/audio/sfx.py` and `src/audio/music.py` (**append-only**, see rule 1), `docs/api/sfx2.md` (new),
scratch under `build/film2/audio_dev/`. Read first: `docs/api/sfx.md`, `src/audio/synth.py` (the instruments and filters you build
with), `src/audio/sfx.py` (how effects are written and registered in `_TABLE`, `_GAP`, `_LOOPS`), `src/audio/music.py` (the `SPECS`
pattern engine and the through-composed moods), `src/audio/spec.py` (spectrogram PNGs for checking), `src/audio/mix_film.py`
(how cues and the music map are consumed — do not edit it).

The film: **“What Happens When AI Lets Animals Talk?”** — a ~19-minute animated explainer. An app translates animals; the picture
is full of dogs, cats, birds, farm animals, whales. Everything in this channel's sound is **synthesised in Python in a toy-like,
friendly house style** (no samples, no downloads): animal voices are cartoon impressions made from formants, chirps and filtered
noise, never realistic recordings and never harsh. Narration runs over everything, so effects are short, clear and sit in the
mid/high band; nothing may mask speech (keep sustained energy out of 300–3000 Hz in loops, keep loops quiet).

## Hard rules
1. **Film 1 must keep sounding exactly as it does.** Do not change any existing effect, instrument, mood, table entry or default.
   Only ADD: new generator functions, new entries in `_TABLE` / `_GAP` / `_LOOPS`, new `SPECS` entries and new mood functions
   registered in `MOODS`. Prove it at the end: before you start, write the md5 of the rendered samples of every existing effect
   (seed 0, default opts) and of every existing mood (`MOODS[name](8.0, seed=1)`) to `build/film2/audio_dev/before.json`;
   at the end recompute and compare — all must match.
2. Deterministic: seeded `rng(seed)` only. No network, no installs, no git, no sub-agents.
3. Each effect is registered with a sensible peak level and reverb send, consistent with the existing table (UI sounds around
   −19 dBFS, voices −18 … −20, ambience loops −25 … −28).
4. Loops (`dur` option) must be seamless enough to run 3–12 s, with soft fade-in/out (see `_ambient`).
5. You cannot hear. Check every sound numerically: duration, peak, spectral centroid, a spectrogram PNG (`spec.py`) that you LOOK at
   (Read tool) for the envelope and pitch contour you intended. Describe each sound honestly in the doc.

## New effects (names are fixed — animators are already using them)
Translator (the app's voice; used hundreds of times, so they must be pleasant, short and not tiring):
| name | what | length |
|---|---|---|
| `tr_listen` | the app starts listening: soft rising two-note bloop with a faint shimmer | 0.45 s |
| `tr_ding` | a translation arrives — the film's signature: warm two-bell chime (a fifth) with a tiny pop on the attack; three subtly different variants chosen by seed so repeats don't fatigue | 0.6 s |
| `tr_think` | decoding: quick soft warbling ticks (loop, `dur`) | 0.8 s |
| `tr_error` | cannot translate: two muted falling tones and a small glitch tail | 0.5 s |
| `tr_none` | "(nothing)": one hollow low blip | 0.25 s |
| `overheat` | a gadget overheats: rising electric whine, a pop, steam hiss | 1.4 s |

Animal voices (cartoon impressions; `pitch` option already exists globally; `n` repeats):
| name | what | length |
|---|---|---|
| `whine` | dog whine, falling-rising | 0.6 s |
| `pant` | happy dog panting (loop) | 1.5 s |
| `sniff` | three quick sniffs | 0.5 s |
| `howl` | small comic howl "a-wooo" | 1.4 s |
| `growl` | short comic growl | 0.7 s |
| `tail_thump` | a tail thumping the floor (soft double thump; `n`) | 0.3 s |
| `purr` | cat purr (loop) | 2.0 s |
| `hiss` | cat hiss | 0.5 s |
| `moo` | gentle low moo (formant voice, slow vibrato) | 1.2 s |
| `cowbell` | small dull bell | 0.4 s |
| `cluck` | one hen cluck "bk-bkaw" (`n`) | 0.35 s |
| `hens` | a flock of hens murmuring (loop) | 3.0 s |
| `chicks` | peeping chicks (loop) | 2.0 s |
| `oink` | pig grunt (pitch +3 = happy, −3 = unhappy must both read) | 0.3 s |
| `baa` | sheep bleat with tremolo | 0.7 s |
| `tweet` | one songbird phrase, different for each seed | 0.5 s |
| `chorus` | dense dawn chorus, many birds (loop) — louder and busier than the existing `birds` | 4.0 s |
| `seagull` | laughing gull cry "kyow-kyow-kyow" | 0.9 s |
| `goose` | goose honk (`n`) | 0.4 s |
| `pigeon` | pigeon coo "oo-OO-oo" | 0.8 s |
| `flap` | wing flaps (`n`) | 0.35 s |
| `elephant` | elephant trumpet | 1.2 s |
| `rumble` | elephant low rumble — add upper harmonics so it survives phone speakers | 1.8 s |
| `bat` | high squeaky chitter (`n`) | 0.35 s |
| `squirrel` | fast chattering "chk-chk-chk" | 0.5 s |
| `prairie` | prairie-dog alarm "yip!" (`n`) | 0.22 s |
| `raccoon` | chittering purr-trill | 0.5 s |
| `snort` | deer / cow snort | 0.3 s |
| `bee` | one bee buzzing past (loop, `dur`) | 1.5 s |
| `swarm` | many bees (loop) | 3.0 s |
| `wasp` | angrier, thinner buzz (loop) | 1.2 s |
| `mosquito` | thin high whine that wavers (loop) | 1.5 s |
| `whale_clicks` | one sperm-whale coda: 5–9 clicks in a clear rhythm (seed picks the rhythm; resonant, slightly underwater) | 1.2 s |
| `whale_song` | long low moan with a slow upward slide | 2.5 s |
| `bloop` | fish mouth bubble | 0.15 s |

World:
| name | what | length |
|---|---|---|
| `bubbles` | a run of rising bubbles | 1.0 s |
| `underwater` | muffled deep-water ambience (loop) | 4.0 s |
| `sonar` | one soft sonar ping with a tail | 1.0 s |
| `waves` | gentle surf (loop) | 4.0 s |
| `ship_horn` | deep ship horn, two notes | 1.6 s |
| `ship_engine` | slow engine throb heard through water (loop) | 3.0 s |
| `truck` | diesel lorry idling / approaching (loop; plain, not menacing) | 3.0 s |
| `kibble` | dry food poured into a bowl | 0.8 s |
| `squeaky_toy` | rubber toy squeak-honk (`n`) | 0.25 s |
| `rip` | fabric tearing | 0.4 s |
| `scan` | airport scanner beep-sweep | 0.7 s |
| `murmur` | indoor crowd murmur, hall-sized (loop) | 3.0 s |
| `bell_small` | tiny collar bell jingle | 0.4 s |

## New music moods (`MOODS[name](dur, seed)`; the pattern engine makes most of them a `SPECS` entry)
The first film's moods stay available. Add these, each clearly different from the others in tempo, key and instrumentation, all
quiet enough in the mid band to sit under narration:
| name | feel | used for |
|---|---|---|
| `walkies` | the dog theme: bright, bouncy, whistled tune over ukulele and brushes, ~118 bpm, major | dogs at home, section 3 |
| `slink` | the cat theme: slinky pizzicato bass and muted trumpet, swung, ~92 bpm, minor with a wink | cat scenes |
| `ocean` | slow, wide and weightless: soft pad, harp-like arpeggios, a distant bell, ~66 bpm | whales, the sea |
| `savanna` | warm marimba/kalimba pattern with hand-drum feel, ~100 bpm, major pentatonic | elephants, wild animals |
| `pasture` | gentle and a little wistful: plucked/uke arpeggios, soft glock, no drums, ~76 bpm | the farm (the quiet part) |
| `naturedoc` | noble nature-documentary parody: warm horns over slow strings/pad, timpani touches, ~72 bpm | documentary gags, dawn chorus |
| `bureau` | bureaucratic comedy: tuba-like bass, woodblock, clarinet-ish muted line, a polite march, ~104 bpm | unions, contracts, complaints desks, the UN |
| `hook2` | through-composed 60-second opening for this film (see below) | section 1 |
| `listening` | through-composed, very sparse: a single soft pulse and wide pad that leaves room, resolving warmly at the end | the last minutes (7.7–8.8) |

`hook2(dur, seed, **kw)`: a curious, sneaky-playful opening in the family of the existing `groove` (different key and tune): 4 s of
soft pad + glock "morning" → a pizzicato/marimba groove that builds. It must work for any `dur` from 10 to 70 s and end on a button
chord. No hard-coded story timings (the editor places silences with `music_stop` cues).

## Check and hand in
* `python3 - <<'PY'` render every new effect and mood, print duration / peak / centroid; write spectrogram PNGs for the ones whose
  contour matters (`moo`, `howl`, `seagull`, `elephant`, `whale_clicks`, `tr_ding`, `chorus`, three moods) and look at them.
* A dry mix test: `FILM=2 python3 src/audio/mix_film.py --from 0 --to 60` must run without errors if `build/film2/cues.json` exists
  (if the tool cannot run yet because the film is still being assembled, say so — do not edit the mixer).
* `docs/api/sfx2.md`: the tables above with your final lengths and an honest one-line description of each sound and each mood.
* Final message (≤ 150 words): what was added, the md5 no-regression result, anything weak or skipped.
