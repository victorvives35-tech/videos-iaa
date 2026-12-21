#!/usr/bin/env node
// Generate the sound library once with ElevenLabs sound effects and keep it in assets/sfx/.
//   NODE_USE_ENV_PROXY=1 node scripts/sfx.mjs          (only creates missing files)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'assets', 'sfx');
fs.mkdirSync(OUT, { recursive: true });

export const SFX = {
  // story effects
  boom: ['Big cinematic cartoon explosion, deep boom with flying debris and crackling fire', 3.0],
  boom_end: ['Huge explosion impact with a fast whoosh and long rumbling tail', 2.5],
  freeze: ['Time freeze sound effect: deep sub whoomp that suddenly cuts to silence, with a crystalline magical shimmer', 1.6],
  rewind: ['VHS tape rewinding fast, warbly reversed audio chirps', 2.0],
  float: ['Magical levitation whoosh rising upward, airy and sparkly', 1.6],
  powerdown: ['Retro computer power down glitch, descending electronic tone', 0.8],
  powerup: ['Retro computer power up glitch, rising electronic tone', 0.8],
  typing: ['Fast mechanical keyboard typing, close and dry, no background noise', 3.5],
  whoosh: ['Fast short swoosh transition sound', 0.6],
  pop: ['Cartoon UI pop bubble sound', 0.5],
  slam: ['Punchy deep UI impact thud for a title card', 0.6],
  notify: ['Phone app notification ding, bright and short', 0.7],
  tick: ['Old clock ticking steadily, close and dry', 4.0],
  spin: ['Wooden crate spinning fast in the air, rotating whoosh', 1.0],
  ambience: ['Outdoor autumn village ambience with distant birds and light wind', 5.0],
  riser: ['Short tension riser building suspense, rising pitch', 2.0],
  // story effects
  crickets: ['Crickets chirping in an awkward comedic silence, quiet night, no music', 4.0],
  sad: ['Sad trombone wah wah wah waaah, comedic fail sound', 2.6],
  erase: ['Quick digital glitch zap of a line of text being deleted', 0.8],
  cheer: ['Big crowd cheering and applauding excitedly', 3.0],
  slowmo: ['Cinematic slow motion transition, deep bass drop with a long stretched whoosh', 2.5],
  thud: ['Cartoon character falling and landing hard on dirt ground, heavy bonk thud', 0.8],
  // Keiko (Liberad a Willy)
  orca: ['Killer whale orca vocal call underwater, high whistles and squeals with a few echolocation clicks, clean, no music', 3.0],
  blow: ['Orca whale exhaling through its blowhole at the water surface, a powerful short spout spray, close', 1.6],
  waves: ['Calm open sea waves gently lapping against rocks, soft wind, no seagulls, no music', 5.0],
  prop: ['Large four engine turboprop cargo plane flying overhead, steady propeller drone, no music', 4.0],
  // rugido (the sounds of the dinosaurs): real animals recorded close and dry, generic creatures, nothing from any film
  tortoise: ['Giant tortoise grunting slowly, deep breathy rhythmic groaning grunts, close and dry, outdoors, no music', 3.0],
  goose: ['Angry domestic goose hissing aggressively with open beak, then two loud harsh honks, close and dry, no music', 2.0],
  dolphin: ['Bottlenose dolphin above the water surface, a burst of high squeaky whistles and chirps, close, no music', 2.0],
  dogtug: ['Small terrier dog growling playfully while tugging and shaking a rope toy, close, indoors, no music', 3.0],
  elephants: ['Adult elephants in a zoo, low deep rumbles and a lazy trumpet, calm and dull, no music', 3.5],
  calf: ['Baby elephant calf letting out a single sudden shrill high pitched scream trumpet, very loud and close, no music', 1.6],
  tiger: ['Tiger growling low and menacing, a deep throaty snarl, close and dry, no music', 2.0],
  gator: ['Alligator bellowing, a very deep guttural vibrating rumble, close, no music', 2.0],
  dinoroar: ['Huge generic monster dinosaur roar, deep rumbling bellow rising into a raspy scream, cinematic, dry, no music', 2.5],
  raptor: ['Small generic dinosaur creature shriek, a shrill raspy bird-like screech with a hiss, dry, no music', 1.4],
  tapeslow: ['Reel to reel tape machine slowing down, the audio pitch sliding down as the reels decelerate, warbly, dry', 2.0],
  errbeep: ['Old 1990s desktop computer error beep, two short low square wave buzzes, dry, no music', 0.8],
  cinema: ['Movie theater audience screams in fright all at once, then laughs and applauds, indoor hall, no music', 4.0],
  gala: ['Large formal awards gala audience applauding warmly in a big theater, steady applause, no cheering, no music', 4.0],
  // fabrica (the one-man workforce): a generic candy factory and a film set, nothing from any film or its songs
  factory: ['Generic candy factory machinery ambience: conveyor belts rattling steadily, soft rhythmic pistons puffing steam, wrapping machines clicking, no music, no voices', 5.0],
  tap: ['Tap dance shoes on a wooden studio floor, a short lively routine of quick shuffles, toe taps and heel clicks, close and dry, no music', 2.5],
  servo: ['Motion control camera robot arm moving: a smooth electric servo motor whine rising and falling while its dolly glides along a metal rail, close, dry, no music', 3.0],
  shrink: ['Cartoon slide whistle sliding down in pitch, a comedic shrinking sound, dry, no music', 1.2],
  boing: ['Cartoon spring boing, a wobbly comedic jaw harp twang bounce, dry, no music', 0.8],
  guitar: ['A single loud distorted electric guitar power chord strummed once and left ringing, rock, dry, no drums', 2.0],
  drumroll: ['Rock drum fill: a fast snare and tom roll down the drum kit ending on a big crash cymbal, dry, no other instruments', 1.8],
  choir: ['A small group of men singing a wordless sustained ooh chord that opens into a bright laa, warm simple harmony, no lyrics, no instruments, close, dry', 4.0],
  vox: ['One man singing a single long wordless ooh note at a steady pitch that opens into laa, no vibrato, no lyrics, no instruments, close, dry', 3.0],
  register: ['Old mechanical cash register: a key pressed, the drawer sliding open and a bright bell cling, close, dry, no music', 1.2],
  stamp: ['A rubber stamp pressed hard onto an envelope on a wooden desk, one firm thump, close and dry', 0.5],
  shh: ['A person whispering a long shhh asking for silence, close to the microphone, dry, no music', 1.2],
  // padre (the actor inside the villain suit): a 1979 film set, a pub, an office, a 1980 cinema and a dubbing booth.
  // Nothing from any film: no themes, no breathing masks, no glowing-sword hums.
  fan: ['Giant wind machine fan on a film sound stage blowing hard: a deep steady rotor hum with a strong rush of air, no music, no voices', 4.0],
  fog: ['Theatrical fog machine pumping out smoke: a steady pressurised hiss with soft sputters, close, no music', 3.0],
  lamps: ['Big old studio arc lamps humming on a film set: a steady low electrical buzz with a faint crackle, no music, no voices', 4.0],
  zipper: ['A long heavy zipper pulled up slowly on the back of a thick costume, close and dry, no music', 1.2],
  neckcrack: ['A big man cracking his neck: two crunchy joint cracks, close and dry, comedic, no music', 0.8],
  unfold: ['A small sheet of paper folded in four being unfolded: crisp paper crinkles, close and dry, no music', 1.2],
  clapper: ['A film slate clapperboard snapped shut once: one sharp wooden clap, close and dry, no voices, no music', 0.5],
  heart: ['A slow heavy human heartbeat thumping, deep and tense, close, no music', 3.0],
  pub: ['Busy English pub ambience in the 1970s: a crowd murmuring and chatting, glasses clinking, a little laughter, no music, no television', 5.0],
  dart: ['A dart thrown into a bristle dartboard: one short sharp thunk, close and dry, no music', 0.5],
  copier: ['An old 1970s office photocopier making a copy: the motor hums, the light bar slides across with a whirr and a page is fed out, close, no music', 3.0],
  projector35: ['A 35mm film projector running in a cinema projection booth: a steady motor whirr and the fast soft clatter of the film through the gate, no music, no voices', 4.0],
  audgasp: ['A cinema audience all gasping in shock at once: a sharp collective intake of breath and a few stunned murmurs, indoor hall, no music', 1.6],
  seatflip: ['A folding cinema seat springing up loudly as someone stands up fast: a springy wooden clack, close, no music', 0.6],
  reel: ['Reel to reel tape recorder: a heavy button clunk, the motor starting up and the reels spinning steadily, then a small record button click, close, dry, no music', 2.5],
  nose: ['Cartoon nose growing longer: a comedic rising rubbery squeak stretch, like a slide whistle and a balloon, dry, no music', 1.0],
  poke: ['A fingertip poking a man on the chest three times: soft quick thumps on a cotton shirt, close and dry, comedic, no music', 1.0],
  // dientes (the pirate with the gold teeth): a 2002 film set in a tropical bay, a make-up trailer, a screening room, an
  // office, a dentist, a theme-park boat ride in a cave and a gala. Nothing from any film or ride: no themes, no ride songs.
  cling: ['A single bright sparkle cling of light glinting off a gold tooth: one crystal clear high metallic ting with a short shimmering twinkle tail, cartoon, dry, no music', 1.0],
  tictic: ['A fingernail tapping twice on a metal tooth crown: two tiny crisp hollow metallic ticks, very close and dry, no music', 0.6],
  shipsink: ['A wooden sailing ship sinking: heavy timbers creaking and groaning, water rushing in and big gurgling glug glug bubbles rising, no music, no voices', 3.0],
  eyeliner: ['A soft cosmetic eye pencil drawing a line on skin: one short smooth waxy scratch stroke, very close and dry, no music', 0.7],
  whispers: ['Several people whispering gossip one after another in a chain: quick hushed unintelligible whispers passing from ear to ear, close, dry, no music', 2.5],
  gibberish: ['A cartoon man mumbling comic gibberish: a slurred unintelligible babble of nonsense syllables, no real words, close, dry, no music', 2.0],
  deskslam: ['A fist slamming down hard on a big wooden office desk: one heavy bang with small desk objects rattling and jumping, close, no music, no voices', 1.0],
  caps: ['Small gold tooth caps dropped one by one onto a steel dental tray: three tiny bright clinks and tinkles, close and dry, no music', 1.2],
  crt: ['An old CRT tube television switched on: a click, a soft thump and the rising high pitched whine of the tube with a little static crackle, close, no music, no voices', 1.5],
  ride: ['A theme park boat ride in a dark indoor water channel: water lapping and splashing, a wooden boat bumping the rail, people laughing happily in the distance, no music', 4.0],
  counter: ['Mechanical counter reels rolling fast with rattling clicks, slowing down and stopping, then one bright bell ding, no music', 2.0],
  powerdrill: ['A cordless power drill driving a screw in short bursts inside a big rocky cave, with a long echo, no music, no voices', 2.5],
  animatronic: ['An old animatronic robot puppet moving its arm in jerky steps: short buzzy electric servo motor zzt zzt bursts with small pneumatic hisses, close, no music', 2.0],
  phoneshots: ['Digital camera shutter sound effect: four quick photo snaps one after another, crisp mechanical shutter clicks, close and dry, no music', 1.5],
  boatoh: ['A small group of theme park visitors in a boat exclaiming a surprised oh all at once, then a few delighted laughs, indoor, no music', 2.0],
  audlaugh: ['A full cinema audience bursting into big hearty laughter all at once, then laughing on, indoor hall, no music', 3.0],
  gulls: ['A few seagulls crying over a tropical bay, near and far calls, light breeze, no waves, no music', 3.0],
  // ironman (the actor who said he WAS the hero): a 2007 press-conference set, a newsstand, a 2006 boardroom and screen
  // test, an editing room, a premiere, a 2018 chroma stage and a studio backlot. Nothing from any film or its music: no
  // songs, no themes, no suit or thruster sounds.
  flashburst: ['A burst of compact digital point-and-shoot cameras at a press conference in 2007: about ten quick shutter clicks and flash pops overlapping, each followed by the rising high pitched whine of the flash recharging, close, no voices, no music', 2.5],
  pressroom: ['A press conference room before it starts: about forty journalists murmuring quietly, papers rustling, folding chairs creaking, an occasional camera shutter click, indoor, unintelligible voices, no music', 5.0],
  pressup: ['A room of journalists leaping to their feet at once: folding chairs scraping and clattering back, an excited uproar of reporters shouting questions over each other, unintelligible, a storm of camera shutters, indoor, no music', 3.0],
  clonk: ['A big hollow metal diving suit armor clonking: one deep resonant clonk of thick rounded steel plates, close and dry, no music', 0.8],
  metalpat: ['A hand patting the shoulder of a hollow metal armor suit twice: two quick dull hollow metallic pats, close and dry, no music', 0.7],
  gullcomic: ['A comical cartoon seagull squawk: one funny exaggerated nasal caw with a goofy squeak at the end, dry, no music', 0.8],
  helm: ['A wooden ship steering wheel spun quickly by hand: a fast ratcheting wooden clicking and a creak of the old wheel, close and dry, no music', 1.2],
  scissors: ['A big pair of steel scissors opening wide: two crisp metallic clicks, clic clic, very close and dry, no music', 0.6],
  folderslide: ['A thick cardboard file folder stuffed with papers shoved across a long polished wooden conference table, sliding with a papery swish and stopping, close, no music', 1.2],
  tablecups: ['A fist banging hard on a big wooden conference table: one heavy bang and four porcelain coffee cups jumping and rattling on their saucers, close, no voices, no music', 1.2],
  execlaugh: ['A small group of five business executives in a quiet room bursting into hearty laughter all at once, men and women, warm and genuine, then laughing on, indoor, no music', 2.5],
  sticker: ['A big vinyl sticker peeled quickly off its backing sheet and slapped down hard with a palm onto a metal film can: a short peel and a flat slap, close and dry, no music', 0.8],
  ovation: ['A packed movie theater on opening night jumping to a standing ovation: thunderous applause, cheering and whistles, big indoor hall, no music', 4.0],
  tung: ['A huge stage floodlight being switched on: one heavy electrical clunk with a deep resonant metallic tung ringing out and a short low buzz, dry, no music', 1.2],
  editroom: ['A quiet film editing room: the steady soft hum of computer fans and hard drives with a faint air conditioning hiss, indoor, no voices, no music', 4.0],
  mouse: ['A computer mouse clicked twice: two crisp small plastic clicks, very close and dry, no music', 0.5],
  golfcart: ['An electric golf cart driving past slowly on a film studio backlot street: the soft whine of the electric motor and tyres rolling on asphalt, passing by, outdoors, no voices, no music', 3.0],
  asphalt: ['Slow heavy footsteps of one man walking on asphalt in thick rubber soled boots, with a faint clack of hard plastic costume plates on each step, outdoors, close, no music', 3.0],
  breath: ['A man taking one slow nervous deep breath in through the nose, then a short sigh out, very close and dry, no music', 1.5],
  // volvere (the actor who was to be the hero): a 1983 Los Angeles restaurant, a night street film set in the rain, the
  // actor's chair, a police-station set, a 2005 living room, a 1993 video store and the 1991 night set. Nothing from any
  // film or its music: no themes, no metallic score hits, no weapons, no vehicles from the films.
  diner: ['A busy Los Angeles restaurant at lunchtime in the early 1980s: diners murmuring and chatting, cutlery clinking on china plates, glasses set down, a little distant laughter, indoor, unintelligible voices, no music', 5.0],
  cork: ['A wine bottle being uncorked: one loud hollow cork pop and a short fizzy hiss, close and dry, no music', 0.8],
  saucer: ['A porcelain coffee cup set down on its saucer on a tablecloth: one soft ceramic clink with a tiny rattle, close and dry, no music', 0.6],
  scribble: ['A pencil writing fast on a small paper notepad, quick scratchy strokes, then stopping abruptly, very close and dry, no music', 1.2],
  crossout: ['A pencil crossing out a line of handwriting on a notepad: three hard fast scratchy back and forth strokes, very close and dry, no music', 0.8],
  joints: ['A cartoon robot moving its arms and head stiffly: short squeaky metal joint creaks and tiny whirring servo zips, comical, close and dry, no music', 1.6],
  rainstreet: ['Light rain at night on a wet city street: a fine drizzle pattering on asphalt and puddles, the steady electrical buzz of sodium street lamps, a car passing far away, outdoors, no voices, no music', 5.0],
  generator: ['An outdoor film set at night: a diesel generator droning steadily some distance away, a little rain, crew moving equipment far off, outdoors, no voices, no music', 5.0],
  walkie: ['A big 1980s handheld walkie-talkie: a squelch click, a short burst of crackly unintelligible radio voice and the squelch tail, close, no music', 1.5],
  ceilingfan: ['An old ceiling fan turning in a quiet room: the soft rhythmic whoosh of the blades and a faint motor hum with a slight wobble tick, indoor, no voices, no music', 4.0],
  yawn: ['A man yawning long and loud, a comic bored yawn ending with a little smack of the lips, close and dry, no music', 1.8],
  tvapplause: ['A television studio audience applauding and cheering for a few seconds, a canned TV show applause track, indoor, no music, nobody speaking', 3.0],
  popcorn: ['A big handful of popcorn tossed in the air from a plastic bowl, crunchy kernels scattering and pattering down on a sofa, close, no music', 1.5],
  rewinder: ['A 1990s VHS tape rewinder machine: a plastic lid clunk, a fast whirring motor spinning up as the tape rewinds, then a click and the lid popping open, close, no music', 3.0],
  shopbell: ['A small brass bell above a shop door jingling as the door opens, close, no music, no voices', 1.2],
  kidlaugh: ['A small boy giggling with delight, a short bubbly happy child laugh, close, no music', 1.4],
  family: ['A father, a mother and a little girl on a sofa cheering together at the television: a happy whoop and laughter, indoor living room, no words, no music', 2.0],
  crewclap: ['A small film crew of about fifteen people outdoors at night applauding and whistling warmly for an actor arriving, a few cheers, no music', 3.0],
  wetsteps: ['Heavy work boots walking slowly on wet asphalt at night, splashy footsteps with a slight echo between buildings, outdoors, no music', 3.0],
  tally: ['A pencil drawing quick short tally marks on a paper notepad: five fast tick strokes and one longer diagonal stroke across them, very close and dry, no music', 1.2],
  marker: ['A thick felt tip marker drawing one fast squeaky line across a white card, close and dry, no music', 0.6],
  sip: ['A man taking a quick loud slurping sip of hot coffee from a cup, comic, close and dry, no music', 0.8],
  vandoor: ['A van sliding side door rolled shut with a heavy metallic clunk, outdoors at night, no music, no voices', 1.0],
  // siempre (the actor who knew the professor's secret): a 2000 film stage in an old aircraft hangar, a production cabin
  // by the runway, a writer's study in Edinburgh, a London kitchen in the rain, a bookshop at midnight in 2007 and a park.
  // Nothing from any film or its music: no themes, no celesta, no wands, owls, trains or spells.
  stage2000: ['Inside a big film sound stage in an old aircraft hangar between takes in 2000: a film crew murmuring quietly far off, big lamps humming, a light stand being moved, cables dragged, a large echoing hangar, unintelligible voices, no music', 5.0],
  classroom: ['A quiet old school classroom with wooden desks: a few children fidgeting, desk lids and wooden chairs creaking softly, a pencil rolling, a small cough, indoor, unintelligible, no music', 4.0],
  coatflap: ['A man spinning round quickly in a heavy tweed jacket: one short whipping cloth flap swish of the jacket tails, close and dry, no music', 0.6],
  canvaschair: ["A big man dropping down into a film director's wooden folding chair with a canvas seat: the canvas taking the weight and the wooden frame creaking, close and dry, no music", 0.8],
  ruler: ['A long wooden blackboard ruler slapped into the palm of a hand: one sharp hollow woody smack, close and dry, no music', 0.5],
  keydrop: ['A tiny metal key falling on a concrete floor: two small bright tinkles and a little bounce, close and dry, no music', 0.8],
  lightoff: ['A big film studio floodlight switched off: one heavy electrical clunk and the lamp hum dying away, large hangar, no music', 1.2],
  phonering: ['A British home telephone from the 1990s ringing twice with the classic electronic double ring, brr-brr, brr-brr, indoor, close, no music', 2.5],
  rainwindow: ['Rain at night pattering steadily on a kitchen window pane, drops running down the glass, a soft gust now and then, heard from inside, no thunder, no music', 5.0],
  kettle: ['An electric kettle on a kitchen counter coming to the boil: a rising rumble and bubbling with a soft low whistle of steam, close, no music', 3.0],
  notebook: ['A soft black notebook: its elastic strap pulled off and snapping, then the cover flipped open, very close and dry, no music', 1.0],
  pen: ['A fountain pen writing quickly in joined-up handwriting on a paper notebook page: smooth scratchy nib strokes, very close and dry, no music', 2.5],
  bookcrowd: ['An excited crowd of about a hundred fans inside a big bookshop late at night: expectant murmuring and chattering, a few giggles and shushes, indoor, unintelligible voices, no music', 5.0],
  bookcheer: ['A crowd of fans inside a bookshop erupting into cheers, screams of joy and applause at midnight, party poppers popping, indoor, no words, no music', 3.0],
  boxcut: ['A box cutter slicing quickly through the packing tape of a cardboard box, then the cardboard flaps torn open, close and dry, no music', 1.2],
  newbook: ['A brand new thick hardback book opened for the first time: the stiff spine creaking and crisp new pages fanning, close and dry, no music', 1.2],
  frost: ['Frost spreading fast over a cold glass window: crisp crackling ice crystals growing with tiny glassy tinkles, close, no music', 1.6],
  locket: ['A small old brass locket on a chain snapping open with a tiny hinge click, very close and dry, no music', 0.6],
  pigeons: ['A London park on a summer morning: pigeons cooing and fluttering near a bench, a red double decker bus passing far away, children far off, light breeze in plane trees, outdoors, no music', 5.0],
  duogasp: ['A man and a ten year old boy both gasping a short surprised oh at exactly the same moment, comic, close, no words, no music', 0.8],
  sweetbag: ['A small plastic bag of gummy sweets crinkled and shaken, offered to someone, crinkly, close and dry, no music', 0.8],
  // instrument one-shots for the music
  kick: ['Single punchy kick drum one shot, dry, hip hop', 0.5],
  clap: ['Single snappy hand clap one shot, dry', 0.5],
  hat: ['Loud crisp closed hi-hat cymbal hit, single drum one shot', 0.5],
  shaker: ['Single shaker hit one shot, dry', 0.5],
  pizz: ['Single pizzicato violin pluck note, middle C, dry, one shot', 0.8],
  marimba: ['Single marimba note C5, one shot, dry', 1.0],
  bass: ['Single plucked upright double bass note C2, one shot, dry', 1.0],
};

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  for (const [name, [text, dur]] of Object.entries(SFX)) {
    const f = path.join(OUT, `${name}.mp3`);
    if (fs.existsSync(f)) continue;
    const res = await fetch('https://api.elevenlabs.io/v1/sound-generation?output_format=mp3_44100_128', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'xi-api-key': process.env.ELEVENLABS_API_KEY || 'proxy-injected' },
      body: JSON.stringify({ text, duration_seconds: dur, prompt_influence: 0.6 }),
    });
    if (!res.ok) { console.error(name, res.status, await res.text()); process.exit(1); }
    fs.writeFileSync(f, Buffer.from(await res.arrayBuffer()));
    console.log('sfx:', name);
  }
}
