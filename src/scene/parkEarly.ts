import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { P2, Station, V, dist, flatPoly, ribbon } from './geom';
import * as T from './textures';
import { Adder, ParkOpts, QuadList, alphaMat, bank, brickMat, concreteMat, diamond, fixFacadeUV, mat, plankMat, sharedMat, steelMat } from './park';
import { Crowd, buildSeating } from './seating';

// ---------------------------------------------------------------------------------------------
// Weeghman Park / Cubs Park, 1914-1922.
//
// Before the winter of 1922-23 the diamond was square to the street grid and home plate stood about
// 60 ft east of where it is now. This file works in that park's own coordinates (feet; origin at the
// old plate, +x along the right-field line = street east, +y along the left-field line = street
// north) and the finished group is placed in today's frame with EARLY_FRAME.
//
// Fixed points: the Sheffield wall 298 ft down the right-field line (Selter); the Waveland property
// line and the seminary buildings from the 1894 Sanborn sheet; a 100-ft-deep single-deck stand
// 62 ft behind the plate (contract description and Selter). Fence positions between those are
// estimates and are tagged that way in the feature registry.
// ---------------------------------------------------------------------------------------------

/** Old home plate in today's field coordinates, and the rotation of the old diamond (street grid) about it. */
export const EARLY_FRAME = { o: [66, -4] as P2, rot: -Math.asin(0.0842) };
/** Today's field coordinates -> three.js transform for anything built in old-park coordinates. */
export function placeEarly(g: THREE.Object3D) { g.position.set(EARLY_FRAME.o[0], 0, -EARLY_FRAME.o[1]); g.rotation.y = EARLY_FRAME.rot; }

const SHEFF = 298, WAVE = 364, FRONT = 58, DEPTH = 100;

function standStations(): Station[] {
  const pts: [P2, P2][] = [];
  for (let i = 0; i <= 8; i++) { const y = 270 - (230 * i) / 8; pts.push([[-FRONT, y], [-FRONT - DEPTH, y]]); }
  for (let i = 1; i < 10; i++) { const a = Math.PI + (Math.PI / 2) * (i / 10); pts.push([[40 + 98 * Math.cos(a), 40 + 98 * Math.sin(a)], [40 + 198 * Math.cos(a), 40 + 198 * Math.sin(a)]]); }
  for (let i = 0; i <= 8; i++) { const x = 40 + (245 * i) / 8; pts.push([[x, -FRONT], [x, -FRONT - DEPTH]]); }
  return pts.map((p, i) => ({ a: p[0], b: p[1], t: i / (pts.length - 1) }));
}

/** Outfield boundary, left-field side round to the Sheffield wall at the right-field line. */
function fence(year: number): P2[] {
  if (year === 1914) // board fence in front of the seminary buildings; jury-box bleachers against the Sheffield wall
    return [[-FRONT, 302], [-24, 303], [41, 304], [75, 334], [150, 327], [SHEFF, 322], [SHEFF, 252], [SHEFF - 36, 252], [SHEFF - 36, 132], [SHEFF, 132], [SHEFF, -FRONT]];
  return [[-FRONT, 327], [244, 327], [256, 346], [SHEFF - 4, 318], [SHEFF, 318], [SHEFF, -FRONT]]; // bleacher front, diagonal board, wall
}

