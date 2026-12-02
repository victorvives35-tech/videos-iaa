"""Batalla de bolas de LaLiga v2 - simulación + render en alta calidad.

Uso: python3 bolas_v2.py [semilla]
Genera demo_bolas_laliga_v2.mp4 (1080x1920, 60 fps) con efectos de sonido de sfx/.
"""
import math, random, subprocess, sys, os
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
SEED = int(sys.argv[1]) if len(sys.argv) > 1 else 11
OUT = os.path.join(HERE, "demo_bolas_laliga_v2.mp4")
W, H, FPS = 1080, 1920, 60
SUB = 6
SR = 44100
CX, CY, R = W / 2, 930, 440
BALL_R = 46
G = 1100.0
SPIN = 1.25
GAP0, GAP_GROW = math.radians(float(os.environ.get('G0',18))), math.radians(float(os.environ.get('GG',0.5)))  # el hueco crece poco a poco
INTRO, OUTRO, MAXT = 1.2, 4.2, 42.0
FONT = "/usr/share/fonts/opentype/inter/InterDisplay-Black.otf"
FONT2 = "/usr/share/fonts/opentype/inter/InterDisplay-ExtraBold.otf"

# nombre, colores de franjas, patrón
TEAMS = [
    ("MADRID",      [(250, 250, 250), (250, 250, 250), (212, 175, 55)], "band"),
    ("BARÇA",       [(165, 0, 68), (0, 77, 152)], "stripes"),
    ("ATLÉTICO",    [(206, 32, 41), (250, 250, 250)], "stripes"),
    ("BETIS",       [(0, 150, 74), (250, 250, 250)], "stripes"),
    ("SEVILLA",     [(250, 250, 250), (215, 25, 32)], "half"),
    ("VILLARREAL",  [(255, 221, 0), (0, 82, 155)], "band"),
    ("VALENCIA",    [(250, 250, 250), (20, 20, 20), (255, 128, 0)], "band"),
    ("R. SOCIEDAD", [(0, 103, 177), (250, 250, 250)], "stripes"),
]
random.seed(SEED)

# ---------------------------------------------------------------- sprites
def ball_sprite(cols, pat, r):
    S = 4; d = 2 * r * S
    base = Image.new("RGB", (d, d), cols[0]); dr = ImageDraw.Draw(base)
    if pat == "stripes":
        n = 5; w = d / n
        for i in range(n):
            dr.rectangle([i * w, 0, (i + 1) * w, d], fill=cols[i % 2])
    elif pat == "half":
        dr.rectangle([d / 2, 0, d, d], fill=cols[1])
    elif pat == "band":
        dr.rectangle([0, d * 0.40, d, d * 0.60], fill=cols[1])
        if len(cols) > 2:
            dr.rectangle([0, d * 0.46, d, d * 0.54], fill=cols[2])
    yy, xx = np.mgrid[0:d, 0:d].astype(np.float32)
    nx, ny = (xx - d / 2) / (d / 2), (yy - d / 2) / (d / 2)
    rr = np.sqrt(nx ** 2 + ny ** 2)
    shade = np.clip(1.0 - 0.45 * np.clip((nx + ny) * 0.5 + 0.35, 0, 1) * rr, 0.35, 1)
    hl = np.exp(-(((nx + 0.38) ** 2 + (ny + 0.42) ** 2) / 0.06)) * 0.55
    a = np.asarray(base).astype(np.float32) / 255
    a = a * shade[..., None] + hl[..., None]
    rim = np.clip((rr - 0.90) / 0.10, 0, 1)[..., None]
    a = a * (1 - rim) + rim * 1.0
    rgb = (np.clip(a, 0, 1) * 255).astype(np.uint8)
    alpha = (np.clip((1.0 - rr) * d / 2, 0, 1) * 255).astype(np.uint8)
    img = Image.fromarray(np.dstack([rgb, alpha]), "RGBA")
    return img.resize((2 * r, 2 * r), Image.LANCZOS)

