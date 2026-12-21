#!/usr/bin/env python
"""assemble.py - build an episode from animated clips (one clip per shot), local TTS and the music bed.

    /home/user/.venvs/render/bin/python pipeline/assemble.py \
        --series series/<slug>/series_en.json --episode 1 --work build/<slug> --out output \
        [--song FILE --song-loop 6.05,20.85]

Inputs (see plan_shots.py): work/epN/clips/<shot>.mp4 (512x896, 24 fps) and, as a fallback when a clip
is missing, work/keyframes/<shot>.png (slow zoom on the still).

Steps (cached in --work):
  1. voices    pipeline/tts.py -> work/epN/tts/*.wav + manifest.json (word timings)
  2. timeline  every shot lasts as long as its voice line (silent shots: the clip length)
  3. video     each clip is retimed to its shot (motion-compensated frame interpolation, never
               faster than real time), optionally lip-synced, upscaled to 1080x1920, and gets
               karaoke captions, the hook title, the part pill and the end card
  4. audio     voices + sound effects (+ music bed with ducking), -14 LUFS
  5. mux       out/<slug>_epN.mp4 (with --song) and out/<slug>_epN_sin_musica.mp4 (+ cover jpg)
"""
import argparse
import json
import math
import os
import subprocess
import sys

import cv2
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import captions as C          # noqa: E402

TTS_PY = os.environ.get("FRUTI_TTS_PY", "/home/user/.venvs/fruti/bin/python")
AUDIO_PY = os.environ.get("FRUTI_AUDIO_PY", sys.executable)
FPS = 30
OUT_W, OUT_H = 1080, 1920
LEAD, TAIL = 0.14, 0.30            # silence before / after a voice line inside its shot
HOOK_SECONDS = 2.8
END_SECONDS = 2.4
HARD_FX = {"sting": ("punch", "shake"), "thunder": ("punch", "shake", "flash"), "slap": ("punch", "shake", "flash"),
           "glass_break": ("punch", "shake"), "door_slam": ("shake",)}


def run(cmd, **kw):
    print("[assemble] $", " ".join(str(c) for c in cmd)[:300], flush=True)
    subprocess.check_call([str(c) for c in cmd], **kw)


def slugify(s):
    import re
    import unicodedata
    s = unicodedata.normalize("NFKD", s).encode("ascii", "ignore").decode()
    return re.sub(r"[^a-z0-9]+", "_", s.lower()).strip("_")


def field(d, name, default=""):
    """Language-neutral access: line -> line_en, then line_es."""
    for k in (name + "_en", name + "_es", name):
        if d.get(k):
            return d[k]
    return default


# ------------------------------------------------------------------------------------- clips
def read_clip(path):
    """-> (frames uint8 [n, h, w, 3], fps)."""
    info = subprocess.check_output(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries",
                                    "stream=width,height,r_frame_rate", "-of", "csv=p=0", path]).decode().strip().split(",")
    w, h = int(info[0]), int(info[1])
    num, den = info[2].split("/")
    raw = subprocess.check_output(["ffmpeg", "-loglevel", "error", "-i", path, "-f", "rawvideo", "-pix_fmt", "rgb24", "-"])
    return np.frombuffer(raw, np.uint8).reshape(-1, h, w, 3), float(num) / float(den)


