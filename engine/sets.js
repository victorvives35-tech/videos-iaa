/* ============================================================================================================
   SETS — the locations of LITTLE CHAOS, built in layers for a moving camera.   Everything is a pure function of t.

   QUICK START (inside an ART scene function)
     const L = SET.bedroom(c.T, { angle: 'desk', time: 'night', mess: 2, calendar: 41 });   // a layered Scene
     L.add(G(L.at.left[0], L.at.left[1], 1, 0, O1({ ... }, c)));                             // characters go in the 'act' layer
     L.add(someProp, 'front');                                                               // any layer by name
     return shot(c, [[0, ...CAM.two(L.at.left, L.at.right)], [2, ...CAM.cu(L.at.left)]], L); // camera: see cast.js

   SCENE   SET.<location>(t, options) -> Scene.     t = c.T (ambient life never restarts between shots).
     .L          { sky, far, floor, bg, mid, act, front, light, fg, glow }: SVG strings, painted in that order
                   sky / far   what is outside (sky, sun, moon, clouds, skyline, the street through a window)      parallax .25 / .6
                   floor       the ground plane                                                                   1
                   bg          back wall and what hangs on it (windows are real holes: sky / far show through)    .9
                   mid         furniture behind the characters, contact shadows, light shafts on the floor        1
                   act         empty: YOUR characters and props                                                   1
                   front       furniture in front of the characters (sink, desk chair, counter, tray arm)         1
                   light       dust motes, steam, sparkles over everybody                                         1
                   fg          dark foreground framing (plant, chair back, counter edge, wall edge), fg: 0 = off   1.4
                   glow        practical lights (lamps, TV, neon), added after the colour grade                   1
     .add(svg, layer = 'act')   .under(svg, layer = 'act')   chainable
     .at         named spots [x, y] for this angle (feet positions: stand, left, right, chair, door ...; things: window, tv ...)
     .grade      multiply colour of the time of day (applied by shot() over everything except glow); set null to remove
     .depth      parallax per layer (edit to taste, e.g. L.depth.fg = 1.8);   .bounds [x0, y0, x1, y1] the camera may not leave
     .flat()     the whole thing as one SVG string with the camera at rest (`${L}` does the same)
   World units: the frame is 1080 x 1920, the floor line is near y 1250-1340, a character at scale 1 stands with feet near y 1640-1700.
   Everything is painted far beyond the frame (x -1700..2800, y -700..2700) so the camera can pan, tilt and rotate freely.

   COMMON OPTIONS (every location)
     angle       see each location            fg: 0   no foreground framing
     time        'morning' | 'noon' | 'dusk' | 'night'  -> sky, window light, lit windows, lamps, light shafts and a flat colour grade
     lights      interiors at night: 1 (default) lamps on, 0 dark room (TV / moonlight only)
     clock       story time shown by every clock in the place: '17:58' or hours (default follows `time`)

   LOCATIONS
   SET.bedroom(t, o)       angle 'bed' (bed left, window right: the classic view) | 'desk' (window left, battle station and TV right)
                           | 'door' (wardrobe, cork board, the door out)
       state     mess 0..3 (0 clean ... 3 biohazard: cans, socks, laundry, flies, stink), pizza: n boxes in the tower (default follows mess),
                 calendar: n ("DAYS INSIDE" calendar, hidden when undefined), invite: 1, note: 1 (pinned up), remote: 'bed' | 'floor',
                 curtains 0..1 (closed..open), tv: 0 | 1, show: 'game' | 'news', chair: 0 (desk angle: no chair), chairX, door 0..1 (door angle), clockWall: 1
       life      curtains breathe, stars / clouds / city windows outside, LED alarm clock (story time), TV game + flicker glow, flies, stink, dust in the window light
       at        stand left right bedSit window tower cat | chair tv beanbag | door board wardrobe
   SET.doorway(t, o)       angle 'in' (the hall inside, front door ahead) | 'out' (building corridor looking at door 4B)
       state     open 0..1 (the door), mail: n (envelopes on the floor inside / flyers stuck on the door outside), boxes: n (parcels in the corridor), clock, tvGlow: 0
       life      daylight spill and dust when open, coat sways, corridor tube light and EXIT sign flicker, TV glow from inside the flat
       at        stand left right door mat cat outside | neighbour
   SET.bathroom(t, o)      angle 'mirror' (frontal on the mirror) | 'ots' (mirror off-centre, room for a shoulder in front: use CAM.near) | 'side' (tub, toilet, scales)
       state     mirror: svg of the reflection (world coordinates, clipped to the glass) | false = no mirror, crack 0..1, steam 0..1 (fogs the mirror too),
                 tap: 1 running, drip: 0, shower: 1, sink: 0 (no basin), towel: colour, scale: 0, lights
       life      dripping tap with ripple, towel and shower curtain sway, steam, running water
       at        stand mirror tap cup towel reflect | tub toilet scale sink        (.mirrorRect = [x, y, w, h])
   SET.street(t, o)        angle 'walk' (one long block for side-scrolling: x -1080..2160) | 'shop' (one shop front, shop: 'sal' | 'dentist' | 'cafe' | 'laundry' | 'home')
                           | 'low' (worm's-eye view, the block towers over the characters)
       the block home (x -820) · SUDS laundromat (-300) · FOR RENT (100) · BIG SAL'S (540) · DR. PEARL (1120) · CAFÉ (1620) · the park (2050)
       state     door 0..1 (the door of `shop`), homeLight: 0, people: n walkers (default 2), traffic: 0, seed
       life      clouds, birds, sun / moon, skyline, windows lighting up, barber pole, washers spinning, neon, string lights, AC units dripping,
                 passers-by, cars in the foreground, falling leaves, trees, lamp posts that glow from dusk
       at        stand left right home laundry sal dentist cafe bench park | door
   SET.barbershop(t, o)    angle 'chair' (mirror and station: the classic view) | 'entrance' (shop window and door, street outside) | 'bench' (waiting corner)
       state     clippings 0..1 (hair on the floor, a few still drifting), hairCol, mirror: svg reflection (chair angle), door 0..1, bell: seconds since it rang,
                 clock, clockWall: 0, radio: 0, people, traffic
       props     SET.barberChair(x, y, s, { spin: radians, pump: 0..1, pedal: 0..1, who: sitting character svg, col })  -> add to 'act'
       life      pole, blinking bulbs, OPEN neon, wall clock, dust, radio notes, people and cars passing the window, the door sign and bell
       at        chair stand left right sal mirror pole shelf | door bench gumball window outside | table poster prices clock
   SET.dentist(t, o)       angle 'chair' (frontal: the classic view) | 'side' (profile chair that reclines) | 'tray' (insert: the instruments)
                           | 'pov' (the patient's view of the lamp) | 'reception' (= SET.waitingRoom reception)
       state     lamp: 0 off, recline 0..1, up 0..1, who: sitting patient svg (side angle; it tips back with the chair), chair: 0, chairX, tray: 0, blinds 0..1,
                 pick: i (tray: instrument being lifted, 0 mirror 1 probe 2 scaler 3 syringe 4 pliers 5 drill), taken: [i], days: n, lids 0..1 (pov: eyelids closing), xray: 0
       props     SET.dentChair(x, y, s, { recline, who }) frontal;   SET.dentChairSide(x, y, s, { recline, up, who })
       life      lamp arm sways, x-ray light box flickers, tap drips, glints on the tray, lamp glare pulses, wall clock
       at        chair stand left right pearl lamp cabinet | head tray window | pick | lamp
   SET.waitingRoom(t, o)   angle 'tv' (fish tank, sign, optional TV) | 'seats' (chairs, magazines, Dr. Pearl's door) | 'reception' (front desk)
       state     tv: 1, cooler: 1, number: n ("NOW SERVING"), serving: 0, door 0..1, drill: 1 (noise lines at the door), monitor: 0, clock
       life      fish, bubbles, weeds, TV news ticker, water cooler glugs, clock
       at        stand left right tank tv seat sign | seat1 seat2 seat3 door table | desk behind bell jar
   SET.cafe(t, o)          angle 'wide' (the terrace, facade behind) | 'table' (closer on the table, calmer background) | 'toStreet' (from the café out to the street)
                           | 'toDoor' (along the facade toward the door)
       state     door 0..1, pigeons: n, people, traffic
       props     SET.cafeTable(t, { x, wilt 0..1, cups: [1, 1], steam: 0, flower: 0 })  SET.cafeChair(x, s, col)  SET.parasolTable(t, x, y, s, col)  SET.pigeon(t, x, y, i)
       life      string lights blink, flower baskets sway, barista moves behind the glass, espresso steam, pigeons peck, clouds, passers-by, cars, leaves
       at        stand left right chairL chairR table door behind window flower cupL cupR | street | board
   SET.studio(t, o)        the dance studio, ONE long room (x -900 .. 2100; pan freely). angle 'mirror' (the mirror wall and the barre: the classic view)
                           | 'piano' (the corner on the left: upright piano, window) | 'door' (the right: bench with the boombox, fern, door). The angle
                           only changes the named spots, the parallax anchor and the foreground framing; the room is the same.
       state     music: 1 (the boombox plays: reels turn, notes float), door 0..1, mirror: svg reflected in the glass (world coordinates, clipped),
                 fog 0..1 + fogX (the mirror steams up), lean (degrees) + wilt 0..1 (the fern), plantX, piano: 0 / bench: 0 / boombox: 0 / plant: 0 (leave it
                 out: the art draws its own), trophy: 0, clock
       props     SET.studioPiano(t, { metronome: 0, trophy: 0, shadow })  origin at the middle of its feet;   SET.boombox(t, on, s);   SET.studioFern(t, lean, wilt, s)
       life      mirror-ball spots travel over the wall, the ball turns, pendant lamps sway, fan, metronome, dust in the window light, wall clock, door sign
       at        stand left right mirror barre ball piano bench boombox plant door | piano window stool | door bench boombox plant clock   (.mirrorRect)
   SET.gym(t, o)           the gym "BEEF PALACE", ONE long room (x -900 .. 2100). angle 'floor' (the mirror wall and the lifting platform: the classic
                           view) | 'door' (the right: bench, punching bag, the glass door). As in the studio, the angle only changes spots, anchor, foreground.
       state     broken: 1 (the mirror is smashed: a hole, cracks, shards on the floor), mirror: svg reflected in the glass, door 0..1,
                 bagHit: seconds since the punching bag was hit (it swings), bench: 0 / bag: 0 (leave it out), clock
       props     SET.gymBell(x, y, s, col, rot) dumbbell;  SET.gymPlate(x, y, r, col);  SET.gymBag(t, hit);  SET.gymBench()
       life      neon sign flickers, strip lights, fan, a regular jogging on the treadmill (belt moving), the bag sways, water cooler bubbles, clock
       at        stand left right mirror rack bench bag door sign crack | stand left right door bag bench   (.mirrorRect)
   SET.yoga(t, o)          Zoe's hot yoga studio (Day 6), seen from the teacher's end: ONE long back wall (x -900 .. 2100), the class on mats in rows that
                           recede toward it (rows 2 / 3 / 4 stand at feet y 1400 / 1190 / 1020, scale = .ys(y); the front row, Otis's mat, at 1660).
                           angle 'class' (the classic view: sun mural, heaters, thermometer, the class) | 'door' (the right: plant, towels, the door)
                           | 'front' (turned round: the teacher's platform, lotus mural, gong, speaker, BREATHE neon)
       state     heat 0..1 (heaters glow, shimmer, fogged windows, a warmer grade; default 1), temp (°F on the thermometer, default follows heat),
                 students: 0 | [indices] (default the whole class), skip: [i] (spot 1 = row 2 right is Chad's), pose: 'tree' | 'up' | 'pray' | 'warrior' | 'stand',
                 poseK 0..1, down: n | [row2, row3, row4] seconds since the smell knocked them over, green / expr: value | [row2, row3, row4], hot (sweat),
                 who: { i: { ...yogi options } } per student, otisMat: 0, door 0..1, lean + wilt (the plant), plantX, gong: seconds since struck (front), music: 1 (front), clock
       props     SET.yogi(t, { i, pose, k, down, fall: 'side' | 'sit', dir, green, hot, expr, look, wob, extra }) a student (rig person, origin at the feet);
                 SET.yogaMat(x, y, col, w);  SET.yogaHeater(t, heat, w);  SET.yogaThermo(temp, t, s) (origin = bulb);  SET.yogaGong(t, hit)
       life      heaters pulse, heat shimmer, condensation runs down the windows, the mural sun turns, the class sways for balance, water cooler, clock, neon
       at        stand otis left right zoe chad row2 row3 row4 thermo thermoTop heater heaterR mural sign plant door window cubby | front: stand zoe left right gong plant mural
   SCREENS (plain SVG strings, full frame)
     SET.chat(t, { name, msgs: [{ me, text, at }], typing: [t0, t1], draft, clock, online })        full-screen messenger; `at` = when the bubble pops (same clock as t)
     SET.videoCall(t, { main, pip, name, bg, pipBg, big, status: 'live' | 'ringing' | 'ended', dur, glitch, mainAt, pipAt })
     SET.phoneView(screenSvg, { bg: scene | svg, x, y, s, tilt, thumb, dim })                       phone in hand over a softened set;  screen = SET.chatScreen(t, name, msgs, typing)

   TOOLKIT  SET.kit: wall planks tilesFloor wallpaper baseboard shaft motes clock ledClock fan skyL cityL winFrame curtains blinds walker car tree leaves steamUp
            frameArt sh (contact shadow) gl (glow) dk mixc flick drip pizzaTower calendarProp invitePin notePin tvScreen lampPost ...   SET.TM = the time-of-day palettes.

   LEGACY   bedroom(t, o) doorway(t, open) bathroom(t) sink(t) mirrorFrame(inner, crack) street(t, { dusk, shop }) barbershop(t) dentist(t) dentChair(x, y, s)
            waitingRoom(t) cafe(t) cafeTable(t, o) cafeChair(x, s) chatScreen(...) still return flat strings (back layers only) for the day 1-3 art.
   QC       Text painted on the sets (signs, posters, clocks) belongs to the set and carries no data-qc tag.
   ============================================================================================================ */
// ---------- small legacy helpers (still used by the day 1-3 art) ----------
const shadeTop = (h = 700, o = .35) => `<rect width="${W}" height="${h}" fill="url(#shadeT)" opacity="${o}"/>`;
const shadeBot = (y = 1500, o = .3) => `<rect y="${y}" width="${W}" height="${H - y + 900}" fill="url(#shadeB)" opacity="${o}"/>`;
const glow = (x, y, r, id = 'glowW', o = .5) => `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#${id})" opacity="${o}"/>`;
const dust = (t, n = 22, o = .5) => { let s = ''; for (let i = 0; i < n; i++) { const x = (rnd(i) * 1080 + Math.sin(t * .4 + i) * 40), y = (rnd(i + 30) * 1500 - t * (8 + rnd(i + 7) * 14)) % 1500; s += `<circle cx="${x.toFixed(1)}" cy="${(y < 0 ? y + 1500 : y).toFixed(1)}" r="${3 + rnd(i + 60) * 4}" fill="#fff" opacity="${(o * (.3 + .7 * Math.abs(Math.sin(t * .8 + i)))).toFixed(2)}"/>`; } return s; };
const plant = (x, y, s = 1, t = 0) => G(x, y, s, 0, P('M-60,0 h120 l-16,-110 h-88Z', '#c9623f', 7) + [-50, -20, 12, 44].map((a, i) => G(0, -110, 1, a + Math.sin(t * 1.4 + i) * 4, P('M0,0 Q-46,-120 0,-250 Q46,-120 0,0Z', i % 2 ? '#4f9d5a' : '#63b56c', 7) + L('M0,-10 V-220', '#3d7d48', 5))).join(''));
const lamp = (x, y, t = 0, on = 1) => G(x, y, 1, 0, (on ? `<path d="M-70,-330 L-260,60 H260 L70,-330Z" fill="#ffe9a0" opacity=".16"/>` : '') + R(-12, -330, 24, 330, 6, '#8a6a4a', 6) + E(0, 0, 70, 16, '#8a6a4a', 6) + P('M-90,-330 h180 l-40,-120 h-100Z', on ? '#ffd76a' : '#b9a36a', 7));

