#!/usr/bin/env python
"""animate.py - make a still fruit character talk, blink and breathe (CPU only).

A "setup" is one generated still plus optional pixel-aligned variants of the same still
(mouth open, eyes closed) made with gen_image.py --ref. This module:

  * upscales the stills to a 1152x2048 working size (pipeline/upscale.py),
  * finds the mouth / eye regions from the difference between base and variant,
  * estimates a depth map (Depth Anything V2 small, ONNX) for a 2.5D parallax camera,
  * renders frames: mouth openness follows the voice envelope (classic limited animation,
    4 mouth positions, held on twos), natural blinks, slow push-in / pan, depth sway,
    a small head bob on stressed syllables, optional punch / shake / flash accents.

Rendering is driven from build_episode.py; run this file directly for a quick test clip:

    python pipeline/animate.py --base a.png --mouth a_open.png --blink a_blink.png \
        --wav line.wav --out test.mp4
"""
import hashlib
import json
import math
import os
import subprocess

import cv2
import numpy as np
from PIL import Image

WORK_W, WORK_H = 1152, 2048          # working canvas (stills are upscaled to this)
OUT_W, OUT_H = 1080, 1920            # final frame
FPS = 30
DEPTH_MODEL = os.environ.get("FRUTI_DEPTH", "/home/user/models/depth/model.onnx")
MOUTH_LEVELS = (0.0, 0.38, 0.7, 1.0)  # closed, slightly open, open, wide
MOUTH_ANCHOR = 0.36                   # where (0=top,1=bottom) of the mouth box the lips part

cv2.setNumThreads(int(os.environ.get("FRUTI_THREADS", "4")))


# ----------------------------------------------------------------------------- helpers
def _ease(u):
    u = min(1.0, max(0.0, u))
    return u * u * (3 - 2 * u)


def _load_rgb(path):
    return np.asarray(Image.open(path).convert("RGB"))


def _changed_mask(base_lo, var_lo, keep=2, thr=24):
    """Soft mask (float32 0..1, low-res) of the region where var really differs from base."""
    d = np.abs(base_lo.astype(np.int16) - var_lo.astype(np.int16)).max(axis=2).astype(np.uint8)
    d = cv2.GaussianBlur(d, (0, 0), 2.5)
    m = (d > thr).astype(np.uint8)
    m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
    n, lab, stats, _ = cv2.connectedComponentsWithStats(m, connectivity=8)
    if n <= 1:
        return None, None
    areas = stats[1:, cv2.CC_STAT_AREA]
    order = np.argsort(-areas)
    big = areas[order[0]]
    sel = np.zeros_like(m)
    for k in order[:keep]:
        if areas[k] >= 0.12 * big:
            sel[lab == k + 1] = 1
    # also keep small blobs that sit inside the bounding box of the selected ones
    ys, xs = np.where(sel > 0)
    y0, y1, x0, x1 = ys.min(), ys.max(), xs.min(), xs.max()
    pad = 6
    box = np.zeros_like(m)
    box[max(0, y0 - pad): y1 + pad + 1, max(0, x0 - pad): x1 + pad + 1] = 1
    sel = np.maximum(sel, m * box)
    sel = cv2.dilate(sel, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (15, 15)))
    soft = cv2.GaussianBlur(sel.astype(np.float32), (0, 0), 3.5)
    ys, xs = np.where(soft > 0.02)
    bbox = (int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1)
    return soft, bbox


def estimate_depth(img_rgb):
    """Relative depth, float32 0..1 (1 = near), same size as img_rgb."""
    import onnxruntime as ort
    so = ort.SessionOptions()
    so.intra_op_num_threads = int(os.environ.get("FRUTI_THREADS", "4"))
    s = ort.InferenceSession(DEPTH_MODEL, so, providers=["CPUExecutionProvider"])
    h, w, _ = img_rgb.shape
    scale = 518.0 / min(h, w)
    nh, nw = int(round(h * scale / 14)) * 14, int(round(w * scale / 14)) * 14
    x = cv2.resize(img_rgb, (nw, nh), interpolation=cv2.INTER_CUBIC).astype(np.float32) / 255.0
    x = (x - np.array([0.485, 0.456, 0.406], np.float32)) / np.array([0.229, 0.224, 0.225], np.float32)
    d = s.run(None, {s.get_inputs()[0].name: x.transpose(2, 0, 1)[None]})[0]
    d = np.squeeze(d).astype(np.float32)
    d = (d - d.min()) / max(1e-6, float(d.max() - d.min()))
    return cv2.resize(d, (w, h), interpolation=cv2.INTER_CUBIC)


