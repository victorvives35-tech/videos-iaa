# 30 DAYS LEFT: series bible for the rework of Day 1, Day 2 and Day 3 (final)

Channel: LITTLE CHAOS. Format: vertical cartoon, 1080 x 1920, flat-colour SVG animated by code, family-friendly, English narration (ElevenLabs v3). Three episodes of about 80 seconds that play as three chapters of one story.

# 1. How to use this bible

- Sections 2 to 5 are rules that hold for every scene. Sections 6 to 8 are the three episodes, scene by scene. Sections 9 to 12 are production notes, the verification of the format rules, what each possible Day 3 result sets up, and what changed against the current scripts.
- Scene ids are stable. Every episode ends on `choice`, `optA`, `optB`, `outro`.
- The narration text in the `say` column is final and counted. Do not add words. If a scene needs more time, add acting, not narration.
- Square-bracket tags in `say` steer the voice and are never shown or spoken.
- Votes: Day 1 (HAIR or ROOM, HAIR won) and Day 2 (TEETH or HOODIE, TEETH won) are locked. Day 3 ends on a new vote: HOODIE or FLY.
- Nothing in this file changes the repository. It is the handoff for `episodes/dayNN.script.js` and `episodes/dayNN.art.js`.

# 2. Series rules

## 2.1 The promise

A sweet, anxious shut-in has thirty days to become a brand new man before his brother's wedding, where he must dance with the woman he has never dared speak to. The audience decides every change, one word at a time, and every change is forever. The option that loses does not go away: it comes back the next day and bites.

Three things must be true of every episode:

1. It is a story, not a list. Somebody wants something, something goes wrong, somebody reacts.
2. It remembers. At least three things on screen come from an earlier day.
3. It ends on a choice between two single words that lead to two different tomorrows.

## 2.2 Tone

- A nature documentary about a small disaster. The narrator observes Otis the way a wildlife film observes a nervous bird: precise, dry, fond.
- We laugh at the situation and with Otis, never at him as a person. He is trying. Trying is what makes him lovable.
- Reactions are funnier than events. The mirror cracking is the event; "Sorry." is the joke. The power washer is the event; the cat turning up the TV is the joke.
- Every joke is specific and drawable: a colander, a coin, a violin case, a daisy with a leaf on its brow. No generic "funny mess".
- Zoe is never the punishment. She is warm and game; the tension comes from how much Otis wants to deserve her.
- Chad is a threat you can laugh at: huge, smug, never cruel enough to stop being funny.
- No crowds, no complex vehicles, nothing that needs realistic rendering.

## 2.3 The narrator

- Third person, present tense, short sentences. Numbers as words. No tongue-twisters.
- Cold-open formula: the first sentence has eight words or fewer, starts with "This ..." and names the strangest thing in the first picture ("This man is hiding from an envelope."). Never a title card. Never "This is Otis" as an opener.
- The narrator hands the audience the bill. Early in Days 2 and 3: "You voted X." Later, at the moment the unfixed thing strikes: "Nobody voted Y." Biscuit looks into the lens on that line.
- Understatement on the punchline, with a [deadpan] tag and six words or fewer: "The mirror quits." "He has not seen this."
- The narrator never speaks for a character. Characters have their own short lines (six per episode at most, six words at most), which play in the gaps between narration sentences.
- Delivery tags are used sparingly: one per sentence at most, at the start of the sentence, about six per episode. Tags in use: [deadpan], [softly], [suspenseful], [excited], [amazed], [urgent], [cringing], [amused], [uneasy], [ominous].
- Voice direction for the session: amused, close to the microphone, never shouting. He enjoys this. Slow down only for the three "special" moments of each episode (listed in 2.10).

## 2.4 The episode skeleton

| beat | what happens | Day 1 | Day 2 | Day 3 |
|---|---|---|---|---|
| 1. Cold open (0 to 3 s) | The strangest picture of the day, already moving. | Hiding from an envelope | Hedge trimmer | Raincoat |
| 2. The receipt (by 0:08) | "Day N. You voted X." Badge and HUD slide in. | (pilot: none) | HAIR | TEETH |
| 3. The fix | A professional meets Otis. Escalation in three steps, then the absurd tool. | (pilot: the envelope) | Sal: comb, comb, Big Rosa | Pearl: yellow, yellow, popcorn, power washer |
| 4. The reveal | A permanent new look. GLOW-UP ticks. | Meter is born at 0% | Forehead, 8% | White smile, 19% |
| 5. The clock | An appointment with Zoe, one step closer every day. | Text: call tomorrow at six | Video call at six | Coffee at noon, one foot away |
| 6. The bite | The option nobody voted for ruins the moment. | (pilot: none) | ROOM: laptop lost in the tower, falling tower | HOODIE: fainting flower |
| 7. The twist | Somebody small changes the game. | The cat sends the answer | She is still on the line: coffee in person | Chad is afraid of the fly |
| 8. The vote | `choice`, `optA`, `optB`, `outro`, plus one image that teases tomorrow. | HAIR or ROOM | TEETH or HOODIE | HOODIE or FLY |

Zoe comes closer every day, and this is deliberate: handwriting (Day 1 note), text (Day 1), voice and video (Day 2), across a table (Day 3), dance rehearsal (Day 4). Otis has still not spoken one word to her by the end of Day 3. His first word to Zoe is being saved; do not spend it by accident.

## 2.5 Pace: no dead scenes

- Average scene length is four seconds. Nothing on screen holds still for more than two seconds, with two exceptions that are jokes: the half-second before "The mirror quits" (Day 1) and the black screen after the tower falls (Day 2).
- There is never a scene where a character stands while a sentence is shown. Every scene row in sections 6 to 8 says what the characters physically do on which word, and who reacts.
- Each scene must do at least one of these: give new information, land a joke, raise tension, show a reaction, move the story. The reason for each scene is written in the tables of section 5.4.
- Pauses exist only where a character line or a reaction needs them. They are listed per scene in section 5.4. Do not add others.
- The acting columns are dense on purpose. If a scene does not fit its time in the animatic, drop the beat marked "trim first" (or, where none is marked, the last background reaction), never the beat that lands on a narration word, and never add narration or runtime.
- Each episode has a retention map (in its section): an open loop or a pattern interrupt every 8 to 12 seconds.

## 2.6 Acting rules

General:

- Idle is acting. Every character on screen breathes (chest scale 2 to 3 percent, three-second cycle), blinks every 2 to 4 seconds, shifts weight, and has a personal idle loop (see section 3). Double blink for confusion. No blinking during a fear stare.
- Order of motion: eyes first, then head, then shoulders, then body, then hair, hood strings, cape (2 to 4 frames of overlap each).
- Every big action has anticipation, action, overshoot, settle. A surprise is: squash (2 frames), pop off the ground with limbs in a star, hold (4 frames), land in a crouch.
- Whole-body surprise means feet leave the ground and something flies off: the colander, a pizza box, the sparkle on a tooth.
- Expressions change on a word. Every scene has at least one change of expression for its main character. The anchors are written in the acting column.
- Hands are never empty of purpose: they hold a prop, fidget with hood strings, count on fingers, hide a mouth.
- Under narration, characters pantomime: they mouth one word, gulp, squeak, mime scissors. They never fake-talk a whole sentence. Real lip-sync is for the character lines only.
- Every event gets a reaction within one second from someone else. Default witnesses: Biscuit, the fly, an object (cactus, air freshener, toothbrush, daisy, mirror).
- Secondary characters are never a frozen backdrop. If they are in frame, their idle loop runs and their eyes follow the action.

Otis's posture is the visible arc of the series: Day 1 hunched, shoulders at his ears, weight on his heels. Day 2 after the reveal: shoulders one notch lower. Day 3 after the teeth: he struts. When the hoodie strikes, he folds back into the hunch.

## 2.7 Expressions

Use the whole range of the rig (`EXPR` in engine/rig.js) and change it with the situation. Minimum palette per character per episode:

| emotion the client asked for | rig expressions | where it must be seen |
|---|---|---|
| embarrassment | awkward, shut | Otis: stain sniff (D1), "sorry" to Sal's mirror (D2), blaming the flower (D3). Zoe: the polite cover (D2), "oh, right" (D3) |
| joy | happy, love, wow, proud, dazzled, cry (happy tears) | Otis: Rob's wedding, Zoe's note (D1); the remote, the forehead (D2); the white smile, "Wow. Your smile!" (D3) |
| nerves | worry, fear | Otis: the envelope, the excuse (D1); the chair, the call (D2); the washer, the lean-in (D3) |
| surprise | shock, gasp | best man (D1); 5:58 and the tower (D2); the shadow (D3). Sal's dropped cup. Chad's crossed eyes |
| anger | frustrated, angry | Sal at the snapped comb; the fly demanding her deposit (pitch of the buzz); Otis's "BISCUIT!" |
| sadness | sad, cry | "Sorry." to the mirror (D1); handing back the coin (D2); "her date to the wedding" (D3) |
| confusion | confused, think, suspicious | the coin (D1); Sal counting his fingers (D2); Zoe's nose (D3) |

New expression pieces to add to the rig are listed in section 9.

## 2.8 Camera

- Shot sizes: ECU (one feature: teeth, paw, nose, coin), CU (a face), MCU (head and shoulders), MS (waist up), WS (whole body and the set).
- Close-ups for feelings and punchlines. Wides for arrivals, falls, runs and for showing a new set. Change the point of view on important actions: the paw from above, Chad from the table, the call from Zoe's side.
- Never two consecutive scenes with the same size and angle.
- Low angle for people with power (Sal with Big Rosa, Pearl with the washer, Chad). High angle when Otis is small (sliding down the bathroom wall, the shadow on the table).
- Screen shots are points of view: the webcam preview (D1), Zoe's side of the call (D2). They are scenes, not inserts: things happen in them.
- Push in on a realisation. Snap zoom twice per episode at most. Shake only for machines and collapses (trimmer, washer, tower).
- A repeated frame means "we are back": Day 2 returns to the exact hook frame in `rosa`.

## 2.9 Sets with life

Every location has things that move on their own and things the characters touch.

| set | alive (moves by itself) | touched by characters |
|---|---|---|
| Bedroom | fish swimming on the TV, dust in the lamp light, cactus leaning, tower swaying, curtain breathing | 41 then 42 numbered pizza boxes (barricade, then tower), tally wall, cobwebbed door handle, wall calendar, framed college photo, desk and laptop, sock on the lamp, sticky note on the TV |
| Bathroom | tube light flicker, tap drip, the fly at the window (D2) | mirror (crack one D1, crack two D2, sticking plasters), toothbrush with three bristles, Zoe's note tucked in the frame (D2) |
| Doorway and landing | strip of light under the door, shoe shadows | door, lock, flyers |
| Street (afternoon, dusk, noon) | a pigeon, street lamps coming on at dusk, parallax | none: it is for walking (giraffe), sprinting (cape) and strutting |
| Barbershop | pole turning in the window, opera notes from the radio, air freshener swinging | chair, mirror, photo wall, combs, espresso cup, blind, violin case, Big Rosa, instant camera, wall clock |
| Dentist surgery | aquarium (the fish hides when the washer fires), lamp glare, drips after the wash | chair and pedal, tray of tools, hook marked EMERGENCIES, jar shelf, kitten poster, hand mirror |
| Waiting room | water cooler bubble, TV | remote, TV, falling "SMILE!" poster, puddle under the door |
| Cafe terrace | awning flapping, steam from the cups, sparrow on the railing | table, chairs, daisy in a vase, menu, cups, Zoe's notebook, potted plant by the door |
| Screens | typing dots, stickers, a REC dot | quick-reply chips, the pepperoni slice on the webcam, panels that tumble |

