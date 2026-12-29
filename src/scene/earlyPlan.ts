import { P2, Station, lerp2 } from './geom';

// ---------------------------------------------------------------------------------------------
// Plan of Weeghman Park / Cubs Park, 1914-1922, in its own frame (feet; origin at the old plate, +x along the right-field line =
// street east, +y along the left-field line = street north). Used by parkEarly.ts, earlyOutside.ts and context.ts.
//
// Fitted to three photographs at once: the Chicago Daily News plate stamped 1 May 1914 (weeghman-left-field-1914.jpg), Rigot's
// panorama of April 1914 (federal-league-park-panorama-1914.jpg) and the opening-day panorama of 23 April 1914
// (weeghman-opening-day-1914.jpg), against Eliza Hall and the property lines of the 1894 Sanborn sheet
// (research/catalog/early.md 1.7). They show
//   - the plate about 42 ft east of today's street-grid origin, which puts the Sheffield wall about 322 ft down the right-field line
//     (Selter's estimates are 60 ft and 298 ft);
//   - twenty lines of columns, counted from both ends in both panoramas (Rigot's print repeats one of them at a joint), 33.2 ft apart
//     along the line of the front columns all the way round, with a half bay before the gable at first base;
//   - the third-base wing turned 12 1/2 degrees in toward its foul line, the first-base wing 9 1/2, and one even curve between them
//     of 72 ft radius at the front wall, its middle bearing toward Clark and Addison.
// Good to about 10 ft. Least certain: the front columns' distance behind the wall (36 to 46 ft in the three), the first-base wing's
// turn (6 to 11 1/2 degrees) and the depth, where the back row of posts fits at 86, 94 and about 100 ft. Held to 1922.
// ---------------------------------------------------------------------------------------------

/** The old plate on the street grid (context.ts toGrid), ft. */
export const PLATE_GRID: P2 = [42.1, 1.57];
export const SHEFF = 322, WAVE = 364, DEPTH = 96;
/** How far each wing is turned in from its foul line, radians. */
export const TURN3 = 0.218, TURN1 = 0.1662;
const s3 = Math.sin(TURN3), c3 = Math.cos(TURN3), s1 = Math.sin(TURN1), c1 = Math.cos(TURN1);
/** A point `s` ft along a wing's front wall from abreast of the plate, `d` ft behind the wall: third-base side, first-base side. */
export const wing3 = (s: number, d = 0): P2 => [-65 + s * s3 - d * c3, s * c3 + d * s3];
export const wing1 = (s: number, d = 0): P2 => [s * c1 + d * s1, -47.852 + s * s1 - d * c1];

// The front between the wings: a circle touching both.
const ARC: P2 = [15.306, 28.062], ARC_R = 72.336, A0 = Math.PI - TURN3;
export const BAY = 33.2, COL = 42;
/** `d` ft behind the front wall on the bearing `a` from the centre of the curve. */
export const curve = (a: number, d: number): P2 => [ARC[0] + (ARC_R + d) * Math.cos(a), ARC[1] + (ARC_R + d) * Math.sin(a)];
const R = ARC_R + COL, L0 = 217 - 44.766, L1 = L0 + R * 1.955, S1 = 27.654;
/** `d` ft behind the front wall, `k` column lines (whole or not) from the one at the third-base end. */
export const onLine = (k: number, d: number): P2 => { const l = k * BAY; return l < L0 ? wing3(217 - l, d) : l < L1 ? curve(A0 + (l - L0) / R, d) : wing1(S1 + l - L1, d); };
/** The bearing of the middle of the curve, where column line 9 stands. */
export const MIDDLE = A0 + (9 * BAY - L0) / R;
/** The gable's place along the first-base wing, a half bay past the last column line; the front boxes run on past it. */
export const GABLE = S1 + 18.5 * BAY - L1, BOX_END = 260;
const at = (f: (d: number) => P2, t: number): Station => ({ a: f(0), b: f(DEPTH), t });

/** The stand from its left-field end round to the gable: the seats' end, then every column line (station 10 is the middle one). */
export function standStations(): Station[] {
  const f: ((d: number) => P2)[] = [d => wing3(228, d)];
  for (let k = 0; k < 19; k++) f.push(d => onLine(k, d));
  f.push(d => onLine(18.5, d));
  return f.map((g, i) => at(g, i / (f.length - 1)));
}
/** The third-base wing cut at `s`. */
export const wingStation = (s: number, t: number) => at(d => wing3(s, d), t);
/** The first-base wing cut at `s`. */
export const wingStation1 = (s: number, t: number) => at(d => wing1(s, d), t);
/** Column line `k`, whole or not. */
export const lineStation = (k: number, t = k / 18.5) => at(d => onLine(k, d), t);
/** The line of the back posts from the gable round to the last column line at third base, a point every `step` ft. */
export function rearLine(d: number, step: number): P2[] {
  const k0 = L0 / BAY, k1 = L1 / BAY, a = (ARC_R + d) / R, len = (18.5 - k1) + (k1 - k0) * a + k0, out: P2[] = [];
  for (let x = 0; x <= len * BAY + 0.1; x += step) { let q = x / BAY, k: number; if (q <= 18.5 - k1) k = 18.5 - q; else { q -= 18.5 - k1; k = q <= (k1 - k0) * a ? k1 - q / a : Math.max(0, k0 - (q - (k1 - k0) * a)); } out.push(onLine(k, d)); }
  return out;
}
/** Between two stations. */
export const between = (p: Station, q: Station, f: number): Station => ({ a: lerp2(p.a, q.a, f), b: lerp2(p.b, q.b, f), t: p.t + (q.t - p.t) * f });
