import { clothMat, flagGeo, WIND_YAW } from './cloth';
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { EARLY_FRAME, P2, Station, V, dist, flatPoly, lerp2, lettered, ribbon } from './geom';
import * as T from './textures';
import { Adder, ParkOpts, QuadList, alphaMat, bank, brickMat, concreteMat, diamond, mat, plankMat, sharedMat, steelMat, twoFaced, viewSpots } from './park';
import { staff } from './staff';
import { Crowd, buildSeating } from './seating';
import { walkFor } from './arrival';
import { buildEarlyOutside } from './earlyOutside';
import * as TE from './texturesEarly';
import { brickBond, brickBondNormal, leafDoorTex, signTex } from './texturesExt';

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

/** Today's field coordinates -> three.js transform for anything built in old-park coordinates. */
export function placeEarly(g: THREE.Object3D) { g.position.set(EARLY_FRAME.o[0], 0, -EARLY_FRAME.o[1]); g.rotation.y = EARLY_FRAME.rot; }

export const SHEFF = 298, WAVE = 364;
const FRONT = 58, DEPTH = 100;
/** The boxes end and the cross-aisle begins this far back from the front, ft. */
export const CROSS = 32;

// Plan of the stand front: wings 58 ft outside the foul lines, joined behind the plate by a quarter-circle whose centre is
// 12 ft up the diagonal, which puts the screen about 53 ft behind the plate (Selter estimates 62; the May 1914 negative was
// taken from foul ground some 45 ft behind the plate, so it cannot be much less than 50). Eight bays of about 33 ft in each
// wing (the Rigot panorama shows seven to eight flag and column bays along the third-base wing).
const ARC = 12, ARC_R = FRONT + ARC, WING3 = 270; // third-base wing ends about 270 ft up the line (Rigot panorama, seen square-on)
export function standStations(): Station[] {
  const pts: [P2, P2][] = [];
  for (let i = 0; i <= 8; i++) { const y = WING3 - ((WING3 - ARC) * i) / 8; pts.push([[-FRONT, y], [-FRONT - DEPTH, y]]); }
  for (let i = 1; i < 8; i++) { const a = Math.PI + (Math.PI / 2) * (i / 8); pts.push([[ARC + ARC_R * Math.cos(a), ARC + ARC_R * Math.sin(a)], [ARC + (ARC_R + DEPTH) * Math.cos(a), ARC + (ARC_R + DEPTH) * Math.sin(a)]]); }
  for (let i = 0; i <= 8; i++) { const x = ARC + ((285 - ARC) * i) / 8; pts.push([[x, -FRONT], [x, -FRONT - DEPTH]]); }
  return pts.map((p, i) => ({ a: p[0], b: p[1], t: i / (pts.length - 1) }));
}

/** Outfield boundary, left-field side round to the Sheffield wall at the right-field line. */
function fence(year: number): P2[] {
  // 1914, as it stood from 28 April: board fence hard against the porch of Eliza Hall (its south wall is at y = 303 in this
  // frame, the one-storey annex 9 ft in front of that), the scoreboard beside the hall - about 100 ft long, so the fence runs
  // straight along it before turning back to the president's house (May 1914 photograph, 1914_leftfield-may_wplfm.jpg; the
  // turn is estimated) - then along the front of the president's house to the flagpole; jury-box bleachers against the
  // Sheffield wall.
  if (year === 1914)
    return [[-FRONT, 292], [42, 292], [52, 300], [152, 300], [156, 327], [SHEFF, 322], [SHEFF, 252], [SHEFF - 36, 252], [SHEFF - 36, 112], [SHEFF, 112], [SHEFF, -FRONT]];
  return [[-FRONT, 327], [244, 327], [256, 346], [SHEFF - 4, 318], [SHEFF, 318], [SHEFF, -FRONT]]; // bleacher front, diagonal board, wall
}

/** The playing field's edge in this frame: the stands, then the fence. */
export function fieldOutline(year: number): P2[] { return [...standStations().map(s => s.a), [SHEFF, -FRONT], ...fence(year).slice().reverse()]; }

