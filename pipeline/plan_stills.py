#!/usr/bin/env python
"""plan_stills.py - turn series.json into gen_image.py batch jobs.

    python pipeline/plan_stills.py --series series/<slug>/series.json --work build/<slug> \
        --episode 1 --stage chars|setups|variants --out jobs.json
    /home/user/.venvs/fruti/bin/python pipeline/gen_image.py --batch jobs.json --skip-existing

Stages (run them in this order; look at the setups before paying for the variants):
  chars     one reference portrait per character             -> work/chars/<id>.png   (text-to-image)
  setups    the stills of the episode, conditioned on the     -> work/stills/<setup>.png
            character reference(s) so faces/outfits stay the same
  variants  pixel-aligned edits of each still for animation   -> work/stills/<setup>_mouth.png, _blink.png
            (if work/face_boxes.json has {"<setup>": [x0,y0,x1,y1]} only that face crop is edited: ~3x faster)
"""
import argparse
import json
import os

W, H = 576, 1024


def who(c):
    """Short unambiguous description of a character for edit prompts."""
    fruit = {"melocotón (durazno)": "peach"}.get(c["fruit"], c["fruit"])
    en = {"piña": "pineapple", "ciruela": "plum", "pera": "pear", "fresa": "strawberry", "limón": "lemon", "naranja": "orange",
          "plátano": "banana", "manzana": "apple", "uva": "grape", "mango": "mango", "sandía": "watermelon", "cereza": "cherry"}
    return f"the character with the {en.get(fruit, fruit)} head"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--series", required=True)
    ap.add_argument("--work", required=True)
    ap.add_argument("--episode", type=int, action="append", help="repeatable; default all")
    ap.add_argument("--stage", required=True, choices=["chars", "setups", "variants"])
    ap.add_argument("--only", action="append", default=[], help="restrict to these setup/character ids")
    ap.add_argument("--seed", type=int, default=7)
    ap.add_argument("--out", required=True)
    a = ap.parse_args()

    s = json.load(open(a.series))
    style = s.get("style_suffix_en", "").strip()
    chars = {c["id"]: c for c in s["characters"]}
    setups = {x["id"]: x for x in s["setups"]}
    eps = [e for e in s["episodes"] if not a.episode or int(e["number"]) in a.episode]
    used = []
    for e in eps:
        for sh in e["shots"]:
            if sh["setup"] not in used:
                used.append(sh["setup"])
    if a.only:
        used = [u for u in used if u in a.only] or used
    work = os.path.abspath(a.work)
    cdir, sdir = os.path.join(work, "chars"), os.path.join(work, "stills")
    jobs = []

    if a.stage == "chars":
        need = []
        for sid in used:
            for cid in setups[sid].get("characters") or []:
                if cid not in need:
                    need.append(cid)
        for cid in need:
            if a.only and cid not in a.only and not any(o in setups for o in a.only):
                continue
            c = chars[cid]
            prompt = (f"Character reference portrait, waist-up, facing the camera: {c['visual_en']}. Neutral calm expression, mouth closed, "
                      f"arms relaxed at the sides, standing in front of a plain soft warm-grey studio backdrop. {style}")
            jobs.append({"prompt": prompt, "out": os.path.join(cdir, cid + ".png"), "width": W, "height": H, "seed": a.seed})

    elif a.stage == "setups":
        for sid in used:
            su = setups[sid]
            cids = (su.get("characters") or [])[:2]
            refs = [os.path.join(cdir, c + ".png") for c in cids]
            prompt = su["image_prompt_en"].strip()
            if style and style[:40] not in prompt:
                prompt += " " + style
            if len(refs) == 1:
                prompt += " The character is exactly the one in the reference image: same head, same face, same outfit and accessory."
            elif len(refs) == 2:
                prompt += (f" The two characters are exactly the ones in the reference: {who(chars[cids[0]])} is the one in the left panel, "
                           f"{who(chars[cids[1]])} is the one in the right panel; same heads, faces, outfits and accessories.")
            job = {"prompt": prompt, "out": os.path.join(sdir, sid + ".png"), "width": W, "height": H, "seed": a.seed + int(sid.strip("s") or 0)}
            if refs:
                job["ref"] = refs
            jobs.append(job)

    else:  # variants
        keep = ("Keep the image exactly the same: same characters, same poses, same hands, same clothes, same camera, same background, "
                "same lighting, same colours. ")
        boxes_path = os.path.join(work, "face_boxes.json")
        boxes = json.load(open(boxes_path)) if os.path.exists(boxes_path) else {}
        for sid in used:
            su = setups[sid]
            base = os.path.join(sdir, sid + ".png")
            cids = su.get("characters") or []
            if not cids:
                continue
            extra = {"crop": boxes[sid]} if sid in boxes else {}
            spk = su.get("speaker")
            if spk:
                subj = who(chars[spk]) if len(cids) > 1 else "the character"
                jobs.append({"prompt": keep + f"Only change the mouth of {subj}: the mouth is now wide open as if speaking loudly mid-word, "
                             "showing the upper teeth and the tongue. Nothing else changes.",
                             "ref": base, "out": os.path.join(sdir, sid + "_mouth.png"), "width": W, "height": H, "seed": 42, **extra})
            if su.get("framing") != "wide":
                target = spk or cids[0]
                subj = who(chars[target]) if len(cids) > 1 else "the character"
                jobs.append({"prompt": keep + f"Only change the eyes of {subj}: both eyes are now fully closed, eyelids shut, as in the middle "
                             "of a blink. The mouth and everything else stay the same.",
                             "ref": base, "out": os.path.join(sdir, sid + "_blink.png"), "width": W, "height": H, "seed": 42, **extra})

    os.makedirs(os.path.dirname(os.path.abspath(a.out)), exist_ok=True)
    json.dump(jobs, open(a.out, "w"), ensure_ascii=False, indent=1)
    print(f"{len(jobs)} jobs -> {a.out}")
    for j in jobs:
        print("  ", os.path.basename(j["out"]), "(edit)" if j.get("ref") else "(t2i)")


if __name__ == "__main__":
    main()
