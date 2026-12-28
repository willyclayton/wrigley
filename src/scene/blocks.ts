import * as THREE from 'three';
import { hash, type P2 } from './geom';
import { PANE, SKIN } from './modern';
import { alphaMat } from './park';
import * as T from './textures';
import type { GB } from './props';
import type { Walls } from './houses';

// The buildings of the last ten years south-east of the park, each built from its own photographs instead of the general rule in
// context.ts: Addison & Clark (2019), the steel frame at Addison and Sheffield (2022) and the sportsbook it became (2023).
// Places and heights are read in feet on the city grid from the two 2022 aerials whose cameras are solved
// (public/photos/aerial-from-center-field-2022.jpg, public/photos/aerial-clark-addison-2022.jpg): about 5 ft out in plan near
// the park and 10 ft at Addison & Clark, 5 ft in height.

export interface Kit {
  B: (feat: string, key: string, m?: THREE.Material, cast?: boolean) => GB; G: (e: number, n: number) => P2; ang: number; year: number;
  sign: (key: string, wFt: number, hFt: number, draw: (c: CanvasRenderingContext2D, w: number, h: number) => void) => THREE.Material; green: () => THREE.Material; glass: () => THREE.Material;
  put: (gb: GB, a: P2, b: P2, y0: number, y1: number) => void; roofs: (p: P2[], y: number, area: number, id: number) => void;
}
const K = (h: number) => new THREE.Color(h), WHITE = K(0xffffff), F = 'newBuild';
const LINK = () => alphaMat('acLink', T.chainLinkTexture('#9aa09e', 0.85), { roughness: 0.5, side: THREE.DoubleSide });
const uv = (ft: number) => (q: P2): P2 => [q[0] / ft, q[1] / ft];
const len = (a: P2, b: P2) => Math.hypot(a[0] - b[0], a[1] - b[1]);
/** Calls `f` for each side of a ring of grid points, with the side's direction: 'n', 's', 'e' or 'w' is the way it faces. */
const sides = (r: P2[], f: (a: P2, b: P2, dir: string, i: number) => void) => r.forEach((a, i) => { const b = r[(i + 1) % r.length], dx = b[0] - a[0], dy = b[1] - a[1]; f(a, b, Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 's' : 'n') : dy > 0 ? 'e' : 'w', i); });
/** Words in one line, squeezed to the board. */
const words = (text: string, font: string, fg: string) => (c: CanvasRenderingContext2D, w: number, h: number) => {
  c.clearRect(0, 0, w, h); c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle'; const l = text.split('\n'), s = h / l.length;
  l.forEach((t, i) => { c.font = font.replace('#', String(Math.round(s * 0.82))); const k = Math.min(1, w * 0.98 / c.measureText(t).width); c.save(); c.translate(w / 2, s * (i + 0.54)); c.scale(k, 1); c.fillText(t, 0, 0); c.restore(); });
};

/** Addison & Clark in grid feet: the foot of its podium, and the floors over it, which stand back from Sheffield. */
export const AC_POD = 37, AC_TOP = 102, AC_FOOT: P2[] = [[93, -678], [187, -624], [188, -396], [274, -395], [299, -412], [365, -414], [367, -290], [73, -289], [73, -334], [-25, -334], [-26, -354], [-94, -352]],
  AC_UP: P2[] = [[93, -678], [187, -624], [187, -484], [148, -484], [148, -396], [274, -395], [299, -412], [347, -412], [347, -302], [94, -302], [94, -400], [-66.5, -400]],
  /** The lower west arm. Its parapet reads 65 to 70 ft up in the June 2022 aerial; how far south that height runs is hidden there: n -400 is an assumption. */
  AC_ARM_TOP = 66, AC_ARM: P2[] = [[-66.5, -400], [94, -400], [94, -334], [-25, -334], [-26, -354], [-94, -352]];

/** Addison & Clark, from 2019. From over center field and from behind the plate in June 2022, and from the Sheffield corner in 2025
 *  (research/img/p2/facade-new/2025_addison-sheffield-corner-sportsbook_4921.jpg): two storeys of shops, red-brown brick with wide
 *  black-framed windows at the Sheffield end and dark grey west of it, a sign band over them; a tall dark third floor with big
 *  glazed bays; four floors of dark grey wall with narrow paired windows, pale panels beside some, and a glazed bay here and there,
 *  set back about 20 ft from Sheffield and 12 ft from Addison; a lower arm to the west, white panels over red-brown brick; pale roofs with three
 *  planted pieces and a white louvred enclosure. The south and Clark
 *  faces and the court are read from the roofs alone; their windows are an assumption. Returns the height. */
