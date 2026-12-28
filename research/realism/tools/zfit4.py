import sys;sys.path.insert(0,'/tmp/wrig')
exec(open('/tmp/wrig/zfit3.py').read().split("def fn3")[0])
from scipy.optimize import least_squares
# p: u,v,y,yaw,pit,f,roll | capH pylon, top, glassfoot | pylon centre e,n, half width | planter shifts: south de,dn ; north de,dn
def f4(p,lab=None,WS=2,WP=1.):
    r=[]; c=p[:7]; 
    def ad(n,v,w):
        v=np.atleast_1d(v); r.extend(list(v*w)); lab is not None and lab.append((n,list(np.round(v,1))))
    for n,x,y,D,s,w in S: ad(n,lineD(c,x*1.5,y*1.5,D)[0]-s,WS*w)
    for n,(x,y),h in [('bandtopS',(672,150),92.8),('bandfoot',(672,285),79.3),('bandtopN',(1750,435),92.8)]: ad(n,lineD(c,x,y,25.4)[1]-h,WS*1.5)
    ce,cn,hw=p[10:13]; t=np.array([5,8])/math.hypot(5,8)
    q=lambda k,h:g(ce+t[0]*hw*k,cn+t[1]*hw*k,h)
    ad('pyL',proj(p,q(-1,G))[0]-(1029,1246),1);ad('pyR',proj(p,q(1,G))[0]-(1257,1255),1)
    ad('capL',proj(p,q(-1,p[7]))[0]-(1019,1125),1);ad('capR',proj(p,q(1,p[7]))[0]-(1255,1121),1)
    ad('gtL',proj(p,q(p[17],p[8]))[0]-(1031,272),1);ad('gtR',proj(p,q(p[18],p[8]))[0]-(1163,241),1)
    ad('gsL',proj(p,q(p[17],p[9]))[0]-(1039,527),1);ad('gsR',proj(p,q(p[18],p[9]))[0]-(1175,505),1)
    a,b=p[13:15],p[15:17]
    ad('nS',proj(p,g(-295+b[0],9+b[1]))[0]-(1697,1225),1);ad('nst',proj(p,g(-300+b[0],18+b[1]))[0]-(1867,1213),.6)
    ad('sSE',proj(p,g(-273+a[0],-30+a[1]))[0]-(390,1333),1);ad('sSW',proj(p,g(-281+a[0],-34+a[1]))[0]-(283,1297),1)
    ad('camh',p[2]-5,30); ad('ho',p[8]-33.3,.5)
    ad('pycen',[ce+289.5,cn+11],WP*8); ad('shS',a,WP*8); ad('shN',b,WP*8)
    return np.array(r)
if __name__=='__main__':
    for F0 in (1700,2000):
        x0=[*c0[:7],3.7,33.3,25.3,-289.5,-11,4.0,0,0,0,0,-.6,.6]; x0[5]=F0; T_=np.array(gr(-290,-10))
        s=least_squares(f4,x0,loss='soft_l1',f_scale=6,max_nfev=2000,x_scale=[5,5,.5,.05,.05,200,.02,.5,1,1,1,1,.5,1,1,1,1,.1,.1])
        p=s.x; lab=[]; f4(p,lab); print('cost',round(s.cost,1),'cam',np.round([p[:2]@GE,p[:2]@GN,*p[2:]],3)); [print('   ',*l) for l in lab]
        np.save('/tmp/wrig/campz4_%d.npy'%F0,p)
