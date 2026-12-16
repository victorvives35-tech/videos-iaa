#!/usr/bin/env python3
"""LITTLE CHAOS audio pipeline: narration, character lines, effects, ambience, score, mix and the audio gate.

COMMANDS  (python3 engine/audio.py <command>; options --script FILE = use this script file, --out DIR = write timing / voice.wav / mix there)
  voice <ep> [--takes N] [--take K]   narration + character lines -> audio/<ep>.timing.json, audio/<ep>.voice.wav
        Takes are cached (audio/<ep>.voice.json = take 1, audio/<ep>.voice.tK.json = take K) and are generated only when the narration
        text changed or more takes are asked for. Every take is transcribed and force-aligned once (audio/<ep>.takes.json keeps the result);
        the take with the fewest transcript errors wins, ties go to the livelier one (pitch movement, level range, pace variety).
        --take K forces a take. Costs nothing when the text and the character lines are unchanged.
  mix <ep>                            voice + lines + ducked score and ambience + effects + limiter -> audio/<ep>.mix.wav (and
        audio/<ep>.stems.mix.wav: speech / music / ambience / effects, used by check). Re-run after any change of cues; no API cost.
        Also refreshes TIMING.vox and TIMING.cues when cue offsets were edited.
  check <ep> [file.mp4|file.wav] [--json FILE]   THE AUDIO GATE: measures the current mix (or a rendered video) and prints PASS / FAIL
        per criterion; exit status 1 on any FAIL. One speech-to-text call per new file (about 30 characters of quota), cached by content.
          transcript  speech-to-text of the file against the script (narration + character lines): 0 word errors, no [tag] read aloud
          timing      recognised word starts against timing.json: mean |offset| under 60 ms (95th percentile and worst are printed)
          speech/bed  speech level over music + ambience while words are spoken, per scene: at least 15 dB
          dead air    every stretch over 0.8 s without narration and what fills it; FAIL when more than 0.8 s has no line, no effect and
                      beds quieter than -20 dB re speech, or more than 2 s is carried by the beds alone (the tail after the last word is exempt)
          masking     words with an effect within 10 dB in the speech band (300-4000 Hz) are listed; FAIL under 0 dB or when misheard
          cue sync    every effect must become audible within 60 ms of its cue, and must be audible at all
          loudness    -14 LUFS +-0.5 (+-1 for a video file), true peak under -1 dBTP, no clipped sample
        INFO lines (not gated): pace per scene, pitch median / spread, flat scenes (pitch sd under 2 semitones), sounds the recogniser named.
  sfx [names]      generate the missing effects of the SFX tables into audio/sfx/ and rebuild audio/sfx/index.json (onset, length, level)
  amb [names]      generate the missing location ambiences into audio/amb/
  music [names]    generate the missing default beds, mood cues, stingers ('sting:<name>') and the logo into audio/ and audio/music/
  quota            ElevenLabs characters used / left
  Existing files are never regenerated: delete a file to have it made again. Measured cost in quota characters: an effect about 11-13 per
  second asked (0.5 s = 6, 3 s = 33, a 10 s ambience loop = 110), a 30 s music cue about 720, a 1,100-character narration take about 490
  (eleven_v3) plus about 50 for its transcript and alignment, a character line about half its length in characters per attempt.

SCRIPT FIELDS  (episodes/<ep>.script.js, EP = {...}; everything except scenes[].id and scenes[].say is optional)
  EP.lead        seconds of silence before the first word (default 0)
  EP.vox         { key: [who, line] } character lines. who: otis, zoe, sal, pearl, chad, narrator. line: text with [delivery tags], or a
                 reaction '!gasp' '!squeak' '!laugh' '!scream' '!sigh' '!gulp' '!hmm' '!whimper' '!yay' '!ugh' '!cough' '!chuckle' (one file
                 per character, shared by all episodes: audio/vox/_<who>_<reaction>.mp3). A line is generated up to three times and the
                 version whose transcript matches is kept. It only sounds where a scene cues it with ['vox:key', at, offset].
  EP.takes       how many narration takes to choose from (default 1; same as --takes)
  EP.voice       narrator voice settings for this episode only, merged over the defaults: { speed: 1.12 } (0.7-1.2), stability, style
  EP.gaps        longest silence kept after a word, by punctuation: { dots: .45, sentence: .34, comma: .22, word: .14, lead: .05, tail: .30 }
                 (seconds; the take is tightened to these, breaths are kept, sound is never cut)
  EP.music       mood of the score from the first scene on (default 'main'); EP.amb: ambience from the first scene on (default none)
  EP.voteFrom    scene id from which the score becomes 'vote' unless that scene sets music itself
  EP.logo        the 1.2 s LITTLE CHAOS sonic logo: 'in' (at 0 s), 'out' (ending 0.05 s before the end) or a time in seconds
  scene.say      narration. [tags] steer the delivery and are neither spoken nor shown. Every scene needs at least one spoken word.
  scene.pause    seconds of silence inserted after the scene's last word (room for a character line or a visual gag)
  scene.tail     last scene only: seconds kept after the last word (default 2.0)
  scene.cut      'whip' adds a whoosh on the cut (other values belong to the picture)
  scene.sfx      [[name, at, offset, vol], ...]   at: seconds from the scene start | a word of the scene ('word', 'word#2' = second
                 occurrence; punctuation optional) = the start of that word | 'end' = end of the last word. offset: seconds added (default 0).
                 vol: 0.6 = the calibrated level of the effect's category (default), 1.2 = +6 dB, 0.3 = -6 dB; for 'vox:' cues 0.95 = full.
                 name: an effect of audio/sfx/ | 'vox:key' | 'sting:hit|reveal|win|danger|love|fail|button' | 'logo'.
                 'name<' (trailing <) makes the sound END at the cue time instead of starting there (risers into a hit).
                 Leading silence of every file is skipped, so a cue is heard at its time (slow swells like riser, door, slideup rise later).
  scene.amb      location bed from this scene on, until another scene changes it: bedroom, apartment, bathroom, street, barbershop,
                 dentist, waiting, cafe, gym, park, party, studio, or 'none'. [name, vol] scales it. Looped seamlessly, 0.8 s cross-fade at the
                 scene change, 17 dB under speech in the gaps and 6 dB more under words.
  scene.bridge   seconds: sound bridge (J-cut). The ambience this scene changes to starts that long BEFORE the cut, so the next place is
                 heard while the old picture is still up (0.3-0.6 s). For a line or an effect that leads the cut, cue it in the scene before
                 with ['name', 'end', offset].
  scene.music    mood from this scene on: main (playful theme), sneaky, tension, romance, triumph, sad, waltz (source music: a rehearsal tape in 3/4), vote, or 'none'. [mood, vol] scales
                 it. Changes with a 0.5 s equal-power cross-fade centred just after the scene start; each cue starts from its top and loops
                 on a bar line. The cues are in the C major / A minor family at 112 bpm (romance, sneaky and sad in half time), so changes
                 stay in one score; vote is the original 120 bpm A minor cue. Music sits 5 dB under speech in the gaps and at least 15 dB under it while anyone speaks.
  scene.drop     music dropout for a comic beat: true (the whole scene) | [at, offset, seconds] | a list of those. 50 ms out, 0.3 s back.
  Stingers and the logo push the score down 6 dB while they play.

EFFECTS  (audio/sfx/index.json lists every file with onset, length and level; add one by adding a line to SFX and running "sfx <name>")
  acting     step1-4 (single footsteps) steps run tiptoe cloth cloth2 (rustle) swish (0.3 s arm whoosh) swoosh (0.7 s) whoosh zip thump thud
             stomp creak (chair) handle door slam slide slap tumble heartbeat gulp gasp sniff hmm drip poof crunch cup snap
  comedy     blink eyepop drop (stomach drop) boing bonk wobble squeak pop splat slidedown slideup scratch (record) crickets timpani rimshot
             sad (trombone) tada drumroll suspense riser boom crack crack2 rewind
  musical    harp heart sparkle twinkle choir ding bell levelup
  interface  hudtick (count-up tick) fill (meter fill, 0.8 s) blip (select) confirm deny ticktock (vote clock, 4 s loop at 120 bpm) key
             keys type tap1-4 send notif vibrate ring hangup shutter
  world      buzz tick birds cafe meow hiss bark baby scream alarm trimmer clipper spray applause crowdgasp
  Levels are normalised by category against the narration (loudest 100 ms, K-weighted): impact 0 dB, logo -1, sting -2, comic -3, voice -4,
  musical -5, machine -6, riser -7, foley -9, ui -11, loop -13. An effect that lands on a word is turned down automatically (up to 18 dB) until
  the word is clear; the gate lists what is left. Put effects in the gaps or on the first consonant of the word they illustrate.

TIMING FILE  (audio/<ep>.timing.json, read by the picture as TIMING)
  duration   seconds;  splices: [[time in the tightened take, seconds of silence inserted]]
  scenes     [{ id, start, end, words: [{ w, s, e }] }]   absolute seconds; words are force-aligned on the audio (measured against
             speech-to-text on the final mix: mean |offset| 8-13 ms on Day 1-3)
  take       { n, of, errors, liveliness } of the chosen narration take
  vox        { key: { who, text, tags, start, end, words: [{ w, s, e }], env: [...], react?, also? } }   absolute seconds; start = where the
             line is placed in the mix. env = one value 0..1 per video frame (30 fps) counted from start: level of the 250-4000 Hz band over
             33 ms, top 18 dB mapped to 0..1, so it closes on consonants and between syllables: drive the mouth opening with it.
             react = the reaction name for '!' lines (their words are only the sound spelled out); also = start times of further cues of the same line.
  cues       [{ n, t, d, vol, scene }] every resolved effect / line cue (t = when it is heard, d = its length)

WRITING NARRATION FOR THIS VOICE  (Liam on eleven_v3; measured on test sentences with a pitch tracker, level meter and speech-to-text;
  the same seed does not reproduce a take, so every number is a tendency over two or three takes, and the neutral read itself varies
  by +-1.5 semitones and +-1.5 dB)
  - Tags that measurably work: [excited] (+2.5 to +4 semitones, +4 dB, 10 % faster), [shouting] (+4 to +5 dB), [amused] (+1.5 to +5
    semitones, wider melody), [fast] (higher and louder, pace not reliably faster), [whispers] (-6 to -12 dB, breathy: use for a few words
    only), [ominous] (-2 semitones, -5 dB, 20 % slower), [slowly] (20 % slower), [sad] (-3 dB, slightly slower).
    [laughs] [sighs] [gasps] produce the sound itself before the words.
  - Tags with no measurable effect (inside take-to-take variation): [deadpan] [sarcastic] [softly] [nervous] [dramatic] [suspenseful]
    [mischievous]. Harmless, but do not rely on them; a deadpan line comes from a short flat sentence after a lively one.
  - Punctuation is the rhythm tool. A comma lengthens the word before it and lifts its pitch; '...' gives the longest hold and a rising
    'wait for it' pitch; a dash a shorter hold; '!' raises the last word by about an octave and 10 dB; '?' gives a clear rise.
    After tightening the holds are at most: '...' 0.45 s, sentence end 0.34 s, comma 0.22 s. Longer silences belong in scene.pause.
  - CAPITALS do not add emphasis (no consistent change in pitch, length or level): use '!' or a short sentence of its own.
  - Do not use '...' to join two sentences (the stop gets shorter than a full stop), and no tag in the middle of a sentence.
  - One short idea per sentence, 2.2-4.3 words per second come out; numbers are read naturally ('2019' is said 'twenty nineteen',
    the gate accepts either spelling). One tag at the start of a scene is enough; a tag colours everything up to the next tag.
  - Voice settings (stability 0.5, similarity 0.8, style 0.4, speed 1.05) were compared with stability 0 / 1, style 0 / 0.9, speed 1.0 /
    1.15 and with three other narrator voices: differences were smaller than the variation between two takes of the same settings
    (pitch sd 4.6-12.3 semitones), except stability 1.0 which is flatter and slower. So liveliness is won with takes: --takes 2 or 3.

HOW THE MIX IS BUILT
  Narration (70 Hz high-pass) and lines are levelled to one speech reference and share a 4:1 compressor. A side-chain keyed by ALL speech
  (narration and character lines) closes the beds 70 ms before a word and reopens them over 0.3 s after a 0.25 s hold: music 10 dB,
  ambience 6 dB, plus whatever more is needed to keep both 15 dB under the local speech level. Effects are ducked only where they would
  mask a word. The sum is brought to -14 LUFS and passed through a look-ahead true-peak limiter (ceiling -1.8 dBTP, no saturation).
  ElevenLabs is reached at api.elevenlabs.io with the xi-api-key header (env ELEVENLABS_API_KEY, or the proxy injects it). Speech-to-text
  and alignment results are cached by audio content in $LC_AUDIO_CACHE (default: the system temp directory).
"""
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
    if 100 <= n <= 999 and n % 100:   # day 6: '105' is also said 'one hundred and five' / 'a hundred and five' / 'a hundred five'
        h, r = divmod(n, 100); out += [num_words(h) + ' hundred and ' + num_words(r)] + (['a hundred and ' + num_words(r), 'a hundred ' + num_words(r)] if h == 1 else [])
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
    # forgive mismatch runs whose letters are the same (compounds), and recognised numbers that have another reading matching the script
    runs = []; cur = None
    for o in ops:
        if o[0] == '=':
            if cur: runs.append(cur); cur = None
        else:
            cur = cur or []; cur.append(o)
    if cur: runs.append(cur)
    forgiven = set(); sq = lambda t: t.replace(' ', '').replace("'", '')
    for run in runs:
        a = ''.join(R[i][0] for _, i, _ in run if i is not None); b = ''.join(H[j][0] for _, _, j in run if j is not None)
        if a and sq(a) == sq(b): forgiven.update(id(o) for o in run)
    for k in sorted({H[o[2]][1] for run in runs for o in run if o[2] is not None and id(o) not in forgiven}):
        alts = num_readings(hyp_words[k]['w'].strip('.,!?;"\'').lower())
        if len(alts) < 2: continue
        mine = [o for o in ops if o[2] is not None and H[o[2]][1] == k]; lo, hi = ops.index(mine[0]), ops.index(mine[-1])
        while lo > 0 and ops[lo - 1][0] == 'D': lo -= 1                      # script tokens dropped right around this number belong to it
        while hi + 1 < len(ops) and ops[hi + 1][0] == 'D': hi += 1
        span = ops[lo:hi + 1]; a = ''.join(R[o[1]][0] for o in span if o[1] is not None)
        if any(sq(a) == sq(alt) for alt in alts): forgiven.update(id(o) for o in span)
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
 # day 1 (series bible 9.1)
 'clang': ('Metal kitchen colander landing on a head, single short hollow metallic clang, cartoon, dry', 0.6, 'comic'),
 'plink': ('Single small coin bouncing once on a wooden floor, tiny bright metallic plink, dry, very short', 0.5, 'musical'),
 'tinkle': ('One small shard of glass falling into a porcelain sink, short delicate glass tinkle, dry', 0.7, 'foley'),
 'bloop': ('Smartphone text deleted, single short soft descending bloop, user interface sound, dry', 0.5, 'ui'),
 'bwomp': ('Sad low synth power-down bwomp, video game meter starting at zero, single short descending note', 0.7, 'comic'),
 'purr': ('Cat purring contentedly, close microphone, short', 1.5, 'voice'),
 # day 2 (series bible 9.1)
 'cordpull': ('Pull cord starter of a small petrol engine yanked once, ratchet zip, engine does not start yet, dry, short', 0.6, 'foley'),
 'burp': ('Single short cartoon burp, small and comedic, dry', 0.5, 'comic'),
 'mwah': ('Chef kiss, single loud lip smack kiss mwah, dry, close', 0.5, 'comic'),
 'opera': ('Italian opera tenor aria playing from a small tinny old transistor radio, joyful, lo-fi, narrow band', 6.0, 'loop'),
 # day 3 (series bible 9.1)
 'click': ('Single click of a retractable ballpoint pen, crisp, dry, close microphone, very short', 0.5, 'foley'),
 'ting': ('Small metal dental instrument set down on a steel tray, single bright precise ting, dry, very short', 0.5, 'musical'),
 'clink': ('One popcorn kernel dropped into a small empty glass jar, single glass clink, dry, short', 0.5, 'foley'),
 'jingle': ('Cheerful five note television fishing show jingle played on a toy xylophone, tinny small TV speaker, short', 1.6, 'musical'),
 # day 4
 'unroll': ('A long paper scroll unrolling fast and flapping open, paper rustle, dry, close microphone, short', 0.9, 'foley'),
 'stamp': ('Single rubber stamp slammed down on paper on a wooden desk, firm dull thump, dry, very short', 0.5, 'impact'),
 'boombox': ('Chunky play button of an old cassette boombox pressed down, plastic clunk, dry, very short', 0.5, 'foley'),
 'fanfare': ('Tiny proud two note kazoo fanfare, silly and triumphant, very short, dry', 0.8, 'comic'),
 # day 5 (the gym, arcade format)
 'whistle': ('Sports coach whistle, one short sharp loud blast, dry, close', 0.6, 'comic'),
 'swat': ('Plastic fly swatter slapped hard on skin, single sharp flat smack, dry, close, very short', 0.5, 'comic'),
 'shatter': ('A large wall mirror shattering, glass crash with shards falling on a hard floor, short', 1.4, 'impact'),
 'barbell': ('A metal barbell bar dropped on a rubber gym floor, single heavy metallic clank with a short ring, dry', 0.9, 'impact'),
 'popper': ('Party popper bang with confetti and a tiny cheer, short and bright', 0.9, 'comic'),
 'kaching': ('Old cash register ka-ching, bell and drawer, single, short, dry', 0.8, 'musical'),
 'strain': ('A man straining hard to lift something heavy, short effortful grunt through clenched teeth, comedic', 1.0, 'voice'),
 'joint': ('Cartoon stiff joint locking, short dry wooden ratchet creak ending in a click', 0.7, 'comic'),
 'pianolift': ('A heavy upright piano lifted off a wooden floor, the strings jangle in a soft dissonant cluster, wood creaks', 1.5, 'comic'),
 # day 6 (hot yoga)
 'gong': ('A single soft meditation gong strike with a warm shimmering decay', 2.0, 'musical'),
 'sizzle': ('Bacon sizzling and spitting in a hot frying pan, short burst, dry, close microphone', 1.2, 'foley'),
 'kettle': ('A stovetop tea kettle starting to whistle, the whistle rising quickly in pitch, short', 1.5, 'machine'),
 'flop': ('A person flopping down flat onto a soft rubber yoga mat, one soft heavy body thud, dry, close', 0.6, 'foley'),
}
# one generation cut into single events: name -> (prompt, seconds, how many events, category); the events become name1..nameN
SFX_SLICED = {'step': ('Four separate slow footsteps of sneakers on a wooden floor, close microphone, dry, a clear silence between each step', 3.0, 4, 'foley'),
              'tap': ('Four separate soft finger taps on a glass phone screen, close, dry, a clear silence between each tap', 2.0, 4, 'ui')}
