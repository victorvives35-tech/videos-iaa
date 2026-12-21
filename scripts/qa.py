#!/usr/bin/env python3
"""Pre-delivery check for a story video (the checklist in CLAUDE.md, the parts a script can measure).

    python3 scripts/qa.py build/mike output/mike.mp4   -> report, build/mike/qa.json, qa_sheet.jpg (+ qa_faces.jpg)
    python3 scripts/qa.py --umbrales                   -> print every threshold (they all live in TH below)

Checks:
- spec: 1080x1920, h264 yuv420p, CFR 30/1, frame count vs duration, BT.709 colour tags, moov first (faststart),
  AAC 2 ch 48 kHz >= 256 kb/s, the render's quality (build/X/render.json);
- sound: -14 LUFS +-1, true peak <= -1 dBTP (ebur128 on the audio only), silences, dual mono (L == R),
  the narration well above music and effects (needs the STEMS=1 buses from audio_story.py);
- script and pacing: the voice starts at once, no dead pauses, a 1-3 s tail, no shot too long or too short;
- picture: black, frozen, 1-2 frame glitches (black, empty, duplicated or "popping" frames);
- framing, when build/X/probe.json exists (node scripts/render.mjs build/X --probe): faces under the caption
  (or in its band), under cards, cut by the frame edge, characters that do not move while the voice runs;
- contact sheets: qa_sheet.jpg (one frame per shot + first and last seconds, labelled, flagged shots in red)
  and qa_faces.jpg (the faces at native resolution, from the probe).
Problems (✗) make the exit code 1; warnings (⚠) are to look at; notes (·) are information.
"""
import json
import math
import os
import re
import shutil
import subprocess
import sys
import threading

import numpy as np

# ---------------------------------------------------------------- thresholds (the only place to change them)
TH = {
    # script and pacing
    "voz_inicio_max_s": 0.3,          # first word within this
    "cola_s": (1.0, 3.2),             # picture after the last word
    "plano_max_s": 4.2,               # longer shot = problem
    "plano_min_s": 0.6,               # shorter shot = note
    "pausa_max_s": 0.9,               # gap between words
    "hueco_max_s": 0.35,              # motor 3: a silence in the voice the script does not ask for ({pause:+x}) = warning
    # motor 3 shot table (build/X/shots.json from render.mjs --events)
    "pp_max": 1 / 3, "acercamientos_max": 1 / 4,   # share of the camera parts (close-ups and details / push-ins)
    # spec
    "ancho": 1080, "alto": 1920, "fps": "30/1", "pix_fmt": "yuv420p", "codec_v": "h264", "color": "bt709",
    "color_range": "tv", "duracion_tol_s": 0.25, "fotogramas_tol": 1,
    "audio_codec": "aac", "audio_hz": 48000, "audio_canales": 2, "audio_kbps_min": 240,  # -b:a 256k measures 246-255 kb/s
    "render_q_min": 1.0,              # render.json q below this = draft render (warning)
    # sound
    "lufs": -14.0, "lufs_tol": 1.0, "true_peak_max_dbtp": -1.0,
    "mono_residuo_db": -40.0,         # L-R residual below this (relative to L+R) = dual mono (warning)
    "silencio": "n=-45dB:d=0.6",
    "voz_sobre_fondo_db": 7.0, "voz_sobre_musica_db": 12.0,   # per-shot averages while talking (problem below)
    "objetivo_musica_db": 15.0, "objetivo_sfx_db": 8.0,       # the mixer's targets (CLAUDE.md), reported per shot
    # picture (full-video detectors)
    "negro": "d=0.08:pix_th=0.10", "congelado": "n=0.002:d=0.5",
    # 1-2 frame glitches, on a 135x240 grey copy (Y 16-235)
    "negro_yavg": 22.0, "negro_std": 8.0,          # black frame
    "vacio_yavg": 30.0, "vacio_std": 6.0,          # near-empty dark frame
    "duplicado_dif": 0.02,                         # mean abs diff to the previous frame: an exact repeat
    "duplicado_mov_min": 0.5,                      # ... only a glitch when the frames around it move
    "salto_dif_min": 1.0, "salto_ratio": 3.0,      # a frame unlike both neighbours that are alike (a "pop")
    # framing (probe; x, y in frame fractions, r = head radius / 1920)
    "banda_subtitulo": (0.62, 0.78),
    "cara_r_aviso": 0.02, "cara_r_problema": 0.05,          # head radius for a warning / a problem
    "cara_tapada_aviso": 0.08, "cara_tapada_problema": 0.15,  # share of the head disc covered
    "borde_r_aviso": 0.05, "borde_r_problema": 0.078,
    "borde_fuera_aviso": 0.25, "borde_fuera_problema": 0.40,  # share of the head outside the sides or the bottom
    "quieto_r_min": 0.03, "quieto_dpose": 0.01, "quieto_s": 2.0,  # still character while the voice runs
    # contact sheets
    "hoja_ancho": 192, "hoja_columnas": 8, "caras_lado": 384, "caras_columnas": 4, "caras_max": 48,
}

if "--umbrales" in sys.argv:
    for k, v in TH.items():
        print(f"{k:24s} {v}")
    sys.exit(0)
if len(sys.argv) < 3:
    print(__doc__)
    sys.exit(2)

build, video = sys.argv[1], sys.argv[2]
tl = json.load(open(f"{build}/timeline.json"))
if str(tl.get("settings", {}).get("format", "")) == "16:9":  # "@format: 16:9" = horizontal long video
    TH["ancho"], TH["alto"] = 1920, 1080
words, DUR = tl["words"], tl["duration"]
FPS = 30
cams = [c for c in tl["cues"] if c["name"] == "cam"]
MOTOR = int(float(tl.get("settings", {}).get("motor", 1) or 1))
_strip = (lambda a: a[:-1] if len(a) > 1 and a[-1] in "!~^|" else a) if MOTOR >= 2 else (lambda a: a.rstrip("!"))
shots = [(_strip(str(c["arg"])), 0.0 if i == 0 else c["t"], cams[i + 1]["t"] if i + 1 < len(cams) else DUR) for i, c in enumerate(cams)]
TRANS = [(str(c["arg"])[-1] if str(c["arg"])[-1:] in "!~^|" else "") for c in cams[1:]]  # the cut into each shot after the first
if not shots:
    shots = [("todo", 0.0, DUR)]
problems, warns, notes = [], [], []
flags = []  # {sev, code, shot, t0, t1, msg}: what the report prints and the sheet outlines
metrics = {}


def shot_at(t):
    for name, a, b in shots:
        if a <= t < b:
            return name
    return shots[-1][0]


def flag(sev, code, msg, t0=None, t1=None, shot=None):
    if shot is None and t0 is not None:
        shot = shot_at(t0)
    flags.append({"sev": sev, "code": code, "shot": shot, "t0": t0, "t1": t1, "msg": msg})
    (problems if sev == "problema" else warns).append(msg)


def run(cmd, **kw):
    return subprocess.run(cmd, capture_output=True, text=True, **kw)


def talking(a, b, pad=0.1):
    """share of [a, b] covered by words"""
    if b <= a:
        return 0.0
    cov = sum(max(0.0, min(b, w["end"] + pad) - max(a, w["start"] - pad)) for w in words)
    return min(1.0, cov / (b - a))


# ---------------------------------------------------------------- 1. script and pacing
if words[0]["start"] > TH["voz_inicio_max_s"]:
    flag("problema", "VOZ", f"la voz empieza tarde ({words[0]['start']:.2f} s)", 0.0)
tail = DUR - words[-1]["end"]
lo, hi = TH["cola_s"]
if not lo <= tail <= hi:
    flag("problema", "FINAL", f"final: {tail:.2f} s tras la última palabra (lo bueno es {lo:g}-{hi:g} s)", words[-1]["end"])
