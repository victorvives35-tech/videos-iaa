# #190 `dormido` — «¿Sabías que si tu padre se duerme NO hay que tocar el mando?»

The user, after #189 `mesa`: «mira los vídeos de Lo Que Pasa y hazlos como esos, pero con nuestros personajes». So: the way of telling and staging of that channel, with OUR cast (the family of `v/mesa`: same son, same father), our premise, our jokes, our stickers.

What the channel does (seen in its preview frames, /tmp/claude-0/s/281958307156/scratchpad/lqp3/pv0.jpg and pv1.jpg: look at them once for composition, copy nothing: no characters, no premises, no logo):
- ONE everyday scene in ONE simple set. The narrator lists what you should NOT do and the character does each thing for real, one after another, in the same place, each wilder than the last. It never stops to explain.
- Every action has its own exact figure or level on a sticker: big tilted card with a coloured border in the lower third («1:30 MIN», «71 cm» rising next to a tape measure, «✓ …» in green, red rubber stamp for what you lose). One at a time.
- Very clean picture: a large plain wall of one saturated colour with a soft pattern, 4-6 big pieces of furniture, patterned floor; the person big and centred, whole body or waist up, face always readable. No clutter, no decoration that competes with the joke.
- Subtitles in the UPPER third (y ≈ 330-480), two lines, big heavy Montserrat, words dim until spoken, then white; 2-3 key words per sentence in different colours (yellow, cyan, pink, green, red). Soft dark gradient at the top behind them.
- Simple camera: mostly fixed or slowly pushing in; the movement is in the character. Straight cuts on the phrase.

## Voice (ready: voice.mp3, words.json, lines_out.json; don't rerun anything)
N narrator · P father · S son. [word index], onset in voice.mp3 (video time = +0.15 s, VO).
0 N ¿Sabías que si tu padre se duerme viendo la tele, [0-9] 0.04 · lo más recomendable es taparlo con una manta, [10-17] 2.8 · y no bajar del techo como un ladrón de diamantes, [18-27] 5.5 · quitarle el mando dedo a dedo, [28-33] 8.1 · y cambiarle de canal? [34-37] 10.3
1 N Porque ronca a noventa decibelios, [38-42] 11.6 · como un cortacésped, [43-45] 13.6 · pero en cuanto tocas un botón, [46-51] 14.8 · te grita: [52-53] 16.5
2 P ¡QUE LO ESTABA VIENDOOO! [54-57] 17.25-18.6
3 N Así que lo más probable es que te quedes sin tele, [58-68] 18.9 · y sin cejas. [69-71] 21.05
4 S ¿Y quién ganaba? [72-74] 22.1
5 P Los buenos. [75-76] 23.25-24.1
TOTAL = end of the last word + VO + 0.45 s (≈ 24.7 s). Not one frame more.

## Cast
Copy `v/mesa/chars.js` (never import across folders): SON (blond wavy fringe, freckles, green hoodie with the fried egg) and FATHER (moustache, bald, vest and tie, now in slippers; his newspaper «TODO NORMAL» lies open on his belly). Same faces, same proportions; improve them if you can (the son's neck and hands, the father's sleeping face: open mouth, moustache that flutters with each snore, one thread of drool). In shots 3-8 the son wears over his hoodie a black burglar mask, black gloves and a climbing harness with a rope.

## Set: `setup({look: 'clean', grade: 'deep'})`
One living room at night: big teal wall with a soft pattern of small moons, orange sofa, round lamp, window with the moon, striped rug with long hair, television on a low cabinet in front of the sofa. The TV is an old round-cornered one; its programme is seen clearly in shot 1: a teleshopping advert, a frying pan turning slowly, «SARTÉN 19,95 €». Behind the wall: a night city with small houses and lawns, and the moon.

