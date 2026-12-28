import sys;sys.path.insert(0,'/tmp/wrig')
exec(open('/tmp/wrig/zfit.py').read().split("c0=np.load")[0])
c0=np.load('/tmp/wrig/campz2_0.3_2.npy')
# known s on the slab plane D=22.2 / band 25.4: from the aerial's camera and the mapped corners
S=[('NE slab',1167,290,25.4,350.7,1.),('band corner',448,100,25.4,204.,1.),('band foot',453,190,25.4,204.,1.),('balc L',470,300,22.2,199,1.),('balc R',615,300,22.2,222,.6),('tower L',545,500,0,188.7,1.),('Z L',1040,290,25.4,315,.8),('Z R',1155,320,25.4,346.5,.8)]
def fn3(p,WS=1.5,WB=.3,lab=None):
    r=list(fn(p[:13])*WB)
    for n,x,y,D,s,w in S:
        a,h=lineD(p,x*1.5,y*1.5,D); r.append((a-s)*WS*w)
        if lab is not None: lab.append((n,round(a-s,1),round(h,1)))
    for (x,y),h in [((672,150),92.8),((672,285),79.3),((1750,435),92.8)]:
        r.append((lineD(p,x,y,25.4)[1]-h)*WS*1.5)
    return np.array(r)
from scipy.optimize import least_squares
for WB in (1,.3,.1):
  for WS in (1.5,4):
    s=least_squares(lambda p:fn3(p,WS,WB),c0[:13],loss='soft_l1',f_scale=6,max_nfev=800,x_scale=[5,5,1,.05,.05,200,.02,1,.5,1,.1,.1,.5])
    p=s.x; lab=[]; fn3(p,WS,WB,lab); l=[]; fn(p[:13],l)
    print('WB',WB,'WS',WS,'cost',round(s.cost,1),'cam e n',np.round([p[:2]@GE,p[:2]@GN],1),'h',round(p[2],2),'yaw,pit,f,roll',np.round(p[3:7],4)); print('  ',lab); print('   ',[(a,tuple(np.round(b))) for a,b in l])
    np.save('/tmp/wrig/campz3_%s_%s.npy'%(WB,WS),p)
