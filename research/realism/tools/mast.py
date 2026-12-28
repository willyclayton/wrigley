import sys;sys.path.insert(0,'/tmp/wrig')
import io,contextlib
with contextlib.redirect_stdout(io.StringIO()):
    from fitbk import *
import numpy as np
py=np.load('/tmp/wrig/campy.npy'); bk=np.load('/tmp/wrig/cambk5.npy')
for e,n in [(-312,21),(-312,24),(-310,18),(-314,26),(-306,82),(-251.5,57),(-251.5,97)]:
    print((e,n),'py18',[tuple(np.round(proj(py,np.array([*gr(e,n),h]))[0])) for h in (3.4,34)],'bk18',[tuple(np.round(proj(bk,np.array([*gr(e,n),h]))[0])) for h in (0,15,34)])
print('---')
best=[]
for e in np.arange(-322,-300,.5):
    for n in np.arange(15,50,.5):
        a=proj(py,np.array([*gr(e,n),3.6]))[0]; 
        for h in np.arange(28,36,.5):
            b=proj(py,np.array([*gr(e,n),h]))[0]
            # aerial: the flattened top falls at (-303.3,104), n reading 3 percent short
            cx,cn,ch=-359.3,-422.6,216.9; k=ch/(ch-h); te,tn=cx+(e-cx)*k,cn+(n-cn)*k
            r=((b[0]-1818)/8)**2+((b[1]-535)/8)**2+((te+303.3)/3)**2+((tn-104)/6)**2
            best.append((r,e,n,h,tuple(np.round(a)),tuple(np.round(b)),round(te,1),round(tn,1)))
best.sort(key=lambda x:x[0])
for b in best[:8]: print(b)
