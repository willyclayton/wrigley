// Where taps on the picture lead. From each view button of a year it taps a grid over a phone's picture and checks the spot each tap
// gives (src/scene/standing.ts): a floor underfoot, headroom, open space ahead, and not in the dark under a stand.
//   node scripts/taps.mjs [year ...]      (V=1 lists every tap, ONLY=marquee,seat only those views)      Exits 1 on a fault.
// Shapes only: people and cars are instanced and thinned out here.
import fs from 'node:fs';
import { ROOT, THREE, server, load, P, C, geom } from './headless.mjs';
const { tapSpot } = await load('standing'), years = process.argv.slice(2).map(Number); if (!years.length) years.push(1914, 1927, 1938, 1970, 1988, 2008, 2025);
const data = JSON.parse(fs.readFileSync(ROOT + '/public/data/context.json', 'utf8')), ray = new THREE.Raycaster(), UP = new THREE.Vector3(0, 1, 0); let bad = 0;
const solid = h => { const m = [h.object.material].flat()[0]; return !m.transparent && !(m.alphaTest > 0); }, f = h => h?.object.userData.feature ?? '';
for (const y of years) {
  const root = new THREE.Group(); root.add(P.buildPark(y, { home: 'Cubs', vis: 'Cardinals', crowd: 0.01 }), C.buildContext(data, y, { share: 0.01 })); root.updateMatrixWorld(true);
  const cast = (o, d, far = Infinity) => { ray.set(o, d); ray.near = 0; ray.far = far; return ray.intersectObjects(root.children, true); };
  const ground = (x, z, from) => cast(new THREE.Vector3(x, from, z), UP.clone().negate(), 400).filter(h => f(h) !== 'roof' && f(h) !== 'basket')[0]?.point.y ?? 0;
  for (const id of Object.keys(P.VIEWS)) {
    const v = P.viewAt(id, y); if (!v || (process.env.ONLY && !process.env.ONLY.split(',').includes(id))) continue; const tf = p => { const q = geom.V(...p); return v.early ? geom.fromEarly(q) : q; }, eye = tf(v.pos), cam = new THREE.PerspectiveCamera(68, 390 / 660, 0.1, 9000);
    cam.position.copy(eye); cam.lookAt(tf(v.look)); cam.updateMatrixWorld(true); let went = 0, none = 0; const facing = cam.getWorldDirection(new THREE.Vector3());
    for (const px of [60, 195, 330]) for (const py of [230, 300, 370, 430, 480]) {
      const d = new THREE.Vector3(px / 195 - 1, 1 - py / 330, 0.5).unproject(cam).sub(eye).normalize();
      const hits = cast(eye, d).filter(solid).filter(h => !/^(roof|lights|scoreboard|videoBoard|flag|skyline)/.test(f(h))); if (!hits.length) continue;
      const to = tapSpot(root.children, hits, eye, d, facing, !v.orbit, ground); if (!to) { none++; if (process.env.V) console.log(y, id, px, py, 'stays put, tapped', f(hits[0])); continue; } went++;
      const floor = cast(to.pos, UP.clone().negate(), 300)[0], over = cast(to.pos, UP, 60).find(solid), faults = [];
      if (!floor || floor.distance < 2 || floor.distance > 9) faults.push(`eyes ${floor?.distance.toFixed(1)} ft over ${f(floor) || 'nothing'}`);
      if (over && /leachers/i.test(f(over)) && f(over) === f(floor)) faults.push('under the ' + f(over));
      if (faults.length || process.env.V) console.log(y, id, px, py, 'tapped', f(hits[0]), '->', to.pos.toArray().map(n => n.toFixed(0)).join(','), 'on', f(floor), faults.length ? 'FAULT ' + faults.join('; ') : ''); if (faults.length) bad++;
    }
    console.log(y, id.padEnd(13), went, 'taps go somewhere,', none, 'stay put');
  }
  root.traverse(o => o.geometry?.dispose());
}
await server.close(); console.log(bad ? bad + ' faults' : 'no faults'); process.exit(bad ? 1 : 0);
