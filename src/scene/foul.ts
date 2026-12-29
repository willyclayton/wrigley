import { P2, Station, dist, lerp } from './geom';
export { onDeck } from './plays';

// Foul ground: how far the front of the stand stands from the lines, year by year. The stand's stations (park.ts standStations) keep
// their mapped front point `a`, from which every deck behind is measured; what moved over the years is only the front of the lowest
// rows, so it is given here as an offset from `a`, negative toward the field. Evidence and cameras: research/realism/inside.md.

/** The old front wall on the first-base side: public/photos/cubs-reds-1970.jpg, its camera fitted to the bases and the foul pole, the
 *  foot of the wall read off to about 1 ft. The front of the dugout roof in the June 2022 aerial still lies on this line to 1 ft. The
 *  third-base side is held to mirror it, and every year from 1923 to 2017 to have it: both assumptions. */
const OLD: P2[] = [[31, -51.1], [55, -50.7], [70, -49.3], [85, -46], [99, -43.2], [124.2, -37.9], [163.5, -27.8], [195.3, -20.7], [223.4, -13.8], [262, -7.6]];
/** The front of 2018 on, from the left-field side round behind the plate to right field, measured on the aerial of 17 June 2022
 *  (Wrigley_Field_in_line_with_home_plate.jpg, fitted camera, about 1 ft; 3 ft behind the plate). In front of the dugouts it is the
 *  rail; the first-base rail is hidden there and is set by mirroring the other: an assumption. */
const NOW: P2[] = [[-8.9, 236], [-4.8, 223], [-10.9, 201.8], [-14.4, 182.7], [-17.9, 160.7], [-18.6, 140], [-30, 85], [-33.4, 66], [-32.9, 42], [-35.8, 14.2], [-37, 0], [-36.5, -16.7], [-29, -27], [-19, -31.4], [0.7, -37.4],
  [26, -37.8], [54, -39.8], [64, -42], [85, -38], [140, -24], [157, -18.2], [163, -17.3], [196, -13], [236, -8.9]];
/** The front edge of the dugout roofs of 2018 on, from the same aerial: third-base side, first-base side. */
const ROOF: [P2[], P2[]] = [[[-36.4, 60], [-35.7, 76], [-34, 93], [-31, 126], [-29.3, 143.6], [-28, 165]], [[50, -46.2], [73, -48], [99, -43.4], [118.5, -38], [140, -31.7], [165, -24.5]]];

