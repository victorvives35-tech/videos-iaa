"""Stage: assemble clips + mix into the master export, then a light review copy."""
import subprocess
from studio.project import sha
from studio.stages import timeline


def _ff(*args):
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", *args], check=True)


def run(ep):
    tl = timeline.load(ep)
    clips = [ep.p("videos", "clips", f"{s['id']}.mp4") for s in tl["shots"]]
    missing = [c.name for c in clips if not c.exists()]
    if missing:
        raise SystemExit(f"[edit] cannot assemble, missing clips: {missing}")
    name = f"{ep.data['id']}_{ep.data['slug']}"
    master, review = ep.p("exports", f"{name}_master.mp4"), ep.p("exports", f"{name}_review.mp4")
    fp = sha([(c.name, c.stat().st_mtime) for c in clips], ep.p("build", "mix.wav").stat().st_mtime)
    if ep.done("edit/master", fp, master, review):
        print("[edit] up to date"); return
    lst = ep.p("build", "concat.txt")
    lst.write_text("".join(f"file '{c}'\n" for c in clips))
    lufs = ep.cfg["audio"]["loudness_lufs"]
    _ff("-f", "concat", "-safe", "0", "-i", str(lst), "-i", str(ep.p("build", "mix.wav")),
        "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-af", f"loudnorm=I={lufs}:TP=-1.5:LRA=11",
        "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-shortest", "-movflags", "+faststart",
        "-metadata", f"title={ep.data['title']}", str(master))
    # review copy: same picture at a bitrate small enough to keep in git / send around
    _ff("-i", str(master), "-c:v", "libx264", "-preset", "slow", "-crf", "27", "-maxrate", "800k", "-bufsize", "3200k",
        "-vf", "scale=1280:720", "-c:a", "aac", "-b:a", "96k", "-movflags", "+faststart", str(review))
    ep.mark("edit/master", fp)
    print(f"[edit] master: {master.stat().st_size / 1e6:.0f} MB, review copy: {review.stat().st_size / 1e6:.0f} MB")
