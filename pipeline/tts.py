#!/usr/bin/env python
"""Local TTS (Spanish or English) for frutinovela dialogue. 100% offline/CPU, no cloud API.

Usage (venv python):
  /home/user/.venvs/fruti/bin/python pipeline/tts.py --in lines.json --outdir DIR \
      [--manifest DIR/manifest.json] [--engine chatterbox|kokoro] [--skip-existing] [--no-qc]

lines.json : [{"id":"e1s01","voice":"mujer1","text":"...","emotion":"llorando","speed":1.0}]
             Spanish voices: mujer1 mujer2 hombre1 hombre2 narrador. English voices: woman1 woman2 man1 man2 narrator.
             The language follows the voice. Emotions accept Spanish or English names (crying, furious, cold...).
output     : DIR/<id>.wav  (48 kHz mono s16, ~-18 LUFS, 60 ms head/tail silence)
manifest   : [{"id","voice","wav","duration","words":[{"w","start","end"}], ...}]
             words = ORIGINAL script words (punctuation stripped), times relative to the wav.

Engines
  chatterbox (default): Chatterbox Multilingual ONNX (MIT). Zero-shot voice from a SYNTHETIC
      reference prompt (built once from Piper/Kokoro voices + pitch shift, cached in
      MODELS/voices). Emotion -> "exaggeration" + sampling temperature + tempo/pitch/gain.
      Slow (see REPORT) but expressive. ASR check + automatic re-take when the take is garbled.
  kokoro: Kokoro-82M ONNX (Apache-2.0) with blended speaker embeddings. ~10x faster than
      real time, very stable, but flat: emotion only changes speed/pitch/gain.

Emotion mapping: see EMOTIONS below (exag = Chatterbox exaggeration, temp = sampling
temperature, tempo = time-stretch factor, pitch = semitones, gain = LU offset vs -18 LUFS).
Word timestamps: forced alignment of the script text with faster-whisper (cross-attention
DTW); falls back to ASR word timestamps repaired against the script with difflib.
"""
import argparse, difflib, hashlib, json, os, re, subprocess, sys, time, unicodedata
import numpy as np

MODELS = os.environ.get("FRUTI_TTS_MODELS", "/home/user/models/tts")
THREADS = int(os.environ.get("FRUTI_THREADS", str(os.cpu_count() or 4)))
SR_OUT, TARGET_LUFS, PAD_S = 48000, -18.0, 0.06
REF_TEXT = ("Buenas tardes. Me alegra mucho verte por aquí otra vez. "
            "Siéntate, por favor, que tenemos muchas cosas de qué hablar.")
REF_TEXTS = {"es": REF_TEXT,
             "en": "Good evening. I am so glad to see you here again. Please, sit down, because we have so many things to talk about."}
KOKORO_LANG = {"es": "es-419", "en": "en-us"}

