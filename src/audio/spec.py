"""Log-frequency spectrogram PNG for QC: python3 src/audio/spec.py in.wav out.png [t0 t1]"""
import sys
import wave

import numpy as np
from PIL import Image, ImageDraw


def load(path):
    with wave.open(path, 'rb') as w:
        sr, ch, sw, n = w.getframerate(), w.getnchannels(), w.getsampwidth(), w.getnframes()
        raw = w.readframes(n)
    if sw == 2:
        x = np.frombuffer(raw, '<i2').astype(float) / 32768
    else:
        b = np.frombuffer(raw, np.uint8).reshape(-1, 3)
        x = (b[:, 0].astype(np.int32) | (b[:, 1].astype(np.int32) << 8) | (b[:, 2].astype(np.int8).astype(np.int32) << 16)).astype(float) / 8388608
    return x.reshape(-1, ch).mean(axis=1), sr


def spectrogram(path, out, t0=None, t1=None, W=1800, H=560, fmin=40.0, fmax=16000.0, nfft=4096, floor=-85.0):
    x, sr = load(path)
    if t0 is not None:
        x = x[int(t0 * sr):int(t1 * sr)]
    t0 = t0 or 0.0
    hop = max(64, len(x) // W)
    win = np.hanning(nfft)
    xp = np.concatenate([np.zeros(nfft // 2), x, np.zeros(nfft)])
    cols = (len(x) + hop - 1) // hop
    idx = np.arange(cols)[:, None] * hop + np.arange(nfft)[None, :]
    S = np.abs(np.fft.rfft(xp[idx] * win, axis=1)) / (nfft / 4)
    freqs = np.fft.rfftfreq(nfft, 1 / sr)
    rows = np.geomspace(fmin, fmax, H)
    edges = np.concatenate([[rows[0] ** 2 / rows[1]], np.sqrt(rows[:-1] * rows[1:]), [rows[-1] ** 2 / rows[-2]]])
    img = np.zeros((H, cols))
    for r in range(H):
        a = np.searchsorted(freqs, edges[r]); b = max(a + 1, np.searchsorted(freqs, edges[r + 1]))
        if b - a <= 1:      # interpolate between bins at low frequencies
            f = rows[r] / (sr / nfft); i = int(f); fr = f - i
            img[r] = S[:, i] * (1 - fr) + S[:, min(i + 1, S.shape[1] - 1)] * fr
        else:
            img[r] = S[:, a:b].max(axis=1)
    dbv = np.clip((20 * np.log10(img + 1e-9) - floor) / -floor, 0, 1)[::-1]
    # simple magma-like colour ramp
    stops = np.array([[0, 0, 4], [40, 11, 84], [101, 21, 110], [159, 42, 99], [212, 72, 66], [245, 125, 21], [250, 193, 39], [252, 255, 164]], float)
    pos = dbv * (len(stops) - 1); i0 = np.clip(pos.astype(int), 0, len(stops) - 2); fr = (pos - i0)[..., None]
    rgb = (stops[i0] * (1 - fr) + stops[i0 + 1] * fr).astype(np.uint8)
    im = Image.fromarray(rgb).resize((W, H), Image.BILINEAR)
    canvas = Image.new('RGB', (W + 70, H + 30), (0, 0, 0)); canvas.paste(im, (70, 0)); d = ImageDraw.Draw(canvas)
    for f in [50, 100, 200, 400, 800, 1600, 3200, 6400, 12800]:
        y = H - 1 - int(np.log(f / fmin) / np.log(fmax / fmin) * (H - 1))
        d.line([(62, y), (70, y)], fill=(255, 255, 255)); d.text((4, y - 6), f'{f} Hz', fill=(255, 255, 255))
        d.line([(70, y), (W + 70, y)], fill=(60, 60, 60))
    dur = len(x) / sr; step = 1.0 if dur <= 40 else 10.0
    for k in range(int(dur / step) + 1):
        xx = 70 + int(k * step / dur * W); d.line([(xx, H), (xx, H + 6)], fill=(255, 255, 255)); d.text((xx + 2, H + 10), f'{t0 + k * step:g}', fill=(255, 255, 255))
    canvas.save(out)


if __name__ == '__main__':
    a = sys.argv[1:]
    spectrogram(a[0], a[1], *(map(float, a[2:4]) if len(a) >= 4 else ()))
