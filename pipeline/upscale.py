#!/usr/bin/env python
"""upscale.py - 4x ESRGAN-type upscaling on CPU (ONNX, fixed 128x128 tiles) + resize to a target size.

Used to take the 576x1024 stills from gen_image.py to a crisp 1152x2048 working size
(a little larger than 1080x1920 so the camera can move without showing borders).

    python pipeline/upscale.py in.png out.png [--size 1152x2048]

Mouth/blink variants are upscaled with the same deterministic tiling, so the parts that
are identical in two aligned stills stay identical after upscaling.
"""
import argparse
import os

import numpy as np
from PIL import Image

MODEL = os.environ.get("FRUTI_UPSCALER", "/home/user/models/upscaler/onnx/model.onnx")
TILE = 128      # the ONNX graph has a fixed 128x128 input
PAD = 12        # context border thrown away on each side of a tile
SCALE = 4

_session = None


def _sess():
    global _session
    if _session is None:
        import onnxruntime as ort
        so = ort.SessionOptions()
        so.intra_op_num_threads = int(os.environ.get("FRUTI_THREADS", "4"))
        _session = ort.InferenceSession(MODEL, so, providers=["CPUExecutionProvider"])
    return _session


def upscale4x(img: Image.Image) -> Image.Image:
    """Tiled 4x upscale of an RGB image."""
    s = _sess()
    name = s.get_inputs()[0].name
    a = np.asarray(img.convert("RGB")).astype(np.float32) / 255.0
    h, w, _ = a.shape
    core = TILE - 2 * PAD
    ny, nx = -(-h // core), -(-w // core)
    # reflect-pad so that every tile has a full context border
    ap = np.pad(a, ((PAD, ny * core - h + PAD), (PAD, nx * core - w + PAD), (0, 0)), mode="reflect")
    out = np.zeros((ny * core * SCALE, nx * core * SCALE, 3), np.float32)
    for iy in range(ny):
        for ix in range(nx):
            t = ap[iy * core: iy * core + TILE, ix * core: ix * core + TILE]
            y = s.run(None, {name: t.transpose(2, 0, 1)[None]})[0][0].transpose(1, 2, 0)
            c = y[PAD * SCALE: (PAD + core) * SCALE, PAD * SCALE: (PAD + core) * SCALE]
            out[iy * core * SCALE: (iy + 1) * core * SCALE, ix * core * SCALE: (ix + 1) * core * SCALE] = c
    out = np.clip(out[: h * SCALE, : w * SCALE], 0, 1)
    return Image.fromarray((out * 255).round().astype(np.uint8))


def upscale_to(img: Image.Image, size) -> Image.Image:
    """4x ESRGAN then high-quality downscale to `size` (w, h)."""
    big = upscale4x(img)
    return big.resize(tuple(size), Image.LANCZOS)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("src")
    ap.add_argument("dst")
    ap.add_argument("--size", default="1152x2048")
    a = ap.parse_args()
    w, h = (int(v) for v in a.size.lower().split("x"))
    upscale_to(Image.open(a.src), (w, h)).save(a.dst)


if __name__ == "__main__":
    main()
