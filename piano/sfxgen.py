"""usage: python3 sfxgen.py <outdir> name:secs:"prompt" ...  -> outdir/name.mp3 (ElevenLabs sound effects)
Uses curl (python urllib started getting 401 through the proxy). Fails loudly on empty/invalid output."""
import json, sys, os, subprocess
out = sys.argv[1]; os.makedirs(out, exist_ok=True)
for a in sys.argv[2:]:
    name, secs, prompt = a.split(':', 2)
    body = json.dumps({"text": prompt, "duration_seconds": float(secs), "prompt_influence": 0.5})
    f = f"{out}/{name}.mp3"
    code = subprocess.run(["curl", "-s", "-X", "POST", "https://api.elevenlabs.io/v1/sound-generation?output_format=mp3_44100_128",
                           "-H", "xi-api-key: sk_dummy", "-H", "Content-Type: application/json", "--data-binary", body, "-o", f, "-w", "%{http_code}"],
                          capture_output=True, text=True).stdout
    if code != "200" or os.path.getsize(f) < 2000: os.remove(f); sys.exit(f"sfx {name} failed: HTTP {code}")
    print("ok", name)
