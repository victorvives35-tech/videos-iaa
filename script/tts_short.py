"""Extra narration lines for the Shorts: same voice and settings as the film, with word timestamps (ElevenLabs).

   python3 script/tts_short.py [id ...] [--takes 4]
   script/shorts.json  ->  assets/narration/short/<id>_take<k>.mp3/.json   (the takes)
                           assets/narration/short/<id>.mp3/.json           (the chosen take)
                           src/shots/shortlines.gen.js                     (word timings for the Short programmes)

Nobody can listen here, so every take is measured: pitch and pace against the film take it has to sit next to ("match"),
and a speech-to-text pass must give back the text. The take closest to the reference is chosen; "take" in shorts.json overrides it."""
import base64, json, os, re, subprocess, sys
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, 'script'))
V = json.load(open(f'{ROOT}/script/script.json'))['voice']
CFG = json.load(open(f'{ROOT}/script/shorts.json'))
OUT = f'{ROOT}/assets/narration/short'
API = 'https://api.elevenlabs.io/v1'
HDR = ['-H', 'xi-api-key: dummy']                      # the session proxy puts the real key in


def words_from(chars, st, en):
    words, i = [], 0
    while i < len(chars):
        if chars[i].isspace(): i += 1; continue
        j = i
        while j < len(chars) and not chars[j].isspace(): j += 1
        words.append([''.join(chars[i:j]), round(st[i], 3), round(en[j - 1], 3)]); i = j
    return words


def pcm(path, a=None, b=None):
    cmd = ['ffmpeg', '-v', 'error'] + (['-ss', str(a), '-t', str(b - a)] if a is not None else []) + ['-i', path, '-f', 'f32le', '-ac', '1', '-ar', '16000', '-']
    return np.frombuffer(subprocess.run(cmd, capture_output=True).stdout, np.float32)


def pitch(x, sr=16000):
    """median fundamental (Hz) of the voiced frames, by autocorrelation"""
    f0, n, lo, hi = [], int(0.04 * sr), sr // 300, sr // 70
    for i in range(0, len(x) - n, int(0.01 * sr)):
        fr = x[i:i + n] * np.hanning(n)
        if np.sqrt((fr ** 2).mean()) < 0.02: continue
        ac = np.correlate(fr, fr, 'full')[n - 1:]
        k = lo + int(np.argmax(ac[lo:hi]))
        if ac[k] > 0.45 * ac[0]: f0.append(sr / k)
    return float(np.median(f0)) if f0 else 0.0


def speech_span(x, sr=16000):
    e = np.sqrt(np.convolve(x ** 2, np.ones(320) / 320, 'same')); on = np.flatnonzero(e > 0.02)
    return (on[0] / sr, on[-1] / sr) if len(on) else (0.0, 0.0)


def norm(s): return re.sub(r'[^a-z0-9 ]', '', s.lower().replace('-', ' ')).split()


def tts(line, seed):
    body = {'text': line['text'], 'model_id': V['model'], 'seed': seed, 'voice_settings': {'stability': V['stability'], 'similarity_boost': V['similarity_boost']}}
    for k in ('previous_text', 'next_text'):
        if line.get(k): body[k] = line[k]
    for _ in range(3):
        r = subprocess.run(['curl', '-sS', '-m', '240', '-X', 'POST', f"{API}/text-to-speech/{V['id']}/with-timestamps?output_format=mp3_44100_192", *HDR,
                            '-H', 'Content-Type: application/json', '--data-binary', '@-'], input=json.dumps(body).encode(), capture_output=True)
        try: d = json.loads(r.stdout)
        except Exception: d = {'error': (r.stdout[:300] + r.stderr[:300]).decode(errors='replace')}
        if 'audio_base64' in d: return d
        msg = json.dumps(d)[:400]
        if 'previous_text' in msg or 'next_text' in msg: body.pop('previous_text', None); body.pop('next_text', None); continue
        print('  retry:', msg, flush=True)
    return None


