"""Stage: derive the whole edit from the voice track, so picture, narration and
subtitles can never drift. Writes build/timeline.json + subtitles (SRT/VTT)."""
import json, re
import soundfile as sf
from studio.stages.voice import line_path

LEAD, GAP, TAIL, MIN_SHOT = 0.3, 0.4, 0.4, 2.2


def _chunks(text, limit=58):
    """Split a line into subtitle-sized chunks on sentence/clause boundaries."""
    parts, cur = [], ""
    for piece in re.findall(r"[^,.;:!?…]+[,.;:!?…]*\s*", text) or [text]:
        if cur and len(cur) + len(piece) > limit:
            parts.append(cur.strip()); cur = ""
        cur += piece
    if cur.strip():
        parts.append(cur.strip())
    return parts


def run(ep):
    t, shots, subs = 0.0, [], []
    for s in ep.shots:
        lead = LEAD + (0.45 if s["first_in_scene"] else 0)
        cur, lines = lead, []
        for i, line in enumerate(s["say"]):
            dur = sf.info(str(line_path(ep, s, i))).duration
            lines.append({"who": line[0], "text": line[1], "start": round(t + cur, 3), "dur": round(dur, 3),
                          "file": str(line_path(ep, s, i).relative_to(ep.dir))})
            marks = json.loads(line_path(ep, s, i).with_suffix(".json").read_text())
            for sentence, m0, m1 in marks:          # each sentence is timed by the voice itself
                chunks = _chunks(sentence)
                total, c0 = sum(len(c) for c in chunks), cur + m0
                for c in chunks:
                    cd = (m1 - m0) * len(c) / total
                    subs.append((t + c0, t + c0 + cd + 0.12, c))
                    c0 += cd
            cur += dur + (line[2] if len(line) > 2 else GAP)
        if lines:
            cur -= (s["say"][-1][2] if len(s["say"][-1]) > 2 else GAP)
        dur = max(MIN_SHOT, cur + TAIL + s.get("hold", 0)) if lines else float(s.get("hold", 3))
        dur = max(dur, float(s.get("min", 0)))
        dur = round(dur * 24) / 24
        shots.append({"id": s["id"], "scene": s["scene"], "start": round(t, 4), "dur": dur, "lines": lines})
        t += dur
    subs = [(a, min(b, subs[i + 1][0]) if i + 1 < len(subs) else b, c) for i, (a, b, c) in enumerate(subs)]
    out = {"duration": round(t, 3), "shots": shots,
           "subtitles": [{"start": round(a, 3), "end": round(b, 3), "text": c} for a, b, c in subs]}
    ep.p("build", "timeline.json").write_text(json.dumps(out, indent=1))

    def ts(x, sep):
        h, m, sec = int(x // 3600), int(x % 3600 // 60), x % 60
        return f"{h:02d}:{m:02d}:{sec:06.3f}".replace(".", sep)
    srt = "".join(f"{i}\n{ts(a, ',')} --> {ts(b, ',')}\n{c}\n\n" for i, (a, b, c) in enumerate(subs, 1))
    vtt = "WEBVTT\n\n" + "".join(f"{ts(a, '.')} --> {ts(b, '.')}\n{c}\n\n" for a, b, c in subs)
    ep.p("subtitles", f"{ep.data['id']}_en.srt").write_text(srt)
    ep.p("subtitles", f"{ep.data['id']}_en.vtt").write_text(vtt)
    print(f"[timeline] {len(shots)} shots, {t / 60:.2f} min, {len(subs)} subtitle cues")


def load(ep):
    return json.loads(ep.p("build", "timeline.json").read_text())
