import { clothMat, flagGeo, WIND_YAW } from './cloth';
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { EARLY_FRAME, P2, Station, V, dist, flatPoly, hash, lerp2, lettered, ribbon } from './geom';
import { BAY, BOX_END, COL, DEPTH, GABLE, MIDDLE, SHEFF, TURN1, TURN3, WAVE, curve, lineStation, onLine, rearLine, standStations, wing1, wing3, wingStation, wingStation1 } from './earlyPlan';
import * as T from './textures';
import { Adder, ParkOpts, QuadList, alphaMat, bank, brickMat, concreteMat, diamond, mat, plankMat, sharedMat, steelMat, twoFaced, viewSpots } from './park';
import { staff } from './staff';
import { Crowd, buildSeating } from './seating';
import { walkFor } from './arrival';
import { buildEarlyOutside, picketTex } from './earlyOutside';
import * as TE from './texturesEarly';
import { brickBond, brickBondNormal, leafDoorTex, signTex } from './texturesExt';

// ---------------------------------------------------------------------------------------------
// Weeghman Park / Cubs Park, 1914-1922.
//
// Before the winter of 1922-23 the diamond was square to the street grid and home plate stood about
// 40 ft east of where it is now. This file works in that park's own coordinates (feet; origin at the
// old plate, +x along the right-field line = street east, +y along the left-field line = street
// north) and the finished group is placed in today's frame with EARLY_FRAME.
//
// The plan (earlyPlan.ts) is fitted to three photographs of April and May 1914, with the property lines
// and the seminary buildings from the 1894 Sanborn sheet. Fence positions between those are estimates
// and are tagged that way in the feature registry.
// ---------------------------------------------------------------------------------------------

/** Today's field coordinates -> three.js transform for anything built in old-park coordinates. */
export function placeEarly(g: THREE.Object3D) { g.position.set(EARLY_FRAME.o[0], 0, -EARLY_FRAME.o[1]); g.rotation.y = EARLY_FRAME.rot; }

export { SHEFF, WAVE, standStations };
/** The boxes end and the cross-aisle begins this far back from the front, ft. */
export const CROSS = 32;
/** The left-field corner of the bleachers of 1915-22, and their end toward centre. */
const LF = -58, BLE = 268;

/** Outfield boundary, left-field side round to the Sheffield wall at the right-field line. */
function fence(year: number): P2[] {
  const end: P2 = [SHEFF, wing1(BOX_END)[1]];
  // 1914, as it stood from 28 April: board fence hard against the porch of Eliza Hall (its south wall is at y = 303 in this
  // frame, the one-storey annex 9 ft in front of that), the scoreboard beside the hall - about 100 ft long, so the fence runs
  // straight along it before turning back to the president's house (May 1914 photograph, 1914_leftfield-may_wplfm.jpg; the
  // turn is estimated) - then along the front of the president's house to the flagpole; jury-box bleachers against the
  // Sheffield wall. West of the hall it comes in to about y 276 (Rigot panorama).
  if (year === 1914)
    return [[-56, 276], [2, 292], [66, 292], [76, 300], [176, 300], [180, 327], [SHEFF, 322], [SHEFF, 252], [SHEFF - 36, 252], [SHEFF - 36, 112], [SHEFF, 112], end];
  return [[LF, 327], [BLE, 327], [BLE + 12, 346], [SHEFF - 4, 318], [SHEFF, 318], end]; // bleacher front, diagonal board, wall
}

