import * as THREE from 'three';
import { registerCache } from './cache';
import { dist, type P2 } from './geom';
import type { Walls } from './houses';
import { PANE, SKIN } from './modern';
import type { GB } from './props';

// The office building on Gallagher Way, 2017 on. Its outline and its steps are OpenStreetMap's (ways 445947684 and 1265765904 to
// 1265765910, in the model's grid feet); what stands on them is read from four photographs:
//  - from the plaza, June 2017 (research/img/p2/facade-new/2017_plaza-office-videoboard_185029.jpg) and summer 2018
//    (2018_plaza-office-banks-statue_42488187655.jpg): a curved front of bronze panels in seven bays with a bay of glass at its west
//    end; shops under a terrace with red and tan umbrellas; a tall window over two floors, a lower one above it; a set-back floor of
//    glass behind a railed roof with a few trees; a ribbed bronze box on top; a clock on a glass tower behind; brick and terracotta
//    at the Clark end;
//  - from Clark and Waveland, 2022 (research/img/p2/gallagher/51816013785.jpg): two storeys of brick with tall narrow windows under
//    three of terracotta boards with wide windows, a louvre beside each; the glass tower, pale at its sloping top;
//  - from over the hotel, 2022 (research/img/1988-2025/Wrigley_Field_NE_(Gallagher_Way_1).jpg): the park end, bronze too, the video
//    board at that end of the front, the terrace's plain deck.
// Heights are scaled from the 2018 photograph at the front's own length (8.1 px to the foot), good to about 2 ft. The box on the roof
// is drawn 156 ft long, as the two plaza photographs have it, where the map gives 110. Not photographed, and made up: the Waveland
// ground floor, the roof of the box, what is on the terrace beyond the umbrellas. The words are those the photographs show.

const S_LINE: P2[] = [[-410, 257], [-380, 268], [-365, 273], [-332, 278], [-304, 282], [-254, 281]];
const T_LINE: P2[] = [[-399, 228], [-375, 237], [-353, 243], [-345, 245], [-329, 248], [-308, 249], [-282, 250], [-254, 247]];
const DECK = 18.2, ROOF = 70.4, TOP = 72.6;

/** A point s feet along a line, and the direction there. */
function along(line: P2[], s: number): { p: P2; t: P2 } {
  let i = 0; while (i < line.length - 2 && s > dist(line[i], line[i + 1])) { s -= dist(line[i], line[i + 1]); i++; }
  const a = line[i], b = line[i + 1], l = dist(a, b), t: P2 = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; return { p: [a[0] + t[0] * s, a[1] + t[1] * s], t };
}
const len = (line: P2[]) => line.slice(1).reduce((s, p, i) => s + dist(line[i], p), 0);

const mats = registerCache(new Map<string, THREE.Material>());
/** A pane one sees through, for the rails on the terraces. */
export function railGlass(): THREE.Material {
  let m = mats.get('rail'); if (!m) { m = new THREE.MeshStandardMaterial({ vertexColors: true, color: 0xb8cccc, roughness: 0.05, transparent: true, opacity: 0.22, depthWrite: false, side: THREE.DoubleSide }); mats.set('rail', m); } return m;
}
const bulbMat = () => { let m = mats.get('bulb'); if (!m) { m = new THREE.MeshStandardMaterial({ vertexColors: true, color: 0xfff0d8, emissive: 0xffc27a, emissiveIntensity: 2.4, roughness: 0.4 }); mats.set('bulb', m); } return m; };

export interface OfficeOpts {
  year: number; B: (feat: string, key: string, m?: THREE.Material, cast?: boolean) => GB; at: (e: number, n: number) => P2;
  /** A sign standing clear of a wall: middle, outward direction, foot, width, height, face. */
  plate: (c: P2, nrm: P2, y0: number, w: number, h: number, key: 'way' | 'gallagher' | 'roundel' | 'starbucks' | 'store') => void;
}
/** Where the plaza's video board hangs: the middle of it and the way it faces. */
export const boardAt = (): { c: P2; nrm: P2 } => { const { p, t } = along(S_LINE, 122), nrm: P2 = [t[1], -t[0]]; return { c: [p[0] + nrm[0] * 1.9, p[1] + nrm[1] * 1.9], nrm }; };

