"""Run the whole channel pipeline once: trend -> research -> script -> voice -> video -> upload."""
import argparse
import json
from datetime import datetime, timezone
from pathlib import Path

from . import config, render, trends, tts, upload, visuals, writer


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--script", type=Path, help="use this script JSON instead of finding a trend and writing one")
    ap.add_argument("--out", type=Path, default=config.ROOT / "out")
    ap.add_argument("--no-upload", action="store_true", help="make the video but do not publish it")
    args = ap.parse_args()
    out, work = args.out, args.out / "work"
    work.mkdir(parents=True, exist_ok=True)
    history = json.loads(config.HISTORY_FILE.read_text()) if config.HISTORY_FILE.exists() else []

    if args.script:
        script = json.loads(args.script.read_text())
    else:
        print("1/6 Finding what is trending...")
        candidates = trends.find_trending()
        print(f"  {len(candidates)} candidates from the YouTube API")
        (out / "candidates.json").write_text(json.dumps(candidates, indent=1))
        print("2/6 Choosing a topic and researching it...")
        brief = writer.research(candidates, history)
        (out / "brief.md").write_text(brief)
        print("3/6 Writing the script...")
        script = writer.write_script(brief)
    (out / "script.json").write_text(json.dumps(script, indent=1, ensure_ascii=False))
    words = sum(len(s["narration"].split()) for c in script["chapters"] for s in c["scenes"])
    print(f"  \"{script['title']}\" - {words} words")

    print("4/6 Recording the narration...")
    scenes = tts.narrate(script, work / "audio")
    print("5/6 Rendering the video...")
    visuals.prepare(scenes, work)
    video = out / "video.mp4"
    chapters = render.render(scenes, work, video)
    thumb = visuals.make_thumbnail(script, out / "thumbnail.jpg")
    (out / "description.txt").write_text(upload.build_description(script, chapters))
    minutes = sum(s["duration"] for s in scenes) / 60
    print(f"  {video} ({minutes:.1f} min)")

    video_id = None
    if args.no_upload or not upload.configured():
        print("6/6 Upload skipped" + ("" if args.no_upload else ": YouTube credentials are not set"))
    else:
        print("6/6 Uploading to YouTube...")
        video_id = upload.upload(video, thumb, script, chapters)
        print(f"  https://youtu.be/{video_id}")

    if not args.script:  # only auto-chosen topics count as covered
        history.append({
            "date": datetime.now(timezone.utc).strftime("%Y-%m-%d"),
            "topic": script["topic"],
            "title": script["title"],
            "video_id": video_id,
            "minutes": round(minutes, 1),
        })
        config.HISTORY_FILE.write_text(json.dumps(history, indent=1, ensure_ascii=False) + "\n")


if __name__ == "__main__":
    main()
