"""Local SDXL image generation on CPU through OpenVINO GenAI (no API cost)."""
import gc
from pathlib import Path
from PIL import Image
from studio.project import fetch_model


class OpenVinoImage:
    def __init__(self, cfg, opts):
        import openvino_genai as genai
        self.opts = opts
        path = Path(fetch_model(cfg, opts["repo"]))
        self._ensure_tokenizers(path)
        self.path, self.i2i, self.pipe = str(path), None, None   # only one pipeline in memory at a time

    @staticmethod
    def _ensure_tokenizers(path):
        """optimum exports lack the OpenVINO tokenizer graphs; build them once."""
        for name in ("tokenizer", "tokenizer_2"):
            d = path / name
            if d.is_dir() and not (d / "openvino_tokenizer.xml").exists():
                import openvino as ov
                from transformers import CLIPTokenizer
                from openvino_tokenizers import convert_tokenizer
                ov.save_model(convert_tokenizer(CLIPTokenizer.from_pretrained(str(d))),
                              str(d / "openvino_tokenizer.xml"))

    def generate(self, prompt, negative, seed, width=None, height=None, ref=None, strength=0.78):
        """ref: optional reference image path -> image-to-image, keeps a character on-model."""
        o = self.opts
        if ref:
            import numpy as np, openvino as ov, openvino_genai as genai
            if self.i2i is None:
                self.pipe = None
                gc.collect()
                self.i2i = genai.Image2ImagePipeline(self.path, "CPU")
            src = np.asarray(Image.open(ref).convert("RGB").resize((o["width"], o["height"])))
            res = self.i2i.generate(prompt, ov.Tensor(src[None]), negative_prompt=negative, rng_seed=int(seed),
                                    strength=strength, num_inference_steps=int(round(o["steps"] / strength)) + 1,
                                    guidance_scale=o["guidance"])
        else:
            if self.pipe is None:
                import openvino_genai as genai
                self.i2i = None
                gc.collect()
                self.pipe = genai.Text2ImagePipeline(self.path, "CPU")
            res = self.pipe.generate(prompt, negative_prompt=negative, rng_seed=int(seed),
                                     width=width or o["width"], height=height or o["height"],
                                     num_inference_steps=o["steps"], guidance_scale=o["guidance"])
        return Image.fromarray(res.data[0])
