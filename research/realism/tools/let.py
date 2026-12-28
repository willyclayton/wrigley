import sys,numpy as np; sys.path.insert(0,'/tmp/wrig')
from hz22 import *
p=np.load('/tmp/wrig/hz22b_80_41.npy'); k=1920/3517
def rd(x,y,D=25.4): return np.round(onD(p,(2230+x/3)*k,(900+y/3)*k,D),1)
for n,x,y in [('Z top',175,170),('Z foot',165,268),('Z footR',240,272),('Y topR',935,425),('Y foot',890,510),('A2 top',650,335),('A2 foot',690,440),('H top',490,250),('H foot',490,368),('HOTEL H top',412,168),('H foot',412,215),('L top',650,235),('L footR',685,290),('AT top',285,325),('AT foot',290,358),('WAY foot',790,540),('WAY top',790,508),
 ('ledge',500,460),('rib1',1050,440),('rib last',1040,600),('bandtop',1065,345)]: print(n,rd(x,y))
for n,x,y in [('f1a',62,355),('f1b',92,360),('f2a',148,385),('f2b',178,390),('f3a',240,418),('f3b',270,425),('f4a',330,450),('f5a',425,490),('f8',735,595),('f9',830,635),('f10',935,670)]: print(n,rd(x,y,22.2))
for n,x,y in [('fasc top',300,440),('fasc bot',300,500),('col L',68,520),('col R',105,530),('fin',272,600),('mull',370,620)]: print(n,rd(x,y,21.5))
