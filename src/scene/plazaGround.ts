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
//  - the August 2022 aerial (research/img/1988-2025/Wrigley_Field_NE.jpg), good to about 3 ft; it reads some 3 percent short to the
//    north, which is allowed for here;
//  - 2018_plaza-office-banks-statue_42488187655.jpg and 2018_gallagher-way-pylon-zachary_43344242442.jpg (summer 2018);
//  - 2024_west-curve-looking-north_8465.jpg and 2024_west-plaza-paving_8489.jpg (September 2024), all in research/img/p2/facade-new;
// and on OpenStreetMap's outlines (ways 1265774517, -521, -523, -538 and -539, ODbL). The floor as a whole is held from 2018-24 back to
// the opening in 2017. What no photograph settles is marked as an assumption where it is drawn.

const hash = (x: number) => { const s = Math.sin(x * 127.1 + 3.7) * 43758.5453; return s - Math.floor(s); };
const K = (h: number) => new THREE.Color(h), WHITE = K(0xffffff);
const F = 'gallagher';

/** The lawn, its south side slanting along the path from Clark (2022). Its west end lies under the hotel's roof in the aerial: an assumption. */
export const LAWN: P2[] = [[-276, 207], [-362, 207], [-362, 129.6], [-349.6, 109], [-308, 118], [-286, 122.6], [-284, 122.6], [-269, 137], [-266, 141], [-267, 194.7]];
const PAD: P2[] = [[-267.5, 58.7], [-267.5, 74.7], [-275, 73.6], [-283, 72.6], [-294, 69.5], [-307.8, 63.3], [-302, 50], [-296, 52.5], [-287, 56.4], [-276, 58.7]];
/** Banks's place from 2018 to 2021, facing down Clark (42488187655). */
export const BANKS: { at: P2; to: P2 } = { at: [-258, -37], to: [0.49, -0.87] };
const PYLON: P2 = [-291.7, -9.7];
const SOUTH_BED: P2[] = [[-277, -22], [-285, -26], [-281, -34], [-273, -30]];
const NORTH_BED: P2[] = [[-344, 76], [-303, 4], [-295, 9], [-300, 18], [-305, 15], [-319, 41], [-315, 44], [-322, 57], [-327, 54], [-333, 66], [-329, 69], [-333, 77], [-337, 77], [-340, 78]];
/** Seat steps let into the long bed: front edge on the plaza, then the back. */
const STEPS: [P2, P2, P2, P2][] = [[[-322, 57], [-329, 69], [-333, 66], [-327, 54]], [[-300, 18], [-315, 44], [-319, 41], [-305, 15]]];
/** Its south wall runs from a round tip in the west to past -260 east (42488187655); the far side is hidden there, an assumption. */
const GARDEN: P2[] = [[-286.5, 9.5], [-281.6, 5.4], [-275.2, 6.9], [-268.5, 7], [-264.1, 9.2], [-259.6, 12.2], [-260.2, 17], [-266.8, 22], [-270, 32], [-273.5, 42], [-279, 42], [-283, 30], [-287, 20], [-288, 13]];
/** The 2018 stage, seen from behind over Banks's shoulder; how far north it stands along that sight line is an assumption. */
const STAGE: P2[] = [[-330, 100], [-311, 100], [-311, 109.5], [-330, 109.5]];
const NORTH_LOW: P2[] = [[-325, 217], [-325, 214], [-298, 215], [-255, 215], [-254, 218], [-298, 219]];
const MASTS: P2[] = [57, 97, 158, 197].map((n): P2 => [-251.5, n]);
/** The columnar trees in the brick beds: one in the south bed (2018), a row along Clark (2022, 2024, 8489); some of the row are moved 4 to 6 ft
 *  from where the aerial puts them, to stand in the soil behind the seat steps. The third is missing in 2018 (43344242442), where the
 *  mast stands; the last three were out of that photograph. */
export const columns = (year: number): P2[] => [[-279, -28], [-299, 10], ...(year >= 2022 ? [[-316, 31] as P2] : []), [-318.5, 47], [-330.4, 57.5], [-335, 73]];
/** What nobody can stand on: beds, steps, garden, stage, pylon. */
export const BLOCKED: P2[][] = [SOUTH_BED, NORTH_BED, ...STEPS, GARDEN, STAGE, NORTH_LOW, [[-297, -15], [-286, -15], [-286, -4], [-297, -4]]];

