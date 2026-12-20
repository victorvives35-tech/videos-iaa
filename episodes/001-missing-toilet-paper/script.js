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
  vote: { a: 'ARREST\nHIM', b: 'JOIN\nHIM' },
  videos: {
    part1: {
      duration: 35.5,
      // levels: [from, to, level] — the music drops out for the duck stare and holds its breath before the reveal
      music: { track: 'theme', gain: 0.42, levels: [[13.0, 14.1, 0.0], [19.5, 20.75, 0.1]] },
      lines: [
        { ...intro, at: 0.55 },
        { id: 'detective', who: 'client',   at: 2.32, text: 'Detective!' },
        { id: 'stole',    who: 'client',    at: 3.35, text: 'Someone stole forty-seven rolls of toilet paper!', caption: 'Someone stole 47 rolls of toilet paper!' },
        { id: 'monsters', who: 'rix',       at: 6.3,  text: 'Forty-seven... Monsters.', caption: '47... Monsters.' },
        { id: 'empty',    who: 'rix',       at: 9.2,  text: 'Empty. A professional job.' },
        { id: 'where',    who: 'rix',       at: 11.3, text: 'Where were you last night?' },
        { id: 'lawyer',   who: 'rix',       at: 14.2, text: 'He wants a lawyer.' },
        { id: 'trail',    who: 'rix',       at: 16.0, text: 'A paper trail.' },
        { id: 'close',    who: 'rix',       at: 17.9, text: 'The thief is close.' },
        { id: 'behold',   who: 'neighbour', at: 21.2, text: 'Behold! My toilet paper castle!' },
        { id: 'more',     who: 'rix',       at: 24.0, text: "That's... more than forty-seven.", caption: "That's... more than 47." },
        { id: 'join',     who: 'neighbour', at: 26.65, text: "Join me, detective! I'll make you a knight!" },
        { id: 'choice',   who: 'rix',       at: 29.05, text: 'Arrest him... or join him? Comment A or B.' },
        { id: 'leaning',  who: 'rix',       at: 33.6, text: "I'm leaning A." },
      ],
      sfx: [
        { name: 'heist', at: 0.0, gain: 0.9 }, { name: 'whoosh', at: 0.78, gain: 0.9 }, { name: 'stamp', at: 0.9, gain: 0.8 }, { name: 'magnify', at: 1.45, gain: 0.5 },
        { name: 'door_slam', at: 2.2, gain: 1.0 }, { name: 'run', at: 2.3, gain: 0.6 },
        { name: 'pop', at: 4.05, gain: 0.7 }, { name: 'whoosh', at: 6.1, gain: 0.5 },
        { name: 'dramatic_hit', at: 7.4, gain: 0.8 }, { name: 'stamp', at: 8.3, gain: 1.0 },
        { name: 'whoosh', at: 8.82, gain: 0.9 }, { name: 'squeaky_spin', at: 9.0, gain: 0.5 },
        { name: 'stamp', at: 11.55, gain: 0.8 },
        { name: 'crickets', at: 12.95, gain: 0.5 }, { name: 'duck_squeak', at: 13.55, gain: 1.0 },
        { name: 'ding', at: 15.68, gain: 0.8 }, { name: 'paper_rustle', at: 16.6, gain: 0.6 },
        { name: 'whoosh', at: 17.3, gain: 0.9 }, { name: 'footsteps', at: 17.7, gain: 0.8 },
        { name: 'rise', at: 19.45, gain: 0.85 }, { name: 'gasp', at: 20.1, gain: 0.7 },
        { name: 'fanfare', at: 20.8, gain: 0.75 },
        { name: 'counter', at: 24.25, gain: 0.6 }, { name: 'dramatic_hit', at: 25.05, gain: 0.6 },
        { name: 'boing', at: 26.6, gain: 0.5 },
        { name: 'pop', at: 29.1, gain: 0.8 }, { name: 'pop', at: 30.15, gain: 0.8 }, { name: 'ding', at: 30.85, gain: 0.7 },
        { name: 'slide_whistle', at: 32.3, gain: 0.6 }, { name: 'bonk', at: 33.0, gain: 1.0 }, { name: 'pop', at: 34.2, gain: 0.7 },
      ],
    },
    part2a: {
      duration: 22.8,
      music: { track: 'theme', gain: 0.42, offset: 8, levels: [[10.1, 11.4, 0.0]] },
      lines: [
        { ...intro, at: 0.15 },
        { id: 'votedA',  who: 'rix',       at: 1.85, text: 'You voted: arrest him.' },
        { id: 'under',   who: 'rix',       at: 3.55, text: "Baron Von Flush! You're under arrest!" },
        { id: 'never',   who: 'neighbour', at: 5.95, text: "You'll never take me alive!" },
        { id: 'loadbearing', who: 'rix',   at: 8.45, text: 'A load-bearing roll.' },
        { id: 'uhoh',    who: 'neighbour', at: 10.5, text: 'Uh-oh.' },
        { id: 'closed',  who: 'rix',       at: 14.5, text: 'Case closed.' },
        { id: 'count',   who: 'client',    at: 15.9, text: 'Forty-five... forty-six...', caption: '45... 46...' },
        { id: 'fortyseven', who: 'client', at: 18.0, text: 'Forty-seven!', caption: '47!' },
        { id: 'nextcase', who: 'rix',      at: 19.3, text: 'Next case? You tell me.' },
      ],
      sfx: [
        { name: 'whoosh', at: 0.0, gain: 0.9 }, { name: 'stamp', at: 0.05, gain: 0.7 }, { name: 'whoosh', at: 1.75, gain: 0.6 },
        { name: 'dramatic_hit', at: 4.6, gain: 0.6 },
        { name: 'whoosh', at: 6.85, gain: 0.7 }, { name: 'bonk', at: 7.55, gain: 1.0 }, { name: 'whoosh', at: 7.3, gain: 0.7 }, { name: 'bonk', at: 7.95, gain: 1.0 },
        { name: 'ding', at: 8.25, gain: 0.7 }, { name: 'pop', at: 10.1, gain: 1.0 }, { name: 'creak', at: 10.2, gain: 0.9 },
        { name: 'collapse', at: 11.4, gain: 1.0 }, { name: 'slide_whistle', at: 11.55, gain: 0.7 },
        { name: 'boing', at: 14.05, gain: 0.7 }, { name: 'stamp', at: 15.2, gain: 1.0 },
        { name: 'run', at: 15.6, gain: 0.5 }, { name: 'boing', at: 17.95, gain: 0.6 }, { name: 'pop', at: 18.15, gain: 0.9 },
        { name: 'ding', at: 20.05, gain: 0.7 },
      ],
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
