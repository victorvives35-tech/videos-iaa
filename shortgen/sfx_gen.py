"""Genera (y cachea) efectos de sonido con ElevenLabs."""
import json, sys, urllib.request
from pathlib import Path

SFX = {
    "buzz": ("phone vibrating on a wooden school desk, two short buzzes, close up", 2.0),
    "sting": ("sudden horror movie sting, deep impact hit with dissonant strings, scary", 3.0),
    "room": ("quiet school classroom room tone, faint fluorescent light hum, distant hallway murmur, no music", 10.0),
    "dark": ("eerie dark ambient drone, low rumble, tense horror atmosphere, no music melody", 10.0),
    "flicker": ("fluorescent lights flickering, electrical buzzing and clicking", 2.0),
    "lightsoff": ("power cut, lights shutting off with a heavy electrical clunk", 1.5),
    "heartbeat": ("slow heavy heartbeat, tense, close", 5.0),
    "whoosh": ("quick soft whoosh of a head turning, subtle cloth movement", 0.6),
    "breath": ("slow raspy creepy breathing very close behind your ear, horror, no music", 4.0),
    "creak": ("ceiling tile sliding open slowly with creaking and scraping, horror", 2.5),
    "riser": ("horror tension riser building up, dissonant strings and low drone, ending abruptly", 3.0),
    "hit": ("sudden loud horror jump scare impact with screeching violins", 2.0),
}
out = Path(__file__).resolve().parent.parent / "cache" / "sfx"
out.mkdir(parents=True, exist_ok=True)
for name, (text, dur) in SFX.items():
    p = out / f"{name}.mp3"
    if p.exists():
        continue
    req = urllib.request.Request("https://api.elevenlabs.io/v1/sound-generation", method="POST",
        data=json.dumps({"text": text, "duration_seconds": dur, "prompt_influence": 0.5}).encode(),
        headers={"xi-api-key": "proxy", "Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=180) as r:
            p.write_bytes(r.read())
        print("ok", name)
    except urllib.error.HTTPError as e:
        print("ERR", name, e.code, e.read()[:300]); sys.exit(1)
