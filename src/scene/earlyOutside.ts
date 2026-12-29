import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { Adder } from './park';
import { copyOf } from './canvas';
import { QuadList, alphaMat, mat, sharedMat } from './park';
import { P2, Station, dist, lettered, ribbon } from './geom';
import { BOX_END, DEPTH, SHEFF, wing1 } from './earlyPlan';
import * as T from './textures';
import { sidewalkTex, paving } from './contextTextures';
import { Crowd } from './seating';

// The ground between the stand of 1914-22 and its streets, and the ways in. Early frame of parkEarly.ts: feet, origin at the
// old plate, +x east, +y north. Evidence, street by street: research/catalog/early-outside.md.
//
//   What is documented
//   - Open space, not dirt: a strip of nearly 60 ft along Clark and Seminary kept out of the park for shops that were never
//     built, and "an enormous space ... set aside for automobiles" (Selter, and The Building of Chicago's Wrigley Field, SABR).
//   - The main entrance at Clark and Addison (Shea, Wrigley Field).
//   - The Addison side on a game day of 1914, in one photograph (Chicago Daily News, Chicago History Museum; the copy at
//     rememberwrigleyfield.com, 450 px, research/img/rwf): rows of automobiles in the open ground behind the stand and a crowd
//     between them and the street, nothing fencing it off (context.ts); the ground storey closed by a wall with a row of openings
//     under the lower girders; at the curve a long white signboard on those girders, over two to three bays, a small white board
//     and a white booth with a window below it; no sign on the roof yet. The lettering cannot be read in the copy: left blank.
//   - A gate at the south end of the Sheffield wall: a taller pier beside the stuccoed building, then a braced timber frame
//     (Rigot panorama, April 1914, and the 1915 panorama, bottom left of both).
//   - A gate at the north-west corner: four square piers under light caps, three openings, braced leaves in two of them, a board
//     fence joining it to the stand; open automobiles parked just inside in 1915 (the same two panoramas).
//   - Upright iron pickets closing the end of the stand (LoC 2007663728, April 1914).
//   - Light, even ground behind the stand at its Sheffield end (Rigot panorama); a sidewalk outside (captions, May 1914).
//   What is assumed
//   - The surface: concrete at the corner and along the columns, rolled stone screenings elsewhere. In the 1914 photograph it is
//     hidden by cars and people.
//   - The main entrance's form: four open bays of the frame under the signboard, pickets like those at the stand's end on the
//     Clark and Seminary side, three plain booths where the photograph shows one. All held to 1922.
//   - The width of the north-west and Sheffield gates, within about 15 ft.
/** The bays of the frame that stand open as the main entrance: from station 8 to station 12, round the middle of the curve. */
const OPEN: [number, number] = [8, 12];

/** Upright iron pickets, 5 in apart, with a rail near the top and bottom; one tile is 8 ft by 8. */
export const picketTex = () => T.canvasTex('pickets-early', 256, 256, (c, w, h) => {
  c.clearRect(0, 0, w, h); c.fillStyle = '#23292a';
  for (let k = 0; k < 19; k++) { const x = (k + 0.5) * w / 19; c.fillRect(x - 2, 10, 4, h - 14); c.beginPath(); c.moveTo(x - 3.4, 12); c.lineTo(x, 0); c.lineTo(x + 3.4, 12); c.fill(); }
  c.fillRect(0, 26, w, 6); c.fillRect(0, h - 26, w, 6);
});
/** A plank leaf with a light diagonal brace each way, 10 ft wide by 8.5 high. */
const leafTex = () => T.canvasTex('leaf-early', 256, 218, (c, w, h) => {
  c.fillStyle = '#4c4a40'; c.fillRect(0, 0, w, h);
  for (let x = 0; x < w; x += 16) { c.fillStyle = `rgba(0,0,0,${0.05 + 0.12 * ((x * 7) % 5) / 5})`; c.fillRect(x, 0, 16, h); c.fillStyle = 'rgba(0,0,0,0.5)'; c.fillRect(x, 0, 1.5, h); }
  c.strokeStyle = '#a9a18d'; c.lineWidth = 12; for (const m of [0, w / 2]) { c.strokeRect(m + 6, 6, w / 2 - 12, h - 12); c.beginPath(); c.moveTo(m + 8, m ? 8 : h - 8); c.lineTo(m + w / 2 - 8, m ? h - 8 : 8); c.stroke(); }
});

