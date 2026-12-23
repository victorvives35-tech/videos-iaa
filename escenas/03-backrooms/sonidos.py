"""Sonidos propios de «Backrooms de España» (sintetizados; se cargan desde tools/mezcla.py)."""
import os, sys
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'tools'))
import sfx as S
SR = S.SR

def estatica(d=0.3, seed=1):  # nieve de cinta al arrancar / cortar
    return S.fade(S.norm(S.filt(S.noise(d, 'white', seed), 'hp', 400), 0.8), 0.002, 0.03)

def pasos(d=6.5, rate=1.85, seed=3):  # pasos sobre terrazo en un pasillo vacío
    n = int(d * SR); y = np.zeros(n, np.float32); r = np.random.default_rng(seed); t = 0.25; k = 0
    while t < d - 0.3:
        heel = S.thud(95 + r.uniform(-10, 10), 0.16, 0.9, seed + k) * r.uniform(0.7, 1.0); toe = S.tap(seed + k + 50, 700) * 0.25
        i = int(t * SR); y[i:i + len(heel)] += heel[:n - i]; j = i + int(0.07 * SR)
        if j < n: y[j:j + len(toe)] += toe[:n - j]
        t += (1 / rate) * r.uniform(0.94, 1.06); k += 1
    return S.reverb(S.norm(y, 0.7), decay=1.4, mix=0.35, bright=2500)

def timbre_roto(d=1.5, seed=0):  # timbre de colegio que se cae de tono, como una cinta que se para
    n = int(d * SR); t = np.arange(n) / SR; fall = np.exp(-t / 0.9); y = np.zeros(n, np.float32)
    for f, a in [(1320, 1.0), (1985, 0.6), (2640, 0.3)]: y += S.osc(f * (0.35 + 0.65 * fall)) * a
    strike = 0.6 + 0.4 * np.sign(np.sin(2 * np.pi * np.cumsum(22 * (0.3 + 0.7 * fall)) / SR))
    y = np.tanh(y * strike * 1.8) * np.exp(-t / 0.8)
    return S.reverb(S.fade(S.norm(S.filt(y, 'bp', (300, 5000)), 0.8), 0.003, 0.2), decay=2.2, mix=0.5, bright=3000)

def apagon(seed=0):  # golpe de corte de corriente
    d = 0.9; t = np.arange(int(d * SR)) / SR
    whine = S.filt(S.osc(120 * np.exp(-t / 0.25) + 30, kind='saw') * np.exp(-t / 0.3) * 0.5, 'lp', 900)
    return S.reverb(S.norm(S.thud(55, d, 1.2, seed) + whine, 0.9), decay=1.6, mix=0.3, bright=1500)

def chisporroteo(d=0.5, seed=5):  # fluorescentes fallando justo antes del apagón
    r = np.random.default_rng(seed); n = int(d * SR); y = np.zeros(n, np.float32); m = int(0.006 * SR)
    for k in range(int(d * 40)):
        i = int(r.uniform(0, n - m - 1)); y[i:i + m] += S.noise(0.006, 'white', seed + k)[:m] * np.hanning(m) * r.uniform(0.2, 1.0)
    gate = (S.filt(S.noise(d, 'white', seed + 99), 'lp', 25) * 8 > 0.2).astype(np.float32)
    return S.fade(S.norm(S.filt(y + S.osc(100, d, 'saw') * gate * 0.3, 'hp', 700), 0.7), 0.005, 0.02)

def rele(seed=0):  # clac de relé al volver la luz
    return S.reverb(S.norm(S.thud(160, 0.12, 1.5, seed), 0.8), decay=0.8, mix=0.25)
