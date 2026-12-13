"""Stage: one audio file per spoken line (cached per text + voice + provider)."""
import json
import soundfile as sf
from studio import providers
from studio.project import sha


def line_path(ep, shot, i):
    return ep.p("voiceovers", f"{shot['id']}_{i}_{shot['say'][i][0]}.flac")


def run(ep, only=None):
    name = ep.cfg["providers"]["tts"]
    jobs = []
    for s in ep.shots:
        for i, line in enumerate(s["say"]):
            voice = ep.bible["voices"][line[0]][name]
            key, out = f"vo/{s['id']}_{i}", line_path(ep, s, i)
            fp = sha(line[1], voice, name, "marks")
            if not ep.done(key, fp, out):
                jobs.append((key, out, line[1], voice, fp))
    print(f"[voice] provider={name}, {len(jobs)} lines to synthesize")
    if not jobs:
        return
    tts = providers.get("tts", ep.cfg)
    for key, out, text, voice, fp in jobs:
        try:
            audio, sr, marks = tts.synth(text, voice)
            sf.write(out, audio, sr)
            out.with_suffix(".json").write_text(json.dumps(marks))  # sentence timings for subtitles
            ep.mark(key, fp)
        except Exception as e:
            ep.log_failure("voice", key, e)
    print("[voice] done")
