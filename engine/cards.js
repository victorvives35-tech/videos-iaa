// Story cards: HTML overlays defined by each story module and placed with cues.
//   {card:key}     shows card `key` (it leaves at the next {cam} cut unless the card has hold: true)
//   {nocard}       hides every card,  {nocard:key} hides one
// A card definition: { html, style (CSS for the positioned box), cls, anim: pop|slam|spin|slide|drop|rise, hold, dur, delay }
// Inside a card, <span data-count="9860"> counts up from 0 (or data-from; data-dur seconds, data-delay seconds).

const easeOut = (x) => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3);
const backOut = (x) => { x = Math.min(1, Math.max(0, x)); const c = 1.9; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };

export class Cards {
  // opts.motor >= 2 (engine/story.js, "@motor: 2"): a card cued in the first 0.25 s (the title on the hook) is on screen
  // from frame 0, fully opaque and already moving (its entry animation starts 35 ms in), never a blank first frame
  // opts.motor >= 3: the hook's title (the card cued in the first 0.25 s: key 'title', def.title, or else the first one) is
  // on screen from frame 0 and gone at 1.2 s (def.titleDur / opts.titleDur), in and out in 0.12 s, and engine/story.js
  // moves it off the faces of the hook (item.dy, px)
  constructor(root, tl, defs = {}, css = '', opts = {}) {
    this.tl = tl;
    const M2 = (opts.motor || 1) >= 2, M3 = (opts.motor || 1) >= 3;
    const early = M3 ? tl.cues.filter((c) => c.name === 'card' && c.t < 0.25 && defs[c.arg]) : [];
    const titleCue = early.find((c) => c.arg === 'title' || defs[c.arg].title) || (early.length && defs[early[0].arg].title !== false ? early[0] : null);
    if (css) { const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st); }
    const layer = document.createElement('div'); layer.id = 'scards';
    root.insertBefore(layer, root.querySelector('#cap'));
    const cues = tl.cues;
    const camTimes = cues.filter((c) => c.name === 'cam').map((c) => c.t);
    this.items = cues.filter((c) => c.name === 'card').map((c) => {
      const def = defs[c.arg];
      if (!def) { console.warn('card: unknown', c.arg); return null; }
      const t0 = c.t + (def.delay || 0);
      let t1 = def.dur ? t0 + def.dur : Infinity;
      const off = cues.find((x) => x.name === 'nocard' && x.t > c.t + 1e-6 && (!x.arg || x.arg === c.arg));
      if (off) t1 = Math.min(t1, off.t);
      if (!def.hold) { const cut = camTimes.find((x) => x > c.t + 1e-6); if (cut !== undefined) t1 = Math.min(t1, cut); }
      const pos = document.createElement('div'); pos.className = 'sc-pos'; pos.style.cssText = def.style || '';
      const el = document.createElement('div'); el.className = 'sc ' + (def.cls || '');
      el.innerHTML = typeof def.html === 'function' ? def.html() : def.html;
      pos.appendChild(el); layer.appendChild(pos);
      // (opts.clock: a story on the motor 2 clock, timebase 2: the title still lasts its time on screen)
      if (M3 && c === titleCue) { const d = (def.titleDur ?? opts.titleDur ?? 1.2) - 0.12; return { key: c.arg, def, t0: 0, t1: Math.min(t1, opts.clock ? opts.clock.fwd(d) : d), pos, el, counts: [...el.querySelectorAll('[data-count]')], title3: true, dy: 0 }; }
      if (M2 && t0 < 0.25 && !def.delay) return { key: c.arg, def, t0: 0, t1, pos, el, counts: [...el.querySelectorAll('[data-count]')], intro: 0.035 };
      return { key: c.arg, def, t0, t1, pos, el, counts: [...el.querySelectorAll('[data-count]')] };
    }).filter(Boolean);
  }

  update(t) {
    for (const it of this.items) {
      if (it.title3) { this._title3(it, t); continue; }
      const s = t - it.t0 + (it.intro || 0), out = t - it.t1;
      if (s < 0 || out > 0.2) { it.pos.style.display = 'none'; continue; }
      it.pos.style.display = '';
      const a = it.def.anim || 'pop';
      let tf = '', op = it.intro ? 1 : Math.min(1, s / 0.07);
      if (a === 'pop') { const k = backOut(s / 0.28); tf = `scale(${(0.5 + 0.5 * k).toFixed(3)})`; }
      else if (a === 'slam') { const k = easeOut(s / 0.13); const sh = s > 0.13 ? 10 * Math.exp(-(s - 0.13) * 14) * Math.sin(s * 70) : 0;
        tf = `translate(${sh.toFixed(1)}px, ${(sh * 0.6).toFixed(1)}px) rotate(${it.def.rot ?? -10}deg) scale(${(2.6 - 1.6 * k).toFixed(3)})`; op = it.intro ? 1 : Math.min(1, s / 0.05); }
      else if (a === 'spin') { const k = easeOut(s / 0.55); tf = `rotate(${(-720 * (1 - k) + (it.def.rot ?? -4)).toFixed(1)}deg) scale(${(0.05 + 0.95 * k).toFixed(3)})`; }
      else if (a === 'slide') { const k = backOut(s / 0.35); tf = `translateX(${((1 - k) * (it.def.from === 'right' ? 1200 : -1200)).toFixed(1)}px)`; }
      else if (a === 'drop') { const k = backOut(s / 0.35); tf = `translateY(${((1 - k) * -900).toFixed(1)}px) rotate(${(it.def.rot ?? 0)}deg)`; }
      else if (a === 'rise') { const k = easeOut(s / 0.3); tf = `translateY(${((1 - k) * 80).toFixed(1)}px)`; }
      if (out > 0) { const u = out / 0.2; op *= 1 - u; tf += ` translateY(${(-60 * u * u).toFixed(1)}px) scale(${(1 - 0.15 * u).toFixed(3)})`; }
      it.el.style.transform = tf; it.el.style.opacity = op.toFixed(3);
      this._counts(it, s);
    }
  }
  _counts(it, s) {
    for (const c of it.counts) {
      const target = +c.dataset.count, dur = +(c.dataset.dur || 1), d = +(c.dataset.delay || 0), from = +(c.dataset.from || 0);
      const v = from + (target - from) * easeOut((s - d) / dur);
      c.textContent = (c.dataset.prefix || '') + Math.round(v).toLocaleString('es-ES', { useGrouping: 'always' }) + (c.dataset.suffix || '');
    }
  }
  // motor 3 title: whole and opaque on frame 0, a 0.12 s punch (scale 1.07 -> 1 with a hair of overshoot, a slam card
  // keeps its tilt), held, then out in 0.12 s (up, smaller, transparent)
  _title3(it, t) {
    const out = t - it.t1;
    if (t < 0 || out > 0.12) { it.pos.style.display = 'none'; return; }
    it.pos.style.display = '';
    const k = backOut(t / 0.12), sc = 1.07 - 0.07 * k, rot = it.def.anim === 'slam' ? (it.def.rot ?? -10) : 0;
    let tf = `translateY(${(it.dy || 0).toFixed(1)}px) rotate(${rot}deg) scale(${sc.toFixed(3)})`, op = 1;
    if (out > 0) { const u = out / 0.12; op = 1 - u; tf += ` translateY(${(-50 * u * u).toFixed(1)}px) scale(${(1 - 0.12 * u).toFixed(3)})`; }
    it.el.style.transform = tf; it.el.style.opacity = op.toFixed(3);
    this._counts(it, t);
  }
}
