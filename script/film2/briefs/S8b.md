# S8b — “The One It Can't Translate”, beats 8.5 – 8.8 + the outro card  (learn five of his words; the door; the eyebrow muscle; listen)
Tone: the warm landing. Real life, real facts: **the pill “real today” is on from 8.5a to 8.7d. There are NO translated bubbles in this file** (8.5 uses hand-written flashcards, 8.6 has no UI at all). Long, simple shots; let the animals act.
Your first shot starts at `bs('8.5') - 0.3`; your last shot ends at `TL.total` (import `TL` from `timeline2.js`; the outro card runs from `TL.outro.start` to `TL.total`). Sets: `rooms.livingRoom` (morning, then evening), the street at dusk, the front door / hallway, `rooms.kitchen`, a campfire (`nature.campsite`), `sea.underwater`.


## 8.5  “And that is also the best news in this whole video. You don't have to wait for the app. Your dog already learned eighty-nine of your words. You could learn five of his. The slow wag. The yawn that isn't sleepy. The look that means "walk"... and the look that means "I ate something."”
- **8.5a** [And that is also the best news in this whole video.] Morning sun in the living room; Biscuit stretched in a patch of light. Pill “real today” pops and stays.
- **8.5b** [You don't have to wait for the app.] Mango looks at the phone (the app icon with a tiny label “coming: someday. maybe.”), shrugs, and shuts it in a drawer (`door_close` soft).
- **8.5c** [Your dog already learned eighty-nine of your words. You could learn five of his.] Scoreboard: “biscuit 89 · you 0”. Mango opens a notebook titled “dog — lesson 1” and licks his pencil. The first flashcard slides in (`tr.drawFlashcard`, “1/5”).
- **8.5d** [The slow wag.] Card 1/5 beside Biscuit showing it: tail low, slow, uncertain. Hand-drawn arc arrows on the tail; handwritten note “slow wag = not sure yet”.
- **8.5e** [The yawn that isn't sleepy.] Card 2/5: a stranger looms over Biscuit to pat him; he yawns wide and looks away. Note “yawn = a bit nervous”.
- **8.5f** [The look that means “walk”...] Card 3/5: Biscuit sitting bolt upright by the door, leash in his mouth, eyes drilling into Mango. Note “= walk.” (handwriting, not a bubble).
- **8.5g** [and the look that means “I ate something.”] Card 4/5: the guilty look — head low, eyes up, beside the shredded remains of a cushion and one lone sock. Note “= i ate something.” Mango ticks his notebook, fond. Card 5/5 stays blank: “your turn”. ★


## 8.6  “And if you doubt two species can understand each other without a single shared word... look at whoever is waiting by your door tonight. No translator. No grammar. And somehow, you both know exactly what's being said.”
No UI, no labels, no pill for this beat: a clean frame.
- **8.6a** [And if you doubt two species can understand each other without a single shared word...] Dusk. Mango walks home along the street with a bag of shopping, tired, shoulders down.
- **8.6b** [look at whoever is waiting by your door tonight.] His front door from outside: through the glass panel, Biscuit's silhouette, tail going like a metronome. On the windowsill Duchess, pretending she is not waiting.
- **8.6c** [No translator. No grammar.] The door opens. Biscuit launches; Mango drops the bag and goes down on his knees to catch him.
- **8.6d** [And somehow, you both know exactly what's being said.] Close two-shot, forehead to forehead, eyes closed. Duchess walks past and drags her tail across his back, once. ★★


## 8.7  REAL FACT — “Oh, one more thing. That puppy-dog-eyes look? Real fact: dogs have a tiny muscle that lifts their inner eyebrows, and wolves barely have it. Scientists think dogs evolved it while living with us... because it works on us. So in a way, the translator already exists. They built it. On their own face.”
- **8.7a** [Oh, one more thing. That puppy-dog-eyes look?] The kitchen table. Mango has a sandwich; Biscuit's chin is on the table edge, eyebrows up — THE look. Pill “real today” back on.
- **8.7b** [Real fact: dogs have a tiny muscle that lifts their inner eyebrows, and wolves barely have it.] `tr.drawBrow` on a `ui.holo` card, `k` animating 0 → 1: dog and wolf faces side by side, the small muscle above the dog's inner eyebrow glowing mint and lifting; the wolf's a faint dotted outline. Labels “dog”, “wolf”.
- **8.7c** [Scientists think dogs evolved it while living with us...] A campfire long ago: the caveman and a rough wolfish dog; then three dogs in a row, each a little softer in the face and a little more eyebrow, ending on Biscuit. Small label “scientists think”.
- **8.7d** [because it works on us.] Back at the table: Mango holds out for one second, two — and hands over the whole sandwich. A dial: “resistance: 0%”. ★
- **8.7e** [So in a way, the translator already exists.] The app's smiley icon floats up beside Biscuit's face and fades onto it: the same two eyes, the same curve.
- **8.7f** [They built it. On their own face.] Extreme close-up of Biscuit's brows: one tiny lift. Label “translator v0.1” with an arrow to the eyebrow. ★


## 8.8  “So relax. Scratch somebody behind the ears. And remember how this story started: with a machine listening very carefully to a voice it didn't understand yet. Turns out that part... we can do ourselves.”
- **8.8a** [So relax. Scratch somebody behind the ears.] Evening, the sofa, one lamp. Mango scratches Biscuit behind the ear; a back leg starts thumping (`tail_thump`). Duchess along the back of the sofa; the goldfish bowl glowing on the sideboard.
- **8.8b** [And remember how this story started: with a machine listening very carefully to a voice it didn't understand yet.] Blue water. The hydrophone hanging on its cable; the whale and her calf trading clicks (dots), exactly as in 2.2e. `whale_clicks`, quiet.
- **8.8c** [Turns out that part... we can do ourselves.] The sofa again. Mango's eyes are closed; he is simply listening. Biscuit lets out one soft `tr.raw` “woof.” — untranslated — and Mango smiles without opening his eyes: got it. Slow pull back, out through the window, to the street at night: lit windows all along it, and in every one the silhouette of somebody with a dog or a cat. ★★

## Outro card — from `TL.outro.start` to `TL.total` (about 7 s)
Do not use `ui.endCard` (its countdown gag belongs to the first film). Build this film's own end card as a shot:
- **outro** Dark navy stage (`0x141a33`), soft pool of light. Biscuit and Duchess sit side by side facing us, Biscuit's tail sweeping the floor. Lettering pops in above them: “thanks for listening.” and under it, in mint, “(they noticed.)”. At about 2.2 s Biscuit gets one last translated bubble: “subscribe?” — at about 3.6 s Duchess: “or don't.” Along the bottom from the start, small and grey: “this was a thought experiment. the listening part is real.” Sounds: `jingle` is added by the music — you add `tr_ding` for the two bubbles and a soft `tail_thump`.
