#!/usr/bin/env python
"""Genera las voces de tools/voces.json con un modelo abierto en local (Qwen3-TTS, Apache-2.0)
y saca tiempos por palabra con faster-whisper. Salida: build/voz/<id>_<toma>.wav + .json
Una voz con «instruct» se diseña desde cero (VoiceDesign). Una voz con «ref» (id de una toma anterior de build/voz, y
opcionalmente «ref_words»: [primera, última] palabra) clona esa toma (Base): así un personaje suena igual en otro vídeo.
El campo «libre» del .json es la transcripción sin pista: es la que hay que leer para saber si la toma dice el guion.
Uso: python tools/voz.py [--takes 2] [--only id1,id2] [--spec otro.json]"""
import json, sys, os, re, time, difflib, argparse
import numpy as np, soundfile as sf, torch
from scipy import signal
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ap = argparse.ArgumentParser(); ap.add_argument('--takes', type=int, default=2); ap.add_argument('--only', default=''); ap.add_argument('--spec', default=os.path.join(ROOT, 'tools', 'voces.json'))
a = ap.parse_args()
spec = json.load(open(a.spec)); only = set(filter(None, a.only.split(',')))
out = os.path.join(ROOT, 'build', 'voz'); os.makedirs(out, exist_ok=True)
todo = [(s, k) for s in spec if (not only or s['id'] in only) for k in range(a.takes) if not os.path.exists(os.path.join(out, f"{s['id']}_{k}.json"))]
if not todo: print('nada que generar'); sys.exit(0)
torch.set_num_threads(4)
from qwen_tts import Qwen3TTSModel
todo.sort(key=lambda sk: 'ref' in sk[0]); MODELOS = {False: 'Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign', True: 'Qwen/Qwen3-TTS-12Hz-1.7B-Base'}; model = None; cargado = None
def modelo(clon):  # un solo modelo en memoria a la vez (cada uno ocupa unos 7 GB)
    global model, cargado
    if cargado != clon:
        import gc; model = None; gc.collect(); t0 = time.time()
        model = Qwen3TTSModel.from_pretrained(MODELOS[clon], device_map='cpu', dtype=torch.float32); cargado = clon; print(f'modelo cargado en {time.time()-t0:.0f}s', flush=True)
    return model
def referencia(s):  # trozo de una toma anterior y lo que dice, para clonar esa voz
    j = json.load(open(os.path.join(out, s['ref'] + '.json'))); x, sr = sf.read(os.path.join(out, s['ref'] + '.wav'), dtype='float32'); W = j['words']
    a, b = s.get('ref_words', [0, len(W) - 1]); t0, t1 = max(0.0, W[a]['t0'] - 0.08), min(len(x) / sr, W[b]['t1'] + 0.15)
    return (x[int(t0 * sr):int(t1 * sr)], sr), ' '.join(w['w'] for w in W[a:b + 1])
from faster_whisper import WhisperModel
wm = WhisperModel('small', device='cpu', compute_type='int8')
norm = lambda w: re.sub(r'[^a-záéíóúüñ0-9]', '', w.lower().replace('’', '').replace("'", ''))
def trim(x, sr, thr=0.012, pad=0.06):
    e = np.abs(x); idx = np.where(e > thr * max(1e-9, e.max() / 0.5 if e.max() < 0.5 else 1))[0]
    if len(idx) == 0: return x
    return x[max(0, idx[0] - int(pad * sr)): min(len(x), idx[-1] + int(pad * sr * 3))]
for s, k in todo:
    torch.manual_seed(1000 + k * 77 + sum(map(ord, s['id'])))
    t0 = time.time(); lang = s.get('lang', 'Spanish'); wl = {'Spanish': 'es', 'English': 'en'}.get(lang, 'es')
    if 'ref' in s: ra, rt = referencia(s); wavs, sr = modelo(True).generate_voice_clone(text=s['text'], language=lang, ref_audio=ra, ref_text=rt)
    else: wavs, sr = modelo(False).generate_voice_design(text=s['text'], language=lang, instruct=s['instruct'])
    x = np.asarray(wavs[0], dtype=np.float32); x = trim(x, sr); x = x / max(1e-6, np.abs(x).max()) * 0.89
    base = os.path.join(out, f"{s['id']}_{k}"); sf.write(base + '.wav', x, sr)
    x16 = signal.resample_poly(x, 16000, sr).astype(np.float32)  # se pasa el array para no depender de PyAV
    segs, _ = wm.transcribe(x16, language=wl, word_timestamps=True, beam_size=5, initial_prompt=s['text'])
    hw = [{'w': w.word.strip(), 't0': round(w.start, 3), 't1': round(w.end, 3)} for sg in segs for w in sg.words]
    heard = ' '.join(w['w'] for w in hw)
    # pasa los tiempos de lo oído a las palabras del guion (alineado por secuencia; lo que no casa se interpola)
    tw = s['text'].replace('…', '… ').split(); times = [None] * len(tw)
    sm = difflib.SequenceMatcher(None, [norm(w) for w in tw], [norm(w['w']) for w in hw], autojunk=False)
    for i, j, n in sm.get_matching_blocks():
        for d in range(n): times[i + d] = (hw[j + d]['t0'], hw[j + d]['t1'])
    dur = len(x) / sr
    for i in range(len(tw)):
        if times[i] is None:
            p = next((times[j][1] for j in range(i - 1, -1, -1) if times[j]), 0.0); nx = next(((times[j][0], j) for j in range(i + 1, len(tw)) if times[j]), (dur, len(tw)))
            gap = [j for j in range(i, nx[1])]; step = (nx[0] - p) / max(1, len(gap))
            for g, j in enumerate(gap): times[j] = (round(p + g * step, 3), round(p + (g + 1) * step, 3))
    words = [{'w': w, 't0': t[0], 't1': t[1]} for w, t in zip(tw, times)]
    ratio = difflib.SequenceMatcher(None, norm(s['text']), norm(heard)).ratio()
    # OJO: la pasada anterior lleva el guion como pista (sirve para alinear tiempos, pero tiende a «oír» el guion).
    # La comprobación de verdad es esta segunda pasada sin pista: lo que se entiende a ciegas.
    segs2, _ = wm.transcribe(x16, language=wl, beam_size=5)
    libre = ' '.join(sg.text.strip() for sg in segs2)
    json.dump({'id': s['id'], 'take': k, 'text': s['text'], 'heard': heard, 'match': round(ratio, 3), 'libre': libre, 'dur': round(dur, 3), 'sr': sr, 'words': words}, open(base + '.json', 'w'), ensure_ascii=False, indent=1)
    print(f"{s['id']}_{k}: {dur:.2f}s  alineado={ratio:.2f}  gen={time.time()-t0:.0f}s  sin pista: {libre}", flush=True)
print('VOZ_DONE')
