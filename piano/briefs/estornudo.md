# #188 `estornudo` — short 3D remake of `jesus` («¿Sabías que si estornudas solo y alguien te dice «Jesús»…?»)

The user, after `v/jesus/jesus.mp4` (41 s, 2D stick people): «que no sea tan largo porque al final pierde la gracia y vuelve a hacer los personajes como antes». Shown a photo with both styles, they chose the 3D ones: the people of `v/taper`, `v/calvo`, `v/carbon` (lib/people.js). So: the same joke, HALF as long, one idea, no explanation scene, 3D characters, and the best laugh is the very last image.

In Spain you say «Jesús» when somebody sneezes («bless you»). Only that: no religious images. Told with total seriousness; nobody finds anything strange except Héctor.

## Voice (ready: voice.mp3, words.json, lines_out.json; don't rerun anything)
N narrator · H Héctor · S the man from Cuenca. [word index], onset in voice.mp3 (video time = +0.15 s, VO).
0 N ¿Sabías que si estornudas, [0-3] 0.04
1 H ¡AAACHÍS! [4] 1.70
2 N alguien te dice: [5-7] 3.3
3 S (muffled, in the wardrobe) Jesús. [8] 4.4
4 N Y estás solo en casa, [9-13] 5.4 · lo más recomendable es decir «gracias», [14-19] 6.7 · y no abrir el armario? [20-24] 8.9 · Porque dentro hay un señor de Cuenca, [25-31] 10.1 · montado en un flamenco. [32-35] 12.4
5 H ¿Y el flamenco? [36-38] 13.8
6 S Está de prácticas. [39-41] 15.2
7 N Así que lo más probable es que te quedes sin sofá, [42-52] 16.7 · y con un puesto fijo. [53-57] 19.1
8 S ¡AAACHÍS! [58] 20.4
9 H (muffled, in the wardrobe) Jesús. [59] 21.35-22.1
Total ≈ 22.8 s: TOTAL = end of the last word + VO + 0.45 s. Not one frame more.

## Cast: 3D, `loadPerson` of lib/people.js, custom like v/taper/chars.js (headScale ≈ 1.65-1.72, faceMin ≈ 1.42, big eyes, thick brows, own hair and clothes built as geometry). Attractive, clean, round, very expressive faces: no wrinkle lines, no dirt, no narrow faces.
- HÉCTOR, 30: messy dark topknot, light stubble shade at most, mustard bathrobe with pineapples over teal pyjamas, flip-flops. The only normal person: cosy → frozen → lost → resigned.
- THE MAN FROM CUENCA, 60: civil servant: green visor, exactly three hairs across his bald head, big grey sideburns, glasses on a chain, brown suit, black sleeve covers, badge «JESÚS · FUNCIONARIO», rubber stamp. Bored for forty years: half-closed lids, moves only what is necessary.
- THE FLAMINGO (built by hand, 3D, funny face of lib/face.js or equivalent): very pink, red tie, badge «BECARIO», straw legs that shake, one drop of sweat, always carrying one more thing.
- THE GOAT (3D, simple but good): black lawyer's gown, small round glasses. Never mentioned. Background gag: in every shot of the wardrobe she is eating something different, looking at the camera.
- GRANDMOTHER'S PORTRAIT over the sofa: a real 3D bust inside a gold frame. Second gag: every time we see it she does something else (loses her wig in the sneeze, looks at the wardrobe, covers her eyes, frame empty with «VUELVO EN 5 MIN»).
Not in this version: English girl, village, queue, cork board, contract, toast, penguin.

