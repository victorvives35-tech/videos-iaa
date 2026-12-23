"""Efectos de sonido sintetizados (numpy/scipy), sin samples de terceros. Cada generador devuelve
un array float32 mono (N,) o estéreo (N,2) a 44,1 kHz. Se usan desde audio.json: {"sfx": "pop", "args": {...}}"""
import numpy as np
from scipy import signal
SR = 44100
def _n(d): return max(1, int(d * SR))
def _t(d): return np.arange(_n(d)) / SR
def _r(seed): return np.random.default_rng(seed)
def norm(x, peak=0.9): m = np.abs(x).max(); return (x / m * peak).astype(np.float32) if m > 0 else x.astype(np.float32)
def noise(d, color='white', seed=0):
    x = _r(seed).standard_normal(_n(d))
    if color == 'pink': x = signal.lfilter([0.049922035, -0.095993537, 0.050612699, -0.004408786], [1, -2.494956002, 2.017265875, -0.522189400], x) * 4
    elif color == 'brown': x = signal.sosfilt(signal.butter(1, 25, 'hp', fs=SR, output='sos'), np.cumsum(x)); x /= np.abs(x).max() + 1e-9
    return x.astype(np.float32)
def filt(x, kind, f, order=2):
    return signal.sosfilt(signal.butter(order, f, {'lp': 'lowpass', 'hp': 'highpass', 'bp': 'bandpass'}[kind], fs=SR, output='sos'), x, axis=0).astype(np.float32)
def ar(n, a=0.005, tau=0.15):
    """ataque lineal a segundos y caída exponencial tau"""
    t = np.arange(n) / SR; return (np.minimum(1, t / max(a, 1e-4)) * np.exp(-np.maximum(0, t - a) / tau)).astype(np.float32)
def fade(x, fi=0.01, fo=0.05):
    x = x.copy(); a, b = min(len(x), _n(fi)), min(len(x), _n(fo)); r1, r2 = np.linspace(0, 1, a), np.linspace(1, 0, b)
    if x.ndim == 2: r1, r2 = r1[:, None], r2[:, None]
    x[:a] *= r1; x[-b:] *= r2; return x
def svf(x, fc, q=0.3, mode='bp'):
    """filtro de estado variable con frecuencia de corte variable (array o escalar); q bajo = más resonante"""
    fc = np.broadcast_to(np.asarray(fc, dtype=np.float64), x.shape); f = 2 * np.sin(np.pi * np.minimum(fc, SR / 6.5) / SR)
    out = np.empty(len(x)); lo = bd = 0.0; pick = {'bp': 1, 'lp': 0, 'hp': 2}[mode]
    for i in range(len(x)):
        lo += f[i] * bd; hi = x[i] - lo - q * bd; bd += f[i] * hi; out[i] = (lo, bd, hi)[pick]
    return out.astype(np.float32)
def reverb(x, decay=1.2, mix=0.25, bright=5000, seed=7, pre=0.012):
    """reverb por convolución con cola de ruido; devuelve estéreo"""
    n = _n(decay * 1.3); t = np.arange(n) / SR; outs = []
    for ch in range(2):
        ir = _r(seed + ch).standard_normal(n) * np.exp(-6.9 * t / decay); ir = filt(ir, 'lp', bright); ir = np.concatenate([np.zeros(_n(pre)), ir]); ir /= np.sqrt((ir ** 2).sum()) + 1e-9
        src = x if x.ndim == 1 else x[:, ch]; wet = signal.fftconvolve(src, ir); dry = np.concatenate([src, np.zeros(len(wet) - len(src))]); outs.append(dry * (1 - mix) + wet * mix)
    y = np.stack(outs, 1); pk_in, pk = np.abs(x).max(), np.abs(y).max()
    return (y * min(1.0, pk_in / pk) if pk > 0 else y).astype(np.float32)  # no sube el pico respecto a la entrada
def osc(freq, d=None, kind='sine', phase=0.0):
    """freq escalar (+d) o array de frecuencias instantáneas"""
    f = np.full(_n(d), float(freq)) if np.isscalar(freq) else np.asarray(freq, dtype=np.float64); ph = phase + 2 * np.pi * np.cumsum(f) / SR
    if kind == 'sine': y = np.sin(ph)
    elif kind == 'saw': y = 2 * ((ph / (2 * np.pi)) % 1) - 1
    elif kind == 'square': y = np.sign(np.sin(ph))
    elif kind == 'tri': y = 2 * np.abs(2 * ((ph / (2 * np.pi)) % 1) - 1) - 1
    return y.astype(np.float32)