def glow_sprite(col, r, extra=26):
    d = 2 * (r + extra)
    g = Image.new("RGBA", (d, d), (0, 0, 0, 0)); dr = ImageDraw.Draw(g)
    dr.ellipse([extra - 6, extra - 6, d - extra + 6, d - extra + 6], fill=col + (150,))
    return g.filter(ImageFilter.GaussianBlur(14))

def accent(cols):
    c = max(cols, key=lambda c: (max(c) - min(c), -sum(c)))
    return c if max(c) - min(c) > 60 else (255, 255, 255)

balls_spr = [ball_sprite(c, p, BALL_R) for _, c, p in TEAMS]
acc = [accent(c) for _, c, _ in TEAMS]
glows = [glow_sprite(a, BALL_R) for a in acc]
trail_spr = [[b.resize((max(4, int(2 * BALL_R * s)),) * 2, Image.LANCZOS) for s in np.linspace(0.35, 0.9, 8)] for b in balls_spr]

def fade(img, k):
    im = img.copy(); a = im.getchannel("A").point(lambda v: int(v * k)); im.putalpha(a); return im

# fondo: degradado radial + líneas de campo sutiles
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
dist = np.sqrt(((xx - CX) / W) ** 2 + ((yy - CY) / H) ** 2)
top, bot = np.array([18, 22, 58]), np.array([4, 6, 18])
bg = top * np.clip(1 - dist * 1.6, 0, 1)[..., None] + bot * (1 - np.clip(1 - dist * 1.6, 0, 1))[..., None]
stripes = ((yy // 120) % 2 == 0) * 4.0
bg = np.clip(bg + stripes[..., None] * np.array([0.3, 1, 0.5]), 0, 255).astype(np.uint8)
BG = Image.fromarray(bg, "RGB").convert("RGBA")
d = ImageDraw.Draw(BG)
d.ellipse([CX - R - 70, CY - R - 70, CX + R + 70, CY + R + 70], outline=(255, 255, 255, 18), width=3)
d.line([0, CY, W, CY], fill=(255, 255, 255, 14), width=3)

# anillo con brillo (hueco en ángulo 0..GAP), se rota cada frame
def make_ring(gap):
    S = 2; rs = R + 60; dd = 2 * rs * S
    ring = Image.new("RGBA", (dd, dd), (0, 0, 0, 0)); dr = ImageDraw.Draw(ring)
    c = rs * S; steps = 240
    a0 = math.degrees(gap)
    for i in range(steps):
        s = a0 + (360 - a0) * i / steps; e = a0 + (360 - a0) * (i + 1.4) / steps
        t = i / steps
        col = (int(255 * (1 - t) + 0 * t), int(60 + 150 * t), int(200 + 55 * t), 255)
        dr.arc([c - R * S - 9 * S, c - R * S - 9 * S, c + R * S + 9 * S, c + R * S + 9 * S], s, e, fill=col, width=18 * S)
    ring = ring.resize((2 * rs, 2 * rs), Image.LANCZOS)
    glow = ring.filter(ImageFilter.GaussianBlur(18))
    out = Image.alpha_composite(glow, glow); out = Image.alpha_composite(out, ring)
    return out

ring_cache = {}
def ring_for(gap):
    k = round(math.degrees(gap))
    if k not in ring_cache: ring_cache[k] = make_ring(math.radians(k))
    return ring_cache[k]

# ---------------------------------------------------------------- simulación
class B: pass
balls = []
for i, (n, c, p) in enumerate(TEAMS):
    b = B(); a = 2 * math.pi * i / len(TEAMS) + 0.3
    b.i, b.name = i, n
    b.x, b.y = CX + 190 * math.cos(a), CY + 190 * math.sin(a)
    sp = random.uniform(350, 550); th = random.uniform(0, 2 * math.pi)
    b.vx, b.vy = sp * math.cos(th), sp * math.sin(th)
    b.out = False; b.gone = False; b.trail = []; b.last_snd = -1
    balls.append(b)

frames, events = [], []   # events: (t, tipo, datos)
winner = None; t_win = None
dt = 1 / FPS / SUB
f = 0
while True:
    t = f / FPS
    play = t >= INTRO and winner is None
    tg = max(0.0, t - INTRO)
    ang = SPIN * tg; gap = GAP0 + GAP_GROW * tg
    if play:
        for _ in range(SUB):
            for b in balls:
                if b.gone: continue
                b.vy += G * dt; b.x += b.vx * dt; b.y += b.vy * dt
                if b.out:
                    if b.y > H + 120 or b.x < -120 or b.x > W + 120: b.gone = True
                    continue
                dx, dy = b.x - CX, b.y - CY; dd = math.hypot(dx, dy)
                if dd + BALL_R > R:
                    pa = (math.atan2(dy, dx) - ang) % (2 * math.pi)
                    if pa < gap:
                        if dd > R - BALL_R * 0.2:
                            b.out = True
                            events.append((t, "out", b.i))
                        continue
                    nx, ny = dx / dd, dy / dd; vn = b.vx * nx + b.vy * ny
                    if vn > 0:
                        b.vx -= 2.0 * vn * nx; b.vy -= 2.0 * vn * ny
                        b.vx += -ny * 35; b.vy += nx * 35
                        spd = math.hypot(b.vx, b.vy)
                        if spd < 700: b.vx *= 700 / spd; b.vy *= 700 / spd
                        if spd > 1500: b.vx *= 1500 / spd; b.vy *= 1500 / spd
                        if t - b.last_snd > 0.05:
                            events.append((t, "wall", (b.i, min(1, abs(vn) / 1200), b.x))); b.last_snd = t
                    b.x, b.y = CX + nx * (R - BALL_R), CY + ny * (R - BALL_R)
            act = [b for b in balls if not b.out]
            for i in range(len(act)):
                for j in range(i + 1, len(act)):
                    a, c = act[i], act[j]; dx, dy = c.x - a.x, c.y - a.y; dd = math.hypot(dx, dy) or 1e-6
                    if dd < 2 * BALL_R:
                        nx, ny = dx / dd, dy / dd; rv = (c.vx - a.vx) * nx + (c.vy - a.vy) * ny
                        if rv < 0:
                            a.vx += rv * nx; a.vy += rv * ny; c.vx -= rv * nx; c.vy -= rv * ny
                            if abs(rv) > 150: events.append((t, "hit", (min(1, abs(rv) / 1200), (a.x + c.x) / 2)))
                        o = (2 * BALL_R - dd) / 2; a.x -= nx * o; a.y -= ny * o; c.x += nx * o; c.y += ny * o
        inside = [b for b in balls if not b.out]
        if len(inside) == 1 or tg > MAXT:
            winner = inside[0] if len(inside) == 1 else max(inside, key=lambda b: -math.hypot(b.x - CX, b.y - CY))
            t_win = t; events.append((t, "win", winner.i))
            wx0, wy0 = winner.x, winner.y
    for b in balls:
        if not b.gone:
            b.trail.append((b.x, b.y)); b.trail = b.trail[-8:]
    frames.append(dict(t=t, ang=ang, gap=gap,
                       balls=[(b.i, b.x, b.y, b.out, b.gone, list(b.trail)) for b in balls]))
    f += 1
    if winner and t > t_win + OUTRO: break
if os.environ.get("SIMONLY"):
    print(SEED, [(round(e[0],1), TEAMS[e[2]][0]) for e in events if e[1]=="out"], winner.name, round(t_win,1)); sys.exit()
print(f"simulado: {len(frames)} frames, gana {winner.name} a los {t_win:.1f}s")

# ---------------------------------------------------------------- render
fT = ImageFont.truetype(FONT, 78); fS = ImageFont.truetype(FONT2, 44)
fN = ImageFont.truetype(FONT2, 30); fC = ImageFont.truetype(FONT2, 30)
fBig = ImageFont.truetype(FONT, 120); fPop = ImageFont.truetype(FONT, 70)
out_times = {e[2]: e[0] for e in events if e[1] == "out"}
particles = []
confetti = []
rng = random.Random(SEED + 1)

def text(dr, xy, s, font, fill, stroke=6, anchor="mm"):
    dr.text(xy, s, font=font, fill=fill, anchor=anchor, stroke_width=stroke, stroke_fill=(0, 0, 0))

def chip_layout():
    pos = []
    for k in range(8):
        row, col = divmod(k, 4)
        pos.append((135 + col * 270, 1545 + row * 88))
    return pos
CHIPS = chip_layout()

ff = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}",
                       "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-preset", "medium", "-crf", "17",
                       "-pix_fmt", "yuv420p", "/tmp/claude-0/v2.mp4"], stdin=subprocess.PIPE)