# ---- voice presets ---------------------------------------------------------------------
# ref     : recipe of the synthetic reference prompt cloned by Chatterbox
#           (src = "piper:<voice>[#speaker]" or "kokoro:<blend>", pitch in semitones, tempo)
# kokoro  : speaker-embedding blend used by the kokoro engine (+ pitch shift, speed factor)
# exag/tempo/pitch : per-voice offsets added to the emotion values
VOICES = {
    "mujer1":   dict(ref=dict(src="piper:es_MX-claude-high", pitch=0.5, tempo=1.0),
                     kokoro=dict(blend={"ef_dora": 0.6, "if_sara": 0.4}, pitch=1.0, speed=1.0), exag=0.05, tempo=1.0),
    "mujer2":   dict(ref=dict(src="kokoro:ef_dora", pitch=-0.7, tempo=0.95),
                     kokoro=dict(blend={"ef_dora": 0.7, "af_nicole": 0.3}, pitch=-1.2, speed=0.95), exag=-0.05, tempo=0.97),
    "hombre1":  dict(ref=dict(src="piper:es_MX-ald-medium", pitch=-1.0, tempo=1.0),
                     kokoro=dict(blend={"em_alex": 1.0}, pitch=1.0, speed=1.0), exag=0.0, tempo=1.0),
    "hombre2":  dict(ref=dict(src="kokoro:em_santa=0.5+am_onyx=0.5", pitch=0.0, tempo=0.95),
                     kokoro=dict(blend={"em_santa": 0.5, "am_onyx": 0.5}, pitch=0.0, speed=0.93), exag=0.0, tempo=0.97),
    "narrador": dict(ref=dict(src="piper:es_ES-davefx-medium", pitch=-1.0, tempo=0.92),
                     kokoro=dict(blend={"em_santa": 1.0}, pitch=-1.5, speed=0.88), exag=-0.1, tempo=0.95),
    # ---- English cast (lang="en"; every other voice is Spanish) ----
    "woman1":   dict(lang="en", ref=dict(src="kokoro:af_heart", pitch=0.3, tempo=1.0),
                     kokoro=dict(blend={"af_heart": 1.0}, pitch=0.3, speed=1.0), exag=0.05, tempo=1.0),
    "woman2":   dict(lang="en", ref=dict(src="kokoro:af_bella=0.65+bf_emma=0.35", pitch=-1.0, tempo=0.96),
                     kokoro=dict(blend={"af_bella": 0.65, "bf_emma": 0.35}, pitch=-1.0, speed=0.95), exag=-0.05, tempo=0.97),
    "man1":     dict(lang="en", ref=dict(src="kokoro:am_michael", pitch=-0.3, tempo=1.0),
                     kokoro=dict(blend={"am_michael": 1.0}, pitch=-0.3, speed=1.0), exag=0.0, tempo=1.0),
    "man2":     dict(lang="en", ref=dict(src="kokoro:bm_george", pitch=-0.8, tempo=0.95),
                     kokoro=dict(blend={"bm_george": 1.0}, pitch=-0.8, speed=0.94), exag=0.0, tempo=0.97),
    "narrator": dict(lang="en", ref=dict(src="kokoro:am_onyx", pitch=-0.5, tempo=0.94),
                     kokoro=dict(blend={"am_onyx": 1.0}, pitch=-0.8, speed=0.9), exag=-0.1, tempo=0.95),
}


def voice_lang(voice):
    return VOICES[voice].get("lang", "es")

# ---- emotion presets --------------------------------------------------------------------
EMOTIONS = {
    "neutral":     dict(exag=0.50, temp=0.80, tempo=1.00, pitch=0.0, gain=0.0),
    "llorando":    dict(exag=0.85, temp=0.90, tempo=0.93, pitch=0.4, gain=0.0),
    "triste":      dict(exag=0.65, temp=0.80, tempo=0.92, pitch=-0.3, gain=-1.0),
    "furioso":     dict(exag=1.00, temp=0.90, tempo=1.05, pitch=0.6, gain=1.5),
    "gritando":    dict(exag=1.20, temp=0.90, tempo=1.05, pitch=1.0, gain=2.0),
    "susurrando":  dict(exag=0.30, temp=0.70, tempo=0.92, pitch=-0.5, gain=-4.0),
    "nervioso":    dict(exag=0.70, temp=0.95, tempo=1.07, pitch=0.5, gain=0.0),
    "frio":        dict(exag=0.25, temp=0.60, tempo=0.94, pitch=-0.6, gain=-0.5),
    "suspenso":    dict(exag=0.40, temp=0.70, tempo=0.90, pitch=-0.5, gain=-1.0),
    "feliz":       dict(exag=0.70, temp=0.85, tempo=1.04, pitch=0.5, gain=0.5),
    "sorprendido": dict(exag=0.80, temp=0.90, tempo=1.03, pitch=0.8, gain=0.5),
}
ALIASES = {"furia": "furioso", "enojado": "furioso", "ira": "furioso", "rabia": "furioso", "llanto": "llorando",
           "sollozando": "llorando", "susurro": "susurrando", "sospecha": "susurrando", "nervios": "nervioso",
           "asustado": "nervioso", "miedo": "nervioso", "calculador": "frio", "amenazante": "frio",
           "suspense": "suspenso", "misterio": "suspenso", "alegre": "feliz", "contento": "feliz",
           "sorpresa": "sorprendido", "normal": "neutral", "": "neutral", "grito": "gritando",
           # English names
           "crying": "llorando", "sobbing": "llorando", "sad": "triste", "furious": "furioso", "angry": "furioso",
           "shouting": "gritando", "yelling": "gritando", "whispering": "susurrando", "whisper": "susurrando",
           "nervous": "nervioso", "scared": "nervioso", "cold": "frio", "threatening": "frio", "suspense": "suspenso",
           "happy": "feliz", "surprised": "sorprendido", "shocked": "sorprendido"}


