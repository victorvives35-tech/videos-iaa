import json, urllib.request, sys, concurrent.futures as cf
jobs={
 "bgm":("Playful quirky cartoon background music, pizzicato strings and ukulele, light bouncy comedic loop, no vocals",16,0.5),
 "snap":("Thick rope creaking under tension then snapping loudly",1.5,0.6),
 "fall":("Cartoon falling whistle, long descending slide whistle",5,0.5),
 "crash":("Grand piano smashing onto pavement, heavy wooden crash with loud dissonant piano strings chord ringing, debris",3,0.6),
 "pop":("Short soft bubbly UI pop sound",0.5,0.5),
 "whoosh":("Fast air whoosh rushing past",1.2,0.5),
}
def run(k):
    t,d,inf=jobs[k]
    body=json.dumps({"text":t,"duration_seconds":d,"prompt_influence":inf}).encode()
    r=urllib.request.Request("https://api.elevenlabs.io/v1/sound-generation?output_format=mp3_44100_128",data=body,headers={"Content-Type":"application/json","xi-api-key":"dummy"})
    open(f"sfx/{k}.mp3","wb").write(urllib.request.urlopen(r,timeout=180).read());return k
with cf.ThreadPoolExecutor(6) as ex:
    for k in ex.map(run,jobs): print("ok",k)
