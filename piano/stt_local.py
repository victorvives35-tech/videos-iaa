"""usage: python3 stt_local.py <video-or-audio>  -> Spanish transcript (local faster-whisper, no API needed)"""
import sys, subprocess, numpy as np
from faster_whisper import WhisperModel
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', sys.argv[1], '-ac', '1', '-ar', '16000', '-f', 's16le', '-'], capture_output=True, check=True).stdout
a = np.frombuffer(raw, np.int16).astype(np.float32) / 32768
segs, _ = WhisperModel("base", device="cpu", compute_type="int8").transcribe(a, language="es", beam_size=1)
print(" ".join(s.text.strip() for s in segs))
