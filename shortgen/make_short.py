"""Genera un short vertical estilo "¿Qué harías tú?" a partir de un guion JSON.

Uso:  python3 shortgen/make_short.py stories/la-foto-del-techo/parte1.json
Salida: output/<serie>-parte<N>.mp4
"""
from __future__ import annotations

import base64
import hashlib
import json
import os
import random
import re
import subprocess
import sys
import urllib.request
import wave
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

sys.path.insert(0, str(Path(__file__).parent))
import scenes  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent
CACHE = ROOT / "cache" / "tts"
W, H, FPS, SR = 1080, 1920, 30, 44100
FONT = "/usr/share/fonts/opentype/inter/InterDisplay-Black.otf"
API = "https://api.elevenlabs.io/v1"


# ------------------------------------------------------------------- TTS
def tts(text: str, voice: str, model: str) -> tuple[np.ndarray, list[tuple[str, float]]]:
    """Devuelve (audio mono float32 a SR, [(palabra, inicio_s)]). Cachea en disco."""
    key = hashlib.sha1(f"{voice}|{model}|{text}".encode()).hexdigest()[:16]
    CACHE.mkdir(parents=True, exist_ok=True)
    meta_p, mp3_p = CACHE / f"{key}.json", CACHE / f"{key}.mp3"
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
    pcm = subprocess.run(["ffmpeg", "-v", "error", "-i", str(mp3_p), "-f", "s16le", "-ac", "1", "-ar", str(SR), "-"],
                         capture_output=True, check=True).stdout
    audio = np.frombuffer(pcm, np.int16).astype(np.float32) / 32768
    words, cur, start = [], "", None
    for ch, st in zip(al["characters"], al["character_start_times_seconds"]):
        if ch.isspace():
            if cur:
                words.append((cur, start))
            cur, start = "", None
        else:
            if start is None:
                start = st
            cur += ch
    if cur:
        words.append((cur, start))
    return audio, words


# ------------------------------------------------------------------- SFX sintéticos
def _t(sec):
    return np.arange(int(sec * SR)) / SR


def sfx_buzz():
    t = _t(0.9)
    tone = np.sign(np.sin(2 * np.pi * 165 * t)) * 0.18 + np.sin(2 * np.pi * 330 * t) * 0.1
    gate = ((t % 0.45) < 0.32).astype(np.float32)
    return (tone * gate * np.minimum(1, (0.9 - t) * 20)).astype(np.float32)


def sfx_sting():
    t = _t(1.6)
    rng = np.random.default_rng(1)
    hit = np.sin(2 * np.pi * (45 + 30 * np.exp(-t * 8)) * t) * np.exp(-t * 2.5) * 0.7
    noise = rng.standard_normal(len(t)) * np.exp(-t * 6) * 0.25
    screech = np.sin(2 * np.pi * (900 + 400 * t) * t) * np.exp(-t * 3) * 0.08
    return (hit + noise + screech).astype(np.float32)


def sfx_heartbeat(sec):
    t = _t(sec)
    out = np.zeros_like(t)
    for start in np.arange(0, sec, 0.85):
        for off, amp in ((0, 0.6), (0.22, 0.4)):
            tt = t - start - off
            m = tt >= 0
            out[m] += np.sin(2 * np.pi * 52 * tt[m]) * np.exp(-tt[m] * 18) * amp
    return out.astype(np.float32)


def ambience(n):
    t = np.arange(n) / SR
    rng = np.random.default_rng(0)
    brown = np.cumsum(rng.standard_normal(n))
    brown -= np.convolve(brown, np.ones(4410) / 4410, mode="same")
    brown /= np.abs(brown).max() + 1e-9
    drone = np.sin(2 * np.pi * 55 * t) * 0.05 + np.sin(2 * np.pi * 82.4 * t + 1) * 0.03
    hum = np.sin(2 * np.pi * 120 * t) * 0.008  # fluorescentes
    return (brown * 0.05 + drone * (0.6 + 0.4 * np.sin(2 * np.pi * 0.1 * t)) + hum).astype(np.float32)


