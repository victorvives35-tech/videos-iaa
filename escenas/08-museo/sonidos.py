"""Sonidos propios de «Museo del año 2126» (sintetizados; se cargan desde tools/mezcla.py)."""
import os, sys
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'tools'))
import sfx as S
SR = S.SR

def holo(d=0.5, rate=36, seed=1, pitch=2600):  # tecleo holográfico: gotitas de seno muy cortas, una por carácter
    n = int(d * SR); y = np.zeros(n + int(0.05 * SR), np.float32); r = np.random.default_rng(seed); m = int(0.022 * SR); t = np.arange(m) / SR
    for k in range(int(d * rate)):
        i = int(k / rate * SR); f = pitch * r.choice([1.0, 1.122, 1.26, 1.498]); y[i:i + m] += np.sin(2 * np.pi * f * t) * np.exp(-t / 0.005) * r.uniform(0.5, 1.0)
    return S.reverb(S.norm(y, 0.5), decay=0.5, mix=0.18, bright=6000)

def fijar(seed=0):  # la retícula encuadra el objeto: barrido suave y dos notas ascendentes
    d = 0.5; n = int(d * SR); t = np.arange(n) / SR; y = S.whoosh(0.34, 700, 3200, seed) * 0.35; y = np.concatenate([y, np.zeros(n - len(y), np.float32)])
    for t0, f in [(0.30, 1320), (0.39, 1760)]:
        i = int(t0 * SR); m = n - i; tt = np.arange(m) / SR; y[i:] += np.sin(2 * np.pi * f * tt) * np.exp(-tt / 0.035) * 0.6
    return S.reverb(S.norm(y, 0.6), decay=0.8, mix=0.25, bright=5000)

def servo(d=0.8, f0=180, f1=95, seed=0):  # motorcito de la sonda
    n = int(d * SR); t = np.linspace(0, 1, n); f = f0 + (f1 - f0) * t
    y = S.filt(S.osc(f, kind='saw') * 0.6 + S.osc(f * 3.02, kind='tri') * 0.3, 'lp', 1400) + S.filt(S.noise(d, 'pink', seed), 'bp', (900, 2600)) * 0.25
    env = np.minimum(1, np.minimum(t / 0.08, (1 - t) / 0.15)); return S.norm(y * env, 0.5)

def respiro(d=2.0, seed=0):  # la espuma recupera su forma: soplo que se apaga
    n = int(d * SR); t = np.linspace(0, 1, n); y = S.svf(S.noise(d, 'pink', seed), 500 + 900 * t, q=0.4) * np.exp(-t * 2.6) * np.minimum(1, t / 0.04)
    return S.norm(S.fade(y, 0.02, 0.4), 0.5)

def campanilla(f=1046.5, seed=0):  # aviso suave de audioguía al completar la ficha
    return S.reverb(S.notif(f), decay=1.6, mix=0.35, bright=5000)
