import json,numpy as np
from scipy.optimize import least_squares
src=open('/tmp/wrig/fit07.py').read().split("best=None")[0].split("def proj")[0]
exec(src)
def proj(p,u,v,y):
    x0,y0,z0,yaw,f,cy=p; dx,dy=u-x0,v-y0
    c,s=np.cos(yaw),np.sin(yaw); z=c*dx+s*dy; a=s*dx-c*dy
    return 512+f*a/z, cy-f*(y-z0)/z
def res(q,off=0,free=True):
    p=q[:6];r=[]
    for k,x in xs.items():
        g=P[k+off]; r.append(proj(p,*g,q[6])[0]-x)
        if k in top:r.append(proj(p,*g,q[6])[1]-Y(top[k]))
        if k in base:r.append(proj(p,*g,0)[1]-Y(base[k]))
    r.append((q[2]-5.5)/1.0);r.append((q[6]-46.5)/1.5)
    return np.array(r)
for off in(-1,0,1):
    best=None
    for f in(500,700,900):
      for x,y in((-300,-232),(-280,-260),(-340,-240),(-260,-200)):
        o=least_squares(res,[x,y,5.5,np.arctan2(1,1.6),f,560,46.5],args=(off,),x_scale=[50,50,2,.3,200,50,3],max_nfev=800)
        if best is None or o.cost<best.cost:best=o
    q=best.x;print(off,'rms',round(float(np.sqrt(np.mean(best.fun**2))),2),q.round(3)); 
    if off==0:Q0=q;print(best.fun.round(1))
q=Q0;p=q[:6]
print('hfov',2*np.degrees(np.arctan(512/p[4])),'look dir',np.cos(p[3]),np.sin(p[3]))
for n,u,v in(('model pole',-197.1,-213.1),('pylon',-194.2,-192.6),('hydrant',-196.5,-207.2)):
    print(n,np.round(proj(p,u,v,0),0),np.round(proj(p,u,v,17.6),0))
# ground distance along the ray for base points
def ground(x,y):
    z=p[4]*p[2]/(y-p[5]); a=(x-512)*z/p[4]; c,s=np.cos(p[3]),np.sin(p[3]); return (p[0]+c*z+s*a, p[1]+s*z-c*a, z)
for n,x,y in(('signal pole',838,608),('lamp1',238,606),('lamp2',445,608),('lamp3',685,610),('pylon',757,604),('hydrant',921,606),('lamp R',923,598)): print(n,np.round(ground(x,y),1))
