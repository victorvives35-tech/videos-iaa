"""Sonidos propios de «Level 37: your school in August» (sintetizados; se cargan desde tools/mezcla.py)."""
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

def chirrido(d=1.5, seed=2):  # puerta que se abre sola: agarre-suelte de la bisagra
    n = int(d * SR); t = np.arange(n) / SR
    f = 50 + 75 * np.clip(S.filt(S.noise(d, 'white', seed), 'lp', 3) * 30 + 0.6 + 0.5 * t / d, 0.05, 2)
    src = S.osc(f, kind='saw'); y = S.svf(src, 950, 0.08) + 0.7 * S.svf(src, 2100, 0.06) + 0.4 * S.svf(src, 3300, 0.06)
    env = np.clip(S.filt(S.noise(d, 'white', seed + 1), 'lp', 5) * 25 + 0.75, 0.1, 1.3) * np.minimum(1, t / 0.08) * np.minimum(1, (d - t) / 0.25)
    return S.reverb(S.norm(y * env, 0.7), decay=1.6, mix=0.3, bright=3500)

def crujido(d=0.3, n=44, seed=4):  # treinta y seis cuellos girando a la vez
    r = np.random.default_rng(seed); N = int((d + 0.25) * SR); y = np.zeros(N, np.float32)
    for k in range(n):
        m = int(r.uniform(0.002, 0.006) * SR); i = int(r.uniform(0, d) ** 1.4 / d ** 0.4 * SR); c = S.filt(S.noise(m / SR + 0.001, 'white', seed + k), 'bp', (1200, 6500))[:m] * np.hanning(m) * r.uniform(0.3, 1.0)
        y[i:i + m] += c[:N - i]
    th = S.thud(60, 0.4, 0.2, seed); y[:len(th)] += th[:N] * 0.9
    return S.reverb(S.norm(y, 0.85), decay=1.2, mix=0.3, bright=4000)

def latido(d=2.0, bpm=112, seed=0):  # corazón
    n = int(d * SR); y = np.zeros(n, np.float32); t = 0.05; per = 60 / bpm
    while t < d - 0.3:
        for off, g, f in ((0, 1.0, 52), (0.16, 0.7, 46)):
            b = S.thud(f, 0.22, 0.05, seed) * g; i = int((t + off) * SR); y[i:i + len(b)] += b[:n - i]
        t += per; per *= 0.97
    return S.filt(S.norm(y, 0.9), 'lp', 220)

def rebobinado(d=1.25, seed=3):  # cinta rebobinando
    n = int(d * SR); t = np.arange(n) / SR; f = 240 * (1 + 4.5 * (t / d) ** 1.3)
    motor = S.filt(S.osc(f, kind='saw') * (0.6 + 0.4 * np.sin(2 * np.pi * 31 * t)), 'bp', (300, 5200))
    chat = S.filt(S.noise(d, 'white', seed), 'hp', 1800) * (np.sin(2 * np.pi * np.cumsum(18 + 60 * t / d) / SR) > 0.2) * 0.5
    return S.fade(S.norm(motor * 0.7 + chat, 0.8), 0.03, 0.04)

def dingdong(seed=0):  # aviso de megafonía
    out = np.zeros(int(1.5 * SR), np.float32)
    for k, f in enumerate((659.3, 523.3)):
        m = int(0.95 * SR); t = np.arange(m) / SR; tone = (S.osc(f, 0.95) + 0.35 * S.osc(f * 2.01, 0.95) + 0.15 * S.osc(f * 3.02, 0.95))[:m] * np.exp(-t / 0.32) * np.minimum(1, t / 0.004)
        i = int(k * 0.42 * SR); out[i:i + m] += tone[:len(out) - i]
    return S.reverb(S.filt(S.filt(S.norm(out, 0.8), 'hp', 350), 'lp', 3800), decay=1.8, mix=0.35, bright=3000)

def pitido(d=3.0, seed=0):  # pitido de oídos cuando todo se queda en silencio
    t = np.arange(int(d * SR)) / SR; y = S.osc(3800, d) * 0.6 + S.osc(3811, d) * 0.4
    return S.fade(S.norm(y, 0.5) * np.minimum(1, t / (d * 0.6)), 0.05, 0.05)

def reloj(d=4.0, seed=0):  # reloj de pared del aula
    n = int(d * SR); y = np.zeros(n, np.float32)
    for k in range(int(d)):
        c = S.tick(1900 if k % 2 else 2300, 0.03, seed + k); i = int((0.2 + k) * SR); y[i:i + len(c)] += c[:n - i]
    return S.reverb(S.norm(y, 0.6), decay=0.9, mix=0.3, bright=4500)

def chillido(d=0.6, seed=6):  # golpe agudo del susto final
    t = np.arange(int(d * SR)) / SR; y = sum(S.osc(f * (1 + 0.02 * np.sin(2 * np.pi * 9 * t)), kind='saw') for f in (1480, 1568, 2217, 2349)) * np.exp(-t / 0.25)
    return S.reverb(S.fade(S.norm(S.filt(y + S.noise(d, 'white', seed) * 0.6 * np.exp(-t / 0.12), 'hp', 900), 0.85), 0.002, 0.1), decay=1.4, mix=0.3, bright=6000)

def tic(f=800, seed=0):  # cuenta atrás de las decisiones
    c = S.tick(f, 0.05, seed); th = S.thud(f / 5, 0.25, 0.3, seed); y = np.zeros(max(len(c), len(th)), np.float32); y[:len(c)] += c * 0.9; y[:len(th)] += th * 0.6
    return S.reverb(S.norm(y, 0.8), decay=1.1, mix=0.25, bright=4500)

