#!/usr/bin/env python
"""gen_image.py - local CPU text-to-image and reference-image editing for frutinovela stills.

Backend: OpenVINO GenAI + FLUX.2 klein 4B (4-step distilled, Apache-2.0), INT8 weights.
Everything runs on this machine; no remote API is called.

Run with the project venv:
    /home/user/.venvs/fruti/bin/python pipeline/gen_image.py --prompt "..." --out shot.png

Single image
    --prompt TEXT --out FILE [--width 576 --height 1024 --seed 42 --steps 4]
Edit / character consistency (FLUX.2 klein reference conditioning)
    --ref IMAGE            repeatable. One ref of the same size as the output gives a
                           pixel-aligned edit ("same image but mouth open").
                           Several refs are stitched side by side into ONE reference
                           canvas (this runtime accepts a single reference image), so
                           describe them in the prompt as "left panel" / "right panel".
    --align-to BASE        after an edit, paste ONLY the region that really changed
                           onto BASE (feathered mask). Use it for mouth / blink variants
                           so that swapping frames does not flicker outside the mouth.
Batch (model stays loaded, jobs rendered sequentially)
    --batch jobs.json      a list of jobs, or {"defaults": {...}, "jobs": [...]}.
                           Job keys: prompt, out, width, height, seed, steps,
                           ref (string or list), align_to, crop ([x0,y0,x1,y1] box of the
                           reference to edit: only that region is re-rendered, at up to
                           512 px, and pasted back; much faster for mouth/blink variants).
                           Text-only jobs are rendered first, then the jobs with refs
                           (in file order), because each kind needs its own pipeline
                           and only one fits in RAM. --keep-order disables this.
    --skip-existing        do not re-render jobs whose output file already exists.

One JSON line per finished job is printed on stdout (timings, peak RAM); progress
goes to stderr. Exit code is 1 if any job failed.
"""
import argparse
import gc
import json
import os
import sys
import time

# OpenVINO's Python tools can send usage telemetry; make sure nothing leaves this machine.
os.environ.setdefault("OPENVINO_TELEMETRY_OPTOUT", "1")

# --------------------------------------------------------------------------- config
CONFIG = {
    # OpenVINO IR export of FLUX.2 klein 4B (hf: OpenVINO/FLUX.2-klein-4B-int8-ov)
    "model_dir": os.environ.get("FRUTI_IMG_MODEL", "/home/user/models/FLUX.2-klein-4B-int8-ov"),
    "device": "CPU",
    "width": 576,            # 9:16; 720x1280 also works (about 1.7x slower)
    "height": 1024,
    "steps": 4,              # the model is distilled for 4 steps
    "seed": 42,
    "size_multiple": 16,     # FLUX.2 latent grid
    "crop_size": 512,        # edits with a "crop" box are rendered at most this big (fast: ~4x fewer tokens)
    # references bigger than this many pixels are downscaled (their tokens cost time)
    "ref_max_pixels": 576 * 1024,
    # RAM guards for jobs with --ref (measured on the 15 GB box):
    #  - 576x1024 output + 576x1024 ref (1.18 MP in total) peaks at 13.9 GB and works;
    #  - a 720x1280 output with a ref was killed by the kernel (out of memory) both with a
    #    720x1280 ref and with the ref shrunk to 400x704.
    # So edits above max_edit_output_pixels are refused instead of crashing the batch, and
    # the reference is downscaled when output + reference pixels exceed max_total_pixels.
    "max_edit_output_pixels": 576 * 1024,
    "max_total_pixels": int(os.environ.get("FRUTI_MAX_TOTAL_PIXELS", "1200000")),
    "min_ref_pixels": 200_000,
    # text appended to every prompt (leave empty to pass prompts untouched)
    "prompt_suffix": "",
    # --align-to mask: diff threshold (0-255), grow and feather radius in pixels
    "align_threshold": 28,
    "align_grow": 9,
    "align_feather": 5,
}
# -----------------------------------------------------------------------------------


def log(*a):
    print(*a, file=sys.stderr, flush=True)


