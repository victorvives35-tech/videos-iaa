#!/usr/bin/env python3
"""DOCSTRING_PLACEHOLDER"""
import sys, os, re, json, math, time, base64, hashlib, subprocess, tempfile, unicodedata
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AUD = os.path.join(ROOT, 'audio'); API = 'https://api.elevenlabs.io'
SR = 44100; FPS = 30
KEY = os.environ.get('ELEVENLABS_API_KEY', 'proxy-injected')
CACHE = os.environ.get('LC_AUDIO_CACHE') or os.path.join(tempfile.gettempdir(), 'lc_audio_cache')
OPT = {'out': AUD, 'script': None}   # --out DIR (timing / mix / stems go there), --script FILE (use this script file)

# ───────────────────────────── ElevenLabs API ─────────────────────────────
SPENT = []   # (path, characters) for every paid call of this run

def _curl(path, args, out=None, tries=3):
    hdr = tempfile.mktemp(prefix='lc_hdr_')
    for k in range(tries):
        cmd = ['curl', '-s', '--fail-with-body', '-m', '600', '-D', hdr, API + path, '-H', 'xi-api-key: ' + KEY] + args
        if out: cmd += ['-o', out + '.part']
        r = subprocess.run(cmd, capture_output=True)
        head = open(hdr, errors='replace').read() if os.path.exists(hdr) else ''
        if os.path.exists(hdr): os.remove(hdr)
        m = re.search(r'(?im)^character-cost:\s*(\d+)', head)
        if m and int(m.group(1)): SPENT.append((path.split('?')[0], int(m.group(1))))
        if r.returncode == 0:
            if out: os.replace(out + '.part', out)
            return r.stdout
        body = r.stdout[:500] if not out else (open(out + '.part', 'rb').read()[:500] if os.path.exists(out + '.part') else b'')
        code = re.findall(r'HTTP/\S+ (\d+)', head); code = int(code[-1]) if code else 0
        if out and os.path.exists(out + '.part'): os.remove(out + '.part')
        if code in (429, 500, 502, 503, 504) or (code == 0 and r.returncode in (18, 28, 52, 56)):
            if k + 1 < tries: time.sleep(4 * (k + 1)); continue
        raise SystemExit(f'ElevenLabs {path} failed (HTTP {code}, curl {r.returncode}): {body!r}')

def api_post(path, body, out=None): return _curl(path, ['-X', 'POST', '-H', 'Content-Type: application/json', '-d', json.dumps(body)], out)
def api_get(path): return json.loads(_curl(path, []))
def api_form(path, fields, file):
    args = ['-X', 'POST', '-F', 'file=@' + file]
    for k, v in fields.items(): args += ['--form-string', f'{k}={v}']
    return json.loads(_curl(path, args))

def quota():
    d = api_get('/v1/user/subscription'); return d['character_count'], d['character_limit']

# ───────────────────────────── audio in / out ─────────────────────────────
def load(f, sr=SR, ch=2):
    raw = subprocess.check_output(['ffmpeg', '-v', 'error', '-i', f, '-vn', '-f', 'f32le', '-ac', str(ch), '-ar', str(sr), '-'])
    x = np.frombuffer(raw, np.float32)
    return x.reshape(-1, ch).copy() if ch > 1 else x.copy()

def save(f, x, sr=SR, codec='pcm_s24le', out_sr=None, extra=()):
    x = np.asarray(x, np.float32); ch = 1 if x.ndim == 1 else x.shape[1]
    cmd = ['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ac', str(ch), '-ar', str(sr), '-i', '-'] + (['-ar', str(out_sr)] if out_sr else []) + ['-c:a', codec, *extra, f]
    subprocess.run(cmd, input=x.tobytes(), check=True)

def md5(f):
    h = hashlib.md5()
    with open(f, 'rb') as fh:
        for b in iter(lambda: fh.read(1 << 20), b''): h.update(b)
    return h.hexdigest()

# ───────────────────────────── DSP helpers (numpy only) ─────────────────────────────
def db(x): return 20 * np.log10(np.maximum(np.abs(x), 1e-9))
def lin(d): return 10 ** (np.asarray(d, np.float64) / 20)
def rms(x): return float(np.sqrt(np.mean(np.square(x, dtype=np.float64)))) if len(x) else 0.0
def mono(x): return x if x.ndim == 1 else x.mean(axis=1)

