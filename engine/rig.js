/* ============================================================================================================
   RIG — character animation for LITTLE CHAOS.  Everything is a pure function of time (stateless frames).
   Test reel: node engine/render.js modelsheet sheet 0.5   (episodes/modelsheet.art.js shows every feature below)

   person(o, t) -> SVG string, origin between the feet, about 870 units tall at s = 1.
     o : parameters | t => parameters | { ...parameters, perf: t => parameters }     (function forms give true follow-through:
         the rig samples them at t, t-0.07 and t-0.15 for hair / string / hand lag, smears, auto expression blends, blink on gaze change)
     t : global time in seconds (c.T) | the stage context c (life runs on c.T, the function form receives scene time c.t)
     Characters: otis(o, t), O1/O2/O3 (cast.js), person({ ...SAL, ...o }, t), or  const sal = RIG.actor(SAL);  sal(o | fn, t).
     When wrapping a function form yourself use RIG.merge(BASE, oOrFn) instead of { ...BASE, ...o }.

   LOOK       skin top pants shoes hair('cut'|'mop'|'long'|'bun'|'none') hairColor browColor browW nose teeth bags stubble unibrow mustache
              glasses shades goggles hood pocket logo stain plaid coat tank sleeve bw(body width) headExtra(svg) flies stink steam seed
              stacheUp(-1 the moustache droops .. 0 .. 1 it curls up) bodyExtra(svg worn over the torso, under the front arms and the head: a cape, a bib; arms with zL / zR: 1 stay under it) backExtra(svg behind the body: a flying cape)
   PLACE      s(scale) mirror x y rot hop sq(1 = on model; volume is conserved: wider when shorter) back: 1 (rear view)
   POSE       armL armR: pose name | [elbowX, elbowY, handX, handY] (right-arm coordinates, shoulder at [122, -478])
                poses: down up cheek out hip point hold head wave flex chest chin fist reach shrug eyes back grip nose forward startle guard
                guardLow hug belly clasp pray palm neck trex pump fistLow limp grand present tug specs claw hair cover thumb stop pocket cross clap
              handL handR: ball open fist point thumb pinch wave flat      itemL itemR: svg held in the hand      zL zR: 1 = arm behind the body
              armsBack lean tilt turn(-1..1 three-quarter view) nod headX headY hipX crouch chest(-1..1) shrug shrugL shrugR tip(toes 0..1)
              sit(0..1) footL footR ([dx, dy] channel) walk | run: phase (radians, PI per step) wk(0..1 blend) stride lift
              look: [x, y] pupils   lookAt: [x, y] point in character coordinates (eyes + a little head)
              cross: px   each pupil moves that far toward the nose (crossed eyes: 14 is plenty), added to look / lookAt
   FACE       expr: name (below) | numeric record      eye / mouth / lid: legacy overrides (any key of RIG.EYES / RIG.MOUTHS, mouth: 'talk')
              blink: 0..1 extra lid   blush sweat tears shiver qmark bang
              expr0 exprK exprB: blend from expr0 to expr (written by act(); you rarely set them)
   SPEECH     talk: 0..1 mouth openness | c.say('key') object { on, open, t, k } | 'key' of TIMING.vox.   gesture: 1 | -1 hand beats while speaking.
              Visemes (closed / small / E / A / O) are layered on the current emotion; jaw, head accents and brows follow the envelope.
   LIFE       life: 0..1 (default 1; 0 = frozen). Breathing, weight shift, irregular blinks (some double), saccades, head drift, moving holds.
              tempo (speed of the idle, e.g. .6 slow, 1.25 jittery) sway (size of the idle). Hair, hoodie strings, ears, tails trail the motion.

   EXPRESSIONS (expr:)  neutral calm happy grin ecstatic laugh smug shy nervous awkward worried scared panicked shocked surprised angry furious
              sad devastated crying confused suspicious disgusted queasy determined pleading love dreamy relieved deadpan sleepy pain scream wow
              proud think frustrated dizzy dazzled talk gasp shut wink manic evil yawn pout
              legacy names still work: shock worry fear cry disgust relief embarrassed bored terrified starstruck
   act(t, [[time, expr, 'snap' | seconds?], ...]) -> blended change: blink + squash anticipation, overshoot, settle.   ...act(t, [[0, 'happy'], [1.2, 'shocked']])
   K(t, [[time, value, ease?], ...]) keyframes;  AK(t, [[time, armPose], ...]) arm keys on arcs with overshoot;  RIG.reach(x, y, side) -> arm pose to a point.

   ACTING HELPERS   helper(t, t0, options?) -> bundle of channels; spread any number of them into the parameters, they add up and return {} when idle.
     Common options: face: 'expr' (worn while the move is on), hold / dur: seconds, side or dir: 1 | -1, amp.
       ...ACT.take(t, 1.2, { face: 'shocked' })          anticipation, jump, arms out, settle
       ...ACT.doubleTake(t, 1, { dir: 1 })               glance, look away, whip back
       ...ACT.flinch(t, 1, { dir: 1 })                   recoil from a threat on side dir
       ...ACT.cringe(t, 1)        ...ACT.slump(t, 1)     shrink with embarrassment / deflate
       ...ACT.laugh(t, 1, { dur: 2 })   ...ACT.shiver(t, 1, { dur: 2 })   ...ACT.facepalm(t, 1)
       ...ACT.nod(t, 1, { n: 2 })       ...ACT.headShake(t, 1, { n: 3 })  ...ACT.shrug(t, 1)
       ...ACT.point(t, 1, { side: 1 })  ...ACT.point(t, 1, { at: [300, -900] })   ...ACT.wave(t, 1, { dur: 1.5, big: 1 })
       ...ACT.fistPump(t, 1)            ...ACT.clap(t, 1, { n: 6 })
       ...ACT.wring(t, 1, { dur: 3 })   ...ACT.tugString(t, 1)   ...ACT.scratchNeck(t, 1)   ...ACT.tapFoot(t, 1)      fidget loops (no dur = forever)
       ...ACT.leanIn(t, 1, { dir: 1, hold: 1 })   ...ACT.leanBack(t, 1)   ...ACT.startle(t, 1)   ...ACT.faint(t, 1, { dir: 1 })   ...ACT.puff(t, 1)
       ...ACT.gaze(t, [[0, [400, -900]], [1.5, 'cam']])   ...ACT.lookAt(t, 1, [x, y])            eyes lead, head follows, blink on big changes
       ...ACT.sitDown(t, 1)   ...ACT.standUp(t, 3)   ...ACT.turnAround(t, 1, { to: 'back' | 'front', dir: 1 })   ...ACT.sneak(t, 0, { move: 1 })
       ...ACT.walkTo(t, t0, t1, x0, x1)   ...ACT.runTo(t, t0, t1, x0, x1)                        feet locked to the distance, 3/4 turn, lean, settle
     Signature moves:  Sal ...ACT.flourish(t, 1)  ...ACT.stacheTwitch(t, 1)     Pearl ...ACT.adjustGlasses(t, 1)  ...ACT.manic(t, 1)
                       Zoe ...ACT.hairFlip(t, 1)  ...ACT.bounce(t, 1)           Chad  ...ACT.flex(t, 1)  ...ACT.sup(t, 1)
     Helper names are also plain globals when the name was free (take, flinch, laugh, ...); head shake is headShake / ACT.headShake.
     Example:  O2(q => ({ expr: 'happy', ...ACT.take(q, c.w('trimmer'), { face: 'panicked' }), ...ACT.slump(q, c.w('years')) }), c)

   cat(o, t)   expr: judge side roll open shock hiss sleep smug happy | act(...)    loaf(0..1) walk(phase) x y hop sq look tilt blink s seed life
               item paw pin tail;   ...ACT.slowBlink(t, 1)  ...ACT.tailFlick(t, 1)  ...ACT.earTwitch(t, 1, { side: 1 })  ...ACT.loaf(t, 1, { up: 0 })

   QC          every head's skin shape is wrapped in <g data-qc="face">; text drawn by the rig (zzz, ?, !) in <g data-qc="text">.
   ============================================================================================================ */
