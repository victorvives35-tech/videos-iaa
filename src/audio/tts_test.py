"""Generate the narration take for the 20s style test (ElevenLabs, with character timestamps)."""
import json, base64, subprocess, os, sys
OUT = "build/test"
VOICE = "iP95p4xoKVk53GoZ742B"  # "Chris" – casual American narrator
TEXT = ("Imagine you wake up tomorrow morning... and something feels off. "
        "Your alarm didn't go off. Your bed woke you up, gently, at the scientifically perfect moment. "
        "Your coffee's already made. Your emails are already answered. "
        "And your fridge... has put you on a diet.")
os.makedirs(OUT, exist_ok=True)
jf = f"{OUT}/narr.json"
if not os.path.exists(jf):
    body = json.dumps({"text": TEXT, "model_id": "eleven_v4",
                       "voice_settings": {"stability": 0.5, "similarity_boost": 0.75}}).encode()
    r = subprocess.run(["curl", "-sS", "-m", "180", "-X", "POST",
                        f"https://api.elevenlabs.io/v1/text-to-speech/{VOICE}/with-timestamps?output_format=mp3_44100_192",
                        "-H", "xi-api-key: dummy", "-H", "Content-Type: application/json",
                        "--data-binary", "@-", "-o", jf, "-w", "%{http_code}"], input=body, capture_output=True)
    print("http", r.stdout.decode(), r.stderr.decode()[:300])
d = json.load(open(jf))
if "audio_base64" not in d:
    print("ERROR", json.dumps(d)[:600]); os.remove(jf); sys.exit(1)
open(f"{OUT}/narr.mp3", "wb").write(base64.b64decode(d["audio_base64"]))
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", f"{OUT}/narr.mp3", "-ar", "48000", "-ac", "1", f"{OUT}/narr.wav"], check=True)
al = d["alignment"]
chars, st, en = al["characters"], al["character_start_times_seconds"], al["character_end_times_seconds"]
assert "".join(chars) == TEXT, "alignment text mismatch"
# word timings
words = []; i = 0
while i < len(chars):
    if chars[i].isspace(): i += 1; continue
    j = i
    while j < len(chars) and not chars[j].isspace(): j += 1
    words.append({"w": "".join(chars[i:j]), "s": round(st[i], 3), "e": round(en[j-1], 3)})
    i = j
json.dump({"text": TEXT, "duration": en[-1], "words": words}, open(f"{OUT}/narr_words.json", "w"), indent=1)
print("duration", en[-1], "words", len(words))
print(" ".join(f"{w['w']}@{w['s']:.2f}" for w in words))
