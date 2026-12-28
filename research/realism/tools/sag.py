import numpy as np, json
z=[q for q in json.load(open('/tmp/wrig/v19.json')) if q['n']=='cf22'][0]
C=np.array(z['pos']);F=np.array(z['look'])-C;F/=np.linalg.norm(F);r=np.array([F[1],-F[0],0]);r/=np.linalg.norm(r);u=np.cross(r,F)
f=800/np.tan(np.radians(z['hfov']/2))
yaw=-.8634;R=np.array([-np.cos(yaw),-np.sin(yaw)]);N=np.array([-np.sin(yaw),np.cos(yaw)])
def ray(px,py,ro):
    x,y=520+px/5.769-800,540+py/5.769-450;c,s=np.cos(ro),np.sin(ro);x,y=c*x-s*y,s*x+c*y
    return F+x/f*r-y/f*u
def at(px,py,h,ro):
    d=ray(px,py,ro);k=(h-C[2])/d[2];p=(C+k*d)[:2]-[362,302];return round(float(p@R),1),round(float(p@N),1)
for ro in(np.radians(-1.03),np.radians(1.03)):
  for h in(88.1,91):
    print(round(ro,3),h,{k:at(*v,h,ro) for k,v in dict(TL=(95,155),q1=(330,222),TC=(745,272),q3=(1080,255),TR=(1395,195),backL=(130,115),backR=(1395,175),pole=(722,238)).items()})
  print('ours',{k:at(*v,88.1,ro) for k,v in dict(TL=(95,310),TC=(740,360),TR=(1355,340),bL=(125,268),bR=(1340,290)).items()})