for fr in frames:
    t = fr["t"]
    img = BG.copy()
    # anillo (se desvanece al final)
    ring = ring_for(fr["gap"]).rotate(-math.degrees(fr["ang"]), resample=Image.BICUBIC)
    if winner and t > t_win: ring = fade(ring, max(0.25, 1 - (t - t_win) * 0.6))
    img.alpha_composite(ring, (int(CX - ring.width / 2), int(CY - ring.height / 2)))
    # partículas nuevas por eliminación
    for i, te in out_times.items():
        if abs(t - te) < 0.5 / FPS:
            bx, by = next((x, y) for (j, x, y, *_r) in fr["balls"] if j == i)
            for _ in range(46):
                a = rng.uniform(0, 2 * math.pi); s = rng.uniform(150, 750)
                particles.append([bx, by, s * math.cos(a), s * math.sin(a), 1.0, acc[i], rng.uniform(4, 10)])
    dr = ImageDraw.Draw(img)
    for p in particles:
        p[0] += p[2] / FPS; p[1] += p[3] / FPS; p[3] += 600 / FPS; p[4] -= 1.3 / FPS
        if p[4] > 0:
            r = p[6] * p[4]; dr.ellipse([p[0] - r, p[1] - r, p[0] + r, p[1] + r], fill=tuple(int(c * (0.4 + 0.6 * p[4])) for c in p[5]))
    particles[:] = [p for p in particles if p[4] > 0]
    # bolas
    for (i, x, y, out, gone, trail) in fr["balls"]:
        if gone: continue
        if winner and t > t_win and i == winner.i:
            k = min(1, (t - t_win) / 0.9); k = 1 - (1 - k) ** 3
            x = x + (CX - x) * k; y = y + (CY - y) * k
            sc = 1 + 1.6 * k
            spr = balls_spr[i].resize((int(2 * BALL_R * sc),) * 2, Image.LANCZOS)
            gl = glow_sprite(acc[i], int(BALL_R * sc), 50)
            img.alpha_composite(gl, (int(x - gl.width / 2), int(y - gl.height / 2)))
            img.alpha_composite(spr, (int(x - spr.width / 2), int(y - spr.height / 2)))
            continue
        for k, (tx, ty) in enumerate(trail[:-1]):
            ts = fade(trail_spr[i][k], 0.10 + 0.05 * k)
            img.alpha_composite(ts, (int(tx - ts.width / 2), int(ty - ts.height / 2)))
        g = glows[i]; img.alpha_composite(g, (int(x - g.width / 2), int(y - g.height / 2)))
        s = balls_spr[i] if not out else fade(balls_spr[i], 0.7)
        img.alpha_composite(s, (int(x - BALL_R), int(y - BALL_R)))
    dr = ImageDraw.Draw(img)
    for (i, x, y, out, gone, trail) in fr["balls"]:
        if gone or out or (winner and t > t_win): continue
        text(dr, (x, y - BALL_R - 22), TEAMS[i][0], fN, (255, 255, 255), 4)
    # cabecera
    if not (winner and t > t_win):
        text(dr, (W / 2, 205), "¿QUIÉN GANA LALIGA?", fT, (255, 214, 0), 8)
    left = sum(1 for (i, x, y, out, gone, _) in fr["balls"] if not out)
    if t < INTRO:
        text(dr, (W / 2, 300), "¡ELIGE TU EQUIPO!", fS, (255, 255, 255), 5)
    elif not (winner and t > t_win):
        text(dr, (W / 2, 300), f"QUEDAN {left}", fS, (255, 255, 255), 5)
    # aviso de eliminado
    for i, te in out_times.items():
        if 0 <= t - te < 1.3:
            k = (t - te); sc = min(1.0, k / 0.12)
            fp = ImageFont.truetype(FONT, max(10, int(70 * (0.6 + 0.4 * sc))))
            text(dr, (W / 2, 395), f"¡FUERA EL {TEAMS[i][0]}!", fp, acc[i] if acc[i] != (250, 250, 250) else (255, 255, 255), 7)
    # marcador inferior
    lay = Image.new("RGBA", (W, H), (0, 0, 0, 0)); dl = ImageDraw.Draw(lay)
    for k, (cx, cy) in enumerate(CHIPS):
        out = k in out_times and t >= out_times[k]
        bgc = (255, 255, 255, 30) if not out else (255, 255, 255, 10)
        if winner and t > t_win and k == winner.i: bgc = (255, 214, 0, 110)
        dl.rounded_rectangle([cx - 125, cy - 34, cx + 125, cy + 34], 34, fill=bgc)
    img.alpha_composite(lay); dr = ImageDraw.Draw(img)
    for k, (cx, cy) in enumerate(CHIPS):
        out = k in out_times and t >= out_times[k]
        mini = balls_spr[k].resize((44, 44), Image.LANCZOS)
        if out: mini = fade(mini, 0.3)
        img.alpha_composite(mini, (cx - 115, cy - 22))
        dr.text((cx - 62, cy), TEAMS[k][0], font=fC, anchor="lm", fill=(120, 120, 135) if out else (255, 255, 255))
        if out: dr.line([cx - 66, cy, cx + 112, cy], fill=(255, 70, 70), width=4)
    # final: campeón + confeti
    if winner and t > t_win:
        k = t - t_win
        if len(confetti) == 0:
            for _ in range(260):
                confetti.append([rng.uniform(0, W), rng.uniform(-900, -20), rng.uniform(-60, 60), rng.uniform(250, 520),
                                 rng.choice([(255, 214, 0), (255, 255, 255), acc[winner.i], (0, 200, 255), (255, 80, 120)]),
                                 rng.uniform(0, 6.28), rng.uniform(5, 11)])
        for c in confetti:
            c[0] += c[2] / FPS + math.sin(t * 3 + c[5]) * 1.2; c[1] += c[3] / FPS; c[5] += 0.15
            w2 = c[6] * abs(math.cos(c[5])) + 2
            dr.rectangle([c[0] - w2, c[1] - c[6] / 2, c[0] + w2, c[1] + c[6] / 2], fill=c[4])
        if k > 0.5:
            sc = min(1, (k - 0.5) / 0.15)
            fb = ImageFont.truetype(FONT, max(10, int(120 * sc)))
            text(dr, (W / 2, 250), "¡CAMPEÓN!", fb, (255, 214, 0), 10)
            text(dr, (W / 2, CY + BALL_R * 2.6 + 90), winner.name, fPop, (255, 255, 255), 8)
        if k > 1.4:
            text(dr, (W / 2, 1390), "¿Y TU EQUIPO? COMENTA 👇".replace(" 👇", ""), fS, (255, 255, 255), 5)
    ff.stdin.write(img.convert("RGB").tobytes())
