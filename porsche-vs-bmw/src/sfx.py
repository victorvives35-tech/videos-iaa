import json,urllib.request,concurrent.futures as c
S=dict(
 porsche=("Porsche 911 Turbo flat-six engine at steady high rpm highway cruise, exterior onboard recording, no music",10,.6),
 wind=("Fast highway wind rush and tire roar at 180 km/h, seamless ambience",10,.6),
 pass_=("Sports car approaching fast from behind and pulling alongside, inline-six engine, doppler whoosh",4,.6),
 downshift=("BMW M4 aggressive downshift rev blip with loud exhaust pops and crackles backfire",3,.7),
 rev=("BMW M4 hard acceleration pull, loud exhaust, inline-six turbo, close",3.5,.7),
 brake=("Sports car hard braking at high speed, short tire chirp",1.5,.7),
 porschefull=("Porsche 911 Turbo S full throttle acceleration, turbo whistle and flat-six howl, close exterior",4,.7),
 flash=("Short electric relay double click, car headlight flash, with subtle whoosh hit",1,.6),
 riser=("Cinematic tension riser building to sudden stop, 4 seconds",4,.6),
 boom=("Deep cinematic sub bass impact hit, trailer boom",2.5,.7),
 whoosh=("Fast cinematic transition whoosh, short",1,.7),
 tick=("Single loud clock tick, dramatic, deep, close, dry",.6,.8),
 heart=("Slow tense heartbeat, deep, two beats",2.5,.7))
def g(k):
    t,d,p=S[k];b=json.dumps(dict(text=t,duration_seconds=d,prompt_influence=p)).encode()
    try:open(f'sfx/{k}.mp3','wb').write(urllib.request.urlopen(urllib.request.Request('https://api.elevenlabs.io/v1/sound-generation?output_format=mp3_44100_192',b,{'Content-Type':'application/json'})).read());return k,'ok'
    except urllib.error.HTTPError as e:return k,e.read()[:200]
print(list(c.ThreadPoolExecutor(4).map(g,S)))
b=json.dumps(dict(prompt="Dark tense phonk-influenced cinematic trap instrumental, 140 bpm, deep 808 bass, ticking hi-hats, ominous synth pulse, building tension the whole way, starts immediately with a hit, no vocals, night street racing thriller",music_length_ms=30000)).encode()
try:open('sfx/music.mp3','wb').write(urllib.request.urlopen(urllib.request.Request('https://api.elevenlabs.io/v1/music?output_format=mp3_44100_192',b,{'Content-Type':'application/json'})).read());print('music')
except urllib.error.HTTPError as e:print(e.read()[:400])
