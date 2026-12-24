import * as THREE from 'three';
import { holdsFlag } from './humans';
import { personNumber, type CrowdInfo, type Near } from './seating';

// The crowd as television shows it after a win: a long lens in front of a stand, moving slowly along the rows, and a cut to the next
// stand every few seconds, with a wide look over the park in between. Where to point it is worked out from who sits where: near
// the front of a stand, where nothing stands in the way, and round the people who hold a W flag up (in the years they do).

export interface Shot { p0: THREE.Vector3; p1: THREE.Vector3; l0: THREE.Vector3; l1: THREE.Vector3; fov: number; s: number; close: boolean; /** the lens opened up: at night, and more under a deck, where the flood lamps do not reach */ open: number }
interface Seat { p: THREE.Vector3; f: THREE.Vector3; flag: boolean }
const UP = new THREE.Vector3(0, 1, 0), V3 = (u: number, v: number, h: number) => new THREE.Vector3(u, h, -v);

export function crowdShots(root: THREE.Object3D, tall: boolean): Shot[] {
  // stands by place: bleachers, lower deck, upper deck, each left (third-base side) and right
  const zones: Record<string, Seat[]> = {}, M = new THREE.Matrix4(), near = root.userData.near as Near | undefined; root.updateMatrixWorld(true);
  const far: THREE.InstancedMesh[] = near?.far ?? []; if (!far.length) root.traverse(o => { if (o.userData.crowd) far.push(o as THREE.InstancedMesh); });
  far.forEach((m, k) => {
    const info = m.userData.crowd as CrowdInfo, F = String(m.userData.feature), kind = /bleach/i.test(F) ? 'out' : F === 'lowerDeck' ? 'low' : F === 'upperDeck' ? 'up' : ''; if (!kind || info.close) return; const a = m.instanceMatrix.array;
    for (let i = 0; i < m.count; i++) {
      m.getMatrixAt(i, M); const t = near?.taken.get(k * 65536 + i); if (t) [0, 1, 2, 4, 5, 6, 8, 9, 10].forEach((q, j) => { M.elements[q] = t[j]; }); M.premultiply(m.matrixWorld);
      const p = new THREE.Vector3().setFromMatrixPosition(M), f = new THREE.Vector3().setFromMatrixColumn(M, 2).setY(0).normalize(); (zones[kind + (-p.z > p.x ? 'L' : 'R')] ??= []).push({ p, f, flag: holdsFlag(personNumber(a, i * 16), info.pose, info.year) });
    }
  });
  const close = (z: string, side: number, pan: boolean): Shot | null => {
    const l = zones[z]; if (!l || l.length < 200) return null; const low = Math.min(...l.map(s => s.p.y)), front = l.filter(s => s.p.y > low + 2 && s.p.y < low + (z[0] === 'o' ? 13 : z[0] === 'u' ? 10 : 8)); if (!front.length) return null;
    // the liveliest spot: flags close together, or failing them people; the first and last few feet of a stand are left out by the count of neighbours
    const some = front.filter(s => s.flag), pick = some.length > 6 ? some : front, step = Math.max(1, Math.floor(pick.length / 60)); let best = pick[0], top = -1;
    for (let i = 0; i < pick.length; i += step) { let n = 0; for (const s of front) { const d = s.p.distanceTo(pick[i].p); if (d < 18) n += s.flag ? 14 : 1; } if (n > top) { top = n; best = pick[i]; } }
    const open = z[0] === 'l' ? 3.3 : z[0] === 'u' ? 3 : 1.4, f = best.f, x = new THREE.Vector3().crossVectors(UP, f).multiplyScalar(side), D = tall ? 14 : 18, at = (df: number, dx: number, h: number) => best.p.clone().addScaledVector(f, df).addScaledVector(x, dx).addScaledVector(UP, h);
    // along the rows, a little ahead of where it looks; or standing off to one side and turning across the stand
    return pan ? { p0: at(D + 4, 13, 6.2), p1: at(D + 3, 11, 5.8), l0: at(-6, -17, 5.2), l1: at(-2, 9, 3.4), fov: tall ? 52 : 34, s: 9, close: true, open } : { p0: at(D, -10, 5.4), p1: at(D - 2, 9, 5.0), l0: at(0, -6, 3.5), l1: at(0, 5, 3.3), fov: tall ? 50 : 36, s: 9, close: true, open };
  };
  const wide = (p: THREE.Vector3, l0: THREE.Vector3, l1: THREE.Vector3): Shot => ({ p0: p, p1: p.clone().addScaledVector(UP, 4), l0, l1, fov: tall ? 58 : 34, s: 11, close: false, open: 1.3 });
  return [close('outL', 1, false), close('lowL', -1, true), close('upR', 1, false), wide(V3(6, 6, 58), V3(40, 380, 34), V3(330, 150, 46)), close('outR', -1, true), close('lowR', 1, false), close('upL', -1, true), wide(V3(215, 215, 30), V3(-70, 190, 44), V3(140, -90, 44))].filter((s): s is Shot => !!s);
}
