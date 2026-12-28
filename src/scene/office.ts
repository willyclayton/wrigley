import * as THREE from 'three';
import { registerCache } from './cache';
import { dist, type P2 } from './geom';
import type { Walls } from './houses';
import { PANE, SKIN } from './modern';
import { mat, sharedMat } from './park';
import type { GB, Place } from './props';
import * as T from './textures';

// The office building on Gallagher Way, 2017 on. Its outline and its steps are OpenStreetMap's (ways 445947684 and 1265765904 to
// 1265765910, in the model's grid feet); what stands on them is read from four photographs:
//  - from the plaza, summer 2018 (research/img/p2/facade-new/2018_plaza-office-banks-statue_42488187655.jpg). Its camera was solved from
//    the mapped corners and the plaza's masts, and every height and bay here is read through it, good to about 2 ft: a curved front of
//    bronze panels in seven 20 ft bays with 21 ft of glass at its west end and a solid pier at its east; storeys 13.3 ft apart; shops
//    under a terrace with red and grey umbrellas; a tall window over two floors, a lower one above it; a set-back floor of glass behind
//    a railed roof with a few trees; a ribbed bronze box on top; a clock on a glass tower, three-cornered in plan and level on top;
//  - from the plaza, June 2017 (2017_plaza-office-videoboard_185029.jpg): the same without the "Gallagher" signs;
//  - from Clark and Waveland, 2022 (research/img/p2/gallagher/51816013785.jpg): two storeys of brick with tall narrow windows under
//    three of terracotta boards with wide windows, a louvre beside each;
//  - from the air, 17 June 2022 (research/img/1988-2025/Wrigley_Field_NE_(Gallagher_Way_1).jpg): the park end, bronze too, the video
//    board at that end of the front, the terrace's plain deck, sedum on the set-back floor's roof.
// Until 28 Dec 2026 it stood 4 to 8 ft too low, scaled by eye. Not photographed, and made up: the Waveland ground floor, the roof of
// the box, what is on the terrace beyond the umbrellas, the shops' piers west of the sixtieth foot. The words are those the photographs
// show; the sign beside Jostens is half hidden behind a post and is left out.

const S_LINE: P2[] = [[-410, 257.2], [-379.6, 268.2], [-364.9, 272.7], [-332.3, 278.5], [-303.5, 282], [-249, 280.6]];
const T_LINE: P2[] = [[-398.7, 227.5], [-375.4, 236.9], [-353.3, 243], [-344.9, 244.6], [-329, 247.8], [-307.6, 249.5], [-281.9, 249.9], [-253.7, 247.3]];
/** The terrace; the soffit over it; the roof deck behind the parapet; the bronze parapet; the terracotta one; the brick corner's. */
const DECK = 20, SOFFIT = 30.4, ROOF = 74, TOP = 76.2, TERRA_TOP = 78, CORNER = 35.8;

/** A point s feet along a line, and the direction there. */
function along(line: P2[], s: number): { p: P2; t: P2 } {
  let i = 0; while (i < line.length - 2 && s > dist(line[i], line[i + 1])) { s -= dist(line[i], line[i + 1]); i++; }
  const a = line[i], b = line[i + 1], l = dist(a, b), t: P2 = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; return { p: [a[0] + t[0] * s, a[1] + t[1] * s], t };
}
const len = (line: P2[]) => line.slice(1).reduce((s, p, i) => s + dist(line[i], p), 0);

const mats = registerCache(new Map<string, THREE.Material>());
/** A pane one sees through, for the rails on the terraces; `clear` for the one round the office's roof, all but unseen in 2018. */
export function railGlass(clear = false): THREE.Material {
  let m = mats.get('rail' + clear); if (!m) { m = new THREE.MeshStandardMaterial({ vertexColors: true, color: 0xb8cccc, roughness: 0.05, transparent: true, opacity: clear ? 0.09 : 0.22, depthWrite: false, side: THREE.DoubleSide }); mats.set('rail' + clear, m); } return m;
}
const bulbMat = () => { let m = mats.get('bulb'); if (!m) { m = new THREE.MeshStandardMaterial({ vertexColors: true, color: 0xfff0d8, emissive: 0xffc27a, emissiveIntensity: 2.4, roughness: 0.4 }); mats.set('bulb', m); } return m; };

