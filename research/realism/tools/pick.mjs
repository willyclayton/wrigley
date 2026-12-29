// what does a render's pixel show?  node pick.mjs <shots.json> <name> x,y [x,y ...]   (1280-wide render; roll ignored)
import fs from 'node:fs';
import { ROOT, THREE, server, C, P } from '../../../scripts/headless.mjs';
const [f,n,...pts]=process.argv.slice(2), z=JSON.parse(fs.readFileSync(f,'utf8')).find(q=>q.n===n), H=+(process.env.H??463), W=1280;
const data=JSON.parse(fs.readFileSync(ROOT+'/public/data/context.json','utf8')), root=new THREE.Group(); root.add(P.buildPark(z.y,{home:'CUBS',vis:'CINN.',crowd:.01})); root.add(C.buildContext(data,z.y,{share:.01})); root.updateMatrixWorld(true);
const V=p=>new THREE.Vector3(p[0],p[2],-p[1]), c=new THREE.PerspectiveCamera(2*Math.atan(Math.tan(z.hfov*Math.PI/360)*H/W)*180/Math.PI,W/H,1,9000); c.position.copy(V(z.pos)); c.lookAt(V(z.look)); c.updateMatrixWorld(true);
const r=new THREE.Raycaster(); r.near=z.near??1;
const ms=[]; root.traverse(o=>{if(o.isMesh)ms.push(o)});
for(const p of pts){const [x,y]=p.split(',').map(Number); r.setFromCamera(new THREE.Vector2(x/W*2-1,1-y/H*2),c); console.log(p); for(const h of r.intersectObjects(ms,false).slice(0,5)){const u=h.point.x,v=-h.point.z; console.log('  ',h.distance.toFixed(0),'e',(u*.9964-v*.0842).toFixed(1),'n',(u*.0842+v*.9964).toFixed(1),'y',h.point.y.toFixed(1),h.object.userData.feature,h.object.isInstancedMesh?'inst':'',h.object.material.name||h.object.material.type)}}
await server.close(); process.exit(0);