/** Pushes a closed outline (counter-clockwise) out by d, its corners mitred. */
function grow(p: P2[], d: number): P2[] {
  return p.map((q, i) => {
    const a = p[(i + p.length - 1) % p.length], b = p[(i + 1) % p.length], la = dist(a, q), lb = dist(q, b);
    const n1: P2 = [(q[1] - a[1]) / la, -(q[0] - a[0]) / la], n2: P2 = [(b[1] - q[1]) / lb, -(b[0] - q[0]) / lb], c = 1 + n1[0] * n2[0] + n1[1] * n2[1], k = d / Math.max(c, 0.4);
    return [q[0] + (n1[0] + n2[0]) * k, q[1] + (n1[1] + n2[1]) * k];
  });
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
    else band((k < 23 && until(far, k >= 20 ? clark : k >= 14 && k <= 16 ? third : second)) || [out(0.3), out(34)]);
  }
  // north of the splash pad, and round the lawn's north side (2022)
  for (const l of [[[-309, 84], [-300, 86], [-290, 89.3], [-280, 91.7], [-270, 92.5], [-257, 92.5]], [[-281.5, 100.5], [-276.5, 95.5], [-272, 92.8]], [[-312, 102], [-283, 104]], [[-273, 206], [-240, 206]], [[-291, 225], [-288.6, 246]], [[-274.3, 220], [-272.7, 245]]] as P2[][]) band(G(l));

  const stone = B(F, 'gwStone', CT.groundMat('gwStone', () => CT.paving('alleyConc'), 7, 0.4), false), plain = B(F, 'plain'), steel = B(F, 'steel'), brick = B(F, 'planterBrick', CT.groundMat('planterBrick', CT.planterBrick, 0, 0.4));
  const flatUV = (ft: number) => (q: P2): P2 => [q[0] / ft, q[1] / ft];
  /** The way the grid's east runs, in the field's frame. */
  const gA = Math.atan2(-0.0842, 0.9964);
  /** A closed kerb of pale stone round a patch, w wide and level with the floor. */
  const rimOf = (p: P2[], w: number, k: THREE.Color) => { const inn = grow(p, -w), n = p.length, V = (q: P2) => [q[0], floor(q) + 0.05, -q[1]]; for (let i = 0; i < n; i++) { const j = (i + 1) % n; stone.quad(V(p[i]), V(p[j]), V(inn[i]), V(inn[j]), [0, 0, dist(p[i], p[j]) / 12, w / 12], k); } };
  const patch = (p: P2[], key: string, map: () => THREE.CanvasTexture, ft: number, k: THREE.Color, lift: number, layer: number) => B(F, 'gwPatch' + key, CT.groundMat(key, map, layer, 0.6), false).poly(p, flat + lift, k, flatUV(ft));
  { const p = ccw(G(LAWN)); patch(p, 'lawn', () => CT.grassTex('lawn'), 40, K(0xb8c4b0), 0.03, 4); rimOf(p, 1.3, K(0xb9b6ac)); } // a grey stone edge (2018, 2022)
  { const p = ccw(G(PAD)); patch(p, 'setts', () => CT.paving('setts'), 30, K(0x7d8188), 0.04, 6); rimOf(p, 1, K(0xcbb79a)); } // dark paving in a buff border (2022); back to 2017 an assumption
  // grey setts by the old brick building at the north end of the park's west wall (2022)
  patch(ccw(G([[-251, 246], [-226, 246], [-226, 362], [-251, 362]])), 'setts', () => CT.paving('setts'), 30, K(0x8a8b90), 0.045, 6);

  // ---- raised beds --------------------------------------------------------------------------------------------------------
  /** A wall round an outline from y0 to y1, closed on top. */
  const prism = (gb: GB, p: P2[], y0: number, y1: number, k: THREE.Color, ft = 2.67, top = true) => { let s = 0; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], L = dist(a, b); gb.wall(a, b, y0, y1, s / ft, (s + L) / ft, y0 / ft, y1 / ft, k); s += L; } if (top) gb.poly(p, y1, k, flatUV(ft)); };
  const PALE = K(0x9b968c), GREY = K(0x6b6a68), CAP = K(0x9b5a3f), SOIL = K(0x3b3f26), T0 = 3.02, T1 = 3.42;
  /** Pale foot, grey plinth, red brick and a brown stone cap whose top is 3.4 ft up (43344242442, 42488187655). */
  const bed = (p: P2[]) => { prism(plain, grow(p, 0.22), base, -0.12, PALE); prism(plain, grow(p, 0.1), -0.12, 0.42, GREY); prism(brick, p, 0.42, T0, WHITE, 2.67, false); prism(plain, grow(p, 0.28), T0, T1, CAP); plain.poly(grow(p, -0.85), T1 + 0.1, SOIL, flatUV(4)); };
  /** Plants in patches over a bed, `kind` from a number that holds over a few feet. */
  const plant = (p: P2[], y: number, step: number, kind: (h: number, g: P2) => number) => {
    const us = p.map(q => q[0]), vs = p.map(q => q[1]);
    for (let u = Math.min(...us); u < Math.max(...us); u += step) for (let v = Math.min(...vs); v < Math.max(...vs); v += step) {
      const h = hash(u * 1.7 + v * 5.3), q: P2 = [u + (h - 0.5) * step * 0.6, v + (hash(u * 2.9 + v) - 0.5) * step * 0.6]; if (!pointInPoly(q, p)) continue;
      const k = kind(hash(Math.floor(u / 4.6) * 3.7 + Math.floor(v / 4.6) * 9.1), o.grid(q)); if (k < 0) continue; const big = 0.85 + h * 0.35, tall = k === PLANT.fountain ? 2.6 : k === PLANT.lily ? 2.2 : k === PLANT.hosta ? 1.6 : 1.5;
      o.clumps.push({ u: q[0], v: q[1], y, kind: k, w: (k === PLANT.fountain ? 3 : 2.5) * big, h: tall * big, rot: h * 6 });
    }
  };
  const lilies = (h: number) => (h < 0.42 ? (year >= 2024 ? PLANT.hosta : PLANT.lily) : h < 0.75 ? PLANT.hosta : PLANT.sedge);
  const leaf = B(F, 'gwHedge', sharedMat('gwHedge', () => mat({ map: T.shrubTexture(), roughness: 1, color: 0xd6e0b8 })));
  /** A clipped hedge along a line, in lengths that do not quite match. */
  const hedge = (line: P2[], w: number, y0: number, h: number) => {
    for (let i = 0; i + 1 < line.length; i++) { const a = line[i], b = line[i + 1], L = dist(a, b), n = Math.ceil(L / 2.6), ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
      for (let j = 0; j < n; j++) { const r = hash(a[0] + j * 3.3), t = (j + 0.5) / n, H = h * (0.95 + 0.09 * r), W = w * (0.94 + 0.12 * hash(a[1] + j * 7.7)); leaf.box(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, y0, L / n + 0.25, H, W, ang + (r - 0.5) * 0.05, WHITE, { side: [r, 0, r + 0.9, H / 3], end: [0, r, W / 3, r + H / 3], roof: [r, r, r + 0.9, r + W / 3] }); } }
  };
  const south = ccw(G(SOUTH_BED)), north = ccw(G(NORTH_BED)); bed(south); bed(north);
  plant(grow(south, -1.2), T1, 1.3, lilies); plant(grow(north, -1.2), T1, 1.35, (h, g) => (g[1] < 22 ? lilies(h) : h < 0.6 ? PLANT.hosta : PLANT.sedge));
  hedge(G([[-303.5, 8.5], [-341.5, 75]]), 1.7, T1 - 0.1, 2.4); // clipped, behind the steps (8489)
  // three dark treads with a rail at each end in the notches of the long bed (8489)
  for (const [a, b, c, d] of STEPS.map(s => G(s) as [P2, P2, P2, P2])) {
    const mix = (p: P2, q: P2, t: number): P2 => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t], ang = Math.atan2(c[1] - b[1], c[0] - b[0]);
    for (let i = 0; i < 3; i++) prism(plain, ccw([mix(a, d, i / 3), mix(b, c, i / 3), c, d]), base, 0.62 + i * 1.08, K(0x4a3f39), 4);
    for (const [p, q] of [[a, d], [b, c]]) { const m = mix(p, q, 0.5), L = dist(p, q); for (const t of [0.08, 0.92]) { const r = mix(p, q, t); steel.box(r[0], r[1], base, 0.14, 4.1 + (t > 0.5 ? 1.9 : 0), 0.14, 0, K(0x1a1a1a)); } const g = new THREE.BoxGeometry(L, 0.13, 0.13); g.rotateZ(Math.atan2(1.9, L * 0.84)); g.rotateY(ang); g.translate(m[0], 4.4, -m[1]); steel.add(g, K(0x1a1a1a)); }
  }
  // Clark's edge north of the long bed is in no photograph or map: a clipped hedge along the lawn's side, an assumption
  hedge(G([[-352, 90], [-372, 128], [-409, 196]]), 2.6, base, 3.6);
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
    prism(plain, tri(7.1), 3.4, 23.5, K(0x141517)); prism(plain, tri(6.9), 23.5, 33, K(0xa9c0b8));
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

  // ---- Banks's round of paving, 2018-21 (42488187655) -------------------------------------------------------------------------------
  if (year >= 2018 && year < 2022) { const c = fromG(BANKS.at), ring = (r: number): P2[] => Array.from({ length: 40 }, (_, i) => [c[0] + Math.cos(i * Math.PI / 20) * r, c[1] + Math.sin(i * Math.PI / 20) * r]); stone.poly(ring(7.5), flat + 0.055, K(0x6a5a52), flatUV(12)); stone.poly(ring(6.3), flat + 0.065, K(0xb7b2a6), flatUV(12)); }

  // ---- the garden and the stage behind it (2018; under the hotel's roof in the 2022 aerial, held) ------------------------------------------
  {
    const p = ccw(G(GARDEN)); prism(plain, grow(p, 0.2), base, -0.1, PALE); prism(plain, p, -0.1, 1.35, K(0x9c9284)); plain.poly(grow(p, -0.9), 1.42, SOIL, flatUV(4));
    // round boxwoods and tall grasses by turns along the south wall, more grasses behind (42488187655)
    const ball = (e: number, n: number, r: number) => { const q = o.at(e, n), g = new THREE.IcosahedronGeometry(r * 0.78, 2), a = g.attributes.position; for (let i = 0; i < a.count; i++) { const s = 0.94 + 0.1 * hash(Math.round(a.getX(i) * 40) + Math.round(a.getY(i) * 40) * 1.7 + Math.round(a.getZ(i) * 40) * 2.3); a.setXYZ(i, a.getX(i) * s, a.getY(i) * s * 0.92, a.getZ(i) * s); } g.computeVertexNormals(); g.translate(q[0], 1.4 + r * 0.75, -q[1]); leaf.add(g, K(0x9a9a80)); for (let i = 0; i < 7; i++) { const a = i * 0.9 + e, d = r * (i ? 0.42 : 0); o.clumps.push({ u: q[0] + Math.cos(a) * d, v: q[1] + Math.sin(a) * d, y: 1.35, kind: PLANT.box, w: r * 2.05, h: r * (1.95 - 0.12 * (i % 3)), rot: a * 1.7 }); } };
    for (const [e, n, r] of [[-282.6, 10, 1.6], [-273.6, 10.1, 1.45], [-262.6, 13.4, 1.35], [-278, 19, 1.3]]) ball(e, n, r);
    for (const [e, n] of [[-279.6, 8.6], [-277.4, 9.2], [-276.6, 11.4], [-270.4, 9.4], [-268.4, 9.8], [-266.4, 10.6], [-267.6, 12.6]]) { const q = o.at(e, n), h = hash(e * 3.1 + n); o.clumps.push({ u: q[0], v: q[1], y: 1.4, kind: PLANT.bright, w: 3 + h, h: 2.9 + h * 0.6, rot: h * 6 }); o.clumps.push({ u: q[0] + 0.7, v: q[1] + 0.5, y: 1.4, kind: PLANT.bright, w: 2.6 + h, h: 2.4 + h * 0.6, rot: h * 9 }); }
    plant(grow(p, -1.6), 1.4, 2.1, (h, g) => (g[1] < 14 ? -1 : h < 0.55 ? PLANT.fountain : PLANT.mixed));
  }
  if (year >= 2018 && year < 2022) {
    // the stage, seen from behind: a low open rig, dark, with a pale edge along its back and two red banners over that (42488187655). It is
    // not in the 2022 aerial's open part of the plaza; to 2021 an assumption
    const iron = K(0x2a2724), P = (x: number, d: number): P2 => o.at(-329.7 + x, 100 + d), L = 18.7; prism(plain, ccw(G(STAGE)), base, 1.1, K(0x34302c));
    for (const x of [0.3, L - 0.3]) for (const d of [0.3, 8.8]) { const q = P(x, d); steel.box(q[0], q[1], base, 0.45, 7.3, 0.45, gA, iron); }
    { const m = P(L / 2, 4.6); steel.box(m[0], m[1], 6.55, L + 0.6, 0.3, 9.6, gA, K(0x38342f)); const e = P(L / 2, -0.25); plain.box(e[0], e[1], 6.75, L + 0.7, 0.4, 0.16, gA, K(0xd9d6cd)); }
    const up = o.at(0, 0), nr = o.at(0, -1), n: P2 = [nr[0] - up[0], nr[1] - up[1]];
    for (const x of [L * 0.25, L * 0.75]) { const q = P(x, -0.42), r = P(x, -0.2); o.plate(q, n, 8.8, 9, 2.75, budBanner()); steel.box(r[0], r[1], 8.7, 9.1, 0.12, 0.12, gA, iron); }
    for (const x of [0, L / 2, L]) { const q = P(x, -0.2); steel.box(q[0], q[1], 7, 0.22, 4.4, 0.22, gA, x === 0 ? K(0xe6e4de) : iron); } // only the post at Clark's end is pale
    // Bud Light's stand by the splash pad: a silver frame under a curved top, the sign over it, blue below the counter
    { const q = o.at(-289, 78.4), S = 3.5, silver = K(0xb4b9bd), W = (x: number, d: number): P2 => { const w = o.at(-289 + x, 78.4 + d); return w; }; for (const x of [-S, S]) for (const d of [-S, S]) { const w = W(x, d); steel.box(w[0], w[1], base, 0.18, 6.6, 0.18, gA, silver); }
      const back = W(0, S - 0.1); plain.box(back[0], back[1], 2.6, 7, 3.4, 0.1, gA, K(0x8e959a)); for (const y of [3.6, 4.8, 6]) for (const d of [-S, S]) { const w = W(0, d); steel.box(w[0], w[1], y, 7.1, 0.14, 0.14, gA, silver); } steel.box(q[0], q[1], 6.15, 7.4, 0.25, 7.4, gA, silver);
      for (const [x, d, w, dp] of [[0, -S + 0.5, 7, 1], [-S + 0.5, 0, 1, 7], [S - 0.5, 0, 1, 7]]) { const c = W(x, d); plain.box(c[0], c[1], base, w, 3, dp, gA, K(0x1f4fa6)); plain.box(c[0], c[1], base + 3, w + 0.2, 0.12, dp + 0.2, gA, K(0xc9cdd0)); }
      const f = W(0, -S - 0.12); o.plate(f, n, 4.7, 2.6, 1.8, budLight()); }
  }

  // ---- the low planter north of the lawn: grey concrete, plumed grasses over low flowers, a pale bench before it (43344192702, 2018; from
  // 2022 the players' statues stand in line with it, context.ts) --------------------------------------------------------------------
  if (year >= 2018 && year < 2022) {
    const p = ccw(G(NORTH_LOW)); prism(plain, p, base, 2.3, K(0x7d7d7a)); plain.poly(grow(p, -0.4), 2.42, K(0x4f6137), flatUV(4)); plant(grow(p, -0.7), 2.4, 1.7, h => (h < 0.6 ? PLANT.fountain : PLANT.mixed));
    // pink plastic flamingos among the grasses (42488187655; the number and places are ours)
    for (let i = 0; i < 9; i++) { const q = o.at(-318 + i * 7.3 + hash(i * 3.3) * 2.5, 215.5 + hash(i * 5.1)), pink = K(0xe8718f), yaw = hash(i * 9.7) * 6.28, put = (g: THREE.BufferGeometry, k: THREE.Color) => { g.rotateY(yaw); g.translate(q[0], 4.1, -q[1]); plain.add(g, k); };
      const body = new THREE.IcosahedronGeometry(0.42, 1); body.scale(1.35, 0.8, 0.7); put(body, pink); const neck = new THREE.TorusGeometry(0.34, 0.075, 5, 10, Math.PI * 1.15); neck.rotateZ(-0.35); neck.translate(0.72, 0.62, 0); put(neck, pink); for (const x of [-0.12, 0.16]) { const l = new THREE.CylinderGeometry(0.025, 0.025, 1.6, 4); l.translate(x, -1, 0); put(l, K(0x3a3a3a)); } }
    const a = o.at(-322, 212), b = o.at(-277, 212.6); plain.box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0.75, dist(a, b), 0.3, 1.5, Math.atan2(b[1] - a[1], b[0] - a[0]), K(0xbdb8ac));
  }

  // ---- masts --------------------------------------------------------------------------------------------------------------
  // Square and dark, about 34 ft, in a row 34 ft out from the wall (2022, 2018). Round floodlights at the head; about 15 ft up a pale arm on
  // two wires, the longer end toward the park with a lamp hung from it (2018_west-toyota-booth-stair_42488180875.jpg; still there in August
  // 2022; gone by September 2024, 2024_west-from-clark_54299887611.jpg: 2023 is an assumption). Until 27 Dec 2026 five stood 60 ft apart.
  const heads: THREE.Vector3[] = [], dark = K(0x2a2623), pale = K(0x8d887c);
  const flood = (q: P2, y: number, x: number, z: number) => { const g = new THREE.CylinderGeometry(0.62, 0.42, 0.9, 12); g.rotateX(1.15); g.rotateY(Math.atan2(x, z)); g.translate(q[0] + x, y, -q[1] + z); steel.add(g, dark); };
  for (const g of MASTS) {
    const q = fromG(g); steel.box(q[0], q[1], base, 1.05, 34.4, 1.05, gA, dark); for (const s of [-1, 1]) flood(q, 33.1, s * 0.95, s * 0.35); heads.push(new THREE.Vector3(q[0], 33.6, -q[1]));
    if (year <= 2023) {
      const at = (e: number) => fromG([g[0] + e, g[1]]), c = at(1.2), h = at(5.4); plain.box(c[0], c[1], 14.6, 10.4, 0.22, 0.3, gA, pale); plain.box(h[0], h[1], 13.5, 0.06, 1.1, 0.06, gA, pale);
      const shade = new THREE.CylinderGeometry(0.16, 0.8, 0.6, 14); shade.translate(h[0], 13.2, -h[1]); steel.add(shade, dark);
      for (const x of [-3.9, 6.2]) { const L = Math.hypot(x, 3), w = new THREE.BoxGeometry(L, 0.05, 0.05); w.rotateZ(-Math.atan2(3, Math.abs(x)) * Math.sign(x)); w.translate(x / 2, 0, 0); w.rotateY(gA); w.translate(q[0], 16.2, -q[1]); plain.add(w, pale); }
    }
  }
  // one more in the long bed by Clark, shorter, with four floodlights round its head and a thin spike over them: its place and height are
  // where the sight lines of the summer 2018 photograph (43344242442) and the August 2022 aerial meet, good to about 2 ft
  if (year >= 2018) { const q = fromG([-312.5, 26.5]); steel.box(q[0], q[1], base, 0.9, 30.2, 0.9, gA, dark); steel.box(q[0], q[1], 29.5, 0.1, 2.6, 0.1, gA, dark); for (const [x, z] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) flood(q, 28.9, x * 0.95, z * 0.95); heads.push(new THREE.Vector3(q[0], 29.4, -q[1])); }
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
