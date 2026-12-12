"""Provider registry. Every provider family has one tiny interface, so a model
can be swapped in studio.yaml without touching the pipeline.

  tts    : synth(text, voice: dict) -> (float32 mono samples, sample_rate)
  image  : generate(prompt, negative, seed, width=None, height=None) -> PIL.Image
  motion : render(shot_job: dict) -> None   (writes job["out"], a silent mp4)
"""
import importlib

REGISTRY = {
    "tts": {"kokoro": "tts_kokoro:KokoroTTS", "elevenlabs": "tts_elevenlabs:ElevenLabsTTS"},
    "image": {"openvino_sdxl": "image_openvino:OpenVinoImage"},
    "motion": {"parallax": "motion_parallax:ParallaxMotion", "external": "motion_external:ExternalVideo"},
}


class NotConfigured(RuntimeError):
    """Raised when a provider needs a credential or paid service that is missing."""


def get(kind, cfg, name=None):
    name = name or cfg["providers"][kind]
    mod, cls = REGISTRY[kind][name].split(":")
    klass = getattr(importlib.import_module(f"studio.providers.{mod}"), cls)
    return klass(cfg, cfg.get(kind, {}).get(name, {}))
