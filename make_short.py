"""Versiones cortas (~20 s) y adictivas: solo los momentos clave de cada historia,
sin texto final: la imagen cuenta el aprendizaje.

Uso: python make_short.py [semilla ladrillo mochila]
Salida: output/cortos/<historia>.mp4
"""
import importlib
import os
import subprocess
import sys
from multiprocessing import Pool

from engine import audio
from engine.anim import render, seg

# Montaje: (inicio, fin, velocidad) en tiempo de la historia.
# Empieza ya en plena acción (gancho) y salta de momento clave en momento clave.
EDL = {
    "semilla": [
        (3.0, 6.4, 1.4),     # plantan las dos semillas
        (9.0, 12.2, 1.3),    # uno riega / el otro la desentierra "?"
        (20.4, 24.4, 1.3),   # la tira y se ríe "HA HA"
        (28.4, 32.5, 1.8),   # noche: nada arriba, raíces abajo
        (34.6, 37.0, 1.2),   # ¡brota!
        (39.5, 45.5, 2.2),   # crece el árbol (time-lapse)
        (51.0, 62.8, 1.7),   # verano: le ofrece fruta y se sientan a la sombra
    ],
    "ladrillo": [
        (6.2, 12.0, 1.8),    # intenta saltar el muro y cae
        (16.2, 19.0, 2.2),   # se rinde con el móvil
        (21.0, 24.8, 1.6),   # el otro pone el primer ladrillo
        (28.4, 31.4, 1.3),   # "JA JA"
        (34.0, 45.6, 3.5),   # ladrillo a ladrillo (time-lapse)
        (47.6, 53.6, 1.8),   # sube la escalera
        (54.2, 62.6, 2.0),   # le tiende la mano y celebran los dos arriba
    ],
    "mochila": [
        (6.4, 11.8, 1.8),    # caen las piedras: miedo, excusas, qué dirán...
        (15.0, 20.0, 1.8),   # no puede con el peso, resbala
        (25.6, 33.4, 2.0),   # las va soltando
        (34.0, 36.4, 1.1),   # el otro: "¡NO! ES MÍO"
        (40.4, 50.0, 2.6),   # sube ligero hasta la cima al amanecer
        (58.4, 62.8, 1.3),   # el otro suelta su primera piedra y mira arriba
    ],
}
# secciones musicales (tiempo de historia)
SECTIONS = {
    "semilla": [(0, "struggle"), (33.9, "turn"), (39.5, "climax")],
    "ladrillo": [(0, "struggle"), (21.0, "turn"), (46.5, "climax")],
    "mochila": [(0, "struggle"), (25.3, "turn"), (40.2, "climax")],
}
OUT = "output/cortos"
os.makedirs(OUT, exist_ok=True)
os.makedirs("output/audio", exist_ok=True)


def timeline(edl):
    """Lista de (t_real_inicio, t_real_fin, t_hist_inicio, velocidad)."""
    out, r = [], 0.0
    for a, b, sp in edl:
        d = (b - a) / sp
        out.append((r, r + d, a, sp))
        r += d
    return out, r


def story_to_real(tl, st):
    for r0, r1, a, sp in tl:
        if st <= a + (r1 - r0) * sp:
            return r0 + max(0.0, st - a) / sp
    return tl[-1][1]


def build(name):
    m = importlib.import_module(f"stories.{name}")
    m.DURATION = 999  # sin fundido propio de la historia
    tl, story_len = timeline(EDL[name])
    duration = story_len

    def draw(ctx, t):
        for r0, r1, a, sp in tl:
            if t < r1 or r1 == tl[-1][1]:
                m.draw(ctx, a + (t - r0) * sp)
                break
        # micro destello en cada corte (ritmo)
        for r0, _, _, _ in tl[1:]:
            if 0 <= t - r0 < 0.12:
                ctx.set_source_rgba(1, 1, 1, 0.10 * (1 - (t - r0) / 0.12))
                ctx.paint()
        # fundido a negro final
        if t > duration - 0.9:
            ctx.set_source_rgba(0, 0, 0, seg(t, duration - 0.9, duration))
            ctx.paint()

    sections = []
    for st, sec in SECTIONS[name]:
        rt = story_to_real(tl, st)
        if sections and rt - sections[-1][0] < 1.5:
            sections[-1] = (sections[-1][0], sec)
        else:
            sections.append((rt, sec))
    sections.append((max(sections[-1][0] + 1.5, story_len - 3.0), "end"))
    extra = None
    if name == "semilla":
        extra = audio.rain_noise(duration, story_to_real(tl, 23.0), story_to_real(tl, 24.4))
    mixed = audio.mix(duration, sections, None, 0.0, extra,
                      seed=list(EDL).index(name))
    wav = f"output/audio/{name}_corto.wav"
    audio.write_wav(wav + ".raw.wav", mixed)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", wav + ".raw.wav", "-af",
                    "loudnorm=I=-14:TP=-1.0:LRA=11", "-ar", "44100", wav], check=True)
    os.remove(wav + ".raw.wav")
    out = f"{OUT}/{name}.mp4"
    render(draw, duration, out, audio_path=wav)
    return f"{out} ({duration:.1f} s)"


if __name__ == "__main__":
    names = sys.argv[1:] or list(EDL)
    with Pool(min(3, len(names))) as p:
        for r in p.imap_unordered(build, names):
            print("OK", r, flush=True)
