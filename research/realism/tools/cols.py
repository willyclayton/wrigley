import sys; from PIL import Image; import numpy as np
# cols.py img x0,y0,x1,y1 name ... medians in the picture's own pixels
im=np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(float)
for a in sys.argv[2:]:
    n,b=a.split('='); x0,y0,x1,y1=map(int,b.split(',')); p=im[y0:y1,x0:x1].reshape(-1,3); m=np.median(p,0); s=p.std(0)
    l=((m/255)**2.2); print(n,m.astype(int),'sd',s.astype(int),'lin',l.round(3))
