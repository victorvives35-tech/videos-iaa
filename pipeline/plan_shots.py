#!/usr/bin/env python
"""plan_shots.py - job lists for the clip-based pipeline (one animated clip per shot).

    python3 pipeline/plan_shots.py --series series/<slug>/series_en.json --work build/<slug> --episode 1 \
        --stage chars|keyframes|clips --out jobs.json

Stages
  chars      reference portrait of each main character   -> work/chars/<id>.png            (gen_image.py)
  keyframes  first frame of every shot (character refs)   -> work/keyframes/<shot>.png      (gen_image.py)
  clips      animate each keyframe following motion_en    -> work/epN/clips/<shot>.mp4      (gen_video.py)
             the clip length follows the voice line (work/epN/tts/manifest.json must exist)

Script schema: characters[id,name,voice,visual_en,short_en], locations[id,visual_en], style_suffix_en,
episodes[].shots[id,location,characters,speaker,framing,keyframe_en,motion_en,line_en,...].
keyframe_en uses {character_id} placeholders that are replaced by the full visual description.
"""
import argparse
import json
import os
import re

W, H = 576, 1024                  # keyframes
CW, CH, FPS = 512, 896, 24        # clips
LEAD, TAIL = 0.14, 0.30           # must match assemble.py
MAX_STRETCH = 1.3                 # a clip may be played up to this much slower than it was generated
FRUIT_EN = {"melocotón (durazno)": "peach", "piña": "pineapple", "ciruela": "plum", "pera": "pear"}


def short(c):
    if c.get("short_en"):
        return c["short_en"]
    fruit = FRUIT_EN.get(c.get("fruit", ""), c.get("fruit", "fruit"))
    return f"a character with a {fruit} for a head"


def expand(text, chars, full=True):
    def rep(m):
        c = chars.get(m.group(1))
        if not c:
            return m.group(0)
        return c["visual_en"] if full else f"{c.get('name', m.group(1))} ({short(c)})"
    return re.sub(r"\{(\w+)\}", rep, text)


def clip_frames(seconds):
    """Smallest valid LTX frame count (8k+1) that covers `seconds` when played up to MAX_STRETCH slower."""
    need = seconds * FPS / MAX_STRETCH
    n = 8 * max(4, -(-int(round(need - 1)) // 8)) + 1
    return min(n, 97)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--series", required=True)
    ap.add_argument("--work", required=True)
    ap.add_argument("--episode", type=int, action="append")
    ap.add_argument("--stage", required=True, choices=["chars", "keyframes", "clips"])
    ap.add_argument("--only", action="append", default=[])
    ap.add_argument("--seed", type=int, default=7)
    ap.add_argument("--steps", type=int, default=None, help="clips: denoising steps")
    ap.add_argument("--guidance", type=float, default=None)
    ap.add_argument("--out", required=True)
    a = ap.parse_args()

    s = json.load(open(a.series))
    style = s.get("style_suffix_en", "").strip()
    chars = {c["id"]: c for c in s["characters"]}
    locs = {l["id"]: l for l in s["locations"]}
    eps = [e for e in s["episodes"] if not a.episode or int(e["number"]) in a.episode]
    work = os.path.abspath(a.work)
    cdir, kdir = os.path.join(work, "chars"), os.path.join(work, "keyframes")
    jobs = []

    if a.stage == "chars":
        need = []
        for e in eps:
            for sh in e["shots"]:
                for cid in sh.get("characters") or []:
                    if cid not in need:
                        need.append(cid)
        for cid in need:
            c = chars[cid]
            prompt = (f"Character reference portrait, waist-up, facing the camera: {c['visual_en']}. Neutral calm expression, mouth closed, "
                      f"arms relaxed at the sides, standing in front of a plain soft warm-grey studio backdrop. {style}")
            jobs.append({"prompt": prompt, "out": os.path.join(cdir, cid + ".png"), "width": W, "height": H, "seed": a.seed})

    elif a.stage == "keyframes":
        for e in eps:
            for k, sh in enumerate(e["shots"]):
                if a.only and sh["id"] not in a.only:
                    continue
                cids = [c for c in (sh.get("characters") or []) if c in chars][:2]
                refs = [os.path.join(cdir, c + ".png") for c in cids]
                prompt = expand(sh["keyframe_en"].strip(), chars)
                loc = locs.get(sh.get("location"))
                if loc:
                    prompt += " Setting: " + loc["visual_en"].strip()
                prompt += " Vertical 9:16 frame, faces unobstructed and sharp, hands with five fingers. " + style
                if len(refs) == 1:
                    prompt += " The main character is exactly the one in the reference image: same head, same face, same outfit and accessory."
                elif len(refs) == 2:
                    prompt += (f" The two main characters are exactly the ones in the reference: {short(chars[cids[0]])} is the one in the left panel, "
                               f"{short(chars[cids[1]])} is the one in the right panel; same heads, faces, outfits and accessories.")
                job = {"prompt": prompt, "out": os.path.join(kdir, sh["id"] + ".png"), "width": W, "height": H,
                       "seed": a.seed + 13 * int(e["number"]) + k}
                if refs:
                    job["ref"] = refs
                jobs.append(job)

    else:  # clips
        for e in eps:
            epdir = os.path.join(work, f"ep{e['number']}")
            mpath = os.path.join(epdir, "tts", "manifest.json")
            man = {m["id"]: m for m in json.load(open(mpath))} if os.path.exists(mpath) else {}
            for k, sh in enumerate(e["shots"]):
                if a.only and sh["id"] not in a.only:
                    continue
                m = man.get(sh["id"])
                seconds = (float(m["duration"]) + LEAD + TAIL) if m else float(sh.get("seconds") or 2.0)
                cast = [chars[c] for c in (sh.get("characters") or []) if c in chars]
                who = " ".join(f"{c.get('name', c['id'])} is {short(c)}." for c in cast)
                prompt = (f"3D animated film scene. {who} {expand(sh['motion_en'].strip(), chars, full=False)} "
                          "Smooth natural continuous motion, consistent faces, Pixar-style 3D animation.")
                job = {"image": os.path.join(kdir, sh["id"] + ".png"), "prompt": re.sub(r"\s+", " ", prompt),
                       "out": os.path.join(epdir, "clips", sh["id"] + ".mp4"), "width": CW, "height": CH,
                       "frames": clip_frames(seconds), "fps": FPS, "seed": a.seed + 100 * int(e["number"]) + k}
                if a.steps:
                    job["steps"] = a.steps
                if a.guidance is not None:
                    job["guidance"] = a.guidance
                jobs.append(job)

    os.makedirs(os.path.dirname(os.path.abspath(a.out)), exist_ok=True)
    json.dump(jobs, open(a.out, "w"), ensure_ascii=False, indent=1)
    print(f"{len(jobs)} jobs -> {a.out}")
    for j in jobs:
        print("  ", os.path.basename(j["out"]), j.get("frames", ""), "(ref)" if j.get("ref") else "")


if __name__ == "__main__":
    main()
