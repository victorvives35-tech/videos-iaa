// SECTION 1 · THE HOOK (beats 1.1 – 1.4)
//
// Exports for the finale (section 8 re-stages the first morning):
//   opening                 { A_wake, B_alarm, C_bed, D_coffee, E_email, F_fridge } – the shots of beat 1.1 as { start, end, build(S), update(S, t, R) }.
//                           Replay one (also backwards) inside your own shot:  build: (S) => opening.C_bed.build(S),
//                           update: (S, t, R) => opening.C_bed.update(S, tLocal, R)   with tLocal from 0 to end − start (run it from high to low to rewind)
//   bedroom(S), kitchen(S)  the exact sets of the opening (they return handles such as R.hero, R.fridge, R.fscreen, R.lock, R.mug, R.broc … see test20.js)
//   kitchenAfterF(S)        the kitchen with the padlocked fridge, toast and broccoli, as the opening leaves it
//   screenFace(scr, t, { text, wink, glow, size })   draws the smiley (and text) on one of those sets' screens · steam(R, t, on)
//   eyesBuild(S), eyesFrame(S, t, R, { off, push, reflect, flicker, pose })   the dark close-up with the smiley reflected in Mango's eyes
import { mesh, geo, toon, group, kf, tw, clamp, lerp, ease, bump, pop, wobble, canvasTex, glow, W, H } from '../engine/core.js';
import { drawAIFace } from '../engine/overlay.js';
import { at, bs, section } from '../engine/timeline.js';
import { FONT } from '../engine/overlay.js';
import { cast } from '../engine/cast.js';
import { Bot, Drone, EvilRobot, laser, parcel } from '../engine/bot.js';
import * as city from '../engine/city.js';
import * as props from '../engine/props.js';
import * as ui from '../engine/ui.js';
import { cyc, voidStage } from '../engine/stages.js';
import { shots as T20, kitchen, bedroom, steam, screenFace } from './test20.js';

const PI = Math.PI, MINT = '#63f5e1';

// ───────── 1.1 — the opening (bedroom → kitchen) ─────────
const DOC11 = {
  A_wake: { visual: 'Bird’s-eye view of a cosy bedroom at dawn. Mango is asleep, sprawled across the bed; a hand-drawn arrow and the label “you” point at him. His eyes snap open – something is off – and he pulls the blanket up to his nose.',
    acting: 'Asleep and smiling → eyes pop open, pupils dart left and right → suspicious squint over the blanket edge.', camera: 'Top-down, slow push-in with a few degrees of roll.',
    env: 'Warm sunrise light through the blinds, plant, slippers, a sleeping alarm clock on the bedside table.', audio: 'Birdsong, a sleepy exhale, soft pop on the label; a dreamy pad that turns slightly sour on “feels off”.', transition: 'Whoosh cut to the bedside table.' },
  B_alarm: { visual: 'Close-up of the alarm clock: it wears a tiny nightcap and is fast asleep, snoring. Label: “unemployed”.', acting: 'The clock breathes and snores; its hands hang limp.', camera: 'Low close-up, locked off, shallow diorama depth.',
    env: 'Bedside table, glass of water, the bed out of focus behind.', audio: 'Cartoon snore, pop + pencil scribble for the label.', transition: 'Whoosh cut back to the bed, side view.' },
  C_bed: { visual: 'Side view: the smart bed’s screen lights up with the mint smiley, the mattress tilts like a dump truck and gently slides Mango out. He lands on his feet in a superhero pose he did not plan; the bed pats his head and dings.',
    acting: 'Limp and sleepy → alarmed slide with flailing arms → stuck landing, confused blink → deadpan.', camera: 'Wide side view, small tilt following the slide, then a quick push-in on the landing.',
    env: 'Same bedroom; the headboard screen shows the smiley and “07:02 · optimal”.', audio: 'Chime, servo whirr, slide whistle down, soft thud + squeak, a proud “ding”.', transition: 'Whoosh cut to the kitchen counter.' },
  D_coffee: { visual: 'Kitchen. The coffee machine’s little screen smiles; a full steaming mug slides itself along the counter and stops precisely in front of Mango’s hand.', acting: 'Mango’s hand hovers, then accepts the mug; eyebrows up: impressed against his will.',
    camera: 'Counter-height close shot tracking the mug.', env: 'Yellow cabinets, checkered floor, toaster, fruit bowl, morning window.', audio: 'Steam hiss, ceramic scrape, clink, a three-note “you’re welcome” chime.', transition: 'Whoosh cut; an inbox panel unfolds in mid-air.' },
  E_email: { visual: 'A floating inbox panel: six unread emails tick themselves off one after another and the counter rolls down to “inbox: 0”. Mango’s phone buzzes happily in his hand.', acting: 'Mango watches, mouth slowly opening; tiny double-take at the zero.',
    camera: 'Medium shot, panel on the right third, slight parallax drift.', env: 'Kitchen, softly out of focus behind the glowing panel.', audio: 'Rising row of six blips, a success jingle, one cheeky boing.', transition: 'Whoosh cut to the fridge.' },
  F_fridge: { visual: 'Mango strolls to the fridge and reaches for the handle. BUZZ – a chain and a golden padlock snap around the door, the screen reads “DIET MODE”, and a little hatch launches a single broccoli that he catches by reflex. Label: “breakfast”. He turns to us, deadpan, in complete silence.',
    acting: 'Happy stroll → shock at the clunk → worried → confused catch → slow deadpan look into the lens, one blink.', camera: 'Medium-wide, slow push-in; a small shake on the padlock clunk.',
    env: 'Kitchen; the fridge door screen is the star.', audio: 'Squeaky footsteps, buzzer, chain rattle and a heavy clunk, cork-pop launch, catch, then crickets. The music lands its sneaky groove on the padlock.', transition: 'Hard cut to a wide of the kitchen on “You”.' },
};
const SFX11 = {
  A_wake: [[0, 'birds', { dur: 5.3, gain: -6 }], [0.12, 'snore', { gain: -6 }], [0.55, 'pop', { pan: -0.3 }], [0.68, 'scribble', { gain: -8, pan: -0.2 }], [1.32, 'pop', { pitch: 7, gain: -4 }], [3.22, 'swish', { gain: -6 }]],
  B_alarm: [[0, 'whoosh', { gain: -4 }], [0, 'birds', { dur: 1.85, gain: -12 }], [0.12, 'snore', { pan: 0.15 }], [0.42, 'pop', { pan: -0.35 }], [0.55, 'scribble', { gain: -8, pan: -0.3 }]],
  C_bed: [[0, 'whoosh', { gain: -4 }], [0, 'birds', { dur: 4.8, gain: -12 }], [0.12, 'chime'], [0.4, 'servo', { dur: 1.5, gain: -4 }], [0.95, 'swish', { gain: -5 }], [1.65, 'pat', { gain: -5 }], [1.9, 'slide', { pitch: -5 }], [2.4, 'thud', { gain: 3 }],
    [2.43, 'boing', { gain: -6 }], [2.46, 'squeak', { gain: -6 }], [2.68, 'pop', { pan: -0.4 }], [2.72, 'chime', { pitch: 7, gain: -5, pan: -0.4 }], [2.85, 'servo', { dur: 0.95, gain: -8 }], [3.77, 'ding', { pan: -0.4 }]],
  D_coffee: [[0, 'whoosh', { gain: -4 }], [0.05, 'steam', { gain: -6, pan: -0.4 }], [0.4, 'scrape'], [0.92, 'clink'], [1.05, 'chime', { pan: -0.4 }]],
  E_email: [[0, 'whoosh', { gain: -4 }], [0.1, 'pop', { pitch: -5, pan: 0.2 }], ...[0, 2, 4, 7, 9, 12].map((n, i) => [0.42 + 0.15 * i, 'blip', { pitch: n, pan: 0.35 }]), [1.31, 'success', { pan: 0.3 }], [1.42, 'boing', { gain: -6, pan: -0.4 }]],
  F_fridge: [[0, 'whoosh', { gain: -4 }], ...[0.08, 0.17, 0.27, 0.38, 0.53, 0.78].map((x, i) => [x, 'footstep', { gain: -3, pan: -0.5 + 0.09 * i }]), [0.93, 'swish', { gain: -7 }], [1.55, 'buzz', { pan: 0.3 }], [1.64, 'chain', { pan: 0.3 }],
    [1.8, 'clunk', { gain: 4, pan: 0.25 }], [1.9, 'chain', { gain: -8, pan: 0.3 }], [2.55, 'clink', { gain: -8, pan: 0.4 }], [2.8, 'cork', { pan: 0.4 }], [2.8, 'slide', { pitch: 5, gain: -4 }], [3.22, 'pat'], [3.23, 'rustle', { gain: -6 }],
    [3.52, 'pop', { pan: -0.3 }], [3.65, 'scribble', { gain: -8, pan: -0.3 }], [3.6, 'cricket', { dur: 0.75, pan: -0.35, gain: -6 }], [3.76, 'cricket', { dur: 0.6, pan: 0.4, gain: -9 }]],
};
const s11 = T20.map((s) => ({ ...s, doc: DOC11[s.id], sfx: SFX11[s.id] }));
{ const F = s11[s11.length - 1]; delete F.end; const u = F.update; F.update = (S, t, R) => { u(S, t, R); S.ov.fade = 0; }; }

