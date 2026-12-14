// Day 5, "Leg Day" (GYM won): narration, character lines, pauses, sound and transitions.
// First episode in the ARCADE FORMAT (format: 'arcade'): big pop captions one or two words at a time, the scoreboard (DAYS LEFT /
// MONEY / GLOW-UP) with ticking numbers, the YOU CHOSE burst card, labels pinned on things, a split two-colour vote screen. The
// narrator talks TO the audience and hands them the bill for yesterday's vote.
// Standing rules kept: the first words are "This is Otis." over the strangest picture of the day; within six seconds the viewer
// hears and sees the day (5 of 30, 26 left) and what was voted (GYM).
// The story: the bar is empty and still too heavy -> the trainer you bought him is Chad (and Chad bills by the hour) -> Chad brought
// a swatter for the bodyguard: swing one finds Otis, swing two finds the mirror (billed to the owner of the fly) -> the fly takes the
// swatter and out-lifts Otis -> Zoe walks in, Otis still cannot say a word ("Nobody voted TALK"), so he nods, she jumps, and he
// actually holds her for one second -> his shoulders lock, arms up -> CRACK (Chad pops them back) or YOGA (Zoe's hot class, same hoodie).
// MONEY: Otis starts the day at -$224.00 = Big Sal's haircut he ran out on (Day 2, $35) + Dr. Pearl's emergency power wash (Day 3,
// $180) + two coffees (Day 3, $9); the fly's rent coin (+$0.25) and the dancing fee he paid her back (Day 4, -$0.25) cancel out.
// Today: Chad's hour -$60 -> -$284.00, the mirror -$300 -> -$584.00.
(typeof window !== 'undefined' ? window : globalThis).EP = {
  id: 'day05', day: 5, daysLeft: 26, format: 'arcade', voteFrom: 'choice',
  score: { days: 26, money: -224, glow: 19, events: [
    { at: 'fee', word: 'sixty', money: -284, note: '-$60 CHAD' },
    { at: 'mirror', word: 'Three', money: -584, note: '-$300 MIRROR' },
    { at: 'lift', word: 'second', t: .25, glow: 25 },
  ] },
  lead: .3, takes: 4, voice: { speed: 1.2 }, gaps: { dots: .28, sentence: .14, comma: .1, word: .1, tail: .1 }, logo: 'out', music: 'main', amb: 'gym',
  vox: {
    armed: ['chad', '[shrieking in panic, very high pitched] She has my swatter!', { 'SWATTER!': '#ff5d5d' }],
    youlift: ['zoe', '[surprised, delighted] You lift?!'],
    eep: ['otis', '!squeak'],
    tomorrow: ['zoe', '[bright, cheerful] Same time tomorrow!'],
  },
  scenes: [
    // COLD OPEN: Otis, purple in the face, shaking under a bar with nothing on it.
    { id: 'hook', say: 'This is Otis.', pause: 0.25,
      sfx: [['strain', 0, .05, .7], ['creak', 0, .5, .4]] },
    // THE RECEIPT: the burst card
    { id: 'chose', cut: 'flash', cap: 'mid', music: 'none', say: '[excited] And yesterday, you guys chose... gym!', hi: { 'GYM!': '#ffd23f', CHOSE: '#ffd23f' }, pause: 0.9,
      sfx: [['swish', 0, 0, .5], ['drumroll<', 'gym', -.02, .4], ['stamp', 'gym', 0, .9], ['popper', 'gym', .05, .7], ['sting:win', 'gym', .12, .5]] },
    // straight into the consequence
    { id: 'day', music: 'main', say: 'Day five of thirty. And Otis is lifting!', hi: { FIVE: '#ffd23f', 'LIFTING!': '#9be564' }, pause: 0.15,
      sfx: [['hudtick', 'Day', 0, .6], ['pop', 'five', 0, .4], ['strain', 'lifting', .1, .6]] },
    { id: 'empty', say: '[amused] Fun fact? That bar is empty. Oh. Now there is a fly on it.', hi: { 'EMPTY.': '#ff5d5d', EMPTY: '#ff5d5d', FLY: '#9be564' }, pause: 1.05, drop: ['end', 0, 1.1],
      sfx: [['pop', 'empty', 0, .5], ['bwomp', 'empty', .25, .4], ['buzz', 'Oh', -.1, .4], ['tap1', 'fly', .05, .7], ['creak', 'end', .0, .6], ['barbell', 'end', .62, .9], ['thud', 'end', .66, .7]] },
    // why he is here
    { id: 'why', cut: 'flash', cap: 'low', music: 'romance', say: 'Why the gym? In twenty-six days, he has to lift Zoe. Over his head.', hi: { 'GYM?': '#ffd23f', ZOE: '#ff8fc7', 'ZOE.': '#ff8fc7', 'HEAD.': '#ffd23f' }, pause: 0.3,
      sfx: [['pop', 'Why', 0, .4], ['hudtick', 'twenty-six', 0, .6], ['heart', 'Zoe', .0, .3], ['slideup', 'Over', 0, .4], ['wobble', 'head', .15, .4]] },
    // the trainer
    { id: 'trainer', cut: 'whip', dir: 'right', music: ['tension', .8], say: 'So you got him a trainer! Chad. Zoe\'s date. Great job.', hi: { 'CHAD.': '#ff8a7a', 'DATE.': '#ff5d5d', 'TRAINER!': '#ffd23f' }, pause: 0.3,
      sfx: [['swoosh', 'trainer', .2, .5], ['stomp', 'trainer', .5, .6], ['whistle', 'Chad', -.42, .8], ['boom', 'Chad', 0, .4], ['pop', 'date', .05, .4], ['gulp', 'job', .3, .5]] },
    { id: 'fee', say: 'He charges sixty bucks!', hi: { SIXTY: '#ff5d5d', BUCKS: '#ff5d5d' }, pause: 0.45,
      sfx: [['kaching', 'sixty', 0, .7], ['fill', 'sixty', .05, .3], ['bwomp', 'end', .1, .5]] },
    // the thread from yesterday's tease
    { id: 'backup', say: 'And Chad remembers the fly. So he brought a weapon.', hi: { 'FLY.': '#9be564', 'WEAPON.': '#ff5d5d' }, pause: 0.55,
      sfx: [['buzz', 'fly', -.1, .35], ['swish', 'brought', .1, .6], ['twinkle', 'weapon', .1, .5], ['sting:danger', 'weapon', .3, .45]] },
    { id: 'swat', say: 'First swing! He misses the fly. He does not miss Otis.', hi: { 'SWING!': '#ffd23f', 'FLY.': '#9be564', 'OTIS.': '#ff5d5d' }, pause: 0.7,
      sfx: [['swoosh', 'First', -.05, .6], ['swish', 'swing', .08, .7], ['thump', 'swing', .17, .5], ['zip', 'swing', .0, .4], ['swoosh', 'Otis', -.32, .6], ['swat', 'Otis', -.1, 1.0], ['wobble', 'end', .15, .5]] },
    { id: 'mirror', cap: 'low', say: 'Second swing! The mirror. Three hundred bucks. Guess who pays? The guy with the fly.', hi: { MIRROR: '#7fd8ff', THREE: '#ff5d5d', HUNDRED: '#ff5d5d', PAYS: '#ffd23f', FLY: '#9be564' }, pause: 0.35,
      sfx: [['swoosh', 'Second', -.05, .6], ['shatter', 'swing', .32, .9], ['kaching', 'Three', 0, .7], ['fill', 'Three', .05, .3], ['pop', 'guy', 0, .4], ['tap1', 'fly', 0, .5], ['gulp', 'end', .05, .5]] },
    // the bodyguard escalates
    { id: 'flylift', music: ['sneaky', .8], say: 'Then the fly takes the swatter. And lifts it! More than Otis lifted all day.', hi: { SWATTER: '#ff5d5d', 'SWATTER.': '#ff5d5d', LIFTS: '#9be564', 'DAY.': '#ffd23f' }, pause: 1.7, drop: ['end', 0, 1.7],
      sfx: [['buzz', 'fly', -.1, .4], ['zip', 'takes', 0, .5], ['slideup', 'lifts', -.05, .4], ['levelup', 'lifts', .3, .4], ['vox:armed', 'end', .15], ['run', 'end', 1.0, .6], ['slam', 'end', 1.5, .5]] },
    // Zoe
    { id: 'zoe', cut: 'whip', dir: 'right', music: 'romance', say: 'And then... Zoe walks in.', hi: { ZOE: '#ff8fc7' }, pause: 1.75,
      sfx: [['door', 'Zoe', -.3, .5], ['sparkle', 'Zoe', .1, .35], ['vox:youlift', 'end', .2]] },
    { id: 'say', say: 'Say something, Otis!', hi: { SOMETHING: '#ffd23f' }, pause: 1.15, drop: ['end', 0, 1.2],
      sfx: [['heartbeat', 'end', .05, .6], ['vox:eep', 'end', .55, .9]] },
    { id: 'nobody', cap: 'low', music: 'none', say: 'Right. Nobody voted talk.', hi: { 'TALK.': '#ff5d5d' }, pause: 0.4,
      sfx: [['bwomp', 'Right', 0, .4], ['stamp', 'talk', .0, .8], ['sad', 'talk', .2, .3]] },
    // the lift
    { id: 'jump', music: ['triumph', .8], say: 'So he nods. And Zoe... jumps!', hi: { NODS: '#ffd23f', 'NODS.': '#ffd23f', 'JUMPS!': '#ff8fc7' }, pause: 0.9,
      sfx: [['boing', 'nods', 0, .35], ['run', 'Zoe', .1, .6], ['swoosh', 'jumps', .05, .7], ['thump', 'end', .62, .7]] },
    { id: 'lift', cut: 'flash', cap: 'low', say: '[excited] He has got her! For one whole second!', hi: { 'HER!': '#9be564', ONE: '#ffd23f', WHOLE: '#ffd23f', 'SECOND!': '#ffd23f' }, pause: 0.5,
      sfx: [['sting:win', 'got', 0, .5], ['fill', 'second', .25, .5], ['levelup', 'second', .3, .35], ['wobble', 'end', .1, .4]] },
    { id: 'stuck', cap: 'low', music: 'none', say: 'Then his shoulders lock. Arms up. Stuck.', hi: { 'LOCK.': '#ff5d5d', 'STUCK.': '#ff5d5d' }, pause: 1.6,
      sfx: [['joint', 'lock', -.05, .9], ['crack2', 'lock', .1, .6], ['step2', 'Arms', -.1, .5], ['boing', 'Arms', .3, .4], ['bonk', 'Stuck', 0, .5], ['vox:tomorrow', 'end', .2], ['slap', 'end', 1.25, .7]] },
    // the vote
    { id: 'choice', cut: 'flash', cap: 'low', say: 'So what now? Comment one word.', hi: { ONE: '#ffd23f', 'WORD.': '#ffd23f' }, sfx: [['riser', 0, 0, .35], ['pop', 'Comment', -.05, .5], ['pop', 'Comment', .2, .5]] },
    { id: 'optA', cap: 'low', say: 'Crack! Chad pops them back. It will hurt.', hi: { 'CRACK!': '#5db8ff', 'HURT.': '#ff5d5d' }, sfx: [['blip', 0, 0, .6], ['crack2', 'Crack', .05, .5], ['stomp', 'Chad', 0, .4], ['gulp', 'hurt', .2, .5]] },
    { id: 'optB', cap: 'low', say: 'Or yoga! Zoe\'s class. Hot room. Same hoodie.', hi: { 'YOGA!': '#62e07a', 'HOODIE.': '#ff5d5d' }, sfx: [['blip', 0, 0, .6], ['harp', 'yoga', .05, .35], ['sparkle', 'Zoe\'s', 0, .3], ['sniff', 'hoodie', .25, .6]] },
    { id: 'outro', cap: 'low', say: 'One word. Hurry. His nose itches.', hi: { 'HURRY.': '#ffd23f', 'ITCHES.': '#ff5d5d' }, tail: 1.8,
      sfx: [['ding', 'word', .1, .4], ['buzz', 'nose', -.1, .45], ['tap2', 'itches', .1, .7], ['swish', 'end', .5, .6], ['gulp', 'end', .9, .6]] },
  ],
};
