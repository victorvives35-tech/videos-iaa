"""Versiones cortas (~20 s) y adictivas: solo los momentos clave de cada historia.

Uso: python make_short.py [semilla ladrillo mochila]
Salida: output/cortos/<historia>.mp4
"""
import importlib
import os
import subprocess
import sys
from multiprocessing import Pool

import cairo

from engine import audio
from engine.anim import render, seg, wrap, text, W, H

# Montaje: (inicio, fin, velocidad) en tiempo de la historia.
# Empieza ya en plena acción (gancho) y salta de momento clave en momento clave.
EDL = {
    "semilla": [
        (3.0, 6.4, 1.6),     # plantan las dos semillas
        (9.0, 12.2, 1.5),    # uno riega / el otro la desentierra "?"
        (20.4, 24.4, 1.5),   # la tira y se ríe "HA HA"
        (28.4, 32.5, 2.0),   # noche: nada arriba, raíces abajo
        (34.6, 37.0, 1.3),   # ¡brota!
        (39.5, 45.5, 2.5),   # crece el árbol (time-lapse)
        (52.0, 58.4, 2.0),   # verano: le ofrece fruta y sombra
    ],
    "ladrillo": [
        (6.2, 12.0, 2.0),    # intenta saltar el muro y cae
        (16.2, 19.0, 2.5),   # se rinde con el móvil
        (21.0, 24.8, 1.8),   # el otro pone el primer ladrillo
        (28.4, 31.4, 1.5),   # "JA JA"
        (34.0, 45.6, 4.0),   # ladrillo a ladrillo (time-lapse)
        (47.6, 53.6, 2.0),   # sube la escalera
        (54.2, 61.6, 2.5),   # le tiende la mano y suben los dos
    ],
    "mochila": [
        (6.4, 11.8, 2.0),    # caen las piedras: miedo, excusas, qué dirán...
        (15.0, 20.0, 2.0),   # no puede con el peso, resbala
        (25.6, 33.4, 2.2),   # las va soltando
        (34.0, 36.4, 1.2),   # el otro: "¡NO! ES MÍO"
        (40.4, 50.0, 3.0),   # sube ligero hasta la cima al amanecer
        (58.4, 61.8, 1.6),   # el otro suelta su primera piedra
    ],
}
LESSON = {
    "semilla": "Lo que vale la pena crece despacio.",
    "ladrillo": "Un ladrillo no cambia nada. Mil, lo cambian todo.",
    "mochila": "No es la montaña lo que te frena. Es lo que cargas.",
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


def end_card(ctx, u_t, line):
    a = seg(u_t, 0.0, 0.6)
    ctx.set_source_rgba(0, 0, 0, 0.8 * a)
    ctx.paint()
    lines = wrap(ctx, line, 72, 920)
    y = 960 - (len(lines) - 1) * 46
    ta = seg(u_t, 0.25, 0.9)
    for ln in lines:
        text(ctx, ln, W / 2, y + (1 - ta) * 16, 72, alpha=ta, shadow=True)
        y += 92


def build(name):
    m = importlib.import_module(f"stories.{name}")
    m.DURATION = 999  # sin fundido final de la historia
    tl, story_len = timeline(EDL[name])
    narr = audio.tts(LESSON[name], f"output/audio/{name}_corto.mp3")
    nlen = len(audio.load_audio(narr)) / audio.SR
    end_len = max(3.2, nlen + 1.3)
    duration = story_len + end_len
    last_st = tl[-1][2] + (tl[-1][1] - tl[-1][0]) * tl[-1][3]

    def draw(ctx, t):
        if t < story_len:
            for r0, r1, a, sp in tl:
                if t < r1:
                    m.draw(ctx, a + (t - r0) * sp)
                    break
            # micro destello en cada corte (ritmo)
            for r0, _, _, _ in tl[1:]:
                if 0 <= t - r0 < 0.12:
                    ctx.set_source_rgba(1, 1, 1, 0.10 * (1 - (t - r0) / 0.12))
                    ctx.paint()
        else:
            m.draw(ctx, last_st)
            end_card(ctx, t - story_len, LESSON[name])
        # fundido al final
        if t > duration - 0.4:
            ctx.set_source_rgba(0, 0, 0, seg(t, duration - 0.4, duration))
            ctx.paint()

    sections = []
    for st, sec in SECTIONS[name]:
        rt = story_to_real(tl, st)
        if sections and rt - sections[-1][0] < 1.5:
            sections[-1] = (sections[-1][0], sec)
        else:
            sections.append((rt, sec))
    sections.append((story_len, "end"))
    extra = None
    if name == "semilla":
        extra = audio.rain_noise(duration, story_to_real(tl, 23.0), story_to_real(tl, 24.4))
    mixed = audio.mix(duration, sections, narr, story_len + 0.45, extra,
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
    for n in names:
        audio.tts(LESSON[n], f"output/audio/{n}_corto.mp3")
    with Pool(min(3, len(names))) as p:
        for r in p.imap_unordered(build, names):
            print("OK", r, flush=True)
