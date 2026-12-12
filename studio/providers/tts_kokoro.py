"""Local neural TTS (Kokoro-82M, ONNX, CPU). Free, no API key."""
import re
from pathlib import Path
import numpy as np
from studio.project import fetch_model

SR = 24000


class KokoroTTS:
    name = "kokoro"

    def __init__(self, cfg, opts):
        import onnxruntime as ort
        from kokoro_onnx.tokenizer import Tokenizer
        self.root = Path(fetch_model(cfg, opts["repo"], ["onnx/model.onnx", "voices/*.bin"]))
        self.tok = Tokenizer()
        self.sess = ort.InferenceSession(str(self.root / "onnx" / "model.onnx"))
        self._voices = {}

    def _voice(self, name):
        if name not in self._voices:
            self._voices[name] = np.fromfile(self.root / "voices" / f"{name}.bin", dtype=np.float32).reshape(-1, 1, 256)
        return self._voices[name]

    def synth(self, text, voice):
        """voice: {voice: am_michael, speed: 0.94}. Returns (mono float32, sample_rate)."""
        style, out = self._voice(voice["voice"]), []
        for sentence in re.split(r"(?<=[.!?…])\s+", text.strip()):
            if not re.search(r"\w", sentence):
                out.append(np.zeros(int(0.35 * SR), np.float32))  # a bare "..." is a beat
                continue
            ids = self.tok.tokenize(self.tok.phonemize(sentence))[:500]
            audio = self.sess.run(None, {"input_ids": np.array([[0, *ids, 0]], dtype=np.int64),
                                         "style": style[len(ids)],
                                         "speed": np.array([voice.get("speed", 1.0)], dtype=np.float32)})[0].squeeze()
            out += [_trim(audio), np.zeros(int(0.22 * SR), np.float32)]
        return np.concatenate(out[:-1] if len(out) > 1 else out), SR


def _trim(a, thresh=0.01, pad=int(0.04 * SR)):
    idx = np.where(np.abs(a) > thresh)[0]
    return a if not len(idx) else a[max(0, idx[0] - pad): idx[-1] + pad]
