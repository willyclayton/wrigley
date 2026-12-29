import { CatmullRomCurve3, MathUtils, Vector3 } from 'three';
import { V, fromEarly } from './geom';

// The walk in from Clark and Addison to a seat behind home plate, in every year of the model. Each route is a line through
// the model, not a surveyed path: see standStations, crossA and the stair profile in park.ts, and the stand's section in
// parkEarly.ts. Sample by arc length so the dense points on the steps don't alter the pace. scripts/route-check.cjs walks
// each year's route through the built park and names anything standing in it.
type P3 = [number, number, number];
export interface Walk {
  /** Feet from the street corner to the seat. */
  length: number;
  /** Feet from the end: at the foot of the stairs, and at the top of them. */
  foot: number; top: number;
  /** Feet from the start at which the walk passes under the stand. */
  gate: number;
  point(fraction: number, into?: Vector3): Vector3;
  pose(fraction: number, position: Vector3, direction: Vector3): void;
  /** The part of the route inside the park, in the frame the park is built in, for keeping seats and people off it. */
  clear: Vector3[];
  /** The same way in for the people on the street (traffic.ts), from the corner to a few steps past the gate, today's field feet. */
  gateway: [number, number][];
}

/** The seat and what it looks at, in today's field feet: in the last rows of the boxes, one row's height above that floor (foul.ts bowl).
 *  The boxes and the cross-aisle were built higher for 2018, so there is a seat for 1923-2017 and one from 2018. */
export const seat: P3 = [-63.12, -59.05, 13];
const seatOld: P3 = [-60.17, -56.36, 8.5];
export const seatOf = (year: number): P3 => (year < 1923 ? seatEarly : year < 2018 ? seatOld : seat);
export const gaze: P3 = [112, 112, 3];
/** 1914-22, in the early park's own frame: the ninth row of the boxes, just off the aisle behind the old plate. */
export const seatEarly: P3 = [-58.1, -51.1, 12.7];

// From the concourse in between the walls of the stairs that stand between stations 44 and 45, up to the cross-aisle and the seat.
// 1923-2017 the aisle is about 5 ft up, from 2018 about 9 (foul.ts bowl), so the later flight is longer.
const up: P3[] = [
  [-104, -72.1, 5.8], [-93, -65.1, 5.8], [-83.67, -59.22, 5.8], // foot of the stairs
  [-81.98, -58.15, 6.15], [-79.11, -56.32, 8.2], [-74.89, -53.65, 10.1], [-73.03, -52.47, 10.3], [-71.06, -52.99, 10.3],
  [-66.56, -57.7, 10.25], [-62.25, -62.08, 10.2], // cross-aisle to the radial aisle
  [-59.12, -59.12, 10.02], [-58.68, -58.57, 9.82], [-59.72, -56.81, 9.44], seatOld,
];
const up18: P3[] = [
  [-104, -72.1, 5.8], [-95.02, -66.42, 5.8], // foot of the stairs
  [-93.33, -65.35, 6.15], [-86.47, -61, 10.35], [-78.27, -55.79, 14.4], [-76.41, -54.61, 14.6], [-74.39, -55.2, 14.6],
  [-69.65, -60.24, 14.55], [-65.08, -64.9, 14.5], [-61.95, -61.95, 14.44], [-61.51, -61.4, 14.26], [-62.64, -59.54, 13.9], seat,
];
// (It began five feet further out until 25 Dec 2026, where Clark's cars of 1937 passed within 18 inches of the visitor.)
const corner: P3[] = [[-206, -206, 5.8], [-199, -199, 5.8], [-174, -176.5, 5.8], [-155.74, -158.32, 5.8]]; // to the middle of bay 28 (Gate 3 today)
const ROUTES: Record<'early' | 'cut' | 'booths' | 'main' | 'now' | 'now18', { gate: P3; pts: P3[] }> = {
  // 1914-22: through the open steel frame at the back of the stand, straight on to the stairs behind the old plate
  early: { gate: [-101.9, -111.5, 5.4], pts: [
    [-152.1, -165.8, 5.4], [-137.2, -149.7, 5.4], [-120.2, -131.3, 5.4], [-101.9, -111.5, 5.4], [-89.7, -98.2, 5.4], [-80.2, -87.9, 5.4],
    [-74.1, -81.3, 5.4], // foot of the stairs
    [-72.4, -79.5, 6.1], [-67.3, -74, 10.3], [-62.6, -68.8, 14.3], [-60.6, -66.6, 15.44], [-59.5, -64.8, 15.45], // cross-aisle
    [-59.6, -60.6, 15.3], [-57.3, -57.3, 14.9], [-55.4, -55.2, 14.45], [-56.7, -52.9, 14.2], seatEarly] },
  // 1927-59: the bay under the middle of the marquee is a wall with ticket booths, so in by the open bay west of it
  booths: { gate: [-169.7, -144.9, 5.8], pts: [
    [-206, -206, 5.8], [-203, -193, 5.8], [-186, -168, 5.8], [-169.7, -144.9, 5.8], [-161, -138, 5.8], [-141.9, -120.1, 5.8], [-119.5, -101.7, 5.8], [-112, -91, 5.8], [-108, -79, 5.8], ...up] },
  // 1923-26, before the ticket booths: in under the middle of the front
  cut: { gate: corner[3], pts: [...corner,
    [-142, -137, 5.8], [-131, -120, 5.8], [-127, -104, 5.8], [-125, -91, 5.8], [-117, -80.5, 5.8], ...up] },
  // 1960-2015: in by the same bay, and through the back wall of the walk where it opens behind the gates
  main: { gate: corner[3], pts: [...corner, [-150, -143, 5.8], [-134, -120, 5.8], [-119, -103, 5.8], [-112, -91, 5.8], [-108, -79, 5.8], ...up] },
  now: { gate: corner[3], pts: [...corner, [-142, -137, 5.8], [-128, -118, 5.8], [-124, -106, 5.8], [-120, -91, 5.8], [-112, -78, 5.8], ...up] },
  now18: { gate: corner[3], pts: [...corner, [-142, -137, 5.8], [-128, -118, 5.8], [-124, -106, 5.8], [-120, -91, 5.8], [-112, -78, 5.8], ...up18] },
};
const routeOf = (year: number) => (year < 1923 ? 'early' : year < 1927 ? 'cut' : year < 1960 ? 'booths' : year < 2016 ? 'main' : year < 2018 ? 'now' : 'now18');
/** The bay of the street wall (facade.ts) that stands open for the walk. */
export const walkBay = (year: number) => (year < 1923 ? -1 : routeOf(year) === 'booths' ? 27 : 28);