export function buildEarlyPark(year: number, o: ParkOpts): THREE.Group {
  const park = new THREE.Group(); park.name = 'park-' + year; placeEarly(park);
  const add: Adder = (feature, geo, material, opts = {}) => {
    const m = new THREE.Mesh(geo, material); m.userData.feature = feature;
    m.castShadow = opts.cast ?? true; m.receiveShadow = opts.receive ?? true; park.add(m); return m;
  };
  const steel = steelMat(0x3b4a44);
  const brick = brickMat('old');
  const boards = plankMat('#2b3028');
  const crowd = new Crowd(year);
  const white = mat({ color: 0xf2efe4 });
  const st = standStations(), f = fence(year);

  // ---- field ----
  const outline: P2[] = [...st.map(s => s.a), [SHEFF, -FRONT], ...f.slice().reverse()];
  add('field', flatPoly(outline, 0, T.FIELD_SPAN, [T.FIELD_MIN, T.FIELD_MIN]), mat({ map: T.fieldTexture(year, outline), roughness: 1 }), { cast: false });
  diamond(park, false, { year, lf: f[0][1], rf: SHEFF });

  // ---- grandstand: one deck, steel and concrete, roofed for its whole length ----
  const RAKE = 0.25, top = 4 + (DEPTH - 2) * RAKE;
  // front: dark boards with wire mesh and a pipe rail above (1914 photograph)
  add('lowerDeck', ribbon(st, () => [[0, 0], [0, 4], [0.6, 4]], [8, 8]), plankMat('#2b3028'));
  add('lowerDeck', ribbon(st, () => [[0.1, 4], [0.1, 6.6]], [6, 2.6]), alphaMat('rail-early', T.railTexture('#3b4a44')), { cast: false });
  add('lowerDeck', ribbon(st, () => [[0.6, 3.9], [20, 4 + 20 * 0.18 - 0.12], [23, 4 + 20 * 0.18 - 0.12], [DEPTH - 2, top - 0.12]], [10, 10]), concreteMat('#a9a497'));
  // box seats in front, a cross-aisle, grandstand seats behind (seat colour is not recorded: dark painted wood assumed)
  const seat = { kind: 'chair' as const, color: '#3f4a3c', tread: '#a9a497', year, feature: 'lowerDeck', stations: st };
  buildSeating(add, { ...seat, span: () => ({ d0: 0.8, y0: 4 + 0.8 * 0.18, d1: 20, y1: 4 + 20 * 0.18 }), fill: 0.9, seed: 41 }, crowd);
  buildSeating(add, { ...seat, span: () => ({ d0: 23, y0: 4 + 20 * 0.18, d1: DEPTH - 2.5, y1: top }), fill: 0.86, seed: 43 }, crowd);
  crowd.flush(park, 'lowerDeck');
  const fac = add('facade', ribbon(st, () => [[DEPTH, top + 10], [DEPTH, 0]], [19.5, 9999]), mat({ map: T.facadeTexture(1923) })); fixFacadeUV(fac);
  const roofMat = sharedMat('roofEarly', () => new THREE.MeshStandardMaterial({ map: T.roofDetail('#55584f'), roughness: 0.9, side: THREE.DoubleSide }));
  const R0 = 6, RY = 41; // roof front edge 6 ft behind the front wall; low double pitch
  add('roof', ribbon(st, () => [[R0, RY - 2.5], [R0, RY], [52, RY + 8], [DEPTH + 2, RY + 1], [DEPTH + 2, RY], [52, RY + 6.8], [R0, RY - 2.5]], [28, 40]), roofMat);
  add('roof', ribbon(st, () => [[R0 - 0.2, RY - 2.6], [R0 - 0.2, RY + 0.2]], [20, 3]), mat({ color: 0xd9d6cc }));
  const cols: THREE.BufferGeometry[] = [], flags: THREE.BufferGeometry[] = [], cloth: THREE.BufferGeometry[] = [], truss = new QuadList();
  st.forEach((s, i) => {
    const D = dist(s.a, s.b), dir: P2 = [(s.b[0] - s.a[0]) / D, (s.b[1] - s.a[1]) / D];
    const at = (d: number, y0: number, y1: number, r: number, into: THREE.BufferGeometry[]) => { const c = new THREE.CylinderGeometry(r, r, y1 - y0, 6); c.translate(s.a[0] + dir[0] * d, (y0 + y1) / 2, -(s.a[1] + dir[1] * d)); into.push(c); };
    at(32, 4 + 32 * RAKE - 1, RY + 4, 0.4, cols); at(DEPTH - 2, top, RY + 1.5, 0.45, cols);
    { // roof trusses on every column line (1914 photograph shows the open web under the roof)
      const Pq = (d: number, y: number) => [s.a[0] + dir[0] * d, y, -(s.a[1] + dir[1] * d)];
      truss.quad(Pq(R0 + 1, RY - 5.2), Pq(52, RY + 1.6), Pq(52, RY + 6.6), Pq(R0 + 1, RY - 0.4), 0, 6, 0, 1);
      truss.quad(Pq(52, RY + 1.6), Pq(DEPTH + 1, RY - 4.6), Pq(DEPTH + 1, RY + 0.2), Pq(52, RY + 6.6), 0, 6, 0, 1);
    }
    if (i % 2 === 0) at(10, 4 + 10 * 0.18, RY - 1, 0.35, cols);
    if (i % 1 === 0 && i > 0 && i < st.length - 1 && flags.length < 22) { // "twenty-two American flags on poles atop the roof"
      at(R0 + 1, RY, RY + 12, 0.12, flags);
      const fl = new THREE.PlaneGeometry(4.5, 2.6); fl.rotateY(Math.atan2(dir[0], dir[1])); fl.translate(s.a[0] + dir[0] * (R0 + 1) + dir[1] * 2.3, RY + 10.6, -(s.a[1] + dir[1] * (R0 + 1) - dir[0] * 2.3)); cloth.push(fl);
    }
  });
  add('roof', mergeGeometries(cols)!, steel);
  add('roof', truss.build()!, alphaMat('truss-early', T.trussTexture('#3b4a44'), { depthWrite: true, transparent: false, alphaTest: 0.5 }), { cast: false });
  add('roof', mergeGeometries(flags)!, white, { cast: false });
  add('roof', mergeGeometries(cloth)!, sharedMat('usflag', () => new THREE.MeshStandardMaterial({ map: T.flagTexture(), side: THREE.DoubleSide, roughness: 0.9 })), { cast: false });
  // gable ends
  for (const s of [st[0], st[st.length - 1]]) {
    const D = dist(s.a, s.b), dir: P2 = [(s.b[0] - s.a[0]) / D, (s.b[1] - s.a[1]) / D];
    const P = (d: number, y: number) => V(s.a[0] + dir[0] * d, s.a[1] + dir[1] * d, y);
    const g = new THREE.BufferGeometry().setFromPoints([P(R0, RY - 2.5), P(52, RY + 6.8), P(DEPTH + 2, RY), P(0, 0), P(0, 4), P(DEPTH, top), P(0, 0), P(DEPTH, top), P(DEPTH, 0)]);
    g.computeVertexNormals(); add('lowerDeck', g, new THREE.MeshStandardMaterial({ color: 0xcfcabb, side: THREE.DoubleSide, roughness: 1 }));
  }
  // press box: a small shed on top of the roof behind the plate
  const behind = st.filter(s => s.t >= 0.43 && s.t <= 0.57);
  add('pressBox', ribbon(behind, () => [[10, RY + 0.8], [10, RY + 8], [24, RY + 9.5], [24, RY + 3.4]], [8, 8]), mat({ color: 0x8d8a80, roughness: 0.9 }));
  add('pressBox', ribbon(behind, () => [[9.9, RY + 3], [9.9, RY + 6.6]], [4, 4]), mat({ color: 0x1b1f22 }), { cast: false });
  // dugouts and backstop screen
  for (const side of [0, 1]) {
    const run = st.filter(s => side === 0 ? (s.a[0] < -50 && s.a[1] >= 46 && s.a[1] <= 100) : (s.a[1] < -50 && s.a[0] >= 46 && s.a[0] <= 100));
    if (run.length > 1) { add('dugouts', ribbon(run, () => [[-9, 3.4], [-9, 4.2], [0, 4.6]], [10, 10]), mat({ color: 0x4a4f44 })); add('dugouts', ribbon(run, () => [[-0.3, 0.05], [-0.3, 4.4]], [10, 10]), sharedMat('dark', () => mat({ color: 0x15181a, roughness: 1 })), { cast: false }); }
  }
  add('lowerDeck', ribbon(behind.slice(1, -1), () => [[-1, 4], [-1, 30]], [2, 2]), alphaMat('net-early', T.meshTexture('net', '#5c6a60', 8, 1.6, 0.75), { roughness: 0.8 }), { cast: false });

  // ---- Sheffield wall (brick, about 12 ft) and, from July 1916, a 10-ft wire screen on top of it ----
  const line = (fn: (t: number) => P2, a: number, b: number, n = 10): P2[] => Array.from({ length: n + 1 }, (_, i) => fn(a + (b - a) * i / n));
  const wall = (pts: P2[], out: P2, h: number, m: THREE.Material, feature = 'streetWall', th = 1.3) =>
    add(feature, ribbon(pts.map((a, i) => ({ a, b: [a[0] + out[0] * th, a[1] + out[1] * th] as P2, t: i / (pts.length - 1) })), () => [[0, 0], [0, h], [th, h], [th, 0]], [8, 8]), m);
  wall(line(y => [SHEFF, y], -FRONT - 60, WAVE), [1, 0], 12, brick);
  if (year >= 1916) add('streetWall', ribbon(line(y => [SHEFF, y], 0, 318).map((a, i, arr) => ({ a, b: [a[0] + 1, a[1]] as P2, t: i / (arr.length - 1) })), () => [[0.3, 12], [0.3, 22]], [2, 2]),
    alphaMat('screen-early', T.meshTexture('scr', '#8b958c', 6, 2, 0.9), { roughness: 0.7 }), { cast: false });

  const bench = mat({ map: T.benchTexture('#7d6f58', '#8f8a7c') });
  const board = (c: P2, w: number, hgt: number, face: number) => {
    const g = new THREE.Group(); g.position.copy(V(c[0], c[1], 0)); g.rotation.y = face;
    const body = new THREE.Mesh(new THREE.BoxGeometry(w, hgt, 2.5), mat({ color: 0x1c3a2c, map: T.plankTexture('#e9ece8', 'board') })); body.position.set(0, hgt / 2, -1.3);
    const fc = new THREE.Mesh(new THREE.PlaneGeometry(w, hgt), mat({ map: T.oldBoardTexture(o.home, o.vis) })); fc.position.set(0, hgt / 2, 0);
    g.add(body, fc); g.traverse(m => { if ((m as THREE.Mesh).isMesh) { m.userData.feature = 'oldScoreboard'; m.castShadow = true; } }); park.add(g);
  };
  const pole = (p: P2, h: number) => { const m = add('oldScoreboard', new THREE.CylinderGeometry(0.4, 0.6, h, 8), white); m.position.copy(V(p[0], p[1], h / 2)); const fl = add('oldScoreboard', new THREE.PlaneGeometry(14, 8), sharedMat('usflag', () => new THREE.MeshStandardMaterial({ map: T.flagTexture(), side: THREE.DoubleSide, roughness: 0.9 })), { cast: false }); fl.position.copy(V(p[0] + 7, p[1], h - 5)); };

  // board fence closing the left-field corner between the end of the stand and the outfield boundary (position estimated)
  wall(line(y => [-FRONT - 0.4, y], 262, f[0][1] + 0.5, 4), [-1, 0], year === 1914 ? 9 : 12, boards, 'oldFence', 0.6);
  if (year === 1914) {
    // board fence, 8-10 ft, running in front of Eliza Hall and the president's house to the Sheffield wall
    const fl = f.slice(0, 6);
    for (let i = 0; i < fl.length - 1; i++) { const a = fl[i], b = fl[i + 1], L = dist(a, b), bg = new THREE.BoxGeometry(L, 9, 0.5); const bu = bg.attributes.uv as THREE.BufferAttribute; for (let k = 0; k < bu.count; k++) bu.setX(k, bu.getX(k) * L / 8); const m = add('oldFence', bg, boards); m.position.copy(V((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 4.5)); m.rotation.y = Math.atan2(b[1] - a[1], b[0] - a[0]); }
    // "jury box" bleachers in right-centre against the Sheffield wall (removed before 1915)
    bank(add, 'oldBleachers', line(y => [SHEFF - 36, y], 252, 132, 12), line(y => [SHEFF - 1, y], 252, 132, 12), 3, 15, bench, brick, 12, { year, crowd, color: '#8f7d60', seed: 47 });
    crowd.flush(park, 'oldBleachers');
    board([62, 300], 40, 30, 0); // two-panel board at field level in front of Eliza Hall (after about May 1)
    pole([288, 316], 78);
  } else {
    // wooden bleachers from the left-field corner to centre, on the site of the seminary buildings
    wall(line(x => [x, WAVE], -FRONT - 60, SHEFF), [0, 1], 12, brick);
    bank(add, 'oldBleachers', line(x => [x, 327], -FRONT, 244, 26), line(x => [x, WAVE - 1], -FRONT, 244, 26), 3, 17, bench, brick, 12, { year, crowd, color: '#8f7d60', seed: 47 });
    crowd.flush(park, 'oldBleachers');
    board([277, 334], 42, 30, Math.atan2(-277, 334) + Math.PI); // set diagonally in the corner, facing the plate
    pole([262, 300], 78); // flagpole in play in deep centre
  }
  // foul poles
  for (const p of [[-0.5, f[0][1]], [SHEFF - 0.5, -0.5]] as P2[]) { const m = add('foulPoles', new THREE.CylinderGeometry(0.3, 0.4, 30, 8), white); m.position.copy(V(p[0], p[1], 15)); }
  return park;
}
