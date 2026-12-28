import json,numpy as np,math
from scipy.optimize import least_squares
W,H=1600,900
pos=np.array([-408.2,-410.4,223.5]); look=np.array([197.3,190.6,0.]); hf=math.radians(65.9); roll=math.radians(0.1)
f=W/2/math.tan(hf/2); F=look-pos; F/=np.linalg.norm(F); up=np.array([0,0,1.]); R=np.cross(F,up); R/=np.linalg.norm(R); U=np.cross(R,F)
R2=R*math.cos(roll)+U*math.sin(roll); U2=U*math.cos(roll)-R*math.sin(roll)
def ray(x,y): d=F*f+R2*(x-W/2)-U2*(y-H/2); return d/np.linalg.norm(d)
def hit(x,y,h): d=ray(x,y); t=(h-pos[2])/d[2]; q=pos+d*t; return q[:2]
def pj(u,v,h): d=np.array([u,v,h])-pos; return W/2+f*(d@R2)/(d@F), H/2-f*(d@U2)/(d@F)
GE=np.array([0.9964,-0.0842]); GN=np.array([0.0842,0.9964])
tg=lambda q:(float(q@GE),float(q@GN))
C=json.load(open('public/data/context.json'))['buildings']; Z=[b for b in C if b['id']==424621447][0]['p']
g=[tg(np.array(q)) for q in Z]
if __name__=='__main__':
    print('footprint grid',[tuple(np.round(q,1)) for q in g])
    rim=[(100,722),(150,709),(200,699),(250,692),(300,688),(345,687),(380,692),(402,703),(409,718),(400,735),(375,755),(340,772),(290,791),(230,811),(160,834),(90,857),(20,880)]
    E=lambda t,e,n,a,b:None
    for h in (76,80,84,88,92,98.8):
        P=np.array([tg(hit(x,y,h)) for x,y in rim])
        # superellipse, exponent 2.4, level with the grid
        def res(q): 
            e,n,a,b=q; return (np.abs((P[:,0]-e)/a)**2.4+np.abs((P[:,1]-n)/b)**2.4)**(1/2.4)-1
        s=least_squares(res,[-329,-190,53,28]); 
        print(h,'east',round(P[:,0].max(),1),'south',round(P[:,1].min(),1),'north',round(P[:,1].max(),1),'fit e n a b',np.round(s.x,1),'rms ft',round(float(np.sqrt(np.mean(s.fun**2))*s.x[3]),2))