# ---------- interfaz / mensajes ----------
def pop(pitch=620, d=0.12, seed=0):  # burbuja de mensaje
    t = _t(d); f = pitch * (1 + 0.9 * np.exp(-t / 0.012)); return norm(osc(f) * ar(len(t), 0.002, 0.03), 0.8)
def tick(pitch=2400, d=0.03, seed=0):
    n = _n(d); return norm((noise(d, seed=seed) * 0.6 + osc(pitch, d)) * ar(n, 0.0005, 0.004), 0.6)
def typing(d=1.0, rate=9, seed=1):
    r = _r(seed); y = np.zeros(_n(d), np.float32); t = 0.03
    while t < d - 0.05:
        k = tick(1800 + r.uniform(-400, 900), seed=int(r.integers(1e6))) * r.uniform(0.5, 1); i = _n(t); y[i:i + len(k)] += k[:len(y) - i]; t += r.uniform(0.6, 1.5) / rate
    return y
def notif(f=880, seed=0):  # ding de dos notas
    def note(fr, d): t = _t(d); return (osc(fr, d) + 0.35 * osc(fr * 2.0, d) + 0.15 * osc(fr * 3.01, d)) * ar(len(t), 0.002, 0.16)
    a, b = note(f, 0.5), note(f * 1.335, 0.6); y = np.zeros(_n(0.75), np.float32); y[:len(a)] += a; i = _n(0.13); y[i:i + len(b)] += b; return norm(y, 0.7)
def beep(f=1900, d=0.11, seed=0):  # escáner de caja
    n = _n(d); return norm(filt(osc(f, d, 'square'), 'lp', 6000) * fade(np.ones(n, np.float32), 0.003, 0.012), 0.6)
def sparkle(d=0.7, seed=3):
    r = _r(seed); y = np.zeros(_n(d), np.float32)
    for k in range(9):
        f = r.choice([1568, 1976, 2349, 2637, 3136, 3951]); s = osc(f, 0.25) * ar(_n(0.25), 0.001, 0.05); i = _n(k * d / 12); y[i:i + len(s)] += s[:len(y) - i] * 0.5
    return norm(y, 0.6)
# ---------- golpes / impactos ----------
def thud(f=70, d=0.45, click=0.3, seed=0):
    t = _t(d); body = osc(f * (1 + 1.6 * np.exp(-t / 0.03))) * ar(len(t), 0.002, d / 4.5); c = filt(noise(d, seed=seed), 'bp', (800, 4000)) * ar(len(t), 0.0005, 0.008) * click; return norm(body + c, 0.9)
def boom(d=2.2, f=42, seed=0):  # golpe cinematográfico grave
    t = _t(d); sub = osc(f * (1 + 1.2 * np.exp(-t / 0.08))) * ar(len(t), 0.004, d / 3.2); nz = filt(noise(d, seed=seed), 'lp', 380) * ar(len(t), 0.002, d / 7) * 0.8
    return reverb(norm(sub + nz, 0.9), decay=1.8, mix=0.28, bright=1800)
def sting(d=2.6, root=55, seed=0):  # acorde tenso + golpe (cliffhanger)
    t = _t(d); y = np.zeros(len(t), np.float32)
    for k, m in enumerate([1, 1.498, 2.0, 2.378, 3.17]): y += osc(root * m * (1 + 0.003 * np.sin(2 * np.pi * (0.7 + k * 0.31) * t)), kind='saw') * (0.5 if k else 0.8)
    y = filt(y, 'lp', 900) * ar(len(t), 0.01, d / 3); b = boom(d, 40, seed); y2 = reverb(norm(y, 0.7), decay=2.0, mix=0.35, bright=2500); n = min(len(b), len(y2)); return norm(b[:n] * 0.9 + y2[:n] * 0.6, 0.92)
def gavel(seed=0):  # mazo de juez
    a = thud(190, 0.22, 0.9, seed) + 0.5 * np.pad(osc(520, 0.08) * ar(_n(0.08), 0.0005, 0.012), (0, _n(0.22) - _n(0.08))); return reverb(norm(a, 0.9), decay=0.7, mix=0.22, bright=4000)
def stamp(seed=0):  # sello sobre papel
    a = thud(110, 0.25, 1.2, seed); p = filt(noise(0.18, seed=seed + 1), 'bp', (1500, 6000)) * ar(_n(0.18), 0.001, 0.03) * 0.5; a[:len(p)] += p; return reverb(norm(a, 0.9), decay=0.4, mix=0.15)
