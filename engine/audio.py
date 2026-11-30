"""Música sintetizada (piano + pad + reverb), lluvia y narración ElevenLabs."""
import json
import os
import subprocess
import urllib.request
import wave

import numpy as np

SR = 44100

# ---------------------------------------------------------------- banda sonora
# Música por secciones que siguen la historia:
#   intro    -> piano suelto, muy suave (menor)
#   struggle -> cuerdas graves oscuras + piano lento
#   turn     -> el giro: arpegio que asciende, cuerdas creciendo
#   climax   -> mayor, melodía, cuerdas plenas y golpes graves
#   end      -> acorde que resuelve, notas sueltas, fundido
NOTE = {"C": 48, "D": 50, "E": 52, "F": 53, "G": 55, "A": 57, "B": 59}
CHORDS = {
    "Am": ("A", (0, 3, 7)), "Dm": ("D", (0, 3, 7)), "Em": ("E", (0, 3, 7)),
    "E": ("E", (0, 4, 7)), "F": ("F", (0, 4, 7)), "C": ("C", (0, 4, 7)),
    "G": ("G", (0, 4, 7)), "Fmaj7": ("F", (0, 4, 7, 11)), "Csus": ("C", (0, 5, 7)),
}
SECTION_PROG = {
    "intro": ["Am", "F", "Am", "F"],
    "struggle": ["Am", "Dm", "F", "E"],
    "turn": ["F", "G", "Am", "C"],
    "climax": ["C", "G", "Am", "F"],
    "end": ["Fmaj7", "C", "Fmaj7", "C"],
}


def mtof(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def chord_notes(name, octave=0):
    root, iv = CHORDS[name]
    r = NOTE[root] + 12 * octave
    return [r + i for i in iv]


def piano(freq, dur=4.0, vel=1.0):
    """Piano 'felt': ataque suave, pocos armónicos, cola larga."""
    t = np.arange(int(dur * SR)) / SR
    out = np.zeros_like(t)
    bright = min(1.0, 0.5 + vel * 0.6)
    for k, a in enumerate((1.0, 0.38 * bright, 0.14 * bright, 0.05 * bright), start=1):
        out += a * np.sin(2 * np.pi * freq * k * t * (1 + 0.0003 * k)) * np.exp(-t * (0.7 + 0.8 * k))
    att = np.minimum(1, t / 0.012)
    rel = np.clip((dur - t) / 0.3, 0, 1)
    return out * att * rel * vel * 0.28


def strings(freq, dur, vel=1.0, attack=1.6):
    """Cuerdas: sierra limitada en banda, desafinada, con vibrato lento."""
    t = np.arange(int(dur * SR)) / SR
    out = np.zeros_like(t)
    vib = 1 + 0.003 * np.sin(2 * np.pi * 5.2 * t) * np.minimum(1, t / 1.5)
    for det in (-6, 0, 6):
        f = freq * 2 ** (det / 1200)
        ph = 2 * np.pi * f * np.cumsum(vib) / SR
        for k in range(1, 7):
            out += np.sin(k * ph + det) / k * (0.85 ** k)
    env = np.minimum(1, t / attack) * np.clip((dur - t) / 1.4, 0, 1)
    return out * env * vel * 0.016


def boom(dur=2.5, vel=1.0):
    t = np.arange(int(dur * SR)) / SR
    f = 42 + 40 * np.exp(-t * 18)
    ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) * np.exp(-t * 2.2) * vel * 0.55


def add(buf, sig, start):
    i = int(start * SR)
    if i >= len(buf) or i < 0:
        return
    n = min(len(sig), len(buf) - i)
    buf[i:i + n] += sig[:n]


