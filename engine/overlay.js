// DOM overlay: captions, time HUD, code card, comment box, flash and freeze ripples.
// Rendered by the browser on top of the WebGL canvas, so text stays razor sharp.

const CODE = [
  [['k', 'const '], ['v', 'rulo'], ['p', ' = '], ['k', 'new '], ['f', 'Personaje'], ['p', '({ '], ['v', 'gorro'], ['p', ': '], ['s', "'lana'"], ['p', ' });']],
  [['v', 'mundo'], ['p', '.'], ['v', 'tiempo'], ['p', '.'], ['v', 'escala'], ['p', ' = '], ['n', '0'], ['p', ';'], ['c', '   // ❚❚']],
  [['v', 'explosion'], ['p', '.'], ['f', 'rebobinar'], ['p', '('], ['n', '0.6'], ['p', ');'], ['c', '  // ◀◀']],
  [['v', 'mundo'], ['p', '.'], ['v', 'gravedad'], ['p', '.'], ['v', 'y'], ['p', ' = '], ['n', '0'], ['p', ';'], ['c', '    // ↑']],
  [['v', 'camara'], ['p', '.'], ['f', 'seguir'], ['p', '('], ['v', 'rulo'], ['p', ');']],
  [['v', 'voz'], ['p', '.'], ['f', 'leer'], ['p', '('], ['s', "'guion.txt'"], ['p', ');']],
];

const CARDS = {
  personaje: ['🧢', 'PERSONAJE', 'cara, gestos, ropa'],
  camara: ['🎥', 'CÁMARA', 'planos y barridos'],
  voz: ['🎙️', 'VOZ', 'con lipsync'],
  subs: ['💬', 'SUBTÍTULOS', 'palabra a palabra'],
};
const DOC_LINES = ['{freeze} ¡*Quieto*!', '{walk} Me puedo pasear…', '{spin} tocar lo que quiera', '{rewind} *rebobinarlo*…', '{nograv} sin *gravedad*', '{boom}'];

export class Overlay {
  constructor(root, tl) {
    this.tl = tl;
    root.innerHTML = `
      <div id="ripples"></div>
      <div id="hud"><span id="hudIcon"></span><span id="hudLabel"></span><span id="hudTime"></span></div>
      <div id="handle"></div>
      <div id="code"><div class="bar"><i></i><i></i><i></i><b>escena.js</b></div><pre id="codeBody"></pre></div>
      <div id="cards"></div>
      <div id="doc"><div class="dh"><span>📄</span> guion.txt</div><div class="db"></div><div class="stamp"></div></div>
      <div id="ret"><div class="rh"><span class="eye">👁️</span><span class="rl">ESPECTADORES</span><b id="retN"></b></div>
        <svg viewBox="0 0 588 200" preserveAspectRatio="none"><path class="grid" d="M0 50H588M0 100H588M0 150H588"/>
        <path id="retArea"/><path id="retLine"/><circle id="retDot" r="12"/></svg></div>
      <div id="cap"></div>
      <div id="comment"><div class="av"></div><div class="field"><span id="ctext"></span><span id="caret"></span></div><div class="post">Publicar</div></div>
      <div id="flash"></div>
      <div id="fade"></div>
      <div id="vign"></div>`;
    this.el = (id) => root.querySelector('#' + id);
    this.cap = this.el('cap');
    this.hud = this.el('hud');
    this.hudIcon = this.el('hudIcon'); this.hudLabel = this.el('hudLabel'); this.hudTime = this.el('hudTime');
    this.code = this.el('code'); this.codeBody = this.el('codeBody');
    this.comment = this.el('comment'); this.ctext = this.el('ctext'); this.caret = this.el('caret');
    this.flash = this.el('flash');
    this.fade = this.el('fade');
    this.ripples = this.el('ripples');
    const h = tl.settings.handle;
    if (h) this.el('handle').innerHTML = `<span class="ig"></span>${h}`;
    this.lastCap = null;
    this.cardsEl = this.el('cards'); this.doc = this.el('doc');
    // guion.txt: "@doc:" lines from the script (or the demo's), last line editable with {docdel}/{docadd}
    const docLines = tl.settings.doc || DOC_LINES;
    this.docAddText = tl.settings.docadd || docLines.at(-1);
    this.docLineEls = docLines.map((l) => {
      const d = document.createElement('div'); d.className = 'ln'; d.innerHTML = fmtDoc(l) || '&nbsp;';
      this.doc.querySelector('.db').appendChild(d); return d;
    });
    this.lastLine = this.docLineEls.at(-1); this.lastLineHtml = this.lastLine.innerHTML;
    const stamp = tl.settings.stamp ?? (tl.settings.doc ? '' : '= 1 VÍDEO');
    this.stampEl = this.doc.querySelector('.stamp'); this.stampEl.textContent = stamp;
    this.stampEl.style.display = stamp ? '' : 'none';
    this.ret = this.el('ret'); this.retN = this.el('retN');
    this.retLine = this.el('retLine'); this.retArea = this.el('retArea'); this.retDot = this.el('retDot');
    this.cardEls = tl.cards.map((c, i) => {
      const d = document.createElement('div');
      const [icon, label, sub] = CARDS[c.key] || ['⭐', c.key.toUpperCase(), ''];
      d.className = 'card';
      d.innerHTML = `<div class="ic">${icon}</div><div class="tx"><b>${label}</b><small>${sub}</small></div>`;
      d.style.left = `${70 + (i % 2) * 480}px`; d.style.top = `${350 + Math.floor(i / 2) * 230}px`;
      this.cardsEl.appendChild(d);
      return d;
    });
    this.codeLen = CODE.reduce((a, l) => a + l.reduce((b, s) => b + s[1].length, 0) + 1, 0);
  }

