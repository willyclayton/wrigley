# Banks photograph, camera from mapped plan corners (heights free) + the nearer things already measured. No office height is assumed.
import sys;sys.path.insert(0,'/tmp/wrig')
from fitbk5 import *
# vertical edges: (grid e,n) , [(x,y) seen on it]
V=[('front L',(-410,257.2),[(517.3,571.7),(505,860)],1),('front R',(-253.5,280.6),[(1734.5,568)],1),
   ('six R',(-263.6,302.9),[(1643,479.5),(1643,545)],1),('six L',(-459.2,302.2),[(359.3,521.7),(356,575)],1),
   ('mast L',(-503.5,375.7),[(361,402),(357.5,495)],.7),('box R',(-281.2,315),[(1511.7,389.5),(1510,470)],.7)]
def vres(p,e,n,q):
    X=gr(e,n);a,b=proj(p,np.array([[*X,20.],[*X,110.]]));t=(q[1]-a[1])/(b[1]-a[1]);return a[0]+t*(b[0]-a[0])-q[0]
def fn6(p,ns=(57,97),lab=None,wv=1):
    dc,dl=p[11:13];r=[];L=[]
    def ad(n,v,w):
        v=np.atleast_1d(v);r.extend(list(v*w));L.append((n,np.round(v,1),w))
    for n,X,q,w in P:
        Y=X.copy()
        if n[0]=='c':Y[:2]=Y[:2]+al*dc+t0*dl
        ad(n,proj(p,Y)[0]-q,w)
    ad('camH',p[2]-4.9,15);ad('mH',p[10]-34,4);ad('dc',dc,3);ad('dl',dl,3)
    X=gr(p[7],p[8]);ad('mAt',proj(p,np.array([*X,p[10]]))[0]-(1311.8,694.5),1);ad('mAb',proj(p,np.array([*X,G]))[0]-(1308.6,1185.5),1)
    X=gr(p[7],p[9]);ad('mBt',proj(p,np.array([*X,p[10]]))[0]-(1424,752.7),1)
    ad('me',p[7]+251.5,1.5);ad('m1',p[8]-ns[0],.5);ad('m2',p[9]-ns[1],.5)
    c=proj(p,curve(p[13]))
    for q in drain:ad('dr',np.linalg.norm(c-np.array(q),axis=1).min(),.7)
    ad('Do',p[13]-8.6,5)
    for (e,n),q in PL:ad('pl',proj(p,np.array([*gr(e+p[14],n+p[15]),G]))[0]-q,1)
    ad('plsh',p[14:16],4)
    for nm,(e,n),qs,w in V:
        for q in qs:ad(nm,vres(p,e,n,q),w*wv)
    if lab is not None:lab.extend(L)
    return np.array(r)
if __name__=='__main__':
    best=None;c5=np.load('/tmp/wrig/cambk5.npy')
    for F0 in (2600,3200,3800):
        p0=c5.copy();C=B(18.5,14);p0[:2]=C+(p0[:2]-C)*F0/c5[5];p0[5]=F0
        r=least_squares(fn6,p0,loss='soft_l1',f_scale=6,max_nfev=300,x_scale=[10,10,1,.05,.05,300,.02,2,5,5,1,1,1,.5,2,2,1,1][:len(p0)])
        p=r.x;print(F0,'cost',round(r.cost,1),'grid',np.round([p[:2]@GE,p[:2]@GN,p[2]],1),'yaw..',np.round(p[3:7],4),np.round(p[7:],1),flush=True)
        if best is None or r.cost<best[0]:best=(r.cost,p)
    p=best[1];np.save('/tmp/wrig/cambk6.npy',p);l=[];fn6(p,lab=l)
    for x in l:print(*x)
    print('-- cambk5 on the mapped edges');l=[];fn6(c5,lab=l)
    for x in l[-11:]:print(*x)
    def hgt(p,e,n,y):
        X=gr(e,n);f=lambda h:proj(p,np.array([*X,h]))[0][1]-y
        a,b=0.,250.
        for _ in range(60):
            m=(a+b)/2
            if f(m)>0:a=m
            else:b=m
        return round(a,1)
    for nm,e,n,y in [('front parapet R',-253.5,280.6,568),('front parapet L',-410,257.2,571.7),('six top R',-263.6,302.9,479.5),('six top L',-459.2,302.2,521.7),('box top R',-281.2,315,389.5),('box foot R',-281.2,315,478),('box top at -440',-440,315,432),('mast top L',-503.5,375.7,402),('stage/terrace rail',-329,247.8,948)]:print(nm,hgt(p,e,n,y),'was',hgt(c5,e,n,y))
