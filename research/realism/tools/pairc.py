# pairc.py <pair.jpg> name=x0,y0,x1,y1[;x0,y0,x1,y1 for the render] ... : sRGB medians of the photo and the render, and the ratio in linear light
import sys,numpy as np
from PIL import Image
a=np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(float); H=(a.shape[0]-6)//2
lin=lambda c:np.where(c/255<=.04045,c/255/12.92,((c/255+.055)/1.055)**2.4)
for s in sys.argv[2:]:
    n,r=s.split('='); r=r.split(';'); q=[list(map(int,x.split(','))) for x in r]; q=q*2 if len(q)==1 else q
    f=lambda b,o:np.median(a[b[1]+o:b[3]+o,b[0]:b[2]].reshape(-1,3),0)
    p,m=f(q[0],0),f(q[1],H+6); print(f"{n:12s} photo {tuple(int(v) for v in p)}  model {tuple(int(v) for v in m)}  photo/model {np.round(lin(p)/np.maximum(lin(m),1e-4),2)}")
