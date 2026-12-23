"""Efectos propios de la escena del Titanic."""
import numpy as np
import sfx as S

def cinta(d=1.7, n=27, f0=1500, f1=3000, seed=0):
    """carraca de cinta métrica: n clics que suben de tono mientras la línea corre"""
    out = np.zeros(int((d + 0.2) * S.SR), np.float32)
    for k in range(n):
        x = S.tick(pitch=f0 + (f1 - f0) * k / max(1, n - 1), d=0.03, seed=seed + k); i = int(d * k / n * S.SR); m = min(len(x), len(out) - i)
        out[i:i + m] += x[:m] * (0.55 + 0.45 * k / n)
    return out