const RIG = (() => {
  const PI = Math.PI, TAU = PI * 2, sin = Math.sin, cos = Math.cos, abs = Math.abs, min = Math.min, max = Math.max, sqrt = Math.sqrt, sign = Math.sign, hypot = Math.hypot, exp = Math.exp;
  const f1 = v => (+v).toFixed(1), f3 = v => (+v).toFixed(3), T2 = T;   // T2: lib's text helper (T is the time inside person / cat)
  const smooth = x => { x = clamp(x); return x * x * (3 - 2 * x); };
  const seg = (t, a, b) => clamp((t - a) / (b - a));            // 0..1 while t goes a..b
  const sm = (t, a, b) => smooth((t - a) / (b - a));            // the same, eased
  const bump = (t, a, b) => t <= a || t >= b ? 0 : sin(PI * (t - a) / (b - a));   // 0 -> 1 -> 0
  const spring = (d, w = 20, z = 9) => d <= 0 ? 0 : 1 - exp(-d * z) * cos(d * w);   // step with overshoot and settle
  const ring2 = (d, w = 24, z = 8) => d <= 0 ? 0 : exp(-d * z) * sin(d * w);          // decaying wobble after an impact
  const hash = (i, s = 0) => rnd(i * 1.618 + s * 12.9898 + .5);
  // slow organic drift in -1..1 (three incommensurate sines)
  const wob = (t, s = 0) => sin(t + s * 2.1) * .55 + sin(t * 1.73 + s * 5.3 + 1.3) * .3 + sin(t * 2.91 + s * 3.7 + 4.1) * .15;
  // latest event at or before t in an irregular stream with mean period L -> [time, index]
  const lastEvt = (t, L, s) => { const i = Math.floor(t / L), e = (i + hash(i, s) * .8) * L; return t >= e ? [e, i] : [(i - 1 + hash(i - 1, s) * .8) * L, i - 1]; };
  const blinkCurve = d => d < 0 ? 0 : d < .067 ? d / .067 : d < .11 ? 1 : d < .25 ? 1 - smooth((d - .11) / .14) : 0;
  const autoBlink = (t, s) => { const [e, i] = lastEvt(t, 3.3, s + 11); let b = blinkCurve(t - e); if (hash(i, s + 5) < .22) b = max(b, blinkCurve(t - e - .3)); return b; };
  const saccade = (t, s) => { const L = 1.9, [e, i] = lastEvt(t, L, s + 23), [, j] = lastEvt(e - 1e-3, L, s + 23);
    const tg = k => hash(k, s + 29) < .42 ? [0, 0] : [(hash(k, s + 31) - .5) * 15, (hash(k, s + 37) - .5) * 7], a = tg(j), b = tg(i), k = smooth((t - e) / .07);
    return [lerp(a[0], b[0], k), lerp(a[1], b[1], k)]; };

  // ---------- keyframes ----------
  const mixv = (a, b, k) => Array.isArray(a) ? a.map((v, i) => lerp(v, b[i], k)) : lerp(a, b, k);
  const K = (t, keys, ease = eio) => {
    if (t <= keys[0][0]) return keys[0][1];
    for (let i = 0; i < keys.length - 1; i++) { const a = keys[i], b = keys[i + 1]; if (t < b[0]) return mixv(a[1], b[1], (a[2] || ease)((t - a[0]) / (b[0] - a[0]))); }
    return keys[keys.length - 1][1];
  };
  // arm poses: [elbowX, elbowY, handX, handY] for the screen-right arm; the left arm is mirrored. Negative x crosses the body.
  const ARMS = {
    down: [178, -380, 168, -262], up: [215, -570, 240, -735], cheek: [215, -440, 128, -610], out: [240, -440, 325, -480], hip: [225, -395, 150, -318],
    point: [225, -480, 335, -540], hold: [200, -385, 110, -410], head: [236, -640, 110, -880], wave: [220, -560, 300, -700], flex: [250, -500, 200, -640],
    chest: [205, -400, 60, -430], chin: [200, -430, 40, -560], fist: [215, -520, 190, -660], reach: [220, -470, 300, -420], shrug: [240, -500, 290, -560],
    eyes: [210, -470, 62, -700], back: [150, -400, 90, -300], grip: [215, -360, 205, -300], nose: [190, -450, 20, -650], forward: [170, -450, 150, -480],
    // added with the acting helpers
    startle: [250, -486, 300, -596], guard: [232, -530, 112, -664], guardLow: [214, -470, 96, -548], hug: [176, -396, -34, -424], belly: [204, -372, 52, -332],
    clasp: [176, -392, 20, -372], pray: [178, -470, 12, -516], palm: [216, -516, 30, -720], neck: [276, -606, 132, -648], trex: [176, -436, 132, -496],
    pump: [224, -600, 194, -796], fistLow: [210, -414, 156, -404], limp: [152, -380, 152, -238], grand: [262, -540, 352, -664], present: [250, -430, 322, -404],
    tug: [200, -428, 38, -440], specs: [212, -540, 136, -704], claw: [242, -474, 196, -566], hair: [262, -590, 196, -716], cover: [204, -436, 26, -596],
    thumb: [222, -430, 252, -488], stop: [226, -470, 268, -610], pocket: [182, -344, 112, -292], cross: [186, -404, -6, -404], clap: [180, -430, 22, -452],
  };
  const armP = p => Array.isArray(p) ? p : ARMS[p] || ARMS.down;
  const SHO = [122, -478];   // shoulder, in the arm's own (mirrored) coordinates
  // blend two arm poses. ke moves the elbow, kh the hand (it trails and may overshoot); the hand bows out on an arc around the shoulder.
  const armMix = (A, B, ke, kh = ke) => {
    const ax = A[2] - SHO[0], ay = A[3] - SHO[1], bx = B[2] - SHO[0], by = B[3] - SHO[1], ra = hypot(ax, ay), rb = hypot(bx, by);
    let da = Math.atan2(by, bx) - Math.atan2(ay, ax); if (da > PI) da -= TAU; if (da < -PI) da += TAU;
    const an = Math.atan2(ay, ax) + da * kh, r = lerp(ra, rb, kh), w = ra > 30 && rb > 30 && abs(da) < 2.6 ? .5 : 0;
    return [lerp(A[0], B[0], ke), lerp(A[1], B[1], ke), lerp(lerp(A[2], B[2], kh), SHO[0] + cos(an) * r, w), lerp(lerp(A[3], B[3], kh), SHO[1] + sin(an) * r, w)];
  };
  const overE = u => u < .76 ? 1.07 * eio(u / .76) : 1 + .07 * (1 - smooth((u - .76) / .24));   // ease in-out, pass the target a little, settle
  // AK(t, [[time, pose, ease?], ...]) -> arm pose at t. Poses are names from ARMS or [ex, ey, hx, hy].
  // Default motion: the hand follows an arc, starts a beat after the elbow and overshoots slightly. Give an ease (eo, eio, t => t) for a plain move.
  const AK = (t, keys, ease) => {
    const n = keys.length; if (t <= keys[0][0]) return armP(keys[0][1]).slice();
    for (let i = 0; i < n - 1; i++) { const a = keys[i], b = keys[i + 1]; if (t < b[0]) { const u = (t - a[0]) / (b[0] - a[0]), e = a[2] || ease, A = armP(a[1]), B = armP(b[1]);
      return e ? armMix(A, B, e(u)) : armMix(A, B, eio(clamp(u * 1.18)), overE(clamp((u - .1) / .9))); } }
    return armP(keys[n - 1][1]).slice();
  };
  // reach(x, y, side) -> arm pose whose hand is at the point (x, y) in character coordinates; side 1 = screen-right arm, -1 = left
  const reach = (x, y, side = 1, bend = 1) => { const hx = x * side, dx = hx - SHO[0], dy = y - SHO[1], d = hypot(dx, dy) || 1, e = sqrt(max(0, 13924 - d * d / 4)) * .9 * bend + 14;
    let nx = dy / d, ny = -dx / d; if (nx * .75 + ny * .66 < 0) { nx = -nx; ny = -ny; }   // the elbow prefers to go out and down
    const gx = nx * .5 + .6, gy = ny * .5 + .53, g = hypot(gx, gy);
    return [SHO[0] + dx / 2 + gx / g * e, SHO[1] + dy / 2 + gy / g * e, hx, y]; };

  // ---------- expression changes ----------
  // shape of a change that takes D seconds: anticipation (2-3 frames against the move), fast travel, overshoot, settle
  const xfade = (d, D = .3) => { const u = d / D; if (u >= 1.45) return null;
    const k = u < .2 ? -.13 * sin(PI * u / .2) : u < .62 ? 1.12 * eio((u - .2) / .42) : u < 1 ? 1 + .12 * (1 - smooth((u - .62) / .38)) : 1;
    return { k, hs: 1.0 * bump(u, 0, .3) - .95 * bump(u, .26, .74) + .3 * bump(u, .74, 1.1) - .1 * bump(u, 1.1, 1.45), bl: bump(u, 0, .34) }; };
  // act(t, [[time, 'expr', opt?], ...]) -> { expr, expr0, exprK, ... }: the face blends from the previous expression with anticipation,
  // overshoot, a blink and a small squash of head and body. opt: 'snap' = instant swap, or a number = seconds the change takes (default .3).
  const act = (t, keys) => {
    let i = 0; for (let j = 1; j < keys.length; j++) if (t >= keys[j][0]) i = j;
    const k = keys[i], e = k[1]; if (i === 0 || k[2] === 'snap' || keys[i - 1][1] === e) return { expr: e };
    const f = xfade(t - k[0], typeof k[2] === 'number' ? k[2] : .3); if (!f) return { expr: e };
    const id = 'act@' + k[0];
    return { expr: e, expr0: keys[i - 1][1], exprK: f.k, exprB: f.bl, ['hs+' + id]: f.hs, ['sq*' + id]: 1 - .012 * f.hs, ['shrug+' + id]: 3 * f.hs };
  };

  // ---------- expressions: everything is numbers, so any two faces can be blended ----------
  // eye: m mode (ball | arc | sqz | heart | star | spiral | x), rx ry size, p pupil radius, py pupil drop, hl highlight, lu / ll upper and lower lid 0..1,
  //      la lid slant in degrees (+ angry, - sad), k arc curve (-1 happy ^, 1 closed), sh big shine, wl welling tears, ly how much the gaze moves vertically
  const EYE0 = { m: 'ball', rx: 40, ry: 46, p: 17, py: 0, hl: 1, lu: 0, ll: 0, la: 0, k: 0, sh: 0, wl: 0, ly: 1 };
  const EYES = {
    open: {}, half: { lu: .48, py: 12 }, wide: { ry: 52, p: 10, hl: 0 }, squint: { ry: 24, ly: 0 },
    happy: { m: 'arc', k: -1 }, closed: { m: 'arc', k: 1 }, squeeze: { m: 'sqz' }, heart: { m: 'heart' }, star: { m: 'star' }, spiral: { m: 'spiral' }, x: { m: 'x' },
    bulge: { rx: 47, ry: 62, p: 7, hl: 0 }, pin: { rx: 43, ry: 55, p: 6, hl: 0 }, shiny: { rx: 45, ry: 51, p: 29, sh: 1 }, soft: { lu: .22, py: 4 },
    droop: { lu: .66, py: 14 }, slit: { lu: .56, ll: .24, py: 5, p: 14 }, glare: { lu: .24, la: 18, ll: .1 }, sadlid: { lu: .3, la: -16, py: 6 },
    well: { ry: 50, p: 24, sh: .7, wl: 1, lu: .14, la: -12 }, line: { m: 'arc', k: .05 },
  };
  // mouth (relative to the mouth point): w half width, c / cl / cr corner height (- is up), u / l middle of the upper / lower lip, ru / rl lip roundness
  //      (0 pointed, 1 round, 2 boxy), tt / tb top / bottom teeth 0..1 (together 1 = clenched), tl tooth lines, tg tongue, wv wn wavy line, ch chatter, out tongue out
  const MOUTH0 = { x: 0, y: 0, w: 34, cl: 0, cr: 0, u: 0, l: 0, ru: 0, rl: 0, tt: 0, tb: 0, tl: 0, tg: 0, wv: 0, wn: 4, ch: 0, out: 0 };
  const MOUTHS = {
    flat: { w: 34 }, smile: { w: 48, c: -12, u: 11 }, frown: { w: 42, c: 10, u: -8 }, smirk: { x: 10, w: 40, cl: 0, cr: -18, u: 3.5 }, skew: { x: 3, w: 33, cl: 10, cr: -12, u: -4.5 },
    wavy: { w: 47, wv: 9, wn: 4 }, o: { w: 24, c: 4, u: -28, l: 36, ru: 1, rl: 1 }, frowno: { w: 44, c: 30, u: -5, l: 22 },
    smileo: { w: 52, c: -16, u: -11, l: 50, rl: 1.4, tg: 1 }, grin: { w: 78, c: -26, u: -17, l: 50, rl: 1.4, tt: .5, tb: .5, tl: 1 },
    grit: { w: 62, c: 4, u: -24, l: 32, ru: 1.8, rl: 1.8, tt: .5, tb: .5, tl: 1 }, chatter: { w: 58, c: 4, u: -26, l: 34, ru: 1.8, rl: 1.8, tt: .5, tb: .5, tl: 1, ch: 1 },
    scream: { w: 62, c: 16, u: -64, l: 96, ru: 1, rl: 1, tt: .2, tg: 1 },
    // added
    smileW: { w: 60, c: -20, u: 17 }, laugh: { w: 74, c: -32, u: -20, l: 76, rl: 1.3, tt: .22, tg: 1 }, agape: { w: 48, c: 44, u: -26, l: 124, ru: 1, rl: 1, tg: .9 },
    wail: { w: 68, c: 30, u: -44, l: 86, ru: .9, rl: 1.2, tt: .15, tg: 1, wv: 4, wn: 7 }, bawl: { w: 60, c: 44, u: -22, l: 32, ru: .6, rl: .3, tt: .2, wv: 2.5, wn: 5 },
    clench: { w: 78, c: 6, u: -28, l: 38, ru: 1.8, rl: 1.8, tt: .5, tb: .5, tl: 1 }, grimace: { w: 72, c: 16, u: -22, l: 36, ru: 1.3, rl: 1.5, tt: .5, tb: .5, tl: 1 },
    wobble: { w: 42, c: 14, u: -6, wv: 5, wn: 5 }, wobsmile: { w: 30, c: -7, u: 6, wv: 3.5, wn: 3 }, wobgrin: { w: 68, c: -12, u: -10, l: 32, ru: .2, rl: 1.2, tt: .5, tb: .5, tl: 1, wv: 3.5, wn: 5 },
    pout: { w: 19, c: 7, u: -7 }, tiny: { w: 12, c: 1, u: -12, l: 14, ru: 1, rl: 1 }, phew: { x: 12, w: 13, c: 2, u: -10, l: 16, ru: 1, rl: 1 },
    bleh: { w: 42, c: 14, u: -12, l: 20, ru: .3, rl: .7, out: 1 }, puffed: { w: 22, c: 2, u: 0, wv: 4, wn: 3 }, firm: { x: 4, w: 38, cl: 3, cr: -9, u: 3 },
    yawn: { w: 34, c: 8, u: -40, l: 58, ru: 1, rl: 1, tg: .7, tt: .12 }, purse: { x: 8, w: 22, cl: 4, cr: -2, u: 2 },
  };
  // expression: brow [angle, raise, arch] (+ angle = inner end down, - raise = up), browR for the screen-right brow, eye / eyeL / eyeR, mouth, look [x, y],
  // then amounts 0..1: blush sweat drop tears joy red green gloom steam vein zzz puff hearts sparkle shiver cheeks, head tilt / nod, dart trem (eyes), wob (lips)
  const FX0 = { blush: 0, sweat: 0, drop: 0, tears: 0, joy: 0, red: 0, green: 0, gloom: 0, steam: 0, vein: 0, zzz: 0, puff: 0, hearts: 0, sparkle: 0, shiver: 0, cheeks: 0, tilt: 0, nod: 0, dart: 0, trem: 0, wob: 0 };
  const EXPR = {
    neutral: { brow: [0, 0], eye: 'half', mouth: 'flat' }, calm: { brow: [0, -4], eye: 'open', mouth: 'smile' },
    happy: { brow: [-4, -12, 5], eye: 'happy', mouth: 'smileW' }, grin: { brow: [-4, -14], eye: 'open', mouth: 'grin' },
    ecstatic: { brow: [-8, -34, 8], eye: 'shiny', mouth: 'laugh', blush: 1, sparkle: 1 },
    laugh: { brow: [-10, -22, 8], eye: { m: 'arc', k: -1.2 }, mouth: 'laugh', joy: 1, nod: -8 },
    smug: { brow: [12, 0], browR: [-4, -22, 4], eye: 'half', look: [11, 2], mouth: 'smirk', tilt: -3 },
    shy: { brow: [-18, -8, 4], eye: 'soft', look: [-12, 10], mouth: 'wobsmile', blush: 2, drop: 1, tilt: 5, nod: 8, wob: .5 },
    nervous: { brow: [-16, -18], browR: [-6, -24], eye: { ry: 50, p: 11, hl: 0 }, mouth: 'wobgrin', sweat: .7, dart: 1, wob: 1 },
    awkward: { brow: [-14, -14], eye: 'open', mouth: 'grin', sweat: 1 },
    worried: { brow: [-18, -12, 4], eye: 'wide', mouth: 'wavy' },
    scared: { brow: [-22, -20, 4], eye: 'wide', mouth: 'chatter', sweat: 1, shiver: 1, trem: 1 },
    panicked: { brow: [-28, -34, 6], eye: 'pin', mouth: 'wail', sweat: 1, gloom: 1, shiver: .7, trem: 1, wob: 2 },
    shocked: { brow: [-4, -44, 6], eye: 'bulge', mouth: 'agape' }, surprised: { brow: [-6, -26], eye: 'wide', mouth: 'o' },
    angry: { brow: [20, 8], eye: 'glare', mouth: 'frown' },
    furious: { brow: [28, 14], eye: { ry: 34, lu: .22, la: 22, ll: .12, p: 11, hl: 0 }, mouth: 'clench', red: 1, steam: 1, vein: 1, shiver: .5 },
    sad: { brow: [-16, -4, 3], eye: 'sadlid', look: [0, 10], mouth: 'frown', nod: 6 },
    devastated: { brow: [-28, -12, 6], eye: 'well', mouth: 'wobble', gloom: .8, nod: 12, wob: 1.4 },
    crying: { brow: [-24, -8, 4], eye: 'closed', mouth: 'bawl', tears: 1, wob: 1 },
    confused: { brow: [14, 4], browR: [-10, -24, 4], eyeL: { ry: 34, p: 15 }, eyeR: { ry: 50, p: 15 }, mouth: 'skew', tilt: 6 },
    suspicious: { brow: [16, 10], browR: [4, -4], eye: 'slit', look: [12, 0], mouth: 'purse' },
    disgusted: { brow: [16, 8], browR: [-8, -10], eye: 'squint', mouth: 'bleh', tilt: -3 },
    queasy: { brow: [-16, -6], browR: [-10, -14], eye: 'droop', mouth: 'puffed', green: 1, sweat: .5, cheeks: 1, wob: .8 },
    determined: { brow: [18, 8], eye: { ll: .16 }, mouth: 'firm', nod: 3 },
    pleading: { brow: [-26, -20, 8], eye: 'shiny', mouth: 'pout', nod: 4, tilt: -3 },
    love: { brow: [-6, -16, 4], eye: 'heart', mouth: 'smileo', blush: 1, hearts: 1 },
    dreamy: { brow: [-8, -16, 6], eye: { lu: .56, py: 4 }, look: [7, -9], mouth: 'smile', blush: 1, tilt: 7, hearts: .6 },
    relieved: { brow: [-12, -8, 4], eye: 'closed', mouth: 'phew', puff: 1, drop: 1 },
    deadpan: { brow: [0, 9], eye: 'slit', mouth: { w: 46, y: 2 } },
    sleepy: { brow: [-6, 4], eyeL: 'closed', eyeR: { lu: .74, py: 16 }, mouth: 'tiny', zzz: 1, nod: 12 },
    pain: { brow: [24, 4], eye: 'squeeze', mouth: 'grimace', joy: .6, shiver: .4, red: .25 },
    // kept from the first version
    scream: { brow: [-20, -20], eye: 'squeeze', mouth: 'scream' }, wow: { brow: [-6, -24], eye: 'wide', mouth: 'smileo' },
    proud: { brow: [-4, -10], eye: 'closed', mouth: 'grin', nod: -4 }, think: { brow: [12, -8], browR: [-8, -18], eye: 'open', mouth: 'smirk', look: [10, -10] },
    frustrated: { brow: [22, 12], eye: 'squint', mouth: 'grit' }, dizzy: { brow: [-8, -10], eye: 'spiral', mouth: 'wavy' },
    dazzled: { brow: [-6, -22], eye: 'star', mouth: 'smileo' }, talk: { brow: [-4, -10], eye: 'open', mouth: 'talk' },
    gasp: { brow: [-10, -28], eye: 'wide', mouth: 'smileo' }, shut: { brow: [-16, -14], eye: 'wide', mouth: 'flat' },
    // extras
    wink: { brow: [-4, -12], browR: [8, 0], eyeL: 'open', eyeR: { m: 'arc', k: -.7 }, mouth: 'smirk' },
    manic: { brow: [-12, -36], browR: [18, -10], eyeL: 'pin', eyeR: 'bulge', mouth: 'wobgrin', shiver: .5, trem: 1, wob: 2.5 },
    evil: { brow: [26, 8], eye: 'glare', mouth: 'grin' }, yawn: { brow: [-8, -12, 4], eye: 'closed', mouth: 'yawn', joy: .4 },
    pout: { brow: [16, 6], eye: 'half', look: [-8, 4], mouth: 'pout' },
  };
  for (const [a, b] of [['shock', 'shocked'], ['worry', 'worried'], ['fear', 'scared'], ['cry', 'crying'], ['disgust', 'disgusted'], ['relief', 'relieved'], ['embarrassed', 'shy'], ['bored', 'deadpan'], ['terrified', 'panicked'], ['starstruck', 'dazzled']]) EXPR[a] = EXPR[b];
  const nEye = e => ({ ...EYE0, ...(typeof e === 'string' ? EYES[e] || EYES.open : e || {}) });
  const nMouth = m => { const src = typeof m === 'string' ? MOUTHS[m] || MOUTHS.flat : m || {}, r = { ...MOUTH0, ...src }; if (src.c != null) { if (src.cl == null) r.cl = src.c; if (src.cr == null) r.cr = src.c; } if (src.l == null) r.l = r.u; delete r.c; return r; };
  const nBrow = b => [b[0], b[1], b[2] || 0];
  const XC = {};
  // nExpr('name' | {...}) -> the numeric face { bL, bR, eL, eR, m, look, f }
  const nExpr = e => {
    const src = typeof e === 'string' ? EXPR[e] || EXPR.neutral : e || EXPR.neutral, key = typeof e === 'string' ? e : null;
    if (key && XC[key] && XC[key].src === src) return XC[key].x;
    const f = { ...FX0 }; for (const q in FX0) if (src[q]) f[q] = +src[q];
    const x = { bL: nBrow(src.brow || [0, 0]), bR: nBrow(src.browR || src.brow || [0, 0]), eL: nEye(src.eyeL || src.eye), eR: nEye(src.eyeR || src.eye), m: nMouth(src.mouth), look: src.look || null, f, talk: src.mouth === 'talk' ? 1 : 0 };
    if (key) XC[key] = { src, x }; return x;
  };
  const lerpO = (a, b, k) => { const r = {}; for (const q in a) { const va = a[q], vb = b[q]; r[q] = typeof va === 'number' && typeof vb === 'number' ? va + (vb - va) * k : (k < .5 ? va : vb); } return r; };
  // two eyes of different kinds change through a closed / tiny pose (q), like a blink
  const mixEye = (a, b, k) => { const kc = clamp(k); if (a.m !== b.m) return kc < .5 ? { ...a, q: max(a.q || 0, kc * 2) } : { ...b, q: max(b.q || 0, (1 - kc) * 2) };
    const r = lerpO(a, b, k); r.lu = clamp(r.lu); r.ll = clamp(r.ll, 0, .6); r.p = max(3, r.p); r.hl = clamp(r.hl); r.sh = clamp(r.sh); r.wl = clamp(r.wl); r.q = lerp(a.q || 0, b.q || 0, kc); return r; };
  const mixMouth = (a, b, k) => { const r = lerpO(a, b, k); r.w = max(8, r.w); r.tt = clamp(r.tt); r.tb = clamp(r.tb); r.tg = clamp(r.tg); r.tl = clamp(r.tl); r.out = clamp(r.out); r.wv = max(0, r.wv); r.ch = max(0, r.ch); r.ru = max(0, r.ru); r.rl = max(0, r.rl); if (r.l < r.u) r.l = r.u; return r; };
  const mixX = (A, B, k) => { if (k === 0) return A; if (k === 1) return B; const kc = clamp(k), f = {};
    for (const q in FX0) f[q] = q === 'tilt' || q === 'nod' ? lerp(A.f[q], B.f[q], k) : max(0, lerp(A.f[q], B.f[q], kc));
    return { bL: mixv(A.bL, B.bL, k), bR: mixv(A.bR, B.bR, k), eL: mixEye(A.eL, B.eL, k), eR: mixEye(A.eR, B.eR, k), m: mixMouth(A.m, B.m, k), look: A.look || B.look ? mixv(A.look || [0, 0], B.look || [0, 0], kc) : null, f, talk: kc < .5 ? A.talk : B.talk }; };
  // how different two faces are (0 = same, about 1 = a big change): decides whether a change deserves a blink
  const xDist = (A, B) => (A.eL.m !== B.eL.m ? 1 : abs(A.eL.lu - B.eL.lu) + abs(A.eL.ry - B.eL.ry) / 30 + abs(A.eL.p - B.eL.p) / 20) + abs(A.bL[1] - B.bL[1]) / 40 + abs(A.m.l - A.m.u - B.m.l + B.m.u) / 120;

  // ---------- face drawing ----------
  const DARK = '#5b1d2a', TONGUE = '#ff7a8a', DROP = 'M0,-18 q14,18 0,26 q-14,-8 0,-26Z';
  const prof = (s, r) => { const a = max(0, 1 - s * s); if (r <= 0) return a; if (r <= 1) return lerp(a, sqrt(a), r); const n = 2 + (r - 1) * 4; return Math.pow(max(0, 1 - Math.pow(abs(s), n)), 1 / n); };
  const poly = a => a.map(p => f1(p[0]) + ',' + f1(p[1])).join(' L');
  function mouthSvg(M, teeth, t) {
    const N = M.wv > .5 ? 28 : 16, cm = (M.cl + M.cr) / 2, jit = M.ch ? sin(t * 50) * 5 * M.ch : 0, gap = M.l - M.u;
    const wave = s => M.wv ? -M.wv * sin(PI * M.wn * (s + 1) / 2 + (M.wp || 0)) * (1 - s * s * s * s) : 0;
    const cy = s => lerp(M.cl, M.cr, (s + 1) / 2) + jit + wave(s);
    const up = s => cy(s) + (M.u - cm) * prof(s, M.ru), dn = s => cy(s) + (M.l - cm) * prof(s, M.rl), X = s => M.x + s * M.w;
    const U = [], D = []; for (let i = 0; i <= N; i++) { const s = -cos(PI * i / N); U.push([X(s), up(s)]); D.push([X(s), dn(s)]); }
    if (gap < 3) return L('M' + poly(U.map((p, i) => [p[0], (p[1] + D[i][1]) / 2])), S, 9);
    const full = M.tt + M.tb >= .97, band = (a, b, n = 10) => { const A = [], B = []; for (let i = 0; i <= n; i++) { const s = lerp(-.84, .84, i / n), y0 = a(s), y1 = b(s); A.push([X(s), y0]); B.push([X(s), y1]); } return 'M' + poly(A) + ' L' + poly(B.reverse()) + 'Z'; };
    let s = P('M' + poly(U) + ' L' + poly(D.slice().reverse()) + 'Z', full ? teeth : DARK, 7);
    if (!full) {
      if (M.tg > .05 && gap > 22 && M.out < .5) { const ry = min(22, gap * .2) * M.tg; s += E(f1(M.x), f1(M.l - ry - 4 - gap * .04 + jit), f1(M.w * .52 * sqrt(M.tg)), f1(ry), TONGUE, 0); }
      if (M.tt > .03) s += P(band(q => up(q) + 2, q => min(up(q) + 2 + M.tt * gap, dn(q) - 2)), teeth, 5);
      if (M.tb > .03) s += P(band(q => max(dn(q) - 2 - M.tb * gap, up(q) + 2), q => dn(q) - 2), teeth, 5);
    } else if (M.tl > .3) {
      let d = ''; for (const q of [-.51, 0, .51]) d += `M${f1(X(q))},${f1(up(q) + 3)} V${f1(dn(q) - 3)} `;
      const bite = []; for (let i = 0; i <= 10; i++) { const q = lerp(-.95, .95, i / 10); bite.push([X(q), lerp(up(q), dn(q), M.tt / (M.tt + M.tb)) + (M.ch ? sin(q * 9) * 4 * M.ch : 0)]); }
      s += L(d + 'M' + poly(bite), S, 4);
    }
    if (M.out > .05) { const y = M.l - 8, k = M.out; s += P(`M${f1(M.x - 20)},${f1(y)} Q${f1(M.x - 24)},${f1(y + 42 * k)} ${f1(M.x)},${f1(y + 44 * k)} Q${f1(M.x + 24)},${f1(y + 42 * k)} ${f1(M.x + 20)},${f1(y)}Z`, TONGUE, 6) + L(`M${f1(M.x)},${f1(y + 6)} v${f1(22 * k)}`, '#e05a70', 4); }
    return s;
  }
  const arcEye = (x, y, k, w = 36) => { const u = (k + 1) / 2, e = lerp(8, 0, u), c = lerp(-42, 26, u); return L(`M${f1(x - w)},${f1(y + e)} Q${f1(x)},${f1(y + c)} ${f1(x + w)},${f1(y + e)}`, S, 10); };
  // chord of an ellipse along the line Y = yl + sl * (X - x) -> [x1, y1, x2, y2, centreAboveLine] or null when the line misses it
  const chord = (x, y, rx, ry, yl, sl) => { const c0 = yl - y, A = 1 / (rx * rx) + sl * sl / (ry * ry), B = 2 * c0 * sl / (ry * ry), D = B * B - 4 * A * (c0 * c0 / (ry * ry) - 1);
    if (D <= 0) return null; const q = sqrt(D), u1 = (-B - q) / (2 * A), u2 = (-B + q) / (2 * A); return [x + u1, yl + sl * u1, x + u2, yl + sl * u2, c0 > 0]; };
  function eyeSvg(x, y, m, e, look, cl, o, t) {
    const q = max(cl, e.q || 0), sc = 1 - .9 * (e.q || 0), w = 36 * (e.sx || 1);
    switch (e.m) {
      case 'arc': return arcEye(x, y + 10 * q, lerp(e.k, .7, q), w);
      case 'sqz': return L(`M${f1(x - 34 * m * sc)},${f1(y - 26 * sc)} L${f1(x + 26 * m * sc)},${f1(y)} L${f1(x - 34 * m * sc)},${f1(y + 26 * sc)}`, S, 11);
      case 'heart': return heart(x, y + 4, (.78 + sin(t * 9) * .08) * sc);
      case 'star': return star4(x, y, (1.15 + sin(t * 9 + m) * .12) * sc, '#ffd23f', t * 60);
      case 'spiral': return G(x, y, sc, 0, E(0, 0, 40, 46, '#fff', 7) + G(0, 0, 1, t * 300 * m, L('M0,0 q10,-12 18,0 q6,18 -14,20 q-26,-2 -24,-26 q4,-26 34,-24', S, 6)));
      case 'x': return L(`M${f1(x - 26 * sc)},${f1(y - 26 * sc)} L${f1(x + 26 * sc)},${f1(y + 26 * sc)} M${f1(x + 26 * sc)},${f1(y - 26 * sc)} L${f1(x - 26 * sc)},${f1(y + 26 * sc)}`, S, 11);
    }
    if (q > .86) return arcEye(x, y + 10, .7, w);
    const rx = e.rx * (e.sx || 1), ry = e.ry, lu = lerp(e.lu, .8, q / .86), p = min(e.p, rx - 9), sk = o.lid || o.skin;
    const mx = max(1, rx - p - 7), my = max(1, ry - p - 7), gx = clamp(look[0] * (e.sx || 1), -mx, mx), gy = clamp(look[1] * e.ly + e.py, -my, my + 8), px = x + gx, py = y + gy;
    let s = E(f1(x), f1(y), f1(rx), f1(ry), '#fff', 7) + C(f1(px), f1(py), f1(p), S, 0);
    if (e.sh > .05) s += C(f1(px - p * .32), f1(py - p * .36), f1(p * .42 * e.sh), '#fff', 0) + C(f1(px + p * .42), f1(py + p * .36), f1(p * .2 * e.sh), '#fff', 0);
    else if (e.hl > .5) s += C(f1(px + 6), f1(py - 6), 5, '#fff', 0);
    if (e.wl > .05) { const yw = y + ry * (1 - .62 * e.wl) + sin(t * 5 + m) * 2, c = chord(x, y, rx - 3, ry - 3, yw, 0); if (c) s += `<path d="M${f1(c[2])},${f1(yw)} A${f1(rx - 3)},${f1(ry - 3)} 0 0 1 ${f1(c[0])},${f1(yw)} Q${f1(x)},${f1(yw - 7)} ${f1(c[2])},${f1(yw)}Z" fill="#8fd6ff" opacity=".85"/>` + L(`M${f1(x - rx * .4)},${f1(yw + 7)} q${f1(rx * .25)},-5 ${f1(rx * .5)},0`, '#fff', 4); }
    if (lu > .02 || abs(e.la) > 1) { const c = chord(x, y, rx + 2, ry + 2, y - ry + 2 * ry * lu, -m * Math.tan(e.la * PI / 180)); if (c) s += P(`M${f1(c[0])},${f1(c[1])} A${f1(rx + 2)},${f1(ry + 2)} 0 ${c[4] ? 1 : 0} 1 ${f1(c[2])},${f1(c[3])}Z`, sk, 7); }
    if (e.ll > .02) { const yl = y + ry - 2 * ry * e.ll, c = chord(x, y, rx + 2, ry + 2, yl, 0); if (c) s += P(`M${f1(c[2])},${f1(yl)} A${f1(rx + 2)},${f1(ry + 2)} 0 0 1 ${f1(c[0])},${f1(yl)} Q${f1(x)},${f1(yl - 9)} ${f1(c[2])},${f1(yl)}Z`, sk, 7); }
    if (e.wl > .5) s += C(f1(x + m * (rx - 8)), f1(y + ry - 4 + sin(t * 3 + m) * 2), f1(9 * e.wl), '#7fd8ff', 4);
    return s;
  }
  const browSvg = (x, m, b, o, sx = 1) => { const by = -772 + b[1]; return `<path d="M${f1(x - 44 * sx)},${f1(by)} Q${f1(x)},${f1(by - (b[2] || 0) * 2)} ${f1(x + 44 * sx)},${f1(by)}" fill="none" stroke="${o.browColor || S}" stroke-width="${o.browW || 15}" stroke-linecap="round" transform="rotate(${f1(-b[0] * m)} ${f1(x)} ${f1(by)})"/>`; };
  // the features of a head. X: numeric expression, st: { cl blink, look [x,y], turn, jaw, fy, M mouth after speech, stache, specs, trem }
  function faceSvg(o, t, X, st) {
    const a = abs(st.turn), d = sign(st.turn), tx = st.turn * (1 + .5 * min(1, a)), F = X.f, teeth = o.teeth || '#fff', far = m => m === d;
    const ex = m => m * 60 * (1 - a * (far(m) ? .26 : .06)) + tx * 30;
    let s = '';
    if (o.bags) for (const m of [-1, 1]) s += L(`M${f1(ex(m) - 36)},-664 q36,22 72,0`, '#b98fb0', 8);
    for (const m of [-1, 1]) {
      const e = m < 0 ? X.eL : X.eR, x = ex(m), sx = far(m) ? 1 - .26 * a : 1, tr = F.trem ? [sin(t * 47 + m) * 2.4 * F.trem, cos(t * 53 + m) * 1.6 * F.trem] : [0, 0];
      s += eyeSvg(x, -705, m, sx === 1 ? e : { ...e, sx }, [st.look[0] + tr[0] - m * (+o.cross || 0), st.look[1] + tr[1]], st.cl, o, t) + browSvg(x, m, [(m < 0 ? X.bL : X.bR)[0], (m < 0 ? X.bL : X.bR)[1] + (st.brow || 0), (m < 0 ? X.bL : X.bR)[2]], o, sx);
    }
    if (o.unibrow) s += L(`M${f1(-22 + tx * 30)},${f1(-760 + (X.bL[1] + X.bR[1]) / 2 + (st.brow || 0) + 12)} h44`, o.browColor || S, 12);
    const gl = (inner) => G(tx * 30, st.specs || 0, 1, 0, inner);
    if (o.glasses) s += gl(`${C(-60, -705, 56, 'rgba(180,230,255,.25)', 9)}${C(60, -705, 56, 'rgba(180,230,255,.25)', 9)}${L('M-6,-710 L6,-710 M-116,-712 L-150,-722 M116,-712 L150,-722', S, 9)}`);
    if (o.shades) s += gl(`${P('M-128,-740 L-6,-740 L-14,-676 Q-66,-650 -120,-680Z', '#15131f', 7)}${P('M128,-740 L6,-740 L14,-676 Q66,-650 120,-680Z', '#15131f', 7)}${L('M-6,-730 L6,-730 M-128,-734 L-156,-728 M128,-734 L156,-728', S, 9)}${L('M-104,-724 l22,22 M30,-724 l22,22', 'rgba(255,255,255,.7)', 8)}`);
    if (o.goggles) s += gl(`${R(-140, -762, 280, 110, 46, 'rgba(160,240,255,.45)', 9)}${L('M-140,-706 L-160,-706 M140,-706 L160,-706', '#f2a33a', 16)}${L('M-100,-740 l30,30 M20,-740 l30,30', 'rgba(255,255,255,.8)', 9)}`);
    const bl = st.blush;
    if (bl > .02) for (const m of [-1, 1]) { const bx = m * 108 * (far(m) ? 1 - .22 * a : 1) + tx * 22, op = (bl <= 1 ? .7 * bl : min(.95, .7 + .25 * (bl - 1))) * (far(m) ? 1 - .5 * a : 1), big = clamp(bl - 1);
      s += E(f1(bx), -640, f1(30 + 8 * big), f1(16 + 5 * big), '#ff9aa8', 0, `opacity="${op.toFixed(2)}"`) + (big > .3 ? L(`M${f1(bx - 16)},-632 l8,-16 M${f1(bx - 2)},-632 l8,-16 M${f1(bx + 12)},-632 l8,-16`, '#e0607a', 4, `opacity="${(big * .8).toFixed(2)}"`) : ''); }
    if (o.stubble) for (let i = 0; i < 26; i++) { const an = 3.5 + rnd(i) * 2.4, r = 70 + rnd(i + 40) * 62, y = -640 - sin(an) * r * .95; s += C(f1(cos(an) * r * 1.05 + tx * 26), f1(y + st.jaw * clamp((y + 640) / 110)), 3.2, '#7a5a48', 0); }
    if (F.cheeks > .05) s += L(`M${f1(-64 + tx * 30)},-622 q-24,22 0,46 M${f1(64 + tx * 30)},-622 q24,22 0,46`, S, 6, `opacity="${clamp(F.cheeks).toFixed(2)}"`);
    s += E(f1(tx * 42), -652, 30, 23, o.nose || '#e9a67c', 7);
    s += G(tx * 32, -592 + st.M.y + st.jaw * .35, 1, 0, mouthSvg(st.M, teeth, t));
    if (o.mustache) { const tw = st.stache || 0; s += G(tx * 36, sin(t * 3 + 1) * 2 - abs(tw) * 3, [1 + abs(tw) * .06, 1], sin(t * 2.2) * 2.5 + tw * 9, P(`M0,-628 Q-40,-650 ${f1(-96 - 8 * abs(st.stacheUp || 0))},${f1(-610 - 48 * (st.stacheUp || 0))} Q-60,${f1(-580 - 14 * (st.stacheUp || 0))} 0,-604 Q60,${f1(-580 - 14 * (st.stacheUp || 0))} ${f1(96 + 8 * abs(st.stacheUp || 0))},${f1(-610 - 48 * (st.stacheUp || 0))} Q40,-650 0,-628Z`, o.mustache, 7)); }
    if (st.tears > .02) for (const m of [-1, 1]) { const x = ex(m); s += `<path d="M${f1(x)},-690 q${m * 6},60 ${m * 10},${f1(110 + sin(t * 12) * 16)}" stroke="#7fd8ff" stroke-width="${f1(16 * min(1, st.tears))}" stroke-linecap="round" fill="none"/>` + C(f1(x + m * 10), f1(-560 + (t * 240 % 60)), f1(10 * min(1, st.tears)), '#7fd8ff', 4); }
    if (F.joy > .05) for (const m of [-1, 1]) { const k = (t * 1.5 + (m > 0 ? .4 : 0)) % 1; s += G(ex(m) + m * (46 + k * 30), -716 - sin(k * PI) * 20 + k * 22, .62, m * 40, P(DROP, '#9bdcff', 5), sin(k * PI) * min(1, F.joy)); }
    return st.fy ? G(0, st.fy, 1, 0, s) : s;
  }
  // emotion effects that float around the head (drawn over it, they do not squash with it)
  function fxSvg(o, t, F, st) {
    let s = '';
    if (st.sweat > .02) for (let i = 0; i < 4; i++) { if (st.sweat < .6 && i > 1) break; const k = (t * 1.4 + i / 4) % 1, m = i % 2 ? 1 : -1; s += G(m * (178 + (i > 1 ? 30 : 0)), -800 + k * 150 + (i > 1 ? 40 : 0), 1, 0, P(DROP, '#9bdcff', 4), sin(k * PI) * min(1, st.sweat * 1.4)); }
    if (F.drop > .05) { const k = (t * .4 + .2) % 1; s += G(126, -812 + k * 54, 1.5, 0, P(DROP, '#9bdcff', 4), min(1, F.drop) * (1 - k * k)); }
    if (st.steam > .02) for (const m of [-1, 1]) { const k = (t * 1.3 + (m > 0 ? .5 : 0)) % 1; s += G(m * (150 + k * 60), -900 - k * 90, .6 + k * .7, 0, C(0, 0, 30, '#fff', 6) + C(26, -10, 22, '#fff', 6), (1 - k) * min(1, st.steam)); }
    if (F.vein > .05) { const d = 'M-18,-6 q10,-2 12,-14 M6,-18 q2,12 14,12 M18,6 q-10,2 -12,14 M-6,18 q-2,-12 -14,-12'; s += G(118, -838, (1 + sin(t * 11) * .12) * 1.25 * min(1, F.vein * 1.5), 8, L(d, S, 15) + L(d, '#ff4d4d', 8)); }
    if (F.zzz > .05) { const k = (t * .45) % 1; s += `<g data-qc="text" opacity="${(min(1, F.zzz) * sin(k * PI)).toFixed(2)}">${T('z', 212, -850 - k * 50, 58, '#fff', { font: 'fun' })}${T('Z', 262, -912 - k * 60, 84, '#fff', { font: 'fun' })}</g>`; }
    if (F.hearts > .05) for (let i = 0; i < 3; i++) { const k = (t * .45 + i / 3) % 1, m = i % 2 ? -1 : 1; s += G(m * (196 + i * 14) + sin(t * 2 + i) * 10, -720 - k * 190, 1, 0, heart(0, 0, .34 + .12 * i, i % 2 ? '#ff8fb0' : '#ff4d7e', sin(t * 3 + i) * 14), sin(k * PI) * min(1, F.hearts)); }
    if (F.sparkle > .05) [[-206, -850], [210, -790], [156, -938]].forEach((p, i) => { s += star4(p[0], p[1], (.42 + .3 * sin(t * 7 + i * 2.1)) * min(1, F.sparkle), '#fff7b0', t * 50 + i * 30); });
    if (F.puff > .05) { const k = (t * .6) % 1; s += G(84 + k * 96, -566 + k * 16, .5 + k * .6, 0, C(0, 0, 22, '#fff', 5) + C(20, -6, 16, '#fff', 5) + C(0, 0, 19, '#fff', 0), (1 - k) * min(1, F.puff)); }
    return s;
  }

  // ---------- hair (lg = [x, y] follow-through offset of the loose ends, in px) ----------
  const shearT = (lx, ly, y0, h) => abs(lx) + abs(ly) < .3 ? '' : ` transform="matrix(1 0 ${f3(-lx / h)} ${f3(1 - ly / h * .5)} ${f1(lx / h * y0)} ${f1(y0 * ly / h * .5)})"`;
  function mopHair(col, t, top = 1, lg = [0, 0], tx = 0) {
    const cx = 0, cy = -735, n = 15; let d = '';
    for (let i = 0; i <= n; i++) { const tip = i % 2, a = (200 - i * 220 / n) * PI / 180, r = (tip ? 300 : 222) + rnd(i + 3) * 46 + sin(t * 2.2 + i) * 6, w = tip ? .65 + rnd(i + 9) * .7 : .15;
      d += (i ? 'L' : 'M') + f1(cx + cos(a) * r * 1.02 + lg[0] * w) + ',' + f1(cy - sin(a) * r * .86 + lg[1] * w); }
    if (!top) return P(d + 'L175,-600 Q0,-560 -175,-600Z', col, 7);
    let f = 'M-168,-756'; [[-150, -752], [-128, -800], [-98, -750], [-66, -802], [-34, -754], [0, -806], [34, -752], [66, -800], [100, -754], [130, -800], [168, -756]].forEach(p => f += `L${p[0]},${p[1]}`);
    const lx = lg[0], ly = lg[1];
    return `<g${shearT(lx * .3, ly * .3, -750, 170)}>` + G(tx * 12, 0, 1, 0, P(f + 'L190,-820 Q0,-960 -190,-820Z', col, 7) + L('M-90,-860 q30,-30 70,-20 M30,-880 q40,-10 70,20 M-20,-820 q20,-14 44,-4', 'rgba(255,255,255,.45)', 9))
      + L(`M-150,-905 q${f1(-40 + lx * .6)},${f1(-30 + ly * .6)} ${f1(-30 + lx * 1.4)},${f1(-70 + ly * 1.4)} M120,-925 q${f1(50 + lx * .6)},${f1(-20 + ly * .6)} ${f1(50 + lx * 1.4)},${f1(-60 + ly * 1.4)}`, col, 12) + '</g>';
  }
  const longHair = (o, t, lg, fl, closed) => { const sw = sin(t * 1.8 + (o.seed || 0)) * 8, ex = sw + lg[0] * 1.5, ey = lg[1] * .5, mx = sw * .6 + lg[0] * .8;
    return P(`M-190,-760 Q-210,-930 0,-915 Q210,-930 190,-760 Q${f1(230 + mx + fl * 70)},-560 ${f1(185 + ex + fl * 120)},${f1(-430 + ey - fl * 80)} ` + (closed ? `Q0,-384 ${f1(-185 + ex)},${f1(-430 + ey)} ` : `Q120,-470 110,-560 L-110,-560 Q-120,-470 ${f1(-185 + ex)},${f1(-430 + ey)} `) + `Q${f1(-230 + mx)},-560 -190,-760Z`, o.hairColor, 7); };
  function hairBack(o, t, lg = [0, 0], fl = 0) {
    const c = o.hairColor;
    if (o.hair === 'mop') return mopHair(c, t, 0, lg);
    if (o.hair === 'long') return longHair(o, t, lg, fl, 0);
    if (o.hair === 'bun') return C(f1(lg[0] * .5), f1(-905 + lg[1] * .4), 62, c, 7);
    return '';
  }
  function hairFront(o, t, lg = [0, 0], tx = 0) {
    const c = o.hairColor, wrap = (k, inner) => `<g${shearT(lg[0] * k, lg[1] * k, -740, 170)}>` + G(tx * 10, 0, 1, 0, inner) + '</g>';
    switch (o.hair) {
      case 'mop': return mopHair(c, t, 1, lg, tx);
      case 'cut': return wrap(.5, P('M-160,-730 Q-178,-850 -90,-885 Q-30,-930 60,-900 Q150,-895 164,-800 Q172,-760 158,-726 Q146,-790 96,-808 Q20,-790 -60,-812 Q-120,-800 -160,-730Z', c, 7) + L('M-60,-860 q50,-26 110,-6', 'rgba(255,255,255,.4)', 9));
      case 'long': return wrap(.3, P('M-164,-720 Q-180,-880 0,-880 Q180,-880 164,-720 Q140,-800 40,-820 Q-60,-800 -164,-720Z', c, 7) + L('M-70,-850 q40,-16 90,-6', 'rgba(255,255,255,.25)', 9));
      case 'bun': return wrap(.25, P('M-162,-730 Q-176,-870 0,-872 Q176,-870 162,-730 Q120,-816 0,-820 Q-120,-816 -162,-730Z', c, 7));
      case 'flat': return wrap(.25, P('M-160,-750 L-170,-890 L170,-890 L160,-750 Q0,-800 -160,-750Z', c, 7));
      case 'bald': return G(tx * 14, 0, 1, 0, L('M-70,-830 q30,-18 60,-14', 'rgba(255,255,255,.55)', 12));
    }
    return '';
  }
  // the head seen from behind
  function hairRear(o, t, lg = [0, 0], fl = 0) {
    const c = o.hairColor, cap = top => P(`M-164,-700 ${top} Q174,-750 164,-700 Q150,-612 90,-586 Q0,-564 -90,-586 Q-150,-612 -164,-700Z`, c, 7), strands = L('M-62,-790 q12,70 -4,130 M8,-806 q14,80 4,160 M78,-790 q4,70 -12,130', 'rgba(0,0,0,.13)', 8);
    switch (o.hair) {
      case 'mop': return mopHair(c, t, 0, lg) + L('M-80,-860 q20,80 0,170 M10,-900 q16,110 4,230 M96,-860 q4,90 -16,170', 'rgba(0,0,0,.13)', 9);
      case 'cut': return `<g${shearT(lg[0] * .5, lg[1] * .5, -740, 170)}>` + cap('Q-184,-860 -90,-890 Q-30,-930 60,-902 Q152,-896 166,-800') + strands + '</g>';
      case 'long': return longHair(o, t, lg, fl, 1) + L('M-70,-800 q14,150 -6,330 M10,-820 q10,170 0,380 M90,-800 q0,150 -10,330', 'rgba(255,255,255,.1)', 9);
      case 'bun': return cap('Q-180,-872 0,-874 Q180,-872 166,-800') + strands + C(f1(lg[0] * .5), f1(-905 + lg[1] * .4), 62, c, 7);
      case 'flat': return cap('L-170,-890 L170,-890 L166,-800') + strands;
      case 'bald': return L('M-56,-604 q56,24 112,0', 'rgba(0,0,0,.18)', 8) + L('M-70,-830 q30,-18 60,-14', 'rgba(255,255,255,.4)', 12);
    }
    return '';
  }

  // ---------- hands and arms ----------
  // shapes: ball (default) | open | wave | flat | fist | point | thumb | pinch. Drawn pointing along the forearm.
  const HANDS = { open: [[-.5, 56], [-.17, 63], [.17, 61], [.5, 52], [-1.45, 44]], wave: [[-.66, 56], [-.22, 64], [.22, 62], [.66, 52], [-1.5, 44]], flat: [[-.2, 60], [-.07, 65], [.07, 64], [.2, 56], [-1.2, 42]],
    point: [[0, 74], [-1.35, 40]], thumb: [[-PI / 2, 60]], pinch: [[-.5, 50], [.42, 48]] };
  function handSvg(shape, x, y, ang, m, skin, sm0) {
    const list = HANDS[shape], ball = C(0, 0, 37, skin, 7); let g = ball;
    if (list) { const d = list.map(([a, len]) => `M${f1(cos(a) * 8)},${f1(sin(a) * 8)} L${f1(cos(a) * len)},${f1(sin(a) * len)}`).join(' '); g = L(d, S, 31) + ball + L(d, skin, 17) + C(0, 0, 33.5, skin, 0); }
    if (shape === 'fist' || shape === 'thumb' || shape === 'point') g += L(shape === 'point' ? 'M22,12 q7,5 5,12 M12,22 q6,6 2,12' : 'M22,-13 q8,5 7,12 M26,2 q6,5 4,12 M21,16 q5,5 1,11', S, 4);
    if (shape === 'fist') g += L('M-4,-22 q14,-6 24,2', S, 5);
    g = G(0, 0, [1, m], ang * 180 / PI, g);
    if (sm0 && sm0[0] > .02) g = G(0, 0, 1, sm0[1], G(0, 0, [1 + sm0[0], 1 - sm0[0] * .3], -sm0[1], g));   // smear along the path of a very fast hand
    return G(x, y, 1, 0, g);
  }
  function armSvg(m, a, sh, sleeve, skin, hand, item, sm0) {
    const sx = 122 * m, sy = -478 - sh, hx = a[2] * m, hy = a[3], d = `M${sx},${f1(sy)} Q${f1(a[0] * m)},${f1(a[1])} ${f1(hx)},${f1(hy)}`;
    return L(d, S, 76) + L(d, sleeve, 62) + handSvg(hand, hx, hy, Math.atan2(hy - a[1], hx - a[0] * m), m, skin, sm0) + (item ? G(hx, hy, 1, 0, item) : '');
  }

  // ---------- body ----------
  // one leg of the walk / run cycle. u = 0..1 through the leg's cycle, 0 = the heel lands in front -> [fore -1..1, lift 0..1, pitch -1 toe up .. 1 heel up]
  const legCycle = (u, run) => { const st = run ? .38 : .56; if (u < st) { const v = u / st; return [1 - 2 * v, 0, v < .2 ? -(1 - v / .2) : v > .7 ? (v - .7) / .3 : 0]; }
    const v = (u - st) / (1 - st); return [-1 + 2 * smooth(v), sin(PI * Math.pow(v, run ? .7 : .85)), v < .5 ? 1 - v * 1.4 : -(v - .5) * 2 * .8]; };
  const BASE = { skin: '#f3c7a1', top: '#6aa84f', pants: '#4a5a8c', shoes: '#f4f1e8', hair: 'cut', hairColor: '#e8742a', expr: 'neutral', armL: 'down', armR: 'down', bw: 1 };
  // helper bundles write channels into the parameter object: 'name+id' adds to name, 'name*id' multiplies, 'name~id' is an overlay [value, weight]
  function chans(o) {
    const c = { mul: {}, add: {}, ov: {} };
    for (const k in o) { const i = k.search(/[+*~]/); if (i < 1) continue; const v = o[k]; if (v == null) continue; const b = k.slice(0, i), op = k[i];
      if (op === '*') c.mul[b] = (c.mul[b] == null ? 1 : c.mul[b]) * v;
      else if (op === '+') { if (Array.isArray(v)) { const a = c.add[b] || (c.add[b] = [0, 0, 0, 0]); for (let j = 0; j < v.length; j++) a[j] += v[j]; } else c.add[b] = (c.add[b] || 0) + v; }
      else (c.ov[b] || (c.ov[b] = [])).push(v); }
    return c;
  }
  const num = (o, c, k, d = 0) => { const v = o[k]; return (typeof v === 'number' ? v : v === true ? 1 : d) + (c.add[k] || 0); };
  // body kinematics at one instant: all the numbers the drawing and the follow-through need. dph = seconds to wind the walk cycle back.
  function kin(o, c, T, dph = 0) {
    const sd = o.seed || 0, lf = o.life == null ? 1 : +o.life, tl = T * (o.tempo || 1);
    const sit = clamp(num(o, c, 'sit')), run = o.run != null, walk = !run && o.walk != null, mv = run || walk, turn = clamp(num(o, c, 'turn'), -1.2, 1.2);
    const wk = mv ? (o.wk == null ? 1 : o.wk) : 0, ph = mv ? (run ? o.run : o.walk) - dph * (run ? 20 : 11) : 0, dirn = clamp(turn * 1.5, -1, 1);
    const br = sin(tl * 2.4 + sd), still = lf * (1 - wk), ws = wob(tl * .55, sd + 1), hd = wob(tl * .8, sd + 7), sway = o.sway == null ? 1 : o.sway;
    const k = { sit, run, walk, mv, wk, ph, dirn, turn, br, lf, sd, tl };
    k.sq = (o.sq == null ? 1 : o.sq) * (c.mul.sq == null ? 1 : c.mul.sq); k.sx = c.mul.sx == null ? 1 : c.mul.sx;
    k.hop = num(o, c, 'hop'); k.x = num(o, c, 'x'); k.y = num(o, c, 'y'); k.rot = num(o, c, 'rot'); k.tip = clamp(num(o, c, 'tip'));
    const gb = !mv ? 0 : run ? -24 * (.5 - .5 * cos(2 * (ph - 1.19))) + 4 : -13 * abs(sin(ph - .25)) + 5;
    k.bodyY = gb * wk + sit * 96 + num(o, c, 'crouch') - k.tip * 18;
    k.hipX = num(o, c, 'hipX') + still * ws * 5 * sway * (1 - sit) + (mv ? sin(ph) * 5 * (1 - abs(dirn)) * wk : 0);
    k.lean = num(o, c, 'lean') + still * ws * .5 * sway + (mv ? dirn * (run ? 9 : 2) * wk : 0);
    k.shrug = num(o, c, 'shrug') + lf * br * 3;
    k.headX = num(o, c, 'headX') + still * wob(tl * .67, sd + 3) * 2 * sway;
    k.headY = num(o, c, 'headY') + lf * sin(tl * 2.4 + sd + .6) * 4 + (mv ? sin(2 * ph - .9) * (run ? 5 : 3) * wk : 0);
    k.tilt = num(o, c, 'tilt') + lf * (hd * 1.2 - ws * .5) * sway;
    k.nod = num(o, c, 'nod');
    k.Hx = k.x + k.hipX + k.headX + turn * 30 + k.lean * 7.9 + k.tilt * 2.5; k.Hy = k.y + k.hop + k.bodyY + k.headY + k.nod * .5;
    k.Bx = k.x + k.hipX + k.lean * 4; k.By = k.y + k.hop + k.bodyY - k.shrug * .5;
    return k;
  }
  // the pose of one arm (m = -1 left, 1 right) after gait swing, helper overlays, offsets and the moving hold
  function armOf(o, c, k, m) {
    const side = m < 0 ? 'L' : 'R', src = o['arm' + side]; let a = armP(src).slice(), hand = o['hand' + side] || 'ball';
    if (k.mv && (src === 'down' || src == null)) { const u = (k.ph + (m > 0 ? PI : 0)) / TAU, sA = -cos(TAU * (u - .05)), w = k.wk, dn = k.dirn, fr = 1 - abs(dn);
      if (k.run) a = armMix(a, [188, -404, 168, -340], w);
      const amp = k.run ? 64 : 34; a[2] += m * dn * sA * amp * w + 6 * fr * w; a[0] += m * dn * sA * amp * .45 * w; a[3] += (-abs(sA) * amp * .25 * abs(dn) - (k.run ? max(0, sA * dn * m) * 46 : 0) + sA * 17 * fr) * w; a[1] += sA * 14 * fr * w; }
    for (const v of c.ov['arm' + side] || []) if (v && v[1] > .001) a = armMix(a, armP(v[0]), clamp(v[1] * 1.2, 0, 1.1), v[1]);
    for (const v of c.ov['hand' + side] || []) if (v && v[1] > .5) hand = v[0];
    const dl = c.add['arm' + side + 'd']; if (dl) for (let j = 0; j < 4; j++) a[j] += dl[j];
    const sh = k.shrug + (c.add['shrug' + side] || 0) + (o['shrug' + side] || 0);
    a[0] += k.lf * wob(k.tl * .6, k.sd + 5 * m) * 2; a[2] += k.lf * wob(k.tl * .7, k.sd + 9 * m) * 3; a[1] -= sh * .55; a[3] -= sh * .3 + k.lf * k.br * 1.5;
    return { a, hand, sh, back: !!o.armsBack || (c.add['z' + side] || 0) + (o['z' + side] || 0) > .5 };
  }
  // ---------- speech ----------
  const voxAt = (v, T) => { const e = v.env || [], f = (T - v.start) * 30, i = Math.floor(f); return f < 0 || i >= e.length ? 0 : lerp(e[i] || 0, e[min(e.length - 1, i + 1)] || 0, f - i); };
  const synthTalk = (T, sd) => clamp(Math.pow(abs(sin(T * 13.5 + sd * 2)), .8) * (.62 + .38 * sin(T * 3.9 + sd * 3)) * (sin(T * 1.7 + sd) > -.75 ? 1 : .15));
  // talk: number 0..1 | the object returned by c.say(key) | a key of TIMING.vox -> { a openness, w [A, E, O] mouth-shape weights, on, acc accent }
  function talkOf(o, X, T, sd) {
    const tk = o.talk, V = typeof TIMING !== 'undefined' && TIMING && TIMING.vox || null; let a = 0, da = 0, tb = T, vox = null, on = 1;
    if (tk == null || tk === false) { if (o.mouth === 'talk' || (X.talk && !o.mouth)) { a = synthTalk(T, sd); da = (synthTalk(T + .034, sd) - synthTalk(T - .034, sd)) / 2; } else return null; }
    else if (typeof tk === 'string') { vox = V && V[tk]; if (!vox || T < vox.start - .1 || T > vox.end + .15) return null; a = voxAt(vox, T); on = min(sm(T, vox.start - .1, vox.start + .04), 1 - sm(T, vox.end - .02, vox.end + .15)); }
    else if (typeof tk === 'object') { if (!tk.on && !(tk.open > .01)) return null; a = clamp(tk.open || 0); tb = tk.t || 0; if (V) for (const q in V) if (abs(V[q].start - (T - tb)) < .02) vox = V[q];
      const dur = tk.k > .001 ? tb / tk.k : 99; on = min(sm(tb, -.02, .1), 1 - sm(tb, dur - .08, dur + .04)); }
    else { a = clamp(+tk); if (!(a > 0)) return null; on = min(1, a * 5); }
    if (vox) { da = (voxAt(vox, T + .034) - voxAt(vox, T - .034)) / 2; tb = T - vox.start; }
    const f = tb / .14 + sd * 3.1, i = Math.floor(f), hb = lerp(hash(i, sd + 41), hash(i + 1, sd + 41), smooth((f - i - .55) / .45)), acc = lerp(hash(i, sd + 43), hash(i + 1, sd + 43), smooth((f - i - .55) / .45));
    let wa = max(0, 1 - abs(hb - .2) * 3) + clamp(da * 9), we = max(0, 1 - abs(hb - .55) * 3.4) + clamp(-da * 9), wo = max(0, 1 - abs(hb - .88) * 3.4); const sum = wa + we + wo || 1;
    return { a, w: [wa / sum, we / sum, wo / sum], on, acc, tilt: (acc - .5) * 3 };
  }
  // the mouth of the current emotion, speaking: corners keep the emotion, the jaw follows the sound
  function speak(B, tk) {
    const open = B.l - B.u > 6, mid = open ? lerp(B.u, B.l, .3) : B.u, cl = open ? { ...B, w: min(B.w, 52), u: mid, l: mid, tt: 0, tb: 0, tl: 0, tg: 0, ru: 0, rl: 0, out: 0, ch: 0 } : B;
    const VA = { ...cl, w: cl.w * .86 + 6, cl: cl.cl + 3, cr: cl.cr + 3, u: mid - 13, l: mid + 54, ru: .6, rl: 1.2, tt: .18, tg: .9, wv: 0 },
      VE = { ...cl, w: cl.w + 14, cl: cl.cl - 3, cr: cl.cr - 3, u: mid - 8, l: mid + 24, ru: .3, rl: 1, tt: .42, tg: .3, wv: 0 },
      VO = { ...cl, x: cl.x * .5, w: 21, cl: mid + 4, cr: mid + 4, u: mid - 21, l: mid + 30, ru: 1, rl: 1, tg: .25, wv: 0 };
    const [wa, we, wo] = tk.w, V = mixMouth(mixMouth(VA, VE, we / max(.001, wa + we)), VO, wo);
    return mixMouth(B, mixMouth(cl, V, smooth(tk.a * 1.3)), tk.on);
  }

  /* person(o, t) -> SVG string. See the reference at the top of this file. */
  function person(o0, tt = 0) {
    const ctx = tt && typeof tt === 'object' ? tt : null, T = ctx ? +ctx.T || 0 : +tt || 0, ts = ctx ? +ctx.t || 0 : T;
    const fn = typeof o0 === 'function' ? o0 : o0 && typeof o0.perf === 'function' ? (q => ({ ...o0, ...o0.perf(q) })) : null;
    const at = d => ({ ...BASE, ...(fn ? fn(ts + d) : o0) });
    const o = at(0), c = chans(o), k = kin(o, c, T), sd = k.sd, lf = k.lf, tl = k.tl, turn = k.turn, ta = abs(turn), td = sign(turn), back = o.back ? 1 : 0;
    // follow-through: compare with where the body was a moment ago
    let o1 = o, c1 = c, k1, k2; if (fn) { o1 = at(-.07); c1 = chans(o1); const o2 = at(-.15); k1 = kin(o1, c1, T - .07); k2 = kin(o2, chans(o2), T - .15); } else { k1 = kin(o, c, T - .07, .07); k2 = kin(o, c, T - .15, .15); }
    const lagOf = (a, b, c0, hint) => clamp(1.5 * (a - c0) - .5 * (b - c0) + hint, -42, 42), hint = fn ? [0, 0] : [c.add.lagX || 0, c.add.lagY || 0];
    const lgH = [lagOf(k1.Hx, k2.Hx, k.Hx, hint[0]), lagOf(k1.Hy, k2.Hy, k.Hy, hint[1])], lgB = [lagOf(k1.Bx, k2.Bx, k.Bx, hint[0] * .6), lagOf(k1.By, k2.By, k.By, hint[1] * .6)];

    // ----- face -----
    let X = nExpr(o.expr), xbl = 0, xhs = 0;
    if (o.expr0 != null && o.exprK != null) { const A = nExpr(o.expr0); xbl = (o.exprB || 0) * clamp(xDist(A, X) * 1.6 - .2); X = mixX(A, X, o.exprK); }
    else if (fn) { const e0 = at(-.42).expr;   // function form: an expression change written without act() still gets its transition
      if (e0 !== o.expr && typeof e0 === 'string' && typeof o.expr === 'string') { let lo = -.42, hi = 0; for (let i = 0; i < 6; i++) { const mid = (lo + hi) / 2; if (at(mid).expr === o.expr) hi = mid; else lo = mid; }
        const f = xfade(-hi); if (f) { const A = nExpr(e0); xbl = f.bl * clamp(xDist(A, X) * 1.6 - .2); xhs = f.hs; X = mixX(A, X, f.k); } } }
    for (const v of c.ov.expr || []) if (v && v[1] > .001) X = mixX(X, nExpr(v[0]), v[1]);
    if (o.eye) X = { ...X, eL: nEye(o.eye), eR: nEye(o.eye) };
    if (o.mouth && o.mouth !== 'talk') X = { ...X, m: nMouth(o.mouth) };
    const F = { ...X.f }; for (const q in FX0) if (c.add[q]) F[q] = max(0, F[q] + c.add[q]);   // helpers may add blush, sweat, puff ...
    const tk = talkOf(o, X, T, sd);
    // optional hand beat while speaking (gesture: 1 = right hand, -1 = left hand)
    if (tk && o.gesture) { const gS = o.gesture < 0 ? 'L' : 'R', g = tk.on * min(1, abs(+o.gesture) || 1), bt = tk.a * tk.on * (.4 + tk.acc), dl = c.add['arm' + gS + 'd'] || [0, 0, 0, 0];
      (c.ov['arm' + gS] = c.ov['arm' + gS] || []).push(['present', g * .8]); (c.ov['hand' + gS] = c.ov['hand' + gS] || []).push(['open', g]); c.add['arm' + gS + 'd'] = [dl[0], dl[1] - 4 * bt, dl[2] + 8 * bt, dl[3] - 24 * bt]; }
    let M = F.wob > .01 ? { ...X.m, wp: T * 8 * F.wob } : X.m; if (tk) M = speak(M, tk);
    const ta0 = tk ? tk.a * tk.on : 0, jaw = max(0, -72 + M.y + M.l + 20) * .8 + ta0 * 5;
    // gaze: explicit look / lookAt, else the expression's own, plus small saccades; nervous eyes dart
    const ball = X.eL.m === 'ball' || X.eR.m === 'ball';
    let look = o.lookAt ? (() => { const dx = o.lookAt[0], dy = o.lookAt[1] + 700, dl = hypot(dx, dy) || 1, r = min(1, dl / 260); return [dx / dl * 15 * r, dy / dl * 12 * r]; })() : o.look ? o.look.slice(0, 2) : (X.look || [0, 0]).slice();
    if (!o.look && !o.lookAt && lf > 0 && ball) { const sc = saccade(tl, sd); look[0] += sc[0] * lf; look[1] += sc[1] * lf; }
    if (F.dart > .01) { const f = T / .36 + sd, i = Math.floor(f), sg = j => hash(j, sd + 3) > .5 ? 1 : -1; look[0] += lerp(sg(i - 1), sg(i), smooth((f - i) / .18)) * 11 * F.dart; }
    for (const v of c.ov.look || []) if (v && v[2] > .001) { look[0] = lerp(look[0], v[0], v[2]); look[1] = lerp(look[1], v[1], v[2]); }
    if (c.add.look) { look[0] += c.add.look[0]; look[1] += c.add.look[1]; }
    let cl = max(xbl, num(o, c, 'blink')); if (lf > 0 && o.blink !== false && ball) cl = max(cl, autoBlink(tl, sd));
    if (fn) { const l1 = o1.look, l0 = o.look; if (l0 && l1 && hypot(l0[0] - l1[0], l0[1] - l1[1]) > 9) cl = max(cl, 1); }   // blink on a big change of gaze
    cl = clamp(cl);
    const st = { cl, look, turn, jaw, M, fy: 0, brow: (c.add.brow || 0) - (tk ? tk.a * tk.on * tk.acc * 9 : 0), stacheUp: num(o, c, 'stacheUp'), stache: (c.add.stache || 0) + (o.mustache && lf ? ring2(tl - lastEvt(tl, 4.6, sd + 71)[0], 34, 7) * lf : 0) + (tk ? sin(T * 31) * ta0 * .25 : 0),
      specs: c.add.specs || 0, blush: max(F.blush, +o.blush || 0), tears: max(F.tears, o.tears ? 1 : 0), sweat: max(F.sweat, o.sweat ? 1 : 0), steam: max(F.steam, o.steam ? 1 : 0) };
    const shv = max(F.shiver, o.shiver ? +o.shiver || 1 : 0), shiv = shv ? sin(T * 62) * 4 * shv : 0;

    // ----- pose -----
    const bodyY = k.bodyY, shr = k.shrug, chest = num(o, c, 'chest'), hsq = num(o, c, 'hs') + xhs - ta0 * .25, nodAll = k.nod + F.nod;
    const hx = turn * 8 + k.headX, hyAll = k.headY + nodAll * .55 + ta0 * 4, tilt = k.tilt + F.tilt + (tk ? tk.tilt * tk.on : 0);
    st.fy = nodAll * .45 + ta0 * 2;
    const sleeve = o.tank ? o.skin : (o.sleeve || o.top), flip = num(o, c, 'flip');
    let s = '';
    // legs: thick strokes from hip to foot, the knee bends when the leg is shorter than its length
    const hipN = 1 - .3 * abs(k.dirn) * k.wk, narrow = 1 - .45 * abs(k.dirn) * k.wk, stride = o.stride == null ? 1 : o.stride, liftS = o.lift == null ? 1 : o.lift;
    for (const m of (td > 0 ? [1, -1] : [-1, 1])) {
      const fo = c.add[m < 0 ? 'footL' : 'footR'] || [0, 0]; let fx = 66 * m * narrow, fy = -34, pitch = 0;
      if (k.mv) { const u = (((k.ph + (m > 0 ? PI : 0)) / TAU) % 1 + 1) % 1, g = legCycle(u, k.run); fx += k.dirn * (k.run ? 84 : 50) * g[0] * k.wk * stride; fy -= g[1] * (k.run ? 84 : 40 + 14 * (1 - abs(k.dirn))) * k.wk * liftS; pitch = g[2] * k.dirn * k.wk; }
      fx = lerp(fx, 84 * m, k.sit) + fo[0] * m; fy = lerp(fy, -96, k.sit) + fo[1];
      const hxp = k.hipX + 62 * m * hipN, hyp = -262 + bodyY, d0 = hypot(fx - hxp, fy - hyp), bend = d0 < 228 ? sqrt(229 * 229 - d0 * d0) * .4 : 0, kd = clamp(m * (1 - abs(k.dirn) * k.wk) + k.dirn * k.wk, -1, 1);
      const cx = lerp((hxp + fx) / 2 + kd * bend, hxp + 26 * m, k.sit), cy = lerp((hyp + fy) / 2 - bend * .12, hyp + 40, k.sit), d = `M${f1(hxp)},${f1(hyp)} Q${f1(cx)},${f1(cy)} ${f1(fx)},${f1(fy)}`;
      s += L(d, S, 98) + L(d, o.pants, 84);
      if (o.plaid && k.sit < .5) { const vl = hypot(cx - fx, cy - fy) || 1, vx = (cx - fx) / vl, vy = (cy - fy) / vl; let pd = ''; for (const q of [70, 130]) { const px = fx + vx * q, py = fy + vy * q; pd += `M${f1(px + vy * 40)},${f1(py - vx * 40)} L${f1(px - vy * 40)},${f1(py + vx * 40)} `; } s += L(pd, 'rgba(255,255,255,.28)', 6); }
      const sy = fy + 12 - 8 * k.tip; s += E(f1(fx + 4 * m + turn * 16), f1(sy), f1(76 - 8 * k.tip), f1(32 + 5 * k.tip), o.shoes, 7, pitch ? `transform="rotate(${f1(pitch * 17)} ${f1(fx)} ${f1(sy)})"` : '');
    }
    // torso
    const shL = shr + (c.add.shrugL || 0) + (o.shrugL || 0), shR = shr + (c.add.shrugR || 0) + (o.shrugR || 0), cw = 1 + .075 * chest, dx = turn * 18;
    let torso = '';
    if (o.hood && !back) torso += E(0, f1(-520 - (shL + shR) * .35), 120, 52, o.hood, 7);
    torso += P(`M${f1(-128 * cw)},${f1(-498 - shL)} Q${f1(-158 * cw)},-350 -140,-218 Q0,-182 140,-218 Q${f1(158 * cw)},-350 ${f1(128 * cw)},${f1(-498 - shR)} Q0,${f1(-548 - (shL + shR) * .4)} ${f1(-128 * cw)},${f1(-498 - shL)}Z`, o.top, 7);
    if (back) { if (o.hood) torso += P('M-92,-520 Q-104,-420 0,-396 Q104,-420 92,-520 Q0,-548 -92,-520Z', o.hood, 7) + L('M-40,-470 q40,26 80,0', 'rgba(0,0,0,.18)', 8); if (o.coat) torso += L('M0,-500 V-214', S, 6); }
    else {
      let det = '';
      if (o.pocket) { const tR = clamp(c.add.tug || 0), tL = clamp(c.add.tugL || 0), sx = lgB[0] * 1.1, sy = lgB[1] * .5; det += P('M-78,-318 Q0,-336 78,-318 L92,-236 Q0,-216 -92,-236Z', o.pocket, 6) + L(`M-30,-498 Q${f1(-30 - tL * 3)},-466 ${f1(-30 + sx * (1 - tL) - tL * 6)},${f1(-434 + sy + tL * 16)} M30,-498 Q${f1(30 + tR * 3)},-466 ${f1(30 + sx * (1 - tR) + tR * 6)},${f1(-434 + sy + tR * 16)}`, '#fff', 7); }
      if (o.coat) det += L('M-20,-520 L-62,-420 L-10,-380 M20,-520 L62,-420 L10,-380 M0,-380 V-206', S, 6) + C(22, -330, 7, S, 0) + C(22, -270, 7, S, 0);
      if (o.stain) det += P('M30,-420 q26,-20 46,2 q30,6 18,36 q8,30 -24,30 q-22,22 -42,0 q-30,-6 -18,-34 q-8,-24 20,-34Z', '#d9632b', 5) + (o.stain === 2 ? '' : C(52, -384, 12, '#a8321f', 0)) + C(72, -360, 6, '#f3d36b', 0) + C(36, -366, 5, '#f3d36b', 0) + L('M-70,-300 q10,14 4,30 M-86,-440 q14,6 14,22', 'rgba(0,0,0,.22)', 9);
      if (o.logo) det += o.logo;
      torso += dx ? G(dx, 0, 1, 0, det) : det;
    }
    // arms
    const arms = [-1, 1].map(m => { const r = armOf(o, c, k, m); let sm0 = null;
      if (fn) { const p = armOf(o1, c1, k1, m).a, vx = (r.a[2] - p[2]) * m / .07, vy = (r.a[3] - p[3]) / .07, sp = hypot(vx, vy); if (sp > 1500) sm0 = [min(.8, (sp - 1500) / 2600), Math.atan2(vy, vx) * 180 / PI]; }
      const far = !back && ta >= .45 && m === td && r.a[2] > 140;
      return { m, over: r.a[3] < -545 && abs(r.a[2]) < 215 && !r.back, behind: r.back || far, svg: armSvg(m, r.a, r.sh, sleeve, o.skin, r.hand, o[m < 0 ? 'itemL' : 'itemR'], sm0) }; });
    let up = (o.backExtra || '') + arms.filter(a => a.behind).map(a => a.svg).join('') + G(0, -210, [o.bw * (1 - .06 * ta), 1], 0, G(0, 210, 1, 0, torso)) + (o.bodyExtra || '');
    up += arms.filter(a => !a.behind && !a.over).map(a => a.svg).join('');
    // head
    let h = back ? '' : hairBack(o, T, lgH, flip);
    h += R(-36, -565, 72, f1(clamp(70 - hyAll, 36, 150)), 20, o.skin, 7);
    h += C(f1(-158 - turn * 18 + (td < 0 ? 30 * ta : 0)), -672, 34, o.skin, 7) + C(f1(158 - turn * 18 - (td > 0 ? 30 * ta : 0)), -672, 34, o.skin, 7) + (back ? '' : '<g data-qc="face">') + E(0, f1(-692 + jaw / 2), 160, f1(172 + jaw / 2), o.skin, 7) + (back ? '' : '</g>');
    if (F.red > .02) h += E(0, f1(-692 + jaw / 2), 156.5, f1(168.5 + jaw / 2), '#e8392f', 0, `opacity="${(.42 * min(1, F.red)).toFixed(2)}"`);
    if (F.green > .02) h += E(0, f1(-692 + jaw / 2), 156.5, f1(168.5 + jaw / 2), '#86b84a', 0, `opacity="${(.5 * min(1, F.green)).toFixed(2)}"`);
    if (back) h += hairRear(o, T, lgH, flip);
    else {
      h += hairFront(o, T, lgH, turn);
      if (F.gloom > .02) { const g = min(1, F.gloom), ch = chord(0, -692, 156, 168, -742, 0); let d = ''; for (let i = 0; i < 5; i++) { const x = -88 + i * 44; d += `M${x},${f1(-692 - 168 * sqrt(1 - x * x / 24336) + 8)} V${-786 + (i % 2) * 26} `; }
        h += `<path d="M${f1(ch[0])},-742 A156,168 0 0 1 ${f1(ch[2])},-742Z" fill="#2b2f73" opacity="${(.3 * g).toFixed(2)}"/>` + L(d, '#2b2f73', 7, `opacity="${(.55 * g).toFixed(2)}"`); }
      h += faceSvg(o, T, X, st);
    }
    if (o.headExtra) h += o.headExtra;
    up += G(hx, hyAll - 548, 1, tilt, G(0, -12, [1 + hsq * .05, 1 - hsq * .07], 0, G(0, 560, 1, 0, h)));
    up += arms.filter(a => !a.behind && a.over).map(a => a.svg).join('');
    if (!back) up += G(hx, hyAll, 1, 0, fxSvg(o, T, F, st));
    if (o.qmark) up += `<g data-qc="text">${G(150, -940 + sin(T * 5) * 10, o.qmark, 12, T2('?', 0, 0, 190, '#ffd23f', { font: 'fun', sw: 26 }))}</g>`;
    if (o.bang) up += `<g data-qc="text">${G(-170, -930, o.bang, -12, T2('!', 0, 0, 210, '#ff5d5d', { font: 'fun', sw: 28, stroke: '#fff' }))}</g>`;
    s += G(k.hipX + shiv, bodyY - 240, 1, k.lean, G(0, 240, 1, 0, up));
    if (o.flies) s += G(k.hipX, bodyY, 1, 0, flies(T, 0, -900, o.flies, 200, 90, 1.5));
    if (o.stink) s += G(k.hipX, bodyY, 1, 0, stink(T, 0, -960, 3));
    // ground shadow stays on the floor: it shrinks under a hop and spreads under a squash or a fall
    const air = max(0, -k.hop), shs = 1 / (1 + air / 420), fall = abs(sin(k.rot * PI / 180));
    const shadow = E(f1(k.hipX * .4 + sin(k.rot * PI / 180) * 430), -6, f1((190 * o.bw * (1 + (1 - k.sq) * .6) * shs + 260 * fall) * k.sx), f1(26 * shs), `rgba(0,0,0,${(.22 * shs).toFixed(3)})`, 0);
    const fig = shadow + G(0, k.hop, [(1 + (1 - k.sq) * .6) * k.sx, k.sq], k.rot, s);
    const sc = o.s == null ? 1 : o.s, fl = o.mirror ? -1 : 1;
    return k.x || k.y || sc !== 1 || fl < 0 ? G(k.x, k.y, [sc * fl, sc], 0, fig) : fig;
  }

  // ---------- Mister Biscuit ----------
  const CATEYE = { judge: { ry: 30, pw: 9, ph: 20, lid: .5, py: 6, wh: 0 }, open: { ry: 30, pw: 11, ph: 21, lid: 0, py: 0, wh: 0 }, shock: { ry: 36, pw: 7, ph: 9, lid: 0, py: 0, wh: 1 },
    sleep: { arc: 1 }, smug: { arc: -1 }, happy: { arc: -1 } };
  CATEYE.side = CATEYE.roll = CATEYE.judge; CATEYE.hiss = CATEYE.shock;
  /* cat(o, t) -> SVG string. See the reference at the top of this file. */
  function cat(o0 = {}, tt = 0) {
    const ctx = tt && typeof tt === 'object' ? tt : null, T = ctx ? +ctx.T || 0 : +tt || 0, ts = ctx ? +ctx.t || 0 : T;
    const fn = typeof o0 === 'function' ? o0 : o0 && typeof o0.perf === 'function' ? (q => ({ ...o0, ...o0.perf(q) })) : null, at = d => (fn ? fn(ts + d) : o0) || {};
    const o = at(0), c = chans(o), fur = '#f6dcae', pat = '#e59b4c', sd = o.seed || 0, lf = o.life == null ? 1 : +o.life;
    const sq = (o.sq == null ? 1 : o.sq) * (c.mul.sq == null ? 1 : c.mul.sq), hop = num(o, c, 'hop'), loaf = clamp(num(o, c, 'loaf')), walking = o.walk != null, ph = walking ? o.walk : 0;
    // follow-through of ears, whiskers and tail
    const pos = (q, cq, t, dph) => [num(q, cq, 'x'), num(q, cq, 'y') + num(q, cq, 'hop') + (q.walk != null ? -abs(sin(q.walk - dph * 16)) * 5 : 0) + sin(t * 2 + 1) * 3 * lf];
    const p0 = pos(o, c, T, 0); let p1, p2; if (fn) { const a = at(-.07), b = at(-.15); p1 = pos(a, chans(a), T - .07, 0); p2 = pos(b, chans(b), T - .15, 0); } else { p1 = pos(o, c, T - .07, .07); p2 = pos(o, c, T - .15, .15); }
    const lg = [0, 1].map(i => clamp(1.5 * (p1[i] - p0[i]) - .5 * (p2[i] - p0[i]) + (fn ? 0 : c.add[i ? 'lagY' : 'lagX'] || 0), -30, 30));
    // expression (act() blends the lids; arcs change through a blink)
    const ce = n => CATEYE[n] || CATEYE.judge; let e = o.expr || 'judge', ey = ce(e), xb = 0;
    if (o.expr0 != null && o.exprK != null) { const a = ce(o.expr0), kc = clamp(o.exprK); if (a.arc || ey.arc) { xb = 1 - abs(kc * 2 - 1); if (kc < .5) { ey = a; e = o.expr0; } } else ey = lerpO(a, ey, kc); }
    const cl = clamp(max(num(o, c, 'blink'), xb, lf > 0 && o.blink !== false ? autoBlink(T * .55, sd + 2) : 0));
    const fl = (c.add.flick || 0) + ring2(T - lastEvt(T, 5.2, sd + 3)[0], 20, 5) * lf, fl2 = (c.add.flick || 0) * .6 + ring2(T - .09 - lastEvt(T, 5.2, sd + 3)[0], 20, 5) * lf;
    const rate = o.tail || 2.2, tw = sin(T * rate) * 14 + fl * 46 + lg[0] * 1.2, tw2 = sin(T * rate - 1.1) * 10 + fl2 * 60 + lg[0] * 1.8, up = walking ? 1 : 0;
    const tp = (a, b) => f1(lerp(a, b, loaf));
    const td = `M${tp(95, 100)},${tp(-40, -30)} Q${tp(185, 190)},${tp(-50 - up * 20, -20)} ${tp(175 + tw, 230 + tw * .3)},${tp(-150 - up * 20, -40)} Q${tp(185 + tw, 262 + tw * .3)},${tp(-190 - up * 20, -60)} ${tp(155 + tw + tw2 * .5, 250 + tw2 * .4)},${tp(-210 - up * 24 + lg[1] * .6, -96)}`;
    const br = sin(T * 2 + 1 + sd) * lf, bob = walking ? -abs(sin(ph)) * 5 : 0;
    let s = L(td, S, 44) + L(td, pat, 30);
    s += G(0, bob, [1 + .2 * loaf, (1 - .3 * loaf) * (1 + br * .012)], 0, E(0, -100, 112, 104, fur, 7) + P('M-60,-190 q60,-30 120,0 q-10,50 -60,50 q-50,0 -60,-50Z', pat, 0));
    const step = walking ? sin(ph) * 14 : 0, fore = walking ? cos(ph) * 9 : 0, pw = 1 - .45 * loaf;
    s += E(f1(-46 + fore), f1(-14 - max(0, step) + 4 * loaf), f1(36 * pw), f1(18 * pw), '#fff', 7) + E(f1(46 - fore), f1(-14 - max(0, -step) + 4 * loaf), f1(36 * pw), f1(18 * pw), '#fff', 7);
    // head
    const back = e === 'hiss' || e === 'shock' ? 20 : 0;
    const ear = m => { const tw3 = ring2(T - lastEvt(T, 4.4, sd + 13 + m)[0], 42, 9) * 13 * lf + (c.add[m < 0 ? 'earL' : 'earR'] || 0) * 20; return G(62 * m, -295, [-m, 1], m * (back + tw3) - lg[0] * .4, P('M-34,27 L-50,-77 L34,-27Z', pat, 7)); };
    let h = ear(-1) + ear(1) + '<g data-qc="face">' + E(0, -246, 112, 90, fur, 7) + '</g>' + P('M-50,-330 q50,-22 100,0 q-10,44 -50,44 q-40,0 -50,-44Z', pat, 0);
    const look = o.look || [0, 0];
    for (const m of [-1, 1]) {
      const x = 46 * m, y = -252;
      if (ey.arc) h += L(ey.arc < 0 ? `M${x - 26},${y + 6} q26,-22 52,0` : `M${x - 26},${y} q26,18 52,0`, S, 8);
      else { const f = lerp(ey.lid, 1, cl);
        if (f > .88) h += L(`M${x - 26},${y + 6} q26,14 52,0`, S, 8);
        else { h += E(x, y, 30, f1(ey.ry), ey.wh > .5 ? '#fff' : '#cfe86a', 6) + E(f1(x + look[0]), f1(y + look[1] + ey.py), f1(ey.pw), f1(ey.ph), S, 0);
          if (f > .03) { const yl = y - ey.ry + 2 * ey.ry * f, ch = chord(x, y, 32, ey.ry + 2, yl, 0); if (ch) h += P(`M${f1(ch[0])},${f1(yl)} A32,${f1(ey.ry + 2)} 0 ${ch[4] ? 1 : 0} 1 ${f1(ch[2])},${f1(yl)}Z`, fur, 6) + L(`M${f1(ch[0] - 2)},${f1(yl - 4)} L${f1(ch[2] + 2)},${f1(yl - 4)}`, S, 8); } }
      }
    }
    const wx = lg[0] * .4, wy = lg[1] * .4;
    h += P('M-12,-222 h24 l-12,14Z', '#ff8fa0', 5) + (e === 'hiss' ? E(0, -192, 22, 18, '#5b1d2a', 5) + L('M-12,-204 l4,12 M12,-204 l-4,12', '#fff', 5) : L('M0,-208 q-14,18 -28,6 M0,-208 q14,18 28,6', S, 6))
      + L(`M-60,-218 l${f1(-70 + wx)},${f1(-12 + wy)} M-60,-204 l${f1(-72 + wx)},${f1(10 + wy)} M60,-218 l${f1(70 + wx)},${f1(-12 + wy)} M60,-204 l${f1(72 + wx)},${f1(10 + wy)}`, S, 4);
    if (o.pin) h += G(0, -222, 1, 0, R(-13, -30, 26, 62, 8, '#c98b4a', 6) + L('M-13,0 h26', S, 5));
    if (o.paw === 'eyes') h += E(-48, -250, 50, 40, fur, 7) + E(48, -250, 50, 40, fur, 7) + L('M-66,-276 v16 M-48,-282 v16 M-30,-276 v16 M30,-276 v16 M48,-282 v16 M66,-276 v16', S, 5);
    const hb = sin(T * 2 + 1) * 3 * lf + (walking ? -abs(sin(ph - .5)) * 4 : 0) + 34 * loaf;
    s += G(wob(T * .7, sd + 4) * 1.5 * lf, hb - 170, 1, (o.tilt || 0) + (c.add.tilt || 0) + wob(T * .6, sd + 8) * 1.2 * lf, G(0, 170, 1, 0, h));
    if (o.paw === 'up') s += L('M70,-120 Q150,-170 130,-250', S, 46) + L('M70,-120 Q150,-170 130,-250', fur, 32) + (o.item ? G(130, -250, 1, 0, o.item) : '');
    if (e === 'sleep') s += `<g data-qc="text">${T2('z', 146, -336 - (T * 40 % 60), 70, '#fff', { font: 'fun' })}${T2('Z', 196, -406 - (T * 40 % 60), 96, '#fff', { font: 'fun' })}</g>`;
    const air = max(0, -hop), shs = 1 / (1 + air / 300), x = num(o, c, 'x'), y = num(o, c, 'y');
    const fig = E(0, -4, f1(130 * (1 + .2 * loaf) * shs), f1(20 * shs), `rgba(0,0,0,${(.22 * shs).toFixed(3)})`, 0) + G(0, hop, [1 + (1 - sq) * .6, sq], 0, s);
    return x || y || o.s != null ? G(x, y, o.s == null ? 1 : o.s, 0, fig) : fig;
  }

  // ---------- acting helpers: (t, t0, options) -> parameter bundle to spread into person() / cat() ----------
  // A bundle only contains channel keys ('lean+take@1.2', 'sq*take@1.2', 'armL~take@1.2' ...), so helpers add up with each other and with the base pose,
  // and return {} outside their own time window.
  const OVK = { armL: 1, armR: 1, handL: 1, handR: 1, expr: 1, look: 1 };
  const pack = (id, t0, v) => { const o = {}, tg = id + '@' + t0; for (const q in v) { const x = v[q]; if (x == null || q[0] === '_') continue; o[q + (q === 'sq' || q === 'sx' ? '*' : OVK[q] ? '~' : '+') + tg] = x; } return o; };
  const HX = q => (q.headX || 0) + (q.hipX || 0) + (q.x || 0) + (q.lean || 0) * 7.9 + (q.turn || 0) * 30 + (q.tilt || 0) * 2.5, HY = q => (q.hop || 0) + (q.headY || 0) + (q.crouch || 0) + (q.nod || 0) * .5 + (q.y || 0);
  const H = (id, fn) => (t, t0 = 0, o = {}) => {
    if (t0 && typeof t0 === 'object') { o = t0; t0 = o.t0 || 0; }
    const d = t - t0; if (!(d >= 0)) return {};
    const v = fn(d, o || {}); if (!v) return {};
    const a = fn(max(0, d - .07), o) || {}, b = fn(max(0, d - .15), o) || {};   // the helper's own past: hair and strings trail behind its motion
    v.lagX = 1.5 * (HX(a) - HX(v)) - .5 * (HX(b) - HX(v)); v.lagY = 1.5 * (HY(a) - HY(v)) - .5 * (HY(b) - HY(v));
    if (o.face && v._on != null && !v.expr) v.expr = [o.face, v._on];
    return pack(id, t0, v);
  };
  const win = (d, dur, i = .3, out = i) => sm(d, 0, i) * (dur === Infinity ? 1 : 1 - sm(d, dur - out, dur));
  const sides = m => m > 0 ? ['R', 'L'] : ['L', 'R'];
  const ACT = {
    // surprise take: anticipation down, stretch and hop, land, settle; arms fly up and stay startled for `hold` seconds
    take: H('take', (d, o) => { const A = o.amp == null ? 1 : o.amp, hold = o.hold == null ? .6 : o.hold, end = .62 + hold + .4; if (d > end) return null;
      const an = sm(d, 0, .09) * (1 - sm(d, .1, .17)), air = bump(d, .12, .44), st = bump(d, .1, .36), ld = bump(d, .42, .62), rel = 1 - sm(d, .62 + hold, end), on = sm(d, .1, .22) * rel, rg = ring2(d - .44, 26, 9), arms = o.arms !== 0;
      return { sq: 1 - .13 * an * A + .1 * st * A - .07 * ld * A - .02 * rg, hop: -56 * A * air, crouch: 24 * an * A + 12 * ld * A, shrug: 14 * an + 12 * on, headY: 12 * an - 16 * st * A + 8 * ld, hs: .9 * an - 1.1 * st + .5 * ld, lean: -3.5 * on * A, chest: .4 * on,
        armL: arms ? ['startle', on * (1 + rg * .3)] : null, armR: arms ? ['startle', on * (1 + rg * .3)] : null, armLd: arms ? [0, -18 * st, 0, -44 * st * A] : null, armRd: arms ? [0, -18 * st, 0, -44 * st * A] : null, handL: arms ? ['open', on] : null, handR: arms ? ['open', on] : null, blink: an, _on: on }; }),
    // double take: a casual glance to `dir`, back, then the head whips round again with a pop
    doubleTake: H('dtake', (d, o) => { const dir = o.dir || 1, hold = o.hold == null ? .5 : o.hold, end = 1.1 + hold + .4; if (d > end) return null;
      const g1 = sm(d, 0, .2) * (1 - sm(d, .3, .5)), w = spring(d - .74, 21, 10), rel = 1 - sm(d, 1.1 + hold, end), on = w * rel;
      return { turn: dir * (.42 * g1 + .82 * on), look: [dir * 14, 0, max(g1 * .65, min(1, w) * rel)], lean: dir * (1.2 * g1 + 4 * on), headX: dir * 8 * on, hop: -24 * bump(d, .74, 1.0), sq: 1 + .07 * bump(d, .74, .9) - .05 * bump(d, .9, 1.06), hs: -bump(d, .74, .94) + .4 * bump(d, .94, 1.1), shrug: 12 * on, blink: bump(d, .68, .8), _on: min(1, w) * rel }; }),
    // flinch / recoil away from a threat on side `dir`
    flinch: H('flinch', (d, o) => { const dir = o.dir || 1, hold = o.hold == null ? .5 : o.hold, end = .2 + hold + .5; if (d > end) return null;
      const s = spring(d, 22, 12), rel = 1 - sm(d, .2 + hold, end), on = s * rel, [nr, fr] = sides(dir);
      return { lean: -dir * 10 * on, turn: -dir * .42 * on, headX: -dir * 10 * on, hipX: -dir * 16 * on, shrug: 20 * on, crouch: 14 * on, sq: 1 - .06 * bump(d, 0, .22), hs: .5 * bump(d, 0, .2), ['arm' + nr]: ['guard', on], ['arm' + fr]: ['guardLow', on], ['hand' + nr]: ['flat', on], ['foot' + fr]: [26 * min(1, on), 0], blink: 1 - sm(d, .3, .55), _on: min(1, s) * rel }; }),
    // cringe: the whole body shrinks with embarrassment
    cringe: H('cringe', (d, o) => { const hold = o.hold == null ? 1.2 : o.hold, end = .4 + hold + .5; if (d > end) return null;
      const s = spring(d, 13, 8), rel = 1 - sm(d, .4 + hold, end), on = s * rel;
      return { sq: 1 - .06 * on, crouch: 16 * on, shrug: 26 * on, headY: 24 * on, nod: 8 * on, tilt: 4 * on, hipX: -6 * on, chest: -.5 * on, armL: ['clasp', on], armR: ['clasp', on], footL: [-10 * on, 0], footR: [-10 * on, 0], shiver: .2 * on, blush: .8 * min(1, on), _on: min(1, s) * rel }; }),
    // slump: a breath in, then everything deflates (stays down for `hold` seconds)
    slump: H('slump', (d, o) => { const hold = o.hold == null ? 1.5 : o.hold, end = 1.1 + hold + .6; if (d > end) return null;
      const inh = bump(d, 0, .46), ex = sm(d, .34, 1.0) * (1 - sm(d, 1.1 + hold, end)), sw = ring2(d - .5, 7, 2.2) * ex;
      return { chest: .5 * inh - .4 * ex, shrug: 9 * inh - 20 * ex, headY: -6 * inh + 14 * ex, nod: -5 * inh + 20 * ex, crouch: 9 * ex, sq: 1 + .025 * inh - .035 * ex, armL: ['limp', ex], armR: ['limp', ex], armLd: [0, 0, sw * 16, 0], armRd: [0, 0, -sw * 16, 0], blink: .5 * ex, puff: bump(d, .4, 1.2), _on: ex }; }),
    // laugh: head back, shoulders bouncing
    laugh: H('laugh', (d, o) => { const dur = o.dur || 1.6, A = o.amp == null ? 1 : o.amp; if (d > dur) return null;
      const on = win(d, dur, .16, .3), b = .5 - .5 * cos(d * 36), e = on * A;
      return { shrug: e * (5 + 11 * b), headY: e * (-7 + 6 * b), nod: -9 * e, sq: 1 + e * (.02 - .045 * b), crouch: e * 6 * b, tilt: e * sin(d * 3.1) * 3, lean: e * sin(d * 2.3) * 2, chest: .3 * e, armR: o.belly === 0 ? null : ['belly', on], armRd: [0, 0, 0, -6 * b * e], armL: o.belly === 2 ? ['belly', on] : null, expr: o.face === 0 ? null : [o.face || 'laugh', on] }; }),
    shiver: H('shiver', (d, o) => { const dur = o.dur || 1.5; if (d > dur) return null; const on = win(d, dur, .2, .3);
      return { shiver: 1.1 * on, shrug: 18 * on, crouch: 8 * on, headY: 8 * on, armL: ['hug', on], armR: ['hug', on], footL: [-12 * on, 0], footR: [-12 * on, 0], _on: on }; }),
    // facepalm: the hand arcs up, the head drops into it, a small shake of the head
    facepalm: H('facepalm', (d, o) => { const m = o.side || 1, hold = o.hold == null ? 1 : o.hold, end = .42 + hold + .45; if (d > end) return null; const [S1] = sides(m);
      const upk = d < .3 ? overE(d / .3) : 1, rel = 1 - sm(d, .42 + hold, end), hit = bump(d, .26, .44), dn = sm(d, .24, .42) * rel, shk = sin((d - .5) * 8) * .07 * sm(d, .5, .7) * rel;
      return { ['arm' + S1]: ['palm', upk * rel], ['arm' + S1 + 'd']: [0, 6 * dn, 0, 13 * dn], ['hand' + S1]: ['flat', rel], nod: 13 * dn, headY: 6 * dn, hs: .5 * hit, shrug: -8 * dn, ['shrug' + S1]: 12 * dn, turn: shk, tilt: m * 3 * dn, blink: sm(d, .12, .24) * rel, crouch: 5 * dn, _on: dn }; }),
    nod: H('nod', (d, o) => { const n = o.n || 2, A = o.amp == null ? 1 : o.amp, per = o.per || .36, dur = n * per + .15; if (d > dur) return null;
      const f = q => { if (q <= 0 || q >= n * per) return 0; const cyc = Math.floor(q / per); return (.5 - .5 * cos(TAU * (q - cyc * per) / per)) * (1 - .22 * cyc) * A; }, v = f(d), v2 = f(d - .06);
      return { nod: 17 * v, headY: 4 * v, sq: 1 - .012 * v2, crouch: 2.5 * v2, shrug: -2 * v2, blink: bump(d, .06, .22) * .9 }; }),
    headShake: H('hshake', (d, o) => { const n = o.n || 2, A = o.amp == null ? 1 : o.amp, per = o.per || .42, dur = n * per + .2; if (d > dur) return null;
      const w = sin(TAU * d / per) * sm(d, 0, .08) * (1 - sm(d, n * per - .1, dur)) * A;
      return { turn: .44 * w, tilt: -2.5 * w, headX: 5 * w, hipX: -2 * w, blink: o.closed ? sm(d, 0, .1) * (1 - sm(d, dur - .15, dur)) : 0 }; }),
    shrug: H('shrug', (d, o) => { const hold = o.hold == null ? .5 : o.hold, end = .3 + hold + .4; if (d > end) return null; const on = spring(d, 18, 9) * (1 - sm(d, .3 + hold, end));
      return { shrug: 30 * on, armL: ['shrug', on], armR: ['shrug', on], handL: ['open', on], handR: ['open', on], tilt: 5 * on, headY: 8 * on, nod: -3 * on, brow: -8 * on, chest: .2 * on, _on: min(1, on) }; }),
    // point: a short wind-up, then the arm shoots out and settles. at: [x, y] in character coordinates, or side: 1 / -1
    point: H('point', (d, o) => { const at = o.at, m = o.side || (at ? sign(at[0]) || 1 : 1), hold = o.hold == null ? .9 : o.hold, end = .34 + hold + .4; if (d > end) return null; const [S1] = sides(m);
      let tgt = armP('point'); if (at) { const dx = at[0] - 122 * m, dy = at[1] + 478, dl = hypot(dx, dy) || 1, r = min(dl, 285); tgt = reach(122 * m + dx / dl * r, -478 + dy / dl * r, m, .5); }
      const an = bump(d, 0, .18), go = spring(d - .1, 17, 10), rel = 1 - sm(d, .34 + hold, end), ux = tgt[2] - 122, uy = tgt[3] + 478, ul = hypot(ux, uy) || 1;
      return { ['arm' + S1]: [armMix(armP('chest'), tgt, clamp(go * 1.1, 0, 1.08), go), sm(d, 0, .1) * rel], ['hand' + S1]: ['point', sm(d, .06, .12) * rel], lean: m * (4.5 * min(1.1, go) * rel - 2 * an), hipX: m * 6 * go * rel, turn: m * .3 * go * rel, look: [m * ux / ul * 13, uy / ul * 10, sm(d, 0, .07) * rel], chest: .3 * go * rel, _on: min(1, go) * rel }; }),
    wave: H('wave', (d, o) => { const m = o.side || 1, dur = o.dur || 1.5, big = o.big ? 1.4 : 1; if (d > dur) return null; const [S1] = sides(m);
      const up = d < .26 ? overE(d / .26) : 1, rel = 1 - sm(d, dur - .32, dur), on = sm(d, 0, .2) * rel, ph = (d - .2) * 19, w = sin(ph) * sm(d, .18, .34) * rel;
      return { ['arm' + S1]: ['wave', up * rel], ['arm' + S1 + 'd']: [14 * sin(ph + .6) * on * big, 0, 36 * w * big, -8 * abs(w)], ['hand' + S1]: ['wave', on], ['shrug' + S1]: 8 * on, tilt: -m * 3.5 * on + w * 1.3, hipX: -m * 4 * on - w * 2, lean: m * 1.5 * on, _on: on }; }),
    // fist pump: crouch, jump with the fist up, a second smaller pump on landing
    fistPump: H('pump', (d, o) => { const m = o.side || 1, end = 1.5; if (d > end) return null; const [S1, S2] = sides(m);
      const an = sm(d, 0, .12) * (1 - sm(d, .14, .24)), air = bump(d, .18, .52), st = bump(d, .16, .4), ld = bump(d, .5, .68), rel = 1 - sm(d, 1.15, end), k = spring(d - .16, 20, 9) * (1 - .45 * bump(d, .66, .96)) * rel;
      return { sq: 1 - .12 * an + .09 * st - .06 * ld, hop: -46 * air, crouch: 22 * an + 10 * ld + 6 * bump(d, .66, .96), ['arm' + S1]: [armMix(armP('fistLow'), armP('pump'), clamp(k * 1.1, 0, 1.08), k), sm(d, 0, .1) * rel], ['hand' + S1]: ['fist', rel], ['arm' + S2]: ['fistLow', sm(d, .05, .2) * rel], ['hand' + S2]: ['fist', rel],
        headY: 10 * an - 12 * st, hs: .7 * an - .9 * st + .4 * ld, nod: -6 * k, lean: -m * 3 * k, chest: .5 * k, _on: sm(d, .1, .25) * rel }; }),
    clap: H('clap', (d, o) => { const n = o.n || 4, rate = o.rate || 4.2, dur = n / rate + .5; if (d > dur) return null;
      const rel = 1 - sm(d, dur - .28, dur), on = sm(d, 0, .18) * rel, u = max(0, d - .2) * rate, f = u - Math.floor(u), live = d >= .2 && u < n, ap = live ? Math.pow(sin(PI * f), .7) : 1, hit = live ? max(0, 1 - f * 5) : 0;
      return { armL: ['clap', on], armR: ['clap', on], armLd: [12 * ap * on, 0, 50 * ap * on, 6 * ap * on], armRd: [12 * ap * on, 0, 50 * ap * on, 6 * ap * on], handL: ['flat', on], handR: ['flat', on], shrug: 5 * on - 4 * hit, headY: 3 * hit, sq: 1 - .012 * hit, tilt: sin(d * 4) * 1.5 * on, _on: on }; }),
    // fidget loops: they run from t0 for `dur` seconds (forever when dur is not given)
    wring: H('wring', (d, o) => { const dur = o.dur == null ? Infinity : o.dur; if (d > dur) return null; const on = win(d, dur, .35), ph = d * 5.2;
      return { armL: ['clasp', on], armR: ['clasp', on], armLd: [4 * sin(ph) * on, 0, 9 * cos(ph) * on, 9 * sin(ph) * on], armRd: [-4 * sin(ph) * on, 0, -9 * cos(ph) * on, -9 * sin(ph) * on], shrug: 9 * on, nod: 4 * on, headY: 3 * on, hipX: sin(d * 1.3) * 4 * on, _on: on }; }),
    tugString: H('tug', (d, o) => { const m = o.side || 1, dur = o.dur == null ? Infinity : o.dur; if (d > dur) return null; const [S1] = sides(m), on = win(d, dur, .35), p = Math.pow(max(0, sin(d * 4.6 - .6)), 2) * sm(d, .3, .5);
      return { ['arm' + S1]: ['tug', on], ['arm' + S1 + 'd']: [0, 5 * p * on, 2 * p * on, 15 * p * on], ['hand' + S1]: ['pinch', on], [m > 0 ? 'tug' : 'tugL']: sm(on, .7, 1) * (.25 + .75 * p), tilt: m * 3 * on, nod: 3 * on + 2 * p * on, look: [m * 5, 9, on * .8], ['shrug' + S1]: 5 * on, _on: on }; }),
    scratchNeck: H('scratch', (d, o) => { const m = o.side || 1, dur = o.dur == null ? Infinity : o.dur; if (d > dur) return null; const [S1] = sides(m), on = win(d, dur, .4), sc = sin(d * 21) * sm(d, .35, .5) * on;
      return { ['arm' + S1]: ['neck', on], ['arm' + S1 + 'd']: [5 * sc, 3 * sc, 7 * sc, -5 * sc], ['z' + S1]: on > .3 ? 1 : 0, tilt: m * 5 * on, ['shrug' + S1]: 12 * on, look: [-m * 9, 5, on * .8], hipX: -m * 5 * on, _on: on }; }),
    tapFoot: H('tap', (d, o) => { const m = o.side || 1, dur = o.dur == null ? Infinity : o.dur; if (d > dur) return null; const on = win(d, dur, .2), p = max(0, sin(d * (o.rate || 13))) * on;
      return { [m > 0 ? 'footR' : 'footL']: [10 * on, -16 * p], hipX: -m * 8 * on, tilt: -m * 2 * on, _on: on }; }),
    // lean in (head first, the body follows a beat later) / lean back. Stays until `hold` seconds have passed (forever by default)
    leanIn: H('leanin', (d, o) => { const dir = o.dir || 1, A = o.amt == null ? 1 : o.amt, hold = o.hold == null ? Infinity : o.hold, rel = hold === Infinity ? 1 : 1 - sm(d, .4 + hold, .85 + hold); if (rel <= 0) return null;
      const kh = spring(d, 15, 9) * rel, kb = spring(d - .09, 14, 8) * rel;
      return { headX: dir * 16 * kh * A, tilt: dir * 3 * kh * A, nod: 3 * kh, lean: dir * 7 * kb * A, hipX: dir * 10 * kb * A, crouch: 5 * kb, _on: min(1, kb) }; }),
    leanBack: H('leanback', (d, o) => { const dir = o.dir || 1, A = o.amt == null ? 1 : o.amt, hold = o.hold == null ? Infinity : o.hold, rel = hold === Infinity ? 1 : 1 - sm(d, .4 + hold, .85 + hold); if (rel <= 0) return null;
      const kh = spring(d, 15, 9) * rel, kb = spring(d - .09, 14, 8) * rel;
      return { headX: -dir * 12 * kh * A, nod: -6 * kh, lean: -dir * 6 * kb * A, hipX: -dir * 6 * kb * A, chest: .3 * kb, shrug: -3 * kb, _on: min(1, kb) }; }),
    // startle jump: straight up with every limb out, no anticipation
    startle: H('startle', (d, o) => { const A = o.amp == null ? 1 : o.amp; if (d > .95) return null;
      const air = bump(d, 0, .38), on = sm(d, 0, .06) * (1 - sm(d, .34, .6)), ld = bump(d, .36, .56), rg = ring2(d - .4, 28, 8);
      return { hop: -92 * A * air, sq: 1 + .12 * bump(d, 0, .26) * A - .1 * ld * A - .025 * rg, hs: -1.1 * bump(d, 0, .3) + .6 * ld, shrug: 18 * on, headY: -10 * on + 8 * ld, crouch: 14 * ld, armL: ['up', on * .8], armR: ['up', on * .8], armLd: [30 * on, 0, 60 * on, 30 * on], armRd: [30 * on, 0, 60 * on, 30 * on],
        handL: ['open', on], handR: ['open', on], footL: [34 * on, -34 * on], footR: [34 * on, -34 * on], _on: on }; }),
    // faint: woozy sway, the knees give way, the body tips over to side `dir`, bounces and stays down
    faint: H('faint', (d, o) => { const dir = o.dir || 1, u = seg(d, .6, 1.0), fall = Math.pow(u, 2.3), bnc = d > 1 ? exp(-(d - 1) * 9) * abs(sin((d - 1) * 17)) : 0, rot = 90 * fall - 9 * bnc, wz = sm(d, 0, .35) * (1 - u);
      return { lean: -dir * sin(d * 8) * 4 * wz, tilt: dir * sin(d * 8 + 1) * 5 * wz, crouch: 22 * sm(d, .38, .62) * (1 - fall), rot: dir * rot, x: dir * 70 * fall, y: -112 * sin(rot * PI / 180), armL: ['up', sm(d, .7, 1.05)], armR: ['up', sm(d, .76, 1.12)], footL: [16 * fall, 0], footR: [16 * fall, 0],
        expr: o.face === 0 ? null : [o.face || 'dizzy', sm(d, .05, .4)], sq: 1 - .05 * bnc }; }),
    // proud chest puff: fists on hips, chin up
    puff: H('puff', (d, o) => { const hold = o.hold == null ? 1.2 : o.hold, end = .4 + hold + .5; if (d > end) return null;
      const an = bump(d, 0, .2), s = spring(d - .12, 15, 8) * (1 - sm(d, .4 + hold, end));
      return { chest: s - .3 * an, sq: 1 - .035 * an + .03 * s, crouch: 9 * an, shrug: 7 * s, nod: -9 * s + 4 * an, headY: -6 * s, tip: .35 * s, armL: ['hip', min(1.05, s)], armR: ['hip', min(1.05, s)], handL: ['fist', s], handR: ['fist', s], _on: min(1, s) }; }),
    // ----- staging -----
    // gaze(t, [[time, [x, y] | 'cam'], ...]): look at points given in character coordinates. The eyes go first, the head follows, big changes blink.
    gaze: (t, keys) => { let i = -1; for (let j = 0; j < keys.length; j++) if (t >= keys[j][0]) i = j; if (i < 0) return {};
      const pt = p => !p || p === 'cam' ? null : p, tg = q => { const p = pt(q); if (!p) return [0, 0, 0, 0]; const dx = p[0], dy = p[1] + 700, dl = hypot(dx, dy) || 1, r = min(1, dl / 260); return [dx / dl * 15 * r, dy / dl * 12 * r, clamp(dx / 620, -.8, .8), clamp(dy / 40, -9, 12)]; };
      const A = tg(i > 0 ? keys[i - 1][1] : null), B = tg(keys[i][1]), d = t - keys[i][0], ke = smooth(d / .08), kh = spring(d - .08, 13, 9), id = 'gaze@' + keys[i][0];
      const r = { ['turn+' + id]: lerp(A[2], B[2], kh), ['nod+' + id]: lerp(A[3], B[3], kh), ['blink+' + id]: hypot(B[0] - A[0], B[1] - A[1]) > 9 ? bump(d, -.02, .14) : 0 };
      if (pt(keys[i][1]) || (d < .5 && i > 0 && pt(keys[i - 1][1]))) r.look = [lerp(A[0], B[0], ke), lerp(A[1], B[1], ke)];
      return r; },
    lookAt: (t, t0, p) => ACT.gaze(t, [[t0, p]]),
    sitDown: H('sit', (d, o) => { const s = sm(d, .1, .55), an = bump(d, 0, .3), rg = ring2(d - .55, 22, 9); return { sit: s, nod: 8 * an, crouch: 10 * an * (1 - s), sq: 1 - .04 * rg, headY: 6 * rg }; }),
    standUp: H('stand', (d, o) => { const s = sm(d, .16, .6), an = bump(d, 0, .26), rg = ring2(d - .6, 20, 9); return { sit: -s, nod: 10 * an, sq: 1 + .03 * bump(d, .2, .6) - .02 * rg, headY: 4 * an }; }),
    // turnAround(t, t0, { dir, dur, to: 'back' | 'front' }): front view -> three-quarter -> back view (or the reverse)
    turnAround: (t, t0 = 0, o = {}) => { const d = t - t0, dur = o.dur || .5, dir = o.dir || 1, toFront = o.to === 'front', id = 'turn@' + t0; if (d < 0) return toFront ? { back: 1 } : {};
      const u = smooth(d / dur), v = toFront ? 1 - u : u;
      return { back: v > .5 ? 1 : 0, ['turn+' + id]: v < .5 ? dir * v * 2 : -dir * (1 - v) * 2, ['sx*' + id]: 1 - .26 * sin(PI * v), ['hop+' + id]: -12 * sin(PI * u), ['lagX+' + id]: -dir * 26 * sin(PI * u) }; },
    // sneak / tiptoe loop. move: 1 also returns x so the feet do not slide
    sneak: (t, t0 = 0, o = {}) => { const d = t - t0, dur = o.dur == null ? Infinity : o.dur; if (!(d >= 0) || d > dur) return {};
      const dir = o.dir || 1, on = win(d, dur, .3), p0 = d * (o.rate || 4.4), ph = p0 - .45 * sin(2 * p0), id = 'sneak@' + t0, hb = -cos(2 * ph);
      const r = { walk: ph, wk: on, stride: 1.25, lift: 1.9, ['crouch+' + id]: 30 * on, ['lean+' + id]: dir * 7 * on, ['turn+' + id]: dir * .7 * on, ['headX+' + id]: dir * 10 * on, ['shrug+' + id]: 12 * on, ['tip+' + id]: on,
        ['armL~' + id]: ['trex', on], ['armR~' + id]: ['trex', on], ['armLd+' + id]: [0, 0, 0, 10 * hb * on], ['armRd+' + id]: [0, 0, 0, -10 * hb * on] };
      if (o.move) r['x+' + id] = dir * 125 * ph / PI;
      return r; },
    // ----- signature mannerisms -----
    // Big Sal: wind-up, then both arms sweep wide, chest out, moustache twitch, a little bow on the way out
    flourish: H('flourish', (d, o) => { const hold = o.hold == null ? .9 : o.hold, end = .56 + hold + .5; if (d > end + .1) return null;
      const an = sm(d, 0, .16) * (1 - sm(d, .22, .34)), s = spring(d - .24, 14, 7), rel = 1 - sm(d, .56 + hold, end), on = s * rel, bow = bump(d, .56 + hold, end + .1), w = sm(d, 0, .14) * rel;
      const pose = armMix(armP('chest'), armP('grand'), clamp(s * 1.1, 0, 1.1), s);
      return { armL: [pose, w], armR: [pose, w], handL: ['open', on], handR: ['open', on], crouch: 16 * an + 8 * bow, sq: 1 - .05 * an + .04 * on, chest: on - .4 * an, nod: 6 * an - 9 * on + 12 * bow, tilt: 4 * on, tip: .6 * on, shrug: 8 * on, stache: ring2(d - .4, 30, 6), brow: -8 * on, _on: min(1, on) }; }),
    stacheTwitch: H('stache', (d, o) => d > .7 ? null : { stache: ring2(d, 36, 7) * (o.amp || 1.3) }),
    // Dr. Pearl: one exact, unhurried move to the glasses and back
    adjustGlasses: H('specs', (d, o) => { const m = o.side || 1, end = 1.0; if (d > end) return null; const [S1] = sides(m), k = eio(seg(d, 0, .26)) * (1 - eio(seg(d, .7, end))), push = sm(d, .28, .36) * (1 - sm(d, .5, .62));
      return { ['arm' + S1]: ['specs', k], ['hand' + S1]: ['pinch', k], specs: -7 * push + 2 * bump(d, .5, .7), nod: 4 * k - 3 * push, tilt: -m * 1.5 * k, blink: bump(d, .3, .44), _on: k }; }),
    // ... and when she loses it
    manic: H('manic', (d, o) => { const dur = o.dur || 1.6; if (d > dur) return null; const on = win(d, dur, .15, .3), f = d / .11, i = Math.floor(f), kk = smooth((f - i) / .35), j = lerp(hash(i - 1, 5), hash(i, 5), kk) - .5, j2 = lerp(hash(i - 1, 9), hash(i, 9), kk) - .5;
      return { tilt: j * 13 * on, headX: j2 * 12 * on, shrug: 16 * on, shiver: .5 * on, armL: ['claw', on], armR: ['claw', on], armLd: [0, 0, j * 20 * on, j2 * 24 * on], armRd: [0, 0, j2 * 20 * on, j * 24 * on], handL: ['open', on], handR: ['open', on], lean: j2 * 2 * on, expr: o.face === 0 ? null : [o.face || 'manic', on] }; }),
    // Zoe: hair flip and a happy bounce on her toes
    hairFlip: H('flip', (d, o) => { const m = o.side || 1; if (d > 1.0) return null; const an = bump(d, 0, .22), wh = spring(d - .16, 16, 7) * (1 - sm(d, .55, 1.0));
      return { tilt: -m * 7 * an + m * 8 * wh, turn: -m * .2 * an + m * .3 * wh, nod: 5 * an - 7 * wh, flip: bump(d, .16, .72), headX: m * 6 * wh, hipX: -m * 5 * wh, blink: bump(d, .1, .4), chest: .3 * wh }; }),
    bounce: H('bounce', (d, o) => { const dur = o.dur || 1.2, rate = o.rate || 2.6; if (d > dur) return null; const on = win(d, dur, .12, .2), u = d * rate, f = u - Math.floor(u), a = sin(PI * f);
      return { hop: -20 * a * on, sq: 1 + (.04 * a - .05 * max(0, 1 - f * 6) - .03 * max(0, (f - .85) / .15)) * on, tip: a * on, tilt: sin(PI * u) * 3 * on, shrug: 4 * a * on, armLd: [0, 0, 8 * a * on, -12 * a * on], armRd: [0, 0, 8 * a * on, -12 * a * on], _on: on }; }),
    // Chad: a slow double-biceps flex and the chin-up "sup" nod
    flex: H('flex', (d, o) => { const hold = o.hold == null ? 1.1 : o.hold, end = .85 + hold + .6; if (d > end) return null;
      const an = sm(d, 0, .3) * (1 - sm(d, .3, .5)), on = sm(d, .28, .8) * (1 - sm(d, .85 + hold, end)), strain = bump(d, .74, 1.1);
      return { armL: ['flex', on * (1 + .05 * strain)], armR: ['flex', on * (1 + .05 * strain)], handL: ['fist', on], handR: ['fist', on], chest: on - .4 * an, crouch: 8 * an, nod: 5 * an - 8 * on, shrug: 10 * on, shiver: .3 * strain, sq: 1 - .02 * an + .02 * on, tilt: 2 * on, _on: on }; }),
    sup: H('sup', (d, o) => d > .9 ? null : { nod: -13 * sm(d, 0, .26) * (1 - sm(d, .46, .86)), brow: -10 * bump(d, .05, .5), tilt: 2 * bump(d, 0, .9), chest: .3 * bump(d, 0, .9) }),
    // Mister Biscuit (these also work on people where it makes sense)
    slowBlink: H('sblink', (d, o) => d > 1.5 ? null : { blink: sm(d, 0, .5) * (1 - sm(d, .85, 1.45)) }),
    tailFlick: H('flick', (d, o) => d > 1.1 ? null : { flick: ring2(d, 21, 4.5) * (o.amp || 1) }),
    earTwitch: H('ear', (d, o) => d > .6 ? null : { [(o.side || 1) > 0 ? 'earR' : 'earL']: ring2(d, 40, 8) }),
    loaf: H('loaf', (d, o) => ({ loaf: (o.up ? -1 : 1) * sm(d, 0, .55), sq: 1 - .05 * ring2(d - .5, 20, 8) })),
  };
  // walkTo / runTo(t, t0, t1, x0, x1, opts) -> { x, walk | run, wk, turn... }: the steps are tied to the distance, so the feet do not slide.
  const mover = run => (t, t0, t1, x0, x1, o = {}) => {
    const D = x1 - x0, dir = sign(D) || 1, u = seg(t, t0, t1), f = run ? .2 : .14, s = u < f ? u * u / (2 * f * (1 - f)) : u > 1 - f ? 1 - (1 - u) * (1 - u) / (2 * f * (1 - f)) : (u - f / 2) / (1 - f);
    const id = (run ? 'run@' : 'walk@') + t0, tn = o.turn == null ? .75 : o.turn, r = { x: x0 + D * s, ['turn+' + id]: dir * tn * sm(t, t0 - .25, t0) * (o.face === 0 ? 1 : 1 - sm(t, t1 - .05, t1 + .3)) };
    if (t > t0 && t < t1) { r[run ? 'run' : 'walk'] = PI * abs(D) * s / (o.step || (run ? 168 : 100)) + (o.phase || 0); r.wk = sm(u, 0, .1) * (1 - sm(u, .9, 1)); r['lean+' + id] = dir * (run ? 5 : 2) * (bump(u, 0, f * 1.5) - bump(u, 1 - f * 1.5, 1)); }
    else if (t >= t1) { const rg = ring2(t - t1, 16, 6); r['lean+' + id] = -dir * (run ? 5 : 2) * rg; r['sq*' + id] = 1 - .02 * abs(rg); }
    return r; };
  ACT.walkTo = mover(0); ACT.runTo = mover(1); ACT.reach = reach;

  // merge a character's base look with the scene's parameters (object, function of time, or object with perf)
  const merge = (base, o) => typeof o === 'function' ? (q => ({ ...base, ...o(q) })) : { ...base, ...o };
  // actor(BASE, more?) -> (o, t) => person(...): a ready-made character function, e.g. const sal = actor(SAL)
  const actor = (base, more) => (o, t) => person(merge(more ? { ...base, ...more } : base, o), t);
  ACT.actor = actor;
  // first-version entry points, kept for old scene code
  const face = (o, t = 0) => { const q = { ...BASE, ...o }, X = nExpr(q.expr); return faceSvg(q, t, X, { cl: 0, look: q.look || X.look || [0, 0], turn: 0, jaw: 0, M: X.m, fy: 0, blush: +q.blush || 0, tears: X.f.tears, sweat: 0, steam: 0 }); };
  const arm = (side, a, sleeve, skin, item = '') => armSvg(side, a, 0, sleeve, skin, 'ball', item);
  return { mixv, K, ARMS, armP, AK, act, EXPR, EYES, MOUTHS, HANDS, ACT, person, cat, actor, merge, reach, armMix, nExpr, mixX, xfade, face, arm, mopHair, hairBack, hairFront };
})();
const { mixv, K, ARMS, armP, AK, act, EXPR, ACT, person, cat, face, arm, mopHair, hairBack, hairFront } = RIG;
// every acting helper is also a global (take, nod, wave ...) unless another file already uses that name; ACT.name always works
for (const k of Object.keys(ACT)) { let taken = true; try { taken = (0, eval)('typeof ' + k) !== 'undefined'; } catch (e) { } if (!taken) globalThis[k] = ACT[k]; }