ff.stdin.close(); ff.wait()

# ---------------------------------------------------------------- audio
T = len(frames) / FPS
N = int(T * SR) + SR
mix = np.zeros((N, 2), np.float32)
def load(name):
    p = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", os.path.join(HERE, "sfx", name + ".wav"), "-f", "f32le",
                        "-ac", "2", "-ar", str(SR), "-"], capture_output=True).stdout
    return np.frombuffer(p, np.float32).reshape(-1, 2)
def add(snd, t, g=1.0, pan=0.0):
    i = int(t * SR); n = min(len(snd), N - i)
    if n <= 0: return
    l, r = math.cos((pan + 1) * math.pi / 4), math.sin((pan + 1) * math.pi / 4)
    mix[i:i + n, 0] += snd[:n, 0] * g * l * 1.41; mix[i:i + n, 1] += snd[:n, 1] * g * r * 1.41

crowd, ooh, cheer, whistle = load("crowd"), load("ooh"), load("cheer"), load("whistle")
# ambiente en bucle con fundido cruzado
xf = int(0.8 * SR); pos = 0; amb = np.zeros_like(mix)
while pos < N:
    seg = crowd.copy(); seg[:xf] *= np.linspace(0, 1, xf)[:, None]; seg[-xf:] *= np.linspace(1, 0, xf)[:, None]
    n = min(len(seg), N - pos); amb[pos:pos + n] += seg[:n]; pos += len(seg) - xf