_cuts = {}  # shot.js internal cuts (probe.json): a cue shot with cuts is several compositions
try:
    for s in json.load(open(f"{build}/probe.json")).get("shots", []):
        _cuts[s["name"]] = s.get("cuts") or []
except Exception:  # noqa: BLE001
    pass
for name, a, b in shots:
    bnd = [a, *[c for c in _cuts.get(name, []) if a < c < b], b]
    seg = max(bnd[k + 1] - bnd[k] for k in range(len(bnd) - 1))
    if seg > TH["plano_max_s"]:
        flag("problema", "LARGO", f"plano '{name}' dura {seg:.1f} s: demasiado tiempo con la misma composición", a, b, name)
    if b - a < TH["plano_min_s"]:
        notes.append(f"plano '{name}' dura solo {b - a:.2f} s")
lens = [b - a for _, a, b in shots]
notes.append(f"{len(shots)} planos, media {np.mean(lens):.2f} s, máx {max(lens):.2f} s; duración {DUR:.1f} s")
metrics["planos"] = {"n": len(shots), "media_s": round(float(np.mean(lens)), 3), "max_s": round(float(max(lens)), 3)}
# editing (warnings only, from the timeline): rhythm, the hook shot, transitions
if len(lens) >= 6:
    cv = float(np.std(lens) / max(1e-6, np.mean(lens)))
    metrics["planos"]["cv"] = round(cv, 3)
    if cv < 0.25:
        flag("aviso", "RITMO", f"todos los planos duran casi lo mismo (variación {cv:.2f}): alterna planos cortos y largos según la frase")
if shots and shots[0][2] - shots[0][1] > 3.2 and len(shots) > 1:
    flag("aviso", "GANCHO", f"el primer plano dura {shots[0][2] - shots[0][1]:.1f} s: en el gancho, un cambio de plano o de movimiento antes de ~2,5 s", 0.0, shots[0][2], shots[0][0])
if TRANS:
    wr = TRANS.count("!") / len(TRANS)
    metrics["transiciones"] = {k or "corte": TRANS.count(k) for k in sorted(set(TRANS))}
    if wr > 0.3 and len(TRANS) >= 6:
        flag("aviso", "BARRIDOS", f"{TRANS.count('!')} de {len(TRANS)} cortes son barridos ({wr * 100:.0f} %): reservarlos para los saltos de lugar o de tiempo" + ("; hay ~ ^ | en el motor 2" if MOTOR >= 2 else ""))
    k = 0
    for i, tr in enumerate(TRANS + [None]):
        if i < len(TRANS) and tr and i and tr == TRANS[i - 1]:
            k += 1
            continue
        if k >= 3:
            a = shots[i - k][1]
            flag("aviso", "TRANS", f"{k + 1} transiciones «{TRANS[i - 1]}» seguidas: varía (corte seco, en movimiento...)", a, shots[i][1] if i < len(shots) else DUR)
        k = 0