export function buildEarlyPark(year: number, o: ParkOpts): THREE.Group {
  const park = new THREE.Group(); park.name = 'park-' + year; placeEarly(park);
  const add: Adder = (feature, geo, material, opts = {}) => {
    twoFaced(geo, material); const m = new THREE.Mesh(geo, material); m.userData.feature = feature;
    m.castShadow = opts.cast ?? true; m.receiveShadow = opts.receive ?? true; park.add(m); return m;
  };
  const steel = steelMat(0x3b4a44);
  const steel2 = sharedMat('steelEarly2', () => mat({ color: 0x3b4a44, roughness: 0.6, metalness: 0.3, side: THREE.DoubleSide }));
  const brick = brickMat('old');
  const boards = plankMat('#2b3028');
  const crowd = new Crowd(year); crowd.avoid = [...viewSpots(year, true), ...walkFor(year).clear]; // the crowd stands in the early frame, as the field views do
  const white = mat({ color: 0xf2efe4 });
  const trim = sharedMat('trimEarly', () => mat({ color: 0xd6d3c6, roughness: 0.95, side: THREE.DoubleSide })); // light-painted fascia and pediments
  const st = standStations(), f = fence(year);
  const p3 = (x: number, y: number, h: number) => [x, h, -y];
  const box = (feature: string, x0: number, x1: number, y0: number, y1: number, h0: number, h1: number, m: THREE.Material, cast = true) => {
    const b = add(feature, new THREE.BoxGeometry(x1 - x0, h1 - h0, y1 - y0), m, { cast }); b.position.copy(V((x0 + x1) / 2, (y0 + y1) / 2, (h0 + h1) / 2)); return b;
  };

  // ---- field ----
  const outline = fieldOutline(year);
  add('field', flatPoly(outline, 0, T.FIELD_SPAN, [T.FIELD_MIN, T.FIELD_MIN]), T.withGroundDetail(mat({ map: T.fieldTexture(year, outline), roughness: 1 })), { cast: false });
  diamond(park, false, { year, lf: f[0][1], rf: SHEFF });

  // ---- grandstand: one deck, steel and concrete, roofed for its whole length ----
  const RAKE = 0.25, top = 4 + (DEPTH - 2) * RAKE;
  // Section (April 1914 construction photograph, opening-day postcard): a low uncovered tier of boxes in front, a wide
  // cross-aisle, then the roofed grandstand rows; the roof starts over the aisle, not over the front wall.
  const BOX = CROSS, AISLE = 38, BOXY = 4 + BOX * 0.18;
  const at2 = (s: Station, d: number): P2 => lerp2(s.a, s.b, d / dist(s.a, s.b));
  const deckY = (d: number) => (d <= BOX ? 4 + d * 0.18 : d <= AISLE ? BOXY : BOXY + (d - AISLE) * (top - BOXY) / (DEPTH - 2 - AISLE));
  // front: dark boards with wire mesh and a pipe rail above (1914 photograph)
  add('lowerDeck', ribbon(st, () => [[0, 0], [0, 4], [0.6, 4]], [8, 8]), plankMat('#2b3028'));
  add('lowerDeck', ribbon(st, () => [[0.3, 3.9], [0.3, 0]], [8, 8]), plankMat('#2b3028'), { cast: false }); // their back, seen from under the stand
  add('lowerDeck', ribbon(st, () => [[0.1, 4], [0.1, 6.6]], [6, 2.6]), alphaMat('rail-early', T.railTexture('#3b4a44')), { cast: false });
  // Stairs from under the stand to the cross-aisle: dark openings about 9 ft wide in the front rows of the grandstand seats, one
  // at every second column line, on the side of the column toward the plate. Four show along the third-base wing in the April
  // 1914 construction photograph (research/img/p2/early/1914_grandstand_wp1914png.png; research/catalog/early.md 1.1). Their
  // depth, four rows, is scaled from the same picture (3 to 5). The same spacing round the curve and down the first-base wing,
  // the steps, side walls and rails are assumptions.
  const HOLE = AISLE + 4 * 2.75, STEPS = 16, RUN = 1.1, FLOOR = BOXY - 0.12, FOOT = AISLE + STEPS * RUN;
  const wide = (i: number, j: number) => 9 / dist(at2(st[i], 42), at2(st[j], 42)); // 9 ft, as a share of the bay, at the front of the seats
  const sta: Station[] = [], opens = new Set<number>(), radial = new Set<number>(); // the stations again, with one more at the far side of each opening
  st.forEach((s, i) => {
    const mid = (j: number): Station => { const f = wide(i, j), q = st[j]; return { a: lerp2(s.a, q.a, f), b: lerp2(s.b, q.b, f), t: s.t + (q.t - s.t) * f }; };
    const open = i % 2 === 0 && i > 0 && i < st.length - 1;
    if (open && i > 12) { opens.add(sta.length); sta.push(mid(i - 1)); }
    if (i % 3 === 0) radial.add(sta.length);
    sta.push(s);
    if (open && i <= 12) { opens.add(sta.length - 1); sta.push(mid(i + 1)); }
  });
  const spans = (keep: boolean) => { const out: Station[][] = []; for (let i = 0; i < sta.length - 1; i++) { if (opens.has(i) !== keep) continue; const last = out[out.length - 1]; if (last && last[last.length - 1] === sta[i]) last.push(sta[i + 1]); else out.push([sta[i], sta[i + 1]]); } return out; };
  const deckM = concreteMat('#a9a497'), under = (d: number) => deckY(d) - 0.7;
  const soffitM = sharedMat('soffitEarly', () => mat({ color: 0x77736a, map: T.concreteDetail('#e8e6df', 'fs'), roughness: 1, emissive: 0x1c1b18, side: THREE.DoubleSide }));
  for (const run of spans(false)) {
    add('lowerDeck', ribbon(run, () => [[0.6, 3.9], [BOX, FLOOR], [AISLE, FLOOR], [DEPTH - 2, top - 0.12]], [10, 10]), deckM);
    add('facade', ribbon(run, () => [[DEPTH - 2, under(DEPTH - 2)], [AISLE, under(AISLE)], [BOX, under(BOX)], [1, 3.3]], [12, 12]), soffitM);
  }
  {
    const wallE = sharedMat('stairWallEarly', () => mat({ color: 0x8f8b80, map: T.concreteDetail('#e8e6df', 'fs'), roughness: 0.95, emissive: 0x1c1b18, side: THREE.DoubleSide }));
    const railE = alphaMat('rail-early', T.railTexture('#3b4a44')), rise = FLOOR / STEPS;
    for (const pair of spans(true)) {
      add('lowerDeck', ribbon(pair, () => [[0.6, 3.9], [BOX, FLOOR], [AISLE, FLOOR]], [10, 10]), deckM);
      add('lowerDeck', ribbon(pair, () => [[HOLE, deckY(HOLE) - 0.12], [DEPTH - 2, top - 0.12]], [10, 10]), deckM);
      add('facade', ribbon(pair, () => [[DEPTH - 2, under(DEPTH - 2)], [HOLE, under(HOLE)], [HOLE, deckY(HOLE) - 0.12]], [12, 12]), soffitM);
      add('facade', ribbon(pair, () => [[AISLE, FLOOR], [AISLE, under(AISLE)], [BOX, under(BOX)], [1, 3.3]], [12, 12]), soffitM);
      add('lowerDeck', ribbon(pair, () => { const p: P2[] = [[AISLE, FLOOR]]; for (let k = 1; k <= STEPS; k++) p.push([AISLE + k * RUN, FLOOR - (k - 1) * rise], [AISLE + k * RUN, FLOOR - k * rise]); return p; }, [4, 4]), wallE, { cast: false });
      add('lowerDeck', ribbon(pair, () => [[AISLE, FLOOR], [AISLE, 0]], [8, 8]), wallE, { cast: false }); // the back of the flight, closed to the floor
      for (const s of pair) {
        const P = (d: number, y: number) => { const q = at2(s, d); return V(q[0], q[1], y); };
        // side wall: up to the seats beside the opening, then a 3-ft parapet down to the foot of the steps
        const pts = [P(AISLE, 0), P(FOOT, 0), P(FOOT, 3), P(HOLE, FLOOR - (HOLE - AISLE) / RUN * rise + 3), P(HOLE, deckY(HOLE) - 0.12), P(AISLE, FLOOR)], tri: THREE.Vector3[] = [];
        for (let k = 1; k < pts.length - 1; k++) tri.push(pts[0], pts[k], pts[k + 1]);
        const g = new THREE.BufferGeometry().setFromPoints(tri); g.setAttribute('uv', new THREE.Float32BufferAttribute(tri.flatMap(v => [Math.hypot(v.x, v.z) / 8, v.y / 8]), 2));
        g.computeVertexNormals(); add('lowerDeck', g, wallE, { cast: false });
        const r = new THREE.BufferGeometry().setFromPoints([P(AISLE, FLOOR), P(HOLE, deckY(HOLE) - 0.12), P(HOLE, deckY(HOLE) + 2.9), P(AISLE, FLOOR), P(HOLE, deckY(HOLE) + 2.9), P(AISLE, FLOOR + 3)]);
        r.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 3.7, 0, 3.7, 1, 0, 0, 3.7, 1, 0, 1], 2)); r.computeVertexNormals(); add('lowerDeck', r, railE, { cast: false });
      }
      add('lowerDeck', ribbon(pair, () => [[HOLE, deckY(HOLE) - 0.12], [HOLE, deckY(HOLE) + 2.9]], [3, 3]), railE, { cast: false });
    }
  }
  // box seats in front, a cross-aisle, grandstand seats behind (seat colour is not recorded: dark painted wood assumed)
  const seat = { kind: 'chair' as const, color: '#3f4a3c', tread: '#a9a497', year, feature: 'lowerDeck', stations: sta, aisle: (i: number) => radial.has(i) };
  buildSeating(add, { ...seat, span: () => ({ d0: 0.8, y0: 4 + 0.8 * 0.18, d1: BOX, y1: BOXY }), fill: 0.9, seed: 41 }, crowd);
  buildSeating(add, { ...seat, span: () => ({ d0: AISLE, y0: BOXY, d1: DEPTH - 2.5, y1: top }), hole: i => (opens.has(i) ? HOLE - 0.1 : 0), fill: 0.86, seed: 43 }, crowd);
  crowd.flush(park, 'lowerDeck');
  // Street side: no masonry facade. The January 1923 photograph from Clark and Addison shows the back of the 1914 stand as
  // an open steel frame - columns to the ground, two lines of girts, the underside of the seating bank - with the sky
  // visible between the last row and the roof (all three 1914 photographs), and a white office block at the Addison end of
  // the curve.
  add('facade', ribbon(st, () => [[DEPTH - 1.4, 11.6], [DEPTH - 1.4, 12.8]], [8, 2]), steel2, { cast: false });
  add('facade', ribbon(st, () => [[DEPTH - 1.4, top - 1.5], [DEPTH - 1.4, top]], [8, 2]), steel2, { cast: false });
  add('facade', ribbon(st, () => [[DEPTH - 1.4, top], [DEPTH - 1.4, top + 3.6]], [6, 3.6]), alphaMat('rail-early', T.railTexture('#3b4a44')), { cast: false });
  {
    // The office fills the storey between the two girt lines (about 12.8-27 ft) over four bays. A 1914 game-day photograph of the
    // Addison side (Chicago Daily News; research/catalog/early-outside.md 1.1) shows three upright windows to a bay, with small
    // light awnings over their lower halves in the three bays toward Clark. The January 1923 photograph (facade-old.md 3) shows
    // the same block with two to a bay and no awnings; when that changed is not known, so the 1914 look is held to 1922.
    // Its roof follows the underside of the seating bank back 24 ft.
    const off = st.filter(s => s.t >= 0.62 && s.t <= 0.8), O0 = 12.8, O1 = 27, soffit = under;
    add('facade', lettered(ribbon(off, () => [[DEPTH + 0.4, O0], [DEPTH + 0.4, O1]], [124 / 12, O1 - O0])), sharedMat('officeEarly', () => mat({ map: TE.officeTexture(), side: THREE.DoubleSide })));
    add('facade', ribbon(off, () => [[DEPTH + 0.4, O1], [DEPTH - 24, soffit(DEPTH - 24) - 0.5], [DEPTH - 24, O0], [DEPTH + 0.4, O0]], [9, 13]), sharedMat('officeEarlyRoof', () => mat({ color: 0xcfcbbd, side: THREE.DoubleSide })));
    {
      const aw = new QuadList(), len = [0]; for (let k = 1; k < off.length; k++) len.push(len[k - 1] + dist(at2(off[k - 1], DEPTH), at2(off[k], DEPTH)));
      const on = (l: number, d: number): P2 => { let k = 1; while (k < off.length - 1 && l > len[k]) k++; const u = (l - len[k - 1]) / (len[k] - len[k - 1]), a = at2(off[k - 1], d), b = at2(off[k], d); return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]; };
      for (let k = 0; k < 9; k++) { const c = (k + 0.5) * 124 / 12; if (c > len[len.length - 1] - 2) break; const a = on(c - 1.6, DEPTH + 0.5), b = on(c + 1.6, DEPTH + 0.5), a1 = on(c - 1.6, DEPTH + 2.7), b1 = on(c + 1.6, DEPTH + 2.7), T0 = 18.1, T1 = 16.2; aw.quad(p3(...a1, T1), p3(...b1, T1), p3(...b, T0), p3(...a, T0), 0, 1, 0, 1); for (const [p, q] of [[a, a1], [b, b1]]) aw.quad(p3(...p, T1), p3(...q, T1), p3(...p, T0), p3(...p, T0), 0, 1, 0, 1); }
      add('facade', aw.build()!, sharedMat('awningEarly', () => mat({ color: 0xe8e4d8, roughness: 0.95, side: THREE.DoubleSide })));
    }
    // white one-storey building under the back of the stand at its Sheffield end, and the exit stair down the end (Rigot panorama)
    box('facade', 250, 285 + 8, -FRONT - DEPTH - 2, -FRONT - 66, 0, 11, sharedMat('officeEarlyRoof', () => mat({ color: 0xcfcbbd, side: THREE.DoubleSide })));
    // its 2-over-2 sash windows, about 3 x 5 ft (research/catalog/early.md 1.2): three on the Sheffield face, four on the south
    {
      const win = new QuadList(), wy = 3.5, wh = 5, ww = 3, xE = 293.06, yS = -FRONT - DEPTH - 2.06;
      for (const y of [-FRONT - 92, -FRONT - 81, -FRONT - 70]) win.quad(p3(xE, y + ww / 2, wy), p3(xE, y - ww / 2, wy), p3(xE, y - ww / 2, wy + wh), p3(xE, y + ww / 2, wy + wh), 0, 1, 0, 1);
      for (const x of [256, 265, 274, 283]) win.quad(p3(x - ww / 2, yS, wy), p3(x + ww / 2, yS, wy), p3(x + ww / 2, yS, wy + wh), p3(x - ww / 2, yS, wy + wh), 0, 1, 0, 1);
      add('facade', win.build()!, sharedMat('sashEarly', () => mat({ map: TE.sashWindowTexture(), roughness: 0.5, side: THREE.DoubleSide })), { cast: false });
    }
    const stair = new QuadList(), sx = 285.6;
    stair.quad(p3(sx, -FRONT - 84, deckY(84)), p3(sx + 8, -FRONT - 84, deckY(84)), p3(sx + 8, -FRONT - 30, 9), p3(sx, -FRONT - 30, 9), 0, 1, 0, 7);
    stair.quad(p3(sx + 8, -FRONT - 30, 9), p3(sx + 16, -FRONT - 30, 9), p3(sx + 16, -FRONT - 62, 0.3), p3(sx + 8, -FRONT - 62, 0.3), 0, 1, 0, 4);
    add('facade', stair.build()!, sharedMat('stairEarly', () => mat({ map: T.plankTexture('#8d8778', 'stair'), side: THREE.DoubleSide })));
  }
  const roofTop = sharedMat('roofEarlyTop', () => new THREE.MeshStandardMaterial({ map: T.roofDetail('#b3b1a4'), roughness: 0.95, side: THREE.DoubleSide }));
  const roofUnder = sharedMat('roofEarlyUnder', () => new THREE.MeshStandardMaterial({ color: 0x3a3f3a, roughness: 1, side: THREE.DoubleSide }));
  const R0 = 30, RY = 43, RIDGE = 65, RH = 12, PF = (RH - 8) * 0.2, PB = (RH - 8) * 0.69; // roof front edge over the cross-aisle, about 43 ft up, ridge about 55 ("56 feet high"; eave/ridge ratio from the April 1914 construction photograph); low double pitch
  const underY = (d: number) => (d <= RIDGE ? RY - 2 + (d - R0) * (RH + 0.8) / (RIDGE - R0) : RY + RH - 1.2 - (d - RIDGE) * (RH - 1) / (DEPTH + 2 - RIDGE));
  // The roof stops about two bays (about 66 ft) short of the end of the seats on the first-base side: the last seats are open to
  // the sky (research/img/p2/early/1914_kwf-pano_crop-1b-end-detail.jpg; 1915 photograph). It ends there in a light, battened
  // gable (research/img/p2/early/1914_panorama-rigot_wppan14.jpg); the third-base end is hipped (1914_grandstand_wp1914png.png),
  // the hip taken over the last bay.
  const roofed = st.slice(0, st.length - 2), hipped = roofed.slice(1);
  add('roof', ribbon(hipped, () => [[R0, RY], [RIDGE, RY + RH], [DEPTH + 2, RY + 1]], [28, 40]), roofTop);
  add('roof', ribbon(hipped, () => [[R0, RY - 2], [RIDGE, RY + RH - 1.2], [DEPTH + 2, RY - 0.2]], [28, 40]), roofUnder, { cast: false });
  {
    const P = (s: Station, d: number, y: number) => { const D = dist(s.a, s.b); return V(s.a[0] + (s.b[0] - s.a[0]) * d / D, s.a[1] + (s.b[1] - s.a[1]) * d / D, y); };
    const [s0, s1] = [roofed[0], roofed[1]], F0 = P(s0, R0, RY), B0 = P(s0, DEPTH + 2, RY + 1), F1 = P(s1, R0, RY), B1 = P(s1, DEPTH + 2, RY + 1), R1 = P(s1, RIDGE, RY + RH);
    const g = new THREE.BufferGeometry().setFromPoints([F0, F1, R1, B1, B0, R1, B0, F0, R1]); g.computeVertexNormals();
    add('roof', g, roofTop);
  }
  add('roof', ribbon(roofed, () => [[R0 - 0.2, RY - 2.1], [R0 - 0.2, RY + 0.2]], [20, 3]), trim);
  add('roof', ribbon(roofed, () => [[DEPTH + 2.1, RY - 0.3], [DEPTH + 2.1, RY + 1.1]], [20, 3]), trim, { cast: false });
  const cols: THREE.BufferGeometry[] = [], flags: THREE.BufferGeometry[] = [], cloth: THREE.BufferGeometry[] = [], pennant: THREE.BufferGeometry[] = [], truss = new QuadList();
  st.forEach((s, i) => {
    const D = dist(s.a, s.b), dir: P2 = [(s.b[0] - s.a[0]) / D, (s.b[1] - s.a[1]) / D];
    const at = (d: number, y0: number, y1: number, r: number, into: THREE.BufferGeometry[]) => { const c = new THREE.CylinderGeometry(r, r, y1 - y0, 6); c.translate(s.a[0] + dir[0] * d, (y0 + y1) / 2, -(s.a[1] + dir[1] * d)); into.push(c); };
    if (i >= roofed.length) { at(DEPTH - 2, 0, top, 0.45, cols); return; } // beyond the roof only the back row, up to the last seats
    // three column lines: behind the cross-aisle, mid-bank, and the back row (1914 photographs). In the January 1923 photograph a
    // second row of posts stands on the ground under the seats, inside the back one; the front row is taken to go down as well.
    at(42, 0, underY(42), 0.42, cols); at(70, 0, underY(70), 0.42, cols); at(DEPTH - 2, 0, underY(DEPTH - 2), 0.45, cols);
    { // roof trusses on every column line (1914 photograph shows the open web under the roof)
      const Pq = (d: number, y: number) => [s.a[0] + dir[0] * d, y, -(s.a[1] + dir[1] * d)];
      truss.quad(Pq(R0 + 1, RY - 5.2), Pq(RIDGE, RY + RH - 6.4), Pq(RIDGE, RY + RH - 1.4), Pq(R0 + 1, RY - 2.1), 0, 6, 0, 1);
      truss.quad(Pq(RIDGE, RY + RH - 6.4), Pq(DEPTH + 1, RY - 4.6), Pq(DEPTH + 1, RY - 0.3), Pq(RIDGE, RY + RH - 1.4), 0, 6, 0, 1);
    }
    if (i > 0 && i < roofed.length - 1 && flags.length < 22) { // "twenty-two American flags on poles atop the roof"; pennants alternate with them in the photographs
      at(R0 + 1, RY, RY + 12, 0.12, flags);
      const fl = flagGeo(4.5, 2.6, i, i % 2 ? 0 : 1); fl.translate(0.12, 0, 0); fl.rotateY(WIND_YAW); fl.translate(s.a[0] + dir[0] * (R0 + 1), RY + 10.6, -(s.a[1] + dir[1] * (R0 + 1))); (i % 2 ? cloth : pennant).push(fl);
    }
  });
  add('roof', mergeGeometries(cols)!, steel);
  add('roof', truss.build()!, alphaMat('truss-early', T.trussTexture('#3b4a44'), { depthWrite: true, transparent: false, alphaTest: 0.5 }), { cast: false });
  add('roof', mergeGeometries(flags)!, white, { cast: false });
  add('roof', mergeGeometries(cloth)!, sharedMat('usflagCloth48', () => clothMat({ map: T.usFlagTexture(48) })), { cast: false });
  if (pennant.length) add('roof', mergeGeometries(pennant)!, sharedMat('pennant-early', () => clothMat({ map: TE.pennantTexture() })), { cast: false });
  // the gable at the first-base end: a light-painted pediment and frieze, panelled with vertical battens, under the roof only;
  // the stand is open below it (Rigot panorama, April 1914 construction photograph)
  {
    const s = roofed[roofed.length - 1], D = dist(s.a, s.b), dir: P2 = [(s.b[0] - s.a[0]) / D, (s.b[1] - s.a[1]) / D];
    const P = (d: number, y: number) => V(s.a[0] + dir[0] * d, s.a[1] + dir[1] * d, y);
    const a = P(R0, RY - 6), b = P(DEPTH + 2, RY - 6), c = P(DEPTH + 2, RY + 1), r = P(RIDGE, RY + RH), e = P(R0, RY);
    const g = new THREE.BufferGeometry().setFromPoints([a, b, c, a, c, r, a, r, e]);
    const uvOf = (q: THREE.Vector3) => { const d = Math.hypot(q.x - s.a[0], -q.z - s.a[1]); return [(d - R0) / 2.2, (q.y - (RY - 6)) / (RH + 6)]; };
    g.setAttribute('uv', new THREE.Float32BufferAttribute([a, b, c, a, c, r, a, r, e].flatMap(uvOf), 2));
    g.computeVertexNormals();
    add('roof', g, sharedMat('gableBattens', () => mat({ map: T.canvasTex('battens', 64, 64, (cx, w, h) => { cx.fillStyle = '#dcd8ca'; cx.fillRect(0, 0, w, h); cx.fillStyle = '#b9b5a6'; cx.fillRect(0, 0, 7, h); cx.fillStyle = 'rgba(255,255,255,0.25)'; cx.fillRect(7, 0, 3, h); }), roughness: 0.95, side: THREE.DoubleSide })));
  }
  // press box: a shed on top of the roof behind the plate, its roof tipped up toward the field like a visor
  const behind = st.filter(s => s.t >= 0.37 && s.t <= 0.63);
  add('pressBox', ribbon(behind, () => [[37, RY + 1.8 + PF], [37, RY + 5.4 + PF], [37.3, RY + 5.4 + PF]], [8, 8]), trim);
  add('pressBox', ribbon(behind, () => [[54, RY + 5.6 + PB], [54, RY + 10.4 + PB]], [8, 8]), sharedMat('pressEarly', () => mat({ color: 0x8d8a80, roughness: 0.9, side: THREE.DoubleSide })));
  add('pressBox', ribbon(behind, () => [[33, RY + 13.4 + PF], [55, RY + 10 + PB], [55, RY + 9.4 + PB], [33, RY + 12.8 + PF]], [8, 8]), sharedMat('pressEarly', () => mat({ color: 0x8d8a80, roughness: 0.9, side: THREE.DoubleSide })));
  add('pressBox', ribbon(behind, () => [[53.8, RY + 5.8 + PB], [53.8, RY + 10.2 + PB]], [4, 4]), sharedMat('dark', () => mat({ color: 0x15181a, roughness: 1 })), { cast: false });
  for (const s of [behind[0], behind[behind.length - 1]]) { // end walls
    const D = dist(s.a, s.b), dir: P2 = [(s.b[0] - s.a[0]) / D, (s.b[1] - s.a[1]) / D];
    const P = (d: number, y: number) => V(s.a[0] + dir[0] * d, s.a[1] + dir[1] * d, y);
    const g = new THREE.BufferGeometry().setFromPoints([P(37, RY + 1.8 + PF), P(54, RY + 5.6 + PB), P(54, RY + 10 + PB), P(37, RY + 1.8 + PF), P(54, RY + 10 + PB), P(37, RY + 12.4 + PF)]);
    g.computeVertexNormals(); add('pressBox', g, sharedMat('pressEarly', () => mat({ color: 0x8d8a80, roughness: 0.9, side: THREE.DoubleSide })));
  }
  // roof-edge sign boxes on the street side at Clark and Addison (January 1923 photograph; in place "by the early 1920s")
  if (year >= 1921) for (const t of [0.42, 0.58]) {
    const s = st.reduce((b, q) => (Math.abs(q.t - t) < Math.abs(b.t - t) ? q : b)), D = dist(s.a, s.b), dir: P2 = [(s.b[0] - s.a[0]) / D, (s.b[1] - s.a[1]) / D];
    const m = add('roof', new THREE.BoxGeometry(12, 6, 5), trim); m.position.copy(V(s.a[0] + dir[0] * (DEPTH - 4), s.a[1] + dir[1] * (DEPTH - 4), RY + 4.5)); m.rotation.y = Math.atan2(dir[1], dir[0]) + Math.PI / 2;
  }
  // dugouts: low flat light roofs on posts in front of the stand wall (May 1914 negative, Rigot panorama)
  const dug = sharedMat('dugoutEarly', () => mat({ color: 0xbdb9aa, roughness: 0.95 })), dark = sharedMat('dark', () => mat({ color: 0x15181a, roughness: 1 }));
  box('dugouts', -FRONT - 0.2, -FRONT + 9.5, 52, 88, 5.2, 5.7, dug); box('dugouts', -FRONT + 0.1, -FRONT + 0.4, 52, 88, 0.05, 5.2, dark, false);
  box('dugouts', 52, 88, -FRONT - 0.2, -FRONT + 9.5, 5.2, 5.7, dug); box('dugouts', 52, 88, -FRONT + 0.1, -FRONT + 0.4, 0.05, 5.2, dark, false);
  {
    const posts: THREE.BufferGeometry[] = [];
    for (let k = 0; k < 4; k++) for (const side of [0, 1]) { const c = new THREE.CylinderGeometry(0.15, 0.15, 5.2, 5), a = 52.3 + k * 11.8, b = -FRONT + 9.2; c.translate(side ? a : b, 2.6, side ? -b : -a); posts.push(c); }
    // backstop: wire on a steel frame behind the plate (the wire drawn faint to watch the game through, as in park.ts)
    for (const s of behind) { const c = new THREE.CylinderGeometry(0.22, 0.22, 26, 5), D = dist(s.a, s.b); c.translate(s.a[0] - (s.b[0] - s.a[0]) / D, 13, -(s.a[1] - (s.b[1] - s.a[1]) / D)); posts.push(c); }
    add('dugouts', mergeGeometries(posts)!, steel);
  }
  add('lowerDeck', ribbon(behind, () => [[-1, 4], [-1, 26]], [2, 2]), alphaMat('net-early', T.meshTexture('net', '#5c6a60', 8, 1.1, 0.16), { roughness: 0.8 }), { cast: false });
  add('lowerDeck', ribbon(behind, () => [[-1, 25.6], [-1, 26.1]], [8, 2]), steel2, { cast: false });

  // ---- Sheffield wall (brick, about 12 ft) and, from July 1916, a 10-ft wire screen on top of it ----
  const line = (fn: (t: number) => P2, a: number, b: number, n = 10): P2[] => Array.from({ length: n + 1 }, (_, i) => fn(a + (b - a) * i / n));
  const wall = (pts: P2[], out: P2, h: number, m: THREE.Material, feature = 'streetWall', th = 1.3) =>
    add(feature, ribbon(pts.map((a, i) => ({ a, b: [a[0] + out[0] * th, a[1] + out[1] * th] as P2, t: i / (pts.length - 1) })), () => [[0, 0], [0, h], [th, h], [th, 0]], [8, 8]), m);
  // Sheffield wall, from the opening-day and Rigot panoramas (research/catalog/early.md 1.4): the south part is about 10 ft of
  // common brick with square piers at 18-ft centres under light stone caps and one plank-door gate five bays north of the
  // stand; the north part is taller, with pilasters and segmental-arched openings on its street face.
  const NORTH = 112, hS = 10.5, hN = 14.5, wy0 = -FRONT - 60, GATE = -FRONT + 90;
  const brickE = sharedMat('brickEarly', () => mat({ map: brickBond('early', { lo: '#84483a', hi: '#a66049', mortar: '#b8b2a6', bond: 'common', dark: 0.1, grime: 0.5 }), normalMap: brickBondNormal('common'), normalScale: new THREE.Vector2(0.5, 0.5), roughness: 0.95 }));
  wall(line(y => [SHEFF, y], wy0, GATE - 5, 2), [1, 0], hS, brickE); wall(line(y => [SHEFF, y], GATE + 5, NORTH, 2), [1, 0], hS, brickE);
  box('streetWall', SHEFF, SHEFF + 1.3, GATE - 5, GATE + 5, 8, hS, brickE);
  wall(line(y => [SHEFF, y], NORTH, WAVE, 4), [1, 0], hN, brickE);
  {
    const capM = sharedMat('capEarly', () => mat({ color: 0xd8d4c8, roughness: 0.9 })), doorM = sharedMat('gateDoorEarly', () => mat({ map: leafDoorTex('#2b2f29', 'board'), roughness: 0.9, side: THREE.DoubleSide }));
    for (let y = wy0; y <= NORTH + 1; y += 18) {
      if (Math.abs(y - GATE) < 6) continue;
      box('streetWall', SHEFF - 0.35, SHEFF + 1.65, y - 1, y + 1, 0, hS + 1, brickE); box('streetWall', SHEFF - 0.6, SHEFF + 1.9, y - 1.25, y + 1.25, hS + 1, hS + 1.7, capM);
    }
    for (const dx of [-0.08, 1.38]) { const q = new QuadList(); q.quad(p3(SHEFF + dx, GATE - 5, 0), p3(SHEFF + dx, GATE + 5, 0), p3(SHEFF + dx, GATE + 5, 8), p3(SHEFF + dx, GATE - 5, 8), 0, 1, 0, 1); add('streetWall', q.build()!, doorM, { cast: false }); }
    // street face of the north part: pilasters and three arched openings to the bay, with a larger arched gate with X-braced
    // doors in one bay (Rigot panorama, 1914_panorama-rigot_crop-sheffield-wall.jpg: the fourth bay from the south end of the
    // brick; its place along the wall is read off a foreshortened view, about one bay either way)
    const q = new QuadList(), qg = new QuadList(), n = Math.round((WAVE - NORTH) / 14), bw = (WAVE - NORTH) / n, GBAY = 3;
    for (let k = 0; k < n; k++) (k === GBAY ? qg : q).quad(p3(SHEFF + 1.36, NORTH + k * bw, 0), p3(SHEFF + 1.36, NORTH + (k + 1) * bw, 0), p3(SHEFF + 1.36, NORTH + (k + 1) * bw, hN), p3(SHEFF + 1.36, NORTH + k * bw, hN), 0, 1, 0, 1);
    add('streetWall', q.build()!, sharedMat('archWallEarly2', () => mat({ map: TE.archedWallTexture(), side: THREE.DoubleSide, roughness: 0.95 })), { cast: false });
    add('streetWall', qg.build()!, sharedMat('archWallEarlyG', () => mat({ map: TE.archedWallTexture(true), side: THREE.DoubleSide, roughness: 0.95 })), { cast: false });
    for (let k = 0; k <= n; k++) box('streetWall', SHEFF + 1.2, SHEFF + 1.75, NORTH + k * (WAVE - NORTH) / n - 0.9, NORTH + k * (WAVE - NORTH) / n + 0.9, 0, hN, brickE);
    // field face from 1919-20: the Wilson sign painted along the wall (Pathy); bare brick before that
    if (year >= 1919) { const a = new QuadList(); a.quad(p3(SHEFF - 0.06, 0, 0), p3(SHEFF - 0.06, 318, 0), p3(SHEFF - 0.06, 318, hS), p3(SHEFF - 0.06, 0, hS), 0, 8, 0, 1); add('streetWall', a.build()!, sharedMat('adWallEarly', () => mat({ map: TE.adWallTexture(), side: THREE.DoubleSide })), { cast: false }); }
  }
  buildEarlyOutside(add, park, st, year, brickE, sharedMat('capEarly', () => mat({ color: 0xd8d4c8, roughness: 0.9 })));
  if (year >= 1916) add('streetWall', ribbon(line(y => [SHEFF, y], 0, 318).map((a, i, arr) => ({ a, b: [a[0] + 1, a[1]] as P2, t: i / (arr.length - 1) })), () => [[0.3, hS], [0.3, hS + 10]], [2, 2]),
    alphaMat('screen-early', T.meshTexture('scr', '#8b958c', 6, 2, 0.9), { roughness: 0.7 }), { cast: false });

  const bench = mat({ map: T.benchTexture('#7d6f58', '#8f8a7c') });
  const board = (c: P2, w: number, hgt: number, face: number, map: THREE.Texture, base = 0) => {
    const g = new THREE.Group(); g.position.copy(V(c[0], c[1], base)); g.rotation.y = face;
    if (base > 0) { const skirt = new THREE.Mesh(new THREE.BoxGeometry(w, base, 0.6), boards); skirt.position.set(0, -base / 2, -1.3); g.add(skirt); }
    const body = new THREE.Mesh(new THREE.BoxGeometry(w, hgt, 2.5), mat({ color: 0x1c3a2c, map: T.plankTexture('#e9ece8', 'board') })); body.position.set(0, hgt / 2, -1.3);
    const fc = new THREE.Mesh(new THREE.PlaneGeometry(w, hgt), mat({ map })); fc.position.set(0, hgt / 2, 0);
    g.add(body, fc); g.traverse(m => { if ((m as THREE.Mesh).isMesh) { m.userData.feature = 'oldScoreboard'; m.castShadow = true; } }); park.add(g);
  };
  const pole = (p: P2, h: number) => { const m = add('oldScoreboard', new THREE.CylinderGeometry(0.4, 0.6, h, 8), white); m.position.copy(V(p[0], p[1], h / 2)); const fl = add('oldScoreboard', flagGeo(14, 8, 4), sharedMat('usflagCloth48', () => clothMat({ map: T.usFlagTexture(48) })), { cast: false }); fl.position.copy(V(p[0], p[1], h - 5)); fl.rotation.y = WIND_YAW; fl.translateX(0.4); };

  // closing the left-field corner between the end of the stand and the outfield boundary (position estimated): in 1914 a board
  // fence (unpainted vertical boards in the opening-day panorama); from 1915 a low light-coloured wall, about 4-5 ft, with cars
  // parked inside it (research/img/p2/early/1915_panorama_wppan15.jpg, a halftone: low confidence). Its curve is not drawn.
  wall(line(y => [-FRONT - 0.4, y], WING3 - 8, f[0][1] + 0.5, 4), [-1, 0], year === 1914 ? 9 : 4.5, year === 1914 ? plankMat('#a99f88') : concreteMat('#d9d3c2'), 'oldFence', 0.6);
  if (year === 1914) {
    // board fence, 8-10 ft, running in front of Eliza Hall and the president's house to the Sheffield wall
    const fl = f.slice(0, 6);
    for (let i = 0; i < fl.length - 1; i++) { if (i === 2) continue; const a = fl[i], b = fl[i + 1], L = dist(a, b), bg = new THREE.BoxGeometry(L, 10, 0.5); const bu = bg.attributes.uv as THREE.BufferAttribute; for (let k = 0; k < bu.count; k++) bu.setX(k, bu.getX(k) * L / 8); const m = add('oldFence', bg, boards); m.position.copy(V((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 5)); m.rotation.y = Math.atan2(b[1] - a[1], b[0] - a[0]); }
    // "jury box" bleachers in right-centre against the Sheffield wall (removed before 1915)
    bank(add, 'oldBleachers', line(y => [SHEFF - 36, y], 252, 112, 14), line(y => [SHEFF - 1, y], 252, 112, 14), 3, 15, bench, brick, 12, { year, crowd, color: '#8f7d60', seed: 47 });
    crowd.flush(park, 'oldBleachers');
    board([102, 300.4], 100, 25.5, 0, TE.board1914Texture()); // one long board beside Eliza Hall on the fence line, about 100 x 25 ft (May 1914 photograph; from about 1 May - on opening day it stood ~25 ft further in)
    pole([288, 316], 78);
    // signs read in the April 1914 photographs: two boards on Eliza Hall facing the field, and a roof sign across Sheffield
    const sign = (key: string, x: number, y: number, h: number, w: number, hh: number, rot: number, lines: [string, number][]) => {
      const tx = signTex('e14' + key, { w: 1024, h: Math.round(1024 * hh / w), bg: '#efece0', fg: '#15171a', border: '#15171a', lines: lines.map(([t, size], i) => ({ t, size, y: (i + 0.5) / lines.length + (lines.length > 1 ? (0.5 - (i + 0.5) / lines.length) * 0.18 : 0) })) });
      const m = add('oldFence', new THREE.PlaneGeometry(w, hh), mat({ map: tx, side: THREE.DoubleSide, roughness: 0.9 }), { cast: false }); m.position.copy(V(x, y, h)); m.rotation.y = rot;
    };
    sign('cement', 100, 302.2, 24, 30, 5, 0, [['UNIVERSAL PORTLAND CEMENT', 0.34], ['USED IN FEDERAL BALL PARK', 0.3]]);
    sign('blome', 100, 302.2, 15.5, 18, 6, 0, [['ERECTED BY', 0.13], ['BLOME SINEK CO.', 0.26], ['BUILDING CONSTRUCTION', 0.17], ['CITY HALL SQUARE BLDG. CHICAGO', 0.12]]);
    sign('bismarck', SHEFF + 86, 190, 44, 25, 10, -Math.PI / 2, [['BISMARCK', 0.3], ['GARDEN', 0.3], ['BROADWAY AND GRACE STS.', 0.14]]);
    // it stands on a timber frame: three posts and two rails behind the boards, the posts carried down into the building (the
    // photographs show the face only: an assumption)
    {
      const fr: THREE.BufferGeometry[] = [], bx = (dv: number, y: number, w: number, h: number) => { const g = new THREE.BoxGeometry(0.6, h, w); g.translate(SHEFF + 86.4, y, -(190 + dv)); fr.push(g); };
      for (const dv of [-10.5, 0, 10.5]) bx(dv, 24, 0.6, 48); for (const y of [40.5, 47.5]) bx(0, y, 24, 0.4);
      add('oldFence', mergeGeometries(fr)!, plankMat('#6d5f4a'));
    }
  } else {
    // wooden bleachers from the left-field corner to centre, on the site of the seminary buildings
    wall(line(x => [x, WAVE], -FRONT - 60, SHEFF), [0, 1], 12, brick);
    bank(add, 'oldBleachers', line(x => [x, 327], -FRONT, 244, 26), line(x => [x, WAVE - 1], -FRONT, 244, 26), 3, 17, bench, brick, 12, { year, crowd, color: '#8f7d60', seed: 47 });
    crowd.flush(park, 'oldBleachers');
    // its front on the field: a dark board fence about 4 ft high, posts at about 8 ft carrying wire mesh up to about 8 ft under a
    // top rail (1915 photograph, research/img/p2/early/1915_park_wp1915.jpg); held to the 1922 rebuild
    {
      const fy = 326.2, xs = line(x => [x, fy], -FRONT, 244, 4);
      wall(xs, [0, 1], 4, boards, 'oldBleachers', 0.35);
      add('oldBleachers', ribbon(xs.map((a, i) => ({ a, b: [a[0], a[1] + 1] as P2, t: i / (xs.length - 1) })), () => [[0.15, 4], [0.15, 7.9]], [2, 2]), alphaMat('lfbMeshEarly', T.meshTexture('lfb', '#3f443e', 6, 2, 0.85), { roughness: 0.8 }), { cast: false });
      const posts: THREE.BufferGeometry[] = [];
      for (let x = -FRONT; x <= 244; x += 8) { const g = new THREE.BoxGeometry(0.45, 8.3, 0.45); g.translate(x, 4.15, -(fy - 0.1)); posts.push(g); }
      const rail = new THREE.BoxGeometry(244 + FRONT, 0.3, 0.3); rail.translate((244 - FRONT) / 2, 8.1, -(fy - 0.1)); posts.push(rail);
      add('oldBleachers', mergeGeometries(posts)!, plankMat('#3a3a33'));
    }
    board([268, 333], 66, 26, Math.atan2(-277, 334), TE.board1915Texture(o.home, o.vis), 7); // three panels set diagonally in the corner, facing the plate, above a board fence (c.1920 photograph)
    pole([284, 298], 78); // flagpole in play in deep centre, just right of the board as seen from first base (c.1920 photograph)
  }
  // foul poles
  for (const p of [[-0.5, f[0][1]], [SHEFF - 0.5, -0.5]] as P2[]) { const m = add('foulPoles', new THREE.CylinderGeometry(0.3, 0.4, 30, 8), white); m.position.copy(V(p[0], p[1], 15)); }
  staff(park, year, crowd, o.crowd);
  return park;
}
