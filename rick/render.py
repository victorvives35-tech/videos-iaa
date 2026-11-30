"""Compositor: animates the SVG-rendered layers per scene, builds timeline from narration audio,
renders 1080x1920 video in parallel chunks, then muxes narration + music + burned subtitles."""
import json, math, os, subprocess, sys
import numpy as np
from PIL import Image
from multiprocessing import Pool

ROOT = os.path.dirname(os.path.abspath(__file__))
B = os.path.join(ROOT, 'build')
LAY = os.path.join(B, 'layers')
AUD = os.path.join(B, 'audio')
FW, FH, FPS = 1920, 1080, 30
AW, AH = 2208, 1242
XF = 0.3          # crossfade seconds
LEAD = 0.25       # silence before narration in each scene
GAP = 0.45        # silence after narration
EXTRA_GAP = {'r02': 0.3, 'r03': 0.8, 'r15': 0.8, 'r40': 0.6, 'r48': 0.8, 'r53': 0.6, 'r55': 2.5}

SCRIPT = json.load(open(os.path.join(ROOT, 'script.json')))
MAN = json.load(open(os.path.join(LAY, 'manifest.json')))


def dur(f):
    return float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).decode())


def word_ends(sid):
    al = json.load(open(os.path.join(AUD, sid + '.json')))
    ends = []
    for c, e in zip(al['characters'], al['character_end_times_seconds']):
        if c in ' ,.?!;:': ends.append(e)
    return sorted(set(ends))


def timeline():
    t = 0.0
    out = []
    for sc in SCRIPT:
        a = dur(os.path.join(AUD, sc['id'] + '.mp3'))
        d = LEAD + a + GAP + EXTRA_GAP.get(sc['id'], 0)
        shots = sc.get('shots') or [sc['art']]
        n = len(shots)
        cuts = [0.0]
        we = word_ends(sc['id'])
        for k in range(1, n):
            target = LEAD + a * k / n
            best = min(we, key=lambda e: abs(LEAD + e - target)) + LEAD if we else target
            if best - cuts[-1] < 1.2: best = cuts[-1] + max(1.2, (d - cuts[-1]) / (n - k + 1))
            cuts.append(min(best, d - 1.0))
        cuts.append(d)
        for i, sh in enumerate(shots):
            art = sh if isinstance(sh, str) else sh['art']
            out.append({'id': sc['id'], 'sub': i, 'art': art, 'start': t + cuts[i], 'dur': cuts[i + 1] - cuts[i], 'audio': a, 'line_start': t})
        t += d
    return out, t


def ease(x, kind='io'):
    x = min(max(x, 0.0), 1.0)
    if kind == 'lin':
        return x
    if kind == 'in':
        return x * x
    if kind == 'out':
        return 1 - (1 - x) * (1 - x)
    return x * x * (3 - 2 * x)


def seg(p, t0, t1):
    if t1 <= t0:
        return 1.0 if p >= t1 else 0.0
    return (p - t0) / (t1 - t0)


_cache = {}


def load(file):
    if file not in _cache:
        im = Image.open(os.path.join(LAY, file)).convert('RGBA')
        bbox = im.getbbox()
        _cache[file] = (im.convert('RGBa'), bbox)
    return _cache[file]


def affine(cx, cy, ang, sc):
    """matrix rotating/scaling about (cx,cy)"""
    a = math.radians(ang)
    c, s = math.cos(a) * sc, math.sin(a) * sc
    return np.array([[c, -s, cx - c * cx + s * cy], [s, c, cy - s * cx - c * cy], [0, 0, 1.0]])


def T(dx, dy):
    return np.array([[1, 0, dx], [0, 1, dy], [0, 0, 1.0]])


