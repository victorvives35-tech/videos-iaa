import json, base64, urllib.request, sys
TEXT = ("¿Sabías que si eres pelirrojo y te cae encima un piano de cola de 480 kilos "
        "desde un quinto piso a 62 km/h en plena Gran Vía de Madrid, "
        "lo más probable es que te mueras? Sígueme para más datos.")
voice = sys.argv[1] if len(sys.argv) > 1 else "bIHbv24MWmeRgasZH58o"  # Will
MODEL = sys.argv[2] if len(sys.argv) > 2 else "eleven_v3"
SETTINGS = {"stability": 0.5} if MODEL == "eleven_v3" else {"stability": 0.45, "similarity_boost": 0.8, "style": 0.35, "speed": 1.08}
body = json.dumps({"text": TEXT.replace("62 km/h", "sesenta y dos kilómetros por hora").replace("480", "cuatrocientos ochenta"),
                   "model_id": MODEL, "language_code": "es",
                   "voice_settings": SETTINGS}).encode()
req = urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{voice}/with-timestamps?output_format=mp3_44100_128",
                             data=body, headers={"Content-Type": "application/json", "xi-api-key": "dummy"})
r = json.load(urllib.request.urlopen(req))
open("voice.mp3", "wb").write(base64.b64decode(r["audio_base64"]))
json.dump(r["alignment"], open("alignment.json", "w"), ensure_ascii=False)
a = r["alignment"]; print("".join(a["characters"])); print(a["character_end_times_seconds"][-1])
