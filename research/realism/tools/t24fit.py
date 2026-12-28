import numpy as np, json
from scipy.optimize import least_squares
B=json.load(open('/tmp/wrig/bays.json'));bl=lambda k:k+.22*max(0,min(1,k/10,(56-k)/10))
def P(k,ds,out,h): # k = bay line, ds feet along
    b=B[int(round((bl(k)+ds/19.34)*100))];return np.array([b[0]+b[2]*out,b[1]+b[3]*out,h])
def fr(x): return x[0]+0
g1=lambda x,y:(x/2.4+180,y/2.4+680); g2=lambda x,y:(x/1.75+250,y/1.75); g3=lambda x,y:(x/2.4+1200,y/2.4+560)
pts=[(20,-2.05,.9,0,g1(1350,1122)),(20,2.05,.9,0,g1(1632,1123)),(21,-2.05,.9,0,g3(272,1385)),(21,2.05,.9,0,g3(488,1381)),(19,2.05,.9,1.0,g1(182,1047)),
(20,-2.05,.9,1.0,g1(1355,1046)),(21,-2.05,.9,1.0,g3(268,1312)),
(19,0,1,None,g2(380,230)),(20,0,1,None,g2(1083,300)),(21,0,1,None,g2(1744,440)),(20,0,1,None,g2(1055,800)),(19,0,1,None,g2(250,800)),(21,0,1,None,g2(1793,860)),
(20,0,1.2,'T',g2(1095,93)),(19,0,1.2,'T',g2(418,15)),(21,0,1.2,'T',g2(1735,212))]
def cam(q):
    yaw,pit,rol=q[3:6];f=np.array([np.cos(yaw)*np.cos(pit),np.sin(yaw)*np.cos(pit),np.sin(pit)]);r=np.array([np.sin(yaw),-np.cos(yaw),0]);u=np.cross(r,f)
    return q[:3],f,r*np.cos(rol)+u*np.sin(rol),-r*np.sin(rol)+u*np.cos(rol),q[6]
def pr(q,X):
    C,f,r,u,F=cam(q);d=X-C;z=d@f;return np.array([960+F*(d@r)/z,720-F*(d@u)/z])
def res(q,T=45.95,full=False):
    o=[]
    hs=iter(q[7:13])
    for k,ds,out,h,p in pts:
        if h is None: h=next(hs)
        elif h=='T': h=T
        o+=list(pr(q,P(k,ds,out,h))-np.array(p))
    return np.array(o)
def fit(T):
    best=None;b=B[int(bl(20.3)*100)]
    for D in(18,28,40):
      for F in(700,1000,1400):
        C=np.array([b[0]+b[2]*D,b[1]+b[3]*D]);x0=[*C,5.5,np.arctan2(-b[3],-b[2]),.35,.0,F,39,38,37,24,24,24]
        o=least_squares(res,x0,args=(T,),x_scale=[5,5,1,.1,.1,.1,100]+[2]*6,loss='soft_l1',f_scale=3,max_nfev=300)
        if best is None or o.cost<best.cost:best=o
    return best
def hgt(q,k,ds,out,p):
    # height on vertical line at (k,ds,out) from its image row (nearest)
    from scipy.optimize import minimize_scalar
    X=lambda h:P(k,ds,out,h);return minimize_scalar(lambda h:np.sum((pr(q,X(h))-np.array(p))**2),bounds=(-2,50),method='bounded')
def onplane(q,out,p): # search (s,h) on wall offset
    f=lambda v:pr(q,np.array(PS(v[0],out,v[1])))-np.array(p)
    o=least_squares(f,[20.5,8],x_scale=[1,10]);return o.x
def PS(s,out,h):
    s=float(np.clip(s,1,54));i=s*100;j=int(i);t=i-j;a=B[j];c=B[j+1];w=[a[m]*(1-t)+c[m]*t for m in range(4)];return [w[0]+w[2]*out,w[1]+w[3]*out,h]
if __name__=='__main__':
    for T in(44.5,45.95,47):
        o=fit(T);q=o.x;print('T',T,'cost',round(o.cost,1),'cam',q[:7].round(3),'res',res(q,T).round(1))
        M=[('tile foot mid 19-20',1.0,g1(700,412)),('ridge top',.45,g1(700,238)),('course joint',.8,g1(700,328)),('cap foot',1.2,g1(1545,422)),('cap top',.9,g1(1560,172)),('cap joint1',1.1,g1(1545,344)),('cap joint2',1.0,g1(1545,270)),('canopy front bottom',1.5,g1(700,480)),('canopy at wall? strip top',1.5,g1(700,462)),('letters top K',1.4,g1(840,412)),('letters bottom K',1.4,g1(840,465)),('win1 head',0,g1(780,523)),('win foot',0,g1(716,826)),('sill top',.4,g1(690,833)),('sill bottom',.4,g1(690,850)),('poster top',.1,g1(870,615)),('poster bot',.1,g1(845,818)),('plinth top wall',.15,g1(800,1030)),
         ('grille rail foot',0,g1(700,190)),('frieze low top',0,g1(700,85)),('frieze top',0,g2(0,0)),('beam bottom',.7,g2(700,815)),('beam top',.7,g2(700,745)),('rail top low',.0,g2(700,618)),('fascia panel bottom',.2,g2(700,200)),('fascia panel top',.2,g2(700,125)),('lower beam under panel',.6,g2(700,243)),('cornice top',1.2,g2(700,45)),('box top',1.8,g2(1082,240)),('box bottom',1.8,g2(1082,300))]
        for n,out,p in M:
            if n=='frieze top': p=(640,563)
            s,h=onplane(q,out,p);print(f'   {n:26s} bay {s:6.2f} h {h:5.2f}')
        for n,out,p in(('win4 L',-.35,g1(1230,700)),('win4 R',-.35,g1(1348,700)),('win1 L',-.35,g1(385,700)),('win1 R',-.35,g1(518,700)),('pier20 L',.7,g1(1385,800)),('pier20 R',.7,g1(1655,800)),('canopy L',1.5,g1(275,472)),('canopy R',1.5,g1(1403,497)),('strip L',1.5,g1(335,460)),('strip R',1.5,g1(1345,480)),('T L',1.4,g1(433,410)),('S R',1.4,g1(1247,425)),('arch L',0,(520,545)),('arch top',0,g2(637,855)),('stud top',0,g2(637,836)),('arch bay20 outer top',0,(1062,523)),('arch bay21 outer top',0,g3(590,35)),('frieze21 top',0,g3(720,215)),('foot21',0,g3(720,600)),('disc',.7,g1(1539,494)),('disc19',.7,g1(188,462)),('banner top',0,(1425,447)),('capL',1.1,g1(1410,400)),('capR',1.1,g1(1682,400)),('tile0',.9,g1(507,350)),('tile10',.9,g1(977,360))):
            s,h=onplane(q,out,p);print(f'   {n:26s} bay {s:6.2f} from19 {(s-bl(19))*19.34:6.2f} from20 {(s-bl(20))*19.34:6.2f} from21 {(s-bl(21))*19.34:6.2f}  h {h:5.2f}')
