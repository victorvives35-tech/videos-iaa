import json,base64,sys,urllib.request,os
S=json.load(open('scripts/scripts.json'))
VOICE=sys.argv[2] if len(sys.argv)>2 else 'TX3LPaxmHKxFdv7VOQHJ'
for k in (sys.argv[1].split(',') if len(sys.argv)>1 and sys.argv[1]!='all' else S):
    body=json.dumps({"text":S[k]["text"],"model_id":"eleven_multilingual_v2",
      "voice_settings":{"stability":0.4,"similarity_boost":0.8,"style":0.35,"use_speaker_boost":True,"speed":1.08}}).encode()
    r=urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{VOICE}/with-timestamps?output_format=mp3_44100_192",body,{"Content-Type":"application/json","xi-api-key":"dummy"})
    d=json.load(urllib.request.urlopen(r,timeout=180))
    open(f'audio/{k}.mp3','wb').write(base64.b64decode(d['audio_base64']))
    a=d['alignment']; ch,st,en=a['characters'],a['character_start_times_seconds'],a['character_end_times_seconds']
    words=[];cur='';s=None
    for c,t0,t1 in zip(ch,st,en):
        if c.isspace():
            if cur: words.append({"w":cur,"s":s,"e":pe}); cur=''
            continue
        if not cur: s=t0
        cur+=c; pe=t1
    if cur: words.append({"w":cur,"s":s,"e":pe})
    json.dump(words,open(f'audio/{k}.words.json','w'))
    print(k,len(words),round(words[-1]['e'],1),'s')
