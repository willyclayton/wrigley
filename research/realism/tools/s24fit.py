import sys;sys.path.insert(0,'/tmp/wrig')
import w18fit as M
from w18fit import *
p18=json.load(open('/tmp/wrig/w18cam.json'))
def mk(p,W,H):
    C,F,R,U,f=cam(p);return lambda x,y:(C,F*f+R*(x-W/2)+U*(H/2-y))
cx24={0:85,1:171,2:266,3:371,4:489,5:622,6:770,7:942,8:1140,9:1370,10:1637}
top24={0:712,1:697,2:683,3:665,4:646,5:625,6:600,7:577,8:548,9:514,10:470} # fascia bottom ~40.4
M.W,M.H=1920,1280
def res(p):
    r=[]
    for k in cx24:
        x,y=proj(p,P(bl(k),0,40.4));r+=[x-cx24[k],(y-top24[k])*.6]
    r.append((p[2]-6)*6);r.append(p[6]*150)
    d=np.array([math.cos(p[3]),math.sin(p[3]),0]);C,F,R,U,f=cam(p);r.append((640-f*(d@U)/(d@F)-1040)*.1)
    return r
best=None
for u,v in((-330,150),(-380,250),(-300,220),(-420,150),(-360,60),(-400,300)):
  for yaw in(-.3,.1,.5,.9):
    for f in(1400,2000):
      s=least_squares(res,[u,v,6,yaw,.15,f,0],x_scale=[20,20,1,.1,.1,100,.02],loss='soft_l1',f_scale=4,max_nfev=400)
      if best is None or s.cost<best.cost:best=s
p24=best.x;print('s24',best.cost,np.round(p24,3),np.round(res(p24),1),'hfov',2*math.degrees(math.atan(960/p24[5])))
C,F,R,U,f=cam(p24);print('pos',np.round(C,1).tolist(),'look',np.round(C+F*200,1).tolist(),'roll',math.degrees(p24[6]))
json.dump(list(p24),open('/tmp/wrig/s24cam.json','w'))
r18=mk(p18,1280,715);r24=mk(p24,1920,1280)
def bay(q):
    i=np.argmin((B[:,0]-q[0])**2+(B[:,1]-q[1])**2);n=B[i,2:];return round(i/100,2),round(float((q[:2]-B[i,:2])@n),1)
def tri(a,b):
    (C1,d1),(C2,d2)=r18(*a),r24(*b);d1=d1/np.linalg.norm(d1);d2=d2/np.linalg.norm(d2)
    A=np.array([[d1@d1,-d1@d2],[d1@d2,-d2@d2]]);t=np.linalg.solve(A,[(C2-C1)@d1,(C2-C1)@d2]);x=C1+d1*t[0];y=C2+d2*t[1];return bay((x+y)/2),'h',round((x[2]+y[2])/2,1),'gap',round(float(np.linalg.norm(x-y)),1)
b=lambda X,Y:(640+X/3,250+Y/3)
c=lambda X,Y:(1350+X/2.5,420+Y/2.5)
for n,(q,s) in dict(deckNfloor=(b(518,487),c(1140,425)),deckNbot=(b(518,537),c(1145,550)),legNmid=(b(535,700),c(1200,700)),legNbeamB=(b(550,825),c(1250,1245)),beamT=(b(550,768),c(1250,1110)),landNWbot=(b(150,690),c(280,940)),landNWtop=(b(150,650),c(280,850)),landStart=(b(320,690),c(660,920)),stairfootBrick=(b(335,960),c(930,1400))).items(): print(n,tri(q,s))
# aerial
sh=[-408.2,-410.4,223.5];lk=np.array([197.3,190.6,0]);d=lk-np.array(sh);d/=np.linalg.norm(d)
pa=[*sh,math.atan2(d[1],d[0]),math.asin(d[2]),960/math.tan(math.radians(65.9/2)),math.radians(.1)]
for sg in(1,):
    pr=mk(pa,1920,1080);e=lambda X,Y:(190+X/5,520+Y/5)
    def pl(q,h):
        C,d=pr(*q);return bay((C+d*(h-C[2])/d[2]))
    for h in(27.1,28.8):print(h,{n:pl(e(*q),h) for n,q in dict(N=(120,690),a=(150,800),b=(240,890),c=(330,970),S=(430,1045),Sin=(560,1015)).items()})
    print('rail31',{n:pl(e(*q),30.9) for n,q in dict(N=(120,665),a=(150,765),c=(310,920),S=(430,985)).items()})
    print('land19',{h:[pl(e(*q),h) for q in((530,1215),(650,1185),(605,1140),(780,1130))] for h in(18,20)})
    print('roofs35',{n:pl(e(*q),35.5) for n,q in dict(r1a=(255,625),r1b=(290,700),r1c=(445,665),r1d=(385,605),r2a=(455,825),r2b=(535,915),r2c=(655,880),r2d=(590,800)).items()})
    print('col tops check 45.5',{k:np.round(e(0,0),0).tolist() for k in[0]})
print('--- aerial lines, height of cornice foot 40.4 and top 46')
cols=[(572,600),(665,680),(752,750),(843,800),(942,880),(1050,960),(1165,1045),(1265,1130),(1398,1230)]
for h in(40.4,43,46): print(h,[pl(e(*q),h) for q in cols])
print('dormer1 foot',[pl(e(*q),46) for q in((358,312),(470,280),(310,170))],'dormer2',[pl(e(*q),46) for q in((1040,905),(930,790))],'end of wall top',pl((205,508),46),pl((212,515),46))
