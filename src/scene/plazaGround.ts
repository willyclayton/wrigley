import * as THREE from 'three';
import * as CT from './contextTextures';
import * as T from './textures';
import type { P2 } from './geom';
import { dist, pointInPoly } from './geom';
import { PLANT, type Clump } from './planting';
import type { GB } from './props';
import { mat, sharedMat, standStations } from './park';

// The floor of Gallagher Way and what is built on it, 2017 on: the clay pavers and their bands, the lawn, the splash pad, the brick
// planters along Clark with their seat steps, the pylon, the garden and stage, the masts. Places are city grid feet (east, north).
// Measured through cameras fitted to
//  - the June 2022 aerial (research/img/p2/zachary/2022_Hotel_Zachary_Chicago.jpg, 17 June 2022), flattened to a plan and checked against
//    OpenStreetMap, good to 2 or 3 ft: the bandstand, both planters and their seat steps, the bands south of the lawn, the pad's jets;
//  - the 17 June 2022 aerial (research/img/1988-2025/Wrigley_Field_NE.jpg), good to about 3 ft; it reads some 3 percent short to the
//    north, which is allowed for here;
//  - 2018_plaza-office-banks-statue_42488187655.jpg and 2018_gallagher-way-pylon-zachary_43344242442.jpg (summer 2018);
//  - 2024_west-curve-looking-north_8465.jpg and 2024_west-plaza-paving_8489.jpg (September 2024), all in research/img/p2/facade-new;
// and on OpenStreetMap's outlines (ways 1265774514 to -519, -521, -523, -538 and -539, ODbL). The floor as a whole is held from 2018-24 back to
// the opening in 2017. What no photograph settles is marked as an assumption where it is drawn.

const hash = (x: number) => { const s = Math.sin(x * 127.1 + 3.7) * 43758.5453; return s - Math.floor(s); };
const K = (h: number) => new THREE.Color(h), WHITE = K(0xffffff);
const F = 'gallagher';

/** The lawn, its south side slanting along the path from Clark (2022). Its west end lies under the hotel's roof in the aerial: an assumption. */
export const LAWN: P2[] = [[-276, 207], [-362, 207], [-362, 129.6], [-352.1, 130.3], [-344.6, 114.1], [-339.6, 115.7], [-334.3, 116], [-329.3, 115.2], [-324.3, 112.9], [-318.9, 109.8], [-316.4, 110.2], [-311.4, 111.9], [-305, 113.9], [-297.9, 115.9], [-288.6, 117.4], [-284, 122.6], [-269, 137], [-266, 141], [-267, 194.7]];
const PAD: P2[] = [[-267, 57.8], [-267, 72.8], [-280.7, 72.6], [-291.4, 70.8], [-312.7, 62.7], [-304.9, 49.9], [-295, 53.8], [-280.7, 56.7]];
/** Banks's place from 2018 to 2021, facing down Clark (42488187655). */
export const BANKS: { at: P2; to: P2 } = { at: [-258.6, -37], to: [0.49, -0.87] };
const PYLON: P2 = [-291.7, -9.7];
const SOUTH_BED: P2[] = [[-277, -22], [-285, -26], [-281, -34], [-273, -30]];
const NORTH_BED: P2[] = [[-344, 76], [-303, 4], [-295, 9], [-300, 18], [-305, 15], [-319, 41], [-315, 44], [-322, 57], [-327, 54], [-333, 66], [-329, 69], [-333, 77], [-337, 77], [-340, 78]];
/** The planter north of it, between Clark's sidewalk and the lawn (way 1265774514; June 2022). Before 2022 an assumption. */
const NORTH_BED2: P2[] = [[-387.5, 168.8], [-394.4, 164.8], [-358.1, 101.7], [-357.6, 102], [-353.7, 104.1], [-353.9, 106.3], [-352.2, 108.3], [-357, 117], [-360.8, 114.8], [-369.2, 129.1], [-365.4, 131.3], [-374.4, 146.3], [-378, 144.2], [-386.4, 158.6], [-382.7, 160.6]];
/** Seat steps let into the long beds, two to each: front edge on the plaza, then the back. */
const STEPS: [P2, P2, P2, P2][] = [[[-322, 57], [-329, 69], [-333, 66], [-327, 54]], [[-300, 18], [-315, 44], [-319, 41], [-305, 15]], [[-357, 117], [-365.4, 131.3], [-369.2, 129.1], [-360.8, 114.8]], [[-374.4, 146.3], [-382.7, 160.6], [-386.4, 158.6], [-378, 144.2]]];
/** The bandstand at the plaza's south end (way 1265774539; June 2022): a brick floor three low steps up, facing the lawn, its south side
 *  first; a garden along its back; a ring of paving round that; a low round wall with a pale cap outside it all. The wall's south side and the
 *  plants over it are also in 42488187655 (2018); that the rest stood by 2018, and in 2017, is an assumption, as is the ring's level. */
const STAND: P2[] = [[-287.8, 22], [-266, 30.3], [-266.2, 39.6], [-271.1, 39.2], [-277, 38.6], [-282.9, 37.4], [-288.7, 35.7], [-294.9, 31.9]];
const ROUND_WALL: P2[] = [[-294.5, 26.5], [-293.1, 24.6], [-289.3, 18.9], [-287.6, 15.8], [-285.8, 13.8], [-284, 12], [-281.4, 10.3], [-277.9, 9.3], [-274.6, 9.4], [-271.1, 11], [-267.3, 14.1], [-264.8, 17.4], [-263.9, 20.4], [-263.5, 27.5], [-263.1, 29]];
const GARDEN: P2[] = [[-270.4, 28.6], [-287.8, 22], [-284.5, 17.2], [-281.2, 14.5], [-277.1, 13.7], [-272.5, 14.9], [-270.4, 18.9]];
/** The 2018 stage, seen from behind over Banks's shoulder; how far north it stands along that sight line is an assumption. */
const STAGE: P2[] = [[-327.2, 100], [-308.4, 100], [-308.4, 109.5], [-327.2, 109.5]];
const NORTH_LOW: P2[] = [[-325.3, 217.2], [-324.8, 213.7], [-298.2, 215.3], [-273.7, 214.7], [-273.3, 218.1], [-298.2, 218.8]];
/** The same wall and grasses carried on toward Clark past a gap (way 1265774522; seen in 2018, 42488187655, as one line with the other). */
const WEST_LOW: P2[] = [[-385.3, 199.2], [-383.9, 196.2], [-360.9, 204.7], [-336.2, 211.7], [-337.2, 214.9], [-362.3, 207.8]];
const MASTS: P2[] = [56.5, 93.7, 158, 197].map((n): P2 => [-253.4, n]); // the first two through 42488187655, the others at 2 ft further east in the 2022 aerial
/** Shorter masts with four floodlights round the head, in the beds along Clark: the first from the summer 2018 photograph (43344242442), all
 *  three in June 2022. */
const CLARK_MASTS: P2[] = [[-312.5, 26.5], [-366.5, 119], [-383, 149]];
/** The columnar trees in the brick beds (June 2022, about 29 ft high then; the southern ones also in 2018, the rest held back from 2022). */
export const COLUMNS: P2[] = [[-279, -29], [-302, 6], [-322, 42], [-335.5, 67.6], [-357.5, 107], [-369, 131], [-372, 140]];
/** What nobody can stand on: beds, steps, garden, stage, pylon. */
export const BLOCKED: P2[][] = [SOUTH_BED, NORTH_BED, NORTH_BED2, ...STEPS, [...ROUND_WALL, ...STAND.slice(2)], STAGE, NORTH_LOW, WEST_LOW, [[-297, -15], [-286, -15], [-286, -4], [-297, -4]]];

