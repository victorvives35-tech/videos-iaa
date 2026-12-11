#!/usr/bin/env python
"""build_episode.py - assemble one frutinovela episode from the script, the stills and local TTS.

    /home/user/.venvs/render/bin/python pipeline/build_episode.py \
        --series series/<slug>/series.json --episode 1 --work build/<slug> --out output

Steps (each one cached in --work, so re-runs are cheap):
  1. voices     pipeline/tts.py          -> work/epN/tts/*.wav + manifest.json (word timings)
  2. timeline   shot lengths from the real voice durations
  3. video      pipeline/animate.py      -> work/epN/video.mp4 (captions, hook, part pill, end card)
  4. audio      pipeline/sfx.py, mix.py  -> work/epN/mix.wav (with --song) and mix_nomusic.wav
  5. mux        -> out/<slug>_epN.mp4 and out/<slug>_epN_sin_musica.mp4 (+ cover jpg)

Stills are expected in work/stills/<setup>.png (+ _mouth.png, _blink.png): see plan_stills.py.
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
import animate as A          # noqa: E402
import captions as C         # noqa: E402

TTS_PY = os.environ.get("FRUTI_TTS_PY", "/home/user/.venvs/fruti/bin/python")
AUDIO_PY = os.environ.get("FRUTI_AUDIO_PY", sys.executable)
FPS = A.FPS
LEAD, TAIL = 0.14, 0.30            # silence before / after a voice line inside its shot
HOOK_SECONDS = 2.8
END_SECONDS = 2.6
HARD_FX = {"sting": ("punch", "shake"), "thunder": ("punch", "shake", "flash"), "slap": ("punch", "shake", "flash"),
           "glass_break": ("punch", "shake"), "door_slam": ("shake",), "riser": (), "whoosh": (), "heartbeat": (), "phone_ding": ()}


def run(cmd, **kw):
    print("[build] $", " ".join(str(c) for c in cmd), flush=True)
    subprocess.check_call([str(c) for c in cmd], **kw)


def slugify(s):
    import re
    import unicodedata
    s = unicodedata.normalize("NFKD", s).encode("ascii", "ignore").decode()
    return re.sub(r"[^a-z0-9]+", "_", s.lower()).strip("_")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--series", required=True)
    ap.add_argument("--episode", type=int, required=True)
    ap.add_argument("--work", required=True)
    ap.add_argument("--out", required=True)
    ap.add_argument("--handle", default="", help="optional @handle watermark")
    ap.add_argument("--song", help="audio/video file whose sound is used as the music bed")
    ap.add_argument("--song-loop", default="", help="start,end seconds of the segment to repeat (quiet points)")
    ap.add_argument("--music-gain", type=float, default=7.0)
    ap.add_argument("--no-video", action="store_true", help="only voices + audio")
    ap.add_argument("--no-audio", action="store_true", help="only render the silent video (testing)")
    ap.add_argument("--crf", type=int, default=17)
    ap.add_argument("--jobs", type=int, default=min(4, os.cpu_count() or 1), help="parallel render processes")
    ap.add_argument("--segment", default="", help=argparse.SUPPRESS)      # internal: "k,n" = render only chunk k of n
    a = ap.parse_args()
    if a.segment:
        cv2.setNumThreads(1)

    series = json.load(open(a.series))
    ep = next(e for e in series["episodes"] if int(e["number"]) == a.episode)
    setups = {s["id"]: s for s in series["setups"]}
    chars = {c["id"]: c for c in series["characters"]}
    slug = slugify(series["series_title"])
    work = os.path.abspath(a.work)
    epdir = os.path.join(work, f"ep{a.episode}")
    stills = os.path.join(work, "stills")
    os.makedirs(os.path.join(epdir, "tts"), exist_ok=True)
    os.makedirs(a.out, exist_ok=True)

    # ------------------------------------------------------------------ 1. voices
    lines = []
    for sh in ep["shots"]:
        text = (sh.get("line_es") or "").strip()
        if not text:
            continue
        spk = sh.get("speaker")
        voice = "narrador" if spk in (None, "", "narrador") else chars[spk]["voice"]
        lines.append({"id": sh["id"], "voice": voice, "text": text, "emotion": sh.get("emotion") or "neutral", "speed": 1.0})
    lines_path = os.path.join(epdir, "tts", "lines.json")
    manifest_path = os.path.join(epdir, "tts", "manifest.json")
    prev = json.load(open(lines_path)) if os.path.exists(lines_path) else None
    if prev != lines or not os.path.exists(manifest_path):
        if prev is not None and prev != lines:          # script changed: drop stale wavs
            old = {l["id"]: l for l in prev}
            for l in lines:
                if old.get(l["id"]) != l:
                    p = os.path.join(epdir, "tts", l["id"] + ".wav")
                    if os.path.exists(p):
                        os.remove(p)
        json.dump(lines, open(lines_path, "w"), ensure_ascii=False, indent=1)
        run([TTS_PY, os.path.join(HERE, "tts.py"), "--in", lines_path, "--outdir", os.path.join(epdir, "tts"),
             "--manifest", manifest_path, "--skip-existing"])
    manifest = {m["id"]: m for m in json.load(open(manifest_path))}

    # ---------------------------------------------------------------- 2. timeline
    t = 0.0
    plan = []
    uses = {}
    n_shots = len(ep["shots"])
    for i, sh in enumerate(ep["shots"]):
        m = manifest.get(sh["id"])
        if m:
            dur = max(1.5, float(m["duration"]) + LEAD + TAIL)
            if i == n_shots - 1:
                dur += 0.5                                   # let the cliffhanger land
        else:
            dur = float(sh.get("est_seconds") or 2.5)
            dur = min(max(dur, 1.6), 3.2)
        dur = round(dur * FPS) / FPS
        su = setups[sh["setup"]]
        k = uses.get(su["id"], 0)
        uses[su["id"]] = k + 1
        multi = len(su.get("characters") or []) > 1 or su.get("framing") in ("wide", "two-shot", "insert")
        if multi:
            zoom, move = [(1.0, "push"), (1.07, "pull"), (1.04, "pan_left"), (1.08, "push")][k % 4]
        else:
            zoom, move = [(1.0, "push"), (1.16, "pull"), (1.26, "push"), (1.08, "pan_right"), (1.2, "pull")][k % 5]
        fx = set()
        for name in sh.get("sfx") or []:
            fx.update(HARD_FX.get(name, ()))
        if (sh.get("emotion") or "") in ("furiosa", "furioso", "gritando") and not multi:
            fx.add("punch")
        speaker = sh.get("speaker")
        plan.append({"shot": sh, "setup": su, "start": t, "dur": dur, "voice": m, "zoom": zoom, "move": move,
                     "fx": sorted(fx), "mouth": bool(m) and speaker not in (None, "", "narrador") and su.get("speaker") == speaker,
                     "focus": "center" if multi else "auto"})
        t += dur
    body = t
    total = body + END_SECONDS
    json.dump({"total": total, "shots": [{"id": p["shot"]["id"], "setup": p["setup"]["id"], "start": round(p["start"], 3),
                                          "dur": round(p["dur"], 3), "move": p["move"], "zoom": p["zoom"], "fx": p["fx"]} for p in plan]},
              open(os.path.join(epdir, "timeline.json"), "w"), indent=1)
    print(f"[build] episode {a.episode}: {len(plan)} shots, {total:.1f}s")

    # ------------------------------------------------------------------- 3. video
    video = os.path.join(epdir, "video.mp4")
    cover = os.path.join(a.out, f"{slug}_ep{a.episode}_portada.jpg")
    cache = {}

    def get_setup(sid):
        if sid not in cache:
            base = os.path.join(stills, sid + ".png")
            cache[sid] = A.Setup(base, os.path.join(stills, sid + "_mouth.png"), os.path.join(stills, sid + "_blink.png"),
                                 cache_dir=os.path.join(work, "cache"))
        return cache[sid]

    def render(first, last_excl, path):
        """Render shots [first, last_excl) (plus the end card if that range reaches the end)."""
        part = f"PARTE {a.episode}"
        hook = C.hook_sprite(ep.get("hook_text_es") or ep.get("title_es") or "", part_label=part)
        pill = C.pill_sprite(part, size=34)
        endc = C.endcard_sprites(ep.get("end_card_es") or f"¿QUIERES LA PARTE {a.episode + 1}? SÍGUENOS")
        wm = C.watermark_sprite(a.handle) if a.handle else None
        vw = A.VideoWriter(path, crf=a.crf)
        gf = sum(max(1, int(round(q["dur"] * FPS))) for q in plan[:first])      # global frame number
        last = None
        for pi in range(first, last_excl):
            p = plan[pi]
            su = get_setup(p["setup"]["id"])
            m = p["voice"]
            shot = A.Shot(su, p["dur"], wav=m["wav"] if m else None, words=m.get("words") if m else None, voice_start=LEAD,
                          animate_mouth=p["mouth"], move=p["move"], zoom=p["zoom"], fx=p["fx"], seed=1000 * a.episode + pi,
                          focus=p["focus"])
            caps = C.Captions(p["shot"]["line_es"], m.get("words"), key_word=p["shot"].get("key_word_es")) if m else None
            for i in range(shot.n):
                f = shot.frame(i)
                tg = gf / FPS
                if caps:
                    caps.draw(f, i / FPS - LEAD)
                if tg < HOOK_SECONDS:
                    al = min(1.0, tg / 0.15) * min(1.0, (HOOK_SECONDS - tg) / 0.25)
                    sc = 0.9 + 0.1 * min(1.0, tg / 0.12)
                    C.blit(f, hook, f.shape[1] / 2, int(f.shape[0] * 0.165), alpha=al, scale=sc)
                else:
                    C.blit(f, pill, 40 + pill.shape[1] / 2, 150, alpha=min(1.0, (tg - HOOK_SECONDS) / 0.3))
                if wm is not None:
                    C.blit(f, wm, f.shape[1] / 2, int(f.shape[0] * 0.90))
                if gf == int(1.2 * FPS):
                    Image.fromarray(f).save(cover, quality=92)
                vw.write(f)
                gf += 1
            last = su
        if last_excl == len(plan):
            # end card: the last shot keeps drifting, darkened, with the call to action
            su = last or get_setup(plan[-1]["setup"]["id"])
            n_end = int(round(END_SECONDS * FPS))
            cam = A.Camera(su, move="push", zoom=plan[-1]["zoom"] + 0.06, seed=99, focus=plan[-1]["focus"])
            for i in range(n_end):
                tt = i / FPS
                f = cam.frame(su, su.compose(0, 0.0), tt, END_SECONDS)
                dark = 0.62 * min(1.0, tt / 0.25)
                f = (f.astype(np.float32) * (1 - dark)).astype(np.uint8)
                sc = 0.85 + 0.15 * min(1.0, tt / 0.18)
                C.blit(f, endc, f.shape[1] / 2, int(f.shape[0] * 0.44), alpha=min(1.0, tt / 0.15), scale=sc)
                C.blit(f, pill, 40 + pill.shape[1] / 2, 150)
                if tt > END_SECONDS - 0.2:
                    f = (f.astype(np.float32) * max(0.0, (END_SECONDS - tt) / 0.2)).astype(np.uint8)
                vw.write(f)
        vw.close()

    def chunk_bounds(n):
        """n contiguous groups of shots with about the same number of seconds each."""
        durs = [q["dur"] for q in plan]
        durs[-1] += END_SECONDS
        tot, acc, bounds = sum(durs), 0.0, [0]
        for i, d in enumerate(durs):
            acc += d
            if len(bounds) < n and acc >= tot * len(bounds) / n and i + 1 < len(durs):
                bounds.append(i + 1)
        return bounds + [len(durs)]

    if a.segment:                                   # child process: one chunk, no audio
        k, n = [int(v) for v in a.segment.split(",")]
        b = chunk_bounds(n)
        if k + 1 < len(b):
            render(b[k], b[k + 1], os.path.join(epdir, f"video_part{k}.mp4"))
        return
    if not a.no_video:
        jobs = max(1, min(a.jobs, len(plan)))
        if jobs == 1:
            render(0, len(plan), video)
        else:
            for sid in dict.fromkeys(q["setup"]["id"] for q in plan):      # fill the upscale / depth caches once
                get_setup(sid)
            cache.clear()
            b = chunk_bounds(jobs)
            env = dict(os.environ, OMP_NUM_THREADS="1", OPENBLAS_NUM_THREADS="1", MKL_NUM_THREADS="1")
            argv = [sys.executable, os.path.abspath(__file__)] + [x for x in sys.argv[1:]]
            procs = [subprocess.Popen(argv + ["--segment", f"{k},{jobs}"], env=env) for k in range(len(b) - 1)]
            if any(pr.wait() != 0 for pr in procs):
                raise SystemExit("[build] a render process failed")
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
                print(f"[build] WARNING: no sfx '{n}'")
    music = None
    if a.song:
        music = os.path.join(epdir, "music_bed.wav")
        src = os.path.join(work, "song_src.wav")
        if not os.path.exists(src):
            run(["ffmpeg", "-y", "-loglevel", "error", "-i", a.song, "-vn", "-ac", "2", "-ar", "48000", src])
        loop = a.song_loop or "0,%f" % (float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", src])) - 0.05)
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
                at = p["start"] + LEAD + float(p["voice"]["duration"]) + 0.05      # the hit lands after the last line
            sfx.append({"wav": w, "start": round(at, 3), "gain_db": -7 if n in ("heartbeat", "riser", "whoosh") else -5})
    if not any(os.path.basename(s["wav"]) == "sting.wav" and s["start"] > body - 2.5 for s in sfx) and os.path.exists(os.path.join(sfx_dir, "sting.wav")):
        sfx.append({"wav": os.path.join(sfx_dir, "sting.wav"), "start": round(body - 0.05, 3), "gain_db": -5})
    tl = {"duration": round(total, 3), "voices": voices, "sfx": sfx,
          "music": [{"wav": music, "start": 0, "end": round(total, 3), "gain_db": a.music_gain, "fade_in": 0.05, "fade_out": 1.0}] if music else []}
    tl_path = os.path.join(epdir, "mix_timeline.json")
    json.dump(tl, open(tl_path, "w"), indent=1)
    mix = os.path.join(epdir, "mix.wav")
    run([AUDIO_PY, os.path.join(HERE, "mix.py"), "--timeline", tl_path, "--out", mix])
    tl2 = dict(tl, music=[])
    tl2_path = os.path.join(epdir, "mix_timeline_nomusic.json")
    json.dump(tl2, open(tl2_path, "w"), indent=1)
    mix2 = os.path.join(epdir, "mix_nomusic.wav")
    run([AUDIO_PY, os.path.join(HERE, "mix.py"), "--timeline", tl2_path, "--out", mix2])

    # --------------------------------------------------------------------- 5. mux
    if not a.no_video:
        for wav, suffix in (((mix, ""),) if music else ()) + ((mix2, "_sin_musica"),):
            out = os.path.join(a.out, f"{slug}_ep{a.episode}{suffix}.mp4")
            run(["ffmpeg", "-y", "-loglevel", "error", "-i", video, "-i", wav, "-c:v", "copy", "-c:a", "aac", "-b:a", "192k",
                 "-shortest", "-movflags", "+faststart", out])
            print("[build] wrote", out)


if __name__ == "__main__":
    main()
