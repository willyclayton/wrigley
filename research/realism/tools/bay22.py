import sys;sys.path.insert(0,'/tmp/wrig')
from fit22c import *
from PIL import Image,ImageDraw
p=np.load('/tmp/wrig/cam22c.npy')
x0,y0,x1,y1,s=map(float,sys.argv[1:6]);out=sys.argv[6]
im=Image.open('./research/img/1988-2025/Wrigley_Field_NE.jpg').convert('RGB')
from PIL import ImageEnhance
im=im.crop((int(x0),int(y0),int(x1),int(y1)));im=im.resize((int(im.width*s),int(im.height*s)),3)
A=np.asarray(im).astype(float)/255;im=Image.fromarray((np.clip(A**.55,0,1)*255).astype('uint8'));d=ImageDraw.Draw(im)
T=lambda X:[tuple((q-[x0,y0])*s) for q in proj(p,np.atleast_2d(X))]
for k in range(0,57):
    a,b=T([[*L(k),0],[*L(k),45.5]]);d.line([a,b],fill=(255,60,60) if k%5 else (255,255,0),width=1);d.text((b[0]+2,b[1]-10),str(k),fill=(255,255,0))
for h,c in((0,(0,255,255)),(24,(0,255,120)),(41.5,(255,0,255)),(45.5,(255,160,0))):d.line(T([[*L(k/4),h] for k in range(0,225)]),fill=c,width=1)
im.save(out,quality=90)