  update(t, info) {
    const tl = this.tl;
    // ---------- captions ----------
    const c = tl.caption(t);
    if (c !== this.lastCap) {
      this.cap.innerHTML = c ? c.words.map((w) => `<span class="${w.hl ? 'hl' : ''}">${escapeHtml(w.text)}</span>`).join(' ') : '';
      this.lastCap = c;
      // "@captions: v2": a chunk wider than the safe width (clear of the Shorts/TikTok side buttons) is scaled down
      // to fit instead of running off the frame; same font and colours, only smaller for long chunks.
      this.capFit = 1;
      if (c && tl.settings.captions === 'v2') { const w = this.cap.scrollWidth; if (w > 0) this.capFit = Math.min(1, (document.body.classList.contains('wide') ? 1560 : 800) / w); }
    }
    if (c) {
      const s = t - c.start, fit = this.capFit ?? 1, over = fit < 1 ? 0.06 : 0.12;
      const k = (s < 0.07 ? 0.78 + (s / 0.07) * (0.22 + over) : 1 + over - Math.min(1, (s - 0.07) / 0.09) * over) * fit;
      this.cap.style.transform = `translate(-50%, -50%) scale(${k.toFixed(3)})`;
      this.cap.style.opacity = 1;
      this.cap.style.top = `${((info.capY ?? 0.66) * 100).toFixed(1)}%`;
    } else this.cap.style.opacity = 0;

    // ---------- HUD ----------
    const hudOn = tl.settings.hud !== 'off' && tl.at(tl.hudSegs, t).v !== 'off';
    this.hud.style.opacity = hudOn ? 1 : 0;
    const mode = tl.timeMode(t);
    let label = mode.label;
    const grav = tl.gravity(t);
    if (grav < 0.5 && Math.abs(tl.scaleAt(t)) > 0.05) label = '↑ SIN GRAVEDAD';
    const [icon, ...rest] = label.split(' ');
    this.hudIcon.textContent = icon; this.hudLabel.textContent = rest.join(' ');
    this.hudTime.textContent = Math.max(0, info.simT).toFixed(2) + 's';
    const pulse = Math.exp(-(t - mode.t) * 10);
    this.hud.style.transform = `translateX(-50%) scale(${(1 + pulse * 0.12).toFixed(3)})`;
    this.hud.classList.toggle('debug', info.debug > 0.5);

    // ---------- code card ----------
    const codeK = tl.toggle(tl.codeSegs, t, 0.18);
    this.code.style.opacity = codeK;
    this.code.style.transform = `translateX(-50%) translateY(${(1 - codeK) * 40}px) scale(${(0.94 + codeK * 0.06).toFixed(3)})`;
    if (codeK > 0) {
      const since = t - tl.at(tl.codeSegs, t).t0;
      const n = Math.floor(Math.max(0, since) * 62);
      this.codeBody.innerHTML = renderCode(Math.min(n, this.codeLen)) + (n < this.codeLen ? '<span class="cur">▍</span>' : '');
    }

    // ---------- comment box ----------
    const cK = tl.toggle(tl.commentSegs, t, 0.2);
    this.comment.style.opacity = cK;
    this.comment.style.transform = `translateX(-50%) translateY(${(1 - cK) * 60}px)`;
    if (cK > 0) {
      const word = tl.settings.cta || 'TIEMPO';
      const since = t - tl.at(tl.commentSegs, t).t0 - 0.35;
      const n = Math.max(0, Math.min(word.length, Math.floor(since * 9)));
      this.ctext.textContent = n ? word.slice(0, n) : 'Añade un comentario…';
      this.ctext.classList.toggle('ph', n === 0);
      this.caret.style.opacity = Math.floor(t * 2.2) % 2 ? 0 : 1;
    }

    // ---------- cards & script document ----------
    const docSeg = tl.at(tl.docSegs, t);
    const docOn = docSeg.v === 1, docSince = t - docSeg.t0;
    tl.cards.forEach((c, i) => {
      const d = this.cardEls[i];
      const s = t - c.t;
      if (s < 0 || (!docOn && docSeg.prev === 1 && docSince > 0) || (docSeg.v === 0 && docSeg.t0 > c.t && t > docSeg.t0 + 0.01)) { d.style.opacity = 0; return; }
      const side = i % 2 ? 1 : -1;
      const k = Math.min(1, s / 0.2), e = 1 - Math.pow(1 - k, 3);
      let x = (1 - e) * side * 650, y = 0, rot = (1 - e) * side * 18 + side * 2.5, sc = 1.25 - 0.25 * e + 0.06 * Math.exp(-s * 8) * Math.sin(s * 30);
      let op = Math.min(1, s / 0.06), blur = (1 - e) * 14;
      if (docOn && docSince >= 0) {
        const u = Math.min(1, docSince / 0.3), f = u * u;
        const cx = 70 + (i % 2) * 480 + 225, cy = 350 + Math.floor(i / 2) * 230 + 105;
        x += (540 - cx) * f; y += (640 - cy) * f; sc *= 1 - 0.75 * f; rot += 40 * f * side; op *= 1 - f; blur += f * 6;
      }
      d.style.opacity = op.toFixed(3);
      d.style.filter = blur > 0.3 ? `blur(${blur.toFixed(1)}px)` : 'none';
      d.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${rot.toFixed(2)}deg) scale(${sc.toFixed(3)})`;
    });
    if (docOn && docSince >= 0.18) {
      const s = docSince - 0.18;
      const k = Math.min(1, s / 0.22), e = 1 - Math.pow(1 - k, 3);
      const sc = 0.55 + 0.45 * e + 0.08 * Math.exp(-s * 7) * Math.sin(s * 26);
      this.doc.style.opacity = Math.min(1, s / 0.08).toFixed(3);
      this.doc.style.transform = `translateX(-50%) rotate(${(-5 + 2 * e).toFixed(2)}deg) scale(${sc.toFixed(3)})`;
      const st = this.stampEl;
      const ss = Math.max(0, s - 0.45), sk = Math.min(1, ss / 0.12);
      st.style.opacity = sk.toFixed(3);
      st.style.transform = `rotate(-12deg) scale(${(2.2 - 1.2 * sk).toFixed(3)})`;
    } else if (!docOn && docSeg.prev === 1 && docSince < 0.25) {
      const u = docSince / 0.25;
      this.doc.style.opacity = (1 - u).toFixed(3);
      this.doc.style.transform = `translateX(-50%) translateY(${(-500 * u * u).toFixed(1)}px) rotate(${(-3 - 20 * u).toFixed(2)}deg) scale(${(1 - 0.3 * u).toFixed(3)})`;
    } else this.doc.style.opacity = 0;

    this.updateDocLine(t);
    this.updateRetention(t);

    // ---------- flash ----------
    this.flash.style.opacity = info.flash.toFixed(3);
    this.fade.style.opacity = (info.fade || 0).toFixed(3);

    // ---------- freeze ripples around the crate ----------
    const frozen = 1 - Math.min(1, Math.abs(tl.scaleAt(t)) * 2.5);
    if (info.crateScreen && frozen > 0.02 && info.debug < 0.5) {
      const [x, y, r] = info.crateScreen;
      let html = '';
      for (let i = 0; i < 4; i++) {
        const rr = r * (1.0 + i * 0.42 + 0.06 * Math.sin(t * 3 + i * 1.7));
        html += `<div class="ring" style="left:${x}px;top:${y}px;width:${rr * 2}px;height:${rr * 2}px;opacity:${(frozen * (0.55 - i * 0.11)).toFixed(3)}"></div>`;
      }
      this.ripples.innerHTML = html;
    } else this.ripples.innerHTML = '';
  }
}

// last line of guion.txt: highlighted ({docmark}), struck out and removed ({docdel}), typed back ({docadd})
Overlay.prototype.updateDocLine = function (t) {
  const tl = this.tl, el = this.lastLine;
  const last = (list) => list.filter((x) => x <= t).at(-1) ?? -1;
  const tMark = last(tl.docMarks), tDel = last(tl.docDels), tAdd = last(tl.docAdds);
  el.className = 'ln'; el.style.cssText = '';
  if (tAdd >= 0 && tAdd >= tDel) {
    const txt = this.docAddText, n = Math.max(0, Math.floor((t - tAdd - 0.45) * 13));
    el.innerHTML = fmtDoc(txt.slice(0, Math.min(n, txt.length))) + (n < txt.length + 4 && Math.floor(t * 4) % 2 === 0 ? '<span class="cur">▍</span>' : '');
    const done = tAdd + 0.45 + txt.length / 13, g = t > done ? Math.exp(-(t - done) * 2.5) : 0;
    if (g > 0.02) { el.style.background = `rgba(52, 199, 89, ${(0.45 * g).toFixed(3)})`; el.style.borderRadius = '8px'; }
    return;
  }
  el.innerHTML = this.lastLineHtml;
  if (tDel >= 0) {
    const s = t - tDel;
    if (s > 0.62) { el.style.display = 'none'; return; }
    el.classList.add('del');
    const strike = Math.min(1, s / 0.22);
    el.style.backgroundImage = `linear-gradient(#e0473c, #e0473c)`;
    el.style.backgroundSize = `${(strike * 100).toFixed(1)}% 6px`;
    if (s > 0.3) {
      const u = (s - 0.3) / 0.32;
      el.style.maxHeight = `${(53 * (1 - u)).toFixed(1)}px`;
      el.style.opacity = (1 - u).toFixed(3);
      el.style.transform = `translateX(${(-90 * u * u).toFixed(1)}px)`;
    }
    return;
  }
  if (tMark >= 0) {
    const s = t - tMark;
    el.classList.add('mark');
    el.style.transform = `scale(${(1 + 0.08 * Math.exp(-s * 6) * Math.sin(s * 22)).toFixed(3)})`;
  }
};

// viewers chart: {retention} crashes, {retention:up} rockets, {noretention} hides
const RET = {
  down: [[0, 1], [0.25, 0.93], [0.42, 0.6], [0.58, 0.22], [0.8, 0.06], [1, 0.02]],
  up: [[0, 0.02], [0.2, 0.05], [0.4, 0.45], [0.62, 0.92], [1, 1.12]],
};
const curve = (pts, u) => {
  for (let i = 1; i < pts.length; i++) if (u <= pts[i][0]) {
    const [a, va] = pts[i - 1], [b, vb] = pts[i]; const k = (u - a) / (b - a); return va + (vb - va) * k * k * (3 - 2 * k);
  }
  return pts.at(-1)[1];
};
Overlay.prototype.updateRetention = function (t) {
  const seg = this.tl.at(this.tl.retSegs, t);
  const on = seg.v, prevOn = seg.prev;
  let op = 0, sc = 1, y = 0;
  const kind = on || prevOn;
  if (on) { const k = Math.min(1, seg.since / 0.18), e = 1 - Math.pow(1 - k, 3); op = Math.min(1, seg.since / 0.1); sc = 0.7 + 0.3 * e + 0.05 * Math.exp(-seg.since * 7) * Math.sin(seg.since * 24); }
  else if (prevOn && seg.since < 0.22) { const u = seg.since / 0.22; op = 1 - u; y = -260 * u * u; sc = 1 - 0.2 * u; }
  this.ret.style.opacity = op.toFixed(3);
  if (op <= 0 || !kind) return;
  this.ret.style.transform = `translateX(-50%) translateY(${y.toFixed(1)}px) scale(${sc.toFixed(3)})`;
  const pts = RET[kind] || RET.down;
  const segStart = on ? seg.t0 : this.tl.at(this.tl.retSegs, seg.t0 - 1e-3).t0;
  const u = Math.min(1, Math.max(0, (t - segStart - 0.15) / 2.3));
  const W = 588, H = 200, X = (x) => (x * W).toFixed(1), Y = (v) => (H - 12 - Math.min(1.15, v) * (H - 30)).toFixed(1);
  let d = '';
  const steps = Math.max(1, Math.round(u * 60));
  for (let i = 0; i <= steps; i++) { const x = (i / 60); d += (i ? 'L' : 'M') + X(x) + ' ' + Y(curve(pts, x)); }
  const v = curve(pts, u);
  this.retLine.setAttribute('d', d);
  this.retArea.setAttribute('d', d + `L${X(u)} ${H}L0 ${H}Z`);
  this.retDot.setAttribute('cx', X(u)); this.retDot.setAttribute('cy', Y(v));
  const good = kind === 'up';
  this.ret.classList.toggle('up', good);
  const n = Math.round(12 * Math.pow(3480000 / 12, Math.max(0, Math.min(1, v / (good ? 1.12 : 1)))));
  this.retN.textContent = (good && u > 0.6 ? '🔥 ' : '') + n.toLocaleString('es-ES', { useGrouping: 'always' });
};

function fmtDoc(l) {
  return escapeHtml(l).replace(/\{(\w+(?::[\w.]+)?)\}/g, '<span class="cue">{$1}</span>').replace(/\*([^*]+)\*/g, '<span class="hl">$1</span>');
}

function renderCode(n) {
  let out = '', left = n;
  for (const line of CODE) {
    if (left <= 0) break;
    for (const [cls, txt] of line) {
      if (left <= 0) break;
      const part = txt.slice(0, left); left -= part.length;
      out += `<span class="${cls}">${escapeHtml(part)}</span>`;
    }
    left -= 1; out += '\n';
  }
  return out;
}

function escapeHtml(s) { return s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }
