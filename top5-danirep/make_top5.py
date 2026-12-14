#!/usr/bin/env python3
"""Monta el vídeo "Top 5 clips de DaniRep" con clips reales de YouTube.

Para cada vídeo de clips.json:
  1. lee sus datos con yt-dlp, incluido el mapa de "lo más repetido" de YouTube;
  2. elige el tramo más repetido (o el segundo que marques en "start");
  3. descarga solo ese tramo;
  4. le pone el rótulo "#N" y el crédito del canal.
Después lo une todo, del #5 al #1, en un único MP4.

Necesita Python 3.9+, yt-dlp y ffmpeg en el PATH. Lee el README.md.
"""
import argparse
import json
import shutil
import subprocess
import sys
import textwrap
from pathlib import Path

HERE = Path(__file__).resolve().parent
FONTS = [
    "C:/Windows/Fonts/arialbd.ttf",
    "C:/Windows/Fonts/segoeuib.ttf",
    "/System/Library/Fonts/Supplemental/Arial Bold.ttf",
    "/Library/Fonts/Arial Bold.ttf",
    "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
    "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf",
    "/usr/share/fonts/dejavu/DejaVuSans-Bold.ttf",
]
FPS = 30
ENC = ["-c:v", "libx264", "-preset", "veryfast", "-crf", "20", "-pix_fmt", "yuv420p",
       "-r", str(FPS), "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-ac", "2"]
ACCENT = "0xFF2D55"


def run(cmd, cwd=None):
    print("  $", " ".join(str(c) for c in cmd[:6]), "..." if len(cmd) > 6 else "")
    subprocess.run([str(c) for c in cmd], cwd=cwd, check=True)


def pick_window(heatmap, duration, length, skip=0.03):
    """Tramo de `length` s alrededor del momento más repetido.

    Ignora el principio y el final del vídeo (intro y despedida), y deja
    un 40 % del tramo antes del pico para que se entienda qué pasa.
    """
    if not heatmap or not duration:
        return None
    lo, hi = duration * skip, duration * (1 - skip)
    usable = [h for h in heatmap if h["start_time"] >= lo and h["end_time"] <= hi] or heatmap
    peak = max(usable, key=lambda h: h["value"])
    centre = (peak["start_time"] + peak["end_time"]) / 2
    start = max(0.0, centre - 0.4 * length)
    end = min(float(duration), start + length)
    start = max(0.0, end - length)
    return round(start, 2), round(end, 2)


def video_info(url, extra):
    out = subprocess.run(["yt-dlp", "-J", "--no-playlist", *extra, url],
                         check=True, capture_output=True, text=True).stdout
    return json.loads(out)


def download(url, start, end, dest, extra):
    run(["yt-dlp", "--no-playlist", *extra,
         "-f", "bv*[height<=1080][ext=mp4]+ba[ext=m4a]/bv*[height<=1080]+ba/b",
         "--download-sections", f"*{start}-{end}", "--force-keyframes-at-cuts",
         "--merge-output-format", "mp4", "-o", str(dest), url])


def text_lines(work, name, text, width):
    """Escribe cada línea en su archivo: drawtext lee el texto de ahí,
    así las tildes, comillas y dos puntos no necesitan escaparse."""
    files = []
    for i, line in enumerate(textwrap.wrap(text, width) or [""]):
        f = f"{name}_{i}.txt"
        (work / f).write_text(line, encoding="utf-8")
        files.append(f)
    return files


def draw(files, size, y0, gap, color="white", box=False):
    parts = []
    for i, f in enumerate(files):
        opt = (f"drawtext=fontfile=font.ttf:textfile={f}:fontsize={size}:fontcolor={color}"
               f":x=(w-text_w)/2:y={y0 + i * gap}:borderw=4:bordercolor=black@0.8")
        if box:
            opt += ":box=1:boxcolor=black@0.55:boxborderw=18"
        parts.append(opt)
    return parts