def frame_rms(x, win, hop):
    """RMS of frames centred on i*hop (edges zero-padded)."""
    x = np.concatenate([np.zeros(win // 2, np.float64), np.asarray(x, np.float64), np.zeros(win, np.float64)])
    c = np.concatenate([[0.0], np.cumsum(x * x)]); idx = np.arange(0, len(x) - win - win // 2 + 1, hop)
    return np.sqrt(np.maximum(c[idx + win] - c[idx], 0) / win)

def fftfilt(x, sr, gain):
    """Zero-phase filter: gain(f) gives the linear magnitude for each frequency in Hz."""
    n = len(x); N = 1 << int(np.ceil(np.log2(n + sr)))
    X = np.fft.rfft(x, N, axis=0); g = gain(np.fft.rfftfreq(N, 1 / sr))
    return np.fft.irfft(X * (g[:, None] if x.ndim == 2 else g), N, axis=0)[:n].astype(np.float32)

def band(lo, hi, order=4):
    """Butterworth-shaped band-pass magnitude (lo / hi in Hz, None = open)."""
    def g(f):
        m = np.ones_like(f)
        if lo: m = m / np.sqrt(1 + (lo / np.maximum(f, 1e-6)) ** (2 * order))
        if hi: m = m / np.sqrt(1 + (f / hi) ** (2 * order))
        return m
    return g

def kweight(f):
    """ITU-R BS.1770 K-weighting magnitude (the 48 kHz biquads evaluated at absolute frequency)."""
    z = np.exp(-2j * np.pi * np.minimum(f, 23999) / 48000)
    H = lambda b, a: (b[0] + b[1] * z + b[2] * z * z) / (a[0] + a[1] * z + a[2] * z * z)
    return np.abs(H([1.53512485958697, -2.69169618940638, 1.19839281085285], [1, -1.69065929318241, 0.73248077421585])
                  * H([1.0, -2.0, 1.0], [1, -1.99004745483398, 0.99007225036621]))

def lufs(x, sr=SR):
    """Integrated loudness (BS.1770-4 gating) of a mono or stereo signal."""
    y = fftfilt(x if x.ndim == 2 else x[:, None], sr, kweight).astype(np.float64); blk, hop = int(.4 * sr), int(.1 * sr)
    if len(y) < blk: return -70.0
    c = np.concatenate([np.zeros((1, y.shape[1])), np.cumsum(y * y, axis=0)]); idx = np.arange(0, len(y) - blk + 1, hop)
    p = ((c[idx + blk] - c[idx]) / blk).sum(axis=1); l = -0.691 + 10 * np.log10(np.maximum(p, 1e-12))
    g = p[l > -70]
    if not len(g): return -70.0
    rel = -0.691 + 10 * np.log10(g.mean()) - 10; g = p[(l > -70) & (l > rel)]
    return float(-0.691 + 10 * np.log10(g.mean())) if len(g) else -70.0

def oversample4(x):
    """4x band-limited interpolation of a mono signal (for true-peak work)."""
    n = len(x); X = np.fft.rfft(x); Y = np.zeros(2 * n + 1, complex); Y[:len(X)] = X
    return np.fft.irfft(Y, 4 * n) * 4

def true_peak_db(x):
    x = x if x.ndim == 2 else x[:, None]
    return float(db(max(np.abs(oversample4(x[:, c].astype(np.float64))).max() for c in range(x.shape[1]))))

def follow(x, rate, att, rel):
    """One-pole attack / release smoother on a control-rate signal."""
    a = math.exp(-1 / max(att * rate, 1e-6)); r = math.exp(-1 / max(rel * rate, 1e-6)); y = np.empty(len(x)); s = float(x[0]) if len(x) else 0.0
    for i, v in enumerate(np.asarray(x, np.float64).tolist()):
        c = a if v > s else r; s = c * s + (1 - c) * v; y[i] = s
    return y

def smooth(x, n):
    """Zero-phase raised-cosine smoothing over n samples."""
    n = max(1, int(n))
    if n < 3: return np.asarray(x, np.float64)
    w = np.hanning(n + 2)[1:-1]; w /= w.sum()
    return np.convolve(np.pad(np.asarray(x, np.float64), (n // 2, n - 1 - n // 2), mode='edge'), w, 'valid')

def ebur128(f):
    """Independent meter (ffmpeg): integrated LUFS, loudness range, true peak dBTP."""
    r = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', f, '-vn', '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
    tail = r[r.rfind('Summary:'):]
    g = lambda pat: float(re.search(pat, tail).group(1))
    return {'I': g(r'I:\s+(-?[\d.]+) LUFS'), 'LRA': g(r'LRA:\s+(-?[\d.]+) LU'), 'TP': g(r'Peak:\s+(-?[\d.]+) dBFS')}

# ───────────────────────────── text ─────────────────────────────
TAG = re.compile(r'\[[^\]]*\]')
ONES = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split()
TENS = 'zero ten twenty thirty forty fifty sixty seventy eighty ninety'.split()

def num_words(n):
    if n < 20: return ONES[n]
    if n < 100: return TENS[n // 10] + ('' if n % 10 == 0 else ' ' + ONES[n % 10])
    if n < 1000: return ONES[n // 100] + ' hundred' + ('' if n % 100 == 0 else ' ' + num_words(n % 100))
    if n < 10 ** 6: return num_words(n // 1000) + ' thousand' + ('' if n % 1000 == 0 else ' ' + num_words(n % 1000))
    return ' '.join(ONES[int(c)] for c in str(n))

def num_readings(tok):
    """Ways a digit token can be read aloud ('2019' -> twenty nineteen / two thousand nineteen, '5:58' -> five fifty eight)."""
    m = re.fullmatch(r'(\d{1,2}):(\d{2})', tok)
    if m:
        h, mi = int(m.group(1)), int(m.group(2))
        return [num_words(h) + " o'clock", num_words(h)] if mi == 0 else [num_words(h) + (' oh ' if mi < 10 else ' ') + num_words(mi)]
    m = re.fullmatch(r'(\d+)(st|nd|rd|th)?', tok.replace(',', ''))
    if not m: return []
    n = int(m.group(1)); out = [num_words(n)]
    if 1100 <= n <= 2099 and ',' not in tok:
        a, b = divmod(n, 100); y = num_words(a) + (' hundred' if b == 0 else (' oh ' + ONES[b] if b < 10 else ' ' + num_words(b)))
        out = [y] + out if n < 2000 or n >= 2010 else out + [y]
    return out

ABBR = {'mr': 'mister', 'mrs': 'missus', 'dr': 'doctor', 'vs': 'versus', 'ok': 'okay', '&': 'and'}
def norm_tokens(word):
    """A written word -> the list of lower-case spoken tokens it stands for."""
    w = unicodedata.normalize('NFKD', word.lower().replace('’', "'")); w = ''.join(c for c in w if not unicodedata.combining(c))
    w = w.replace('%', ' percent ').replace('&', ' and ').replace('$', ' dollars ')
    out = []
    for p in re.split(r'[\s\-–—/]+', w):
        p = p.strip('.,!?;"()…\'') if not re.fullmatch(r'\d{1,2}:\d{2}[.,!?;]*', p) else p.rstrip('.,!?;')
        p = p.strip(':')
        if not p: continue
        if p in ABBR: out.append(ABBR[p]); continue
        r = num_readings(p)
        if r: out += r[0].split(); continue
        p = re.sub(r"[^a-z0-9']", '', p)
        if p: out.append(p)
    return out

def strip_tags(s): return re.sub(r'\s+', ' ', TAG.sub(' ', s)).strip()

def align(ref, hyp):
    """Minimum edit alignment of two token lists -> list of (op, i, j) with op in '=', 'S', 'D' (ref token missing), 'I' (extra hyp token)."""
    n, m = len(ref), len(hyp); D = np.zeros((n + 1, m + 1), np.int32); D[:, 0] = np.arange(n + 1); D[0, :] = np.arange(m + 1)
    for i in range(1, n + 1):
        ri = ref[i - 1]; row = D[i]; prev = D[i - 1]
        for j in range(1, m + 1):
            row[j] = min(prev[j - 1] + (ri != hyp[j - 1]), prev[j] + 1, row[j - 1] + 1)
    ops = []; i, j = n, m
    while i or j:
        if i and j and D[i, j] == D[i - 1, j - 1] + (ref[i - 1] != hyp[j - 1]): ops.append(('=' if ref[i - 1] == hyp[j - 1] else 'S', i - 1, j - 1)); i -= 1; j -= 1
        elif i and D[i, j] == D[i - 1, j] + 1: ops.append(('D', i - 1, None)); i -= 1
        else: ops.append(('I', None, j - 1)); j -= 1
    return ops[::-1]

def compare_text(ref_words, hyp_words):
    """ref_words / hyp_words: [{'w', 's', 'e', ...}] -> WER details and matched word pairs.
       Spelling variants that read the same aloud ('41' / 'forty-one', 'glow up' / 'glow-up', '2019') are not errors."""
    R = [(t, k, n == 0) for k, w in enumerate(ref_words) for n, t in enumerate(norm_tokens(w['w']))]
    H = [(t, k, n == 0) for k, w in enumerate(hyp_words) for n, t in enumerate(norm_tokens(w['w']))]
    ops = align([r[0] for r in R], [h[0] for h in H])
    # forgive mismatch runs whose letters are the same (compounds) or that are an alternative reading of a number
    runs = []; cur = None
    for o in ops:
        if o[0] == '=':
            if cur: runs.append(cur); cur = None
        else:
            cur = cur or []; cur.append(o)
    if cur: runs.append(cur)
    forgiven = set()
    for run in runs:
        ri = [o[1] for o in run if o[1] is not None]; hj = [o[2] for o in run if o[2] is not None]
        a = ''.join(R[i][0] for i in ri); b = ''.join(H[j][0] for j in hj)
        alts = {b}
        for k in sorted({H[j][1] for j in hj}):
            for alt in num_readings(hyp_words[k]['w'].strip('.,!?;"\'').lower()) [1:]: alts.add(b.replace(''.join(norm_tokens(hyp_words[k]['w'])), alt.replace(' ', '')))
        if a and (a in alts or a.replace("'", '') in {x.replace("'", '') for x in alts}): forgiven.update(id(o) for o in run)
    errs = [o for o in ops if o[0] != '=' and id(o) not in forgiven]
    pairs = [(R[i][1], H[j][1]) for op, i, j in ops if op == '=' and R[i][2] and H[j][2]]
    sub = [(ref_words[R[i][1]]['w'], hyp_words[H[j][1]]['w'], ref_words[R[i][1]]['s']) for op, i, j in errs if op == 'S']
    dele = [(ref_words[R[i][1]]['w'], ref_words[R[i][1]]['s']) for op, i, j in errs if op == 'D']
    ins = [(hyp_words[H[j][1]]['w'], hyp_words[H[j][1]]['s']) for op, i, j in errs if op == 'I']
    return {'n': len(R), 'errors': len(errs), 'wer': len(errs) / max(1, len(R)), 'sub': sub, 'del': dele, 'ins': ins, 'pairs': pairs}

# ───────────────────────────── speech-to-text / forced alignment ─────────────────────────────
def _flac16(f):
    """16 kHz mono FLAC copy for upload (lossless container: no encoder delay, so word times stay exact)."""
    os.makedirs(CACHE, exist_ok=True); o = os.path.join(CACHE, 'up_' + md5(f) + '.flac')
    if not os.path.exists(o): subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f, '-vn', '-ac', '1', '-ar', '16000', '-c:a', 'flac', o], check=True)
    return o

STT_MODEL = 'scribe_v1'
def stt(f):
    """ElevenLabs Scribe transcript with word times: {'text', 'words': [{'w','s','e'}], 'events': [{'w','s','e'}]} (cached by content)."""
    os.makedirs(CACHE, exist_ok=True); cf = os.path.join(CACHE, f'stt_{STT_MODEL}_{md5(f)}.json')
    if os.path.exists(cf): return json.load(open(cf))
    d = api_form('/v1/speech-to-text', {'model_id': STT_MODEL, 'timestamps_granularity': 'word', 'language_code': 'en', 'tag_audio_events': 'true'}, _flac16(f))
    out = {'text': d.get('text', ''), 'words': [{'w': w['text'], 's': w['start'], 'e': w['end']} for w in d.get('words', []) if w.get('type') == 'word'],
           'events': [{'w': w['text'], 's': w['start'], 'e': w['end']} for w in d.get('words', []) if w.get('type') == 'audio_event']}
    json.dump(out, open(cf, 'w')); return out

def forced_align(f, text):
    """ElevenLabs forced alignment of a known text to an audio file -> [{'w','s','e'}] (cached)."""
    os.makedirs(CACHE, exist_ok=True); cf = os.path.join(CACHE, f'fa_{md5(f)}_{hashlib.md5(text.encode()).hexdigest()}.json')
    if os.path.exists(cf): return json.load(open(cf))
    d = api_form('/v1/forced-alignment', {'text': text}, _flac16(f))
    out = [{'w': w['text'], 's': w['start'], 'e': w['end']} for w in d.get('words', []) if w['text'].strip()]
    json.dump(out, open(cf, 'w')); return out

# ───────────────────────────── pitch / delivery ─────────────────────────────
def pitch_track(x, sr=16000, fmin=60, fmax=420, hop=0.01, win=0.045):
    """Autocorrelation pitch tracker. x: mono at `sr`. Returns (frame times, f0 in Hz with 0 = unvoiced, frame level in dB).
       Normalised autocorrelation per 45 ms frame; the shortest lag within 12 % of the best peak wins (guards against
       octave-down errors), then octave jumps against the running median are folded back and isolated frames dropped."""
    W, Hp = int(win * sr), int(hop * sr); n = max(0, (len(x) - W) // Hp + 1)
    if n < 5: return np.zeros(0), np.zeros(0), np.zeros(0)
    idx = np.arange(W)[None, :] + Hp * np.arange(n)[:, None]; fr = x[idx].astype(np.float64); fr = fr - fr.mean(axis=1, keepdims=True)
    lvl = db(np.sqrt((fr ** 2).mean(axis=1))); N = 1 << int(np.ceil(np.log2(2 * W)))
    ac = np.fft.irfft(np.abs(np.fft.rfft(fr, N, axis=1)) ** 2, N, axis=1)[:, :W]
    c = np.concatenate([np.zeros((n, 1)), np.cumsum(fr ** 2, axis=1)], axis=1); lags = np.arange(W)
    nac = ac / np.sqrt(np.maximum((c[:, W - lags] - c[:, [0]]) * (c[:, [W]] - c[:, lags]), 1e-12))
    lo, hi = int(sr / fmax), min(W // 2, int(sr / fmin)); seg = nac[:, lo:hi + 1]; mx = seg.max(axis=1)
    loc = (seg[:, 1:-1] > seg[:, :-2]) & (seg[:, 1:-1] >= seg[:, 2:]) & (seg[:, 1:-1] >= 0.88 * mx[:, None])
    k = np.where(loc.any(axis=1), loc.argmax(axis=1) + 1, seg.argmax(axis=1)) + lo; r = np.arange(n)
    a, b, cc = nac[r, k - 1], nac[r, k], nac[r, np.minimum(k + 1, W - 1)]; den = a - 2 * b + cc
    lag = k + np.where(np.abs(den) > 1e-9, 0.5 * (a - cc) / np.where(np.abs(den) > 1e-9, den, 1), 0)
    f0 = np.where((b > 0.6) & (lvl > np.percentile(lvl, 95) - 30), sr / lag, 0.0); v = f0 > 0
    if v.sum() > 10:
        med = np.median(f0[v]); st = 12 * np.log2(np.where(v, f0, med) / med)
        run = np.array([np.median(st[max(0, i - 25):i + 26][v[max(0, i - 25):i + 26]]) if v[max(0, i - 25):i + 26].any() else 0 for i in range(n)])
        d = st - run; f0 = np.where(v & (d > 8), f0 / 2, f0); f0 = np.where(v & (d < -8), f0 * 2, f0); vv = f0 > 0
        f0[vv & ~(np.roll(vv, 1) & np.roll(vv, 2)) & ~(np.roll(vv, -1) & np.roll(vv, -2)) & ~(np.roll(vv, 1) & np.roll(vv, -1))] = 0
    return np.arange(n) * hop + win / 2, f0, lvl

def delivery_stats(t, f0, lvl, t0, t1):
    """Pitch / energy proxies of the narration between t0 and t1."""
    m = (t >= t0) & (t < t1); v = m & (f0 > 0)
    if v.sum() < 8: return None
    st = 12 * np.log2(f0[v] / 100.0); act = m & (lvl > np.percentile(lvl, 95) - 30)
    return {'f0': float(np.median(f0[v])), 'st_sd': float(st.std()), 'st_range': float(np.percentile(st, 95) - np.percentile(st, 5)),
            'lvl': float(db(np.sqrt(np.mean(lin(lvl[act]) ** 2)))) if act.any() else -90.0,
            'lvl_range': float(np.percentile(lvl[act], 95) - np.percentile(lvl[act], 10)) if act.sum() > 4 else 0.0}

def liveliness(x16, words):
    """Proxy score of how lively a narration take is: pitch movement, energy movement and pace variety (higher = livelier)."""
    t, f0, lvl = pitch_track(x16); v = f0 > 0
    if v.sum() < 20: return {'score': 0.0}
    st = 12 * np.log2(f0[v] / np.median(f0[v])); act = lvl > np.percentile(lvl, 95) - 30
    durs = np.array([w['e'] - w['s'] for w in words]); syl = np.array([max(1, len(re.findall(r'[aeiouy]+', w['w'].lower()))) for w in words])
    sent = []; cur = []
    for w in words:
        cur.append(w)
        if re.search(r'[.!?…]["\']?$', w['w']): sent.append(cur); cur = []
    if cur: sent.append(cur)
    sm = [np.median([f for f, tt in zip(f0[v], t[v]) if s[0]['s'] <= tt <= s[-1]['e']] or [np.median(f0[v])]) for s in sent]
    out = {'f0': float(np.median(f0[v])), 'st_sd': float(st.std()), 'st_range': float(np.percentile(st, 95) - np.percentile(st, 5)),
           'lvl_range': float(np.percentile(lvl[act], 95) - np.percentile(lvl[act], 10)), 'rate_sd': float(np.std(durs / syl) / max(1e-6, np.mean(durs / syl))),
           'sent_st_sd': float(np.std(12 * np.log2(np.array(sm) / np.median(f0[v])))) if len(sm) > 1 else 0.0, 'syl_per_s': float(syl.sum() / max(1e-6, durs.sum()))}
    out['score'] = round(out['st_sd'] / 3.0 + out['st_range'] / 10.0 + out['sent_st_sd'] / 2.0 + out['lvl_range'] / 20.0 + out['rate_sd'], 3)
    return out

# ───────────────────────────── generated library: effects ─────────────────────────────
# Loudness of an effect's loudest 100 ms (K-weighted) relative to the narration's speech level, per category (dB).
CAT_LEVEL = {'impact': 0, 'comic': -3, 'voice': -4, 'musical': -5, 'machine': -6, 'riser': -7, 'sting': -2, 'foley': -9, 'ui': -11, 'loop': -13, 'logo': -1}
# name: (prompt, seconds asked from the generator, category)
SFX = {
 # the original library (prompts unchanged so a regenerated file stays the same kind of sound)
 'pop': ('cartoon pop, short bubbly pop sound', 0.5, 'comic'), 'whoosh': ('fast cartoon whoosh swish', 0.6, 'foley'),
 'ding': ('bright positive bell ding, game correct answer', 1.0, 'musical'), 'buzz': ('single housefly buzzing around close', 1.6, 'loop'),
 'crack': ('glass mirror cracking sharply', 1.2, 'impact'), 'meow': ('grumpy unimpressed cat meow, short', 1.0, 'voice'),
 'tick': ('fast clock ticking, cartoon time passing', 1.5, 'loop'), 'splat': ('wet cartoon splat', 0.6, 'comic'),
 'slide': ('paper envelope sliding across wooden floor', 0.9, 'foley'), 'sparkle': ('magical sparkle chime shimmer', 1.5, 'musical'),
 'heart': ('dreamy romantic harp glissando, cartoon love', 2.0, 'musical'), 'boom': ('deep cinematic impact boom with short riser, punchy', 1.4, 'impact'),
 'riser': ('game show suspense riser building tension', 2.5, 'riser'), 'bell': ('shop door bell jingle', 1.0, 'musical'),
 'snap': ('plastic snapping in half, sharp crack', 0.5, 'comic'), 'gulp': ('cartoon swallow gulp sound', 0.7, 'comic'),
 'trimmer': ('electric hedge trimmer revving up', 1.6, 'machine'), 'drumroll': ('snare drum roll, short', 1.6, 'riser'),
 'levelup': ('video game level up jingle, short and happy', 1.4, 'musical'), 'scratch': ('vinyl record scratch stop', 0.8, 'comic'),
 'alarm': ('emergency alarm siren, two short beeps', 1.3, 'machine'), 'spray': ('high pressure water power washer spray burst', 1.8, 'machine'),
 'scream': ('cartoon man high pitched comedic scream', 1.5, 'voice'), 'baby': ('baby starts crying suddenly', 1.6, 'voice'),
 'bark': ('small dog single happy bark', 0.6, 'voice'), 'notif': ('smartphone notification chime', 0.7, 'foley'),
 'crunch': ('single crispy crunchy bite, chewing a chip', 0.8, 'foley'), 'steps': ('cartoon footsteps walking on wooden floor, four steps', 1.6, 'foley'),
 'run': ('fast cartoon running footsteps scurry', 1.4, 'foley'), 'vibrate': ('smartphone vibrating on a hard table, two buzzes', 1.4, 'foley'),
 'door': ('wooden door creaking open', 1.3, 'foley'), 'slam': ('door slamming shut', 0.7, 'impact'), 'hiss': ('cat hissing, short', 0.8, 'voice'),
 'rewind': ('tape rewind sound effect, fast vhs rewind', 1.4, 'riser'), 'gasp': ('man gasps in shock, short', 0.7, 'voice'), 'thud': ('heavy cartoon thud impact', 0.6, 'impact'),
 'choir': ('heavenly angel choir ahh, reveal', 2.0, 'musical'), 'sniff': ('person sniffing twice', 1.0, 'voice'), 'slidedown': ('slide whistle going down, cartoon fail', 1.0, 'comic'),
 'slideup': ('slide whistle going up, cartoon', 0.9, 'comic'), 'crack2': ('cartoon bone crunch crack', 0.6, 'comic'), 'stomp': ('giant heavy footstep stomp with rumble', 0.9, 'impact'),
 'type': ('fast phone keyboard typing taps', 1.0, 'foley'), 'send': ('message sent swoosh blip', 0.5, 'foley'), 'cup': ('ceramic cup dropping and breaking', 0.9, 'impact'),
 'birds': ('morning birds chirping outside, calm', 3.0, 'loop'), 'clipper': ('electric hair clipper buzzing', 1.6, 'machine'), 'twinkle': ('single bright tooth sparkle ting', 0.7, 'musical'),
 'wobble': ('cartoon wobble boing spring', 0.8, 'comic'), 'sad': ('sad trombone wah wah wah', 1.8, 'musical'), 'tada': ('short triumphant fanfare ta-da', 1.3, 'musical'),
 'cafe': ('quiet cafe terrace ambience, cups and soft chatter', 4.0, 'loop'), 'zip': ('quick cartoon zip dash away', 0.5, 'comic'), 'suspense': ('low suspense drone hit, dramatic dun dun', 1.6, 'riser'),
 'hmm': ('man humming confused hmm?', 0.7, 'voice'), 'squeak': ('rubber squeak, cartoon', 0.4, 'comic'),
 # acting: body, cloth, props (dry, close, one event each)
 'cloth': ('Foley: one short cloth rustle, cotton hoodie sleeve moving, close microphone, dry, no reverb', 0.5, 'foley'),
 'cloth2': ('Foley: quick fabric swish as a person turns around fast, jacket rustle, close, dry', 0.6, 'foley'),
 'swish': ('Very short fast arm swing whoosh, quick thin air swish, dry, single', 0.5, 'foley'),
 'swoosh': ('Longer smooth whoosh passing by, soft air movement rising then fading, single', 0.9, 'foley'),
 'thump': ('Foley: body flopping onto a mattress, single dull soft heavy thump, dry, no debris', 0.6, 'impact'),
 'creak': ('Foley: wooden chair creaking once as someone sits down, single short creak, close, dry', 0.8, 'foley'),
 'handle': ('Foley: door handle pressed down and latch click, close microphone, dry', 0.7, 'foley'),
 'slap': ('Cartoon facepalm, single hand slap on forehead, dry, short', 0.5, 'comic'),
 'tumble': ('Cartoon tumble and crash, body falling with clattering pots and a final thud, comedic', 1.4, 'impact'),
 'heartbeat': ('Two nervous heartbeats, thump-thump thump-thump, close, deep, dry', 1.3, 'foley'),
 'drip': ('Single cartoon water drop plop, sweat drop, bright, dry', 0.5, 'comic'),
 'poof': ('Cartoon poof, soft puff of smoke disappearing, short', 0.6, 'comic'),
 # cartoon comedy
 'blink': ('Cartoon eye blink, two tiny quick high plinks on a xylophone, dry, very short', 0.5, 'comic'),
 'eyepop': ('Cartoon eyes popping out, short comedic spring pop with a tiny honk, single', 0.6, 'comic'),
 'drop': ('Cartoon sinking feeling, low pitch sliding steadily downward, stomach drop, comedic dread, short', 0.9, 'comic'),
 'boing': ('Cartoon spring boing, single bouncy jaw harp boing, dry, close, no reverb', 0.8, 'comic'),
 'bonk': ('Cartoon bonk on the head, single hollow wooden coconut knock, dry, very short', 0.5, 'comic'),
 'timpani': ('Single dramatic timpani drum hit, low note, orchestral, short decay', 1.2, 'impact'),
 'crickets': ('Awkward silence, crickets chirping at night, steady, nothing else', 3.0, 'loop'),
 'harp': ('Bright harp glissando sweeping upward, clean, single', 1.4, 'musical'),
 'tiptoe': ('Cartoon tiptoe sneaking, four soft pizzicato string plucks rising, dry', 1.4, 'comic'),
 'rimshot': ('Comedy rimshot, ba-dum-tss on snare and cymbal, single', 1.3, 'musical'),
 # phone and keyboard
 'key': ('Single mechanical keyboard key press click, close, dry', 0.5, 'ui'),
 'keys': ('Fast burst of typing on a laptop keyboard, close, dry', 1.2, 'foley'),
 'ring': ('Smartphone ringtone, soft marimba melody, incoming call, one phrase', 1.8, 'foley'),
 'hangup': ('Phone call ended tone, two short low beeps', 0.6, 'ui'),
 'shutter': ('Smartphone camera shutter click, single', 0.5, 'ui'),
 # crowd, for the wedding
 'applause': ('Small group of people applauding with one cheer, indoors, short', 2.0, 'voice'),
 'crowdgasp': ('Small crowd gasping in shock all at once, indoors, short', 1.0, 'voice'),
}
# one generation cut into single events: name -> (prompt, seconds, how many events, category); the events become name1..nameN
SFX_SLICED = {'step': ('Four separate slow footsteps of sneakers on a wooden floor, close microphone, dry, a clear silence between each step', 3.0, 4, 'foley'),
              'tap': ('Four separate soft finger taps on a glass phone screen, close, dry, a clear silence between each tap', 2.0, 4, 'ui')}
# synthesised in numpy (exact timing, no generation cost): name -> category
SFX_SYNTH = {'hudtick': 'ui', 'blip': 'ui', 'fill': 'ui', 'ticktock': 'ui', 'confirm': 'ui', 'deny': 'ui'}
OLD_VOL = {'buzz': 0.4, 'tick': 0.5, 'riser': 0.4, 'drumroll': 0.5, 'trimmer': 0.55, 'spray': 0.5, 'scream': 0.5, 'baby': 0.45, 'boom': 0.7, 'heart': 0.5, 'alarm': 0.45,
           'sparkle': 0.5, 'steps': 0.5, 'run': 0.5, 'birds': 0.3, 'cafe': 0.3, 'choir': 0.5, 'rewind': 0.6, 'clipper': 0.5, 'type': 0.45, 'whoosh': 0.4, 'suspense': 0.7, 'stomp': 0.8}

def sfx_cat(name):
    if name in SFX: return SFX[name][2]
    if name in SFX_SYNTH: return SFX_SYNTH[name]
    b = name.rstrip('0123456789')
    if b in SFX_SLICED: return SFX_SLICED[b][3]
    return 'sting' if name.startswith('sting:') else 'logo' if name == 'logo' else 'comic'

def sfx_file(name):
    if name.startswith('sting:'): return f'{AUD}/music/sting_{name[6:]}.mp3'
    if name == 'logo': return f'{AUD}/music/logo.wav'
    for ext in ('mp3', 'wav'):
        if os.path.exists(f'{AUD}/sfx/{name}.{ext}'): return f'{AUD}/sfx/{name}.{ext}'
    return f'{AUD}/sfx/{name}.mp3'

def clip_meta(f):
    """Measure one clip: audible onset and end (s), time of the loudest moment, loudest 100 ms (K-weighted dB), sample peak (dB)."""
    x = load(f, SR, 1); hop = 64; lv = db(frame_rms(x, 256, hop)); pk = float(lv.max()); ab = np.where(lv > max(pk - 30, -60))[0]
    tail = np.where(lv > max(pk - 45, -66))[0]; y = fftfilt(x, SR, kweight)
    return {'on': round(max(0.0, ab[0] * hop / SR - 0.004), 4), 'end': round(min(len(x) / SR, tail[-1] * hop / SR + 0.03), 4), 'pk': round(int(lv.argmax()) * hop / SR, 4),
            'lvl': round(float(db(frame_rms(y, int(.1 * SR), 441).max())), 2), 'peak': round(float(db(np.abs(x).max())), 2), 'len': round(len(x) / SR, 4), 'size': os.path.getsize(f)}

_INDEX = {}
def sfx_meta(name):
    """Onset / level record of an effect: from audio/sfx/index.json when it matches the file on disk, else measured now."""
    if not _INDEX and os.path.exists(f'{AUD}/sfx/index.json'): _INDEX.update(json.load(open(f'{AUD}/sfx/index.json')))
    f = sfx_file(name)
    if not os.path.exists(f): raise SystemExit(f'no sound file for {name!r} ({os.path.relpath(f, ROOT)}): run "audio.py sfx" / "audio.py music", or fix the cue name')
    m = _INDEX.get(name)
    if not m or m.get('size') != os.path.getsize(f): m = clip_meta(f); _INDEX[name] = m
    return m

def synth_ui(name):
    """Tiny interface sounds, synthesised so they start on the sample: returns mono float array."""
    t = lambda d: np.arange(int(d * SR)) / SR
    def ping(f, d, decay, h2=0.0): tt = t(d); return np.sin(2 * np.pi * f * tt + h2 * np.sin(2 * np.pi * 2 * f * tt)) * np.exp(-tt / decay) * np.minimum(1, tt / 0.0015)
    if name == 'hudtick': return 0.8 * ping(2093, 0.06, 0.012, 0.3)                                   # count-up tick (C7), 60 ms
    if name == 'blip': return 0.7 * np.concatenate([ping(1318.5, 0.05, 0.03), ping(1975.5, 0.09, 0.035)])   # select blip E6 -> B6
    if name == 'confirm': return 0.7 * np.concatenate([ping(1046.5, 0.07, 0.04), ping(1568, 0.07, 0.04), ping(2093, 0.16, 0.06)])   # C6 G6 C7
    if name == 'deny': return 0.7 * np.concatenate([ping(311, 0.11, 0.06, 0.8), ping(233, 0.2, 0.08, 0.8)])   # low two-tone
    if name == 'fill':                                                                                 # meter fill: 0.8 s rising tone with fine steps
        tt = t(0.8); f = 523.25 * 2 ** (np.floor(tt / 0.8 * 24) / 12); ph = 2 * np.pi * np.cumsum(f) / SR
        return 0.5 * (np.sin(ph) + 0.3 * np.sin(2 * ph)) * (0.6 + 0.4 * (((tt * 30) % 1) < 0.6)) * np.minimum(1, tt / 0.005) * np.minimum(1, (0.8 - tt) / 0.03)
    if name == 'ticktock':                                                                             # vote clock: 4 s loop at 120 bpm, tick (high) tock (low)
        out = np.zeros(int(4.0 * SR)); rng = np.random.default_rng(7)
        for k in range(8):
            f = 1760 if k % 2 == 0 else 1245; c = ping(f, 0.09, 0.016, 0.2) + 0.25 * rng.standard_normal(int(0.09 * SR)) * np.exp(-t(0.09) / 0.004)
            i = int(k * 0.5 * SR); out[i:i + len(c)] += (0.8 if k % 2 == 0 else 0.65) * c
        return out
    raise KeyError(name)

def slice_events(x, n):
    """Cut a mono recording of n separate events into n clips (onset to decay), by energy."""
    hop = 128; lv = db(frame_rms(x, 512, hop)); pk = lv.max(); on = lv > pk - 28; segs = []; i = 0
    while i < len(on):
        if on[i]:
            j = i
            while j < len(on) and (on[j] or on[j:j + int(0.09 * SR / hop)].any()): j += 1
            segs.append((i, j, lv[i:j].max())); i = j
        else: i += 1
    segs = sorted(sorted(segs, key=lambda s: -s[2])[:n]); out = []
    for k, (i, j, _) in enumerate(segs):
        a = max(0, i * hop - int(0.006 * SR)); b = min(len(x), j * hop + int(0.12 * SR))
        if k + 1 < len(segs): b = min(b, segs[k + 1][0] * hop - int(0.01 * SR))
        c = x[a:b].copy(); f = int(0.03 * SR); c[-f:] *= np.linspace(1, 0, f); out.append(c)
    return out

def gen_sfx(prompt, seconds, out, loop=False):
    body = {'text': prompt, 'duration_seconds': max(0.5, seconds), 'prompt_influence': 0.7 if not loop else 0.5, 'model_id': 'eleven_text_to_sound_v2'}
    if loop: body['loop'] = True
    api_post('/v1/sound-generation?output_format=mp3_44100_128', body, out)

def sfx(only=None):
    """Generate what is missing in audio/sfx/ (never regenerates an existing file) and rebuild audio/sfx/index.json."""
    os.makedirs(f'{AUD}/sfx', exist_ok=True)
    for k, (p, d, cat) in SFX.items():
        f = f'{AUD}/sfx/{k}.mp3'
        if (only and k not in only) or (os.path.exists(f) and os.path.getsize(f) > 2000): continue
        gen_sfx(p, d, f); print('sfx', k, os.path.getsize(f), flush=True)
    for k, (p, d, n, cat) in SFX_SLICED.items():
        if (only and k not in only) or all(os.path.exists(f'{AUD}/sfx/{k}{i + 1}.wav') for i in range(n)): continue
        src = f'{CACHE}/src_{k}.mp3'; os.makedirs(CACHE, exist_ok=True)
        for attempt in range(3):
            gen_sfx(p, d, src); parts = slice_events(load(src, SR, 1), n)
            if len(parts) == n and all(len(c) > 0.04 * SR for c in parts): break
        else: raise SystemExit(f'sfx {k}: could not get {n} separate events out of the generation')
        for i, c in enumerate(parts): save(f'{AUD}/sfx/{k}{i + 1}.wav', c / max(1e-9, np.abs(c).max()) * 0.8, codec='pcm_s16le')
        print('sfx', k, 'x', n, [round(len(c) / SR, 2) for c in parts], flush=True)
    for k in SFX_SYNTH:
        f = f'{AUD}/sfx/{k}.wav'
        if not os.path.exists(f): save(f, synth_ui(k), codec='pcm_s16le'); print('sfx', k, 'synth', flush=True)
    names = sorted({os.path.splitext(n)[0] for n in os.listdir(f'{AUD}/sfx') if n.endswith(('.mp3', '.wav'))})
    idx = {}
    for n in names: m = clip_meta(sfx_file(n)); m['cat'] = sfx_cat(n); idx[n] = m
    json.dump(idx, open(f'{AUD}/sfx/index.json', 'w'), indent=0, sort_keys=True); _INDEX.clear(); _INDEX.update(idx)
    late = sorted(((m['on'], n) for n, m in idx.items() if m['on'] > 0.03), reverse=True)
    print(f'sfx index: {len(idx)} effects; leading silence trimmed at mix time, median {np.median([m["on"] for m in idx.values()]) * 1e3:.0f} ms, worst {late[0][1] if late else "-"} {late[0][0] * 1e3 if late else 0:.0f} ms')

# ───────────────────────────── generated library: ambience, music, stingers, logo ─────────────────────────────
AMB = {   # location beds: 10 s, made loopable by cross-fading the tail into the head
 'bedroom': 'Quiet bedroom at night, room tone, faint fridge hum from another room, very soft, no voices, no music',
 'apartment': 'Small apartment living room in daytime, room tone, faint distant city traffic through a closed window, no voices, no music',
 'bathroom': 'Small tiled bathroom ambience, extractor fan hum, occasional faint water drip, slightly reverberant, no voices',
 'street': 'Quiet residential city street in daytime, distant traffic, a few birds, light breeze, no voices nearby, no music',
 'barbershop': 'Barbershop interior ambience, room hum, faint scissors snipping far away, soft indistinct murmur, no music, no clear words',
 'dentist': 'Dentist surgery room ambience, steady ventilation hum, faint suction gurgle, soft equipment beep far away, no voices',
 'waiting': 'Quiet waiting room ambience, wall clock ticking softly, air conditioning, muffled indistinct voices behind a door, no music',
 'cafe': 'Outdoor cafe terrace ambience, soft indistinct chatter, cups and spoons clinking, light street noise, no music, no clear words',
 'gym': 'Gym interior ambience, distant weights clanking, treadmill hum, ventilation, no music, no clear words',
 'park': 'City park ambience, birds chirping, gentle breeze in leaves, distant children playing, no music',
 'party': 'Wedding reception hall ambience, crowd murmur, glasses clinking, distant laughter, no music, no clear words',
}
# mood cues: one score, C major / A minor family at 112 bpm (the key and tempo measured on the main theme audio/music.mp3)
BPM = 112
MOODS = {
 'sneaky': ('Sneaky tiptoe cartoon comedy underscore in C minor at 112 bpm. Pizzicato double bass and pizzicato strings, bassoon, muted trumpet stabs, soft brushes on snare, lots of space between phrases. '
            'Mischievous and quiet, steady groove from the first beat, loopable, no intro, no fade. Instrumental only, no vocals.', 30000),
 'tension': ('Comedic suspense underscore in A minor at 112 bpm. Low string tremolo, ticking woodblock ostinato, soft timpani pulse on every bar, tension slowly rising. '
             'Steady pulse from the first beat, loopable, no intro, no fade. Instrumental only, no vocals.', 30000),
 'romance': ('Sweet romantic cartoon underscore in C major at 56 bpm (half-time feel of 112). Warm legato strings, harp arpeggios, glockenspiel, soft clarinet melody. '
             'Dreamy first-crush feeling, gentle, loopable, no intro, no fade. Instrumental only, no vocals.', 30000),
 'triumph': ('Triumphant playful cartoon fanfare underscore in C major at 112 bpm. Bright brass, snare drum, marimba and pizzicato strings, glockenspiel sparkle. '
             'Victorious makeover moment, bouncy, steady from the first beat, loopable, no fade. Instrumental only, no vocals.', 30000),
 'sad': ('Sad but slightly comedic underscore in A minor at 56 bpm (half-time feel of 112). Solo clarinet melody, soft pizzicato cello, sparse piano. '
         'Gentle pity, a little clumsy, loopable, no intro, no fade. Instrumental only, no vocals.', 30000),
}
LEGACY_BEDS = {   # the original beds, still the default score
 'music': ('Playful sneaky cartoon comedy underscore: pizzicato strings, marimba, light bouncy drums and tuba. Quirky and mischievous, steady groove, 112 bpm, instrumental only, no vocals.', 75000),
 'vote': ('Tense playful game show decision music: ticking clock percussion, pulsing pizzicato strings, rising suspense, 120 bpm, instrumental only, no vocals.', 30000),
}
STINGS = {   # short musical accents in the key of the score, cued as 'sting:<name>'
 'hit': ('Orchestral hit, single staccato full orchestra C major chord stab, cartoon accent, short', 0.9),
 'reveal': ('Reveal sting: fast upward harp glissando landing on a bright C major orchestra chord with glockenspiel', 1.8),
 'win': ('Short triumphant brass fanfare in C major, three rising notes, bright and happy', 1.6),
 'danger': ('Villain entrance sting: dun dun duuun, three low brass and timpani notes in C minor, dramatic', 2.0),
 'love': ('Short romantic sting: warm strings swell with a harp flourish in C major, dreamy', 2.0),
 'fail': ('Comedic fail sting: muted trumpet wah-wah descending three notes, C minor', 1.6),
 'button': ('Comedy button ending: two short pizzicato string plucks, low then high, C major, dry', 0.8),
}

def music_file(mood):
    if mood == 'main': return f'{AUD}/music/main.mp3' if os.path.exists(f'{AUD}/music/main.mp3') else f'{AUD}/music.mp3'
    if mood == 'vote': return f'{AUD}/music/vote.mp3' if os.path.exists(f'{AUD}/music/vote.mp3') else f'{AUD}/vote.mp3'
    return f'{AUD}/music/{mood}.mp3'

def make_logo():
    """LITTLE CHAOS sonic logo, exactly 1.2 s: four marimba notes on the rhythm of the name (lit-tle cha-os: G5 E5 C6, then the 'chaos' note that bends and boings), in the key of the score."""
    n = int(1.2 * SR); out = np.zeros(n); t = np.arange(n) / SR
    def bar(f, t0, amp, decay, bend=0.0):
        tt = np.maximum(t - t0, 0); on = t >= t0; fr = f * (1 + bend * np.exp(-tt / 0.05) * np.sin(2 * np.pi * 9 * tt)); ph = 2 * np.pi * np.cumsum(fr * on) / SR
        return on * amp * np.minimum(1, tt / 0.002) * (np.sin(ph) * np.exp(-tt / decay) + 0.35 * np.sin(3.93 * ph) * np.exp(-tt / (decay * 0.25)) + 0.15 * np.sin(9.2 * ph) * np.exp(-tt / (decay * 0.1)))
    out += bar(783.99, 0.00, 0.55, 0.16) + bar(659.25, 0.13, 0.5, 0.16) + bar(1046.5, 0.26, 0.6, 0.2)
    out += bar(1318.5, 0.46, 0.7, 0.3, bend=0.06) + bar(523.25, 0.46, 0.45, 0.35) + bar(783.99, 0.46, 0.3, 0.3)   # C major landing, top note wobbles
    rng = np.random.default_rng(3); tt = np.maximum(t - 0.46, 0); out += (t >= 0.46) * 0.12 * rng.standard_normal(n) * np.exp(-tt / 0.03)   # tiny pop on the landing
    if os.path.exists(sfx_file('boing')):   # texture: the library boing under the last note
        m = sfx_meta('boing'); b = load(sfx_file('boing'), SR, 1)[int(m['on'] * SR):]; i = int(0.47 * SR); b = b[:n - i]; out[i:i + len(b)] += 0.35 * b / max(1e-9, np.abs(b).max())
    out *= np.minimum(1, (1.2 - t) / 0.12); return (out / np.abs(out).max() * 0.85).astype(np.float32)

def music(only=None):
    """Generate what is missing: default beds, mood cues, stingers (audio/music/), the logo. Existing files are kept."""
    os.makedirs(f'{AUD}/music', exist_ok=True)
    for k, (p, ms) in LEGACY_BEDS.items():
        f = f'{AUD}/{k}.mp3'
        if (only and k not in only) or (os.path.exists(f) and os.path.getsize(f) > 50000): continue
        api_post('/v1/music?output_format=mp3_44100_128', {'prompt': p, 'music_length_ms': ms}, f); print('music', k, os.path.getsize(f), flush=True)
    for k, (p, ms) in MOODS.items():
        f = f'{AUD}/music/{k}.mp3'
        if (only and k not in only) or (os.path.exists(f) and os.path.getsize(f) > 50000): continue
        api_post('/v1/music?output_format=mp3_44100_128', {'prompt': p, 'music_length_ms': ms}, f); print('music', k, os.path.getsize(f), flush=True)
    for k, (p, d) in STINGS.items():
        f = f'{AUD}/music/sting_{k}.mp3'
        if (only and ('sting:' + k) not in only) or (os.path.exists(f) and os.path.getsize(f) > 2000): continue
        gen_sfx(p, d, f); print('sting', k, os.path.getsize(f), flush=True)
    if not os.path.exists(f'{AUD}/music/logo.wav') and not only: save(f'{AUD}/music/logo.wav', make_logo(), codec='pcm_s16le'); print('logo 1.2 s', flush=True)

def amb(only=None):
    """Generate the missing location ambiences into audio/amb/."""
    os.makedirs(f'{AUD}/amb', exist_ok=True)
    for k, p in AMB.items():
        f = f'{AUD}/amb/{k}.mp3'
        if (only and k not in only) or (os.path.exists(f) and os.path.getsize(f) > 20000): continue
        gen_sfx(p, 10.0, f, loop=True); print('amb', k, os.path.getsize(f), flush=True)

def tempo_key(x, sr=22050):
    """Rough tempo (bpm) and key of a music clip (mono at 22.05 kHz): onset-flux autocorrelation and chroma against key profiles."""
    def stft(n, hop):
        k = 1 + (len(x) - n) // hop; idx = np.arange(n)[None, :] + hop * np.arange(k)[:, None]; return np.abs(np.fft.rfft(x[idx] * np.hanning(n), axis=1))
    S = stft(1024, 256); flux = np.maximum(0, np.diff(np.log1p(10 * S), axis=0)).sum(axis=1); flux -= flux.mean(); ac = np.correlate(flux, flux, 'full')[len(flux) - 1:]; fps = sr / 256
    def at(lag): i = int(lag); return ac[i] * (1 - (lag - i)) + ac[i + 1] * (lag - i) if i + 1 < len(ac) else 0
    cand = sorted(((at(60 / b * fps) + 0.5 * at(120 / b * fps), b) for b in np.arange(50, 200, 0.5)), reverse=True)
    S = stft(8192, 2048); f = np.fft.rfftfreq(8192, 1 / sr); ok = (f > 60) & (f < 2000); pc = np.round(12 * np.log2(f[ok] / 261.63)).astype(int) % 12
    ch = np.array([(S[:, ok][:, pc == p] ** 2).sum() for p in range(12)]); ch /= ch.sum()
    MAJ = np.array([6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88]); MIN = np.array([6.33, 2.68, 3.52, 5.38, 2.60, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17])
    N = 'C C# D D# E F F# G G# A A# B'.split()
    keys = sorted([(np.corrcoef(np.roll(MAJ, k), ch)[0, 1], N[k] + ' major') for k in range(12)] + [(np.corrcoef(np.roll(MIN, k), ch)[0, 1], N[k] + ' minor') for k in range(12)], reverse=True)
    return float(cand[0][1]), keys[0][1], keys[1][1]

# ───────────────────────────── episode script ─────────────────────────────
def episode(ep):
    path = OPT['script'] or f'{ROOT}/episodes/{ep}.script.js'
    if not os.path.exists(path): raise SystemExit(f'no script {path}')
    js = f"require({json.dumps(os.path.abspath(path))}); console.log(JSON.stringify(globalThis.EP))"
    return json.loads(subprocess.check_output(['node', '-e', js]))

def timing_file(ep): return f'{OPT["out"]}/{ep}.timing.json'
def load_timing(ep):
    f = timing_file(ep)
    if not os.path.exists(f): raise SystemExit(f'no {f}: run "audio.py voice {ep}" first')
    return json.load(open(f))
def write_timing(ep, T):
    def rnd(o):
        if isinstance(o, float): return round(o, 4)
        if isinstance(o, dict): return {k: rnd(v) for k, v in o.items()}
        if isinstance(o, list): return [rnd(v) for v in o]
        return o
    T = rnd(T); body = json.dumps(T, indent=1)
    body = re.sub(r'\{\s+"w": ("(?:[^"\\]|\\.)*"),\s+"s": ([-\d.e]+),\s+"e": ([-\d.e]+)\s+\}', r'{"w": \1, "s": \2, "e": \3}', body)   # one word per line
    body = re.sub(r'"env": \[([^\]]*)\]', lambda m: '"env": [' + re.sub(r'\s+', '', m.group(1)) + ']', body)
    open(timing_file(ep), 'w').write(body + '\n')

# ───────────────────────────── narration ─────────────────────────────
NARRATOR = 'TX3LPaxmHKxFdv7VOQHJ'   # Liam: energetic social-media narrator
MODEL = 'eleven_v3'
NARR_SETTINGS = {'stability': 0.5, 'similarity_boost': 0.8, 'style': 0.4, 'speed': 1.05}
GAPS = {'dots': 0.45, 'sentence': 0.34, 'comma': 0.22, 'word': 0.14, 'lead': 0.05, 'tail': 0.30}   # longest silence kept after each kind of word (s)

def take_file(ep, k): return f'{AUD}/{ep}.voice.json' if k == 1 else f'{AUD}/{ep}.voice.t{k}.json'
def narration_text(E): return ' '.join(s['say'] for s in E['scenes'])

def take_audio(d):
    """The mp3 of a cached take as a file path (decoded once into the cache directory)."""
    raw = base64.b64decode(d['audio_base64']); os.makedirs(CACHE, exist_ok=True); f = os.path.join(CACHE, 'take_' + hashlib.md5(raw).hexdigest() + '.mp3')
    if not os.path.exists(f): open(f, 'wb').write(raw)
    return f

def char_words(al):
    """Words from an ElevenLabs character alignment, [tags] skipped. (eleven_v3 character times run early by 0.1-0.4 s: only a fallback.)"""
    words, cur, depth = [], None, 0
    for c, s, e in zip(al['characters'], al['character_start_times_seconds'], al['character_end_times_seconds']):
        if c == '[': depth += 1
        if depth or c.isspace():
            if cur: words.append(cur); cur = None
        else:
            if cur is None: cur = {'w': '', 's': s, 'e': e}
            cur['w'] += c; cur['e'] = e
        if c == ']': depth -= 1
    if cur: words.append(cur)
    return words

def exact_words(f, text, fallback=None):
    """Word times measured on the audio itself (forced alignment). text: the spoken text, tags allowed."""
    plain = strip_tags(text).split()
    if not plain: return []
    try:
        F = forced_align(f, ' '.join(plain))
        if [w['w'] for w in F] == plain and all(w['e'] >= w['s'] for w in F): return [dict(w) for w in F]
        print(f'  warning: forced alignment returned {len(F)} words for {len(plain)}; using the generator alignment', file=sys.stderr)
    except SystemExit as e:
        print(f'  warning: forced alignment unavailable ({str(e)[:80]}); using the generator alignment', file=sys.stderr)
    if fallback and [w['w'] for w in fallback] == plain: return [dict(w) for w in fallback]
    raise SystemExit('no usable word alignment for this audio')

def judge_take(f, text, words):
    """Transcript check and liveliness of one take -> {'errors', 'sub', 'del', 'ins', 'tags_spoken', 'live': {...}}"""
    S = stt(f); c = compare_text(words, S['words']); tagw = {t for tag in TAG.findall(text) for t in norm_tokens(tag[1:-1])}
    spoken = [w for w, _ in c['ins'] if set(norm_tokens(w)) & tagw] if tagw else []
    return {'errors': c['errors'], 'sub': [[a, b] for a, b, _ in c['sub']], 'del': [w for w, _ in c['del']], 'ins': [w for w, _ in c['ins']], 'tags_spoken': spoken,
            'live': liveliness(load(f, 16000, 1), words)}

def gap_class(w):
    w = w.rstrip('"\')')
    if w.endswith('...') or w.endswith('…'): return 'dots'
    if w[-1:] in '.!?': return 'sentence'
    if w[-1:] in ',;:' or w in ('—', '–', '-'): return 'comma'
    return 'word'

def tighten(x, words, gaps=GAPS):
    """Shorten every silence of a take to what its punctuation deserves; never touches sound.
       x: stereo take, words: exact word times. Returns (tight audio, cuts [[t0, t1] removed, in take time])."""
    m = mono(x); hop = int(0.005 * SR); lv = db(frame_rms(m, int(0.01 * SR), hop)); T = len(x) / SR
    ref = np.percentile(lv[lv > -70], 95) if (lv > -70).any() else -20.0; quiet = lv < ref - 34
    def runs(t0, t1):
        i0, i1 = max(0, int(t0 * SR / hop)), min(len(quiet), int(t1 * SR / hop) + 1); out = []; i = i0
        while i < i1:
            if quiet[i]:
                j = i
                while j < i1 and quiet[j]: j += 1
                if (j - i) * hop / SR >= 0.03: out.append((i * hop / SR, min(T, j * hop / SR)))
                i = j
            else: i += 1
        return out
    spans = [(0.0, words[0]['s'], 'lead')] + [(words[i]['e'], words[i + 1]['s'], gap_class(words[i]['w'])) for i in range(len(words) - 1)] + [(words[-1]['e'], T, 'tail')]
    cuts = []
    for t0, t1, c in spans:
        rs = runs(0.0 if c == 'lead' else t0 - 0.08, T if c == 'tail' else t1 + 0.08)
        if c == 'lead': rs = [r for r in rs if r[0] < 0.02][:1]          # only silence that starts the file
        if c == 'tail': rs = [r for r in rs if r[1] > T - 0.02][-1:]     # only silence that ends it
        if not rs: continue
        excess = (rs[-1][1] - rs[0][0]) - gaps[c]
        if excess <= 0.04: continue
        for a, b in sorted(rs, key=lambda r: r[0] - r[1]):               # longest silent run first; breaths between runs stay
            room = (b - a) - (0.06 if c not in ('lead', 'tail') else 0.03); cut = min(room, excess)
            if cut <= 0.01: continue
            if c == 'lead': cuts.append([a, a + cut])
            elif c == 'tail': cuts.append([b - cut, b])
            else: cuts.append([(a + b) / 2 - cut / 2, (a + b) / 2 + cut / 2])
            excess -= cut
            if excess <= 0.01: break
    cuts.sort(); y = x.copy(); F = int(0.005 * SR); keep = np.ones(len(x), bool)
    for c0, c1 in cuts:
        i0, i1 = int(c0 * SR), int(c1 * SR); keep[i0:i1] = False
        if i0 >= F: y[i0 - F:i0] *= np.linspace(1, 0, F, dtype=np.float32)[:, None]
        if i1 + F <= len(y): y[i1:i1 + F] *= np.linspace(0, 1, F, dtype=np.float32)[:, None]
    return y[keep], cuts

def remap(t, cuts): return t - sum(min(max(t - c0, 0.0), c1 - c0) for c0, c1 in cuts)

def quietest(x, t0, t1):
    """Centre of the quietest 40 ms between t0 and t1 (s) of a stereo signal: a safe place to splice."""
    i0, i1 = int(max(0, t0) * SR), int(min(len(x) / SR, t1) * SR)
    if i1 - i0 < int(0.05 * SR): return (t0 + t1) / 2
    e = frame_rms(mono(x[i0:i1]), int(0.04 * SR), 64); k = np.where(e <= e.min() * 1.05 + 1e-7)[0]
    return i0 / SR + float(k[len(k) // 2]) * 64 / SR

def voice(ep, takes=None, pick=None):
    """Narration: cached takes -> judged (transcript, liveliness) -> best take tightened -> word timings; then the character lines."""
    E = episode(ep); text = narration_text(E); want = max(1, takes or E.get('takes', 1)); words_txt = strip_tags(text).split()
    for s in E['scenes']:
        if not strip_tags(s['say']): raise SystemExit(f'{ep}/{s["id"]}: "say" has no words; every scene needs narration (put silent beats in "pause")')
    # 1. takes on disk for this exact text; generate the missing ones
    have = {}
    k = 1
    while os.path.exists(take_file(ep, k)) or k <= want:
        f = take_file(ep, k); d = json.load(open(f)) if os.path.exists(f) else None
        if (d is None or d.get('text') != text) and k <= want:
            d = json.loads(api_post(f'/v1/text-to-speech/{NARRATOR}/with-timestamps?output_format=mp3_44100_192', {'text': text, 'model_id': MODEL, 'voice_settings': NARR_SETTINGS}))
            d['text'] = text; d['settings'] = NARR_SETTINGS; d['model'] = MODEL; d['voice'] = NARRATOR; json.dump(d, open(f, 'w')); print(f'  take {k}: generated ({len(text)} chars)', flush=True)
        if d is not None and d.get('text') == text: have[k] = d
        k += 1
    # 2. judge every take (results cached in audio/<ep>.takes.json, keyed by the audio)
    side = f'{AUD}/{ep}.takes.json'; J = json.load(open(side)) if os.path.exists(side) else {}
    if J.get('text_md5') != hashlib.md5(text.encode()).hexdigest(): J = {'text_md5': hashlib.md5(text.encode()).hexdigest(), 'takes': {}}
    info = {}
    for k, d in have.items():
        f = take_audio(d); key = md5(f); j = J['takes'].get(str(k))
        if not j or j.get('audio_md5') != key:
            W = exact_words(f, text, char_words(d['alignment'])); j = {'audio_md5': key, 'words': [[round(w['s'], 3), round(w['e'], 3)] for w in W]}
            j.update(judge_take(f, text, W)); J['takes'][str(k)] = j
        info[k] = j
    J['takes'] = {str(k): J['takes'][str(k)] for k in sorted(info)}
    # 3. choose: no transcript errors first, then the liveliest
    order = sorted(info, key=lambda k: (info[k]['errors'], -info[k]['live'].get('score', 0), k)); best = pick or order[0]
    if best not in info: raise SystemExit(f'{ep}: no take {best} for the current script text (have {sorted(info)})')
    J['picked'] = best; json.dump(J, open(side, 'w'), indent=1)
    for k in sorted(info):
        j = info[k]; lv = j['live']
        print(f'  take {k}{" *" if k == best else "  "} transcript errors {j["errors"]}  liveliness {lv.get("score", 0):.2f} (pitch sd {lv.get("st_sd", 0):.1f} st, range {lv.get("st_range", 0):.1f} st, level range {lv.get("lvl_range", 0):.1f} dB, {lv.get("syl_per_s", 0):.1f} syl/s)'
              + (f'  sub {j["sub"]} del {j["del"]} ins {j["ins"]}' if j['errors'] else '') + (f'  TAG SPOKEN {j["tags_spoken"]}' if j['tags_spoken'] else ''))
    if info[best]['errors']: print(f'  WARNING: the chosen take does not match the script ({info[best]["errors"]} word errors); add takes with --takes N or fix the text', file=sys.stderr)
    d = have[best]; src = take_audio(d); open(f'{AUD}/{ep}.voice.mp3', 'wb').write(base64.b64decode(d['audio_base64']))
    # 4. tighten the silences, keep the word times exact
    gaps = {**GAPS, **E.get('gaps', {})}; x = load(src); raw = [{'w': w, 's': s, 'e': e} for w, (s, e) in zip(words_txt, info[best]['words'])]
    tight, cuts = tighten(x, raw, gaps); save(f'{OPT["out"]}/{ep}.voice.wav', tight, codec='pcm_s16le')
    words = [{'w': w['w'], 's': remap(w['s'], cuts), 'e': remap(w['e'], cuts)} for w in raw]
    for a, b in zip(words, words[1:]): a['e'] = min(a['e'], b['s'])
    for w in words: w['e'] = max(w['e'], w['s'] + 0.04)
    i = 0; scenes = []
    for s in E['scenes']:
        n = len(strip_tags(s['say']).split()); scenes.append({'id': s['id'], 'words': words[i:i + n]}); i += n
    # 5. scripted silences: [time in the tightened take, seconds], placed in the quietest spot between two scenes
    splices = []; shift = E.get('lead', 0.0)
    if shift: splices.append([0.0, shift])
    for k, sc in enumerate(scenes):
        t_end = sc['words'][-1]['e']
        for w in sc['words']: w['s'] += shift; w['e'] += shift
        p = E['scenes'][k].get('pause', 0)
        if p and k + 1 < len(scenes): splices.append([quietest(tight, t_end, scenes[k + 1]['words'][0]['s']), p]); shift += p
    for k, sc in enumerate(scenes):
        sc['start'] = 0.0 if k == 0 else max(scenes[k - 1]['words'][-1]['e'] + E['scenes'][k - 1].get('pause', 0) * 0.92, sc['words'][0]['s'] - 0.12)
    for k, sc in enumerate(scenes):
        sc['end'] = scenes[k + 1]['start'] if k + 1 < len(scenes) else sc['words'][-1]['e'] + E['scenes'][k].get('tail', 2.0)
    T = {'duration': scenes[-1]['end'], 'splices': splices, 'scenes': [{'id': s['id'], 'start': s['start'], 'end': s['end'], 'words': s['words']} for s in scenes],
         'take': {'n': best, 'of': len(info), 'errors': info[best]['errors'], 'liveliness': info[best]['live'].get('score', 0)}}
    # 6. character lines, then where they (and every cue) sit on the timeline
    for name, entry in E.get('vox', {}).items(): vox_line(ep, name, entry)
    T['vox'], T['cues'] = place(ep, E, T)
    write_timing(ep, T)
    removed = sum(c1 - c0 for c0, c1 in cuts)
    print(f'{ep} voice: take {best}/{len(info)}, {T["duration"]:.2f} s, {len(words)} words, {len(text)} chars, {removed:.1f} s of silence removed in {len(cuts)} cuts, {len(T["vox"])} character lines')

# ───────────────────────────── character lines ─────────────────────────────
VOICES = {'zoe': 'cgSgspJ2msm6clMCkdW9', 'sal': 'N2lVS1w4EtoT3dr4eOWO', 'pearl': 'Xb7hH8MSUJpSbSDYk0k2', 'chad': 'IKne3meq5aSn9XLyUdCD',
          'otis': 'bIHbv24MWmeRgasZH58o', 'narrator': NARRATOR}
VOX_SETTINGS = {'stability': 0.5, 'similarity_boost': 0.8}
# non-verbal reactions any character can make: vox entry [who, '!gasp'] (generated once per character, shared by all episodes)
REACT = {'gasp': '[gasps]', 'squeak': '[squeaks in fright] Eep!', 'laugh': '[nervous laugh] Heh, heh heh...', 'scream': '[screams] AAAAH!', 'sigh': '[sighs heavily]',
         'gulp': '[gulps nervously]', 'hmm': '[confused] Hmm?', 'whimper': '[whimpers]', 'yay': '[cheering] Woo-hoo!', 'ugh': '[disgusted] Ugh!', 'cough': '[coughs]', 'chuckle': '[chuckles]'}

def vox_paths(ep, name, entry):
    who, line = entry[0], entry[1]
    if who not in VOICES: raise SystemExit(f'{ep}: vox {name!r} uses unknown character {who!r} (known: {", ".join(VOICES)})')
    if line.startswith('!'):
        if line[1:] not in REACT: raise SystemExit(f'{ep}: vox {name!r}: unknown reaction {line!r} (known: {", ".join("!" + r for r in REACT)})')
        return who, REACT[line[1:]], f'{AUD}/vox/_{who}_{line[1:]}', line[1:]
    return who, line, f'{AUD}/vox/{ep}_{name}', None

def trim_points(x):
    """Start / end (s) of the sound in a mono clip, with a little air around it."""
    hop = 64; lv = db(frame_rms(x, 441, hop)); ab = np.where(lv > max(lv.max() - 38, -62))[0]
    return max(0.0, ab[0] * hop / SR - 0.02), min(len(x) / SR, ab[-1] * hop / SR + 0.08)

def vox_line(ep, name, entry):
    """One character line or reaction: audio/vox/<file>.mp3 + .json (text, voice, trim points, exact word times). Generated once."""
    who, line, base, react = vox_paths(ep, name, entry); os.makedirs(f'{AUD}/vox', exist_ok=True)
    mp3, js = base + '.mp3', base + '.json'; meta = json.load(open(js)) if os.path.exists(js) else None
    fresh = os.path.exists(mp3) and os.path.getsize(mp3) > 2000
    if meta and fresh and meta.get('text') == line and meta.get('voice') == VOICES[who]: return meta
    plain = strip_tags(line); ref = [{'w': w, 's': 0, 'e': 0} for w in plain.split()]; tagw = {t for tag in TAG.findall(line) for t in norm_tokens(tag[1:-1])}
    def judge(f):
        S = stt(f); hyp = S['words']; x = load(f, SR, 1); a, b = trim_points(x)
        if react or not ref:   # a reaction passes when no stage direction is read aloud and it is a short sound
            bad = [w['w'] for w in hyp if set(norm_tokens(w['w'])) & tagw and not set(norm_tokens(w['w'])) & set(norm_tokens(plain))]
            err = len(bad) + (0 if 0.12 <= b - a <= 3.5 else 1)
        else: err = compare_text(ref, hyp)['errors']
        return err, S['text'], (a, b)
    legacy = fresh and meta is None        # a line made by the old pipeline: adopt it (no generation), just measure it
    if not legacy or (meta is None and False):
        best = None
        for attempt in range(3):
            tmp = base + f'.try{attempt}.mp3'
            d = json.loads(api_post(f'/v1/text-to-speech/{VOICES[who]}/with-timestamps?output_format=mp3_44100_192', {'text': line, 'model_id': MODEL, 'voice_settings': VOX_SETTINGS}))
            open(tmp, 'wb').write(base64.b64decode(d['audio_base64'])); err, heard, tp = judge(tmp)
            if best is None or err < best[0]: best = (err, tmp, d, heard, tp)
            if err == 0: break
        for attempt in range(3):
            tmp = base + f'.try{attempt}.mp3'
            if os.path.exists(tmp) and tmp != best[1]: os.remove(tmp)
        os.replace(best[1], mp3); err, heard, tp, al = best[0], best[3], best[4], char_words(best[2]['alignment'])
    else:
        err, heard, tp = judge(mp3); al = None
    words = exact_words(mp3, line, al) if plain else []
    meta = {'who': who, 'voice': VOICES[who], 'model': MODEL, 'text': line, 'plain': plain, 'tags': [t[1:-1] for t in TAG.findall(line)], 'react': react,
            'trim': [round(tp[0], 3), round(tp[1], 3)], 'words': [{'w': w['w'], 's': round(w['s'] - tp[0], 3), 'e': round(w['e'] - tp[0], 3)} for w in words],
            'heard': heard, 'errors': err, 'legacy': legacy}
    json.dump(meta, open(js, 'w'), indent=1)
    print(f'  vox {os.path.basename(base)}: {who} "{line}" {tp[1] - tp[0]:.2f} s, heard "{heard}"' + (f'  WARNING {err} transcript error(s)' if err else '') + ('  (adopted existing file)' if legacy else ''), flush=True)
    return meta

def vox_clip(ep, name, entry):
    """(trimmed stereo audio, meta) of a character line."""
    who, line, base, react = vox_paths(ep, name, entry)
    if not os.path.exists(base + '.json'): raise SystemExit(f'{ep}: character line {name!r} is not generated yet: run "audio.py voice {ep}"')
    meta = json.load(open(base + '.json'))
    if meta.get('text') != line: raise SystemExit(f'{ep}: character line {name!r} changed in the script: run "audio.py voice {ep}"')
    x = load(base + '.mp3'); a, b = meta['trim']; x = x[int(a * SR):int(b * SR)].copy(); f0, f1 = int(0.008 * SR), int(0.04 * SR)
    x[:f0] *= np.linspace(0, 1, f0, dtype=np.float32)[:, None]; x[-f1:] *= np.linspace(1, 0, f1, dtype=np.float32)[:, None]
    return x, meta

def mouth_env(x):
    """Loudness envelope of a line for lip-sync: one value 0..1 per video frame (30 fps) from the start of the clip.
       Speech band (100-5000 Hz) level over a 50 ms window centred on the frame, mapped from 26 dB of range, with a one-frame release."""
    m = fftfilt(mono(x), SR, band(100, 5000, 2)); hop = SR // FPS; n = int(np.ceil(len(m) / hop)); w = int(0.05 * SR)
    pad = np.concatenate([np.zeros(w), m, np.zeros(w + hop)]); c = np.concatenate([[0.0], np.cumsum(pad.astype(np.float64) ** 2)])
    centre = w + (np.arange(n) * hop + hop // 2); lv = db(np.sqrt(np.maximum(c[centre + w // 2] - c[centre - w // 2], 0) / w))
    top = np.percentile(lv, 92) if n > 3 else lv.max(); v = np.clip((lv - (top - 26)) / 26, 0, 1); out = np.zeros(n); s = 0.0
    for i in range(n): s = max(v[i], s * 0.45); out[i] = s if s > 0.04 else 0.0
    return [round(float(o), 2) for o in out]

# ───────────────────────────── cues on the timeline ─────────────────────────────
def cue_time(ep, sc, ts, at, what):
    if at == 'end': return ts['words'][-1]['e']
    if isinstance(at, str):
        word, _, nth = at.partition('#'); nth = int(nth or 1); bare = lambda w: re.sub(r'[.,!?:;…]+$', '', w.lower())
        c = [w for w in ts['words'] if w['w'].lower() == word.lower()] or [w for w in ts['words'] if bare(w['w']) == bare(word)]
        if len(c) < nth: raise SystemExit(f'{ep}/{sc["id"]}: {what}: no word {at!r} in "{strip_tags(sc["say"])}"')
        return c[nth - 1]['s']
    return ts['start'] + at

def place(ep, E, T):
    """Resolve every cue of the script -> (TIMING.vox, cue list). A cue is [name, at, offset, vol]; name may end with '<' (the sound ENDS at that time)."""
    vox, cues = {}, []
    for sc, ts in zip(E['scenes'], T['scenes']):
        if sc.get('cut') == 'whip': cues.append({'n': 'whoosh', 't': max(0.0, ts['start'] - 0.06), 'vol': 0.5, 'scene': sc['id'], 'auto': True})
        for cue in sc.get('sfx', []):
            name, at = cue[0], cue[1]; off = cue[2] if len(cue) > 2 else 0; endsync = name.endswith('<'); name = name.rstrip('<')
            t = cue_time(ep, sc, ts, at, f'sound {name!r}') + off
            if name.startswith('vox:'):
                key = name[4:]
                if key not in E.get('vox', {}): raise SystemExit(f'{ep}/{sc["id"]}: cue {name!r} has no line in EP.vox')
                x, meta = vox_clip(ep, key, E['vox'][key]); d = len(x) / SR; t = max(0.0, t - d if endsync else t)
                cues.append({'n': name, 't': t, 'd': d, 'vol': cue[3] if len(cue) > 3 else 0.95, 'scene': sc['id']})
                if key in vox: vox[key].setdefault('also', []).append(t); continue
                vox[key] = {'who': meta['who'], 'text': meta['plain'], 'tags': meta['tags'], 'start': t, 'end': t + d,
                            'words': [{'w': w['w'], 's': t + w['s'], 'e': t + w['e']} for w in meta['words']], 'env': mouth_env(x)}
                if meta.get('react'): vox[key]['react'] = meta['react']
            else:
                m = sfx_meta(name); d = m['end'] - m['on']; t = max(0.0, t - d if endsync else t)
                cues.append({'n': name, 't': t, 'd': d, 'vol': cue[3] if len(cue) > 3 else 0.6, 'scene': sc['id']})
    if E.get('logo'):
        t = 0.0 if E['logo'] in ('in', 'start', True) else max(0.0, T['duration'] - 1.25) if E['logo'] in ('out', 'end') else float(E['logo'])
        cues.append({'n': 'logo', 't': t, 'd': 1.2, 'vol': 0.6, 'scene': None, 'auto': True})
    for k in E.get('vox', {}):
        if k not in vox: print(f'  note: character line {k!r} is never cued (add [\'vox:{k}\', at, offset] to a scene)', file=sys.stderr)
    cues.sort(key=lambda c: c['t']); return vox, cues

if __name__ == '__main__':
    pass
