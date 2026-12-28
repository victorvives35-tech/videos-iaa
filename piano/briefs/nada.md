# #183 `nada` — «Si tu novia dice "no me pasa nada", NO le digas "ah, vale"»

First video with the NEW LOOK: 2D stick people (lib/palo.js) inside a detailed, properly lit 3D world, like @RicksClips3000, with the voice and the kind of idea of Lo Que Pasa.
This brief overrides `_comun.md` where they differ (characters, look, caption place and font). No insults, no brand mark, no numbered steps.

## Voice (recorded; `v/nada/lines.json`, run once: `python3 tts_multi.py v/nada`, only line 1 is new)
N = `lqp` narrator · G = girlfriend (Eva) · B = boyfriend (Leo)
0 N ¿Sabías que si tu novia te dice:
1 G No. No me pasa nada.
2 N Lo más recomendable es preguntárselo otra vez, y no contestarle:
3 B ¡Ah, vale!
4 N Ponerte las gafas de sol, bailar el Fortnite encima del sofá, y pedirte una pizza familiar para ti solo?
5 N Porque un «no me pasa nada» es como cuando el mar se retira de golpe: todo en calma, hasta que el agua sube quinientos veinticuatro metros, y te pasa por encima del Empire State.
6 N Así que lo más probable es que te quedes sin novia y sin sofá.
7 G Que no me pasa nada.
8 B ¡Ah, vale!
Total ≈ 30 s. Balance levels per line (`vol`): every line within ±1.5 dB of the narrator. Gaps ≈ 0.12-0.2 s, never > 0.35 s; trim long inner silences of line 5 if there are any > 0.3 s. Never speed up.

## Cast (own designs, keep them)
- LEO: `hair: HAIRS.quiff('#d9682a')`, `outfit: OUTFITS.stripes()`. Clueless, happy, loose; big moves.
- EVA: `hair: HAIRS.long('#4a2238')`, `outfit: OUTFITS.daisy()`, `lashes: true, bodyT: .175`. Hardly moves; all in the eyes (half lids, sideways look, one eyebrow). The joke is her stillness next to his party.
See `v/_palo/sheet.html` and take pictures of it first. If you need a new prop, hat, mouth or outfit, add it to your scene (`hold`, `over`, `hat`, `front`) or, if generally useful, to lib/palo.js without changing what exists.

## World: rich and lit, not flat pastel
`setup({look: 'palo'})`. PBR textures through `pbr()` (floor `wood_floor_deck`, wall `plastered_wall_04` with `match`, sand `sand_01`, asphalt, metal…; `python3 polyhaven.py tex <id>` for others such as `herringbone_parquet`, `wood_table_001`, `fabric_pattern_05`). Furniture from lib/kit.js dressed with texture (`pbrDetail`), bevels, small real objects (remote, crisps, mugs, books, plant, string lights, frames, console). Warm low sun coming through a window with the sea outside, long soft shadows, cooler fill. No black gaps: the room has a ceiling or a wall higher than the frame.
- A) living room by the sea. B) the same sofa standing on a real beach (wet sand, stranded rowing boat, rubber ring, starfish, flopping fish). C) New York from the air: a hand-built Empire State (setbacks, window rows, spire) among other towers. D) endless calm sea at sunset.
- The wave is the star: a thick curved wall of translucent blue-green water with foam lip, streaks, spray and things inside it (fish, a traffic light, a paddle boat). Build it well: it must feel huge.

## Picture (cut on word onsets; ≈ 14-16 shots of 1.2-3 s, calm camera: slow pushes, one tilt up, at most 2 flashy transitions)
1. Frame 0: medium two-shot on the sofa. He throws a crisp in the air and catches it, playing a console; she sits with crossed arms staring away. Frost creeps over her half of the sofa.
2. Close on her: «No. No me pasa nada.» Only her eyes move. Wall thermometer behind her drops to −12.
3. «lo más recomendable»: he kneels with a blanket and a hot chocolate, worried and sweet; small green pill «✓ BIEN».
4. «y no contestarle» → huge close-up of him, thumb up, enormous grin: «¡Ah, vale!». Behind him, out of focus in size but clear, she turns her head slowly to camera, eyes wide.
5. Sunglasses fall on his face, glint, finger guns.
6. He dances on the sofa (your own silly dance: swinging arms and hips, big squash on every beat, disco light). She bounces on the cushion at every beat with the same dead face. This is the first laugh: hold it.
7. Pizza box as big as a table; he folds the whole pizza into his mouth; cheese strings; her left eyelid twitches. Pill «FAMILIAR · PARA 1».
8. «Porque un "no me pasa nada"»: slow push to her face. She smiles. Music stops, a gull. That smile is scary.
9. «el mar se retira de golpe»: B. The sea runs away behind them to the horizon, boat left on the sand, fish flopping; he goes on eating pizza in a deck-chair pose. «todo en calma».
10. «hasta que el agua sube»: their shadow turns into the shadow of the wave; camera tilts up and up the wall of water; big counter 0 → 524 M with «ALASKA, 1958» as its small label. His slice drops.
11. «te pasa por encima del Empire State»: C. He surfs screaming on the pizza box over the spire; she passes calmly on the sofa, arms crossed. Two height tags: «524 M» on the water, «EMPIRE STATE · 443 M» on the tower.
12. «sin novia y sin sofá»: D. He floats soaked on the pizza box with an octopus on his head, she sails away on the sofa with a blanket as a sail, perfectly dry.
13. Close on her over the back of the sofa: «Que no me pasa nada.»
14. He puts the wet sunglasses back on, thumb up: «¡Ah, vale!». A new shadow grows over him; he looks up. Hard cut to frame 0 (exact match, loop).
Pill «Sígueme para más» during 12-14.

Acting: anticipation, overshoot and settle on every move, squash on landings, eyes that lead the head, blinks, a talking mouth (`open` from talkAmt) only for the one who speaks. Nobody frozen except her on purpose (she still breathes and blinks).
Stick-people care: hands really touch what they hold; feet on the floor; sitting figures use `sit()` with the hip at seat height, in front of the back cushions and behind any armrest that should cover them; nobody's face behind the captions (captions at y ≈ 1270-1360) or cut by the frame side.

## Captions, cards
`makeCaptions` in groups of 1-3 words, normal sentence case; white, with the key word in yellow `#ffd21a`; Eva's lines pink `#ff7ab8`, Leo's `#ffa14a`. Cards and pills in the same font (`900 …px MS`), dark ink box, white border; one at a time.

## Sound
New effects for this video in v/nada/sfx with sfxgen.py (≤ 45 s in total): bouncy relaxed bed, frost creak, sunglasses glint, sofa springs, small disco loop, pizza box + cheese, gull and wind, sea sucking back over pebbles, giant wave rumble that grows, splash, calm sea, ukulele sting for the end. Quiet under the voice (≥ 6 dB below), bed off for shot 8, biggest moment at 10-11.

## Data (checked)
Lituya Bay, Alaska, 9 July 1958: the water ran up the slope to 524 m (1,720 ft), the highest ever recorded. Empire State Building: 443 m with the antenna. 524 > 443.

## Title (95 characters)
Si tu novia dice «no me pasa nada», NO le digas «ah, vale» 🌊 #humor #novia #pareja #shorts #fyp
