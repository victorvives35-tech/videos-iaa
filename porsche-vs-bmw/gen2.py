import json,urllib.request,base64
L=[("[calm]","Imagine... it's a quiet Sunday afternoon."),("[relaxed]","You're driving home, nice and easy."),("[shocked]","Suddenly, a car flies past at full speed... and swerves into your lane!"),
("[intense]","Then he slams on the brakes, right in front of you!"),("[tense]","Once... twice..."),("[angry]","He's doing it on purpose!"),
("[tense]","He pulls up next to you..."),("[amused]","and laughs in your face."),("[confident]","But he has no idea what you're driving."),("[confident]","A GT3 RS. Five hundred and eighteen horsepower."),
("[excited]","You hit the gas... and he floors it!"),("[angry]","Now, it's personal."),
("[urgent]","But wait... your lane is ending! Only one of you fits."),("[intense]","Your call."),("[confident]","A: floor it, and cut right in front of him."),("[calm]","Or B: brake, let him go, and hunt him down from behind."),("[intense]","Which one wins? Comment A or B!")]
b=json.dumps(dict(text='\n'.join(a+' '+t for a,t in L),model_id='eleven_v3',language_code='en',seed=5,voice_settings=dict(stability=.4,similarity_boost=.8,speed=1.12))).encode()
open('audio/v2.mp3','wb').write(urllib.request.urlopen(urllib.request.Request('https://api.elevenlabs.io/v1/text-to-speech/pNInz6obpgDQGcFmaJgB?output_format=mp3_44100_192',b,{'Content-Type':'application/json'})).read())
