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
      duration: 32.5,
      music: { track: 'theme', gain: 0.42 },
      lines: [
        intro,
        { id: 'report',   who: 'client',    at: 3.25, text: 'Detective! Someone stole forty-seven rolls of toilet paper!', caption: 'Detective! Someone stole 47 rolls of toilet paper!' },
        { id: 'monsters', who: 'rix',       at: 7.55, text: 'Forty-seven... Monsters.', caption: '47... Monsters.' },
        { id: 'empty',    who: 'rix',       at: 10.2, text: 'Empty. A professional job.' },
        { id: 'where',    who: 'rix',       at: 12.75, text: 'Where were you last night?' },
        { id: 'lawyer',   who: 'rix',       at: 15.75, text: 'He wants a lawyer.' },
        { id: 'trail',    who: 'rix',       at: 18.1, text: 'A paper trail.' },
        { id: 'behold',   who: 'neighbour', at: 23.9, text: 'Behold! My toilet paper castle!' },
        { id: 'decide',   who: 'rix',       at: 27.2, text: 'What do I do? You decide.' },
      ],
      sfx: [
        { name: 'whoosh', at: 0.0, gain: 0.8 }, { name: 'pop', at: 1.55, gain: 0.5 }, { name: 'pop', at: 1.68, gain: 0.5 },
        { name: 'door_slam', at: 2.9, gain: 1.0 },
        { name: 'dramatic_hit', at: 8.55, gain: 0.8 }, { name: 'stamp', at: 9.0, gain: 1.0 },
        { name: 'whoosh', at: 9.72, gain: 0.9 }, { name: 'magnify', at: 10.0, gain: 0.6 },
        { name: 'stamp', at: 12.65, gain: 0.8 }, { name: 'duck_squeak', at: 14.9, gain: 1.0 },
        { name: 'ding', at: 17.72, gain: 0.8 }, { name: 'whoosh', at: 19.57, gain: 0.9 },
        { name: 'footsteps', at: 19.95, gain: 0.8 }, { name: 'rise', at: 22.3, gain: 0.7 }, { name: 'gasp', at: 22.85, gain: 0.7 },
        { name: 'fanfare', at: 23.95, gain: 0.7 },
        { name: 'whoosh', at: 28.7, gain: 0.7 }, { name: 'pop', at: 29.1, gain: 0.8 }, { name: 'pop', at: 29.3, gain: 0.8 }, { name: 'ding', at: 29.65, gain: 0.7 },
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
