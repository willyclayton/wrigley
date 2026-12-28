import json,math,numpy as np,sys
W,H=1920,1347
BY=np.array(json.load(open('/tmp/wrig/bays.json')));GE=np.array([.9964,-.0842]);GN=np.array([.0842,.9964])
s=[x for x in json.load(open('/tmp/wrig/pw.json')) if x['n']=='t18'][0]
C=np.array(s['pos'],float);d=np.array(s['look'],float)-C;yaw=math.atan2(d[1],d[0]);pit=math.atan2(d[2],math.hypot(d[0],d[1]));f=W/2/math.tan(math.radians(s['hfov']/2))
F=np.array([math.cos(yaw)*math.cos(pit),math.sin(yaw)*math.cos(pit),math.sin(pit)]);R=np.array([math.sin(yaw),-math.cos(yaw),0]);U=np.cross(R,F)
r=math.radians(s['roll']);c,q=math.cos(r),math.sin(r);RR=R*c+U*q;UU=U*c-R*q
def ray(x,y):return F+RR*(x-W/2)/f-UU*(y-H/2)/f
def st(P):
    d=P[:2]-BY[:,:2];i=int(np.argmin((d**2).sum(1)));return i/100,float(d[i]@BY[i,2:])
def at(x,y,h):
    v=ray(x,y);return C+v*(h-C[2])/v[2]
def alongout(x,y,outs):
    v=ray(x,y);t=np.linspace(20,260,4000);P=C+v*t[:,None];S=[st(p) for p in P[::8]];o=np.array([q[1] for q in S]);z=[]
    for O in outs:
        i=int(np.argmin(abs(o-O)));z.append((O,S[i][0],round(float(P[::8][i][2]),1)))
    return z
def pj(st_,o,h):
    b=BY[int(round(st_*100))];X=np.append(b[:2]+b[2:]*o,h)-C;z=X@F;return round(float(W/2+f*(X@RR)/z)),round(float(H/2-f*(X@UU)/z))
if __name__=='__main__':
    for n,x,y in [('mast1 foot',215,1190),('mast2 foot',72,1082),('brick S face / W face edge at foot',442,1140),('brick W face N end',340,1110),('brick W face top N',340,950),('brick W top S',442,1055),('landing SW corner',478,800),('landing SE corner',740,800),('deck stair head W',365,700),('deck leg',325,1130),('drinks front-left',620,1175),('drinks front-right',870,1215)]:
        print(n,(x,y),'ground hit',tuple(round(v,2) for v in st(at(x,y,-.46))),'by out:',alongout(x,y,[8,12,16,19.4,24]))
