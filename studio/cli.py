"""python -m studio <stage|build> <episode_dir> [--only key ...]"""
import argparse, importlib
from studio.project import Episode

STAGES = ["docs", "voice", "images", "timeline", "motion", "audio", "edit", "package", "qc"]


def main():
    ap = argparse.ArgumentParser(description="IMPOSSIBLE JOBS production pipeline")
    ap.add_argument("stage", choices=STAGES + ["build"])
    ap.add_argument("episode")
    ap.add_argument("--only", nargs="*", help="limit to asset keys (e.g. img/012 thumb ref)")
    a = ap.parse_args()
    ep = Episode(a.episode)
    for st in (STAGES if a.stage == "build" else [a.stage]):
        mod = importlib.import_module(f"studio.stages.{st}")
        mod.run(ep, only=a.only) if a.only else mod.run(ep)


if __name__ == "__main__":
    main()
