import sys; sys.path.insert(0,'/tmp/wrig')
import numpy as np, math
from scipy.optimize import least_squares
W,H=1920,1080
za=lambda x,y:(440+.325*x,220+.325*y); zb=lambda x,y:(760+.35*x,520+.35*y); zc=lambda x,y:(1060+.3375*x,480+.3375*y)
def cam(p):
    global CX,CY
    e,n,h,yaw,pit,rol,f=p[:7]; F=np.array([math.sin(yaw)*math.cos(pit),math.cos(yaw)*math.cos(pit),math.sin(pit)]); R=np.array([math.cos(yaw),-math.sin(yaw),0]); U=np.cross(R,F)
    c,s=math.cos(rol),math.sin(rol); return np.array([e,n,h]),F,R*c+U*s,U*c-R*s,f
def pj(p,X): C,F,R,U,f=cam(p); d=np.asarray(X,float)-C; x,y=f*(d@R)/(d@F),-f*(d@U)/(d@F); k=1+p[12]*(x*x+y*y)/1e6; return np.array([W/2+p[10]+x*k,H/2+p[11]+y*k])
def ray(p,x,y):
    C,F,R,U,f=cam(p); X,Y=x-W/2-p[10],y-H/2-p[11]; a,b=X,Y
    for _ in range(6): k=1+p[12]*(a*a+b*b)/1e6; a,b=X/k,Y/k
    return C,F+R*a/f-U*b/f
def onH(p,x,y,h): C,r=ray(p,x,y); q=C+r*(h-C[2])/r[2]; return q[:2]
A=np.array([-275.4,-182.5]);B=np.array([-445.0,111.4]);L=np.linalg.norm(B-A);d=(B-A)/L;nin=np.array([-d[1],d[0]])
def onD(p,x,y,D):  # (s,height) on the plane D feet in from the Clark face
    C,r=ray(p,x,y); t=(D-(C[:2]-A)@nin)/(r[:2]@nin); q=C+r*t; return round(float((q[:2]-A)@d),1),round(float(q[2]),1)
def sd(q): return round(float((q-A)@d),1),round(float((q-A)@nin),1)
def oval(e,n,a,b,h,N=180):
    o=[]
    for k in range(N):
        t=k/N*2*math.pi;c,s=math.cos(t),math.sin(t);o.append((e+a*np.sign(c)*abs(c)**(2/2.4),n+b*np.sign(s)*abs(s)**(2/2.4),h))
    return o
P=[('NE foot',(*B,0),(1234.5,968),1),('NE pier foot',(-472.7,108.5,0),(1363,928),1),('band NE',(-472.7,108.5,None),zc(1045,218),1),('band NW',(-540.1,71.0,None),zc(1527,15),1)]
def res(q,lab=None):
    p=q;hb,hd,hp=q[7:10];r=[]
    def ad(n,v,w):
        r.extend(list(np.atleast_1d(v)*w)); 
        if lab is not None: lab.append((n,np.round(v,1)))
    for n,X,xy,w in P[:1]: ad(n,pj(p,(X[0],X[1],hb if X[2] is None else X[2]))-xy,w)
    ad('NE podium top',pj(p,(*B,hp))-(1246.5,839),1)
    # the podium's top edge along Clark, by perpendicular distance
    for x,y in (za(120,680),za(300,765),za(480,855),za(640,935)):
        s,h=onD(p,x,y,0); ad('pod edge s%d'%s,h-hp,2)
    # wall foot on Clark
    for x,y in (za(150,915),za(255,985),za(380,1060),za(505,1130),za(655,1210),zb(490,740),zb(715,890),zb(945,1035)):
        s,h=onD(p,x,y,0); ad('foot s%d'%s,h,2)
    O=np.array([pj(p,X) for X in oval(-331.1,-189.4,54.4,28,hd)]); 
    ad('drum L',O[:,0].min()-za(68,120)[0],1);ad('drum R',O[:,0].max()-za(962,120)[0],1);ad('drum T',O[:,1].min()-za(480,62)[1],1);ad('drum B',O[:,1].max()-za(330,187)[1],1)
    C,F,R,U,f=cam(p); vx,vy=W/2+p[10]+f*R[2]/F[2],H/2+p[11]-f*U[2]/F[2]
    for x0,y0,x1,y1 in ((1246.5,839,1234.5,968),(1411,553,1369,880),(461,262,476,435),(861.5,642.5,859.7,751),(1574.5,486,1534,748)):
        a=(x1-x0)/(y1-y0); m=((x0+x1)/2,(y0+y1)/2); ad('up%d'%m[0],((vx-m[0])/(vy-m[1])-a)*200,1)
    ad('hd',(hd-98.8),.7);ad('hb',hb-92.8,.7);ad('f',(q[6]-FP)/FS,1);ad('pp',(q[10:12]-np.array([-114,-50]))/np.array([20,PS]),1);ad('k',q[12]/.03,1)
    return np.array(r)

FP,FS,PS=1456,25,40
if __name__=='__main__':
  for FP,FS,PS in ((1456,25,40),(1456,80,41)):
    best=None
    for e0,n0 in ((-150,330),(-200,380),(-280,390),(-230,300)):
      for F in (1300,1600):
        T=(-400,-60)
        s=least_squares(res,[e0,n0,230,math.atan2(T[0]-e0,T[1]-n0),-.35,0,F,92,98,31,0,0,0],x_scale=[20,20,20,.1,.1,.02,200,3,3,3,30,30,.02],loss='soft_l1',f_scale=3,max_nfev=2000)
        if best is None or s.cost<best.cost: best=s
    q=best.x;np.save('/tmp/wrig/hz22_%d_%d.npy'%(FS,PS),q);l=[];res(q,l)
    print('prior',FP,FS,PS,'cost',round(best.cost,1),'cam',np.round(q[:3],1),'ypr',np.round(np.degrees(q[3:6]),2),'f',round(q[6]),'band',round(q[7],1),'drum',round(q[8],1),'podium',round(q[9],1),'pp,k',np.round(q[10:],3))
    print('   pier foot sd',sd(onH(q,1363,928,0)),'band NE',sd(onH(q,1411,553,q[7])),'band NW',sd(onH(q,1574.7,486,q[7])),'mapped',sd(np.array([-472.7,108.5])),sd(np.array([-540.1,71.0])),sd(np.array([-467.2,99.2])));print('  ',' | '.join('%s %s'%(a,b) for a,b in l))
