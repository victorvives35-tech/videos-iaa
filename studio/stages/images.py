"""Stage: one keyframe per storyboard shot (+ reference sheets and thumbnails)."""
from studio import providers
from studio.project import sha


def _jobs(ep):
    for s in ep.shots:
        if s.get("card") or s.get("reuse"):
            continue
        prompt, neg = ep.image_prompt(s)
        yield f"img/{s['id']}", ep.p("images", f"{s['id']}.jpg"), prompt, neg, s.get("seed", 1000 + int(s["id"]))
    for kind in ("characters", "locations"):
        for name, ref in (ep.data.get("refs", {}).get(kind) or {}).items():
            prompt = ep.styled(ref)
            yield f"ref/{name}", ep.p("refs", kind, f"{name}.jpg"), prompt, ep.bible["negative"], 77
    for i, t in enumerate(ep.data.get("packaging", {}).get("thumbnails", []), 1):
        prompt = ep.styled(t['img'], 'thumbnail')
        yield f"thumb/{i}", ep.p("thumbnails", f"concept_{i}_bg.jpg"), prompt, ep.bible["negative"], t.get("seed", 500 + i)


def run(ep, only=None):
    jobs = [j for j in _jobs(ep) if not only or j[0] in only or j[0].split("/")[0] in only]
    todo = [j for j in jobs if not ep.done(j[0], sha(j[2], j[3], j[4], ep.cfg["image"]), j[1])]
    print(f"[images] {len(jobs)} assets, {len(todo)} to generate")
    if not todo:
        return
    gen = providers.get("image", ep.cfg)
    for n, (key, out, prompt, neg, seed) in enumerate(todo, 1):
        try:
            gen.generate(prompt, neg, seed).save(out, quality=93)
            ep.mark(key, sha(prompt, neg, seed, ep.cfg["image"]))
            print(f"[images] {n}/{len(todo)} {key}", flush=True)
        except Exception as e:  # keep going; failures are logged and retried next run
            ep.log_failure("images", key, e)
