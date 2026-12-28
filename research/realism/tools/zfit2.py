import sys;sys.path.insert(0,'/tmp/wrig')
import io,contextlib
with contextlib.redirect_stdout(io.StringIO()): 
    src=open('/tmp/wrig/zfit.py').read().split('c0=np.load')[0]; exec(src)
c0=np.load('/tmp/wrig/campz.npy')
W1=(.5,3)
def fn3(p):
    r=list(fn2(p)[:-1]); D=p[13]
    a=[lineD(p,x,y,D)[1] for x,y in lines['slabtop'][1]]; g=[lineD(p,x,y,D)[1] for x,y in lines['g2top'][1]]
    # slab's grey top edge to the head of the second glass row: 13.0 ft at the small scale, where the floor pitch read 9.73 and is 10.5
    r.append((np.mean(a)-np.mean(g)-13.0*10.5/9.73)*12)
    r.append((D-26)*WD); return np.array(r)
for WB,WD in ((.3,.5),(.3,2),(.1,.5),(.6,.5)):
    best=None
    for k in (1,1.08,1.15):
        q=c0.copy(); T=np.array(gr(-300,60)); q[:2]=T+(q[:2]-T)*k
        s=least_squares(fn3,q,loss='soft_l1',f_scale=6,max_nfev=600,x_scale=[5,5,1,.05,.05,200,.02,1,.5,1,.1,.1,.5,5])
        if best is None or s.cost<best.cost: best=s
    p=best.x;lab=[];r=fn2(p,lab)
    print('WB',WB,'WD',WD,'cost',round(best.cost,1),'cam e n',np.round([p[:2]@GE,p[:2]@GN],1),'h',round(p[2],2),'f',round(p[5]),'D',round(p[13],1),'pylon top',round(p[7],1))
    for n,h in lab: print('   ',n,h)
    l=[];fn(p[:13],l);print('   plaza',[(a,tuple(b)) for a,b in l][:14])
    np.save('/tmp/wrig/campz2_%s_%s.npy'%(WB,WD),p)
