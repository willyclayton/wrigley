// What lies under a point? Rays straight down through a year's park and neighbourhood, listing every surface they cross.
//   node scripts/probe.mjs <year> <u,v> [u,v ...]     (field feet; GRID=1 takes city grid feet, e,n; TOP=y starts the rays there)
import fs from 'node:fs';
import { ROOT, THREE, server, P, C } from './headless.mjs';
const [year, ...pts] = process.argv.slice(2), GE = [0.9964, -0.0842], GN = [0.0842, 0.9964];
const data = JSON.parse(fs.readFileSync(ROOT + '/public/data/context.json', 'utf8')), root = new THREE.Group();
root.add(P.buildPark(+year, { home: 'Cubs', vis: 'Cardinals', crowd: 0.01 })); root.add(C.buildContext(data, +year, { share: 0.01 })); root.updateMatrixWorld(true);
const ray = new THREE.Raycaster(), down = new THREE.Vector3(0, -1, 0), meshes = []; root.traverse(o => { if (o.isMesh && !o.isInstancedMesh) { for (const m of [o.material].flat()) m.side = THREE.DoubleSide; meshes.push(o); } });
for (const p of pts) {
  const [a, b] = p.split(',').map(Number), [u, v] = process.env.GRID ? [a * GE[0] + b * GN[0], a * GE[1] + b * GN[1]] : [a, b];
  ray.set(new THREE.Vector3(u, +(process.env.TOP ?? 80), -v), down);
  console.log(p, '=>', ray.intersectObjects(meshes, false).slice(0, 8).map(h => `${h.point.y.toFixed(2)} ${h.object.userData.feature ?? '?'}/${h.object.material.color?.getHexString?.() ?? ''}${h.object.material.polygonOffset ? ' L' + -h.object.material.polygonOffsetFactor : ''}`).join(' | '));
}
await server.close(); process.exit(0);
