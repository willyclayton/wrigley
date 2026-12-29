import * as THREE from 'three';
import { fromEarly, type P2, type Station } from './geom';
import * as park from './park';
import * as early from './parkEarly';
import { oldFront } from './foul';

// Where in the stands a spot is, in the words and numbers of its year (research/catalog/tickets.md).
//   2019 on: sections, lettered in blocks on the seating map of the club's 2025 media guide; the same numbers are assumed back to the
//     renumbering of 2019 (mlb.com/cubs/ballpark/renumbering).
//   1983-2018: aisles, the lines between the blocks, on the maps in the 1983 and 1984 scorebooks; held until the renumbering.
//   Before 1983: no map with numbers was found, so only the kind of seat and the side are named.
// Along the stand the numbers run from left field to right field. They are laid evenly between the places the maps give for the two
// ends, third base, home plate and first base: right to within about one section.

export type Tier = 'club' | 'field' | 'terraceBox' | 'terrace' | 'upperBox' | 'upper' | 'bleachers';
export interface Spot { tier: Tier; /** "Field box" */ kind: string; /** "Section 117", "Aisle 121", or nothing */ num: string; /** "behind home plate" */ side: string }
type Run = [number, number, number, number, number]; // left end, third base, home, first base, right end
const NOW: Record<Exclude<Tier, 'bleachers'>, Run> = { club: [3, 10.5, 18, 25, 32], field: [101, 110, 117.5, 124.5, 134], terraceBox: [202, 210, 217, 225, 233], terrace: [202, 210, 217, 225, 233], upperBox: [303, 309.5, 316.5, 324.5, 331], upper: [403, 410.5, 417, 424.5, 431] };
const AISLES: Record<Exclude<Tier, 'bleachers'>, Run> = { club: [3, 13, 21, 29.5, 39], field: [101, 113, 121, 129, 142], terraceBox: [201, 213, 221, 229, 242], terrace: [201, 213, 221, 229, 242], upperBox: [402, 413, 420.5, 429, 438], upper: [503, 513, 520, 529, 538] };
const UNUSED = new Set([17, 211, 219, 224, 325]); // not on the 2025 map

const sdir = (s: Station) => { const D = Math.hypot(s.b[0] - s.a[0], s.b[1] - s.a[1]); return { D, dir: [(s.b[0] - s.a[0]) / D, (s.b[1] - s.a[1]) / D] as P2 }; };
/** The stand as a line from left to right with the feet along it, measured 50 ft back from the front. */
function line(st: Station[]) {
  if (st[0].a[0] > st[st.length - 1].a[0]) st = [...st].reverse(); // left field first
  const mid = st.map(s => { const { dir } = sdir(s); return [s.a[0] + dir[0] * 50, s.a[1] + dir[1] * 50] as P2; }), cum = [0];
  for (let i = 1; i < mid.length; i++) cum.push(cum[i - 1] + Math.hypot(mid[i][0] - mid[i - 1][0], mid[i][1] - mid[i - 1][1]));
  /** Feet along, and feet back from the front, of a point. */
  const at = (u: number, v: number): { s: number; d: number; D: number } | null => {
    let best = 1e9, out: { s: number; d: number; D: number } | null = null, was: { o: number; d: number; D: number } | null = null;
    st.forEach((q, i) => {
      const { dir, D } = sdir(q), x = u - q.a[0], y = v - q.a[1], d = x * dir[0] + y * dir[1], o = x * dir[1] - y * dir[0]; // o: to one side of the line through the station
      if (was && d > -32 && d < D + 12 && (was.o <= 0) !== (o <= 0) && Math.abs(was.o - o) < best) { const f = was.o / (was.o - o); best = Math.abs(was.o - o); out = { s: cum[i - 1] + (cum[i] - cum[i - 1]) * f, d: was.d + (d - was.d) * f, D: was.D + (D - was.D) * f }; }
      was = { o, d, D };
    });
    return out;
  };
  const near = (f: (s: Station) => number) => cum[st.reduce((b, s, i) => (f(s) < f(st[b]) ? i : b), 0)];
  return { at, marks: [0, near(s => (s.a[0] < 0 ? Math.abs(s.a[1] - 90) : 1e9)), near(s => Math.abs(s.a[0] - s.a[1])), near(s => (s.a[1] < 0 ? Math.abs(s.a[0] - 90) : 1e9)), cum[cum.length - 1]] as Run, front: (d: number) => oldFront(st[cum.reduce((b, c, i) => (Math.abs(c - d) < Math.abs(cum[b] - d) ? i : b), 0)]) };
}
let modern: ReturnType<typeof line> | null = null, old: ReturnType<typeof line> | null = null;
const place = (s: number, m: Run, r: Run) => { let i = 0; while (i < 3 && s > m[i + 1]) i++; const k = Math.min(1, Math.max(0, (s - m[i]) / Math.max(1, m[i + 1] - m[i]))); return r[i] + (r[i + 1] - r[i]) * k; };
const side = (s: number, m: Run) => { const n = place(s, m, [0, 1, 2, 3, 4]); return n < 0.8 ? 'left-field line' : n < 1.2 ? 'behind third base' : n < 1.72 ? 'third-base side' : n < 2.28 ? 'behind home plate' : n < 2.8 ? 'first-base side' : n < 3.2 ? 'behind first base' : 'right-field line'; };

