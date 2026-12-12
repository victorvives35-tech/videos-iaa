#!/usr/bin/env python3
"""Voice (ElevenLabs, with word timings), sound effects, music and the final mix.
   usage: audio.py voice day01 | sfx | music | mix day01"""
import sys, os, json, base64, subprocess, hashlib
import numpy as np
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AUD = os.path.join(ROOT, 'audio'); API = 'https://api.elevenlabs.io'
VOICE = 'TX3LPaxmHKxFdv7VOQHJ'  # Liam: energetic social-media narrator
SR = 44100
KEY = os.environ.get('ELEVENLABS_API_KEY', 'proxy-injected')

def curl_json(path, body, out=None):
    cmd = ['curl', '-s', '--fail-with-body', '-m', '300', '-X', 'POST', API + path, '-H', 'Content-Type: application/json',
           '-H', 'xi-api-key: ' + KEY, '-d', json.dumps(body)]
    if out: cmd += ['-o', out]
    r = subprocess.run(cmd, capture_output=True)
    if r.returncode: raise SystemExit(f'{path} failed: {r.stdout[:400]} {open(out,"rb").read()[:400] if out and os.path.exists(out) else ""}')
    return r.stdout

def episode(ep):
    js = f"require('{ROOT}/episodes/{ep}.script.js'); console.log(JSON.stringify(globalThis.EP))"
    return json.loads(subprocess.check_output(['node', '-e', js]))

import re
TAG = re.compile(r'\[[^\]]*\]')
VOICES = {'zoe': 'cgSgspJ2msm6clMCkdW9', 'sal': 'N2lVS1w4EtoT3dr4eOWO', 'pearl': 'Xb7hH8MSUJpSbSDYk0k2', 'chad': 'IKne3meq5aSn9XLyUdCD'}