## Picture (cuts on word onsets; ≈ 13 shots)
1. [0-9] Frame 0 in the middle of a snore: he breathes IN and everything leans towards his mouth (curtain, lampshade, newspaper, the son's fringe, the camera itself); he breathes OUT and everything leans back. The son stands beside the sofa and looks at the frying pan on TV, then at the sleeping father with the remote held tight in his fist on his belly.
2. [10-17] The right way: warm light; the son covers him with a blanket up to the chin and pats his bald head. Green sticker «✓ MANTA».
3. [18-27] Hard cut: the ceiling: the son comes down head first on a rope, mask on, arms and legs spread, red laser beams across the room. He stops with his nose 1 cm from his father's nose; the snore pushes him up and sucks him down like a yo-yo. Sticker «A 1 CM».
4. [28-33] Very close on the fist: gloved hands lift the fingers one by one with tweezers, a bead of sweat; sticker counting on each pop «DEDO 1 DE 5» … «4 DE 5»… and the fingers close again all together on «dedo» (his face: horror). On the last instant he pulls the remote out and puts a BANANA in the fist, slowly, like a museum thief.
5. [34-37] Hanging upside down, triumphant, he presses: «¡CLIC!»; the light of the TV changes from orange to blue.
6. [38-42] Snore at full power, side view: counter running up to «90 dB» on a sound meter; the pictures dance on the wall, the blanket flaps like a flag, the son swings on his rope from one side of the frame to the other.
7. [43-45] «como un cortacésped»: the sofa with the father on it really drives across the hairy rug like a lawnmower, mows a perfect stripe and throws the hair out at the side over the son; pull-cord sound.
8. [46-53] Sudden silence. Extreme close-up of the thumb on the button; extreme close-up of the father's closed eye… it opens. Red. The son's face upside down: he understands.
9. [54-57] THE SHOUT: the father's enormous mouth, giant letters; then the wide shot: a shock wave crosses the room, the TV goes through the wall, the son is stuck to the opposite wall like a sticker and his two eyebrows peel off his face and fly away flapping like two small moustaches. Peak of the video: as physical and exaggerated as the mother's shout in mesa, but different (vibrating cheeks, tie standing up).
10. [58-68] Calm wide shot, smoke, plaster falling: a hole in the wall in the exact shape of the television; far away, through the hole, the TV has landed on the MOON and still works. Red stamp «SIN TELE».
11. [69-71] Close on the son, hair blown back, a face completely without eyebrows, blinking; the two eyebrows land softly on the father's bald head. Red stamp «SIN CEJAS».
12. [72-74] Both sitting on the sofa, very straight, facing us (we see them from where the TV was): the father is already asleep again with the banana in his fist. The son, shattered, tiny voice: «¿Y quién ganaba?»
13. [75-76] Without opening his eyes, with total certainty, the father points forward with the banana: «Los buenos.» In the last ≈ 0.7 s, reverse shot over their heads: the hole, the moon, and on the TV on the moon the frying pan turning, «19,95 €». The curtain begins to lean towards him: he breathes in again, which is frame 0 (loop).
Pill «Sígueme para más» small, in 10-13, away from the stamp and from faces.

## Acting, framing
Anticipation, overshoot, settle; eyes lead the head; blinks; mouth moves only for who speaks; hands really touch what they hold; feet and bodies on their surface; nobody cut by the frame edge by accident; heads at least ~1/5 of the frame width in acting shots, bigger than in mesa. Nothing important above y ≈ 480 (subtitles).

## Sound
New effects in v/dormido/sfx with sfxgen.py (≤ 14 clips, ≤ 30 s in total): snore in and snore out (two different, comic, the star sound; never under narrator words at more than −8 dB), spy bed `bed_robo` (double bass and finger snaps, sneaky, ≈ 12 s; own tune, not any known theme), rope whirr, laser hum, finger «pop», banana squeak, remote click, lawnmower with pull cord, shock wave with glass, TV flying away, eyebrows fluttering, plaster crumbs, soft teleshopping jingle. The bed stops dead at word 46 (only a clock) and stays off during the shout; it does not come back until 58; silence under 72-76 except the snore after «buenos». Everything ≥ 6 dB under the voice while somebody speaks.

## Data (checked 30 Dec 2026)
Lawnmower ≈ 90 dB (85-90 dBA in the NYC DEP chart, 80-100 dBA NIDCD); loudest snoring in the Guinness World Records list: 93 dBA. So 90 dB for a snore «like a lawnmower» is right.

## Title (95 characters)
¿Sabías que si tu padre se duerme NO hay que tocar el mando? 📺 #humor #padre #tele #shorts #fyp