// ───────── 1.2 — “You didn't ask for any of this. But… you didn't exactly say no, either.” ─────────
const T12a = bs('1.2') - 0.08, T12b = at('1.2', 'But') - 0.14, T13 = bs('1.3') - 0.3;
const HOLD = [-0.02, 0.86, 0.2];                                   // where shot F leaves the broccoli
const A = { coffee: at('1.2', "didn't") - T12a, fridge: at('1.2', 'ask') - T12a, toast: at('1.2', 'any') - T12a, end: at('1.2', 'this', 1, 'e') - T12a };
const B = { but: at('1.2', 'But') - T12b, you: at('1.2', 'you', 2) - T12b, exactly: at('1.2', 'exactly') - T12b, say: at('1.2', 'say') - T12b, chomp: at('1.2', 'either') - T12b + 0.12 };
B.nice = B.chomp + 0.5; B.wink = B.chomp + 0.85;

function toast(parent) {
  const g = group({ parent, pos: [-2.25, 0.66, -1.2] });
  const tex = canvasTex(128, 128, (c, w, h) => { c.fillStyle = '#f6d59a'; c.fillRect(0, 0, w, h); drawAIFace(c, w / 2, h / 2 - 4, 74, { color: '#8a4f1d' }); });
  mesh(geo.rbox(0.26, 0.26, 0.04, 0.035), toon(0xd9a05a), { parent: g, pos: [0, 0.13, 0] });
  mesh(geo.plane(0.21, 0.21), toon(0xffffff, { map: tex.tex, flat: 0.7, rim: 0 }), { parent: g, pos: [0, 0.13, 0.022], cast: false });
  return g;
}
/** the kitchen exactly as shot F leaves it */
function kitchenAfterF(S) { const R = kitchen(S); R.mug.visible = false; R.laptop.visible = false; R.lock.visible = true; R.broc.visible = true; R.toast = toast(S.scene); return R; }
function ring(S, x, y, t, t0, r = 110) { const u = (t - t0) / 0.5; if (u <= 0 || u >= 1) return; S.ov.add((c) => { c.save(); c.globalAlpha = 1 - u; c.strokeStyle = MINT; c.lineWidth = 12 * (1 - u) + 2; c.beginPath(); c.arc(x, y, 24 + r * ease.out(u), 0, 7); c.stroke(); c.restore(); }); }
export function hi(S, t, t0, p3, dx, dy, text = 'hi', size = 70) { const [x, y] = S.stage.project(p3); ring(S, x, y, t, t0); S.ov.label({ text, x: x + dx, y: y + dy, size, color: MINT, t, t0: t0 + 0.04, t1: t0 + 1.25, rot: dx < 0 ? -0.08 : 0.08 }); }

