import numpy as np
from scipy.optimize import least_squares
# local: x viewer's right, y up, z toward viewer (street), wall ends at z=0, bows to SAG
W=75
def wall(s,sag):
    R=(W*W/4+sag*sag)/(2*sag);h=np.arcsin(W/2/R);a=-h+2*h*s;return np.array([np.sin(a)*R, np.cos(a)*R-R+sag])
# s, height frac(0 foot,1 top), px, py
obs=[(0,1,147,358),(1,1,1139,370),(0,0,50,632),(1,0,1234,640),(.5,0,645,512),(.5,1,645,238),(.25,0,300,545),(.75,0,985,547),(.25,1,390,262),(.75,1,893,268)]
def pj(p,X,w=1280,h=853):
    cx,cy,cz,yaw,pit,rol,f=p[:7];d=X-np.array([cx,cy,cz])
    F=np.array([np.sin(yaw)*np.cos(pit),np.sin(pit),-np.cos(yaw)*np.cos(pit)]);r=np.array([np.cos(yaw),0,np.sin(yaw)]);u=np.cross(r,F)
    c,s=np.cos(rol),np.sin(rol);r2=c*r+s*u;u2=-s*r+c*u;f*=1000
    return np.array([w/2+f*d@r2/(d@F),h/2-f*d@u2/(d@F)])
def run(sag,Hh,foot,free):
    def res(p):
        s,H_=(p[7],p[8]) if free else (sag,Hh);o=[]
        for a,t,x,y in obs:
            q=wall(a,abs(s)+.1);X=np.array([q[0],foot+t*H_,q[1]]);o+=list(pj(p,X)-[x,y])
        return o
    best=None
    for z in(30,60,100,150):
        for f in(.8,1.3,2):
            r=least_squares(res,[0,6,z,0,np.arctan2(65,z),0,f]+([sag,Hh] if free else []))
            if best is None or r.cost<best.cost:best=r
    return best
for a in((6,29,59.5,False),(6,29,59.5,True)):
    b=run(*a);print(a,'rms',np.sqrt(2*b.cost/20),np.round(b.x,3),'hfov',np.degrees(2*np.arctan(.64/b.x[6])));print(np.round(b.fun.reshape(-1,2),0).tolist())
print('--- eye height 5.5 above walk; H fixed')
def run2(Hh,sag=None,foot=None):
    def un(p): return (p[7] if sag is None else sag),(p[8] if foot is None else foot)
    def res(p):
        s,ft=un(p);q=list(p[:7]);q[1]=5.5;o=[]
        for a,t,x,y in obs:
            w=wall(a,abs(s)+.1);o+=list(pj(q,np.array([w[0],ft+t*Hh,w[1]]))-[x,y])
        return o
    best=None
    for z in(50,80,120):
        for f in(1.,1.5,2):
            r=least_squares(res,[0,5.5,z,0,.8,0,f,8,59])
            if best is None or r.cost<best.cost:best=r
    return best
for a in((29,),(27.6,),(29,None,59),(29,8,None),(29,10,None),(29,10,59),(29,6,None)):
    b=run2(*a);print(a,'rms %.1f'%np.sqrt(2*b.cost/20),np.round(b.x,3))