def voice(ep):
    """Narration in one take (so the delivery flows), then word timings per scene.
       [tags] steer the delivery and are never shown; `pause` / `lead` add silence the picture can act in."""
    E = episode(ep); text = ' '.join(s['say'] for s in E['scenes'])
    raw = f'{AUD}/{ep}.voice.json'
    if not os.path.exists(raw) or json.load(open(raw)).get('text') != text:
        d = json.loads(curl_json(f'/v1/text-to-speech/{VOICE}/with-timestamps?output_format=mp3_44100_192',
            {'text': text, 'model_id': 'eleven_v3', 'voice_settings': {'stability': 0.5, 'similarity_boost': 0.8, 'style': 0.4, 'speed': 1.05}}))
        d['text'] = text; json.dump(d, open(raw, 'w'))
    d = json.load(open(raw))
    open(f'{AUD}/{ep}.voice.mp3', 'wb').write(base64.b64decode(d['audio_base64']))
    # tighten the take: any silence longer than KEEP seconds is trimmed down to KEEP (found on the waveform, not the alignment)
    KEEP = 0.34; x = load(f'{AUD}/{ep}.voice.mp3'); mono = np.abs(x).max(axis=1); hop = 441
    env = np.array([mono[i:i + hop].max() for i in range(0, len(mono), hop)]) / (mono.max() or 1); quiet = env < 0.02
    cuts = []; i = 0
    while i < len(quiet):
        if quiet[i]:
            j = i
            while j < len(quiet) and quiet[j]: j += 1
            dur = (j - i) * hop / SR
            if dur > KEEP + 0.08 and i > 0 and j < len(quiet): mid = (i + j) / 2 * hop / SR; cuts.append([mid - (dur - KEEP) / 2, mid + (dur - KEEP) / 2])
            i = j
        else: i += 1
    keep = np.ones(len(x), bool)
    for c0, c1 in cuts: keep[int(c0 * SR):int(c1 * SR)] = False
    tight = x[keep]
    p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-i', '-', f'{AUD}/{ep}.voice.wav'], stdin=subprocess.PIPE); p.communicate(tight.astype(np.float32).tobytes())
    def remap(t): return t - sum(min(t, c1) - c0 for c0, c1 in cuts if t > c0)
    a = d['alignment']; words, cur, depth = [], None, 0
    for c, s, e in zip(a['characters'], [remap(v) for v in a['character_start_times_seconds']], [remap(v) for v in a['character_end_times_seconds']]):
        if c == '[': depth += 1
        if depth or c.isspace():
            if cur: words.append(cur); cur = None
        else:
            if cur is None: cur = {'w': '', 's': s, 'e': e}
            cur['w'] += c; cur['e'] = e
        if c == ']': depth -= 1
    if cur: words.append(cur)
    exp = TAG.sub(' ', text).split()
    assert [w['w'] for w in words] == exp, 'alignment text differs from script'
    # a word right after a [tag] can get a squashed start time: keep every word at least 60 ms long
    for w in words: w['s'] = min(w['s'], w['e'] - 0.06)
    i = 0; scenes = []
    for s in E['scenes']:
        n = len(TAG.sub(' ', s['say']).split()); scenes.append({'id': s['id'], 'words': words[i:i+n]}); i += n
    # silences: [time in the original audio, seconds]
    splices = []; shift = E.get('lead', 0.0)
    if shift: splices.append([0.0, shift])
    for k, sc in enumerate(scenes):
        for w in sc['words']: w['s'] += shift; w['e'] += shift
        p = E['scenes'][k].get('pause', 0)
        if p and k + 1 < len(scenes):
            cutT = (sc['words'][-1]['e'] - shift + scenes[k+1]['words'][0]['s']) / 2; splices.append([cutT, p]); shift += p
    for k, sc in enumerate(scenes):
        sc['start'] = 0.0 if k == 0 else max(scenes[k-1]['words'][-1]['e'] + E['scenes'][k-1].get('pause', 0) * 0.92, sc['words'][0]['s'] - 0.12)
    for k, sc in enumerate(scenes):
        sc['end'] = scenes[k+1]['start'] if k+1 < len(scenes) else sc['words'][-1]['e'] + E['scenes'][k].get('tail', 2.0)
    json.dump({'duration': scenes[-1]['end'], 'splices': splices, 'scenes': scenes}, open(f'{AUD}/{ep}.timing.json', 'w'), indent=1)
    # character one-liners
    os.makedirs(f'{AUD}/vox', exist_ok=True)
    for name, (who, line) in E.get('vox', {}).items():
        f = f'{AUD}/vox/{ep}_{name}.mp3'
        if not (os.path.exists(f) and os.path.getsize(f) > 2000):
            curl_json(f'/v1/text-to-speech/{VOICES[who]}?output_format=mp3_44100_192', {'text': line, 'model_id': 'eleven_v3', 'voice_settings': {'stability': 0.5}}, f)
        if not os.path.exists(f[:-4] + '.wav'):  # trim the silence around the line
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f, '-af', 'silenceremove=start_periods=1:start_threshold=-40dB,areverse,silenceremove=start_periods=1:start_threshold=-40dB,areverse', f[:-4] + '.wav'], check=True)
    print(ep, 'voice', round(scenes[-1]['end'], 2), 's', len(text), 'chars')

