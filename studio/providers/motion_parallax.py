"""Local animation engine: turns one keyframe into a moving shot.

Depth-aware 2.5D camera (push / pull / pan / tilt with parallax), atmospheric layers
(fog, dust, flicker, flash, glitch, shake), CCTV look, typography and captions.
Frames are piped straight into ffmpeg; no API cost."""
import math, subprocess
from functools import lru_cache
from pathlib import Path
import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont
from studio.project import fetch_model

FONT_DIRS = ["/usr/share/fonts/opentype/inter", "/usr/share/fonts/truetype/jetbrains-mono",
             "/usr/share/fonts/truetype/dejavu"]
FONTS = {"bold": ["Inter-Bold.otf", "DejaVuSans-Bold.ttf"], "black": ["Inter-ExtraBold.otf", "DejaVuSans-Bold.ttf"],
         "semi": ["Inter-SemiBold.otf", "DejaVuSans.ttf"], "mono": ["JetBrainsMono-Medium.ttf", "DejaVuSansMono.ttf"],
         "monob": ["JetBrainsMono-Bold.ttf", "DejaVuSansMono-Bold.ttf"]}
ORANGE = (255, 122, 26)

CAMERA = {  # (zoom0, zoom1, panx0, panx1, pany0, pany1) in fractions of the frame
    "push": (1.02, 1.14, 0, 0, 0, 0), "push_slow": (1.02, 1.08, 0, 0, 0, 0),
    "pull": (1.14, 1.02, 0, 0, 0, 0), "static": (1.04, 1.06, 0, 0, 0, 0),
    "pan_l": (1.08, 1.08, 0.032, -0.032, 0, 0), "pan_r": (1.08, 1.08, -0.032, 0.032, 0, 0),
    "tilt_up": (1.08, 1.1, 0, 0, 0.032, -0.032), "tilt_down": (1.1, 1.08, 0, 0, -0.032, 0.032),
}
AUTO = ["push_slow", "pan_r", "pull", "pan_l", "push", "tilt_up"]


@lru_cache(maxsize=64)
def font(kind, size):
    for d in FONT_DIRS:
        for name in FONTS[kind]:
            if (Path(d) / name).exists():
                return ImageFont.truetype(str(Path(d) / name), size)
    return ImageFont.load_default()


def text_layer(W, H, draw_fn):
    """Render typography once into an RGBA layer + its bounding box."""
    im = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    draw_fn(ImageDraw.Draw(im), im)
    box = im.getbbox()
    if not box:
        return None
    return np.asarray(im.crop(box)).astype(np.float32) / 255.0, box


def shadowed(im, d, xy, text, fnt, fill=(255, 255, 255), anchor="la", spacing=10, blur=6, align="left"):
    sh = Image.new("RGBA", im.size, (0, 0, 0, 0))
    ImageDraw.Draw(sh).multiline_text(xy, text, font=fnt, fill=(0, 0, 0, 230), anchor=anchor, spacing=spacing,
                                      align=align, stroke_width=4, stroke_fill=(0, 0, 0, 230))
    im.alpha_composite(sh.filter(ImageFilter.GaussianBlur(blur)))
    d.multiline_text(xy, text, font=fnt, fill=fill + (255,), anchor=anchor, spacing=spacing, align=align)


def blend(frame, layer, alpha=1.0):
    if layer is None or alpha <= 0:
        return
    rgba, (x0, y0, x1, y1) = layer
    a = rgba[..., 3:4] * alpha
    region = frame[y0:y1, x0:x1]
    region *= (1 - a)
    region += rgba[..., :3] * a


