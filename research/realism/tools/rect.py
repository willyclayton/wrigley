# rect.py photo W H 'u,v,h,yaw,pit,f,roll' k out y0 y1 px/ft outfile : the wall plane of bay k seen square on, in feet
import sys
src=open('/tmp/wrig/kiosk.py').read().split('W,H=1300,975');exec(src[0])
from PIL import Image,ImageDraw
from scipy.ndimage import map_coordinates
ph,W,H,ps,k,o,y0,y1,S,out=sys.argv[1:];W,H=int(W),int(H);exec('def cam(p):'+src[1].split('def cam(p):')[1].split('# (k,out')[0])
p=[float(q) for q in ps.split(',')];k,o,y0,y1,S=int(k),float(o),float(y0),float(y1),float(S)
im=np.array(Image.open(ph).convert('RGB'));sc=im.shape[1]/W
a,b=P(k,o,0)[:2],P(k+1,o,0)[:2];w=np.hypot(*(b-a));t=(b-a)/w;n=int(w*S);m=int((y1-y0)*S)
XX,YY=np.meshgrid(np.arange(n)/S,y1-np.arange(m)/S);pts3=np.stack([a[0]+t[0]*XX,a[1]+t[1]*XX,YY],-1)
C,F,R,U,f=cam(p);d=pts3-C;z=d@F;px=(W/2+f*(d@R)/z)*sc;py=(H/2-f*(d@U)/z)*sc
g=Image.fromarray(np.stack([map_coordinates(im[...,c].astype(float),[py,px],order=1,cval=0) for c in range(3)],-1).clip(0,255).astype('uint8'));D=ImageDraw.Draw(g)
for x in range(0,int(w)+1):D.line((x*S,0,x*S,m),fill=(255,255,0) if x%5 else (255,0,0));D.text((x*S+2,2),str(x),fill=(255,0,255))
for y in range(int(np.ceil(y0)),int(y1)+1):D.line((0,(y1-y)*S,n,(y1-y)*S),fill=(255,255,0) if y%5 else (255,0,0));D.text((2,(y1-y)*S+2),str(y),fill=(255,0,255))
g.save(out,quality=90);print(round(w,2),g.size)
