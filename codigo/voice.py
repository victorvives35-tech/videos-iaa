import json,numpy as np,soundfile as sf
from kokoro_onnx import Kokoro
k=Kokoro('k.onnx','voices.bin')
V={'scale':('am_fenrir',1.05,['One million dollars, in hundreds, fits in a backpack.','One billion is taller than you.',"And Elon Musk's fortune?",'A seven story building of solid cash.']),
'earth':('am_michael',1.12,['If Earth stopped spinning for one second,',"you wouldn't.","You'd fly east at a thousand miles an hour.",'So would every car, every house, and the ocean.']),
'invest':('af_heart',1.1,['Invest one hundred dollars a month for thirty years.','You put in thirty six thousand.','But you could end up with one hundred twenty two thousand.','That gap is compound growth.']),
'costco':('am_puck',1.0,['Spend one hundred dollars at Costco,','and it keeps about three.','So where does the money come from?','This card. Around half of its operating profit.'])}
D={}
for n,(v,s,segs) in V.items():
    D[n]=[]
    for i,x in enumerate(segs):
        a,sr=k.create(x,voice=v,speed=s,lang='en-us')
        idx=np.where(abs(a)>.01)[0]; a=a[max(0,idx[0]-300):idx[-1]+1500]
        sf.write(f'seg_{n}_{i}.wav',a,sr); D[n].append([x,round(len(a)/sr,2)])
    print(n,D[n],'total',round(sum(d for _,d in D[n]),2))
json.dump(D,open('dur.json','w'))