def peak_rss_gb():
    try:
        for line in open("/proc/self/status"):
            if line.startswith("VmHWM"):
                return round(int(line.split()[1]) / 1e6, 2)
    except OSError:
        pass
    return None


def round_to(x, m):
    return max(m, int(round(x / m)) * m)


class Engine:
    """Holds ONE OpenVINO GenAI pipeline at a time (text2image or image2image).

    Both kinds use the same weights but this runtime cannot share them between two
    pipeline objects, and two copies do not fit in 15 GB, so we switch on demand.
    A switch costs roughly 5 s of load plus a slower first step.
    """

    def __init__(self, model_dir, device):
        self.model_dir, self.device = model_dir, device
        self.kind, self.pipe, self.static = None, None, False
        self.load_s = 0.0

    def get(self, kind, width, height):
        key = (kind, width, height)
        if self.kind == key:
            return self.pipe
        import openvino_genai as ov_genai
        if self.pipe is not None:
            self.pipe = None
            gc.collect()
        t = time.time()
        cls = ov_genai.Text2ImagePipeline if kind == "t2i" else ov_genai.Image2ImagePipeline
        try:
            # Static shapes: the CPU plugin plans memory once, which cuts RAM by about 3-4 GB
            # compared with dynamic shapes (needed to stay under the 14.3 GB limit of this box).
            pipe = cls(self.model_dir)
            pipe.reshape(1, height, width, pipe.get_generation_config().guidance_scale)
            pipe.compile(self.device)
            self.static = True
        except Exception as e:                                   # older runtime: dynamic shapes
            log(f"[gen_image] static reshape failed ({e!r}); using dynamic shapes")
            pipe = cls(self.model_dir, self.device)
            self.static = False
        self.pipe = pipe
        self.kind = key
        dt = time.time() - t
        self.load_s += dt
        log(f"[gen_image] loaded {kind} pipeline {width}x{height} in {dt:.1f}s")
        return self.pipe