def render_scene_frame(art, tsec, D):
    man = MAN[art]
    p = tsec / D
    cam = man.get('camera', {})
    ce = ease(p, 'io')
    zoom = cam.get('z0', 1) + (cam.get('z1', 1) - cam.get('z0', 1)) * ce
    panx = cam.get('x0', 0) + (cam.get('x1', 0) - cam.get('x0', 0)) * ce
    pany = cam.get('y0', 0) + (cam.get('y1', 0) - cam.get('y0', 0)) * ce
    frame = Image.new('RGBA', (FW, FH), (0, 0, 0, 255))
    for L in man['layers']:
        im, bbox = load(L['file'])
        if bbox is None:
            continue
        op = 1.0
        if 'reveal' in L:
            x0, x1, t0, t1 = L['reveal']
            e = ease(seg(p, t0, t1), 'io')
            if e <= 0.001:
                continue
            if e < 0.999:
                cut = int(x0 + (x1 - x0) * e)
                im = im.crop((0, 0, max(1, cut), AH))
                tmp = Image.new('RGBa', (AW, AH), (0, 0, 0, 0))
                tmp.paste(im, (0, 0))
                im = tmp
        if 'fade' in L:
            t0, t1, o0, o1 = L['fade']
            op *= o0 + (o1 - o0) * ease(seg(p, t0, t1), 'io')
        if 'pulse' in L:
            per, mn, mx = L['pulse']
            op *= mn + (mx - mn) * (0.5 + 0.5 * math.sin(2 * math.pi * tsec / per))
        if op <= 0.003:
            continue
        M = np.eye(3)
        ek = L.get('ease', 'io')
        # local transforms
        if 'scale' in L:
            cx, cy, s0, s1, t0, t1 = L['scale']
            M = affine(cx, cy, 0, s0 + (s1 - s0) * ease(seg(p, t0, t1), ek)) @ M
        if 'rot' in L:
            cx, cy, a0, a1 = L['rot']
            M = affine(cx, cy, a0 + (a1 - a0) * ease(seg(p, *(L.get('moveT', [0, 1]))), ek), 1) @ M
        if 'rotOsc' in L:
            cx, cy, amp, per, base = L['rotOsc']
            M = affine(cx, cy, base + amp * math.sin(2 * math.pi * tsec / per), 1) @ M
        dx = dy = 0.0
        if 'bob' in L:
            ax, ay, per, ra, *piv = L['bob'] + [0, 0][:max(0, 6 - len(L['bob']))]
            ph = 2 * math.pi * tsec / per
            dx += ax * math.sin(ph)
            dy += ay * math.sin(ph * 1.3 + 0.7)
            if ra:
                M = affine(piv[0], piv[1], ra * math.sin(ph * 0.9), 1) @ M
        if 'move' in L:
            x0, y0, x1, y1 = L['move']
            t0, t1 = L.get('moveT', [0, 1])
            e = ease(seg(p, t0, t1), ek)
            dx += x0 + (x1 - x0) * e
            dy += y0 + (y1 - y0) * e
        if 'shimmer' in L:
            ax, per = L['shimmer']
            dx += ax * math.sin(2 * math.pi * tsec / per)
        M = T(dx, dy) @ M
        # camera
        if L.get('fixed'):
            z, zz = 0.0, 1.0
        else:
            z = L.get('z', 1.0)
            zz = 1 + (zoom - 1) * z
        ccx, ccy = AW / 2 + panx * z, AH / 2 + pany * z
        C = np.array([[zz, 0, FW / 2 - zz * ccx], [0, zz, FH / 2 - zz * ccy], [0, 0, 1.0]])
        F = C @ M
        Fi = np.linalg.inv(F)
        out = im.transform((FW, FH), Image.AFFINE, data=tuple(Fi[:2].flatten()), resample=Image.BILINEAR)
        out = out.convert('RGBA')
        if op < 0.999:
            a = np.asarray(out.getchannel('A'), dtype=np.float32) * op
            out.putalpha(Image.fromarray(a.astype(np.uint8)))
        frame.alpha_composite(out)
    return frame.convert('RGB')