def zoom(d=0.9, seed=0):  # motor del zoom de la cámara
    t = np.arange(int(d * SR)) / SR; y = S.osc(310 + 60 * t / d, kind='saw') * 0.5 + S.osc(620 + 120 * t / d, kind='square') * 0.15
    return S.fade(S.norm(S.filt(y, 'bp', (250, 2400)), 0.4), 0.05, 0.08)

def jadeo(d=1.5, rate=2.6, seed=0):  # respiración al correr
    x = S.noise(d, 'pink', seed); n = len(x); t = np.arange(n) / SR; ph = (t * rate) % 1.0
    env = np.where(ph < 0.42, np.sin(np.pi * ph / 0.42) ** 2, 0.75 * np.sin(np.pi * np.clip((ph - 0.5) / 0.4, 0, 1)) ** 2)
    y = S.filt(x, 'bp', (500, 2600)) * env + 0.4 * S.filt(x, 'bp', (1800, 5200)) * env * (ph < 0.42)
    return S.fade(S.norm(y, 0.6), 0.05, 0.1)

def sillas(d=0.9, n=26, seed=5):  # cuarenta sillas arrastrándose a la vez
    r = np.random.default_rng(seed); N = int((d + 0.5) * SR); y = np.zeros(N, np.float32)
    for k in range(n):
        m = int(r.uniform(0.12, 0.4) * SR); i = int(r.uniform(0, d * 0.7) * SR); t = np.arange(m) / SR; f = r.uniform(180, 420)
        sq = S.osc(f * (1 + 0.25 * np.sin(2 * np.pi * r.uniform(3, 9) * t)), kind='saw') * np.hanning(m); sc = S.filt(S.noise(m / SR + 0.01, 'white', seed + k), 'bp', (700, 3800))[:m] * np.hanning(m)
        seg = (sq * 0.5 + sc) * r.uniform(0.3, 1.0); y[i:i + m] += seg[:N - i]
    return S.reverb(S.norm(S.filt(y, 'bp', (150, 5000)), 0.8), decay=1.3, mix=0.3, bright=4000)

def portazo(seed=0):  # la puerta del aula se cierra de golpe a tu espalda
    th = S.thud(55, 0.6, 0.6, seed); nz = S.filt(S.noise(0.25, 'white', seed), 'bp', (300, 3000)); nz = nz * np.exp(-np.arange(len(nz)) / SR / 0.035)
    y = np.zeros(max(len(th), len(nz)), np.float32); y[:len(th)] += th; y[:len(nz)] += nz * 0.7
    return S.reverb(S.norm(y, 0.9), decay=1.8, mix=0.35, bright=3000)

def vibra(seed=0):  # el móvil vibra dos veces
    n = int(0.62 * SR); t = np.arange(n) / SR; y = S.osc(165, 0.62, kind='square')[:n] * 0.5 + S.osc(82, 0.62)[:n]
    env = ((t < 0.22) | ((t > 0.33) & (t < 0.55))) * (0.75 + 0.25 * np.sin(2 * np.pi * 31 * t))
    return S.fade(S.norm(S.filt(y * env, 'lp', 900), 0.7), 0.005, 0.02)

def tiza(d=2.0, seed=0):  # tiza escribiendo en la pizarra
    r = np.random.default_rng(seed); n = int(d * SR); y = np.zeros(n, np.float32); t0 = 0.05
    while t0 < d - 0.3:
        m = int(r.uniform(0.08, 0.22) * SR); i = int(t0 * SR); c = S.filt(S.noise(m / SR + 0.01, 'white', seed + i), 'bp', (1800, 5200))[:m] * np.hanning(m) * r.uniform(0.5, 1.0)
        y[i:i + m] += c[:n - i]; t0 += m / SR + r.uniform(0.03, 0.2 if r.random() > 0.2 else 0.45)
    return S.fade(S.norm(y, 0.5), 0.01, 0.05)

def cadena(d=1.3, seed=0):  # puertas encadenadas: tirones y eslabones
    r = np.random.default_rng(seed); n = int((d + 0.4) * SR); y = np.zeros(n, np.float32)
    for k in range(int(d * 16)):
        m = int(0.09 * SR); i = int(r.uniform(0, d) * SR); t = np.arange(m) / SR; f = r.uniform(2100, 5200)
        c = (S.osc(f, 0.09)[:m] + 0.5 * S.osc(f * 1.47, 0.09)[:m]) * np.exp(-t / 0.018) * r.uniform(0.3, 1.0); y[i:i + m] += c[:n - i]
    for k in range(3):
        th = S.thud(85, 0.3, 0.5, seed + k); i = int((0.05 + k * d / 3.2) * SR); y[i:i + len(th)] += th[:n - i] * 0.9
    return S.reverb(S.norm(y, 0.8), decay=1.4, mix=0.25, bright=5000)

def pulso(d=10.0, bpm=84, seed=0):  # latido grave de tensión (música)
    n = int(d * SR); t = np.arange(n) / SR; per = 60.0 / bpm; ph = (t % per) / per
    env = np.exp(-ph * 5.0) + 0.5 * np.exp(-((ph - 0.5) % 1.0) * 9.0)
    y = S.osc(55, d)[:n] * env + 0.35 * S.filt(S.osc(110, d, kind='saw')[:n], 'lp', 420) * env + 0.12 * S.filt(S.osc(164.8 * (1 + 0.004 * np.sin(2 * np.pi * 0.2 * t)), kind='saw'), 'lp', 700)
    return S.fade(S.norm(y, 0.7), 0.3, 0.3)
