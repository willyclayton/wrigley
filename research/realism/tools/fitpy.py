import sys;sys.path.insert(0,'/tmp/wrig')
from fitbk import *
g=lambda e,n,h=G:np.array([*gr(e,n),h])
fix=[('pyL',(-292,-15),(1029,1246),1.),('pyR',(-287,-7),(1257,1255),1.),('nS',(-295,9),(1697,1225),1.),('nst',(-300,18),(1867,1213),.6),('sSE',(-273,-30),(390,1333),1.),('sSW',(-281,-34),(283,1297),1.)]
def fn(p,lab=None):
    r=[];ho,hc,hs=p[7:10]
    def ad(n,v,w):
        v=np.atleast_1d(v);r.extend(list(v*w)); 
        if lab is not None:lab.append((n,np.round(v,1)))
    for i,(n,q,px,w) in enumerate(fix):ad(n,proj(p,g(*q))[0]-px,w)
    ad('capL',proj(p,g(-292,-15,hc))[0]-(1019,1125),.6);ad('capR',proj(p,g(-287,-7,hc))[0]-(1255,1121),.6)
    f=lambda t,h:g(-292+5*t,-15+8*t,h)
    ad('gtL',proj(p,f(p[10],ho))[0]-(1031,272),1);ad('gtR',proj(p,f(p[11],ho))[0]-(1163,241),1)
    ad('gsL',proj(p,f(p[10],hs))[0]-(1039,527),1);ad('gsR',proj(p,f(p[11],hs))[0]-(1175,505),1)
    ad('spcap',proj(p,g(-277,-22,p[12]))[0]-(803,1137),.7);ad('nScap',proj(p,g(-295,9,p[12]))[0]-(1685,1102),.7)
    ad('ho',ho-33.3,2);ad('camh',p[2]-5,4)
    return np.array(r)
if __name__=='__main__':
    best=None
    for c in ((-250,-45),(-245,-20),(-255,0),(-235,-60)):
      for F in (1500,2000,2600):
        C=gr(*c);T=gr(-288,-10);d=T-C
        r=least_squares(fn,[*C,5,math.atan2(d[1],d[0]),.2,F,0,33.3,3.7,25.3,.2,.8,3.7],loss='soft_l1',f_scale=6,max_nfev=300,x_scale=[5,5,1,.05,.05,200,.02,1,.5,1,.1,.1,.5])
        if best is None or r.cost<best[0]:best=(r.cost,r.x);print(c,F,round(r.cost,1),np.round([r.x[:2]@GE,r.x[:2]@GN,*r.x[2:]],3))
    p=best[1];np.save('/tmp/wrig/campy.npy',p);l=[];fn(p,l)
    for x in l:print(*x)
    print('gard corner',hit(p,1891,1247),'ring',[hit(p,x,y) for x,y in ((0,1408),(60,1413),(100,1432),(130,1440))],'dark ring',[hit(p,x,y) for x,y in ((67,1395),(150,1400),(200,1410),(240,1425),(253,1438))])
    cv=lambda c:[hit(p,980+x/1.5,1040+y/1.5) for x,y in c]
    print('A near',cv([(270,322),(420,333),(620,352),(800,370),(1000,392),(1200,430),(1408,480)]))
    print('A far',cv([(480,322),(630,335),(800,350),(1000,368),(1200,392),(1410,430)]))
    print('B',cv([(480,290),(600,277),(700,268)]),'C',cv([(0,288),(65,286)]),cv([(0,333),(180,318)]),'planter toe line',cv([(1100,280),(1250,287),(1360,297)]))
    print('D right tan',cv([(0,463),(60,490),(110,540),(150,600)]))
    c2=lambda c:[hit(p,x/1.5,1040+y/1.5) for x,y in c]
    print('D left tan',c2([(1190,450),(1280,475),(1340,510),(1375,550),(1390,600)]),'D right2',c2([(1250,418),(1380,440),(1500,470)]))
    print('E left',c2([(0,428),(200,415),(330,402)]),c2([(0,440),(200,428)]),'E2',c2([(1200,355),(1500,325)]),c2([(1210,340),(1500,318)]))