def reverb(x, seconds=3.5, wet=0.4, seed=1):
    rng = np.random.default_rng(seed)
    n = int(seconds * SR)
    ir = rng.standard_normal(n) * np.exp(-np.arange(n) / SR * 2.4)
    ir[: int(0.03 * SR)] *= np.linspace(0, 1, int(0.03 * SR))
    ir /= np.sqrt(np.sum(ir ** 2))
    L = len(x) + n
    nfft = 1 << (L - 1).bit_length()
    y = np.fft.irfft(np.fft.rfft(x, nfft) * np.fft.rfft(ir, nfft), nfft)[: len(x)]
    return x * (1 - wet) + y * wet * 1.8


def music(duration, sections, bpm=60, seed=0):
    """sections: lista [(t_inicio, nombre)] en segundos reales del vídeo."""
    rng = np.random.default_rng(seed)
    buf = np.zeros(int((duration + 4) * SR))
    beat = 60 / bpm
    bar = beat * 4
    bounds = sections + [(duration, None)]
    for (s0, name), (s1, _) in zip(bounds, bounds[1:]):
        prog = SECTION_PROG[name]
        nb = max(1, int(round((s1 - s0) / bar)))
        blen = (s1 - s0) / nb  # compases estirados para encajar con la escena
        for b in range(nb):
            t0 = s0 + b * blen
            ch = prog[b % len(prog)]
            tones = chord_notes(ch)
            root = tones[0]
            prog_u = b / max(1, nb - 1)
            if name == "intro":
                add(buf, strings(mtof(root - 12), blen + 1.5, 0.5, 2.5), t0)
                for i, m in enumerate([tones[-1] + 12, tones[1] + 12]):
                    add(buf, piano(mtof(m), 5, 0.35 + 0.05 * rng.random()), t0 + i * blen / 2 + 0.1)
            elif name == "struggle":
                for m in tones[:3]:
                    add(buf, strings(mtof(m - 12), blen + 1.5, 0.75), t0)
                add(buf, strings(mtof(root - 24), blen + 1.5, 0.9), t0)
                add(buf, piano(mtof(root - 12), 5, 0.55), t0)
                pat = [tones[0] + 12, tones[1] + 12, tones[2] + 12, tones[1] + 12]
                for i, m in enumerate(pat):
                    add(buf, piano(mtof(m), 3.5, 0.32 + 0.06 * rng.random()), t0 + i * blen / 4)
            elif name == "turn":
                for m in tones[:3]:
                    add(buf, strings(mtof(m), blen + 1.5, 0.6 + 0.6 * prog_u), t0)
                add(buf, piano(mtof(root - 12), 5, 0.6), t0)
                pat = [tones[0] + 12, tones[1] + 12, tones[2] + 12, tones[0] + 24,
                       tones[2] + 12, tones[1] + 12, tones[2] + 12, tones[0] + 24]
                for i, m in enumerate(pat):
                    add(buf, piano(mtof(m), 3.0, 0.3 + 0.15 * prog_u + 0.05 * rng.random()), t0 + i * blen / 8)
            elif name == "climax":
                for m in tones[:3]:
                    add(buf, strings(mtof(m), blen + 1.5, 1.3), t0)
                    add(buf, strings(mtof(m + 12), blen + 1.5, 0.7), t0)
                add(buf, strings(mtof(root - 24), blen + 1.5, 1.0), t0)
                add(buf, piano(mtof(root - 12), 5, 0.75), t0)
                add(buf, boom(vel=0.9), t0)
                pat = [tones[0] + 12, tones[1] + 12, tones[2] + 12, tones[1] + 24,
                       tones[2] + 12, tones[1] + 12, tones[2] + 12, tones[0] + 24]
                for i, m in enumerate(pat):
                    add(buf, piano(mtof(m), 3.0, 0.42 + 0.05 * rng.random()), t0 + i * blen / 8)
                mel = [(tones[1] + 24, 0.0), (tones[2] + 24, 0.5), (tones[0] + 36, 0.75)]
                for m, off in mel:
                    add(buf, piano(mtof(m), 4.0, 0.6), t0 + off * blen)
            elif name == "end":
                for m in tones:
                    add(buf, strings(mtof(m), blen + 2.5, 0.8, 1.0), t0)
                add(buf, strings(mtof(root - 24), blen + 2.5, 0.8, 1.0), t0)
                add(buf, piano(mtof(root - 12), 6, 0.6), t0)
                for i, m in enumerate(tones[:3]):
                    add(buf, piano(mtof(m + 12), 6, 0.4), t0 + i * 0.06)
                add(buf, piano(mtof(tones[1] + 24), 5, 0.35), t0 + blen * 0.5)
    buf = reverb(buf, seed=seed + 1)
    buf = buf[: int(duration * SR)]
    fi = int(1.0 * SR)
    buf[:fi] *= np.linspace(0, 1, fi)
    fo = int(2.5 * SR)
    buf[-fo:] *= np.linspace(1, 0, fo)
    return buf


