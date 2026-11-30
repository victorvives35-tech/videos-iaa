"""Genera los vídeos finales.

Uso: python make.py [semilla ladrillo mochila]
Salida: output/<historia>.mp4 (1080x1920, 30 fps, >60 s)
"""
import importlib
import os
import subprocess
import sys
from multiprocessing import Pool

from engine import audio
from engine.anim import render

STORIES = ["semilla", "ladrillo", "mochila"]
# secciones musicales en tiempo de la historia (se escalan al tiempo real)
SECTIONS = {
    "semilla": [(0, "intro"), (8.4, "struggle"), (33.9, "turn"), (39.5, "climax"), (63.0, "end")],
    "ladrillo": [(0, "intro"), (6.0, "struggle"), (19.0, "turn"), (46.5, "climax"), (63.0, "end")],
    "mochila": [(0, "intro"), (6.4, "struggle"), (25.3, "turn"), (40.2, "climax"), (63.0, "end")],
}
TARGET = 61.0     # todos duran 1 minuto (un pelín más para que cuente como >= 1:00)
os.makedirs("output/audio", exist_ok=True)




def build(name):
    m = importlib.import_module(f"stories.{name}")
    narr = audio.tts(m.MORAL_TEXT, f"output/audio/{name}_moraleja.mp3")
    nlen = len(audio.load_audio(narr)) / audio.SR
    # velocidad de la historia para que el total sea exactamente TARGET
    duration = TARGET
    moral_real = duration - nlen - 1.0 - 2.4   # cuándo aparece el aprendizaje
    SPEED = moral_real / m.MORAL_T
    narr_start = moral_real + 1.0
    # DURATION en tiempo de la historia (para el fundido final)
    m.DURATION = m.MORAL_T + (duration - moral_real)

    def draw(ctx, t):
        st = t / SPEED if t < moral_real else m.MORAL_T + (t - moral_real)
        m.draw(ctx, st)

    extra = None
    if name == "semilla":
        extra = audio.rain_noise(duration, 23.0 * SPEED, 27.0 * SPEED)
    sections = [(a * SPEED if a < m.MORAL_T else moral_real, n) for a, n in SECTIONS[name]]
    mixed = audio.mix(duration, sections, narr, narr_start, extra, seed=STORIES.index(name))
    wav = f"output/audio/{name}.wav"
    audio.write_wav(wav + ".raw.wav", mixed)
    # volumen estándar de redes (-14 LUFS)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", wav + ".raw.wav", "-af",
                    "loudnorm=I=-14:TP=-1.0:LRA=11", "-ar", "44100", wav], check=True)
    os.remove(wav + ".raw.wav")
    out = f"output/{name}.mp4"
    render(draw, duration, out, audio_path=wav)
    return f"{out} ({duration:.1f} s, velocidad historia x{1/SPEED:.2f})"


if __name__ == "__main__":
    names = sys.argv[1:] or STORIES
    # TTS primero (secuencial) para no lanzar peticiones en paralelo
    for n in names:
        mod = importlib.import_module(f"stories.{n}")
        audio.tts(mod.MORAL_TEXT, f"output/audio/{n}_moraleja.mp3")
    with Pool(min(3, len(names))) as p:
        for r in p.imap_unordered(build, names):
            print("OK", r, flush=True)