buses = np.load(f"{build}/buses.npz") if os.path.exists(f"{build}/buses.npz") else None
BSR = int(buses["sr"]) if buses is not None and "sr" in buses.files else 44100  # the mixer's internal rate
gaps = [(w["start"] - p["end"], p["text"], p["end"]) for p, w in zip(words, words[1:]) if w["start"] - p["end"] > TH["pausa_max_s"]]
vbus = buses["voice"] if buses is not None else None
for g, txt, t0 in gaps:
    if vbus is not None:  # a laugh, a gasp or a sigh ([laughs], [sighs]...) fills the gap: that is acting, not dead air
        blk = BSR // 20
        seg = vbus[int(t0 * BSR):int((t0 + g) * BSR)]
        lv = np.sqrt(np.mean(seg[: len(seg) // blk * blk].reshape(-1, blk) ** 2, axis=1)) if len(seg) >= blk else np.zeros(1)
        ref = np.percentile(np.abs(vbus[vbus != 0]), 99)
        if np.mean(lv > ref * 0.03) > 0.5:
            notes.append(f"hueco de {g:.1f} s tras «{txt}» ocupado por la voz (risa o respiración)")
            continue
    flag("problema", "PAUSA", f"pausa de {g:.1f} s en la voz después de «{txt}» ({t0:.2f} s)", t0, t0 + g)
if MOTOR >= 3:
    # motor 3: every silence of the voice longer than 0.35 s between two words that the script did not ask for with a
    # {pause:+x} (tts.mjs trims them to 0.05-0.28 s): its longest quiet run (10 ms blocks 34 dB under the loud speech,
    # like tts.mjs), so word tails and breaths are not counted as silence
    vq, vsr = None, BSR
    if vbus is not None:
        vq = vbus
    else:
        vf = next((f for f in (f"{build}/voice.wav", f"{build}/voice.mp3") if os.path.exists(f)), None)
        if vf:
            _pcm = subprocess.run(["ffmpeg", "-v", "error", "-i", vf, "-f", "f32le", "-ac", "1", "-ar", "44100", "-"], capture_output=True).stdout
            vq, vsr = np.concatenate([np.zeros(int(float(tl.get("lead", 0.15)) * 44100)), np.frombuffer(_pcm, np.float32).astype(np.float64)]), 44100
    # the pauses the script asks for (tts.mjs timeline.asked, as heard: a bare {pause} is 1 s); older timelines: the cues
    # ({pause} with no argument counts too, {pause:-x} only removes silence)
    def _asked_dur(c):
        try:
            return float(c.get("arg")) if str(c.get("arg") or "").strip() not in ("", "None") else 1.0
        except ValueError:
            return 1.0
    if isinstance(tl.get("asked"), list):
        asked = [(float(a_["t0"]), float(a_["t1"])) for a_ in tl["asked"]]
    else:
        asked = [(c["t"] - 0.05, c["t"]) for c in tl["cues"] if c["name"] == "pause" and _asked_dur(c) > 0]
    if vq is not None and len(vq):
        blk = vsr // 100
        nbq = len(vq) // blk
        rq = np.sqrt(np.mean(vq[: nbq * blk].reshape(nbq, blk) ** 2, axis=1))
        quiet_ = rq < np.sort(rq)[int(nbq * 0.95)] * 0.02
        huecos = 0
        for p_, w_ in zip(words, words[1:]):
            if w_["start"] - p_["end"] <= TH["hueco_max_s"] or any(a1_ >= p_["end"] - 0.05 and a0_ <= w_["start"] + 0.05 for a0_, a1_ in asked):
                continue
            i0, i1 = int(p_["end"] * 100), min(nbq, int(w_["start"] * 100))
            best = cur = 0
            for q_ in quiet_[i0:i1]:
                cur = cur + 1 if q_ else 0
                best = max(best, cur)
            if best / 100 > TH["hueco_max_s"]:
                huecos += 1
                flag("aviso", "HUECO", f"silencio de {best / 100:.2f} s en la voz tras «{p_['text']}» ({p_['end']:.2f} s) que el guion no pide: "
                     "{pause:+x} si es a propósito, si no vuelve a pasar tts.mjs", p_["end"], w_["start"])
        metrics["huecos_voz"] = huecos

# ---------------------------------------------------------------- 2. spec (ffprobe, no decoding)
pr = json.loads(run(["ffprobe", "-v", "error", "-show_streams", "-show_format", "-of", "json", video]).stdout or "{}")
vs = next((s for s in pr.get("streams", []) if s.get("codec_type") == "video"), None)
aus = next((s for s in pr.get("streams", []) if s.get("codec_type") == "audio"), None)
vd = float(pr.get("format", {}).get("duration", 0) or 0)
if vs is None:
    print("QA", video, "\n  ✗ el archivo no tiene vídeo")
    sys.exit(1)
spec = {k: vs.get(k) for k in ("codec_name", "width", "height", "pix_fmt", "r_frame_rate", "avg_frame_rate", "nb_frames",
                                "color_space", "color_primaries", "color_transfer", "color_range")}
metrics["spec_video"] = spec
if (vs.get("width"), vs.get("height")) != (TH["ancho"], TH["alto"]):
    flag("problema", "SPEC", f"resolución {vs.get('width')}x{vs.get('height')} (debe ser {TH['ancho']}x{TH['alto']})")
if vs.get("codec_name") != TH["codec_v"] or vs.get("pix_fmt") != TH["pix_fmt"]:
    flag("problema", "SPEC", f"vídeo {vs.get('codec_name')} {vs.get('pix_fmt')} (debe ser {TH['codec_v']} {TH['pix_fmt']})")
if vs.get("r_frame_rate") != TH["fps"] or vs.get("avg_frame_rate") != TH["fps"]:
    flag("problema", "SPEC", f"fotogramas por segundo {vs.get('r_frame_rate')} / media {vs.get('avg_frame_rate')} (debe ser {TH['fps']} constante)")
pk = run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "packet=duration", "-of", "csv=p=0", video]).stdout.split()
durs = [int(x) for x in pk if x.strip().lstrip("-").isdigit()]
if durs and len(set(durs[:-1] or durs)) > 1:
    flag("problema", "SPEC", f"fotogramas de duración variable ({len(set(durs))} duraciones distintas): no es CFR")
nbf = int(vs.get("nb_frames") or len(durs) or 0)
vdur = float(vs.get("duration") or vd)
metrics["fotogramas"] = nbf
if abs(nbf - round(vdur * FPS)) > TH["fotogramas_tol"]:
    flag("problema", "SPEC", f"{nbf} fotogramas para {vdur:.3f} s (esperados {round(vdur * FPS)})")
if abs(nbf - round(DUR * FPS)) > TH["fotogramas_tol"] and abs(vd - DUR) <= TH["duracion_tol_s"]:
    warns.append(f"{nbf} fotogramas; la línea de tiempo pide {round(DUR * FPS)}")
if abs(vd - DUR) > TH["duracion_tol_s"]:
    flag("problema", "SPEC", f"el vídeo dura {vd:.2f} s y la línea de tiempo {DUR:.2f} s")
tags = [vs.get("color_space"), vs.get("color_primaries"), vs.get("color_transfer")]
if any(t != TH["color"] for t in tags) or vs.get("color_range") != TH["color_range"]:
    warns.append(f"etiquetas de color {'/'.join(str(t) for t in tags)} rango {vs.get('color_range')} (debe ser {TH['color']} {TH['color_range']}: vuelve a renderizar con el render.mjs actual)")


def atoms(path):
    out = []
    with open(path, "rb") as f:
        while len(out) < 12:
            h = f.read(8)
            if len(h) < 8:
                break
            size, kind = int.from_bytes(h[:4], "big"), h[4:8].decode("latin1")
            if size == 1:
                size = int.from_bytes(f.read(8), "big") - 8
            out.append(kind)
            if size < 8:
                break
            f.seek(size - 8, 1)
    return out


at = atoms(video)
if "moov" in at and "mdat" in at and at.index("moov") > at.index("mdat"):
    warns.append("el índice (moov) va al final: falta -movflags +faststart")
if aus is None:
    flag("problema", "AUDIO", "el vídeo no tiene audio")
else:
    abr = int(aus.get("bit_rate") or 0) // 1000
    metrics["spec_audio"] = {"codec": aus.get("codec_name"), "hz": int(aus.get("sample_rate") or 0), "canales": aus.get("channels"), "kbps": abr}
    bad = []
    if aus.get("codec_name") != TH["audio_codec"]:
        bad.append(f"códec {aus.get('codec_name')}")
    if int(aus.get("sample_rate") or 0) != TH["audio_hz"]:
        bad.append(f"{int(aus.get('sample_rate') or 0) / 1000:g} kHz")
    if aus.get("channels") != TH["audio_canales"]:
        bad.append(f"{aus.get('channels')} canal(es)")
    if abr and abr < TH["audio_kbps_min"]:
        bad.append(f"{abr} kb/s")
    if bad:
        flag("problema", "AUDIO", f"audio {', '.join(bad)} (debe ser AAC {TH['audio_hz'] // 1000} kHz estéreo ≥ 256 kb/s: móntalo con scripts/make.sh)")
rj = f"{build}/render.json"
if os.path.exists(rj):
    r = json.load(open(rj))
    metrics["render"] = r
    if float(r.get("q", 1)) < TH["render_q_min"]:
        warns.append(f"render en calidad de borrador (q {r.get('q')}): la entrega va a q 1")
    if r.get("from", 0) > 0 or r.get("to", DUR) < DUR - 0.05:
        notes.append(f"el último render.json es parcial ({r.get('from')}-{r.get('to')} s)")
    if os.path.getmtime(rj) > os.path.getmtime(video) + 1:
        notes.append("build/X/video.mp4 es más nuevo que el vídeo final: ¿falta volver a montar?")

# ---------------------------------------------------------------- 3. sound (audio only: one pass, -vn)
au = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-vn", "-i", video, "-af", f"ebur128=peak=true:framelog=quiet,silencedetect={TH['silencio']}",
                     "-f", "f32le", "-c:a", "pcm_f32le", "-"], capture_output=True)
alog = au.stderr.decode("utf8", "replace")
for m in re.finditer(r"silence_start: ([\d.]+)", alog):
    flag("problema", "SILENCIO", f"silencio desde {float(m.group(1)):.2f} s", float(m.group(1)))
summ = alog[alog.rfind("Summary:"):]
mI = re.search(r"I:\s+(-?[\d.]+) LUFS", summ)
mP = re.search(r"Peak:\s+(-?[\d.]+|-inf) dBFS", summ)
if mI:
    I = float(mI.group(1))
    metrics["lufs"] = I
    notes.append(f"sonoridad {I:.1f} LUFS" + (f", pico real {float(mP.group(1)):.1f} dBTP" if mP and mP.group(1) != "-inf" else ""))
    if abs(I - TH["lufs"]) > TH["lufs_tol"]:
        flag("problema", "LUFS", f"sonoridad {I:.1f} LUFS (objetivo {TH['lufs']:g} ±{TH['lufs_tol']:g})")
if mP and mP.group(1) != "-inf":
    tp = float(mP.group(1))
    metrics["true_peak"] = tp
    if tp > TH["true_peak_max_dbtp"]:
        flag("problema", "PICO", f"pico real {tp:.1f} dBTP (máximo {TH['true_peak_max_dbtp']:g})")
