#!/usr/bin/env python3
"""Multi-voice dialogue with word timings (ElevenLabs eleven_v3, Spanish).

  python3 tts_multi.py v/<name>            # reads v/<name>/lines.json, writes voice.mp3 + words.json + lines_out.json

lines.json = list of lines, in order:
  {"v": "harry", "text": "[shouting] ¡NO DESLICES!", "gap": 0.15}     # starts `gap` s after the previous line ends (default 0.15)
  {"v": "bill",  "text": "[bored] Siguiente.", "at": 6.2}              # or at an absolute time (s, relative to the voice track start)
  optional per line: "stability" (default 0.3; ~0.6 = flatter/bored), "vol" (default 1), "take" (bump to re-roll THAT line only),
  "af" (ffmpeg audio filter for that line, free to change: radio/phone voice = "highpass=f=420,lowpass=f=2900"),
  "model" (default eleven_v3; voice "marcos" defaults to eleven_multilingual_v2, where [tags] are stripped: act with punctuation)

Every line is generated ONCE and cached in v/<name>/vo/ (key = voice + text + stability + take): changing "gap"/"at" and
re-running is FREE, only new/changed lines cost credits (1 credit per character, tags included). Do not re-roll for fun.

Output:
  voice.mp3      all lines placed on one track  -> scene: {f: 'voice.mp3', t: VO, v: 1}
  words.json     [[word, t0, t1, lineIndex], ...] global times, performance tags removed -> window.WORDS, ws(i)/we(i) as always
  lines_out.json [{i, v, text, t0, t1, w0, w1}]  t0/t1 = line start/end, w0..w1 = its word index range (for mouths / who speaks)
"""
import base64, hashlib, json, os, re, subprocess, sys, time, urllib.error, urllib.request

VOICES = {  # premade voices available on this account (all speak Spanish with eleven_v3 + language_code es)
    'harry': 'SOYHLrjzK2X1ezoPC6cr',    # channel narrator: young, rough, very expressive (default)
    'will': 'bIHbv24MWmeRgasZH58o',     # young, relaxed, friendly
    'liam': 'TX3LPaxmHKxFdv7VOQHJ',     # young, energetic
    'charlie': 'IKne3meq5aSn9XLyUdCD',  # young, deep, hyped
    'callum': 'N2lVS1w4EtoT3dr4eOWO',   # husky trickster (villains, creatures)
    'brian': 'nPczCjzI2devNBz1zQrb',    # deep, resonant, calm (big polite characters)
    'george': 'JBFqnCBsd6RMkjVDRZzb',   # warm mature storyteller
    'daniel': 'onwK4e9ZLuTAKqWW03F9',   # formal news broadcaster / monotone presenter
    'bill': 'pqHfZKP75CvOlQylNhV4',     # old man
    'roger': 'CwhRBWXzGAHq8TQ4Fs17',    # middle-aged, laid-back
    'jessica': 'cgSgspJ2msm6clMCkdW9',  # young woman, playful, cute
    'laura': 'FGY2WhTYpPnrIDTdsKH5',    # young woman, sassy
    'sarah': 'EXAVITQu4vr4xnSDxMaL',    # young woman, reassuring
    'lily': 'pFZP5JQG7iQjIQuC4Bku',     # mature woman, velvety
    'alice': 'Xb7hH8MSUJpSbSDYk0k2',    # mature woman, clear
    'matilda': 'XrExE9yKIg1WjnnlVkGX',  # mature woman, upbeat
    'river': 'SAz9YHcvj6GT2YYXdXww',    # neutral, calm (machines, PA systems)
    'tonto': 'VS8EG6AwAt596OVil44L',    # library voice «Pepe Joker» (Spain): the hero of the series «El hombre más tonto del mundo» (videos 179+)
    'marcos': 'eEyWolF7iBpMA65GbtAm',   # library voice «Marcos The Agent» (Spain): closest to the Lo Que Pasa narrator (0.91)
    'lqp': 'eEyWolF7iBpMA65GbtAm',      # the same library voice with livelier settings + EQ: closest to the Lo Que Pasa narrator (0.93, pitch and range match). Narrator from video 183 on
}
MODEL = {'lqp': 'eleven_multilingual_v2', 'marcos': 'eleven_multilingual_v2'}   # per-voice default model; a line can override it with "model"
SETTINGS = {'lqp': {'stability': 0.18, 'similarity_boost': 0.8, 'style': 0.7, 'speed': 1.0}}   # per-voice defaults; a line overrides any of them
EQ = {'lqp': 'equalizer=f=750:t=q:w=1:g=-2.5,equalizer=f=3200:t=q:w=0.9:g=2,highshelf=f=5500:g=2.5'}   # per-voice tone, before the line's own "af"
d = sys.argv[1].rstrip('/'); lines = json.load(open(f'{d}/lines.json', encoding='utf8')); os.makedirs(f'{d}/vo', exist_ok=True)