export interface OfficeOpts {
  year: number; B: (feat: string, key: string, m?: THREE.Material, cast?: boolean) => GB; at: (e: number, n: number) => P2;
  /** A sign standing clear of a wall: middle, outward direction, foot, width, height, face. */
  plate: (c: P2, nrm: P2, y0: number, w: number, h: number, key: OfficeSign) => void;
  /** Sedum for a planted roof. */
  green: () => THREE.Material;
  /** Small trees in the roof's planters. */
  trees: (places: Place[]) => void;
}
export type OfficeSign = 'way' | 'gallagher' | 'roundel' | 'starbucks' | 'store' | 'budweiser' | 'jostens';
/** Where the plaza's video board hangs: the middle of it and the way it faces. */
export const boardAt = (): { c: P2; nrm: P2 } => { const { p, t } = along(S_LINE, 130), nrm: P2 = [t[1], -t[0]]; return { c: [p[0] + nrm[0] * 1.9, p[1] + nrm[1] * 1.9], nrm }; };

export function gallagherOffice(o: OfficeOpts) {
  const F = 'gallagher', W = o.B(F, 'modern') as Walls, pl = o.B(F, 'plain'), k = new THREE.Color(1, 1, 1), bld = 0.37, K = (h: number) => new THREE.Color(h), g = (q: P2) => o.at(q[0], q[1]);
  type Lv = [number, number, number, number];
  /** A stretch of wall cut in n equal bays, each with the same storeys: [from, to, opening, wall]. */
  const wall = (line: P2[], n: number, lv: (i: number) => Lv[], seed: number) => { const L = len(line), pts = Array.from({ length: n + 1 }, (_, i) => g(along(line, L * i / n).p)); for (let i = 0; i < n; i++) for (const [y0, y1, op, sk] of lv(i)) W.panel(pts[i], pts[i + 1], y0, y1, op, sk, y1 === 36.5 ? low : k, bld, (seed + i * 0.0713) % 1, L * i / n); return pts; };
  const low = new THREE.Color(0.52, 0.5, 0.49); // the band the name stands on reads (43,43,45) where those above read (82,80,78) (42488187655)
  const pier = (line: P2[], s: number, w: number, out: number, y0: number, y1: number, sk: number, tint = k) => { const { p, t } = along(line, s); W.block(g([p[0] - t[0] * w / 2, p[1] - t[1] * w / 2]), g([p[0] + t[0] * w / 2, p[1] + t[1] * w / 2]), out, y0, y1, sk, tint, bld); };
  const BRONZE: Lv[] = [[SOFFIT, 36.5, PANE.none, SKIN.bronze], [36.5, 58, PANE.strip, SKIN.bronze], [58, 63, PANE.none, SKIN.bronze], [63, 71.2, PANE.strip, SKIN.bronze], [71.2, TOP, PANE.none, SKIN.bronze]];
  const TERRA = (pane: number): Lv[] => [33.3, 46.6, 59.9].map((y): Lv => [y, y + 13.3, pane, SKIN.terra]).concat([[73.2, TERRA_TOP, PANE.none, SKIN.terra]]);
  const BASE = (i: number): Lv[] => [[-0.7, 18.4, i % 3 === 1 ? PANE.none : PANE.shop, SKIN.brick], [18.4, 32.3, PANE.loft, SKIN.brick]];
  /** Part of the front line, from a to b feet along it, its bends kept. */
  const cut = (a: number, b: number): P2[] => { const out: P2[] = [along(S_LINE, a).p]; let s = 0; for (let i = 0; i < S_LINE.length - 1; i++) { s += dist(S_LINE[i], S_LINE[i + 1]); if (s > a + 0.5 && s < b - 0.5) out.push(S_LINE[i + 1]); } out.push(along(S_LINE, b).p); return out; };
  /** A point s feet along a line and d in front of it (field feet), and the way it faces. */
  const off = (line: P2[], s: number, d: number) => { const { p, t } = along(line, s); return { p: g([p[0] + t[1] * d, p[1] - t[0] * d]), n: dir(g, [t[1], -t[0]]) }; };
  const sign = (line: P2[], s: number, d: number, y0: number, w: number, h: number, key: OfficeSign) => { const q = off(line, s, d); o.plate(q.p, q.n, y0, w, h, key); };

  // ---- the front on the plaza: glass for the first 21 ft, seven bays of bronze, a solid pier at the park end
  const L = len(S_LINE), G0 = 20.9, bay = 20, G7 = G0 + 7 * bay, dark = K(0x2b2724);
  wall(cut(0, G0), 1, () => [[DECK, TOP, PANE.curtain, SKIN.bronze]], 0.11);
  const face = wall(cut(G0, G7), 7, () => BRONZE, 0.23); wall(cut(G7, L), 1, () => [[DECK, TOP, PANE.none, SKIN.bronze]], 0.29);
  for (let i = 0; i <= 7; i++) pier(S_LINE, G0 + i * bay, 1.35, 0.75, SOFFIT, TOP, SKIN.bronze);
  if (o.year >= 2018) sign(S_LINE, 71.2, 1.6, 30.9, 37.2, 5.2, 'way');
  // the floor behind the terrace stands back under the front; its ceiling, and the ends of the hollow
  const back = Array.from({ length: 8 }, (_, i): P2 => { const { p, t } = along(S_LINE, G0 + i * bay); return [p[0] - t[1] * 7, p[1] + t[0] * 7]; });
  wall(back, 7, () => [[DECK, SOFFIT, PANE.strip, SKIN.black]], 0.31);
  for (let i = 0; i < 7; i++) { const a = face[i], b = face[i + 1], c = g(back[i]), d = g(back[i + 1]); pl.quad([a[0], SOFFIT, -a[1]], [c[0], SOFFIT, -c[1]], [b[0], SOFFIT, -b[1]], [d[0], SOFFIT, -d[1]], [0, 0, 1, 0.5], dark); }
  W.panel(face[0], g(back[0]), DECK, SOFFIT, PANE.none, SKIN.bronze, k, bld); W.panel(g(back[7]), face[7], DECK, SOFFIT, PANE.none, SKIN.bronze, k, bld);

  // ---- the park end and Waveland; Clark; the short sides between
  const EAST: P2[] = [[-249, 280.6], [-249, 389]];
  wall(EAST, 5, i => [[-0.7, DECK, PANE.none, SKIN.black], [DECK, SOFFIT, i ? PANE.strip : PANE.none, SKIN.bronze], ...BRONZE], 0.41);
  for (let i = 0; i <= 5; i++) pier(EAST, Math.min(107.6, Math.max(0.8, i * 21.68)), 1.6, 0.75, SOFFIT, TOP, SKIN.bronze);
  wall([[-249, 389], [-475, 389]], 10, i => [...BASE(i + 1), [32.3, 33.3, PANE.none, SKIN.brick], ...TERRA(PANE.ribbon)], 0.53);
  wall([[-475, 389], [-474.6, 376.1]], 1, () => [[-0.7, 18.4, PANE.none, SKIN.brick], [18.4, 33.3, PANE.slot, SKIN.brick], ...TERRA(PANE.slot)], 0.59);
  wall([[-495.7, 362.7], [-504.1, 357.1]], 1, () => [[-0.7, 33.3, PANE.none, SKIN.brick], [33.3, TERRA_TOP, PANE.none, SKIN.terra]], 0.61);
  wall([[-504.1, 357.1], [-451.8, 267.6]], 5, i => [...BASE(i), [32.3, 33.3, PANE.none, SKIN.brick], ...TERRA(PANE.ribbon)], 0.67);
  { const A: P2 = [-451.8, 267.6], Z: P2 = [-420.7, 281.8], lz = dist(A, Z), at = (s: number): P2 => [A[0] + (Z[0] - A[0]) * s / lz, A[1] + (Z[1] - A[1]) * s / lz]; // toward the plaza: narrow windows, wide ones, plain boards
    for (const [s0, s1, pane, q] of [[0, 8.6, PANE.slot, 0.71], [8.6, 28.1, PANE.wide, 0.73], [28.1, lz, PANE.none, 0.75]] as [number, number, number, number][]) for (const [y0, y1, op, sk] of TERRA(pane)) W.panel(g(at(s0)), g(at(s1)), y0, y1, op, sk, k, bld, q, s0); }
  wall([[-420.7, 281.8], [-410, 257.2]], 1, () => [[33.3, TOP, PANE.curtain, SKIN.bronze]], 0.79);
  const five: P2[] = [...S_LINE, [-249, 389], [-475, 389], [-474.6, 376.1], [-495.7, 362.7], [-504.1, 357.1], [-451.8, 267.6], [-420.7, 281.8]];
  o.B(F, 'roof', undefined, false).poly(five.map(g), ROOF, K(0xc6c3bb), q => [q[0] / 48, q[1] / 48]);
  W.run([[-420.7, 281.8] as P2, ...S_LINE, [-249, 389] as P2].map(g), [[0, TOP - 0.7], [0.35, TOP - 0.7], [0.35, TOP + 0.15], [-1, TOP + 0.15], [-1, ROOF]], SKIN.bronze, k, bld);
  W.run(([[-249, 389], [-475, 389], [-474.6, 376.1], [-495.7, 362.7], [-504.1, 357.1], [-451.8, 267.6], [-420.7, 281.8]] as P2[]).map(g), [[0, TERRA_TOP - 0.5], [0.3, TERRA_TOP - 0.5], [0.3, TERRA_TOP + 0.15], [-1, TERRA_TOP + 0.15], [-1, ROOF]], SKIN.black, k, bld);

  // ---- the two-storey brick corner on Clark
  const two: P2[] = [[-410, 257.2], [-420.7, 281.8], [-451.8, 267.6], [-422.6, 217.8], [-398.7, 227.5]], CAFE: P2[] = [two[3], two[4]], cap: Lv = [32.3, CORNER - 0.8, PANE.none, SKIN.brick];
  wall([two[2], two[3]], 3, i => [...BASE(i ? 0 : 1), cap], 0.83); wall(CAFE, 1, () => [...BASE(0), cap], 0.87); wall([two[4], two[0]], 2, i => [[DECK, 32.3, i ? PANE.none : PANE.slot, SKIN.brick], cap], 0.89);
  o.B(F, 'roof', undefined, false).poly(two.map(g), 33.4, K(0xb9bbb8), q => [q[0] / 48, q[1] / 48]);
  W.run(two.map(g), [[0, CORNER - 0.9], [0.3, CORNER - 0.9], [0.3, CORNER], [-1, CORNER], [-1, 33.4]], SKIN.brick, k, bld, true);
  // STARBUCKS over red-brown slats above its doors
  { const a = along(CAFE, 10).p, b = along(CAFE, 24.4).p, sl = K(0x6a3c2f); W.block(g(a), g(b), 0.12, 14.7, 20.7, SKIN.black, K(0x8a6a60), bld); for (let i = 0; i < 12; i++) { const y = 14.8 + i * 0.5; W.block(g(a), g(b), 0.3, y, y + 0.28, SKIN.trim, sl, bld); } sign(CAFE, 17.5, 0.5, 16.2, 17, 2.4, 'starbucks'); }

  // ---- the shops under the terrace, the terrace
  const PIERS = [0.5, 7.5, 14.5, 21.5, 28.5, 35.5, 42.5, 49, 55.5, 62, 69, 75, 81, 86, 93, 98, 102.6, 109.7, 117, 124.5, 132, 140, 147.8], side: P2[] = [[-253.7, 247.3], [-253.7, 280.6]];
  W.panel(g([-253.7, 280.6]), g([-249, 280.6]), -0.7, DECK, PANE.none, SKIN.black, k, bld);
  const shop = new THREE.Color(0.5, 0.44, 0.38); // the shops' own frames are a darker brown than the front above
  for (const [ln, st, sd] of [[T_LINE, PIERS, 0.13], [side, [0.5, 11, 22, 32.8], 0.19]] as [P2[], number[], number][]) {
    for (let i = 0; i < st.length - 1; i++) { const a = g(along(ln, st[i]).p), b = g(along(ln, st[i + 1]).p); W.panel(a, b, -0.7, 15, PANE.shop, SKIN.black, k, bld, (sd + i * 0.0713) % 1, st[i]); }
    for (const x of st) { pier(ln, x, 1, 0.45, -0.7, 14.8, SKIN.bronze, shop); pier(ln, x, 0.4, 1, 14.8, DECK + 0.3, SKIN.bronze, shop); } // the piers run up over the fascia as thin ribs
    W.run(ln.map(g), [[0, 14.8], [0.8, 14.8], [0.8, DECK + 0.3], [0, DECK + 0.3]], SKIN.bronze, shop, bld);
    const rl = o.B(F, 'railing'), rk = K(0x201d1b), top = K(0xe3dfd2); for (let i = 0, x = 0; i < ln.length - 1; i++) { const a = g(ln[i]), b = g(ln[i + 1]), d = dist(a, b), m: P2 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; rl.wall(a, b, DECK + 0.3, DECK + 3.7, x / 3, (x + d) / 3, 0, 1, rk); rl.wall(b, a, DECK + 0.3, DECK + 3.7, (x + d) / 3, x / 3, 0, 1, rk); pl.box(m[0], m[1], DECK + 3.65, d, 0.09, 0.14, Math.atan2(b[1] - a[1], b[0] - a[0]), top); x += d; }
  }
  pl.poly(([...T_LINE, ...[...S_LINE].reverse()] as P2[]).map(g), DECK + 0.05, K(0x9c9a94), q => [q[0] / 14, q[1] / 14]);
  sign(T_LINE, 118.6, 1, 17.55, 18.3, 2, 'store'); if (o.year >= 2018) { sign(T_LINE, 81.5, 1, 15.7, 7.4, 2.6, 'jostens'); sign(T_LINE, 12, 1, 19, 7.2, 2, 'budweiser'); }
  // umbrellas where the 2018 photograph shows them, grey ones 10 ft back and red ones nearer the rail, each over a table with four
  // chairs; a clipped hedge standing on end at the seventieth foot; grey ones on the ground before the shops, gone by the 2022 aerial
  const shade = (s: number, d: number, foot: number, peak: number, r: number, red: boolean, i: number) => {
    const c = off(T_LINE, s, -d).p, u = new THREE.ConeGeometry(r, 1.9, 8, 1, true); u.translate(c[0], peak - 0.95, -c[1]); const v = new THREE.CylinderGeometry(r, r * 1.01, 0.4, 8, 1, true); v.translate(c[0], peak - 2.1, -c[1]); pl.add(u, K(red ? 0xd8262f : 0xb9b2a4)); pl.add(v, K(red ? 0xc01f28 : 0xa9a294));
    const under = new THREE.ConeGeometry(r, 1.9, 8, 1, true); under.scale(-1, 1, 1); under.translate(c[0], peak - 1, -c[1]); pl.add(under, K(red ? 0x7a171d : 0x6f6a60));
    const po = new THREE.CylinderGeometry(0.09, 0.09, peak - foot - 0.3, 6); po.translate(c[0], (peak + foot - 0.3) / 2, -c[1]); pl.add(po, K(red ? 0xcfccc4 : 0x2b2a28)); const tb = new THREE.CylinderGeometry(1.5, 1.5, 0.12, 14); tb.translate(c[0], foot + 2.5, -c[1]); pl.add(tb, K(0x4a4038));
    for (let j = 0; j < 4; j++) { const a = j * Math.PI / 2 + i, q: P2 = [c[0] + Math.cos(a) * 2.4, c[1] + Math.sin(a) * 2.4], b: P2 = [c[0] + Math.cos(a) * 3.1, c[1] + Math.sin(a) * 3.1], ck = K(j % 2 ? 0x24503a : 0x3a3735); pl.box(q[0], q[1], foot, 1.3, 1.5, 1.3, a, ck); pl.box(b[0], b[1], foot + 1.5, 0.15, 1.4, 1.3, a, ck); }
  };
  [8.6, 15.4, 19.1, 27.5, 34.6, 38.7, 49.9, 60.9].forEach((s, i) => shade(s, 10, DECK, 28 + (i * 0.37) % 1, i > 5 ? 5 : 4.4, false, i)); [8.8, 27.3, 42.9, 52].forEach((s, i) => shade(s, 5, DECK, 26.7 + (i * 0.41) % 1, 3.6, true, i + 0.6));
  if (o.year < 2022) [28, 36, 41, 48].forEach((s, i) => shade(s, -10, -0.46, 10.1, 4, false, i + 0.3));
  { const a = off(T_LINE, 71.5, -1.2), lf = o.B(F, 'gwHedge', sharedMat('gwHedge', () => mat({ map: T.shrubTexture(), roughness: 1, color: 0xd6e0b8 }))), an = Math.atan2(a.n[0], -a.n[1]); lf.box(a.p[0], a.p[1], DECK + 2.3, 7.6, 5.4, 1.1, an, new THREE.Color(1.5, 1.6, 1.1), { side: [0, 0, 2.6, 1.8], end: [0, 0, 0.4, 1.8], roof: [0, 0, 2.6, 0.4] });
    const tr: P2 = [Math.cos(an), Math.sin(an)]; for (let i = 0; i < 16; i++) { const x = (i - 7.5) * 0.49; pl.box(a.p[0] + tr[0] * x, a.p[1] + tr[1] * x, DECK + 0.3, 0.26, 2.1, 1, an, K(0xd9dbd6)); } } // on a white slatted box
  // posts along the front, a bell lamp and a black flag on each, strings of bulbs between them and back to the fascia (2018)
  { const st = o.B(F, 'steel'), bl = o.B(F, 'bulb', bulbMat(), false), pk = K(0x5d5141), N = 7, TP = 21.8, AT = (i: number) => 3.1 + i * 16.85, post = (i: number) => ({ p: off(T_LINE, AT(i), 8.5).p, w: off(T_LINE, AT(i), 0.9).p }); // the third to the seventh read at 36.8, 53.8, 69.7, 87.3 and 104.2 ft
    const string = (a: P2, ya: number, b: P2, yb: number) => { const d = dist(a, b), n = Math.max(3, Math.round(d / 2.2)); let pv: number[] | null = null; for (let i = 0; i <= n; i++) { const f = i / n, q: P2 = [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f], y = ya + (yb - ya) * f - 1.3 * 4 * f * (1 - f), at = [q[0], y, -q[1]];
      if (pv) pl.quad(pv, at, [pv[0], pv[1] + 0.05, pv[2]], [at[0], at[1] + 0.05, at[2]], [0, 0, 0.1, 0.01], K(0x161616)); if (i && i < n) bl.box(q[0], q[1], y - 0.26, 0.17, 0.24, 0.17, 0, k); pv = at; } };
    for (let i = 0; i < N; i++) { const a = post(i), { t } = along(T_LINE, AT(i)), e = dir(g, t), an = Math.atan2(e[1], e[0]); st.box(a.p[0], a.p[1], -0.62, 0.58, TP + 0.62, 0.58, an, pk); string(a.p, 18.4, a.w, 17.4); if (i < N - 1) string(a.p, 18.4, post(i + 1).p, 18.4);
      const x: P2 = [a.p[0] + e[0] * 1.5, a.p[1] + e[1] * 1.5], bell = new THREE.CylinderGeometry(0.16, 0.62, 1.1, 10, 1, true); bell.translate(x[0], 14.8, -x[1]); pl.add(bell, K(0xb08a4e)); pl.box(a.p[0] + e[0], a.p[1] + e[1], 15.7, 1.5, 0.12, 0.12, an, pk); pl.box(x[0], x[1], 15.3, 0.1, 0.5, 0.1, an, pk);
      const fl = (u: number, y: number) => [a.p[0] + e[0] * u, y, -(a.p[1] + e[1] * u)], fk = K(0x141416); pl.quad(fl(-0.5, TP - 1.6), fl(1.1, TP - 3.4), fl(-0.2, TP + 1), fl(1.5, TP - 1.3), [0, 0, 1, 1], fk); pl.quad(fl(1.1, TP - 3.4), fl(-0.5, TP - 1.6), fl(1.5, TP - 1.3), fl(-0.2, TP + 1), [0, 0, 1, 1], fk); } }

  // ---- the roof deck: a glass rail on pale clips along the front, benches of pale wood, trees and shrubs in round planters (2018)
  { const rg = o.B(F, 'glassrail', railGlass(true), false), ln: P2[] = [[-420.2, 282.6], ...S_LINE.map((p): P2 => [p[0], p[1] + 1.2]), [-250.2, 388]], ry = TOP - 0.2, clip = K(0xd6dadb);
    for (let i = 0; i < ln.length - 1; i++) { const a = g(ln[i]), b = g(ln[i + 1]), d = dist(a, b), n = Math.max(1, Math.round(d / 3.7)); rg.wall(a, b, ry, TOP + 3, 0, 1, 0, 1, k); pl.wall(a, b, TOP + 3, TOP + 3.05, 0, 1, 0, 0.01, K(0x9aa3a4)); pl.wall(b, a, TOP + 3, TOP + 3.05, 0, 1, 0, 0.01, K(0x9aa3a4)); for (let j = 0; j < n; j++) for (const w of [-0.35, 0.35]) { const f = (j + 0.5) / n + w / d; pl.box(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, TOP + 2.55, 0.16, 0.16, 0.16, 0, clip); } } }
  { const wood = K(0xc9b083), dk = K(0x3a3836), pot = K(0x8f9390), ANG = -0.0843, seat = (e: number, n: number, w: number) => { const c = g([e, n]); pl.box(c[0], c[1], ROOF + 1.2, w, 0.3, 1.7, ANG, wood); pl.box(c[0] - w * 0.4, c[1], ROOF, 0.3, 1.2, 1.5, ANG, wood); pl.box(c[0] + w * 0.4, c[1], ROOF, 0.3, 1.2, 1.5, ANG, wood); }, chair = (e: number, n: number, a: number) => { const c = g([e, n]), b: P2 = [c[0] - Math.cos(a) * 1.1, c[1] - Math.sin(a) * 1.1]; pl.box(c[0], c[1], ROOF + 1, 2, 0.25, 1.9, a, wood); pl.box(b[0], b[1], ROOF + 1, 0.2, 2, 1.9, a, wood); pl.box(c[0], c[1], ROOF, 1.5, 1, 1.5, a, wood); };
    for (const [e, w] of [[-396, 7.5], [-384.2, 7.5], [-340.2, 4], [-318, 6], [-297, 6]]) seat(e, 288, w); [[-401.5, 0], [-390, Math.PI], [-389, 0], [-378.7, Math.PI], [-356, 0.5], [-331, 2.4], [-310, 0], [-288, 0.8], [-270, 2.2]].forEach(([e, a]) => chair(e, 287.5, a + ANG));
    { const c = g([-300, 291]); pl.box(c[0], c[1], ROOF + 5.6, 9, 0.3, 4, ANG, dk); for (const x of [-4, 4]) pl.box(c[0] + x, c[1], ROOF, 0.3, 5.6, 0.3, ANG, dk); }
    for (let i = 0; i < 6; i++) { const c = g([-255.5, 298 + i * 14]); pl.box(c[0], c[1], ROOF, 2.2, 1.6, 8, ANG, K(i % 2 ? 0x8d7a5e : 0x6d6f6e)); } // brown benches and planters down the park side (2022 aerial)
    const spots: [number, number, number, number, number][] = [[-390, 290, 19.5, 2.1, 0x7c9a5a], [-350, 289.5, 17.5, 2.4, 0xe2f2a6], [-344.5, 290.5, 18.5, 2.4, 0xe2f2a6]], lf = o.B(F, 'gwHedge'); // a dark tree and two birches
    for (const [e, n, , r] of spots) { const c = g([e, n]), p = new THREE.CylinderGeometry(r, r * 0.86, 2.2, 16); p.translate(c[0], ROOF + 1.1, -c[1]); pl.add(p, pot); }
    o.trees(spots.map(([e, n, h]): Place => { const c = g([e, n]); return { u: c[0], v: c[1], ang: e, s: 0.26, sy: (h - 1.8) / 34, y: ROOF + 1.8 }; }));
    for (let i = 0; i < 5; i++) { const c = g([-340.5 + i * 2.2, 292]); lf.box(c[0], c[1], ROOF + 1.4, 2.6, 7 + (i * 1.7) % 2.4, 2.6, i * 0.7, K(0x4c5a3c), { side: [0, 0, 1, 2.6], end: [0, 0, 1, 2.6], roof: [0, 0, 1, 1] }); } }

  // ---- the set-back floor of glass; sedum on its roof (2022 aerial, held for the years before); a lamp on a bent arm at each end
  const six: P2[] = [[-459.2, 302.2], [-263.6, 302.9], [-263.6, 375.9], [-474.6, 376.1], [-488.1, 350.1]], Y6 = 92.2;
  six.forEach((a, i) => { const b = six[(i + 1) % six.length]; W.panel(g(a), g(b), ROOF, Y6, PANE.grid, SKIN.fascia, k, bld, 0.21 + i * 0.13, i * 40); });
  W.run(six.map(g), [[0, Y6 - 0.35], [0.2, Y6 - 0.35], [0.2, Y6 + 0.1], [-0.8, Y6 + 0.1], [-0.8, Y6 - 1.2]], SKIN.black, k, bld, true); o.B(F, 'zach-green', o.green()).poly(six.map(g), Y6 - 1.2, k, q => [q[0] / 14, q[1] / 14]);
  for (const [e, w] of [[-455, 1], [-268, 1]]) { const c = g([e, 304.5]); pl.box(c[0], c[1], Y6 - 1.2, 0.3, 6.4, 0.3, 0, K(0xb9bdbd)); pl.box(c[0] + w * 1.6, c[1], Y6 + 5, 3.4, 0.25, 0.25, 0, K(0xb9bdbd)); pl.box(c[0] + w * 3.2, c[1], Y6 + 4.2, 0.9, 0.9, 0.9, 0, K(0xd9dcdc)); }

  // ---- the box on it: ribbed bronze over its full height behind the name, then smooth between ribs at top and foot; a pale panel and
  // louvres at the park end. Its parapet steps up a foot and a half a third of the way along
  const B0 = Y6 - 1.2, E0 = -445.4, E1 = -392.5, ES = -360, E2 = -283.4, N0 = 315, N1 = 364, Y7 = 108.3, Y8 = 109.7, smooth = new THREE.Color(0.22, 0.225, 0.24), rib = (a: P2, b: P2, y0: number, y1: number, x: number) => W.panel(g(a), g(b), y0, y1, PANE.none, SKIN.rib, k, bld, 0.5, x);
  rib([E0, N0], [E1, N0], B0, Y7, 0); W.panel(g([E1, N0 + 0.5]), g([E2, N0 + 0.5]), B0, Y7, PANE.none, SKIN.trim, smooth, bld, 0.5, 0); W.panel(g([E1, N0]), g([E1, N0 + 0.5]), B0, Y7, PANE.none, SKIN.rib, k, bld);
  W.run([[E1, N0 + 0.5] as P2, [E2, N0 + 0.5] as P2].map(g), [[0, B0], [0.5, B0], [0.5, 97.2], [0, 97.2]], SKIN.rib, k, bld); W.run([[E1, N0 + 0.5] as P2, [ES, N0 + 0.5] as P2].map(g), [[0, 103.6], [0.5, 103.6], [0.5, Y7], [0, Y7]], SKIN.rib, k, bld); W.run([[ES, N0 + 0.5] as P2, [E2, N0 + 0.5] as P2].map(g), [[0, 103.6], [0.5, 103.6], [0.5, Y8], [0, Y8]], SKIN.rib, k, bld);
  rib([E2, N0], [E2, N1], B0, 97.2, 0); rib([E2, N0], [E2, N1], 103.6, Y8, 0); for (const [n0, n1, sk, kk] of [[N0, 324, SKIN.trim, K(0xa9b4b6)], [324, 352, SKIN.rib, K(0xa9b4b6)], [352, N1, SKIN.trim, K(0xa9b4b6)]] as [number, number, number, THREE.Color][]) W.panel(g([E2 - 0.3, n0]), g([E2 - 0.3, n1]), 97.2, 103.6, PANE.none, sk, kk, bld, 0.5, n0);
  for (let n = 326; n < 352; n += 3.2) { const c = g([E2, n]); pl.box(c[0], c[1], 97.2, 0.3, 6.4, 0.3, 0, K(0x8d9698)); }
  rib([E2, N1], [E0, N1], B0, Y7, 0); rib([E0, N1], [E0, N0], B0, Y7, 0);
  for (const [a, b, y] of [[E0, ES, Y7], [ES, E2, Y8]]) { const q: P2[] = [[a, N0], [b, N0], [b, N1], [a, N1]]; W.run(q.map(g), [[0, y - 0.3], [0.15, y - 0.3], [0.15, y + 0.1], [-0.8, y + 0.1], [-0.8, y - 3]], SKIN.black, k, bld, true); o.B(F, 'roof', undefined, false).poly(q.map(g), y - 3, K(0xa9aba8), p => [p[0] / 48, p[1] / 48]); }
  for (const [e, n, w, d, h] of [[-418, 340, 26, 14, 2.4], [-372, 342, 32, 18, 2.4], [-322, 338, 22, 16, 3.2]]) { const c = g([e, n]); pl.box(c[0], c[1], Y7 - 3, w, h, d, -0.0843, K(0x9ea3a5)); } // plant, below the parapet's line as seen from the plaza
  for (const [e, y, w] of [[-437, 118, 0.22], [-416.6, 119.3, 0.22], [-396.1, 118.5, 0.22], [-398.2, 114, 0.3], [-391.3, 113, 0.3], [-387.7, 113, 0.3]]) { const c = g([e, 330]); pl.box(c[0], c[1], Y7 - 3, w, y - Y7 + 3, w, 0, K(0xdfe2e2)); } // aerials
  { const a = g([-352, 330]), b = g([-326, 330]), m: P2 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; for (const y of [111.4, 112.6]) pl.box(m[0], m[1], y, 26, 0.14, 0.14, -0.0843, K(0xd5d8d8)); for (let i = 0; i <= 13; i++) pl.box(a[0] + (b[0] - a[0]) * i / 13, a[1] + (b[1] - a[1]) * i / 13, Y8 - 3, 0.12, 5.9, 0.12, 0, K(0xd5d8d8)); }
  if (o.year >= 2018) o.plate(g([-418.4, N0 - 0.6]), dir(g, [0, -1]), 95.9, 47.6, 9.1, 'gallagher');
  o.plate(g([-303.7, N0 - 0.5]), dir(g, [0, -1]), 97.1, 7, 7, 'roundel');

  // ---- the clock tower: three walls of glass, level on top, its last floors pale with the sky behind them
  const Y9 = 123; TOWER.forEach((a, i) => { const b = TOWER[(i + 1) % 3]; W.panel(g(a), g(b), -0.7, 16, PANE.shop, SKIN.black, k, bld, 0.4, i * 27); W.panel(g(a), g(b), 16, Y6, PANE.curtain, SKIN.fascia, k, bld, 0.33 + i * 0.1, i * 30); W.panel(g(a), g(b), Y6, Y9, PANE.tower, SKIN.fascia, k, bld, 0.6 + i * 0.07); });
  W.run(TOWER.map(g), [[0, Y9 - 0.25], [0.12, Y9 - 0.25], [0.12, Y9 + 0.1], [-0.4, Y9 + 0.1]], SKIN.black, k, bld, true); pl.poly(TOWER.map(g), Y9 - 0.2, K(0x8fa3a3), q => [q[0] / 48, q[1] / 48]);

  // ---- a bronze canopy over the terrace's corner by the park, on one post, first seen in the 17 June 2022 aerial
  if (o.year >= 2022) { const c = g([-249.8, 247]), q = g([-247.8, 247.8]); pl.box(c[0], c[1], DECK - 1, 11.6, 1.3, 11.6, -0.0843, K(0x4e4742)); pl.box(q[0], q[1], -0.6, 0.6, DECK - 0.4, 0.6, -0.0843, K(0x3d3733)); }
}
const TOWER: P2[] = [[-503.5, 375.7], [-488.1, 350.1], [-472.5, 380.3]];
/** The outward direction of a wall, turned from the grid to the field. */
function dir(g: (q: P2) => P2, d: P2): P2 { const a = g([0, 0]), b = g(d); return [b[0] - a[0], b[1] - a[1]]; }
/** Where the clock's faces stand, on the tower's plaza and Clark sides: middle, outward direction, height (2018: the plaza's reads 116.5 ft). */
export const CLOCKS: { c: P2; n: P2; y: number }[] = [{ c: [-479.9, 365], n: [0.888, -0.459], y: 116.5 }, { c: [-496.1, 362.7], n: [-0.857, -0.515], y: 116.5 }];
