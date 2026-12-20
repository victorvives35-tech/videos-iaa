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
      duration: 35.8,
      // the music steps back for the lamp test, the reveal (so the saxophone is heard) and the last gag
      music: { track: 'noir', gain: 0.4, levels: [[6.45, 7.9, 0.3], [17.3, 19.2, 0.2], [31.0, 33.6, 0.55]] },
      lines: [
        { ...intro, at: 1.5 },
        { id: 'left',     who: 'client', at: 3.2,  text: 'Detective. My shadow left me.' },
        { id: 'prove',    who: 'rix',    at: 5.7,  text: 'Prove it.' },
        { id: 'when',     who: 'rix',    at: 8.0,  text: 'When did you last see it?' },
        { id: 'tuesday',  who: 'client', at: 9.55,  text: 'Tuesday. It was right behind me.' },
        { id: 'always',   who: 'rix',    at: 12.05, text: 'They always are.' },
        { id: 'dark',     who: 'rix',    at: 14.2, text: 'Shadows hate the light. So we follow the dark.' },
        { id: 'thatshim', who: 'client', at: 19.3, text: "That's him! He plays saxophone?" },
        { id: 'quit',     who: 'rix',    at: 22.3, text: 'It says: I quit. You never go anywhere.' },
        { id: 'work',     who: 'client', at: 25.0, text: 'I go places! I go to work.' },
        { id: 'choice',   who: 'rix',    at: 27.2, text: 'Drag it back... or let it go? Comment A or B.' },
        { id: 'notyou',   who: 'rix',    at: 33.7, text: 'Not you too.' },
      ],
      sfx: [
        { name: 'rain', at: 0, gain: 0.3 }, { name: 'rain', at: 13.9, gain: 0.5 },
        { name: 'low_hit', at: 0.0, gain: 0.8 }, { name: 'wet_steps', at: 0.1, gain: 0.7 }, { name: 'swish', at: 0.5, gain: 0.6 },
        { name: 'thunder', at: 1.35, gain: 0.8 }, { name: 'creak', at: 3.0, gain: 0.5 }, { name: 'thunder', at: 3.1, gain: 0.4 },
        { name: 'lamp_click', at: 6.3, gain: 1.0 }, { name: 'low_hit', at: 6.5, gain: 0.8 },
        { name: 'noir_sting', at: 12.75, gain: 0.7 }, { name: 'stamp', at: 13.2, gain: 0.8 },
        { name: 'swish', at: 13.8, gain: 0.7 }, { name: 'wet_steps', at: 14.0, gain: 0.7 }, { name: 'wet_steps', at: 15.7, gain: 0.6 },
        { name: 'sax_lick', at: 17.25, gain: 0.9 }, { name: 'neon_buzz', at: 17.5, gain: 0.7 }, { name: 'club_murmur', at: 18.0, gain: 0.35 },
        { name: 'sax_lick', at: 20.3, gain: 0.45 }, { name: 'paper_slide', at: 21.75, gain: 1.0 }, { name: 'swish', at: 22.1, gain: 0.7 },
        { name: 'swish', at: 27.15, gain: 0.6 }, { name: 'swish', at: 28.4, gain: 0.6 }, { name: 'ding', at: 29.55, gain: 0.4 },
        { name: 'finger_snap', at: 31.2, gain: 0.9 }, { name: 'finger_snap', at: 31.9, gain: 0.9 }, { name: 'wet_steps', at: 32.4, gain: 0.6 },
        { name: 'sax_lick', at: 32.6, gain: 0.4 }, { name: 'low_hit', at: 34.9, gain: 0.5 },
      ],
    },
  },
};
