// Day 2, "The Forehead" (HAIR won): narration, character lines, pauses, sound and transitions. Story source: the series bible, section 7.
// Narration: take 1 of 2 is used (python3 engine/audio.py voice day02 --take 1): both takes have 0 transcript errors, take 1 is 6 s shorter.
// Pauses exist only where a character line or a physical beat fills them (see the art for what plays in each one).
(typeof window !== 'undefined' ? window : globalThis).EP = {
  id: 'day02', day: 2, daysLeft: 29, glow: [0, 8], glowAt: 'reveal', hudFrom: 'voted', voteFrom: 'choice',
  lead: 0.45, takes: 2, gaps: { sentence: .27, tail: .18 }, sting: 1, logo: 'in', music: ['tension', .8], amb: 'barbershop',
  vox: {
    sal: ['sal', '[stunned] Mamma mia.'],
    remote: ['otis', '[overjoyed] My remote!', { REMOTE: '#ffd23f' }],
    nice: ['zoe', '[excited] Whoa! Nice haircut!'],
    place: ['zoe', '[laughing] Okay. Not at your place.', { NOT: '#ff5d5d' }],
    coffee: ['zoe', '[cheerful] Coffee tomorrow? In person!', { PERSON: '#ff5d5d' }],
  },
  scenes: [
    // cold open, no interface: the loudest picture of the day
    { id: 'hook', say: 'This barber just fetched a hedge trimmer.', hi: { HEDGE: '#ff5d5d', TRIMMER: '#ff5d5d' }, pause: 0.35, nohud: 1,
      sfx: [['cordpull', 0.2, 0, .7], ['trimmer', .5, 0, .45], ['trimmer', 'hedge', .1, .5], ['buzz', 'end', .0, .45], ['handle', 'end', .42, .5]] },
    // the receipt; rewind (in the art), the door frame, the first steps outside
    { id: 'voted', say: 'Day two. You voted HAIR. So Otis goes outside. After forty-two days.', hi: { HAIR: '#ffd23f', OUTSIDE: '#7fd8ff' }, hudWord: 'Day', pause: 0.7,
      music: 'main', amb: 'street',
      sfx: [['scratch', 0, 0, .45], ['rewind', .06, 0, .5], ['door', 'So', -.25, .5], ['pop', 'Otis', .0, .4], ['pop', 'goes', .05, .45], ['pop', 'outside', .1, .5], ['tumble', 'outside', .42, .4], ['slam', 'After', -.12, .5],
        ['hiss', 'After', .22, .4], ['choir', 'days', -.05, .35], ['step1', 'end', .2], ['step2', 'end', .52], ['step3', 'end', .84]] },
    // Sal alone with his radio: the opera is his (it ends on the record scratch in `seen`)
    { id: 'sal', say: 'Big Sal has cut hair for thirty years. He has seen everything.', hi: { THIRTY: '#ffd23f', EVERYTHING: '#7fd8ff' }, cut: 'whip', dir: 'right',
      music: 'none', amb: 'barbershop',
      sfx: [['opera', .12, 0, .75], ['snap', 'cut', -.05, .3], ['snap', 'hair', .0, .3], ['swish', 'He', -.05, .5], ['twinkle', 'everything', .3, .5]] },
    { id: 'seen', say: '[deadpan] He has not seen this.', hi: { THIS: '#ff5d5d' }, pause: 1.9,
      sfx: [['bell', 0, 0, .6], ['opera<', 'end', .3, .75], ['scratch', 'end', .3, .6], ['cup', 'end', .42, .6], ['vox:sal', 'end', .62], ['squeak', 'end', 1.75, .4]] },
    { id: 'combs', say: 'The first comb snaps. The second never comes back.', hi: { SNAPS: '#ff5d5d', NEVER: '#ff5d5d' }, pause: 0.7, music: 'sneaky',
      sfx: [['cloth2', 0, 0, .6], ['snap', 'snaps', .08], ['pop', 'snaps', .36, .35], ['swish', 'second', -.05, .6], ['gulp', 'never', .12], ['burp', 'end', .45, .8]] },
    // back in the hook frame: NOW
    { id: 'rosa', say: 'So Sal unlocks the forbidden case. Big Rosa.', hi: { BIG: '#ff5d5d', ROSA: '#ff5d5d' }, pause: 0.6, music: 'tension',
      sfx: [['slam', .04, 0, .45], ['slide', 'So', .1, .6], ['snap', 'unlocks', .0, .35], ['snap', 'unlocks', .2, .35], ['choir', 'forbidden', .1, .35], ['cordpull', 'Big', -.2, .7], ['trimmer', 'Rosa', .05, .5], ['handle', 'end', .5, .5]] },
    { id: 'fly', say: 'The fly moves out. She wants her deposit back.', hi: { FLY: '#9be564', DEPOSIT: '#ffd23f' }, pause: 0.8, music: 'sneaky',
      sfx: [['trimmer', 0, 0, .14], ['buzz', .1, 0, .7], ['buzz', 'She', -.1, .5], ['plink', 'deposit', .3, 1.2], ['crunch', 'back', .2, .3], ['handle', 'end', .3, .6], ['pop', 'end', .58, .35], ['bell', 'end', .85, .3]] },
    { id: 'loot', say: 'Out comes a sock. Two fries. And the TV remote, lost since March.', hi: { REMOTE: '#ffd23f', MARCH: '#ff5d5d' }, pause: 1.0, music: 'main',
      sfx: [['clipper', 0, 0, .45], ['pop', 'sock', .0, .5], ['clipper', 'sock', .4, .3], ['pop', 'fries', .0, .5], ['slap', 'fries', .45, .5], ['tada', 'remote', .15, .45], ['vox:remote', 'end', .2]] },
    { id: 'reveal', say: 'Sal spins the chair. [amazed] Otis has a forehead! Glow-up: eight percent.', hi: { FOREHEAD: '#ffd23f', EIGHT: '#9be564' }, glowWord: 'eight', pause: 1.0, music: 'triumph',
      sfx: [['drumroll', 0, 0, .45], ['whoosh', 'spins', .0, .6], ['whoosh', 'chair', .0, .5], ['choir', 'Otis', .1, .45], ['sparkle', 'forehead', .25, .5], ['levelup', 'eight', .05, .5], ['mwah', 'end', .28, .8], ['shutter', 'end', .8, 1.0]] },
    { id: 'run', say: '[urgent] His crush calls at six. In two minutes. Otis sprints home.', hi: { SIX: '#ff8fc7', SPRINTS: '#ff5d5d' }, pause: 0.7, music: 'tension', amb: 'street',
      sfx: [['vibrate', 0, 0, .6], ['notif', .12, 0, .5], ['tick', 'six', .1, .45], ['eyepop', 'In', -.12, .35], ['bell', 'minutes', .28, .5], ['run', 'sprints', -.15, .6], ['run', 'home', .25, .6], ['squeak', 'end', .42, .6], ['whoosh', 'end', .5, .6]] },
    // the room nobody voted for, part 1
    { id: 'dig', say: 'The laptop is ringing. Somewhere in there. [deadpan] Nobody voted ROOM.', hi: { NOBODY: '#ff5d5d', ROOM: '#ff5d5d' }, pause: 0.7, cut: 'whip', dir: 'right', music: 'sneaky', amb: 'bedroom',
      sfx: [['slam', .05, 0, .45], ['ring', .3, 0, .3], ['thump', 'ringing', .25, .35], ['swish', 'Somewhere', .0, .6], ['swish', 'in', .05, .6], ['ring', 'there', .0, .3], ['wobble', 'there', .45, .45], ['ring', 'voted', .0, .6], ['splat', 'ROOM', .3, .3], ['meow', 'end', .3, .8]] },
    // the call, seen from Zoe's side
    { id: 'call', say: "Six o'clock. Zoe appears.", hi: { ZOE: '#ff8fc7' }, pause: 2.5, music: 'romance', amb: ['bedroom', .6],
      sfx: [['notif', 0, 0, .6], ['pop', 'Zoe', -.35, .45], ['thump', 'Zoe', .1, .3], ['sparkle', 'end', .2, .4], ['vox:nice', 'end', .3]] },
    { id: 'butter', say: 'Otis is so happy, he smiles. [cringing] In butter yellow.', hi: { BUTTER: '#ffd23f' }, pause: 0.8, drop: [['In', -.2, 1.5]],
      sfx: [['twinkle', 'smiles', .12, .5], ['splat', 'smiles', .5, .6], ['scratch', 'In', -.22, .5], ['gulp', 'end', .25, .5], ['slap', 'end', .5, .4]] },
    // the room nobody voted for, part 2: the black screen, then she is still there
    { id: 'tower', say: 'Behind him, forty-two pizza boxes pick this exact moment.', hi: { 'FORTY-TWO': '#ff5d5d', MOMENT: '#ff5d5d' }, pause: 3.4, music: 'tension', drop: [['end', .5, 1.2]],
      sfx: [['wobble', 'Behind', .0, .35], ['creak', 'boxes', .0, .9], ['wobble', 'exact', .0, .45], ['tumble', 'end', .0, .7], ['thud', 'end', .22, .7], ['thud', 'end', .42, .9], ['vox:place', 'end', .62], ['slide', 'end', 1.5, .5]] },
    { id: 'coffee', say: 'Then Zoe says the scariest words he has ever heard.', hi: { SCARIEST: '#ff5d5d' }, pause: 2.7, music: 'romance',
      sfx: [['suspense', 'scariest', 0, .4], ['vox:coffee', 'end', .3], ['eyepop', 'end', 1.95, .45], ['thud', 'end', 2.15, .3], ['notif', 'end', 2.35, .5]] },
    // tomorrow's dilemma, in the mirror he broke yesterday
    { id: 'close', say: 'Noon tomorrow. She will see his teeth. And smell his hoodie.', hi: { TEETH: '#ffd23f', HOODIE: '#7fd8ff' }, pause: 1.1, music: 'sneaky', amb: 'bathroom',
      sfx: [['hangup', 0, 0, .5], ['step1', .25], ['step2', .62], ['tick', 'tomorrow', 0, .35], ['crack', 'teeth', .32, .4], ['sniff', 'smell', .0, .7], ['squeak', 'hoodie', .4, .35], ['buzz', 'end', .35, .4]] },
    { id: 'choice', say: 'He can only fix one before noon.', hi: { ONE: '#ffd23f' }, cut: 'flash', sfx: [['riser', 0]] },
    { id: 'optA', say: 'TEETH: an emergency dentist.', hi: { 'TEETH:': '#ffd23f' }, pause: 0.15, sfx: [['pop', 'TEETH:'], ['twinkle', 'dentist', .25, .5]] },
    { id: 'optB', say: 'Or HOODIE: he finally washes that thing.', hi: { 'HOODIE:': '#7fd8ff' }, sfx: [['pop', 'HOODIE:'], ['wobble', 'washes', .0, .4]] },
    { id: 'outro', say: 'Comment one word. Every change is forever. Someone is watching that hoodie.', hi: { ONE: '#ffd23f', FOREVER: '#ff5d5d', WATCHING: '#9be564' }, tail: 2.4,
      sfx: [['ding', 'forever', .3, .6], ['buzz', 'watching', .0, .4], ['logo', 'end', .75]] },
  ],
};
