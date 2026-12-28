# Read the 2018 Banks photograph through cambk7: pixel -> place on the office's walls
import sys;sys.path.insert(0,'/tmp/wrig')
from fitbk import *
p7=np.load('/tmp/wrig/cambk7.npy')[:7]
S=[(-410,257.2),(-379.6,268.2),(-364.9,272.7),(-332.3,278.5),(-303.5,282),(-249,280.6)]
T=[(-398.7,227.5),(-375.4,236.9),(-353.3,243),(-344.9,244.6),(-329,247.8),(-307.6,249.5),(-281.9,249.9),(-253.7,247.3)]
def onw(x,y,line,ext=True):
    """feet along a plan line and height of what pixel x,y sees on the wall standing on it"""
    C,d=ray(p7,x,y);s=0;best=None
    c=np.array([C[:2]@GE,C[:2]@GN]);dd=np.array([d[:2]@GE,d[:2]@GN])
    for i in range(len(line)-1):
        a,b=np.array(line[i]),np.array(line[i+1]);l=np.hypot(*(b-a));M=np.c_[dd,-(b-a)];t,k=np.linalg.solve(M,a-c)
        if (-.001<=k<=1.001) or (ext and ((i==0 and k<0) or (i==len(line)-2 and k>1))):
            if t>0:best=(round(s+k*l,1),round(C[2]+d[2]*t,1))
            if -.001<=k<=1.001:return best
        s+=l
    return best
def onn(x,y,n):
    C,d=ray(p7,x,y);c=np.array([C[:2]@GE,C[:2]@GN]);dd=np.array([d[:2]@GE,d[:2]@GN]);t=(n-c[1])/dd[1];return round(c[0]+dd[0]*t,1),round(C[2]+d[2]*t,1)
def flo(x,y,h):
    C,d=ray(p7,x,y);t=(h-C[2])/d[2];q=C+d*t;return round(float(q[:2]@GE),1),round(float(q[:2]@GN),1)
def pjg(e,n,h):return np.round(proj(p7,np.array([*gr(e,n),h]))[0],1)
if __name__=='__main__':
    a5=lambda x,y:(1450+x/4,360+y/4);a6=lambda x,y:(330+x/3,370+y/3);o3=lambda x,y:(280+x/2,860+y/2);o4=lambda x,y:(960+x/2,860+y/2)
    def L(t,q,line):
        print(t,[onw(*z,line) for z in q])
    L('parapet',[a6(562,605),a6(1010,610),a5(150,840),a5(390,840),a5(1040,828)],S)
    L('glass mullions x',[a6(x,1000) for x in (545,590,638,690,745,800,855,905,955,1000)],S)
    L('glass rows',[a6(800,y) for y in (605,717,765,856,891,1005,1045,1142,1185,1297,1335,1435,1475)],S)
    L('bronze upper windows right bay',[a5(700,985),a5(700,1048),a5(700,1187),a5(700,1242),a5(430,985),a5(985,985)],S)
    L('its mullions',[a5(x,1100) for x in (375,425,522,644,768,890,985,1035,1138)],S)
    L('left bay window',[a6(1048,722),a6(1048,900),a6(1040,1010),a6(1030,1480),a6(1010,800)],S)
    L('piers',[(x,600) for x in (815,961,1106,1251.5,1398.5,1549,1702)],S)
    L('tall windows',[(1180,y) for y in (574,615,673.5,711.5,870)],S)
    L('board',[(1286,684),(1286,887.5),(1652.5,689),(1652.5,887.5)],S)
    L('fascia foot / soffit',[o3(900,100),o3(1300,105),o4(200,118),o4(500,118)],S)
    L('way sign: globe, letters',[o3(1225,63),o3(1338,63),o3(1280,28),o3(1280,97),o4(0,70),o4(402,70),o4(60,48),o4(60,92)],S)
    L('terrace rail top, foot, deck edge (T)',[o3(450,167),o3(1000,180),o4(200,187),o4(600,197),o4(200,245),o4(600,250),o3(1000,235)],T)
    L('shops: fascia top/foot',[o4(200,262),o4(200,335),o4(100,300),o4(320,300),o4(900,285)],T)
    L('store sign',[o4(778,280),o4(1058,285),o4(900,272),o4(900,300)],T)
    L('shop piers x',[o4(x,380) for x in (10,120,215,390,500,580,655,770)],T)
    print('six floor (n 302.9)',[onn(*z,302.6) for z in [a6(88,455),a6(1000,430),a5(772,478),a5(700,575),a5(700,660),a5(700,745)]])
    print('six mullions',[onn(*a5(x,600),302.9)[0] for x in (67,137,211,282,354,427,498,570,643,717,770)],[onn(*a6(x,520),302.6)[0] for x in (88,150,195,240,280,325,368,410,455,498,540)])
    print('box (n 315)',[onn(*z,315) for z in [a6(463,187),a6(455,435),a6(1190,157),a5(247,118),a5(240,460),(795,430)]])
    print('box right back',[onn(*a5(445,370),z) for z in (315,364)], 'dir check corner',pjg(-281.2,364,108),pjg(-283.5,364,108),pjg(-283.5,315,108))
    print('box groove rows',[onn(*a5(200,y),315)[1] for y in (120,150,175,190,205,232,440,455,470,488)])
    print('gallagher sign: globe',[onn(*a6(x,y),314.4) for x,y in ((537,325),(762,315),(650,253),(650,397))],'letters',[onn(*a6(x,y),314.4) for x,y in ((798,320),(840,272),(840,366),(955,268),(955,362))])
    print('roundel',[onn(*z,314.4) for z in ((1344.5,446.5),(1392.5,446.5),(1368.5,422.5),(1368.5,470.5))])
    print('antennas',[onn(x,y,330) for x,y in ((575,382),(575,426),(691,378),(691,423))])
    print('brick west',[onn(*a6(x,y),268) for x,y in ((78,620),(558,634),(70,770),(427,785),(420,952),(70,940),(60,1043),(412,1057),(410,1225),(400,1332),(400,1418),(520,1420),(520,1440))])
