import numpy as np
from scipy.optimize import least_squares
F=[((0,0,0),798.7,420),((90,90,.3),796.5,478),((42.8,42.8,1),798,444.8),((0,127.6,0),936.7,459.5),((127.6,0,0),659.2,455.5),((110,110,0),798.7,493.7)]
Bd=[(0,1,536.5,566.9),(1,1,761.8,573.8),(.5,1,649.1,587.1),(0,0,539.3,636.7),(1,0,762.2,651.5),(.5,0,652.2,661.9),(.25,1,520+330/5.769,540+222/5.769),(.75,1,520+1080/5.769,540+255/5.769)]
W=75.
def pj(p,X):
    d=np.array(X,float)-p[:3];a,e,ro,f=p[3],p[4],p[5],p[6]*1000
    Fw=np.array([np.cos(e)*np.cos(a),np.cos(e)*np.sin(a),np.sin(e)]);r=np.array([np.sin(a),-np.cos(a),0]);u=np.cross(r,Fw)
    x,y=f*(d@r)/(d@Fw),-f*(d@u)/(d@Fw);c,s=np.cos(ro),np.sin(ro);return np.array([800+c*x-s*y,450+s*x+c*y])
def bpt(q,s,t,H):
    lat,n,foot,sag,yaw=q;R=(W*W/4+sag*sag)/(2*sag);h=np.arcsin(W/2/R);a=-h+2*h*s;x=np.sin(a)*R;z=np.cos(a)*R-R+sag
    N=np.array([-np.sin(yaw),np.cos(yaw)]);Rt=np.array([-np.cos(yaw),-np.sin(yaw)]);P=np.array([362,302])+Rt*(lat+x)+N*(n+z);return [P[0],P[1],foot+t*H]
def go(H,foot=None,sag=None):
    def res(p):
        q=list(p[7:12]); 
        if foot: q[2]=foot
        if sag: q[3]=sag
        o=[]
        for X,x,y in F:o+=list(pj(p,X)-[x,y])
        for s,t,x,y in Bd:o+=list(pj(p,bpt(q,s,t,H))-[x,y])
        return np.array(o)
    r=least_squares(res,[583,608,264,np.arctan2(-1,-1)%(2*np.pi),-.35,.02,1.19,0,7,59,8,-.8634],x_scale=[50,50,50,.1,.1,.05,.1,5,5,5,5,.1]);J=r.jac
    try: sd=np.sqrt(np.diag(np.linalg.inv(J.T@J)))
    except Exception: sd=np.zeros(12)
    return r,sd
for a in((29,),(27.6,),(29,59),(29,63),(29,59,11),(29,None,6)):
    r,sd=go(*a);print(a,'rms %.2f'%np.sqrt(2*r.cost/28),np.round(r.x,2),'sd',np.round(sd[7:],2))
    if a==(29,):print(np.round(r.fun.reshape(-1,2),1).tolist())
