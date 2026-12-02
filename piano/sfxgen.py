"""usage: python3 sfxgen.py <outdir> name:secs:"prompt" ...  -> outdir/name.mp3 (ElevenLabs sound effects)"""
import json, sys, os, urllib.request
out = sys.argv[1]; os.makedirs(out, exist_ok=True)
for a in sys.argv[2:]:
    name, secs, prompt = a.split(':', 2)
    body = json.dumps({"text": prompt, "duration_seconds": float(secs), "prompt_influence": 0.5}).encode()
    req = urllib.request.Request("https://api.elevenlabs.io/v1/sound-generation?output_format=mp3_44100_128", data=body, headers={"Content-Type": "application/json", "xi-api-key": "sk_dummy"})
    open(f"{out}/{name}.mp3", "wb").write(urllib.request.urlopen(req, timeout=300).read()); print("ok", name)
