import json,math,numpy as np
from scipy.optimize import least_squares
B=np.array(json.load(open('/tmp/wrig/bays.json')))
def P(k,o,y):
    q=B[int(round(k*100))];return np.array([q[0]+q[2]*o,q[1]+q[3]*o,y])
bl=lambda k:k+.22*max(0,min(1,k/10,(56-k)/10))
W,H=1280,715
cx={2:160,3:213,4:272,5:333,6:403,7:477,8:558,9:650,10:750,11:859,12:982,13:1119,14:1267}
top={2:388,3:383,4:378,5:371,6:363,7:354,8:345,9:330,10:325,11:313,12:300,13:286,14:273}
def cam(p):
    u,v,h,yaw,pit,f,roll=p
    F=np.array([math.cos(yaw)*math.cos(pit),math.sin(yaw)*math.cos(pit),math.sin(pit)]);R=np.array([math.sin(yaw),-math.cos(yaw),0]);U=np.cross(R,F)
    c,s=math.cos(roll),math.sin(roll);return np.array([u,v,h]),F,R*c+U*s,U*c-R*s,f
def proj(p,X):
    C,F,R,U,f=cam(p);d=X-C;z=d@F;return W/2+f*(d@R)/z,H/2-f*(d@U)/z
if __name__=='__main__':
    def res(p,yt=45.5):
        r=[]
        for k in cx:
            x,y=proj(p,P(bl(k),0,yt));r+=[x-cx[k],(y-top[k])*.7]
        C,F,R,U,f=cam(p); # horizon at y=568 (eye level of standing adults)
        d=np.array([math.cos(p[3]),math.sin(p[3]),0]);r.append((H/2-f*(d@U)/(d@F)-566)*.5);r.append((p[2]-6)*3)
        return r
    best=None
    for u,v in((-330,150),(-380,250),(-300,220),(-420,150),(-300,60),(-360,60),(-340,320)):
        for yaw in(-.3,.1,.5,.9):
            for f in(900,1200):
                s=least_squares(res,[u,v,6,yaw,.2,f,0],x_scale=[20,20,1,.1,.1,100,.02],loss='soft_l1',f_scale=3,max_nfev=400)
                if best is None or s.cost<best.cost:best=s
    p=best.x;print(best.cost,np.round(p,3),'hfov',2*math.degrees(math.atan(W/2/p[5])));print(np.round(res(p),1))
    json.dump(list(p),open('/tmp/wrig/w18cam.json','w'))
    C,F,R,U,f=cam(p);l=C+F*200;print('pos',np.round(C,1).tolist(),'look',np.round(l,1).tolist(),'roll',math.degrees(p[6]))