ch = int(aus.get("channels") or 1) if aus else 1
pcm = np.frombuffer(au.stdout, dtype=np.float32)
if ch == 2 and len(pcm) >= 2:
    st = pcm[: len(pcm) // 2 * 2].reshape(-1, 2).astype(np.float64)
    s_, d_ = np.sqrt(np.mean((st[:, 0] + st[:, 1]) ** 2)) + 1e-12, np.sqrt(np.mean((st[:, 0] - st[:, 1]) ** 2)) + 1e-12
    res = 20 * np.log10(d_ / s_)
    metrics["residuo_LR_db"] = round(float(res), 1)
    if res < TH["mono_residuo_db"]:
        warns.append(f"el estéreo es mono duplicado (L = R, residuo {res:.0f} dB): sin imagen estéreo")

# the narration above music and effects, shot by shot (only with STEMS=1 buses)
if buses is not None:
    v = buses["voice"]
    bg = buses["bed"] + buses["sfx"]
    blk = int(0.01 * BSR)
    nb = len(v) // blk
    rms = lambda x: np.sqrt(np.mean(x[: nb * blk].reshape(nb, blk) ** 2, axis=1))
    vl, bl, ml, sl = rms(v), rms(bg), rms(buses["bed"]), rms(buses["sfx"])
    talk = vl > 0.25 * np.percentile(vl[vl > 1e-5], 90)
    db = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-12)
    under = []
    for name, a, c in shots:
        m = np.zeros(nb, bool)
        m[int(a * 100):int(c * 100)] = True
        m &= talk
        if m.sum() < 20:
            continue
        snr, smus, ssfx = db(vl[m]) - db(bl[m]), db(vl[m]) - db(ml[m]), db(vl[m]) - db(sl[m])
        if snr < TH["voz_sobre_fondo_db"] or smus < TH["voz_sobre_musica_db"]:
            flag("problema", "VOZ/FONDO", f"plano '{name}': la voz solo {snr:.1f} dB sobre el fondo ({smus:.1f} dB sobre la música)", a, c, name)
        elif smus < TH["objetivo_musica_db"] or ssfx < TH["objetivo_sfx_db"]:
            under.append(f"{name} ({smus:.0f}/{ssfx:.0f} dB)")
    if under:
        notes.append(f"planos con música o efectos por encima del objetivo ({TH['objetivo_musica_db']:g}/{TH['objetivo_sfx_db']:g} dB bajo la voz, media del plano): " + ", ".join(under[:8]) + (" …" if len(under) > 8 else ""))
else:
    notes.append("sin buses.npz: ejecuta STEMS=1 python3 scripts/audio_story.py para medir voz contra música")

# ---------------------------------------------------------------- 4. picture: one decode for detectors + frame stats
endfade = tl.get("settings", {}).get("endfade")
endfade = float(endfade) if endfade not in (None, "") else 0.45
quiet = [(DUR - endfade - 2 / FPS, DUR + 1)] + [(c["t"] - 0.45, c["t"] + 0.45) for c in tl["cues"] if c["name"] == "dip"]
flashes = [c["t"] for c in tl["cues"] if c["name"] == "flash"]
W_, H_ = (240, 135) if TH["ancho"] > TH["alto"] else (135, 240)
fsz = W_ * H_
proc = subprocess.Popen(["ffmpeg", "-hide_banner", "-nostats", "-an", "-i", video, "-filter_complex",
                         f"[0:v]split=2[a][b];[a]blackdetect={TH['negro']},freezedetect={TH['congelado']},nullsink;"
                         f"[b]scale={W_}:{H_}:flags=area,format=gray[g]", "-map", "[g]", "-f", "rawvideo", "-"],
                        stdout=subprocess.PIPE, stderr=subprocess.PIPE)
err_chunks = []
th_ = threading.Thread(target=lambda: err_chunks.append(proc.stderr.read()))
th_.start()
yavg, ystd, d1, d2 = [], [], [], []
p1 = p2 = first_frame = None
while True:
    buf = proc.stdout.read(fsz)
    if len(buf) < fsz:
        break
    f = np.frombuffer(buf, np.uint8).astype(np.float32)
    if not yavg:
        first_frame = f
    yavg.append(float(f.mean()))
    ystd.append(float(f.std()))
    d1.append(float(np.abs(f - p1).mean()) if p1 is not None else np.nan)
    d2.append(float(np.abs(f - p2).mean()) if p2 is not None else np.nan)
    p2, p1 = p1, f
proc.wait()
th_.join()
vlog = b"".join(err_chunks).decode("utf8", "replace")
for m in re.finditer(r"black_start:([\d.]+) black_end:([\d.]+)", vlog):
    a, b = float(m.group(1)), float(m.group(2))
    if not any(q0 <= a and b <= q1 for q0, q1 in quiet):
        flag("problema", "NEGRO", f"pantalla negra {a:.2f}-{b:.2f} s", a, b)
for m in re.finditer(r"freeze_start: ([\d.]+)", vlog):
    flag("problema", "CONGELADO", f"imagen congelada desde {float(m.group(1)):.2f} s", float(m.group(1)))
yavg, ystd, d1, d2 = map(np.array, (yavg, ystd, d1, d2))
nfr = len(yavg)
metrics["decodificados"] = nfr
in_quiet = lambda t: any(q0 <= t <= q1 for q0, q1 in quiet)


def runs(mask):
    out, i = [], 0
    while i < len(mask):
        if mask[i]:
            j = i
            while j + 1 < len(mask) and mask[j + 1]:
                j += 1
            out.append((i, j))
            i = j + 1
        else:
            i += 1
    return out


glitches = []
blk_ = (yavg < TH["negro_yavg"]) & (ystd < TH["negro_std"])
emp_ = (yavg < TH["vacio_yavg"]) & (ystd < TH["vacio_std"])
for i, j in runs(blk_ | emp_):
    t = i / FPS
    if in_quiet(t) or j - i + 1 > 2 and blk_[i:j + 1].all():
        continue  # longer black runs: blackdetect above
    kind = "negro" if blk_[i:j + 1].all() else "casi vacío"
    glitches.append((t, f"{j - i + 1} fotograma(s) {kind} en {t:.2f} s"))
if nfr > 4:
    mov = np.nan_to_num(d1, nan=0.0)
    for i, j in runs(mov < TH["duplicado_dif"]):
        if i == 0 or j - i + 1 > 2:
            continue  # long freezes: freezedetect above
        around = np.concatenate([mov[max(0, i - 3):i], mov[j + 1:j + 4]])
        if len(around) and np.median(around) > TH["duplicado_mov_min"] and not in_quiet(i / FPS):
            glitches.append((i / FPS, f"{j - i + 1} fotograma(s) repetido(s) en {i / FPS:.2f} s (tirón)"))
    for n in range(2, nfr - 2):
        a_, b_, c_ = mov[n], mov[n + 1], d2[n + 1]  # n-1 -> n, n -> n+1, n-1 -> n+1
        ref = max(mov[n - 1], mov[n + 2]) if n + 2 < nfr else mov[n - 1]
        if min(a_, b_) > max(TH["salto_dif_min"], TH["salto_ratio"] * ref) and c_ < 0.5 * min(a_, b_):
            t = n / FPS
            if in_quiet(t) or any(abs(t - f) < 0.15 for f in flashes):
                continue
            glitches.append((t, f"fotograma suelto distinto a sus vecinos en {t:.2f} s (fotograma {n}): ¿error de render?"))
for t, msg in sorted(glitches):
    flag("problema", "GLITCH", msg, t, t + 2 / FPS)
metrics["glitches"] = len(glitches)

# ---------------------------------------------------------------- 5. framing (probe.json from render.mjs --probe)
probe = None
pj = f"{build}/probe.json"
if os.path.exists(pj):
    try:
        probe = json.load(open(pj))
    except Exception as e:  # noqa: BLE001
        warns.append(f"probe.json ilegible ({e})")
    if probe and os.path.getmtime(pj) < os.path.getmtime(f"{build}/timeline.json"):
        notes.append("probe.json es anterior a timeline.json: vuelve a ejecutar node scripts/render.mjs build/X --probe")
else:
    notes.append("sin probe.json (node scripts/render.mjs build/X --probe): no se comprueban caras contra subtítulos, tarjetas y bordes")