def strip_accents(s):
    return "".join(c for c in unicodedata.normalize("NFD", s) if unicodedata.category(c) != "Mn")


def emotion_params(name):
    k = strip_accents((name or "neutral").strip().lower())
    k = ALIASES.get(k, k)
    if k not in EMOTIONS and k.endswith("a") and k[:-1] + "o" in {**EMOTIONS, **ALIASES}:
        k = ALIASES.get(k[:-1] + "o", k[:-1] + "o")  # furiosa -> furioso, fria -> frio
    if k not in EMOTIONS:
        print(f"[tts] unknown emotion '{name}', using neutral", file=sys.stderr)
        k = "neutral"
    return k, EMOTIONS[k]


# ---- audio helpers ------------------------------------------------------------------------
def ffmpeg_fx(x, sr, sr_out=None, pitch=0.0, tempo=1.0):
    """Pitch shift (semitones) / time-stretch with rubberband and resample, via an ffmpeg pipe."""
    sr_out = sr_out or sr
    af = []
    if abs(pitch) > 1e-3 or abs(tempo - 1.0) > 1e-3:
        af.append(f"rubberband=pitch={2 ** (pitch / 12):.5f}:tempo={tempo:.4f}:pitchq=quality")
    if sr_out != sr:
        af.append(f"aresample={sr_out}:resampler=soxr")
    if not af:
        return x.astype(np.float32)
    cmd = ["ffmpeg", "-v", "error", "-f", "f32le", "-ar", str(sr), "-ac", "1", "-i", "pipe:0",
           "-af", ",".join(af), "-ar", str(sr_out), "-ac", "1", "-f", "f32le", "pipe:1"]
    p = subprocess.run(cmd, input=x.astype("<f4").tobytes(), capture_output=True)
    if p.returncode != 0 and "soxr" in af[-1]:
        cmd[cmd.index("-af") + 1] = ",".join(af[:-1] + [f"aresample={sr_out}"])
        p = subprocess.run(cmd, input=x.astype("<f4").tobytes(), capture_output=True)
    if p.returncode != 0:
        raise RuntimeError("ffmpeg: " + p.stderr.decode()[-300:])
    return np.frombuffer(p.stdout, dtype="<f4").copy()


def trim_silence(x, sr, pad=PAD_S, db=-45.0):
    f = int(sr * 0.01)
    n = len(x) // f
    if n < 3:
        return x
    rms = np.sqrt((x[:n * f].reshape(n, f) ** 2).mean(1))
    idx = np.where(rms > max(rms.max() * 10 ** (db / 20), 1e-4))[0]
    if len(idx) == 0:
        return x
    a, b, p = idx[0] * f, min(len(x), (idx[-1] + 1) * f), int(pad * sr)
    y = np.concatenate([np.zeros(max(0, p - a), np.float32), x[max(0, a - p):min(len(x), b + p)],
                        np.zeros(max(0, b + p - len(x)), np.float32)]).astype(np.float32)
    k = int(sr * 0.005)
    y[:k] *= np.linspace(0, 1, k); y[-k:] *= np.linspace(1, 0, k)
    return y


