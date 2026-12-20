// CASE #001 — THE MISSING TOILET PAPER
// Everything "written" about the case lives here: metadata, dialogue, sound cues.
// The animation of each shot lives in shots.js.
//
// SERIES FORMAT: every case is published as two Shorts.
//   part1  -> the case, the investigation, the discovery... and THE VOTE (A or B)
//   part2a -> what happens if the audience votes A
//   part2b -> what happens if the audience votes B   (publish the winner)
const intro = { id: 'intro', who: 'rix', at: 0.3, text: 'This is Detective Rix.' };   // mandatory first line of EVERY video

export default {
  number: 1,
  slug: '001-missing-toilet-paper',
  title: 'THE MISSING TOILET PAPER',
  fps: 30,
  cast: { rix: 'rix', client: 'nervous', neighbour: 'trickster' },   // character -> voice in series/cast.js
  vote: { question: 'WHAT SHOULD RIX DO?', a: 'ARREST\nHIM', b: 'JOIN THE\nKINGDOM' },
  videos: {
    part1: {
      duration: 33.8,
      // levels: [from, to, level] — the music drops out for the duck stare and before the reveal
      music: { track: 'theme', gain: 0.42, levels: [[13.75, 15.0, 0.0], [20.7, 22.55, 0.12]] },
      hook: 'WHO STOLE 47 ROLLS\nOF TOILET PAPER?!',
      lines: [
        { ...intro, at: 0.15 },
        { id: 'report',   who: 'client',    at: 2.75, text: 'Detective! Someone stole forty-seven rolls of toilet paper!', caption: 'Detective! Someone stole 47 rolls of toilet paper!' },
        { id: 'monsters', who: 'rix',       at: 7.0,  text: 'Forty-seven... Monsters.', caption: '47... Monsters.' },
        { id: 'empty',    who: 'rix',       at: 9.75, text: 'Empty. A professional job.' },
        { id: 'where',    who: 'rix',       at: 11.95, text: 'Where were you last night?' },
        { id: 'lawyer',   who: 'rix',       at: 15.1, text: 'He wants a lawyer.' },
        { id: 'trail',    who: 'rix',       at: 17.05, text: 'A paper trail.' },
        { id: 'behold',   who: 'neighbour', at: 22.6, text: 'Behold! My toilet paper castle!' },
        { id: 'more',     who: 'rix',       at: 25.75, text: "That's... more than forty-seven.", caption: "That's... more than 47." },
        { id: 'decide',   who: 'rix',       at: 28.5, text: 'What do I do? You decide.' },
      ],
      sfx: [
        { name: 'whoosh', at: 0.0, gain: 0.9 }, { name: 'stamp', at: 0.05, gain: 0.7 }, { name: 'magnify', at: 0.85, gain: 0.5 },
        { name: 'door_slam', at: 2.3, gain: 1.0 }, { name: 'run', at: 2.45, gain: 0.7 },
        { name: 'whoosh', at: 4.6, gain: 0.7 }, { name: 'poof', at: 5.55, gain: 1.0 }, { name: 'whoosh', at: 6.05, gain: 0.6 },
        { name: 'dramatic_hit', at: 8.0, gain: 0.8 }, { name: 'stamp', at: 8.55, gain: 1.0 },
        { name: 'whoosh', at: 9.2, gain: 0.9 }, { name: 'squeaky_spin', at: 9.45, gain: 0.55 },
        { name: 'whoosh', at: 11.65, gain: 0.6 }, { name: 'stamp', at: 12.0, gain: 0.8 },
        { name: 'record_scratch', at: 13.7, gain: 0.7 }, { name: 'duck_squeak', at: 14.35, gain: 1.0 },
        { name: 'whoosh', at: 14.92, gain: 0.5 },
        { name: 'ding', at: 16.75, gain: 0.8 }, { name: 'paper_rustle', at: 17.6, gain: 0.6 },
        { name: 'whoosh', at: 18.6, gain: 0.9 }, { name: 'footsteps', at: 18.9, gain: 0.8 },
        { name: 'rise', at: 20.75, gain: 0.8 }, { name: 'gasp', at: 21.3, gain: 0.7 },
        { name: 'fanfare', at: 22.3, gain: 0.75 },
        { name: 'counter', at: 25.6, gain: 0.6 }, { name: 'dramatic_hit', at: 27.0, gain: 0.7 },
        { name: 'whoosh', at: 30.05, gain: 0.7 }, { name: 'pop', at: 30.45, gain: 0.8 }, { name: 'pop', at: 30.65, gain: 0.8 }, { name: 'ding', at: 31.0, gain: 0.7 },
      ],
    },
    part2a: {
      duration: 18.5,
      music: { track: 'theme', gain: 0.42, offset: 8 },
      lines: [
        intro,
        { id: 'votedA', who: 'rix',       at: 2.2,  text: 'You voted: arrest him.' },
        { id: 'twoply', who: 'rix',       at: 4.4,  text: 'Stolen two-ply. You animal.' },
        { id: 'never',  who: 'neighbour', at: 6.7,  text: "You'll never take me alive!" },
        { id: 'closed', who: 'rix',       at: 14.3, text: 'Case closed.' },
      ],
      sfx: [],
    },
    part2b: {
      duration: 19,
      music: { track: 'theme', gain: 0.42, offset: 8 },
      lines: [
        intro,
        { id: 'votedB',  who: 'rix',       at: 2.2,  text: 'You voted: join him.' },
        { id: 'arise',   who: 'neighbour', at: 4.5,  text: 'Arise, Sir Rix of Two-Ply!' },
        { id: 'keeping', who: 'rix',       at: 7.5,  text: 'I regret nothing.' },
        { id: 'mine',    who: 'client',    at: 9.3,  text: "Hey! That's my toilet paper!" },
        { id: 'closed',  who: 'rix',       at: 15.3, text: 'Case closed.' },
      ],
      sfx: [],
    },
  },
};
