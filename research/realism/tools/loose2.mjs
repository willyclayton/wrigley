// which instanced or merged 'streets' piece is wholly loose, 2018, near (-329,-251..-291)
import fs from 'node:fs';
import { ROOT, THREE, server, C } from './scripts/headless.mjs';
const Y=+process.argv[2]; const data=JSON.parse(fs.readFileSync(ROOT+'/public/data/context.json','utf8')); const root=C.buildContext(data,Y,{share:.01}); root.updateMatrixWorld(true); const b=new THREE.Box3();
root.traverse(o=>{ if(!o.isMesh||o.userData.feature!=='streets') return; b.setFromObject(o); if(b.min.y>1.6) console.log(o.isInstancedMesh?'inst '+o.count:'merged', o.material.type, o.material.name, o.material.map?'map':'', 'tri', (o.geometry.index?o.geometry.index.count:o.geometry.attributes.position.count)/3, 'box', [b.min.x,-b.max.z,b.min.y,b.max.x,-b.min.z,b.max.y].map(q=>q.toFixed(0)).join(' '), o.parent?.name||'', Object.keys(o.userData).join());}); await server.close(); process.exit(0);
