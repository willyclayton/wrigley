import sys;sys.path.insert(0,'/tmp/wrig')
from fit22c import *
p=np.load('/tmp/wrig/cam22c.npy');N=lambda X,Y:(X*.3,888+Y*.3)
def at(X,Y,h):
    q=ground(p,[N(X,Y)],h)[0];return (round(float(q@GE),1),round(float(q@GN),1))
def pg(e,n,h):
    q=proj(p,np.array([[*(GE*e+GN*n),h]]))[0];return (round(q[0]/.3),round((q[1]-888)/.3))
if __name__=='__main__':
    for e in(-253.5,-249.5):
        for n,h in((280.6,76.2),(280.6,20.3),(280.6,30.4),(247.3,20.3),(247.3,-.46),(389,76.2)):print('mapped',e,n,h,'->',pg(e,n,h))
    print('measured top corner (632,485) at 72.6, 76.2',at(632,485,72.6),at(632,485,76.2),at(632,485,80))
    print('terrace corner (755,1480)',at(755,1480,20.3),at(755,1480,24));print('base corner foot (800,1755)',at(800,1755,-.46))
    print('east canopy: tip (1000,1412),(1005,1455), root (745,1445),(745,1480)',[at(x,y,20.3) for x,y in((1000,1412),(1005,1455),(745,1445),(745,1480))])
    print('post foot under canopy (915,1700)',at(915,1700,-.46))
    print('six corner top (175,205)?',at(232,215,92.2),at(170,205,92.2),'foot',at(270,450,73))
    print('board corners',[ (x,y) for x,y in ((500,782),(560,1190),(268,1240),(205,820))])
    for s,h in ((154.1,60.5),(154.2,34.9)):
        t=np.array([54.5,-1.4])/54.52;e,n=np.array([-303.5,282])+t*(s-109.7);print('board from bk18 ->',pg(e,n-1.5,h))
    print('window head/foot: upper (560,585) foot (570,735); tall top?; soffit (700,1215)',pg(-254,280.6,71.2),pg(-254,280.6,63),pg(-254,280.6,30.4))
    print('string posts feet (120,1995)?,(465,1975)',at(465,1975,-.46),at(115,1998,-.46))