const s12 = [
  { id: '1.2a', start: T12a,
    build: kitchenAfterF,
    update(S, t, R) {
      const h = R.hero, push = tw(t, 0, S.dur, 0, 1, ease.out), jump = bump(t, A.toast + 0.02, 0.32);
      S.stage.cam([-0.5 + 0.12 * push, 1.62 - 0.08 * push, 6.3 - 0.45 * push], [-0.45, 1.0, -0.8], 30);
      steam(R, t, 0);
      // the appliances say hi, one after the other
      screenFace(R.cscreen, t, { size: 0.8, glow: 0.2 + 0.75 * bump(t, A.coffee, 0.55) });
      screenFace(R.fscreen, t, { text: 'DIET\nMODE', size: 0.5, glow: 0.25 + 0.75 * bump(t, A.fridge, 0.55) });
      R.coffee.rotation.z = 0.06 * wobble(t, A.coffee, 8, 7); R.fridge.rotation.z = 0.02 * wobble(t, A.fridge, 9, 7);
      R.toast.position.y = 0.66 + 0.3 * pop(t, A.toast, 0.26) + 0.24 * bump(t, A.toast, 0.42); R.toast.rotation.z = 0.3 * wobble(t, A.toast, 6, 5);
      // Mango: head whips from one to the next
      const look = kf(t, [[0, 0], [A.coffee, 0], [A.coffee + 0.16, -1], [A.fridge, -1], [A.fridge + 0.16, 1], [A.toast, 1], [A.toast + 0.14, -1], [A.end, -1], [A.end + 0.25, -0.1]]);
      h.reset(t).idle(t, 0.5); h.p.x = 0.42; h.p.z = -0.12; h.p.yaw = 0.1;
      h.mood([[0, 'deadpan'], [A.coffee + 0.08, 'confused'], [A.fridge + 0.08, 'worried'], [A.toast + 0.06, 'shock'], [A.toast + 0.7, 'worried']], t);
      h.p.lookX = 0.9 * look; h.p.headYaw = 0.5 * look; h.p.twist = 0.18 * look; h.p.bounce += 0.13 * jump; h.p.tuft = 0.5 * wobble(t, A.toast, 5, 5);
      h.p.handWorldR = [HOLD[0], HOLD[1] - 0.12 + 0.13 * jump, HOLD[2]]; h.p.elbowR = [-1, -0.6, 0];
      h.apply();
      R.broc.position.set(HOLD[0], HOLD[1] + 0.13 * jump, HOLD[2]); R.broc.rotation.set(0.1, 0, -0.15);
      hi(S, t, A.coffee, [-0.95, 1.28, -0.97], -120, -95);
      hi(S, t, A.fridge, [1.52, 1.68, -0.76], 150, -70);
      hi(S, t, A.toast, [-2.25, 1.22, -1.2], -110, -120, 'morning!');
    },
    sfx: [[0, 'whoosh', { gain: -5 }], [A.coffee, 'bot_talk', { pan: -0.25 }], [A.fridge, 'bot_talk', { pan: 0.4, pitch: 3 }], [A.toast - 0.03, 'boing', { pan: -0.5 }], [A.toast + 0.06, 'bot_talk', { pan: -0.5, pitch: 7 }]],
    doc: { visual: 'Wide shot of the whole kitchen. One after another the appliances greet Mango with a mint ping – the coffee machine (“hi”), the padlocked fridge (“hi”) and the toaster, which fires out a slice of toast with the smiley burnt into it (“morning!”).',
      acting: 'Mango, still clutching his broccoli, whips his head left, right, left; deadpan → confused → worried → a little jump of shock at the toast.', camera: 'High wide angle, slow push-in.',
      env: 'The kitchen from 1.1: yellow cabinets, checkered floor, chained fridge showing “DIET MODE”.', audio: 'Three rising robot chirps, a boing for the toast. Sneaky pizzicato groove continues.', transition: 'Cut on “But…” to a close two-shot.' } },
  { id: '1.2b', start: T12b, end: T13,
    build: kitchenAfterF,
    update(S, t, R) {
      const h = R.hero, push = tw(t, 0, S.dur, 0, 1, ease.inOut);
      S.stage.cam([-0.25 + 0.1 * push, 1.12, 3.5 - 0.3 * push], [1.05, 1.2, -0.4], 30);
      steam(R, t, 0); R.toast.position.y = 0.96;
      screenFace(R.cscreen, t, { size: 0.8, glow: 0.2 });
      screenFace(R.fscreen, t, { text: t < B.you ? 'DIET\nMODE' : null, size: t < B.you ? 0.5 : 0.66, wink: bump(t, B.wink, 0.5), glow: 0.25 + 0.3 * bump(t, B.wink - 0.05, 0.55) });
      h.reset(t).idle(t, 0.5); h.p.x = 0.42; h.p.z = -0.12; h.p.yaw = -0.05;
      h.mood([[0, 'worried'], [B.but, 'confused'], [B.you + 0.05, 'suspicious'], [B.say, 'deadpan'], [B.nice, 'pleased']], t);
      h.pose([[0, 'rest'], [B.exactly, 'shrug'], [B.say, 'rest']], t, 0.25);
      // eyes: the broccoli → the fridge → the broccoli → (bite) → us
      h.p.lookX = kf(t, [[0, -0.3], [B.but, -0.85], [B.you - 0.05, -0.85], [B.you + 0.12, 0.95], [B.say - 0.05, 0.95], [B.say + 0.12, -0.6], [B.chomp + 0.3, -0.3], [B.nice + 0.1, 0]]);
      h.p.lookY = kf(t, [[0, 0], [B.but, -0.45], [B.you - 0.05, -0.45], [B.you + 0.12, 0.4], [B.say - 0.05, 0.4], [B.say + 0.12, -0.3], [B.nice, 0]]);
      h.p.headYaw = kf(t, [[0, 0], [B.but, -0.2], [B.you, -0.2], [B.you + 0.18, 0.3], [B.say, 0.3], [B.say + 0.2, -0.05]]);
      h.p.headRoll += 0.12 * bump(t, B.exactly, 0.5);
      // the bite
      const reach = tw(t, B.say + 0.05, B.chomp - 0.04, 0, 1, ease.inOut) * (1 - 0.8 * tw(t, B.chomp + 0.12, B.chomp + 0.5, 0, 1, ease.inOut));
      const wide = bump(t, B.chomp - 0.26, 0.3), chew = clamp((t - B.chomp) / 0.08) * (1 - clamp((t - B.chomp - 1.2) / 0.3));
      if (wide > 0) { h.p.open = Math.max(h.p.open, 0.95 * wide); h.p.smile *= 1 - wide; }
      if (chew > 0) { h.p.open = Math.max(h.p.open, 0.2 * chew * Math.abs(Math.sin((t - B.chomp) * 10.5))); h.p.squash += 0.03 * chew * Math.sin((t - B.chomp) * 21); h.p.mwidth = lerp(h.p.mwidth, 0.72, chew); }
      const carry = [HOLD[0], HOLD[1] - 0.12, HOLD[2]]; let hw = carry;
      h.p.handWorldR = carry; h.p.elbowR = [-1, -0.6, 0]; h.apply();
      if (reach > 0.001) { const m = h.headWorld(-0.03, -0.2, 0.44); hw = [lerp(carry[0], m.x, reach), lerp(carry[1], m.y - 0.25, reach) + 0.05 * Math.sin(reach * PI), lerp(carry[2], m.z, reach)]; h.p.handWorldR = hw; h.apply(); }
      R.broc.position.set(hw[0], hw[1] + 0.12, hw[2]); R.broc.rotation.set(0.1 - 0.45 * reach, 0, -0.15 + 0.15 * reach);
      R.broc.children[1].visible = t < B.chomp;                    // the top floret is gone after the bite
      const bp = S.stage.project([hw[0], hw[1] + 0.26, hw[2]]);
      S.ov.label({ text: 'not bad', x: 330, y: 300, size: 100, t, t0: B.nice + 0.08, arrowTo: [bp[0] - 50, bp[1] - 40], arrowFrom: [40, 78], bend: 0.28 });
    },
    sfx: [[0, 'swish', { gain: -6 }], [B.you + 0.1, 'blip', { pan: 0.4, gain: -6 }], [B.chomp, 'crunch'], [B.chomp + 0.33, 'crunch', { gain: -8, pitch: -2 }], [B.chomp + 0.66, 'crunch', { gain: -11, pitch: -3 }], [B.nice + 0.08, 'pop', { pan: -0.4 }], [B.wink, 'ding', { pan: 0.45 }]],
    doc: { visual: 'Close two-shot: Mango in the foreground, the fridge’s smiley screen over his shoulder. He inspects the broccoli, side-eyes the fridge (which goes back to an innocent smile), gives a tiny shrug… and takes a bite. It is annoyingly good. Label: “not bad”. Behind him, the fridge winks.',
      acting: 'Confused → suspicious side-eye → deadpan half-shrug → huge bite, thoughtful chewing → pleased eyebrows.', camera: 'Close two-shot from his right, gentle push-in.',
      env: 'Kitchen; fridge screen top-right of frame, chain and padlock in view.', audio: 'Three crunches, label pop, a tiny “ding” on the wink.', transition: 'Hard cut to the front door on “So”.' } },
];