/** Pushes a closed outline (counter-clockwise) out by d, its corners mitred. */
function grow(p: P2[], d: number): P2[] {
  return p.map((q, i) => {
    const a = p[(i + p.length - 1) % p.length], b = p[(i + 1) % p.length], la = dist(a, q), lb = dist(q, b);
    const n1: P2 = [(q[1] - a[1]) / la, -(q[0] - a[0]) / la], n2: P2 = [(b[1] - q[1]) / lb, -(b[0] - q[0]) / lb], c = 1 + n1[0] * n2[0] + n1[1] * n2[1], k = d / Math.max(c, 0.4);
    return [q[0] + (n1[0] + n2[0]) * k, q[1] + (n1[1] + n2[1]) * k];
  });
}
/** The same with a distance of its own for each side (side i runs from corner i), inward. */
function inset(p: P2[], ds: number[]): P2[] {
  const m = p.length, nr = p.map((a, i): P2 => { const b = p[(i + 1) % m], L = dist(a, b); return [-(b[1] - a[1]) / L, (b[0] - a[0]) / L]; });
  return p.map((q, i) => { const h = (i + m - 1) % m, [a, b] = nr[h], [c, d] = nr[i], det = a * d - b * c, x = ds[h], y = ds[i]; return Math.abs(det) < 0.02 ? [q[0] + c * y, q[1] + d * y] : [q[0] + (x * d - b * y) / det, q[1] + (a * y - c * x) / det]; });
}
/** A line made into a closed outline, hw to each side of it. */
function thick(l: P2[], hw: number): P2[] {
  const side = (s: number) => l.map((q, i): P2 => { const a = l[Math.max(0, i - 1)], b = l[Math.min(l.length - 1, i + 1)], L = dist(a, b); return [q[0] + (b[1] - a[1]) / L * s, q[1] - (b[0] - a[0]) / L * s]; });
  return [...side(hw), ...side(-hw).reverse()];
}
const area = (p: P2[]) => p.reduce((s, q, i) => { const b = p[(i + 1) % p.length]; return s + q[0] * b[1] - b[0] * q[1]; }, 0) / 2;
const ccw = (p: P2[]) => (area(p) < 0 ? p.slice().reverse() : p);
/** A line cut where it first meets another; null when it never does. */
function until(a: P2[], b: P2[]): P2[] | null {
  const out: P2[] = [a[0]];
  for (let i = 0; i + 1 < a.length; i++) {
    const [p, q] = [a[i], a[i + 1]], r: P2 = [q[0] - p[0], q[1] - p[1]]; let best = 2;
    for (let j = 0; j + 1 < b.length; j++) { const s: P2 = [b[j + 1][0] - b[j][0], b[j + 1][1] - b[j][1]], d = r[0] * s[1] - r[1] * s[0]; if (Math.abs(d) < 1e-9) continue; const w: P2 = [b[j][0] - p[0], b[j][1] - p[1]], t = (w[0] * s[1] - w[1] * s[0]) / d, u = (w[0] * r[1] - w[1] * r[0]) / d; if (t >= 0 && t <= 1 && u >= -0.02 && u <= 1.02 && t < best) best = t; }
    if (best <= 1) { out.push([p[0] + r[0] * best, p[1] + r[1] * best]); return out; } out.push(q);
  }
  return null;
}

export interface GroundOpts {
  year: number; B: (feat: string, key: string, m?: THREE.Material, cast?: boolean) => GB; at: (e: number, n: number) => P2; grid: (q: P2) => P2;
  /** the triangle between the park, Waveland and Clark, field feet; the inner edge of Clark's sidewalk beside it; the piers' places along the park's wall, feet */
  tri: P2[]; rim: [P2, P2][]; pier: (k: number) => number; base: number; flat: number;
  put: (o: THREE.Object3D | null) => void; clumps: Clump[]; plate: (c: P2, nrm: P2, y0: number, w: number, h: number, m: THREE.Material) => void;
  pylon: (k: 'plaza' | 'advocate' | 'led2024' | 'top') => THREE.Material;
}

