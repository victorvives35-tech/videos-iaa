/* ApruebaYa: generador de preguntas SIN IA.
   Convierte el texto de unos apuntes en preguntas de "rellena el hueco" con 4 opciones.
   Busca fechas, cifras, nombres propios y palabras clave; las respuestas falsas salen
   del mismo texto (y, si faltan, se inventan fechas o cifras cercanas).
   Funciona en el navegador (window.AYGen) y en Node (module.exports). */
(function (root) {
  "use strict";

  const STOP = new Set(("a al algo algunas algunos ante antes aquel aquella aquellas aquellos aqui así asi aun aunque " +
    "bajo bien cada casi como con contra cual cuales cuando de del desde donde dos durante e el ella ellas ellos " +
    "en entre era eran es esa esas ese eso esos esta estaba estado estan estar estas este esto estos fue fueron " +
    "gran ha haber habia había han hasta hay la las le les lo los mas más me mi mientras muy nada ni no nos nuestra " +
    "nuestro o otra otras otro otros para pero poco por porque pues que qué quien se sea segun según ser si sí siempre " +
    "sin sino sobre su sus tal también tambien tan tanto te tiene tienen todo todos tras tu tus un una unas uno unos " +
    "y ya cual cuál cuyo dentro donde mismo misma mismos mismas otro puede pueden parte veces vez tipo forma manera " +
    "ejemplo cosa cosas tema temas además ademas luego entonces después despues primero primera segundo segunda " +
    "tener hacer hace hacen hecho dicho gracias través traves través mediante alguna alguno ningún ninguna cualquier distintos distintas diferentes importante importantes principal principales general generalmente mucho mucha muchos muchas menos mayor menor mejor peor siglo siglos año años").split(" "));
  /* terminaciones típicas de verbos y participios: no sirven como respuesta ni como opción */
  const VERBISH = /(aron|ieron|aba|aban|abamos|ia|ian|ando|iendo|ado|ados|ada|adas|ido|idos|ida|idas|ar|er|ir|aria|eria|iria|aria|ara|iera|ase|iese)$/;
  const CONNECT = new Set(["de", "del", "la", "las", "los", "el", "y", "e", "da", "do"]);

  /* ---------- limpieza del texto (pensado para OCR) */
  /* cosas que salen al fotografiar una pantalla o un móvil: hora, fecha, batería, menús */
  const JUNK = [
    /^\W{0,3}\d{1,2}[:.]\d{2}\b/,                                                       // 21:58 …
    /^\W{0,3}(lunes|martes|mi[eé]rcoles|jueves|viernes|s[aá]bado|domingo)\b[\s,]+\d{1,2}\s+de\s+[a-z]+/i,
    /^\W{0,3}\d{1,3}\s?%\s*\W*$/,                                                       // 78%
    /^(atr[aá]s|volver|compartir|editar|listo|cancelar|buscar|ajustes|men[uú])$/i,
    /(https?:\/\/|www\.|\.com\b|\.es\b|@\w)/i,
  ];
  /* fuera líneas basura del OCR; los encabezados (línea corta sin punto) quedan separados */
  function lines(text) {
    const out = [];
    for (const raw of String(text || "").replace(/\r/g, "").split("\n")) {
      const l = raw.trim();
      if (!l) { out.push(""); continue; }
      const letters = (l.match(/[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]/g) || []).length;
      if (letters < 3 || letters / l.replace(/\s/g, "").length < 0.6) continue;
      if (JUNK.some(re => re.test(l))) continue;
      const heading = l.split(/\s+/).length <= 8 && !/[.,;:!?]$/.test(l) && /^[A-ZÁÉÍÓÚÑ0-9]/.test(l) && !/[a-záéíóúñ,]\s*$/.test(l.slice(-1) === "" ? "" : "") && /^(tema|unidad|bloque|cap[ií]tulo|lecci[oó]n|[0-9]+[.)]|[A-ZÁÉÍÓÚÑ ]{4,}$)/i.test(l);
      if (heading) out.push("", l, ""); else out.push(l);
    }
    // una línea mucho más corta que las demás y sin punto final no continúa en la siguiente
    const lens = out.filter(Boolean).map(x => x.length).sort((a, b) => a - b);
    const median = lens.length ? lens[Math.floor(lens.length / 2)] : 0;
    const res = [];
    for (let i = 0; i < out.length; i++) {
      res.push(out[i]);
      const cur = out[i], nxt = out[i + 1];
      if (cur && nxt && !/[.,;:!?]$/.test(cur) && cur.length < 0.6 * median && /^[A-ZÁÉÍÓÚÑ0-9¿¡•\-–]/.test(nxt)) res.push("");
    }
    return res.join("\n");
  }
  function headingTitle(text) {
    for (const l of lines(text).split("\n")) {
      const t = l.trim(); if (!t) continue;
      const tt = t.replace(/^(?:[^A-ZÁÉÍÓÚÑ0-9\s]{1,2}\s+)+/, "");     // restos del OCR al principio ("x La Ilustración")
      if (tt.split(/\s+/).length <= 8 && !/[.;]$/.test(tt) && !/[—_|;]/.test(tt) && /^[A-ZÁÉÍÓÚÑ0-9]/.test(tt)) return tt.replace(/^(tema|unidad|bloque|cap[ií]tulo|lecci[oó]n)\s*[0-9IVX]*\s*[:.\-–]?\s*/i, "").replace(/[.:]+$/, "") || null;
      return null;
    }
    return null;
  }
  function clean(text) {
    return lines(text)
      .replace(/\r/g, "")
      .replace(/(\w)[-‐‑]\n(\w)/g, "$1$2")          // palabras partidas a final de línea
      .replace(/[|¦]/g, "I")
      .replace(/[“”«»]/g, '"').replace(/[‘’]/g, "'")
      .replace(/[ \t]+/g, " ")
      .replace(/\n{2,}/g, "\n\n")
      .trim();
  }
  function sentences(text) {
    const out = [];
    for (const para of clean(text).split(/\n\s*\n/)) {
      const flat = para.replace(/\n(?=[•\-–·*]\s)/g, "\n").split(/\n(?=[•\-–·*]\s)/); // viñetas = frases
      for (const chunk of flat) {
        const one = chunk.replace(/\n/g, " ").replace(/^[•\-–·*]\s*/, "").trim();
        for (const s of one.split(/(?<=[.!?;:])\s+(?=[A-ZÁÉÍÓÚÑ¿¡"(0-9])/)) {
          const t = s.trim();
          const words = t.split(/\s+/).length;
          if (words >= 5 && words <= 45 && /[a-záéíóúñ]{3}/.test(t) && looksLikeProse(t)) out.push(t);
        }
      }
    }
    return out;
  }
  const FUNC = new Set("a al con de del el en es la las lo los para por que se su sus un una y o e fue son era como más mas entre sobre durante".split(" "));
  /** ¿parece una frase de verdad (y no restos del OCR)? */
  function looksLikeProse(t) {
    const toks = t.split(/\s+/).map(w => w.replace(/^[«"'(¿¡]+|[»"'),.;:!?]+$/g, "")).filter(Boolean);
    if (toks.length < 5) return false;
    const good = toks.filter(w => /^[0-9]+([.,][0-9]+)?(%|º|°)?$/.test(w) ||
      (/^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ'’-]+$/.test(w) && /[aeiouáéíóúüAEIOUÁÉÍÓÚ]/.test(w) && (w.length > 1 || /^[aeoyuAEOYU]$/.test(w)))).length;
    const func = toks.filter(w => FUNC.has(w.toLowerCase())).length;
    const symbols = (t.match(/[—_|*=#~<>\\{}\[\]^]/g) || []).length;
    return good / toks.length >= 0.85 && func / toks.length >= 0.12 && symbols <= 1;
  }
  const norm = s => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  const WORD = "[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]";

  /* ---------- candidatos a respuesta dentro de una frase */
  function candidates(sent) {
    const c = [];
    // años (500-2099) y siglos en romanos
    for (const m of sent.matchAll(/\b(1[0-9]{3}|20[0-9]{2}|[5-9][0-9]{2})\b/g)) c.push({ kind: "year", text: m[1], idx: m.index });
    for (const m of sent.matchAll(/\b(siglo)\s+([IVXL]{1,6})\b/gi)) c.push({ kind: "century", text: m[2], idx: m.index + m[1].length + 1 });
    // cifras con unidad o porcentaje
    for (const m of sent.matchAll(/\b(\d{1,3}(?:[.,]\d{3})*(?:[.,]\d+)?)\s?(%|km|m|kg|g|°C|ºC|°|cm|mm|l|millones|mil)?(?=\b|\s|%|$)/g)) {
      if (/^(1[0-9]{3}|20[0-9]{2}|[5-9][0-9]{2})$/.test(m[1])) continue;
      if (m[1].length < 1) continue;
      c.push({ kind: "number", text: m[1] + (m[2] ? (m[2] === "%" ? "%" : " " + m[2]) : ""), idx: m.index });
    }
    // nombres propios (secuencias con mayúscula), no al principio de la frase salvo si son de varias palabras
    const re = new RegExp(`\\b([A-ZÁÉÍÓÚÑ]${WORD}+(?:\\s+(?:(?:de|del|la|las|los|el)\\s+)?[A-ZÁÉÍÓÚÑ]${WORD}+)*)`, "g");
    for (const m of sent.matchAll(re)) {
      let t = m[1].trim(), idx = m.index;
      // quitar palabras de inicio que no son nombre ("Durante el Terror" -> "Terror", "La Bastilla" -> "Bastilla")
      let parts = t.split(/\s+/);
      while (parts.length > 1 && (STOP.has(norm(parts[0])) || CONNECT.has(norm(parts[0])))) {
        idx += t.indexOf(parts[1], parts[0].length); t = t.slice(t.indexOf(parts[1], parts[0].length)); parts = t.split(/\s+/);
      }
      while (parts.length > 1 && CONNECT.has(norm(parts[0]))) { idx += t.indexOf(parts[1]); t = t.slice(t.indexOf(parts[1])); parts = t.split(/\s+/); }
      if (/['’]$/.test(sent.slice(0, idx))) continue;           // D'Alembert, O'Donnell: no partir el nombre
      const atStart = sent.slice(0, idx).replace(/["¿¡(\s]/g, "") === "";
      if (t.length < 3 || STOP.has(norm(t)) || (atStart && parts.length === 1)) continue;
      c.push({ kind: "proper", text: t, idx });
    }
    return c;
  }

  /* palabras clave: términos largos y repetidos en el tema, o el sujeto de una definición */
  function keyTerms(sents) {
    const freq = new Map();
    for (const s of sents) for (const w of s.match(new RegExp(`${WORD}{5,}`, "g")) || []) {
      if (/^[A-ZÁÉÍÓÚÑ]/.test(w)) continue;
      const k = norm(w); if (STOP.has(k)) continue;
      freq.set(k, (freq.get(k) || 0) + 1);
    }
    return freq;
  }

  function trimAround(sent, start, len) {
    let a = 0, b = sent.length;
    if (sent.length > 190) {
      a = Math.max(0, start - 90); b = Math.min(sent.length, start + len + 90);
      while (a > 0 && sent[a - 1] !== " ") a--;
      while (b < sent.length && sent[b] !== " ") b++;
    }
    return { a, b, pre: a > 0 ? "…" : "", post: b < sent.length ? "…" : "" };
  }

  function rnd(seed) { let x = seed >>> 0 || 1; return () => ((x = (x * 1664525 + 1013904223) >>> 0) / 4294967296); }
  function shuffle(arr, r) { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV", "XVI", "XVII", "XVIII", "XIX", "XX", "XXI"];

  function fakeDistractors(c, have, r) {
    const out = [];
    if (c.kind === "year") {
      const y = Number(c.text), now = new Date().getFullYear();
      for (const d of shuffle([-100, -50, -25, -12, -8, -4, 4, 8, 12, 25, 50, 100], r)) {
        const v = y + d; if (v > 0 && v <= now && !have.has(String(v))) { out.push(String(v)); have.add(String(v)); }
      }
    } else if (c.kind === "century") {
      const i = ROMAN.indexOf(c.text.toUpperCase());
      for (const d of shuffle([-2, -1, 1, 2, 3], r)) { const v = ROMAN[i + d]; if (i >= 0 && v && !have.has(v)) { out.push(v); have.add(v); } }
    } else if (c.kind === "number") {
      const m = c.text.match(/^([\d.,]+)(.*)$/); if (!m) return out;
      const unit = m[2] || "", n = Number(m[1].replace(/\./g, "").replace(",", "."));
      if (!isFinite(n) || n === 0) return out;
      const dec = /,/.test(m[1]);
      for (const f of shuffle([0.5, 0.75, 1.25, 1.5, 2, 3, 0.25], r)) {
        let v = n * f; v = dec ? Math.round(v * 100) / 100 : Math.round(v);
        const s = (dec ? String(v).replace(".", ",") : v.toLocaleString("es-ES")) + unit;
        if (v > 0 && !have.has(s)) { out.push(s); have.add(s); }
      }
    }
    return out;
  }

  /**
   * generate(text, {n, title, seed}) -> {title, subject, questions:[{q, options, answer, explain}]}
   * Devuelve las preguntas que se puedan hacer (puede ser menos de n si hay poco texto).
   */
  function generate(text, opts = {}) {
    const n = opts.n || 10, r = rnd(opts.seed || Date.now());
    const sents = sentences(text);
    const kw = keyTerms(sents);
    const nouns = new Set();   // reserva de palabras para respuestas falsas
    for (const s of sents) for (const w of s.match(new RegExp(`${WORD}{6,}`, "g")) || []) {
      const k = norm(w); if (!/^[A-ZÁÉÍÓÚÑ]/.test(w) && !STOP.has(k) && !VERBISH.test(k) && !/ó$/.test(w)) nouns.add(w);
    }
    const pools = { year: new Set(), century: new Set(), number: new Set(), proper: new Set(), term: new Set() };
    const items = [];
    sents.forEach((s, si) => {
      const cs = candidates(s);
      for (const w of s.match(new RegExp(`${WORD}{6,}`, "g")) || []) {
        const k = norm(w);
        if (/^[A-ZÁÉÍÓÚÑ]/.test(w) || STOP.has(k) || VERBISH.test(k) || /ó$/.test(w)) continue;
        const def = new RegExp(`\\b${w}\\b\\s+(es|son|se llama|se llaman|consiste|significa)\\b`, "i").test(s) || new RegExp(`\\b(llama|denomina|conoce como)\\s+(?:${WORD}+\\s+)?${w}\\b`, "i").test(s);
        const strong = (kw.get(k) || 0) >= 2 || def;
        if (strong || w.length >= 7) cs.push({ kind: "term", text: w, idx: s.indexOf(w), def, weak: !strong });
      }
      for (const c of cs) { pools[c.kind].add(c.text); items.push({ s, si, c }); }
    });
    const weight = { year: 5, century: 4, proper: 4, number: 3, term: 2 };
    const scored = items.map(it => ({ ...it, score: weight[it.c.kind] - (it.c.weak ? 1.5 : 0) + (it.c.def ? 2 : 0) + (/\b(es|son|fue|fueron|se llama|significa|consiste)\b/i.test(it.s) ? 1 : 0) + r() * 1.5 }))
      .sort((a, b) => b.score - a.score);

    const usedSent = new Set(), usedAns = new Set(), qs = [];
    for (const it of scored) {
      if (qs.length >= n) break;
      if (usedSent.has(it.si) || usedAns.has(norm(it.c.text))) continue;
      // respuestas falsas: primero del mismo tipo dentro del texto
      const have = new Set([it.c.text]);
      let pool = [...pools[it.c.kind]].filter(x => norm(x) !== norm(it.c.text) && !it.s.includes(x));
      if (it.c.kind === "proper") { const wc = it.c.text.split(/\s+/).length; pool.sort((a, b) => Math.abs(a.split(/\s+/).length - wc) - Math.abs(b.split(/\s+/).length - wc) + (r() - 0.5)); }
      else pool = shuffle(pool, r);
      if (it.c.kind === "term") {
        const suf = x => norm(x).slice(-3), sa = suf(it.c.text);
        pool.sort((a, b) => (suf(b) === sa) - (suf(a) === sa) || Math.abs(a.length - it.c.text.length) - Math.abs(b.length - it.c.text.length) + (r() - 0.5) * 3);
      }
      const dis = [];
      for (const p of pool) { if (dis.length >= 3) break; if (!have.has(p)) { dis.push(p); have.add(p); } }
      if (dis.length < 3 && it.c.kind === "term") {
        const suf = x => norm(x).slice(-3), sa = suf(it.c.text);
        const extra = [...nouns].filter(x => !have.has(x) && norm(x) !== norm(it.c.text) && !it.s.includes(x))
          .sort((a, b) => (suf(b) === sa) - (suf(a) === sa) || Math.abs(a.length - it.c.text.length) - Math.abs(b.length - it.c.text.length) + (r() - 0.5) * 3);
        for (const x of extra) { if (dis.length >= 3) break; dis.push(x); have.add(x); }
      }
      if (dis.length < 3) dis.push(...fakeDistractors(it.c, have, r).slice(0, 3 - dis.length));
      if (dis.length < 3) continue;
      // texto de la pregunta: la frase con un hueco
      const start = it.c.idx >= 0 ? it.c.idx : it.s.indexOf(it.c.text);
      if (start < 0) continue;
      const { a, b, pre, post } = trimAround(it.s, start, it.c.text.length);
      const qtext = pre + it.s.slice(a, start) + "_____" + it.s.slice(start + it.c.text.length, b) + post;
      const fmt = x => it.c.kind === "century" ? "siglo " + x : x;
      const options = shuffle([it.c.text, ...dis.slice(0, 3)], r);
      qs.push({ q: "Completa: " + qtext.trim(), options: options.map(fmt), answer: options.indexOf(it.c.text), explain: "Tus apuntes: «" + it.s + "»" });
      usedSent.add(it.si); usedAns.add(norm(it.c.text));
    }
    // título: primera línea corta del texto o lo que pase el usuario
    const first = headingTitle(text);
    return { title: (opts.title || first || "Mis apuntes").slice(0, 60), subject: opts.subject || "Repaso", questions: shuffle(qs, r) };
  }

  const api = { generate, sentences, clean };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.AYGen = api;
})(typeof window !== "undefined" ? window : globalThis);
