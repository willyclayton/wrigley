import sys;sys.path.insert(0,'/tmp/wrig')
from osmfit import *
from scipy.optimize import least_squares
W,H=4000,2250
ways={w['id']:w for w in O if w['type']=='way'}
def poly(i):return np.array([ll(p['lon'],p['lat']) for p in ways[i]['geometry']])
GE=np.array([.9964,-.0842]);GN=np.array([.0842,.9964])
BY=np.array(json.load(open('/tmp/wrig/bays.json')))
def L(k,o=0):
    s=k+.22*min(1,k/10,(56-k)/10);b=BY[int(round(s*100))];return b[:2]+b[2:]*o
P=[]
def a(n,X,px,w=1):P.append((n,np.array(X,float),np.array(px,float),w))
for k,x,y in [(22,1131,1679),(23,1230,1709.5),(24,1344.5,1741),(25,1474.5,1769.5),(26,1612.7,1789),(27,1761,1799),(29,2067.3,1799),(30,2218.2,1793),(31,2362.7,1779.5),(32,2497.7,1757),(33,2623.6,1732.7),(34,2731,1704.5),(35,2828.8,1661),(36,2905,1632),(37,2976.7,1598.8),(38,3045.8,1567.5),(39,3110,1535),(40,3171.7,1503),(41,3229,1471.7),(42,3275.8,1442.5)]:a(f'f{k}',[*L(k),41.5],(x,y))
for k,x,y in [(7,527.7,1168.6),(8,544.5,1212.7),(16,786,1417),(17,830,1462),(22,1130,1648),(23,1232,1681),(0,404,1048.3)]:a(f'e{k}',[*L(k),45.8],(x,y),.6)
OUT=1.3
for k,x,y in [(35,2806.8,1958),(36,2884,1918),(37,2954.5,1876),(38,3020.5,1838.6),(40,3150,1766),(41,3202,1732)]:a(f'g{k}',[*L(k,OUT),0],(x,y))
h=poly(1265761908);hg=np.c_[h@GE,h@GN];sw=h[np.argmin(hg.sum(1))];nw=h[np.argmin(hg[:,0]-hg[:,1])]
fh=poly(210328543);fg=np.c_[fh@GE,fh@GN];fsw=fh[np.argmin(fg.sum(1))]
a('hsw',[*sw,-.46],(396,1316));a('hnw',[*nw,-.46],(306.7,1240));a('fsw',[*fsw,0],(312.3,1148.3))
def cam(p):
    C=np.array(p[:3]);yaw,pit,F,roll=p[3:7];cp=np.cos(pit);f=np.array([np.cos(yaw)*cp,np.sin(yaw)*cp,np.sin(pit)]);r=np.array([np.sin(yaw),-np.cos(yaw),0]);u=np.cross(r,f);c,s=np.cos(roll),np.sin(roll);return C,f,r*c+u*s,u*c-r*s,F
def proj(p,X):
    C,f,r,u,F=cam(p);d=np.atleast_2d(X)-C;z=d@f;x=d@r/z;y=-(d@u)/z;k=p[7] if len(p)>7 else 0;q=1+k*(x*x+y*y);return np.c_[W/2+F*x*q,H/2+F*y*q]
def ray(p,px):
    C,f,r,u,F=cam(p);px=np.atleast_2d(px);xd=(px[:,0]-W/2)/F;yd=(px[:,1]-H/2)/F;x,y=xd.copy(),yd.copy();k=p[7] if len(p)>7 else 0
    for _ in range(12):q=1+k*(x*x+y*y);x,y=xd/q,yd/q
    return C,f+x[:,None]*r-y[:,None]*u
def ground(p,px,h=-.46):
    C,d=ray(p,px);t=(h-C[2])/d[:,2];return (C+d*t[:,None])[:,:2]
P0=np.array([-408.2,-410.4,223.5]);d=np.array([197.3,190.6,0])-P0
p0=np.array([*P0,np.arctan2(d[1],d[0]),np.arctan2(d[2],np.hypot(d[0],d[1])),W/2/np.tan(np.radians(65.9/2)),np.radians(.1),0.])
XX=np.array([q[1] for q in P]);PX=np.array([q[2] for q in P]);WW=np.array([q[3] for q in P])
sc=[10,10,10,.02,.02,60,.01,.02]
def fit(mask,k1=True):
    n=8 if k1 else 7
    fn=lambda p:((proj(p,XX)-PX)*WW[:,None])[mask].ravel()
    return least_squares(fn,p0[:n],x_scale=sc[:n],loss='soft_l1',f_scale=4)
if __name__=='__main__':
    all_=np.ones(len(P),bool);names=[q[0] for q in P]
    for k1 in(0,1):
        s=fit(all_,k1);p=s.x;e=proj(p,XX)-PX;print('k1' if k1 else 'no',p.round(4).tolist(),'hfov',round(np.degrees(2*np.arctan(W/2/p[5])),1),'rms',round(float(np.sqrt((e**2).mean())),2))
        print(' '.join(f'{n}:{x:.0f},{y:.0f}' for n,(x,y) in zip(names,e)))
        if k1:np.save('/tmp/wrig/cam22c.npy',p)
        m=np.array([n not in('hsw','hnw','fsw') for n in names]);s=fit(m,k1);e=proj(s.x,XX)-PX;print('  without far ground',[(n,e[i].round(0).tolist()) for i,n in enumerate(names) if not m[i]],s.x.round(3).tolist())
    gp=ground(p,PX[[names.index(n) for n in('hsw','hnw','fsw')]]);print('grid of picked',np.c_[gp@GE,gp@GN].round(1).tolist(),'mapped',[(sw@GE).round(1),(sw@GN).round(1)],[(nw@GE).round(1),(nw@GN).round(1)],[(fsw@GE).round(1),(fsw@GN).round(1)])
    M=np.array([[838,1192],[735,1062],[588,912],[494,817]],float);M=np.c_[M[:,0]/1.5,950+M[:,1]/1.5];g=ground(p,M);print('masts',np.c_[g@GE,g@GN].round(1).tolist())
