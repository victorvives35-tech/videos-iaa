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

export class Overlay {
  constructor(root, tl) {
    this.tl = tl;
    root.innerHTML = `
      <div id="ripples"></div>
      <div id="hud"><span id="hudIcon"></span><span id="hudLabel"></span><span id="hudTime"></span></div>
      <div id="handle"></div>
      <div id="code"><div class="bar"><i></i><i></i><i></i><b>escena.js</b></div><pre id="codeBody"></pre></div>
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
