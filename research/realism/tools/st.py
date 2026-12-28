import sys;sys.path.insert(0,'/tmp/wrig')
import io,contextlib
with contextlib.redirect_stdout(io.StringIO()):
    from fitbk import *
import numpy as np
from scipy.optimize import least_squares
bk=np.load('/tmp/wrig/cambk5.npy'); py=np.load('/tmp/wrig/campy.npy')
def P(c,e,n,h): return proj(c,np.array([*gr(e,n),h]))[0]
def onN(c,x,y,n):  # where the sight line crosses the plane n = const
    r=least_squares(lambda q:P(c,q[0],n,q[1])-np.array([x,y]),[-300,8]).x; return np.round(r,1)
def onE(c,x,y,e):
    r=least_squares(lambda q:P(c,e,q[0],q[1])-np.array([x,y]),[-25,3]).x; return np.round(r,1)
def gnd(c,x,y,h=-.46):
    r=least_squares(lambda q:P(c,q[0],q[1],h)-np.array([x,y]),[-290,40]).x; return np.round(r,1)
for n in (90,100,112): print('stage n',n,'banner L/top',onN(bk,555,988,n),'mid',onN(bk,654,988,n),'R/bot',onN(bk,749,1027,n),'canopy',onN(bk,553,1037,n),onN(bk,754,1043,n))
print('south bed corners',[(c,tuple(np.round(P(bk,*c,3.4))),tuple(np.round(P(bk,*c,-.46)))) for c in [(-277,-22),(-285,-26),(-281,-34),(-273,-30)]])
print('gate foot', gnd(bk,418,1172),gnd(bk,486,1178)); print('gate on e',onE(bk,418,1110,-272.5),onE(bk,486,1110,-272.5))
print('py north gate',gnd(py,1465,1215),gnd(py,1615,1220),gnd(py,1700,1215))
print('bed',[(c,tuple(np.round(P(py,*c,3.4))),tuple(np.round(P(py,*c,-.46)))) for c in [(-303,4),(-295,9),(-300,18)]])
print('stand',gnd(bk,812,1148),gnd(bk,912,1150))
print('wall tip',gnd(bk,517,1160),'garden wall foot',[tuple(gnd(bk,x,y)) for x,y in ((560,1166),(700,1172),(800,1180),(900,1184),(1000,1188))])
