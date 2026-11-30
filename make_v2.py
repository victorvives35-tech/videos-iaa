"""Lote 2: historias con cámara, luz, SFX de ElevenLabs y banda sonora.

Uso: python make_v2.py [sombra pozo velas]
Salida: output/v2/<historia>.mp4
"""
import importlib
import os
import subprocess
import sys
from multiprocessing import Pool

from engine import audio, fx
from engine.anim import render

STORIES = ["sombra", "pozo", "velas"]
OUT = "output/v2"
os.makedirs(OUT, exist_ok=True)
os.makedirs("output/audio", exist_ok=True)


def sfx_paths(m):
    return {k: fx.sfx(k if k in ("whoosh",) else f"{m.__name__.split('.')[-1]}_{k}", p, d)
            for k, (p, d) in m.SFX.items()}


def build(name):
    m = importlib.import_module(f"stories2.{name}")
    paths = sfx_paths(m)
    events = [(t, paths[k], g) for t, k, g in m.SFX_EVENTS]
    sfx = fx.sfx_track(m.DURATION, events, audio.load_audio)
    mixed = audio.mix(m.DURATION, m.SECTIONS, None, 0.0, sfx * 0.9, seed=STORIES.index(name) + 10)
    wav = f"output/audio/v2_{name}.wav"
    audio.write_wav(wav + ".raw.wav", mixed)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", wav + ".raw.wav", "-af",
                    "loudnorm=I=-14:TP=-1.0:LRA=11", "-ar", "44100", wav], check=True)
    os.remove(wav + ".raw.wav")
    out = f"{OUT}/{name}.mp4"
    render(m.draw, m.DURATION, out + ".tmp.mp4", audio_path=wav)
    # recomprimir: el grano dispara el peso (50 MB -> ~15 MB)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", out + ".tmp.mp4", "-c:v", "libx264",
                    "-preset", "slow", "-crf", "25", "-tune", "grain", "-pix_fmt", "yuv420p",
                    "-c:a", "copy", "-movflags", "+faststart", out], check=True)
    os.remove(out + ".tmp.mp4")
    return f"{out} ({m.DURATION:.1f} s)"


if __name__ == "__main__":
    names = sys.argv[1:] or STORIES
    for n in names:  # SFX primero, en serie
        sfx_paths(importlib.import_module(f"stories2.{n}"))
    with Pool(min(3, len(names))) as p:
        for r in p.imap_unordered(build, names):
            print("OK", r, flush=True)
