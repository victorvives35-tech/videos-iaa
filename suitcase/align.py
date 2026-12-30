# word timings for every shot -> build/words%d.json'%P+'
import json,soundfile as sf,numpy as np
from scipy.signal import resample_poly
from faster_whisper import WhisperModel
m=WhisperModel('base.en',compute_type='int8',cpu_threads=1)
O={};tot=0
import re,difflib,sys
P=int(sys.argv[1]);n=-1
for l in open('script.txt'):
    if '|' not in l: continue
    n+=1
    if n%4!=P: continue
    i,t=l.strip().split('|'); f=f'build/voice/{i}.wav'
    a0,_sr=sf.read(f,dtype='float32'); seg,_=m.transcribe(resample_poly(a0,2,3).astype('float32'),word_timestamps=True,beam_size=1,language='en',temperature=0,condition_on_previous_text=False,no_repeat_ngram_size=6)
    w=[[re.sub(r'[^a-z0-9]','',x.word.lower()),round(x.start,2)] for s in seg for x in s.words]
    d=sf.info(f).duration; tot+=d
    O[i]={'d':round(d,3),'w':w,'t':t}
    a=[re.sub(r'[^a-z0-9]','',x) for x in t.lower().split()]
    r=difflib.SequenceMatcher(None,a,[x[0] for x in w]).ratio()
    if r<.85: print(i,round(r,2),' '.join(x[0] for x in w))
json.dump(O,open('build/words%d.json'%P+'','w')); print('total voice min',tot/60)
