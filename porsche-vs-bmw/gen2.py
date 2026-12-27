import json,urllib.request,base64
L=[("[curious]","Did that BMW just slow down to let you catch up?"),("[tense]","Watch his brake lights. One... two..."),("[amused]","Oh... he's playing with you."),
("[confident]","You're in the red GT3 RS. Five hundred and eighteen horsepower."),("[excited]","You pull alongside him... and he floors it!"),("[amused]","Now he's laughing at you."),("[angry]","And you've had enough."),
("[urgent]","But wait... your lane is ending! Only one of you fits."),("[intense]","Your call."),("[confident]","A: floor it, and cut right in front of him."),("[calm]","Or B: brake, let him go, and hunt him down from behind."),("[intense]","Which one wins? Comment A or B!")]
json.dump(L,open('audio/v2_lines.json','w'))
b=json.dumps(dict(text='\n'.join(a+' '+t for a,t in L),model_id='eleven_v3',language_code='en',seed=5,voice_settings=dict(stability=.4,similarity_boost=.8,speed=1.1))).encode()
open('audio/v2.mp3','wb').write(urllib.request.urlopen(urllib.request.Request('https://api.elevenlabs.io/v1/text-to-speech/pNInz6obpgDQGcFmaJgB?output_format=mp3_44100_192',b,{'Content-Type':'application/json'})).read())
