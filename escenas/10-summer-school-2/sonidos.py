"""Sonidos de la parte 2 de «Summer school rules»: los de la parte 1 y los propios de esta (sintetizados; se cargan desde tools/mezcla.py)."""
import os, sys, importlib.util
import numpy as np
_aqui = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(_aqui, '..', '..', 'tools'))
import sfx as S
SR = S.SR
_sp = importlib.util.spec_from_file_location('sonidos_parte1', os.path.join(_aqui, '..', '09-summer-school', 'sonidos.py')); _p1 = importlib.util.module_from_spec(_sp); _sp.loader.exec_module(_p1)
globals().update({k: v for k, v in vars(_p1).items() if callable(v) and not k.startswith('_')})

def llave(d=0.9, seed=0):  # la llave buscando el candado: tintineo metálico
    r = np.random.default_rng(seed); n = int((d + 0.2) * SR); y = np.zeros(n, np.float32); m = int(0.07 * SR); t = np.arange(m) / SR
    for k in range(max(2, int(d * 9))):
        i = int(r.uniform(0, d) * SR); f = r.uniform(3800, 7200); c = (S.osc(f, 0.07)[:m] + 0.6 * S.osc(f * 1.31, 0.07)[:m]) * np.exp(-t / 0.012) * r.uniform(0.3, 1.0); y[i:i + m] += c[:n - i]
    return S.reverb(S.norm(y, 0.6), decay=0.8, mix=0.2, bright=6000)

def candado(seed=0):  # el candado salta: clac seco y un poco de muelle
    m = int(0.3 * SR); t = np.arange(m) / SR; th = S.thud(210, 0.1, 2.2, seed); y = (S.osc(1650, 0.3)[:m] + 0.5 * S.osc(2480, 0.3)[:m]) * np.exp(-t / 0.05) * 0.35; y[:len(th)] += th[:m]
    return S.reverb(S.norm(y, 0.9), decay=1.0, mix=0.22, bright=5000)

def viento(d=4.0, seed=0):  # aire de otoño que entra por la puerta abierta, con hojas secas
    x = S.noise(d, 'pink', seed); n = len(x); t = np.arange(n) / SR; racha = 0.6 + 0.4 * np.sin(2 * np.pi * 0.23 * t + 0.6) * np.sin(2 * np.pi * 0.11 * t + 1.0)
    aire = S.svf(x, 420 + 260 * np.sin(2 * np.pi * 0.17 * t), q=0.6) * racha
    hojas = S.filt(S.noise(d, 'white', seed + 1), 'bp', (2500, 7000))[:n] * np.clip(S.filt(S.noise(d, 'white', seed + 2), 'lp', 6)[:n] * 14, 0, 1) ** 2 * 0.3
    return S.fade(S.norm(aire + hojas, 0.7), 0.25, 0.4)

def ropa(d=0.9, n=40, seed=0):  # cuarenta brazos levantándose a la vez: roce de tela
    r = np.random.default_rng(seed); N = int((d + 0.4) * SR); y = np.zeros(N, np.float32)
    for k in range(n):
        m = int(r.uniform(0.12, 0.3) * SR); i = int(r.uniform(0, d) * SR); c = S.filt(S.noise(m / SR + 0.01, 'pink', seed + k), 'bp', (500, 3200))[:m] * np.hanning(m) * r.uniform(0.3, 1.0); y[i:i + m] += c[:N - i]
    return S.reverb(S.norm(y, 0.7), decay=1.5, mix=0.35, bright=3000)
