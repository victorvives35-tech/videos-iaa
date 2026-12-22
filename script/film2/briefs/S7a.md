# S7a — “The Biggest Question”, beats 7.1 – 7.5  (the lion; your dog lives in smell; three ways it could go: the Mirror, the Smoke Alarm)
Tone: the thinking chapter — playful staging of real ideas. Cleaner frames, bigger graphic shapes, fewer props. Pills: “real today” on 7.2d and 7.2e (bee colours, bat echolocation); “made up (for now)” is not needed elsewhere — these are openly “what ifs”, and the cards say so.
Your first shot starts at `section(7).sting.end`; your last shot ends at `bs('7.6') - 0.3`. Sets: `stages.voidStage`, `stages.cyc`, `stages.curtainStage`, `stages.museum` or `stages.lectureHall` (a study), `city.street`, `stages.gameShow`.
The “lion” is Duchess in `petkit.cardboardMane()`. The philosopher is never shown as a likeness: a generic bust or a silhouette in a frame, captioned “a famous philosopher”.


## 7.1  “Which brings us to the biggest question of all. Would animals actually have anything to say to us? A famous philosopher once put it like this: if a lion could talk, we wouldn't be able to understand him. Not because of the grammar. Because of the lion.”
- **7.1a** [Which brings us to the biggest question of all.] The void stage. An enormous “?” built out of empty `tr.say`-style bubbles hangs in the dark; Mango, tiny, stands under it looking up.
- **7.1b** [Would animals actually have anything to say to us?] Mango holds the phone out to a line of animals — Biscuit, Duchess, the cow, the goose, a bee. Over each head an EMPTY translated bubble with a blinking cursor. Nobody speaks.
- **7.1c** [A famous philosopher once put it like this:] A study lined with books: a marble bust on a plinth (generic face), a brass plate “a famous philosopher”. A beam of light on it.
- **7.1d** [if a lion could talk, we wouldn't be able to understand him.] A theatre stage, one spotlight, a microphone on a stand. Duchess walks out in the cardboard mane. Chip “lion → english”. She opens her mouth — the bubble appears but stays a restless scribble (the `tr.say` decode phase held open: `decode` long), then the coral chip “meaning unclear”.
- **7.1e** [Not because of the grammar.] A slim book slides into frame: “lion grammar — complete”. Three green ticks land on it. Fine. That part works.
- **7.1f** [Because of the lion.] Slow push in on her eyes inside the mane: calm, flat, a mind we do not get. Label “because of the lion”. ★


## 7.2  “Think about what a translator needs: two minds that share a world. But your dog doesn't live in your world. He lives in smell. To him, a lamp post is a group chat. A bee sees colors you don't have names for. A bat hears the shape of a room. So what's the English word for "the smell of who was here yesterday"? There isn't one.”
- **7.2a** [Think about what a translator needs: two minds that share a world.] A clean diagram on the cyc: two head silhouettes, each with a big circle (“my world”) — the circles overlap, and in the overlap the app's smiley sits happily. Label “shared world”.
- **7.2b** [But your dog doesn't live in your world. He lives in smell.] The street, Mango walking Biscuit. A wipe crosses the frame: on Mango's side the street as we know it; on Biscuit's side the same street greyed down, with glowing ribbons of scent in many colours snaking along the pavement (`petkit.scentTrail`) and puffs rising from every post (`scentPuff`). Label “his world”.
- **7.2c** [To him, a lamp post is a group chat.] Biscuit sniffs the base of a lamp post, deeply (`sniff`). Phone-style card beside it: `tr.drawChat` — “lamp post · 14 members”; messages appear one by one: “rex was here”, “rex was here again”, “who is rex”, “new here. hi.” Then a system line: “biscuit joined the chat”. ★
- **7.2d** [A bee sees colors you don't have names for.] A big daisy, plain yellow. A bee approaches — and as she does, a hidden bullseye lights up on the petals (`flower.setUV(k)` 0 → 1). Two captions: Mango's side “yellow.”; the bee's side a colour swatch labelled “(no word)”. Pill “real today”.
- **7.2e** [A bat hears the shape of a room.] A dark room. A bat flies through, mouth open; hand-drawn rings spread from it, and wherever a ring passes, the edges of the furniture light up for a moment. Pill “real today”. `bat`, `sonar`.
- **7.2f** [So what's the English word for “the smell of who was here yesterday”?] An open dictionary (`tr.drawDictionary`): several entries are ragged holes. Over Biscuit at the lamp post the chip “translating…” spins (`tr_think`).
- **7.2g** [There isn't one.] Coral chip: “no english word.” (`tr_error`). Biscuit looks up at Mango with something like pity and pats his shin with one paw. ★


## 7.3  “So if this machine ever really gets built, there are roughly three ways it could go.”
- **7.3a** [So if this machine ever really gets built, there are roughly three ways it could go.] The game-show set: three tall plinths under three velvet covers, numbered 1, 2, 3. Mango and Biscuit at the contestant's desk. The lights sweep across the three. `drumroll` short.


## 7.4  “One: the Mirror. The translator works... and the animals say exactly what we expected. Because the machine learned from us, and it's just handing our own guesses back with a tail on. We'd be talking to ourselves. And feeling very understood.”
- **7.4a** [One: the Mirror.] Card: big “1” and “the mirror”. Cover number one is whipped off: a standing mirror (`petkit.standingMirror`). `swish`.
- **7.4b** [The translator works... and the animals say exactly what we expected.] Living room. Biscuit: “you're my best friend.” “you're so smart.” “i love your cooking.” Mango nods along, delighted: exactly as he always thought.
- **7.4c** [Because the machine learned from us, and it's just handing our own guesses back with a tail on.] Behind the scenes: the app's smiley is reading aloud from a stack of human-written books — “what dogs think (by people)”, “my dog and me”. Then the mirror: Mango looks into it and his reflection (Mango behind the pane, see the mirror's doc) wears floppy dog ears and a clip-on tail (`petkit.dogEars`, `clipTail`). ★
- **7.4d** [We'd be talking to ourselves.] Mango and his dog-eared reflection speak the same bubble at the same moment, mirrored: “who's a good boy?” / “?yob doog a s'ohw”.
- **7.4e** [And feeling very understood.] He hugs the mirror, eyes shut, blissful. Off to one side the real Biscuit watches, head tilted, no bubble at all. Label “very understood”. ★


## 7.5  “Two: the Smoke Alarm. It works perfectly, and there's less in there than we hoped. No stories. No opinions about us. Just "danger," "food," "mine," "come here." Honest. Urgent. And short.”
- **7.5a** [Two: the Smoke Alarm.] Card: “2” and “the smoke alarm”. Cover two comes off: a ceiling smoke alarm on a little gantry, red light blinking (`petkit.smokeAlarm`, `beep`).
- **7.5b** [It works perfectly, and there's less in there than we hoped.] Mango settles in with headphones and popcorn for the stories of the animal kingdom. The phone shows a list with four short lines and a lot of empty screen.
- **7.5c** [No stories. No opinions about us.] A bookshelf labelled “animal literature”: bare. A thick review book, “what they think of us”: blank pages, a moth flies out.
- **7.5d** [Just “danger,” “food,” “mine,” “come here.”] Four quick close shots, one word each, each bubble ON its word: a prairie dog bolt upright, “danger!”; a hen, “food.”; a robin on its branch, “mine!”; an elephant to her calf, “come here.”
- **7.5e** [Honest. Urgent. And short.] The four bubbles stack into a tiny booklet: “complete dictionary (4 words)”. Mango closes it, turns it over — that's all — and gives it a small respectful nod. Label “short.” ★