export function gallagherOffice(o: OfficeOpts) {
  const F = 'gallagher', W = o.B(F, 'modern') as Walls, pl = o.B(F, 'plain'), k = new THREE.Color(1, 1, 1), bld = 0.37, K = (h: number) => new THREE.Color(h), g = (q: P2) => o.at(q[0], q[1]);
  type Lv = [number, number, number, number];
  /** A stretch of wall cut in n equal bays, each with the same storeys: [from, to, opening, wall]. */
  const wall = (line: P2[], n: number, lv: (i: number) => Lv[], seed: number) => { const L = len(line), pts = Array.from({ length: n + 1 }, (_, i) => g(along(line, L * i / n).p)); for (let i = 0; i < n; i++) for (const [y0, y1, op, sk] of lv(i)) W.panel(pts[i], pts[i + 1], y0, y1, op, sk, k, bld, (seed + i * 0.0713) % 1, L * i / n); return pts; };
  const pier = (line: P2[], s: number, w: number, out: number, y0: number, y1: number, sk: number) => { const { p, t } = along(line, s); W.block(g([p[0] - t[0] * w / 2, p[1] - t[1] * w / 2]), g([p[0] + t[0] * w / 2, p[1] + t[1] * w / 2]), out, y0, y1, sk, k, bld); };
  const BRONZE: Lv[] = [[26.5, 32.5, PANE.none, SKIN.bronze], [32.5, 54, PANE.strip, SKIN.bronze], [54, 59, PANE.none, SKIN.bronze], [59, 67, PANE.strip, SKIN.bronze], [67, TOP, PANE.none, SKIN.bronze]];
  const TERRA: Lv[] = [33, 45.2, 57.4].map((y): Lv => [y, y + 12.2, PANE.ribbon, SKIN.terra]).concat([[69.6, TOP, PANE.none, SKIN.terra]]);
  const BASE = (i: number): Lv[] => [[-0.7, 16.5, i % 3 === 1 ? PANE.none : PANE.shop, SKIN.brick], [16.5, 33, PANE.loft, SKIN.brick]];

  // ---- the front on the plaza: glass for the first 20 ft, then seven bays of bronze
  const L = len(S_LINE), G0 = 20, bay = (L - G0) / 7, cut = (a: number, b: number): P2[] => { const out: P2[] = [along(S_LINE, a).p]; let s = 0; for (let i = 0; i < S_LINE.length - 1; i++) { s += dist(S_LINE[i], S_LINE[i + 1]); if (s > a + 0.5 && s < b - 0.5) out.push(S_LINE[i + 1]); } out.push(along(S_LINE, b).p); return out; };
  wall(cut(0, G0), 1, () => [[DECK, TOP, PANE.curtain, SKIN.bronze]], 0.11);
  const face = wall(cut(G0, L), 7, () => BRONZE, 0.23);
  for (let i = 0; i <= 7; i++) pier(S_LINE, Math.min(L - 0.8, Math.max(G0 + 0.8, G0 + i * bay)), 1.6, 0.75, 26.5, TOP, SKIN.bronze);
  if (o.year >= 2018) { const { p, t } = along(S_LINE, 66); o.plate(g([p[0] + t[1] * 1.6, p[1] - t[0] * 1.6]), dir(g, [t[1], -t[0]]), 27.1, 34, 5, 'way'); }
  // the floor behind the terrace stands back under the front; its ceiling
  const back = Array.from({ length: 8 }, (_, i): P2 => { const { p, t } = along(S_LINE, G0 + i * bay); return [p[0] - t[1] * 7, p[1] + t[0] * 7]; });
  wall(back, 7, () => [[DECK, 26.5, PANE.strip, SKIN.black]], 0.31);
  for (let i = 0; i < 7; i++) { const a = face[i], b = face[i + 1], c = g(back[i]), d = g(back[i + 1]); pl.quad([a[0], 26.5, -a[1]], [c[0], 26.5, -c[1]], [b[0], 26.5, -b[1]], [d[0], 26.5, -d[1]], [0, 0, 1, 0.5], K(0x2b2724)); }

  // ---- the park end and Waveland; Clark; the short sides between
  wall([[-254, 281], [-253, 389]], 5, i => [[-0.7, DECK, PANE.none, SKIN.black], [DECK, 26.5, i ? PANE.strip : PANE.none, SKIN.bronze], ...BRONZE], 0.41);
  for (let i = 0; i <= 5; i++) pier([[-254, 281], [-253, 389]], Math.min(107.2, Math.max(0.8, i * 21.6)), 1.6, 0.75, 26.5, TOP, SKIN.bronze);
  wall([[-253, 389], [-475, 389]], 10, i => [...BASE(i + 1), ...TERRA], 0.53);
  wall([[-475, 389], [-475, 376]], 1, () => [[-0.7, 16.5, PANE.none, SKIN.brick], [16.5, 33, PANE.slot, SKIN.brick], ...[33, 45.2, 57.4].map((y): Lv => [y, y + 12.2, PANE.slot, SKIN.terra]), [69.6, TOP, PANE.none, SKIN.terra]], 0.59);
  wall([[-496, 363], [-504, 357]], 1, () => [[-0.7, 33, PANE.none, SKIN.brick], [33, TOP, PANE.none, SKIN.terra]], 0.61);
  wall([[-504, 357], [-452, 268]], 5, i => [...BASE(i), ...TERRA], 0.67);
  wall([[-452, 268], [-431, 277.5]], 1, () => TERRA, 0.71); wall([[-431, 277.5], [-421, 282]], 1, () => [[33, TOP, PANE.none, SKIN.terra]], 0.73);
  wall([[-421, 282], [-410, 257]], 1, () => [[33, TOP, PANE.curtain, SKIN.bronze]], 0.79);
  const five: P2[] = [...S_LINE, [-253, 389], [-475, 389], [-475, 376], [-496, 363], [-504, 357], [-452, 268], [-421, 282]];
  o.B(F, 'roof', undefined, false).poly(five.map(g), ROOF, K(0xb9bbb8), q => [q[0] / 48, q[1] / 48]);
  W.run(five.map(g), [[0, TOP - 0.7], [0.35, TOP - 0.7], [0.35, TOP + 0.15], [-1, TOP + 0.15], [-1, ROOF]], SKIN.bronze, k, bld, true);

  // ---- the two-storey brick corner on Clark
  const two: P2[] = [[-410, 257], [-421, 282], [-452, 268], [-423, 218], [-399, 228]];
  wall([[-452, 268], [-423, 218]], 3, i => BASE(i ? 0 : 1), 0.83); wall([[-423, 218], [-399, 228]], 1, () => BASE(0), 0.87); wall([[-399, 228], [-410, 257]], 2, i => [[DECK, 33, i ? PANE.none : PANE.slot, SKIN.brick]], 0.89);
  o.B(F, 'roof', undefined, false).poly(two.map(g), 31, K(0xb9bbb8), q => [q[0] / 48, q[1] / 48]);
  W.run(two.map(g), [[0, 32.4], [0.3, 32.4], [0.3, 33.4], [-1, 33.4], [-1, 31]], SKIN.trim, k, bld, true);
  { const { p, t } = along([[-423, 218], [-399, 228]], 13); o.plate(g([p[0] + t[1] * 0.5, p[1] - t[0] * 0.5]), dir(g, [t[1], -t[0]]), 15.4, 17, 2.4, 'starbucks'); }

  // ---- the shops under the terrace, the terrace
  const TL = len(T_LINE), side: P2[] = [[-254, 247], [-254, 281]];
  for (const [ln, n, sd] of [[T_LINE, 8, 0.13], [side, 2, 0.19]] as [P2[], number, number][]) {
    wall(ln, n, () => [[-0.7, 15.4, PANE.shop, SKIN.black], [15.4, DECK + 0.3, PANE.none, SKIN.bronze]], sd);
    const l = len(ln); for (let i = 0; i <= n; i++) pier(ln, Math.min(l - 0.5, Math.max(0.5, l * i / n)), 1, 0.45, -0.7, 15.4, SKIN.bronze);
    W.run(ln.map(g), [[0, 15.3], [0.8, 15.4], [0.8, DECK + 0.4], [0, DECK + 0.4]], SKIN.bronze, k, bld);
    const rl = o.B(F, 'railing'), rk = K(0x201d1b); for (let i = 0, x = 0; i < ln.length - 1; i++) { const a = g(ln[i]), b = g(ln[i + 1]), d = dist(a, b); rl.wall(a, b, DECK + 0.3, DECK + 3.8, x / 3, (x + d) / 3, 0, 1, rk); rl.wall(b, a, DECK + 0.3, DECK + 3.8, (x + d) / 3, x / 3, 0, 1, rk); x += d; }
  }
  pl.poly(([...T_LINE, ...[...S_LINE].reverse()] as P2[]).map(g), DECK + 0.05, K(0x9c9a94), q => [q[0] / 14, q[1] / 14]);
  { const { p, t } = along(T_LINE, 106); o.plate(g([p[0] + t[1] * 1.1, p[1] - t[0] * 1.1]), dir(g, [t[1], -t[0]]), 15.8, 19, 2.1, 'store'); }
  // umbrellas, tan and red by turns, over the west half of the terrace, each over a table with four chairs
  for (let i = 0; i < 9; i++) {
    const { p, t } = along(T_LINE, 7 + i * 8.6), d = i % 2 ? 13 : 5.5, c = g([p[0] - t[1] * d, p[1] + t[0] * d]), red = i % 2 === 1, u = new THREE.ConeGeometry(4.7, 1.7, 8, 1, true); u.translate(c[0], DECK + 8.3, -c[1]);
    const v = new THREE.CylinderGeometry(4.7, 4.75, 0.45, 8, 1, true); v.translate(c[0], DECK + 7.25, -c[1]); pl.add(u, K(red ? 0xa3252b : 0xb4aa98)); pl.add(v, K(red ? 0x8f1f25 : 0xa39a89));
    const po = new THREE.CylinderGeometry(0.09, 0.09, 8.4, 6); po.translate(c[0], DECK + 4.2, -c[1]); pl.add(po, K(0x2b2a28)); const tb = new THREE.CylinderGeometry(1.5, 1.5, 0.12, 14); tb.translate(c[0], DECK + 2.5, -c[1]); pl.add(tb, K(0x4a4038));
    for (let j = 0; j < 4; j++) { const a = j * Math.PI / 2 + i, q: P2 = [c[0] + Math.cos(a) * 2.4, c[1] + Math.sin(a) * 2.4], b: P2 = [c[0] + Math.cos(a) * 3.1, c[1] + Math.sin(a) * 3.1]; pl.box(q[0], q[1], DECK, 1.3, 1.5, 1.3, a, K(0x3a3735)); pl.box(b[0], b[1], DECK + 1.5, 0.15, 1.4, 1.3, a, K(0x3a3735)); }
  }
  // posts along the front with strings of bulbs between them and back to the fascia (2018)
  { const st = o.B(F, 'steel'), bl = o.B(F, 'bulb', bulbMat(), false), pk = K(0x2a2623), post = (i: number) => { const { p, t } = along(T_LINE, 4 + (TL - 8) * i / 7); return { p: g([p[0] + t[1] * 8.5, p[1] - t[0] * 8.5]), w: g([p[0] + t[1] * 0.9, p[1] - t[0] * 0.9]) }; };
    const string = (a: P2, ya: number, b: P2, yb: number) => { const d = dist(a, b), n = Math.max(3, Math.round(d / 2.2)); let pv: number[] | null = null; for (let i = 0; i <= n; i++) { const f = i / n, q: P2 = [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f], y = ya + (yb - ya) * f - 1.3 * 4 * f * (1 - f), at = [q[0], y, -q[1]];
      if (pv) pl.quad(pv, at, [pv[0], pv[1] + 0.05, pv[2]], [at[0], at[1] + 0.05, at[2]], [0, 0, 0.1, 0.01], K(0x161616)); if (i && i < n) bl.box(q[0], q[1], y - 0.26, 0.17, 0.24, 0.17, 0, k); pv = at; } };
    for (let i = 0; i < 8; i++) { const a = post(i); st.box(a.p[0], a.p[1], -0.62, 0.5, 19.6, 0.5, 0, pk); string(a.p, 18.4, a.w, 17.4); if (i < 7) string(a.p, 18.4, post(i + 1).p, 18.4); } }

  // ---- the set-back floor of glass, the rail and the box on the roof
  const six: P2[] = [[-459, 302], [-264, 303], [-264, 376], [-466, 376], [-466, 350]], Y6 = 84;
  six.forEach((a, i) => { const b = six[(i + 1) % six.length]; W.panel(g(a), g(b), ROOF, Y6, PANE.curtain, SKIN.fascia, k, bld, 0.21 + i * 0.13, i * 40); });
  W.run(six.map(g), [[0, Y6 - 0.8], [0.3, Y6 - 0.8], [0.3, Y6 + 0.1], [-1, Y6 + 0.1], [-1, Y6 - 1.2]], SKIN.fascia, k, bld, true); o.B(F, 'roof', undefined, false).poly(six.map(g), Y6 - 1.2, K(0xc9cac6), q => [q[0] / 48, q[1] / 48]);
  { const rg = o.B(F, 'glassrail', railGlass(), false), ln = S_LINE.map((p, i): P2 => [p[0] + (i ? 0 : 1), p[1] + 1.6]); for (let i = 0; i < ln.length - 1; i++) { const a = g(ln[i]), b = g(ln[i + 1]); rg.wall(a, b, TOP - 0.2, TOP + 3.2, 0, 1, 0, 1, k); pl.wall(a, b, TOP + 3.2, TOP + 3.35, 0, 1, 0, 0.01, K(0x55585a)); pl.wall(b, a, TOP + 3.2, TOP + 3.35, 0, 1, 0, 0.01, K(0x55585a)); } }
  for (let i = 0; i < 9; i++) { const e = -402 + i * 16.4, c = g([e, 291]); pl.box(c[0], c[1], ROOF, 5.6, 2.4, 2.6, -0.0843, K(i % 3 ? 0x8d7a5e : 0x6d6f6e)); } // benches and planters
  const box: P2[] = [[-440, 315], [-284, 315], [-284, 364], [-440, 364]], Y7 = 100;
  box.forEach((a, i) => W.panel(g(a), g(box[(i + 1) % 4]), Y6 - 1.2, Y7, PANE.none, SKIN.rib, k, bld, 0.5, 0));
  W.run(box.map(g), [[0, Y7 - 0.5], [0.2, Y7 - 0.5], [0.2, Y7 + 0.1], [-1, Y7 + 0.1], [-1, Y7 - 3]], SKIN.black, k, bld, true); o.B(F, 'roof', undefined, false).poly(box.map(g), Y7 - 3, K(0xa9aba8), q => [q[0] / 48, q[1] / 48]);
  for (const [e, n, w, d, h] of [[-418, 340, 26, 14, 6], [-372, 342, 32, 18, 8], [-322, 338, 22, 16, 6]]) { const c = g([e, n]); pl.box(c[0], c[1], Y7 - 3, w, h - 1, d, -0.0843, K(0x9ea3a5)); pl.box(c[0], c[1], Y7 + h - 4, w * 0.7, 0.8, d * 0.7, -0.0843, K(0x54585a)); }
  if (o.year >= 2018) o.plate(g([-413.5, 314.4]), dir(g, [0, -1]), 87, 43, 8.8, 'gallagher');
  o.plate(g([-306, 314.4]), dir(g, [0, -1]), 88, 7.4, 7.4, 'roundel');

  // ---- the clock tower: glass, its top sloping down toward the park, the last floors pale with the sky behind them
  const tw: P2[] = [[-504, 376], [-496, 363], [-488, 350], [-466, 350], [-466, 376]], hi = (e: number) => 109.5 - (e + 504) * 0.26, Y8 = 84;
  tw.forEach((a, i) => { const b = tw[(i + 1) % tw.length]; W.panel(g(a), g(b), -0.7, 16, PANE.shop, SKIN.black, k, bld, 0.4, i * 27); W.panel(g(a), g(b), 16, Y8, PANE.curtain, SKIN.fascia, k, bld, 0.33 + i * 0.1, i * 30); W.slope(g(a), g(b), Y8, hi(a[0]), hi(b[0]), PANE.crown, SKIN.fascia, k, bld, 0.6 + i * 0.07); });
  { const q = tw.map(g), top = tw.map(p => hi(p[0]) - 0.3), rk = K(0x8fa3a3); for (let i = 1; i < 4; i++) pl.tri([q[0][0], top[0], q[0][1]], [q[i][0], top[i], q[i][1]], [q[i + 1][0], top[i + 1], q[i + 1][1]], rk); }
}
/** The outward direction of a wall, turned from the grid to the field. */
function dir(g: (q: P2) => P2, d: P2): P2 { const a = g([0, 0]), b = g(d); return [b[0] - a[0], b[1] - a[1]]; }
/** Where the clock's faces stand: middle, outward direction. */
export const CLOCKS: { c: P2; n: P2; y: number }[] = [{ c: [-476, 349.6], n: [0, -1], y: 98 }, { c: [-492.4, 356.2], n: [-0.8516, -0.5241], y: 98.5 }];
