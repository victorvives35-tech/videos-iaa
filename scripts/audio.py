#!/usr/bin/env python3
"""Genera voces, efectos y música con ElevenLabs y construye la línea de tiempo + mezcla.

Uso: python3 scripts/audio.py episodios/ep01
Todo se cachea en <episodio>/audio/, así que repetirlo no vuelve a gastar créditos.
La clave la inyecta el entorno; fuera de él exporta ELEVENLABS_API_KEY.
"""
import base64, json, os, subprocess, sys, wave, hashlib
import numpy as np

EP = sys.argv[1] if len(sys.argv) > 1 else "episodios/ep01"
AUD = os.path.join(EP, "audio")
os.makedirs(AUD, exist_ok=True)
KEY = os.environ.get("ELEVENLABS_API_KEY", "dummy")
API = "https://api.elevenlabs.io"
FPS = 30
SR = 48000
G = json.load(open(os.path.join(EP, "guion.json")))


def sh(*a):
    subprocess.run(a, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)


def post(path, body, out):
    r = subprocess.run(["curl", "-s", "-m", "300", "-X", "POST", API + path, "-H", "xi-api-key: " + KEY,
                        "-H", "Content-Type: application/json", "-d", json.dumps(body), "-o", out,
                        "-w", "%{http_code}"], capture_output=True, text=True)
    if r.stdout.strip() != "200":
        err = open(out, "rb").read()[:400]
        os.remove(out)
        raise SystemExit(f"ERROR {r.stdout} en {path}: {err}")


def h(*parts):
    return hashlib.sha1("|".join(parts).encode()).hexdigest()[:8]


def to_wav(src, dst, af=None):
    cmd = ["ffmpeg", "-y", "-i", src, "-ac", "1", "-ar", str(SR)]
    if af:
        cmd += ["-af", af]
    sh(*cmd, dst)


def read_wav(p):
    w = wave.open(p)
    x = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768
    return x


def tts(voz, texto, tag):
    v = G["voces"][voz]
    base = os.path.join(AUD, f"{tag}_{voz}_{h(v['voice_id'], texto)}")
    if not os.path.exists(base + ".json"):
        print("  TTS", tag, voz)
        post(f"/v1/text-to-speech/{v['voice_id']}/with-timestamps?output_format=mp3_44100_192",
             {"text": texto, "model_id": "eleven_v3", "voice_settings": {"stability": 0.4}}, base + ".json")
    d = json.load(open(base + ".json"))
    open(base + ".mp3", "wb").write(base64.b64decode(d["audio_base64"]))
    af = []
    p = v.get("pitch", 1.0)
    if abs(p - 1) > 0.001:
        af.append(f"rubberband=pitch={p}:formant=shifted")   # voz más "de muñeco" sin cambiar la duración
    if v.get("fx") == "fuera":   # el humano suena lejos, desde fuera del cuerpo
        af.append("highpass=f=180,lowpass=f=3200,aecho=0.8:0.7:70|140:0.35|0.2,volume=1.25")
    to_wav(base + ".mp3", base + ".wav", ",".join(af) or None)
    a = d["alignment"]
    return base + ".wav", a


def palabras(a):
    """Agrupa los caracteres alineados en palabras, saltando las etiquetas [..]."""
    out, cur, t0, t1, tag = [], "", None, None, False
    for c, s, e in zip(a["characters"], a["character_start_times_seconds"], a["character_end_times_seconds"]):
        if c == "[":
            tag = True
        if tag:
            if c == "]":
                tag = False
            continue
        if c.isspace():
            if cur:
                out.append({"w": cur, "t0": t0, "t1": t1})
            cur, t0 = "", None
            continue
        if t0 is None:
            t0 = s
        cur += c
        t1 = e
    if cur:
        out.append({"w": cur, "t0": t0, "t1": t1})
    # los signos sueltos se pegan a la palabra anterior
    res = []
    for w in out:
        if res and not any(ch.isalnum() for ch in w["w"]):
            res[-1]["w"] += w["w"]
            res[-1]["t1"] = w["t1"]
        else:
            res.append(w)
    return res


def recorte(x, thr=0.02):
    """Devuelve (inicio, fin) en segundos de la parte con voz.
    Corta también las colas: si hay más de 1.2 s de silencio, lo que venga detrás es ruido."""
    hop = SR // 100
    rms = np.array([np.sqrt(np.mean(x[i:i + hop] ** 2)) for i in range(0, len(x), hop)])
    loud = np.where(rms > thr)[0]
    if len(loud) == 0:
        return 0.0, len(x) / SR
    fin = loud[-1]
    for a, b in zip(loud[:-1], loud[1:]):
        if b - a > 120:
            fin = a
            break
    return max(0, loud[0] / 100 - 0.03), min(len(x) / SR, fin / 100 + 0.15)


