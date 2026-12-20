// Shared sound-effect library. Each entry is generated once (ElevenLabs
// sound-generation) and cached in assets/sfx/<name>.mp3 for every episode.
export const SFX = {
  whoosh:        { prompt: 'fast cartoon whoosh swish, short, clean', duration: 0.7 },
  stamp:         { prompt: 'heavy rubber stamp slamming on a wooden desk, deep punchy thud', duration: 0.8 },
  door_slam:     { prompt: 'wooden office door bursting open and banging against the wall', duration: 1.2 },
  duck_squeak:   { prompt: 'single rubber duck toy squeak, funny', duration: 0.6 },
  ding:          { prompt: 'bright magical ding sparkle chime, discovery, short', duration: 1.0 },
  pop:           { prompt: 'cartoon cork pop, short and funny', duration: 0.5 },
  boing:         { prompt: 'cartoon spring boing jump', duration: 0.8 },
  footsteps:     { prompt: 'sneaky cartoon tiptoe footsteps, pizzicato-like, four steps', duration: 1.6 },
  gasp:          { prompt: 'cartoon crowd gasp, short surprised gasp', duration: 0.9 },
  fanfare:       { prompt: 'tiny silly royal trumpet fanfare, kazoo-like, short', duration: 1.8 },
  collapse:      { prompt: 'huge pile of soft cardboard tubes and paper rolls tumbling and collapsing, soft thuds, comedic avalanche', duration: 2.6 },
  dramatic_hit:  { prompt: 'dramatic orchestral hit sting, dun dun dun, film noir, short', duration: 1.6 },
  slide_whistle: { prompt: 'slide whistle going down, cartoon fail', duration: 1.0 },
  record_scratch:{ prompt: 'vinyl record scratch stop, comedic', duration: 0.7 },
  paper_rustle:  { prompt: 'toilet paper unrolling and rustling quickly', duration: 1.0 },
  flush:         { prompt: 'toilet flush, short', duration: 1.8 },
  rise:          { prompt: 'short cinematic riser swell building tension', duration: 1.6 },
  run:           { prompt: 'fast cartoon running footsteps on a wooden floor, frantic scamper, short', duration: 1.3 },
  poof:          { prompt: 'cartoon magic poof disappear puff of smoke', duration: 0.9 },
  squeaky_spin:  { prompt: 'empty toilet paper holder spinning with a rusty metal squeak, slowing down', duration: 2.0 },
  counter:       { prompt: 'fast arcade score counter ticking up rapidly then a final cash register ding', duration: 1.6 },
  bonk:          { prompt: 'cartoon bonk on the head, hollow coconut knock, single hit', duration: 0.6 },
  heist:         { prompt: 'many small soft objects whooshing away quickly one after another, rapid cartoon swishes, sneaky', duration: 1.2 },
  crickets:      { prompt: 'awkward silence crickets chirping, comedic', duration: 1.5 },
  magnify:       { prompt: 'funny cartoon zoom-in lens sound, rising blip', duration: 0.6 },
};
export const MUSIC = {
  theme: {
    prompt: 'Instrumental sneaky comedic detective theme for a cartoon. Film-noir jazz meets playful mischief: walking upright bass, pizzicato strings, brushed drums, muted trumpet stabs, vibraphone. Tempo 118 bpm, catchy mysterious riff from the very first second, builds energy, ends with a punchy final hit. No vocals.',
    lengthMs: 40000,
  },
};
