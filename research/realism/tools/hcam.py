import numpy as np, math, json
from scipy.optimize import least_squares
W,H=960,720
P1=(-370.9,-217.2); P2=(-387.5,-185.5); ML=(-169.5,-160.6)
ring=[(-273.2,-189.1),(-273.5,-194.2),(-275.5,-199.0),(-279.3,-203.4),(-284.0,-206.7),(-293.7,-212.0),(-308.7,-216.2),(-326.3,-217.6),(-370.9,-217.2)]
def cam(p):
    e,n,h,yaw,pit,rol,f=p; F=np.array([math.sin(yaw)*math.cos(pit),math.cos(yaw)*math.cos(pit),math.sin(pit)]); R=np.array([math.cos(yaw),-math.sin(yaw),0]); U=np.cross(R,F)
    c,s=math.cos(rol),math.sin(rol); return np.array([e,n,h]),F,R*c+U*s,U*c-R*s,f
def pj(p,X): C,F,R,U,f=cam(p); d=np.asarray(X,float)-C; return np.array([W/2+f*(d@R)/(d@F),H/2-f*(d@U)/(d@F)])
def yat(p,q,x,y0=30):  # height at plan point q where the image row is y (solve)
    pass
def hgt(p,q,y):
    C,F,R,U,f=cam(p); lo,hi=-20,160
    for _ in range(60):
        m=(lo+hi)/2
        if pj(p,(*q,m))[1]>y: lo=m
        else: hi=m
    return m
if __name__=='__main__':
  for fp,sf in ((777,25),(777,200)):
    def res(q):
        p=q[:7]; h2,h2b,h3,h7=q[7:11]; r=[]
        r+=[(pj(p,(*P1,h2))[0]-347)/3]
        r+=[(pj(p,(*P2,35))[0]-140)/4,(pj(p,(*P2,15))[0]-139)/4]
        X=np.array([pj(p,(*c,h2)) for c in ring]); r+=[(X[:,0].max()-797.5)/2]
        # slab edge of level 2, top and bottom, along the Addison face
        for x,yt,yb in ((400,477,491),(500,482,497.5),(600,486,502),(700,492,507),(760,498,512)):
            for h,y in ((h2,yt),(h2b,yb)):
                Q=[pj(p,(*c,h)) for c in ring]; yy=y+40
                for a,b in zip(Q,Q[1:]):
                    if (a[0]-x)*(b[0]-x)<=0 and abs(a[0]-b[0])>1e-6: yy=a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0])
                r.append(min(80,max(-80,(yy-y)/2)))
        r+=list((pj(p,(*ML,32))-(917,485.5))/3)+list((pj(p,(*ML,19))-(922.5,530))/3)
        # uprights: column edges leaning
        for (x0,y0,x1,y1) in ((770,405,786,480),(787,500,795,550),(547,95,562,335),(451,75,466,465),(690,145,712,470)):
            # a vertical line through these: vanishing point test
            C,F,R,U,f=cam(p); up=np.array([0,0,1.]); 
            vx,vy=W/2+f*(up@R)/(up@F),H/2-f*(up@U)/(up@F); a=math.atan2(x1-x0,y1-y0); mx,my=(x0+x1)/2,(y0+y1)/2; b=math.atan2(mx-vx,my-vy); r.append((a-b)/0.006)
        r+=[(p[6]-fp)/sf,(p[2]-5.0)/0.5]
        r+=[(q[9]-30)/30,(q[10]-70)/30]; return np.array(r)
    best=None
    for e0,n0 in ((-400,-255),(-395,-275),(-440,-240),(-430,-262),(-450,-270),(-420,-250),(-470,-255),(-400,-290)):
        s=least_squares(res,[e0,n0,5.2,math.atan2(-310-e0,-205-n0),.12,0,777,15,12,30,70],x_scale=[10,10,1,.1,.05,.02,50,3,3,10,10],loss='soft_l1',max_nfev=800)
        if best is None or s.cost<best.cost: best=s
    p=best.x[:7]; print('f prior',fp,sf,'cost',round(best.cost,2),'cam e n h',np.round(p[:3],1),'yaw pitch roll deg',np.round(np.degrees(p[3:6]),2),'f',round(p[6],1),'h2 h2b',np.round(best.x[7:9],2))
    print(' resid',np.round(best.fun[:20],1))
    np.save('/tmp/wrig/hcam_%d.npy'%sf,p)
    # floor slabs read on the drum's limb and on the Addison face
    for nm,q,ys in (('limb e -274 n -192',(-273.6,-192),None),):
        print('  limb x at h 30,60,90',[tuple(np.round(pj(p,(*q,h)),0)) for h in (30,60,90)])