def normalize_loudness(x, sr, lufs):
    import pyloudnorm
    y = x if len(x) >= sr else np.tile(x, int(np.ceil(sr / max(1, len(x)))) + 1)
    cur = pyloudnorm.Meter(sr).integrated_loudness(y.astype(np.float64))
    if not np.isfinite(cur):
        return x
    x = x * 10 ** ((lufs - cur) / 20)
    t, a = 0.7, np.abs(x)  # soft limiter above -3 dBFS: never clips
    return np.where(a > t, np.sign(x) * (t + (0.97 - t) * np.tanh((a - t) / (0.97 - t))), x).astype(np.float32)


def split_sentences(text, max_chars=220):
    parts = [p.strip() for p in re.split(r"(?<=[.!?…])\s+", text.strip()) if p.strip()]
    out = []
    for p in parts:
        if out and len(out[-1]) + len(p) + 1 <= max_chars:
            out[-1] += " " + p
        else:
            out.append(p)
    return out or [text]


def script_words(text):
    ws = [re.sub(r"^[\W_]+|[\W_]+$", "", w) for w in text.split()]
    return [w for w in ws if w]


def norm_word(w):
    return re.sub(r"[\W_]+", "", strip_accents(w.lower()))


def _ort_session(path):
    import onnxruntime as ort
    so = ort.SessionOptions()
    so.intra_op_num_threads = THREADS
    so.log_severity_level = 3
    return ort.InferenceSession(path, so, providers=["CPUExecutionProvider"])


# ---- engines --------------------------------------------------------------------------------
class Kokoro:
    SR = 24000

    def __init__(self):
        from kokoro_onnx.tokenizer import Tokenizer
        self.sess = _ort_session(f"{MODELS}/kokoro/onnx/model.onnx")
        self.tok = Tokenizer()
        self._v = {}

    def style(self, blend):
        s = 0
        for name, w in blend.items():
            if name not in self._v:
                self._v[name] = np.fromfile(f"{MODELS}/kokoro/voices/{name}.bin", np.float32).reshape(-1, 1, 256)
            s = s + w * self._v[name]
        return s / sum(blend.values())

    def synth(self, text, blend, speed=1.0, lang="es-419"):
        style, outs = self.style(blend), []
        for sent in split_sentences(text):
            ids = self.tok.tokenize(self.tok.phonemize(sent, lang))[:508]
            wav = self.sess.run(None, {"input_ids": np.array([[0, *ids, 0]], np.int64),
                                       "style": style[len(ids)].astype(np.float32),
                                       "speed": np.array([speed], np.float32)})[0]
            outs += [np.asarray(wav).reshape(-1), np.zeros(int(self.SR * 0.18), np.float32)]
        return np.concatenate(outs[:-1]).astype(np.float32)


class Piper:
    def __init__(self):
        self._v = {}

    def synth(self, name, text, speaker=None):
        from piper import PiperVoice, SynthesisConfig
        if name not in self._v:
            lang, voice, q = name.split("-")
            self._v[name] = PiperVoice.load(f"{MODELS}/piper/{lang[:2]}/{lang}/{voice}/{q}/{name}.onnx")
        v = self._v[name]
        ch = list(v.synthesize(text, syn_config=SynthesisConfig(speaker_id=speaker)))
        return np.concatenate([c.audio_float_array for c in ch]).astype(np.float32), ch[0].sample_rate


