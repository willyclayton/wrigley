import sys; sys.path.insert(0,'/tmp/wrig')
from hz22 import *
p=np.load('/tmp/wrig/hz22b_80_41.npy'); p2=np.load('/tmp/wrig/hz22b_25_40.npy')
g=lambda x,y:(760+x/3.2,540+y/3.2); f=lambda x,y:(440+x/3,220+y/3); e=lambda x,y:(1340+x/3,460+y/3)
def D(n,xy,d): print('%-34s D%-5s %s   %s'%(n,d,onD(p,*xy,d),onD(p2,*xy,d)))
def Hh(n,xy,h): print('%-34s h%-5s sd %s   %s'%(n,h,sd(onH(p,*xy,h)),sd(onH(p2,*xy,h))))
print('--podium face')
for n,xy in [('b1 up L',f(137,692)),('b1 up R',f(232,738)),('b1 up sill R',f(232,825)),('b2 up L',f(248,750)),('b2 up R',f(350,800)),('b3 L',f(367,812)),('b3 R',f(472,868)),('b3 sill R',f(472,948)),('b4 L',f(492,878)),('b4 R',f(605,938)),('b4 sill',f(605,1018)),
 ('g1 L',f(152,825)),('g1 R',f(240,868)),('g1 sill R',f(240,945)),('g2 L',f(262,880)),('g2 R',f(358,928)),('g3 L',f(378,945)),('g3 R',f(480,1000)),('g4 L',f(508,1012)),('g4 R',f(612,1068)),
 ('McD L',f(528,1022)),('McD R',f(600,1062)),('arches',f(507,1005)),('T1 S corner top',f(625,913)),('T1 parapet at S',f(640,1035)),('Wintrust L',f(778,1160)),
 ('tower L top',g(95,208)),('tower R top',g(320,335)),('tower foot R',g(322,675)),('twr win TL',g(125,270)),('twr win TR',g(290,358)),('twr win BR',g(288,470)),
 ('T2 par S',g(388,505)),('T2 par N',g(1035,860)),('word L',g(390,545)),('word R',g(490,600)),('w1 TL',g(390,570)),('w1 TR',g(532,650)),('w1 sill R',g(532,745)),('BBQ L',g(590,650)),('BBQ R',g(658,685)),('BLUES L',g(727,725)),('BLUES R',g(835,785)),('BEER L',g(905,825)),('BEER R',g(1000,880)),('w2 L',g(578,700)),('w2 R',g(765,800)),('w3 L',g(818,840)),('w3 R',g(1000,930)),
 ('BS corner top',g(1040,700)),('BS up L',g(1085,760)),('BS up R',g(1498,980)),('BS up sill R',g(1498,1115)),('BIGSTAR L top',g(1072,910)),('BIGSTAR R bot',g(1195,1010)),('BS line N',g(1530,1185)),('BS gnd L',g(1075,965)),('BS gnd R',g(1475,1185)),('BS gnd sill R',g(1475,1280)),('NE top',(1246.5,839)),('NE foot',(1234.5,968))]: D(n,xy,0)
print('--roof-level points')
for n,xy,h in [('T1 S front',f(625,913),32),('T1 S back',f(752,880),32),('T1 N back at tower',g(285,160),32),('tower back R',g(505,265),33),('tower front R',g(320,335),33),('tower front L',g(95,208),33),('T2 N back',g(1230,615),32),('T2 N front',g(1040,695),32),('white edge a',g(500,232),32),('white edge b',g(1280,625),32),('white edge c',f(560,735),32),('canopy FL',g(45,452),12.5),('canopy FR',g(195,560),12.5),('canopy BR',g(255,482),12.5),('canopy BL',g(130,418),12.5),
 ('T2 deck back N',g(1040,860),18),
 ('slab S end roof',f(488,330),79.3),('brick corner by drum',f(555,340),79.3),('brick back corner foot',f(930,335),79.3),('brick back top',f(905,198),92.8),('ret top far',f(1490,375),92.8),('band S top',f(1360,480),92.8),('band S foot',f(1355,625),79.3),('rail S',f(590,350),79.3),('rail N',f(1355,625),79.3),
 ('band NE',(1411,553),92.8),('band NW',(1574.7,486),92.8),('sedum L',f(1420,485),92),('sedum R near',e(178,250),92),('sedum R far',e(255,215),92),
 ('N box ledge E',e(230,460),80),('N box front E top',e(280,487),80),('N box front W top',e(690,298),80),('N slab end top',e(180,480),80),('N slab end front',e(140,498),80),('pier NE at 80',e(203,440),80)]: Hh(n,xy,h)
print('--slab face at D 26')
for n,xy in [('roof edge a',f(488,335)),('roof edge b',f(1100,560)),('roof edge c',f(1330,630)),('roof edge d',e(140,495)),('bal S edge',f(1320,680)),('bal N edge',f(1500,760)),('bal2 S',f(1325,770)),('fas1 bot',f(700,440)),('fas2 top',f(705,500)),('band S foot',f(1360,630)),('nbal S edge',e(10,500)),('ledge top',f(1360,630))]: D(n,xy,26)
