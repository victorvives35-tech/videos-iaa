"""Texts of the second film for script/make_docs.py and script/finish.py (FILM=2)."""
TITLE = 'What Happens When AI Lets Animals Talk?'
FILE = 'What_Happens_When_AI_Lets_Animals_Talk.mp4'
COMMENT = 'A thought experiment built on real science. Nobody can translate an animal today.'
HEAD = 'learning to listen…'
SCRIPT_NOTE = ('A thought experiment: nobody can translate an animal today. The real science is flagged as it comes up (beats 2.1–2.5, 3.3, 3.5, 3.8, '
               '4.2, 4.4, 4.5, 5.3, 6.2, 6.5, 7.2, 8.7) and the reality checks (2.5, 3.8, 4.9, 6.5) say where the story takes over. Sources: `SOURCES.md`.')
CHAPTERS = {1: 'What if your dog could talk back?', 2: 'Where it starts (the real science)', 3: 'Your pets go first', 4: 'When it reaches everyone else',
            5: 'Animals in the new world', 6: 'The world, 10 years later', 7: 'The biggest question', 8: "The one species it can't translate"}
MOOD = {'hook2': 'curious morning pad that turns into a sneaky pizzicato groove', 'walkies': 'the dog theme: bright whistle over ukulele and brushes',
        'slink': 'the cat theme: slinky pizzicato bass and muted trumpet', 'ocean': 'slow, wide, weightless pad with harp-like arpeggios',
        'savanna': 'warm marimba pattern with a hand-drum feel', 'pasture': 'gentle, slightly wistful plucked arpeggios',
        'naturedoc': 'noble nature-documentary horns over slow strings', 'bureau': 'polite bureaucratic march with a tuba-like bass and woodblock',
        'listening': 'very sparse: one soft pulse and a wide pad that resolves warmly'}

SOURCES = '''# Sources for the real parts of “What Happens When AI Lets Animals Talk?”

The film is a thought experiment; these are the findings it leans on, and how carefully the narration words each one.

| beat | what the narration says | source | how it is hedged on screen |
|---|---|---|---|
| 2.1–2.2 | Almost nine thousand sperm whale calls from the Caribbean; rhythm and tempo combine like building blocks; researchers called it a kind of “phonetic alphabet”; nobody knows what it means | Sharma et al., “Contextual and combinatorial structure in sperm whale vocalisations”, *Nature Communications* (2024), Project CETI — 8,719 codas recorded off Dominica | “Do we know what any of it means? No. Not one word.” |
| 2.3 | In Kenya, AI helped show that wild elephants call each other by something like names | Pardo et al., “African elephants address one another with individually specific name-like calls”, *Nature Ecology & Evolution* (2024) | “something like names” |
| 2.3 | A computer sorted about fifteen thousand bat calls; the bats were mostly arguing — about food, sleeping spots, and neighbours that sit too close | Prat, Taub & Yovel, “Everyday bat vocalizations contain information about emitter, addressee, context, and behavior”, *Scientific Reports* (2016) — Egyptian fruit bats; the call contexts were squabbles over food, sleeping position, perching distance and unwanted mating approaches | “mostly arguing” |
| 2.4, 8.5 | Owners report that their dogs respond to about eighty-nine words | Reeve & Jacques, “Responses to spoken words by domestic dogs: A new instrument for use with dog owners”, *Applied Animal Behaviour Science* (2022) — an owner survey of 165 dogs, average 89 words | “In one survey, owners reported…” |
| 2.5 | A computer tells a happy pig grunt from an unhappy one about nine times out of ten | Briefer et al., “Classification of pig calls produced from birth to slaughter according to their emotional valence and context of production”, *Scientific Reports* (2022) — about 92% for positive vs negative | “about nine times out of ten” |
| 3.3 | Adult cats almost never meow at each other; the meow is mostly used on people | Widely reported in cat-behaviour research (e.g. J. Bradshaw, *Cat Sense*, 2013) | “almost never”, “mostly” |
| 3.5 | The three-second goldfish memory is a myth; goldfish remember things for months | Long-standing laboratory findings on learning and memory in goldfish | “In real experiments…” |
| 3.8 | Some dogs press buttons that play words; in a 2024 study dogs responded to the words even when a stranger pressed the button | Bastos et al., “How do soundboard-trained dogs respond to human button presses? An investigation into word comprehension”, *PLOS ONE* (2024) | “A real conversation? Still imagination.” |
| 4.2 | A lot of the dawn chorus comes down to guarding territory and finding a mate | Standard explanation in ornithology; other factors are still debated | “Scientists think a lot of it comes down to…” |
| 4.4 | In one experiment, prairie dog alarm calls changed with the colour of the shirt a person wore | Slobodchikoff, Paseka & Verdolin, “Prairie dog alarm calls encode labels about predator colors”, *Animal Cognition* (2009) — a small study whose interpretation is debated | “in one experiment”, “may already be describing you” |
| 4.5 | More than twenty-five billion chickens alive, about three per person | UN FAO livestock statistics (roughly 26–28 billion in recent years) | — |
| 4.9 | Scientists disagree on whether any animal calls are close to words or work more like alarms | An open debate in animal-communication research | The whole beat: “nobody knows” |
| 5.3 | A honeybee swarm chooses its new home through scouts' waggle dances until a quorum agrees | T. D. Seeley, *Honeybee Democracy* (2010) | — |
| 6.2 | Wildlife crossings exist and collisions drop dramatically where they are built | Long-term monitoring in Banff National Park, Canada (crossings plus fencing: reductions of more than 80%) | “dropped dramatically”, no number on screen |
| 6.3 | Ship noise masks whale calls; some speed limits and shipping-lane changes already exist | Marine bioacoustics research; e.g. speed zones and lane shifts off the US east and west coasts | on-screen note “a few places already do” |
| 6.4 | Most of an octopus's neurons are in its arms | Standard cephalopod neuroanatomy (about two thirds) | — |
| 6.5 | AI is being trained on large libraries of animal sounds; a prize worth up to ten million dollars for two-way communication with another species is unclaimed | Earth Species Project (NatureLM-audio, 2025); the Coller Dolittle Challenge (grand prize: a $10 million equity investment or $500,000 in cash) | “worth up to ten million dollars” |
| 7.1 | “If a lion could talk, we wouldn't be able to understand him” | L. Wittgenstein, *Philosophical Investigations* | “A famous philosopher once put it like this” |
| 7.2 | Bees see ultraviolet patterns on flowers; bats echolocate | Standard sensory biology | — |
| 8.7 | Dogs have a small muscle that raises the inner eyebrow; wolves barely have it; it probably evolved alongside people | Kaminski et al., “Evolution of facial muscle anatomy in dogs”, *PNAS* (2019) | “Scientists think…” |

Everything else — the app, every translated sentence, the contract, the union, the invoice, the goose — is invented, and the film says so.
'''


