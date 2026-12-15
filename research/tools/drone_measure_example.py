# Working script kept for reference: pixel picks and the fit used in heights.md. Loads/saves intermediate .npy files in the current directory (q.npy seeds the fit; regenerate by running a free fit first).
import sys; sys.path.insert(0,'/home/user/wrigley/research/tools')
import numpy as np; from resect import *
np.set_printoptions(precision=1,suppress=True)
pi=np.load('pi.npy'); S=(1280,720)
def two_corner(pa,pb,W):
    Ca,da=ray(pi,pa,S); Cb,db=ray(pi,pb,S)
    best=None
    for ta in np.arange(100,900,0.5):
        A=Ca+ta*da; tb=(A[2]-Cb[2])/db[2]; B=Cb+tb*db; e=abs(np.linalg.norm(A-B)-W)
        if best is None or e<best[0]: best=(e,A,B)
    return best[1],best[2]
def height_on_vertical(P,px):
    C,d=ray(pi,px,S)  # closest z on vertical line through P(u,v)
    # solve min distance between ray and vertical line
    w=np.array([0,0,1.0]); A=np.array([[d@d,-d@w],[d@w,-w@w]]); b=np.array([(np.r_[P[:2],0]-C)@d,(np.r_[P[:2],0]-C)@w]); t,s=np.linalg.solve(A,b); return s
A,B=two_corner((429.6,453.9),(609.6,462.6),75.0); print('scoreboard top corners',A,B)
print('  bottom z L,R',height_on_vertical(A,(431.3,517.8)),height_on_vertical(B,(609.6,526.5)))
for W in (70,80):
    A2,B2=two_corner((429.6,453.9),(609.6,462.6),W); print('  if width',W,'top z',A2[2],'bottom',height_on_vertical(A2,(431.3,517.8)))
# bleacher rear deck above street (z=0 assumed at street)
C,d=ray(pi,(530.4,685.2),S); G=on_plane(C,d,np.array([0,0,1.0]),0); print('street pt',G,'deck rail z',height_on_vertical(G,(530.4,636.1)))
# light banks on 3B side: ends intersect plane z
for zz in (105,115,125):
    for nm,a,b in (('LF-most',(1000,218.3),(1123.3,240)),('middle',(870,195),(960,213.3))):
        Pa=on_plane(*ray(pi,a,S),np.array([0,0,1.0]),zz); Pb=on_plane(*ray(pi,b,S),np.array([0,0,1.0]),zz); print('z',zz,nm,'bank length',np.linalg.norm(Pa-Pb),Pa,Pb)
