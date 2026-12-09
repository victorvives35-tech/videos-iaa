"""Turn narrated scenes into the final video with ffmpeg."""
import subprocess
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import numpy as np
import soundfile as sf

from . import config

ASS_HEADER = """[Script Info]
ScriptType: v4.00+
PlayResX: 1920
PlayResY: 1080
WrapStyle: 0
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Caption,Inter,56,&H00FFFFFF,&H00FFFFFF,&H00000000,&H96000000,-1,0,0,0,100,100,0,0,1,4,2,2,160,160,84,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""


def _ts(t: float) -> str:
    cs = max(int(round(t * 100)), 0)
    return f"{cs // 360000}:{cs // 6000 % 60:02d}:{cs // 100 % 60:02d}.{cs % 100:02d}"


def _clean(text: str) -> str:
    return text.replace("{", "(").replace("}", ")").replace("\n", " ")


def caption_events(sentences: list[dict], max_chars: int = 44) -> list[tuple[float, float, str]]:
    """Break each sentence into short caption lines, timed by their share of the characters."""
    events = []
    for s in sentences:
        groups, line = [], ""
        for word in s["text"].split():
            if line and len(line) + 1 + len(word) > max_chars:
                groups.append(line)
                line = word
            else:
                line = f"{line} {word}".strip()
        groups.append(line)
        total = sum(len(g) for g in groups)
        t = s["start"]
        for g in groups:
            d = (s["end"] - s["start"]) * len(g) / total
            events.append((t, t + d, g))
            t += d
    return events


def write_ass(scene: dict, path: Path) -> None:
    lines = [ASS_HEADER]
    for start, end, text in caption_events(scene["sentences"]):
        lines.append(f"Dialogue: 0,{_ts(start)},{_ts(end)},Caption,,0,0,0,,{_clean(text)}\n")
    path.write_text("".join(lines), encoding="utf-8")


def _ffmpeg(args: list[str], cwd: Path) -> None:
    r = subprocess.run(["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", *args],
                       cwd=cwd, capture_output=True, text=True)
    if r.returncode:
        raise RuntimeError(f"ffmpeg failed: {r.stderr[-2000:]}")


def render_scene(scene: dict, frames: int, work: Path) -> Path:
    i = scene["index"]
    ass, out = f"scene_{i:03d}.ass", work / f"scene_{i:03d}.mp4"
    write_ass(scene, work / ass)
    kind, src = scene["visual"]
    w, h, fps = config.WIDTH, config.HEIGHT, config.FPS
    if kind == "card":
        # Slow push in on even scenes, pull out on odd ones.
        zoom = f"1+0.07*on/{frames}" if i % 2 == 0 else f"1.07-0.07*on/{frames}"
        inputs = ["-loop", "1", "-framerate", str(fps), "-i", str(src)]
        vf = (f"zoompan=z='{zoom}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=1:s={w}x{h}:fps={fps},"
              f"ass={ass}")
    else:
        inputs = ["-stream_loop", "-1", "-i", str(src)]
        vf = (f"scale={w}:{h}:force_original_aspect_ratio=increase,crop={w}:{h},fps={fps},"
              f"eq=brightness=-0.05,ass={ass}")
    _ffmpeg([*inputs, "-vf", vf, "-frames:v", str(frames), "-an", "-c:v", "libx264", "-preset", "veryfast",
             "-crf", "20", "-pix_fmt", "yuv420p", "-video_track_timescale", "15360", str(out)], work)
    return out


def render(scenes: list[dict], work: Path, out: Path) -> list[dict]:
    """Render the video. Returns chapter start times for the YouTube description."""
    work.mkdir(parents=True, exist_ok=True)
    # Cut scenes on exact frame boundaries of the running audio clock so picture and voice never drift.
    t, frame_counts, chapters, audio, rate = 0.0, [], [], [], None
    for scene in scenes:
        if scene["first_in_chapter"]:
            chapters.append({"title": scene["chapter_title"], "start": t})
        data, rate = sf.read(scene["wav"], dtype="float32")
        audio.append(data)
        end = t + scene["duration"]
        frame_counts.append(round(end * config.FPS) - round(t * config.FPS))
        t = end
    sf.write(work / "narration.wav", np.concatenate(audio), rate)

    with ThreadPoolExecutor(max_workers=2) as pool:
        parts = list(pool.map(lambda sf_: render_scene(sf_[0], sf_[1], work), zip(scenes, frame_counts)))
    (work / "concat.txt").write_text("".join(f"file '{p.name}'\n" for p in parts))
    _ffmpeg(["-f", "concat", "-safe", "0", "-i", "concat.txt", "-i", "narration.wav",
             "-c:v", "copy", "-af", "loudnorm=I=-16:TP=-1.5:LRA=11", "-ar", "48000", "-c:a", "aac", "-b:a", "192k",
             "-movflags", "+faststart", "-shortest", str(out.resolve())], work)
    return chapters
