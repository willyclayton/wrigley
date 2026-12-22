import { CatmullRomCurve3, MathUtils, Vector3 } from 'three';
import { V } from './geom';

// Positions in field feet. This is a route through the model, not a surveyed
// path. See standStations, crossA and the stair profile in park.ts. Sample by
// arc length so the dense points on the steps don't alter the pace.
export const seat: [number, number, number] = [-66.35, -62.0, 14.9];
export const gaze: [number, number, number] = [112, 112, 3];
const route = new CatmullRomCurve3([
  V(-211,-211,5.8), V(-199,-199,5.8), V(-177,-174,5.8),
  V(-158.77,-155.32,5.8), // Gate 3, middle of bay 28
  V(-142,-137,5.8), V(-128,-118,5.8),
  V(-124,-106,5.8), V(-120,-91,5.8), V(-112,-78,5.8),
  V(-104,-72.1,5.8), // foot of the stairs between stations 44 and 45
  V(-102.3,-71.05,6.15), V(-92,-64.45,11.6), V(-82,-58.15,16.85),
  V(-80.1,-57,17.05), V(-78,-57.6,17.05),
  V(-73,-63,16.9), V(-68.1,-67.9,16.8), // cross-aisle to the radial aisle
  V(-65,-65,16.68), V(-64.55,-64.45,16.6),
  V(-65.85,-62.55,16.25), V(...seat),
]);
export const walkLength = route.getLength();
export const walkPoint = (fraction: number) => route.getPointAt(MathUtils.clamp(fraction, 0, 1));
const forward = new Vector3(), ahead = new Vector3();
export function walkPose(t: number, position: Vector3, direction: Vector3) {
  const s = t * walkLength;
  position.copy(walkPoint(t));
  // Look into turns, keep the horizon level at stairs, face the diamond
  // before moving sideways along the row and sitting down.
  ahead.copy(walkPoint(t + 9 / walkLength)).sub(position);
  ahead.y = 0; ahead.normalize();
  forward.copy(V(...gaze)).sub(position).normalize();
  direction.copy(ahead).lerp(forward, MathUtils.smoothstep(s, walkLength - 38, walkLength - 25));
  direction.y += 0.235 * (1 - MathUtils.smoothstep(s, 0, 57))
    + 0.17 * MathUtils.smoothstep(s, walkLength - 65, walkLength - 49)
      * (1 - MathUtils.smoothstep(s, walkLength - 42, walkLength - 27));
  direction.normalize();
}
