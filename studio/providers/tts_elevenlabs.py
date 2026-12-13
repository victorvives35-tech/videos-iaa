"""ElevenLabs TTS. Enable with `providers.tts: elevenlabs` and ELEVENLABS_API_KEY.
Voice ids live in series/bible.yaml (voices.<speaker>.elevenlabs.voice_id)."""
import json, os, urllib.request
import numpy as np
from studio.providers import NotConfigured

SR = 24000


class ElevenLabsTTS:
    name = "elevenlabs"

    def __init__(self, cfg, opts):
        self.opts = opts
        self.key = os.environ.get(opts.get("api_key_env", "ELEVENLABS_API_KEY"))
        if not self.key:
            raise NotConfigured("Set ELEVENLABS_API_KEY to use the ElevenLabs voice provider.")

    def synth(self, text, voice):
        url = f"https://api.elevenlabs.io/v1/text-to-speech/{voice['voice_id']}?output_format=pcm_24000"
        body = {"text": text, "model_id": self.opts.get("model", "eleven_multilingual_v2"),
                "voice_settings": {"stability": voice.get("stability", 0.45),
                                   "similarity_boost": voice.get("similarity", 0.8),
                                   "style": voice.get("style", 0.3)}}
        req = urllib.request.Request(url, json.dumps(body).encode(),
                                     {"xi-api-key": self.key, "Content-Type": "application/json"})
        with urllib.request.urlopen(req, timeout=120) as r:
            pcm = np.frombuffer(r.read(), dtype="<i2")
        audio = pcm.astype(np.float32) / 32768.0
        return audio, SR, [(text, 0.0, len(audio) / SR)]
