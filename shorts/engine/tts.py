"""ElevenLabs text-to-speech with character timestamps.

The API key is injected by the environment's network proxy, so the header value
here is only a placeholder. Results are cached in build/<slug>/.
"""
import base64
import json
import os
import re
import urllib.request

API = "https://api.elevenlabs.io/v1/text-to-speech/{voice}/with-timestamps?output_format=mp3_44100_128"
VOICE_ID = os.environ.get("VOICE_ID", "JBFqnCBsd6RMkjVDRZzb")  # George - storyteller
MODEL_ID = "eleven_multilingual_v2"


def synthesize(text, out_dir, voice=VOICE_ID):
    os.makedirs(out_dir, exist_ok=True)
    mp3 = os.path.join(out_dir, "voice.mp3")
    align = os.path.join(out_dir, "alignment.json")
    if os.path.exists(mp3) and os.path.exists(align):
        with open(align) as f:
            cached = json.load(f)
        if cached.get("text") == text:
            return mp3, cached
    body = json.dumps({
        "text": text,
        "model_id": MODEL_ID,
        "language_code": "es",
        "voice_settings": {"stability": 0.42, "similarity_boost": 0.8, "style": 0.35,
                           "use_speaker_boost": True, "speed": 1.0},
    }).encode()
    req = urllib.request.Request(API.format(voice=voice), data=body, method="POST",
                                 headers={"xi-api-key": "proxy-injected", "Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=300) as r:
        data = json.load(r)
    with open(mp3, "wb") as f:
        f.write(base64.b64decode(data["audio_base64"]))
    a = data["alignment"]
    out = {"text": text, "chars": a["characters"],
           "start": a["character_start_times_seconds"], "end": a["character_end_times_seconds"]}
    with open(align, "w") as f:
        json.dump(out, f, ensure_ascii=False)
    return mp3, out


def words_from_alignment(al):
    """Group character timings into words: [(word, start, end, char_offset)]."""
    chars, st, en = al["chars"], al["start"], al["end"]
    words, cur, s0, off = [], "", None, 0
    for i, c in enumerate(chars):
        if c.isspace():
            if cur:
                words.append((cur, s0, en[i - 1], off))
            cur, s0 = "", None
            continue
        if not cur:
            s0, off = st[i], i
        cur += c
    if cur:
        words.append((cur, s0, en[len(chars) - 1], off))
    return words


def clean_caption(word):
    return re.sub(r"[\"“”«»]", "", word)
