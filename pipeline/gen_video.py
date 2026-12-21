#!/usr/bin/env python
"""gen_video.py - local image-to-video (LTX-Video, OpenVINO GenAI, CPU): animates a still for 2-4 seconds.

    /home/user/.venvs/fruti/bin/python pipeline/gen_video.py --image still.png --prompt "..." --out clip.mp4
    /home/user/.venvs/fruti/bin/python pipeline/gen_video.py --batch jobs.json --skip-existing

Job keys: image, prompt, out, width (512), height (896), frames (49; must be 8k+1), steps (25),
guidance (3.0), seed (42), negative, fps (24), degrade (28), taylorseer (true).

degrade: the still is passed through one frame of H.264 at this CRF before it is used. The model was
trained on video frames; a perfectly clean render tends to give a frozen or collapsing clip.
taylorseer: reuse transformer outputs between steps (about 1.7x faster denoising).

The still is centre-cropped / resized to width x height (multiples of 32) and used as the first frame.
The pipeline is compiled with static shapes (one compile per distinct frames/size/guidance), which keeps
RAM around 10 GB; jobs are sorted so that each shape is compiled once.
"""
import argparse
import json
import os
import subprocess
import sys
import time

import numpy as np

MODEL = os.environ.get("FRUTI_VIDEO_MODEL", "/home/user/models/LTX-Video-int8-ov")
NEGATIVE = ("worst quality, inconsistent motion, blurry, jittery, distorted, static, motionless, frozen, still image, morphing, "
            "deformed face, melting, extra limbs, scene cut, text, subtitles, watermark")
MAX_TOKENS = 256            # T5 tokens kept from the prompt (the pipeline default of 128 truncates long motion prompts)
DEFAULTS = dict(width=512, height=896, frames=49, steps=25, guidance=3.0, seed=42, fps=24, degrade=28)


def video_frame(im, crf):
    """Round-trip an image through one H.264 frame so that it looks like a frame of a real video."""
    import io
    from PIL import Image
    if not crf:
        return im
    w, h = im.size
    enc = subprocess.run(["ffmpeg", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{w}x{h}", "-i", "-",
                          "-frames:v", "1", "-c:v", "libx264", "-crf", str(crf), "-pix_fmt", "yuv420p", "-f", "matroska", "-"],
                         input=im.tobytes(), capture_output=True, check=True).stdout
    dec = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", "-", "-frames:v", "1", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"],
                         input=enc, capture_output=True, check=True).stdout
    return Image.frombytes("RGB", (w, h), dec)


def log(*a):
    print(*a, file=sys.stderr, flush=True)


class Engine:
    def __init__(self, model=MODEL, device="CPU"):
        self.model, self.device = model, device
        self.key, self.pipe = None, None

    def get(self, frames, height, width, guidance):
        import openvino_genai as g
        key = (frames, height, width, guidance > 1.0)
        if key != self.key:
            self.pipe = None
            t = time.time()
            pipe = g.Image2VideoPipeline(self.model)
            cfg = pipe.get_generation_config()
            cfg.max_sequence_length = MAX_TOKENS                 # must be set before the static reshape
            pipe.set_generation_config(cfg)
            pipe.reshape(1, frames, height, width, guidance)
            pipe.compile(self.device)
            self.pipe, self.key = pipe, key
            log(f"[gen_video] compiled {width}x{height} x{frames} frames in {time.time() - t:.1f}s")
        return self.pipe


def fit(im, w, h):
    from PIL import Image
    s = max(w / im.width, h / im.height)
    im = im.resize((max(w, round(im.width * s)), max(h, round(im.height * s))), Image.LANCZOS)
    l, t = (im.width - w) // 2, (im.height - h) // 2
    return im.crop((l, t, l + w, t + h))