def crash(d=1.3, seed=0):  # choque metálico + cristales
    t = _t(d); r = _r(seed); y = filt(noise(d, seed=seed), 'bp', (150, 5000)) * ar(len(t), 0.001, 0.09) * 1.2 + thud(85, d, 0.5, seed)
    for k in range(7): f = r.uniform(600, 4200); y += osc(f, d) * ar(len(t), 0.001, r.uniform(0.04, 0.22)) * 0.12
    for k in range(40):
        i = _n(r.uniform(0.03, 0.9)); g = filt(noise(0.02, seed=seed + k), 'hp', 4000) * ar(_n(0.02), 0.0005, 0.004) * r.uniform(0.05, 0.3) * np.exp(-i / SR / 0.35); y[i:i + len(g)] += g[:len(y) - i]
    return reverb(norm(y, 0.92), decay=0.9, mix=0.18)
def whoosh(d=0.5, f0=300, f1=2600, seed=0):
    n = _n(d); t = np.linspace(0, 1, n); x = noise(d, 'pink', seed); fc = f0 * (f1 / f0) ** t; y = svf(x, fc, q=0.5); return norm(y * np.sin(np.pi * t) ** 1.5, 0.7)
def riser(d=1.5, seed=0):
    n = _n(d); t = np.linspace(0, 1, n); y = svf(noise(d, seed=seed), 300 * (20) ** t, q=0.35) * t ** 2 + osc(110 * 2 ** (t * 2)) * t ** 2 * 0.3; return norm(fade(y, 0.01, 0.02), 0.7)
# ---------- ambientes ----------
def hum(d=10, f=50, buzz=0.5, seed=0):  # fluorescente / nevera
    t = _t(d); y = sum(osc(f * k * (1 + 0.0007 * np.sin(2 * np.pi * 0.21 * t + k))) / k ** 1.1 for k in (1, 2, 3, 4, 6, 8)) * 0.5
    bz = filt(osc(f * 2, d, 'saw'), 'bp', (1800, 5200)) * buzz * (0.75 + 0.25 * noise(d, 'brown', seed)); return fade(norm(y + bz, 0.5), 0.2, 0.2)
def drone(d=10, f=55, seed=0, bright=500):  # colchón grave inquietante
    t = _t(d); y = np.zeros(len(t), np.float32)
    for k, m in enumerate([1, 1.005, 1.5, 2.01, 2.99]): y += osc(f * m * (1 + 0.004 * np.sin(2 * np.pi * (0.05 + 0.03 * k) * t + k)), kind='saw') / (1 + k * 0.6)
    y = filt(y, 'lp', bright) * (0.75 + 0.25 * np.sin(2 * np.pi * 0.11 * t)); return reverb(fade(norm(y, 0.6), 0.8, 0.8), decay=2.5, mix=0.4, bright=1500)
def pad(d=10, notes=(220, 277.2, 329.6, 440), seed=0, bright=1800):  # colchón musical suave
    t = _t(d); y = np.zeros(len(t), np.float32)
    for k, f in enumerate(notes):
        for det in (-0.004, 0.004): y += osc(f * (1 + det) * (1 + 0.002 * np.sin(2 * np.pi * (0.2 + 0.07 * k) * t)), kind='tri') * 0.5
    y = filt(y, 'lp', bright); return reverb(fade(norm(y, 0.5), 0.6, 1.0), decay=2.2, mix=0.45, bright=3000)
def rumble(d=4, seed=0, f=70):
    t = np.linspace(0, 1, _n(d)); y = filt(noise(d, 'brown', seed), 'lp', f) ; return fade(norm(y, 0.9) * (0.4 + 0.6 * np.sin(np.pi * t)), 0.3, 0.5)
def hiss(d=10, seed=0, level=0.25):  # soplido de cinta VHS
    y = filt(noise(d, 'pink', seed), 'hp', 900) * level; r = _r(seed)
    for k in range(int(d * 2)): i = _n(r.uniform(0, d - 0.05)); y[i:i + 40] += r.uniform(-1, 1) * 0.5 * np.hanning(40)
    return fade(y.astype(np.float32), 0.05, 0.05)
def room(d=10, seed=0):  # sala grande silenciosa (aire)
    return fade(norm(filt(noise(d, 'brown', seed), 'bp', (60, 700)), 0.3), 0.5, 0.5)
