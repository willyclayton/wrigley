# patch.py photo.jpg name=x0,y0,x1,y1[;render box] ... -- render1.jpg render2.jpg ... : medians in each, 1280 px wide frame
import sys,numpy as np
from PIL import Image
i=sys.argv.index('--'); R=sys.argv[i+1:]
im=[np.asarray(Image.open(f).convert('RGB')).astype(float) for f in R]; H,W=im[0].shape[:2]
ph=np.asarray(Image.open(sys.argv[1]).convert('RGB').resize((W,H))).astype(float)
for s in sys.argv[2:i]:
    n,r=s.split('='); r=r.split(';'); q=[list(map(int,x.split(','))) for x in r]; q=q*2 if len(q)==1 else q
    f=lambda a,b:tuple(int(v) for v in np.median(a[b[1]:b[3],b[0]:b[2]].reshape(-1,3),0))
    print(f"{n:10s} photo {f(ph,q[0])!s:16s} | "+' '.join(f"{f(a,q[1])!s:16s}" for a in im))