New simple location: only one in three episodes (Zoe's desk, inside her call panel, Day 2).

## 2.10 Sound

- Narration first. Music ducks under every narrated word and every character line.
- Every action has its sound on the exact frame. The sound column names the cue and what it is for.
- Comic moments get a rimshot: Biscuit's flat meow, one pizzicato pluck, one tuba note. Use one, not three.
- Silence is a sound. Three "special" moments per episode get a drop to silence or a music change:
  - Day 1: Zoe's note (music stops, music box enters), the mirror (half a second of nothing), the paw (drone cuts out).
  - Day 2: "He has not seen this" (opera scratches off), the forehead (choir), the black screen (nothing at all).
  - Day 3: the white smile (choir, clean twinkle), the sniff (one held note), the shadow (music cuts).
- Motifs: ZOE'S MOTIF is a music-box phrase (first on her note, then warm on the call, full at the cafe). Chad has two heavy footsteps and a boom. The fly's buzz carries her mood: low hum when content, high whine when angry, a two-note fanfare when proud. Sal has opera from a small radio. Pearl has a pen click.
- The twinkle on Otis's teeth ends in a splat until the dentist. From `white` on it rings clean. That change is the sound of the vote.
- The vote uses the same sting and loop in every episode.

## 2.11 Transitions

Every change of scene has a reason in the story. Five kinds, and nothing else:

1. Motion: cut on action, or whip pan in the direction someone moves (he strides out of the bedroom and into the bathroom).
2. Object: something in the scene crosses the lens (the falling card, the matador towel, the trimmer blade, the laptop lid whose stuck slice becomes the blur on the webcam).
3. Sound: the next scene's sound starts early (the phone buzz under the cracked mirror, the door bell at Sal's).
4. Time: a stamp or a clock (ONE HOUR EARLIER and NOW on Day 2, the clock wipe on Day 3).
5. Graphic match: one shape becomes another (Zoe's NOON sticker becomes the ruler label; the white smile becomes the midday sun).

"Continuous" in the tables means there is no cut: the camera move is the transition.

## 2.12 HUD, badge and documentary labels

- DAYS LEFT counter and GLOW-UP meter are the game layer. The counter carries a small caption, UNTIL THE WEDDING, so a first-time viewer of any episode knows what the number counts down to. They move only at the moments given in section 5.3. Cold opens have no HUD.
- The day badge ("DAY 2: YOU VOTED HAIR") slides in with the narrator's receipt and leaves after 2.5 seconds.
- A padlock stamps on the meter in every `outro` on the word "forever".
- Documentary labels are the narrator's handwriting on the picture: white dotted lines and small capitals. Three per episode at most, and only for things that are measured across days: "PIZZA STAIN, EST. 2021", "SAFE DISTANCE: 6 STEPS", "1 FOOT", tooth numbers. They are how the viewer sees progress without being told.

# 3. Characters

## OTIS (the protagonist)

- Who: twenty-something shut-in, best man in thirty days. Sweet, anxious, tries hard. Orange hair, green hoodie with the stain, EST. 2021.
- Looks: Day 1 the wild mop. From `reveal` on Day 2, short neat hair, forever. From `white` on Day 3, dazzling white teeth, forever. The hoodie is unwashed in all three episodes.
- How he moves: shoulders up, hands in the hoodie pouch or wringing the hem. Three walks: the giraffe (first steps outside, stiff knees), the sprint (arms windmilling), the strut (after the teeth).
- Joy: toes lift off the ground, a tiny double fist pump at chest height.
- Fear: pinprick pupils, knees together, retreats backward on his seat.
- Embarrassment, which evolves: on Day 1 he hides in his hair. On Day 2 the hair is gone, so he pats the top of his head, then pulls the barber cape over his nose. On Day 3 he finds THE TURTLE: he pulls his hood strings until only his nose shows. The Turtle is his signature from here on.
- Idle loop: thumb rubbing the hem of the hoodie, eyes checking the nearest exit.
- Voice: three words at most, cracks into a squeak. Lines so far: "Here, kitty...", "Me?!", "Sorry.", "BISCUIT!", "My remote!", "Is that... legal?". None of them to Zoe.
- Rig expressions he uses most: fear, shock, awkward, worry, love, happy, wow, determined, sad, shut, relief, dazzled, cry, proud, confused, disgust.

## ZOE (the reason)

- Who: his college crush, the maid of honor. Warm, direct, funny. Long dark hair, yellow top.
- How she moves: open shoulders, head tilted, weight forward. She leans IN to whatever interests her: a screen, a person, a problem. On Day 3 that habit is the whole problem.
- Laugh: with the whole body, head back, one snort, wipes an eye. She laughs with the disaster, never at him.
- When something is off (the teeth, the smell) she flinches for a quarter of a second and covers it with a polite tight smile. The viewer must see both the flinch and the cover.
- One eyebrow goes up when she suspects. She tucks her hair behind her ear before saying something she means.
- She doodles on everything: the invitation, her notebook.
- Idle loop: pen tapping, doodling, looking straight at whoever she is with.
- Lines so far: "Whoa! Nice haircut!", "Okay. Not at your place.", "Coffee tomorrow? In person!", "Wow. Your smile!", "Do you smell... pizza?".
- Rig expressions: happy, wow, grin, talk, awkward, confused, suspicious, shock, calm.

## MISTER BISCUIT (the audience)

- Who: Otis's cat. Silent, judgmental, the viewer's stand-in inside the story.
- Economy: the less he moves, the funnier. Head still, eyes travel. One tail flick is a rimshot. Ears turn toward a sound before he looks.
- Three signature moves, at least two per episode:
  - THE PAW: when Otis stalls, Biscuit pushes one thing and the story moves (the envelope and the quick reply on Day 1, Otis's fingers off the door frame on Day 2, the volume button on Day 3).
  - THE STEP: he avoids every falling or flying object by exactly one step or one inch, without looking.
  - THE LOOK: straight into the lens when the audience is responsible ("you decide", "Nobody voted ROOM").
- SAFE DISTANCE: measured in steps and labelled on screen. It is a second glow-up meter. 6 steps on Day 1. 5 after the haircut. 3 after the teeth. Back to 6 every time the hoodie is smelled.
- From Day 2 he owns the TV remote. From Day 3 he follows Otis outside, at the safe distance.
- He is surprised at most once per episode, for six frames (ears flat).
- Rig: judge, side, roll, smug, sleep, shock; paw up; paws over eyes.

## THE FLY (the tenant)

- Who: a tiny professional tenant. Suitcase, lease, coin, front door. Businesslike, proud, holds a grudge.
- How she moves: straight purposeful lines when calm, angry zigzags when cross, always with a dotted trail. Her gestures must read in silhouette: wiping her feet, holding out a leg for payment, rubbing her front legs (scheming), rolling up sleeves, saluting.
- Buzz pitch is her voice: low hum (content), high whine (angry), two-note fanfare (proud).
- History: lives in the mop and pays rent (Day 1). Moves out during the haircut and takes her deposit (Day 2). Watches the hoodie through the bathroom window (Day 2 outro). Moves into the hood (Day 3). Discovers that Chad is afraid of her (Day 3).

## BIG SAL (Day 2)

- Who: barber for thirty years. Theatrical. A haircut is an opera and he is the tenor.
- How he moves: every gesture starts at the shoulder and ends in a flourish. He conducts his radio with scissors, holsters them like a gunslinger, kisses his lucky comb before a risk, kisses his fingers after a success, whips a cape like a matador.
- The mustache is a second face: it droops (dismay), springs out straight (shock), curls up (pride), and wipes away a tear.
- He talks to his tools. The hedge trimmer is called Big Rosa and lives in a violin case.
- Idle loop: humming along with the radio, tiny scissor snips in the air.
- Line: "Mamma mia!"
- After Day 2 he has: an instant photo of the forehead on his wall, the fly's tiny mailbox, an unpaid bill, and no cape. He can come back for any of them.
- Rig: proud, shock, frustrated, confused, determined, wow, cry (happy tears).

## DOCTOR PEARL (Day 3)

- Who: dentist for twenty years. Precise. Never rattled.
- How she moves: straight lines and right angles only. She lines up her tools, clicks her pen as punctuation, nods once, pats twice.
- Her face stays neutral whatever she finds. The shock leaks out through her bun instead: one hair springs loose per horror. Keep the count on screen: 1 (the first look), 2 (the mirror), 3 (the popcorn), then a full dandelion after the wash. Her voice never changes.
- She does not comment, she solves: raincoat, power washer, sunglasses.
- Idle loop: pen click, a glance at the clock, straightening something by one degree.
- Line: "Interesting."
- Rig: neutral, think, calm, plus a one-millimeter eyebrow raise. Never shock.

## CHAD (from the end of Day 3)

- Who: Zoe's gym trainer and her date to the wedding. Huge, smug.
- How he moves: like a statue that poses. Every movement ends in a flex and a half-second hold. His chest muscles bounce left, right, as punctuation. He looks at his own bicep while he talks to people. He uses people as equipment (he curls Otis like a dumbbell).
- Voice: bro. "Sup, little man."
- Weakness: flies. Baritone to soprano in one frame, climbs the furniture, hugs his knees. He does not know where the fly lives.
- Idle loop: chest bounce, a glance at the bicep, a small nod of approval at it.
- Lines: "Sup, little man.", "Bug! Bug! BUG!"
- Rig: smug, proud, flex pose; fear, scream.

## Off screen

- ROB: Otis's brother, the groom. He knows his brother: he slides the invitation under the door himself and writes "OPEN IT. I MEAN IT." on it. He gives Zoe Otis's number. He tells Zoe that Otis is an amazing dancer. Otis is not.
- JENNA: the bride. A name on the card.

# 4. Running gags and planted props

Each gag escalates and each one is a thread the viewer can follow from episode to episode.

| gag or prop | Day 1 | Day 2 | Day 3 | open for later |
|---|---|---|---|---|
| Mirrors quit | Bathroom mirror cracks at his smile. "Sorry." | He remembers at Sal's and smiles with his mouth shut (mirror survives). At home he tests his teeth: second crack, second sticking plaster. The cracks become the vote screen. | Pearl's dental mirror snaps off its handle. After the wash, the hand mirror survives and throws light: first mirror to live. | The bathroom mirror is still broken. |
| The fly's housing | Lives in the mop, pays rent with a coin. | Moves out, takes the coin back as deposit, loses her mailbox to Sal. Watches the hoodie through the window. | Moves into the hood, pays rent again (the coin spins in front of Zoe). Scares Chad. | The Day 3 vote. |
| The coin | Fly to Otis (pocket). | Otis to fly. | Fly to Otis (under his hand on the cafe table). | Zoe saw a coin appear from nowhere. |
| Safe distance (Biscuit) | 6 steps. | 5 after the haircut, 6 after the sniff test. | 3 at the cafe, 6 when the flower faints. | Reaches 0 only when the hoodie is dealt with. |
| Things lean away from the hoodie | The cactus leans. | Sal's air freshener curls up. The toothbrush wilts. | The cafe plant leans. The daisy faints. | |
| The stain, EST. 2021 | Labelled, bubbles once. | Glints on the vote screen. | Stink lines. The meter flickers. | |
| The remote, lost since March | Sticky note on the TV, stuck on the fishing channel. | Found in his hair. Carried home like a baton. Biscuit takes it. | Biscuit uses it in the waiting room (fishing channel, volume up). | Biscuit decides what is on. |
| Pizza boxes | 41, numbered: barricade, then one leaning tower behind the desk. | 42. The laptop is filed in the tower; pulling it out leaves the tower leaning. A slice is on the webcam. The tower falls during the call. | "Do you smell... pizza?" Zoe checks the sky for boxes. | The room is still a biohazard. |
| Biscuit's paw decides | Pushes the envelope. Sends "Sounds great!". | Peels Otis off the door frame. | Volume up. | |
| The narrator's bill | "And you decide every change." | "You voted HAIR." / "Nobody voted ROOM." | "You voted TEETH." / "Nobody voted HOODIE." | |
| Zoe's handwriting | The note on the invitation. | The note is tucked in the mirror frame. | The dance notebook: "REHEARSAL TOMORROW!", "Rob says you lead!" | |
| Rob's lie | Last frame: "Rob says you're an amazing dancer!!" | (Zoe is planning a dance with a man she believes can dance.) | "Rob says you lead!" in the notebook margin. | The rehearsal. |
| Sal's cape | | Still round his neck on the sprint and on the call. | It is his bib at the dentist. Left soaked on the chair. | Sal wants it back, and his money. |
| Otis hides | In his hair. | Hair is gone: pats his head, uses the cape. | The Turtle (hood strings). | If the hoodie is washed, will it still close? |
| Otis's first word to Zoe | Zero words. | Zero words (he nods, waves, covers his mouth). | Zero words (he blames the flower in mime). | A future milestone. |

# 5. Continuity ledger

## 5.1 What everyone knows at the end of each day

| | after Day 1 | after Day 2 | after Day 3 |
|---|---|---|---|
| OTIS | Rob marries Jenna in 30 days. He is best man. Zoe is maid of honor and wants a dance. Video call tomorrow at six. Biscuit sent "Sounds great!" in his name. His smile cracks mirrors. Rob has told Zoe he can dance. He holds the fly's coin. | He can go outside (the 42-day streak is over). Short hair. Zoe likes the haircut. Zoe has seen his teeth and his room. Coffee tomorrow at noon, in person. He owes Sal money and a cape. The remote is back. | White teeth. A mirror survived him. Zoe loved the smile. Zoe smelled pizza (he blamed the flower). The fly lives in his hood. Chad is Zoe's trainer and her date to the wedding. Chad is terrified of flies. Rehearsal tomorrow, Chad is coming, and Zoe expects him to lead. |
| ZOE | Has Otis's number from Rob. Believes he answered "Sounds great!" in seconds, so she thinks he is keen. Believes he can dance. Has not seen him since college. | Likes the haircut. Saw the butter teeth and was polite about it. Saw the tower fall and the room: "Not at your place." Proposed coffee. Knows nothing about the smell (video has no smell). | Loves the smile. Suspects the pizza smell is Otis (not confirmed). Saw a coin appear from nowhere. Saw Chad panic at a fly and enjoyed it. Shared one private look with Otis. Does not know the fly lives in the hoodie. Has set the rehearsal for tomorrow. |
| BISCUIT | Everything. He delivered the envelope and sent the text. | Everything. Owns the remote. Saw the fly at the window. | Everything, including where the fly lives. |
| THE FLY | Tenant in good standing. | Homeless, coin refunded. Has found the hoodie. | Tenant of the hood, rent paid. Knows she can frighten Chad. |
| SAL | | Has met the worst hair of his career and won. Is owed money and a cape. | (not seen) |
| PEARL | | | Has the popcorn in a jar marked SUMMER, a broken dental mirror and a soaked barber cape. Was not rattled. |
| CHAD | | | Has met "little man" (he does not know yet that this is the best man). Was attacked by a fly in front of Zoe. Does not know where it came from. Is coming to the rehearsal. |
| ROB (off screen) | Delivered the invitation by hand. Gave Zoe the number. Told her Otis can dance. | | |

## 5.2 Props and their state

| prop | Day 1 | Day 2 | Day 3 |
|---|---|---|---|
| Invitation (Zoe's note on the back) | Arrives 19:42. Opened with tongs. Ends in his hoodie pocket. | Used as a sun shield at the door. By dusk, tucked in the bathroom mirror frame, note side out. | Back in his hoodie pocket (not taken out). |
| Hair | Mop, with the fly's door, mat and mailbox. | Mop (the fly inside until 17:31) until 17:55, then short and neat, forever. | Short. Wet after the wash, dry by noon. |
| Teeth | Butter yellow. | Butter yellow. Zoe has seen them. | Yellow until 11:10, then white, forever. The sparkle falls off at 12:10 and returns at 12:11. |
| Hoodie and stain | Unwashed. | Unwashed. | Unwashed, and damp from 10:10 (the raincoat was Pearl's, not his): it steams in the noon sun, so the smell is at its worst. The fly lives in the hood from 12:07. |
| Fly's coin | Paid to Otis, in his pocket. | Returned to the fly. | Paid to Otis again, under his hand on the table. |
| Fly's mailbox, suitcase | Mailbox and door in the mop. | Suitcase packed. Mailbox falls into Sal's breast pocket and stays with him. | Suitcase, and a flag that says HOME on the hood. |
| Colander, spatula, tongs | Helmet, sword, envelope opener. | Fly past the lens in `dig`. | |
| Pizza boxes | 41, numbered. Barricade, avalanche, then re-stacked as one tower behind the desk chair. | 42. The laptop was filed in the tower (pulled out 17:59, which loosens it). The tower falls at 18:03. | Not seen (still on the floor). |
| Tally wall | 41 marks. | 42 marks. He stops counting: he went out. | |
| Wall calendar | Flipped to the right month, wedding date circled. | One red X. | Two (not seen). |
| Bathroom mirror | Crack one, 19:55. | Sticking plaster on crack one. Crack two and second sticking plaster, 18:30. | Not seen. |
| Other mirrors | | Sal's mirror survives (mouth shut). | Dental mirror breaks 10:05. Hand mirror survives 11:10. |
| TV | Stuck on the fishing channel, sticky note "REMOTE?? (SINCE MARCH)". | Still fish: now by Biscuit's choice. | The waiting-room TV is switched to fish. |
| TV remote | Missing. | Found in the mop about 17:40. Relay baton on the sprint. Tossed on the bed at 17:59; Biscuit's paw is on it from then on. | Under Biscuit's paw, a few orange hairs stuck to it. |
| Cactus | Leans 15 degrees. | Still leaning (background of `dig`). | |
| Phone thread with Zoe | "Hi Otis! It's Zoe. Rob gave me your number." / "Best man + maid of honor open the dance floor! Video call tomorrow at 6?" / "Sounds great!" (sent by a paw) / "YAY!! See you at 6!" / "P.S. Rob says you're an amazing dancer!!" | "2 minutes!!" / sticker "NOON!" | No new messages on screen. |
| Laptop | Webcam preview test. | Filed in the tower overnight (sticky note on the bare desk: "LAPTOP: PUT SOMEWHERE SAFE"). Pulled out 17:59 with a slice on the webcam. Knocked on its side by the tower 18:03. | |
| Sal's cape | | On Otis from 16:50. He runs home in it and wears it on the call. | Bib at the dentist. Left on the chair, soaked. |
| Sal's bill | | Unpaid. | Unpaid. |
| Big Rosa | | Out of the violin case at 17:30, back in by 17:55. | |
| Popcorn | In the place of tooth three (nobody knows). | Same. | Out at 10:06. Jar marked SUMMER on Pearl's shelf. |
| Pearl's bun | | | 0 hairs loose, then 1 (`hook`), 2 (`yellow`), 3 (`popcorn`), dandelion (`white`). |
| Zoe's notebook | | | "OUR DANCE. REHEARSAL TOMORROW!" Stick figures: step, spin, dip. Margin: "Rob says you lead!" |
| Cafe daisy | | | Faints at 12:06. Stays down. |

## 5.3 HUD numbers and looks

| | Day 1 | Day 2 | Day 3 |
|---|---|---|---|
| DAYS LEFT | 30 (stamps in at `invite`) | 29 | 28 |
| GLOW-UP | 0% (powers on at `mission`) | 0% to 8% at `reveal` | 8% to 19% at `white` (flickers at `lean`, number unchanged) |
| Otis's look | Mop, yellow teeth, stained hoodie | Mop until `reveal`, then short hair. Yellow teeth. Stained hoodie. Barber cape from `combs` to the end. | Short hair. Yellow teeth until `white`, then white. Stained hoodie. Barber cape as bib until `white`. |
| Safe distance | 6 steps | 5, then 6 (`close`) | 3 (`cafe`), then 6 (`faint`) |
| Day badge | none | DAY 2: YOU VOTED HAIR | DAY 3: YOU VOTED TEETH |
| Words Otis has said to Zoe | 0 | 0 | 0 |

## 5.4 Time of day, timing and purpose of every scene

Clock times are story time. "Starts at" and "lasts" are estimates from the word count (0.382 s per narrated word, the pace of the current renders) plus the listed pause. The pause is the only stretch without narration in the scene: it is where the character line and the reactions play, so it is never empty. If a render comes out over 88 seconds, take the time out of the longest pauses first, never out of the narration.

**Day 1: "The Envelope"**

| id | clock | light | starts at | lasts | words | pause after | HUD on screen | why the scene exists |
|---|---|---|---|---|---|---|---|---|
| `hook` | 19:42 | evening, lamp on | 0:00 | 4.5 s | 11 | 0.3 s | none | Hook. Opens loop 1 (what is in it?). Shows the whole character with no intro. |
| `days` | 19:43 | evening | 0:04 | 3.6 s | 8 | 0.5 s | none | Information (41 days) delivered as a crawl toward danger. Tension. |
| `fly` | 19:43 | evening | 0:08 | 3.9 s | 9 | 0.5 s | none | Humour (pattern interrupt). Introduces THE FLY and plants her coin (pays off Day 2 and Day 3). |
| `stain` | 19:44 | evening | 0:11 | 4.6 s | 12 | - | none | Humour + plants the smell (the engine of Day 3). First "things lean away from the hoodie" beat. |
| `cat` | 19:44 | evening | 0:16 | 3.9 s | 8 | 0.8 s | none | Introduces BISCUIT and the measurable safe distance. Story progress: the cat delivers the envelope. |
| `invite` | 19:46 | evening | 0:20 | 7.3 s | 16 | 1.2 s | DAYS LEFT 30 stamps in | Payoff of loop 1 and the premise: wedding, deadline, best man. Biggest full-body reaction of the episode. |
| `note` | 19:47 | evening | 0:27 | 4.2 s | 10 | 0.35 s | DAYS LEFT 30 | Opens loop 2 (who is Zoe?). Emotional turn: from terror to love. Zoe's first appearance is her handwriting. |
| `zoe` | 19:48 | evening | 0:31 | 4.6 s | 12 | - | DAYS LEFT 30 | Answers loop 2 with a sight gag. Establishes the central fact: he has never said a word to her. |
| `mirror` | 19:55 | evening, bathroom tube light | 0:36 | 2.9 s | 6 | 0.6 s | DAYS LEFT 30 | Set-up for the laugh. He tries: first active choice of the series. |
| `crack` | 19:55 | evening | 0:39 | 2.2 s | 3 | 1.1 s | DAYS LEFT 30 | The big laugh (canon). Starts the mirror running gag. Otis's sweetness in one word. |
| `buzz` | 19:56 | evening | 0:41 | 6.1 s | 16 | - | DAYS LEFT 30 | Opens loop 3 and sets tomorrow's clock (six). Zoe gets closer: from handwriting to text. |
| `excuse` | 19:58 | evening | 0:47 | 3.2 s | 7 | 0.5 s | DAYS LEFT 30 | Tension + humour: he is about to throw it all away. Sets up the twist. |
| `paw` | 19:59 | evening | 0:50 | 4.1 s | 6 | 1.8 s | DAYS LEFT 30 | THE TWIST. The cat (the audience's hand) decides for him. Closes loop 3. |
| `mission` | 20:00 | evening | 0:55 | 5.3 s | 13 | 0.3 s | DAYS LEFT 30, GLOW-UP powers on at 0% | The promise of the series: thirty days, the viewer decides. GLOW-UP meter is born. |
| `see` | 20:05 | evening, laptop glow | 1:00 | 3.7 s | 8 | 0.6 s | DAYS LEFT 30, GLOW-UP 0% | Frames the dilemma as one picture: what Zoe's camera will show. Plants the leaning tower for Day 2. |
| `choice` | 20:05 | vote screen | 1:03 | 2.7 s | 7 | - | DAYS LEFT 30, GLOW-UP 0% | Dilemma line. The preview picture splits into the vote. |
| `optA` | 20:05 | vote screen | 1:06 | 2.3 s | 6 | - | DAYS LEFT 30, GLOW-UP 0% | Option A, shown as a tiny preview of tomorrow. |
| `optB` | 20:05 | vote screen | 1:08 | 2.7 s | 7 | - | DAYS LEFT 30, GLOW-UP 0% | Option B, shown as a tiny preview of tomorrow. |
| `outro` | 20:06 | vote screen | 1:11 | 6.1 s | 16 | - (+ tail 2.4 s) | DAYS LEFT 30, GLOW-UP 0% | Call to comment + cliffhanger: the call is at six, and Rob has lied about Otis's dancing. |

Total: about 80 s.

**Day 2: "The Forehead"**

| id | clock | light | starts at | lasts | words | pause after | HUD on screen | why the scene exists |
|---|---|---|---|---|---|---|---|---|
| `hook` | 17:30 | late afternoon, shop lights | 0:00 | 3.1 s | 7 | 0.4 s | none (cold open) | Hook. Opens loop 1 (why a hedge trimmer?). |
| `voted` | 16:30 | afternoon sun | 0:03 | 5.2 s | 12 | 0.6 s | DAYS LEFT 29, GLOW-UP 0% | Honours the vote. Series milestone: he goes outside. Biscuit pushes the story again. |
| `sal` | 16:45 | afternoon, shop lights | 0:08 | 4.6 s | 12 | - | DAYS LEFT 29, GLOW-UP 0% | Introduces SAL with his own comic personality before the disaster arrives. Plants the violin case. |
| `seen` | 16:46 | afternoon | 0:12 | 3.7 s | 5 | 1.8 s | DAYS LEFT 29, GLOW-UP 0% | Punchline to the previous line. Sal's signature reaction. The hoodie claims its second victim (air freshener). |
| `combs` | 16:50 | afternoon | 0:16 | 3.8 s | 9 | 0.4 s | DAYS LEFT 29, GLOW-UP 0% | Escalation in two steps. The hair is a character. Promise from the Day 1 vote card is kept. |
| `rosa` | 17:30 | blind down, golden case light | 0:20 | 3.6 s | 8 | 0.5 s | DAYS LEFT 29, GLOW-UP 0% | Closes loop 1: we are back in the hook frame. Sal's theatrical peak. |
| `fly` | 17:31 | blind down | 0:23 | 3.8 s | 9 | 0.4 s | DAYS LEFT 29, GLOW-UP 0% | Running gag pays off (the coin from Day 1). The trimmer is what makes her leave (cause and effect). The fly becomes homeless: seed of Day 3. |
| `loot` | 17:40 | blind down | 0:27 | 5.9 s | 13 | 0.9 s | DAYS LEFT 29, GLOW-UP 0% | Rule of three with three different reactions. The remote (missing since March) returns: pays off Day 1, pays again on Day 3. |
| `reveal` | 17:55 | blind up, warm | 0:33 | 5.2 s | 11 | 1 s | DAYS LEFT 29, GLOW-UP 0% to 8% | Payoff of the vote: permanent new look. Otis remembers the mirror (continuity). Meter moves. |
| `run` | 17:58 | dusk | 0:38 | 4.8 s | 11 | 0.6 s | DAYS LEFT 29, GLOW-UP 8% | New clock, new tension, and who Zoe is for a first-time viewer. Physical comedy (the cape). He runs off without paying: a debt for later. |
| `dig` | 17:59 | dusk, room lamp | 0:43 | 4.4 s | 10 | 0.6 s | DAYS LEFT 29, GLOW-UP 8% | The unvoted ROOM bites, part 1. Plants the swaying tower (open loop 2). The cat blames the viewer. |
| `call` | 18:00 | dusk; Zoe's desk in warm light | 0:48 | 3.5 s | 4 | 2 s | DAYS LEFT 29, GLOW-UP 8% | Reward for the vote: she likes the haircut. Zoe's voice and face for the first time. |
| `butter` | 18:02 | dusk | 0:51 | 3.4 s | 9 | - | DAYS LEFT 29, GLOW-UP 8% | Sets up the TEETH option. He forgets what he remembered at Sal's. Zoe's kindness shows in how fast she covers. |
| `tower` | 18:03 | dusk | 0:55 | 4.0 s | 9 | 0.6 s | DAYS LEFT 29, GLOW-UP 8% | The unvoted ROOM bites, part 2. Closes loop 2 at the worst moment. False defeat. |
| `coffee` | 18:04 | dusk | 0:59 | 7.4 s | 10 | 3.6 s | DAYS LEFT 29, GLOW-UP 8% | THE TWIST: she saw everything and she is still there. Because of the room, the next meeting is in person. |
| `close` | 18:30 | dusk, bathroom tube light | 1:06 | 4.7 s | 11 | 0.5 s | DAYS LEFT 29, GLOW-UP 8% | Frames tomorrow's dilemma. Mirror gag escalates. The fly finds her next home (seed). |
| `choice` | 18:30 | vote screen | 1:11 | 2.7 s | 7 | - | DAYS LEFT 29, GLOW-UP 8% | Dilemma line. The cracked mirror becomes the vote screen. |
| `optA` | 18:30 | vote screen | 1:13 | 1.8 s | 4 | 0.3 s | DAYS LEFT 29, GLOW-UP 8% | Option A as a preview of tomorrow. |
| `optB` | 18:30 | vote screen | 1:15 | 2.7 s | 7 | - | DAYS LEFT 29, GLOW-UP 8% | Option B as a preview of tomorrow. |
| `outro` | 18:31 | vote screen | 1:18 | 4.6 s | 12 | - (+ tail 2.4 s) | DAYS LEFT 29, GLOW-UP 8% | Call to comment + tease: somebody wants the hoodie. |

Total: about 85 s.

**Day 3: "The Smile"**

| id | clock | light | starts at | lasts | words | pause after | HUD on screen | why the scene exists |
|---|---|---|---|---|---|---|---|---|
| `hook` | 10:02 | morning, surgery lamp | 0:00 | 3.4 s | 7 | 0.7 s | none (cold open) | Hook. Opens loop 1 (what did she see?). Introduces PEARL through one decision. |
| `voted` | 10:03 | morning | 0:03 | 5.2 s | 13 | 0.2 s | DAYS LEFT 28, GLOW-UP 8% | Honours the vote. Establishes Pearl's precision and the noon deadline (written on his hand). |
| `yellow` | 10:05 | inside the mouth | 0:08 | 4.4 s | 11 | 0.2 s | DAYS LEFT 28, GLOW-UP 8% | Escalation, step 1 and 2. Running gag: mirrors quit around Otis. He recognises it. |
| `popcorn` | 10:06 | morning | 0:12 | 3.9 s | 7 | 1.2 s | DAYS LEFT 28, GLOW-UP 8% | Escalation, step 3: the surprise. Pearl's signature line. A glimpse of his old life. |
| `washer` | 10:08 | morning | 0:16 | 3.9 s | 6 | 1.6 s | DAYS LEFT 28, GLOW-UP 8% | Closes loop 1: this is what the raincoat was for. Otis's one line. |
| `scream` | 10:10 | morning, spray mist | 0:20 | 2.0 s | 2 | 1.2 s | DAYS LEFT 28, GLOW-UP 8% | Physical comedy peak. Shows why the raincoat. |
| `tv` | 10:10 | morning, waiting room | 0:22 | 3.4 s | 8 | 0.3 s | DAYS LEFT 28, GLOW-UP 8% | Reaction funnier than the event. The remote from Day 2 is used. Biscuit now follows Otis outside. |
| `white` | 11:10 | late morning, overexposed | 0:26 | 5.9 s | 14 | 0.6 s | DAYS LEFT 28, GLOW-UP 8% to 19% | Payoff of the vote: permanent new teeth. First mirror to survive him. Meter moves. |
| `cafe` | 12:00 | noon sun | 0:31 | 6.5 s | 16 | 0.4 s | DAYS LEFT 28, GLOW-UP 19% | Orientation for new viewers (who Zoe is). New set, new posture (he struts). Opens loop 2: the hoodie is still there. The fly is on his trail. |
| `works` | 12:02 | noon sun | 0:38 | 4.3 s | 7 | 1.6 s | DAYS LEFT 28, GLOW-UP 19% | Reward for the vote. Zoe in person for the first time. She remembers the pizza tower. Plants tomorrow's rehearsal and Rob's lie. |
| `lean` | 12:05 | noon sun | 0:42 | 2.7 s | 5 | 0.8 s | DAYS LEFT 28, GLOW-UP 19% | Tension. Zoe's signature lean-in is exactly the wrong move. |
| `faint` | 12:06 | noon sun | 0:45 | 4.3 s | 7 | 1.6 s | DAYS LEFT 28, GLOW-UP 19% | The unvoted HOODIE bites. Closes loop 2. First use of the Turtle. Safe distance resets. |
| `fly` | 12:07 | noon sun | 0:49 | 3.3 s | 7 | 0.6 s | DAYS LEFT 28, GLOW-UP 19% | Second consequence of the unwashed hoodie, and the set-up for the twist. The coin returns. |
| `shadow` | 12:09 | noon sun, then shade | 0:53 | 1.7 s | 3 | 0.6 s | DAYS LEFT 28, GLOW-UP 19% | Tension: a new presence before we see it. |
| `chad` | 12:10 | noon sun | 0:54 | 5.7 s | 11 | 1.5 s | DAYS LEFT 28, GLOW-UP 19% | Canon reveal: the rival. Stakes for the wedding. Otis's lowest point of the day. |
| `squeal` | 12:11 | noon sun | 1:00 | 5.6 s | 10 | 1.8 s | DAYS LEFT 28, GLOW-UP 19% | THE TWIST. The oldest running gag becomes the answer to the newest problem. First look that belongs only to Otis and Zoe. |
| `choice` | 12:12 | vote screen | 1:06 | 3.4 s | 9 | - | DAYS LEFT 28, GLOW-UP 19% | Dilemma line. The twist redefines the vote. |
| `optA` | 12:12 | vote screen | 1:09 | 3.8 s | 10 | - | DAYS LEFT 28, GLOW-UP 19% | Option A as a preview of tomorrow, cost included. |
| `optB` | 12:12 | vote screen | 1:13 | 3.8 s | 10 | - | DAYS LEFT 28, GLOW-UP 19% | Option B as a preview of tomorrow, cost included. |
| `outro` | 12:12 | vote screen | 1:17 | 5.7 s | 15 | - (+ tail 2.4 s) | DAYS LEFT 28, GLOW-UP 19% | Call to comment + tomorrow's clock: the first rehearsal, with Chad. |

Total: about 85 s.

# 6. Day 1: "The Envelope"

**Logline.** An envelope slides under the door of a man who has not gone outside in forty-one days. Inside: his brother's wedding in thirty days, the job of best man, and a note from the college crush he has never spoken to. Before he can type his way out of her video call, his cat answers for him.

**HUD.** DAYS LEFT 30. Cold open is HUD-free. DAYS LEFT 30 stamps in during `invite` on the word "thirty" (the counter is born when the deadline is). GLOW-UP powers on at 0% during `mission` on "brand new man". A padlock stamps on the meter in `outro` on "forever".

**Vote.** Locked: the audience already voted. HAIR won.

| | |
|---|---|
| Decision-screen question | What gets fixed before six? |
| Option A (scene `optA`) | **HAIR** : He faces a barber. |
| Option B (scene `optB`) | **ROOM** : He cleans the biohazard. |

**Numbers (verified by script).** 19 scenes. Narration 181 words (182 if hyphenated numbers are counted as two words). Longest scene 16 words. 4 character lines. 6 delivery tags. Estimated runtime 80 s (model: 0.382 s per narrated word, measured on the current renders, plus the pauses listed in section 5.4).

**Why this hook, this twist, this decision.** Three candidates were drafted for each, from three angles (comedy and character; stakes and tension; retention).

- **Hook.** (a) Comedy: "A fly just moved into this man's hair." (the current opener; a gag, but no question to answer). (b) Stakes: flash-forward to the mirror cracking at his smile (strong image, but it spends the best mid-episode laugh in second one). (c) Retention: "This man is hiding from an envelope." A full situation in one frame: who is he, why is he scared, what is in it. CHOSEN (c). It opens a loop that pays off in `invite` and again in `note`, and it shows the whole character (41 days indoors, a colander for a helmet) without an intro. The fly and the stain become gags on the way to the envelope instead of a list of facts.
- **Twist.** (a) Comedy: Mister Biscuit sends the reply while Otis is typing an excuse. (b) Stakes: Zoe is the maid of honor, so the best man and maid of honor open the dance floor together: the note is not a joke, it is a schedule. (c) Retention: the mirror quits. CHOSEN (a) as the main twist, with (b) built into the invitation and (c) kept as the mid-episode laugh. The cat becomes the audience's hand inside the story: when Otis stalls, somebody pushes. That is the series in one image.
- **Decision (words locked: HAIR or ROOM).** Three framings of the same vote: (a) the narrator simply lists the two problems; (b) a countdown ("twenty-two hours until she sees him"); (c) the laptop's webcam preview: exactly the picture Zoe will get tomorrow, with the hair filling the top of the frame and the room behind it. CHOSEN (c). The dilemma is one picture that splits into the vote screen. Whichever half loses stays in that picture for Day 2.

**Retention map** (approximate times; something new opens, closes or interrupts at least every 8 to 12 seconds).

| at | scene | what keeps them watching |
|---|---|---|
| 0:00 | `hook` | Open loop 1: what is in the envelope, and why is he afraid of it? |
| 0:08 | `fly` | Pattern interrupt: the fly pays rent (a coin falls out of his hair). |
| 0:16 | `cat` | The cat pushes the envelope across the line: loop 1 tightens. |
| 0:20 | `invite` | Payoff 1 and new stakes: wedding, thirty days, best man. He faints. |
| 0:27 | `note` | Open loop 2: "Save me a dance?" Who is Zoe? |
| 0:31 | `zoe` | Sight gag: he is the plant in the photo. They have never spoken. |
| 0:39 | `crack` | Big laugh: the mirror quits. "Sorry." |
| 0:41 | `buzz` | Open loop 3: Zoe texts. Will he answer? |
| 0:50 | `paw` | Twist: the cat answers for him. |
| 0:55 | `mission` | The promise: thirty days, and you decide. |
| 1:00 | `see` | The dilemma in one picture, then the vote. |
| 1:11 | `outro` | Last image: Rob has told Zoe that Otis is an amazing dancer. |

**Character lines** (lip-synced, in the gaps of the narration; the narrator never speaks for a character).

| scene | who | delivery | line | words |
|---|---|---|---|---|
| `cat` | OTIS | coaxing, hopeful | "Here, kitty..." | 2 |
| `invite` | OTIS | squeaking | "Me?!" | 1 |
| `crack` | OTIS | tiny | "Sorry." | 1 |
| `paw` | OTIS | horrified | "BISCUIT!" | 1 |

**Scene table.** In the acting column, words in double quotes are the narration words the beat lands on; names in parentheses are expressions from the rig (`EXPR` in engine/rig.js); LINE marks where the character line plays. In the sound column, plain names are existing files in audio/sfx; names with an asterisk are new and listed in section 9.

| id | say | hi | acting | camera | set | line | sound | transition |
|---|---|---|---|---|---|---|---|---|
| `hook` | This man is hiding from an envelope. [deadpan] The envelope is winning. | ENVELOPE, WINNING | (1) Frame 1, already moving: a white envelope shoots in under the front door toward the lens and skids to a stop. In the door gap, two shoe shadows (Rob) walk away.<br>(2) Same instant, background: OTIS is in mid-air, diving behind a wall of pizza boxes. A colander lands on top of his hair mop (far too small for it). A spatula rises like a sword.<br>(3) "hiding": his eyes and the colander come up over the boxes (fear: pinprick pupils, brows high, shiver). The mop quivers. THE FLY orbits the colander once.<br>(4) "envelope": the envelope does nothing at all. Otis ducks anyway. The boxes rattle.<br>(5) "winning": BISCUIT sits right beside the envelope with his back to it, licks a paw, then looks into the lens (judge). Otis peeks again, lower than before. | WS, floor level, from just inside the front door: envelope huge in the foreground, barricade in the background. Rack focus from envelope to Otis on "hiding", slow push back to the envelope on "winning". Slight handheld wobble. | Bedroom seen from the front door. Strip of hallway light under the door. Barricade of 41 numbered pizza boxes. TV in the back on the fishing channel. | - | Cold open, no music. slide (paper) at 0.0, whoosh (dive), clang* (colander), wobble (boxes). heart under the first sentence. On "winning": one pizzicato pluck and a flat meow. | None. Frame 1 is the action (in medias res). |
| `days` | He has not gone outside in forty-one days. | FORTY-ONE | (1) Otis army-crawls out from the barricade on his elbows, spatula first, colander low over his eyes. A pizza crust drags along in his hair.<br>(2, trim first) "outside": glance up at the front door: a cobweb ties the handle to the frame, and a tiny spider has hung a hammock in it.<br>(3) "forty-one": 41 chalk tally marks tick onto the wall in groups of five. Every box in the barricade carries a number, 1 to 41.<br>(4) End: he stretches out the spatula and pokes the envelope. It flips. Front side, in marker: "OTIS. OPEN IT. I MEAN IT. ROB". He recoils and scoots backward on his seat; the mop arrives half a second after he does (overlap). | MS profile, tracking the crawl at floor height. Whip tilt up to the door handle and tally wall, whip back down for the poke. CU insert on the envelope front. | Bedroom floor by the front door: cobwebbed handle, tally wall, a drift of delivery flyers. | - | tick x3 on the tallies, squeak (sneakers), pop (flip), gasp. A sneaky pizzicato bass line starts. | Cut on action: he ducks behind the boxes in hook and crawls out of them in the new angle. |
| `fly` | A fly lives in his hair. She pays rent. | FLY, RENT | (1) Otis flops back against the bed, panting. The camera dives into the mop.<br>(2) "fly": inside the hair jungle: a tiny front door with a welcome mat and a tiny mailbox. The fly lands, wipes her feet, checks the mailbox.<br>(3) "rent": she takes out a coin and drops it. It pinballs down through the hair, three bounces.<br>(4) It lands in Otis's open palm. He goes cross-eyed at it (confused), looks up at his own hair, shrugs (calm) and drops the coin into his hoodie pocket. | ECU macro inside the hair. Tilt down following the coin. Settle on CU of palm and hoodie pocket. | Bedroom, against the bed. Macro hair interior (door, mat, mailbox). | - | buzz (low, contented), plink* x3, ding on "rent", tiny door click. | Push-in: he flops back toward the lens, the hair fills the frame, and the move carries on into macro. |
| `stain` | His hoodie has a pizza stain older than most of his friendships. | PIZZA, STAIN | (1) The camera travels from the pocket up to his chest: the stain. A documentary label draws itself beside it: "PIZZA STAIN, EST. 2021".<br>(2) "older": the stain gives one slow bubble.<br>(3) The cactus on the nightstand leans fifteen degrees away from him. Otis notices (confused) and sniffs his own collar: his eyes water, one eyelid twitches (disgust).<br>(4) "friendships": he gives the cactus a "what? it's fine" shrug and an awkward grin. Behind him Biscuit takes one more step away. | CU on the stain (tilt up from the pocket), pull out to MCU with the cactus on the left edge. Slight dutch tilt on the sniff. | Bedroom, nightstand: cactus, lamp, three empty mugs. | - | pop (label), squeak (bubble), sniff, sad (two notes) on the shrug. | No cut: one continuous tilt from the coin pocket to the stain joins the two gags. |
| `cat` | Mister Biscuit, his cat, keeps a safe distance. | SAFE, DISTANCE | (1) Near top-down view. A dotted documentary line draws from Otis to Biscuit: "SAFE DISTANCE: 6 STEPS".<br>(2) "Biscuit": Otis holds out a hand, rubs his fingers and leans forward. LINE (in the pause, as he leans). Biscuit leans back by exactly the same amount. The line still says 6.<br>(3) "safe distance": one tail flick. Then, eyes locked on Otis, Biscuit stretches one paw sideways and slides the envelope along the floor, under the dotted line, until it bumps Otis's shoe. (THE PAW: the cat pushes the story.)<br>(4) Otis looks at the envelope, at the cat, and gulps (worry). | High 3/4 wide so the distance reads. Cut in to low CU on the paw pushing the envelope. End on MCU of the gulp. | Bedroom floor, wide. Floorboards work as a ruler for the steps. | OTIS [coaxing, hopeful]: "Here, kitty..." | meow (flat, short), slide (envelope on wood), gulp. | Cut on Biscuit's step back at the end of stain: the wide shot shows where he stopped. |
| `invite` | His brother Rob is getting married. In exactly thirty days. And the best man... is Otis. | THIRTY, BEST | (1) The envelope is already in a pair of barbecue tongs at arm's length, his face turned away, one eye open (fear). He squeezes: the card springs out with a puff of confetti. He flinches, then reads.<br>(2) "married": card front: "ROB + JENNA" and two grinning doodle faces. He melts: both hands to his cheeks, feet wiggling (happy). He loves his brother.<br>(3) "thirty days": a red-circled date on the card. DAYS LEFT 30 stamps onto the HUD. He looks up at it, counts on his fingers, runs out of fingers (worry).<br>(4) "best man...": a second flap drops open: "BEST MAN: OTIS (YES, YOU)". He freezes for six frames (shut).<br>(5) "is Otis": whole-body shock: he shoots upright, limbs in a star, the colander pops off, the mop stands on end. LINE. Then he faints backward, stiff as a plank, into the barricade. Avalanche. Biscuit takes one step left; a box lands exactly where he was (THE STEP). | OTS insert on the card. MCU for the melt. Snap zoom to CU on "Otis". Low wide for the faint and the avalanche. | Bedroom floor in front of the barricade. | OTIS [squeaking]: "Me?!" | snap (tongs), pop (confetti), ding on "married", thud (HUD stamp) on "thirty", scratch on "best man", then crunch + thud (avalanche), meow. | Match cut: the envelope at his shoe (end of cat) becomes the envelope in the tongs. |
| `note` | [softly] Then he reads the back. Save me a dance? Zoe. | DANCE, ZOE | (1) Otis lies flat in the rubble with a box on his chest. The card flutters down and lands on his face, back side up.<br>(2) "reads the back": he peels it off. Handwriting: "Save me a dance? - Zoe", and a doodle of two stick figures dancing.<br>(3) "dance?": his eyes scan left-right twice (double take). He sits up.<br>(4) "Zoe": pupils turn into hearts (love), a blush climbs to his ears, the mop opens like a flower, his feet kick like a happy puppy's. The fly comes out to read over his shoulder and swoons onto her back. | Top-down CU on Otis. ECU insert on the handwriting. Slow push-in on his face as he sits up into a low MCU. | Bedroom floor, box rubble. | - | Music stops. whoosh (card), sparkle on "Zoe", heart x2, then a soft music-box phrase (ZOE'S MOTIF, first time). | Object wipe: the falling card covers the lens and uncovers the top-down shot. |
| `zoe` | Zoe. The maid of honor. His college crush. [deadpan] They have never spoken. | CRUSH, NEVER | (1) "Zoe": Otis scrambles to the wall and a framed college group photo. Push in: ZOE in the middle, laughing, arms round her friends. Label arrow: "ZOE".<br>(2) "maid of honor": he holds the invitation up next to the photo, comparing, nodding fast.<br>(3) "college crush": a second arrow, "OTIS", points at a potted plant on the edge of the photo: a tuft of orange hair and one eye behind it.<br>(4) "never spoken": pull back: present-day Otis has drifted behind his own cactus in exactly the same pose. He notices, steps out (awkward), clears his throat and straightens the frame. | CU push-in on the photo. Pull back and rack to MS: Otis behind the cactus, composed to match the photo. | Bedroom wall: framed photo, cactus, wall calendar still on an old month. | - | heart on "crush", pop per arrow, sad (one note) on "never spoken". | Whip pan following his scramble from the floor to the wall. |
| `mirror` | So Otis practices his best smile. | SMILE | (1) He marches into the bathroom (determined: fists pumping, knees high), invitation in his pocket.<br>(2) He wipes the mirror with his sleeve, squares his shoulders and points at his reflection.<br>(3) "best smile": a closed-lip smile... then he opens wide: butter-yellow teeth. The twinkle on them starts as a sparkle and ends as a splat.<br>(4) He holds the smile. Nothing moves for half a second: the only held frame of the episode. In the glass, the reflected Otis starts to wince before the real one does. | OTS toward the mirror so the reflection carries the acting. Slow push to CU on the reflected smile. | Bathroom: mirror (intact), sink, a toothbrush with three bristles in a cup. | - | steps, squeak (sleeve on glass), twinkle that turns into splat, brushed snare build. | Cut on motion: he strides out of frame right in the bedroom and into frame left in the bathroom. |
| `crack` | [deadpan] The mirror quits. | QUITS | (1) "quits": a crack zigzags out from his reflected teeth across the glass. One shard drops into the sink.<br>(2) His smile shrinks (shut, then sad), his shoulders drop. He pats the mirror like a hurt friend. LINE.<br>(3) Doorway: Biscuit slow-blinks. The fly covers her eyes with two legs. | Hold the CU face-on: the crack splits his reflection into two halves with different expressions. Then side MS with Biscuit framed in the doorway. | Bathroom. Mirror now has crack number one (permanent). | OTIS [tiny]: "Sorry." | Out of the silence that ends mirror: crack on "quits", tinkle* (shard), meow (flat). | No cut: the held shot from mirror simply breaks. The stillness is the joke. |
| `buzz` | [suspenseful] Then his phone buzzes. It's Zoe. Video call, tomorrow at six, to plan the wedding dance. | ZOE, SIX | (1) "buzzes": his hoodie pocket vibrates so hard the whole pouch jitters. He jumps (shock), fishes the phone out, juggles it like a hot potato (three bounces) and traps it against his chest.<br>(2) "It's Zoe": screen: unknown number. Bubble 1: "Hi Otis! It's Zoe. Rob gave me your number." He mouths "Zoe?!" (gasp) and looks to the mirror for help. The mirror is cracked.<br>(3) "tomorrow at six": bubble 2: "Best man + maid of honor open the dance floor! Video call tomorrow at 6?" and a dancing sticker.<br>(4) "wedding dance": he slides down the wall to sit on the tiles (fear: sweat, shiver), holding the phone at arm's length like a live crab. | CU on the vibrating pocket. MS for the juggle. Full-screen chat insert. High-angle MCU as he slides down the wall. | Bathroom, then phone chat screen. | - | vibrate (starts under the end of crack), notif x2, pop per bubble, heart (fast). | Sound bridge: the buzz begins over the last frames of crack and pulls us into the next beat. |
| `excuse` | Otis types an excuse. He has hundreds. | EXCUSE, HUNDREDS | (1) Split frame: top third, Otis's sweating face lit by the phone, tongue out in concentration. Bottom two thirds, the chat and his thumbs.<br>(2) "types": draft one: "sorry, I moved to Peru". Delete.<br>(3) "hundreds": draft two: "sorry, rare flu". Above the keyboard sit three quick-reply chips: "Sounds great!", "Can't wait!", and a thumbs-up.<br>(4) His thumb trembles over SEND. A cat-shaped shadow slides across the screen. | Split screen (face / phone). Slow push on the SEND button. The shadow enters from the top of frame. | Bathroom floor; phone chat screen. | - | type (two bursts), bloop* (delete), suspense (low drone). | Cut-in from the high angle to the phone: same action, closer. |
| `paw` | Mister Biscuit sends a different answer. | BISCUIT, DIFFERENT | (1) A cream paw comes down into frame in slow motion, toe beans spreading.<br>(2) "sends": it taps the chip "Sounds great!". The bubble whooshes up: sent. The excuse draft vanishes.<br>(3) Smash wide: Otis frozen (shut) for six frames, then a full-body scream: arms up, mop frizzed, the fly flung out and hanging on by one leg. LINE. He stabs at the screen to unsend.<br>(4) "different answer": too late. Zoe replies at once: "YAY!! See you at 6!" and confetti. Biscuit licks the guilty paw, then looks straight into the lens (THE LOOK). | Top-down ECU on paw and screen. Smash cut to low WS for the scream. End on CU of Biscuit, eyes to camera. | Phone chat screen, then bathroom floor. | OTIS [horrified]: "BISCUIT!" | The drone cuts to silence as the paw comes down. pop (tap), send, scream (short, under the line), notif, purr*. | Smash cut on the tap: action, then reaction. |
| `mission` | [excited] Thirty days to become a brand new man. And you decide every change. | THIRTY, YOU | (1) "Thirty days": bedroom. Otis wades back through the box rubble, flips the wall calendar forward to the right month, circles the wedding date with a red marker, and plants one foot on a pizza box like an explorer on a summit (determined).<br>(2) "brand new man": the GLOW-UP meter powers on at 0% with a sad little bwomp. He looks up at it, deflates (awkward), re-inflates.<br>(3) "you decide": Otis and Biscuit both turn to the lens. Otis points at the viewer.<br>(4) "every change": the box under his foot shoots out and he drops out of frame. Biscuit keeps staring at the viewer. | Low-angle hero MS, slow push. HUD animates at the top of frame. Whip down as he slips. | Bedroom: wall calendar, box rubble, TV on the fishing channel with a sticky note on it: "REMOTE?? (SINCE MARCH)". | - | boom on "Thirty", bwomp* (meter at zero), pop on "you", slidedown (the slip). Main theme starts. | Flash: Zoe's confetti sticker bursts out of the phone and wipes to the bedroom. |
| `see` | Tomorrow, Zoe sees him. And everything behind him. | SEES, EVERYTHING | (1) Five minutes later he drops into the desk chair and opens the laptop. He has tidied, in his way: every pizza box is now in one tower behind his chair. We see the webcam preview: exactly what Zoe will see tomorrow.<br>(2) "sees him": the mop fills the top two thirds of the picture. The fly waves at the camera.<br>(3) "everything behind him": he squashes the hair flat with both hands. Behind him: the tower, 41 boxes high, leaning toward the desk; a sock on the lamp; the fish on TV; the leaning cactus.<br>(4) He lets go. The hair springs back and hides it all. He looks at the hair, at the room, at the hair (confused, then worry). | Webcam POV (picture inside a laptop bezel, tagged PREVIEW). Slow zoom out to OTS of Otis at the desk. | Bedroom desk, laptop, the tower right behind the chair. | - | gasp, pop x2, wobble (hair spring), tick. | Match on the fall, with a jump of five minutes on the wall clock: he drops out of frame in mission and drops into the chair here. |
| `choice` | He has time to fix one thing. | ONE | (1) The webcam picture freezes and splits down the middle: left, the hair (the fly flexing on top); right, the room (the tower swaying).<br>(2) Otis's head pops up between the halves and swivels left, right, left.<br>(3) Biscuit sits on the keyboard between both, tail ticking like a metronome. Question on screen: "WHAT GETS FIXED BEFORE SIX?" | Split screen, slow push in. | Vote screen built from the webcam preview. | - | riser, tick loop, music drops to a pulse. | Flash (the series vote sting). |
| `optA` | HAIR: he finally faces a barber. | HAIR | (1) The left half grows. A pair of scissors edges into frame; the mop growls and snaps at them.<br>(2) A comb goes in and does not come out (a promise Day 2 keeps).<br>(3) Otis gives a shaky thumbs-up (awkward). Consequence line: "He faces a barber." | Left panel pushes to 70% of the frame. CU on the mop. | Vote screen, left panel. | - | pop on "HAIR", snap (scissors), gulp. | Panel slide. |
| `optB` | Or ROOM: he cleans up this biohazard. | ROOM | (1) The right half grows. Otis in rubber gloves and the colander holds a trash bag at arm's length.<br>(2) The tower leans. The sock on the lamp waves.<br>(3) Biscuit wears a clothespin on his nose. Consequence line: "He cleans the biohazard." | Right panel pushes to 70%. Tilt up the tower. | Vote screen, right panel. | - | pop on "ROOM", wobble, squeak (gloves). | Panel slide. |
| `outro` | Comment one word. The winner becomes day two. Every change is forever. Zoe calls at six. | ONE, FOREVER | (1) "Comment one word": both words bounce. Otis, between them, bites his nails, then clasps his hands at the viewer (pleading).<br>(2) "forever": a padlock stamps onto the GLOW-UP meter.<br>(3) "calls at six": his phone buzzes once more. Zoe: "P.S. Rob says you're an amazing dancer!!" Otis reads it, and the mop slowly droops over his face. Biscuit points a paw down at the comments. | Vote layout, panels even. Push on Otis. Last frame: CU on the phone bubble. | Vote screen. | - | Vote music loop, ding on "forever", notif on "six". | Hold on the vote card for the tail (2.4 s). |

**Full narration, in order** (for the voice session).

- `hook` (11): This man is hiding from an envelope. [deadpan] The envelope is winning.
- `days` (8): He has not gone outside in forty-one days.
- `fly` (9): A fly lives in his hair. She pays rent.
- `stain` (12): His hoodie has a pizza stain older than most of his friendships.
- `cat` (8): Mister Biscuit, his cat, keeps a safe distance.
- `invite` (16): His brother Rob is getting married. In exactly thirty days. And the best man... is Otis.
- `note` (10): [softly] Then he reads the back. Save me a dance? Zoe.
- `zoe` (12): Zoe. The maid of honor. His college crush. [deadpan] They have never spoken.
- `mirror` (6): So Otis practices his best smile.
- `crack` (3): [deadpan] The mirror quits.
- `buzz` (16): [suspenseful] Then his phone buzzes. It's Zoe. Video call, tomorrow at six, to plan the wedding dance.
- `excuse` (7): Otis types an excuse. He has hundreds.
- `paw` (6): Mister Biscuit sends a different answer.
- `mission` (13): [excited] Thirty days to become a brand new man. And you decide every change.
- `see` (8): Tomorrow, Zoe sees him. And everything behind him.
- `choice` (7): He has time to fix one thing.
- `optA` (6): HAIR: he finally faces a barber.
- `optB` (7): Or ROOM: he cleans up this biohazard.
- `outro` (16): Comment one word. The winner becomes day two. Every change is forever. Zoe calls at six.

# 7. Day 2: "The Forehead"

**Logline.** You voted HAIR, so Otis goes outside for the first time in forty-two days and a barber with thirty years behind him has to unlock a hedge trimmer. Otis sprints home for Zoe's six o'clock call, where the room nobody voted for buries him live on camera. Zoe's answer is worse than hanging up: coffee, tomorrow, in person.

**HUD.** DAYS LEFT 29. Cold open is HUD-free. DAYS LEFT 29 and GLOW-UP 0% slide in with the day badge in `voted`. The meter climbs 0% to 8% in `reveal` on "eight". Padlock at 8% in `outro`.

**Vote.** Locked: the audience already voted. TEETH won.

| | |
|---|---|
| Decision-screen question | What gets fixed before noon? |
| Option A (scene `optA`) | **TEETH** : Emergency dentist. Before noon. |
| Option B (scene `optB`) | **HOODIE** : First wash since 2021. |

**Numbers (verified by script).** 20 scenes. Narration 180 words (183 if hyphenated numbers are counted as two words). Longest scene 13 words. 5 character lines. 5 delivery tags. Estimated runtime 85 s (model: 0.382 s per narrated word, measured on the current renders, plus the pauses listed in section 5.4).

**Why this hook, this twist, this decision.** Three candidates were drafted for each, from three angles (comedy and character; stakes and tension; retention).

- **Hook.** (a) Comedy: "The second comb never came back." (b) Stakes: Zoe's first look at Otis is a slice of pepperoni stuck to his webcam. (c) Retention: "This barber just fetched a hedge trimmer." CHOSEN (c). It is the loudest picture of the day and it asks its own question (what kind of hair needs that?). We answer it with a stamped "ONE HOUR EARLIER" and return to the same frame at about 0:20 with a "NOW" stamp, so the chronology is never in doubt. (b) is kept as the first image of the call.
- **Twist.** (a) Comedy: the fly demands her deposit and Otis pays her back with yesterday's coin. (b) Stakes: the tower of pizza boxes falls on him during the call, the screen goes black, and for two seconds the relationship looks over; then Zoe, still on the line and laughing, says "Not at your place" and asks for coffee in person. (c) Retention: dramatic irony, the viewer sees the tower lean for three scenes before it goes. CHOSEN (b), delivered with (c). The unvoted ROOM does not just embarrass him: it is the reason the next meeting is face to face. One lost vote causes the whole of Day 3.
- **Decision (words locked: TEETH or HOODIE).** (a) A ruler: "one foot away". (b) Split screen "what she sees / what she smells". (c) The bathroom mirror from Day 1: he tests his teeth, it cracks a second time, and the two cracks split the glass into the two options. CHOSEN (c) with the ruler from (a) as an on-screen label. The mirror he broke yesterday becomes today's vote screen.

**Retention map** (approximate times; something new opens, closes or interrupts at least every 8 to 12 seconds).

| at | scene | what keeps them watching |
|---|---|---|
| 0:00 | `hook` | Open loop 1: a hedge trimmer, for a haircut? |
| 0:03 | `voted` | The receipt: "You voted HAIR." The cat peels Otis off his own door frame. |
| 0:12 | `seen` | "He has not seen this." Mamma mia. |
| 0:16 | `combs` | The hair eats a comb. |
| 0:20 | `rosa` | Loop 1 closes: Big Rosa. We are back in the hook frame. |
| 0:23 | `fly` | The fly moves out and collects her deposit: yesterday's coin. |
| 0:27 | `loot` | Three finds, three faces: sock, fries, the lost remote. |
| 0:33 | `reveal` | Reveal: a forehead. The meter moves for the first time. |
| 0:38 | `run` | New clock, and the orientation for new viewers: his crush calls in two minutes. A sprint in a barber cape. |
| 0:43 | `dig` | ROOM bites, part 1: the laptop is somewhere in there. The tower sways (open loop 2). |
| 0:48 | `call` | Zoe's face and voice for the first time: "Whoa! Nice haircut!" |
| 0:51 | `butter` | The smile he should have kept shut. |
| 0:55 | `tower` | ROOM bites, part 2: loop 2 closes on his head. Black screen. |
| 0:59 | `coffee` | Twist: she is still there. Coffee, in person. |
| 1:06 | `close` | The mirror cracks into the vote. |
| 1:18 | `outro` | Last image: the fly at the window, watching the hoodie. |

**Character lines** (lip-synced, in the gaps of the narration; the narrator never speaks for a character).

| scene | who | delivery | line | words |
|---|---|---|---|---|
| `seen` | SAL | stunned | "Mamma mia!" | 2 |
| `loot` | OTIS | overjoyed | "My remote!" | 2 |
| `call` | ZOE | delighted | "Whoa! Nice haircut!" | 3 |
| `coffee` | ZOE | laughing | "Okay. Not at your place." | 5 |
| `coffee` | ZOE | bright | "Coffee tomorrow? In person!" | 4 |

**Scene table.** In the acting column, words in double quotes are the narration words the beat lands on; names in parentheses are expressions from the rig (`EXPR` in engine/rig.js); LINE marks where the character line plays. In the sound column, plain names are existing files in audio/sfx; names with an asterisk are new and listed in section 9.

| id | say | hi | acting | camera | set | line | sound | transition |
|---|---|---|---|---|---|---|---|---|
| `hook` | This barber just fetched a hedge trimmer. | HEDGE, TRIMMER | (1) Frame 1: BIG SAL, safety goggles on, mustache bristling, yanks the starter cord of a hedge trimmer with "BIG ROSA" painted on the side.<br>(2) "barber": it roars. The blade blurs; Sal's cheeks and mustache vibrate with it (determined grin).<br>(3) "hedge trimmer": reverse: OTIS in the barber chair, the mop bigger than his torso. He grips the armrests (fear) and sinks into the cape until only eyes and hair are left.<br>(4) THE FLY leans out of the hair holding a suitcase, looks at the blade, goes back in and slams her tiny door. | Low-angle MS on Sal from Otis's point of view, trimmer huge in the foreground. Reverse high-angle CU on Otis. Engine shake on both shots. | Barbershop, blind half down, opera on the radio. | - | cordpull*, trimmer (roar), opera from a small radio, buzz, tiny door slam. | None. Cold open on the wildest picture of the day. |
| `voted` | Day two. You voted HAIR. So Otis goes outside. After forty-two days. | HAIR, OUTSIDE | (1) "Day two": the picture rewinds (Sal walks backward, the trimmer flies back into its case). Stamp: "ONE HOUR EARLIER". Badge: "DAY 2: YOU VOTED HAIR". HUD slides in.<br>(2) "goes outside": the apartment door, seen from the landing, is open, and Otis is clinging to the frame with both hands, body horizontal, as if the apartment were sucking him back in.<br>(3) BISCUIT's paw reaches out and peels his fingers off the frame one at a time (THE PAW). He tumbles out. The door swings shut behind him.<br>(4) "forty-two days": daylight hits him: he steams slightly and hisses, shields his eyes with the invitation, takes one step (a choir sings), and walks off stiff-legged, like a newborn giraffe. | WS frontal on the doorway. CU on the fingers. Tilt up to a sun flare. MS profile following his first steps. | Apartment doorway (outside), then street in afternoon light. | - | scratch + rewind, door, pop x3 (fingers), slam, hiss, choir (short) on the first step. | Rewind effect with a time stamp: we jump back one hour to show how it came to this. |
| `sal` | Big Sal has cut hair for thirty years. He has seen everything. | THIRTY, EVERYTHING | (1) "Big Sal": the barbershop. Sal, alone, conducts the opera on his radio with scissors in one hand and a comb in the other. He snips a high note out of the air.<br>(2) "thirty years": the wall behind him: framed photos of perfect haircuts, each signed like a painting. A pine-tree air freshener hangs from the lamp. The pole turns in the window.<br>(3) "seen everything": he blows on the scissors, twirls them and holsters them in his coat pocket like a gunslinger (proud). He sips a tiny espresso, little finger out, back to the door. | WS establishing, slow lateral track along the photo wall. End on low-angle MS of Sal (hero framing). | Barbershop: chair, mirror, photo wall, radio, air freshener, blind, a dusty violin case half visible under the counter. | - | opera (radio), snap x2 (snips in rhythm), twinkle on "everything". | Whip pan right: Otis walks out of frame right on the street and the pan lands on the shop. |
| `seen` | [deadpan] He has not seen this. | THIS | (1) The door bell rings. Sal turns with a welcoming sweep of the arm.<br>(2) "this": the hair comes through the door before Otis does. It scrapes both sides of the frame and swallows the bell.<br>(3) Sal's mustache droops, then springs out straight. The espresso cup slips from his fingers and smashes. He clutches his chest with both hands. LINE.<br>(4) Otis gives a tiny wave (awkward), points at the mop and mimes scissors with two fingers. As the hoodie passes under the air freshener, the little tree curls up. | Reverse from behind Sal's shoulder to the doorway (the hair fills it). Snap zoom to CU on Sal. Insert on the falling cup. | Barbershop doorway and counter. | SAL [stunned]: "Mamma mia!" | bell (muffled as the hair swallows it), cup (smash), scratch (the opera stops), squeak (air freshener). | Straight cut on the bell: the sound motivates the turn. |
| `combs` | The first comb snaps. The second never comes back. | SNAPS, NEVER | (1) Otis sits caped in the chair. Sal rolls his shoulders, cracks his knuckles and attacks.<br>(2) "snaps": comb one bends and breaks. Half of it pings off the mirror. Sal stares at the stump (frustrated).<br>(3) "The second": he draws comb two from behind his ear like a sword and plunges his arm into the hair up to the elbow.<br>(4) "never comes back": a gulp from inside. He pulls out an empty hand, counts his fingers (confused) and peers in with a pocket flashlight. The hair burps. Otis mouths "sorry" at the mirror (awkward). | CU side-on as the comb goes in. Then a two-shot in the barbershop mirror so both faces read at once. | Barber chair and mirror. | - | snap, pop (ping), gulp, burp*, nervous pizzicato. | Cut on action: Sal flicks the cape open, and it lands on Otis in the new shot. |
| `rosa` | So Sal unlocks the forbidden case. Big Rosa. | BIG, ROSA | (1) "So Sal": he yanks the blind all the way down and drags the dusty violin case from under the counter. Dust; Otis sneezes.<br>(2) "unlocks": two clasps click. The lid opens; golden light on Sal's face (wow). One tear.<br>(3) "Big Rosa": he lifts out the hedge trimmer, snaps on his goggles and yanks the cord. We are back in the frame of the hook. Stamp: "NOW".<br>(4) Otis sinks into the cape exactly as before, and THE FLY leans out with her suitcase, sees the blade and slams her tiny door, exactly as before. | Low angle from inside the case as it opens (light on Sal). Then the same low-angle MS as the hook: the repeated frame tells the viewer we have caught up. | Barbershop counter, then barber chair. | - | slam (blind), snap x2 (clasps), choir (short), cordpull*, trimmer, tiny door slam. | Cut on action: the hand that came out of the hair empty (end of combs) reaches up and yanks the blind down. |
| `fly` | The fly moves out. She wants her deposit back. | FLY, DEPOSIT | (1) "moves out": macro. The tiny door bangs open again. The fly marches out with her suitcase and a rolled-up lease, buzzing a full octave higher than yesterday. Behind her, out of focus, Sal holds the idling Big Rosa and waits, tapping his foot and checking his wristwatch.<br>(2) She hovers at Otis's nose and holds out one leg: pay.<br>(3) "deposit": Otis works one hand out from under the cape, digs yesterday's coin out of his hoodie pocket and hands it over with an apologetic shrug (sad). She snatches it and bites it to test it.<br>(4) "back": she slams the door so hard that the mailbox drops off and lands in Sal's breast pocket; he looks down at it, then at the lens (confused). She leaves the shop in a furious zigzag; the bell gives a tiny ring. | ECU macro. MCU on Otis, cross-eyed, with the fly at his nose. Pan along her dotted flight path to the door. | Macro hair interior, then barbershop (blind down). | - | trimmer (idling, low), buzz (angry, pitched up), plink*, tiny slam, bell. | Push-in: from the hook frame the camera dives past the idling blade into the hair, where the slammed door flies open again. |
| `loot` | Out comes a sock. Two fries. And the TV remote, lost since March. | REMOTE, MARCH | (1) Hair flies past the lens in clumps. Sal fights the mop like a gardener in a storm.<br>(2) "a sock": he holds it up between two fingers like an auctioneer. Otis pulls the cape over his nose (awkward).<br>(3) "Two fries": Sal holds them up. Otis reaches for them hopefully. Sal slaps his hand.<br>(4) "TV remote": Otis lights up (wow), grabs it and hugs it to his cheek with tears of joy. LINE. Sal shrugs at the lens. | MS, each object thrust toward the lens (forced perspective). Punch-in CU on Otis after each one: three different faces. | Barber chair in a storm of hair. | OTIS [overjoyed]: "My remote!" | clipper bursts between the items, pop per item, tada (small) on the remote. | Blade wipe: the trimmer crosses the lens. |
| `reveal` | Sal spins the chair. [amazed] Otis has a forehead! Glow-up: eight percent. | FOREHEAD, EIGHT | (1) "spins": Sal sweeps the clippings off the cape with a matador flourish of his towel and spins the chair. Two turns, clippings swirling. The cape stays tied round Otis's neck (he will run home in it).<br>(2) "forehead": the chair stops facing the mirror. Otis, eyes squeezed shut, opens one: short neat hair, and a forehead, gleaming. He touches it with both hands as if meeting it for the first time (wow).<br>(3) He starts to grin, then remembers: a thought bubble of yesterday's cracked mirror. He seals his lips, gives a closed-mouth smile and a thumbs-up. Sal's mirror survives.<br>(4) "eight percent": the meter climbs from 0 to 8%. Otis does a small double fist pump. Sal kisses his fingers, wipes one tear with the tip of his mustache and snaps an instant photo for his wall. | The camera orbits with the spin. Punch-in CU on the forehead. Rack to the mirror reflection. HUD. | Barber chair and mirror. From here on Otis has the short haircut forever. | - | drumroll, whoosh x2, choir + sparkle on "forehead", mwah* (chef's kiss), levelup on "eight". | Towel wipe: the matador sweep crosses the frame. |
| `run` | [urgent] His crush calls at six. In two minutes. Otis sprints home. | SIX, SPRINTS | (1) "calls at six": his phone buzzes. Zoe: "2 minutes!!" and a dancing sticker. Sal's wall clock agrees: 5:58. Whole-body shock. He pats the top of his head where the mop used to react for him.<br>(2) "two minutes": he bolts, remote in hand. The bell rings. Sal, mid chef's kiss, is left holding the bill.<br>(3) "sprints": street at dusk: full run cycle, arms windmilling, the barber cape still tied round his neck and flying like a superhero's, the remote held out like a relay baton. Far behind, Sal stands in his doorway waving the bill (frustrated, mustache straight out).<br>(4) He skids round the corner on one foot, legs wheeling. | Insert on clock and phone. Side-tracking WS of the run with parallax. Low angle on the skid. | Barbershop door, then street at dusk (lamps coming on). The shop is on the corner of his own street. | - | tick, notif, bell, run, whoosh (skid). | Whip pan in the direction he leaves. |
| `dig` | The laptop is ringing. Somewhere in there. [deadpan] Nobody voted ROOM. | NOBODY, ROOM | (1) "ringing": he bursts into the bedroom and lobs the remote over his shoulder. It lands on the bed beside BISCUIT, who is watching the fishing channel and puts one paw on it without looking (it is his from now on). The desk is bare except for a sticky note in Otis's handwriting: "LAPTOP: PUT SOMEWHERE SAFE". A muffled ringtone.<br>(2) "Somewhere in there": he rummages: a drawer, the laundry heap, under the bed. Objects fly at the lens: a sock, the colander, the spatula, a trophy that says "PARTICIPANT". Biscuit avoids each one with a one-inch tilt of the head (THE STEP), then points his tail at the tower. Halfway up the 42 boxes, one flat grey "box" glows and buzzes: last night Otis tidied the laptop into the stack.<br>(3) He eases it out like a drawer, tongue between his teeth (worry). The tower sways... and settles, leaning further than before.<br>(4) "Nobody voted ROOM": he sets it on the desk: the laptop, ringing, with a slice of pepperoni from the box above stuck to the lid. Biscuit turns to the lens (THE LOOK): this one is on you. On the wall calendar behind him: one red X. | WS from the doorway (the whole biohazard). Handheld CU in the rummage. Tilt up the swaying tower. CU on Biscuit to camera. | Bedroom as Day 1 left it: the tower behind the desk chair, now 42 boxes (one more dinner) with the laptop filed in it. Tally wall: 42. | - | slam (door), ringtone loop (muffled, then clear when the laptop comes out), whoosh x3, wobble (tower), meow. | Whip pan from street to bedroom: the sprint carries through the cut. |
| `call` | Six o'clock. Zoe appears. | ZOE | (1) "Six o'clock": ZOE's point of view. The call connects on a red-orange blur: a slice of pepperoni pizza is stuck over his webcam.<br>(2) A hand peels it off (cheese strings). Otis, panting, leans on one hand to look casual. His elbow slips.<br>(3) "Zoe appears": split screen. Zoe, at a tidy desk with plants and string lights, leans in until her face fills her panel, squints, then lights up (wow) and claps twice. LINE.<br>(4) Otis melts (love, then proud) and touches his hair. The barber cape is still round his neck. | Full-screen call from her side. Then vertical split (Zoe top, Otis bottom) with a small push-in on each panel. | Video-call screen. Zoe's desk (plants, string lights) is the one new simple location of the episode. | ZOE [delighted]: "Whoa! Nice haircut!" | notif (connect), splat reversed (the peel), sparkle, ZOE'S MOTIF comes in warm. | Match cut: the laptop lid swings up toward the lens, and the slice stuck to it becomes the red blur over the webcam. |
| `butter` | Otis is so happy, he smiles. [cringing] In butter yellow. | BUTTER | (1) "so happy": he forgets the lesson of the mirror. The grin opens.<br>(2) "smiles": full yellow. The twinkle goes splat. His panel swells to fill the screen.<br>(3) "butter yellow": back to the split. Zoe's eyebrows jump; she leans back two inches, then covers it with a polite tight smile and a flick of the eyes (awkward).<br>(4) Otis sees it, claps both hands over his mouth (shock) and pulls the cape up over his nose. Behind him Biscuit puts a paw over his eyes. | Push to ECU on the smile (his panel takes over). Snap back to the split for her reaction. | Video-call screen. | - | twinkle that turns into splat, scratch, the music wobbles. | No cut. We stay inside the call; the panels resize. |
| `tower` | Behind him, forty-two pizza boxes pick this exact moment. | FORTY-TWO, MOMENT | (1) "Behind him": over his shoulder the tower leans a little further on every word.<br>(2) Zoe's eyes slide past him. She points at her screen, mouth opening. Otis, hands still over his mouth, shakes his head: no, no, all fine.<br>(3) "this exact moment": it goes. A shadow crosses his face. He looks up (fear).<br>(4) The boxes bury him. His panel tumbles ninety degrees and cuts to black as a box lands on the lens. Zoe's panel: both hands on her cheeks (shock). | Split screen. His panel shakes, rotates and goes black. Hers stays rock steady. | Video-call screen. | - | wobble (rising), creak*, thud x3 + crunch. Then silence. | No cut. The black panel is the cliff. |
| `coffee` | Then Zoe says the scariest words he has ever heard. | SCARIEST | (1) Half a second of black and silence. Then a hand pushes the box off the lens: Otis's face, sideways on the floor, a pizza box on his head like a hat.<br>(2) Zoe is laughing with her whole body: head back, one snort, wiping an eye. LINE 1 (before the narration).<br>(3) "scariest words": she leans in again, direct, grinning. Otis's relief (relief) lasts one second.<br>(4) LINE 2 (after the narration). His eye twitches; the box slides off his head (shock). She waves; a sticker lands on the chat: "NOON!". The call ends. | His panel sideways (the laptop is on its side). Zoe full screen in CU for her lines. Snap zoom on Otis at "in person". | Video-call screen. | ZOE [laughing]: "Okay. Not at your place."<br>ZOE [bright]: "Coffee tomorrow? In person!" | Muffled laugh, music back in, suspense under "scariest", notif (sticker). | No cut until the call ends. |
| `close` | Noon tomorrow. She will see his teeth. And smell his hoodie. | TEETH, HOODIE | (1) "Noon tomorrow": the bathroom at dusk. Yesterday's crack has a sticking plaster on it. Zoe's note is tucked into the mirror frame. Otis paces, two steps each way, wringing the cape.<br>(2) "see his teeth": a documentary ruler draws itself between two silhouettes at a small table: "1 FOOT". He measures the gap with his hands and gulps. He bares his teeth at the mirror: a second crack (tink). He sticks on a second plaster and mouths "sorry".<br>(3) "smell his hoodie": he sniffs the stain; his eyes water; the toothbrush in the cup wilts. Biscuit, in the doorway at 5 steps (one closer than yesterday, thanks to the haircut), backs off to 6.<br>(4) Outside the window THE FLY, suitcase in hand, presses her face to the glass and stares at the hoodie with heart eyes. | OTS to the mirror. CU on the stain. Rack focus to the window. | Bathroom: mirror with crack one (plaster) and then crack two, Zoe's note in the frame, window. | - | tick, crack (small), sniff, buzz (muffled by glass), dusk ambience. | Graphic match: Zoe's "NOON!" sticker becomes the label on the ruler. |
| `choice` | He can only fix one before noon. | ONE | (1) The two cracks split the mirror into two halves: the left half reflects his teeth, the right half the stain.<br>(2) Otis looks from one half to the other, chewing the edge of the cape.<br>(3) Biscuit hops onto the sink between the two halves and looks from one to the other, tail ticking. Question on screen: "WHAT GETS FIXED BEFORE NOON?" | Face-on to the mirror, slow push. | Vote screen built from the cracked bathroom mirror. | - | riser, tick loop. | Flash (the series vote sting). |
| `optA` | TEETH: an emergency dentist. | TEETH | (1) Left half: a dentist's lamp snaps on, something whirs, one tooth gets a sparkle.<br>(2) Otis holds his jaw and gulps (fear). Consequence line: "Emergency dentist. Before noon." | Left half pushes to 70% of the frame. | Vote screen, left half of the mirror. | - | pop on "TEETH", twinkle. | Panel slide along the crack. |
| `optB` | Or HOODIE: he finally washes that thing. | HOODIE | (1) Right half: a washing machine door swings open like a mouth.<br>(2) Otis hugs the hoodie to his chest. The label "EST. 2021" glints.<br>(3) Biscuit holds up a clothespin. Consequence line: "First wash since 2021." | Right half pushes to 70%. | Vote screen, right half of the mirror. | - | pop on "HOODIE", wobble (machine door). | Panel slide along the crack. |
| `outro` | Comment one word. Every change is forever. Someone is watching that hoodie. | ONE, WATCHING | (1) "Comment one word": both words bounce. Otis between them, hands clasped at the viewer.<br>(2) "forever": a padlock stamps on the meter at 8%.<br>(3) "someone is watching": pan to the window: the fly rubs her front legs together. Otis shivers and turns: nothing there. Biscuit has seen her; he looks into the lens. | Vote layout. Slow pan to the window, CU on the fly through the glass. | Vote screen with the bathroom window in the corner. | - | Vote music loop, ding on "forever", buzz (muffled, scheming). | Hold on the vote card for the tail (2.4 s). |

**Full narration, in order** (for the voice session).

- `hook` (7): This barber just fetched a hedge trimmer.
- `voted` (12): Day two. You voted HAIR. So Otis goes outside. After forty-two days.
- `sal` (12): Big Sal has cut hair for thirty years. He has seen everything.
- `seen` (5): [deadpan] He has not seen this.
- `combs` (9): The first comb snaps. The second never comes back.
- `rosa` (8): So Sal unlocks the forbidden case. Big Rosa.
- `fly` (9): The fly moves out. She wants her deposit back.
- `loot` (13): Out comes a sock. Two fries. And the TV remote, lost since March.
- `reveal` (11): Sal spins the chair. [amazed] Otis has a forehead! Glow-up: eight percent.
- `run` (11): [urgent] His crush calls at six. In two minutes. Otis sprints home.
- `dig` (10): The laptop is ringing. Somewhere in there. [deadpan] Nobody voted ROOM.
- `call` (4): Six o'clock. Zoe appears.
- `butter` (9): Otis is so happy, he smiles. [cringing] In butter yellow.
- `tower` (9): Behind him, forty-two pizza boxes pick this exact moment.
- `coffee` (10): Then Zoe says the scariest words he has ever heard.
- `close` (11): Noon tomorrow. She will see his teeth. And smell his hoodie.
- `choice` (7): He can only fix one before noon.
- `optA` (4): TEETH: an emergency dentist.
- `optB` (7): Or HOODIE: he finally washes that thing.
- `outro` (12): Comment one word. Every change is forever. Someone is watching that hoodie.

# 8. Day 3: "The Smile"

**Logline.** You voted TEETH, so a dentist who is never rattled puts on a raincoat and power-washes Otis into a blinding smile. It wins Zoe over for about four seconds. Then the hoodie nobody voted for knocks out the table flower, an old tenant moves back in, and Chad arrives: huge, smug, Zoe's date to the wedding, and afraid of exactly one thing.

**HUD.** DAYS LEFT 28. Cold open is HUD-free. DAYS LEFT 28 and GLOW-UP 8% slide in with the day badge in `voted`. The meter jumps 8% to 19% in `white` on "nineteen". It flickers (number unchanged) in `lean` when Zoe sniffs. Padlock at 19% in `outro`.

**Vote.** New vote. Replaces GYM or HOODIE.

| | |
|---|---|
| Decision-screen question | Wash it, or weaponize it? |
| Option A (scene `optA`) | **HOODIE** : Fresh smell. Fly evicted. |
| Option B (scene `optB`) | **FLY** : Stink stays. Chad trembles. |

**Numbers (verified by script).** 20 scenes. Narration 178 words (179 if hyphenated numbers are counted as two words). Longest scene 16 words. 6 character lines. 6 delivery tags. Estimated runtime 85 s (model: 0.382 s per narrated word, measured on the current renders, plus the pauses listed in section 5.4).

**Why this hook, this twist, this decision.** Three candidates were drafted for each, from three angles (comedy and character; stakes and tension; retention).

- **Hook.** (a) Comedy: "This dentist just put on a raincoat." (b) Stakes: "This flower just fainted." (flash-forward to the cafe). (c) Retention: Mister Biscuit turning up a TV while a door shakes with screaming. CHOSEN (a). One second, no context needed, and it asks the right question (what did she see?). It also needs no rewind, so Day 3 runs in straight chronological order, unlike Day 2. (b) would spend the cafe's best gag early; (c) stays as the cutaway it always was.
- **Twist.** (a) Comedy: Chad, who lifts four hundred pounds, is terrified of the fly that has just moved into the hoodie. (b) Stakes: Chad is not only Zoe's date, he also announces he will do the lift in the wedding dance. (c) Retention: the smile is so bright it becomes a weapon at the cafe. CHOSEN (a), on top of the canon reveal (Chad is her date). It turns the oldest running gag of the series into the key to the newest problem, and it changes what the vote means: the thing that repels Zoe is also the only thing that stops Chad.
- **Decision.** (a) GYM or HOODIE (current): lopsided, because the audience has just watched the hoodie ruin the date and one day of gym changes nothing. (b) DANCE or HOODIE: better, but both options aim at the same rehearsal. (c) HOODIE or FLY: wash the hoodie (Zoe can come close, but the fly, Chad's only weakness, is evicted for good) or keep the stink and the tiny bodyguard. CHOSEN (c). Two single words, both tempting, two clearly different futures: clean and unarmed, or smelly and protected. Either way something is gone forever, which is the rule of the series. GYM is saved for a later vote, when the dance lift makes it matter.

**Retention map** (approximate times; something new opens, closes or interrupts at least every 8 to 12 seconds).

| at | scene | what keeps them watching |
|---|---|---|
| 0:00 | `hook` | Open loop 1: why does a dentist need a raincoat? |
| 0:03 | `voted` | The receipt: "You voted TEETH." |
| 0:08 | `yellow` | Callback: a mirror quits again. |
| 0:12 | `popcorn` | Tooth three is popcorn. "Interesting." |
| 0:16 | `washer` | Loop 1 closes: the power washer. Then the scream. |
| 0:22 | `tv` | Cutaway: the cat turns up the TV with the remote from March. |
| 0:26 | `white` | Reveal: white teeth, sunglasses, a mirror that survives. The meter moves. |
| 0:31 | `cafe` | New set, new tension: the same old hoodie walks into the cafe (open loop 2: when will she notice?). |
| 0:38 | `works` | Reward: "Wow. Your smile!" |
| 0:42 | `lean` | She leans in. She sniffs. |
| 0:45 | `faint` | HOODIE bites: the flower faints. "Do you smell... pizza?" |
| 0:49 | `fly` | The fly moves back in. |
| 0:53 | `shadow` | A shadow. Then Chad: her date to the wedding. |
| 1:00 | `squeal` | Twist: Chad cannot handle one fly. |
| 1:06 | `choice` | The vote: wash it, or weaponize it? |
| 1:17 | `outro` | Tease: rehearsal tomorrow, and Chad is coming. |

**Character lines** (lip-synced, in the gaps of the narration; the narrator never speaks for a character).

| scene | who | delivery | line | words |
|---|---|---|---|---|
| `popcorn` | PEARL | flat | "Interesting." | 1 |
| `washer` | OTIS | muffled squeak | "Is that... legal?" | 3 |
| `works` | ZOE | impressed | "Wow. Your smile!" | 3 |
| `faint` | ZOE | suspicious | "Do you smell... pizza?" | 4 |
| `chad` | CHAD | smug | "Sup, little man." | 3 |
| `squeal` | CHAD | shrieking | "Bug! Bug! BUG!" | 3 |

**Scene table.** In the acting column, words in double quotes are the narration words the beat lands on; names in parentheses are expressions from the rig (`EXPR` in engine/rig.js); LINE marks where the character line plays. In the sound column, plain names are existing files in audio/sfx; names with an asterisk are new and listed in section 9.

| id | say | hi | acting | camera | set | line | sound | transition |
|---|---|---|---|---|---|---|---|---|
| `hook` | This dentist just put on a raincoat. | RAINCOAT | (1) Frame 1, ECU: two goggle lenses, and in each one the reflection of a wide, nervous, butter-yellow grin. The twinkle on it goes splat. A pen clicks.<br>(2) "dentist": fast pull back: DOCTOR PEARL, face neutral, eyes fixed on the teeth of OTIS in the chair (Sal's barber cape round his neck as a bib). Without looking away she lifts a yellow raincoat off a hook labelled "EMERGENCIES" and shrugs it on.<br>(3) "raincoat": she zips it to her chin and flips up the hood. Her face never changes. One hair springs out of her perfect bun.<br>(4) Otis's smile collapses (worry). His eyes follow the zip all the way up. He raises one finger to ask a question; she clicks her pen: no questions. | ECU on the goggles, fast pull back to an eye-level MS two-shot. CU travelling up with the zip to her deadpan face. Reverse CU on Otis. | Dentist surgery: chair, lamp, instrument tray, raincoat hook, aquarium, wall clock at 10:02. | - | No music. twinkle that turns into splat, click* (pen), zip, snap (hood), aquarium bubbles, click* (pen). | None. Cold open. |
| `voted` | Day three. You voted TEETH. Doctor Pearl has fixed smiles for twenty years. | TEETH, TWENTY | (1) "Day three": badge: "DAY 3: YOU VOTED TEETH". HUD slides in. On the back of Otis's hand, in pen: "ZOE. NOON."<br>(2) "voted TEETH": Pearl presses a pedal: the chair drops flat and Otis's legs go up. She swings the lamp over him; he squints.<br>(3) "twenty years": pan along the wall: diplomas hung with a spirit level, a poster of a kitten that says "FLOSS", a shelf of labelled jars. Pearl taps each tool on her tray into a perfect parallel line.<br>(4) Otis grips the armrests, toes curled, and looks at the clock (worry). Pearl nods once: there is time. | High wide of the surgery (establishing). Pan across the wall. MS on Pearl's hands and tray. | Dentist surgery, wide: diplomas, kitten poster, jar shelf. | - | tick, slidedown (chair), ting* x3 (tools). Light clockwork pizzicato starts. | Cut on the hood snapping up. |
| `yellow` | Tooth one: yellow. Tooth two: also yellow. Her tiny mirror quits. | YELLOW, QUITS | (1) "Tooth one": inside the mouth. Her probe taps the first tooth (ting). Label: "1". Yellow.<br>(2) "Tooth two": tap. Label: "2". Yellow. The tongue flinches away from the probe.<br>(3) "tiny mirror": her dental mirror comes in, fogs over, catches the teeth...<br>(4) "quits": ...and cracks clean off its handle. Outside: Pearl looks at the bare handle (neutral) and makes a note. Second hair out of the bun. Otis, mouth held open, says sorry with his eyebrows (awkward): he has seen this before. | ECU point of view inside the mouth. Cut out to MCU of Pearl holding the handle. CU on Otis's eyes. | Mouth close-up, then surgery. | - | pop on "one", pop on "two", crack + tinkle* on "quits". | Push-in: the lamp flares white and we come out inside his mouth. |
| `popcorn` | Tooth three is popcorn. From last summer. | POPCORN, SUMMER | (1) "Tooth three": tap. It squeaks. It is fluffy. Label: "3?".<br>(2) "popcorn": tweezers lift it out and hold it up to the light.<br>(3) "last summer": thought bubble over Otis: himself on the sofa with a bucket of popcorn, the fishing channel on TV. He smiles fondly round the retractor (proud).<br>(4) Pearl drops it into a specimen jar, labels it "SUMMER" and shelves it. LINE. One eyebrow rises one millimeter. Third hair out of the bun. | ECU inside the mouth. Eye-level CU on tweezers and jar. MCU on Pearl. | Mouth close-up, then the jar shelf. | PEARL [flat]: "Interesting." | scratch on "popcorn", squeak, pop, clink* (jar). | Straight cut on the squeak. |
| `washer` | So she fetches the power washer. | POWER, WASHER | (1) "fetches": Pearl walks out of frame. Otis cranes his neck after her. Squeaky wheels approach.<br>(2) "power washer": she comes back pulling a hose reel and raises a power-washer gun marked "MAX". The fish in the aquarium hides behind its castle.<br>(3) Otis tries to climb backward out of the chair (fear). LINE. Pearl flips her visor down. That is her answer. | Low-angle hero shot of Pearl and the gun from Otis's point of view. Quick dolly-zoom on Otis. | Dentist surgery. | OTIS [muffled squeak]: "Is that... legal?" | steps, squeak (wheels), trimmer (short: the pump starting), suspense, snap (visor). | Time compression inside one shot: she exits left and re-enters left with the washer. |
| `scream` | [amused] Otis screams. | SCREAMS | (1) The jet hits. His cheeks balloon and flap, his whole body rattles, his legs pedal, his hands flutter.<br>(2) "screams": yellow flakes fly off like old paint and spatter the raincoat.<br>(3) Pearl stands braced with one hand on her hip, as calm as someone watering a plant. A small rainbow forms in the mist. | Profile WS in near-silhouette with heavy shake. ECU on the flapping cheeks. Back to the wide. | Dentist surgery, filling with mist. | - | spray (loud, continuous), scream (long, gargled). | Smash cut on the trigger pull. |
| `tv` | Next door, Mister Biscuit turns up the TV. | BISCUIT, TV | (1) "Next door": the waiting room. The scream and the spray carry on through the wall. The window in the door flashes. A puddle creeps out underneath.<br>(2) "Mister Biscuit": he sits on a chair like any other patient, the remote from March under one paw (a few orange hair clippings still stuck to it).<br>(3) "turns up the TV": first press: the waiting-room TV switches to the fishing channel. Second press, held down: the volume bar climbs to full. The scream climbs with it.<br>(4) A poster that says "SMILE!" drops off the wall. Biscuit glances at the lens (judge), then back at his fish. | Flat symmetrical WS of the waiting room. Slow push to Biscuit. Insert on the TV volume bar. | Waiting room: row of chairs, magazines, TV, water cooler, door to the surgery. | - | scream + spray (muffled, low-passed), pop per press, fishing-show jingle*, thud (poster), meow. | Whip pan through the wall: the scream continues, muffled. Same moment, next room. |
| `white` | One hour later: a smile so white, Doctor Pearl needs sunglasses. Glow-up: nineteen percent! | WHITE, NINETEEN | (1) "One hour later": clock wipe, 10:10 to 11:10. The surgery drips. Pearl's bun has become a dandelion. Her face is unchanged.<br>(2) "a smile so white": she holds a hand mirror out at arm's length, looking away. Otis, soaked, opens his mouth: white light pours out.<br>(3) "sunglasses": Pearl puts sunglasses on over her goggles. The hand mirror does not crack: it throws the beam round the room and lights up the kitten poster.<br>(4) "nineteen percent": the meter jumps from 8 to 19%. Otis sees himself (dazzled, then cry, happy tears) and hugs Pearl. She pats his head twice. Exactly twice. He runs out without the barber cape, which stays dripping on the chair. In the doorway Biscuit covers his eyes with both paws. | CU on his closed mouth, then overexposure as it opens. Reverse on Pearl. HUD. End on a three-shot with Biscuit in the doorway. | Dentist surgery, soaked. From here on Otis has white teeth forever. | - | tick, choir on "smile", twinkle (clean: no splat this time), pop (sunglasses), levelup on "nineteen". | Clock wipe: the story says an hour has passed. |
| `cafe` | Noon. Coffee with his crush, Zoe. Otis arrives a new man. [deadpan] In the same old hoodie. | NOON, HOODIE | (1) "Noon": the cafe terrace. Otis struts in: chest out, a bounce in every step, the opposite of yesterday's giraffe. He checks the back of his hand ("ZOE. NOON.") against the cafe clock and nods.<br>(2) "new man": he flashes the smile at a sparrow on the railing: ting. The sparrow shields its eyes with a wing.<br>(3) "same old hoodie": the camera drops to the stain and its label, "EST. 2021". The hoodie is still damp from the power wash and steams gently in the sun: wavy stink lines, stronger than ever. The potted plant by the door leans away.<br>(4) Biscuit takes a chair at the next table. Label: "SAFE DISTANCE: 3 STEPS", his closest yet. Behind Otis, a dotted trail in the air: THE FLY, with suitcase, following the scent. | WS establishing (awning, steam, street behind). Track with the strut. Tilt down to CU on the stain. Rack to the fly's trail. | Cafe terrace at midday: round table, two red chairs, a vase with one daisy, awning, railing with sparrow, a clock over the door. | - | cafe, birds, twinkle (smile), sad (one tuba note) on "hoodie", buzz (far away). | Flash: the white of his smile at the dentist's door flares and resolves into the midday sun. |
| `works` | Zoe sits down. Otis smiles. It works. | WORKS | (1) "Zoe sits down": ZOE arrives with a tote bag and a notebook and waves with her whole arm. Otis stands up too fast and his chair wobbles (awkward). She looks up above his head, checking the sky for falling pizza boxes, and grins. He laughs without a sound.<br>(2) "Otis smiles": flash. She shields her eyes, laughs, then leans in to look (wow), pointing at his teeth. LINE.<br>(3) "It works": Otis blushes to the ears and his toes lift off the ground (happy). Zoe opens her notebook on the table: "OUR DANCE. REHEARSAL TOMORROW!", stick figures (step, spin, dip) and, in the margin, "Rob says you lead!". | Profile two-shot MS across the table. CU on Zoe lit by the glow. CU on Otis. | Cafe terrace, the table. | ZOE [impressed]: "Wow. Your smile!" | sparkle, squeak (chair), heart, ZOE'S MOTIF, full and warm. | Cut on Zoe's wave: her hand enters the frame. |
| `lean` | Zoe leans in. [uneasy] And sniffs. | SNIFFS | (1) "leans in": she pulls her chair round and leans right across the notebook to show him the first step.<br>(2) The ruler from yesterday reappears between them and shrinks to "1 FOOT".<br>(3) Otis leans back by the same amount, eyes darting to his stain (worry), and fans the air with the menu as if it were nothing.<br>(4) "sniffs": her nose twitches once. Twice. Her smile stalls (confused). The GLOW-UP meter flickers. | Slow push-in to a tight two-shot over the notebook. ECU on Zoe's nose. | Cafe terrace, the table. | - | The music thins to one held note. sniff x2. suspense (low). | Continuous. No cut: the push-in is the tension. |
| `faint` | The table flower faints. [deadpan] Nobody voted HOODIE. | FAINTS, HOODIE | (1) "flower": the daisy in the vase turns its head toward the hoodie and coughs out one petal...<br>(2) "faints": ...puts a leaf to its brow and collapses over the rim.<br>(3) Zoe looks at the flower, then at Otis, one eyebrow up. LINE.<br>(4) "Nobody voted HOODIE": Otis (shut, sweating) sniffs the air like a detective, then points at the flower: it did it. He pulls his hood strings until only his nose shows (THE TURTLE). At the next table Biscuit puts a paw over his nose and drags his chair back. Label: "6 STEPS". | ECU on the flower. Two-shot. Low cutaway on Biscuit. | Cafe terrace, the table and the next table. | ZOE [suspicious]: "Do you smell... pizza?" | slidedown (flower), sniff, squeak (chair dragged), sad. | Cut in to the flower: the smallest witness gets the close-up. |
| `fly` | And an old tenant moves back in. | TENANT | (1) "old tenant": the dotted trail arrives. The fly lands on the rim of his hood, puts down her suitcase and plants a tiny flag: "HOME".<br>(2) "moves back in": she flips a rent coin. It rolls down his chest and spins on the table in front of Zoe.<br>(3) Otis slaps a hand over it and beams (white flash). Zoe narrows her eyes with half a smile (suspicious).<br>(4) The fly disappears into the hood. Zoe has not seen where she went. Biscuit has. | Macro ECU on the hood. Tilt down with the coin. CU on hands and table. | Cafe terrace; macro on the hood. | - | buzz (happy, two-note fanfare), pop (flag), plink*, ding. | Push-in to macro along the dotted trail. |
| `shadow` | [ominous] Then... a shadow. | SHADOW | (1) A huge shadow slides across the table, the cups, the notebook. The sparrow leaves.<br>(2) "shadow": Otis's coffee ripples with each footstep. He looks up. And up. And up (three head tilts).<br>(3) Zoe's face says "oh, right" (awkward). She half-closes the notebook. | High angle on the table as the shadow swallows it. Then extreme low angle from the table up at a silhouette against the sun. | Cafe terrace. | - | The music cuts. stomp x2, suspense, cup (rattle). | Continuous. The shadow itself wipes the warm light off the scene. |
| `chad` | This is Chad. Zoe's trainer. And her date to the wedding. | CHAD, DATE | (1) "This is Chad": CHAD steps into the light: red tank top, flat-top, a smirk. His chest muscles bounce: left, right. He kisses his own bicep.<br>(2) LINE. He takes Otis's hand: the shake crunches and lifts Otis clean off his chair, feet dangling.<br>(3, trim first) "Zoe's trainer": finger guns at Zoe. She gives a small apologetic wince and half a shrug.<br>(4) "date to the wedding": the sparkle on Otis's front tooth drops off and tinkles on the table (sad). At his far table, Biscuit's ears go flat. | Low-angle hero CU on Chad. Wide for the size contrast (Chad standing, Otis dangling). CU on Otis at "date". | Cafe terrace. | CHAD [smug]: "Sup, little man." | boom on "Chad", squeak x2 (chest bounce), crunch (handshake), scratch on "date", tinkle*. | Cut on his step into the light. |
| `squeal` | Chad lifts four hundred pounds. [deadpan] Chad cannot handle one fly. | ONE, FLY | (1) "four hundred pounds": Chad curls the dangling Otis like a dumbbell, once, without looking at him (smug).<br>(2) The fly climbs out of the back of the hood, behind Otis's neck (Zoe, looking up at Chad, does not see where she comes from), rolls up invisible sleeves and lands on Chad's nose. His eyes cross.<br>(3) "one fly": smug melts into terror (fear). LINE, in a soprano. He drops Otis back into his chair, slaps at the air, jumps onto his own chair and hugs his knees. The chair legs bow.<br>(4) The fly does a victory loop and slips back into the hood from behind. Zoe snorts behind her hand. She and Otis share a look, the first one that is just theirs, and his sparkle pings back on. Biscuit slow-blinks at the lens. | ECU on Chad's nose and crossed eyes. Whip out to WS for the jump. CU two-shot on the shared look. | Cafe terrace. | CHAD [shrieking]: "Bug! Bug! BUG!" | buzz, scream (pitched up, short) under the line, wobble (chair), ding on the shared look. | Continuous. |
| `choice` | One hoodie. One terrible smell. And Chad's only weakness. | SMELL, WEAKNESS | (1) Freeze frame. Push in on the hoodie. A cutaway opens like a doll's house: stink lines on the left, the fly in a tiny armchair on the right.<br>(2) Everything is frozen except Otis's eyes, which travel from Zoe (leaning away, fanning herself with the notebook) to Chad (still up on his chair), and Biscuit's tail, which ticks.<br>(3) Question on screen: "WASH IT, OR WEAPONIZE IT?" | Freeze, push, then split. | Vote screen built from the frozen cafe frame. | - | riser, tick loop. | Flash (the series vote sting). |
| `optA` | HOODIE: he washes it. Zoe breathes. The fly moves out. | HOODIE | (1) Left: a washing machine, suds, and the hoodie comes out sparkling.<br>(2) Zoe leans in, breathes, smiles. The daisy stands back up.<br>(3) The fly waits at the roadside with her suitcase, thumb out. Behind them Chad climbs down off his chair and his smirk comes back. Consequence line: "Fresh smell. Fly evicted." | Left panel pushes to 70% of the frame. | Vote screen, left panel. | - | pop on "HOODIE", sparkle, sad (two notes) for the fly. | Panel slide. |
| `optB` | Or FLY: he keeps the stink, and his tiny bodyguard. | FLY | (1) Right: the fly on Otis's shoulder in tiny sunglasses and an earpiece, arms folded.<br>(2) Chad hides behind a menu, trembling.<br>(3) Zoe sits at the far end of a very long table with a clothespin on her nose. The daisy stays down. Consequence line: "Stink stays. Chad trembles." | Right panel pushes to 70%. | Vote screen, right panel. | - | pop on "FLY", buzz (two-note fanfare), wobble (menu). | Panel slide. |
| `outro` | Comment one word. Every change is forever. Dance rehearsal is tomorrow. And Chad is coming. | ONE, CHAD | (1) "Comment one word": both words bounce. Otis between them, hood strings in his fists.<br>(2) "forever": a padlock stamps on the meter at 19%.<br>(3) "Dance rehearsal is tomorrow": Zoe taps the heading in her notebook.<br>(4) "Chad is coming": Chad, back on the ground, strikes a flex to recover his dignity. His chair collapses behind him. The fly salutes from the hood. | Vote layout. Push on the notebook, then on Chad's flex. | Vote screen with the cafe behind. | - | Vote music loop, ding on "forever", stomp + crunch (the chair). | Hold on the vote card for the tail (2.4 s). |

**Full narration, in order** (for the voice session).

- `hook` (7): This dentist just put on a raincoat.
- `voted` (13): Day three. You voted TEETH. Doctor Pearl has fixed smiles for twenty years.
- `yellow` (11): Tooth one: yellow. Tooth two: also yellow. Her tiny mirror quits.
- `popcorn` (7): Tooth three is popcorn. From last summer.
- `washer` (6): So she fetches the power washer.
- `scream` (2): [amused] Otis screams.
- `tv` (8): Next door, Mister Biscuit turns up the TV.
- `white` (14): One hour later: a smile so white, Doctor Pearl needs sunglasses. Glow-up: nineteen percent!
- `cafe` (16): Noon. Coffee with his crush, Zoe. Otis arrives a new man. [deadpan] In the same old hoodie.
- `works` (7): Zoe sits down. Otis smiles. It works.
- `lean` (5): Zoe leans in. [uneasy] And sniffs.
- `faint` (7): The table flower faints. [deadpan] Nobody voted HOODIE.
- `fly` (7): And an old tenant moves back in.
- `shadow` (3): [ominous] Then... a shadow.
- `chad` (11): This is Chad. Zoe's trainer. And her date to the wedding.
- `squeal` (10): Chad lifts four hundred pounds. [deadpan] Chad cannot handle one fly.
- `choice` (9): One hoodie. One terrible smell. And Chad's only weakness.
- `optA` (10): HOODIE: he washes it. Zoe breathes. The fly moves out.
- `optB` (10): Or FLY: he keeps the stink, and his tiny bodyguard.
- `outro` (15): Comment one word. Every change is forever. Dance rehearsal is tomorrow. And Chad is coming.

# 9. Production appendix

## 9.1 Sound

Existing cues in audio/sfx are used by their file names in the scene tables. New cues (marked with an asterisk in the tables):

| new cue | what it is | used in |
|---|---|---|
| clang | colander landing on a head | D1 `hook` |
| plink | a small coin bouncing | D1 `fly`, D2 `fly`, D3 `fly` |
| tinkle | a shard or a sparkle falling on something hard | D1 `crack`, D3 `yellow`, D3 `chad` |
| bloop | text deleted on a phone | D1 `excuse` |
| bwomp | a meter powering on at zero | D1 `mission` |
| purr | Biscuit, satisfied | D1 `paw` |
| cordpull | starter cord of a small engine | D2 `hook`, D2 `rosa` |
| burp | the hair, after swallowing a comb | D2 `combs` |
| mwah | chef's kiss | D2 `reveal` |
| creak | a tall stack starting to go | D2 `tower` |
| click | a pen | D3 `hook` |
| ting | metal tool set down precisely | D3 `voted` |
| clink | popcorn dropped into a glass jar | D3 `popcorn` |
| fishing-show jingle | five cheerful notes from a TV | D3 `tv` |

Music and ambience cues to prepare: Zoe's music-box motif (three versions: bare, warm, full), sneaky pizzicato bass (D1), opera from a small radio (D2), light clockwork pizzicato (D3 surgery), a ringtone loop (D2), aquarium bubbles (D3), dusk ambience (D2), one tuba note. Main theme and vote loop are the existing files.

Character lines. Existing recordings that can be reused as they are: Sal "Mamma mia" (re-record with the exclamation if time allows), Zoe "Whoa! Nice haircut!", Zoe "Coffee tomorrow? In person!", Zoe "Wow. Your smile!", Zoe "Do you smell... pizza?", Chad "Sup, little man." New recordings: Otis (new voice: light, cracks upward) "Here, kitty...", "Me?!", "Sorry.", "BISCUIT!", "My remote!", "Is that... legal?"; Zoe "Okay. Not at your place." (laughing); Pearl "Interesting." (flat); Chad "Bug! Bug! BUG!" (same voice, pitched up through the three words). The old Pearl line "Oh... no." is retired: she is never rattled.

## 9.2 New drawings

| episode | props and set dressing |
|---|---|
| Day 1 | envelope with Rob's marker scrawl; invitation with a second flap ("BEST MAN: OTIS (YES, YOU)") and Zoe's note and doodle on the back; colander; spatula; barbecue tongs; numbered pizza boxes (41); tally wall; cobweb and spider hammock on the door handle; the fly's door, mat, mailbox and coin; cactus; framed college group photo (Zoe in the middle, Otis behind a plant); wall calendar; sticky note on the TV; fish on the TV; phone chat with quick-reply chips; laptop with webcam preview frame |
| Day 2 | "ONE HOUR EARLIER" and "NOW" stamps; Sal's photo wall, radio, pine air freshener (normal and curled), espresso cup, pocket flashlight, instant camera, wall clock; violin case and "BIG ROSA" lettering; the fly's suitcase and lease; sock, two fries, remote; PARTICIPANT trophy; pepperoni slice with cheese strings; Zoe's desk for the call panel (plants, string lights); "NOON!" sticker; sticking plasters on the mirror; "1 FOOT" ruler label; wilting toothbrush; bathroom window with the fly outside |
| Day 3 | yellow raincoat on a hook marked EMERGENCIES; goggles, visor, sunglasses; Pearl's bun in five states; diplomas, kitten "FLOSS" poster, jar shelf, specimen jar "SUMMER"; dental mirror (whole, broken); hose reel and power-washer gun marked MAX (the gun exists); hand mirror with a beam; "SMILE!" poster; TV volume bar; sparrow; Zoe's tote bag and dance notebook; daisy (upright, coughing, fainted); the fly's "HOME" flag; bent cafe chair; hoodie cutaway for the vote screen; long table and clothespins for `optB` |

## 9.3 Rig additions

- Otis: plank faint; army crawl; giraffe walk, sprint with cape, strut; sliding down a wall; THE TURTLE (hood closed to the nose); cheeks ballooning in the water jet; dangling from a handshake; mop states (quivering, frizzed, drooping, opening like a flower); tooth sparkle that can fall off and return.
- Zoe: the lean-in (torso forward over a table or toward a camera); whole-body laugh with a snort; the quarter-second flinch followed by the polite cover; one raised eyebrow; nose twitch.
- Biscuit: slow-motion paw from above; one-inch head tilt; paw over nose; sitting upright on a chair with a remote; ears flat.
- The fly: suitcase, lease, coin, sunglasses and earpiece (vote screen), salute, sleeves, heart eyes; dotted trail.
- Sal: mustache in four states (neutral, drooping, straight out, curled); conducting; chef's kiss; matador cape sweep; arm into the hair up to the elbow.
- Pearl: raincoat with hood; bun states; pen click; two pats.
- Chad: chest bounce (left, right); bicep kiss; curling a person; crossed eyes; knees hugged on a chair.
- Expression pieces to add: crossed eyes, one eye open (peeking), eyes tracking an object, single eyelid twitch, heart eyes for the fly, blush that spreads to the ears.

## 9.4 If time is short, protect these

Day 1: the envelope cold open, the faint on "best man", "Sorry.", the paw, the webcam preview. Day 2: the hook and its return in `rosa`, the coin handed back, the forehead with the remembered mirror, the tower falling during the call, "Not at your place." Day 3: the raincoat zip, the bun, the cat with the remote, the fainting daisy, Chad on the chair and the shared look.

# 10. Verification of the format rules

Checked by script (word counts ignore the square-bracket tags; the second row counts hyphenated numbers such as "forty-one" as two words, to be safe either way).

| check | Day 1 | Day 2 | Day 3 | rule |
|---|---|---|---|---|
| scenes | 19 | 20 | 20 | 14 to 20 |
| narration words | 181 | 180 | 178 | 150 to 185 |
| narration words, hyphenated numbers split | 182 | 183 | 179 | still 185 or fewer |
| longest scene (words) | 16 | 13 | 16 | 20 or fewer |
| first sentence (words) | This man is hiding from an envelope. (7) | This barber just fetched a hedge trimmer. (7) | This dentist just put on a raincoat. (7) | 8 or fewer |
| character lines | 4 | 5 | 6 | 6 or fewer, each 6 words or fewer |
| delivery tags | 6 | 5 | 6 | sparing, one per sentence at most |
| estimated runtime (s) | 80.1 | 85.4 | 85.3 | 65 to 88 |


Also checked by script: scene ids are lowercase letters and each episode ends with `choice`, `optA`, `optB`, `outro`; no digits in the narration; at most one tag per sentence, always at the start; every highlight word occurs in its scene's narration; the first sentence of each episode has eight words or fewer; `optA` starts with "WORD:" and `optB` with "Or WORD:"; `outro` starts with "Comment one word."; Days 2 and 3 say "You voted X." within the first three scenes and "Nobody voted Y." later; decision questions have six words or fewer and consequence lines five or fewer.

# 11. What the Day 3 vote sets up

Whatever wins, tomorrow is the first dance rehearsal, Chad is there, and Zoe believes Otis can lead (Rob's lie comes due).

- If HOODIE wins. The first wash since 2021 (one new simple location: a laundromat). The stain fights back, the machine needs a rest, the hoodie comes out clean and the label EST. 2021 is gone. The meter rises. Biscuit's safe distance drops to its lowest yet and Zoe can stand close. But the fly is evicted with her suitcase and holds a grudge, and at the rehearsal nothing stands between Otis and Chad. The narrator's bill: "Nobody voted FLY."
- If FLY wins. Otis and the fly sign a tiny lease. She gets sunglasses. At the rehearsal Chad will not come within ten steps of Otis. Neither will Zoe: they rehearse the first dance at the length of a broom, and the safe distance stays at 6. The narrator's bill, for the third time: "Nobody voted HOODIE."
- Threads waiting in both cases: Otis's first word to Zoe; Sal's cape and bill; the bathroom mirror; the room; GYM, which becomes a real option once the dance needs a lift.

# 12. What changed against the current scripts

Day 1
- New cold open. The episode no longer starts with a fly gag followed by "This is Otis": it starts inside the story, with Otis hiding from the envelope. The fly, the stain and the cat are met on the way to the envelope, each with an action.
- Biscuit acts. He pushes the envelope to Otis and, in the new twist, sends "Sounds great!" while Otis is typing an excuse. In the current script Zoe's text simply arrives and the episode states the dilemma.
- Zoe is the maid of honor, which explains her note, her text and the dance. Rob is a presence (his shoes, his handwriting, his lie about the dancing).
- New sight gags tied to character: the colander helmet, the tongs, the college photo with Otis behind a plant, "Sorry." to the mirror.
- The dilemma is shown as one picture, the webcam preview, which then splits into the vote. The leaning tower, the coin and the sticky note about the remote are planted for Day 2 and Day 3.
- Otis has a voice (four short lines). 19 scenes instead of 17, 181 words instead of 185, and every scene has an action on a named word.

Day 2
- Same hook picture, now with a named trimmer in a violin case, and a stamped "ONE HOUR EARLIER" / "NOW" so the time jump is clear. The separate "we need to go back one hour" scene is gone.
- Characters remember: the fly is repaid with yesterday's coin; Otis shuts his mouth in front of Sal's mirror; the bathroom mirror from Day 1 is back with a sticking plaster.
- The lost vote bites twice. In the current script ROOM has no consequence at all. Now the laptop is lost inside the tower of boxes, pulling it out loosens the tower, and the tower falls on him in the middle of the call.
- New twist: the screen goes black, and Zoe is still there, laughing. "Not at your place" makes the unvoted room the reason for the coffee in person.
- The vote screen is the twice-cracked mirror. The last image (the fly at the window, watching the hoodie) sets up Day 3.
- 20 scenes instead of 22, 180 words instead of 197. Every pause now carries a character line or a physical reaction; none is a held picture.

Day 3
- New hook: Pearl calmly zips up a raincoat. "She has never called for backup" and her horrified "Oh... no" are gone, because she is never rattled; her bun shows it instead.
- The episode runs in straight chronological order (no rewind), to differ from Day 2.
- Callbacks: a second mirror quits and, after the wash, a mirror survives for the first time; Biscuit uses the remote found in the hair; the barber cape is the dentist's bib; Zoe checks the sky for pizza boxes.
- The lost vote bites harder: the flower faints, Zoe asks about pizza, and the fly moves into the hood. "Otis blames the waiter" (an extra character) becomes "Otis blames the flower".
- New twist after the canon reveal: Chad, who curls Otis like a dumbbell, is terrified of the fly.
- New vote. GYM or HOODIE becomes HOODIE or FLY: wash it and lose the only thing Chad fears, or keep the stink and the bodyguard. The tease is tomorrow's rehearsal, with Chad.
- 20 scenes instead of 22, 178 words instead of 182, six character lines (Otis and Pearl speak; Pearl's old line is replaced).

# 13. Script-doctor pass (continuity and format repairs)

Faults found in the previous draft and how they were repaired. All counts in sections 5.4 and 10 were recomputed by script after these edits.

- Day 2 chronology: the fly appeared in the 17:30 hook frame although she had already left the shop at 17:28. `rosa` now comes before `fly`: the trimmer starts, she slams her door (hook frame), then she moves out because of it. Her mailbox lands in Sal's breast pocket (his hands hold Big Rosa).
- Day 2 cape: Sal "whipped the cape aside" in `reveal`, yet Otis ran home wearing it. Sal now sweeps a towel; the cape stays on.
- Day 2 laptop: Day 1 ended with the laptop open on the desk; Day 2 found it in a pizza box with no reason. It is now filed inside the tower (sticky note: "LAPTOP: PUT SOMEWHERE SAFE"), and pulling it out is what loosens the tower that falls during the call. The lost ROOM vote is now one causal chain.
- Day 2 remote: the hand-over to Biscuit was in the ledger but in no scene. It now happens on screen in `dig`.
- Stand-alone viewing: Days 2 and 3 never said who Zoe is. `run` (Day 2) and `cafe` (Day 3) now carry "his crush" in the narration, and the DAYS LEFT counter has the caption UNTIL THE WEDDING.
- Speakability: "Five fifty-eight" (ambiguous as a number) became "In two minutes"; "One foot from his teeth" (foot the body part) became "She will see his teeth. And smell his hoodie."; "their wedding dance" (sounded like Otis and Zoe's wedding) became "the wedding dance"; "Rehearsal" became "Dance rehearsal".
- Day 2 decision question now mirrors Day 1: "What gets fixed before noon?"
- Day 3 hook: frame 1 is now the yellow grin reflected in Pearl's goggles, so the problem and the raincoat read in the first second.
- Day 3 hoodie: Otis was power-washed in it. It is now explicitly damp and steaming at noon: the TEETH vote makes the unvoted HOODIE worse.
- Day 1: the calendar was on an old month in `zoe` and circled in `mission` without being turned; Otis gets a fourth lip-synced line ("Here, kitty...").
- Brand names removed from prop lists (instant camera, sticking plaster). Sal's sign of the cross replaced by neutral gestures.
- Frozen beats repaired: Day 2 `choice` (Biscuit on the sink), Day 3 `choice` (eyes and tail move inside the freeze).
- New rule in 2.5: which beat to drop when a dense scene does not fit its time.



## STANDING RULE FROM THE CLIENT (Dec 13)
From Day 4 onward, EVERY episode opens with the narrator saying exactly "This is Otis." as its first words (over an arresting first image; the hook must still land in the first 1-3 seconds).