def build_reference(voice, kokoro=None, piper=None, force=False):
    """Create the synthetic reference prompt MODELS/voices/<voice>.wav (24 kHz) for Chatterbox."""
    import soundfile as sf
    path = f"{MODELS}/voices/{voice}.wav"
    if os.path.exists(path) and not force:
        return path
    os.makedirs(os.path.dirname(path), exist_ok=True)
    r = VOICES[voice]["ref"]
    lang = voice_lang(voice)
    kind, name = r["src"].split(":")
    if kind == "kokoro":
        blend = dict((p.split("=")[0], float(p.split("=")[1]) if "=" in p else 1.0) for p in name.split("+"))
        x, sr = (kokoro or Kokoro()).synth(REF_TEXTS[lang], blend, lang=KOKORO_LANG[lang]), 24000
    else:
        name, _, spk = name.partition("#")
        x, sr = (piper or Piper()).synth(name, REF_TEXTS[lang], int(spk) if spk else None)
    x = ffmpeg_fx(x, sr, 24000, r.get("pitch", 0.0), r.get("tempo", 1.0))
    x = normalize_loudness(trim_silence(x, 24000), 24000, -20.0)
    sf.write(path, x, 24000, subtype="PCM_16")
    return path


class Chatterbox:
    SR, START, STOP = 24000, 6561, 6562

    def __init__(self, lm="q4"):
        from tokenizers import Tokenizer
        self.dir = f"{MODELS}/chatterbox-ml-onnx"
        self.tok = Tokenizer.from_file(f"{self.dir}/tokenizer.json")
        self.emb = _ort_session(f"{self.dir}/onnx/embed_tokens.onnx")
        self.lm = _ort_session(f"{self.dir}/onnx/language_model{'_q4' if lm == 'q4' else ''}.onnx")
        self.dec = _ort_session(f"{self.dir}/onnx/conditional_decoder.onnx")
        self.kv = [i.name for i in self.lm.get_inputs() if i.name.startswith("past_key_values")]
        self.out = [o.name for o in self.lm.get_outputs()]
        self._cond = {}

    def cond(self, voice):
        """Speaker conditioning from the reference prompt (cached on disk: skips the 590 MB encoder)."""
        if voice in self._cond:
            return self._cond[voice]
        wav = build_reference(voice)
        npz = wav[:-4] + ".cond.npz"
        if not (os.path.exists(npz) and os.path.getmtime(npz) >= os.path.getmtime(wav)):
            import soundfile as sf
            x, sr = sf.read(wav, dtype="float32")
            enc = _ort_session(f"{self.dir}/onnx/speech_encoder.onnx")
            o = enc.run(None, {"audio_values": x[None, :]})
            del enc
            np.savez(npz, cond_emb=o[0], prompt_token=o[1], xvec=o[2], feat=o[3])
        d = np.load(npz)
        self._cond[voice] = {k: d[k] for k in d.files}
        return self._cond[voice]

    @staticmethod
    def prep_text(text, lang="es"):
        t = re.sub(r"\s+", " ", text.strip())
        for a, b in (("…", "..."), ("—", ", "), ("–", ", "), ("“", '"'), ("”", '"'), ("«", '"'), ("»", '"')):
            t = t.replace(a, b)
        if t and t[-1] not in ".!?,":
            t += "."
        return f"[{lang}]" + unicodedata.normalize("NFKD", t.lower())

    def _generate(self, text, c, exag, temp, rng, rep_pen=1.2, min_p=0.05, lang="es"):
        import onnxruntime as ort
        OV = ort.OrtValue.ortvalue_from_numpy
        ids = np.array([self.tok.encode(self.prep_text(text, lang)).ids], np.int64)
        pos = np.where(ids >= self.START, 0, np.arange(ids.shape[1])[None, :] - 1).astype(np.int64)
        ex = np.array([exag], np.float32)
        e = self.emb.run(None, {"input_ids": ids, "position_ids": pos, "exaggeration": ex})[0]
        e = np.concatenate([c["cond_emb"], e], axis=1)
        n_txt = len(text)
        max_new = int(min(1100, 80 + 3.2 * n_txt))
        feeds = {k: OV(np.zeros([1, 16, 0, 64], np.float32)) for k in self.kv}
        mask = np.ones((1, e.shape[1]), np.int64)
        toks = [self.START]
        for i in range(max_new):
            feeds["inputs_embeds"], feeds["attention_mask"] = OV(e), OV(mask)
            outs = self.lm.run_with_ort_values(self.out, feeds)
            logits = outs[0].numpy()[0, -1].astype(np.float64)
            seen = np.array(sorted(set(toks)))
            logits[seen] = np.where(logits[seen] < 0, logits[seen] * rep_pen, logits[seen] / rep_pen)
            if temp <= 0.05:
                nxt = int(np.argmax(logits))
            else:
                p = np.exp((logits - logits.max()) / temp)
                p /= p.sum()
                p[p < min_p * p.max()] = 0
                nxt = int(rng.choice(len(p), p=p / p.sum()))
            toks.append(nxt)
            if nxt == self.STOP:
                break
            for k, v in zip(self.kv, outs[1:]):
                feeds[k] = v
            e = self.emb.run(None, {"input_ids": np.array([[nxt]], np.int64),
                                    "position_ids": np.array([[i + 1]], np.int64), "exaggeration": ex})[0]
            mask = np.ones((1, mask.shape[1] + 1), np.int64)
        st = [t for t in toks[1:] if t < self.START]
        return np.array([st], np.int64)

    def synth(self, text, voice, exag=0.5, temp=0.8, seed=0):
        c, rng, outs = self.cond(voice), np.random.default_rng(seed), []
        for sent in split_sentences(text):
            st = self._generate(sent, c, exag, temp, rng, lang=voice_lang(voice))
            wav = self.dec.run(None, {"speech_tokens": np.concatenate([c["prompt_token"], st], axis=1),
                                      "speaker_embeddings": c["xvec"], "speaker_features": c["feat"]})[0]
            outs += [np.asarray(wav).reshape(-1), np.zeros(int(self.SR * 0.18), np.float32)]
        return np.concatenate(outs[:-1]).astype(np.float32)


