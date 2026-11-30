"""Builds narration+music mix and ASS subtitles from timeline, then muxes the final video."""
import json, os, re, subprocess
import numpy as np

ROOT = os.path.dirname(os.path.abspath(__file__))
B = os.path.join(ROOT, 'build')
SR = 44100
TL = json.load(open(os.path.join(B, 'timeline.json')))
LEAD = TL['lead']
TOTAL = TL['total']


def decode(f):
    raw = subprocess.check_output(['ffmpeg', '-v', 'error', '-i', f, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'])
    return np.frombuffer(raw, dtype=np.float32)


# ---------- narration ----------
N = int((TOTAL + 1) * SR)
voice = np.zeros(N, np.float32)
for s in TL['scenes']:
    if s.get('sub', 0): continue
    a = decode(os.path.join(B, 'audio', s['id'] + '.mp3'))
    i = int((s['start'] + LEAD) * SR)
    voice[i:i + len(a)] += a[:N - i]

# ---------- music: dark ambient drone ----------
t = np.arange(N) / SR
rng = np.random.default_rng(1)
notes = {'A': 55.0, 'C': 65.41, 'D': 73.42, 'E': 82.41, 'F': 87.31, 'G': 98.0}
prog = [('A', 'C', 'E'), ('F', 'A', 'C'), ('D', 'F', 'A'), ('E', 'G', 'B')]
notes['B'] = 61.74
music = np.zeros(N, np.float32)
CH = 12.0
env_len = int(CH * SR)
for k in range(int(TOTAL / CH) + 2):
    chord = prog[k % 4]
    i0 = int(k * CH * SR) - int(2 * SR)
    seglen = env_len + int(4 * SR)
    tt = np.arange(seglen) / SR
    env = np.sin(np.pi * np.clip(tt / (CH + 4), 0, 1)) ** 1.5
    sig = np.zeros(seglen)
    for j, n in enumerate(chord):
        f = notes[n] * (2 if j else 1)
        for det in (-0.6, 0.6):
            sig += np.sin(2 * np.pi * (f + det) * tt + rng.uniform(0, 6)) * (0.5 if j else 0.7)
            sig += 0.25 * np.sin(2 * np.pi * 2 * (f + det) * tt)
    sig *= env
    a, b = max(i0, 0), min(i0 + seglen, N)
    if a >= b: continue
    music[a:b] += sig[a - i0:b - i0].astype(np.float32)
# airy noise bed (lowpassed)
noise = rng.normal(0, 1, N).astype(np.float32)
k = np.ones(200) / 200
noise = np.convolve(noise, k, mode='same')
music += noise * 3.0 * (0.6 + 0.4 * np.sin(2 * np.pi * t / 17))
# slow heartbeat pulse during the escape (s21..s27)
sc = {s['id']: s for s in TL['scenes'] if not s.get('sub', 0)}
hb0, hb1 = sc['r12']['start'], sc['r16']['start']
for bt in np.arange(hb0, hb1, 1.1):
    for off, amp in ((0, 1.0), (0.22, 0.6)):
        i = int((bt + off) * SR)
        L = int(0.35 * SR)
        tt = np.arange(L) / SR
        hit = np.sin(2 * np.pi * 48 * tt) * np.exp(-tt * 14) * amp * 2.2
        music[i:i + L] += hit[:max(0, N - i)].astype(np.float32)
# impact booms
for sid in ('r03', 'r15', 'r47'):
    i = int(sc[sid]['start'] * SR)
    L = int(3 * SR)
    tt = np.arange(L) / SR
    boom = (np.sin(2 * np.pi * (40 + 30 * np.exp(-tt * 6)) * tt) * np.exp(-tt * 1.6) * 5).astype(np.float32)
    music[i:i + L] += boom
music /= np.max(np.abs(music)) + 1e-9
# ---------- sound effects ----------
XF = 0.3
MAN = json.load(open(os.path.join(B, 'layers', 'manifest.json')))
_sfx = {}
def sfx(name):
    if name not in _sfx:
        a = decode(os.path.join(B, 'sfx', name + '.mp3'))
        _sfx[name] = a / (np.max(np.abs(a)) + 1e-9)
    return _sfx[name]
fx = np.zeros(N, np.float32)
def put(name, tsec, vol):
    a = sfx(name)
    i = int(max(0, tsec) * SR)
    n = min(len(a), N - i)
    if n <= 0: return
    env = np.ones(n, np.float32)
    f = min(n, int(0.05 * SR)); env[-f:] = np.linspace(1, 0, f)
    fx[i:i + n] += a[:n] * env * vol
AMB = {'hook': [('whoosh', 0.1, 0.4)], 'genius_kid': [('laugh', 0.3, 0.2)], 'flesh_curtains': [('cheer', 0.0, 0.3), ('drum', 0.1, 0.3)],
       'rebellion': [('gunshots', 0.2, 0.35)], 'space_battle': [('explosion', 0.4, 0.4)], 'portal_offer': [('whoosh', 0.05, 0.5)],
       'bomb': [('whoosh', 0.0, 0.4)], 'explosion': [('explosion', 0.0, 0.7)], 'loss': [('fire', 0.0, 0.3)], 'squalor': [('fire', 0.0, 0.15)],
       'build_gun': [('hit', 0.3, 0.3)], 'gun_click': [('stamp', 0.4, 0.5)], 'hunting': [('whoosh', 0.0, 0.4), ('gunshots', 0.6, 0.35)],
       'portal_jump': [('whoosh', 0.3, 0.5)], 'many_ricks': [('crowd', 0.0, 0.25)], 'knock_door': [('knock', 0.15, 0.6)],
       'adventures': [('whoosh', 0.0, 0.4)], 'ride': [('heli', 0.0, 0.25)], 'burp': [('hit', 0.2, 0.4)], 'meeseeks': [('pop', 0.15, 0.6)],
       'cronenberg_world': [('crowd', 0.0, 0.3)], 'bury': [('shovel', 0.2, 0.5)], 'bury_cu': [('shovel', 0.0, 0.4)], 'wubba': [('cheer', 0.0, 0.25)],
       'pickle': [('pop', 0.3, 0.6)], 'pickle_rat': [('scream', 0.4, 0.2)], 'embassy': [('gunshots', 0.1, 0.5)], 'wedding': [('bells', 0.0, 0.25)],
       'tammy': [('hit', 0.4, 0.5)], 'birdperson_falls': [('gunshots', 0.0, 0.4)], 'prison': [('stamp', 0.0, 0.3)], 'fed_crash': [('hit', 0.6, 0.5)],
       'citadel_fall': [('explosion', 0.3, 0.5)], 'prime_found': [('hit', 0.4, 0.5)], 'final_fight': [('gunshots', 0.0, 0.5), ('punch', 0.4, 0.5)],
       'victory': [('explosion', 0.0, 0.6)], 'empty': [('gulls', 0.0, 0.0)], 'stars': [('whoosh', 0.3, 0.3)], 'ending': [('whoosh', 0.0, 0.3)]}
for s_ in TL['scenes']:
    art = s_['art']; D = s_['dur'] + XF; T0 = s_['start'] - XF / 2
    at = lambda f: T0 + f * D
    if art.startswith('ch_'):
        put('whoosh', s_['start'] - 0.2, 0.45); put('hit', s_['start'] + 0.05, 0.3)
    if art.startswith('todo') or art == 'hook_list':
        put('paper', s_['start'], 0.4)
    for nm, f, v in AMB.get(art, []):
        put(nm, at(f), v)
    for Ly in MAN[art]['layers']:
        nm = Ly['file'].split('_', 2)[-1][:-4]
        if nm.startswith('ck') and 'fade' in Ly: put('ding', at(Ly['fade'][0]), 0.35)
        elif nm.startswith('st') and 'reveal' in Ly: put('scratch', at(Ly['reveal'][2]), 0.5)
        elif 'scale' in Ly and 'fade' in Ly and Ly['scale'][2] >= 1.5: put('stamp', at(Ly['scale'][4] + 0.05), 0.55)
        elif 'scale' in Ly and 'fade' in Ly and Ly['scale'][2] < 1 and Ly.get('fixed'): put('pop', at(Ly['fade'][0]), 0.25)

# duck music under voice
venv = np.convolve(np.abs(voice), np.ones(SR // 5) / (SR // 5), mode='same')
duck = 1 - 0.45 * np.clip(venv / 0.05, 0, 1)
fade = np.clip(t / 3, 0, 1) * np.clip((TOTAL + 0.5 - t) / 3, 0, 1)
mix = voice * 1.0 + music * 0.10 * duck * fade + fx * (1 - 0.35 * np.clip(venv / 0.05, 0, 1))
mix /= max(1.0, np.max(np.abs(mix)) / 0.97)
pcm = (mix * 32767).astype(np.int16)
import wave
with wave.open(os.path.join(B, 'mix.wav'), 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())

# ---------- subtitles ----------
def words_of(al):
    ch, st, en = al['characters'], al['character_start_times_seconds'], al['character_end_times_seconds']
    out, cur, cs = [], '', None
    for c, a, b in zip(ch, st, en):
        if c.isspace():
            if cur:
                out.append([cur, cs, pe])
            cur, cs = '', None
        else:
            if cs is None:
                cs = a
            cur += c
            pe = b
    if cur:
        out.append([cur, cs, pe])
    return out



NUMS = {'mil novecientos sesenta y dos': '1962', 'mil novecientos treinta y cuatro': '1934', 'mil novecientos sesenta y uno': '1961',
        'mil novecientos sesenta y tres': '1963', 'mil novecientos setenta y nueve': '1979', 'mil novecientos setenta y cinco': '1975',
        'mil novecientos setenta y ocho': '1978', 'mil novecientos sesenta': '1960', 'dos mil quince': '2015', 'dos mil trece': '2013',
        'dos mil ocho': '2008', 'dos mil once': '2011', 'treinta y seis': '36', 'ochenta y tres': '83', 'diecisiete': '17', 'cincuenta': '50', 'setenta': '70', 'mil setecientos ochenta y nueve': '1789', 'mil setecientos noventa y seis': '1796', 'mil ochocientos cuatro': '1804', 'mil ochocientos once': '1811', 'mil ochocientos quince': '1815', 'mil ochocientos veintiuno': '1821', 'seiscientos mil': '600.000', 'dos mil tres': '2003', 'dos mil cinco': '2005', 'dos mil nueve': '2009', 'ciento sesenta': '160', 'ciento veintitrés': '123', 'cien millones': '100 millones', 'veinte millones': '20 millones', 'treinta centímetros': '30 cm'}


def merge_numbers(ws):
    out, i = [], 0
    keys = sorted(NUMS, key=lambda k: -len(k.split()))
    while i < len(ws):
        for k in keys:
            kw = k.split()
            n = len(kw)
            cand = [re.sub(r'[^\wáéíóúñ]', '', w[0].lower()) for w in ws[i:i + n]]
            if cand == kw:
                tail = re.sub(r'^.*?([.,:;?!…]*)$', r'\1', ws[i + n - 1][0])
                out.append([NUMS[k] + tail, ws[i][1], ws[i + n - 1][2]])
                i += n
                break
        else:
            out.append(ws[i]); i += 1
    return out

def ts(x):
    h = int(x // 3600); m = int(x % 3600 // 60); s = x % 60
    return f'{h}:{m:02d}:{s:05.2f}'


hdr = """[Script Info]
ScriptType: v4.00+
PlayResX: 1920
PlayResY: 1080
WrapStyle: 2

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Sub,Anton,76,&H00FFFFFF,&H00FFFFFF,&H00000000,&H90000000,0,0,0,0,100,100,2,0,1,6,3,2,80,80,60,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
ev = []
for s in TL['scenes']:
    if s.get('sub', 0): continue
    al = json.load(open(os.path.join(B, 'audio', s['id'] + '.json')))
    ws = merge_numbers(words_of(al))
    off = s['start'] + LEAD
    groups, g = [], []
    for w in ws:
        g.append(w)
        txt = ' '.join(x[0] for x in g)
        if len(g) >= 3 or len(txt) >= 16 or re.search(r'[.,:;?!…]$', w[0]):
            groups.append(g); g = []
    if g:
        groups.append(g)
    for gi, g in enumerate(groups):
        gend = groups[gi + 1][0][1] if gi + 1 < len(groups) else g[-1][2] + 0.35
        for wi, w in enumerate(g):
            a = w[1]
            b = g[wi + 1][1] if wi + 1 < len(g) else gend
            parts = []
            for j, x in enumerate(g):
                word = x[0].upper().replace('...', '…')
                parts.append(('{\\c&H3CD8F5&}' + word + '{\\c&HFFFFFF&}') if j == wi else word)
            pop = '{\\fscx108\\fscy108\\t(0,90,\\fscx100\\fscy100)}' if wi == 0 else ''
            ev.append(f"Dialogue: 0,{ts(off + a)},{ts(off + b)},Sub,,0,0,0,,{pop}{' '.join(parts)}")
open(os.path.join(B, 'subs.ass'), 'w').write(hdr + '\n'.join(ev) + '\n')
print('audio+subs ready', len(ev))

if os.path.exists(os.path.join(B, 'video_noaudio.mp4')):
    out = os.path.join(ROOT, 'output', 'rick.mp4')
    os.makedirs(os.path.dirname(out), exist_ok=True)
    subprocess.check_call(['ffmpeg', '-v', 'error', '-y', '-i', os.path.join(B, 'video_noaudio.mp4'), '-i', os.path.join(B, 'mix.wav'),
                           '-vf', f"hqdn3d=3:3:4:4,ass={os.path.join(B, 'subs.ass')}", '-c:v', 'libx264', '-preset', 'medium', '-crf', '23', '-pix_fmt', 'yuv420p',
                           '-c:a', 'aac', '-b:a', '160k', '-shortest', '-movflags', '+faststart', out])
    print('final:', out)
