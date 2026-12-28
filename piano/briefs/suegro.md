# #184 `suegro` — «En Nochevieja, NO le quites el peluquín a tu suegro»

Same look as #183 `nada` (2D stick people from lib/palo.js in a detailed, lit 3D world; captions, cards and colours handled the same way), new world, cast and gags. This brief overrides `_comun.md` where they differ. The user's words for this one: «haz muy graciosos los vídeos». Every shot needs its own visual joke and the acting must sell it. No insults, no brand mark, no numbered steps. Keep the pace calm: the laugh needs a clear picture and a held face.

## Voice (ready: voice.mp3, words.json, lines_out.json; made by `tts_multi.py` + `voice_tight.py v/suegro`, don't rerun)
N = narrator · S = father-in-law · B = Dani, the boyfriend. Word index in brackets.
0 N ¿Sabías que si en Nochevieja tu suegro te dice: [0-8]
1 S A ver. Di unas palabras. [9-13]
2 N Lo más recomendable es levantar la copa y decir: [14-22]
3 B ¡Salud! [23]
4 N Y no subirte a la mesa [24-29], hacer la Justicia Naranja encima de los langostinos [30-37], llamar «bro» a tu suegra [38-42], y limpiarte la boca con el peluquín de tu suegro? [43-52]
5 N Porque un suegro callado es como una botella de champán [53-62]: por fuera, muy elegante [63-66], y por dentro, seis atmósferas, [67-71] el triple que la rueda de un coche. [72-79]
6 N Así que lo más probable es que te quedes sin uvas y sin dientes. [80-93]
7 S Y eso no era la Justicia Naranja. [94-100] ¡Esto es la Justicia Naranja! [101-105]
8 B ¡Faluf! [106]   (= «¡Salud!» without teeth)
Total 31.4 s.

## Cast (own designs)
- DANI: black curls, wine-red jacket over a white shirt, mustard bow tie. Eager to please, zero judgement.
- SUEGRO: big round body, navy suit, red tie, thick grey moustache, and an OBVIOUSLY fake shiny chestnut toupee, slightly crooked, sitting like a cat on his head (separate object: it can be lifted; a bald shiny head with three hairs underneath). Never raises his voice; all in the eyebrows and the moustache.
- SUEGRA: violet-grey bun, pearls, emerald dress with a brooch, round glasses. Unshakeable, efficient, has clearly done this before.
- NOVIA: long blonde hair, silver sequin dress, paper crown. Background gag: she slides lower and lower behind the table in embarrassment, until only the crown and two eyes are left.
- ABUELA: white curls, purple shawl, party hat, asleep on her fist with a snot bubble. Background gag that grows: nothing wakes her (prawns land on her hat, foam covers her, the ceiling falls around her).
New hair (toupee, bald, curls variants), suit and dress outfits go in the scene's props.js or, if generally useful, in lib/palo.js without changing what exists.

## World
`setup({look: 'palo'})`. A Spanish dining room on New Year's Eve at night: long table with a white cloth and lace, gold rim plates, tray of prawns on ice, a ham on its wooden stand, turrón, candles, champagne in a bucket, a small bowl with 12 grapes per person; sideboard with crockery, Christmas tree with lights, tinsel, family pictures (all with the toupee: baby, communion, wedding… one small readable joke), TV with a clock tower at 23:5x, balcony with the night city and fireworks. PBR wood floor, wallpaper with a pattern, warm lamps + candles against blue night: rich, contrasted, no black gaps, no empty walls. Nothing like the `nada` room (that one was daytime, teal, sea).

