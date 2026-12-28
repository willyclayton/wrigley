import sys;sys.path.insert(0,'/tmp/wrig')
from fitbk import *
off=np.array([*gr(-254,281),72.6]);offpx=np.array([1735,568.])
PL=[((-281,-34),(171,1175)),((-273,-30),(415,1180))]
drain=[(1480,1318),(1500,1288),(1550,1262),(1500,1355),(1550,1400),(1590,1430)]
S=np.arange(16,30,.1);bi=np.round(S*100).astype(int)
def curve(o):b=BY[bi];return np.c_[b[:,:2]+b[:,2:]*o,np.full(len(S),G)]
t0=B(18.5,1)-B(18.5,0);al=np.array([-t0[1],t0[0]])
NM=['u','v','y','yaw','pit','F','roll','me','m1','m2','mH','dc','dl','Do','px','pz','ox','oy']
def fn(p,ns=(57,97),lab=None):
    dc,dl=p[11:13];r=[];L=[]
    def ad(n,v,w):
        v=np.atleast_1d(v);r.extend(list(v*w));L.append((n,np.round(v,1),w))
    for n,X,q,w in P:
        Y=X.copy()
        if n[0]=='c':Y[:2]=Y[:2]+al*dc+t0*dl
        ad(n,proj(p,Y)[0]-q,w)
    ad('off',proj(p,off)[0]-offpx,.7)
    ad('camH',p[2]-4.9,15);ad('mH',p[10]-34,4);ad('dc',dc,3);ad('dl',dl,3)
    X=gr(p[7],p[8]);ad('mAt',proj(p,np.array([*X,p[10]]))[0]-(1311.8,694.5),1);ad('mAb',proj(p,np.array([*X,G]))[0]-(1308.6,1185.5),1)
    X=gr(p[7],p[9]);ad('mBt',proj(p,np.array([*X,p[10]]))[0]-(1424,752.7),1)
    ad('me',p[7]+251.5,1.5);ad('m1',p[8]-ns[0],.5);ad('m2',p[9]-ns[1],.5)
    c=proj(p,curve(p[13]))
    for q in drain:ad('dr',np.linalg.norm(c-np.array(q),axis=1).min(),.7)
    ad('Do',p[13]-8.6,5)
    for (e,n),q in PL:ad('pl',proj(p,np.array([*gr(e+p[14],n+p[15]),G]))[0]-q,1)
    ad('plsh',p[14:16],4)
    if lab is not None:lab.extend(L)
    return np.array(r)
if __name__=='__main__':
    best=None
    for F0 in (1600,2200,2900):
      for ns in ((57,97),(97,158)):
        p0=np.load('/tmp/wrig/cambk2.npy').copy();C=B(18.5,14);p0[:2]=C+(p0[:2]-C)*F0/3424;p0[5]=F0
        r=least_squares(fn,[*p0,-251.5,*ns,34,0,0,8.6,0,0],loss='soft_l1',f_scale=6,max_nfev=250,args=(ns,),x_scale=[10,10,1,.05,.05,300,.02,2,5,5,1,1,1,.5,2,2])
        p=r.x;print(F0,ns,'cost',round(r.cost,1),'grid',np.round([p[:2]@GE,p[:2]@GN,p[2]],1),'yaw..',np.round(p[3:7],4),np.round(p[7:],1),flush=True)
        if best is None or r.cost<best[0]:best=(r.cost,p,ns)
    p=best[1];np.save('/tmp/wrig/cambk5.npy',p);l=[];fn(p,best[2],l)
    for x in l:print(*x)
    for n,x,y in [('planter SW foot',171,1175),('planter SE foot',415,1180),('banks plinth SW',554.5,1212),('banks plinth SE',655,1213),('ring W',485,1205),('ring E',795,1225),('garden wall W',515,1158),('garden wall mid',800,1175),('garden E',915,1180),('fence end',485,1185),('mastA',1308,1185.5),('table',1215,1160)]:print(n,hit(p,x,y))
