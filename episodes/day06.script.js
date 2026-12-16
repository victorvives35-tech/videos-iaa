// Day 6, "Hot Yoga" (YOGA won): narration, character lines, pauses, sound and transitions. ARCADE FORMAT, like Day 5.
// Standing rules kept: the first words are "This is Otis." over the strangest picture of the day (tree pose, both arms locked up,
// the hoodie steaming like a dumpling, the bodyguard on his nose with Chad's swatter); within six seconds the viewer hears and sees the
// day (6 of 30, 25 left) and what was voted (YOGA, stamped over a CRACK / YOGA slot machine).
// The story, one cause at a time:
//   arms locked up = the perfect pose (Zoe teaches the class: "Perfect, Otis!")  ->  the room is 105 degrees and the hoodie has not been
//   washed since 2021: it cooks  ->  he cannot take it off, his hands are up there  ->  "Nobody voted CRACK": two seconds with Chad,
//   against sixty minutes in the oven (the cost, on two clocks)  ->  the bodyguard fans him with Chad's swatter, which blows the smell over
//   the class: rows two, three and four drop like dominoes ("Ooh! Corpse pose!")  ->  Chad holds his breath, then sees who has his
//   swatter  ->  he climbs the nearest tree (tree pose)  ->  under Chad's weight the shoulders CRACK: the arms come down (unexpected
//   fix, and the option nobody voted is delivered anyway, with Chad's bill)  ->  Zoe comes over, leans in, sniffs: "Otis... is that
//   your hoodie?" She knows.  ->  WASH (the laundromat; the tenant will not move out) or BURN (gone forever; so is the fly's home).
// MONEY: -$584.00 at the start (Day 5). Today: the hot class -$25 -> -$609.00, Chad's crack -$60 -> -$669.00.
// GLOW-UP: 25% -> 28% (Zoe calls the posture perfect) -> 33% (the arms work again).
(typeof window !== 'undefined' ? window : globalThis).EP = {
  id: 'day06', day: 6, daysLeft: 25, format: 'arcade', voteFrom: 'choice',
  score: { days: 25, money: -584, glow: 25, events: [
    { at: 'day', word: 'class!', t: .1, money: -609, note: '-$25 HOT CLASS' },
    { at: 'perfect', word: 'up.', t: .7, glow: 28, note: '+3% POSTURE' },
    { at: 'crack', word: 'down!', t: .05, glow: 33 },
    { at: 'bill', word: 'anyway.', t: 1.51, money: -669, note: '-$60 CHAD' },
  ] },
  lead: .3, takes: 2, voice: { speed: 1.2 }, gaps: { dots: .28, sentence: .14, comma: .1, word: .1, tail: .1 }, logo: 'out', music: 'main', amb: 'yoga',
  vox: {
    perfect: ['zoe', '[warm, impressed] Perfect, Otis!', { 'OTIS!': '#ff8fc7' }],
    corpse: ['zoe', '[delighted] Ooh! Corpse pose!'],
    bug: ['chad', '[shrieking in panic, very high pitched] Bug! Bug!', { 'BUG!': '#ff5d5d' }],
    sixty: ['chad', '[smug, out of breath] Sixty bucks, little man.', { SIXTY: '#ff5d5d' }],
    hoodie: ['zoe', '[slowly, realizing] Otis... is that your hoodie?', { 'HOODIE?': '#ff5d5d' }],
    eep: ['otis', '!squeak'],
  },
  scenes: [
    // COLD OPEN: tree pose, arms locked up, the hoodie steaming, the tenant on his nose with the swatter
    { id: 'hook', say: 'This is Otis.', pause: 0.25,
      sfx: [['sizzle', 0, .02, .45], ['buzz', 0, .3, .3], ['wobble', 'Otis', .1, .5]] },
    // THE RECEIPT: CRACK / YOGA roll in the slot, YOGA is stamped
    { id: 'chose', cut: 'flash', cap: 'mid', music: 'none', say: '[excited] And yesterday, you guys chose... yoga!', hi: { 'YOGA!': '#62e07a', CHOSE: '#ffd23f' }, pause: 0.85,
      sfx: [['swish', 0, 0, .5], ['drumroll<', 'yoga', -.02, .4], ['stamp', 'yoga', 0, .9], ['popper', 'yoga', .05, .6], ['gong', 'yoga', .12, .55]] },
    // the consequence, straight away: the class, the teacher, the fee
    { id: 'day', music: 'main', say: "Day six. Zoe's hot yoga class!", hi: { SIX: '#ffd23f', "ZOE'S": '#ff8fc7', 'CLASS!': '#ff9f1c' }, pause: 0.2,
      sfx: [['hudtick', 'Day', 0, .6], ['pop', 'six', 0, .4], ['sparkle', "Zoe's", .05, .3], ['kaching', 'class', .12, .5], ['fill', 'class', .18, .3]] },
    // the vote pays first: arms stuck up is exactly the pose
    { id: 'perfect', music: 'romance', say: 'Good news! His arms are still stuck up.', hi: { 'NEWS!': '#9be564', 'UP.': '#ffd23f' }, pause: 1.95,
      sfx: [['pop', 'Good', 0, .4], ['boing', 'stuck', .05, .35], ['vox:perfect', 'end', .12], ['sparkle', 'end', .5, .45], ['levelup', 'end', .75, .35]] },
    // problem one: the room is an oven
    { id: 'heat', music: 'tension', cap: 'low', say: "[ominous] Bad news. It's a hundred and five degrees in here.", hi: { 'BAD': '#ff5d5d', HUNDRED: '#ff5d5d', FIVE: '#ff5d5d', DEGREES: '#ff9f1c' }, pause: 0.15,
      sfx: [['bwomp', 'Bad', 0, .4], ['slideup', 'hundred', -.1, .5], ['ding', 'degrees', .05, .35], ['drip', 'here', .1, .5]] },
    { id: 'cook', cap: 'low', say: 'And the hoodie... starts to cook.', hi: { HOODIE: '#9be564', 'COOK.': '#ff5d5d' }, pause: 0.55,
      sfx: [['sizzle', 'hoodie', 0, .6], ['kettle', 'cook', -.1, .45], ['sniff', 'end', .3, .5]] },
    // the arms make it worse: he cannot get it off
    { id: 'reach', cap: 'low', say: "He can't even take it off.", hi: { 'OFF.': '#ff5d5d' }, pause: 0.75,
      sfx: [['strain', 'take', 0, .45], ['squeak', 'off', .05, .4], ['wobble', 'end', .15, .45], ['thump', 'end', .62, .5]] },
    // THE BILL: what the option nobody voted would have cost
    { id: 'nobody', cut: 'flash', cap: 'low', music: 'none', say: 'Nobody voted crack. It takes two seconds. This class takes sixty minutes.', hi: { 'CRACK.': '#5db8ff', TWO: '#5db8ff', 'SECONDS.': '#5db8ff', SIXTY: '#ff5d5d', 'MINUTES.': '#ff5d5d' }, pause: 0.2,
      sfx: [['stamp', 'crack', .0, .8], ['crack2', 'crack', .12, .45], ['tick', 'two', 0, .5], ['ding', 'seconds', .1, .35], ['sad', 'minutes', .1, .35]] },
    // problem two: the bodyguard helps
    { id: 'fan', music: 'sneaky', say: "So the bodyguard helps. Chad's swatter makes a great fan!", hi: { BODYGUARD: '#9be564', SWATTER: '#ff5d5d', 'FAN!': '#ffd23f' }, pause: 0.2,
      sfx: [['buzz', 'bodyguard', -.05, .4], ['zip', 'helps', 0, .45], ['swish', 'fan', -.15, .55], ['swish', 'fan', .2, .55], ['swish', 'end', .3, .5]] },
    { id: 'wave', say: 'Great for Otis. Terrible for row two.', hi: { 'GREAT': '#9be564', TERRIBLE: '#ff5d5d', 'TWO.': '#ff5d5d' }, pause: 0.15,
      sfx: [['swish', 'Great', 0, .45], ['swish', 'Terrible', -.2, .45], ['sniff', 'Terrible', .1, .45], ['flop', 'two', .15, .8]] },
    { id: 'rows', say: 'And row three. And row four.', hi: { 'THREE.': '#ff5d5d', 'FOUR.': '#ff5d5d' }, pause: 3.15,
      sfx: [['flop', 'three', .1, .8], ['flop', 'four', .1, .8], ['run', 'end', -.45, .4], ['vox:corpse', 'end', .14], ['stamp', 'end', 2.82, .5]] },
    // problem three: Chad, the swatter's owner
    { id: 'chad', music: 'tension', say: 'Chad holds his breath. Then he sees who has his swatter.', hi: { 'BREATH.': '#5db8ff', 'SWATTER.': '#ff5d5d' }, pause: 1.6,
      sfx: [['gulp', 'holds', 0, .5], ['buzz', 'sees', -.1, .45], ['eyepop', 'swatter', .1, .5], ['vox:bug', 'end', .18]] },
    { id: 'tree', say: '[amused] Chad climbs the nearest tree.', hi: { CLIMBS: '#ffd23f', 'TREE.': '#9be564' }, pause: 1.25,
      sfx: [['run', 'climbs', -.05, .45], ['cloth', 'nearest', 0, .5], ['squeak', 'tree', .05, .45], ['strain', 'end', .25, .5], ['creak', 'end', .7, .55]] },
    // the fix nobody voted for, delivered anyway
    { id: 'crack', cut: 'flash', music: 'triumph', say: '[excited] Crack! His arms come down!', hi: { 'CRACK!': '#5db8ff', 'DOWN!': '#9be564' }, pause: 0.5,
      sfx: [['crack', 'Crack', -.04, 1.0], ['joint', 'Crack', .12, .5], ['thud', 'arms', .05, .7], ['fill', 'down', .1, .35], ['levelup', 'down', .3, .35]] },
    { id: 'bill', music: 'none', cap: 'low', say: '[deadpan] You skipped the crack. He got it anyway.', hi: { 'SKIPPED': '#5db8ff', 'ANYWAY.': '#ffd23f' }, pause: 1.65,
      sfx: [['bwomp', 'anyway', .1, .35], ['vox:sixty', 'end', .15], ['kaching', 'end', .95, .6]] },
    // the ending: she finds out
    { id: 'zoe', music: 'romance', cap: 'low', say: 'Then Zoe comes over.', hi: { ZOE: '#ff8fc7' }, pause: 3.3,
      sfx: [['step1', 'comes', 0, .5], ['step2', 'over', .1, .5], ['sniff', 'end', .2, .7], ['vox:hoodie', 'end', .62]] },
    { id: 'knows', music: 'none', say: '[whispers] She knows.', hi: { 'KNOWS.': '#ff5d5d' }, pause: 0.95,
      sfx: [['drop', 'knows', .1, .5], ['vox:eep', 'end', .3, .9]] },
    // the vote
    { id: 'choice', cut: 'flash', cap: 'low', amb: 'none', say: 'So what happens to the hoodie? Comment one word.', hi: { 'HOODIE?': '#9be564', ONE: '#ffd23f', 'WORD.': '#ffd23f' },
      sfx: [['riser', 0, 0, .35], ['pop', 'Comment', -.05, .5], ['pop', 'Comment', .2, .5]] },
    { id: 'optA', cap: 'low', say: 'Wash! The laundromat. But the fly is not moving out.', hi: { 'WASH!': '#5db8ff', FLY: '#9be564', 'OUT.': '#ff5d5d' },
      sfx: [['blip', 0, 0, .6], ['splat', 'Wash', .05, .4], ['buzz', 'fly', -.05, .4], ['slam', 'out', .1, .35]] },
    { id: 'optB', cap: 'low', say: "Or burn! Gone forever. And so is the fly's home.", hi: { 'BURN!': '#ff9f1c', 'FOREVER.': '#ff5d5d', 'HOME.': '#ff5d5d' },
      sfx: [['blip', 0, 0, .6], ['poof', 'burn', .05, .45], ['sad', 'home', .15, .3]] },
    { id: 'outro', cap: 'low', say: 'One word. Before Zoe faints too.', hi: { 'WORD.': '#ffd23f', 'FAINTS': '#ff5d5d' }, tail: 2.0,
      sfx: [['ding', 'word', .1, .4], ['sniff', 'Zoe', 0, .4], ['wobble', 'faints', .05, .4], ['flop', 'end', .7, .55], ['swish', 'end', 1.1, .5]] },
  ],
};