export function addisonClark(k: Kit): number {
  const mw = k.B(F, 'modern') as Walls, pl = k.B(F, 'plain'), rf = k.B(F, 'roof', undefined, false), g = (q: P2) => k.G(q[0], q[1]), bld = 0.41;
  const POD = AC_POD, MID = 56, TOP = AC_TOP, dark = new THREE.Color(0.42, 0.45, 0.5), grey = new THREE.Color(0.30, 0.32, 0.36), brick = new THREE.Color(0.74, 0.66, 0.64), at = (a: P2, b: P2, t: number): P2 => g([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
  const foot = AC_FOOT;
  const mid = foot.map((q): P2 => (q[0] > 360 ? [q[0] - 4, q[1]] : q));
  const up = AC_UP, arm = (a: P2, b: P2) => a[0] < 80 && b[0] < 80 && a[1] > -360 && b[1] > -360;
  sides(foot, (a, b, dir, i) => {
    const L = len(a, b), m = Math.max(1, Math.round(L / 21)), street = dir === 'n' || dir === 'e' && a[0] > 300 || i === foot.length - 1;
    for (let j = 0; j < m; j++) {
      const qa = at(a, b, j / m), qb = at(a, b, (j + 1) / m), x = L * j / m, e = a[0] + (b[0] - a[0]) * (j + 0.5) / m, red = e > 215 && street, sk = red ? SKIN.brick : SKIN.charcoal, tn = red ? brick : dark, h = (f: number) => hash(i * 7.3 + j * 3.1 + f * 1.7), blind = !street || L < 12 || (red && j % 4 === 3);
      mw.panel(qa, qb, -0.7, 17.5, street && L > 12 ? PANE.shop : PANE.none, sk, tn, bld, h(0), x); mw.panel(qa, qb, 17.5, 31.5, blind ? PANE.none : PANE.loft, sk, tn, bld, h(1), x); mw.panel(qa, qb, 31.5, POD, PANE.none, sk, tn, bld, 0.5, x);
      if (street && L > 40) mw.block(at(a, b, (x - 0.9 * (j ? 1 : 0)) / L), at(a, b, (x + 0.9 + (j ? 0 : 0.9)) / L), 0.5, -0.7, 31.5, sk, tn, bld);
    }
    mw.run([g(a), g(b)], [[0, POD - 0.8], [0.5, POD - 0.7], [0.5, POD + 0.2], [-4.2, POD + 0.25]], SKIN.trim, new THREE.Color(0.62, 0.62, 0.62), bld);
  });
  sides(mid, (a, b, dir, i) => { const L = len(a, b), m = Math.max(1, Math.round(L / 19)); for (let j = 0; j < m; j++) mw.panel(at(a, b, j / m), at(a, b, (j + 1) / m), POD, MID, L < 12 || (dir === 'n' && a[0] > 300 && j < 4) || hash(i * 3.7 + j * 5.9) < 0.3 ? PANE.none : PANE.curtain, arm(a, b) ? SKIN.brick : SKIN.charcoal, arm(a, b) ? brick : grey, bld, hash(i + j * 2.3), L * j / m); });
  sides(AC_ARM, (a, b) => { const L = len(a, b), m = Math.max(1, Math.round(L / 16)); for (let j = 0; j < m; j++) mw.panel(at(a, b, j / m), at(a, b, (j + 1) / m), MID, AC_ARM_TOP, PANE.none, SKIN.trim, WHITE, bld, 0.5, L * j / m); });
  mw.run(mid.map(g), [[0, MID], [0.15, MID], [0.15, MID + 1.4], [-1, MID + 1.4], [-1, MID]], SKIN.black, WHITE, bld, true);
  rf.poly(mid.map(g), MID, K(0xbdbcb6), uv(48));
  const NF = 4, sh = (TOP - MID) / NF;
  sides(up, (a, b, _d, i) => {
    const L = len(a, b), m = Math.max(1, Math.round(L / 8.2));
    for (let j = 0; j < m; j++) {
      const qa = at(a, b, j / m), qb = at(a, b, (j + 1) / m), x = L * j / m, h = (f: number) => hash(i * 9.1 + j * 2.3 + f * 4.7), big = j % 11 > 7 && L > 60;
      for (let f = 0; f < NF; f++) { const y = MID + f * sh, r = h(f), kind = L / m < 5 ? PANE.none : big && f > 1 ? PANE.curtain : r < 0.16 ? PANE.none : PANE.slot; mw.panel(qa, qb, y, y + sh, kind, SKIN.charcoal, dark, bld, h(f + 9), x);
        if (!big && kind !== PANE.none && r > 0.45) { const t0 = (x + 6.1) / L, t1 = (x + 7.5) / L; if (t1 < 1) mw.panel(offs(at(a, b, t0), at(a, b, t1), 0.08), offs(at(a, b, t1), at(a, b, t0), -0.08), y + 2.4, y + 9.2, PANE.none, SKIN.trim, WHITE, bld, 0.5, x); } }
      mw.panel(qa, qb, TOP, TOP + 3.2, PANE.none, SKIN.charcoal, dark, bld, 0.5, x);
    }
  });
  const top = up.map(g); mw.run(top, [[0, TOP + 2.7], [0.25, TOP + 2.7], [0.25, TOP + 3.3], [-1, TOP + 3.3], [-1, TOP]], SKIN.black, WHITE, bld, true); rf.poly(top, TOP, K(0xdcddd8), uv(48));
  // the planted pieces, as they lie in the photograph from center field
  const gr = k.B(F, 'zach-green', k.green()), bed = (r: P2[], y = TOP) => { gr.poly(r.map(g), y + 0.7, WHITE, uv(20)); sides(r, (a, b) => pl.wall(g(a), g(b), y, y + 0.75, 0, 1, 0, 0.1, K(0x9b9d9a))); };
  bed([[276, -391], [302, -409], [345, -409], [345, -305], [272, -305], [272, -362], [276, -364]]); bed([[100, -596], [184, -596], [184, -488], [146, -488], [146, -520], [100, -520]]); bed([[0, -392], [84, -392], [84, -366], [0, -366]], AC_ARM_TOP);
  // the arm's gravel roof, its rail, and a black planter wall with grasses at its north-west corner
  rf.poly(AC_ARM.map(g), AC_ARM_TOP, K(0xa39c8f), uv(30)); mw.run(AC_ARM.map(g), [[0, AC_ARM_TOP], [0.15, AC_ARM_TOP], [0.15, AC_ARM_TOP + 1.2], [-0.8, AC_ARM_TOP + 1.2], [-0.8, AC_ARM_TOP]], SKIN.trim, WHITE, bld, true);
  { const rl = k.B(F, 'railing'), y = AC_ARM_TOP + 1.2; AC_ARM.slice(2).forEach((a, i, l) => { const b = l[i + 1]; if (!b) return; const p = offs(g(a), g(b), -0.4), q = offs(g(b), g(a), 0.4), L = len(a, b); rl.wall(p, q, y, y + 3, 0, L / 3, 0, 1, K(0x55585a)); rl.wall(q, p, y, y + 3, 0, L / 3, 0, 1, K(0x55585a)); });
    const q = g([-8, -339]); pl.box(q[0], q[1], AC_ARM_TOP, 28, 3, 3, k.ang, K(0x24262a)); gr.poly([[-21.5, -340.3], [5.5, -340.3], [5.5, -337.7], [-21.5, -337.7]].map(c => g(c as P2)), AC_ARM_TOP + 3.05, WHITE, uv(20)); }
  // the louvred enclosure over the plant, and the lift heads
  { const q = g([97, -440]); pl.box(q[0], q[1], TOP, 54, 14, 44, k.ang, K(0xd9dcdc)); for (let i = 0; i < 9; i++) pl.box(q[0], q[1], TOP + 1.2 + i * 1.4, 54.3, 0.22, 44.3, k.ang, K(0x9fa5a6)); pl.box(q[0], q[1], TOP + 14.02, 50, 0.1, 40, k.ang, K(0x77797a)); }
  for (const [e, n, w, d, h] of [[214, -350, 16, 11, 9], [236, -318, 11, 8, 6], [40, -350, 14, 10, 8], [150, -545, 12, 9, 7]]) { const q = g([e, n]); pl.box(q[0], q[1], e === 40 ? AC_ARM_TOP : TOP, w, h, d, k.ang, K(0xc9cbc8)); }
  k.roofs([[190, -388], [268, -388], [268, -306], [150, -306], [150, -388]].map(q => g(q as P2)), TOP, 9000, 445947686); k.roofs([[-58, -404], [62, -404], [62, -560], [92, -660]].map(q => g(q as P2)), TOP, 7000, 445947699);
  // the signs in the band over the shops, as read in 2022 and 2025; held from 2019, an assumption
  const s = (key: string, e0: number, e1: number, text: string) => k.put(k.B(F, 'ac-' + key, k.sign('ac-' + key, e0 - e1, 3.4, words(text, '700 #px Arial, sans-serif', '#eeece4'))), g([e0, -290]), g([e1, -290]), 32.4, 35.8);
  s('bowl', 355, 330, 'BAR ★ BOWL'); s('lucky', 322, 278, 'LUCKY STRIKE SOCIAL'); s('food', 270, 243, 'FOOD ★ GAMES');
  return TOP + 3.3;
}
/** a moved `o` feet to the right of the way from a to b. */
const offs = (a: P2, b: P2, o: number): P2 => { const l = len(a, b) || 1; return [a[0] + (b[1] - a[1]) / l * o, a[1] - (b[0] - a[0]) / l * o]; };

/** The bare steel at Addison and Sheffield in June 2022 (public/photos/aerial-clark-addison-2022.jpg): two storeys of pale primed
 *  columns, beams and joists over the slab, a white mobile crane with its boom up over the yard to the west, two orange boom lifts on
 *  the Addison side, two portable toilets, and along Addison two lines of fence: green printed mesh in the curb lane with white barriers
 *  before it, and chain link at the sidewalk's inner edge. West of it, white barriers in the curb lane, orange cones, and wooden planter boxes
 *  along the corner's curb. */
export function steelFrame(k: Kit) {
  const st = k.B(F, 'plain'), g = k.G, cream = K(0xe0d6bd), rust = K(0xa8623a), orange = K(0xd8661f), conc = K(0xc9c4b8), H = 29.5, M = 15, a0 = k.ang;
  const beam = (a: P2, b: P2, y: number, d: number, w: number, c: THREE.Color) => { const p = g(a[0], a[1]), q = g(b[0], b[1]), L = len(p, q); if (L > 0.5) st.box((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, y - d, L, d, w, Math.atan2(q[1] - p[1], q[0] - p[0]), c); };
  /** A straight member between two points in space. */
  const member = (e0: number, n0: number, y0: number, e1: number, n1: number, y1: number, w: number, c: THREE.Color) => { const p = g(e0, n0), q = g(e1, n1), A = new THREE.Vector3(p[0], y0, -p[1]), Q = new THREE.Vector3(q[0], y1, -q[1]), L = A.distanceTo(Q), b = new THREE.BoxGeometry(w, L, w); b.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), Q.clone().sub(A).normalize())); b.translate((A.x + Q.x) / 2, (A.y + Q.y) / 2, (A.z + Q.z) / 2); st.add(b, c); };
  const north = (e: number) => (e < 296 ? -157 + (e - 262) * 0.32 : e < 337 ? -146 + (e - 296) * 0.36 : -131), E = [262, 278.6, 295.2, 311.8, 328.4, 345], N = [-213, -193, -173];
  st.poly([[258, -215], [348, -215], [348, -128], [337, -128], [296, -143], [258, -155]].map(q => g(q[0], q[1])), 0.05, conc, uv(30));
  k.B(F, 'plain').poly([[140, -226], [258, -226], [258, -160], [205, -190], [140, -206]].map(q => g(q[0], q[1])), 0.03, K(0xc7b698), uv(30));
  for (const e of E) { const top = north(e); for (const n of [...N, top]) { const q = g(e, n), edge = n === -213 || e === 345; st.box(q[0], q[1], 0, 1.05, H - 1, 1.05, a0, edge ? cream : hash(e + n) < 0.4 ? rust : cream); } beam([e, -213], [e, top], H, 1.5, 0.7, cream); beam([e, -213], [e, top], M, 1.3, 0.6, hash(e) < 0.5 ? rust : cream); }
  for (let i = 0; i < 5; i++) { const x0 = E[i], x1 = E[i + 1]; for (const n of N) { beam([x0, n], [x1, n], H, 1.6, 0.8, cream); beam([x0, n], [x1, n], M, 1.2, 0.6, n === -193 ? rust : cream); } beam([x0, north(x0)], [x1, north(x1)], H, 1.6, 0.8, cream); beam([x0, north(x0)], [x1, north(x1)], M, 1.2, 0.6, cream);
    for (let n = -208; n < Math.min(north(x0), north(x1)) - 1; n += 5) if ((n + 213) % 20) beam([x0, n], [x1, n], H - 0.1, 1.0, 0.35, hash(n * 1.3 + i) < 0.3 ? rust : cream); }
  for (const [e, n, f] of [[262, -193, -173], [262, -173, -157], [345, -173, -152]]) { member(e, n, 0.5, e, f, M - 1, 0.45, cream); member(e, n, M, e, f, H - 1, 0.45, cream); member(e, f, M, e, n, H - 1, 0.45, cream); }
  // the crane: carrier, cab, outriggers, and a boom of three lengths leaning toward the frame
  const c = g(191, -203), ca = Math.atan2(g(221, -192)[1] - g(168, -213)[1], g(221, -192)[0] - g(168, -213)[0]), cr = (a: number, b: number): P2 => [c[0] + Math.cos(ca) * a - Math.sin(ca) * b, c[1] + Math.sin(ca) * a + Math.cos(ca) * b], bx = (a: number, b: number, y: number, w: number, h: number, d: number, col: THREE.Color) => { const q = cr(a, b); st.box(q[0], q[1], y, w, h, d, ca, col); }, white = K(0xe6e6e2), blk = K(0x222426);
  bx(0, 0, 3, 40, 2.2, 8.4, white); bx(-17, 0, 5.2, 7, 4.6, 8.2, white); bx(-20.4, 0, 6.6, 0.3, 2.6, 7, blk); bx(4, 0, 5.2, 14, 4.5, 7.8, white); bx(11, -5.5, 5.5, 6, 5, 3, white); for (const a of [-17, -12, 6, 11, 16]) for (const b of [-3.6, 3.6]) bx(a, b, 0, 4.2, 4.2, 1.4, blk); for (const a of [-8, 18]) { bx(a, 0, 1.6, 1.4, 1, 24, blk); for (const b of [-12, 12]) bx(a, b, 0, 4, 0.5, 4, K(0xc9a23a)); }
  member(191, -203, 7.5, 232, -186.6, 62, 2.8, K(0xdfe2e6)); member(232, -186.6, 62, 254, -178, 86, 2.1, K(0xdfe2e6)); member(254, -178, 86, 254, -178, 40, 0.15, blk);
  for (const [e, n, e1, n1, y] of [[268, -221, 303, -219, 20], [315, -222, 345, -221, 9]]) { const q = g(e, n); st.box(q[0], q[1], 1, 8, 2.6, 6, a0, orange); st.box(q[0], q[1], 3.6, 6.4, 2.2, 5, a0, orange); for (const [i, j] of [[-2.8, -2.6], [2.8, -2.6], [-2.8, 2.6], [2.8, 2.6]]) { const w = g(e + i, n + j); st.box(w[0], w[1], 0, 2.6, 2.6, 1, a0, blk); } member(e, n, 5, e1, n1, y, 0.9, orange); const b = g(e1 + 1.5, n1); st.box(b[0], b[1], y - 1, 4.5, 3, 2.6, a0, orange); }
  for (const [e, n, w, d, h, col] of [[285, -221.5, 16, 2.5, 1.6, 0x8fb0c0], [238, -205, 22, 2, 1.4, 0xbfb49c], [225, -216, 14, 3, 1.2, 0x8c5a3c], [212, -219, 9, 7, 0.4, 0x55706a], [150, -219, 8, 6, 0.4, 0x55706a]] as const) { const q = g(e, n); st.box(q[0], q[1], 0, w, h, d, a0 + 0.06 * (hash(e) - 0.5), K(col)); }
  for (const e of [117, 125]) { const q = g(e, -214.5); st.box(q[0], q[1], 0, 3.9, 7.2, 3.9, a0, K(0x2f7a58)); st.box(q[0], q[1], 7.2, 4.1, 0.6, 4.1, a0, K(0xe6e8e4)); }
  // the outer fence: mesh in one green with paler panels, blank here because the print on them cannot be read
  const rail = (e0: number, n0: number, e1: number, n1: number, step: number, f: (a: P2, b: P2, m: P2, ang: number, i: number) => void) => { const L = Math.hypot(e1 - e0, n1 - n0), m = Math.max(1, Math.round(L / step)); for (let i = 0; i < m; i++) { const a = g(e0 + (e1 - e0) * i / m, n0 + (n1 - n0) * i / m), b = g(e0 + (e1 - e0) * (i + 0.96) / m, n0 + (n1 - n0) * (i + 0.96) / m); f(a, b, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], Math.atan2(b[1] - a[1], b[0] - a[0]), i); } };
  const Y = -0.5, pale = K(0xe4e2da);
  /** White concrete barriers, about 12.5 ft long each, on the roadway. */
  const jersey = (e0: number, n0: number, e1: number, n1: number) => rail(e0, n0, e1, n1, 12.5, (a, b, m, ang) => { const L = len(a, b); st.box(m[0], m[1], Y, L, 0.9, 2, ang, pale); st.box(m[0], m[1], Y + 0.9, L, 0.7, 1.2, ang, pale); st.box(m[0], m[1], Y + 1.6, L, 1.1, 0.7, ang, pale); });
  const mesh = (e0: number, n0: number, e1: number, n1: number) => rail(e0, n0, e1, n1, 10, (a, b, _m, _g, i) => { const col = i % 3 === 1 ? K(0x9fb8a8) : K(0x1f4a3a); st.wall(a, b, 0, 7.5, 0, 1, 0, 1, col); st.wall(b, a, 0, 7.5, 0, 1, 0, 1, col); });
  mesh(107, -240.5, 150, -234.6); mesh(150, -234.6, 351, -233); jersey(108, -242.3, 150, -236.4); jersey(150, -236.4, 351, -234.8);
  // the inner line and the gate: chain link on posts; a plain green panel across the yard's corner
  const link = k.B(F, 'link22', LINK()), wire = (e0: number, n0: number, e1: number, n1: number) => rail(e0, n0, e1, n1, 10, (a, b) => { link.wall(a, b, 0, 7, 0, len(a, b) / 1.5, 0, 4.7, WHITE); st.box(a[0], a[1], 0, 0.25, 7.2, 0.25, a0, K(0x8b8f8e)); });
  wire(128, -226.4, 324, -226.4); wire(76.5, -229, 99, -234); wire(99, -234, 107, -240);
  { const p = g(99, -217), q = g(108, -226); st.wall(p, q, 0, 8, 0, 1, 0, 1, K(0x2c6b48)); st.wall(q, p, 0, 8, 0, 1, 0, 1, K(0x2c6b48)); }
  jersey(-71, -232.9, -60, -233.1); jersey(-23, -233.1, 16, -234); jersey(22, -233.4, 47, -233.4); jersey(47, -233.4, 59, -233.2); jersey(59, -233.2, 72, -233.2);
  for (const [e, n] of [[-18, -236], [18, -241], [34, -241], [48, -241], [65, -241]]) { const q = g(e, n); st.box(q[0], q[1], Y, 1.2, 0.12, 1.2, a0, K(0xd8561f)); for (const [w, y, h, c] of [[0.85, 0.12, 0.7, 0xe0601f], [0.6, 0.82, 0.5, 0xeeeeea], [0.42, 1.32, 1, 0xe0601f]]) st.box(q[0], q[1], Y + y, w, h, w, a0, K(c)); }
  // seven tan wooden boxes about 7 ft long, small plants in them
  for (const [i, e] of [-122, -112, -104.5, -96, -88, -79, -70].entries()) { const q = g(e, i ? -227 : -227.5); st.box(q[0], q[1], -0.1, 7, 2.1, 2.2, a0, K(0xb08d62)); st.box(q[0], q[1], 1.95, 6.6, 0.1, 1.8, a0, K(0x4a3b2c)); for (let j = 0; j < 7; j++) { const p = g(e - 2.9 + j * 0.97, -227 + (hash(i * 7 + j) - 0.5)), r = 0.35 + 0.25 * hash(i * 3 + j * 5), b = new THREE.IcosahedronGeometry(r, 0); b.translate(p[0], 2.05 + r * 0.7, -p[1]); st.add(b, K(hash(i + j * 2.7) < 0.5 ? 0x5f7d3a : 0x4a6a34)); } }
}

