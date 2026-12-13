"""Stage: animate every shot into a silent clip (parallel, resumable)."""
from multiprocessing import Pool
from studio import providers
from studio.project import sha
from studio.stages import timeline

_engine = None
REV = {"rule": 2, "dur": 3}  # "dur" is on every job: bump it to re-render everything  # bump to force a re-render of shots using a changed feature


def _work(args):
    global _engine
    cfg, job = args
    try:
        if _engine is None:
            _engine = providers.get("motion", cfg)
        _engine.render(job)
        return job["key"], job["fp"], None
    except Exception as e:
        return job["key"], job["fp"], repr(e)


def jobs(ep):
    tl = {s["id"]: s for s in timeline.load(ep)["shots"]}
    subs = timeline.load(ep)["subtitles"]
    out = []
    for i, s in enumerate(ep.shots):
        t = tl[s["id"]]
        img = ep.image_file(s) if not s.get("card") else ep.p("images", "none.jpg")
        prev = ep.shots[i - 1] if i and s.get("dissolve") and not ep.shots[i - 1].get("card") else None
        job = {"key": f"clip/{s['id']}", "out": str(ep.p("videos", "clips", f"{s['id']}.mp4")), "index": i,
               "image": str(img), "dur": t["dur"], "cam": s.get("cam"), "fx": s["fx"], "look": s.get("look", "film"),
               "stamp": s.get("stamp"), "rule": s.get("rule"), "text": s.get("text"), "card": s.get("card"),
               "card_title": ep.data.get("card_title", ""), "next_job": ep.data.get("next_job", ""), "seed": i,
               "fade_in": s.get("fade_in", 0.4 if s["first_in_scene"] else 0),
               "fade_out": s.get("fade_out", 0.4 if s["last_in_scene"] else 0),
               "dissolve": s.get("dissolve"), "prev_image": str(ep.image_file(prev)) if prev else None,
               "prev_look": prev.get("look", "film") if prev else None,
               "captions": [(c["start"] - t["start"], c["end"] - t["start"], c["text"]) for c in subs
                            if t["start"] <= c["start"] < t["start"] + t["dur"]]}
        if i == len(ep.shots) - 1:
            job["fade_out"] = 1.5
        mtime = img.stat().st_mtime if img.exists() else 0
        job["fp"] = sha({k: v for k, v in job.items() if k != "out"}, mtime, ep.cfg["video"],
                        *[f"{k}{v}" for k, v in REV.items() if job.get(k)])
        out.append(job)
    return out


def run(ep, only=None):
    todo = [j for j in jobs(ep) if (not only or j["key"] in only)
            and not ep.done(j["key"], j["fp"], j["out"])]
    missing = [j["key"] for j in todo if not j["card"] and not ep.p(j["image"]).exists()]
    if missing:
        print(f"[motion] waiting for keyframes: {missing[:6]}{'...' if len(missing) > 6 else ''}")
        todo = [j for j in todo if j["key"] not in missing]
    print(f"[motion] {len(todo)} clips to render")
    if not todo:
        return
    with Pool(ep.cfg["motion"]["parallax"].get("workers", 4)) as pool:
        for n, (key, fp, err) in enumerate(pool.imap_unordered(_work, [(ep.cfg, j) for j in todo]), 1):
            if err:
                ep.log_failure("motion", key, err)
            else:
                ep.mark(key, fp)
            if n % 10 == 0:
                print(f"[motion] {n}/{len(todo)}", flush=True)