/** Lays it all; returns where the masts' lamps are. */
export function plazaGround(o: GroundOpts): THREE.Vector3[] {
  const { year, B, base, flat } = o, G = (p: P2[]) => p.map(q => o.at(q[0], q[1])), fromG = (q: P2) => o.at(q[0], q[1]);
  /** Height of the floor: level, rising over its last ten feet or so to Clark's sidewalk (that slope is the model's, not measured). */
  const FALL = 0.62 / 13;
  const floor = (q: P2) => {
    let best = 1e9, side = 1;
    for (const [a, b] of o.rim) { const L = dist(a, b), x = (b[0] - a[0]) / L, y = (b[1] - a[1]) / L, t = Math.max(0, Math.min(L, (q[0] - a[0]) * x + (q[1] - a[1]) * y)), d = Math.hypot(q[0] - a[0] - x * t, q[1] - a[1] - y * t); if (d < best) { best = d; side = (q[0] - a[0]) * y - (q[1] - a[1]) * x; } }
    return best > 200 ? flat : side < 0 ? 0 : Math.max(flat, -best * FALL);
  };

  // ---- the pavers -------------------------------------------------------------------------------------------------------
  // 4 x 8 in clay in mixed reds, browns and greys: running bond with its courses along the wall between the drain and the first band and,
  // by assumption, over the open plaza, and between the wall and the drain, where a row stands upright along the wall's foot (8506, 8489);
  // herringbone between that band and Clark's curb (8489, 8465)
  const run = B(F, 'gwRun', CT.groundMat('gwRun', () => CT.plazaPavers('run'), 3, 0.5), false), zig = B(F, 'gwZig', CT.groundMat('gwZig', () => CT.plazaPavers('zig'), 3, 0.5), false);
  run.poly(o.tri, flat, WHITE, q => { const g = o.grid(q); return [g[1] / 16, g[0] / 16]; });
  // the rise to Clark's sidewalk, 13 ft deep, and the sidewalk itself up to the curb, in the same pavers (43344242442 in 2018, 8489)
  for (const [a, b] of o.rim) { const L = dist(a, b), n: P2 = [(b[1] - a[1]) / L * 13, -(b[0] - a[0]) / L * 13], V = (q: P2, y: number) => [q[0], y, -q[1]], U = (q: P2): P2 => { const g = o.grid(q); return [g[1] / 16, g[0] / 16]; }, c: P2 = [a[0] + n[0], a[1] + n[1]], d: P2 = [b[0] + n[0], b[1] + n[1]], e: P2 = [a[0] - n[0] * 9.8 / 13, a[1] - n[1] * 9.8 / 13], f: P2 = [b[0] - n[0] * 9.8 / 13, b[1] - n[1] * 9.8 / 13]; for (const [p, q, r, s, y0] of [[c, d, a, b, -0.62], [a, b, e, f, 0]] as [P2, P2, P2, P2, number][]) { const at0 = zig.uv.length; zig.quad(V(p, y0), V(q, y0), V(r, 0), V(s, 0), [0, 0, 1, 1], WHITE); [p, q, r, s].forEach((w, i) => { const u = U(w); zig.uv[at0 + i * 2] = u[0]; zig.uv[at0 + i * 2 + 1] = u[1]; }); } }
  // the park's wall as a line walked by the foot
  const wl = standStations().map(s => s.b), cum = [0]; for (let i = 1; i < wl.length; i++) cum.push(cum[i - 1] + dist(wl[i - 1], wl[i]));
  const on = (s: number): P2 => { let i = 1; while (i < wl.length - 1 && cum[i] < s) i++; const t = (s - cum[i - 1]) / (cum[i] - cum[i - 1]); return [wl[i - 1][0] + (wl[i][0] - wl[i - 1][0]) * t, wl[i - 1][1] + (wl[i][1] - wl[i - 1][1]) * t]; };
  const off = (s: number, d: number): P2 => { const p = on(s), a = on(s - 3), b = on(s + 3), L = dist(a, b); return [p[0] + (b[1] - a[1]) / L * d, p[1] - (b[0] - a[0]) / L * d]; };
  const bw = cum[cum.length - 1] / 56;
  const sheet = (gb: GB, s0: number, s1: number, d0: number, d1: number, lift: number) => {
    const m = Math.ceil((s1 - s0) / 3), c = Math.ceil((d1 - d0) / 4);
    for (let i = 0; i < m; i++) for (let j = 0; j < c; j++) {
      const a = s0 + (s1 - s0) * i / m, b = s0 + (s1 - s0) * (i + 1) / m, x = d0 + (d1 - d0) * j / c, y = d0 + (d1 - d0) * (j + 1) / c, V = (s: number, d: number) => { const q = off(s, d); return [q[0], floor(q) + lift, -q[1]]; };
      gb.quad(V(b, x), V(a, x), V(b, y), V(a, y), [b / 16, x / 16, a / 16, y / 16], WHITE);
    }
  };
  const SP = 22.7; // the first band's middle, feet out from the wall
  sheet(run, 3.2 * bw, 28.4 * bw, 0, SP, 0.02); { const up = B(F, 'gwSoldier', CT.groundMat('gwSoldier', () => CT.plazaStrip('soldier'), 4, 0.4), false), V = (s: number, d: number) => { const q = off(s, d); return [q[0], floor(q) + 0.026, -q[1]]; }; for (let s = 3.2 * bw; s < 28.4 * bw; s += 2) up.quad(V(s + 2, 0), V(s, 0), V(s + 2, 1), V(s, 1), [(s + 2) / (8 / 3), 0, s / (8 / 3), 1], WHITE); } sheet(zig, 21.6 * bw, 27.3 * bw, SP, 34.5, 0.02);

  // ---- the bands: a dark edge, a buff line, charcoal bricks three to the width, buff, dark: 3.65 ft, the buff lines 2.5 ft apart --------
  // (8465 and 8489). Each is three strips one on another, so that where two cross the charcoal runs through and the buff lines meet.
  const layers = ([['edge', 1.825, 4], ['buff', 1.475, 5], ['coal', 1.025, 6]] as const).map(([key, hw, layer], i) => ({ gb: B(F, 'gwBand' + key, CT.groundMat('gwBand' + key, () => CT.plazaStrip(key), layer, 0.4), false), hw, lift: 0.032 + i * 0.008 }));
  /** Lays a band along a line of field feet. */
  const band = (line: P2[]) => {
    const p: P2[] = [line[0]]; for (let i = 1; i < line.length; i++) { const a = line[i - 1], b = line[i], n = Math.max(1, Math.ceil(dist(a, b) / 3)); for (let j = 1; j <= n; j++) p.push([a[0] + (b[0] - a[0]) * j / n, a[1] + (b[1] - a[1]) * j / n]); }
    for (const { gb, hw, lift } of layers) {
      const side = p.map((q, i) => { const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], la = dist(a, q) || 1, lb = dist(q, b) || 1; let x = (q[0] - a[0]) / la + (b[0] - q[0]) / lb, y = (q[1] - a[1]) / la + (b[1] - q[1]) / lb; const L = Math.hypot(x, y); x /= L; y /= L; const c = i && i < p.length - 1 ? Math.max(0.5, x * (q[0] - a[0]) / la + y * (q[1] - a[1]) / la) : 1; return [-y * hw / c, x * hw / c]; });
      let s = 0; const V = (i: number, k: number) => { const q: P2 = [p[i][0] + side[i][0] * k, p[i][1] + side[i][1] * k]; return [q[0], floor(q) + lift, -q[1]]; };
      for (let i = 0; i + 1 < p.length; i++) { const L = dist(p[i], p[i + 1]); gb.quad(V(i, -1), V(i + 1, -1), V(i, 1), V(i + 1, 1), [s / (8 / 3), 0, (s + L) / (8 / 3), 1], WHITE); s += L; }
    }
  };
  const spine: P2[] = []; for (let s = 5.9 * bw; s <= 27.2 * bw; s += bw / 6) spine.push(off(s, SP)); // measured from bay 17 south; north of it an assumption
  const second = G([[-251, -18], [-252, 30], [-253, 78], [-254, 84], [-256.5, 91], [-256.5, 206], [-247.5, 220], [-247.5, 245]]); // from 92 to 220 north an assumption
  const third = G([[-265.9, 38], [-265.9, 92.4]]), clark = G([[-250, -87], [-262, -65.5], [-270.7, -49.4], [-276, -38], [-284.8, -21.4], [-289, -15.5], [-296, -3], [-300, 2]]);
  for (const l of [spine, second, third, clark]) band(l);
  // One leaves the wall at every pier, straight over the drain and the first band. The photographs settle those from bay 17 to 27; the
  // rest are taken from them.
  for (let k = 6; k <= 27; k++) {
    const s = o.pier(k), out = (d: number) => off(s, d), far = [out(0.3), out(130)];
    if (k === 18) band([out(0.3), out(10), ...G([[-264, -1], [-268.4, -0.9], [-273.1, -1.4], [-276.8, -2.8], [-280.3, -4.7], [-284.2, -6.9], [-287, -9]])]); // to the pylon
    else if (k === 19) band([out(0.3), out(10), ...G([[-256, -18.8], [-262, -18.7], [-269, -19.8], [-274, -22]])]); // to the south bed
    else band((k < 23 && until(far, k >= 20 ? clark : second)) || [out(0.3), out(34)]);
  }
  // Beyond the second band the cross bands are drawn where the June 2022 plan has them; the piers they leave the wall at stand up to 7 ft
  // north of the real ones there, so they jog at that band.
  for (const [n, e0, e1] of [[18.5, -251.9, -263.4], [37.8, -252.2, -265.9], [56.2, -252.6, -265.9], [74.5, -253, -265.9]]) band(G([[e0, n], [e1, n]]));
  // round the splash pad and up to the lawn, and one curving round the terrace west of the tables (June 2022)
  for (const l of [[[-305.4, 47.5], [-295, 51.6], [-280.7, 55.3], [-267.9, 56.2]], [[-313.6, 64.2], [-302, 69.7], [-287.9, 73.8], [-267, 74.7]], [[-324.6, 78.5], [-316.4, 83.4], [-300, 88.9], [-287.9, 91.9], [-275, 92.9], [-256.5, 92.8]],
    [[-324.3, 78.9], [-320.7, 81.6], [-316.4, 85.2], [-313.6, 90.3], [-312.5, 97.1], [-313.6, 105.2], [-316, 109.9]], [[-286.3, 118], [-286.3, 111], [-283.5, 104.7], [-279, 99], [-274.5, 94.6]], [[-287.9, 105.6], [-299.3, 103.7], [-310.7, 101.1]],
    [[-324.3, 78.9], [-314.3, 63.7], [-305.4, 47.5], [-300.7, 38.6], [-296.5, 32.8]], [[-351.4, 96.4], [-343.9, 80]], [[-306.4, 46.4], [-313.9, 42.1]], [[-313.6, 63.4], [-321, 59.7]], [[-298.6, 27.2], [-303, 25.1]], [[-347.5, 111.9], [-350.5, 109.9]],
    [[-273, 206], [-240, 206]], [[-291, 225], [-288.6, 246]], [[-274.3, 220], [-272.7, 245]]] as P2[][]) band(G(l)); // the last three by the lawn's north side (17 June 2022)
  // across Clark's sidewalk from the curb, four seen (June 2022)
  for (const p of G([[-367.5, 103.3], [-354.6, 86], [-346.4, 66], [-313.6, 2.4]])) {
    let best = 1e9, at: P2 = p, to: P2 = [0, 0]; for (const [a, b] of o.rim) { const L = dist(a, b), t: P2 = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], s = Math.max(0, Math.min(L, (p[0] - a[0]) * t[0] + (p[1] - a[1]) * t[1])), q: P2 = [a[0] + t[0] * s, a[1] + t[1] * s], d = dist(p, q); if (d < best) { best = d; at = q; to = [-t[1], t[0]]; } }
    band([[at[0] + to[0] * 9.6, at[1] + to[1] * 9.6], [at[0] - to[0] * 0.9, at[1] - to[1] * 0.9]]);
  }

  const stone = B(F, 'gwStone', CT.groundMat('gwStone', () => CT.paving('alleyConc'), 7, 0.4), false), plain = B(F, 'plain'), steel = B(F, 'steel'), brick = B(F, 'planterBrick', CT.groundMat('planterBrick', CT.planterBrick, 0, 0.4));
  const flatUV = (ft: number) => (q: P2): P2 => [q[0] / ft, q[1] / ft];
  /** The way the grid's east runs, in the field's frame. */
  const gA = Math.atan2(-0.0842, 0.9964);
  /** A closed kerb of pale stone round a patch, w wide and level with the floor. */
  const rimOf = (p: P2[], w: number, k: THREE.Color, y?: number) => { const inn = grow(p, -w), n = p.length, V = (q: P2) => [q[0], y ?? floor(q) + 0.05, -q[1]]; for (let i = 0; i < n; i++) { const j = (i + 1) % n; stone.quad(V(p[i]), V(p[j]), V(inn[i]), V(inn[j]), [0, 0, dist(p[i], p[j]) / 12, w / 12], k); } };
  const patch = (p: P2[], key: string, map: () => THREE.CanvasTexture, ft: number, k: THREE.Color, lift: number, layer: number) => B(F, 'gwPatch' + key, CT.groundMat(key, map, layer, 0.6), false).poly(p, flat + lift, k, flatUV(ft));
  { const p = ccw(G(LAWN)); patch(p, 'lawn', () => CT.grassTex('lawn'), 40, new THREE.Color(1.05, 0.58, 0.45) /* dry, yellowish turf: (132,145,76) from the air, 17 June 2022; the 2018 ground photographs agree */, 0.03, 4); rimOf(p, 1.6, K(0xb0aea6)); } // a grey stone edge (2018, 2022)
  { const p = ccw(G(PAD)); patch(p, 'setts', () => CT.paving('setts'), 30, K(0x7d8188), 0.04, 6); } // dark paving, the bands its border (2022); back to 2017 an assumption
  // small pale plates let into the floor (June 2022; what they cover is not known)
  for (const q of G([[-346.8, 115], [-338.9, 100.2], [-330.7, 85.5], [-314.3, 56.4], [-305.9, 41.8], [-262.4, 68.8], [-262.5, 52.3], [-262.7, 35.3], [-262.9, 9.3], [-284.6, 3.7]])) stone.box(q[0], q[1], floor(q) + 0.01, 1, 0.055, 0.7, gA, K(0xe2e0d8));
  // grey setts by the old brick building at the north end of the park's west wall (2022)
  // pale grey setts from the office's corner past the caretaker's house to a strip of brick at Waveland, as far as the park's wall (June 2022)
  for (const q of [[[-251, 246], [-226, 246], [-226, 360], [-251, 360]], [[-226, 246], [-206, 246], [-206, 288.5], [-226, 288.5]], [[-226, 288.5], [-219.6, 288.5], [-218.8, 360], [-226, 360]]] as P2[][]) patch(ccw(G(q)), 'greySetts', () => CT.paving('greySetts'), 16, K(0xffffff), 0.045, 6);

  // ---- raised beds --------------------------------------------------------------------------------------------------------
  /** A wall round an outline from y0 to y1, closed on top. */
  const prism = (gb: GB, p: P2[], y0: number, y1: number, k: THREE.Color, ft = 2.67, top = true) => { let s = 0; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], L = dist(a, b); gb.wall(a, b, y0, y1, s / ft, (s + L) / ft, y0 / ft, y1 / ft, k); s += L; } if (top) gb.poly(p, y1, k, flatUV(ft)); };
  const PALE = K(0x9b968c), GREY = K(0x6b6a68), CAP = K(0x9b5a3f), SOIL = K(0x3b3f26), T0 = 3.02, T1 = 3.42;
  /** Pale foot, grey plinth, red brick and a brown stone cap whose top is 3.4 ft up (43344242442, 42488187655). */
  const bed = (p: P2[]) => { prism(plain, grow(p, 0.22), base, -0.12, PALE); prism(plain, grow(p, 0.1), -0.12, 0.42, GREY); prism(brick, p, 0.42, T0, WHITE, 2.67, false); prism(plain, grow(p, 0.28), T0, T1, CAP); plain.poly(grow(p, -0.85), T1 + 0.1, SOIL, flatUV(4)); };
  /** Plants in patches over a bed, `kind` from a number that holds over a few feet. */
  const plant = (p: P2[], y: number, step: number, kind: (h: number, g: P2) => number, high = 1) => {
    const us = p.map(q => q[0]), vs = p.map(q => q[1]);
    for (let u = Math.min(...us); u < Math.max(...us); u += step) for (let v = Math.min(...vs); v < Math.max(...vs); v += step) {
      const h = hash(u * 1.7 + v * 5.3), q: P2 = [u + (h - 0.5) * step * 0.6, v + (hash(u * 2.9 + v) - 0.5) * step * 0.6]; if (!pointInPoly(q, p)) continue;
      const k = kind(hash(Math.floor(u / 4.6) * 3.7 + Math.floor(v / 4.6) * 9.1), o.grid(q)); if (k < 0) continue; const big = 0.85 + h * 0.35, tall = k === PLANT.fountain ? 2.6 : k === PLANT.lily || k === PLANT.ember || k === PLANT.spire ? 2.2 : k === PLANT.hosta ? 1.6 : 1.5;
      o.clumps.push({ u: q[0], v: q[1], y, kind: k, w: (k === PLANT.fountain ? 3 : 2.5) * big, h: tall * big * (k === PLANT.fountain || k === PLANT.lily || k === PLANT.ember || k === PLANT.spire ? high : 1), rot: h * 6 });
    }
  };
  const lilies = (h: number) => (h < 0.42 ? (year >= 2024 ? PLANT.hosta : PLANT.lily) : h < 0.75 ? PLANT.hosta : PLANT.sedge);
  const leaf = B(F, 'gwHedge', sharedMat('gwHedge', () => mat({ map: T.shrubTexture(), roughness: 1, color: 0xd6e0b8 })));
  /** A clipped hedge along a line, in lengths that do not quite match. */
  const hedge = (line: P2[], w: number, y0: number, h: number) => {
    for (let i = 0; i + 1 < line.length; i++) { const a = line[i], b = line[i + 1], L = dist(a, b), n = Math.ceil(L / 2.6), ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
      for (let j = 0; j < n; j++) { const r = hash(a[0] + j * 3.3), t = (j + 0.5) / n, H = h * (0.95 + 0.09 * r), W = w * (0.94 + 0.12 * hash(a[1] + j * 7.7)); leaf.box(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, y0, L / n + 0.25, H, W, ang + (r - 0.5) * 0.05, WHITE, { side: [r, 0, r + 0.9, H / 3], end: [0, r, W / 3, r + H / 3], roof: [r, r, r + 0.9, r + W / 3] }); } }
  };
  const south = ccw(G(SOUTH_BED)), north = ccw(G(NORTH_BED)), north2 = ccw(G(NORTH_BED2)); bed(south); bed(north); bed(north2);
  // 2018: orange daylilies at the south corner, yellow ones next to them, then pale flower spikes (42488187655, 43344242442)
  plant(grow(south, -1.2), T1, 1.1, (h, q) => { if (year >= 2022) return lilies(h); const d = Math.hypot(q[0] + 280, q[1] + 33) + 2 * h; return d < 4 ? PLANT.ember : d < 8 ? PLANT.lily : PLANT.spire; }, year < 2022 ? 1.12 : 1);
  plant(grow(north, -1.2), T1, 1.35, (h, g) => (g[1] < 22 ? lilies(h) : h < 0.6 ? PLANT.hosta : PLANT.sedge));
  plant(grow(north2, -1.2), T1, 1.7, h => (h < 0.35 ? PLANT.hosta : h < 0.6 ? PLANT.sedge : -1));
  // a strip of low yellow-green shrubs along the sidewalk's side, behind the steps (43344242442, June 2022)
  for (const l of [[[-306.4, 12.6], [-341.5, 75]], [[-357.2, 104.2], [-391.4, 163.6]]] as P2[][]) {
    const [a, b] = G(l), L = dist(a, b); hedge([a, b], 1.5, T1, 1.1);
    for (let s = 0.4; s < L; s += 0.85) for (const w of [-0.75, 0.1, 0.85]) { const h = hash(s * 3.3 + w * 7 + a[0]), x = s + (h - 0.5) * 0.7; o.clumps.push({ u: a[0] + ((b[0] - a[0]) * x - (b[1] - a[1]) * w) / L, v: a[1] + ((b[1] - a[1]) * x + (b[0] - a[0]) * w) / L, y: T1, kind: PLANT.shrub, w: 2.1 + h * 0.7, h: 1.75 + 0.5 * hash(s * 5.1 + w), rot: h * 6 }); }
  }
  // Three seats in the notches of the beds, brown slats on a dark frame, a rail at each end (43344242442, June 2022; the rails 8489)
  for (const [a, b, c, d] of STEPS.map(s => G(s) as [P2, P2, P2, P2])) {
    const mix = (p: P2, q: P2, t: number): P2 => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t], ang = Math.atan2(c[1] - b[1], c[0] - b[0]), run2 = Math.atan2(b[1] - a[1], b[0] - a[0]), W = dist(a, b), D = dist(b, c) / 3, N = Math.round(W / 3.4);
    for (let i = 0; i < 3; i++) {
      const y = 0.4 + i * 1.08; prism(plain, ccw([mix(a, d, i / 3), mix(b, c, i / 3), c, d]), base, y, K(0x2e2823), 4);
      for (let j = 0; j < N; j++) for (const [z, dz] of [[0.27, 0.46], [0.75, 0.44]]) { const t = (j + 0.5) / N, q = mix(mix(a, b, t), mix(d, c, t), (i + z) / 3), h = hash(j * 3.1 + i * 7.7 + z * 5 + a[0]); plain.box(q[0], q[1], y, W / N - 0.1, 0.22, D * dz, run2, K(0xa07a55).multiplyScalar(0.86 + 0.28 * h)); }
    }
    for (const [p, q] of [[a, d], [b, c]]) { const m = mix(p, q, 0.5), L = dist(p, q); for (const t of [0.08, 0.92]) { const r = mix(p, q, t); steel.box(r[0], r[1], base, 0.14, 4.1 + (t > 0.5 ? 1.9 : 0), 0.14, 0, K(0x1a1a1a)); } const g = new THREE.BoxGeometry(L, 0.13, 0.13); g.rotateZ(Math.atan2(1.9, L * 0.84)); g.rotateY(ang); g.translate(m[0], 4.4, -m[1]); steel.add(g, K(0x1a1a1a)); }
  }
  // a brown gate of thin bars folded against each bed's end, about 5.7 ft long (2018: 42488187655, 43344242442; held)
  { const br = K(0x4a3f35); for (const [p, q] of [[[-301.8, 3.2], [-297.8, 7.2]], [[-272.4, -27.6], [-272.4, -21.9]]] as [P2, P2][]) { const a = fromG(p), b = fromG(q), L = dist(a, b), t: P2 = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], ang = Math.atan2(t[1], t[0]), m: P2 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    for (const y of [0.3, 3.55]) steel.box(m[0], m[1], flat + y, L, 0.13, 0.13, ang, br); for (let i = 0, c = Math.round(L / 0.36); i <= c; i++) { const x = L * i / c, end = i === 0 || i === c; steel.box(a[0] + t[0] * x, a[1] + t[1] * x, end ? base : flat + 0.4, end ? 0.2 : 0.07, end ? 4.4 : 3.2, end ? 0.2 : 0.07, ang, br); } } }

  // ---- the pylon, 2018 on: three-sided, 7.4 ft a side, about 33 ft high ----------------------------------------------------------------
  // A brick base under a stone cap; black faces to 23.5 ft, each between bronze plates bent round the corners and bolted in pairs; frosted
  // glass above, standing a little over the plates' tops. The face toward the park is a screen: it read "Gallagher Way" under the globe in
  // summer 2018 (43344242442), held to 2023, and "CUBS / WIN" in September 2024. The face toward Clark has "Advocate" in 2024
  // (2024_west-from-clark_54299887611.jpg); black before then, and the north face black in every year, are assumptions.
  if (year >= 2018) {
    const c = fromG(PYLON), turn = Math.atan2(-0.0842, 0.9964), A = [28.2, 148.2, 268.2].map(d => d * Math.PI / 180 + turn);
    const tri = (side: number): P2[] => A.map(a => [c[0] + Math.cos(a) * side / Math.sqrt(3), c[1] + Math.sin(a) * side / Math.sqrt(3)]);
    prism(plain, tri(8.7), base, -0.05, PALE); prism(plain, tri(8.35), -0.05, 0.6, GREY); prism(brick, tri(8), 0.6, 3, WHITE, 2.67, false); prism(plain, tri(8.75), 3, 3.4, CAP);
    prism(plain, tri(7.1), 3.4, 23.5, K(0x141517)); prism(plain, tri(6.9), 23.5, 33, K(0x81a39e));
    const S = tri(7.4), bronze = K(0x5e4a36);
    for (let i = 0; i < 3; i++) {
      const a = S[i], b = S[(i + 1) % 3], L = dist(a, b), t: P2 = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], n: P2 = [t[1], -t[0]], ang = Math.atan2(t[1], t[0]);
      for (const [p, k] of [[a, 1], [b, -1]] as [P2, number][]) { const m: P2 = [p[0] + t[0] * 0.55 * k, p[1] + t[1] * 0.55 * k]; steel.box(m[0], m[1], 3.4, 1.14, 28.4, 0.14, ang, bronze);
        for (let y = 4.4; y < 31.4; y += 2.6) for (const x of [-0.22, 0.22]) steel.box(m[0] + t[0] * x + n[0] * 0.09, m[1] + t[1] * x + n[1] * 0.09, y, 0.13, 0.13, 0.08, ang, K(0x3a2d20)); }
      // face 0 looks north, 1 to Clark, 2 to the park
      const mid: P2 = [(a[0] + b[0]) / 2 - n[0] * 0.06, (a[1] + b[1]) / 2 - n[1] * 0.06];
      if (i === 2) o.plate(mid, n, 3.55, 5.1, 19.8, o.pylon(year >= 2024 ? 'led2024' : 'plaza')); else if (i === 1 && year >= 2024) o.plate(mid, n, 3.55, 5.1, 19.8, o.pylon('advocate'));
      o.plate([mid[0] - n[0] * 0.08, mid[1] - n[1] * 0.08], n, 23.7, 5.1, 9.2, o.pylon('top'));
    }
  }

  // ---- Banks's round of paving, 2018-21 (42488187655: one pale disc) ---------------------------------------------------------------------
  if (year >= 2018 && year < 2022) { const c = fromG(BANKS.at); stone.poly(Array.from({ length: 40 }, (_, i): P2 => [c[0] + Math.cos(i * Math.PI / 20) * 5.75, c[1] + Math.sin(i * Math.PI / 20) * 5.75]), flat + 0.065, K(0xc4b193), flatUV(12)); }

  // ---- the bandstand and its garden ---------------------------------------------------------------------------------------------------
  {
    const st = G(STAND), step = 1.8, up = 0.45, top = flat + 3 * up, level = (i: number) => inset(st, st.map((_, j) => (j ? i * step : 0)));
    for (let i = 0; i < 2; i++) { prism(plain, level(i), base, flat + up * (i + 1), K(0x3d3b38), 4, false); plain.poly(level(i), flat + up * (i + 1), K(0x8f8d88), flatUV(4)); }
    { const f = level(2); prism(plain, f, base, top, K(0x3d3b38), 4, false); run.poly(f, top, WHITE, q => { const w = o.grid(q); return [w[1] / 16, w[0] / 16]; }); rimOf(f, 1, K(0x9a9892), top + 0.03); }
    { const w = G(ROUND_WALL); prism(plain, thick(w, 0.65), base, flat + 1.35, K(0x9c988f), 4, false); prism(plain, thick(w, 0.72), flat + 1.35, flat + 1.5, K(0xb4b0a6), 4); prism(plain, thick(w, 0.9), base, flat + 0.32, K(0xb3aea2), 4); }
    const p = ccw(G(GARDEN)); prism(plain, p, base, flat + 1.4, K(0x8b8983), 4); plain.poly(grow(p, -0.45), flat + 1.45, K(0x4a3d2e), flatUV(4));
    // clipped boxwoods and bright grasses by turns, seen over the wall in 2018 (42488187655) and from above in June 2022
    const ball = (e: number, n: number, r: number) => {
      const q = o.at(e, n), y0 = flat + 1.45, g = new THREE.IcosahedronGeometry(r, 5), a = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < a.count; i++) { const h = hash(Math.round(a.getX(i) * 40) + Math.round(a.getY(i) * 40) * 1.7 + Math.round(a.getZ(i) * 40) * 2.3), s = 0.9 + 0.12 * h; a.setXYZ(i, a.getX(i) * s, a.getY(i) * s * 0.88, a.getZ(i) * s); uv.setXY(i, uv.getX(i) * 6, uv.getY(i) * 3); }
      g.computeVertexNormals(); g.translate(q[0], y0 + r * 0.72, -q[1]); leaf.add(g, K(0xb8bf86));
      for (let i = 0; i < 9; i++) { const w = i * 2.4 + e, d = r * 0.8; o.clumps.push({ u: q[0] + Math.cos(w) * d, v: q[1] + Math.sin(w) * d, y: y0 + r * (0.1 + 0.55 * hash(i * 3.7 + e)), kind: PLANT.box, w: r * 0.75, h: r * 0.62, rot: w * 1.7 }); }
    };
    for (const [e, n, r] of [[-282.4, 17.4, 1.6], [-278.4, 19, 1.35], [-275.7, 19.6, 1.45], [-271.4, 25, 1.4]]) ball(e, n, r);
    // the grasses over the wall's east half read one by one, the last the largest; west of Banks they are ours
    for (const [e, n, z] of [[-284, 19.4, 0.9], [-280.8, 15.6, 0.95], [-276.9, 15.8, 0.85], [-274.9, 16, 0.75], [-273, 16.2, 0.85], [-271.9, 19, 1.15]]) for (let i = 0; i < 3; i++) { const q = o.at(e, n), h = hash(e * 3.1 + n + i * 1.9); o.clumps.push({ u: q[0] + (i - 1) * 0.35, v: q[1] + (h - 0.5) * 0.5, y: flat + 1.42, kind: PLANT.bright, w: (2.6 + h * 0.5) * z, h: (2.7 + h * 0.5) * z, rot: h * 6 + i * 1.1 }); }
    for (const [e, n] of [[-271.4, 21.4], [-270.9, 22.6]]) { const q = o.at(e, n); o.clumps.push({ u: q[0], v: q[1], y: flat + 1.42, kind: PLANT.hosta, w: 1.8, h: 0.9, rot: e }); }
  }
  if (year >= 2018 && year < 2022) {
    // the stage, seen from behind: a low open rig, dark, with a pale edge along its back and two red banners over that (42488187655). It is
    // not in the 2022 aerial's open part of the plaza; to 2021 an assumption
    const iron = K(0x2a2724), P = (x: number, d: number): P2 => o.at(-327 + x, 100 + d), L = 18.5; prism(plain, ccw(G(STAGE)), base, 1.1, K(0x34302c));
    for (const x of [0.3, L - 0.3]) for (const d of [0.3, 8.8]) { const q = P(x, d); steel.box(q[0], q[1], base, 0.45, 8, 0.45, gA, iron); }
    { const m = P(L / 2, 4.6); steel.box(m[0], m[1], 7.35, L + 0.6, 0.3, 9.6, gA, K(0x38342f)); const e = P(L / 2, -0.25); plain.box(e[0], e[1], 7.55, L + 0.4, 0.45, 0.16, gA, K(0xd9d6cd)); const b = P(L / 2, 0.1); steel.box(b[0], b[1], 7.2, 31, 0.4, 0.4, gA, iron); }
    const up = o.at(0, 0), nr = o.at(0, -1), n: P2 = [nr[0] - up[0], nr[1] - up[1]];
    for (const x of [L * 0.25, L * 0.75]) { const q = P(x, -0.42), r = P(x, -0.2); o.plate(q, n, 8.6, 8.65, 2.66, budBanner()); steel.box(r[0], r[1], 8.5, 9.1, 0.12, 0.12, gA, iron); }
    for (const x of [0, L / 2, L]) { const q = P(x, -0.2); steel.box(q[0], q[1], 7.6, 0.22, 3.75, 0.22, gA, x === 0 ? K(0xe6e4de) : iron); } // only the post at Clark's end is pale
    // Bud Light's stand by the splash pad: a silver frame, its cloth in a shallow curve over the front, the sign hung on that, a shelf of
    // cups and bottles over a white counter, blue below (42488187655; its sides and back are ours)
    { const cx = -290.4, cn = 78.6, S = 3.45, silver = K(0xb4b9bd), pale = K(0xdfe2e3), W = (x: number, d: number): P2 => o.at(cx + x, cn + d);
      for (const x of [-S, S]) for (const d of [-S, S]) { const w = W(x, d); steel.box(w[0], w[1], base, 0.16, x > 0 && d < 0 ? 6.9 : 6.2, 0.16, gA, pale); }
      const arch = (x: number) => 5.55 + 0.75 * (1 - (x / S) ** 2), N = 10, V = (x: number, y: number, d: number) => { const w = W(x, d); return [w[0], y, -w[1]]; };
      for (let i = 0; i < N; i++) { const x0 = -S + 2 * S * i / N, x1 = -S + 2 * S * (i + 1) / N, c = K(i % 3 ? 0x9da3a6 : 0xb9bfc1); for (const d of [-S - 0.02, S + 0.02]) for (const z of [0, 1]) { const [p, r] = z ? [x1, x0] : [x0, x1]; plain.quad(V(p, 4.75, d + z * 0.01), V(r, 4.75, d + z * 0.01), V(p, arch(p), d + z * 0.01), V(r, arch(r), d + z * 0.01), [0, 0, 0.2, 0.2], c); }
        for (const z of [0, 1]) { const y = z ? -0.04 : 0, [p, r] = z ? [-S, S] : [S, -S]; plain.quad(V(x0, arch(x0) + y, p * -1), V(x1, arch(x1) + y, p * -1), V(x0, arch(x0) + y, r * -1), V(x1, arch(x1) + y, r * -1), [0, 0, 0.2, 0.2], K(z ? 0x5f6568 : 0xa7adb0)); } }
      for (const d of [-S, S]) { const w = W(0, d); steel.box(w[0], w[1], 4.68, 2 * S, 0.1, 0.1, gA, pale); steel.box(w[0], w[1], 3.95, 2 * S, 0.07, 0.07, gA, silver); }
      const back = W(0, S - 0.4); plain.box(back[0], back[1], 2.95, 6.4, 1.2, 0.5, gA, K(0x6f777c)); for (let i = 0; i < 9; i++) { const w = W(-2.8 + i * 0.7, S - 0.8); plain.box(w[0], w[1], 2.95, 0.3, 0.45 + 0.4 * hash(i), 0.3, gA, K([0xe8e8e6, 0xc23a34, 0x9aa3a8, 0x2e63b0][i % 4])); }
      for (const [x, d, w, dp] of [[0, -S + 0.5, 2 * S, 1], [-S + 0.5, 0, 1, 2 * S], [S - 0.5, 0, 1, 2 * S]]) { const c = W(x, d); plain.box(c[0], c[1], base, w, 3.4, dp, gA, K(0x1f4fa6)); plain.box(c[0], c[1], base + 3.4, w + 0.2, 0.12, dp + 0.2, gA, K(0xe3e5e4)); }
      const f = W(0.2, -S - 0.1); o.plate(f, n, 4.6, 2.1, 1.4, budLight()); }
    // two long high tables of dark steel between the masts and the pad (42488187655; their places good to about 5 ft)
    for (const [e, m, L] of [[-272.6, 92.9, 7.6], [-260.9, 83.7, 6]]) { const q = o.at(e, m); steel.box(q[0], q[1], flat + 3.4, L, 0.14, 2.3, gA, iron); for (const x of [-0.46, 0, 0.46]) for (const d of [-0.95, 0.95]) { const w = o.at(e + x * L, m + d); steel.box(w[0], w[1], base, 0.13, 3.95, 0.13, gA, iron); } const r = o.at(e, m); steel.box(r[0], r[1], flat + 0.9, L * 0.9, 0.1, 0.1, gA, iron); }
    // a bin at the foot of each of the first two masts, wrapped in a green fringe under a black lid with an opening
    for (const [e, m] of [[-252.7, 58.6], [-253, 91.2]]) { const q = o.at(e, m), tube = (r0: number, r1: number, y0: number, y1: number, k: THREE.Color, w = false) => { const g = new THREE.CylinderGeometry(r1, r0, y1 - y0, 18, 1, w); g.translate(q[0], (y0 + y1) / 2, -q[1]); plain.add(g, k); };
      tube(1, 1, base, flat + 2.7, K(0x6f7a74)); tube(1.13, 1.05, flat + 0.35, flat + 2.75, K(0x2f6a4c)); for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2, r = 1.13 + 0.05 * hash(i), y = 0.1 + 0.4 * hash(i * 3.3); plain.box(q[0] + Math.cos(a) * r, q[1] + Math.sin(a) * r, flat + y, 0.05, 2.6 - y, 0.13, a, K(i % 3 ? 0x2c6246 : 0x3f8260)); } tube(1.08, 1.1, flat + 2.7, flat + 2.9, K(0x17181a)); tube(0.86, 0.86, flat + 2.9, flat + 3.35, K(0x0e0f10)); for (const x of [-0.95, 0.95]) plain.box(q[0] + x, q[1], flat + 2.9, 0.16, 0.5, 0.5, gA, K(0x17181a)); tube(1.14, 1.05, flat + 3.35, flat + 3.55, K(0x1b1c1e)); }
  }

  // ---- the low planter north of the lawn: grey concrete, plumed grasses over low flowers, a pale bench before it (43344192702, 2018; from
  // 2022 the players' statues stand in line with it, context.ts) --------------------------------------------------------------------
  if (year >= 2018 && year < 2022) {
    // a wall about 2.1 ft high, a drift of low grey-green and lavender along its edge, upright grasses 4 ft high in bronze plume close behind
    for (const l of [NORTH_LOW, WEST_LOW]) { const p = ccw(G(l)); prism(plain, p, base, 1.66, K(0x8b8a86)); plain.poly(grow(p, -0.4), 1.72, K(0x4f6137), flatUV(4));
      for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], L = dist(a, b); for (let s = 0.6; s < L - 0.3; s += 0.8) { const h = hash(s * 2.3 + a[0]), x = a[0] + (b[0] - a[0]) * s / L - (b[1] - a[1]) / L * (0.75 + h * 0.3), y = a[1] + (b[1] - a[1]) * s / L + (b[0] - a[0]) / L * (0.75 + h * 0.3); if (h > 0.12) o.clumps.push({ u: x, v: y, y: 1.68, kind: h < 0.72 ? PLANT.mixed : PLANT.sedge, w: 1.7 + h * 0.5, h: 0.9 + h * 0.4, rot: h * 6 }); } }
      plant(grow(p, -1.1), 1.7, 1.05, () => PLANT.fountain, 1.55); }
    // pink plastic flamingos among the grasses, at the sight lines of eleven seen in 42488187655
    for (const [i, [e, m]] of ([[-376.8, 202.6], [-372.6, 204], [-359.4, 207], [-345.9, 210.2], [-341.4, 211.3], [-315.4, 215.6], [-310.6, 215.6], [-305.3, 216.2], [-302.8, 215.9], [-291, 216.4], [-278, 216]] as P2[]).entries()) { const q = o.at(e, m), pink = K(0xe8718f), yaw = hash(i * 9.7) * 6.28, put = (g: THREE.BufferGeometry, k: THREE.Color) => { g.rotateY(yaw); g.translate(q[0], 3.6, -q[1]); plain.add(g, k); };
      const body = new THREE.IcosahedronGeometry(0.42, 1); body.scale(1.35, 0.8, 0.7); put(body, pink);
      const bend = new THREE.CatmullRomCurve3([[0.36, 0.04], [0.62, 0.24], [0.56, 0.56], [0.5, 0.86], [0.68, 1.1], [0.88, 0.98]].map(([x, y]) => new THREE.Vector3(x, y, 0))); put(new THREE.TubeGeometry(bend, 16, 0.07, 6), pink); // the neck rises from the breast
      const head = new THREE.IcosahedronGeometry(0.13, 1); head.translate(0.92, 0.96, 0); put(head, pink); const beak = new THREE.ConeGeometry(0.06, 0.26, 6); beak.rotateZ(-2.5); beak.translate(1.05, 0.83, 0); put(beak, K(0x2c2524)); for (const x of [-0.12, 0.16]) { const l = new THREE.CylinderGeometry(0.025, 0.025, 1.6, 4); l.translate(x, -1, 0); put(l, K(0x3a3a3a)); } }
    const a = o.at(-322, 212), b = o.at(-277, 212.6); plain.box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0.75, dist(a, b), 0.3, 1.5, Math.atan2(b[1] - a[1], b[0] - a[0]), K(0xbdb8ac));
  }

  // ---- masts --------------------------------------------------------------------------------------------------------------
  // Square and dark, 31 ft (read over the mapped plan in 42488187655), in a row some 36 ft out from the wall (2022, 2018). Round floodlights at the head; about 15 ft up a pale arm on
  // two wires, the longer end toward the park with a lamp hung from it (2018_west-toyota-booth-stair_42488180875.jpg; still there in August
  // 2022; gone by September 2024, 2024_west-from-clark_54299887611.jpg: 2023 is an assumption). Until 27 Dec 2026 five stood 60 ft apart.
  const heads: THREE.Vector3[] = [], dark = K(0x3b342b), pale = K(0x8d887c);
  const flood = (q: P2, y: number, x: number, z: number) => { const g = new THREE.CylinderGeometry(0.62, 0.42, 0.9, 12); g.rotateX(1.15); g.rotateY(Math.atan2(x, z)); g.translate(q[0] + x, y, -q[1] + z); steel.add(g, dark); };
  for (const g of MASTS) {
    const q = fromG(g); steel.box(q[0], q[1], base, 1.1, 31.5, 1.1, gA, dark); steel.box(q[0], q[1], 30.85, 1.3, 0.14, 1.3, gA, dark); for (const s of [-1, 1]) flood(q, 29.7, s * 0.95, s * 0.35); heads.push(new THREE.Vector3(q[0], 30.2, -q[1]));
    if (year <= 2023) {
      const at = (e: number) => fromG([g[0] + e, g[1]]), c = at(1.2), h = at(5.4); plain.box(c[0], c[1], 14.6, 10.4, 0.22, 0.3, gA, pale); plain.box(h[0], h[1], 13.5, 0.06, 1.1, 0.06, gA, pale);
      const shade = new THREE.CylinderGeometry(0.16, 0.8, 0.6, 14); shade.translate(h[0], 13.2, -h[1]); steel.add(shade, dark);
      for (const x of [-3.9, 6.2]) { const L = Math.hypot(x, 3), w = new THREE.BoxGeometry(L, 0.05, 0.05); w.rotateZ(-Math.atan2(3, Math.abs(x)) * Math.sign(x)); w.translate(x / 2, 0, 0); w.rotateY(gA); w.translate(q[0], 16.2, -q[1]); plain.add(w, pale); }
    }
  }
  // the shorter ones in the beds by Clark, with a thin spike over the floodlights: place and height of the first are where the sight lines
  // of the summer 2018 photograph (43344242442) and the 17 June 2022 aerial meet, good to about 2 ft
  if (year >= 2018) for (const g of CLARK_MASTS) { const q = fromG(g); steel.box(q[0], q[1], base, 0.9, 30.2, 0.9, gA, dark); steel.box(q[0], q[1], 29.5, 0.1, 2.6, 0.1, gA, dark); for (const [x, z] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) flood(q, 28.9, x * 0.95, z * 0.95); heads.push(new THREE.Vector3(q[0], 29.4, -q[1])); }
  return heads;
}

