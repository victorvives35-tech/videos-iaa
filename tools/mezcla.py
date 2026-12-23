#!/usr/bin/env python
"""Mezcla el audio de una escena y lo une al vídeo mudo. Uso: python tools/mezcla.py <escena> [--solo-audio]
Lee escenas/<escena>/audio.json:
 {"salida": "01-nombre.mp4", "duracion": 10, "pistas": [
   {"file": "audio/voz.wav", "at": 0.9, "gain": 1.0, "from": 0.0, "to": 2.5, "fx": "telefono|radio|megafonia|sala|none", "tempo": 1.0, "pan": 0, "fade_in": 0, "fade_out": 0.05},
   {"sfx": "pop", "args": {"pitch": 700}, "at": 0.3, "gain": 0.5, "pan": -0.2, "loop": false} ]}
Los generadores de "sfx" están en tools/sfx.py; una escena puede añadir los suyos en escenas/<escena>/sonidos.py (funciones de nivel superior)."""
import json, os, sys, subprocess, importlib.util, tempfile
import numpy as np, soundfile as sf
from scipy import signal
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, os.path.join(ROOT, 'tools'))
import sfx as S
SR = S.SR
esc = sys.argv[1]; d = os.path.join(ROOT, 'escenas', esc); cfg = json.load(open(os.path.join(d, 'audio.json'))); DUR = cfg.get('duracion', 10)
gen = dict(S.GEN); loc = os.path.join(d, 'sonidos.py')
if os.path.exists(loc):
    sp = importlib.util.spec_from_file_location('sonidos', loc); m = importlib.util.module_from_spec(sp); sp.loader.exec_module(m); gen.update({k: v for k, v in vars(m).items() if callable(v) and not k.startswith('_')})
def stereo(x): x = np.asarray(x, np.float32); return np.stack([x, x], 1) if x.ndim == 1 else x
def fx(x, kind):
    if kind in (None, 'none'): return x
    if kind == 'telefono':  # nota de voz: banda estrecha + algo de saturación
        y = S.filt(S.filt(x, 'hp', 320, 3), 'lp', 3600, 4); return np.tanh(y * 2.2) / np.tanh(2.2) * 0.95
    if kind == 'radio':  # transistor antiguo
        y = S.filt(S.filt(x, 'hp', 380, 3), 'lp', 3000, 4); y = np.tanh(y * 3.2) / np.tanh(3.2); mono = y if y.ndim == 1 else y.mean(1); nz = S.filt(S.noise(len(mono) / SR, 'pink', 5), 'bp', (500, 3500))[:len(mono)] * 0.025; return (y.T + nz).T if y.ndim == 2 else y + nz
    if kind == 'megafonia': return S.reverb(S.filt(S.filt(x if x.ndim == 1 else x.mean(1), 'hp', 300), 'lp', 4200), decay=1.6, mix=0.3, bright=3000)
    if kind == 'sala': return S.reverb(x if x.ndim == 1 else x.mean(1), decay=1.3, mix=0.16, bright=4500)
    if kind == 'sala_grande': return S.reverb(x if x.ndim == 1 else x.mean(1), decay=2.6, mix=0.3, bright=3500)
    if kind == 'lejano': return S.reverb(S.filt(x if x.ndim == 1 else x.mean(1), 'lp', 1800), decay=3.2, mix=0.7, bright=1800)
    raise SystemExit('fx desconocido: ' + kind)
mix = np.zeros((int(DUR * SR), 2), np.float32)
for p in cfg['pistas']:
    if 'file' in p:
        x, sr = sf.read(os.path.join(d, p['file']), dtype='float32'); x = x if x.ndim == 1 else x
        if sr != SR: x = signal.resample_poly(x, SR, sr, axis=0).astype(np.float32)
        a = int(p.get('from', 0) * SR); b = int(p['to'] * SR) if p.get('to') is not None else len(x); x = x[a:b]
        if p.get('tempo', 1.0) != 1.0:  # cambia la velocidad sin cambiar el tono
            with tempfile.TemporaryDirectory() as td:
                sf.write(td + '/a.wav', x, SR); subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', td + '/a.wav', '-filter:a', f"atempo={p['tempo']}", td + '/b.wav'], check=True); x, _ = sf.read(td + '/b.wav', dtype='float32')
        if 'from' in p or p.get('to') is not None: x = S.fade(x, 0.008, 0.03)
    else:
        x = gen[p['sfx']](**p.get('args', {}))
        if p.get('loop'): reps = int(np.ceil(DUR * SR / len(x))); x = np.concatenate([x] * reps, 0)
    x = stereo(fx(x, p.get('fx')))
    if p.get('fade_in') or p.get('fade_out'): x = S.fade(x, max(p.get('fade_in', 0), 0.002), max(p.get('fade_out', 0), 0.002))
    pan = p.get('pan', 0); x = x * np.array([min(1, 1 - pan), min(1, 1 + pan)], np.float32) * p.get('gain', 1.0)
    i = int(p.get('at', 0) * SR)
    if i < len(mix): n = min(len(x), len(mix) - i); mix[i:i + n] += x[:n]
mix = S.fade(mix, 0.01, 0.12); pk = np.abs(mix).max()
# sonoridad homogénea entre clips: lleva la mezcla a un RMS objetivo y contiene los picos con un limitador
def limitador(x, thr=0.9, rel=0.15):
    from scipy.ndimage import maximum_filter1d
    env = maximum_filter1d(np.abs(x).max(1), int(0.005 * SR)); g = np.minimum(1.0, thr / np.maximum(env, 1e-9)); out = np.empty_like(g); cur = 1.0; a = np.exp(-1 / (rel * SR))
    for i in range(len(g)): cur = g[i] if g[i] < cur else 1 - (1 - cur) * a; out[i] = cur
    return (x * out[:, None]).astype(np.float32)
OBJ = cfg.get('rms_objetivo', -15.5); rms0 = 20 * np.log10(np.sqrt((mix ** 2).mean()) + 1e-9)
mix = limitador(mix * 10 ** (min(12.0, OBJ - rms0) / 20))
os.makedirs(os.path.join(ROOT, 'build'), exist_ok=True); wav = os.path.join(ROOT, 'build', esc + '.wav'); sf.write(wav, mix, SR)
rms = 20 * np.log10(np.sqrt((mix ** 2).mean()) + 1e-9); print(f'audio -> build/{esc}.wav  pico_previo={pk:.2f}  rms={rms:.1f} dBFS')
if '--solo-audio' not in sys.argv:
    vid = os.path.join(ROOT, 'build', esc + '.silent.mp4'); out = os.path.join(ROOT, 'muestras', cfg.get('salida', esc + '.mp4')); os.makedirs(os.path.dirname(out), exist_ok=True)
    # dura lo que el vídeo, medido: con -shortest, si el audio queda una milésima corto se pierden los últimos fotogramas
    dv = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=duration', '-of', 'csv=p=0', vid], capture_output=True, text=True, check=True).stdout.strip()
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', vid, '-i', wav, '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-t', dv, '-movflags', '+faststart', out], check=True); print('muestra ->', os.path.relpath(out, ROOT))
