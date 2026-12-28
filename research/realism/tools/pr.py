import json,numpy as np
L={z['n']:z for z in json.load(open('/tmp/wrig/crops22.json'))}
def P(nm,X,wd=1280):
    z=L[nm];C=np.array(z['pos']);T=np.array(z['look']);F=T-C;F/=np.linalg.norm(F);r=np.array([F[1],-F[0],0]);r/=np.linalg.norm(r);u=np.cross(r,F);d=np.array(X,float)-C;f=wd/2/np.tan(np.radians(z['hfov']/2));w=d@F
    return wd/2+f*(d@r)/w, wd*.3125-f*(d@u)/w, w
def ray(nm,x,y,wd=1280):
    z=L[nm];C=np.array(z['pos']);T=np.array(z['look']);F=T-C;F/=np.linalg.norm(F);r=np.array([F[1],-F[0],0]);r/=np.linalg.norm(r);u=np.cross(r,F);f=wd/2/np.tan(np.radians(z['hfov']/2))
    return C,F+(x-wd/2)/f*r-(y-wd*.3125)/f*u
def at(nm,x,y,h):
    C,d=ray(nm,x,y);k=(h-C[2])/d[2];return C+k*d
def G(e,n,h=0): return [e*.9964+n*.0842,-e*.0842+n*.9964,h]
def toG(q): return q[0]*.9964-q[1]*.0842,q[0]*.0842+q[1]*.9964