def gen(line):
    line = {**SETTINGS.get(line['v'], {}), **line}
    vid = VOICES.get(line['v'], line['v']); stab = line.get('stability', 0.3)
    model = line.get('model', MODEL.get(line['v'], 'eleven_v3'))
    v3 = model == 'eleven_v3'
    text = line['text'] if v3 else re.sub(r'\s*\[[^\]]*\]\s*', ' ', line['text']).strip()   # v2 would read [tags] aloud
    mk = '' if v3 else f'|{model}' + (f"|{line['style']}|{line['speed']}" if line['v'] in SETTINGS else '')   # keeps the cache keys of existing v3 lines unchanged
    key = hashlib.md5(f"{vid}|{line['text']}|{stab}|{line.get('take', 0)}{mk}".encode()).hexdigest()[:12]
    mp3, meta = f'{d}/vo/{key}.mp3', f'{d}/vo/{key}.json'
    if not (os.path.exists(mp3) and os.path.exists(meta)):
        extra = {'language_code': 'es', 'voice_settings': {'stability': stab}} if v3 else \
            ({'voice_settings': {k: line[k] for k in ('stability', 'similarity_boost', 'style', 'speed') if k in line}} if any(k in line for k in ('stability', 'style', 'speed')) else {})
        body = json.dumps({'text': text, 'model_id': model, **extra}).encode()   # v2 without overrides = the voice's own settings
        req = urllib.request.Request(f'https://api.elevenlabs.io/v1/text-to-speech/{vid}/with-timestamps?output_format=mp3_44100_128',
                                     data=body, headers={'Content-Type': 'application/json', 'xi-api-key': 'dummy'})
        for attempt in range(5):   # the free tier allows few concurrent requests: back off and retry on 429/5xx
            try: r = json.load(urllib.request.urlopen(req, timeout=300)); break
            except urllib.error.HTTPError as e:
                if e.code not in (429, 500, 502, 503) or attempt == 4: sys.exit(f'TTS failed: HTTP {e.code} {e.read()[:300]}')
                time.sleep(4 * (attempt + 1))
        open(mp3, 'wb').write(base64.b64decode(r['audio_base64'])); json.dump(r['alignment'], open(meta, 'w'), ensure_ascii=False)
        print(f'  generated ({len(text)} credits, {model}): {text[:60]}')
    a = json.load(open(meta, encoding='utf8')); words, cur, st, en, tag = [], '', None, None, 0
    for ch, t0, t1 in zip(a['characters'], a['character_start_times_seconds'], a['character_end_times_seconds']):
        if ch == '[': tag += 1; continue
        if ch == ']': tag = max(0, tag - 1); continue
        if tag: continue
        if ch.isspace():
            if cur: words.append([cur, st, en]); cur = ''
            continue
        if not cur: st = t0
        cur += ch; en = t1
    if cur: words.append([cur, st, en])
    words = [w for w in words if re.search(r'\w', w[0])]
    dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', mp3], capture_output=True, text=True).stdout)
    return mp3, words, dur


out_words, out_lines, inputs, filt, cursor = [], [], [], [], 0.0
for i, line in enumerate(lines):
    mp3, words, dur = gen(line)
    lead = max(0.0, (words[0][1] if words else 0) - 0.04); tail = min(dur, (words[-1][2] if words else dur) + 0.12)   # trim silence around the line
    t0 = line['at'] if 'at' in line else cursor + line.get('gap', 0.15 if i else 0.0)
    w0 = len(out_words)
    for w, a, b in words: out_words.append([w, round(t0 + a - lead, 3), round(t0 + b - lead, 3), i])
    t1 = t0 + tail - lead; cursor = max(cursor, t1)
    out_lines.append({'i': i, 'v': line['v'], 'text': line['text'], 't0': round(t0, 3), 't1': round(t1, 3), 'w0': w0, 'w1': len(out_words) - 1})
    inputs += ['-i', mp3]; ms = int(t0 * 1000)
    filt.append(f'[{i}]atrim={lead:.3f}:{tail:.3f},asetpts=PTS-STARTPTS,{EQ[line["v"]] + "," if line["v"] in EQ else ""}{line["af"] + "," if line.get("af") else ""}volume={line.get("vol", 1)},adelay={ms}|{ms}[a{i}]')
n = len(lines)
filt.append(''.join(f'[a{i}]' for i in range(n)) + f'amix=inputs={n}:normalize=0,alimiter=limit=0.97[out]')
subprocess.run(['ffmpeg', '-y', '-v', 'error', *inputs, '-filter_complex', ';'.join(filt), '-map', '[out]', '-ar', '44100', '-ac', '2', '-b:a', '160k', f'{d}/voice.mp3'], check=True)
json.dump(out_words, open(f'{d}/words.json', 'w'), ensure_ascii=False); json.dump(out_lines, open(f'{d}/lines_out.json', 'w'), ensure_ascii=False, indent=1)
for l in out_lines: print(f"L{l['i']} {l['v']:8s} {l['t0']:6.2f}-{l['t1']:6.2f}  words {l['w0']}-{l['w1']}: " + ' '.join(f"{k}:{out_words[k][0]}" for k in range(l['w0'], l['w1'] + 1)))
print(f'total {cursor:.2f} s, {len(out_words)} words')