def crowd(d=6, swell_at=1.0, swell_d=0.5, base=0.25, seed=0):  # grada: murmullo y rugido de gol a partir de swell_at
    n = _n(d); t = np.arange(n) / SR; r = _r(seed); y = np.zeros(n, np.float32)
    for k in range(26):
        fc = r.uniform(350, 3200); band = filt(noise(d, seed=seed * 31 + k), 'bp', (fc * 0.85, fc * 1.2)); am = 0.55 + 0.45 * filt(noise(d, seed=seed * 57 + k + 100), 'lp', 3.0) * 6
        y += band * np.clip(am, 0, 1.6) * (1.0 / (1 + (fc / 1800) ** 2))
    env = base + (1 - base) * np.clip((t - swell_at) / swell_d, 0, 1) * np.exp(-np.maximum(0, t - swell_at - swell_d) / (d * 0.9)); y = filt(y, 'hp', 180) * env
    return reverb(norm(y, 0.8), decay=1.6, mix=0.3, bright=3500)
def kids(d=6, seed=0):  # patio lejano: voces infantiles sugeridas (formantes agudos con eco)
    n = _n(d); r = _r(seed); y = np.zeros(n, np.float32)
    for k in range(int(d * 5)):
        dd = r.uniform(0.12, 0.5); m = _n(dd); tt = np.linspace(0, 1, m); f0 = r.uniform(320, 620) * (1 + r.uniform(-0.25, 0.4) * tt); v = osc(f0, kind='saw'); v = svf(v, r.uniform(900, 2600), q=0.25) * np.sin(np.pi * tt) ** 1.2
        i = int(r.uniform(0, n - m)); y[i:i + m] += v * r.uniform(0.2, 1)
    return reverb(norm(filt(y, 'lp', 2600), 0.5), decay=3.0, mix=0.75, bright=2200)
# ---------- tonales ----------
def bell(f=660, d=2.5, seed=0):  # campana / golpe metálico
    t = _t(d); y = sum(osc(f * m, d) * np.exp(-t / (d / (2.5 + i * 1.6))) * a for i, (m, a) in enumerate([(1, 1), (2.0, .6), (2.76, .45), (5.4, .25), (8.93, .12)])); return norm(y * np.minimum(1, t / 0.002), 0.8)
def school_bell(d=2.0, seed=0):  # timbre eléctrico de colegio
    n = _n(d); y = np.zeros(n, np.float32); one = bell(1320, 0.25) + 0.6 * bell(1985, 0.25)
    for k in range(int(d * 22)): i = _n(k / 22); y[i:i + len(one)] += one[:n - i] * 0.6
    return fade(norm(filt(y, 'hp', 500), 0.8), 0.005, 0.08)
def siren(d=4, lo=650, hi=1350, rate=0.9, seed=0):  # sirena tipo "wail/yelp"
    t = _t(d); f = lo + (hi - lo) * (0.5 - 0.5 * np.cos(2 * np.pi * rate * t)); y = filt(osc(f, kind='saw') * 0.6 + osc(f, kind='square') * 0.3, 'bp', (500, 3800)); return fade(norm(y, 0.6), 0.05, 0.2)
def horn(d=4.0, seed=0):  # bocina de transatlántico
    t = _t(d); y = sum(osc(f * (1 + 0.002 * np.sin(2 * np.pi * 0.4 * t + i)), kind='saw') * a for i, (f, a) in enumerate([(73.4, 1), (110, .8), (146.8, .5), (220.5, .25)]))
    y = filt(y, 'lp', 700) * np.minimum(1, t / 0.35) * np.minimum(1, (d - t) / 0.7) * (1 + 0.04 * np.sin(2 * np.pi * 5.5 * t)); return reverb(norm(y, 0.9), decay=3.0, mix=0.4, bright=1800)
def whistle(d=0.7, f=2850, seed=0):  # silbato de árbitro
    t = _t(d); y = osc(f * (1 + 0.012 * np.sin(2 * np.pi * 38 * t))) * (0.72 + 0.28 * np.sign(np.sin(2 * np.pi * 38 * t))) + filt(noise(d, seed=seed), 'bp', (2200, 3600)) * 0.25; return fade(norm(y, 0.6), 0.01, 0.06)
def cash(seed=0):  # caja registradora
    a = bell(2093, 0.9) * 0.7; b = np.pad(bell(2637, 0.9), (_n(0.09), 0))[:_n(0.9)] ; j = filt(noise(0.35, seed=seed), 'hp', 5000) * ar(_n(0.35), 0.001, 0.07) * 0.35; y = a + b * 0.8; y[:len(j)] += j; return reverb(norm(y, 0.7), decay=0.6, mix=0.15)