## Sets
Reuse the 3D sets of `v/jesus/sets.js` (copy what you need into v/estornudo/sets.js; no import from another video's folder): the living room at night with the enormous wardrobe, and the endless Ministry of coats inside it (counter, neon «VENTANILLA 976» → change it to «VENTANILLA 13»). They were made for `setup({look: 'palo'})`; the people of lib/people.js were made for `setup({look: 'clean', grade: 'deep'})`. First thing: one snapshot of Héctor in the room with each setup, choose the one where he looks as good as the son in v/taper and the room keeps its richness, adjust light and materials, go on. The 2D cut-outs of `jesus` (cloud, fishbowl) become simple 3D or disappear.
Keep the physical sneeze of `jesus` (cushions, tissues, lampshade, wig sucked towards the nose, then blown away): sneezeSet, fly, inhale, AAA, suckFx, blowFx, shout, bubble in v/jesus/scene.html can be adapted.

## Picture (cut on word onsets; 13 shots; calm camera; at most 2 flashy transitions)
1. [0-4] Frame 0 already moving. Héctor on the pink sofa in front of the TV, breathing in more and more: everything in the room flies towards his nose. «¡AAACHÍS!»: everything flies off, the portrait loses her wig (it lands on the lamp). Giant letters. Framing repeated in shot 12.
2. [5-8] The wardrobe, close: one door opens two centimetres by itself, creak, black inside. Small neat bubble: «Jesús.» Two fingers in a black sleeve cover offer a paper tissue. Only the clock ticks.
3. [9-13] Close on Héctor: polite smile, then it freezes; only the eyes travel to the wardrobe. Pill «PERSONAS EN CASA: 1» → on «casa» «¿2?».
4. [14-19] Golden light: he gives the wardrobe a thumbs up without looking; the sleeve cover gives him a thumbs up back. Green pill «✓ BIEN».
5. [20-24] His hand on the big brass handle. The grandmother covers her eyes.
6. [25-31] The doors open: wind, papers, light: the Ministry. High behind the counter, from the waist up, the man from Cuenca stamps without looking.
7. [32-35] The camera goes down slowly: he is riding the flamingo. Legs shaking. Held long enough to laugh.
8. [36-38] Héctor's head between two coats, a hanger stuck in his topknot, honest curiosity: «¿Y el flamenco?»
9. [39-41] The flamingo full figure: badge «BECARIO», seven coffees on one wing, folders on the head; tries to smile; one leg slips and recovers. The man from Cuenca says the line without looking up. Goat behind, eating a folder.
10. [42-52] The living room: Héctor sits down with a sigh… and there is no sofa: he falls. Behind him the sofa goes past on the flamingo's back, and lying on it, in Héctor's pineapple bathrobe, the man from Cuenca.
11. [53-57] Close on Héctor on the floor: visor, sleeve covers and badge land on him, clac, clac, clac. Giant «PUESTO FIJO». Red pill «JUBILACIÓN: AÑO 2999».
12. [58] EXACTLY the framing of shot 1: the man from Cuenca on the sofa in the bathrobe, flamingo with a blanket, goat with the TV remote in her mouth: «¡AAACHÍS!» Everything flies again.
13. [59] Same framing as shot 2: the door opens two centimetres… and out of the dark comes HÉCTOR'S FACE, visor on, bags under his eyes, dead inside: «Jesús.» He holds out the tissue (pineapple cuff). Cut to black-less end on his face, 0.45 s: it loops into frame 0.
Pill «Sígueme para más» in 10-13, never over a face and never with another pill.

## Acting, framing, captions
Anticipation, overshoot, settle; eyes lead the head; blinks; the mouth moves only for who speaks; hands really touch what they hold (check them close); feet on the surface; nobody cut by the frame edge by accident; heads never under ~1/6 of the frame width in acting shots. No shot still for more than ≈ 1.5 s. Captions as in `v/jesus/scene.html`: same font and place, 1-3 words, white, key word yellow `#ffd21a`, Héctor pink `#ff7ab8`, the man from Cuenca green `#9be36b`; «¿Sabías que» on screen from the first word. Sneezes are giant letters.

## Sound
The effects of `jesus` that fit are already in v/estornudo/sfx (same joke, same sounds): use them as in the `window.__audio` of v/jesus/scene.html (volumes there are already balanced). New ones only if a shot really needs it (≤ 3 short clips with sfxgen.py). Bed `bed_absurdo` at the level it has there; it stops dead for the sneezes and for both «Jesús.».

## Title (93 characters)
¿Sabías que si estornudas solo y alguien te dice «Jesús»…? 🤧 #humor #casa #cabra #shorts #fyp