mix += amb * 0.32

# notas pentatónicas para los rebotes (cada equipo su tono)
PENTA = [0, 2, 4, 7, 9, 12, 14, 16]
def pluck(freq, vel, dur=0.22):
    n = int(dur * SR); tt = np.arange(n) / SR
    env = np.exp(-tt * 18) * (1 - np.exp(-tt * 900))
    tone = (np.sin(2 * np.pi * freq * tt) + 0.35 * np.sin(2 * np.pi * 2 * freq * tt) * np.exp(-tt * 30)
            + 0.15 * np.sin(2 * np.pi * 3.01 * freq * tt) * np.exp(-tt * 45))
    click = np.random.default_rng(int(freq)).normal(0, 1, n) * np.exp(-tt * 300) * 0.25
    s = (tone * env + click) * (0.18 + 0.32 * vel)
    return np.stack([s, s], 1).astype(np.float32)
def thud(vel):
    n = int(0.09 * SR); tt = np.arange(n) / SR
    s = np.sin(2 * np.pi * (140 - 400 * tt) * tt) * np.exp(-tt * 45) * (0.15 + 0.3 * vel)
    return np.stack([s, s], 1).astype(np.float32)
def whoosh():
    n = int(0.5 * SR); tt = np.arange(n) / SR
    noise = np.random.default_rng(3).normal(0, 1, n)
    k = np.exp(-((tt - 0.18) / 0.12) ** 2)
    sm = np.convolve(noise, np.ones(12) / 12, "same")
    s = sm * k * 0.5
    return np.stack([s, s], 1).astype(np.float32)