# ------------------------------------------------------------------- timeline
def build_timeline(story):
    chars = story["characters"]
    beats, cursor, sfx_events = [], 0.35, []
    for b in story["beats"]:
        ch = chars[b["speaker"]]
        start = cursor if beats else 0.0
        audio, words = tts(b["text"], ch["voice"], story.get("model", "eleven_multilingual_v2"))
        sfx = b.get("sfx")
        if sfx:
            sfx_events.append((cursor, sfx))
            cursor += 0.9 if "sting" in sfx else 0.6
        dur = len(audio) / SR
        beats.append({**b, "start": start,
                      "voice_start": cursor, "voice_dur": dur, "audio": audio, "words": words})
        cursor += dur + 0.35
    for i, b in enumerate(beats):
        b["end"] = beats[i + 1]["start"] if i + 1 < len(beats) else cursor + 0.01
    choice_start = cursor
    total = cursor + 4.5
    return beats, sfx_events, choice_start, total


def mix_audio(beats, sfx_events, choice_start, total):
    n = int(total * SR)
    mix = ambience(n)

    def add(sig, at, gain=1.0):
        i = int(at * SR)
        j = min(n, i + len(sig))
        mix[i:j] += sig[: j - i] * gain

    for b in beats:
        add(b["audio"], b["voice_start"], 1.0)
    for at, kind in sfx_events:
        if "buzz" in kind:
            add(sfx_buzz(), at)
        if "sting" in kind:
            add(sfx_sting(), at + (0.2 if "buzz" in kind else 0))
    add(sfx_sting(), choice_start, 0.6)
    add(sfx_heartbeat(total - choice_start - 0.3), choice_start + 0.3, 0.9)
    mix /= max(1.0, np.abs(mix).max() / 0.95)
    return mix


# ------------------------------------------------------------------- efectos de imagen
def fisheye_maps(k=0.22):
    ys, xs = np.mgrid[0:H, 0:W].astype(np.float32)
    cx, cy = W / 2, H / 2
    nx, ny = (xs - cx) / cx, (ys - cy) / cy
    r2 = (nx ** 2 + ny ** 2) / 2
    f = (1 + k * r2) / (1 + k) * 0.97
    mx = np.clip(cx + nx * f * cx, 0, W - 1).astype(np.int32)
    my = np.clip(cy + ny * f * cy, 0, H - 1).astype(np.int32)
    return my, mx


def vignette():
    ys, xs = np.mgrid[0:H, 0:W].astype(np.float32)
    r = np.sqrt(((xs - W / 2) / (W / 2)) ** 2 + ((ys - H / 2) / (H / 2)) ** 2) / np.sqrt(2)
    return np.clip(1.05 - r ** 2.2 * 0.9, 0.15, 1)[..., None]


def eyelids(img, closed):
    """Párpados del protagonista: closed=0 abierto, 1 cerrado."""
    if closed <= 0.01:
        return img
    d = ImageDraw.Draw(img)
    h = closed * (H / 2 + 140)
    d.ellipse((-W * 0.4, -H * 0.9 - 140 + h, W * 1.4, -140 + h), fill="#050308")
    d.ellipse((-W * 0.4, H + 140 - h, W * 1.4, H * 1.9 + 140 - h), fill="#050308")
    if closed > 0.97:
        d.rectangle((0, 0, W, H), fill="#050308")
    return img


def eyelid_amount(t, cuts, blinks):
    """Parpadeo en cada cambio de plano + parpadeos naturales."""
    c = 0.0
    for ct in cuts:
        dt = t - ct
        if -0.14 <= dt < 0:
            c = max(c, 1 + dt / 0.14)
        elif 0 <= dt < 0.2:
            c = max(c, 1 - dt / 0.2)
    for bt in blinks:
        dt = abs(t - bt)
        if dt < 0.09:
            c = max(c, 1 - dt / 0.09)
    return c


GRADES = {"normal": np.array([0.86, 0.86, 1.0]), "dark": np.array([0.42, 0.42, 0.62])}


# ------------------------------------------------------------------- subtítulos
def caption_chunks(words, max_words=3, max_chars=16):
    chunks, cur = [], []
    for w, st in words:
        if cur and (len(cur) >= max_words or len(" ".join(x for x, _ in cur + [(w, st)])) > max_chars):
            chunks.append(cur)
            cur = []
        cur.append((w, st))
        if re.search(r"[.?!…]$", w):
            chunks.append(cur)
            cur = []
    if cur:
        chunks.append(cur)
    return [(" ".join(w for w, _ in c), c[0][1]) for c in chunks]


_font_cache = {}


def font(size):
    if size not in _font_cache:
        _font_cache[size] = ImageFont.truetype(FONT, size)
    return _font_cache[size]