/** The playing field's edge in this frame: the stands, then the fence. */
export function fieldOutline(year: number): P2[] { return [...standStations().map(s => s.a), wing1(BOX_END), ...fence(year).slice().reverse()]; }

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
  diamond(park, false, { year, lf: year === 1914 ? 291 : f[0][1], rf: SHEFF });

  // ---- grandstand: one deck, steel and concrete, roofed for its whole length ----
  const stF = [...st, wingStation1(BOX_END, 1.02)], beyond = stF.slice(-2); // the front boxes run on some 14 ft past the gable, uncovered (both 1914 panoramas)
  // Section (April 1914 construction photograph, opening-day postcard): a low uncovered tier of boxes in front, a cross-aisle, then
  // the roofed grandstand rows; the roof starts over the aisle, not over the front wall. Heights from the open end of the stand in
  // Rigot's panorama, where the floor beams show: about 9 ft at the aisle, 16 a few feet behind the front columns, then an easier
  // rise to 29 1/2 at the back row. The crowd covers the feet of the columns at the same heights in the plate of 1 May 1914.
  const BOX = CROSS, AISLE = 36, KNEE = 47, KNEEY = 15.5, top = 29.5, BOXY = 4 + BOX * 0.15;
  const at2 = (s: Station, d: number): P2 => lerp2(s.a, s.b, d / dist(s.a, s.b));
  const deckY = (d: number) => (d <= BOX ? 4 + d * 0.15 : d <= AISLE ? BOXY : d <= KNEE ? BOXY + (d - AISLE) * (KNEEY - BOXY) / (KNEE - AISLE) : KNEEY + (d - KNEE) * (top - KNEEY) / (DEPTH - 2 - KNEE));
  // front: dark boards with wire mesh and a pipe rail above (1914 photograph)
  add('lowerDeck', ribbon(stF, () => [[0, 0], [0, 4], [0.6, 4]], [8, 8]), plankMat('#2b3028'));
  add('lowerDeck', ribbon(stF, () => [[0.3, 3.9], [0.3, 0]], [8, 8]), plankMat('#2b3028'), { cast: false }); // their back, seen from under the stand
  add('lowerDeck', ribbon(stF, () => [[0.1, 4], [0.1, 7]], [6, 3]), alphaMat('meshrail-early', T.meshRailTexture('#2f3834')), { cast: false });
  // Stairs from under the stand to the cross-aisle: dark openings about 9 ft wide in the front rows of the grandstand seats, one
  // at every second column line, on the side of the column toward the plate. Four show along the third-base wing in the April
  // 1914 construction photograph (research/img/p2/early/1914_grandstand_wp1914png.png; research/catalog/early.md 1.1). Their
  // depth, four rows, is scaled from the same picture (3 to 5). The same spacing round the curve and down the first-base wing,
  // the steps, side walls and rails are assumptions.
  const CLEAR = 1.3, HOLE = KNEE, STEPS = 16, RUN = 1.1, FLOOR = BOXY - 0.12, FOOT = AISLE + STEPS * RUN;
  const wide = (i: number, j: number) => 9 / dist(at2(st[i], 42), at2(st[j], 42)); // 9 ft, as a share of the bay, at the front of the seats
  const sta: Station[] = [], opens = new Set<number>(), radial = new Set<number>(); // the stations again, with one more at the far side of each opening
  st.forEach((s, i) => {
    const mid = (j: number, ft = 9 + CLEAR): Station => { const f = wide(i, j) * ft / 9, q = st[j]; return { a: lerp2(s.a, q.a, f), b: lerp2(s.b, q.b, f), t: s.t + (q.t - s.t) * f }; };
    const open = i % 2 === 0 && i > 0 && i < st.length - 1;
    if (open && i > 10) { opens.add(sta.length); sta.push(mid(i - 1)); }
    if (i % 3 === 1) radial.add(sta.length);
    sta.push(open ? mid(i > 10 ? i - 1 : i + 1, CLEAR) : s); // the near side of an opening stands clear of the column
    if (open && i <= 10) { opens.add(sta.length - 1); sta.push(mid(i + 1)); }
  });
  const spans = (keep: boolean) => { const out: Station[][] = []; for (let i = 0; i < sta.length - 1; i++) { if (opens.has(i) !== keep) continue; const last = out[out.length - 1]; if (last && last[last.length - 1] === sta[i]) last.push(sta[i + 1]); else out.push([sta[i], sta[i + 1]]); } return out; };
  const deckM = concreteMat('#a9a497'), under = (d: number) => deckY(d) - 0.7;
  const soffitM = sharedMat('soffitEarly', () => mat({ color: 0x77736a, map: T.concreteDetail('#e8e6df', 'fs'), roughness: 1, emissive: 0x1c1b18, side: THREE.DoubleSide }));
  for (const run of spans(false)) {
    add('lowerDeck', ribbon(run, () => [[0.6, 3.9], [BOX, FLOOR], [AISLE, FLOOR], [KNEE, KNEEY - 0.12], [DEPTH - 2, top - 0.12]], [10, 10]), deckM);
    add('facade', ribbon(run, () => [[DEPTH - 2, under(DEPTH - 2)], [KNEE, under(KNEE)], [AISLE, under(AISLE)], [BOX, under(BOX)], [1, 3.3]], [12, 12]), soffitM);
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
  buildSeating(add, { ...seat, span: () => ({ d0: 0.8, y0: 4 + 0.8 * 0.15, d1: BOX, y1: BOXY }), fill: 0.9, seed: 41 }, crowd);
  buildSeating(add, { ...seat, stations: beyond, aisle: () => false, span: () => ({ d0: 0.8, y0: 4 + 0.8 * 0.15, d1: BOX, y1: BOXY }), fill: 0.9, seed: 45 }, crowd);
  buildSeating(add, { ...seat, span: () => ({ d0: AISLE, y0: BOXY, d1: KNEE, y1: KNEEY }), hole: i => (opens.has(i) ? KNEE + 1 : 0), fill: 0.86, seed: 42 }, crowd);
  buildSeating(add, { ...seat, span: () => ({ d0: KNEE, y0: KNEEY, d1: DEPTH - 2.5, y1: top }), fill: 0.86, seed: 43 }, crowd);
  add('lowerDeck', ribbon(beyond, () => [[0.6, 3.9], [BOX, FLOOR]], [10, 10]), deckM);
  add('facade', ribbon(beyond, () => [[BOX, under(BOX)], [1, 3.3]], [12, 12]), soffitM);
  // the aisles were lettered: white boards about 2 ft square on posts at the front of the grandstand. Three can be read, A and B at the
  // left-field end (1 May 1914 plate) and U at the last aisle toward Sheffield (Rigot); the letters between are not drawn
  for (const [ch, k, d] of [['A', 0.37, 29.2], ['B', 1.39, 28], ['U', 17.85, 31]] as [string, number, number][]) {
    const c = onLine(k, d), b = onLine(k, d + 1), a = Math.atan2(-(b[0] - c[0]), b[1] - c[1]), m = add('lowerDeck', new THREE.PlaneGeometry(2.1, 2.1), mat({ map: signTex('aisle14' + ch, { w: 128, h: 128, bg: '#efece0', fg: '#15171a', lines: [{ t: ch, size: 0.72, y: 0.52 }] }), roughness: 0.9 }), { cast: false });
    m.position.copy(V(c[0], c[1], 16.4)); m.rotation.y = a; const q = add('lowerDeck', new THREE.BoxGeometry(2.2, 2.2, 0.1), trim); q.position.copy(V(b[0] * 0.08 + c[0] * 0.92, b[1] * 0.08 + c[1] * 0.92, 16.4)); q.rotation.y = a;
    const o = add('lowerDeck', new THREE.CylinderGeometry(0.08, 0.08, 16.4 - deckY(d), 5), steel); o.position.copy(V(b[0] * 0.15 + c[0] * 0.85, b[1] * 0.15 + c[1] * 0.85, (16.4 + deckY(d)) / 2));
  }
  crowd.flush(park, 'lowerDeck');
  // Street side: no masonry facade. The January 1923 photograph from Clark and Addison shows the back of the 1914 stand as
  // an open steel frame - columns to the ground, two lines of girts, the underside of the seating bank - with the sky
  // visible between the last row and the roof (all three 1914 photographs), and a white office block at the Addison end of
  // the curve.
  add('facade', ribbon(st, () => [[DEPTH - 1.4, 11.6], [DEPTH - 1.4, 12.8]], [8, 2]), steel2, { cast: false });
  add('facade', ribbon(st, () => [[DEPTH - 1.4, top - 1.5], [DEPTH - 1.4, top]], [8, 2]), steel2, { cast: false });
  add('facade', ribbon(st, () => [[DEPTH - 1.4, top], [DEPTH - 1.4, top + 6]], [8, 6]), alphaMat('pickets-early', picketTex(), { roughness: 0.7, metalness: 0.2 }), { cast: false }); // iron pickets behind the back row (1 May 1914 plate)
  // Two boarded enclosures fill the open strip behind the back row, dark with a pale end, some 20 to 30 ft long; what they held is not known (both
  // 1914 panoramas agree on their places). A stair climbs behind the back row to the roof behind the plate, for the press box.
  for (const [k0, k1, k2] of [[11.45, 11.9, 12.1], [4.8, 5.5, 5.75]]) for (const [a, b, m] of [[k0, k1, boards], [k1, k2, trim]] as [number, number, THREE.Material][]) {
    const e = [0, 0.5, 1].map(t => lineStation(a + (b - a) * t));
    add('facade', ribbon(e, () => [[DEPTH - 1.3, top - 1], [DEPTH - 1.3, 37.1], [DEPTH + 1.8, 36.6], [DEPTH + 1.8, top - 1], [DEPTH - 1.3, top - 1]], [8, 8]), m);
    const q = new QuadList(); for (const s of [e[0], e[2]]) q.quad(p3(...at2(s, DEPTH - 1.3), top - 1), p3(...at2(s, DEPTH + 1.8), top - 1), p3(...at2(s, DEPTH + 1.8), 36.6), p3(...at2(s, DEPTH - 1.3), 37.1), 0, 0.4, 0, 1); add('facade', q.build()!, m);
  }
  {
    const q = new QuadList(), n = 14, K0 = 9.1, K1 = 8.68, S = (i: number, d: number, dy = 0) => p3(...onLine(K0 + (K1 - K0) * i / n, d), top + (38.6 - top) * i / n + dy), D0 = DEPTH + 0.2, D1 = DEPTH + 3.4;
    for (let i = 0; i < n; i++) { q.quad(S(i, D0, 0.65), S(i, D1, 0.65), S(i + 1, D1), S(i + 1, D0), 0, 0.4, 0, 0.1); for (const d of [D0, D1]) { q.quad(S(i, d, -0.5), S(i + 1, d, -0.5), S(i + 1, d, 0.3), S(i, d, 0.3), 0, 0.2, 0, 0.1); q.quad(S(i, d, 3), S(i + 1, d, 3), S(i + 1, d, 3.2), S(i, d, 3.2), 0, 0.2, 0, 0.1); if (i % 3 === 0) q.quad(S(i, d, 0), S(i + 0.12, d, 0), S(i + 0.12, d, 3.1), S(i, d, 3.1), 0, 0.1, 0, 0.4); } }
    add('pressBox', q.build()!, steel2);
  }
  {
    // The office fills the storey between the two girt lines (about 12.8-27 ft) over four bays. A 1914 game-day photograph of the
    // Addison side (Chicago Daily News; research/catalog/early-outside.md 1.1) shows three upright windows to a bay, with small
    // light awnings over their lower halves in the three bays toward Clark. The January 1923 photograph (facade-old.md 3) shows
    // the same block with two to a bay and no awnings; when that changed is not known, so the 1914 look is held to 1922.
    // Its roof follows the underside of the seating bank back 24 ft.
    const off = st.slice(13, 18), O0 = 12.8, O1 = 27, soffit = under, LIGHT = dist(at2(off[0], DEPTH), at2(off[off.length - 1], DEPTH)) / 12; // three windows to each of four bays, the wing being straight there
    add('facade', lettered(ribbon(off, () => [[DEPTH + 0.4, O0], [DEPTH + 0.4, O1]], [LIGHT, O1 - O0])), sharedMat('officeEarly', () => mat({ map: TE.officeTexture(), side: THREE.DoubleSide })));
    add('facade', ribbon(off, () => [[DEPTH + 0.4, O1], [DEPTH - 24, soffit(DEPTH - 24) - 0.5], [DEPTH - 24, O0], [DEPTH + 0.4, O0]], [9, 13]), sharedMat('officeEarlyRoof', () => mat({ color: 0xcfcbbd, side: THREE.DoubleSide })));
    {
      const aw = new QuadList(), len = [0]; for (let k = 1; k < off.length; k++) len.push(len[k - 1] + dist(at2(off[k - 1], DEPTH), at2(off[k], DEPTH)));
      const on = (l: number, d: number): P2 => { let k = 1; while (k < off.length - 1 && l > len[k]) k++; const u = (l - len[k - 1]) / (len[k] - len[k - 1]), a = at2(off[k - 1], d), b = at2(off[k], d); return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]; };
      for (let k = 0; k < 9; k++) { const c = (k + 0.5) * LIGHT; if (c > len[len.length - 1] - 2) break; const a = on(c - 1.6, DEPTH + 0.5), b = on(c + 1.6, DEPTH + 0.5), a1 = on(c - 1.6, DEPTH + 2.7), b1 = on(c + 1.6, DEPTH + 2.7), T0 = 18.1, T1 = 16.2; aw.quad(p3(...a1, T1), p3(...b1, T1), p3(...b, T0), p3(...a, T0), 0, 1, 0, 1); for (const [p, q] of [[a, a1], [b, b1]]) aw.quad(p3(...p, T1), p3(...q, T1), p3(...p, T0), p3(...p, T0), 0, 1, 0, 1); }
      add('facade', aw.build()!, sharedMat('awningEarly', () => mat({ color: 0xe8e4d8, roughness: 0.95, side: THREE.DoubleSide })));
    }
    // white one-storey building under the back of the stand at its Sheffield end, a lean-to with a sloping boarded roof where it
    // comes out past the seats, two dark windows on the Sheffield face, and the exit stair down the end (Rigot panorama, bottom
    // left); the four windows on the south side are an assumption
    {
      const pale = sharedMat('officeEarlyRoof', () => mat({ color: 0xcfcbbd, side: THREE.DoubleSide })), H = 11, LOW = 8.6, S0 = 211.4, S1 = 246.8, S2 = 254.4, D0 = 66, D1 = DEPTH + 2;
      const Q = (s: number, d: number, h: number) => p3(...wing1(s, d), h), w = new QuadList(), rf = new QuadList(), win = new QuadList(), wy = 2.9, wh = 5, ww = 3;
      w.quad(Q(S0, D1, 0), Q(S1, D1, 0), Q(S1, D1, H), Q(S0, D1, H), 0, 1, 0, 1); w.quad(Q(S1, D1, 0), Q(S2, D1, 0), Q(S2, D1, LOW), Q(S1, D1, H), 0, 1, 0, 1);
      w.quad(Q(S0, D0, 0), Q(S1, D0, 0), Q(S1, D0, H), Q(S0, D0, H), 0, 1, 0, 1); w.quad(Q(S1, D0, 0), Q(S2, D0, 0), Q(S2, D0, LOW), Q(S1, D0, H), 0, 1, 0, 1);
      w.quad(Q(S2, D0, 0), Q(S2, D1, 0), Q(S2, D1, LOW), Q(S2, D0, LOW), 0, 1, 0, 1); w.quad(Q(S0, D0, 0), Q(S0, D1, 0), Q(S0, D1, H), Q(S0, D0, H), 0, 1, 0, 1);
      w.quad(Q(S0, D0, H), Q(S1, D0, H), Q(S1, D1, H), Q(S0, D1, H), 0, 1, 0, 1); add('facade', w.build()!, pale);
      rf.quad(Q(S1 - 0.2, D0 - 0.8, H + 0.15), Q(S2 + 1, D0 - 0.8, LOW - 0.17), Q(S2 + 1, D1 + 0.8, LOW - 0.17), Q(S1 - 0.2, D1 + 0.8, H + 0.15), 0, 1, 0, 4);
      add('facade', rf.build()!, sharedMat('leanToEarly', () => mat({ map: T.plankTexture('#8d8778', 'stair'), side: THREE.DoubleSide })));
      for (const d of [75, 93]) win.quad(Q(S2 + 0.06, d - ww / 2, wy), Q(S2 + 0.06, d + ww / 2, wy), Q(S2 + 0.06, d + ww / 2, wy + wh), Q(S2 + 0.06, d - ww / 2, wy + wh), 0, 1, 0, 1);
      for (const s of [217.4, 226.4, 235.4, 242.9]) win.quad(Q(s - ww / 2, D1 + 0.06, wy), Q(s + ww / 2, D1 + 0.06, wy), Q(s + ww / 2, D1 + 0.06, wy + wh), Q(s - ww / 2, D1 + 0.06, wy + wh), 0, 1, 0, 1);
      add('facade', win.build()!, sharedMat('sashEarly', () => mat({ map: TE.sashWindowTexture(), roughness: 0.5, side: THREE.DoubleSide })), { cast: false });
      // the way out at the end of the cross-aisle: a landing past the gable and one flight down toward the back, with pipe rails (Rigot)
      const stair = new QuadList(), sx = GABLE + 0.6, sw = sx + 5, L0 = BOX, L1 = AISLE + 2, FEET = L1 + 16;
      stair.quad(Q(GABLE, L0, BOXY), Q(sw + 3, L0, BOXY), Q(sw + 3, L1, BOXY), Q(GABLE, L1, BOXY), 0, 1, 0, 1); stair.quad(Q(GABLE, L0, BOXY - 0.6), Q(sw + 3, L0, BOXY - 0.6), Q(sw + 3, L1, BOXY - 0.6), Q(GABLE, L1, BOXY - 0.6), 0, 1, 0, 1); stair.quad(Q(sw + 3, L0, BOXY - 0.6), Q(sw + 3, L1, BOXY - 0.6), Q(sw + 3, L1, BOXY), Q(sw + 3, L0, BOXY), 0, 1, 0, 0.1);
      for (let k = 0; k < 14; k++) { const a = L1 + (FEET - L1) * k / 14, b = L1 + (FEET - L1) * (k + 1) / 14, y = BOXY * (1 - (k + 1) / 14) + 0.05; stair.quad(Q(sx, a, y), Q(sw, a, y), Q(sw, b, y), Q(sx, b, y), 0, 1, 0, 0.15); stair.quad(Q(sx, a, y), Q(sw, a, y), Q(sw, a, y + BOXY / 14), Q(sx, a, y + BOXY / 14), 0, 1, 0, 0.1); }
      for (const s of [sx, sw]) stair.quad(Q(s, L1, BOXY - 1), Q(s, FEET, -0.4), Q(s, FEET, 0.3), Q(s, L1, BOXY), 0, 1, 0, 0.1);
      const pipes: THREE.BufferGeometry[] = [], pipe = (a: number[], b: number[]) => { const p = new THREE.Vector3(...a as [number, number, number]), q = new THREE.Vector3(...b as [number, number, number]), c = new THREE.CylinderGeometry(0.09, 0.09, p.distanceTo(q), 5); c.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), q.clone().sub(p).normalize())); c.translate((p.x + q.x) / 2, (p.y + q.y) / 2, (p.z + q.z) / 2); pipes.push(c); };
      for (const s of [sx, sw]) { for (const h of [1.6, 3.1]) pipe(Q(s, L1, BOXY + h), Q(s, FEET, h)); for (const t of [0, 0.5, 1]) { const d = L1 + (FEET - L1) * t, y = BOXY * (1 - t); pipe(Q(s, d, y), Q(s, d, y + 3.1)); } }
      for (const h of [1.6, 3.1]) { pipe(Q(sw, L1, BOXY + h), Q(sw + 3, L1, BOXY + h)); pipe(Q(sw + 3, L1, BOXY + h), Q(sw + 3, L0, BOXY + h)); } for (const [s, d] of [[sw + 3, L1], [sw + 3, L0], [sw + 3, L0 + 3]]) pipe(Q(s, d, d === L0 + 3 ? BOXY : 0), Q(s, d, BOXY + 3.1));
      add('facade', mergeGeometries(pipes)!, steel);
      add('facade', stair.build()!, sharedMat('stairEarly', () => mat({ map: T.plankTexture('#8d8778', 'stair'), side: THREE.DoubleSide })));
    }
  }
  const PRESS = 39 / 98; // half the press box's length, as an angle on the curve
  const roofTop = sharedMat('roofEarlyTop', () => new THREE.MeshStandardMaterial({ map: T.roofDetail('#b3b1a4'), roughness: 0.95, side: THREE.DoubleSide }));
  const roofUnder = sharedMat('roofEarlyUnder', () => new THREE.MeshStandardMaterial({ color: 0x4a4e48, emissive: 0x0d0e0d, roughness: 1, side: THREE.DoubleSide }));
  // Roof front edge about 22 ft behind the front wall and 42 ft up. The ridge stands almost over the front columns, about 49 ft up, and
  // the long back slope comes down lower than the front edge, to about 38 1/2: the gable in Rigot's panorama and the back corner of the
  // hip in the plate of 1 May 1914. (A description of the time says "56 feet high", which is about the top of the press box.)
  const R0 = 22, RY = 41.7, RIDGE = 44, RH = 7.5, RB = -3.3;
  const underY = (d: number) => (d <= RIDGE ? RY - 1.1 + (d - R0) * (RH - 0.1) / (RIDGE - R0) : RY + RH - 1.2 + (d - RIDGE) * (RB - RH) / (DEPTH + 2 - RIDGE));
  // It covers the main bank of seats from end to end. At first base it stops at the last column line, a half bay past the one before,
  // in a light, battened gable (both 1914 panoramas: the open seats that made it look two bays short are the front boxes running
  // on); the third-base end is hipped (1914_grandstand_wp1914png.png), the hip taken over the last bay.
  const roofed = [wingStation(220, 0.03), ...st.slice(2)], hipped = st.slice(2);
  add('roof', ribbon(hipped, () => [[R0, RY], [RIDGE, RY + RH], [DEPTH + 2, RY + RB]], [28, 40]), roofTop);
  add('roof', ribbon(hipped, () => [[R0, RY - 1.1], [RIDGE, RY + RH - 1.2], [DEPTH + 2, RY + RB - 1.2]], [28, 40]), roofUnder, { cast: false });
  {
    const P = (s: Station, d: number, y: number) => { const D = dist(s.a, s.b); return V(s.a[0] + (s.b[0] - s.a[0]) * d / D, s.a[1] + (s.b[1] - s.a[1]) * d / D, y); };
    const [s0, s1] = [roofed[0], roofed[1]], F0 = P(s0, R0, RY), B0 = P(s0, DEPTH + 2, RY + RB), F1 = P(s1, R0, RY), B1 = P(s1, DEPTH + 2, RY + RB), R1 = P(s1, RIDGE, RY + RH);
    const g = new THREE.BufferGeometry().setFromPoints([F0, F1, R1, B1, B0, R1, B0, F0, R1]); g.computeVertexNormals();
    add('roof', g, roofTop); const u = g.clone(); u.translate(0, -1.3, 0); add('roof', u, roofUnder, { cast: false });
  }
  add('roof', ribbon(roofed, () => [[R0 - 0.2, RY - 1.2], [R0 - 0.2, RY - 0.5]], [20, 3]), trim); // a light board under a dark gutter (1 May 1914 plate)
  add('roof', ribbon(roofed, () => [[R0, RY - 0.5], [R0 - 0.6, RY - 0.45], [R0 - 0.7, RY + 0.1], [R0, RY + 0.1]], [20, 3]), sharedMat('gutterEarly', () => mat({ color: 0x55564f, roughness: 0.8, side: THREE.DoubleSide })));
  add('roof', ribbon(roofed, () => [[DEPTH + 2.1, RY + RB - 1.3], [DEPTH + 2.1, RY + RB + 0.1]], [20, 3]), trim, { cast: false });
  const cols: THREE.BufferGeometry[] = [], flags: THREE.BufferGeometry[] = [], cloth: THREE.BufferGeometry[] = [], pennant: THREE.BufferGeometry[] = [], thick: THREE.BufferGeometry[] = [], truss = new QuadList();
  st.forEach((s, i) => {
    const D = dist(s.a, s.b), dir: P2 = [(s.b[0] - s.a[0]) / D, (s.b[1] - s.a[1]) / D];
    const at = (d: number, y0: number, y1: number, r: number, into: THREE.BufferGeometry[]) => { const c = new THREE.CylinderGeometry(r, r, y1 - y0, 6); c.translate(s.a[0] + dir[0] * d, (y0 + y1) / 2, -(s.a[1] + dir[1] * d)); into.push(c); };
    const post = (d: number, y1: number, w: number, into: THREE.BufferGeometry[]) => { const c = new THREE.BoxGeometry(w, y1, w); c.rotateY(Math.atan2(dir[1], dir[0])); c.translate(s.a[0] + dir[0] * d, y1 / 2, -(s.a[1] + dir[1] * d)); into.push(c); };
    if (i === 0) { at(DEPTH - 2, 0, top, 0.45, cols); return; } // the seats' end, a few feet past the last column line
    // two column lines carry the roof: behind the cross-aisle and at the back row (1914 photographs; no line between them shows). In
    // the January 1923 photograph a second row of posts stands on the ground under the seats, inside the back one. The two
    // columns at the first-base end and the one at third are stout built-up ones, two channels joined by plates (Rigot; 1 May 1914 plate).
    // The posts at the back keep a spacing of their own, below.
    if (i === 1 || i > st.length - 3) post(COL, i === 1 ? RY - 2 : i === st.length - 1 ? RY - 1.7 : underY(COL), 1.5, thick); else post(COL, underY(COL), 0.85, cols);
    at(70, 0, under(70), 0.42, cols);
    if (i > 1 && i < st.length - 1) { // (the hip and the gable close the ends) roof trusses on every column line (1914 photograph shows the open web under the roof)
      const Pq = (d: number, y: number) => [s.a[0] + dir[0] * d, y, -(s.a[1] + dir[1] * d)];
      truss.quad(Pq(R0 + 1, RY - 1.8), Pq(RIDGE, underY(RIDGE) - 6), Pq(RIDGE, underY(RIDGE) - 0.2), Pq(R0 + 1, RY - 1.2), 0, 3, 0, 1); // tapering to nothing at the eaves (1 May 1914 plate)
      truss.quad(Pq(RIDGE, underY(RIDGE) - 6), Pq(DEPTH + 1, underY(DEPTH + 1) - 0.8), Pq(DEPTH + 1, underY(DEPTH + 1) - 0.1), Pq(RIDGE, underY(RIDGE) - 0.2), 0, 7, 0, 1);
    }
  });
  for (const [x, y] of rearLine(DEPTH - 2, BAY / 2)) { const h = underY(DEPTH - 2) + 0.1, c = new THREE.BoxGeometry(0.8, h, 0.8); c.translate(x, h / 2, -y); cols.push(c); } // the back posts, every 16.6 ft along their own line
  // Flags, each placed from the two panoramas of April 1914 and the plate of 1 May: one over every column line along the front edge except
  // where the press box stands, four on the press box, and six along the ridge. A paper counted "twenty-two American flags on poles atop
  // the roof"; pennants hang between them in the photographs.
  {
    let n = 0; const flag = (q: P2, y: number, h = 12) => {
      const c = new THREE.CylinderGeometry(0.12, 0.12, h, 6); c.translate(q[0], y + h / 2, -q[1]); flags.push(c);
      const fl = flagGeo(4.5, 2.6, n, n % 2 ? 0 : 1); fl.translate(0.12, 0, 0); fl.rotateY(WIND_YAW); fl.translate(q[0], y + h - 1.4, -q[1]); (n++ % 2 ? pennant : cloth).push(fl);
    };
    for (const k of [0, 1, 2, 3, 4, 5, 6, 7, 11, 12, 13, 14, 15, 16, 17, 18, 18.4]) flag(onLine(k, R0 + 1), RY);
    for (const k of [1.37, 3.73, 6.02, 10.84, 13.37, 18.2]) flag(onLine(k, RIDGE + (k > 18 ? 12 : 0)), RY + RH - (k > 18 ? 2.4 : 0.2), 10);
    for (const t of [-0.95, -0.32, 0.32, 0.95]) flag(curve(MIDDLE + t * PRESS, 25.6), RY + 11.2, 10);
  }
  // the built-up columns: dark openings between the plates, one every 3 1/2 ft
  for (const g of thick) { const u = g.attributes.uv as THREE.BufferAttribute, p = g.attributes.position; for (let k = 0; k < u.count; k++) u.setY(k, p.getY(k) / 3.5); }
  add('roof', mergeGeometries(thick)!, sharedMat('columnEarly', () => mat({ map: T.canvasTex('batten-col', 64, 128, (c, w, h) => { c.fillStyle = '#4d5852'; c.fillRect(0, 0, w, h); c.fillStyle = '#1c2220'; c.fillRect(17, 34, w - 34, h - 42); c.fillStyle = 'rgba(255,255,255,0.16)'; c.fillRect(0, 0, 3, h); c.fillRect(17, 30, w - 34, 3); c.fillStyle = 'rgba(0,0,0,0.4)'; for (let y = 6; y < h; y += 13) { c.fillRect(7, y, 3, 3); c.fillRect(w - 10, y, 3, 3); } }), roughness: 0.65, metalness: 0.25 })));
  add('roof', mergeGeometries(cols)!, steel);
  add('roof', truss.build()!, alphaMat('truss-early', T.trussTexture('#3b4a44'), { depthWrite: true, transparent: false, alphaTest: 0.5 }), { cast: false });
  add('roof', mergeGeometries(flags)!, white, { cast: false });
  add('roof', mergeGeometries(cloth)!, sharedMat('usflagCloth48', () => clothMat({ map: T.usFlagTexture(48) })), { cast: false });
  if (pennant.length) add('roof', mergeGeometries(pennant)!, sharedMat('pennant-early', () => clothMat({ map: TE.pennantTexture() })), { cast: false });
  // the gable at the first-base end: a light-painted pediment and a level frieze whose foot is about 40 ft up, plain panels between thin
  // strips with two wider ones, one over the front columns, under a deep moulded edge (Rigot panorama); the stand is open below it. How
  // the foot of the frieze ends at the back is outside every photograph
  {
    const F0 = RY - 1.7, dk = 80, P = (d: number, y: number, o = 0) => { const q = wing1(GABLE + o, d); return V(q[0], q[1], y); }, back = RY + RB, slope = (d: number) => (d <= RIDGE ? RY + (d - R0) * RH / (RIDGE - R0) : RY + RH + (d - RIDGE) * (RB - RH) / (DEPTH + 2 - RIDGE));
    const edge = [[R0, F0], [dk, F0], [DEPTH + 2, back - 2], [DEPTH + 2, back], [RIDGE, RY + RH], [R0, RY]], tri: number[][] = [];
    for (const [a, b, c] of [[0, 1, 4], [0, 4, 5], [1, 2, 3], [1, 3, 4]]) tri.push(edge[a], edge[b], edge[c]);
    const g = new THREE.BufferGeometry().setFromPoints(tri.map(q => P(q[0], q[1], 0.1)));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(tri.flatMap(q => [(q[0] - R0) / (DEPTH + 2 - R0), (q[1] - F0 + 4) / 14]), 2)); g.computeVertexNormals();
    add('roof', g, sharedMat('gablePanels', () => mat({ map: T.canvasTex('gable14', 1024, 188, (c, w, h) => {
      const X = (d: number) => (d - R0) / (DEPTH + 2 - R0) * w; c.fillStyle = '#d6d2c4'; c.fillRect(0, 0, w, h);
      const strip = (d: number, wide: number) => { c.fillStyle = '#e2decf'; c.fillRect(X(d) - wide * 6.7, 0, wide * 13.4, h); c.fillStyle = 'rgba(60,56,46,0.45)'; c.fillRect(X(d) + wide * 6.7, 0, 1.6, h); c.fillRect(X(d) - wide * 6.7 - 1, 0, 1, h); };
      for (let d = 47.6; d < DEPTH; d += 5.6) strip(d, 0.3); strip(28.6, 0.3); strip(35.3, 1); strip(42, 1.1);
    }, false), roughness: 0.95, side: THREE.DoubleSide })));
    const q = new QuadList(), pt = (d: number, y: number, o: number) => P(d, y, o).toArray();
    for (const [a, b] of [[R0 - 0.7, RIDGE], [RIDGE, DEPTH + 2.6]]) for (const [y0, y1, o] of [[-1.05, 0.12, 0.9], [-1.9, -1.05, 0.5]]) { // the moulding up both slopes, in two steps
      const ya = slope(a), yb = slope(b); q.quad(pt(a, ya + y0, o), pt(b, yb + y0, o), pt(b, yb + y1, o), pt(a, ya + y1, o), 0, 1, 0, 1);
      q.quad(pt(a, ya + y0, 0), pt(b, yb + y0, 0), pt(b, yb + y0, o), pt(a, ya + y0, o), 0, 1, 0, 1); q.quad(pt(a, ya + y1, 0), pt(b, yb + y1, 0), pt(b, yb + y1, o), pt(a, ya + y1, o), 0, 1, 0, 1);
    }
    for (const [y0, y1, o] of [[0, 0.75, 0.45]]) { q.quad(pt(R0, F0 + y0, o), pt(dk, F0 + y0, o), pt(dk, F0 + y1, o), pt(R0, F0 + y1, o), 0, 1, 0, 1); q.quad(pt(R0, F0 + y0, 0), pt(dk, F0 + y0, 0), pt(dk, F0 + y0, o), pt(R0, F0 + y0, o), 0, 1, 0, 1); q.quad(pt(R0, F0 + y1, 0), pt(dk, F0 + y1, 0), pt(dk, F0 + y1, o), pt(R0, F0 + y1, o), 0, 1, 0, 1); }
    add('roof', q.build()!, trim);
  }
  // press box: a shed on top of the roof behind the plate, a wedge hinged at the ridge with its roof tipped up toward the field like a
  // visor: about 78 ft long, a low dark front between two light rails near the roof's edge, light boards inside over nine A-shaped
  // braces, a full row of men behind the front (both panoramas of April 1914). Its middle is the middle of the curve, and the heights
  // are scaled against the ridge beside it in Rigot's. Drawn following the curve; whether it was straight cannot be told.
  {
    const arc: Station[] = Array.from({ length: 13 }, (_, i) => { const a = MIDDLE - PRESS + PRESS * 2 * i / 12; return { a: curve(a, 0), b: curve(a, DEPTH), t: i / 12 }; });
    const boards = sharedMat('pressBoards', () => mat({ map: T.plankTexture('#c9c5b6', 'press'), roughness: 0.95, side: THREE.DoubleSide, emissive: 0x24231f })), front = sharedMat('pressFront', () => mat({ color: 0x3a3a34, roughness: 0.95, side: THREE.DoubleSide }));
    const sweep = (m: THREE.Material, prof: P2[], uv: P2 = [8, 8]) => add('pressBox', ribbon(arc, () => prof.map(([d, y]) => [d, RY + y] as P2), uv), m);
    sweep(front, [[26.4, 1], [26.4, 4.4]]); sweep(trim, [[26.6, 1], [26.2, 1], [26.2, 2.1], [26.6, 2.1]]); sweep(trim, [[26.8, 4], [26.2, 4], [26.2, 4.7], [26.8, 4.7]]); // front wall and its rails
    sweep(boards, [[25.2, 10.6], [50, 6.6]]); sweep(roofTop, [[25, 11.15], [51, 6.7]]); sweep(trim, [[25.1, 10.5], [25.1, 11.2]]); // ceiling, roof, its edge
    const q = new QuadList(); for (const s of [arc[0], arc[12]]) { const Q = (d: number, y: number) => p3(...at2(s, d), RY + y); q.quad(Q(26.4, 1), Q(44, 6.8), Q(50, 6.6), Q(25.2, 10.6), 0, 1, 0, 1); } add('pressBox', q.build()!, front);
    const legs: THREE.BufferGeometry[] = [], ang = (i: number, n: number, dl = 0) => MIDDLE - PRESS + PRESS * 2 * (i + 0.5) / n + dl / 105;
    for (let i = 0; i < 9; i++) for (const s of [-1, 1]) {
      const a = V(...curve(ang(i, 9, s * 1.5), 27.4), RY + 4.4), b = V(...curve(ang(i, 9), 33), RY + 9.2), c = new THREE.CylinderGeometry(0.1, 0.1, a.distanceTo(b), 5);
      c.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize())); c.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2); legs.push(c);
    }
    add('pressBox', mergeGeometries(legs)!, steel, { cast: false });
    for (let i = 0; i < 32; i++) { const j = hash(i * 3.7 + 11), a = ang(i, 32, (j - 0.5) * 0.9), p = curve(a, 29.4 + j); crowd.seat(p[0], RY + 2.6 + 2.95, -p[1], Math.atan2(-Math.cos(a), Math.sin(a)) + (j - 0.5) * 0.6, hash(i * 1.9 + 5), 0.92, true); }
    crowd.flush(park, 'pressBox');
  }
  // roof-edge sign boxes on the street side at Clark and Addison (January 1923 photograph; in place "by the early 1920s")
  if (year >= 1921) for (const s of [st[8], st[12]]) {
    const D = dist(s.a, s.b), dir: P2 = [(s.b[0] - s.a[0]) / D, (s.b[1] - s.a[1]) / D];
    const m = add('roof', new THREE.BoxGeometry(12, 6, 5), trim); m.position.copy(V(s.a[0] + dir[0] * (DEPTH - 4), s.a[1] + dir[1] * (DEPTH - 4), RY + 1.8)); m.rotation.y = Math.atan2(dir[1], dir[0]) + Math.PI / 2;
  }
  // dugouts: low flat light roofs on white pipes 5 ft in front of the stand wall, boarded dark behind. The third-base one is placed by its
  // pipes, which agree in the plate of 1 May 1914 and Rigot's panorama: 67 ft along the wing and every 6 1/2 ft from there; the
  // first-base one from its two ends in the panorama of 23 April, 76 to 110 ft along.
  const dug = sharedMat('dugoutEarly', () => mat({ color: 0xd2cec0, roughness: 0.95 })), dark = sharedMat('dugoutBack', () => mat({ map: T.plankTexture('#34352f', 'dugback'), roughness: 1 }));
  const DUG: [typeof wing1, number, number, number][] = [[wing3, 66.5, 99.5, Math.PI / 2 - TURN3], [wing1, 76, 110.4, TURN1]];
  for (const [w, D0, D1, turn] of DUG) for (const [d0, d1, h0, h1, m, cast] of [[-5.5, 0.2, 5.1, 5.45, dug, true], [-0.4, -0.1, 0.05, 5.1, dark, false]] as [number, number, number, number, THREE.Material, boolean][]) {
    const b = add('dugouts', new THREE.BoxGeometry(D1 - D0, h1 - h0, d1 - d0), m, { cast }), c = w((D0 + D1) / 2, (d0 + d1) / 2); b.position.copy(V(c[0], c[1], (h0 + h1) / 2)); b.rotation.y = turn;
  }
  {
    const posts: THREE.BufferGeometry[] = [];
    for (const [w, D0, D1] of DUG) for (let k = 0; k < 6; k++) { const c = new THREE.CylinderGeometry(0.1, 0.1, 5.1, 6), p = w(D0 + 0.4 + k * (D1 - D0 - 0.8) / 5, -5); c.translate(p[0], 2.55, -p[1]); posts.push(c); }
    add('dugouts', mergeGeometries(posts)!, trim);
  }
  // backstop: wire on seven thin posts behind the plate, a straight rail along the top about 24 ft up (all seven placed in Rigot's panorama
  // of April 1914, about 8 1/2 ft apart, a little to the first-base side of the middle)
  {
    const ring: Station[] = Array.from({ length: 19 }, (_, i) => { const a = (223 + i * 40 / 18) * Math.PI / 180, p = (d: number) => curve(a, d); return { a: p(0), b: p(DEPTH), t: i / 18 }; });
    add('lowerDeck', ribbon(ring, () => [[-0.6, 3.4], [-0.6, 24]], [2, 2]), alphaMat('net-early', T.meshTexture('net', '#5c6a60', 8, 1.1, 0.16), { roughness: 0.8 }), { cast: false });
    add('lowerDeck', ribbon(ring, () => [[-0.7, 23.8], [-0.7, 24.1], [-0.5, 24.1], [-0.5, 23.8]], [8, 2]), steel2, { cast: false });
    add('lowerDeck', mergeGeometries([0, 3, 6, 9, 12, 15, 18].map(i => { const p = at2(ring[i], -0.6), c = new THREE.CylinderGeometry(0.12, 0.12, 24, 6); c.translate(p[0], 12, -p[1]); return c; }))!, steel);
  }

  // ---- Sheffield wall (brick, about 12 ft) and, from July 1916, a 10-ft wire screen on top of it ----
  const line = (fn: (t: number) => P2, a: number, b: number, n = 10): P2[] => Array.from({ length: n + 1 }, (_, i) => fn(a + (b - a) * i / n));
  const wall = (pts: P2[], out: P2, h: number, m: THREE.Material, feature = 'streetWall', th = 1.3) =>
    add(feature, ribbon(pts.map((a, i) => ({ a, b: [a[0] + out[0] * th, a[1] + out[1] * th] as P2, t: i / (pts.length - 1) })), () => [[0, 0], [0, h], [th, h], [th, 0]], [8, 8]), m);
  // Sheffield wall, from the opening-day and Rigot panoramas (research/catalog/early.md 1.4): the south part is about 10 ft of
  // common brick with square piers at 18-ft centres under light stone caps and one plank-door gate five bays north of the
  // stand; the north part is taller, with pilasters and segmental-arched openings on its street face.
  const NORTH = 112, hS = 10.5, hN = 14.5, wy0 = -64, GATE = 32; // the gate's place, and where the taller brick begins, are read off foreshortened views: about 20 ft either way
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
  const c0 = st[0].a, c1 = f[0], cl = dist(c0, c1);
  wall(line(k => lerp2(c0, c1, k), 0, 1, 4), [-(c1[1] - c0[1]) / cl, (c1[0] - c0[0]) / cl], year === 1914 ? 9 : 4.5, year === 1914 ? plankMat('#a99f88') : concreteMat('#d9d3c2'), 'oldFence', 0.6);
  if (year === 1914) {
    // board fence, 8-10 ft, running in front of Eliza Hall and the president's house to the Sheffield wall
    const fl = f.slice(0, 7);
    for (let i = 0; i < fl.length - 1; i++) { if (i === 3) continue; const a = fl[i], b = fl[i + 1], L = dist(a, b), bg = new THREE.BoxGeometry(L, 10, 0.5); const bu = bg.attributes.uv as THREE.BufferAttribute; for (let k = 0; k < bu.count; k++) bu.setX(k, bu.getX(k) * L / 8); const m = add('oldFence', bg, boards); m.position.copy(V((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 5)); m.rotation.y = Math.atan2(b[1] - a[1], b[0] - a[0]); }
    // "jury box" bleachers in right-centre against the Sheffield wall (removed before 1915)
    bank(add, 'oldBleachers', line(y => [SHEFF - 36, y], 252, 112, 14), line(y => [SHEFF - 1, y], 252, 112, 14), 3, 15, bench, brick, 12, { year, crowd, color: '#8f7d60', seed: 47 });
    crowd.flush(park, 'oldBleachers');
    board([126, 300.4], 100, 25.5, 0, TE.board1914Texture()); // one long board beside Eliza Hall on the fence line, about 100 x 25 ft (May 1914 photograph; from about 1 May - on opening day it stood ~25 ft further in)
    pole([312, 316], 78);
    // signs read in the photograph stamped 1 May 1914: a board across the hall's right half and one on the fence in front of its corner
    // (weeghman-left-field-1914.jpg, scaled from the 63 ft front), and a roof sign across Sheffield. The scoreboard already stands
    // right of the hall there, with its painters' stage up. Both signs are held for the year, an assumption
    const sign = (key: string, x: number, y: number, h: number, w: number, hh: number, rot: number, lines: [string, number][], extra?: (c: CanvasRenderingContext2D, w: number, h: number) => void) => {
      const tx = signTex('e14' + key, { w: 1024, h: Math.round(1024 * hh / w), bg: '#efece0', fg: '#15171a', border: extra ? undefined : '#15171a', extra, lines: lines.map(([t, size], i) => ({ t, size, y: (i + 0.5) / lines.length + (lines.length > 1 ? (0.5 - (i + 0.5) / lines.length) * 0.18 : 0) })) });
      const m = add('oldFence', new THREE.PlaneGeometry(w, hh), mat({ map: tx, side: THREE.DoubleSide, roughness: 0.9 }), { cast: false }); m.position.copy(V(x, y, h)); m.rotation.y = rot;
    };
    sign('cement2', 49.6, 302.0, 25.3, 28.6, 4.7, 0, [], (c, w, h) => { // PORTLAND is small, between two larger words
      c.fillStyle = '#15171a'; c.textAlign = 'center'; c.textBaseline = 'middle'; const put = (t: string, x: number, y: number, size: number, max: number) => { c.font = `700 ${Math.round(size * h)}px Arial, Helvetica, sans-serif`; c.fillText(t, x * w, y * h, max * w); };
      put('UNIVERSAL', 0.246, 0.31, 0.5, 0.44); put('PORTLAND', 0.57, 0.29, 0.28, 0.16); put('CEMENT', 0.82, 0.31, 0.5, 0.3); put('USED IN FEDERAL BALL PARK', 0.5, 0.75, 0.42, 0.81);
    });
    sign('blome2', 60, 291.6, 13.3, 16.4, 5.1, 0, [['BEING ERECTED BY', 0.13], ['BLOME SINEK CO.', 0.26], ['BUILDING CONSTRUCTION', 0.17], ['CITY HALL SQUARE BLDG. CHICAGO', 0.12]]);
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
    wall(line(x => [x, WAVE], -94, SHEFF), [0, 1], 12, brick);
    bank(add, 'oldBleachers', line(x => [x, 327], LF, BLE, 26), line(x => [x, WAVE - 1], LF, BLE, 26), 3, 17, bench, brick, 12, { year, crowd, color: '#8f7d60', seed: 47 });
    crowd.flush(park, 'oldBleachers');
    // its front on the field: a dark board fence about 4 ft high, posts at about 8 ft carrying wire mesh up to about 8 ft under a
    // top rail (1915 photograph, research/img/p2/early/1915_park_wp1915.jpg); held to the 1922 rebuild
    {
      const fy = 326.2, xs = line(x => [x, fy], LF, BLE, 4);
      wall(xs, [0, 1], 4, boards, 'oldBleachers', 0.35);
      add('oldBleachers', ribbon(xs.map((a, i) => ({ a, b: [a[0], a[1] + 1] as P2, t: i / (xs.length - 1) })), () => [[0.15, 4], [0.15, 7.9]], [2, 2]), alphaMat('lfbMeshEarly', T.meshTexture('lfb', '#3f443e', 6, 2, 0.85), { roughness: 0.8 }), { cast: false });
      const posts: THREE.BufferGeometry[] = [];
      for (let x = LF; x <= BLE; x += 8) { const g = new THREE.BoxGeometry(0.45, 8.3, 0.45); g.translate(x, 4.15, -(fy - 0.1)); posts.push(g); }
      const rail = new THREE.BoxGeometry(BLE - LF, 0.3, 0.3); rail.translate((BLE + LF) / 2, 8.1, -(fy - 0.1)); posts.push(rail);
      add('oldBleachers', mergeGeometries(posts)!, plankMat('#3a3a33'));
    }
    board([292, 333], 66, 26, Math.atan2(-301, 334), TE.board1915Texture(o.home, o.vis), 7); // three panels set diagonally in the corner, facing the plate, above a board fence (c.1920 photograph)
    pole([308, 298], 78); // flagpole in play in deep centre, just right of the board as seen from first base (c.1920 photograph)
  }
  // foul poles: none stands in either corner in the photographs of 23 April and 1 May 1914 (federal-league-park-panorama-1914.jpg,
  // weeghman-left-field-1914.jpg); from 1915 they are an assumption
  if (year > 1914) for (const p of [[-0.5, f[0][1]], [SHEFF - 0.5, -0.5]] as P2[]) { const m = add('foulPoles', new THREE.CylinderGeometry(0.3, 0.4, 30, 8), white); m.position.copy(V(p[0], p[1], 15)); }
  staff(park, year, crowd, o.crowd);
  return park;
}