/** Budweiser's banner over the stage: the name in a bow tie drawn in white line, the Cubs' roundel beside it, white words below, on red
 *  (42488187655). */
const budBanner = () => sharedMat('gwBud', () => mat({ roughness: 0.75, map: T.canvasTex('gwBud2', 768, 236, (c, w, h) => {
  c.fillStyle = '#cf2530'; c.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 24) { c.fillStyle = x % 48 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)'; c.fillRect(x, 0, 24, h); }
  const m = 330, y = 74; c.strokeStyle = '#ffffff'; c.lineWidth = 6; c.beginPath(); c.moveTo(m - 118, y - 42); c.lineTo(m, y - 24); c.lineTo(m + 118, y - 42); c.lineTo(m + 92, y); c.lineTo(m + 118, y + 42); c.lineTo(m, y + 24); c.lineTo(m - 118, y + 42); c.lineTo(m - 92, y); c.closePath(); c.stroke();
  c.fillStyle = '#ffffff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = 'italic 700 44px "Snell Roundhand", "Brush Script MT", Georgia, serif'; c.fillText('Budweiser', m, y + 1, 180); c.fillRect(m + 158, y - 42, 3, 84); T.cubsRoundel(c, m + 226, y, 42);
  c.font = '900 66px "Arial Black", Arial, Helvetica, sans-serif'; c.fillText('THIS BUD’S FOR YOU.', w / 2, 180, w * 0.9);
}, false) }));
/** The sign on Bud Light's stand (42488187655). */
const budLight = () => sharedMat('gwBudL', () => mat({ roughness: 0.6, map: T.canvasTex('gwBudL', 208, 144, (c, w, h) => {
  c.fillStyle = '#1c4f9f'; c.fillRect(0, 0, w, h); c.strokeStyle = '#e8eef6'; c.lineWidth = 5; c.strokeRect(5, 5, w - 10, h - 10); c.fillStyle = '#ffffff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '900 56px "Arial Black", Arial, sans-serif'; c.fillText('BUD', w / 2, h * 0.31, w * 0.62); c.fillText('LIGHT', w / 2, h * 0.7, w * 0.8);
}, false) }));