def stt(path):
    r = subprocess.run(['curl', '-sS', '-m', '240', '-X', 'POST', f'{API}/speech-to-text', *HDR, '-F', 'model_id=scribe_v1', '-F', f'file=@{path}'], capture_output=True)
    try: return json.loads(r.stdout).get('text', '')
    except Exception: return ''


def main():
    args = sys.argv[1:]; n = int(args[args.index('--takes') + 1]) if '--takes' in args else 4
    ids = [a for i, a in enumerate(args) if not a.startswith('-') and (i == 0 or args[i - 1] != '--takes')]
    os.makedirs(OUT, exist_ok=True)
    for line in CFG['lines']:
        lid = line['id']
        if ids and lid not in ids: continue
        if not ids and os.path.exists(f'{OUT}/{lid}.json') and json.load(open(f'{OUT}/{lid}.json'))['text'] == line['text']: continue
        ref = None
        if line.get('match'):                                # [file, from, to] of the film take the line sits next to
            f, a, b = line['match']; x = pcm(f'{ROOT}/{f}', a, b); s0, s1 = speech_span(x)
            ref = (pitch(x), len(norm(line.get('match_text', ''))) / max(0.1, s1 - s0))
            print(f'{lid}: reference pitch {ref[0]:.0f} Hz, pace {ref[1]:.2f} words/s')
        best = None
        for k in range(1, n + 1):
            d = tts(line, 1000 + 37 * k)
            if not d: print(f'  take {k}: FAILED'); continue
            al = d['alignment']; mp3 = f'{OUT}/{lid}_take{k}.mp3'
            open(mp3, 'wb').write(base64.b64decode(d['audio_base64']))
            words = words_from(al['characters'], al['character_start_times_seconds'], al['character_end_times_seconds'])
            x = pcm(mp3); s0, s1 = speech_span(x); f0 = pitch(x); pace = len(words) / max(0.1, s1 - s0); heard = stt(mp3)
            ok = norm(heard) == norm(line['text']) and ''.join(al['characters']) == line['text']
            score = (abs(np.log2(f0 / ref[0])) * 12 + abs(pace / ref[1] - 1) * 6) if ref and f0 else 0.0     # semitones off + pace difference
            json.dump({'id': lid, 'text': line['text'], 'take': k, 'duration': round(len(x) / 16000, 3), 'speech': [round(s0, 3), round(s1, 3)], 'pitch': round(f0, 1),
                       'pace': round(pace, 2), 'heard': heard, 'ok': ok, 'words': words}, open(mp3[:-4] + '.json', 'w'))
            print(f'  take {k}: {s1 - s0:.2f} s  pitch {f0:.0f} Hz  pace {pace:.2f} w/s  score {score:.2f}  {"ok" if ok else "MISMATCH"}  heard: {heard!r}', flush=True)
            if ok and (best is None or score < best[0]): best = (score, k)
        pick = line.get('take') or (best and best[1])
        if not pick: print(f'{lid}: no usable take'); continue
        for ext in ('mp3', 'json'): subprocess.run(['cp', f'{OUT}/{lid}_take{pick}.{ext}', f'{OUT}/{lid}.{ext}'], check=True)
        print(f'{lid}: using take {pick}')
    lines = {}
    for line in CFG['lines']:
        p = f"{OUT}/{line['id']}.json"
        if os.path.exists(p):
            d = json.load(open(p)); lines[line['id']] = {'file': f"assets/narration/short/{line['id']}.mp3", 'text': d['text'], 'duration': d['duration'], 'speech': d['speech'], 'words': d['words']}
    open(f'{ROOT}/src/shots/shortlines.gen.js', 'w').write('// generated by script/tts_short.py — extra narration lines for the Shorts (times in seconds inside each take)\n'
                                                           f'export const LINES = {json.dumps(lines, indent=1)};\n')


if __name__ == '__main__':
    main()
