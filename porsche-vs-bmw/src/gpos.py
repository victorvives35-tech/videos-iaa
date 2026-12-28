# race position of the hero (1 = in front) for the HUD
import sys,json;sys.path.insert(0,'src')
from shots import SHOTS
T=json.load(open('audio/tracks.json'));SL={'VA':.9,'VB':.5};o={}
for n,v in T.items():
    o[n]=[1 if SHOTS[n]['f'](i/24*SL.get(n,1))['p'][1]>=SHOTS[n]['f'](i/24*SL.get(n,1))['b'][1] else 2 for i in range(len(v))]
json.dump(o,open('audio/pos.json','w'));print({k:(v[0],v[-1]) for k,v in o.items()})
