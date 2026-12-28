from rd7 import *
a5=lambda x,y:(1450+x/4,360+y/4);a6=lambda x,y:(330+x/3,370+y/3);o3=lambda x,y:(280+x/2,860+y/2);o4=lambda x,y:(960+x/2,860+y/2)
for q in [(-503.5,375.7),(-495.7,362.7),(-488.1,350.1),(-480.8,364.2),(-474.6,376.1)]:print(q,'at 100 ft px',pjg(*q,100),'at 125',pjg(*q,125))
A=(-488.1,350.1);B2=(-474.6,376.1)
print('tower ESE face: s,h', [ (n,onw(*a6(x,y),[A,B2])) for n,x,y in (('L top',93,97),('L foot',84,455),('row1 L',88,213),('row1 R',462,250),('row2 L',80,338),('row2 R',455,383),('mull',148,105),('m',183,110),('m',220,115),('m',262,122),('m',303,127),('m',340,135),('m',380,140),('m',417,145),('m',458,152),('R top',603,168))])
print('clock dots',[onw(*a6(x,y),[A,B2]) for x,y in ((340,163),(405,215),(414,258),(402,298),(372,326),(334,331),(295,316),(268,281),(260,238),(271,197),(302,170),(378,180))],'centre',onw(*a6(337,247),[A,B2]))
print('low dark piece left',[a6(8,372),a6(8,435),a6(78,440)])
# umbrellas on the terrace: centre pixel of tops; try deck depth by foot? tops at given heights
print('umbrella tops (crop o3): ray at set-backs of 6,12,18 behind the T line')
C=[('g',543,107),('g',648,110),('g',705,115),('g',836,115),('g',945,122),('g',1008,115),('g',1180,115),('g',1350,112),('r',545,127),('r',832,137),('r',1072,125),('r',1212,142)]
def off(line,d):
    out=[];L=[np.array(q) for q in line]
    for i,q in enumerate(L):
        a=L[max(0,i-1)];b=L[min(len(L)-1,i+1)];t=(b-a)/np.hypot(*(b-a));out.append(tuple(q+np.array([-t[1],t[0]])*d))
    return out
for c,x,y in C:print(c,[onw(*o3(x,y),off(T,d)) for d in (4,10,16,22)])
print('widths',[ (onw(*o3(a,125),off(T,10))[0],onw(*o3(b,125),off(T,10))[0]) for a,b in ((483,605),(785,888),(1113,1245),(1272,1428),(487,602),(783,880),(1022,1122))])
print('hedge panel',[onw(*o4(x,y),off(T,3)) for x,y in ((102,125),(222,143),(216,243),(125,243))])
print('string posts T front',[ (x,flo(*o4(x,470),-.46)) for x in (120,388,655)], [ (x,flo(*o3(x,450),-.46)) for x in (415,950,1215)])
# posts' plan from top: heights
print('post tops',[onw(*z,off(T,-8.5)) for z in (o4(120,220),o4(388,215),o4(655,230),o3(415,195),o3(950,205),o3(1215,190))])
print('lower umbrellas',[onw(*o3(x,390),off(T,-10)) for x in (762,830,897,957,1035,1080,1160)])
print('stage banner',[onn(*o3(x,y),109.5) for x,y in ((553,255),(938,268),(938,335),(553,325))],'roof',[onn(*o3(x,y),100) for x,y in ((395,345),(545,340),(950,350),(1100,372))])
print('bud neon',[onw(*o3(x,y),T) for x,y in ((527,215),(637,215),(637,240),(527,240))])
print('storefront heights: mull top row',[onw(*o4(x,y),T) for x,y in ((300,340),(300,392),(300,470),(100,345),(100,395))])
print('people/planter wall lawn north: top',flo(*o4(500,510),1.2))
print('retail SW glass foot at T0',[onw(*o3(x,y),T) for x,y in ((445,170),(445,400),(437,150))])
print('Starbucks bldg: sign, stripes, window',[onw(*o3(x,y),[(-422.6,217.8),(-398.7,227.5)]) for x,y in ((165,262),(343,262),(343,250),(343,273),(365,210),(365,306),(372,64),(372,205),(250,64),(360,372),(360,435),(440,60),(440,430))])
