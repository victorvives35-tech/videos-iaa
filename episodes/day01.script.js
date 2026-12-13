// Day 1 "The Envelope": narration, character lines, pauses, sound and interface data. [tags] only steer the voice.
// Drawing lives in day01.art.js. Source: series bible, section 6.
//
// REDONE TO THE DAY 3 STANDARD WITH THE SAME VOICE. The narration is a CUT of the delivered recording (take 1 of audio/day01.voice.json):
// whole sentences were removed and the silences tightened by /tmp/.../day01r/cut_voice.py (kept in the scratchpad of the redo; the cut ranges are recorded in audio/day01.timing.json, take.precut).
//   DO NOT RUN "python3 engine/audio.py voice day01": the text below no longer equals the cached take, so that command would GENERATE
//   a new take. audio/day01.voice.wav and audio/day01.timing.json are the pre-cut narration; "mix" and "check" work on them as they are.
//   Removed sentences: the whole scene `stain` ("His hoodie has a pizza stain older than most of his friendships.") and, in `outro`,
//   "The winner becomes day two.". Nothing was reordered, nothing was generated. `gaps` below documents what the cut used.
(typeof window !== 'undefined' ? window : globalThis).EP = {
  id: 'day01', day: 1, daysLeft: 30, glow: [0, 0], hudFrom: 'invite', voteFrom: 'choice', lead: 0.9, takes: 2, precut: 1,
  gaps: { dots: .4, sentence: .2, comma: .12, word: .12, tail: .12 },
  logo: 'out', amb: 'bedroom', music: 'none',
  vox: {
    eep: ['otis', '!squeak'],
    kitty: ['otis', '[coaxing, hopeful] Here, kitty...'],
    me: ['otis', '[squeaking, voice cracks] Me?!', { 'ME?!': '#ff5d5d' }],
    sorry: ['otis', '[tiny, quiet, guilty] Sorry.'],
    biscuit: ['otis', '[horrified, shouting] BISCUIT!', { 'BISCUIT!': '#ff5d5d' }],
  },
  // the decision: the art draws a full-frame split (HAIR | ROOM); these are the two words and the tease of the end card
  vote: { q: 'WHAT GETS FIXED BEFORE SIX?', next: 'DAY 2',
    a: { word: 'HAIR', col: '#ff9f1c', sub: 'He faces a barber.' },
    b: { word: 'ROOM', col: '#7fd8ff', sub: 'He cleans the biohazard.' } },
  scenes: [
    // COLD OPEN (0.9 s without narrator): the envelope shoots in under the door; a man in a colander leaves the frame screaming.
    { id: 'hook', nohud: 1, say: 'This man is hiding from an envelope. [deadpan] The envelope is winning.', hi: { 'ENVELOPE': '#ffd23f', 'WINNING': '#ff5d5d' },
      sfx: [['slide', 0, 0, .8], ['vox:eep', .3, 0, .9], ['whoosh', .34, 0, .5], ['clang', .84], ['wobble', 'hiding', .12, .3], ['heartbeat', 'from', .05, .5], ['thump', 'The', -.3, .35], ['sting:button', 'end', .1], ['meow', 'end', .3, .5]], pause: .8 },
    // cut on action: he ducked behind the boxes, he crawls out of them
    { id: 'days', nohud: 1, music: 'sneaky', say: 'He has not gone outside in forty-one days.', hi: { 'FORTY-ONE': '#ff5d5d' },
      sfx: [['cloth', .02, 0, .5], ['cloth2', 'not', 0, .4], ['cloth', 'outside', .05, .4], ['swish', 'in', -.12, .5], ['tick', 'forty-one', 0], ['tick', 'forty-one', .16], ['tick', 'forty-one', .32], ['swish', 'end', -.3, .5], ['squeak', 'end', .16, .4], ['pop', 'end', .36], ['gasp', 'end', .56, .5]], pause: .95 },
    // push-in: he flops back toward the lens and the move carries on into the mop
    { id: 'fly', nohud: 1, say: 'A fly lives in his hair. She pays rent.', hi: { 'FLY': '#9be564', 'RENT': '#ffd23f' },
      sfx: [['thump', .08, 0, .4], ['buzz', 'fly', -.25, .4], ['key', 'hair.', .1, .5], ['plink', 'end', .1], ['plink', 'end', .32], ['plink', 'end', .52], ['ding', 'end', .74, .45], ['cloth2', 'end', 1.0, .4]], pause: 1.2 },
    // the coin goes into the pocket; the cat has watched all of it from six steps away. THE PAW pushes the story.
    { id: 'cat', nohud: 1, say: 'Mister Biscuit, his cat, keeps a safe distance.', hi: { 'SAFE': '#7fd8ff', 'DISTANCE': '#7fd8ff' },
      sfx: [['pop', 'Mister', -.1, .35], ['sniff', 'cat,', .1, .35], ['vox:kitty', 'end', .1], ['meow', 'end', 1.45, .45], ['slide', 'end', 1.55, .7], ['thump', 'end', 1.93, .35], ['gulp', 'end', 2.06]], pause: 2.3 },
    // match cut: the envelope at his shoe is the envelope in the tongs
    { id: 'invite', hudWord: 'thirty', say: 'His brother Rob is getting married. In exactly thirty days. And the best man... is Otis.', hi: { 'THIRTY': '#ff5d5d', 'BEST': '#ffd23f', 'MAN': '#ffd23f' }, drop: ['man...', .25, 1.6],
      sfx: [['snap', .4], ['pop', .46, 0, .5], ['ding', 'married.', .12, .4], ['thud', 'thirty', .02, .5], ['scratch', 'man...', .28, .45], ['boing', 'end', .02, .5], ['vox:me', 'end', .2], ['slidedown', 'end', .8, .4], ['crunch', 'end', 1.14], ['tumble', 'end', 1.22, .5], ['thud', 'end', 1.52, .5], ['meow', 'end', 1.74, .45]], pause: 1.95 },
    // object wipe: the falling card covers the lens and uncovers the top shot
    { id: 'note', music: 'romance', drop: [0, 0, 2.4], say: '[softly] Then he reads the back. Save me a dance? Zoe.', hi: { 'DANCE': '#ff8fc7', 'ZOE': '#ff8fc7' },
      sfx: [['whoosh', 0, 0, .4], ['cloth', 'reads', -.1, .4], ['sparkle', 'end', .05, .5], ['heart', 'end', .3, .5]], pause: .9 },
    // his eyes go up to the wall: what he is looking at
    { id: 'zoe', say: 'Zoe. The maid of honor. His college crush. [deadpan] They have never spoken.', hi: { 'ZOE': '#ff8fc7', 'CRUSH': '#ff8fc7', 'NEVER': '#ff5d5d' }, drop: ['They', -.1, 1.9],
      sfx: [['swish', 0, 0, .5], ['pop', 'Zoe.', .22, .4], ['cloth', 'maid', -.05, .4], ['heart', 'crush.', .1, .35], ['pop', 'crush.', .4, .4], ['sad', 'end', .1, .45], ['hmm', 'end', .52, .5]], pause: .8 },
    // he strides out of the bedroom to the right and into the bathroom from the left (the tap is heard before the cut)
    { id: 'mirror', cut: 'whip', dir: 'right', amb: 'bathroom', bridge: .45, music: 'none', say: 'So Otis practices his best smile.', hi: { 'SMILE': '#ffd23f' },
      sfx: [['steps', 0, 0, .45], ['squeak', 'practices', -.1, .4], ['drumroll<', 'end', .56, .35], ['twinkle', 'end', .08, .5], ['splat', 'end', .5, .5]], pause: 1.0 },
    // no cut: the held shot simply breaks
    { id: 'crack', say: '[deadpan] The mirror quits.', hi: { 'QUITS': '#ff5d5d' },
      sfx: [['crack', 'quits.', .02], ['tinkle', 'end', .4], ['vox:sorry', 'end', .8], ['meow', 'end', 1.42, .45], ['vibrate', 'end', 1.8, .6]], pause: 2.0 },
    // sound bridge: the buzz starts over the witnesses
    { id: 'buzz', music: 'tension', say: "[suspenseful] Then his phone buzzes. It's Zoe. Video call, tomorrow at six, to plan the wedding dance.", hi: { 'ZOE': '#ff8fc7', 'SIX': '#ff5d5d' },
      sfx: [['vibrate', 0, 0, .6], ['boing', 'buzzes.', .1, .35], ['notif', "It's", -.12, .5], ['pop', 'Zoe.', .25, .35], ['notif', 'Video', -.12, .45], ['pop', 'six,', .2, .35], ['slidedown', 'plan', 0, .4], ['heartbeat', 'wedding', 0, .5]] },
    { id: 'excuse', say: 'Otis types an excuse. He has hundreds.', hi: { 'EXCUSE': '#ffd23f', 'HUNDREDS': '#ff5d5d' },
      sfx: [['type', 'types', -.05, .5], ['bloop', 'excuse.', .3], ['type', 'He', -.05, .5], ['bloop', 'end', .12], ['suspense', 'end', .2, .5]], pause: .75 },
    // the drone cuts to silence as the paw comes down
    { id: 'paw', drop: [0, 0, 4.6], say: 'Mister Biscuit sends a different answer.', hi: { 'BISCUIT': '#ffb86b', 'DIFFERENT': '#ffd23f' },
      sfx: [['pop', 'sends', .05, .5], ['send', 'sends', .3], ['eyepop', 'end', .3, .5], ['vox:biscuit', 'end', .5], ['notif', 'end', 1.6], ['sparkle', 'end', 1.75, .3], ['purr', 'end', 2.15, .7]], pause: 2.75 },
    // the confetti of her answer bursts out of the phone and wipes to the bedroom
    { id: 'mission', cut: 'flash', amb: 'bedroom', bridge: .3, music: 'main', say: '[excited] Thirty days to become a brand new man. And you decide every change.', hi: { 'THIRTY': '#ff5d5d', 'YOU': '#ffd23f' },
      sfx: [['boom', 'Thirty', 0, .45], ['squeak', 'days', .05, .35], ['bwomp', 'man.', .2], ['pop', 'you', -.05, .4], ['slidedown', 'end', .1, .5], ['thud', 'end', .48, .5]], pause: .7 },
    // match on the fall: he drops out of frame there and into the desk chair here
    { id: 'see', say: 'Tomorrow, Zoe sees him. And everything behind him.', hi: { 'SEES': '#ff8fc7', 'EVERYTHING': '#ff5d5d' },
      sfx: [['creak', .05, 0, .5], ['pop', 'sees', -.05, .35], ['squeak', 'everything', -.1, .35], ['wobble', 'end', .25, .5], ['tick', 'end', .6]], pause: .85 },
    // the webcam picture freezes and tears in two
    { id: 'choice', cut: 'flash', say: 'He has time to fix one thing.', hi: { 'ONE': '#ffd23f' }, sfx: [['shutter', 0, 0, .5], ['riser', .1, 0, .4], ['pop', 'one', -.25, .45], ['pop', 'one', -.1, .45]] },
    { id: 'optA', say: 'HAIR: he finally faces a barber.', hi: { 'HAIR:': '#ff9f1c' }, sfx: [['swish', .1, 0, .45], ['snap', 'finally', 0, .4], ['crunch', 'finally', .34, .6], ['whoosh', 'finally', .5, .4], ['squeak', 'barber.', -.05, .4], ['gulp', 'barber.', .55, .4]] },
    { id: 'optB', say: 'Or ROOM: he cleans up this biohazard.', hi: { 'ROOM:': '#7fd8ff' }, sfx: [['pop', 'ROOM:'], ['squeak', 'cleans', 0, .35], ['wobble', 'biohazard.', .3, .4]] },
    { id: 'outro', say: 'Comment one word. Every change is forever. Zoe calls at six.', hi: { 'ONE': '#ffd23f', 'WORD': '#ffd23f', 'FOREVER': '#ff5d5d', 'SIX': '#ff5d5d' },
      sfx: [['pop', .1, 0, .4], ['ding', 'forever.', 0, .5], ['vibrate', 'end', .2, .5], ['notif', 'end', .5, .6], ['eyepop', 'end', .8, .5], ['slidedown', 'end', 1.9, .35]], tail: 3.1 },
  ],
};
