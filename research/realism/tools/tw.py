import sys,re;sys.path.insert(0,'/tmp/wrig')
from pr import *
S=open('src/data/towers.ts').read();N=json.loads(re.search(r'NAMES: string\[\] = (\[.*?\]);',S).group(1))
for m in re.finditer(r'\{ n: (\d+), y0: (\d+), y1: (\d+), from: (\d+),(?: to: (\d+),)? k: (0x\w+), p: \[(.*?)\]',S):
    n,y0,y1,fr,to,k,p=m.groups()
    if int(fr)>2022 or (to and int(to)<2022) or int(y1)<100: continue
    p=list(map(int,p.split(',')));q=[P('city',G(p[i],p[i+1],int(y1))) for i in range(0,len(p),2)]
    if min(z[2] for z in q)<0: continue
    x=[z[0] for z in q];y=[z[1] for z in q]
    if max(x)<0 or min(x)>1280: continue
    print(int(min(x)),int(max(x)),'top',int(np.mean(y)),'d',int(q[0][2]),k,'yr',fr,'h',y1,N[int(n)])
