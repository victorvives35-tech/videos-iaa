# #189 `mesa` — «¿Sabías que «recoge la mesa» NO es ir a por ella al colegio?»

The user rejected the previous idea («otra idea, que esto no hace gracia»: a pile of random nonsense) and asked for: shorter («que no sea tan largo porque al final pierde la gracia»), always opening with «¿Sabías que», and the 3D characters of before («los 3D»: `v/taper`, `v/calvo`, `v/carbon`). So: ONE joke that everybody gets at first hearing, growing in a straight line to the last second.

The joke is a Spanish pun: your mother shouts «¡recoge la mesa!» (clear the table) and you understand «recoger» as picking somebody up from school. You go to the school gate and pick up the TABLE. The table turns out to be a better child than you. It takes your place… and you take its place.

## Voice (ready: voice.mp3, words.json, lines_out.json; don't rerun anything)
N narrator · M mother · S son. [word index], onset in voice.mp3 (video time = +0.15 s, VO).
0 N ¿Sabías que si tu madre te dice: [0-6] 0.04
1 M ¡Recoge la mesa! [7-9] 1.97
2 N Lo más recomendable es quitar los platos, [10-16] 3.46 · y no ir a recogerla al colegio? [17-23] 5.75
3 N Porque la mesa saca un diez, [24-29] 7.44 · hace los deberes, [30-32] 8.89 · y nunca contesta. [33-35] 9.97
4 M ¡Ay, la hija que yo quería! [36-41] 11.12
5 N Así que lo más probable es que te quedes sin cama, [42-52] 13.52 · y sin cena. [53-55] 15.79
6 S ¡Mamá, soy yo! [56-58] ≈ 16.8
7 M Las mesas no hablan. [59-62] ≈ 18
TOTAL = end of the last word + VO + 0.45 s (≈ 20 s). Not one frame more.

## Cast: 3D, `loadPerson` of lib/people.js, customised like v/taper/chars.js (headScale ≈ 1.65-1.72, faceMin ≈ 1.42, big eyes, thick eyebrows, hair and clothes built as geometry). Clean, round, attractive, VERY expressive faces. New designs, not those of taper.
- SON, 16: big wavy blond fringe over one eye, freckles, green hoodie with a fried egg on it, headphones round the neck. Good heart, zero lights on. Sincere, never sarcastic.
- MOTHER, 45: short red curly hair with a pencil in it, yellow rubber gloves, polka-dot apron over a blue dress, big earrings. From volcano to melted with love in a second.
- FATHER, 50: moustache, bald on top, vest and tie, reading a newspaper. RUNNING GAG, never mentioned: he is in every home shot, sees nothing, and always puts his glass of water on the nearest flat surface: the table, the air, the table's schoolbag, and in the end his son's head.
- THE TABLE: the family dining table, round-cornered, solid orange wood, four turned legs, red-and-white checked tablecloth. NO FACE, no eyes, no mouth: it is only a table and that is the joke. All its acting is in the legs (joints like a pony: trots, bends its knees, taps a foot, blushes with a tilt) and in the tablecloth. At school: pink schoolbag, two bows on the front corners. Weight and squash well animated; it must be the star.

## Sets: `setup({look: 'clean', grade: 'deep'})` as in v/taper: saturated walls with patterns, lots of real clutter, no empty walls
A) Dining room with the kitchen behind (dirty plates, pans, fridge with magnets, wall of family photos). B) School gate: brick, bell, clock, big sign «COLEGIO», parents waiting with snacks, children running out. C) Classroom corner (blackboard, one shot). D) The son's bedroom: football duvet, posters, night light.

