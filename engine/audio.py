"""Música sintetizada (piano + pad + reverb), lluvia y narración ElevenLabs."""
import json
import os
import subprocess
import urllib.request
import wave

import numpy as np

SR = 44100

PROGRESSIONS = {
    # acordes como (raíz MIDI, tipo)
    "hopeful": [(60, "maj"), (55, "maj"), (57, "min"), (53, "maj")],      # C G Am F
    "determined": [(57, "min"), (53, "maj"), (60, "maj"), (55, "maj")],   # Am F C G
    "emotional": [(53, "maj"), (55, "maj"), (52, "min"), (57, "min")],    # F G Em Am
}
QUAL = {"maj": (0, 4, 7), "min": (0, 3, 7)}


def mtof(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def piano(freq, dur=3.0, vel=1.0):
    t = np.arange(int(dur * SR)) / SR
    out = np.zeros_like(t)
    for k, a in enumerate((1.0, 0.45, 0.22, 0.10, 0.05), start=1):
        out += a * np.sin(2 * np.pi * freq * k * t * (1 + 0.0004 * k)) * np.exp(-t * (1.2 + 0.9 * k))
    att = np.minimum(1, t / 0.004)
    return out * att * vel * 0.3


def pad_note(freq, dur, vel=1.0):
    t = np.arange(int(dur * SR)) / SR
    out = np.zeros_like(t)
    for det in (-0.25, 0.0, 0.25):
        f = freq * 2 ** (det / 1200 * 4)
        out += np.sin(2 * np.pi * f * t) + 0.25 * np.sin(2 * np.pi * 2 * f * t)
    env = np.minimum(1, t / 1.2) * np.minimum(1, (dur - t) / 1.2)
    return out * np.clip(env, 0, 1) * vel * 0.05


def add(buf, sig, start):
    i = int(start * SR)
    if i >= len(buf):
        return
    n = min(len(sig), len(buf) - i)
    buf[i:i + n] += sig[:n]


def reverb(x, seconds=2.8, wet=0.32, seed=1):
    rng = np.random.default_rng(seed)
    n = int(seconds * SR)
    ir = rng.standard_normal(n) * np.exp(-np.arange(n) / SR * 3.2)
    ir[: int(0.02 * SR)] *= np.linspace(0, 1, int(0.02 * SR))
    ir /= np.sqrt(np.sum(ir ** 2))
    L = len(x) + n
    nfft = 1 << (L - 1).bit_length()
    y = np.fft.irfft(np.fft.rfft(x, nfft) * np.fft.rfft(ir, nfft), nfft)[: len(x)]
    return x * (1 - wet) + y * wet * 1.6


def music(duration, mood, climax=(40, 62), moral_t=63.0, bpm=72, seed=0):
    rng = np.random.default_rng(seed)
    buf = np.zeros(int((duration + 3) * SR))
    beat = 60 / bpm
    bar = beat * 4
    prog = PROGRESSIONS[mood]
    nbars = int(duration / bar) + 1
    for b in range(nbars):
        t0 = b * bar
        root, q = prog[b % len(prog)]
        tones = [root + i for i in QUAL[q]]
        intro = t0 < 8
        moral = t0 >= moral_t - 0.5
        hi = climax[0] <= t0 < climax[1]
        # pad
        for m in tones:
            add(buf, pad_note(mtof(m - 12), bar + 1.2, 1.0 if not hi else 1.4), t0)
        # bajo
        add(buf, piano(mtof(root - 24), 4.0, 0.9), t0)
        if intro or moral:
            # acordes sueltos
            for i, m in enumerate(tones):
                add(buf, piano(mtof(m), 4.0, 0.45), t0 + i * 0.03)
            if moral:
                add(buf, piano(mtof(tones[2] + 12), 3.0, 0.35), t0 + beat * 2)
            continue
        # arpegio en corcheas
        pattern = [tones[0], tones[1], tones[2], tones[1] + 12, tones[2] + 12, tones[1] + 12, tones[2], tones[1]]
        for i, m in enumerate(pattern):
            v = 0.42 + 0.08 * rng.random()
            if hi:
                v *= 1.25
            add(buf, piano(mtof(m), 2.2, v), t0 + i * beat / 2)
        # melodía en el clímax
        if hi:
            mel = [tones[2] + 12, tones[1] + 12, tones[0] + 24, tones[2] + 12]
            for i, m in enumerate(mel):
                add(buf, piano(mtof(m), 3.0, 0.55), t0 + i * beat)
    buf = reverb(buf, seed=seed + 1)
    buf = buf[: int(duration * SR)]
    # fade in / out
    fi = int(1.5 * SR)
    buf[:fi] *= np.linspace(0, 1, fi)
    fo = int(3.0 * SR)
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


def mix(duration, mood, narration_path=None, narr_start=0.0, climax=(40, 62), moral_t=63.0,
        extra=None, seed=0):
    m = music(duration, mood, climax, moral_t, seed=seed)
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
        duck[max(0, a - ramp):a] = np.linspace(1, 0.45, a - max(0, a - ramp))
        duck[a:b] = 0.45
        duck[b:b + ramp] = np.linspace(0.45, 1, len(duck[b:b + ramp]))
        out = out * duck
        out[a:b] += v[: b - a]
    peak = np.max(np.abs(out))
    return out / peak * 0.89 if peak > 0 else out
