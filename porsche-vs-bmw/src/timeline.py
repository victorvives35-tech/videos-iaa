# every cut hangs on a spoken word: (shot, first frame in the video, first source frame)
import json
_w=[(w['text'].lower().strip('.,?!'),w['start'],w['end']) for w in json.load(open('audio/v2.words.json'))['words']]
def at(txt,k=0,end=False):
    ws=txt.split();h=[i for i in range(len(_w)) if [q[0] for q in _w[i:i+len(ws)]]==ws][k];return _w[h+len(ws)-1][2] if end else _w[h][1]
_f=lambda t,p=.1:max(0,round((t-p)*24))
ONE,TWO=at('once'),at('twice');FLOORS=at('floors')
CUTS=[('C3',0,0),('I1',_f(at("you're driving home")),0),('XR',_f(at('suddenly')),0),('X1',_f(at('and swerves')),0),('H1',_f(at('then he')),0),('H2',_f(ONE),31),('C1',_f(at("he's doing")),0),
('S7',_f(at('he pulls')),0),('C1',_f(at('and laughs')),34),('C4',_f(at('but he has')),0),('S9',_f(at('a gt3')),0),('S2',_f(at('518')),0),('S7',_f(at('you hit')),32),('S6',round((FLOORS-.45)*24),8),
('C2',_f(at("now it's")),7),('S8',_f(at('but wait')),0),('C2',_f(at('only one'))+14,50),('VA',_f(at('a floor')),0),('VB',_f(at('or b brake')),0),('S1',_f(at('which one')),0)]
T0=at('comment a or b',end=True)+.15;T3=[T0,T0+.65,T0+1.3];END=round((T0+1.95)*24)
LEN={i:(CUTS[i+1][1] if i+1<len(CUTS) else END)-c[1] for i,c in enumerate(CUTS)}
if __name__=='__main__':
    for i,c in enumerate(CUTS):print(c,'len',LEN[i],'src',c[2],c[2]+LEN[i])
    print('END',END,END/24,'one',ONE-CUTS[1][1]/24,'two',TWO-CUTS[1][1]/24)