/** The sportsbook, from June 2023 (opening date: research/era-1988-2025.md), as photographed from the Sheffield corner in 2025: two
 *  storeys in dark green steel, big panes of grey glass over both, three bays on Sheffield, a green band and a railed terrace on the
 *  roof with a dark green round-backed bar set back on it, and the name in white between the floors at the corner. The Addison
 *  length is the map's outline. Returns the height. */
export function sportsbook(k: Kit): number {
  const mw = k.B(F, 'modern') as Walls, pl = k.B(F, 'plain'), g = (q: P2) => k.G(q[0], q[1]), bld = 0.77, H = 29, green = new THREE.Color(1.3, 4.2, 2.5), post = K(0x1d3a2d);
  const foot: P2[] = [[143.8, -208.2], [250.2, -206.9], [250.1, -212.6], [342.4, -212.5], [342.2, -139.2], [340.6, -134], [337, -131], [296, -146], [262, -157], [205, -186], [144, -199.6]];
  sides(foot, (a, b, dir, i) => {
    const L = len(a, b), street = dir === 's' || (dir === 'e' && L > 20), m = Math.max(1, Math.round(L / 23)), at = (t: number): P2 => g([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
    for (let j = 0; j < m; j++) { const qa = at(j / m), qb = at((j + 1) / m), x = L * j / m, gl = street || (i > 3 && i < 6) ? PANE.strip : PANE.none; mw.panel(qa, qb, -0.7, 13.4, gl, SKIN.black, green, bld, hash(i * 3 + j), x); mw.panel(qa, qb, 13.4, H - 3, gl, SKIN.black, green, bld, hash(i * 5 + j + 9), x); mw.panel(qa, qb, H - 3, H + 1, PANE.none, SKIN.black, green, bld, 0.5, x);
      if (street) { for (const t of [j / m, (j + 1) / m]) { const q = at(t); pl.box(q[0], q[1], 0, 1.3, H + 1, 1.3, k.ang, post); } } }
    if (street) mw.run([g(a), g(b)], [[0, 12.6], [0.5, 12.6], [0.5, 14.2], [0, 14.2]], SKIN.black, green, bld);
    const rl = k.B(F, 'railing'); rl.wall(g(a), g(b), H + 1.2, H + 4.6, 0, L / 3, 0, 1, post); rl.wall(g(b), g(a), H + 1.2, H + 4.6, 0, L / 3, 0, 1, post);
  });
  mw.run(foot.map(g), [[0, H], [0.6, H], [0.6, H + 1.1], [-0.8, H + 1.1], [-0.8, H]], SKIN.black, green, bld, true); k.B(F, 'roof', undefined, false).poly(foot.map(g), H + 0.1, K(0x8d8f8c), uv(48));
  // the bar on the terrace: a flat front to the street, its north side round
  const bar: P2[] = [[268, -190], [325, -190], ...Array.from({ length: 9 }, (_, i): P2 => { const t = i / 8 * Math.PI; return [296.5 + 28.5 * Math.cos(t), -172 + 13 * Math.sin(t)]; })]; sides(bar, (a, b) => mw.panel(g(a), g(b), H, H + 10, PANE.none, SKIN.black, green, bld, 0.5)); pl.poly(bar.map(g), H + 10, K(0x4a504c), uv(20));
  const txt = words('DRAFTKINGS\nSPORTSBOOK', '900 #px Arial, sans-serif', '#f2f2ee'); k.put(k.B(F, 'dk-sign', k.sign('dk', 17, 5.4, txt)), offs(g([342.4, -210]), g([342.4, -193]), 0.6), offs(g([342.4, -193]), g([342.4, -210]), -0.6), 11, 16.4);
  return H + 1;
}