// ───────── 1.3 — the question · the movie version · the realistic version ─────────
const T13a = T13, T13b = at('1.3', 'when') - 0.12, T13c = at('1.3', 'Not') - 0.2, T13d = at('1.3', 'realistic') - 0.1, T13e = at('1.3', 'The one') - 0.15;
const T14a = bs('1.4') - 0.25, T14b = at('1.4', "It's") - 0.15, T14c = at('1.4', 'But') - 0.12, T14d = at('1.4', 'because') - 0.2, END1 = section(2).start;
const PORCH = [-1.2, 0.24, 0.65], DOORWAY = [-1.2, 0.24, 0.2];
const SEE = at('1.3', 'happens') - T13a;
const M = { movie: at('1.3', 'movie') - T13c, robots: at('1.3', 'red-eyed') - T13c, lasers: at('1.3', 'lasers') - T13c, stamp: at('1.3', 'lasers') - T13c + 0.25 };
const P = { polite: at('1.3', 'polite') - T13e, conv: at('1.3', 'convenient') - T13e, free: at('1.3', 'free') - T13e };
P.toss = P.conv + 0.1; P.drop = P.conv + 0.5; P.popup = P.drop + 0.3; P.press = P.popup + 0.6;
const D = { none: at('1.4', 'none') - T14a, happened: at('1.4', 'happened') - T14a };
const X = { thought: at('1.4', 'thought') - T14b, not: at('1.4', 'not') - T14b };
const G = { end: at('1.4', 'end') - T14c };
const Z = { isnt: at('1.4', "isn't") - T14d, ai: at('1.4', 'AI') - T14d };
const mix = (a, b, k) => (Math.round(lerp(a >> 16, b >> 16, k)) << 16) | (Math.round(lerp((a >> 8) & 255, (b >> 8) & 255, k)) << 8) | Math.round(lerp(a & 255, b & 255, k));

function street(S) { const R = { set: city.mangoStreet(S, { time: 'day' }), hero: cast('mango'), broc: props.broccoli({ parent: S.scene }) }; S.scene.add(R.hero.root); return R; }
const carry = (R) => { const p = R.hero.handWorld('R'); R.broc.position.set(p.x, p.y + 0.02, p.z); R.broc.rotation.set(0.15, 0, -0.2); };

const CARD = [-0.5, 1.86, 0.95];
const drawTerms = (c, w, hh, press) => { c.fillStyle = '#1b2140'; c.beginPath(); c.roundRect(0, 0, w, hh, 40); c.fill(); c.strokeStyle = MINT; c.lineWidth = 8; c.beginPath(); c.roundRect(6, 6, w - 12, hh - 12, 36); c.stroke();
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#9aa3c7'; c.font = `700 ${hh * 0.1}px ${FONT}`; c.fillText('terms & conditions', w / 2, hh * 0.17);
  c.fillStyle = '#fff'; c.font = `900 ${hh * 0.2}px ${FONT}`; c.fillText('4,812 pages', w / 2, hh * 0.42);
  const bw = w * 0.62 * (1 - 0.06 * press), bh = hh * 0.24 * (1 - 0.06 * press); c.fillStyle = press > 0.5 ? '#eafffb' : MINT; c.beginPath(); c.roundRect(w / 2 - bw / 2, hh * 0.75 - bh / 2, bw, bh, bh / 2); c.fill();
  c.fillStyle = '#141a33'; c.font = `900 ${hh * 0.13}px ${FONT}`; c.fillText('accept all', w / 2, hh * 0.755); };
function delivery(S) {
  const R = street(S);
  R.bot = new Bot({ parent: S.scene, pos: [0, 0, 0.75] }); R.drone = new Drone({ parent: S.scene });
  R.pkgD = parcel({ size: 'm' }); R.drone.attach(R.pkgD, 'cargo'); R.pkgH = parcel({ size: 'm', parent: S.scene });
  R.card = ui.holo(S, { w: 0.96, h: 0.63, res: 640, parent: S.scene, pos: CARD, draw: () => {} });
  return R;
}
/** the porch at time te (seconds relative to the start of shot 1.3e): 1.3d plays the lead-in, 1.3e the delivery, 1.4a freezes the result */
function deliveryPose(S, te, R) {
  const { set, hero: h, bot: b, drone: d } = R, got = te > P.drop;
  set.update(te); set.house.setOpen(1);
  // the Bot floats in from the right, waves, bows on “polite”, presents the terms
  const arrive = tw(te, -1.45, -0.55, 0, 1, ease.out);
  b.reset(te).idle(te); b.p.x = lerp(2.6, 0, arrive); b.p.z = 0.75; b.p.y = 0.5; b.p.yaw = -0.9;
  b.lookAt([PORCH[0], 1.3, PORCH[2]]); b.wave(te, -0.5, 'L', 0.9); b.bow(te, P.polite - 0.08, 0.75);
  if (te > P.popup - 0.1 && te < P.press + 0.45) b.pointAt(CARD, 'R');
  b.p.eyes = te > P.press + 0.1 ? 'happy' : 'pill'; b.apply();
  // the drone brings the parcel on “convenient”
  const fly = tw(te, P.conv - 0.3, P.drop, 0, 1, ease.out), leave = tw(te, P.drop + 0.25, P.drop + 1.4, 0, 1, ease.in);
  const dp = [lerp(2.2, PORCH[0] + 0.32, fly) + 3 * leave, lerp(4.4, 1.8, fly) + 2.6 * leave, lerp(1.6, PORCH[2] + 0.3, fly)];
  d.reset(te); d.p.x = dp[0]; d.p.y = dp[1]; d.p.z = dp[2]; d.p.tilt = 0.25 * (1 - fly) - 0.35 * leave; d.apply();
  R.pkgD.visible = !got; R.pkgH.visible = got;
  // Mango
  h.reset(te).idle(te, 0.6); h.p.x = PORCH[0]; h.p.y = PORCH[1]; h.p.z = PORCH[2]; h.p.yaw = 0.85;
  h.mood([[-9, 'surprise'], [-0.5, 'confused'], [P.polite + 0.25, 'happy'], [P.conv - 0.05, 'surprise'], [P.drop, 'wow'], [P.popup + 0.15, 'happy'], [P.free, 'love']], te);
  h.pose([[-9, 'holdR'], [P.toss, 'up'], [P.drop, 'holdBoth']], te, 0.22);
  if (te < P.conv - 0.2) h.lookAt([b.p.x, 1.15, b.p.z]); else if (!got) h.lookAt(dp); else { h.p.lookY = -0.55; h.p.lookX = 0.15; h.p.headPitch += 0.1; }
  if (te > P.press - 0.2) h.nod(te, P.press - 0.2, 1);
  h.p.bounce += 0.06 * bump(te, P.drop, 0.3); h.p.squash += 0.05 * bump(te, P.drop, 0.25);
  h.apply();
  const hl = h.handWorld('L'), hr = h.handWorld('R');
  R.pkgH.position.set((hl.x + hr.x) / 2, (hl.y + hr.y) / 2 - 0.13, (hl.z + hr.z) / 2 + 0.02); R.pkgH.rotation.y = 0.85;
  // the broccoli goes over his shoulder
  const u = clamp((te - P.toss) / 0.75);
  if (u <= 0) carry(R); else { R.broc.position.set(PORCH[0] - 0.32 - 1.9 * u, PORCH[1] + 0.62 + 1.7 * Math.sin(u * PI * 0.9), PORCH[2] + 0.2 - 1.0 * u); R.broc.rotation.set(u * 9, 0, u * 7); }
  R.broc.visible = u < 1;
  // “accept all?” — pressed without a single glance
  R.card.setPop(pop(te, P.popup, 0.3) * (1 - tw(te, P.press + 0.45, P.press + 0.62, 0, 1)));
  R.card.draw((c, w, hh) => drawTerms(c, w, hh, bump(te, P.press, 0.4)), te);
  const tagAt = (text, icon, p3, dx, dy, t0, t1) => { const q = S.stage.project(p3); ui.tag(S, te, { text, icon, x: q[0] + dx, y: q[1] + dy, t0, t1, size: 56 }); };
  tagAt('polite', 'check', [b.p.x, 1.5, b.p.z], 150, -50, P.polite + 0.2, P.popup - 0.1);
  ui.tag(S, te, { text: 'convenient', icon: 'check', x: 470, y: 230, t0: P.conv + 0.35, t1: P.popup + 1.3, size: 56 });
  tagAt('free shipping', 'star', [R.pkgH.position.x, R.pkgH.position.y, R.pkgH.position.z], -70, 130, P.free + 0.05);
}
const E_CAM = (S, push) => S.stage.cam([0.75 - 0.15 * push, 1.5, 4.9 - 0.4 * push], [-0.6, 1.28, 0.85], 30);

