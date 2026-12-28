import sys;sys.path.insert(0,'/tmp/wrig')
from pr import *
from PIL import Image
for x,y in[(250,330),(290,400),(290,450),(300,500),(330,600),(230,434),(205,300),(300,560),(400,560)]:
    q=at('west',x,y,-.45);print((x,y),'grid',[round(v,1) for v in toG(q[:2])])
A=Image.open('/tmp/wrig/v12/west.jpg').crop((180,150,480,700)).resize((900,1650));B=Image.open('/tmp/wrig/v12/west.jpg').crop((180,956,480,1506)).resize((900,1650))
o=Image.new('RGB',(1804,1650));o.paste(A,(0,0));o.paste(B,(904,0));o.save('/tmp/wrig/shd.jpg',quality=90)
def med(im,b):
    a=np.asarray(im)[b[1]:b[3],b[0]:b[2]].reshape(-1,3);return tuple(np.median(a,0).astype(int)),np.percentile(a@[.3,.59,.11],[10,50,90]).astype(int)
C=Image.open('/tmp/wrig/v12/city.jpg')
for n,p,r in[('trees near',(640,360,800,410),(250,375,350,410)),('trees',(170,330,300,390),(420,310,520,350)),('walls',(380,290,470,315),(100,360,200,380)),('walls2',(730,410,850,440),(230,420,330,455))]:
    print(n,med(C,p),med(C,(r[0],r[1]+806,r[2],r[3]+806)))
print('---')
z=lambda x,y:(180+x/3,150+y/3)
for n,p,h in[('crowdL',(0,1340),0),('crowdR',(440,1340),0),('crowdTopL',(60,1230),0),('crowdTopR',(330,1200),0),('mid',(180,1060),0),('truckFL',(335,1040),0),('truckFR',(440,1030),0),('truckTopL',(330,880),9),('truckTopR',(440,880),9),('truckBack',(420,850),9),('bins l',(440,705),0),('bins r',(555,700),0),('bins top',(520,610),6),('zeb1',(20,135),0),('zeb2',(180,125),0),('sett n',(100,310),0),('sett s',(20,680),0),('drum tent',(120,890),0),('hutA',(600,770),14),('hutA2',(722,765),14),('hutA3',(560,605),22),('hutA4',(690,600),22),('hutB',(735,935),22),('hutB2',(897,925),22),('hutB3',(730,830),22),('hutB4',(850,825),22)]:
    q=at('west',*z(*p),h-.45);print(n,[round(v,1) for v in toG(q[:2])])
