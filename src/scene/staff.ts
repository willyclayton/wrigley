import * as THREE from 'three';
import type { Crowd } from './seating';
import { vendors } from './vendors';
import { viewAt, viewSpots } from './park';
import { walkFor } from './arrival';
import { V } from './geom';

/** Puts the vendors in the aisles of a finished park: clear of the viewpoints and of the guided walk, one of them in sight of the seat. */
export function staff(park: THREE.Object3D, year: number, crowd: Crowd, share = 0.7) {
  const early = year < 1923, way = walkFor(year).clear, keep = viewSpots(year, early).map(p => ({ p, r: 13 }));
  way.forEach((a, i) => { const b = way[Math.min(i + 1, way.length - 1)], n = Math.max(1, Math.ceil(a.distanceTo(b) / 4)); for (let k = 0; k < n; k++) keep.push({ p: a.clone().lerp(b, k / n), r: 9 }); });
  const s = viewAt('seat', year), front = s && s.early === early ? { p: V(...(s.pos as [number, number, number])), to: V(...(s.look as [number, number, number])) } : undefined;
  const v = vendors(year, crowd.aisles, share, keep, front); park.add(v.group); park.userData.vendors = v;
}
