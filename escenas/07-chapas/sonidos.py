"""Sonidos propios de la escena 07 (los carga tools/mezcla.py)."""
import numpy as np
from scipy import signal

SR = 44100


def tiza(d=1.2, trazos=7, seed=0):
    """Tiza escribiendo en una pizarra: ráfagas de ruido agudo, una por trazo."""
    r = np.random.default_rng(seed); n = int(d * SR); y = np.zeros(n, np.float32)
    sos = signal.butter(2, [1800, 7500], 'bandpass', fs=SR, output='sos')
    for k in range(trazos):
        L = int(r.uniform(0.07, 0.16) * SR); i0 = int((k + r.uniform(0.05, 0.5)) / trazos * (n - L)); t = np.arange(L) / L
        env = np.sin(np.pi * t) ** 0.6 * (0.6 + 0.4 * np.sin(2 * np.pi * r.uniform(18, 40) * t * L / SR) ** 2)
        y[i0:i0 + L] += (signal.sosfilt(sos, r.standard_normal(L)) * env * r.uniform(0.5, 1.0)).astype(np.float32)
        c = int(0.004 * SR); y[i0:i0 + c] += (r.standard_normal(c) * np.linspace(1, 0, c) * 0.5).astype(np.float32)  # golpecito al apoyar
    m = np.abs(y).max(); return (y / m * 0.8).astype(np.float32) if m > 0 else y
