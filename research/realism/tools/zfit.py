import sys;sys.path.insert(0,'/tmp/wrig')
import io,contextlib
from fitpy import *
A=np.array([-289.8,-158.7]); B_=np.array([-434.1,148.5]); L=np.linalg.norm(B_-A); d=(B_-A)/L; nin=np.array([-d[1],d[0]])
V3=(0,100);V4=(1150,150)
def T(o,l):return [(x+o[0],y+o[1]) for x,y in l]
lines={ # name:(plane,pts)
 'slabtop':('S',T(V3,[(0,38),(350,112),(700,190)])+T(V4,[(60,256),(400,330),(590,368)])),
 'bandtop':('S',T(V3,[(675,50),(1040,145)])+T(V4,[(52,140),(330,212),(597,283)])),
 'g2top':('S',T(V3,[(0,215),(350,278),(700,338)])+T(V4,[(62,375),(330,416),(585,450)])),
 'pod':('0',T(V3,[(100,797),(830,818)])+T(V4,[(82,785),(605,797)])),
}
def lineD(p,x,y,D):  # height where the ray meets plane D
    C,r=ray(p,x,y); n=np.array([*nin,0]); t=(D-(C[:2]-A)@nin)/(r[:2]@nin); q=C+r*t; return (q[:2]-A)@d, q[2]
def fn2(p,lab=None):
    base=fn(p[:13]); r=list(base*WB)
    for i,(n,(pl,pts)) in enumerate(lines.items()):
        D=0 if pl=='0' else p[13]; h=[lineD(p,x,y,D) for x,y in pts]; m=np.mean([b for a,b in h])
        C=p[:3]
        for (x,y),(s,z) in zip(pts,h):
            q=np.array([*(A+d*s+nin*D),m]); e=proj(p,q)[0]-(x,y); r.append(e[1]*.7)
        if lab is not None: lab.append((n,[(round(a),round(b,1)) for a,b in h]))
    for a,b in [((675,150),(675,282)),((1747,433),(1754,522)),((850,713),(865,1130))]:
        D=0 if a[0]==850 else p[13]; s1,_=lineD(p,*a,D);s2,_=lineD(p,*b,D); r.append((s1-s2)*2)
    r.append((p[13]-26)*WD); return np.array(r)
c0=np.load('/tmp/wrig/campy.npy')
for WB,WD in ((1,.3),(.6,.3),(1,3)):
    best=least_squares(fn2,[*c0,26],loss='soft_l1',f_scale=6,max_nfev=500,x_scale=[5,5,1,.05,.05,200,.02,1,.5,1,.1,.1,.5,5])
    p=best.x;lab=[];fn2(p,lab);print('WB',WB,'WD',WD,'cost',round(best.cost,1),'cam',np.round([p[:2]@GE,p[:2]@GN,*p[2:]],3))
    for l in lab:print('  ',*l)
    l=[];fn(p[:13],l);print('  plaza',[(a,tuple(b)) for a,b in l][:14])
np.save('/tmp/wrig/campz.npy',p)
