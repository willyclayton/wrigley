# crop.py img x0 y0 x1 y1 scale out : crop with a pixel grid labelled in source pixels
import sys
from PIL import Image,ImageDraw
i,x0,y0,x1,y1,s,o=sys.argv[1],*map(float,sys.argv[2:7]),sys.argv[7]
im=Image.open(i).convert('RGB').crop((int(x0),int(y0),int(x1),int(y1)));im=im.resize((int(im.width*s),int(im.height*s)),3);d=ImageDraw.Draw(im)
st=100 if s<2.5 else 50
for x in range(int(-(-x0//st)*st),int(x1),st):d.line([((x-x0)*s,0),((x-x0)*s,im.height)],fill=(255,255,0),width=1);d.text(((x-x0)*s+2,1),str(x),fill=(255,255,0))
for y in range(int(-(-y0//st)*st),int(y1),st):d.line([(0,(y-y0)*s),(im.width,(y-y0)*s)],fill=(0,255,255),width=1);d.text((1,(y-y0)*s+1),str(y),fill=(0,255,255))
im.save(o,quality=92)