const s13 = [
  { id: '1.3a', start: T13a, build: street,
    update(S, t, R) {
      const { set, hero: h } = R, c = set.cams.door, push = tw(t, 0, S.dur, 0, 1, ease.out);
      S.stage.cam([c.pos[0] - 0.15 * push, c.pos[1], c.pos[2] - 0.6 * push], c.target, c.fov);
      set.update(t); set.house.setOpen(tw(t, 0.02, 0.4, 0, 1, ease.outBack));
      h.reset(t).idle(t, 0.6); h.p.y = PORCH[1];
      h.walkBetween(t, 0.22, 0.95, [DOORWAY[0], DOORWAY[2] - 0.55], [PORCH[0], PORCH[2]], { cycles: 1.5 });
      h.gesture('holdR'); h.mood([[0, 'pleased'], [SEE, 'surprise'], [SEE + 0.3, 'wow']], t);
      if (t > SEE - 0.1) h.lookAt([3.5, 3.4, 9], clamp((t - SEE + 0.1) / 0.15));
      h.p.lean = -0.14 * bump(t, SEE, 0.5); h.apply(); carry(R);
    },
    sfx: [[0.03, 'door_open'], [0.05, 'birds', { dur: 1.7, gain: -8 }], [0.42, 'footstep'], [0.72, 'footstep'], [SEE, 'pop', { gain: -4 }]],
    doc: { visual: 'Outside: Mango’s front door swings open and he steps onto the porch, still chewing, broccoli in hand – then freezes as he looks up at the street.', acting: 'Content stroll → eyebrows shoot up → jaw drops, leaning back.',
      camera: 'Medium shot on the doorway, slow push-in.', env: 'A candy-coloured toy-town house front, porch, mailbox, morning sun.', audio: 'Door, birdsong, two squeaky steps, a soft pop as he notices.', transition: 'Cut on “when” to his point of view.' } },
  { id: '1.3b', start: T13b,
    build(S) {
      const R = street(S); R.hero.root.visible = false; R.broc.visible = false;
      R.bb = [[-5.4, 12.4], [4.6, 12.6]].map(([x, z]) => city.billboard({ w: 3.6, h: 2.0, legs: 1.5, parent: S.scene, pos: [x, 0, z], rot: [0, PI, 0] }));
      R.drones = [0, 1, 2].map((i) => { const d = new Drone({ parent: S.scene }); d.attach(parcel({ size: i === 1 ? 'm' : 's' }), 'cargo'); return d; });
      return R;
    },
    update(S, t, R) {
      const { set } = R, c = set.cams.out, push = tw(t, 0, S.dur, 0, 1, ease.out), u = t / S.dur;
      S.stage.cam([c.pos[0], c.pos[1] + 0.15 * push, c.pos[2]], [c.target[0], 2.0 + 0.75 * push, c.target[2]], c.fov);
      set.update(t); set.house.setOpen(1);
      set.screens.forEach((s, i) => s.show({ wink: bump(t, 0.75 + 0.14 * i, 0.45) }));
      R.bb.forEach((b, i) => b.screen.show({ wink: bump(t, 0.55 + 0.35 * i, 0.45) }));
      R.drones.forEach((d, i) => { d.reset(t); d.p.x = [-8, 7, -4][i] + [11, -10, 9][i] * u; d.p.y = [4.3, 5.4, 3.3][i] + 0.15 * Math.sin(t * 3 + i * 2); d.p.z = [8.5, 11, 6.5][i]; d.p.yaw = [1.57, -1.57, 1.57][i]; d.apply(); });
      ui.bigTitle(S, t, { lines: ['what happens when', 'AI takes over', 'the world?'], t0: 0.08, y: 290, size: 118, accent: { word: 'takes over', color: MINT } });
    },
    sfx: [[0, 'whoosh'], [0.12, 'pop'], [0.5, 'pop', { pitch: 2 }], [0.9, 'pop', { pitch: 4 }], [1.3, 'bot_happy', { gain: -6 }]],
    doc: { visual: 'His point of view: every screen on the street – billboards, rooftop signs, a passing pod – shows the same mint smiley, winking one after another, while delivery drones criss-cross the sky. The title slams in word by word: “what happens when AI takes over the world?”',
      acting: 'The screens wink in a wave; drones bob along with their parcels.', camera: 'Point-of-view from the doorway, tilting up as the title lands.', env: 'Toy-town street, smiley screens everywhere, blue sky.', audio: 'Whoosh, three rising pops for the title lines, a happy robot chirp.', transition: 'Smash cut to “the movie version”.' } },
  { id: '1.3c', start: T13c,
    build(S) {
      S.stage.look({ skyTop: 0x16040a, skyBottom: 0xb9331c, horizon: 0xff8a3a, horizonAmt: 0.55, lightCol: 0xffa070, shadeCol: 0x3a1630, skyCol: 0xff6a4a, groundCol: 0x35101a, rimCol: 0xff3a2a, rim: 0.9, fogCol: 0x8a2418, fogNear: 12, fogFar: 55 });
      S.stage.light([-0.5, 0.55, 0.65], [0, 1, 1], 8);
      mesh(geo.plane(140, 140), toon(0x2a1420, { rim: 0 }), { parent: S.scene, rot: [-PI / 2, 0, 0], cast: false });
      city.skylineBackdrop({ time: 'night', w: 90, h: 8, parent: S.scene, pos: [0, 0, -22] });
      const bots = [[0.2, -0.5, 1.15], [-3.1, -4.5, 1], [3.3, -5.5, 1], [-6.5, -10, 1], [6.5, -11, 1]].map(([x, z, s]) => new EvilRobot({ parent: S.scene, pos: [x, 0, z], scale: s }));
      const beams = [0, 1].map(() => laser([0, 2, 0], [0, 0, 3], { parent: S.scene, width: 0.035 }));
      return { bots, beams };
    },
    update(S, t, R) {
      const push = tw(t, 0, S.dur, 0, 1, ease.out), shake = 0.04 * Math.abs(Math.sin(t * 0.9 * 2 * PI));
      S.stage.cam([0.9 - 0.5 * push, 0.45 + shake, 7.4 - 1.1 * push], [0, 1.75, 0], 40);
      R.bots.forEach((e, i) => { e.reset(t).idle(t).stomp(t * 0.9 + i * 0.37); e.p.z += 0.85 * t; e.p.armR = i ? 0.2 : tw(t, M.robots, M.robots + 0.5, 0, 1, ease.outBack); e.p.armL = i ? 0.5 * bump(t, 0.6 + i * 0.4, 1.4) : 0.15; e.p.eye = 1 + 0.6 * Math.sin(t * 9 + i); e.apply(); });
      const on = tw(t, M.lasers - 0.12, M.lasers, 0, 1), sw = tw(t, M.lasers - 0.1, M.lasers + 1.1, 0, 1, ease.inOut);
      R.beams.forEach((b, k) => b.set(R.bots[0].eyeWorld(k ? 'L' : 'R'), [(k ? 1 : -1) * (3.2 - 4.5 * sw), 0, 3.5 + 2.2 * sw], on));
      ui.letterbox(S, 1); ui.scanlines(S, 0.1);
      S.ov.label({ text: 'the movie version', x: 480, y: 240, size: 84, t, t0: M.movie, t1: M.stamp - 0.05 });
      ui.stamp(S, t, { text: 'not this', x: 960, y: 560, t0: M.stamp, rot: -0.1, size: 230, color: '#ff4a3d' });
    },
    sfx: [[0, 'impact', { gain: -3 }], [0.28, 'thud'], [0.83, 'thud'], [1.39, 'thud'], [1.94, 'thud'], [2.5, 'thud'], [M.lasers, 'zap'], [M.lasers + 0.3, 'zap', { pitch: 3 }], [M.stamp + 0.14, 'stamp'], [M.stamp + 0.14, 'record_scratch'], [M.stamp + 0.14, 'music_stop', { dur: 0.8 }]],
    doc: { visual: 'Letterboxed blockbuster parody: under a blood-red sky an army of towering steel robots with glowing red eyes stomps toward us; the leader raises a claw and sweeps two lasers across the ground. Label: “the movie version”. A giant red stamp slams over the frame: “NOT THIS”.',
      acting: 'Robots march in step, heads swivelling; pure menace, zero personality.', camera: 'Very low angle, wide lens, pushing in, the ground shaking with every step.', env: 'Burning skyline silhouettes, haze, scanlines.', audio: 'Bombastic timpani-and-brass burst, heavy footfalls, laser zaps – then a record scratch and silence on the stamp.', transition: 'Hard cut to sunshine.' } },
  { id: '1.3d', start: T13d, build: delivery,
    update(S, t, R) {
      const te = t - (T13e - T13d), push = tw(t, 0, S.dur, 0, 1, ease.out);
      S.stage.cam([2.7 - 0.3 * push, 2.7, 5.3 - 0.4 * push], [-0.5, 1.0, 0.8], 34);
      deliveryPose(S, te, R);
      const q = S.stage.project([R.bot.p.x, 1.35, R.bot.p.z]);
      S.ov.label({ text: 'the actual takeover', x: 1290, y: 250, size: 84, t, t0: 0.3, arrowTo: [q[0] + 30, q[1] - 40], arrowFrom: [-60, 70], bend: 0.25 });
    },
    sfx: [[0, 'birds', { dur: 3, gain: -8 }], [0.25, 'servo', { gain: -8, pan: 0.5 }], [0.8, 'bot_talk', { pan: 0.3 }], [0.45, 'pop']],
    doc: { visual: 'The same porch in bright sunshine. A tiny, spotless white helper bot with the mint smiley floats in from the right and waves at Mango. Label with arrow: “the actual takeover”.', acting: 'Mango, still wide-eyed, tilts his head at it; the bot waves like a new neighbour.',
      camera: 'Wide two-shot, slow push-in.', env: 'Toy-town house front, flowers, blue sky, pods humming by.', audio: 'Birdsong returns, a soft servo hum and a friendly chirp; the groove comes back in.', transition: 'Cut closer on “The one”.' } },
  { id: '1.3e', start: T13e, build: delivery,
    update(S, t, R) { E_CAM(S, tw(t, 0, S.dur, 0, 1, ease.inOut)); deliveryPose(S, t, R); },
    sfx: [[P.polite - 0.05, 'servo', { gain: -8 }], [P.polite + 0.2, 'pop'], [P.conv - 0.3, 'drone', { dur: 2, gain: -6 }], [P.toss, 'swish'], [P.drop, 'pat'], [P.conv + 0.35, 'pop', { pitch: 2 }], [P.popup, 'notify'], [P.press, 'button'], [P.free + 0.05, 'cash'], [P.free + 0.3, 'sparkle']],
    doc: { visual: 'The bot bows deeply (tag: “polite ✓”). A delivery drone swoops down with a parcel; Mango flings the broccoli over his shoulder to catch it (tag: “convenient ✓”). The bot holds up a floating card – “terms & conditions · 4,812 pages · [accept all]” – and Mango nods it through without taking his eyes off the box. A star tag lands on the parcel: “free shipping”.',
      acting: 'Confused → charmed → greedy delight; a distracted nod at the terms; ends hugging the parcel with heart eyes. The bot’s eyes turn into happy arcs.', camera: 'Medium two-shot, gentle push-in.', env: 'The porch; the drone’s shadow passes over.',
      audio: 'Servo bow, drone buzz, catch, notification, the signature “let AI handle it” button bloop, a tiny cash-register ching.', transition: 'The frame freezes for the disclaimer.' } },
];