class ParallaxMotion:
    def __init__(self, cfg, opts):
        self.W, self.H, self.fps = cfg["video"]["width"], cfg["video"]["height"], cfg["video"]["fps"]
        self.burn = cfg["video"].get("burn_subtitles", True)
        self.depth_path = Path(fetch_model(cfg, opts["depth_repo"], ["onnx/model.onnx"])) / "onnx" / "model.onnx"
        self._depth = None
        W, H = self.W, self.H
        yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
        self.xx, self.yy = xx, yy
        r = np.hypot((xx - W / 2) / (W / 2), (yy - H / 2) / (H / 2))
        self.vignette = (1 - 0.34 * np.clip(r - 0.35, 0, 1) ** 1.6)[..., None].astype(np.float32)
        self.fogmask = (0.35 + 0.65 * (yy / H) ** 1.3).astype(np.float32)
        rng = np.random.default_rng(1)
        self.grain = [(rng.normal(0, 0.0045, (H // 2, W // 2)).astype(np.float32)) for _ in range(6)]

    # ---- depth -------------------------------------------------------
    def depth(self, rgb):
        if self._depth is None:
            import onnxruntime as ort
            so = ort.SessionOptions(); so.intra_op_num_threads = 1
            self._depth = ort.InferenceSession(str(self.depth_path), so)
        x = cv2.resize(rgb, (518, 294), interpolation=cv2.INTER_AREA).astype(np.float32) / 255.0
        x = ((x - [0.485, 0.456, 0.406]) / [0.229, 0.224, 0.225]).transpose(2, 0, 1)[None].astype(np.float32)
        d = self._depth.run(None, {self._depth.get_inputs()[0].name: x})[0].squeeze()
        d = (d - d.min()) / (d.max() - d.min() + 1e-6)  # 1 = near
        return cv2.GaussianBlur(d, (0, 0), 3)

    # ---- source prep -------------------------------------------------
    def grade(self, rgb, look):
        x = rgb.astype(np.float32) / 255.0
        if look == "cctv":
            g = x.mean(2, keepdims=True)
            g = np.clip((g - 0.5) * 1.25 + 0.5, 0, 1)
            x = g * np.array([0.86, 1.0, 0.93], np.float32)
        else:
            lum = x.mean(2, keepdims=True)
            x = x + (1 - lum) * np.array([-0.012, 0.004, 0.022], np.float32) + lum * np.array([0.02, 0.006, -0.02], np.float32)
            x = np.clip(x, 0, 1)                 # the split-tone can push blacks below zero
            m = float(x.mean())
            if m < 0.17:                      # dark, but never unreadable
                x = x ** (np.log(0.17) / np.log(max(m, 0.02)))
            x = np.clip((x - 0.5) * 1.1 + 0.49, 0, 1)
            x = x * 0.93 + x.mean(2, keepdims=True) * 0.07   # slightly muted, one palette for every shot
        return x

    def card(self, job):
        """Title / outro cards are designed here, then animated like any other shot."""
        W, H = 1024, 576
        yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
        glow = np.exp(-(((xx - W / 2) / 430) ** 2 + ((yy - H / 2) / 230) ** 2))[..., None]
        im = Image.fromarray((np.array([5, 7, 10]) + glow * np.array([16, 22, 38])).astype(np.uint8))
        d = ImageDraw.Draw(im)
        d.text((W / 2, H / 2 - 42), "I M P O S S I B L E   J O B S", font=font("black", 50), fill=(240, 240, 240), anchor="mm")
        d.rectangle([W / 2 - 150, H / 2 + 2, W / 2 + 150, H / 2 + 6], fill=ORANGE)
        if job["card"] == "title":
            d.text((W / 2, H / 2 + 44), job["card_title"], font=font("mono", 22), fill=(200, 200, 200), anchor="mm")
        else:
            d.text((W / 2, H / 2 + 40), "NEXT JOB", font=font("monob", 18), fill=ORANGE, anchor="mm")
            d.text((W / 2, H / 2 + 76), job["next_job"], font=font("mono", 24), fill=(225, 225, 225), anchor="mm")
        return np.asarray(im)

    # ---- typography --------------------------------------------------
    def layers(self, job):
        W, H, L = self.W, self.H, {}
        cctv = job.get("look") == "cctv"
        if job.get("stamp"):
            def draw(d, im):
                if cctv:
                    shadowed(im, d, (70, 56), job["stamp"], font("mono", 38), blur=3)
                else:
                    d.rectangle([70, 64, 78, 112], fill=ORANGE + (255,))
                    shadowed(im, d, (98, 66), job["stamp"], font("monob", 40))
            L["stamp"] = text_layer(W, H, draw)
        if cctv:
            def rec(d, im):
                d.ellipse([W - 250, 62, W - 222, 90], fill=(235, 40, 40, 255))
                shadowed(im, d, (W - 205, 56), "REC", font("mono", 38), blur=3)
            L["rec"] = text_layer(W, H, rec)
        if job.get("rule"):
            head, body = job["rule"].split("|")
            def draw(d, im):
                grad = Image.new("RGBA", (W, H), (0, 0, 0, 0))
                gd = ImageDraw.Draw(grad)
                for x in range(0, 1150, 4):
                    gd.rectangle([x, H - 540, x + 4, H - 270], fill=(0, 0, 0, int(170 * (1 - x / 1150) ** 1.2)))
                im.alpha_composite(grad)
                d.rectangle([90, H - 512, 98, H - 302], fill=ORANGE + (255,))
                d.text((126, H - 516), head, font=font("monob", 44), fill=ORANGE + (255,))
                shadowed(im, d, (126, H - 446), body, font("bold", 50), spacing=16)
            L["rule"] = text_layer(W, H, draw)
        if job.get("text"):
            L["text_stages"] = job["text"]
        if self.burn:
            L["caps"] = []
            for a, b, txt in job.get("captions", []):
                lines = [txt]
                if len(txt) > 36:  # two balanced lines
                    cuts = [i for i, ch in enumerate(txt) if ch == " "]
                    cut = min(cuts, key=lambda i: abs(i - len(txt) / 2))
                    lines = [txt[:cut], txt[cut + 1:]]
                s = "\n".join(lines)
                L["caps"].append((a, b, text_layer(W, H, lambda d, im, s=s: shadowed(
                    im, d, (W / 2, H - 70), s, font("bold", 52), anchor="md", align="center", spacing=14, blur=7))))
        return L

    @lru_cache(maxsize=8)
    def _typed(self, text, n):
        W, H = self.W, self.H
        vis = text[:n]
        return text_layer(W, H, lambda d, im: shadowed(im, d, (W / 2, H / 2), vis + ("▌" if n < len(text) else ""),
                                                       font("monob", 60), anchor="mm", align="center", spacing=26, blur=10))

    # ---- render ------------------------------------------------------
    def render(self, job):
        W, H, fps = self.W, self.H, self.fps
        n = max(1, round(job["dur"] * fps))
        rng = np.random.default_rng(job.get("seed", 0))
        look = job.get("look", "film")
        rgb = self.card(job) if job.get("card") else np.asarray(Image.open(job["image"]).convert("RGB"))
        depth = self.depth(rgb)
        S = 1.1
        sw, sh = int(W * S), int(H * S)
        src = cv2.resize(self.grade(rgb, look), (sw, sh), interpolation=cv2.INTER_LANCZOS4)
        src = np.clip(src + 0.35 * (src - cv2.GaussianBlur(src, (0, 0), 2.2)), 0, 1)  # restore crispness
        dsrc = cv2.resize(depth, (sw, sh), interpolation=cv2.INTER_LINEAR)
        lum = src.max(2)
        bloom = cv2.GaussianBlur(np.clip((lum - 0.72) / 0.28, 0, 1), (0, 0), 14)   # practical lights, eyes, screens
        src = np.dstack([src, bloom]).astype(np.float32)
        soft = cv2.GaussianBlur(src, (0, 0), 7) if any(str(f).startswith("focus") for f in job.get("fx", [])) else None
        prev = None
        if job.get("dissolve") and job.get("prev_image"):
            prev = cv2.resize(self.grade(np.asarray(Image.open(job["prev_image"]).convert("RGB")), job.get("prev_look", "film")),
                              (int(W * 1.08), int(H * 1.08)), interpolation=cv2.INTER_LINEAR)
            oy, ox = (prev.shape[0] - H) // 2, (prev.shape[1] - W) // 2
            prev = prev[oy:oy + H, ox:ox + W] * self.vignette
        fx = {}
        for f in job.get("fx", []):
            name, _, at = str(f).partition("@")
            fx[name] = float(at) if at else 0.0
        cam = job.get("cam") or AUTO[job.get("index", 0) % len(AUTO)]
        z0, z1, px0, px1, py0, py1 = CAMERA[cam]
        if job["dur"] > 9:  # long shots travel further so they never feel frozen
            z0, z1 = 1 + (z0 - 1) * 1.3, 1 + (z1 - 1) * 1.3
        fogtex = None
        if "fog" in fx or job.get("card"):
            t = cv2.GaussianBlur(rng.random((270, 960)).astype(np.float32), (0, 0), 28)
            t = np.concatenate([t, t[:, ::-1]], 1)
            fogtex = np.clip((t - t.min()) / (t.max() - t.min()) * 1.5 - 0.3, 0, 1)
            fogcol = np.clip(src.reshape(-1, 3).mean(0) * 1.6 + 0.25, 0, 1).astype(np.float32)
        dust = rng.random((46, 5)).astype(np.float32) if "dust" in fx else None
        glitch_t = sorted(rng.uniform(0.3, max(0.4, job["dur"] - 0.3), 3)) if "glitch" in fx else []
        flick = cv2.GaussianBlur(rng.random((1, n + 8)).astype(np.float32), (0, 0), 1.2)[0] if ("flicker" in fx or job.get("card")) else None
        noiseph = rng.uniform(0, 100, 4)
        L = self.layers(job)
        ff = subprocess.Popen(["ffmpeg", "-loglevel", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}",
                               "-r", str(fps), "-i", "-", "-c:v", "libx264", "-preset", "medium", "-crf", "21",
                               "-pix_fmt", "yuv420p", "-g", str(fps), "-threads", "2", str(job["out"])], stdin=subprocess.PIPE)
        cx, cy = W / 2, H / 2
        for i in range(n):
            t = i / fps
            u = i / max(1, n - 1)
            p = 0.3 * u + 0.7 * u * u * (3 - 2 * u)
            z = z0 + (z1 - z0) * p
            amp = 1.6 + (8 if "shake_soft" in fx else 0) + (26 * math.exp(-t * 1.6) if "shake" in fx else 0)
            jx = amp * (math.sin(t * 1.7 + noiseph[0]) + 0.5 * math.sin(t * 4.1 + noiseph[1]) + (0.4 * math.sin(t * 23 + noiseph[2]) if amp > 8 else 0))
            jy = amp * (math.sin(t * 1.3 + noiseph[2]) + 0.5 * math.sin(t * 3.3 + noiseph[3]) + (0.4 * math.sin(t * 19 + noiseph[0]) if amp > 8 else 0))
            panx = (px0 + (px1 - px0) * p) * W + jx
            pany = (py0 + (py1 - py0) * p) * H + jy
            if "pov" in fx:                      # first-person walk: footfall bob + sway
                step = t * 1.75 * math.pi
                pany += 11 * abs(math.sin(step)) - 5
                panx += 6 * math.sin(step)
            # pass 1: where does each pixel land without parallax -> sample depth there
            bx = (sw / 2 + ((self.xx - cx) / z + panx) * S)
            by = (sh / 2 + ((self.yy - cy) / z + pany) * S)
            d = cv2.remap(dsrc, bx, by, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
            # pass 2: near things move/scale more than far things
            breath = 0.0045 * math.sin(t * 1.7 + noiseph[1])           # everything alive breathes
            zz = z * (1 + 0.055 * d * (z - 1) / 0.1) * (1 + breath * d)
            shift = (d - 0.45) * 0.55
            mx = (sw / 2 + ((self.xx - cx) / zz + panx * (1 + shift)) * S)
            my = (sh / 2 + ((self.yy - cy) / zz + pany * (1 + shift)) * S)
            s_now = src
            if soft is not None:                 # rack focus: soft -> sharp
                k = min(1.0, max(0.0, (t - fx.get("focus", 0.0)) / 1.4))
                if k < 1:
                    s_now = soft + (src - soft) * (k * k * (3 - 2 * k))
            fr4 = cv2.remap(s_now, mx, my, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
            fr = fr4[..., :3]
            if look != "cctv":                   # lights shimmer instead of sitting still
                shimmer = 0.16 + 0.1 * math.sin(t * 5.3 + noiseph[0]) * math.sin(t * 1.9 + noiseph[3])
                fr = fr + fr4[..., 3:4] * shimmer * np.array([1.0, 0.86, 0.66], np.float32)
            if fogtex is not None:
                off = int(t * 26) % 960
                fog = cv2.resize(fogtex[:, off:off + 960], (W, H), interpolation=cv2.INTER_LINEAR)
                a = (fog * self.fogmask * (1 - 0.6 * d) * 0.30)[..., None]
                fr = fr * (1 - a) + fogcol * a
            if dust is not None:
                lay = np.zeros((H // 4, W // 4), np.float32)
                for x0, y0, vx, vy, s in dust:
                    x = (x0 + (vx - 0.5) * 0.02 * t + 0.01 * math.sin(t * 0.8 + s * 9)) % 1
                    y = (y0 - (0.004 + vy * 0.008) * t) % 1
                    cv2.circle(lay, (int(x * W / 4), int(y * H / 4)), 1 + int(s * 2), float(0.5 + 0.5 * s), -1)
                fr += cv2.resize(cv2.GaussianBlur(lay, (0, 0), 1.3), (W, H))[..., None] * 0.22
            mult = 1.0
            if flick is not None:
                mult *= 1 - 0.5 * max(0.0, flick[i] - 0.56) * 4
            if "flash" in fx and t >= fx["flash"]:
                fr += 0.95 * math.exp(-(t - fx["flash"]) * 7)
            if "spot" in fx:                     # flashlight beam searching the dark
                on = min(1.0, max(0.0, (t - fx["spot"]) / 0.12))
                sx = W * (0.5 + 0.2 * math.sin(t * 0.9 + noiseph[2]) + 0.03 * math.sin(t * 7))
                sy = H * (0.48 + 0.1 * math.sin(t * 1.3 + noiseph[0]) + 0.02 * math.sin(t * 9))
                beam = np.exp(-(((self.xx - sx) / (W * 0.24)) ** 2 + ((self.yy - sy) / (H * 0.36)) ** 2))
                fr = fr * (0.16 + (1.25 * beam * on)[..., None])
            if "blackout" in fx and t >= fx["blackout"]:
                dt = t - fx["blackout"]
                mult *= 0.2 + (0.8 if (dt < 0.5 and int(dt * 18) % 2) else 0.0)
            fr *= self.vignette * mult
            if job.get("text"):
                fr *= 0.42
            g = self.grain[i % 6]
            fr += cv2.resize(g, (W, H), interpolation=cv2.INTER_NEAREST)[..., None] * (5.0 if look == "cctv" else 1.0)
            if look == "cctv":
                fr[::3] *= 0.8
                bar = int((t * 190) % (H + 300)) - 150
                fr[max(0, bar):max(0, bar + 110)] *= 1.12
            for gt in glitch_t:
                if 0 <= t - gt < 0.16:
                    for _ in range(5):
                        y = int(rng.integers(0, H - 80)); h = int(rng.integers(12, 80))
                        fr[y:y + h] = np.roll(fr[y:y + h], int(rng.integers(-90, 90)), axis=1)
                    fr[..., 0] = np.roll(fr[..., 0], 10, axis=1)
            # typography
            if L.get("stamp"):
                a = 1.0 if look == "cctv" else min(1, t / 0.4) * min(1, max(0, (4.2 - t) / 0.6))
                blend(fr, L["stamp"], a)
            if L.get("rec") and (t % 1.2) < 0.75:
                blend(fr, L["rec"])
            if L.get("rule"):
                blend(fr, L["rule"], min(1, max(0, (t - 0.25) / 0.5)))
            if job.get("text"):
                txt = job["text"]
                blend(fr, self._typed(txt, min(len(txt), int(max(0, t - 0.35) * 34))))
            for a0, b0, lay in L.get("caps", []):
                if a0 <= t < b0:
                    blend(fr, lay)
            if prev is not None and t < job["dissolve"]:
                k = t / job["dissolve"]
                fr = prev * (1 - k) + fr * k
            fade = 1.0
            if job.get("fade_in"):
                fade = min(fade, t / job["fade_in"])
            if job.get("fade_out"):
                fade = min(fade, (job["dur"] - t) / job["fade_out"])
            if fade < 1:
                fr *= max(0.0, fade)
            ff.stdin.write((np.clip(fr, 0, 1) * 255 + 0.5).astype(np.uint8).tobytes())
        ff.stdin.close()
        if ff.wait() != 0:
            raise RuntimeError(f"ffmpeg failed for {job['out']}")
