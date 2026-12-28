# crowdcol.py image x0 y0 x1 y1 [x0 y0 x1 y1 ...] (fractions): share of colour classes in a crowd, compared at about 11 px a head
import sys,colorsys,numpy as np
from PIL import Image
a=Image.open(sys.argv[1]).convert('RGB');b=list(map(float,sys.argv[2:6]));W,H=a.size
a=a.crop((int(b[0]*W),int(b[1]*H),int(b[2]*W),int(b[3]*H)));w=int(a.size[0]*1280/W);a=a.resize((w,int(a.size[1]*1280/W)))
h=np.asarray(a.convert('HSV')).reshape(-1,3).astype(float);hue=h[:,0]*360/255;s=h[:,1]/255;v=h[:,2]/255
c={'white':(s<.2)&(v>.68),'grey':(s<.2)&(v<=.68)&(v>.3),'dark':v<=.3,'blue strong':(hue>200)&(hue<255)&(s>.45)&(v>.3),'blue pale':(hue>190)&(hue<255)&(s>.2)&(s<=.45)&(v>.3),'red strong':((hue<12)|(hue>340))&(s>.6)&(v>.3),'pink':((hue<12)|(hue>330))&(s>.2)&(s<=.6)&(v>.3),'skin/tan':(hue>=12)&(hue<45)&(s>.2)&(v>.3),'green/yellow':(hue>=45)&(hue<190)&(s>.2)&(v>.3)}
print(sys.argv[1].split('/')[-1],{k:round(100*m.mean(),1) for k,m in c.items()},'mean',np.asarray(a).reshape(-1,3).mean(0).astype(int))