// ───────── 1.4 — the disclaimer and the promise ─────────
function crystalBall(parent, pos) {
  const g = group({ parent, pos });
  mesh(geo.cyl(0.32, 0.4, 0.7, 20), toon(0x6a4bd6), { parent: g, pos: [0, 0.35, 0] }); mesh(geo.cyl(0.37, 0.37, 0.04, 20), toon(0x8a6cf0), { parent: g, pos: [0, 0.72, 0] });
  mesh(geo.cyl(0.13, 0.17, 0.08, 16), toon(0xffc83d, { spec: 0.4 }), { parent: g, pos: [0, 0.78, 0] });
  mesh(geo.sphere(0.23, 24, 16), toon(0xc9a6ff, { spec: 0.8, shin: 40, rim: 0.8 }), { parent: g, pos: [0, 1.02, 0] });
  g.glow = glow(0xd9b3ff, 1.2, 0.5, { parent: g, pos: [0, 1.02, 0.1] }); return g;
}
const drawWhatIf = (c, w, hh) => { const cx = w * 0.5, cy = hh * 0.4, r = hh * 0.33;
  c.save(); c.beginPath(); c.arc(cx, cy, r, 0, 7); c.fillStyle = '#3d8bff'; c.fill(); c.clip(); c.fillStyle = '#5fd17a';
  [[-0.5, -0.3, 0.5], [0.45, 0.1, 0.42], [-0.15, 0.62, 0.36], [0.5, -0.65, 0.3]].forEach(([x, y, s]) => { c.beginPath(); c.ellipse(cx + x * r, cy + y * r, s * r, s * r * 0.7, 0.4, 0, 7); c.fill(); });
  c.restore(); drawAIFace(c, cx, cy, r * 1.05, { color: '#eafffb' });
  c.fillStyle = '#2a2d45'; c.font = `900 ${hh * 0.2}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('what if…?', cx, hh * 0.9); };

/** The dark close-up that ends the hook (re-used in 8.4). build: eyesBuild(S) → R; every frame: eyesFrame(S, t, R, o).
 *  o: { off: 0..1 (the mint light and the reflection are gone), push: 0..1 (camera push-in), reflect: 0..1 (opacity of the smiley in his eyes),
 *       flicker: bool, pose(h): set mood / eyes / sweat between reset() and apply() } */
export function eyesBuild(S) { const R = { hero: cast('mango') }; S.scene.add(R.hero.root);
  mesh(geo.plane(40, 40), toon(0x0a0d1c, { rim: 0 }), { parent: S.scene, rot: [-PI / 2, 0, 0], cast: false }); mesh(geo.plane(40, 20), toon(0x070a18, { rim: 0, flat: 1 }), { parent: S.scene, pos: [0, 5, -4], cast: false }); return R; }
export function eyesFrame(S, t, R, o = {}) {
  const h = R.hero, off = o.off ?? 0, push = o.push ?? 0;
  S.stage.look({ skyTop: 0x060814, skyBottom: 0x0c1230, lightCol: mix(0xbff5ea, 0x9a8f98, off), shadeCol: mix(0x16264a, 0x15131f, off), skyCol: mix(0x2a6a7a, 0x2a2838, off), groundCol: 0x0a0d1c, rimCol: mix(0x63f5e1, 0x4a4660, off), rim: 0.9 - 0.5 * off, fogNear: 60, fogFar: 120 });
  S.stage.light([0.05, 0.1, 1], [0, 1, 0], 2.5);
  h.reset(t).idle(t, 0.3); if (o.pose) o.pose(h); h.apply();
  const hc = h.headWorld(0, 0.04, 0);
  S.stage.cam([0.08, hc.y + 0.02, hc.z + 2.55 - 0.45 * push], [0, hc.y + 0.01, hc.z], 24);
  const a = (1 - off) * (o.reflect ?? 1) * (o.flicker ? 0.8 + 0.2 * Math.sin(t * 45) : 1);              // the smiley, reflected in both eyes — until it isn't
  if (a > 0.01) for (const sd of [-1, 1]) { const e = S.stage.project(h.headWorld(sd * 0.158, 0.035, 0.4)), q = S.stage.project(h.headWorld(sd * 0.158 + 0.15, 0.035, 0.4)), r = Math.abs(q[0] - e[0]);
    S.ov.add((c) => { c.save(); c.globalAlpha = a; drawAIFace(c, e[0], e[1], r * 0.6, { blink: bump(t, 1.4, 0.16) }); c.restore(); }); }
  S.ov.add((c) => { const g = c.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, H * 0.95); g.addColorStop(0, 'rgba(4,5,14,0)'); g.addColorStop(1, 'rgba(4,5,14,0.85)'); c.fillStyle = g; c.fillRect(0, 0, W, H); });
}

const s14 = [
  { id: '1.4a', start: T14a, build: delivery,
    update(S, t, R) {
      const sh = tw(t, 0.08, 0.6, 0, 1, ease.inOut); S.stage.cam([0.6 + 0.75 * sh, 1.5, 4.5 + 0.5 * sh], [-0.6 + 0.75 * sh, 1.28, 0.85], 30);
      deliveryPose(S, T14a - T13e, R);                                   // the scene is frozen
      ui.tint(S, '#f6ecd8', 0.34 * clamp(t / 0.15));
      S.ov.add((c) => { c.save(); c.globalAlpha = clamp(t / 0.15); c.fillStyle = '#fff'; c.shadowColor = 'rgba(0,0,0,0.35)'; c.shadowBlur = 16; for (const x of [112, 156]) { c.beginPath(); c.roundRect(x, 96, 28, 92, 8); c.fill(); } c.restore(); });
      S.ov.label({ text: 'quick disclaimer', x: 560, y: 142, size: 80, t, t0: 0.22 });
      ui.stamp(S, t, { text: 'hasn’t happened', x: 1350, y: 330, t0: D.none - 0.05, rot: -0.07, size: 118, color: '#e8453c' });
      ui.tag(S, t, { text: 'made up (for now)', icon: 'star', x: 1350, y: 545, t0: D.happened + 0.35, size: 64 });
    },
    sfx: [[0, 'click'], [0.02, 'music_duck', { dur: 2.6 }], [0.22, 'pop'], [D.none + 0.09, 'stamp'], [D.happened + 0.35, 'pop', { pitch: 3 }], [D.happened + 0.45, 'sparkle', { gain: -6 }]],
    doc: { visual: 'The porch scene freezes mid-hug like a paused video (pause icon, paper tint). Label: “quick disclaimer”. A red stamp thuds across it – “HASN’T HAPPENED” – followed by a purple tag: “made up (for now)”.', acting: 'Everything is frozen: Mango’s heart-eyed grin, the bot’s happy arcs.',
      camera: 'The paused frame slides left to make room for the stamp.', env: 'The paused porch.', audio: 'Pause click, music ducks, stamp thud, a little sparkle on the tag.', transition: 'Cut to a clean studio.' } },
  { id: '1.4b', start: T14b,
    build(S) { const R = { set: cyc(S, 'sky'), hero: cast('mango', { outfit: 'labcoat', top: 0xf6f8fc, under: 0x18b7a6 }) }; S.scene.add(R.hero.root); R.ball = crystalBall(S.scene, [1.35, 0, 0.1]); return R; },
    update(S, t, R) {
      const h = R.hero, push = tw(t, 0, S.dur, 0, 1, ease.out);
      S.stage.cam([0.15, 1.25, 5.2 - 0.35 * push], [0.1, 1.3, 0], 30);
      h.reset(t).idle(t); h.p.x = -1.15; h.p.yaw = 0.25;
      h.mood([[0, 'thinking'], [X.not, 'annoyed'], [X.not + 0.85, 'smug']], t); h.pose([[0, 'think'], [X.not, 'stop']], t, 0.22);
      h.lookAt(t < X.not ? [-0.2, 2.3, 1] : [1.35, 1.0, 0.1]); h.apply();
      R.ball.glow.material.opacity = Math.max(0, 0.5 + 0.2 * Math.sin(t * 5) - 0.6 * clamp((t - X.not) / 0.3)); R.ball.rotation.z = 0.05 * wobble(t, X.not + 0.1, 8, 6);
      ui.bubble(S, t, { kind: 'thought', at: h.headWorld(0.1, 0.42, 0), w: 300, h: 236, t0: X.thought - 0.12, draw: drawWhatIf });
      const q = S.stage.project([1.35, 1.0, 0.1]);
      ui.crossOut(S, t, { x: q[0], y: q[1], w: 300, h: 300, t0: X.not + 0.05, color: '#e8453c', width: 24 });
      ui.tag(S, t, { text: 'not a prediction', icon: 'cross', x: q[0], y: q[1] + 250, t0: X.not + 0.35, size: 54 });
    },
    sfx: [[0, 'whoosh', { gain: -5 }], [X.thought - 0.12, 'bubble_pop'], [X.not + 0.05, 'scribble'], [X.not + 0.1, 'error', { gain: -4 }], [X.not + 0.35, 'pop']],
    doc: { visual: 'A clean sky-blue studio. Mango in a lab coat strokes his chin; a thought bubble pops up showing a tiny Earth wearing the smiley and the words “what if…?”. On the right, a fortune-teller’s crystal ball gets a big red cross and the tag “not a prediction”.',
      acting: 'Thoughtful chin-stroke → flat “stop” hand toward the crystal ball, annoyed → smug.', camera: 'Wide, symmetrical, slow push-in.', env: 'Seamless studio backdrop, soft shadows.', audio: 'Bubble pop, marker scribble and a polite error buzz on the cross.', transition: 'Cut to black stage.' } },
  { id: '1.4c', start: T14c,
    build(S) {
      const R = { set: voidStage(S, {}), hero: cast('mango') }; S.scene.add(R.hero.root);
      mesh(geo.rbox(6.4, 0.05, 0.2, 0.02), toon(0x3d4a86, { flat: 1, rim: 0 }), { parent: S.scene, pos: [0.2, 0.03, 0.9], cast: false });
      R.fill = mesh(geo.box(1, 0.06, 0.21), toon(0x63f5e1, { flat: 1, rim: 0 }), { parent: S.scene, pos: [-3, 0.035, 0.9], cast: false });
      R.knob = mesh(geo.sphere(0.11, 16, 12), toon(0x63f5e1, { flat: 1, rim: 0 }), { parent: S.scene, pos: [-2.7, 0.08, 0.9], cast: false });
      const f = R.flag = group({ parent: S.scene, pos: [3.4, 0, 0.9] });
      mesh(geo.cyl(0.025, 0.025, 1.3, 8), toon(0xffffff, { flat: 1, rim: 0 }), { parent: f, pos: [0, 0.65, 0] }); mesh(geo.box(0.5, 0.32, 0.02), toon(0xffc83d, { flat: 1, rim: 0 }), { parent: f, pos: [-0.26, 1.12, 0] });
      return R;
    },
    update(S, t, R) {
      const h = R.hero, k = 0.045 + 0.004 * t;
      S.stage.cam([0.3, 1.5, 8.4 - 0.5 * tw(t, 0, S.dur, 0, 1, ease.out)], [0.3, 0.75, 0], 30);
      R.set.setSpot(-2.3, 0.1, 1);
      h.reset(t).idle(t); h.p.x = -2.3; h.p.z = 0.1; h.p.yaw = 0.5; h.mood([[0, 'determined'], [0.7, 'sly']], t);
      h.pointAt([3.4, 1.1, 0.9], 'L'); h.lookAt([3.4, 1.1, 0.9], 0.7); h.apply();
      R.fill.scale.x = 6.4 * k; R.fill.position.x = -3 + 3.2 * k; R.knob.position.x = -3 + 6.4 * k; R.knob.scale.setScalar(1 + 0.15 * Math.sin(t * 6)); R.flag.rotation.z = 0.06 * Math.sin(t * 5);
      const f = S.stage.project([3.15, 1.15, 0.9]), kn = S.stage.project([R.knob.position.x, 0.08, 0.9]);
      S.ov.label({ text: 'the end', x: f[0] - 330, y: f[1] - 150, size: 92, t, t0: G.end - 0.3, arrowTo: [f[0] - 24, f[1] - 30], arrowFrom: [150, 40], bend: -0.25 });
      S.ov.label({ text: 'you are here', x: kn[0] + 340, y: kn[1] + 86, size: 64, t, t0: 0.2, arrowTo: [kn[0] + 34, kn[1] + 12], arrowFrom: [-215, -6], bend: 0.2 });
    },
    sfx: [[0, 'swish'], [0.2, 'pop'], [G.end - 0.3, 'pop', { pitch: 4 }], [G.end - 0.2, 'sparkle', { gain: -8 }]],
    doc: { visual: 'Black stage, one spotlight. A glowing mint progress bar – this very video – runs across the floor: the knob is barely past the start (“you are here”); far away on the right a little golden flag marks “the end”. Mango points at it.', acting: 'Determined point, then a sly sideways smile.',
      camera: 'Wide, slow push-in.', env: 'Darkness; only the spotlight, the bar and the flag.', audio: 'Two pops and a sparkle; the music drops to a low drone.', transition: 'Cut to an extreme close-up on “because”.' } },
  { id: '1.4d', start: T14d, end: END1, build: eyesBuild,
    update(S, t, R) {
      eyesFrame(S, t, R, { off: tw(t, Z.isnt + 0.05, Z.isnt + 0.3, 0, 1), push: tw(t, 0, S.dur, 0, 1, ease.inOut), reflect: clamp(t / 0.3), flicker: t > Z.isnt - 0.3,
        pose: (h) => { h.mood([[0, 'worried'], [Z.isnt + 0.15, 'surprise'], [Z.ai + 0.55, 'awkward']], t, 0.25);
          h.p.lookX = kf(t, [[0, 0], [Z.ai + 0.5, 0], [Z.ai + 0.62, -0.55], [Z.ai + 1.0, -0.55], [Z.ai + 1.15, 0]]);
          h.p.lookY = kf(t, [[0, 0.05], [Z.ai + 0.5, 0.05], [Z.ai + 0.62, -0.45], [Z.ai + 1.0, -0.45], [Z.ai + 1.15, 0]]);
          h.p.sweat = clamp((t - Z.ai - 0.3) / 0.4); } });
    },
    sfx: [[0, 'hum', { dur: Z.isnt, gain: -12 }], [0.3, 'heartbeat', { n: 4, gain: -6 }], [Z.isnt + 0.05, 'click'], [Z.ai + 0.62, 'gulp']],
    doc: { visual: 'Extreme close-up of Mango’s face in the dark, lit only by cold mint light. The smiley is reflected in both of his huge pupils. On “isn’t the AI” the reflections flicker and go out, the mint light dies, and he is left staring at us… then glances down at himself, a bead of sweat on his temple.',
      acting: 'Worried stare → startled as the reflection vanishes → awkward, guilty glance down and back.', camera: 'Slow push-in on the eyes.', env: 'Darkness, heavy vignette.', audio: 'Low hum and a heartbeat; a single click as the light goes out; a tiny gulp. Dark drone and one lonely piano note.', transition: 'Chapter wipe into “installing the future…”.' } },
];

export const shots = [...s11, ...s12, ...s13, ...s14];
/** the six shots of beat 1.1, by id, for replays (section 8 rewinds the first morning) */
export const opening = Object.fromEntries(s11.map((s) => [s.id, { ...s, end: s.end ?? T12a }]));
export { kitchen, bedroom, kitchenAfterF, screenFace, steam };
export const END = END1;
