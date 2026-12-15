# Working script kept for reference: pixel picks and the fit used in heights.md. Loads/saves intermediate .npy files in the current directory (q.npy seeds the fit; regenerate by running a free fit first).
import sys; sys.path.insert(0,'/home/user/wrigley/research/tools')
import numpy as np; from resect import *
np.set_printoptions(precision=2,suppress=True)
def linedist(a,b,q):
    a,b,q=map(np.array,(a,b,q)); d=(b-a)/np.linalg.norm(b-a); w=q-a; return w[0]*d[1]-w[1]*d[0]
inl=[((0,0,0),(640,335)),((41.7,41.7,0),(638.75,355)),((90,90,0),(637,382)),((110,110,0),(640,394.5)),((90,0,0),(563.75,356.5)),((127.6,0,0),(527.5,362.5)),((0,127.6,0),(749.5,367))]
so=[((0,0,0),(806.25,396.25)),((41.7,41.7,0),(741.25,407.5)),((90,90,0),(662.5,422.5)),((0,90,0),(788,444.5)),((90,0,0),(691.75,387.5))]
Xi=np.array([a for a,b in inl],float); xi=np.array([b for a,b in inl],float)
Xs=np.array([a for a,b in so],float); xs=np.array([b for a,b in so],float)
LF=(0,355); RF=(353,0)
def run(fi,fs,verbose=True):
    def fun(q):
        pi=np.r_[q[:6],fi]; ps=np.r_[q[6:12],fs]; hp=q[12]
        r=[(project(pi,Xi,640,360)-xi).ravel(),(project(ps,Xs,640,360)-xs).ravel()]
        r.append(project(pi,(*LF,hp),640,360)[0]-(1036.7,305)); r.append([linedist((1036.7,305),(1023,413),project(pi,(*LF,0),640,360)[0])])
        r.append(project(pi,(*RF,hp),640,360)[0]-(240.7,301.4)); r.append([linedist((240.7,301.4),(249.3,378.6),project(pi,(*RF,0),640,360)[0])])
        r.append(project(ps,(*LF,hp),640,360)[0]-(717.5,404.5)); r.append([linedist((717.5,404.5),(712,578),project(ps,(*LF,0),640,360)[0])])
        return np.concatenate([np.ravel(a) for a in r])
    q0=np.load('q.npy'); q0=np.r_[q0[:6],q0[7:13],q0[14]]
    q,r=lsq(fun,q0,400); pi=np.r_[q[:6],fi]; ps=np.r_[q[6:12],fs]
    if verbose: print('f',fi,fs,'inline cam',pi[:3],'south cam',ps[:3],'pole',q[12],'rms',np.sqrt(r@r/len(r)),'max',abs(r).max())
    return pi,ps,q[12]
feat={ # name: (inline px, south px)
 'roof front tip, 1B-side RF end':((246.4,281.4),(460.7,255.7)),
 'upper deck front-low tip, 1B-side RF end':((254.3,336.4),(458.6,295.7)),
}
for fi,fs in ((923,955.5),(880,910),(970,1003)):
    pi,ps,hp=run(fi,fs)
    for k,(a,b) in feat.items():
        X,res=triangulate([ray(pi,a,(1280,720)),ray(ps,b,(1280,720))]); print('   ',k,X,'ray miss ft',np.round(res,1))
    # LF-end features from inline alone on plane v = const
    for vp in (335,345,355):
        for nm,px in (('roof front tip 3B-side LF end',(1084.3,306.4)),('UD front-low tip LF end',(1074.3,361.4))):
            C,d=ray(pi,px,(1280,720)); print('    plane v=%d'%vp,nm,on_plane(C,d,np.array([0,1.0,0]),vp))
np.save('pi.npy',pi)