# synthesised in numpy (exact timing, no generation cost): name -> category
SFX_SYNTH = {'hudtick': 'ui', 'blip': 'ui', 'fill': 'ui', 'ticktock': 'ui', 'confirm': 'ui', 'deny': 'ui'}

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
    """Measure one clip: audible onset and end (s), rise time from the onset to within 12 dB of the peak, time of the loudest moment, loudest 100 ms (K-weighted dB), sample peak (dB)."""
    x = load(f, SR, 1); hop = 64; lv = db(frame_rms(x, 256, hop)); pk = float(lv.max()); ab = np.where(lv > max(pk - 30, -60))[0]
    tail = np.where(lv > max(pk - 45, -66))[0]; y = fftfilt(x, SR, kweight); rise = (np.where(lv > pk - 12)[0][0] - ab[0]) * hop / SR
    return {'on': round(max(0.0, ab[0] * hop / SR - 0.004), 4), 'rise': round(float(rise), 4), 'end': round(min(len(x) / SR, tail[-1] * hop / SR + 0.03), 4), 'pk': round(int(lv.argmax()) * hop / SR, 4),
            'lvl': round(float(db(frame_rms(y, int(.1 * SR), 441).max())), 2), 'peak': round(float(db(np.abs(x).max())), 2), 'len': round(len(x) / SR, 4), 'size': os.path.getsize(f)}