/** Feet from a station's front point along its line to a polyline, either way; the nearest crossing within 45 ft. */
function cross(s: Station, line: P2[]): number | null {
  const D = dist(s.a, s.b) || 1, dx = (s.b[0] - s.a[0]) / D, dy = (s.b[1] - s.a[1]) / D; let best: number | null = null;
  for (let i = 0; i < line.length - 1; i++) {
    const p = line[i], ex = line[i + 1][0] - p[0], ey = line[i + 1][1] - p[1], den = dx * ey - dy * ex; if (Math.abs(den) < 1e-6) continue;
    const t = ((p[0] - s.a[0]) * ey - (p[1] - s.a[1]) * ex) / den, k = ((p[0] - s.a[0]) * dy - (p[1] - s.a[1]) * dx) / den;
    if (k >= -0.001 && k <= 1.001 && Math.abs(t) < 45 && (best === null || Math.abs(t) < Math.abs(best))) best = t;
  }
  return best;
}
const ease = (x: number, a: number, b: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const mirrored = (l: P2[]) => l.map(([u, v]) => [v, u] as P2);
const OLD3 = mirrored(OLD);
/** Where the front stands at a station, in feet back from its mapped point (negative: toward the field). Behind the plate three rows
 *  were added after 2003 and the wall came 8 ft 8 in closer, and another 3 ft for 2013 (Fox News, 2012); how far round the new rows ran is
 *  taken as fading out toward the dugouts. For 2017 the bullpens went under the bleachers and rows took their place down the lines;
 *  for 2018 the dugouts moved and the bowl behind the plate was rebuilt. */
export function frontOffset(s: Station, year: number): number {
  if (year >= 2018) return cross(s, NOW) ?? 0;
  const third = s.a[0] < s.a[1], along = third ? s.a[1] : s.a[0], old = cross(s, third ? OLD3 : OLD) ?? 0;
  if (year === 2017 && along > 135) return lerp(old, cross(s, NOW) ?? old, ease(along, 135, 165));
  const home = year >= 2013 ? 11.67 : year >= 2004 ? 8.67 : 0;
  return old - home * (1 - ease(along, 5, 31.5));
}
/** The station with its front point moved to the front of that year; `a` further out by `f`, everything else as it was. */
export function moved(s: Station, f: number): Station {
  const D = dist(s.a, s.b) || 1; return { ...s, a: [s.a[0] + (s.b[0] - s.a[0]) / D * f, s.a[1] + (s.b[1] - s.a[1]) / D * f] };
}
/** Feet from the rail back to the front of the dugout roof, 2018 on. */
export const roofBack = (s: Station) => Math.max(3, cross(s, ROOF[s.a[0] < s.a[1] ? 0 : 1]) ?? 7);

/** Each dugout's extent along its foul line (ft from the plate): the visitors' ran from about 74 to 110 ft in 1970 (cubs-reds-1970.jpg,
 *  fitted camera; the Cubs' is held to match, an assumption); from about 21 to 93 ft in 2012 (first-base-grandstand-2012.jpg, fitted
 *  camera), held back to the enlargement of 1978 (the 1997 photograph agrees roughly); moved down the lines in 2018 (about 74 ft
 *  long, photographs). */
export const dugoutSpan = (year: number): [number, number] => (year >= 2018 ? [72, 146] : year >= 1978 ? [22, 93] : [74, 110]);
/** To 1977 the lip of the dugout stood out from the wall on to the grass: 4 to 6 ft in 1970, drawn 3.2 and up. */
export const OLD_LIP = 3.6;
/** One dugout's stations on the front line, cut exactly at the two ends of the span. */
export function dugoutRun(front: Station[], side: 0 | 1, [d0, d1]: [number, number]): Station[] {
  const al = (s: Station) => side === 0 ? s.a[1] : s.a[0], mine = front.filter(s => (side === 0 ? s.a[0] < 0 && s.a[1] > 0 : s.a[1] < 0 && s.a[0] > 0)).sort((x, y) => al(x) - al(y)), out: Station[] = [];
  const cut = (d: number) => { for (let i = 1; i < mine.length; i++) if (al(mine[i]) >= d) { const p = mine[i - 1], q = mine[i], k = (d - al(p)) / (al(q) - al(p)), m = (x: P2, y: P2): P2 => [lerp(x[0], y[0], k), lerp(x[1], y[1], k)]; return { a: m(p.a, q.a), b: m(p.b, q.b), t: lerp(p.t, q.t, k) }; } return mine[mine.length - 1]; };
  out.push(cut(d0), ...mine.filter(s => al(s) > d0 + 0.5 && al(s) < d1 - 0.5), cut(d1));
  return side === 0 ? out.reverse() : out; // in the order of the stand, left field first
}

/** The coaches' boxes: along the line from, to; the chalk nearest the line; its short legs' length (1970 and 2018, fitted cameras). */
export const COACH = { d0: 68.5, d1: 89, o: 15.5, leg: 3 };

/** The section of the lower stand at a station: feet back from its mapped point, heights in feet over the field. Three straight pieces
 *  with a level aisle and a step up between them, not one slope: the boxes, the middle seats, the terrace behind the posts.
 *  To 2017: public/photos/first-base-grandstand-2012.jpg, its camera fitted, the ends of the rows beside four stairs solved together
 *  (rms 1 px): the middle seats rise 0.19 ft a foot, the terrace 0.33, the aisles about 5 and 13 ft up. Seat tops were read; floors are
 *  taken 1.6 to 2 ft lower. From 2018: aerial of 17 June 2022, the first aisle about 9 ft up and 39 ft from the new front, which is the
 *  same place on the ground to a few feet, the seats behind it at 0.19 again. Assumptions: the first-base side of 2012 stands for the
 *  whole stand and for 1923-2017; the terrace, in shade in 2022, is held; the rebuilding of 2015-18, done side by side and winter by
 *  winter, is drawn all at once in 2018. Method and numbers: research/realism/inside.md. */
export interface Bowl { /** front edge and back of the cross-aisle, and of the second one */ c0: number; c1: number; m0: number; m1: number; /** heights: the aisle, the step behind it, the second aisle, the step behind that */ yA: number; yB: number; yM: number; yN: number; /** rise of the terrace per foot */ rake: number }
const BOWL = { old: { c0: 26, c1: 31, yA: 4.9, yB: 6.6, yM: 13.3 }, now: { c0: 30, c1: 35, yA: 9.2, yB: 9.9, yM: 15.6 } }, M0 = 65, M1 = 70, STEP = 1.3, RAKE = 0.33;
/** The cross-aisle keeps to the old front line, whatever moved in front of it. */
export const oldFront = (s: Station) => frontOffset(s, 1970);
/** `rear`: the old front smoothed along the stand, from which the terrace's height is counted so that its back edge runs level; `L`: depth
 *  of the last row; `floor`: least height of the front row's floor (behind a high side wall or over a dugout). */
export function bowl(s: Station, year: number, L: number, rear: number, floor = 0): Bowl {
  const b = year >= 2018 ? BOWL.now : BOWL.old, f = oldFront(s), yA = Math.max(b.yA, floor + 1), yB = Math.max(b.yB, yA + 0.6), yM = Math.max(b.yM, yB + 2), yN = yM + STEP;
  return { c0: f + b.c0, c1: f + b.c1, m0: f + M0, m1: f + M1, yA, yB, yM, yN, rake: (14.6 + RAKE * (L - rear - M1) + (year >= 2018 ? 1.5 : 0) - yN) / Math.max(8, L - f - M1) };
}
/** Height of the floor behind the first aisle's front edge; at a step, the height behind it. */
export const bowlY = (b: Bowl, d: number) => d < b.c1 ? b.yA : d < b.m0 ? b.yB + (d - b.c1) * (b.yM - b.yB) / (b.m0 - b.c1) : d < b.m1 ? b.yM : b.yN + (d - b.m1) * b.rake;
/** The floor from `a` to `e` as a line with a point at every break (always eight points, so that stations can be swept together). */
export function bowlLine(b: Bowl, y: (d: number) => number, a: number, e: number, drop: number): P2[] {
  const k: P2[] = [[b.c0, b.yA], [b.c1, b.yA], [b.c1, b.yB], [b.m0, b.yM], [b.m1, b.yM], [b.m1, b.yN]];
  return [[a, y(a) - drop], ...k.map(([d, h]): P2 => d <= a ? [a, y(a) - drop] : d >= e ? [e, y(e) - drop] : [d, h - drop]), [e, y(e) - drop]];
}
