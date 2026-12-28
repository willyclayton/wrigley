import sys;sys.path.insert(0,'/tmp/wrig')
import io,contextlib
with contextlib.redirect_stdout(io.StringIO()):
    from ortho22 import *
    import osmfit
from osmfit import ways,ll
def g(uv): u,v=uv; return (0.9964*u-0.0842*v, 0.0842*u+0.9964*v)
e0,e1,n0,n1,k=map(float,sys.argv[1:6])
a=grid(warp('research/img/p2/zachary/full.jpg',P0,e0,e1,n0,n1,k),e0,n1,k); d=ImageDraw.Draw(a)
for i,w in ways.items():
    if 'geometry' not in w: continue
    pts=[g(ll(p['lon'],p['lat'])) for p in w['geometry']]
    if not any(e0<p[0]<e1 and n0<p[1]<n1 for p in pts): continue
    q=[((p[0]-e0)*k,(n1-p[1])*k) for p in pts]; d.line(q,fill=(0,255,0) if 'highway' in w.get('tags',{}) else (255,0,255),width=2)
    x=[c for c in q if 0<c[0]<a.width and 0<c[1]<a.height]
    if x: d.text((x[0][0]+3,x[0][1]),str(i)[-4:],fill=(255,0,0))
    print(i,{k:v for k,v in w.get('tags',{}).items() if k in('highway','landuse','leisure','barrier','natural','name','surface','man_made','building','amenity')},[tuple(round(c,1) for c in p) for p in pts][:16])
# the model's wall
a.save(sys.argv[6],quality=92)