def write_mp4(frames, path, fps):
    os.makedirs(os.path.dirname(os.path.abspath(path)), exist_ok=True)
    h, w = frames.shape[1:3]
    p = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{w}x{h}",
                          "-r", str(fps), "-i", "-", "-c:v", "libx264", "-preset", "medium", "-crf", "10",
                          "-pix_fmt", "yuv420p", path], stdin=subprocess.PIPE)
    p.stdin.write(np.ascontiguousarray(frames).tobytes())
    p.stdin.close()
    if p.wait() != 0:
        raise RuntimeError("ffmpeg failed")


def render(engine, job):
    import openvino as ov
    import openvino_genai as g
    from PIL import Image
    j = {**DEFAULTS, **{k: v for k, v in job.items() if v is not None}}
    w, h, n = int(j["width"]) // 32 * 32, int(j["height"]) // 32 * 32, int(j["frames"])
    n = (n - 1) // 8 * 8 + 1
    t0 = time.time()
    pipe = engine.get(n, h, w, float(j["guidance"]))
    im = video_frame(fit(Image.open(j["image"]).convert("RGB"), w, h), int(j.get("degrade") or 0))
    kw = dict(height=h, width=w, num_frames=n, num_inference_steps=int(j["steps"]), guidance_scale=float(j["guidance"]),
              frame_rate=int(j["fps"]), max_sequence_length=MAX_TOKENS, negative_prompt=j.get("negative") or NEGATIVE,
              generator=g.CppStdGenerator(int(j["seed"])))
    if j.get("taylorseer", True) and int(j["steps"]) >= 12:
        kw["taylorseer_config"] = g.TaylorSeerCacheConfig()
    res = pipe.generate(ov.Tensor(np.asarray(im, dtype=np.uint8)[None]), j["prompt"], **kw)
    v = np.array(res.video.data)
    v = v[0] if v.ndim == 5 else v
    write_mp4(v, j["out"], int(j["fps"]))
    idx = np.linspace(0, len(v) - 1, 6).round().astype(int)                 # contact sheet for a quick look
    Image.fromarray(np.concatenate([v[i] for i in idx], axis=1)).save(j["out"][:-4] + "_sheet.jpg", quality=88)
    return {"out": j["out"], "frames": int(len(v)), "size": [w, h], "seed": int(j["seed"]), "steps": int(j["steps"]),
            "seconds": round(time.time() - t0, 1)}


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--batch")
    ap.add_argument("--image")
    ap.add_argument("--prompt")
    ap.add_argument("--out")
    for k, v in DEFAULTS.items():
        ap.add_argument("--" + k, type=type(v), default=None)
    ap.add_argument("--skip-existing", action="store_true")
    a = ap.parse_args()
    if a.batch:
        jobs = json.load(open(a.batch))
    else:
        jobs = [{"image": a.image, "prompt": a.prompt, "out": a.out, **{k: getattr(a, k) for k in DEFAULTS}}]
    todo = [j for j in jobs if not (a.skip_existing and os.path.exists(j["out"]))]
    log(f"[gen_video] {len(todo)} clips to render ({len(jobs) - len(todo)} already done)")
    key = lambda j: (int(j.get("frames") or DEFAULTS["frames"]), int(j.get("height") or DEFAULTS["height"]),
                     int(j.get("width") or DEFAULTS["width"]))
    order = sorted(range(len(todo)), key=lambda i: (key(todo[i]), i))
    engine, results, t0, failed = Engine(), [], time.time(), 0
    for k, i in enumerate(order):
        j = todo[i]
        log(f"[gen_video] {k + 1}/{len(todo)} -> {j['out']}")
        try:
            r = render(engine, j)
            results.append(r)
            log(f"[gen_video]   done in {r['seconds']}s")
        except Exception as e:                                         # keep going: one bad clip must not stop the batch
            failed += 1
            log(f"[gen_video]   FAILED: {e!r}")
    log(f"[gen_video] {len(results)} rendered, {failed} failed, {time.time() - t0:.0f}s total")
    print(json.dumps(results, indent=1))
    sys.exit(1 if failed else 0)


if __name__ == "__main__":
    main()
