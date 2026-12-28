import numpy as np,sys
from PIL import Image
# pct.py dir variant,variant shot shot ...: brightness percentiles against the photo, and a sheet
import json
S={s['n']:s for s in json.load(open('/tmp/wrig/all.json'))}; R='/Users/will.clayton/Desktop/Aside_project/wrigley/'
d,vs=sys.argv[1],sys.argv[2].split(',')
for n in sys.argv[3:]:
    L=[]
    for f in [R+S[n]['photo']]+[f'{d}/{n}-{v}.jpg' for v in vs]:
        r=Image.open(f'{d}/{n}-{vs[0]}.jpg'); im=Image.open(f).convert('RGB').resize(r.size); a=np.asarray(im).astype(float)
        l=a@[.2126,.7152,.0722]; L.append(im); print(n,f[-9:-4],np.percentile(l,[1,5,25,50,75,95,99]).round().astype(int))
    w,h=L[0].size; k=(len(L)+1)//2; o=Image.new('RGB',(w*2+4,h*k+4*k)); [o.paste(im,((i%2)*(w+4),(i//2)*(h+4))) for i,im in enumerate(L)]; o.save(f'{d}/{n}-all.jpg',quality=88)
