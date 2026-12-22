# Shorts

Vertical cuts (1080×1920, 30 fps, under 60 s) made from the film. A Short is a **re-edit**, not a crop: every film shot is
rendered again in 9:16 with its own framing, the on-screen labels are laid out again for the tall frame, and a hook title and
word-by-word captions are added. Narration, picture and sound effects come from the same stretches of the film, so they stay in sync.

## Short 01 — “The polite AI takeover” (0:56)

**File:** `output/shorts/Short_01_The_Polite_AI_Takeover.mp4`

**Title (pick one):**
- AI won’t take over the world. We’ll hand it over.
- The AI takeover won’t look like the movies
- It starts with one tiny button…

**Description**
Not the movie version with the red-eyed robots and the lasers. The realistic one: polite, convenient, and it comes with free shipping.
This is a thought experiment, not a prediction — the story is made up.
Full video: What Happens When AI Takes Over the World?

#shorts #AI #ArtificialIntelligence #Future #WhatIf

**Pinned comment:** Be honest: how many times did you press it today? 👀

**Related video:** in YouTube Studio set the Short’s “Related video” to the full film, so the Short sends viewers to it.

**Narration (125 words, all taken from the film’s takes)**
> So what actually happens when AI takes over the world? Not the movie version, with the red-eyed robots and the lasers.
> The realistic version. The one where the takeover is polite, convenient... and comes with free shipping.
> It doesn’t start with an invasion. It starts with a button. “Let AI handle it?” The first time you press it, it works.
> So you press it again. And again. Your taxes. Your calendar. Pretty soon, my AI is emailing your AI. They schedule a meeting.
> Neither of us attends. It goes great. The AI never took over the world. Nothing was taken. It was handed over.
> One small, reasonable, half-asleep “yes” at a time. The future doesn’t show up with an army. It shows up as a button.
> So think... before you press it.

**Structure**

| Time | Beat | Picture |
|---|---|---|
| 0:00 | Hook: the question, on screen from the first frame (“a thought experiment” tag) | Mango steps out of his front door; every screen in the street is smiling |
| 0:04 | “Not the movie version” | Giant red-eyed robots and lasers, stamped **not this** |
| 0:08 | “The realistic version… polite, convenient, free shipping” | A tiny courier bot bows, a drone drops a parcel into his hands; a terms pop-up counts up to 4,812 pages and gets “accept all” |
| 0:14 | “It doesn’t start with an invasion. It starts with a button.” | A cardboard INVASION! backdrop falls over; behind it, Mango on the sofa with his phone |
| 0:19 | “Let AI handle it?” — press, again, and again | The button in macro; the press counter climbs; taxes and calendar sort themselves out |
| 0:30 | “My AI is emailing your AI” | Split screen: both humans asleep while their assistants write to each other; the two bots hold the meeting, the humans eat ice cream |
| 0:38 | The twist: “Nothing was taken. It was handed over.” | The title is corrected by hand (“takes over” → “we hand”); Mango gives the keys away on a cushion; “yes” lights up all over the planet |
| 0:49 | “The future doesn’t show up with an army. It shows up as a button.” | The robot army fades into clouds at sunset; the button waits on his phone; cut to black with the button still glowing |

The ending cuts to black on the last word and the first frame already carries the full question, so the Short loops cleanly.

## How it is built

```
python3 script/make_short.py      # cue sheet -> sound mix -> 9:16 render -> output/shorts/…mp4
```

- `src/shots/short1.js` — the Short’s programme: the cut list (stretches of film time), the 9:16 reframing of each film shot
  (same camera position, new aim and field of view), what happens to each shot’s 16:9 overlay (kept, dropped, or laid out again),
  the hook title and the captions. The caption cards are broken by hand and checked word by word against the narration.
- `src/audio/mix_short.py` — narration spliced from the film’s takes along the same cut (every cut falls in silence),
  music planned for the Short, the film’s sound effects mapped through the cut; mastered to −14 LUFS.
- `VERT=1` (set by the script) switches the engine and the render tools to a 1080×1920 frame.

Layout rules used for the tall frame: title and labels in the upper third, the action in the middle, captions centred at
two thirds of the height, and nothing important in the bottom fifth or at the far right of the lower half, where the Shorts
interface sits.

To make another Short, copy `src/shots/short1.js`, change the cut list, the per-shot framing table and the caption cards.
