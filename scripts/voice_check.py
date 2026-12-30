#!/usr/bin/env python3
"""voice_check.py build/X [--all]  ->  is every important word understood ON ITS OWN?

A whole-sentence transcription hides a mumbled name (the recogniser guesses it from the context: «Edward» said as «word» in 0,22 s passed every check). This cuts
each keyword (*word* in the script) and each capitalised name out of the voice, transcribes it alone and compares; it also flags words said too weakly or too fast.
The words marked MAL must be recorded again before the render (another take, or @alias with the Spanish spelling: Edward=Éduard)."""
import concurrent.futures as cf, difflib, json, os, re, subprocess, sys, tempfile, unicodedata
import numpy as np

SR = 44100
b = sys.argv[1].rstrip("/")
tl = json.load(open(f"{b}/timeline.json"))
src = next(f for f in (f"{b}/voice.wav", f"{b}/voice.mp3") if os.path.exists(f))
v = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", src, "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True, check=True).stdout, np.float32)
lead, words = tl["lead"], tl["words"]


def plain(s):
    s = unicodedata.normalize("NFD", s.lower())
    return re.sub(r"[^a-z0-9]", "", "".join(c for c in s if unicodedata.category(c) != "Mn"))


def cut(a, z):
    return v[max(0, int((a - lead) * SR)):max(0, int((z - lead) * SR))]


def db(x):
    return 20 * np.log10(np.sqrt(float((x ** 2).mean())) + 1e-7) if len(x) else -140.0


def hear(x):
    x = np.concatenate([np.zeros(SR // 4), x, np.zeros(SR // 4)])
    with tempfile.NamedTemporaryFile(suffix=".wav") as f:
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", f.name], input=x.astype(np.float32).tobytes(), check=True)
        r = subprocess.run(["curl", "-s", "--max-time", "50", "-X", "POST", "https://api.elevenlabs.io/v1/speech-to-text", "-H", f"xi-api-key: {os.environ.get('ELEVENLABS_API_KEY', 'dummy')}",
                            "-F", "model_id=scribe_v1", "-F", "language_code=es", "-F", "tag_audio_events=false", "-F", f"file=@{f.name}"], capture_output=True, text=True).stdout
    try:
        return json.loads(r)["text"].strip()
    except Exception:
        return None


def pick():
    for i, w in enumerate(words):
        t = re.sub(r"[^\w]", "", w["text"])
        start = i == 0 or re.search(r"[.!?…:]\W*$", words[i - 1]["text"])
        name = t[:1].isupper() and not start
        if len(t) > 2 and (w.get("hl") or name or "--all" in sys.argv):
            yield i, w, t


def one(q):
    i, w, t = q
    end = words[i + 1]["start"] if i + 1 < len(words) else w["end"] + 0.3
    x = cut(w["start"] - 0.05, min(end - 0.01, w["end"] + 0.12))
    return q, hear(x), db(cut(w["start"], w["end"])), w["end"] - w["start"]


ref = float(np.median([db(cut(w["start"], w["end"])) for w in words if w["end"] - w["start"] > 0.15]))
bad = 0
with cf.ThreadPoolExecutor(8) as ex:
    for (i, w, t), heard, lv, dur in ex.map(one, pick()):
        if heard is None:
            print(f"  ??  {w['start']:6.2f}  {t}: no hubo respuesta"); continue
        like = max([difflib.SequenceMatcher(None, plain(t), plain(h)).ratio() for h in [heard, *heard.split()]] or [0])
        weak, fast = lv < ref - 5, dur < 0.045 * len(t)
        name = bool(w["text"].strip("¡¿«\"“*([")[:1].isupper())
        if re.search(r"\d", heard) and not re.search(r"\d", t):   # «24» for «veinticuatro»: a number is heard as a number
            like = 1
        # a short common word cut out of its sentence is hardly ever recognised, however clear it is: only a warning
        k = "MAL" if like < 0.6 and (name or len(t) > 6) else "ojo" if like < 0.6 else "ojo" if like < 0.8 and (weak or fast) else "ok"
        bad += k == "MAL"
        if k != "ok" or "--all" in sys.argv:
            print(f"  {k}  {w['start']:6.2f}  {t:<14} se oye «{heard}»  {lv - ref:+.0f} dB  {dur:.2f} s{'  floja' if weak else ''}{'  rápida' if fast else ''}")
print(f"voice_check {b}: {bad} palabras que no se entienden solas")
