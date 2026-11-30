"""Genera los vídeos finales.

Uso: python make.py [semilla ladrillo mochila]
Salida: output/<historia>.mp4 (1080x1920, 30 fps, >60 s)
"""
import importlib
import os
import sys
from multiprocessing import Pool

from engine import audio
from engine.anim import render

STORIES = ["semilla", "ladrillo", "mochila"]
CLIMAX = {"semilla": (39, 62), "ladrillo": (34, 62), "mochila": (40, 62)}
os.makedirs("output/audio", exist_ok=True)


SPEED = 0.78      # la historia se reproduce más rápida (63 s -> ~49 s)
MIN_LEN = 60.5    # mínimo 1 minuto, sin alargarlo más de la cuenta


def build(name):
    m = importlib.import_module(f"stories.{name}")
    narr = audio.tts(m.MORAL_TEXT, f"output/audio/{name}_moraleja.mp3")
    nlen = len(audio.load_audio(narr)) / audio.SR
    moral_real = m.MORAL_T * SPEED           # cuándo aparece la moraleja en el vídeo final
    narr_start = moral_real + 1.0
    duration = max(MIN_LEN, narr_start + nlen + 2.2)
    # DURATION en tiempo de la historia (para el fundido final)
    m.DURATION = m.MORAL_T + (duration - moral_real)

    def draw(ctx, t):
        st = t / SPEED if t < moral_real else m.MORAL_T + (t - moral_real)
        m.draw(ctx, st)

    extra = None
    if name == "semilla":
        extra = audio.rain_noise(duration, 23.0 * SPEED, 27.0 * SPEED)
    c0, c1 = CLIMAX[name]
    mixed = audio.mix(duration, m.MOOD, narr, narr_start, (c0 * SPEED, c1 * SPEED), moral_real,
                      extra, seed=STORIES.index(name))
    wav = f"output/audio/{name}.wav"
    audio.write_wav(wav, mixed)
    out = f"output/{name}.mp4"
    render(draw, duration, out, audio_path=wav)
    return f"{out} ({duration:.1f} s)"


if __name__ == "__main__":
    names = sys.argv[1:] or STORIES
    # TTS primero (secuencial) para no lanzar peticiones en paralelo
    for n in names:
        mod = importlib.import_module(f"stories.{n}")
        audio.tts(mod.MORAL_TEXT, f"output/audio/{n}_moraleja.mp3")
    with Pool(min(3, len(names))) as p:
        for r in p.imap_unordered(build, names):
            print("OK", r, flush=True)