SFX = {
 'pop': ('cartoon pop, short bubbly pop sound', 0.5), 'whoosh': ('fast cartoon whoosh swish', 0.6),
 'ding': ('bright positive bell ding, game correct answer', 1.0), 'buzz': ('single housefly buzzing around close', 1.6),
 'crack': ('glass mirror cracking sharply', 1.2), 'meow': ('grumpy unimpressed cat meow, short', 1.0),
 'tick': ('fast clock ticking, cartoon time passing', 1.5), 'splat': ('wet cartoon splat', 0.6),
 'slide': ('paper envelope sliding across wooden floor', 0.9), 'sparkle': ('magical sparkle chime shimmer', 1.5),
 'heart': ('dreamy romantic harp glissando, cartoon love', 2.0), 'boom': ('deep cinematic impact boom with short riser, punchy', 1.4),
 'riser': ('game show suspense riser building tension', 2.5), 'bell': ('shop door bell jingle', 1.0),
 'snap': ('plastic snapping in half, sharp crack', 0.5), 'gulp': ('cartoon swallow gulp sound', 0.7),
 'trimmer': ('electric hedge trimmer revving up', 1.6), 'drumroll': ('snare drum roll, short', 1.6),
 'levelup': ('video game level up jingle, short and happy', 1.4), 'scratch': ('vinyl record scratch stop', 0.8),
 'alarm': ('emergency alarm siren, two short beeps', 1.3), 'spray': ('high pressure water power washer spray burst', 1.8),
 'scream': ('cartoon man high pitched comedic scream', 1.5), 'baby': ('baby starts crying suddenly', 1.6),
 'bark': ('small dog single happy bark', 0.6), 'notif': ('smartphone notification chime', 0.7),
 'crunch': ('single crispy crunchy bite, chewing a chip', 0.8), 'steps': ('cartoon footsteps walking on wooden floor, four steps', 1.6),
 'run': ('fast cartoon running footsteps scurry', 1.4), 'vibrate': ('smartphone vibrating on a hard table, two buzzes', 1.4),
 'door': ('wooden door creaking open', 1.3), 'slam': ('door slamming shut', 0.7), 'hiss': ('cat hissing, short', 0.8),
 'rewind': ('tape rewind sound effect, fast vhs rewind', 1.4), 'gasp': ('man gasps in shock, short', 0.7), 'thud': ('heavy cartoon thud impact', 0.6),
 'choir': ('heavenly angel choir ahh, reveal', 2.0), 'sniff': ('person sniffing twice', 1.0), 'slidedown': ('slide whistle going down, cartoon fail', 1.0),
 'slideup': ('slide whistle going up, cartoon', 0.9), 'crack2': ('cartoon bone crunch crack', 0.6), 'stomp': ('giant heavy footstep stomp with rumble', 0.9),
 'type': ('fast phone keyboard typing taps', 1.0), 'send': ('message sent swoosh blip', 0.5), 'cup': ('ceramic cup dropping and breaking', 0.9),
 'birds': ('morning birds chirping outside, calm', 3.0), 'clipper': ('electric hair clipper buzzing', 1.6), 'twinkle': ('single bright tooth sparkle ting', 0.7),
 'wobble': ('cartoon wobble boing spring', 0.8), 'sad': ('sad trombone wah wah wah', 1.8), 'tada': ('short triumphant fanfare ta-da', 1.3),
 'cafe': ('quiet cafe terrace ambience, cups and soft chatter', 4.0), 'zip': ('quick cartoon zip dash away', 0.5), 'suspense': ('low suspense drone hit, dramatic dun dun', 1.6),
 'hmm': ('man humming confused hmm?', 0.7), 'squeak': ('rubber squeak, cartoon', 0.4),
}
def sfx():
    os.makedirs(f'{AUD}/sfx', exist_ok=True)
    for k, (p, d) in SFX.items():
        f = f'{AUD}/sfx/{k}.mp3'
        if os.path.exists(f) and os.path.getsize(f) > 2000: continue
        curl_json('/v1/sound-generation?output_format=mp3_44100_128', {'text': p, 'duration_seconds': max(0.5, d), 'prompt_influence': 0.6}, f)
        print('sfx', k, os.path.getsize(f), flush=True)

def music():
    beds = {'music': ('Playful sneaky cartoon comedy underscore: pizzicato strings, marimba, light bouncy drums and tuba. Quirky and mischievous, steady groove, 112 bpm, instrumental only, no vocals.', 75000),
            'vote': ('Tense playful game show decision music: ticking clock percussion, pulsing pizzicato strings, rising suspense, 120 bpm, instrumental only, no vocals.', 30000)}
    for k, (p, ms) in beds.items():
        f = f'{AUD}/{k}.mp3'
        if os.path.exists(f) and os.path.getsize(f) > 50000: continue
        curl_json('/v1/music?output_format=mp3_44100_128', {'prompt': p, 'music_length_ms': ms}, f); print(k, os.path.getsize(f))

def load(f):
    raw = subprocess.check_output(['ffmpeg', '-v', 'error', '-i', f, '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'])
    return np.frombuffer(raw, np.float32).reshape(-1, 2).copy()
def norm(x, peak=0.9):
    m = np.abs(x).max(); return x * (peak / m) if m > 0 else x