def fit_canvas(im, w, h):
    """Letterbox an image into a w x h white canvas (used to give references the output size)."""
    from PIL import Image
    if im.size == (w, h):
        return im
    s = min(w / im.width, h / im.height)
    r = im.resize((max(1, round(im.width * s)), max(1, round(im.height * s))), Image.LANCZOS)
    canvas = Image.new("RGB", (w, h), (255, 255, 255))
    canvas.paste(r, ((w - r.width) // 2, (h - r.height) // 2))
    return canvas


def load_ref(path, out_w, out_h):
    from PIL import Image
    im = Image.open(path).convert("RGB")
    if im.size == (out_w, out_h):
        return im
    m = CONFIG["size_multiple"]
    w, h = im.size
    scale = min(1.0, (CONFIG["ref_max_pixels"] / float(w * h)) ** 0.5)
    nw, nh = round_to(w * scale, m), round_to(h * scale, m)
    if (nw, nh) != (w, h):
        im = im.resize((nw, nh), Image.LANCZOS)
    return im


def stitch_refs(images):
    """Several references -> one canvas, side by side, same height."""
    from PIL import Image
    m = CONFIG["size_multiple"]
    h = min(im.height for im in images)
    scaled = [im.resize((max(1, round(im.width * h / im.height)), h), Image.LANCZOS) for im in images]
    total_w = sum(im.width for im in scaled)
    scale = min(1.0, (1.5 * CONFIG["ref_max_pixels"] / float(total_w * h)) ** 0.5)
    cw, ch = round_to(total_w * scale, m), round_to(h * scale, m)
    canvas = Image.new("RGB", (total_w, h), (255, 255, 255))
    x = 0
    for im in scaled:
        canvas.paste(im, (x, 0))
        x += im.width
    return canvas.resize((cw, ch), Image.LANCZOS)


def composite_changed_region(base, edit):
    """Keep `base` everywhere except where `edit` really differs. Returns (image, bbox)."""
    import numpy as np
    from PIL import Image, ImageFilter
    a = np.asarray(base.convert("RGB")).astype(np.int16)
    b = np.asarray(edit.convert("RGB")).astype(np.int16)
    d = np.abs(a - b).max(axis=2).astype(np.uint8)
    blurred = np.asarray(Image.fromarray(d).filter(ImageFilter.GaussianBlur(3)))
    mask = Image.fromarray(((blurred > CONFIG["align_threshold"]) * 255).astype(np.uint8))
    mask = mask.filter(ImageFilter.MinFilter(3))                     # drop isolated specks
    if mask.getbbox() is None:
        return base.copy(), None
    mask = mask.filter(ImageFilter.MaxFilter(2 * CONFIG["align_grow"] + 1))
    mask = mask.filter(ImageFilter.GaussianBlur(CONFIG["align_feather"]))
    bbox = mask.point(lambda v: 255 if v > 8 else 0).getbbox()
    return Image.composite(edit.convert("RGB"), base.convert("RGB"), mask), bbox


def render(engine, job):
    import numpy as np
    import openvino as ov
    from PIL import Image
    from PIL.PngImagePlugin import PngInfo

    m = CONFIG["size_multiple"]
    width = round_to(int(job.get("width") or CONFIG["width"]), m)
    height = round_to(int(job.get("height") or CONFIG["height"]), m)
    steps = int(job.get("steps") or CONFIG["steps"])
    seed = int(job["seed"]) if job.get("seed") is not None else CONFIG["seed"]
    prompt = job["prompt"] + (" " + CONFIG["prompt_suffix"] if CONFIG["prompt_suffix"] else "")
    refs = job.get("ref") or []
    if isinstance(refs, str):
        refs = [refs]
    out = job["out"]

    crop = job.get("crop")                 # [x0, y0, x1, y1] in pixels of the (single) reference
    full_ref = None
    if crop and refs:
        full_ref = Image.open(refs[0]).convert("RGB")
        x0, y0, x1, y1 = [int(v) for v in crop]
        # Square box around the requested one, clamped to the frame, always rendered at the same
        # size: one compiled graph serves every variant of every setup.
        box = min(max(x1 - x0, y1 - y0), full_ref.width, full_ref.height)
        cx, cy = (x0 + x1) // 2, (y0 + y1) // 2
        x0 = min(max(0, cx - box // 2), full_ref.width - box)
        y0 = min(max(0, cy - box // 2), full_ref.height - box)
        crop = (x0, y0, x0 + box, y0 + box)
        x1, y1 = crop[2], crop[3]
        width = height = round_to(int(job.get("crop_size") or CONFIG["crop_size"]), m)

    t0 = time.time()
    pipe = engine.get("i2i" if refs else "t2i", width, height)
    step_t = []

    def on_step(step, num_steps, _latent):
        step_t.append(round(time.time() - t0, 1))
        log(f"[gen_image]   step {step + 1}/{num_steps}  {step_t[-1]}s")
        return False

    kw = dict(width=width, height=height, num_inference_steps=steps, rng_seed=seed, callback=on_step)
    if refs:
        if full_ref is not None:
            imgs = [full_ref.crop(crop).resize((width, height), Image.LANCZOS)]
        else:
            imgs = [load_ref(p, width, height) for p in refs]
        ref_img = imgs[0] if len(imgs) == 1 else stitch_refs(imgs)
        if engine.static:
            ref_img = fit_canvas(ref_img, width, height)      # static graph: reference = output size
        else:
            budget = max(CONFIG["min_ref_pixels"], CONFIG["max_total_pixels"] - width * height)
            if ref_img.width * ref_img.height > budget:
                sc = (budget / float(ref_img.width * ref_img.height)) ** 0.5
                ref_img = ref_img.resize((round_to(ref_img.width * sc, m), round_to(ref_img.height * sc, m)), Image.LANCZOS)
        tensor = ov.Tensor(np.array(ref_img, dtype=np.uint8)[None, ...])
        result = pipe.generate(prompt, tensor, **kw)
    else:
        result = pipe.generate(prompt, **kw)
    image = Image.fromarray(result.data[0])

    if full_ref is not None:               # paste the edited crop back into the full frame
        x0, y0, x1, y1 = crop
        patch = image.resize((x1 - x0, y1 - y0), Image.LANCZOS)
        patch, _ = composite_changed_region(full_ref.crop(crop), patch)
        image = full_ref.copy()
        image.paste(patch, (x0, y0))
    info = {"out": out, "width": image.width, "height": image.height, "seed": seed, "steps": steps, "refs": refs}
    if crop:
        info["crop"] = list(crop)
    if refs:
        info["ref_size"] = list(ref_img.size)
    if job.get("align_to") and full_ref is None:
        base = Image.open(job["align_to"]).convert("RGB")
        if base.size != image.size:
            raise ValueError(f"align_to image is {base.size}, output is {image.size}; they must match")
        image, bbox = composite_changed_region(base, image)
        info["align_to"] = job["align_to"]
        info["changed_bbox_xyxy"] = list(bbox) if bbox else None

    os.makedirs(os.path.dirname(os.path.abspath(out)), exist_ok=True)
    meta = PngInfo()
    meta.add_text("fruti", json.dumps({"prompt": prompt, **info}))
    image.save(out, pnginfo=meta)
    info["seconds"] = round(time.time() - t0, 1)
    info["step_seconds"] = step_t
    info["peak_rss_gb"] = peak_rss_gb()
    return info


def parse_args():
    ap = argparse.ArgumentParser(description="Local FLUX.2 klein image generation / editing (OpenVINO, CPU).")
    ap.add_argument("--prompt")
    ap.add_argument("--out")
    ap.add_argument("--width", type=int)
    ap.add_argument("--height", type=int)
    ap.add_argument("--seed", type=int)
    ap.add_argument("--steps", type=int)
    ap.add_argument("--ref", action="append", default=[], help="reference image (repeatable)")
    ap.add_argument("--align-to", help="paste only the changed region onto this base image")
    ap.add_argument("--batch", help="JSON file with jobs; the model is loaded once")
    ap.add_argument("--keep-order", action="store_true", help="batch: do not render text-only jobs first")
    ap.add_argument("--skip-existing", action="store_true", help="skip jobs whose output exists")
    ap.add_argument("--model-dir", default=CONFIG["model_dir"])
    ap.add_argument("--device", default=CONFIG["device"])
    return ap.parse_args()


def main():
    a = parse_args()
    cli = {k: v for k, v in dict(width=a.width, height=a.height, seed=a.seed, steps=a.steps).items() if v is not None}
    if a.batch:
        data = json.load(open(a.batch))
        defaults, jobs = ({}, data) if isinstance(data, list) else (data.get("defaults", {}), data["jobs"])
        jobs = [{**defaults, **cli, **j} for j in jobs]          # job > command line > defaults
        if not a.keep_order:
            jobs = [j for j in jobs if not j.get("ref")] + [j for j in jobs if j.get("ref")]
    else:
        if not a.prompt or not a.out:
            sys.exit("need --prompt and --out, or --batch FILE")
        jobs = [{"prompt": a.prompt, "out": a.out, "ref": a.ref, "align_to": a.align_to, **cli}]
    for j in jobs:
        if not j.get("prompt") or not j.get("out"):
            sys.exit(f"job without prompt/out: {j}")
    if not os.path.isdir(a.model_dir):
        sys.exit(f"model dir not found: {a.model_dir} (set CONFIG['model_dir'] or FRUTI_IMG_MODEL)")

    engine = Engine(a.model_dir, a.device)
    t_all, failed, done = time.time(), 0, 0
    for i, job in enumerate(jobs, 1):
        if a.skip_existing and os.path.exists(job["out"]):
            log(f"[gen_image] {i}/{len(jobs)} skip existing {job['out']}")
            continue
        log(f"[gen_image] {i}/{len(jobs)} -> {job['out']}")
        try:
            info = render(engine, job)
            done += 1
            print(json.dumps(info), flush=True)
        except Exception as e:                                    # keep the batch going
            failed += 1
            log(f"[gen_image] FAILED {job['out']}: {e!r}")
            print(json.dumps({"out": job["out"], "error": repr(e)}), flush=True)
    log(f"[gen_image] {done} rendered, {failed} failed, {time.time() - t_all:.0f}s total "
        f"(model load {engine.load_s:.0f}s, peak RSS {peak_rss_gb()} GB)")
    sys.exit(1 if failed else 0)


if __name__ == "__main__":
    main()
