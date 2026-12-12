"""Local SDXL image generation on CPU through OpenVINO GenAI (no API cost)."""
from pathlib import Path
from PIL import Image
from studio.project import fetch_model


class OpenVinoImage:
    def __init__(self, cfg, opts):
        import openvino_genai as genai
        self.opts = opts
        path = Path(fetch_model(cfg, opts["repo"]))
        self._ensure_tokenizers(path)
        self.pipe = genai.Text2ImagePipeline(str(path), "CPU")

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

    def generate(self, prompt, negative, seed, width=None, height=None):
        o = self.opts
        res = self.pipe.generate(prompt, negative_prompt=negative, rng_seed=int(seed),
                                 width=width or o["width"], height=height or o["height"],
                                 num_inference_steps=o["steps"], guidance_scale=o["guidance"])
        return Image.fromarray(res.data[0])