# ------------------------------------------------------------------------------- setup
class Setup:
    """A still with its variants, prepared for animation (results cached on disk)."""

    def __init__(self, base, mouth=None, blink=None, cache_dir=None):
        from upscale import upscale_to
        self.name = os.path.splitext(os.path.basename(base))[0]
        cache_dir = cache_dir or os.path.join(os.path.dirname(os.path.abspath(base)), "_cache")
        os.makedirs(cache_dir, exist_ok=True)

        def cached_up(path):
            st = os.stat(path)
            key = hashlib.md5(f"{os.path.abspath(path)}:{st.st_size}:{int(st.st_mtime)}".encode()).hexdigest()[:10]
            out = os.path.join(cache_dir, f"{os.path.splitext(os.path.basename(path))[0]}_{key}_up.png")
            if not os.path.exists(out):
                upscale_to(Image.open(path).convert("RGB"), (WORK_W, WORK_H)).save(out)
            return _load_rgb(out), key

        base_lo = _load_rgb(base)
        self.base, key = cached_up(base)
        dpath = os.path.join(cache_dir, f"{self.name}_{key}_depth.npy")
        if os.path.exists(dpath):
            depth = np.load(dpath)
        else:
            depth = estimate_depth(base_lo)
            np.save(dpath, depth.astype(np.float16))
        depth = cv2.resize(depth.astype(np.float32), (WORK_W, WORK_H), interpolation=cv2.INTER_CUBIC)
        self.depth = cv2.GaussianBlur(np.clip(depth, 0, 1), (0, 0), 7)

        self.mouth = self.blink = None
        self.mouth_box = self.blink_box = None
        self.mouth_patches = []
        sx, sy = WORK_W / base_lo.shape[1], WORK_H / base_lo.shape[0]

        def prep(variant, keep):
            var_lo = _load_rgb(variant)
            if var_lo.shape != base_lo.shape:
                var_lo = cv2.resize(var_lo, (base_lo.shape[1], base_lo.shape[0]), interpolation=cv2.INTER_AREA)
            soft, bbox = _changed_mask(base_lo, var_lo, keep=keep)
            if soft is None:
                return None
            var_up, _ = cached_up(variant)
            mask = cv2.resize(soft, (WORK_W, WORK_H), interpolation=cv2.INTER_LINEAR)
            x0, y0, x1, y1 = bbox
            box = (int(x0 * sx), int(y0 * sy), min(WORK_W, int(math.ceil(x1 * sx))), min(WORK_H, int(math.ceil(y1 * sy))))
            return var_up, mask, box

        if mouth and os.path.exists(mouth):
            r = prep(mouth, keep=1)
            if r:
                var, mask, (x0, y0, x1, y1) = r
                self.mouth_box = (x0, y0, x1, y1)
                b = self.base[y0:y1, x0:x1].astype(np.float32)
                o = var[y0:y1, x0:x1].astype(np.float32)
                m = mask[y0:y1, x0:x1][..., None]
                h, w = b.shape[:2]
                self.mouth_patches = [None]
                for lv in MOUTH_LEVELS[1:]:
                    f = 0.42 + 0.58 * lv                       # vertical size of the opening
                    nh = max(2, int(round(h * f)))
                    top = int(round(MOUTH_ANCHOR * (h - nh)))
                    oo = cv2.resize(o, (w, nh), interpolation=cv2.INTER_AREA)
                    mm = cv2.resize(m[..., 0], (w, nh), interpolation=cv2.INTER_AREA)[..., None]
                    patch = b.copy()
                    patch[top: top + nh] = b[top: top + nh] * (1 - mm) + oo * mm
                    self.mouth_patches.append(np.clip(patch, 0, 255).astype(np.uint8))
                self.mouth = True
        if blink and os.path.exists(blink):
            r = prep(blink, keep=2)
            if r:
                var, mask, (x0, y0, x1, y1) = r
                self.blink_box = (x0, y0, x1, y1)
                self.blink_base = self.base[y0:y1, x0:x1].astype(np.float32)
                self.blink_var = var[y0:y1, x0:x1].astype(np.float32)
                self.blink_mask = mask[y0:y1, x0:x1][..., None]
                self.blink = True

    # where the face is (work coords); falls back to the upper-middle of the frame
    def face_center(self):
        if self.mouth_box:
            x0, y0, x1, y1 = self.mouth_box
            return ((x0 + x1) / 2.0, (y0 + y1) / 2.0 - 0.9 * (x1 - x0))
        if self.blink_box:
            x0, y0, x1, y1 = self.blink_box
            return ((x0 + x1) / 2.0, (y0 + y1) / 2.0 + 0.2 * (x1 - x0))
        return (WORK_W / 2.0, WORK_H * 0.38)

    def compose(self, mouth_level=0, blink=0.0):
        """Working-size frame with the given mouth position (index) and eyelid amount 0..1."""
        if (not mouth_level or not self.mouth) and (blink <= 0 or not self.blink):
            return self.base
        img = self.base.copy()
        if blink > 0 and self.blink:
            x0, y0, x1, y1 = self.blink_box
            if blink >= 0.99:
                a = self.blink_mask
            else:
                # the eyelid comes down from the top: soft horizontal wipe instead of a dissolve
                h = y1 - y0
                edge = (np.arange(h, dtype=np.float32)[:, None, None] - blink * 1.15 * h) / (0.12 * h)
                a = self.blink_mask * np.clip(0.5 - edge, 0, 1)
            img[y0:y1, x0:x1] = (self.blink_base * (1 - a) + self.blink_var * a).astype(np.uint8)
        if mouth_level and self.mouth:
            x0, y0, x1, y1 = self.mouth_box
            img[y0:y1, x0:x1] = self.mouth_patches[mouth_level]
        return img