_INDEX = {}
def sfx_meta(name):
    """Onset / level record of an effect: from audio/sfx/index.json when it matches the file on disk, else measured now."""
    if not _INDEX and os.path.exists(f'{AUD}/sfx/index.json'): _INDEX.update(json.load(open(f'{AUD}/sfx/index.json')))
    f = sfx_file(name)
    if not os.path.exists(f): raise SystemExit(f'no sound file for {name!r} ({os.path.relpath(f, ROOT)}): run "audio.py sfx" / "audio.py music", or fix the cue name')
    m = _INDEX.get(name)
    if not m or m.get('size') != os.path.getsize(f) or 'rise' not in m: m = clip_meta(f); _INDEX[name] = m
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
 'bedroom': 'Bedroom at night, room tone: soft air noise, faint distant city hum through the window, a small clock ticking quietly, no voices, no music',
 'apartment': 'Small apartment living room in daytime, room tone, faint distant city traffic through a closed window, no voices, no music',
 'bathroom': 'Small tiled bathroom ambience, extractor fan hum, occasional faint water drip, slightly reverberant, no voices',
 'street': 'Quiet residential city street in daytime, distant traffic, a few birds, light breeze, no voices nearby, no music',
 'barbershop': 'Barbershop interior ambience, room hum, faint scissors snipping far away, soft indistinct murmur, no music, no clear words',
 'dentist': 'Dental clinic treatment room, room tone: low soft air conditioning hum, faint water suction gurgling now and then, calm, no beeps, no drill, no high-pitched whine, no voices',
 'waiting': 'Quiet waiting room ambience, wall clock ticking softly, air conditioning, muffled indistinct voices behind a door, no music',
 'cafe': 'Outdoor cafe terrace ambience, soft indistinct chatter, cups and spoons clinking, light street noise, no music, no clear words',
 'gym': 'Gym interior ambience, distant weights clanking, treadmill hum, ventilation, no music, no clear words',
 'park': 'City park ambience, birds chirping, gentle breeze in leaves, distant children playing, no music',
 'studio': 'Empty dance studio room tone: a large slightly reverberant room, the wooden floor creaks now and then, faint ventilation, muffled street outside the windows, no music, no voices',
 'party': 'Wedding reception hall ambience, crowd murmur, glasses clinking, distant laughter, no music, no clear words',
 'yoga': 'Hot yoga studio room tone: a steady electric space heater hum with soft ticking, a small class breathing slowly in unison, calm, no music, no voices, no words',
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
 # day 4: the rehearsal tape (source music). 3/4 at 168 bpm = three beats in the time of two beats of the 112 bpm score
 'waltz': ('Charming, slightly clumsy cartoon waltz in C major, 3/4 time at 168 bpm. Upright piano oom-pah-pah, accordion melody, pizzicato double bass on beat one, glockenspiel. '
           'It sounds like a dance class rehearsal tape played on a small cassette boombox. Steady waltz pulse from the very first beat, loopable, no intro, no fade. Instrumental only, no vocals.', 30000),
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
def rnd(o):
    if isinstance(o, float): return round(o, 4)
    if isinstance(o, dict): return {k: rnd(v) for k, v in o.items()}
    if isinstance(o, list): return [rnd(v) for v in o]
    return o
def write_timing(ep, T):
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
    settings = {**NARR_SETTINGS, **E['voice']} if E.get('voice') else NARR_SETTINGS   # EP.voice: per-episode voice settings (opt-in); a cached take made with other settings is redone
    for s in E['scenes']:
        if not strip_tags(s['say']): raise SystemExit(f'{ep}/{s["id"]}: "say" has no words; every scene needs narration (put silent beats in "pause")')
    # 1. takes on disk for this exact text; generate the missing ones
    have = {}
    k = 1
    while os.path.exists(take_file(ep, k)) or k <= want:
        f = take_file(ep, k); d = json.load(open(f)) if os.path.exists(f) else None
        if (d is None or d.get('text') != text or (E.get('voice') and d.get('settings') != settings)) and k <= want:
            d = json.loads(api_post(f'/v1/text-to-speech/{NARRATOR}/with-timestamps?output_format=mp3_44100_192', {'text': text, 'model_id': MODEL, 'voice_settings': settings}))
            d['text'] = text; d['settings'] = settings; d['model'] = MODEL; d['voice'] = NARRATOR; json.dump(d, open(f, 'w')); print(f'  take {k}: generated ({len(text)} chars)', flush=True)
        if d is not None and d.get('text') == text and (not E.get('voice') or d.get('settings') == settings): have[k] = d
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
          'otis': 'SOYHLrjzK2X1ezoPC6cr', 'narrator': NARRATOR}   # Otis = Harry: measured 187-202 Hz on nervous lines, an octave above narrator (114 Hz) and Chad (92 Hz)