WH = whoosh()

add(whistle, 0.2, 0.9)
add(whistle, INTRO - 0.15, 1.0)
for (t, kind, d) in events:
    if kind == "wall":
        i, vel, x = d
        add(pluck(261.63 * 2 ** (PENTA[i] / 12), vel), t, 1.0, (x - CX) / CX * 0.7)
    elif kind == "hit":
        vel, x = d; add(thud(vel), t, 1.0, (x - CX) / CX * 0.6)
    elif kind == "out":
        add(WH, t, 0.9); add(ooh, t + 0.05, 0.75)
    elif kind == "win":
        add(whistle, t + 0.05, 1.0); add(whistle, t + 0.45, 1.0); add(whistle, t + 0.85, 1.0)
        add(cheer, t + 0.1, 1.0)
        # arpegio de victoria
        for k, semi in enumerate([0, 4, 7, 12, 16]):
            add(pluck(523.25 * 2 ** (semi / 12), 1.0, 0.6), t + 0.1 + k * 0.09, 0.8)
mix = mix[: int(T * SR)]
mix = np.tanh(mix * 1.1) / np.tanh(1.1)
mix = mix / max(1e-6, np.abs(mix).max()) * 0.95
wav = "/tmp/claude-0/v2.wav"
import wave
with wave.open(wav, "w") as wf:
    wf.setnchannels(2); wf.setsampwidth(2); wf.setframerate(SR)
    wf.writeframes((mix * 32767).astype(np.int16).tobytes())
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", "/tmp/claude-0/v2.mp4", "-i", wav, "-c:v", "copy",
                "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", OUT], check=True)
print("ok", OUT, f"{T:.1f}s")