/** `p`: a point on the floor or a seat (three.js coordinates), `feature`: what it belongs to (features.ts). Null outside the stands. */
export function spotAt(p: THREE.Vector3, feature: string, year: number): Spot | null {
  if (year < 1923) p = p.clone().applyMatrix4(EARLY_BACK);
  const u = p.x, v = -p.z;
  if (/bleach/i.test(feature)) {
    const a = Math.atan2(v, u) * 180 / Math.PI, where = a > 57 ? 'Left field' : a > 34 ? 'Center field' : 'Right field'; // the wedge under the scoreboard is center field
    const num = year >= 2019 ? (a > 57 ? `Section ${501 + Math.min(6, Math.max(0, Math.floor((86 - a) / 4.2)))}` : a < 34 ? `Section ${511 + Math.min(4, Math.max(0, Math.floor((34 - a) / 5.6)))}` : '') : year === 1983 || year === 1984 ? `Aisle ${Math.round(143 + Math.min(1, Math.max(0, a / 90)) * 10)}` : '';
    return { tier: 'bleachers', kind: where + ' bleachers', num, side: '' };
  }
  const up = feature === 'upperDeck'; if (!up && feature !== 'lowerDeck') return null;
  const L = year < 1923 ? (old ??= line(early.standStations())) : (modern ??= line(park.standStations())), q = L.at(u, v); if (!q) return null;
  // the cross-aisle parts the boxes from the seats behind: in the lower deck 26 ft behind the old front, 30 from 2018 (foul.ts bowl), 9 ft up the upper one
  const cross = year < 1923 ? early.CROSS : L.front(q.s) + (year < 2018 ? 26 : 30), front = up ? p.y < 60 : q.d < cross + 3;
  let tier: Tier = up ? (front ? 'upperBox' : 'upper') : front ? (q.d < cross * 0.48 ? 'club' : 'field') : q.d < cross + (year < 1923 ? 22 : 37) ? 'terraceBox' : 'terrace';
  const where = side(q.s, L.marks); let num = '';
  if (year >= 1983) {
    if (tier === 'club' && year < 2019) { const n = place(q.s, L.marks, AISLES.club); if (n < 8 || n > 34) tier = 'field'; }
    const n = place(q.s, L.marks, (year >= 2019 ? NOW : AISLES)[tier]);
    if (year < 2019) num = `Aisle ${Math.round(n)}`;
    else { let k = Math.round(n); if (tier === 'upper' && k > 415 && k < 419) k = n < 417 ? 415 : 419; if (UNUSED.has(k)) k--; num = `Section ${k}` + (tier === 'upperBox' ? (k < 317 ? 'L' : 'R') : tier === 'upper' ? (k < 417 ? 'L' : 'R') : ''); }
  }
  const kind = year >= 1983 ? { club: 'Club box', field: 'Field box', terraceBox: 'Terrace box', terrace: 'Terrace reserved', upperBox: 'Upper deck box', upper: year < 1985 ? 'Upper deck, general admission' : 'Upper deck reserved', bleachers: '' }[tier]
    : { club: 'Box seat', field: 'Box seat', terraceBox: 'Grandstand', terrace: 'Grandstand', upperBox: 'Upper deck box', upper: 'Upper deck grandstand', bleachers: '' }[tier];
  return { tier, kind, num, side: where };
}
const EARLY_BACK = (() => { const o = fromEarly(new THREE.Vector3()), x = fromEarly(new THREE.Vector3(1, 0, 0)).sub(o), z = fromEarly(new THREE.Vector3(0, 0, 1)).sub(o); return new THREE.Matrix4().makeBasis(x, new THREE.Vector3(0, 1, 0), z).setPosition(o).invert(); })();
/** In a line: "Section 117 · Field box, behind home plate". The bleachers are named by field alone. */
export const spotWords = (s: Spot) => [s.tier === 'bleachers' ? '' : s.num, s.side ? `${s.kind}, ${s.side}` : s.kind].filter(Boolean).join(' · ');