def card(work, out, big, small, W, H, secs, vertical, title=False):
    """Pantalla de rótulo: "#3" grande y el título del momento debajo.
    Con title=True es la portada: texto grande más pequeño y partido en líneas."""
    big_wrap = (11 if vertical else 22) if title else 30
    big_f = text_lines(work, out.stem + "_big", big, big_wrap)
    small_f = text_lines(work, out.stem + "_small", small, 18 if vertical else 40)
    big_size = int(H * ((0.062 if vertical else 0.11) if title else (0.16 if vertical else 0.24)))
    small_size = int(H * (0.04 if vertical else 0.065))
    big_block = int(big_size * (1.15 * len(big_f) + 0.25))
    y_big = (H - big_block - int(small_size * 1.25 * len(small_f))) // 2  # bloque centrado
    y_small = y_big + big_block
    vf = ",".join(draw(big_f, big_size, y_big, int(big_size * 1.15), color=ACCENT)
                  + draw(small_f, small_size, y_small, int(small_size * 1.25))
                  + [f"fade=in:0:{FPS // 3}"])
    run(["ffmpeg", "-y", "-loglevel", "error",
         "-f", "lavfi", "-i", f"color=c=0x101014:s={W}x{H}:r={FPS}:d={secs}",
         "-f", "lavfi", "-i", "anullsrc=r=48000:cl=stereo",
         "-vf", vf, "-t", str(secs), *ENC, out.name], cwd=work)


def probe(src):
    """(duración del vídeo en s, ¿tiene audio?)"""
    out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "stream=codec_type,duration",
                          "-of", "json", str(src)], capture_output=True, text=True, check=True)
    streams = json.loads(out.stdout).get("streams", [])
    vdur = next((float(s["duration"]) for s in streams
                 if s.get("codec_type") == "video" and s.get("duration") not in (None, "N/A")), None)
    if vdur is None:  # algunos contenedores (webm/mkv) solo dan la duración global
        fmt = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration",
                              "-of", "csv=p=0", str(src)], capture_output=True, text=True, check=True)
        vdur = float(fmt.stdout.strip())
    return vdur, any(s.get("codec_type") == "audio" for s in streams)


