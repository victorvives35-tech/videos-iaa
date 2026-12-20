import json,urllib.request,os,sys
S={
 'pop':('cartoon bubble pop, short, clean',0.5),
 'swish':('fast soft whoosh transition, short',0.6),
 'whoosh':('cinematic whoosh swoosh transition',1.0),
 'ding':('bright positive notification ding chime',1.0),
 'success':('short triumphant success jingle, cartoon, game win',2.0),
 'water_rise':('gentle river flowing water ambience',5.0),
 'water_fill':('water hose filling a room, splashing pouring water',4.0),
 'water_rush':('massive flood water rushing in, torrent',4.0),
 'laugh':('group of men laughing mockingly, cartoon style',2.5),
 'rumble':('low deep pressure rumble, ground creaking under stress',3.0),
 'crack':('concrete wall cracking loudly',1.5),
 'collapse':('concrete wall collapsing, heavy crash with debris',2.5),
 'mud':('thick mud pouring and sloshing',3.0),
 'pump':('small electric water pump running',3.0),
 'footsteps':('heavy military boots walking on wooden floor indoors',3.0),
 'door':('wooden door opening creak',1.5),
 'creak':('old wooden floorboard creak, single loud creak',1.2),
 'truck':('military trucks driving away, engine fading',3.5),
 'heartbeat':('tense heartbeat thumping, suspense',3.0),
 'ladder':('pulling up a wooden folding attic ladder, hatch closing thud',2.0),
 'wind':('cold wind howling in an attic',4.0),
 'fire':('crackling fireplace fire',4.0),
 'knock':('knocking on a brick wall, tapping wall three times',1.5),
 'bricks':('stacking bricks, masonry construction, trowel',2.5),
 'slide':('stone panel sliding open, secret door',1.5),
 'horn':('car horn honk, short',1.0),
 'traffic':('busy city traffic ambience, cars passing',5.0),
 'brakes':('car tires screeching to a stop',1.5),
 'build':('fast construction sounds, hammering and machinery, cartoon',2.0),
 'cars_fast':('cars zooming past quickly on a highway',3.0),
 'cheer':('small crowd cheering and clapping',3.0),
 'thud':('deep cinematic impact boom',1.5),
}
only=sys.argv[1:] 
for k,(txt,d) in S.items():
    f=f'sfx/{k}.mp3'
    if os.path.exists(f) or (only and k not in only): continue
    b=json.dumps({"text":txt,"duration_seconds":max(0.5,d),"prompt_influence":0.5}).encode()
    r=urllib.request.Request("https://api.elevenlabs.io/v1/sound-generation",b,{"Content-Type":"application/json","xi-api-key":"dummy"})
    try:
        open(f,'wb').write(urllib.request.urlopen(r,timeout=120).read()); print('ok',k)
    except Exception as e: print('ERR',k,e, getattr(e,'read',lambda:b'')()[:300])
