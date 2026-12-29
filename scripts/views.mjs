// Does every view button put the visitor somewhere a person could stand, with something to see? For each view in each year: the floor
// under the eyes, what is overhead, and how much of a phone's picture is stopped within NEAR feet by the park or the city.
//   node scripts/views.mjs [year ...]     (every tenth year or so without any; NEAR=9, SHARE=0.25)
// It measures shapes only: people, cars and leaves are instanced and not counted, so look at a render as well. Exits 1 on a fault.
import fs from 'node:fs';
import { ROOT, THREE, server, P, C, geom } from './headless.mjs';
const years = process.argv.slice(2).map(Number), NEAR = +(process.env.NEAR ?? 9), SHARE = +(process.env.SHARE ?? 0.25);
if (!years.length) years.push(1914, 1916, 1923, 1927, 1938, 1952, 1970, 1988, 1996, 2006, 2010, 2016, 2025);
const data = JSON.parse(fs.readFileSync(ROOT + '/public/data/context.json', 'utf8')), ray = new THREE.Raycaster(), up = new THREE.Vector3(0, 1, 0); let bad = 0;
for (const y of years) {
  const root = new THREE.Group(), meshes = []; root.add(P.buildPark(y, { home: 'Cubs', vis: 'Cardinals', crowd: 0.01 })); root.add(C.buildContext(data, y, { share: 0.01 })); root.updateMatrixWorld(true);
  root.traverse(o => { if (o.isMesh && !o.isInstancedMesh) { for (const m of [o.material].flat()) m.side = THREE.DoubleSide; meshes.push(o); } });
  const cast = (o, d, far) => { ray.set(o, d); ray.far = far; return ray.intersectObjects(meshes, false).find(h => ![h.object.material].flat()[0].transparent && !([h.object.material].flat()[0].alphaTest > 0)); };
  for (const id of Object.keys(P.VIEWS)) {
    const v = P.viewAt(id, y); if (!v || v.orbit) continue;
    const tf = p => { const q = geom.V(...p); return v.early ? geom.fromEarly(q) : q; }, eye = tf(v.pos), cam = new THREE.PerspectiveCamera(68, 390 / 660); cam.position.copy(eye); cam.lookAt(tf(v.look)); cam.updateMatrixWorld(true);
    const floor = cast(eye, up.clone().negate(), 200), roof = cast(eye, up, 12), names = {}; let near = 0, n = 0;
    for (let i = -4; i <= 4; i++) for (let j = -3; j <= 6; j++) { n++; const h = cast(eye, new THREE.Vector3(i / 4.5, j / 6.5, 0.5).unproject(cam).sub(eye).normalize(), NEAR); if (h) { near++; const f = h.object.userData.feature ?? '?'; names[f] = (names[f] ?? 0) + 1; } }
    const h = floor?.distance ?? 999, faults = [];
    if (h > 9 || h < 2.4 /* seated, over the bench */) faults.push(`eyes ${h.toFixed(1)} ft over ${floor?.object.userData.feature ?? 'nothing'}`);
    if (roof && roof.distance < 3) faults.push(`${roof.object.userData.feature} ${roof.distance.toFixed(1)} ft overhead`);
    if (near / n > SHARE) faults.push(`${Math.round(100 * near / n)}% of the picture stopped within ${NEAR} ft by ${Object.keys(names).join(', ')}`);
    bad += faults.length ? 1 : 0; console.log(y, id.padEnd(13), faults.length ? 'FAULT ' + faults.join('; ') : `ok  eyes ${h.toFixed(1)}, near ${Math.round(100 * near / n)}%`);
  }
  root.traverse(o => o.geometry?.dispose());
}
await server.close(); console.log(bad ? bad + ' faults' : 'no faults'); process.exit(bad ? 1 : 0);
