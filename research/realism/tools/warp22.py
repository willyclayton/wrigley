# warp22.py name e n h hfov ...: lens-corrected crop of the June 2022 aerial looking at grid (e,n,h), and its shot entry in crops22.json
import sys,json,os;sys.path.insert(0,'/tmp/wrig')
import io,contextlib,numpy as np
with contextlib.redirect_stdout(io.StringIO()):
    from fit22c import *
from PIL import Image
p=np.load('/tmp/wrig/cam22c.npy');R='research/img/1988-2025/';im=np.asarray(Image.open(R+'Wrigley_Field_NE.jpg').convert('RGB')).astype(np.float32)
s=im.shape[1]/W;f='/tmp/wrig/crops22.json';L=json.load(open(f)) if os.path.exists(f) else []
a=sys.argv[1:]
for i in range(0,len(a),5):
    nm=a[i];e,n,h,hf=map(float,a[i+1:i+5]);T=np.array([e*.9964+n*.0842,-e*.0842+n*.9964,h]);C=p[:3]
    F=T-C;F/=np.linalg.norm(F);r=np.array([F[1],-F[0],0]);r/=np.linalg.norm(r);u=np.cross(r,F);w,hh=1600,1000;fl=w/2/np.tan(np.radians(hf/2))
    x,y=np.meshgrid(np.arange(w)+.5,np.arange(hh)+.5);d=C+1000*(F+((x-w/2)/fl)[...,None]*r-((y-hh/2)/fl)[...,None]*u)
    q=proj(p,d.reshape(-1,3))*s-.5;X=np.clip(q[:,0],0,im.shape[1]-1.01);Y=np.clip(q[:,1],0,im.shape[0]-1.01);x0=X.astype(int);y0=Y.astype(int);fx=(X-x0)[:,None];fy=(Y-y0)[:,None]
    o=(im[y0,x0]*(1-fx)+im[y0,x0+1]*fx)*(1-fy)+(im[y0+1,x0]*(1-fx)+im[y0+1,x0+1]*fx)*fy
    o[(q[:,0]<0)|(q[:,1]<0)|(q[:,0]>im.shape[1]-1)|(q[:,1]>im.shape[0]-1)]=128
    ph=R+'ne22_'+nm+'.jpg';Image.fromarray(o.reshape(hh,w,3).astype(np.uint8)).save(ph,quality=92)
    L=[z for z in L if z['n']!=nm]+[{'n':nm,'y':2022,'photo':ph,'pos':[round(float(v),2) for v in C],'look':[round(float(v),2) for v in T],'hfov':hf,'roll':0,'extra':'&t=655&w=sunny'}]
json.dump(L,open(f,'w'),indent=1)
