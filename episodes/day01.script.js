// Day 1 — narration, pauses and sound cues. [tags] only steer the voice. Drawing lives in day01.art.js
(typeof window !== 'undefined' ? window : globalThis).EP = {
  id: 'day01', day: 1, daysLeft: 30, glow: [0, 0], hudFrom: 'mission', voteFrom: 'choice', lead: 0.8,
  scenes: [
    { id: 'hook',    say: "[mischievous] A fly just moved into this man's hair. And she's paying rent.", hi: { FLY: '#9be564', RENT: '#ffd23f' }, sfx: [['buzz', 0, 0, .5], ['pop', .78], ['ding', 'rent.', .15]], pause: 0.3 },
    { id: 'otis',    say: "[amused] This is Otis. He hasn't left his apartment in forty-one days.", hi: { OTIS: '#ffd23f', 'FORTY-ONE': '#ff5d5d' }, sfx: [['tick', 'forty-one', -.3]] },
    { id: 'stain',   say: 'His hoodie has a pizza stain older than most of his friendships.', hi: { PIZZA: '#ff9f1c', STAIN: '#ff9f1c' }, sfx: [['squeak', 'older', .3], ['crunch', 'end', .3]], pause: 0.9 },
    { id: 'cat',     say: 'Even his cat, Mister Biscuit, keeps a safe distance.', hi: { BISCUIT: '#ffd23f', SAFE: '#7fd8ff' }, sfx: [['meow', 'cat,', .1]], cut: 'cut' },
    { id: 'door',    say: '[intrigued] But tonight... something slides under his door.', hi: { DOOR: '#7fd8ff' }, sfx: [['slide', 'slides', -.2], ['hiss', 'slides', .45], ['steps', 'door.', -.2]], cut: 'whip', pause: 0.5 },
    { id: 'invite',  say: 'His brother is getting married. In exactly thirty days. And Otis... is the best man.', hi: { MARRIED: '#ff8fc7', THIRTY: '#ff5d5d', BEST: '#ffd23f', MAN: '#ffd23f' }, sfx: [['ding', 'married.'], ['thud', 'thirty', -.05], ['scratch', 'best', -.25]] },
    { id: 'note',    say: '[softly] Then he reads the back. Save me a dance. Zoe.', hi: { ZOE: '#ff8fc7', DANCE: '#ff8fc7' }, sfx: [['whoosh', 'back.', -.2], ['sparkle', 'Zoe.']], pause: 0.35 },
    { id: 'zoe',     say: "[dreamy] Zoe. The girl he's liked since college. [deadpan] The girl he has never, ever spoken to.", hi: { ZOE: '#ff8fc7', NEVER: '#ff5d5d', EVER: '#ff5d5d' }, sfx: [['heart', .1], ['pop', 'never', -.1], ['sad', 'ever,', .1, .3]], cut: 'whip' },
    { id: 'mirror',  say: 'So Otis walks to the mirror, and tries his very best smile.', hi: { MIRROR: '#7fd8ff', SMILE: '#ffd23f' }, sfx: [['steps', 0], ['twinkle', 'smile.', .15]], cut: 'whip', pause: 0.45 },
    { id: 'crack',   say: '[deadpan] The mirror quits.', hi: { QUITS: '#ff5d5d' }, sfx: [['crack', 'quits.', -.05], ['meow', 'end', .45]], pause: 0.9 },
    { id: 'mission', say: '[excited] He has thirty days to become a brand new man. And you decide every single change!', hi: { THIRTY: '#ffd23f', DAYS: '#ffd23f', YOU: '#ff5d5d' }, sfx: [['boom', 'thirty', -.1], ['pop', 'you', -.05]], hudWord: 'thirty', cut: 'cut' },
    { id: 'buzz',    say: "[suspenseful] And then... his phone buzzes. It's Zoe. Video call tomorrow at six, to plan the wedding dance.", hi: { ZOE: '#ff8fc7', TOMORROW: '#ff5d5d', SIX: '#ff5d5d' }, sfx: [['vibrate', 'then...', .1], ['notif', "It's"], ['pop', 'Video'], ['pop', 'plan'], ['type', 'end', .05], ['send', 'end', .6]], cut: 'cut', pause: 0.9 },
    { id: 'see',     say: '[nervous] She is going to see him. And everything behind him.', hi: { SEE: '#ff5d5d', EVERYTHING: '#7fd8ff' }, sfx: [['gasp', .05], ['pop', 'him.'], ['pop', 'behind']], cut: 'whip' },
    { id: 'choice',  say: 'He only has time to fix one thing.', hi: { ONE: '#ffd23f' }, sfx: [['riser', 0]], cut: 'flash' },
    { id: 'optA',    say: 'HAIR: he finally faces a barber.', hi: { 'HAIR:': '#ffd23f' }, sfx: [['pop', 0]] },
    { id: 'optB',    say: 'Or ROOM: he cleans up this biohazard.', hi: { 'ROOM:': '#7fd8ff' }, sfx: [['pop', 'ROOM:']] },
    { id: 'outro',   say: 'Comment one word. The most voted word becomes day two. And every change... is forever.', hi: { ONE: '#ffd23f', WORD: '#ffd23f', FOREVER: '#ff5d5d' }, sfx: [['ding', 'forever.', .2]], tail: 2.4 },
  ],
};
