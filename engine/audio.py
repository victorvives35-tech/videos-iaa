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

def voice(ep):
    E = episode(ep); text = ' '.join(s['say'] for s in E['scenes'])
    d = json.loads(curl_json(f'/v1/text-to-speech/{VOICE}/with-timestamps?output_format=mp3_44100_192',
        {'text': text, 'model_id': 'eleven_v3', 'voice_settings': {'stability': 0.5, 'similarity_boost': 0.8, 'style': 0.35, 'speed': 1.06}}))
    open(f'{AUD}/{ep}.voice.mp3', 'wb').write(base64.b64decode(d['audio_base64']))
    a = d['alignment']; ch, st, en = a['characters'], a['character_start_times_seconds'], a['character_end_times_seconds']
    words, cur = [], None
    for c, s, e in zip(ch, st, en):
        if c.isspace():
            if cur: words.append(cur); cur = None
        else:
            if cur is None: cur = {'w': '', 's': s, 'e': e}
            cur['w'] += c; cur['e'] = e
    if cur: words.append(cur)
    exp = text.split()
    assert [w['w'] for w in words] == exp, 'alignment text differs from script'
    i = 0; scenes = []
    for s in E['scenes']:
        n = len(s['say'].split()); scenes.append({'id': s['id'], 'words': words[i:i+n]}); i += n
    # scene boundaries sit just before each scene's first word
    for k, sc in enumerate(scenes):
        sc['start'] = 0.0 if k == 0 else max(scenes[k-1]['words'][-1]['e'], sc['words'][0]['s'] - 0.12)
    for k, sc in enumerate(scenes):
        sc['end'] = scenes[k+1]['start'] if k+1 < len(scenes) else sc['words'][-1]['e'] + E['scenes'][k].get('tail', 2.0)
    json.dump({'duration': scenes[-1]['end'], 'scenes': scenes}, open(f'{AUD}/{ep}.timing.json', 'w'), indent=1)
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
}
def sfx():
    os.makedirs(f'{AUD}/sfx', exist_ok=True)
    for k, (p, d) in SFX.items():
        f = f'{AUD}/sfx/{k}.mp3'
        if os.path.exists(f) and os.path.getsize(f) > 2000: continue
        curl_json('/v1/sound-generation?output_format=mp3_44100_128', {'text': p, 'duration_seconds': max(0.5, d), 'prompt_influence': 0.6}, f)
        print('sfx', k, os.path.getsize(f), flush=True)

def music():
    f = f'{AUD}/music.mp3'
    if os.path.exists(f) and os.path.getsize(f) > 50000: return
    try:
        curl_json('/v1/music?output_format=mp3_44100_128', {'prompt': 'Playful sneaky cartoon comedy underscore: pizzicato strings, marimba, light bouncy drums and tuba. Quirky and mischievous, steady groove, 112 bpm, instrumental only, no vocals.', 'music_length_ms': 70000}, f)
    except SystemExit as e:
        print('music api failed, falling back to loop:', str(e)[:200])
        curl_json('/v1/sound-generation?output_format=mp3_44100_128', {'text': 'playful sneaky cartoon comedy music loop, pizzicato strings and marimba, bouncy, 112 bpm', 'duration_seconds': 22, 'prompt_influence': 0.5, 'loop': True}, f)
    print('music', os.path.getsize(f))

def load(f):
    raw = subprocess.check_output(['ffmpeg', '-v', 'error', '-i', f, '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'])
    return np.frombuffer(raw, np.float32).reshape(-1, 2).copy()
def norm(x, peak=0.9):
    m = np.abs(x).max(); return x * (peak / m) if m > 0 else x

VOL = {'buzz': 0.35, 'tick': 0.5, 'riser': 0.45, 'drumroll': 0.5, 'trimmer': 0.5, 'spray': 0.5, 'scream': 0.5, 'baby': 0.45, 'boom': 0.7, 'heart': 0.5, 'alarm': 0.45, 'sparkle': 0.55}
def mix(ep):
    E = episode(ep); T = json.load(open(f'{AUD}/{ep}.timing.json')); n = int(T['duration'] * SR) + 1
    v = norm(load(f'{AUD}/{ep}.voice.mp3'), 0.95); out = np.zeros((n, 2), np.float32); out[:min(n, len(v))] += v[:n]
    # music: loop, duck under voice
    m = norm(load(f'{AUD}/music.mp3'), 0.9); m = np.tile(m, (n // len(m) + 1, 1))[:n]
    env = np.abs(v[:, 0]) if len(v) >= n else np.pad(np.abs(v[:, 0]), (0, n - len(v)))
    env = env[:n]; win = int(0.25 * SR); env = np.convolve(env, np.ones(win) / win, 'same')
    duck = 0.13 + 0.17 * (1 - np.clip(env / 0.05, 0, 1))
    fade = np.minimum(1, np.minimum(np.arange(n) / (0.4 * SR), (n - np.arange(n)) / (1.2 * SR)))
    out += m * (duck * fade)[:, None]
    def put(name, t, vol):
        s = norm(load(f'{AUD}/sfx/{name}.mp3'), 0.9) * vol; i = int(max(0, t) * SR); s = s[:max(0, n - i)]
        out[i:i + len(s)] += s
    for sc, ts in zip(E['scenes'], T['scenes']):
        if ts['start'] > 0.2 and sc['id'] not in ('optA', 'optB', 'outro'): put('whoosh', ts['start'] - 0.08, 0.28)
        for name, at in sc.get('sfx', []):
            if isinstance(at, str):
                w = next(w for w in ts['words'] if w['w'].lower() == at.lower()); t = w['s']
            else: t = ts['start'] + at
            put(name, t, VOL.get(name, 0.6))
    out = np.tanh(out * 1.1) * 0.92
    p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-i', '-', f'{AUD}/{ep}.mix.wav'], stdin=subprocess.PIPE)
    p.communicate(out.astype(np.float32).tobytes()); print(ep, 'mix ok', round(n / SR, 2))

if __name__ == '__main__':
    c = sys.argv[1]
    {'voice': lambda: voice(sys.argv[2]), 'sfx': sfx, 'music': music, 'mix': lambda: mix(sys.argv[2])}[c]()
