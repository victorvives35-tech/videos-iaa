"""Genera un short vertical POV estilo "¿Qué harías tú?" a partir de un guion JSON.

Uso:   python3 shortgen/make_short.py stories/la-foto-del-techo/parte1.json [--stills 1,5,20]
Salida: output/<serie>-parte<N>.mp4  (+ .txt con título y hashtags)

1. Voces con ElevenLabs (con tiempos por carácter -> subtítulos y bocas sincronizadas).
2. Mezcla de audio con efectos reales (cache/sfx, ver sfx_gen.py).
3. Línea de tiempo JSON -> shortgen3d/render.js (Three.js en Chromium) -> MP4.
"""
from __future__ import annotations

import base64
import hashlib
import json
import os
import re
import subprocess
import sys
import urllib.request
import wave
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parent.parent
CACHE = ROOT / "cache"
W, H, FPS, SR = 1080, 1920, 30, 44100
API = "https://api.elevenlabs.io/v1"
SHOT_TO_LOOK = {"phone": "phone", "teacher": "profe"}


# ------------------------------------------------------------------- audio util
def decode(path) -> np.ndarray:
    pcm = subprocess.run(["ffmpeg", "-v", "error", "-i", str(path), "-f", "s16le", "-ac", "1", "-ar", str(SR), "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(pcm, np.int16).astype(np.float32) / 32768


def tts(text: str, voice: str, model: str):
    """(audio, [(palabra, inicio_s)]) — cacheado en cache/tts para no gastar créditos."""
    key = hashlib.sha1(f"{voice}|{model}|{text}".encode()).hexdigest()[:16]
    d = CACHE / "tts"
    d.mkdir(parents=True, exist_ok=True)
    meta_p, mp3_p = d / f"{key}.json", d / f"{key}.mp3"
    if not meta_p.exists():
        body = json.dumps({"text": text, "model_id": model,
                           "voice_settings": {"stability": 0.4, "similarity_boost": 0.8, "style": 0.35}}).encode()
        req = urllib.request.Request(f"{API}/text-to-speech/{voice}/with-timestamps", data=body, method="POST",
                                     headers={"xi-api-key": os.environ.get("ELEVENLABS_API_KEY", "proxy"),
                                              "Content-Type": "application/json"})
        with urllib.request.urlopen(req, timeout=120) as r:
            res = json.load(r)
        mp3_p.write_bytes(base64.b64decode(res["audio_base64"]))
        meta_p.write_text(json.dumps(res["alignment"]))
    al = json.loads(meta_p.read_text())
    words, cur, start = [], "", None
    for ch, st in zip(al["characters"], al["character_start_times_seconds"]):
        if ch.isspace():
            if cur:
                words.append((cur, start))
            cur, start = "", None
        else:
            start = st if start is None else start
            cur += ch
    if cur:
        words.append((cur, start))
    return decode(mp3_p), words


def caption_chunks(words, max_chars=22):
    """Agrupa palabras en frases cortas (como sus subtítulos)."""
    chunks, cur = [], []
    for w, st in words:
        if cur and len(" ".join(x for x, _ in cur + [(w, st)])) > max_chars:
            chunks.append(cur)
            cur = []
        cur.append((w, st))
        if re.search(r"[.?!…,]$", w):
            chunks.append(cur)
            cur = []
    if cur:
        chunks.append(cur)
    return [(" ".join(w for w, _ in c), c[0][1]) for c in chunks]


def sfx(name):
    return decode(CACHE / "sfx" / f"{name}.mp3")


def loop(sig, n):
    """Repite un efecto con fundido cruzado hasta n muestras."""
    fade = int(0.5 * SR)
    ramp = np.linspace(0, 1, fade, dtype=np.float32)
    s = sig.copy()
    s[:fade] *= ramp
    s[-fade:] *= ramp[::-1]
    step = len(s) - fade
    out = np.zeros(n + len(s), np.float32)
    for i in range(0, n, step):
        out[i:i + len(s)] += s
    return out[:n]


# ------------------------------------------------------------------- timeline
def build(story):
    chars = story["characters"]
    beats, cursor = [], 0.6
    for i, b in enumerate(story["beats"]):
        ch = chars[b["speaker"]]
        audio, words = tts(b["text"], ch["voice"], story.get("model", "eleven_multilingual_v2"))
        start = cursor if i else 0.0
        s = b.get("sfx", "")
        cursor += 0.95 if "sting" in s else 0.6 if s else 0.0
        look = b.get("look") or SHOT_TO_LOOK.get(b.get("shot"), b["speaker"])
        dur = len(audio) / SR
        hop = SR // FPS
        rms = np.array([np.sqrt(np.mean(audio[j:j + hop] ** 2)) for j in range(0, len(audio), hop)])
        env = np.clip(rms / (rms.max() + 1e-9) * 1.5, 0, 1)
        env = np.convolve(env, [0.25, 0.5, 0.25], mode="same")
        beats.append({
            "start": start, "voice_start": cursor, "voice_dur": dur, "speaker": b["speaker"], "look": look,
            "mood": b.get("mood", "normal"), "sfx": s, "shake": b.get("shake", False), "push_in": b.get("push_in", False),
            "photo": b.get("photo"), "notif": b.get("notif"), "color": ch["caption"],
            "chunks": [(t, cursor + st) for t, st in caption_chunks(words)],
            "env": [round(float(x), 2) for x in env], "_audio": audio,
        })
        cursor += dur + 0.4
    for i, b in enumerate(beats):
        b["end"] = beats[i + 1]["start"] if i + 1 < len(beats) else cursor
    # final: miras hacia arriba despacio... y algo asoma del techo
    reveal_start = cursor
    hit_at = reveal_start + 2.3
    choice_start = hit_at + 0.6
    total = choice_start + 4.6
    flick = next((b["start"] for b in beats if b["mood"] == "flicker"), None)
    turns = [b["start"] for i, b in enumerate(beats) if i and b["look"] != beats[i - 1]["look"]]
    blinks = [float(x) for x in np.arange(2.4, beats[-2]["start"], 3.6) if all(abs(x - c) > 0.7 for c in turns)]
    tl = {
        "width": W, "height": H, "fps": FPS, "total": total, "choice_start": choice_start,
        "reveal_start": reveal_start, "hit_at": hit_at,
        "flicker_at": flick, "lights_off_at": (flick + 1.3) if flick is not None else None,
        "cuts": [0.0], "blinks": blinks, "clock": story.get("clock"), "choice": story["choice"],
        "characters": chars, "beats": [{k: v for k, v in b.items() if not k.startswith("_")} for b in beats],
    }
    return tl, beats, turns


def mix(tl, beats, turns):
    n = int(tl["total"] * SR)
    out = np.zeros(n, np.float32)

    def add(sig, at, gain=1.0):
        i = int(at * SR)
        if i >= n:
            return
        j = min(n, i + len(sig))
        out[i:j] += sig[: j - i] * gain

    off = tl["lights_off_at"] or tl["choice_start"]
    room, dark = loop(sfx("room"), n), loop(sfx("dark"), n)
    x = np.arange(n) / SR
    fade = np.clip((x - off) / 0.8, 0, 1).astype(np.float32)
    out += room * (1 - fade) * 0.35 + dark * fade * 0.55
    for b in beats:
        add(b["_audio"], b["voice_start"])
        if "buzz" in b["sfx"]:
            add(sfx("buzz"), b["start"] + 0.05, 0.9)
        if "sting" in b["sfx"]:
            add(sfx("sting"), b["start"] + (0.35 if "buzz" in b["sfx"] else 0.05), 0.8)
    for t in turns:
        add(sfx("whoosh"), t, 0.5)
    # silencio tenso justo antes del susto
    hit_i = int((tl["hit_at"] - 0.8) * SR)
    out[hit_i:hit_i + int(0.75 * SR)] *= np.linspace(1, 0.25, int(0.75 * SR), dtype=np.float32)[: len(out[hit_i:hit_i + int(0.75 * SR)])]
    if tl["flicker_at"] is not None:
        add(sfx("flicker"), tl["flicker_at"], 0.7)
        add(sfx("lightsoff"), tl["lights_off_at"] - 0.05, 0.9)
    last = beats[-1]
    add(sfx("breath"), last["voice_start"] + 0.3, 0.8)
    rs, hit, cs = tl["reveal_start"], tl["hit_at"], tl["choice_start"]
    add(sfx("riser"), hit - 2.9, 0.75)
    add(sfx("creak"), rs + 0.5, 0.8)
    add(sfx("flicker"), hit - 0.5, 0.5)
    add(sfx("hit"), hit - 0.05, 1.0)
    add(loop(sfx("heartbeat"), int((tl["total"] - cs) * SR)), cs, 0.9)
    out /= max(1.0, float(np.abs(out).max()) / 0.95)
    return out


def main(path, stills=None):
    story = json.loads(Path(path).read_text())
    subprocess.run([sys.executable, str(Path(__file__).parent / "sfx_gen.py")], check=True)
    tl, beats, turns = build(story)
    audio = mix(tl, beats, turns)

    out_dir = ROOT / "output"
    out_dir.mkdir(exist_ok=True)
    slug = re.sub(r"[^a-z0-9]+", "-", story["series"].lower().translate(str.maketrans("áéíóúñ", "aeioun"))).strip("-")
    base = out_dir / f"{slug}-parte{story['part']}"
    work = CACHE / "work"
    work.mkdir(parents=True, exist_ok=True)
    tl_p, raw_p, wav_p = work / f"{base.name}.json", work / f"{base.name}.raw.wav", work / f"{base.name}.wav"
    tl_p.write_text(json.dumps(tl))
    with wave.open(str(raw_p), "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes((np.clip(audio, -1, 1) * 32767).astype(np.int16).tobytes())
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", str(raw_p), "-af", "loudnorm=I=-14:TP=-1.5:LRA=11",
                    "-ar", str(SR), str(wav_p)], check=True)

    render = ["node", str(ROOT / "shortgen3d" / "render.js"), str(tl_p), str(wav_p)]
    if stills:
        subprocess.run(render + [str(work / "still"), "--stills", stills], check=True)
    else:
        # render en paralelo por tramos y luego se une con el audio
        n = int(round(tl["total"] * FPS))
        workers = int(os.environ.get("WORKERS", "3"))
        cuts = [round(n * i / workers) for i in range(workers + 1)]
        segs = [work / f"{base.name}.seg{i}.mp4" for i in range(workers)]
        procs = [subprocess.Popen(render + [str(segs[i]), "--range", f"{cuts[i]}:{cuts[i + 1]}"]) for i in range(workers)]
        if any(p.wait() for p in procs):
            sys.exit("falló el render")
        lst = work / f"{base.name}.txt"
        lst.write_text("".join(f"file '{p}'\n" for p in segs))
        subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", str(lst), "-i", str(wav_p),
                        "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart",
                        str(base) + ".mp4"], check=True)
    if not stills:
        base.with_suffix(".txt").write_text(f"{story['title']}\n\n{' '.join(story['hashtags'])}\n")
        print(f"OK -> {base}.mp4  ({tl['total']:.1f}s)")


if __name__ == "__main__":
    a = sys.argv[1:]
    main(a[0], a[a.index("--stills") + 1] if "--stills" in a else None)