const SET = (() => {
  const X0 = -1700, X1 = 2800, Y0 = -700, Y1 = 2700, OW = X1 - X0, OH = Y1 - Y0, PI = Math.PI, sin = Math.sin, cos = Math.cos, abs = Math.abs, max = Math.max, min = Math.min;
  const f = v => +(+v).toFixed(1);
  const box = (x, y, w, h, fill, ex = '') => `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" fill="${fill}" ${ex}/>`;
  const band = (y, h, fill, ex = '') => box(X0, y, OW, h, fill, ex);
  const hl = (y, col = S, sw = 8) => `<path d="M${X0},${y} H${X1}" stroke="${col}" stroke-width="${sw}"/>`;
  const poly = (d, fill, o = 1, ex = '') => `<path d="${d}" fill="${fill}" opacity="${o}" ${ex}/>`;
  const hash = (i, s = 0) => rnd(i * 1.618 + s * 12.9898 + .5);
  const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
  const mixc = (a, b, k) => { const A = hex(a), B = hex(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, '0')).join(''); };
  const dk = (c, k = .5) => mixc(c, '#1b1630', k);                                    // darker version of a colour (foreground silhouettes)
  const sh = (x, y, rx, ry, o = .22) => `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(rx)}" ry="${f(ry || rx * .13)}" fill="#0b0a1a" opacity="${o}"/>`;   // contact shadow
  const gl = (x, y, r, id = 'sgW', o = .6, ry) => `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(r)}" ry="${f(ry || r)}" fill="url(#${id})" opacity="${f2(o)}"/>`;
  const f2 = v => (+v).toFixed(2);
  const flick = (t, seed = 0, rate = 12) => hash(Math.floor(t * rate), seed);         // 0..1 stepped noise (TV, neon)
  const DEFS = `<radialGradient id="sgW"><stop offset="0" stop-color="#ffdf9a" stop-opacity=".95"/><stop offset=".55" stop-color="#ffc56b" stop-opacity=".35"/><stop offset="1" stop-color="#ffb347" stop-opacity="0"/></radialGradient>`
    + `<radialGradient id="sgC"><stop offset="0" stop-color="#bfe9ff" stop-opacity=".9"/><stop offset="1" stop-color="#7fb8ff" stop-opacity="0"/></radialGradient>`
    + `<radialGradient id="sgT"><stop offset="0" stop-color="#8fe9ff" stop-opacity=".85"/><stop offset="1" stop-color="#5a8fff" stop-opacity="0"/></radialGradient>`
    + `<radialGradient id="sgP"><stop offset="0" stop-color="#ff9fd0" stop-opacity=".85"/><stop offset="1" stop-color="#ff5d9e" stop-opacity="0"/></radialGradient>`
    + `<radialGradient id="sgK"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>`
    + [2, 4, 7].map(b => `<filter id="sdof${b}" filterUnits="userSpaceOnUse" x="-40" y="-40" width="1160" height="2000"><feGaussianBlur stdDeviation="${b}"/></filter>`).join('');

  // ---------- time of day ----------
  const TM = {
    morning: { name: 'morning', sky: '#a9defc', hz: '#ffe9c9', city: '#b9cfe6', cityHi: '#cfdff0', win: '#eaf6ff', sun: '#fff3a6', grade: '#fff0da', gradeIn: '#fff5e6', shaft: '#fff0bd', shaftO: .22, lit: 0, lamps: 0, stars: 0, cloud: '#ffffff', clock: '8:10' },
    noon: { name: 'noon', sky: '#8fd6ff', hz: '#c9ecff', city: '#a8c4de', cityHi: '#bdd4e8', win: '#dff4ff', sun: '#fff3a6', grade: null, gradeIn: null, shaft: '#fffbe0', shaftO: .13, lit: 0, lamps: 0, stars: 0, cloud: '#ffffff', clock: '12:05' },
    dusk: { name: 'dusk', sky: '#f7a877', hz: '#ffd48f', city: '#a8657e', cityHi: '#bd7a86', win: '#ffe680', sun: '#ffd76a', grade: '#ffd0aa', gradeIn: '#ffe2c8', shaft: '#ffb36b', shaftO: .24, lit: .55, lamps: 1, stars: 0, cloud: '#ffd9c2', clock: '18:40' },
    night: { name: 'night', sky: '#1c2347', hz: '#2b3566', city: '#131935', cityHi: '#1a2145', win: '#ffe680', sun: '#fff3c4', grade: '#8f99d8', gradeIn: '#cfd0f4', gradeDark: '#7f8ad2', shaft: '#9db4ff', shaftO: .12, lit: 1, lamps: 1, stars: 1, cloud: '#2a3463', clock: '23:20' },
  };
  const tmOf = (o, def) => TM[o.time] || TM[def];

  // ---------- the layered scene ----------
  // order back to front; depth = parallax factor (1 = the plane the characters stand on, less = further away, more = closer than the characters)
  const ORDER = ['sky', 'far', 'floor', 'bg', 'mid', 'act', 'front', 'light', 'fg', 'glow'];
  const DEPTH = { sky: .25, far: .6, floor: 1, bg: .9, mid: 1, act: 1, front: 1, light: 1, fg: 1.4, glow: 1 };
  class Scene {
    constructor(name, angle) { this.name = name; this.angle = angle; this.L = {}; ORDER.forEach(k => this.L[k] = ''); this.depth = { ...DEPTH }; this.defs = DEFS; this.grade = null; this.bounds = [-260, -260, 1340, 2240]; this.anchor = [540, 960]; this.at = {}; this.isScene = true; }
    add(svg, id = 'act') { this.L[id] += svg || ''; return this; }          // put something in a layer (on top of what is there)
    under(svg, id = 'act') { this.L[id] = (svg || '') + this.L[id]; return this; }
    layers() { return ORDER.filter(k => this.L[k]).map(k => ({ id: k, p: this.depth[k], svg: this.L[k], blend: k === 'glow' ? 'screen' : null })); }
    gradeSvg(x = 0, y = 0, w = W, h = H) { return this.grade ? `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${this.grade}" style="mix-blend-mode:multiply"/>` : ''; }
    // flat string, camera at rest. legacy: only what sits behind the characters, no grade (the old art adds characters after it)
    flat(legacy) { const ls = this.layers().filter(l => !legacy || !['fg', 'glow', 'front', 'act'].includes(l.id)); return `<defs>${this.defs}</defs>` + ls.map(l => l.id === 'glow' ? this.gradeSvg(X0, Y0, OW, OH) + `<g style="mix-blend-mode:screen">${l.svg}</g>` : l.svg).join('') + (legacy || this.L.glow ? '' : this.gradeSvg(X0, Y0, OW, OH)); }
    toString() { return this.flat(); }
  }

  // ---------- building blocks ----------
  const wallpaper = (id, c1, c2, w = 128) => `<pattern id="${id}" width="${w}" height="${w}" patternUnits="userSpaceOnUse"><rect width="${w}" height="${w}" fill="${c1}"/><rect width="${w / 2}" height="${w}" fill="${c2}"/></pattern>`;
  const tilesPat = (id, c1, c2, c3, tw = 140, th = 110) => `<pattern id="${id}" width="${tw * 3}" height="${th * 2}" patternUnits="userSpaceOnUse"><rect width="${tw * 3}" height="${th * 2}" fill="${c3}"/>${[0, 1].map(y => [0, 1, 2, 3].map(x => `<rect x="${x * tw - (y ? tw / 2 : 0) + 3}" y="${y * th + 3}" width="${tw - 6}" height="${th - 6}" rx="8" fill="${(x + y) % 3 ? c1 : c2}"/>`).join('')).join('')}</pattern>`;
  // a wall down to the floor line, with see-through holes [x, y, w, h] (windows, open doors)
  const wall = (FL, fill, holes = []) => `<path fill-rule="evenodd" d="M${X0},${Y0} H${X1} V${FL} H${X0}Z ${holes.map(h => `M${h[0]},${h[1]} h${h[2]} v${h[3]} h${-h[2]}Z`).join(' ')}" fill="${fill}"/>`;
  const topShade = (h = 600, o = .4) => box(X0, Y0, OW, -Y0, '#0b0a1a', `opacity="${o}"`) + box(X0, 0, OW, h, 'url(#shadeT)', `opacity="${o}"`);
  const baseboard = (FL, col, h = 36) => band(FL - h, h, col) + hl(FL);
  const rowsY = (FL, d0 = 62, r = 1.17, n = 18) => { const ys = [FL]; let d = d0; for (let i = 0; i < n && ys[ys.length - 1] < Y1; i++) { ys.push(ys[ys.length - 1] + d); d *= r; } return ys; };
  const planks = (FL, c1, c2, seed = 0) => { const ys = rowsY(FL - 6); let s = band(FL - 120, Y1 - FL + 120, c1), d = ''; ys.forEach((y, i) => { if (i) d += `M${X0},${f(y)} H${X1} `; const y2 = ys[i + 1] || Y1; for (let j = 0; j < 7; j++) { const x = X0 + ((hash(i * 7 + j, seed) + j) / 7) * OW; d += `M${f(x)},${f(y)} L${f(x + (x - 540) * (y2 - y) / 1500)},${f(y2)} `; } }); return s + `<path d="${d}" stroke="${c2}" stroke-width="6" fill="none"/>`; };
  // perspective tiles: kind 'check' (two colours) or 'grid' (lines)
  const tilesFloor = (FL, c1, c2, kind = 'check', cw = 135, vp = 1000) => { const ys = rowsY(FL, 84, 1.2), vy = FL - vp, xa = (xb, y) => 540 + (xb - 540) * (y - vy) / vp; let s = band(FL - 120, Y1 - FL + 120, c1), d = '';
    const j0 = Math.floor((X0 - 540) / cw), j1 = Math.ceil((X1 - 540) / cw);
    if (kind === 'check') { for (let i = 0; i < ys.length - 1; i++) for (let j = j0; j < j1; j++) if ((i + j) & 1) { const a = 540 + j * cw, b = a + cw; d += `M${f(xa(a, ys[i]))},${f(ys[i])} L${f(xa(b, ys[i]))},${f(ys[i])} L${f(xa(b, ys[i + 1]))},${f(ys[i + 1])} L${f(xa(a, ys[i + 1]))},${f(ys[i + 1])}Z `; } return s + `<path d="${d}" fill="${c2}"/>`; }
    ys.forEach((y, i) => { if (i) d += `M${X0},${f(y)} H${X1} `; }); for (let j = j0; j <= j1; j++) d += `M${f(540 + j * cw)},${FL} L${f(xa(540 + j * cw, Y1))},${Y1} `; return s + `<path d="${d}" stroke="${c2}" stroke-width="5" fill="none"/>`; };
  const shaft = (x0, x1, y0, x2, x3, y1, col, o) => poly(`M${x0},${y0} L${x1},${y0} L${x3},${y1} L${x2},${y1}Z`, col, o);
  // motes floating inside a box (dust in a light shaft, pollen)
  const motes = (t, x, y, w, h, n = 12, col = '#fff', o = .5, seed = 0) => { let s = ''; for (let i = 0; i < n; i++) { const px = x + ((hash(i, seed) * w + sin(t * .35 + i * 1.9) * 38) % w + w) % w, py = y + (((hash(i, seed + 3) * h - t * (7 + hash(i, seed + 5) * 12)) % h) + h) % h; s += `<circle cx="${f(px)}" cy="${f(py)}" r="${f(2.5 + hash(i, seed + 7) * 3.5)}" fill="${col}" opacity="${f2(o * (.3 + .7 * abs(sin(t * .8 + i * 2.3))))}"/>`; } return s; };
  const parseClock = v => typeof v === 'number' ? v * 60 : (p => p[0] * 60 + (p[1] || 0))(String(v).split(':').map(Number));
  // analogue wall clock showing the story time v ('17:58' or hours); the second hand ticks with t
  const clock = (x, y, r, v, t, col = '#fff', rim = '#2c2a3a') => { const m = parseClock(v), sec = Math.floor(t), tk = t - sec, sa = (sec + (tk < .12 ? Math.sin(tk / .12 * PI) * .25 + tk / .12 : 1) - 1) * 6;
    return G(x, y, r / 80, 0, C(0, 0, 80, col, 9, `stroke="${rim}"`) + C(0, 0, 80, 'none', 3) + Array.from({ length: 12 }, (_, i) => L(`M${f(sin(i * PI / 6) * 66)},${f(-cos(i * PI / 6) * 66)} L${f(sin(i * PI / 6) * (i % 3 ? 58 : 52))},${f(-cos(i * PI / 6) * (i % 3 ? 58 : 52))}`, S, i % 3 ? 3 : 6)).join('') + G(0, 0, 1, (m / 60 % 12) * 30, L('M0,6 V-38', S, 10)) + G(0, 0, 1, (m % 60) * 6, L('M0,8 V-58', S, 7)) + G(0, 0, 1, sa, L('M0,14 V-62', '#e0352f', 3)) + C(0, 0, 7, '#e0352f', 0)); };
  // red LED alarm clock
  const ledClock = (x, y, s, v, t) => { const m = parseClock(v), txt = Math.floor(m / 60 % 24) + (t % 1 < .5 ? ':' : ' ') + String(Math.floor(m % 60)).padStart(2, '0'); return G(x, y, s, 0, R(-70, -64, 140, 64, 12, '#2c2a3a', 6) + T(txt, 0, -17, 40, '#ff5d5d', { sw: 0, ls: 2, extra: 'xml:space="preserve"' })); };
  const fan = (x, y, s, t, on = 1) => { const a0 = on ? t * 9 : .4; let b = ''; for (let i = 0; i < 3; i++) { const a = a0 + i * 2.094, c = cos(a), q = sin(a) * .22, nx = -q, ny = c, n = Math.hypot(nx, ny) || 1; b += P(`M${f(c * 26)},${f(q * 26)} L${f(c * 230 - nx / n * 20)},${f(q * 230 - ny / n * 20 * .5)} L${f(c * 236 + nx / n * 20)},${f(q * 236 + ny / n * 20 * .5)}Z`, '#8a6a4a', 6); } return G(x, y, s, 0, L('M0,-170 V0', S, 16) + L('M0,-170 V0', '#cfd3e6', 7) + b + E(0, 0, 44, 20, '#cfd3e6', 6) + C(0, 22, 16, '#fff3c4', 5)); };
  // sky + sun / moon / stars / clouds, painted far beyond the frame
  const skyL = (t, m, o = {}) => { const hy = o.hz || 900, sx = o.sunX == null ? 860 : o.sunX, sy = o.sunY == null ? 330 : o.sunY; let s = band(Y0, OH, m.sky) + band(hy - 300, OH, mixc(m.sky, m.hz, .5)) + band(hy - 130, OH, m.hz);
    if (m.stars) { for (let i = 0; i < 110; i++) s += `<circle cx="${f(X0 + hash(i, 1) * OW)}" cy="${f(Y0 + 200 + hash(i, 2) * (hy - Y0 - 300))}" r="${f(2 + hash(i, 3) * 3)}" fill="#fff" opacity="${f2(.35 + .5 * abs(sin(t * (1 + hash(i, 4) * 2) + i)))}"/>`; for (let i = 0; i < 7; i++) s += star4(sx - 420 + hash(i, 5) * 760, sy - 160 + hash(i, 6) * 520, .2 + sin(t * 3 + i * 2) * .07, '#fff'); }
    s += m === TM.night ? gl(sx, sy, 190, 'sgC', .35) + C(sx, sy, 46, m.sun, 0) + C(sx - 18, sy - 10, 40, m.sky, 0) : gl(sx, sy, 330, 'sgK', .55) + C(sx, sy, 84, m.sun, 0);
    const nc = o.clouds == null ? 5 : o.clouds; for (let i = 0; i < nc; i++) { const x = X0 + ((hash(i, 8) * OW + t * (9 + i * 3)) % OW), y = (o.cloudY || hy - 620) + hash(i, 9) * 330, k = .8 + hash(i, 10) * .6; s += G(x, y, k, 0, E(0, 0, 130, 44, m.cloud, 0) + E(80, -26, 90, 50, m.cloud, 0) + E(-70, -14, 70, 36, m.cloud, 0), m.stars ? .8 : .92); }
    return s; };
  // far skyline with windows that light up at dusk / night
  const cityL = (t, m, base, seed = 0, hmin = 160, hmax = 420, o = {}) => { let s = '', x = X0 - 40, i = 0; while (x < X1) { const w = 130 + hash(i, seed) * 110, h = hmin + hash(i, seed + 1) * (hmax - hmin), c = i % 2 ? m.city : m.cityHi; s += box(x, base - h, w, h + 900, c);
      if (hash(i, seed + 2) > .6) s += box(x + w * .3, base - h - 44, w * .34, 44, c) + (hash(i, seed + 6) > .5 ? `<path d="M${f(x + w * .5)},${f(base - h - 44)} v-70" stroke="${c}" stroke-width="6"/>` : '');
      for (let r = 0; r < 4; r++) for (let q = 0; q < 2; q++) { const lit = hash(i * 8 + r * 2 + q, seed + 3 + Math.floor((t + hash(i * 8 + r * 2 + q, 9) * 9) / 9) * .01) < m.lit * .6; if (base - h + 40 + r * 84 < base - 30) s += box(x + w * (.2 + q * .36), base - h + 36 + r * 84, w * .24, 46, lit ? m.win : mixc(c, m.sky, .35)); }
      x += w + (hash(i, seed + 4) > .7 ? 30 : 0); i++; }
    if (!m.stars && !o.nobirds) for (let b = 0; b < 3; b++) { const bx = X1 - ((t * (70 + b * 18) + b * 900) % OW), by = base - hmax - 140 + b * 50 + sin(t * 2.3 + b) * 24, fl = sin(t * 13 + b * 2) * 14; s += L(`M${f(bx - 22)},${f(by - fl)} L${f(bx)},${f(by)} L${f(bx + 22)},${f(by - fl)}`, S, 6); }
    return s; };
  // window: frame + glass sheen (the view lives on the sky / far layers, seen through the hole in the wall)
  const winFrame = (x, y, w, h, o = {}) => box(x, y, w, h, o.tint || '#9db4ff', `opacity="${o.tintO == null ? .1 : o.tintO}"`) + L(`M${x + w * .14},${y + h * .42} l${w * .26},${-w * .26} M${x + w * .2},${y + h * .7} l${w * .46},${-w * .46}`, 'rgba(255,255,255,.22)', 16)
    + R(x, y, w, h, o.rx == null ? 14 : o.rx, 'none', 9) + (o.plain ? '' : L(`M${x + w / 2},${y} v${h} M${x},${y + h / 2} h${w}`, S, 9)) + (o.sill ? R(x - 22, y + h - 4, w + 44, 26, 8, o.sill, 7) : '');
  const curtains = (x, y, w, h, col, t, open = 1, seed = 0) => { const cs = sin(t * 1.1 + seed) * 12, pw = lerp(w / 2 + 14, 74, clamp(open)), c2 = dk(col, .22);
    const pan = m => { const xe = m < 0 ? x - 14 : x + w + 14, xi = xe - m * pw; return P(`M${f(xe)},${y} L${f(xi)},${y} Q${f(xi - m * 22 + cs)},${f(y + h * .55)} ${f(xi + m * 12 + cs * .7)},${f(y + h + 44)} L${f(xe + cs * .25)},${f(y + h + 44)}Z`, col, 7) + L(`M${f(xe - m * pw * .34)},${y + 14} Q${f(xe - m * pw * .4 + cs * .5)},${f(y + h * .5)} ${f(xe - m * pw * .3 + cs * .6)},${f(y + h + 30)} M${f(xe - m * pw * .68)},${y + 14} Q${f(xe - m * pw * .78 + cs * .6)},${f(y + h * .5)} ${f(xe - m * pw * .64 + cs * .7)},${f(y + h + 30)}`, c2, 6); };
    return L(`M${x - 34},${y - 10} h${w + 68}`, S, 30) + L(`M${x - 34},${y - 10} h${w + 68}`, '#c98b4a', 16) + pan(-1) + pan(1); };
  const blinds = (x, y, w, h, k = .6, col = '#f4f1e8') => { let s = ''; const n = Math.round(h * k / 34); for (let i = 0; i < n; i++) s += R(x + 4, y + 6 + i * 34, w - 8, 22, 4, col, 4); return s + L(`M${x + w - 30},${y} v${h * k + 50}`, S, 4) + R(x - 8, y - 16, w + 16, 26, 6, col, 6); };
  // background people and traffic (flat, small, readable as silhouettes)
  const WCOL = ['#e0705a', '#5a8fd0', '#e0b040', '#7fb86a', '#b07fd0', '#e08fb0'], SKIN = ['#f3c7a1', '#c98d62', '#8a5a3c', '#e8b48a'];
  const walker = (x, y, s, t, i = 0, dir = 1) => { const ph = t * 5.2 + i * 1.7, sw = sin(ph) * 24, c = WCOL[i % 6], sk = SKIN[i % 4], pc = i % 2 ? '#3a4a78' : '#4a3a4a', hc = ['#3a2a22', '#d9a441', '#1b1630', '#b3562e'][i % 4];
    return G(x, y - abs(sin(ph)) * 7 * s, [s * dir, s], 0, L(`M-8,-170 L${f(-8 - sw)},0`, S, 30) + L(`M-8,-170 L${f(-8 - sw)},0`, pc, 18) + L(`M8,-170 L${f(8 + sw)},0`, S, 30) + L(`M8,-170 L${f(8 + sw)},0`, pc, 18) + R(-44, -350, 88, 200, 36, c, 6) + L(`M0,-320 L${f(sw * .9)},-200`, S, 26) + L(`M0,-320 L${f(sw * .9)},-200`, c, 14) + C(4, -400, 50, sk, 6) + P(i % 3 ? 'M-46,-410 q10,-56 56,-52 q40,4 44,44 q-50,-28 -100,8Z' : 'M-48,-400 q0,-66 56,-62 q46,4 46,60 l-10,70 q-6,-80 -40,-90 q-40,4 -52,22Z', hc, 5)); };
  const car = (x, y, s, col, t, dir = 1, lightsOn = 0) => G(x, y + sin(t * 17 + x * .01) * 1.5, [s * dir, s], 0, sh(0, 2, 250, 18, .25) + P('M-250,-40 q0,-70 60,-78 l52,-74 q12,-16 34,-16 h150 q22,0 36,16 l58,72 q84,6 92,60 v30 q0,18 -18,18 h-446 q-18,0 -18,-18Z', col, 7) + P('M-120,-122 l40,-56 q6,-8 16,-8 h56 v64Z M12,-186 h70 q10,0 16,8 l44,56 h-130Z', lightsOn ? '#ffe9a0' : '#cfeef5', 6) + L('M-250,-52 h30 M200,-52 h32', lightsOn ? '#fff3a6' : '#ffd23f', 12) + [-140, 130].map(wx => C(wx, -6, 44, '#2c2a3a', 7) + G(wx, -6, 1, t * 400 * dir, C(0, 0, 18, '#cfd3e6', 0) + L('M-18,0 h36 M0,-18 v36', '#2c2a3a', 5))).join('') + (lightsOn ? poly('M232,-66 L520,-110 L520,10 L232,-40Z', '#fff3a6', .28) : ''));
  const tree = (x, y, s, t, i = 0, col = '#4f9d5a') => { const w = sin(t * 1.2 + i * 2) * 5; return G(x, y, s, 0, sh(0, 0, 110, 14) + P('M-22,0 q8,-150 -6,-300 h56 q-14,150 -6,300Z', '#8a5e3c', 7) + G(0, -300, 1, w * .5, C(-90, -60, 104, col, 7) + C(90, -70, 110, col, 7) + C(0, -160, 130, mixc(col, '#ffffff', .12), 7) + C(0, -40, 96, col, 0) + L('M-40,-170 q20,-30 50,-20 M40,-70 q24,-20 50,-6', dk(col, .3), 6))); };
  const leaves = (t, x, y, w, h, n = 6, col = '#e8a23a', seed = 0) => { let s = ''; for (let i = 0; i < n; i++) { const k = ((t * (.07 + hash(i, seed) * .05) + hash(i, seed + 1)) % 1), px = x + hash(i, seed + 2) * w + sin(t * 1.3 + i * 2) * 60 + k * 120, py = y + k * h; s += `<path d="M0,-14 Q12,0 0,14 Q-12,0 0,-14Z" fill="${i % 2 ? col : '#c9623f'}" stroke="${S}" stroke-width="3" transform="translate(${f(px)} ${f(py)}) rotate(${f(t * 90 + i * 70)})" opacity="${f2(sin(k * PI))}"/>`; } return s; };
  const steamUp = (t, x, y, n = 3, sp = 40, col = '#fff', hgt = 150, o = .7) => { let s = ''; for (let i = 0; i < n; i++) { const k = (t * .45 + i / n) % 1, px = x + (i - (n - 1) / 2) * sp, py = y - k * hgt; s += `<path d="M${f(px)},${f(py)} q16,-16 0,-32 q-16,-16 0,-32" fill="none" stroke="${col}" stroke-width="9" stroke-linecap="round" opacity="${f2(sin(k * PI) * o)}"/>`; } return s; };
  const frameArt = (x, y, w, h, r, col, inner, fr = '#8a5e3c') => G(x, y, 1, r, R(-w / 2, -h / 2, w, h, 6, fr, 7) + box(-w / 2 + 14, -h / 2 + 14, w - 28, h - 28, col) + inner);
  const interiorGrade = (sc, m, o) => { const on = o.lights == null ? 1 : o.lights; sc.grade = m === TM.night ? (on ? m.gradeIn : m.gradeDark) : m.gradeIn; return on; };

  // =====================================================================================================
  // BEDROOM — Otis's cave: navy striped wallpaper, wood floor, purple bed, red curtains, pizza everywhere
  // =====================================================================================================
  const pizzaTower = (x, y, n, t, s = 1.1) => { let o = n > 0 ? sh(x + 4, y + 8, 180 * s / 1.1, 24) : ''; for (let i = 0; i < n; i++) o += pizzaBox(x + (hash(i, 2) - .5) * 22, y - i * 36 * s / 1.1, s, (hash(i, 4) - .5) * 9, i === n - 1 && n > 1 ? 1 : 0); return o; };
  const calendarProp = (x, y, s, n, r = 3) => G(x, y, s, r, R(-170, -150, 340, 300, 24, '#fff', 9) + R(-170, -150, 340, 84, 24, '#e0352f', 9) + T('DAYS INSIDE', 0, -92, 46, '#fff', { sw: 0 }) + T(String(n), 0, 110, 190, S, { sw: 0 }) + C(-90, -150, 12, '#cfd3e6', 5) + C(90, -150, 12, '#cfd3e6', 5));
  const invitePin = (x, y, s = 1, r = -5) => G(x, y, s, r, R(-80, -104, 160, 208, 8, '#fffdf6', 6) + R(-66, -90, 132, 180, 4, 'none', 3, 'stroke="#d4a72c"') + L('M-40,-52 h80 M-30,-28 h60', '#b3312e', 6) + C(-13, 14, 20, 'none', 6, 'stroke="#d4a72c"') + C(13, 14, 20, 'none', 6, 'stroke="#d4a72c"') + L('M-36,58 h72', S, 5) + C(0, -104, 11, '#e0352f', 4));
  const notePin = (x, y, s = 1, r = 6) => G(x, y, s, r, R(-62, -56, 124, 112, 4, '#fff3a6', 6) + L('M-36,-22 h72 M-36,2 h60', '#3d4f7c', 6) + heart(24, 30, .22, '#e0357a') + C(0, -56, 11, '#3d8bf0', 4));
  const pizzaPoster = (x, y, r = -4, s = 1) => G(x, y, s, r, R(-120, -160, 240, 320, 6, '#ffd23f', 7) + T('PIZZA', 0, -70, 64, '#e0352f', { font: 'fun', sw: 8 }) + C(0, 40, 62, '#f2a33a', 7) + C(-20, 24, 12, '#e0352f', 0) + C(22, 50, 12, '#e0352f', 0) + T('IS LIFE', 0, 140, 44, S, { font: 'fun', sw: 0 }));
  const trophy = (x, y, s = .5) => G(x, y, s, 0, P('M-50,-140 h100 q0,90 -50,100 q-50,-10 -50,-100Z', '#ffd23f', 7) + R(-14, -44, 28, 44, 4, '#ffd23f', 6) + R(-44, -8, 88, 20, 4, '#c98b4a', 6));
  const cactus = (x, y, s = .55, t = 0) => G(x, y, s, 0, R(-36, -60, 72, 60, 8, '#c9623f', 7) + G(0, -60, 1, 14 + sin(t * .7) * 1.5, E(0, -50, 34, 60, '#6aa06a', 7) + L('M-10,-80 l-12,-10 M12,-60 l14,-8 M-8,-30 l-14,-4', S, 4)));
  const bedProp = (x = 0, col = '#7e6bd6') => G(x, 0, 1, 0, sh(240, 1326, 330, 30, .25) + R(-40, 1010, 520, 300, 30, '#5b3a2a', 8) + R(-40, 1090, 560, 230, 30, col, 8) + P('M-40,1090 q200,-50 400,10 q120,30 160,-10 v60 h-560Z', mixc(col, '#ffffff', .22), 7) + E(90, 1080, 110, 46, '#fff', 7) + L('M40,1076 q40,-14 90,2', '#d9dde8', 5));
  const tvScreen = (x, y, w, h, t, on, show = 'game') => { if (!on) return R(x, y, w, h, 10, '#15131f', 6) + L(`M${x + w * .15},${y + h * .7} l${w * .2},${-h * .5}`, 'rgba(255,255,255,.12)', 12); const k = flick(t, 3, 9), cx = x + w / 2, cy = y + h / 2;
    let s = R(x, y, w, h, 10, show === 'news' ? '#7fd8ff' : mixc('#2a3f9a', '#5a2a9a', k), 6);
    if (show === 'game') s += box(x + 6, y + h * .66, w - 12, h * .34 - 6, '#4fbf6a') + C(x + w * (.2 + ((t * .22) % .6)), y + h * .58 - abs(sin(t * 7)) * h * .22, h * .09, '#ffd23f', 4) + [0, 1, 2].map(i => box(x + w * (.18 + i * .27) - ((t * 60) % 30) * .3, y + h * (.3 + (i % 2) * .12), w * .12, h * .07, '#ff8fc7')).join('') + T('LVL ' + (1 + Math.floor(t / 4) % 9), x + w - 16, y + 34, 26, '#fff', { anchor: 'end', sw: 0 });
    else s += T('MEOW NEWS', cx, cy + 14, w * .13, '#fff', { font: 'fun', sw: 8 }) + box(x + 6, y + h - 40, w - 12, 34, '#e0352f') + L(`M${x + 12},${f(y + 20 + (t * 90) % (h - 60))} h${w - 24}`, 'rgba(255,255,255,.5)', 8);
    return s; };

  function bedroom(t, o = {}) {
    const a = o.angle || 'bed', m = tmOf(o, 'night'), night = m === TM.night, sc = new Scene('bedroom', a), id = 'bd' + a + m.name, mess = o.mess == null ? 2 : +o.mess, FL = 1246;
    const on = interiorGrade(sc, m, o), nPizza = o.pizza == null ? [0, 2, 3, 5][Math.min(3, Math.round(mess))] : o.pizza, curt = o.curtains == null ? 1 : o.curtains, ck = o.clock || m.clock;
    const fgOn = o.fg == null ? 1 : o.fg, lit = on && m.lamps;
    sc.defs += night ? wallpaper(id, '#3d4f7c', '#384873') : wallpaper(id, '#4a5d90', '#44568a');
    sc.L.floor = planks(FL, '#8a5e3c', '#74492c');
    let bg = '', mid = '', light = '', glw = '', fg = '';
    const stuck = (x, y, s = 1) => (o.calendar != null ? calendarProp(x, y, .5 * s, o.calendar) : '') + (o.invite ? invitePin(x - 150 * s, y + 210 * s, .8 * s) : '') + (o.note ? notePin(x - 40 * s, y + 235 * s, .8 * s) : '');
    const messFloor = (pts) => { let s = ''; if (mess >= 1) s += can(pts[0][0], pts[0][1], 1, 80) + sock(pts[1][0], pts[1][1], .8, 40, '#ffd23f'); if (mess >= 2) s += sock(pts[2][0], pts[2][1], .9, -70) + can(pts[3][0], pts[3][1], 1, -10, '#7fd8ff') + can(pts[4][0], pts[4][1], 1, 6, '#9be564') + box(0, 0, 0, 0, 'none'); if (mess >= 3) s += pizzaBox(pts[5][0], pts[5][1], .9, 12) + sock(pts[5][0] + 150, pts[5][1] + 60, .8, 200, '#ff8fc7') + P(`M${pts[6][0] - 120},${pts[6][1]} q20,-90 110,-80 q100,-30 130,80Z`, '#5a7fb0', 7) + L(`M${pts[6][0] - 60},${pts[6][1] - 40} q40,-20 70,10`, '#49699a', 6); return s; };
    if (a === 'bed') {                                    // the classic view: bed left, window right
      const WN = [640, 300, 330, 380];
      sc.L.sky = skyL(t, m, { hz: 720, sunX: 880, sunY: night ? 400 : 430, clouds: 4, cloudY: 330 });
      sc.L.far = cityL(t, m, 700, 3, 60, 220);
      bg = wall(FL, `url(#${id})`, [WN]) + topShade(600, .45) + baseboard(FL, '#2c3558') + winFrame(...WN) + curtains(WN[0], WN[1], WN[2], WN[3], '#b3312e', t, curt)
        + pizzaPoster(190, 470) + R(360, 760, 240, 26, 6, '#c98b4a', 7) + trophy(410, 760) + ledClock(482, 760, .62, ck, t) + cactus(556, 760, .55, t) + stuck(430, 480) + (o.clockWall ? clock(120, 800, 60, ck, t) : '');
      sc.L.floor += E(600, 1640, 380, 110, '#5a6fb0', 8) + E(600, 1640, 300, 80, '#6a80c4', 0);
      mid = bedProp() + (o.remote === 'bed' ? remote(330, 1150, .6, 70) : '') + (o.remote === 'floor' ? remote(430, 1520, .7, 110) : '') + pizzaTower(880, 1330, nPizza, t)
        + messFloor([[130, 1420], [250, 1700], [800, 1560], [960, 1560], [1010, 1700], [150, 1600], [980, 1420]])
        + (mess >= 2 ? stink(t, 880, 1330 - nPizza * 36 - 40, 2, '#a6e05a', 80) + flies(t, 860, 1330 - nPizza * 36 - 110, mess >= 3 ? 3 : 2, 120, 60, 1.1) : '') + (mess >= 3 ? stink(t + .4, 150, 1560, 2, '#a6e05a', 60) : '');
      mid = shaft(640, 970, 690, 420, 1060, 1300, m.shaft, m.shaftO * (.3 + .7 * curt)) + mid; light = motes(t, 470, 700, 560, 600, 10, '#fff', .45);
      if (lit) glw += gl(190, 620, 420, 'sgW', .16);
      if (fgOn) fg = G(1130, 2000, 1, -4, R(-150, -640, 300, 470, 70, dk('#3a3550', .35), 9) + R(-190, -260, 380, 90, 30, dk('#3a3550', .2), 9)) + G(-70, 2040, 1, 0, P('M-200,0 q20,-260 190,-250 q150,-60 230,90 q30,80 20,160Z', dk('#5a7fb0', .45), 9));
      sc.at = { stand: [540, 1640], left: [330, 1640], right: [760, 1640], bedSit: [250, 1420], window: [805, 490], tower: [880, 1330 - nPizza * 36], cat: [800, 1720] };
    } else if (a === 'desk') {                            // the other wall: window left, battle station right
      const WN = [90, 300, 360, 400], tvOn = o.tv == null ? 1 : o.tv;
      sc.L.sky = skyL(t, m, { hz: 740, sunX: 300, sunY: 420, clouds: 4, cloudY: 340 });
      sc.L.far = cityL(t, m, 720, 5, 60, 220);
      bg = wall(FL, `url(#${id})`, [WN]) + topShade(600, .45) + baseboard(FL, '#2c3558') + winFrame(...WN) + curtains(WN[0], WN[1], WN[2], WN[3], '#b3312e', t, curt, 2)
        + frameArt(690, 400, 170, 220, -3, '#2c2a3a', T('LOUD', 0, -20, 44, '#ff5d9e', { font: 'comic', sw: 0 }) + T('NOISES', 0, 26, 36, '#7fd8ff', { font: 'comic', sw: 0 }) + T('TOUR', 0, 66, 26, '#fff', { font: 'comic', sw: 0 }), '#2c2a3a')
        + R(800, 620, 250, 24, 6, '#c98b4a', 7) + G(850, 620, .8, 0, R(-26, -70, 52, 70, 10, '#ff8fc7', 6) + C(0, -92, 28, '#ffd23f', 6)) + G(930, 620, .8, 0, R(-30, -56, 60, 56, 8, '#7fd8ff', 6) + R(-18, -96, 36, 44, 8, '#9be564', 6)) + ledClock(1006, 620, .6, ck, t)
        + stuck(540, 400, .7) + (o.clockWall ? clock(880, 380, 56, ck, t) : '');
      sc.L.floor += E(520, 1660, 400, 110, '#5a6fb0', 8) + E(520, 1660, 320, 80, '#6a80c4', 0);
      mid = sh(800, 1310, 330, 26) + R(560, 1040, 520, 44, 10, '#8a6a4a', 8) + R(590, 1084, 36, 220, 6, '#74573a', 7) + R(1010, 1084, 36, 220, 6, '#74573a', 7) + R(820, 1084, 200, 150, 8, '#7d5f40', 7) + C(920, 1160, 10, '#ffd23f', 4)
        + R(660, 760, 360, 250, 18, '#2c2a3a', 8) + tvScreen(680, 778, 320, 200, t, tvOn, o.show || 'game') + R(810, 1010, 60, 32, 4, '#2c2a3a', 6)
        + G(620, 1040, .8, 0, R(-70, -40, 140, 40, 10, '#f4f1e8', 6) + C(-36, -20, 8, '#35c46a', 0)) + can(1046, 1040, .8, 0, '#9be564') + can(1000, 1040, .8, 0, '#ff5d5d')
        + G(210, 1330, 1, 0, sh(0, 6, 200, 26) + P('M-190,0 q-30,-150 70,-200 q150,-60 250,40 q70,90 20,160Z', '#e0705a', 8) + L('M-90,-150 q80,-30 170,20', dk('#e0705a', .25), 7))
        + pizzaTower(430, 1320, nPizza, t, .95) + (o.remote === 'floor' ? remote(330, 1560, .7, 110) : '')
        + messFloor([[150, 1560], [330, 1720], [860, 1600], [990, 1500], [1030, 1700], [200, 1680], [960, 1380]]) + (mess >= 2 ? flies(t, 430, 1320 - nPizza * 34 - 100, 2, 110, 60, 1.1) + stink(t, 430, 1320 - nPizza * 34 - 30, 2, '#a6e05a', 70) : '');
      if (o.chair !== 0) sc.L.front = G(o.chairX || 780, 1700, 1, 0, sh(0, 6, 170, 22) + L('M0,-40 V-190', S, 30) + L('M0,-40 V-190', '#cfd3e6', 16) + L('M-130,0 L0,-50 L130,0 M0,-50 V6', S, 24) + [-130, 0, 130].map(x => C(x, 6, 18, '#2c2a3a', 6)).join('') + R(-150, -720, 300, 520, 70, '#2c2a3a', 9) + P('M-96,-690 q96,-40 192,0 l-16,420 h-160Z', '#b3312e', 7) + R(-190, -420, 60, 150, 20, '#2c2a3a', 7) + R(130, -420, 60, 150, 20, '#2c2a3a', 7));
      mid = shaft(90, 450, 710, 60, 700, 1300, m.shaft, m.shaftO * (.3 + .7 * curt)) + mid; light = motes(t, 100, 720, 520, 560, 10, '#fff', .45);
      if (tvOn) glw += gl(840, 880, 360 + flick(t, 3, 9) * 30, 'sgT', night ? .34 + flick(t, 4, 9) * .12 : .12);
      if (lit) glw += gl(200, 1000, 380, 'sgW', .14);
      if (fgOn) fg = G(-150, 2060, 1, 0, P('M-200,40 v-330 q200,-70 520,10 q60,20 60,90 v230Z', dk('#7e6bd6', .4), 9) + E(40, -300, 130, 50, dk('#ffffff', .45), 8));
      sc.at = { stand: [430, 1640], left: [300, 1640], right: [700, 1640], chair: [o.chairX || 780, 1620], tv: [840, 880], beanbag: [210, 1250], window: [270, 500] };
    } else {                                              // 'door': looking at the way out
      const op = clamp(o.door || 0), D = [640, 330, 290, 916], dw = D[2] * (1 - op * .8);
      sc.L.far = band(Y0, OH, '#e6c79a') + band(1180, OH, '#b08a5e') + hl(1180, S, 6) + frameArt(820, 640, 130, 170, 3, '#bfe6de', C(0, 10, 30, '#ffd23f', 5)) + gl(780, 420, 380, 'sgW', .6);
      bg = wall(FL, `url(#${id})`, op > 0 ? [D] : []) + topShade(600, .45) + baseboard(FL, '#2c3558') + R(D[0] - 22, D[1] - 22, D[2] + 44, D[3] + 30, 8, 'none', 0) + L(`M${D[0] - 12},${FL} V${D[1] - 12} H${D[0] + D[2] + 12} V${FL}`, S, 34) + L(`M${D[0] - 12},${FL} V${D[1] - 12} H${D[0] + D[2] + 12} V${FL}`, '#5b3a2a', 20)
        + G(D[0], 0, 1, 0, R(0, D[1], dw, D[3], 4, '#8a5a36', 8) + R(dw * .12, D[1] + 60, dw * .76, 330, 8, '#9a6a44', 6) + R(dw * .12, D[1] + 470, dw * .76, 380, 8, '#9a6a44', 6) + C(dw * .86, D[1] + 480, 20, '#ffd23f', 6) + G(dw * .5, D[1] + 200, [1 - op * .8, 1], 4, R(-90, -44, 180, 88, 8, '#ffd23f', 6) + T('KEEP OUT', 0, 14, 36, S, { sw: 0 })))
        + R(410, 420, 200, 300, 8, '#c98b4a', 8) + box(424, 434, 172, 272, '#d9a86a') + (o.calendar != null ? calendarProp(510, 520, .42, o.calendar, -2) : G(510, 520, 1, 4, R(-50, -60, 100, 120, 4, '#fff', 5) + L('M-30,-30 h60 M-30,-6 h60 M-30,18 h40', '#aaa', 5))) + (o.invite ? invitePin(465, 640, .42, -6) : '') + (o.note ? notePin(552, 650, .5, 7) : '')
        + R(968, 740, 44, 70, 8, '#f4f1e8', 6) + R(982, 756, 16, 30, 4, on && m.lamps ? '#ffd23f' : '#cfd3e6', 4) + L('M960,470 h80', S, 12) + P(`M972,474 q${f(-26 + sin(t * 1.1) * 4)},150 -14,300 h84 q14,-150 -6,-300Z`, '#6a9a48', 7) + (o.clockWall ? clock(510, 330, 50, ck, t) : '');
      sc.L.floor += E(560, 1660, 380, 110, '#5a6fb0', 8) + E(560, 1660, 300, 80, '#6a80c4', 0);
      mid = sh(220, 1300, 220, 22) + R(40, 430, 350, 866, 12, '#74573a', 8) + R(58, 450, 154, 826, 6, '#8a6a4a', 6) + P(`M218,450 h${f(154 - (mess > 0 ? 34 : 0))} v826 h${f(-(154 - (mess > 0 ? 34 : 0)))}Z`, '#8a6a4a', 6) + C(196, 880, 10, '#ffd23f', 4) + C(236, 880, 10, '#ffd23f', 4)
        + (mess > 0 ? P('M338,880 q30,60 10,200 q-6,40 -40,30 q10,-130 -6,-230Z', '#7fae5a', 6) : '') + R(70, 340, 150, 90, 6, '#d9b98a', 7) + R(230, 372, 130, 58, 6, '#c9a46a', 7) + L('M145,340 v90', '#b89360', 5)
        + pizzaTower(1010, 1330, nPizza, t, .9) + messFloor([[450, 1380], [240, 1720], [860, 1580], [330, 1560], [1000, 1720], [300, 1700], [470, 1500]]) + (mess >= 2 ? flies(t, 1000, 1330 - nPizza * 33 - 100, 2, 100, 60, 1.1) : '');
      if (op > 0) sc.L.floor += shaft(D[0], D[0] + D[2], FL, D[0] - 260, D[0] + D[2] + 190, 1920, '#ffe9a0', .3 * op); if (op > 0) light = motes(t, 520, 900, 520, 500, 8, '#fff', .4 * op);
      if (op > 0) glw += gl(D[0] + D[2] / 2, 800, 520, 'sgW', .3 * op);
      if (fgOn) fg = G(-150, 2060, 1, 0, P('M-200,40 v-330 q200,-70 520,10 q60,20 60,90 v230Z', dk('#7e6bd6', .4), 9));
      sc.at = { stand: [500, 1640], left: [330, 1640], right: [780, 1640], door: [D[0] + D[2] / 2, 1560], board: [510, 570], wardrobe: [215, 1300] };
    }
    sc.L.bg = bg; sc.L.mid = mid; sc.L.light = light; sc.L.glow = glw; sc.L.fg = fg;
    return sc;
  }

  // =====================================================================================================
  // DOORWAY — the apartment's front door. 'in' = from the hall inside, 'out' = from the building corridor
  // =====================================================================================================
  const doorLeaf = (x, y, w, h, open, col = '#8a5a36', pan = '#9a6a44', extra = () => '') => { const dw = w * (1 - clamp(open) * .82); return G(x, 0, 1, 0, R(0, y, dw, h, 4, col, 8) + R(dw * .1, y + 70, dw * .8, h * .39, 8, pan, 6) + R(dw * .1, y + h * .53, dw * .8, h * .39, 8, pan, 6) + C(dw * .9, y + h * .51, 24, '#ffd23f', 7) + extra(dw)); };
  function doorway(t, o = {}) {
    const a = o.angle || 'in', inside = a === 'in', m = tmOf(o, inside ? 'noon' : 'night'), sc = new Scene('doorway', a), id = 'dw' + a, FL = 1246, op = clamp(o.open || 0), D = [270, 270, 540, 980];
    const fgOn = o.fg == null ? 1 : o.fg, mail = o.mail || 0; let bg, mid = '', glw = '', fg = '', light = '';
    if (inside) {
      interiorGrade(sc, tmOf(o, 'night'), { lights: o.lights }); if (!o.time) sc.grade = TM.night.gradeIn;
      sc.defs += wallpaper(id, '#46597f', '#40527a');
      sc.L.sky = skyL(t, m, { hz: 1100, sunX: 660, sunY: 470, clouds: 4, cloudY: 520 });
      sc.L.far = cityL(t, m, 1120, 7, 120, 360) + band(1120, OH, m === TM.night ? '#2a3050' : '#c9c4b4') + hl(1120, S, 6) + L(`M${X0},1010 H${X1}`, S, 16) + L(`M${X0},1010 H${X1}`, '#8a92a8', 8) + Array.from({ length: 24 }, (_, i) => L(`M${X0 + i * 120},1010 V1120`, '#8a92a8', 6)).join('');
      sc.L.floor = planks(FL, '#8a5e3c', '#74492c') + (op > 0 ? shaft(270, 810, FL, 60, 1020, 1920, '#fff6c9', .4 * op) : '') + E(540, 1300, 280, 44, '#b3312e', 8) + T('GO AWAY', 540, 1316, 44, '#fff', { sw: 0 });
      bg = wall(FL, `url(#${id})`, op > 0 ? [D] : []) + topShade(600, .45) + baseboard(FL, '#2c3558') + L('M260,1250 V260 H820 V1250', S, 38) + L('M260,1250 V260 H820 V1250', '#5b3a2a', 22)
        + doorLeaf(D[0], D[1], D[2], D[3], op, '#8a5a36', '#9a6a44', dw => R(dw * .3, 742, dw * .4, 28, 6, '#2c2a3a', 5) + C(dw * .5, 560, 12, '#2c2a3a', 4) + L(`M${f(dw * .84)},700 q${f(dw * .1)},20 ${f(dw * .12)},-6`, '#cfd3e6', 6))
        + R(880, 520, 160, 22, 6, '#c98b4a', 7) + L('M910,542 v40 M960,542 v40 M1010,542 v40', S, 8) + P(`M930,580 q${f(-50 + sin(t * .9) * 4)},160 -30,330 h110 q20,-170 -30,-330Z`, '#6a9a48', 7)
        + R(872, 800, 44, 70, 8, '#f4f1e8', 6) + R(886, 816, 16, 30, 4, '#cfd3e6', 4) + G(120, 560, 1, 0, R(-60, -14, 120, 28, 8, '#c98b4a', 6) + L('M-30,14 v30 M10,14 v30', S, 6) + C(-30, 56, 12, '#ffd23f', 5) + R(2, 44, 16, 30, 4, '#cfd3e6', 4)) + (o.clock ? clock(120, 380, 56, o.clock, t) : '');
      mid = G(110, 1300, 1, 0, sh(0, 4, 120, 16) + R(-80, -360, 160, 360, 10, '#c98b4a', 8) + L('M-80,-240 h160 M-80,-120 h160', S, 6) + E(-20, -250, 46, 16, '#fff', 6) + E(20, -130, 46, 16, '#ffd23f', 6))
        + G(960, 1300, 1, 0, sh(0, 4, 70, 12) + P('M-46,0 l-10,-170 h112 l-10,170Z', '#5a6fb0', 7) + L('M-10,-170 l-20,-190 M14,-170 l30,-150', S, 12) + P('M-44,-350 q14,-30 30,0Z', '#e0352f', 6))
        + Array.from({ length: Math.min(8, mail) }, (_, i) => G(420 + hash(i, 3) * 260, 1290 + hash(i, 5) * 30, .32, hash(i, 7) * 60 - 30, R(-170, -110, 340, 220, 12, i % 3 ? '#fff8e8' : '#ffd23f', 9) + L('M-170,-110 L0,20 L170,-110', S, 7))).join('');
      if (op > 0) { light = motes(t, 300, 500, 500, 800, 10, '#fff', .5 * op); glw = gl(540, 700, 620, 'sgK', .28 * op); }
      if (fgOn) fg = box(X0, Y0, 20 - X0, OH, dk('#46597f', .55)) + `<path d="M20,${Y0} V${Y1}" stroke="${S}" stroke-width="10"/>`;
      sc.at = { stand: [330, 1640], left: [330, 1640], right: [760, 1640], door: [540, 1250], mat: [540, 1300], cat: [730, 1740], outside: [540, 1200] };
    } else {
      const mN = TM.night; sc.grade = o.time ? m.gradeIn : '#e9e2cf';
      const fl = flick(t, 5, 14) > .12 ? 1 : .35;                                  // the corridor tube light never quite works
      sc.defs += wallpaper(id, '#d9c9a3', '#d3c298', 200) + `<pattern id="${id}c" width="160" height="110" patternUnits="userSpaceOnUse"><rect width="160" height="110" fill="#8a4a4a"/><path d="M0,55 L80,0 L160,55 L80,110Z" fill="#7d4141"/></pattern>`;
      sc.L.far = band(Y0, OH, '#2c3558') + Array.from({ length: 12 }, (_, i) => box(X0 + i * 256, Y0, 128, OH, '#283052')).join('') + pizzaPoster(430, 620, -4, .8) + (o.tvGlow === 0 ? '' : gl(700, 900, 300 + flick(t, 3, 9) * 30, 'sgT', .5)) + band(1200, OH, '#5d4030');
      sc.L.floor = band(FL - 120, OH, `url(#${id}c)`) + shaft(270, 810, FL, 150, 930, 1920, '#000', .08) + G(540, 1330, 1, 0, R(-250, -34, 500, 110, 14, '#b3312e', 8) + T('GO AWAY', 0, 40, 60, '#fff', { sw: 0 }));
      bg = wall(FL, `url(#${id})`, op > 0 ? [D] : []) + `<path fill-rule="evenodd" d="M${X0},892 H${X1} V${FL} H${X0}Z ${op > 0 ? `M${D[0]},892 h${D[2]} v${FL - 892} h${-D[2]}Z` : ''}" fill="#7a9a8a"/>` + L(`M${X0},892 H250 M830,892 H${X1}`, S, 22) + L(`M${X0},892 H250 M830,892 H${X1}`, '#5f7d6f', 10) + topShade(500, .3) + baseboard(FL, '#4a5f55')
        + L('M260,1250 V260 H820 V1250', S, 38) + L('M260,1250 V260 H820 V1250', '#5b3a2a', 22);
      bg += doorLeaf(D[0], D[1], D[2], D[3], op, '#8a5a36', '#9a6a44', dw => G(dw * .5, 440, [dw / 540, 1], 0, R(-70, -44, 140, 88, 10, '#ffd23f', 6) + T('4B', 0, 22, 62, S, { sw: 0 })) + C(dw * .5, 560, 12, '#2c2a3a', 4) + Array.from({ length: Math.min(5, mail) }, (_, i) => G(dw * (.3 + i * .1), 720 + (i % 2) * 40, [dw / 540, 1], i * 13 - 20, R(-50, -70, 100, 140, 4, ['#ffd23f', '#ff8fc7', '#9be564', '#7fd8ff', '#fff'][i], 5) + C(0, -20, 26, '#f2a33a', 4))).join(''))
        + G(-60, 0, 1, 0, L('M0,1250 V300 H200 V1250', S, 34) + L('M0,1250 V300 H200 V1250', '#5b3a2a', 18) + R(10, 310, 180, 936, 4, '#6a8a5a', 7) + C(60, 560, 40, 'none', 16, 'stroke="#4f9d5a"') + P('M50,596 l-14,40 l24,-16 l24,16 l-14,-40Z', '#e0352f', 5))
        + R(880, 330, 150, 76, 10, '#2c2a3a', 7) + T('EXIT', 955, 386, 50, '#9be564', { font: 'cap', sw: 0, extra: `opacity="${fl}"` }) + G(950, 1010, 1, 0, R(-34, -190, 68, 190, 26, '#e0352f', 7) + R(-16, -226, 32, 40, 6, '#2c2a3a', 6) + L('M16,-200 q50,10 40,80', S, 8))
        + G(540, 150, 1, 0, R(-190, -22, 380, 44, 14, mixc('#8a92a8', '#fff3c4', fl), 7));
      mid = Array.from({ length: o.boxes || 0 }, (_, i) => G(900 + (i % 2) * 30, 1300 - i * 96, 1, hash(i, 2) * 6 - 3, R(-90, -96, 180, 96, 6, '#d9b98a', 7) + L('M-90,-60 h180', '#b89360', 5) + R(-24, -96, 48, 40, 2, '#c9a46a', 4))).join('') + ((o.boxes || 0) ? sh(910, 1304, 130, 16) : '');
      glw = gl(540, 220, 560, 'sgK', .22 * fl);
      if (fgOn) fg = G(1210, 2050, 1.5, 0, plant(0, 0, 1, t)) ;
      sc.at = { stand: [540, 1640], left: [330, 1640], right: [780, 1640], door: [540, 1250], mat: [540, 1340], neighbour: [40, 1250] };
    }
    sc.L.bg = bg; sc.L.mid = mid; sc.L.glow = glw; sc.L.fg = fg; sc.L.light = light;
    return sc;
  }

  // =====================================================================================================
  // BATHROOM — mint tiles, a mirror that has seen things. 'mirror' frontal, 'ots' mirror off-centre, 'side' the tub
  // =====================================================================================================
  const mirrorProp = (inner, crack = 0, x = 190, y = 330, w = 700, h = 900, fog = 0) => { const cx = x + w / 2, cy = y + h * .48, id = 'mir' + Math.round(x) + '_' + Math.round(w);
    let s = R(x, y, w, h, 60, '#c98b4a', 10) + `<clipPath id="${id}"><rect x="${x + 35}" y="${y + 35}" width="${w - 70}" height="${h - 70}" rx="36"/></clipPath>` + R(x + 35, y + 35, w - 70, h - 70, 36, '#cfeef5', 7) + `<g clip-path="url(#${id})">${inner || ''}<path d="M${x + 70},${y + 230} l160,-160 M${x + 110},${y + 370} l260,-260" stroke="rgba(255,255,255,.7)" stroke-width="22" stroke-linecap="round"/>` + (fog > 0 ? box(x, y, w, h, '#fff', `opacity="${f2(fog * .55)}"`) : '');
    if (crack > 0) { const k = eo(crack), c = [[-250, -330], [290, -250], [200, 400], [-280, 300], [40, -400]].map(p => [p[0] * w / 700, p[1] * h / 900]), d = c.map(p => `M${cx},${cy} L${f(cx + p[0] * k)},${f(cy + p[1] * k)}`).join(' '); s += L(d + ` M${f(cx - 120 * k)},${f(cy - 160 * k)} L${f(cx - 240 * k)},${f(cy - 80 * k)} M${f(cx + 140 * k)},${f(cy - 120 * k)} L${f(cx + 180 * k)},${f(cy - 300 * k)} M${f(cx + 100 * k)},${f(cy + 200 * k)} L${f(cx + 280 * k)},${f(cy + 220 * k)}`, S, 9) + L(d, '#fff', 4); }
    return s + '</g>'; };
  const drip = (t, x, y, fall = 120, period = 2.3) => { const k = (t / period) % 1, q = clamp((k - .55) / .3); return (k < .55 ? P(`M${x},${f(y - 4 + k * 14)} q-9,14 0,22 q9,-8 0,-22Z`, '#7fd8ff', 3, `transform="translate(0 0) scale(1)"`) : q < 1 ? P(`M${x},${f(y + q * q * fall)} q-9,14 0,22 q9,-8 0,-22Z`, '#7fd8ff', 3) : '') + (k > .85 ? `<ellipse cx="${x}" cy="${y + fall + 20}" rx="${f((k - .85) * 260)}" ry="${f((k - .85) * 60)}" fill="none" stroke="#7fd8ff" stroke-width="4" opacity="${f2(1 - (k - .85) / .15)}"/>` : ''); };
  const sinkProp = (t, o = {}) => { const dx = o.dx || 0, run = o.tap || 0; return G(dx, 0, 1, 0, R(90, 1260, 900, 70, 20, '#fff', 8) + R(140, 1330, 800, 1400, 20, '#e9eef5', 8) + L('M540,1330 v1400', '#cfd3e6', 6) + C(480, 1540, 14, S, 0) + C(600, 1540, 14, S, 0)
    + G(250, 1260, 1, 0, R(-34, -90, 68, 90, 10, '#7fd8ff', 7) + L('M-6,-90 L-20,-190', S, 12) + L('M-6,-90 L-20,-190', '#ff8fc7', 6) + L('M-34,-90 q40,-60 100,-30', '#ccc', 4)) + (o.paste === 0 ? '' : G(400, 1262, 1, -8, R(-60, -22, 110, 30, 10, '#fff', 5) + R(40, -18, 18, 22, 3, '#e0352f', 4) + L('M-40,-8 h50', '#7fd8ff', 6)))
    + G(800, 1260, 1, 0, L('M0,0 V-90 q0,-40 -70,-40', S, 26) + L('M0,0 V-90 q0,-40 -70,-40', '#cfd3e6', 14) + (run ? L('M-70,-118 V0', '#7fd8ff', 14) + L(`M-74,${f(-110 + (t * 300) % 60)} v30`, '#dff4ff', 5) : o.drip === 0 ? '' : drip(t, -70, -118, 90)))); };
  function bathroom(t, o = {}) {
    const a = o.angle || 'mirror', m = tmOf(o, 'noon'), sc = new Scene('bathroom', a), id = 'bt' + a, steam = o.steam || 0, fgOn = o.fg == null ? 1 : o.fg, on = o.lights == null ? 1 : o.lights;
    if (o.time) interiorGrade(sc, m, o); else if (!on) sc.grade = TM.night.gradeDark;
    sc.defs += tilesPat(id, '#d3f1ea', '#c6ebe3', '#bfe6de'); let bg, mid = '', front = '', glw = '', fg = '', light = '';
    const towel = (x, y, col = '#ff8fc7') => G(x, y, 1, 0, L('M-60,-120 h120', S, 14) + P(`M-50,-120 q${f(sin(t * 1.3) * 6)},160 0,330 h100 q0,-170 0,-330Z`, col, 7) + L('M-50,100 h100', '#fff', 10));
    const fogW = (x, y, w, h, n = 5) => { let s = ''; for (let i = 0; i < n; i++) { const k = (t * .12 + i / n) % 1; s += `<ellipse cx="${f(x + hash(i, 2) * w + sin(t * .5 + i) * 40)}" cy="${f(y + h - k * h)}" rx="${f(150 + hash(i, 4) * 120)}" ry="${f(60 + hash(i, 5) * 40)}" fill="#fff" opacity="${f2(sin(k * PI) * .15 * steam)}"/>`; } return s; };
    if (a !== 'side') {
      const FL = 1500, dx = a === 'ots' ? 150 : 0, MR = [190 + dx, 330, 700, 900];
      sc.L.floor = band(FL - 100, OH, '#7fb8ad');
      bg = wall(FL, `url(#${id})`) + topShade(500, .25) + hl(FL) + G(540 + dx, 250, 1, 0, R(-120, -40, 240, 50, 20, on ? '#fff3c4' : '#b9bdb0', 7)) + towel(960 + dx + (a === 'ots' ? 130 : 0), 700, o.towel || '#ff8fc7')
        + G(95 + dx - (a === 'ots' ? 190 : 0), 900, 1, 0, R(-80, 0, 160, 22, 6, '#fff', 7) + G(-20, 0, .8, 0, P('M-50,0 q-10,-50 30,-56 q0,-40 40,-36 q34,6 26,40 l26,6 l-26,8 q20,40 -20,38Z', '#ffd23f', 6) + C(34, -66, 5, S, 0) + P('M54,-58 l26,6 l-26,8Z', '#ff9f1c', 4)) + R(30, -70, 40, 70, 8, '#b07fd0', 6));
      if (a === 'ots') bg += R(-130, 380, 250, 330, 12, '#e9f7ff', 9) + L('M-5,380 v330 M-130,545 h250', S, 8) + box(-126, 384, 242, 322, m.hz, 'opacity=".35"');
      mid = o.mirror === false ? '' : mirrorProp(o.mirror, o.crack || 0, MR[0], MR[1], MR[2], MR[3], steam);
      if (o.sink !== 0) front = sinkProp(t, { dx, tap: o.tap, drip: o.drip }) + (o.tap ? steamUp(t, 730 + dx, 1250, 3, 50, '#fff', 200, .5) : '');
      light = steam ? fogW(0, 500, 1080, 1100, 6) : ''; if (on) glw = gl(540 + dx, 260, 470, 'sgK', .3);
      if (fgOn && a === 'ots') fg = '';
      sc.at = { stand: [540 + dx, 1700], mirror: [MR[0] + MR[2] / 2, MR[1] + MR[3] / 2], tap: [730 + dx, 1140], cup: [250 + dx, 1170], towel: [960 + dx, 800], reflect: [540 + dx, 1700] };
      sc.mirrorRect = MR;
    } else {
      const FL = 1340, WN = [640, 330, 300, 260], cs = sin(t * 1.2) * 10;
      sc.L.sky = band(Y0, OH, mixc(m.sky, '#ffffff', .45)); sc.L.far = gl(790, 460, 260, 'sgK', m.stars ? .15 : .6);
      sc.L.floor = tilesFloor(FL, '#8fc7bc', '#7fb8ad', 'grid', 150) + G(430, 1560, 1, 0, E(0, 0, 210, 60, '#ff8fc7', 8) + E(0, 0, 150, 36, '#ffb3d9', 0));
      bg = wall(FL, `url(#${id})`, [WN]) + topShade(500, .25) + hl(FL) + box(WN[0], WN[1], WN[2], WN[3], '#fff', 'opacity=".55"') + R(WN[0], WN[1], WN[2], WN[3], 12, 'none', 9) + L(`M${WN[0] + 150},${WN[1]} v${WN[3]}`, S, 8)
        + L('M470,250 H1100', S, 18) + L('M470,250 H1100', '#cfd3e6', 9) + G(540, 250, 1, 0, L('M0,0 v60 q0,30 40,34', S, 14) + L('M0,0 v60 q0,30 40,34', '#cfd3e6', 7) + E(66, 100, 40, 16, '#cfd3e6', 6, 'transform="rotate(20 66 100)"') + (o.shower ? Array.from({ length: 7 }, (_, i) => L(`M${52 + i * 10},${f(120 + (t * 700 + i * 70) % 260)} l${8 + i * 3},60`, '#7fd8ff', 5)).join('') : drip(t, 70, 120, 700, 3.1)))
        + G(150, 620, 1, 0, R(-110, -190, 220, 380, 16, '#fff', 8) + R(-92, -172, 184, 344, 8, '#cfeef5', 6) + L('M-60,-60 l80,-80 M-50,40 l120,-120', 'rgba(255,255,255,.8)', 14)) + towel(380, 760, o.towel || '#ff8fc7') + (o.clock ? clock(380, 420, 50, o.clock, t) : '');
      mid = sh(820, 1344, 330, 22) + R(520, 1080, 620, 270, 50, '#fff', 8) + R(490, 1050, 680, 60, 30, '#f4f6fb', 8) + L('M560,1160 h200', '#e3e8f0', 10) + G(620, 1052, .75, 0, P('M-50,0 q-10,-50 30,-56 q0,-40 40,-36 q34,6 26,40 l26,6 l-26,8 q20,40 -20,38Z', '#ffd23f', 6) + C(34, -66, 5, S, 0))
        + P(`M800,258 h300 v${f(790)} q-50,${f(30 + cs)} -100,0 q-50,${f(-30 - cs)} -100,0 q-50,${f(30 + cs)} -100,0Z`, '#7fd8ff', 7) + L(`M860,270 v${f(770)} M960,270 v${f(790)} M1040,270 v770`, '#63bfe6', 7) + Array.from({ length: 7 }, (_, i) => C(820 + i * 44, 258, 9, '#cfd3e6', 4)).join('')
        + G(330, 1340, 1, 0, sh(0, 4, 120, 16) + R(-90, -330, 180, 140, 20, '#fff', 8) + R(-70, -210, 140, 40, 14, '#e9eef5', 7) + P('M-80,-180 h160 q0,120 -40,180 h-80 q-40,-60 -40,-180Z', '#fff', 8) + E(0, -180, 96, 26, '#f4f6fb', 7) + C(60, -280, 10, '#cfd3e6', 4))
        + G(90, 1340, 1, 0, sh(0, 4, 110, 14) + R(-36, -260, 72, 260, 14, '#e9eef5', 8) + P('M-110,-330 h220 q0,90 -110,90 q-110,0 -110,-90Z', '#fff', 8) + L('M40,-330 v-50 q0,-30 -50,-30', S, 20) + L('M40,-330 v-50 q0,-30 -50,-30', '#cfd3e6', 10))
        + (o.scale === 0 ? '' : G(620, 1470, 1, 0, sh(0, 22, 110, 14) + R(-90, -10, 180, 34, 12, '#3a3550', 7) + R(-40, -6, 80, 20, 6, '#9be564', 4)));
      light = steam ? fogW(300, 500, 900, 900, 6) : motes(t, 600, 600, 380, 600, 6, '#fff', .3);
      mid = shaft(WN[0], WN[0] + WN[2], WN[1] + WN[3], WN[0] - 260, WN[0] + 240, FL, m.shaft, m.shaftO) + mid;
      if (fgOn) fg = G(-120, 1900, 1, 0, R(-200, -420, 360, 80, 30, dk('#ffffff', .4), 9) + R(-170, -340, 300, 700, 20, dk('#e9eef5', .45), 9));
      sc.at = { stand: [430, 1640], left: [300, 1640], right: [700, 1640], tub: [830, 1080], toilet: [330, 1160], scale: [620, 1470], sink: [90, 1010] };
    }
    sc.L.bg = bg; sc.L.mid = mid; sc.L.front = front; sc.L.glow = glw; sc.L.fg = fg; sc.L.light = light;
    return sc;
  }

  // =====================================================================================================
  // STREET — one long block (x -1080 .. 2160): home, SUDS laundromat, Big Sal's, Dr. Pearl, the café, the park
  // =====================================================================================================
  const neon = (t, seed, o = 1) => (flick(t, seed, 10) > .08 ? 1 : .3) * o;
  const upper = (t, m, x, w, top, col, seed) => { const night = m === TM.night; let s = R(x, top, w, 810 - top, 0, col, 8) + R(x - 10, top - 24, w + 20, 34, 6, mixc(col, '#ffffff', .65), 7);
    let k = 0; for (let y = top + 70; y < 640; y += 150) for (let xx = x + 44; xx < x + w - 90; xx += 118) { k++; const lit = hash(k, seed) < m.lit * .7, q = hash(k, seed + 5); s += R(xx, y, 66, 88, 6, lit ? m.win : night ? '#2a3358' : '#dff4ff', 6) + L(`M${xx},${y + 44} h66`, S, 4);
      if (q < .22) s += R(xx - 8, y + 84, 82, 20, 4, '#c9623f', 5) + C(xx + 14, y + 78, 12, '#ff8fc7', 4) + C(xx + 40, y + 74, 12, '#ffd23f', 4) + C(xx + 62, y + 78, 12, '#ff5d5d', 4);
      else if (q < .36) s += R(xx + 6, y + 50, 56, 40, 4, '#cfd3e6', 5) + L(`M${xx + 14},${y + 62} h40 M${xx + 14},${y + 74} h40`, S, 3) + drip(t + q * 5, xx + 34, y + 92, 60, 2.9);
      else if (q < .5) s += P(`M${xx + 3},${y + 3} h28 q-4,40 -28,60Z`, '#e08fb0', 3) + P(`M${xx + 63},${y + 3} h-28 q4,40 28,60Z`, '#e08fb0', 3); }
    return s; };
  const awning = (x, y, w, c1, c2 = '#fff', n = 6) => P(`M${x - 10},${y} h${w + 20} l30,90 h${-w - 80}Z`, c1, 8) + Array.from({ length: n }, (_, i) => `<path d="M${f(x + 20 + i * (w / n))},${y} h${f(w / n / 2)} l${f(5)},90 h${f(-w / n / 2 - 8)}Z" fill="${c2}"/>`).join('') + L(`M${x - 40},${y + 90} h${w + 80}`, S, 7);
  const glass = (x, y, w, h, m, inner = '', litCol = '#ffe9a0') => { const id = 'gls' + Math.round(x) + '_' + Math.round(y); return `<clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/></clipPath>` + R(x, y, w, h, 8, m.lit > 0 ? litCol : '#cfeef5', 8) + `<g clip-path="url(#${id})">${inner}</g>` + L(`M${x + w * .12},${y + h * .38} l${w * .3},${-w * .3} M${x + w * .22},${y + h * .7} l${w * .5},${-w * .5}`, 'rgba(255,255,255,.55)', 14) + R(x, y, w, h, 8, 'none', 8); };
  const shopDoor = (x, y, w, h, open, col, m, inside = '#3a2a22') => box(x, y, w, h, m.lit > 0 ? '#ffe9a0' : inside) + R(x, y, w, h, 6, 'none', 8) + G(x, 0, 1, 0, R(0, y, w * (1 - clamp(open) * .8), h, 6, col, 8) + R(w * .16 * (1 - open * .8), y + 40, w * .68 * (1 - open * .8), h * .5, 6, m.lit > 0 ? '#ffe9a0' : '#cfeef5', 6) + C(w * .82 * (1 - open * .8), y + h * .6, 12, '#ffd23f', 5));
  const lampPost = (x, m, t) => G(x, 1300, 1, 0, sh(0, 4, 60, 10) + R(-14, -560, 28, 560, 6, '#3a3550', 7) + R(-26, -40, 52, 40, 6, '#3a3550', 6) + P('M-60,-640 h120 l-20,90 h-80Z', m.lamps ? '#ffe680' : '#cfd3e6', 7));
  function facades(t, m, o) { const night = m === TM.night, dOpen = k => o.shop === k ? (o.door || 0) : 0; let s = '';
    s += upper(t, m, -1560, 480, 520, '#9aa3c9', 11) + R(-1560, 800, 480, 500, 0, '#8a92b8', 8);
    // home: brick walk-up, Otis's window (red curtains) on the first floor, the pizza scooter that is always there
    s += upper(t, m, -1080, 520, 400, '#b5654a', 12) + R(-1080, 800, 520, 500, 0, '#a85a41', 8) + Array.from({ length: 5 }, (_, i) => L(`M${-1080 + 8},${860 + i * 90} h504`, '#964d36', 5)).join('')
      + R(-720, 560, 150, 170, 6, o.homeLight === 0 ? '#2a3358' : (m.lit ? '#9fd9ff' : '#3d4f7c'), 7) + P('M-716,564 h40 q-6,90 -40,150Z', '#b3312e', 4) + P('M-574,564 h-40 q6,90 40,150Z', '#b3312e', 4)
      + P('M-960,1300 v-40 h40 v-40 h240 v40 h40 v40Z', '#cfc8b8', 7) + shopDoor(-900, 860, 200, 360, dOpen('home'), '#3d6b4f', m) + R(-680, 960, 44, 90, 6, '#cfd3e6', 6) + C(-658, 985, 8, '#e0352f', 0) + L('M-668,1010 h20 M-668,1026 h20', S, 3) + T('14', -800, 846, 44, '#fff', { sw: 0 })
      + G(-640, 1300, .9, 0, sh(0, 4, 150, 14) + C(-110, -40, 40, '#2c2a3a', 7) + C(110, -40, 40, '#2c2a3a', 7) + P('M-120,-60 q0,-50 60,-50 h50 l30,-110 h40 l-10,30 l50,130 h-90 q-40,60 -130,0Z', '#e0352f', 7) + R(-150, -190, 110, 90, 10, '#fff', 7) + C(-95, -145, 26, '#f2a33a', 5) + L('M60,-220 h50', S, 10));
    // SUDS laundromat
    s += upper(t, m, -560, 520, 540, '#8fb3d9', 13) + R(-560, 800, 520, 500, 0, '#b9d7f2', 8) + glass(-520, 900, 300, 300, m, washer(-440, 1196, .62, t) + washer(-300, 1196, .62, t * 1.3 + 1) + box(-520, 1196, 300, 10, '#8a92a8'), '#dff4ff') + shopDoor(-190, 880, 130, 420, dOpen('laundry'), '#4a7fb0', m)
      + R(-500, 690, 400, 100, 14, '#fff', 8) + T('SUDS', -300, 766, 84, '#3d8bf0', { font: 'fun', sw: 0 }) + [0, 1, 2, 3].map(i => { const k = (t * .3 + i / 4) % 1; return C(-150 + sin(i * 2 + t) * 14 + i * 10, 700 - k * 120, 10 + i * 3, 'none', 4, `stroke="#7fd8ff" opacity="${f2(sin(k * PI))}"`); }).join('');
    // the narrow one in between: FOR RENT since forever
    s += upper(t, m, -40, 290, 380, '#b08be0', 14) + R(-40, 800, 290, 500, 0, '#9a78c9', 8) + glass(0, 900, 130, 250, m, G(65, 1010, 1, -6, R(-52, -34, 104, 68, 4, '#fff', 4) + T('FOR', 0, -4, 26, '#e0352f', { sw: 0 }) + T('RENT', 0, 24, 26, '#e0352f', { sw: 0 })), '#b9a6d9') + shopDoor(150, 900, 80, 400, 0, '#6a4a8a', m);
    // Big Sal's (same place as always)
    s += upper(t, m, 250, 580, 470, '#f2d06b', 15) + R(250, 800, 580, 500, 0, '#f6e3b8', 9) + glass(300, 900, 300, 300, m, G(450, 1230, .42, 0, chair(0, 0, 1)) + R(330, 930, 110, 56, 10, '#2c2a3a', 5) + T('OPEN', 385, 972, 36, '#9be564', { font: 'fun', sw: 0, extra: `opacity="${f2(neon(t, 21))}"` }))
      + shopDoor(650, 880, 150, 420, dOpen('sal'), '#8a5a36', m) + awning(250, 800, 580, '#e0352f') + R(330, 690, 420, 100, 14, '#2c2a3a', 8) + T("BIG SAL'S", 540, 764, 78, '#ffd23f', { font: 'fun', sw: 0 }) + barberPole(860, 1290, 1.3, t);
    // Dr. Pearl's smile clinic
    s += upper(t, m, 830, 510, 400, '#7fc9a0', 16) + R(900, 800, 440, 500, 0, '#dff1ee', 8) + glass(940, 900, 220, 300, m, blinds(940, 900, 220, 300, .75), '#eafff6') + shopDoor(1200, 880, 120, 420, dOpen('dentist'), '#3d8c86', m)
      + R(930, 700, 380, 90, 14, '#3d8c86', 8) + T('DR. PEARL', 1120, 768, 62, '#fff', { font: 'fun', sw: 0 }) + G(1330, 640, 1, 0, L('M-40,0 h40', S, 10) + C(0, 0, 0, 'none', 0) + G(30, 10, .45 + (m.lit ? neon(t, 31) * .03 : 0), 0, tooth(0, 30, 1, m.lit ? mixc('#7fd8ff', '#ffffff', neon(t, 31)) : '#fff')));
    // the café
    s += upper(t, m, 1340, 560, 520, '#f29c6b', 17) + R(1340, 800, 560, 500, 0, '#f3d9b0', 8) + glass(1380, 910, 280, 290, m, T('CAFÉ', 1520, 1090, 80, '#b3312e', { font: 'fun', sw: 0, extra: 'opacity=".85"' })) + shopDoor(1720, 880, 150, 420, dOpen('cafe'), '#7a4a2a', m) + awning(1340, 800, 560, '#3d8c86')
      + L('M1340,700 Q1620,770 1900,700', S, 5) + Array.from({ length: 8 }, (_, i) => C(1375 + i * 70, 716 + sin(i / 7 * PI) * 34, 11, sin(t * 3 + i * 1.7) > 0 ? '#fff3a6' : '#ffb52e', 4)).join('')
      + G(1690, 1300, 1, 0, P('M-50,0 l14,-150 h72 l14,150Z', '#2c2a3a', 7) + T('COFFEE', 0, -96, 22, '#fff', { sw: 0 }) + T('1.50', 0, -60, 30, '#ffd23f', { sw: 0 }));
    // the park
    s += L(`M1900,1120 H${X1 + 600}`, S, 16) + L(`M1900,1120 H${X1 + 600}`, '#4a5f55', 8) + Array.from({ length: 14 }, (_, i) => L(`M${1930 + i * 60},1100 V1300`, S, 14) + L(`M${1930 + i * 60},1100 V1300`, '#4a5f55', 6)).join('');
    return s; }
  function street(t, o = {}) {
    const a = o.angle || 'walk', m = tmOf(o, o.dusk ? 'dusk' : 'noon'), night = m === TM.night, sc = new Scene('street', a), FL = 1300, ppl = o.people == null ? 2 : o.people, traffic = o.traffic == null ? 1 : o.traffic, fgOn = o.fg == null ? 1 : o.fg;
    sc.grade = m.grade; let mid = '', glw = '', fg = '';
    const sunX = m === TM.dusk ? 300 : 860, sunY = m === TM.dusk ? 760 : 260;
    if (a === 'low') {                                 // worm's eye: the block towers over whoever stands there
      const GY = 1560; sc.bounds = [-200, -260, 1280, 2240];
      sc.L.sky = skyL(t, m, { hz: 1500, sunX: 560, sunY: 520, clouds: 5, cloudY: 300 }) + L(`M${X0},360 Q540,470 ${X1},330 M${X0},430 Q540,560 ${X1},420`, S, 5) + [0, 1, 2].map(i => G(330 + i * 46 + (i === 2 ? 300 : 0), 428 + i * 9 + (i === 2 ? 24 : 0), .5, 0, E(0, -20, 26, 22, S, 0) + C(18, -40, 13, S, 0) + (sin(t * 2 + i) > .9 ? L('M-20,-24 l-30,-20', S, 8) : ''))).join('');
      sc.L.far = cityL(t, m, 1500, 21, 200, 500);
      const side = (mx, col, seed) => { let s = '', k = 0; for (let r = 0; r < 7; r++) for (let q = 0; q < 3; q++) { k++; s += R(40 + q * 130, -1500 + r * 200, 80, 120, 6, hash(k, seed) < m.lit * .7 ? m.win : night ? '#2a3358' : '#dff4ff', 6) + L(`M${40 + q * 130},${-1440 + r * 200} h80`, S, 4); } return `<g transform="translate(${mx < 0 ? -230 : 1310} ${GY}) scale(${mx < 0 ? 1 : -1} 1) matrix(1 0 -.2 1 0 0)">${R(-600, -1900, 1040, 1900, 0, col, 9) + R(420, -1900, 40, 1900, 0, dk(col, .18), 7) + s + R(-600, -1960, 1100, 70, 8, mixc(col, '#ffffff', .6), 8)}</g>`; };
      sc.L.bg = side(-1, '#f2d06b', 3) + side(1, '#7fc9a0', 5) + G(120, 900, 1, -8, R(-150, -50, 300, 100, 14, '#2c2a3a', 8) + T("BIG SAL'S", 0, 26, 54, '#ffd23f', { font: 'fun', sw: 0 })) + G(110, 1120, 1.1, -4, barberPole(0, 130, 1, t));
      sc.L.floor = band(GY, OH, '#d9d4c7') + hl(GY) + band(GY + 200, OH, '#565a6e') + hl(GY + 200);
      mid = `<g transform="translate(980 ${GY}) matrix(1 0 .06 1 0 0)">${R(-18, -1250, 36, 1250, 6, '#3a3550', 8) + P('M-150,-1300 h170 v50 h-130Z', '#3a3550', 7) + P('M-150,-1250 h110 l-14,50 h-82Z', m.lamps ? '#ffe680' : '#cfd3e6', 7)}</g>` + leaves(t, 100, 300, 800, 1200, 5, '#e8a23a', 4);
      if (m.lamps) glw = gl(890, 380, 330, 'sgW', .6);
      sc.at = { stand: [540, 1760], left: [330, 1760], right: [760, 1760] };
      sc.L.mid = mid; sc.L.glow = glw; return sc;
    }
    sc.L.sky = skyL(t, m, { hz: 1250, sunX, sunY, clouds: 6, cloudY: 240 });
    sc.L.far = cityL(t, m, 1100, 9, 420, 820);
    sc.L.floor = band(FL - 60, OH, '#d9d4c7') + hl(FL) + `<path d="${Array.from({ length: 12 }, (_, i) => `M${-1100 + i * 270},${FL} l-90,460`).join(' ')}" stroke="#bdb7a6" stroke-width="5"/>` + band(1760, 34, '#bdb7a6') + hl(1760, S, 7) + band(1794, OH, '#565a6e') + hl(1794, S, 7)
      + `<path d="M${X0},2010 H${X1}" stroke="#f4f1e8" stroke-width="22" stroke-dasharray="140 120"/>`;
    const strip = facades(t, m, o) + [-1480, 2000, 2240].map((x, i) => tree(x, 1300, 1.25, t, i)).join('');
    mid = lampPost(80, m, t) + lampPost(1260, m, t) + lampPost(-980, m, t) + lampPost(2120, m, t) + tree(-300, 1310, 1.05, t, 3) + tree(1960, 1310, 1.1, t, 5, '#5aa86a')
      + G(1060, 1300, 1, 0, sh(0, 4, 150, 14) + R(-140, -120, 280, 30, 8, '#8a5e3c', 7) + R(-140, -200, 280, 26, 8, '#8a5e3c', 7) + L('M-110,-90 V0 M110,-90 V0 M-110,-200 v80 M110,-200 v80', S, 12))
      + G(700, 1300, 1, 0, sh(0, 4, 50, 9) + R(-24, -90, 48, 90, 10, '#e0352f', 7) + R(-36, -64, 72, 22, 8, '#e0352f', 6) + C(0, -100, 18, '#e0352f', 6))
      + G(-90, 1300, 1, 0, sh(0, 4, 60, 10) + R(-40, -150, 80, 150, 12, '#3d6fe0', 7) + R(-28, -124, 56, 16, 6, '#15131f', 0) + L('M-30,-60 h60', '#fff', 6))
      + G(1560, 1300, .8, 0, sh(0, 4, 100, 12) + R(-8, -150, 16, 150, 4, '#8a6a4a', 6) + E(0, -150, 100, 22, '#fff8e8', 7)) + G(1420, 1300, .8, 0, R(-8, -150, 16, 150, 4, '#8a6a4a', 6) + E(0, -150, 100, 22, '#fff8e8', 7))
      + leaves(t, 1700, 700, 500, 640, 5, '#e8a23a', 2) + leaves(t, -560, 700, 500, 640, 4, '#e8a23a', 6);
    for (let i = 0; i < ppl; i++) { const dir = i % 2 ? -1 : 1, sp = 110 + hash(i, 3) * 60, x = dir > 0 ? -1300 + ((t * sp + hash(i, 4) * 3700) % 3700) : 2400 - ((t * sp + hash(i, 4) * 3700) % 3700); mid += sh(x, 1352, 60, 8) + walker(x, 1350, .62, t, i + (o.seed || 0), dir); }
    if (traffic) { const cols = ['#e0705a', '#5a8fd0', '#ffd23f', '#7fb86a']; for (let i = 0; i < 2; i++) { const dir = i ? -1 : 1, per = 9 + i * 4, k = ((t + i * 5.3 + (o.seed || 0)) % per) / per, x = dir > 0 ? -1900 + k * 4800 : 2900 - k * 4800; fg += car(x, 2160 + i * 90, 1.7, cols[(Math.floor((t + i * 5.3) / per) + i) % 4], t, dir, m.lit > 0); } }
    if (m.lamps) for (const x of [80, 1260, -980, 2120]) glw += gl(x, 700, 300, 'sgW', .55) + gl(x, 1320, 260, 'sgW', .22, 60);
    if (m.lit > 0) glw += gl(450, 1050, 300, 'sgW', .25) + gl(-370, 1050, 300, 'sgC', .2) + gl(1520, 1050, 320, 'sgW', .25) + gl(1050, 1050, 260, 'sgC', .16);
    if (a === 'shop') {                                // one shop front fills the frame
      const SH = { sal: 540, dentist: 1120, cafe: 1620, laundry: -300, home: -820 }, cx = SH[o.shop || 'sal'] == null ? 540 : SH[o.shop || 'sal'], k = 1.45, tf = s => G(540 - cx * k, 1380 - 1300 * k, k, 0, s);
      sc.L.bg = tf(strip); sc.L.floor = G(0, 80, 1, 0, sc.L.floor); sc.L.mid = ''; sc.L.glow = m.lit > 0 ? gl(540, 1000, 520, 'sgW', .3) : ''; sc.L.fg = fgOn ? G(-70, 1500, 1.2, 0, lampPost(0, m, t).replace(/<ellipse[^>]*>/, '')) : '';
      sc.bounds = [-260, -260, 1340, 2240]; sc.at = { stand: [540, 1700], left: [330, 1700], right: [780, 1700], door: [540 + ((o.shop || 'sal') === 'sal' ? 185 * k : 150 * k), 1380] };
      return sc;
    }
    sc.bounds = [-1080, -260, 2160, 2240]; sc.L.bg = strip; sc.L.mid = mid; sc.L.glow = glw; sc.L.fg = fgOn ? fg : '';
    sc.at = { stand: [540, 1660], left: [330, 1660], right: [760, 1660], home: [-800, 1300], laundry: [-125, 1300], sal: [725, 1300], dentist: [1260, 1300], cafe: [1795, 1300], bench: [1060, 1200], park: [2050, 1300] };
    return sc;
  }

  // =====================================================================================================
  // BARBERSHOP — Big Sal's: cream walls, red wainscot, checker floor, bulbs round the mirror, the pole
  // =====================================================================================================
  // the chair: o.spin (radians, the occupant turns with it), o.pump 0..1 (height), o.who = sitting character drawn at its own origin, o.col
  const barberChair = (x, y, s = 1, o = {}) => { const sx = cos(o.spin || 0), up = clamp(o.pump || 0) * 80, col = o.col || '#b3312e', w = max(.1, abs(sx)), bk = sx < 0;
    const backrest = R(-170, -760, 340, 460, 60, col, 7) + (bk ? L('M-150,-880 q150,-60 300,0', 'none', 0) + R(-120, -700, 240, 330, 30, dk(col, .18), 6) : L('M-110,-700 v330 M110,-700 v330', 'rgba(0,0,0,.18)', 10)) + R(-90, -850, 180, 110, 30, mixc(col, '#ffffff', .12), 7);
    const seat = R(-190, -330, 380, 190, 40, col, 7), arms = R(-230, -420, 70, 40, 16, '#cfd3e6', 7) + R(160, -420, 70, 40, 16, '#cfd3e6', 7), who = o.who ? G(0, -60, 1, 0, o.who) : '', foot = R(-110, -128, 220, 30, 10, '#cfd3e6', 7);
    return G(x, y, s, 0, sh(0, 2, 200, 26) + E(0, -6, 150, 26, '#9aa0b8', 7) + R(-30, -150 - up, 60, 150 + up, 8, '#cfd3e6', 7) + L(`M110,-14 l70,${f(-50 + (o.pedal || 0) * 40)}`, S, 16) + L(`M110,-14 l70,${f(-50 + (o.pedal || 0) * 40)}`, '#cfd3e6', 8)
      + G(0, -up, [w * (bk ? -1 : 1), 1], 0, bk ? foot + seat + who + backrest + arms : foot + seat + backrest + arms + who)); };
  const clippings = (t, k, x, y, w, h, col = '#e8742a', seed = 0) => { let s = ''; const n = Math.round(46 * clamp(k)); for (let i = 0; i < n; i++) { const px = x + hash(i, seed) * w, py = y + hash(i, seed + 1) * h; s += `<path d="M0,0 l${f(14 + hash(i, 2) * 14)},-${f(18 + hash(i, 3) * 14)} l8,24Z" fill="${col}" stroke="${S}" stroke-width="3" stroke-linejoin="round" transform="translate(${f(px)} ${f(py)}) rotate(${f(hash(i, seed + 4) * 360)})"/>`; }
    for (let i = 0; i < Math.min(4, n); i++) { const q = (t * .09 + hash(i, seed + 6)) % 1; s += `<path d="M0,0 l16,-22 l8,24Z" fill="${col}" stroke="${S}" stroke-width="3" stroke-linejoin="round" transform="translate(${f(x + hash(i, seed + 7) * w + sin(t * 1.4 + i * 2) * 50)} ${f(y - 700 + q * 700)}) rotate(${f(t * 80 + i * 90)})" opacity="${f2(sin(q * PI))}"/>`; } return s; };
  const bulbs = (t, x, y, n, dx) => Array.from({ length: n }, (_, i) => C(x + i * dx, y, 13, sin(t * 4 + i) > 0 ? '#fff3a6' : '#ffd23f', 5)).join('');
  const notes = (t, x, y, n = 3) => { let s = ''; for (let i = 0; i < n; i++) { const k = (t * .3 + i / n) % 1; s += G(x + sin(t * 2 + i * 2) * 24 + k * 50, y - k * 190, .8 + k * .3, sin(t * 3 + i) * 14, E(0, 0, 13, 10, S, 0) + L('M12,0 V-44 q14,2 18,16', S, 6), sin(k * PI)); } return s; };
  function barbershop(t, o = {}) {
    const a = o.angle || 'chair', m = tmOf(o, 'noon'), sc = new Scene('barbershop', a), id = 'bb' + a, FL = 1300, fgOn = o.fg == null ? 1 : o.fg, ck = o.clock || m.clock, clip = o.clippings || 0;
    if (o.time) interiorGrade(sc, m, o);
    sc.defs += wallpaper(id, '#c94f4a', '#bd4541', 96);
    sc.L.floor = tilesFloor(FL, '#f1eee6', '#4a4660', 'check');
    const walls = (holes = []) => wall(FL, '#f6e3b8', holes) + `<path fill-rule="evenodd" d="M${X0},820 H${X1} V${FL} H${X0}Z ${holes.filter(h => h[1] + h[3] > 820).map(h => `M${h[0]},${max(820, h[1])} h${h[2]} v${h[1] + h[3] - max(820, h[1])} h${-h[2]}Z`).join(' ')}" fill="url(#${id})"/>` + hl(820) + topShade(500, .22) + hl(FL);
    let bg, mid = '', glw = '', fg = '', light = '';
    if (a === 'chair') {                              // the station: mirror left, pole right (the classic view)
      bg = walls() + R(120, 250, 520, 520, 26, '#c98b4a', 9) + `<clipPath id="${id}m"><rect x="150" y="280" width="460" height="460" rx="12"/></clipPath>` + R(150, 280, 460, 460, 12, '#cfeef5', 7) + `<g clip-path="url(#${id}m)">${o.mirror || ''}</g>` + L('M200,420 l110,-110 M250,520 l170,-170', 'rgba(255,255,255,.8)', 16) + bulbs(t, 170, 268, 6, 84)
        + barberPole(900, 760, 1.5, t) + R(690, 300, 150, 60, 12, '#2c2a3a', 7) + T('OPEN', 765, 346, 46, '#9be564', { font: 'fun', sw: 0, extra: `opacity="${f2(neon(t, 41))}"` })
        + G(770, 530, 1, 3, R(-70, -90, 140, 180, 6, '#fff', 7) + C(0, -20, 34, '#e2a97c', 5) + P('M-22,-12 q22,14 44,0', '#3a2a22', 0) + T('#1', 0, 66, 44, '#d4a72c', { font: 'fun', sw: 0 }))
        + R(60, 900, 620, 40, 8, '#8a5e3c', 7) + can(180, 900, .9, 0, '#7fd8ff') + can(260, 900, .9, 0, '#ffd23f') + can(340, 900, .9, 0, '#ff8fc7') + G(560, 900, .7, 0, R(-40, -110, 80, 110, 12, '#9be564', 7) + R(-16, -150, 32, 44, 6, '#2c2a3a', 6))
        + G(450, 900, 1, 0, R(-34, -110, 68, 110, 8, '#7fd8ff', 6, 'opacity=".85"') + L('M-14,-100 v70 M4,-100 v80 M20,-100 v60', S, 7) + R(-40, -124, 80, 20, 6, '#cfd3e6', 5)) + (o.clockWall === 0 ? '' : clock(1016, 430, 46, ck, t));
      mid = poly('M150,740 L60,1300 H720 L610,740Z', '#fff', .07) + sh(990, 1324, 90, 12) + plant(990, 1320, 1.1, t) + clippings(t, clip, 250, 1560, 600, 300, o.hairCol);
      light = motes(t, 100, 400, 900, 800, 8, '#fff', .3);
      if (fgOn) fg = G(1190, 2050, 1, 0, R(-260, -330, 420, 60, 16, dk('#8a5e3c', .4), 9) + R(-150, -480, 90, 150, 16, dk('#7fd8ff', .45), 8) + R(-40, -440, 70, 110, 14, dk('#ff8fc7', .45), 8));
      sc.at = { chair: [540, 1660], stand: [540, 1660], left: [300, 1680], right: [860, 1680], sal: [960, 1680], mirror: [380, 510], pole: [900, 600], shelf: [370, 900] };
    } else if (a === 'entrance') {                    // looking out: the shop window, the door, the street beyond
      const WN = [90, 330, 560, 490], D = [740, 330, 250, 916], op = clamp(o.door || 0), ring = o.bell == null ? 0 : (o.bell >= 0 ? Math.exp(-o.bell * 2.2) * sin(o.bell * 22) * 24 : 0), dwk = 1 - op * .8;
      sc.depth.far = .78;
      sc.L.sky = skyL(t, m, { hz: 900, sunX: 300, sunY: 470, clouds: 4, cloudY: 460 });
      let far = R(X0, 430, OW, 530, 0, m === TM.night ? '#3a3f6a' : '#b08be0', 7) + R(-300, 380, 620, 600, 0, m === TM.night ? '#4a4470' : '#f29c6b', 7) + R(640, 300, 700, 700, 0, m === TM.night ? '#3d5a6a' : '#7fc9a0', 7);
      for (let i = 0; i < 14; i++) far += R(-240 + i * 118, 470 + (i % 2) * 14, 60, 80, 6, hash(i, 3) < m.lit * .7 ? m.win : m === TM.night ? '#2a3358' : '#dff4ff', 5);
      far += band(960, 110, '#d9d4c7') + hl(960, S, 6) + band(1070, OH, '#565a6e') + hl(1070, S, 6) + barberPole(700, 1000, 1.05, t);
      for (let i = 0; i < (o.people == null ? 3 : o.people); i++) { const dir = i % 2 ? -1 : 1, k = ((t * (70 + i * 22) + hash(i, 6) * 2400) % 2400); far += walker(dir > 0 ? -700 + k : 1700 - k, 1040, .52, t, i + 2, dir); }
      if (o.traffic !== 0) { const k = ((t + 2) % 6) / 6; far += car(-900 + k * 3000, 1200, .8, '#5a8fd0', t, 1, m.lit > 0) + car(2100 - ((t % 8.5) / 8.5) * 3200, 1290, .8, '#ffd23f', t, -1, m.lit > 0); }
      sc.L.far = far;
      bg = walls([WN, D]) + box(WN[0], WN[1], WN[2], WN[3], '#9bdcff', 'opacity=".12"') + box(D[0], D[1], D[2], D[3], '#9bdcff', 'opacity=".12"') + L(`M${WN[0] + 60},${WN[1] + 250} l170,-170 M${WN[0] + 130},${WN[1] + 380} l300,-300`, 'rgba(255,255,255,.3)', 18)
        + G(WN[0] + WN[2] / 2, WN[1] + 190, [-1, 1], 0, T("BIG SAL'S", 0, 0, 92, '#ffd23f', { font: 'fun', sw: 12, extra: 'opacity=".9"' }) + T('SINCE 1987', 0, 70, 40, '#fff', { font: 'fun', sw: 8, extra: 'opacity=".85"' }))
        + R(WN[0], WN[1], WN[2], WN[3], 10, 'none', 12) + R(WN[0] - 20, WN[1] + WN[3] - 6, WN[2] + 40, 30, 8, '#8a5e3c', 7) + P(`M${WN[0] - 20},${WN[1] - 16} h${WN[2] + 40} v60 ${Array.from({ length: 10 }, () => `q-15,26 -30,0 q-15,-26 -30,0`).join(' ')}Z`, '#c94f4a', 7)
        + L(`M${D[0] - 10},${FL} V${D[1] - 10} H${D[0] + D[2] + 10} V${FL}`, S, 30) + L(`M${D[0] - 10},${FL} V${D[1] - 10} H${D[0] + D[2] + 10} V${FL}`, '#8a5e3c', 16)
        + G(D[0], 0, 1, 0, R(0, D[1], D[2] * dwk, D[3], 6, 'none', 18) + R(0, D[1], D[2] * dwk, D[3], 6, 'none', 8, 'stroke="#c98b4a"') + L(`M0,${D[1] + 600} h${f(D[2] * dwk)}`, S, 18) + L(`M0,${D[1] + 600} h${f(D[2] * dwk)}`, '#c98b4a', 8) + R(D[2] * dwk * .76, D[1] + 430, 16, 110, 8, '#ffd23f', 5)
          + G(D[2] * dwk * .5, D[1] + 250, [dwk, 1], sin(t * 1.3) * 2, L('M-40,-70 L0,-110 L40,-70', S, 5) + R(-80, -70, 160, 80, 10, '#fff', 6) + T('CLOSED', 0, -16, 34, '#e0352f', { sw: 0 })))
        + G(D[0] + D[2] - 30, D[1] - 6, 1, ring, L('M0,0 v26', S, 6) + P('M-22,64 q0,-40 22,-40 q22,0 22,40Z', '#ffd23f', 6) + C(0, 68, 7, S, 0))
        + G(680, 560, 1, 0, R(-36, -12, 72, 24, 8, '#8a5e3c', 6) + P('M-30,10 q-10,-50 30,-50 q40,0 30,50Z', '#2c2a3a', 6) + L('M-44,12 h88', S, 9)) + (o.clockWall === 0 ? '' : clock(865, 240, 48, ck, t));
      sc.L.floor += G(865, 1345, 1, 0, R(-130, -30, 260, 76, 12, '#3d8c86', 7) + T('WELCOME', 0, 22, 36, '#fff', { sw: 0 })) + (op > 0 ? shaft(D[0], D[0] + D[2], FL, D[0] - 160, D[0] + D[2] + 200, 1920, m.shaft, .3 * op) : '');
      mid = shaft(WN[0], WN[0] + WN[2], WN[1] + WN[3], WN[0] - 200, WN[0] + WN[2] + 120, FL, m.shaft, m.shaftO * .8)
        + sh(370, 1304, 300, 18) + R(110, 990, 520, 150, 30, '#3d8c86', 8) + L('M240,1010 v110 M370,1010 v110 M500,1010 v110', dk('#3d8c86', .2), 7) + R(90, 1120, 560, 56, 20, '#4fa79f', 8) + L('M130,1176 V1300 M610,1176 V1300', S, 16) + L('M130,1176 V1300 M610,1176 V1300', '#cfd3e6', 7)
        + G(250, 1122, 1, -6, R(-60, -14, 120, 14, 3, '#ff8fc7', 5)) + G(262, 1106, 1, 4, R(-60, -14, 120, 14, 3, '#ffd23f', 5))
        + G(1030, 1300, 1, 0, sh(0, 4, 60, 10) + R(-22, -200, 44, 200, 8, '#e0352f', 7) + C(0, -260, 66, '#dff4ff', 7, 'opacity=".9"') + [[-24, -250, '#ff5d5d'], [10, -276, '#ffd23f'], [22, -240, '#7fd8ff'], [-8, -226, '#9be564'], [-30, -280, '#ff8fc7']].map(q => C(q[0], q[1], 13, q[2], 3)).join('') + R(-30, -330, 60, 20, 6, '#e0352f', 6) + R(-12, -120, 24, 30, 4, '#2c2a3a', 4))
        + clippings(t, clip, 300, 1500, 500, 300, o.hairCol);
      light = motes(t, 60, 820, 640, 460, 10, '#fff', .45);
      if (m.lit > 0) glw = gl(380, 700, 420, 'sgC', .12) + gl(540, 300, 700, 'sgW', .16);
      if (fgOn) fg = G(-130, 2080, 1, 0, R(-230, -900, 430, 560, 70, dk('#b3312e', .4), 9) + R(-150, -1010, 270, 130, 40, dk('#b3312e', .3), 9) + R(200, -560, 80, 44, 16, dk('#cfd3e6', .4), 8));
      sc.at = { door: [865, 1300], stand: [540, 1660], left: [330, 1660], right: [800, 1660], bench: [370, 1150], gumball: [1030, 1040], window: [370, 575], outside: [865, 1040] };
    } else {                                          // 'bench': the waiting corner, where time stops
      const cut = (i, x, y) => { const hc = ['#3a2a22', '#d9a441', '#b3562e', '#1b1630', '#e8742a', '#8a8a9a'][i]; return G(x, y, 1, 0, C(0, 0, 30, SKIN[i % 4], 5) + [P('M-32,-6 q0,-40 32,-40 q32,0 32,40 q-32,-18 -64,0Z', hc, 4), P('M-34,-4 l6,-50 l12,26 l10,-36 l10,34 l12,-30 l10,32 l8,-18 l0,42 q-34,-22 -68,0Z', hc, 4), P('M-8,-30 q8,-50 16,0Z', hc, 4), C(0, -40, 34, hc, 4), P('M-36,6 q-10,-60 36,-58 q46,-2 36,58 q-10,-40 -36,-40 q-26,0 -36,40Z', hc, 4), R(-32, -50, 64, 26, 4, hc, 4)][i] + T(String(i + 1), 34, 34, 22, S, { sw: 0 })); };
      bg = walls() + G(330, 500, 1, -1, R(-200, -190, 400, 380, 8, '#fff8e8', 8) + T('STYLES', 0, -130, 46, '#b3312e', { font: 'fun', sw: 0 }) + [0, 1, 2, 3, 4, 5].map(i => cut(i, -120 + (i % 3) * 120, -40 + Math.floor(i / 3) * 120)).join(''))
        + G(740, 470, 1, 2, R(-130, -150, 260, 300, 8, '#2c2a3a', 8) + T('CUT', -100, -80, 38, '#fff', { anchor: 'start', sw: 0 }) + T('15', 100, -80, 38, '#ffd23f', { anchor: 'end', sw: 0 }) + T('SHAVE', -100, -20, 38, '#fff', { anchor: 'start', sw: 0 }) + T('10', 100, -20, 38, '#ffd23f', { anchor: 'end', sw: 0 }) + T('MIRACLE', -100, 40, 38, '#fff', { anchor: 'start', sw: 0 }) + T('ASK', 100, 100, 38, '#ff5d5d', { anchor: 'end', sw: 0 }))
        + clock(960, 330, 56, ck, t) + G(960, 600, 1, 0, R(-70, -14, 140, 28, 8, '#8a5e3c', 6) + L('M-40,14 v24 M40,14 v24', S, 7) + P(`M-74,40 q${f(-8 + sin(t * .8) * 3)},150 0,300 h70 q14,-150 0,-300Z`, '#5a6fb0', 7) + P('M10,40 q-10,-50 30,-50 q40,0 30,50Z', '#2c2a3a', 6) + L('M-4,42 h88', S, 9));
      mid = sh(400, 1304, 340, 18) + R(100, 960, 600, 170, 30, '#3d8c86', 8) + L('M250,980 v130 M400,980 v130 M550,980 v130', dk('#3d8c86', .2), 7) + R(80, 1110, 640, 60, 20, '#4fa79f', 8) + L('M120,1170 V1300 M680,1170 V1300', S, 16) + L('M120,1170 V1300 M680,1170 V1300', '#cfd3e6', 7)
        + G(840, 1300, 1, 0, sh(0, 4, 100, 12) + R(-80, -200, 160, 26, 8, '#8a5e3c', 7) + L('M-60,-174 V0 M60,-174 V0', S, 14) + L('M-60,-174 V0 M60,-174 V0', '#74573a', 6) + [0, 1, 2, 3].map(i => G((i % 2) * 8 - 30, -200 - i * 14, 1, (i % 2) * 6 - 3, R(-56, -14, 112, 14, 3, ['#ff8fc7', '#ffd23f', '#7fd8ff', '#fff'][i], 5))).join('')
          + G(40, -200, 1, 0, R(-36, -64, 72, 64, 10, '#c94f4a', 6) + C(-14, -30, 12, '#2c2a3a', 0) + L('M8,-44 h20 M8,-30 h20', S, 4) + L('M20,-64 l20,-50', S, 5)) + (o.radio === 0 ? '' : notes(t, 60, -280)))
        + sh(1010, 1324, 80, 12) + plant(1010, 1320, 1, t) + clippings(t, clip, 300, 1500, 500, 300, o.hairCol);
      light = motes(t, 100, 400, 900, 800, 8, '#fff', .3);
      if (fgOn) fg = G(1160, 1990, 1.5, 0, barberPole(0, 0, 1, t)) + G(-120, 2080, 1, 0, R(-230, -760, 400, 420, 70, dk('#b3312e', .4), 9));
      sc.at = { bench: [400, 1140], stand: [540, 1660], left: [300, 1660], right: [780, 1660], table: [840, 1100], poster: [330, 500], prices: [740, 470], clock: [960, 330] };
    }
    sc.L.bg = bg; sc.L.mid = mid; sc.L.glow = glw; sc.L.fg = fg; sc.L.light = light;
    return sc;
  }

  // =====================================================================================================
  // DENTIST — Dr. Pearl's surgery: mint walls, too many instruments. Angles: chair, side, tray, pov (+ reception, see waitingRoom)
  // =====================================================================================================
  const TEAL = '#5fc2b5';
  // frontal chair (legacy look). o.recline 0..1 lowers the back, o.who = sitting character
  const dentChairF = (x, y, s = 1, o = {}) => { const k = clamp(o.recline || 0), hb = 500 * (1 - .4 * k); return G(x, y, s, 0, sh(0, 2, 210, 28) + R(-40, -160, 80, 160, 8, '#cfd3e6', 7) + E(0, -6, 170, 28, '#9aa0b8', 7) + R(-200, -330, 400, 180, 40, TEAL, 7) + R(-170, -300 - hb, 340, hb, 60, TEAL, 7) + R(-120, -380 - hb, 240, 110, 40, '#7fd6ca', 7) + L(`M-110,${f(-240 - hb)} v${f(hb - 170)} M110,${f(-240 - hb)} v${f(hb - 170)}`, 'rgba(0,0,0,.14)', 10) + (o.who ? G(0, -60 + k * 150, 1, 0, o.who) : '')); };
  // profile chair facing right. o.recline 0..1 tips it back, o.who = sitting character (it is tipped with the chair), o.up 0..1 raises it
  const dentChairSide = (x, y, s = 1, o = {}) => { const k = clamp(o.recline || 0), up = clamp(o.up || 0) * 70, a = -8 - k * 40;
    return G(x, y, s, 0, sh(0, 2, 300, 26) + P('M-170,0 h340 l-30,-40 h-280Z', '#9aa0b8', 7) + R(-36, -230 - up, 72, 200 + up, 8, '#cfd3e6', 7)
      + G(0, -up, 1, 0, G(-120, -330, 1, a, R(-70, -560, 130, 590, 50, TEAL, 7) + R(-60, -680, 110, 150, 40, '#7fd6ca', 7) + L('M-20,-500 v420', 'rgba(0,0,0,.14)', 10))
        + (o.who ? G(-70, -270, 1, a + 8, G(0, 96, 1, 0, o.who)) : '')
        + R(-190, -340, 420, 110, 40, TEAL, 7) + G(210, -300, 1, 34 - k * 40, R(-20, -40, 250, 80, 36, TEAL, 7) + R(190, -70, 60, 120, 20, '#7fd6ca', 7)) + R(-110, -430, 200, 40, 16, '#cfd3e6', 7))); };
  const dentLamp = (t, x0, x, y, on, m, big = 1) => { const sw = sin(t * .9) * 12; return L(`M${x0},${Y0} V240 L${f(x + sw)},${y}`, S, 26) + L(`M${x0},${Y0} V240 L${f(x + sw)},${y}`, '#cfd3e6', 14) + C(x0, 240, 18, '#9aa0b8', 6) + G(x + sw, y, big, sw * .3, P('M-80,-20 l120,-40 l40,110 l-150,40Z', on ? '#fff3c4' : '#d9dccb', 7)) + (on ? poly(`M${f(x - 60 + sw)},${y + 100} L${x - 280},1300 L${x + 200},1300 L${f(x + 70 + sw)},${y + 60}Z`, '#fff9d6', .3) : ''); };
  const instruments = (t, o = {}) => { const taken = o.taken || [], pick = o.pick, it = [
      L('M0,-250 V250', S, 22) + L('M0,-250 V250', '#cfd3e6', 12) + C(0, -290, 48, '#dff4ff', 8) + L('M-18,-304 l22,-18', '#fff', 8),
      L('M0,-150 V270', S, 22) + L('M0,-150 V270', '#cfd3e6', 12) + L('M0,-150 q0,-110 60,-120', S, 12) + L('M0,-150 q0,-110 60,-120', '#cfd3e6', 5),
      L('M0,-120 V270', S, 22) + L('M0,-120 V270', '#cfd3e6', 12) + P('M-12,-120 l12,-190 l12,190Z', '#cfd3e6', 6),
      R(-34, -150, 68, 330, 14, '#dff4ff', 7) + R(-28, -40, 56, 210, 8, '#9be564', 0, 'opacity=".8"') + L('M0,-150 V-330', S, 8) + R(-50, 180, 100, 26, 8, '#cfd3e6', 6) + L('M0,206 v70', S, 14) + R(-40, 270, 80, 22, 8, '#cfd3e6', 6) + L('M-34,-100 h24 M-34,-50 h24 M-34,0 h24 M-34,50 h24', S, 4),
      L('M-10,0 L-60,280 M10,0 L60,280', S, 40) + L('M-10,0 L-60,280 M10,0 L60,280', '#e0352f', 26) + P('M-30,10 q-30,-160 10,-300 l20,30 l20,-30 q40,140 10,300Z', '#cfd3e6', 7) + C(0, 0, 12, S, 0),
      R(-40, -40, 80, 330, 30, '#f2a33a', 7) + R(-26, -150, 52, 120, 10, '#2c2a3a', 7) + L('M0,-150 V-300', S, 12) + L('M0,-150 V-300', '#cfd3e6', 5) + L('M-16,60 h32 M-16,100 h32', '#fff', 8)];
    return it.map((d, i) => taken.includes(i) ? '' : G(210 + i * 132, 900 + (i === pick ? -60 - abs(sin(t * 6)) * 14 : 0), i === pick ? 1.08 : 1, (hash(i, 3) - .5) * 8, (i === pick ? '' : `<g transform="translate(10 12)" opacity=".18">${d.replace(/fill="#[0-9a-f]+"/g, 'fill="#0b0a1a"').replace(/stroke="#[0-9a-f]+"/g, 'stroke="#0b0a1a"')}</g>`) + d)).join(''); };
  function dentist(t, o = {}) {
    const a = o.angle || 'chair'; if (a === 'reception') return waitingRoom(t, o);
    const m = tmOf(o, 'noon'), sc = new Scene('dentist', a), FL = 1340, fgOn = o.fg == null ? 1 : o.fg, ck = o.clock || m.clock, lampOn = o.lamp == null ? 1 : o.lamp;
    if (o.time) interiorGrade(sc, m, o);
    let bg = '', mid = '', glw = '', fg = '', light = '', front = '';
    const walls = (holes = []) => wall(FL, '#cdeee6', holes) + `<path fill-rule="evenodd" d="M${X0},760 H${X1} V${FL} H${X0}Z ${holes.filter(h => h[1] + h[3] > 760).map(h => `M${h[0]},760 h${h[2]} v${h[1] + h[3] - 760} h${-h[2]}Z`).join(' ')}" fill="#a9ddd2"/>` + L(`M${X0},760 H${holes.length ? holes[0][0] : X1} ${holes.length ? `M${holes[0][0] + holes[0][2]},760 H${X1}` : ''}`, S, 8) + topShade(500, .2) + hl(FL);
    const floorD = () => band(FL - 100, OH, '#e9eef5') + `<path d="${Array.from({ length: 16 }, (_, i) => `M${-1500 + i * 270},${FL} l${f((-1500 + i * 270 - 540) * .6)},1480`).join(' ')}" stroke="#d3dae6" stroke-width="6"/>`;
    const smile = (x, y, r = -3) => G(x, y, 1, r, R(-130, -170, 260, 340, 8, '#fff', 7) + tooth(0, 10, 1.1) + T('SMILE!', 0, 140, 52, '#3d8c86', { font: 'fun', sw: 0 }));
    const cert = (x, y) => G(x, y, 1, 2, R(-90, -70, 180, 140, 6, '#fff8e8', 7) + L('M-60,-30 h120 M-60,0 h120 M-60,30 h70', '#b9a36a', 6) + C(50, 34, 16, '#e0352f', 4));
    const xray = (x, y, s = 1) => G(x, y, s, 0, R(-130, -90, 260, 180, 10, '#2c2a3a', 8) + R(-114, -74, 228, 148, 4, mixc('#9fd9ff', '#dff4ff', flick(t, 7, 6) * .4), 0) + [-70, -24, 22, 68].map((q, i) => P(`M${q - 18},-30 q0,-26 18,-22 q18,-4 18,22 q-2,40 -10,60 q-8,10 -8,-20 q-8,30 -8,20 q-8,-20 -10,-60Z`, i === 2 ? '#3a3550' : '#fff', 3, 'opacity=".9"')).join(''));
    const cabinet = (x) => G(x, 0, 1, 0, sh(100, FL + 4, 130, 14) + R(0, 900, 200, 440, 14, '#fff', 7) + L('M0,1040 h200 M0,1180 h200', S, 6) + C(100, 970, 10, S, 0) + C(100, 1110, 10, S, 0) + G(100, 900, 1, 0, R(-70, -18, 140, 18, 4, '#cfd3e6', 6) + L('M-40,-18 v-60 M-10,-18 v-80 M20,-18 v-50', S, 8) + C(50, -40, 20, '#9be564', 5)));
    if (a === 'chair') {
      sc.L.floor = floorD();
      bg = walls() + smile(200, 440) + cert(460, 400) + (o.clockWall === 0 ? '' : clock(1000, 330, 54, ck, t)) + (o.xray === 0 ? '' : xray(930, 560, .8));
      mid = dentLamp(t, 860, 700, 420, lampOn, m) + cabinet(820);
      if (lampOn) glw = gl(700, 440, 200, 'sgK', .3);
      if (fgOn) fg = G(-190, 2080, 1, 8, R(-200, -420, 480, 50, 16, dk('#cfd3e6', .4), 9) + L('M-60,-420 v-150 M20,-420 v-210 M110,-420 v-130', dk('#cfd3e6', .5), 22));
      sc.at = { chair: [470, 1700], stand: [540, 1700], left: [300, 1700], right: [880, 1700], pearl: [880, 1700], lamp: [700, 420], cabinet: [920, 900] };
    } else if (a === 'side') {
      const WN = [70, 330, 300, 380], k = clamp(o.recline || 0);
      sc.L.sky = skyL(t, m, { hz: 760, sunX: 220, sunY: 430, clouds: 3, cloudY: 400 }); sc.L.far = cityL(t, m, 730, 23, 60, 240);
      sc.L.floor = floorD();
      bg = walls([WN]) + winFrame(WN[0], WN[1], WN[2], WN[3], { sill: '#fff', plain: 1 }) + blinds(WN[0], WN[1], WN[2], WN[3], o.blinds == null ? .55 : o.blinds) + xray(840, 600, .8) + G(560, 470, .8, 3, R(-130, -170, 260, 340, 8, '#fff', 7) + G(0, -20, 1, 0, tooth(0, 10, 1) + L('M-44,-70 l30,14 M44,-70 l-30,14', S, 8)) + T('FLOSS', 0, 100, 50, '#e0352f', { font: 'fun', sw: 0 }) + T('OR ELSE', 0, 146, 38, S, { font: 'fun', sw: 0 })) + (o.clockWall === 0 ? '' : clock(980, 300, 50, ck, t));
      mid = shaft(WN[0], WN[0] + WN[2], WN[1] + WN[3], WN[0] - 140, WN[0] + WN[2] + 220, FL, m.shaft, m.shaftO * .7) + cabinet(930)
        + G(120, FL, 1, 0, sh(0, 4, 90, 12) + R(-20, -330, 40, 330, 8, '#cfd3e6', 7) + P('M-80,-400 h160 q0,80 -80,80 q-80,0 -80,-80Z', '#fff', 7) + L('M50,-400 v-60 q0,-30 -50,-30', S, 16) + L('M50,-400 v-60 q0,-30 -50,-30', '#cfd3e6', 8) + drip(t, 0, -486, 70, 2.6));
      if (o.chair !== 0) sc.L.act = dentChairSide(o.chairX || 600, FL + 320, 1.05, { recline: k, who: o.who, up: o.up });
      const lx = (o.chairX || 600) + 60 - k * 330, ly = 330 + k * 60;
      front = dentLamp(t, lx + 240, lx + 70, ly, lampOn, m).replace(/<path d="M[^"]*Z" fill="#fff9d6"[^>]*>/, '') + (o.tray === 0 ? '' : G(1010, 1190, 1, 0, L('M150,340 V40 H0', S, 22) + L('M150,340 V40 H0', '#cfd3e6', 10) + R(-150, -20, 300, 44, 12, '#cfd3e6', 7) + L('M-110,-20 v-70 M-70,-20 v-100 M-30,-20 v-60 M20,-20 v-110 M70,-20 v-50', S, 9) + C(110, -44, 24, '#ff8fc7', 5)));
      if (lampOn) { mid += poly(`M${lx + 20},${ly + 90} L${lx - 160},${ly + 560} L${lx + 300},${ly + 560} L${lx + 150},${ly + 60}Z`, '#fff9d6', .28); glw = gl(lx + 70, ly + 20, 190, 'sgK', .3); }
      if (fgOn) fg = G(1290, 2060, 1, 0, R(-200, -700, 380, 700, 30, dk('#ffffff', .45), 9) + R(-240, -760, 460, 80, 20, dk('#cfd3e6', .4), 9));
      sc.at = { chair: [o.chairX || 600, FL + 320], head: [(o.chairX || 600) - 130 - k * 300, 760 + k * 200], stand: [880, 1700], left: [200, 1700], right: [880, 1700], pearl: [880, 1700], tray: [1010, 1170], window: [220, 520] };
    } else if (a === 'tray') {                         // insert: the tray of instruments (author adds the hand in 'act')
      sc.L.bg = band(Y0, OH, '#a9ddd2') + band(1500, OH, '#8fc7bc') + hl(1500, dk('#8fc7bc', .3), 8);
      mid = sh(560, 1290, 520, 60, .25) + R(90, 500, 900, 760, 60, '#9aa0b8', 10) + R(120, 530, 840, 700, 44, '#dfe6ee', 7) + R(160, 570, 760, 620, 20, '#eaf6ff', 5) + instruments(t, o)
        + G(880, 1150, 1, 0, C(0, 0, 0, 'none', 0)) + G(220, 1330, 1, -4, R(-150, -50, 300, 100, 12, '#fff', 7) + T('DAYS WITHOUT', 0, -10, 28, S, { sw: 0 }) + T('INCIDENT:', -30, 28, 28, S, { sw: 0 }) + T(String(o.days == null ? 0 : o.days), 100, 30, 44, '#e0352f', { sw: 0 }))
        + G(830, 1340, 1, 0, sh(0, 6, 90, 14) + P('M-70,-110 h140 l-16,110 h-108Z', '#fff', 7) + E(0, -110, 70, 16, '#ff8fc7', 6));
      light = [0, 1, 2].map(i => star4(250 + i * 280 + sin(t * 1.3 + i) * 20, 640 + i * 60, max(0, sin(t * 2.2 + i * 2.1)) * .5, '#fff', t * 40)).join('');
      sc.at = { tray: [540, 880], pick: [210 + (o.pick || 0) * 132, 900], stand: [540, 1700] };
      sc.L.mid = mid; sc.L.light = light; return sc;
    } else {                                           // 'pov': flat on your back, looking up at the lamp (author adds faces leaning in, 'act')
      const lid = clamp(o.lids || 0), lx = 540 + sin(t * .7) * 10, ly = 600; let cl = '';
      for (let i = -8; i <= 8; i++) cl += `M${540 + i * 200},${Y0} L${540 + i * 420},${Y1} `; for (let j = 0; j < 9; j++) cl += `M${X0},${-300 + j * j * 34 + j * 120} H${X1} `;
      sc.L.bg = band(Y0, OH, '#eef3ee') + `<path d="${cl}" stroke="#d3dccf" stroke-width="7" fill="none"/>` + G(180, 380, 1, -8, R(-120, -80, 240, 160, 8, '#fff', 7) + T('RELAX', 0, -6, 54, '#3d8c86', { font: 'fun', sw: 0 }) + T('(please)', 0, 42, 30, '#9aa0b8', { font: 'body', sw: 0 })) + P('M820,250 q40,-30 70,0 q30,40 -10,60 q-50,20 -60,-60Z', '#e3e6d6', 0) + R(700, 1500, 420, 120, 20, mixc('#fff3c4', '#ffffff', flick(t, 5, 9) * .5), 8);
      mid = L(`M${lx + 150},${ly - 120} L1300,60`, S, 60) + L(`M${lx + 150},${ly - 120} L1300,60`, '#cfd3e6', 40) + G(lx, ly, 1, sin(t * .7) * 2, C(0, 0, 250, '#cfd3e6', 12) + C(0, 0, 205, lampOn ? '#fffbe6' : '#b9bdc9', 8) + [[-80, -70], [80, -70], [-80, 80], [80, 80]].map(q => C(q[0], q[1], 56, lampOn ? '#fff' : '#9aa0b8', 6)).join('') + R(-30, 236, 60, 70, 12, '#9aa0b8', 7));
      if (lampOn) glw = gl(lx, ly, 620 + sin(t * 3) * 14, 'sgK', .55);
      sc.L.fg = lid > 0 ? `<path d="M${X0},${Y0} H${X1} V${f(-200 + lid * 1180)} Q540,${f(-420 + lid * 1180)} ${X0},${f(-200 + lid * 1180)}Z M${X0},${Y1} H${X1} V${f(2120 - lid * 1180)} Q540,${f(2340 - lid * 1180)} ${X0},${f(2120 - lid * 1180)}Z" fill="#15131f"/>` : '';
      sc.depth.fg = 0; sc.at = { lamp: [lx, ly], left: [200, 2250], right: [900, 2250], stand: [540, 2300] };
      sc.L.mid = mid; sc.L.glow = glw; return sc;
    }
    sc.L.bg = bg; sc.L.mid = mid; sc.L.glow = glw; sc.L.fg = fg; sc.L.light = light; sc.L.front = front;
    return sc;
  }

  // =====================================================================================================
  // WAITING ROOM — warm stripes, blue floor, the fish tank. Angles: tv, seats, reception
  // =====================================================================================================
  const fishTank = (t, x, y, w = 330, h = 240) => { const id = 'ft' + Math.round(x); return `<clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12"/></clipPath>` + R(x, y, w, h, 16, '#7fd8ff', 8) + `<g clip-path="url(#${id})">` + box(x, y + h - 34, w, 34, '#e8d29a') + P(`M${x + w * .62},${y + h - 30} v-70 h14 v-22 h18 v22 h20 v-34 h18 v34 h14 v70Z`, '#b9a6d9', 4)
    + [0, 1].map(i => P(`M${x + 40 + i * 50},${y + h - 30} q${f(-16 + sin(t * 1.5 + i) * 10)},-60 0,-120 q${f(16 + sin(t * 1.5 + i) * 10)},60 0,120Z`, '#4f9d5a', 4)).join('')
    + [0, 1, 2, 3].map(i => { const sp = 34 + i * 13, span = w - 90, k = ((t * sp + i * 110) % (span * 2)), fwd = k < span, fx = x + 30 + (fwd ? k : span * 2 - k), fy = y + 50 + i * 42 + sin(t * 2 + i) * 10; return G(fx, fy, [fwd ? 1 : -1, 1], 0, P('M0,0 q24,-18 48,0 q-24,18 -48,0Z M0,0 l-18,-14 v28Z', ['#ff9f1c', '#ff5d5d', '#ffd23f', '#b07fd0'][i], 4) + C(36, -3, 3, S, 0)); }).join('')
    + [0, 1, 2, 3].map(i => C(x + w - 40 + sin(t * 3 + i) * 5, y + h - 20 - ((t * 60 + i * 50) % (h - 30)), 5 + i, 'none', 4)).join('') + '</g>' + L(`M${x + 24},${y + 70} l50,-50`, 'rgba(255,255,255,.6)', 10) + R(x, y, w, h, 16, 'none', 8) + R(x - 10, y - 18, w + 20, 26, 8, '#2c2a3a', 6); };
  const waitChair = (x, y, col = '#e0705a') => G(x, y, 1, 0, sh(0, 4, 110, 12) + L('M-80,0 V-180 M80,0 V-180', S, 14) + L('M-80,0 V-180 M80,0 V-180', '#cfd3e6', 6) + R(-100, -470, 200, 250, 30, col, 8) + R(-110, -230, 220, 56, 18, mixc(col, '#ffffff', .15), 8));
  function waitingRoom(t, o = {}) {
    const a = o.angle || 'tv', m = tmOf(o, 'noon'), sc = new Scene('waitingRoom', a), id = 'wr' + a, FL = 1340, fgOn = o.fg == null ? 1 : o.fg, ck = o.clock || m.clock, num = o.number == null ? 3 : o.number;
    if (o.time) interiorGrade(sc, m, o);
    sc.defs += wallpaper(id, '#f1d9b5', '#ecd2aa');
    sc.L.floor = tilesFloor(FL, '#8fb7c9', '#84adc0', 'check', 180);
    let bg = wall(FL, `url(#${id})`) + topShade(500, .22) + baseboard(FL, '#c9a878'), mid = '', glw = '', fg = '', light = '', front = '';
    const sign = (x, y, s = 1) => G(x, y, s, 0, R(-250, -52, 500, 92, 18, '#3d8c86', 8) + T('WAITING ROOM', 0, 14, 54, '#fff', { sw: 0 }));
    const serving = (x, y) => G(x, y, 1, 0, R(-110, -70, 220, 140, 12, '#2c2a3a', 7) + T('NOW SERVING', 0, -30, 26, '#fff', { sw: 0 }) + T(String(num).padStart(2, '0'), 0, 46, 70, '#ff5d5d', { sw: 0, extra: `opacity="${t % 1.4 < .7 ? 1 : .75}"` }));
    const cooler = (x) => G(x, FL, 1, 0, sh(0, 4, 80, 12) + R(-56, -260, 112, 260, 10, '#f4f6fb', 7) + R(-46, -420, 92, 170, 30, '#9bdcff', 7, 'opacity=".9"') + R(-30, -200, 24, 30, 4, '#3d8bf0', 4) + R(6, -200, 24, 30, 4, '#e0352f', 4) + [0, 1].map(i => C(-14 + i * 26, -280 - ((t * 50 + i * 60) % 120), 6 + i * 2, 'none', 4, `opacity="${(t % 5) < 1.5 ? 1 : 0}"`)).join(''));
    const drDoor = (x, op = 0) => { const dw = 240 * (1 - clamp(op) * .8); return L(`M${x - 10},${FL} V350 H${x + 250} V${FL}`, S, 30) + L(`M${x - 10},${FL} V350 H${x + 250} V${FL}`, '#8a5e3c', 16) + box(x, 360, 240, FL - 360, op > 0 ? '#cdeee6' : '#8a5e3c') + G(x, 0, 1, 0, R(0, 360, dw, FL - 360, 4, '#f4f1e8', 8) + R(dw * .16, 430, dw * .68, 330, 8, '#cfeef5', 6) + G(dw * .5, 600, [dw / 240, 1], 0, T('DR.', 0, -40, 40, '#3d8c86', { sw: 0 }) + T('PEARL', 0, 6, 40, '#3d8c86', { sw: 0 }) + tooth(0, 110, .36)) + C(dw * .84, 880, 16, '#ffd23f', 6))
      + (o.drill ? [0, 1, 2].map(i => L(`M${x - 40 - i * 30},${800 + i * 70} q-14,-14 0,-28 q14,-14 0,-28`, S, 6, `opacity="${f2(.3 + .7 * abs(sin(t * 20 + i)))}"`)).join('') : ''); };
    if (a === 'tv') {
      bg += sign(540, 330) + (o.tv ? G(540, 820, 1, 0, R(-200, -250, 400, 250, 18, '#2c2a3a', 8) + tvScreen(-180, -232, 360, 214, t, 1, 'news')) : '') + (o.clockWall === 0 ? '' : clock(900, 560, 54, ck, t)) + (o.serving === 0 ? '' : serving(180, 600));
      mid = fishTank(t, 60, 1010) + R(40, 1250, 370, 90, 8, '#8a5e3c', 8) + sh(1000, 1344, 90, 12) + plant(1000, 1340, 1.2, t) + (o.cooler ? cooler(840) : '');
      if (o.tv) glw = gl(540, 700, 380, 'sgT', .14 + flick(t, 4, 9) * .05);
      if (fgOn) fg = G(1180, 2010, 1, 0, R(-190, -560, 360, 330, 40, dk('#e0705a', .4), 9));
      sc.at = { stand: [540, 1700], left: [300, 1700], right: [800, 1700], tank: [225, 1130], tv: [540, 700], seat: [540, 1560], sign: [540, 330] };
    } else if (a === 'seats') {
      bg += G(250, 500, 1, -2, R(-130, -170, 260, 340, 8, '#fff', 7) + G(0, -20, 1, 0, tooth(0, 10, 1) + L('M-44,-70 l30,14 M44,-70 l-30,14', S, 8)) + T('FLOSS', 0, 100, 50, '#e0352f', { font: 'fun', sw: 0 }) + T('OR ELSE', 0, 146, 38, S, { font: 'fun', sw: 0 })) + clock(540, 420, 60, ck, t) + (o.serving === 0 ? '' : serving(540, 640)) + drDoor(780, o.door || 0);
      mid = [140, 370, 600].map((x, i) => waitChair(x, FL + 40, ['#e0705a', '#5a8fd0', '#e0b040'][i])).join('') + G(920, FL + 220, 1, 0, sh(0, 4, 150, 16) + R(-140, -130, 280, 26, 8, '#8a5e3c', 7) + L('M-110,-104 V0 M110,-104 V0', S, 14) + [0, 1, 2].map(i => G(-30 + i * 14, -130 - i * 14, 1, i * 7 - 6, R(-70, -14, 140, 14, 3, ['#ff8fc7', '#7fd8ff', '#ffd23f'][i], 5))).join(''))
        + G(240, FL + 360, 1, 0, sh(0, 4, 110, 12) + R(-100, -24, 200, 24, 8, '#ffd23f', 6) + L('M-80,-24 q40,-150 80,-40 q40,110 80,40', S, 7) + C(-50, -100, 14, '#e0352f', 4) + C(0, -70, 14, '#3d8bf0', 4) + C(46, -40, 14, '#9be564', 4));
      if (fgOn) fg = G(-70, 2060, 1.7, 0, plant(0, 0, 1, t));
      sc.at = { stand: [540, 1700], left: [300, 1700], right: [700, 1700], seat1: [140, FL + 20], seat2: [370, FL + 20], seat3: [600, FL + 20], door: [900, FL], table: [920, 1420] };
    } else {                                           // 'reception': the front desk
      bg += G(330, 520, 1, 0, R(-250, -160, 500, 320, 12, '#fff8e8', 8) + [0, 1, 2].map(r => Array.from({ length: 9 }, (_, i) => R(-226 + i * 50, -136 + r * 96, 38, 80, 4, ['#e0705a', '#5a8fd0', '#e0b040', '#7fb86a', '#b07fd0'][(i * 3 + r) % 5], 4)).join('') + L(`M-250,${-52 + r * 96} h500`, S, 6)).join(''))
        + G(540, 290, .9, 0, R(-280, -52, 560, 100, 18, '#3d8c86', 8) + tooth(-220, 20, .34) + T('SMILE CLINIC', 34, 16, 56, '#fff', { sw: 0 })) + clock(700, 520, 52, ck, t) + drDoor(790, o.door || 0);
      front = sh(400, FL + 6, 440, 20) + R(-20, 1080, 760, 300, 16, '#f4f1e8', 8) + R(-50, 1040, 820, 60, 16, '#8a5e3c', 8) + L('M60,1150 v200 M240,1150 v200 M420,1150 v200 M600,1150 v200', '#d9d4c7', 8)
        + G(600, 1040, 1, 0, E(0, -6, 46, 12, '#8a6a4a', 5) + P('M-36,-10 q0,-50 36,-50 q36,0 36,50Z', '#ffd23f', 6) + C(0, -64, 9, '#ffd23f', 5))
        + G(130, 1040, 1, 0, P('M-56,0 q-14,-120 16,-130 h80 q30,10 16,130Z', '#dff4ff', 7, 'opacity=".85"') + [[-20, -40, '#ff5d5d'], [14, -60, '#9be564'], [30, -28, '#7fd8ff'], [-6, -84, '#ffd23f']].map(q => L(`M${q[0]},${q[1]} l8,-70`, '#fff', 5) + C(q[0] + 8, q[1] - 76, 15, q[2], 4)).join('') + R(-50, -30, 100, 26, 4, '#fff', 4) + T('SUGAR FREE', 0, -11, 14, '#e0352f', { sw: 0 }))
        + G(360, 1040, 1, -6, R(-70, -16, 140, 16, 4, '#c98b4a', 6) + R(-58, -24, 116, 10, 2, '#fff', 4) + L('M70,-10 q40,-30 60,0', S, 4));
      mid = (o.monitor === 0 ? '' : G(250, 1050, 1, 0, R(-90, -160, 180, 120, 10, '#2c2a3a', 7) + box(-76, -148, 152, 96, mixc('#9fd9ff', '#dff4ff', flick(t, 3, 5) * .5)) + R(-12, -40, 24, 40, 4, '#2c2a3a', 5)));
      if (fgOn) fg = G(1180, 2060, 1.7, 0, plant(0, 0, 1, t));
      sc.at = { stand: [540, 1720], desk: [330, 1640], behind: [380, 1560], bell: [600, 1000], jar: [130, 960], door: [910, FL], left: [300, 1720], right: [820, 1720] };
    }
    sc.L.bg = bg; sc.L.mid = mid; sc.L.glow = glw; sc.L.fg = fg; sc.L.light = light; sc.L.front = front;
    return sc;
  }

  // =====================================================================================================
  // CAFÉ TERRACE — sand facade, teal awning, string lights. Angles: wide, table, toStreet, toDoor
  // =====================================================================================================
  const cafeTable = (t, o = {}) => { const wilt = o.wilt || 0, x = o.x == null ? 540 : o.x, cups = o.cups || [1, 1], hot = o.steam == null ? 1 : o.steam;
    const cup = (cx, k) => G(cx, 1420, 1, 0, E(0, 8, 76, 16, '#fff', 6) + P('M-46,-56 h92 q0,60 -46,62 q-46,-2 -46,-62Z', '#fff', 7) + P('M46,-44 q36,0 30,22 q-6,20 -32,16', 'none', 7) + E(0, -56, 42, 10, '#7a4a2a', 5) + (hot ? steamUp(t + k, 0, -70, 1, 0, '#fff', 110, .8) : ''));
    return G(x - 540, 0, 1, 0, E(540, 1470, 470, 80, 'rgba(0,0,0,.2)', 0) + R(510, 1440, 60, 480, 10, '#8a6a4a', 8) + E(540, 1440, 440, 74, '#fff8e8', 9) + E(540, 1432, 400, 56, '#fffdf6', 0)
      + (o.flower === 0 ? '' : G(540, 1400, 1, 0, R(-34, -100, 68, 100, 14, '#7fd8ff', 7) + G(0, -100, 1, wilt * 62, L('M0,0 Q-10,-70 0,-150', S, 14) + L('M0,0 Q-10,-70 0,-150', '#4f9d5a', 8) + G(0, -150, 1 - wilt * .15, 0, [0, 72, 144, 216, 288].map(q => G(0, 0, 1, q + t * 6 * (1 - wilt), E(0, -34, 20, 30, wilt > .5 ? '#c9a46a' : '#ff8fc7', 5))).join('') + C(0, 0, 18, '#ffd23f', 5)))))
      + (cups[0] ? cup(300, 0) : '') + (cups[1] ? cup(780, .5) : '')); };
  const cafeChair = (x, s = 1, col = '#b3312e') => G(x, 1640, s, 0, R(-130, -520, 260, 300, 40, col, 8) + L('M-60,-470 v200 M0,-470 v200 M60,-470 v200', 'rgba(0,0,0,.2)', 9) + R(-150, -240, 300, 50, 16, mixc(col, '#ffffff', .12), 8));
  const pigeon = (t, x, y, i = 0) => { const pk = max(0, sin(t * 3 + i * 2.3)) > .8 ? 1 : 0, hop = abs(sin(t * 5 + i)) * (sin(t * .7 + i) > .5 ? 6 : 0); return G(x + sin(t * .5 + i * 3) * 30, y - hop, .8, 0, sh(0, 2, 40, 6) + E(0, -30, 40, 26, '#9aa0b8', 5) + P('M-36,-32 l-30,10 l30,6Z', '#7d8298', 4) + G(26, -48, 1, pk * 50, C(0, -8, 17, '#8a92a8', 5) + P('M14,-8 l16,4 l-16,6Z', '#f2a33a', 3) + C(5, -12, 3, S, 0)) + L('M-6,-6 v10 M8,-6 v10', '#e0705a', 4)); };
  const stringLights = (t, x0, x1, y, sag, n, on = 1) => L(`M${x0},${y} Q${(x0 + x1) / 2},${y + sag * 2} ${x1},${y}`, S, 5) + Array.from({ length: n }, (_, i) => { const k = (i + .5) / n; return C(lerp(x0, x1, k), y + sag * 2 * 2 * k * (1 - k) + 14, 14, !on ? '#d9d4c7' : sin(t * 3 + i * 1.7) > 0 ? '#fff3a6' : '#ffb52e', 4); }).join('');
  const parasolTable = (t, x, y, s, col = '#e0705a') => G(x, y, s, 0, sh(0, 4, 150, 16) + L('M0,0 V-520', S, 14) + L('M0,0 V-520', '#8a6a4a', 6) + E(0, -170, 130, 26, '#fff8e8', 7) + L('M0,-170 V0', S, 12) + P('M-230,-470 q230,-170 460,0 q-58,-30 -115,0 q-58,-30 -115,0 q-58,-30 -115,0 q-58,-30 -115,0Z', col, 7) + L('M-115,-470 Q-60,-560 0,-596 M115,-470 Q60,-560 0,-596', dk(col, .25), 6));
  function cafe(t, o = {}) {
    const a = o.angle || 'wide', m = tmOf(o, 'noon'), night = m === TM.night, sc = new Scene('cafe', a), FL = 1300, fgOn = o.fg == null ? 1 : o.fg, lit = m.lit > 0, op = clamp(o.door || 0), ppl = o.people == null ? 2 : o.people;
    sc.grade = m.grade; let mid = '', glw = '', fg = '', light = '';
    const floorC = () => band(FL - 80, OH, '#d9c7a6') + hl(FL) + `<path d="${rowsY(FL, 90, 1.12).slice(1).map(y => `M${X0},${f(y)} H${X1}`).join(' ')}" stroke="#c9b48e" stroke-width="5"/>`;
    const facade = () => { const bar = sin(t * .4) * 60;
      return R(X0, 620, OW, 700, 0, '#f3d9b0', 9) + glass(90, 760, 420, 430, m, (lit ? '' : box(90, 760, 420, 430, '#b9dfe8')) + G(250 + bar, 1190, .5, 0, R(-70, -420, 140, 320, 50, '#5a4a6a', 0) + C(0, -480, 70, '#5a4a6a', 0)) + box(90, 1090, 420, 100, '#6a4a3a') + R(380, 1010, 90, 80, 10, '#cfd3e6', 5) + steamUp(t, 425, 1000, 2, 30, '#fff', 90, .7))
        + T('CAFÉ', 300, 1000, 110, '#b3312e', { font: 'fun', sw: 0, extra: 'opacity=".85"' }) + box(640, 760, 300, 540, lit ? '#ffe9a0' : '#5a3a2a') + G(640, 0, 1, 0, R(0, 760, 300 * (1 - op * .8), 560, 8, '#7a4a2a', 8) + R(40 * (1 - op * .8), 800, 220 * (1 - op * .8), 240, 6, lit ? '#ffe9a0' : '#cfeef5', 6) + C(40 * (1 - op * .8), 1100, 14, '#ffd23f', 5)) + R(640, 760, 300, 560, 8, 'none', 8)
        + G(1010, 900, 1, 0, R(-56, -110, 112, 220, 8, '#2c2a3a', 7) + T('TODAY', 0, -60, 26, '#fff', { sw: 0 }) + L('M-36,-36 h72', '#ffd23f', 4) + T('COFFEE', 0, 0, 24, '#ffd23f', { sw: 0 }) + T('CAKE', 0, 36, 24, '#ff8fc7', { sw: 0 }) + T('HOPE', 0, 72, 24, '#9be564', { sw: 0 }))
        + P(`M${X0},520 H${X1} l20,150 H${X0}Z`, '#3d8c86', 9) + Array.from({ length: 30 }, (_, i) => `<path d="M${X0 + 120 + i * 160},520 h80 l4,150 h-88Z" fill="#fff"/>`).join('') + Array.from({ length: 48 }, (_, i) => `<path d="M${X0 + 20 + i * 97},670 q48,60 97,0" fill="${i % 2 ? '#fff' : '#3d8c86'}" stroke="${S}" stroke-width="7"/>`).join('')
        + [0, 1080, -1080].map(dx => stringLights(t, dx, dx + 1080, 560, 40, 9, 1)).join('')
        + [-80, 580, 1160].map((x, i) => G(x, 690, 1, sin(t * 1.1 + i) * 3, L('M0,0 v70', S, 5) + P('M-50,70 h100 q-6,60 -50,60 q-44,0 -50,-60Z', '#c9623f', 6) + C(-30, 62, 22, '#ff8fc7', 5) + C(4, 52, 24, '#ffd23f', 5) + C(34, 64, 20, '#ff5d5d', 5) + C(-8, 76, 16, '#4f9d5a', 0))).join(''); };
    if (a === 'wide' || a === 'table') {
      sc.L.sky = skyL(t, m, { hz: 900, sunX: 170, sunY: 330, clouds: 4, cloudY: 380 });
      sc.L.far = cityL(t, m, 640, 31, 100, 300);
      sc.L.floor = floorC();
      const k = a === 'table' ? 1.3 : 1, tf = s => k === 1 ? s : G(540 - 430 * k, FL - FL * k, k, 0, s);
      sc.L.bg = tf(facade());
      mid = sh(60, 1334, 80, 12) + plant(60, 1330, 1.1, t) + sh(1030, 1334, 80, 12) + plant(1030, 1330, 1.1, t + 1) + (a === 'wide' ? parasolTable(t, -420, 1420, 1, '#e0705a') + parasolTable(t, 1500, 1420, 1, '#ffd23f') : '') + Array.from({ length: o.pigeons == null ? 1 : o.pigeons }, (_, i) => pigeon(t, 880 + i * 90, 1390 + i * 40, i)).join('');
      if (lit) glw = gl(300 * k, 980, 440, 'sgW', .5) + gl(790, 1000, 380, 'sgW', .4) + [0, 1, 2, 3].map(i => gl(130 + i * 270, 600, 120, 'sgW', .3)).join('');
      if (fgOn) fg = G(-110, 2060, 1.8, 0, plant(0, 0, 1, t + 2));
      sc.bounds = [-700, -260, 1780, 2240];
      sc.at = { stand: [540, 1640], left: [290, 1640], right: [790, 1640], chairL: [290, 1640], chairR: [790, 1640], table: [540, 1440], door: [790, 1300], behind: [540, 1560], window: [300, 975], flower: [540, 1250], cupL: [300, 1380], cupR: [780, 1380] };
    } else if (a === 'toStreet') {                     // from the café out to the street (behind whoever sits on the right)
      sc.depth.far = .7;
      sc.L.sky = skyL(t, m, { hz: 1000, sunX: 820, sunY: 300, clouds: 5, cloudY: 250 });
      let far = G(-260, 1100 - 1300 * .72, .72, 0, facades(t, m, {})) + band(1100, 70, '#d9d4c7') + hl(1100, S, 6) + band(1170, OH, '#565a6e') + hl(1170, S, 6) + `<path d="M${X0},1230 H${X1}" stroke="#f4f1e8" stroke-width="12" stroke-dasharray="90 80"/>`;
      for (let i = 0; i < ppl; i++) { const dir = i % 2 ? -1 : 1, kx = ((t * (80 + i * 26) + hash(i, 6) * 2600) % 2600); far += walker(dir > 0 ? -800 + kx : 1800 - kx, 1150, .5, t, i + 4, dir); }
      if (o.traffic !== 0) far += car(-1000 + (((t + 1) % 7) / 7) * 3200, 1270, .85, '#e0705a', t, 1, lit) + car(2200 - ((t % 9.5) / 9.5) * 3400, 1330, .9, '#5a8fd0', t, -1, lit);
      sc.L.far = far;
      sc.L.floor = floorC();
      sc.L.bg = tree(-120, 1300, 1.5, t, 1) + tree(1150, 1300, 1.6, t, 2, '#5aa86a') + lampPost(700, m, t) + leaves(t, 800, 500, 500, 800, 5, '#e8a23a', 3)
        + Array.from({ length: 8 }, (_, i) => G(-500 + i * 300, 1300, 1, 0, sh(0, 4, 130, 12) + R(-130, -110, 260, 110, 10, '#8a5e3c', 8) + L('M-130,-60 h260', '#74492c', 6) + [-90, -45, 0, 45, 90].map((q, j) => G(q, -110, 1, sin(t * 1.4 + i + j) * 5, P('M0,0 Q-22,-50 0,-100 Q22,-50 0,0Z', j % 2 ? '#4f9d5a' : '#63b56c', 5) + (j % 2 ? '' : C(0, -100, 15, ['#ff8fc7', '#ffd23f', '#ff5d5d'][(i + j) % 3], 4)))).join(''))).join('');
      mid = parasolTable(t, 150, 1420, 1, '#3d8c86') + pigeon(t, 820, 1420, 2);
      if (m.lamps) glw = gl(700, 700, 300, 'sgW', .5);
      if (fgOn) fg = stringLights(t, -400, 1500, -160, 90, 16, 1);
      sc.bounds = [-500, -260, 1580, 2240];
      sc.at = { stand: [540, 1640], left: [290, 1640], right: [790, 1640], table: [540, 1440], street: [540, 1150] };
    } else {                                           // 'toDoor': along the facade toward the door (behind whoever sits on the left)
      sc.L.sky = skyL(t, m, { hz: 900, sunX: 200, sunY: 300, clouds: 3, cloudY: 330 });
      sc.L.far = cityL(t, m, 700, 33, 100, 300);
      sc.L.floor = floorC();
      sc.L.bg = `<g transform="matrix(1.25 -.2 0 1.25 -330 -200)">${facade()}</g>` + box(X0, FL - 30, OW, 30, '#d9c7a6') + hl(FL);
      mid = `<g transform="translate(40 0)">` + sh(1000, 1334, 80, 12) + plant(1000, 1330, 1.2, t) + `</g>` + G(180, 1300, 1, 0, sh(0, 4, 90, 12) + P('M-60,0 l20,-230 h80 l20,230Z', '#2c2a3a', 7) + T('OPEN', 0, -160, 30, '#9be564', { sw: 0 }) + T('ISH', 0, -120, 30, '#fff', { sw: 0 }) + L('M-24,-90 h48 M-24,-60 h48', '#cfd3e6', 5)) + pigeon(t, 380, 1400, 1);
      if (lit) glw = gl(700, 900, 460, 'sgW', .3);
      if (fgOn) fg = G(1200, 2060, 1.8, 0, plant(0, 0, 1, t + 2));
      sc.at = { stand: [540, 1640], left: [290, 1640], right: [790, 1640], table: [540, 1440], door: [870, 1300], board: [180, 1100] };
    }
    sc.L.mid = mid; sc.L.glow = glw; sc.L.fg = fg; sc.L.light = light;
    return sc;
  }

  // =====================================================================================================
  // DANCE STUDIO — peach walls, honey floor, a wall of mirrors with a barre. One long room (x -900 .. 2100): the piano corner and the
  // window on the left, the mirrors in the middle, the bench with the boombox, the fern and the door on the right. Angles: mirror, piano, door
  // =====================================================================================================
  // upright piano, origin at the middle of its feet (about 460 wide, 450 tall). o.lid 0..1 (key lid open), o.tick: metronome on top swings with t
  const studioPiano = (t = 0, o = {}) => { const wood = '#6b4226', wood2 = '#7d5030', tk = o.tick === 0 ? 0 : sin(t * 5.86) * 24;
    return sh(0, 6, 260, 26, o.shadow == null ? .22 : o.shadow) + R(-214, -60, 30, 60, 6, wood, 7) + R(184, -60, 30, 60, 6, wood, 7) + R(-220, -430, 440, 380, 10, wood, 8) + R(-196, -404, 392, 150, 8, wood2, 6)
      + L('M-150,-372 h300 M-150,-340 h300 M-150,-308 h210', dk(wood2, .25), 6) + R(-90, -396, 180, 110, 4, '#fff8e8', 5) + L('M-66,-368 h132 M-66,-344 h132 M-66,-320 h80', '#8a8fb0', 4) + [0, 1, 2, 3].map(i => E(-50 + i * 34, -356 + (i % 2) * 22, 7, 5, S, 0)).join('')
      + R(-236, -262, 472, 62, 8, wood2, 8) + box(-214, -252, 428, 34, '#fffdf6') + Array.from({ length: 13 }, (_, i) => `<path d="M${f(-214 + (i + 1) * 30.6)},-252 v34" stroke="${S}" stroke-width="3"/>`).join('')
      + Array.from({ length: 13 }, (_, i) => i % 7 === 2 || i % 7 === 6 ? '' : box(-214 + (i + 1) * 30.6 - 9, -252, 18, 21, S)).join('') + R(-214, -252, 428, 34, 0, 'none', 5)
      + R(-232, -452, 464, 30, 8, wood2, 8) + R(-40, -30, 26, 14, 5, '#ffd23f', 4) + R(14, -30, 26, 14, 5, '#ffd23f', 4)
      + (o.metronome === 0 ? '' : G(120, -452, 1, 0, P('M-26,0 h52 l-12,-84 h-28Z', '#c98b4a', 5) + G(0, -8, 1, tk, L('M0,0 V-70', S, 5) + R(-8, -52, 16, 14, 3, '#cfd3e6', 3))))
      + (o.trophy === 0 ? '' : trophy(-130, -452, .42)); };
  // cassette boombox, origin at the middle of its base (about 250 wide). on: reels turn and the speakers thump
  const boombox = (t = 0, on = 0, s = 1) => { const th = on ? 1 + .06 * abs(sin(t * 8.8)) : 1, a = on ? t * 200 : 20; return G(0, 0, s, 0, sh(0, 4, 130, 12) + L('M-70,-132 q70,-60 140,0', S, 16) + L('M-70,-132 q70,-60 140,0', '#cfd3e6', 7)
      + R(-124, -132, 248, 132, 16, '#e0352f', 7) + [-74, 74].map(x => G(x, -58, th, 0, C(0, 0, 40, '#2c2a3a', 6) + C(0, 0, 16, '#5b5870', 4))).join('') + R(-28, -108, 56, 38, 6, '#2c2a3a', 5) + [-12, 12].map(x => G(x, -89, 1, a, C(0, 0, 8, '#fff', 3) + L('M-6,0 H6', S, 2.5))).join('')
      + [-18, 0, 18].map((x, i) => R(x - 6, -62, 12, 14, 3, i === 1 && on ? '#9be564' : '#ffd23f', 3)).join('') + R(-30, -34, 60, 12, 4, '#2c2a3a', 3)); };
  // the fern. lean: degrees away from the smell, wilt 0..1
  const studioFern = (t, lean = 0, wilt = 0, s = 1) => G(0, 0, s, 0, sh(0, 4, 90, 12) + P('M-64,0 h128 l-18,-120 h-92Z', '#c9623f', 7) + L('M-74,-120 h148', S, 16) + L('M-74,-120 h148', '#e07a52', 8)
    + [-64, -38, -14, 12, 36, 62].map((a, i) => G(0, -122, [1, 1 - wilt * .12], a * (1 + wilt * .9) + lean + sin(t * 1.3 + i) * 3 * (1 - wilt), P(`M0,0 Q${-34 + wilt * 20},-150 ${wilt * 60},${f(-300 + wilt * 150)} Q${34 + wilt * 30},-150 0,0Z`, wilt > .5 ? (i % 2 ? '#9a9a4a' : '#a8a655') : (i % 2 ? '#4f9d5a' : '#63b56c'), 7) + L(`M0,-10 Q0,-140 ${wilt * 50},${f(-270 + wilt * 140)}`, '#3d7d48', 5))).join(''));
  function studio(t, o = {}) {
    const a = o.angle || 'mirror', m = tmOf(o, 'noon'), sc = new Scene('studio', a), id = 'st' + m.name, FL = 1300, fgOn = o.fg == null ? 1 : o.fg, ck = o.clock || m.clock;
    const on = interiorGrade(sc, m, o), play = o.music ? 1 : 0, fog = clamp(o.fog || 0), MX = 60, MW = 1000, MY = 390, MH = 800, WN = [-650, 300, 330, 390], dOp = clamp(o.door || 0), D = [1700, 380, 300, FL - 380];
    sc.bounds = [-900, -260, 2150, 2240];
    sc.defs += wallpaper(id, '#f6d6b6', '#f3cfac', 160) + `<linearGradient id="stMir" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#eaf3f6"/><stop offset=".72" stop-color="#d6e7ee"/><stop offset=".73" stop-color="#e9cfa2"/><stop offset="1" stop-color="#dcb983"/></linearGradient><clipPath id="stMirC"><rect x="${MX}" y="${MY}" width="${MW}" height="${MH}"/></clipPath>`;
    sc.L.sky = skyL(t, m, { hz: 760, sunX: -470, sunY: 400, clouds: 4, cloudY: 360 });
    sc.L.far = cityL(t, m, 720, 9, 60, 230) + (dOp > 0 ? box(D[0], D[1], D[2], D[3], '#e6c79a') + box(D[0], 1100, D[2], 200, '#b08a5e') + gl(D[0] + 150, 700, 380, 'sgW', .5) : '');
    sc.L.floor = planks(FL, '#dba465', '#c88d4f') + shaft(WN[0], WN[0] + WN[2], FL, WN[0] + 190, WN[0] + WN[2] + 520, 1900, m.shaft, m.shaftO * 1.5) + shaft(MX + 40, MX + MW - 40, FL, MX - 80, MX + MW + 80, 1560, '#ffffff', .1);
    // the wall
    let bg = wall(FL, `url(#${id})`, dOp > 0 ? [WN, D] : [WN]) + box(X0, FL - 150, D[0] - X0, 150, '#e9b98f') + box(D[0] + D[2], FL - 150, X1 - D[0] - D[2], 150, '#e9b98f') + `<path d="M${X0},${FL - 150} H${D[0]} M${D[0] + D[2]},${FL - 150} H${X1}" stroke="#c98b5a" stroke-width="6"/>` + topShade(520, .2) + baseboard(FL, '#b0703c') + box(X0, Y0, 940, OH, '#e2bb97') + L(`M-760,${Y0} V${FL}`, '#c98b5a', 8);
    bg += winFrame(...WN) + R(WN[0] - 16, WN[1] + WN[3], WN[2] + 32, 26, 6, '#fff8e8', 7);
    // the mirror wall: five panes, the room reflected (the far wall, its two windows, the floor), sheen, optional reflection and fog
    bg += R(MX - 14, MY - 14, MW + 28, MH + 28, 8, '#b0703c', 8) + box(MX, MY, MW, MH, 'url(#stMir)') + `<g clip-path="url(#stMirC)">`
      + [0, 1].map(i => box(MX + 190 + i * 430, MY + 80, 190, 250, '#ffffff', 'opacity=".55"') + L(`M${MX + 285 + i * 430},${MY + 80} v250 M${MX + 190 + i * 430},${MY + 205} h190`, '#d6e7ee', 6)).join('')
      + (o.mirror || '') + [0, 1, 2, 3, 4].map(i => poly(`M${MX + i * 200 + 30},${MY} l50,0 l-110,${MH} l-50,0Z`, '#fff', .2) + poly(`M${MX + i * 200 + 110},${MY} l18,0 l-110,${MH} l-18,0Z`, '#fff', .16)).join('')
      + (fog > 0 ? E(o.fogX == null ? 540 : o.fogX, MY + 420, 330 * (.4 + .6 * fog), 300 * (.4 + .6 * fog), '#fff', 0, `opacity="${f2(.75 * fog)}" filter="url(#soft)"`) : '') + '</g>'
      + [1, 2, 3, 4].map(i => `<path d="M${MX + i * 200},${MY} v${MH}" stroke="${S}" stroke-width="5"/>`).join('') + R(MX, MY, MW, MH, 0, 'none', 7);
    // the mirror ball throws slow spots of light across the wall
    bg += Array.from({ length: 9 }, (_, i) => { const k = ((t * .06 + i / 9) % 1), x = -700 + k * 2700, y = 260 + hash(i, 3) * 760 + sin(k * 9 + i) * 30; return E(x, y, 26, 18, '#fff', 0, `opacity="${f2(.34 * sin(k * PI))}"`); }).join('');
    // left of the mirrors: the recital poster. right: the clock, the timetable, the door
    bg += G(-170, 640, 1, -2, R(-130, -180, 260, 360, 8, '#fff', 7) + box(-112, -162, 224, 240, '#ff8fc7') + G(0, -40, 1, 0, C(0, -70, 24, S, 0) + L('M0,-46 V30 M0,-20 L-56,-64 M0,-20 L52,-48 M0,30 L-40,96 M0,30 L56,70', S, 14)) + T('RECITAL', 0, 128, 50, '#e0357a', { font: 'fun', sw: 0 }) + T('SOON', 0, 164, 30, S, { font: 'fun', sw: 0 }))
      + clock(1290, 470, 62, ck, t) + G(1290, 760, 1, 2, R(-150, -120, 300, 240, 8, '#c98b4a', 8) + box(-134, -104, 268, 208, '#d9a86a') + R(-110, -84, 130, 96, 4, '#fff', 4) + L('M-92,-58 h94 M-92,-36 h94 M-92,-14 h60', '#8a8fb0', 5) + R(36, -90, 86, 110, 4, '#fff3a6', 4) + T('12:00', 79, -44, 26, '#e0352f', { sw: 0 }) + heart(79, -8, .2, '#e0357a') + R(-104, 30, 200, 56, 4, '#dff4ff', 4) + L('M-86,50 h160 M-86,68 h110', '#5a8fd0', 5) + C(-110, -84, 8, '#e0352f', 3) + C(122, -90, 8, '#3d8bf0', 3));
    bg += L(`M${D[0] - 12},${FL} V${D[1] - 12} H${D[0] + D[2] + 12} V${FL}`, S, 34) + L(`M${D[0] - 12},${FL} V${D[1] - 12} H${D[0] + D[2] + 12} V${FL}`, '#8a5e3c', 20)
      + G(D[0], 0, 1, 0, R(0, D[1], D[2] * (1 - dOp * .8), D[3], 4, '#3d8c86', 8) + R(D[2] * (1 - dOp * .8) * .14, D[1] + 60, D[2] * (1 - dOp * .8) * .72, 300, 8, '#bfe6de', 6) + C(D[2] * (1 - dOp * .8) * .84, D[1] + 500, 18, '#ffd23f', 6)
        + G(D[2] * (1 - dOp * .8) * .5, D[1] + 430, [1 - dOp * .8, 1], sin(t * 1.4) * 2, R(-96, -34, 192, 68, 8, '#fff', 5) + T('STUDIO 2', 0, 13, 36, '#3d8c86', { sw: 0 })))
      + G(D[0] + 150, D[1] - 70, 1, 0, R(-70, -30, 140, 56, 8, '#1f6b4a', 6) + T('EXIT', 0, 12, 34, '#b6ffcf', { sw: 0 }));
    // ceiling: two pendant lamps, the fan, the mirror ball
    bg += [-300, 1420].map((x, i) => { const w = sin(t * .8 + i * 2) * 8; return L(`M${x},${Y0} V40 L${f(x + w)},150`, S, 9) + G(x + w, 150, 1, w * .3, P('M-90,60 q0,-70 90,-70 q90,0 90,70Z', '#ffd76a', 7) + E(0, 60, 90, 16, '#fff3c4', 6)); }).join('')
      + fan(1000, 96, .8, t, 1) + L(`M540,${Y0} V150`, S, 7) + G(540, 210, 1, 0, C(0, 0, 62, '#cfd3e6', 7) + Array.from({ length: 12 }, (_, i) => { const k = ((t * .16 + i / 12) % 1), x = -62 + k * 124; return R(f(x - 7), -40 + (i % 4) * 22, 14, 14, 2, i % 3 ? '#eef2fa' : '#fff', 0, `opacity="${f2(sin(k * PI))}"`); }).join('') + C(0, 0, 62, 'none', 7) + star4(-24 + sin(t * .9) * 30, -22, .45 + .2 * sin(t * 3), '#fff', t * 40));
    // the barre runs in front of the mirrors
    let mid = [MX + 40, MX + 360, MX + 640, MX + 960].map(x => L(`M${x},${MY + MH + 14} V1036 h-24`, S, 16) + L(`M${x},${MY + MH + 14} V1036 h-24`, '#cfd3e6', 7)).join('') + L(`M${MX - 10},1030 H${MX + MW + 10}`, S, 30) + L(`M${MX - 10},1030 H${MX + MW + 10}`, '#c98b4a', 18) + L(`M${MX + 10},1024 H${MX + MW - 10}`, 'rgba(255,255,255,.35)', 5);
    // the piano corner
    if (o.piano !== 0) mid += G(-470, FL + 40, 1, 0, studioPiano(t, { trophy: o.trophy })) + G(-200, FL + 60, 1, 0, sh(0, 4, 80, 10) + L('M-56,0 L-40,-150 M56,0 L40,-150', S, 14) + L('M-56,0 L-40,-150 M56,0 L40,-150', '#6b4226', 7) + R(-76, -176, 152, 34, 10, '#b3312e', 7));
    // the bench: boombox, tote bag, towel, water bottle; the fern
    if (o.bench !== 0) mid += G(1290, FL + 50, 1, 0, sh(0, 6, 250, 20) + L('M-200,0 V-150 M200,0 V-150', S, 18) + L('M-200,0 V-150 M200,0 V-150', '#8a5e3c', 9) + R(-236, -178, 472, 36, 10, '#c98b4a', 8)
      + (o.boombox === 0 ? '' : G(-100, -178, 1, 0, boombox(t, play))) + G(120, -178, 1, 0, P('M-66,0 l10,-120 h112 l10,120Z', '#fff3a6', 7) + L('M-30,-120 q30,-70 60,0', S, 7) + heart(0, -58, .3, '#e0357a') + R(64, -92, 30, 92, 10, '#7fd8ff', 5) + R(70, -110, 18, 20, 4, '#3d8bf0', 4)) + P('M-236,-178 q-10,90 20,150 l40,-10 q-16,-70 -6,-140Z', '#ff8fc7', 6));
    if (play) mid += notes(t, 1190, FL - 330, 3);
    if (o.plant !== 0) mid += G(o.plantX == null ? 1580 : o.plantX, FL + 30, 1.15, 0, studioFern(t, o.lean || 0, o.wilt || 0));
    sc.L.bg = bg; sc.L.mid = mid;
    sc.L.light = motes(t, WN[0] - 40, 500, 900, 900, 12, '#fff', .45) + motes(t, 200, 500, 700, 700, 8, '#fff', .3, 4);
    sc.L.glow = on ? gl(-300, 230, 420, 'sgW', .16) + gl(1420, 230, 420, 'sgW', .16) + gl(540, 210, 200, 'sgK', .25 + .1 * sin(t * 3)) : '';
    if (fgOn) sc.L.fg = a === 'piano' ? G(480, 2080, 1, 0, L('M-700,-260 H400', dk('#c98b4a', .45), 44) + L('M0,-260 V200', dk('#cfd3e6', .5), 30))
      : a === 'door' ? G(600, 2070, 1.7, 0, P('M-60,0 h120 l-16,-110 h-88Z', dk('#c9623f', .45), 7) + [-50, -20, 12, 44].map((r, i) => G(0, -110, 1, r + sin(t * 1.4 + i) * 4, P('M0,0 Q-46,-120 0,-250 Q46,-120 0,0Z', dk('#4f9d5a', .45), 7))).join(''))
      : G(1210, 2060, 1, 0, R(-190, -150, 420, 60, 16, dk('#c98b4a', .4), 9) + L('M-150,-90 V200', dk('#8a5e3c', .45), 26) + G(40, -150, 1, 0, R(-110, -120, 220, 120, 16, dk('#e0352f', .45), 9)));
    sc.at = a === 'piano' ? { stand: [-120, 1660], left: [-560, 1660], right: [140, 1660], piano: [-470, FL + 40], window: [-485, 495], stool: [-200, FL + 60] }
      : a === 'door' ? { stand: [1450, 1660], left: [1180, 1660], right: [1700, 1660], door: [D[0] + D[2] / 2, 1580], bench: [1290, FL + 50], boombox: [1190, FL - 190], plant: [1580, FL + 30], clock: [1290, 470] }
      : { stand: [540, 1660], left: [280, 1660], right: [800, 1660], mirror: [540, 790], barre: [540, 1030], ball: [540, 210], piano: [-470, FL + 40], bench: [1290, FL + 50], boombox: [1190, FL - 190], plant: [1580, FL + 30], door: [D[0] + D[2] / 2, 1580] };
    if (a === 'piano') sc.anchor = [-260, 960]; else if (a === 'door') sc.anchor = [1400, 960];
    sc.mirrorRect = [MX, MY, MW, MH];
    return sc;
  }

  // =====================================================================================================
  // GYM — "BEEF PALACE", one long room (x -900 .. 2100): dumbbell rack on the left, the mirror wall in the middle, bench, punching bag,
  // treadmill and the glass door on the right. Dark navy walls with an orange stripe so the cast (green hoodie, orange hair) pops.
  // =====================================================================================================
  // a dumbbell seen from the side, origin at its centre; w = size class 0..4
  const gymBell = (x, y, s = 1, col = '#3a3550', r = 0) => G(x, y, s, r, R(-34, -7, 68, 14, 4, '#cfd3e6', 5) + R(-62, -26, 30, 52, 8, col, 6) + R(32, -26, 30, 52, 8, col, 6));
  // gymPlate(x, y, r, col): a weight plate seen from the front
  const gymPlate = (x, y, r = 70, col = '#3a3550') => C(x, y, r, col, 8) + C(x, y, r * .62, 'none', 5, 'stroke="rgba(255,255,255,.18)"') + C(x, y, r * .2, '#cfd3e6', 5);
  // gymBag(t, x, hit): the punching bag on its chain, origin at the ceiling hook; it sways, and swings harder for `hit` seconds since a hit
  const gymBag = (t, hit = -1) => { const a = sin(t * 1.3) * 2.5 + (hit >= 0 ? Math.exp(-hit * 2.2) * sin(hit * 9) * 16 : 0); return G(0, 0, 1, a, L('M0,0 V330', S, 12) + L('M0,0 V330', '#cfd3e6', 5) + R(-78, 330, 156, 430, 60, '#c8372f', 8) + L('M-78,430 h156 M-78,650 h156', '#8f2420', 8) + L('M-44,380 v330', 'rgba(255,255,255,.22)', 14)); };
  // gymBench(): flat bench with its bar rack, origin at the middle of its feet
  const gymBench = () => sh(0, 6, 250, 20) + L('M-170,0 V-420 M170,0 V-420', S, 26) + L('M-170,0 V-420 M170,0 V-420', '#cfd3e6', 13) + L('M-196,-420 h52 M144,-420 h52', S, 22) + L('M-150,0 V-150 M150,0 V-150', S, 20) + R(-200, -186, 400, 50, 16, '#2c2a3a', 8) + R(-186, -178, 372, 16, 8, '#4a4668', 0);
  // gymMirror shards for the broken state: [x, y, w, h] of the glass
  const gymCrack = (MX, MY, MW, MH, k) => { const cx = MX + MW * .62, cy = MY + MH * .42; let d = '', sh2 = '';
    for (let i = 0; i < 11; i++) { const a = i / 11 * PI * 2 + hash(i, 4) * .4, r1 = 60 + hash(i, 5) * 40, r2 = 420 + hash(i, 6) * 520; d += `M${f(cx + cos(a) * r1)},${f(cy + sin(a) * r1)} L${f(cx + cos(a + .1) * r2 * .5)},${f(cy + sin(a + .1) * r2 * .5)} L${f(cx + cos(a - .05) * r2)},${f(cy + sin(a - .05) * r2)} `; }
    let hole = `M${f(cx + 150)},${f(cy)}`; for (let i = 1; i <= 12; i++) { const a = i / 12 * PI * 2, r = (i % 2 ? 96 : 190) * (.8 + hash(i, 9) * .5); hole += ` L${f(cx + cos(a) * r)},${f(cy + sin(a) * r * 1.2)}`; }
    for (let i = 0; i < 7; i++) sh2 += P(`M0,0 l${f(30 + hash(i, 1) * 40)},${f(-10 - hash(i, 2) * 30)} l${f(-10 + hash(i, 3) * 30)},${f(40 + hash(i, 4) * 30)}Z`, '#dff2f8', 5, `transform="translate(${f(cx - 260 + i * 80)} ${f(MY + MH + 150 + hash(i, 7) * 90)}) rotate(${f(hash(i, 8) * 180)})"`);
    return { glass: `<path d="${hole}Z" fill="#6b3f33" stroke="${S}" stroke-width="7" stroke-linejoin="round"/><path d="M${f(cx - 60)},${f(cy - 40)} h70 M${f(cx - 20)},${f(cy + 10)} h80 M${f(cx - 70)},${f(cy + 60)} h60" stroke="#55312a" stroke-width="7"/><path d="${d}" stroke="${S}" stroke-width="6" fill="none" stroke-linejoin="round"/><path d="${d}" stroke="#fff" stroke-width="2.5" fill="none" stroke-linejoin="round" opacity=".8"/>`, floor: sh2 }; };
  function gym(t, o = {}) {
    const a = o.angle || 'floor', m = tmOf(o, 'noon'), sc = new Scene('gym', a), FL = 1300, fgOn = o.fg == null ? 1 : o.fg, ck = o.clock || '7:02', broken = o.broken ? 1 : 0;
    const on = interiorGrade(sc, m, o), MX = 130, MW = 820, MY = 430, MH = 760, dOp = clamp(o.door || 0), D = [1690, 420, 330, FL - 420], WALL = '#2b3a7a', DADO = '#1f2a5c', ORANGE = '#ff8a1f';
    sc.bounds = [-900, -260, 2150, 2240];
    sc.defs += `<linearGradient id="gyMir" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cfe6f2"/><stop offset=".7" stop-color="#b9d7e8"/><stop offset=".71" stop-color="#8f93a8"/><stop offset="1" stop-color="#7c8096"/></linearGradient><clipPath id="gyMirC"><rect x="${MX}" y="${MY}" width="${MW}" height="${MH}"/></clipPath>`
      + `<pattern id="gyRub" width="180" height="180" patternUnits="userSpaceOnUse"><rect width="180" height="180" fill="#40445c"/><circle cx="40" cy="50" r="5" fill="#4b5070"/><circle cx="130" cy="120" r="4" fill="#373b52"/><circle cx="96" cy="30" r="3" fill="#4b5070"/><circle cx="30" cy="140" r="3" fill="#373b52"/></pattern>`;
    sc.L.sky = skyL(t, m, { hz: 760, sunX: 1840, sunY: 520, clouds: 3, cloudY: 480 });
    sc.L.far = cityL(t, m, 900, 5, 80, 300) + box(D[0], 1040, D[2], 260, '#9aa3b8');
    // floor: speckled rubber tiles, the wooden lifting platform in the middle
    sc.L.floor = band(FL - 120, Y1 - FL + 120, 'url(#gyRub)') + tilesFloor(FL, 'none', '#2f3348', 'grid', 170, 1000).replace(/<rect[^>]*fill="none"[^>]*\/>/, '')
      + poly(`M150,${FL + 150} L930,${FL + 150} L1050,${FL + 560} L30,${FL + 560}Z`, '#c9965a') + `<path d="M150,${FL + 150} L930,${FL + 150} L1050,${FL + 560} L30,${FL + 560}Z" fill="none" stroke="${S}" stroke-width="8" stroke-linejoin="round"/>` + poly(`M330,${FL + 150} L750,${FL + 150} L800,${FL + 560} L280,${FL + 560}Z`, '#2c2a3a', .92)
      + shaft(MX + 40, MX + MW - 40, FL, MX - 60, MX + MW + 60, 1520, '#ffffff', .07);
    // wall: navy, orange stripe, dado, the mirrors, the sign, the poster, the clock, the door
    let bg = wall(FL, WALL, [D]) + box(X0, 262, D[0] - X0, 64, ORANGE) + box(D[0] + D[2], 262, X1, 64, ORANGE) + box(X0, 326, D[0] - X0, 14, '#ffd23f') + box(D[0] + D[2], 326, X1, 14, '#ffd23f')
      + box(X0, FL - 110, D[0] - X0, 110, DADO) + box(D[0] + D[2], FL - 110, X1, 110, DADO) + topShade(420, .28) + `<path d="M${X0},${FL} H${D[0]} M${D[0] + D[2]},${FL} H${X1}" stroke="${S}" stroke-width="8"/>`;
    const cr = broken ? gymCrack(MX, MY, MW, MH, 1) : null;
    bg += R(MX - 16, MY - 16, MW + 32, MH + 32, 10, '#cfd3e6', 8) + box(MX, MY, MW, MH, 'url(#gyMir)') + `<g clip-path="url(#gyMirC)">`
      + box(MX + 60, MY + 70, 300, 44, ORANGE, 'opacity=".5"') + box(MX + 430, MY + 70, 330, 44, ORANGE, 'opacity=".5"')
      + (o.mirror || '') + [0, 1, 2, 3].map(i => poly(`M${MX + i * 205 + 40},${MY} l60,0 l-120,${MH} l-60,0Z`, '#fff', .2) + poly(`M${MX + i * 205 + 130},${MY} l18,0 l-120,${MH} l-18,0Z`, '#fff', .14)).join('') + (cr ? cr.glass : '') + '</g>'
      + [1, 2, 3].map(i => `<path d="M${MX + i * 205},${MY} v${MH}" stroke="${S}" stroke-width="5"/>`).join('') + R(MX, MY, MW, MH, 0, 'none', 7);
    // neon sign over the mirrors
    const nk = neon(t, 3);
    bg += G(-330, 470, .62, -3, R(-300, -64, 600, 118, 20, '#15131f', 8) + T('BEEF PALACE', 0, 30, 88, '#ffd23f', { font: 'fun', sw: 0, extra: `opacity="${f2(.55 + .45 * nk)}"` }) + R(-286, -50, 572, 90, 12, 'none', 4, `stroke="#ff5d9e" opacity="${f2(.5 + .5 * nk)}"`));
    // left of the mirrors: motivational poster and the clock; right: rules board
    bg += G(-150, 800, .8, -2, R(-150, -200, 300, 400, 8, '#fff', 7) + box(-132, -182, 264, 250, '#ff8a1f') + G(0, -60, 1, 0, C(0, -78, 26, S, 0) + L('M0,-50 V30 M0,-20 L-70,-70 L-84,-128 M0,-20 L70,-70 L84,-128 M0,30 L-40,96 M0,30 L44,96', S, 16) + L('M-150,-128 H150', S, 12) + R(-176, -160, 30, 64, 6, S, 0) + R(146, -160, 30, 64, 6, S, 0)) + T('LEG DAY', 0, 120, 56, '#e0352f', { font: 'fun', sw: 0 }) + T('IS EVERY DAY', 0, 164, 32, S, { font: 'fun', sw: 0 }))
      + clock(-560, 520, 66, ck, t) + G(1240, 610, 1, 2, R(-150, -170, 300, 340, 8, '#15131f', 8) + T('RULES', 0, -106, 54, '#ffd23f', { font: 'fun', sw: 0 }) + L('M-110,-60 h220 M-110,-16 h180 M-110,28 h220 M-110,72 h150', '#8a8fb0', 8) + T('NO FLIES', 0, 140, 38, '#ff5d5d', { font: 'fun', sw: 0 }));
    // the glass door (right)
    bg += L(`M${D[0] - 12},${FL} V${D[1] - 12} H${D[0] + D[2] + 12} V${FL}`, S, 34) + L(`M${D[0] - 12},${FL} V${D[1] - 12} H${D[0] + D[2] + 12} V${FL}`, '#cfd3e6', 20)
      + G(D[0], 0, 1, 0, R(0, D[1], D[2] * (1 - dOp * .8), D[3], 4, '#9fd4e8', 8, 'fill-opacity=".55"') + L(`M${D[2] * (1 - dOp * .8) * .2},${D[1] + 200} l${D[2] * (1 - dOp * .8) * .4},-150`, 'rgba(255,255,255,.5)', 14) + R(D[2] * (1 - dOp * .8) * .78, D[1] + 380, 20, 170, 10, '#cfd3e6', 6))
      + G(D[0] + D[2] / 2, D[1] - 70, 1, 0, R(-76, -30, 152, 56, 8, '#1f6b4a', 6) + T('EXIT', 0, 12, 34, '#b6ffcf', { sw: 0 }));
    // ceiling: strip lights and a fan
    bg += [-420, 280, 980, 1640].map((x, i) => R(x, 40, 330, 34, 12, flick(t, i + 20, 7) > .04 ? '#f4fbff' : '#cfe1ea', 7) + L(`M${x + 40},${Y0} V40 M${x + 290},${Y0} V40`, S, 6)).join('') + fan(1280, 110, .7, t, 1);
    // furniture behind the cast: dumbbell rack (left), bench, bag, treadmill with somebody on it, water cooler
    const BC = ['#ff5d5d', '#ff9f1c', '#ffd23f', '#9be564', '#7fd8ff'];
    let mid = G(-330, FL + 30, 1, 0, sh(0, 6, 300, 22) + L('M-250,0 V-330 M250,0 V-330', S, 26) + L('M-250,0 V-330 M250,0 V-330', '#cfd3e6', 13) + R(-280, -190, 560, 30, 8, '#2c2a3a', 8) + R(-280, -350, 560, 30, 8, '#2c2a3a', 8)
      + [0, 1, 2, 3].map(i => gymBell(-190 + i * 128, -218, .9 + i * .08, BC[i])).join('') + [0, 1, 2].map(i => gymBell(-140 + i * 150, -382, 1.05 + i * .1, BC[i + 2])).join('')
      + [0, 1].map(i => G(-160 + i * 190, -6, 1, 0, C(0, -52, 50, '#3a3550', 8) + P('M-28,-92 q28,-56 56,0', 'none', 14) + L('M-14,-40 h28', 'rgba(255,255,255,.3)', 8))).join(''));
    if (o.bench !== 0) mid += G(1230, FL + 60, 1, 0, gymBench() + L('M-300,-430 H300', S, 22) + L('M-300,-430 H300', '#cfd3e6', 11) + gymPlate(-250, -430, 84, '#e0352f') + gymPlate(250, -430, 84, '#e0352f') + gymPlate(-290, -430, 60, '#3d6fe0') + gymPlate(290, -430, 60, '#3d6fe0'));
    if (o.bag !== 0) mid += G(1560, 0, 1, 0, gymBag(t, o.bagHit == null ? -1 : o.bagHit)) + sh(1560, FL + 46, 110, 14);
    // treadmill at the far right, a regular jogging on it (never gets anywhere)
    const jg = sin(t * 9), jb = abs(sin(t * 9)) * 14;
    mid += G(2090, FL + 50, 1, 0, sh(-10, 6, 280, 22) + R(-250, -50, 500, 50, 20, '#2c2a3a', 8) + Array.from({ length: 6 }, (_, i) => L(`M${f(-230 + ((i * 80 - t * 260) % 460 + 460) % 460)},-40 v30`, '#4a4668', 8)).join('') + L('M200,-50 L150,-420', S, 26) + L('M200,-50 L150,-420', '#cfd3e6', 13) + R(70, -470, 170, 70, 14, '#2c2a3a', 8) + R(90, -456, 60, 40, 6, flick(t, 9, 4) > .5 ? '#9be564' : '#7fd8ff', 4)
      + G(-40, -50 - jb, 1, 4, L(`M0,-170 L${f(-50 * jg)},-20 M0,-170 L${f(50 * jg)},-20`, S, 44) + L(`M0,-170 L${f(-50 * jg)},-20 M0,-170 L${f(50 * jg)},-20`, '#3a4a78', 30) + R(-62, -400, 124, 250, 50, '#7e4a9e', 8) + L(`M-40,-340 L${f(-40 + 70 * jg)},-240 M40,-340 L${f(40 - 70 * jg)},-240`, S, 36) + L(`M-40,-340 L${f(-40 + 70 * jg)},-240 M40,-340 L${f(40 - 70 * jg)},-240`, '#e2a97c', 22) + C(0, -470, 70, '#e2a97c', 8) + P('M-70,-480 Q-60,-560 0,-556 Q60,-560 70,-480 Q0,-520 -70,-480Z', '#3a2a22', 7) + R(-72, -500, 144, 26, 10, '#fff', 5)));
    mid += G(-640, FL + 30, 1, 0, sh(0, 6, 90, 12) + R(-66, -260, 132, 260, 14, '#eef2fa', 8) + R(-56, -420, 112, 170, 40, '#9fd4e8', 8, 'fill-opacity=".8"') + C(-20 + sin(t * 2) * 6, -330 - (t * 40 % 60), 9, '#fff', 0, 'opacity=".7"') + R(-30, -200, 24, 40, 6, '#ff5d5d', 5) + R(8, -200, 24, 40, 6, '#3d8bf0', 5));
    if (cr) mid += cr.floor;
    sc.L.bg = bg; sc.L.mid = mid;
    sc.L.light = motes(t, 100, 420, 900, 800, 8, '#fff', .25, 2);
    sc.L.glow = on ? gl(-330, 470, 300, 'sgW', .14 + .08 * nk, 120) + [-255, 445, 1145].map(x => gl(x, 60, 300, 'sgK', .12)).join('') : '';
    if (fgOn) sc.L.fg = a === 'door' ? G(1200, 2090, 1, 0, gymPlate(0, -40, 200, dk('#e0352f', .5)))
      : G(-40, 2100, 1, 0, G(0, 0, 3.2, -14, R(-34, -7, 68, 14, 4, dk('#cfd3e6', .5), 5) + R(-62, -26, 30, 52, 8, dk('#ff9f1c', .5), 6) + R(32, -26, 30, 52, 8, dk('#ff9f1c', .5), 6)));
    sc.at = a === 'door' ? { stand: [1380, 1660], left: [1150, 1660], right: [1640, 1660], door: [D[0] + D[2] / 2, 1600], bag: [1560, 1090], bench: [1230, FL + 60] }
      : { stand: [540, 1660], left: [280, 1660], right: [800, 1660], mirror: [540, 810], rack: [-330, FL + 30], bench: [1230, FL + 60], bag: [1560, 1090], door: [D[0] + D[2] / 2, 1600], sign: [-330, 470], crack: [MX + MW * .62, MY + MH * .42] };
    if (a === 'door') sc.anchor = [1400, 960];
    sc.mirrorRect = [MX, MY, MW, MH];
    return sc;
  }

  // =====================================================================================================
  // YOGA — Zoe's hot yoga studio "SUN ROOM", seen from the teacher's end: ONE long back wall (x -900 .. 2100) and the class on mats in rows
  // that recede toward it (a slightly high camera: the further back a row, the higher and smaller it stands; ys(y) = scale at feet y).
  // Raspberry walls so the orange hair and the green hoodie pop, bamboo floor, infrared heaters that glow with `heat`, the giant thermometer.
  // angle 'front' turns round to the teacher's wall (platform, lotus mural, gong, speaker).
  // =====================================================================================================
  const YH = 500, ys = y => (y - YH) / 1160, YROW = { 1: 1660, 2: 1400, 3: 1190, 4: 1020 };
  // yogaMat(x, y, col, w): a mat seen from its front end, feet position (x, y); w = width factor
  const yogaMat = (x, y, col = '#7e6bd6', w = 1) => { const s = ys(y), yf = y - 150 * s, sf = ys(yf), hn = 170 * s * w, hf = 170 * sf * w;
    return P(`M${f(x - hn)},${f(y + 34 * s)} L${f(x + hn)},${f(y + 34 * s)} L${f(x + hf)},${f(yf)} L${f(x - hf)},${f(yf)}Z`, col, 5) + L(`M${f(x - hn * .8)},${f(y + 22 * s)} L${f(x - hf * .8)},${f(yf + 8 * s)}`, 'rgba(255,255,255,.28)', 6 * s); };
  // yogaHeater(t, heat, w): wall-mounted infrared panel, origin at its centre; the bars go from dull red to white-hot with heat 0..1
  const yogaHeater = (t, heat = 1, w = 300) => { const k = clamp(heat), hot = mixc('#6e2b33', '#ffe27a', k), mid = mixc('#5a2430', '#ff7a2a', k);
    return L(`M${-w / 2 + 40},-50 v-50 M${w / 2 - 40},-50 v-50`, S, 9) + R(-w / 2, -50, w, 100, 16, '#3a3550', 7) + R(-w / 2 + 14, -38, w - 28, 76, 10, '#1f1b2e', 0)
      + [0, 1, 2, 3].map(i => R(-w / 2 + 24, -32 + i * 17, w - 48, 11, 5, i % 2 ? mid : hot, 0, `opacity="${f2(.7 + .3 * k * (.5 + .5 * sin(t * 6 + i * 1.7)))}"`)).join('') + C(w / 2 - 22, 36, 6, k > .3 ? '#ff5d5d' : '#5b5870', 0); };
  // yogaThermo(temp, t, s): the giant wall thermometer, origin at the middle of its bulb (about 220 x 760 at s = 1); scale 60 .. 120 °F, red zone from 100
  const yogaThermo = (temp = 72, t = 0, s = 1) => { const ty = v => -90 - (clamp(v, 56, 122) - 60) * 8, top = ty(temp), hot = temp >= 100, bl = hot ? .5 + .5 * sin(t * 9) : 0;
    let g = R(-110, -680, 220, 760, 34, '#fff8e8', 8) + box(-96, ty(120), 192, ty(100) - ty(120), '#ffc9c9') + R(-96, -664, 192, 86, 18, '#15131f', 6)
      + T(Math.round(temp) + '°', 0, -600, 66, hot ? mixc('#ff5d5d', '#ffe680', bl * .4) : '#9be564', { sw: 0, ls: 2 });
    for (let v = 60; v <= 120; v += 10) g += L(`M-40,${ty(v)} h-26`, S, 5) + T(String(v), -74, ty(v) + 12, 30, v >= 100 ? '#e0352f' : '#5b5870', { anchor: 'end', sw: 0, font: 'body' });
    for (let v = 65; v <= 115; v += 10) g += L(`M-40,${ty(v)} h-14`, S, 3);
    g += R(-28, -572, 56, 540, 28, '#fff', 6) + R(-15, f(top), 30, f(-50 - top), 15, '#e0352f', 0) + C(0, 0, 56, '#e0352f', 8) + C(-18, -18, 12, '#ff9a9a', 0) + R(-28, -572, 56, 540, 28, 'none', 6)
      + L('M-12,-540 v120', 'rgba(255,255,255,.7)', 7) + T('°F', 64, ty(118) + 12, 34, S, { sw: 0 });
    return G(0, 0, s, 0, g); };
  // the gong on its frame, origin at the middle of the feet; hit = seconds since it was struck (it swings and shimmers)
  const yogaGong = (t, hit = -1) => { const a = hit >= 0 ? Math.exp(-hit * 1.6) * sin(hit * 11) * 7 : sin(t * .9) * .6, shm = hit >= 0 ? Math.exp(-hit * 2) : 0;
    return sh(0, 4, 190, 16) + L('M-170,0 V-560 M170,0 V-560', S, 26) + L('M-170,0 V-560 M170,0 V-560', '#8a5e3c', 14) + L('M-200,-560 H200', S, 30) + L('M-200,-560 H200', '#a0703e', 18)
      + G(0, -560, 1, a, L('M-60,0 V60 M60,0 V60', S, 5) + C(0, 200, 140, '#e8b03a', 8) + C(0, 200, 96, 'none', 5, 'stroke="#c98a12"') + C(0, 200, 40, '#f6cf5a', 5) + (shm > .02 ? C(0, 200, 140 + 30 * (1 - shm), 'none', 6, `stroke="#fff3a6" opacity="${f2(shm)}"`) : ''))
      + L('M150,-40 L230,-250', S, 12) + L('M150,-40 L230,-250', '#8a5e3c', 6) + E(234, -262, 30, 22, '#ff8fc7', 6); };
  // the students. Every one is a rig person (same drawing as the cast), barefoot, faces marked as background for the caption lint.
  const YLOOK = [
    { skin: '#c98d62', top: '#3d8bf0', pants: '#2c2a3a', hair: 'bun', hairColor: '#2c1b2e', bw: .92, seed: 21 },
    { skin: '#f3c7a1', top: '#ff8fc7', pants: '#5a3a7a', hair: 'long', hairColor: '#d9a441', bw: .88, seed: 22 },
    { skin: '#8a5a3c', top: '#9be564', pants: '#3a4a78', hair: 'cut', hairColor: '#1b1630', tank: 1, seed: 23 },
    { skin: '#e8b48a', top: '#ffd23f', pants: '#3b4f8a', hair: 'mop', hairColor: '#b3562e', seed: 24 },
    { skin: '#f3c7a1', top: '#b07fd0', pants: '#22202e', hair: 'none', mustache: '#3a2a22', bw: 1.15, seed: 25 },
    { skin: '#c98d62', top: '#7fd8ff', pants: '#4a3a4a', hair: 'long', hairColor: '#3a2a22', bw: .9, seed: 26 },
    { skin: '#e8b48a', top: '#ff9f1c', pants: '#2c2a3a', hair: 'bun', hairColor: '#8a5a3c', bw: .9, seed: 27 },
    { skin: '#8a5a3c', top: '#e0705a', pants: '#3a4a78', hair: 'cut', hairColor: '#1b1630', seed: 28 },
  ];
  const YPOSE = { tree: { arm: [150, -716, 26, -930], hand: 'flat', foot: 1 }, up: { arm: [215, -650, 236, -900], hand: 'open' }, pray: { arm: 'pray', hand: 'flat' }, warrior: { arm: [262, -500, 380, -520], hand: 'flat', wide: 1 }, stand: { arm: 'down' } };
  // yogi(t, o): one student, origin between the feet (scale 1 = Otis's size). o: { i: look 0..7, pose: 'tree' | 'up' | 'pray' | 'warrior' | 'stand', k: 0..1 (blend in from standing),
  //   down: seconds since the smell knocked them over (undefined / negative = still up), fall: 'side' (keels over like a tree to side dir) | 'sit' (sits down hard, slumps),
  //   dir: 1 | -1, green 0..1, hot 0..1 (sweat), expr (default 'calm'), look, wob: 0 (no balance sway), extra: parameters merged last }
  const yogi = (t, o = {}) => { const lk = YLOOK[(o.i || 0) % YLOOK.length], pz = YPOSE[o.pose || 'tree'] || YPOSE.stand, kp = o.k == null ? 1 : clamp(o.k), d = o.down == null ? -1 : o.down, dn = d >= 0, dir = o.dir || 1;
    const arm = RIG.armMix(RIG.armP('down'), RIG.armP(pz.arm), kp), wb = (o.wob == null ? 1 : o.wob) * kp;
    const fn = q => ({ ...lk, shoes: lk.skin, stink: 0, flies: 0, expr: o.expr || 'calm', look: o.look, armL: arm, armR: arm, handL: kp > .5 ? pz.hand : 'ball', handR: kp > .5 ? pz.hand : 'ball',
      'footL+y': [0, pz.foot ? -110 * kp : 0], 'footL+x': [pz.foot ? -100 * kp : pz.wide ? -60 * kp : 0, 0], 'footR+x': [pz.wide ? -60 * kp : 0, 0], 'hipX+p': pz.foot ? 16 * kp : 0, turn: pz.foot ? .02 : 0, 'lean+w': 2.6 * wb * sin(t * 1.15 + lk.seed), 'tilt+w': 2 * wb * sin(t * .9 + lk.seed * 2),
      'green+y': o.green || 0, 'sweat+y': o.hot || 0,
      ...(dn ? (o.fall === 'sit' ? { ...ACT.sitDown(q, 0), 'rot+f': dir * 24 * eio((q - .55) / .35), 'x+f': dir * 40 * eio((q - .55) / .35), expr: 'dizzy', armL: 'limp', armR: 'limp', 'footL+y': [0, 0], 'footL+x': [0, 0] } : ACT.faint(q, 0, { dir })) : {}), ...(o.extra || {}) });
    return RIG.person(fn, { T: t, t: dn ? d : 0 }).replace(/data-qc="face"/g, 'data-bg="1"'); };
  // the default class (class angle): [row, x, look, dir to fall, fall]. Spot 1 (row 2, right) is where Chad stands on Day 6: skip it with skip: [1]
  const YCLASS = [[2, 120, 0, 1], [2, 960, 1, -1], [3, 232, 2, 1, 'sit'], [3, 852, 3, -1, 'sit'], [4, 128, 4, 1, 'sit'], [4, 884, 5, -1, 'sit'], [2, -330, 6, -1], [3, 1290, 7, 1]];
  function yoga(t, o = {}) {
    const a = o.angle || 'class', m = tmOf(o, 'noon'), sc = new Scene('yoga', a), FL = 900, fgOn = o.fg == null ? 1 : o.fg, ck = o.clock || '9:05', heat = o.heat == null ? 1 : clamp(o.heat);
    interiorGrade(sc, m, o); sc.grade = mixc('#fff6ee', '#ffb894', .62 * heat);
    const WALL = '#c95b6e', WALL2 = '#b64c61', SLAT = '#d9a861', WN = [-720, 420, 400, 380], dOp = clamp(o.door || 0), D = [1380, 400, 300, FL - 400], temp = o.temp == null ? 72 + 33 * heat : o.temp;
    sc.bounds = [-900, -260, 2150, 2240];
    sc.L.sky = skyL(t, m, { hz: 760, sunX: -500, sunY: 520, clouds: 2, cloudY: 420 });
    sc.L.far = cityL(t, m, 900, 11, 80, 260) + (dOp > 0 ? box(D[0], D[1], D[2], D[3], '#e6c79a') + gl(D[0] + 150, 650, 360, 'sgC', .5) : '');
    // floor: bamboo planks, warm light from the windows
    sc.L.floor = planks(FL, '#e9c38a', '#cf9f5f', 4) + shaft(WN[0], WN[0] + WN[2], FL, WN[0] + 240, WN[0] + WN[2] + 520, 1800, '#fff2c4', .14);
    // the wall: raspberry, a darker band at the top, bamboo wainscot
    const slats = (x0, x1) => box(x0, FL - 170, x1 - x0, 170, SLAT) + `<path d="${Array.from({ length: Math.ceil((x1 - x0) / 46) }, (_, i) => `M${x0 + i * 46},${FL - 170} v170`).join(' ')}" stroke="#b98a48" stroke-width="5"/>` + `<path d="M${x0},${FL - 170} H${x1}" stroke="${S}" stroke-width="7"/>`;
    let bg = '', mid = '';
    if (a !== 'front') {
      bg = wall(FL, WALL, dOp > 0 ? [WN, D] : [WN]) + box(X0, 300, OW, 60, WALL2) + slats(X0, D[0] - 12) + slats(D[0] + D[2] + 12, X1) + topShade(420, .22) + `<path d="M${X0},${FL} H${D[0]} M${D[0] + D[2]},${FL} H${X1}" stroke="${S}" stroke-width="8"/>`;
      // fogged windows (left): condensation, drops running down
      const fog = .45 + .4 * heat;
      bg += winFrame(...WN) + box(WN[0], WN[1], WN[2], WN[3], '#ffffff', `opacity="${f2(fog * .75)}"`) + Array.from({ length: 6 }, (_, i) => { const x = WN[0] + 30 + i * 62 + hash(i, 3) * 20, k = ((t * (.18 + hash(i, 4) * .2) + hash(i, 5)) % 1), y = WN[1] + 20 + k * (WN[3] - 40);
        return L(`M${f(x)},${WN[1] + 10} V${f(y)}`, 'rgba(255,255,255,.55)', 5) + C(f(x), f(y), 7, '#dff4ff', 3); }).join('') + R(WN[0] - 16, WN[1] + WN[3], WN[2] + 32, 26, 6, '#fff8e8', 7);
      // the sun mural behind the class (it ends up as a halo behind whoever stands in the front row)
      bg += G(540, 560, 1, 0, G(0, 0, 1, t * 4, Array.from({ length: 16 }, (_, i) => G(0, 0, 1, i * 22.5, P('M-26,-150 L0,-232 L26,-150Z', i % 2 ? '#ffb347' : '#ffd23f', 5))).join('')) + C(0, 0, 140, '#ffd23f', 7) + C(0, 0, 104, '#ffe680', 0) + C(0, 0, 104, 'none', 5, 'stroke="#f2a33a"')
        + L('M-44,-16 q14,-14 28,0 M16,-16 q14,-14 28,0', '#c98a12', 7) + L('M-40,30 q40,34 80,0', '#c98a12', 7), .9);
      // heaters high on the wall, the house rules, the thermometer, a clock
      bg += G(160, 430, 1, 0, yogaHeater(t, heat)) + G(920, 430, 1, 0, yogaHeater(t, heat)) + G(-330, 330, .9, 0, yogaHeater(t, heat))
        + G(150, 586, 1, -2, R(-118, -52, 236, 104, 10, '#a0703e', 7) + R(-104, -40, 208, 80, 6, '#fff3dc', 0) + T('NO SHOES', 0, -12, 24, S, { sw: 0 }) + T('NO PHONES', 0, 14, 24, S, { sw: 0 }) + T('NO SMELLS', 0, 40, 24, '#e0352f', { sw: 0 }))
        + G(1000, 846, .66, 0, yogaThermo(temp, t)) + clock(-140, 520, 56, ck, t);
      // right of the class: the plant (it leans away from the smell), towel hooks, the door with its sign
      bg += [1130, 1200, 1270].map((x, i) => C(x, 560, 9, '#cfd3e6', 4) + P(`M${x - 30},566 h60 l${6 - i * 4},${150 + i * 30} h-72Z`, ['#fff', '#7fd8ff', '#ffd23f'][i], 6)).join('')
        + L(`M${D[0] - 12},${FL} V${D[1] - 12} H${D[0] + D[2] + 12} V${FL}`, S, 34) + L(`M${D[0] - 12},${FL} V${D[1] - 12} H${D[0] + D[2] + 12} V${FL}`, '#8a5e3c', 20)
        + G(D[0], 0, 1, 0, R(0, D[1], D[2] * (1 - dOp * .8), D[3], 4, '#a0703e', 8) + R(D[2] * (1 - dOp * .8) * .14, D[1] + 50, D[2] * (1 - dOp * .8) * .72, 200, 8, '#fff3dc', 6) + C(D[2] * (1 - dOp * .8) * .84, D[1] + 280, 16, '#ffd23f', 6)
          + G(D[2] * (1 - dOp * .8) * .5, D[1] + 150, [1 - dOp * .8, 1], sin(t * 1.4) * 2, T('HOT', 0, -10, 52, '#e0352f', { font: 'fun', sw: 0 }) + T('YOGA', 0, 40, 40, S, { font: 'fun', sw: 0 })))
        + G(D[0] + 150, D[1] - 70, 1, 0, R(-70, -30, 140, 56, 8, '#1f6b4a', 6) + T('EXIT', 0, 12, 34, '#b6ffcf', { sw: 0 }));
      // left of the class: cubbies with rolled mats and towels, the water cooler
      mid += G(-250, FL + 20, 1, 0, sh(0, 6, 220, 18) + R(-200, -330, 400, 330, 10, '#a0703e', 8) + L('M-200,-165 H200 M-67,-330 V0 M67,-330 V0', S, 7)
        + [[-133, -250, '#7e6bd6'], [0, -250, '#3d8bf0'], [133, -250, '#ff8fc7'], [-133, -85, '#9be564'], [0, -85, '#ffd23f'], [133, -85, '#7fd8ff']].map(q => G(q[0], q[1], 1, 0, C(0, 0, 46, q[2], 6) + C(0, 0, 30, 'none', 4, 'stroke="rgba(0,0,0,.25)"') + C(0, 0, 12, 'none', 4, 'stroke="rgba(0,0,0,.25)"'))).join(''))
        + G(-560, FL + 30, 1, 0, sh(0, 6, 90, 12) + R(-66, -260, 132, 260, 14, '#eef2fa', 8) + R(-56, -420, 112, 170, 40, '#9fd4e8', 8, 'fill-opacity=".8"') + C(-20 + sin(t * 2) * 6, -330 - (t * 40 % 60), 9, '#fff', 0, 'opacity=".7"') + R(-30, -200, 24, 40, 6, '#ff5d5d', 5) + R(8, -200, 24, 40, 6, '#3d8bf0', 5));
      if (o.plant !== 0) mid += G(o.plantX == null ? 1160 : o.plantX, FL + 40, .95, 0, studioFern(t, o.lean || 0, o.wilt == null ? .25 * heat : o.wilt));
      // the mats, back row first; then the class standing on them
      const st = o.students === 0 ? [] : YCLASS.map((q, i) => ({ q, i })).filter(s0 => !(o.skip || []).includes(s0.i) && (!Array.isArray(o.students) || o.students.includes(s0.i)));
      const MC = ['#3d8bf0', '#ff8fc7', '#9be564', '#ffd23f', '#7fd8ff', '#ff9f1c', '#b07fd0', '#e0705a'];
      YCLASS.map((q, i) => [q, i]).sort((A, B) => A[0][0] < B[0][0] ? 1 : -1).forEach(([q, i]) => { mid += yogaMat(q[1], YROW[q[0]], MC[i]); });
      if (o.otisMat !== 0) mid += yogaMat(540, 1660, '#7e6bd6') + yogaMat(-10, 1660, '#ffd23f') + yogaMat(1090, 1660, '#3d8bf0') + G(1090, 1600, .9, 8, R(-80, -30, 160, 50, 14, '#fff', 6) + L('M-60,-6 h120', '#cfd3e6', 5)) + G(-10, 1560, .9, 0, R(-20, -110, 40, 110, 12, '#7fd8ff', 6) + R(-14, -130, 28, 24, 6, '#3d8bf0', 5));
      const pick = (v, r) => Array.isArray(v) ? v[r - 2] : v;
      st.sort((A, B) => A.q[0] < B.q[0] ? -1 : 1).reverse();
      st.forEach(({ q, i }) => { const row = q[0], y = YROW[row], s = ys(y), dd = pick(o.down, row), per = (o.who || {})[i] || {};
        mid += G(q[1], y, s, 0, yogi(t, { i: q[2], pose: o.pose || 'tree', k: o.poseK, down: dd == null ? -1 : dd, dir: q[3], fall: q[4], green: pick(o.green, row) || 0, hot: o.hot == null ? .6 * heat : o.hot, expr: pick(o.expr, row), ...per })); });
      sc.L.light = motes(t, -300, 500, 1600, 900, 14, '#fff3dc', .35, 6) + (heat > .05 ? Array.from({ length: 8 }, (_, i) => { const x = -260 + i * 210 + sin(t * .7 + i) * 30, k = (t * .5 + i * .37) % 1;
        return `<path d="M${f(x)},${f(1500 - k * 300)} q30,-80 0,-160 q-30,-80 0,-160 q30,-80 0,-160" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round" opacity="${f2(.1 * heat * sin(k * PI))}"/>`; }).join('') : '');
      sc.L.glow = heat > .02 ? [160, 920, -330].map(x => gl(x, 450, 330, 'sgW', .3 * heat, 180)).join('') + gl(540, 560, 260, 'sgW', .12) : '';
      if (fgOn) sc.L.fg = a === 'door' ? G(1900, 2060, 1.6, 0, studioFern(t, 0, 0).replace(/#4f9d5a|#63b56c/g, dk('#4f9d5a', .45)))
        : G(-60, 2140, 1, 0, G(0, 0, 1, -8, R(-200, -80, 400, 160, 70, dk('#7e6bd6', .45), 9) + C(170, 0, 74, dk('#7e6bd6', .55), 8) + C(170, 0, 36, 'none', 6, `stroke="${dk('#7e6bd6', .7)}"`)));
      sc.at = { stand: [540, 1660], otis: [540, 1660], left: [250, 1690], right: [830, 1690], zoe: [70, 1760], chad: [960, 1400], row2: [120, 1400], row3: [232, 1190], row4: [128, 1020],
        thermo: [1000, 846], thermoTop: [1000, 846 - 600 * .66], heater: [160, 430], heaterR: [920, 430], mural: [540, 560], sign: [150, 586], plant: [o.plantX == null ? 1160 : o.plantX, FL + 40], door: [D[0] + D[2] / 2, 1500], window: [WN[0] + WN[2] / 2, WN[1] + WN[3] / 2], cubby: [-250, FL + 20] };
      if (a === 'door') sc.anchor = [1300, 960];
    } else {
      // the teacher's wall: low wooden platform, lotus mural, gong, speaker, neon, the plant
      bg = wall(FL, WALL) + box(X0, 300, OW, 60, WALL2) + slats(X0, X1) + topShade(420, .22) + hl(FL);
      bg += G(540, 600, 1, 0, [-60, -30, 0, 30, 60].map((r, i) => G(0, 120, 1, r, P('M0,0 Q-70,-120 0,-260 Q70,-120 0,0Z', i % 2 ? '#ff8fc7' : '#ffb3d6', 6))).join('') + E(0, 130, 200, 30, '#7fbf7a', 6) + C(0, 0, 0, 'none', 0), .9)
        + G(160, 430, 1, 0, yogaHeater(t, heat)) + G(920, 430, 1, 0, yogaHeater(t, heat)) + clock(900, 640, 54, ck, t)
        + G(170, 640, 1, -2, R(-120, -48, 240, 96, 20, '#15131f', 6) + T('BREATHE', 0, 16, 46, '#ff8fc7', { font: 'fun', sw: 0, extra: `opacity="${f2(.6 + .4 * neon(t, 5))}"` }));
      mid += G(-120, FL + 40, 1.05, 0, yogaGong(t, o.gong == null ? -1 : o.gong)) + G(1170, FL + 60, 1.1, 0, studioFern(t, o.lean || 0, o.wilt == null ? .25 * heat : o.wilt))
        + G(1010, FL + 30, 1, 0, sh(0, 4, 70, 10) + R(-56, -200, 112, 200, 14, '#2c2a3a', 7) + C(0, -140, 34, '#5b5870', 5) + C(0, -60, 22, '#5b5870', 5)) + (o.music ? notes(t, 1010, FL - 240, 3) : '')
        + sh(540, 1520, 470, 30) + P('M80,1350 H1000 L1050,1520 H30Z', '#c98b4a', 8) + P('M30,1520 H1050 V1600 H30Z', '#a0703e', 8) + L('M30,1560 H1050', 'rgba(0,0,0,.18)', 6) + yogaMat(540, 1460, '#ff8fc7', 1.1).replace(/stroke-width="5"/, 'stroke-width="5"');
      sc.L.light = motes(t, -100, 500, 1300, 800, 10, '#fff3dc', .35, 8);
      sc.L.glow = heat > .02 ? [160, 920].map(x => gl(x, 450, 330, 'sgW', .3 * heat, 180)).join('') + gl(170, 640, 200, 'sgP', .25 * neon(t, 5)) : '';
      if (fgOn) sc.L.fg = G(1150, 2080, 1, 0, R(-220, -90, 440, 180, 80, dk('#3d8bf0', .45), 9) + C(190, 0, 84, dk('#3d8bf0', .55), 8));
      sc.at = { stand: [540, 1440], zoe: [540, 1440], left: [260, 1700], right: [820, 1700], gong: [-120, FL + 40], plant: [1170, FL + 60], mural: [540, 600] };
    }
    sc.L.bg = bg; sc.L.mid = mid;
    sc.ys = ys; sc.rows = YROW; sc.temp = temp;
    return sc;
  }

  // =====================================================================================================
  // SCREENS — phone in hand, full-screen chat, video call
  // =====================================================================================================
  // legacy chat (drawn inside lib phone()): msgs = [{ me, text, k }] where k = 0..1 appear amount
  function chatScreen(t, name, msgs, typing = 0) {
    let s = `<rect x="-226" y="-496" width="452" height="992" fill="#f4f6fb"/><rect x="-226" y="-496" width="452" height="150" fill="#fff"/><path d="M-226,-346 h452" stroke="#d9dde8" stroke-width="4"/>` + C(-160, -410, 40, '#ffcf3f', 5) + C(-160, -420, 16, '#c98d62', 0) + T(name, -100, -396, 46, S, { anchor: 'start', sw: 0, font: 'body' }) + C(-100 + name.length * 27 + 14, -412, 9, '#35c46a', 0);
    let y = -290;
    for (const mm of msgs) { const lines = mm.text.split('\n'), w = max(...lines.map(l => l.length)) * 21 + 50, h = lines.length * 46 + 34, k = mm.k == null ? 1 : mm.k; if (k > 0) s += G(mm.me ? 200 - w / 2 : -200 + w / 2, y + h / 2, back(k), 0, R(-w / 2, -h / 2, w, h, 26, mm.me ? '#3d8bf0' : '#fff', 4) + lines.map((l, i) => T(l, -w / 2 + 25, -h / 2 + 48 + i * 46, 36, mm.me ? '#fff' : S, { anchor: 'start', sw: 0, font: 'body' })).join('')); y += h + 22; }
    if (typing) s += G(-150, y + 34, 1, 0, R(-50, -32, 110, 64, 28, '#fff', 4) + [0, 1, 2].map(i => C(-22 + i * 26, sin(t * 9 - i) * 6, 8, '#9aa0b8', 0)).join(''));
    return s;
  }
  // full-frame chat. o: { name, avatar: colour, msgs: [{ me, text, at }] (at = time it appears, same clock as t), typing: [t0, t1] | 0..1, clock: '18:02', draft: 'text being typed', online }
  function chat(t, o = {}) {
    const name = o.name || 'Zoe', msgs = o.msgs || []; let s = `<rect width="${W}" height="${H}" fill="#eef1f8"/>` + Array.from({ length: 24 }, (_, i) => heart(60 + (i % 4) * 300 + (Math.floor(i / 4) % 2) * 150, 380 + Math.floor(i / 4) * 230, .3, '#e3e8f4', 0)).join('').replace(/stroke-width="6"/g, 'stroke-width="0"');
    let y = 330; const vis = msgs.filter(q => q.at == null || t >= q.at), hs = vis.map(q => q.text.split('\n').length * 62 + 50), total = hs.reduce((p, q) => p + q + 26, 0), over = max(0, total - 940);
    let last = -1; vis.forEach((q, i) => { if (q.at != null && q.at > last) last = q.at; });
    const sl = over > 0 ? over - (1 - eo(clamp((t - last) / .3))) * (hs[hs.length - 1] + 26) * (vis.length && vis[vis.length - 1].at === last ? 1 : 0) : 0;
    s += `<clipPath id="chv"><rect x="0" y="262" width="${W}" height="1010"/></clipPath><g clip-path="url(#chv)"><g transform="translate(0 ${f(-max(0, sl))})">`;
    vis.forEach((q, i) => { const lines = q.text.split('\n'), w = min(820, max(...lines.map(l => l.length)) * 27 + 76), h = hs[i], k = q.at == null ? 1 : pop(t, q.at, .28); s += G(q.me ? 900 - w / 2 : 70 + w / 2, y + h / 2, k, 0, R(-w / 2, -h / 2, w, h, 34, q.me ? '#3d8bf0' : '#fff', 6) + lines.map((l, j) => T(l, -w / 2 + 36, -h / 2 + 66 + j * 62, 48, q.me ? '#fff' : S, { anchor: 'start', sw: 0, font: 'body' })).join('')); y += h + 26; });
    const ty = Array.isArray(o.typing) ? (t >= o.typing[0] && t < o.typing[1] ? 1 : 0) : (o.typing || 0);
    if (ty) s += G(150, y + 44, pop(t, Array.isArray(o.typing) ? o.typing[0] : 0, .2), 0, R(-80, -44, 160, 88, 40, '#fff', 6) + [0, 1, 2].map(i => C(-36 + i * 36, sin(t * 9 - i) * 8, 11, '#9aa0b8', 0)).join(''));
    s += `</g></g><rect width="${W}" height="262" fill="#fff"/><path d="M0,262 h${W}" stroke="#d9dde8" stroke-width="5"/>` + C(120, 150, 0, 'none', 0)
      + G(0, 190, 1, 0, L('M60,24 l-26,-26 l26,-26', '#3d8bf0', 9) + C(160, 0, 50, o.avatar || '#ffcf3f', 6) + C(160, -12, 20, '#c98d62', 0) + P('M126,30 q34,-34 68,0', '#c98d62', 0) + T(name, 236, 4, 60, S, { anchor: 'start', sw: 0, font: 'body' }) + (o.online === 0 ? '' : C(196, 36, 13, '#35c46a', 5)) + T(ty ? 'typing…' : o.online === 0 ? 'last seen recently' : 'online', 238, 50, 32, '#8a92a8', { anchor: 'start', sw: 0, font: 'body' }));
    s += `<rect y="1560" width="${W}" height="360" fill="#fff"/><path d="M0,1560 h${W}" stroke="#d9dde8" stroke-width="5"/>` + R(50, 1600, 820, 110, 55, '#f4f6fb', 5) + T(o.draft == null ? 'Message' : o.draft + (t % 1 < .5 ? '|' : ''), 100, 1672, 46, o.draft == null ? '#aab0c4' : S, { anchor: 'start', sw: 0, font: 'body' }) + (o.clock ? T(o.clock, 1030, 1830, 34, '#aab0c4', { anchor: 'end', sw: 0, font: 'body' }) : '');
    return s;
  }
  // video call. o: { main: character svg at its feet origin, pip: character svg, name, bg / pipBg: colour or svg (1080x1920 world), big: 1..1.5 grows the small window,
  //                 status: 'live' | 'ringing' | 'ended', dur: seconds shown on the timer, mainAt: [x, y, s], pipAt: [x, y, s], glitch: 0..1 }
  function videoCall(t, o = {}) {
    const big = o.big || 1, st = o.status || 'live', ma = o.mainAt || [440, 1960, 1.4], pa = o.pipAt || [0, 760, 1.25], bg = o.bg || '#ffd6e6', pbg = o.pipBg || '#3d4f7c', gz = o.glitch || 0;
    const fill = (b, x, y, w, h, st2) => /^#/.test(b) ? box(x, y, w, h, b) + (st2 ? Array.from({ length: Math.ceil(w / 130) }, (_, i) => box(x + i * 130, y, 65, h, mixc(b, '#000000', .05))).join('') : '') : b;
    const dur = o.dur == null ? t : o.dur, mmss = Math.floor(dur / 60) + ':' + String(Math.floor(dur % 60)).padStart(2, '0');
    let s = `<rect width="${W}" height="${H}" fill="#15131f"/><clipPath id="vcm"><rect x="50" y="300" width="980" height="1000" rx="50"/></clipPath><g clip-path="url(#vcm)">` + fill(bg, 50, 300, 980, 1000, 1)
      + (st === 'ringing' ? [0, 1, 2].map(i => { const k = (t * .6 + i / 3) % 1; return `<circle cx="540" cy="800" r="${f(120 + k * 380)}" fill="none" stroke="#fff" stroke-width="10" opacity="${f2((1 - k) * .6)}"/>`; }).join('') : '')
      + (o.main ? G(ma[0] + (gz ? (flick(t, 3, 14) - .5) * 40 * gz : 0), ma[1], ma[2], 0, o.main) : '') + (gz ? Array.from({ length: 5 }, (_, i) => box(50, 300 + flick(t, i + 5, 10) * 960, 980, 10 + flick(t, i, 10) * 30, '#fff', `opacity="${f2(.25 * gz)}"`)).join('') : '')
      + (st === 'ended' ? box(50, 300, 980, 1000, '#15131f', 'opacity=".6"') + T('CALL ENDED', 540, 830, 90, '#fff', { sw: 0 }) : '') + '</g>' + R(50, 300, 980, 1000, 50, 'none', 10)
      + G(70, 322, 1, 0, R(0, 0, 120 + (o.name || 'Zoe').length * 26 + 130, 70, 35, '#15131f', 0, 'opacity=".7"') + C(40, 35, 13, st === 'live' ? '#35c46a' : '#ffd23f', 0) + T(o.name || 'Zoe', 70, 50, 42, '#fff', { anchor: 'start', sw: 0, font: 'body' }) + T(st === 'ringing' ? 'calling' + '.'.repeat(1 + Math.floor(t * 2) % 3) : mmss, 90 + (o.name || 'Zoe').length * 26, 50, 36, '#cfd3e6', { anchor: 'start', sw: 0, font: 'body', extra: 'xml:space="preserve"' }))
      + G(940, 357, 1, 0, [0, 1, 2, 3].map(i => box(i * 16, -i * 9, 10, 12 + i * 9, i < 3 - Math.round(gz * 2) ? '#fff' : '#6a6f8a')).join(''));
    if (o.pip !== 0) s += G(lerp(840, 540, (big - 1) * 2), lerp(1060, 1000, (big - 1) * 2), big, 0, `<clipPath id="vcp"><rect x="-170" y="-220" width="340" height="440" rx="36"/></clipPath><g clip-path="url(#vcp)">${fill(pbg, -170, -220, 340, 440)}${o.pip ? G(pa[0], pa[1], pa[2], 0, o.pip) : ''}</g>` + R(-170, -220, 340, 440, 36, 'none', 12, 'stroke="#fff"') + R(-170, -220, 340, 440, 36, 'none', 4));
    return s + G(540, 1640, 1, 0, C(-170, 0, 62, '#3a3550', 7) + R(-190, -30, 26, 60, 13, '#fff', 0, 'transform="translate(8 0)"') + P('M-204,-6 q22,46 44,0', 'none', 6, 'stroke="#fff"') + C(0, 0, 74, '#e0352f', 7) + R(-36, -12, 72, 24, 12, '#fff', 0, 'transform="rotate(135)"') + C(170, 0, 62, '#3a3550', 7) + R(144, -20, 36, 40, 8, '#fff', 0) + P('M184,-6 l18,-12 v36 l-18,-12Z', '#fff', 0));
  }
  // a phone held up in front of a softened background. o: { bg: scene | svg, x, y, s, tilt, thumb: 1, dim: .45 }
  function phoneView(screen, o = {}) { const s = o.s || 1.5, x = o.x == null ? 540 : o.x, y = o.y == null ? 900 : o.y, bg = o.bg ? `<g filter="url(#sdof7)">${o.bg}</g><rect width="${W}" height="${H}" fill="#15131f" opacity="${o.dim == null ? .45 : o.dim}"/>` : '';
    return `<defs>${DEFS}</defs>` + bg + phone(x, y, s, o.tilt || 0, screen) + (o.thumb === 0 ? '' : G(x + 236 * s, y + 210 * s, s, (o.tilt || 0) - 12, R(-110, -44, 260, 88, 44, o.skin || '#f3c7a1', 8) + L('M-84,-14 q16,-12 34,-4', 'rgba(255,255,255,.5)', 7))); }

  return { Scene, TM, ORDER, DEPTH, yoga, yogi, yogaMat, yogaHeater, yogaThermo, yogaGong, gym, gymBell, gymPlate, gymBag, gymBench, bedroom, doorway, bathroom, street, barbershop, barberChair, dentist, waitingRoom, cafe, studio, studioPiano, boombox, studioFern, cafeTable, cafeChair, parasolTable, pigeon, stringLights, chatScreen, chat, videoCall, phoneView, facades, dentChair: dentChairF, dentChairSide, fishTank, mirrorProp, sinkProp,
    kit: { box, band, wall, wallpaper, tilesPat, planks, tilesFloor, baseboard, topShade, shaft, motes, clock, ledClock, fan, skyL, cityL, winFrame, curtains, blinds, walker, car, tree, leaves, steamUp, frameArt, sh, gl, dk, mixc, flick, pizzaTower, calendarProp, invitePin, notePin, tvScreen, drip, lampPost, rowsY, hash, neon, awning, glass, clippings, bulbs, notes, pizzaPoster, bedProp, trophy, cactus, doorLeaf } };
})();
function bedroom(t, o = {}) { return SET.bedroom(t, { fg: 0, ...o }).flat(1); }
function doorway(t, open = 0) { return SET.doorway(t, { open, fg: 0 }).flat(1); }
function bathroom(t) { return SET.bathroom(t, { sink: 0, fg: 0, mirror: false }).flat(1); }
const sink = t => SET.sinkProp(t);
const mirrorFrame = (inner, crack = 0) => SET.mirrorProp(inner, crack);
function street(t, o = {}) { return SET.street(t, { fg: 0, people: 0, ...o }).flat(1); }
function barbershop(t) { return SET.barbershop(t, { fg: 0, clockWall: 0 }).flat(1); }
function dentist(t) { return SET.dentist(t, { fg: 0, clockWall: 0, xray: 0 }).flat(1); }
const dentChair = (x, y, s = 1, o) => SET.dentChair(x, y, s, o);
function waitingRoom(t) { return SET.waitingRoom(t, { fg: 0, clockWall: 0, serving: 0 }).flat(1); }
function cafe(t) { return SET.cafe(t, { fg: 0, pigeons: 0 }).flat(1); }
const cafeTable = (t, o = {}) => SET.cafeTable(t, o);
const cafeChair = (x, s = 1) => SET.cafeChair(x, s);
const chatScreen = (t, name, msgs, typing = 0) => SET.chatScreen(t, name, msgs, typing);