# ---- ASR / forced alignment -------------------------------------------------------------------
class Aligner:
    def __init__(self, size=None):
        from faster_whisper import WhisperModel
        self.m = WhisperModel(size or os.environ.get("FRUTI_WHISPER", "small"), device="cpu", compute_type="int8",
                              cpu_threads=THREADS, download_root=f"{MODELS}/whisper")

    @staticmethod
    def to16k(x, sr):
        return ffmpeg_fx(x, sr, 16000)

    lang = "es"

    def transcribe(self, x16, words=False):
        segs, _ = self.m.transcribe(x16, language=self.lang, beam_size=3, word_timestamps=words,
                                    condition_on_previous_text=False)
        segs = list(segs)
        if words:
            return [(w.word, w.start, w.end) for s in segs for w in (s.words or [])]
        return " ".join(s.text.strip() for s in segs)

    def wer(self, x16, text):
        import jiwer
        ref = " ".join(norm_word(w) for w in script_words(text))
        hyp = " ".join(filter(None, (norm_word(w) for w in self.transcribe(x16).split())))
        return float(jiwer.wer(ref, hyp)) if ref else 0.0, hyp

    def _forced(self, x16, text):
        from faster_whisper.tokenizer import Tokenizer
        from faster_whisper.audio import pad_or_trim
        tk = Tokenizer(self.m.hf_tokenizer, self.m.model.is_multilingual, task="transcribe", language=self.lang)
        feats = self.m.feature_extractor(x16)
        nfr = feats.shape[-1]
        enc = self.m.encode(pad_or_trim(feats))
        toks = tk.encode(" " + " ".join(text.split()))
        res = self.m.find_alignment(tk, [toks], enc, nfr)
        res = res[0] if res and isinstance(res[0], list) else res
        groups = []
        for w in res:
            if not norm_word(w["word"]):
                continue  # punctuation-only piece
            if w["word"].startswith(" ") or not groups:
                groups.append([w["word"].strip(), w["start"], w["end"]])
            else:
                groups[-1][0] += w["word"]; groups[-1][2] = w["end"]
        return groups

    def align(self, x16, text, duration):
        """-> [{"w","start","end"}] for the ORIGINAL script words, plus the method used."""
        sw = script_words(text)
        if not sw:
            return [], "none"
        method, times = "forced", None
        try:
            if duration <= 29.0:
                g = self._forced(x16, text)
                if len(g) == len(sw):
                    times = [(a, b) for _, a, b in g]
        except Exception as ex:  # noqa
            print(f"[tts] forced alignment failed ({ex}); using ASR repair", file=sys.stderr)
        if times is None:
            method, times = "asr-repair", self._repair(sw, self.transcribe(x16, words=True), duration)
        out, prev = [], 0.0
        for w, (a, b) in zip(sw, times):
            a = float(min(max(a, prev), max(duration - 0.02, 0)))
            b = float(min(max(b, a + 0.02), duration))
            out.append({"w": w, "start": round(a, 3), "end": round(b, 3)})
            prev = a
        return out, method

    @staticmethod
    def _repair(sw, asr, duration):
        """Map ASR word times onto script words; interpolate (by word length) where they differ."""
        asr = [(norm_word(w), a, b) for w, a, b in asr if norm_word(w)]
        times = [None] * len(sw)
        sm = difflib.SequenceMatcher(None, [norm_word(w) for w in sw], [w for w, _, _ in asr], autojunk=False)
        for tag, i1, i2, j1, j2 in sm.get_opcodes():
            if tag == "equal":
                for k in range(i2 - i1):
                    times[i1 + k] = (asr[j1 + k][1], asr[j1 + k][2])
            elif tag == "replace":
                t0, t1 = asr[j1][1], asr[j2 - 1][2]
                ln = np.cumsum([0] + [len(w) + 1 for w in sw[i1:i2]]) / sum(len(w) + 1 for w in sw[i1:i2])
                for k in range(i2 - i1):
                    times[i1 + k] = (t0 + (t1 - t0) * ln[k], t0 + (t1 - t0) * ln[k + 1])
        i = 0
        while i < len(sw):  # script words the ASR missed: spread over the gap between neighbours
            if times[i] is None:
                j = i
                while j < len(sw) and times[j] is None:
                    j += 1
                t0 = times[i - 1][1] if i > 0 else PAD_S
                t1 = times[j][0] if j < len(sw) else duration - PAD_S
                ln = np.cumsum([0] + [len(w) + 1 for w in sw[i:j]]) / sum(len(w) + 1 for w in sw[i:j])
                for k in range(i, j):
                    times[k] = (t0 + (t1 - t0) * ln[k - i], t0 + (t1 - t0) * ln[k - i + 1])
                i = j
            else:
                i += 1
        return times