def disc_cover(x, y, r, box, face=False):
    """share of the head disc (centre x, y in frame fractions, radius r / 1920) inside box [x0, y0, x1, y1];
    face=True: only the face (a disc of 0.75 r a little below the centre), so a card on the hat does not count"""
    cx, cy, rp = x * TH["ancho"], y * TH["alto"], r * TH["alto"]
    if face:
        cy, rp = cy + 0.1 * rp, 0.75 * rp
    g = np.linspace(-1, 1, 15)
    gx, gy = np.meshgrid(g, g)
    ins = gx ** 2 + gy ** 2 <= 1
    px, py = cx + gx[ins] * rp, cy + gy[ins] * rp
    x0, y0, x1, y1 = box[0] * TH["ancho"], box[1] * TH["alto"], box[2] * TH["ancho"], box[3] * TH["alto"]
    return float(np.mean((px >= x0) & (px <= x1) & (py >= y0) & (py <= y1)))


def disc_out(x, y, r):
    """share of the head outside the left, right or bottom edge (a close-up may crop the top of the head)"""
    return 1.0 - disc_cover(x, y, r, [0, -10, 1, 1])


face_hits = []  # (t, actor) for the faces sheet
if probe:
    for e in probe.get("errors", [])[:5]:
        flag("problema", "MOTOR", f"error en la página: {e[:160]}")
    for w in [w for w in probe.get("warnings", []) if "GL Driver" not in w][:12]:
        warns.append(f"motor: {w[:160]}")
    if probe.get("shots"):
        cuts = sum(len(s.get("cuts") or []) for s in probe["shots"])
        if cuts:
            notes.append(f"{cuts} corte(s) dentro de planos (shot.js): la hoja de contactos los muestra por separado")
    band = TH["banda_subtitulo"]
    # the whip-in of a {cam:x!} cut swings the frame on purpose (engine/story.js whipAt: 0.18 s, motion-blurred):
    # heads sliding in from the side there are not framing errors
    whips = [s["t0"] for s in probe.get("shots") or [] if s.get("whip")]
    in_whip = lambda t: any(0 <= t - w < 0.2 for w in whips)
    events = {}  # (code, actor, shot) -> [sev, t0, t1, worst value, name]

    def ev(code, sev, A, t, val, s):
        k = (code, A.get("id") or A["name"], s)
        e = events.get(k)
        if e and t - e[2] <= 0.75:
            e[2] = t
            e[3] = max(e[3], val)
            if sev == "problema":
                e[0] = "problema"
        else:
            if e:
                events[k + (e[1],)] = e
            events[k] = [sev, t, t, val, A["name"]]
        face_hits.append((t, A))

    for smp in probe.get("samples", []):
        t, sname = smp["t"], smp.get("shot") or shot_at(smp["t"])
        if in_quiet(t):
            continue
        cap = smp.get("cap") or {}
        capbox = cap.get("box")
        speaking = talking(t - 0.05, t + 0.05, 0.0) > 0
        vis = [A for A in smp.get("actors", []) if A.get("onScreen")]
        rmax = max([A.get("r", 0) for A in vis] or [0])
        for A in vis:
            r = A.get("r", 0)
            if r < TH["cara_r_aviso"]:
                continue
            x, y = A["x"], A["y"]
            if not (0 <= x <= 1 and 0 <= y <= 1):
                continue  # the face itself is out of the frame: a foreground shoulder or a head leaving the shot
            # caption over a face (the box when a caption is on; the band at its height while the voice runs)
            if capbox:
                cv = disc_cover(x, y, r, [capbox[0] - 0.005, capbox[1] - 0.005, capbox[2] + 0.005, capbox[3] + 0.005], face=True)
            elif speaking:
                cy = cap.get("y") or 0.7
                b0, b1 = (band if abs(cy - 0.7) < 0.02 else (cy - 0.08, cy + 0.08))
                cv = disc_cover(x, y, r, [0.15, b0, 0.85, b1], face=True) * 0.6  # the band is only where a caption may be
            else:
                cv = 0
            if cv >= TH["cara_tapada_aviso"]:
                big = r >= TH["cara_r_problema"] and cv >= TH["cara_tapada_problema"] and capbox
                ev("CARA/SUBT", "problema" if big else "aviso", A, t, cv, sname)
            for cd in smp.get("cards", []):
                if not cd.get("box"):
                    continue
                cv2 = disc_cover(x, y, r, cd["box"], face=True)
                if cv2 >= TH["cara_tapada_aviso"]:
                    big = r >= TH["cara_r_problema"] and cv2 >= TH["cara_tapada_problema"]
                    ev("TARJ/CARA", "problema" if big else "aviso", A, t, cv2, sname)
            if r >= TH["borde_r_aviso"] and r >= 0.6 * rmax and not in_whip(t):  # the leads only: extras at the edge of a crowd are fine
                o = disc_out(x, y, r)
                if o >= TH["borde_fuera_aviso"]:
                    big = r >= TH["borde_r_problema"] and o >= TH["borde_fuera_problema"]
                    ev("BORDE", "problema" if big else "aviso", A, t, o, sname)
    what = {"CARA/SUBT": "el subtítulo tapa la cara de", "TARJ/CARA": "una tarjeta tapa la cara de", "BORDE": "el borde corta la cabeza de"}
    for k, (sev, t0, t1, val, nm) in sorted(events.items(), key=lambda kv: kv[1][1]):
        span = f"{t0:.1f} s" if t1 - t0 < 0.05 else f"{t0:.1f}-{t1:.1f} s"
        flag(sev, k[0], f"{what[k[0]]} {nm} en '{k[2]}' ({span}, {val * 100:.0f} %)", t0, t1 + 0.5, k[2])
    # characters that do not move at all while the voice runs (grid samples; dpose = max joint change since the last one)
    track = {}
    for smp in probe.get("samples", []):
        if not smp.get("grid"):
            continue
        for A in smp.get("actors", []):
            if A.get("dpose") is None or not A.get("id"):
                continue
            track.setdefault(A["id"], []).append((smp["t"], A))
    for aid, seq in track.items():
        run_ = []
        for t, A in seq + [(1e9, {"dpose": 1, "onScreen": False, "r": 0})]:
            still = A["dpose"] < TH["quieto_dpose"] and A.get("onScreen") and A.get("r", 0) >= TH["quieto_r_min"] and not in_quiet(t)
            if still and (not run_ or t - run_[-1][0] <= probe.get("step", 0.5) + 0.05):
                run_.append((t, A))
                continue
            if len(run_) >= 2:
                a = run_[0][0] - probe.get("step", 0.5)  # still since the previous grid sample
                b = run_[-1][0]
                if b - a >= TH["quieto_s"] and talking(a, b) >= 0.5:
                    flag("aviso", "QUIETO", f"{run_[0][1]['name']} no se mueve nada {a:.1f}-{b:.1f} s mientras habla la voz ('{shot_at((a + b) / 2)}')", a, b, shot_at((a + b) / 2))
                    face_hits.append((a + (b - a) / 2, run_[len(run_) // 2][1]))
            run_ = [(t, A)] if still else []
    metrics["probe"] = {"muestras": len(probe.get("samples", [])), "avisos": sum(1 for f in flags if f["code"] in ("CARA/SUBT", "TARJ/CARA", "BORDE", "QUIETO"))}

# ---------------------------------------------------------------- 5b. editing: cards, captions, cuts, the first second,
# the loop and repetition between videos (warnings only, until the thresholds are calibrated on more videos)
if probe:
    grid_s = [s for s in probe.get("samples", []) if s.get("grid") and not in_quiet(s["t"])]
    # two cards on top of each other
    hits = []
    for smp in probe.get("samples", []):
        cs = [c for c in smp.get("cards") or [] if c.get("box")]
        for i in range(len(cs)):
            for j in range(i + 1, len(cs)):
                a, b = cs[i]["box"], cs[j]["box"]
                ix, iy = max(0, min(a[2], b[2]) - max(a[0], b[0])), max(0, min(a[3], b[3]) - max(a[1], b[1]))
                amin = min((a[2] - a[0]) * (a[3] - a[1]), (b[2] - b[0]) * (b[3] - b[1])) + 1e-9
                if ix * iy / amin > 0.12:
                    hits.append((smp["t"], cs[i].get("id"), cs[j].get("id"), ix * iy / amin))
    done_ = set()
    for t, i_, j_, k_ in sorted(hits):
        if (i_, j_) in done_:
            continue
        done_.add((i_, j_))
        flag("aviso", "TARJ/TARJ", f"la tarjeta «{i_}» y la «{j_}» se tapan ({k_ * 100:.0f} % de la menor) en {t:.2f} s", t, t + 0.5)
    # the caption jumping up and down (a cap change that comes back within 2 s)
    ys = [(s["t"], (s["cap"]["box"][1] + s["cap"]["box"][3]) / 2) for s in grid_s if s.get("cap", {}).get("box")]
    yo = 0
    for k in range(2, len(ys)):
        (t0_, y0_), (t1_, y1_), (t2_, y2_) = ys[k - 2], ys[k - 1], ys[k]
        if t2_ - t0_ <= 2.05 and abs(y1_ - y0_) > 0.05 and abs(y2_ - y1_) > 0.05 and (y1_ - y0_) * (y2_ - y1_) < 0:
            yo += 1
            flag("aviso", "SUBT/ALTURA", f"el subtítulo sube y baja en 2 s ({y0_:.2f} -> {y1_:.2f} -> {y2_:.2f} de alto): deja la altura quieta entre planos seguidos", t0_, t2_)
    metrics["subtitulo_yoyo"] = yo
    edges = probe.get("edges") or []
    if edges:
        E = {(e["side"], e["cut"]): e for e in edges}

        def _dir(c):
            d = np.array(c["look"], float) - np.array(c["pos"], float)
            n = float(np.linalg.norm(d))
            return d / (n + 1e-9), n

        def _half(c):  # half the height of the view at the look point (world units): the framing size
            return _dir(c)[1] * np.tan(np.radians(c["fov"]) / 2)

        def size_cls(e):  # from the biggest head on screen (radius / frame height), else from the camera
            r = max([x["r"] for x in e["actors"]] or [0])
            if r > 0:
                return "PP" if r >= 0.11 else "PMC" if r >= 0.06 else "PM" if r >= 0.035 else "PE" if r >= 0.018 else "PG"
            h = _half(e["cam"])
            return "PP" if h < 0.45 else "PMC" if h < 0.9 else "PM" if h < 1.6 else "PE" if h < 3.0 else "PG"
        angle_cls = lambda c: "picado" if _dir(c)[0][1] < -0.3 else "contrapicado" if _dir(c)[0][1] > 0.12 else "ojos"

        def move_cls(a, b):
            da, db = _dir(a)[0], _dir(b)[0]
            ang = float(np.degrees(np.arccos(np.clip(np.dot(da, db), -1, 1))))
            r = _half(b) / max(1e-6, _half(a))
            travel = float(np.linalg.norm(np.array(b["pos"], float) - np.array(a["pos"], float)))
            return "acerca" if r < 0.85 else "aleja" if r > 1.18 else "gira" if ang > 12 else "viaja" if travel > 0.4 else "fijo"

        # jump cuts: a plain cut that keeps the same people at almost the same angle and size
        jumps = 0
        for c in probe.get("cutList") or []:
            a, b = E.get(("out", c["k"])), E.get(("in", c["k"]))
            if not a or not b or c.get("trans") or not a.get("cam") or not b.get("cam"):
                continue
            if a.get("set") and b.get("set") and a["set"] != b["set"]:
                continue  # another place (or time): a match cut, not a jump
            ia = {x["id"] for x in a["actors"] if x["r"] > 0.02}
            ib = {x["id"] for x in b["actors"] if x["r"] > 0.02}
            if not ia or not ib or len(ia & ib) / len(ia | ib) < 0.5:
                continue
            ang = float(np.degrees(np.arccos(np.clip(np.dot(_dir(a["cam"])[0], _dir(b["cam"])[0]), -1, 1))))
            ra, rb = {x["id"]: x["r"] for x in a["actors"]}, {x["id"]: x["r"] for x in b["actors"]}
            ratio = float(np.median([rb[i] / max(1e-6, ra[i]) for i in ia & ib]))   # the same people, how much bigger
            if ang < 30 and 0.77 < ratio < 1.3:
                jumps += 1
                flag("aviso", "SALTO", f"corte seco en {c['t']:.2f} s con las mismas personas, {ang:.0f}° de cambio y casi el mismo tamaño: "
                     "parece un salto; cambia el ángulo (>30°) o el tamaño, o usa ~ (corte en movimiento)", c["t"], c["t"] + 0.1)
        metrics["saltos"] = jumps
        # the fingerprint of every shot (size, angle, move) and repetition against the videos already checked
        parts = []
        nc = len(probe.get("cutList") or [])
        for k in range(-1, nc):
            a, b = E.get(("in", k)), E.get(("out", k + 1))
            if a and b and a.get("cam") and b.get("cam"):
                parts.append([size_cls(a), angle_cls(a["cam"]), move_cls(a["cam"], b["cam"]), round(b["t"] - a["t"], 2),
                              (probe["cutList"][k]["trans"] or "corte") if k >= 0 else ""])
        metrics["huella_planos"] = parts
        if parts:
            sizes = {p[0] for p in parts}
            angles = {p[1] for p in parts}
            if len(parts) >= 8 and len(angles) < 2:
                flag("aviso", "PLANOS", f"todos los planos a la misma altura de cámara ({parts[0][1]}): añade algún picado o contrapicado")
            if len(parts) >= 8 and len(sizes) < 3:
                flag("aviso", "PLANOS", f"solo {len(sizes)} tamaños de plano ({', '.join(sorted(sizes))}): alterna generales, medios y primeros planos")
            hist_p = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "publish", "shots_history.json")
            try:
                hist = json.load(open(hist_p)) if os.path.exists(hist_p) else {}
            except Exception:  # noqa: BLE001
                hist = {}
            me = os.path.basename(os.path.normpath(build))
            story_name = str(tl.get("settings", {}).get("story") or me)
            # only the videos that go out are kept: a build named after its own story (build/X for @story: X), not a
            # test copy (build/X_m2, _tr, _rv, _test...); QA_HISTORY=0 never writes, QA_HISTORY=1 always does
            test_build = lambda n: bool(re.search(r"_(m\d+|tr|rv|test|tmp|prueba|old|new|ab|[a-z]?\d+)$", n))
            keep = os.environ.get("QA_HISTORY", "")
            publish = keep == "1" or (keep != "0" and me == story_name and not test_build(me))
            hist = {k: v for k, v in hist.items() if not test_build(k)}   # test builds saved before this rule
            hook = [(p[0], p[2]) for p in parts[:3]] + [p[4] for p in parts[1:3]]
            tri = lambda ps: {tuple((q[0], q[2]) for q in ps[i:i + 3]) for i in range(len(ps) - 2)}
            mine = tri(parts)
            for other, h in hist.items():
                if other in (me, story_name) or not h.get("shots"):
                    continue
                o = h["shots"]
                if len(o) >= 3 and [(p[0], p[2]) for p in o[:3]] + [p[4] for p in o[1:3]] == hook:
                    flag("aviso", "ESQUELETO", f"los 3 primeros planos (tamaño, movimiento y cortes) son los mismos que en «{other}»: cambia el arranque")
                ot = tri(o)
                if mine and ot and len(mine & ot) / len(mine | ot) > 0.45:
                    flag("aviso", "REPETIDO", f"{len(mine & ot) / len(mine | ot) * 100:.0f} % de las secuencias de 3 planos se repiten de «{other}»: varía tamaños y movimientos")
            if publish:
                hist[me] = {"date": probe.get("date"), "motor": (probe.get("motor") or {}).get("version", 1), "shots": parts}
                try:
                    os.makedirs(os.path.dirname(hist_p), exist_ok=True)
                    json.dump(hist, open(hist_p, "w"), ensure_ascii=False, indent=0)
                except OSError as e:
                    notes.append(f"no se pudo guardar el historial de planos ({e})")
            else:
                notes.append(f"historial de planos: {me} es una prueba (no se guarda; QA_HISTORY=1 para forzarlo)")

# ---------------------------------------------------------------- 5c. motor 3: the shot table (shots.json, render.mjs --events)
sj, table3 = f"{build}/shots.json", []
if os.path.exists(sj):
    try:
        st3 = json.load(open(sj))
    except Exception as e:  # noqa: BLE001
        st3 = None
        warns.append(f"shots.json ilegible ({e})")
    if st3 and st3.get("shots"):
        if os.path.getmtime(sj) < os.path.getmtime(f"{build}/timeline.json"):
            notes.append("shots.json es anterior a timeline.json: vuelve a ejecutar node scripts/render.mjs build/X --events")
        P3 = st3["shots"]
        table3.append("  planos (escala · movimiento de cámara · altura del subtítulo):")
        capd = {c["shot"]: c for c in st3.get("caps") or []}
        for p_ in P3:
            c_ = capd.get(p_["shot"]) or {}
            cap_s = f"{c_['cap']:.2f}{' auto' if c_.get('auto') else ''}" if c_.get("cap") is not None else ""
            table3.append(f"    {p_['t0']:6.2f}-{p_['t1']:6.2f}  {p_['shot'][:12]:12s} {p_['escala']:12s} {p_['mov']:12s} {cap_s}")
        n3 = len(P3)
        cerr = [p_ for p_ in P3 if p_["escala"] in ("primer plano", "detalle")]
        acer = [p_ for p_ in P3 if p_["mov"] == "acercamiento"]
        metrics["tabla_planos"] = {"n": n3, "primeros_planos": len(cerr), "acercamientos": len(acer),
                                   "escalas": {k: sum(p_["escala"] == k for p_ in P3) for k in sorted({p_["escala"] for p_ in P3})},
                                   "movimientos": {k: sum(p_["mov"] == k for p_ in P3) for k in sorted({p_["mov"] for p_ in P3})}}
        if n3 >= 6 and len(cerr) / n3 > TH["pp_max"]:
            flag("aviso", "PP", f"{len(cerr)} de {n3} planos son primeros planos o detalles ({len(cerr) / n3 * 100:.0f} %, máximo un tercio): "
                 "abre con planos medios y generales, contrapicados o travellings")
        if n3 >= 6 and len(acer) / n3 > TH["acercamientos_max"]:
            flag("aviso", "ZOOM", f"{len(acer)} de {n3} planos son acercamientos ({len(acer) / n3 * 100:.0f} %, máximo un cuarto): "
                 "cambia algunos por travelling, grúa, órbita, alejamiento o plano fijo")
        # the exposure match (story.js expoOfPart): the engine eases a part's face light toward its neighbours' within
        # +-6 %; a part that wants more has a light of its own that needs a hand (the set's lights or env.exposure)
        for p_ in P3:
            w_ = p_.get("expoWant")
            if w_ is not None and abs(math.log(w_)) > math.log(1.06) + 1e-3:
                flag("aviso", "EXPOSICIÓN", f"'{p_['shot']}' ({p_['t0']:.2f} s): la cara principal pide {(w_ - 1) * 100:+.0f} % de exposición para "
                     f"igualarse a los planos vecinos del mismo decorado y el motor solo corrige ±6 % (aplica {(p_.get('expo', 1) - 1) * 100:+.1f} %): "
                     "ajusta la luz del plano", p_["t0"], p_["t1"], p_["shot"])
        for a_, b_ in zip(P3, P3[1:]):
            # two parts of one shot (the camera's keys, no cut), a part under 0.5 s, a push-through ('^', both zoom in on
            # purpose), a cut on a flash (c.flash) or a match cut the story declares (match: true in the shot) are not two
            # equal shots in a row
            if a_["shot"] == b_["shot"] or min(a_["t1"] - a_["t0"], b_["t1"] - b_["t0"]) < 0.5 or b_.get("trans") == "^" or b_.get("flash") or b_.get("match"):
                continue
            if a_["escala"] == b_["escala"] and a_["mov"] == b_["mov"]:
                flag("aviso", "IGUALES", f"'{a_['shot']}' y '{b_['shot']}' seguidos con la misma escala ({a_['escala']}) y el mismo movimiento "
                     f"({a_['mov']}) en {b_['t0']:.2f} s: cambia uno de los dos", b_["t0"], b_["t1"], b_["shot"])
    # the end hit: one instant for the picture (shots.json button: punch, jolt, light pop), the sound (mix_stats.json
    # button: audio_story.py end_button) and the story's mark it sits on
    bi = st3.get("button") if st3 else None
    ms_ = f"{build}/mix_stats.json"
    if bi is not None and os.path.exists(ms_):
        try:
            ba = (json.load(open(ms_)).get("button") or {}).get("t")
        except Exception:  # noqa: BLE001
            ba = None
        if ba is not None:
            metrics["golpe_final"] = {"imagen": round(float(bi), 3), "sonido": round(float(ba), 3)}
            if abs(float(bi) - float(ba)) > 1 / 30 + 1e-3:
                flag("aviso", "GOLPE", f"el golpe final de la imagen ({float(bi):.2f} s) y el del sonido ({float(ba):.2f} s) no caen en el mismo "
                     "fotograma: vuelve a pasar render.mjs --events y audio_story.py", min(float(bi), float(ba)), max(float(bi), float(ba)))
        elif MOTOR >= 3:
            notes.append("mix_stats.json sin golpe final (audio_story.py anterior): no se compara con la imagen")
elif MOTOR >= 3:
    notes.append("sin shots.json (node scripts/render.mjs build/X --events): no se revisa la variedad de planos")

# the first second: the picture moves and the sound is there from frame 0; the loop (last frame against the first)
if nfr > 16:
    mv0 = float(np.nanmean(d1[1:16]))
    metrics["arranque_mov"] = round(mv0, 3)
    if mv0 < 0.35:
        flag("aviso", "ARRANQUE", f"la imagen casi no se mueve en el primer medio segundo (diferencia media {mv0:.2f}): un punch-in o un gesto desde el fotograma 0", 0.0, 0.5)
pcm0 = subprocess.run(["ffmpeg", "-v", "error", "-i", video, "-t", "0.1", "-vn", "-f", "f32le", "-ac", "1", "-ar", "48000", "-"], capture_output=True).stdout
if pcm0:
    a0 = np.frombuffer(pcm0, np.float32)
    db0 = 20 * np.log10(np.sqrt(np.mean(a0.astype(np.float64) ** 2)) + 1e-9) if len(a0) else -200
    metrics["arranque_db"] = round(float(db0), 1)
    if db0 < -45:
        flag("aviso", "ARRANQUE", f"los primeros 100 ms están casi en silencio ({db0:.0f} dBFS): la voz o un golpe desde el fotograma 0", 0.0, 0.1)
if first_frame is not None and p1 is not None:
    sim = 1 - float(np.abs(first_frame - p1).mean()) / 255
    metrics["bucle_parecido"] = round(sim, 3)
    notes.append(f"bucle: el último fotograma se parece al primero un {sim * 100:.0f} %")

# ---------------------------------------------------------------- 6. contact sheets (one decode, ffmpeg only)
work = f"{build}/.qa_tmp"
shutil.rmtree(work, ignore_errors=True)
os.makedirs(work, exist_ok=True)
last = max(0, nfr - 1) if nfr else round(DUR * FPS) - 1
fidx = lambda t: int(min(max(0, round(t * FPS)), last))
sheet_shots = [(n, a, b) for n, a, b in shots]
if probe and probe.get("shots"):  # real shots: cam cues split by shot.js internal cuts
    sheet_shots = []
    for s in probe["shots"]:
        bnd = [s["t0"], *(s.get("cuts") or []), s["t1"]]
        for k in range(len(bnd) - 1):
            sheet_shots.append((s["name"] + (f"·{k + 1}" if len(bnd) > 2 else ""), bnd[k], bnd[k + 1]))
flagged = {}
for f_ in flags:
    if f_["shot"] is not None:
        flagged.setdefault(f_["shot"], set()).add(f_["code"])
times = [0.05, 0.5, 1.0, 2.0, 3.0] + [(a + b) / 2 for _, a, b in sheet_shots] + [DUR - 2.5, DUR - 1.2]
sel = sorted({fidx(t) for t in times if 0 <= t <= DUR})


def shot_name_at(t):
    for n, a, b in sheet_shots:
        if a <= t < b:
            return n
    return sheet_shots[-1][0]


def esc(p):
    return p.replace("\\", "/").replace(":", "\\:").replace("'", "\\'")


TW = TH["hoja_ancho"]
red, lab = [], []  # flagged frames (red border); labels: (text, colour, y, frame k)
for k, n in enumerate(sel):
    t = n / FPS
    nm = shot_name_at(t)
    codes = flagged.get(nm, set()) | flagged.get(nm.split("·")[0], set())
    lab.append((f"{t:.2f} {nm}", "yellow", 6, k))
    if codes:
        red.append(k)
        lab.append((" ".join(sorted(codes))[:24], "white", round(TW * 16 / 9) - 28, k))
chain_s = [f"select='{'+'.join(f'eq(n,{n})' for n in sel)}'", f"scale={TW}:-2:flags=area"]
for j, (txt, col, y, k) in enumerate(lab):
    fn = f"{work}/s_{j:03d}.txt"
    open(fn, "w").write(txt)
    chain_s.append(f"drawtext=expansion=none:textfile='{esc(fn)}':x=5:y={y}:fontsize=17:fontcolor={col}:box=1:boxcolor=black@0.75:boxborderw=3:enable='eq(n,{k})'")
if red:
    chain_s.append(f"drawbox=x=0:y=0:w=iw:h=ih:color=red:t=6:enable='{'+'.join(f'eq(n,{k})' for k in red)}'")
cols = TH["hoja_columnas"]
chain_s.append(f"tile={cols}x{(len(sel) + cols - 1) // cols}:padding=2:color=black")
graph = f"[0:v]split=2[s][f];[s]{','.join(chain_s)}[sheet]"
outs = ["-map", "[sheet]", "-frames:v", "1", "-update", "1", f"{build}/qa_sheet.jpg"]

# faces at native resolution: the biggest on-screen head at every shot's middle, plus every flagged face
faces = []
if probe:
    bys = {round(s["t"] * FPS): s for s in probe.get("samples", [])}
    for _, a, b in sheet_shots:
        s = bys.get(fidx((a + b) / 2)) or bys.get(round((a + b) / 2 * FPS))
        if not s:
            continue
        cand = [A for A in s.get("actors", []) if A.get("onScreen") and A.get("r", 0) >= 0.02 and 0 <= A["x"] <= 1 and 0 <= A["y"] <= 1]
        if cand:
            faces.append((fidx(s["t"]), max(cand, key=lambda A: A["r"]), ""))
    for t, A in face_hits:
        if 0 <= A.get("x", -1) <= 1 and 0 <= A.get("y", -1) <= 1:
            faces.append((fidx(t), A, "!"))
    seen, fl = set(), []
    for n, A, mark in sorted(faces, key=lambda z: (z[0], z[2] != "!")):
        if n in seen:
            continue
        seen.add(n)
        fl.append((n, A, mark))
    if len(fl) > TH["caras_max"]:  # keep every flagged face, then spread the rest
        keep = [z for z in fl if z[2]] + [z for z in fl if not z[2]][:: max(1, len(fl) // TH["caras_max"])]
        fl = sorted(keep[: TH["caras_max"]], key=lambda z: z[0])
    faces = fl
if faces:
    S = TH["caras_lado"]
    xs = [int(min(max(0, A["x"] * TH["ancho"] - S / 2), TH["ancho"] - S)) for _, A, _ in faces]
    # the eyes and mouth sit below the head centre: aim a little lower on big heads
    ys = [int(min(max(0, A["y"] * TH["alto"] + min(150, 0.3 * A["r"] * TH["alto"]) - S / 2), TH["alto"] - S)) for _, A, _ in faces]
    nest = lambda vals: "".join(f"if(eq(n,{k}),{v}," for k, v in enumerate(vals[:-1])) + str(vals[-1]) + ")" * (len(vals) - 1)
    chain_f = [f"select='{'+'.join(f'eq(n,{n})' for n, _, _ in faces)}'", f"crop={S}:{S}:x='{nest(xs)}':y='{nest(ys)}'"]
    for k, (n, A, mark) in enumerate(faces):
        fn = f"{work}/f_{k:03d}.txt"
        open(fn, "w").write(f"{n / FPS:.2f} {shot_name_at(n / FPS)} {A['name']}{' !' if mark else ''}")
        chain_f.append(f"drawtext=expansion=none:textfile='{esc(fn)}':x=6:y=6:fontsize=18:fontcolor={'red' if mark else 'yellow'}:box=1:boxcolor=black@0.75:boxborderw=3:enable='eq(n,{k})'")
    fc = TH["caras_columnas"]
    chain_f.append(f"tile={fc}x{(len(faces) + fc - 1) // fc}:padding=2:color=black")
    graph += f";[f]{','.join(chain_f)}[faces]"
    outs += ["-map", "[faces]", "-frames:v", "1", "-update", "1", f"{build}/qa_faces.jpg"]
else:
    graph = graph.replace("[0:v]split=2[s][f];[s]", "[0:v]")
gf = f"{work}/graph.txt"
open(gf, "w").write(graph)
sh = run(["ffmpeg", "-v", "error", "-y", "-an", "-i", video, "-filter_complex_script", gf, *outs])
if sh.returncode != 0 or not os.path.exists(f"{build}/qa_sheet.jpg"):
    flag("problema", "HOJA", f"no se pudo hacer la hoja de contactos: {sh.stderr.strip()[-300:]}")
elif not faces and os.path.exists(f"{build}/qa_faces.jpg"):
    os.remove(f"{build}/qa_faces.jpg")  # stale from an older probe
shutil.rmtree(work, ignore_errors=True)

# ---------------------------------------------------------------- report
metrics.update({"problemas": problems, "avisos": warns, "notas": notes, "marcas": flags, "hoja": sel})
json.dump(metrics, open(f"{build}/qa.json", "w"), ensure_ascii=False, indent=1, default=str)
print("QA", video)
for n in notes:
    print("  ·", n)
for ln in table3:
    print(ln)
for w in warns:
    print("  ⚠", w)
print(f"  {'OK: nada que corregir' if not problems else str(len(problems)) + ' problema(s):'}" + (f" ({len(warns)} aviso(s) que mirar)" if warns else ""))
for p in problems:
    print("  ✗", p)
print(f"  hoja de contactos: {build}/qa_sheet.jpg (mírala entera antes de entregar; en rojo, los planos marcados)")
if faces:
    print(f"  caras a resolución real: {build}/qa_faces.jpg")
print(f"  métricas: {build}/qa.json")
sys.exit(1 if problems else 0)
