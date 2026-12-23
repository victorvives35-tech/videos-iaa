"""Efectos propios de la escena del squishy."""
import numpy as np
import sfx as S

def apreton(d=1.5, seed=1, pitch=1.0, hueco=(0.0, 1.05), fondo=0.5, rampa=0.1):
    """squish que baja de nivel en un tramo (hueco, en segundos) para no tapar el susurro y sube cuando la voz calla"""
    x = S.squish(d=d, seed=seed, pitch=pitch); t = np.arange(len(x)) / S.SR
    a = np.clip((t - (hueco[0] - rampa)) / rampa, 0, 1) * np.clip(((hueco[1] + rampa) - t) / rampa, 0, 1)
    g = (1 - (1 - fondo) * a).astype(np.float32)
    return x * (g[:, None] if x.ndim == 2 else g)