VOX_SETTINGS = {'stability': 0.5, 'similarity_boost': 0.8}
# non-verbal reactions any character can make: vox entry [who, '!gasp'] (generated once per character, shared by all episodes)
REACT = {'gasp': '[gasps in shock] Hah!', 'squeak': '[squeaks in fright] Eep!', 'laugh': '[nervous laugh] Heh, heh heh...', 'scream': '[screams in terror] AAAAH!', 'sigh': '[sighs heavily] Haaah.',
         'gulp': '[gulps nervously] Mm.', 'hmm': '[confused] Hmm?', 'whimper': '[whimpers] Mmmh...', 'yay': '[cheering] Woo-hoo!', 'ugh': '[disgusted] Ugh!', 'cough': '[coughs] Ahem.', 'chuckle': '[chuckles] Heh.'}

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
    if not legacy:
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
       Level of the 250-4000 Hz band (vowels; nasals and stops fall out) over a 33 ms window centred on the frame, top 18 dB mapped to 0..1, short release."""
    m = fftfilt(mono(x), SR, band(250, 4000, 2)); hop = SR // FPS; n = int(np.ceil(len(m) / hop)); w = int(0.033 * SR)
    pad = np.concatenate([np.zeros(w), m, np.zeros(w + hop)]); c = np.concatenate([[0.0], np.cumsum(pad.astype(np.float64) ** 2)])
    centre = w + (np.arange(n) * hop + hop // 2); lv = db(np.sqrt(np.maximum(c[centre + w // 2] - c[centre - w // 2], 0) / w))
    top = np.percentile(lv, 92) if n > 3 else lv.max(); v = np.clip((lv - (top - 18)) / 18, 0, 1); out = np.zeros(n); s = 0.0
    for i in range(n): s = max(v[i], s * 0.3); out[i] = s if s > 0.04 else 0.0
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

# ───────────────────────────── the mix ─────────────────────────────
S0 = -20.0             # internal speech reference: K-weighted level of the active narration, dBFS (the master stage sets the delivered loudness)
TARGET_LUFS = -14.0    # delivered integrated loudness of every episode
CEILING = -1.5         # delivered true-peak ceiling, dBTP
MUSIC_OPEN, MUSIC_DUCK = -5.0, 10.0     # music level against speech in the gaps (dB), and how much further it drops under words (dB)
AMB_OPEN, AMB_DUCK = -17.0, 6.0         # same for the location ambience
BED_UNDER = 15.0       # the beds (music + ambience) are held at least this far under the local speech level while words are spoken (dB)
FX_UNDER, FX_MAX_CUT = 5.0, 12.0        # an effect on top of a word is pulled down until the word is FX_UNDER dB above it in the speech band, by at most FX_MAX_CUT
FX_WORD, FX_WORD_CUT = 3.0, 6.0         # second pass, word by word from the timing: a word still less than FX_WORD dB over the effects gets up to FX_WORD_CUT more
CTRL = 210             # control rate of all gain curves (Hz); 44100 / 210 is a whole number of samples

def active_level(x, sr=SR):
    """K-weighted RMS level (dB) of the active part of a speech signal."""
    y = fftfilt(mono(x), sr, kweight); e = frame_rms(y, int(.05 * sr), int(.01 * sr)); lv = db(e)
    if not (lv > -70).any(): return -90.0
    act = lv > max(np.percentile(lv[lv > -70], 95) - 25, -70); return float(db(np.sqrt(np.mean(e[act] ** 2))))

def ctrl_level(x, win):
    """Level (dB) of a mono signal at the control rate, RMS over `win` seconds centred on each control sample."""
    return db(frame_rms(x, max(2, int(win * SR)), SR // CTRL))

def to_audio(c, n):
    """Control-rate curve -> audio-rate curve (linear interpolation)."""
    return np.interp(np.arange(n) / (SR // CTRL), np.arange(len(c)), c).astype(np.float32)

def spread(g, back, fwd):
    """Boolean control curve widened by `back` seconds before and `fwd` seconds after each true stretch."""
    b, f = int(back * CTRL), int(fwd * CTRL); return np.convolve(g.astype(np.float64), np.ones(b + f + 1), 'full')[b:b + len(g)] > 0.5

def compress(x, thr, ratio, att=0.003, rel=0.09):
    """Feed-forward compressor on the level above `thr` dB (2 ms look-ahead)."""
    rate = 1000; hop = SR // rate; lv = db(frame_rms(mono(x), 2 * hop, hop)); gr = np.maximum(0, lv - thr) * (1 - 1 / ratio)
    gr = follow(np.roll(gr, -2), rate, att, rel); g = np.interp(np.arange(len(x)) / hop, np.arange(len(gr)), gr)
    return x * lin(-g).astype(np.float32)[:, None], float(gr.max())

def loop_point(x, music):
    """Where to loop a stereo clip: (a, b, xf) in samples; after the first pass up to b, playback returns to a with an xf cross-fade.
       Ambience: the whole clip with a 1 s cross-fade. Music: b is the latest point where the cue repeats what it plays at a
       (spectrogram correlation, so the loop is a whole number of bars); a moves past the intro when the opening never returns."""
    n = len(x); m = mono(x); lv = db(frame_rms(m, 2048, 1024)); live = np.where(lv > lv.max() - 40)[0]; end = min(n, int((live[-1] + 2) * 1024))   # a silent tail is left out
    if not music or end < 12 * SR: xf = int(min(1.0, end / SR / 4) * SR); return 0, end - xf, xf
    N, hop = 2048, 441; k = 1 + (end - N) // hop; idx = np.arange(N)[None, :] + hop * np.arange(k)[:, None]
    S = np.log1p(30 * np.abs(np.fft.rfft(m[idx] * np.hanning(N), axis=1))[:, 2:398]); S = S.reshape(k, -1, 6).mean(axis=2); S -= S.mean(axis=0)
    W = int(2.0 * SR / hop); bar = 240.0 / BPM; best = None
    for a_s in (0.0, 4 * bar, 8 * bar):
        ia = int(a_s * SR / hop); j0, j1 = ia + int(2 * SR / hop), k - W - int(0.3 * SR / hop); late = max(ia + int(8 * SR / hop), int(0.5 * k))
        if j1 <= late: continue
        A = S[ia:ia + W].ravel(); c = np.array([float(A @ S[j:j + W].ravel() / (np.linalg.norm(A) * np.linalg.norm(S[j:j + W]) + 1e-9)) for j in range(j0, j1)])
        pk = [i for i in range(1, len(c) - 1) if c[i] > c[i - 1] and c[i] >= c[i + 1]]
        if not pk: continue
        P = next(i for i in pk if c[i] >= 0.85 * max(c[i] for i in pk)) + j0 - ia                 # the cue's own phrase length (frames)
        top = max((c[i] for i in pk if i + j0 >= late), default=0.0)
        ok = [i for i in pk if i + j0 >= late and c[i] >= 0.75 * top and min((i + j0 - ia) % P, P - (i + j0 - ia) % P) <= 6]   # late, similar, on a phrase boundary
        if not ok: continue
        i = max(ok)
        if best is None or c[i] > best[0] + 0.1: best = (float(c[i]), ia, i + j0)
        if best[0] >= 0.45: break
    if best is None or best[0] < 0.25: xf = int(0.5 * SR); return 0, end - xf, xf
    return best[1] * hop, best[2] * hop, int(0.1 * SR)

def looped(x, n, music=False):
    """n samples of a clip played in a loop: plain first pass, then passes whose head is cross-faded out of the previous tail."""
    if len(x) >= n: return x[:n]
    a, b, xf = loop_point(x, music); th = np.linspace(0, np.pi / 2, xf, dtype=np.float32)[:, None]
    body = np.concatenate([x[a:a + xf] * np.sin(th) + x[b:b + xf] * np.cos(th), x[a + xf:b]])
    return np.concatenate([x[:b]] + [body] * (n // len(body) + 1))[:n]

_CLIPS = {}
def bed_clip(f):
    """A music cue or ambience, loudness-normalised to the speech reference (cached per run)."""
    if f not in _CLIPS:
        if not os.path.exists(f): raise SystemExit(f'missing {os.path.relpath(f, ROOT)}: run "audio.py music" / "audio.py amb", or fix the name in the script')
        x = load(f)
        if os.sep + 'amb' + os.sep in f:   # ambience: no infrasonic rumble, no hiss on top; quiet room tones are measured without the loudness gate
            x = fftfilt(x, SR, band(70, 9000, 2)); l = lufs(x); l = l if l > -60 else 2.3 + float(db(rms(fftfilt(mono(x), SR, kweight))))
        else: l = lufs(x)
        _CLIPS[f] = x * float(min(lin(S0 - l), lin(70.0)))
    return _CLIPS[f]

def fx_clip(name):
    """An effect trimmed to its audible part and set to the calibrated level of its category (cached per run)."""
    if name not in _CLIPS:
        m = sfx_meta(name); x = load(sfx_file(name))[int(m['on'] * SR):int(m['end'] * SR)].copy()
        g = min(lin(S0 + CAT_LEVEL[sfx_cat(name)] - m['lvl']), lin(S0 + 14 - m['peak'])); f0, f1 = min(len(x), int(0.002 * SR)), min(len(x), int(0.012 * SR))
        x[:f0] *= np.linspace(0, 1, f0, dtype=np.float32)[:, None]; x[-f1:] *= np.linspace(1, 0, f1, dtype=np.float32)[:, None]; _CLIPS[name] = x * float(g)
    return _CLIPS[name]

def bed_plan(E, T, field, legacy_vote):
    """Per-scene sticky field ('music' or 'amb') -> merged segments [(t0, t1, name or None, vol)]."""
    cur = E.get(field, 'main' if field == 'music' else None); segs = []
    for sc, ts in zip(E['scenes'], T['scenes']):
        if field in sc: cur = sc[field]
        elif legacy_vote and E.get('voteFrom') == sc['id']: cur = 'vote'
        name, vol = (cur[0], cur[1]) if isinstance(cur, list) else (cur, 1.0)
        if name in ('none', '', False): name = None
        if segs and segs[-1][2] == name and segs[-1][3] == vol: segs[-1] = (segs[-1][0], ts['end'], name, vol)
        else:
            b = float(sc.get('bridge', 0)) if field == 'amb' and segs else 0.0      # sound bridge: the new place is heard before the cut
            if b: segs[-1] = (segs[-1][0], ts['start'] - b, segs[-1][2], segs[-1][3])
            segs.append((ts['start'] - b, ts['end'], name, vol))
    return segs

def bed_bus(segs, n, kind):
    """Render a bed bus from its segments: every cue enters from its top, keeps its own clock while muted, and changes with an equal-power cross-fade."""
    out = np.zeros((n, 2), np.float32); t = np.arange(n, dtype=np.float32) / SR; pre, post = (0.15, 0.35) if kind == 'music' else (0.4, 0.4)
    for name in sorted({s[2] for s in segs if s[2]}):
        env = np.zeros(n, np.float32); first = None; last = 0.0
        for t0, t1, nm, vol in segs:
            if nm != name: continue
            a = 0.0 if t0 <= 0 else t0 - pre; first = a if first is None else first; last = max(last, t1 + post)
            up = np.clip((t - a) / (pre + post), 0, 1) if t0 > 0 else np.ones(n, np.float32)
            down = np.clip((t - (t1 - pre)) / (pre + post), 0, 1) if t1 < n / SR - 0.01 else np.zeros(n, np.float32)
            env = np.maximum(env, vol * np.sin(up * np.pi / 2) * np.cos(down * np.pi / 2))
        f = music_file(name) if kind == 'music' else f'{AUD}/amb/{name}.mp3'; i0 = int(first * SR)
        i1 = min(n, int(last * SR) + 1); out[i0:i1] += looped(bed_clip(f), i1 - i0, kind == 'music') * env[i0:i1, None]   # loops only if the cue is too short for its stay
    return out

def drops(ep, E, T, n):
    """Music gain curve (audio rate) for the scripted dropouts: scene field drop: true | [at, offset, seconds] | [[...], ...]."""
    g = np.ones(n, np.float32); t = np.arange(n, dtype=np.float32) / SR
    for sc, ts in zip(E['scenes'], T['scenes']):
        d = sc.get('drop')
        if not d: continue
        for item in ([d] if d is True or not isinstance(d[0], list) else d):
            if item is True: t0, t1 = ts['start'], ts['end']
            else:
                t0 = cue_time(ep, sc, ts, item[0], 'drop') + (item[1] if len(item) > 1 else 0); t1 = t0 + item[2] if len(item) > 2 else ts['end']
            g = np.minimum(g, 1 - np.clip((t - (t0 - 0.05)) / 0.05, 0, 1) * (1 - np.clip((t - t1) / 0.3, 0, 1)))
    return g

def limiter(x, ceiling_db):
    """Look-ahead brick-wall limiter on 4x oversampled peaks. Gain is computed per millisecond (minimum over +-3 ms), released with an 80 ms
       time constant and smoothed, so it never exceeds what a sample needs and never chops a wave. Returns (y, gain reduction curve in dB per ms)."""
    n = len(x); N = 1 << int(np.ceil(np.log2(n))); pk = np.zeros(n)
    for c in range(x.shape[1]):
        o = np.abs(oversample4(np.pad(x[:, c].astype(np.float64), (0, N - n))))[:4 * n]; pk = np.maximum(pk, o.reshape(n, 4).max(axis=1))
    B = 44; nb = int(np.ceil(n / B)); need = np.minimum(0.0, ceiling_db - db(np.pad(pk, (0, nb * B - n)).reshape(nb, B).max(axis=1)))
    if need.min() >= 0: return x, np.zeros(nb)
    w = np.pad(need, 3, mode='edge'); tgt = np.min(np.stack([w[i:i + nb] for i in range(7)]), axis=0); g = np.empty(nb); s = 0.0; k = math.exp(-1 / (0.08 * SR / B))
    for i, v in enumerate(tgt.tolist()): s = min(v, s * k); g[i] = s
    ga = np.interp(np.arange(n), np.arange(nb) * B + B / 2, g); ga = smooth(ga, int(0.002 * SR))
    return (x * lin(ga).astype(np.float32)[:, None]).astype(np.float32), g

def mix(ep):
    """Narration + character lines, ducked music and ambience, effects, limiter -> <ep>.mix.wav (+ <ep>.stems.mix.wav for the check)."""
    E = episode(ep); T = load_timing(ep); n = int(T['duration'] * SR) + 1; t0 = time.time()
    vf = f'{OPT["out"]}/{ep}.voice.wav'
    if not os.path.exists(vf): raise SystemExit(f'no {vf}: run "audio.py voice {ep}" first')
    words_now = [w['w'] for s in T['scenes'] for w in s['words']]
    if words_now != strip_tags(narration_text(E)).split(): raise SystemExit(f'{ep}: the script narration changed since the last voice run: run "audio.py voice {ep}"')
    vox, cues = place(ep, E, T); vox, cues = rnd(vox), rnd(cues)
    if vox != T.get('vox') or cues != T.get('cues'):       # cue offsets edited since the voice run: keep the picture's copy in step
        T['vox'], T['cues'] = vox, cues; write_timing(ep, T); print('  timing.json: vox / cues refreshed')
    # ── speech: narration (silences spliced in), character lines
    v = load(vf); F = int(0.003 * SR)
    for at, dur in sorted(T['splices'], reverse=True):
        i = int(at * SR)
        if F <= i <= len(v) - F: v[i - F:i] *= np.linspace(1, 0, F, dtype=np.float32)[:, None]; v[i:i + F] *= np.linspace(0, 1, F, dtype=np.float32)[:, None]
        v = np.concatenate([v[:i], np.zeros((int(dur * SR), 2), np.float32), v[i:]])
    v = fftfilt(v, SR, band(70, None, 2)); v *= float(lin(S0 - active_level(v)))
    speech = np.zeros((n, 2), np.float32); speech[:min(n, len(v))] += v[:n]
    for c in cues:
        if not c['n'].startswith('vox:'): continue
        x, meta = vox_clip(ep, c['n'][4:], E['vox'][c['n'][4:]]); x = fftfilt(x, SR, band(80, None, 2)); x *= float(lin(S0 - active_level(x)) * c['vol'] / 0.95)
        i = int(c['t'] * SR); x = x[:max(0, n - i)]; speech[i:i + len(x)] += x
    speech, gr_comp = compress(speech, S0 + 1, 4.0, 0.002, 0.06); speech *= float(lin(S0 - active_level(speech)))   # tames syllable peaks so the limiter rarely works
    # ── side-chain: where speech is (with look-ahead and hold), and how loud it is locally
    ks = fftfilt(mono(speech), SR, kweight); lv = ctrl_level(ks, 0.02); gate = lv > S0 - 30; nc = len(lv)
    duck = follow(spread(gate, 0.10, 0.25).astype(np.float64), CTRL, 0.03, 0.30)                 # 0..1: fully down ~70 ms before a word, back up ~0.3 s after 0.25 s of hold
    p = lin(lv) ** 2 * gate; w = np.ones(int(1.2 * CTRL)); num = np.convolve(p, w, 'same'); den = np.convolve(gate.astype(np.float64), w, 'same')
    s_loc = np.where(den > 0.5, 10 * np.log10(np.maximum(num, 1e-12) / np.maximum(den, 1)), S0)   # local speech level (dB)
    # ── beds
    explicit = 'music' in E or any('music' in s for s in E['scenes'])
    music = bed_bus(bed_plan(E, T, 'music', True), n, 'music') * float(lin(MUSIC_OPEN)) * drops(ep, E, T, n)[:, None]
    ambs = bed_plan(E, T, 'amb', False); ambience = bed_bus(ambs, n, 'amb') * float(lin(AMB_OPEN)) if any(s[2] for s in ambs) else np.zeros((n, 2), np.float32)
    tt = np.arange(n) / SR; fade = np.minimum(1, np.minimum(tt / 0.3, (n / SR - tt) / 1.4)).astype(np.float32)[:, None]; music *= fade; ambience *= fade
    kb = fftfilt(mono(music) * float(lin(-MUSIC_DUCK)) + mono(ambience) * float(lin(-AMB_DUCK)), SR, kweight)
    excess = np.maximum(0, ctrl_level(kb, 0.3)[:nc] - (s_loc - BED_UNDER))                      # how far the ducked beds would still be too loud
    excess = np.minimum(smooth(np.max(np.stack([np.roll(excess, k) for k in range(-30, 31, 6)]), axis=0), int(0.2 * CTRL)), 14.0)
    sting = np.zeros(nc)                                                                         # musical accents and the logo push the score down for their length
    for c in cues:
        if sfx_cat(c['n'].rstrip('<')) in ('sting', 'logo') and not c['n'].startswith('vox:'): sting[int(max(0, c['t'] - 0.05) * CTRL):int((c['t'] + c['d'] * 0.8) * CTRL)] = 1
    sting = follow(sting, CTRL, 0.02, 0.25)
    music *= lin(to_audio(-duck * (MUSIC_DUCK + excess) - 6.0 * sting, n))[:, None].astype(np.float32)
    ambience *= lin(to_audio(-duck * (AMB_DUCK + excess), n))[:, None].astype(np.float32)
    # ── effects
    fx = np.zeros((n, 2), np.float32)
    for c in cues:
        if c['n'].startswith('vox:'): continue
        x = fx_clip(c['n']) * (c['vol'] / 0.6); i = int(c['t'] * SR); x = x[:max(0, n - i)]; fx[i:i + len(x)] += x
    sb = ctrl_level(fftfilt(mono(speech), SR, band(300, 4000)), 0.03); fb = ctrl_level(fftfilt(mono(fx), SR, band(300, 4000)), 0.03)
    word_on = spread(sb > S0 - 32, 0.03, 0.03); pb = lin(sb) ** 2 * word_on; w = np.ones(int(0.2 * CTRL)); sb_loc = 10 * np.log10(np.maximum(np.convolve(pb, w, 'same'), 1e-12) / np.maximum(np.convolve(word_on.astype(np.float64), w, 'same'), 1))
    cut = np.where(word_on, np.clip(fb - (sb_loc - FX_UNDER), 0, FX_MAX_CUT), 0.0); cut = np.max(np.stack([np.roll(cut, k) for k in (-4, -2, 0, 2, 4)]), axis=0)
    cut = follow(cut, CTRL, 0.004, 0.12); fx *= lin(to_audio(-cut, n))[:, None].astype(np.float32)
    bs, bf = fftfilt(mono(speech), SR, band(300, 4000)).astype(np.float64), fftfilt(mono(fx), SR, band(300, 4000)).astype(np.float64); more = np.zeros(nc); fx_words = 0
    for w in [w for s in T['scenes'] for w in s['words']] + [w for k in vox.values() if not k.get('react') for w in k['words']]:
        i0, i1 = int(w['s'] * SR), min(n, max(int(w['e'] * SR), int(w['s'] * SR) + 441)); pf = float(np.mean(bf[i0:i1] ** 2)) if i1 > i0 else 0.0
        if pf <= 1e-10: continue
        snr = 10 * math.log10(max(float(np.mean(bs[i0:i1] ** 2)), 1e-12) / pf)
        if snr < FX_WORD: j0, j1 = max(0, int((w['s'] - 0.02) * CTRL)), int((w['e'] + 0.02) * CTRL) + 1; more[j0:j1] = np.maximum(more[j0:j1], min(FX_WORD - snr, FX_WORD_CUT)); fx_words += 1
    if fx_words: fx *= lin(to_audio(-smooth(more, int(0.03 * CTRL)), n))[:, None].astype(np.float32)
    # ── master: loudness to target, then the limiter; repeat until the delivered loudness is on target
    stems = [speech, music, ambience, fx]; total = speech + music + ambience + fx; g = float(lin(TARGET_LUFS - lufs(total)))
    for it in range(4):
        out, gr = limiter(total * g, CEILING - 0.3); l = lufs(out)
        if abs(l - TARGET_LUFS) < 0.1: break
        g *= float(lin(TARGET_LUFS - l))
    save(f'{OPT["out"]}/{ep}.mix.wav', out)
    save(f'{OPT["out"]}/{ep}.stems.mix.wav', np.stack([mono(s) * g for s in stems], axis=1), codec='pcm_s16le', out_sr=22050)
    lim_ms = int((gr < -0.1).sum())
    print(f'{ep} mix: {n / SR:.2f} s, {l:.1f} LUFS, true peak {true_peak_db(out):.1f} dBTP, limiter max {-gr.min():.1f} dB over {lim_ms} ms ({100 * lim_ms / max(1, len(gr)):.1f} %), '
          f'speech compressor max {gr_comp:.1f} dB, {sum(1 for c in cues if not c["n"].startswith("vox:"))} effects, {len(vox)} lines, music {"scripted" if explicit else "default"}'
          f'{", ambience" if any(s[2] for s in ambs) else ""} ({time.time() - t0:.0f} s)')

# ───────────────────────────── the audio gate ─────────────────────────────
LIMITS = {'timing_ms': 60, 'bed_db': 15, 'dead_s': 0.8, 'dead_bed_db': -20.0, 'bed_only_s': 2.0, 'lufs': TARGET_LUFS, 'lufs_tol': 0.5, 'lufs_tol_video': 1.0, 'tp': -1.0, 'mask_db': 0.0, 'cue_ms': 60}

def intervals(mask, rate):
    """True stretches of a boolean curve -> [(t0, t1)] in seconds."""
    d = np.diff(np.concatenate([[0], mask.astype(np.int8), [0]])); return [(a / rate, b / rate) for a, b in zip(np.where(d == 1)[0], np.where(d == -1)[0])]

def check(ep, target=None, as_json=None):
    """Measure a mix (or a rendered video) against the script and print PASS / FAIL per criterion. Returns True when everything passes."""
    E = episode(ep); T = load_timing(ep); f = target or f'{OPT["out"]}/{ep}.mix.wav'; video = not f.endswith('.wav')
    if not os.path.exists(f): raise SystemExit(f'no {f}: run "audio.py mix {ep}" first')
    stf = f'{OPT["out"]}/{ep}.stems.mix.wav'; has_stems = os.path.exists(stf)
    try: vox, cues = (T['vox'], T['cues']) if 'cues' in T else place(ep, E, T)
    except SystemExit as e: vox, cues = {}, []; print(f'  (cues not resolved: {e})')
    R = []; J = {'episode': ep, 'file': f}
    def row(name, ok, summary, details=()): R.append((name, ok, summary, list(details)))
    scene_at = lambda t: next((s['id'] for s in T['scenes'] if s['start'] <= t < s['end']), T['scenes'][-1]['id'])
    narr = [dict(w, scene=s['id']) for s in T['scenes'] for w in s['words']]
    vwords = [dict(w, scene='vox:' + k) for k, v in vox.items() if not v.get('react') for w in v['words']]; ref = sorted(narr + vwords, key=lambda w: w['s'])
    noises = [(t, t + v['end'] - v['start']) for v in vox.values() if v.get('react') for t in [v['start']] + v.get('also', [])]   # reactions are sounds, not text
    # 1. transcript: what a listener (speech-to-text) hears in the final mix against the script
    S = stt(f); c = compare_text(ref, S['words']); c['ins'] = [(w, t) for w, t in c['ins'] if not any(a - 0.2 <= t <= b + 0.2 for a, b in noises)]
    c['errors'] = len(c['sub']) + len(c['del']) + len(c['ins']); c['wer'] = c['errors'] / max(1, c['n']); tagw = {t for s in E['scenes'] for tag in TAG.findall(s['say']) for t in norm_tokens(tag[1:-1])}
    said = {t for w in ref for t in norm_tokens(w['w'])}; spoken = [(w, t) for w, t in c['ins'] if set(norm_tokens(w)) & (tagw - said)]
    det = [f'heard "{b}" for "{a}" at {t:.2f} s [{scene_at(t)}]' for a, b, t in c['sub']] + [f'missing "{a}" at {t:.2f} s [{scene_at(t)}]' for a, t in c['del']] + [f'extra "{a}" at {t:.2f} s [{scene_at(t)}]' for a, t in c['ins']]
    row('transcript', c['errors'] == 0, f'{c["errors"]} word errors in {c["n"]} words (WER {100 * c["wer"]:.1f} %), {len(c["del"])} dropped, {len(spoken)} stage directions spoken', det)
    J['transcript'] = {'errors': c['errors'], 'words': c['n'], 'wer': c['wer'], 'sub': c['sub'], 'del': c['del'], 'ins': c['ins'], 'events': [e['w'] for e in S['events']]}
    # 2. word timing: recognised word starts against timing.json
    timed = [(i, j) for i, j in c['pairs'] if S['words'][j]['e'] > S['words'][j]['s']]   # the recogniser leaves a few words untimed (zero length), e.g. right after a sound it names
    off = np.array([S['words'][j]['s'] - ref[i]['s'] for i, j in timed])
    shift = float(np.median(off)) if video and len(off) else 0.0                  # constant delay of a video's sound track against the timing (audio codec)
    for w in ref: w['hs'] = w['s'] + shift; w['he'] = w['hs'] + max(w['e'] - w['s'], 0.03)   # where the word sits in this file: the aligned times (the recogniser's own word edges wander by tens of ms, too coarse for 80 ms words)
    if len(off) >= 5 and np.abs(off - shift).mean() * 1e3 >= LIMITS['timing_ms']:               # ...unless the timing itself is off: then the level measurements follow the recognised words
        for w in ref: w['hs'] += float(np.median(off)) - shift; w['he'] += float(np.median(off)) - shift
        for i, j in timed: ref[i]['hs'], ref[i]['he'] = S['words'][j]['s'], max(S['words'][j]['e'], S['words'][j]['s'] + 0.03)
    if len(off) >= 5:
        k = int(np.abs(off).argmax()); wi = ref[timed[k][0]]
        row('timing', np.abs(off).mean() * 1e3 < LIMITS['timing_ms'], f'mean |offset| {np.abs(off).mean() * 1e3:.0f} ms (limit {LIMITS["timing_ms"]}), mean {off.mean() * 1e3:+.0f}, 95th pct {np.percentile(np.abs(off), 95) * 1e3:.0f}, '
            f'worst {off[k] * 1e3:+.0f} ms at "{wi["w"]}" {wi["s"]:.2f} s; {len(off)} words compared')
        J['timing'] = {'mean_abs_ms': float(np.abs(off).mean() * 1e3), 'mean_ms': float(off.mean() * 1e3), 'p95_ms': float(np.percentile(np.abs(off), 95) * 1e3), 'worst_ms': float(off[k] * 1e3), 'n': len(off)}
    else: row('timing', False, 'too few recognised words to compare')
    # 3-6 need the stems of the mix
    if has_stems:
        sr = 22050; st = load(stf, sr, 4); n = len(st); K = [fftfilt(st[:, i], sr, kweight).astype(np.float64) for i in range(4)]; sp, mu, am, fxs = K; bed = mu + am
        if video:   # is this file the current mix? compare loudness contours
            a = db(frame_rms(load(f, sr, 1), sr // 5, sr // 10)); b = db(frame_rms(st.sum(axis=1), sr // 5, sr // 10)); m = min(len(a), len(b)); ok = (a[:m] > -60) | (b[:m] > -60)
            J['same_as_mix'] = float(np.corrcoef(a[:m][ok], b[:m][ok])[0, 1]) if ok.sum() > 10 else 0.0
        P = lambda x, a, b: float(np.mean(x[max(0, int(a * sr)):max(int(a * sr) + 1, int(b * sr))] ** 2)) if b > a else 0.0
        def level(x, spans): tot = sum(b - a for a, b in spans); return 10 * math.log10(max(1e-12, sum(P(x, a, b) * (b - a) for a, b in spans) / tot)) if tot > 0 else -120.0
        sref = level(sp, [(w['hs'], w['he']) for w in narr])
        # 3. speech against the beds (music + ambience), scene by scene, while words are spoken
        rows = []; gaps_bed = []
        for s in T['scenes']:
            spans = [(w['hs'], w['he']) for w in ref if w['scene'] == s['id'] or (w['scene'].startswith('vox:') and s['start'] <= w['s'] < s['end'])]
            rows.append({'id': s['id'], 'speech': level(sp, spans), 'bed': level(bed, spans), 'fx': level(fxs, spans), 'all': level(bed + fxs, spans)})
        ws = sorted((w['hs'], w['he']) for w in ref)
        gsp = [(a[1] + 0.2, b[0] - 0.15) for a, b in zip(ws, ws[1:]) if b[0] - a[1] > 0.7]; under = level(bed, ws); lift = level(bed, gsp) - under if gsp else 0.0
        worst = min(rows, key=lambda r: r['speech'] - r['bed']); ratios = [r['speech'] - r['bed'] for r in rows]; low = [r for r in rows if r['speech'] - r['bed'] < LIMITS['bed_db']]
        row('speech/bed', not low, f'speech over music+ambience while words are spoken: min {min(ratios):.1f} dB [{worst["id"]}], median {np.median(ratios):.1f} dB (limit {LIMITS["bed_db"]}); '
            f'over beds+effects: min {min(r["speech"] - r["all"] for r in rows):.1f}, median {np.median([r["speech"] - r["all"] for r in rows]):.1f} dB; beds lift {lift:+.1f} dB in the gaps',
            [f'{r["id"]}: {r["speech"] - r["bed"]:.1f} dB' for r in low])
        J['speech_bed'] = {'scenes': rows, 'min': min(ratios), 'median': float(np.median(ratios)), 'gap_lift_db': lift}
        # 4. dead air: stretches without narration, and what is in them
        FA = 105; act = lambda x: db(frame_rms(x, sr // 20, sr // FA)) > sref - 32; a_sp, a_fx = act(sp), act(fxs); nw = sorted(narr, key=lambda w: w['hs'])
        edges = [(0.0, nw[0]['hs'], 'start')] + [(a['he'], b['hs'], a['w']) for a, b in zip(nw, nw[1:])] + [(nw[-1]['he'], T['duration'], 'tail')]
        dead = []; fails = []
        for g0, g1, after in edges:
            if g1 - g0 <= LIMITS['dead_s']: continue
            i0, i1 = int(g0 * FA), min(len(a_sp), int(g1 * FA)); filled = a_sp[i0:i1] | a_fx[i0:i1]
            holes = sorted(((b - a, level(bed, [(g0 + a, g0 + b)]) - sref) for a, b in intervals(~filled, FA)), reverse=True) or [(0.0, -120.0)]; hole, hole_bed = holes[0]
            silent = [h for h in holes if h[0] > LIMITS['dead_s'] and (h[1] < LIMITS['dead_bed_db'] or h[0] > LIMITS['bed_only_s'])]
            what = [k for k, v in vox.items() if v['start'] < g1 and v['end'] > g0] ; what = ['vox:' + k for k in what] + sorted({q['n'] for q in cues if not q['n'].startswith('vox:') and q['t'] < g1 and q['t'] + q.get('d', 0.5) > g0})
            d = {'t0': g0, 't1': g1, 'after': after, 'scene': scene_at(g0), 'line_s': float(a_sp[i0:i1].sum() / FA), 'fx_s': float((a_fx[i0:i1] & ~a_sp[i0:i1]).sum() / FA), 'unfilled_s': hole, 'hole_bed_db': hole_bed, 'bed_db': level(bed, [(g0, g1)]) - sref, 'what': what}
            dead.append(d)
            if silent and after != 'tail': fails.append(d)
        fmt = lambda d: (f'{d["t0"]:.2f}-{d["t1"]:.2f} s ({d["t1"] - d["t0"]:.1f} s) after "{d["after"]}" [{d["scene"]}]: voice {d["line_s"]:.1f} s, effects {d["fx_s"]:.1f} s, longest stretch with neither {d["unfilled_s"]:.1f} s '
                         f'(beds there {d["hole_bed_db"]:+.0f} dB re speech){" <- " + ", ".join(d["what"]) if d["what"] else ""}')
        row('dead air', not fails, f'{len(dead)} stretches over {LIMITS["dead_s"]} s without narration, {sum(d["t1"] - d["t0"] for d in dead):.1f} s in all; {len(fails)} hold more than {LIMITS["dead_s"]} s with no line, no effect and the beds under {LIMITS["dead_bed_db"]:.0f} dB re speech, or more than {LIMITS["bed_only_s"]:.0f} s on beds alone (tail not counted)', [fmt(d) for d in dead])
        J['dead_air'] = dead
        # 6. effects on top of words (speech band 300-4000 Hz), and effects that do not land on their cue
        bs, bf = fftfilt(st[:, 0], sr, band(300, 4000)).astype(np.float64), fftfilt(st[:, 3], sr, band(300, 4000)).astype(np.float64); masked = []
        bad_t = [t for _, _, t in c['sub']] + [t for _, t in c['del']]
        for w in ref:
            snr = 10 * math.log10(max(P(bs, w['hs'], w['he']), 1e-12) / max(P(bf, w['hs'], w['he']), 1e-12))
            if snr < 10: masked.append({'w': w['w'], 't': w['hs'], 'scene': w['scene'], 'snr': snr, 'misheard': any(abs(t - w['s']) < 0.05 for t in bad_t),
                                        'by': sorted({q['n'] for q in cues if not q['n'].startswith('vox:') and q['t'] < w['he'] and q['t'] + q.get('d', 0.5) + 0.4 > w['hs']})})
        hard = [m for m in masked if m['snr'] < LIMITS['mask_db'] or m['misheard']]
        row('masking', not hard, f'{len(masked)} words with an effect within 10 dB of the speech (speech band), {sum(1 for m in masked if m["snr"] < 6)} under 6 dB, {len(hard)} under {LIMITS["mask_db"]:.0f} dB or misheard; '
            f'worst {min((m["snr"] for m in masked), default=99):.1f} dB', [f'"{m["w"]}" {m["t"]:.2f} s [{m["scene"]}] {m["snr"]:+.1f} dB under {"/".join(m["by"]) or "?"}{" MISHEARD" if m["misheard"] else ""}' for m in sorted(masked, key=lambda m: m['snr'])[:12]])
        J['masking'] = masked
        FC = 210; lvf = db(frame_rms(fxs, sr // 100, sr // FC)); late = []; buried = []; amb_n = 0
        for q in cues:
            if q['n'].startswith('vox:'): continue
            i = int(q['t'] * FC); pre = lvf[max(0, i - 12):max(1, i - 2)].max() if i > 2 else -120; seg = lvf[max(0, i - 6):i + 160]
            if not len(seg): continue
            pk = seg.max()
            if pk < sref - 32: buried.append(f'{q["n"]} at {q["t"]:.2f} s [{q["scene"]}] peaks {pk - sref:.0f} dB re speech'); continue
            mq = sfx_meta(q['n'])
            if pre > pk - 14 or mq.get('rise', 0) > 0.08: amb_n += 1; continue   # another effect is already sounding, or the sound swells slowly: no onset to measure
            on = np.where(seg > max(pre + 6, pk - 30))[0]; lat = (max(0, i - 6) + on[0]) / FC - q['t']
            if lat * 1e3 > LIMITS['cue_ms']: late.append((lat, f'{q["n"]} at {q["t"]:.2f} s [{q["scene"]}] sounds {lat * 1e3:.0f} ms late'))
        nfx = sum(1 for q in cues if not q['n'].startswith('vox:'))
        row('cue sync', not late and not buried, f'{nfx} effect cues: {len(late)} start more than {LIMITS["cue_ms"]} ms after their cue (worst {max((l for l, _ in late), default=0) * 1e3:.0f} ms), {len(buried)} inaudible, {amb_n} not measurable (overlap or slow swell)',
            [d for _, d in sorted(late, reverse=True)[:10]] + buried[:10])
        J['cues'] = {'late': [d for _, d in late], 'buried': buried}
    else:
        for name in ('speech/bed', 'dead air', 'masking', 'cue sync'): row(name, False, f'no stems ({os.path.basename(stf)}): run "audio.py mix {ep}"')
    # 5. loudness and peaks of the file itself
    m = ebur128(f); x = load(f); clipped = int((np.abs(x) >= 0.999).sum()); tol = LIMITS['lufs_tol_video' if video else 'lufs_tol']
    row('loudness', abs(m['I'] - LIMITS['lufs']) <= tol and m['TP'] <= LIMITS['tp'] and clipped == 0, f'{m["I"]:.1f} LUFS (target {LIMITS["lufs"]:.0f} +-{tol}), true peak {m["TP"]:.1f} dBTP (limit {LIMITS["tp"]}), '
        f'range {m["LRA"]:.1f} LU, {clipped} clipped samples' + (f', duration {len(x) / SR:.2f} s vs timing {T["duration"]:.2f} s, loudness contour vs current mix r={J.get("same_as_mix", 0):.2f}' if video else ''))
    J['loudness'] = dict(m, clipped=clipped)
    # delivery of the narration (information, not a gate): pace, pitch movement, flat stretches
    src = f'{OPT["out"]}/{ep}.voice.wav'; info = []
    if os.path.exists(src):
        v = load(src, 16000, 1)
        for at, dur in sorted(T['splices'], reverse=True): i = int(at * 16000); v = np.concatenate([v[:i], np.zeros(int(dur * 16000), np.float32), v[i:]])
        tt, f0, lvl = pitch_track(v); allv = f0 > 0; rows = []
        for s, sc in zip(T['scenes'], E['scenes']):
            d = delivery_stats(tt, f0, lvl, s['words'][0]['s'], s['words'][-1]['e']); span = s['words'][-1]['e'] - s['words'][0]['s']
            rows.append({'id': s['id'], 'tags': [t[1:-1] for t in TAG.findall(sc['say'])], 'words': len(s['words']), 'wps': len(s['words']) / max(span, 0.2), **(d or {'f0': 0, 'st_sd': 0, 'st_range': 0, 'lvl': -90, 'lvl_range': 0})})
        med = float(np.median(f0[allv])); st_all = 12 * np.log2(f0[allv] / med); flat = [r for r in rows if r['words'] >= 5 and r['f0'] and r['st_sd'] < 2.0]
        info.append(f'pace {np.median([r["wps"] for r in rows]):.1f} words/s (scenes {min(r["wps"] for r in rows):.1f}-{max(r["wps"] for r in rows):.1f}); pitch median {med:.0f} Hz, sd {st_all.std():.1f} st, '
                    f'5-95 % range {np.percentile(st_all, 95) - np.percentile(st_all, 5):.1f} st; scene level spread {np.std([r["lvl"] for r in rows if r["f0"]]):.1f} dB; '
                    f'{len(flat)} flat scenes (pitch sd under 2 st){": " + ", ".join(r["id"] for r in flat) if flat else ""}')
        J['delivery'] = {'f0': med, 'st_sd': float(st_all.std()), 'st_range': float(np.percentile(st_all, 95) - np.percentile(st_all, 5)), 'scenes': rows}
    if S['events']: info.append('sounds the recogniser named: ' + ', '.join(f'{e["w"]} {e["s"]:.1f} s' for e in S['events'][:12]))
    print(f'== audio check {ep}: {os.path.relpath(f, ROOT) if f.startswith(ROOT) else f} ==')
    for name, ok, summary, details in R:
        print(f'{"PASS" if ok else "FAIL"}  {name:<11} {summary}')
        for d in details: print(f'        - {d}')
    for i in info: print(f'INFO  {i}')
    bad = [name for name, ok, _, _ in R if not ok]
    print(f'RESULT {ep}: {"PASS" if not bad else "FAIL (" + ", ".join(bad) + ")"}')
    J['pass'] = not bad; J['failed'] = bad
    if as_json: json.dump(J, open(as_json, 'w'), indent=1, default=float)
    return not bad

# ───────────────────────────── command line ─────────────────────────────
def main(argv):
    args = []; flags = {}; it = iter(argv)
    for a in it:
        if a.startswith('--'): flags[a[2:]] = next(it, None) if a[2:] in ('out', 'script', 'takes', 'take', 'json') else True
        else: args.append(a)
    if flags.get('out'): OPT['out'] = os.path.abspath(flags['out']); os.makedirs(OPT['out'], exist_ok=True)
    if flags.get('script'): OPT['script'] = os.path.abspath(flags['script'])
    cmd = args[0] if args else 'help'; ok = True
    if cmd == 'voice' and len(args) > 1: voice(args[1], takes=int(flags['takes']) if flags.get('takes') else None, pick=int(flags['take']) if flags.get('take') else None)
    elif cmd == 'mix' and len(args) > 1: mix(args[1])
    elif cmd == 'check' and len(args) > 1: ok = check(args[1], os.path.abspath(args[2]) if len(args) > 2 else None, flags.get('json'))
    elif cmd == 'sfx': sfx(args[1:] or None)
    elif cmd == 'amb': amb(args[1:] or None)
    elif cmd == 'music': music(args[1:] or None)
    elif cmd == 'quota': u, l = quota(); print(f'ElevenLabs quota: {u} of {l} characters used, {l - u} left')
    else: print(__doc__); return 0 if cmd in ('help', '-h', '--help') else 2
    if SPENT: print(f'  API cost of this run: {sum(c for _, c in SPENT)} characters in {len(SPENT)} calls (music generations are not itemised by the API)')
    return 0 if ok else 1

if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