## Picture (cut on word onsets; ≈ 15-17 shots, calm camera, at most 2 flashy transitions)
1. [0-8] Frame 0, medium-wide of the whole table: SUEGRO taps his glass with a knife, everyone turns to DANI, who has a whole prawn sticking out of his mouth. Frozen. The prawn goes in slowly.
2. [9-13] Close on SUEGRO, low angle, one eyebrow climbs. A hair of the toupee moves by itself.
3. [14-23] DANI stands, raises the glass, «¡Salud!»; small green pill «✓ BIEN»; SUEGRO nods one millimetre; SUEGRA wipes a tear.
4. [24-29] Hard cut to his shoe coming down in the middle of the table; plates jump, ABUELA doesn't.
5. [30-37] THE ORANGE JUSTICE, full body, on the prawn tray, prawns flying to the beat; name tag «JUSTICIA NARANJA». It must be recognisable as that Fortnite dance: wide stance, knees bent and swinging together left-right on every half beat; both loose forearms swinging the same way and crossing in front of the belly, one hand going far out past the hip while the other crosses, then the arms sweep round in a windmill, fast (≈ 130 bpm), head still, dead-serious face. A prawn lands on ABUELA's hat. This one is slightly clumsy.
6. [38-42] He leans down, arm around SUEGRA, fist held out for a bump, «bro». Close two-shot. She looks at the fist. At the camera. At the fist. Her glasses fog.
7. [43-49] Without looking he reaches for a «napkin»… wipes his mouth slowly, both cheeks, with the toupee. Prawn sauce on it. Hold.
8. [50-52] Wide: SUEGRO bald, a perfect reflection of the candle on his head, blinking once. Whole table with open mouths; NOVIA only crown and eyes. Music dead, a single cricket or the fridge hum. The biggest silence of picture (the voice keeps going).
9. [53-66] SUEGRO, elegant, straight, smiling politely, adjusting his cuffs; cut-out label like a champagne label fades in on his chest («RESERVA 1961»). Slow push.
10. [67-79] Inside starts: face goes from pink to red bottom-up like a thermometer, cheeks and neck swell, the tie stands up, buttons fly, his head sits under a champagne WIRE CAGE. Pressure gauge card 0 → 6 ATM, then «RUEDA DE COCHE: 2 ATM» next to it. Meanwhile SUEGRA, calm as a waiter, folds a napkin over her arm, tilts him 45°, loosens the wire and aims him at DANI. NOVIA moves her chair out of the way. DANI still smiling with the toupee in his hand.
11. [80-86] POP: the foam jet hits DANI full in the face and drives him up through the ceiling (tidy round hole of his own shape, hair included).
12. [87-90] «sin uvas»: outside, night, fireworks: he smacks against the big clock face of a tower (own design) as it strikes; the hands stop on him.
13. [91-93] «sin dientes»: close-up: with each chime a tooth drops, one by one, into his little bowl among the grapes («12 UVAS» → «12 DIENTES»). He counts them, proud.
14. [94-100] Dining room, foam dripping, hole in the ceiling with snow and stars. SUEGRO back to normal, puts on the toupee dignified and backwards: «Y eso no era la Justicia Naranja.» Deadpan close-up.
15. [101-105] SUEGRO on the table: a perfect, enormous, silky ORANGE JUSTICE, lit like a TV final, face of stone, moustache and toupee following half a beat late, name tag «JUSTICIA NARANJA ✓». NOVIA reappears, amazed. SUEGRA holds a card «10». ABUELA, still asleep, holds up a card too: «10».
16. [106] DANI drops back through the hole into his chair, one tooth left, foam on his curls, raises the bowl: «¡Faluf!». Match cut to frame 0 (same framing, everyone turning to him): loop.
Pill «Sígueme para más» during 14-16, never over a face.

Acting rules as in nada.md: anticipation, overshoot, settle; eyes lead; blinks; the mouth moves only for who speaks; hands touch what they hold; feet on the surface; nobody cut by the frame edge; captions (y ≈ 1270-1360) never over faces. Five characters at a table is a lot: keep faces large (nobody's head under ~1/7 of the frame width in the wide shots) and tighten the cast per shot.

## Captions, cards
As in `v/nada/scene.html`: 1-3 words, white, key word yellow `#ffd21a`; SUEGRO's lines light blue `#7fd0ff`, DANI's `#ffa14a`. Caption for word 106: «¡Faluf!». One card at a time.

## Sound
New effects in v/suegro/sfx with sfxgen.py (≤ 45 s in total): elegant dinner bed that is funny on its own (cheesy lounge with sleigh bells), glass tap, shoe on table with crockery, a short own dance beat ≈ 130 bpm (nothing resembling the Fortnite track), prawn plops, toupee «wet wipe», cork creak and rising pressure, giant cork pop + foam jet, ceiling crash, clock-tower strike, tooth «plink», triumphant version of the dance beat, chair thud. Bed cut dead at 49-52. Everything ≥ 6 dB under the voice while somebody speaks.

## Data (checked)
A champagne bottle holds about 5-6 atmospheres of overpressure, around three times a car tyre (2-2.5 bar).

## Title (93 characters)
En Nochevieja, NO le quites el peluquín a tu suegro 🍾 #humor #nochevieja #suegro #shorts #fyp
