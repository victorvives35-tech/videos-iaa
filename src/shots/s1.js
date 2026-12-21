// SECTION 1 · THE HOOK (beats 1.1 – 1.4)
import { mesh, geo, toon, group, kf, tw, clamp, lerp, ease, bump, pop, wobble, canvasTex } from '../engine/core.js';
import { drawAIFace } from '../engine/overlay.js';
import { at, bs } from '../engine/timeline.js';
import { shots as T20, kitchen, steam, screenFace } from './test20.js';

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
const s11 = T20.map((s) => ({ ...s, doc: DOC11[s.id] }));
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
function hi(S, t, t0, p3, dx, dy, text = 'hi') { const [x, y] = S.stage.project(p3); ring(S, x, y, t, t0); S.ov.label({ text, x: x + dx, y: y + dy, size: 70, color: MINT, t, t0: t0 + 0.04, t1: t0 + 1.25, rot: dx < 0 ? -0.08 : 0.08 }); }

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

export const shots = [...s11, ...s12];
export const END = T13;
