import sys;sys.path.insert(0,'/tmp/wrig')
from fitbk5 import *
p=np.load('/tmp/wrig/cambk5.npy')[:7]
def st(q):
    X=gr(*q);d=BY[:,:2]-X;o=-(d*BY[:,2:]).sum(1);t=np.abs((d-0*BY[:,2:])@np.array([0,0]))
    dist=np.hypot(d[:,0],d[:,1]);i=dist.argmin();return round(i/100,2),round(dist[i],1)
for e,n in ((-292,-10),(-291.5,-7),(-296,-7),(-292,-15),(-287,-7)):
    print('pyl',e,n,[tuple(np.round(proj(p,np.array([*gr(e,n),h]))[0])) for h in (-.46,30,34,38)])
def H(q,y):
    a=[(h,proj(p,np.array([*gr(*q),h]))[0][1]) for h in np.arange(0,60,.25)];return min(a,key=lambda t:abs(t[1]-y))[0]
print('pylon top H',H((-292,-10),485),'fin top',H((-292,-10),499),'split',H((-292,-10),640))
print('planter top H (y1078)',H((-277,-32),1078),'cap low',H((-277,-32),1100))
print('banks plinth/hd',[ (y,H((-258,-37),y)) for y in (1213,1130,1040,1000,960,900)])
for n,x,y in [('band1 L',160,1262),('band1 R',800,1318),('band2 L',160,1348),('band2 R',735,1393),('spine a',715,1440),('spine b',760,1370),('spine c',830,1310),('spine d',900,1284),('spine e',1000,1262),('spine f',1100,1240),('spine g',1300,1212),('in a',865,1440),('in b',880,1360),('in c',920,1320),('in d',1000,1280),('in e',1100,1255),('in f',1300,1222),('in g',1400,1200),('x1 L',930,1325),('x1 R',1400,1358),('x2 L',890,1402),('x2 R',1300,1436),('x0L',1000,1285),('x0R',1400,1305),('bin',1385,1170),('table2',1290,1155)]:
    q=hit(p,x,y);print(n,q,'station,out',st(q))
