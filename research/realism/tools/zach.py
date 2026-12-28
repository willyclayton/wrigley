import io,contextlib,sys
with contextlib.redirect_stdout(io.StringIO()):
    exec(open('/tmp/wrig/st.py').read().split("for n in (90")[0])
a0=np.array([-288.2,-165.4]); 
import math
# Clark face: from (-289.8,-158.7) to (-434.1,148.5)  (these are grid or field?)
A=np.array([-289.8,-158.7]); B=np.array([-434.1,148.5]); L=np.linalg.norm(B-A); d=(B-A)/L; nin=np.array([-d[1],d[0]])
print('L',L)
def on(c,x,y,D):
    r=least_squares(lambda q:proj(c,np.array([*(A+d*q[0]+nin*D),q[1]]))[0]-np.array([x,y]),[150,40]).x; return tuple(np.round(r,1))
def fwd(c,s,D,h): return tuple(np.round(proj(c,np.array([*(A+d*s+nin*D),h]))[0]))
if __name__=='__main__':
    print('--- D=0')
    for nm,x,y in [('win panel L',75,960),('win panel R',457,960),('win panel top',300,934),('win panel bot',300,990),('west L',632,960),('west R',733,960),('podium top',400,905),('tower face L',850,720),('tower top',850,713),('tower foot',830,1140),('shopbase',800,1140),('tower win L',905,770),('pier BBQ L',1385,1040),('BBQ panel L',1415,990),('podium top N',1450,942),('step to 2 storey',1735,1000),('2st top',1800,820),('BIG STAR L',1785,980),('BIG STAR R',1855,980),('pier',1235,1000)]: print(nm,on(py,x,y,0))
    print('--- D=26')
    for nm,x,y in [('bay L',705,330),('bay R',925,350),('bay R edge glass',905,340),('band S corner',675,151),('band S corner bot',675,282),('band N top',1746,432),('slab N glass',1740,560),('floor ends N',1780,540),('slab top L',300,195),('slab top R',1000,340),('floor1 line',200,300),('HOTEL L',1558,440),('Z L',1558,440),('Y R',1730,480)]: print(nm,on(py,x,y,26))
    print('ends',fwd(py,L,0,30),fwd(py,L,26,83),fwd(py,L,26,98),fwd(py,200,26,98))
