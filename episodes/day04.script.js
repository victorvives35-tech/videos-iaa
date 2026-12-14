// Day 4, "The Lease" (FLY won): narration, character lines, pauses, sound and transitions.
// Two standing rules from the client start here:
//   1. the first words of every episode are "This is Otis.", said over the strangest picture of the day (here: a fly in sunglasses
//      lands on his nose and serves him a contract);
//   2. the receipt is unmissable: within six seconds the viewer hears and SEES which day this is, what yesterday's choice was and what
//      was voted (yesterday's split screen comes back, HOODIE falls off the frame, FLY is stamped), and the consequence starts on the cut.
// What is different from Days 1-3 on purpose:
//   - the vote pays twice before it bites: the bodyguard keeps Chad at ten steps (as promised), then keeps Zoe at a broom's length
//     ("Nobody voted HOODIE"), then turns out to be the only one in the hoodie who can dance (problem one, and its absurd answer);
//   - problem two is not a smell and not Chad: the dance ends in a lift, and Otis cannot lift a broom;
//   - the vote is not about an object. After four days the count of words Otis has said to Zoe is still zero: TALK or GYM;
//   - the split screen is acted and the dividing line travels: each option takes the frame while it is explained.
// Every scene hands something to the next one: a look, a sound that starts early, an object, a matched shape.
(typeof window !== 'undefined' ? window : globalThis).EP = {
  id: 'day04', day: 4, daysLeft: 27, glow: [19, 19], hudFrom: 'recap', voteFrom: 'choice',
  lead: .42, takes: 2, /* take 1 is the one in use (python3 engine/audio.py voice day04 --take 1): the recogniser hears "a lease" as "Elise" in take 2 */ gaps: { dots: .32, sentence: .17, comma: .1, word: .1, tail: .1 }, logo: 'out', music: 'none', amb: 'bedroom',
  vox: {
    shades: ['chad', '[shrieking in panic, very high pitched] It has sunglasses!', { 'SUNGLASSES!': '#ff5d5d' }],
    planb: ['zoe', '[bright, cheerful] Plan B!'],
    lead: ['zoe', '[teasing, playful] Rob says you lead!'],
    right: ['zoe', '[amazed, delighted] Rob was right!'],
    got: ['chad', '[smug] I got her, bro.'],
    say: ['zoe', '[gently, encouraging] Otis? Say something!'],
    eep: ['otis', '!squeak'],
  },
  scenes: [
    // COLD OPEN: the tenant dives at the lens, lands on his nose (sunglasses already on) and unrolls a contract. No interface yet.
    { id: 'hook', nohud: 1, say: 'This is Otis.', pause: 0.1,
      sfx: [['buzz', 0, 0, .7], ['slap', .3, 0, .6], ['eyepop', .36, 0, .35], ['unroll', 'end', -.12, .7]] },
    // THE RECEIPT: yesterday's split screen is back. HOODIE falls off, FLY is stamped. The top bar arrives with "Day four".
    { id: 'recap', cut: 'flash', music: ['vote', .7], hudWord: 'Day', say: "Day four of thirty. Yesterday's vote: hoodie, or fly. You voted fly.", hi: { HOODIE: '#7fd8ff', FLY: '#9be564' }, pause: 0.12,
      sfx: [['rewind', 0, 0, .35], ['hudtick', 'Day', 0, .6], ['pop', 'hoodie', -.04, .5], ['pop', 'fly', -.04, .5], ['slidedown', 'You', -.05, .3], ['stamp', 'fly#2', -.08, .9], ['confirm', 'fly#2', .1, .7]] },
    // the consequence starts on the cut: we are back on his nose
    { id: 'lease', music: ['sneaky', .7], say: 'So the fly stays. With a lease. Clause one: the hoodie is never washed. Clause two: she is his bodyguard.', hi: { LEASE: '#9be564', NEVER: '#ff5d5d', BODYGUARD: '#9be564' }, pause: 0.45,
      sfx: [['unroll', 'With', -.34, .4], ['thump', 'With', .62, .4], ['swish', 'Clause', -.1, .5], ['buzz', 'Clause', .15, .25], ['thump', 'never', -.05, .6], ['scratch', 'washed', .12, .2], ['stamp', 'washed', .42, .8], ['meow', 'washed', .62, .3], ['buzz', 'Clause#2', -.1, .35], ['snap', 'Clause#2', .14, .4], ['ting', 'bodyguard', .1, .5], ['gulp', 'end', .25, .6]] },
    // noon. The studio is heard before it is seen; Zoe is already dancing with nobody
    { id: 'studio', cut: 'whip', dir: 'right', amb: 'studio', bridge: .4, music: 'romance', say: 'The first dance rehearsal. With Zoe, his crush. And Chad, her date.', hi: { ZOE: '#ff8fc7', CHAD: '#ff8a7a' }, pause: 0.2,
      sfx: [['step1', 'first', -.1, .6], ['step2', 'dance', .05, .6], ['swish', 'With', -.1, .5], ['step3', 'Zoe', .1, .5], ['squeak', 'crush', .15, .3], ['stomp', 'And', -.1, .6], ['boom', 'Chad', -.1, .5], ['stomp', 'date', .2, .7]] },
    // the vote pays: ten steps, counted on the floor
    { id: 'ten', music: ['tension', .75], say: 'Chad gets within ten steps.', hi: { TEN: '#9be564' }, pause: 2.75, drop: ['end', 0, 3.2],
      sfx: [['stomp', 'Chad', -.1, .6], ['stomp', 'within', .05, .6], ['snap', 'end', .1, .5], ['vox:shades', 'end', .38], ['run', 'end', 1.5, .6], ['thud', 'end', 2.45, .6]] },
    { id: 'works', music: 'main', say: 'The bodyguard works.', hi: { WORKS: '#9be564' }, pause: 0.4,
      sfx: [['fanfare', 'works', .3, .7], ['creak', 'end', .1, .4]] },
    // and bites: Zoe steps in for the first hold
    { id: 'bite', music: 'romance', say: 'A little too well. Nobody voted hoodie.', hi: { HOODIE: '#ff5d5d' }, pause: 1.75, drop: ['Nobody', -.15, 2.4],
      sfx: [['step1', 0, .1, .6], ['step2', 0, .34, .6], ['sniff', 'little', .08, .8], ['step3', 'well', .1, .5], ['step4', 'well', .32, .5], ['snap', 'Nobody', .02, .5], ['slidedown', 'voted', .0, .3], ['stamp', 'hoodie', .08, .7], ['sad', 'hoodie', .3, .4], ['meow', 'end', -.1, .4], ['hmm', 'end', .1, .4], ['ding', 'end', .4, .4], ['vox:planb', 'end', .42], ['run', 'end', 1.35, .5]] },
    // Zoe solves it
    { id: 'broom', music: 'main', say: 'So they rehearse at the length of a broom.', hi: { BROOM: '#ffd23f' }, pause: 0.5,
      sfx: [['swish', 0, .15, .6], ['slap', 'rehearse', -.05, .4], ['pop', 'broom', .1, .5], ['click', 'end', .26, .6], ['boombox', 'end', .28, .9]] },
    // problem one: the tape plays, and Rob's lie comes due
    { id: 'freeze', music: ['waltz', .8], say: 'One problem. Zoe thinks Otis can dance.', hi: { DANCE: '#ff8fc7' }, pause: 2.45,
      sfx: [['wobble', 'problem', .1, .4], ['gulp', 'Otis', .1, .6], ['vox:lead', 'end', .25], ['boing', 'end', 1.82, .4], ['thump', 'end', 2.04, .5], ['boing', 'end', 2.08, .4], ['thump', 'end', 2.3, .5]] },
    { id: 'extra', say: 'The lease covers security. Dancing costs extra.', hi: { EXTRA: '#ffd23f' }, pause: 1.25,
      sfx: [['unroll', 0, .1, .5], ['ting', 'security', .0, .4], ['tap1', 'Dancing', .0, .6], ['tap2', 'Dancing', .22, .6], ['tap3', 'costs', .1, .6], ['pop', 'extra', .02, .5], ['cloth', 'end', .05, .6], ['plink', 'end', .5, .8], ['buzz', 'end', .8, .4]] },
    // THE TWIST: the tenant can dance
    { id: 'dance', music: ['waltz', 1.15], say: 'One coin later, the tenant leads.', hi: { TENANT: '#9be564' }, pause: 4.05,
      sfx: [['slidedown', 'tenant', -.05, .35], ['cordpull', 'leads', .0, .7], ['gasp', 'leads', .12, .3], ['sparkle', 'leads', .3, .4], ['tap1', 'leads', 1.14, .5], ['tap2', 'leads', 1.5, .5], ['vox:right', 'end', 1.9], ['swoosh', 'end', 3.0, .5], ['sparkle', 'end', 3.2, .4]] },
    // problem two
    { id: 'lift', say: 'Then the dance needs a lift. Otis cannot lift a broom.', hi: { LIFT: '#ffd23f', BROOM: '#ff5d5d' }, pause: 0.75, drop: ['broom', .3, 3],
      sfx: [['swish', 'Then', -.1, .5], ['pop', 'needs', .0, .5], ['scratch', 'needs', .34, .15], ['creak', 'Otis', .0, .5], ['wobble', 'cannot', .0, .5], ['scratch', 'broom', .3, .5], ['thud', 'broom', .54, .8], ['clang', 'broom', .68, .35]] },
    { id: 'piano', music: 'none', say: 'Chad can lift the piano.', hi: { PIANO: '#ff8a7a' }, pause: 2.2,
      sfx: [['pianolift', 'lift', -.1, .9], ['meow', 'lift', .2, .35], ['vox:got', 'end', .15], ['sting:fail', 'end', 1.6, .4]] },
    // the count nobody was showing
    { id: 'zero', say: 'And in four days, Otis has said zero words to Zoe.', hi: { ZERO: '#ff5d5d' }, pause: 3.75,
      sfx: [['pop', 0, 0, .4], ['pop', 0, .12, .4], ['pop', 0, .34, .4], ['pop', 0, .56, .4], ['tick', 'Otis', .0, .4], ['bwomp', 'zero', .0, .5], ['vox:say', 'end', .2], ['heartbeat', 'end', 1.7, .5], ['gulp', 'end', 2.85, .6], ['vox:eep', 'end', 3.2, .9]] },
    // the vote
    { id: 'choice', cut: 'flash', say: 'So tomorrow, one thing changes.', sfx: [['riser', 0, 0, .4], ['pop', 'one', -.1, .5], ['pop', 'one', .25, .5]] },
    { id: 'optA', say: 'Talk. His first word to Zoe, ever.', hi: { TALK: '#ff8fc7' }, sfx: [['swish', 0, 0, .6], ['pop', 0, .1], ['bloop', 'first', .0, .5], ['heart', 'ever', .2, .35]] },
    { id: 'optB', say: 'Or gym. No words. Just muscles. Trainer: Chad.', hi: { GYM: '#ffd23f' }, sfx: [['swish', 0, 0, .6], ['pop', 'gym'], ['zip', 'No', .0, .6], ['boing', 'muscles', .05, .4], ['stomp', 'Trainer', .1, .5]] },
    { id: 'outro', say: 'One word. It is forever.', hi: { FOREVER: '#ff5d5d' }, pause: 0.1, sfx: [['swish', 0, 0, .5], ['ding', 'forever', .12, .5]] },
    // tomorrow, in one picture
    { id: 'tease', say: 'Tomorrow, the lift. And Chad is bringing backup.', hi: { LIFT: '#ffd23f', BACKUP: '#ff5d5d' }, tail: 1.95,
      sfx: [['whoosh', 0, 0, .5], ['sparkle', 'lift', .0, .35], ['door', 'And', -.1, .5], ['swish', 'bringing', .0, .5], ['twinkle', 'bringing', .12, .5], ['sting:danger', 'backup', .1, .5], ['click', 'backup', .62, .5], ['gulp', 'end', .25, .6], ['buzz', 'end', .55, .4], ['swish', 'end', 1.15, .45], ['swish', 'end', 1.75, .45]] },
  ],
};