def clip(work, src, out, rank, headline, credit, W, H, vertical):
    """Normaliza el clip (tamaño, fps, audio) y le pone el rótulo encima."""
    tag = text_lines(work, out.stem + "_tag", f"#{rank}  {headline}", 26 if vertical else 48)
    cred = text_lines(work, out.stem + "_cred", credit, 60)
    tag_size = int(H * (0.032 if vertical else 0.045))
    labels = draw(tag, tag_size, int(H * 0.06), int(tag_size * 1.6), box=True) \
        + draw(cred, int(H * 0.022), int(H * 0.93), 0)
    if vertical:
        # Fondo desenfocado a pantalla completa y el vídeo encima, centrado.
        graph = (f"[0:v]split[a][b];"
                 f"[a]scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H},gblur=sigma=30[bg];"
                 f"[b]scale={W}:-2[fg];"
                 f"[bg][fg]overlay=(W-w)/2:(H-h)/2,fps={FPS},setsar=1,{','.join(labels)}[v]")
    else:
        graph = (f"[0:v]scale={W}:{H}:force_original_aspect_ratio=decrease,"
                 f"pad={W}:{H}:(ow-iw)/2:(oh-ih)/2,fps={FPS},setsar=1,{','.join(labels)}[v]")
    dur, audio = probe(src)
    inputs = ["-i", str(src.resolve())]
    if audio:
        graph += f";[0:a]aresample=48000,loudnorm=I=-16:TP=-1.5,apad,atrim=end={dur:.3f}[a]"
    else:
        inputs += ["-f", "lavfi", "-i", "anullsrc=r=48000:cl=stereo"]
        graph += f";[1:a]atrim=end={dur:.3f}[a]"
    # Audio y vídeo con la misma duración exacta: así no se desincroniza
    # nada al unir los trozos.
    run(["ffmpeg", "-y", "-loglevel", "error", *inputs, "-filter_complex", graph,
         "-map", "[v]", "-map", "[a]", "-t", f"{dur:.3f}", *ENC, out.name], cwd=work)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--formato", choices=["vertical", "horizontal"], default="vertical",
                    help="vertical 1080x1920 (TikTok/Shorts/Reels) u horizontal 1920x1080 (YouTube)")
    ap.add_argument("--duracion", type=float, default=30, help="segundos por clip (por defecto 30)")
    ap.add_argument("--clips", default=str(HERE / "clips.json"))
    ap.add_argument("--salida", default="top5_danirep.mp4")
    ap.add_argument("--trabajo", default="trabajo", help="carpeta para los archivos intermedios")
    ap.add_argument("--clips-dir", help="usa clips ya descargados (<rank>.mp4) en vez de descargarlos")
    ap.add_argument("--solo-plan", action="store_true", help="solo calcula y muestra los tramos")
    ap.add_argument("--cookies-from-browser", help="p. ej. chrome o firefox, si YouTube pide iniciar sesión")
    ap.add_argument("--fuente", help="archivo .ttf para los rótulos")
    a = ap.parse_args()

    for tool in ("ffmpeg",) + (() if a.clips_dir else ("yt-dlp",)):
        if not shutil.which(tool):
            sys.exit(f"Falta {tool}: instálalo (mira el README.md) y vuelve a probar.")
    font = a.fuente or next((f for f in FONTS if Path(f).exists()), None)
    if not font:
        sys.exit("No encuentro una fuente .ttf: pasa una con --fuente C:/ruta/fuente.ttf")

    data = json.loads(Path(a.clips).read_text(encoding="utf-8"))
    items = sorted(data["clips"], key=lambda c: -c["rank"])  # del #5 al #1
    extra = ["--cookies-from-browser", a.cookies_from_browser] if a.cookies_from_browser else []
    vertical = a.formato == "vertical"
    W, H = (1080, 1920) if vertical else (1920, 1080)
    work = Path(a.trabajo)
    work.mkdir(parents=True, exist_ok=True)
    shutil.copyfile(font, work / "font.ttf")

    plan = []
    for c in items:
        url = f"https://www.youtube.com/watch?v={c['id']}"
        length = float(c.get("length") or a.duracion)
        if c.get("start") is not None:
            win, why = (float(c["start"]), float(c["start"]) + length), "segundo marcado en clips.json"
        elif a.clips_dir:
            win, why = None, "clip local"
        else:
            info = video_info(url, extra)
            win = pick_window(info.get("heatmap"), info.get("duration"), length)
            why = "lo más repetido según YouTube"
            if not win:
                win, why = (0.0, length), "sin mapa de repeticiones: desde el principio (marca 'start')"
        plan.append((c, url, win))
        span = f"{win[0]:.0f}s → {win[1]:.0f}s" if win else "archivo local"
        print(f"#{c['rank']}  {c['headline']}\n    {url}\n    {span}  ({why})")
    if a.solo_plan:
        return

    parts = []
    intro = work / "00_intro.mp4"
    card(work, intro, data.get("title", "TOP 5"), data.get("subtitle", ""), W, H, 3, vertical, title=True)
    parts.append(intro)
    for c, url, win in plan:
        r = c["rank"]
        if a.clips_dir:
            src = Path(a.clips_dir) / f"{r}.mp4"
        else:
            src = work / f"raw_{r}.mp4"
            if not src.exists():
                download(url, *win, src, extra)
        cardf, clipf = work / f"{10 - r:02d}_a_card.mp4", work / f"{10 - r:02d}_b_clip.mp4"
        card(work, cardf, f"#{r}", c["headline"], W, H, 2.5, vertical)
        clip(work, src, clipf, r, c["headline"], f"Clip: {c['channel']} en YouTube", W, H, vertical)
        parts += [cardf, clipf]

    (work / "lista.txt").write_text("".join(f"file '{p.name}'\n" for p in parts), encoding="utf-8")
    out = Path(a.salida).resolve()
    run(["ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0",
         "-i", "lista.txt", "-c", "copy", "-movflags", "+faststart", str(out)], cwd=work)
    print(f"\nListo: {out}")


if __name__ == "__main__":
    main()
