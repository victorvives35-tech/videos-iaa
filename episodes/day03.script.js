// Day 3, "The Smile" (TEETH won): narration, character lines, pauses, sound and transitions. Story source: the series bible, section 8.
// Pauses exist only where a character line or a physical beat fills them (the art says what plays in each one).
// Two lines moved inside their scene so they play in the pause after the narration (the narrator never talks over a character):
// "Do you smell... pizza?" follows "Nobody voted HOODIE.", and "Sup, little man." (with the handshake) follows "her date to the wedding".
(typeof window !== 'undefined' ? window : globalThis).EP = {
  id: 'day03', day: 3, daysLeft: 28, glow: [8, 19], glowAt: 'white', hudFrom: 'voted', voteFrom: 'choice',
  lead: 0.35, takes: 2, gaps: { dots: .36, sentence: .2, comma: .15, tail: .12 }, sting: 1, logo: 'out', music: 'none', amb: 'dentist',
  vox: {
    interesting: ['pearl', '[flat, calm, unimpressed] Interesting.'],
    legal: ['otis', '[scared, squeaky, fast] Is that legal?!', { 'LEGAL?!': '#ff5d5d' }],
    yell: ['otis', '!scream'],
    snort: ['zoe', '!chuckle'],
    wow: ['zoe', '[impressed, fast] Wow, your smile!'],
    pizza: ['zoe', '[suspicious, brisk] Do you smell... pizza?', { 'PIZZA?': '#ff9f1c' }],
    sup: ['chad', '[smug] Sup, little man.'],
    bug: ['chad', '[shrieking in panic, very high pitched] Bug! Bug! BUG!', { 'BUG!': '#ff5d5d' }],
  },
  // the decision screen (the art adds the pictures)
  vote: { q: 'WASH IT, OR WEAPONIZE IT?', next: 'DAY 4',
    a: { word: 'HOODIE', col: '#7fd8ff', sub: 'Fresh smell. Fly evicted.' },
    b: { word: 'FLY', col: '#9be564', sub: 'Stink stays. Chad trembles.' } },
  scenes: [
    // cold open, no interface, no music: the grin in the goggles, the raincoat, the zip
    { id: 'hook', nohud: 1, say: 'This dentist just put on a raincoat.', hi: { RAINCOAT: '#ffd23f' }, pause: 0.65,
      sfx: [['twinkle', .02, 0, .5], ['splat', .3, 0, .45], ['click', 'This', -.12, .7], ['cloth2', 'put', -.05, .6], ['zip', 'raincoat', .12, .9], ['snap', 'end', .3, .6], ['boing', 'end', .5, .3], ['gulp', 'end', .62, .6], ['click', 'end', 1.0, .8]] },
    // the receipt; the chair drops flat; her tools in one perfect line
    { id: 'voted', say: 'Day three. You voted TEETH. Doctor Pearl has fixed smiles for twenty years.', hi: { TEETH: '#ffd23f', TWENTY: '#7fd8ff' }, hudWord: 'Day', pause: 0.25,
      music: ['sneaky', .85],
      sfx: [['slidedown', 'voted', -.1, .5], ['thump', 'TEETH', .3, .4], ['creak', 'Doctor', -.1, .4], ['ting', 'fixed', 0, .6], ['ting', 'for', -.02, .6], ['ting', 'years', .02, .6], ['tick', 'end', .1, .5]] },
    // inside the mouth
    { id: 'yellow', cut: 'zoom', from: [470, 860], to: [540, 900], say: 'Tooth one: yellow. Tooth two: also yellow. Her tiny mirror quits.', hi: { YELLOW: '#ffd23f', QUITS: '#ff5d5d' }, pause: 0.5,
      sfx: [['ting', 'one', .05, .7], ['ting', 'two', .05, .7], ['squeak', 'tiny', -.05, .35], ['crack', 'quits', .02, .9], ['tinkle', 'end', .3, .8], ['boing', 'end', .55, .3], ['click', 'end', .85, .8]] },
    { id: 'popcorn', say: 'Tooth three is popcorn. From last summer.', hi: { POPCORN: '#ffd23f', SUMMER: '#ff9f1c' }, pause: 1.25, drop: ['popcorn', -.05, 1.1],
      sfx: [['squeak', 'three', .05, .6], ['scratch', 'popcorn', -.08, .4], ['pop', 'From', -.12, .5], ['harp', 'last', -.05, .3], ['clink', 'end', .18, .9], ['vox:interesting', 'end', .5], ['boing', 'end', 1.42, .3]] },
    // loop 1 closes: this is what the raincoat was for
    { id: 'washer', music: ['tension', .8], say: 'So she fetches the power washer.', hi: { POWER: '#7fd8ff', WASHER: '#7fd8ff' }, pause: 1.3,
      sfx: [['step1', .05], ['step2', .3], ['step3', .55], ['squeak', 'fetches', .25, .4], ['squeak', 'the', .0, .4], ['trimmer', 'washer', .15, .5], ['vox:legal', 'end', .45], ['snap', 'end', 1.75, .8]] },
    { id: 'scream', music: 'none', say: '[amused] Otis screams.', hi: { SCREAMS: '#ff5d5d' }, pause: 0.7,
      sfx: [['spray', 0, 0, .8], ['spray', 'end', 0, .8], ['vox:yell', 'end', .05, .8], ['spray', 'end', 1.0, .7]] },
    // same moment, next room
    { id: 'tv', cut: 'whip', dir: 'right', amb: 'waiting', say: 'Next door, Mister Biscuit turns up the TV.', hi: { BISCUIT: '#ffb86b', TV: '#7fd8ff' }, pause: 0.75,
      sfx: [['spray', 0, 0, .22], ['scream', .1, 0, .2], ['pop', 'turns', -.02, .5], ['jingle', 'turns', .12, .6], ['spray', 'up', 0, .22], ['pop', 'end', .12, .5], ['hudtick', 'end', .2], ['hudtick', 'end', .3], ['hudtick', 'end', .4], ['hudtick', 'end', .5], ['hudtick', 'end', .6], ['jingle', 'end', .25, .9], ['scream', 'end', .3, .3], ['thud', 'end', .92, .7], ['meow', 'end', 1.2, .5]] },
    // the payoff of the vote
    { id: 'white', cut: 'dip', col: '#ffffff', amb: 'dentist', music: ['triumph', .8], glowWord: 'nineteen', say: 'One hour later: a smile so white, Doctor Pearl needs sunglasses. Glow-up: nineteen percent!', hi: { WHITE: '#ffffff', SUNGLASSES: '#ffd23f', NINETEEN: '#9be564' }, pause: 0.9,
      sfx: [['tick', 0, 0, .5], ['drip', 'later', .1, .5], ['choir', 'smile', -.1, .5], ['twinkle', 'white', .05, .6], ['pop', 'sunglasses', -.05, .5], ['levelup', 'nineteen', 0, .5], ['cloth', 'end', .2, .7], ['tap1', 'end', .78, 1.1], ['tap2', 'end', 1.08, 1.1], ['run', 'end', 1.35, .5]] },
    // noon: the cafe
    { id: 'cafe', cut: 'flash', amb: 'cafe', music: 'main', say: 'Noon. Coffee with his crush, Zoe. Otis arrives a new man. [deadpan] In the same old hoodie.', hi: { NOON: '#ffd23f', ZOE: '#ff8fc7', HOODIE: '#ff5d5d' }, pause: 0.5, drop: ['In', -.1, 1.9],
      sfx: [['birds', 0, 0, .4], ['step1', 'Coffee', 0, .7], ['step2', 'his', .05, .7], ['step3', 'Zoe', .1, .7], ['step4', 'Otis', .05, .7], ['twinkle', 'new', .0, .5], ['ding', 'man', .25, .35], ['sad', 'hoodie', .25, .5], ['pop', 'end', .45, .4], ['buzz', 'end', .55, .3]] },
    { id: 'works', music: 'romance', say: 'Zoe sits down. Otis smiles. It works.', hi: { ZOE: '#ff8fc7', WORKS: '#9be564' }, pause: 1.75,
      sfx: [['squeak', 'Zoe', .1, .4], ['creak', 'sits', .1, .4], ['sparkle', 'smiles', .1, .45], ['vox:wow', 'end', .28], ['heart', 'end', 1.55, .4], ['cloth', 'end', 2.0, .6]] },
    { id: 'lean', say: 'Zoe leans in. [uneasy] And sniffs.', hi: { SNIFFS: '#9be564' }, pause: 0.7, drop: ['And', -.15, 2.4],
      sfx: [['slide', 0, 0, .5], ['swish', 'leans', -.05, .5], ['suspense', 'And', -.1, .35], ['sniff', 'end', .1, .9], ['sniff', 'end', .75, .9]] },
    // the unvoted HOODIE bites
    { id: 'faint', music: 'none', say: 'The table flower faints. [deadpan] Nobody voted HOODIE.', hi: { FAINTS: '#ff5d5d', HOODIE: '#ff5d5d' }, pause: 2.7,
      sfx: [['poof', 'table', -.1, .5], ['slidedown', 'faints', -.05, .5], ['thump', 'faints', .5, .5], ['sad', 'HOODIE', .35, .45], ['vox:pizza', 'end', .55], ['sniff', 'end', 2.25, .7], ['pop', 'end', 2.75, .5], ['zip', 'end', 3.15, .8], ['squeak', 'end', 3.4, .5]] },
    { id: 'fly', music: ['sneaky', .8], say: 'And an old tenant moves back in.', hi: { TENANT: '#9be564' }, pause: 0.9,
      sfx: [['buzz', 0, 0, .4], ['pop', 'tenant', .25, .5], ['plink', 'moves', .1, .8], ['plink', 'back', .05, .7], ['plink', 'end', .05, .7], ['slap', 'end', .42, .7], ['twinkle', 'end', .62, .5], ['ding', 'end', .95, .35]] },
    // the music cuts
    { id: 'shadow', music: 'none', say: '[ominous] Then... a shadow.', hi: { SHADOW: '#b08be0' }, pause: 0.5,
      sfx: [['stomp', 'Then', .1, .6], ['swish', 'Then', .45, .5], ['stomp', 'shadow', .35, .7], ['cup', 'end', .3, .25], ['suspense', 'end', .1, .4]] },
    { id: 'chad', music: ['tension', .75], say: "This is Chad. Zoe's trainer. And her date to the wedding.", hi: { CHAD: '#ff8a7a', DATE: '#ff5d5d' }, pause: 1.5,
      sfx: [['boom', 'This', -.2, .6], ['squeak', 'Chad', .42, .5], ['squeak', 'Chad', .6, .5], ['mwah', "Zoe's", -.28, .6], ['snap', 'trainer', .3, .4], ['scratch', 'date', -.1, .45], ['tinkle', 'end', .2, .9], ['vox:sup', 'end', .55], ['crunch', 'end', 1.55, .8], ['slideup', 'end', 1.7, .4]] },
    // THE TWIST
    { id: 'squeal', music: 'main', say: 'Chad lifts four hundred pounds. [deadpan] Chad cannot handle one fly.', hi: { ONE: '#9be564', FLY: '#9be564' }, pause: 2.8, drop: ['Chad#2', -.1, 2.6],
      sfx: [['swish', 'lifts', 0, .6], ['swish', 'hundred', 0, .6], ['buzz', 'Chad#2', -.2, .4], ['eyepop', 'one', -.1, .6], ['vox:bug', 'end', .22], ['thud', 'end', .5, .5], ['creak', 'end', 1.35, .7], ['wobble', 'end', 1.7, .5], ['buzz', 'end', 2.0, .35], ['vox:snort', 'end', 2.45, .8], ['ding', 'end', 3.3, .5], ['sting:love', 'end', 3.35, .5]] },
    // the vote
    { id: 'choice', cut: 'flash', say: "One hoodie. One terrible smell. And Chad's only weakness.", hi: { SMELL: '#9be564', WEAKNESS: '#ff5d5d' }, sfx: [['riser', 0, 0, .4]] },
    { id: 'optA', say: 'HOODIE: he washes it. Zoe breathes. The fly moves out.', hi: { 'HOODIE:': '#7fd8ff' }, sfx: [['pop', 0], ['sparkle', 'washes', .1, .35], ['sad', 'moves', .3, .35]] },
    { id: 'optB', say: 'Or FLY: he keeps the stink, and his tiny bodyguard.', hi: { 'FLY:': '#9be564' }, sfx: [['pop', 'FLY:'], ['buzz', 'stink', .2, .35], ['wobble', 'bodyguard', .35, .4]] },
    { id: 'outro', say: 'Comment one word. Every change is forever. Dance rehearsal is tomorrow. And Chad is coming.', hi: { ONE: '#ffd23f', WORD: '#ffd23f', FOREVER: '#ff5d5d', CHAD: '#ff8a7a' },
      sfx: [['ding', 'forever', .12, .5], ['stomp', 'Chad', -.05, .5], ['crunch', 'end', .3, .7], ['buzz', 'end', .7, .3]], tail: 2.4 },
  ],
};
