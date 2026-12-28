import sys; sys.path.insert(0,'/tmp/wrig')
from hz22 import *
p=np.load('/tmp/wrig/hz22b_80_41.npy'); k=1920/3517
# zp.jpg pixel -> full (1000+x/2, 900+y/2) -> 1920
def z(x,y): return onD(p,(1000+x/2)*k,(900+y/2)*k,0)
for a in sys.argv[1:]:
    x,y=map(float,a.split(',')); print(a,z(x,y))
