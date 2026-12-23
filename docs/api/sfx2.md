# New sounds of film 2 — effects and music moods

Added to `src/audio/sfx.py` and `src/audio/music.py` (append-only: every effect and mood of the first film renders byte-identical, checked by md5).
Use them exactly like the old ones (`docs/api/sfx.md`): `sfx: [[tLocal, name, { gain, pitch, pan, n, dur, seed }]]`.
`loop` = an ambience that lasts as long as `dur` says (give `dur`); `n` = number of repeats where the description mentions it.

## The translator

| name | what | length | level | loop |
|---|---|---|---|---|
| `tr_listen` | the app starts listening: soft rising two-note bloop with a faint shimmer | 0.43 s | -20 dB |  |
| `tr_ding` | a translation arrives — the film's signature: warm two-bell chime (a fifth) with a tiny pop on the attack; three subtly different variants chosen by seed so repeats don't fatigue | 0.60 s | -19 dB |  |
| `tr_think` | decoding: quick soft warbling ticks (loop, `dur`) | 0.80 s | -24 dB | yes |
| `tr_error` | cannot translate: two muted falling tones and a small glitch tail | 0.46 s | -19 dB |  |
| `tr_none` | "(nothing)": one hollow low blip | 0.24 s | -20 dB |  |
| `overheat` | a gadget overheats: rising electric whine, a pop, steam hiss | 1.39 s | -18 dB |  |

## Dogs and cats (old names `bark`, `meow` still work)

| name | what | length | level | loop |
|---|---|---|---|---|
| `whine` | dog whine, falling-rising | 0.60 s | -20 dB |  |
| `pant` | happy dog panting (loop) | 1.50 s | -24 dB | yes |
| `sniff` | three quick sniffs | 0.47 s | -21 dB |  |
| `howl` | small comic howl "a-wooo" | 1.40 s | -19 dB |  |
| `growl` | short comic growl | 0.70 s | -19 dB |  |
| `tail_thump` | a tail thumping the floor (soft double thump; `n`) | 0.28 s | -18 dB |  |
| `purr` | cat purr (loop) | 2.00 s | -24 dB | yes |
| `hiss` | cat hiss | 0.50 s | -21 dB |  |

## Farm

| name | what | length | level | loop |
|---|---|---|---|---|
| `moo` | gentle low moo (formant voice, slow vibrato) | 1.20 s | -18 dB |  |
| `cowbell` | small dull bell | 0.40 s | -20 dB |  |
| `cluck` | one hen cluck "bk-bkaw" (`n`) | 0.33 s | -19 dB |  |
| `hens` | a flock of hens murmuring (loop) | 3.00 s | -25 dB | yes |
| `chicks` | peeping chicks (loop) | 2.00 s | -25 dB | yes |
| `oink` | pig grunt (pitch +3 = happy, −3 = unhappy must both read) | 0.30 s | -18 dB |  |
| `baa` | sheep bleat with tremolo | 0.70 s | -19 dB |  |

## Birds

| name | what | length | level | loop |
|---|---|---|---|---|
| `tweet` | one songbird phrase, different for each seed | 0.46 s | -20 dB |  |
| `chorus` | dense dawn chorus, many birds (loop) — louder and busier than the existing `birds` | 4.00 s | -24 dB | yes |
| `seagull` | laughing gull cry "kyow-kyow-kyow" | 0.89 s | -19 dB |  |
| `goose` | goose honk (`n`) | 0.40 s | -18 dB |  |
| `pigeon` | pigeon coo "oo-OO-oo" | 0.79 s | -20 dB |  |
| `flap` | wing flaps (`n`) | 0.32 s | -21 dB |  |

## Wild animals

