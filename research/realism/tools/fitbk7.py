# as fitbk6, with verticals and level lines held and the ground allowed to slope a little
import sys;sys.path.insert(0,'/tmp/wrig')
from fitbk6 import *
from fitbk6 import V as V0
VV=[('mastA',None,[(1311.8,694.5),(1308.6,1185.5)])]
# params: 0-6 camera, 7 mast e, 8 m1, 9 m2, 10 mast top, 11 dc, 12 dl, 13 Do, 14,15 planter shift, 16 front h, 17 six h, 18 slope e, 19 slope n, 20 front-R shift e, 21 box h
def fn7(p,lab=None):
    r=[];L=[];dc,dl=p[11:13]
    def ad(n,v,w):
        v=np.atleast_1d(v);r.extend(list(v*w));L.append((n,np.round(v,1),w))
    gy=lambda X:G+p[18]*((X[:2]@GE)+220)/100+p[19]*((X[:2]@GN)+60)/100
    for n,X,q,w in P:
        Y=X.copy();low=Y[2]<0
        if n[0]=='c':Y[:2]=Y[:2]+al*dc+t0*dl
        if low:Y[2]=gy(Y)
        ad(n,proj(p,Y)[0]-q,w)
    gc=gy(np.array([p[0],p[1]]));ad('eye',p[2]-gc-5.4,6);ad('mH',p[10]-34,2);ad('dc',dc,2);ad('dl',dl,2);ad('slope',p[18:20],10)
    X=gr(p[7],p[8]);ad('mAt',proj(p,np.array([*X,p[10]]))[0]-(1311.8,694.5),1);ad('mAb',proj(p,np.array([*X,gy(X)]))[0]-(1308.6,1185.5),1)
    X=gr(p[7],p[9]);ad('mBt',proj(p,np.array([*X,p[10]]))[0]-(1424,752.7),1)
    ad('me',p[7]+251.5,1.5);ad('m1',p[8]-57,.5);ad('m2',p[9]-97,.5)
    b=BY[bi];cv=b[:,:2]+b[:,2:]*p[13];c=proj(p,np.array([[*x,gy(x)] for x in cv]))
    for q in drain:ad('dr',np.linalg.norm(c-np.array(q),axis=1).min(),.4)
    ad('Do',p[13]-8.6,3)
    for (e,n),q in PL:
        X=gr(e+p[14],n+p[15]);ad('pl',proj(p,np.array([*X,gy(X)]))[0]-q,.6)
    ad('plsh',p[14:16],3)
    for nm,(e,n),qs,w in V0:
        if nm=='front R':e+=p[20]
        for q in qs:ad(nm,vres(p,e,n,q),w*1.5)
    for (e,n),y in [((-410,257.2),571.7),((-253.5+p[20],280.6),568),((-303.5,282),574)]:ad('front h',proj(p,np.array([*gr(e,n),p[16]]))[0][1]-y,1.5)
    for (e,n),y in [((-459.2,302.2),521.7),((-263.6,302.9),479.5)]:ad('six h',proj(p,np.array([*gr(e,n),p[17]]))[0][1]-y,1.5)
    for (e,n),y in [((-438,315),432),((-281.2,315),389.5)]:ad('box h',proj(p,np.array([*gr(e,n),p[21]]))[0][1]-y,1.5)
    ad('frR',p[20],1)
    if lab is not None:lab.extend(L)
    return np.array(r)
if __name__=='__main__':
    p0=np.r_[np.load('/tmp/wrig/cambk6.npy')[:16],73,88,0,0,0,105];p0[6]=.025
    r=least_squares(fn7,p0,loss='soft_l1',f_scale=5,max_nfev=300,x_scale=[10,10,1,.05,.05,300,.02,2,5,5,1,1,1,.5,2,2,1,1,.5,.5,2,1])
    p=r.x;np.save('/tmp/wrig/cambk7.npy',p);print('cost',round(r.cost,1),'grid',np.round([p[:2]@GE,p[:2]@GN,p[2]],1),np.round(p[3:7],4),np.round(p[7:],2));l=[];fn7(p,l)
    for x in l:print(*x)
