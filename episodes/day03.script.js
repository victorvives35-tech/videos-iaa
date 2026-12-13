// Day 3, "The Smile" (TEETH won): narration, character lines, pauses, sound and transitions.
// Built after the client's notes on Day 1 and Day 2. What is different from those two on purpose:
//   - the cold open has NO narrator: the episode starts inside the loudest second of the day (the power wash), and the
//     first words are the receipt, as a punchline ("You voted TEETH.");
//   - no rewind and no long "professional" act: the dentist is 13 seconds, the story is the date;
//   - three problems that grow out of each other (the smell, the tenant, Chad) and a twist that turns problem two into the answer to
//     problem three; the vote is about that twist, and the last sentence opens tomorrow (the dance).
// Every scene hands something to the next one: a sound that continues, a look, a shape or an action that the next shot finishes.
// Pauses exist only where a character line or a physical beat fills them (the art says what plays in each one).
(typeof window !== 'undefined' ? window : globalThis).EP = {
  id: 'day03', day: 3, daysLeft: 28, glow: [8, 19], glowAt: 'white', hudFrom: 'tv', voteFrom: 'choice',
  lead: 1.45, takes: 3, gaps: { dots: .32, sentence: .17, comma: .1, word: .1, tail: .1 }, logo: 'out', music: 'none', amb: 'dentist',
  vox: {
    yell: ['otis', '!scream'],
    snort: ['zoe', '!chuckle'],
    wow: ['zoe', '[impressed, fast] Wow, your smile!'],
    pizza: ['zoe', '[suspicious, brisk] Do you smell... pizza?', { 'PIZZA?': '#ff9f1c' }],
    sup: ['chad', '[smug] Sup, little man.'],
    bug: ['chad', '[shrieking in panic, very high pitched] Bug! Bug! BUG!', { 'BUG!': '#ff5d5d' }],
  },
  // the decision screen (the art adds the pictures)
  vote: { q: 'WASH IT, OR WEAPONIZE IT?', next: 'DAY 4', end: 0,
    a: { word: 'HOODIE', col: '#7fd8ff', sub: 'Fresh smell. Fly evicted.' },
    b: { word: 'FLY', col: '#9be564', sub: 'Stink stays. Chad trembles.' } },
  scenes: [
    // COLD OPEN, no interface, no music, no narrator for 1.4 s: the jet, the cheeks, the scream. Then the receipt.
    { id: 'hook', nohud: 1, say: 'You voted TEETH.', hi: { TEETH: '#ffd23f' }, pause: 0.3,
      sfx: [['spray', 0, 0, .8], ['vox:yell', .04, 0, .9], ['spray', .7, 0, .7], ['splat', .78, 0, .5], ['splat', 1.12, 0, .4], ['spray', 'You', -.05, .3], ['boing', 'end', .1, .3]] },
    // same second, next room: the scream goes on through the wall (sound bridge), the cat deals with it
    { id: 'tv', cut: 'whip', dir: 'right', amb: 'waiting', say: 'Next door, Mister Biscuit turns up the TV.', hi: { TV: '#7fd8ff' }, pause: 0.55,
      sfx: [['spray', 0, 0, .2], ['scream', .12, 0, .2], ['drip', 'Mister', 0, .5], ['pop', 'turns', -.04, .5], ['jingle', 'turns', .1, .6], ['spray', 'up', 0, .2], ['pop', 'end', .06, .5], ['hudtick', 'end', .14], ['hudtick', 'end', .22], ['hudtick', 'end', .3], ['hudtick', 'end', .38], ['jingle', 'end', .16, .9], ['thud', 'end', .5, .7]] },
    // the jet stops: we cut back on the silence. The payoff of the vote; the first mirror that survives him
    { id: 'white', amb: 'dentist', music: ['triumph', .8], glowWord: 'sunglasses', say: 'One power wash later, the smile is so white, Doctor Pearl needs sunglasses.', hi: { WHITE: '#ffffff', SUNGLASSES: '#ffd23f' }, pause: 1.05, drop: [0, 0, 1.3],
      sfx: [['drip', .1, 0, .7], ['drip', .55, 0, .6], ['squeak', 'power', .05, .3], ['choir', 'smile', -.1, .5], ['twinkle', 'white', .0, .6], ['pop', 'sunglasses', -.06, .5], ['levelup', 'sunglasses', .3, .4], ['gasp', 'end', .1, .5], ['sparkle', 'end', .45, .4], ['run', 'end', .78, .5]] },
    // noon: the white of the smile becomes the sun (flash). The cafe is heard before it is seen.
    { id: 'cafe', cut: 'flash', amb: 'cafe', bridge: .5, music: 'main', say: 'Noon. Coffee with Zoe, his crush. Otis arrives a new man. In the same old hoodie.', hi: { ZOE: '#ff8fc7', HOODIE: '#ff5d5d' }, pause: 0.25, drop: ['In', -.1, 1.7],
      sfx: [['birds', 0, 0, .4], ['swish', 'Coffee', -.05, .5], ['step1', 'Otis', -.1, .7], ['step2', 'arrives', .1, .7], ['step3', 'new', -.05, .7], ['twinkle', 'man', .0, .5], ['squeak', 'man', .3, .3], ['sad', 'hoodie', .2, .5], ['creak', 'end', .1, .4]] },
    { id: 'works', music: 'romance', say: 'Otis smiles.', pause: 1.45,
      sfx: [['creak', 0, 0, .4], ['sparkle', 'smiles', .0, .45], ['vox:wow', 'end', .18], ['heart', 'end', 1.15, .4]] },
    // her habit is the problem: she leans in
    { id: 'four', say: 'It works. For four seconds.', hi: { FOUR: '#ff5d5d' }, pause: 1.0, drop: ['For', -.1, 2.6],
      sfx: [['slide', 'It', .2, .5], ['cloth', 'works', .15, .5], ['suspense', 'four', -.05, .3], ['sniff', 'end', .12, .9], ['sniff', 'end', .58, .9]] },
    // the unvoted hoodie bites: the smallest witness gets the close-up
    { id: 'faint', music: 'none', say: 'Then the table flower faints.', hi: { FAINTS: '#ff5d5d' }, pause: 2.05,
      sfx: [['poof', 'table', -.12, .5], ['slidedown', 'faints', -.05, .5], ['thump', 'faints', .45, .5], ['vox:pizza', 'end', .42], ['blink', 'end', .3, .4]] },
    // the narrator answers her question
    { id: 'stain', music: ['sneaky', .8], say: 'She does. It is from 2021.', hi: { '2021': '#ff9f1c' }, pause: 1.75,
      sfx: [['gulp', 'does', .15, .6], ['splat', '2021', .25, .35], ['swish', 'end', .2, .6], ['pop', 'end', .42, .4], ['zip', 'end', .95, .8], ['squeak', 'end', 1.3, .4], ['buzz', 'end', 1.35, .3]] },
    // problem two, and the set-up of the twist
    { id: 'fly', say: 'And the smell brings back an old tenant.', hi: { TENANT: '#9be564' }, pause: 1.3,
      sfx: [['buzz', 0, 0, .4], ['thump', 'brings', .1, .3], ['pop', 'tenant', .2, .5], ['plink', 'end', .1, .8], ['plink', 'end', .34, .7], ['plink', 'end', .56, .7], ['slap', 'end', .78, .7], ['twinkle', 'end', .95, .5], ['stomp', 'end', 1.12, .5]] },
    // problem three arrives as a sound (the first stomp is in the scene before), then as a shadow, then as a man
    { id: 'shadow', music: 'none', say: '[ominous] Then... a shadow.', pause: 0.35,
      sfx: [['stomp', 'Then', .25, .6], ['cup', 'Then', .4, .3], ['stomp', 'shadow', .3, .7], ['cup', 'end', .1, .3], ['suspense', 'a', -.1, .4]] },
    { id: 'chad', music: ['tension', .75], say: "This is Chad. Zoe's trainer. And her date to the wedding.", hi: { DATE: '#ff5d5d' }, pause: 1.75,
      sfx: [['boom', 'This', -.2, .6], ['squeak', 'Chad', .4, .5], ['squeak', 'Chad', .58, .5], ['mwah', "Zoe's", -.3, .6], ['snap', 'trainer', .28, .4], ['scratch', 'date', -.1, .45], ['tinkle', 'wedding', .45, .9], ['vox:sup', 'end', .5], ['crunch', 'end', .62, .8], ['slideup', 'end', 1.0, .4]] },
    // THE TWIST: problem two solves problem three
    { id: 'squeal', music: 'main', say: 'Chad lifts four hundred pounds. He cannot handle one fly.', hi: { FLY: '#9be564' }, pause: 3.2, drop: ['He', -.1, 2.6],
      sfx: [['swish', 'lifts', 0, .6], ['swish', 'hundred', 0, .6], ['buzz', 'He', -.25, .4], ['eyepop', 'one', -.1, .6], ['vox:bug', 'end', .2], ['thud', 'end', .42, .5], ['creak', 'end', 1.1, .7], ['wobble', 'end', 1.5, .5], ['buzz', 'end', 1.75, .35], ['vox:snort', 'end', 2.1, .8], ['ding', 'end', 2.85, .5], ['sting:love', 'end', 2.9, .5]] },
    // the vote
    { id: 'choice', cut: 'flash', say: "One hoodie. One smell. And Chad's only weakness.", hi: { WEAKNESS: '#ff5d5d' }, sfx: [['riser', 0, 0, .4]] },
    { id: 'optA', say: 'Hoodie. Wash it, and the fly moves out.', hi: { HOODIE: '#7fd8ff' }, sfx: [['pop', 0], ['sparkle', 'Wash', .1, .35], ['sad', 'moves', .3, .35]] },
    { id: 'optB', say: 'Or fly. Keep the stink, and the bodyguard.', hi: { FLY: '#9be564' }, sfx: [['pop', 'fly'], ['buzz', 'stink', .2, .35], ['wobble', 'bodyguard', .35, .4]] },
    { id: 'outro', say: 'One word. It is forever.', hi: { FOREVER: '#ff5d5d' }, pause: 0.2, sfx: [['ding', 'forever', .12, .5]] },
    // tomorrow, in one picture
    { id: 'tease', say: 'Tomorrow, Otis has to dance. Chad is coming.', hi: { DANCE: '#ff8fc7', CHAD: '#ff8a7a' }, tail: 2.3,
      sfx: [['cloth2', 0, 0, .5], ['gulp', 'dance', .2, .6], ['stomp', 'Chad', -.05, .5], ['crunch', 'end', .25, .7]] },
  ],
};
