# plan22c.py e0 e1 n0 n1 px/ft out [gamma] : the aerial's ground flattened to a plan in grid feet (east right, north up)
import sys;sys.path.insert(0,'/tmp/wrig')
from fit22c import *
from PIL import Image,ImageDraw
from scipy.ndimage import map_coordinates
p=np.load('/tmp/wrig/cam22c.npy');e0,e1,n0,n1,s=map(float,sys.argv[1:6]);g=float(sys.argv[7]) if len(sys.argv)>7 else .7
im=np.asarray(Image.open('research/img/1988-2025/Wrigley_Field_NE.jpg').convert('RGB')).astype(float)
w,h=int((e1-e0)*s),int((n1-n0)*s);E,N=np.meshgrid(e0+(np.arange(w)+.5)/s,n1-(np.arange(h)+.5)/s)
X=np.c_[(E.ravel()[:,None]*GE+N.ravel()[:,None]*GN),np.full(E.size,-.46)];q=proj(p,X)
o=np.stack([map_coordinates(im[...,c],[q[:,1],q[:,0]],order=1,cval=0) for c in range(3)],-1).reshape(h,w,3)
o=(np.clip(o/255,0,1)**g*255).astype('uint8');I=Image.fromarray(o);d=ImageDraw.Draw(I)
for e in range(int(-(-e0//10)*10),int(e1),10):d.line([((e-e0)*s,0),((e-e0)*s,h)],fill=(255,255,0) if e%50==0 else (90,90,40),width=1);d.text(((e-e0)*s+2,1),str(e),fill=(255,255,0))
for n in range(int(-(-n0//10)*10),int(n1),10):d.line([(0,(n1-n)*s),(w,(n1-n)*s)],fill=(0,255,255) if n%50==0 else (40,90,90),width=1);d.text((1,(n1-n)*s+1),str(n),fill=(0,255,255))
if len(sys.argv)>8:
    f=lambda e,n:((e-e0)*s,(n1-n)*s);ov=json.load(open(sys.argv[8]))
    for pl in ov:d.line([f(*a) for a in pl],fill=(255,0,255),width=1)
I.save(sys.argv[6],quality=92)
