// Where a tap on the picture puts the visitor, and which way they then face. Kept apart from the engine so that scripts/taps.mjs can
// try taps in every year without a browser.
import * as THREE from 'three';
import { FEATURES } from '../data/features';

export const EYE = 5.6;
const ray = new THREE.Raycaster(), UP = new THREE.Vector3(0, 1, 0);
const normal = (h: THREE.Intersection) => (h.face ? h.face.normal.clone().transformDirection(h.object.matrixWorld) : UP.clone());
const feat = (h: THREE.Intersection): string => { let o: THREE.Object3D | null = h.object; while (o) { if (o.userData.feature) return o.userData.feature as string; o = o.parent; } return ''; };
/** What stands in the way of a person: not glass, netting or leaves. */
const solid = (h: THREE.Intersection) => { const m = [(h.object as THREE.Mesh).material].flat()[0] as THREE.Material; return !(m && (m.transparent || m.alphaTest > 0)); };

/** `hits`: what lies along the tap, nearest first. `ground`: the height of the floor under (x, z), looking down from `from`.
 *  Null when no spot there has room for a person. */
export function tapSpot(roots: THREE.Object3D[], hits: THREE.Intersection[], eye: THREE.Vector3, toward: THREE.Vector3, facing: THREE.Vector3, walking: boolean, ground: (x: number, z: number, from: number) => number): { pos: THREE.Vector3; dir: THREE.Vector3 } | null {
  const clear = (from: THREE.Vector3, d: THREE.Vector3, far: number) => { ray.set(from, d); ray.near = 0; ray.far = far; return ray.intersectObjects(roots, true).find(solid)?.distance ?? far; };
  const up = (h: THREE.Intersection) => normal(h).y >= 0.45, seat = (h: THREE.Intersection) => !!FEATURES[feat(h)]?.seating;
  // a floor with more of the same stand over it is the inside of the stand, not its seats
  const inside = (h: THREE.Intersection) => { if (!seat(h)) return false; ray.set(h.point.clone().addScaledVector(UP, 3), UP); ray.near = 0; ray.far = 60; const f = feat(h); return ray.intersectObjects(roots, true).some(o => solid(o) && feat(o) === f); };
  const flat = facing.clone().setY(0); if (flat.lengthSq() < 1e-4) flat.set(0.7, 0, -0.7); flat.normalize();
  // the underside of a ledge or a canopy is no place to stand: what lies behind it is
  hits = hits.filter(h => normal(h).y > -0.45); let pick = hits[0]; if (!pick) return null;
  // when walking, a tap on a low wall close by means the far side of it: the nearest floor behind. A wall too tall to see over is a wall.
  if (walking && !up(pick) && pick.distance < 40 && clear(eye, pick.point.clone().addScaledVector(UP, 4).sub(eye).normalize(), pick.distance + 6) >= pick.distance + 6) pick = hits.find(h => h.distance > pick.distance + 1 && up(h)) ?? pick;
  // a tap that lands on a deck, terrace or walkway above seats, or on the front of a stand, means the seats: stand among them. Not the
  // ground beneath them (a tap on the back wall of the bleachers put the visitor in the dark under the benches until December 2026).
  if (up(pick) ? !seat(pick) && feat(pick) !== 'field' && feat(pick) !== 'streets' : seat(pick)) { const y = pick.point.y; pick = hits.slice(1, 10).find(h => seat(h) && up(h) && h.point.y > y - 6 && !inside(h)) ?? pick; }
  const spot = (h: THREE.Intersection) => {
    const n = normal(h), p = h.point.clone();
    if (n.y < 0.45) { // a wall: stand before it
      n.y = 0; if (n.lengthSq() < 0.01) n.copy(toward).setY(0).negate(); if (n.lengthSq() < 1e-6) return null; n.normalize(); if (n.dot(toward) > 0) n.negate();
      p.addScaledVector(n, 7); p.y = ground(p.x, p.z, h.point.y + 1);
    }
    p.y += EYE; return p;
  };
  for (const h of [pick, ...hits.filter(h => h !== pick && h.distance >= pick.distance && h.distance < pick.distance + 25).slice(0, 6)]) {
    if (h !== hits[0] && up(h) && inside(h)) continue; const p = spot(h); if (!p) continue;
    if (clear(p.clone().addScaledVector(UP, -2.4), UP, 3.2) < 3.2) continue; // no headroom
    if (!up(h)) { ray.set(p, UP); ray.near = 0; ray.far = 60; if (ray.intersectObjects(roots, true).some(o => solid(o) && seat(o))) continue; } // before a wall under the stand is still under it
    // never nose to a wall: turn to the open side nearest the way the visitor was facing
    let dir: THREE.Vector3 | null = null;
    for (const a of [0, 1, -1, 2, -2, 3, -3, 4]) { const d = flat.clone().applyAxisAngle(UP, a * Math.PI / 4); if (clear(p, d, 12) >= 12) { dir = d; break; } }
    if (dir) return { pos: p, dir };
  }
  return null;
}
