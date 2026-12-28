// node /tmp/wrig/loose.mjs year u v y r feature : connected pieces of merged meshes near a point
import fs from 'node:fs';
import { ROOT, THREE, server, C } from './scripts/headless.mjs';
const [yr,u,v,y,r,feat]=process.argv.slice(2); const [Y,U,VV,H,R]=[yr,u,v,y,r].map(Number);
const data=JSON.parse(fs.readFileSync(ROOT+'/public/data/context.json','utf8')); const root=C.buildContext(data,Y,{share:.01}); root.updateMatrixWorld(true);
root.traverse(o=>{ if(!o.isMesh||(o.userData.feature??'')!==feat||o.isInstancedMesh) return; const p=o.geometry.attributes.position, ix=o.geometry.index, n=ix?ix.count:p.count, id=i=>ix?ix.getX(i):i;
 const par=new Map(), key=i=>[p.getX(i),p.getY(i),p.getZ(i)].map(q=>q.toFixed(2)).join(), find=a=>{while(par.get(a)!==a)a=par.get(a);return a;};
 for(let t=0;t<n;t+=3){const k=[0,1,2].map(j=>key(id(t+j)));for(const q of k)if(!par.has(q))par.set(q,q);const a=find(k[0]);for(const q of k.slice(1)){const b=find(q);if(a!==b)par.set(b,a);}}
 const box=new Map();for(const q of par.keys()){const a=find(q),[x,h,z]=q.split(',').map(Number),b=box.get(a)??[1e9,1e9,1e9,-1e9,-1e9,-1e9];[x,-z,h].forEach((w,i)=>{b[i]=Math.min(b[i],w);b[i+3]=Math.max(b[i+3],w);});box.set(a,b);}
 for(const b of box.values()){const d=Math.hypot(Math.max(b[0]-U,0,U-b[3]),Math.max(b[1]-VV,0,VV-b[4]),Math.max(b[2]-H,0,H-b[5]));if(d<R)console.log(feat,o.material.name||o.material.type,b.map(q=>q.toFixed(1)).join(' '));}
}); await server.close(); process.exit(0);
