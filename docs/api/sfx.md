# Sound effects and film mix

`python3 src/audio/mix_film.py [--from S --to S] [--cues build/cues.json] [--jobs 4]` writes `build/audio/{narration,music,sfx,mix}.wav` and `report.txt`.

Cues: `[{id, start, end, sfx: [[tLocal, name, opts], …]}, …]`. Opts: `gain` (dB), `pan` (-1..1), `dur` (s, loops and some one-shots), `pitch` (semitones), `n` (repeats). Unknown names use the closest match (warning).

Music follows `script/music_map.json` (position syntax in `src/audio/music.py`).

## Control events
| name | effect |
|---|---|
| `music_stop` | music cuts out for `dur` s (default 2.2) or until `music_resume` |
| `music_resume` | ends a stop |
| `music_duck` | music -8 dB for `dur` s (default 2) |

## Effects
| name | what it sounds like | default length | typical use |
|---|---|---|---|
| `whoosh` | airy band-passed sweep, pans L to R | 0.40 s | transitions, cuts |
| `swish` | soft cloth movement | 0.30 s | arm/blanket moves |
| `pop` | bubbly upward pop | 0.11 s | labels, cards appearing |
| `blip` | tiny pitched tick | 0.09 s | list items, counters |
| `chime` | two glassy FM bells | 0.69 s | the assistant's voice |
| `ding` | glock ping | 0.90 s | done, idea |
| `success` | rising four-bell arpeggio | 0.94 s | task completed |
| `buzz` | double square buzzer | 0.23 s | polite "nope" |
| `typing` | random key clicks | 0.80 s | keyboard |
| `boing` | wobbling spring | 0.55 s | bounce gags |
| `slide` | slide whistle down | 0.50 s | falls |
| `squeak` | short rubbery squeak | 0.08 s | small movements |
| `thud` | low body hit | 0.28 s | landings |
| `pat` | soft dull pat | 0.08 s | hand on object |
| `cork` | cork pop | 0.12 s | opening, extraction |
| `footstep` | soft step (`n` walks) | 0.10 s | walking |
| `snore` | rattly inhale, whistled exhale | 1.20 s | sleepers |
| `cricket` | cricket chirps | 0.90 s | awkward silence |
| `birds` | distant birdsong | 4.00 s | morning |
| `servo` | small motor ramp | 1.00 s | machines moving |
| `steam` | hiss | 0.50 s | coffee |
| `hum` | 60 Hz mains hum | 2.00 s | appliances |
| `scrape` | ceramic slide | 0.50 s | mug on counter |
| `clink` | china tick | 0.30 s | cups, glass |
| `chain` | metal rattle | 0.55 s | chains |
| `clunk` | heavy lock snap | 0.50 s | padlock |
| `rustle` | paper/cloth crackle | 0.25 s | handling |
| `scribble` | marker stroke | 0.35 s | hand-drawn arrows |
| `riser` | noise + tone swell | 1.50 s | build-up |
| `impact` | deep boom | 1.40 s | big reveals |
| `sparkle` | random glock shimmer | 1.30 s | shiny, new |
| `record_scratch` | vinyl scratch | 0.32 s | interruption |
| `click` | dry mouse click | 0.03 s | cursor |
| `tap` | soft fingertip tap | 0.06 s | touch screens |
| `button` | bloop + sparkle (signature) | 0.84 s | the mint pill button |
| `notify` | two soft bells | 0.66 s | notifications |
| `error` | two falling tones | 0.41 s | UI failure |
| `type_on` | fast tiny ticks | 0.57 s | UI text appearing |
| `bubble_pop` | pop with a rising tail | 0.11 s | speech bubbles |
| `bot_talk` | 2-4 cute FM chirps | 0.34 s | AI speaking |
| `bot_happy` | rising chirps + ping | 0.93 s | AI pleased |
| `glitch` | bit-crushed stutter | 0.36 s | malfunction |
| `jingle` | boot-up chime (skipped inside stings/outro, where the music plays it) | 2.17 s | chapter cards |
| `rewind` | chattering tape rewind | 1.20 s | going back |
| `shutter` | camera double click | 0.14 s | photos |
| `stamp` | thump + slap | 0.28 s | approvals |
| `zap` | falling laser | 0.28 s | robot lasers |
| `beep` | plain beep | 0.13 s | devices |
| `honk` | double car horn | 0.38 s | cars |
| `car_pass` | engine + air passing L to R | 1.80 s | traffic |
| `engine` | sputtering old engine | 2.58 s | Gary's car |
| `drone` | rotor buzz | 3.00 s | delivery drones |
| `rain` | hiss with drops | 4.00 s | weather |
| `wind` | gusting noise | 4.00 s | outdoors, height |
| `fire` | rumble + crackles | 4.00 s | fireplace |
| `door_open` | latch, creak, air | 0.51 s | doors |
| `door_close` | air, thump, latch | 0.43 s | doors |
| `creak` | stick-slip groan | 0.80 s | wood, hinges |
| `splash` | burst + droplets | 0.70 s | water |
| `paper` | page rustle | 0.30 s | documents |
| `printer` | buzzing print bursts | 1.74 s | 40,000 pages |
| `coin` | two-note coin | 0.52 s | money |
| `cash` | cha-ching with rattle | 1.03 s | sales |
| `tick` | clock tick (`n` at 2/s) | 0.07 s | clocks |
| `alarm_bell` | twin-bell ringing | 1.28 s | alarm clock |
| `snip` | scissor double click | 0.12 s | cuts |
| `bonk` | hollow knock | 0.20 s | head bump |
| `wobble` | wavering tone | 0.80 s | unstable things |
| `tennis` | ball "pock" | 0.09 s | tennis |
| `whistle_ref` | referee pea whistle | 0.55 s | sports |
| `heartbeat` | lub-dub (`n`) | 0.77 s | suspense |
| `crowd_cheer` | formant voices + claps | 1.99 s | celebration |
| `applause` | many claps | 2.19 s | approval |
| `crowd_gasp` | breathy rising "oh" | 0.63 s | surprise |
| `bark` | two yaps | 0.36 s | dogs |
| `meow` | formant meow | 0.65 s | cats |
| `crunch` | bite crackles | 0.20 s | eating |
| `slurp` | rising filtered suck | 0.70 s | drinks |
| `gulp` | swallow | 0.23 s | drinking, nerves |
| `drumroll` | snare roll + cymbal at `dur` | 2.50 s | reveals |
| `rimshot` | ba-dum-tss | 1.45 s | punchlines |
| `sad_trombone` | wah-wah-waaah | 2.42 s | failure |
| `fanfare` | brass ta-ta-ta-taaa | 1.88 s | triumph |
| `harp` | upward glissando | 1.87 s | dreams |
| `timpani` | single low drum | 1.80 s | gravity |
| `gong` | long metallic gong | 3.00 s | solemn moments |
| `magic` | twinkle run | 1.50 s | magic |
| `sour_note` | badly bowed cello | 1.20 s | awkwardness |
| `band_sour` | out-of-tune band chord | 1.38 s | things going wrong |
| `party_horn` | buzzing blowout | 0.60 s | parties |
| `balloon` | deflating horn | 1.20 s | anticlimax |
| `confetti` | burst + paper ticks | 0.94 s | celebration |
