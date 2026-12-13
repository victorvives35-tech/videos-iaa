"""Stage: one keyframe per storyboard shot (+ reference sheets and thumbnails)."""
from studio import providers
from studio.project import sha


def _jobs(ep):
    seen = set()
    for kind in ("characters", "locations"):   # references first: shots may be anchored to them
        for name, ref in (ep.data.get("refs", {}).get(kind) or {}).items():
            yield f"ref/{name}", ep.p("refs", kind, f"{name}.jpg"), ep.styled(ref), ep.bible["negative"], 11, None, None
    for s in ep.shots:
        if s.get("card") or s.get("src"):
            continue
        out = ep.image_file(s)
        if out in seen:
            continue
        seen.add(out)
        prompt, neg = ep.image_prompt(s)
        ref = ep.p("refs", "characters", f"{s['ref']}.jpg") if s.get("ref") else None
        yield f"img/{out.stem}", out, prompt, neg, s.get("seed", 7), ref, s.get("strength", 0.78)
    for i, t in enumerate(ep.data.get("packaging", {}).get("thumbnails", []), 1):
        yield (f"thumb/{i}", ep.p("thumbnails", f"concept_{i}_bg.jpg"), ep.styled(t["img"], "thumbnail"),
               ep.bible["negative"], t.get("seed", 500 + i), None, None)


def run(ep, only=None):
    jobs = [j for j in _jobs(ep) if not only or j[0] in only or j[0].split("/")[0] in only]
    fp = lambda j: sha(j[2], j[3], j[4], str(j[5]), j[6], ep.cfg["image"])
    todo = [j for j in jobs if not ep.done(j[0], fp(j), j[1])]
    print(f"[images] {len(jobs)} assets, {len(todo)} to generate")
    if not todo:
        return
    todo.sort(key=lambda j: j[5] is not None)   # text-to-image first, then reference-anchored shots
    gen = providers.get("image", ep.cfg)
    for n, j in enumerate(todo, 1):
        key, out, prompt, neg, seed, ref, strength = j
        try:
            gen.generate(prompt, neg, seed, ref=ref, strength=strength).save(out, quality=93)
            ep.mark(key, fp(j))
            print(f"[images] {n}/{len(todo)} {key}", flush=True)
        except Exception as e:  # keep going; failures are logged and retried next run
            ep.log_failure("images", key, e)