## Picture (cut on word onsets; ≈ 13-14 shots of 1-2 s; calm camera, at most 2 flashy transitions)
1. [0-6] Frame 0 already moving: end of a family lunch, chaos of plates; the son with his feet up balancing on his chair, a spoon on his nose; behind him, out of focus, the kitchen door swings and the MOTHER comes in like a bull. The father puts his glass on the table.
2. [7-9] Mother very close: «¡RECOGE LA MESA!»: hair blown forward, the plates jump, the son's spoon falls, chair falls. Giant shaking letters.
3. [10-16] The right way, golden light: son with a mountain of plates, halo, green pill «✓ BIEN».
4. [17-20] Hard cut, 3 beats of nothing special: school gate, he is standing among the mothers with a sandwich wrapped in foil and a small juice, waving, proud. Bell. Children pour out past him.
5. [21-23] And at the end… THE TABLE comes out trotting, schoolbag and bows. Sees him. Slow motion run, tablecloth in the wind; he opens his arms: it knocks him flat. Hold this one long enough: it is the first big laugh.
6. [24-29] The fridge door: two school reports with magnets: «MESA: 10 · 10 · 10» with a gold star, «TÚ: 2». The mother's glove takes his down and puts the table's in the middle.
7. [30-32] Night, desk lamp: the table «doing» homework: books and notebooks open on top of it, of course, it is a table; it taps one foot, thinking. The son next to it, his head stuck in a book as a hat, chewing his pencil.
8. [33-35] The mother tells both of them off, finger up; the son answers with a cloud of «¡jo, mamá, es que…!» in small bubbles; the table, silent, straight, perfect. The mother's face changes slowly: impressed.
9. [36-41] She hugs the table, cheek on the wood, tears like fountains; family photo behind: a hand (her glove) sticks a photo of the table over the son's face. The son opens his arms for the hug: she goes past him.
10. [42-48] The son arrives at his bedroom yawning, pyjamas, teddy bear, pushes the door…
11. [49-52] …and the table is in his bed, tucked in up to the «chin», bows on, legs sticking up under the duvet; the mother is reading it a story and shushes him: «shhh».
12. [53-55] Wide, dining room, warm lamp, dinner: mother and father eating soup… on the SON: on all fours in the place of the table, tablecloth over him, plates, candle, bread basket on his back. The TABLE is sitting on his chair, napkin on. The father puts his glass on the son's head without looking.
13. [56-58] Low and close: he lifts the edge of the tablecloth from inside and his face appears, a noodle on his nose: «¡Mamá, soy yo!»
14. [59-62] The mother bends down slowly until she is face to face with him, very close. Total silence. She looks at him, considers it. Cold and serious: «Las mesas no hablan.» And lowers the tablecloth over his face like a curtain. The checked cloth fills the screen; last frames: from the tablecloth of the last frame we go into the tablecloth of frame 0 (start shot 1 on the cloth of the table and pull back: perfect loop).
Pill «Sígueme para más» in 9-13, never over a face and never with another pill.

## Acting, framing, captions
Anticipation, overshoot, settle; eyes lead the head; blinks; the mouth moves only for who speaks; hands really touch what they hold (check them close); feet on the floor; nobody cut by the frame edge by accident; heads never under ~1/6 of the frame width in acting shots. No shot still for more than ≈ 1 s. Captions with the font, size, colours and position of `v/secreto/scene.html` (lower part of the frame, 1-3 words, white, key word yellow `#ffd21a`, mother pink `#ff7ab8`, son green `#9be36b`), never over a face or over the gag of the shot; «¿Sabías que» on screen from the first word.

## Sound
New effects in v/mesa/sfx with sfxgen.py (≤ 14 clips, ≤ 30 s in total): cheerful domestic bed (`bed_mesa`, pizzicato and clarinet, ≈ 12 s, it can loop), plates jumping, door bang, school bell with children, wooden trotting (the sound of the video: funny little wooden hooves), slow-motion choir for the run, wooden thud with «oof», magnet clack, pencil and page, one dry kiss, crying fountain, bedtime music box, spoons and soup, glass put down (always the same «clink» for the father), tablecloth falling. The bed stops dead at 1 and from 6 to the end; under 7 only a clock or a spoon falling. Everything ≥ 6 dB under the voice while somebody speaks.

## Title (95 characters)
¿Sabías que «recoge la mesa» NO es ir a por ella al colegio? 🎒 #humor #madre #casa #shorts #fyp
