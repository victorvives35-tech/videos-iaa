"""All settings come from environment variables so the GitHub Action can drive them."""
import os
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def env(name: str, default: str = "") -> str:
    return os.environ.get(name, "").strip() or default


# --- Channel identity -------------------------------------------------------
CHANNEL_NICHE = env(
    "CHANNEL_NICHE",
    "science, space, technology and 'how the world works' explainers for a curious general audience",
)
NICHE_QUERIES = [q.strip() for q in env("NICHE_QUERIES", "science explained,space news,technology explained").split(",") if q.strip()]
TARGET_MINUTES = float(env("TARGET_MINUTES", "10"))
TREND_DAYS = int(env("TREND_DAYS", "5"))
REGION = env("YT_REGION", "US")

# --- Script writing (Claude) ------------------------------------------------
CLAUDE_MODEL = env("CLAUDE_MODEL", "claude-opus-5-5")

# --- Voice (Kokoro, open source, runs locally on CPU) -----------------------
VOICE = env("VOICE", "am_michael")
VOICE_SPEED = float(env("VOICE_SPEED", "1.0"))
MODELS_DIR = Path(env("MODELS_DIR", str(ROOT / "models")))
MODEL_URLS = {
    "kokoro-v1.0.onnx": "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/kokoro-v1.0.onnx",
    "voices-v1.0.bin": "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/voices-v1.0.bin",
}

# --- Visuals ----------------------------------------------------------------
PEXELS_API_KEY = env("PEXELS_API_KEY")
WIDTH, HEIGHT, FPS = 1920, 1080, 30

# --- YouTube ----------------------------------------------------------------
YOUTUBE_API_KEY = env("YOUTUBE_API_KEY")
YT_CLIENT_ID = env("YT_CLIENT_ID")
YT_CLIENT_SECRET = env("YT_CLIENT_SECRET")
YT_REFRESH_TOKEN = env("YT_REFRESH_TOKEN")
YT_PRIVACY = env("YT_PRIVACY", "public")
YT_CATEGORY = env("YT_CATEGORY", "28")  # 28 = Science & Technology, 27 = Education

HISTORY_FILE = ROOT / "data" / "history.json"
