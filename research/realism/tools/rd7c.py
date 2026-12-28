from rd7 import *
a6=lambda x,y:(330+x/3,370+y/3);o3=lambda x,y:(280+x/2,860+y/2);a5=lambda x,y:(1450+x/4,360+y/4)
BW=[(-451.8,267.6),(-420.7,281.8)];ST=[(-422.6,217.8),(-398.7,227.5)];SD=[(-398.7,227.5),(-410,257.2)]
print('corners px: BW',pjg(*BW[0],76),pjg(*BW[1],76),'ST',pjg(*ST[0],30),pjg(*ST[1],30),'410',pjg(-410,257.2,30))
print('terracotta wall',[onw(*a6(x,y),BW) for x,y in ((78,620),(558,634),(145,650),(431,640),(70,770),(427,785),(420,952),(70,940),(60,1043),(412,1057),(410,1225),(400,1332),(400,1418))])
print('courses',[onw(*a6(300,y),BW)[1] for y in (636,652,668,684,700,716,733,749,765)])
print('two-storey parapet',[onw(*a6(x,y),ST) for x,y in ((520,1420),(520,1440),(210,1425),(515,1440))],[onw(*o3(x,y),ST) for x,y in ((372,64),(372,205),(250,64),(365,210),(365,306),(130,372),(360,372),(360,435),(440,430),(441,5),(362,450))])
print('T length',sum(np.hypot(*(np.array(T[i+1])-T[i])) for i in range(len(T)-1)),'S',sum(np.hypot(*(np.array(S[i+1])-S[i])) for i in range(len(S)-1)))
print('trees on the roof terrace', [(n,[onn(*a,nn) for nn in (286,294)]) for n,a in (('dark top',(743,485)),('dark L',(715,540)),('dark R',(770,540)),('birch1 top',(1003,485)),('birch2 top',(1043,485)),('shrub',(1090,530)))])
print('roof umbrella/chair by the end',[onw(*a5(x,y),off(S,1.5) if 0 else S) for x,y in ((205,800),(500,800),(610,790),(690,790),(990,780))])