def frame_at(t, TL):
    # which scenes are visible at global time t
    vis = []
    for i, s in enumerate(TL):
        a = s['start'] - (XF / 2 if i else 0)
        b = s['start'] + s['dur'] + (XF / 2 if i < len(TL) - 1 else 0)
        if a <= t < b:
            vis.append(s)
    if not vis:
        vis = [TL[-1]]
    imgs = []
    for s in vis:
        lt = t - s['start'] + XF / 2
        imgs.append(render_scene_frame(s['art'], lt, s['dur'] + XF))
    if len(imgs) == 1:
        return np.asarray(imgs[0])
    # crossfade weight for second scene
    s2 = vis[1]
    w = ease((t - (s2['start'] - XF / 2)) / XF, 'io')
    return (np.asarray(imgs[0], dtype=np.float32) * (1 - w) + np.asarray(imgs[1], dtype=np.float32) * w).astype(np.uint8)


# film grain to soften flat gradients
_rng = np.random.default_rng(3)
GRAIN = [(_rng.normal(0, 4.0, (FH // 2, FW // 2, 1))).astype(np.float32) for _ in range(8)]


def post(arr, fi):
    g = GRAIN[fi % 8].repeat(2, 0).repeat(2, 1)
    return np.clip(arr.astype(np.float32) + g, 0, 255).astype(np.uint8)


def render_chunk(args):
    ci, f0, f1, TL = args
    outp = os.path.join(B, 'chunks', f'c{ci:03d}.mp4')
    if os.path.exists(outp) and os.path.getsize(outp) > 1000:
        return outp
    tmp = outp + '.tmp.mp4'
    p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{FW}x{FH}', '-r', str(FPS), '-i', '-',
                          '-c:v', 'libx264', '-preset', 'medium', '-crf', '19', '-pix_fmt', 'yuv420p', '-g', '60', tmp], stdin=subprocess.PIPE)
    for fi in range(f0, f1):
        arr = frame_at(fi / FPS, TL)
        p.stdin.write(post(arr, fi).tobytes())
    p.stdin.close()
    p.wait()
    os.rename(tmp, outp)
    return outp


def main():
    TL, total = timeline()
    json.dump({'scenes': TL, 'total': total, 'lead': LEAD}, open(os.path.join(B, 'timeline.json'), 'w'), indent=1)
    mode = sys.argv[1] if len(sys.argv) > 1 else 'full'
    if mode == 'preview':
        os.makedirs(os.path.join(B, 'preview'), exist_ok=True)
        ids = sys.argv[2:] or [s['id'] for s in TL]
        for s in TL:
            if s['id'] not in ids:
                continue
            for q in (0.8,):
                img = render_scene_frame(s['art'], s['dur'] * q, s['dur'])
                img.resize((FW // 3, FH // 3)).save(os.path.join(B, 'preview', f"{s['id']}_{s.get('sub',0)}_{int(q*100)}.png"))
        return
    nf = int(math.ceil(total * FPS))
    os.makedirs(os.path.join(B, 'chunks'), exist_ok=True)
    CH = 300
    jobs = [(i, f0, min(nf, f0 + CH), TL) for i, f0 in enumerate(range(0, nf, CH))]
    with Pool(int(os.environ.get('NPROC', '4'))) as pool:
        for i, r in enumerate(pool.imap_unordered(render_chunk, jobs)):
            print(f'chunk {i + 1}/{len(jobs)}', flush=True)
    with open(os.path.join(B, 'chunks', 'list.txt'), 'w') as f:
        for i in range(len(jobs)):
            f.write(f"file 'c{i:03d}.mp4'\n")
    subprocess.check_call(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', os.path.join(B, 'chunks', 'list.txt'), '-c', 'copy', os.path.join(B, 'video_noaudio.mp4')])
    print('video done', total)


if __name__ == '__main__':
    main()
