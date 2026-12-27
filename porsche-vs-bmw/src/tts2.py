import json,urllib.request,base64,re,subprocess
L=["[dramatic] Este BMW se acaba de picar... con el Porsche equivocado.","[calm] Vas solo por la Autobahn. Sin límite. Y de repente...","[tense] ¡ráfagas! Pegado a tu parachoques.","[tense] Se pone a tu lado... y no te adelanta.","[whispers] Cristales negros. No ves quién conduce.","[intense] Reduce una marcha... y te provoca.","[excited] ¡Acelera! ¡Frena! Te está buscando. Y tú llevas seiscientos cincuenta caballos bajo el pie.","[urgent] Pero tu carril se acaba. ¡Solo cabe uno!","[confident] Opción A: ¡pisas a fondo!","[calm] Opción B: frenas... y le dejas ganar.","[intense] Tienes tres segundos. ¿A... o B?"]
T='\n'.join(L)
for s in(1,2,3):
    b=json.dumps(dict(text=T,model_id='eleven_v3',language_code='es',seed=s,voice_settings=dict(stability=.4,similarity_boost=.8,speed=1.15))).encode()
    d=json.load(urllib.request.urlopen(urllib.request.Request('https://api.elevenlabs.io/v1/text-to-speech/9iaRiYAiGlZImkI1Ruyh/with-timestamps?output_format=mp3_44100_192',b,{'Content-Type':'application/json'})))
    open(f'audio/v{s}.mp3','wb').write(base64.b64decode(d['audio_base64']));a=d['alignment'];c=''.join(a['characters']);p=0;o=[]
    for l in L:
        i=c.find(l,p);o.append((a['character_start_times_seconds'][i+l.find(']')+1],a['character_end_times_seconds'][i+len(l)-1],l));p=i+len(l)
    json.dump(dict(lines=o,al=a),open(f'audio/v{s}.json','w'));print(s,[round(x[0],2) for x in o],round(o[-1][1],2))
    r=subprocess.run(['curl','-s','https://api.elevenlabs.io/v1/speech-to-text','-F',f'file=@audio/v{s}.mp3','-F','model_id=scribe_v1','-F','language_code=es'],capture_output=True,text=True);j=json.loads(r.stdout);json.dump(j,open(f'audio/v{s}.stt.json','w'));print(j.get('text',r.stdout[:300]))
    print(subprocess.run(f"ffmpeg -i audio/v{s}.mp3 -af ebur128 -f null - 2>&1 | grep -E 'I:|LRA:' | tail -2",shell=True,capture_output=True,text=True).stdout)
