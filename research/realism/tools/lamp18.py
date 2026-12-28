import sys;sys.path.insert(0,'/tmp/wrig')
import io,contextlib
with contextlib.redirect_stdout(io.StringIO()):
    src=open("/tmp/wrig/zfit.py").read().split("c0=np.load")[0]; exec(src)
p=np.load('/tmp/wrig/campz2_0.3_2.npy')
# middle post: crop x0=980,y0=530 scale 5.025 offset 565; left post: x0 150,y0 110 scale 4
S=1.28;M=lambda x,y:((980+(x-565)/5.025)*S,(530+y/5.025)*S); L=lambda x,y:((150+x/4)*S,(110+y/4)*S)
for D in (-8,-9,-10,-12,-14):
    print('D',D,'foot',np.round(lineD(p,*M(825,1870),D),2),'base top',np.round(lineD(p,*M(815,1680),D),2),'ban lo',np.round(lineD(p,*M(765,1030),D),2),'ban hi',np.round(lineD(p,*M(738,620),D),2),'arm',np.round(lineD(p,*M(705,205),D),2),'tip',np.round(lineD(p,*M(698,80),D),2))
for D in (-62,-66,-70,-74,-78,-82):
    print('D',D,'near post: ban lo',np.round(lineD(p,*L(320,1860),D),2),'hi',np.round(lineD(p,*L(340,1050),D),2),'glass foot',np.round(lineD(p,*L(175,850),D),2),'arm',np.round(lineD(p,*L(380,330),D),2),'ball',np.round(lineD(p,*L(385,270),D),2),'tip',np.round(lineD(p,*L(380,60),D),2))
print('camera s,D',(p[:2]-A)@d,(p[:2]-A)@nin)
def pj(s,D,h): return proj(p,np.array([*(A+d*s+nin*D),h]))[0]
from scipy.optimize import least_squares as LS
# for each post: foot (s,D) with ground -0.55, heights, then offsets along (ds,dD) for lantern and banner ends
def solve(post,D0,px,hs):
    pass
for name,s0,D0,q in (('mid',220.6,-10,M),('near',131.3,-62,L)):
    pts={'mid':dict(lampfoot=(1048,280),lamptop=(1032,150),fin=(1032,85),banR=(850,605),banL=(622,650),banRlo=(885,1025),banLlo=(652,1040)),
         'near':dict(lampfoot=(175,850),lamptop=(178,600),fin=(180,520),banR=(462,975),banL=(255,1140),banRlo=(435,1790),banLlo=(220,1890))}[name]
    for n,xy in pts.items():
        x,y=q(*xy)
        # points on the plane across the street (s=s0) and on the plane along it (D=D0)
        C,r=ray(p,x,y); a=A+d*s0; t=((a-C[:2])@d)/(r[:2]@d); X=C+r*t
        s1,h1=lineD(p,x,y,D0)
        print(name,n,'across: dD %.2f h %.2f'%((X[:2]-A)@nin-D0,X[2]),'| along: ds %.2f h %.2f'%(s1-s0,h1))
