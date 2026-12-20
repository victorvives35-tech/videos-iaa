// CASE #002 — THE MISSING SHADOW
// Noir episode: night, rain, dry humour. Two Shorts per case (part1 = the case + THE VOTE, part2a/b = outcome).
const intro = { id: 'intro', who: 'rix', at: 0.3, text: 'This is Detective Rix.' };   // mandatory first line of EVERY video

export default {
  number: 2,
  slug: '002-missing-shadow',
  title: 'THE MISSING SHADOW',
  fps: 30,
  theme: 'noir',                                   // overlay look (engine/overlay.js THEMES)
  cast: { rix: 'rix', client: 'dull' },            // character -> voice in series/cast.js
  vote: { a: 'DRAG IT\nBACK', b: 'LET IT\nGO' },
  videos: {
    part1: {
      duration: 36,
      music: { track: 'noir', gain: 0.4 },
      lines: [
        { ...intro, at: 1.5 },
        { id: 'left',     who: 'client', at: 3.2,  text: 'Detective. My shadow left me.' },
        { id: 'prove',    who: 'rix',    at: 5.6,  text: 'Prove it.' },
        { id: 'when',     who: 'rix',    at: 8.0,  text: 'When did you last see it?' },
        { id: 'tuesday',  who: 'client', at: 9.6,  text: 'Tuesday. It was right behind me.' },
        { id: 'always',   who: 'rix',    at: 12.0, text: 'They always are.' },
        { id: 'dark',     who: 'rix',    at: 14.2, text: 'Shadows hate the light. So we follow the dark.' },
        { id: 'thatshim', who: 'client', at: 19.6, text: "That's him! He plays saxophone?" },
        { id: 'quit',     who: 'rix',    at: 22.6, text: 'It says: I quit. You never go anywhere.' },
        { id: 'work',     who: 'client', at: 25.8, text: 'I go places! I go to work.' },
        { id: 'choice',   who: 'rix',    at: 28.4, text: 'Drag it back... or let it go? Comment A or B.' },
        { id: 'notyou',   who: 'rix',    at: 34.2, text: 'Not you too.' },
      ],
      sfx: [],
    },
  },
};
