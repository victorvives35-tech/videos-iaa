import json,urllib.request,subprocess,numpy as np,concurrent.futures as c
S=dict(
 x_bmwpull=("BMW M4 straight pipe exhaust full throttle acceleration through gears, extremely loud raspy inline-six, microphone right behind the tailpipe, no music, no voices",5),
 x_pops=("Very loud BMW M4 straight pipe exhaust downshift, throttle blip followed by violent gunshot-like pops, bangs and crackles, close mic at tailpipe",3),
 x_porpull=("Porsche 911 GT3 sport exhaust screaming flat-six full throttle pull to 9000 rpm, extremely loud, close mic at the exhaust, no music",5),
 x_porrev=("Porsche 911 loud sport exhaust aggressive revving, three hard throttle blips with crackles, close mic at tailpipe",3.5),
 x_flyby=("Loud sports car with straight pipe exhaust flying past camera at full throttle, powerful roar, doppler",3.5),
 x_cruise=("Loud flat-six sports car exhaust drone at steady high rpm under load, onboard external mic near tailpipe, continuous",10))
def g(a):
    k,i=a;t,d=S[k];b=json.dumps(dict(text=t,duration_seconds=d,prompt_influence=(.55,.75)[i])).encode()
    open(f'sfx/{k}{i}.mp3','wb').write(urllib.request.urlopen(urllib.request.Request('https://api.elevenlabs.io/v1/sound-generation?output_format=mp3_44100_192',b,{'Content-Type':'application/json'})).read())
list(c.ThreadPoolExecutor(4).map(g,[(k,i) for k in S for i in(0,1)]))
for k in S:
    for i in(0,1):
        x=np.frombuffer(subprocess.run(f'ffmpeg -v error -i sfx/{k}{i}.mp3 -ac 1 -ar 16000 -f f32le -',shell=True,capture_output=True).stdout,np.float32)
        e=[20*np.log10(np.sqrt((x[j:j+4000]**2).mean())+1e-6) for j in range(0,len(x)-3999,4000)]
        F=np.abs(np.fft.rfft(x))**2;f=np.fft.rfftfreq(len(x),1/16000);b=[F[(f>=l)&(f<h)].sum() for l,h in((20,150),(150,800),(800,3000),(3000,8000))];b=np.array(b)/sum(b)
        print(k+str(i),'bands',b.round(2),'env',' '.join(f'{q:.0f}' for q in e))
