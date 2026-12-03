"""usage: python3 tts2.py <outdir> "<spoken text>"  -> outdir/voice.mp3, alignment.json, words.json"""
import json, base64, urllib.request, sys, os
out, text = sys.argv[1], sys.argv[2]
voice = os.environ.get("VOICE", "SOYHLrjzK2X1ezoPC6cr")  # Harry (desde el vídeo 71; antes Will bIHbv24MWmeRgasZH58o)
body = json.dumps({"text": text, "model_id": "eleven_v3", "language_code": "es", "voice_settings": {"stability": 0.3}}).encode()
req = urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{voice}/with-timestamps?output_format=mp3_44100_128",
                             data=body, headers={"Content-Type": "application/json", "xi-api-key": "dummy"})
r = json.load(urllib.request.urlopen(req, timeout=300))
os.makedirs(out, exist_ok=True)
open(f"{out}/voice.mp3", "wb").write(base64.b64decode(r["audio_base64"]))
a = r["alignment"]; json.dump(a, open(f"{out}/alignment.json", "w"), ensure_ascii=False)
words, cur, st, en = [], "", None, None
for ch, t0, t1 in zip(a["characters"], a["character_start_times_seconds"], a["character_end_times_seconds"]):
    if ch == " ":
        if cur: words.append((cur, st, en)); cur = ""
        continue
    if not cur: st = t0
    cur += ch; en = t1
if cur: words.append((cur, st, en))
words = [w for w in words if not (w[0].startswith("[") or w[0].endswith("]"))]   # drop v3 performance tags
json.dump(words, open(f"{out}/words.json", "w"), ensure_ascii=False)
print(" ".join(f"{i}:{w[0]}@{w[1]:.2f}" for i, w in enumerate(words)))
