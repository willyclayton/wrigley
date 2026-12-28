src=open('/tmp/wrig/kiosk.py').read().split('W,H=1300,975')
exec(src[0]);W,H=1125,1500
exec('def cam(p):'+src[1].split('def cam(p):')[1].split('# (k,out')[0])
# pier sides: half width 1.85; caps with tiles 0.6 wider
pts=[(20,.85,28.8,.75,632,305),(19,.85,28.8,.75,478,493),(20,.85,26.6,.75,632,358),(19,.85,26.6,.75,472,547),
(20,.75,9.35,-2.4,537,None),(20,1.3,9.35,2.4,None,None),(20,.6,13.4,0,592,722),(19,.6,13.4,0,455,802),(18,.6,13.4,0,370,842),
(21,.75,1.0,-2.0,1015,1322),(21,.75,-.46,-2.05,1013,1410),(20,.75,1.0,-2.0,528,1150),(20,.75,-.46,-2.05,525,1180),
(21,.75,9.35,-2.4,1005,797),(20,1.3,9.35,-2.4,535,866),(20,1.52,8.3,1.9,557,892),(20,1.52,8.3,17.4,1012,855)]
def res(p):
    r=[]
    for k,o,y,s,x,yy in pts:
        a,b=proj(p,P(k,o,y,s))
        if x:r.append(a-x)
        if yy:r.append(b-yy)
    return r+[(p[2]-5)*3]
if __name__=='__main__' or 1:
    best=None
    for u,v in((-233,-55),(-225,-60),(-240,-45),(-228,-70)):
      for yaw in(1.4,1.6,1.2):
        s=least_squares(res,[u,v,5,yaw,.15,1200,0],x_scale=[20,20,1,.1,.1,100,.02],loss='soft_l1',f_scale=4,max_nfev=500)
        if best is None or s.cost<best.cost:best=s
    p=best.x;print(round(best.cost,1),p.round(3));print(np.round(res(p),1))
    C,F,R,U,f=cam(p);look=C+F*50;print('pos',C.round(1).tolist(),'look',look.round(1).tolist(),'hfov',round(2*math.degrees(math.atan(W/2/f)),1),'roll',round(math.degrees(p[6]),2))
    for nm,(x,y) in {'drain in near':(600,1500),'drain out':(280,1300),'drain in':(400,1300),'drain far in':(290,1118),'far out':(250,1118),'band near':(740,1500),'barrier':(45,1095),'rail R':(300,1085)}.items():
        C,d=ray(p,x,y);t=(-.46-C[2])/d[2];c=C+d*t;D=np.hypot(B[:,0]-c[0],B[:,1]-c[1]);i=D.argmin();print(f'{nm:14s} {c[:2].round(1)} bay {i/100:.2f} out {D[i]:.1f} dist {np.hypot(*(c-C)[:2]):.0f}')
