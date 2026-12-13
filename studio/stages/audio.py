"""Stage: voice track, original score, ambience and sound effects -> one stereo mix."""
import numpy as np
import soundfile as sf
from scipy.signal import resample_poly
from studio import synth
from studio.project import sha
from studio.stages import timeline

SR = synth.SR


def _voice(ep, tl):
    n = int(tl["duration"] * SR) + SR
    vo = np.zeros((n, 2))
    for shot in tl["shots"]:
        for ln in shot["lines"]:
            x, sr = sf.read(str(ep.p(ln["file"])))
            x = resample_poly(x, SR, sr)
            x = synth.filt(x, "high", 75)
            x = x / (np.abs(x).max() + 1e-6) * 0.5
            x = np.tanh(x * 2.2) / 2.2 * 1.25          # gentle compression
            fxk = ep.bible["voices"][ln["who"]].get("fx")
            if fxk == "phone":
                x = np.tanh(synth.filt(x, "band", [380, 3000], 4) * 5) * 0.35
            elif ln["who"] != ep.bible["narrator"]:
                x = synth.reverb(x, 0.9, 0.12)[: len(x) + SR // 2]   # characters live in the scene
            synth.place(vo, x, ln["start"])
    return vo


def _runs(shots, tl, key):
    """Group consecutive shots that share a mood/ambience into (start, end, value)."""
    t = {s["id"]: s for s in tl["shots"]}
    runs = []
    for s in shots:
        a, b, v = t[s["id"]]["start"], t[s["id"]]["start"] + t[s["id"]]["dur"], s.get(key) or "none"
        if runs and runs[-1][2] == v:
            runs[-1][1] = b
        else:
            runs.append([a, b, v])
    return runs


def run(ep):
    tl = timeline.load(ep)
    out = ep.p("build", "mix.wav")
    fp = sha(tl, [(s["music"], s["ambience"], s["sfx"]) for s in ep.shots], open(synth.__file__).read(), open(__file__).read())
    if ep.done("audio/mix", fp, out):
        print("[audio] up to date"); return
    n = int(tl["duration"] * SR) + SR
    rng = np.random.default_rng(101)
    vo = _voice(ep, tl)

    music = np.zeros((n, 2))
    for a, b, mood in _runs(ep.shots, tl, "music"):
        if mood != "none":
            synth.place(music, synth.music(mood, b - a + 1.2, rng), max(0, a - 0.6))
    amb = np.zeros((n, 2))
    for a, b, name in _runs(ep.shots, tl, "ambience"):
        if name != "none":
            x = synth.ambience(name, b - a + 0.8, rng)
            f = int(0.4 * SR)
            x[:f] *= np.linspace(0, 1, f)[:, None]; x[-f:] *= np.linspace(1, 0, f)[:, None]
            synth.place(amb, x, max(0, a - 0.4))
    fx = np.zeros((n, 2))
    tmap = {s["id"]: s for s in tl["shots"]}
    for s in ep.shots:
        for cue in s["sfx"]:
            name, _, at = str(cue).partition("@")
            at, _, where = at.partition("~")
            name += ("~" + where) if where else ""
            at = float(at) if at else 0.0
            x = synth.sfx(name, rng, tmap[s["id"]]["dur"] - at)
            synth.place(fx, x if x.ndim == 2 else synth.stereo(x, rng.uniform(-0.25, 0.25)), tmap[s["id"]]["start"] + at)

    # duck score + ambience under speech
    from scipy.ndimage import uniform_filter1d
    win = int(0.3 * SR)
    e = uniform_filter1d(np.abs(vo).max(1), win)
    e = np.maximum(e, np.roll(e, -win // 2))                 # start ducking slightly early
    duck = uniform_filter1d(1 - 0.64 * np.clip(e / 0.04, 0, 1), win)[:, None]
    mix = vo * 1.0 + music * 0.42 * duck + amb * 1.0 * (0.55 + 0.45 * duck) + fx * 0.85
    end = int(tl["duration"] * SR)
    mix = mix[:end]
    mix[-SR:] *= np.linspace(1, 0, SR)[:, None]
    mix = np.tanh(mix * 1.1) / 1.1
    sf.write(str(out), mix, SR, subtype="PCM_16")
    for name, stem, folder in [("score", music, "music"), ("sfx_ambience", fx + amb, "sfx"), ("voice_track", vo, "voiceovers")]:
        sf.write(str(ep.p(folder, f"{ep.data['id']}_{name}.flac")), np.clip(stem[:end], -1, 1), SR, subtype="PCM_16")
    ep.mark("audio/mix", fp)
    print(f"[audio] mix written ({end / SR / 60:.2f} min) + stems")