def still_clip(path, seconds, w=512, h=896, fps=24):
    """Fallback when a clip is missing: slow push-in on the keyframe."""
    im = np.asarray(Image.open(path).convert("RGB"))
    n = max(2, int(round(seconds * fps)))
    out = []
    for i in range(n):
        z = 1.0 + 0.08 * i / (n - 1)
        M = cv2.getRotationMatrix2D((im.shape[1] / 2, im.shape[0] * 0.4), 0, z)
        f = cv2.warpAffine(im, M, (im.shape[1], im.shape[0]), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
        out.append(cv2.resize(f, (w, h), interpolation=cv2.INTER_AREA))
    return np.stack(out), float(fps)


class Retimer:
    """Samples a clip at fractional frame positions with motion-compensated interpolation."""

    def __init__(self, frames):
        self.f = frames
        self.flow = {}
        self.dis = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM)
        h, w = frames.shape[1:3]
        self.gx, self.gy = np.meshgrid(np.arange(w, dtype=np.float32), np.arange(h, dtype=np.float32))

    def _flow(self, a):
        if a not in self.flow:
            ga = cv2.cvtColor(self.f[a], cv2.COLOR_RGB2GRAY)
            gb = cv2.cvtColor(self.f[a + 1], cv2.COLOR_RGB2GRAY)
            self.flow = {a: (self.dis.calc(ga, gb, None), self.dis.calc(gb, ga, None))}      # keep one pair only
        return self.flow[a]

    def at(self, pos):
        pos = float(np.clip(pos, 0, len(self.f) - 1))
        a = int(math.floor(pos))
        w = pos - a
        if w < 0.04 or a + 1 >= len(self.f):
            return self.f[a]
        if w > 0.96:
            return self.f[a + 1]
        fab, fba = self._flow(a)
        if max(np.abs(fab).mean(), np.abs(fba).mean()) > 40:          # scene jump: do not warp
            return self.f[a] if w < 0.5 else self.f[a + 1]
        wa = cv2.remap(self.f[a], self.gx + fba[..., 0] * w, self.gy + fba[..., 1] * w, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
        wb = cv2.remap(self.f[a + 1], self.gx + fab[..., 0] * (1 - w), self.gy + fab[..., 1] * (1 - w), cv2.INTER_LINEAR,
                       borderMode=cv2.BORDER_REPLICATE)
        return cv2.addWeighted(wa, 1 - w, wb, w, 0)


def upscale(frame, sharpen=0.55):
    h, w = frame.shape[:2]
    s = max(OUT_W / w, OUT_H / h)
    big = cv2.resize(frame, (max(OUT_W, int(round(w * s))), max(OUT_H, int(round(h * s)))), interpolation=cv2.INTER_LANCZOS4)
    x, y = (big.shape[1] - OUT_W) // 2, (big.shape[0] - OUT_H) // 2
    big = big[y: y + OUT_H, x: x + OUT_W]
    if sharpen:
        blur = cv2.GaussianBlur(big, (0, 0), 1.6)
        big = cv2.addWeighted(big, 1 + sharpen, blur, -sharpen, 0)
    return np.ascontiguousarray(big)


def fx_frame(f, t, fx):
    """Impact accents at the start of a shot: zoom punch, shake, white flash."""
    punch = 0.05 * math.exp(-t / 0.10) if "punch" in fx else 0.0
    shake = 9.0 * math.exp(-t / 0.18) if "shake" in fx else 0.0
    if punch > 0.002 or shake > 0.3:
        h, w = f.shape[:2]
        M = cv2.getRotationMatrix2D((w / 2, h / 2), 0, 1 + punch + 0.012 * (shake > 0.3))
        M[0, 2] += shake * math.sin(t * 73.0)
        M[1, 2] += shake * math.cos(t * 61.0)
        f = cv2.warpAffine(f, M, (w, h), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
    if "flash" in fx and t < 0.2:
        a = 0.8 * (1 - t / 0.2) ** 2
        f = cv2.addWeighted(f, 1 - a, np.full_like(f, 255), a, 0)
    return f


class VideoWriter:
    def __init__(self, path, crf=17):
        self.p = subprocess.Popen(
            ["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{OUT_W}x{OUT_H}", "-r", str(FPS),
             "-i", "-", "-an", "-c:v", "libx264", "-preset", "medium", "-crf", str(crf), "-pix_fmt", "yuv420p",
             "-profile:v", "high", "-movflags", "+faststart", path], stdin=subprocess.PIPE)

    def write(self, frame):
        self.p.stdin.write(np.ascontiguousarray(frame).tobytes())

    def close(self):
        self.p.stdin.close()
        if self.p.wait() != 0:
            raise RuntimeError("ffmpeg failed")


# -------------------------------------------------------------------------------------- main
def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--series", required=True)
    ap.add_argument("--episode", type=int, required=True)
    ap.add_argument("--work", required=True)
    ap.add_argument("--out", required=True)
    ap.add_argument("--name", default="", help="output file stem (default <slug>_epN)")
    ap.add_argument("--handle", default="", help="optional @handle watermark")
    ap.add_argument("--song", help="audio/video file whose sound is used as the music bed")
    ap.add_argument("--song-loop", default="", help="start,end seconds of the segment to repeat")
    ap.add_argument("--music-gain", type=float, default=7.0)
    ap.add_argument("--lipsync", action="store_true", help="re-draw the mouth of the speaker to follow the voice (lipsync.py)")
    ap.add_argument("--no-video", action="store_true")
    ap.add_argument("--no-audio", action="store_true")
    ap.add_argument("--crf", type=int, default=17)
    ap.add_argument("--jobs", type=int, default=min(4, os.cpu_count() or 1))
    ap.add_argument("--segment", default="", help=argparse.SUPPRESS)
    a = ap.parse_args()
    if a.segment:
        cv2.setNumThreads(1)

    series = json.load(open(a.series))
    ep = next(e for e in series["episodes"] if int(e["number"]) == a.episode)
    chars = {c["id"]: c for c in series["characters"]}
    slug = slugify(series["series_title"])
    stem = a.name or f"{slug}_ep{a.episode}"
    work = os.path.abspath(a.work)
    epdir = os.path.join(work, f"ep{a.episode}")
    os.makedirs(os.path.join(epdir, "tts"), exist_ok=True)
    os.makedirs(a.out, exist_ok=True)
    english = series.get("language", "es") == "en"
    narrator = "narrator" if english else "narrador"

    # ------------------------------------------------------------------ 1. voices
    lines = []
    for sh in ep["shots"]:
        text = field(sh, "line").strip()
        if not text:
            continue
        spk = sh.get("speaker")
        voice = narrator if spk in (None, "", "narrator", "narrador") else chars[spk]["voice"]
        lines.append({"id": sh["id"], "voice": voice, "text": text, "emotion": sh.get("emotion") or "neutral", "speed": 1.0})
    lines_path = os.path.join(epdir, "tts", "lines.json")
    manifest_path = os.path.join(epdir, "tts", "manifest.json")
    prev = json.load(open(lines_path)) if os.path.exists(lines_path) else None
    if prev != lines or not os.path.exists(manifest_path):
        if prev is not None:
            old = {l["id"]: l for l in prev}
            for l in lines:
                p = os.path.join(epdir, "tts", l["id"] + ".wav")
                if old.get(l["id"]) != l and os.path.exists(p):
                    os.remove(p)
        json.dump(lines, open(lines_path, "w"), ensure_ascii=False, indent=1)
        run([TTS_PY, os.path.join(HERE, "tts.py"), "--in", lines_path, "--outdir", os.path.join(epdir, "tts"),
             "--manifest", manifest_path, "--skip-existing"])
    manifest = {m["id"]: m for m in json.load(open(manifest_path))} if lines else {}

    # ---------------------------------------------------------------- 2. timeline
    def clip_path(sh):
        return os.path.join(epdir, "clips", sh["id"] + ".mp4")

    def clip_seconds(sh):
        p = clip_path(sh)
        if not os.path.exists(p):
            return None
        o = subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p])
        return float(o)

    t, plan = 0.0, []
    for i, sh in enumerate(ep["shots"]):
        m = manifest.get(sh["id"])
        if m:
            dur = max(1.5, float(m["duration"]) + LEAD + TAIL)
            if i == len(ep["shots"]) - 1:
                dur += 0.4
        else:
            dur = min(max(clip_seconds(sh) or float(sh.get("seconds") or 2.0), 1.4), 2.6)
        dur = round(dur * FPS) / FPS
        fx = set()
        for name in sh.get("sfx") or []:
            fx.update(HARD_FX.get(name, ()))
        plan.append({"shot": sh, "start": t, "dur": dur, "voice": m, "fx": sorted(fx)})
        t += dur
    body = t
    end_text = field(ep, "end_card")
    total = body + (END_SECONDS if end_text else 0.0)
    json.dump({"total": total, "shots": [{"id": p["shot"]["id"], "start": round(p["start"], 3), "dur": round(p["dur"], 3),
                                          "fx": p["fx"]} for p in plan]}, open(os.path.join(epdir, "timeline.json"), "w"), indent=1)
    print(f"[assemble] episode {a.episode}: {len(plan)} shots, {total:.1f}s", flush=True)

    # ------------------------------------------------------------------- 3. video
    video = os.path.join(epdir, "video.mp4")
    cover = os.path.join(a.out, f"{stem}_portada.jpg")

    def shot_frames(p):
        """Frames of one shot at the output frame rate (clip resolution)."""
        sh = p["shot"]
        n = max(1, int(round(p["dur"] * FPS)))
        if os.path.exists(clip_path(sh)):
            src, fps = read_clip(clip_path(sh))
        else:
            print(f"[assemble] WARNING: no clip for {sh['id']}, using the still", flush=True)
            src, fps = still_clip(os.path.join(work, "keyframes", sh["id"] + ".png"), p["dur"])
        speed = min(1.0, (len(src) / fps) / p["dur"])              # never faster than real time; a long clip is trimmed
        rt = Retimer(src)
        frames = [rt.at(i / FPS * speed * fps) for i in range(n)]
        if a.lipsync and p["voice"] and sh.get("speaker") in chars and sh.get("speaker") in (sh.get("characters") or []):
            import lipsync
            frames = lipsync.apply(frames, p["voice"]["wav"], voice_start=LEAD, fps=FPS,
                                   cache=os.path.join(epdir, "lipsync", sh["id"]))
        return frames

    def render(first, last_excl, path):
        part = field(ep, "part_label") or (f"PART {a.episode}" if english else f"PARTE {a.episode}")
        if a.episode == 0:
            part = field(ep, "part_label") or ("PART 1" if english else "PARTE 1")
        hook = C.hook_sprite(field(ep, "hook_text") or field(ep, "title"), part_label=part)
        pill = C.pill_sprite(part, size=34)
        endc = C.endcard_sprites(end_text) if end_text else None
        wm = C.watermark_sprite(a.handle) if a.handle else None
        vw = VideoWriter(path, crf=a.crf)
        gf = sum(max(1, int(round(q["dur"] * FPS))) for q in plan[:first])
        last = None
        for pi in range(first, last_excl):
            p = plan[pi]
            m = p["voice"]
            caps = C.Captions(field(p["shot"], "line"), m.get("words"), key_word=field(p["shot"], "key_word")) if m else None
            for i, small in enumerate(shot_frames(p)):
                f = fx_frame(upscale(small), i / FPS, p["fx"])
                last = small
                tg = gf / FPS
                if caps:
                    caps.draw(f, i / FPS - LEAD)
                if tg < HOOK_SECONDS:
                    al = min(1.0, tg / 0.15) * min(1.0, (HOOK_SECONDS - tg) / 0.25)
                    C.blit(f, hook, f.shape[1] / 2, int(f.shape[0] * 0.165), alpha=al, scale=0.9 + 0.1 * min(1.0, tg / 0.12))
                else:
                    C.blit(f, pill, 40 + pill.shape[1] / 2, 150, alpha=min(1.0, (tg - HOOK_SECONDS) / 0.3))
                if wm is not None:
                    C.blit(f, wm, f.shape[1] / 2, int(f.shape[0] * 0.90))
                if gf == int(1.2 * FPS):
                    Image.fromarray(f).save(cover, quality=92)
                vw.write(f)
                gf += 1
        if last_excl == len(plan) and endc is not None:            # end card over the darkened last frame, slowly zooming
            if last is None:
                last = shot_frames(plan[-1])[-1]
            base = upscale(last)
            n_end = int(round(END_SECONDS * FPS))
            for i in range(n_end):
                tt = i / FPS
                M = cv2.getRotationMatrix2D((OUT_W / 2, OUT_H * 0.4), 0, 1.0 + 0.05 * tt / END_SECONDS)
                f = cv2.warpAffine(base, M, (OUT_W, OUT_H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
                f = (f.astype(np.float32) * (1 - 0.62 * min(1.0, tt / 0.25))).astype(np.uint8)
                C.blit(f, endc, OUT_W / 2, int(OUT_H * 0.44), alpha=min(1.0, tt / 0.15), scale=0.85 + 0.15 * min(1.0, tt / 0.18))
                C.blit(f, pill, 40 + pill.shape[1] / 2, 150)
                if tt > END_SECONDS - 0.2:
                    f = (f.astype(np.float32) * max(0.0, (END_SECONDS - tt) / 0.2)).astype(np.uint8)
                vw.write(f)
        vw.close()

    def chunk_bounds(n):
        durs = [q["dur"] for q in plan]
        tot, acc, bounds = sum(durs), 0.0, [0]
        for i, d in enumerate(durs):
            acc += d
            if len(bounds) < n and acc >= tot * len(bounds) / n and i + 1 < len(durs):
                bounds.append(i + 1)
        return bounds + [len(durs)]

    if a.segment:                                   # child process: one chunk of shots, no audio
        k, n = [int(v) for v in a.segment.split(",")]
        b = chunk_bounds(n)
        if k + 1 < len(b):
            render(b[k], b[k + 1], os.path.join(epdir, f"video_part{k}.mp4"))
        return
    if not a.no_video:
        jobs = max(1, min(a.jobs, len(plan)))
        if jobs == 1 or a.lipsync and jobs == 1:
            render(0, len(plan), video)
        else:
            b = chunk_bounds(jobs)
            env = dict(os.environ, OMP_NUM_THREADS="1", OPENBLAS_NUM_THREADS="1", MKL_NUM_THREADS="1")
            argv = [sys.executable, os.path.abspath(__file__)] + sys.argv[1:]
            procs = [subprocess.Popen(argv + ["--segment", f"{k},{jobs}"], env=env) for k in range(len(b) - 1)]
            if any(pr.wait() != 0 for pr in procs):
                raise SystemExit("[assemble] a render process failed")
            lst = os.path.join(epdir, "video_parts.txt")
            with open(lst, "w") as fh:
                for k in range(len(b) - 1):
                    fh.write(f"file '{os.path.join(epdir, f'video_part{k}.mp4')}'\n")
            run(["ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", lst, "-c", "copy",
                 "-movflags", "+faststart", video])
            for k in range(len(b) - 1):
                os.remove(os.path.join(epdir, f"video_part{k}.mp4"))
    if a.no_audio:
        return

    # ------------------------------------------------------------------- 4. audio
    sfx_dir = os.path.join(work, "sfx")
    os.makedirs(sfx_dir, exist_ok=True)
    needed = {n for p in plan for n in (p["shot"].get("sfx") or [])} | {"sting", "whoosh"}
    for n in sorted(needed):
        w = os.path.join(sfx_dir, n + ".wav")
        if not os.path.exists(w):
            try:
                run([AUDIO_PY, os.path.join(HERE, "sfx.py"), "--name", n, "--out", w])
            except subprocess.CalledProcessError:
                print(f"[assemble] WARNING: no sfx '{n}'")
    music = None
    if a.song:
        music = os.path.join(epdir, "music_bed.wav")
        src = os.path.join(work, "song_src.wav")
        if not os.path.exists(src):
            run(["ffmpeg", "-y", "-loglevel", "error", "-i", a.song, "-vn", "-ac", "2", "-ar", "48000", src])
        loop = a.song_loop or "0,%f" % (float(subprocess.check_output(
            ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", src])) - 0.05)
        run([AUDIO_PY, os.path.join(HERE, "mix.py"), "--make-bed", src, "--loop", loop, "--seconds", math.ceil(total + 1), "--out", music])
    voices, sfx = [], []
    for pi, p in enumerate(plan):
        if p["voice"]:
            voices.append({"wav": p["voice"]["wav"], "start": round(p["start"] + LEAD, 3), "gain_db": 0})
        for n in p["shot"].get("sfx") or []:
            w = os.path.join(sfx_dir, n + ".wav")
            if not os.path.exists(w):
                continue
            at = p["start"]
            if n == "sting" and p["voice"] and pi == len(plan) - 1:
                at = p["start"] + LEAD + float(p["voice"]["duration"]) + 0.05
            sfx.append({"wav": w, "start": round(at, 3), "gain_db": -7 if n in ("heartbeat", "riser", "whoosh") else -5})
    tl = {"duration": round(total, 3), "voices": voices, "sfx": sfx,
          "music": [{"wav": music, "start": 0, "end": round(total, 3), "gain_db": a.music_gain, "fade_in": 0.05, "fade_out": 1.0}] if music else []}
    outs = []
    for name, t_ in (("mix", tl),) + ((("mix_nomusic", dict(tl, music=[])),) if music else ()):
        tp = os.path.join(epdir, name + "_timeline.json")
        json.dump(t_, open(tp, "w"), indent=1)
        wav = os.path.join(epdir, name + ".wav")
        run([AUDIO_PY, os.path.join(HERE, "mix.py"), "--timeline", tp, "--out", wav])
        outs.append(wav)

    # --------------------------------------------------------------------- 5. mux
    if not a.no_video:
        names = ["", "_sin_musica"] if music else ["_sin_musica"]
        for wav, suffix in zip(outs, names):
            out = os.path.join(a.out, f"{stem}{suffix}.mp4")
            run(["ffmpeg", "-y", "-loglevel", "error", "-i", video, "-i", wav, "-c:v", "copy", "-c:a", "aac", "-b:a", "192k",
                 "-shortest", "-movflags", "+faststart", out])
            print("[assemble] wrote", out)


if __name__ == "__main__":
    main()
