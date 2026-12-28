import numpy as np
from scipy.optimize import least_squares
def pj(p,X):
    d=np.array(X,float)-p[:3];a,e,ro,f=p[3],p[4],p[5],p[6]*1000
    Fw=np.array([np.cos(e)*np.cos(a),np.cos(e)*np.sin(a),np.sin(e)]);r=np.array([np.sin(a),-np.cos(a),0]);u=np.cross(r,Fw)
    x,y=f*(d@r)/(d@Fw),-f*(d@u)/(d@Fw);c,s=np.cos(ro),np.sin(ro);return np.array([800+c*x-s*y,530+s*x+c*y])
def line(p,A,B,x0,y0):
    a=pj(p,A);b=pj(p,B);t=(x0-a[0])/(b[0]-a[0]);return a[1]+t*(b[1]-a[1])-y0
def res(p,full=False):
    lat,n,foot,H=p[7:11];yaw=-.8634;N=np.array([-np.sin(yaw),np.cos(yaw)]);R=np.array([np.cos(yaw),np.sin(yaw)])*1.
    # viewer from plate: right = -street right = (cos yaw, sin yaw)
    c=np.array([362,302])+R*lat+N*n;o=[]
    w=lambda X,x,y,s=1:o.extend((pj(p,X)-[x,y])/s)
    w((0,0,0),1240,1047,2);w((90,90,.2),780,862,1);w((42.8,42.8,.83),943,912,2)
    o.append(line(p,(0,20,0),(0,60,0),100,964)/2);o.append(line(p,(20,0,0),(60,0,0),1580,967)/2)
    q=pj(p,(283,283,0));o.append((q[1]-772)/2);q=pj(p,(283,283,11.3));o.append((q[1]-711)/2)
    for s,x in((-37.5,522),(37.5,946)):
        P=c+R*s;w((P[0],P[1],foot),x,411);w((P[0],P[1],foot+H),x,262 if x<800 else 249)
    o.append((H-27)/.5);o.append(n/8);o.append(lat/30)
    return np.array(o)
best=None
for f in(2,3,4,6):
  for z in(15,30,50):
    r=least_squares(res,[-60,-30,z,.8,0,0,f,0,0,60,27],x_scale=[20,20,10,.1,.1,.02,1,10,5,5,2])
    if best is None or r.cost<best.cost:best=r
r=best;J=r.jac;print('cost',r.cost,np.round(r.x,2));print('sd',np.round(np.sqrt(np.diag(np.linalg.inv(J.T@J))),2));print(np.round(r.fun,1))