| name | what | length | level | loop |
|---|---|---|---|---|
| `elephant` | elephant trumpet | 1.20 s | -18 dB |  |
| `rumble` | elephant low rumble — add upper harmonics so it survives phone speakers | 1.80 s | -17 dB |  |
| `bat` | high squeaky chitter (`n`) | 0.31 s | -21 dB |  |
| `squirrel` | fast chattering "chk-chk-chk" | 0.44 s | -20 dB |  |
| `prairie` | prairie-dog alarm "yip!" (`n`) | 0.20 s | -19 dB |  |
| `raccoon` | chittering purr-trill | 0.50 s | -20 dB |  |
| `snort` | deer / cow snort | 0.30 s | -19 dB |  |

## Insects

| name | what | length | level | loop |
|---|---|---|---|---|
| `bee` | one bee buzzing past (loop, `dur`) | 1.50 s | -25 dB | yes |
| `swarm` | many bees (loop) | 3.00 s | -26 dB | yes |
| `wasp` | angrier, thinner buzz (loop) | 1.20 s | -26 dB | yes |
| `mosquito` | thin high whine that wavers (loop) | 1.50 s | -28 dB | yes |

## Sea

| name | what | length | level | loop |
|---|---|---|---|---|
| `whale_clicks` | one sperm-whale coda: 5–9 clicks in a clear rhythm (seed picks the rhythm; resonant, slightly underwater) | 1.08 s | -18 dB |  |
| `whale_song` | long low moan with a slow upward slide | 2.50 s | -18 dB |  |
| `bloop` | fish mouth bubble | 0.15 s | -19 dB |  |
| `bubbles` | a run of rising bubbles | 0.84 s | -20 dB |  |
| `underwater` | muffled deep-water ambience (loop) | 4.00 s | -25 dB | yes |
| `sonar` | one soft sonar ping with a tail | 1.06 s | -20 dB |  |
| `waves` | gentle surf (loop) | 4.00 s | -26 dB | yes |
| `ship_horn` | deep ship horn, two notes | 1.60 s | -16 dB |  |
| `ship_engine` | slow engine throb heard through water (loop) | 3.00 s | -24 dB | yes |

## World

| name | what | length | level | loop |
|---|---|---|---|---|
| `truck` | diesel lorry idling / approaching (loop; plain, not menacing) | 3.00 s | -23 dB | yes |
| `kibble` | dry food poured into a bowl | 0.72 s | -19 dB |  |
| `squeaky_toy` | rubber toy squeak-honk (`n`) | 0.25 s | -21 dB |  |
| `rip` | fabric tearing | 0.40 s | -19 dB |  |
| `scan` | airport scanner beep-sweep | 0.70 s | -20 dB |  |
| `murmur` | indoor crowd murmur, hall-sized (loop) | 3.00 s | -27 dB | yes |
| `bell_small` | tiny collar bell jingle | 0.38 s | -22 dB |  |

## Music moods

Chosen in `script/film2/music_map.json` (the editor places them; shot authors do not).

| mood | feel |
|---|---|
| `walkies` | the dog theme: bright, bouncy, whistled tune over ukulele and brushes, ~118 bpm, major — dogs at home, section 3 |
| `slink` | the cat theme: slinky pizzicato bass and muted trumpet, swung, ~92 bpm, minor with a wink — cat scenes |
| `ocean` | slow, wide and weightless: soft pad, harp-like arpeggios, a distant bell, ~66 bpm — whales, the sea |
| `savanna` | warm marimba/kalimba pattern with hand-drum feel, ~100 bpm, major pentatonic — elephants, wild animals |
| `pasture` | gentle and a little wistful: plucked/uke arpeggios, soft glock, no drums, ~76 bpm — the farm (the quiet part) |
| `naturedoc` | noble nature-documentary parody: warm horns over slow strings/pad, timpani touches, ~72 bpm — documentary gags, dawn chorus |
| `bureau` | bureaucratic comedy: tuba-like bass, woodblock, clarinet-ish muted line, a polite march, ~104 bpm — unions, contracts, complaints desks, the UN |
| `hook2` | through-composed 60-second opening for this film (see below) — section 1 |
| `listening` | through-composed, very sparse: a single soft pulse and wide pad that leaves room, resolving warmly at the end — the last minutes (7.7–8.8) |
