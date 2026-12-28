import sys,re,itertools,math;sys.path.insert(0,'/tmp/wrig')
from pr import *
s=open('scripts/build-towers.py').read().split("# OpenStreetMap's own colour")[0];exec(s)
Gg=lambda e,n,h:[e*.9964+n*.0842,-e*.0842+n*.9964,h]
want={'The Boardwalk':(475,520),'Eight Twenty Belle Plaine':(553,613),'4540-4550 North Clarendon Avenue':(290,351),'Buena Shores':(481,527),'The Montrose':(233,273),'Sherway Tower':(110,160),'Imperial Towers':(649,783),'720 West Gordon Terrace':(723,793),'The Waterford':(884,975),'732 West Bittersweet Place':(916,958),'Viridian on Sheridan':(1113,1177),'4100 North Marine':(0,0),'4217 North Sheridan Road':(0,0)}
for t in json.load(open('research/osm/towers-osm.json'))['towers']:
    if t['name'] not in want: continue
    p=[grid(a,b) for a,b in t['ring']];L,W,to=frame(p);h=t['h'];x=lambda q:[P('city',Gg(e,n,h))[0] for e,n in q]
    X=x(p);w=want[t['name']];best=[]
    if w[1]:
        for a0 in range(0,20):
            for a1 in range(a0+3,21):
                for b0,b1 in [(0,1),(0,.5),(.5,1),(.25,.75),(0,.33),(.33,.67),(.67,1)]:
                    q=[to(a*L,b*W) for a,b in((a0/20,b0),(a1/20,b0),(a1/20,b1),(a0/20,b1))];y=x(q);best.append((abs(min(y)-w[0])+abs(max(y)-w[1]),-(a1-a0)*(b1-b0),a0/20,a1/20,b0,b1))
        best.sort()
    print(t['id'],t.get('parent'),t['name'],'L%d W%d h%d'%(L,W,h),'x %d-%d'%(min(X),max(X)),'want',w,[tuple(round(v,2) for v in b) for b in best[:3]],t['tags'].get('building:colour'),t['tags'].get('building:material'))