# ------------------------------------------------------------------------------- audio
def voice_envelope(wav_path, fps=FPS):
    """RMS envelope of a wav, one value per video frame, normalised to roughly 0..1."""
    import soundfile as sf
    y, sr = sf.read(wav_path, dtype="float32", always_2d=True)
    y = y.mean(axis=1)
    hop = sr / fps
    n = int(math.ceil(len(y) / hop))
    win = int(hop * 1.5)
    env = np.zeros(n, np.float32)
    for i in range(n):
        c = int(i * hop + hop / 2)
        seg = y[max(0, c - win // 2): c + win // 2]
        if len(seg):
            env[i] = float(np.sqrt(np.mean(seg * seg)))
    ref = np.percentile(env[env > 1e-4], 92) if np.any(env > 1e-4) else 1.0
    return np.clip(env / max(ref, 1e-5), 0, 1.4), len(y) / sr


def mouth_track(env, n_frames, start_frame, words=None, fps=FPS):
    """Mouth position index per frame (0..3), from the voice envelope, held on twos."""
    lv = np.zeros(n_frames, np.int32)
    if env is None or len(env) == 0:
        return lv
    e = np.zeros(n_frames, np.float32)
    a, b = start_frame, min(n_frames, start_frame + len(env))
    if b > a:
        e[a:b] = env[: b - a]
    # syllable emphasis: envelope relative to its slow average
    k = 9
    slow = np.convolve(e, np.ones(k, np.float32) / k, mode="same")
    op = np.clip(0.62 * e ** 0.7 + 0.9 * (e - slow) + 0.08, 0, 1)
    op[e < 0.10] = 0
    if words:
        speak = np.zeros(n_frames, bool)
        for w in words:
            i0 = int((w["start"] - 0.04) * fps) + start_frame
            i1 = int(math.ceil((w["end"] + 0.03) * fps)) + start_frame
            speak[max(0, i0): max(0, i1)] = True
        op[~speak] = 0
    th = (0.10, 0.34, 0.60)
    prev = 0
    for i in range(0, n_frames, 2):
        v = float(op[i: i + 2].max())
        cur = 0 if v < th[0] else 1 if v < th[1] else 2 if v < th[2] else 3
        if cur == prev and cur >= 2 and i >= 2 and lv[i - 2] == cur:
            cur -= 1                      # never hold a wide mouth for 3 positions in a row
        lv[i: i + 2] = cur
        prev = cur
    return lv


def blink_track(n_frames, rng, fps=FPS):
    """Eyelid amount 0..1 per frame with natural, slightly irregular blinks."""
    b = np.zeros(n_frames, np.float32)
    shape = (0.55, 1.0, 1.0, 0.6, 0.2)
    t = rng.uniform(0.7, 1.8)
    while t * fps < n_frames - 3:
        i = int(t * fps)
        for j, v in enumerate(shape):
            if i + j < n_frames:
                b[i + j] = v
        if rng.random() < 0.18:           # occasional double blink
            for j, v in enumerate(shape):
                if i + 8 + j < n_frames:
                    b[i + 8 + j] = v
        t += rng.uniform(2.4, 4.6)
    return b


# ------------------------------------------------------------------------------ camera
class Camera:
    """Slow move over the working canvas + 2.5D depth sway. All in working-canvas pixels."""

    def __init__(self, setup, move="push", zoom=1.0, focus="auto", amount=1.0, seed=0):
        rng = np.random.default_rng(seed)
        fx, fy = setup.face_center()
        self.focus = (WORK_W / 2.0, WORK_H / 2.0) if focus == "center" else (fx, fy)
        base = max(1.04, zoom)
        d = 0.075 * amount
        if move == "pull":
            self.z0, self.z1 = base + d, base
        elif move == "static":
            self.z0 = self.z1 = base + 0.02
        else:
            self.z0, self.z1 = base, base + d
        self.dx0 = self.dx1 = 0.0
        if move == "pan_left":
            self.dx0, self.dx1 = 14 * amount, -14 * amount
            self.z0 = self.z1 = base + 0.05
        elif move == "pan_right":
            self.dx0, self.dx1 = -14 * amount, 14 * amount
            self.z0 = self.z1 = base + 0.05
        self.ph = rng.uniform(0, 2 * math.pi, 3)
        self.freq = rng.uniform(0.10, 0.17, 2)
        self.shake_seed = int(rng.integers(1 << 30))
        yy, xx = np.mgrid[0:OUT_H, 0:OUT_W].astype(np.float32)
        self.u = xx - OUT_W / 2.0
        self.v = yy - OUT_H / 2.0
        self.k = OUT_W / float(WORK_W)

    def frame(self, setup, img, t, dur, bob=0.0, punch=0.0, shake=0.0):
        """Render the working-size `img` through the camera at time t (seconds) -> OUT frame."""
        u = _ease(t / max(dur, 1e-3))
        z = (self.z0 + (self.z1 - self.z0) * u) * (1.0 + punch)
        s = 1.0 / (self.k * z)                       # working px per output px
        half_w, half_h = OUT_W / 2.0 * s, OUT_H / 2.0 * s
        # blend from canvas centre towards the face as we zoom in
        w = min(1.0, max(0.0, (z - 1.0) / 0.25))
        cx = WORK_W / 2.0 * (1 - w) + self.focus[0] * w + self.dx0 + (self.dx1 - self.dx0) * u
        cy = WORK_H / 2.0 * (1 - w) + (self.focus[1] + 0.10 * WORK_H * (1 - 1 / z)) * w
        if shake > 0:
            r = np.random.default_rng(self.shake_seed + int(t * 60))
            cx += float(r.uniform(-1, 1)) * shake
            cy += float(r.uniform(-1, 1)) * shake
        m = 9.0                                      # margin kept for the parallax sway
        cx = min(max(cx, half_w + m), WORK_W - half_w - m) if WORK_W - 2 * half_w > 2 * m else WORK_W / 2.0
        cy = min(max(cy, half_h + m), WORK_H - half_h - m) if WORK_H - 2 * half_h > 2 * m else WORK_H / 2.0
        M = np.array([[s, 0, cx - OUT_W / 2.0 * s], [0, s, cy - OUT_H / 2.0 * s]], np.float32)
        flags = cv2.INTER_LINEAR | cv2.WARP_INVERSE_MAP
        d = cv2.warpAffine(setup.depth, M, (OUT_W, OUT_H), flags=flags, borderMode=cv2.BORDER_REPLICATE)
        ax = 6.0 * math.sin(2 * math.pi * self.freq[0] * t + self.ph[0])
        ay = 3.5 * math.sin(2 * math.pi * self.freq[1] * t + self.ph[1]) + 2.0 * math.sin(2 * math.pi * 0.27 * t + self.ph[2])
        # near things move with the sway; the head bobs a little on stressed syllables
        ramp = np.clip(1.0 - (cy + self.v * s) / WORK_H, 0, 1)
        map_x = cx + self.u * s + d * ax
        map_y = cy + self.v * s + d * (ay + bob * ramp)
        return cv2.remap(img, map_x, map_y, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT_101)


# -------------------------------------------------------------------------------- shot
class Shot:
    """One shot: a setup, a duration, optionally a voice line that moves the mouth."""

    def __init__(self, setup, duration, wav=None, words=None, voice_start=0.15, animate_mouth=True,
                 move="push", zoom=1.0, amount=1.0, fx=(), seed=0, focus="auto"):
        self.setup = setup
        self.n = max(1, int(round(duration * FPS)))
        self.duration = self.n / FPS
        rng = np.random.default_rng(seed)
        self.cam = Camera(setup, move=move, zoom=zoom, amount=amount, seed=seed, focus=focus)
        env = None
        if wav:
            env, _ = voice_envelope(wav)
        sf = int(round(voice_start * FPS))
        self.mouth = mouth_track(env, self.n, sf, words) if (wav and animate_mouth and setup.mouth) else np.zeros(self.n, np.int32)
        self.blink = blink_track(self.n, rng) if setup.blink else np.zeros(self.n, np.float32)
        # head bob: smoothed envelope
        bob = np.zeros(self.n, np.float32)
        if env is not None and animate_mouth:
            b = min(self.n, sf + len(env))
            if b > sf:
                bob[sf:b] = env[: b - sf]
            bob = np.convolve(bob, np.hanning(9) / np.hanning(9).sum(), mode="same")
        self.bob = -5.0 * np.clip(bob, 0, 1.2)
        self.fx = set(fx)

    def frame(self, i):
        t = i / FPS
        punch = 0.05 * math.exp(-t / 0.10) if "punch" in self.fx else 0.0
        shake = 9.0 * math.exp(-t / 0.18) if "shake" in self.fx else 0.0
        img = self.setup.compose(int(self.mouth[i]), float(self.blink[i]))
        f = self.cam.frame(self.setup, img, t, self.duration, bob=float(self.bob[i]), punch=punch, shake=shake)
        if "flash" in self.fx and t < 0.2:
            a = 0.8 * (1 - t / 0.2) ** 2
            f = cv2.addWeighted(f, 1 - a, np.full_like(f, 255), a, 0)
        return f


# ------------------------------------------------------------------------------ output
class VideoWriter:
    """Pipes RGB frames to ffmpeg (H.264, yuv420p)."""

    def __init__(self, path, fps=FPS, size=(OUT_W, OUT_H), crf=17, preset="medium"):
        self.p = subprocess.Popen(
            ["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24",
             "-s", f"{size[0]}x{size[1]}", "-r", str(fps), "-i", "-", "-an",
             "-c:v", "libx264", "-preset", preset, "-crf", str(crf), "-pix_fmt", "yuv420p",
             "-profile:v", "high", "-movflags", "+faststart", path],
            stdin=subprocess.PIPE)

    def write(self, frame):
        self.p.stdin.write(np.ascontiguousarray(frame).tobytes())

    def close(self):
        self.p.stdin.close()
        if self.p.wait() != 0:
            raise RuntimeError("ffmpeg failed")


def main():
    import argparse
    ap = argparse.ArgumentParser(description="Render one talking test shot.")
    ap.add_argument("--base", required=True)
    ap.add_argument("--mouth")
    ap.add_argument("--blink")
    ap.add_argument("--wav")
    ap.add_argument("--words", help="JSON list of {w,start,end}")
    ap.add_argument("--seconds", type=float)
    ap.add_argument("--move", default="push")
    ap.add_argument("--zoom", type=float, default=1.0)
    ap.add_argument("--out", required=True)
    a = ap.parse_args()
    setup = Setup(a.base, a.mouth, a.blink)
    dur = a.seconds
    if a.wav and not dur:
        dur = voice_envelope(a.wav)[1] + 0.6
    words = json.load(open(a.words)) if a.words else None
    shot = Shot(setup, dur or 4.0, wav=a.wav, words=words, move=a.move, zoom=a.zoom)
    silent = a.out + ".silent.mp4"
    vw = VideoWriter(silent if a.wav else a.out)
    for i in range(shot.n):
        vw.write(shot.frame(i))
    vw.close()
    if a.wav:
        subprocess.check_call(["ffmpeg", "-y", "-loglevel", "error", "-i", silent, "-itsoffset", "0.15", "-i", a.wav,
                               "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-shortest", a.out])
        os.remove(silent)


if __name__ == "__main__":
    import sys
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    main()
else:
    import sys
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