def draw_caption(img, text, color, y=int(H * 0.66), size=78, pop=1.0):
    d = ImageDraw.Draw(img)
    f = font(int(size * pop))
    d.text((W / 2, y), text, font=f, fill=color, anchor="mm", stroke_width=9, stroke_fill="#0d0b14")


def draw_choice(img, choice, t):
    d = ImageDraw.Draw(img)
    d.rectangle((0, 0, W, H), fill=None)
    a = min(1.0, t / 0.4)
    q = font(int(96 * (0.8 + 0.2 * a)))
    d.text((W / 2, H * 0.30), choice["question"], font=q, fill="#ffffff", anchor="mm", stroke_width=10, stroke_fill="#0d0b14")
    for i, (lab, col, key) in enumerate((("A", "#7fe3ff", "a"), ("B", "#ff8cc6", "b"))):
        if t < 0.35 + i * 0.25:
            continue
        y0 = H * (0.42 + i * 0.13)
        d.rounded_rectangle((90, y0, W - 90, y0 + 190), 40, fill="#0d0b14", outline=col, width=10)
        d.text((180, y0 + 95), lab, font=font(110), fill=col, anchor="mm")
        d.text((W / 2 + 60, y0 + 95), choice[key], font=font(70), fill="#ffffff", anchor="mm")
    if t > 1.0:
        d.text((W / 2, H * 0.74), choice["cta"], font=font(48), fill="#d9d4ff", anchor="mm", stroke_width=6, stroke_fill="#0d0b14")


