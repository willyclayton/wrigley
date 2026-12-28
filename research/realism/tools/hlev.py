import sys; sys.path.insert(0,'/tmp/wrig')
from hcam import *
p=np.load('/tmp/wrig/hcam_200.npy')
def se(e,n,a,b,N=720):
    o=[]
    for k in range(N):
        t=k/N*2*math.pi;c,s=math.cos(t),math.sin(t);o.append((e+a*np.sign(c)*abs(c)**(2/2.4),n+b*np.sign(s)*abs(s)**(2/2.4)))
    return o
def near(ringp,x,y):  # height at which the ring's nearest side crosses x at y
    lo,hi=-5,150
    def yy(h):
        Q=[pj(p,(*c,h)) for c in ringp]; C=p[:2]; best=None
        for i in range(len(Q)):
            a,b=Q[i],Q[(i+1)%len(Q)]
            if (a[0]-x)*(b[0]-x)<=0 and a[0]!=b[0]:
                d=math.hypot(ringp[i][0]-C[0],ringp[i][1]-C[1])
                if best is None or d<best[0]: best=(d,a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0]))
        return best and best[1]
    for _ in range(40):
        m=(lo+hi)/2; v=yy(m)
        if v is None: return None
        if v>y: lo=m
        else: hi=m
    return round(m,1)
for nm,R in (('drum 54.4x28',se(-331.1,-189.4,54.4,28)),('drum 53.5x28',se(-329,-190,53.5,28)),('outline',ring)):
    print(nm)
    for x,L in ((546,[('7 top',74),('7 bot',88),('6 top',149),('5 top',213),('4 top',281),('3 top',352)]),(690,[('rim',27),('7 top',128),('6 top',194),('5 top',249),('4 top',307),('3 top',371)])):
        print('  x',x,[(n,near(R,x,y)) for n,y in L])
# the corner column P1 and the wing corner P2, and the far wing's rows at its near corner
print('P1 slab 3 (y 340-365)',[round(hgt(p,P1,y),1) for y in (340,367,477,490)])
print('P2 wing corner x140: band top/3rd',[ (y,round(hgt(p,P2,y),1)) for y in (375,390,560)])
