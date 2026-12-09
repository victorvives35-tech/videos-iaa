"""Narration with Kokoro, an open-source voice model that runs locally on CPU."""
import re
from pathlib import Path

import numpy as np
import requests
import soundfile as sf

from . import config

SENTENCE_GAP, SCENE_GAP, CHAPTER_GAP = 0.22, 0.45, 0.9
_engine = None


def _models() -> tuple[Path, Path]:
    config.MODELS_DIR.mkdir(parents=True, exist_ok=True)
    for name, url in config.MODEL_URLS.items():
        path = config.MODELS_DIR / name
        if not path.exists():
            print(f"Downloading voice model {name}...")
            with requests.get(url, stream=True, timeout=300) as r:
                r.raise_for_status()
                tmp = path.with_suffix(".part")
                with open(tmp, "wb") as f:
                    for chunk in r.iter_content(1 << 20):
                        f.write(chunk)
                tmp.rename(path)
    return config.MODELS_DIR / "kokoro-v1.0.onnx", config.MODELS_DIR / "voices-v1.0.bin"


def _speak(text: str) -> tuple[np.ndarray, int]:
    global _engine
    if _engine is None:
        from kokoro_onnx import Kokoro
        _engine = Kokoro(*map(str, _models()))
    samples, rate = _engine.create(text, voice=config.VOICE, speed=config.VOICE_SPEED, lang="en-us")
    return samples.astype(np.float32), rate


def split_sentences(text: str) -> list[str]:
    parts = re.split(r"(?<=[.!?])[\"')\]]*\s+(?=[A-Z0-9\"'(])", text.strip())
    return [p.strip() for p in parts if p.strip()]


def narrate(script: dict, out_dir: Path) -> list[dict]:
    """Synthesize every scene. Returns one entry per scene with its audio file and sentence timings."""
    out_dir.mkdir(parents=True, exist_ok=True)
    scenes = []
    for ci, chapter in enumerate(script["chapters"]):
        for si, scene in enumerate(chapter["scenes"]):
            last_in_chapter = si == len(chapter["scenes"]) - 1
            chunks, sentences, t, rate = [], [], 0.0, 24000
            for sentence in split_sentences(scene["narration"]):
                audio, rate = _speak(sentence)
                dur = len(audio) / rate
                sentences.append({"text": sentence, "start": t, "end": t + dur})
                gap = np.zeros(int(SENTENCE_GAP * rate), dtype=np.float32)
                chunks += [audio, gap]
                t += dur + SENTENCE_GAP
            tail = (CHAPTER_GAP if last_in_chapter else SCENE_GAP) - SENTENCE_GAP
            chunks.append(np.zeros(int(tail * rate), dtype=np.float32))
            audio = np.concatenate(chunks)
            wav = out_dir / f"scene_{len(scenes):03d}.wav"
            sf.write(wav, audio, rate)
            scenes.append({
                **scene,
                "index": len(scenes),
                "chapter": ci,
                "chapter_title": chapter["title"],
                "first_in_chapter": si == 0,
                "wav": wav,
                "duration": len(audio) / rate,
                "sentences": sentences,
            })
            print(f"  voice {len(scenes):3d}: {scenes[-1]['duration']:5.1f}s  {scene['on_screen_text']}")
    return scenes