VOL = {'buzz': 0.4, 'tick': 0.5, 'riser': 0.4, 'drumroll': 0.5, 'trimmer': 0.55, 'spray': 0.5, 'scream': 0.5, 'baby': 0.45, 'boom': 0.7, 'heart': 0.5, 'alarm': 0.45,
       'sparkle': 0.5, 'steps': 0.5, 'run': 0.5, 'birds': 0.3, 'cafe': 0.3, 'choir': 0.5, 'rewind': 0.6, 'clipper': 0.5, 'type': 0.45, 'whoosh': 0.4, 'suspense': 0.7, 'stomp': 0.8}
def mix(ep):
    E = episode(ep); T = json.load(open(f'{AUD}/{ep}.timing.json')); n = int(T['duration'] * SR) + 1
    v = norm(load(f'{AUD}/{ep}.voice.wav'), 0.95)
    for at, dur in sorted(T['splices'], reverse=True):  # insert the silences, last first so earlier times stay valid
        i = int(at * SR); v = np.concatenate([v[:i], np.zeros((int(dur * SR), 2), np.float32), v[i:]])
    out = np.zeros((n, 2), np.float32); out[:min(n, len(v))] += v[:n]
    ids = [s['id'] for s in E['scenes']]
    def bed(name): m = norm(load(f'{AUD}/{name}.mp3'), 0.9); return np.tile(m, (n // len(m) + 1, 1))[:n]
    m = bed('music')
    if E.get('voteFrom'):  # cross-fade into the tension bed for the vote
        t0 = T['scenes'][ids.index(E['voteFrom'])]['start']; x = np.clip((np.arange(n) / SR - t0) / 0.8, 0, 1)[:, None]
        vb = norm(load(f'{AUD}/vote.mp3'), 0.9); vb = np.concatenate([np.zeros((int(t0 * SR), 2), np.float32), np.tile(vb, (n // len(vb) + 1, 1))])[:n]
        m = m * (1 - x) + vb * x
    env = np.abs(v[:, 0]); env = np.pad(env, (0, max(0, n - len(env))))[:n]; win = int(0.3 * SR); env = np.convolve(env, np.ones(win) / win, 'same')
    duck = 0.11 + 0.2 * (1 - np.clip(env / 0.04, 0, 1))
    fade = np.minimum(1, np.minimum(np.arange(n) / (0.3 * SR), (n - np.arange(n)) / (1.4 * SR)))
    out += m * (duck * fade)[:, None]
    def put(name, t, vol):
        f = f'{AUD}/vox/{ep}_{name[4:]}.wav' if name.startswith('vox:') else f'{AUD}/sfx/{name}.mp3'
        s = norm(load(f), 0.9) * vol; i = int(max(0, t) * SR); s = s[:max(0, n - i)]; out[i:i + len(s)] += s
    strip = lambda w: re.sub(r'[.,!?:;]+$', '', w.lower())
    for sc, ts in zip(E['scenes'], T['scenes']):
        if sc.get('cut') == 'whip': put('whoosh', ts['start'] - 0.06, 0.35)
        for cue in sc.get('sfx', []):
            name, at = cue[0], cue[1]; off = cue[2] if len(cue) > 2 else 0
            if at == 'end': t = ts['words'][-1]['e']
            elif isinstance(at, str):
                word, _, nth = at.partition('#'); nth = int(nth or 1)
                c = [w for w in ts['words'] if w['w'].lower() == word.lower()] or [w for w in ts['words'] if strip(w['w']) == strip(word)]
                assert len(c) >= nth, f'{ep}/{sc["id"]}: no word {at!r} for sound {name}'
                t = c[nth - 1]['s']
            else: t = ts['start'] + at
            put(name, t + off, cue[3] if len(cue) > 3 else (0.95 if name.startswith('vox:') else VOL.get(name, 0.6)))
    out = np.tanh(out * 1.1) * 0.92
    p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-i', '-', f'{AUD}/{ep}.mix.wav'], stdin=subprocess.PIPE)
    p.communicate(out.astype(np.float32).tobytes()); print(ep, 'mix ok', round(n / SR, 2))

if __name__ == '__main__':
    c = sys.argv[1]
    {'voice': lambda: voice(sys.argv[2]), 'sfx': sfx, 'music': music, 'mix': lambda: mix(sys.argv[2])}[c]()
