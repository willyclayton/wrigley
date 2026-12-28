# cmp2.py name x0 y0 x1 y1 (1280 frame of a crops22 shot): median and percentiles photo | render
import sys,numpy as np
from PIL import Image
nm=sys.argv[1];d=sys.argv[2];a=list(map(float,sys.argv[3:]))
P=np.asarray(Image.open(f'research/img/1988-2025/ne22_{nm}.jpg').convert('RGB').resize((1280,800)));R=np.asarray(Image.open(f'{d}/{nm}-m.jpg').convert('RGB').resize((1280,800)))
for i in range(0,len(a),4):
    x0,y0,x1,y1=map(int,a[i:i+4])
    for t,I in(('photo',P),('ours ',R)):
        q=I[y0:y1,x0:x1].reshape(-1,3);l=q@[.3,.59,.11]
        print(t,a[i:i+4],'med',np.median(q,0).astype(int),'mean',q.mean(0).astype(int),'lum pct',np.percentile(l,[5,25,50,75,95]).astype(int))