def rain_noise(duration, start, end, level=0.08, seed=3):
    rng = np.random.default_rng(seed)
    n = int(duration * SR)
    x = rng.standard_normal(n)
    # paso alto simple + suavizado
    x = np.diff(x, prepend=0) * 0.5 + x * 0.1
    env = np.zeros(n)
    t = np.arange(n) / SR
    env = np.clip(np.minimum((t - start) / 1.0, (end - t) / 1.0), 0, 1)
    return x * env * level


def load_audio(path):
    """Decodifica cualquier audio a mono float32 44.1k con ffmpeg."""
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-f", "f32le", "-ac", "1",
                          "-ar", str(SR), "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32).astype(np.float64)


def tts(text, out_path, voice_id="nPczCjzI2devNBz1zQrb", model="eleven_multilingual_v2"):
    """ElevenLabs TTS -> mp3. La clave la inyecta el proxy (cabecera xi-api-key)."""
    if os.path.exists(out_path):
        return out_path
    body = json.dumps({
        "text": text,
        "model_id": model,
        "language_code": "es",
        "voice_settings": {"stability": 0.55, "similarity_boost": 0.8, "style": 0.25,
                           "use_speaker_boost": True, "speed": 0.92},
    }).encode()
    req = urllib.request.Request(
        f"https://api.elevenlabs.io/v1/text-to-speech/{voice_id}?output_format=mp3_44100_128",
        data=body, headers={"Content-Type": "application/json",
                            "xi-api-key": os.environ.get("ELEVENLABS_API_KEY", "proxy-injected")})
    with urllib.request.urlopen(req) as r, open(out_path, "wb") as f:
        f.write(r.read())
    return out_path


def write_wav(path, x):
    x = np.clip(x, -1, 1)
    pcm = (x * 32767).astype(np.int16)
    stereo = np.repeat(pcm[:, None], 2, axis=1)
    with wave.open(path, "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(stereo.tobytes())


def mix(duration, sections, narration_path=None, narr_start=0.0, extra=None, seed=0):
    m = music(duration, sections, seed=seed)
    m /= (np.max(np.abs(m)) + 1e-9)
    m *= 0.5
    out = m.copy()
    if extra is not None:
        out[: len(extra)] += extra[: len(out)]
    if narration_path:
        v = load_audio(narration_path)
        v /= (np.max(np.abs(v)) + 1e-9)
        v *= 0.92
        i = int(narr_start * SR)
        # ducking de la música mientras habla
        duck = np.ones(len(out))
        a, b = i, min(len(out), i + len(v))
        ramp = int(0.4 * SR)
        duck[max(0, a - ramp):a] = np.linspace(1, 0.55, a - max(0, a - ramp))
        duck[a:b] = 0.55
        duck[b:b + ramp] = np.linspace(0.55, 1, len(duck[b:b + ramp]))
        out = out * duck
        out[a:b] += v[: b - a]
    peak = np.max(np.abs(out))
    return out / peak * 0.89 if peak > 0 else out
