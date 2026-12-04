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
      <div id="doc"><div class="dh"><span>📄</span> guion.txt</div><pre class="db"></pre><div class="stamp">= 1 VÍDEO</div></div>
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
    this.doc.querySelector('.db').innerHTML = DOC_LINES.map((l) => escapeHtml(l)
      .replace(/\{(\w+)\}/g, '<span class="cue">{$1}</span>').replace(/\*([^*]+)\*/g, '<span class="hl">$1</span>')).join('\n');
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
    }
    if (c) {
      const s = t - c.start;
      const k = s < 0.07 ? 0.78 + (s / 0.07) * 0.34 : 1.12 - Math.min(1, (s - 0.07) / 0.09) * 0.12;
      this.cap.style.transform = `translate(-50%, -50%) scale(${k.toFixed(3)})`;
      this.cap.style.opacity = 1;
      this.cap.style.top = `${((info.capY ?? 0.66) * 100).toFixed(1)}%`;
    } else this.cap.style.opacity = 0;

    // ---------- HUD ----------
    const hudOn = tl.at(tl.hudSegs, t).v !== 'off';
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
      const st = this.doc.querySelector('.stamp');
      const ss = Math.max(0, s - 0.45), sk = Math.min(1, ss / 0.12);
      st.style.opacity = sk.toFixed(3);
      st.style.transform = `rotate(-12deg) scale(${(2.2 - 1.2 * sk).toFixed(3)})`;
    } else if (!docOn && docSeg.prev === 1 && docSince < 0.25) {
      const u = docSince / 0.25;
      this.doc.style.opacity = (1 - u).toFixed(3);
      this.doc.style.transform = `translateX(-50%) translateY(${(-500 * u * u).toFixed(1)}px) rotate(${(-3 - 20 * u).toFixed(2)}deg) scale(${(1 - 0.3 * u).toFixed(3)})`;
    } else this.doc.style.opacity = 0;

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
