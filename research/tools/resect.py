"""Camera resection from ground-plane field points + triangulation (numpy only).
Field coords: u along RF line, v along LF line, z up (feet)."""
import numpy as np
def R_of(yaw,pitch,roll):
    cy,sy,cp,sp,cr,sr=np.cos(yaw),np.sin(yaw),np.cos(pitch),np.sin(pitch),np.cos(roll),np.sin(roll)
    f=np.array([cy*cp,sy*cp,-sp])            # forward (pitch>0 looks down)
    r=np.array([sy,-cy,0.0])                  # right
    d=np.cross(f,r)                           # down
    r2=cr*r+sr*d; d2=-sr*r+cr*d
    return np.vstack([r2,d2,f])
def project(p,X,cx,cy):
    C=p[:3]; R=R_of(*p[3:6]); f=p[6]
    q=(R@(np.atleast_2d(X)-C).T).T
    return np.c_[cx+f*q[:,0]/q[:,2], cy+f*q[:,1]/q[:,2]]
def lsq(fun,p0,it=200):
    p=np.array(p0,float); lam=1e-3
    r=fun(p); c=r@r
    for _ in range(it):
        J=np.empty((len(r),len(p)))
        for i in range(len(p)):
            dp=np.zeros(len(p)); dp[i]=1e-4*max(1,abs(p[i])); J[:,i]=(fun(p+dp)-r)/dp[i]
        A=J.T@J; g=J.T@r
        while True:
            try: step=np.linalg.solve(A+lam*np.diag(np.diag(A)+1e-9),-g)
            except np.linalg.LinAlgError: lam*=10; continue
            r2=fun(p+step); c2=r2@r2
            if c2<c: p=p+step; r=r2; c=c2; lam=max(lam/3,1e-9); break
            lam*=5
            if lam>1e12: return p,r
    return p,r
def calibrate(pts,size,p0):
    X=np.array([a for a,b in pts],float); x=np.array([b for a,b in pts],float); cx,cy=size[0]/2,size[1]/2
    fun=lambda p:(project(p,X,cx,cy)-x).ravel()
    p,r=lsq(fun,p0); return p,r.reshape(-1,2)
def ray(p,px,size):
    R=R_of(*p[3:6]); d=R.T@np.array([(px[0]-size[0]/2)/p[6],(px[1]-size[1]/2)/p[6],1.0]); return p[:3],d/np.linalg.norm(d)
def triangulate(rays):
    A=np.zeros((3,3)); b=np.zeros(3)
    for C,d in rays:
        M=np.eye(3)-np.outer(d,d); A+=M; b+=M@C
    X=np.linalg.solve(A,b); res=[np.linalg.norm((np.eye(3)-np.outer(d,d))@(X-C)) for C,d in rays]; return X,res
def on_plane(C,d,n,k):   # intersect with plane n.X=k
    t=(k-n@C)/(n@d); return C+t*d