# ---------- coches ----------
def engine(d=4, f0=70, f1=160, seed=0):  # motor acelerando
    t = np.linspace(0, 1, _n(d)); f = f0 + (f1 - f0) * t ** 0.7; y = osc(f, kind='saw') + 0.6 * osc(f * 0.5, kind='square') + 0.4 * osc(f * 2.02, kind='saw'); y = y * (0.8 + 0.2 * osc(f * 0.25, kind='square'))
    return fade(norm(filt(np.tanh(y * 1.5), 'lp', 1400) + filt(noise(d, seed=seed), 'bp', (900, 3000)) * 0.12, 0.7), 0.08, 0.2)
def screech(d=1.2, seed=0):  # derrape
    n = _n(d); t = np.linspace(0, 1, n); r = _r(seed); f = 1500 + 500 * np.sin(2 * np.pi * 2.3 * t) + 300 * filt(noise(d, seed=seed), 'lp', 9) * 6
    y = svf(noise(d, seed=seed + 1), f, q=0.07) * 0.5 + osc(f * 0.5, kind='saw') * 0.2 + svf(noise(d, seed=seed + 2), f * 1.9, q=0.1) * 0.3; return norm(y * np.minimum(1, t / 0.05) * (1 - t) ** 0.5, 0.6)
# ---------- blandito / ASMR ----------
def squish(d=1.4, seed=0, pitch=1.0):  # apretón gomoso y húmedo
    n = _n(d); t = np.linspace(0, 1, n); r = _r(seed); grain = np.zeros(n, np.float32); i = 0
    while i < n - 400:  # granos irregulares (stick-slip)
        m = int(r.uniform(90, 520)); g = np.hanning(m) * r.uniform(0.2, 1); grain[i:i + m] += g[:n - i]; i += int(m * r.uniform(0.5, 1.3))
    fc = (500 + 1500 * np.sin(np.pi * t) ** 2 + 250 * filt(noise(d, seed=seed + 3), 'lp', 12) * 8) * pitch
    y = svf(noise(d, 'pink', seed) * grain, fc, q=0.18) + 0.5 * svf(noise(d, seed=seed + 5) * grain, fc * 2.4, q=0.3)
    low = osc(90 * pitch * (1 + 0.5 * np.sin(np.pi * t)), kind='tri') * grain * 0.25; return norm(filt((y + low) * np.sin(np.pi * t) ** 0.6, 'lp', 7000), 0.75)
def plop(seed=0, pitch=1.0):  # "pop" blando al abrirse
    t = _t(0.25); y = osc(260 * pitch * (1 + 2.2 * np.exp(-t / 0.018))) * ar(len(t), 0.001, 0.05) + filt(noise(0.25, seed=seed), 'bp', (700, 3500)) * ar(len(t), 0.001, 0.02) * 0.4; return norm(y, 0.85)
# ---------- chapas ----------
def flick(seed=0):  # uñazo a una chapa + arrastre por el suelo
    r = _r(seed); d = 0.5; t = _t(d); ping = sum(osc(f, d) * np.exp(-t / tau) * a for f, tau, a in [(3150, .03, 1), (4720, .02, .6), (6890, .012, .4), (1830, .04, .5)])
    scrape = filt(noise(d, seed=seed), 'bp', (1800, 6500)) * np.exp(-t / 0.13) * 0.35 * np.minimum(1, t / 0.01); return norm(ping * np.minimum(1, t / 0.0006) + scrape, 0.8)
def tap(seed=0, f=900):  # toque seco pequeño (garbanzo, chapa contra chapa)
    t = _t(0.09); return norm((osc(f, 0.09) * 0.6 + filt(noise(0.09, seed=seed), 'bp', (1500, 7000))) * ar(len(t), 0.0004, 0.012), 0.7)
def roll(d=0.8, seed=0):  # garbanzo rodando
    n = _n(d); t = np.linspace(0, 1, n); y = filt(noise(d, seed=seed), 'bp', (700, 3800)) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * (34 - 18 * t) * t * d))) * (1 - t) ** 1.3; return norm(y, 0.35)
def net(seed=0):  # red de portería
    t = _t(0.45); return norm(filt(noise(0.45, 'pink', seed), 'bp', (500, 4500)) * ar(len(t), 0.012, 0.1), 0.6)
GEN = {k: v for k, v in globals().items() if callable(v) and not k.startswith('_') and k not in ('norm', 'noise', 'filt', 'ar', 'fade', 'svf', 'reverb', 'osc', 'signal')}
