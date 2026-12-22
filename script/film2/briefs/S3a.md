# S3a — “Your Pets Go First”, beats 3.1 – 3.4  (the dog has a lot to feel; head of security; the cat update; the performance review)
Tone: the sitcom section. Biscuit is pure joy at 200 bpm; Duchess is a deadpan duchess. Story mode: pill “made up (for now)” on 3.1a only; pill “real today” on 3.3b–3.3c (the cat fact).
Your first shot starts at `section(3).sting.end`; your last shot ends at `bs('3.5') - 0.3`. Sets: `rooms.livingRoom` (front window onto the street), `rooms.kitchen`, `rooms.bedroom`, `city.alley` or a garden fence at dusk.


## 3.1  “Start at home. The first thing you learn is that your dog doesn't have a lot to say. He has a lot to feel. Day one, the entire transcript reads: "Hey. Hey! Food? Ball! Who's that? I love you. I love you. Is that food?" The word "hey" appears four thousand times.”
- **3.1a** [Start at home.] Living room, morning. Biscuit gallops in and skids to a stop in front of Mango, who settles on the sofa with popcorn and the phone like someone about to watch a great film. Lower third “day one”. Pill “made up (for now)”.
- **3.1b** [The first thing you learn is that your dog doesn't have a lot to say.] Mango's expectation as a thought bubble: Biscuit in a smoking jacket by a fireplace, saying something profound. Real Biscuit just stares at him, tongue out.
- **3.1c** [He has a lot to feel.] Zoomies: Biscuit does a full lap of the room — over the sofa, round the lamp — hearts and exclamation marks trailing; the thought bubble pops.
- **3.1d** [“Hey. Hey! Food? Ball! Who's that? I love you. I love you. Is that food?”] The centrepiece: eight bubbles, one per phrase, each ON its word, each with its own tiny action — “hey.” (pops up at Mango's left), “hey!” (at his right), “food?” (nose in the popcorn), “ball!” (ball in mouth, dropped in his lap), “who's that?” (head whips to the window), “i love you.” (licks his face), “i love you.” (again, other cheek), “is that food?” (the popcorn again). Cut it as two or three shots; keep it breathless. ★
- **3.1e** [The word “hey” appears four thousand times.] Phone screen big in frame: `tr.drawTranscript` scrolling fast, every “hey” highlighted, counter badge “hey × 4,000”. Wide: Mango flattened into the sofa, covered in dog hair and popcorn; Biscuit, fresh as a daisy: “hey.” ★


## 3.2  “You also find out what all that barking at the window was. It was a security report. "Leaf." "Different leaf." "A man. Far away." "Still far away." He thinks he's head of security. And to be fair... nobody has ever broken in.”
- **3.2a** [You also find out what all that barking at the window was.] Biscuit at the front window, paws on the sill, barking (`tr.raw` “woof! woof!”). Mango comes over with the phone.
- **3.2b** [It was a security report.] The phone locks on — and now we see him as he sees himself: peaked cap, shades, a “security” vest (`petkit.guardCap`, Dog `glasses: 'shades'`, `petkit.vest({ text: 'security' })`), jaw set. Lower third “biscuit · head of security”.
- **3.2c** [“Leaf.” “Different leaf.”] His view through the window: one leaf drifts down. “leaf.” A second leaf. “different leaf.” Dead serious.
- **3.2d** [“A man. Far away.” “Still far away.”] Binocular mask (`ui.spotMask` ×2 or a drawn mask): a tiny figure at the very end of the street. “a man. far away.” Hold on nothing happening. “still far away.” ★
- **3.2e** [He thinks he's head of security.] He files it: a logbook page fills in line by line — “09:02 leaf · 09:03 different leaf · 09:04 man (far) · 09:05 man (still far)”. A crisp nod.
- **3.2f** [And to be fair... nobody has ever broken in.] A wall chart: “days without a break-in: 2,190”. Mango reads it, tilts his head, has to give it to him: hands over a treat. Biscuit, still in shades, accepts with dignity. Label “to be fair…”. ★


## 3.3  “Then comes the update everyone was waiting for: Cat. And here's a real fact to set this up. Adult cats almost never meow at each other. The meow is mostly something they use on us. Your cat has been talking to you, specifically, for years. Now you finally get to hear it.”
- **3.3a** [Then comes the update everyone was waiting for: Cat.] Phone: `tr.drawUpdate` “now speaks: cat”, bar filling to done (`success`). Behind it, on the armchair, Duchess opens one eye.
- **3.3b** [And here's a real fact to set this up. Adult cats almost never meow at each other.] Dusk, a garden fence: Duchess and a grey neighbour cat sit side by side in complete silence. A slow blink. A tail flick. `cricket`. Pill “real today”. Label “(silence)”.
- **3.3c** [The meow is mostly something they use on us.] Kitchen: Duchess walks up to Mango, stares up, delivers one precise `tr.raw` “meow.” — Mango instantly opens a tin. A hand-drawn loop: “meow → human → food”. Label “works every time”. Pill “real today” stays.
- **3.3d** [Your cat has been talking to you, specifically, for years.] Three fast inserts of `tr.raw` “meow.” aimed straight at Mango: on his chest in bed (clock 05:02), outside a closed bathroom door, beside a bowl that is already full. Then the phone: an inbox, “from: duchess — unread: 9,999+”.
- **3.3e** [Now you finally get to hear it.] Mango sits down, braces himself, raises the phone. `tr.listen` on Duchess; chip “cat · listening…”. She narrows her eyes.


## 3.4  “"The service here is slow." "I knocked the glass off the table to see what your face would do." "I'm not stuck. I live in this box now." You wanted to know what she was thinking. Nobody warned you it was a performance review.”
Duchess never raises her voice: normal `tr.say`, tiny movements, total control.
- **3.4a** [“The service here is slow.”] Duchess beside her empty bowl, looking at the wall clock, then at Mango: “the service here is slow.” Mango scrambles for the kibble (`kibble`).
- **3.4b** [“I knocked the glass off the table to see what your face would do.”] Duchess on the table next to a glass. Holding eye contact with Mango, she pushes it, slowly, with one paw… it goes over the edge (`clink` then a crash off-screen). The bubble arrives. Insert: Mango's face — the face she wanted. ★★
- **3.4c** [“I'm not stuck. I live in this box now.”] Duchess wedged into a cardboard box far too small for her (`petkit.cardboardBox`), one paw sticking out, total dignity: “i'm not stuck.” → “i live in this box now.”
- **3.4d** [You wanted to know what she was thinking.] Mango on the sofa, phone lowered, thousand-yard stare. Biscuit puts a consoling paw on his knee.
- **3.4e** [Nobody warned you it was a performance review.] The kitchen table as an HR meeting: Duchess behind a clipboard headed “annual review: human”; Mango on a low stool opposite. The form's rows get paw-print ticks: “dinner punctuality — poor”, “lap availability — inconsistent”, “overall — 2 / 5 (may stay)”. ★
