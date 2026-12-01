"""Genera voz por escena con ElevenLabs y tiempos por palabra -> public/audio + src/timings.json"""
import json, base64, subprocess, pathlib, urllib.request, sys
ROOT = pathlib.Path(__file__).resolve().parent.parent
VOICE = "nPczCjzI2devNBz1zQrb"  # Brian (multilingüe)
guiones = json.loads((ROOT/"scripts/guiones.json").read_text())
out = {}
for vid, scenes in guiones.items():
    out[vid] = []
    for s in scenes:
        mp3 = ROOT/f"public/audio/{vid}_{s['id']}.mp3"
        meta = ROOT/f"scripts/cache/{vid}_{s['id']}.json"
        meta.parent.mkdir(exist_ok=True)
        if not meta.exists() or json.loads(meta.read_text())["text"] != s["text"]:
            body = json.dumps({"text": s["text"], "model_id": "eleven_multilingual_v2",
                "voice_settings": {"stability": 0.45, "similarity_boost": 0.8, "style": 0.35, "use_speaker_boost": True}}).encode()
            req = urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{VOICE}/with-timestamps?output_format=mp3_44100_128",
                data=body, headers={"xi-api-key": "x", "Content-Type": "application/json"})
            r = json.load(urllib.request.urlopen(req))
            mp3.write_bytes(base64.b64decode(r["audio_base64"]))
            meta.write_text(json.dumps({"text": s["text"], "al": r["alignment"]}))
        al = json.loads(meta.read_text())["al"]
        chars, st, en = al["characters"], al["character_start_times_seconds"], al["character_end_times_seconds"]
        words, cur, ws = [], "", None
        for c, a, b in zip(chars, st, en):
            if c.isspace():
                if cur: words.append({"w": cur, "s": ws, "e": last})
                cur, ws = "", None
            else:
                if ws is None: ws = a
                cur += c; last = b
        if cur: words.append({"w": cur, "s": ws, "e": last})
        dur = float(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",str(mp3)]))
        out[vid].append({"id": s["id"], "text": s["text"], "dur": dur, "words": words})
        print(vid, s["id"], round(dur,2), file=sys.stderr)
(ROOT/"src/timings.json").write_text(json.dumps(out, ensure_ascii=False, indent=1))