# ---- pipeline ---------------------------------------------------------------------------------
class TTS:
    def __init__(self, engine="chatterbox", qc=True, max_wer=0.2, retries=2, lm="q4"):
        self.engine, self.qc, self.max_wer, self.retries, self.lm = engine, qc, max_wer, retries, lm
        self._k = self._c = self._a = None

    @property
    def kokoro(self):
        self._k = self._k or Kokoro()
        return self._k

    @property
    def chatterbox(self):
        self._c = self._c or Chatterbox(self.lm)
        return self._c

    @property
    def aligner(self):
        self._a = self._a or Aligner()
        return self._a

    def _take(self, line, seed):
        v = VOICES[line["voice"]]
        emo, e = emotion_params(line.get("emotion"))
        speed = float(line.get("speed") or 1.0)
        if self.engine == "kokoro":
            k = v["kokoro"]
            x = self.kokoro.synth(line["text"], k["blend"], speed=speed * e["tempo"] * k["speed"],
                                  lang=KOKORO_LANG[voice_lang(line["voice"])])
            x = ffmpeg_fx(x, 24000, SR_OUT, pitch=k["pitch"] + e["pitch"])
        else:
            exag = float(np.clip(e["exag"] + v["exag"], 0.1, 1.5))
            x = self.chatterbox.synth(line["text"], line["voice"], exag=exag, temp=e["temp"], seed=seed)
            x = ffmpeg_fx(x, 24000, SR_OUT, pitch=e["pitch"], tempo=speed * e["tempo"] * v["tempo"])
        x = normalize_loudness(trim_silence(x, SR_OUT), SR_OUT, TARGET_LUFS + e["gain"])
        return x, emo

    def render(self, line):
        """-> (wav float32 @48k, manifest entry without 'wav')."""
        t0 = time.time()
        base = int(hashlib.md5(f"{line['id']}|{line['text']}".encode()).hexdigest()[:8], 16)
        best = None
        tries = 1 + (self.retries if (self.qc and self.engine == "chatterbox") else 0)
        self.aligner.lang = voice_lang(line["voice"])
        for k in range(tries):
            x, emo = self._take(line, base + k)
            x16 = self.aligner.to16k(x, SR_OUT)
            wer = self.aligner.wer(x16, line["text"])[0] if self.qc else None
            if best is None or (wer is not None and wer < best[2]):
                best = (x, x16, wer, k)
            if wer is None or wer <= self.max_wer:
                break
        x, x16, wer, k = best
        dur = len(x) / SR_OUT
        words, method = self.aligner.align(x16, line["text"], dur)
        return x, {"id": line["id"], "voice": line["voice"], "duration": round(dur, 3), "words": words,
                   "emotion": emo, "engine": self.engine, "align": method, "takes": k + 1,
                   "wer": None if wer is None else round(wer, 3), "synth_s": round(time.time() - t0, 2)}


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--in", dest="inp", required=True)
    ap.add_argument("--outdir", required=True)
    ap.add_argument("--manifest")
    ap.add_argument("--engine", choices=["chatterbox", "kokoro"], default=os.environ.get("FRUTI_TTS_ENGINE", "chatterbox"))
    ap.add_argument("--skip-existing", action="store_true")
    ap.add_argument("--no-qc", action="store_true", help="skip the ASR check / automatic re-takes")
    ap.add_argument("--lm", choices=["q4", "fp32"], default="q4", help="Chatterbox language-model weights")
    a = ap.parse_args()
    import soundfile as sf
    lines = json.load(open(a.inp, encoding="utf-8"))
    os.makedirs(a.outdir, exist_ok=True)
    mpath = a.manifest or os.path.join(a.outdir, "manifest.json")
    old = {}
    if a.skip_existing and os.path.exists(mpath):
        old = {m["id"]: m for m in json.load(open(mpath, encoding="utf-8"))}
    bad = [l for l in lines if l.get("voice") not in VOICES]
    if bad:
        sys.exit(f"unknown voice(s): {sorted({str(l.get('voice')) for l in bad})}; valid: {sorted(VOICES)}")
    tts, manifest = TTS(a.engine, qc=not a.no_qc, lm=a.lm), []
    for l in lines:
        wav = os.path.join(a.outdir, f"{l['id']}.wav")
        m = old.get(l["id"])
        if a.skip_existing and m and os.path.exists(wav) and m.get("text") == l["text"] and m.get("voice") == l["voice"]:
            manifest.append(m)
            continue
        x, m = tts.render(l)
        sf.write(wav, x, SR_OUT, subtype="PCM_16")
        m = {"id": m["id"], "voice": m["voice"], "wav": wav, "text": l["text"], **{k: v for k, v in m.items() if k not in ("id", "voice")}}
        manifest.append(m)
        json.dump(manifest, open(mpath, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
        print(f"[tts] {l['id']} {l['voice']}/{m['emotion']} {m['duration']:.2f}s in {m['synth_s']:.1f}s "
              f"wer={m['wer']} takes={m['takes']} align={m['align']}", flush=True)
    json.dump(manifest, open(mpath, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(f"[tts] {len(manifest)} lines -> {mpath}")


if __name__ == "__main__":
    main()