# ------------------------------------------------------------------- render
def main(path):
    story = json.loads(Path(path).read_text())
    chars = story["characters"]
    beats, sfx_events, choice_start, total = build_timeline(story)
    mix = mix_audio(beats, sfx_events, choice_start, total)

    out_dir = ROOT / "output"
    out_dir.mkdir(exist_ok=True)
    slug = re.sub(r"[^a-z0-9]+", "-", story["series"].lower().replace("ó", "o").replace("í", "i")).strip("-")
    wav_p = out_dir / f".{slug}.wav"
    with wave.open(str(wav_p), "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes((np.clip(mix, -1, 1) * 32767).astype(np.int16).tobytes())
    mp4_p = out_dir / f"{slug}-parte{story['part']}.mp4"

    my, mx = fisheye_maps()
    vig = vignette()
    edge = np.clip((1.0 - vig) * 1.6, 0, 1)  # máscara de visión periférica
    cuts = [b["start"] for i, b in enumerate(beats) if i and b["shot"] != beats[i - 1]["shot"]]
    cuts.append(choice_start)
    eye_blinks = [x for x in np.arange(2.7, total, 3.9) if all(abs(x - c) > 0.6 for c in cuts)]
    choice_beat = {"shot": "classroom", "speaker": "leo", "mood": "dark", "phone_up": False}
    rng = random.Random(5)
    blink_times = {k: [rng.uniform(0, total) for _ in range(int(total / 2.5))] for k in chars}

    def blinks(k, t):
        return any(0 <= t - bt < 0.12 for bt in blink_times.get(k, []))

    for b in beats:  # envolvente de la voz -> apertura de boca
        a = b["audio"]
        hop = SR // FPS
        rms = np.array([np.sqrt(np.mean(a[i:i + hop] ** 2)) if i < len(a) else 0 for i in range(0, len(a) + hop, hop)])
        b["env"] = np.clip(rms / (rms.max() + 1e-9) * 1.6, 0, 1)
        b["chunks"] = caption_chunks(b["words"])

    ff = subprocess.Popen(["ffmpeg", "-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}",
                           "-r", str(FPS), "-i", "-", "-i", str(wav_p), "-c:v", "libx264", "-preset", "medium",
                           "-crf", "21", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "160k", "-shortest",
                           "-movflags", "+faststart", str(mp4_p)], stdin=subprocess.PIPE)
    nframes = int(total * FPS)
    last = beats[-1]
    for fi in range(nframes):
        t = fi / FPS
        in_choice = t >= choice_start
        b = last if in_choice else next(x for x in beats if x["start"] <= t < x["end"])
        lt = t - b["voice_start"]
        mouth = 0.0
        if 0 <= lt < b["voice_dur"]:
            mouth = float(b["env"][min(len(b["env"]) - 1, int(lt * FPS))])
        if in_choice:
            ct = t - choice_start
            b = {**last, **choice_beat, "ceiling_eyes": float(np.clip((ct - 1.2) / 2.0, 0, 0.85)),
                 "start": choice_start, "end": total}
            mouth = 0.0
        scene = scenes.render_shot(b["shot"], b, chars, b["speaker"], mouth, t, blinks)

        # cámara: deriva lenta + zoom, encuadre hacia quien habla, temblor
        bt = (t - b["start"]) / max(0.1, b["end"] - b["start"])
        zoom = 1.0 + 0.05 * bt + (0.12 * bt if b.get("push_in") else 0) + (0.08 * min(1, (t - choice_start) / 4) if in_choice else 0)
        cxo = 0.0
        if b["shot"] == "classroom":
            cxo = {"left": -0.06, "right": 0.06}.get(chars[b["speaker"]].get("pos"), 0)
        shake = 0.0
        if b.get("shake") and t - b["start"] < 1.4:
            shake = 26 * np.exp(-(t - b["start"]) * 2.2)
        cw, chh = scenes.SW / (1.2 * zoom) * 1.0, scenes.SH / (1.2 * zoom)
        cx = scenes.SW / 2 + cxo * scenes.SW + rng.uniform(-shake, shake) + 8 * np.sin(t * 0.7)
        scared = b.get("mood", "normal") != "normal" or in_choice
        breath = (16 * np.sin(2 * np.pi * 0.55 * t)) if scared else (9 * np.sin(2 * np.pi * 0.28 * t))
        cy = scenes.SH / 2 + rng.uniform(-shake, shake) + breath
        # giro de cabeza al cambiar de plano
        since = t - b["start"]
        if b["start"] in cuts and since < 0.45:
            cx += (-1 if cxo <= 0 else 1) * 140 * np.exp(-since * 9)
        if in_choice:  # la mirada sube lentamente hacia el techo
            cy -= min(1.0, (t - choice_start) / 3.0) * scenes.SH * 0.075
        cx = min(max(cx, cw / 2), scenes.SW - cw / 2)
        cy = min(max(cy, chh / 2), scenes.SH - chh / 2)
        box = (cx - cw / 2, cy - chh / 2, cx + cw / 2, cy + chh / 2)
        frame = scene.resize((W, H), Image.BILINEAR, box=box)

        arr = np.asarray(frame, dtype=np.float32)[my, mx]
        blurred = np.asarray(Image.fromarray(arr.astype(np.uint8)).resize((W // 8, H // 8), Image.BILINEAR)
                             .resize((W, H), Image.BILINEAR), dtype=np.float32)
        arr = arr * (1 - edge) + blurred * edge
        mood = "dark" if in_choice else b.get("mood", "normal")
        if mood == "flicker":
            ft = t - b["start"]
            on = (ft > 1.2) or (int(ft * 14) % 3 != 0 and rng.random() > 0.25)
            mood = "normal" if on else "dark"
            if not on:
                arr *= 0.55
        arr *= GRADES[mood] * vig
        if in_choice:
            arr *= max(0.6, 1 - (t - choice_start) * 1.0)
        frame = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8))
        eyelids(frame, eyelid_amount(t, cuts, eye_blinks))

        if in_choice:
            draw_choice(frame, story["choice"], t - choice_start)
        else:
            vis = [c for c in b["chunks"] if b["voice_start"] + c[1] - 0.05 <= t]
            if vis and lt < b["voice_dur"] + 0.3:
                text, st = vis[-1]
                pop = 1.0 + 0.12 * max(0, 1 - (t - b["voice_start"] - st) / 0.12)
                draw_caption(frame, text, chars[b["speaker"]]["caption"], pop=pop)
        ImageDraw.Draw(frame).text((W / 2, 150), f"PARTE {story['part']}", font=font(44), fill="#ffffff",
                                   anchor="mm", stroke_width=6, stroke_fill="#0d0b14")
        ff.stdin.write(frame.tobytes())
        if fi % 150 == 0:
            print(f"  fotograma {fi}/{nframes}", flush=True)
    ff.stdin.close()
    ff.wait()
    wav_p.unlink(missing_ok=True)
    meta = out_dir / f"{slug}-parte{story['part']}.txt"
    meta.write_text(f"{story['title']}\n\n{' '.join(story['hashtags'])}\n")
    print(f"OK -> {mp4_p}  ({total:.1f}s)")


if __name__ == "__main__":
    main(sys.argv[1])