def envolvente(x):
    n = int(np.ceil(len(x) / SR * FPS))
    hop = SR // FPS
    env = np.array([np.sqrt(np.mean(x[i * hop:(i + 1) * hop + hop // 2] ** 2) + 1e-9) for i in range(n)])
    env = env / (np.percentile(env, 95) + 1e-6)
    return np.clip(env, 0, 1.2)


# ---------- efectos y música ----------
sfx = {}
for name, s in G["sfx"].items():
    base = os.path.join(AUD, f"sfx_{name}_{h(s['text'], str(s['dur']))}")
    if not os.path.exists(base + ".mp3"):
        print("  SFX", name)
        post("/v1/sound-generation", {"text": s["text"], "duration_seconds": s["dur"], "prompt_influence": 0.5}, base + ".mp3")
    sh("ffmpeg", "-y", "-i", base + ".mp3", "-ac", "2", "-ar", str(SR), base + ".wav")
    sfx[name] = base + ".wav"

m = G["musica"]
mus = os.path.join(AUD, f"musica_{h(m['prompt'], str(m['ms']))}")
if not os.path.exists(mus + ".mp3"):
    print("  MÚSICA")
    post("/v1/music?output_format=mp3_44100_192", {"prompt": m["prompt"], "music_length_ms": m["ms"]}, mus + ".mp3")

# ---------- línea de tiempo ----------
t = 0.0
clips, lineas, eventos = [], [], []   # clips: (wav, inicio, volumen, offset_dentro_del_wav)
env_por_voz = {}


def marca_env(voz, x, t_ini):
    e = envolvente(x)
    arr = env_por_voz.setdefault(voz, {})
    f0 = int(round(t_ini * FPS))
    for i, val in enumerate(e):
        arr[f0 + i] = max(arr.get(f0 + i, 0), float(val))


for p in G["pistas"]:
    if p["tipo"] == "pausa":
        if p.get("evento"):
            eventos.append({"t": round(t, 3), "tipo": p["evento"], "dur": p["dur"]})
        if p.get("sfx"):
            clips.append((sfx[p["sfx"]], t, 0.8, 0))
        if p.get("sfx2"):
            clips.append((sfx[p["sfx2"]], t + p.get("sfx2En", 0), 0.8, 0))
        t += p["dur"]
        continue
    t += p.get("antes", 0)
    quienes = p["quien"] if isinstance(p["quien"], list) else [p["quien"]]
    dur_max, ws = 0, None
    for q in quienes:
        wav, a = tts(q, p["texto"], p["id"])
        x = read_wav(wav)
        a0, a1 = recorte(x)
        sh("ffmpeg", "-y", "-i", wav, "-ss", f"{a0:.3f}", "-to", f"{a1:.3f}", wav.replace(".wav", "_r.wav"))
        x = x[int(a0 * SR):int(a1 * SR)]
        clips.append((wav.replace(".wav", "_r.wav"), t, 1.0 if q != "humano" else 0.95, 0))
        marca_env(q, x, t)
        dur_max = max(dur_max, a1 - a0)
        if ws is None:
            ws = [{"w": w["w"], "t0": round(max(0, w["t0"] - a0) + t, 3), "t1": round(min(a1 - a0, w["t1"] - a0) + t, 3)}
                  for w in palabras(a)]
    if p.get("evento"):
        eventos.append({"t": round(t, 3), "tipo": p["evento"], "dur": round(float(dur_max), 3)})
    if p.get("sfx"):
        clips.append((sfx[p["sfx"]], max(0, t - 0.15), 0.45, 0))
    if p.get("sfxFin"):
        clips.append((sfx[p["sfxFin"]], t + dur_max - 0.45, 0.7, 0))
    lineas.append({"id": p["id"], "quien": quienes, "t0": round(t, 3), "t1": round(t + dur_max, 3), "palabras": ws})
    t += dur_max

total = round(t + 0.2, 3)
nf = int(np.ceil(total * FPS))
env = {v: [round(arr.get(i, 0), 3) for i in range(nf)] for v, arr in env_por_voz.items()}
tl = {"fps": FPS, "dur": total, "frames": nf, "titulo": G["titulo"], "serie": G["serie"], "episodio": G["episodio"],
      "colores": {k: v["color"] for k, v in G["voces"].items()}, "lineas": lineas, "eventos": eventos, "env": env}
json.dump(tl, open(os.path.join(EP, "timeline.json"), "w"), ensure_ascii=False)
print(f"Duración total: {total:.2f}s ({nf} frames)")
for l in lineas:
    print(f"  {l['t0']:6.2f}-{l['t1']:6.2f} {'+'.join(l['quien']):9s} {' '.join(w['w'] for w in l['palabras'])}")
for e in eventos:
    print("  evento", e)

# ---------- mezcla ----------
ins, filt, labels = [], [], []
for i, (wav, t0, vol, _) in enumerate(clips):
    ins += ["-i", wav]
    filt.append(f"[{i}:a]aformat=channel_layouts=stereo,volume={vol},adelay={int(t0 * 1000)}:all=1[c{i}]")
    labels.append(f"[c{i}]")
n = len(clips)
ins += ["-i", mus + ".mp3"]
filt.append("".join(labels) + f"amix=inputs={n}:normalize=0:dropout_transition=0,asplit=2[voz][vozsc]")
filt.append(f"[{n}:a]aformat=channel_layouts=stereo,volume=0.42,afade=t=in:d=0.4,afade=t=out:st={total - 1.2:.2f}:d=1.2[m0]")
filt.append("[m0][vozsc]sidechaincompress=threshold=0.03:ratio=6:attack=15:release=350[m1]")   # la música se agacha bajo las voces
filt.append("[voz][m1]amix=inputs=2:normalize=0,loudnorm=I=-14:TP=-1.2:LRA=9,alimiter=limit=0.9[out]")
subprocess.run(["ffmpeg", "-y", *ins, "-filter_complex", ";".join(filt), "-map", "[out]", "-t", str(total),
                "-ar", str(SR), os.path.join(EP, "mezcla.wav")], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE)
print("OK ->", os.path.join(EP, "mezcla.wav"))
