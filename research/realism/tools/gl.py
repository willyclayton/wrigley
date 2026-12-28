import sys;sys.path.insert(0,'/tmp/wrig')
from pr import *
import json
B=np.array(json.load(open('/tmp/wrig/bays.json')))
for inn in(36,40):
  for h in(70,79):
    print(inn,h,[(k/2,)+tuple(int(v) for v in P('club',list(B[int((k/2+.22)*100),:2]-B[int((k/2+.22)*100),2:]*inn)+[h])[:2]) for k in range(42,72,2)])
