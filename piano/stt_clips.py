"""usage: python3 stt_clips.py <audio or video> [more files...]
Word by word transcription with confidence (faster-whisper «small», more reliable than stt_local.py's base model).
Use it on single lines to catch words the TTS mispronounces (chanclas #160: «gilipollas» came out as «filipollas»; a new take fixed it)."""
import subprocess, sys
import numpy as np
from faster_whisper import WhisperModel
m = WhisperModel('small', device='cpu', compute_type='int8')
for f in sys.argv[1:]:
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', '16000', '-f', 's16le', '-'], capture_output=True, check=True).stdout
    segs, _ = m.transcribe(np.frombuffer(raw, np.int16).astype(np.float32) / 32768, language='es', beam_size=5, word_timestamps=True)
    print(f, ' '.join(f'{w.word.strip()}({w.probability:.2f})' for s in segs for w in s.words))