// ---------- the cast ----------
// tempo = speed of the idle life, sway = how much the body drifts: each character idles in its own way
const OTIS = { skin: '#f3c7a1', top: '#7fae5a', hood: '#6a9a48', pocket: '#6a9a48', pants: '#4a5a8c', plaid: 1, shoes: '#e8c9a0', hair: 'mop', hairColor: '#e8742a', teeth: '#e3c84a', stubble: 1, bags: 1, unibrow: 1, stain: 1, stink: 1, flies: 3 };
const otis = (o, t) => person(RIG.merge(OTIS, o), t);
const SAL = { skin: '#e2a97c', top: '#f6f6f2', coat: 1, pants: '#3a3550', shoes: '#2a2638', hair: 'bald', mustache: '#3a2a22', browW: 20, bw: 1.22, nose: '#d18f62', seed: 2, tempo: .85, sway: 1.25 };
const PEARL = { skin: '#b97a56', top: '#f6f6f2', coat: 1, pants: '#3d8c86', shoes: '#fff', hair: 'bun', hairColor: '#2a1d1a', nose: '#a4643f', glasses: 1, seed: 4, bw: .92, tempo: 1, sway: .4 };
const ZOE = { skin: '#c98d62', top: '#ffcf3f', pants: '#3b4f8a', shoes: '#fff', hair: 'long', hairColor: '#2c1b2e', nose: '#b57848', blush: 1, seed: 5, bw: .9, tempo: 1.25, sway: 1.3 };
const CHAD = { skin: '#f0b98d', top: '#e9423f', tank: 1, pants: '#22202e', shoes: '#fff', hair: 'flat', hairColor: '#f6d55c', nose: '#dc9d6f', bw: 1.42, seed: 7, browW: 18, tempo: .6, sway: .8 };