/** The wall of the ground storey on the Addison side: boarded below, an opening with a thin upright in it above; 6.6 ft by 11.6. */
const lowWallTex = () => T.canvasTex('lowwall-early', 132, 232, (c, w, h) => {
  c.fillStyle = '#6a7067'; c.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 11) { c.fillStyle = `rgba(0,0,0,${0.04 + 0.1 * ((x * 5) % 7) / 7})`; c.fillRect(x, 0, 11, h); c.fillStyle = 'rgba(0,0,0,0.35)'; c.fillRect(x, 118, 1.5, h - 118); }
  c.fillStyle = '#171b1a'; c.fillRect(12, 16, w - 24, 98); c.fillStyle = '#868c80'; c.fillRect(w / 2 - 2, 16, 4, 98); c.fillRect(0, 8, w, 7); c.fillRect(0, 114, w, 8);
});

export function buildEarlyOutside(add: Adder, park: THREE.Object3D, st: Station[], year: number, brick: THREE.Material, cap: THREE.Material) {
  const F = 'gatesEarly', p3 = (x: number, y: number, h: number) => [x, h, -y];
  const conc = sharedMat('walkEarlyOut', () => { const t = copyOf(sidewalkTex(true)); t.wrapS = t.wrapT = THREE.RepeatWrapping; return mat({ map: t, color: 0xe6e1d4, roughness: 0.95 }); });
  const pickets = alphaMat('pickets-early', picketTex(), { roughness: 0.7, metalness: 0.2 });
  const board = sharedMat('fenceEarlyOut', () => mat({ map: T.plankTexture('#8d8676', 'fenceOut'), roughness: 0.95, side: THREE.DoubleSide }));
  const box = (x: number, y: number, w: number, d: number, h0: number, h1: number, m: THREE.Material, turn = 0) => { const b = add(F, new THREE.BoxGeometry(w, h1 - h0, d), m); b.position.set(x, (h0 + h1) / 2, -y); b.rotation.y = turn; return b; };
  /** A flat face from a to b, from h0 to h1; `s` feet of it to a tile. */
  const face = (q: QuadList, a: P2, b: P2, h0: number, h1: number, s: number, tall = h1 - h0) => q.quad(p3(a[0], a[1], h0), p3(b[0], b[1], h0), p3(b[0], b[1], h1), p3(a[0], a[1], h1), 0, dist(a, b) / s, 0, (h1 - h0) / tall);
  const out = (s: Station, d: number): P2 => { const D = dist(s.a, s.b); return [s.a[0] + (s.b[0] - s.a[0]) * d / D, s.a[1] + (s.b[1] - s.a[1]) * d / D]; };

  // ---- ground: a walk of 11 ft along the columns with the floor under the stand, and the corner paved out to the sidewalks
  add(F, ribbon(st, () => [[DEPTH + 11, -0.5], [DEPTH + 11, -0.02], [1, -0.02]], [20, 20], true), conc, { cast: false });
  const arc = st.slice(OPEN[0], OPEN[1] + 1).map(s => out(s, DEPTH + 10.9)), fan: P2[] = [[-268, -92], [-268, -143.6], [-225, -219.6], [-116, -219.6], ...arc.reverse()];
  const slab = (pts: P2[], h: number) => {
    const g = new THREE.ShapeGeometry(new THREE.Shape(pts.map(q => new THREE.Vector2(q[0], q[1])))); g.rotateX(-Math.PI / 2); g.translate(0, h, 0);
    const p = g.attributes.position, uv = new Float32Array(p.count * 2); for (let i = 0; i < p.count; i++) { uv[i * 2] = p.getX(i) / 20; uv[i * 2 + 1] = -p.getZ(i) / 20; } g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.computeVertexNormals();
    add(F, g, conc, { cast: false });
    const e = new QuadList(); pts.forEach((a, i) => face(e, a, pts[(i + 1) % pts.length], -0.5, h, 20)); add(F, e.build()!, conc, { cast: false });
  };
  slab(fan, -0.02);
  // in front of the Sheffield gates, paved across the grass to the curb
  slab([[SHEFF + 1.4, -104], [SHEFF + 19, -104], [SHEFF + 19, -91], [SHEFF + 1.4, -91]], 0.03);
  if (year === 1914) slab([[SHEFF + 1.8, 154], [SHEFF + 19, 154], [SHEFF + 19, 170], [SHEFF + 1.8, 170]], 0.03);

  // ---- the ground storey: pickets between the columns, open at the corner, where the leaves stand folded in
  {
    const q = new QuadList(), wall = new QuadList(), D = DEPTH - 1.4;
    for (let i = 0; i < st.length - 1; i++) {
      const a = out(st[i], D), b = out(st[i + 1], D);
      if (i >= OPEN[0] && i < OPEN[1]) { for (const s of [st[i], st[i + 1]]) face(q, out(s, D), out(s, D - 11), 0, 8, 8); continue; }
      if (i >= st.length - 3) { if (i === st.length - 3) face(wall, a, wing1(211.4, D), 0, 11.6, 6.6); continue; } // the stuccoed building stands in the last bay and a half
      if (i >= OPEN[1]) face(wall, a, b, 0, 11.6, 6.6); else face(q, a, b, 0, 8, 8);
    }
    const e = st[0]; face(q, out(e, 6), out(e, D), 0, 8, 8); // the third-base end (LoC 2007663728)
    face(q, wing1(BOX_END, 0.6), wing1(BOX_END, 32), 0, 13.4, 8); // and tall ones at the end of the front boxes toward Sheffield (Rigot; the same)
    add(F, q.build()!, pickets, { cast: false }); add(F, wall.build()!, sharedMat('lowWallEarly', () => mat({ map: lowWallTex(), roughness: 0.95, side: THREE.DoubleSide })));
    // the signboard on the lower girders over the entrance, about 6.5 ft high, and the small board under it
    const sign = sharedMat('signEarlyOut', () => mat({ color: 0xe9e6db, roughness: 0.9, side: THREE.DoubleSide })), sg = st.slice(OPEN[0], OPEN[0] + 3), edge = sharedMat('signEdgeEarly', () => mat({ color: 0x3a3f3a, roughness: 0.9, side: THREE.DoubleSide }));
    add(F, lettered(ribbon(sg, () => [[DEPTH - 0.6, 13], [DEPTH - 0.6, 19.5]], [16, 6.5])), sign); add(F, ribbon(sg, () => [[DEPTH - 0.9, 12.7], [DEPTH - 0.9, 19.8], [DEPTH - 0.5, 19.8], [DEPTH - 0.5, 19.5]], [16, 7]), edge);
    const s0 = out(st[9], DEPTH - 0.5), s1 = out(st[10], DEPTH - 0.5), L = dist(s0, s1), k0 = 0.5 - 4 / L, k1 = 0.5 + 4 / L, small = new QuadList(), on = (k: number): P2 => [s0[0] + (s1[0] - s0[0]) * k, s0[1] + (s1[1] - s0[1]) * k]; face(small, on(k0), on(k1), 9.6, 11.2, 8); add(F, small.build()!, sign);
  }
  // ticket booths: 5 by 5 ft, boarded, a low roof, a window to the street with a shelf under it
  const wood = sharedMat('boothEarly2', () => mat({ map: T.plankTexture('#e6e2d6', 'booth2'), roughness: 0.9, side: THREE.DoubleSide })), roof = sharedMat('boothRoofEarly', () => mat({ color: 0x4a453d, roughness: 0.95 })), dark = sharedMat('dark', () => mat({ color: 0x15181a, roughness: 1 }));
  const folk = new Crowd(year); let h = year * 0.31;
  const man = (x: number, y: number, to: P2, lift = 0) => folk.add(x, 2.93 + lift, -y, Math.atan2(to[0], -to[1]), h += 0.618, true, 0);
  for (const i of [9, 10, 11]) {
    const s = st[i], c = out(s, DEPTH + 13), o = out(s, DEPTH + 14), n: P2 = [o[0] - c[0], o[1] - c[1]], t: P2 = [-n[1], n[0]], at = (u: number, v: number): P2 => [c[0] + t[0] * u + n[0] * v, c[1] + t[1] * u + n[1] * v];
    const w = new QuadList(), side = (a: P2, b: P2, h0: number, h1: number) => face(w, a, b, h0, h1, 8, 8), W = 2.5;
    side(at(-W, W), at(W, W), 0, 3.4); side(at(-W, W), at(W, W), 6.4, 7.8); side(at(-W, W), at(-1.5, W), 3.4, 6.4); side(at(1.5, W), at(W, W), 3.4, 6.4);
    side(at(W, W), at(W, -W), 0, 7.8); side(at(W, -W), at(-W, -W), 0, 7.8); side(at(-W, -W), at(-W, W), 0, 7.8); add(F, w.build()!, wood);
    const turn = Math.atan2(n[1], n[0]) - Math.PI / 2, shelf = at(0, W + 0.35); box(shelf[0], shelf[1], 3.6, 0.9, 3.25, 3.4, wood, turn);
    const g = new THREE.ConeGeometry(4.4, 1.7, 4, 1); g.rotateY(Math.PI / 4); const r = add(F, g, roof); r.position.set(c[0], 8.6, -c[1]); r.rotation.y = turn;
    const back = at(0, -W + 0.12); box(back[0], back[1], 4.6, 0.05, 0, 7.6, dark, turn);
    man(...at(0.2, 0.6), n); // the seller
    man(...at(0, W + 1.9), [-n[0], -n[1]]); if (i !== 10) man(...at(1.3, W + 4.6), [-n[0] - t[0] * 0.4, -n[1] - t[1] * 0.4]);
  }
  // a man taking tickets in each open bay, and a few people about the forecourt
  for (let i = OPEN[0]; i < OPEN[1]; i++) { if (i === 10) continue; const a = out(st[i], DEPTH - 2), b = out(st[i + 1], DEPTH - 2), a2 = out(st[i], DEPTH), n: P2 = [a2[0] - a[0], a2[1] - a[1]]; man(a[0] * 0.55 + b[0] * 0.45, a[1] * 0.55 + b[1] * 0.45, n); }
  for (const [x, y, dx, dy] of [[-188, -112, 1, 0.4], [-184.6, -110.8, -1, -0.5], [-186.8, -108.4, 0.1, -1], [-136, -190, 0.4, 1], [-133, -188, -0.7, 0.8], [-222, -128, 1, -0.2], [-96, -186, -1, 0.3], [-93, -184.5, -0.9, -0.6], [-236, -196, 0.7, 0.7]]) man(x + 24, y, [dx, dy]);

  // ---- the gate at the south end of the Sheffield wall
  const post = (x: number, y: number, w: number, top: number) => { box(x, y, w, w, 0, top, brick); box(x, y, w + 0.6, w + 0.6, top, top + 0.7, cap); };
  {
    const yP = -87, x = SHEFF + 0.65; post(x, yP, 3, 13);
    add(F, ribbon([{ a: [SHEFF, -64], b: [SHEFF + 1.3, -64], t: 0 }, { a: [SHEFF, yP], b: [SHEFF + 1.3, yP], t: 1 }], () => [[0, 0], [0, 10.5], [1.3, 10.5], [1.3, 0]], [8, 8]), brick);
    const lf = sharedMat('leafEarlyOut', () => mat({ map: leafTex(), roughness: 0.95, side: THREE.DoubleSide })), l = new QuadList();
    face(l, [x, -88.5], [x + 5.6, -93.4], 0.2, 8.7, 10); // one leaf stands open
    face(l, [x, -96.2], [x, -103.6], 0.2, 8.7, 10); add(F, l.build()!, lf);
    box(x, -96.1, 0.9, 16.4, 9.6, 10.5, board); box(x, -104, 0.9, 0.9, 0, 10.5, board);
    const r = new QuadList(); face(r, [x, -104.2], wing1(254.4, DEPTH + 2), 0, 9, 14); add(F, r.build()!, board);
    man(SHEFF + 3, -94.6, [1, -0.3]);
  }
  // ---- the north-west gate, in line with the fence: vehicles and teams
  {
    const xs = [-61, -73.5, -86, -98.5], y = 277, l = new QuadList(), lf = sharedMat('leafEarlyOut', () => mat({ map: leafTex(), roughness: 0.95, side: THREE.DoubleSide }));
    for (const x of xs) post(x, y, 2.3, 10.4);
    face(l, [xs[1] - 1.1, y], [xs[2] + 1.1, y], 0.2, 8.7, 10); face(l, [xs[2] - 1.1, y], [xs[3] + 1.1, y], 0.2, 8.7, 10); add(F, l.build()!, lf); // two shut, the first open
    const o = new QuadList(); face(o, [xs[0] - 1.1, y], [xs[0] - 2.5, y - 9.6], 0.2, 8.7, 10); add(F, o.build()!, lf);
    const q = new QuadList(); face(q, [xs[3], y], st[0].b, 0, 8, 14); if (year >= 1915) face(q, [xs[0], y], [-58, 327], 0, 8, 14); add(F, q.build()!, board);
    man(-66, 280, [-0.2, 1]);
  }
  // ---- 1916: the bear cub "Joa" lived "in a cage stationed directly outside the park on Addison Street" (SABR ballpark
  // biography). Its size, its bars and its place along the street are assumptions.
  if (year === 1916) {
    const cx = 84, cy = -205, iron = sharedMat('cageEarly', () => mat({ color: 0x2b2f30, roughness: 0.6, metalness: 0.5 })), bars: THREE.BufferGeometry[] = [], W = 5, D = 3.5, H = 6;
    const bar = (x: number, z: number) => { const g = new THREE.CylinderGeometry(0.05, 0.05, H, 5); g.translate(x, 1 + H / 2, z); bars.push(g); };
    for (let x = -W; x <= W + 0.01; x += 0.5) { bar(x, -D); bar(x, D); } for (let z = -D + 0.5; z < D; z += 0.5) { bar(-W, z); bar(W, z); }
    for (const y of [1, 1 + H]) for (const [w, d, x, z] of [[2 * W, 0.15, 0, -D], [2 * W, 0.15, 0, D], [0.15, 2 * D, -W, 0], [0.15, 2 * D, W, 0]]) { const g = new THREE.BoxGeometry(w, 0.15, d); g.translate(x, y, z); bars.push(g); }
    const cage = add(F, mergeGeometries(bars.map(g => g.toNonIndexed()))!, iron); cage.position.set(cx, 0, -cy); box(cx, cy, 2 * W + 0.4, 2 * D + 0.4, 0, 1, board); box(cx, cy, 2 * W + 1.2, 2 * D + 1.2, 1 + H, 1.3 + H, roof);
    const fur = sharedMat('bearEarly', () => mat({ color: 0x1b1613, roughness: 1 })), tan = sharedMat('bearNose', () => mat({ color: 0x7a5a3c, roughness: 0.9 })), ball = (r: number[], p: number[], m = fur, tilt = 0) => { const g = new THREE.SphereGeometry(1, 16, 12); g.scale(r[0], r[1], r[2]); g.rotateX(tilt); const b = add(F, g, m); b.position.set(cx + p[0], 1 + p[1], -cy + p[2]); };
    ball([0.62, 0.62, 0.95], [0.4, 1.35, 0.2], fur, 0.12); ball([0.55, 0.58, 0.5], [0.4, 1.5, 0.95]); ball([0.4, 0.38, 0.4], [0.4, 1.85, 1.5]); ball([0.17, 0.15, 0.26], [0.4, 1.76, 1.86], tan); ball([0.06, 0.05, 0.05], [0.4, 1.82, 2.11]);
    for (const s of [-1, 1]) { ball([0.12, 0.13, 0.06], [0.4 + s * 0.27, 2.2, 1.42]); ball([0.17, 0.62, 0.2], [0.4 + s * 0.33, 0.6, 0.95]); ball([0.2, 0.6, 0.24], [0.4 + s * 0.36, 0.58, -0.45]); ball([0.17, 0.09, 0.26], [0.4 + s * 0.33, 0.09, 1.08]); }
    for (const [x, d] of [[-4, 0.5], [-1.4, 0.1], [2.2, -0.2], [5.6, -0.6]]) man(cx + x, cy - D - 4 - Math.abs(d), [d * 0.5, 1]);
  }
  folk.flush(park, F);
}
/** What the ground of the block is, apart from the paving above (context.ts): light, even, rolled. */
export const screenings = () => paving('screenings');
