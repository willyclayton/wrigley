import sys;sys.path.insert(0,'/tmp/wrig')
from rdbk import *
print('----')
for n,x,y in [('gard L',512,1160),('gard a',700,1171),('gard b',820,1180),('gard c',900,1178),('gard d',1000,1165),('stage leg',545,1135),('bud foot L',822,1148),('bud foot R',912,1150),('mast far?',1310,1185),('mast2',1425,1170),('far wall base',1250,1118),('table L',1170,1160),('table R',1290,1170),('lawn edge',1160,1140),('ped wall far',500,1140)]:
    q=hit(p,x,y);print(n,q)
def Hat(q,y): return H(q,y)
for q in ((-300,33),(-300,60),(-300,90),(-300,145),(-300,190),(-300,215)):
    X=[tuple(np.round(proj(p,np.array([*gr(*q),h]))[0])) for h in (-.46,9,12)];print(q,X)
print('====')
def at(x,n,h=6):
    es=np.arange(-380,-240,.1); xs=[proj(p,np.array([*gr(e,n),h]))[0][0] for e in es]; return round(float(es[np.abs(np.array(xs)-x).argmin()]),1)
for n in (45,60,80,100,110): print(n,{x:at(x,n) for x in (480,555,750,830,820,915,1170,1290)}, [round(H((at(650,n),n),y),1) for y in (1027,990,1045)])
