import * as THREE from 'three';
import { registerCache } from './cache';
import { DAY } from './daylight';
import type { P2 } from './geom';
import { pointInPoly } from './geom';
import { BLOCKED } from './plazaGround';
import type { GB } from './props';

// What stands and who gathers on Gallagher Way on a game day. Places are grid feet, read by eye from the lawn's own edges in the
// photograph from over the hotel (good to about 10 ft near the lawn's south side, 20 ft at the tents):
//  - 2022, from over the hotel (research/img/1988-2025/Wrigley_Field_NE_(Gallagher_Way_1).jpg): high bar tables along the lawn's south
//    edge, a row of brown picnic tables behind them, a dark strip of paving with water jets where a child in swimming trunks plays,
//    a white tent near the lawn's north-east corner; about a hundred people, most of them in one knot south-east of the lawn, some
//    round the tent and at the tables, ten or so on the grass;
//  - 28 September 2024, from the lawn (research/img/p2/facade-new/2024_west-north-end-sandberg_54288845405.jpg): cornhole boards of
//    pale wood on the grass and children playing between them, two white tents and one striped blue and black toward the park,
//    round tables with folding chairs under shut navy umbrellas, a red cooler; about ninety people in the picture;
//  - summer 2018, no game on (2018_plaza-office-banks-statue_42488187655.jpg): people strolling, a few dozen by the terrace.
// 2018-21 have the 2018 people and nothing set out, as nothing else is photographed; 2020 has nobody (no fans were let in). The 2022
// tables are held to 2025, the 2024 things to 2025. How many come, and that a third of them stay on through the game, is made up.

/** A person on the plaza: grid place, the way they face (grid east, north), 0 on their feet or the height of their seat, size (a child under 1), whether they stay all day. */
export interface Loiterer { at: P2; to: P2; seat: number; k: number; stays: boolean }
const hash = (x: number) => { const s = Math.sin(x * 127.1 + 3.7) * 43758.5453; return s - Math.floor(s); };

/** The high tables stand north of the splash pad and the brown picnic tables on its north edge, café tables round the terrace west of them (June 2022,
 *  research/img/p2/zachary/2022_Hotel_Zachary_Chicago.jpg, flattened to a plan). LEAN and PLEAN turn their long sides from grid east. */
const LEAN = 1.885, PLEAN = 1.78, BARS: P2[] = [[-310.7, 101], [-303.4, 101.7], [-295, 103.5], [-285.1, 105.7]];
const PICNIC: P2[] = [[-306.4, 70], [-294, 74], [-281.6, 75.8], [-272.5, 76]];
const CAFE: P2[] = [[-347, 106], [-333, 107], [-357, 125], [-353, 118], [-351, 112]];
const ROUND: P2[] = [[-250, 146], [-243, 157], [-254, 134], [-244, 137]];
const JETS: P2[] = [[-308.9, 61.2], [-307.4, 58.2], [-305.7, 55.4], [-304.1, 52.3], [-303.4, 60.1], [-302.0, 57.1], [-300.7, 64.9], [-299.3, 61.6], [-298.1, 58.6], [-296.9, 55.4], [-296.4, 66.2], [-295.2, 63.0], [-294.1, 59.7], [-293.1, 56.8], [-292.1, 67.0], [-291.1, 64.2], [-290.1, 60.8], [-289.4, 57.9], [-287.6, 68.4], [-286.9, 65.3], [-286.1, 61.9], [-285.3, 58.6], [-283.1, 69.3], [-282.6, 66.0], [-282.1, 62.7], [-281.6, 59.5], [-278.7, 70.0], [-277.5, 59.9], [-274.1, 70.2], [-273.9, 66.9], [-273.7, 63.6], [-273.4, 60.3], [-269.4, 70.4], [-269.4, 67.1], [-269.4, 63.6], [-269.4, 60.3]]; // read in the same plan
/** A place x along and z across something turned by a. */
const spun = (e: number, n: number, x: number, z: number, a: number): P2 => [e + x * Math.cos(a) - z * Math.sin(a), n + x * Math.sin(a) + z * Math.cos(a)];
const BOARDS: [P2, P2][] = [[[-338, 158], [-316, 162]], [[-334, 173], [-311, 176]], [[-300, 156], [-279, 160]]];

