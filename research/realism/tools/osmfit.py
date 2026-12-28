import json,numpy as np
ctx=json.load(open('public/data/context.json'));O=json.load(open('/tmp/wrig/osm.json'))['elements']
ways={w['id']:w for w in O if w['type']=='way'}
A=[];b=[]
for q in ctx['buildings']:
    w=ways.get(q['id'])
    if not w: continue
    g=[(p['lon'],p['lat']) for p in w['geometry']][:-1]
    if len(g)!=len(q['p']): continue
    gc=np.mean(g,0);pc=np.mean(q['p'],0);A.append([gc[0]+87.655,gc[1]-41.948,1]);b.append(pc)
A=np.array(A);b=np.array(b);X,res,_,_=np.linalg.lstsq(A,b,rcond=None)
if __name__=='__main__':print(len(A),'fit rms',np.sqrt(((A@X-b)**2).mean()))
def ll(lon,lat):return np.array([lon+87.655,lat-41.948,1])@X
