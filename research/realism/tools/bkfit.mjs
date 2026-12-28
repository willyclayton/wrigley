import fs from 'node:fs';
import { base, server, D, points, show } from './bkp2.mjs';
// photograph px of 42488187655 (1920 wide), read from bkz2.jpg
const T={batTop:[593.5,889,3],batEnd:[598,984,3],handL:[598,981,1.5],shoL:[621,953,1.6],elbL:[613,974,.8],capTop:[606,922,2],bill:[594,934,2],chin:[603,948,1.5],nape:[615,936,.8],back:[634,941,.6],low:[651,972,.6],belt:[636,987,.8],seat:[656,1003,1.5],kneeL:[628,1042,1],kneeR:[632,1042,.5],ankL:[632,1077,1],ankR:[637,1077,.6],toeL:[613,1092,1],heelL:[640,1093,.5]};
const names=['turn','py','pz','pr','sx','sy','hx','hy','hLx','hLy','hLz','plx','ply','plz','fLx','fLz','fRx','fRz','px','size','ph'], x0=[-1.6,2.98,-0.1,14,38,6,-28,14,0.1,3.3,1.6,-1,0,0.15,0.42,0.3,-0.36,0.1,0,1.22,4.4], sc=[.15,.05,.1,4,5,2,5,6,.1,.1,.1,.2,.2,.2,.06,.1,.06,.1,.05,.04,.12];

export const mk=x=>{const g=Object.fromEntries(names.map((n,i)=>[n,x[i]])); return {turn:g.turn,look:base.look,pose:{pel:[g.px,g.py,g.pz],pelRot:[g.pr*D,0,0],spine:[g.sx*D,g.sy*D,0],head:[g.hx*D,g.hy*D,0],fL:[g.fLx,g.fLz,8*D],fR:[g.fRx,g.fRz,-8*D],kL:[0.08,0,1],kR:[-0.08,0,1],hL:[g.hLx,g.hLy,g.hLz],eL:[0.9,-0.55,-0.35],palmL:[g.plx,g.ply,g.plz],hR:[g.hLx-0.1,g.hLy+0.3,g.hLz],eR:[-1,-0.5,-0.35],palmR:[1,0,0.1]}};};
const dyO=x=>(5-x[20])*26.1;
const res=x=>{const dy=dyO(x),p=points(mk(x),x[19],0.55),r=[]; for(const k in T){r.push((p[k][0]-T[k][0])*T[k][2],(p[k][1]+dy-T[k][1])*T[k][2]);} r.push(p.lean[0]*60,p.lean[2]*60); x.forEach((v,i)=>r.push((v-x0[i])/sc[i]*0.5)); return r;};
const solve=(A,b)=>{const n=b.length;A=A.map((r,i)=>[...r,b[i]]);for(let i=0;i<n;i++){let m=i;for(let k=i+1;k<n;k++)if(Math.abs(A[k][i])>Math.abs(A[m][i]))m=k;[A[i],A[m]]=[A[m],A[i]];for(let k=i+1;k<n;k++){const f=A[k][i]/A[i][i];for(let j=i;j<=n;j++)A[k][j]-=f*A[i][j];}}const x=Array(n);for(let i=n-1;i>=0;i--){let s=A[i][n];for(let j=i+1;j<n;j++)s-=A[i][j]*x[j];x[i]=s/A[i][i];}return x;};
let x=[...x0],r=res(x),c=r.reduce((a,b)=>a+b*b,0),lam=1;
for(let it=0;it<60;it++){const J=x.map((_,i)=>{const y=[...x];y[i]+=sc[i]*0.05;return res(y).map((v,k)=>(v-r[k])/0.05);});const n=x.length,A=Array.from({length:n},(_,i)=>Array.from({length:n},(_,j)=>J[i].reduce((s,v,k)=>s+v*J[j][k],0))),b=J.map(j=>-j.reduce((s,v,k)=>s+v*r[k],0));for(let i=0;i<n;i++)A[i][i]*=1+lam;const d=solve(A,b),y=x.map((v,i)=>v+d[i]*sc[i]),q=res(y),cq=q.reduce((a,b)=>a+b*b,0);if(cq<c){const e=c-cq;x=y;r=q;c=cq;lam=Math.max(1e-4,lam/3);if(e<1e-3)break;}else lam*=4;if(lam>1e8)break;}
console.log('cost',c); names.forEach((n,i)=>console.log(n,x[i].toFixed(3)));
const dy=dyO(x),p=points(mk(x),x[19],0.55); for(const k in p) if(T[k]) console.log(k.padEnd(8),(p[k][0]-T[k][0]).toFixed(1),(p[k][1]+dy-T[k][1]).toFixed(1)); show({elbL:p.elbL.map((v,i)=>v+(i?dy:0)),elbR:p.elbR.map((v,i)=>v+(i?dy:0)),handR:p.handR.map((v,i)=>v+(i?dy:0)),lean:p.lean});
await server.close(); process.exit(0);
