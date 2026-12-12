// Narration + timing cues for Day 1. Drawing lives in day01.art.js
(typeof window !== 'undefined' ? window : globalThis).EP = {
  id: 'day01', day: 1, daysLeft: 30, glow: [0, 0], hudFrom: 'mission',
  scenes: [
    { id: 'intro',    say: 'This is Otis.', hi: { OTIS: '#ffd23f' }, sfx: [['pop', 0.05]] },
    { id: 'days',     say: "Otis hasn't left his apartment in forty-one days.", hi: { 'FORTY-ONE': '#ff5d5d' }, sfx: [['tick', 'forty-one']] },
    { id: 'hoodie',   say: 'His hoodie has a pizza stain older than most of his friendships.', hi: { PIZZA: '#ff9f1c', STAIN: '#ff9f1c' }, sfx: [['splat', 'pizza']] },
    { id: 'hair',     say: 'His hair? Flies pay rent in there.', hi: { FLIES: '#9be564', RENT: '#9be564' }, sfx: [['buzz', 0.1]] },
    { id: 'cat',      say: 'Even his cat, Mister Biscuit, sleeps on the other side of the room.', hi: { BISCUIT: '#ffd23f' }, sfx: [['meow', 'cat,']] },
    { id: 'envelope', say: 'Then... an envelope slides under the door.', hi: { ENVELOPE: '#7fd8ff' }, sfx: [['slide', 'envelope']] },
    { id: 'invite',   say: "His brother's wedding. In exactly thirty days.", hi: { WEDDING: '#ff8fc7', THIRTY: '#ff5d5d' }, sfx: [['ding', 'wedding.']] },
    { id: 'note',     say: 'And on the back, a little note: Save me a dance. Zoe.', hi: { 'ZOE.': '#ff8fc7', DANCE: '#ff8fc7' }, sfx: [['whoosh', 'back,'], ['sparkle', 'Zoe.']] },
    { id: 'zoe',      say: "Zoe. The girl he's liked since college.", hi: { 'ZOE.': '#ff8fc7' }, sfx: [['heart', 0.1]] },
    { id: 'mirror',   say: 'Otis looks in the mirror.', hi: { MIRROR: '#7fd8ff' } },
    { id: 'crack',    say: 'The mirror cracks.', hi: { CRACKS: '#ff5d5d' }, sfx: [['crack', 'cracks.']] },
    { id: 'mission',  say: 'He has thirty days to become a brand new man...', hi: { THIRTY: '#ffd23f', DAYS: '#ffd23f' }, sfx: [['boom', 0.0]] },
    { id: 'you',      say: 'and YOU decide every single change.', hi: { YOU: '#ff5d5d' }, sfx: [['pop', 'YOU']] },
    { id: 'choice',   say: 'Day one. What does he fix first? Comment one word.', hi: { ONE: '#ffd23f', WORD: '#ffd23f' }, sfx: [['riser', 0.0]] },
    { id: 'optA', cut: 'soft',     say: 'HAIR: he finally faces the barber.', hi: { 'HAIR:': '#ffd23f' }, sfx: [['pop', 0.0]] },
    { id: 'optB', cut: 'soft',     say: 'Or ROOM: he cleans up this biohazard.', hi: { 'ROOM:': '#7fd8ff' }, sfx: [['pop', 'ROOM:']] },
    { id: 'outro', cut: 'soft',    say: 'The most voted word becomes day two. Every change is forever. You decide.', hi: { FOREVER: '#ff5d5d', 'DECIDE.': '#ffd23f' }, sfx: [['ding', 'decide.']], tail: 2.6 },
  ],
};
