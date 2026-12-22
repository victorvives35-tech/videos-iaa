"""Generate the narration, one take per beat, with character-level timestamps (ElevenLabs).
   python3 script/tts.py [beatId ...]      (no ids = every beat that is missing or whose text changed)
"""
import json, base64, subprocess, os, sys, hashlib, time
from concurrent.futures import ThreadPoolExecutor
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import filmcfg as FC   # FILM=2 … selects another film
S = json.load(open(f"{ROOT}/{FC.SCRIPT}"))
V = S["voice"]; OUT = f"{ROOT}/{FC.NARR}"
beats = [b for s in S["sections"] for b in s["beats"]]

def words_from(chars, st, en):
    words = []; i = 0
    while i < len(chars):
        if chars[i].isspace(): i += 1; continue
        j = i
        while j < len(chars) and not chars[j].isspace(): j += 1
        words.append({"w": "".join(chars[i:j]), "s": round(st[i], 3), "e": round(en[j - 1], 3)})
        i = j
    return words

def gen(k, force=False, seed=None):
    b = beats[k]; bid = b["id"]; text = b["text"]
    jf, mf = f"{OUT}/b{bid}.json", f"{OUT}/b{bid}.mp3"
    h = hashlib.sha1(text.encode()).hexdigest()[:12]
    if "reuse" in b:
        src = f"{ROOT}/{b['reuse']}"
        d = json.load(open(src + "_words.json"))
        subprocess.run(["cp", src + ".mp3", mf], check=True)
        json.dump({"id": bid, "hash": h, "text": text, "duration": d["duration"], "words": d["words"]}, open(jf, "w"), indent=0)
        return bid, "reused", d["duration"]
    if not force and os.path.exists(jf) and os.path.exists(mf) and json.load(open(jf)).get("hash") == h:
        return bid, "cached", json.load(open(jf))["duration"]
    body = {"text": text, "model_id": V["model"], "voice_settings": {"stability": V["stability"], "similarity_boost": V["similarity_boost"]}}
    if k > 0: body["previous_text"] = beats[k - 1]["text"][-400:]
    if k + 1 < len(beats): body["next_text"] = beats[k + 1]["text"][:300]
    if seed is not None: body["seed"] = seed
    for attempt in range(4):
        r = subprocess.run(["curl", "-sS", "-m", "240", "-X", "POST",
                            f"https://api.elevenlabs.io/v1/text-to-speech/{V['id']}/with-timestamps?output_format=mp3_44100_192",
                            "-H", "xi-api-key: dummy", "-H", "Content-Type: application/json", "--data-binary", "@-"],
                           input=json.dumps(body).encode(), capture_output=True)
        try: d = json.loads(r.stdout)
        except Exception: d = {"error": r.stdout[:300].decode(errors="replace") + r.stderr[:300].decode(errors="replace")}
        if "audio_base64" in d: break
        msg = json.dumps(d)[:500]
        if ("previous_text" in msg or "next_text" in msg) and "previous_text" in body:
            body.pop("previous_text", None); body.pop("next_text", None); continue
        print(bid, "retry", attempt, msg, flush=True); time.sleep(3 + 4 * attempt)
    else:
        return bid, "FAILED", 0
    al = d["alignment"]; chars, st, en = al["characters"], al["character_start_times_seconds"], al["character_end_times_seconds"]
    if "".join(chars) != text: print(bid, "WARNING alignment text differs:", repr("".join(chars))[:200], flush=True)
    open(mf, "wb").write(base64.b64decode(d["audio_base64"]))
    json.dump({"id": bid, "hash": h, "text": text, "duration": round(en[-1], 3), "ctx": "previous_text" in body, "words": words_from(chars, st, en)}, open(jf, "w"), indent=0)
    return bid, "new", en[-1]

if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    ids = [a for a in sys.argv[1:] if not a.startswith("-")]; force = bool(ids)
    ks = [k for k, b in enumerate(beats) if not ids or b["id"] in ids]
    with ThreadPoolExecutor(3) as ex:
        for bid, status, dur in ex.map(lambda k: gen(k, force), ks):
            print(f"{bid:5s} {status:7s} {dur:6.2f}s", flush=True)
