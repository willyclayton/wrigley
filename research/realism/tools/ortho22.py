# ortho22.py photo(1920-equivalent any size) e0 e1 n0 n1 px/ft out [ground] : flatten the June 2022 aerial (or a render made with its camera) to a plan, north up
import sys;sys.path.insert(0,'/tmp/wrig')
import io,contextlib,numpy as np
with contextlib.redirect_stdout(io.StringIO()):
    from hz22 import *
from PIL import Image,ImageDraw
from scipy.ndimage import map_coordinates
def warp(img,p,e0,e1,n0,n1,k,h=-.5):
    im=np.asarray(Image.open(img).convert('RGB')).astype(float); S=im.shape[1]/1920
    W=int((e1-e0)*k);H=int((n1-n0)*k); out=np.zeros((H,W,3))
    E,N=np.meshgrid(e0+(np.arange(W)+.5)/k,n1-(np.arange(H)+.5)/k)
    GE_=np.array([0.9964,-0.0842]);GN_=np.array([0.0842,0.9964]); 
    X=np.stack([E.ravel(),N.ravel(),np.full(E.size,h)],1)
    XY=np.array(pjv(p,X)); 
    for c in range(3): out[...,c]=map_coordinates(im[...,c],[XY[1]*S-.5,XY[0]*S-.5],order=1,cval=0).reshape(H,W)
    return Image.fromarray(np.clip(out,0,255).astype('uint8'))
def pjv(p,X):
    C,F,R,U,f=cam(p); d=X-C; z=d@F; z=np.where(z>1,z,np.nan); x,y=f*(d@R)/z,-f*(d@U)/z; k=1+p[12]*(x*x+y*y)/1e6
    return [np.nan_to_num(W/2+p[10]+x*k,nan=-99),np.nan_to_num(H/2+p[11]+y*k,nan=-99)]
P0=np.load('/tmp/wrig/hz22b_80_41.npy'); P1=P0.copy(); P1[12]=0
def grid(o,e0,n1,k,st=25):
    d=ImageDraw.Draw(o)
    for e in range(int(np.ceil(e0/st)*st),int(e0+o.width/k),st): x=(e-e0)*k; d.line([(x,0),(x,o.height)],fill=(255,255,0)); d.text((x+2,1),str(e),fill=(255,255,0))
    for n in range(int(np.floor(n1/st)*st),int(n1-o.height/k),-st): y=(n1-n)*k; d.line([(0,y),(o.width,y)],fill=(0,255,255)); d.text((1,y+1),str(n),fill=(0,255,255))
    return o
if __name__=='__main__':
    img=sys.argv[1]; e0,e1,n0,n1,k=map(float,sys.argv[2:7]); out=sys.argv[7]; model=len(sys.argv)>8 and sys.argv[8]
    a=grid(warp(img,P0,e0,e1,n0,n1,k),e0,n1,k)
    if model:
        b=grid(warp(model,P1,e0,e1,n0,n1,k),e0,n1,k); o=Image.new('RGB',(a.width*2+8,a.height),(255,0,255)); o.paste(a,(0,0)); o.paste(b,(a.width+8,0)); a=o
    a.save(out,quality=92); print(a.size)