const made = new Map<string, Walk>();
/** The walk as it goes in a year. */
export function walkFor(year: number): Walk {
  const key = routeOf(year), hit = made.get(key); if (hit) return hit;
  const early = key === 'early', { gate: at, pts } = ROUTES[key], nGate = pts.findIndex(q => q[0] === at[0] && q[1] === at[1]), curve = new CatmullRomCurve3(pts.map(p => V(...p))), length = curve.getLength();
  const local = (f: number, into?: Vector3) => curve.getPointAt(MathUtils.clamp(f, 0, 1), into);
  const point = (f: number, into?: Vector3) => early ? fromEarly(local(f, into)) : local(f, into);
  // where the floor starts to rise, where it is highest, and where the street wall is passed
  const n = 1200, line = Array.from({ length: n + 1 }, (_, i) => local(i / n)), high = Math.max(...line.map(q => q.y)), wall = V(...at);
  const foot = length * (1 - line.findIndex(q => q.y > pts[0][2] + 0.05) / n), top = length * (1 - line.findIndex(q => q.y > high - 0.1) / n);
  const gate = length * line.reduce((b, q, i) => (q.distanceTo(wall) < line[b].distanceTo(wall) ? i : b), 0) / n;
  const target = early ? fromEarly(V(...gaze)) : V(...gaze), ahead = new Vector3(), forward = new Vector3(), side = new Vector3(), sign = V(-162, -162, 22);
  const walk: Walk = {
    length, foot, top, gate, point,
    pose(t, position, direction) {
      const left = length * (1 - t);
      point(t, position);
      // Look into turns, keep the horizon level at stairs, face the diamond
      // before moving sideways along the row and sitting down.
      point(t + 9 / length, ahead).sub(position);
      ahead.y = 0; ahead.normalize();
      // this route sets off to the left of the sign over the gate: begin facing it, then turn into the path
      if (key === 'booths') { side.copy(sign).sub(position).setY(0).normalize(); ahead.lerp(side, 1 - MathUtils.smoothstep(length - left, 3, 34)).normalize(); }
      forward.copy(target).sub(position).normalize();
      direction.copy(ahead).lerp(forward, 1 - MathUtils.smoothstep(left, top - 2, top + 11));
      direction.y += 0.235 * (1 - MathUtils.smoothstep(length - left, 0, 57))
        + 0.17 * (1 - MathUtils.smoothstep(left, foot - 6, foot + 10)) * MathUtils.smoothstep(left, top, top + 15);
      direction.normalize();
    },
    clear: Array.from({ length: 41 }, (_, i) => local((gate + (length - gate) * i / 40) / length)),
    gateway: pts.slice(early ? 0 : 1, nGate + 2).map(q => { const v = early ? fromEarly(V(...q)) : V(...q); return [v.x, -v.z]; }),
  };
  made.set(key, walk); return walk;
}
