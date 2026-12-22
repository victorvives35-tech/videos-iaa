# #108 encuentro — notes

Title: «¿A que voy yo y lo encuentro?» 👀🔍 #humor #madres #absurdo #shorts #fyp
TOTAL 31.06 s (voice 30.64 s + VO 0.15 + 0.3 tail). The brief targeted 23-27 s, but the script is fixed and the gaps between lines are already ≤ 0.15 s (0.25 s before the mother's lines, 0.35 s after «Y estaba.» for the fanfare hit).
Look: setup({look: 'clean'}), pat.js only (planks, dots, stripes, checker, diamonds, custom tartan), no Poly Haven / pbr / hdri.

## Shots (cuts from word times, see `window.__SHOTS`)
| # | start s | shot |
|---|---|---|
| A | 0.00 | HOOK: son ECU screaming in a clothes tornado, giant white charger in the foreground with the «¡ESTÁ AHÍ!» pill, stopwatch 19:58→20:00 |
| B | 1.21 | son searches the giant fishbowl, face against the glass, fish |
| C | 2.01 | son crawls out from under the bed, dust bunnies on his hair |
| D | 3.22 | mom in the doorway, low angle, hands on hips, brow raised, RED GLASSES on her head |
| D2 | 5.07 | mom MCU, bubble «¿A que voy yo y lo encuentro?» |
| E | 6.24 | son ECU gulps («GLUP») |
| F | 7.22 | western slow-mo walk-in, apron in the wind, stopwatch 00:01 → 00:02 |
| F2 | 7.86 | over the desk (same axis as the hook): she lifts ONE sock, charger revealed, sparkles, 00:03, stamp «✓ 3 SEGUNDOS» |
| G | 8.96 | «delante de tus narices»: her hand dangles the charger next to his nose, eye twitch |
| H | 11.17 | studio comparison: son on a low podium with hourglass «TÚ 20 min», mom on podium 1 with gold stopwatch «TU MADRE 3 s» |
| H2 | 12.44 | push-in on mom, bigCounter «×400 MÁS RÁPIDA» |
| I | 14.92 | Navy control room: three sweating admirals (group medium shot), the S-00 submarine parked right behind them through the window, red phone «¡RIIING!» |
| I2 | 16.50 | mint sonar «SUBMARINO: ???» + ringing red phone |
| J | 17.54 | exterior along the 81 m hull (seagull on the sail), bigCounter «81 m / 3.000 TONELADAS» |
| K | 19.08 | mom walks in with the tartan trolley checking her watch, stopwatch 00:01-00:03 |
| L | 20.38 | mom MCU, bored, points back without looking: the sub (with parking ticket) behind her; bubble «Está donde lo dejasteis.» |
| M | 22.53 | the admirals spin round at once «¡¿?!» |
| M2 | 22.87 | through the glass: sail S-00, seagull, «MULTA 90 €» on the periscope, stamp «✓ ENCONTRADO» |
| N | 23.85 | giant medal on mom, she is already leaving with the trolley, «¡HÉROE!» |
| O | 24.90 | home: mom screaming in her own clothes tornado (glasses on her head, medal on) |
| P | 26.74 | mom shouting «¿Alguien ha visto mis gafas?», push-in to the glasses with arrow + circle |
| Q | 28.70 | son in the doorway, same low angle and pose as D, bubble «¿A que voy yo y las encuentro?»; CTA from 28.71 |
| R | 29.48 | LOOP: same camera/composition as frame 0 (son in the tornado, charger + «¡ESTÁ AHÍ!») until END 31.06 |

## Audio (voice 510 characters; effects generated 45.7 s incl. 22 s music bed and one silent stamp re-generated)
Levels measured with ffmpeg volumedetect on each file, + 20·log10(volume).
| file | raw mean dB | vol | mean after vol dB | overlaps speech | over closing line | when (s) |
|---|---|---|---|---|---|---|
| voice.mp3 | -19.7 | 1.25 | -17.8 | — | — | 0.15-30.79 |
| sfx/bed.mp3 | -15.2 | 0.15 | -31.7 | yes | no (ends 28.51, faded) | 0.00-22.05, 21.50-28.51 |
| sfx/ticktock.mp3 | -26.7 | 0.9 | -27.6 | yes | no | 0.00-3.22 |
| sfx/tornado.mp3 | -20.9 | 0.5 | -26.9 | yes | no | 0.00-1.36, 24.90-26.84 |
| sfx/gulp.mp3 | -10.3 | 0.15 | -26.8 | yes | no | 6.49-7.22 |
| sfx/western.mp3 | -18.0 | 0.4 | -26.0 | yes | no | 7.17-9.68 |
| sfx/tick.mp3 | -35.8 | 2 | -29.8 | yes | no | 7.30, 7.56, 8.06, 19.43, 19.78, 20.13 |
| sfx/ding.mp3 | -23.5 | 0.75 | -26.0 | yes | no | 8.06-9.11 |
| sfx/stamp.mp3 | -17.9 | 0.39 | -26.1 | yes | no | 8.16, 22.99 |
| sfx/twitch.mp3 | -22.1 | 0.6 | -26.5 | yes | no | 10.37-11.21 |
| sfx/phone.mp3 | -8.7 | 0.13 | -26.4 | yes | no | 15.22-17.26 |
| sfx/sonar.mp3 | -18.5 | 0.4 | -26.5 | yes | no | 16.50-18.54 |
| sfx/cart.mp3 | -23.2 | 0.7 | -26.3 | yes | no | 19.08-21.12 |
| sfx/gull.mp3 | -17.3 | 0.36 | -26.2 | yes | no | 22.87-24.38 |
| sfx/fanfare.mp3 | -13.4 | 0.6 | -17.8 | no (fills the gap after «Y estaba.») | no | 23.73-24.11 |
| sfx/whoosh.mp3 | -15.8 | 0.3 | -26.3 | yes | no | 11 shot cuts (last 24.82) + 27.55 (glasses zoom, ends 28.39) |
Closing line «Sígueme para más datos raros» starts at 28.76: nothing plays under it except the voice.

## Checked
- stt_local.py: all 11 lines transcribed correctly (no re-rolls).
- Snapshots of every shot while building, a full sweep every 0.4 s (78 frames), then re-snaps of the fixed shots.
- Fixed during review: charger not visible in the hook (re-framed, scaled ×1.5, prongs to camera, «¡ESTÁ AHÍ!» pill readable at frame 0); tornado pieces covering faces / out of frame (tighter radius, nothing between camera and face); sonar console blocking three navy shots (moved to the side wall); submarine not visible behind the admirals (moved closer, deep navy, S-00 raised, V formation); J re-staged as an exterior along the hull; dangling cable crossing the caption (mom's hand + horizontal sleeve below the caption); bubbles over mouths (D2, E removed, L, P lowered); «ENCONTRADO» stamp only 0.25 s (now 0.9 s); timer over mom's feet in K; table intruding in the under-bed shot; murky fishbowl shot (son beside the bowl, lighter glass); stronger hands-on-hips pose; fanfare and a whoosh overlapping speech / closing line.
- Last frame (31.0) uses the same camera and composition as frame 0.

## Known weak points
- 31 s instead of 23-27 s (fixed script at natural pace).
- B (fishbowl) is only 0.8 s and the face behind the glass is slightly washed out.
- In F2 the red glasses sit close to the caption band (≈ y 420 px), just below it.
- M: the side admirals are cut by the frame edges and «¡¿?!» sits just under the central admiral's chin.
- The «81 m» painted on the hull in J is small; the size reads mainly from the counter and the receding hull.
- No visual for «las lentejas al fuego» in N (she just leaves with the trolley).