const hold = registerCache(new Map<string, THREE.Material>());
/** Water thrown up in thin jets, rising and falling by turns. */
function water(): THREE.Material {
  let m = hold.get('jets') as THREE.MeshStandardMaterial | undefined; if (m) return m;
  m = new THREE.MeshStandardMaterial({ color: 0xe8f2f6, roughness: 0.15, transparent: true, opacity: 0.5, depthWrite: false, side: THREE.DoubleSide }); const t = { value: 0 }; m.userData.t = t;
  m.onBeforeCompile = sh => {
    sh.uniforms.jt = t; sh.uniforms.jn = DAY.night;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float jt; varying vec2 vJ;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        { float s = instanceMatrix[3].x * 0.37 + instanceMatrix[3].z * 0.21, up = 0.35 + 0.65 * pow(0.5 + 0.5 * sin(jt * 0.8 + s), 0.7); vJ = vec2(position.y / 3.2, atan(position.z, position.x)); transformed.y *= up; transformed.xz *= 1.0 + 0.25 * sin(position.y * 5.0 - jt * 9.0 + s); }`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float jt; varying vec2 vJ;')
      .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.a *= (0.45 + 0.55 * sin(vJ.y * 5.0 + vJ.x * 17.0 - jt * 14.0)) * (1.0 - 0.6 * vJ.x);');
  };
  m.customProgramCacheKey = () => 'jets-v1'; hold.set('jets', m); return m;
}

export interface PlazaOpts { year: number; B: (feat: string, key: string, m?: THREE.Material, cast?: boolean) => GB; at: (e: number, n: number) => P2; ground: number; put: (o: THREE.Object3D) => void; ticks: ((t: number, dt: number) => void)[] }
/** The tables, tents, boards and jets. */
export function plazaThings(o: PlazaOpts) {
  if (o.year < 2022) return;
  const F = 'gallagher', pl = o.B(F, 'plain'), K = (h: number) => new THREE.Color(h), Y = o.ground, GE = -0.0843;
  /** A box at grid (e, n), its long side turned `a` from grid east. */
  const box = (e: number, n: number, y: number, w: number, h: number, d: number, k: number, a = 0) => { const q = o.at(e, n); pl.box(q[0], q[1], Y + y, w, h, d, GE + a, K(k)); };
  const tube = (e: number, n: number, y: number, r0: number, r1: number, h: number, k: number, seg = 10) => { const q = o.at(e, n), g = new THREE.CylinderGeometry(r1, r0, h, seg); g.translate(q[0], Y + y + h / 2, -q[1]); pl.add(g, K(k)); };
  for (const [e, n] of BARS) { const leg = (x: number, z: number, y: number, w: number, h: number, d: number) => { const q = spun(e, n, x, z, LEAN); box(q[0], q[1], y, w, h, d, 0x2c2a29, LEAN); }; for (let i = 0; i < 5; i++) { const q = spun(e, n, 0, -1 + i * 0.5, LEAN); box(q[0], q[1], 3.46, 6.8, 0.14, 0.45, i % 2 ? 0x6a4a3a : 0x5d4033, LEAN); } for (const s of [-3, 3]) { leg(s, -0.95, 0, 0.12, 3.46, 0.12); leg(s, 0.95, 0, 0.12, 3.46, 0.12); leg(s, 0, 0.5, 0.08, 0.08, 1.9); } }
  for (const [e, n] of PICNIC) { const at = (x: number, z: number, y: number, w: number, h: number, d: number, k: number) => { const q = spun(e, n, x, z, PLEAN); box(q[0], q[1], y, w, h, d, k, PLEAN); }; for (let i = 0; i < 5; i++) at(0, -1 + i * 0.5, 2.4, 6, 0.12, 0.44, i % 2 ? 0x5b3a31 : 0x664238); for (const s of [-1, 1]) { at(0, s * 2.25, 1.38, 6, 0.12, 0.9, 0x5f3d34); for (const t of [-2.2, 2.2]) at(t, s * 1.1, 0, 0.2, 2.4, 0.2, 0x4a3029); } for (const t of [-2.2, 2.2]) at(t, 0, 1.2, 0.2, 0.2, 5, 0x4a3029); }
  /** A round table on a post with four chairs. */
  const cafe = (e: number, n: number, k: number) => { tube(e, n, 2.3, 1.5, 1.5, 0.12, k, 18); tube(e, n, 0, 0.9, 0.9, 0.12, 0x232324, 14); tube(e, n, 0, 0.09, 0.09, 2.3, 0x3a3a3c, 6); for (let j = 0; j < 4; j++) { const a = j * Math.PI / 2 + 0.5, x = Math.cos(a), z = Math.sin(a); box(e + x * 2.5, n + z * 2.5, 1.42, 1.3, 0.1, 1.3, k, a); box(e + x * 3.15, n + z * 3.15, 1.5, 0.08, 1.4, 1.3, k, a); for (const s of [-0.5, 0.5]) box(e + x * 2.5 - z * s, n + z * 2.5 + x * s, 0, 1.2, 1.4, 0.07, k, a); } };
  for (const [e, n] of CAFE) cafe(e, n, 0x4a382e);
  /** A tent ten feet square on four legs, its roof coming to a point; striped when given two colours. */
  const tent = (e: number, n: number, k1: number, k2 = k1) => {
    const N = k1 === k2 ? 1 : 7, H = 7.6, top = 11.4, cn: P2[] = [[-5, -5], [5, -5], [5, 5], [-5, 5]], P = (q: P2, y: number) => { const c = o.at(e + q[0], n + q[1]); return [c[0], Y + y, -c[1]]; };
    cn.forEach((a, i) => {
      const b = cn[(i + 1) % 4], mx = (t: number): P2 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; box(e + a[0] * 0.97, n + a[1] * 0.97, 0, 0.16, H, 0.16, 0xc9cbcd);
      for (let j = 0; j < N; j++) { const p = mx(j / N), q = mx((j + 1) / N), k = K(j % 2 ? k2 : k1); pl.quad(P(p, H), P(q, H), P([0.02 * p[0], 0.02 * p[1]], top), P([0.02 * q[0], 0.02 * q[1]], top), [0, 0, 0.1, 0.1], k); pl.quad(P(p, H - 0.95), P(q, H - 0.95), P(p, H), P(q, H), [0, 0, 0.1, 0.1], k); }
    });
    box(e, n - 3.2, 2.35, 6, 0.12, 2.4, 0xd8d6d0); for (const s of [-2.7, 2.7]) box(e + s, n - 3.2, 0, 0.1, 2.4, 1.8, 0x73777a);
  };
  tent(-253, 209, 0xf1f1ee);
  // a dark red trailer with a pale hatch in the wall's shade, and blue bins behind the deck (aerial-clark-addison-2022.jpg, 17 June 2022; the
  // one day it is seen, so 2022 only; its lettering is not readable and is left out)
  if (o.year === 2022) {
    box(-243, 160.5, 1.3, 8, 7.4, 13.5, 0x7a1d1f, 0.05); box(-243, 160.5, 8.7, 8.3, 0.35, 13.8, 0x8f958c, 0.05); box(-243, 160.5, 0.5, 6.6, 0.8, 12.5, 0x1d1d1e, 0.05);
    box(-245.4, 153.7, 2.6, 2.6, 5, 0.12, 0xd9d6cf, 0.05); box(-241.4, 153.7, 4.4, 3.4, 2.8, 0.12, 0x191a1c, 0.05); for (const s of [-4, 4]) for (const n of [156.5, 164]) box(-243 + s * 0.93, n, 0, 0.7, 2.2, 2.2, 0x141414);
    for (const e of [-219.6, -214.6]) { box(e, 234, 0.4, 4.6, 4.4, 5.4, 0x2b6da8); box(e, 234, 4.8, 4.8, 0.2, 5.6, 0x3f86bf); }
  }
  // the jets of the splash pad (its paving is in plazaGround.ts)
  { for (const q of JETS) box(q[0], q[1], 0.03, 0.8, 0.03, 0.8, 0x7e8488); // steel gratings
    const g = new THREE.CylinderGeometry(0.05, 0.11, 3.2, 8, 8, true); g.translate(0, 1.6, 0); const jets = new THREE.InstancedMesh(g, water(), JETS.length), M = new THREE.Matrix4(); JETS.forEach((q, i) => { const p = o.at(q[0], q[1]); jets.setMatrixAt(i, M.makeTranslation(p[0], Y + 0.05, -p[1])); }); jets.userData.feature = F; jets.frustumCulled = false; o.put(jets);
    const u = (water() as THREE.MeshStandardMaterial).userData.t as { value: number }; o.ticks.push(t => { u.value = t % 3600; }); }
  if (o.year < 2024) return;
  tent(-243, 193, 0xf1f1ee); tent(-249, 122, 0x2a62b4, 0x1a2036); box(-236, 131, 0, 3.4, 1.5, 1.7, 0xc0242c); box(-236, 131, 1.5, 3.5, 0.2, 1.8, 0xe6e4df);
  // by Toyota's container, a white tent and a purple one beyond it toward Clark (2024_west-from-clark_54299887611.jpg, 2024_west-plaza-paving_8489.jpg)
  tent(-249, 9, 0xf1f1ee); tent(-263, 6, 0x4f438c);
  for (const [e, n] of ROUND) { cafe(e, n, 0x2b2b2c); tube(e, n, 2.3, 0.09, 0.09, 7.1, 0x3a3a3c, 6); tube(e, n, 5.1, 0.42, 0.16, 4, 0x1d2440, 8); }
  // the boards: four feet by two, the far end a foot high, a hole near it; a few bags
  for (const [a, b] of BOARDS) for (const [p, q] of [[a, b], [b, a]]) {
    const d = Math.atan2(q[1] - p[1], q[0] - p[0]), c = Math.cos(d), s = Math.sin(d), P = (x: number, z: number, y: number) => { const g = o.at(p[0] - c * x - s * z, p[1] - s * x + c * z); return [g[0], Y + y, -g[1]]; }, wood = K(0xcfa468), edge = K(0xa87f4a);
    pl.quad(P(-2, 1, 0.32), P(-2, -1, 0.32), P(2, 1, 1.02), P(2, -1, 1.02), [0, 0, 0.3, 0.6], wood); for (const z of [-1, 1]) pl.quad(P(-2, z, 0), P(2, z, 0), P(-2, z, 0.32), P(2, z, 1.02), [0, 0, 0.3, 0.1], edge); pl.quad(P(2, 1, 0), P(2, -1, 0), P(2, 1, 1.02), P(2, -1, 1.02), [0, 0, 0.1, 0.1], edge);
    const h = new THREE.CircleGeometry(0.25, 14), at = P(1.25, 0, 0.905); h.rotateX(-Math.PI / 2 + 0.0); h.translate(at[0], at[1], at[2]); pl.add(h, K(0x1c1a16));
    for (let i = 0; i < 3; i++) { const z = hash(p[0] + i * 3.1) * 3 - 1.5, x = -3.5 + hash(p[1] + i * 1.7) * 4.5, on = Math.abs(z) < 0.8 && x > -1.7, g = P(x, z, on ? 0.36 + (x + 2) * 0.175 : 0.02); pl.box(g[0], -g[2], g[1], 0.5, 0.12, 0.5, d + i, K(i % 2 ? 0x2f4fa8 : 0xb5262d)); }
  }
}

/** The people; `full` is how full the park is, 0 to 1. */
export function plazaPeople(year: number, full: number, coarse: boolean): Loiterer[] {
  const out: Loiterer[] = []; if (year < 2018 || year === 2020) return out; let s = year * 1.37; const r = () => hash(s += 0.619), much = (0.35 + 0.65 * full) * (coarse ? 0.5 : 1);
  const add = (at: P2, to: P2, seat = 0, k = 1, stay = 0.34) => { if (r() < much && !BLOCKED.some(b => pointInPoly(at, b))) out.push({ at, to, seat, k, stays: r() < stay }); };
  /** n people in a ring round a place, facing in, a little out of line. */
  const knot = (e: number, n: number, m: number, kids = 0) => { const R = 1.5 + m * 0.33, a0 = r() * 6.28; for (let i = 0; i < m; i++) { const a = a0 + (i + 0.4 * (r() - 0.5)) * 6.28 / m, d = R * (0.85 + 0.3 * r()); add([e + d * Math.cos(a), n + d * Math.sin(a)], [-Math.cos(a) + 0.5 * (r() - 0.5), -Math.sin(a) + 0.5 * (r() - 0.5)], 0, r() < kids ? 0.62 + 0.2 * r() : 1); } };
  for (let i = 0; i < 9; i++) knot(-374 + i * 13.5 + 5 * r(), 222 + 5 * r(), 2 + Math.floor(3 * r()), 0.15); // by the terrace (2018)
  // people crossing the paving between the marquee corner and the lawn in the middle of the day, about thirty in 42488187655 (summer 2018),
  // singly and in twos and threes, most of them going up or down the plaza; taken to be so in the other years
  // nobody stands between that photograph's camera and Banks, whom it shows whole
  const eye: P2 = [-206.7, -151.9], way: P2 = [-51.9 / 126.1, 114.9 / 126.1], inSight = (q: P2) => { const x = q[0] - eye[0], y = q[1] - eye[1], d = x * way[0] + y * way[1]; return d < 132 && Math.abs(x * way[1] - y * way[0]) < 2 + 0.05 * d; };
  for (let i = 0; i < 17; i++) { const n = -95 + 155 * r(), e = -262 + 34 * r() - 0.14 * (n + 40), up = r() < 0.5 ? 1 : -1, m = 1 + Math.floor(2.4 * r()), t: P2 = [up * (0.25 * r() - 0.3), up];
    for (let j = 0; j < m; j++) { const at: P2 = [e + j * 2.3, n + 0.9 * (r() - 0.5)]; if (!inSight(at) && !BLOCKED.some(b => pointInPoly(at, b)) && r() < (coarse ? 0.5 : 1)) out.push({ at, to: t, seat: 0, k: j && r() < 0.2 ? 0.6 + 0.2 * r() : 1, stays: true }); } }
  if (year < 2022) { for (let i = 0; i < 6; i++) knot(-330 + 78 * r(), 95 + 40 * r(), 2 + Math.floor(3 * r()), 0.2); return out; }
  // the knot along the lawn's south-east side, already about seventy strong at 10:55 (first pitch taken as 1:20, not checked), and people in twos and
  // threes up the lawn's east side between it and the tent (aerial-clark-addison-2022.jpg, 17 June 2022)
  for (let i = 0; i < 84; i++) { const t = r(), w = (r() + r() - 1) * 13; add([-281 + 29 * t + 0.16 * w, 114 - 1.5 * t + w], r() < 0.6 ? [0.8, 0.5 - r()] : [r() - 0.5, r() - 0.5], 0, r() < 0.12 ? 0.7 : 1, 0.8); }
  for (let i = 0; i < 11; i++) knot(-262 + 13 * r() - 0.06 * i, 132 + 6.5 * i, 2 + Math.floor(3 * r()), 0.2);
  for (let i = 0; i < 11; i++) add([-259 + 13 * r(), 201 + 14 * r()], [r() - 0.3, r() - 0.5]); knot(-246, 182, 4, 0.3); knot(-255, 224, 5); knot(-232, 222, 4);
  for (const [e, n] of PICNIC) for (const z of [-1, 1]) for (const x of [-1.8, 0, 1.8]) if (r() < 0.42) add(spun(e, n, x, z * 2.25, PLEAN), [z * Math.sin(PLEAN), -z * Math.cos(PLEAN)], 1.5, r() < 0.2 ? 0.75 : 1);
  for (const [e, n] of BARS) for (const z of [-1, 1]) for (const x of [-1.6, 1.4]) if (r() < 0.45) add(spun(e, n, x, z * 2.2, LEAN), [z * Math.sin(LEAN) + 0.2 * (r() - 0.5), -z * Math.cos(LEAN)]);
  for (const [e, n] of CAFE) for (let j = 0; j < 4; j++) { const a = j * Math.PI / 2 + 0.5; if (r() < 0.5) add([e + 2.5 * Math.cos(a), n + 2.5 * Math.sin(a)], [-Math.cos(a), -Math.sin(a)], 1.52, 1); }
  for (let i = 0; i < 3; i++) add([-300 + 28 * r(), 61 + 9 * r()], [r() - 0.5, r() - 0.5], 0, 0.6 + 0.12 * r()); // children in the water
  for (let i = 0; i < 9; i++) add([-354 + 86 * r(), 140 + 64 * r()], [r() - 0.5, r() - 0.5], 0, r() < 0.4 ? 0.65 + 0.15 * r() : 1);
  if (year < 2024) return out;
  for (const [a, b] of BOARDS) for (const [p, q] of [[a, b], [b, a]]) { const d = Math.hypot(q[0] - p[0], q[1] - p[1]), t: P2 = [(q[0] - p[0]) / d, (q[1] - p[1]) / d]; for (const z of [-2.4, 2.4]) if (r() < 0.85) add([p[0] - t[1] * z, p[1] + t[0] * z], t, 0, r() < 0.45 ? 0.64 + 0.2 * r() : 1); } // at the boards
  for (const [e, n] of ROUND) for (let j = 0; j < 4; j++) { const a = j * Math.PI / 2 + 0.5; if (r() < 0.8) add([e + 2.5 * Math.cos(a), n + 2.5 * Math.sin(a)], [-Math.cos(a), -Math.sin(a)], 1.52, r() < 0.15 ? 0.75 : 1); }
  for (let i = 0; i < 7; i++) knot(-354 + 84 * r(), 150 + 54 * r(), 2 + Math.floor(3 * r()), 0.4); for (let i = 0; i < 9; i++) add([-250 + 13 * r(), 114 + 15 * r()], [r() - 0.3, r() - 0.5]); knot(-233, 150, 5, 0.2); knot(-232, 172, 5, 0.2);
  return out;
}
