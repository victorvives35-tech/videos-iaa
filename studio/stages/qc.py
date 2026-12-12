"""Stage: automatic quality control on the rendered master. Writes exports/qc_report.md.
An episode is only 'complete' when every check here passes."""
import json, re, subprocess
import numpy as np
from PIL import Image
from studio.stages import timeline


def _probe(path):
    out = subprocess.run(["ffprobe", "-v", "error", "-show_streams", "-show_format", "-of", "json", str(path)],
                         capture_output=True, text=True, check=True).stdout
    return json.loads(out)


def _filter_log(path, *args):
    return subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", str(path), *args, "-f", "null", "-"],
                          capture_output=True, text=True).stderr


def _dhash(path):
    g = np.asarray(Image.open(path).convert("L").resize((17, 16), Image.BILINEAR)).astype(int)
    return (g[:, 1:] > g[:, :-1]).flatten()


def run(ep):
    tl = timeline.load(ep)
    name = f"{ep.data['id']}_{ep.data['slug']}"
    master = ep.p("exports", f"{name}_master.mp4")
    checks = []

    def check(label, ok, detail=""):
        checks.append((label, bool(ok), str(detail)))

    check("master file exists", master.exists(), master.name)
    if master.exists():
        pr = _probe(master)
        v = next(s for s in pr["streams"] if s["codec_type"] == "video")
        a = next((s for s in pr["streams"] if s["codec_type"] == "audio"), None)
        W, H, fps = ep.cfg["video"]["width"], ep.cfg["video"]["height"], ep.cfg["video"]["fps"]
        dur = float(pr["format"]["duration"])
        lo, hi = ep.cfg["video"]["target_minutes"]
        check("resolution", (v["width"], v["height"]) == (W, H), f"{v['width']}x{v['height']}")
        check("aspect ratio 16:9", abs(v["width"] / v["height"] - 16 / 9) < 0.01)
        check("frame rate", eval(v["r_frame_rate"]) == fps, v["r_frame_rate"])
        check(f"duration within {lo}-{hi} min", lo * 60 <= dur <= hi * 60, f"{dur / 60:.2f} min")
        check("duration matches timeline", abs(dur - tl["duration"]) < 0.5, f"video {dur:.2f}s vs timeline {tl['duration']:.2f}s")
        check("audio stream present", a is not None, a and f"{a['codec_name']} {a['sample_rate']} Hz")
        if a:
            check("audio/video length in sync", abs(float(a.get("duration", dur)) - float(v.get("duration", dur))) < 0.25,
                  f"a={float(a.get('duration', dur)):.2f}s v={float(v.get('duration', dur)):.2f}s")
        err = subprocess.run(["ffmpeg", "-v", "error", "-i", str(master), "-map", "0:a", "-f", "null", "-"],
                             capture_output=True, text=True).stderr.strip()
        check("file decodes without errors (audio pass)", not err, err[:200])
        # black frames: only the scripted fades and title cards may be dark
        log = _filter_log(master, "-vf", "scale=320:180,blackdetect=d=1.2:pix_th=0.06", "-an")
        blacks = [(float(a_), float(b_)) for a_, b_ in re.findall(r"black_start:([\d.]+) black_end:([\d.]+)", log)]
        cards = [(s["start"], s["start"] + s["dur"]) for s, raw in zip(tl["shots"], ep.shots) if raw.get("card")]
        bad = [b for b in blacks if not any(c0 - 1 <= b[0] and b[1] <= c1 + 1.5 for c0, c1 in cards) and b[1] < dur - 2]
        check("no unexpected black frames", not bad, f"{len(blacks)} dark spans, unexpected: {bad[:5]}")
        log = _filter_log(master, "-af", "silencedetect=noise=-50dB:d=3", "-vn")
        sil = re.findall(r"silence_start: ([\d.]+)", log)
        check("no dead-air gaps > 3 s", not sil, f"silences at {sil[:5]}")
        log = _filter_log(master, "-af", "ebur128=peak=true", "-vn")
        m = re.findall(r"I:\s+(-?[\d.]+) LUFS", log)
        if m:
            check("loudness near target", abs(float(m[-1]) - ep.cfg["audio"]["loudness_lufs"]) < 2.0, f"{m[-1]} LUFS")

    clips = [ep.p("videos", "clips", f"{s['id']}.mp4") for s in tl["shots"]]
    check("no missing scenes", all(c.exists() and c.stat().st_size > 5000 for c in clips), f"{sum(c.exists() for c in clips)}/{len(clips)} clips")
    spoken = sum(len(s["lines"]) for s in tl["shots"])
    scripted = sum(len(s["say"]) for s in ep.shots)
    check("every scripted line is voiced", spoken == scripted, f"{spoken}/{scripted}")
    subs = tl["subtitles"]
    check("subtitles cover every line, in order, no overlap",
          all(subs[i]["end"] <= subs[i + 1]["start"] + 0.01 for i in range(len(subs) - 1)) and
          re.findall(r"[\w']+", " ".join(c["text"] for c in subs)) ==
          re.findall(r"[\w']+", " ".join(l["text"] for s in tl["shots"] for l in s["lines"])),
          f"{len(subs)} cues")
    check("narration starts inside its own shot", all(s["start"] <= l["start"] and l["start"] + l["dur"] <= s["start"] + s["dur"] + 0.05
                                                      for s in tl["shots"] for l in s["lines"]))
    longest = max(tl["shots"], key=lambda s: s["dur"])
    check("no shot longer than 14 s (visual pacing)", longest["dur"] <= 14, f"longest: shot {longest['id']} {longest['dur']:.1f}s")
    imgs = {s["id"]: ep.p("images", f"{s['id']}.jpg") for s in ep.shots if s.get("img")}
    hashes = {k: _dhash(p) for k, p in imgs.items() if p.exists()}
    ids = sorted(hashes)
    dupes = [(a_, b_) for i, a_ in enumerate(ids) for b_ in ids[i + 1:] if (hashes[a_] != hashes[b_]).sum() < 12]
    check("no accidentally repeated keyframes", not dupes, f"near-duplicates: {dupes[:6]}")
    fails = ep.p("build", "failures.log")
    manifest = json.loads(ep.p("build", "manifest.json").read_text())
    open_fails = sorted({l.split("\t")[2] for l in fails.read_text().splitlines() if l.count("\t") >= 2} - set(manifest)) if fails.exists() else []
    check("no unresolved generation failures", not open_fails,
          f"still failing: {open_fails}" if open_fails else "all logged failures were regenerated successfully")
    review = ep.data.get("visual_review")
    check("human/agent visual review of contact sheets recorded", bool(review), review or "add `visual_review:` to episode.yaml after reviewing")

    ok = all(c[1] for c in checks)
    lines = [f"# QC report — {ep.data['title']}", "", f"**Result: {'PASS' if ok else 'FAIL'}**", "",
             "| Check | Result | Detail |", "|---|---|---|"]
    lines += [f"| {l} | {'✅' if o else '❌'} | {d} |" for l, o, d in checks]
    ep.p("exports", "qc_report.md").write_text("\n".join(lines) + "\n")
    ep.p("build", "qc.json").write_text(json.dumps({"pass": ok, "checks": checks}, indent=1))
    print("\n".join(f"  {'PASS' if o else 'FAIL'}  {l}  {d}" for l, o, d in checks))
    print(f"[qc] {'PASS' if ok else 'FAIL'}")


def contact_sheets(ep, per=20):
    """Contact sheets of all keyframes for the visual review pass."""
    shots = [s for s in ep.shots if s.get("img") and ep.p("images", f"{s['id']}.jpg").exists()]
    out = []
    for n in range(0, len(shots), per):
        sheet = Image.new("RGB", (5 * 384, 4 * 232), (0, 0, 0))
        for i, s in enumerate(shots[n:n + per]):
            im = Image.open(ep.p("images", f"{s['id']}.jpg")).resize((384, 216))
            sheet.paste(im, ((i % 5) * 384, (i // 5) * 232))
            from PIL import ImageDraw
            ImageDraw.Draw(sheet).text(((i % 5) * 384 + 4, (i // 5) * 232 + 217), f"{s['id']} {s['scene']}", fill=(255, 200, 0))
        p = ep.p("build", f"contact_{n // per + 1:02d}.jpg")
        sheet.save(p, quality=80); out.append(p)
    return out
