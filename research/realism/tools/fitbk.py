import json,math,numpy as np,sys
from scipy.optimize import least_squares
W,H=1920,1440
BY=np.array(json.load(open('/tmp/wrig/bays.json')));GE=np.array([.9964,-.0842]);GN=np.array([.0842,.9964])
gr=lambda e,n:GE*e+GN*n
def B(st,o):b=BY[int(round(st*100))];return b[:2]+b[2:]*o
bw=19.34
P=[]
def a(n,X,h,px,w=1):P.append((n,np.array([*X,h],float),np.array(px,float),w))
G=-.46
a('cSWt',B(18+10/bw,18.1),9.7,(1469.5,1012.7),2);a('cSWb',B(18+10/bw,18.1),G,(1467.7,1226.4),2)
a('cSEt',B(18+10/bw,10.1),9.7,(1646.8,1012.7),2);a('cSEb',B(18+10/bw,10.1),G,(1646.8,1233.2),2)
a('land',B(15.27,22.2),20.8,(1526.4,869.5),1);a('headR',B(14.27,15.1),27.4,(1671,797.7),1);a('headL',B(14.27,22.4),27.4,(1575,797.7),1)
# office
a('bTL',gr(0,0),0,(0,0),0);P.pop()
import subprocess
def cam(p):
    C=np.array(p[:3]);yaw,pit,F,roll=p[3:7];cp=np.cos(pit);f=np.array([np.cos(yaw)*cp,np.sin(yaw)*cp,np.sin(pit)]);r=np.array([np.sin(yaw),-np.cos(yaw),0]);u=np.cross(r,f);c,s=np.cos(roll),np.sin(roll);return C,f,r*c+u*s,u*c-r*s,F
def proj(p,X):
    C,f,r,u,F=cam(p);d=np.atleast_2d(X)-C;z=d@f;return np.c_[W/2+F*(d@r)/z,H/2-F*(d@u)/z]
def ray(p,x,y):
    C,f,r,u,F=cam(p);return C,f+(x-W/2)/F*r-(y-H/2)/F*u
def hit(p,x,y,h=G):
    C,d=ray(p,x,y);t=(h-C[2])/d[2];q=C+d*t;return (round(float(q[:2]@GE),1),round(float(q[:2]@GN),1))
if __name__=='__main__':
    # office: S front line corner points at known plan; board centre
    OFFSE=(-253.7,247.3)
    a('bdL',gr(*sys.argv and (0,0)),0,(0,0),0);P.pop()
    best=None
    for ns in [(57,97),(97,158),(57,158)]:
        Q=list(P)
        for n,(t,b) in zip(ns,[((1311.8,694.5),(1308.6,1185.5)),((1424,752.7),(1419.5,1128.6))]):
            X=gr(-251.5,n);Q.append((f'm{n}t',np.array([*X,34]),np.array(t,float),1));Q.append((f'm{n}b',np.array([*X,G]),np.array(b,float),1))
        fn=lambda p:np.concatenate([w*(proj(p,X)[0]-q) for _,X,q,w in Q])
        for F0 in (1900,2900,3800):
            C0=B(18.5,14)+gr(-10,-F0/21.9);d=B(18.5,14)-C0
            r=least_squares(fn,[*C0,5,math.atan2(d[1],d[0])+.1,.05,F0,0],loss='soft_l1',f_scale=6,max_nfev=4000)
            p=r.x;print(ns,F0,'cost',round(r.cost,1),'grid',np.round([p[:2]@GE,p[:2]@GN,p[2]],1),'F',round(p[6-1]),'roll',round(p[6],4))
            if best is None or r.cost<best[0]:best=(r.cost,p,Q)
    c,p,Q=best;np.save('/tmp/wrig/cambk.npy',p)
    for n,X,q,w in Q:print(n,q,np.round(proj(p,X)[0]-q,1))
