import json, base64, os, sys, urllib.request
VOICE = "nPczCjzI2devNBz1zQrb"  # Brian
OUT = sys.argv[1]
os.makedirs(OUT, exist_ok=True)
S = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "script.json")))
for i, sc in enumerate(S):
    mp3 = f"{OUT}/{sc['id']}.mp3"
    if os.path.exists(mp3):
        continue
    body = {"text": sc["text"], "model_id": "eleven_turbo_v2_5", "language_code": "es",
            "voice_settings": {"stability": 0.5, "similarity_boost": 0.8, "style": 0.15, "use_speaker_boost": True},
            "previous_text": S[i-1]["text"] if i else None,
            "next_text": S[i+1]["text"] if i+1 < len(S) else None}
    req = urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{VOICE}/with-timestamps?output_format=mp3_44100_128",
        data=json.dumps(body).encode(), headers={"xi-api-key": "x", "Content-Type": "application/json"})
    r = json.load(urllib.request.urlopen(req, timeout=180))
    open(mp3, "wb").write(base64.b64decode(r["audio_base64"]))
    json.dump(r["alignment"], open(f"{OUT}/{sc['id']}.json", "w"), ensure_ascii=False)
    print(sc["id"], "ok", flush=True)
