import json,urllib.request,base64,sys
T="""[dramatic] Este BMW acaba de picarse... con el Porsche equivocado.
[calm] Vas solo por la Autobahn. Sin límite de velocidad. Y de repente...
[tense] ¡ráfagas! Lo tienes pegado al parachoques.
Se abre. Se pone a tu lado... y no te adelanta.
[whispers] Cristales negros. No ves quién conduce.
[intense] Reduce una marcha... y te provoca.
[excited] Acelera. Frena. ¡Vuelve a acelerar! Te está picando. Y tú tienes seiscientos cincuenta caballos bajo el pie.
[urgent] Pero mira al frente: tu carril se acaba. ¡Solo cabe uno!
[confident] Opción A: pisas a fondo... y te metes delante.
[calm] Opción B: frenas... y le dejas ganar.
[intense] Tienes tres segundos. ¿A... o B?"""
for n,v in dict(antonio='9iaRiYAiGlZImkI1Ruyh',arconte='QtPMrakdgePQIUwOX7Ut').items():
    b=json.dumps(dict(text=T,model_id='eleven_v3',language_code='es',seed=7,voice_settings=dict(stability=.5,similarity_boost=.8,speed=1.08))).encode()
    r=urllib.request.Request(f'https://api.elevenlabs.io/v1/text-to-speech/{v}/with-timestamps?output_format=mp3_44100_192',b,{'Content-Type':'application/json'})
    try:d=json.load(urllib.request.urlopen(r))
    except urllib.error.HTTPError as e:print(n,e.read()[:300]);continue
    open(f'audio/{n}.mp3','wb').write(base64.b64decode(d['audio_base64']));json.dump(d['alignment'],open(f'audio/{n}.json','w'))
    a=d['alignment'];c=''.join(a['characters']);p=0;print(n,a['character_end_times_seconds'][-1])
    for l in T.split('\n'):
        i=c.find(l,p);print(round(a['character_start_times_seconds'][i],2),round(a['character_end_times_seconds'][i+len(l)-1],2),l[:50]);p=i+len(l)
