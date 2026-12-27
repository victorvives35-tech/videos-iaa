import sys
from PIL import Image,ImageDraw
o,c,w=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]);fs=sys.argv[4:]
ims=[Image.open(f).convert('RGB') for f in fs];h=max(int(i.height*w/i.width) for i in ims)
W=Image.new('RGB',(w*c,h*((len(fs)+c-1)//c)))
for k,i in enumerate(ims):
    i=i.resize((w,int(i.height*w/i.width)));ImageDraw.Draw(i).text((6,6),fs[k][-12:],fill='red');W.paste(i,(k%c*w,k//c*h))
W.save(o)