def youtube(SECS, fmt):
    chap = '\n'.join(f'{fmt(0 if s["id"] == 1 else s["start"], 0)} {CHAPTERS[s["id"]]}' for s in SECS)
    return f'''# YouTube publishing kit — film 2

**Title:** {TITLE}

**Title + hashtags (81 characters):** What Happens When AI Lets Animals Talk? #AI #Animals #WhatIf #Dogs #Cats #Science

**Alternative titles (A/B test):** The Day Your Dog Finally Answered · What If an App Could Translate Animals? (It Gets Awkward)

**Description**
One morning there’s a new app on your phone. You point it at your dog — the one who has barked at the mail carrier every single day for six years — and for the first time, you hear what he’s been saying. So what actually happens when AI lets animals talk? Not the cartoon version. The realistic one: your cat files a complaint, the birds turn out to be shouting about real estate, a cow says something small that changes dinner, and a goose takes a seat at the United Nations.

This video is a thought experiment built on real science. Nobody can translate an animal today; the “real today” tags and the reality checks tell you exactly where the science stops and the story begins.

Chapters
{chap}

The real science behind the story: sperm whale “phonetic alphabet” (Project CETI, Nature Communications 2024) · elephants’ name-like calls (Nature Ecology & Evolution 2024) · fruit bat squabbles (Scientific Reports 2016) · dogs and 89 words (Applied Animal Behaviour Science 2022) · happy vs unhappy pig calls (Scientific Reports 2022) · soundboard dogs (PLOS ONE 2024) · prairie dog alarm calls (Animal Cognition 2009) · honeybee swarm decisions (T. D. Seeley) · the dog eyebrow muscle (PNAS 2019).

Narrated story and animation are original. No real company, product or person is depicted.

#AI #Animals #WhatIf #Dogs #Cats #Science

**Tags:** what if animals could talk, ai animal translator, can ai translate animals, what happens when ai lets animals talk, animal communication, talking dog, dog translator, whale language, project ceti, what if, thought experiment, animated explainer

**Thumbnail (1280×720):** `output/film2/thumbnail.jpg`

**Pinned comment:** What’s the first thing YOUR pet would say? 🐶  (The app is made up. The “real today” tags are the real part.)

**End screen:** the last 7 seconds are an end card with the dog and the cat in the middle — place the video and subscribe elements to their left and right.
'''
