"""Config, episode loading, paths, checkpoints and failure logging."""
import hashlib, json, os, re, time
from pathlib import Path
import yaml

ROOT = Path(__file__).resolve().parent.parent
FOLDERS = ["research", "scripts", "storyboards", "refs/characters", "refs/locations",
           "images", "videos/clips", "voiceovers", "music", "sfx", "subtitles",
           "thumbnails", "exports", "build"]


def _expand_env(text):
    def sub(m):
        name, default = m.group(1), m.group(2) or ""
        return os.environ.get(name) or default
    return re.sub(r"\$\{(\w+)(?::-([^}]*))?\}", sub, text)


def load_config():
    cfg = yaml.safe_load(_expand_env((ROOT / "studio.yaml").read_text()))
    cfg["models_dir"] = str(Path(cfg["models_dir"]).expanduser())
    return cfg


def sha(*parts):
    return hashlib.sha1(json.dumps(parts, sort_keys=True, default=str).encode()).hexdigest()[:16]


class Episode:
    """One episode folder: episode.yaml + all of its assets."""

    def __init__(self, path):
        self.dir = Path(path).resolve()
        self.cfg = load_config()
        self.data = yaml.safe_load((self.dir / "episode.yaml").read_text())
        self.bible = yaml.safe_load((ROOT / "series" / "bible.yaml").read_text())
        for f in FOLDERS:
            (self.dir / f).mkdir(parents=True, exist_ok=True)
        self.tokens = dict(self.bible.get("tokens", {}))
        self.tokens.update(self.data.get("tokens", {}))
        self.shots = self._flatten()
        self._manifest_path = self.dir / "build" / "manifest.json"
        self._manifest = json.loads(self._manifest_path.read_text()) if self._manifest_path.exists() else {}

    # ---- storyboard -------------------------------------------------
    def _flatten(self):
        shots, n = [], 0
        for sc in self.data["scenes"]:
            for i, raw in enumerate(sc["shots"]):
                n += 1
                s = dict(raw)
                s["id"] = f"{n:03d}"
                s["scene"] = sc["id"]
                s["first_in_scene"] = i == 0
                s["last_in_scene"] = i == len(sc["shots"]) - 1
                for k in ("music", "ambience", "act"):
                    s.setdefault(k, sc.get(k))
                say = [list(x) for x in s.get("say", [])]
                if s.get("n"):
                    say.insert(0, [self.bible["narrator"], s["n"]])
                s["say"] = say
                s["fx"] = list(s.get("fx", []))
                s["sfx"] = list(s.get("sfx", []))
                shots.append(s)
        keys = {s["key"]: s for s in shots if s.get("key")}
        for s in shots:
            if s.get("reuse"):  # reuse another shot's keyframe
                src = keys[s["reuse"]]
                for k in ("img", "src", "look", "seed", "ref", "strength"):
                    if k in src:
                        s.setdefault(k, src[k])
        return shots

    def expand(self, text):
        for _ in range(3):
            text = re.sub(r"\{(\w+)\}", lambda m: self.tokens.get(m.group(1), m.group(0)), text)
        return text

    def image_prompt(self, shot):
        look = shot.get("look", "film")
        style = self.bible["looks"][look]
        return self.styled(shot["img"], look), self.bible["negative"]

    def image_file(self, shot):
        """Keyframes are named by what they contain, so re-ordering shots never regenerates them."""
        if shot.get("src"):
            return self.p("images", f"{shot['src']}.jpg")
        prompt, neg = self.image_prompt(shot)
        return self.p("images", f"k_{sha(prompt, neg, shot.get('seed', 7), shot.get('ref'), shot.get('strength'))}.jpg")

    def styled(self, img, look="film"):
        lead = self.bible.get("look_lead", {}).get(look, "")
        return f"{lead}{self.expand(img)}, {self.bible['looks'][look]}"

    # ---- checkpoints -------------------------------------------------
    def done(self, key, fingerprint, *outputs):
        if self._manifest.get(key) != fingerprint and self._manifest_path.exists():
            self._manifest = json.loads(self._manifest_path.read_text())  # another stage may have written
        return self._manifest.get(key) == fingerprint and all(Path(o).exists() for o in outputs)

    def mark(self, key, fingerprint):
        """Record a finished asset. Safe when several stages run at the same time."""
        import fcntl
        with open(self._manifest_path.with_suffix(".lock"), "w") as lock:
            fcntl.flock(lock, fcntl.LOCK_EX)
            if self._manifest_path.exists():
                self._manifest = json.loads(self._manifest_path.read_text())
            self._manifest[key] = fingerprint
            tmp = self._manifest_path.with_suffix(".tmp")
            tmp.write_text(json.dumps(self._manifest, indent=0, sort_keys=True))
            tmp.replace(self._manifest_path)

    def log_failure(self, stage, key, err):
        with open(self.dir / "build" / "failures.log", "a") as f:
            f.write(f"{time.strftime('%F %T')}\t{stage}\t{key}\t{err!r}\n")
        print(f"  !! {stage} {key}: {err}")

    def p(self, *parts):
        return self.dir.joinpath(*parts)


def fetch_model(cfg, repo, patterns=None):
    """Download a Hugging Face repo once into models_dir and return its path."""
    from huggingface_hub import snapshot_download
    local = Path(cfg["models_dir"]) / repo.split("/")[-1]
    return snapshot_download(repo, local_dir=str(local), allow_patterns=patterns)
